import { describe, expect, it, vi } from "vitest";
import { err, flatMapAsync, fromPromise, mapAsync, ok, tryCatchAsync } from "../src/index.js";

describe("async operations", () => {
  it("handles resolved and rejected promises", async () => {
    await expect(fromPromise(Promise.resolve(1), String)).resolves.toEqual(ok(1));
    await expect(fromPromise(Promise.reject("no"), (cause) => ({ cause }))).resolves.toEqual(err({ cause: "no" }));
  });
  it("maps non-Error rejection causes without coercing them", async () => {
    await expect(fromPromise(Promise.reject(undefined), (cause) => cause)).resolves.toEqual(err(undefined));
    await expect(fromPromise(Promise.reject(null), (cause) => cause)).resolves.toEqual(err(null));
  });
  it("captures a thenable that throws synchronously in then", async () => {
    const thenable: PromiseLike<number> = { then: () => { throw "thenable"; } };
    await expect(fromPromise(thenable, String)).resolves.toEqual(err("thenable"));
    await expect(tryCatchAsync(() => thenable, String)).resolves.toEqual(err("thenable"));
  });
  it("handles resolved, rejected, and synchronously throwing operations", async () => {
    await expect(tryCatchAsync(async () => 1, String)).resolves.toEqual(ok(1));
    const error = new Error("no");
    await expect(tryCatchAsync(() => Promise.reject(error), (cause) => cause)).resolves.toEqual(err(error));
    await expect(tryCatchAsync(() => { throw "sync"; }, (cause) => String(cause))).resolves.toEqual(err("sync"));
  });
  it("maps a pending success with synchronous and asynchronous mappers", async () => {
    await expect(mapAsync(Promise.resolve(ok(2)), (value) => value * 2)).resolves.toEqual(ok(4));
    await expect(mapAsync(Promise.resolve(ok(2)), async (value) => String(value))).resolves.toEqual(ok("2"));
  });
  it("chains a pending success while preserving both error types", async () => {
    await expect(flatMapAsync(Promise.resolve(ok(2)), (value) => ok(String(value)))).resolves.toEqual(ok("2"));
    await expect(flatMapAsync(Promise.resolve(ok(2)), async () => err(404))).resolves.toEqual(err(404));
  });
  it("short-circuits pending errors without running the mapper", async () => {
    const mapper = vi.fn(() => ok("unused"));
    await expect(mapAsync(Promise.resolve(err("first")), mapper)).resolves.toEqual(err("first"));
    await expect(flatMapAsync(Promise.resolve(err("first")), mapper)).resolves.toEqual(err("first"));
    expect(mapper).not.toHaveBeenCalled();
  });
});
