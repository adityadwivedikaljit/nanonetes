// studio/js/state.js — the shared state, the API client, the DOM helpers,
// and the working-draft seeder (S round 2: one file per responsibility;
// cross-file calls go through the Studio namespace).
//
// PKG-013: working drafts re-key from per-KIND to per-INSTANCE. Every placed
// section carries a stable client-side id ("hero-3" — kind-based counter,
// max-scanned so add/remove cycles never collide), the working map keys by
// that id, and the selection carries it — two heroes can now hold two
// different headlines.
window.Studio = window.Studio || {};
(() => {
  const S = window.Studio;
  S.$ = (s) => document.querySelector(s);
  S.state = {
    citizens: [], templates: [], selectedKind: null, selectedId: null, selectedVariant: null,
    working: {},
    model: { title: "Untitled", theme: "beauty", layout: "single", slots: { main: [] } },
    wizard: { theme: "beauty", domain: null, features: [], fork: null, done: false },
  };
  window.__studioState = S.state;

  S.api = {
    citizens: () => fetch("/api/citizens").then((r) => r.json()),
    templates: () => fetch("/api/templates").then((r) => r.json()),
    compose: (model) => fetch("/api/compose", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(model) }).then((r) => r.json()),
  };

  S.el = (tag, attrs = {}, text = "") => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    n.textContent = text;
    return n;
  };

  // the kind-scoped prototype scratch: a library pick with nothing placed yet
  // drafts here, and the section's first compose adopts it (compose.js)
  S.protoKey = (kind) => "@proto:" + kind;

  S.nextInstanceId = (kind) => {
    let max = 0;
    for (const sections of Object.values(S.state.model.slots)) {
      for (const sec of sections ?? []) {
        const n = typeof sec?.id === "string" && sec.id.startsWith(kind + "-")
          ? Number(sec.id.slice(kind.length + 1))
          : NaN;
        if (n > max) max = n;
      }
    }
    return kind + "-" + (max + 1);
  };

  S.ensureSectionIds = () => {
    for (const sections of Object.values(S.state.model.slots)) {
      for (const sec of sections ?? []) if (sec && !sec.id) sec.id = S.nextInstanceId(sec.kind);
    }
  };

  S.seedWorking = () => {
    S.ensureSectionIds();
    S.state.working = {};
    for (const sec of S.state.model.slots.main ?? []) {
      if (sec?.id) S.state.working[sec.id] = JSON.parse(JSON.stringify(sec.props));
    }
  };
})();
