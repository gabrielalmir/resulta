# Architecture decisions

Resulta uses plain readonly discriminated unions rather than classes, keeping narrowing natural and imports side-effect free. A single public entry point blocks accidental internal imports. Exception boundaries accept an explicit `(unknown) => E` mapper; ordinary combinators deliberately propagate callback exceptions. tsup produces ESM, CommonJS, declarations, and source maps from the same TypeScript source. npm and JSR share the API and prerelease version, while publishing remains a protected manual operation.

Compatibility follows semantic versioning: breaking public TypeScript API changes require a major release and migration guide. Node.js 18+ is the runtime baseline; ESM and CommonJS are supported and tested from packed artifacts.
