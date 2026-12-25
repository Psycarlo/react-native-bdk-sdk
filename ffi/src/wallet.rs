use std::collections::{BTreeMap, HashMap, HashSet};
use std::ops::Deref;
use std::sync::{Arc, Mutex};

use bdk_wallet::bitcoin::{self, consensus, Amount, FeeRate, ScriptBuf, Transaction, Txid};
use bdk_wallet::chain::keychain_txout::DEFAULT_LOOKAHEAD;
use bdk_wallet::descriptor::policy::{BuildSatisfaction, Policy};
use bdk_wallet::descriptor::{Descriptor, DescriptorPublicKey, ExtractPolicy};
use bdk_wallet::rusqlite::Connection;
use bdk_wallet::signer::SignersContainer;
use bdk_wallet::SignOptions;
use bdk_wallet::PersistedWallet;

use bdk_bitcoind_rpc::bitcoincore_rpc::RpcApi;
use bdk_bitcoind_rpc::Emitter;

use crate::electrum::{fetch_new_prevouts, ElectrumClient};
use crate::error::BdkError;
use crate::esplora::EsploraClient;
use crate::kyoto::KyotoClient;
use crate::psbt::Psbt;
use crate::psbt_params::{CreatePsbtResult, PsbtParams};
use crate::rpc::RpcClient;
use crate::types::*;

#[derive(uniffi::Object)]
pub struct Wallet {
    pub(crate) inner: Mutex<PersistedWallet<Connection>>,
    conn: Mutex<Connection>,
}

#[uniffi::export(async_runtime = "tokio")]
impl Wallet {
    /// Create or load a persisted wallet (sync — for async use create_wallet()).
    #[uniffi::constructor]
    pub fn new(
        descriptor: String,
        change_descriptor: Option<String>,
        network: Network,
        db_path: String,
    ) -> Result<Self, BdkError> {
        let net: bitcoin::Network = network.into();
        let change_desc = change_descriptor.unwrap_or_else(|| descriptor.clone());
        let mut conn = Connection::open(&db_path)?;

        // bdk_wallet 3.2 deprecates wallet-owned keys (extract_keys, sign, policies, policy_path).
        #[allow(deprecated)]
        let load_result = bdk_wallet::Wallet::load()
            .descriptor(bdk_wallet::KeychainKind::External, Some(descriptor.clone()))
            .descriptor(bdk_wallet::KeychainKind::Internal, Some(change_desc.clone()))
            .extract_keys()
            .check_network(net)
            .load_wallet(&mut conn);

        let wallet = match load_result {
            Ok(Some(w)) => w,
            Ok(None) => {
                bdk_wallet::Wallet::create(descriptor, change_desc)
                    .network(net)
                    .create_wallet(&mut conn)?
            }
            Err(e) => return Err(e.into()),
        };

        Ok(Self {
            inner: Mutex::new(wallet),
            conn: Mutex::new(conn),
        })
    }

    #[uniffi::constructor]
    pub fn new_from_multipath(
        descriptor: String,
        network: Network,
        db_path: String,
    ) -> Result<Self, BdkError> {
        let net: bitcoin::Network = network.into();
        let mut conn = Connection::open(&db_path)?;

        #[allow(deprecated)]
        let load_result = bdk_wallet::Wallet::load()
            .two_path_descriptor(descriptor.clone())
            .extract_keys()
            .check_network(net)
            .load_wallet(&mut conn);

        let wallet = match load_result {
            Ok(Some(w)) => w,
            Ok(None) => {
                bdk_wallet::Wallet::create_from_two_path_descriptor(descriptor)
                    .network(net)
                    .create_wallet(&mut conn)?
            }
            Err(e) => return Err(e.into()),
        };

        Ok(Self {
            inner: Mutex::new(wallet),
            conn: Mutex::new(conn),
        })
    }

    // ── Address management ────────────────────────────────────────────────────

    pub fn next_unused_address(&self, keychain: KeychainKind) -> Result<AddressInfo, BdkError> {
        let mut w = self.inner.lock().unwrap();
        let ai = w.next_unused_address(keychain.into());
        self.auto_persist(&mut w);
        Ok(ai.into())
    }

    pub fn reveal_next_address(&self, keychain: KeychainKind) -> Result<AddressInfo, BdkError> {
        let mut w = self.inner.lock().unwrap();
        let ai = w.reveal_next_address(keychain.into());
        self.auto_persist(&mut w);
        Ok(ai.into())
    }

    pub fn reveal_addresses_to(
        &self,
        keychain: KeychainKind,
        index: u32,
    ) -> Result<Vec<AddressInfo>, BdkError> {
        let mut w = self.inner.lock().unwrap();
        let addrs: Vec<AddressInfo> = w
            .reveal_addresses_to(keychain.into(), index)
            .map(|ai| ai.into())
            .collect();
        self.auto_persist(&mut w);
        Ok(addrs)
    }

    pub fn peek_address(&self, keychain: KeychainKind, index: u32) -> Result<AddressInfo, BdkError> {
        let w = self.inner.lock().unwrap();
        let ai = w.peek_address(keychain.into(), index);
        Ok(ai.into())
    }

    pub fn list_unused_addresses(
        &self,
        keychain: KeychainKind,
    ) -> Result<Vec<AddressInfo>, BdkError> {
        let w = self.inner.lock().unwrap();
        let addrs: Vec<AddressInfo> = w
            .list_unused_addresses(keychain.into())
            .map(|ai| ai.into())
            .collect();
        Ok(addrs)
    }

    pub fn mark_used(&self, keychain: KeychainKind, index: u32) -> bool {
        let mut w = self.inner.lock().unwrap();
        let changed = w.mark_used(keychain.into(), index);
        if changed {
            self.auto_persist(&mut w);
        }
        changed
    }

    pub fn unmark_used(&self, keychain: KeychainKind, index: u32) -> bool {
        let mut w = self.inner.lock().unwrap();
        let changed = w.unmark_used(keychain.into(), index);
        if changed {
            self.auto_persist(&mut w);
        }
        changed
    }

    // ── Balance ───────────────────────────────────────────────────────────────

    pub fn get_balance(&self) -> Result<Balance, BdkError> {
        let w = self.inner.lock().unwrap();
        Ok(w.balance().into())
    }

    // ── UTXOs ─────────────────────────────────────────────────────────────────

    pub fn list_unspent(&self) -> Result<Vec<LocalOutput>, BdkError> {
        let w = self.inner.lock().unwrap();
        Ok(w.list_unspent().map(|lo| lo.into()).collect())
    }

    pub fn list_output(&self) -> Result<Vec<LocalOutput>, BdkError> {
        let w = self.inner.lock().unwrap();
        Ok(w.list_output().map(|lo| lo.into()).collect())
    }

    pub fn get_utxo(&self, outpoint: OutPoint) -> Result<Option<LocalOutput>, BdkError> {
        let op = outpoint.to_bdk()?;
        let w = self.inner.lock().unwrap();
        Ok(w.get_utxo(op).map(|lo| lo.into()))
    }

    pub fn insert_txout(&self, outpoint: OutPoint, txout: TxOut) {
        let op = outpoint.to_bdk().unwrap();
        let bdk_txout = txout.to_bdk();
        let mut w = self.inner.lock().unwrap();
        w.insert_txout(op, bdk_txout);
        self.auto_persist(&mut w);
    }

    // ── Transactions ──────────────────────────────────────────────────────────

    pub fn transactions(&self) -> Result<Vec<TxDetails>, BdkError> {
        let w = self.inner.lock().unwrap();
        let network = w.network();
        let index = w.spk_index();
        let mut details = Vec::new();
        for wallet_tx in w.transactions() {
            let tx_arc = wallet_tx.tx_node.tx.clone();
            let tx_ref: &bitcoin::Transaction = &tx_arc;
            let (sent, received) = w.sent_and_received(tx_ref);
            let fee = w.calculate_fee(tx_ref).ok();
            let fee_rate = w.calculate_fee_rate(tx_ref).ok();
            let balance_delta = index.net_value(tx_ref, ..);
            let td = bdk_wallet::TxDetails {
                txid: wallet_tx.tx_node.txid,
                sent,
                received,
                fee,
                fee_rate,
                balance_delta,
                chain_position: wallet_tx.chain_position,
                tx: tx_arc,
            };
            details.push(Self::convert_tx_details(&td, network));
        }
        Ok(details)
    }

    pub fn tx_details(&self, txid: String) -> Result<Option<TxDetails>, BdkError> {
        let tid: Txid = txid.parse().map_err(|e| BdkError::InvalidTransaction {
            message: format!("Invalid txid '{}': {}", txid, e),
        })?;
        let w = self.inner.lock().unwrap();
        let network = w.network();
        Ok(w.tx_details(tid).map(|td| Self::convert_tx_details(&td, network)))
    }

    pub fn get_tx(&self, txid: String) -> Result<Option<String>, BdkError> {
        let tid: Txid = txid.parse().map_err(|e| BdkError::InvalidTransaction {
            message: format!("Invalid txid '{}': {}", txid, e),
        })?;
        let w = self.inner.lock().unwrap();
        Ok(w.get_tx(tid).map(|wtx| {
            let tx_bytes = consensus::encode::serialize(wtx.tx_node.tx.deref());
            hex::encode(&tx_bytes)
        }))
    }

    pub fn sent_and_received(&self, tx_hex: String) -> Result<SentAndReceived, BdkError> {
        let tx = self.decode_tx(&tx_hex)?;
        let w = self.inner.lock().unwrap();
        let (sent, received) = w.sent_and_received(&tx);
        Ok(SentAndReceived {
            sent: sent.to_sat(),
            received: received.to_sat(),
        })
    }

    pub fn calculate_fee(&self, tx_hex: String) -> Result<u64, BdkError> {
        let tx = self.decode_tx(&tx_hex)?;
        let w = self.inner.lock().unwrap();
        let fee = w.calculate_fee(&tx).map_err(|e| BdkError::CalculateFeeError {
            message: e.to_string(),
        })?;
        Ok(fee.to_sat())
    }

    pub fn calculate_fee_rate(&self, tx_hex: String) -> Result<f64, BdkError> {
        let tx = self.decode_tx(&tx_hex)?;
        let w = self.inner.lock().unwrap();
        let rate = w
            .calculate_fee_rate(&tx)
            .map_err(|e| BdkError::CalculateFeeError {
                message: e.to_string(),
            })?;
        Ok(rate.to_sat_per_vb_ceil() as f64)
    }

    // ── PSBT / Signing ────────────────────────────────────────────────────────

    pub fn sign(&self, psbt: Arc<Psbt>) -> Result<bool, BdkError> {
        let w = self.inner.lock().unwrap();
        let mut psbt_inner = psbt.inner.lock().unwrap();
        #[allow(deprecated)]
        let finalized = w.sign(&mut psbt_inner, SignOptions::default())?;
        Ok(finalized)
    }

    pub fn finalize_psbt(&self, psbt: Arc<Psbt>) -> Result<bool, BdkError> {
        let w = self.inner.lock().unwrap();
        let mut psbt_inner = psbt.inner.lock().unwrap();
        let finalized = w.finalize_psbt(&mut psbt_inner, SignOptions::default())?;
        Ok(finalized)
    }

    /// Finalize the PSBT and report the outcome of every input (finalized,
    /// already final, foreign input, or unsatisfied with the reason).
    pub fn try_finalize_psbt(&self, psbt: Arc<Psbt>) -> Result<FinalizePsbtOutcome, BdkError> {
        let w = self.inner.lock().unwrap();
        let mut psbt_inner = psbt.inner.lock().unwrap();
        Ok(w.try_finalize_psbt(&mut psbt_inner)?.into())
    }

    /// Sign with private keys from the given descriptors instead of keys held
    /// by the wallet (the non-deprecated signing path in bdk_wallet 3.2).
    /// Pass the wallet's private descriptor(s), or any descriptor containing
    /// keys that should sign. Multipath (`<0;1>`) private descriptors are not
    /// supported by miniscript; pass one descriptor per path instead.
    /// Returns whether the PSBT was finalized.
    pub fn sign_with_descriptors(
        &self,
        psbt: Arc<Psbt>,
        descriptors: Vec<String>,
    ) -> Result<bool, BdkError> {
        let w = self.inner.lock().unwrap();
        let secp = w.secp_ctx();
        let signers = descriptors
            .iter()
            .map(|d| {
                let (descriptor, keymap) =
                    Descriptor::<DescriptorPublicKey>::parse_descriptor(secp, d).map_err(|e| {
                        BdkError::InvalidDescriptor {
                            message: format!("Invalid descriptor: {}", e),
                        }
                    })?;
                Ok(SignersContainer::build(keymap, &descriptor, secp))
            })
            .collect::<Result<Vec<_>, BdkError>>()?;
        let signer_refs: Vec<&SignersContainer> = signers.iter().collect();
        let mut psbt_inner = psbt.inner.lock().unwrap();
        Ok(w.sign_with_signers(&mut psbt_inner, &signer_refs, SignOptions::default())?)
    }

    // ── Sync (Esplora) ──────────────────────────────────────────────────────

    pub async fn full_scan_with_esplora(
        &self,
        client: Arc<EsploraClient>,
        stop_gap: u64,
        inspector: Option<Arc<dyn FullScanProgressInspector>>,
    ) -> Result<(), BdkError> {
        use bdk_esplora::EsploraAsyncExt;

        let request = {
            let w = self.inner.lock().unwrap();
            let builder = w.start_full_scan();
            match inspector {
                Some(insp) => {
                    let mut visited = 0u64;
                    builder.inspect(move |keychain, index, _script| {
                        visited += 1;
                        insp.inspect(keychain.into(), index, visited);
                    })
                }
                None => builder,
            }
            .build()
        };

        let update = crate::run_async(async move {
            client
                .inner
                .full_scan(request, stop_gap as usize, client.parallel_requests)
                .await
                .map_err(|e| BdkError::SyncFailed {
                    message: format!("Esplora full scan failed: {}", e),
                })
        }).await?;

        let mut w = self.inner.lock().unwrap();
        w.apply_update(update)?;
        self.persist_wallet(&mut w)?;
        Ok(())
    }

    pub async fn sync_with_esplora(
        &self,
        client: Arc<EsploraClient>,
        _stop_gap: u64,
        inspector: Option<Arc<dyn SyncProgressInspector>>,
    ) -> Result<(), BdkError> {
        use bdk_esplora::EsploraAsyncExt;

        let request = {
            let w = self.inner.lock().unwrap();
            let builder = w.start_sync_with_revealed_spks();
            match inspector {
                Some(insp) => builder.inspect(move |_item, progress| {
                    insp.inspect(progress.consumed() as u64, progress.total() as u64);
                }),
                None => builder,
            }
            .build()
        };

        let update = crate::run_async(async move {
            client
                .inner
                .sync(request, client.parallel_requests)
                .await
                .map_err(|e| BdkError::SyncFailed {
                    message: format!("Esplora sync failed: {}", e),
                })
        }).await?;

        let mut w = self.inner.lock().unwrap();
        w.apply_update(update)?;
        self.persist_wallet(&mut w)?;
        Ok(())
    }

    // ── Sync (Electrum) ─────────────────────────────────────────────────────

    pub async fn full_scan_with_electrum(
        &self,
        client: Arc<ElectrumClient>,
        stop_gap: u64,
        inspector: Option<Arc<dyn FullScanProgressInspector>>,
    ) -> Result<(), BdkError> {
        let (request, known) = {
            let w = self.inner.lock().unwrap();
            let builder = w.start_full_scan();
            let request = match inspector {
                Some(insp) => {
                    let mut visited = 0u64;
                    builder.inspect(move |keychain, index, _script| {
                        visited += 1;
                        insp.inspect(keychain.into(), index, visited);
                    })
                }
                None => builder,
            }
            .build();
            (request, known_outpoints(&w))
        };

        let update = crate::run_async(async move {
            tokio::task::spawn_blocking(move || {
                let c = client.inner.lock().unwrap();
                let mut update = c
                    .full_scan(request, stop_gap as usize, client.batch_size, false)
                    .map_err(|e| BdkError::SyncFailed {
                        message: format!("Electrum full scan failed: {}", e),
                    })?;
                fetch_new_prevouts(&c, &mut update.tx_update, &known);
                Ok::<_, BdkError>(update)
            })
            .await
            .map_err(|e| BdkError::SyncFailed {
                message: format!("Electrum full scan task panicked: {}", e),
            })?
        }).await?;

        self.apply_electrum_update(update.into())
    }

    pub async fn sync_with_electrum(
        &self,
        client: Arc<ElectrumClient>,
        _stop_gap: u64,
        inspector: Option<Arc<dyn SyncProgressInspector>>,
    ) -> Result<(), BdkError> {
        let (request, known) = {
            let w = self.inner.lock().unwrap();
            let builder = w.start_sync_with_revealed_spks();
            let request = match inspector {
                Some(insp) => builder.inspect(move |_item, progress| {
                    insp.inspect(progress.consumed() as u64, progress.total() as u64);
                }),
                None => builder,
            }
            .build();
            (request, known_outpoints(&w))
        };

        let update = crate::run_async(async move {
            tokio::task::spawn_blocking(move || {
                let c = client.inner.lock().unwrap();
                let mut update = c
                    .sync(request, client.batch_size, false)
                    .map_err(|e| BdkError::SyncFailed {
                        message: format!("Electrum sync failed: {}", e),
                    })?;
                fetch_new_prevouts(&c, &mut update.tx_update, &known);
                Ok::<_, BdkError>(update)
            })
            .await
            .map_err(|e| BdkError::SyncFailed {
                message: format!("Electrum sync task panicked: {}", e),
            })?
        }).await?;

        self.apply_electrum_update(update.into())
    }

    // ── Partial sync (chosen scripts) ───────────────────────────────────────

    /// The revealed scripts of `keychain`, in index order, with whether a
    /// transaction has used each one. Lets the caller pick which scripts a
    /// partial sync should check.
    pub fn revealed_scripts(&self, keychain: KeychainKind) -> Vec<RevealedScript> {
        let w = self.inner.lock().unwrap();
        let index = w.spk_index();
        let bdk_keychain: bdk_wallet::KeychainKind = keychain.into();
        index
            .revealed_keychain_spks(bdk_keychain)
            .map(|(i, spk)| RevealedScript {
                index: i,
                script_hex: hex::encode(spk.as_bytes()),
                is_used: index.is_used(bdk_keychain, i),
            })
            .collect()
    }

    /// Sync only the given scripts, outpoints and txids against Esplora.
    /// Scripts are named by keychain position and must already be revealed.
    /// Use [`Wallet::sync_with_esplora`] to check every revealed script.
    ///
    /// Only the chosen scripts are checked for transactions that left the
    /// mempool: a txid given on its own is updated if the server knows it,
    /// and left as is if not. To notice a dropped or replaced unconfirmed
    /// transaction, include a script it pays to or spends from. After a
    /// reorg, confirmed transactions of other scripts may show as unconfirmed
    /// or go missing until a full sync.
    pub async fn sync_scripts_with_esplora(
        &self,
        client: Arc<EsploraClient>,
        request: SyncScriptsRequest,
        inspector: Option<Arc<dyn SyncProgressInspector>>,
    ) -> Result<(), BdkError> {
        use bdk_esplora::EsploraAsyncExt;

        let request = {
            let w = self.inner.lock().unwrap();
            build_scripts_sync_request(&w, request, inspector)?
        };

        let update = crate::run_async(async move {
            client
                .inner
                .sync(request, client.parallel_requests)
                .await
                .map_err(|e| BdkError::SyncFailed {
                    message: format!("Esplora sync failed: {}", e),
                })
        }).await?;

        let mut w = self.inner.lock().unwrap();
        w.apply_update(update)?;
        self.persist_wallet(&mut w)?;
        Ok(())
    }

    /// Sync only the given scripts, outpoints and txids against Electrum.
    /// Scripts are named by keychain position and must already be revealed.
    /// Use [`Wallet::sync_with_electrum`] to check every revealed script.
    ///
    /// Only the chosen scripts are checked for transactions that left the
    /// mempool: a txid given on its own is updated if the server knows it,
    /// and left as is if not. To notice a dropped or replaced unconfirmed
    /// transaction, include a script it pays to or spends from. After a
    /// reorg, confirmed transactions of other scripts may show as unconfirmed
    /// or go missing until a full sync.
    pub async fn sync_scripts_with_electrum(
        &self,
        client: Arc<ElectrumClient>,
        request: SyncScriptsRequest,
        inspector: Option<Arc<dyn SyncProgressInspector>>,
    ) -> Result<(), BdkError> {
        let (request, known) = {
            let w = self.inner.lock().unwrap();
            let request = build_scripts_sync_request(&w, request, inspector)?;
            (request, known_outpoints(&w))
        };

        let update = crate::run_async(async move {
            tokio::task::spawn_blocking(move || {
                let c = client.inner.lock().unwrap();
                let mut update = c
                    .sync(request, client.batch_size, false)
                    .map_err(|e| BdkError::SyncFailed {
                        message: format!("Electrum sync failed: {}", e),
                    })?;
                fetch_new_prevouts(&c, &mut update.tx_update, &known);
                Ok::<_, BdkError>(update)
            })
            .await
            .map_err(|e| BdkError::SyncFailed {
                message: format!("Electrum sync task panicked: {}", e),
            })?
        }).await?;

        self.apply_electrum_update(update.into())
    }

    // ── Sync (Bitcoin Core RPC) ──────────────────────────────────────────────

    /// Sync by downloading full blocks from a Bitcoin Core node.
    ///
    /// Walks blocks from `start_height` up to the node's chain tip, applying each
    /// to the wallet. `start_height` only matters on a wallet with no history yet
    /// (use the wallet's birthday height); once the wallet has a checkpoint, the
    /// emitter resumes from there and `start_height` is effectively a floor.
    ///
    /// If `fetch_mempool` is true, unconfirmed mempool transactions are applied
    /// after the chain is caught up, and txs that dropped out of the mempool are
    /// marked evicted.
    ///
    /// Takes `Arc<Self>` (not `&self`) because the block-apply loop runs inside a
    /// blocking task that owns the wallet across many RPC round-trips, rather than
    /// collecting every block into memory first.
    pub async fn sync_with_rpc(
        self: Arc<Self>,
        client: Arc<RpcClient>,
        start_height: u32,
        fetch_mempool: bool,
        inspector: Option<Arc<dyn RpcSyncProgressInspector>>,
    ) -> Result<(), BdkError> {
        // Snapshot the wallet's checkpoint before handing ownership to the task.
        let last_cp = {
            let w = self.inner.lock().unwrap();
            w.latest_checkpoint()
        };

        crate::run_async(async move {
            tokio::task::spawn_blocking(move || {
                let rpc = client.inner.lock().unwrap();

                // The node's tip is the denominator for a real progress fraction.
                let tip_height = rpc.get_block_count().map_err(|e| BdkError::SyncFailed {
                    message: format!("RPC get_block_count failed: {}", e),
                })? as u32;

                // Aim for ≈1000 callbacks across the whole range so a from-genesis
                // scan stays smooth without flooding the FFI boundary.
                let stride = (tip_height.saturating_sub(start_height) / 1000).max(1);

                let mut emitter = Emitter::new(
                    &*rpc,
                    last_cp,
                    start_height,
                    core::iter::empty::<Arc<bitcoin::Transaction>>(),
                );

                // Confirmed blocks.
                while let Some(event) = emitter.next_block().map_err(|e| BdkError::SyncFailed {
                    message: format!("RPC next_block failed: {}", e),
                })? {
                    let height = event.block_height();
                    let connected_to = event.connected_to();

                    {
                        let mut w = self.inner.lock().unwrap();
                        w.apply_block_connected_to(&event.block, height, connected_to)
                            .map_err(|e| BdkError::CannotConnect {
                                message: format!("Failed to apply block {}: {}", height, e),
                            })?;
                    }

                    if let Some(insp) = &inspector {
                        if height % stride == 0 {
                            insp.inspect(height, tip_height.max(height));
                        }
                    }
                }

                // Unconfirmed mempool, if requested.
                if fetch_mempool {
                    let mempool = emitter.mempool().map_err(|e| BdkError::SyncFailed {
                        message: format!("RPC mempool fetch failed: {}", e),
                    })?;
                    // Core only sends the transactions, so look up the foreign
                    // outputs needed to verify them.
                    let mut update = bdk_wallet::Update::default();
                    update.tx_update.txs =
                        mempool.update.iter().map(|(tx, _)| Arc::clone(tx)).collect();
                    let missing = {
                        let w = self.inner.lock().unwrap();
                        missing_taproot_prevouts(&w, &update)
                    };
                    let prevouts = fetch_confirmed_txouts(&*rpc, missing)?;

                    let mut w = self.inner.lock().unwrap();
                    for (op, txout) in prevouts {
                        w.insert_txout(op, txout);
                    }
                    w.apply_evicted_txs(mempool.evicted);
                    w.apply_unconfirmed_txs(mempool.update);
                }

                // Guarantee a terminal 100% callback.
                if let Some(insp) = &inspector {
                    insp.inspect(tip_height, tip_height);
                }

                let mut w = self.inner.lock().unwrap();
                self.persist_wallet(&mut w)?;
                Ok::<_, BdkError>(())
            })
            .await
            .map_err(|e| BdkError::SyncFailed {
                message: format!("RPC sync task panicked: {}", e),
            })?
        })
        .await
    }

    // ── Sync (Kyoto) ─────────────────────────────────────────────────────────

    /// Drive a single sync against the Kyoto light client. Awaits until the node
    /// reports it has caught up to the chain tip, applies the resulting update,
    /// and persists. The scan strategy (incremental vs recovery) is fixed when the
    /// `KyotoClient` is built. Safe to call repeatedly while the node is running.
    pub async fn sync_with_kyoto(&self, client: Arc<KyotoClient>) -> Result<(), BdkError> {
        let update = crate::run_async(async move {
            let mut sub = client.update_subscriber.lock().await;
            sub.update().await.map_err(BdkError::from)
        })
        .await?;

        let mut w = self.inner.lock().unwrap();
        w.apply_update(update)?;
        self.persist_wallet(&mut w)?;
        Ok(())
    }

    // ── Broadcast (Esplora) ──────────────────────────────────────────────────

    pub async fn broadcast_with_esplora(
        &self,
        client: Arc<EsploraClient>,
        psbt: Arc<Psbt>,
    ) -> Result<String, BdkError> {
        let tx = {
            let psbt_inner = psbt.inner.lock().unwrap();
            psbt_inner
                .clone()
                .extract_tx()
                .map_err(|e| BdkError::InvalidPsbt {
                    message: format!("Failed to extract tx from PSBT: {}", e),
                })?
        };

        let txid = tx.compute_txid().to_string();
        crate::run_async(async move {
            client
                .inner
                .broadcast(&tx)
                .await
                .map_err(|e| BdkError::BroadcastFailed {
                    message: format!("Esplora broadcast failed: {}", e),
                })
        }).await?;

        Ok(txid)
    }

    // ── Broadcast (Electrum) ─────────────────────────────────────────────────

    pub async fn broadcast_with_electrum(
        &self,
        client: Arc<ElectrumClient>,
        psbt: Arc<Psbt>,
    ) -> Result<String, BdkError> {
        let tx = {
            let psbt_inner = psbt.inner.lock().unwrap();
            psbt_inner
                .clone()
                .extract_tx()
                .map_err(|e| BdkError::InvalidPsbt {
                    message: format!("Failed to extract tx from PSBT: {}", e),
                })?
        };

        let txid = tx.compute_txid().to_string();
        crate::run_async(async move {
            tokio::task::spawn_blocking(move || {
                use bdk_electrum::electrum_client::ElectrumApi;
                let c = client.inner.lock().unwrap();
                c.inner
                    .transaction_broadcast(&tx)
                    .map_err(|e| BdkError::BroadcastFailed {
                        message: format!("Electrum broadcast failed: {}", e),
                    })?;
                Ok::<_, BdkError>(())
            })
            .await
            .map_err(|e| BdkError::BroadcastFailed {
                message: format!("Electrum broadcast task panicked: {}", e),
            })?
        }).await?;

        Ok(txid)
    }

    // ── Broadcast (Bitcoin Core RPC) ─────────────────────────────────────────

    pub async fn broadcast_with_rpc(
        &self,
        client: Arc<RpcClient>,
        psbt: Arc<Psbt>,
    ) -> Result<String, BdkError> {
        let tx = {
            let psbt_inner = psbt.inner.lock().unwrap();
            psbt_inner
                .clone()
                .extract_tx()
                .map_err(|e| BdkError::InvalidPsbt {
                    message: format!("Failed to extract tx from PSBT: {}", e),
                })?
        };

        let txid = tx.compute_txid().to_string();
        crate::run_async(async move {
            tokio::task::spawn_blocking(move || {
                use bdk_bitcoind_rpc::bitcoincore_rpc::RpcApi;
                let c = client.inner.lock().unwrap();
                c.send_raw_transaction(&tx)
                    .map_err(|e| BdkError::BroadcastFailed {
                        message: format!("RPC broadcast failed: {}", e),
                    })?;
                Ok::<_, BdkError>(())
            })
            .await
            .map_err(|e| BdkError::BroadcastFailed {
                message: format!("RPC broadcast task panicked: {}", e),
            })?
        })
        .await?;

        Ok(txid)
    }

    // ── Broadcast (Kyoto) ────────────────────────────────────────────────────

    pub async fn broadcast_with_kyoto(
        &self,
        client: Arc<KyotoClient>,
        psbt: Arc<Psbt>,
    ) -> Result<String, BdkError> {
        let tx = {
            let psbt_inner = psbt.inner.lock().unwrap();
            psbt_inner
                .clone()
                .extract_tx()
                .map_err(|e| BdkError::InvalidPsbt {
                    message: format!("Failed to extract tx from PSBT: {}", e),
                })?
        };

        let txid = tx.compute_txid().to_string();
        crate::run_async(async move {
            client
                .requester
                .submit_package(tx)
                .await
                .map_err(|e| BdkError::BroadcastFailed {
                    message: format!("Kyoto broadcast failed: {}", e),
                })
        })
        .await?;

        Ok(txid)
    }

    // ── Convenience (Esplora) ────────────────────────────────────────────────

    pub async fn send(
        &self,
        address: String,
        amount_sats: u64,
        fee_rate: f64,
        client: Arc<EsploraClient>,
    ) -> Result<String, BdkError> {
        let tx = self.build_send_tx(&address, amount_sats, fee_rate)?;
        let txid = tx.compute_txid().to_string();

        crate::run_async(async move {
            client
                .inner
                .broadcast(&tx)
                .await
                .map_err(|e| BdkError::BroadcastFailed {
                    message: format!("Esplora broadcast failed: {}", e),
                })
        }).await?;

        let mut w = self.inner.lock().unwrap();
        self.persist_wallet(&mut w)?;
        Ok(txid)
    }

    pub async fn drain(
        &self,
        address: String,
        fee_rate: f64,
        client: Arc<EsploraClient>,
    ) -> Result<String, BdkError> {
        let tx = self.build_drain_tx(&address, fee_rate)?;
        let txid = tx.compute_txid().to_string();

        crate::run_async(async move {
            client
                .inner
                .broadcast(&tx)
                .await
                .map_err(|e| BdkError::BroadcastFailed {
                    message: format!("Esplora broadcast failed: {}", e),
                })
        }).await?;

        let mut w = self.inner.lock().unwrap();
        self.persist_wallet(&mut w)?;
        Ok(txid)
    }

    // ── Convenience (Electrum) ───────────────────────────────────────────────

    pub async fn send_with_electrum(
        &self,
        address: String,
        amount_sats: u64,
        fee_rate: f64,
        client: Arc<ElectrumClient>,
    ) -> Result<String, BdkError> {
        let tx = self.build_send_tx(&address, amount_sats, fee_rate)?;
        let txid = tx.compute_txid().to_string();

        crate::run_async(async move {
            tokio::task::spawn_blocking(move || {
                use bdk_electrum::electrum_client::ElectrumApi;
                let c = client.inner.lock().unwrap();
                c.inner
                    .transaction_broadcast(&tx)
                    .map_err(|e| BdkError::BroadcastFailed {
                        message: format!("Electrum broadcast failed: {}", e),
                    })?;
                Ok::<_, BdkError>(())
            })
            .await
            .map_err(|e| BdkError::BroadcastFailed {
                message: format!("Electrum broadcast task panicked: {}", e),
            })?
        }).await?;

        let mut w = self.inner.lock().unwrap();
        self.persist_wallet(&mut w)?;
        Ok(txid)
    }

    pub async fn drain_with_electrum(
        &self,
        address: String,
        fee_rate: f64,
        client: Arc<ElectrumClient>,
    ) -> Result<String, BdkError> {
        let tx = self.build_drain_tx(&address, fee_rate)?;
        let txid = tx.compute_txid().to_string();

        crate::run_async(async move {
            tokio::task::spawn_blocking(move || {
                use bdk_electrum::electrum_client::ElectrumApi;
                let c = client.inner.lock().unwrap();
                c.inner
                    .transaction_broadcast(&tx)
                    .map_err(|e| BdkError::BroadcastFailed {
                        message: format!("Electrum broadcast failed: {}", e),
                    })?;
                Ok::<_, BdkError>(())
            })
            .await
            .map_err(|e| BdkError::BroadcastFailed {
                message: format!("Electrum broadcast task panicked: {}", e),
            })?
        }).await?;

        let mut w = self.inner.lock().unwrap();
        self.persist_wallet(&mut w)?;
        Ok(txid)
    }

    // ── Fee bumping ───────────────────────────────────────────────────────────

    pub fn build_fee_bump(
        &self,
        txid: String,
        new_fee_rate: f64,
    ) -> Result<Arc<Psbt>, BdkError> {
        let tid: Txid = txid.parse().map_err(|e| BdkError::InvalidTransaction {
            message: format!("Invalid txid '{}': {}", txid, e),
        })?;
        let sat_per_kwu = (new_fee_rate * 250.0) as u64;
        let fr = FeeRate::from_sat_per_kwu(sat_per_kwu);

        let mut w = self.inner.lock().unwrap();
        let mut builder = w.build_fee_bump(tid)?;
        builder.fee_rate(fr);
        let psbt = builder.finish()?;
        // A change address may have been revealed.
        self.persist_wallet(&mut w)?;

        Ok(Arc::new(Psbt {
            inner: Mutex::new(psbt),
        }))
    }

    // ── Script / SPK queries ──────────────────────────────────────────────────

    pub fn is_mine(&self, script_hex: String) -> Result<bool, BdkError> {
        let bytes = hex::decode(&script_hex).map_err(|_| BdkError::InvalidScript {
            message: "Invalid hex encoding".into(),
        })?;
        let script = ScriptBuf::from_bytes(bytes);
        let w = self.inner.lock().unwrap();
        Ok(w.is_mine(script))
    }

    pub fn derivation_of_spk(
        &self,
        script_hex: String,
    ) -> Result<Option<DerivationInfo>, BdkError> {
        let bytes = hex::decode(&script_hex).map_err(|_| BdkError::InvalidScript {
            message: "Invalid hex encoding".into(),
        })?;
        let script = ScriptBuf::from_bytes(bytes);
        let w = self.inner.lock().unwrap();
        Ok(w.derivation_of_spk(script).map(|(kc, idx)| DerivationInfo {
            keychain: kc.into(),
            index: idx,
        }))
    }

    // ── Descriptor / keychain info ────────────────────────────────────────────

    pub fn public_descriptor(&self, keychain: KeychainKind) -> Result<String, BdkError> {
        let w = self.inner.lock().unwrap();
        Ok(w.public_descriptor(keychain.into()).to_string())
    }

    pub fn descriptor_checksum(&self, keychain: KeychainKind) -> Result<String, BdkError> {
        let w = self.inner.lock().unwrap();
        Ok(w.descriptor_checksum(keychain.into()))
    }

    pub fn keychains(&self) -> Vec<KeychainInfo> {
        let w = self.inner.lock().unwrap();
        w.keychains()
            .map(|(kc, desc)| KeychainInfo {
                keychain: kc.into(),
                descriptor: desc.to_string(),
            })
            .collect()
    }

    pub fn policies(&self, keychain: KeychainKind) -> Result<Option<String>, BdkError> {
        let w = self.inner.lock().unwrap();
        #[allow(deprecated)]
        let policy = w
            .policies(keychain.into())
            .map_err(|e| BdkError::InvalidDescriptor {
                message: format!("Failed to compute policies: {}", e),
            })?;
        Ok(policy.map(|p| format!("{:?}", p)))
    }

    /// Spending policy of the keychain's descriptor as JSON (`null` for a
    /// plain single-key descriptor). Use the policy item `id`s to build a
    /// path map for `policy_condition`. Ids may differ from the deprecated
    /// `policies()` output when the wallet holds private keys, so don't mix
    /// them with `TxBuilder.policy_path`.
    pub fn spending_policy(&self, keychain: KeychainKind) -> Result<Option<String>, BdkError> {
        let w = self.inner.lock().unwrap();
        let policy = Self::extract_policy(&w, keychain)?;
        policy
            .map(|p| {
                serde_json::to_string(&p).map_err(|e| BdkError::Generic {
                    message: format!("Failed to serialize policy: {}", e),
                })
            })
            .transpose()
    }

    /// Timelock requirements of a spending path, for `TxBuilder.set_condition`.
    /// `path_map_json` maps policy item ids to the chosen child indexes, e.g.
    /// `{"abcd1234": [1]}`. Returns an empty condition for descriptors without
    /// a policy.
    pub fn policy_condition(
        &self,
        path_map_json: String,
        keychain: KeychainKind,
    ) -> Result<Condition, BdkError> {
        let path: BTreeMap<String, Vec<usize>> =
            serde_json::from_str(&path_map_json).map_err(|e| BdkError::TransactionBuildFailed {
                message: format!("Invalid policy path JSON: {}", e),
            })?;
        let w = self.inner.lock().unwrap();
        match Self::extract_policy(&w, keychain)? {
            Some(policy) => Ok(policy.get_condition(&path)?.into()),
            None => Ok(Condition::default()),
        }
    }

    // ── Experimental PSBT API (bdk-tx) ────────────────────────────────────────

    /// **Experimental.** Create a PSBT with bdk_wallet's unstable bdk-tx API.
    /// Sign the PSBT, then finalize it with the returned `finalizer`.
    /// Persists the wallet afterwards (a change address may be revealed).
    pub async fn create_psbt(
        self: Arc<Self>,
        params: Arc<PsbtParams>,
    ) -> Result<CreatePsbtResult, BdkError> {
        crate::run_async(async move {
            tokio::task::spawn_blocking(move || {
                let mut w = self.inner.lock().unwrap();
                let bdk_params = params.to_bdk(&w)?;
                let (psbt, finalizer) = w.create_psbt(bdk_params)?;
                self.persist_wallet(&mut w)?;
                Ok(CreatePsbtResult::new(psbt, finalizer))
            })
            .await
            .map_err(|e| BdkError::TransactionBuildFailed {
                message: format!("Transaction build task panicked: {}", e),
            })?
        })
        .await
    }

    /// **Experimental.** Replace one or more unconfirmed wallet transactions
    /// (RBF) with bdk_wallet's unstable bdk-tx API. The replacement spends the
    /// inputs of the originals, so `PsbtParams.add_utxo(s)` is ignored; add
    /// recipients again (they are not copied from the originals).
    /// Persists the wallet afterwards.
    pub async fn replace_by_fee(
        self: Arc<Self>,
        params: Arc<PsbtParams>,
        txids: Vec<String>,
    ) -> Result<CreatePsbtResult, BdkError> {
        crate::run_async(async move {
            tokio::task::spawn_blocking(move || {
                let mut w = self.inner.lock().unwrap();
                let txs = txids
                    .iter()
                    .map(|t| {
                        let txid = crate::psbt_params::parse_txid(t)?;
                        w.get_tx(txid)
                            .map(|c| Arc::clone(&c.tx_node.tx))
                            .ok_or_else(|| BdkError::FeeBumpTargetNotFound {
                                message: format!("Transaction {} not found in wallet", txid),
                            })
                    })
                    .collect::<Result<Vec<_>, _>>()?;
                let bdk_params = params.to_bdk(&w)?.replace_txs(txs);
                let (psbt, finalizer) = w.replace_by_fee(bdk_params)?;
                self.persist_wallet(&mut w)?;
                Ok(CreatePsbtResult::new(psbt, finalizer))
            })
            .await
            .map_err(|e| BdkError::TransactionBuildFailed {
                message: format!("Transaction build task panicked: {}", e),
            })?
        })
        .await
    }

    pub fn derivation_index(&self, keychain: KeychainKind) -> Option<u32> {
        let w = self.inner.lock().unwrap();
        w.derivation_index(keychain.into())
    }

    pub fn next_derivation_index(&self, keychain: KeychainKind) -> u32 {
        let w = self.inner.lock().unwrap();
        w.next_derivation_index(keychain.into())
    }

    // ── Chain state ───────────────────────────────────────────────────────────

    pub fn latest_checkpoint(&self) -> Option<BlockId> {
        let w = self.inner.lock().unwrap();
        let cp = w.latest_checkpoint();
        Some(BlockId {
            height: cp.height(),
            hash: cp.hash().to_string(),
        })
    }

    pub fn checkpoints(&self) -> Vec<BlockId> {
        let w = self.inner.lock().unwrap();
        w.checkpoints()
            .map(|cp| BlockId {
                height: cp.height(),
                hash: cp.hash().to_string(),
            })
            .collect()
    }

    // ── Persistence ───────────────────────────────────────────────────────────

    pub fn persist(&self) -> Result<bool, BdkError> {
        let mut w = self.inner.lock().unwrap();
        self.persist_wallet(&mut w)
    }

    // ── Accessors ─────────────────────────────────────────────────────────────

    pub fn network(&self) -> Network {
        let w = self.inner.lock().unwrap();
        w.network().into()
    }
}

/// Every output the wallet has stored, its own or not.
fn known_outpoints(w: &bdk_wallet::Wallet) -> HashSet<bitcoin::OutPoint> {
    w.tx_graph().all_txouts().map(|(op, _)| op).collect()
}

/// The unknown outputs spent by those unconfirmed transactions of `update` that
/// also spend a taproot output of the wallet. Taproot signatures commit to every
/// spent output, so `bdk_wallet` can't verify these transactions without them.
///
/// Don't apply the update while any is missing. `bdk_wallet` would drop the
/// transaction but keep the ones that spend its outputs, so the wallet would
/// count both the coins it spent and its change.
pub(crate) fn missing_taproot_prevouts(
    w: &bdk_wallet::Wallet,
    update: &bdk_wallet::Update,
) -> Vec<bitcoin::OutPoint> {
    // A full scan can find scripts that the wallet does not watch yet.
    let mut index = w.spk_index().clone();
    let _ = index.reveal_to_target_multi(&update.last_active_indices);

    let tx_update = &update.tx_update;
    let confirmed: HashSet<Txid> = tx_update.anchors.iter().map(|(_, txid)| *txid).collect();
    let txs: HashMap<Txid, &Transaction> = tx_update
        .txs
        .iter()
        .map(|tx| (tx.compute_txid(), &**tx))
        .collect();
    let prevout = |op: &bitcoin::OutPoint| {
        w.tx_graph()
            .get_txout(*op)
            .or_else(|| txs.get(&op.txid)?.output.get(op.vout as usize))
            .or_else(|| tx_update.txouts.get(op))
    };
    let spends_owned_taproot = |tx: &Transaction| {
        tx.input.iter().any(|txin| {
            prevout(&txin.previous_output).is_some_and(|txout| {
                txout.script_pubkey.is_p2tr()
                    && index.index_of_spk(txout.script_pubkey.clone()).is_some()
            })
        })
    };

    tx_update
        .txs
        .iter()
        .filter(|tx| !confirmed.contains(&tx.compute_txid()) && spends_owned_taproot(tx))
        .flat_map(|tx| tx.input.iter().map(|txin| txin.previous_output))
        .filter(|op| prevout(op).is_none())
        .collect()
}

/// Look up confirmed outputs that no confirmed transaction has spent. Fails if
/// one can't be found, e.g. because a new block has just spent it.
pub(crate) fn fetch_confirmed_txouts(
    rpc: &impl RpcApi,
    outpoints: Vec<bitcoin::OutPoint>,
) -> Result<Vec<(bitcoin::OutPoint, bitcoin::TxOut)>, BdkError> {
    outpoints
        .into_iter()
        .map(|op| {
            // Ignore the mempool: it would report the output as spent.
            let txout = rpc
                .get_tx_out(&op.txid, op.vout, Some(false))
                .map_err(|e| BdkError::SyncFailed {
                    message: format!("RPC get_tx_out failed: {}", e),
                })?
                .ok_or_else(|| missing_prevout_error("RPC", op))?;
            Ok((
                op,
                bitcoin::TxOut {
                    value: txout.value,
                    script_pubkey: ScriptBuf::from(txout.script_pub_key.hex),
                },
            ))
        })
        .collect()
}

fn missing_prevout_error(source: &str, op: bitcoin::OutPoint) -> BdkError {
    BdkError::SyncFailed {
        message: format!(
            "{source} sync failed: could not get output {op}, needed to verify an \
             unconfirmed transaction. Try again, or wait until it confirms"
        ),
    }
}

type KeychainSyncRequest =
    bdk_wallet::chain::spk_client::SyncRequest<(bdk_wallet::KeychainKind, u32)>;

/// A sync request for the chosen scripts, outpoints and txids. Like
/// `start_sync_with_revealed_spks`, it carries the chain tip and the txids
/// already expected under the chosen scripts, so a dropped or replaced
/// transaction of a chosen script is noticed.
pub(crate) fn build_scripts_sync_request(
    w: &bdk_wallet::Wallet,
    request: SyncScriptsRequest,
    inspector: Option<Arc<dyn SyncProgressInspector>>,
) -> Result<KeychainSyncRequest, BdkError> {
    use std::collections::BTreeSet;

    let positions: BTreeSet<(bdk_wallet::KeychainKind, u32)> = request
        .scripts
        .iter()
        .map(|p| (p.keychain.into(), p.index))
        .collect();

    let index = w.spk_index();
    let mut spks = Vec::with_capacity(positions.len());
    for (keychain, i) in positions {
        let revealed = index
            .last_revealed_index(keychain)
            .is_some_and(|last| i <= last);
        let spk = index
            .spk_at_index(keychain, i)
            .filter(|_| revealed)
            .ok_or_else(|| BdkError::Generic {
                message: format!("Script {:?}/{} is not revealed", keychain, i),
            })?;
        spks.push(((keychain, i), spk));
    }

    let outpoints = request
        .outpoints
        .iter()
        .map(OutPoint::to_bdk)
        .collect::<Result<Vec<_>, _>>()?;

    let txids = request
        .txids
        .iter()
        .map(|txid| {
            txid.parse::<Txid>()
                .map_err(|e| BdkError::InvalidTransaction {
                    message: format!("Invalid txid '{}': {}", txid, e),
                })
        })
        .collect::<Result<Vec<_>, _>>()?;

    let requested: BTreeSet<&ScriptBuf> = spks.iter().map(|(_, spk)| spk).collect();
    let chain = w.local_chain();
    let expected: Vec<(ScriptBuf, Txid)> = w
        .tx_graph()
        .list_expected_spk_txids(chain, chain.tip().block_id(), index, ..)
        .filter(|(spk, _)| requested.contains(spk))
        .collect();

    let builder = bdk_wallet::chain::spk_client::SyncRequest::builder()
        .chain_tip(chain.tip())
        .spks_with_indexes(spks)
        .outpoints(outpoints)
        .txids(txids)
        .expected_spk_txids(expected);

    Ok(match inspector {
        Some(insp) => builder.inspect(move |_item, progress| {
            insp.inspect(progress.consumed() as u64, progress.total() as u64);
        }),
        None => builder,
    }
    .build())
}

// Private helpers — NOT exported via uniffi.
impl Wallet {
    pub(crate) fn persist_wallet(
        &self,
        wallet: &mut PersistedWallet<Connection>,
    ) -> Result<bool, BdkError> {
        let mut conn = self.conn.lock().unwrap();
        wallet
            .persist(&mut *conn)
            .map_err(|e| BdkError::PersistError {
                message: format!("Failed to persist wallet: {}", e),
            })
    }

    /// Apply and persist an Electrum update, unless it lacks an output needed to
    /// verify one of its transactions.
    fn apply_electrum_update(&self, update: bdk_wallet::Update) -> Result<(), BdkError> {
        let mut w = self.inner.lock().unwrap();
        if let Some(op) = missing_taproot_prevouts(&w, &update).first() {
            return Err(missing_prevout_error("Electrum", *op));
        }
        w.apply_update(update)?;
        self.persist_wallet(&mut w)?;
        Ok(())
    }

    /// Persist `wallet`, then load a separate copy of it for a Kyoto recovery.
    /// Kyoto only checks filters for scripts within the wallet's lookahead,
    /// which is fixed when a wallet is loaded. The copy's lookahead reaches
    /// `used_script_index`, and is never below the default.
    pub(crate) fn reload_for_recovery(
        &self,
        wallet: &mut PersistedWallet<Connection>,
        used_script_index: u32,
    ) -> Result<PersistedWallet<Connection>, BdkError> {
        let lookahead = used_script_index.saturating_add(1).max(DEFAULT_LOOKAHEAD);
        self.persist_wallet(wallet)?;
        let mut conn = self.conn.lock().unwrap();
        bdk_wallet::Wallet::load()
            .lookahead(lookahead)
            .load_wallet(&mut *conn)?
            .ok_or_else(|| BdkError::PersistError {
                message: "Wallet not found in its database".into(),
            })
    }

    fn auto_persist(&self, wallet: &mut PersistedWallet<Connection>) {
        let _ = self.persist_wallet(wallet);
    }

    fn extract_policy(
        wallet: &bdk_wallet::Wallet,
        keychain: KeychainKind,
    ) -> Result<Option<Policy>, BdkError> {
        wallet
            .public_descriptor(keychain.into())
            .extract_policy(
                &SignersContainer::default(),
                BuildSatisfaction::None,
                wallet.secp_ctx(),
            )
            .map_err(|e| BdkError::InvalidDescriptor {
                message: format!("Failed to compute policy: {}", e),
            })
    }

    fn decode_tx(&self, tx_hex: &str) -> Result<Transaction, BdkError> {
        let bytes = hex::decode(tx_hex).map_err(|_| BdkError::InvalidTransaction {
            message: "Invalid hex encoding".into(),
        })?;
        consensus::encode::deserialize(&bytes).map_err(|e| BdkError::InvalidTransaction {
            message: format!("Failed to deserialize transaction: {}", e),
        })
    }

    fn convert_tx_details(td: &bdk_wallet::TxDetails, network: bitcoin::Network) -> TxDetails {
        let tx = &td.tx;

        let inputs: Vec<TxInput> = tx.input.iter().map(|inp| {
            TxInput {
                previous_txid: inp.previous_output.txid.to_string(),
                previous_vout: inp.previous_output.vout,
                sequence: inp.sequence.0,
                script_sig_hex: hex::encode(inp.script_sig.as_bytes()),
                witness: inp.witness.iter().map(|w| hex::encode(w)).collect(),
            }
        }).collect();

        let outputs: Vec<TxOutput> = tx.output.iter().map(|out| {
            let script_hex = hex::encode(out.script_pubkey.as_bytes());
            let address = bitcoin::Address::from_script(&out.script_pubkey, network)
                .ok()
                .map(|a| a.to_string());
            TxOutput {
                value: out.value.to_sat(),
                script_pubkey_hex: script_hex,
                address,
            }
        }).collect();

        TxDetails {
            txid: td.txid.to_string(),
            sent: td.sent.to_sat(),
            received: td.received.to_sat(),
            fee: td.fee.map(|f| f.to_sat()),
            fee_rate: td.fee_rate.map(|r| r.to_sat_per_vb_ceil() as f64),
            balance_delta: td.balance_delta.to_sat(),
            confirmation_block_time: chain_position_to_confirmation(&td.chain_position),
            version: tx.version.0,
            locktime: tx.lock_time.to_consensus_u32(),
            inputs,
            outputs,
        }
    }

    /// Shared tx-building logic for send / send_with_electrum.
    fn build_send_tx(
        &self,
        address: &str,
        amount_sats: u64,
        fee_rate: f64,
    ) -> Result<Transaction, BdkError> {
        let mut w = self.inner.lock().unwrap();
        let network = w.network();

        let addr = address
            .parse::<bitcoin::Address<bitcoin::address::NetworkUnchecked>>()
            .map_err(|e| BdkError::InvalidAddress {
                message: format!("Cannot parse address '{}': {}", address, e),
            })?
            .require_network(network)
            .map_err(|e| BdkError::InvalidAddress {
                message: format!("Address '{}' not valid for network {:?}: {}", address, network, e),
            })?;

        let sat_per_kwu = (fee_rate * 250.0) as u64;
        let fr = FeeRate::from_sat_per_kwu(sat_per_kwu);

        let mut builder = w.build_tx();
        builder
            .add_recipient(addr.script_pubkey(), Amount::from_sat(amount_sats))
            .fee_rate(fr);

        let mut psbt = builder.finish()?;
        #[allow(deprecated)]
        w.sign(&mut psbt, SignOptions::default())?;

        psbt.extract_tx().map_err(|e| BdkError::InvalidPsbt {
            message: format!("Failed to extract tx: {}", e),
        })
    }

    /// Shared tx-building logic for drain / drain_with_electrum.
    fn build_drain_tx(
        &self,
        address: &str,
        fee_rate: f64,
    ) -> Result<Transaction, BdkError> {
        let mut w = self.inner.lock().unwrap();
        let network = w.network();

        let addr = address
            .parse::<bitcoin::Address<bitcoin::address::NetworkUnchecked>>()
            .map_err(|e| BdkError::InvalidAddress {
                message: format!("Cannot parse address '{}': {}", address, e),
            })?
            .require_network(network)
            .map_err(|e| BdkError::InvalidAddress {
                message: format!("Address '{}' not valid for network {:?}: {}", address, network, e),
            })?;

        let sat_per_kwu = (fee_rate * 250.0) as u64;
        let fr = FeeRate::from_sat_per_kwu(sat_per_kwu);

        let mut builder = w.build_tx();
        builder
            .drain_wallet()
            .drain_to(addr.script_pubkey())
            .fee_rate(fr);

        let mut psbt = builder.finish()?;
        #[allow(deprecated)]
        w.sign(&mut psbt, SignOptions::default())?;

        psbt.extract_tx().map_err(|e| BdkError::InvalidPsbt {
            message: format!("Failed to extract tx: {}", e),
        })
    }
}
