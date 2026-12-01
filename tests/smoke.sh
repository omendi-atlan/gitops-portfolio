#!/usr/bin/env bash
set -euo pipefail

docker build -t gitops-portfolio:test .
container_id="$(docker run -d -p 8080:8080 gitops-portfolio:test)"
cleanup() { docker rm -f "$container_id" >/dev/null 2>&1 || true; }
trap cleanup EXIT

for attempt in $(seq 1 20); do
  if curl --fail --silent http://127.0.0.1:8080/health >/dev/null; then
    break
  fi
  sleep 1
done

curl --fail --silent http://127.0.0.1:8080/ | grep -q "Mongezi Mahlangu"
curl --fail --silent http://127.0.0.1:8080/ | grep -q "Cloud Engineering"
echo "PASS: container health and portfolio content"
