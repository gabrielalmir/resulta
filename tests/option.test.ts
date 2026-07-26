import { describe, expect, it } from "vitest";
import { flatMapOption, fromNullable, isNone, isSome, mapOption, none, some, unwrapOptionOrElse } from "../src/index.js";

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
  it("lets mapper exceptions propagate", () => {
    expect(() => mapOption(some(1), () => { throw new Error("callback"); })).toThrow("callback");
  });
});
