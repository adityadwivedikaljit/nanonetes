// studio/js/save.js — save/load: the MODEL walks the plane route and the
// server composes the bytes (the preview's wiring script never crosses);
// the server refuses malformed models and illegal slugs by name.
(() => {
  const S = window.Studio;
  const { state } = S;

  S.flash = (msg) => { S.$("#saved-state").textContent = msg; };

  // ---- PKG-031: the dirty state — lastSavedModel vs the composed model ----
  //
  // The compare point is the compose funnel: runCompose merges the drafts into
  // slots[*].props and rewrites state.model, so one JSON equality per compose
  // catches structural edits AND prop edits. The first compose ever seeds the
  // baseline (the same "first entry is the base" rhythm as the journal), a
  // successful real save re-baselines, and a draft save never does — a draft
  // is not a save.
  let lastSavedModel = null;
  const markSaved = () => {
    lastSavedModel = JSON.stringify(state.model);
    state.dirty = false;
    S.$("#dirty-state").classList.add("hidden");
    const a = S.$("#autosaved-state");
    if (a) a.textContent = "Autosaved";
  };
  S.isDirty = () => !!state.dirty;
  S.dirtyCheck = () => {
    const cur = JSON.stringify(state.model);
    if (lastSavedModel === null) { lastSavedModel = cur; state.dirty = false; return false; }
    state.dirty = cur !== lastSavedModel;
    S.$("#dirty-state").classList.toggle("hidden", !state.dirty);
    return state.dirty;
  };

  // ---- PKG-032: the draft autosave — a 2s-debounced shadow save ----
  //
  // Armed from the same compose funnel (bursts keep pushing the timer). The
  // draft key is "draft-" + the slug, NEVER the real slug — an autosave can
  // never overwrite a published site. The save slug law is mirrored client-
  // side so a doomed post (no slug, or an illegal one) is skipped silently —
  // the real Save button is where refusals surface. Stateful only in time:
  // nothing here touches the model.
  const DRAFT_LAW = /^[a-z0-9]+(-[a-z0-9]+)*(~[a-z0-9]+(-[a-z0-9]+)*)?$/; // slug.ts, mirrored
  let draftTimer = 0;
  S.scheduleDraftSave = () => {
    clearTimeout(draftTimer);
    if (!S.isDirty()) return;
    draftTimer = setTimeout(() => { void S.saveDraft(); }, 2000);
  };
  S.saveDraft = async () => {
    if (!S.isDirty()) return;
    const slug = (S.$("#slug-input")?.value || new URLSearchParams(location.search).get("slug") || "").trim();
    const key = "draft-" + slug;
    if (!DRAFT_LAW.test(key)) return;
    let r;
    try {
      const dr = await fetch("/api/save", { method: "POST", headers: await authHeaders(), body: JSON.stringify({ slug: key, model: state.model }) });
      if (!dr.ok) return; // edge mode: no persistence backend — the draft lives in this tab only
      r = await dr.json();
    } catch {
      S.flash("draft save failed — offline?");
      return;
    }
    if (r.ok) {
      S.flash("draft saved " + new Date().toTimeString().slice(0, 5));
      // Wix Studio's grammar: the autosave is a permanent top-bar word
      const a = S.$("#autosaved-state");
      if (a) a.textContent = "Autosaved " + new Date().toTimeString().slice(0, 5);
    }
    else S.flash("draft save refused: " + (r.error ?? ""));
  };

  // the auth header: the edge save gate verifies the owner's Firebase token —
  // an anonymous save is refused by name, not silently
  const authHeaders = async () => {
    const headers = { "content-type": "application/json" };
    try {
      const tok = await window.NN_AUTH?.user?.getIdToken?.();
      if (tok) headers.authorization = "Bearer " + tok;
    } catch { /* signed out: the save posts bare and the gate answers honestly */ }
    return headers;
  };

  S.saveSlug = async () => {
    const slug = (S.$("#slug-input")?.value || new URLSearchParams(location.search).get("slug") || "").trim();
    if (!slug) { S.flash("type a slug first"); return; }
    await S.runCompose();
    const sr = await fetch("/api/save", { method: "POST", headers: await authHeaders(), body: JSON.stringify({ slug, model: window.__studioState.model }) });
    if (sr.status === 401) {
      const e = await sr.json().catch(() => ({}));
      S.flash(e.error ?? "log in as the site's owner to save");
      return { ok: false, error: e.error ?? "unauthorized" };
    }
    if (!sr.ok) return { ok: false, error: "save unavailable on this deployment (no persistence backend)" };
    const r = await sr.json();
    if (r.ok) {
      const badge = S.$("#laws-status");
      if (r.lawReport) {
        const lr = r.lawReport;
        badge.textContent = lr.ok ? "laws · clean · " + lr.checks : "laws · " + lr.violationsCount + " violations";
        badge.classList.toggle("bad", !lr.ok);
        S.flash(lr.ok ? "saved · laws clean·" + lr.checks : "saved · " + lr.violationsCount + " violations");
      } else {
        // the edge runs no law battery — the badge says where the save lives
        badge.textContent = "saved · edge";
        badge.classList.remove("bad");
        S.flash("saved · edge (the laws judge on the full deployment)");
      }
      markSaved(); // PKG-031: the real save is the re-baseline — dirty clears here and only here
      S.updateDomainStrip?.(slug); // G9: the site's live URL, only after a real save
    } else {
      S.flash("save refused: " + (r.error ?? ""));
    }
  };

  // G9 author-facing half: the domain strip — the site's live subdomain,
  // inline above the canvas, shown ONLY when the site actually saved (a
  // retyped slug hides it until the next save — an unsaved URL is a lie)
  S.updateDomainStrip = (slugArg) => {
    const strip = S.$("#domain-strip");
    if (!strip) return;
    const slug = String(slugArg ?? S.$("#slug-input")?.value ?? "").trim();
    const site = slug.split("~")[0] || "";
    if (!site) { strip.classList.add("hidden"); return; }
    const url = "https://" + site + ".nanonetes.com";
    const a = S.$("#ds-url");
    a.textContent = url;
    a.href = url;
    strip.classList.remove("hidden");
  };
  S.$("#slug-input")?.addEventListener("input", () => S.updateDomainStrip(""));
  S.$("#ds-copy")?.addEventListener("click", async () => {
    const url = S.$("#ds-url")?.textContent ?? "";
    if (!url) return;
    try { await navigator.clipboard.writeText(url); S.flash("link copied — " + url); }
    catch { S.flash(url); } // private mode: the URL itself is the message
  });

  S.loadSlug = async (slug) => {
    const lr = await fetch("/api/site/" + encodeURIComponent(slug));
    if (!lr.ok) return { ok: false, error: "site load unavailable on this deployment (no persistence backend)" };
    const r = await lr.json();
    const sb = S.$("#laws-status");
    if (!r.ok || !r.model) { sb.textContent = r.reason ?? "load failed"; sb.classList.add("bad"); return; }
    state.model = r.model;
    S.seedWorking();
    S.$("#model-name").textContent = state.model.title || slug;
    S.updateDomainStrip?.(slug); // G9: a loaded site lives at its subdomain
    await S.runCompose();
    S.renderLayers();
    sb.textContent = "loaded " + slug;
  };
})();
