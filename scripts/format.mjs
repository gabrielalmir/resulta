import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const files = [];
async function collect(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await collect(path);
    else if (path.endsWith(".ts") || path.endsWith(".mjs")) files.push(path);
  }
}
await Promise.all(["src", "tests", "scripts", "examples"].map(collect));
let invalid = false;
for (const file of files) {
  const input = await readFile(file, "utf8");
  const output = `${input.replace(/[ \t]+$/gm, "").trimEnd()}\n`;
  if (input !== output) {
    invalid = true;
    if (process.argv.includes("--write")) await writeFile(file, output);
    else console.error(`${file} has trailing whitespace or missing final newline`);
  }
}
if (invalid && !process.argv.includes("--write")) process.exitCode = 1;
