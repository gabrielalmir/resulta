# Changelog

## Unreleased

- Reach ~85% parity with the significant surface of Rust's `Result` and `Option`, adding: `isOkAnd`, `isErrAnd`, `inspect`, `inspectErr`, `mapOr`, `and`, `or`, `unwrapOr`, `flatten`, `transpose`, `resultToArray`, `errToOption`; `isSomeAnd`, `isNoneOr`, `inspectOption`, `filterOption`, `mapOrOption`, `andOption`, `orOption`, `orElseOption`, `xorOption`, `zipOption`, `unzipOption`, `flattenOption`, `combineOption`, `unwrapOptionOr`, `optionToArray`, `transposeOption`.
- Document the mapping method by method in `docs/rust-parity.md`, including what is deliberately omitted (`unwrap`, `expect`, eager `ok_or`) and what TypeScript cannot express (`unwrap_or_default`, `#[must_use]`).
- Add `orElse` to recover an error into another result.
- Add `match` and `matchOption` for exhaustive consumption with named branches.
- Add `mapAsync` and `flatMapAsync` to chain a pending result without unwrapping between steps.
- **Breaking (since `2.0.0-rc.0`):** `validate` now takes `onInvalid: () => E` instead of an eager `error`, aligning every error argument in the library on lazy construction.
- Enforce 100% V8 coverage thresholds and run `tests/types.test-d.ts` in Vitest typecheck mode, replacing the name-matching coverage contract script.
- Compile and format `examples/` in CI; the example is now in English and imports the local source.
- Run CI on Node 18, 20, and 22; verify `package.json` and `jsr.json` versions match before publishing.

## 2.0.0-rc.0

- Redesign public values as readonly discriminated unions.
- Require explicit mapping for caught unknown values.
- Add Result and Option guards, synchronous exception capture, lazy fallbacks, and nullable conversion.
- Ship validated ESM and CommonJS artifacts with declarations and source maps.
- Separate pull-request CI from manually triggered registry publishing.

## 1.1.2

- Last v1 npm release baseline.
