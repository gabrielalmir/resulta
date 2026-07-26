import {
  and, err, flatMap, flatMapAsync, flatten, isOk, match, none, ok, some, transpose, transposeOption,
  unzipOption, zipOption, type Option, type Result,
} from "../src/index.js";

declare const result: Result<number, "initial">;
if (isOk(result)) result.value satisfies number;
const composed = flatMap(result, (): Result<never, number> => err(404));
composed satisfies Result<never, "initial" | number>;

declare const pending: Promise<Result<number, "initial">>;
const chained = flatMapAsync(pending, (): Result<string, 404> => err(404));
chained satisfies Promise<Result<string, "initial" | 404>>;

and(result, ok("second")) satisfies Result<string, "initial">;
flatten(ok(err(404) as Result<string, 404>)) satisfies Result<string, 404>;

transpose(ok(some(1)) as Result<Option<number>, "initial">) satisfies Option<Result<number, "initial">>;
transposeOption(some(ok(1)) as Option<Result<number, "initial">>) satisfies Result<Option<number>, "initial">;

zipOption(some(1), some("a")) satisfies Option<readonly [number, string]>;
unzipOption(some([1, "a"] as const)) satisfies readonly [Option<number>, Option<string>];

match(result, { ok: String, err: (error) => error }) satisfies string;

const immutable = ok(1);
// @ts-expect-error Public variants are readonly.
immutable.value = 2;
const empty: Option<string> = none();
// @ts-expect-error None has no value.
empty.value;
