#!/usr/bin/env bash
set -euo pipefail

IMAGE_NAME="sandcastle:sandcastle-workshop"

docker run --rm --entrypoint /bin/sh "$IMAGE_NAME" -lc '
  printf "user="; whoami
  id
  printf "node="; node --version
  printf "git="; git --version
  printf "claude="; claude --version
'
