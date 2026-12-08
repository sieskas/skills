# Django

A Python backend, with Django REST framework for the API, or Django's own
templates when the product has no separate web front (an internal tool, an
admin-heavy product). The house rules hold; Django has most of them built
in and they must not be switched off.

## Stack

| piece | choice |
| --- | --- |
| language | current Python, type hints on every public function, `mypy --strict` on the domain |
| frame | Django, Django REST framework, `django-filter`, `drf-spectacular` for the OpenAPI contract |
| tooling | `uv` for dependencies and the lock file, `ruff` for lint and format |
| persistence | the ORM; migrations by `makemigrations`, checked in; Postgres |
| settings | `django-environ`, one settings module per environment, secrets from the environment |
| tests | pytest, `pytest-django`, `pytest-xdist`, `factory_boy`, `import-linter` for the architecture, `mutmut` for mutations |
| local run | Docker Compose: Postgres, mail catcher; the app with `runserver` or gunicorn |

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
  `django_assert_num_queries` on each.
- **Migrations**: generated, reviewed, never edited once applied; CI fails
  on `makemigrations --check`. Data migrations are separate files.
- **Endpoint protection**: `DEFAULT_PERMISSION_CLASSES = [IsAuthenticated]`
  and a house `permission_classes` on every view; a public view says
  `@public` (a house decorator that sets `AllowAny` and records the
  reason). A test walks the URL resolver and refuses a view without one.
- **Entitlements**: a `PlanPolicy` in `apps/shared` reads the plan's rights
  from the database; selectors take the reader and filter. Cache keys
  include the reader or plan.
- **Clock**: one `clock()` in `apps/shared`, patched in tests; `timezone.now()`
  elsewhere is refused by a ruff custom rule or a grep in the gate.
  `USE_TZ = True`, always.
- **Ports**: an abstract class in the app, a synthetic implementation
  chosen by a setting under `local`.
- **Errors**: a DRF exception handler returns problem details; `DEBUG`
  never on outside `local`.
- **Admin**: stays on, behind staff and 2FA, on a non-guessable path; it is
  a tool for the owner, not a product screen.
- **Seed**: `manage.py seed` loads the CSV, refuses a non-local
  `ALLOWED_HOSTS`, behind `SEED_ENABLED`.

## Tests

- **pytest** with factories; services tested directly, views tested through
  the API client as each plan and as a visitor.
- **Protection tests** generated from the resolver: every route, every
  plan, expected status.
- **Architecture** by `import-linter`; **mutations** by `mutmut` on
  `services.py` of the core apps, 60 % or more, on the slice's final commit.
- **Parallel budget** (`test-speed.md`): `pytest -n $ATELIER_GRADLE_FORKS`
  (xdist creates one test database per worker: `test_<name>_gw0`);
  `--reuse-db` locally. Tests that touch the cache or the clock use the
  `isolated` marker and run with `-p no:randomly` if order matters, or
  reset in a fixture.

## Gates in order

`ruff check && ruff format --check && mypy` → `pytest` → `manage.py check
--deploy` and `makemigrations --check` → `drf-spectacular` schema
generation (fails on a warning) → Playwright (web) or the template smoke.

## Traps that cost a round

- A `ModelSerializer` with `fields = '__all__'`: it exposes every column,
  today's and tomorrow's.
- `objects.get()` in a view without `get_object_or_404`: a 500 for a 404.
- A signal that does business work: invisible, untested, runs in the
  migration too. Put it in the service.
- `DEBUG = True` in the test settings hiding a template error.
- `null=True` on a `CharField`: two kinds of empty.
