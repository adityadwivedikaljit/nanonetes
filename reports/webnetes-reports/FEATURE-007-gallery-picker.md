# FEATURE-007 — The gallery card: layout thumbnails + playback toggles

**Status**: GREEN · **Employee**: aditi-shelf-11 @ campaign dwfrun-2a80997c · **Issue**: #7

The shelf's Gallery card stopped being a data prop and became a choice you make with your eyes. The card now renders the three layouts as small RENDERED thumbs — **Grid**, **Masonry**, **Carousel** (named layouts, never codenames, per the studio doctrine) — each composed live through the library's own `thumbHtml` pipeline with four schematic reel figures, so the three layouts actually LOOK different (before, the defaults' empty `reels: []` made every thumb render identically: a title and one caption, three times). The pressed card reads the truth compose uses — the placed instance's variant, else the selection, else the first — so the card never lies about what the page wears.

Beneath the thumbs, **carousel-only playback toggles** — Autoplay and Arrows — appear when the card wears Carousel and vanish on Grid/Masonry (the `whenVariant` law, on the card). A toggle writes the per-instance draft (`state.working[instanceId].autoplay/arrows`, PKG-013) and fires `S.scheduleCompose()` — the one writer (recompose + journal + dirty + autosave) — so the choice lands through the same draft/model-update path every editor uses: journaled, undoable, and reflected in the composed preview's bytes (`car-play` / `car-arrow` render only when their toggle is on). The layout choice itself rotates through `S.pickVariant` — every placed section of the kind, the Mirror's Layout section, and the compose. When the gallery is the selection, the shelf's toggle also re-renders the inspector, so no editor ever shows a stale value.

The schematic tiles are honest: their reel paths are empty strings — a `<source>` with no URL fetches nothing and renders the framed 4:5 tile box itself, which is the point (Wix's own layout thumbs in the on-disk captures are miniature schematics, never real media). Zero console noise; the real page keeps the draft's own reels untouched.

**Studied**: `study/wix/CATEGORY-INDEX.md` (the galleries row — "Largest set: gallery add/setup, layout switching, design customization…", 100 images incl. 1816 "adjusting your gallery settings" — the Wix gallery-settings reference this picker mirrors), `nanonetes/docs/studio-ui-study.md` (the chrome law; "The library becomes a GRID OF RENDERED THUMBNAILS… never text"; "Variants are named layouts… never codenames"; WX-017 choose-by-eye; the Dublin Layout section), `shared/webnetes/catalog/citizens/feed.ts` (the variants ARE the layouts; playback toggles are carousel-only enums, byte-dormant elsewhere), and the shelf's model path in `public/studio/js/library.js` + `state.js` + `compose.js` (scheduleCompose — the one writer).

**Verification**: `probe-galpick.mjs` 6/6 RED→GREEN —
1. `g1_layoutThumbsNamedAndPressed` — three named thumbs, pressed to the placed variant
2. `g2_thumbsShowTheLayout` — ≥3 reel figures per thumb's bytes + masonry's `column-count` + carousel's `car-strip`
3. `g3_togglesCarouselOnly` — 0 toggles on grid; Autoplay + Arrows on carousel
4. `g4_toggleWritesThroughTheModelPath` — draft `autoplay:"on"` on feed-1, journal 2→3, the preview gains `car-play`
5. `g5_arrowsRenderAndReverse` — `car-arrow` renders, `car-play` reverses off, grid dismisses the toggles
6. `g6_zeroConsoleErrors` — clean end to end

RED transcript (pre-fix): exit 1 — g1 false (codename labels, all pressed=false while the placed feed wears grid), g2 false (no reel figures in any thumb), toggles absent. Evidence: `release/evidence/aditi-shelf-11.md`.

| shot | shows |
| --- | --- |
| FEATURE-007-0-shelf-gallery-card.png | the Gallery card: Grid pressed (accent ring), Masonry two columns, Carousel a clipped strip — real tile miniatures |
| FEATURE-007-1-carousel-with-playback-toggles.png | Carousel pressed; Autoplay + Arrows chips beneath; the Mirror's Layout section agreeing (feed · #feed-1) |
| FEATURE-007-2-carousel-autoplay-on.png | the Autoplay chip pressed, accent dot filled |
| FEATURE-007-3-arrows-in-preview.png | the composed feed band with the ‹ › arrows riding the carousel strip, both toggles pressed |
