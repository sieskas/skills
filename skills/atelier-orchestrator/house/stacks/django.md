# Django

A Python backend, with Django REST framework for the API, or Django's own
templates when the product has no separate web front (an internal tool, an
admin-heavy product). The house rules hold; Django has most of them built
in and they must not be switched off.

## Stack

| piece | choice |
| --- | --- |
| language | Python 3.12 or newer (`requires-python = ">=3.12"`), type hints on every public function, `mypy --strict` with `django-stubs` and `djangorestframework-stubs` (without the stubs, strict mypy says nothing about models and querysets) |
| frame | Django 6.1 (6.x line), Django REST framework (maintained, feature-complete: minor releases only) with `django-filter` and `drf-spectacular` for the OpenAPI contract; django-ninja (Pydantic, async, native OpenAPI) is the accepted alternative, by ADR |
| tooling | `uv` for dependencies and the lock file, `ruff` for lint and format |
| persistence | the ORM; migrations by `makemigrations`, checked in; Postgres |
| settings | `django-environ`, one settings module per environment, secrets from the environment |
| tests | pytest, `pytest-django`, `pytest-xdist`, `pytest-randomly`, `factory_boy`, `import-linter` for the architecture, `mutmut` 3 for mutations |
| serving | ASGI (the layout has `asgi.py`): uvicorn workers or granian; with ASGI, `CONN_MAX_AGE = 0` and the psycopg pool (`OPTIONS["pool"]`) or PgBouncer |
| local run | Docker Compose: Postgres, mail catcher; the app with `runserver` locally |

## Layout

```
backend/
  config/            settings/{base,local,test,prod}.py, urls.py, asgi.py
  apps/<feature>/    models, services.py, selectors.py, api/{serializers,views,urls}.py, migrations, tests
  apps/shared/       clock, permissions, errors, ports to external systems
  seed/              accounts.csv, a management command to load it
```

One Django app per feature. Views are thin: they validate with a
serializer, call a service, return a serializer. Business rules live in
`services.py` (writes) and `selectors.py` (reads), which is the structure
the community settled on (the HackSoft style guide); models hold
invariants and nothing that talks to the outside.

## Rules of the house, in Django terms

- **Layers**: `api/` → `services`/`selectors` → models. `import-linter`
  contracts forbid `api` importing another app's models and any app
  importing from another app except through its `services`.
- **Persistence through the ORM**; `raw()` and `cursor()` only by ADR.
  `select_related`/`prefetch_related` on every list endpoint; a test with
  `django_assert_num_queries` on each, and `QuerySet.fetch_mode(FETCH_RAISE)`
  (6.1) in the test and local settings so a lazy relation raises instead
  of querying. django-zeal or django-silk to profile (nplusone is
  abandoned).
- **Concurrency**: a service that reads then writes (a balance, a quota,
  stock) runs in `transaction.atomic()` with `select_for_update()`;
  increments use `F()`; invariants the database can hold are
  `UniqueConstraint` and `CheckConstraint`. `on_delete=DB_CASCADE` (6.1)
  fires no signal: choose ORM or SQL cascade on purpose.
- **Migrations**: generated, reviewed, never edited once applied; the gate
  fails on `makemigrations --check --dry-run`. Data migrations are
  separate files.
- **Endpoint protection**: `DEFAULT_PERMISSION_CLASSES = [IsAuthenticated]`
  and a house `permission_classes` on every view; a public view says
  `@public` (a house decorator that sets `AllowAny` and records the
  reason). A test walks the URL resolver and refuses a view without one.
- **Entitlements**: a `PlanPolicy` in `apps/shared` reads the plan's rights
  from the database; selectors take the reader and filter. Cache keys
  include the reader or plan.
- **Clock**: one `clock()` in `apps/shared`, patched in tests;
  `django.utils.timezone.now` elsewhere is banned by ruff's
  `flake8-tidy-imports.banned-api` (TID251). `USE_TZ` stays at its default
  `True`; setting it to `False` is refused.
- **Ports**: an abstract class in the app, a synthetic implementation
  chosen by a setting under `local`.
- **Errors**: a DRF exception handler returns problem details; `DEBUG`
  never on outside `local`. Structured JSON logs (django-structlog) with a
  request id and no personal data.
- **Security headers**: Django's own CSP (`ContentSecurityPolicyMiddleware`,
  `SECURE_CSP`, nonce through the context processor), HSTS, `Secure` and
  `HttpOnly` cookies, `SECURE_PROXY_SSL_HEADER`; `check --deploy` verifies
  them. `DEFAULT_THROTTLE_CLASSES` and scoped throttles on login and costly
  endpoints; `DEFAULT_PAGINATION_CLASS` set, so no list is unbounded.
- **Background work** through `django.tasks` (`@task`, 6.0) with a worker
  backend (django-tasks, RQ or Celery); never a thread started from a view.
- **Guarded calls** (`architecture.md`): `httpx` with explicit
  `httpx.Timeout(connect=2, read=5, write=5, pool=2)`; retries with
  `tenacity` (`stop_after_attempt(3)`, `wait_random_exponential`, only on
  timeouts, connection errors, 5xx and 429); the breaker with `pybreaker`
  (maintained, 1.4.x), `fail_max=5`, `reset_timeout=30`, state in Redis
  (`CircuitRedisStorage`) as soon as there are several worker processes,
  since each gunicorn worker has its own memory. `purgatory` for asyncio
  code; `aiobreaker` is abandoned. Tests: `breaker.open()` for the open
  path, `pytest-httpserver` to provoke it.
- **Templates**, when the product is served by them: native partials
  (`{% partialdef %}`) for the htmx fragments.
- **Health**: `/healthz`, public, declared `@public`.
- **Admin**: stays on, behind staff and 2FA, on a non-guessable path; it is
  a tool for the owner, not a product screen.
- **Seed**: `manage.py seed` loads the CSV, refuses a non-local
  `ALLOWED_HOSTS`, behind `SEED_ENABLED`.

## Tests

- **pytest** with `DjangoModelFactory` factories (`SubFactory`, `build()`
  when the database is not needed, `Faker` with a fixed seed, no factory in
  production code); services tested directly, views tested through the API
  client as each plan and as a visitor. `pytest-randomly` on: a test that
  depends on order is a bug; the printed seed replays a failure.
- **Protection tests** generated from the resolver: every route, every
  plan, expected status.
- **Integration in Gherkin**: `pytest-bdd` (a pytest plugin, so the
  pytest-django and Testcontainers fixtures apply); `behave` has its own
  runner, no pytest fixtures, and no release since 2025.
- **External HTTP** (a weather API): the business code uses the fake
  adapter behind the port; the real adapter is tested against
  `pytest-httpserver` (a real local HTTP server whose URL is injected in
  the settings). `respx` (httpx) or `responses` (requests) patch the
  client and are accepted for a quick contract check, not as the adapter's
  test. WireMock in a container when mappings are shared with another
  language.
- **Load**: k6 in TypeScript, or Locust (Python) when the team prefers to
  stay in one language; run apart from pytest, headless in CI.
- **Architecture** by `import-linter`; **mutations** by `mutmut` 3
  (`[tool.mutmut] source_paths`, `pytest_add_cli_args`) on `services.py` of
  the core apps; mutmut has no built-in threshold, the 60 % is computed
  from `mutmut export-cicd-stats`; on Windows run it under WSL (no fork).
  On the slice's final commit.
- **Parallel budget** (`test-speed.md`): `pytest -n $ATELIER_GRADLE_FORKS`
  (pytest-django gives each worker its database, `test_<name>_gw0`);
  `--reuse-db` locally, with `--create-db` after a migration. Tests that
  touch the cache or the clock reset in a fixture.

## Gates in order

`ruff check && ruff format --check && mypy` → `pytest` → `manage.py check
--deploy --settings=config.settings.prod --fail-level WARNING` and
`makemigrations --check --dry-run` → `drf-spectacular` schema generation
(fails on a warning) → Playwright (web) or the template smoke.

## Traps that cost a round

- A `ModelSerializer` with `fields = '__all__'`: it exposes every column,
  today's and tomorrow's.
- `objects.get()` in a view without `get_object_or_404`: a 500 for a 404.
- A signal that does business work: invisible, untested, runs in the
  migration too. Put it in the service.
- `DEBUG = True` in the test settings hiding a template error.
- `null=True` on a `CharField`: two kinds of empty.
