use std::collections::HashSet;
use std::sync::{Mutex, MutexGuard, PoisonError};
use std::time::Duration;

use bdk_electrum::electrum_client::{Client, ConfigBuilder, Error};
use bdk_electrum::BdkElectrumClient;
use bdk_wallet::bitcoin::OutPoint;
use bdk_wallet::chain::{ConfirmationBlockTime, TxUpdate};

use crate::error::BdkError;

/// Scripts per Electrum batch request when none is given.
pub const DEFAULT_ELECTRUM_BATCH_SIZE: u64 = 1;

/// Options for [`ElectrumClient::with_options`].
#[derive(Debug, Clone, PartialEq, Eq, uniffi::Record)]
pub struct ElectrumClientOptions {
    /// Scripts sent per batch request in syncs and full scans (at least 1).
    /// Larger batches cut round trips, which matters most on high-latency
    /// links such as Tor. Servers may cap or throttle large batches.
    #[uniffi(default = 1)]
    pub batch_size: u64,
    /// Seconds to connect, or to wait on a single read or write, before the
    /// call fails (at least 1). A failed call is retried once on a new
    /// connection, so a stalled call fails after about twice this. `None`
    /// waits forever, so a stalled server blocks the client, and every later
    /// call that uses it, indefinitely.
    #[uniffi(default = None)]
    pub timeout_secs: Option<u64>,
}

impl Default for ElectrumClientOptions {
    fn default() -> Self {
        Self {
            batch_size: DEFAULT_ELECTRUM_BATCH_SIZE,
            timeout_secs: None,
        }
    }
}

/// A reusable Electrum client that holds a persistent TCP/TLS connection.
/// Create once, pass to multiple wallet methods to avoid reconnecting each time.
#[derive(uniffi::Object)]
pub struct ElectrumClient {
    inner: Mutex<BdkElectrumClient<Client>>,
    pub(crate) batch_size: usize,
}

#[uniffi::export]
impl ElectrumClient {
    /// Connect to an Electrum server.
    /// url: e.g. "ssl://electrum.blockstream.info:60002" or "tcp://localhost:50001"
    #[uniffi::constructor]
    pub fn new(url: String) -> Result<Self, BdkError> {
        Self::with_options(url, ElectrumClientOptions::default())
    }

    /// Connect to an Electrum server with a batch size and timeout.
    #[uniffi::constructor]
    pub fn with_options(url: String, options: ElectrumClientOptions) -> Result<Self, BdkError> {
        let batch_size = crate::positive_usize(options.batch_size, "Electrum batch size")?;
        let timeout = crate::positive_timeout(options.timeout_secs, "Electrum timeout")?;
        let config = ConfigBuilder::new()
            .timeout(timeout.map(Duration::from_secs))
            .build();
        let raw = Client::from_config(&url, config).map_err(|e| BdkError::SyncFailed {
            message: format!("Failed to connect to Electrum server '{}': {}", url, e),
        })?;
        Ok(Self {
            inner: Mutex::new(BdkElectrumClient::new(raw)),
            batch_size,
        })
    }
}

impl ElectrumClient {
    /// Waits for calls that already use the client. An inspector that throws
    /// panics while the lock is held, but the client stays usable, so ignore the
    /// poisoning.
    pub(crate) fn lock(&self) -> MutexGuard<'_, BdkElectrumClient<Client>> {
        self.inner.lock().unwrap_or_else(PoisonError::into_inner)
    }
}

/// Add the outputs that the transactions of `update` spend, except the `known`
/// ones the wallet has already stored. They are needed to calculate the fee of
/// transactions with foreign inputs, and sometimes to verify them.
///
/// Leaves out what it can't fetch, and the next sync asks for it again.
/// `Wallet::apply_electrum_update` rejects the update if that matters.
/// `BdkElectrumClient` can fetch these outputs too, but it always fails the
/// whole sync, and fetches known outputs again for every new client.
pub(crate) fn fetch_new_prevouts(
    client: &BdkElectrumClient<Client>,
    update: &mut TxUpdate<ConfirmationBlockTime>,
    known: &HashSet<OutPoint>,
) {
    let in_update: HashSet<_> = update.txs.iter().map(|tx| tx.compute_txid()).collect();
    let missing: HashSet<OutPoint> = update
        .txs
        .iter()
        .filter(|tx| !tx.is_coinbase())
        .flat_map(|tx| tx.input.iter().map(|txin| txin.previous_output))
        .filter(|op| !known.contains(op) && !in_update.contains(&op.txid))
        .collect();

    for op in missing {
        match client.fetch_tx(op.txid) {
            Ok(tx) => {
                if let Some(txout) = tx.output.get(op.vout as usize) {
                    update.txouts.insert(op, txout.clone());
                }
            }
            // The server answered that it can't return this one.
            Err(Error::Protocol(_)) => {}
            // The connection is likely down, so don't wait for more timeouts.
            Err(_) => break,
        }
    }
}
