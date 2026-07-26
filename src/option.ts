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

/** Maps a present value. Exceptions thrown by `mapper` propagate. */
export const mapOption = <T, U>(option: Option<T>, mapper: (value: T) => U): Option<U> =>
  option.some ? some(mapper(option.value)) : option;

/** Chains an option. Exceptions thrown by `mapper` propagate. */
export const flatMapOption = <T, U>(option: Option<T>, mapper: (value: T) => Option<U>): Option<U> =>
  option.some ? mapper(option.value) : option;

/** Returns the present value or a lazily computed fallback. */
export const unwrapOptionOrElse = <T>(option: Option<T>, fallback: () => T): T =>
  option.some ? option.value : fallback();
