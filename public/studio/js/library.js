// studio/js/library.js — the visual grid: live thumbnails (real composed
// pages, never text), category tabs, variant cards, drag sources.
(() => {
  const S = window.Studio;
  const { state } = S;

  S.thumbHtml = async (c, variant, theme) => {
    const r = await S.api.compose({
      title: c.name, theme, layout: "single",
      slots: { main: [{ kind: c.kind, variant, props: c.defaults }] },
    });
    return (r.html ?? "").replace('<html lang="en"', '<html lang="en" data-theme="light"');
  };

  // the category travels WITH the citizen (manifest) — the tabs derive
  // (O of SOLID round 2): a new citizen files itself, no UI edit.
  const tabsFor = () => ["All", ...[...new Set(state.citizens.map((c) => c.category ?? "Sections"))]];
  let libCat = "All";

  S.fitFrame = (frame, wrap) => {
    const w = wrap.clientWidth || 104;
    frame.style.transform = "scale(" + (w / 480) + ")";
  };

  function renderCatTabs() {
    const host = S.$("#cat-tabs");
    if (!host) return;
    host.replaceChildren();
    for (const c of tabsFor()) {
      const b = S.el("button", { "aria-pressed": String(libCat === c) }, c);
      b.addEventListener("click", () => { libCat = c; renderCatTabs(); renderLibrary(); });
      host.append(b);
    }
  }

  function makeThumb(citizen, variant, small) {
    const wrap = S.el("div", { class: small ? "vthumb" : "thumb" });
    const frame = S.el("iframe", { title: citizen.name + " " + variant });
    wrap.append(frame);
    (async () => {
      const html = await S.thumbHtml(citizen, variant, state.model.theme ?? "beauty");
      frame.srcdoc = html;
      frame.addEventListener("load", () => S.fitFrame(frame, wrap), { once: true });
    })();
    return wrap;
  }

  // PKG-013: the draft binds to the first placed INSTANCE of the kind —
  // or, with nothing placed, the kind's prototype scratch (compose.js
  // adopts it when the citizen is finally placed)
  S.bindKindSelection = (kind) => {
    const c = state.citizens.find((x) => x.kind === kind);
    const placed = (state.model.slots.main ?? []).find((s) => s.kind === kind);
    if (placed?.id) {
      state.selectedId = placed.id;
      if (!state.working[placed.id]) state.working[placed.id] = JSON.parse(JSON.stringify(placed.props));
    } else {
      state.selectedId = null;
      const pk = S.protoKey(kind);
      if (!state.working[pk] && c) state.working[pk] = JSON.parse(JSON.stringify(c.defaults));
    }
  };

  S.pickVariant = (kind, variant) => {
    state.selectedKind = kind;
    state.selectedVariant = variant;
    for (const sec of state.model.slots.main ?? []) if (sec.kind === kind) sec.variant = variant;
    for (const sec of state.model.slots.header ?? []) if (sec.kind === kind) sec.variant = variant;
    S.bindKindSelection(kind);
    S.renderInspector();
    S.scheduleCompose();
    renderLibrary();
  };

  function renderLibrary() {
    const host = S.$("#lib-host");
    host.replaceChildren();
    renderCatTabs();
    const q = (S.$("#lib-search")?.value ?? "").toLowerCase();
    const groups = {};
    for (const c of state.citizens) {
      if (q && !c.kind.includes(q) && !c.name.toLowerCase().includes(q)) continue;
      const cat = c.category ?? "Sections";
      if (libCat !== "All" && cat !== libCat) continue;
      (groups[cat] ??= []).push(c);
    }
    for (const cat of tabsFor().slice(1)) {
      const list = groups[cat];
      if (!list) continue;
      host.append(S.el("div", { class: "lib-cat" }, cat));
      for (const c of list) {
        const n = S.el("div", { class: "lib-item" + (state.selectedKind === c.kind ? " selected" : "") });
        n.draggable = true;
        const cap = S.el("div", { class: "cap" });
        cap.append(S.el("span", { class: "kind" }, c.name));
        n.append(cap);
        if (c.variants.length <= 1) {
          const big = makeThumb(c, c.variants[0] ?? "", false);
          n.insertBefore(big, cap);
        } else {
          const vars = S.el("div", { class: "vars" });
          for (const v of c.variants) {
            const on = state.selectedKind === c.kind && state.selectedVariant === v;
            const card = S.el("div", { class: "vcard", "aria-pressed": String(on) });
            card.append(makeThumb(c, v, true));
            card.append(S.el("div", { class: "vlabel" }, v));
            card.addEventListener("click", (e) => { e.stopPropagation(); S.pickVariant(c.kind, v); });
            vars.append(card);
          }
          n.append(vars);
        }
        n.addEventListener("click", () => { S.selectCitizen(c); renderLibrary(); });
        n.addEventListener("dragstart", (e) => {
          if (e.dataTransfer) {
            e.dataTransfer.setData("text/nn-citizen", c.kind);
            e.dataTransfer.effectAllowed = "copy";
          }
        });
        host.append(n);
      }
    }
  }

  S.selectCitizen = (c) => {
    state.selectedKind = c.kind;
    state.selectedVariant = c.variants[0] ?? "";
    S.bindKindSelection(c.kind);
    S.renderInspector();
    S.scheduleCompose();
  };

  S.renderLibrary = renderLibrary;
})();
