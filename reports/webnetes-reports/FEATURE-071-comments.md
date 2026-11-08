# FEATURE-071 — G8-v1: the comments panel — the feedback threads per section

**The gap:** G8's v1 core from the LOOKED-at panels (FINDINGS.md, their
panel 0) — the client feedback threads bound to the sections.
**Commit:** `a9fbadd`
**Probe:** `browser/cdp/probe-comments.mjs` — **GREEN**, zero console errors
**Gates:** ALL GREEN, live on nanonetes.pages.dev
**Shots:** `FEATURE-071-comments.png` (the panel: the threads, the picker, the add row)

## The law

The author's feedback threads live **per section**: pick the section, write
the note, the thread binds. The store rides **both wires** — the edge
(KV, the admin gate on both ends) and the dev server
(`aside/<slug>/comments.json`, the git commit rides). The localStorage
fallback keeps the edge-only sessions honest, and the remote read wins
when the wire answers.

**Scope, honestly:** v1 is the *author's* notes. The clients' own feedback
form on the published site is the next piece. The presence avatars stay
v2 (multiplayer).

## The build

- **The worker**: `GET/POST /api/comments/<slug>` — both ends admin-gated
  (the notes are the studio's; the spam stays out), ≤200 comments, the
  shape law per comment.
- **The dev server**: the same contract, file-backed
  (`aside/<slug>/comments.json`), the git commit riding.
- **The panel**: the COMMENTS rail tab — the threads list (the section
  binding shown, the text, the × delete), the add row (the section picker
  + the text), and the store **persists across sessions** — the carry is
  the feature.

## The client loop, live (2026-11-08, later the same day)

The other half is real: the **published site** (`/site/<slug>`) carries the
**"Leave feedback" widget** — the floating button + the form. The visitor
posts to `POST /api/feedback/<slug>` — **open** (the visitors aren't logged
in), size-capped (2000 chars per note, ≤200 notes), riding the SAME
comments store flagged `client: true`. The author reads them in the
COMMENTS panel flagged *"from a visitor"*. Verified live: the save → the
visitor's post → the author's read, every step 200.

The token law: the admin gate covers the author's writes; the client
feedback is open by design (the visitors), bounded by the caps. The
author's own reads ride the token (the panel attaches it when logged in).

## Probe gates

1. **the threads** — two added (bound to proof + hero), the list carries
   both, the texts persist across a tab reopen (the remote read).
2. **the delete** — the last thread's × removes it; the count drops.
3. **zero** — no console errors.
