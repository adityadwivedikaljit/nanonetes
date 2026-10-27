// studio/js/save.js — save/load: the composed bytes walk the plane route;
// the server refuses foreign pages and illegal slugs by name.
(() => {
  const S = window.Studio;
  const { state } = S;

  S.flash = (msg) => { S.$("#saved-state").textContent = msg; };

  S.saveSlug = async () => {
    const slug = (S.$("#slug-input")?.value ?? new URLSearchParams(location.search).get("slug") ?? "").trim();
    if (!slug) { S.flash("type a slug first"); return; }
    await S.runCompose();
    const html = S.$("#preview").srcdoc || "";
    const r = await fetch("/api/save", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ slug, html }) }).then((x) => x.json());
    S.flash(r.ok ? "saved aside/" + slug + "/index.html — committed" : "save refused: " + (r.error ?? ""));
    S.$("#saved-state").textContent = r.ok ? "saved · " + new Date().toLocaleTimeString() : "";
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
