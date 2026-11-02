# FEATURE-025 — The welcome gallery

**Status**: GREEN · **Employee**: aditi-lib-15 (COO solo) @ campaign dwfrun-2a80997c · **Issue**: #25

A ▦ **Your sites** affordance in the header opens the gallery: **Ready mades** — the nine world templates, each card with honest status (`ready made · domain · N sections` — never a fabricated version count) — and **Recent sites** — a recents list the gallery records itself on click-through (localStorage `nn-recent-sites`, the only edge-safe client-side store), showing the slug + last-opened time. Clicking a ready-made boots that template in place (seed + recompose); clicking a recent navigates to `?slug=`. The empty state tells the truth: "No recent sites yet — open one and it lands here." The store is read FRESH every render — a cleared store shows its honest emptiness, never a cached ghost list (the probe caught the cache bug).

**Studied**: study/wix/getting-started/ (site pickers), scripts/studio-server.ts (the persistence paths), docs/studio-ui-study.md.

**Verification**: probe-welcome.mjs 6/6 RED→GREEN (the affordance opens the gallery · nine labeled ready-mades · click-through boots the template · the recent is recorded and listed · the honest empty state · zero console errors); probe-wspine unregressed; studio battery 13/13.

| shot | shows |
| --- | --- |
| FEATURE-025-1-gallery.png | the gallery: nine ready-mades + the honest empty state |
| FEATURE-025-2-recents.png | the recents list after a click-through |
