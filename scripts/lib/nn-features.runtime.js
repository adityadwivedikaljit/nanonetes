/*
 * NN_FEATURES runtime — per-site feature switchboard (B6, item 20).
 * Inlined verbatim into a therapist site by scripts/inject-features.mjs,
 * ONLY when that site has ≥1 feature disabled (the block never ships on a
 * default-config site — authored markup stays byte-identical).
 *
 * Job: deep links (and stale in-page hashes) that name a removed view/section
 * are redirected to the fallback section recorded at removal time. No
 * listeners beyond hashchange; no DOM writes; no analytics.
 */
(function () {
  var cfg = window.NN_FEATURES;
  if (!cfg || !cfg.fallback) return;
  function fix() {
    var id = (location.hash || "").slice(1);
    var to = id && cfg.fallback[id];
    if (!to) return;
    try { history.replaceState(null, "", "#" + to); } catch (e) { return; }
    // The SPA routers re-route on hashchange; replaceState does not fire it.
    try { window.dispatchEvent(new HashChangeEvent("hashchange")); } catch (e) {}
  }
  window.addEventListener("hashchange", fix);
  fix();
})();
