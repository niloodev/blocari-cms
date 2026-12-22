# Reviewer checklist

Go through every lens on the diff. Each item says what to look for and how to confirm it cheaply. The examples are TypeScript-flavored, but the ideas hold in any language: swap in the local equivalent (`# type: ignore`, `unsafe`, `interface{}`, `@SuppressWarnings`).

## regression: works today, breaks or drifts tomorrow

- **Casts that silence the type checker**: `as never`, `as unknown as T`, `as any`, `!` non-null assertions, `@ts-ignore`/`@ts-expect-error`, untyped `JSON.parse` results.
  - Flag each new one that has no comment saying why it is safe.
  - Prefer the fix that removes it: the generated or library type, a typed helper, a narrowing check.
  - Confirm that the cast hides a real mismatch, not just a missing import.
- **Duplicated rules and constants**: the same default URL, role check, regex, limit, error message or mapping defined in two places.
  - Grep for the literal and for the concept.
  - Fix by importing one source, or, when the two must live apart (say, build time and runtime), add a test asserting they are equal.
- **Fail-open fallbacks**: a lookup that returns null and makes the code silently skip a lock, a validation, an auth check or an audit write.
  - Ask what happens when it returns null. Security and consistency paths should fail closed (throw or deny), like their siblings do.
  - Compare with how the rest of the codebase handles the same lookup.
- **Hand-written types shadowing real ones**: local `type FooDoc = {...}` for data that has generated or library types. These drift silently when the schema changes.
- **Contracts that moved under a dependency upgrade**: when the PR bumps a library, check the code, docs, prompts and instructions that describe its API.
  - Examples: parameter shapes, option names, return types, defaults.
  - Read the changelog entries for the bumped range only.
- **Mocks that diverge from the real API**: a test double that accepts a call shape the real dependency would reject.

## requirements: does it do everything it claims, on every path?

- **Every guard on every path**: for each new permission check, validation or feature flag, list all the states, roles and entry points that reach the code.
  - Early returns before the guard, alternate entry points (REST against admin UI, a bulk action, an API key against a session) and status-specific branches are where holes live.
  - Flag a path left open, or note it under "Pre-empt the reviewer" if it is intentional.
- **Allowed and denied tests**: every permission needs at least one test proving it is allowed and one proving it is denied.
- **Docs, comments and instructions match the code**: README, docs folder, JSDoc, prompts sent to an LLM, error messages, PR description.
  - A doc describing the old behavior is a Warning.
  - So is a comment that contradicts the code right below it.
- **Config surface complete**: a new env var or setting must be in the env validation, in `.env.example` and in the docs. New user-facing strings follow the project's language and i18n rules.
- **Schema changes complete**: migration present, generated types regenerated, seed or fixtures updated when they depend on the shape.

## performance: limits and cost

- **Unbounded sizes from users or clients**: arrays, page sizes, file sizes, string lengths, batch counts with no maximum (`maxRows`, `limit`, `max`, pagination, request body limits).
  - Flag any new collection or input that a user can grow without bound.
- **Queries in loops (N+1)**, sequential `await` in a loop where the items are independent, and repeated reads of the same data inside one request.
- **New query patterns without an index**: filtering or sorting on a new column, or a new foreign key, in a table that grows.
- **Work on the hot path that could be lazy**: imports, heavy computation or network calls on every request or render when they are needed only sometimes.

## quality: what the next reader trips on

- **Every new branch has a test**: early returns, `else` paths, error handlers, feature flags, the new `if`.
  - Open the test file and find it; a missing one is a Warning when the branch carries behavior.
  - Coverage percentages hide this: a file can be at 95% with the new branch untested.
- **Tests that prove what their names say**: the title matches the assertions, and the variable names match what they hold (a spy on `removeEventListener` named `add`).
  - Flag a test that would still pass with the feature broken: no assertion on the effect, only on a mock being called.
- **Dead code**: unused variables, imports, parameters and exports. Silencing them with `void x`, a `_` prefix, or an eslint-disable instead of deleting them is itself the finding.
- **Names that mislead**: a function named for half of what it does, booleans without `is`/`has`/`should`, abbreviations the codebase doesn't use, magic numbers without a named constant.
- **Comments that restate the code, or TODOs without an owner or issue**: the PR is the moment to resolve or ticket them.
- **Error handling**: swallowed errors (`catch {}` with no comment), logging and rethrowing the same error, and error messages that don't say what to do.

## architecture: is it in the right place?

- **Reimplemented helpers**: new code doing what an existing utility already does (role checks, date formatting, fetch wrappers, validation).
  - Grep before accepting it. Fix by exporting and reusing the existing helper, or extracting a shared one.
- **Wrong layer**: business rules in a UI component or HTTP handler, I/O inside a pure module, a framework type leaking into domain code.
  - Follow the layering the project describes in its docs.
- **One function, several jobs**: a new function longer than about 60 lines, or one that both decides and performs side effects, usually wants splitting. Suggest it, don't insist.
- **Needless abstraction**: a new interface, factory or config option with a single use and no planned second one.

## Out of scope for this pass

- Bugs, races and security holes: the earlier review covers them. Mention one only if you happen to see it.
- Anything the linter, formatter or type checker enforces in CI.
- Style preferences the project hasn't adopted.
- Code the diff doesn't touch.
