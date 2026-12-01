#!/usr/bin/env bash
# LEAN therapist ship (2026-11-06, CEO: a one-site save must not run the whole
# platform). Content-only saves skip the full deploy.sh pipeline (manifest
# sync, gates, bundle rebuild): stage → strip intel → stamp → deploy.
# deploy.sh remains the FULL deploy (new bundles, roster changes, releases).
set -euo pipefail
cd "$(dirname "$0")/.."

STAGE=/tmp/nanonetes-ship-stage
rm -rf "$STAGE"
mkdir -p "$STAGE"
cp -r public "$STAGE/public"
cp -r roster "$STAGE/roster"   # _worker.js bundles ../roster/site-map.js at upload time
# Lead-intel dirs are internal — stripped, never deployed.
find "$STAGE/public" -depth -type d -name instagram -exec rm -rf {} +
# Fresh cache-busting stamps (the repo keeps @@V@@ tokens; staging gets hashes).
STAMP=$(git rev-parse --short HEAD 2>/dev/null || date +%Y%m%d%H%M%S)
grep -rl "@@V@@" "$STAGE/public" | xargs -r sed -i "s/@@V@@/$STAMP/g"

npx -y wrangler pages deploy "$STAGE/public" --project-name nanonetes --commit-dirty=true
