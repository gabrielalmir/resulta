import { err, ok, type Result } from "./result.js";

/**
 * Maps a promise rejection to a typed error.
 *
 * @example
 * await fromPromise(fetch(url), (cause) => ({ kind: "network", cause }));
 */
export const fromPromise = async <T, E>(
  promise: PromiseLike<T>,
  mapError: (cause: unknown) => E,
): Promise<Result<T, E>> => {
  try {
    return ok(await promise);
  } catch (cause) {
    return err(mapError(cause));
  }
};

/**
 * Runs asynchronous code and explicitly maps a rejection or thrown value.
 *
 * Unlike {@link fromPromise}, a synchronous throw inside `operation` is captured too.
 *
 * @example
 * await tryCatchAsync(() => readFile(path, "utf8"), (cause) => `unreadable: ${String(cause)}`);
 */
export const tryCatchAsync = <T, E>(
  operation: () => PromiseLike<T>,
  mapError: (cause: unknown) => E,
): Promise<Result<T, E>> => {
  try {
    return fromPromise(Promise.resolve(operation()), mapError);
  } catch (cause) {
    return Promise.resolve(err(mapError(cause)));
  }
};

/**
 * Maps the success value of a pending result, awaiting the mapper when it is asynchronous.
 *
 * Rejections raised by `mapper` are not captured; wrap it in {@link tryCatchAsync} to type them.
 */
export const mapAsync = async <T, U, E>(
  result: PromiseLike<Result<T, E>>,
  mapper: (value: T) => U | PromiseLike<U>,
): Promise<Result<U, E>> => {
  const awaited = await result;
  return awaited.ok ? ok(await mapper(awaited.value)) : awaited;
};

/**
 * Chains a pending result while preserving both possible error types.
 *
 * Rejections raised by `mapper` are not captured; wrap it in {@link tryCatchAsync} to type them.
 *
 * @example
 * await flatMapAsync(fromPromise(loadUser(id), toUserError), (user) => loadOrders(user.id));
 */
export const flatMapAsync = async <T, U, E, F>(
  result: PromiseLike<Result<T, E>>,
  mapper: (value: T) => Result<U, F> | PromiseLike<Result<U, F>>,
): Promise<Result<U, E | F>> => {
  const awaited = await result;
  return awaited.ok ? mapper(awaited.value) : awaited;
};
