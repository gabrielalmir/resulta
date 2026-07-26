import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createRequire } from "node:module";

const manifest = JSON.parse(await readFile("package.json", "utf8"));
if (!manifest.exports?.["."]?.import || !manifest.exports?.["."]?.require || !manifest.exports?.["."]?.types) throw new Error("Incomplete exports map");
const jsrManifest = JSON.parse(await readFile("jsr.json", "utf8"));
if (jsrManifest.version !== manifest.version) throw new Error(`Version drift: package.json ${manifest.version} vs jsr.json ${jsrManifest.version}`);
const directory = await mkdtemp(join(tmpdir(), "resulta-package-"));
try {
  const tarball = execFileSync("npm", ["pack", "--silent"], { encoding: "utf8" }).trim().split("\n").at(-1);
  execFileSync("npm", ["init", "-y"], { cwd: directory, stdio: "ignore" });
  execFileSync("npm", ["install", join(process.cwd(), tarball), "--ignore-scripts"], { cwd: directory, stdio: "ignore" });
  await writeFile(join(directory, "esm.mjs"), 'import { ok } from "resulta"; if (ok(1).value !== 1) throw new Error("ESM failed");\n');
  await writeFile(join(directory, "cjs.cjs"), 'const { ok } = require("resulta"); if (ok(1).value !== 1) throw new Error("CJS failed");\n');
  await writeFile(join(directory, "types.ts"), 'import { ok, type Result } from "resulta"; const value: Result<number, never> = ok(1); value satisfies Result<number, never>;\n');
  await writeFile(join(directory, "tsconfig.json"), JSON.stringify({ compilerOptions: { strict: true, module: "NodeNext", moduleResolution: "NodeNext", noEmit: true }, include: ["types.ts"] }));
  execFileSync(process.execPath, ["esm.mjs"], { cwd: directory, stdio: "inherit" });
  execFileSync(process.execPath, ["cjs.cjs"], { cwd: directory, stdio: "inherit" });
  execFileSync(join(process.cwd(), "node_modules", ".bin", "tsc"), ["-p", "tsconfig.json"], { cwd: directory, stdio: "inherit" });
  const boundaryRequire = createRequire(join(directory, "boundary.cjs"));
  for (const internal of ["resulta/result", "resulta/option", "resulta/async", "resulta/match", "resulta/conversions"]) {
    let blocked = false;
    try { boundaryRequire.resolve(internal); } catch { blocked = true; }
    if (!blocked) throw new Error(`Internal package import is not blocked: ${internal}`);
  }
  console.log("Packed ESM, CommonJS, declarations, and internal export boundary passed.");
  await rm(tarball);
} finally {
  await rm(directory, { recursive: true, force: true });
}
