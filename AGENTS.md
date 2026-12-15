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
- **`test/`:** the AVA suite. Tests are TypeScript, so the sources are imported into a real TypeScript context:
  this is how type information from the jsdoc is checked and experienced in the IDE. One file per module,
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
- **`make start`:** serves `docs/` with live reload, rebuilding `dist/` and the reference on every change to
  `source/` (`PORT=8443` if 443 is taken; the certificate is self-signed).
- **`make build`, `make build-docs`:** `dist/` (with the examples' copies), the jsdoc reference.
- **`make run-tests`:** the suite against `source/`, then `dist/`; `TOPIC=strings` for one module.
- **`make lint`, `make check-types`:** ESLint, and TypeScript over the tests (and through them the jsdoc).
- **`make compile`:** build, reference and tests, before every commit.
- **`make upgrade`:** updates within the ranges, only to releases at least 48 hours old.
- **`make check-handoff`:** verifies `HANDOFF.md` is encrypted, staged and in every commit of the current branch.

Never let npm edit `package.json` (it rewrites the file's layout): change it by hand, let npm update only the lock.

Commit on the host, never inside the container: git-crypt lives on the host, and its filter is required, so commits in
the container fail.



Rules for Changes
-----------------

- **jsdoc serves two readers:** the rendered reference and the IDE's IntelliSense (JetBrains above all, which reads the
  jsdoc of the sources through TypeScript). A doc block change has to work in both: render it, and look at it from a
  TypeScript test that imports the function. Follow the patterns the existing modules use for namespaces, typedefs
  (`TypeDef_…`), classes and function types, rather than inventing new ones.
- **Doc blocks are complete:** what and why, every parameter with type, optionality and default (defaults matching the
  code), what is thrown, what is returned, `@see` for related functions, examples that actually run.
- **Every module stands alone:** no dependencies outside the library, no peer dependencies, no side effects on import.
- **Globals through `globalThis`:** ESLint knows only a few read-only globals for `source/` on purpose, so every other
  one (`window`, `document`, …) shows as `no-undef` and marks a place to move to `globalThis`. Never widen that list.
- **Errors are loud and named:** `Module:function | what went wrong`, built from `MODULE_NAME` and `__methodName__`.
- **Tests come with every change** to `source/`: normal use, edge cases, expected failures. Tests are read and edited
  by humans, so keep them plain and structured. Coverage never shrinks.
- **What needs a real browser** gets an example on the site instead of (or besides) a unit test.
- **Generated files are never edited by hand:** `dist/` and `docs/documentation/`.
- **Versioning:** semver. Development tooling uses `~` patch wildcards, client-delivered code is pinned exactly.



Comments and Documentation
--------------------------

- **Style:** the project's own: section headers (`//###[ … ]###`), `if( … ){`, grouped `const` declarations, single
  quotes, template literals for interpolation.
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
