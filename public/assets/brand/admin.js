/* Administration console behaviour (C4) — identity gate, impersonation
   console, seed bots, user roster. Identity via brand auth.js (NN_AUTH);
   API via nn-results.js bearer helper. The impersonate call goes to the
   auth host WITH credentials so the view-as session cookie lands on
   .nanonetes.com — same-site, so SameSite=Lax permits it. */

const $ = (id) => document.getElementById(id);
const AUTH_HOST = "https://auth.nanonetes.com"; // serves the same worker; cookie lands on the company domain

function say(message, tone = "ok") {
  $("admin-status").textContent = message;
  $("admin-status").dataset.tone = tone;
}

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

/* ---------- view-as state (C4) ---------- */

function enterViewAs(imp) {
  try {
    localStorage.setItem(window.NN_RESULTS.VIEWAS_KEY, JSON.stringify({ sid: imp.sid, exp: imp.expiresAt }));
  } catch (e) { console.warn("[admin] could not persist view-as flag:", e); }
  showViewAs();
}

function showViewAs() {
  // administration pauses while viewing: every admin call would otherwise
  // authenticate as the VIEWED user (cookie beats bearer server-side).
  for (const id of ["identity-section", "impersonation-section", "bots-section", "users-section"]) $(id).hidden = true;
  $("viewas-banner").hidden = false;
}

async function exitViewAs() {
  const raw = (() => { try { return localStorage.getItem(window.NN_RESULTS.VIEWAS_KEY); } catch { return null; } })();
  const sid = raw ? (JSON.parse(raw).sid || null) : null;
  window.NN_RESULTS.clearViewAsFlag();
  if (sid) {
    try {
      await window.NN_RESULTS.api(`/api/admin/impersonations/${encodeURIComponent(sid)}`, { method: "DELETE" });
    } catch (err) {
      if (err.code !== "not_found") { say("Revoke failed: " + err.message, "error"); return; }
    }
  }
  // clear the view-as cookie locally (server side is already revoked)
  document.cookie = "nn_session=; Max-Age=0; domain=.nanonetes.com; path=/";
  $("viewas-banner").hidden = true;
  say("View-as ended — you are yourself again.");
  await renderAll();
}

function fmtExpiry(unixSec) {
  const mins = Math.max(0, Math.round((unixSec * 1000 - Date.now()) / 60000));
  return mins > 60 ? Math.round(mins / 60) + " h left" : mins + " min left";
}

/* ---------- impersonation console ---------- */

async function mintImpersonation(userId) {
  // credentials:include — the response Set-Cookie (Domain=.nanonetes.com)
  // must reach the browser, so this call is NOT the plain bearer helper.
  const token = await window.NN_AUTH.user.getIdToken();
  const res = await fetch(AUTH_HOST + "/api/admin/impersonate", {
    method: "POST",
    credentials: "include",
    headers: { authorization: "Bearer " + token, "content-type": "application/json" },
    body: JSON.stringify({ userId }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error?.message || "Impersonation failed."), { code: data.error?.code });
  return data.impersonation;
}

async function renderImpersonations(api) {
  const list = $("impersonations-list");
  const empty = $("impersonations-empty");
  const { impersonations } = await api("/api/admin/impersonations");
  list.replaceChildren();
  empty.hidden = impersonations.length > 0;
  for (const imp of impersonations) {
    const row = el("li", "admin-row");
    row.append(
      el("code", "admin-ref", imp.sid.slice(0, 12) + "…"),
      el("span", "admin-tag", "user " + String(imp.uid).slice(0, 10) + "…"),
      el("span", "admin-spacer"),
      el("span", "", fmtExpiry(imp.exp)),
    );
    const actions = el("span", "admin-actions");
    const revoke = el("button", "btn ghost", "Revoke");
    revoke.type = "button";
    revoke.addEventListener("click", async () => {
      try {
        await api(`/api/admin/impersonations/${encodeURIComponent(imp.sid)}`, { method: "DELETE" });
        say("Impersonation revoked.");
        await renderImpersonations(api);
      } catch (err) {
        say("Revoke failed: " + err.message, "error");
      }
    });
    actions.append(revoke);
    row.append(actions);
    list.append(row);
  }
  $("impersonation-section").hidden = false;
}

$("impersonate-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const userId = $("impersonate-user").value.trim();
  if (!userId) return say("Enter a user id first.", "error");
  try {
    const imp = await mintImpersonation(userId);
    $("impersonate-user").value = "";
    say(`View-as session open (${fmtExpiry(imp.expiresAt)}). This browser now shows that user's data on every platform page.`);
    enterViewAs(imp);
  } catch (err) {
    say(err.message, "error");
  }
});

/* ---------- seed bots ---------- */

$("bots-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const body = { count: Number($("bots-count").value) || 10 };
  const seed = $("bots-seed").value.trim();
  if (seed) body.seed = Number(seed);
  try {
    const { seeded } = await window.NN_RESULTS.api("/api/admin/seed-bots", { method: "POST", body });
    say(`${seeded} demonstration accounts seeded (test-flagged, never billable).`);
    await renderUsers(window.NN_RESULTS.api);
  } catch (err) {
    say(err.code === "conflict" ? "Test bots already exist — wipe them first." : "Seeding failed: " + err.message, "error");
  }
});

$("bots-wipe").addEventListener("click", async () => {
  if ($("bots-wipe").dataset.armed !== "yes") {
    $("bots-wipe").dataset.armed = "yes";
    $("bots-wipe").textContent = "Confirm wipe";
    setTimeout(() => { delete $("bots-wipe").dataset.armed; $("bots-wipe").textContent = "Wipe all test data"; }, 4000);
    return;
  }
  delete $("bots-wipe").dataset.armed;
  $("bots-wipe").textContent = "Wipe all test data";
  try {
    const { wiped } = await window.NN_RESULTS.api("/api/admin/test-bots", { method: "DELETE" });
    say(`Wiped: ${wiped.users} accounts, ${wiped.results} results, ${wiped.forms} forms, ${wiped.appointments} appointments.`);
    await renderUsers(window.NN_RESULTS.api);
  } catch (err) {
    say("Wipe failed: " + err.message, "error");
  }
});

/* ---------- users ---------- */

let loadedUsers = [];
let userFilter = "";

function paintUsers(users) {
  const list = $("users-list");
  const empty = $("users-empty");
  const q = userFilter.toLowerCase();
  const visible = q ? users.filter((u) => u.email.toLowerCase().includes(q)) : users;
  list.replaceChildren();
  empty.hidden = visible.length > 0;
  for (const u of visible) {
    const row = el("li", "admin-row");
    row.append(el("span", "", u.email));
    if (u.isAdmin) { const t = el("span", "admin-tag", "admin"); t.dataset.kind = "admin"; row.append(t); }
    if (u.isTest) { const t = el("span", "admin-tag", "test"); t.dataset.kind = "test"; row.append(t); }
    const spacer = el("span", "admin-spacer");
    row.append(spacer);
    const viewBtn = el("button", "btn ghost", "View as");
    viewBtn.type = "button";
    viewBtn.addEventListener("click", () => {
      $("impersonate-user").value = u.id;
      $("impersonation-section").scrollIntoView({ behavior: "smooth", block: "start" });
      say('Press "View as user" to open the session for ' + u.email + ".");
    });
    row.append(viewBtn);
    list.append(row);
  }
}

async function renderUsers(api) {
  const { users } = await api("/api/admin/users?limit=50");
  loadedUsers = users;
  paintUsers(loadedUsers);
}

/* ---------- access gate ---------- */

function closed(message) {
  $("signin-prompt").hidden = message !== "signed-out";
  $("not-admin").hidden = message !== "forbidden";
  for (const id of ["identity-section", "impersonation-section", "bots-section", "users-section"]) $(id).hidden = true;
}

async function renderAll() {
  await renderImpersonations(window.NN_RESULTS.api);
  await renderUsers(window.NN_RESULTS.api);
  $("impersonation-section").hidden = false;
  $("bots-section").hidden = false;
}

$("users-search").addEventListener("input", () => {
  userFilter = $("users-search").value.trim();
  paintUsers(loadedUsers);
});

$("signin-open").addEventListener("click", () => window.NN_AUTH.open());

$("viewas-exit").addEventListener("click", () => exitViewAs());

window.NN_AUTH.onAuth(async (user) => {
  if (!user) { closed("signed-out"); return; }
  if (!window.NN_AUTH.isAdmin()) { closed("forbidden"); return; }
  $("signin-prompt").hidden = true;
  $("not-admin").hidden = true;
  $("admin-identity").textContent = user.email + " — administrator claim verified server-side on every call.";
  $("identity-section").hidden = false;
  if (window.NN_RESULTS.viewAsActive()) { showViewAs(); return; }
  try {
    await renderImpersonations(window.NN_RESULTS.api);
    await renderUsers(window.NN_RESULTS.api);
    $("impersonation-section").hidden = false;
    $("bots-section").hidden = false;
  } catch (err) {
    say("Could not load the console: " + err.message, "error");
  }
});
