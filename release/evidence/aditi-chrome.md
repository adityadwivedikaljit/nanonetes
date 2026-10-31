# aditi-chrome @ dwfrun-2a80997c — PKG-RESKIN: the studio chrome, Wix-exact (2026-11-01)

**Decision of record**: the CEO chose Wix-exact chrome (2026-11-01) from four options — the editor chrome becomes the Wix editor look; composed sites keep their own design. THE CHROME LAW sits at the top of docs/studio-ui-study.md.

**Provenance**: begun by the aditi-canvas-1 employee in the campaign run (uncommitted when the DriverError killed the run), finished + verified + landed by the COO under the solo-execution law. +353/−132 across index.html, studio.css, boot.js, state.js.

**The change**: white icon toolbar (brand left · device toggles centered as icon pills · undo/redo icons wired to the Journal · theme select · laws badge · revert icon · slug · blue #116DFF Save), Wix-style shelf panels (ADD/LAYERS icon tabs, category chips, citizen tiles as shadowed cards with live thumbnails), layer rows with icons, the inspector as titled white panels (LAYOUT variant cards, CONTENT inputs, APPEARANCE), subtle two-step shadows, hairlines. All JS hooks preserved; the preview bytes untouched (g10 asserts no chrome CSS/nodes leak into the composed page).

**RED** (probe-chrome.mjs): 10/11 — the last gate was a console 404: the studio shipped no favicon. Fixed with an inline SVG data-URI icon.

**GREEN**: probe-chrome 11/11 · probe-drag GREEN (message-bus evidenced: nnReorder fired, order moved) · probe-snap GREEN (line snapped at the hero's top edge y=105, one drop target, order moved) · probe-inplace, probe-history, probe-hover GREEN · batteries: studio 13/13, layout 30/30, catalog 59/59 · fleet 47/47 byte-identical.

**Probe hardening (the reskin changed the canvas geometry)**: probes now scroll-then-measure under ONE scroll state, poll the recompose instead of napping, and dual-evidence the reorder (message + model). Screenshots: release/evidence/shots/aditi-canvas-1-chrome-run.png (+ the snap pair).
