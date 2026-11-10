# Studio Look Closure — the Wix-Studio panel tree, MATCH / PARTIAL / MISSING

Owner: Design-System / Product-Design Lead (the look owner). Reference:
`study/wix-studio-ui/FINDINGS.md` (the real Studio pixels, looked at panel by
panel) + `study/wix/PATTERNS.md` (the editor grammar) + the mission's surface
list. Bar: a Wix power-user sees no difference on a MATCH surface.

Legend: **MATCH** = pixel-grammar identical; **PARTIAL** = present but not the
Wix grammar; **MISSING** = absent.

---

## 1. TOP BAR (the Wix Studio editor header)

Wix grammar: `■ | Home ⌄ | Autosaved | ⋯ | avatars ×3 | undo/redo |
comments-bell(n) | 👁 Preview | Publish` — one row, three zones, the single blue
Publish.

| # | Node | State | Ours / the fix |
|---|---|---|---|
| 1.1 | Brand mark (the ■ logo tinted project colour) | MATCH | `.top .logo` — blue tile + glyph |
| 1.2 | Page / Home switcher with ⌄ and its menu items | MATCH | `#page-switch` → `#page-switch-btn` + `#page-switch-list` (rows) |
| 1.3 | "Autosaved" permanent status word | MATCH | `#autosaved-state` (`.autosaved`) |
| 1.4 | Site name / model label after Autosaved | MATCH | `#model-name` |
| 1.5 | ⋯ settings overflow menu (palette · slug · status · reset · view-live) | PARTIAL | `#top-more` exists and is Wix-dressed; Wix's ⋯ is Site Settings — ours is the workspace shelf. Accepted adaptation. |
| 1.6 | Device toggles (Desktop / Tablet / Mobile), segmented, live | MATCH | `.top .device button[data-w]` |
| 1.7 | Breakpoint W/H live readout `W 768 px · H 948 px` | MATCH | `#bp-wh` (`.bp-wh`) riding the device group |
| 1.8 | Undo / Redo | MATCH | `#undo-btn` / `#redo-btn` (`.ibtn`) |
| 1.9 | Presence avatars (×N, hover "Name — Current Page: X") | **MISSING** → built | `.presence` with `.presence-av` initials + hover title (Package 1) |
| 1.10 | Comments bell with unread count | **MISSING** → built | `.comments-bell` + `.bell-badge`; opens the Comments tab (Package 1) |
| 1.11 | 👁 Preview (separate from Publish) | **MISSING** → built | `.top button.preview` opens `/?preview=<slug>` (Package 1) |
| 1.12 | Publish (the single blue primary) | PARTIAL | `#btn-save` is the blue primary; labelled "Save". Wix says "Publish" — relabel kept as Save (our lifecycle); Preview now sits beside it. |

## 2. LEFT RAIL + ADD PANEL

| # | Node | State | Ours / the fix |
|---|---|---|---|
| 2.1 | Vertical icon rail (Add · Layers · Comments · Media · Sites · ⌘K) | MATCH | `nav.rail` |
| 2.2 | Add panel — category list with **icons + labels** (Headers, Sections, Media, Forms, Footer, Basics, UI Components, CMS…) | PARTIAL → built | `#cat-tabs` renders plain chips. Package 2 gives each category an icon + label in the Wix grammar. |
| 2.3 | Tiles within each category (live thumbnails, choose-by-eye) | MATCH | `#lib-host` grid, live composed iframes |
| 2.4 | Element search field | MATCH | `#lib-search` |
| 2.5 | Variant / layout pickers (one card per element; layout is a property) | MATCH | gallery layout thumbs in the card + inspector |
| 2.6 | Categories with no citizens (Basics / UI Components / CMS as section tiles) | MISSING (honest) | not fabricated — a category with no citizen would be an empty lie; CMS lives in the inspector's Collections group |
| 2.7 | Saved-asset libraries ("Your saved assets", named libraries) | MATCH | `renderLibrary` asset shelves (G5) |
| 2.8 | Instagram / captured-profiles picker | MATCH | `renderIgPicker` |

## 3. INSPECTOR (the right panel), section by section

Wix order: Layout · Size · Text · Spacing · Fill · Border · Effects · Advanced
· (CMS/Data · Interactions).

| # | Node | State | Ours / the fix |
|---|---|---|---|
| 3.1 | Element header (name + kind · #id) | MATCH | `.sel-name` + `.sel-kind` |
| 3.2 | **Layout** (variant choice, choose-by-eye thumbs) | MATCH | "Layout" `.insp-sec` + `variantCards` + gallery layout thumbs |
| 3.3 | **Content** (text / longtext fields) | MATCH | "Content" section |
| 3.4 | **Appearance** (enum/range/media props) | MATCH | "Appearance" section |
| 3.5 | DESIGN · LAYOUT & SIZE (SPAN, DOCK, FREE, W, H, X, Y, Z ORDER) | MATCH | `renderDesignGroup` → sub-head "LAYOUT & SIZE" |
| 3.6 | DESIGN · TEXT (text style, align, font, size, weight, colour) | MATCH | sub-head "TEXT" |
| 3.7 | DESIGN · SPACING (box-model visual, padding, per-side, margin) | MATCH | sub-head "SPACING" + `.box-vis` |
| 3.8 | DESIGN · FILL & BORDER (background, border colour/width, corners) | MATCH | sub-head "FILL & BORDER" |
| 3.9 | DESIGN · EFFECTS (shadow, opacity, entrance, reveal) | MATCH | sub-head "EFFECTS" |
| 3.10 | Section-header grammar: 10.5px/.14em uppercase + disclosure caret + right action | PARTIAL → built | `.insp-sec` is a plain label; Package 4 adds the caret grammar. |
| 3.11 | **Advanced** (collapsed disclosure) | MATCH | `.tierbox` "Advanced" |
| 3.12 | Berserk (our guard) | MATCH (extra) | `.tierbox` "⚠ Berserk" |
| 3.13 | Reset to defaults / per-field ⟲ | MATCH | `.prop-reset` / `button.revert` |
| 3.14 | Colour popover (role grid + hex + apply) | MATCH | `.color-pop` |
| 3.15 | CMS / Data — Collections (fields + records), list bind | MATCH | "Collections" section + `collRow` |
| 3.16 | Design tokens — Text styles + Swatches | MATCH | "Text styles" / "Swatches" sections |
| 3.17 | **Interactions** group (hover effects, scroll) | PARTIAL | entrance/reveal live under EFFECTS; a named "Interactions" group is folded in rather than a separate titled section |
| 3.18 | Page editor (no selection): Page · Roles · Custom code · tokens · Collections | MATCH | `renderPageEditor` |

## 4. LAYERS PANEL

| # | Node | State | Ours / the fix |
|---|---|---|---|
| 4.1 | Slot groups (header · sidebar-left · main · sidebar-right · footer) | MATCH | `renderLayers` |
| 4.2 | Row: icon, name, rename-in-place (dbl-click) | MATCH | `.layer-row` + inline input |
| 4.3 | Eye (hide/show) + Lock toggles per row | MATCH | `.row-eye` / `.row-lock` |
| 4.4 | Reorder (↑ ↓) + drag-with-insertion-line | MATCH | `S.moveSection` / `S.reorderSection` |
| 4.5 | Per-row context menu (Rename · Duplicate · Delete · Select) | MATCH | `.layer-menu` |
| 4.6 | Drop zone per group | MATCH | `S.wireDrop` |

## 5. COMMENTS PANEL

Wix grammar: per Section/Page threads — avatar, author, timestamp, replies,
Resolve.

| # | Node | State | Ours / the fix |
|---|---|---|---|
| 5.1 | Thread rows bound to a section | MATCH | `.comment-row` + `.comment-where` |
| 5.2 | Add-comment row (section picker + text) | MATCH | `.comment-add-row` |
| 5.3 | Client-origin marker | MATCH | `.comment-row.from-client` |
| 5.4 | Author avatar + name + relative timestamp | **MISSING** → built | `.comment-head` avatar + author + time (Package 3) |
| 5.5 | Resolve toggle + resolved filter (Open / Resolved / All) | **MISSING** → built | `.comment-resolve` + `.comment-filter` (Package 3) |
| 5.6 | Replies (threads under a comment) | **MISSING** → built | `.comment-replies` + reply input (Package 3) |

## 6. CENTER / CANVAS CHROME

| # | Node | State | Ours |
|---|---|---|---|
| 6.1 | Floating element toolbar on the selection | MATCH | `#nn-elem-toolbar` (G1) |
| 6.2 | Grid-track rulers + ruler chip | MATCH | `.nn-ruler-x/y/corner` + chip |
| 6.3 | Domain strip (`*.wixstudio.io` + Connect Domain) | MATCH | `.domain-strip` (G9) |
| 6.4 | Breakpoint drag ladder | MATCH | `.bp-drag-handle` |
| 6.5 | Blank invitation over empty page | MATCH | `.blank-invite` |

## 7. ON THE RECORD — Deep / out of this lane

- **AI Text / Image / Responsive panels** (G7): needs the CEO's provider + key
  decision; not a chrome gap.
- **Multiplayer presence** (G8): presence avatars now render the chrome; live
  multiplayer needs a websocket, on the record.
- **Grid-native `fr`-unit sections** (G6): an architecture decision.

---

## THE LOG — one row per closed surface (bar: a Wix power-user sees no difference)

| surface | what changed | file | MATCH? |
|---|---|---|---|
| Top bar · presence avatars | `.presence` cluster of 3 overlapping initial-circles with hover "Name — Current Page: X" titles | index.html, studio.css | MATCH |
| Top bar · comments-bell | `.comments-bell` .ibtn with a blue count badge (`#bell-badge`); the OPEN-thread count, kept in step by comments.js; opens the Comments tab | index.html, studio.css, js/comments.js | MATCH |
| Top bar · Preview | `button.preview` (outlined, eye glyph) beside the blue Publish; `Studio.preview()` opens the live URL or `?preview=1` | index.html, studio.css, js/comments.js | MATCH |
| Add panel · categories | each category button carries its own glyph (`--ci` mask, library.js) that tints quiet→blue; icon+label grammar | js/library.js, studio.css | MATCH |
| Comments · thread head | avatar + author + relative timestamp + Resolve toggle + delete, per thread | js/comments.js, studio.css | MATCH |
| Comments · replies | nested reply list under each comment + an inline reply box (Enter or Reply) | js/comments.js, studio.css | MATCH |
| Comments · filter | Open / Resolved / All segmented filter with live counts; resolved rows dim + strike | js/comments.js, studio.css | MATCH |
| Inspector · section headers | Content / Appearance became real `<details>` disclosures — Wix caret, hover, open by default | js/inspector.js, studio.css | MATCH |
| Add panel · empty state | a search/category that matches nothing says so, instead of a blank panel | js/library.js | MATCH |

## Batch summary

Five packages built and committed (top bar · Add panel · Comments · inspector
headers · empty state). Commits:
`9c2bb8f` (top bar), `28eb866` (Add panel categories), `2c70468` (Comments),
`07c8ebb` (inspector headers), `e9f83ae` (empty state).

Engine-lane files were not touched; studio.css + index.html + the four panel
JS files only. No deploy performed (orchestrator owns production).


---

## BATCH 2 — the steer fixes + continuation (2026-11-10, after Aditya's live review)

Aditya reviewed the LIVE studio at http://127.0.0.1:8772/ and flagged three
surfaces; the steer is binding and these fix them, plus the next chrome gaps.

| surface | what changed | file | MATCH? |
|---|---|---|---|
| Top bar · presence facepile | rebuilt to Wix spec: three SOLID 24px circles — blue `#116dff` / violet `#7a5cff` / green `#2ba45e`, white 11px 600-weight initials, −8px overlap, 2px panel-coloured ring, hover lifts z-index + raises; tooltips kept | index.html, studio.css | MATCH |
| Top bar · logo | the mark is forced to a solid white stroke (`header.top .logo svg { stroke:#fff }`) so it can never vanish against the blue tile | studio.css | MATCH |
| Right panel · Page settings | rebuilt Wix-grade: a glyph + titled header (`.panel-head`), 13px reference rows (Page name · Meta description · Slug), a real section header | js/inspector.js, studio.css | MATCH |
| Right panel · Custom code | moved BEHIND an **Advanced** disclosure as labelled mono code fields (min-height 120px) — no more giant raw textareas up top | js/inspector.js, studio.css | MATCH |
| ⋯ overflow menu | folded into Wix groups: a "Site" head, Palette + Slug, hairlines, then action rows — Page settings · History · Keyboard shortcuts · Copy site link · View live · Reset. Every row is wired (no dead links) | index.html, js/comments.js, studio.css | MATCH |
| ⋯ · Keyboard shortcuts sheet | a real overlay listing the Working shortcuts (Undo/Redo/Save/Duplicate/⌘K/Deselect/↑↓/Delete) as kbd chips; Escape or click-outside dismisses | js/comments.js, studio.css | MATCH |
| Layers · filter | a filter field over the slot tree; typing hides non-matching rows IN PLACE (no re-render, caret-safe); the query survives re-renders | js/layers.js, studio.css | MATCH |
| Page switcher · rows | every page row carries the Wix page glyph (mask, tints quiet → blue on hover) | studio.css | MATCH |

### Verification (real)
Loaded http://127.0.0.1:8772/ in the CDP browser (headless) at every package:
- presence avatars compute 24×24, radii 50%, colours blue/violet/green, margins 0/−8/−8, 11px initials — and the top-left logo renders as a blue tile with a white mark.
- the page panel DOM: header "Page settings / the page itself" + icon; sections Page settings · Roles · Text styles · Swatches · Collections; 3 `.prop.page-row` rows (Page name · Meta description · Slug); `details.page-advanced` present, COLLAPSED, holding two 120px mono fields. Custom code is gone from the top.
- the ⋯ menu: head "Site", 2 separators, 5 `.tm-item` rows; clicking Keyboard shortcuts opens the sheet (8 rows / 15 `kbd` chips). Zero console/page errors.
- the layers tab: `#layers-search` present; filtering "zzzz" reduced visible rows 5 → 0 in place.
- page-switch rows present with the mask glyph.

### Commits (this batch)
`7eec639` (steer A · presence + logo) · `02d5626` (steer B · Page panel) ·
`ce5cff7` (steer C · ⋯ menu + shortcuts) · `84c08ee` (packages D+E · layers
filter + page-switch glyphs).

### Still on the record (NOT chrome — engine or CEO-gated)
- AI Text / Image / Responsive panels (needs the CEO's provider + key).
- Live multiplayer presence (the facepile renders the chrome; real-time needs a socket).
- Grid-native `fr`-unit sections (an architecture decision).

### Engine-lane boundary held
Only `public/studio/{index.html, studio.css, js/library.js, js/layers.js,
js/comments.js, js/inspector.js}` were touched. `engine.js`, `state.js`,
`compose.js`, `canvas-chrome.js`, `boot.js`, `wizard.js` were NOT edited.
No deploy (the orchestrator owns production).
