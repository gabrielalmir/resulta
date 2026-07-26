# Architecture decisions

Resulta uses plain readonly discriminated unions rather than classes, keeping narrowing natural and imports side-effect free. A single public entry point blocks accidental internal imports. Exception boundaries accept an explicit `(unknown) => E` mapper; ordinary combinators deliberately propagate callback exceptions. tsup produces ESM, CommonJS, declarations, and source maps from the same TypeScript source. npm and JSR share the API and prerelease version, while publishing remains a protected manual operation.

Three constraints keep the surface non-redundant:

- **Free functions only.** No classes, wrappers, or `Result.map`/`Option.map` namespaces, so there is exactly one way to call each operation and every unused export tree-shakes. Names that would collide between the two types carry an `-Option` suffix (`mapOption`, `flatMapOption`, `unwrapOptionOrElse`, `matchOption`).
- **No partial extractors.** There is no `unwrap`, `expect`, or `unwrapErr`. Every extractor is total, which is what makes "the library never throws on its own" verifiable rather than aspirational.
- **Error arguments are always lazy.** Anything producing an error takes `() => E` (`validate`, `optionToResult`, `unwrapOrElse`, `orElse`), so the cost of an error is never paid on the success path — and the tests assert those callbacks are not invoked.

Coverage of the public surface is enforced by V8 coverage thresholds at 100% rather than by a name list, so a new export cannot be added without exercising it. Type-level guarantees live in `tests/types.test-d.ts`, run by Vitest's typecheck mode. `examples/` compiles against `src/` in CI and runs with `npm run example`, so it cannot drift from the API.

Compatibility follows semantic versioning: breaking public TypeScript API changes require a major release and migration guide. Node.js 18+ is the runtime baseline; ESM and CommonJS are supported and tested from packed artifacts.
