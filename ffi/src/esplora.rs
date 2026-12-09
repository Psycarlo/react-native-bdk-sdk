use bdk_esplora::esplora_client::AsyncClient;

use crate::error::BdkError;

/// Concurrent HTTP requests per sync or full scan when none is given.
pub const DEFAULT_ESPLORA_PARALLEL_REQUESTS: u64 = 1;

/// Options for [`EsploraClient::with_options`].
#[derive(Debug, Clone, PartialEq, Eq, uniffi::Record)]
pub struct EsploraClientOptions {
    /// HTTP requests run at once in syncs and full scans (at least 1).
    /// Public servers may rate-limit many parallel requests.
    #[uniffi(default = 1)]
    pub parallel_requests: u64,
    /// Seconds a single HTTP request may take before it fails (at least 1).
    /// `None` waits forever.
    #[uniffi(default = None)]
    pub timeout_secs: Option<u64>,
}

impl Default for EsploraClientOptions {
    fn default() -> Self {
        Self {
            parallel_requests: DEFAULT_ESPLORA_PARALLEL_REQUESTS,
            timeout_secs: None,
        }
    }
}

/// A reusable Esplora client that holds a persistent HTTP/TLS connection pool.
/// Create once, pass to multiple wallet methods to avoid re-handshaking each call.
#[derive(uniffi::Object)]
pub struct EsploraClient {
    pub(crate) inner: AsyncClient,
    pub(crate) parallel_requests: usize,
}

#[uniffi::export]
impl EsploraClient {
    /// Connect to an Esplora server.
    /// url: e.g. "https://blockstream.info/api" or "https://mempool.space/api"
    #[uniffi::constructor]
    pub fn new(url: String) -> Result<Self, BdkError> {
        Self::with_options(url, EsploraClientOptions::default())
    }

    /// Connect to an Esplora server with a request parallelism and timeout.
    #[uniffi::constructor]
    pub fn with_options(url: String, options: EsploraClientOptions) -> Result<Self, BdkError> {
        let parallel_requests =
            crate::positive_usize(options.parallel_requests, "Esplora parallel requests")?;
        let timeout = crate::positive_timeout(options.timeout_secs, "Esplora timeout")?;
        let mut builder = bdk_esplora::esplora_client::Builder::new(&url);
        if let Some(secs) = timeout {
            builder = builder.timeout(secs);
        }
        let inner = builder.build_async().map_err(|e| BdkError::SyncFailed {
            message: format!("Failed to build Esplora client for '{}': {}", url, e),
        })?;
        Ok(Self {
            inner,
            parallel_requests,
        })
    }
}
