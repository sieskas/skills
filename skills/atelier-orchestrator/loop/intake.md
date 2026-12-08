# Intake: every question, once

The owner answers in one sitting, then leaves. Ask with the question tool
when there is one, four questions at a time, each with a recommended answer
first. Skip a question the request or the repository already answers, and
say which default you took.

## Product

1. Who pays, and what do they do with it in their first five minutes?
2. Which plans exist, and what does each one see? What does a visitor who is
   not signed in see?
3. Which data is real, which is synthetic, and what must never leave the
   system (per plan, per account)?
4. Which languages, and which is the default?

## Scope of this batch

5. Which pages or features are in, and which are explicitly out?
6. What is the one moment that should make a first-time visitor stop?
7. Does the batch include reports, accounts and settings, an assistant, an
   API? Each has a recipe or a cost; name them now.

## Stack and house rules

8. Does the project keep the default stack (`house/architecture.md`)? If it
   departs from it, where and why?
9. Any rule stricter than the house (no comments, a licence, a naming rule,
   a persistence rule)?

## Quality bar

10. The bar (default: 8 on every criterion, no open defect of severity 3 or
    4) and the round limit (default: 4).
11. Viewports that matter most (default core: 1440×900, 820×1180, 390×844;
    full matrix on the last round).
12. Who owns the rubric? A rubric written by the owner is read-only for
    every agent.

## Autonomy and money

13. What may be done without asking: local commits (default yes), merges
    between local branches of this batch (default yes), push (default no),
    anything on a shared environment (default no).
14. Is the product large enough for a finishing phase with one owner per
    page (default: yes from about six pages; under that, each feature owner
    finishes its own pages)?
15. Token and time budget for the batch, and what to cut first if it runs
    short (default: drop the consistency judge's full matrix, then the
    control page, never the gates).
16. When the owner is away: stop at the first escalation, or park it and
    continue on what does not depend on it (default: park and continue).

## Machine

17. Which ports and stacks already run and must not be touched?
18. Is a visible browser acceptable while the owner works on the machine?

Write the answers in `docs/house/INTAKE.md` in the project. Every later
brief points to it instead of repeating it.
