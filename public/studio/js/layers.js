// studio/js/layers.js — the slot tree: five groups as drop zones, per-section
// reorder/remove, and the sidebar auto-upgrade. Includes the canvas drop wire.
(() => {
  const S = window.Studio;
  const { state } = S;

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
    for (const id of ["header", "sidebar-left", "main", "sidebar-right", "footer"]) {
      const sections = state.model.slots[id] ?? [];
      const g = S.el("div", { class: "layer-group" });
      S.wireDrop(g, id);
      g.append(S.el("div", { class: "slot-name" }, id + " (" + sections.length + ")"));
      if (sections.length === 0) g.append(S.el("div", { class: "layer-empty" }, "empty — drop citizens here"));
      sections.forEach((sec, i) => {
        const row = S.el("div", { class: "layer-row" });
        row.append(S.el("span", { class: "name" }, sec.kind));
        const up = S.el("button", {}, "↑");
        up.addEventListener("click", () => { if (i > 0) { sections.splice(i - 1, 0, sections.splice(i, 1)[0] ?? {}); S.renderLayers(); S.scheduleCompose(); } });
        const down = S.el("button", {}, "↓");
        down.addEventListener("click", () => { if (i < sections.length - 1) { sections.splice(i + 1, 0, sections.splice(i, 1)[0] ?? {}); S.renderLayers(); S.scheduleCompose(); } });
        const x = S.el("button", {}, "✕");
        x.addEventListener("click", () => { sections.splice(i, 1); S.renderLayers(); S.scheduleCompose(); });
        row.append(up, down, x);
        g.append(row);
      });
      host.append(g);
    }
  };
})();
