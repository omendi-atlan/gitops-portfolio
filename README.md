# Mongezi Mahlangu — GitOps Portfolio

A static, containerised engineering portfolio demonstrating a GitOps delivery path with Docker, GitHub Actions, GitHub Container Registry, Kubernetes, Kustomize and Argo CD.

## Architecture

```text
Developer push
    │
    ▼
GitHub Actions ── build + smoke test
    │
    ├── build/push immutable image tag to GHCR
    │
    └── update production Kustomize image tag
                 │
                 ▼
             Git repository
                 │
                 ▼
              Argo CD
                 │
                 ▼
        Kubernetes Deployment
```

## Run locally

```bash
docker build -t gitops-portfolio:local .
docker run --rm -p 8080:8080 gitops-portfolio:local
```

Open http://localhost:8080. Health endpoint: http://localhost:8080/health.

## CI/CD

The workflow in `.github/workflows/ci-cd.yml`:

1. Builds the container on pull requests and pushes.
2. Starts the container and verifies the health endpoint and portfolio content.
3. On pushes to `main`, publishes an immutable commit-SHA image to GHCR.
4. Updates `k8s/overlays/prod/kustomization.yaml` to that exact image tag and commits the GitOps change.
5. Argo CD detects the changed manifest and synchronises the Kubernetes workload.

The workflow uses the repository's `GITHUB_TOKEN` with `packages: write` and `contents: write`. No personal access token is stored in source.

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

## Projects presented

| Project | Focus | Evidence |
|---|---|---|
| AERIS | Python, OpenCV, MediaPipe, gesture interaction | [Repository](https://github.com/omendi-atlan/AERIS) |
| EXAMGEN AI | Next.js, TypeScript, AI generation, Cloudflare Worker | [Repository](https://github.com/omendi-atlan/examgen-ai) |
| Orbital Command Console | C#, OOP, events, exceptions, threading | [Repository](https://github.com/omendi-atlan/SpaceStationConsole) |
| CNA271 Calculator | C#, .NET, Docker | [Repository](https://github.com/omendi-atlan/CNA271-Student-Exam-Qualification-Calculator) |
| Wildlife Records System | C#, Windows Forms, record management | [Repository](https://github.com/omendi-atlan/Kremetart-Boabab-Ridge-Wildlife-Rehabilitation-Records-System) |

Project labels distinguish coursework, prototypes and ongoing development; the site does not present student projects as production services.

## Important deployment notes

- GHCR package visibility may need to be changed to public for clusters without registry credentials.
- The first deployment requires a reachable Kubernetes cluster and Argo CD.
- GitHub Actions can build and publish the image, but it cannot create or configure your cluster.
- Cloud provider credentials are not required by this repository workflow because Argo CD performs cluster reconciliation from inside the cluster.
- The built-in GitOps loop is intentionally manifest-driven; image tags are immutable commit SHAs rather than `latest`.

## Validation

Pull requests build the Docker image and run a container smoke test. The workflow does not claim that a cluster deployment has occurred unless Argo CD is connected and reports a healthy sync.
