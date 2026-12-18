Agents
======

Guidance for coding agents (and humans who like checklists) working on annex. Read `README.md` for what annex is and
`HANDOFF.md` for where things stand.



First Rule: Nothing Private in Agent Files
------------------------------------------

This repository is public. Never put anything secret, private or machine-bound into `AGENTS.md`, `CLAUDE.md` or any
other agent or tool file that is committed: no credentials, tokens or keys, no personal names beyond the author already
in `package.json`, no email addresses, no absolute paths, hostnames, usernames, local ports of other projects or
anything else that only holds on one machine. Write rules so they hold for every contributor on every machine.

`HANDOFF.md` is the one place for session notes. It is encrypted in the repository (see Handoff below), and still
gets no secrets, because encryption is defence in depth, not permission.



What This Is
------------

A library of small, unit-tested frontend helpers in plain ES modules, packaged by topic (`source/strings.js`,
`source/events.js`, …). Consumers import single functions from the module files, with or without a bundler, so every
module stands on its own and imports its siblings by relative path with extension.

- **`source/`:** the library. Plain JavaScript, typed through jsdoc, written for modern browsers (the soft target is
  `browserslist` in `package.json`); no transpilation of our own.
- **`dist/`:** minified copies of the modules with source maps, for use without a bundler. Generated and committed,
  since installs from the git URL need it; edit `source/`, never `dist/`.
- **`types/`:** TypeScript declarations of the modules, generated from the jsdoc and committed like `dist/`.
  `package.json` points imports of `source/` and `dist/` here through `types` conditions, so IDEs and TypeScript
  read these, not the jsdoc of the JavaScript. The build fails if a declaration does not compile, except for the
  modules listed in `tasks/types.js` as still awaiting their rework.
- **`test/`:** the AVA suite. Tests are TypeScript, so the library is imported into a real TypeScript context, typed
  through `types/` as a consumer's is: this is how the declarations are checked and experienced in the IDE. One file
  per module,
  `test/<module>.test.ts`, importing it as `#annex/<module>.js`, which the dist run points to `dist/` (see
  `ava.config.js`), so the same tests cover both. They run in jsdom and offline: the request tests bring their own
  server.
- **`docs/`:** the site served by GitHub Pages: the examples, which show what needs a real browser, and the jsdoc
  reference in `docs/documentation/`, generated from the doc blocks.



Commands
--------

Everything that runs Node runs in Docker through `make`; `make` alone lists all targets. The build itself is
`tasks.js` with its modules in `tasks/`, run by tasuku; npm scripts and make targets only call it.

- **`make setup`:** a dev environment from scratch: hooks, image, dependencies, test run. Once per clone.
- **`make start`:** serves `docs/` with live reload, rebuilding `dist/`, `types/` and the reference on every change
  to `source/` (pass `PORT=8443` when 443 is taken; the certificate is self-signed).
- **`make build`, `make build-docs`:** `dist/` (with the examples' copies) and `types/`, the jsdoc reference.
- **`make run-tests`:** the suite against `source/`, then `dist/`; `TOPIC=strings` for one module.
- **`make lint`, `make check-types`:** ESLint, and TypeScript over the tests (and through them the declarations,
  built first).
- **`make compile`:** build, reference and tests, before every commit.
- **`make upgrade`:** updates within the ranges, only to releases at least 48 hours old.
- **`make check-handoff`:** verifies `HANDOFF.md` is encrypted, staged and in every commit of the current branch.

Never let npm edit `package.json` (it rewrites the file's layout): change it by hand, let npm update only the lock.

Commit on the host, never inside the container: git-crypt lives on the host, and its filter is required, so commits in
the container fail.



Rules for Changes
-----------------

- **jsdoc serves two readers:** the rendered reference and the IDE's IntelliSense (JetBrains above all, which reads
  the declarations TypeScript generates from the jsdoc into `types/`). A doc block change has to work in both: render
  it, build, and look at it from a TypeScript test that imports the function. Follow the patterns the existing
  modules use for namespaces, typedefs (`TypeDef_…`), classes and function types, rather than inventing new ones.
- **Readable interfaces, not typed sources:** the jsdoc makes the library's interfaces readable to TypeScript; the
  implementations are not typed throughout. Errors TypeScript reports inside function bodies (`checkJs`) are fixed
  only where the code contradicts its documented types.
- **Function types for TypeScript 7:** TypeScript 7 does not parse the closure syntax (`{function(…):…}`) in any
  tag and writes an unchecked `Function` or a broken declaration instead. Give such types a `@callback TypeDef_…`
  and use its name, which also names the parameters in hovers; private helpers, whose callback type would be
  exported, take `{Function}` and describe the signature. A class is its own type: no interface typedef next to it.
- **Doc blocks are complete:** what and why, every parameter with type, optionality and default (defaults matching the
  code), what is thrown, what is returned, `@see` for related functions, examples that actually run.
- **Every module stands alone:** no dependencies outside the library, no peer dependencies, no side effects on import.
- **Globals through `globalThis`:** ESLint knows only a few read-only globals for `source/` on purpose, so every other
  one (`window`, `document`, …) shows as `no-undef` and marks a place to move to `globalThis`. Never widen that list.
- **The library's own helpers first:** use what annex already has (`isInt`, `isNaN` from basic, `pad` from strings,
  …) instead of the platform's equivalent or a private copy; where a module needs something general that annex
  lacks, add it to the fitting module as a public, documented and tested function.
- **Class members in order:** static constants; public, protected (`_`, meant for subclasses) and private (`#`)
  properties; the constructor; getters and setters; public, protected and private methods.
- **Errors are loud and named:** `Module:function | what went wrong`, built from `MODULE_NAME` and `__methodName__`.
- **Tests come with every change** to `source/`: normal use, edge cases, expected failures. Tests are read and edited
  by humans, so keep them plain and structured. Coverage never shrinks.
- **One test per function, class or feature,** named after it, however large it grows: new cases extend that test,
  never a test of their own.
- **Tests are reference implementations:** they show consumers how to import annex and handle its types, so they
  read like consumer code. Import functions, classes and types by their real names (`import {size} from
  '#annex/basic.js'`, `import type {TypeDef_…}`), never as a namespace (`* as _`): IDEs show a namespace member as
  a bare property type, without parameter names or docs. The imported names and the tests follow the order of the
  module's exports. AVA's execution context is `ava`, so library names stay free. Readability for consumers is a
  reason to rework a test.
- **What needs a real browser** gets an example on the site instead of (or besides) a unit test.
- **Generated files are never edited by hand:** `dist/`, `types/` and `docs/documentation/`.
- **Versioning:** semver. Development tooling uses `~` patch wildcards, client-delivered code is pinned exactly.



Comments and Documentation
--------------------------

- **Style:** the project's own: section headers (`//###[ … ]###`), `if( … ){`, grouped `const` declarations, single
  quotes, template literals for interpolation.
- **File banners:** every module opens with a doc block in the intro format: `~NAME~` in capitals, the module's
  intro and `@file` as the last tag, followed by the bare `@namespace Module` block. `jsdoc-plugins/file-intro`
  shows the intro on the module's namespace page (and fails the build if that namespace has a description of its
  own), so write it for people using annex. No `/*!` banners: minifiers keep them, and `dist/` carries the
  package's banner.
- **Doc blocks close with `**/`** on a line of their own (`/**` … ` **/`), so editors never read the extra `*` as
  part of the text; a one-line block closes with `*/`.
- **Private helpers get doc blocks too:** a short description, `@param` and `@returns` with types, and `@private`,
  which keeps them out of the reference; no examples needed. They give the IDE's hover inside the module and type
  the helper for `checkJs`. Not exported, they never reach `types/`.
- **Tone:** concise, friendly and useful to a dev in a hurry; say why, not just what. Doc blocks end up in tooltips,
  so they must read well there.
- **No history in comments:** describe how things are, never how they were.
- **Readme:** setext headings, Title Case, prose wrapped at 120 characters.



Handoff
-------

`HANDOFF.md` carries goal, decisions, status and next actions between sessions. Update it at the end of every step of
work, so a session that ends abruptly loses nothing.

It is encrypted with git-crypt via `.gitattributes`. In an unlocked clone it is plain text; in a fresh clone it is
binary until `git-crypt unlock <key file>` runs. Ask the maintainer for the key, it never goes into the repository.

Only an unlocked clone encrypts: everywhere else git stores whatever is in the file, as it is. So in a locked clone,
never write to `HANDOFF.md`. These checks back this up, all built on `.githooks/check-handoff-encryption`:

- **`pre-commit` hook:** refuses a commit whose staged `HANDOFF.md` is not encrypted.
- **`pre-push` hook:** refuses a push containing any such commit, including ones made with `--no-verify`.
- **CI (`handoff` job):** fails if any commit on the pushed branch holds plain text. Too late to keep it private, so
  treat its content as public then.

`make enable-hooks` activates the hooks. Never skip them with `--no-verify`. `make check-handoff` runs the same check on
the staged version and every commit of the current branch.
