//! Offline tests for the bdk_wallet 3.2 APIs. In-crate so wallets can be
//! funded directly through the inner `bdk_wallet::Wallet`.

use std::sync::Arc;

use bdk_wallet::bitcoin::{
    self, absolute, block, hashes::Hash, transaction, Amount, Block, CompactTarget, TxIn,
    TxMerkleNode, TxOut,
};
use bdk_wallet::signer::SignersContainer;

use crate::*;

const XPRV: &str = "tprv8ZgxMBicQKsPd3EupYiPRhaMooHKUHJxNsTfYuScep13go8QFfHdtkG9nRkFGb7busX4isf6X9dURGCoKgitaApQ6MupRhZMcELAxTBRJgS";
const RECIPIENT: &str = "bcrt1q3qtze4ys45tgdvguj66zrk4fu6hq3a3v9pfly5";

fn external_desc() -> String {
    format!("wpkh({XPRV}/84'/1'/0'/0/*)")
}

fn internal_desc() -> String {
    format!("wpkh({XPRV}/84'/1'/0'/1/*)")
}

fn new_wallet() -> Arc<Wallet> {
    Arc::new(
        Wallet::new(
            external_desc(),
            Some(internal_desc()),
            Network::Regtest,
            ":memory:".into(),
        )
        .unwrap(),
    )
}

/// Like `new_wallet`, but watch-only and from one multipath descriptor.
/// Miniscript can't parse multipath private keys.
fn new_multipath_wallet() -> Arc<Wallet> {
    use bdk_wallet::bitcoin::bip32::{DerivationPath, Xpriv, Xpub};
    use std::str::FromStr;

    let secp = bitcoin::secp256k1::Secp256k1::new();
    let xprv = Xpriv::from_str(XPRV).unwrap();
    let path = DerivationPath::from_str("m/84'/1'/0'").unwrap();
    let xpub = Xpub::from_priv(&secp, &xprv.derive_priv(&secp, &path).unwrap());
    let fp = xprv.fingerprint(&secp);
    let desc = format!("wpkh([{fp}/84'/1'/0']{xpub}/<0;1>/*)");

    Arc::new(Wallet::new_from_multipath(desc, Network::Regtest, ":memory:".into()).unwrap())
}

fn new_taproot_wallet() -> Arc<Wallet> {
    Arc::new(
        Wallet::new(
            format!("tr({XPRV}/86'/1'/0'/0/*)"),
            Some(format!("tr({XPRV}/86'/1'/0'/1/*)")),
            Network::Regtest,
            ":memory:".into(),
        )
        .unwrap(),
    )
}

fn block_on<F: std::future::Future>(f: F) -> F::Output {
    crate::RUNTIME.block_on(f)
}

/// A `version` tx paying `sats` to a new external address. `seed` keeps the
/// dummy funding inputs distinct.
fn funding_tx(w: &mut bdk_wallet::Wallet, sats: u64, seed: u8, version: i32) -> bitcoin::Transaction {
    let spk = w
        .reveal_next_address(bdk_wallet::KeychainKind::External)
        .script_pubkey();
    bitcoin::Transaction {
        version: transaction::Version(version),
        lock_time: absolute::LockTime::ZERO,
        input: vec![TxIn {
            previous_output: bitcoin::OutPoint::new(bitcoin::Txid::from_byte_array([seed; 32]), 0),
            ..Default::default()
        }],
        output: vec![TxOut {
            value: Amount::from_sat(sats),
            script_pubkey: spk,
        }],
    }
}

/// Confirm an output of `sats` to the wallet in a new block and return its outpoint.
fn fund(wallet: &Wallet, sats: u64, seed: u8) -> bitcoin::OutPoint {
    let mut w = wallet.inner.lock().unwrap();
    let tx = funding_tx(&mut w, sats, seed, 2);
    let tip = w.latest_checkpoint().block_id();
    let block = Block {
        header: block::Header {
            version: block::Version::ONE,
            prev_blockhash: tip.hash,
            merkle_root: TxMerkleNode::all_zeros(),
            time: 0,
            bits: CompactTarget::from_consensus(0x207fffff),
            nonce: seed as u32,
        },
        txdata: vec![tx.clone()],
    };
    w.apply_block(&block, tip.height + 1).unwrap();
    bitcoin::OutPoint::new(tx.compute_txid(), 0)
}

/// Add an unconfirmed `version` output of `sats` to the wallet and return its outpoint.
fn fund_unconfirmed(wallet: &Wallet, sats: u64, seed: u8, version: i32) -> bitcoin::OutPoint {
    let mut w = wallet.inner.lock().unwrap();
    let tx = funding_tx(&mut w, sats, seed, version);
    let op = bitcoin::OutPoint::new(tx.compute_txid(), 0);
    w.apply_unconfirmed_txs([(tx, 1)]);
    op
}

/// A signed transaction that spends 100k sats of a taproot wallet together with
/// a foreign output, and pays change back to the wallet.
struct Payjoin {
    funding: bitcoin::Transaction,
    foreign_parent: bitcoin::Transaction,
    foreign: bitcoin::OutPoint,
    tx: bitcoin::Transaction,
    change: bitcoin::OutPoint,
}

impl Payjoin {
    /// Fund `wallet` and build the transaction, without adding it to the wallet.
    fn new(wallet: &Wallet) -> Self {
        let owned = fund_unconfirmed(wallet, 100_000, 1, 2);
        let recipient = RECIPIENT
            .parse::<bitcoin::Address<_>>()
            .unwrap()
            .assume_checked()
            .script_pubkey();

        let mut w = wallet.inner.lock().unwrap();
        let funding = w.get_tx(owned.txid).unwrap().tx_node.tx.as_ref().clone();
        let mut foreign_parent = funding.clone();
        foreign_parent.input[0].previous_output.vout = 1;
        foreign_parent.output[0] = TxOut {
            value: Amount::from_sat(50_000),
            script_pubkey: recipient.clone(),
        };
        let foreign = bitcoin::OutPoint::new(foreign_parent.compute_txid(), 0);

        let mut builder = w.build_tx();
        builder
            .add_utxo(owned)
            .unwrap()
            .add_foreign_utxo(
                foreign,
                bitcoin::psbt::Input {
                    witness_utxo: Some(foreign_parent.output[0].clone()),
                    ..Default::default()
                },
                bitcoin::Weight::from_wu(107),
            )
            .unwrap()
            .add_recipient(recipient.clone(), Amount::from_sat(120_000))
            .only_witness_utxo();
        let mut psbt = builder.finish().unwrap();
        let tx = sign_trusting_witness_utxos(&w, &mut psbt);
        let vout = tx.output.iter().position(|o| o.script_pubkey != recipient);
        let change = bitcoin::OutPoint::new(tx.compute_txid(), vout.unwrap() as u32);
        Self {
            funding,
            foreign_parent,
            foreign,
            tx,
            change,
        }
    }
}

fn sign_trusting_witness_utxos(
    w: &bdk_wallet::Wallet,
    psbt: &mut bitcoin::Psbt,
) -> bitcoin::Transaction {
    let opts = bdk_wallet::SignOptions {
        trust_witness_utxo: true,
        ..Default::default()
    };
    #[allow(deprecated)]
    w.sign(psbt, opts).unwrap();
    psbt.clone().extract_tx_unchecked_fee_rate()
}

fn ffi_outpoint(op: bitcoin::OutPoint) -> OutPoint {
    OutPoint {
        txid: op.txid.to_string(),
        vout: op.vout,
    }
}

/// Sign without finalizing, so finalization can be tested separately.
fn sign_only(wallet: &Wallet, psbt: &Psbt) {
    let w = wallet.inner.lock().unwrap();
    let secp = w.secp_ctx();
    let containers: Vec<SignersContainer> = [external_desc(), internal_desc()]
        .iter()
        .map(|d| {
            let (desc, keymap) =
                bdk_wallet::descriptor::Descriptor::parse_descriptor(secp, d).unwrap();
            SignersContainer::build(keymap, &desc, secp)
        })
        .collect();
    let refs: Vec<&SignersContainer> = containers.iter().collect();
    let opts = bdk_wallet::SignOptions {
        try_finalize: false,
        ..Default::default()
    };
    let finalized = w
        .sign_with_signers(&mut psbt.inner.lock().unwrap(), &refs, opts)
        .unwrap();
    assert!(!finalized);
}

fn send_params(amount: u64, fee_rate: f64) -> Arc<PsbtParams> {
    let params = Arc::new(PsbtParams::new());
    params.add_recipient(RECIPIENT.into(), amount);
    params.fee_rate(fee_rate);
    params
}

fn unsigned_tx(psbt: &Psbt) -> bitcoin::Transaction {
    psbt.inner.lock().unwrap().unsigned_tx.clone()
}

// ═══════════════════════════════════════════════════════════════════════════════
//  create_psbt / Finalizer
// ═══════════════════════════════════════════════════════════════════════════════

#[test]
fn create_psbt_sign_and_finalize() {
    let wallet = new_wallet();
    fund(&wallet, 100_000, 1);

    let res = block_on(wallet.clone().create_psbt(send_params(50_000, 2.0))).unwrap();

    // Unsigned inputs cannot be satisfied, and the PSBT is left untouched.
    let outcome = res.finalizer.finalize(res.psbt.clone());
    assert!(!outcome.is_finalized);
    assert_eq!(outcome.inputs.len(), 1);
    assert!(matches!(
        outcome.inputs[0].outcome,
        FinalizeInputOutcome::CouldNotSatisfy { .. }
    ));

    // Non-deprecated signing path, finalizes via the wallet.
    let finalized = wallet
        .sign_with_descriptors(res.psbt.clone(), vec![external_desc(), internal_desc()])
        .unwrap();
    assert!(finalized);

    let outcome = res.finalizer.finalize(res.psbt.clone());
    assert!(outcome.is_finalized);
    assert_eq!(
        outcome.inputs[0].outcome,
        FinalizeInputOutcome::AlreadyFinalized
    );

    let tx = res.psbt.extract_tx_hex().unwrap();
    assert!(!tx.is_empty());
    let unsigned = unsigned_tx(&res.psbt);
    assert!(unsigned.output.iter().any(|o| o.value.to_sat() == 50_000));
    // Change output → change address revealed and persisted.
    assert_eq!(unsigned.output.len(), 2);
    assert_eq!(wallet.derivation_index(KeychainKind::Internal), Some(0));
}

#[test]
fn finalizer_finalizes_signed_inputs() {
    let wallet = new_wallet();
    fund(&wallet, 100_000, 1);
    fund(&wallet, 100_000, 2);

    let res = block_on(wallet.clone().create_psbt(send_params(150_000, 1.0))).unwrap();
    sign_only(&wallet, &res.psbt);

    let outcome = res.finalizer.finalize(res.psbt.clone());
    assert!(outcome.is_finalized);
    assert_eq!(outcome.inputs.len(), 2);
    assert!(outcome
        .inputs
        .iter()
        .all(|i| i.outcome == FinalizeInputOutcome::Finalized));
    assert_eq!(
        outcome.inputs.iter().map(|i| i.input_index).collect::<Vec<_>>(),
        vec![0, 1]
    );
}

#[test]
fn create_psbt_no_recipients() {
    let wallet = new_wallet();
    fund(&wallet, 100_000, 1);
    let err = block_on(wallet.clone().create_psbt(Arc::new(PsbtParams::new()))).err();
    assert!(matches!(err, Some(BdkError::NoRecipients { .. })));
}

#[test]
fn create_psbt_insufficient_funds() {
    let wallet = new_wallet();
    fund(&wallet, 10_000, 1);
    let err = block_on(wallet.clone().create_psbt(send_params(50_000, 1.0))).err();
    assert!(matches!(err, Some(BdkError::InsufficientFunds { .. })));
}

#[test]
fn create_psbt_utxo_filters() {
    let wallet = new_wallet();
    let op = fund(&wallet, 100_000, 1);

    // Unspendable.
    let params = send_params(10_000, 1.0);
    params.add_unspendable(ffi_outpoint(op)).unwrap();
    assert!(block_on(wallet.clone().create_psbt(params)).is_err());

    // One confirmation at tip.
    let params = send_params(10_000, 1.0);
    params.exclude_below_confirmations(2);
    assert!(block_on(wallet.clone().create_psbt(params)).is_err());

    let params = send_params(10_000, 1.0);
    params.exclude_unconfirmed();
    assert!(block_on(wallet.clone().create_psbt(params)).is_ok());

    // Funds are on the external keychain.
    let params = send_params(10_000, 1.0);
    params.change_policy(ChangeSpendPolicy::OnlyChange);
    assert!(block_on(wallet.clone().create_psbt(params)).is_err());

    let params = send_params(10_000, 1.0);
    params.change_policy(ChangeSpendPolicy::ChangeForbidden);
    assert!(block_on(wallet.clone().create_psbt(params)).is_ok());
}

#[test]
fn create_psbt_truc_parents() {
    let insufficient = |r: Result<CreatePsbtResult, BdkError>| {
        matches!(r.err(), Some(BdkError::InsufficientFunds { .. }))
    };
    let v3_params = |amount| {
        let params = send_params(amount, 1.0);
        params.version(3);
        params
    };

    // Unconfirmed v2 parent: v2 only.
    let wallet = new_wallet();
    fund_unconfirmed(&wallet, 100_000, 1, 2);
    assert!(insufficient(block_on(wallet.clone().create_psbt(v3_params(10_000)))));
    assert!(block_on(wallet.clone().create_psbt(send_params(10_000, 1.0))).is_ok());

    // Unconfirmed v3 parent: v3 only, unless added manually.
    let wallet = new_wallet();
    let op = fund_unconfirmed(&wallet, 100_000, 1, 3);
    assert!(insufficient(block_on(wallet.clone().create_psbt(send_params(10_000, 1.0)))));
    let res = block_on(wallet.clone().create_psbt(v3_params(10_000))).unwrap();
    assert_eq!(unsigned_tx(&res.psbt).input[0].previous_output, op);
    let params = send_params(10_000, 1.0);
    params.add_utxo(ffi_outpoint(op)).unwrap();
    assert!(block_on(wallet.clone().create_psbt(params)).is_ok());

    // Confirmed parents are always spendable.
    let wallet = new_wallet();
    fund(&wallet, 100_000, 1);
    assert!(block_on(wallet.clone().create_psbt(v3_params(10_000))).is_ok());
}

#[test]
fn create_psbt_sweep_to_change_address() {
    let wallet = new_wallet();
    fund(&wallet, 100_000, 1);
    fund(&wallet, 50_000, 2);

    let params = Arc::new(PsbtParams::new());
    params.coin_selection(SelectionStrategy::All);
    params.change_address(RECIPIENT.into());
    let res = block_on(wallet.clone().create_psbt(params)).unwrap();
    let tx = unsigned_tx(&res.psbt);
    assert_eq!(tx.input.len(), 2);
    assert_eq!(tx.output.len(), 1);
    let fee = res.psbt.fee_amount().unwrap();
    assert_eq!(tx.output[0].value.to_sat() + fee, 150_000);
}

#[test]
fn create_psbt_layout_options() {
    let wallet = new_wallet();
    let a = fund(&wallet, 100_000, 1);
    fund(&wallet, 100_000, 2);

    let params = send_params(20_000, 1.0);
    params.add_utxo(ffi_outpoint(a)).unwrap();
    params.manually_selected_only();
    params.sequence_override(ffi_outpoint(a), 0xFFFF_FFFD).unwrap();
    params.version(3);
    params.locktime(100);
    params.ordering(TxOrdering::Untouched);
    params.add_data(b"hello".to_vec());

    let res = block_on(wallet.clone().create_psbt(params)).unwrap();
    let tx = unsigned_tx(&res.psbt);
    assert_eq!(tx.input.len(), 1);
    assert_eq!(tx.input[0].previous_output, a);
    assert_eq!(tx.input[0].sequence.0, 0xFFFF_FFFD);
    assert_eq!(tx.version.0, 3);
    assert_eq!(tx.lock_time.to_consensus_u32(), 100);
    // Untouched: recipient, OP_RETURN, then change.
    assert_eq!(tx.output[0].value.to_sat(), 20_000);
    assert!(tx.output[1].script_pubkey.is_op_return());
}

#[test]
fn create_psbt_lowest_fee_and_assets() {
    let wallet = new_wallet();
    fund(&wallet, 100_000, 1);

    let params = send_params(30_000, 3.0);
    params.coin_selection(SelectionStrategy::LowestFee {
        longterm_fee_rate: 1.0,
        max_rounds: 10_000,
    });
    // Timelock-only assets fall back to the wallet's keys.
    params
        .add_assets(SpendAssets {
            keys: vec![],
            after: Some(1),
            older: None,
        })
        .unwrap();
    assert!(block_on(wallet.clone().create_psbt(params)).is_ok());

    let params = send_params(30_000, 1.0);
    let bad = params.add_assets(SpendAssets {
        keys: vec!["not a key".into()],
        after: None,
        older: None,
    });
    assert!(matches!(bad, Err(BdkError::KeyError { .. })));
}

// ═══════════════════════════════════════════════════════════════════════════════
//  replace_by_fee
// ═══════════════════════════════════════════════════════════════════════════════

#[test]
fn replace_by_fee_bumps_fee() {
    let wallet = new_wallet();
    let funding = fund(&wallet, 100_000, 1);

    let original = block_on(wallet.clone().create_psbt(send_params(40_000, 2.0))).unwrap();
    wallet
        .sign_with_descriptors(original.psbt.clone(), vec![external_desc(), internal_desc()])
        .unwrap();
    let original_fee = original.psbt.fee_amount().unwrap();
    let tx = original.psbt.inner.lock().unwrap().clone().extract_tx().unwrap();
    let txid = tx.compute_txid();
    wallet
        .inner
        .lock()
        .unwrap()
        .apply_unconfirmed_txs([(tx, 1)]);

    let res = block_on(
        wallet
            .clone()
            .replace_by_fee(send_params(40_000, 10.0), vec![txid.to_string()]),
    )
    .unwrap();
    let replacement = unsigned_tx(&res.psbt);
    assert!(replacement.input.iter().any(|i| i.previous_output == funding));
    assert!(res.psbt.fee_amount().unwrap() > original_fee);

    // Unknown txid.
    let err = block_on(wallet.clone().replace_by_fee(
        send_params(40_000, 10.0),
        vec![bitcoin::Txid::from_byte_array([9; 32]).to_string()],
    ))
    .err();
    assert!(matches!(err, Some(BdkError::FeeBumpTargetNotFound { .. })));

    // Confirmed transaction.
    let err = block_on(
        wallet
            .clone()
            .replace_by_fee(send_params(40_000, 10.0), vec![funding.txid.to_string()]),
    )
    .err();
    assert!(err.is_some());
}

#[test]
fn replace_by_fee_refuses_forged_transactions() {
    let wallet = new_wallet();

    // An unsigned spend of a funding tx the wallet has not seen yet cannot be
    // checked on arrival, only once the funding tx is known.
    let (funding, forged_txid) = {
        let mut w = wallet.inner.lock().unwrap();
        let funding = funding_tx(&mut w, 100_000, 1, 2);
        let mut forged = funding_tx(&mut w, 90_000, 2, 2);
        forged.input[0].previous_output = bitcoin::OutPoint::new(funding.compute_txid(), 0);
        let txid = forged.compute_txid();
        w.apply_unconfirmed_txs([(forged, 1)]);
        assert!(w.get_tx(txid).is_some());
        (funding, txid)
    };
    wallet.inner.lock().unwrap().apply_unconfirmed_txs([(funding, 1)]);

    let err = block_on(
        wallet
            .clone()
            .replace_by_fee(send_params(40_000, 10.0), vec![forged_txid.to_string()]),
    )
    .err();
    assert!(matches!(err, Some(BdkError::FeeBumpIrreplaceable { .. })));
}

// ═══════════════════════════════════════════════════════════════════════════════
//  Bitcoin Core RPC sync
// ═══════════════════════════════════════════════════════════════════════════════

#[test]
fn mempool_taproot_spend_with_foreign_input_needs_its_prevout() {
    use crate::wallet::missing_taproot_prevouts;

    let wallet = new_taproot_wallet();
    let payjoin = Payjoin::new(&wallet);
    let mut w = wallet.inner.lock().unwrap();
    // Spends change that is only known from the same batch, and a second foreign
    // output.
    let mut child = funding_tx(&mut w, 1_000, 8, 2);
    let child_foreign = child.input[0].previous_output;
    child.input.push(TxIn {
        previous_output: payjoin.change,
        ..Default::default()
    });
    // Does not spend the wallet's coins, so its input is not looked up.
    let unrelated = funding_tx(&mut w, 1_000, 9, 2);
    let txid = payjoin.tx.compute_txid();
    let mut update = bdk_wallet::Update::default();
    update.tx_update.txs = [payjoin.tx, child, unrelated].map(Arc::new).to_vec();
    let mempool: Vec<_> = update.tx_update.txs.iter().map(|tx| (tx.clone(), 1)).collect();

    let missing = missing_taproot_prevouts(&w, &update);
    assert_eq!(missing, [payjoin.foreign, child_foreign]);
    w.apply_unconfirmed_txs(mempool.clone());
    assert!(w.get_tx(txid).is_none());

    // The outputs can come with the update or from the wallet.
    let foreign_txout = payjoin.foreign_parent.output[0].clone();
    let mut complete = update.clone();
    for op in [payjoin.foreign, child_foreign] {
        complete.tx_update.txouts.insert(op, foreign_txout.clone());
        w.insert_txout(op, foreign_txout.clone());
    }
    assert_eq!(missing_taproot_prevouts(&new_taproot_wallet().inner.lock().unwrap(), &complete), []);
    assert_eq!(missing_taproot_prevouts(&w, &update), []);
    w.apply_unconfirmed_txs(mempool);
    assert!(w.get_tx(txid).is_some());
}

#[test]
fn unverifiable_spends_only_matter_while_unconfirmed_and_owned() {
    use crate::wallet::missing_taproot_prevouts;
    use bdk_wallet::chain::{BlockId, ConfirmationBlockTime};

    let payjoin = Payjoin::new(&new_taproot_wallet());
    let mut update = bdk_wallet::Update::default();
    update.tx_update.txs = vec![Arc::new(payjoin.funding), Arc::new(payjoin.tx.clone())];

    // Not a spend of this wallet's coins.
    let other = new_wallet();
    assert_eq!(missing_taproot_prevouts(&other.inner.lock().unwrap(), &update), []);

    // A wallet that never saw the coin still recognizes it in the update.
    let wallet = new_taproot_wallet();
    let w = wallet.inner.lock().unwrap();
    assert_eq!(missing_taproot_prevouts(&w, &update), [payjoin.foreign]);

    let anchor = ConfirmationBlockTime {
        block_id: BlockId {
            height: 1,
            hash: bitcoin::BlockHash::all_zeros(),
        },
        confirmation_time: 0,
    };
    update.tx_update.anchors.insert((anchor, payjoin.tx.compute_txid()));
    assert_eq!(missing_taproot_prevouts(&w, &update), []);
}

#[test]
fn full_scan_finds_unverifiable_spends_past_the_lookahead() {
    let owner = new_taproot_wallet();
    let external = bdk_wallet::KeychainKind::External;
    let _ = owner.inner.lock().unwrap().reveal_addresses_to(external, 39);
    let payjoin = Payjoin::new(&owner);

    let mut update = bdk_wallet::Update::default();
    update.tx_update.txs = vec![Arc::new(payjoin.funding), Arc::new(payjoin.tx)];
    let wallet = new_taproot_wallet();
    let w = wallet.inner.lock().unwrap();
    assert_eq!(crate::wallet::missing_taproot_prevouts(&w, &update), []);
    update.last_active_indices.insert(external, 40);
    let missing = crate::wallet::missing_taproot_prevouts(&w, &update);
    assert_eq!(missing, [payjoin.foreign]);
}

#[test]
fn rpc_txout_lookup_fails_when_an_output_is_not_found() {
    use bdk_bitcoind_rpc::bitcoincore_rpc::{jsonrpc::serde, Error, RpcApi};

    /// Answers `gettxout` for output 0, fails for output 1 and finds no other.
    struct FakeNode;
    impl RpcApi for FakeNode {
        fn call<T: for<'a> serde::de::Deserialize<'a>>(
            &self,
            cmd: &str,
            args: &[serde_json::Value],
        ) -> Result<T, Error> {
            assert_eq!(cmd, "gettxout");
            assert_eq!(args[2], false);
            let reply = match args[1].as_u64().unwrap() {
                0 => serde_json::json!({
                    "bestblock": "00".repeat(32),
                    "confirmations": 1,
                    "value": 0.0005,
                    "scriptPubKey": { "asm": "1", "hex": "51" },
                    "coinbase": false,
                }),
                1 => return Err(Error::UnexpectedStructure),
                _ => serde_json::Value::Null,
            };
            Ok(serde_json::from_value(reply)?)
        }
    }

    let [found, failing, unknown] = [0, 1, 2]
        .map(|vout| bitcoin::OutPoint::new(bitcoin::Txid::from_byte_array([7; 32]), vout));
    let lookup = |ops: &[_]| crate::wallet::fetch_confirmed_txouts(&FakeNode, ops.to_vec());
    let expected = TxOut {
        value: Amount::from_sat(50_000),
        script_pubkey: bitcoin::ScriptBuf::from(vec![0x51]),
    };
    assert_eq!(lookup(&[found]).unwrap(), [(found, expected)]);
    for op in [failing, unknown] {
        assert!(matches!(lookup(&[found, op]), Err(BdkError::SyncFailed { .. })));
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
//  try_finalize_psbt / sign_with_descriptors
// ═══════════════════════════════════════════════════════════════════════════════

#[test]
fn try_finalize_psbt_outcomes() {
    let wallet = new_wallet();
    fund(&wallet, 100_000, 1);

    let builder = TxBuilder::new();
    builder.add_recipient(RECIPIENT.into(), 10_000);
    let psbt = block_on(builder.finish(wallet.clone())).unwrap();

    let outcome = wallet.try_finalize_psbt(psbt.clone()).unwrap();
    assert!(!outcome.is_finalized);
    assert!(matches!(
        outcome.inputs[0].outcome,
        FinalizeInputOutcome::CouldNotSatisfy { .. }
    ));

    sign_only(&wallet, &psbt);
    let outcome = wallet.try_finalize_psbt(psbt.clone()).unwrap();
    assert!(outcome.is_finalized);
    assert_eq!(outcome.inputs[0].outcome, FinalizeInputOutcome::Finalized);

    let outcome = wallet.try_finalize_psbt(psbt).unwrap();
    assert!(outcome.is_finalized);
    assert_eq!(
        outcome.inputs[0].outcome,
        FinalizeInputOutcome::AlreadyFinalized
    );
}

#[test]
fn sign_with_descriptors_errors_and_wrong_keys() {
    let wallet = new_wallet();
    fund(&wallet, 100_000, 1);
    let builder = TxBuilder::new();
    builder.add_recipient(RECIPIENT.into(), 10_000);
    let psbt = block_on(builder.finish(wallet.clone())).unwrap();

    let err = wallet.sign_with_descriptors(psbt.clone(), vec!["garbage".into()]);
    assert!(matches!(err, Err(BdkError::InvalidDescriptor { .. })));

    // Different account → no signature, not finalized.
    let other = format!("wpkh({XPRV}/84'/1'/1'/0/*)");
    assert!(!wallet.sign_with_descriptors(psbt, vec![other]).unwrap());
}

#[test]
fn sign_multipath_wallet_with_single_path_descriptors() {
    // Sign with one private descriptor per path.
    let wallet = new_multipath_wallet();
    fund(&wallet, 100_000, 1);

    let res = block_on(wallet.clone().create_psbt(send_params(10_000, 1.0))).unwrap();
    assert!(wallet
        .sign_with_descriptors(res.psbt.clone(), vec![external_desc(), internal_desc()])
        .unwrap());
    assert!(res.psbt.extract_tx_hex().is_ok());
}

// ═══════════════════════════════════════════════════════════════════════════════
//  Conditions
// ═══════════════════════════════════════════════════════════════════════════════

const KEY_A: &str = "0279be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798";
const KEY_B: &str = "02c6047f9441ed7d6d3045406e95c07cd85c778e4b8cef3ca7abac09b95c709ee5";
const KEY_C: &str = "02f9308a019258c31049344f85f89d5229b531c845836f99b08601f113bce036f9";

#[test]
fn spending_policy_and_policy_condition() {
    let wallet = Wallet::new(
        format!("wsh(or_d(pk({KEY_A}),and_v(v:pk({KEY_B}),older(144))))"),
        Some(format!("wsh(or_d(pk({KEY_C}),and_v(v:pk({KEY_B}),older(144))))")),
        Network::Regtest,
        ":memory:".into(),
    )
    .unwrap();

    let json = wallet
        .spending_policy(KeychainKind::External)
        .unwrap()
        .expect("policy");
    let policy: serde_json::Value = serde_json::from_str(&json).unwrap();
    let id = policy["id"].as_str().unwrap();

    let timelocked = wallet
        .policy_condition(format!(r#"{{"{id}":[1]}}"#), KeychainKind::External)
        .unwrap();
    assert_eq!(
        timelocked,
        Condition {
            csv: Some(144),
            timelock: None
        }
    );

    let key_path = wallet
        .policy_condition(format!(r#"{{"{id}":[0]}}"#), KeychainKind::External)
        .unwrap();
    assert_eq!(key_path, Condition::default());

    // Path required for this descriptor.
    assert!(wallet
        .policy_condition("{}".into(), KeychainKind::External)
        .is_err());
    assert!(wallet
        .policy_condition("not json".into(), KeychainKind::External)
        .is_err());
}

#[test]
fn single_key_policy_condition_is_empty() {
    let wallet = new_wallet();
    assert_eq!(
        wallet
            .policy_condition("{}".into(), KeychainKind::External)
            .unwrap(),
        Condition::default()
    );
    // Deprecated API unchanged.
    assert!(wallet.policies(KeychainKind::External).is_ok());
}

#[test]
fn tx_builder_set_condition() {
    let wallet = new_wallet();
    fund(&wallet, 100_000, 1);

    let builder = TxBuilder::new();
    builder.add_recipient(RECIPIENT.into(), 10_000);
    builder.set_condition(Condition {
        csv: Some(6),
        timelock: Some(50),
    });
    let psbt = block_on(builder.finish(wallet.clone())).unwrap();
    let tx = unsigned_tx(&psbt);
    assert_eq!(tx.lock_time.to_consensus_u32(), 50);
    assert!(tx.input.iter().all(|i| i.sequence.0 == 6));
}

#[test]
fn tx_builder_sighash() {
    let wallet = new_wallet();
    fund(&wallet, 100_000, 1);

    let builder = TxBuilder::new();
    builder.add_recipient(RECIPIENT.into(), 10_000);
    let psbt = block_on(builder.finish(wallet.clone())).unwrap();
    assert!(psbt.inner.lock().unwrap().inputs.iter().all(|i| i.sighash_type.is_none()));

    let builder = TxBuilder::new();
    builder.add_recipient(RECIPIENT.into(), 10_000);
    builder.sighash(0x81);
    let psbt = block_on(builder.finish(wallet.clone())).unwrap();
    let expected = Some(bitcoin::psbt::PsbtSighashType::from_u32(0x81));
    assert!(psbt.inner.lock().unwrap().inputs.iter().all(|i| i.sighash_type == expected));
    // The wallet's signers refuse non-standard sighashes.
    assert!(matches!(
        wallet.sign(psbt),
        Err(BdkError::SignerNonStandardSighash { .. })
    ));
}

#[test]
fn tx_builder_finish_and_fee_bump_persist_change() {
    let path = std::env::temp_dir().join(format!("bdk-ffi-persist-{}.sqlite", std::process::id()));
    let _ = std::fs::remove_file(&path);
    let open = || {
        Arc::new(
            Wallet::new(
                external_desc(),
                Some(internal_desc()),
                Network::Regtest,
                path.to_string_lossy().into(),
            )
            .unwrap(),
        )
    };

    let wallet = open();
    fund(&wallet, 100_000, 1);
    let builder = TxBuilder::new();
    builder.add_recipient(RECIPIENT.into(), 10_000);
    builder.enable_rbf();
    let psbt = block_on(builder.finish(wallet.clone())).unwrap();
    assert_eq!(wallet.derivation_index(KeychainKind::Internal), Some(0));
    drop(wallet);

    // Reloaded from disk: the funding and the revealed change were persisted.
    let wallet = open();
    assert_eq!(wallet.derivation_index(KeychainKind::Internal), Some(0));
    wallet.sign(psbt.clone()).unwrap();
    let tx = psbt.inner.lock().unwrap().clone().extract_tx().unwrap();
    let txid = tx.compute_txid();
    wallet.inner.lock().unwrap().apply_unconfirmed_txs([(tx, 1)]);
    wallet.build_fee_bump(txid.to_string(), 5.0).unwrap();
    // The original change is in use, so the bump reveals a new one.
    assert_eq!(wallet.derivation_index(KeychainKind::Internal), Some(1));
    drop(wallet);

    let wallet = open();
    assert_eq!(wallet.derivation_index(KeychainKind::Internal), Some(1));
    assert!(wallet.tx_details(txid.to_string()).unwrap().is_some());
    drop(wallet);
    let _ = std::fs::remove_file(&path);
}

// ═══════════════════════════════════════════════════════════════════════════════
//  revealed_scripts / partial sync requests
// ═══════════════════════════════════════════════════════════════════════════════

fn position(keychain: KeychainKind, index: u32) -> ScriptPosition {
    ScriptPosition { keychain, index }
}

#[test]
fn revealed_scripts_report_index_and_use() {
    let wallet = new_wallet();
    fund(&wallet, 50_000, 1);
    wallet.reveal_addresses_to(KeychainKind::External, 2).unwrap();

    let scripts = wallet.revealed_scripts(KeychainKind::External);
    let indexes: Vec<u32> = scripts.iter().map(|s| s.index).collect();
    assert_eq!(indexes, vec![0, 1, 2]);
    assert!(scripts[0].is_used);
    assert!(!scripts[1].is_used);
    let expected = wallet.peek_address(KeychainKind::External, 1).unwrap();
    let address =
        address_from_script(scripts[1].script_hex.clone(), Network::Regtest).unwrap();
    assert_eq!(address, expected.address);
    assert!(wallet.revealed_scripts(KeychainKind::Internal).is_empty());
}

#[test]
fn scripts_sync_request_holds_only_the_chosen_items() {
    let wallet = new_wallet();
    let funded = fund(&wallet, 50_000, 1);
    wallet.reveal_addresses_to(KeychainKind::External, 5).unwrap();
    let unconfirmed = fund_unconfirmed(&wallet, 20_000, 2, 2);

    let w = wallet.inner.lock().unwrap();
    let mut request = crate::wallet::build_scripts_sync_request(
        &w,
        SyncScriptsRequest {
            scripts: vec![
                position(KeychainKind::External, 4),
                position(KeychainKind::External, 2),
                position(KeychainKind::External, 4),
            ],
            outpoints: vec![ffi_outpoint(funded)],
            txids: vec![unconfirmed.txid.to_string()],
        },
        None,
    )
    .unwrap();
    drop(w);

    assert_eq!(request.chain_tip().unwrap().height(), 1);
    let spks: Vec<_> = request
        .iter_spks_with_expected_txids()
        .map(|s| s.spk)
        .collect();
    let want: Vec<_> = [2, 4]
        .iter()
        .map(|&i| {
            wallet
                .inner
                .lock()
                .unwrap()
                .peek_address(bdk_wallet::KeychainKind::External, i)
                .script_pubkey()
        })
        .collect();
    assert_eq!(spks, want);
    assert_eq!(request.iter_outpoints().collect::<Vec<_>>(), vec![funded]);
    assert_eq!(request.iter_txids().collect::<Vec<_>>(), vec![unconfirmed.txid]);
}

#[test]
fn scripts_sync_request_carries_expected_txids_of_chosen_scripts() {
    let wallet = new_wallet();
    // Each funding reveals a new address: index 0, then index 1.
    let funded = fund(&wallet, 50_000, 1);
    let unconfirmed = fund_unconfirmed(&wallet, 20_000, 2, 2);

    let w = wallet.inner.lock().unwrap();
    let mut chosen = crate::wallet::build_scripts_sync_request(
        &w,
        SyncScriptsRequest {
            scripts: vec![position(KeychainKind::External, 1)],
            ..Default::default()
        },
        None,
    )
    .unwrap();
    let mut other = crate::wallet::build_scripts_sync_request(
        &w,
        SyncScriptsRequest {
            scripts: vec![position(KeychainKind::External, 0)],
            ..Default::default()
        },
        None,
    )
    .unwrap();
    drop(w);

    let chosen_expected: Vec<_> = chosen
        .iter_spks_with_expected_txids()
        .flat_map(|s| s.expected_txids)
        .collect();
    assert_eq!(chosen_expected, vec![unconfirmed.txid]);
    let other_expected: Vec<_> = other
        .iter_spks_with_expected_txids()
        .flat_map(|s| s.expected_txids)
        .collect();
    assert_eq!(other_expected, vec![funded.txid]);
}

#[test]
fn scripts_sync_request_rejects_unrevealed_scripts() {
    let wallet = new_wallet();
    wallet.reveal_addresses_to(KeychainKind::External, 1).unwrap();

    let w = wallet.inner.lock().unwrap();
    // Index 3 is derived ahead (lookahead) but not revealed.
    let unrevealed = crate::wallet::build_scripts_sync_request(
        &w,
        SyncScriptsRequest {
            scripts: vec![position(KeychainKind::External, 3)],
            ..Default::default()
        },
        None,
    );
    assert!(matches!(unrevealed, Err(BdkError::Generic { .. })));

    let bad_txid = crate::wallet::build_scripts_sync_request(
        &w,
        SyncScriptsRequest {
            txids: vec!["not-a-txid".into()],
            ..Default::default()
        },
        None,
    );
    assert!(matches!(bad_txid, Err(BdkError::InvalidTransaction { .. })));
}

#[test]
fn clients_reject_invalid_options() {
    let electrum = |batch_size, timeout_secs| {
        ElectrumClient::with_options(
            "tcp://127.0.0.1:1".into(),
            ElectrumClientOptions {
                batch_size,
                timeout_secs,
            },
        )
    };
    assert!(matches!(electrum(0, None), Err(BdkError::Generic { .. })));
    assert!(matches!(
        electrum(1, Some(0)),
        Err(BdkError::Generic { .. })
    ));

    let esplora = |parallel_requests, timeout_secs| {
        EsploraClient::with_options(
            "http://127.0.0.1:1".into(),
            EsploraClientOptions {
                parallel_requests,
                timeout_secs,
            },
        )
    };
    assert!(matches!(esplora(0, None), Err(BdkError::Generic { .. })));
    assert!(matches!(esplora(1, Some(0)), Err(BdkError::Generic { .. })));
    assert_eq!(esplora(8, Some(30)).unwrap().parallel_requests, 8);
    assert_eq!(
        EsploraClient::new("http://127.0.0.1:1".into())
            .unwrap()
            .parallel_requests,
        1
    );
}

/// Runs `f` on a thread and returns its result, or panics if it takes longer
/// than `secs` (so a missing timeout fails the test instead of hanging it).
fn within<T: Send + 'static>(secs: u64, f: impl FnOnce() -> T + Send + 'static) -> T {
    let (tx, rx) = std::sync::mpsc::channel();
    std::thread::spawn(move || {
        let _ = tx.send(f());
    });
    rx.recv_timeout(std::time::Duration::from_secs(secs))
        .expect("call did not finish in time")
}

/// A fake Electrum server. `answer` gets the method and params of each request
/// after the handshake, and returns the result, the error, or `None` to stall.
fn fake_electrum_server<F>(answer: F) -> String
where
    F: Fn(&str, &serde_json::Value) -> Option<Result<serde_json::Value, serde_json::Value>>
        + Send
        + Sync
        + 'static,
{
    use std::io::{BufRead, BufReader, Write};

    let answer = Arc::new(answer);
    let listener = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
    let url = format!("tcp://{}", listener.local_addr().unwrap());
    std::thread::spawn(move || {
        for stream in listener.incoming() {
            let Ok(mut stream) = stream else { break };
            let answer = Arc::clone(&answer);
            std::thread::spawn(move || {
                let reader = BufReader::new(stream.try_clone().unwrap());
                for line in reader.lines() {
                    let Ok(line) = line else { break };
                    let request: serde_json::Value = serde_json::from_str(&line).unwrap();
                    let method = request["method"].as_str().unwrap();
                    let answer = match method {
                        "server.version" => Some(Ok(serde_json::json!(["fake", "1.4"]))),
                        _ => answer(method, &request["params"]),
                    };
                    let (key, value) = match answer {
                        Some(Ok(result)) => ("result", result),
                        Some(Err(error)) => ("error", error),
                        None => continue,
                    };
                    let id = &request["id"];
                    let reply = serde_json::json!({ "jsonrpc": "2.0", "id": id, key: value });
                    let _ = writeln!(stream, "{reply}");
                }
            });
        }
    });
    url
}

#[test]
fn electrum_timeout_unblocks_a_stalled_server() {
    use bdk_electrum::electrum_client::ElectrumApi;

    let options = ElectrumClientOptions {
        batch_size: 4,
        timeout_secs: Some(1),
    };

    // A server that never answers: connecting fails instead of hanging.
    let silent = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
    let silent_url = format!("tcp://{}", silent.local_addr().unwrap());
    let opts = options.clone();
    let connect = within(15, move || ElectrumClient::with_options(silent_url, opts));
    assert!(matches!(connect, Err(BdkError::SyncFailed { .. })));
    drop(silent);

    // A server that stops answering after the handshake: the call fails and
    // releases the client.
    let stalling = fake_electrum_server(|_, _| None);
    let client = Arc::new(ElectrumClient::with_options(stalling, options).unwrap());
    assert_eq!(client.batch_size, 4);
    let c = Arc::clone(&client);
    let stalled = within(15, move || {
        c.lock().inner.server_features().is_err()
    });
    assert!(stalled);
    within(1, move || drop(client.lock()));
}

/// A fake Electrum server at height 0.
struct MempoolServer {
    url: String,
    /// Txids of the transactions requested so far.
    requested: Arc<std::sync::Mutex<Vec<bitcoin::Txid>>>,
    /// A transaction the server fails to return.
    unavailable: Arc<std::sync::Mutex<Option<bitcoin::Txid>>>,
}

impl MempoolServer {
    /// `mempool` is in the history of the scripts it pays to or spends from.
    /// `others` can only be requested by txid, and no other transaction exists.
    fn new(mempool: &[&bitcoin::Transaction], others: &[&bitcoin::Transaction]) -> Self {
        use bitcoin::consensus::encode::serialize_hex;
        use bitcoin::hashes::sha256;
        use std::collections::{BTreeSet, HashMap};

        let script_hash = |txout: &TxOut| {
            let mut hash = sha256::Hash::hash(txout.script_pubkey.as_bytes()).to_byte_array();
            hash.reverse();
            serialize_hex(&hash)
        };
        let txs: HashMap<_, _> = mempool
            .iter()
            .chain(others)
            .map(|tx| (tx.compute_txid(), (*tx).clone()))
            .collect();
        let mut history = HashMap::<String, BTreeSet<bitcoin::Txid>>::new();
        for tx in mempool {
            let spent = tx.input.iter().filter_map(|txin| {
                let op = txin.previous_output;
                txs.get(&op.txid)?.output.get(op.vout as usize)
            });
            for txout in tx.output.iter().chain(spent) {
                let txids = history.entry(script_hash(txout)).or_default();
                txids.insert(tx.compute_txid());
            }
        }

        let requested = Arc::new(std::sync::Mutex::new(Vec::new()));
        let unavailable = Arc::new(std::sync::Mutex::new(None));
        let genesis = bitcoin::constants::genesis_block(bitcoin::Network::Regtest);
        let genesis = serialize_hex(&genesis.header);
        let (requests, missing) = (Arc::clone(&requested), Arc::clone(&unavailable));
        let url = fake_electrum_server(move |method, params| {
            Some(Ok(match method {
                "blockchain.headers.subscribe" => {
                    serde_json::json!({ "height": 0, "hex": genesis })
                }
                "blockchain.block.headers" => {
                    serde_json::json!({ "count": 1, "max": 2016, "hex": genesis })
                }
                "blockchain.scripthash.get_history" => history
                    .get(params[0].as_str().unwrap())
                    .into_iter()
                    .flatten()
                    .map(|txid| serde_json::json!({ "height": 0, "tx_hash": txid, "fee": 1 }))
                    .collect(),
                "blockchain.transaction.get" => {
                    let txid = params[0].as_str().unwrap().parse().unwrap();
                    requests.lock().unwrap().push(txid);
                    let available = *missing.lock().unwrap() != Some(txid);
                    match txs.get(&txid).filter(|_| available) {
                        Some(tx) => serde_json::json!(serialize_hex(tx)),
                        None => {
                            let error = "no such transaction";
                            return Some(Err(serde_json::json!({ "code": 2, "message": error })));
                        }
                    }
                }
                other => panic!("unexpected request {other}"),
            }))
        });
        Self {
            url,
            requested,
            unavailable,
        }
    }

    fn client(&self) -> Arc<ElectrumClient> {
        Arc::new(ElectrumClient::new(self.url.clone()).unwrap())
    }
}

#[test]
fn electrum_syncs_fetch_each_foreign_prevout_once() {
    let wallet = new_wallet();

    // A payment to the wallet that spends the outputs of two foreign txs.
    let mut payment = funding_tx(&mut wallet.inner.lock().unwrap(), 15_000, 0, 2);
    let parents = [1, 2].map(|seed| {
        let mut tx = payment.clone();
        tx.input[0].previous_output.txid = bitcoin::Txid::from_byte_array([seed; 32]);
        tx.output[0].value = Amount::from_sat(10_000);
        tx.output[0].script_pubkey = bitcoin::ScriptBuf::new();
        tx
    });
    payment.input = parents
        .iter()
        .map(|tx| TxIn {
            previous_output: bitcoin::OutPoint::new(tx.compute_txid(), 0),
            ..Default::default()
        })
        .collect();
    let [first, second] = parents.each_ref().map(|tx| tx.compute_txid());
    let txid = payment.compute_txid();

    // Each sync uses a new client, as when the app passes a URL.
    let server = MempoolServer::new(&[&payment], &[&parents[0], &parents[1]]);
    let requested_parents = || {
        let mut txids = std::mem::take(&mut *server.requested.lock().unwrap());
        txids.retain(|requested| *requested != txid);
        txids.sort();
        txids
    };

    // An unavailable parent does not fail the sync, only the fee stays unknown.
    *server.unavailable.lock().unwrap() = Some(second);
    block_on(wallet.full_scan_with_electrum(server.client(), 5, None)).unwrap();
    assert_eq!(requested_parents(), [first.min(second), first.max(second)]);
    {
        let w = wallet.inner.lock().unwrap();
        assert!(w.get_tx(txid).is_some());
        assert!(w.calculate_fee(&payment).is_err());
    }

    // The next sync only asks for the parent that is still missing.
    *server.unavailable.lock().unwrap() = None;
    block_on(wallet.sync_with_electrum(server.client(), 5, None)).unwrap();
    assert_eq!(requested_parents(), [second]);

    // Nothing is missing, so nothing is fetched again.
    block_on(wallet.sync_with_electrum(server.client(), 5, None)).unwrap();
    let request = SyncScriptsRequest {
        txids: vec![txid.to_string()],
        ..Default::default()
    };
    block_on(wallet.sync_scripts_with_electrum(server.client(), request, None)).unwrap();
    assert_eq!(requested_parents(), []);

    // The fetched outputs are in the database, so a restart does not lose them.
    let mut w = wallet.inner.lock().unwrap();
    let reopened = wallet.reload_for_recovery(&mut w, 0).unwrap();
    assert_eq!(reopened.calculate_fee(&payment).unwrap().to_sat(), 5_000);
}

#[test]
fn electrum_sync_fails_when_a_taproot_spend_cannot_be_verified() {
    let owner = new_taproot_wallet();
    let payjoin = Payjoin::new(&owner);
    // Spends the change. Applying it without `payjoin.tx` would count both the
    // funding and this change.
    let child = {
        let mut w = owner.inner.lock().unwrap();
        w.insert_txout(payjoin.foreign, payjoin.foreign_parent.output[0].clone());
        w.apply_unconfirmed_txs([(payjoin.tx.clone(), 2)]);
        let recipient = payjoin.foreign_parent.output[0].script_pubkey.clone();
        let mut builder = w.build_tx();
        builder
            .add_utxo(payjoin.change)
            .unwrap()
            .manually_selected_only()
            .add_recipient(recipient, Amount::from_sat(5_000));
        let mut psbt = builder.finish().unwrap();
        let child = sign_trusting_witness_utxos(&w, &mut psbt);
        w.apply_unconfirmed_txs([(child.clone(), 3)]);
        child
    };
    let balance = |wallet: &Wallet| wallet.inner.lock().unwrap().balance().total();

    let server = MempoolServer::new(
        &[&payjoin.funding, &payjoin.tx, &child],
        &[&payjoin.foreign_parent],
    );
    let wallet = new_taproot_wallet();
    *server.unavailable.lock().unwrap() = Some(payjoin.foreign.txid);
    let err = block_on(wallet.full_scan_with_electrum(server.client(), 5, None)).unwrap_err();
    assert!(err.to_string().contains(&payjoin.foreign.to_string()), "{err}");
    assert_eq!(wallet.inner.lock().unwrap().transactions().count(), 0);

    *server.unavailable.lock().unwrap() = None;
    block_on(wallet.full_scan_with_electrum(server.client(), 5, None)).unwrap();
    assert_eq!(wallet.inner.lock().unwrap().transactions().count(), 3);
    assert_eq!(balance(&wallet), balance(&owner));
}

/// Calls the closure on every progress report.
struct Inspector<F>(F);

impl<F: Fn() + Send + Sync> SyncProgressInspector for Inspector<F> {
    fn inspect(&self, _consumed: u64, _total: u64) {
        (self.0)()
    }
}

impl<F: Fn() + Send + Sync> RpcSyncProgressInspector for Inspector<F> {
    fn inspect(&self, _current_height: u32, _tip_height: u32) {
        (self.0)()
    }
}

/// A fake Bitcoin Core node whose chain is only the regtest genesis block.
fn fake_bitcoin_node() -> String {
    use std::io::{BufRead, BufReader, Read, Write};

    let genesis = bitcoin::constants::genesis_block(bitcoin::Network::Regtest);
    let block_info = serde_json::json!({
        "hash": genesis.block_hash(),
        "confirmations": 1,
        "size": 285,
        "weight": 1140,
        "height": 0,
        "version": 1,
        "merkleroot": genesis.header.merkle_root,
        "tx": [genesis.txdata[0].compute_txid()],
        "time": genesis.header.time,
        "nonce": genesis.header.nonce,
        "bits": "207fffff",
        "difficulty": 0.0,
        "chainwork": "02",
        "nTx": 1,
    });
    let listener = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
    let url = format!("http://{}", listener.local_addr().unwrap());
    std::thread::spawn(move || {
        for stream in listener.incoming() {
            let Ok(mut stream) = stream else { break };
            let mut reader = BufReader::new(stream.try_clone().unwrap());
            let mut length = 0;
            let mut line = String::new();
            while reader.read_line(&mut line).is_ok_and(|read| read > 0) {
                let header = line.trim().to_lowercase();
                line.clear();
                if let Some(value) = header.strip_prefix("content-length:") {
                    length = value.trim().parse().unwrap();
                }
                if !header.is_empty() {
                    continue;
                }
                let mut body = vec![0; length];
                reader.read_exact(&mut body).unwrap();
                let request: serde_json::Value = serde_json::from_slice(&body).unwrap();
                let result = match request["method"].as_str().unwrap() {
                    "getblockcount" => serde_json::json!(0),
                    "getblock" => block_info.clone(),
                    other => panic!("unexpected request {other}"),
                };
                let id = &request["id"];
                let reply = serde_json::json!({ "result": result, "error": null, "id": id });
                let reply = reply.to_string();
                let length = reply.len();
                let _ = write!(stream, "HTTP/1.1 200 OK\r\nContent-Length: {length}\r\n\r\n{reply}");
            }
        }
    });
    url
}

#[test]
fn rpc_client_can_be_used_while_an_inspector_runs() {
    let client = Arc::new(RpcClient::new(fake_bitcoin_node(), None, None, None).unwrap());
    let heights = Arc::new(std::sync::Mutex::new(Vec::new()));

    let (c, seen) = (Arc::clone(&client), Arc::clone(&heights));
    let inspector = Arc::new(Inspector(move || {
        seen.lock().unwrap().push(c.get_block_height().unwrap());
    }));
    within(15, move || {
        block_on(new_wallet().sync_with_rpc(client, 0, false, Some(inspector)))
    })
    .unwrap();
    assert_eq!(*heights.lock().unwrap(), [0]);
}

#[test]
fn an_inspector_that_throws_does_not_break_the_client() {
    let wallet = new_wallet();
    let throwing = || Arc::new(Inspector(|| panic!("inspector failed")));

    let _ = wallet.next_unused_address(KeychainKind::External);
    let electrum = MempoolServer::new(&[], &[]).client();
    let sync = |inspector| block_on(wallet.sync_with_electrum(Arc::clone(&electrum), 5, inspector));
    assert!(sync(Some(throwing())).is_err());
    sync(None).unwrap();

    let rpc = Arc::new(RpcClient::new(fake_bitcoin_node(), None, None, None).unwrap());
    let sync = |inspector| {
        let wallet = Arc::clone(&wallet);
        block_on(wallet.sync_with_rpc(Arc::clone(&rpc), 0, false, inspector))
    };
    assert!(sync(Some(throwing())).is_err());
    sync(None).unwrap();
}

#[test]
fn run_async_aborts_its_task_when_dropped() {
    use std::future::Future;
    use std::task::{Context, Waker};
    use std::time::{Duration, Instant};

    assert_eq!(RUNTIME.block_on(crate::run_async(async { 7 })), 7);

    let (tx, rx) = tokio::sync::oneshot::channel::<()>();
    let mut call = Box::pin(crate::run_async(async move {
        let _ = rx.await;
    }));
    // The first poll spawns the task.
    assert!(call
        .as_mut()
        .poll(&mut Context::from_waker(Waker::noop()))
        .is_pending());
    drop(call);

    // An aborted task drops its future, and the receiver with it.
    let deadline = Instant::now() + Duration::from_secs(5);
    while !tx.is_closed() {
        assert!(
            Instant::now() < deadline,
            "task kept running after its caller was dropped"
        );
        std::thread::sleep(Duration::from_millis(10));
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
//  Kyoto
// ═══════════════════════════════════════════════════════════════════════════════

/// Pay external script `index` of `w` and return whether the wallet noticed.
fn notices_payment_to(w: &mut bdk_wallet::Wallet, index: u32) -> bool {
    let external = bdk_wallet::KeychainKind::External;
    let mut tx = funding_tx(w, 10_000, 9, 2);
    tx.output[0].script_pubkey = w.peek_address(external, index).script_pubkey();
    let txid = tx.compute_txid();
    w.apply_unconfirmed_txs([(tx, 1)]);
    w.get_tx(txid).is_some()
}

#[test]
fn recovery_copy_watches_up_to_the_used_script_index_and_keeps_history() {
    for wallet in [new_wallet(), new_multipath_wallet()] {
        // Funding is only staged, so this also covers persisting before the reload.
        let funding = fund(&wallet, 100_000, 1);

        let mut w = wallet.inner.lock().unwrap();
        for (used_script_index, lookahead) in [(0, 25), (24, 25), (25, 26), (100, 101)] {
            let copy = wallet.reload_for_recovery(&mut w, used_script_index).unwrap();
            assert_eq!(copy.spk_index().lookahead(), lookahead);
        }

        let mut copy = wallet.reload_for_recovery(&mut w, 100).unwrap();
        assert_eq!(copy.latest_checkpoint(), w.latest_checkpoint());
        assert!(copy.get_utxo(funding).is_some());

        assert!(notices_payment_to(&mut copy, 100));
        assert!(!notices_payment_to(&mut w, 100));
    }
}

#[test]
fn kyoto_recovery_client_starts_for_a_used_script_index() {
    struct Ignore;
    impl KyotoNodeEventHandler for Ignore {
        fn on_info(&self, _: String) {}
        fn on_warning(&self, _: String) {}
    }

    // Dropping the client shuts its node down.
    KyotoClient::new(
        new_wallet(),
        KyotoScanType::Recovery {
            used_script_index: 100,
            start: KyotoRecoveryStart::Genesis,
        },
        1,
        vec!["127.0.0.1".into()],
        String::new(),
        Arc::new(Ignore),
    )
    .unwrap();
}

#[test]
fn kyoto_filter_messages_are_thinned_out() {
    use bdk_kyoto::Info;

    let forwarded = (1..=5_000)
        .filter(|height| crate::kyoto::should_forward_info(&Info::FilterAdded(*height)))
        .collect::<Vec<_>>();
    assert_eq!(forwarded, [1_000, 2_000, 3_000, 4_000, 5_000]);
    assert!(crate::kyoto::should_forward_info(&Info::NewChainHeight(1)));
}
