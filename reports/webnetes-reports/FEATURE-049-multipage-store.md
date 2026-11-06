# FEATURE-049 — The multi-page store slice: `site~page` saves as its own site

**Census:** #48 (the multi-page store slice — per-page models in the saved artifact)
**Commits:** `8c55794` (the slice) · `53eb767` (strict-index fix)
**Probe:** `browser/cdp/probe-multipage.mjs` — **GREEN**, zero console errors
**Gates:** ALL GREEN (typecheck, lint, models 105, worker 101, section-gates, auth-e2e)
**Shots:** `FEATURE-049-multipage-store.png` (in this folder)

## The law

A slug names a **site** (`my-site`) or one of its **pages** (`my-site~about`):
lowercase letters and digits, dashes between words, exactly one `~` separating
the site from its page name. One source of truth: `shared/webnetes/studio/slug.ts`
(`PAGE_RE`, `SLUG_RE`, `siteOf`). The grammar is mirrored inline in the browser
bundles (save.js, state.js) — plain JS cannot import shared TS; the two stay
identical by law.

## What was broken

The Pages registry navigated to pages that could **never persist**: the
server's slug law refused every `site~page` on save, load, history, drafts and
media. Six inline copies of the law, all blind to the composite. A sub-page's
edits lived in the tab alone.

## What landed

- **The wire accepts the composite everywhere**: `/api/save`, `/api/site/<slug>`,
  `/api/history/<slug>` (+ restore), draft keys (`draft-site~page` — itself
  composite-legal), the media write/read, the IG harvest.
- **Media and IG stay site-scoped**: `aside/<site>/assets/studio/…` — a page's
  upload lands in its site's tree, never a per-page fork (`siteOf` strips the
  page on every wire path).
- **The top bar tells the truth**: `?slug=` fills `#slug-input` on boot, and an
  **empty** input falls back to the URL — the old `??` fallback never fired on
  an existing-but-empty input (`""` is not nullish), so Save demanded a slug
  the page already knew.
- **Versions are per page**: history keys on the full slug — `site~about`
  carries its own journal.

## The probe (real browser, real button)

1. Seed `probe-site~about` through the wire → laws clean.
2. Boot `?slug=probe-site~about` → the top bar carries the composite, 8 sections render.
3. Edit the title, press the real save path → badge `laws · clean · 9`, flash `saved`.
4. Reload the URL → the edited title comes back; dirty cleared; no errors.

## Known limits (honest)

- Removing a page from the registry unlists it; its saved model stays on disk
  (an orphan nothing loads). A delete route is a separate small package.
- The edge deploy still has no persistence backend — the slice is a
  server-feature (dev/control-plane), the edge keeps the embed path.
