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
5. The names of the local seed accounts, one per plan and role (default:
   login and password equal to the plan's name, a second member with a 2).

## Scope of this batch

6. Which pages or features are in, and which are explicitly out?
7. What is the one moment that should make a first-time visitor stop?
8. Mandatory for every SaaS, not a question: the public REST API with its
   Swagger page, the MCP server (`recipes/public-api-and-mcp.md`) and the
   in-app assistant (`recipes/assistant.md`). Ask only what they cover in
   v1 (which resources, which plans include them). Then, which optional
   features does the owner ask for: reports, accounts and settings, custom
   fields and feature modules, the tenant admin, the vendor's superadmin?
   Each has a recipe (`recipes/`). An optional recipe applies only when
   the owner asked for its feature; none is built by default, and the
   orchestrator does not add one on its own. It may suggest one, once,
   with its cost.

## Stack and house rules

9. Which stack: the default (`java-spring` + `react-vite` + Postgres) or
   another from `house/stacks/` (Next.js, Django, Laravel, Rust, ASP.NET
   Core; SQLite or MongoDB)? If none fits, why, and the stack file is
   written before the first brief.
10. Any rule stricter than the house (a licence, a naming rule, a
   persistence rule)? Two rules are already the house's and are not asked:
   all code in English, and no comment in code (git, the ADRs and the
   Markdown documents are the only documentation). Say them back to the
   owner at intake so the documents' language, which is theirs to choose,
   is not confused with the code's.

## Quality bar

11. The bar (default: 8 on every criterion, no open defect of severity 3 or
    4) and the round limit (default: 4).
12. Viewports that matter most (default core: 1440×900, 820×1180, 390×844;
    full matrix on the last round).
13. Who owns the rubric? A rubric written by the owner is read-only for
    every agent.

## Autonomy and money

14. What may be done without asking: local commits (default yes), merges
    between local branches of this batch (default yes), push (default no),
    anything on a shared environment (default no).
15. Is the product large enough for a finishing phase with one owner per
    page (default: yes from about six pages; under that, each feature owner
    finishes its own pages)?
16. Token and time budget for the batch, and what to cut first if it runs
    short (default: drop the consistency judge's full matrix, then the
    control page, never the gates).
17. When the owner is away: stop at the first escalation, or park it and
    continue on what does not depend on it (default: park and continue).

## Machine

18. Which ports and stacks already run and must not be touched?
19. Is a visible browser acceptable while the owner works on the machine?
20. What else will run on the machine during the batch (another project's
    stack, a render, a game)? The machine profile subtracts it before
    sharing cores and memory between sessions (`loop/cost-and-speed.md`).

Write the answers in `docs/house/INTAKE.md` in the project. Every later
brief points to it instead of repeating it.
