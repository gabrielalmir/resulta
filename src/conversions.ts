import { none, some, type Option } from "./option.js";
import { err, ok, type Result } from "./result.js";

/** Converts an option to a result, lazily creating an error for `None`. Rust: `Option::ok_or_else`. */
export const optionToResult = <T, E>(option: Option<T>, onNone: () => E): Result<T, E> =>
  option.some ? ok(option.value) : err(onNone());

/** Converts a result to an option and discards its error. Rust: `Result::ok`. */
export const resultToOption = <T, E>(result: Result<T, E>): Option<T> =>
  result.ok ? some(result.value) : none();

/** Converts a result to an option of its error and discards its value. Rust: `Result::err`. */
export const errToOption = <T, E>(result: Result<T, E>): Option<E> =>
  result.ok ? none() : some(result.error);

/** Moves an optional value out of a result. Rust: `Result::transpose`. */
export const transpose = <T, E>(result: Result<Option<T>, E>): Option<Result<T, E>> => {
  if (!result.ok) return some(result);
  return result.value.some ? some(ok(result.value.value)) : none();
};

/** Moves a fallible value out of an option. Rust: `Option::transpose`. */
export const transposeOption = <T, E>(option: Option<Result<T, E>>): Result<Option<T>, E> => {
  if (!option.some) return ok(option);
  return option.value.ok ? ok(some(option.value.value)) : option.value;
};
