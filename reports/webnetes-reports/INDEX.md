# Webnetes Studio — Feature Release Index

The release record of the studio: one row per feature, one markdown + its screenshots per shipped feature, in this folder. Campaign of record: **dwfrun-2a80997c** (the fleet law — engineering-standards.md §Fleet). Live at https://nanonetes.pages.dev/studio/.

## GREEN — shipped, verified, deployed

| Feature | What it is | Report | Shots |
| --- | --- | --- | --- |
| FEATURE-001 | The Page section — title, slug and meta editable in the inspector | evidence at release/evidence (W2 close) | wave-2 close pairs |
| FEATURE-002 | The Role editor — palette and typography roles | evidence at release/evidence (W2 close) | wave-2 close pairs |
| FEATURE-003 | Instance-bound editing end-to-end (the Loom) | a1ad52c…091e6a8 line | probe-instances |
| FEATURE-004 | The Image citizen — first media-typed prop | MEERA-5..7.md | MEERA shots |
| FEATURE-005 | The Kiln — media manager shelf | MEERA-5..7.md | MEERA shots |
| FEATURE-007 | The gallery card — layout thumbnails + carousel playback toggles | [FEATURE-007-gallery-picker.md](FEATURE-007-gallery-picker.md) | in this folder |
| FEATURE-008 | Eye and lock per row | [FEATURE-008-eye-lock.md](FEATURE-008-eye-lock.md) | in this folder |
| FEATURE-009 | Layers panel row drag-reorder | [FEATURE-009-layers-row-reorder.md](FEATURE-009-layers-row-reorder.md) | in this folder |
| FEATURE-010 | Layers per-row context menu | [FEATURE-010-layers-row-menu.md](FEATURE-010-layers-row-menu.md) | in this folder |
| FEATURE-011 | Hover affordance on sections | [FEATURE-011-hover-outline.md](FEATURE-011-hover-outline.md) | in this folder |
| FEATURE-015 | Canvas drag: ghost, insertion line, drop reorder | [FEATURE-015-drag-ghost.md](FEATURE-015-drag-ghost.md) | in this folder |
| FEATURE-016 | In-place text editing | [FEATURE-016-inplace-edit.md](FEATURE-016-inplace-edit.md) | in this folder |
| FEATURE-017 | Snap guides + drop targets | [FEATURE-017-snap-guides.md](FEATURE-017-snap-guides.md) | in this folder |
| FEATURE-018 | The undo/redo core (snapshot-on-compose) | 9fc25e3 line | probe-journal |
| FEATURE-019 | ⌘Z/⇧⌘Z keys + the Journal dropdown | dd548be line | wave-2 close pairs |
| FEATURE-020 | Dirty indicator + beforeunload guard | 5aa8b2f line | wave-2 close pairs |
| FEATURE-021 | Autosave draft | 5aa8b2f line | probe-dirty |
| FEATURE-022 | Journal history: list, preview, restore | [FEATURE-022-history-journal.md](FEATURE-022-history-journal.md) | in this folder |
| FEATURE-032 | The studio chrome, Wix-exact | [FEATURE-032-wix-chrome.md](FEATURE-032-wix-chrome.md) | in this folder |
| FEATURE-024 | The wizard spine: 4-dot progress, Back that preserves, live backdrop | [FEATURE-024-wizard-spine.md](FEATURE-024-wizard-spine.md) | in this folder |
| FEATURE-048 | The Image embed law — upload works with no server, no slug; data-URL embed, honest row label, note that outlives the pop | [FEATURE-048-image-embed.md](FEATURE-048-image-embed.md) | in this folder |
| FEATURE-049 | The multi-page store slice — site~page saves, loads and versions as its own site; media stays site-scoped | [FEATURE-049-multipage-store.md](FEATURE-049-multipage-store.md) | in this folder |
| FEATURE-050 | The visible form — boxed contact fields by default, per-instance field style via element class, panel shows effective defaults | [FEATURE-050-contact-form.md](FEATURE-050-contact-form.md) | in this folder |
| FEATURE-051 | Per-breakpoint design — the device toggle IS the editing context; full-parity bp overrides, wire-safe, inherited values dimmed | [FEATURE-051-breakpoints.md](FEATURE-051-breakpoints.md) | in this folder |
| FEATURE-052 | The design tokens — named text styles and swatches, edit-once-update-everywhere, the var() wire fix | [FEATURE-052-design-tokens.md](FEATURE-052-design-tokens.md) | in this folder |
| FEATURE-053 | Layout controls — DOCK, STRETCH, per-side padding and the live box-model visual | [FEATURE-053-layout-controls.md](FEATURE-053-layout-controls.md) | in this folder |
| FEATURE-054 | Links in text — the hero lede and contact note carry the convention; the offline law's scope corrected to subresources | [FEATURE-054-links-in-text.md](FEATURE-054-links-in-text.md) | in this folder |
| FEATURE-055 | Canvas chrome — px rulers in the gutters (document coordinates, selection bands, pointer readout) + the 12-column grid overlay | [FEATURE-055-canvas-chrome.md](FEATURE-055-canvas-chrome.md) | in this folder |
| FEATURE-056 | Media manager upgrades — shelves (folders), the MEDIA library tab with the usage truth, the replace click | [FEATURE-056-media-library.md](FEATURE-056-media-library.md) | in this folder |
| FEATURE-057 | Motion — ENTRANCE (rise/fade/zoom) and the scroll REVEAL, no-JS-safe, reduced-motion honored | [FEATURE-057-motion.md](FEATURE-057-motion.md) | in this folder |
| FEATURE-058 | Custom code — the author's own head/body bytes, verbatim, laws still judging | [FEATURE-058-custom-code.md](FEATURE-058-custom-code.md) | in this folder |
| FEATURE-059 | CMS-lite — content collections bound to repeated sections, edit-once-update-everywhere | [FEATURE-059-cms.md](FEATURE-059-cms.md) | in this folder |
| FEATURE-060 | The standalone basics — Text, Button, Box as first-class shelf citizens (category Basics) | [FEATURE-060-basics.md](FEATURE-060-basics.md) | in this folder |
| FEATURE-061 | Absolute mode — FREE/ABSOLUTE pulls an element out of the flow to its X/Y inside the slot (#38 complete) | [FEATURE-061-absolute.md](FEATURE-061-absolute.md) | in this folder |
| FEATURE-062 | Crop — the editor between the file-pick and the upload; the cropped bytes embed (the one-variable lie caught) | [FEATURE-062-crop.md](FEATURE-062-crop.md) | in this folder |
| FEATURE-063 | The regression sweep — twelve packages in one page, stacked, saved, reloaded, zero console errors | [FEATURE-063-regression.md](FEATURE-063-regression.md) | in this folder |
| FEATURE-064 | The edge save — the studio's Save works on production: KV + the admin-token gate, the demo's money moment real | [FEATURE-064-edge-save.md](FEATURE-064-edge-save.md) | in this folder |
| FEATURE-065 | The Wix Studio parity set — the floating element toolbar, the Autosaved word, the breakpoint W/H readout (from the LOOKED-at panels) | [FEATURE-065-parity.md](FEATURE-065-parity.md) | in this folder |
| FEATURE-066 | G4 — the page switcher in the top bar (Home ⌄); the knownPages shape-law bug fixed | [FEATURE-066-pageswitch.md](FEATURE-066-pageswitch.md) | in this folder |
| FEATURE-067 | G5 — the asset libraries: save a customized section as a snapshot, insert an independent copy | [FEATURE-067-assets.md](FEATURE-067-assets.md) | in this folder |
| FEATURE-068 | The parity wave's regression sweep — G1-G5 stacked on the full system, saved, reloaded, zero console errors | [FEATURE-068-regression2.md](FEATURE-068-regression2.md) | in this folder |
| FEATURE-069 | THE PUBLISHED SITE — a saved model renders at its own URL (/site/<slug>, composed server-side) | [FEATURE-069-published.md](FEATURE-069-published.md) | in this folder |
| FEATURE-070 | The UI Components family — Text Input, Dropdown, Slider, Toggle, Checkbox, Rating (the atomic interactive citizens) | [FEATURE-070-uicomponents.md](FEATURE-070-uicomponents.md) | in this folder |
| FEATURE-071 | G8-v1 — the comments panel: the feedback threads per section, admin-gated on both wires | [FEATURE-071-comments.md](FEATURE-071-comments.md) | in this folder |
| FEATURE-072 | Every saved site at its own subdomain — <slug>.nanonetes.com, the wildcard + the auto-attach on save | [FEATURE-072-subdomains.md](FEATURE-072-subdomains.md) | in this folder |
| FEATURE-073 | The Repeater — the CMS's payoff citizen: one card per collection record, edit-once-update-everywhere | [FEATURE-073-repeater.md](FEATURE-073-repeater.md) | in this folder |
| FEATURE-074 | G5 completion — the asset library rides the edge: admin-gated KV + the both-wires store, the author's library follows them | [FEATURE-074-cloud-assets.md](FEATURE-074-cloud-assets.md) | in this folder |
| FEATURE-075 | G6 — the grid-native section + the grid-track rulers: sections ARE CSS grids, the ruler names the fr tracks | [FEATURE-075-grid-rulers.md](FEATURE-075-grid-rulers.md) | in this folder |
| FEATURE-076 | G9 author-facing half — the domain strip: the site's live subdomain inline above the canvas, honest by construction | [FEATURE-076-domain-strip.md](FEATURE-076-domain-strip.md) | in this folder |
| FEATURE-077 | The UI Components family of twelve — Text Area, Number Input, Radio Group, Date, File Upload, Search join the six | [FEATURE-077-uifamily.md](FEATURE-077-uifamily.md) | in this folder |
| FEATURE-078 | The UI Components family of eighteen — Checkbox Group, Time, Multi-Select, Tags, Captcha, Autocomplete complete it | [FEATURE-078-uifamily18.md](FEATURE-078-uifamily18.md) | in this folder |

(The census-#48 features listed under IN FLIGHT previously are all shipped + closed — see FEATURE-056..063. The board is clear.)

Every GREEN row is probe-verified red-first, screenshot-looked-at, committed with its evidence, and deployed to nanonetes.pages.dev. The edge composer ships the whole engine to the browser — the live studio composes with zero console errors.
