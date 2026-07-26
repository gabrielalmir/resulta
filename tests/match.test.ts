import { describe, expect, it, vi } from "vitest";
import { err, match, matchOption, none, ok, some } from "../src/index.js";

describe("exhaustive consumption", () => {
  it("selects the handler for each result variant", () => {
    const handlers = { ok: (value: number) => `ok:${value}`, err: (error: string) => `err:${error}` };
    expect(match(ok(1), handlers)).toBe("ok:1");
    expect(match(err("no"), handlers)).toBe("err:no");
  });
  it("selects the handler for each option variant", () => {
    const handlers = { some: (value: number) => `some:${value}`, none: () => "none" };
    expect(matchOption(some(1), handlers)).toBe("some:1");
    expect(matchOption(none(), handlers)).toBe("none");
  });
  it("never invokes the unselected handler", () => {
    const unused = vi.fn(() => "unused");
    expect(match(ok("value"), { ok: (value) => value, err: unused })).toBe("value");
    expect(match(err("no"), { ok: unused, err: (error) => error })).toBe("no");
    expect(matchOption(some("value"), { some: (value) => value, none: unused })).toBe("value");
    expect(matchOption(none(), { some: unused, none: () => "empty" })).toBe("empty");
    expect(unused).not.toHaveBeenCalled();
  });
  it("lets handler exceptions propagate", () => {
    const boom = () => { throw new Error("handler"); };
    expect(() => match(ok(1), { ok: boom, err: boom })).toThrow("handler");
    expect(() => matchOption(none(), { some: boom, none: boom })).toThrow("handler");
  });
});
