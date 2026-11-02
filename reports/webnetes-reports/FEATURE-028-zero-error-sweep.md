# FEATURE-028 — QA: the zero-error sweep

**Status**: GREEN · **Employee**: aditi-qa (COO solo) @ campaign dwfrun-2a80997c · **Issue**: #28

One probe drives **every studio state** — blank boot + wizard, demo compose, every shelf tab + search, the layers panel + a reorder, the inspector bound to hero/story/contact, the Journal + history, both world themes, the ⌘K palette, the welcome gallery, an in-place edit session — asserting **zero console errors and zero page errors** throughout. The sweep's fix payload: the inspector's longtext now renders structured values (the feed's quotes are objects) as **JSON, never `[object Object]`**, and the write parses back — a valid JSON edit restores the structure, a plain-text edit lands as the string it is.

**Verification**: probe-sweep.mjs GREEN (10 states, zero real errors — favicon noise excepted by name); re-run after the longtext fix: still zero; studio battery 13/13.

| evidence | shows |
| --- | --- |
| probe output (release/evidence/aditi-qa.md) | the 10 states with their error counts, all zero |
| the quotes fix | the feed's quotes textarea renders real JSON |
