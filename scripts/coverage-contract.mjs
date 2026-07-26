import { readFile } from "node:fs/promises";

const entry = await readFile("src/index.ts", "utf8");
const tests = await Promise.all([
  "tests/result.test.ts",
  "tests/option.test.ts",
  "tests/async.test.ts",
  "tests/conversions.test.ts",
].map((file) => readFile(file, "utf8")));
const publicNames = [...entry.matchAll(/\b(?:combine|err|flatMap|isErr|isOk|map|mapErr|ok|tryCatch|unwrapOrElse|validate|flatMapOption|fromNullable|isNone|isSome|mapOption|none|some|unwrapOptionOrElse|fromPromise|tryCatchAsync|optionToResult|resultToOption)\b/g)].map((match) => match[0]);
const missing = [...new Set(publicNames)].filter((name) => !tests.some((test) => test.includes(name)));
if (missing.length) throw new Error(`Public exports without runtime coverage: ${missing.join(", ")}`);
console.log(`Runtime contract tests reference all ${new Set(publicNames).size} public values.`);
