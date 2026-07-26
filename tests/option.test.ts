import { describe, expect, it, vi } from "vitest";
import {
  andOption, combineOption, filterOption, flatMapOption, flattenOption, fromNullable, inspectOption,
  isNone, isNoneOr, isSome, isSomeAnd, mapOption, mapOrOption, none, optionToArray, orElseOption,
  orOption, some, unwrapOptionOr, unwrapOptionOrElse, unzipOption, xorOption, zipOption,
} from "../src/index.js";

describe("Option", () => {
  it("constructs, narrows, and preserves falsy values", () => {
    expect(some(false)).toEqual({ some: true, value: false });
    expect(none()).toEqual({ some: false });
    expect(isSome(some(undefined))).toBe(true);
    expect(isSome(none())).toBe(false);
    expect(isNone(none())).toBe(true);
    expect(isNone(some(null))).toBe(false);
  });
  it("creates options only from non-nullish values", () => {
    expect(fromNullable(0)).toEqual(some(0));
    expect(fromNullable(null)).toEqual(none());
    expect(fromNullable(undefined)).toEqual(none());
  });
  it("maps, chains, and unwraps", () => {
    expect(mapOption(some(2), String)).toEqual(some("2"));
    expect(mapOption(none(), String)).toEqual(none());
    expect(flatMapOption(some(2), (value) => some(value * 2))).toEqual(some(4));
    expect(flatMapOption(none(), some)).toEqual(none());
    expect(unwrapOptionOrElse(some(""), () => "fallback")).toBe("");
    expect(unwrapOptionOrElse(none(), () => "fallback")).toBe("fallback");
  });
  it("returns the empty option by reference on the pass-through branch", () => {
    const empty = none();
    expect(mapOption(empty, String)).toBe(empty);
    expect(flatMapOption(empty, some)).toBe(empty);
    expect(andOption(empty, some(1))).toBe(empty);
    expect(flattenOption(empty)).toBe(empty);
  });
  it("answers predicates about presence", () => {
    expect(isSomeAnd(some(2), (value) => value > 1)).toBe(true);
    expect(isSomeAnd(some(0), (value) => value > 1)).toBe(false);
    expect(isSomeAnd(none(), () => true)).toBe(false);
    expect(isNoneOr(none(), () => false)).toBe(true);
    expect(isNoneOr(some(2), (value) => value > 1)).toBe(true);
    expect(isNoneOr(some(0), (value) => value > 1)).toBe(false);
  });
  it("inspects a present value and returns the same object", () => {
    const effect = vi.fn();
    const present = some(1);
    const empty = none();
    expect(inspectOption(present, effect)).toBe(present);
    expect(inspectOption(empty, effect)).toBe(empty);
    expect(effect).toHaveBeenCalledExactlyOnceWith(1);
  });
  it("filters a present value", () => {
    expect(filterOption(some(2), (value) => value > 1)).toEqual(some(2));
    expect(filterOption(some(0), (value) => value > 1)).toEqual(none());
    expect(filterOption(none(), () => true)).toEqual(none());
  });
  it("selects between alternatives", () => {
    expect(andOption(some(1), some("second"))).toEqual(some("second"));
    expect(orOption(some(1), some(2))).toEqual(some(1));
    expect(orOption(none(), some(2))).toEqual(some(2));
    expect(orElseOption(none(), () => some(2))).toEqual(some(2));
  });
  it("returns the exclusive present option", () => {
    expect(xorOption(some(1), none())).toEqual(some(1));
    expect(xorOption(none(), some(2))).toEqual(some(2));
    expect(xorOption(some(1), some(2))).toEqual(none());
    expect(xorOption(none(), none())).toEqual(none());
  });
  it("zips and unzips pairs", () => {
    expect(zipOption(some(1), some("a"))).toEqual(some([1, "a"]));
    expect(zipOption(some(1), none())).toEqual(none());
    expect(zipOption(none(), some("a"))).toEqual(none());
    expect(unzipOption(some([1, "a"] as const))).toEqual([some(1), some("a")]);
    expect(unzipOption(none())).toEqual([none(), none()]);
  });
  it("flattens and combines", () => {
    expect(flattenOption(some(some(1)))).toEqual(some(1));
    expect(flattenOption(some(none()))).toEqual(none());
    expect(combineOption([some(1), some(2)])).toEqual(some([1, 2]));
    expect(combineOption([some(1), none()])).toEqual(none());
    expect(combineOption([])).toEqual(some([]));
  });
  it("applies eager fallbacks", () => {
    expect(unwrapOptionOr(some(""), "fallback")).toBe("");
    expect(unwrapOptionOr(none(), "fallback")).toBe("fallback");
    expect(mapOrOption(some(2), "fallback", String)).toBe("2");
    expect(mapOrOption(none(), "fallback", String)).toBe("fallback");
  });
  it("collects into an array for iterable interop", () => {
    expect(optionToArray(some(1))).toEqual([1]);
    expect(optionToArray(none())).toEqual([]);
    expect([some(1), none(), some(2)].flatMap(optionToArray)).toEqual([1, 2]);
  });
  it("never invokes the fallback for a present value", () => {
    const fallback = vi.fn(() => "unused");
    expect(unwrapOptionOrElse(some("value"), fallback)).toBe("value");
    expect(orElseOption(some("value"), () => some(fallback()))).toEqual(some("value"));
    expect(fallback).not.toHaveBeenCalled();
  });
  it("lets mapper exceptions propagate", () => {
    expect(() => mapOption(some(1), () => { throw new Error("callback"); })).toThrow("callback");
    expect(() => flatMapOption(some(1), () => { throw new Error("callback"); })).toThrow("callback");
    expect(() => filterOption(some(1), () => { throw new Error("callback"); })).toThrow("callback");
    expect(() => orElseOption(none(), () => { throw new Error("callback"); })).toThrow("callback");
  });
});
