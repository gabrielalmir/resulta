import {
  combine,
  err,
  flatMapAsync,
  fromNullable,
  fromPromise,
  match,
  matchOption,
  ok,
  orElse,
  tryCatchAsync,
  unwrapOrElse,
  validate,
  type Result,
} from "../src/index.js";

type LoadError = { readonly kind: "load-failed"; readonly cause: unknown };

// Exception boundary: an explicit mapper turns a caught `unknown` into a typed error.
const load = (): Promise<Result<string, LoadError>> =>
  tryCatchAsync(async () => "data loaded", (cause) => ({ kind: "load-failed", cause }));

// Exhaustive consumption: both branches return the same type, so no case is forgotten.
console.log(match(await load(), { ok: (value) => value, err: (error) => `failed: ${error.kind}` }));

// Chaining across an await without unwrapping in between.
const chained = await flatMapAsync(fromPromise(Promise.resolve(2), String), (value) =>
  validate(value, (candidate) => candidate > 1, () => "too-small"),
);
console.log(unwrapOrElse(chained, (error) => -error.length));

// Combining: the first error wins, and `orElse` recovers it into a usable result.
const combined = combine([ok(1), ok(2), err("third failed"), ok(4)]);
console.log(unwrapOrElse(orElse(combined, () => ok<readonly number[]>([])), () => []));

// Option: only presence matters, so no error type is invented.
console.log(matchOption(fromNullable(process.env["HOME"]), { some: (home) => home, none: () => "unknown home" }));
