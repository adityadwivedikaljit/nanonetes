#!/usr/bin/env bash
# Pre-deploy quality gates (A8, CEO rule 2026-09-28).
#
# Refuses to let a deploy ship unless BOTH are green:
#   1. tests/section-gates.mjs  — all roster sites (semantics, overflow, contact dormancy)
#   2. tests/auth.e2e.mjs       — the live auth contract (sign-in/out/errors;
#      reset-email send removed 2026-10-02 by CEO quota law — see auth.e2e.mjs)
#
# Manages its own dependencies: starts the dev server (:8770) and the profiled
# Chrome (:9222) if they are not already up. SKIP_GATES=1 bypasses — emergency
# only; the bypass is logged loudly and is Aditya's explicit call.
set -uo pipefail
cd "$(dirname "$0")/.."

FAILURES=0
SPAWNED_DEV=0
SPAWNED_CHROME=0

echo "== pre-deploy gates =="

# --- gate 0: type safety (Total Type Safety law, standards §11) ---
# Static, side-effect-free, fast — fails in seconds BEFORE any server/browser
# spin-up, so a red type gate never burns the heavier machinery's cost.
# check: compile-time laws (incl. workers/ since Phase 2). lint: style laws.
# test-models: the shared model battery + real-data drift canaries
# (33 sites / 197 sections / 303 leads / 109 regions / 919 structures).
# test-worker: the 90-case worker battery — node:sqlite shims, fully offline.
# artifacts: every committed generated file is its build — the bundles rebuilt
# into /tmp and compared byte for byte (ADR-0003). It rebuilds nothing in the
# tree; it refuses a deploy whose committed bundle is not what its source builds.
echo "-- gate: typecheck (deno check + lint + models + worker battery + artifacts + test sources) --"
if deno task check && deno task lint && deno task test-models && deno task test-worker \
   && deno task test-artifacts && deno task artifacts && deno task test-admin-nav \
   && (cd tests && deno check --node-modules-dir=manual *.ts); then
  echo "typecheck: GREEN"
else
  echo "typecheck: RED — DEPLOY REFUSED"
  exit 1
fi

wait_url() { # wait_url <url> <tries>
  for _ in $(seq 1 "${2:-20}"); do
    curl -s -o /dev/null --max-time 2 "$1" && return 0
    sleep 1
  done
  return 1
}

# --- dev server (:8770) ---
if curl -s -o /dev/null --max-time 2 http://127.0.0.1:8770/; then
  echo "dev server :8770 — already up"
else
  echo "dev server :8770 — starting…"
  (deno task dev > /tmp/nn-gates-dev.log 2>&1 &)
  SPAWNED_DEV=1
  if ! wait_url http://127.0.0.1:8770/ 25; then
    echo "GATE FAIL: dev server did not start — see /tmp/nn-gates-dev.log"
    exit 1
  fi
fi

# --- profiled Chrome (:9222) ---
# DETERMINISTIC: every deploy meets a FRESH browser. A long-lived instance
# wedges under the fleet's probe traffic (about:blank still answers while
# Network.enable times out) and aborts the gates. The restart costs seconds;
# the failure class is gone. The proven nn-chrome.sh launcher does the work.
pkill -f "[r]emote-debugging-port=9222" 2>/dev/null || true
sleep 2
DISPLAY="${DISPLAY:-:1}" nohup "${NN_BROWSER:-$HOME/dev/workspace/browser/nn-chrome.sh}" > /tmp/nn-gates-chrome.log 2>&1 &
SPAWNED_CHROME=1
if ! wait_url http://127.0.0.1:9222/json/version 25; then
  echo "GATE FAIL: Chrome/CDP did not come up — see /tmp/nn-gates-chrome.log"
  exit 1
fi
echo "chrome :9222 — fresh"

# --- gate 1: section gates (semantics, overflow, contact dormancy, ids) ---
echo "-- gate: section-gates (every roster site, TS) --"
if (cd tests && deno test --allow-read=.. --allow-run --allow-env --allow-net section-gates.ts); then
  echo "section-gates: GREEN"
else
  echo "section-gates: RED"
  FAILURES=$((FAILURES + 1))
fi

# --- gate 2: auth e2e (live Firebase round-trips, TS) ---
echo "-- gate: auth-e2e (live) --"
# live Firebase round-trips carry a first-run timing flake under the shared
# browser (the provider's cold session) — ONE retry before calling it red.
if ! (cd tests && deno test --allow-read=.. --allow-run --allow-env --allow-net auth.e2e.ts); then
  echo "auth-e2e: first run red — retrying once (the known cold-session flake)"
  if (cd tests && deno test --allow-read=.. --allow-run --allow-env --allow-net auth.e2e.ts); then
    echo "auth-e2e: GREEN (on retry)"
  else
    echo "auth-e2e: RED"
    FAILURES=$((FAILURES + 1))
  fi
else
  echo "auth-e2e: GREEN"
fi

if [ "$SPAWNED_DEV" = "1" ]; then
  pkill -f "scripts/dev-server.ts" 2>/dev/null || true
fi

if [ "$FAILURES" -gt 0 ]; then
  echo ""
  echo "PRE-DEPLOY GATES: $FAILURES RED — DEPLOY REFUSED."
  echo "Fix the failures, or run with SKIP_GATES=1 to bypass (emergency only — logged)."
  exit 1
fi

echo ""
echo "PRE-DEPLOY GATES: ALL GREEN"
