import { describe, expect, it, vi } from "vitest";
import { err, none, ok, optionToResult, resultToOption, some } from "../src/index.js";

describe("conversions", () => {
  it("converts options to results lazily", () => {
    expect(optionToResult(some(0), () => "missing")).toEqual(ok(0));
    expect(optionToResult(none(), () => "missing")).toEqual(err("missing"));
  });
  it("never invokes onNone for a present value", () => {
    const onNone = vi.fn(() => "missing");
    expect(optionToResult(some(0), onNone)).toEqual(ok(0));
    expect(onNone).not.toHaveBeenCalled();
  });
  it("converts results to options", () => {
    expect(resultToOption(ok(undefined))).toEqual(some(undefined));
    expect(resultToOption(err("no"))).toEqual(none());
  });
});
