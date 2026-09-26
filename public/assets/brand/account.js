/* Account page behaviour (C2) — timeline, share links, revoke.
   Identity comes from brand auth.js (window.NN_AUTH.onAuth); API calls go
   through nn-results.js's bearer-first helper (window.NN_RESULTS.api).
   Every failure path speaks: the #account-status output line. */
/* eslint-env browser */

const $ = (id) => document.getElementById(id);
const status = $("account-status");

function say(message, tone = "ok") {
  status.textContent = message;
  status.dataset.tone = tone;
}

function fmtDate(unixSec) {
  return new Date(unixSec * 1000).toLocaleString();
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    /* clipboard API denied (http / permission): fall back to selection */
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.append(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

/* ---------- results timeline ---------- */

async function renderResults(api) {
  const list = $("results-list");
  const empty = $("results-empty");
  const { results } = await api("/api/results?limit=100");
  list.replaceChildren();
  empty.hidden = results.length > 0;
  for (const r of results) {
    const li = document.createElement("li");
    li.className = "results-row";
    const name = document.createElement("span");
    name.className = "results-instrument";
    name.textContent = r.instrument;
    const when = document.createElement("span");
    when.className = "results-when";
    when.textContent = fmtDate(r.created_at);
    const shareBtn = document.createElement("button");
    shareBtn.type = "button";
    shareBtn.className = "btn ghost results-share-btn";
    shareBtn.textContent = "Share";
    shareBtn.addEventListener("click", () => shareResult(api, r));
    li.append(name, when, shareBtn);
    list.append(li);
  }
  $("results-section").hidden = false;
}

async function shareResult(api, result) {
  try {
    const { share } = await api(`/api/results/${encodeURIComponent(result.id)}/share`, {
      method: "POST",
      body: {},
    });
    await copyText(share.url);
    say("Share link copied — anyone with it can view this result until you revoke it.");
    await renderShares(api);
  } catch (err) {
    say("Could not create the share link: " + err.message, "error");
  }
}

/* ---------- share links ---------- */

function shareState(s) {
  if (s.revokedAt) return "revoked";
  if (s.expiresAt && s.expiresAt <= Math.floor(Date.now() / 1000)) return "expired";
  return "active";
}

async function renderShares(api) {
  const list = $("shares-list");
  const empty = $("shares-empty");
  const { shares } = await api("/api/shares");
  list.replaceChildren();
  empty.hidden = shares.length > 0;
  for (const s of shares) {
    const li = document.createElement("li");
    li.className = "share-row";

    const head = document.createElement("div");
    head.className = "share-head";
    const instrument = document.createElement("span");
    instrument.className = "share-instrument";
    instrument.textContent = s.instrument || "result";
    const state = document.createElement("span");
    state.className = "share-state";
    state.dataset.state = shareState(s);
    state.textContent = shareState(s);
    head.append(instrument, state);

    const url = document.createElement("code");
    url.className = "share-url";
    url.textContent = s.url;

    const actions = document.createElement("div");
    actions.className = "share-actions";
    if (shareState(s) === "active") {
      const copy = document.createElement("button");
      copy.type = "button";
      copy.className = "btn ghost";
      copy.textContent = "Copy link";
      copy.addEventListener("click", async () => {
        const ok = await copyText(s.url);
        say(ok ? "Link copied." : "Copy failed — select the link text manually.", ok ? "ok" : "error");
      });
      const revoke = document.createElement("button");
      revoke.type = "button";
      revoke.className = "btn ghost";
      revoke.textContent = "Revoke";
      revoke.addEventListener("click", async () => {
        try {
          await api(`/api/shares/${encodeURIComponent(s.id)}`, { method: "DELETE" });
          say("Share revoked — the link is dead everywhere, immediately.");
          await renderShares(api);
        } catch (err) {
          say("Revoke failed: " + err.message, "error");
        }
      });
      actions.append(copy, revoke);
    }
    const created = document.createElement("span");
    created.className = "share-url";
    created.textContent = "created " + fmtDate(s.createdAt) + (s.expiresAt ? " · expires " + fmtDate(s.expiresAt) : " · no expiry");

    li.append(head, url, actions, created);
    list.append(li);
  }
  $("shares-section").hidden = false;
}

/* ---------- auth state ---------- */

function showSignedOut() {
  $("signin-prompt").hidden = false;
  $("results-section").hidden = true;
  $("shares-section").hidden = true;
  status.textContent = "";
}

$("signin-open").addEventListener("click", () => window.NN_AUTH.open());

window.NN_AUTH.onAuth(async (user) => {
  if (!user) { showSignedOut(); return; }
  $("signin-prompt").hidden = true;
  try {
    await renderResults(window.NN_RESULTS.api);
    await renderShares(window.NN_RESULTS.api);
  } catch (err) {
    say("Could not load your data: " + err.message, "error");
  }
});
