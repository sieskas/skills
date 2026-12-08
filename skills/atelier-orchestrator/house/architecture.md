# House architecture

The default for a new product. A project departs from it only by an ADR
that says where and why.

## Stack

| layer | default |
| --- | --- |
| backend | Spring Boot, current Java LTS or newer, Gradle wrapper |
| persistence | Spring Data JPA / Hibernate, `ddl-auto=validate`, Flyway migrations |
| database | Postgres, one database |
| API contract | OpenAPI generated from the code, client generated from OpenAPI |
| generated code | Lombok, MapStruct |
| web | React, Vite, TypeScript, Tailwind, TanStack Query, react-i18next |
| tests | JUnit, ArchUnit, Vitest, Playwright |
| local run | Docker Compose, one stack per branch, each on its own ports |

No microservices. No second datastore until an ADR shows the first one
cannot do the job.

## Backend rules

- **Layers with one direction.** Controllers call services, services call
  repositories and ports. Entities do not leave the repository package;
  services return domain or DTO types. An ArchUnit test enforces it.
- **Everything persists through JPA.** No native SQL in application code.
  Plain SQL only where an ADR allows it (a reporting view, a migration).
- **A primary key on every table**, foreign keys with a decided delete rule,
  times in UTC.
- **Schema changes are migrations.** Never edit an applied migration.
- **Every endpoint declares its protection.** An annotation says who may
  call it, or says it is public and why. An undeclared endpoint is refused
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
  Synthetic data is labelled as such on every screen that shows it.
- **Time comes from one clock bean.** Nothing calls the system clock
  directly, so tests can set the date.
- **Secrets stay in `.env`**, ignored by git; `.env.example` lists the
  names.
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
- **The seed is a file in the repository** (a CSV under the backend's
  resources), loaded at startup when the flag is on. No account is created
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
- **Server state in the query cache, keyed per reader.** Signing in or out
  clears it.
- **Every string is a translation key**, present in every language file.
  Product words follow one terminology file.
- **Design tokens, not ad-hoc values.** Colours, spacing, radii and type
  sizes come from the theme.
- **One layout component owns the chrome** (header, footer, page container).
  Pages do not rebuild it.

## Repository layout

```
backend/        application, tests, migrations, seed data
web/            application, unit tests, end-to-end specs, scripts
docs/adr/       one decision per file, MADR, English, never edited once accepted
docs/house/     these rules, copied in and adapted at project start
docs/ui-review/ grids, state, rounds, screenshots
docs/demo/      demo script and demo stack
CLAUDE.md       durable rules, commands, stack; short
```

## Decisions

- A structural choice gets an ADR in the same change: what was decided, the
  options considered, the consequences.
- **No comments in source code** when the project says so; the why lives in
  the ADR. Otherwise comment the why, never the what.
- A changed decision is a new ADR that supersedes the old one.
