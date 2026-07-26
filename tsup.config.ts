import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"],
  outExtension: ({ format }) => ({ js: format === "cjs" ? ".cjs" : ".js" }),
  dts: { compilerOptions: { declarationMap: true } },
  sourcemap: true,
  clean: true,
  splitting: false,
  treeshake: true,
});
