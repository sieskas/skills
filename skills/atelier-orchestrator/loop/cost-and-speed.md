# Cost and speed

Where the time and the tokens of a graded loop go, observed on real loops,
and what to do about each. A round with two full browser evaluations took
about two hours. The round described here is expected to take well under an
hour; record the real duration of each round in `STATE.md` and correct this
estimate.

## Where it goes

| cost | cause | fix |
| --- | --- | --- |
| Judges read 100+ screenshots | every page × tier × viewport, every round | measure first; judge only changed and flagged pages; cap at 40 images, JPEG, 1× scale |
| One judge skims fifteen pages | attention and context spread thin | one judge session per page, only changed and flagged pages |
| Every judge pays the same start-up | grid, login, browser, per session | pre-made sign-in states, a per-page brief of twenty lines, the grid as a stable cached prefix |
| Nobody sees differences between pages | judges each see one page | one consistency judge, last round only |
| Judges count pixels | a model estimating "35 % empty" from an image | the script measures; the judge reads numbers |
| Rounds on problems no layout can fix | content taller than the screen | escalate content decisions in the round they are measured |
| A round graded on the wrong build | fixes not deployed | snapshot by commit hash; measurer compares screens with the last round and flags the unchanged ones |
| A builder on its fifth try at the same red gate | no circuit breaker | three attempts, same error twice: stop, write, report |
| An agent stalled for an hour | usage limit, hung browser | timestamped lines in `STATE.md`; check when a step is late |
| Opus for mechanical work | captures, greps, gate runs | Sonnet for measurer, reader and gate runs |
| Briefs that retype the project | context paid at every spawn | point to `docs/house/`, the grid and `STATE.md` |
| A builder in its fourth round on a compacted window | forced compaction lost the details | renew the session on purpose, handoff on disk (`context.md`) |
| Full end-to-end suite after each small fix | slow gate in the inner loop | changed specs in the loop, full suite before grading |
| Suites run one test at a time | default tool settings | parallel runs within a per-builder budget from the machine profile (below) |
| Three builders starve each other | each runs tests at the machine's maximum | one profile, one budget per session, written in the brief |
| Late merge conflicts | slices meet at the end | merge the integration branch into each slice early |

## Viewport tiers

- **Core, every round:** 1440×900, 820×1180, 390×844.
- **Full, last round only:** add 1280×720, 1860×850, 1920×1080, 2560×1300 and
  200 % zoom.

The measurer runs the full matrix every round because it is nearly free. The
judge looks at core only until the last round.

## Model routing

| work | model |
| --- | --- |
| plan, decide, verify: intake, grid, briefs and their feature questions, arbitration between judges, escalations, ADR trade-offs, final verification, retro | Fable 5.2, `high`; `medium` for a routine round |
| code, tests, design-heavy fixes | Opus 5.5 |
| judging what a screen is like to use | Opus 5.5 |
| running scripts, capturing, summarising gate output, comprehension reads | Sonnet 5.5 |

Keep the stable part of every prompt first (role, house pointers, grid) and
the variable part last (this round's pages), so the cached prefix is reused
across rounds.

## Gates in the order that fails fastest

1. typecheck and lint (seconds)
2. unit tests, backend and web
3. build and bundle budget
4. end-to-end specs touched by the diff
5. measurer on the changed routes
6. full end-to-end suite, once, before grading

Stop at the first red. A builder that runs gate 6 after every edit spends
most of its round waiting.

## Tests that pay for themselves

- **Wait for the application, not the page event.** With lazy bootstrapping
  the app draws after `load`. Expose one ready marker (an attribute on the
  root) and wait for it in a shared helper. This removes a whole class of
  false failures.
- **Layout shift as a test.** One spec per page asserts CLS under 0.1 on
  phone and desktop. Reserve the space of anything that loads late.
- **Bundle budget as a test.** The build fails over the ceiling. Nobody
  raises the ceiling to pass; move code out of the first load instead.
- **Translation keys.** A test checks every key exists in every language.
- **Architecture rules as tests** (ArchUnit, import-linter, Deptrac, NetArchTest, ESLint boundaries; see `house/stacks/`), so the
  judge of code does not spend tokens on what a rule can check.
- **Flaky policy.** Fails once in the suite and passes alone: record it.
  Fails twice in a row: it is a bug, fix it before grading.
- **Inherited-failure check.** Before blaming a round, run the failing spec
  on a clean copy of the base commit.
- **Mutation testing on the core rules** (PIT, mutmut, Infection, Stryker, cargo-mutants: 60 % or more on the packages
  that hold business rules). Coverage alone says the code ran, not that a
  test would notice a change.

## Parallelism that works

- The builder starts on measured defects while the judge is still judging.
- Features build in parallel, one builder session each, three at most.
- Page judges run two at a time. A third browser on a laptop costs more in
  slowness than it saves, and slow pages produce false layout-shift numbers.
- Long steps first: start the build or the seed before writing the brief
  that needs it.
- Test suites run in parallel inside each builder, within a budget you
  give. The next section says how.

## Machine profile and parallel budget

Nobody runs tests at the machine's maximum: three builders doing so on one
laptop are slower than three at a third each, and a saturated machine gives
the judge false layout-shift numbers. You measure once and share.

1. **Profile at intake**: `powershell -ExecutionPolicy Bypass -File
   tools/machine-profile.ps1 -Builders N -Judges M` (Windows) or
   `tools/machine-profile.sh --builders N --judges M` (Linux, macOS), with the number of owner sessions and judge browsers that will
   run at the same time. Paste the block in `STATE.md` under `## Machine`.
   On macOS the script reads available memory from `memory_pressure`, not
   from free pages (which are nearly always few). On Apple Silicon it shows
   how many cores are fast and how many are slow; it counts them all, so
   trust the measured gate durations over the core count.
2. **Reserves** the script takes off the top: 2 logical cores for the OS,
   you and the editor, and 4 GB that cap what is usable (they are already in
   use, so they are not subtracted again from free memory); 2 cores and 3 GB per judge browser; 1.5 GB
   per builder for its local stack. What is left is split evenly between
   builders; give an uneven split by hand when one slice is e2e-heavy.
3. **Per-tool values** from the per-builder share (the gates run one after
   another, so each tool may use the whole share): Gradle forks = the
   smaller of cores / 2 and RAM / 1.5 GB; JUnit parallelism = cores; Vitest
   workers = cores − 1; Playwright workers = the smaller of cores / 2 and
   RAM / 1 GB, capped at 4. Settings and where they live:
   `house/test-speed.md`.
   When the sessions asked for leave under 2 cores or 2 GB per builder, the
   script says so: nothing will run in parallel. Run fewer sessions at once
   or queue the judges, rather than starting them all at a budget of 1.
4. **Write the budget** in the project's `CLAUDE.md` and in the `Budget`
   line of every brief (`templates.md`). The configuration reads it from the
   `ATELIER_*` environment variables, so changing a number never touches a
   file in a builder's scope.
5. **Measure the gain.** Gate lines in `STATE.md` carry durations. If the
   parallel suite is not faster, the bottleneck is the database or the disk;
   add nothing until that is seen.
6. **Re-profile** when the owner starts heavy work on the machine, when a
   judge batch starts or ends, or when gate durations jump by half. Send the
   new values to the builder sessions by message.

A test that passes alone and fails in parallel is an isolation bug of the
test. It is fixed, never serialised or retried into green
(`house/test-speed.md`).

## Usage windows

A plan with a rolling usage window stops every agent at once when it is
spent. Plan heavy rounds at the start of a window, keep the resume point on
disk, and when a window ends mid-round let the running evaluation finish
rather than discarding half of it. Subscription plans also have a weekly
cap that stops everything until it resets, whatever is left in the current
window: check it at intake (`/usage` in Claude Code) and size the batch to
it, not only to the day.
