// studio/js/inspector.js — the tiered Dublin inspector: Layout variant cards,
// Content/Appearance groups, Advanced + ⚠ Berserk disclosures, live law rows.
(() => {
  const S = window.Studio;
  const { state } = S;

  // ISSUE-64: the panel-to-canvas focus link — resolve the selected
  // instance to slot+index and tell the preview to scroll+flash it.
  S.focusSelected = () => {
    if (!state.selectedId) return;
    const hit = S.findSection ? S.findSection(state.selectedId) : null;
    if (hit) S.focusPreview(hit.slot, hit.index);
  };

  S.renderInspector = () => {
    const box = S.$("#inspector");
    // B-11: a multi-selection (marquee / shift-click) shows a bulk panel.
    const ms = state.multiSel ?? [];
    if (ms.length > 1) {
      box.replaceChildren();
      box.append(S.el("div", { class: "sel-name" }, ms.length + " sections selected"));
      box.append(S.el("div", { class: "sel-kind" }, "bulk actions"));
      const row = S.el("div", { class: "prop" });
      const del = S.el("button", { class: "ghost", type: "button" }, "Delete " + ms.length);
      del.addEventListener("click", () => S.deleteMulti?.());
      const dup = S.el("button", { class: "ghost", type: "button" }, "Duplicate all");
      dup.addEventListener("click", () => S.duplicateMulti?.());
      row.append(del, dup);
      box.append(row);
      return;
    }
    // Canon owns its placed copy's source, not the wrapping citizen's prototype
    // or generated embed code. Keep the normal placement controls underneath.
    const canon = S.selectedCanon?.();
    if (canon && S.renderCanonInspector) {
      const tools = S.renderCanonInspector(box, canon);
      tools.replaceChildren();
      renderDesignGroup(tools, state.selectedId);
      return;
    }
    const kind = state.selectedKind;
    const c = state.citizens.find((x) => x.kind === kind);
    // PKG-029: with no selection the Mirror edits the PAGE itself — the
    // static "click a section" prompt is gone; the page's own identity
    // (title, meta description, slug) is reachable exactly when nothing
    // else is selected.
    if (!c) { renderPageEditor(); return; }
    // PKG-013: the inspector binds to the selected INSTANCE — the drafts key
    // by instance id. A selection whose instance is gone (or a library pick
    // with nothing placed) falls back to the kind's prototype scratch.
    // ISSUE-29 + the CEO's nav-items/craft-line report: the placed lookup
    // spans EVERY slot, and a SHELF pick (selectedKind set, no selectedId)
    // binds the FIRST placed instance of that kind — the panel edits the
    // element on the page, never a ghost scratch. Only a kind with nothing
    // placed falls back to the prototype scratch (the pre-place defaults).
    let placed = null;
    if (state.selectedId) {
      placed = S.findSection(state.selectedId)?.sec ?? null;
    } else if (kind) {
      for (const sections of Object.values(state.model.slots ?? {})) {
        const hit = (sections ?? []).find((x) => x.kind === kind);
        if (hit) { placed = hit; break; }
      }
    }
    const key = placed ? state.selectedId : S.protoKey(kind);
    if (!state.working[key]) {
      state.working[key] = JSON.parse(JSON.stringify(placed?.props ?? c.defaults));
    }
    const live = state.working[key];
    box.replaceChildren();
    // issue #3 (instance-bound end-to-end): the header binds the INSTANCE —
    // the placed section's label leads when it carries one (the Layers
    // rename's twin in the Mirror), the citizen name stays the fallback for
    // unlabeled placements and the library's prototype scratch; the kind
    // line keeps the ground truth (kind · #id).
    box.append(S.el("div", { class: "sel-name" }, placed?.label || c.name));
    box.append(S.el("div", { class: "sel-kind" }, c.kind + (placed ? " · #" + key : "")));

    // PKG-020: the variant choice has ONE renderer. The Layout section and the
    // Appearance variant-enum row (hero's "Chrome" — its options ARE the
    // citizen's variants) both come here, so one decision never wears two
    // costumes. The pressed card reads the truth compose uses: the placed
    // section's variant, else the selection, else the first variant.
    const curVariant = placed?.variant ?? state.selectedVariant ?? c.variants[0] ?? "";
    if (c.variants.length > 1) {
      box.append(S.el("div", { class: "insp-sec" }, "Layout"));
      box.append(variantCards(c, live, curVariant));
      // ISSUE-64: the gallery's layout thumbs — choose-by-eye in the panel
      if (c.kind === "feed" && S.galleryLayoutCards) {
        const cur = placed?.variant ?? curVariant;
        const cards = S.galleryLayoutCards(live, cur, (v) => {
          S.pickVariant(c.kind, v);
          S.renderInspector();
        });
        box.append(cards);
      }
    }

    const byTier = { recommended: [], advanced: [], berserk: [] };
    for (const p of c.propSpecs) (byTier[p.tier] ??= []).push(p);
    const isContent = (p) => p.type === "text" || p.type === "longtext";
    // issue #7: a spec may declare the variant it applies to (whenVariant —
    // the gallery's playback toggles own the carousel); the row shows only
    // when the selection wears that variant
    const appliesHere = (p) => !p.whenVariant || p.whenVariant === curVariant;
    const content = byTier.recommended.filter(isContent).filter(appliesHere);
    const appearance = byTier.recommended.filter((p) => !isContent(p)).filter(appliesHere);

    const section = (title, props) => {
      if (!props.length) return;
      // Package 4: the Wix section grammar — a real disclosure header (caret
      // + collapsible body), not a static label. Open by default; the summary
      // carries the same .insp-sec dressing every other panel heading uses.
      const block = S.el("details", { class: "insp-sec-block" });
      block.open = true;
      block.append(S.el("summary", { class: "insp-sec" }, title));
      const body = S.el("div", { class: "insp-sec-body" });
      for (const p of props) {
        const row = S.el("div", { class: "prop tier-" + p.tier });
        row.append(propLabel(p));
        attachReset(row, p, live, c);
        row.append(propInput(p, live, row, c, curVariant));
        markRequired(row, p, live);
        body.append(row);
      }
      block.append(body);
      box.append(block);
    };
    section("Content", content);
    section("Appearance", appearance);

    const tierBox = (tier, label) => {
      const here = byTier[tier].filter(appliesHere);
      if (here.length === 0) return;
      // PKG-023: the disclosure remembers — per citizen, state.tierMemory[kind]
      // = {advanced: bool, berserk: bool}, toggled on the summary click (the
      // details' own toggle event — click and keyboard both land here), read
      // on every render so a selection round-trip keeps the drawer where the
      // citizen left it.
      state.tierMemory ??= {};
      const mem = (state.tierMemory[c.kind] ??= {});
      const d = S.el("details", { class: "tierbox", "data-broken": "false" });
      d.open = mem[tier] ?? false;
      d.append(S.el("summary", {}, label));
      // The memory write must be SYNCHRONOUS with the gesture: renderInspector
      // can run in the same task as the click (a scripted round-trip does),
      // and the details' toggle event only lands as a queued task — after the
      // rebuild already read the stale memory. During click dispatch the open
      // attribute still holds the PRE-toggle value, so the post-toggle truth
      // is !d.open. The toggle listener stays as the catch-all for
      // programmatic opens/closes (it rewrites the same truth, idempotently).
      d.querySelector("summary").addEventListener("click", () => { mem[tier] = !d.open; });
      d.addEventListener("toggle", () => { mem[tier] = d.open; });
      const body = S.el("div", { class: "tier-body" });
      for (const p of here) {
        const row = S.el("div", { class: "prop tier-" + p.tier });
        row.append(propLabel(p));
        attachReset(row, p, live, c);
        row.append(propInput(p, live, row, c, curVariant));
        markRequired(row, p, live);
        body.append(row);
      }
      d.append(body);
      box.append(d);
    };
    tierBox("advanced", "Advanced");
    tierBox("berserk", "⚠ Berserk — reconsider");

    const revert = S.el("button", { class: "revert" }, "⟲ Reset to defaults");
    revert.addEventListener("click", () => {
      state.working[key] = JSON.parse(JSON.stringify(c.defaults));
      S.renderInspector(); S.scheduleCompose(); S.focusSelected();
    });
    box.append(revert);
    renderDesignGroup(box, key);
  };

  // ISSUE-48: the DESIGN group — per-element design properties on the RIGHT,
  // for every citizen. Writes the instance's `style` in the MODEL (journaled,
  // marker-carried, byte-law round trip), recomposes deterministic inline
  // styles. This is the Wix grammar: one element, many properties — not five
  // pre-cooked variants.
  function renderDesignGroup(box, key) {
    const hit = S.findSection ? S.findSection(state.selectedId) : null;
    if (!hit) return; // a prototype pick has no model instance to style yet
    const sec = hit.sec;
    // ISSUE-40: the active breakpoint owns the edits. On tablet/mobile every
    // row writes the bp override; a VOID means "inherits the desktop value" —
    // the panel shows the effective value, dimmed until it is set here.
    const bpName = (state.activeBp ?? "desktop");
    const onBp = bpName !== "desktop";
    if (onBp) { sec.bp ??= {}; sec.bp[bpName] ??= {}; }
    const st = onBp ? sec.bp[bpName] : sec.style ??= {};
    const baseStyle = sec.style ?? {};
    const bpTag = onBp ? " (" + bpName + ")" : "";
    const effStyle = (f) => (st[f] !== undefined ? st[f] : baseStyle[f]);
    // the freeform size/pos follow the same law: per-bp when one is active
    const sizeT = onBp ? (sec.bp[bpName].size ??= {}) : (sec.size ?? (sec.size = {}));
    const posT = onBp ? (sec.bp[bpName].pos ??= { x: 0, y: 0 }) : (sec.pos ?? (sec.pos = { x: 0, y: 0 }));
    const baseSize = sec.size ?? {};
    const basePos = sec.pos ?? { x: 0, y: 0 };

    const grp = S.el("div", { class: "lib-cat" }, "DESIGN" + bpTag);
    const body = S.el("div", { class: "design-group" });
    const subHead = (t) => body.append(S.el("div", { class: "style-sub-head" }, t));

    const numRow = (label, field, target, min, max, unit, effV, repaint) => {
      const row = S.el("div", { class: "style-row", "data-style": field });
      row.append(S.el("span", { class: "style-label" }, label));
      const inherited = target?.[field] === undefined && effV !== undefined && effV !== "";
      const inp = S.el("input", { type: "number", min: String(min), max: String(max), value: target?.[field] ?? (effV ?? ""), placeholder: "—" });
      if (inherited) inp.classList.add("bp-inherited");
      inp.addEventListener("change", () => {
        const v = inp.value === "" ? undefined : Number(inp.value);
        if (v === undefined) delete target[field]; else target[field] = v;
        S.record("style: " + field + " " + (v ?? "reset") + (bpTag ? " @" + bpName : "") + " → " + key);
        repaint?.();
        S.scheduleCompose(); S.focusSelected();
      });
      row.append(inp);
      if (unit) row.append(S.el("span", { class: "style-unit" }, unit));
      return row;
    };
    // the colour law now admits ANY CSS colour the engine passes through raw:
    // #hex (3/4/6/8), a role var(--x), a function form (rgba(), linear-gradient())
    // and plain names. A gradient or alpha reaches bg/textColor/borderColor.
    const COLOR_LAW = /^(#[0-9a-fA-F]{3,8}|var\(--[a-z0-9-]+\)|[a-z][a-z0-9 ,().%\/-]*)$/i;
    // the spacing unit vocabulary — px writes a number (the engine appends
    // px); % writes the CSS length string ("5%") the engine now emits verbatim
    const SPACING_UNITS = ["px", "%"];

    // INSP-1: the DESIGN colour control — a swatch that opens the ONE shared
    // popover (roles + swatches + hex + alpha + recents + eyedropper +
    // gradient) beside a compact value field for exact typing / var binding.
    const colorRow = (label, field, acc) => {
      // acc (optional): { get, set, eff, id } — lets a nested object field
      // (the shadow's colour) share the ONE popover without a second control.
      const get = acc?.get ?? (() => st[field]);
      const set = acc?.set ?? ((v) => { if (v === undefined || v === "") delete st[field]; else st[field] = v; });
      const effOf = acc?.eff ?? (() => effStyle(field));
      const row = S.el("div", { class: "style-row style-color-row", "data-style": acc?.id ?? field });
      row.append(S.el("span", { class: "style-label" }, label));
      const eff = effOf();
      const btn = S.el("button", { class: "style-swatch", type: "button", title: "Pick a colour" });
      const inp = S.el("input", { type: "text", class: "style-color-input", value: eff ?? "", placeholder: "#hex · role · gradient", spellcheck: "false" });
      const paint = () => {
        const v = String(get() ?? eff ?? "");
        btn.style.background = swatchPaint(v, worldPalette()) || "transparent";
        btn.dataset.value = v;
      };
      paint();
      if (get() === undefined && eff) inp.classList.add("bp-inherited");
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (openPop?.btn === btn) { closePop(); return; }
        closePop();
        colorPopover(btn, row, effOf, (v) => {
          set(v); inp.value = v; inp.classList.remove("bp-inherited"); paint();
          S.record("style: " + field + " " + v + (bpTag ? " @" + bpName : "") + " → " + key);
          S.scheduleCompose(); S.focusSelected();
        });
      });
      inp.addEventListener("change", () => {
        const v = inp.value.trim();
        if (!v) set(undefined);
        else if (!COLOR_LAW.test(v)) { inp.value = effOf() ?? ""; S.flash("refused: " + v.slice(0, 24) + " is not a color"); return; }
        else set(v);
        paint();
        S.record("style: " + field + " " + (v || "reset") + (bpTag ? " @" + bpName : "") + " → " + key);
        S.scheduleCompose(); S.focusSelected();
      });
      row.append(btn, inp);
      return row;
    };

    // the generic enum segment (text-transform, border-style, valign, …):
    // opts = [[label, value], …]; a value of undefined clears the field.
    const segRow = (label, field, opts, cur, title) => {
      const row = S.el("div", { class: "style-row", "data-style": field });
      if (title) row.title = title;
      row.append(S.el("span", { class: "style-label" }, label));
      const seg = S.el("div", { class: "style-seg" });
      for (const [lab, val] of opts) {
        const pressed = String(cur ?? "") === String(val ?? "");
        const b = S.el("button", { type: "button", "aria-pressed": String(pressed) }, lab);
        b.addEventListener("click", () => {
          if (val === undefined) delete st[field]; else st[field] = val;
          S.record("style: " + field + " " + (val ?? "reset") + (bpTag ? " @" + bpName : "") + " → " + key);
          S.renderInspector(); S.scheduleCompose(); S.focusSelected();
        });
        seg.append(b);
      }
      row.append(seg);
      return row;
    };

    // INSP-3/4: the four-input side editor (T R B L) writing an OBJECT field
    // (padSides / marginSides / radiusCorners / borderSides). Using it clears
    // the uniform sibling (the engine's supersede law), and it carries the
    // px/% unit with the same grammar as the uniform row.
    const quadRow = (label, field, keys, min, max, clearFields, unit) => {
      const row = S.el("div", { class: "style-row", "data-style": field });
      row.append(S.el("span", { class: "style-label" }, label));
      const seg = S.el("div", { class: "style-seg box-sides" });
      for (const [k, ph] of keys) {
        const inp = S.el("input", { type: "number", min: String(min), max: String(max), placeholder: ph, title: ph });
        const cur = st[field]?.[k];
        if (cur !== undefined) inp.value = String(parseFloat(String(cur)));
        inp.addEventListener("change", () => {
          const n = inp.value === "" ? undefined : Number(inp.value);
          if (n === undefined || Number.isNaN(n)) {
            if (st[field]) { delete st[field][k]; if (!Object.keys(st[field]).length) delete st[field]; }
          } else {
            st[field] ??= {};
            for (const f of (clearFields || [])) delete st[f];
            st[field][k] = unit === "%" ? (n + "%") : n;
          }
          S.record("style: " + label.toLowerCase() + " " + k + " " + (n ?? "reset") + (bpTag ? " @" + bpName : "") + " → " + key);
          S.renderInspector(); S.scheduleCompose(); S.focusSelected();
        });
        seg.append(inp);
      }
      row.append(seg);
      if (unit) row.append(S.el("span", { class: "style-unit" }, unit));
      return row;
    };

    // INSP-3: a number field with a px/% unit picker. px → a plain number
    // (the engine appends px); % → the CSS length string, e.g. "5%".
    const unitNumRow = (label, field, target, min, max, effV, repaint) => {
      const row = S.el("div", { class: "style-row", "data-style": field });
      row.append(S.el("span", { class: "style-label" }, label));
      const raw = target?.[field];
      const effUnit = typeof raw === "string" ? (raw.endsWith("%") ? "%" : "px") : (typeof effV === "string" && effV.endsWith("%") ? "%" : "px");
      const effNum = raw !== undefined ? parseFloat(String(raw)) : (effV !== undefined && effV !== "" ? parseFloat(String(effV)) : undefined);
      const inp = S.el("input", { type: "number", min: String(min), max: String(max), placeholder: "—" });
      if (effNum !== undefined && !Number.isNaN(effNum)) inp.value = String(effNum);
      const inherited = raw === undefined && effV !== undefined && effV !== "";
      if (inherited) inp.classList.add("bp-inherited");
      const unitSel = S.el("select", { class: "style-unit-sel", title: "unit" });
      for (const u of SPACING_UNITS) { const o = S.el("option", { value: u }, u); if (u === effUnit) o.setAttribute("selected", ""); unitSel.append(o); }
      const commit = () => {
        const n = inp.value === "" ? undefined : Number(inp.value);
        if (n === undefined || Number.isNaN(n)) delete target[field];
        else target[field] = unitSel.value === "%" ? (n + "%") : n;
        S.record("style: " + field + " " + (target[field] ?? "reset") + (bpTag ? " @" + bpName : "") + " → " + key);
        repaint?.();
        S.scheduleCompose(); S.focusSelected();
      };
      inp.addEventListener("change", commit);
      unitSel.addEventListener("change", commit);
      row.append(inp, unitSel);
      return row;
    };

    // INSP-5: one shadow axis (x / y / blur / spread). Writing it supersedes
    // the legacy blur-only field; clearing the last axis removes the object —
    // an empty shadow must never leak a default box-shadow into the bytes.
    const shadowRow = (label, k, min, max) => {
      const row = S.el("div", { class: "style-row", "data-style": "shadow-" + k });
      row.append(S.el("span", { class: "style-label" }, label));
      const cur = st.shadow?.[k];
      const eff = baseStyle?.shadow?.[k];
      const inp = S.el("input", { type: "number", min: String(min), max: String(max), value: cur ?? eff ?? "", placeholder: "—" });
      if (cur === undefined && eff !== undefined) inp.classList.add("bp-inherited");
      inp.addEventListener("change", () => {
        const v = inp.value === "" ? undefined : Number(inp.value);
        if (v === undefined || Number.isNaN(v)) {
          if (st.shadow) { delete st.shadow[k]; if (!Object.keys(st.shadow).length) delete st.shadow; }
        } else { delete st.shadowBlur; st.shadow ??= {}; st.shadow[k] = v; }
        S.record("style: shadow " + k + " " + (v ?? "reset") + (bpTag ? " @" + bpName : "") + " → " + key);
        S.renderInspector(); S.scheduleCompose(); S.focusSelected();
      });
      row.append(inp);
      return row;
    };
    subHead("LAYOUT & SIZE");
    const spanRow = S.el("div", { class: "style-row", "data-style": "boxed" });
    spanRow.append(S.el("span", { class: "style-label" }, "SPAN"));
    const spanSeg = S.el("div", { class: "style-seg" });
    for (const [lab, kind] of [["FULL", "full"], ["BOXED", "boxed"], ["STRETCH", "stretch"]]) {
      const pressed = kind === "boxed" ? effStyle("width") !== undefined
        : kind === "stretch" ? effStyle("stretch") === true
        : effStyle("width") === undefined && !effStyle("stretch");
      const b2 = S.el("button", { type: "button", "aria-pressed": String(pressed) }, lab);
      b2.addEventListener("click", () => {
        if (kind === "boxed") { st.width = 720; delete st.stretch; }
        else if (kind === "stretch") { st.stretch = true; delete st.width; }
        else { delete st.width; delete st.stretch; }
        S.record("style: span " + lab.toLowerCase() + (bpTag ? " @" + bpName : "") + " → " + key);
        S.renderInspector(); S.scheduleCompose(); S.focusSelected();
      });
      spanSeg.append(b2);
    }
    spanRow.append(spanSeg);
    body.append(spanRow);
    // B-2/B-3 completion: the grid COLUMNS control — the section's span of the
    // slot's 12 tracks (the same model the canvas drag writes, so the panel
    // and the canvas agree). FULL clears the field back to the default.
    const effGrid = onBp ? (sec.bp[bpName]?.grid ?? sec.grid) : sec.grid;
    const colsRow = S.el("div", { class: "style-row", "data-style": "grid-cols" });
    colsRow.append(S.el("span", { class: "style-label" }, "COLUMNS"));
    const colsSeg = S.el("div", { class: "style-seg" });
    for (const [lab, span] of [["FULL", 12], ["HALF", 6], ["THIRD", 4], ["QUARTER", 3]]) {
      const b2 = S.el("button", { type: "button", "aria-pressed": String((effGrid?.span ?? 12) === span) }, lab);
      b2.addEventListener("click", () => {
        if (span === 12) { if (onBp) delete sec.bp[bpName].grid; else delete sec.grid; }
        else { const h = onBp ? (sec.bp[bpName].grid ??= {}) : (sec.grid ??= {}); h.c = h.c ?? 1; h.span = span; }
        S.record("grid: columns " + lab.toLowerCase() + (bpTag ? " @" + bpName : "") + " → " + key);
        S.renderInspector(); S.scheduleCompose(); S.focusSelected();
      });
      colsSeg.append(b2);
    }
    colsRow.append(colsSeg);
    body.append(colsRow);
    // ISSUE-43: the horizontal dock — where the element sits in its slot.
    // It bites when a width exists (BOXED/STRETCH); the hint says so.
    const dockRow = S.el("div", { class: "style-row", "data-style": "dock", title: "Where the element sits in its slot — bites when the span is BOXED or STRETCH" });
    dockRow.append(S.el("span", { class: "style-label" }, "DOCK"));
    const dockSeg = S.el("div", { class: "style-seg" });
    for (const d of ["left", "center", "right"]) {
      const b3 = S.el("button", { type: "button", "aria-pressed": String((effStyle("dock") ?? "center") === d) }, d.toUpperCase());
      b3.addEventListener("click", () => {
        st.dock = d;
        S.record("style: dock " + d + (bpTag ? " @" + bpName : "") + " → " + key);
        S.renderInspector(); S.scheduleCompose(); S.focusSelected();
      });
      dockSeg.append(b3);
    }
    dockRow.append(dockSeg);
    body.append(dockRow);
    // ISSUE-38: absolute mode — the element leaves the flow and sits at its
    // X/Y inside the slot; the freeform canvas's last degree of freedom
    const absRow = S.el("div", { class: "style-row", "data-style": "absolutized", title: "Pull the element out of the flow — it sits exactly at its X/Y inside the slot" });
    absRow.append(S.el("span", { class: "style-label" }, "FREE"));
    const absSeg = S.el("div", { class: "style-seg" });
    for (const [lab, val] of [["FLOW", ""], ["ABSOLUTE", "on"]]) {
      const pressed = (effStyle("absolutized") === true) === (val === "on");
      const b = S.el("button", { type: "button", "aria-pressed": String(pressed) }, lab);
      b.addEventListener("click", () => {
        st.absolutized = val ? true : undefined;
        if (!val) delete st.absolutized;
        S.record("style: " + (val ? "absolute — out of the flow" : "back in the flow") + (bpTag ? " @" + bpName : "") + " → " + key);
        S.renderInspector(); S.scheduleCompose(); S.focusSelected();
      });
      absSeg.append(b);
    }
    absRow.append(absSeg);
    body.append(absRow);
    body.append(numRow("W", "w", sizeT, 120, 5000, "px", baseSize.w));
    body.append(numRow("H", "h", sizeT, 60, 5000, "px", baseSize.h));
    body.append(numRow("X", "x", posT, -4000, 4000, "px", basePos.x));
    body.append(numRow("Y", "y", posT, -4000, 4000, "px", basePos.y));
    body.append(numRow("Z ORDER", "z", st, 0, 999, "", effStyle("z")));
    // Wix Studio Sizing & Position Parity: CSS unit sizing (%, vw, vh, auto,
    // calc), min/max bounds, height behavior (Fixed / Fit to screen 100vh),
    // responsive behavior (Scale / Relative / Fixed / Stretch / Hug),
    // aspect-ratio lock, Position type (Default / Sticky / Pinned), Overflow.
    const cssLenInputRow = (label, field, ph) => {
      const row = S.el("div", { class: "style-row", "data-style": field });
      row.append(S.el("span", { class: "style-label" }, label));
      const cur = st[field];
      const eff = effStyle(field);
      const inp = S.el("input", { type: "text", value: cur ?? eff ?? "", placeholder: ph, spellcheck: "false" });
      if (cur === undefined && eff !== undefined) inp.classList.add("bp-inherited");
      inp.addEventListener("change", () => {
        const raw = inp.value.trim();
        if (!raw) delete st[field];
        else if (/^\d+(\.\d+)?$/.test(raw)) st[field] = Number(raw);
        else st[field] = raw;
        S.record("style: " + field + " " + (st[field] ?? "reset") + (bpTag ? " @" + bpName : "") + " → " + key);
        S.renderInspector(); S.scheduleCompose(); S.focusSelected();
      });
      row.append(inp);
      return row;
    };
    body.append(cssLenInputRow("CSS WIDTH", "cssW", "px · % · vw · auto · calc()"));
    body.append(cssLenInputRow("CSS HEIGHT", "cssH", "px · % · vh · auto · calc()"));
    body.append(cssLenInputRow("MIN / MAX W", "minW", "min-w (e.g. 240px)"));
    body.append(cssLenInputRow("MAX WIDTH", "maxW", "max-w (e.g. 100%)"));
    body.append(segRow("HEIGHT MODE", "heightMode", [["AUTO", "auto"], ["FIXED", "fixed"], ["100VH FIT", "fit-screen"]], effStyle("heightMode")));
    body.append(segRow("RESPONSIVE", "responsive", [["SCALE", "scale"], ["REL", "relative"], ["FIXED", "fixed"], ["STRETCH", "stretch"], ["HUG", "hug"]], effStyle("responsive")));
    body.append(cssLenInputRow("ASPECT", "aspectRatio", "auto · 16/9 · 4/3 · 1/1"));
    body.append(segRow("POSITION", "posType", [["DEFAULT", "default"], ["STICKY", "sticky"], ["PINNED", "pinned"]], effStyle("posType")));
    if (effStyle("posType") === "sticky" || effStyle("posType") === "pinned") {
      body.append(segRow("PIN EDGE", "pinEdge", [["TOP", "top"], ["BOTTOM", "bottom"], ["BOTH", "both"]], effStyle("pinEdge")));
      body.append(numRow("PIN OFFSET", "pinOffset", st, -500, 2000, "px", effStyle("pinOffset")));
    }
    body.append(segRow("OVERFLOW", "overflow", [["SHOW", "visible"], ["HIDE", "hidden"], ["SCROLL", "scroll"]], effStyle("overflow")));

    // Wix Studio Section Grid Cell actions (Split H/V, Merge, Equalize) when a
    // Grid section is selected
    if (sec.kind === "grid") {
      subHead("SECTION GRID CELLS");
      const cellRow = S.el("div", { class: "style-row", "data-style": "grid-cells" });
      cellRow.append(S.el("span", { class: "style-label" }, "CELLS"));
      const cellSeg = S.el("div", { class: "style-seg" });
      const liveGrid = state.working[sec.id] ?? (state.working[sec.id] = JSON.parse(JSON.stringify(sec.props ?? {})));
      const addCellAct = (lab, fn) => {
        const b = S.el("button", { type: "button" }, lab);
        b.addEventListener("click", () => {
          fn(liveGrid);
          S.record("grid: " + lab.toLowerCase() + " → " + key);
          S.renderInspector(); S.scheduleCompose(); S.focusSelected();
        });
        cellSeg.append(b);
      };
      addCellAct("SPLIT H", (g) => {
        const cols = String(g.cols || "1fr,1fr").split(",").filter(Boolean);
        if (cols.length < 16) g.cols = [...cols, "1fr"].join(",");
        const cells = Array.isArray(g.cells) ? [...g.cells] : [];
        if (cells.length < 16) cells.push({ cell: "New cell | Split horizontally." });
        g.cells = cells;
      });
      addCellAct("SPLIT V", (g) => {
        const rows = String(g.rows || "minmax(220px,Auto)").split(",").filter(Boolean);
        if (rows.length < 16) g.rows = [...rows, "minmax(180px,Auto)"].join(",");
      });
      addCellAct("EQUALIZE", (g) => {
        const n = Math.max(1, String(g.cols || "1fr,1fr").split(",").filter(Boolean).length);
        g.cols = Array(n).fill("1fr").join(",");
      });
      addCellAct("MERGE", (g) => {
        const cols = String(g.cols || "1fr,1fr").split(",").filter(Boolean);
        if (cols.length > 1) g.cols = cols.slice(0, -1).join(",");
      });
      cellRow.append(cellSeg);
      body.append(cellRow);
    }

    // ISSUE-40/Wix per-breakpoint LAYOUT: Hide and visual re-order, available
    // only while a breakpoint context is active. Both write the bp override —
    // never the desktop style — because the manual classifies them as
    // breakpoint-scoped layout changes: "You can hide elements from specific
    // breakpoints. Go to the relevant breakpoint, right-click the element and
    // select Hide", and layout overrides apply "as long as it does not move to
    // a different parent element". The emitted query is max-width, so a hide
    // set here also covers every smaller breakpoint (the manual's cascade),
    // while DOM order never changes — only the CSS `order` inside this slot.
    if (onBp) {
      subHead("LAYOUT (" + bpName.toUpperCase() + ")");
      const hideRow = S.el("div", { class: "style-row", "data-style": "bp-hidden", title: "Hide this section at " + bpName + " — and, by the Wix cascade, at every smaller breakpoint. DOM order is untouched." });
      hideRow.append(S.el("span", { class: "style-label" }, "VISIBILITY"));
      const hideSeg = S.el("div", { class: "style-seg" });
      const hiddenNow = st.hidden === true;
      for (const [lab, hide] of [["VISIBLE", false], ["HIDE", true]]) {
        const b2 = S.el("button", { type: "button", "aria-pressed": String(hiddenNow === hide) }, lab);
        b2.addEventListener("click", () => {
          if (hide) st.hidden = true; else delete st.hidden;
          S.record("bp: " + (hide ? "hide" : "show") + " at " + bpName + " → " + key);
          S.renderInspector(); S.scheduleCompose(); S.focusSelected();
        });
        hideSeg.append(b2);
      }
      hideRow.append(hideSeg);
      body.append(hideRow);
      const orderRow = numRow("ORDER", "order", st, -100, 100, "", undefined);
      orderRow.title = "Visual order inside this slot at " + bpName + " — the DOM order is structural and stays the same at every breakpoint";
      body.append(orderRow);
    }

    subHead("TEXT");
    // ISSUE-41: the text-token binding — a base-layer concept (the class on
    // the root tag), so it writes sec.style even on a bp context. Binding
    // applies the style: the inline font props yield to the token.
    const tsSelRow = S.el("div", { class: "style-row", "data-style": "ts" });
    tsSelRow.append(S.el("span", { class: "style-label" }, "TEXT STYLE"));
    const tsTarget = sec.style ?? (sec.style = {});
    const tsel = S.el("select");
    tsel.append(S.el("option", { value: "" }, "—"));
    for (const tk of state.model.design?.textStyles ?? []) {
      const o = S.el("option", { value: tk.name }, tk.name);
      if (tsTarget.ts === tk.name) o.setAttribute("selected", "");
      tsel.append(o);
    }
    tsel.addEventListener("change", () => {
      if (!tsel.value) { delete tsTarget.ts; }
      else {
        tsTarget.ts = tsel.value;
        for (const f of ["fontFamily", "fontSize", "fontWeight", "textColor"]) delete st[f];
        for (const f of ["fontFamily", "fontSize", "fontWeight", "textColor"]) delete tsTarget[f];
      }
      S.record("style: text style " + (tsel.value || "unbound") + (bpTag ? " @" + bpName : "") + " → " + key);
      S.renderInspector(); S.scheduleCompose(); S.focusSelected();
    });
    tsSelRow.append(tsel);
    body.append(tsSelRow);
    // INSP-6: the 2-D align grid — nine dots. The COLUMN is where the content
    // sits (align → text-align); the ROW is where the element sits in its slot
    // (valign → align-self on the grid item). One control, both axes.
    const align2dRow = S.el("div", { class: "style-row", "data-style": "align2d" });
    align2dRow.append(S.el("span", { class: "style-label" }, "ALIGN"));
    const grid9 = S.el("div", { class: "align2d", role: "group", "aria-label": "Align the element in its slot" });
    const paint9 = () => {
      const h = effStyle("align") ?? "left", v = effStyle("valign") ?? "top";
      for (const b of grid9.querySelectorAll("button"))
        b.setAttribute("aria-pressed", String(b.dataset.h === h && b.dataset.v === v));
    };
    for (const v of ["top", "center", "bottom"]) {
      for (const h of ["left", "center", "right"]) {
        const b3 = S.el("button", { type: "button", "data-h": h, "data-v": v, title: h + " · " + v, "aria-label": "align " + h + " " + v });
        b3.addEventListener("click", () => {
          st.align = h; st.valign = v;
          S.record("style: align " + h + "/" + v + (bpTag ? " @" + bpName : "") + " → " + key);
          S.renderInspector(); S.scheduleCompose(); S.focusSelected();
        });
        grid9.append(b3);
      }
    }
    paint9();
    align2dRow.append(grid9);
    body.append(align2dRow);
    const fontRow = S.el("div", { class: "style-row", "data-style": "fontFamily" });
    fontRow.append(S.el("span", { class: "style-label" }, "FONT"));
    const finp = S.el("input", { type: "text", value: effStyle("fontFamily") ?? "", placeholder: "Georgia, serif", spellcheck: "false" });
    if (st.fontFamily === undefined && effStyle("fontFamily")) finp.classList.add("bp-inherited");
    finp.addEventListener("change", () => {
      const v = finp.value.trim();
      if (!v) delete st.fontFamily; else st.fontFamily = v;
      S.record("style: font " + (v || "reset") + (bpTag ? " @" + bpName : "") + " → " + key);
      S.scheduleCompose(); S.focusSelected();
    });
    fontRow.append(finp);
    body.append(fontRow);
    body.append(numRow("TEXT SIZE", "fontSize", st, 10, 200, "px", effStyle("fontSize")));
    body.append(numRow("FLUID MIN", "fontMin", st, 8, 240, "px", effStyle("fontMin")));
    body.append(numRow("FLUID MAX", "fontMax", st, 8, 240, "px", effStyle("fontMax")));
    body.append(numRow("TEXT WEIGHT", "fontWeight", st, 100, 900, "", effStyle("fontWeight")));
    body.append(colorRow("TEXT COLOR", "textColor"));
    body.append(numRow("LINE HEIGHT", "lineHeight", st, 0.5, 4, "", effStyle("lineHeight")));
    body.append(numRow("LETTER SP.", "letterSpacing", st, -10, 40, "px", effStyle("letterSpacing")));
    body.append(segRow("CASE", "textTransform", [["NONE", "none"], ["UPPER", "uppercase"], ["LOWER", "lowercase"], ["TITLE", "capitalize"]], effStyle("textTransform")));

    subHead("SPACING");
    // ISSUE-43: the box-model visual — the element's box drawn to scale, the
    // padding and margin bands shaded, each band's click focuses its row's
    // input. The numbers stay the law; the picture just tells the truth.
    const boxVis = S.el("div", { class: "box-vis", title: "The element's box — margin outside, padding inside. Click a band to edit it." });
    const visRepaint = () => {
      const padV = st.padSides ? st.padSides : (st.pad !== undefined ? { t: st.pad, r: st.pad, b: st.pad, l: st.pad } : (baseStyle.pad !== undefined ? { t: baseStyle.pad, r: baseStyle.pad, b: baseStyle.pad, l: baseStyle.pad } : null));
      const mgV = st.margin ?? baseStyle.margin ?? 0;
      const scale = (v) => Math.min(1, v / 60);
      const pt = scale(padV?.t ?? 0), pr = scale(padV?.r ?? 0), pb = scale(padV?.b ?? 0), pl = scale(padV?.l ?? 0);
      boxVis.replaceChildren();
      const marginBand = S.el("div", { class: "box-vis-band box-vis-margin" });
      marginBand.style.padding = (scale(mgV) * 14) + "px";
      const borderBand = S.el("div", { class: "box-vis-border" });
      const padBand = S.el("div", { class: "box-vis-pad" });
      padBand.style.padding = `${Math.max(pt * 14, 2)}px ${Math.max(pr * 14, 2)}px ${Math.max(pb * 14, 2)}px ${Math.max(pl * 14, 2)}px`;
      const core = S.el("div", { class: "box-vis-core" }, "element");
      padBand.append(core);
      borderBand.append(padBand);
      marginBand.append(borderBand);
      boxVis.append(marginBand);
      marginBand.addEventListener("click", () => {
        const row = [...body.querySelectorAll(".style-row")].find((r) => (r.querySelector(".style-label")?.textContent || "") === "MARGIN");
        row?.querySelector("input")?.focus();
      });
      padBand.addEventListener("click", () => {
        const row = [...body.querySelectorAll(".style-row")].find((r) => (r.dataset.style === "pad" || r.dataset.style === "padSides"));
        row?.querySelector("input,select,button")?.focus();
      });
    };
    visRepaint();
    body.append(boxVis);
    const repaintHook = () => visRepaint();
    body.append(unitNumRow("PADDING", "pad", st, 0, 400, effStyle("pad"), repaintHook));
    // per-side padding: the four edits replace the uniform pad — the box
    // model editor's honest grammar (clearing every side returns to uniform)
    const padSidesRow = S.el("div", { class: "style-row", "data-style": "padSides" });
    padSidesRow.append(S.el("span", { class: "style-label" }, "PER SIDE"));
    const sidesSeg = S.el("div", { class: "style-seg box-sides" });
    for (const [k, lab] of [["t", "T"], ["r", "R"], ["b", "B"], ["l", "L"]]) {
      const inp = S.el("input", { type: "number", min: "0", max: "400", value: st.padSides?.[k] ?? "", placeholder: lab, title: { t: "top", r: "right", b: "bottom", l: "left" }[k] });
      inp.addEventListener("change", () => {
        const v = inp.value === "" ? undefined : Number(inp.value);
        if (v === undefined && st.padSides) {
          delete st.padSides[k];
          if (!Object.keys(st.padSides).length) delete st.padSides;
        } else if (v !== undefined) {
          st.padSides ??= {};
          delete st.pad;
          st.padSides[k] = v;
        }
        S.record("style: padding " + k + " " + (v ?? "reset") + (bpTag ? " @" + bpName : "") + " → " + key);
        S.renderInspector(); S.scheduleCompose(); S.focusSelected();
      });
      sidesSeg.append(inp);
    }
    padSidesRow.append(sidesSeg);
    body.append(padSidesRow);
    body.append(unitNumRow("MARGIN", "margin", st, 0, 400, effStyle("margin"), repaintHook));
    // per-side margin — the engine's marginSides supersedes the bottom margin
    body.append(quadRow("MARGINS", "marginSides", [["t", "T"], ["r", "R"], ["b", "B"], ["l", "L"]], 0, 400, ["margin"]));

    subHead("FILL & BORDER");
    body.append(colorRow("BACKGROUND", "bg"));
    body.append(colorRow("BORDER", "borderColor"));
    body.append(numRow("BORDER WIDTH", "borderWidth", st, 0, 40, "px", effStyle("borderWidth")));
    body.append(quadRow("BORDER SIDES", "borderSides", [["t", "T"], ["r", "R"], ["b", "B"], ["l", "L"]], 0, 40, ["borderWidth"]));
    body.append(segRow("BORDER LINE", "borderStyle", [["SOLID", "solid"], ["DASHED", "dashed"], ["DOTTED", "dotted"], ["NONE", "none"]], effStyle("borderStyle"), "The border's line — solid, dashed, dotted, or none"));
    body.append(numRow("CORNERS", "radius", st, 0, 200, "px", effStyle("radius")));
    body.append(quadRow("CORNER RADII", "radiusCorners", [["tl", "TL"], ["tr", "TR"], ["br", "BR"], ["bl", "BL"]], 0, 200, ["radius"]));

    subHead("EFFECTS");
    body.append(shadowRow("SHADOW X", "x", -100, 100));
    body.append(shadowRow("SHADOW Y", "y", -100, 100));
    body.append(shadowRow("SHADOW BLUR", "blur", 0, 200));
    body.append(shadowRow("SHADOW SPREAD", "spread", -50, 100));
    body.append(colorRow("SHADOW COLOR", "color", {
      id: "shadow-color",
      get: () => st.shadow?.color,
      set: (v) => {
        if (v === undefined || v === "") {
          if (st.shadow) { delete st.shadow.color; if (!Object.keys(st.shadow).length) delete st.shadow; }
        } else { delete st.shadowBlur; st.shadow ??= {}; st.shadow.color = v; }
      },
      eff: () => baseStyle?.shadow?.color,
    }));
    body.append(numRow("OPACITY", "opacity", st, 0, 100, "%", effStyle("opacity")));
    // ISSUE-44 (Wix "Animations and Effects"): the inspector's interaction
    // group. Every row writes sec.style.fx — the model field the writer carries
    // (§88), the validator admits, and compose emits as real CSS/DOM. Entrance
    // = Direction/Duration/Delay/Easing; Hover and Click = Start/Reset/Toggle
    // (toggle click-only), Animated element (self or a child class), the nine
    // presets, and Delay/Duration/Easing/Scale/Angle/Distance; Scroll = In/Out,
    // Direction/Scale/Distance/Animation area (0% = bottom, 100% = top).
    subHead("ANIMATIONS & EFFECTS");
    const fxTarget = sec.style ?? (sec.style = {});
    const fxNow = () => fxTarget.fx ?? {};
    const fxTouch = () => (fxTarget.fx ??= {});
    const fxDone = (label) => {
      if (fxTarget.fx && Object.keys(fxTarget.fx).length === 0) delete fxTarget.fx;
      S.record("fx: " + label + " → " + key);
      S.renderInspector(); S.scheduleCompose(); S.focusSelected();
    };
    const fxSelect = (label, value, opts, onPick) => {
      const row = S.el("div", { class: "style-row", "data-style": "fx-" + label.toLowerCase().replace(/\s+/g, "-") });
      row.append(S.el("span", { class: "style-label" }, label));
      const sel = S.el("select", { class: "style-unit-sel" });
      for (const [lab, val] of opts) {
        const o = S.el("option", { value: val }, lab);
        if (String(value ?? "") === String(val)) o.setAttribute("selected", "");
        sel.append(o);
      }
      sel.addEventListener("change", () => onPick(sel.value));
      row.append(sel);
      return row;
    };
    const fxNum = (label, value, min, max, step, unit, onCommit) => {
      const row = S.el("div", { class: "style-row", "data-style": "fx-" + label.toLowerCase().replace(/\s+/g, "-") });
      row.append(S.el("span", { class: "style-label" }, label));
      const inp = S.el("input", { type: "number", min: String(min), max: String(max), step: String(step || 1), value: value === undefined ? "" : String(value), placeholder: "—" });
      inp.addEventListener("change", () => onCommit(inp.value === "" ? undefined : Number(inp.value)));
      row.append(inp);
      if (unit) row.append(S.el("span", { class: "style-unit" }, unit));
      return row;
    };
    const fxTargetRow = (label, value, onCommit) => {
      const row = S.el("div", { class: "style-row", "data-style": "fx-target" });
      row.append(S.el("span", { class: "style-label" }, label));
      const inp = S.el("input", { type: "text", class: "style-color-input", value: value === "self" ? "" : (value ?? ""), placeholder: "self · .child-class", spellcheck: "false" });
      inp.addEventListener("change", () => {
        const v = inp.value.trim();
        if (!v) onCommit(undefined);
        else if (v !== "self" && !/^\.[A-Za-z][A-Za-z0-9_-]*$/.test(v)) { inp.value = value && value !== "self" ? value : ""; S.flash("refused: target is self or .class"); return; }
        else onCommit(v);
      });
      row.append(inp);
      return row;
    };
    const EASE = [["EASE", "ease"], ["EASE IN", "ease-in"], ["EASE OUT", "ease-out"], ["EASE IN OUT", "ease-in-out"], ["LINEAR", "linear"]];
    const HPRE = [["EXPAND", "expand"], ["SHRINK", "shrink"], ["SKEW", "skew"], ["ROTATE", "rotate"], ["MOVE", "move"], ["TWIST", "twist"], ["FADE", "fade"], ["APPEAR", "appear"], ["COLOR", "color"]];
    const EPRE = [["RISE", "rise"], ["FADE", "fade"], ["ZOOM", "zoom"], ["SLIDE", "slide"], ["SPIN", "spin"], ["FLIP", "flip"], ["EXPAND", "expand"], ["SHRINK", "shrink"]];
    const interactionRows = (kind, cur) => {
      const adjust = cur ?? {};
      const en = cur !== undefined;
      const set = (patch) => {
        const next = { preset: cur?.preset ?? (kind === "click" ? "expand" : "expand"), ...adjust, ...patch };
        fxTouch()[kind] = next;
        fxDone(kind + " " + (next.preset || "none"));
      };
      body.append(fxSelect(kind.toUpperCase() + " PRESET", cur?.preset ?? "", [["NONE", ""], ...HPRE], (v) => {
        if (!v) { const f = fxNow(); delete f[kind]; fxDone(kind + " none"); return; }
        set({ preset: v });
      }));
      if (!en) return;
      body.append(fxSelect("TRIGGER", cur.trigger ?? (kind === "click" ? "toggle" : "start"), kind === "click" ? [["START ANIMATION", "start"], ["RESET ANIMATION", "reset"], ["TOGGLE ON/OFF", "toggle"]] : [["START ANIMATION", "start"], ["RESET ANIMATION", "reset"]], (v) => set({ trigger: v })));
      body.append(fxTargetRow("ANIMATED ELEMENT", cur.target, (v) => set(v === undefined ? { target: undefined } : { target: v })));
      body.append(fxNum("DELAY", cur.delay, 0, 20, 0.1, "s", (v) => set({ delay: v })));
      body.append(fxNum("DURATION", cur.duration, 0, 20, 0.1, "s", (v) => set({ duration: v })));
      body.append(fxSelect("EASING", cur.easing ?? "ease-out", EASE, (v) => set({ easing: v })));
      body.append(fxNum("SCALE", cur.scale, 0, 400, 1, "%", (v) => set({ scale: v })));
      body.append(fxNum("ANGLE", cur.angle, -360, 360, 1, "°", (v) => set({ angle: v })));
      body.append(fxNum("DISTANCE", cur.distance, 0, 2000, 1, "px", (v) => set({ distance: v })));
      body.append(fxNum("DIRECTION", cur.direction, -360, 360, 1, "°", (v) => set({ direction: v })));
    };
    // ENTRANCE
    const fx = fxNow();
    const entRaw = fx.entrance;
    const ent = entRaw === undefined ? undefined : (typeof entRaw === "string" ? { preset: entRaw } : entRaw);
    body.append(fxSelect("ENTRANCE", ent?.preset ?? "", [["NONE", ""], ...EPRE], (v) => {
      if (!v) { delete fxTouch().entrance; fxDone("entrance none"); return; }
      fxTouch().entrance = { ...(ent ?? {}), preset: v };
      fxDone("entrance " + v);
    }));
    if (ent) {
      const setEnt = (patch) => { fxTouch().entrance = { ...ent, ...patch }; fxDone("entrance adjust"); };
      body.append(fxNum("DIRECTION", ent.direction, -360, 360, 1, "°", (v) => setEnt({ direction: v })));
      body.append(fxNum("DURATION", ent.duration, 0, 20, 0.1, "s", (v) => setEnt({ duration: v })));
      body.append(fxNum("DELAY", ent.delay, 0, 20, 0.1, "s", (v) => setEnt({ delay: v })));
      body.append(fxSelect("EASING", ent.easing ?? "ease-out", EASE, (v) => setEnt({ easing: v })));
    }
    // HOVER + CLICK
    interactionRows("hover", fx.hover);
    interactionRows("click", fx.click);
    // SCROLL (In/Out + Animation area: 0% bottom, 100% top)
    const revRaw = fx.reveal;
    const rev = revRaw === undefined ? undefined : (revRaw === true ? {} : revRaw);
    body.append(fxSelect("SCROLL", rev ? (rev.type ?? "in") : "", [["NONE", ""], ["IN", "in"], ["OUT", "out"]], (v) => {
      if (!v) { delete fxTouch().reveal; fxDone("scroll none"); return; }
      fxTouch().reveal = { ...(rev ?? {}), type: v, preset: rev?.preset ?? "rise" };
      fxDone("scroll " + v);
    }));
    if (rev) {
      const setRev = (patch) => { fxTouch().reveal = { ...rev, ...patch }; fxDone("scroll adjust"); };
      body.append(fxSelect("SCROLL PRESET", rev.preset ?? "rise", [["RISE", "rise"], ["FADE", "fade"], ["ZOOM", "zoom"], ["SLIDE", "slide"]], (v) => setRev({ preset: v })));
      body.append(fxNum("DIRECTION", rev.direction, -360, 360, 1, "°", (v) => setRev({ direction: v })));
      body.append(fxNum("SCALE", rev.scale, 0, 400, 1, "%", (v) => setRev({ scale: v })));
      body.append(fxNum("DISTANCE", rev.distance, 0, 2000, 1, "px", (v) => setRev({ distance: v })));
      const area = rev.area ?? [0, 50];
      body.append(fxNum("AREA FROM", area[0], 0, 100, 1, "%", (v) => setRev({ area: [v ?? 0, area[1]] })));
      body.append(fxNum("AREA TO", area[1], 0, 100, 1, "%", (v) => setRev({ area: [area[0], v ?? 100] })));
      body.append(fxNum("DURATION", rev.duration, 0, 20, 0.1, "s", (v) => setRev({ duration: v })));
      body.append(fxNum("DELAY", rev.delay, 0, 20, 0.1, "s", (v) => setRev({ delay: v })));
      body.append(fxSelect("EASING", rev.easing ?? "ease-out", EASE, (v) => setRev({ easing: v })));
    }

    // LOOP (Wix: Inspector → Animations and Effects → "+ Add" under Loop;
    // Adjust Animation exposes Direction/Intensity/Duration/Repeat Delay/
    // Easing — https://support.wix.com/en/article/studio-editor-adding-a-loop-animation).
    // The manual names no presets, so the engine's seven are the menu; the
    // manual's Repeat Delay is the pause between infinite repeats.
    const loop = fx.loop;
    body.append(fxSelect("LOOP", loop?.preset ?? "", [["NONE", ""], ["PULSE", "pulse"], ["FLOAT", "float"], ["SWAY", "sway"], ["SPIN", "spin"], ["BOUNCE", "bounce"], ["SHAKE", "shake"], ["FADE", "fade"]], (v) => {
      if (!v) { delete fxTouch().loop; fxDone("loop none"); return; }
      fxTouch().loop = { ...(loop ?? {}), preset: v };
      fxDone("loop " + v);
    }));
    if (loop) {
      const setLoop = (patch) => { fxTouch().loop = { ...loop, ...patch }; fxDone("loop adjust"); };
      body.append(fxNum("DIRECTION", loop.direction, -360, 360, 1, "°", (v) => setLoop({ direction: v })));
      body.append(fxNum("INTENSITY", loop.intensity, 0, 200, 1, "%", (v) => setLoop({ intensity: v })));
      body.append(fxNum("DURATION", loop.duration, 0.1, 20, 0.1, "s", (v) => setLoop({ duration: v })));
      body.append(fxNum("REPEAT DELAY", loop.repeatDelay, 0, 20, 0.1, "s", (v) => setLoop({ repeatDelay: v })));
      body.append(fxSelect("EASING", loop.easing ?? "linear", EASE, (v) => setLoop({ easing: v })));
    }

    grp.append(body);
    box.append(grp);
  }

  // PKG-029: deselect — the selection clears and the PAGE editor returns.
  // The wire: clicks in the preview that miss every [data-component] post
  // {nnSelect:null} (compose.js owns that script) and the message handler
  // routes them here; the probe (and the boot call, COO-requested) may also
  // invoke S.deselect() directly. The preview's .nn-sel highlight is cleared
  // too — no selection, no frame.
  S.deselect = () => {
    state.selectedKind = null;
    state.selectedId = null;
    state.selectedVariant = null;
    // B-12: Escape also drops a pending ⌘A / marquee multi-selection, else the
    // bulk panel would outlive the very gesture that created it.
    state.multiSel = [];
    try {
      const doc = S.$("#preview")?.contentDocument;
      doc?.querySelectorAll("[data-component].nn-sel").forEach((x) => x.classList.remove("nn-sel"));
    } catch { /* the preview copy is not always reachable — the highlight is cosmetic */ }
    S.renderInspector();
  };

  // PKG-029: the PAGE editor — the no-selection Mirror. Title binds
  // model.title (the top bar's model name follows), the meta description
  // textarea binds model.description (the longtext widget, page-level),
  // the slug field mirrors the top bar's (either edits the one truth), and
  // while the page has no sections a hint opens the Shelf.
  function renderPageEditor() {
    const box = S.$("#inspector");
    box.replaceChildren();
    // Steer B: the Wix-grade page header — a glyph + the panel title, then a
    // titled section. (The .sel-name/.sel-kind classes are kept so nothing
    // else that reads the panel head breaks.)
    const head = S.el("div", { class: "panel-head" });
    const ph = S.el("span", { class: "ph-icon" });
    ph.innerHTML = "<svg viewBox='0 0 16 16' fill='none' stroke='currentColor' stroke-width='1.4' stroke-linecap='round' stroke-linejoin='round'><rect x='2.5' y='1.8' width='11' height='12.4' rx='1.6'/><path d='M5 5.4h6M5 8h6M5 10.6h3.5'/></svg>";
    const pht = S.el("div", { class: "ph-text" });
    pht.append(S.el("div", { class: "sel-name" }, "Page settings"), S.el("div", { class: "sel-kind" }, "the page itself"));
    head.append(ph, pht);
    box.append(head);

    // ---- SEO basics (Wix: Pages > More Actions > SEO Basics) ---------------
    // Labels are the manual's: 'Title tag (title in search results)',
    // 'Meta description (description in search results)', 'URL slug (last part
    // of the page's URL)', 'Let search engines index this page'.
    box.append(S.el("div", { class: "insp-sec" }, "SEO basics"));

    // the seo block is page-level model state; every write goes through the
    // one writer. Empty values are removed, never stored (absent = the manual's
    // default).
    const seoBlock = () => (state.model.seo ??= {});
    const writeSeo = (mut) => {
      const s = seoBlock();
      mut(s);
      if (!Object.keys(s).length) delete state.model.seo;
      S.record("seo: page settings");
      S.scheduleCompose();
    };

    // Title tag — the <title> compose emits. Engines trim around 60 characters
    // (the manual's guidance), so the label carries a live count.
    const titleRow = S.el("div", { class: "prop page-row" });
    const titleLabel = S.el("label", {}, "");
    const paintTitle = () => {
      const n = String(state.model.title ?? "").length;
      titleLabel.textContent = "Title tag (title in search results) · " + n + "/60";
      titleLabel.classList.toggle("seo-over", n > 60);
    };
    titleRow.append(titleLabel);
    const title = S.el("input", { type: "text", placeholder: "The title search results show" });
    title.value = String(state.model.title ?? "");
    title.addEventListener("input", () => {
      state.model.title = title.value;
      const nm = S.$("#model-name");
      if (nm) nm.textContent = title.value;
      paintTitle();
      S.scheduleCompose(); S.focusSelected();
    });
    paintTitle();
    titleRow.append(title);
    box.append(titleRow);

    // Meta description — 50-160 characters (Google trims ~160); compose emits
    // <meta name="description"> when non-empty.
    const descRow = S.el("div", { class: "prop page-row" });
    const descLabel = S.el("label", {}, "");
    const paintDesc = () => {
      const n = String(state.model.description ?? "").length;
      descLabel.textContent = "Meta description (description in search results) · " + n + "/160";
      descLabel.classList.toggle("seo-over", n > 160 || (n > 0 && n < 50));
    };
    descRow.append(descLabel);
    const desc = S.el("textarea", { class: "longtext", rows: "3", spellcheck: "false", placeholder: "50-160 characters — the sentence under the title" });
    desc.value = String(state.model.description ?? "");
    desc.addEventListener("input", () => {
      if (desc.value.trim()) state.model.description = desc.value; else delete state.model.description;
      paintDesc();
      S.scheduleCompose();
    });
    paintDesc();
    descRow.append(desc);
    box.append(descRow);

    // Slug — a mirror of the top bar's field, not a second truth: typing in
    // either lands in both. The mirror also adopts the URL's slug on first
    // render when the top bar was never filled (the ?slug boot path).
    const slugRow = S.el("div", { class: "prop page-row" });
    slugRow.append(S.el("label", {}, "URL slug (last part of the page's URL)"));
    const top = S.$("#slug-input");
    if (top && !top.value) {
      const q = new URLSearchParams(location.search).get("slug");
      if (q) top.value = q;
    }
    const slug = S.el("input", { type: "text", class: "page-slug", spellcheck: "false", placeholder: "page-slug" });
    slug.value = top?.value ?? "";
    slug.addEventListener("input", () => { if (top && top.value !== slug.value) top.value = slug.value; });
    if (top && !top.dataset.slugMirrored) {
      top.dataset.slugMirrored = "1";
      top.addEventListener("input", () => {
        const m = S.$("#inspector input.page-slug");
        if (m && m.value !== top.value) m.value = top.value;
      });
    }
    slugRow.append(slug);
    box.append(slugRow);

    // 'Let search engines index this page' — on by default (the manual: all
    // pages are indexed by default); off emits <meta name="robots" content="noindex">.
    const indexRow = S.el("div", { class: "prop seo-toggle" });
    const indexLab = S.el("label", { class: "seo-check-label" });
    const indexCb = S.el("input", { type: "checkbox", class: "seo-check" });
    indexCb.checked = state.model.seo?.index !== false;
    indexCb.addEventListener("change", () => {
      writeSeo((s) => { if (indexCb.checked) delete s.index; else s.index = false; });
    });
    indexLab.append(indexCb, S.el("span", {}, "Let search engines index this page"));
    indexRow.append(indexLab);
    box.append(indexRow);

    // ---- Advanced SEO (Wix: Advanced SEO tab) ------------------------------
    box.append(S.el("div", { class: "insp-sec" }, "Advanced SEO"));

    // Canonical — the manual's default is the page URL; the edge supplies that
    // default when none is set here.
    const canonRow = S.el("div", { class: "prop page-row" });
    canonRow.append(S.el("label", {}, "Canonical URL"));
    const canon = S.el("input", { type: "text", spellcheck: "false", placeholder: "Defaults to this page's URL" });
    canon.value = String(state.model.seo?.canonical ?? "");
    canon.addEventListener("change", () => {
      const v = canon.value.trim();
      writeSeo((s) => { if (v) s.canonical = v; else delete s.canonical; });
    });
    canonRow.append(canon);
    box.append(canonRow);

    // Additional Tags — "You can add up to 10 tags"; only <meta>/<link>; a tag
    // Wix already creates (description/robots/og:*/x:*/canonical) is refused.
    const tagsHead = S.el("div", { class: "prop page-row" });
    tagsHead.append(S.el("label", {}, "Additional Tags · up to 10"));
    box.append(tagsHead);
    const RESERVED = /^(description|robots|viewport|charset|theme-color|og:|x:|twitter:)/i;
    const validMetaName = (n) => /^[A-Za-z][A-Za-z0-9:._-]*$/.test(n) && !RESERVED.test(n);
    const validRel = (r) => /^[A-Za-z][A-Za-z0-9._-]*$/.test(r) && r.toLowerCase() !== "canonical";
    const tagList = S.el("div", { class: "seo-tags" });
    for (const [i, tag] of (state.model.seo?.tags ?? []).entries()) tagList.append(tagRow(i, tag));
    box.append(tagList);
    const tagAdd = S.el("button", { class: "palette-reset", type: "button" }, "+ Add New Tag");
    tagAdd.addEventListener("click", () => {
      const s = seoBlock();
      s.tags ??= [];
      if (s.tags.length >= 10) return;
      s.tags.push({ type: "meta", name: "custom-tag", content: "" });
      S.renderInspector(); S.scheduleCompose();
    });
    box.append(tagAdd);

    function tagRow(i, tag) {
      const row = S.el("div", { class: "seo-tag-row" });
      const sel = S.el("select", { class: "seo-tag-type", title: "Only <meta> and <link> tags are permitted" });
      for (const t of ["meta", "link"]) sel.append(S.el("option", { value: t }, t));
      sel.value = tag.type;
      const a = S.el("input", { type: "text", spellcheck: "false", placeholder: tag.type === "meta" ? "name" : "rel" });
      a.value = tag.type === "meta" ? tag.name : tag.rel;
      const b = S.el("input", { type: "text", spellcheck: "false", placeholder: tag.type === "meta" ? "content" : "href" });
      b.value = tag.type === "meta" ? tag.content : tag.href;
      const err = S.el("div", { class: "seo-err" }, "");
      const commit = () => {
        const isMeta = sel.value === "meta";
        const key = a.value.trim();
        const ok = isMeta ? validMetaName(key) : validRel(key);
        if (!ok) {
          err.textContent = isMeta
            ? "That name duplicates a tag Wix creates, or is not a meta name."
            : "That rel duplicates Wix's canonical tag, or is not a rel.";
          return;
        }
        err.textContent = "";
        writeSeo((s) => {
          const list = s.tags ?? [];
          list[i] = isMeta ? { type: "meta", name: key, content: b.value } : { type: "link", rel: key, href: b.value };
          s.tags = list;
        });
      };
      sel.addEventListener("change", () => {
        if (sel.value === "meta") { a.placeholder = "name"; b.placeholder = "content"; a.value = ""; }
        else { a.placeholder = "rel"; b.placeholder = "href"; a.value = ""; }
        commit();
      });
      a.addEventListener("change", commit);
      b.addEventListener("change", commit);
      const del = S.el("span", { class: "page-del", title: "Delete this tag" }, "\u00d7");
      del.addEventListener("click", () => {
        writeSeo((s) => {
          s.tags?.splice(i, 1);
          if (s.tags && !s.tags.length) delete s.tags;
        });
        S.renderInspector();
      });
      row.append(sel, a, b, del, err);
      return row;
    }

    // Structured Data Markup — JSON-LD, up to 5 markups per page.
    const jsonHead = S.el("div", { class: "prop page-row" });
    jsonHead.append(S.el("label", {}, "Structured Data Markup · up to 5"));
    box.append(jsonHead);
    const jsonList = S.el("div", { class: "seo-tags" });
    for (const [i, markup] of (state.model.seo?.jsonLd ?? []).entries()) jsonList.append(jsonRow(i, markup));
    box.append(jsonList);
    const jsonAdd = S.el("button", { class: "palette-reset", type: "button" }, "+ Add New Markup");
    jsonAdd.addEventListener("click", () => {
      const s = seoBlock();
      s.jsonLd ??= [];
      if (s.jsonLd.length >= 5) return;
      s.jsonLd.push({ "@context": "https://schema.org", "@type": "LocalBusiness", name: String(state.model.title ?? "") });
      S.renderInspector(); S.scheduleCompose();
    });
    box.append(jsonAdd);

    function jsonRow(i, markup) {
      const row = S.el("div", { class: "seo-tag-row seo-json-row" });
      const ta = S.el("textarea", { class: "seo-json", rows: "5", spellcheck: "false" });
      ta.value = JSON.stringify(markup, null, 2);
      const err = S.el("div", { class: "seo-err" }, "");
      ta.addEventListener("change", () => {
        let parsed;
        try { parsed = JSON.parse(ta.value); } catch (e) { err.textContent = "JSON-LD: " + e.message; return; }
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) { err.textContent = "JSON-LD: expected a JSON object"; return; }
        err.textContent = "";
        writeSeo((s) => { if (s.jsonLd) s.jsonLd[i] = parsed; });
      });
      const del = S.el("span", { class: "page-del", title: "Remove this markup" }, "\u00d7");
      del.addEventListener("click", () => {
        writeSeo((s) => { s.jsonLd?.splice(i, 1); if (s.jsonLd && !s.jsonLd.length) delete s.jsonLd; });
        S.renderInspector();
      });
      row.append(ta, del, err);
      return row;
    }

    // ---- Social share (Wix: Basics & social share > Social share) ----------
    // og:title ← the title tag, og:description ← the meta description,
    // og:image none by default; x:* ← the og:* values. Overrides only.
    box.append(S.el("div", { class: "insp-sec" }, "Social share"));
    const socialSet = (key, v) => writeSeo((s) => {
      const social = s.social ?? {};
      if (v === undefined) delete social[key]; else social[key] = v;
      if (Object.keys(social).length) s.social = social; else delete s.social;
    });
    const ogTitleRow = S.el("div", { class: "prop page-row" });
    ogTitleRow.append(S.el("label", {}, "og:title"));
    const ogTitle = S.el("input", { type: "text", placeholder: "Defaults to the title tag", spellcheck: "false" });
    ogTitle.value = String(state.model.seo?.social?.title ?? "");
    ogTitle.addEventListener("change", () => socialSet("title", ogTitle.value.trim() || undefined));
    ogTitleRow.append(ogTitle);
    box.append(ogTitleRow);
    const ogDescRow = S.el("div", { class: "prop page-row" });
    ogDescRow.append(S.el("label", {}, "og:description"));
    const ogDesc = S.el("textarea", { class: "longtext", rows: "2", spellcheck: "false", placeholder: "Defaults to the meta description" });
    ogDesc.value = String(state.model.seo?.social?.description ?? "");
    ogDesc.addEventListener("change", () => socialSet("description", ogDesc.value.trim() || undefined));
    ogDescRow.append(ogDesc);
    box.append(ogDescRow);
    const ogImageRow = S.el("div", { class: "prop page-row" });
    ogImageRow.append(S.el("label", {}, "og:image"));
    const ogImage = S.el("input", { type: "text", spellcheck: "false", placeholder: "None — add a social image URL" });
    ogImage.value = String(state.model.seo?.social?.image ?? "");
    ogImage.addEventListener("change", () => socialSet("image", ogImage.value.trim() || undefined));
    ogImageRow.append(ogImage);
    box.append(ogImageRow);
    const siteNameRow = S.el("div", { class: "prop page-row" });
    siteNameRow.append(S.el("label", {}, "og:site_name"));
    const siteName = S.el("input", { type: "text", spellcheck: "false", placeholder: "The site's name" });
    siteName.value = String(state.model.seo?.social?.siteName ?? "");
    siteName.addEventListener("change", () => socialSet("siteName", siteName.value.trim() || undefined));
    siteNameRow.append(siteName);
    box.append(siteNameRow);

    // X (Twitter) — 'Select card size' Large/Small + x:title/x:description/x:image.
    const xSet = (key, v) => writeSeo((s) => {
      const social = s.social ?? {};
      const x = social.x ?? {};
      if (v === undefined) delete x[key]; else x[key] = v;
      if (Object.keys(x).length) social.x = x; else delete social.x;
      if (Object.keys(social).length) s.social = social; else delete s.social;
    });
    const xHead = S.el("div", { class: "insp-sec" }, "X (Twitter)");
    box.append(xHead);
    const cardRow = S.el("div", { class: "prop page-row" });
    cardRow.append(S.el("label", {}, "Select card size"));
    const card = S.el("select", {});
    for (const [val, lab] of [["", "Default"], ["large", "Large"], ["small", "Small"]]) card.append(S.el("option", { value: val }, lab));
    card.value = state.model.seo?.social?.x?.card ?? "";
    card.addEventListener("change", () => xSet("card", card.value || undefined));
    cardRow.append(card);
    box.append(cardRow);
    const xField = (label, key, ph) => {
      const row = S.el("div", { class: "prop page-row" });
      row.append(S.el("label", {}, label));
      const inp = S.el("input", { type: "text", spellcheck: "false", placeholder: ph });
      inp.value = String(state.model.seo?.social?.x?.[key] ?? "");
      inp.addEventListener("change", () => xSet(key, inp.value.trim() || undefined));
      row.append(inp);
      return row;
    };
    box.append(xField("x:title", "title", "Defaults to og:title"));
    box.append(xField("x:description", "description", "Defaults to og:description"));
    box.append(xField("x:image", "image", "Defaults to og:image"));

    // PKG-030: the Role editor — beneath the Page section, one row per role
    // of the current world (swatch + name). A row's click opens the LANDED
    // PKG-017 color popover anchored in the row; Apply writes a model.palette
    // override (the engine merges it after the world's vars — the PKG-030
    // model ground), and "Reset palette" clears the override so the world's
    // own colors return.
    box.append(S.el("div", { class: "insp-sec" }, "Roles"));
    const roleList = S.el("div", { class: "role-list" });
    for (const role of ROLES) roleList.append(roleRow(role));
    box.append(roleList);

    const reset = S.el("button", { class: "palette-reset", type: "button" }, "Reset palette");
    reset.addEventListener("click", () => {
      if (!state.model.palette) return;
      delete state.model.palette;
      S.renderInspector(); S.scheduleCompose(); S.focusSelected();
    });
    box.append(reset);

    // ISSUE-41: the design tokens — the site's named text styles and swatches.
    // Edit a token once, every bound instance moves; the color popover binds
    // swatches as var(--sw-slug), the DESIGN group binds text styles by name.
    const design = () => (state.model.design ??= {});
    box.append(S.el("div", { class: "insp-sec" }, "Text styles"));
    const tsList = S.el("div", { class: "role-list" });
    const stripBindings = (name) => {
      for (const arr of Object.values(state.model.slots)) {
        for (const sec of arr ?? []) {
          if (sec.style?.ts === name) delete sec.style.ts;
        }
      }
    };
    for (const [idx, tk] of (design().textStyles ?? []).entries()) tsList.append(tokenRow("ts", idx, tk, stripBindings));
    box.append(tsList);
    const tsAdd = S.el("button", { class: "palette-reset", type: "button" }, "+ Add a text style");
    tsAdd.addEventListener("click", () => {
      const d = design();
      d.textStyles ??= [];
      d.textStyles.push({ name: "Style " + (d.textStyles.length + 1), fontSize: 18, fontWeight: 400 });
      S.renderInspector(); S.scheduleCompose();
    });
    box.append(tsAdd);

    box.append(S.el("div", { class: "insp-sec" }, "Swatches"));
    const swList = S.el("div", { class: "role-list" });
    for (const [idx, sw] of (design().swatches ?? []).entries()) swList.append(tokenRow("sw", idx, sw, null));
    box.append(swList);
    const swAdd = S.el("button", { class: "palette-reset", type: "button" }, "+ Add a swatch");
    swAdd.addEventListener("click", () => {
      const d = design();
      d.swatches ??= [];
      d.swatches.push({ name: "Swatch " + (d.swatches.length + 1), color: "#116dff" });
      S.renderInspector(); S.scheduleCompose();
    });
    box.append(swAdd);

    // ISSUE-46: the content collections — the site's repeated content as
    // data. The fields are the schema; the records the rows; a bound list
    // renders them and edits write through.
    box.append(S.el("div", { class: "insp-sec" }, "Collections"));
    const colls = () => (state.model.collections ??= []);
    const collList = S.el("div", { class: "role-list" });
    for (const [idx, col] of colls().entries()) collList.append(collRow(idx, col));
    box.append(collList);
    const collAdd = S.el("button", { class: "palette-reset", type: "button" }, "+ Add a collection");
    collAdd.addEventListener("click", () => {
      const list = colls();
      list.push({ name: "Collection " + (list.length + 1), fields: ["title", "text"], records: [{ title: "", text: "" }] });
      S.renderInspector();
    });
    box.append(collAdd);

    function collRow(idx, col) {
      const row = S.el("div", { class: "token-row" });
      const head = S.el("div", { class: "role-row" });
      head.append(
        S.el("span", { class: "role-name" }, col.name),
        S.el("span", { class: "token-sum" }, `${col.records.length} record${col.records.length === 1 ? "" : "s"} · ${col.fields.length} fields`),
      );
      const form = S.el("div", { class: "token-form", hidden: true });
      const nameInp = S.el("input", { type: "text", value: col.name, spellcheck: "false" });
      nameInp.addEventListener("change", () => { if (nameInp.value.trim()) col.name = nameInp.value.trim(); S.renderInspector(); });
      form.append(nameInp);
      for (const [ri, rec] of col.records.entries()) {
        const rRow = S.el("div", { class: "coll-record" });
        for (const f of col.fields) {
          const inp = S.el("input", { type: "text", value: rec[f] ?? "", placeholder: f, spellcheck: "false" });
          inp.addEventListener("input", () => { rec[f] = inp.value; S.scheduleCompose(); });
          rRow.append(inp);
        }
        const rDel = S.el("span", { class: "page-del", title: "Remove this record" }, "\u00d7");
        rDel.addEventListener("click", (e) => { e.stopPropagation(); col.records.splice(ri, 1); S.renderInspector(); S.scheduleCompose(); });
        rRow.append(rDel);
        form.append(rRow);
      }
      const rAdd = S.el("button", { class: "palette-reset", type: "button" }, "+ Add a record");
      rAdd.addEventListener("click", () => { col.records.push(Object.fromEntries(col.fields.map((f) => [f, ""]))); S.renderInspector(); });
      form.append(rAdd);
      const del = S.el("span", { class: "page-del", title: "Remove this collection" }, "\u00d7");
      del.addEventListener("click", (e) => {
        e.stopPropagation();
        // the bindings die with the collection — a bound section falls back
        // to its own stored items
        for (const arr2 of Object.values(state.model.slots)) {
          for (const sec of arr2 ?? []) {
            if (sec.bind) { for (const k of Object.keys(sec.bind)) if (sec.bind[k] === col.name) delete sec.bind[k]; if (!Object.keys(sec.bind).length) delete sec.bind; }
          }
        }
        colls().splice(idx, 1);
        if (!colls().length) delete state.model.collections;
        S.renderInspector(); S.scheduleCompose();
      });
      head.append(del);
      head.addEventListener("click", () => { form.hidden = !form.hidden; });
      row.append(head, form);
      return row;
    }

    // one token row shape for both kinds: the swatch/name summary, the click
    // expands the edit form, the × removes (and strips the style's bindings)
    function tokenRow(kind, idx, tok, onRemove) {
      const isTs = kind === "ts";
      const row = S.el("div", { class: "token-row" });
      const head = S.el("div", { class: "role-row" });
      const dot = S.el("i", { class: "token-dot" });
      const paint = () => {
        dot.style.background = isTs ? "transparent" : (tok.color || "transparent");
        dot.style.border = isTs ? "1px solid var(--line)" : "none";
        dot.textContent = isTs ? "Aa" : "";
      };
      paint();
      const name = S.el("span", { class: "role-name" }, tok.name);
      const sum = S.el("span", { class: "token-sum" }, isTs
        ? [tok.fontSize ? tok.fontSize + "px" : "", tok.fontWeight ?? "", tok.fontFamily ?? ""].filter(Boolean).join(" · ")
        : tok.color);
      head.append(dot, name, sum);
      const form = S.el("div", { class: "token-form", hidden: true });
      const field = (label, key, type, ph) => {
        const fr = S.el("div", { class: "style-row" });
        fr.append(S.el("span", { class: "style-label" }, label));
        const inp = S.el("input", { type, value: tok[key] ?? "", placeholder: ph || "", spellcheck: "false" });
        inp.addEventListener("change", () => {
          const v = inp.value.trim();
          if (!v) delete tok[key]; else tok[key] = type === "number" ? Number(v) : v;
          S.record("design: " + kind + " " + tok.name + "." + key + " = " + (v || "reset"));
          S.renderInspector(); S.scheduleCompose();
        });
        fr.append(inp);
        return fr;
      };
      form.append(field("NAME", "name", "text"));
      if (isTs) {
        form.append(field("SIZE", "fontSize", "number", "px"), field("WEIGHT", "fontWeight", "number", "100-900"), field("FONT", "fontFamily", "text", "Georgia, serif"), field("COLOR", "textColor", "text", "#hex | name"), field("LINE HT", "lineHeight", "number", "0.5-4"));
      } else {
        form.append(field("COLOR", "color", "text", "#hex | name"));
      }
      head.addEventListener("click", () => { form.hidden = !form.hidden; });
      const del = S.el("span", { class: "page-del", title: "Remove this token" }, "\u00d7");
      del.addEventListener("click", (e) => {
        e.stopPropagation();
        const d = design();
        if (isTs) { d.textStyles?.splice(idx, 1); onRemove?.(tok.name); }
        else d.swatches?.splice(idx, 1);
        if (isTs && !d.textStyles?.length) delete d.textStyles;
        if (!isTs && !d.swatches?.length) delete d.swatches;
        S.renderInspector(); S.scheduleCompose();
      });
      head.append(del);
      row.append(head, form);
      return row;
    }

    // the first-section hint: only while main is empty — a door to the
    // Shelf (the Add tab), not a dead prompt.
    if ((state.model.slots.main ?? []).length === 0) {
      const hint = S.el("button", { class: "page-hint", type: "button" }, "Add your first section — open the Shelf");
      hint.addEventListener("click", () => S.$("#tab-add-btn")?.click());
      box.append(hint);
    }

    // ---- Custom code (Wix: Settings > Custom Code → "+ Add Custom Code") ----
    // The manual's dialog, not a raw textarea: every snippet carries a name
    // ("Enter a name for your code"), the code itself, the placement ("Place
    // Code in: Head, Body – start, Body – end"), the Code Type category
    // (Essential / Marketing / Analytic / Functional; Essential by default),
    // and — the site-level half — "Add Code to Pages": either "All pages"
    // ("This adds the code to all of your site's pages, including any new
    // pages that you create in the future") or "Choose specific pages".
    // All pages then asks whether to "load the code only once per visit, or on
    // each page your visitor opens." The manual names no default for either
    // choice, so the dialog requires the author to pick one.
    // Site snippets are SITE state (state.siteCustom, stored and published
    // with the site); page snippets stay on the page model. A page previews
    // both — compose merges the site's applicable share at compose time.
    //   https://support.wix.com/en/article/wix-editor-embedding-custom-code-on-your-site
    const adv = S.el("details", { class: "tierbox page-advanced" });
    adv.append(S.el("summary", {}, "Custom code"));
    const advBody = S.el("div", { class: "tier-body" });
    const PLACEMENTS = [["head", "Head"], ["body-start", "Body \u2013 start"], ["body-end", "Body \u2013 end"]];
    const CATEGORIES = [["essential", "Essential"], ["marketing", "Marketing"], ["analytic", "Analytic"], ["functional", "Functional"]];
    const SCOPES = [["all-pages", "All pages"], ["specific-pages", "Choose specific pages"]];
    const LOADS = [["once-per-visit", "Only once per visit"], ["each-page-view", "On each page your visitor opens"]];
    const labelOf = (pairs, v) => (pairs.find(([k]) => k === v) ?? [v, v])[1];
    const field = (label, control) => {
      const fr = S.el("div", { class: "page-row custom-field" });
      fr.append(S.el("label", {}, label), control);
      return fr;
    };
    const selectOf = (pairs, value) => {
      const sel = S.el("select", { class: "custom-select" });
      for (const [k, label] of pairs) sel.append(S.el("option", { value: k }, label));
      sel.value = value;
      return sel;
    };
    // a select that starts empty: the manual names no default, so the author's
    // choice is required rather than pre-picked for them.
    const emptySelectOf = (pairs, placeholder, value) => {
      const sel = S.el("select", { class: "custom-select" });
      if (!value) sel.append(S.el("option", { value: "" }, placeholder));
      for (const [k, label] of pairs) sel.append(S.el("option", { value: k }, label));
      sel.value = value ?? "";
      return sel;
    };
    // the page picker — Wix's "Click the drop-down menu to select the relevant
    // pages"; Home is always a page, the registry supplies the rest. A page
    // this snippet already names but the registry no longer has stays listed
    // so an edit never silently drops it.
    const pagePicker = (selected) => {
      const wrap = S.el("div", { class: "custom-pages" });
      const known = S.knownPages ? S.knownPages() : ["home"];
      const names = [...new Set(["home", ...known, ...(selected ?? [])])];
      for (const page of names) {
        const lab = S.el("label", { class: "custom-page" });
        const cb = S.el("input", { type: "checkbox" });
        cb.value = page;
        cb.checked = (selected ?? []).includes(page);
        lab.append(cb, S.el("span", {}, page));
        wrap.append(lab);
      }
      return wrap;
    };
    const checkedPages = (wrap) =>
      [...wrap.querySelectorAll("input[type=checkbox]")].filter((c) => c.checked).map((c) => c.value);
    const scopeMeta = (s) => s.scope === "all-pages"
      ? "All pages \u00b7 " + (s.load === "once-per-visit" ? "once per visit" : s.load === "each-page-view" ? "each page view" : "choose a load option")
      : "Pages: " + ((s.pages ?? []).join(", ") || "none chosen");
    // the scope controls' visibility follows the selected scope, live
    const syncScope = (scope, loadRow, pagesRow) => {
      loadRow.hidden = scope.value !== "all-pages";
      pagesRow.hidden = scope.value !== "specific-pages";
    };

    // ---- All pages & chosen pages (site-level) ----
    const siteWrap = S.el("div", { class: "custom-code" });
    siteWrap.append(S.el("div", { class: "insp-sec" }, "All pages & chosen pages"));
    const siteList = () => (state.siteCustom ??= []);
    // every site edit is a site write: the registry is the source of truth and
    // the publish reads it (never the page model)
    const commitSite = () => { void S.saveSiteCustom?.(); };
    const siteRow = (snip, idx) => {
      const row = S.el("div", { class: "custom-row" });
      const head = S.el("div", { class: "custom-row-head" });
      head.append(
        S.el("span", { class: "custom-row-name" }, snip.name || "(unnamed)"),
        S.el("span", { class: "custom-row-meta" }, scopeMeta(snip) + " \u00b7 " + labelOf(PLACEMENTS, snip.placement)),
      );
      const del = S.el("span", { class: "page-del", title: "Remove this snippet" }, "\u00d7");
      del.addEventListener("click", (e) => {
        e.stopPropagation();
        siteList().splice(idx, 1);
        commitSite();
        S.record("custom: removed site snippet");
        S.renderInspector(); S.scheduleCompose();
      });
      head.append(del);
      const form = S.el("div", { class: "custom-form", hidden: true });
      const name = S.el("input", { type: "text", class: "custom-name", spellcheck: "false", placeholder: "Enter a name for your code" });
      name.value = snip.name;
      const code = S.el("textarea", { class: "custom-ta", spellcheck: "false", rows: "5", placeholder: "<script>...</script> or <meta ...>" });
      code.value = snip.code;
      const placement = selectOf(PLACEMENTS, snip.placement);
      const category = selectOf(CATEGORIES, snip.category);
      const scope = selectOf(SCOPES, snip.scope);
      const load = emptySelectOf(LOADS, "Choose when it loads", snip.load);
      const pages = pagePicker(snip.pages);
      const loadRow = field("Load the code", load);
      const pagesRow = field("Choose specific pages", pages);
      syncScope(scope, loadRow, pagesRow);
      scope.addEventListener("change", () => syncScope(scope, loadRow, pagesRow));
      const apply = S.el("button", { type: "button", class: "custom-apply" }, "Apply");
      apply.addEventListener("click", () => {
        const nm = name.value.trim();
        if (!nm) { S.flash("a snippet needs a name"); return; }
        if (!code.value.trim()) { S.flash("a snippet needs code"); return; }
        const chosen = checkedPages(pages);
        if (scope.value === "all-pages" && !load.value) { S.flash("choose whether the code loads once per visit or on each page"); return; }
        if (scope.value === "specific-pages" && chosen.length === 0) { S.flash("choose at least one page"); return; }
        snip.name = nm; snip.code = code.value; snip.placement = placement.value; snip.category = category.value;
        snip.scope = scope.value;
        if (scope.value === "all-pages") { delete snip.pages; snip.load = load.value; }
        else { delete snip.load; snip.pages = chosen; }
        commitSite();
        S.record("custom: " + nm + " (" + scope.value + ")");
        S.scheduleCompose(); S.renderInspector();
      });
      form.append(
        field("Code snippet", code),
        field("Enter a name for your code", name),
        field("Place code in", placement),
        field("Code type", category),
        field("Add Code to Pages", scope),
        loadRow,
        pagesRow,
        apply,
      );
      head.addEventListener("click", () => { form.hidden = !form.hidden; });
      row.append(head, form);
      return row;
    };
    siteList().forEach((snip, i) => siteWrap.append(siteRow(snip, i)));

    // the Wix add dialog — the full field list, including the page scope
    const siteAddWrap = S.el("div", { class: "custom-add-wrap", hidden: true });
    const sName = S.el("input", { type: "text", class: "custom-name", spellcheck: "false", placeholder: "Enter a name for your code" });
    const sCode = S.el("textarea", { class: "custom-ta", spellcheck: "false", rows: "5", placeholder: "<script>...</script> or <meta ...>" });
    const sPlacement = selectOf(PLACEMENTS, "head");
    const sCategory = selectOf(CATEGORIES, "essential");
    const sScope = selectOf(SCOPES, "all-pages");
    const sLoad = emptySelectOf(LOADS, "Choose when it loads");
    const sPages = pagePicker([]);
    const sLoadRow = field("Load the code", sLoad);
    const sPagesRow = field("Choose specific pages", sPages);
    syncScope(sScope, sLoadRow, sPagesRow);
    sScope.addEventListener("change", () => syncScope(sScope, sLoadRow, sPagesRow));
    const sApply = S.el("button", { type: "button", class: "custom-apply" }, "Apply");
    const sCancel = S.el("button", { type: "button", class: "custom-cancel" }, "Cancel");
    sApply.addEventListener("click", () => {
      const nm = sName.value.trim();
      if (!nm) { S.flash("a snippet needs a name"); return; }
      if (!sCode.value.trim()) { S.flash("a snippet needs code"); return; }
      const chosen = checkedPages(sPages);
      if (sScope.value === "all-pages" && !sLoad.value) { S.flash("choose whether the code loads once per visit or on each page"); return; }
      if (sScope.value === "specific-pages" && chosen.length === 0) { S.flash("choose at least one page"); return; }
      const snip = { name: nm, code: sCode.value, placement: sPlacement.value, category: sCategory.value, scope: sScope.value };
      if (sScope.value === "all-pages") snip.load = sLoad.value;
      else snip.pages = chosen;
      siteList().push(snip);
      commitSite();
      S.record("custom: added " + nm + " (" + sScope.value + ")");
      S.scheduleCompose(); S.renderInspector();
    });
    sCancel.addEventListener("click", () => { siteAddWrap.hidden = true; });
    siteAddWrap.append(
      field("Code snippet", sCode),
      field("Enter a name for your code", sName),
      field("Place code in", sPlacement),
      field("Code type", sCategory),
      field("Add Code to Pages", sScope),
      sLoadRow,
      sPagesRow,
      sApply, sCancel,
    );
    const siteAdd = S.el("button", { type: "button", class: "custom-add" }, "+ Add Custom Code");
    siteAdd.addEventListener("click", () => { siteAddWrap.hidden = false; });
    siteWrap.append(siteAdd, siteAddWrap);
    siteWrap.append(S.el("div", { class: "code-note" },
      "\"All pages\" adds the code to every page, including pages you create later. \"Choose specific pages\" adds it only to the pages you tick. \"Only once per visit\" runs the snippet on the first page view of a visit (the browser's session); \"on each page your visitor opens\" runs it on every page. Snippets are invisible to visitors; tracking scripts (Google Analytics, Google Tag Manager, Facebook & TikTok pixels) do not work through custom code — use a marketing integration."));
    advBody.append(siteWrap);

    // ---- This page's own code (the page model) ----
    const customWrap = S.el("div", { class: "custom-code" });
    customWrap.append(S.el("div", { class: "insp-sec" }, "This page only"));
    const customList = () => (state.model.custom ??= []);
    const snippetRow = (snip, idx) => {
      const row = S.el("div", { class: "custom-row" });
      const head = S.el("div", { class: "custom-row-head" });
      head.append(
        S.el("span", { class: "custom-row-name" }, snip.name || "(unnamed)"),
        S.el("span", { class: "custom-row-meta" }, "This page \u00b7 " + labelOf(PLACEMENTS, snip.placement) + " \u00b7 " + labelOf(CATEGORIES, snip.category)),
      );
      const del = S.el("span", { class: "page-del", title: "Remove this snippet" }, "\u00d7");
      del.addEventListener("click", (e) => {
        e.stopPropagation();
        customList().splice(idx, 1);
        if (!state.model.custom.length) delete state.model.custom;
        S.record("custom: removed a snippet");
        S.renderInspector(); S.scheduleCompose();
      });
      head.append(del);
      const form = S.el("div", { class: "custom-form", hidden: true });
      const name = S.el("input", { type: "text", class: "custom-name", spellcheck: "false", placeholder: "Enter a name for your code" });
      name.value = snip.name;
      const code = S.el("textarea", { class: "custom-ta", spellcheck: "false", rows: "5", placeholder: "<script>...</script> or <meta ...>" });
      code.value = snip.code;
      const placement = selectOf(PLACEMENTS, snip.placement);
      const category = selectOf(CATEGORIES, snip.category);
      const apply = S.el("button", { type: "button", class: "custom-apply" }, "Apply");
      apply.addEventListener("click", () => {
        const nm = name.value.trim();
        if (!nm) { S.flash("a snippet needs a name"); return; }
        if (!code.value.trim()) { S.flash("a snippet needs code"); return; }
        snip.name = nm; snip.code = code.value; snip.placement = placement.value; snip.category = category.value;
        S.record("custom: " + nm + " (" + placement.value + ")");
        S.scheduleCompose(); S.renderInspector();
      });
      form.append(
        field("Code snippet", code),
        field("Enter a name for your code", name),
        field("Place code in", placement),
        field("Code type", category),
        apply,
      );
      head.addEventListener("click", () => { form.hidden = !form.hidden; });
      row.append(head, form);
      return row;
    };
    customList().forEach((snip, i) => customWrap.append(snippetRow(snip, i)));

    // the page-only add dialog — hidden until "+ Add code to this page only"
    const addWrap = S.el("div", { class: "custom-add-wrap", hidden: true });
    const aName = S.el("input", { type: "text", class: "custom-name", spellcheck: "false", placeholder: "Enter a name for your code" });
    const aCode = S.el("textarea", { class: "custom-ta", spellcheck: "false", rows: "5", placeholder: "<script>...</script> or <meta ...>" });
    const aPlacement = selectOf(PLACEMENTS, "head");
    const aCategory = selectOf(CATEGORIES, "essential");
    const aApply = S.el("button", { type: "button", class: "custom-apply" }, "Apply");
    const aCancel = S.el("button", { type: "button", class: "custom-cancel" }, "Cancel");
    aApply.addEventListener("click", () => {
      const nm = aName.value.trim();
      if (!nm) { S.flash("a snippet needs a name"); return; }
      if (!aCode.value.trim()) { S.flash("a snippet needs code"); return; }
      customList().push({ name: nm, code: aCode.value, placement: aPlacement.value, category: aCategory.value });
      S.record("custom: added " + nm + " (" + aPlacement.value + ")");
      S.scheduleCompose(); S.renderInspector();
    });
    aCancel.addEventListener("click", () => { addWrap.hidden = true; });
    addWrap.append(
      field("Code snippet", aCode),
      field("Enter a name for your code", aName),
      field("Place code in", aPlacement),
      field("Code type", aCategory),
      aApply, aCancel,
    );
    const add = S.el("button", { type: "button", class: "custom-add" }, "+ Add code to this page only");
    add.addEventListener("click", () => { addWrap.hidden = false; });
    customWrap.append(add, addWrap);
    customWrap.append(S.el("div", { class: "code-note" },
      "Saved with this page's model, not with the site. Use the list above for code that belongs to several pages or to the whole site. Add defer to third-party scripts and keep them in Body \u2013 end, as Wix's performance guide advises. The page's laws still judge what your code carries."));
    advBody.append(customWrap);
    adv.append(advBody);
    box.append(adv);
  }

  // PKG-030: one Role row — the swatch shows the role's EFFECTIVE color (the
  // override when one is set, the world's own otherwise), the click opens the
  // landed PKG-017 popover bound to the palette entry. Apply (or a role chip,
  // which binds this role to another's var) writes model.palette[role]; the
  // engine merges it after the world's vars (the PKG-030 model ground).
  function roleRow(role) {
    const row = S.el("div", { class: "role-row", "data-role": role });
    const btn = S.el("button", { class: "role-swatch", type: "button" });
    const paint = () => {
      const world = worldPalette()[role] ?? "";
      const cur = String(state.model.palette?.[role] ?? "").trim();
      const eff = cur || world;
      btn.style.background = swatchPaint(eff, worldPalette()) || "transparent";
      btn.dataset.value = eff;
      btn.title = role + " · " + eff;
    };
    paint();
    row.append(btn, S.el("span", { class: "role-name" }, role));
    btn.addEventListener("click", (e) => {
      e.stopPropagation(); // the swatch's own click must not read as "outside"
      if (openPop?.btn === btn) { closePop(); return; }
      closePop();
      colorPopover(btn, row,
        () => state.model.palette?.[role] ?? "",
        (v) => {
          (state.model.palette ??= {})[role] = v;
          paint(); S.scheduleCompose(); S.focusSelected();
        });
    });
    return row;
  }

  // PKG-022: the one label builder — text, the ⚖ law hint, and the ? affordance
  // whose tooltip SPEAKS the spec's description (PKG-024's copy, hover or focus)
  function propLabel(p) {
    const lb = S.el("label", {}, p.label);
    if (p.law) lb.append(S.el("span", { class: "law-hint" }, "⚖ " + p.law));
    if (p.description) {
      const help = S.el("button", { class: "prop-help", type: "button", "aria-label": p.label + " — what is this?" });
      help.append(S.el("span", { class: "q" }, "?"));
      help.append(S.el("span", { class: "tip", role: "tooltip" }, p.description));
      lb.append(help);
    }
    return lb;
  }

  // PKG-022: the per-value Reset (WX-014's blue-Reset-per-field law) — a field
  // whose value differs from its default carries a small ⟲ beside it; clicking
  // restores that ONE field (deep-cloned — objects/lists too) and recomposes.
  // The button hides itself the moment the value matches the default again;
  // widgets call row.__syncReset() after every edit to keep that honest live.
  const sameAsDefault = (p, live, c) => {
    const cur = live[p.name], def = c?.defaults?.[p.name];
    return JSON.stringify(cur === undefined ? null : cur) === JSON.stringify(def === undefined ? null : def);
  };
  function attachReset(row, p, live, c) {
    if (!c) return;
    const btn = S.el("button", { class: "prop-reset", type: "button", title: "Reset to default" }, "⟲");
    const sync = () => { btn.hidden = sameAsDefault(p, live, c); };
    btn.addEventListener("click", () => {
      const def = c.defaults?.[p.name];
      if (def === undefined) delete live[p.name];
      else live[p.name] = JSON.parse(JSON.stringify(def));
      S.renderInspector(); S.scheduleCompose(); S.focusSelected();
    });
    row.__syncReset = sync;
    sync();
    row.append(btn);
  }

  // PKG-017: the color widget. The 7 ROLE tokens every world palette carries
  // (page-model's WorldPalette): picking one binds the prop to var(--role),
  // so a recolor of the world flows through. Real hexes compose as literals.
  const ROLES = ["paper", "ink", "soft", "accent", "accent-soft", "line", "card"];
  // ISSUE-41: the token slug — slug.ts's law, mirrored (plain-JS bundle)
  const tokenSlug = (n) => String(n).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  // the current world's light palette, read from the composed preview's
  // :root block (page-model emits `--paper:#…;--ink:#…;…` light-first) —
  // the studio chrome has no palette of its own to sample
  function worldPalette() {
    const src = document.querySelector("#preview")?.srcdoc ?? "";
    const pal = {};
    for (const m of src.matchAll(/--(accent-soft|paper|ink|soft|accent|line|card):([^;}\n]+)/g)) {
      if (!(m[1] in pal)) pal[m[1]] = m[2].trim();
    }
    return pal;
  }
  // a value for the swatch's background: var(--role) resolves through the
  // world palette, a hex shows as-is, anything else gets no paint
  function displayColor(value, pal) {
    const v = String(value ?? "").trim();
    const role = v.match(/^var\(--([a-z-]+)\)$/)?.[1];
    if (role) return pal[role] ?? "";
    return /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(v) ? v : "";
  }
  // PKG-030: the Role editor's paint — resolves var(--role) through the
  // palette and passes hex AND rgb/rgba through (the world's accent-soft and
  // line are rgba — the role swatches must show them; displayColor's landed
  // hex-only contract stays untouched for the PKG-017 widget)
  function swatchPaint(value, pal) {
    const v = String(value ?? "").trim();
    const role = v.match(/^var\(--([a-z-]+)\)$/)?.[1];
    const c = role ? pal[role] ?? "" : v;
    return /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(c) || /^rgba?\(/i.test(c) ? c : "";
  }
  let openPop = null; // only one color popover open at a time
  const closePop = () => {
    if (!openPop) return;
    openPop.pop.remove();
    document.removeEventListener("click", openPop.onDoc);
    openPop = null;
  };
  function colorInput(p, target, row) {
    const btn = S.el("button", { class: "color-swatch", type: "button" });
    const paintBtn = () => {
      const v = String(target[p.name] ?? "");
      btn.style.background = displayColor(v, worldPalette()) || "transparent";
      btn.dataset.value = v;
      btn.title = v;
    };
    paintBtn();
    btn.addEventListener("click", (e) => {
      e.stopPropagation(); // the swatch's own click must not read as "outside"
      if (openPop?.btn === btn) { closePop(); return; }
      closePop();
      colorPopover(btn, btn.closest(".prop"),
        () => target[p.name],
        (v) => {
          target[p.name] = v;
          paintBtn(); S.scheduleCompose(); S.focusSelected(); row?.__syncReset?.();
        });
    });
    return btn;
  }

  // INSP-1: the colour popover, ONE for the citizen colour props (PKG-017),
  // the Role editor (PKG-030) AND the DESIGN group's colour rows. The 7 role
  // chips (→ var(--role)) and the site's swatches (→ var(--sw-slug)) bind as
  // vars; HEX + ALPHA accept ANY CSS colour — the engine passes bg/textColor/
  // borderColor straight through, so rgba() and linear-gradient() are real;
  // RECENTS remember literal picks; the eyedropper (Chrome's EyeDropper API)
  // samples the screen; the GRADIENT row emits linear-gradient(). onPick
  // writes the choice; the pop anchors inside `anchor`; an outside click
  // closes it, typing does not.
  const RECENTS_KEY = "nn-color-recents";
  const readRecents = () => {
    try { const a = JSON.parse(localStorage.getItem(RECENTS_KEY) || "[]"); return Array.isArray(a) ? a.slice(0, 12) : []; } catch { return []; }
  };
  const pushRecent = (v) => {
    const val = String(v ?? "").trim();
    if (!val || /^var\(/.test(val)) return; // roles travel as vars, not literals
    const list = [val, ...readRecents().filter((x) => x !== val)].slice(0, 12);
    try { localStorage.setItem(RECENTS_KEY, JSON.stringify(list)); } catch { /* private mode */ }
  };
  const normHex = (v) => {
    const m = String(v ?? "").trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (!m) return "";
    let h = m[1];
    if (h.length === 3) h = h.split("").map((c) => c + c).join("");
    return "#" + h.toLowerCase();
  };
  const hexToRgba = (hex, pct) => {
    const h = normHex(hex) || "#000000";
    const r = parseInt(h.slice(1, 3), 16), g = parseInt(h.slice(3, 5), 16), b = parseInt(h.slice(5, 7), 16);
    return "rgba(" + r + ", " + g + ", " + b + ", " + (Math.max(0, Math.min(100, pct)) / 100).toFixed(2) + ")";
  };
  function colorPopover(btn, anchor, getValue, onPick) {
    const pal = worldPalette();
    const pop = S.el("div", { class: "color-pop" });
    const grid = S.el("div", { class: "role-grid" });
    for (const role of ROLES) {
      const chip = S.el("button", { class: "role-chip", type: "button", "data-role": role });
      const dot = S.el("i");
      dot.style.background = pal[role] ?? "transparent";
      chip.append(dot, S.el("span", {}, role));
      chip.addEventListener("click", () => { onPick("var(--" + role + ")"); closePop(); });
      grid.append(chip);
    }
    // ISSUE-41: the site's own swatches bind as var(--sw-slug) — recoloring
    // the swatch recolors every property bound to it
    for (const sw of state.model.design?.swatches ?? []) {
      const slug = tokenSlug(sw.name);
      if (!slug) continue;
      const chip = S.el("button", { class: "role-chip", type: "button", "data-swatch": slug, title: sw.name + " \u00b7 " + sw.color });
      const dot = S.el("i");
      dot.style.background = sw.color;
      chip.append(dot, S.el("span", {}, sw.name));
      chip.addEventListener("click", () => { onPick("var(--sw-" + slug + ")"); closePop(); });
      grid.append(chip);
    }
    pop.append(grid);

    const cur = String(getValue() ?? "");
    const curHex = normHex(cur);
    const mA = cur.match(/rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*([\d.]+)\s*\)/);
    let alpha = mA ? Math.round(parseFloat(mA[1]) * 100) : 100;

    // HEX + ALPHA + eyedropper + Apply
    const hexRow = S.el("div", { class: "hex-row" });
    const swatch = S.el("span", { class: "cp-swatch" });
    const hex = S.el("input", { class: "hex-input", type: "text", spellcheck: "false", placeholder: "#rrggbb" });
    hex.value = curHex;
    const paintSwatch = () => { swatch.style.background = (alpha < 100 && normHex(hex.value)) ? hexToRgba(hex.value, alpha) : (hex.value || "transparent"); };
    paintSwatch();
    hex.addEventListener("input", () => { hex.classList.remove("bad"); paintSwatch(); });
    let eye = null;
    if (window.EyeDropper) {
      eye = S.el("button", { class: "cp-eye", type: "button", title: "Eyedropper — pick a colour from the screen", "aria-label": "Eyedropper" });
      eye.innerHTML = "<svg viewBox='0 0 16 16' width='15' height='15' fill='none' stroke='currentColor' stroke-width='1.4' stroke-linecap='round' stroke-linejoin='round'><path d='M11.6 2.3a1.75 1.75 0 0 1 2.5 2.5l-1.3 1.3-2.5-2.5 1.3-1.3Z'/><path d='M9.5 4.4 3.1 10.8 2.4 13.6l2.8-.7 6.4-6.4'/><path d='M8 6l2 2'/></svg>";
      eye.addEventListener("click", async () => {
        try {
          const res = await new window.EyeDropper().open();
          if (res?.sRGBHex) { hex.value = res.sRGBHex; hex.classList.remove("bad"); paintSwatch(); applyValue(); }
        } catch { /* the user cancelled the picker */ }
      });
    }
    const applyValue = () => {
      const h = hex.value.trim();
      if (!/^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(h)) { hex.classList.add("bad"); return false; }
      const v = alpha < 100 ? hexToRgba(h, alpha) : normHex(h);
      onPick(v); pushRecent(v);
      return true;
    };
    const apply = S.el("button", { class: "hex-apply", type: "button" }, "Apply");
    apply.addEventListener("click", () => { if (applyValue()) closePop(); });
    hex.addEventListener("keydown", (ev) => { if (ev.key === "Enter") { ev.preventDefault(); if (applyValue()) closePop(); } });
    hexRow.append(swatch, hex, eye, apply);
    pop.append(hexRow);

    // ALPHA — a real slider; on release it writes the rgba() through live
    const alphaRow = S.el("div", { class: "cp-alpha" });
    alphaRow.append(S.el("span", { class: "cp-lab" }, "ALPHA"));
    const arange = S.el("input", { class: "cp-alpha-range", type: "range", min: "0", max: "100", step: "1", value: String(alpha) });
    const aval = S.el("span", { class: "cp-alpha-val" }, alpha + "%");
    arange.addEventListener("input", () => { alpha = Number(arange.value); aval.textContent = alpha + "%"; paintSwatch(); });
    arange.addEventListener("change", () => { applyValue(); });
    alphaRow.append(arange, aval);
    pop.append(alphaRow);

    // GRADIENT — angle + two stops → linear-gradient() (the engine passes it through)
    const grad = S.el("div", { class: "cp-grad" });
    grad.append(S.el("span", { class: "cp-lab" }, "GRADIENT"));
    const gAngle = S.el("input", { class: "cp-deg", type: "number", min: "0", max: "360", step: "15", title: "angle in degrees" });
    gAngle.value = "135";
    const gA = S.el("input", { class: "cp-color-in", type: "text", spellcheck: "false", title: "from colour" });
    gA.value = curHex || "#ffffff";
    const gB = S.el("input", { class: "cp-color-in", type: "text", spellcheck: "false", title: "to colour" });
    gB.value = normHex(pal.accent || "") || "#1f2430";
    const gApply = S.el("button", { class: "hex-apply", type: "button" }, "Set");
    gApply.addEventListener("click", () => {
      const a = gA.value.trim() || "#ffffff", b = gB.value.trim() || "#000000";
      const v = "linear-gradient(" + (Number(gAngle.value) || 135) + "deg, " + a + ", " + b + ")";
      onPick(v); pushRecent(v); closePop();
    });
    grad.append(gAngle, gA, S.el("span", { class: "cp-dash" }, "\u2192"), gB, gApply);
    pop.append(grad);

    // RECENTS — the last literal picks, newest first
    const recents = readRecents();
    if (recents.length) {
      const rrow = S.el("div", { class: "cp-recents" });
      rrow.append(S.el("span", { class: "cp-lab" }, "RECENT"));
      for (const rv of recents) {
        const c = S.el("button", { class: "cp-recent", type: "button", title: rv, "data-value": rv });
        c.style.background = swatchPaint(rv, pal) || "transparent";
        c.addEventListener("click", () => { onPick(rv); closePop(); });
        rrow.append(c);
      }
      pop.append(rrow);
    }

    anchor.append(pop);
    const onDoc = (ev) => {
      if (!pop.contains(ev.target)) closePop();
    };
    document.addEventListener("click", onDoc);
    openPop = { pop, btn, onDoc };
    hex.focus();
    hex.select();
    return pop;
  }

  // the entry law (issue #4): a required prop (image.alt — the honesty law)
  // carries a visible "· required" marker beside its label, and an empty
  // value paints the row with the landed law-broken dressing, live
  function markRequired(row, p, live) {
    if (!p.required) return;
    const lb = row.querySelector("label");
    if (lb && !lb.querySelector(".req")) lb.append(S.el("span", { class: "req" }, "· required"));
    const ctl = row.querySelector("input, textarea");
    const sync = () => row.classList.toggle("law-broken", String(live[p.name] ?? "").trim() === "");
    if (ctl) ctl.addEventListener("input", sync);
    sync();
  }

  // ---- MEERA-5: the Kiln — the media manager shelf ----
  // A media-typed prop renders as the site-relative path input (honest direct
  // manipulation) beside a small preview chip and the "Manage media" door;
  // focusing the input opens the Kiln too. The panel reuses the PKG-017
  // popover dressing and its one-open-at-a-time discipline (openPop/closePop).
  // Minimal-honest: grid + upload + click-to-assign — nothing smarter.

  // the page's own slug (the top bar's one truth): uploads land inside that
  // site's asset tree, never anywhere else
  const studioSlug = () =>
    (S.$("#slug-input")?.value || new URLSearchParams(location.search).get("slug") || "").trim();

  function mediaInput(p, target, row) {
    const wrap = S.el("div", { class: "media-ctl" });
    const thumb = S.el("img", { class: "media-thumb", alt: "" });
    const inp = S.el("input", { type: "text", class: "media-path", spellcheck: "false", placeholder: "assets/studio/…" });
    const paint = () => {
      const v = String(target[p.name] ?? "").trim();
      // an embedded picture travels as a data URL — the input shows what it
      // means, never the base64 wall; the thumbnail beside it shows the truth
      inp.value = v.startsWith("data:image/") ? "(embedded picture, " + Math.round(v.length / 1024) + " KB — click to replace)" : v;
      const m = v.match(/^assets\/studio\/((?:[a-z0-9]+(-[a-z0-9]+)*\/)?[A-Za-z0-9.-]+)$/);
      if (v.startsWith("data:image/")) { thumb.src = v; thumb.hidden = false; }
      else if (m && studioSlug()) {
        thumb.src = "/api/studio/media?slug=" + encodeURIComponent(studioSlug()) + "&name=" + encodeURIComponent(m[1]);
        thumb.hidden = false;
      } else thumb.hidden = true;
    };
    const openKiln = () => kilnPanel(btn, wrap, p, target, row, paint);
    inp.addEventListener("input", () => { target[p.name] = inp.value; paint(); S.scheduleCompose(); S.focusSelected(); row?.__syncReset?.(); });
    inp.addEventListener("focus", openKiln); // the focused media prop IS the Kiln's door
    const btn = S.el("button", { class: "media-manage", type: "button" }, "Manage media");
    btn.addEventListener("click", (e) => {
      e.stopPropagation(); // the door's own click must not read as "outside"
      if (openPop?.btn === btn) { closePop(); return; }
      closePop();
      openKiln();
    });
    paint();
    wrap.append(thumb, inp, btn);
    return wrap;
  }

  // ISSUE-45/crop: the crop editor — the picture drawn on a canvas, the
  // crop rect dragged to move, its corner dragged to resize, the aspect
  // presets locking the shape. Apply re-encodes the crop via canvas and
  // hands the data URL back; the wire path stays exactly the upload's.
  function cropEditor(dataUrl, mime, onApply, onCancel) {
    const pop = S.el("div", { class: "crop-pop" });
    const canvas = S.el("canvas", { class: "crop-canvas" });
    const img = new Image();
    img.onload = () => {
      // the display: the image fit into 420×300, the crop rect 80% centered
      const scale = Math.min(420 / img.width, 300 / img.height, 1);
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      crop = { x: canvas.width * 0.1, y: canvas.height * 0.1, w: canvas.width * 0.8, h: canvas.height * 0.8 };
      draw();
    };
    img.src = dataUrl;
    let crop = null;
    let aspect = null; // null = free
    const draw = () => {
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "rgba(0,0,0,.45)";
      ctx.fillRect(0, 0, canvas.width, crop.y);
      ctx.fillRect(0, crop.y + crop.h, canvas.width, canvas.height - crop.y - crop.h);
      ctx.fillRect(0, crop.y, crop.x, crop.h);
      ctx.fillRect(crop.x + crop.w, crop.y, canvas.width - crop.x - crop.w, crop.h);
      ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#116dff";
      ctx.lineWidth = 2;
      ctx.strokeRect(crop.x, crop.y, crop.w, crop.h);
      // the SE handle
      ctx.fillStyle = ctx.strokeStyle;
      ctx.fillRect(crop.x + crop.w - 5, crop.y + crop.h - 5, 10, 10);
      canvas.dataset.crop = JSON.stringify({ ...crop, ready: true }); // the probe's window
    };
    let drag = null; // {mode:"move"|"size", sx, sy, orig}
    canvas.addEventListener("pointerdown", (e) => {
      if (!crop) return; // the image is still decoding
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      const nearSE = Math.abs(x - (crop.x + crop.w)) < 12 && Math.abs(y - (crop.y + crop.h)) < 12;
      drag = { mode: nearSE ? "size" : "move", sx: x, sy: y, orig: { ...crop } };
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!drag || !crop) return;
      const r = canvas.getBoundingClientRect();
      const dx = e.clientX - r.left - drag.sx, dy = e.clientY - r.top - drag.sy;
      if (drag.mode === "move") {
        crop.x = Math.max(0, Math.min(canvas.width - crop.w, drag.orig.x + dx));
        crop.y = Math.max(0, Math.min(canvas.height - crop.h, drag.orig.y + dy));
      } else {
        crop.w = Math.max(12, Math.min(canvas.width - crop.x, drag.orig.w + dx));
        if (aspect) crop.h = Math.round(crop.w / aspect); else crop.h = Math.max(12, Math.min(canvas.height - crop.y, drag.orig.h + dy));
        if (aspect) crop.w = Math.round(crop.h * aspect);
        // the rect never leaves the canvas — both dimensions clamp
        crop.w = Math.min(crop.w, canvas.width - crop.x);
        crop.h = Math.min(crop.h, canvas.height - crop.y);
        crop.x = Math.max(0, Math.min(canvas.width - crop.w, crop.x));
        crop.y = Math.max(0, Math.min(canvas.height - crop.h, crop.y));
      }
      draw();
    });
    canvas.addEventListener("pointerup", () => { drag = null; });
    const chips = S.el("div", { class: "style-seg crop-aspects" });
    for (const [lab, a] of [["FREE", null], ["1:1", 1], ["4:3", 4 / 3], ["16:9", 16 / 9]]) {
      const b = S.el("button", { type: "button", "aria-pressed": String(aspect === a) }, lab);
      b.addEventListener("click", () => {
        aspect = a;
        for (const c2 of chips.children) c2.setAttribute("aria-pressed", String(c2 === b));
        if (a && crop) {
          // the aspect re-shape clamps BOTH dimensions into the canvas — an
          // out-of-bounds source rect silently clips back to the whole image
          crop.w = Math.min(crop.w, canvas.width, Math.round(canvas.height * a));
          crop.h = Math.round(crop.w / a);
          crop.x = Math.max(0, Math.min(canvas.width - crop.w, crop.x));
          crop.y = Math.max(0, Math.min(canvas.height - crop.h, crop.y));
          draw();
        }
      });
      chips.append(b);
    }
    const actions = S.el("div", { class: "crop-actions" });
    const apply = S.el("button", { class: "crop-apply", type: "button" }, "✂ Apply crop");
    apply.addEventListener("click", () => {
      if (!crop) return;
      const out = document.createElement("canvas");
      const kx = img.width / canvas.width, ky = img.height / canvas.height;
      out.width = Math.round(crop.w * kx);
      out.height = Math.round(crop.h * ky);
      out.getContext("2d").drawImage(img, crop.x * kx, crop.y * ky, crop.w * kx, crop.h * ky, 0, 0, out.width, out.height);
      onApply(out.toDataURL(mime || "image/png"));
      pop.remove();
    });
    const cancel = S.el("button", { class: "crop-cancel", type: "button" }, "Keep as-is");
    cancel.addEventListener("click", () => { pop.remove(); onCancel(); });
    actions.append(apply, cancel);
    pop.append(S.el("div", { class: "crop-title" }, "Crop the picture"), canvas, chips, actions);
    document.body.append(pop);
  }

  function kilnPanel(btn, anchor, p, target, row, repaint) {
    const pop = S.el("div", { class: "kiln-pop" });
    const tabs = S.el("div", { class: "kiln-tabs" });
    const closeBtn = S.el("button", { class: "kiln-close", type: "button", title: "Close" }, "✕");
    closeBtn.addEventListener("click", () => closePop());
    // the two sources of a page's media: its own uploads, and the site's
    // Instagram harvest (MEERA-6) — the tabs carry both doors
    const upTab = S.el("button", { class: "kiln-tab on", type: "button" }, "Uploads");
    const igTab = S.el("button", { class: "kiln-tab", type: "button" }, "Instagram");
    const body = S.el("div", { class: "kiln-body" });
    const igBody = S.el("div", { class: "kiln-body", hidden: true });
    upTab.addEventListener("click", () => {
      upTab.classList.add("on"); igTab.classList.remove("on");
      body.hidden = false; igBody.hidden = true;
    });
    igTab.addEventListener("click", () => {
      igTab.classList.add("on"); upTab.classList.remove("on");
      body.hidden = true; igBody.hidden = false;
      void loadIg(); // the harvest reads when the author asks for it
    });
    tabs.append(upTab, igTab, closeBtn);
    pop.append(tabs, body, igBody);

    const assign = (path, alt) => {
      target[p.name] = path;
      // captions become alt text (the IG picker's law, MEERA-6): fill alt only
      // when the draft's own is still empty — the author's words win
      if (alt && p.name === "src" && !String(target.alt ?? "").trim()) {
        target.alt = alt;
        S.renderInspector();
      }
      S.scheduleCompose(); S.focusSelected();
      row?.__syncReset?.(); repaint?.();
      closePop();
    };

    const slug = studioSlug();
    // the media prop names its own kind: the Video element's src accepts
    // video/*, so this one picker serves both "Change video" and the picture
    // props. A video is never cropped. Both kinds wear the server's 25 MB
    // transport ceiling — a 400 KB picture cap would refuse every phone photo;
    // a server-less session still refuses an embed over ~900 KB below.
    const isVideo = (p.accept ?? []).some((t) => /^video\//i.test(String(t)));
    const mediaMaxKB = 25 * 1024;
    const safeMediaName = (name, fallbackExt) => {
      const ext = (name.match(/\.([A-Za-z0-9]+)$/)?.[1] ?? fallbackExt ?? "bin").toLowerCase();
      const stem = name.replace(/\.[^.]*$/, "").replace(/[^A-Za-z0-9.-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
      return (stem || (isVideo ? "video" : "picture")) + "." + ext;
    };
    const errBox = S.el("div", { class: "kiln-err", hidden: true });
    const grid = S.el("div", { class: "kiln-grid" });
    const file = S.el("input", { type: "file", accept: (p.accept ?? ["image/*"]).join(","), class: "kiln-file", hidden: true });
    const upBtn = S.el("button", { class: "kiln-upbtn", type: "button" }, isVideo ? "↑ Upload a video" : "↑ Upload a picture");
    upBtn.addEventListener("click", () => file.click());
    const uploadRow = S.el("div", { class: "kiln-upload" });
    uploadRow.append(upBtn, file);

    // ISSUE-45: the kiln reads shelves — the folder chips filter the grid,
    // the upload lands in the selected shelf, the tiles carry the folder in
    // their site-relative path (the props keep one path grammar)
    let kilnFolder = "";
    const chips = S.el("div", { class: "kiln-folders" });
    const drawChips = (folders) => {
      chips.replaceChildren();
      for (const [lab, val] of [["All", ""], ...folders.map((f) => [f, f])]) {
        const ch = S.el("button", { class: "kiln-folder" + (kilnFolder === val ? " on" : ""), type: "button" }, lab);
        ch.addEventListener("click", () => { kilnFolder = val; void load(); });
        chips.append(ch);
      }
    };
    const load = async () => {
      grid.replaceChildren();
      body.replaceChildren(errBox, uploadRow, chips, grid);
      if (!slug) {
        grid.append(S.el("div", { class: "kiln-empty" }, "Server uploads need the page's name (the slug). Upload a picture above works anyway — it embeds in the page itself."));
        return;
      }
      grid.append(S.el("div", { class: "kiln-empty" }, "Opening the kiln…"));
      let files = [], folders = [];
      // Through the client: the edge gates this route behind the admin claim, and
      // this surface used to read it bare, so the hosted Kiln was refused every time.
      try {
        const listed = await window.StudioEngine.api.media.list(slug, kilnFolder || undefined);
        files = listed.files ?? [];
        folders = listed.folders ?? [];
      } catch (e) {
        grid.replaceChildren(S.el("div", { class: "kiln-empty" }, "The kiln could not be read: " + String(e.detail ?? e.message ?? e).slice(0, 120)));
        return;
      }
      drawChips(folders);
      // the shelf's files are shown for the prop's own kind: the Video src
      // picker lists clips, a picture prop lists pictures. Mixing them would
      // let a click assign an mp4 to alt text or a png to a <source>.
      const VIDEO_FILE_RE = /\.(mp4|webm|ogv|ogg)$/i;
      const shown = files.filter((f) => (isVideo ? VIDEO_FILE_RE.test(f.name) : !VIDEO_FILE_RE.test(f.name)));
      if (!shown.length) {
        grid.replaceChildren(S.el("div", { class: "kiln-empty" },
          isVideo
            ? "No videos on this shelf yet — upload the first clip, or paste a YouTube/Vimeo/Facebook address in the inspector."
            : "Nothing in the kiln yet — upload the first picture."));
        return;
      }
      grid.replaceChildren();
      for (const f of shown) {
        const tile = S.el("button", { class: "kiln-tile", type: "button", title: f.path });
        const src = "/api/studio/media?slug=" + encodeURIComponent(slug) + "&name=" + encodeURIComponent(f.path.replace("assets/studio/", ""));
        if (VIDEO_FILE_RE.test(f.name)) {
          const vid = S.el("video", { muted: "", playsinline: "", preload: "metadata" });
          vid.src = src;
          tile.append(vid, S.el("span", { class: "kiln-name" }, f.name));
        } else {
          const img = S.el("img", { alt: f.name });
          img.src = src;
          tile.append(img, S.el("span", { class: "kiln-name" }, f.name));
        }
        tile.addEventListener("click", () => assign(f.path));
        grid.append(tile);
      }
    };
    // the upload POSTs the selected shelf with the file
    upBtn.title = kilnFolder ? "Upload into " + kilnFolder : "Upload to the site's shelf";
    file.addEventListener("change", async () => {
      const f = file.files?.[0];
      file.value = "";
      if (!f) return;
      errBox.hidden = true;
      if (f.size > mediaMaxKB * 1024) {
        errBox.textContent = isVideo
          ? "over 25 MB — use a smaller clip (or paste a YouTube/Vimeo/Facebook address instead)"
          : "over 25 MB — use a smaller image";
        errBox.hidden = false;
        return;
      }
      const dataUrl = await new Promise((res) => {
        const r = new FileReader();
        r.onload = () => res(String(r.result));
        r.readAsDataURL(f);
      });
      // ISSUE-45/crop: the crop step — the author shapes the picture before
      // it lands; "Keep as-is" rides the original bytes. A video is never
      // cropped (the canvas would need a decoder), so it ships as-is.
      const ship = (shipUrl) => {
        // The shaped picture becomes a Blob and goes through the client's raw-body
        // upload: the bytes themselves under the picture's own type, never base64.
        return (async () => {
      try {
        const blob = await (await fetch(shipUrl)).blob();
        const saved = await window.StudioEngine.api.media.upload(slug, safeMediaName(f.name, isVideo ? "mp4" : "png"), blob, kilnFolder || undefined);
        const r = { ok: true, path: saved.path };
        if (isVideo && r.path) {
          // the clip is on the site's shelf — assign it like a picked tile
          target[p.name] = r.path;
          S.record("media: uploaded " + f.name + " (" + Math.round(f.size / 1024) + " KB) to the site's shelf");
          S.scheduleCompose(); S.focusSelected?.(); row?.__syncReset?.(); repaint?.();
          closePop();
          return;
        }
        await load();
      } catch (e) {
        // no server: a small picture embeds, a camera photo never does — the
        // page would carry megabytes of base64. Say so instead of bloating it.
        if (shipUrl.length > 900_000) {
          errBox.textContent = isVideo
            ? "This video is too large to embed without the studio server — run `deno task studio`, or upload it to the site's shelf."
            : "This photo is too large to embed without the studio server — run `deno task studio`, or crop it smaller.";
          errBox.hidden = false;
          return;
        }
        target[p.name] = shipUrl; // the CROPPED bytes embed — the original never rides
        S.record("media: embedded " + f.name + " (" + Math.round(f.size / 1024) + " KB) into the page");
        S.scheduleCompose(); S.focusSelected?.(); row?.__syncReset?.(); repaint?.();
        closePop();
        const note = S.el("div", { class: "media-note" }, isVideo
          ? "No media server here — the video is embedded in the page itself (works everywhere)."
          : "No media server here — the picture is embedded in the page itself (works everywhere).");
        note.style.color = "var(--green, #2ba45e)";
        anchor.append(note);
        setTimeout(() => note.remove(), 6000);
      }
        })();
      };
      if (isVideo) void ship(dataUrl);
      else cropEditor(dataUrl, f.type || "image/png", (croppedUrl) => ship(croppedUrl), () => ship(dataUrl));
    });
    void load();

    // ---- MEERA-6: the Instagram tab — the harvest's door ----
    // GET /api/studio/ig/<slug> reads the cross-fleet index filtered to the
    // handles that actually live under aside/<slug>/instagram/. The profile
    // header carries the handle; the grid carries the entry's media — images
    // assign their site-relative path (captions become alt when the draft's
    // alt is empty), reels wear the badge and refuse: an mp4 is not a picture,
    // the Gallery band owns them.
    const igEmpty = (msg) => {
      const g = S.el("div", { class: "kiln-grid" });
      g.append(S.el("div", { class: "kiln-empty" }, msg));
      return g;
    };
    const loadIg = async () => {
      igBody.replaceChildren();
      if (!slug) {
        igBody.append(igEmpty("Name the page first (the slug) — the Instagram picker reads that site's harvest."));
        return;
      }
      igBody.append(igEmpty("Opening the harvest…"));
      let data;
      try {
        // Gated behind the admin claim like the shelf: through the client, it
        // carries the token this surface never sent.
        data = await window.StudioEngine.api.media.instagram(slug);
      } catch (e) {
        igBody.replaceChildren(igEmpty("The harvest could not be read: " + (e.detail ?? String(e.message ?? e)).slice(0, 120)));
        return;
      }
      const entries = Object.values(data?.bySlug ?? {});
      if (!entries.length) {
        igBody.replaceChildren(igEmpty("No Instagram connected to this page — the harvest holds nothing under this slug."));
        return;
      }
      igBody.replaceChildren();
      const e0 = entries[0];
      const head = S.el("div", { class: "kiln-ig-head" });
      if (e0.pic) {
        const im = S.el("img", { alt: e0.handle ?? "profile" });
        im.src = "/" + e0.pic;
        head.append(im);
      }
      const id = S.el("div", { class: "kiln-ig-id" });
      id.append(S.el("strong", {}, "@" + (e0.handle ?? "?")));
      id.append(S.el("span", {}, (e0.businessName ?? "") + (entries.length > 1 ? " · " + entries.length + " profiles" : "")));
      head.append(id);
      igBody.append(head);
      const igGrid = S.el("div", { class: "kiln-grid" });
      igBody.append(igGrid);
      const media = e0.media ?? {};
      const tiles = [];
      if (e0.pic) tiles.push({ path: e0.pic, alt: e0.businessName || e0.handle || "", kind: "image" });
      for (const path of media.images ?? []) tiles.push({ path, kind: "image" });
      for (const path of media.reels ?? []) tiles.push({ path, kind: "reel" });
      for (const t of tiles) {
        const tile = S.el("button", {
          class: "kiln-tile" + (t.kind === "reel" ? " is-reel" : ""),
          type: "button",
          title: t.kind === "reel" ? "a reel — place it in the Gallery band, not an Image" : t.path,
        });
        if (t.kind === "reel") {
          // an <img> of an mp4 is a lie that renders broken — the reel tile
          // carries its glyph and name, and refuses the click
          tile.append(S.el("span", { class: "kiln-reel-glyph" }, "▶"), S.el("span", { class: "kiln-name" }, String(t.path).split("/").pop()));
          tile.disabled = true;
        } else {
          const im = S.el("img", { alt: t.alt || String(t.path).split("/").pop() });
          im.src = "/" + t.path;
          tile.append(im, S.el("span", { class: "kiln-name" }, String(t.path).split("/").pop()));
          tile.addEventListener("click", () => assign(t.path, t.alt));
        }
        igGrid.append(tile);
      }
    };

    anchor.append(pop);
    // clicks outside the panel close it — but the media control itself (the
    // path input, the door) is home territory, not "outside"
    const onDoc = (ev) => {
      if (!pop.contains(ev.target) && !anchor.contains(ev.target)) closePop();
    };
    document.addEventListener("click", onDoc);
    openPop = { pop, btn, onDoc };
  }

  // PKG-018: the range widget — a real slider (min/max from spec.range, step
  // from spec.step) with a live value chip beside it ("<value> <unit>"). The
  // chip is itself a control (BL-007): press + horizontal travel scrubs the
  // value by step (6px of travel per step), a press that stays put is a click
  // and becomes a type-in field (Enter/blur commits, Escape cancels,
  // out-of-bounds snaps back inside).
  const DRAG_PX_PER_STEP = 6;
  const fmtNum = (v) => String(Number(Number(v).toFixed(4)));
  function clampSnap(p, v) {
    const [min, max] = p.range ?? [0, 100];
    const step = p.step || 1;
    const snapped = Math.round((v - min) / step) * step + min;
    return Math.min(max, Math.max(min, Number(snapped.toFixed(4))));
  }
  function rangeInput(p, target, row) {
    const [min, max] = p.range ?? [0, 100];
    const step = p.step || 1;
    const unit = p.unit ?? "";
    // the value the widget shows: the draft's number when one is set,
    // otherwise the bounds midpoint (the compose side renders its own
    // fallback — proof's 2.6 — until the first edit lands)
    const effective = () => {
      const n = Number(target[p.name]);
      return Number.isFinite(n) ? clampSnap(p, n) : clampSnap(p, (min + max) / 2);
    };
    const wrap = S.el("div", { class: "range-row" });
    const slider = S.el("input", { type: "range", min: String(min), max: String(max), step: String(step) });
    const chip = S.el("button", { class: "range-chip", type: "button", title: "drag to scrub · click to type" });
    const show = (v) => { chip.textContent = fmtNum(v) + (unit ? " " + unit : ""); };
    const setVal = (v) => {
      target[p.name] = v;
      show(v);
      slider.value = String(v);
      S.scheduleCompose(); S.focusSelected(); row?.__syncReset?.();
    };
    show(effective());
    slider.value = String(effective());

    // dragging the slider writes through live — the chip tracks every tick
    slider.addEventListener("input", () => setVal(clampSnap(p, Number(slider.value))));

    // one pointer story on the chip: a press that travels scrubs, a press
    // that stays is a click and opens the type-in editor
    chip.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      const startX = e.clientX;
      const startVal = effective();
      let moved = false;
      const onMove = (ev) => {
        const dx = ev.clientX - startX;
        if (!moved && Math.abs(dx) < 3) return; // dead-zone: still a click
        moved = true;
        setVal(clampSnap(p, startVal + Math.round(dx / DRAG_PX_PER_STEP) * step));
      };
      const onUp = () => {
        removeEventListener("pointermove", onMove);
        removeEventListener("pointerup", onUp);
        if (moved) return;
        const edit = S.el("input", { class: "range-edit", type: "text", inputmode: "decimal", spellcheck: "false" });
        edit.value = fmtNum(effective());
        chip.replaceWith(edit);
        edit.focus();
        edit.select();
        let done = false;
        const close = (commit) => {
          if (done) return;
          done = true;
          if (commit) {
            const n = Number(edit.value.trim());
            if (edit.value.trim() !== "" && Number.isFinite(n)) setVal(clampSnap(p, n));
          }
          edit.replaceWith(chip);
        };
        edit.addEventListener("keydown", (ev) => {
          if (ev.key === "Enter") close(true);
          else if (ev.key === "Escape") close(false);
        });
        edit.addEventListener("blur", () => close(true));
      };
      addEventListener("pointermove", onMove);
      addEventListener("pointerup", onUp);
    });

    wrap.append(slider, chip);
    return wrap;
  }

  // PKG-019: the list control — repeater rows for a list-typed prop. A spec
  // with item: PropSpec renders one row per array entry in the draft, each
  // row editing the item through the item spec's own control. navbar.links'
  // items are {label, href} objects (navbarDefinition's extract maps every
  // nav <a> to {href, label}), so the row binds the item control to the
  // shape's own text field when the spec name isn't a real field (the row
  // stays honest to the real data), plus a second input for the href when
  // the shape has one. Per-row ↑ ↓ ✕; the "+ Add" bar sits BELOW the rows
  // (P17/BL-028 grammar: list-level CRUD below, not per-row scatter).
  function listInput(p, target, row) {
    if (!Array.isArray(target[p.name])) target[p.name] = [];
    // ISSUE-46: the content binding — a bound list renders the collection's
    // records and edits WRITE THROUGH to them (the collection is the source
    // of truth; every bound section moves together)
    const secHit = S.findSection ? S.findSection(state.selectedId) : null;
    if (secHit && !secHit.sec.bind) secHit.sec.bind = {};
    const bindMap = secHit?.sec.bind ?? {};
    const boundName = bindMap[p.name];
    const boundColl = boundName ? (state.model.collections ?? []).find((x) => x.name === boundName) : null;
    const arr = boundColl ? boundColl.records : target[p.name];
    const itemSpec = p.item ?? { name: "item", tier: "recommended", type: "text", label: "Item" };
    // the field a row edits: the item spec's name when the entries carry it,
    // else the shape's own text field — navbar's item spec says "link" but
    // the real entries are {label, href}, so the row follows the data
    const primaryField = (item) => {
      const keys = Object.keys(item);
      if (keys.includes(itemSpec.name)) return itemSpec.name;
      return ["label", "title", "text", "name"].find((k) => keys.includes(k)) ?? keys[0];
    };
    // a fresh entry clones the shape of the last object entry (keys, empty
    // values); a list of strings just grows another string
    const blank = () => {
      const proto = [...arr].reverse().find((it) => it && typeof it === "object" && !Array.isArray(it));
      if (proto) {
        const o = {};
        for (const k of Object.keys(proto)) o[k] = "";
        return o;
      }
      return "";
    };
    const wrap = S.el("div", { class: "list-ctl" });
    const bindRow = S.el("div", { class: "list-row list-bind" });
    bindRow.append(S.el("span", { class: "style-label" }, "CMS"));
    const bindSel = S.el("select");
    bindSel.append(S.el("option", { value: "" }, "— not bound —"));
    for (const col of state.model.collections ?? []) {
      const o = S.el("option", { value: col.name }, col.name + " · " + col.records.length);
      if (boundName === col.name) o.setAttribute("selected", "");
      bindSel.append(o);
    }
    bindSel.addEventListener("change", () => {
      if (!secHit) return;
      if (!bindSel.value) { delete bindMap[p.name]; }
      else {
        bindMap[p.name] = bindSel.value;
        const col = (state.model.collections ?? []).find((x) => x.name === bindSel.value);
        if (col) {
          // the collection's schema follows the list's first item — the
          // fields the citizen actually renders
          const proto = [...target[p.name]].reverse().find((it) => it && typeof it === "object" && !Array.isArray(it));
          col.fields = proto ? Object.keys(proto) : (col.fields.length ? col.fields : ["value"]);
          if (!col.records.length) col.records = col.fields.map((f) => ({ [f]: "" }));
        }
      }
      if (secHit.sec.bind && !Object.keys(secHit.sec.bind).length) delete secHit.sec.bind;
      S.record("cms: " + p.name + (bindSel.value ? " bound to " + bindSel.value : " unbound"));
      S.renderInspector(); S.scheduleCompose(); S.focusSelected();
    });
    bindRow.append(bindSel);
    const rowsBox = S.el("div", { class: "list-rows" });
    wrap.append(bindRow, rowsBox);
    const renderRows = () => {
      rowsBox.replaceChildren();
      row?.__syncReset?.(); // any add/remove/reorder below re-lands here
      arr.forEach((item, i) => {
        const rowEl = S.el("div", { class: "list-row" });
        if (item && typeof item === "object" && !Array.isArray(item)) {
          const field = primaryField(item);
          const ctrl = propInput({ ...itemSpec, name: field }, item, rowEl);
          ctrl.classList.add("list-main");
          ctrl.placeholder = itemSpec.label ?? field;
          rowEl.append(ctrl);
          const hrefField = Object.keys(item).find((k) => k !== field && /href/i.test(k));
          if (hrefField) {
            // ISSUE-64: the link row — the CEO's nav UX. Typing the label
            // auto-fills the target (slugified) UNTIL the target is touched
            // by hand; a Section/Page toggle chooses #anchor vs /page, the
            // page mode offering the site's known pages.
            const slug = (s) => String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
            const hrefWrap = S.el("span", { class: "list-link" });
            const kindSel = S.el("span", { class: "link-kind" });
            const href = propInput({ ...itemSpec, name: hrefField, type: "text" }, item, rowEl);
            href.classList.add("list-href");
            const modeOf = (v) => String(v ?? "").startsWith("#") ? "section" : "page";
            let mode = modeOf(item[hrefField]);
            let auto = !item[hrefField] || item[hrefField] === "#" + slug(item[field]);
            const syncHref = () => {
              const label = item[field] ?? "";
              if (auto) {
                if (mode === "section") item[hrefField] = label.trim() ? "#" + slug(label) : "";
                else item[hrefField] = label.trim() ? "/" + (slug(label) === "home" ? "" : slug(label)) : "";
                href.value = item[hrefField] ?? "";
              }
            };
            const setMode = (m) => {
              mode = m; auto = true;
              for (const c of kindSel.children) c.setAttribute("aria-pressed", String(c.dataset.m === m));
              syncHref();
              S.scheduleCompose(); S.focusSelected();
            };
            for (const [m, lab, title] of [["section", "\u00a7 Section", "scrolls to a section on this page"], ["page", "\u2261 Page", "opens another page of this site"]]) {
              const chip = S.el("button", { class: "link-kind-chip", type: "button", "aria-pressed": String(mode === m), title: title, dataset: { m } });
              chip.textContent = lab;
              chip.addEventListener("click", (e) => { e.stopPropagation(); setMode(m); });
              kindSel.append(chip);
            }
            ctrl.addEventListener("input", syncHref);
            href.addEventListener("input", () => { auto = false; });
            const datalist = S.el("datalist");
            datalist.id = "pages-" + Math.random().toString(36).slice(2, 7);
            href.setAttribute("list", datalist.id);
            for (const pg of (window.Studio.knownPages ? window.Studio.knownPages() : [])) {
              const o = S.el("option"); o.value = "/" + (pg === "home" ? "" : pg); datalist.append(o);
            }
            hrefWrap.append(kindSel, href, datalist);
            hrefWrap.classList.add("list-linkwrap");
            rowEl.append(hrefWrap);
          }
        } else {
          // string entries: one input bound to the array slot itself
          const inp = S.el("input", { type: "text", class: "list-main" });
          inp.placeholder = itemSpec.label ?? "Item";
          inp.value = String(item ?? "");
          inp.addEventListener("input", () => { arr[i] = inp.value; S.scheduleCompose(); S.focusSelected(); row?.__syncReset?.(); });
          rowEl.append(inp);
        }
        const ops = S.el("span", { class: "list-ops" });
        const up = S.el("button", { class: "list-up", type: "button", title: "Move up" }, "↑");
        const down = S.el("button", { class: "list-down", type: "button", title: "Move down" }, "↓");
        const del = S.el("button", { class: "list-del", type: "button", title: "Remove" }, "✕");
        up.disabled = i === 0;
        down.disabled = i === arr.length - 1;
        up.addEventListener("click", () => {
          [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; renderRows(); S.scheduleCompose(); S.focusSelected();
        });
        down.addEventListener("click", () => {
          [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]]; renderRows(); S.scheduleCompose(); S.focusSelected();
        });
        del.addEventListener("click", () => { arr.splice(i, 1); renderRows(); S.scheduleCompose(); S.focusSelected(); });
        ops.append(up, down, del);
        rowEl.append(ops);
        rowsBox.append(rowEl);
      });
    };
    renderRows();
    const addBar = S.el("div", { class: "list-addbar" });
    const add = S.el("button", { class: "list-add", type: "button" }, "+ Add");
    add.addEventListener("click", () => { arr.push(blank()); renderRows(); S.scheduleCompose(); S.focusSelected(); });
    addBar.append(add);
    wrap.append(addBar);
    return wrap;
  }

  // PKG-020: the variant enum — an enum whose options ARE the citizen's
  // variants — is the same choice the Layout section describes, so it earns
  // the same treatment. Plain enums (fieldStyle, accentEdge, veil) keep their
  // dropdowns: cards only where a picture helps.
  const isVariantEnum = (p, cit) =>
    p.type === "enum" && (p.options?.length ?? 0) > 1 &&
    p.options.length === cit.variants.length &&
    p.options.every((o) => cit.variants.includes(o));

  // PKG-020: THE one card renderer for the variant choice — the Layout section
  // and the Appearance variant-enum row both come here. Miniatures ride the
  // library's thumbHtml pipeline (real composed pages, never text); a click
  // mirrors the choice into the draft's variant prop and rotates the compose
  // through S.pickVariant (every placed section of the kind + the selection).
  function variantCards(c, target, curVariant) {
    const vp = c.propSpecs.find((p) => isVariantEnum(p, c));
    const cards = S.el("div", { class: "var-cards" });
    for (const v of c.variants) {
      const on = curVariant === v;
      const card = S.el("div", { class: "var-card", "aria-pressed": String(on) });
      const thumb = S.el("div", { class: "vthumb" });
      const frame = S.el("iframe", { title: v });
      thumb.append(frame);
      (async () => {
        const html = await S.thumbHtml(c, v, state.model.theme ?? "beauty");
        frame.srcdoc = html;
        frame.addEventListener("load", () => S.fitFrame(frame, thumb), { once: true });
      })();
      card.append(thumb);
      card.append(S.el("div", { class: "vlabel" }, v.charAt(0).toUpperCase() + v.slice(1)));
      card.addEventListener("click", () => {
        if (vp && target) target[vp.name] = v; // the draft mirrors the choice
        S.pickVariant(c.kind, v); // the rotation itself: placed sections + compose
      });
      cards.append(card);
    }
    return cards;
  }

  // PKG-021: longtext — a growing textarea (min 2 rows, auto-grows to the
  // content, prose line-height). The draft carries the raw multi-line string;
  // the compose side's encode() writes the breaks verbatim into the bytes and
  // entity-encodes the specials — the esc/encode discipline, honored end to end.
  function longtextInput(p, target, row, c) {
    const ta = S.el("textarea", { class: "longtext", rows: "2", spellcheck: "false" });
    // ISSUE-28: a structured value (the feed's quotes are objects) renders as
    // JSON — never [object Object] — and the write parses back: a valid JSON
    // edit restores the structure, a plain-text edit lands as the string it
    // is. The composed page only ever reads the shape the citizen declares.
    const raw = effVal(p, target, c);
    ta.value = typeof raw === "string" ? raw : JSON.stringify(raw ?? "", null, 1);
    const grow = () => {
      ta.style.height = "auto";
      if (ta.scrollHeight > 0) ta.style.height = ta.scrollHeight + "px";
    };
    ta.addEventListener("input", () => {
      try { target[p.name] = JSON.parse(ta.value); }
      catch { target[p.name] = ta.value; }
      grow(); S.scheduleCompose(); S.focusSelected(); row?.__syncReset?.();
    });
    // the row enters the document after renderInspector appends it — the first
    // paint is when scrollHeight means something, so the initial grow waits a frame
    requestAnimationFrame(grow);
    return ta;
  }

  // the effective value: what the canvas actually renders — the draft when one
  // is set, otherwise the citizen's own default. The panel shows the truth;
  // an empty input over a defaulting canvas is a lie (the Contact Form's
  // BUTTON TEXT read "" while the page said "Say hello").
  function effVal(p, target, c) {
    const v = target[p.name];
    if (v !== undefined && v !== null) return v;
    const def = c?.defaults?.[p.name];
    return def !== undefined && def !== null ? def : "";
  }

  function propInput(p, target, row, c, curVariant) {
    if (p.type === "color") return colorInput(p, target, row);
    if (p.type === "range") return rangeInput(p, target, row);
    if (p.type === "list") return listInput(p, target, row);
    // MEERA-5: a media prop is the site-relative path input + the Kiln door
    if (p.type === "media") return mediaInput(p, target, row);
    if (p.type === "enum") {
      // PKG-020: the variant enum renders through the SAME card renderer the
      // Layout section uses — one visual language, no dropdown for the choice
      if (c && isVariantEnum(p, c)) return variantCards(c, target, curVariant);
      const sel = S.el("select");
      for (const o of p.options ?? []) {
        const oEl = S.el("option", { value: o }, o);
        if (String(effVal(p, target, c)) === o) oEl.setAttribute("selected", "");
        sel.append(oEl);
      }
      sel.addEventListener("change", () => { target[p.name] = sel.value; S.scheduleCompose(); S.focusSelected(); row?.__syncReset?.(); });
      return sel;
    }
    if (p.type === "number") {
      const inp = S.el("input", { type: "number" });
      if (p.range) { inp.min = String(p.range[0]); inp.max = String(p.range[1]); }
      inp.value = String(target[p.name] ?? (p.range ? p.range[0] : 0));
      inp.addEventListener("change", () => {
        const v = Number(inp.value);
        const broken = p.range && (v < p.range[0] || v > p.range[1]);
        row.classList.toggle("law-broken", !!broken);
        target[p.name] = v; S.scheduleCompose(); S.focusSelected(); row?.__syncReset?.();
      });
      return inp;
    }
    if (p.type === "longtext") return longtextInput(p, target, row, c);
    // PKG-021: a url-typed prop is an url input — the browser's own url
    // semantics (validation, the accent focus) on a field that carries a link
    if (p.type === "url") {
      const inp = S.el("input", { type: "url", spellcheck: "false", placeholder: "https://…" });
      inp.value = String(effVal(p, target, c));
      inp.addEventListener("input", () => { target[p.name] = inp.value; S.scheduleCompose(); S.focusSelected(); row?.__syncReset?.(); });
      return inp;
    }
    const inp = S.el("input", { type: "text" });
    inp.value = String(effVal(p, target, c));
    inp.addEventListener("input", () => { target[p.name] = inp.value; S.scheduleCompose(); S.focusSelected(); row?.__syncReset?.(); });
    return inp;
  }
})();
