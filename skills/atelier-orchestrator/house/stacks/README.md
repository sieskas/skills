# Stacks

One file per framework: how it follows the house rules of
`../architecture.md` and `../test-speed.md`, with the tools, the settings
and the traps that cost a round. The rules are the house's; a stack file
only says where each one lives in that stack.

| file | use it for |
| --- | --- |
| `java-spring.md` | the default backend |
| `react-vite.md` | the default web, pages behind a sign-in |
| `nextjs.md` | a web that renders on the server (public site, search engines) |
| `django.md` | a Python backend, or an admin-heavy product served by templates |
| `laravel.md` | a PHP backend, or one deployable with Inertia |
| `laravel-rust.md` | a Rust backend with the Laravel conventions (beta since December 2026) |
| `aspnet-core.md` | a .NET backend |
| `databases.md` | which database, and the rules shared by all, indexes first |
| `postgres.md`, `sqlite.md`, `mongodb.md` | the engine chosen |

## Choosing

At intake. The owner names the stack or the orchestrator proposes the
default; the choice is a line in `CLAUDE.md` ("Stack: `java-spring` +
`react-vite` + Postgres"), and the project copies the matching files into
`docs/house/stacks/` with the rest of `house/`. A stack not in this list
gets a file written on the same template before the first brief.

## What every file has

Stack table, layout, the house rules in that stack's terms (layers,
persistence, migrations, endpoint protection, entitlements, clock, ports,
errors, configuration, seed), tests with the parallel budget mapping,
gates in order, traps that cost a round. Keep them around 120 lines, 150
at most; a longer file is retelling the framework's documentation. Each
file was checked against the official docs in December 2026; a claim that
names a version is dated by that.
