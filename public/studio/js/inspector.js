// studio/js/inspector.js — the tiered Dublin inspector: Layout variant cards,
// Content/Appearance groups, Advanced + ⚠ Berserk disclosures, live law rows.
(() => {
  const S = window.Studio;
  const { state } = S;

  S.renderInspector = () => {
    const box = S.$("#inspector");
    const kind = state.selectedKind;
    const c = state.citizens.find((x) => x.kind === kind);
    if (!c) { box.replaceChildren(S.el("p", { class: "none" }, "Click a section in the page, or pick one from the library.")); return; }
    // PKG-013: the inspector binds to the selected INSTANCE — the drafts key
    // by instance id. A selection whose instance is gone (or a library pick
    // with nothing placed) falls back to the kind's prototype scratch.
    const placed = state.selectedId
      ? (state.model.slots.main ?? []).find((s) => s.id === state.selectedId)
      : null;
    const key = placed ? state.selectedId : S.protoKey(kind);
    if (!state.working[key]) {
      state.working[key] = JSON.parse(JSON.stringify(placed?.props ?? c.defaults));
    }
    const live = state.working[key];
    box.replaceChildren();
    box.append(S.el("div", { class: "sel-name" }, c.name));
    box.append(S.el("div", { class: "sel-kind" }, c.kind + (placed ? " · #" + key : "")));

    if (c.variants.length > 1) {
      box.append(S.el("div", { class: "insp-sec" }, "Layout"));
      const cards = S.el("div", { class: "var-cards" });
      for (const v of c.variants) {
        const on = state.selectedVariant === v;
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
        card.addEventListener("click", () => S.pickVariant(c.kind, v));
        cards.append(card);
      }
      box.append(cards);
    }

    const byTier = { recommended: [], advanced: [], berserk: [] };
    for (const p of c.propSpecs) (byTier[p.tier] ??= []).push(p);
    const isContent = (p) => p.type === "text" || p.type === "longtext";
    const content = byTier.recommended.filter(isContent);
    const appearance = byTier.recommended.filter((p) => !isContent(p));

    const section = (title, props) => {
      if (!props.length) return;
      box.append(S.el("div", { class: "insp-sec" }, title));
      for (const p of props) {
        const row = S.el("div", { class: "prop tier-" + p.tier });
        const lb = S.el("label", {}, p.label);
        if (p.law) lb.append(S.el("span", { class: "law-hint" }, "⚖ " + p.law));
        row.append(lb);
        row.append(propInput(p, live, row));
        box.append(row);
      }
    };
    section("Content", content);
    section("Appearance", appearance);

    const tierBox = (tier, label) => {
      if (byTier[tier].length === 0) return;
      const d = S.el("details", { class: "tierbox", "data-broken": "false" });
      d.append(S.el("summary", {}, label));
      const body = S.el("div", { class: "tier-body" });
      for (const p of byTier[tier]) {
        const row = S.el("div", { class: "prop tier-" + p.tier });
        const lb = S.el("label", {}, p.label);
        if (p.law) lb.append(S.el("span", { class: "law-hint" }, "⚖ " + p.law));
        row.append(lb);
        row.append(propInput(p, live, row));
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
      S.renderInspector(); S.scheduleCompose();
    });
    box.append(revert);
  };

  function propInput(p, target, row) {
    if (p.type === "enum") {
      const sel = S.el("select");
      for (const o of p.options ?? []) {
        const oEl = S.el("option", { value: o }, o);
        if (String(target[p.name] ?? "") === o) oEl.setAttribute("selected", "");
        sel.append(oEl);
      }
      sel.addEventListener("change", () => { target[p.name] = sel.value; S.scheduleCompose(); });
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
        target[p.name] = v; S.scheduleCompose();
      });
      return inp;
    }
    const inp = S.el("input", { type: "text" });
    inp.value = String(target[p.name] ?? "");
    inp.addEventListener("input", () => { target[p.name] = inp.value; S.scheduleCompose(); });
    return inp;
  }
})();
