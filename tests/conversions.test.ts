import { describe, expect, it, vi } from "vitest";
import { err, errToOption, none, ok, optionToResult, resultToOption, some, transpose, transposeOption } from "../src/index.js";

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
  it("converts the error side to an option", () => {
    expect(errToOption(err("no"))).toEqual(some("no"));
    expect(errToOption(ok(1))).toEqual(none());
  });
  it("transposes an optional value out of a result", () => {
    expect(transpose(ok(some(1)))).toEqual(some(ok(1)));
    expect(transpose(ok(none()))).toEqual(none());
    expect(transpose(err("no"))).toEqual(some(err("no")));
  });
  it("transposes a fallible value out of an option", () => {
    expect(transposeOption(some(ok(1)))).toEqual(ok(some(1)));
    expect(transposeOption(some(err("no")))).toEqual(err("no"));
    expect(transposeOption(none())).toEqual(ok(none()));
  });
  it("round-trips between both transpositions", () => {
    expect(transposeOption(transpose(ok(some(1))))).toEqual(ok(some(1)));
    expect(transposeOption(transpose(ok(none())))).toEqual(ok(none()));
    expect(transposeOption(transpose(err("no")))).toEqual(err("no"));
    expect(transpose(transposeOption(some(ok(1))))).toEqual(some(ok(1)));
    expect(transpose(transposeOption(some(err("no"))))).toEqual(some(err("no")));
    expect(transpose(transposeOption(none()))).toEqual(none());
  });
});
