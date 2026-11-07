# FEATURE-056 — Media manager upgrades: shelves, the library, the replace click

**Issue:** #45 (media manager upgrades: folders, crop, replace, library view)
**Commit:** `44ef538`
**Probe:** `browser/cdp/probe-media-library.mjs` — **GREEN**, zero console errors
**Gates:** ALL GREEN, live on nanonetes.pages.dev
**Shots:** `FEATURE-056-media-library.png` (the library tab, the shelf chip, the replaced path in the panel)

## The law

The site's pictures live on **shelves** — one folder level inside the site's
own asset tree (`assets/studio/<shelf>/<name>`), never a traversal. The
shelves are readable, uploadable, and visible in one place; a placed picture
is replaceable by a click.

## What landed

- **Folders on the wire** — `writeMedia` takes a shelf (`FOLDER_RE`: lowercase
  kebab, optional), `media-list` returns the shelves and filters per shelf
  server-side, the bytes route reads shelf paths. `../evil` refused by name.
- **The Kiln reads shelves** — folder chips filter the grid; the upload
  lands in the selected shelf; the tiles carry the shelf in their path.
- **The MEDIA library** — a third rail tab: the site's shelves in one view,
  the folder chips, the **usage truth per tile** (`N×`, scanned from the
  page's own props — an unused picture says nothing), and the **replace
  click**: the selected element's media-typed prop — by the citizen's own
  spec, so a *fresh empty* picture is as replaceable as a filled one —
  takes the tile's path.
- **The path grammar widens** — `mediaInput`'s paint accepts
  `assets/studio/<shelf>/<name>` (thumbnails render for shelf paths too).

## The draft law, caught by the probe

The replace first wrote the model directly — and the assignment vanished on
the next compose: the writer merges `{...defaults, ...props, ...draft}`, and
the selection-seeded draft's empty `src` won. **The draft is the writer's
input**; a prop edit that bypasses it is a lie the next compose exposes.
The replace writes both.

## Honestly unbuilt

**Crop** — a real crop UI (the drag handles, the aspect lock, the re-encode)
is its own package and was not faked. The shelf, the library, and the
replace are real.

## Probe gates

1. **wire** — root upload, shelf upload, traversal refused, the list
   carries `shots`, the shelf's bytes serve.
2. **library** — the root tile + the shelf chip; the shelf chip reveals
   the shelf's tile.
3. **usage** — the replaced tile reads `· 1×`.
4. **replace + wire** — the selected image's `src` becomes
   `assets/studio/shots/shot.png`; save → load keeps it.
