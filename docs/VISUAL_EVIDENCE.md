# GitOps portfolio visual evidence

## Capture method

Run **Capture portfolio visual evidence** manually from the `visual-portfolio/gitops-web-demo` branch. The workflow serves the checked-out website and captures it with Playwright Chromium. Generated PNG files are committed to `assets/screenshots/` on this branch only.

## Planned captures

| Asset | Actual state captured | Verification |
|---|---|---|
| `portfolio-homepage.png` | Homepage hero and full page | HTTP success and hero landmark present |
| `portfolio-selected-work.png` | Selected-work section in the actual website | `#work` landmark located and scrolled into view |

## Authenticity boundary

The captures demonstrate the static portfolio website. They do not prove that a Kubernetes cluster is connected or that Argo CD has reconciled a live workload. CI build/publish evidence and live cluster health evidence remain separate proof obligations.

## Reproduction

The workflow installs Playwright Chromium, serves the repository root using Python's static HTTP server, runs `.github/scripts/capture-visuals.mjs`, and commits generated images to this feature branch. Inspect image freshness and content before adding them to the public README.
