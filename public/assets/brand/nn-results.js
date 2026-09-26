/* Nanonetes results sync (C2) — the only client code that talks to the API.
 *
 * Battery pages: completing an instrument fires engine.js's "nn-result"
 * event; when the visitor is signed in we POST it to /api/results so it
 * lands on their profile timeline. Anonymous runs stay local-only.
 * Account page: imports the same helpers for timeline / share / revoke.
 *
 * Auth transport: a fresh Firebase ID token per request (Authorization:
 * Bearer). The .nanonetes.com session cookie cannot reach the workers.dev
 * API origin from the browser — different site under SameSite — so the
 * bearer IS the session for client calls. Errors never vanish silently:
 * they surface as console warnings and an "nn-result:sync-failed" event.
 */
/* eslint-env browser */

(function initResultsSync() {
  const API = (window.NN_API_BASE || "").replace(/\/$/, "");

  async function idToken() {
    const auth = window.NN_AUTH;
    const user = auth && auth.user;
    if (!user) return null;
    return user.getIdToken();
  }

  /** Call the API with the current identity. Returns parsed JSON or throws Error with .code. */
  async function nnApi(path, { method = "GET", body } = {}) {
    if (!API) throw Object.assign(new Error("API base not configured."), { code: "config" });
    const token = await idToken();
    if (!token) throw Object.assign(new Error("Sign in first."), { code: "unauthenticated" });
    const res = await fetch(API + path, {
      method,
      headers: {
        authorization: "Bearer " + token,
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
    const token = await idToken();
    if (!token) throw Object.assign(new Error("Sign in first."), { code: "unauthenticated" });
    return fetch(API + path, { headers: { authorization: "Bearer " + token } });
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

  window.NN_RESULTS = { api: nnApi, apiRaw: nnApiRaw };
})();
