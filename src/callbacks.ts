/**
 * Makes the optional callback arguments (the progress inspectors) work.
 *
 * `@ubjs/core` only accepts a plain JS object where a callback is a required
 * argument. For an optional one it throws "Cannot lower this object to a
 * pointer". https://github.com/jhugman/uniffi-bindgen-react-native/pull/537 fixes it,
 * so remove this file once we use a release that includes it.
 */

import { FfiConverterObjectWithCallbacks, FfiConverterUInt64 } from '@ubjs/core';

import bdk_ffi from './generated/bdk_ffi';

// Objects cross the FFI as a handle, so there is nothing to allocate.
const alloc = (size: number) => new Uint8Array(size);

function acceptWhenOptional<T>(converter: FfiConverterObjectWithCallbacks<T>) {
  converter.writeIntoCursor = (value, cursor) =>
    FfiConverterUInt64.writeIntoCursor(converter.lower(value, alloc), cursor);
}

for (const converter of Object.values<unknown>(bdk_ffi.converters)) {
  if (converter instanceof FfiConverterObjectWithCallbacks) {
    acceptWhenOptional(converter);
  }
}
