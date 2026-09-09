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
WRANGLER="npx -y wrangler"

if ! $WRANGLER whoami >/dev/null 2>&1; then
  echo "warning: whoami check failed — attempting deploy anyway (it will error clearly if unauthenticated)"
fi

$WRANGLER pages deploy public --project-name nanonetes --commit-dirty=true
echo
echo "Live at: https://nanonetes.pages.dev  (+ your custom domains once attached)"
