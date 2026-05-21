#!/usr/bin/env bash
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
IMAGE_NAME="sandcastle:sandcastle-workshop"
TMP_DOCKER_CONFIG="$(mktemp -d /tmp/sandcastle-docker-config-build.XXXXXX)"
trap 'rm -rf "$TMP_DOCKER_CONFIG"' EXIT

printf '{}\n' > "$TMP_DOCKER_CONFIG/config.json"

cd "$PROJECT_ROOT"
DOCKER_CONFIG="$TMP_DOCKER_CONFIG" DOCKER_BUILDKIT=0 docker build \
  -t "$IMAGE_NAME" \
  --build-arg AGENT_UID="$(id -u)" \
  --build-arg AGENT_GID="$(id -g)" \
  .sandcastle

echo "Built $IMAGE_NAME"
