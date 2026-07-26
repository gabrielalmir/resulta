/** An option containing a value. */
export type Some<T> = Readonly<{ some: true; value: T }>;

/** An option without a value. */
export type None = Readonly<{ some: false }>;

/** A value that may be absent. */
export type Option<T> = Some<T> | None;

/** Creates an option containing `value`, including falsy values. */
export const some = <T>(value: T): Some<T> => ({ some: true, value });

/** Creates an empty option. */
export const none = (): None => ({ some: false });

/** Creates an option from a nullable value. */
export const fromNullable = <T>(value: T | null | undefined): Option<T> =>
  value === null || value === undefined ? none() : some(value);

/** Narrows an option to {@link Some}. */
export const isSome = <T>(option: Option<T>): option is Some<T> => option.some;

/** Narrows an option to {@link None}. */
export const isNone = <T>(option: Option<T>): option is None => !option.some;

/** Reports whether an option is {@link Some} and its value satisfies `predicate`. Rust: `Option::is_some_and`. */
export const isSomeAnd = <T>(option: Option<T>, predicate: (value: T) => boolean): boolean =>
  option.some && predicate(option.value);

/** Reports whether an option is {@link None} or its value satisfies `predicate`. Rust: `Option::is_none_or`. */
export const isNoneOr = <T>(option: Option<T>, predicate: (value: T) => boolean): boolean =>
  !option.some || predicate(option.value);

/** Runs `effect` on a present value and returns the option unchanged. Rust: `Option::inspect`. */
export const inspectOption = <T>(option: Option<T>, effect: (value: T) => void): Option<T> => {
  if (option.some) effect(option.value);
  return option;
};

/** Maps a present value. Exceptions thrown by `mapper` propagate. */
export const mapOption = <T, U>(option: Option<T>, mapper: (value: T) => U): Option<U> =>
  option.some ? some(mapper(option.value)) : option;

/** Chains an option. Exceptions thrown by `mapper` propagate. */
export const flatMapOption = <T, U>(option: Option<T>, mapper: (value: T) => Option<U>): Option<U> =>
  option.some ? mapper(option.value) : option;

/** Keeps a present value only when it satisfies `predicate`. Rust: `Option::filter`. */
export const filterOption = <T>(option: Option<T>, predicate: (value: T) => boolean): Option<T> =>
  option.some && predicate(option.value) ? option : none();

/** Returns `other` when the option is {@link Some}. Rust: `Option::and`. */
export const andOption = <T, U>(option: Option<T>, other: Option<U>): Option<U> =>
  option.some ? other : option;

/** Returns `other` when the option is {@link None}. Eager counterpart of {@link orElseOption}. Rust: `Option::or`. */
export const orOption = <T>(option: Option<T>, other: Option<T>): Option<T> => (option.some ? option : other);

/** Recovers an empty option lazily. Exceptions thrown by `recover` propagate. Rust: `Option::or_else`. */
export const orElseOption = <T>(option: Option<T>, recover: () => Option<T>): Option<T> =>
  option.some ? option : recover();

/** Returns whichever option is {@link Some}, or {@link None} when both or neither are. Rust: `Option::xor`. */
export const xorOption = <T>(option: Option<T>, other: Option<T>): Option<T> => {
  if (option.some && other.some) return none();
  return option.some ? option : other;
};

/** Pairs two present values into a tuple. Rust: `Option::zip`. */
export const zipOption = <T, U>(option: Option<T>, other: Option<U>): Option<readonly [T, U]> =>
  option.some && other.some ? some([option.value, other.value] as const) : none();

/** Splits an option holding a pair into a pair of options. Rust: `Option::unzip`. */
export const unzipOption = <T, U>(option: Option<readonly [T, U]>): readonly [Option<T>, Option<U>] =>
  option.some ? [some(option.value[0]), some(option.value[1])] : [none(), none()];

/** Flattens a nested option. Rust: `Option::flatten`. */
export const flattenOption = <T>(option: Option<Option<T>>): Option<T> => (option.some ? option.value : option);

/** Combines options, returning {@link None} as soon as one is empty. Rust: `collect::<Option<Vec<_>>>()`. */
export const combineOption = <T>(options: readonly Option<T>[]): Option<readonly T[]> => {
  const values: T[] = [];
  for (const option of options) {
    if (!option.some) return option;
    values.push(option.value);
  }
  return some(values);
};

/** Returns the present value or an already computed fallback. Lazy counterpart: {@link unwrapOptionOrElse}. Rust: `Option::unwrap_or`. */
export const unwrapOptionOr = <T>(option: Option<T>, fallback: T): T => (option.some ? option.value : fallback);

/** Returns the present value or a lazily computed fallback. Rust: `Option::unwrap_or_else`. */
export const unwrapOptionOrElse = <T>(option: Option<T>, fallback: () => T): T =>
  option.some ? option.value : fallback();

/**
 * Maps a present value, falling back to an already computed value. Rust: `Option::map_or`.
 *
 * Use {@link matchOption} when the fallback is expensive.
 */
export const mapOrOption = <T, U>(option: Option<T>, fallback: U, mapper: (value: T) => U): U =>
  option.some ? mapper(option.value) : fallback;

/** Collects an option into an array of zero or one element. Rust: `Option::iter`. */
export const optionToArray = <T>(option: Option<T>): readonly T[] => (option.some ? [option.value] : []);
