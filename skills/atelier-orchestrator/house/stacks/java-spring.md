# Java with Spring Boot

The default backend. These are the house's own practices; they are kept
because they are also the standard of the ecosystem. What is not standard
is said so.

## Stack

| piece | choice |
| --- | --- |
| language | current Java LTS or newer; records for values and DTOs |
| build | Gradle wrapper, Kotlin DSL, version catalog (`libs.versions.toml`) |
| frame | Spring Boot, Spring Security, Spring Data JPA, Bean Validation |
| persistence | Hibernate through JPA, `spring.jpa.hibernate.ddl-auto=validate`, Flyway migrations |
| contract | springdoc-openapi generates `openapi.json` from the controllers; the web client is generated from it |
| generated code | MapStruct for mappings; Lombok only on entities and builders (records cover DTOs) |
| tests | JUnit 5, AssertJ, Mockito, Testcontainers, ArchUnit, PIT |
| local run | Docker Compose: Postgres, mail catcher; the application runs from Gradle or in Compose |

## Layout

```
backend/
  src/main/java/<group>/<product>/
    <feature>/            one package per feature: controller, service, repository, entity, dto
    shared/               clock, security, errors, pagination, ports to external systems
  src/main/resources/
    db/migration/         V<n>__<what>.sql, Flyway
    seed/                 accounts.csv and demo data, loaded behind the flag
    application.yml       profiles: local, test, prod
  src/test/java/           same packages; ArchUnit rules in shared/architecture
```

One package per feature, not per layer: `reports/ReportController`,
`reports/ReportService`, `reports/ReportRepository`. The layer rule is
enforced on class names and annotations, not on package names.

## Rules of the house, in Spring terms

- **Layers**: `@RestController` → `@Service` → `JpaRepository` and ports.
  Entities (`@Entity`) stay inside the repository and service layer;
  controllers see DTOs (records). An ArchUnit test checks it:
  `noClasses().that().areAnnotatedWith(RestController.class).should().dependOnClassesThat().areAnnotatedWith(Entity.class)`.
- **Persistence through JPA**. Derived queries and JPQL; `@Query(nativeQuery
  = true)` only where an ADR allows it. `open-in-view=false`. Fetch what the
  use case needs (`@EntityGraph` or a projection), never N+1 in a list
  endpoint: a test counts statements on the list endpoints
  (Hibernate statistics or a datasource proxy).
- **Migrations**: Flyway, `V<n>__<what>.sql`, never edited once applied;
  `ddl-auto=validate` makes a drift fail at startup. Entity change,
  migration and its test land in one commit.
- **Endpoint protection**: method security on (`@EnableMethodSecurity`),
  `@PreAuthorize` on every handler, or `@PublicEndpoint` (a house annotation)
  with the reason. An ArchUnit test refuses a handler with neither. Deny by
  default in the filter chain (`anyRequest().denyAll()` after the explicit
  matchers).
- **Entitlements**: a `PlanPolicy` service reads what a plan may see from
  the database; repositories take the reader's scope as a parameter. Caches
  (`@Cacheable`) are keyed with the account or plan id, never on the query
  alone.
- **Clock**: one `Clock` bean, `Clock.systemUTC()` in production, fixed in
  tests. `Instant.now()` and `LocalDate.now()` without the clock are refused
  by ArchUnit.
- **Ports**: an interface in `shared/ports` or the feature, a synthetic
  adapter active under the `local` profile (`@Profile("local")`), the real
  one otherwise. Synthetic data carries a flag the API exposes.
- **Errors**: `@RestControllerAdvice` maps exceptions to RFC 9457 problem
  details; nothing leaks a stack trace or an entity name.
- **Validation at the edge**: `@Valid` on request bodies, constraints on the
  records; services trust their inputs.
- **Configuration**: `@ConfigurationProperties` records, validated at
  startup; secrets from the environment, `.env` for Compose only.
- **Seed**: a CSV under `resources/seed`, loaded by a `CommandLineRunner`
  under the flag `app.seed.enabled`, refusing a non-local host.

## Tests

- **Unit** on services with Mockito; **slice** tests with `@WebMvcTest` (a
  controller and its security) and `@DataJpaTest` on Testcontainers Postgres,
  never H2: a test on another database proves nothing about this one.
- **Protection tests on every controller**: as each plan, as a visitor, as
  another account. Generated from the route list where possible.
- **ArchUnit** for the layer, the clock, the endpoint protection and the
  package cycles (`slices().matching("..<product>.(*)..").should().beFreeOfCycles()`).
- **PIT** on the packages that hold business rules, 60 % or more; run on
  the final commit of a slice, not on every gate.
- **Parallel budget** (`test-speed.md`): `gradle.properties`
  `org.gradle.parallel=true`, `org.gradle.caching=true`,
  `org.gradle.workers.max=${ATELIER_GRADLE_FORKS}`; `build.gradle.kts`
  `maxParallelForks = (System.getenv("ATELIER_GRADLE_FORKS") ?: "1").toInt()`,
  `forkEvery = 0`; `junit-platform.properties`
  `junit.jupiter.execution.parallel.enabled=true`,
  `execution.parallel.mode.default=same_thread`,
  `execution.parallel.mode.classes.default=concurrent`,
  `execution.parallel.config.strategy=fixed`,
  `execution.parallel.config.fixed.parallelism=${ATELIER_JUNIT_PARALLELISM}`.
  One Spring context per slice configuration (same annotations, same
  properties, so it is cached); one Testcontainers container per JVM fork
  (a static container or the reusable mode). A class that mutates the
  context (`@MockitoBean`, the clock, a cache) is `@Isolated` or restores in
  `@AfterEach`.

## Gates in order

`./gradlew spotlessCheck` (or Checkstyle) → `./gradlew test` → `./gradlew
build` → `./gradlew pitest` on the final commit. Each line in `STATE.md`
with its duration.

## Traps that cost a round

- A `@Transactional` on a controller: transactions belong to services.
- `@Transactional(readOnly = true)` missing on list endpoints: Hibernate
  flushes and dirty-checks for nothing.
- A mocked repository in a test that was meant to prove the query.
- `ddl-auto=update` left on in a profile: the schema drifts from the
  migrations and the next environment fails.
- Lombok `@Data` on an entity: `equals`/`hashCode` on all fields breaks
  collections and lazy loading; use `@Getter`/`@Setter` and an id-based
  `equals`.
- Spring Boot upgrades change defaults (trailing slash matching, `spring.jpa`
  properties): read the release notes, run the full suite, one commit.
