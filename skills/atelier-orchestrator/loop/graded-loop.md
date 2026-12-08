# The graded loop

A loop takes one scope (a page family, a feature) from "built" to "clears
the bar", with evidence, in a bounded number of rounds.

In the finishing phase each page has its own owner session and its own
judge session, so the loop below runs per page: a page that clears the bar
stops, the others continue, and the round limit counts per page. The shared
base has one owner that serves every page's requests between snapshots.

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

1. **Owner** (the feature's builder, or the page's owner when finishing)
   fixes the open defects, worst severity first, and commits.
2. **Gates** all green (`house/quality-bar.md`). A red gate ends the round
   here; there is nothing to grade.
3. **Snapshot** the commit and serve it on its own port. Write the commit
   hash at the top of `round-N.md`.
4. **Measure** (`atelier-evaluator`, measurer role, with `--previous` on
   the last round's output). The script fills every measured criterion,
   lists the pages that fail one and the pages whose files changed but
   whose screens did not. This costs seconds and no judgement. An unchanged
   page is not judged: find out why the fix is not on the screen first.
5. **Judge.** One judge session per page, only for:
   - pages whose files changed in this round (map the diff to routes),
   - pages the measurer flagged,
   - one unchanged page as a control, a different one each round.
   Each judge gets the grid, its page's slice of the measurement JSON and
   the URL. Not the code, not the builder's notes, not the previous scores,
   not the other judges' files. It writes `round-N/<page>.md`. Two judges
   run at a time; the others wait.
6. **Record.** You assemble `round-N.md` from the page files: scores per
   page and tier, defects with severity, evidence, what moved since the last
   round. Update `STATE.md`.
7. **Stop rule** below.

While the judges work, the builder may start on defects the measurer already
proved. It may not touch the snapshot.

## The last round

When a round clears the bar on what was judged, run the full version once:

- a page judge on every page, every tier, the full viewport matrix;
- one **consistency judge** that visits all pages in one session and looks
  only at what a page judge cannot see: the same control behaving or looking
  different from page to page, vocabulary that changes, states designed on
  one page and missing on another, navigation that loses the reader;
- the reader role on pages with a comprehension criterion.

## Keeping judges comparable

A judge per page sees more, but two judges do not score alike by default.

- The grid's anchors (what a 10, 8, 5 and 2 look like) are the reference;
  a score without the anchor it matches is rejected.
- Every judge scores the same **calibration page** first, a page already
  scored in round 0. A judge more than 2 points away from the reference on
  a criterion is told so once and rescores; you note the offset.
- The measured criteria are identical for everyone because the script
  decides them.
- On the last round, a page whose score moved by 3 or more without a change
  in its files is judged a second time by a fresh session.
- **The owner audits the judges.** Once per loop, give the product owner
  five judged cells with their screenshots and ask for their own score. A
  judge that agrees with itself is not thereby right; where the owner
  differs by 2 or more, add that case to the grid's anchors as an example.
  Pick the cells where it matters: scores at the bar, and cells where two
  judges disagreed. Model judges lean lenient, and lean toward work like
  their own; a judge of the same model as the builder is the case to watch.
- Re-run the calibration page whenever the judge's model changes. A new
  model is a new instrument.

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

## After the loop

A loop that only leaves a score has taught nothing. Before closing it:

- **Codify the recurring defects.** A defect that came back in two rounds,
  or that appeared on two pages, becomes a line in `house/ui-rules.md`, a
  check in the measurer, or a step in a recipe, so the next loop starts
  without it. Write it in the round where it is understood, not later.
- **Write what the first round should have had.** From the round files,
  list what the builders would have done from the start had they known;
  that list is the next brief's "Already ruled out" and the seed of a
  recipe when the same kind of product comes again.
- **Record the cost**: rounds, minutes, tokens, against the gain in score,
  in `STATE.md`. The next grid's round limit and budget come from there.
- **Tag each round-1 defect with its cause** in `STATE.md` under `## Retro`;
  the batch retrospective (`loop/retro.md`) reads it.

## Severity

Nielsen Norman Group scale. 0 not a problem, 1 cosmetic, 2 minor, 3 major,
4 must be fixed before anyone outside sees it. Severity weighs how often the
problem is met, how much it costs the reader, and whether they can get
past it once they know. A defect names the page, the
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
