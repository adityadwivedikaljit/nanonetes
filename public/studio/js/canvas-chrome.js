// studio/js/canvas-chrome.js — ISSUE-42: the rulers and the grid overlay.
// The rulers are the canvas's measuring tape: px ticks at the top and left,
// the selected element's extent banded, the pointer's position marked. The
// grid overlay is the 12-column weave laid OVER the page. Both are
// canvas CHROME — nothing here touches the model, the wire, or the bytes.
(() => {
  const S = window.Studio;
  if (!S) return;
  const state = S.state;
  const frame = () => S.$("#preview");
  const frameBox = () => S.$("#canvas-frame");

  // ---- the grid overlay: injected INTO the page, re-applied per compose ----
  let gridOn = false;
  try { gridOn = localStorage.getItem("nn-grid-overlay") === "1"; } catch { /* private mode */ }
  S.gridOverlay = () => gridOn;
  S.setGridOverlay = (on) => {
    gridOn = !!on;
    try { localStorage.setItem("nn-grid-overlay", on ? "1" : "0"); } catch { /* private mode */ }
    S.$("#btn-grid")?.setAttribute("aria-pressed", String(on));
    applyGrid();
  };
  // B-1 (the canvas owns its geometry): the overlay used to be a fixed
  // 12-column weave over the raw VIEWPORT — decorative, blind to the page's
  // real content measure (the agent's "the 12-column overlay is a lie"). It
  // now anchors to the page's ACTUAL content container, so its twelve
  // columns sit exactly where a twelve-track grid over the content would.
  const applyGrid = () => {
    const doc = frame()?.contentDocument;
    if (!doc || !doc.body) return;
    const o = doc.querySelector(".nn-grid-overlay");
    if (!gridOn) {
      o?.remove();
      doc.querySelector("style[data-nn-grid]")?.remove();
      return;
    }
    if (!o) {
      const st = doc.createElement("style");
      st.setAttribute("data-nn-grid", "");
      st.textContent = ".nn-grid-overlay{pointer-events:none;z-index:2147483000}"
        + ".nn-grid-overlay::before{content:'';position:absolute;inset:0;"
        + "background:repeating-linear-gradient(90deg,rgba(17,109,255,.09) 0 calc(100%/12 - 1px),transparent calc(100%/12 - 1px) calc(100%/12));"
        + "box-shadow:inset 1px 0 0 rgba(17,109,255,.22),inset -1px 0 0 rgba(17,109,255,.22)}";
      doc.head.appendChild(st);
      const el = doc.createElement("div");
      el.className = "nn-grid-overlay";
      doc.body.appendChild(el);
    }
    const ov = doc.querySelector(".nn-grid-overlay");
    // the real content box: .nn-page (max-width 1160, centered, padded)
    const page = doc.querySelector(".nn-page") || doc.querySelector(".nn-shell") || doc.body;
    const r = page.getBoundingClientRect();
    const cs = doc.defaultView.getComputedStyle(page);
    const padL = parseFloat(cs.paddingLeft) || 0;
    const padR = parseFloat(cs.paddingRight) || 0;
    const de = doc.documentElement;
    const left = r.x + de.scrollLeft + padL;
    const width = Math.max(0, r.width - padL - padR);
    // the overlay is position:ABSOLUTE in the doc — it scrolls with the page,
    // so its columns run the page's whole length with no per-scroll resync.
    ov.style.cssText = `position:absolute;left:${left}px;top:0;width:${width}px;height:${de.scrollHeight}px;pointer-events:none;z-index:2147483000;`;
  };
  // B-1: the measured content tracks — 12 real column edges (document x px)
  // over the page's content box. The snap engine (the drag) and the ruler
  // both read THIS, so the grid they show is the grid that exists.
  S.nnContentTracks = () => {
    const doc = frame()?.contentDocument;
    if (!doc || !doc.body) return null;
    const page = doc.querySelector(".nn-page") || doc.querySelector(".nn-shell") || doc.body;
    const r = page.getBoundingClientRect();
    const cs = doc.defaultView.getComputedStyle(page);
    const padL = parseFloat(cs.paddingLeft) || 0;
    const padR = parseFloat(cs.paddingRight) || 0;
    const left = r.x + padL;
    const width = Math.max(0, r.width - padL - padR);
    const edges = [];
    for (let i = 0; i <= 12; i++) edges.push(left + (width * i) / 12);
    return { left, width, gap: width / 12, edges };
  };

  // ---- the rulers: two canvases in the frame's gutters ----
  let rx = null, ry = null;
  const build = () => {
    const box = frameBox();
    if (!box || box.querySelector(".nn-ruler-x")) return;
    rx = document.createElement("canvas");
    rx.className = "nn-ruler-x";
    ry = document.createElement("canvas");
    ry.className = "nn-ruler-y";
    const corner = document.createElement("div");
    corner.className = "nn-ruler-corner";
    const chip = document.createElement("div");
    chip.className = "nn-ruler-chip";
    box.append(rx, ry, corner, chip);
  };

  const selRect = () => {
    const doc = frame()?.contentDocument;
    if (!doc || !state.selectedId) return null;
    const sec = (state.model.slots.main ?? []).find((x) => x.id === state.selectedId);
    if (!sec) return null;
    const idx = (state.model.slots.main ?? []).indexOf(sec);
    const el = doc.querySelectorAll('[data-slot="main"] [data-component]')[idx];
    if (!el) return null;
    el.scrollIntoView({ block: "nearest" });
    const r = el.getBoundingClientRect();
    return { x: r.x + window.scrollX, y: r.y + window.scrollY, w: r.width, h: r.height, sec, el, doc };
  };

  // G6: the grid-track rulers — Wix Studio's signature. A selected GRID
  // section names its tracks: the top ruler reads "{index}.{fr}" per column
  // track, the left edge reads the row tracks verbatim ("minmax(501px,
  // Auto)"), the dashed lines draw the boundaries inside the section. The
  // LABELS come from the model's fr strings (the computed style only ever
  // resolves to px); the GEOMETRY comes from the live element.
  const depthSplit = (s, sep) => {
    const out = [];
    let depth = 0, cur = "";
    for (const ch of s) {
      if (ch === "(") depth++;
      else if (ch === ")") depth--;
      if (ch === sep && depth === 0) { out.push(cur); cur = ""; } else cur += ch;
    }
    out.push(cur);
    return out.map((x) => x.trim()).filter(Boolean);
  };
  // the probe's content hook: the labels the rulers draw, pure from the model
  S.gridTrackLabels = (sec) => {
    const cols = depthSplit(String(sec?.props?.cols ?? "1fr,1fr"), ",").map((t) => t.toLowerCase().replace(/\s*,\s*/g, ","));
    const rows = depthSplit(String(sec?.props?.rows ?? ""), ",");
    return { cols: cols.map((t, i) => `${i}.${t}`), rows };
  };
  const drawTracks = (sel, gx, gy) => {
    const { sec, el, doc } = sel;
    // B-5: every section stands on a grid — the grid citizen's own
    // .nn-grid-canvas, else the slot's 12-track canvas (B-2). Name the tracks
    // it actually sits on, not only the grid citizen's own.
    const ownCanvas = el.querySelector(".nn-grid-canvas");
    const gridEl = ownCanvas ?? el.closest(".nn-slot") ?? el;
    const cs = doc.defaultView.getComputedStyle(gridEl);
    if (cs.display !== "grid" && cs.display !== "inline-grid") { doc.querySelector(".nn-tracklines")?.remove(); return; }
    let host = doc.querySelector(".nn-tracklines");
    if (!host) { host = doc.createElement("div"); host.className = "nn-tracklines"; doc.body.appendChild(host); }
    const css = getComputedStyle(document.documentElement);
    const accent = css.getPropertyValue("--accent").trim() || "#116dff";
    const colPx = cs.gridTemplateColumns.split(" ").map(parseFloat).filter(Number.isFinite);
    const rowPx = cs.gridTemplateRows.split(" ").map(parseFloat).filter(Number.isFinite);
    const labels = ownCanvas ? S.gridTrackLabels(sec) : { cols: colPx.map((_, i) => `${i + 1}.1fr`), rows: [] };
    const gr = gridEl.getBoundingClientRect();
    const { x, y, w, h } = sel;
    // the in-section dashed boundaries (the pixels: dashed lines at every
    // internal track edge)
    if (host) {
      const rNow = gr;
      host.style.cssText = `position:absolute;pointer-events:none;z-index:2147482900;left:${rNow.x + doc.documentElement.scrollLeft}px;top:${rNow.y + doc.documentElement.scrollTop}px;width:${rNow.width}px;height:${rNow.height}px;`;
      host.replaceChildren();
      let cum = 0;
      for (const cw of colPx.slice(0, -1)) {
        cum += cw;
        const v = doc.createElement("div");
        v.style.cssText = `position:absolute;left:${cum}px;top:0;bottom:0;border-left:1px dashed ${accent};opacity:.55`;
        host.append(v);
      }
      cum = 0;
      for (const rh of rowPx.slice(0, -1)) {
        cum += rh;
        const ln = doc.createElement("div");
        ln.style.cssText = `position:absolute;top:${cum}px;left:0;right:0;border-top:1px dashed ${accent};opacity:.55`;
        host.append(ln);
      }
    }
    // the top ruler: "{i}.{fr}" per column track, accent tick at the boundary
    const panelBg = css.getPropertyValue("--panel").trim() || "#ffffff";
    gx.fillStyle = panelBg;
    gx.fillRect(gr.x - doc.documentElement.scrollLeft, 0, gr.width, 13);
    gx.fillStyle = accent;
    gx.globalAlpha = 0.12;
    gx.fillRect(gr.x - doc.documentElement.scrollLeft, 0, gr.width, 13);
    gx.globalAlpha = 1;
    let cx0 = 0;
    colPx.forEach((cw, i) => {
      const label = labels.cols[i] ?? `${i}.1fr`;
      const mid = gr.x - doc.documentElement.scrollLeft + cx0 + cw / 2;
      const tw = gx.measureText(label).width;
      gx.fillStyle = accent;
      gx.strokeStyle = accent;
      gx.fillText(label, mid - tw / 2, 9);
      gx.beginPath();
      gx.moveTo(gr.x - doc.documentElement.scrollLeft + cx0 + 0.5, 14);
      gx.lineTo(x - doc.documentElement.scrollLeft + cx0 + 0.5, 22);
      gx.stroke();
      cx0 += cw;
    });
    // the left ruler: the row tracks verbatim, rotated like the y labels
    gy.fillStyle = panelBg;
    gy.fillRect(0, gr.y - doc.documentElement.scrollTop, 13, gr.height);
    gy.fillStyle = accent;
    gy.globalAlpha = 0.12;
    gy.fillRect(0, gr.y - doc.documentElement.scrollTop, 13, gr.height);
    gy.globalAlpha = 1;
    let cy0 = 0;
    rowPx.forEach((rh, i) => {
      const label = labels.rows[i] ?? `minmax(${Math.round(rh)}px,auto)`;
      const mid = gr.y - doc.documentElement.scrollTop + cy0 + rh / 2;
      const tw = gy.measureText(label).width;
      gy.save();
      gy.translate(10, mid);
      gy.rotate(-Math.PI / 2);
      gy.fillStyle = accent;
      gy.fillText(label, -tw / 2, 0);
      gy.restore();
      gy.strokeStyle = accent;
      gy.beginPath();
      gy.moveTo(14, gr.y - doc.documentElement.scrollTop + cy0 + 0.5);
      gy.lineTo(22, y - doc.documentElement.scrollTop + cy0 + 0.5);
      gy.stroke();
      cy0 += rh;
    });
  };

  const draw = () => {
    const f = frame();
    const doc = f?.contentDocument;
    if (!f || !doc || !doc.body || !rx || !ry) return;
    const dpr = window.devicePixelRatio || 1;
    const W = f.clientWidth, H = f.clientHeight;
    if (rx.width !== W * dpr) { rx.width = W * dpr; rx.height = 22 * dpr; }
    if (ry.height !== H * dpr) { ry.width = 22 * dpr; ry.height = H * dpr; }
    const gx = rx.getContext("2d"), gy = ry.getContext("2d");
    gx.setTransform(dpr, 0, 0, dpr, 0, 0);
    gy.setTransform(dpr, 0, 0, dpr, 0, 0);
    const css = getComputedStyle(document.documentElement);
    const ink = css.getPropertyValue("--soft").trim() || "rgba(0,0,0,.55)";
    const line = css.getPropertyValue("--line").trim() || "rgba(0,0,0,.12)";
    const accent = css.getPropertyValue("--accent").trim() || "#116dff";
    gx.clearRect(0, 0, W, 22);
    gy.clearRect(0, 0, 22, H);
    gx.font = gy.font = "9px system-ui, sans-serif";
    gx.fillStyle = gy.fillStyle = ink;
    gx.strokeStyle = gy.strokeStyle = line;
    // the x axis: the page's own coordinates (the iframe scrolls vertically;
    // horizontal scroll is rarer but honored)
    const sx = doc.documentElement.scrollLeft ?? 0;
    const sy = doc.documentElement.scrollTop ?? 0;
    for (let x = sx - (sx % 50); x < sx + W; x += 50) {
      const px = x - sx;
      const major = x % 100 === 0;
      gx.beginPath();
      gx.moveTo(px + 0.5, major ? 8 : 14);
      gx.lineTo(px + 0.5, 22);
      gx.stroke();
      if (major && x > 0) gx.fillText(String(x), px + 3, 8);
    }
    // the y axis: the DOCUMENT's coordinates — the labels move with the scroll
    for (let y = sy - (sy % 50); y < sy + H; y += 50) {
      const py = y - sy;
      const major = y % 100 === 0;
      gy.beginPath();
      gy.moveTo(major ? 8 : 14, py + 0.5);
      gy.lineTo(22, py + 0.5);
      gy.stroke();
      if (major && y > 0) {
        gy.save();
        gy.translate(8, py - 3);
        gy.rotate(-Math.PI / 2);
        gy.fillText(String(y), -14, 0);
        gy.restore();
      }
    }
    // the selected element's extent, banded in accent
    const r = selRect();
    const chip = frameBox()?.querySelector(".nn-ruler-chip");
    if (r) {
      gx.fillStyle = accent;
      gx.globalAlpha = 0.16;
      gx.fillRect(r.x - sx, 0, r.w, 22);
      gx.globalAlpha = 1;
      gy.fillStyle = accent;
      gy.globalAlpha = 0.16;
      gy.fillRect(0, r.y - sy, 22, r.h);
      gy.globalAlpha = 1;
      if (chip) { chip.textContent = `x ${Math.round(r.x)} · y ${Math.round(r.y)} · ${Math.round(r.w)}×${Math.round(r.h)}`; chip.hidden = false; }
      // G6: a selected grid section names its tracks on the rulers
      drawTracks(r, gx, gy);
    } else if (chip) chip.hidden = true;
  };

  // the pointer's crosshair + px readout (same-origin: the iframe's own events)
  const wirePointer = () => {
    const doc = frame()?.contentDocument;
    if (!doc || doc.__nnRulerWired) return;
    doc.__nnRulerWired = true;
    doc.addEventListener("mousemove", (e) => {
      draw();
      const chip = frameBox()?.querySelector(".nn-ruler-chip");
      if (chip && chip.hidden) {
        chip.hidden = false;
        chip.textContent = `x ${Math.round(e.pageX)} · y ${Math.round(e.pageY)}`;
      }
    });
    doc.addEventListener("mouseleave", () => {
      const chip = frameBox()?.querySelector(".nn-ruler-chip");
      if (chip) chip.hidden = true;
      draw();
    });
    doc.addEventListener("scroll", () => draw(), { passive: true });
  };

  // the wake-ups: boot, every compose (the iframe's load), every panel render
  // (selection rides it), the frame's size (the device toggles)
  const wake = () => { build(); applyGrid(); wirePointer(); draw(); };
  S.setGridOverlay(gridOn);
  wake();
  frame()?.addEventListener("load", wake);
  const _ri = S.renderInspector;
  S.renderInspector = (...a) => { const r = _ri?.(...a); wake(); return r; };
  new ResizeObserver(() => { applyGrid(); draw(); }).observe(frameBox() ?? document.body);
})();
