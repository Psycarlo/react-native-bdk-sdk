use std::path::PathBuf;
use std::sync::{Mutex, PoisonError};

use bdk_bitcoind_rpc::bitcoincore_rpc::jsonrpc::{serde::Deserialize, serde_json};
use bdk_bitcoind_rpc::bitcoincore_rpc::{self, Auth, Client, RpcApi};

use crate::error::BdkError;

/// A reusable Bitcoin Core JSON-RPC connection.
///
/// Unlike Electrum/Esplora (which query a third-party indexer), this talks to a
/// full node the user runs themselves and downloads *whole blocks*: the node
/// never learns which scripts belong to the wallet, so it offers the strongest
/// privacy of any backend — at the cost of bandwidth. Create once, then drive
/// sync via [`Wallet::sync_with_rpc`] and broadcast via
/// [`Wallet::broadcast_with_rpc`].
#[derive(uniffi::Object)]
pub struct RpcClient {
    pub(crate) inner: SerialClient,
}

/// Makes one call at a time. After a timeout, `Client` briefly lets other
/// threads use the connection before it closes it, and the next call could then
/// get the late reply to the one that timed out.
pub(crate) struct SerialClient(Mutex<Client>);

impl RpcApi for SerialClient {
    fn call<T: for<'a> Deserialize<'a>>(
        &self,
        cmd: &str,
        args: &[serde_json::Value],
    ) -> bitcoincore_rpc::Result<T> {
        self.0.lock().unwrap_or_else(PoisonError::into_inner).call(cmd, args)
    }
}

#[uniffi::export]
impl RpcClient {
    /// Connect to a Bitcoin Core node.
    ///
    /// - `url`: e.g. `"http://127.0.0.1:8332"` (mainnet) or `":18443"` for regtest.
    /// - Auth precedence: if `username` + `password` are both set, use them;
    ///   else if `cookie_file` is set, read the node's `.cookie`; else no auth.
    ///
    /// The TS wrapper exposes this as a tagged `auth` union for a nicer API.
    #[uniffi::constructor]
    pub fn new(
        url: String,
        username: Option<String>,
        password: Option<String>,
        cookie_file: Option<String>,
    ) -> Result<Self, BdkError> {
        let auth = match (username, password, cookie_file) {
            (Some(u), Some(p), _) => Auth::UserPass(u, p),
            (_, _, Some(path)) => Auth::CookieFile(PathBuf::from(path)),
            _ => Auth::None,
        };

        let client = Client::new(&url, auth).map_err(|e| BdkError::SyncFailed {
            message: format!("Failed to connect to Bitcoin Core RPC '{}': {}", url, e),
        })?;

        Ok(Self {
            inner: SerialClient(Mutex::new(client)),
        })
    }

    /// The node's current chain-tip height. Blocks the calling thread on a
    /// single RPC round-trip (fast against a local node).
    pub fn get_block_height(&self) -> Result<u32, BdkError> {
        let height = self
            .inner
            .get_block_count()
            .map_err(|e| BdkError::SyncFailed {
                message: format!("RPC get_block_count failed: {}", e),
            })?;
        Ok(height as u32)
    }
}
