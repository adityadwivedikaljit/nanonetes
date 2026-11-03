# FEATURE-039 — Multi-page ground: the Pages registry

**Status**: GREEN (ground slice) · **Employee**: aditi-pages (COO solo) @ campaign dwfrun-2a80997c · **Issue**: #39

The welcome gallery gains **Pages of this site** when a site is open: `home` always listed plus every added page (the per-site registry in localStorage `nn-pages-<site>` — edge-safe, honest), **+ Add a page** persists a new page name, clicking a page navigates to its slug (`<site>~<page>`), and ✕ removes it from the registry. This is the editor-side UX ground; the store epic (per-page models in the saved artifact + per-page compose/deploy) proceeds on top.

**Studied**: study/wix/pages/ + managing-pages-and-menus/ (the pages-panel discipline).

**Verification**: probe-pages.mjs 4/4 RED→GREEN (home listed · the add persists to the registry · switching navigates to `<site>~<page>` · zero console errors); the double-render caught by the screenshot review and fixed.

| shot | shows |
| --- | --- |
| FEATURE-039-1-pages.png | the Pages section with HOME + the added STUDIO page + Add a page |
