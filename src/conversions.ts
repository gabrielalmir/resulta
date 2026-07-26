import { none, some, type Option } from "./option.js";
import { err, ok, type Result } from "./result.js";

/** Converts an option to a result, lazily creating an error for `None`. */
export const optionToResult = <T, E>(option: Option<T>, onNone: () => E): Result<T, E> =>
  option.some ? ok(option.value) : err(onNone());

/** Converts a result to an option and discards its error. */
export const resultToOption = <T, E>(result: Result<T, E>): Option<T> =>
  result.ok ? some(result.value) : none();
