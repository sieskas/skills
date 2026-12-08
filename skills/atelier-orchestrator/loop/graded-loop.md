# The graded loop

A loop takes one scope (a page family, a feature) from "built" to "clears
the bar", with evidence, in a bounded number of rounds.

## Before round 1

1. **Freeze the grid.** Write `GRID.md` from `templates.md`: scope, tiers,
   viewports, languages, criteria with anchored scores (what a 10, 8, 5 and 2
   look like), the bar, the round limit. Split the criteria in two columns:
   *measured* (a script decides) and *judged* (a person would have to look).
   The grid does not change during the loop. An owner's rubric is read, never
   edited.
2. **Baseline.** Run the measurer on the untouched build and save
   `round-0.md`. Without it nobody can tell progress from noise.
3. **Check what is inherited.** Run the gates on a clean copy of the base
   commit. A failure that exists there is inherited: record it, decide who
   fixes it, and do not let it be blamed on the round.

## One round

```
builder fixes  →  gates  →  snapshot  →  measure  →  judge  →  round-N.md  →  stop rule
```

1. **Builder** fixes the open defects, worst severity first, and commits.
2. **Gates** all green (`house/quality-bar.md`). A red gate ends the round
   here; there is nothing to grade.
3. **Snapshot** the commit and serve it on its own port. Write the commit
   hash at the top of `round-N.md`.
4. **Measure** (`atelier-evaluator`, measurer role). The script fills every
   measured criterion and lists the pages that fail one. This costs seconds
   and no judgement.
5. **Judge** (judge role), only on:
   - pages whose files changed in this round (map the diff to routes),
   - pages the measurer flagged,
   - one unchanged page as a control, a different one each round.
   The judge gets the grid, the measurement JSON and the URL. Not the code,
   not the builder's notes, not the previous scores.
6. **Record.** `round-N.md`: scores per page and tier, defects with
   severity, evidence, what moved since the last round. Update `STATE.md`.
7. **Stop rule** below.

While the judge works, the builder may start on defects the measurer already
proved. It may not touch the snapshot.

## The last round

When a round clears the bar on what was judged, run the full version once:
every page, every tier, the full viewport matrix, two judges who do not see
each other's notes, plus the reader role on pages with a comprehension
criterion. Scores are averaged; a gap of 3 or more between the two judges on
one cell is looked at, not averaged away.

## Stop rule

After each round, in this order:

1. Bar cleared on the full version: done.
2. Round limit reached: stop, write what is still open, hand to the owner.
3. A defect reported in round N-1 is back in round N with no measured
   progress, even in another form: write `ESCALATION.md` and stop. The cause
   is structural (content, a decision, a conflicting rule) and another round
   will not move it.
4. A previously passing criterion regressed: revert the change that caused
   it before doing anything else.
5. Otherwise: next round.

## Severity

Nielsen Norman Group scale. 0 not a problem, 1 cosmetic, 2 minor, 3 major,
4 must be fixed before anyone outside sees it. A defect names the page, the
tier, the viewport, the screenshot and what exactly is cut, empty, hidden or
wrong. "Looks dated" is not a defect.

## What a round file contains

- commit graded, port, date, who judged;
- gates and their numbers;
- the measured table (generated);
- the judged table, with one line of evidence per cell;
- defects, worst first;
- recurring defects and whether they progressed;
- what could not be tested.
