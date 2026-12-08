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
| A round graded on the wrong build | fixes not deployed | snapshot by commit hash |
| An agent stalled for an hour | usage limit, hung browser | timestamped lines in `STATE.md`; check when a step is late |
| Opus for mechanical work | captures, greps, gate runs | Sonnet for measurer, reader and gate runs |
| Briefs that retype the project | context paid at every spawn | point to `docs/house/`, the grid and `STATE.md` |
| Full end-to-end suite after each small fix | slow gate in the inner loop | changed specs in the loop, full suite before grading |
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
| plan, decide, verify | Fable |
| code, tests, design-heavy fixes | Opus |
| judging what a screen is like to use | Opus |
| running scripts, capturing, summarising gate output, comprehension reads | Sonnet |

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
- **Architecture rules as tests** (ArchUnit, ESLint boundaries), so the
  judge of code does not spend tokens on what a rule can check.
- **Flaky policy.** Fails once in the suite and passes alone: record it.
  Fails twice in a row: it is a bug, fix it before grading.
- **Inherited-failure check.** Before blaming a round, run the failing spec
  on a clean copy of the base commit.
- **Mutation testing on the core rules** (PIT, 60 % or more on the packages
  that hold business rules). Coverage alone says the code ran, not that a
  test would notice a change.

## Parallelism that works

- The builder starts on measured defects while the judge is still judging.
- Features build in parallel, one builder session each, three at most.
- Page judges run two at a time. A third browser on a laptop costs more in
  slowness than it saves, and slow pages produce false layout-shift numbers.
- Long steps first: start the build or the seed before writing the brief
  that needs it.

## Usage windows

A plan with a rolling usage window stops every agent at once when it is
spent. Plan heavy rounds at the start of a window, keep the resume point on
disk, and when a window ends mid-round let the running evaluation finish
rather than discarding half of it.
