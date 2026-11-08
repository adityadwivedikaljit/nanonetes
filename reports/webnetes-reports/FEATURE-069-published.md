# FEATURE-069 — THE PUBLISHED SITE: a saved model renders at its own URL

**The other half of the edge save** — a site the world can finally see.
**Commit:** `aabd7f1`
**Gates:** ALL GREEN, live on nanonetes.com
**The live proof:** `nanonetes.com/site/probe-edge` — 200, the title
*"The Edge Save Works"*, the edge-written text rendering
**Shots:** in this folder

## The law

A site saved from the studio is **public at its own URL**:
`nanonetes.com/site/<slug>` — the KV model, composed **server-side** by the
worker (it bundles the compose chain: pure string logic, DOM-free), served
as HTML to the world. The honest 404 for unbuilt slugs; the 400 for
illegal ones.

## The structure

- **The worker source moved to `workers/edge/worker.ts`** — the
  typechecked tree. It lived in `public/` where `deno check` never looked;
  its laws were invisible. Now: the typed envelope (`Env`), the null
  guards, the SITES record typed — the worker's laws are company law.
- **esbuild bundles it** to `public/_worker.js` at deploy (the `edge-worker`
  task, wired into `deploy.sh`). The Pages bundler resolves `.js` imports
  but not the parent-tree `.ts` — the bundle step owns the TS resolution.

## The loop, real end to end

1. The author edits in the studio, saves (the admin gate) → KV.
2. The world loads `nanonetes.com/site/<slug>` → the composed site.
3. The author reloads `?slug=<the-slug>` in the studio → edits → save.

The pitch's promise — *live at its own URL, you edit it yourself* — is
demonstrable to a prospect on their own browser.

## The live gates

1. **the published site** → 200, the title and the body from the KV model.
2. **an unknown slug** → the honest 404.
3. **an illegal slug** → 400.
