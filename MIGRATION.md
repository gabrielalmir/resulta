# Migrating from v1 to v2

Version 2 favors immutable discriminated unions and explicit mapping of `unknown` failures.

| v1 export | v2 export | Compatibility | Reason and migration | Mechanical? |
| --- | --- | --- | --- | --- |
| `Ok`, `Err`, `Result`, `ok`, `err` | Same | Source-compatible except readonly mutation | Safe immutable values; remove mutations | Usually |
| `Some`, `None`, `Option`, `some`, `none` | Same names; discriminator `some` | Breaking shape | Replace `.isSome` with `.some` | Yes |
| `tryCatchAsync(fn)` | `tryCatchAsync(fn, mapError)` | Breaking | Explicitly map caught `unknown` | Add mapper |
| `map`, `mapErr` | Same | Compatible | Callback exceptions still propagate | No change |
| `validate(value, predicate, error)` | `validate(value, predicate, () => error)` | Breaking | Error construction is lazy, like `optionToResult` | Wrap argument |
| `flatMap` | Same | Improved typing | Errors are now `E | F` | No change |
| `combine(Result[])` | Same | Return array is readonly | Stop mutating combined values | Usually |
| `optionToResult(option, error)` | `optionToResult(option, () => error)` | Breaking | Error construction is lazy | Wrap argument |
| `resultToOption`, `mapOption` | Same | Shape change only | Update Option discriminator | Yes |
| `unwrapOption(option, value)` | `unwrapOptionOrElse(option, () => value)` | Renamed | Consistent lazy fallback semantics | Yes |
| `fromPromise` | Same | Compatible | Mapper remains required | No change |

Before:

```ts
const result = await tryCatchAsync(load);
const converted = optionToResult(option, "missing");
const checked = validate(input, isValid, "invalid");
if (option.isSome) console.log(option.value);
```

After:

```ts
const result = await tryCatchAsync(load, (cause) => ({ kind: "load-failed", cause }));
const converted = optionToResult(option, () => "missing");
const checked = validate(input, isValid, () => "invalid");
if (option.some) console.log(option.value);
```
