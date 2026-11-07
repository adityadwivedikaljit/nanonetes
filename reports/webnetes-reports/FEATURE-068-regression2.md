# FEATURE-068 — The parity wave's regression sweep: G1–G5 on the full system

**The close of the parity wave** — the second integration net.
**Probe:** `browser/cdp/probe-regression2.mjs` — **GREEN**, zero console errors
**Gates:** ALL GREEN, live on nanonetes.pages.dev
**Shots:** `FEATURE-068-regression2.png`
**Commit:** the W/H draw reliability (`c6e94fa`)

## The net

Everything from both waves, stacked in one page: the design tokens, the
collection binding the hero's buttons, the motion on the proof, the
absolute position, the custom head bytes — plus the parity wave's G1–G5:

- **The asset save** — the toolbar's ❑ snapshots the customized (absolute,
  token-styled) proof into the site's library; the snapshot carries
  `absolutized: true`.
- **The duplicate verb** — a second proof appears.
- **The page switcher** — the dropdown lists the site's pages.
- **The top-bar words** — `Autosaved 01:02` and the breakpoint W/H.

Then save via the real path, reload, and every system survives the wire:
the token, the binding, the motion, the absolute, the custom bytes, 8+
components rendering. **Zero console errors** across the whole session.

## One correction, and a small truth

The W/H readout's boot draw fired mid-layout and read **319px** — in a
small window at night. The readout was **correct both times**: it reads
the live box, and the live box was 319px. The parity shot's 1138 was the
full-size window. The draws now ride the deferred frames, the iframe's
load (+200ms per compose), the ResizeObserver, and the window resize —
reliable without chasing ghosts.

The sweep also re-taught the dialog law: `window.prompt` inside a message
handler needs `page.on("dialog")` with `accept(text)` registered before
the press.

## Probe gates

1. **the asset** — the snapshot in the library with `absolutized: true`.
2. **the duplicate** — two proofs.
3. **the switcher** — the dropdown lists the site's pages.
4. **the bar** — the Autosaved word + the W/H readout populated.
5. **the wire** — everything survives the save/reload round-trip.
6. **zero** — no console errors.
