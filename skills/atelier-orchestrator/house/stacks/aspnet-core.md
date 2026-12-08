# ASP.NET Core with C#

A .NET backend. The frame ships the pieces the house wants (dependency
injection, options, EF Core migrations, authorization policies, OpenAPI);
the house's work is to make them mandatory.

## Stack

| piece | choice |
| --- | --- |
| language | C# 14 on .NET 10 (`net10.0`, the LTS until November 2028; .NET 8 and 9 left support in November 2026), nullable reference types on, `TreatWarningsAsErrors`, `AnalysisLevel=latest` |
| frame | ASP.NET Core Minimal APIs with `TypedResults` and `Results<Ok<T>, NotFound>` (the contract is then exact and handlers unit-test); `Microsoft.AspNetCore.OpenApi` (`AddOpenApi`, `MapOpenApi`) with the document generated at build by `Microsoft.Extensions.ApiDescription.Server`; Scalar as the UI in `Local`. Swashbuckle left the templates in .NET 9 |
| persistence | EF Core with migrations in the repository, applied by a migration bundle (`dotnet ef migrations bundle`) or an idempotent script, never by several instances at startup; Postgres (Npgsql) |
| local orchestration | Aspire AppHost (Postgres, mail catcher, the API), `Aspire.Hosting.Testing` for end-to-end tests; or the house Compose |
| validation | FluentValidation on request records |
| auth | ASP.NET Core Identity or JWT bearer; authorization policies |
| tests | xUnit v3 on Microsoft.Testing.Platform, `WebApplicationFactory`, Testcontainers with Respawn to reset between tests, Verify for snapshots (responses, the OpenAPI document), ArchUnitNET (`TngTech.ArchUnitNET`; NetArchTest.Rules is little maintained) for the architecture, Stryker.NET for mutations |
| tooling | `dotnet format`, Central Package Management (`Directory.Packages.props`, `CentralPackageTransitivePinningEnabled`), `Microsoft.CodeAnalysis.BannedApiAnalyzers` |

## Layout

```
backend/
  src/
    Product.Domain/         entities, value objects, rules, port interfaces; no reference to anything
    Product.Application/    use cases (one handler per action), policies, DTOs; references Domain
    Product.Infrastructure/ EF Core DbContext, repositories, adapters, synthetic adapters
    Product.Api/            endpoints grouped per feature, filters, problem details, OpenAPI
  tests/
    Product.UnitTests, Product.IntegrationTests, Product.ArchitectureTests
  migrations live in Infrastructure; seed/accounts.csv in Api
```

Project references are the layer rule: `Api` → `Application` → `Domain`;
`Infrastructure` → `Domain`, and `Api` references `Infrastructure` only
for registration. ArchUnitNET checks what a project reference cannot
(a `Domain` type with an EF attribute, an endpoint without a named policy).

## Rules of the house, in .NET terms

- **Persistence through EF Core**; `FromSqlRaw` only by ADR. `AsNoTracking`
  on reads, explicit `Include` on lists, `QueryTrackingBehavior.NoTracking`
  by default. A test counts commands with `DbContext` logging on list
  endpoints.
- **Migrations** generated with `dotnet ef migrations add`, reviewed, never
  edited once applied; the gate runs `dotnet ef migrations
  has-pending-model-changes` and a unit test asserts
  `!context.Database.HasPendingModelChanges()`. EF 9+ refuses to migrate
  with model changes pending and takes a migration lock.
- **Endpoint protection**: `FallbackPolicy = RequireAuthenticatedUser` as
  the floor (it applies only to endpoints with no authorization metadata,
  and lets any signed-in user through); the rule that every endpoint names
  a policy (`.RequireAuthorization("<policy>")`) is enforced by the
  architecture test over `EndpointDataSource`, not by the fallback.
  `.AllowAnonymous()` carries a `[PublicReason]` metadata the test
  requires. Static files served before `UseAuthorization` escape both:
  nothing private is a static file. Policies per plan and role, in
  `Application`.
- **Entitlements**: a `PlanPolicy` service reads rights from the database;
  repository methods take the reader's scope. `HybridCache`
  (`Microsoft.Extensions.Caching.Hybrid`, GA) keys include the account;
  output caching varies by account too. `AddRateLimiter` with a policy per
  plan.
- **Clock**: `TimeProvider` injected everywhere, `FakeTimeProvider` in
  tests; `DateTime.Now`, `DateTime.UtcNow`, `DateTimeOffset.Now` and
  `DateTimeOffset.UtcNow` in `BannedSymbols.txt`.
- **Ports**: interfaces in `Domain`, implementations in `Infrastructure`,
  synthetic ones registered under the `Local` environment (keyed services
  when both must coexist).
- **Errors**: `ProblemDetails` through `AddProblemDetails()` and an
  `IExceptionHandler`; developer exception page only in `Local`.
- **Guarded calls** (`architecture.md`): `Microsoft.Extensions.Http.Resilience`
  (10.x) on every typed client:
  `AddHttpClient<WeatherClient>().AddStandardResilienceHandler(o => o.Retry.DisableForUnsafeHttpMethods())`.
  The standard pipeline, outside in: rate limiter, total timeout 30 s,
  retry ×3 exponential with jitter, circuit breaker (10 % failures over
  30 s, minimum 100 calls, open 5 s), attempt timeout 10 s; failures are
  5xx, 408, 429, `HttpRequestException`, `TimeoutRejectedException`. House
  overrides: attempt timeout 2 to 3 s, `MinimumThroughput` 20. A custom
  Polly v8 pipeline (`AddResilienceHandler`, `AddFallback`) only when the
  standard one does not fit. Metrics on the `Polly` meter
  (`resilience.polly.strategy.events`); `CircuitBreakerStateProvider` feeds
  the health check. Tests: `CircuitBreakerManualControl.IsolateAsync()`
  for the open path, WireMock.Net to provoke it.
- **Background work** in a `BackgroundService` with a scope per iteration
  (`IServiceScopeFactory`) and `TimeProvider`. Health checks at
  `/health/live` and `/health/ready` with `AddDbContextCheck`.
- **JSON** source-generated (`JsonSerializerContext`): faster, and the
  prerequisite for AOT.
- **Options**: `IOptions<T>` bound and validated on start
  (`ValidateDataAnnotations().ValidateOnStart()`); secrets from the
  environment or user-secrets locally.
- **Seed**: `dotnet run -- seed` reads the CSV, refuses a non-local URL,
  behind `Seed:Enabled`.

## Tests

- **Unit** on handlers and domain; **integration** with
  `WebApplicationFactory` and a Testcontainers Postgres per test class,
  as each plan and as a visitor.
- **Protection tests** over `EndpointDataSource`.
- **Integration in Gherkin**: Reqnroll (the maintained successor of
  SpecFlow, discontinued in 2024), generating xUnit tests; a
  `[BeforeTestRun]` hook starts `WebApplicationFactory` and the
  Testcontainers Postgres.
- **External HTTP**: the real adapter is tested against WireMock.Net (in
  process but on a real port; `WireMock.Net.Testcontainers` when a
  container is wanted), its URL overriding the configuration of the
  factory. Never a mocked `HttpClient` handler for the adapter's own test.
- **Load**: k6 in TypeScript. NBomber is free for personal use only
  (Business licence for a company); Gatling if the team knows the JVM.
- **ArchUnitNET** in the gate; **Stryker.NET** (`thresholds.break: 60` in
  `stryker-config.json`; its MTP runner is still preview) on `Domain` and
  `Application`, on the slice's final commit.
- **Parallel budget** (`test-speed.md`): xUnit v3 runs test collections in
  parallel inside an assembly; `xunit.runner.json` reads no environment
  variable, so the budget is passed on the command line: `dotnet test --
  --max-threads $ATELIER_JUNIT_PARALLELISM`. Across assemblies, with every
  test project on Microsoft.Testing.Platform (`global.json` `"test":
  {"runner": "Microsoft.Testing.Platform"}`): `dotnet test
  --max-parallel-test-modules $ATELIER_GRADLE_FORKS` (there is no `dotnet
  test --parallel`). One container per collection fixture with Respawn
  between tests, never shared across assemblies. Classes that mutate
  shared state go in a collection with `DisableParallelization = true` and
  say why.

## Gates in order

`dotnet format --verify-no-changes && dotnet build` (warnings are errors
by the project setting) → `dotnet test` → `dotnet ef migrations
has-pending-model-changes` → the OpenAPI document produced at build
(`OpenApiGenerateDocumentsOnBuild`) compared with the committed one →
front gates.

## Traps that cost a round

- `async void` or `.Result` on a task: deadlocks and lost exceptions.
- A `DbContext` captured by a singleton: it is scoped; inject a factory.
- Entities returned from an endpoint: serialised with every navigation and
  a cycle error on the first relation.
- `DateTime` with `Kind` Unspecified or Local into a `timestamptz`: Npgsql
  6+ throws; only `Kind=Utc` or a `DateTimeOffset` with offset 0, from
  `TimeProvider`.
- Migrations applied at startup by several instances at once: the bundle
  runs once, in the deploy step.
