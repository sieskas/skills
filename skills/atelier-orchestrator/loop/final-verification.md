# Final verification

Done by the orchestrator itself, on the integrated commit, before the
application branch moves. Judges graded pages; this checks the whole, and
it is the last moment to find what only exists once everything is merged.

You do this yourself. A session's report is not evidence here.

## 1. The commit

- One commit, named in the report. Every branch of the batch is merged into
  it; `git log` shows them.
- The working tree is clean. Nothing untracked that the build depends on.
- Build the stack from that commit, on its own ports. Not a dev server left
  running from earlier.

## 2. Every gate, again

Run them all on the integrated commit and write the numbers: backend tests,
typecheck and lint, web unit tests, build and first-load weight against the
ceiling, translation keys, full end-to-end suite, the measurer on every
route at the full viewport list.

A gate that was green on each branch can be red on the whole. Compare the
counts with the sum of the branches: a test that vanished in a merge is a
failure even if everything passes.

## 3. A walk in a real browser

As each plan, signed out included, in each language, at desktop and phone:

- arrive, do the main task of every page, change language, go back;
- open every menu, every dialog, every locked control;
- sign up, sign in, sign out, reset a password;
- trigger one e-mail and read it in the mail catcher;
- one empty state, one error state, one slow load.

Look at what the batch did not touch too: the page next to the changed one
is where a shared component breaks.

## 4. What each plan must not see

Tests cover this; check it anyway, with requests, not only with the screen:

- as the lower plan, call the endpoints of the higher plan: refused;
- as one account, ask for another account's data: refused;
- sign out, press Back: nothing of the previous account is shown;
- a paying account sees no price and no upsell, on any page or deep link;
- nothing in the page source, the network tab or the logs carries a value
  the plan may not read.

## 5. Performance against before

On the built application, cold load, compared with the commit the batch
started from: first-load weight, time to the ready marker, layout shift,
requests before readable, and the slowest response to an action of each
page's main task (the interaction-to-next-paint idea; 200 ms or less is
good). A lab run has no real users, so these are comparisons, not field
Core Web Vitals. A regression is reported even when it is under the budget.

## 6. The report

One message, in the owner's language:

- **What passes**, with the numbers.
- **What does not pass**, each with where and how to see it.
- **What was not verified**, and why.
- **Decisions taken alone** during the batch, so the owner can reverse them.
- **What is left**: defects accepted below the bar, follow-ups.

Then, and only then, move the application branch, rebuild the reference
stack and check it answers. Nothing is pushed unless the owner asked.

## 7. Clean up

List what the batch created (scratch worktrees, snapshot servers, demo
stacks, integration branches) and ask before removing any of it. Touch
nothing the batch did not create.
