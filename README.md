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
import { flatMap, map, tryCatch } from "resulta";

const parsed = tryCatch(() => JSON.parse("{\"count\":2}"), (cause) => ({ kind: "invalid-json" as const, cause }));
const count = flatMap(parsed, (value) =>
  typeof value === "object" && value !== null && "count" in value
    ? map({ ok: true, value: value.count }, Number)
    : { ok: false, error: { kind: "invalid-shape" as const } },
);
```

The mapper receives `unknown`; the library never invents an application error type.

## Asynchronous work

```ts
import { tryCatchAsync } from "resulta";

const response = await tryCatchAsync(
  () => fetch("https://example.com/data.json"),
  (cause) => ({ kind: "network" as const, cause }),
);
```

`fromPromise` wraps an existing promise. `tryCatchAsync` also catches a synchronous throw while creating one. Both require an explicit error mapper.

## Result versus Option

Use `Result<T, E>` when absence or failure needs an explanation. Use `Option<T>` when only presence matters. `fromNullable`, `optionToResult`, and `resultToOption` bridge nullable data and both types.

## API reference

| Area | Public API |
| --- | --- |
| Result types | `Result`, `Ok`, `Err` |
| Result construction/guards | `ok`, `err`, `isOk`, `isErr` |
| Result operations | `map`, `mapErr`, `flatMap`, `combine`, `validate`, `unwrapOrElse` |
| Exception boundaries | `tryCatch`, `tryCatchAsync`, `fromPromise` |
| Option types | `Option`, `Some`, `None` |
| Option construction/guards | `some`, `none`, `fromNullable`, `isSome`, `isNone` |
| Option operations | `mapOption`, `flatMapOption`, `unwrapOptionOrElse` |
| Conversions | `optionToResult`, `resultToOption` |

Every function is documented in its generated declaration. Operations accepting callbacks let callback exceptions propagate unless explicitly described as an exception boundary.

See [the v1 migration guide](MIGRATION.md), [changelog](CHANGELOG.md), and [contribution guide](CONTRIBUTING.md).

## License

MIT. See [LICENSE](LICENSE).
