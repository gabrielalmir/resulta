import { describe, expect, it, vi } from "vitest";
import { combine, err, flatMap, isErr, isOk, map, mapErr, ok, orElse, tryCatch, unwrapOrElse, validate } from "../src/index.js";

describe("Result", () => {
  it("constructs and narrows both variants, including falsy values", () => {
    const success = ok(0);
    const failure = err("no");
    expect(success).toEqual({ ok: true, value: 0 });
    expect(failure).toEqual({ ok: false, error: "no" });
    expect(isOk(success)).toBe(true);
    expect(isOk(failure)).toBe(false);
    expect(isErr(failure)).toBe(true);
    expect(isErr(success)).toBe(false);
  });

  it("maps successes and errors without running the other callback", () => {
    expect(map(ok(2), (value) => value * 2)).toEqual(ok(4));
    expect(map(err("x"), () => 1)).toEqual(err("x"));
    expect(mapErr(err("x"), (error) => error.length)).toEqual(err(1));
    expect(mapErr(ok(2), () => 1)).toEqual(ok(2));
  });

  it("chains different error types", () => {
    expect(flatMap(ok(2), (value) => ok(String(value)))).toEqual(ok("2"));
    expect(flatMap(ok(2), () => err(404))).toEqual(err(404));
    expect(flatMap(err("first"), () => ok(2))).toEqual(err("first"));
  });

  it("returns the untouched variant by reference on the pass-through branch", () => {
    const failure = err("x");
    expect(map(failure, () => 1)).toBe(failure);
    expect(flatMap(failure, () => ok(1))).toBe(failure);
    const success = ok(1);
    expect(mapErr(success, () => "y")).toBe(success);
    expect(orElse(success, () => ok(2))).toBe(success);
  });

  it("recovers errors into another result", () => {
    expect(orElse(err("missing"), (error) => ok(error.length))).toEqual(ok(7));
    expect(orElse(err("missing"), () => err(404))).toEqual(err(404));
  });

  it("combines all values or returns the first error", () => {
    expect(combine([ok(1), ok(2)])).toEqual(ok([1, 2]));
    expect(combine([ok(1), err("first"), err("second")])).toEqual(err("first"));
    expect(combine([])).toEqual(ok([]));
  });

  it("validates and unwraps", () => {
    expect(validate(2, (value) => value > 1, () => "small")).toEqual(ok(2));
    expect(validate(0, (value) => value > 1, () => "small")).toEqual(err("small"));
    expect(unwrapOrElse(ok(0), () => 2)).toBe(0);
    expect(unwrapOrElse(err("x"), (error) => error.length)).toBe(1);
  });

  it("never invokes error callbacks on the success path", () => {
    const fallback = vi.fn(() => "unused");
    expect(unwrapOrElse(ok("value"), fallback)).toBe("value");
    expect(validate("value", () => true, fallback)).toEqual(ok("value"));
    expect(orElse(ok("value"), () => ok(fallback()))).toEqual(ok("value"));
    expect(fallback).not.toHaveBeenCalled();
  });

  it("maps thrown values explicitly", () => {
    expect(tryCatch(() => 1, String)).toEqual(ok(1));
    expect(tryCatch(() => { throw "primitive"; }, (cause) => ({ cause }))).toEqual(err({ cause: "primitive" }));
    const error = new Error("boom");
    expect(tryCatch(() => { throw error; }, (cause) => cause)).toEqual(err(error));
    expect(tryCatch(() => undefined, String)).toEqual(ok(undefined));
  });

  it("lets callback exceptions propagate", () => {
    expect(() => map(ok(1), () => { throw new Error("callback"); })).toThrow("callback");
    expect(() => mapErr(err(1), () => { throw new Error("callback"); })).toThrow("callback");
    expect(() => validate(1, () => { throw new Error("callback"); }, () => "x")).toThrow("callback");
    expect(() => orElse(err(1), () => { throw new Error("callback"); })).toThrow("callback");
  });
});
