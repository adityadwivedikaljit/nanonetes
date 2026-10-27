// studio/js/state.js — the shared state, the API client, the DOM helpers,
// and the working-draft seeder (S round 2: one file per responsibility;
// cross-file calls go through the Studio namespace).
window.Studio = window.Studio || {};
(() => {
  const S = window.Studio;
  S.$ = (s) => document.querySelector(s);
  S.state = {
    citizens: [], templates: [], selectedKind: null, selectedVariant: null,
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

  S.seedWorking = () => {
    S.state.working = {};
    for (const sec of S.state.model.slots.main ?? []) S.state.working[sec.kind] = JSON.parse(JSON.stringify(sec.props));
  };
})();
