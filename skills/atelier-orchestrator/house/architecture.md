# House architecture

The default for a new product. A project departs from it only by an ADR
that says where and why.

## Stack

The rules on this page do not depend on the stack. The stack is chosen at
intake and written in `CLAUDE.md`; what each one needs to follow these
rules (tools, settings, traps) is in `stacks/`, one file per framework:

| file | backend or web |
| --- | --- |
| `stacks/java-spring.md` | Spring Boot, Gradle, JPA, Flyway: the default backend |
| `stacks/react-vite.md` | React, Vite, TypeScript, TanStack Query: the default web |
| `stacks/nextjs.md` | Next.js when the web renders on the server |
| `stacks/django.md` | Django and Django REST framework |
| `stacks/laravel.md` | Laravel |
| `stacks/laravel-rust.md` | Laravel Rust (beta): the Laravel conventions on Axum and Tokio |
| `stacks/aspnet-core.md` | ASP.NET Core with EF Core |
| `stacks/databases.md` | which database and the shared rules (indexes first); then `postgres.md`, `sqlite.md` or `mongodb.md` |

Default: `java-spring` with `react-vite` and Postgres. Another stack is an
intake answer, not an ADR; mixing two backends is an ADR.

Whatever the stack: one database, no microservices, no second datastore
until an ADR shows the first one cannot do the job, an API contract
generated from the code and a client generated from the contract, tests
that run in parallel within the session's budget, one local stack per
branch on its own ports.

## Backend rules

- **Layers with one direction.** Controllers call services, services call
  repositories and ports. Entities do not leave the persistence layer;
  services return domain or DTO types. An architecture test enforces it
  (the stack file names the tool).
- **Everything persists through the stack's data layer** (its ORM or query
  builder). No raw SQL in application code; plain SQL only where an ADR
  allows it (a reporting view, a migration).
- **A primary key on every table**, foreign keys with a decided delete rule,
  times in UTC.
- **Schema changes are migrations**, versioned in the repository, applied
  by the stack's migration tool; the schema is validated against the code
  at startup. Never edit an applied migration.
- **Every endpoint declares its protection.** An annotation, attribute or
  decorator says who may call it, or says it is public and why. An undeclared endpoint is refused
  at startup or by a test. Deny by default.
- **Entitlements are decided on the server.** What a plan may read is
  filtered in a service, from values stored in the database, never from a
  constant in code and never in the browser. Caches sit below that filter
  and are keyed so one plan or one account can never be served another's
  data.
- **The database role of the application holds only the grants it needs.**
  What must not leave the system is not readable by that role.
- **External systems are ports.** Each has an interface and a synthetic
  local adapter, so the product runs and is tested without the real system.
  Synthetic data is labelled as such on every screen that shows it. The
  real adapter is tested apart, against a stub HTTP server (WireMock or the
  stack's equivalent, `quality-bar.md` Tests), never by mocking the HTTP
  client.
- **Every external call is guarded** (Nygard's stability patterns, Azure
  and AWS guidance): a connect and a read timeout on each attempt, sized on
  the upstream's p99.9; one total timeout over all attempts; retries at one
  layer only, three at most, exponential backoff with jitter, on transient
  failures only (connection errors, timeouts, 5xx, 408, 429 honouring
  `Retry-After`), never on a non-idempotent method without an idempotency
  key; a circuit breaker per dependency keyed by host, not by endpoint,
  that is never retried while open; a bulkhead (concurrency limit) per
  dependency; a fallback that returns the last cached value marked stale
  and timestamped, or a default, never a silent success. Order from the
  outside in: total timeout, retry, breaker, attempt timeout. The breaker's
  state is a metric with an alert on open, a `degraded` entry in the health
  endpoint for a non-critical dependency, and a "delayed data" banner in
  the interface. Tests force the open state through the library's API and
  provoke it with stubs (5xx in a loop, latency, connection reset). The
  stack file names the library and the house defaults.
- **When the product is multi-tenant, isolation is the database's job.** Row-level security
  forced on every tenant table, the tenant set per transaction from the
  verified token, composite foreign keys; code tests permissions, never
  role names, re-read on each request (`recipes/tenants-and-roles.md`).
  When customers configure the product (fields, states, modules, rules),
  that is data the core reads through fixed categories, never by the names
  the customer chose (`recipes/product-customisation.md`). Both apply only
  to a product that asked for these features.
- **Heavy work leaves the request.** Anything that handles many items,
  calls an external system per item, builds a report or an export, or
  takes more than a second runs in a job behind a queue, in bounded
  batches, idempotent and resumable, with its progress visible to the user
  and a limit on concurrent workers. A request thread never starts its own
  thread. The feature brief says so before the code exists (`templates.md`,
  "Feature questions", "Load and parallelism") and names the number the
  load test checks.
- **Every write survives a repeat and a race.** Mutating endpoints accept an
  idempotency key or are naturally idempotent; the database carries the
  unique constraints and the version column (optimistic locking) that make
  a concurrent duplicate fail cleanly, never a "read then write" check in
  code alone. Each feature brief answers the concurrency question before a
  line is written (`templates.md`, "Feature questions"), and a test fires
  the same write twice in parallel.
- **Time comes from one injected clock.** Nothing calls the system clock
  directly, so tests can set the date.
- **Secrets stay in `.env`**, ignored by git; `.env.example` lists the
  names. Agents work from `.env.example`: the project's settings deny them
  reading `.env`, through the file tools and the shell alike.
- **Shortcut logins per plan and role exist only on local hosts**, behind a
  flag that is off by default. See "Local seed" below.

## Local seed

Every local stack, test run and demo starts from the same seed, so anyone
can sign in without looking anything up.

- **One account per plan and per role, named after it.** The login is the
  name of the plan or role, and the password is the login: `free`, `pro`,
  `custom`, `admin`. Adapt the names to the product's plans.
- **A second member of the same plan is the name plus 2**: `free2`, `pro2`.
  It exists to test what two accounts of one plan must not share, and what
  two members of one organisation do share. The seed goes on to 3 and 4 so
  each parallel end-to-end worker that writes has its own account
  (`test-speed.md`).
- **Signed out is the visitor.** No account for it.
- **The seed is a file in the repository** (a CSV or fixture under the
  backend), loaded at startup when the flag is on. No account is created
  by hand, and none is hardcoded in a test.
- **The flag is off by default** and the loader refuses any host that is
  not local (`localhost`, `127.0.0.1`, `*.localhost`, `*.test`). A test
  proves the shortcut logins are refused when the flag is off.
- **Accounts tied to demo data say so.** An account linked to a synthetic
  organisation shows "Demo data" wherever that data appears.
- **Never a real person, customer or address** in the seed. E-mails use a
  reserved domain (`example.com`); mail goes to a local catcher.
- **Tests and evaluators use the same accounts.** End-to-end specs sign in
  through one helper that takes the plan's name; the measurer's sign-in
  states and the demo use them too.
- Briefs and reports name the account (`pro2`), never a password.

## Web rules

- **The API client is generated.** Never hand-edit it. After a backend
  change: regenerate, then fix the compile errors.
- **Routes are lazy.** One route table maps a path to a dynamically imported
  page. The first load holds the shell and the current page, nothing else.
- **A weight ceiling on the first load**, checked by the build. Signed-in
  extras (assistant bubble, notification bell) load after the page, in a
  slot whose size is reserved.
- **Server state in one query cache, keyed per reader.** Signing in or out
  clears it. Local UI state stays local.
- **Every string is a translation key**, present in every language file.
  Product words follow one terminology file.
- **Design tokens, not ad-hoc values.** Colours, spacing, radii and type
  sizes come from the theme.
- **One layout component owns the chrome** (header, footer, page container).
  Pages do not rebuild it.

## Repository layout

```
backend/        application, tests, migrations, seed data (the stack file says what is inside)
web/            application, unit tests, end-to-end specs, scripts (absent when the backend renders the pages)
docs/adr/       one decision per file, MADR, English, never edited once accepted
docs/house/     these rules, copied in and adapted at project start
docs/ui-review/ grids, state, rounds, screenshots
docs/demo/      demo script and demo stack
CLAUDE.md       durable rules, commands, stack; short
```

## Decisions

- A structural choice gets an ADR in the same change: what was decided, the
  options considered, the consequences.
- **No comments in source code**, ever. The code is documented by three
  things only: git (commit messages), the ADRs, and the Markdown documents
  under `docs/`. The why of a choice lives in its ADR. A lint rule refuses a
  comment, so the rule does not depend on anyone remembering it.
- **All code is in English**: identifiers, file and folder names, stored
  values (enum members, statuses, plan ids), URL segments, test names,
  Gherkin scenarios and their steps, log events, commit messages. Text meant
  for people lives only in the translation files, in every language the
  product ships. Documents for the owner may be in the owner's language;
  ADRs are in English.
- A changed decision is a new ADR that supersedes the old one.
