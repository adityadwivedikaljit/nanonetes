# FEATURE-030 — The ⌘K command palette

**Status**: GREEN · **Employee**: aditi-cmdk (COO solo) @ campaign dwfrun-2a80997c · **Issue**: #30

⌘K opens a centered palette listing every studio verb: **Add <citizen> to the page** for all nine citizens, the Add/Layers panel toggles, Undo, Redo, Save, Your sites, Start the wizard. Type-to-filter narrows; the blue highlight moves with the arrows; **Enter runs** the verb by CALLING the existing function — the palette re-implements nothing, so it can never drift from the surfaces it commands. Escape or an outside click closes.

**Studied**: study/wix/ (command surfaces), nanonetes/docs/studio-ui-study.md, and every function the verbs call.

**Verification**: probe-palette.mjs 5/5 RED→GREEN (⌘K opens with ≥10 verbs · "undo" filters to one · Enter runs and closes · arrows highlight + Escape closes · zero console errors); probe-keys unregressed (the ⌘K key joined the handler without disturbing the verbs); studio battery 13/13.

| shot | shows |
| --- | --- |
| FEATURE-030-1-palette.png | the open palette over the composed canvas |
| FEATURE-030-2-filtered.png | "undo" filtered to the one highlighted verb |
