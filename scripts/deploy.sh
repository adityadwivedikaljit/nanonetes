#!/usr/bin/env bash
# Deploy the whole bundle (brand site + all therapist sites + router) to
# Cloudflare Pages. Requires a one-time Cloudflare authorization:
#   deno run -A npm:wrangler login      (or: npx wrangler login)
set -euo pipefail
cd "$(dirname "$0")/.."

# Prefer Deno; fall back to npm if this machine ever loses it.
if command -v deno >/dev/null 2>&1; then
  WRANGLER="deno run -A npm:wrangler"
  deno task sync
else
  WRANGLER="npx -y wrangler"
  node scripts/sync-manifest.mjs
fi

if ! $WRANGLER whoami >/dev/null 2>&1; then
  echo "Not authorized with Cloudflare. Run: deno run -A npm:wrangler login"
  exit 1
fi

$WRANGLER deploy
echo
echo "Live at: https://nanonetes.pages.dev  (+ your custom domains once attached)"
