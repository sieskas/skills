# Java with Spring Boot

The default backend. These are the house's own practices; they are kept
because they are also the standard of the ecosystem. What is not standard
is said so. Checked against the Spring Boot 4, JUnit 6, Testcontainers 2
and Gradle 9 documentation in December 2026.

## Stack

| piece | choice |
| --- | --- |
| language | current Java LTS (25) or newer; records for values and DTOs |
| build | Gradle wrapper, Kotlin DSL, version catalog (`libs.versions.toml`), `org.gradle.configuration-cache=true` |
| frame | Spring Boot 4 (Spring 7, Security 7, Hibernate 7), modular starters (`spring-boot-starter-webmvc`, `spring-boot-starter-restclient` for any `RestClient` adapter since webmvc no longer provides `RestClient.Builder`, one `-test` starter per technology), Bean Validation |
| persistence | Hibernate through JPA, `spring.jpa.hibernate.ddl-auto=validate`, Flyway (`spring-boot-starter-flyway` + `flyway-database-postgresql`; Community covers every current Postgres) |
| contract | springdoc-openapi 3 generates `openapi.json` from the controllers; the web client is generated from it |
| generated code | MapStruct for mappings; Lombok only on entities and builders (records cover DTOs); getters written by the IDE are an acceptable Lombok-free option |
| tests | JUnit 6, AssertJ, Mockito (`@MockitoBean`; `@MockBean` is gone), Testcontainers 2 (`testcontainers-*` artefacts), ArchUnit, Cucumber-JVM, WireMock, PIT, Gatling (Kotlin DSL) |
| local run | Docker Compose: Postgres, mail catcher; the application runs from Gradle or in Compose |

Spring Boot 4 is not a version bump: Jackson 3 (`tools.jackson`, `JsonMapper`
beans), `@WebMvcTest` moved to `org.springframework.boot.webmvc.test.autoconfigure`,
`MockMvcTester` and `RestTestClient` as test clients. Read the migration
guide before the first slice on a new major.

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
  src/test/resources/features/   Gherkin scenarios, one file per feature
```

One package per feature, not per layer: `reports/ReportController`,
`reports/ReportService`, `reports/ReportRepository`. Spring Modulith
(`ApplicationModules.verify()`) checks cycles and internal packages; the
ArchUnit `slices()` rule below is the fallback when Modulith is not used.

## Rules of the house, in Spring terms

- **Layers**: `@RestController` → `@Service` → `JpaRepository` and ports.
  Entities (`@Entity`) stay inside the repository and service layer;
  controllers see DTOs (records). An ArchUnit test checks it:
  `noClasses().that().areAnnotatedWith(RestController.class).should().dependOnClassesThat().areAnnotatedWith(Entity.class)`.
- **Persistence through JPA**. Derived queries and JPQL; `@Query(nativeQuery
  = true)` only where an ADR allows it. `open-in-view=false` (the default is
  still `true`). Fetch what the use case needs (`@EntityGraph` or a
  projection), never N+1 in a list endpoint: a test counts statements on the
  list endpoints (datasource-proxy or Hibernate statistics). House rule, not
  built into Boot.
- **Migrations**: Flyway, `V<n>__<what>.sql`, never edited once applied;
  `ddl-auto=validate` makes a drift fail at startup. Entity change,
  migration and its test land in one commit.
- **Endpoint protection**: method security on (`@EnableMethodSecurity`),
  `@PreAuthorize` on every handler, or `@PublicEndpoint` (a house annotation)
  with the reason. An ArchUnit test refuses a handler with neither. Deny by
  default in the filter chain (`anyRequest().denyAll()` after the explicit
  matchers, with `dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()`
  so errors do not turn into opaque 403s). Access rules live in two places
  on purpose (defence in depth): a test checks that every `@PublicEndpoint`
  is also in the filter's `permitAll` list.
- **Entitlements**: a `PlanPolicy` service reads what a plan may see from
  the database; repositories take the reader's scope as a parameter. Caches
  (`@Cacheable`) are keyed with the account or plan id, never on the query
  alone.
- **Clock**: one `Clock` bean, `Clock.systemUTC()` in production, fixed in
  tests. ArchUnit refuses the no-argument `now()` of `Instant`, `LocalDate`,
  `LocalDateTime`, `LocalTime`, `ZonedDateTime`, `OffsetDateTime` and
  `System.currentTimeMillis()`: one `noClasses().should().callMethod(X.class, "now")`
  per type (`now(Clock)` stays allowed).
- **Ports**: an interface in `shared/ports` or the feature; a fake adapter
  selected by `@ConditionalOnProperty(name = "app.<port>.mode", havingValue = "fake")`,
  the real one otherwise. A property is explicit and testable; a profile
  switch is the house's old habit and flips silently when a profile is
  mistyped. Synthetic data carries a flag the API exposes.
- **Background work**: `spring.threads.virtual.enabled=true` (Java 21+)
  so blocking I/O on request and `@Async` threads is cheap; `@Async` and
  `@Scheduled` only for work that may be lost on restart, and the scheduler
  locked across instances (ShedLock) when there are several. Work that must
  survive a restart goes through a persistent job queue (a jobs table with
  `SELECT ... FOR UPDATE SKIP LOCKED`, JobRunr, or Spring Batch for file
  imports), in bounded batches, idempotent per item, with progress stored
  so the screen can show it. Never `new Thread`, never an unbounded
  `parallelStream` on a request. The N+1 rule applies to batch reads too:
  one query per batch, not per item.
- **Guarded calls** (`architecture.md`, "Every external call is guarded"):
  Resilience4j `io.github.resilience4j:resilience4j-spring-boot4` (2.4.0,
  built for Boot 4) with `@CircuitBreaker(name = "<host>", fallbackMethod = ...)`,
  `@Retry` and `@TimeLimiter` on the adapter; configuration under
  `resilience4j.circuitbreaker.instances.<host>`. House defaults, since the
  library's (50 % over 100 calls, open 60 s, 10 probes, no automatic
  half-open) are sized for big traffic: `slidingWindowType: TIME_BASED`,
  `slidingWindowSize: 30`, `minimumNumberOfCalls: 20`,
  `waitDurationInOpenState: 30s`, `permittedNumberOfCallsInHalfOpenState: 3`,
  `automaticTransitionFromOpenToHalfOpenEnabled: true`,
  `registerHealthIndicator: true` with
  `management.health.circuitbreakers.enabled=true`. Retry: 3 attempts,
  exponential backoff with jitter, `retryExceptions` on `IOException` and
  5xx, `ignoreExceptions` on `CallNotPermittedException` and 4xx. Timeouts
  on the `RestClient` through `spring.http.clients.connect-timeout=2s` and
  `read-timeout=5s` (`spring.http.clients.imperative.factory=jdk`). When
  only retries are needed, Spring Framework 7's `@EnableResilientMethods`,
  `@Retryable` (3 retries, 1 s delay, set jitter and max delay explicitly)
  and `@ConcurrencyLimit` as bulkhead replace the library. Tests:
  `circuitBreakerRegistry.circuitBreaker("<host>").transitionToForcedOpenState()`
  for the open path, WireMock `withFixedDelay` and
  `Fault.CONNECTION_RESET_BY_PEER` to provoke it.
- **Errors**: `spring.mvc.problemdetails.enabled=true` and a
  `@RestControllerAdvice` that extends `ResponseEntityExceptionHandler`, so
  Spring's own exceptions (validation, 405, 415) and the house's share the
  RFC 9457 format. 401 and 403 never reach the advice: an
  `AuthenticationEntryPoint` and an `AccessDeniedHandler` return a
  `ProblemDetail`. Nothing leaks a stack trace or an entity name.
- **Validation at the edge**: `@Valid` on request bodies, constraints on the
  records; services trust their inputs.
- **Configuration**: `@ConfigurationProperties` records, validated at
  startup; secrets from the environment, `.env` for Compose only.
- **Seed**: a CSV under `resources/seed`, loaded by a `CommandLineRunner`
  under the flag `app.seed.enabled`, refusing a non-local host.

## Tests, by layer

The shared layering is in `quality-bar.md`; here is the Java shape of it.

- **Unit**: services with Mockito or hand-written fakes behind the ports; no
  Spring context. The bulk of the suite.
- **Slice**: `@WebMvcTest` (a controller and its security, with
  `@Import(SecurityConfig.class)`, otherwise it tests the default
  configuration) and `@DataJpaTest` on Testcontainers Postgres, never H2: a
  test on another database proves nothing about this one.
- **Integration, in Gherkin**: Cucumber-JVM 8.x (the Cucumber library
  version, not Java 8: `io.cucumber:cucumber-bom:8.1.0`, `cucumber-java`,
  `cucumber-spring`, `cucumber-junit-platform-engine`, plus
  `org.junit.platform:junit-platform-suite` and a `@Suite` runner with
  `@SelectClasspathResource("features")`). One `@CucumberContextConfiguration`
  class for the whole run carrying `@SpringBootTest(webEnvironment = RANDOM_PORT)`
  and `@AutoConfigureRestTestClient`, Postgres from Testcontainers with
  `@ServiceConnection`, HTTP through `RestTestClient`. One `.feature` per
  user-facing feature, written in the words of the product; step classes
  carry `@ScenarioScope` only, never `@Component` (Cucumber 8 rejects it).
  cucumber-spring keeps one Spring context per run, so no `@DirtiesContext`
  in these tests. Put the `@SpringBootTest` and `@EnableWireMock` annotations
  in one meta-annotation shared with the adapter's JUnit tests: both suites
  then reuse the same cached context. Parallelism through
  `cucumber.execution.parallel.enabled=true` and
  `cucumber.execution.parallel.config.strategy=fixed`; the thread count is
  `cucumber.execution.parallel.config.fixed.parallelism`, the
  `junit.jupiter.execution.parallel.*` keys do not apply to Cucumber.
  Proven on Boot 4.2.0, Spring 7.1, JUnit 6.1.3, Cucumber 8.1.0 (December
  2026, 36 tests, three green runs).
- **External HTTP adapters** (a weather API, a payment provider): two
  different tests. The business logic uses the fake adapter behind the port.
  The real adapter has its own test against **WireMock** (`wiremock-spring-boot`
  4.x, `@EnableWireMock`, proven on Boot 4.2.0): a real HTTP server, so the
  contract, error bodies, timeouts and retries are exercised. When parallel
  Cucumber scenarios share the WireMock server, set
  `@ConfigureWireMock(resetWireMockServer = false, registerSpringBean = true)`:
  each scenario stubs only its own keys through the injected `WireMockServer`
  and removes them in an `@After` hook. With the default reset, a starting
  scenario wipes the stubs of the others (6 failures out of 30 in the proof).
  WireMock 3 brings Jackson 2 next to Boot's Jackson 3; different packages,
  no conflict. `WireMockContainer` (Testcontainers)
  only when the application itself runs in a container or the mappings are
  shared with another language. Never mock `RestClient` itself.
- **Protection tests on every controller**: as each plan, as a visitor, as
  another account. Generated from the route list where possible.
- **ArchUnit** for the layer, the clock, the endpoint protection and the
  package cycles (`slices().matching("..<product>.(*)..").should().beFreeOfCycles()`).
- **PIT** on the packages that hold business rules, 60 % or more (a house
  threshold, no standard behind it); run on the final commit of a slice, not
  on every gate. Check that `pitest-junit5-plugin` runs on the JUnit 6 of
  the project before making it a gate.
- **Load**: Gatling with the **Kotlin DSL** (house choice: same features
  as the Java DSL, which Gatling recommends by default since 3.7, and more
  readable; the Scala DSL is the historical one, still supported but no
  longer the entry point; a JS/TS SDK exists). Simulations under
  `src/gatling/kotlin`, built by the Gatling Gradle plugin with the Kotlin
  plugin applied to that source set, one simulation per critical endpoint,
  run against the local stack before the bar and against staging before a
  release. Core is Apache 2.0; reports are free, the dashboard is Enterprise.
  k6 is the cross-stack alternative if the agency wants one load tool.
- **Parallel budget** (`test-speed.md`): `gradle.properties`
  `org.gradle.caching=true`, `org.gradle.configuration-cache=true`
  (`org.gradle.parallel` only helps a multi-project build);
  `build.gradle.kts` in `tasks.test`:
  `maxParallelForks = (System.getenv("ATELIER_GRADLE_FORKS") ?: "1").toInt()`
  and `systemProperty("junit.jupiter.execution.parallel.config.fixed.parallelism", System.getenv("ATELIER_JUNIT_PARALLELISM") ?: "2")`,
  plus `systemProperty("cucumber.execution.parallel.config.fixed.parallelism", System.getenv("ATELIER_JUNIT_PARALLELISM") ?: "2")`
  (same budget, Jupiter's key does not limit Cucumber):
  `junit-platform.properties` is a plain properties file and does not expand
  environment variables. The static part of `junit-platform.properties`:
  `junit.jupiter.execution.parallel.enabled=true`,
  `execution.parallel.mode.default=same_thread`,
  `execution.parallel.mode.classes.default=concurrent`,
  `execution.parallel.config.strategy=fixed`. JUnit 6.2 switched the default
  executor to a worker thread pool; the `fixed` strategy still applies.
  One Spring context per slice configuration (same annotations, same
  properties, so it is cached); one Testcontainers container per JVM fork
  (a static container, or `withReuse(true)` with
  `testcontainers.reuse.enable=true` on the developer machine only). A class
  that mutates the context (`@MockitoBean`, the clock, a cache) is
  `@Isolated` or restores in `@AfterEach`; classes that share Postgres state
  do not run concurrently.

## Gates in order

`./gradlew spotlessCheck` (or Checkstyle) → `./gradlew test` (unit, slice,
Cucumber, WireMock) → `./gradlew build` → `./gradlew pitest` on the final
commit → `./gradlew gatlingRun` before the bar. Each line in `STATE.md` with
its duration.

## Traps that cost a round

- A `@Transactional` on a controller: transactions belong to services.
- A `@Transactional` around a whole batch job: one long transaction, locks
  held for minutes, nothing resumable; one transaction per batch.
- `@Transactional(readOnly = true)` missing on a service method that chains
  several reads: Hibernate flushes and dirty-checks for nothing (repository
  CRUD methods are already read-only).
- A mocked repository in a test that was meant to prove the query.
- A mocked `RestClient` in a test that was meant to prove the adapter.
- `ddl-auto=update` left on in a profile: the schema drifts from the
  migrations and the next environment fails.
- Lombok `@Data` on an entity: `equals`/`hashCode` on all fields breaks
  collections and lazy loading; use `@Getter`/`@Setter`, an id-based
  `equals` and a constant `hashCode` (the id is null before persist).
- `flyway-core` alone on Boot 4: no migration runs, then `validate` fails on
  an empty schema.
- `spring-boot-starter-webmvc` alone with a `RestClient` adapter:
  `NoSuchBeanDefinitionException: RestClient$Builder`; add
  `spring-boot-starter-restclient`.
- `expectBody(Dto.class)` on a `problem+json` error response: Jackson fails;
  keep the `ResponseSpec` and assert with `expectStatus()` and `jsonPath`.
- Gradle inside a Claude app session on Windows: the daemon cannot open its
  loopback socket under the app's `%TMP%`; point `TMP` and `TEMP` at an
  ordinary folder before calling the wrapper.
- Spring Boot upgrades change defaults and packages: read the release notes,
  run the full suite, one commit.
