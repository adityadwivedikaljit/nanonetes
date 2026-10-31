# FEATURE-016 — In-place text editing

**Status**: GREEN · **Employee**: aditi-canvas (R1, Rhea) @ campaign dwfrun-2a80997c · **Issue**: #16 · **Commit**: 37ae277

Double-click a direct-text element the citizen's mapping knows (hero headline/lede/kicker, story chapter headings and lines, ledger items, contact note, footer mark, feed quotes) → contenteditable with a solid accent outline and the status strip teaching "editing in place · Enter commits · Escape cancels". Enter/blur commits through a per-kind whitelist and a deep-path write to the working draft — a path pointing outside the real shape is refused, never created. Escape reverts.

**Studied**: the citizens' extract shapes (shared/webnetes/catalog/citizens/), docs/studio-ui-study.md.

**Verification**: probe-inplace.mjs 6/6 RED→GREEN (including the story-line commit changing exactly one path); deployed.

| shot | shows |
| --- | --- |
| FEATURE-016-inplace-edit.png | the edit session: solid accent outline + the status hint |
