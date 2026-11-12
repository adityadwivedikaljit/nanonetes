// studio/js/assets.js — G5 completion: the asset library rides the edge.
// The saved-section snapshots live in KV per site (admin-gated both ends —
// the assets are the author's design work, the visitors never see them);
// the localStorage fallback keeps the edge-only sessions honest. Same
// grammar as comments.js: the remote read wins when the wire answers,
// the local store holds when it doesn't.
(() => {
  const S = window.Studio;
  if (!S) return;

  const siteKey = () =>
    (S.$("#slug-input")?.value || new URLSearchParams(location.search).get("slug") || "site").split("~")[0] || "site";

  const lsKey = (site) => "nn-assets-" + site;
  const readLocal = (site) => {
    try { return JSON.parse(localStorage.getItem(lsKey(site)) ?? "[]"); } catch { return []; }
  };
  const writeLocal = (site, libs) => {
    try { localStorage.setItem(lsKey(site), JSON.stringify(libs)); } catch { /* private mode */ }
  };

  // the remote cache: per site (the panel switches sites), remote wins
  // when it carries entries — an empty remote never erases local work
  const remoteCache = {};
  // the loop guard: the library panel re-renders per keystroke — fetch at
  // most once per 15s per site, and only re-render when the adoption
  // actually changed the cache
  const lastFetch = {};

  // the store the panels render: the remote list for this site when the
  // wire answered with entries, the local list otherwise
  S.assetLibs = (site) => {
    const r = remoteCache[site ?? siteKey()];
    return r && r.length ? r : readLocal(site ?? siteKey());
  };

  // the in-session truth: a write the author just made must win over a stale
  // remote cache while the POST is still in flight (the media shelf edits
  // ride this — a Done that shows the old title until reload would be a lie)
  S.setAssetLibs = (site, libs) => {
    remoteCache[site] = libs;
    writeLocal(site, libs);
  };

  // the pull: fetch the KV list (the author's token when logged in);
  // entries adopt into the cache AND localStorage (the offline sessions
  // see the same library); the caller re-renders only when something moved
  S.syncAssets = async (rerender) => {
    const site = siteKey();
    if (Date.now() - (lastFetch[site] ?? 0) < 15000) return;
    lastFetch[site] = Date.now();
    let changed = false;
    try {
      const tok = await window.NN_AUTH?.user?.getIdToken?.();
      const headers = tok ? { authorization: "Bearer " + tok } : {};
      const res = await fetch("/api/assets/" + encodeURIComponent(site), { headers }).then((x) => x.json());
      if (res.ok && Array.isArray(res.libraries) && res.libraries.length) {
        changed = JSON.stringify(res.libraries) !== JSON.stringify(remoteCache[site]);
        remoteCache[site] = res.libraries;
        writeLocal(site, res.libraries);
      }
    } catch { /* edge mode: the local store is the truth */ }
    if (changed && rerender) rerender();
  };

  // the push: local write always, the KV behind the token when it answers.
  // The promise resolves whatever the wire did — the caller records honestly.
  S.persistAssets = async (site, libs) => {
    writeLocal(site, libs);
    // the session's truth is the write — a stale remote list must not shadow
    // the author's fresh Done/upload while the POST is in flight
    remoteCache[site] = libs;
    try {
      const tok = await window.NN_AUTH?.user?.getIdToken?.();
      const headers = { "content-type": "application/json", ...(tok ? { authorization: "Bearer " + tok } : {}) };
      const res = await fetch("/api/assets/" + encodeURIComponent(site), {
        method: "POST", headers, body: JSON.stringify({ libraries: libs }),
      }).then((x) => x.json());
      if (res.ok) remoteCache[site] = libs;
      return res.ok === true;
    } catch { return false; }
  };
})();
