import {
  combine,
  err,
  filterOption,
  flatMapAsync,
  fromNullable,
  fromPromise,
  map,
  mapOption,
  mapOrOption,
  match,
  matchOption,
  ok,
  orElse,
  transposeOption,
  tryCatchAsync,
  unwrapOrElse,
  validate,
  zipOption,
  type Option,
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

// Rust-shaped Option combinators: filter, zip, and transpose between the two types.
const port = filterOption(mapOption(fromNullable(process.env["PORT"]), Number), (value) => Number.isInteger(value));
console.log(matchOption(zipOption(port, fromNullable(process.env["HOST"])), {
  some: ([boundPort, host]) => `${host}:${boundPort}`,
  none: () => "no complete address configured",
}));

// `transposeOption` moves the failure out of the option so it can be handled once.
const parsed: Option<Result<number, string>> = mapOption(fromNullable(process.env["RETRIES"]), (raw) =>
  validate(Number(raw), Number.isInteger, () => `not an integer: ${raw}`),
);
const retries = map(transposeOption(parsed), (value) => mapOrOption(value, "default retries", String));
console.log(unwrapOrElse(retries, (error) => `bad retries (${error})`));
