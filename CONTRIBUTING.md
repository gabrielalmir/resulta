# Contributing

Use Node.js 18, 20, or 22 (CI runs all three) and `npm ci`. Public API additions require TSDoc, runtime tests, type tests, and a migration note when breaking; coverage thresholds are 100%, so an untested export fails the build. Run `npm run check` before opening a pull request, and `npm run example` when the change affects how the API is used. Commits must not include generated `dist`, coverage, tarballs, or secrets.

Releases follow semantic versioning. Maintainers update npm and JSR metadata together, review the packed contents, and explicitly run the protected `Release` workflow for one registry at a time. A push never publishes.
