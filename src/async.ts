import { err, ok, type Result } from "./result.js";

/** Maps a promise rejection to a typed error. */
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

/** Runs asynchronous code and explicitly maps a rejection or thrown value. */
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
