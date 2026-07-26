import { err, flatMap, flatMapAsync, isOk, match, none, ok, type Option, type Result } from "../src/index.js";

declare const result: Result<number, "initial">;
if (isOk(result)) result.value satisfies number;
const composed = flatMap(result, (): Result<never, number> => err(404));
composed satisfies Result<never, "initial" | number>;

declare const pending: Promise<Result<number, "initial">>;
const chained = flatMapAsync(pending, (): Result<string, 404> => err(404));
chained satisfies Promise<Result<string, "initial" | 404>>;

match(result, { ok: String, err: (error) => error }) satisfies string;

const immutable = ok(1);
// @ts-expect-error Public variants are readonly.
immutable.value = 2;
const empty: Option<string> = none();
// @ts-expect-error None has no value.
empty.value;
