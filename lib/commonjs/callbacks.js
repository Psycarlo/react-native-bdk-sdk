"use strict";

var _core = require("@ubjs/core");
var _bdk_ffi = _interopRequireDefault(require("./generated/bdk_ffi.js"));
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
/**
 * Makes the optional callback arguments (the progress inspectors) work.
 *
 * `@ubjs/core` only accepts a plain JS object where a callback is a required
 * argument. For an optional one it throws "Cannot lower this object to a
 * pointer". https://github.com/jhugman/uniffi-bindgen-react-native/pull/537 fixes it,
 * so remove this file once we use a release that includes it.
 */

// Objects cross the FFI as a handle, so there is nothing to allocate.
const alloc = size => new Uint8Array(size);
function acceptWhenOptional(converter) {
  converter.writeIntoCursor = (value, cursor) => _core.FfiConverterUInt64.writeIntoCursor(converter.lower(value, alloc), cursor);
}
for (const converter of Object.values(_bdk_ffi.default.converters)) {
  if (converter instanceof _core.FfiConverterObjectWithCallbacks) {
    acceptWhenOptional(converter);
  }
}
//# sourceMappingURL=callbacks.js.map