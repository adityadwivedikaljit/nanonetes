/* Nanonetes results sync (C2) — the only client code that talks to the API.
 *
 * Battery pages: completing an instrument fires engine.js's "nn-result"
 * event; when the visitor is signed in we POST it to the API so it lands on
 * their profile timeline. Account/workspace pages reuse the same helpers.
 *
 * Auth transport: a fresh Firebase ID token per request (Authorization:
 * Bearer), EXCEPT while an admin support-impersonation is active — then the
 * view-as session cookie (Domain=.nanonetes.com, same-site) is the identity
 * and the bearer is suppressed, so every page shows exactly what the viewed
 * user sees. Errors never vanish silently: console warnings plus an
 * "nn-result:sync-failed" event.
 */
/* eslint-env browser */

(function initResultsSync() {
  const API = (window.NN_API_BASE || "").replace(/\/$/, "");
  const AUTH = "https://auth.nanonetes.com"; // same-site host: the view-as session cookie flows here
  const VIEWAS_KEY = "nn-viewas";

  /** true while an admin support-impersonation is active in this browser */
  function viewAsActive() {
    try {
      const raw = localStorage.getItem(VIEWAS_KEY);
      return !!raw && JSON.parse(raw).exp * 1000 > Date.now();
    } catch {
      return false;
    }
  }
  function endViewAsFlag() {
    try { localStorage.removeItem(VIEWAS_KEY); } catch (e) {}
  }

  async function idToken() {
    const auth = window.NN_AUTH;
    const user = auth && auth.user;
    if (!user) return null;
    return user.getIdToken();
  }

  /** Call the API with the current identity. Returns parsed JSON or throws Error with .code.
   *  While an admin view-as is active the session cookie is the transport:
   *  no bearer is sent, so the server resolves to the VIEWED user. */
  async function nnApi(path, { method = "GET", body } = {}) {
    if (!API) throw Object.assign(new Error("API base not configured."), { code: "config" });
    const viewingAs = viewAsActive();
    const token = viewingAs ? null : await idToken();
    if (!token && !viewingAs) throw Object.assign(new Error("Sign in first."), { code: "unauthenticated" });
    // While viewing as, the cookie only travels same-site — route through the auth host.
    const base = viewingAs ? AUTH : API;
    const res = await fetch(base + path, {
      method,
      credentials: "include", // carries the view-as session cookie when present
      headers: {
        ...(token ? { authorization: "Bearer " + token } : {}),
        ...(body !== undefined ? { "content-type": "application/json" } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error((data.error && data.error.message) || "Request failed."), { code: data.error && data.error.code });
    return data;
  }

  /** Raw Response variant — for downloads (CSV) where JSON parsing is wrong. */
  async function nnApiRaw(path) {
    if (!API) throw Object.assign(new Error("API base not configured."), { code: "config" });
    const viewingAs = viewAsActive();
    const token = viewingAs ? null : await idToken();
    if (!token && !viewingAs) throw Object.assign(new Error("Sign in first."), { code: "unauthenticated" });
    const base = viewingAs ? AUTH : API;
    return fetch(base + path, {
      credentials: "include",
      headers: token ? { authorization: "Bearer " + token } : {},
    });
  }

  /* ---- battery auto-sync ---- */
  const seen = new Set();
  const syncNote = (text) => {
    const out = document.getElementById("result-sync");
    if (out) out.textContent = text;
  };
  window.addEventListener("nn-result", (e) => {
    const { instrument, record } = e.detail || {};
    if (!instrument || !record) return;
    const key = instrument + "@" + record.at;
    if (seen.has(key)) return; // one POST per stored run, even if the event refires
    seen.add(key);
    const user = window.NN_AUTH && window.NN_AUTH.user;
    if (!user) return; // anonymous: local-only, by design
    syncNote("Saving to your profile…");
    nnApi("/api/results", { method: "POST", body: { instrument, payload: record } })
      .then(() => {
        syncNote("Saved to your profile.");
        window.dispatchEvent(new CustomEvent("nn-result:synced", { detail: { instrument } }));
      })
      .catch((err) => {
        syncNote("Couldn't save to your profile just now — it stays in this browser.");
        console.warn("[nn-results] sync failed for " + instrument + ":", err.message);
        window.dispatchEvent(new CustomEvent("nn-result:sync-failed", { detail: { instrument, code: err.code } }));
      });
  });

  window.NN_RESULTS = {
    api: nnApi,
    apiRaw: nnApiRaw,
    viewAsActive,
    clearViewAsFlag: endViewAsFlag,
    VIEWAS_KEY,
  };
})();
