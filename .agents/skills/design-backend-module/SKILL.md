---
name: design-backend-module
description: Design or review Portfolio Agenda backend feature modules and REST APIs using the Finances API/runtime split and the RFC 9457 error contract. Use when adding a module, placing an API type, or checking request validation, domain exceptions and API logging.
---

# Design a backend feature module

Use `app-backend/finances/` as the prototype. For changes within an existing module, first read its analogous operation and keep existing package and caller conventions unless the task calls for moving them.

## Worked example

Start with `BudgetEntryApi` in the Finances API subproject. Follow `BudgetEntryRestApi` → `BudgetEntryApi` → `BudgetEntryApiImpl` → `BudgetEntryService` / `BudgetEntryServiceImpl` → `BudgetEntryRepository` in the runtime. The controller handles the HTTP contract, including `@ActiveTeamId` for team-owned operations. The API implementation delegates to the service, which owns transaction boundaries, validation and persistence coordination.

## Place code by responsibility

Both subprojects use the Java package root `gr.rtlan.schedule.<feature>` under `src/main/java`.

| Subproject | Package | Responsibility |
| --- | --- | --- |
| `<feature>-api` | `api` | `<Resource>Api` interface used by callers and implemented by runtime. |
| `<feature>-api` | `dto`, `enums`, `error`, `exception` | Contract types that callers need. |
| `<feature>-runtime` | `api` | `<Resource>ApiImpl` implements the interface. `<Resource>RestApi` binds and validates HTTP input, resolves request context, and calls the interface. Keep both in the runtime `api` package. |
| `<feature>-runtime` | `service`, `domain`, `repo` | Use-case logic and transactions, persisted entities, and data access. Follow Finances' direct service-to-repository path where it fits. |
| `<feature>-runtime` | `validator`, `converter`, `mapper` | Domain checks and mappings. Follow the closest existing mapping path. Finances also has a `converters` package for some context mapping. |
| `<feature>-runtime` | `cache`, `support`, `exceptions` | Cache behavior, implementation helpers, and runtime exception handlers when the feature needs them. |

Create packages as the feature needs them. Keep entities, repositories and controllers on the runtime side. Cross-feature consumers should depend on the feature's API contract. Keep application wiring and existing shared-core dependencies in their appropriate modules.

## Check the error contract

For every module you add or review, apply the backend error contract in `AGENTS.md` to the affected entry points. Trace what callers receive for invalid input, an expected domain failure, and an unexpected failure.

1. **Validation** — Check constraints on `*-api` request DTOs, `@Valid` at REST entry points, and cascading validation on nested inputs. Follow `GlobalExceptionHandler` and `ValidationErrors`. For a representative invalid request, verify HTTP 400, `validation_error`, and entries for every invalid field.
2. **Typed failures** — Follow expected failures from the service or validator to the domain exception and its error enum. Check that module advice delegates to `ApplicationExceptionResponses.from()` and that an exception crossing a module boundary can reach the shared fallback. Verify the HTTP status, `application/problem+json`, problem type, stable `errorCode`, and client-safe detail and extensions. Check any module-specific database or concurrency handling against the same envelope.
3. **Logging** — Follow the shared response mapper into `ApiExceptionLogging`. Check debug for ordinary 4xx, warn for 403, and error with a stack trace for 5xx. Verify that diagnostics in `logContext` stay out of responses while client-safe `meta` remains available.

Use the webapp's `ApiErrorContractSpec` as a reference for focused MockMvc and logging assertions without an app server or database. In a review, cite the affected path and report which behavior was verified and which was checked only in source. For a change, cover a representative failure case when existing tests miss the behavior.

## Wire and verify

1. For a new feature, mirror the Finances Gradle subprojects. Apply `module-api.java-conventions` to the contract and `module-runtime.java-conventions` to the implementation. Add dependencies the feature uses, including its own API from the runtime. Check `settings.gradle` for automatic subproject inclusion and `app-backend/app-core/webapp/build.gradle` for application wiring.
2. For a contract change, trace existing implementations and callers. Preserve compatible DTO semantics and active-team scoping. Place the new code in the closest analogous layer and reuse existing service, query and validation paths.
3. Use a focused Gradle check for the touched modules. For example, from the repository root, `./gradlew :app-backend:finances:finances-api:compileJava :app-backend:finances:finances-runtime:compileJava` checks the prototype pair. Choose the webapp integration suite when a change needs HTTP or persistence verification and its prerequisites are available. Follow `AGENTS.md` for verification.
