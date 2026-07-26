# Contributor commands

- Install with `npm ci`; run the full gate with `npm run check`.
- Use `npm run test:watch` only for local development; CI commands must be non-interactive.
- Public code, names, TSDoc, tests, and documentation are written in English.
- Do not use `any`, double casts, TypeScript suppression comments, or runtime dependencies.
- Add public exports only through `src/index.ts`, with behavior and type tests.
- Releases are explicit manual actions; never publish from a push workflow.
