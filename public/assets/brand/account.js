let lastResults = [];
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
  lastResults = results;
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

/* ---------- identity (CEO A4): avatar, inline-edit fields, settings, stats ---------- */

const profileState = { displayName: "", age: null, gender: null, birthdate: null, role: "patient", timezone: "Asia/Kolkata", user: null };

/** Deterministic robot avatar from the uid: same user, same robot, forever.
    No storage, no upload — derived identity, generated in-page. */
function robotAvatar(seedStr) {
  let h = 2166136261;
  for (const ch of seedStr) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  const bits = (n) => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return (h >>> 0) % n; };
  const hue = bits(360), hue2 = (hue + 40 + bits(80)) % 360;
  const c1 = `hsl(${hue} 55% 55%)`, c2 = `hsl(${hue2} 60% 42%)`;
  const antenna = [
    `<path d="M32 6v6" stroke="${c1}" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="5" r="3" fill="${c1}"/>`,
    `<path d="M26 8l4 5M38 8l-4 5" stroke="${c1}" stroke-width="3" stroke-linecap="round"/>`,
  ][bits(2)];
  const eyes = [
    '<circle cx="24" cy="30" r="4" fill="#101014"/><circle cx="40" cy="30" r="4" fill="#101014"/>',
    '<rect x="19" y="27" width="10" height="6" rx="3" fill="#101014"/><rect x="35" y="27" width="10" height="6" rx="3" fill="#101014"/>',
    '<path d="M20 30l8-3v6z M44 30l-8-3v6z" fill="#101014"/>',
  ][bits(3)];
  const mouth = [
    '<rect x="24" y="41" width="16" height="3" rx="1.5" fill="#101014"/>',
    '<path d="M25 41q7 6 14 0" stroke="#101014" stroke-width="3" fill="none" stroke-linecap="round"/>',
    '<rect x="27" y="40" width="10" height="5" rx="2.5" fill="none" stroke="#101014" stroke-width="2.5"/>',
  ][bits(3)];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-hidden="true">` +
    `<rect width="64" height="64" rx="16" fill="${c2}"/>` +
    `<rect x="12" y="16" width="40" height="34" rx="10" fill="${c1}"/>` +
    `<rect x="18" y="22" width="28" height="22" rx="7" fill="#F5F5F1"/>` +
    antenna + eyes + mouth + `</svg>`;
}

function fmtMemberSince(unixSec) {
  if (!unixSec) return "";
  try { return "member since " + new Date(unixSec * 1000).toLocaleDateString(undefined, { month: "short", year: "numeric" }); }
  catch (e) { return ""; }
}

function fieldLabel(v, placeholder) {
  return (v === null || v === undefined || v === "") ? placeholder : String(v);
}

function renderIdentity() {
  const av = $("identity-avatar");
  if (av && profileState.user) av.innerHTML = robotAvatar(profileState.user.uid || profileState.user.email || "anon");
  const nameEl = $("identity-name");
  if (nameEl) nameEl.textContent = fieldLabel(profileState.displayName, "Add your name");
  const em = $("identity-email");
  if (em) em.textContent = (profileState.user && profileState.user.email) || "";
  const meta = $("identity-meta");
  if (meta) meta.textContent = fmtMemberSince(profileState.user && profileState.user.createdAt);
  const vals = { displayName: profileState.displayName, age: profileState.age, gender: profileState.gender, birthdate: profileState.birthdate };
  document.querySelectorAll("#identity-fields .field-value").forEach((btn) => {
    const k = btn.dataset.edit;
    const v = vals[k];
    if (v === null || v === undefined || v === "") {
      btn.textContent = "add " + (k === "displayName" ? "name" : k);
      btn.classList.add("field-empty");
    } else {
      btn.textContent = k === "birthdate" ? String(v) : String(v);
      btn.classList.remove("field-empty");
    }
  });
  // settings form mirrors state
  const set = (id, v) => { const el = $(id); if (el) el.value = v === null || v === undefined ? "" : String(v); };
  set("set-name", profileState.displayName);
  set("set-age", profileState.age);
  set("set-birthdate", profileState.birthdate);
  const g = $("set-gender"), go = $("set-gender-other");
  if (g) {
    const known = g && [...g.options].some((o) => o.value === profileState.gender || o.textContent === profileState.gender);
    if (profileState.gender && !known) { g.value = "__other"; if (go) { go.hidden = false; go.value = profileState.gender; } }
    else { g.value = profileState.gender || ""; if (go) go.hidden = true; }
  }
}

async function saveProfile(patch, statusEl) {
  const api = window.NN_RESULTS.api;
  const body = { displayName: profileState.displayName, role: profileState.role, timezone: profileState.timezone,
    age: patch.age !== undefined ? patch.age : profileState.age,
    gender: patch.gender !== undefined ? patch.gender : profileState.gender,
    birthdate: patch.birthdate !== undefined ? patch.birthdate : profileState.birthdate };
  if (patch.displayName !== undefined) body.displayName = patch.displayName;
  const { profile } = await api("/api/profile", { method: "PUT", body });
  Object.assign(profileState, profile);
  renderIdentity();
  if (statusEl) statusEl.textContent = "Saved ✓";
  return profile;
}

function wireInlineEdit() {
  document.querySelectorAll("#identity-fields .field-value").forEach((btn) => {
    btn.addEventListener("click", () => {
      const k = btn.dataset.edit;
      const cell = btn.parentElement;
      if (cell.querySelector(".field-input")) return;
      const input = document.createElement("input");
      input.className = "field-input";
      input.type = k === "age" ? "number" : k === "birthdate" ? "date" : "text";
      if (k === "age") { input.min = "13"; input.max = "120"; }
      if (k === "displayName") input.maxLength = 80;
      input.value = profileState[k] === null || profileState[k] === undefined ? "" : String(profileState[k]);
      const note = document.createElement("span");
      note.className = "field-saving";
      note.textContent = "enter to save · esc to cancel";
      btn.replaceWith(input);
      cell.appendChild(note);
      input.focus();
      let done = false;
      const finish = (saved) => { if (done) return; done = true; input.remove(); note.remove(); cell.appendChild(btn); renderIdentity(); };
      input.addEventListener("keydown", async (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          const v = input.value.trim();
          const patch = {};
          patch[k] = k === "age" ? (v === "" ? null : Number(v)) : (v === "" ? null : v);
          note.textContent = "saving…";
          try { await saveProfile(patch, null); } catch (err) { note.textContent = "save failed: " + err.message; setTimeout(() => finish(true), 1600); return; }
          finish(true);
        } else if (e.key === "Escape") { finish(true); }
      });
      input.addEventListener("blur", () => setTimeout(() => finish(true), 150));
    });
  });
}

function wireSettingsForm() {
  const form = $("settings-form");
  if (!form) return;
  const g = $("set-gender"), go = $("set-gender-other");
  if (g) g.addEventListener("change", () => { if (go) go.hidden = g.value !== "__other"; });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = $("settings-status");
    const gender = g ? (g.value === "__other" ? ((go && go.value.trim()) || null) : (g.value === "" ? null : g.value)) : null;
    const patch = {
      displayName: ($("set-name") && $("set-name").value.trim()) || profileState.displayName,
      age: $("set-age") && $("set-age").value === "" ? null : Number($("set-age").value),
      gender,
      birthdate: $("set-birthdate") && $("set-birthdate").value === "" ? null : $("set-birthdate").value,
    };
    if (!patch.displayName) { if (status) status.textContent = "Name cannot be empty."; return; }
    if (status) status.textContent = "Saving…";
    try { await saveProfile(patch, status); }
    catch (err) { if (status) status.textContent = "Save failed: " + err.message; }
  });
}

function renderStats(results) {
  const strip = $("stats-strip");
  if (!strip) return;
  const list = Array.isArray(results) ? results : [];
  const instruments = new Set(list.map((r) => r.instrument));
  const last = list[0];
  strip.replaceChildren();
  const add = (v, label) => {
    const wrap = document.createElement("div"); wrap.className = "stat";
    const dd = document.createElement("dd"); dd.textContent = v;
    const dt = document.createElement("dt"); dt.textContent = label;
    wrap.append(dd, dt); strip.appendChild(wrap);
  };
  add(list.length, "kept results");
  add(instruments.size, "instruments used");
  const when = last ? (last.created_at ?? last.createdAt) : null;
  add(when ? fmtDate(when) : "—", "last activity");
  $("stats-section").hidden = false;
}

async function loadIdentity() {
  const api = window.NN_RESULTS.api;
  const user = window.NN_AUTH.user;
  profileState.user = { uid: user.uid, email: user.email, createdAt: null };
  let profile = null, userMeta = null;
  try {
    const r = await api("/api/profile");
    profile = r.profile; userMeta = r.user;
  } catch (e) { /* first-time profile may not exist yet — fall through with defaults */ }
  if (userMeta) { profileState.user.createdAt = userMeta.createdAt; profileState.user.email = userMeta.email || user.email; }
  const googleName = user.displayName || (user.email ? user.email.split("@")[0] : "Member");
  profileState.displayName = (profile && profile.displayName) || googleName;
  profileState.role = (profile && profile.role) || "patient";
  profileState.timezone = (profile && profile.timezone) || "Asia/Kolkata";
  profileState.age = profile ? profile.age : null;
  profileState.gender = profile ? profile.gender : null;
  profileState.birthdate = profile ? profile.birthdate : null;
  // First visit: persist the Google-prefilled name so the profile exists.
  if (!profile) { try { await saveProfile({ displayName: profileState.displayName }, null); } catch (e) { /* non-fatal */ } }
  renderIdentity();
  $("identity-section").hidden = false;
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
  if (!user) {
    showSignedOut();
    $("identity-section").hidden = true;
    $("stats-section").hidden = true;
    $("settings-section").hidden = true;
    const qcrm = $("quicknav-crm");
    if (qcrm) qcrm.hidden = true; // CRM quicknav is admin-only, incl. on sign-out
    return;
  }
  $("signin-prompt").hidden = true;
  const qcrm = $("quicknav-crm");
  if (qcrm) qcrm.hidden = !((window.NN_AUTH) && window.NN_AUTH.isAdmin());
  try {
    await loadIdentity();
    wireInlineEdit();
    wireSettingsForm();
    $("settings-section").hidden = false;
  } catch (err) {
    say("Could not load your profile: " + err.message, "error");
  }
  try {
    await renderResults(window.NN_RESULTS.api);
    renderStats((typeof lastResults !== "undefined" && lastResults) || []);
    await renderShares(window.NN_RESULTS.api);
  } catch (err) {
    say("Could not load your data: " + err.message, "error");
  }
});
