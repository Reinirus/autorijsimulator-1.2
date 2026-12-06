#!/usr/bin/env bash
# Runs on the cloud computer, never on the learner's Windows laptop.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p .home-preview
exec 9>.home-preview/start.lock
flock -w 300 9
if node scripts/home-preview.mjs --check >/dev/null 2>&1; then
  echo 'Autorijsimulator is klaar op http://localhost:4173/'
  exit 0
fi
lock_hash="$(sha256sum package-lock.json | cut -d ' ' -f 1)"
if [ ! -f node_modules/.home-preview-lock ] || [ "$(cat node_modules/.home-preview-lock)" != "$lock_hash" ]; then
  npm ci --no-audit --no-fund
  printf '%s' "$lock_hash" > node_modules/.home-preview-lock
fi
# BASE_PATH is explicit: the forwarded HTTPS address serves this build at its root.
BASE_PATH=/ npm run build
nohup node scripts/home-preview.mjs >.home-preview/server.log 2>&1 < /dev/null 9>&- &
printf '%s' "$!" > .home-preview/server.pid
for ((attempt=0;attempt<60;attempt++)); do
  if node scripts/home-preview.mjs --check >/dev/null 2>&1; then
    echo 'Autorijsimulator is klaar op http://localhost:4173/'
    exit 0
  fi
  sleep 1
done
echo 'De preview is niet gestart. Raadpleeg .home-preview/server.log of start de Codespace opnieuw.' >&2
exit 1
