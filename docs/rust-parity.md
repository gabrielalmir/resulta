# Rust parity

How `resulta` maps onto Rust's `core::result::Result` and `core::option::Option`, method by method.

Status values:

- **covered** — an equivalent export exists.
- **by design** — possible in TypeScript, deliberately not provided. The reason is binding; see [ARCHITECTURE.md](../ARCHITECTURE.md).
- **not expressible** — the language cannot express it.
- **n/a** — exists only to manage ownership or borrowing, which TypeScript does not have.

## `Result<T, E>`

| Rust | `resulta` | Status |
| --- | --- | --- |
| `Ok(value)` | `ok` | covered |
| `Err(error)` | `err` | covered |
| `is_ok` | `isOk` | covered |
| `is_err` | `isErr` | covered |
| `is_ok_and` | `isOkAnd` | covered |
| `is_err_and` | `isErrAnd` | covered |
| `ok` | `resultToOption` | covered |
| `err` | `errToOption` | covered |
| `map` | `map` | covered |
| `map_err` | `mapErr` | covered |
| `map_or` | `mapOr` | covered |
| `map_or_else` | `match` | covered |
| `inspect` | `inspect` | covered |
| `inspect_err` | `inspectErr` | covered |
| `and` | `and` | covered |
| `and_then` | `flatMap` | covered |
| `or` | `or` | covered |
| `or_else` | `orElse` | covered |
| `unwrap_or` | `unwrapOr` | covered |
| `unwrap_or_else` | `unwrapOrElse` | covered |
| `flatten` | `flatten` | covered |
| `transpose` | `transpose` | covered |
| `iter` | `resultToArray` | covered |
| `collect::<Result<Vec<_>, _>>()` | `combine` | covered |
| `unwrap`, `expect`, `unwrap_err`, `expect_err` | — | by design |
| `unwrap_or_default` | — | not expressible (no `Default` trait) |
| `#[must_use]` on a discarded `Result` | — | not expressible (needs a lint rule) |
| `as_ref`, `as_mut`, `as_deref`, `as_deref_mut`, `copied`, `cloned`, `iter_mut`, `unwrap_unchecked`, `unwrap_err_unchecked` | — | n/a |

## `Option<T>`

| Rust | `resulta` | Status |
| --- | --- | --- |
| `Some(value)` | `some` | covered |
| `None` | `none` | covered |
| `is_some` | `isSome` | covered |
| `is_none` | `isNone` | covered |
| `is_some_and` | `isSomeAnd` | covered |
| `is_none_or` | `isNoneOr` | covered |
| `map` | `mapOption` | covered |
| `map_or` | `mapOrOption` | covered |
| `map_or_else` | `matchOption` | covered |
| `inspect` | `inspectOption` | covered |
| `filter` | `filterOption` | covered |
| `and` | `andOption` | covered |
| `and_then` | `flatMapOption` | covered |
| `or` | `orOption` | covered |
| `or_else` | `orElseOption` | covered |
| `xor` | `xorOption` | covered |
| `zip` | `zipOption` | covered |
| `unzip` | `unzipOption` | covered |
| `flatten` | `flattenOption` | covered |
| `transpose` | `transposeOption` | covered |
| `ok_or_else` | `optionToResult` | covered |
| `unwrap_or` | `unwrapOptionOr` | covered |
| `unwrap_or_else` | `unwrapOptionOrElse` | covered |
| `iter` | `optionToArray` | covered |
| `collect::<Option<Vec<_>>>()` | `combineOption` | covered |
| — | `fromNullable` | extension (no Rust analogue) |
| `ok_or` | — | by design (lazy `optionToResult` only) |
| `unwrap`, `expect` | — | by design |
| `unwrap_or_default` | — | not expressible (no `Default` trait) |
| `zip_with` | — | unstable in Rust |
| `take`, `take_if`, `replace`, `insert`, `get_or_insert`, `get_or_insert_with`, `as_ref`, `as_mut`, `as_deref`, `as_pin_ref`, `copied`, `cloned`, `iter_mut`, `unwrap_unchecked` | — | n/a |

## Beyond Rust

| `resulta` | Purpose |
| --- | --- |
| `tryCatch` | Turns a throwing synchronous call into a `Result` with an explicit `(unknown) => E` mapper. Rust has no exceptions to capture. |
| `tryCatchAsync`, `fromPromise` | The same boundary for promises; `tryCatchAsync` also captures a synchronous throw. |
| `mapAsync`, `flatMapAsync` | Chain a pending `Result` with a single `await` at the end. `std` has no async combinators. |
| `validate` | Builds a `Result` from a predicate. Closest Rust analogue is `Option::filter` plus `ok_or_else`. |
| `fromNullable` | Bridges `null`/`undefined` into `Option`. Rust has no null. |

## Syntax gaps that adding functions cannot close

These are permanent consequences of the language and of the free-function design, not a backlog:

1. **No method chaining.** `r.map(f).and_then(g)` reads left to right; `flatMap(map(r, f), g)` reads inside out. Closing this needs wrappers or a `pipe`, both rejected — see [ARCHITECTURE.md](../ARCHITECTURE.md).
2. **No `?` operator.** Rust's early return with automatic `From` conversion has no TypeScript equivalent. The only faithful emulation is generator-based do-notation, which adds a runtime and a new concept.
3. **No pattern guards or nested patterns.** `match` is exhaustive over the two variants, but `Ok(Some(x))` and `Ok(v) if v > 3` are out of reach; TypeScript narrowing covers `if let` well enough.
4. **No `#[must_use]`.** A discarded `Result` is silent. This is the one divergence that costs safety rather than ergonomics.
5. **No trait-driven behaviour.** `From`/`Into` for error conversion, `Default` for defaults, and `FromIterator` for collecting into any container all require explicit calls here: `mapErr`, an explicit fallback, and array-only `combine`.
