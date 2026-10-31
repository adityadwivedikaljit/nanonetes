# FEATURE-022 — Journal history: list, preview, restore

**Status**: GREEN · **Employee**: aditi-keys (R1, Nia) @ campaign dwfrun-2a80997c · **Issue**: #22 · **Commit**: 72d0a4c

The Journal panel's History section lists the site's git versions newest-first (hash · date · message) from the PKG-004 API; clicking a version previews the exact bytes (length + excerpt) with a Restore button; restore reloads the studio and is notarized as its own commit. Empty history and named errors render inline. The Journal affordance lives in the status strip; the History entry needs a slug — "type a slug first" is the honest state (shown in the capture).

**Studied**: scripts/studio-server.ts (the PKG-004 API shapes), docs/engineering-standards.md §Fleet.

**Verification**: probe-history.mjs 6/6 RED→GREEN (list mirrors the API order · preview · restore round-trip with a notarized commit · empty + named errors · zero console errors); deployed.

| shot | shows |
| --- | --- |
| FEATURE-022-history-journal.png | the Journal dropdown open with the History entry point |
