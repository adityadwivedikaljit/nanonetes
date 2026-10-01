#!/usr/bin/env bash
# Deploy the whole bundle (brand site + all therapist sites + router) to
# Cloudflare Pages. Requires a one-time Cloudflare authorization:
#   deno run -A npm:wrangler login      (or: npx wrangler login)
set -euo pipefail
cd "$(dirname "$0")/.."

# Deno runs everything we own (manifest sync). The deploy itself invokes
# wrangler under Node: wrangler's Pages bundler trips over Deno's
# node-compat polyfills (unenv resolution), while Node runs it clean.
# Credentials (~/.config/.wrangler) are shared between both runtimes.
if command -v deno >/dev/null 2>&1; then
  deno task sync
else
  node scripts/sync-manifest.mjs
fi

# Stamp the test-contact layer (roster/contact-test.json) into every
# therapist site. Dormant while that config has testMode=false — but the
# block must always be present so a later flip needs no markup surgery.
if command -v deno >/dev/null 2>&1; then
  deno task contact
else
  node scripts/inject-contact-layer.mjs
fi
# Stamp the feature switchboard (roster/features.json). Sites at default
# config are untouched (byte-identical to authored); disabled features are
# removed + stashed so the flip back is byte-exact (B6).
if command -v deno >/dev/null 2>&1; then
  deno task features
else
  node scripts/inject-features.mjs
fi
# A8 deploy gate (CEO rule): quality gates must be green before shipping.
# SKIP_GATES=1 bypasses — emergency only, logged loudly.
if [ "${SKIP_GATES:-0}" = "1" ]; then
  echo "⚠ SKIP_GATES=1 — pre-deploy quality gates BYPASSED (emergency deploy)."
else
  bash scripts/pre-deploy-gates.sh
fi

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
mkdir -p "$STAGE"
cp -r public "$STAGE/public"
cp -r roster "$STAGE/roster"
grep -rl "@@V@@" "$STAGE/public" | xargs sed -i "s/@@V@@/$STAMP/g"

$WRANGLER pages deploy "$STAGE/public" --project-name nanonetes --commit-dirty=true
echo
echo "Live at: https://nanonetes.pages.dev  (+ your custom domains once attached)"
