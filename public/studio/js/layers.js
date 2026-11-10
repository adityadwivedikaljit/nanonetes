// studio/js/layers.js — the slot tree: five groups as drop zones, per-section
// reorder/remove, per-row context menu, and the sidebar auto-upgrade.
// Includes the canvas drop wire.
(() => {
  const S = window.Studio;
  const { state } = S;

  // Package D: the layers filter state + the in-place filter. Kept at module
  // scope so the query survives re-renders; the filter only toggles display.
  let layerQuery = "";
  function applyLayerFilter(host) {
    const q = layerQuery.trim().toLowerCase();
    for (const g of host.querySelectorAll(".layer-group")) {
      let shown = 0;
      for (const row of g.querySelectorAll(".layer-row")) {
        const ok = !q || (row.dataset.search || "").includes(q);
        row.style.display = ok ? "" : "none";
        if (ok) shown++;
      }
      g.style.display = (!q || shown) ? "" : "none";
    }
  }

  // ISSUE-10: the per-row context menu — one at a time, Escape or a
  // click-outside dismisses, and every action goes through the journaled
  // helpers (no drift from the keyboard or the canvas).
  let closeMenu = null;
  const openMenu = (e, sec, row) => {
    if (closeMenu) closeMenu();
    const menu = S.el("div", { class: "layer-menu", role: "menu" });
    const item = (label, fn) => {
      const b = S.el("button", { type: "button" }, label);
      b.addEventListener("click", () => { closeMenu(); fn(); });
      menu.append(b);
    };
    item("Rename", () => row.dispatchEvent(new MouseEvent("dblclick", { bubbles: true })));
    item("Duplicate", () => { S.duplicateSection(sec.id ?? sec.kind); S.renderLayers(); });
    item("Delete", () => { S.deleteSection(sec.id ?? sec.kind); S.renderLayers(); });
    item("Select", () => {
      const id = sec.id ?? S.nextInstanceId(sec.kind);
      sec.id = id;
      state.selectedKind = sec.kind;
      state.selectedId = id;
      state.working[id] = JSON.parse(JSON.stringify(sec.props ?? {}));
      S.renderInspector();
    });
    menu.style.left = Math.min(e.clientX, window.innerWidth - 170) + "px";
    menu.style.top = Math.min(e.clientY, window.innerHeight - 160) + "px";
    document.body.append(menu);
    const onKey = (ev) => { if (ev.key === "Escape") closeMenu(); };
    const onDown = (ev) => { if (!menu.contains(ev.target)) closeMenu(); };
    closeMenu = () => {
      menu.remove();
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("mousedown", onDown, true);
      closeMenu = null;
    };
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("mousedown", onDown, true);
  };

  // G5: insert a saved asset — the stored section model verbatim (a fresh
  // id assigned by the writer), an independent copy that keeps its look
  S.insertAsset = (asset) => {
    const model = asset?.model;
    if (!model || !model.kind) return;
    const list = state.model.slots.main ?? (state.model.slots.main = []);
    list.push(JSON.parse(JSON.stringify(model)));
    S.renderLayers();
    S.scheduleCompose();
  };

  S.readAssetLibraries = (site) => {
    try { return JSON.parse(localStorage.getItem("nn-assets-" + site) ?? "[]"); } catch { return []; }
  };

  S.addToSlot = (slot, kind) => {
    const c = state.citizens.find((x) => x.kind === kind);
    if (!c) return;
    const list = state.model.slots[slot] ?? (state.model.slots[slot] = []);
    list.push({ kind, variant: c.variants[0] ?? "", props: JSON.parse(JSON.stringify(c.defaults)) });
    if (slot === "sidebar-left" && state.model.layout === "single") state.model.layout = "with-left-sidebar";
    if (slot === "sidebar-right" && state.model.layout === "single") state.model.layout = "with-right-sidebar";
    S.renderLayers();
    S.scheduleCompose();
  };

  S.wireDrop = (zone, slot) => {
    zone.addEventListener("dragover", (e) => { e.preventDefault(); zone.style.outline = "1px dashed var(--accent)"; });
    zone.addEventListener("dragleave", () => { zone.style.outline = ""; });
    zone.addEventListener("drop", (e) => {
      e.preventDefault();
      zone.style.outline = "";
      const kind = e.dataTransfer?.getData("text/nn-citizen");
      if (kind) S.addToSlot(slot, kind);
    });
  };
  S.wireDrop(document.querySelector(".canvas-scroll"), "main");

  S.renderLayers = () => {
    const host = S.$("#layers-host");
    host.replaceChildren();
    // Package D (the Wix affordance the panel lacked): a filter field over the
    // slot tree. Typing hides non-matching rows in place — no re-render, so the
    // caret never jumps. The query survives every re-render.
    let search = S.$("#layers-search");
    if (!search) {
      search = S.el("input", { id: "layers-search", class: "layers-search", type: "text", placeholder: "Filter layers", spellcheck: "false" });
      search.addEventListener("input", () => { layerQuery = search.value; applyLayerFilter(host); });
    }
    search.value = layerQuery;
    host.append(search);
    for (const id of ["header", "sidebar-left", "main", "sidebar-right", "footer"]) {
      const sections = state.model.slots[id] ?? [];
      const g = S.el("div", { class: "layer-group" });
      S.wireDrop(g, id);
      g.append(S.el("div", { class: "slot-name" }, id + " (" + sections.length + ")"));
      if (sections.length === 0) g.append(S.el("div", { class: "layer-empty" }, "empty — drop citizens here"));
      sections.forEach((sec, i) => {
        const row = S.el("div", { class: "layer-row" });
        row.dataset.search = ((sec.label ?? sec.kind) + " " + sec.kind).toLowerCase();
        // PKG-015: the row displays the instance label when it has one, the
        // kind otherwise — and a double-click on the row turns the name into
        // an inline input. Enter or blur commits sec.label; Escape cancels;
        // an empty commit drops the label so the kind fallback shows again.
        // The commit rides scheduleCompose, so the marker v2 label lands in
        // the composed bytes (the PKG-001 ground).
        const name = S.el("span", { class: "name" }, sec.label ?? sec.kind);
        row.addEventListener("dblclick", (e) => {
          if (e.target.closest("button") || row.querySelector("input")) return;
          const input = S.el("input", {
            class: "name",
            value: sec.label ?? "",
            style: "font:inherit;color:inherit;background:transparent;border:none;outline:none;padding:0;min-width:0",
          });
          name.replaceWith(input);
          input.focus();
          input.select();
          let settled = false;
          const settle = (cancel) => {
            if (settled) return; // Enter fires before the removal blur — one commit only
            settled = true;
            if (cancel) { S.renderLayers(); return; }
            const v = input.value.trim();
            if (v) sec.label = v;
            else delete sec.label; // empty commit → the kind fallback returns
            S.renderLayers();
            S.scheduleCompose();
          };
          input.addEventListener("keydown", (e2) => {
            if (e2.key === "Enter") { e2.preventDefault(); settle(false); }
            else if (e2.key === "Escape") { e2.preventDefault(); settle(true); }
          });
          input.addEventListener("blur", () => settle(false));
        });
        row.append(name);
        // ISSUE-8: the eye and the lock — the eye flags the instance hidden
        // (the composer skips hidden instances: the section leaves the
        // preview and the shipped bytes, the row grays out); the lock flags
        // it locked (every mutation surface refuses while it keeps
        // rendering). Both are model flags: journaled, recomposed, saved.
        const eye = S.el("button", { class: "row-eye", title: "eye — hide/show", "aria-pressed": sec.hidden ? "true" : "false" }, sec.hidden ? "◌" : "◉");
        eye.addEventListener("click", () => {
          if (sec.hidden) delete sec.hidden; else sec.hidden = true;
          S.record((sec.hidden ? "hide: " : "show: ") + sec.kind + " (" + (sec.id ?? "?") + ")");
          S.renderLayers();
          S.scheduleCompose();
        });
        const lock = S.el("button", { class: "row-lock", title: "lock — refuse edits", "aria-pressed": sec.locked ? "true" : "false" }, sec.locked ? "▣" : "▢");
        lock.addEventListener("click", () => {
          if (sec.locked) delete sec.locked; else sec.locked = true;
          S.record((sec.locked ? "lock: " : "unlock: ") + sec.kind + " (" + (sec.id ?? "?") + ")");
          S.renderLayers();
          S.scheduleCompose();
        });
        if (sec.hidden) row.classList.add("nn-hidden-row");
        row.append(eye, lock);
        // ISSUE-9: the buttons delegate to the journaled helpers — no raw
        // splices in the panel, so every reorder/delete journals identically
        // no matter which surface drove it.
        const up = S.el("button", {}, "↑");
        up.addEventListener("click", () => { S.moveSection(sec.id ?? sec.kind, -1); S.renderLayers(); });
        const down = S.el("button", {}, "↓");
        down.addEventListener("click", () => { S.moveSection(sec.id ?? sec.kind, 1); S.renderLayers(); });
        const x = S.el("button", {}, "✕");
        x.addEventListener("click", () => { S.deleteSection(sec.id ?? sec.kind); S.renderLayers(); });
        // ISSUE-9: the row drag — mousedown on the name area, a 4px threshold
        // starts it (a plain click never drags): the row dims, a 2px accent
        // insertion line sits between rows, and the drop reorders through
        // S.reorderSection (the one journaled path). Panel-local; the buttons
        // and the rename input are untouched.
        row.addEventListener("mousedown", (e) => {
          if (e.button !== 0 || e.target.closest("button") || row.querySelector("input")) return;
          e.preventDefault();
          const startY = e.clientY;
          const rows = [...g.querySelectorAll(".layer-row")];
          const mine = rows.indexOf(row);
          let started = false, line = null;
          const cleanup = () => {
            document.removeEventListener("mousemove", onMove);
            document.removeEventListener("mouseup", onUp);
            row.classList.remove("nn-drag-src");
            if (line) line.remove();
          };
          const onMove = (ev) => {
            if (!started) {
              if (Math.abs(ev.clientY - startY) < 4) return;
              started = true;
              row.classList.add("nn-drag-src");
              line = S.el("div", { class: "layer-insert" });
            }
            const midY = (r) => r.getBoundingClientRect().top + r.height / 2;
            const others = rows.filter((r) => r !== row);
            let to = 0, ref = others[0] ?? null;
            for (const r of others) { if (ev.clientY > midY(r)) to++; }
            ref = others[to] ?? null;
            if (ref) g.insertBefore(line, ref);
            else g.append(line);
            row.__dropTo = to;
          };
          const onUp = () => {
            const to = row.__dropTo;
            cleanup();
            if (!started) return;
            if (typeof to === "number" && sec.id) S.reorderSection(sec.id, to);
            S.renderLayers();
          };
          document.addEventListener("mousemove", onMove);
          document.addEventListener("mouseup", onUp);
        });
        row.append(up, down, x);
        row.addEventListener("contextmenu", (e) => { e.preventDefault(); openMenu(e, sec, row); });
        g.append(row);
      });
      host.append(g);
    }
  };
})();
