# Infrastructure

- [Compose](compose/) defines the local stack, demo profile, published-image overlay, and AMD64 image build overlay.
- [Docker](docker/) holds both Dockerfiles and the backend entrypoint. The backend builds from the repository root and the frontend builds from `app-frontend/`. Each context uses its existing `.dockerignore`.
- [Monitoring](monitoring/) holds the Prometheus configuration and Grafana provisioning and dashboard for the local demo.
- [Kubernetes](kubernetes/demo/) holds the hosted demo Service, rollout tool, and Secret renderers. The tools use `.deploy-local/demo/` for local registry credentials and generated manifests. That directory is gitignored.

Run Compose commands from the repository root. The explicit project directory keeps the default project name, volume names, and environment-file resolution tied to the checkout.

```sh
docker compose --project-directory . -f app-infrastructure/compose/compose.yaml up --build --wait
docker compose --project-directory . -f app-infrastructure/compose/compose.yaml -f app-infrastructure/compose/compose.demo.yaml up --build --wait
```

See the [repository README](../README.md) for the monitoring profile, published-image installation, and CI checks.

## Hosted demo

From the repository root, render a frontend patch offline with a published image digest.

```sh
python3 app-infrastructure/kubernetes/demo/render-rollout.py ghcr.io/owner/agenda \
  --frontend-only "$PORTFOLIO_FRONTEND_DIGEST"
```

A published version tag can also be resolved using the registry read token in `.deploy-local/demo/credentials/ghcr-read-token`. Pass `--preflight` with the SSH target for server-side validation, or `--apply` for the rollout. Both modes target the existing demo namespace. Use `--help` for the available options. Keep credential files and generated Secrets in local operator storage.
