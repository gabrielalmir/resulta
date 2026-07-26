/** A successful result. */
export type Ok<T> = Readonly<{ ok: true; value: T }>;

/** A failed result. */
export type Err<E> = Readonly<{ ok: false; error: E }>;

/** The outcome of an operation that can fail. */
export type Result<T, E> = Ok<T> | Err<E>;

/** Creates a successful result. */
export const ok = <T>(value: T): Ok<T> => ({ ok: true, value });

/** Creates a failed result. */
export const err = <E>(error: E): Err<E> => ({ ok: false, error });

/** Narrows a result to {@link Ok}. */
export const isOk = <T, E>(result: Result<T, E>): result is Ok<T> => result.ok;

/** Narrows a result to {@link Err}. */
export const isErr = <T, E>(result: Result<T, E>): result is Err<E> => !result.ok;

/** Maps a success value. Exceptions thrown by `mapper` propagate. */
export const map = <T, U, E>(result: Result<T, E>, mapper: (value: T) => U): Result<U, E> =>
  result.ok ? ok(mapper(result.value)) : result;

/** Maps an error value. Exceptions thrown by `mapper` propagate. */
export const mapErr = <T, E, F>(result: Result<T, E>, mapper: (error: E) => F): Result<T, F> =>
  result.ok ? result : err(mapper(result.error));

/** Chains a result while preserving both possible error types. */
export const flatMap = <T, U, E, F>(
  result: Result<T, E>,
  mapper: (value: T) => Result<U, F>,
): Result<U, E | F> => (result.ok ? mapper(result.value) : result);

/**
 * Recovers from an error by producing another result. Exceptions thrown by `recover` propagate.
 *
 * @example
 * orElse(readCache(key), (cause) => readDisk(key, cause));
 */
export const orElse = <T, E, F>(
  result: Result<T, E>,
  recover: (error: E) => Result<T, F>,
): Result<T, F> => (result.ok ? result : recover(result.error));

/** Returns the success value or a lazily computed fallback. */
export const unwrapOrElse = <T, E>(result: Result<T, E>, fallback: (error: E) => T): T =>
  result.ok ? result.value : fallback(result.error);

/**
 * Combines results, returning the first error.
 *
 * @example
 * combine([ok(1), ok(2)]); // ok([1, 2])
 * combine([ok(1), err("a"), err("b")]); // err("a")
 */
export const combine = <T, E>(results: readonly Result<T, E>[]): Result<readonly T[], E> => {
  const values: T[] = [];
  for (const result of results) {
    if (!result.ok) return result;
    values.push(result.value);
  }
  return ok(values);
};

/**
 * Validates a value, lazily creating the error. Exceptions thrown by `predicate` propagate.
 *
 * @example
 * validate(input, (value) => value.length > 0, () => "empty");
 */
export const validate = <T, E>(
  value: T,
  predicate: (value: T) => boolean,
  onInvalid: () => E,
): Result<T, E> => (predicate(value) ? ok(value) : err(onInvalid()));

/**
 * Runs synchronous code and explicitly maps a caught `unknown` value.
 *
 * @example
 * tryCatch(() => JSON.parse(text) as unknown, (cause) => `invalid json: ${String(cause)}`);
 */
export const tryCatch = <T, E>(operation: () => T, mapError: (cause: unknown) => E): Result<T, E> => {
  try {
    return ok(operation());
  } catch (cause) {
    return err(mapError(cause));
  }
};
