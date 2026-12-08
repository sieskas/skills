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
| frame | crate `laravel-rust` (MIT; pin the exact 0.x version, read `UPGRADE.md` of `laravel/rust-framework` at every bump) with the `database-postgres` feature; the `laravel` CLI (`laravel new <app> --rust`, `laravel dev`, `laravel route:list --json`) |
| persistence | the framework's models (`#[model]`, `#[belongs_to]`, `#[has_many]`) over SQLx, its schema builder and forward-only migrations in Rust; Postgres (default), SQLite, MySQL or MariaDB by feature |
| validation and authorization | `#[laravel::input]` structs with `#[validate(...)]`: an input must declare `anyone`, `authenticated` or `authorize(Policy::m, route("post"))` or it does not compile. A handler without an input (a GET) has no such guarantee: it needs the `Authenticate` middleware or `user.authorize(...)` |
| web | Inertia with the house React front, or the framework's views; Vite started by `laravel dev` |
| jobs | `Queueable` structs with a `#[job]` block; database, Redis or SQS queue |
| contract | the framework's typed routes (`route!(posts::show, &post)`); no official OpenAPI generator in the beta: a community crate (`laravel-openapi`) or a hand-kept document, by ADR, until the framework ships one |
| tests | `#[laravel::test]` (an isolated app; cache, session and queue in memory; `refresh_database` gives each test a numbered copy of the database, `laravel_test_1`..., rolled back at the end; `app.travel()` and `freeze_time()` for the clock; fakes for mail, queue, HTTP client, events, storage; `app.swap()` for a port), `cargo test` or `cargo nextest`, `cargo-mutants` for mutations |
| local run | `laravel dev` (app, worker and Vite on 127.0.0.1:8000) with the house Compose for Postgres and the mail catcher; `database/seeders` and `migrate:fresh --seed` |

## Layout

```
backend/
  Cargo.toml, .env
  src/app.rs                  the application: routing, middleware, health check (.health("/up"))
  src/routes/{web,api,channels}.rs
  src/http/handlers/<feature>/   one module per feature: handlers, inputs, responses
  src/<feature>/              models, actions (the business), policies, jobs of one feature
  src/shared/                 entitlements, errors, ports to external systems
  src/lib.rs                  lib name `app`; declares every module (an undeclared module is silently ignored)
  src/config/
  database/migrations/        Rust files, compiled into the binary
  resources/views/            when the framework renders pages
  storage/app/
```

The framework's default puts handlers under `src/http/handlers/`; feature
modules (`src/billing/`) are admitted by the docs, and the house uses them
for the business (actions, models, policies) so a handler stays thin:
validate through its input struct, call an action, return a response.
Attribute discovery (`#[model]`, `#[job]`, `#[singleton]`) works in the
modules `lib.rs` declares. Dependencies between feature modules go
through `shared` or an action's public function; a grep in the gate
refuses `use crate::<other feature>::models`. Each new app ships with
`AGENTS.md`, `CLAUDE.md`, `.agents/skills/` and the docs of the locked
version: the house rules are added to them, never against them.

## Rules of the house, in Laravel Rust terms

- **Layers**: handler → action → model and ports. `#[model]` derives
  `Serialize`, so a model can leave as JSON by accident: responses are
  their own structs, and `#[serde(skip)]` hides what must not travel
  (`PasswordHash`, `RememberToken` and `Encrypted<T>` refuse serialisation
  at compile time). Relations are loaded with `with()`; an unloaded one
  panics (`is_loaded()`, `try_loaded()`), but `post.comments()` in a loop
  is still an N+1: a test on each list endpoint counts queries with
  `db::listen`.
- **Persistence through the models and the schema builder**; `db::query!`
  binds parameters but is not checked against the schema at compile time,
  so it is allowed only where an ADR says. `db::transaction` for
  multi-table writes (automatic on Postgres and SQLite, explicit on
  MySQL). `task::spawn` inside a transaction fails; use `laravel::task`
  (`spawn`, `spawn_blocking`), never raw Tokio tasks, which lose the
  framework's context.
- **Migrations** are forward-only Rust files, flat in
  `database/migrations/` (sub-folders are ignored), compiled in, never
  edited once applied: a mistake is a new migration. `./app migrate
  --force` runs from one server, once (there is no lock), in the deploy
  step.
- **Endpoint protection**: every input declares its authorization or does
  not compile; every handler without an input is behind `Authenticate`.
  `api.rs` is only stateless and prefixed `/api`, not authenticated by
  itself: API tokens need a house `RequestGuard` mounted with
  `Authenticate::via::<Guard>()`. A test reads `laravel route:list --json
  -v` (middlewares) and greps the inputs for `anyone`, and compares both
  with the public list in `docs/house/`. Policies live with the feature.
- **Entitlements**: a `PlanPolicy` in `shared` reads the plan's rights from
  the database; actions take the reader's scope; model queries filter on
  it. Cache keys include the account.
- **Clock**: `laravel::now()` and the `laravel::time` types (`Timestamp`,
  `ZonedDateTime`) everywhere, controlled in tests by `app.travel()` and
  `freeze_time()`; `std::time::SystemTime::now()` and chrono are refused by
  clippy `disallowed_methods`.
- **Ports**: traits in `shared`, bound as `#[singleton]` or `#[bind]`
  services and injected as `Inject<dyn Trait>`; synthetic implementations
  chosen by configuration under the local environment, swapped in tests
  with `app.swap()`; synthetic data flagged in the responses.
- **Errors**: domain errors as enums (`thiserror`), mapped once to problem
  details; no `unwrap()` outside tests (`clippy::unwrap_used`).
- **Blocking work** (bcrypt is already on Tokio's blocking pool) goes
  through `spawn_blocking`; nothing synchronous on the async runtime.
- **Guarded calls** (`architecture.md`): `reqwest` `ClientBuilder` with
  `connect_timeout(2s)` and `timeout(5s)`; retries with `backon`
  (`ExponentialBuilder::default().with_jitter()`, 3 attempts; `backoff` is
  abandoned); the breaker as a `tower` layer with `tower-resilience`
  (`CircuitBreakerLayer`, young but active) or `recloser`; `failsafe` is
  dormant since 2024. `tower::limit` as bulkhead. Tests: the `wiremock`
  crate to provoke the open state, `tower-resilience-chaos` to inject
  faults.
- **Configuration**: `.env` locally only, typed config in `src/config/`,
  secrets from the environment; `Password` is redacted in logs by the
  framework.
- **Seed**: a seeder in `database/seeders` reads `accounts.csv`
  (`migrate:fresh --seed`, `seed_once` in tests), refuses when the app URL
  is not local, behind `SEED_ENABLED`.
- **Health**: `/up` through `.health("/up")` answers 200 once booted and
  does not touch the database; a `booted` hook runs `SELECT 1` when
  Compose must wait for Postgres.
- **Deployment**: the binary plus `public/`, `resources/views/`,
  `storage/` (and `bootstrap/ssr/` with Inertia SSR); in a container
  `SERVER_HOST=0.0.0.0` and `trust_proxies`; graceful stop on SIGTERM
  (`SERVER_SHUTDOWN_TIMEOUT`, 20 s); `queue:work` restarted at every
  deploy.

## Tests

- **`#[laravel::test]`** for handlers and actions: the isolated app, the
  fakes, `freeze_time()`, `refresh_database`; as each plan and as a
  visitor.
- **Protection tests** over `route:list --json -v` and the inputs'
  authorizations.
- **Integration in Gherkin**: the `cucumber` crate (cucumber-rs), a
  `[[test]]` with `harness = false` and `World::run()` under tokio, the
  database from `testcontainers-rs`.
- **External HTTP**: the real adapter is tested against the `wiremock`
  crate (`MockServer::start().await` per test, URL injected in the config);
  `httpmock` is the faster-moving alternative. The business code uses the
  fake adapter behind the port.
- **Load**: k6 in TypeScript; Goose when the team wants everything in Rust
  (active again since late 2026).
- **Mutations** with `cargo-mutants` on the actions of the core features,
  60 % caught or more, on the slice's final commit.
- **Parallel budget** (`test-speed.md`): `cargo nextest run --test-threads
  $ATELIER_JUNIT_PARALLELISM`; `refresh_database` gives each test its own
  numbered database, so the database user must be allowed to create
  databases. `cargo build -j $ATELIER_GRADLE_FORKS`.

## Gates in order

`cargo fmt --check && cargo clippy --all-targets -D warnings` → `cargo
nextest run` → `cargo build --release` (size noted) → `migrate` on a fresh
database (there is no `--pretend`) → the protection list → front gates.

## Traps that cost a round

- Treating the beta as 1.0: pin the exact version in `Cargo.toml`, read the
  changelog at every bump, one commit per upgrade with the full suite.
- A `MutexGuard` or a connection held across an `.await`
  (`clippy::await_holding_lock`).
- Business in a job's `handle` that is not also an action: untested, and
  the model it receives is reloaded by primary key, so stale assumptions
  about its fields.
- A GET handler with no input and no `Authenticate`: nothing protects it,
  and the compiler says nothing.
- A module written and not declared in `lib.rs`: its models and jobs are
  silently absent.
- Compile times: `sccache` within the budget; a split into crates is not
  documented by the framework, so it is an ADR with a test that discovery
  still works.
