import { type Cursor as UniffiCursor, type UniffiByteArray, type UniffiGcObject, type UniffiHandle, FfiConverterObject, FfiConverterObjectWithCallbacks, UniffiAbstractObject, destructorGuardSymbol, pointerLiteralSymbol, uniffiTypeNameSymbol } from "@ubjs/core";
/**
 * Convert a scriptPubKey (hex) to an address string for the given network.
 * Returns the address string, or an error if the script cannot be converted.
 */
export declare function addressFromScript(scriptHex: string, network: Network): string;
/**
 * Generate an output descriptor string from a mnemonic using a standard BIP template.
 */
export declare function createDescriptor(mnemonic: MnemonicLike, template: DescriptorTemplate, keychain: KeychainKind, network: Network): string;
/**
 * Generate an output descriptor from a mnemonic string (convenience overload).
 */
export declare function createDescriptorFromString(mnemonic: string, template: DescriptorTemplate, keychain: KeychainKind, network: Network): string;
/**
 * Generate a public (watch-only) descriptor from an xpub string.
 */
export declare function createPublicDescriptor(xpub: string, template: DescriptorTemplate, keychain: KeychainKind, network: Network): string;
/**
 * Generate a single-key descriptor from a key string.
 */
export declare function createSingleKeyDescriptor(key: string, template: SingleKeyDescriptorTemplate, network: Network): string;
/**
 * Async wallet factory — creates or loads a wallet without blocking the JS thread.
 * Pass null/undefined for change_descriptor to use the main descriptor for both keychains.
 */
export declare function createWallet(descriptor: string, changeDescriptor: string | undefined, network: Network, dbPath: string, asyncOpts_?: {
    signal: AbortSignal;
}): Promise<WalletLike>;
export declare function createWalletFromMultipath(descriptor: string, network: Network, dbPath: string, asyncOpts_?: {
    signal: AbortSignal;
}): Promise<WalletLike>;
/**
 * Export a wallet in FullyNoded-compatible JSON format for backup.
 */
export declare function exportWallet(wallet: WalletLike, label: string, includeBlockHeight: boolean): string;
/**
 * Returns true if the address string is valid for the given network.
 */
export declare function isValidAddress(address: string, network: Network): boolean;
/**
 * Combine two spending conditions (e.g. from different keychains or
 * policies). Fails if their timelocks use different units (height vs time).
 */
export declare function mergeConditions(a: Condition, b: Condition): Condition;
/**
 * Validate a descriptor string for the given network without creating a wallet.
 */
export declare function validateDescriptor(descriptor: string, network: Network): boolean;
/**
 * Runtime version of the bdk_wallet crate.
 */
export declare function version(): string;
/**
 * Compute a deterministic wallet name from its descriptors.
 */
export declare function walletNameFromDescriptor(descriptor: string, changeDescriptor: string | undefined, network: Network): string;
export declare enum KeychainKind {
    External = 0,
    Internal = 1
}
export type AddressInfo = {
    index: number;
    address: string;
    keychain: KeychainKind;
};
/**
 * Generated factory for {@link AddressInfo} record objects.
 */
export declare const AddressInfo: Readonly<{
    create: (partial: Partial<AddressInfo> & Required<Omit<AddressInfo, never>>) => AddressInfo;
    new: (partial: Partial<AddressInfo> & Required<Omit<AddressInfo, never>>) => AddressInfo;
    defaults: () => Partial<AddressInfo>;
}>;
export type Balance = {
    immature: bigint;
    trustedPending: bigint;
    untrustedPending: bigint;
    confirmed: bigint;
    trustedSpendable: bigint;
    total: bigint;
};
/**
 * Generated factory for {@link Balance} record objects.
 */
export declare const Balance: Readonly<{
    create: (partial: Partial<Balance> & Required<Omit<Balance, never>>) => Balance;
    new: (partial: Partial<Balance> & Required<Omit<Balance, never>>) => Balance;
    defaults: () => Partial<Balance>;
}>;
export type BlockId = {
    height: number;
    hash: string;
};
/**
 * Generated factory for {@link BlockId} record objects.
 */
export declare const BlockId: Readonly<{
    create: (partial: Partial<BlockId> & Required<Omit<BlockId, never>>) => BlockId;
    new: (partial: Partial<BlockId> & Required<Omit<BlockId, never>>) => BlockId;
    defaults: () => Partial<BlockId>;
}>;
/**
 * Extra timelock requirements of a chosen spending path, applied to the
 * transaction by [`crate::TxBuilder::set_condition`].
 *
 * Derive one from a policy path with [`crate::Wallet::policy_condition`], or
 * build it directly when the values are known (e.g. a fixed `older(144)`).
 */
export type Condition = {
    /**
     * Relative timelock (`older(n)`) as a consensus nSequence value.
     */
    csv?: number;
    /**
     * Absolute timelock (`after(n)`) as a consensus nLockTime value: a block
     * height below 500,000,000, otherwise a UNIX timestamp.
     */
    timelock?: number;
};
/**
 * Generated factory for {@link Condition} record objects.
 */
export declare const Condition: Readonly<{
    create: (partial: Partial<Condition> & Required<Omit<Condition, "csv" | "timelock">>) => Condition;
    new: (partial: Partial<Condition> & Required<Omit<Condition, "csv" | "timelock">>) => Condition;
    defaults: () => Partial<Condition>;
}>;
export type ConfirmationBlockTime = {
    height: number;
    blockHash: string;
    timestamp: bigint;
};
/**
 * Generated factory for {@link ConfirmationBlockTime} record objects.
 */
export declare const ConfirmationBlockTime: Readonly<{
    create: (partial: Partial<ConfirmationBlockTime> & Required<Omit<ConfirmationBlockTime, never>>) => ConfirmationBlockTime;
    new: (partial: Partial<ConfirmationBlockTime> & Required<Omit<ConfirmationBlockTime, never>>) => ConfirmationBlockTime;
    defaults: () => Partial<ConfirmationBlockTime>;
}>;
export declare enum BdkError_Tags {
    InvalidDescriptor = "InvalidDescriptor",
    WalletCreationFailed = "WalletCreationFailed",
    WalletLoadFailed = "WalletLoadFailed",
    WalletLoadMismatch = "WalletLoadMismatch",
    PersistError = "PersistError",
    InvalidAddress = "InvalidAddress",
    InvalidScript = "InvalidScript",
    TransactionBuildFailed = "TransactionBuildFailed",
    NoRecipients = "NoRecipients",
    NoUtxosSelected = "NoUtxosSelected",
    OutputBelowDustLimit = "OutputBelowDustLimit",
    InsufficientFunds = "InsufficientFunds",
    FeeRateTooLow = "FeeRateTooLow",
    FeeTooLow = "FeeTooLow",
    LockTimeConflict = "LockTimeConflict",
    RbfSequenceConflict = "RbfSequenceConflict",
    VersionZero = "VersionZero",
    VersionOneCsv = "VersionOneCsv",
    SpendingPolicyRequired = "SpendingPolicyRequired",
    MissingKeyOrigin = "MissingKeyOrigin",
    MissingNonWitnessUtxo = "MissingNonWitnessUtxo",
    OutpointNotFound = "OutpointNotFound",
    FeeBumpTargetNotFound = "FeeBumpTargetNotFound",
    FeeBumpAlreadyConfirmed = "FeeBumpAlreadyConfirmed",
    FeeBumpIrreplaceable = "FeeBumpIrreplaceable",
    FeeBumpFeeRateUnavailable = "FeeBumpFeeRateUnavailable",
    FeeBumpInvalidOutputIndex = "FeeBumpInvalidOutputIndex",
    InvalidPsbt = "InvalidPsbt",
    SignFailed = "SignFailed",
    SignerMissingKey = "SignerMissingKey",
    SignerInvalidKey = "SignerInvalidKey",
    SignerUserCanceled = "SignerUserCanceled",
    SignerInputIndexOutOfRange = "SignerInputIndexOutOfRange",
    SignerMissingNonWitnessUtxo = "SignerMissingNonWitnessUtxo",
    SignerMissingWitnessUtxo = "SignerMissingWitnessUtxo",
    SignerMissingWitnessScript = "SignerMissingWitnessScript",
    SignerNonStandardSighash = "SignerNonStandardSighash",
    SignerInvalidSighash = "SignerInvalidSighash",
    SyncFailed = "SyncFailed",
    BroadcastFailed = "BroadcastFailed",
    InvalidTransaction = "InvalidTransaction",
    TransactionNotFound = "TransactionNotFound",
    CannotConnect = "CannotConnect",
    CalculateFeeError = "CalculateFeeError",
    InvalidMnemonic = "InvalidMnemonic",
    InvalidEntropy = "InvalidEntropy",
    KeyError = "KeyError",
    Generic = "Generic"
}
export declare const BdkError: Readonly<{
    instanceOf: (obj: any) => obj is BdkError;
    InvalidDescriptor: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidDescriptor;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidDescriptor;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidDescriptor;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidDescriptor;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidDescriptor;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    WalletCreationFailed: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.WalletCreationFailed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.WalletCreationFailed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.WalletCreationFailed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.WalletCreationFailed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.WalletCreationFailed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    WalletLoadFailed: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.WalletLoadFailed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.WalletLoadFailed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.WalletLoadFailed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.WalletLoadFailed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.WalletLoadFailed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    WalletLoadMismatch: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.WalletLoadMismatch;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.WalletLoadMismatch;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.WalletLoadMismatch;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.WalletLoadMismatch;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.WalletLoadMismatch;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    PersistError: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.PersistError;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.PersistError;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.PersistError;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.PersistError;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.PersistError;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    InvalidAddress: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidAddress;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidAddress;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidAddress;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidAddress;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidAddress;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    InvalidScript: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidScript;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidScript;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidScript;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidScript;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidScript;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    TransactionBuildFailed: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.TransactionBuildFailed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.TransactionBuildFailed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.TransactionBuildFailed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.TransactionBuildFailed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.TransactionBuildFailed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    NoRecipients: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.NoRecipients;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.NoRecipients;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.NoRecipients;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.NoRecipients;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.NoRecipients;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    NoUtxosSelected: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.NoUtxosSelected;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.NoUtxosSelected;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.NoUtxosSelected;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.NoUtxosSelected;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.NoUtxosSelected;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    OutputBelowDustLimit: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.OutputBelowDustLimit;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.OutputBelowDustLimit;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.OutputBelowDustLimit;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.OutputBelowDustLimit;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.OutputBelowDustLimit;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    InsufficientFunds: {
        new (inner: {
            message: string;
        }): {
            name: string;
            message: string;
            stack?: string;
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InsufficientFunds;
            readonly inner: Readonly<{
                message: string;
            }>;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            name: string;
            message: string;
            stack?: string;
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InsufficientFunds;
            readonly inner: Readonly<{
                message: string;
            }>;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            name: string;
            message: string;
            stack?: string;
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InsufficientFunds;
            readonly inner: Readonly<{
                message: string;
            }>;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            name: string;
            message: string;
            stack?: string;
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InsufficientFunds;
            readonly inner: Readonly<{
                message: string;
            }>;
            cause?: unknown;
        };
        getInner(obj: {
            name: string;
            message: string;
            stack?: string;
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InsufficientFunds;
            readonly inner: Readonly<{
                message: string;
            }>;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    FeeRateTooLow: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeRateTooLow;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeRateTooLow;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeRateTooLow;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeRateTooLow;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeRateTooLow;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    FeeTooLow: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeTooLow;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeTooLow;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeTooLow;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeTooLow;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeTooLow;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    LockTimeConflict: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.LockTimeConflict;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.LockTimeConflict;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.LockTimeConflict;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.LockTimeConflict;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.LockTimeConflict;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    RbfSequenceConflict: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.RbfSequenceConflict;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.RbfSequenceConflict;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.RbfSequenceConflict;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.RbfSequenceConflict;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.RbfSequenceConflict;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    VersionZero: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.VersionZero;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.VersionZero;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.VersionZero;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.VersionZero;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.VersionZero;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    VersionOneCsv: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.VersionOneCsv;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.VersionOneCsv;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.VersionOneCsv;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.VersionOneCsv;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.VersionOneCsv;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    SpendingPolicyRequired: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SpendingPolicyRequired;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SpendingPolicyRequired;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SpendingPolicyRequired;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SpendingPolicyRequired;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SpendingPolicyRequired;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    MissingKeyOrigin: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.MissingKeyOrigin;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.MissingKeyOrigin;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.MissingKeyOrigin;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.MissingKeyOrigin;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.MissingKeyOrigin;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    MissingNonWitnessUtxo: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.MissingNonWitnessUtxo;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.MissingNonWitnessUtxo;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.MissingNonWitnessUtxo;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.MissingNonWitnessUtxo;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.MissingNonWitnessUtxo;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    OutpointNotFound: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.OutpointNotFound;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.OutpointNotFound;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.OutpointNotFound;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.OutpointNotFound;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.OutpointNotFound;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    FeeBumpTargetNotFound: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeBumpTargetNotFound;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeBumpTargetNotFound;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeBumpTargetNotFound;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeBumpTargetNotFound;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeBumpTargetNotFound;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    FeeBumpAlreadyConfirmed: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeBumpAlreadyConfirmed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeBumpAlreadyConfirmed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeBumpAlreadyConfirmed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeBumpAlreadyConfirmed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeBumpAlreadyConfirmed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    FeeBumpIrreplaceable: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeBumpIrreplaceable;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeBumpIrreplaceable;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeBumpIrreplaceable;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeBumpIrreplaceable;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeBumpIrreplaceable;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    FeeBumpFeeRateUnavailable: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeBumpFeeRateUnavailable;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeBumpFeeRateUnavailable;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeBumpFeeRateUnavailable;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeBumpFeeRateUnavailable;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeBumpFeeRateUnavailable;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    FeeBumpInvalidOutputIndex: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeBumpInvalidOutputIndex;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeBumpInvalidOutputIndex;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeBumpInvalidOutputIndex;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeBumpInvalidOutputIndex;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.FeeBumpInvalidOutputIndex;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    InvalidPsbt: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidPsbt;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidPsbt;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidPsbt;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidPsbt;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidPsbt;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    SignFailed: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignFailed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignFailed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignFailed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignFailed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignFailed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    SignerMissingKey: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerMissingKey;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerMissingKey;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerMissingKey;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerMissingKey;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerMissingKey;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    SignerInvalidKey: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerInvalidKey;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerInvalidKey;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerInvalidKey;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerInvalidKey;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerInvalidKey;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    SignerUserCanceled: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerUserCanceled;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerUserCanceled;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerUserCanceled;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerUserCanceled;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerUserCanceled;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    SignerInputIndexOutOfRange: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerInputIndexOutOfRange;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerInputIndexOutOfRange;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerInputIndexOutOfRange;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerInputIndexOutOfRange;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerInputIndexOutOfRange;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    SignerMissingNonWitnessUtxo: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerMissingNonWitnessUtxo;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerMissingNonWitnessUtxo;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerMissingNonWitnessUtxo;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerMissingNonWitnessUtxo;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerMissingNonWitnessUtxo;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    SignerMissingWitnessUtxo: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerMissingWitnessUtxo;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerMissingWitnessUtxo;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerMissingWitnessUtxo;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerMissingWitnessUtxo;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerMissingWitnessUtxo;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    SignerMissingWitnessScript: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerMissingWitnessScript;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerMissingWitnessScript;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerMissingWitnessScript;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerMissingWitnessScript;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerMissingWitnessScript;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    SignerNonStandardSighash: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerNonStandardSighash;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerNonStandardSighash;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerNonStandardSighash;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerNonStandardSighash;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerNonStandardSighash;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    SignerInvalidSighash: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerInvalidSighash;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerInvalidSighash;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerInvalidSighash;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerInvalidSighash;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SignerInvalidSighash;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    SyncFailed: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SyncFailed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SyncFailed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SyncFailed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SyncFailed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.SyncFailed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    BroadcastFailed: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.BroadcastFailed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.BroadcastFailed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.BroadcastFailed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.BroadcastFailed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.BroadcastFailed;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    InvalidTransaction: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidTransaction;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidTransaction;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidTransaction;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidTransaction;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidTransaction;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    TransactionNotFound: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.TransactionNotFound;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.TransactionNotFound;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.TransactionNotFound;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.TransactionNotFound;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.TransactionNotFound;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    CannotConnect: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.CannotConnect;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.CannotConnect;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.CannotConnect;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.CannotConnect;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.CannotConnect;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    CalculateFeeError: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.CalculateFeeError;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.CalculateFeeError;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.CalculateFeeError;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.CalculateFeeError;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.CalculateFeeError;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    InvalidMnemonic: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidMnemonic;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidMnemonic;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidMnemonic;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidMnemonic;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidMnemonic;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    InvalidEntropy: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidEntropy;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidEntropy;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidEntropy;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidEntropy;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.InvalidEntropy;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    KeyError: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.KeyError;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.KeyError;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.KeyError;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.KeyError;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.KeyError;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
    Generic: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.Generic;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.Generic;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.Generic;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        hasInner(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.Generic;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        };
        getInner(obj: {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "BdkError";
            readonly tag: BdkError_Tags.Generic;
            readonly inner: Readonly<{
                message: string;
            }>;
            name: string;
            message: string;
            stack?: string;
            cause?: unknown;
        }): Readonly<{
            message: string;
        }>;
        isError(error: unknown): error is Error;
    };
}>;
export type BdkError = InstanceType<typeof BdkError['InvalidDescriptor' | 'WalletCreationFailed' | 'WalletLoadFailed' | 'WalletLoadMismatch' | 'PersistError' | 'InvalidAddress' | 'InvalidScript' | 'TransactionBuildFailed' | 'NoRecipients' | 'NoUtxosSelected' | 'OutputBelowDustLimit' | 'InsufficientFunds' | 'FeeRateTooLow' | 'FeeTooLow' | 'LockTimeConflict' | 'RbfSequenceConflict' | 'VersionZero' | 'VersionOneCsv' | 'SpendingPolicyRequired' | 'MissingKeyOrigin' | 'MissingNonWitnessUtxo' | 'OutpointNotFound' | 'FeeBumpTargetNotFound' | 'FeeBumpAlreadyConfirmed' | 'FeeBumpIrreplaceable' | 'FeeBumpFeeRateUnavailable' | 'FeeBumpInvalidOutputIndex' | 'InvalidPsbt' | 'SignFailed' | 'SignerMissingKey' | 'SignerInvalidKey' | 'SignerUserCanceled' | 'SignerInputIndexOutOfRange' | 'SignerMissingNonWitnessUtxo' | 'SignerMissingWitnessUtxo' | 'SignerMissingWitnessScript' | 'SignerNonStandardSighash' | 'SignerInvalidSighash' | 'SyncFailed' | 'BroadcastFailed' | 'InvalidTransaction' | 'TransactionNotFound' | 'CannotConnect' | 'CalculateFeeError' | 'InvalidMnemonic' | 'InvalidEntropy' | 'KeyError' | 'Generic']>;
export type TxOut = {
    value: bigint;
    scriptPubkeyHex: string;
};
/**
 * Generated factory for {@link TxOut} record objects.
 */
export declare const TxOut: Readonly<{
    create: (partial: Partial<TxOut> & Required<Omit<TxOut, never>>) => TxOut;
    new: (partial: Partial<TxOut> & Required<Omit<TxOut, never>>) => TxOut;
    defaults: () => Partial<TxOut>;
}>;
export interface PsbtLike {
    /**
     * Extract the fully-signed transaction as raw hex.
     */
    extractTxHex(): string;
    /**
     * Total fee in satoshis. None if any input UTXO value is unknown.
     */
    feeAmount(): bigint | undefined;
    /**
     * Fee rate in sat/vbyte. None if any input UTXO value is unknown.
     */
    feeRate(): number | undefined;
    /**
     * Retrieve the UTXO for a given input index. Returns None if unavailable.
     */
    getUtxoFor(inputIndex: bigint): TxOut | undefined;
    /**
     * Serialize to a base64-encoded string.
     */
    toBase64(): string;
    /**
     * The unsigned txid.
     */
    txid(): string;
}
/**
 * @deprecated Use `PsbtLike` instead.
 */
export type PsbtInterface = PsbtLike;
export declare class Psbt extends UniffiAbstractObject implements PsbtLike {
    readonly [uniffiTypeNameSymbol] = "Psbt";
    readonly [destructorGuardSymbol]: UniffiGcObject;
    readonly [pointerLiteralSymbol]: UniffiHandle;
    /**
     * Deserialize from a base64-encoded string.
     */
    constructor(psbtBase64: string);
    /**
     * Extract the fully-signed transaction as raw hex.
     */
    extractTxHex(): string;
    /**
     * Total fee in satoshis. None if any input UTXO value is unknown.
     */
    feeAmount(): bigint | undefined;
    /**
     * Fee rate in sat/vbyte. None if any input UTXO value is unknown.
     */
    feeRate(): number | undefined;
    /**
     * Retrieve the UTXO for a given input index. Returns None if unavailable.
     */
    getUtxoFor(inputIndex: bigint): TxOut | undefined;
    /**
     * Serialize to a base64-encoded string.
     */
    toBase64(): string;
    /**
     * The unsigned txid.
     */
    txid(): string;
    uniffiDestroy(): void;
    static instanceOf(obj_: any): obj_ is Psbt;
}
export declare enum FinalizeInputOutcome_Tags {
    AlreadyFinalized = "AlreadyFinalized",
    Finalized = "Finalized",
    MissingDescriptor = "MissingDescriptor",
    CouldNotSatisfy = "CouldNotSatisfy"
}
/**
 * Finalization status of a single PSBT input.
 */
export declare const FinalizeInputOutcome: Readonly<{
    instanceOf: (obj: any) => obj is FinalizeInputOutcome;
    AlreadyFinalized: {
        new (): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "FinalizeInputOutcome";
            readonly tag: FinalizeInputOutcome_Tags.AlreadyFinalized;
        };
        "new"(): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "FinalizeInputOutcome";
            readonly tag: FinalizeInputOutcome_Tags.AlreadyFinalized;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "FinalizeInputOutcome";
            readonly tag: FinalizeInputOutcome_Tags.AlreadyFinalized;
        };
    };
    Finalized: {
        new (): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "FinalizeInputOutcome";
            readonly tag: FinalizeInputOutcome_Tags.Finalized;
        };
        "new"(): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "FinalizeInputOutcome";
            readonly tag: FinalizeInputOutcome_Tags.Finalized;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "FinalizeInputOutcome";
            readonly tag: FinalizeInputOutcome_Tags.Finalized;
        };
    };
    MissingDescriptor: {
        new (): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "FinalizeInputOutcome";
            readonly tag: FinalizeInputOutcome_Tags.MissingDescriptor;
        };
        "new"(): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "FinalizeInputOutcome";
            readonly tag: FinalizeInputOutcome_Tags.MissingDescriptor;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "FinalizeInputOutcome";
            readonly tag: FinalizeInputOutcome_Tags.MissingDescriptor;
        };
    };
    CouldNotSatisfy: {
        new (inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "FinalizeInputOutcome";
            readonly tag: FinalizeInputOutcome_Tags.CouldNotSatisfy;
            readonly inner: Readonly<{
                message: string;
            }>;
        };
        "new"(inner: {
            message: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "FinalizeInputOutcome";
            readonly tag: FinalizeInputOutcome_Tags.CouldNotSatisfy;
            readonly inner: Readonly<{
                message: string;
            }>;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "FinalizeInputOutcome";
            readonly tag: FinalizeInputOutcome_Tags.CouldNotSatisfy;
            readonly inner: Readonly<{
                message: string;
            }>;
        };
    };
}>;
/**
 * Finalization status of a single PSBT input.
 */
export type FinalizeInputOutcome = InstanceType<typeof FinalizeInputOutcome['AlreadyFinalized' | 'Finalized' | 'MissingDescriptor' | 'CouldNotSatisfy']>;
export type FinalizeInputResult = {
    inputIndex: number;
    outcome: FinalizeInputOutcome;
};
/**
 * Generated factory for {@link FinalizeInputResult} record objects.
 */
export declare const FinalizeInputResult: Readonly<{
    create: (partial: Partial<FinalizeInputResult> & Required<Omit<FinalizeInputResult, never>>) => FinalizeInputResult;
    new: (partial: Partial<FinalizeInputResult> & Required<Omit<FinalizeInputResult, never>>) => FinalizeInputResult;
    defaults: () => Partial<FinalizeInputResult>;
}>;
/**
 * Per-input result of a PSBT finalization attempt.
 */
export type FinalizePsbtOutcome = {
    /**
     * Whether every input is finalized after the call.
     */
    isFinalized: boolean;
    /**
     * One entry per PSBT input, ordered by input index.
     */
    inputs: Array<FinalizeInputResult>;
};
/**
 * Generated factory for {@link FinalizePsbtOutcome} record objects.
 */
export declare const FinalizePsbtOutcome: Readonly<{
    create: (partial: Partial<FinalizePsbtOutcome> & Required<Omit<FinalizePsbtOutcome, never>>) => FinalizePsbtOutcome;
    new: (partial: Partial<FinalizePsbtOutcome> & Required<Omit<FinalizePsbtOutcome, never>>) => FinalizePsbtOutcome;
    defaults: () => Partial<FinalizePsbtOutcome>;
}>;
/**
 * **Experimental.** Finalizes a PSBT returned by
 * [`crate::Wallet::create_psbt`] / [`crate::Wallet::replace_by_fee`] using
 * the spending plans computed while building it. Call after signing.
 */
export interface FinalizerLike {
    /**
     * Finalize every signed input. Inputs that are already final are left
     * untouched; inputs without a plan (foreign inputs) are reported as
     * `MissingDescriptor`.
     */
    finalize(psbt: PsbtLike): FinalizePsbtOutcome;
}
/**
 * @deprecated Use `FinalizerLike` instead.
 */
export type FinalizerInterface = FinalizerLike;
/**
 * **Experimental.** Finalizes a PSBT returned by
 * [`crate::Wallet::create_psbt`] / [`crate::Wallet::replace_by_fee`] using
 * the spending plans computed while building it. Call after signing.
 */
export declare class Finalizer extends UniffiAbstractObject implements FinalizerLike {
    readonly [uniffiTypeNameSymbol] = "Finalizer";
    readonly [destructorGuardSymbol]: UniffiGcObject;
    readonly [pointerLiteralSymbol]: UniffiHandle;
    private constructor();
    /**
     * Finalize every signed input. Inputs that are already final are left
     * untouched; inputs without a plan (foreign inputs) are reported as
     * `MissingDescriptor`.
     */
    finalize(psbt: PsbtLike): FinalizePsbtOutcome;
    uniffiDestroy(): void;
    static instanceOf(obj_: any): obj_ is Finalizer;
}
/**
 * Result of [`crate::Wallet::create_psbt`] / [`crate::Wallet::replace_by_fee`].
 */
export type CreatePsbtResult = {
    psbt: PsbtLike;
    finalizer: FinalizerLike;
};
/**
 * Generated factory for {@link CreatePsbtResult} record objects.
 */
export declare const CreatePsbtResult: Readonly<{
    create: (partial: Partial<CreatePsbtResult> & Required<Omit<CreatePsbtResult, never>>) => CreatePsbtResult;
    new: (partial: Partial<CreatePsbtResult> & Required<Omit<CreatePsbtResult, never>>) => CreatePsbtResult;
    defaults: () => Partial<CreatePsbtResult>;
}>;
export type DerivationInfo = {
    keychain: KeychainKind;
    index: number;
};
/**
 * Generated factory for {@link DerivationInfo} record objects.
 */
export declare const DerivationInfo: Readonly<{
    create: (partial: Partial<DerivationInfo> & Required<Omit<DerivationInfo, never>>) => DerivationInfo;
    new: (partial: Partial<DerivationInfo> & Required<Omit<DerivationInfo, never>>) => DerivationInfo;
    defaults: () => Partial<DerivationInfo>;
}>;
/**
 * Options for [`ElectrumClient::with_options`].
 */
export type ElectrumClientOptions = {
    /**
     * Scripts sent per batch request in syncs and full scans (at least 1).
     * Larger batches cut round trips, which matters most on high-latency
     * links such as Tor. Servers may cap or throttle large batches.
     */
    batchSize: bigint;
    /**
     * Seconds to connect, or to wait on a single read or write, before the
     * call fails (at least 1). A failed call is retried once on a new
     * connection, so a stalled call fails after about twice this. `None`
     * waits forever, so a stalled server blocks the client, and every later
     * call that uses it, indefinitely.
     */
    timeoutSecs?: bigint;
};
/**
 * Generated factory for {@link ElectrumClientOptions} record objects.
 */
export declare const ElectrumClientOptions: Readonly<{
    create: (partial: Partial<ElectrumClientOptions> & Required<Omit<ElectrumClientOptions, "batchSize" | "timeoutSecs">>) => ElectrumClientOptions;
    new: (partial: Partial<ElectrumClientOptions> & Required<Omit<ElectrumClientOptions, "batchSize" | "timeoutSecs">>) => ElectrumClientOptions;
    defaults: () => Partial<ElectrumClientOptions>;
}>;
/**
 * Options for [`EsploraClient::with_options`].
 */
export type EsploraClientOptions = {
    /**
     * HTTP requests run at once in syncs and full scans (at least 1).
     * Public servers may rate-limit many parallel requests.
     */
    parallelRequests: bigint;
    /**
     * Seconds a single HTTP request may take before it fails (at least 1).
     * `None` waits forever.
     */
    timeoutSecs?: bigint;
};
/**
 * Generated factory for {@link EsploraClientOptions} record objects.
 */
export declare const EsploraClientOptions: Readonly<{
    create: (partial: Partial<EsploraClientOptions> & Required<Omit<EsploraClientOptions, "parallelRequests" | "timeoutSecs">>) => EsploraClientOptions;
    new: (partial: Partial<EsploraClientOptions> & Required<Omit<EsploraClientOptions, "parallelRequests" | "timeoutSecs">>) => EsploraClientOptions;
    defaults: () => Partial<EsploraClientOptions>;
}>;
export type KeychainInfo = {
    keychain: KeychainKind;
    descriptor: string;
};
/**
 * Generated factory for {@link KeychainInfo} record objects.
 */
export declare const KeychainInfo: Readonly<{
    create: (partial: Partial<KeychainInfo> & Required<Omit<KeychainInfo, never>>) => KeychainInfo;
    new: (partial: Partial<KeychainInfo> & Required<Omit<KeychainInfo, never>>) => KeychainInfo;
    defaults: () => Partial<KeychainInfo>;
}>;
export type OutPoint = {
    txid: string;
    vout: number;
};
/**
 * Generated factory for {@link OutPoint} record objects.
 */
export declare const OutPoint: Readonly<{
    create: (partial: Partial<OutPoint> & Required<Omit<OutPoint, never>>) => OutPoint;
    new: (partial: Partial<OutPoint> & Required<Omit<OutPoint, never>>) => OutPoint;
    defaults: () => Partial<OutPoint>;
}>;
export type LocalOutput = {
    outpoint: OutPoint;
    txout: TxOut;
    keychain: KeychainKind;
    isSpent: boolean;
    derivationIndex: number;
    confirmationBlockTime?: ConfirmationBlockTime;
};
/**
 * Generated factory for {@link LocalOutput} record objects.
 */
export declare const LocalOutput: Readonly<{
    create: (partial: Partial<LocalOutput> & Required<Omit<LocalOutput, "confirmationBlockTime">>) => LocalOutput;
    new: (partial: Partial<LocalOutput> & Required<Omit<LocalOutput, "confirmationBlockTime">>) => LocalOutput;
    defaults: () => Partial<LocalOutput>;
}>;
export type Recipient = {
    address: string;
    amountSats: bigint;
};
/**
 * Generated factory for {@link Recipient} record objects.
 */
export declare const Recipient: Readonly<{
    create: (partial: Partial<Recipient> & Required<Omit<Recipient, never>>) => Recipient;
    new: (partial: Partial<Recipient> & Required<Omit<Recipient, never>>) => Recipient;
    defaults: () => Partial<Recipient>;
}>;
/**
 * A revealed wallet script and whether a transaction has used it.
 */
export type RevealedScript = {
    index: number;
    scriptHex: string;
    isUsed: boolean;
};
/**
 * Generated factory for {@link RevealedScript} record objects.
 */
export declare const RevealedScript: Readonly<{
    create: (partial: Partial<RevealedScript> & Required<Omit<RevealedScript, never>>) => RevealedScript;
    new: (partial: Partial<RevealedScript> & Required<Omit<RevealedScript, never>>) => RevealedScript;
    defaults: () => Partial<RevealedScript>;
}>;
/**
 * A wallet script by its position in a keychain. Used instead of raw
 * scripts so a sync can only ask the server about the wallet's own scripts.
 */
export type ScriptPosition = {
    keychain: KeychainKind;
    index: number;
};
/**
 * Generated factory for {@link ScriptPosition} record objects.
 */
export declare const ScriptPosition: Readonly<{
    create: (partial: Partial<ScriptPosition> & Required<Omit<ScriptPosition, never>>) => ScriptPosition;
    new: (partial: Partial<ScriptPosition> & Required<Omit<ScriptPosition, never>>) => ScriptPosition;
    defaults: () => Partial<ScriptPosition>;
}>;
export type SentAndReceived = {
    sent: bigint;
    received: bigint;
};
/**
 * Generated factory for {@link SentAndReceived} record objects.
 */
export declare const SentAndReceived: Readonly<{
    create: (partial: Partial<SentAndReceived> & Required<Omit<SentAndReceived, never>>) => SentAndReceived;
    new: (partial: Partial<SentAndReceived> & Required<Omit<SentAndReceived, never>>) => SentAndReceived;
    defaults: () => Partial<SentAndReceived>;
}>;
/**
 * Spending assets used to plan inputs: which keys will sign and which
 * timelocks the spend may rely on. Selects the spending path for complex
 * descriptors (the bdk-tx equivalent of a policy path).
 */
export type SpendAssets = {
    /**
     * Descriptor public keys that will sign, e.g. `[fingerprint/path]xpub…/0/*`
     * or a hex public key. Empty means every key in the wallet's descriptors.
     */
    keys: Array<string>;
    /**
     * Absolute timelock (`after(n)`, consensus nLockTime) the spend may use.
     */
    after?: number;
    /**
     * Relative timelock (`older(n)`, consensus nSequence) the spend may use.
     */
    older?: number;
};
/**
 * Generated factory for {@link SpendAssets} record objects.
 */
export declare const SpendAssets: Readonly<{
    create: (partial: Partial<SpendAssets> & Required<Omit<SpendAssets, "after" | "older">>) => SpendAssets;
    new: (partial: Partial<SpendAssets> & Required<Omit<SpendAssets, "after" | "older">>) => SpendAssets;
    defaults: () => Partial<SpendAssets>;
}>;
/**
 * What a partial sync asks the server about: wallet scripts (by position),
 * outpoints (to find what spends them) and txids (to find whether they
 * confirmed or left the mempool).
 */
export type SyncScriptsRequest = {
    scripts: Array<ScriptPosition>;
    outpoints: Array<OutPoint>;
    txids: Array<string>;
};
/**
 * Generated factory for {@link SyncScriptsRequest} record objects.
 */
export declare const SyncScriptsRequest: Readonly<{
    create: (partial: Partial<SyncScriptsRequest> & Required<Omit<SyncScriptsRequest, never>>) => SyncScriptsRequest;
    new: (partial: Partial<SyncScriptsRequest> & Required<Omit<SyncScriptsRequest, never>>) => SyncScriptsRequest;
    defaults: () => Partial<SyncScriptsRequest>;
}>;
export type TxInput = {
    previousTxid: string;
    previousVout: number;
    sequence: number;
    scriptSigHex: string;
    witness: Array<string>;
};
/**
 * Generated factory for {@link TxInput} record objects.
 */
export declare const TxInput: Readonly<{
    create: (partial: Partial<TxInput> & Required<Omit<TxInput, never>>) => TxInput;
    new: (partial: Partial<TxInput> & Required<Omit<TxInput, never>>) => TxInput;
    defaults: () => Partial<TxInput>;
}>;
export type TxOutput = {
    value: bigint;
    scriptPubkeyHex: string;
    address?: string;
};
/**
 * Generated factory for {@link TxOutput} record objects.
 */
export declare const TxOutput: Readonly<{
    create: (partial: Partial<TxOutput> & Required<Omit<TxOutput, "address">>) => TxOutput;
    new: (partial: Partial<TxOutput> & Required<Omit<TxOutput, "address">>) => TxOutput;
    defaults: () => Partial<TxOutput>;
}>;
export type TxDetails = {
    txid: string;
    sent: bigint;
    received: bigint;
    fee?: bigint;
    feeRate?: number;
    balanceDelta: bigint;
    confirmationBlockTime?: ConfirmationBlockTime;
    version: number;
    locktime: number;
    inputs: Array<TxInput>;
    outputs: Array<TxOutput>;
};
/**
 * Generated factory for {@link TxDetails} record objects.
 */
export declare const TxDetails: Readonly<{
    create: (partial: Partial<TxDetails> & Required<Omit<TxDetails, "confirmationBlockTime" | "fee" | "feeRate">>) => TxDetails;
    new: (partial: Partial<TxDetails> & Required<Omit<TxDetails, "confirmationBlockTime" | "fee" | "feeRate">>) => TxDetails;
    defaults: () => Partial<TxDetails>;
}>;
export declare enum ChangeSpendPolicy {
    ChangeAllowed = 0,
    OnlyChange = 1,
    ChangeForbidden = 2
}
export declare enum DescriptorTemplate {
    Bip44 = 0,
    Bip49 = 1,
    Bip84 = 2,
    Bip86 = 3
}
export declare enum KyotoRecoveryStart_Tags {
    Genesis = "Genesis",
    SegwitActivation = "SegwitActivation",
    TaprootActivation = "TaprootActivation",
    FromBlock = "FromBlock"
}
/**
 * Where a Kyoto recovery scan should begin in the chain.
 */
export declare const KyotoRecoveryStart: Readonly<{
    instanceOf: (obj: any) => obj is KyotoRecoveryStart;
    Genesis: {
        new (): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "KyotoRecoveryStart";
            readonly tag: KyotoRecoveryStart_Tags.Genesis;
        };
        "new"(): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "KyotoRecoveryStart";
            readonly tag: KyotoRecoveryStart_Tags.Genesis;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "KyotoRecoveryStart";
            readonly tag: KyotoRecoveryStart_Tags.Genesis;
        };
    };
    SegwitActivation: {
        new (): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "KyotoRecoveryStart";
            readonly tag: KyotoRecoveryStart_Tags.SegwitActivation;
        };
        "new"(): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "KyotoRecoveryStart";
            readonly tag: KyotoRecoveryStart_Tags.SegwitActivation;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "KyotoRecoveryStart";
            readonly tag: KyotoRecoveryStart_Tags.SegwitActivation;
        };
    };
    TaprootActivation: {
        new (): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "KyotoRecoveryStart";
            readonly tag: KyotoRecoveryStart_Tags.TaprootActivation;
        };
        "new"(): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "KyotoRecoveryStart";
            readonly tag: KyotoRecoveryStart_Tags.TaprootActivation;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "KyotoRecoveryStart";
            readonly tag: KyotoRecoveryStart_Tags.TaprootActivation;
        };
    };
    FromBlock: {
        new (inner: {
            height: number;
            blockHash: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "KyotoRecoveryStart";
            readonly tag: KyotoRecoveryStart_Tags.FromBlock;
            readonly inner: Readonly<{
                height: number;
                blockHash: string;
            }>;
        };
        "new"(inner: {
            height: number;
            blockHash: string;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "KyotoRecoveryStart";
            readonly tag: KyotoRecoveryStart_Tags.FromBlock;
            readonly inner: Readonly<{
                height: number;
                blockHash: string;
            }>;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "KyotoRecoveryStart";
            readonly tag: KyotoRecoveryStart_Tags.FromBlock;
            readonly inner: Readonly<{
                height: number;
                blockHash: string;
            }>;
        };
    };
}>;
/**
 * Where a Kyoto recovery scan should begin in the chain.
 */
export type KyotoRecoveryStart = InstanceType<typeof KyotoRecoveryStart['Genesis' | 'SegwitActivation' | 'TaprootActivation' | 'FromBlock']>;
export declare enum KyotoScanType_Tags {
    Sync = "Sync",
    Recovery = "Recovery",
    NewWallet = "NewWallet"
}
/**
 * How the Kyoto (BIP157/158) light client should scan filters on start-up.
 */
export declare const KyotoScanType: Readonly<{
    instanceOf: (obj: any) => obj is KyotoScanType;
    Sync: {
        new (): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "KyotoScanType";
            readonly tag: KyotoScanType_Tags.Sync;
        };
        "new"(): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "KyotoScanType";
            readonly tag: KyotoScanType_Tags.Sync;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "KyotoScanType";
            readonly tag: KyotoScanType_Tags.Sync;
        };
    };
    Recovery: {
        new (inner: {
            usedScriptIndex: number;
            start: KyotoRecoveryStart;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "KyotoScanType";
            readonly tag: KyotoScanType_Tags.Recovery;
            readonly inner: Readonly<{
                usedScriptIndex: number;
                start: KyotoRecoveryStart;
            }>;
        };
        "new"(inner: {
            usedScriptIndex: number;
            start: KyotoRecoveryStart;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "KyotoScanType";
            readonly tag: KyotoScanType_Tags.Recovery;
            readonly inner: Readonly<{
                usedScriptIndex: number;
                start: KyotoRecoveryStart;
            }>;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "KyotoScanType";
            readonly tag: KyotoScanType_Tags.Recovery;
            readonly inner: Readonly<{
                usedScriptIndex: number;
                start: KyotoRecoveryStart;
            }>;
        };
    };
    NewWallet: {
        new (): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "KyotoScanType";
            readonly tag: KyotoScanType_Tags.NewWallet;
        };
        "new"(): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "KyotoScanType";
            readonly tag: KyotoScanType_Tags.NewWallet;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "KyotoScanType";
            readonly tag: KyotoScanType_Tags.NewWallet;
        };
    };
}>;
/**
 * How the Kyoto (BIP157/158) light client should scan filters on start-up.
 */
export type KyotoScanType = InstanceType<typeof KyotoScanType['Sync' | 'Recovery' | 'NewWallet']>;
export declare enum Language {
    English = 0,
    SimplifiedChinese = 1,
    TraditionalChinese = 2,
    Czech = 3,
    French = 4,
    Italian = 5,
    Japanese = 6,
    Korean = 7,
    Portuguese = 8,
    Spanish = 9
}
export declare enum Network {
    Bitcoin = 0,
    Testnet = 1,
    Signet = 2,
    Regtest = 3
}
export declare enum SelectionStrategy_Tags {
    SingleRandomDraw = "SingleRandomDraw",
    LowestFee = "LowestFee",
    All = "All"
}
/**
 * Coin selection strategy for [`crate::PsbtParams`].
 */
export declare const SelectionStrategy: Readonly<{
    instanceOf: (obj: any) => obj is SelectionStrategy;
    SingleRandomDraw: {
        new (): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "SelectionStrategy";
            readonly tag: SelectionStrategy_Tags.SingleRandomDraw;
        };
        "new"(): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "SelectionStrategy";
            readonly tag: SelectionStrategy_Tags.SingleRandomDraw;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "SelectionStrategy";
            readonly tag: SelectionStrategy_Tags.SingleRandomDraw;
        };
    };
    LowestFee: {
        new (inner: {
            longtermFeeRate: number;
            maxRounds: number;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "SelectionStrategy";
            readonly tag: SelectionStrategy_Tags.LowestFee;
            readonly inner: Readonly<{
                longtermFeeRate: number;
                maxRounds: number;
            }>;
        };
        "new"(inner: {
            longtermFeeRate: number;
            maxRounds: number;
        }): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "SelectionStrategy";
            readonly tag: SelectionStrategy_Tags.LowestFee;
            readonly inner: Readonly<{
                longtermFeeRate: number;
                maxRounds: number;
            }>;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "SelectionStrategy";
            readonly tag: SelectionStrategy_Tags.LowestFee;
            readonly inner: Readonly<{
                longtermFeeRate: number;
                maxRounds: number;
            }>;
        };
    };
    All: {
        new (): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "SelectionStrategy";
            readonly tag: SelectionStrategy_Tags.All;
        };
        "new"(): {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "SelectionStrategy";
            readonly tag: SelectionStrategy_Tags.All;
        };
        instanceOf(obj: any): obj is {
            /**
             * @private
             * This field is private and should not be used, use `tag` instead.
             */
            readonly [uniffiTypeNameSymbol]: "SelectionStrategy";
            readonly tag: SelectionStrategy_Tags.All;
        };
    };
}>;
/**
 * Coin selection strategy for [`crate::PsbtParams`].
 */
export type SelectionStrategy = InstanceType<typeof SelectionStrategy['SingleRandomDraw' | 'LowestFee' | 'All']>;
export declare enum SingleKeyDescriptorTemplate {
    P2Pkh = 0,
    P2Wpkh = 1,
    P2WpkhP2Sh = 2,
    P2tr = 3
}
export declare enum TxOrdering {
    Shuffle = 0,
    Untouched = 1
}
export declare enum WordCount {
    Words12 = 0,
    Words15 = 1,
    Words18 = 2,
    Words21 = 3,
    Words24 = 4
}
/**
 * A reusable Electrum client that holds a persistent TCP/TLS connection.
 * Create once, pass to multiple wallet methods to avoid reconnecting each time.
 */
export interface ElectrumClientLike {
}
/**
 * @deprecated Use `ElectrumClientLike` instead.
 */
export type ElectrumClientInterface = ElectrumClientLike;
/**
 * A reusable Electrum client that holds a persistent TCP/TLS connection.
 * Create once, pass to multiple wallet methods to avoid reconnecting each time.
 */
export declare class ElectrumClient extends UniffiAbstractObject implements ElectrumClientLike {
    readonly [uniffiTypeNameSymbol] = "ElectrumClient";
    readonly [destructorGuardSymbol]: UniffiGcObject;
    readonly [pointerLiteralSymbol]: UniffiHandle;
    /**
     * Connect to an Electrum server.
     * url: e.g. "ssl://electrum.blockstream.info:60002" or "tcp://localhost:50001"
     */
    constructor(url: string);
    /**
     * Connect to an Electrum server with a batch size and timeout.
     */
    static withOptions(url: string, options: ElectrumClientOptions): ElectrumClientLike;
    uniffiDestroy(): void;
    static instanceOf(obj_: any): obj_ is ElectrumClient;
}
/**
 * A reusable Esplora client that holds a persistent HTTP/TLS connection pool.
 * Create once, pass to multiple wallet methods to avoid re-handshaking each call.
 */
export interface EsploraClientLike {
}
/**
 * @deprecated Use `EsploraClientLike` instead.
 */
export type EsploraClientInterface = EsploraClientLike;
/**
 * A reusable Esplora client that holds a persistent HTTP/TLS connection pool.
 * Create once, pass to multiple wallet methods to avoid re-handshaking each call.
 */
export declare class EsploraClient extends UniffiAbstractObject implements EsploraClientLike {
    readonly [uniffiTypeNameSymbol] = "EsploraClient";
    readonly [destructorGuardSymbol]: UniffiGcObject;
    readonly [pointerLiteralSymbol]: UniffiHandle;
    /**
     * Connect to an Esplora server.
     * url: e.g. "https://blockstream.info/api" or "https://mempool.space/api"
     */
    constructor(url: string);
    /**
     * Connect to an Esplora server with a request parallelism and timeout.
     */
    static withOptions(url: string, options: EsploraClientOptions): EsploraClientLike;
    uniffiDestroy(): void;
    static instanceOf(obj_: any): obj_ is EsploraClient;
}
/**
 * Callback invoked on each script pubkey revealed while full-scanning a wallet
 * against a chain source (Electrum/Esplora). Implemented on the JS side and
 * passed to the `full_scan_with_*` methods.
 *
 * Unlike sync, a full scan has no fixed total — it keeps revealing scripts per
 * keychain until `stop_gap` consecutive empty ones are seen — so only the
 * running count of scripts visited is reported, not a fraction. `inspect` is
 * called from a background thread and must not block.
 */
export interface FullScanProgressInspector {
    /**
     * `keychain`/`index`: the spk just visited. `visited`: running count of
     * scripts inspected so far across all keychains in this scan.
     */
    inspect(keychain: KeychainKind, index: number, visited: bigint): void;
}
/**
 * Callback invoked on each script pubkey revealed while full-scanning a wallet
 * against a chain source (Electrum/Esplora). Implemented on the JS side and
 * passed to the `full_scan_with_*` methods.
 *
 * Unlike sync, a full scan has no fixed total — it keeps revealing scripts per
 * keychain until `stop_gap` consecutive empty ones are seen — so only the
 * running count of scripts visited is reported, not a fraction. `inspect` is
 * called from a background thread and must not block.
 */
export declare class FullScanProgressInspectorImpl extends UniffiAbstractObject implements FullScanProgressInspector {
    readonly [uniffiTypeNameSymbol] = "FullScanProgressInspectorImpl";
    readonly [destructorGuardSymbol]: UniffiGcObject;
    readonly [pointerLiteralSymbol]: UniffiHandle;
    private constructor();
    /**
     * `keychain`/`index`: the spk just visited. `visited`: running count of
     * scripts inspected so far across all keychains in this scan.
     */
    inspect(keychain: KeychainKind, index: number, visited: bigint): void;
    uniffiDestroy(): void;
    static instanceOf(obj_: any): obj_ is FullScanProgressInspectorImpl;
}
/**
 * A running BIP157/158 compact-block-filter light client backed by Kyoto.
 *
 * Unlike the Electrum/Esplora clients, this owns a long-lived peer-to-peer node
 * running on the global Tokio runtime. Construct it once, drive sync via
 * [`Wallet::sync_with_kyoto`], broadcast via [`Wallet::broadcast_with_kyoto`],
 * and call [`KyotoClient::shutdown`] (or simply drop it) when finished.
 */
export interface KyotoClientLike {
    /**
     * Whether the background node is still running.
     */
    isRunning(): boolean;
    /**
     * Stop the node and release peer connections. Idempotent-ish: returns an
     * error if the node has already stopped.
     */
    shutdown(): void;
}
/**
 * @deprecated Use `KyotoClientLike` instead.
 */
export type KyotoClientInterface = KyotoClientLike;
/**
 * A running BIP157/158 compact-block-filter light client backed by Kyoto.
 *
 * Unlike the Electrum/Esplora clients, this owns a long-lived peer-to-peer node
 * running on the global Tokio runtime. Construct it once, drive sync via
 * [`Wallet::sync_with_kyoto`], broadcast via [`Wallet::broadcast_with_kyoto`],
 * and call [`KyotoClient::shutdown`] (or simply drop it) when finished.
 */
export declare class KyotoClient extends UniffiAbstractObject implements KyotoClientLike {
    readonly [uniffiTypeNameSymbol] = "KyotoClient";
    readonly [destructorGuardSymbol]: UniffiGcObject;
    readonly [pointerLiteralSymbol]: UniffiHandle;
    /**
     * Build a light client for `wallet` and start its background node.
     *
     * - `scan_type`: [`KyotoScanType::Sync`] to continue from the wallet's
     * checkpoint, [`KyotoScanType::NewWallet`] for a fresh wallet (headers
     * only), or [`KyotoScanType::Recovery`] to rescan for restoration.
     * - `required_peers`: how many peers to maintain (clamped to >= 1).
     * - `peers`: optional explicit peer IPs; empty falls back to DNS discovery.
     * - `data_dir`: **deprecated and ignored**. Kyoto no longer persists
     * headers/peers to disk; kept only for API compatibility.
     * - `handler`: receives info/warning events from the node.
     */
    constructor(wallet: WalletLike, scanType: KyotoScanType, requiredPeers: number, peers: Array<string>, dataDir: string, handler: KyotoNodeEventHandler);
    /**
     * Whether the background node is still running.
     */
    isRunning(): boolean;
    /**
     * Stop the node and release peer connections. Idempotent-ish: returns an
     * error if the node has already stopped.
     */
    shutdown(): void;
    uniffiDestroy(): void;
    static instanceOf(obj_: any): obj_ is KyotoClient;
}
/**
 * Callback implemented on the JS side to receive node log/warning events while
 * a [`KyotoClient`] is running. Methods are invoked from background threads and
 * should return quickly (e.g. forward to a UI log) — they must not block.
 */
export interface KyotoNodeEventHandler {
    /**
     * Informational message (handshakes, progress, blocks received, …).
     */
    onInfo(message: string): void;
    /**
     * Warning message (peer timeouts, rejected txs, potential forks, …).
     */
    onWarning(message: string): void;
}
/**
 * Callback implemented on the JS side to receive node log/warning events while
 * a [`KyotoClient`] is running. Methods are invoked from background threads and
 * should return quickly (e.g. forward to a UI log) — they must not block.
 */
export declare class KyotoNodeEventHandlerImpl extends UniffiAbstractObject implements KyotoNodeEventHandler {
    readonly [uniffiTypeNameSymbol] = "KyotoNodeEventHandlerImpl";
    readonly [destructorGuardSymbol]: UniffiGcObject;
    readonly [pointerLiteralSymbol]: UniffiHandle;
    private constructor();
    /**
     * Informational message (handshakes, progress, blocks received, …).
     */
    onInfo(message: string): void;
    /**
     * Warning message (peer timeouts, rejected txs, potential forks, …).
     */
    onWarning(message: string): void;
    uniffiDestroy(): void;
    static instanceOf(obj_: any): obj_ is KyotoNodeEventHandlerImpl;
}
export interface MnemonicLike {
    /**
     * The language of this mnemonic.
     */
    language(): Language;
    /**
     * Derive the 64-byte seed as hex. Pass an empty string for no passphrase.
     */
    toSeedHex(passphrase: string): string;
    /**
     * The mnemonic as a space-separated word string.
     */
    toString(): string;
    /**
     * Number of words (12, 15, 18, 21, or 24).
     */
    wordCount(): number;
    /**
     * List the individual words.
     */
    words(): Array<string>;
}
/**
 * @deprecated Use `MnemonicLike` instead.
 */
export type MnemonicInterface = MnemonicLike;
export declare class Mnemonic extends UniffiAbstractObject implements MnemonicLike {
    readonly [uniffiTypeNameSymbol] = "Mnemonic";
    readonly [destructorGuardSymbol]: UniffiGcObject;
    readonly [pointerLiteralSymbol]: UniffiHandle;
    /**
     * Generate a new random mnemonic with the given word count (English).
     */
    constructor(wordCount: WordCount);
    /**
     * Create a mnemonic from raw entropy bytes (16–32 bytes).
     */
    static fromEntropy(entropy: ArrayBuffer): MnemonicLike;
    /**
     * Create a mnemonic from raw entropy bytes in a specific language.
     */
    static fromEntropyIn(entropy: ArrayBuffer, language: Language): MnemonicLike;
    /**
     * Parse an existing mnemonic string (auto-detects language).
     */
    static fromString(mnemonic: string): MnemonicLike;
    /**
     * Parse a mnemonic string in a specific language.
     */
    static fromStringIn(mnemonic: string, language: Language): MnemonicLike;
    /**
     * The language of this mnemonic.
     */
    language(): Language;
    /**
     * Derive the 64-byte seed as hex. Pass an empty string for no passphrase.
     */
    toSeedHex(passphrase: string): string;
    /**
     * The mnemonic as a space-separated word string.
     */
    toString(): string;
    /**
     * Number of words (12, 15, 18, 21, or 24).
     */
    wordCount(): number;
    /**
     * List the individual words.
     */
    words(): Array<string>;
    uniffiDestroy(): void;
    static instanceOf(obj_: any): obj_ is Mnemonic;
}
/**
 * **Experimental.** Parameters for [`crate::Wallet::create_psbt`] and
 * [`crate::Wallet::replace_by_fee`], backed by bdk_wallet's unstable
 * `bdk-tx` API. Unlike [`crate::TxBuilder`], spending paths are chosen with
 * [`PsbtParams::add_assets`] and the result comes with a [`Finalizer`].
 */
export interface PsbtParamsLike {
    /**
     * Add spending assets (signing keys and usable timelocks). Without
     * assets every wallet key is assumed able to sign. If only timelocks are
     * given, the wallet's keys are used. Only the last `after`/`older` set
     * across calls is kept.
     */
    addAssets(assets: SpendAssets): void;
    /**
     * Add an OP_RETURN output carrying `data`.
     */
    addData(data: ArrayBuffer): void;
    addGlobalXpubs(): void;
    addRecipient(address: string, amountSats: bigint): void;
    addRecipients(recipients: Array<Recipient>): void;
    addUnspendable(outpoint: OutPoint): void;
    /**
     * Must-spend a wallet UTXO. Ignored by `replace_by_fee`, which spends the
     * inputs of the replaced transactions instead.
     */
    addUtxo(outpoint: OutPoint): void;
    addUtxos(outpoints: Array<OutPoint>): void;
    /**
     * Enable BIP-326 anti-fee-sniping using `tip_height` as the current height.
     */
    antiFeeSnipingHeight(tipHeight: number): void;
    /**
     * Treat these transactions as canonical (winning any conflicts) while
     * building this PSBT.
     */
    assumeCanonical(txids: Array<string>): void;
    /**
     * Send change to this address instead of the wallet's next unused change
     * address. Required for a sweep (`SelectionStrategy::All` with no recipients).
     */
    changeAddress(address: string): void;
    /**
     * Restrict coin selection by keychain (change vs. external outputs).
     */
    changePolicy(policy: ChangeSpendPolicy): void;
    coinSelection(strategy: SelectionStrategy): void;
    /**
     * Exclude UTXOs with fewer than `min_confirms` confirmations from coin selection.
     */
    excludeBelowConfirmations(minConfirms: number): void;
    /**
     * Exclude unconfirmed UTXOs from coin selection.
     */
    excludeUnconfirmed(): void;
    /**
     * nSequence for wallet inputs with no override and no CSV requirement.
     */
    fallbackSequence(nsequence: number): void;
    /**
     * Target fee rate in sat/vB. Defaults to 1 sat/vB.
     */
    feeRate(satPerVbyte: number): void;
    /**
     * Minimum transaction nLockTime (consensus value: a height below
     * 500,000,000, otherwise a UNIX timestamp). Raised by any `after()` the
     * chosen spending path requires.
     */
    locktime(locktime: number): void;
    /**
     * Only spend the UTXOs added with `add_utxo(s)`.
     */
    manuallySelectedOnly(): void;
    /**
     * Height used to evaluate coinbase maturity during coin selection.
     * Defaults to the wallet tip.
     */
    maturityHeight(height: number): void;
    onlyWitnessUtxo(): void;
    ordering(ordering: TxOrdering): void;
    removeUtxo(outpoint: OutPoint): void;
    /**
     * nSequence for a UTXO added with `add_utxo(s)`. Takes precedence over
     * `fallback_sequence`.
     */
    sequenceOverride(outpoint: OutPoint, nsequence: number): void;
    /**
     * Exclude UTXOs from coin selection.
     */
    unspendable(outpoints: Array<OutPoint>): void;
    /**
     * Transaction version. With version 3 (TRUC), coin selection only spends
     * unconfirmed UTXOs from v3 parents, and vice versa (BIP-431 rule 2).
     * Manually added UTXOs bypass this check.
     */
    version(version: number): void;
}
/**
 * @deprecated Use `PsbtParamsLike` instead.
 */
export type PsbtParamsInterface = PsbtParamsLike;
/**
 * **Experimental.** Parameters for [`crate::Wallet::create_psbt`] and
 * [`crate::Wallet::replace_by_fee`], backed by bdk_wallet's unstable
 * `bdk-tx` API. Unlike [`crate::TxBuilder`], spending paths are chosen with
 * [`PsbtParams::add_assets`] and the result comes with a [`Finalizer`].
 */
export declare class PsbtParams extends UniffiAbstractObject implements PsbtParamsLike {
    readonly [uniffiTypeNameSymbol] = "PsbtParams";
    readonly [destructorGuardSymbol]: UniffiGcObject;
    readonly [pointerLiteralSymbol]: UniffiHandle;
    constructor();
    /**
     * Add spending assets (signing keys and usable timelocks). Without
     * assets every wallet key is assumed able to sign. If only timelocks are
     * given, the wallet's keys are used. Only the last `after`/`older` set
     * across calls is kept.
     */
    addAssets(assets: SpendAssets): void;
    /**
     * Add an OP_RETURN output carrying `data`.
     */
    addData(data: ArrayBuffer): void;
    addGlobalXpubs(): void;
    addRecipient(address: string, amountSats: bigint): void;
    addRecipients(recipients: Array<Recipient>): void;
    addUnspendable(outpoint: OutPoint): void;
    /**
     * Must-spend a wallet UTXO. Ignored by `replace_by_fee`, which spends the
     * inputs of the replaced transactions instead.
     */
    addUtxo(outpoint: OutPoint): void;
    addUtxos(outpoints: Array<OutPoint>): void;
    /**
     * Enable BIP-326 anti-fee-sniping using `tip_height` as the current height.
     */
    antiFeeSnipingHeight(tipHeight: number): void;
    /**
     * Treat these transactions as canonical (winning any conflicts) while
     * building this PSBT.
     */
    assumeCanonical(txids: Array<string>): void;
    /**
     * Send change to this address instead of the wallet's next unused change
     * address. Required for a sweep (`SelectionStrategy::All` with no recipients).
     */
    changeAddress(address: string): void;
    /**
     * Restrict coin selection by keychain (change vs. external outputs).
     */
    changePolicy(policy: ChangeSpendPolicy): void;
    coinSelection(strategy: SelectionStrategy): void;
    /**
     * Exclude UTXOs with fewer than `min_confirms` confirmations from coin selection.
     */
    excludeBelowConfirmations(minConfirms: number): void;
    /**
     * Exclude unconfirmed UTXOs from coin selection.
     */
    excludeUnconfirmed(): void;
    /**
     * nSequence for wallet inputs with no override and no CSV requirement.
     */
    fallbackSequence(nsequence: number): void;
    /**
     * Target fee rate in sat/vB. Defaults to 1 sat/vB.
     */
    feeRate(satPerVbyte: number): void;
    /**
     * Minimum transaction nLockTime (consensus value: a height below
     * 500,000,000, otherwise a UNIX timestamp). Raised by any `after()` the
     * chosen spending path requires.
     */
    locktime(locktime: number): void;
    /**
     * Only spend the UTXOs added with `add_utxo(s)`.
     */
    manuallySelectedOnly(): void;
    /**
     * Height used to evaluate coinbase maturity during coin selection.
     * Defaults to the wallet tip.
     */
    maturityHeight(height: number): void;
    onlyWitnessUtxo(): void;
    ordering(ordering: TxOrdering): void;
    removeUtxo(outpoint: OutPoint): void;
    /**
     * nSequence for a UTXO added with `add_utxo(s)`. Takes precedence over
     * `fallback_sequence`.
     */
    sequenceOverride(outpoint: OutPoint, nsequence: number): void;
    /**
     * Exclude UTXOs from coin selection.
     */
    unspendable(outpoints: Array<OutPoint>): void;
    /**
     * Transaction version. With version 3 (TRUC), coin selection only spends
     * unconfirmed UTXOs from v3 parents, and vice versa (BIP-431 rule 2).
     * Manually added UTXOs bypass this check.
     */
    version(version: number): void;
    uniffiDestroy(): void;
    static instanceOf(obj_: any): obj_ is PsbtParams;
}
/**
 * A reusable Bitcoin Core JSON-RPC connection.
 *
 * Unlike Electrum/Esplora (which query a third-party indexer), this talks to a
 * full node the user runs themselves and downloads *whole blocks*: the node
 * never learns which scripts belong to the wallet, so it offers the strongest
 * privacy of any backend — at the cost of bandwidth. Create once, then drive
 * sync via [`Wallet::sync_with_rpc`] and broadcast via
 * [`Wallet::broadcast_with_rpc`].
 */
export interface RpcClientLike {
    /**
     * The node's current chain-tip height. Blocks the calling thread on a
     * single RPC round-trip (fast against a local node).
     */
    getBlockHeight(): number;
}
/**
 * @deprecated Use `RpcClientLike` instead.
 */
export type RpcClientInterface = RpcClientLike;
/**
 * A reusable Bitcoin Core JSON-RPC connection.
 *
 * Unlike Electrum/Esplora (which query a third-party indexer), this talks to a
 * full node the user runs themselves and downloads *whole blocks*: the node
 * never learns which scripts belong to the wallet, so it offers the strongest
 * privacy of any backend — at the cost of bandwidth. Create once, then drive
 * sync via [`Wallet::sync_with_rpc`] and broadcast via
 * [`Wallet::broadcast_with_rpc`].
 */
export declare class RpcClient extends UniffiAbstractObject implements RpcClientLike {
    readonly [uniffiTypeNameSymbol] = "RpcClient";
    readonly [destructorGuardSymbol]: UniffiGcObject;
    readonly [pointerLiteralSymbol]: UniffiHandle;
    /**
     * Connect to a Bitcoin Core node.
     *
     * - `url`: e.g. `"http://127.0.0.1:8332"` (mainnet) or `":18443"` for regtest.
     * - Auth precedence: if `username` + `password` are both set, use them;
     * else if `cookie_file` is set, read the node's `.cookie`; else no auth.
     *
     * The TS wrapper exposes this as a tagged `auth` union for a nicer API.
     */
    constructor(url: string, username: string | undefined, password: string | undefined, cookieFile: string | undefined);
    /**
     * The node's current chain-tip height. Blocks the calling thread on a
     * single RPC round-trip (fast against a local node).
     */
    getBlockHeight(): number;
    uniffiDestroy(): void;
    static instanceOf(obj_: any): obj_ is RpcClient;
}
/**
 * Callback invoked while syncing a wallet against a Bitcoin Core node over RPC.
 *
 * Unlike Electrum/Esplora — which reveal an open-ended set of scripts and have
 * no fixed total — an RPC sync walks blocks from a start height to the node's
 * chain tip, so progress has a *real* denominator: `current_height` vs
 * `tip_height`, giving a meaningful 0..1 completion fraction.
 *
 * Calls are throttled (≈1000 over a full chain scan, regardless of range) so a
 * from-genesis rescan doesn't fire hundreds of thousands of FFI hops, and a
 * final call always lands exactly at the tip. `inspect` runs on a background
 * thread and must return quickly — it must not block.
 */
export interface RpcSyncProgressInspector {
    /**
     * `current_height`: height of the block just applied.
     * `tip_height`: the node's chain tip at the start of this sync.
     */
    inspect(currentHeight: number, tipHeight: number): void;
}
/**
 * Callback invoked while syncing a wallet against a Bitcoin Core node over RPC.
 *
 * Unlike Electrum/Esplora — which reveal an open-ended set of scripts and have
 * no fixed total — an RPC sync walks blocks from a start height to the node's
 * chain tip, so progress has a *real* denominator: `current_height` vs
 * `tip_height`, giving a meaningful 0..1 completion fraction.
 *
 * Calls are throttled (≈1000 over a full chain scan, regardless of range) so a
 * from-genesis rescan doesn't fire hundreds of thousands of FFI hops, and a
 * final call always lands exactly at the tip. `inspect` runs on a background
 * thread and must return quickly — it must not block.
 */
export declare class RpcSyncProgressInspectorImpl extends UniffiAbstractObject implements RpcSyncProgressInspector {
    readonly [uniffiTypeNameSymbol] = "RpcSyncProgressInspectorImpl";
    readonly [destructorGuardSymbol]: UniffiGcObject;
    readonly [pointerLiteralSymbol]: UniffiHandle;
    private constructor();
    /**
     * `current_height`: height of the block just applied.
     * `tip_height`: the node's chain tip at the start of this sync.
     */
    inspect(currentHeight: number, tipHeight: number): void;
    uniffiDestroy(): void;
    static instanceOf(obj_: any): obj_ is RpcSyncProgressInspectorImpl;
}
/**
 * Callback invoked on each item visited while syncing a wallet against a
 * chain source (Electrum/Esplora). Implemented on the JS side and passed to
 * the `sync_with_*` methods to drive a progress indicator.
 *
 * Sync is bounded: `total` is the number of items (script pubkeys, txids and
 * outpoints) in the request, so `consumed as f64 / total as f64` is a usable
 * completion fraction. `inspect` is called from a background thread and should
 * return quickly — it must not block.
 */
export interface SyncProgressInspector {
    /**
     * `consumed`: items processed so far. `total`: items in the whole request.
     */
    inspect(consumed: bigint, total: bigint): void;
}
/**
 * Callback invoked on each item visited while syncing a wallet against a
 * chain source (Electrum/Esplora). Implemented on the JS side and passed to
 * the `sync_with_*` methods to drive a progress indicator.
 *
 * Sync is bounded: `total` is the number of items (script pubkeys, txids and
 * outpoints) in the request, so `consumed as f64 / total as f64` is a usable
 * completion fraction. `inspect` is called from a background thread and should
 * return quickly — it must not block.
 */
export declare class SyncProgressInspectorImpl extends UniffiAbstractObject implements SyncProgressInspector {
    readonly [uniffiTypeNameSymbol] = "SyncProgressInspectorImpl";
    readonly [destructorGuardSymbol]: UniffiGcObject;
    readonly [pointerLiteralSymbol]: UniffiHandle;
    private constructor();
    /**
     * `consumed`: items processed so far. `total`: items in the whole request.
     */
    inspect(consumed: bigint, total: bigint): void;
    uniffiDestroy(): void;
    static instanceOf(obj_: any): obj_ is SyncProgressInspectorImpl;
}
export interface WalletLike {
    broadcastWithElectrum(client: ElectrumClientLike, psbt: PsbtLike, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<string>;
    broadcastWithEsplora(client: EsploraClientLike, psbt: PsbtLike, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<string>;
    broadcastWithKyoto(client: KyotoClientLike, psbt: PsbtLike, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<string>;
    broadcastWithRpc(client: RpcClientLike, psbt: PsbtLike, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<string>;
    buildFeeBump(txid: string, newFeeRate: number): PsbtLike;
    calculateFee(txHex: string): bigint;
    calculateFeeRate(txHex: string): number;
    checkpoints(): Array<BlockId>;
    /**
     * **Experimental.** Create a PSBT with bdk_wallet's unstable bdk-tx API.
     * Sign the PSBT, then finalize it with the returned `finalizer`.
     * Persists the wallet afterwards (a change address may be revealed).
     */
    createPsbt(params: PsbtParamsLike, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<CreatePsbtResult>;
    derivationIndex(keychain: KeychainKind): number | undefined;
    derivationOfSpk(scriptHex: string): DerivationInfo | undefined;
    descriptorChecksum(keychain: KeychainKind): string;
    drain(address: string, feeRate: number, client: EsploraClientLike, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<string>;
    drainWithElectrum(address: string, feeRate: number, client: ElectrumClientLike, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<string>;
    finalizePsbt(psbt: PsbtLike): boolean;
    fullScanWithElectrum(client: ElectrumClientLike, stopGap: bigint, inspector: FullScanProgressInspector | undefined, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<void>;
    fullScanWithEsplora(client: EsploraClientLike, stopGap: bigint, inspector: FullScanProgressInspector | undefined, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<void>;
    getBalance(): Balance;
    getTx(txid: string): string | undefined;
    getUtxo(outpoint: OutPoint): LocalOutput | undefined;
    insertTxout(outpoint: OutPoint, txout: TxOut): void;
    isMine(scriptHex: string): boolean;
    keychains(): Array<KeychainInfo>;
    latestCheckpoint(): BlockId | undefined;
    listOutput(): Array<LocalOutput>;
    listUnspent(): Array<LocalOutput>;
    listUnusedAddresses(keychain: KeychainKind): Array<AddressInfo>;
    markUsed(keychain: KeychainKind, index: number): boolean;
    network(): Network;
    nextDerivationIndex(keychain: KeychainKind): number;
    nextUnusedAddress(keychain: KeychainKind): AddressInfo;
    peekAddress(keychain: KeychainKind, index: number): AddressInfo;
    persist(): boolean;
    policies(keychain: KeychainKind): string | undefined;
    /**
     * Timelock requirements of a spending path, for `TxBuilder.set_condition`.
     * `path_map_json` maps policy item ids to the chosen child indexes, e.g.
     * `{"abcd1234": [1]}`. Returns an empty condition for descriptors without
     * a policy.
     */
    policyCondition(pathMapJson: string, keychain: KeychainKind): Condition;
    publicDescriptor(keychain: KeychainKind): string;
    /**
     * **Experimental.** Replace one or more unconfirmed wallet transactions
     * (RBF) with bdk_wallet's unstable bdk-tx API. The replacement spends the
     * inputs of the originals, so `PsbtParams.add_utxo(s)` is ignored; add
     * recipients again (they are not copied from the originals).
     * Persists the wallet afterwards.
     */
    replaceByFee(params: PsbtParamsLike, txids: Array<string>, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<CreatePsbtResult>;
    revealAddressesTo(keychain: KeychainKind, index: number): Array<AddressInfo>;
    revealNextAddress(keychain: KeychainKind): AddressInfo;
    /**
     * The revealed scripts of `keychain`, in index order, with whether a
     * transaction has used each one. Lets the caller pick which scripts a
     * partial sync should check.
     */
    revealedScripts(keychain: KeychainKind): Array<RevealedScript>;
    send(address: string, amountSats: bigint, feeRate: number, client: EsploraClientLike, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<string>;
    sendWithElectrum(address: string, amountSats: bigint, feeRate: number, client: ElectrumClientLike, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<string>;
    sentAndReceived(txHex: string): SentAndReceived;
    sign(psbt: PsbtLike): boolean;
    /**
     * Sign with private keys from the given descriptors instead of keys held
     * by the wallet (the non-deprecated signing path in bdk_wallet 3.2).
     * Pass the wallet's private descriptor(s), or any descriptor containing
     * keys that should sign. Multipath (`<0;1>`) private descriptors are not
     * supported by miniscript; pass one descriptor per path instead.
     * Returns whether the PSBT was finalized.
     */
    signWithDescriptors(psbt: PsbtLike, descriptors: Array<string>): boolean;
    /**
     * Spending policy of the keychain's descriptor as JSON (`null` for a
     * plain single-key descriptor). Use the policy item `id`s to build a
     * path map for `policy_condition`. Ids may differ from the deprecated
     * `policies()` output when the wallet holds private keys, so don't mix
     * them with `TxBuilder.policy_path`.
     */
    spendingPolicy(keychain: KeychainKind): string | undefined;
    /**
     * Sync only the given scripts, outpoints and txids against Electrum.
     * Scripts are named by keychain position and must already be revealed.
     * Use [`Wallet::sync_with_electrum`] to check every revealed script.
     *
     * Only the chosen scripts are checked for transactions that left the
     * mempool: a txid given on its own is updated if the server knows it,
     * and left as is if not. To notice a dropped or replaced unconfirmed
     * transaction, include a script it pays to or spends from. After a
     * reorg, confirmed transactions of other scripts may show as unconfirmed
     * or go missing until a full sync.
     */
    syncScriptsWithElectrum(client: ElectrumClientLike, request: SyncScriptsRequest, inspector: SyncProgressInspector | undefined, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<void>;
    /**
     * Sync only the given scripts, outpoints and txids against Esplora.
     * Scripts are named by keychain position and must already be revealed.
     * Use [`Wallet::sync_with_esplora`] to check every revealed script.
     *
     * Only the chosen scripts are checked for transactions that left the
     * mempool: a txid given on its own is updated if the server knows it,
     * and left as is if not. To notice a dropped or replaced unconfirmed
     * transaction, include a script it pays to or spends from. After a
     * reorg, confirmed transactions of other scripts may show as unconfirmed
     * or go missing until a full sync.
     */
    syncScriptsWithEsplora(client: EsploraClientLike, request: SyncScriptsRequest, inspector: SyncProgressInspector | undefined, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<void>;
    syncWithElectrum(client: ElectrumClientLike, stopGap: bigint, inspector: SyncProgressInspector | undefined, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<void>;
    syncWithEsplora(client: EsploraClientLike, stopGap: bigint, inspector: SyncProgressInspector | undefined, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<void>;
    /**
     * Drive a single sync against the Kyoto light client. Awaits until the node
     * reports it has caught up to the chain tip, applies the resulting update,
     * and persists. The scan strategy (incremental vs recovery) is fixed when the
     * `KyotoClient` is built. Safe to call repeatedly while the node is running.
     */
    syncWithKyoto(client: KyotoClientLike, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<void>;
    /**
     * Sync by downloading full blocks from a Bitcoin Core node.
     *
     * Walks blocks from `start_height` up to the node's chain tip, applying each
     * to the wallet. `start_height` only matters on a wallet with no history yet
     * (use the wallet's birthday height); once the wallet has a checkpoint, the
     * emitter resumes from there and `start_height` is effectively a floor.
     *
     * If `fetch_mempool` is true, unconfirmed mempool transactions are applied
     * after the chain is caught up, and txs that dropped out of the mempool are
     * marked evicted.
     *
     * Takes `Arc<Self>` (not `&self`) because the block-apply loop runs inside a
     * blocking task that owns the wallet across many RPC round-trips, rather than
     * collecting every block into memory first.
     */
    syncWithRpc(client: RpcClientLike, startHeight: number, fetchMempool: boolean, inspector: RpcSyncProgressInspector | undefined, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<void>;
    transactions(): Array<TxDetails>;
    /**
     * Finalize the PSBT and report the outcome of every input (finalized,
     * already final, foreign input, or unsatisfied with the reason).
     */
    tryFinalizePsbt(psbt: PsbtLike): FinalizePsbtOutcome;
    txDetails(txid: string): TxDetails | undefined;
    unmarkUsed(keychain: KeychainKind, index: number): boolean;
}
/**
 * @deprecated Use `WalletLike` instead.
 */
export type WalletInterface = WalletLike;
export declare class Wallet extends UniffiAbstractObject implements WalletLike {
    readonly [uniffiTypeNameSymbol] = "Wallet";
    readonly [destructorGuardSymbol]: UniffiGcObject;
    readonly [pointerLiteralSymbol]: UniffiHandle;
    /**
     * Create or load a persisted wallet (sync — for async use create_wallet()).
     */
    constructor(descriptor: string, changeDescriptor: string | undefined, network: Network, dbPath: string);
    static newFromMultipath(descriptor: string, network: Network, dbPath: string): WalletLike;
    broadcastWithElectrum(client: ElectrumClientLike, psbt: PsbtLike, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<string>;
    broadcastWithEsplora(client: EsploraClientLike, psbt: PsbtLike, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<string>;
    broadcastWithKyoto(client: KyotoClientLike, psbt: PsbtLike, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<string>;
    broadcastWithRpc(client: RpcClientLike, psbt: PsbtLike, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<string>;
    buildFeeBump(txid: string, newFeeRate: number): PsbtLike;
    calculateFee(txHex: string): bigint;
    calculateFeeRate(txHex: string): number;
    checkpoints(): Array<BlockId>;
    /**
     * **Experimental.** Create a PSBT with bdk_wallet's unstable bdk-tx API.
     * Sign the PSBT, then finalize it with the returned `finalizer`.
     * Persists the wallet afterwards (a change address may be revealed).
     */
    createPsbt(params: PsbtParamsLike, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<CreatePsbtResult>;
    derivationIndex(keychain: KeychainKind): number | undefined;
    derivationOfSpk(scriptHex: string): DerivationInfo | undefined;
    descriptorChecksum(keychain: KeychainKind): string;
    drain(address: string, feeRate: number, client: EsploraClientLike, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<string>;
    drainWithElectrum(address: string, feeRate: number, client: ElectrumClientLike, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<string>;
    finalizePsbt(psbt: PsbtLike): boolean;
    fullScanWithElectrum(client: ElectrumClientLike, stopGap: bigint, inspector: FullScanProgressInspector | undefined, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<void>;
    fullScanWithEsplora(client: EsploraClientLike, stopGap: bigint, inspector: FullScanProgressInspector | undefined, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<void>;
    getBalance(): Balance;
    getTx(txid: string): string | undefined;
    getUtxo(outpoint: OutPoint): LocalOutput | undefined;
    insertTxout(outpoint: OutPoint, txout: TxOut): void;
    isMine(scriptHex: string): boolean;
    keychains(): Array<KeychainInfo>;
    latestCheckpoint(): BlockId | undefined;
    listOutput(): Array<LocalOutput>;
    listUnspent(): Array<LocalOutput>;
    listUnusedAddresses(keychain: KeychainKind): Array<AddressInfo>;
    markUsed(keychain: KeychainKind, index: number): boolean;
    network(): Network;
    nextDerivationIndex(keychain: KeychainKind): number;
    nextUnusedAddress(keychain: KeychainKind): AddressInfo;
    peekAddress(keychain: KeychainKind, index: number): AddressInfo;
    persist(): boolean;
    policies(keychain: KeychainKind): string | undefined;
    /**
     * Timelock requirements of a spending path, for `TxBuilder.set_condition`.
     * `path_map_json` maps policy item ids to the chosen child indexes, e.g.
     * `{"abcd1234": [1]}`. Returns an empty condition for descriptors without
     * a policy.
     */
    policyCondition(pathMapJson: string, keychain: KeychainKind): Condition;
    publicDescriptor(keychain: KeychainKind): string;
    /**
     * **Experimental.** Replace one or more unconfirmed wallet transactions
     * (RBF) with bdk_wallet's unstable bdk-tx API. The replacement spends the
     * inputs of the originals, so `PsbtParams.add_utxo(s)` is ignored; add
     * recipients again (they are not copied from the originals).
     * Persists the wallet afterwards.
     */
    replaceByFee(params: PsbtParamsLike, txids: Array<string>, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<CreatePsbtResult>;
    revealAddressesTo(keychain: KeychainKind, index: number): Array<AddressInfo>;
    revealNextAddress(keychain: KeychainKind): AddressInfo;
    /**
     * The revealed scripts of `keychain`, in index order, with whether a
     * transaction has used each one. Lets the caller pick which scripts a
     * partial sync should check.
     */
    revealedScripts(keychain: KeychainKind): Array<RevealedScript>;
    send(address: string, amountSats: bigint, feeRate: number, client: EsploraClientLike, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<string>;
    sendWithElectrum(address: string, amountSats: bigint, feeRate: number, client: ElectrumClientLike, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<string>;
    sentAndReceived(txHex: string): SentAndReceived;
    sign(psbt: PsbtLike): boolean;
    /**
     * Sign with private keys from the given descriptors instead of keys held
     * by the wallet (the non-deprecated signing path in bdk_wallet 3.2).
     * Pass the wallet's private descriptor(s), or any descriptor containing
     * keys that should sign. Multipath (`<0;1>`) private descriptors are not
     * supported by miniscript; pass one descriptor per path instead.
     * Returns whether the PSBT was finalized.
     */
    signWithDescriptors(psbt: PsbtLike, descriptors: Array<string>): boolean;
    /**
     * Spending policy of the keychain's descriptor as JSON (`null` for a
     * plain single-key descriptor). Use the policy item `id`s to build a
     * path map for `policy_condition`. Ids may differ from the deprecated
     * `policies()` output when the wallet holds private keys, so don't mix
     * them with `TxBuilder.policy_path`.
     */
    spendingPolicy(keychain: KeychainKind): string | undefined;
    /**
     * Sync only the given scripts, outpoints and txids against Electrum.
     * Scripts are named by keychain position and must already be revealed.
     * Use [`Wallet::sync_with_electrum`] to check every revealed script.
     *
     * Only the chosen scripts are checked for transactions that left the
     * mempool: a txid given on its own is updated if the server knows it,
     * and left as is if not. To notice a dropped or replaced unconfirmed
     * transaction, include a script it pays to or spends from. After a
     * reorg, confirmed transactions of other scripts may show as unconfirmed
     * or go missing until a full sync.
     */
    syncScriptsWithElectrum(client: ElectrumClientLike, request: SyncScriptsRequest, inspector: SyncProgressInspector | undefined, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<void>;
    /**
     * Sync only the given scripts, outpoints and txids against Esplora.
     * Scripts are named by keychain position and must already be revealed.
     * Use [`Wallet::sync_with_esplora`] to check every revealed script.
     *
     * Only the chosen scripts are checked for transactions that left the
     * mempool: a txid given on its own is updated if the server knows it,
     * and left as is if not. To notice a dropped or replaced unconfirmed
     * transaction, include a script it pays to or spends from. After a
     * reorg, confirmed transactions of other scripts may show as unconfirmed
     * or go missing until a full sync.
     */
    syncScriptsWithEsplora(client: EsploraClientLike, request: SyncScriptsRequest, inspector: SyncProgressInspector | undefined, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<void>;
    syncWithElectrum(client: ElectrumClientLike, stopGap: bigint, inspector: SyncProgressInspector | undefined, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<void>;
    syncWithEsplora(client: EsploraClientLike, stopGap: bigint, inspector: SyncProgressInspector | undefined, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<void>;
    /**
     * Drive a single sync against the Kyoto light client. Awaits until the node
     * reports it has caught up to the chain tip, applies the resulting update,
     * and persists. The scan strategy (incremental vs recovery) is fixed when the
     * `KyotoClient` is built. Safe to call repeatedly while the node is running.
     */
    syncWithKyoto(client: KyotoClientLike, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<void>;
    /**
     * Sync by downloading full blocks from a Bitcoin Core node.
     *
     * Walks blocks from `start_height` up to the node's chain tip, applying each
     * to the wallet. `start_height` only matters on a wallet with no history yet
     * (use the wallet's birthday height); once the wallet has a checkpoint, the
     * emitter resumes from there and `start_height` is effectively a floor.
     *
     * If `fetch_mempool` is true, unconfirmed mempool transactions are applied
     * after the chain is caught up, and txs that dropped out of the mempool are
     * marked evicted.
     *
     * Takes `Arc<Self>` (not `&self`) because the block-apply loop runs inside a
     * blocking task that owns the wallet across many RPC round-trips, rather than
     * collecting every block into memory first.
     */
    syncWithRpc(client: RpcClientLike, startHeight: number, fetchMempool: boolean, inspector: RpcSyncProgressInspector | undefined, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<void>;
    transactions(): Array<TxDetails>;
    /**
     * Finalize the PSBT and report the outcome of every input (finalized,
     * already final, foreign input, or unsatisfied with the reason).
     */
    tryFinalizePsbt(psbt: PsbtLike): FinalizePsbtOutcome;
    txDetails(txid: string): TxDetails | undefined;
    unmarkUsed(keychain: KeychainKind, index: number): boolean;
    uniffiDestroy(): void;
    static instanceOf(obj_: any): obj_ is Wallet;
}
export interface TxBuilderLike {
    addData(data: ArrayBuffer): void;
    addGlobalXpubs(): void;
    addRecipient(address: string, amountSats: bigint): void;
    addUnspendable(outpoint: OutPoint): void;
    addUtxo(outpoint: OutPoint): void;
    addUtxos(outpoints: Array<OutPoint>): void;
    allowDust(allow: boolean): void;
    changePolicy(policy: ChangeSpendPolicy): void;
    currentHeight(height: number): void;
    doNotSpendChange(): void;
    drainTo(address: string): void;
    drainWallet(): void;
    enableRbf(): void;
    enableRbfWithSequence(nsequence: number): void;
    excludeBelowConfirmations(minConfirms: number): void;
    excludeUnconfirmed(): void;
    feeAbsolute(feeSats: bigint): void;
    feeRate(satPerVbyte: number): void;
    /**
     * Build the transaction into a PSBT using the wallet.
     * Runs on a background thread to avoid blocking the JS thread.
     */
    finish(wallet: WalletLike, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<PsbtLike>;
    manuallySelectedOnly(): void;
    nlocktime(lockHeight: number): void;
    onlySpendChange(): void;
    onlyWitnessUtxo(): void;
    ordering(ordering: TxOrdering): void;
    policyPath(pathMapJson: string, keychain: KeychainKind): void;
    /**
     * Apply the timelocks of a spending path (nLockTime / nSequence) without a
     * policy path. Get one from `Wallet::policy_condition`, or build it
     * directly. Takes precedence over `policy_path` when both are set.
     */
    setCondition(condition: Condition): void;
    setExactSequence(nsequence: number): void;
    setRecipients(recipients: Array<Recipient>): void;
    sighash(sighashType: number): void;
    txVersion(version: number): void;
    unspendable(outpoints: Array<OutPoint>): void;
}
/**
 * @deprecated Use `TxBuilderLike` instead.
 */
export type TxBuilderInterface = TxBuilderLike;
export declare class TxBuilder extends UniffiAbstractObject implements TxBuilderLike {
    readonly [uniffiTypeNameSymbol] = "TxBuilder";
    readonly [destructorGuardSymbol]: UniffiGcObject;
    readonly [pointerLiteralSymbol]: UniffiHandle;
    constructor();
    addData(data: ArrayBuffer): void;
    addGlobalXpubs(): void;
    addRecipient(address: string, amountSats: bigint): void;
    addUnspendable(outpoint: OutPoint): void;
    addUtxo(outpoint: OutPoint): void;
    addUtxos(outpoints: Array<OutPoint>): void;
    allowDust(allow: boolean): void;
    changePolicy(policy: ChangeSpendPolicy): void;
    currentHeight(height: number): void;
    doNotSpendChange(): void;
    drainTo(address: string): void;
    drainWallet(): void;
    enableRbf(): void;
    enableRbfWithSequence(nsequence: number): void;
    excludeBelowConfirmations(minConfirms: number): void;
    excludeUnconfirmed(): void;
    feeAbsolute(feeSats: bigint): void;
    feeRate(satPerVbyte: number): void;
    /**
     * Build the transaction into a PSBT using the wallet.
     * Runs on a background thread to avoid blocking the JS thread.
     */
    finish(wallet: WalletLike, asyncOpts_?: {
        signal: AbortSignal;
    }): Promise<PsbtLike>;
    manuallySelectedOnly(): void;
    nlocktime(lockHeight: number): void;
    onlySpendChange(): void;
    onlyWitnessUtxo(): void;
    ordering(ordering: TxOrdering): void;
    policyPath(pathMapJson: string, keychain: KeychainKind): void;
    /**
     * Apply the timelocks of a spending path (nLockTime / nSequence) without a
     * policy path. Get one from `Wallet::policy_condition`, or build it
     * directly. Takes precedence over `policy_path` when both are set.
     */
    setCondition(condition: Condition): void;
    setExactSequence(nsequence: number): void;
    setRecipients(recipients: Array<Recipient>): void;
    sighash(sighashType: number): void;
    txVersion(version: number): void;
    unspendable(outpoints: Array<OutPoint>): void;
    uniffiDestroy(): void;
    static instanceOf(obj_: any): obj_ is TxBuilder;
}
/**
 * This should be called before anything else.
 *
 * It is likely that this is being done for you by the library's `index.ts`.
 *
 * It checks versions of uniffi between when the Rust scaffolding was generated
 * and when the bindings were generated.
 *
 * It also initializes the machinery to enable Rust to talk back to Javascript.
 */
declare function uniffiEnsureInitialized(): void;
declare const _default: Readonly<{
    initialize: typeof uniffiEnsureInitialized;
    converters: {
        FfiConverterTypeAddressInfo: {
            readFromCursor(c: UniffiCursor): AddressInfo;
            writeIntoCursor(value: AddressInfo, c: UniffiCursor): void;
            allocationSize(value: AddressInfo): number;
            lift(value: UniffiByteArray): AddressInfo;
            lower(value: AddressInfo, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeBalance: {
            readFromCursor(c: UniffiCursor): Balance;
            writeIntoCursor(value: Balance, c: UniffiCursor): void;
            allocationSize(value: Balance): number;
            lift(value: UniffiByteArray): Balance;
            lower(value: Balance, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeBdkError: {
            readFromCursor(c: UniffiCursor): BdkError;
            writeIntoCursor(value: BdkError, c: UniffiCursor): void;
            allocationSize(value: BdkError): number;
            lift(value: UniffiByteArray): BdkError;
            lower(value: BdkError, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeBlockId: {
            readFromCursor(c: UniffiCursor): BlockId;
            writeIntoCursor(value: BlockId, c: UniffiCursor): void;
            allocationSize(value: BlockId): number;
            lift(value: UniffiByteArray): BlockId;
            lower(value: BlockId, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeChangeSpendPolicy: {
            readFromCursor(c: UniffiCursor): ChangeSpendPolicy;
            writeIntoCursor(value: ChangeSpendPolicy, c: UniffiCursor): void;
            allocationSize(value: ChangeSpendPolicy): number;
            lift(value: UniffiByteArray): ChangeSpendPolicy;
            lower(value: ChangeSpendPolicy, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeCondition: {
            readFromCursor(c: UniffiCursor): Condition;
            writeIntoCursor(value: Condition, c: UniffiCursor): void;
            allocationSize(value: Condition): number;
            lift(value: UniffiByteArray): Condition;
            lower(value: Condition, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeConfirmationBlockTime: {
            readFromCursor(c: UniffiCursor): ConfirmationBlockTime;
            writeIntoCursor(value: ConfirmationBlockTime, c: UniffiCursor): void;
            allocationSize(value: ConfirmationBlockTime): number;
            lift(value: UniffiByteArray): ConfirmationBlockTime;
            lower(value: ConfirmationBlockTime, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeCreatePsbtResult: {
            readFromCursor(c: UniffiCursor): CreatePsbtResult;
            writeIntoCursor(value: CreatePsbtResult, c: UniffiCursor): void;
            allocationSize(value: CreatePsbtResult): number;
            lift(value: UniffiByteArray): CreatePsbtResult;
            lower(value: CreatePsbtResult, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeDerivationInfo: {
            readFromCursor(c: UniffiCursor): DerivationInfo;
            writeIntoCursor(value: DerivationInfo, c: UniffiCursor): void;
            allocationSize(value: DerivationInfo): number;
            lift(value: UniffiByteArray): DerivationInfo;
            lower(value: DerivationInfo, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeDescriptorTemplate: {
            readFromCursor(c: UniffiCursor): DescriptorTemplate;
            writeIntoCursor(value: DescriptorTemplate, c: UniffiCursor): void;
            allocationSize(value: DescriptorTemplate): number;
            lift(value: UniffiByteArray): DescriptorTemplate;
            lower(value: DescriptorTemplate, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeElectrumClient: FfiConverterObject<ElectrumClientLike>;
        FfiConverterTypeElectrumClientOptions: {
            readFromCursor(c: UniffiCursor): ElectrumClientOptions;
            writeIntoCursor(value: ElectrumClientOptions, c: UniffiCursor): void;
            allocationSize(value: ElectrumClientOptions): number;
            lift(value: UniffiByteArray): ElectrumClientOptions;
            lower(value: ElectrumClientOptions, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeEsploraClient: FfiConverterObject<EsploraClientLike>;
        FfiConverterTypeEsploraClientOptions: {
            readFromCursor(c: UniffiCursor): EsploraClientOptions;
            writeIntoCursor(value: EsploraClientOptions, c: UniffiCursor): void;
            allocationSize(value: EsploraClientOptions): number;
            lift(value: UniffiByteArray): EsploraClientOptions;
            lower(value: EsploraClientOptions, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeFinalizeInputOutcome: {
            readFromCursor(c: UniffiCursor): FinalizeInputOutcome;
            writeIntoCursor(value: FinalizeInputOutcome, c: UniffiCursor): void;
            allocationSize(value: FinalizeInputOutcome): number;
            lift(value: UniffiByteArray): FinalizeInputOutcome;
            lower(value: FinalizeInputOutcome, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeFinalizeInputResult: {
            readFromCursor(c: UniffiCursor): FinalizeInputResult;
            writeIntoCursor(value: FinalizeInputResult, c: UniffiCursor): void;
            allocationSize(value: FinalizeInputResult): number;
            lift(value: UniffiByteArray): FinalizeInputResult;
            lower(value: FinalizeInputResult, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeFinalizePsbtOutcome: {
            readFromCursor(c: UniffiCursor): FinalizePsbtOutcome;
            writeIntoCursor(value: FinalizePsbtOutcome, c: UniffiCursor): void;
            allocationSize(value: FinalizePsbtOutcome): number;
            lift(value: UniffiByteArray): FinalizePsbtOutcome;
            lower(value: FinalizePsbtOutcome, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeFinalizer: FfiConverterObject<FinalizerLike>;
        FfiConverterTypeFullScanProgressInspector: FfiConverterObjectWithCallbacks<FullScanProgressInspector>;
        FfiConverterTypeKeychainInfo: {
            readFromCursor(c: UniffiCursor): KeychainInfo;
            writeIntoCursor(value: KeychainInfo, c: UniffiCursor): void;
            allocationSize(value: KeychainInfo): number;
            lift(value: UniffiByteArray): KeychainInfo;
            lower(value: KeychainInfo, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeKeychainKind: {
            readFromCursor(c: UniffiCursor): KeychainKind;
            writeIntoCursor(value: KeychainKind, c: UniffiCursor): void;
            allocationSize(value: KeychainKind): number;
            lift(value: UniffiByteArray): KeychainKind;
            lower(value: KeychainKind, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeKyotoClient: FfiConverterObject<KyotoClientLike>;
        FfiConverterTypeKyotoNodeEventHandler: FfiConverterObjectWithCallbacks<KyotoNodeEventHandler>;
        FfiConverterTypeKyotoRecoveryStart: {
            readFromCursor(c: UniffiCursor): KyotoRecoveryStart;
            writeIntoCursor(value: KyotoRecoveryStart, c: UniffiCursor): void;
            allocationSize(value: KyotoRecoveryStart): number;
            lift(value: UniffiByteArray): KyotoRecoveryStart;
            lower(value: KyotoRecoveryStart, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeKyotoScanType: {
            readFromCursor(c: UniffiCursor): KyotoScanType;
            writeIntoCursor(value: KyotoScanType, c: UniffiCursor): void;
            allocationSize(value: KyotoScanType): number;
            lift(value: UniffiByteArray): KyotoScanType;
            lower(value: KyotoScanType, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeLanguage: {
            readFromCursor(c: UniffiCursor): Language;
            writeIntoCursor(value: Language, c: UniffiCursor): void;
            allocationSize(value: Language): number;
            lift(value: UniffiByteArray): Language;
            lower(value: Language, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeLocalOutput: {
            readFromCursor(c: UniffiCursor): LocalOutput;
            writeIntoCursor(value: LocalOutput, c: UniffiCursor): void;
            allocationSize(value: LocalOutput): number;
            lift(value: UniffiByteArray): LocalOutput;
            lower(value: LocalOutput, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeMnemonic: FfiConverterObject<MnemonicLike>;
        FfiConverterTypeNetwork: {
            readFromCursor(c: UniffiCursor): Network;
            writeIntoCursor(value: Network, c: UniffiCursor): void;
            allocationSize(value: Network): number;
            lift(value: UniffiByteArray): Network;
            lower(value: Network, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeOutPoint: {
            readFromCursor(c: UniffiCursor): OutPoint;
            writeIntoCursor(value: OutPoint, c: UniffiCursor): void;
            allocationSize(value: OutPoint): number;
            lift(value: UniffiByteArray): OutPoint;
            lower(value: OutPoint, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypePsbt: FfiConverterObject<PsbtLike>;
        FfiConverterTypePsbtParams: FfiConverterObject<PsbtParamsLike>;
        FfiConverterTypeRecipient: {
            readFromCursor(c: UniffiCursor): Recipient;
            writeIntoCursor(value: Recipient, c: UniffiCursor): void;
            allocationSize(value: Recipient): number;
            lift(value: UniffiByteArray): Recipient;
            lower(value: Recipient, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeRevealedScript: {
            readFromCursor(c: UniffiCursor): RevealedScript;
            writeIntoCursor(value: RevealedScript, c: UniffiCursor): void;
            allocationSize(value: RevealedScript): number;
            lift(value: UniffiByteArray): RevealedScript;
            lower(value: RevealedScript, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeRpcClient: FfiConverterObject<RpcClientLike>;
        FfiConverterTypeRpcSyncProgressInspector: FfiConverterObjectWithCallbacks<RpcSyncProgressInspector>;
        FfiConverterTypeScriptPosition: {
            readFromCursor(c: UniffiCursor): ScriptPosition;
            writeIntoCursor(value: ScriptPosition, c: UniffiCursor): void;
            allocationSize(value: ScriptPosition): number;
            lift(value: UniffiByteArray): ScriptPosition;
            lower(value: ScriptPosition, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeSelectionStrategy: {
            readFromCursor(c: UniffiCursor): SelectionStrategy;
            writeIntoCursor(value: SelectionStrategy, c: UniffiCursor): void;
            allocationSize(value: SelectionStrategy): number;
            lift(value: UniffiByteArray): SelectionStrategy;
            lower(value: SelectionStrategy, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeSentAndReceived: {
            readFromCursor(c: UniffiCursor): SentAndReceived;
            writeIntoCursor(value: SentAndReceived, c: UniffiCursor): void;
            allocationSize(value: SentAndReceived): number;
            lift(value: UniffiByteArray): SentAndReceived;
            lower(value: SentAndReceived, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeSingleKeyDescriptorTemplate: {
            readFromCursor(c: UniffiCursor): SingleKeyDescriptorTemplate;
            writeIntoCursor(value: SingleKeyDescriptorTemplate, c: UniffiCursor): void;
            allocationSize(value: SingleKeyDescriptorTemplate): number;
            lift(value: UniffiByteArray): SingleKeyDescriptorTemplate;
            lower(value: SingleKeyDescriptorTemplate, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeSpendAssets: {
            readFromCursor(c: UniffiCursor): SpendAssets;
            writeIntoCursor(value: SpendAssets, c: UniffiCursor): void;
            allocationSize(value: SpendAssets): number;
            lift(value: UniffiByteArray): SpendAssets;
            lower(value: SpendAssets, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeSyncProgressInspector: FfiConverterObjectWithCallbacks<SyncProgressInspector>;
        FfiConverterTypeSyncScriptsRequest: {
            readFromCursor(c: UniffiCursor): SyncScriptsRequest;
            writeIntoCursor(value: SyncScriptsRequest, c: UniffiCursor): void;
            allocationSize(value: SyncScriptsRequest): number;
            lift(value: UniffiByteArray): SyncScriptsRequest;
            lower(value: SyncScriptsRequest, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeTxBuilder: FfiConverterObject<TxBuilderLike>;
        FfiConverterTypeTxDetails: {
            readFromCursor(c: UniffiCursor): TxDetails;
            writeIntoCursor(value: TxDetails, c: UniffiCursor): void;
            allocationSize(value: TxDetails): number;
            lift(value: UniffiByteArray): TxDetails;
            lower(value: TxDetails, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeTxInput: {
            readFromCursor(c: UniffiCursor): TxInput;
            writeIntoCursor(value: TxInput, c: UniffiCursor): void;
            allocationSize(value: TxInput): number;
            lift(value: UniffiByteArray): TxInput;
            lower(value: TxInput, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeTxOrdering: {
            readFromCursor(c: UniffiCursor): TxOrdering;
            writeIntoCursor(value: TxOrdering, c: UniffiCursor): void;
            allocationSize(value: TxOrdering): number;
            lift(value: UniffiByteArray): TxOrdering;
            lower(value: TxOrdering, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeTxOut: {
            readFromCursor(c: UniffiCursor): TxOut;
            writeIntoCursor(value: TxOut, c: UniffiCursor): void;
            allocationSize(value: TxOut): number;
            lift(value: UniffiByteArray): TxOut;
            lower(value: TxOut, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeTxOutput: {
            readFromCursor(c: UniffiCursor): TxOutput;
            writeIntoCursor(value: TxOutput, c: UniffiCursor): void;
            allocationSize(value: TxOutput): number;
            lift(value: UniffiByteArray): TxOutput;
            lower(value: TxOutput, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
        FfiConverterTypeWallet: FfiConverterObject<WalletLike>;
        FfiConverterTypeWordCount: {
            readFromCursor(c: UniffiCursor): WordCount;
            writeIntoCursor(value: WordCount, c: UniffiCursor): void;
            allocationSize(value: WordCount): number;
            lift(value: UniffiByteArray): WordCount;
            lower(value: WordCount, alloc: import("@ubjs/core").RustBufferAllocator): UniffiByteArray;
        };
    };
}>;
export default _default;
//# sourceMappingURL=bdk_ffi.d.ts.map