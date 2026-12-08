# Quality bar: code, tests, structure

What "done" means for a slice before anyone grades how it looks.

## Gates

All green, on the commit that will be graded:

| gate | passes when |
| --- | --- |
| backend tests | unit, slice and architecture tests pass (the stack file names the tool) |
| typecheck and lint | no error, no new warning |
| web unit tests | pass |
| build | succeeds, first load under the weight ceiling |
| translation keys | every key in every language |
| end-to-end | full suite passes; flaky tests recorded, none failing twice |
| measurer | no horizontal overflow, CLS under 0.1, no console error |
| API contract | generated client matches the backend |

A gate is never weakened to pass. A wrong expectation is changed in its own
commit, with the reason written in `STATE.md`.

## Code

- The change fits the architecture rules without an exception added for it.
- Names say what things are in the product's vocabulary, in English. One
  word per concept, the same in code, API and docs; the screen shows its
  translation.
- All code is in English and carries no comment (`architecture.md`,
  "Decisions"): a French status value, a localised URL segment written in
  the route tree or a scenario in the owner's language is a defect, and so
  is a comment. Git, the ADRs and the Markdown documents are the only
  documentation.
- No dead code, no "temporary" flag without an owner.
- A function does one thing at one level. Where a comment seems needed,
  extract and name instead.
- Errors are handled where something can be done about them, logged once,
  with the identifiers needed to find the case.
- No value that belongs in the database or the theme is hardcoded.
- Nothing the framework or an annotation generates is written by hand.

## Tests

- New behaviour comes with a test that fails without it.
- Business rules are tested at the service level; controllers are tested
  for protection and contract; pages are tested for what a reader sees.
- Each plan's visibility has a test: what it sees, and what it must not.
- Each write has a concurrency test: the same request twice in parallel,
  one effect; and a retry test: the same idempotency key twice, one effect.
- End-to-end specs wait for the application's ready marker, never for a
  fixed delay.
- Tests pass on every platform the team and the CI use: no assertion on
  line endings, path separators, locale or time zone.
- Core rule packages keep a mutation score of 60 % or more.
- Four layers, each with its own tool named in the stack file
  (`stacks/`): **unit** (no framework, fakes behind the ports; the bulk),
  **integration in Gherkin** (Cucumber or its equivalent, one `.feature`
  per user-facing feature in the words of the product, against the real
  database in a container and the real HTTP stack), **external HTTP
  adapters** tested against a real stub server (WireMock or the stack's
  equivalent, never a mock of the HTTP client; the business logic uses the
  fake adapter behind the port instead), and **load** (k6 in TypeScript
  everywhere, Gatling Kotlin DSL on the JVM) on the critical endpoints
  before the bar and against staging before a release.
- Suites run in parallel within the session's budget, and every test is
  isolated enough to do so (`test-speed.md`). A test that only passes alone
  is a bug.

## Structure

- One slice, one branch, one worktree, one local stack, one commit series
  that compiles at every commit.
- A page is a file in the route table; a feature is a folder that holds its
  components, hooks, tests and translations.
- A migration, its entity change and its test land together.
- The ADR lands with the decision, not after.

## Hostile review

Before integration, a reviewer who did not write the code reads the diff
with one question per file: what breaks, for whom, with which input? It
reports only what it can show with a concrete case. The code judge role of
`atelier-evaluator` does this.
