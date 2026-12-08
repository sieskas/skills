# ASP.NET Core with C#

A .NET backend. The frame ships the pieces the house wants (dependency
injection, options, EF Core migrations, authorization policies, OpenAPI);
the house's work is to make them mandatory.

## Stack

| piece | choice |
| --- | --- |
| language | current C# on the current LTS .NET, nullable reference types on, `TreatWarningsAsErrors` |
| frame | ASP.NET Core Minimal APIs (or controllers when the team prefers), `Microsoft.AspNetCore.OpenApi` or Swashbuckle for the contract |
| persistence | EF Core with migrations in the repository, `Database.Migrate()` never at startup in production (a `migrate` command); Postgres (Npgsql) |
| validation | FluentValidation on request records |
| auth | ASP.NET Core Identity or JWT bearer; authorization policies |
| tests | xUnit, `WebApplicationFactory`, Testcontainers, NetArchTest for the architecture, Stryker.NET for mutations |
| tooling | `dotnet format`, analyzers on (`EnableNETAnalyzers`, `AnalysisLevel=latest`), Central Package Management |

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
for registration. NetArchTest checks what a project reference cannot
(a `Domain` type with an EF attribute, an endpoint without a policy).

## Rules of the house, in .NET terms

- **Persistence through EF Core**; `FromSqlRaw` only by ADR. `AsNoTracking`
  on reads, explicit `Include` on lists, `QueryTrackingBehavior.NoTracking`
  by default. A test counts commands with `DbContext` logging on list
  endpoints.
- **Migrations** generated with `dotnet ef migrations add`, reviewed, never
  edited once applied; the gate runs `dotnet ef migrations has-pending-model-changes`
  (fails on drift).
- **Endpoint protection**: `FallbackPolicy = RequireAuthenticatedUser`, so
  an endpoint without `.RequireAuthorization("<policy>")` is refused;
  `.AllowAnonymous()` carries a `[PublicReason]` metadata the architecture
  test requires. Policies per plan and role, in `Application`.
- **Entitlements**: a `PlanPolicy` service reads rights from the database;
  repository methods take the reader's scope. `IMemoryCache` or
  `HybridCache` keys include the account.
- **Clock**: `TimeProvider` (built in since .NET 8) injected everywhere;
  `DateTime.Now`/`UtcNow` banned by an analyzer rule (`BannedApiAnalyzers`).
- **Ports**: interfaces in `Domain`, implementations in `Infrastructure`,
  synthetic ones registered under the `Local` environment.
- **Errors**: `ProblemDetails` through `AddProblemDetails()` and an
  exception handler; developer exception page only in `Local`.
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
- **NetArchTest** in the gate; **Stryker.NET** on `Domain` and
  `Application`, 60 % or more, on the slice's final commit.
- **Parallel budget** (`test-speed.md`): xUnit runs test classes in
  parallel inside an assembly, `maxParallelThreads` from
  `ATELIER_JUNIT_PARALLELISM` in `xunit.runner.json`; `dotnet test
  --parallel` across assemblies within `ATELIER_GRADLE_FORKS` (one
  container per test class or collection fixture, never shared across
  assemblies). Classes that mutate shared state go in a collection with
  `DisableParallelization = true` and say why.

## Gates in order

`dotnet format --verify-no-changes && dotnet build -warnaserror` →
`dotnet test` → `dotnet ef migrations has-pending-model-changes` →
OpenAPI generation (`dotnet swagger tofile` or the build-time document) →
front gates.

## Traps that cost a round

- `async void` or `.Result` on a task: deadlocks and lost exceptions.
- A `DbContext` captured by a singleton: it is scoped; inject a factory.
- Entities returned from an endpoint: serialised with every navigation and
  a cycle error on the first relation.
- `DateTime` without `Kind` in Postgres: Npgsql refuses or shifts; use
  `DateTimeOffset` or UTC `DateTime` only, through `TimeProvider`.
- Migrations applied at startup by several instances at once.
