# FEATURE-058 — Custom code: the author's own head/body bytes, per page

**Issue:** #47 (custom code: per-page head/body injection)
**Commit:** `774f302`
**Probe:** `browser/cdp/probe-custom-code.mjs` — **GREEN**, all three gates, zero console errors
**Gates:** ALL GREEN, live on nanonetes.pages.dev
**Shots:** `FEATURE-058-custom-code.png` (the two mono boxes, the honest note)

## The law

The PAGE editor carries **Custom code** — two mono boxes:

- **HEAD** — meta tags, fonts, verification tokens; injected into `<head>`
  after the title.
- **BODY** — end-of-page snippets; injected before `</body>` (after the fx
  script).

The bytes ride **verbatim** between the `<!--nn-head-->` / `<!--nn-body-->`
markers; extract slices them back verbatim — they are code, not prose, so
no entity decoding. Nothing emits when unused. The wire carries strings,
64 KB cap each, **no format law** — they are the author's own bytes.

## The laws still judge

Custom code is not a law exemption. The composed page runs through the same
law book — an external `<script src="https://…">` in the custom bytes earns
its offline-law violation honestly, and the badge shows the count. The
panel says so in plain words: *"Your own bytes, verbatim. The page's laws
still judge what they carry — an external script earns its violation
honestly."*

## Probe gates

1. **panel** — both boxes exist in the PAGE editor.
2. **emit** — the typed `<meta name="probe-verify">` lands inside `<head>`;
   the body marker div renders.
3. **wire** — save → load returns both byte strings verbatim.
