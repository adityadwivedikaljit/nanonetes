#!/usr/bin/env bash
# Deploy the whole bundle (brand site + all therapist sites + router) to
# Cloudflare Pages. Requires a one-time Cloudflare authorization:
#   deno run -A npm:wrangler login      (or: npx wrangler login)
set -euo pipefail
cd "$(dirname "$0")/.."

# Deno runs everything we own (manifest sync — TypeScript since Phase 3:
# node can no longer run these scripts, so deno is a hard prerequisite).
# The deploy itself invokes wrangler under Node: wrangler's Pages bundler
# trips over Deno's node-compat polyfills (unenv resolution), while Node
# runs it clean. Credentials (~/.config/.wrangler) are shared.
if ! command -v deno >/dev/null 2>&1; then
  echo "deno is required (the generators are TypeScript since Phase 3)." >&2
  exit 1
fi
deno task sync

# Stamp the test-contact layer (roster/contact-test.json) into every
# therapist site. Dormant while that config has testMode=false — but the
# block must always be present so a later flip needs no markup surgery.
deno task contact
# Stamp the feature switchboard (roster/features.json). Sites at default
# config are untouched (byte-identical to authored); disabled features are
# removed + stashed so the flip back is byte-exact (B6).
deno task features
# A8 deploy gate (CEO rule): quality gates must be green before shipping.
# SKIP_GATES=1 bypasses — emergency only, logged loudly.
if [ "${SKIP_GATES:-0}" = "1" ]; then
  echo "⚠ SKIP_GATES=1 — pre-deploy quality gates BYPASSED (emergency deploy)."
else
  bash scripts/pre-deploy-gates.sh
fi

# Phase 4a: bundle the platform frontends (web/apps → public/assets/app).
# After the gates, before staging — the bundle is a build artifact, never committed.
deno task build-web
deno task edge-worker

WRANGLER="npx -y wrangler"

if ! $WRANGLER whoami >/dev/null 2>&1; then
  echo "warning: whoami check failed — attempting deploy anyway (it will error clearly if unauthenticated)"
fi

# Stamp @@V@@ in asset URLs with the current commit, from a staging copy so
# the repo keeps the token. Phones revalidate CSS/JS the moment we push.
# roster/ ships alongside the staging public/ because _worker.js bundles
# its import of ../roster/site-map.js at upload time.
STAMP=$(git rev-parse --short HEAD 2>/dev/null || date +%Y%m%d%H%M%S)
STAGE=/tmp/nanonetes-stage
rm -rf "$STAGE"
mkdir -p "$STAGE/public"
# Studio is a separate worker-first deployment. Do not put its catalogue, source
# editor, or project files in a Pages asset bundle (including preview aliases).
tar -C public --exclude='./studio' --exclude='./__studio-private' -cf - . | tar -C "$STAGE/public" -xf -
# Lead-intel dirs (instagram/) are internal — stripped from staging, never deployed.
find "$STAGE/public" -depth -type d -name instagram -exec rm -rf {} +
# Cloudflare Pages refuses any file over 25 MiB. Oversized solids are stripped
# from staging LOUDLY (they stay in the repo; region-context.html loads each
# subject solid per-key in try/catch, so a stripped solid loses one mesh,
# never the page or its glass context).
OVERSIZED=$(find "$STAGE/public" -type f -size +25M)
if [ -n "$OVERSIZED" ]; then
  echo "-- staging: files over the 25 MiB Pages cap (stripped here, kept in repo) --"
  echo "$OVERSIZED"
  find "$STAGE/public" -type f -size +25M -delete
fi
cp -r roster "$STAGE/roster"
# The studio's boot APIs as deploy-time JSON (the live studio boots from these
# — /api/citizens, /api/templates answered by the edge router from CDN files).
deno run --allow-read=. --allow-write="$STAGE/public/assets/studio" scripts/studio-boot-api.ts "$STAGE/public/assets/studio"
# Guard the separation even if a later generator starts emitting Studio files.
if [ -e "$STAGE/public/studio" ] || [ -e "$STAGE/public/__studio-private" ]; then
  echo "Refusing to deploy private Studio files through Pages." >&2
  exit 1
fi
grep -rl "@@V@@" "$STAGE/public" | xargs sed -i "s/@@V@@/$STAMP/g"

# The edge worker: the typed source bundles into public/_worker.js.
#
# --branch=main is NOT optional. Wrangler decides production-vs-preview from the
# branch it uploads as: anything else (`HEAD` when git is detached, or a feature
# branch) lands as a PREVIEW deployment and production keeps serving the last
# `main` build. That is a silent no-op deploy — discovered 2026-12-05 when a
# "successful" deploy left the live site on a build from hours earlier. The flag
# makes every run from this script a production release.
$WRANGLER pages deploy "$STAGE/public" --project-name nanonetes --branch=main --commit-dirty=true
echo
echo "Live at: https://nanonetes.pages.dev  (+ your custom domains once attached)"
