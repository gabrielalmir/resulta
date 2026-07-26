# Contributing

Use Node.js 20 and `npm ci`. Public API additions require TSDoc, runtime tests, type tests, and a migration note when breaking. Run `npm run check` before opening a pull request. Commits must not include generated `dist`, coverage, tarballs, or secrets.

Releases follow semantic versioning. Maintainers update npm and JSR metadata together, review the packed contents, and explicitly run the protected `Release` workflow for one registry at a time. A push never publishes.
