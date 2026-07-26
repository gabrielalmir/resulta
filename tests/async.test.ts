import { describe, expect, it } from "vitest";
import { err, fromPromise, ok, tryCatchAsync } from "../src/index.js";

describe("async operations", () => {
  it("handles resolved and rejected promises", async () => {
    await expect(fromPromise(Promise.resolve(1), String)).resolves.toEqual(ok(1));
    await expect(fromPromise(Promise.reject("no"), (cause) => ({ cause }))).resolves.toEqual(err({ cause: "no" }));
  });
  it("handles resolved, rejected, and synchronously throwing operations", async () => {
    await expect(tryCatchAsync(async () => 1, String)).resolves.toEqual(ok(1));
    const error = new Error("no");
    await expect(tryCatchAsync(() => Promise.reject(error), (cause) => cause)).resolves.toEqual(err(error));
    await expect(tryCatchAsync(() => { throw "sync"; }, (cause) => String(cause))).resolves.toEqual(err("sync"));
  });
});
