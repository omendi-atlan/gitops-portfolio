# Mongezi Mahlangu — GitOps Portfolio

A static, containerised engineering portfolio demonstrating a GitOps delivery path with Docker, GitHub Actions, GitHub Container Registry (GHCR), Kubernetes, Kustomize and Argo CD.

## See the portfolio

These images were captured from the actual static website served from this branch with Playwright Chromium.

![Portfolio homepage showing the engineering identity and hero presentation](assets/screenshots/portfolio-homepage.png)

*Homepage and full-page presentation.*

![Selected engineering projects section from the actual portfolio website](assets/screenshots/portfolio-selected-work.png)

*Selected work section, captured from the rendered project list.*

See [visual evidence provenance and reproduction](docs/VISUAL_EVIDENCE.md). Website screenshots demonstrate the presentation layer only; they do not establish a live Kubernetes deployment or Argo CD reconciliation.

> **Maintenance:** Last reviewed 7 December 2026. CI runs on pull requests, pushes to `main`, weekly schedule and manual dispatch. Dependabot checks GitHub Actions and Docker dependencies weekly.

## Architecture

```text
Developer change
      |
      v
GitHub Actions
  |-- build container
  |-- run health/content smoke checks
  |-- render and validate Kustomize output
  |
  +-- main branch only:
       |-- publish immutable commit-SHA image to GHCR
       |-- update production Kustomize image tag
                    |
                    v
             GitOps repository
                    |
                    v
                 Argo CD
                    |
                    v
             Kubernetes workload
```

The CI pipeline validates and publishes artifacts. Argo CD is responsible for pulling the desired state and reconciling a connected cluster. A successful CI run does **not** by itself prove that a cluster deployment is healthy.

## Repository structure

| Path | Purpose |
|---|---|
| `.github/workflows/ci-cd.yml` | Build, smoke-test, render manifests and publish immutable images |
| `.github/dependabot.yml` | Weekly updates for GitHub Actions and Docker base images |
| `argocd/application.yaml` | Argo CD Application definition |
| `k8s/base/` | Reusable Deployment and Service resources |
| `k8s/overlays/prod/` | Production namespace and image configuration |
| `tests/smoke.sh` | Local container health and content check |
| `Dockerfile`, `nginx.conf` | Unprivileged NGINX container and web-server configuration |
| `index.html`, `styles.css`, `app.js` | Portfolio website |

## Run locally

Requirements: Docker.

```bash
docker build -t gitops-portfolio:local .
docker run --rm -p 8080:8080 gitops-portfolio:local
```

Open [http://localhost:8080](http://localhost:8080). Health endpoint: [http://localhost:8080/health](http://localhost:8080/health).

Run the smoke test:

```bash
bash tests/smoke.sh
```

Render the production manifests locally with Kustomize:

```bash
kustomize build k8s/overlays/prod
```

## CI/CD workflow

The workflow in `.github/workflows/ci-cd.yml`:

1. Builds the container on pull requests and pushes.
2. Starts the container and checks the health endpoint and expected portfolio content.
3. Renders the production Kustomize overlay and checks that the expected workload resources and immutable image reference are present.
4. On pushes to `main`, publishes an image tagged with the exact source commit SHA to GHCR.
5. Updates `k8s/overlays/prod/kustomization.yaml` to that image tag and commits the GitOps change.
6. Does not publish a new image for scheduled or manually dispatched verification runs.

The workflow uses the repository's `GITHUB_TOKEN` with narrowly scoped `contents: write` and `packages: write` permissions in the publish job. No personal access token is stored in source.

### Automated maintenance

- GitHub Actions runs weekly and can also be started manually.
- Dependabot checks GitHub Actions references and the Docker base image weekly, opening update pull requests where updates are available.
- Dependency update pull requests pass through the same build and validation workflow before they can be merged.

## Deploy with Argo CD

Requirements:
- A Kubernetes cluster with Argo CD installed.
- Argo CD can read this GitHub repository.
- The GHCR image is public, or the cluster has a valid image-pull secret.

Apply the Application manifest:

```bash
kubectl apply -f argocd/application.yaml
```

Argo CD watches `k8s/overlays/prod` on `main`. Automated sync, pruning and self-healing are enabled.

The repository contains deployment configuration; actual deployment requires a reachable cluster and a correctly configured Argo CD installation. Do not interpret a passing GitHub Actions run as proof of a live deployment.

## Security and operational decisions

- The container uses the unprivileged NGINX image and listens on port 8080.
- Kubernetes runs the workload as a non-root user, disables service-account token automounting, drops Linux capabilities and uses a read-only root filesystem with writable temporary volumes.
- Image tags use commit SHAs rather than the mutable `latest` tag.
- CI publishes images but does not hold cluster credentials. Argo CD performs cluster reconciliation from inside the cluster.
- GHCR package visibility may need to be changed to public for clusters without registry credentials.
- The first deployment requires a reachable Kubernetes cluster and Argo CD.
- Secrets must not be committed to this repository.

## Selected engineering work

This repository is itself a portfolio project: it combines a responsive static website with a container build, automated verification, immutable image publication and declarative Kubernetes delivery configuration.

Other selected work:

| Project | Focus | Evidence |
|---|---|---|
| AERIS | Python, OpenCV, MediaPipe, gesture interaction | [Repository](https://github.com/omendi-atlan/AERIS) |
| EXAMGEN AI | Next.js, TypeScript, AI generation, Cloudflare Worker | [Repository](https://github.com/omendi-atlan/examgen-ai) |
| Orbital Command Console | C#, OOP, events, exceptions, threading | [Repository](https://github.com/omendi-atlan/SpaceStationConsole) |
| CNA271 Calculator | C#, .NET, Docker | [Repository](https://github.com/omendi-atlan/CNA271-Student-Exam-Qualification-Calculator) |
| Wildlife Records System | C#, Windows Forms, record management | [Repository](https://github.com/omendi-atlan/Kremetart-Boabab-Ridge-Wildlife-Rehabilitation-Records-System) |

Project labels distinguish coursework, prototypes and ongoing development; the site does not present student projects as production services.

## Maintenance checklist

When changing the project:

- Update the website and README together when project details or capabilities change.
- Keep Kubernetes changes under `k8s/` and validate the rendered production overlay.
- Never commit credentials, kubeconfigs, registry tokens or plaintext secrets.
- Prefer immutable image references and review dependency-update pull requests.
- Check the GitHub Actions run after merging.
- Check Argo CD application health separately when a cluster is connected.

## License

No license is currently declared. Contact the repository owner before reusing the project beyond GitHub's default viewing and forking permissions.
