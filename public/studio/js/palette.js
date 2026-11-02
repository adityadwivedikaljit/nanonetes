// studio/js/palette.js — ISSUE-30: the ⌘K command palette. One centered
// modal, type-to-filter, Enter runs the highlighted verb, arrows move, Escape
// closes. THE LAW: every verb CALLS an existing function (addToSlot, undo,
// redo, saveSlug, renderWelcomeGallery, renderWizardModal, the tab toggles) —
// the palette re-implements nothing, so it can never drift from the surfaces.
(() => {
  const S = window.Studio;
  const { state } = S;

  let host = null, input = null, list = null;
  let items = [], active = 0;

  const verbs = () => {
    const v = [];
    for (const c of state.citizens ?? []) {
      v.push({ label: "Add " + c.name + " to the page", run: () => S.addToSlot("main", c.kind) });
    }
    v.push(
      { label: "Show the Add shelf", run: () => document.querySelector("#tab-add-btn")?.click() },
      { label: "Show the Layers panel", run: () => document.querySelector("#tab-layers-btn")?.click() },
      { label: "Undo (⌘Z)", run: () => S.undo() },
      { label: "Redo (⇧⌘Z)", run: () => S.redo() },
      { label: "Save site (⌘S)", run: () => void S.saveSlug() },
      { label: "Your sites", run: () => S.renderWelcomeGallery() },
      { label: "Start the wizard", run: () => S.renderWizardModal() },
    );
    return v;
  };

  const render = (q) => {
    const query = (q ?? "").toLowerCase();
    items = verbs().filter((x) => x.label.toLowerCase().includes(query));
    active = 0;
    list.replaceChildren();
    items.forEach((x, i) => {
      const b = S.el("button", { class: "cmdk-item", type: "button", role: "option", "aria-selected": String(i === active) }, x.label);
      b.addEventListener("click", () => { close(); x.run(); });
      list.append(b);
    });
  };

  const setActive = (i) => {
    const rows = [...list.querySelectorAll(".cmdk-item")];
    if (!rows.length) return;
    active = ((i % rows.length) + rows.length) % rows.length;
    rows.forEach((r, j) => r.setAttribute("aria-selected", String(j === active)));
    rows[active]?.scrollIntoView({ block: "nearest" });
  };

  const close = () => {
    host?.remove();
    host = null;
    document.removeEventListener("keydown", onKey, true);
  };

  const onKey = (e) => {
    if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "ArrowDown") { e.preventDefault(); setActive(active + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive(active - 1); }
    else if (e.key === "Enter") {
      e.preventDefault();
      const x = items[active];
      if (x) { close(); x.run(); }
    }
  };

  S.toggleCmdk = () => {
    if (host) { close(); return; }
    host = S.el("div", { class: "cmdk", role: "dialog", "aria-label": "Command palette" });
    const box = S.el("div", { class: "cmdk-box" });
    input = S.el("input", { class: "cmdk-input", placeholder: "Type a command…", "aria-label": "Type a command" });
    list = S.el("div", { class: "cmdk-list", role: "listbox" });
    input.addEventListener("input", () => render(input.value));
    box.append(input, list);
    host.append(box);
    document.body.append(host);
    host.addEventListener("mousedown", (e) => { if (e.target === host) close(); });
    document.addEventListener("keydown", onKey, true);
    render("");
    input.focus();
  };
})();
