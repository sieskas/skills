# Retrospective: what the batch teaches the pack

A batch ends with a report for the owner. It also ends with a
retrospective for the pack, written by you, once, before the sessions are
archived. The report says what the product does; the retrospective says
what the next batch should cost less. Without it every batch pays for the
same lessons.

Nothing here is automatic. The pack does not rewrite itself from a
transcript: it is edited by hand, from numbers, with the owner's agreement,
and every rule added has a reason and an exit. Tools that patch skills
from session logs end up with rule files that only grow; the measure that
matters to them, how often a person had to step in, is the one they do not
count.

## When

Three rhythms, not one:

- **As it happens**: the counting. An owner intervention, a round's cost,
  a round-1 defect's cause are one line in `STATE.md` the minute they
  occur. Nothing is reconstructed later.
- **After each graded loop**: the codification (`graded-loop.md`, "After
  the loop"). A defect that came back becomes a rule or a check while the
  round files are fresh.
- **At the end of the batch**, after the final verification and before the
  sessions are archived: this retrospective. A batch is what went through
  intake, the loops, integration and verification together, usually one
  to three days of work. A single feature has too few rounds for its
  numbers to mean anything; a whole project is too late, the lessons would
  have paid for themselves two batches earlier. A batch that runs over a
  week gets an interim pass at each integration.

Not at the end of a day: a day cuts a loop in the middle, and the numbers
of half a loop compare with nothing.

## Three numbers per batch

Kept in `STATE.md` under `## Retro`, filled as the batch runs, not
remembered at the end.

| number | what counts | where it comes from |
| --- | --- | --- |
| owner interventions | a question you had to ask outside intake, a correction, a "redo", a decision escalated | one line each in `STATE.md` when it happens |
| cost per round | minutes and tokens, per round, per session | the round durations table |
| rounds to the bar | per page or feature, counting round 0 | the round files |

A fourth is read from the last three: **where the first round failed**.
Each round-1 defect is tagged with its cause: a house rule missing, a rule
present and not followed, a brief that did not say, a judge who disagreed
with the owner, a decision only the owner could take.

## The questions

Answer each in a line or two, with the number behind it.

1. **What did the owner have to say that the pack should have known?**
   Every intervention is either an intake question missing from
   `loop/intake.md`, a rule missing from `house/`, or a decision that is
   theirs by nature. Only the last is left alone.
2. **Which defects came back?** A defect seen in two rounds or on two pages
   is a candidate rule; one that was already a rule is a brief or a gate
   problem, not a rule problem. Adding a second sentence to a rule nobody
   followed does not make it followed: make it a test or a measurer check.
3. **Which round was paid for nothing?** A round whose score did not move
   had a cause: content decision not escalated, wrong build, judge drift,
   a builder on a wall. Name it and the rule that would have ended it a
   round earlier.
4. **What did the judges and the owner disagree on?** From the owner's
   audit of five cells: a gap of 2 or more is a missing anchor in the grid
   template, or a criterion that measures taste.
5. **What was read and not used?** A house file a builder read and never
   needed in the batch is a candidate for moving out of the default brief,
   into a recipe loaded on demand.

## What changes, and what is retired

Every change to the pack from a retrospective carries, in its commit
message, the batch and the number that motivated it. Four kinds:

- **A rule added** to `house/`: one line, with what it prevents. It gets
  a date.
- **A check added** to the measurer or a gate, when a rule exists and was
  not followed. A rule that can be checked by a script is not left to
  prose.
- **A question added** to `loop/intake.md`, when an owner intervention
  could have been an answer at the start.
- **A rule retired**: a house rule that no round of the last three batches
  violated, and that the model follows without being told, is moved to
  the retired section at the bottom of its file with the date. It can come
  back. A pack that only grows is read less with every batch.

Then the pack's own test: the next batch's three numbers against this one.
A rule that did not move a number in two batches is a rule to question.

## What is not done

- No rule is written from a single occurrence, unless its cost was a
  round or more.
- No rule says "always" or "never" without the case it comes from.
- Nothing from a transcript enters the pack as text: the retrospective
  reads `STATE.md`, the round files and the handoffs, which are written by
  the sessions on purpose, not the sessions' conversations.
- The retrospective is not a report on the product, and never names the
  owner's data, accounts or figures.
