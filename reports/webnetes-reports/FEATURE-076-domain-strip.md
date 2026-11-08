# FEATURE-076 — G9 author-facing half: the domain strip

**Their pixels** (`study/wix-studio-ui/about-wix-studio-4.png`): the site's
own `*.wixstudio.io` URL sits in a strip above the canvas. **Ours:** after
a real save, the strip reads `https://<slug>.nanonetes.com` — the
auto-attached subdomain has been live infrastructure since FEATURE-072;
the strip surfaces it. `Connect Domain` (client-owned domains) stays the
CEO's business call — this is the author-facing half only.

**Commit:** `3dcc3eb`
**Probe:** `browser/cdp/probe-domain-strip.mjs` — **GREEN**, all four gates, zero console errors
**Shots:** `FEATURE-076-domain-strip.png` (the copy flash carrying the live
URL, the strip honestly hidden after the slug retype)

## The law

- **Honesty by construction**: the strip appears ONLY when `saveSlug`
  returns ok (an unsaved URL is a lie); a retyped slug hides it until the
  next save; the load path (`?slug=`) shows it for a saved site.
- **Typography-only** (the UI law): a hairline under, soft-ink hint, the
  URL in ink, one accent text-button — no boxes, no chips.
- **The copy affordance** flashes the link; private mode (clipboard
  denied) flashes the URL itself — the message survives either way.

## Probe gates

1. **hidden before any save** — a fresh studio shows no URL.
2. **live after the save** — the strip shows
   `https://probe-domain-….nanonetes.com`, the anchor carries the href.
3. **the real copy** — a trusted click (not an evaluate click — the
   clipboard needs a user gesture) flashes
   "link copied — https://…nanonetes.com".
4. **the retyped slug hides it** · **the load path shows it**.
