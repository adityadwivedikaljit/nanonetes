# FEATURE-010 — Layers per-row context menu

**Status**: GREEN · **Employee**: aditi-keys-9 @ campaign dwfrun-2a80997c · **Issue**: #10

Right-click a layers row → a small menu at the cursor: **Rename** (opens the PKG-015 inline rename), **Duplicate** (`S.duplicateSection` — fresh instance id), **Delete** (`S.deleteSection` — journaled, ⌘Z restores), **Select** (binds the inspector to that instance, seeded from its placed props). One menu at a time; Escape or a click-outside dismisses; every action runs the journaled helpers — no drift from the keyboard or the canvas.

**Studied**: study/wix/ managing-pages-and-menus captures (context-menu discipline), docs/studio-ui-study.md.

**Verification**: probe-lmenu.mjs 5/5 RED→GREEN (menu opens with the four items · Escape dismisses · Delete removes and ⌘Z restores · Select binds the inspector · zero console errors); studio battery 13/13.

| shot | shows |
| --- | --- |
| FEATURE-010-1-context-menu.png | the four-item menu at the cursor on the proof row |
| FEATURE-010-2-selected-via-menu.png | the instance selected through the menu |
