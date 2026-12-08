# Laravel

A PHP backend, with an API for the house web front or Inertia when the
product is one application with its pages served by Laravel. Laravel does
a lot by convention; the house keeps the conventions and adds the tests
that the convention does not give.

## Stack

| piece | choice |
| --- | --- |
| language | current PHP, `declare(strict_types=1)`, PHPStan at level 8 (Larastan) |
| frame | Laravel, Sanctum for API tokens or the session guard, Form Requests, Policies |
| contract | `scramble` or `l5-swagger` generates OpenAPI from the controllers and Form Requests |
| persistence | Eloquent; migrations in `database/migrations`; Postgres |
| web | the house React front through the API, or Inertia with React when one deployable is wanted (ADR) |
| tests | Pest (or PHPUnit), ParaTest, Deptrac for the architecture, Infection for mutations |
| tooling | Composer, Pint for format, Sail or the house Compose |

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
  loading on every list (`with()`), `Model::preventLazyLoading()` on in
  non-production so an N+1 throws in tests.
- **Migrations** never edited once applied; `migrate --pretend` in the gate
  shows what a new one does. `Schema` with foreign keys and delete rules
  written out.
- **Endpoint protection**: `auth:sanctum` on the API group, a Policy on
  every resource (`authorizeResource` or explicit `authorize()` in each
  Form Request); routes outside the group carry a `public` middleware that
  logs the reason. A test iterates `Route::getRoutes()` and refuses a route
  without auth or the public marker.
- **Entitlements**: a `PlanPolicy` reads the plan's rights from the
  database; query scopes take the reader. Cache keys include the account.
- **Clock**: `Carbon::setTestNow()` in tests; production code asks an
  injected `Clock`, never `now()` directly (a PHPStan rule or grep in the
  gate).
- **Ports**: an interface bound in a service provider, the synthetic
  implementation under `APP_ENV=local`.
- **Errors**: the exception handler renders problem details; `APP_DEBUG`
  off outside local.
- **Mass assignment**: `$fillable` on every model, never `$guarded = []`.
- **Seed**: a seeder reads `accounts.csv`, refuses when `APP_URL` is not
  local, behind `SEED_ENABLED`.

## Tests

- **Pest** feature tests through the HTTP kernel as each plan and as a
  visitor; unit tests on Actions.
- **Protection tests** from the route list.
- **Deptrac** in the gate; **Infection** on the Actions of the core
  features, MSI 60 % or more, on the slice's final commit.
- **Parallel budget** (`test-speed.md`): `php artisan test --parallel
  --processes=$ATELIER_GRADLE_FORKS` (ParaTest creates a database per
  process, `<db>_test_1`...). `RefreshDatabase` per test; tests that touch
  the cache or `Carbon::setTestNow()` reset in `tearDown`.

## Gates in order

`vendor/bin/pint --test && vendor/bin/phpstan analyse` → `php artisan test
--parallel` → `php artisan route:list --json` protection check and the
OpenAPI generation → front gates.

## Traps that cost a round

- Business logic in a model observer or event: runs in seeders and
  migrations too, untested. Put it in the Action.
- `env()` outside the config files: it is null once config is cached.
- A Policy written but not registered (or auto-discovery broken by the
  feature folder): the protection test catches it; nothing else does.
- `->get()` then filtering in PHP on a list endpoint.
- Carbon from `now()` in a job: the test cannot set the date.
