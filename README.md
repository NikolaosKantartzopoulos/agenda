# Portfolio Agenda

I built Portfolio Agenda, a full-stack organizer for managing a calendar,
tracking spending against a budget, and keeping health logs, shopping lists,
recipes, notes, and goals in one place. I built the Next.js and TypeScript
frontend, the modular Spring Boot backend, and the PostgreSQL schema managed
with Flyway. I also set up GitHub Actions for builds, tests, and container
releases, and packaged a Docker Compose demo with fictional data.

[See the dashboard and try the demo](#try-the-local-demo) · [See CI and deployment](#ci-releases-and-deployment) · [Browse the source](#source-and-architecture)

## Engineering case studies

### Dashboard performance

The home page made five parallel requests for its widgets. Profiling showed
that loading the finance data dominated the wait. I optimised those database
queries and built a single dashboard endpoint that serves the widgets together.
Including the session lookup, the backend path dropped from **about 356 ms to
211 ms** (41%) and from **six HTTP requests to two**. These measurements came
from development logs against a warm local PostgreSQL dataset.

[Dashboard study](app-frontend/public/docs/pages/home-page-optimization.html) · [Spring Boot endpoint](app-backend/home/home-runtime/src/main/java/gr/rtlan/schedule/home/api/HomeDashboardRestApi.java)

### Concurrent writes

Two tabs could pass the same validation check and create duplicate records,
and two people editing the same budget entry could silently overwrite each
other. I added PostgreSQL unique indexes to enforce uniqueness during
concurrent inserts and Hibernate optimistic locking to detect stale updates.
The API returns a typed HTTP 409 conflict so the frontend can show the user
what happened. These safeguards also let me remove unnecessary row locks
from several write paths.

[Concurrency study](app-frontend/public/docs/pages/concurrency-hardening.html) · [Flyway migration](app-backend/app-core/database/src/main/resources/db/migration/V15__concurrency_constraints.sql)

## Try the local demo

![Portfolio Agenda dashboard showing a fictional calendar event, quick-add spending categories, and recent transactions](docs/images/portfolio-agenda-dashboard.png)

From a fresh clone with Docker and the Compose plugin, run:

```sh
docker compose --project-directory . -f app-infrastructure/compose/compose.yaml -f app-infrastructure/compose/compose.demo.yaml up --build --wait
```

Open [the demo](http://127.0.0.1:31420) and sign in with the generated
credentials shown on the login page. Signup is disabled in this mode.
The demo defaults to English and remembers your device language preference.
The sample team has fictional events, budget activity, account balances,
health logs, a food, groceries, a recipe, a goal, and a note. Tutorial signs
link to explanations of how the app works.

The demo has its own local database and Docker volumes. It seeds the sample
records on first launch, advances their business dates once per day while
running, and keeps edits across restarts. Stop it with
`docker compose --project-directory . -f app-infrastructure/compose/compose.yaml -f app-infrastructure/compose/compose.demo.yaml down`.

### Optional monitoring

Add the `monitoring` profile to include Prometheus and Grafana:

```sh
docker compose --project-directory . -f app-infrastructure/compose/compose.yaml -f app-infrastructure/compose/compose.demo.yaml --profile monitoring up --build --wait
```

Open the [Grafana dashboard](http://127.0.0.1:31430/d/portfolio-agenda/portfolio-agenda)
to see backend scrape status, HTTP request rate and duration, and JVM heap usage.
Grafana is read-only on loopback. Prometheus and the backend metrics endpoint
stay inside Compose. See [Observability](app-frontend/public/docs/pages/observability.html)
for the configuration and how to stop monitoring independently.

## CI, releases, and deployment

| Flow | Trigger | Result |
| --- | --- | --- |
| [CI](.github/workflows/ci.yml) | Push or pull request to `main` | Gradle build, backend unit and PostgreSQL integration tests, frontend tests, TypeScript, Next.js build, and Compose validation |
| [Publish container images](.github/workflows/release.yml) | Push a version tag such as `v1.0.0` | CI checks the tagged revision, then publishes matching frontend and backend images to GitHub Container Registry for Linux amd64 and arm64 |
| [Deploy a tagged release](#deploy-a-tagged-release) | Run the Compose commands with the image prefix and version | Pulls the two images, starts PostgreSQL and the app, and waits for readiness |

[GitHub Actions](https://github.com/NikolaosKantartzopoulos/agenda/actions)
shows build and release runs. The release workflow
uses the repository's `GITHUB_TOKEN` to publish packages. Both images receive
the release tag and a `sha-<commit>` tag.

A release tag ending in `-frontend` or `-backend` publishes only that image
for Linux AMD64 after CI. For example, `v1.0.0-rc.3-frontend` can update an
AMD64 deployment's frontend independently. Its commit tag ends in `-amd64`.
Regular release tags publish both images for Linux AMD64 and ARM64. Use a
regular tag for the two-image Compose installation, or the
[hosted rollout tool](app-infrastructure/README.md#hosted-demo) for an
independent Kubernetes component update.

The backend image accepts `SPRING_DATASOURCE_PASSWORD` and
`SECURITY_JWT_SECRET_KEY` at runtime for deployments that inject credentials.
Local Compose supplies them through its credentials volume.

To publish images, check out the reviewed commit and run:

```sh
git tag v1.0.0
git push origin refs/tags/v1.0.0
```

## Run locally from source

### Native development

Install Java 21, Node.js 22, and Docker with the Compose plugin. Start Docker
before running the backend. From the repository root, install the frontend
dependencies once with `(cd app-frontend && npm ci)`.

Run the backend in one terminal:

```sh
./gradlew bootRun
```

In another terminal, from the repository root:

```sh
cd app-frontend && npm run dev
```

Open [Portfolio Agenda](http://127.0.0.1:31410), select **Signup**, and create
a local account. Then use **Teams** in the account menu to create and select a
team. Next.js forwards API requests to Spring Boot on port `31311`.

Gradle starts a dedicated PostgreSQL container on loopback port `31312`,
waits for it to be ready, and loads the database password and JWT signing key
from the development project's credentials volume. Flyway applies the schema
on startup. The database starts empty and persists between runs. Set
`SPRING_DATASOURCE_URL` and provide your own datasource and JWT configuration
if you want to use an existing database.

Press Ctrl+C in each terminal to stop the apps. To stop the development
database while keeping its data, run this from the repository root:

```sh
docker compose --project-name portfolio-agenda-dev --project-directory . \
  -f app-infrastructure/compose/compose.yaml \
  -f app-infrastructure/compose/compose.native-dev.yaml down
```

### Full Docker stack

Install Docker with the Compose plugin. From the repository root, run:

```sh
docker compose --project-directory . -f app-infrastructure/compose/compose.yaml up --build
```

Open [Portfolio Agenda](http://127.0.0.1:31410), select **Signup**, and create
a local account. After signing in, use **Teams** in the account menu to create
and select a team. Add a calendar event or note to try the app. For a first
transaction, create a category, subcategory, and budget entry first.
The app defaults to English. Change the browser preference under **Settings**
→ **Device language**.

The database starts empty and Flyway applies the schema. Compose creates a
database password and a JWT signing key in a local Docker volume on first run.
Only the frontend port is published, on loopback. Calendar email requires
optional SMTP configuration. Set `app.calendar.tomorrow-digest.frontend-base-url`
if the app uses a different URL in email links.
Seasonal produce starts empty. For a local account you want to use as an
administrator, set `APP_ADMIN_USERNAMES` in the Compose backend environment
to that account's username. It grants app-wide admin access.

Run `docker compose --project-directory . -f app-infrastructure/compose/compose.yaml down` to stop the stack. Its data persists in Docker
volumes the next time it starts.

### Run your own instance on a server

Install Docker with the Compose plugin and clone the repository on your server.
From that checkout, run `docker compose --project-directory . -f app-infrastructure/compose/compose.yaml up --build --wait`. This builds your
checkout and starts with an empty database. It works with private clones and
forks without credentials for the published application images.

The frontend listens on the server's loopback interface. For private access,
open an SSH tunnel from your computer and visit
[Portfolio Agenda](http://127.0.0.1:31410):

```sh
ssh -N -L 127.0.0.1:31410:127.0.0.1:31410 user@your-server
```

For external access, configure your server's HTTPS reverse proxy to forward
your chosen hostname to `127.0.0.1:31410`. PostgreSQL and the backend stay
inside Compose. Signup is enabled in the standalone configuration.

## Deploy a tagged release

From the repository root, set the prefix to the lowercase GitHub repository
path and select a tag whose image publication succeeded. Authenticate with
GHCR first if the packages are private.

```sh
export PORTFOLIO_AGENDA_IMAGE_PREFIX=ghcr.io/your-owner/portfolio-agenda
export PORTFOLIO_AGENDA_VERSION=v1.0.0

docker compose --project-directory . -f app-infrastructure/compose/compose.yaml -f app-infrastructure/compose/compose.release.yaml pull
docker compose --project-directory . -f app-infrastructure/compose/compose.yaml -f app-infrastructure/compose/compose.release.yaml up --detach --wait --wait-timeout 180
docker compose --project-directory . -f app-infrastructure/compose/compose.yaml -f app-infrastructure/compose/compose.release.yaml ps
```

Open [Portfolio Agenda](http://127.0.0.1:31410) once the command succeeds.
The readiness check covers the frontend login page and the backend health
endpoint after migrations. To update, set the new version and repeat the
commands from the same directory to reuse the existing volumes. Stop an
image-based deployment with `docker compose --project-directory . -f app-infrastructure/compose/compose.yaml -f app-infrastructure/compose/compose.release.yaml down`. Before
selecting an earlier version, confirm it can read the current database schema
and have a database backup available.

## Run the CI checks locally

Use Java 21, Node.js 22, and a running Docker engine for Testcontainers.

```sh
./gradlew build --no-daemon
./gradlew :app-backend:app-core:webapp:integrationTest --no-daemon
(cd app-frontend && npm ci && npm test && npm run typecheck && npm run build)

docker compose --project-directory . -f app-infrastructure/compose/compose.yaml config --quiet
docker compose --project-directory . -f app-infrastructure/compose/compose.yaml -f app-infrastructure/compose/compose.demo.yaml config --quiet
docker compose --project-directory . -f app-infrastructure/compose/compose.yaml -f app-infrastructure/compose/compose.demo.yaml --profile monitoring config --quiet
docker compose --project-directory . -f app-infrastructure/compose/compose.yaml -f app-infrastructure/compose/compose.demo.yaml --profile monitoring run --rm --no-deps \
  --entrypoint /bin/promtool prometheus check config /etc/prometheus/prometheus.yml
export PORTFOLIO_AGENDA_IMAGE_PREFIX=ghcr.io/example/portfolio-agenda
export PORTFOLIO_AGENDA_VERSION=v1.0.0
docker compose --project-directory . -f app-infrastructure/compose/compose.yaml -f app-infrastructure/compose/compose.release.yaml config --quiet
sh -n app-infrastructure/compose/initialize.sh
sh -n app-infrastructure/docker/backend-entrypoint.sh
```

## Developing with Codex

The [finance flow map](docs/finance-transaction-export.md) traces a yearly comparison follow-up from the frontend through the transaction API and domain model. Portfolio Agenda packages data for an external AI tool. The user moves data between the two and chooses what to share.

Use the [finance export skill](.agents/skills/review-finance-export/SKILL.md) with a synthetic request to review a proposed change. See [Codex setup and verification](docs/codex.md) for the focused test hook and command rule.

## Source and architecture

- `app-frontend/` contains the Next.js app and
  [architecture notes](app-frontend/public/docs/index.html). The running app
  serves those notes at [Project documentation](http://127.0.0.1:31410/docs/index.html).
- `app-backend/` contains the API and domain modules, including the Flyway migrations.
- [`app-infrastructure/`](app-infrastructure/README.md) contains the Docker images, Compose stack, monitoring configuration, and Kubernetes demo tools.
