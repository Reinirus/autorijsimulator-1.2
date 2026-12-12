#!/usr/bin/env bash
# Runs on the cloud computer, never on the learner's Windows laptop.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p .home-preview
exec 9>.home-preview/start.lock
flock -w 300 9
lock_hash="$(sha256sum package-lock.json | cut -d ' ' -f 1)"
if [ ! -f node_modules/.home-preview-lock ] || [ "$(cat node_modules/.home-preview-lock)" != "$lock_hash" ]; then
  npm ci --no-audit --no-fund
  printf '%s' "$lock_hash" > node_modules/.home-preview-lock
fi
# The controller checks branch, commit and actual source bytes before reusing a build.
node scripts/ensure-home-preview.mjs
