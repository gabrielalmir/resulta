# Resulta

Resulta is a small, dependency-free TypeScript library for representing expected failures as immutable `Result` and optional values as `Option`. It ships tree-shakeable ESM, CommonJS, declarations, and source maps.

## Installation

```sh
npm install resulta
```

Node.js 18 or newer is supported. Modern bundlers and TypeScript 5.0+ are recommended.

## Start here

```ts
import { err, ok, type Result } from "resulta";

function divide(left: number, right: number): Result<number, "division-by-zero"> {
  return right === 0 ? err("division-by-zero") : ok(left / right);
}

const result = divide(6, 2);
if (result.ok) console.log(result.value); // narrowed to Ok<number>
else console.error(result.error); // narrowed to Err<"division-by-zero">
```

## Composition and explicit errors

`map` transforms success, `mapErr` transforms failure, and `flatMap` chains operations while composing their error types. Callback exceptions propagate: use `tryCatch` when thrown code is intentional.

```ts
import { err, flatMap, map, ok, tryCatch } from "resulta";

const parsed = tryCatch(() => JSON.parse("{\"count\":2}") as unknown, (cause) => ({ kind: "invalid-json" as const, cause }));
const count = flatMap(parsed, (value) =>
  typeof value === "object" && value !== null && "count" in value
    ? map(ok(value.count), Number)
    : err({ kind: "invalid-shape" as const }),
);
```

The mapper receives `unknown`; the library never invents an application error type.

### Custom exception classes as errors

`Result` can carry class instances, so applications can keep their existing exception hierarchy while making expected failures explicit. Return the exception in `err` instead of throwing it, then narrow the error with `instanceof`.

```ts
import { err, match, ok, type Result } from "resulta";

class UserLookupError extends Error {}

class UserNotFoundError extends UserLookupError {
  constructor(readonly userId: string) {
    super(`User ${userId} was not found`);
    this.name = "UserNotFoundError";
  }
}

class UserRepositoryError extends UserLookupError {
  constructor(readonly cause: unknown) {
    super("The user repository is unavailable", { cause });
    this.name = "UserRepositoryError";
  }
}

type User = Readonly<{ id: string; name: string }>;

function findUser(id: string): Result<User, UserNotFoundError | UserRepositoryError> {
  if (id === "missing") return err(new UserNotFoundError(id));

  return ok({ id, name: "Ada" });
}

const message = match(findUser("missing"), {
  ok: (user) => `Welcome, ${user.name}`,
  err: (error) =>
    error instanceof UserNotFoundError ? `Unknown user: ${error.userId}` : error.message,
});
```

Use `tryCatch` or `tryCatchAsync` when calling code that really throws, and map its `unknown` cause to the appropriate custom exception class. A `Result` preserves the instance, including custom fields, `cause`, stack information, and `instanceof` behavior.

## Recovering and consuming

`orElse` turns a failure into another attempt, and `match` consumes both variants exhaustively so no case is forgotten.

```ts
import { match, orElse } from "resulta";

const settings = orElse(readUserConfig(), () => readDefaultConfig());
const message = match(settings, {
  ok: (value) => `using ${value.source}`,
  err: (error) => `unusable configuration: ${error.kind}`,
});
```

There is deliberately no `unwrap` or `expect`: the library never throws on its own, so every extractor (`unwrapOrElse`, `unwrapOptionOrElse`, `match`) requires you to handle the failing branch. Exceptions can only reach you from your own callbacks.

## Asynchronous work

```ts
import { tryCatchAsync } from "resulta";

const response = await tryCatchAsync(
  () => fetch("https://example.com/data.json"),
  (cause) => ({ kind: "network" as const, cause }),
);
```

`fromPromise` wraps an existing promise. `tryCatchAsync` also catches a synchronous throw while creating one. Both require an explicit error mapper.

`mapAsync` and `flatMapAsync` accept a pending result, so a pipeline needs a single `await` at the end instead of one per step. They are not exception boundaries: keep the throwing call inside `tryCatchAsync`.

```ts
import { flatMapAsync, fromPromise } from "resulta";

const orders = await flatMapAsync(
  fromPromise(loadUser(id), (cause) => ({ kind: "user" as const, cause })),
  (user) => fromPromise(loadOrders(user.id), (cause) => ({ kind: "orders" as const, cause })),
);
```

## Result versus Option

Use `Result<T, E>` when absence or failure needs an explanation. Use `Option<T>` when only presence matters. `fromNullable`, `optionToResult`, and `resultToOption` bridge nullable data and both types.

## API reference

The API mirrors Rust's `Result` and `Option` where TypeScript allows it. Names that would collide between the two types carry an `-Option` suffix.

### `Result<T, E>`

| Area | Public API | Rust |
| --- | --- | --- |
| Types | `Result`, `Ok`, `Err` | `Result`, `Ok`, `Err` |
| Construction | `ok`, `err` | `Ok`, `Err` |
| Inspection | `isOk`, `isErr`, `isOkAnd`, `isErrAnd`, `inspect`, `inspectErr` | `is_ok`, `is_err`, `is_ok_and`, `is_err_and`, `inspect`, `inspect_err` |
| Transformation | `map`, `mapErr`, `mapOr`, `flatMap`, `and`, `flatten` | `map`, `map_err`, `map_or`, `and_then`, `and`, `flatten` |
| Recovery | `orElse`, `or`, `unwrapOrElse`, `unwrapOr` | `or_else`, `or`, `unwrap_or_else`, `unwrap_or` |
| Consumption | `match`, `resultToArray` | `map_or_else`, `iter` |
| Collections | `combine` | `collect::<Result<Vec<_>, _>>()` |
| Validation | `validate` | — |

### `Option<T>`

| Area | Public API | Rust |
| --- | --- | --- |
| Types | `Option`, `Some`, `None` | `Option`, `Some`, `None` |
| Construction | `some`, `none`, `fromNullable` | `Some`, `None`, — |
| Inspection | `isSome`, `isNone`, `isSomeAnd`, `isNoneOr`, `inspectOption` | `is_some`, `is_none`, `is_some_and`, `is_none_or`, `inspect` |
| Transformation | `mapOption`, `mapOrOption`, `flatMapOption`, `filterOption`, `andOption`, `flattenOption` | `map`, `map_or`, `and_then`, `filter`, `and`, `flatten` |
| Recovery | `orElseOption`, `orOption`, `xorOption`, `unwrapOptionOrElse`, `unwrapOptionOr` | `or_else`, `or`, `xor`, `unwrap_or_else`, `unwrap_or` |
| Pairing | `zipOption`, `unzipOption` | `zip`, `unzip` |
| Consumption | `matchOption`, `optionToArray` | `map_or_else`, `iter` |
| Collections | `combineOption` | `collect::<Option<Vec<_>>>()` |

### Conversions and async

| Area | Public API | Rust |
| --- | --- | --- |
| Between the two types | `optionToResult`, `resultToOption`, `errToOption`, `transpose`, `transposeOption` | `ok_or_else`, `ok`, `err`, `transpose`, `transpose` |
| Exception boundaries | `tryCatch`, `tryCatchAsync`, `fromPromise` | — |
| Pending results | `mapAsync`, `flatMapAsync` | — |

Where Rust offers an eager and a lazy form, so does `resulta`: `unwrapOr`/`unwrapOrElse`, `or`/`orElse`, `mapOr` with `match` as the lazy counterpart. Prefer the lazy form when the fallback is expensive; the eager argument is always evaluated.

There is no `unwrap`, `expect`, or `unwrap_or_default`. See [the Rust parity table](docs/rust-parity.md) for the complete mapping, including what is deliberately omitted and what TypeScript cannot express.

Every function is documented in its generated declaration. Operations accepting callbacks let callback exceptions propagate unless explicitly described as an exception boundary.

See [the v1 migration guide](MIGRATION.md), [changelog](CHANGELOG.md), and [contribution guide](CONTRIBUTING.md).

## License

MIT. See [LICENSE](LICENSE).
