# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.10.0] - 2026-12-25

Security fixes from `bdk_wallet` 3.2.1, working progress inspectors and more reliable Kyoto recovery. No API changes, but React Native 0.75 or later is now required.

### Security

- Bumped `bdk_wallet` to 3.2.1: syncs ignore unconfirmed transactions that spend the wallet's coins without valid signatures, and `BdkWallet.buildFeeBump` and `BdkWallet.replaceByFee` refuse to replace them (`BdkError.FeeBumpIrreplaceable`). A malicious server could use them to trick the wallet into signing a payment to an attacker
- Updated Rust dependencies with known advisories, including `rustls`

### Changed

- React Native 0.75 or later is required. 0.74 no longer compiles
- Bumped `uniffi-bindgen-react-native` and `@ubjs/core` to 0.31.0-8
- Bumped `bdk_kyoto` to 0.19.0
- Electrum syncs also fetch the outputs that new wallet transactions spend, so the fee of received transactions is known. The first sync after updating makes an extra request for each foreign transaction the wallet's history spends from
- Electrum and Bitcoin Core RPC syncs fail with `BdkError.SyncFailed` if they can't get the data to verify an unconfirmed transaction that spends the wallet's taproot coins together with someone else's (e.g. a payjoin). Try again, or wait until it confirms
- `KyotoNodeEventHandler.onInfo` no longer sends "Percent complete" messages. It reports heights instead: new chain heights, filter headers and every 1000th filter

### Fixed

- Kyoto recovery keeps looking past `usedScriptIndex`: after each used address it finds, it checks the next `usedScriptIndex + 1` (at least 25)
- Native memory leak on each Kyoto info and warning message
- Progress inspectors work. Before, every sync or full scan that was given one failed with "Cannot lower this object to a pointer"
- `BdkRpcClient.getBlockHeight` and `BdkWallet.broadcastWithRpc` no longer wait for a running `BdkWallet.syncWithRpc` on the same client
- `BdkWallet.syncWithRpc` saves the blocks it has synced even if reading the mempool then fails

## [0.9.0] - 2026-12-09

Faster Electrum and Esplora syncs for wallets with many used addresses. No breaking changes.

### Added

- `BdkWallet.syncScriptsWithElectrum` and `BdkWallet.syncScriptsWithEsplora` — sync only chosen revealed scripts, outpoints and txids instead of every revealed script. To notice an unconfirmed transaction being dropped or replaced, include a script it pays to or spends from
- `BdkWallet.revealedScripts` — the revealed scripts of a keychain, to choose what a partial sync checks
- `BdkElectrumClient` options `{ batchSize, timeoutSecs }` and `BdkEsploraClient` options `{ parallelRequests, timeoutSecs }` (`withOptions` in the raw bindings). Larger batches cut round trips, which helps over Tor. Defaults are unchanged: 1 and no timeout
- `BdkWallet` Electrum and Esplora sync and full scan methods take an optional `{ signal }` to cancel them

### Fixed

- Cancelling an async call through its `signal` now also stops the work in Rust (Esplora requests, Kyoto sync) instead of letting it run on in the background. Electrum requests already sent still run until they finish or time out

## [0.8.0] - 2026-10-18

Exposes the new `bdk_wallet` 3.2 APIs. No breaking changes.

### Added

- `BdkWallet.tryFinalizePsbt` — finalizes like `finalizePsbt` and also returns a per-input outcome (`FinalizePsbtOutcome`) that explains why an input was not finalized
- `BdkWallet.signWithDescriptors` — signs a PSBT with private descriptors passed per call, so the wallet itself can stay watch-only
- `BdkWallet.spendingPolicy` and `BdkWallet.policyCondition` — read the spending policy and turn a chosen path into a `Condition` (CSV / absolute timelock)
- `BdkTxBuilder.setCondition` — applies a spending path's timelocks directly. Takes precedence over `policyPath`
- `mergeConditions` — combines two `Condition`s
- Experimental `bdk-tx` transaction building: `BdkWallet.createPsbt` and `BdkWallet.replaceByFee`, configured with `BdkPsbtParams`. Both return the PSBT together with a `Finalizer`. Supports coin selection strategies (`SelectionStrategy`), spending-path assets (`SpendAssets`), maturity and anti-fee-sniping heights, per-input sequence overrides and v3 transactions. Coin selection follows BIP-431 rule 2 like `BdkTxBuilder`: unconfirmed v3 (TRUC) and non-v3 parents are not mixed (UTXOs added manually are not checked). These APIs may change in future releases
- `KyotoScanType.NewWallet` — for freshly generated wallets with no history: syncs block headers only, without downloading filters

### Changed

- Bumped `bdk_esplora` to 0.22.3
- Bumped `bdk_electrum` to 0.24.1
- Bumped `bdk_kyoto` to 0.18.1
- Bumped `bdk_bitcoind_rpc` to 0.22.1
- `bdk_wallet` is pinned to `~3.2.0` with the `bdk-tx` feature enabled, because its unstable APIs may break in minor releases

### Deprecated

- `KyotoOptions.dataDir` — ignored since `bdk_kyoto` 0.18 and now optional
- `BdkWallet.sign`, `BdkWallet.policies` and `BdkTxBuilder.policyPath` keep working, but new code should prefer `signWithDescriptors`, `spendingPolicy` / `policyCondition` and `setCondition`

### Fixed

- `BdkTxBuilder.sighash` was ignored. It now sets the sighash type of every input. `BdkWallet.sign` and `signWithDescriptors` only sign `SIGHASH_ALL` / `SIGHASH_DEFAULT` inputs, so sign other types externally
- `BdkTxBuilder.finish` and `BdkWallet.buildFeeBump` now persist the wallet, so a revealed change address is kept if the app restarts before the next sync
- Release binaries are built with the Rust toolchain pinned in `rust-toolchain.toml` (moved to the repository root so it also applies to ubrn builds) and the repository's linker flags (16KB page size on all Android ABIs)

## [0.7.0] - 2026-09-23

### Changed

- Bumped `bdk_wallet` to 3.2.0
- Bumped `bdk_esplora` to 0.22.2
- Bumped `bdk_electrum` to 0.24.0
- Bumped `bdk_kyoto` to 0.17.1
- Bumped `uniffi` to 0.31.2
- Bumped `uniffi-bindgen-react-native` to 0.31.0-5
- Added `@ubjs/core` dependency: `uniffi-bindgen-react-native` moved its JS runtime into this package in 0.31.0-3, and the generated bindings now import from it. Installed automatically, no action needed

### Fixed

- Type declarations no longer reference `NodeJS` types, so `@types/node` is not needed with `skipLibCheck: false`

## [0.6.0] - 2026-06-27

### Added

- Multipath descriptor wallets — create or load a wallet from a single `<0;1>` descriptor via `bdkCreateWalletFromMultipath` (async) and `BdkWallet.fromMultipath` (sync)

### Changed

- Bumped `bdk_wallet` to 3.1.0

## [0.5.0] - 2026-06-16

### Added

- RPC sync backend
