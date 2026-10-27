// studio/js/save.js — save/load: the MODEL walks the plane route and the
// server composes the bytes (the preview's wiring script never crosses);
// the server refuses malformed models and illegal slugs by name.
(() => {
  const S = window.Studio;
  const { state } = S;

  S.flash = (msg) => { S.$("#saved-state").textContent = msg; };

  S.saveSlug = async () => {
    const slug = (S.$("#slug-input")?.value ?? new URLSearchParams(location.search).get("slug") ?? "").trim();
    if (!slug) { S.flash("type a slug first"); return; }
    await S.runCompose();
    const r = await fetch("/api/save", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ slug, model: window.__studioState.model }) }).then((x) => x.json());
    if (r.ok) {
      const lr = r.lawReport ?? { ok: false, checks: 0, violationsCount: 0 };
      const badge = S.$("#laws-status");
      badge.textContent = lr.ok ? "laws · clean · " + lr.checks : "laws · " + lr.violationsCount + " violations";
      badge.classList.toggle("bad", !lr.ok);
      S.flash(lr.ok ? "saved · laws clean·" + lr.checks : "saved · " + lr.violationsCount + " violations");
    } else {
      S.flash("save refused: " + (r.error ?? ""));
    }
  };

  S.loadSlug = async (slug) => {
    const r = await fetch("/api/site/" + encodeURIComponent(slug)).then((x) => x.json());
    const sb = S.$("#laws-status");
    if (!r.ok || !r.model) { sb.textContent = r.reason ?? "load failed"; sb.classList.add("bad"); return; }
    state.model = r.model;
    S.seedWorking();
    S.$("#model-name").textContent = state.model.title || slug;
    await S.runCompose();
    S.renderLayers();
    sb.textContent = "loaded " + slug;
  };
})();
