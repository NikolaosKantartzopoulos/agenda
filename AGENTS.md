# Portfolio Agenda

## Repository map

- `app-frontend/` is the Next.js and TypeScript app. Authenticated screens live in `src/app/(protected)/`. Start at the route, then follow its hooks, API client and helpers.
- `app-backend/` is the Spring Boot and PostgreSQL backend. Feature modules have API contracts and runtime implementations. The webapp contains integration tests and the database module contains Flyway migrations.
- `app-infrastructure/` holds Compose, image builds, monitoring and rollout tooling. See the [README](README.md) for entry points and CI commands.

## Backend feature modules

Use [Finances](app-backend/finances/) as the prototype for backend feature modules. Under `app-backend/<feature>/`, place `<Resource>Api` and its contract DTOs in `<feature>-api`. Place `<Resource>ApiImpl` and `<Resource>RestApi` in the `api` package of `<feature>-runtime`, alongside its separate service, domain, and repository packages. Have the REST controller call the API interface.

Use [`$design-backend-module`](.agents/skills/design-backend-module/SKILL.md) when adding a backend feature module or designing or reviewing its API/runtime boundaries. The skill maps package responsibilities, Gradle wiring, and focused checks to the Finances example.

## Backend error contract

API errors use [RFC 9457 Problem Details](https://www.rfc-editor.org/rfc/rfc9457.html) with `application/problem+json`, a `type` of `urn:schedule:problem:{errorCode}`, `detail`, and the `errorCode` extension. Include client-safe `fieldErrors` and `meta` where applicable. Keep `logContext` server-side.

- **Validation** goes on request DTOs in `*-api` using Jakarta Bean Validation. Apply `@Valid` on REST request bodies and nested DTOs that need cascading validation. The shared `GlobalExceptionHandler` returns HTTP 400 with `validation_error` and the full `fieldErrors` map for validation failures.
- **Business failures** use a typed domain exception extending commons `ApplicationException` and a domain error enum implementing `ApplicationError`. Keep codes and HTTP statuses stable. Route domain advice through `ApplicationExceptionResponses.from()` and use the shared fallback for errors crossing module boundaries. Avoid parsing exception messages as error codes.
- **Logging** goes through `ApiExceptionLogging.handledApplicationException()` for domain exceptions. Log 5xx at error with a stack trace, 403 at warn, and other 4xx at debug. Include relevant `meta` and `logContext` in server diagnostics and keep response details safe for clients.

## Data and operations

- Follow the active-team boundary from the API client to the backend query when changing a team-scoped flow. Use synthetic records in examples, tests and public evidence.
- Get separate authorization before publishing, changing repository visibility, running hosted preflight, accessing a hosted database, or deploying.
- For the yearly finance follow-up export, start with the [finance flow map](docs/finance-transaction-export.md). Use `$review-finance-export` to trace or review changes to that contract.

## Verification

The user handles all browser and visual QA, including desktop and mobile layouts.

- Skip browser automation, screenshots, and manual UI checks when verifying changes. A localhost link identifies the affected page and does not request browser QA.
- Leave app servers alone during verification. Do not start or restart them or request pages from a running instance.
- Use relevant non-browser checks such as diff review, type checking, linting, or focused tests. Report the checks you ran.
