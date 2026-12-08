# Templates

## Brief for a builder or an evaluator

A brief is the only context the agent has. Point to files; do not retype
them.

```markdown
GOAL
<one paragraph: what exists when this is done, and for whom>

DEFINITION OF DONE
- <observable result 1>
- <observable result 2>
- every gate in docs/house/quality-bar.md green on the final commit
- STATE.md says where things stand and what was not verified

FEATURE QUESTIONS (the orchestrator answers each one here; "none" is an answer)
- Concurrency: what happens when two users, or one user's retry or double
  click, do this at the same time? Which unique constraint, optimistic lock
  or idempotency key makes the second one harmless? Which test fires the
  same write twice in parallel and asserts one effect?
- Load and parallelism: is this feature heavy? Signals: it touches many
  rows or files at once, calls an external system per item, runs on a
  schedule or for every request, is triggered by many users at the same
  time, builds a report or an export, or takes more than a second. If any:
  what leaves the request (job, queue, batch of <n>), how the work is split
  and bounded (workers, backpressure, timeout), how a job is idempotent and
  resumable, what the user sees meanwhile (progress, partial result), and
  the number that defines success (rows per second, p95, concurrent users)
  that the load test checks.
- External calls: which ones, with which timeout, retry, circuit breaker
  and fallback (docs/house/architecture.md, "Ports")? What does the screen
  show when the breaker is open?
- Access: which plan, which account sees this; which test proves the others
  do not?
- Observability: which log line, metric or health entry shows it working
  or failing in production?
- Data: which migration, which data must never leave, what is deleted when
  the account is?

INPUTS
- Rules: CLAUDE.md, docs/house/, docs/adr/
- Scope: <files or folders you own>. Do not edit anything else.
- Grid: <path>, read-only. Rubrics owned by the product owner are read-only.
- Stack: <compose project>, ports <...>. Do not touch other stacks.
- Budget: <n> cores, <n> GB. ATELIER_GRADLE_FORKS=<n> ATELIER_JUNIT_PARALLELISM=<n>
  ATELIER_VITEST_WORKERS=<n> ATELIER_PLAYWRIGHT_WORKERS=<n>. Do not exceed it.
- Already ruled out: <what was tried and why it failed>
- Handoff: <handoffs/<previous session>.md, when you replace a session>

OPERATING RULES
- You own the quality and coherence of what you touch, not only the diff.
- Keep going until the definition of done holds. Stop only for a decision
  that belongs to the owner; write it in STATE.md and continue on what does
  not depend on it.
- Verify real results (tests, build, a browser) before you say done.
- Needs no approval: retrying an idempotent command, re-running a gate,
  restarting your own local stack, installing a dependency the stack file
  names. Needs the owner: a destructive change on shared data, a new
  dependency outside the stack file, a change to the grid or a threshold.
- Do not weaken a test, a threshold or the grid.
- Add a timestamped line to STATE.md at each step.
- Commit locally, messages starting with <prefix>. Never push.
- One browser at a time. Close it between scripts.

REPORT
Ten lines or fewer: what changed, the commit, gate results with numbers,
what you did not verify, what you recommend next. Logs, screenshots and
measurements stay on disk; name their paths.

HANDOFF
Before you close, write handoffs/<your session name>.md: conclusion,
evidence (paths), open questions, invalidated paths (loop/context.md).
```

## GRID.md

```markdown
# Grid: <scope>

Frozen for this loop. Bar: 8 on every criterion for every page and tier, no
open defect of severity 3 or 4. Round limit: 4.
Budget per round: <minutes> of builder time, <tokens or generations if a
paid tool is used>. Over budget: the round ends where it is and is graded
as is; the overrun goes in `STATE.md` under round durations.

## Scope
Pages: ...   Tiers: ...   Languages: ...
Viewports, core: 1440×900, 820×1180, 390×844
Viewports, full: + 1280×720, 1860×850, 1920×1080, 2560×1300, 200 % zoom

## Measured criteria (script decides)
| id | criterion | 10 | 8 | 5 | 2 |
| m1 | horizontal overflow | none | none | at one extreme viewport | at a core viewport |
| m2 | layout shift (CLS) | < 0.02 | < 0.1 | < 0.25 | ≥ 0.25 |
| m3 | empty share of the first screen (and of each screen on a landing page) | < 25 % | ≤ 35 % | ≤ 55 % | > 55 % |
| m4 | blocks cut by the first screen's edge (every screen on a landing page) | 0 | 1, not a title | several | main block cut |
| m5 | small tap targets on phone | 0 | ≤ 2 | ≤ 6 | more |

## Judged criteria (a person would have to look)
| id | criterion | 10 | 8 | 5 | 2 |
| j1 | understood in five seconds | ... |
| j2 | hierarchy and finish | ... |
| j3 | ergonomics and feedback | ... |
| j4 | the moment that makes people stop | ... |

## Personas
<who uses it, played in turn>
```

## STATE.md

```markdown
# State: <loop>

Resume point: round <N>, step <builder | gates | snapshot | measure | judges>,
commit <hash>, snapshot on port <P>.

## Machine
<block printed by tools/machine-profile: cores, RAM, concurrent sessions,
budget per builder>

## Log
- 14:02 round 2 fixes committed <hash>
- 14:20 gates green: backend 212/212 in 48 s, unit 64/64 in 12 s, e2e 98/98 in 3 min 10 s, bundle 141/150 KB
- 14:24 snapshot served on 4300
- 14:31 measurer done, 6 pages flagged

## Sessions
| name | id | role | scope | state | last report |
| --- | --- | --- | --- | --- | --- |
| reports | <id> | feature owner | feature: reports | merged, resumable | 13:40 merged |
| base | <id> | base owner | layout, header, components, theme | working | 14:05 header request served |
| page-settings | <id> | page owner | /settings | working | 14:02 fixes committed |
| judge-settings | <id> | page judge | /settings | queued | |

Phase: <building | finishing | last round>. Pages cleared: <...>.

## Inherited
<failures that exist on the base commit, and who fixes them>

## Open decisions for the owner
<parked escalations>

## Round durations
<round, minutes, tokens if known>

## Retro
Owner interventions (one line each, when it happens):
- 15:10 question: which plan sees the export button (intake gap)
- 16:40 correction: dates in the reader's time zone, not UTC (house rule missing)
Rounds to the bar: <page or feature: N>
Round-1 defects by cause: <rule missing | rule not followed | brief silent | judge vs owner | owner's decision>
```

## ESCALATION.md

```markdown
# Escalation: <one line>

Problem: <what does not move, with the numbers>
Seen in: round <N-1> and round <N>
Tried: <what, and what it changed>
Cause: <why another round will not fix it>

Options
1. <option> — cost, what the reader gains and loses
2. <option> — ...
3. Accept as is — what stays below the bar

Recommendation: <one option and why>
Loop stopped at commit <hash>. Nothing else is blocked / these steps are
blocked: <...>
```
