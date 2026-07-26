import type { Option } from "./option.js";
import type { Result } from "./result.js";

/**
 * Consumes a result exhaustively. Exceptions thrown by the handlers propagate.
 *
 * @example
 * match(parse(input), { ok: (value) => value.id, err: (cause) => `failed: ${cause}` });
 */
export const match = <T, E, U>(
  result: Result<T, E>,
  handlers: { readonly ok: (value: T) => U; readonly err: (error: E) => U },
): U => (result.ok ? handlers.ok(result.value) : handlers.err(result.error));

/**
 * Consumes an option exhaustively. Exceptions thrown by the handlers propagate.
 *
 * @example
 * matchOption(find(id), { some: (user) => user.name, none: () => "anonymous" });
 */
export const matchOption = <T, U>(
  option: Option<T>,
  handlers: { readonly some: (value: T) => U; readonly none: () => U },
): U => (option.some ? handlers.some(option.value) : handlers.none());
