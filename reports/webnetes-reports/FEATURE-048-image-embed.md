# FEATURE-048 — The Image embed law: the picture works everywhere

**Issue:** #64 (CEO report: *"Image doesnt work at all. Its very bad UI and UX."*)
**Commit:** `41b0bf4` — studio(image): the embed law
**Probe:** `browser/cdp/probe-embed.mjs` — **GREEN**, zero console errors
**Shots:** `FEATURE-048-image-embed.png` (in this folder)

## The law

Uploading a picture must work **everywhere the studio runs** — with no media
server, no page slug, no backend of any kind. The old flow refused with
`NetworkError` + "Name the page first (the slug)" and left the author with a
broken element. Now:

1. **Server path first** — when a media backend answers, the file lands in the
   page's own asset tree (`assets/studio/…`), the tile appears, the click assigns.
2. **The embed fallback** — when no backend answers (the edge deploy, the plane,
   the demo), the picture travels **inside the page itself** as a data URL,
   assigned straight to the prop. The image renders everywhere, forever, offline.
3. **The 400 KB cap stays** — embedded pictures live in the model; the page
   stays light.

## The UX pack (what the report was actually about)

- **The row says what it is.** A data URL shows as
  *"(embedded picture, N KB — click to replace)"* — never the base64 wall.
  The thumbnail beside it shows the truth. (paint in `mediaInput`)
- **The reassurance outlives the pop.** The old green message was written into
  the popover and then deleted by `closePop()` — never seen. It now lands on
  the row itself and fades after 6 s.
- **The no-slug state stops lying.** It no longer blocks: *"Server uploads
  need the page's name (the slug). Upload a picture above works anyway — it
  embeds in the page itself."*
- **`repaint` is passed to the Kiln.** The assign/embed paths repaint the media
  row directly — `__syncReset` only toggles the ⟲ button and never showed the
  new value.

## The probe autopsy (why "nothing happened" reproduced)

Two bugs were the probe's, not the studio's — both are now probe law:

1. **The tall-placeholder click.** The Image placeholder composes ~1506 px tall.
   `scrollIntoView(block:center)` puts its top at a negative viewport y; the
   probe's `top + 24` click hit nothing, the element never selected, the Kiln
   never opened. **Law: click inside the element's visible intersection.**
2. **The selector-list trap.** `querySelector('img, .pic')` returns the *figure*
   first — which has no `src`. **Law: name the exact child** (`img`).

## Gates

- typecheck GREEN, lint GREEN, test-models GREEN, test-worker GREEN
- section-gates GREEN (every roster site)
- auth-e2e: the cold-session flake ate two runs (contract-injection timing,
  then a CDP ProtocolError mid-lifecycle) — known issue, tracked for the
  first-run timing fix.
