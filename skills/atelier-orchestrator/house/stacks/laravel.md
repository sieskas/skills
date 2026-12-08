# Laravel

A PHP backend, with an API for the house web front or Inertia when the
product is one application with its pages served by Laravel. Laravel does
a lot by convention; the house keeps the conventions and adds the tests
that the convention does not give.

## Stack

| piece | choice |
| --- | --- |
| language | PHP 8.3 or newer, `declare(strict_types=1)`, Larastan at level 8 (a house choice; the scale goes to 10) |
| frame | Laravel 13 (`^13.0`); Sanctum in SPA mode (session cookie, `statefulApi()`) for the house React front, tokens only for machine clients; Form Requests, Policies |
| contract | Scramble generates OpenAPI 3.1 from the code without annotations; the web client is generated from it |
| persistence | Eloquent with `Model::shouldBeStrict(! app()->isProduction())` (no lazy loading, no silently discarded or missing attribute); migrations in `database/migrations`; Postgres |
| web | the house React front through the API, or Inertia 3 with React 19 from the official starter kit when one deployable is wanted (ADR); Breeze and Jetstream are no longer updated |
| tests | Pest 5 (`--parallel`, `--mutate --min=60`, `--type-coverage --min=100`, arch presets), Deptrac or Pest's `arch()` for the architecture |
| tooling | Composer, Pint, Laravel Boost (`boost:install`; house rules in `.ai/guidelines/`), Sail or the house Compose |

## Layout

```
backend/
  app/
    Features/<Feature>/   Http/{Controllers,Requests,Resources}, Actions, Models, Policies, Tests
    Shared/               Clock, Entitlements, Errors, Ports
  database/migrations, database/seeders (accounts.csv loader)
  routes/api.php          one file per feature required from here
```

Feature folders rather than Laravel's default per-type folders; the
framework does not mind, and Deptrac can then draw the boundaries.
Actions (single-purpose classes) hold the business; controllers validate
with a Form Request, call an Action, return a Resource.

## Rules of the house, in Laravel terms

- **Layers**: Controller → Action → Model/Repository and Ports. Resources
  shape the output; a Model never leaves as JSON (`toArray()` of a model in
  a response is refused by a test). Deptrac layers: Http, Domain,
  Infrastructure, with the allowed directions.
- **Eloquent, not raw**: `DB::raw` and `DB::select` only by ADR. Eager
  loading on every list (`with()`); `shouldBeStrict` makes an N+1 throw in
  tests. Never `automaticallyEagerLoadRelationships()`: it hides the N+1
  the test must catch.
- **Migrations** never edited once applied; `migrate --pretend` in the gate
  shows what a new one does. `Schema` with foreign keys and delete rules
  written out.
- **Endpoint protection**: `auth:sanctum` on the API group; authorization
  per action with `#[Authorize('update', 'post')]`, `->can()` on the route
  or `Gate::authorize`, and a Form Request whose `authorize()` is written
  (absent, the request is authorized). Policies are registered explicitly
  (`#[UsePolicy(PostPolicy::class)]` on the model or `Gate::policy`),
  because discovery does not find them in feature folders. Routes outside
  the group carry a `public` middleware that logs the reason. A test
  iterates `Route::getRoutes()` and refuses a route without auth or the
  public marker. `RateLimiter::for` with a limiter per plan on the group.
- **Entitlements**: a `PlanPolicy` reads the plan's rights from the
  database; query scopes take the reader. Cache keys include the account.
- **Clock**: `Carbon::setTestNow()` in tests; production code asks an
  injected `Clock`, never `now()` directly (a PHPStan rule or grep in the
  gate).
- **Ports**: an interface bound in a service provider, the synthetic
  implementation under `APP_ENV=local`.
- **Errors**: the exception handler renders problem details; `APP_DEBUG`
  off outside local.
- **Mass assignment**: `#[Fillable([...])]` (or `$fillable`) on every
  model, never `#[Unguarded]`, `$guarded = []` or a global
  `Model::unguard()`. `shouldBeStrict` refuses a discarded attribute.
- **Guarded calls** (`architecture.md`): `Http::connectTimeout(2)->timeout(5)->retry([100, 300, 900], when: fn ($e) => $e instanceof ConnectionException || $e->response?->serverError(), throw: false)`
  (the framework's defaults are 30 s and 10 s, too long). Laravel has no
  native breaker: `ackintosh/ganesha` as a Guzzle middleware on the client,
  rate strategy, state in Redis (PHP-FPM shares no memory between
  requests). Tests: `Http::fake()`, `Http::sequence()->pushStatus(503)`,
  `Http::preventStrayRequests()`, Ganesha's in-memory adapter for the open
  path.
- **Queues**: `#[Tries]`, `#[Backoff]`, `#[Timeout]` on jobs, routing in
  one place with `Queue::route()`, Horizon when Redis. Pennant for the
  flags of a plan.
- **CSRF**: the `PreventRequestForgery` origin check of 13, tested with the
  SPA's origin.
- **Conventions** (Spatie's guidelines): kebab-case URLs, camelCase route
  names, validation rules as arrays, plural resource controllers with the
  CRUD methods only.
- **Seed**: a seeder reads `accounts.csv`, refuses when `APP_URL` is not
  local, behind `SEED_ENABLED`.

## Tests

- **Pest** feature tests through the HTTP kernel as each plan and as a
  visitor; unit tests on Actions.
- **Protection tests** from the route list.
- **Integration in Gherkin**: Behat 4 with a Laravel context that boots the
  application and the database through `testcontainers/testcontainers`
  (the laracasts extension is unmaintained; use the `cevinio` fork). No
  Gherkin for Pest: `pest-plugin-bdd` does not document Pest 4.
- **External HTTP**: `Http::fake()` intercepts Laravel's `Http` client in
  process (not real HTTP): fine for the business code. The real adapter,
  and any third-party SDK on Guzzle, is tested against WireMock in a
  container (`wiremock/wiremock` image driven by its admin API, URL
  injected through `config()`).
- **Load**: k6 in TypeScript; Gatling if the team knows the JVM; JMeter has
  had no release since early 2024.
- **Architecture**: Pest `arch()->preset()->laravel()`, `->security()`,
  `->strict()`, plus `expect('App\\Features\\X')->not->toUse(...)` between
  features; Deptrac when the layers need a drawing. **Mutations** with
  `pest --mutate --min=60 --parallel` on the Actions of the core features,
  on the slice's final commit. **Type coverage** 100 %.
- **Parallel budget** (`test-speed.md`): `php artisan test --parallel
  --processes=$ATELIER_GRADLE_FORKS --recreate-databases` (needs
  `brianium/paratest`; one database per process, `<db>_test_<token>`;
  `ParallelTesting::token()` prefixes cache keys and files).
  `RefreshDatabase` per test; tests that touch the cache or
  `Carbon::setTestNow()` reset in `tearDown`.

## Gates in order

`vendor/bin/pint --test && vendor/bin/phpstan analyse` → `php artisan
config:cache` (breaks any `env()` outside `config/`) → `php artisan test
--parallel` → `php artisan route:list --json` protection check and the
Scramble document → front gates.

## Traps that cost a round

- Business logic in a model observer or event: runs in seeders and
  migrations too, untested. Put it in the Action.
- `env()` outside the config files: it is null once config is cached.
- A Policy written but not registered (or auto-discovery broken by the
  feature folder): the protection test catches it; nothing else does.
- `->get()` then filtering in PHP on a list endpoint.
- Carbon from `now()` in a job: the test cannot set the date.
