/* Nanonetes CRM (CEO E4/A6) — the lead ocean, admin-only.
   Auth: Firebase ID token (bearer) with the admin claim; the API re-checks it
   server-side. Data: GET /api/admin/crm/leads. Rendering is paged (200 rows)
   so a 350-row ocean stays instant; search + filters run on the full set. */
/* eslint-env browser */

const API = (window.NN_API_BASE || "") + "/api/admin/crm/leads";
const PAGE = 200;

const PRIORITY_LABEL = { highest: "Highest", high: "High", medium: "Medium", low: "Low" };

let ALL = [];
let state = { q: "", priority: "", state: "", shown: PAGE, sortKey: "", sortDir: 1 };

const $ = (id) => document.getElementById(id);

function say(msg) {
  const gate = $("crm-gate");
  const note = $("crm-gate-note");
  if (note) note.textContent = msg;
  if (gate) gate.hidden = false;
}

function digitsOf(s) { return (s || "").replace(/[^0-9]/g, ""); }

/** wa.me wants country code; Indian 10-digit numbers get 91. */
function waLink(phone) {
  const d = digitsOf(phone);
  if (!d) return null;
  const full = d.length === 10 ? "91" + d : d;
  return "https://wa.me/" + full;
}

function telLink(phone) {
  const d = digitsOf(phone);
  if (!d) return null;
  return "tel:+" + (d.length === 10 ? "91" + d : d);
}

function external(u) {
  if (!u) return null;
  let s = String(u).trim();
  if (!s) return null;
  if (!/^https?:\/\//i.test(s)) {
    if (/^@|instagram\.com/i.test(s)) return "https://instagram.com/" + s.replace(/^@/, "").replace(/^.*instagram\.com\//i, "");
    return "https://" + s.replace(/^\/+/, "");
  }
  return s;
}

function cell(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function renderStats(summary) {
  const strip = $("crm-stats");
  strip.replaceChildren();
  const add = (v, label) => {
    const wrap = cell("div", "stat");
    wrap.append(cell("dd", "", String(v)), cell("dt", "", label));
    strip.appendChild(wrap);
  };
  add(summary.total, "leads");
  add(summary.byPriority.highest || 0, "highest (built)");
  add(summary.byPriority.high || 0, "high");
  add(summary.byPriority.medium || 0, "warm medium");
  add(summary.byState["website built"] || 0, "platform sites live");
}

function fillStateFilter(summary) {
  const sel = $("crm-state");
  Object.keys(summary.byState).sort().forEach((s) => {
    const o = document.createElement("option");
    o.value = s; o.textContent = s + " (" + summary.byState[s] + ")";
    sel.appendChild(o);
  });
}

function matches(l) {
  if (state.priority && l.priority !== state.priority) return false;
  if (state.state && l.state !== state.state) return false;
  if (state.q) {
    const hay = [l.name, l.profession, l.city, l.phone, l.source, l.remarks, (l.socials || []).join(" ")]
      .join(" ").toLowerCase();
    if (!hay.includes(state.q.toLowerCase())) return false;
  }
  return true;
}

const PRIORITIES = ["highest", "high", "medium", "low"];
async function saveLead(l, patch) {
  const r = await fetch(AUTH + "/api/admin/crm/leads/" + encodeURIComponent(l.id), {
    method: "PUT",
    credentials: "include",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(patch),
  });
  if (!r.ok) throw new Error("save failed (" + r.status + ")");
  Object.assign(l, patch);
}

function priorityCell(l) {
  const td = cell("td", "crm-pri crm-pri-" + l.priority);
  const sel = document.createElement("select");
  sel.className = "crm-edit";
  for (const p of PRIORITIES) {
    const o = document.createElement("option");
    o.value = p; o.textContent = PRIORITY_LABEL[p];
    if (p === l.priority) o.selected = true;
    sel.appendChild(o);
  }
  sel.addEventListener("change", async () => {
    sel.disabled = true;
    try { await saveLead(l, { priority: sel.value }); td.className = "crm-pri crm-pri-" + sel.value; }
    catch (e) { sel.value = l.priority; alert("Save failed: " + e.message); }
    sel.disabled = false;
  });
  td.appendChild(sel);
  return td;
}

function textCell(l, key, cls) {
  const td = cell("td", cls);
  const span = cell("span", "crm-editable", l[key] || "—");
  if (!l[key]) span.classList.add("field-empty");
  span.title = "click to edit";
  span.addEventListener("click", () => {
    if (td.querySelector("input")) return;
    const input = document.createElement("input");
    input.className = "crm-edit-input";
    input.value = l[key] || "";
    span.replaceWith(input);
    input.focus();
    const commit = async () => {
      const v = input.value.trim();
      if (v === (l[key] || "")) { input.replaceWith(span); return; }
      input.disabled = true;
      try { await saveLead(l, { [key]: v }); span.textContent = v || "—"; span.classList.toggle("field-empty", !v); }
      catch (e) { alert("Save failed: " + e.message); }
      input.replaceWith(span);
    };
    input.addEventListener("keydown", (ev) => { if (ev.key === "Enter") commit(); if (ev.key === "Escape") input.replaceWith(span); });
    input.addEventListener("blur", () => { if (document.body.contains(input)) commit(); });
  });
  td.appendChild(span);
  return td;
}

function renderTable() {
  const body = $("crm-body");
  body.replaceChildren();
  let rows = ALL.filter(matches);
  if (state.sortKey) {
    const rank = { highest: 0, high: 1, medium: 2, low: 3 };
    rows = rows.slice().sort((a, b) => {
      const av = a[state.sortKey] || "", bv = b[state.sortKey] || "";
      const c = state.sortKey === "priority" ? (rank[av] ?? 9) - (rank[bv] ?? 9) : String(av).localeCompare(String(bv));
      return c * state.sortDir;
    });
  }
  const slice = rows.slice(0, state.shown);
  const frag = document.createDocumentFragment();

  for (const l of slice) {
    const tr = document.createElement("tr");
    tr.dataset.id = l.id;
    tr.dataset.priority = l.priority;

    const priTd = priorityCell(l);
    const nameTd = cell("td", "crm-name");
    if (l.siteUrl) {
      const a = cell("a", "", l.name);
      a.href = l.siteUrl; a.target = "_blank"; a.rel = "noopener";
      nameTd.appendChild(a);
    } else nameTd.textContent = l.name;
    nameTd.insertBefore(priTd, nameTd.firstChild);
    tr.appendChild(nameTd);

    tr.appendChild(cell("td", "crm-prof", l.profession || "—"));
    tr.appendChild(cell("td", "crm-city", l.city || "—"));
    tr.appendChild(textCell(l, "state", "crm-state crm-editable"));

    const contactTd = cell("td", "crm-contact");
    if (l.phone) {
      const wa = waLink(l.phone);
      const a = cell("a", "crm-wa", l.phone);
      a.href = wa || telLink(l.phone); a.target = "_blank"; a.rel = "noopener";
      contactTd.appendChild(a);
    } else contactTd.textContent = "—";
    tr.appendChild(contactTd);

    const linksTd = cell("td", "crm-links");
    const socials = (l.socials || []).filter(Boolean).map(external).filter(Boolean);
    if (socials.length) {
      socials.slice(0, 4).forEach((u, i) => {
        const a = cell("a", "crm-link", (l.website && u === external(l.website) ? "site" : "link" + (i + 1)));
        a.href = u; a.target = "_blank"; a.rel = "noopener";
        linksTd.appendChild(a);
      });
    } else linksTd.textContent = "—";
    tr.appendChild(linksTd);

    tr.appendChild(cell("td", "crm-source", l.source || "—"));
    tr.appendChild(textCell(l, "remarks", "crm-remarks"));

    frag.appendChild(tr);
  }
  body.appendChild(frag);

  const count = $("crm-count");
  if (count) count.textContent = slice.length + " of " + rows.length + " shown" + (rows.length !== ALL.length ? " (" + ALL.length + " total)" : "");
  const more = $("crm-more");
  if (more) {
    if (rows.length > slice.length) {
      more.hidden = false;
      more.textContent = "";
      const b = cell("button", "crm-loadmore", "Show " + Math.min(PAGE, rows.length - slice.length) + " more");
      b.type = "button";
      b.addEventListener("click", () => { state.shown += PAGE; renderTable(); });
      more.appendChild(b);
    } else more.hidden = true;
  }
}

function exportCsv() {
  const rows = ALL.filter(matches);
  const cols = ["priority", "name", "profession", "city", "state", "phone", "website", "socials", "source", "verification", "remarks"];
  const esc = (v) => '"' + String(v === null || v === undefined ? "" : v).replace(/"/g, '""') + '"';
  const lines = [cols.map(esc).join(",")];
  for (const l of rows) {
    lines.push(cols.map((c) => esc(c === "socials" ? (l.socials || []).join(" | ") : l[c])).join(","));
  }
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "nanonetes-leads-" + new Date().toISOString().slice(0, 10) + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

const AUTH = "https://auth.nanonetes.com"; // same-site host: the .nanonetes.com
// session cookie rides every request here — the SSO path (backend-and-auth §3).

async function cookieMe() {
  try {
    const r = await fetch(AUTH + "/api/me", { credentials: "include" });
    if (!r.ok) return null;
    return (await r.json()).user || null;
  } catch (e) { return null; }
}

async function load() {
  // 1. try the domain-wide session cookie (SSO — works from any nanonetes origin)
  let me = await cookieMe();
  // 2. no cookie? mint one from a live Firebase session (Google popup, one click)
  if (!me && window.NN_AUTH && window.NN_AUTH.user) {
    try {
      const token = await window.NN_AUTH.user.getIdToken();
      await fetch(AUTH + "/api/me", {
        method: "POST",
        headers: { authorization: "Bearer " + token },
        credentials: "include",
      });
      me = await cookieMe();
    } catch (e) { /* fall through to the gate */ }
  }
  if (!me) { say("Sign in as an administrator to view the CRM."); return; }
  if (!me.isAdmin) {
    say("This account does not carry the administrator claim. The CRM stays closed — server-side, not just here.");
    return;
  }
  let res;
  try {
    res = await fetch(AUTH + "/api/admin/crm/leads", { credentials: "include" });
  } catch (e) { say("Could not reach the API: " + e.message); return; }
  if (res.status === 403) { say("The server refused: this session is not an administrator."); return; }
  if (!res.ok) { say("The API returned " + res.status + "."); return; }
  const data = await res.json();
  ALL = data.leads || [];
  $("crm-gate").hidden = true;
  $("crm-section").hidden = false;
  renderStats(data.summary || { total: ALL.length, byPriority: {}, byState: {} });
  fillStateFilter(data.summary || { byState: {} });
  renderTable();
}

$("crm-search").addEventListener("input", (e) => { state.q = e.target.value.trim(); state.shown = PAGE; renderTable(); });
$("crm-priority").addEventListener("change", (e) => { state.priority = e.target.value; state.shown = PAGE; renderTable(); });
$("crm-state").addEventListener("change", (e) => { state.state = e.target.value; state.shown = PAGE; renderTable(); });
$("crm-export").addEventListener("click", exportCsv);

// column sorting — click a header to sort
document.querySelectorAll("#crm-table thead th").forEach((th) => {
  const key = th.dataset.sort;
  if (!key) return;
  th.style.cursor = "pointer";
  th.title = "sort";
  th.addEventListener("click", () => {
    if (state.sortKey === key) state.sortDir *= -1;
    else { state.sortKey = key; state.sortDir = 1; }
    document.querySelectorAll("#crm-table thead th").forEach((x) => (x.textContent = x.textContent.replace(/ [▲▼]$/, "")));
    th.textContent += state.sortDir === 1 ? " ▲" : " ▼";
    state.shown = PAGE;
    renderTable();
  });
});

window.NN_AUTH.onAuth(() => load());
