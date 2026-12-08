# Laravel Rust

Laravel's own Rust framework (laravel.com/rust): the Laravel conventions,
routing, models, migrations, queues, mail, auth, Inertia, scheduler and
console, written in idiomatic Rust on Axum and Tokio, fully async, shipped
as one compiled binary. Announced by Taylor Otwell on 1 December 2026 and
**in beta, version 0.x**: the API and the configuration may change before
1.0. The house uses it when a team that knows Laravel wants Rust's binary,
memory and latency; the ADR that picks it names the beta and plans the
upgrades. The PHP rules are in `laravel.md`; the two files share their
vocabulary on purpose.

## Stack

| piece | choice |
| --- | --- |
| toolchain | Rust 1.99 or newer (rustup), stable; `cargo clippy -D warnings`, `cargo fmt --check` |
| frame | crate `laravel-rust` with the `database-postgres` feature; the `laravel` CLI (`laravel new <app> --rust`, `laravel dev`) |
| persistence | the framework's models (`#[model]`, `#[belongs_to]`, `#[has_many]`), its schema builder and migrations in Rust; Postgres (default), SQLite or MySQL by feature |
| validation and authorization | `#[laravel::input]` structs with `#[validate(...)]` and a mandatory authorization (`anyone`, `authenticated` or an `authorize` fn): a handler without one does not compile |
| web | Inertia with the house React front, or the framework's views; Vite started by `laravel dev` |
| jobs | `Queueable` structs with a `#[job]` block; database, Redis or SQS queue |
| contract | the framework's typed routes (`route!(posts::show, &post)`); the OpenAPI document generated from the handlers' input and output types, or by hand until the framework exposes one (ADR) |
| tests | `#[laravel::test]` (an isolated in-memory app with a controllable clock and fakes), `cargo nextest` as the runner, `cargo-mutants` for mutations |
| local run | `laravel dev` (app, worker and Vite on 127.0.0.1:8000) with the house Compose for Postgres and the mail catcher |

## Layout

```
backend/
  Cargo.toml, .env
  src/app.rs                  the application: routing, middleware, health check (.health("/up"))
  src/routes/{web,api,channels}.rs
  src/http/handlers/<feature>/   one module per feature: handlers, inputs, responses
  src/<feature>/              models, actions (the business), policies, jobs of one feature
  src/shared/                 clock, entitlements, errors, ports to external systems
  src/config/
  database/migrations/        Rust files, compiled into the binary
  resources/views/            when the framework renders pages
  storage/app/
```

The framework's default puts handlers under `src/http/handlers/`; the
house adds one module per feature for the business (actions, models,
policies) so a handler stays thin: validate through its input struct, call
an action, return a response. Dependencies between feature modules go
through `shared` or an action's public function; `cargo-modules` or a
grep in the gate refuses `use crate::<other feature>::models`.

## Rules of the house, in Laravel Rust terms

- **Layers**: handler → action → model and ports. A model never leaves as
  JSON; a response struct does. Relations are loaded with `with()`, never
  lazily: the framework has no hidden lazy loading, so an N+1 is a missing
  `with()` and a test on each list endpoint counts queries through the
  framework's query log or `tracing`.
- **Persistence through the models and the schema builder**; `db::query!`
  (bound parameters) only where an ADR allows it. Transactions on Postgres
  and SQLite for multi-table writes.
- **Migrations** are Rust files in `database/migrations/`, compiled in,
  never edited once applied; `migrate` runs on the binary without the
  sources, so the deploy step is the binary itself, once, not one per
  instance.
- **Endpoint protection**: the compiler enforces that every input has an
  authorization. The house forbids `anyone` outside `routes/web.rs` public
  pages: a test lists the routes whose input is `anyone` and compares with
  the public list in `docs/house/`. Policies live with the feature.
- **Entitlements**: a `PlanPolicy` in `shared` reads the plan's rights from
  the database; actions take the reader's scope; model queries filter on
  it. Cache keys include the account.
- **Clock**: the framework's controllable clock in tests; production code
  asks the injected clock, never `std::time::SystemTime::now()` or
  `chrono::Utc::now()` directly (clippy `disallowed_methods`).
- **Ports**: traits in `shared`, synthetic implementations chosen by
  configuration under the local environment; synthetic data flagged in the
  responses.
- **Errors**: domain errors as enums (`thiserror`), mapped once to problem
  details; no `unwrap()` outside tests (`clippy::unwrap_used`).
- **Blocking work** (bcrypt is already on Tokio's blocking pool) goes
  through `spawn_blocking`; nothing synchronous on the async runtime.
- **Configuration**: `.env` locally only, typed config in `src/config/`,
  secrets from the environment; `secrecy` for values that must not be
  logged.
- **Seed**: a console command reads `accounts.csv`, refuses when the app
  URL is not local, behind `SEED_ENABLED`.
- **Health**: `/up` through `.health("/up")`, used by Compose and the
  measurer's ready check.

## Tests

- **`#[laravel::test]`** for handlers and actions: the isolated app, fakes
  for mail, queue and ports, the fixed clock; as each plan and as a
  visitor.
- **Protection tests** over the route list and the input authorizations.
- **Mutations** with `cargo-mutants` on the actions of the core features,
  60 % caught or more, on the slice's final commit.
- **Parallel budget** (`test-speed.md`): `cargo nextest run --test-threads
  $ATELIER_JUNIT_PARALLELISM`; the framework's tests run in memory, so the
  database is the shared resource: one database or schema per test
  process, named after the worker, until the framework documents its own
  parallel scheme (not documented in the beta). `cargo build -j
  $ATELIER_GRADLE_FORKS`.

## Gates in order

`cargo fmt --check && cargo clippy --all-targets -D warnings` → `cargo
nextest run` → `cargo build --release` (size noted) → migration dry run on
a fresh database → the protection list → front gates.

## Traps that cost a round

- Treating the beta as 1.0: pin the exact version in `Cargo.toml`, read the
  changelog at every bump, one commit per upgrade with the full suite.
- A `MutexGuard` or a connection held across an `.await`
  (`clippy::await_holding_lock`).
- Business in a job's `handle` that is not also an action: untested, and
  the model it receives is reloaded by primary key, so stale assumptions
  about its fields.
- Public pages in `routes/api.rs`: the API group is authenticated by
  construction; a public endpoint is a web route with its reason.
- Compile times: a workspace with the business in its own crate keeps a
  handler change from rebuilding everything; `sccache` within the budget.
