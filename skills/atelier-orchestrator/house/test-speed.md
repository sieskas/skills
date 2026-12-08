# Test speed: parallel runs within a budget

Gates are run many times a round. Running them in parallel is the cheapest
speed-up there is, as long as the machine is shared fairly and no test is
serialised to hide a bug. The orchestrator measures the machine and gives
every builder a budget (`loop/cost-and-speed.md`, "Machine profile and
parallel budget"); the project's test configuration reads that budget from
the environment, so one setting serves every session.

## The rule

- **The budget comes from the brief.** A builder runs within the cores and
  memory it was given, never at the machine's maximum. Two builders at full
  throttle on one laptop are slower than two at half, and the judge's
  layout-shift numbers become noise.
- **A test that fails only in parallel is a bug**, of isolation (shared
  database rows, a static, a fixed port, a file name). Fix the isolation.
  Never mark it serial, never retry it until it passes.
- **Every run is timed.** The gate line in `STATE.md` carries the duration
  (`unit 64/64 in 41 s`). If the parallel suite is not faster than the
  serial one, the bottleneck is the database or the disk, not the CPU: look
  there before adding workers.
- **One tool at a time inside a builder.** The gates run in order, so each
  tool may take the whole per-builder budget; the budget is per session, not
  per tool.

## The four numbers

The profile gives four numbers, named after the default stack's tools but
meaning the same thing in every stack. Each stack file (`stacks/`) says
which setting reads which.

| variable | means | typical reader |
| --- | --- | --- |
| `ATELIER_GRADLE_FORKS` | heavy processes at once, each with its own database or schema (1 to 1.5 GB each) | Gradle test forks, pytest-xdist or Django `--parallel`, paratest processes, `dotnet test` assemblies |
| `ATELIER_JUNIT_PARALLELISM` | threads inside one process, sharing its memory | JUnit Jupiter parallelism (JUnit 5 and 6) and Cucumber `fixed.parallelism`, `cargo test --test-threads`, xUnit max threads |
| `ATELIER_VITEST_WORKERS` | light workers for unit tests of the web (one core each, little memory) | Vitest, Jest |
| `ATELIER_PLAYWRIGHT_WORKERS` | browsers at once, each 0.5 to 1 GB plus the browser | Playwright, Cypress |

Rules that hold in every stack:

- **A database per heavy process.** Testcontainers with one container per
  process, or a schema or file named after the worker. Two processes on one
  schema is the first cause of "fails only in parallel".
- **A class or module that changes shared state** (the clock, a mock, a
  cache, a feature flag) is tagged isolated or resets it in a `finally`.
- **End-to-end data per worker.** A spec that only reads signs in with the
  plan's seed account; a spec that writes uses the numbered account of its
  worker (`pro`, `pro2`, `pro3`, `pro4`; the seed creates one per plan up to
  the browser cap, see `architecture.md`) or creates what it needs. No spec
  depends on another's rows.
- **The measurer runs after the end-to-end gate, never during it**: it
  reads timings.
- Classes or specs that cannot run concurrently by nature (a migration
  test, a rate limiter) are tagged serial with the reason in the test; the
  tag is for the nature of the test, never for a flaky one.

## What the orchestrator writes in the project

In `CLAUDE.md`, under the build and test commands:

```
Test budget (from tools/machine-profile): ATELIER_GRADLE_FORKS=2
ATELIER_JUNIT_PARALLELISM=4 ATELIER_VITEST_WORKERS=3 ATELIER_PLAYWRIGHT_WORKERS=2
Set by the brief; do not raise it yourself.
```

In every builder brief, the `Budget` line of INPUTS (`templates.md`), with
the same four values, which may differ between builders when the machine is
uneven (a builder that owns the e2e-heavy slice gets more Playwright workers).

## When the numbers change

Re-run the profile when the owner starts something heavy on the machine
(another project's stack, a render, a game), when a judge batch starts or
ends, or when a round's gate durations jump by half. Update the briefs by
message to the builder sessions; they apply the new budget at their next
gate run.
