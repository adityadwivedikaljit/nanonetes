/* Nanonetes CRM — the lead workspace (sales-ops rewrite v2, 2026-10-01).
   A real data grid, Notion-quiet and Sheets-quick, in the Nanonetes skin:
   • every column resizable (drag the header edge; double-click to auto-fit),
     reorderable (drag the header), hideable (Columns panel) — layout persists
   • keyboard-first: arrows move, Enter/typing edits, Tab steps, Ctrl+Z undoes
   • typed cells: select chips, dates, ₹ numbers, link-icon rows
   • every edit saves itself (debounced PATCH → D1 overlay), queues offline,
     syncs across tabs, and survives close-immediately (pagehide flush)
   Data: compiled seed + per-lead overlays by id — edits outlive recompiles. */
/* eslint-env browser */

const HOST = (() => {
  try { return localStorage.getItem("nn-crm-api") || window.NN_AUTH_HOST || "https://auth.nanonetes.com"; }
  catch (e) { return window.NN_AUTH_HOST || "https://auth.nanonetes.com"; }
})();
// the harness sets nn-crm-api to point us at a local stub — also gates the
// external favicon fetches so offline tooling stays quiet
const TEST_MODE = (() => { try { return !!localStorage.getItem("nn-crm-api"); } catch (e) { return false; } })();
const PAGE = 200;

// ---- the pipeline (colour carries meaning — the Stroop discipline) --------
const STAGES = [
  { id: "new",         label: "New",         sw: "var(--soft)" },
  { id: "contacted",   label: "Contacted",   sw: "var(--stim-blue)" },
  { id: "warm",        label: "Warm",        sw: "var(--stim-yellow)" },
  { id: "negotiating", label: "Negotiating", sw: "#B45309" },
  { id: "built",       label: "Site built",  sw: "var(--stim-green)" },
  { id: "paying",      label: "Paying",      sw: "var(--stim-green)" },
  { id: "lost",        label: "Lost",        sw: "var(--stim-red)" },
];
const STAGE_BY_ID = Object.fromEntries(STAGES.map((s) => [s.id, s]));
const PRIORITIES = [
  { id: "high", label: "High", sw: "var(--stim-red)" },
  { id: "normal", label: "Normal", sw: "var(--rule)" },
  { id: "low", label: "Low", sw: "var(--mark)" },
];
const STAGE_RANK = Object.fromEntries(STAGES.map((s, i) => [s.id, i]));
const PRI_RANK = { high: 0, normal: 1, low: 2 };

// ---- icons (inline, zero dependencies) ------------------------------------
const NN_MARK = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%231D1D1B'/%3E%3Cpath d='M19 47V27a13 13 0 0 1 26 0v20' stroke='%23F5F5F1' stroke-width='10' fill='none' stroke-linecap='round'/%3E%3C/svg%3E";
const IC = {
  wa: (s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>`,
  tel: (s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.08 4.18 2 2 0 0 1 4.06 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z"/></svg>`,
  ig: (s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.3"/><circle cx="17.6" cy="6.4" r="1.15" fill="currentColor" stroke="none"/></svg>`,
  maps: (s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z"/></svg>`,
  mail: (s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4.5" width="19" height="15" rx="2.5"/><path d="m3 6.5 9 6.5 9-6.5"/></svg>`,
  globe: (s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c2.7 2.6 4.2 6 4.2 9.5s-1.5 6.9-4.2 9.5c-2.7-2.6-4.2-6-4.2-9.5S9.3 5.1 12 2.5Z"/></svg>`,
  fb: (s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7h2.6l.4-3h-3V9.1c0-.87.24-1.46 1.49-1.46h1.6V4.95c-.28-.04-1.23-.12-2.34-.12-2.32 0-3.9 1.41-3.9 4v2.17H7.7v3h2.65v7Z"/></svg>`,
  ln: (s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.94 5a1.94 1.94 0 1 1-3.88 0 1.94 1.94 0 0 1 3.88 0ZM3.4 8.5h3.16V21H3.4Zm5.72 0h3.03v1.65h.04c.42-.79 1.46-1.93 3.35-1.93 2.5 0 3.9 1.63 3.9 4.72V21h-3.15v-6.5c0-1.55-.55-2.6-1.94-2.6-1.06 0-1.69.71-1.97 1.4-.1.24-.12.58-.12.92V21H9.12Z"/></svg>`,
  practo: (s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#E4573D"/><text x="12" y="17" text-anchor="middle" font-family="Arial, sans-serif" font-size="13.5" font-weight="700" fill="#fff">p</text></svg>`,
  x: (s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>`,
  grip: (s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>`,
  open: (s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M10 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-4"/></svg>`,
};

// ---- tiny dom + format helpers --------------------------------------------
const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined && text !== null) n.textContent = text;
  return n;
};
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const digitsOf = (s) => (s || "").replace(/[^0-9]/g, "");
const phoneFull = (s) => { const d = digitsOf(s); return d ? (d.length === 10 ? "91" + d : d) : ""; };
const waLink = (s) => { const f = phoneFull(s); return f ? "https://wa.me/" + f : null; };
const telLink = (s) => { const f = phoneFull(s); return f ? "tel:+" + f : null; };
const external = (u) => {
  const s = String(u || "").trim();
  if (!s) return null;
  if (/^https?:\/\//i.test(s)) return s;
  if (/^@|instagram\.com/i.test(s)) return "https://instagram.com/" + s.replace(/^@/, "").replace(/^.*instagram\.com\//i, "");
  return "https://" + s.replace(/^\/+/, "");
};
const hostOf = (u) => { try { return new URL(external(u)).hostname.replace(/^www\./, ""); } catch (e) { return ""; } };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const todayISO = () => {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
};
const fmtDate = (iso) => {
  if (!iso) return "";
  const [y, m, d] = String(iso).split("-");
  if (!y || !m || !d) return iso;
  return +d + " " + MONTHS[+m - 1];
};
const inr = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
const dueState = (l) => {
  if (!l.nextFollowUp) return null;
  const t = todayISO();
  if (l.nextFollowUp < t) return "overdue";
  if (l.nextFollowUp === t) return "today";
  return "future";
};
const isDue = (l) => { const d = dueState(l); return d === "overdue" || d === "today"; };
const nameKey = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
const phone10 = (s) => { const d = digitsOf(s); return d.length >= 10 ? d.slice(-10) : (d.length ? d : ""); };

// ---- state -----------------------------------------------------------------
const state = {
  leads: new Map(),          // id → lead
  view: "table",
  shown: PAGE,
  f: { q: "", stage: "", priority: "", city: "", due: false },
  sort: { key: "", dir: 1 },
  selected: "",              // drawer lead id
  admin: false,
};
const pending = new Map();   // id → {patch, timer} — debounced saves
const outbox = [];
const undoStack = [];        // {id, inverse} — Ctrl+Z material
let editingCell = null;      // {id, colId} while a cell editor is open
let cursor = null;           // {id, colId} — the focused cell

const bc = ("BroadcastChannel" in window) ? new BroadcastChannel("nn-crm") : null;

// ---- columns: the registry + per-user layout prefs --------------------------
// Every column is typed; widths/order/visibility are YOUR layout, persisted
// locally per device (nn-crm-prefs). Lead is pinned first — the anchor.
const COLS = [
  { id: "lead",     label: "Lead",       type: "lead",   w: 250, min: 150, max: 480, pinned: true },
  { id: "hyperlinks", label: "HyperLinks", type: "links", w: 196, min: 160, max: 340 },
  { id: "nanonetes", label: "Nanonetes", type: "nn",     w: 104, min: 84,  max: 150 },
  { id: "stage",    label: "Stage",      type: "select", w: 116, min: 92,  max: 180, opts: STAGES, field: "stage" },
  { id: "priority", label: "Priority",   type: "select", w: 102, min: 86,  max: 160, opts: PRIORITIES, field: "priority" },
  { id: "nextFollowUp", label: "Follow-up", type: "date", w: 114, min: 96, max: 170, field: "nextFollowUp" },
  { id: "value",    label: "Value",      type: "money",  w: 96,  min: 74,  max: 160, field: "value" },
  { id: "location", label: "Location",   type: "location", w: 172, min: 116, max: 300, field: "city" },
  { id: "profession", label: "Profession", type: "text", w: 148, min: 90,  max: 260, field: "profession" },
  { id: "source",   label: "Source",     type: "text",   w: 124, min: 80,  max: 220, field: "source" },
  { id: "business", label: "Business",   type: "text",   w: 160, min: 90,  max: 300, field: "business", hidden: true },
  { id: "phone",    label: "Phone",      type: "text",   w: 118, min: 90,  max: 170, field: "phone", hidden: true },
  { id: "rating",   label: "Rating",     type: "text",   w: 76,  min: 58,  max: 120, field: "rating", hidden: true },
  { id: "digitalGap", label: "Digital gap", type: "text", w: 170, min: 90, max: 340, field: "digitalGap", hidden: true },
  { id: "pitch",    label: "Pitch",      type: "text",   w: 200, min: 90,  max: 420, field: "pitch", hidden: true },
  { id: "instagram", label: "Instagram", type: "url",    w: 150, min: 90,  max: 280, field: "instagram", hidden: true },
  { id: "website",  label: "Website",    type: "url",    w: 170, min: 90,  max: 300, field: "website", hidden: true },
  { id: "linkedin", label: "LinkedIn",   type: "url",    w: 150, min: 90,  max: 280, field: "linkedin", hidden: true },
  { id: "practo",   label: "Practo",     type: "url",    w: 150, min: 90,  max: 280, field: "practo", hidden: true },
  { id: "facebook", label: "Facebook",   type: "url",    w: 150, min: 90,  max: 280, field: "facebook", hidden: true },
  { id: "email",    label: "Email",      type: "text",   w: 170, min: 90,  max: 280, field: "email", hidden: true },
  { id: "lastContact", label: "Last contact", type: "date", w: 118, min: 96, max: 170, field: "lastContact", hidden: true },
  { id: "notes",    label: "Notes",      type: "text",   w: 240, min: 100, max: 520, field: "notes", hidden: true },
];
const COL_BY_ID = Object.fromEntries(COLS.map((c) => [c.id, c]));

const PREFS_KEY = "nn-crm-prefs-v1";
let prefs = { order: [], hidden: null, w: {}, density: "compact" };
try { const p = JSON.parse(localStorage.getItem(PREFS_KEY)); if (p && Array.isArray(p.order)) prefs = { ...prefs, ...p }; } catch (e) {}
const savePrefs = () => { try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch (e) {} };

function orderedCols() {
  const known = prefs.order.filter((id) => COL_BY_ID[id]);
  for (const c of COLS) if (!known.includes(c.id)) known.push(c.id);
  const leadFirst = known.filter((id) => COL_BY_ID[id].pinned);
  return [...leadFirst, ...known.filter((id) => !COL_BY_ID[id].pinned)];
}
// hidden = null → the registry's defaults; any user toggle materializes the list
const isHidden = (id) => (prefs.hidden === null ? !!COL_BY_ID[id].hidden : prefs.hidden.includes(id));
function setHidden(id, hide) {
  const cur = orderedCols().filter((x) => x !== id && isHidden(x));
  prefs.hidden = hide ? [...cur, id] : cur;
  savePrefs();
}
const colWidth = (c) => Math.max(c.min, Math.min(c.max, prefs.w[c.id] ?? c.w));
function visibleCols() { return orderedCols().filter((id) => !isHidden(id)).map((id) => COL_BY_ID[id]); }

// ---- persistence: pill, cache, outbox --------------------------------------
function pill(kind, detail) {
  const p = $("save-pill");
  if (!p) return;
  const t = new Date();
  const hh = String(t.getHours()).padStart(2, "0") + ":" + String(t.getMinutes()).padStart(2, "0");
  if (kind === "saving") { p.dataset.state = "saving"; p.textContent = "Saving…"; }
  else if (kind === "saved") { p.dataset.state = "saved"; p.textContent = "Saved · " + hh; }
  else if (kind === "offline") { p.dataset.state = "offline"; p.textContent = "Offline — " + detail + " queued"; }
  else { p.dataset.state = ""; p.textContent = "Live"; }
}

const CACHE_KEY = "nn-crm-cache-v3", OUTBOX_KEY = "nn-crm-outbox-v3";
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const load_ = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
let cacheTimer = 0;
function cacheWrite() {
  clearTimeout(cacheTimer);
  cacheTimer = setTimeout(() => store(CACHE_KEY, { ts: Date.now(), leads: [...state.leads.values()] }), 1200);
}

function queueSave(id, patch) {
  const p = pending.get(id) || { patch: {}, timer: 0 };
  Object.assign(p.patch, patch);
  clearTimeout(p.timer);
  p.timer = setTimeout(() => sendPatch(id), 350);
  pending.set(id, p);
  pill("saving");
  cacheWrite();
}

async function patchRequest(id, patch, keepalive) {
  return fetch(HOST + "/api/admin/crm/leads/" + encodeURIComponent(id), {
    method: "PATCH",
    credentials: "include",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(patch),
    keepalive: !!keepalive,
  });
}

async function sendPatch(id) {
  const p = pending.get(id);
  if (!p) return;
  pending.delete(id);
  try {
    const r = await patchRequest(id, p.patch);
    if (!r.ok) throw new Error("HTTP " + r.status);
    if (outbox.length === 0 && pending.size === 0) pill("saved");
    else if (outbox.length === 0) pill("saving");
    bc && bc.postMessage({ type: "patch", id, patch: p.patch });
  } catch (e) {
    outbox.push({ id, patch: p.patch });
    store(OUTBOX_KEY, outbox);
    pill("offline", outbox.length);
  }
}

async function flushOutbox() {
  if (!state.admin || outbox.length === 0) return;
  const batch = outbox.splice(0, outbox.length);
  for (const item of batch) {
    try {
      const r = await patchRequest(item.id, item.patch);
      if (!r.ok) throw new Error("HTTP " + r.status);
    } catch (e) { outbox.push(item); }
  }
  store(OUTBOX_KEY, outbox);
  if (outbox.length === 0) { pill("saved"); toast("Back online — every queued change is saved."); }
  else pill("offline", outbox.length);
}

// flush before the tab goes anywhere — a change made must never be lost
function flushNow() {
  for (const [id, p] of pending) { clearTimeout(p.timer); sendPatch(id); }
}
window.addEventListener("pagehide", flushNow);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flushNow(); });
window.addEventListener("online", flushOutbox);

if (bc) bc.addEventListener("message", (ev) => {
  const { type, id, patch } = ev.data || {};
  if (type !== "patch" || !id) return;
  const lead = state.leads.get(id);
  if (!lead) return;
  Object.assign(lead, patch);
  if (editingCell) return; // editor open: merge silently, rerender on commit
  renderAll();
  if (state.selected === id) fillDrawer(lead, true);
});

// ---- auth + load ------------------------------------------------------------
function say(msg) {
  const note = $("crm-gate-note");
  note.hidden = false;
  note.textContent = msg;
}

async function cookieMe() {
  try {
    const r = await fetch(HOST + "/api/me", { credentials: "include" });
    if (!r.ok) return null;
    return (await r.json()).user || null;
  } catch (e) { return null; }
}

async function load() {
  let me = await cookieMe();
  if (!me && window.NN_AUTH && window.NN_AUTH.user) {
    try {
      const token = await window.NN_AUTH.user.getIdToken();
      await fetch(HOST + "/api/me", {
        method: "POST",
        headers: { authorization: "Bearer " + token },
        credentials: "include",
      });
      me = await cookieMe();
    } catch (e) { /* fall through to the gate */ }
  }
  if (!me) {
    // Firebase signed out: if the CRM was open, reset to the sign-in screen;
    // otherwise reveal the panel — it IS the sign-in screen.
    delete document.body.dataset.crmOpen;
    const panel = document.getElementById("auth-panel");
    if (panel) panel.hidden = false;
    return;
  }
  if (!me.isAdmin) {
    if (panel) panel.hidden = true;
    say("This account does not carry the administrator claim — the CRM stays closed, server-side.");
    return;
  }

  state.admin = true;
  const savedOutbox = load_(OUTBOX_KEY);
  if (Array.isArray(savedOutbox)) outbox.push(...savedOutbox);

  const cached = load_(CACHE_KEY);
  if (cached && Array.isArray(cached.leads) && cached.leads.length) {
    hydrate(cached.leads);
    show();
    flushOutbox();
  }

  let res;
  try { res = await fetch(HOST + "/api/admin/crm/leads", { credentials: "include" }); }
  catch (e) {
    if (!cached) say("Could not reach the API: " + e.message);
    else toast("Offline — showing saved data; changes queue until the API answers.");
    return;
  }
  if (res.status === 403) { say("The server refused: this session is not an administrator."); return; }
  if (!res.ok) { say("The API returned " + res.status + "."); return; }
  const data = await res.json();
  hydrate(data.leads || []);
  show();
  store(CACHE_KEY, { ts: Date.now(), leads: data.leads || [] });
  flushOutbox();
}

function hydrate(leads) {
  state.leads = new Map(leads.map((l) => [l.id, l]));
}

function show() {
  document.body.dataset.crmOpen = "1";
  const panel = document.getElementById("auth-panel");
  if (panel) panel.hidden = true;
  $("crm-gate").hidden = true;
  $("crm-shell").hidden = false;
  applyDensity();
  renderAll();
}

// ---- filtering + sorting ----------------------------------------------------
function visibleLeads() {
  const f = state.f;
  const q = f.q.toLowerCase();
  let rows = [...state.leads.values()];
  if (f.stage) rows = rows.filter((l) => l.stage === f.stage);
  if (f.priority) rows = rows.filter((l) => (l.priority || "normal") === f.priority);
  if (f.city) rows = rows.filter((l) => (l.city || "") === f.city);
  if (f.due) rows = rows.filter((l) => isDue(l) && l.stage !== "paying" && l.stage !== "lost");
  if (q) rows = rows.filter((l) => {
    const hay = [l.name, l.business, l.profession, l.city, l.phone, l.notes, l.digitalGap, l.pitch, l.source, l.instagram, l.website]
      .join(" ").toLowerCase() + " " + digitsOf(l.phone);
    return hay.includes(q);
  });
  const { key, dir } = state.sort;
  if (key) {
    rows.sort((a, b) => {
      let c = 0;
      if (key === "stage") c = (STAGE_RANK[a.stage] ?? 9) - (STAGE_RANK[b.stage] ?? 9);
      else if (key === "priority") c = (PRI_RANK[a.priority] ?? 1) - (PRI_RANK[b.priority] ?? 1);
      else if (key === "value") c = (+a.value || 0) - (+b.value || 0);
      else if (key.startsWith("link:")) {
        const f = key.slice(5);
        const av = linkSortValue(a, f), bv = linkSortValue(b, f);
        c = av < bv ? -1 : av > bv ? 1 : 0;
      }
      else if (key === "nn") c = (isNanonetesSite(a) ? 0 : 1) - (isNanonetesSite(b) ? 0 : 1);
      else if (key === "nextFollowUp" || key === "lastContact") {
        const A = a[key] || "9999", B = b[key] || "9999";
        c = A < B ? -1 : A > B ? 1 : 0;
      } else c = String(a[key] || "").localeCompare(String(b[key] || ""));
      return c * dir;
    });
  } else {
    rows.sort((a, b) =>
      (STAGE_RANK[a.stage] ?? 9) - (STAGE_RANK[b.stage] ?? 9) ||
      (PRI_RANK[a.priority] ?? 1) - (PRI_RANK[b.priority] ?? 1) ||
      String(a.name || "").localeCompare(String(b.name || "")));
  }
  return rows;
}

function anyFilter() {
  const f = state.f;
  return !!(f.q || f.stage || f.priority || f.city || f.due);
}

// ---- render -----------------------------------------------------------------
function renderAll() {
  renderStats();
  renderFilterOptions();
  if (state.view === "table") renderTable();
  else renderPipeline();
}

function renderStats() {
  const rows = [...state.leads.values()];
  const due = rows.filter((l) => isDue(l) && l.stage !== "paying" && l.stage !== "lost").length;
  const pipeVal = rows.filter((l) => ["new", "contacted", "warm", "negotiating"].includes(l.stage))
    .reduce((s, l) => s + (+l.value || 0), 0);
  const built = rows.filter((l) => l.stage === "built").length;
  const paying = rows.filter((l) => l.stage === "paying");
  const collected = paying.reduce((s, l) => s + (+l.value || 0), 0);
  const hot = rows.filter((l) => l.priority === "high" && !["paying", "lost"].includes(l.stage)).length;

  const strip = $("stats");
  strip.replaceChildren();
  const add = (v, label, sub, accent, onClick, tip) => {
    const d = el("div", "crm-stat");
    if (accent) d.dataset.accent = accent;
    if (onClick) { d.classList.add("is-clickable"); d.title = tip || "click to filter"; d.addEventListener("click", onClick); }
    d.append(el("dd", "", v), el("dt", "", label));
    if (sub) d.appendChild(el("small", "", sub));
    strip.appendChild(d);
  };
  add(String(rows.length), "leads", "in the ocean", "", () => clearFilters(), "show everything");
  add(String(hot), "high priority", "active work queue", hot > 0 ? "red" : "", () => quickFilter({ priority: "high" }), "high-priority active leads");
  add(String(due), "follow-ups due", "today or earlier", due > 0 ? "red" : "", () => quickFilter({ due: true }), "due follow-ups");
  add(inr(pipeVal), "pipeline value", "pre-close deals", pipeVal > 0 ? "blue" : "", () => quickFilter({ stage: "negotiating" }), "negotiating stage");
  add(String(built), "sites built", "nanonetes live", built > 0 ? "green" : "", () => quickFilter({ stage: "built" }), "site-built leads");
  add(String(paying.length), "paying clients", collected ? inr(collected) + " collected" : "₹0 collected", paying.length ? "green" : "", () => quickFilter({ stage: "paying" }), "paying clients");
}

function quickFilter(patch) {
  state.f = { q: "", stage: "", priority: "", city: "", due: false, ...patch };
  syncFilterInputs();
  state.shown = PAGE;
  renderAll();
}
function clearFilters() { quickFilter({}); }
function syncFilterInputs() {
  const f = state.f;
  $("crm-search").value = f.q;
  $("filter-stage").value = f.stage;
  $("filter-priority").value = f.priority;
  $("filter-city").value = f.city;
  $("filter-due").checked = !!f.due;
  $("crm-clear").hidden = !anyFilter();
}

function renderFilterOptions() {
  const stageSel = $("filter-stage");
  const keep = stageSel.value;
  const counts = {};
  for (const l of state.leads.values()) counts[l.stage] = (counts[l.stage] || 0) + 1;
  stageSel.replaceChildren(el("option", "", "All stages"));
  for (const s of STAGES) {
    const o = el("option", "", s.label + (counts[s.id] ? "  ·  " + counts[s.id] : ""));
    o.value = s.id;
    stageSel.appendChild(o);
  }
  stageSel.value = keep;

  const citySel = $("filter-city");
  const keepCity = citySel.value;
  const cities = new Map();
  for (const l of state.leads.values()) { const c = (l.city || "").trim(); if (c) cities.set(c, (cities.get(c) || 0) + 1); }
  citySel.replaceChildren(el("option", "", "All cities"));
  [...cities.keys()].sort((a, b) => (cities.get(b) - cities.get(a)) || a.localeCompare(b)).slice(0, 60).forEach((c) => {
    const o = el("option", "", c + "  ·  " + cities.get(c));
    o.value = c;
    citySel.appendChild(o);
  });
  citySel.value = keepCity;
  $("crm-clear").hidden = !anyFilter();
}

// ---- link icons (one tap to wherever they live) ------------------------------
// ---- link icons -------------------------------------------------------------
// The HyperLinks column is sectioned: WhatsApp | Call | Instagram | LinkedIn |
// Practo — one icon each, shown only when the lead has one. The same sections
// reappear in the column header on hover, and clicking one there sorts by it.
const LINK_SECTIONS = [
  { field: "whatsapp", label: "WhatsApp" },
  { field: "phone", label: "Call" },
  { field: "instagram", label: "Instagram" },
  { field: "linkedin", label: "LinkedIn" },
  { field: "practo", label: "Practo" },
];
function sectionLink(lead, field, s) {
  if (field === "whatsapp") {
    const href = waLink(lead.phone);
    return href ? { cls: "wa", href, html: IC.wa(s), title: "WhatsApp " + (lead.phone || "") } : null;
  }
  if (field === "phone") return lead.phone ? { cls: "tel", href: telLink(lead.phone), html: IC.tel(s), title: "Call " + lead.phone } : null;
  if (field === "instagram") return lead.instagram ? { cls: "ig", href: external(lead.instagram), html: IC.ig(s), title: "Instagram" } : null;
  if (field === "linkedin") return lead.linkedin ? { cls: "ln", href: external(lead.linkedin), html: IC.ln(s), title: "LinkedIn" } : null;
  if (field === "practo") return lead.practo ? { cls: "pr", href: external(lead.practo), html: IC.practo(s), title: "Practo" } : null;
  return null;
}
function sectionSortIcon(field) {
  const probe = sectionLink({ phone: "9", instagram: "x", linkedin: "x", practo: "x" }, field, 13);
  return probe ? probe.html : "";
}
function hyperlinkIcons(lead, compact) {
  const row = el("span", "linkrow");
  const s = compact ? 14 : 15;
  for (const sec of LINK_SECTIONS) {
    const l = sectionLink(lead, sec.field, s);
    if (!l) continue;
    const a = el("a", "linkbtn " + l.cls);
    a.href = l.href;
    a.target = "_blank";
    a.rel = "noopener";
    a.title = l.title;
    a.tabIndex = -1;
    a.innerHTML = l.html;
    row.appendChild(a);
  }
  if (!row.children.length) row.appendChild(el("span", "nonelink", "—"));
  return row;
}
const linkSortValue = (lead, field) => {
  if (field === "whatsapp") return lead.phone ? phoneFull(lead.phone) : "zzz";
  const v = String(lead[field] || "").toLowerCase();
  return v || "zzz"; // leads without the link sort last (direction flips on re-click)
};
const isNanonetesSite = (lead) => {
  const h = hostOf(lead.website);
  return h && /(^|\.)nanonetes\.com$/i.test(h) ? external(lead.website) : null;
};

function faviconFor(lead) {
  const url = external(lead.website);
  if (!url) return null;
  let host = "";
  try { host = new URL(url).hostname; } catch (e) { return null; }
  if (/(^|\.)nanonetes\.com$/i.test(host)) {
    const img = document.createElement("img");
    img.alt = "site";
    img.src = NN_MARK;
    return img;
  }
  // external favicons (the CEO's Notion ask): real logos where they exist;
  // skipped when the test harness points us at a local stub (keeps tooling
  // offline-quiet) and replaced by the globe on error
  if (TEST_MODE) return Object.assign(document.createElement("span"), { innerHTML: IC.globe(18), className: "fav-globe" }).firstChild;
  const img = document.createElement("img");
  img.alt = "site";
  img.loading = "lazy";
  img.referrerPolicy = "no-referrer";
  img.src = "https://www.google.com/s2/favicons?domain=" + encodeURIComponent(host) + "&sz=64";
  img.onerror = () => { img.replaceWith(Object.assign(document.createElement("span"), { innerHTML: IC.globe(18) }).firstChild); };
  return img;
}

function stageChip(lead) {
  const b = el("button", "chip chip-stage-" + (lead.stage || "new"));
  b.type = "button";
  b.tabIndex = -1;
  const meta = STAGE_BY_ID[lead.stage] || STAGE_BY_ID.new;
  b.append(el("span", "dot"), el("span", "", meta.label));
  b.addEventListener("click", (e) => { e.stopPropagation(); openMenu(b, STAGES, meta.id, "Stage", (v) => editLead(lead.id, { stage: v })); });
  return b;
}
function priChip(lead) {
  const pri = lead.priority || "normal";
  const b = el("button", "chip chip-pri-" + pri);
  b.type = "button";
  b.tabIndex = -1;
  b.textContent = pri === "high" ? "High" : pri === "low" ? "Low" : "Normal";
  b.addEventListener("click", (e) => { e.stopPropagation(); openMenu(b, PRIORITIES, pri, "Priority", (v) => editLead(lead.id, { priority: v })); });
  return b;
}
function fuChip(lead) {
  const due = dueState(lead);
  const b = el("button", "chip chip-fu " + (due || "add"));
  b.type = "button";
  b.tabIndex = -1;
  b.textContent = lead.nextFollowUp ? fmtDate(lead.nextFollowUp) : "follow-up";
  if (due === "overdue") b.title = "Overdue — was " + fmtDate(lead.nextFollowUp);
  b.addEventListener("click", (e) => { e.stopPropagation(); editDateAt(e.currentTarget, lead, "nextFollowUp", "Follow-up date"); });
  return b;
}

// ---- floating select menu ----------------------------------------------------
let menuEl = null;
function closeMenu() { if (menuEl) { menuEl.remove(); menuEl = null; } }
function openMenu(anchor, items, current, title, onPick) {
  closeMenu();
  const m = el("div", "crm-menu");
  m.setAttribute("role", "menu");
  m.appendChild(el("div", "mtitle", title));
  const btns = [];
  for (const it of items) {
    const b = el("button", "mi");
    b.type = "button";
    b.setAttribute("role", "menuitem");
    b.append(el("span", "sw"), el("span", "", it.label));
    b.querySelector(".sw").style.background = it.sw;
    if (it.id === current) b.appendChild(el("span", "ck", "✓"));
    b.addEventListener("click", () => { closeMenu(); onPick(it.id); });
    m.appendChild(b);
    btns.push(b);
  }
  document.body.appendChild(m);
  const r = anchor.getBoundingClientRect();
  const mw = m.offsetWidth, mh = m.offsetHeight;
  m.style.left = Math.min(Math.max(8, r.left), window.innerWidth - mw - 8) + "px";
  m.style.top = (r.bottom + 6 + mh > window.innerHeight ? Math.max(8, r.top - mh - 6) : r.bottom + 6) + "px";
  menuEl = m;
  const first = m.querySelector(".mi"); if (first) first.focus();
  m.addEventListener("keydown", (e) => {
    const i = btns.indexOf(document.activeElement);
    if (e.key === "ArrowDown" && i < btns.length - 1) btns[i + 1].focus();
    if (e.key === "ArrowUp" && i > 0) btns[i - 1].focus();
    e.stopPropagation();
  });
  setTimeout(() => {
    document.addEventListener("click", menuOutside, { capture: true, once: true });
    document.addEventListener("keydown", menuEsc, { once: true });
  });
}
function menuOutside(e) { if (menuEl && !menuEl.contains(e.target)) closeMenu(); }
function menuEsc(e) { if (e.key === "Escape") closeMenu(); }

// ---- edits: every change flows through here (undo, autosave, rerender) -------
function editLead(id, patch, opts = {}) {
  const lead = state.leads.get(id);
  if (!lead) return;
  if (!opts.noUndo) {
    const inverse = {};
    for (const k of Object.keys(patch)) inverse[k] = lead[k] ?? "";
    undoStack.push({ id, inverse });
    if (undoStack.length > 50) undoStack.shift();
  }
  Object.assign(lead, patch);
  if (editingCell && editingCell.id === id) { /* editor still open: state only */ }
  else renderAll();
  if (state.selected === id) fillDrawer(lead, true);
  queueSave(id, patch);
}

function undoLast() {
  const u = undoStack.pop();
  if (!u) { toast("Nothing to undo."); return; }
  const lead = state.leads.get(u.id);
  if (!lead) return;
  Object.assign(lead, u.inverse);
  renderAll();
  if (state.selected === u.id) fillDrawer(lead, true);
  queueSave(u.id, u.inverse);
  toast("Undone.");
}

// ---- cell editors -------------------------------------------------------------
function openCellEditor(lead, col, seed) {
  closeCellEditor();
  const td = cellTd(lead.id, col.id);
  if (!td) return;
  editingCell = { id: lead.id, colId: col.id };

  if (col.type === "select") {
    editingCell = null;
    const chip = td.querySelector(".chip");
    if (chip) chip.click();
    return;
  }
  if (col.type === "lead") { editingCell = null; openDrawer(lead.id); return; }
  if (col.type === "links") { editingCell = null; return; }

  const cur = String(lead[col.field] ?? "");
  const input = el("input", "crm-edit-input");
  if (col.type === "date") { input.type = "date"; input.className = "crm-edit-input crm-edit-date"; }
  if (col.type === "money") { input.type = "number"; input.min = "0"; }
  input.value = seed !== undefined ? seed : cur;
  input.setAttribute("aria-label", col.label);
  td.replaceChildren(input);
  td.classList.add("is-editing");
  input.focus();
  if (seed === undefined && input.type === "text" || seed === undefined && col.type === "url") input.select();
  if (col.type === "date" && !cur) input.showPicker && input.showPicker();

  let done = false;
  const commit = (apply) => {
    if (done) return;
    done = true;
    editingCell = null;
    const raw = input.value;
    let next = raw.trim();
    if (col.type === "money") next = Math.max(0, Math.round(+raw || 0));
    if (col.type === "date") next = raw; // ISO or empty
    if (!apply) { renderTable(); refocusCursor(); return; }
    const prevStr = String(lead[col.field] ?? (col.type === "money" ? 0 : ""));
    if (String(next) === prevStr) { renderTable(); refocusCursor(); return; }
    editLead(lead.id, { [col.field]: next });
    renderTable();
    refocusCursor();
  };
  input.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter") { ev.preventDefault(); commit(true); }
    else if (ev.key === "Escape") { ev.preventDefault(); commit(false); }
    else if (ev.key === "Tab") { ev.preventDefault(); commit(true); moveCursor(0, ev.shiftKey ? -1 : 1); }
    ev.stopPropagation();
  });
  input.addEventListener("blur", () => commit(true));
}

function closeCellEditor() {
  if (!editingCell) return;
  editingCell = null;
  renderTable();
}

function editDateAt(anchor, lead, field, title) {
  const cur = lead[field] || "";
  const input = el("input", "crm-edit-date");
  input.type = "date";
  input.value = cur;
  input.setAttribute("aria-label", title);
  anchor.replaceWith(input);
  input.focus();
  let finished = false;
  const done = (keep) => {
    if (finished) return;
    finished = true;
    const v = input.value;
    if (!keep || v === cur) { renderTable(); refocusCursor(); return; }
    editLead(lead.id, { [field]: v });
    renderTable();
    refocusCursor();
  };
  input.addEventListener("change", () => done(true));
  input.addEventListener("blur", () => done(true));
  input.addEventListener("keydown", (ev) => { if (ev.key === "Escape") done(false); ev.stopPropagation(); });
}

// ---- the grid -----------------------------------------------------------------
function rowsSlice() { return visibleLeads().slice(0, state.shown); }
function cellTd(id, colId) {
  const tr = $("crm-body").querySelector('tr[data-id="' + ("" + id).replace(/"/g, '\\"') + '"]');
  if (!tr) return null;
  return tr.querySelector('td[data-col="' + colId + '"]');
}

function renderTable() {
  $("table-wrap").hidden = false;
  $("pipeline").hidden = true;
  const cols = visibleCols();
  const rows = visibleLeads();
  const slice = rows.slice(0, state.shown);

  // colgroup drives widths (table-layout: fixed = crisp resizing). When the
  // viewport is wider than the columns' set widths, the surplus goes ONLY to
  // the flexible text columns — icon/chip columns (Nanonetes, HyperLinks,
  // Stage…) keep their compact set width instead of inflating with the table.
  const FLEX = new Set(["lead", "profession", "source", "business", "notes", "pitch", "digitalGap", "website", "instagram", "linkedin", "practo", "facebook", "email"]);
  const cg = $("crm-colgroup");
  cg.replaceChildren();
  const base = new Map(cols.map((c) => [c.id, colWidth(c)]));
  const wrap = $("table-wrap");
  const surplus = Math.max(0, (wrap?.clientWidth || 0) - 14 - [...base.values()].reduce((a, b) => a + b, 0));
  const flexCols = cols.filter((c) => FLEX.has(c.id));
  const flexTotal = flexCols.reduce((a, c) => a + base.get(c.id), 0) || 1;
  const renderW = new Map([...base].map(([id, w]) => [id, w + (surplus > 0 ? Math.round(surplus * (base.get(id) / flexTotal)) : 0)]));
  for (const c of cols) {
    const col = el("col");
    col.style.width = renderW.get(c.id) + "px";
    col.dataset.col = c.id;
    cg.appendChild(col);
  }

  // header: label (sort) + drag-to-reorder + resize handle
  const headRow = $("crm-head-row");
  headRow.replaceChildren();
  for (const c of cols) {
    const th = el("th");
    th.dataset.col = c.id;
    th.className = "col-" + c.id;
    const handle = el("span", "resize-h");
    handle.title = "Drag to resize · double-click to fit";

    if (c.id === "hyperlinks") {
      // hover the header → it becomes the section icons; click one to sort by it
      const label = el("span", "thlabel", c.label);
      th.appendChild(label);
      const icons = el("span", "hicons");
      icons.setAttribute("aria-label", "Sort by contact link");
      for (const sec of LINK_SECTIONS) {
        const key = "link:" + sec.field;
        const b = el("button", "hicon");
        b.type = "button";
        b.title = "Sort by " + sec.label;
        b.setAttribute("aria-label", "Sort by " + sec.label);
        b.innerHTML = sectionSortIcon(sec.field);
        if (state.sort.key === key) {
          b.classList.add("on");
          b.insertAdjacentHTML("beforeend", '<span class="dir">' + (state.sort.dir === 1 ? "▲" : "▼") + "</span>");
        }
        b.addEventListener("click", (e) => {
          e.stopPropagation();
          if (state.sort.key === key) state.sort.dir *= -1;
          else state.sort = { key, dir: 1 };
          state.shown = PAGE;
          renderTable();
        });
        icons.appendChild(b);
      }
      th.appendChild(icons);
    } else if (c.id === "nanonetes") {
      const logo = el("button", "nn-logo");
      logo.type = "button";
      logo.title = "Nanonetes sites — click to sort";
      const img = document.createElement("img");
      img.src = NN_MARK;
      img.alt = "Nanonetes";
      logo.appendChild(img);
      if (state.sort.key === "nn") {
        logo.classList.add("on");
        logo.insertAdjacentHTML("beforeend", '<span class="dir">' + (state.sort.dir === 1 ? "▲" : "▼") + "</span>");
      }
      logo.addEventListener("click", (e) => {
        e.stopPropagation();
        if (state.sort.key === "nn") state.sort.dir *= -1;
        else state.sort = { key: "nn", dir: 1 };
        state.shown = PAGE;
        renderTable();
      });
      th.appendChild(logo);
    } else {
      if (c.id !== "lead") th.dataset.sort = c.field || c.id;
      const label = el("span", "thlabel", c.label);
      th.appendChild(label);
      if (state.sort.key === (th.dataset.sort || "")) {
        const dir = el("span", "dir", state.sort.dir === 1 ? "▲" : "▼");
        th.appendChild(dir);
      }
      th.addEventListener("click", (e) => {
        if (e.target === handle) return;
        const key = th.dataset.sort;
        if (!key) return;
        if (state.sort.key === key) state.sort.dir *= -1;
        else state.sort = { key, dir: 1 };
        state.shown = PAGE;
        renderTable();
      });
    }
    th.appendChild(handle);
    if (!c.pinned) {
      th.draggable = true;
      th.addEventListener("dragstart", (e) => { e.dataTransfer.setData("text/plain", "col:" + c.id); e.dataTransfer.effectAllowed = "move"; th.classList.add("is-dragsrc"); });
      th.addEventListener("dragend", () => th.classList.remove("is-dragsrc"));
      th.addEventListener("dragover", (e) => {
        e.preventDefault();
        const r = th.getBoundingClientRect();
        const after = e.clientX > r.left + r.width / 2;
        th.classList.toggle("drop-after", after);
        th.classList.toggle("drop-before", !after);
      });
      th.addEventListener("dragleave", () => th.classList.remove("drop-after", "drop-before"));
      th.addEventListener("drop", (e) => {
        e.preventDefault();
        th.classList.remove("drop-after", "drop-before");
        const data = e.dataTransfer.getData("text/plain");
        if (!data.startsWith("col:")) return;
        const moved = data.slice(4);
        if (moved === c.id) return;
        const after = th.classList.contains("drop-after");
        reorderCol(moved, c.id, after);
      });
    }
    // resize: pointer events, live width on <col>
    handle.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const startX = e.clientX;
      const startW = colWidth(c);
      const colEl = cg.querySelector('col[data-col="' + c.id + '"]');
      document.body.classList.add("is-resizing");
      const move = (ev) => {
        const w = Math.max(c.min, Math.min(c.max, startW + ev.clientX - startX));
        colEl.style.width = w + "px";
        handle.dataset.w = w;
      };
      const up = () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        document.body.classList.remove("is-resizing");
        if (handle.dataset.w) { prefs.w[c.id] = +handle.dataset.w; savePrefs(); }
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
    });
    handle.addEventListener("dblclick", (e) => { e.stopPropagation(); autoFit(c); });
    headRow.appendChild(th);
  }

  // body
  const body = $("crm-body");
  const scroll = $("table-wrap").scrollTop;
  body.replaceChildren();
  const frag = document.createDocumentFragment();

  for (let ri = 0; ri < slice.length; ri++) {
    const l = slice[ri];
    const tr = el("tr");
    tr.dataset.id = l.id;
    if (state.selected === l.id) tr.classList.add("is-selected");

    for (const c of cols) {
      const td = el("td", "col-" + c.id);
      td.dataset.col = c.id;
      td.dataset.lead = l.id;
      renderCell(td, l, c);
      td.addEventListener("click", () => { cursor = { id: l.id, colId: c.id }; paintCursor(); });
      td.addEventListener("dblclick", () => { cursor = { id: l.id, colId: c.id }; openCellEditor(l, c); });
      tr.appendChild(td);
    }
    frag.appendChild(tr);
  }
  body.appendChild(frag);
  $("table-wrap").scrollTop = scroll;
  paintCursor(true);

  $("crm-count").textContent = slice.length + " of " + rows.length + (rows.length !== state.leads.size ? " · " + state.leads.size + " total" : "");
  const more = $("load-more");
  if (rows.length > slice.length) {
    more.hidden = false;
    more.textContent = "Show " + Math.min(PAGE, rows.length - slice.length) + " more";
  } else more.hidden = true;
}

function renderCell(td, l, c) {
  const t = c.type;
  if (t === "lead") {
    const name = el("span", "cellwrap lead-name" + (l.name ? "" : " empty"), l.name || "Unnamed lead");
    name.title = "Double-click to rename · Enter opens the lead";
    name.addEventListener("dblclick", (e) => { e.stopPropagation(); startTextEdit(name, l, "name"); });
    td.appendChild(name);
    const sub = el("span", "cellwrap lead-biz", l.business || l.profession || "");
    if (l.business) {
      sub.title = "Double-click to edit business";
      sub.addEventListener("dblclick", (e) => { e.stopPropagation(); startTextEdit(sub, l, "business"); });
    }
    td.appendChild(sub);
    const openBtn = el("button", "row-open");
    openBtn.type = "button";
    openBtn.title = "Open lead (Enter)";
    openBtn.setAttribute("aria-label", "Open " + (l.name || "lead"));
    openBtn.innerHTML = IC.open(13);
    openBtn.addEventListener("click", (e) => { e.stopPropagation(); openDrawer(l.id); });
    td.appendChild(openBtn);
    return;
  }
  if (t === "links") { td.appendChild(hyperlinkIcons(l)); return; }
  if (t === "nn") {
    const site = isNanonetesSite(l);
    if (site) {
      const a = el("a", "nn-link");
      a.href = site;
      a.target = "_blank"; a.rel = "noopener";
      a.title = site.replace(/^https?:\/\//, "");
      a.tabIndex = -1;
      const img = document.createElement("img");
      img.src = NN_MARK;
      img.alt = "nanonetes site";
      a.appendChild(img);
      td.appendChild(a);
    } else td.appendChild(el("span", "cellwrap empty", "—"));
    return;
  }
  if (t === "location") {
    const q = [l.business || l.name, l.city].filter(Boolean).join(" ");
    if (q) {
      const a = el("a", "loc-pin");
      a.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
      a.target = "_blank"; a.rel = "noopener";
      a.title = "Map — " + (l.city || q);
      a.tabIndex = -1;
      a.innerHTML = IC.maps(13);
      td.appendChild(a);
    }
    td.appendChild(el("span", "cellwrap" + (l.city ? "" : " empty"), l.city || "—"));
    return;
  }
  if (t === "select") {
    td.appendChild(c.id === "stage" ? stageChip(l) : priChip(l));
    return;
  }
  if (c.field === "nextFollowUp") { td.appendChild(fuChip(l)); return; }
  if (t === "date") {
    const s = el("span", "cellwrap mono" + (l[c.field] ? "" : " empty"), l[c.field] ? fmtDate(l[c.field]) : "—");
    td.appendChild(s);
    return;
  }
  if (t === "money") {
    const s = el("span", "cellwrap mono" + (l.value ? "" : " empty"), l.value ? inr(l.value) : "—");
    td.appendChild(s);
    return;
  }
  if (t === "url") {
    const v = l[c.field];
    if (v) {
      const a = el("a", "cellwrap url", hostOf(v));
      a.href = external(v);
      a.target = "_blank"; a.rel = "noopener";
      a.tabIndex = -1;
      td.appendChild(a);
    } else td.appendChild(el("span", "cellwrap empty", "—"));
    return;
  }
  // text
  td.appendChild(el("span", "cellwrap" + (l[c.field] ? "" : " empty"), l[c.field] || "—"));
}

function startTextEdit(span, lead, field) {
  if (span.parentElement.querySelector("input")) return;
  const cur = String(lead[field] ?? "");
  const input = el("input", "crm-edit-input");
  input.value = cur;
  input.setAttribute("aria-label", field);
  span.replaceWith(input);
  input.focus();
  input.setSelectionRange(input.value.length, input.value.length);
  let done = false;
  const commit = (keep) => {
    if (done) return;
    done = true;
    const v = input.value.trim();
    if (!keep || v === cur) { renderTable(); refocusCursor(); return; }
    editLead(lead.id, { [field]: v });
    renderTable();
    refocusCursor();
  };
  input.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter") commit(true);
    if (ev.key === "Escape") commit(false);
    ev.stopPropagation();
  });
  input.addEventListener("blur", () => commit(true));
  input.addEventListener("click", (ev) => ev.stopPropagation());
}

// auto-fit: measure true content width (the .cellwrap spans), clamp, persist
function autoFit(c) {
  const tds = [...$("crm-body").querySelectorAll('td[data-col="' + c.id + '"]')];
  let max = 0;
  for (const td of tds.slice(0, 300)) {
    const inner = td.querySelector(".cellwrap, .chip, .linkrow");
    if (inner) max = Math.max(max, inner.scrollWidth);
  }
  const w = Math.max(c.min, Math.min(c.max, Math.ceil(max) + 26));
  prefs.w[c.id] = w;
  savePrefs();
  renderTable();
}

function reorderCol(movedId, targetId, after) {
  const order = orderedCols();
  const from = order.indexOf(movedId);
  if (from >= 0) order.splice(from, 1);
  let to = order.indexOf(targetId);
  if (to < 0) return;
  if (after) to += 1;
  // never land before the pinned lead column
  const minIdx = order.findIndex((id) => COL_BY_ID[id].pinned) + 1;
  order.splice(Math.max(to, minIdx), 0, movedId);
  prefs.order = order;
  savePrefs();
  renderTable();
}

// ---- cursor + keyboard ---------------------------------------------------------
function paintCursor(scroll) {
  $("crm-body").querySelectorAll("td.is-cursor").forEach((x) => x.classList.remove("is-cursor"));
  if (!cursor) return;
  const td = cellTd(cursor.id, cursor.colId);
  if (td) {
    td.classList.add("is-cursor");
    if (scroll) td.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
}
function refocusCursor() { paintCursor(true); }

function moveCursor(dr, dc) {
  const rows = rowsSlice();
  const cols = visibleCols();
  if (!rows.length || !cols.length) return;
  let ri = rows.findIndex((l) => l.id === (cursor && cursor.id));
  let ci = cols.findIndex((c) => c.id === (cursor && cursor.colId));
  if (ri < 0) ri = 0;
  if (ci < 0) ci = 0;
  ri = Math.max(0, Math.min(rows.length - 1, ri + dr));
  ci = Math.max(0, Math.min(cols.length - 1, ci + dc));
  cursor = { id: rows[ri].id, colId: cols[ci].id };
  paintCursor(true);
}

document.addEventListener("keydown", (e) => {
  const inMenu = menuEl && menuEl.contains(document.activeElement);
  const active = document.activeElement;
  const typing = active && (/^(input|textarea|select)$/i.test(active.tagName) || active.isContentEditable);
  if (document.querySelector("dialog[open]") || typing || inMenu) return;

  if (e.key === "/" ) { e.preventDefault(); $("crm-search").focus(); return; }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); undoLast(); return; }
  if (!cursor) {
    if (["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "Enter"].includes(e.key)) {
      const rows = rowsSlice(), cols = visibleCols();
      if (rows.length && cols.length) { cursor = { id: rows[0].id, colId: cols[0].id }; paintCursor(true); e.preventDefault(); }
    }
    return;
  }
  const lead = state.leads.get(cursor.id);
  const col = COL_BY_ID[cursor.colId];
  if (!lead || !col) { cursor = null; return; }

  switch (e.key) {
    case "ArrowDown": e.preventDefault(); moveCursor(1, 0); break;
    case "ArrowUp": e.preventDefault(); moveCursor(-1, 0); break;
    case "ArrowLeft": e.preventDefault(); moveCursor(0, -1); break;
    case "ArrowRight": e.preventDefault(); moveCursor(0, 1); break;
    case "Tab": e.preventDefault(); moveCursor(0, e.shiftKey ? -1 : 1); break;
    case "Home": e.preventDefault(); moveCursor(0, -999); break;
    case "End": e.preventDefault(); moveCursor(0, 999); break;
    case "PageDown": e.preventDefault(); moveCursor(10, 0); break;
    case "PageUp": e.preventDefault(); moveCursor(-10, 0); break;
    case "Enter":
    case "F2":
      e.preventDefault(); openCellEditor(lead, col); break;
    case "Backspace":
    case "Delete":
      if (["text", "url", "money"].includes(col.type) || col.type === "date") {
        e.preventDefault(); editLead(lead.id, { [col.field]: col.type === "money" ? 0 : "" });
      }
      break;
    default:
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (["text", "url", "money"].includes(col.type)) {
          e.preventDefault(); openCellEditor(lead, col, e.key); // type-over: Sheets muscle memory
        }
      }
  }
  if (e.key === "Escape" && state.selected) closeDrawer();
});

// ---- columns panel ---------------------------------------------------------------
let panelEl = null;
function closePanel() { if (panelEl) { panelEl.remove(); panelEl = null; } }
function togglePanel() {
  if (panelEl) { closePanel(); return; }
  closeMenu();
  const p = el("div", "crm-menu crm-colpanel");
  p.setAttribute("role", "dialog");
  p.appendChild(el("div", "mtitle", "Columns — drag to reorder"));
  const order = orderedCols();
  order.forEach((id) => {
    const c = COL_BY_ID[id];
    const row = el("div", "colrow");
    const grip = el("span", "colgrip");
    grip.innerHTML = IC.grip(13);
    const cb = el("input");
    cb.type = "checkbox";
    cb.checked = !isHidden(id);
    cb.id = "cb-" + id;
    if (c.pinned) cb.disabled = true;
    cb.addEventListener("change", () => {
      setHidden(id, !cb.checked);
      renderTable();
    });
    const label = el("label", "collabel", c.label + (c.pinned ? "  ·  pinned" : ""));
    label.htmlFor = cb.id;
    row.append(grip, cb, label);
    if (!c.pinned) {
      row.draggable = true;
      row.addEventListener("dragstart", (e) => { e.dataTransfer.setData("text/plain", "col:" + id); row.classList.add("is-dragsrc"); });
      row.addEventListener("dragend", () => row.classList.remove("is-dragsrc"));
      row.addEventListener("dragover", (e) => {
        e.preventDefault();
        const r = row.getBoundingClientRect();
        row.classList.toggle("drop-after", e.clientY > r.top + r.height / 2);
      });
      row.addEventListener("dragleave", () => row.classList.remove("drop-after"));
      row.addEventListener("drop", (e) => {
        e.preventDefault();
        row.classList.remove("drop-after");
        const data = e.dataTransfer.getData("text/plain");
        if (data.startsWith("col:")) reorderCol(data.slice(4), id, row.classList.contains("drop-after") || e.clientY > row.getBoundingClientRect().top);
        closePanel(); togglePanel(); // rebuild panel in new order
      });
    }
    p.appendChild(row);
  });
  const foot = el("div", "colfoot");
  const reset = el("button", "colfoot-act", "Reset layout");
  reset.type = "button";
  reset.addEventListener("click", () => { prefs = { order: [], hidden: null, w: {}, density: prefs.density }; savePrefs(); closePanel(); renderTable(); toast("Layout reset."); });
  const all = el("button", "colfoot-act", "Show all");
  all.type = "button";
  all.addEventListener("click", () => { prefs.hidden = []; savePrefs(); renderTable(); closePanel(); togglePanel(); });
  foot.append(all, reset);
  p.appendChild(foot);

  document.body.appendChild(p);
  const btn = $("btn-columns").getBoundingClientRect();
  p.style.left = Math.min(btn.left, window.innerWidth - p.offsetWidth - 8) + "px";
  p.style.top = (btn.bottom + 8 + p.offsetHeight > window.innerHeight ? Math.max(8, btn.top - p.offsetHeight - 8) : btn.bottom + 8) + "px";
  panelEl = p;
  setTimeout(() => {
    document.addEventListener("click", panelOutside, { capture: true, once: true });
    document.addEventListener("keydown", panelEsc, { once: true });
  });
}
function panelOutside(e) { if (panelEl && !panelEl.contains(e.target) && e.target !== $("btn-columns")) closePanel(); }
function panelEsc(e) { if (e.key === "Escape") closePanel(); }

// ---- density -----------------------------------------------------------------
function applyDensity() {
  const d = prefs.density === "comfy" ? "comfy" : "compact";
  $("crm-shell").dataset.density = d;
  const lbl = $("density-label");
  if (lbl) lbl.textContent = d === "compact" ? "Compact" : "Comfy";
}
function toggleDensity() {
  prefs.density = prefs.density === "comfy" ? "compact" : "comfy";
  savePrefs();
  applyDensity();
}

// ---- pipeline view ---------------------------------------------------------------
function renderPipeline() {
  $("pipeline").hidden = false;
  $("table-wrap").hidden = true;
  const rows = visibleLeads();
  const board = $("pipeline");
  board.replaceChildren();

  for (const s of STAGES) {
    const cards = rows.filter((l) => (l.stage || "new") === s.id);
    const col = el("div", "pipe-col");
    col.dataset.stage = s.id;

    const head = el("div", "pipe-head");
    const sw = el("span", "sw"); sw.style.background = s.sw;
    head.append(sw, el("h3", "", s.label), el("span", "n", String(cards.length)));
    col.appendChild(head);

    const sum = cards.reduce((a, l) => a + (+l.value || 0), 0);
    if (sum || cards.some((l) => l.value)) col.appendChild(el("div", "pipe-sum", inr(sum)));

    const list = el("div", "pipe-cards");
    for (const l of cards.slice(0, 200)) {
      const card = el("div", "pipe-card");
      card.draggable = true;
      card.dataset.id = l.id;

      const top = el("div", "pc-top");
      const dot = el("span", "pri-dot " + (l.priority || "normal"));
      dot.title = "Priority: " + (l.priority || "normal");
      const name = el("span", "pc-name" + (l.name ? "" : " empty"), l.name || "Unnamed lead");
      top.append(dot, name);
      card.appendChild(top);

      const sub = [l.profession, l.city, l.business].filter(Boolean).join(" · ");
      if (sub) card.appendChild(el("div", "pc-sub", sub));

      const rowEl = el("div", "pc-row");
      rowEl.appendChild(fuChip(l));
      if (l.value) rowEl.appendChild(el("span", "pc-val", inr(l.value)));
      const links = el("span", "pc-links");
      links.appendChild(hyperlinkIcons(l, true));
      rowEl.appendChild(links);
      card.appendChild(rowEl);

      card.addEventListener("click", () => openDrawer(l.id));
      card.addEventListener("dragstart", (e) => {
        e.dataTransfer.setData("text/plain", "lead:" + l.id);
        e.dataTransfer.effectAllowed = "move";
        card.classList.add("is-dragging");
      });
      card.addEventListener("dragend", () => card.classList.remove("is-dragging"));
      list.appendChild(card);
    }
    col.appendChild(list);

    col.addEventListener("dragover", (e) => { e.preventDefault(); e.dataTransfer.dropEffect = "move"; col.classList.add("is-target"); });
    col.addEventListener("dragleave", () => col.classList.remove("is-target"));
    col.addEventListener("drop", (e) => {
      e.preventDefault();
      col.classList.remove("is-target");
      const data = e.dataTransfer.getData("text/plain");
      if (data.startsWith("lead:")) {
        const id = data.slice(5);
        if (state.leads.get(id) && (state.leads.get(id).stage || "new") !== s.id) {
          editLead(id, { stage: s.id });
          toast("Moved to " + s.label);
        }
      }
    });

    board.appendChild(col);
  }
  $("crm-count").textContent = rows.length + " in view · " + state.leads.size + " total";
}

// ---- drawer (the lead's page) ---------------------------------------------------
const DRAWER_FIELDS = [
  ["business", "Business", "text"],
  ["profession", "Profession", "text"],
  ["city", "City", "text"],
  ["phone", "Phone", "text"],
  ["rating", "Rating", "text"],
  ["instagram", "Instagram", "text"],
  ["website", "Website", "text"],
  ["linkedin", "LinkedIn", "text"],
  ["practo", "Practo", "text"],
  ["email", "Email", "text"],
  ["facebook", "Facebook", "text"],
  ["digitalGap", "Digital gap", "text"],
  ["pitch", "Pitch angle", "text"],
  ["value", "Value (₹)", "number"],
  ["nextFollowUp", "Follow-up", "date"],
  ["lastContact", "Last contact", "date"],
];

function openDrawer(id) {
  state.selected = id;
  const lead = state.leads.get(id);
  if (!lead) return;
  $("drawer").hidden = false;
  fillDrawer(lead, false);
  renderAll();
}

function closeDrawer() {
  state.selected = "";
  $("drawer").hidden = true;
  renderAll();
}

function fillDrawer(lead, soft) {
  const d = $("drawer");
  if (soft && d.contains(document.activeElement)) return; // never clobber typing
  d.dataset.id = lead.id;
  d.replaceChildren();

  const head = el("div", "crm-drawer-head");
  const name = el("div", "crm-drawer-name" + (lead.name ? "" : " empty"), lead.name || "Unnamed lead");
  name.title = "Click to rename";
  name.addEventListener("click", () => {
    if (d.querySelector(".crm-edit-input")) return;
    const input = el("input", "crm-edit-input");
    input.value = lead.name || "";
    input.style.fontSize = "17px";
    name.replaceWith(input);
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
    let done = false;
    const commit = (keep) => {
      if (done) return;
      done = true;
      const v = input.value.trim();
      if (!keep || v === (lead.name || "")) { input.replaceWith(name); return; }
      editLead(lead.id, { name: v });
    };
    input.addEventListener("keydown", (ev) => { if (ev.key === "Enter") commit(true); if (ev.key === "Escape") commit(false); });
    input.addEventListener("blur", () => commit(true));
  });
  const close = el("button", "crm-drawer-close");
  close.type = "button";
  close.setAttribute("aria-label", "Close");
  close.innerHTML = IC.x(15);
  close.addEventListener("click", closeDrawer);
  head.append(name, close);
  d.appendChild(head);

  const chips = el("div", "crm-drawer-chips");
  chips.append(stageChip(lead), priChip(lead), fuChip(lead));
  d.appendChild(chips);

  const quick = el("div", "dquick");
  const qa = (cls, href, icon, label) => {
    const a = el("a", "qa " + cls);
    a.href = href; a.target = "_blank"; a.rel = "noopener";
    a.innerHTML = icon(14) + "<span>" + esc(label) + "</span>";
    quick.appendChild(a);
  };
  if (waLink(lead.phone)) qa("wa", waLink(lead.phone), IC.wa, "WhatsApp");
  if (lead.phone) { const a = el("a", "qa tel"); a.href = telLink(lead.phone); a.innerHTML = IC.tel(14) + "<span>Call</span>"; quick.appendChild(a); }
  if (lead.instagram) qa("ig", external(lead.instagram), IC.ig, "Instagram");
  if (lead.linkedin) qa("ln", external(lead.linkedin), IC.ln, "LinkedIn");
  if (lead.practo) { const a = el("a", "qa"); a.href = external(lead.practo); a.target = "_blank"; a.rel = "noopener"; a.innerHTML = IC.practo(14) + "<span>Practo</span>"; quick.appendChild(a); }
  if (isNanonetesSite(lead)) { const a = el("a", "qa"); a.href = isNanonetesSite(lead); a.target = "_blank"; a.rel = "noopener"; a.innerHTML = '<img src="' + NN_MARK + '" width="14" height="14" alt="nanonetes"><span>' + esc(hostOf(lead.website)) + "</span>"; quick.appendChild(a); }
  else if (lead.website) { const a = el("a", "qa"); a.href = external(lead.website); a.target = "_blank"; a.rel = "noopener"; a.innerHTML = IC.globe(14) + "<span>" + esc(hostOf(lead.website)) + "</span>"; quick.appendChild(a); }
  const mq = [lead.business || lead.name, lead.city].filter(Boolean).join(" ");
  if (mq) qa("", "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(mq), IC.maps, "Maps");
  d.appendChild(quick);

  const fields = el("div", "dfields");
  const commit = (input, field, type) => {
    const v = input.value.trim();
    const next = type === "number" ? Math.max(0, Math.round(+v || 0)) : v;
    if (next === (lead[field] ?? (type === "number" ? 0 : ""))) return;
    editLead(lead.id, { [field]: next });
  };
  for (const [field, label, type] of DRAWER_FIELDS) {
    const row = el("div", "dfield" + (field === "pitch" || field === "digitalGap" ? " dnotes" : ""));
    row.appendChild(el("label", "", label));
    let input;
    if (type === "date") {
      input = el("input");
      input.type = "date";
      input.className = "mono";
    } else if (field === "pitch" || field === "digitalGap") {
      input = el("textarea");
      input.rows = field === "pitch" ? 2 : 1;
    } else {
      input = el("input");
      input.type = type === "number" ? "number" : "text";
      if (type === "number" || field === "phone") input.className = "mono";
      if (type === "number") input.min = "0";
    }
    input.value = lead[field] ?? "";
    input.setAttribute("aria-label", label);
    input.addEventListener("change", () => commit(input, field, type));
    if (input.tagName === "TEXTAREA") input.addEventListener("blur", () => commit(input, field, type));
    row.appendChild(input);
    fields.appendChild(row);
  }

  const notesRow = el("div", "dfield dnotes");
  notesRow.appendChild(el("label", "", "Notes"));
  const notes = el("textarea");
  notes.rows = 4;
  notes.placeholder = "Conversation history, objections, next move…";
  notes.value = lead.notes || "";
  notes.addEventListener("change", () => { if (notes.value.trim() !== (lead.notes || "")) editLead(lead.id, { notes: notes.value.trim() }); });
  notesRow.appendChild(notes);
  fields.appendChild(notesRow);

  const srcRow = el("div", "dfield");
  srcRow.appendChild(el("label", "", "Source"));
  srcRow.appendChild(el("span", "static", lead.source || "—"));
  fields.appendChild(srcRow);
  d.appendChild(fields);

  const foot = el("div", "crm-drawer-foot");
  foot.appendChild(el("span", "crm-drawer-meta", (lead.edited ? "edited · " : "seed · ") + (lead.id || "")));
  const del = el("button", "crm-delete", "Delete lead");
  del.type = "button";
  del.addEventListener("click", async () => {
    const ok = await confirmAsk("Delete “" + (lead.name || "this lead") + "”?!", "It disappears from the CRM (the seed copy returns on the next recompile only if it exists there).");
    if (!ok) return;
    try {
      const r = await fetch(HOST + "/api/admin/crm/leads/" + encodeURIComponent(lead.id), { method: "DELETE", credentials: "include" });
      if (!r.ok) throw new Error("HTTP " + r.status);
      state.leads.delete(lead.id);
      closeDrawer();
      renderAll();
      cacheWrite();
      toast("Lead deleted.");
    } catch (e) { toast("Delete failed: " + e.message, true); }
  });
  foot.append(del);
  d.appendChild(foot);
}

// ---- toast + confirm -------------------------------------------------------------
let toastTimer = 0;
function toast(msg, err) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.toggle("err", !!err);
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, err ? 5200 : 3200);
}

let confirmResolve = null;
function confirmAsk(title, body) {
  $("confirm-title").textContent = title;
  $("confirm-body").textContent = body;
  $("confirm-dialog").showModal();
  return new Promise((res) => { confirmResolve = res; });
}

// ---- CSV import -------------------------------------------------------------------
function parseCsvText(text) {
  const t = String(text || "").replace(/^\uFEFF/, "");
  const lines = [];
  let row = "", inQ = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (ch === '"') {
      row += ch;
      if (inQ && t[i + 1] === '"') { row += ch; i++; }
      else inQ = !inQ;
    } else if (ch === "\n") {
      if (inQ) row += " ";
      else { lines.push(row); row = ""; }
    } else if (ch !== "\r" || inQ) row += ch;
  }
  if (row) lines.push(row);
  const split = (l) => {
    const out = []; let f = "", q = false;
    for (let i = 0; i < l.length; i++) {
      const ch = l[i];
      if (q) {
        if (ch === '"' && l[i + 1] === '"') { f += '"'; i++; }
        else if (ch === '"') q = false;
        else f += ch;
      } else if (ch === '"') q = true;
      else if (ch === ",") { out.push(f); f = ""; }
      else f += ch;
    }
    out.push(f);
    return out.map((s) => s.trim());
  };
  if (!lines.length) return [];
  const header = split(lines[0]);
  return lines.slice(1).filter((l) => l.trim() !== "").map((l) => {
    const cells = split(l);
    const o = {};
    header.forEach((h, i) => { if (h) o[h] = cells[i] ?? ""; });
    return o;
  });
}

const HEADER_MAP = {
  name: ["name", "lead", "targetname", "namebusiness", "fullname", "client", "contactname"],
  business: ["business", "businessname", "company", "companyname", "shopname", "brand"],
  phone: ["phone", "phonewhatsapp", "whatsapp", "whatsappphone", "mobile", "contact", "phonenumber", "phone1"],
  profession: ["profession", "niche", "category", "type", "specialty", "vertical"],
  city: ["city", "location", "area", "locality"],
  instagram: ["instagram", "instagramlink", "instagramurl", "insta", "ig", "iglink"],
  website: ["website", "websiteurl", "site", "url", "web", "weblink"],
  facebook: ["facebook", "facebooklink", "fb", "fblink"],
  linkedin: ["linkedin", "linkedinlink", "linkedinurl", "li"],
  practo: ["practo", "practolink", "practourl", "practoprofile"],
  email: ["email", "emailaddress", "mail"],
  digitalGap: ["digitalgap", "gap", "gapnote"],
  pitch: ["pitchstrategy", "pitch", "strategy", "angle", "play"],
  rating: ["rating", "googlerating", "stars"],
  stage: ["stage", "status", "state"],
  priority: ["priority", "prio"],
  source: ["source", "origin", "campaign"],
  notes: ["notes", "remarks", "note", "comment"],
  value: ["value", "dealvalue", "amount", "price"],
  nextFollowUp: ["nextfollowup", "followup", "followupdate", "nextfollowupdate", "nexttouch"],
  lastContact: ["lastcontact", "lastcontacted", "lasttouch"],
};
const HEADER_LOOKUP = {};
for (const [field, names] of Object.entries(HEADER_MAP)) for (const n of names) HEADER_LOOKUP[n] = field;

function normImportStage(s) {
  const v = String(s || "").toLowerCase();
  for (const st of STAGES) if (v.includes(st.id) || v.includes(st.label.toLowerCase())) return st.id;
  if (/built/.test(v)) return "built";
  if (/warm|repli/.test(v)) return "warm";
  if (/pitch|contact|messag|sent/.test(v)) return "contacted";
  if (/pay|client/.test(v)) return "paying";
  if (/lost|dead/.test(v)) return "lost";
  return "new";
}
function normImportPriority(s) {
  const v = String(s || "").toLowerCase();
  if (/^hig|highest|^1$/.test(v)) return "high";
  if (/^low|^3$/.test(v)) return "low";
  return "normal";
}

// keep imported values inside the API schema (enums, ints, ISO dates, maxes)
const FIELD_MAX = { name: 140, business: 140, profession: 120, city: 120, rating: 8, phone: 24, instagram: 300, website: 300, facebook: 300, linkedin: 300, practo: 300, email: 160, digitalGap: 200, pitch: 500, notes: 4000, source: 120 };
function sanitizeRow(r) {
  const out = {};
  for (const [k, v0] of Object.entries(r)) {
    let v = v0;
    if (k === "stage") v = normImportStage(v);
    else if (k === "priority") v = normImportPriority(v);
    else if (k === "value") v = Math.min(2000000000, Math.max(0, Math.round(parseFloat(String(v).replace(/[^0-9.]/g, "")) || 0)));
    else if ((k === "nextFollowUp" || k === "lastContact")) {
      const m = String(v).match(/(\d{4})-(\d{2})-(\d{2})/);
      if (!m) continue;
      v = m[0];
    } else v = String(v);
    if (v === "" || v === undefined) continue;
    out[k] = FIELD_MAX[k] ? String(v).slice(0, FIELD_MAX[k]) : v;
  }
  return out;
}

function mapRow(obj) {
  const out = {};
  for (const [h, v] of Object.entries(obj)) {
    const field = HEADER_LOOKUP[h.toLowerCase().replace(/[^a-z0-9]/g, "")];
    if (field && v !== undefined && String(v).trim() !== "") out[field] = String(v).trim();
  }
  return out;
}

let importPlan = null;
function planImport(text) {
  importPlan = null;
  const box = $("import-preview");
  const go = $("import-go");
  if (!text.trim()) { box.replaceChildren(); go.disabled = true; return; }
  let rows;
  try { rows = parseCsvText(text); } catch (e) { rows = []; }
  const mapped = rows.map(mapRow).filter((r) => r.name || r.phone);
  if (!mapped.length) {
    box.replaceChildren(el("div", "pv-line pv-skip", "No usable rows — the first line must be a header (name, phone, …)."));
    go.disabled = true;
    return;
  }
  const byPhone = new Map(), byName = new Map();
  for (const l of state.leads.values()) {
    const p = phone10(l.phone); if (p) byPhone.set(p, l);
    const n = nameKey(l.name); if (n) byName.set(n, l);
  }
  const plan = [];
  for (const raw of mapped) {
    const r = sanitizeRow(raw);
    const p = phone10(r.phone);
    const hit = (p && byPhone.get(p)) || byName.get(nameKey(r.name));
    if (hit) {
      const fill = {};
      for (const [k, v] of Object.entries(r)) if (v && !hit[k]) fill[k] = v;
      plan.push({ kind: "enrich", lead: hit, patch: fill, row: r });
    } else {
      plan.push({ kind: "create", row: r });
    }
  }
  const creates = plan.filter((x) => x.kind === "create").length;
  const enrich = plan.filter((x) => x.kind === "enrich" && Object.keys(x.patch).length).length;
  const skips = plan.filter((x) => x.kind === "enrich" && !Object.keys(x.patch).length).length;

  box.replaceChildren();
  const line = el("div", "pv-line");
  line.innerHTML = "<strong>" + mapped.length + " rows parsed</strong> — "
    + '<span class="pv-new">' + creates + " new</span> · "
    + '<span class="pv-enrich">' + enrich + " enriched</span> · "
    + '<span class="pv-skip">' + skips + " already complete</span>";
  box.appendChild(line);
  const sample = el("div", "pv-rows");
  plan.slice(0, 12).forEach((x) => {
    sample.appendChild(el("div", "",
      (x.kind === "create" ? "+ new: " : "↺ " + (Object.keys(x.patch).length ? "enrich: " : "skip: "))
      + (x.row.name || x.row.phone || "(no name)")));
  });
  box.appendChild(sample);
  importPlan = plan;
  go.disabled = false;
  go.textContent = "Import " + creates + " new" + (enrich ? " · enrich " + enrich : "");
}

async function runImport() {
  if (!importPlan) return;
  const go = $("import-go");
  go.disabled = true;
  let made = 0, enriched = 0, failed = 0;
  const total = importPlan.length;
  for (let i = 0; i < importPlan.length; i++) {
    const x = importPlan[i];
    go.textContent = "Importing " + (i + 1) + "/" + total + "…";
    try {
      if (x.kind === "create") {
        const r = await fetch(HOST + "/api/admin/crm/leads", {
          method: "POST",
          credentials: "include",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ source: "csv import", ...x.row }),
        });
        if (!r.ok) throw new Error("HTTP " + r.status);
        const { id } = await r.json();
        state.leads.set(id, { id, stage: "new", priority: "normal", source: "csv import", ...x.row });
        made++;
      } else if (Object.keys(x.patch).length) {
        const r = await patchRequest(x.lead.id, x.patch);
        if (!r.ok) throw new Error("HTTP " + r.status);
        Object.assign(x.lead, x.patch);
        enriched++;
      }
    } catch (e) { failed++; }
  }
  store(CACHE_KEY, { ts: Date.now(), leads: [...state.leads.values()] });
  renderAll();
  $("import-dialog").close();
  importPlan = null;
  toast("Imported " + made + " new · enriched " + enriched + (failed ? " · " + failed + " failed" : ""), failed > 0);
}

// ---- export -------------------------------------------------------------------------
function exportCsv() {
  const rows = visibleLeads();
  const cols = ["name", "business", "profession", "city", "phone", "instagram", "website", "linkedin", "practo", "email", "facebook", "rating", "digitalGap", "pitch", "stage", "priority", "value", "nextFollowUp", "lastContact", "notes", "source"];
  const q = (v) => '"' + String(v ?? "").replace(/"/g, '""') + '"';
  const lines = [cols.map(q).join(",")];
  for (const l of rows) lines.push(cols.map((c) => q(l[c])).join(","));
  const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "nanonetes-leads-" + todayISO() + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast(rows.length + " leads exported.");
}

// ---- new lead -------------------------------------------------------------------------
async function newLead() {
  try {
    const r = await fetch(HOST + "/api/admin/crm/leads", {
      method: "POST",
      credentials: "include",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Untitled lead", stage: "new", priority: "normal", source: "manual" }),
    });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const { id } = await r.json();
    state.leads.set(id, { id, name: "Untitled lead", stage: "new", priority: "normal", source: "manual" });
    clearFilters();
    openDrawer(id);
    cursor = { id, colId: "lead" };
    renderTable();
    toast("Lead created — name it, stage it, work it.");
  } catch (e) { toast("Could not create: " + e.message, true); }
}

// ---- wiring ------------------------------------------------------------------------------
$("crm-search").addEventListener("input", (e) => { state.f.q = e.target.value.trim(); state.shown = PAGE; renderAll(); });
$("filter-stage").addEventListener("change", (e) => { state.f.stage = e.target.value; state.shown = PAGE; renderAll(); });
$("filter-priority").addEventListener("change", (e) => { state.f.priority = e.target.value; state.shown = PAGE; renderAll(); });
$("filter-city").addEventListener("change", (e) => { state.f.city = e.target.value; state.shown = PAGE; renderAll(); });
$("filter-due").addEventListener("change", (e) => { state.f.due = e.target.checked; state.shown = PAGE; renderAll(); });
$("crm-clear").addEventListener("click", clearFilters);
$("view-table").addEventListener("click", () => setView("table"));
$("view-pipeline").addEventListener("click", () => setView("pipeline"));
function setView(v) {
  state.view = v;
  $("view-table").classList.toggle("is-active", v === "table");
  $("view-pipeline").classList.toggle("is-active", v === "pipeline");
  $("view-table").setAttribute("aria-selected", String(v === "table"));
  $("view-pipeline").setAttribute("aria-selected", String(v === "pipeline"));
  renderAll();
}
$("load-more").addEventListener("click", () => { state.shown += PAGE; renderTable(); });
let resizeTimer = 0;
window.addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { if (state.admin && state.view === "table") renderTable(); }, 150); });
$("btn-columns").addEventListener("click", (e) => { e.stopPropagation(); togglePanel(); });
$("btn-density").addEventListener("click", toggleDensity);
$("btn-export").addEventListener("click", exportCsv);
$("btn-new").addEventListener("click", newLead);
$("btn-import").addEventListener("click", () => { planImport($("import-text").value); $("import-dialog").showModal(); });
$("import-file").addEventListener("change", async (e) => {
  const f = e.target.files && e.target.files[0];
  if (!f) return;
  $("import-text").value = await f.text();
  planImport($("import-text").value);
});
$("import-text").addEventListener("input", (e) => planImport(e.target.value));
$("import-go").addEventListener("click", runImport);
$("import-close").addEventListener("click", () => $("import-dialog").close());
$("confirm-yes").addEventListener("click", () => { $("confirm-dialog").close(); if (confirmResolve) confirmResolve(true); });
$("confirm-no").addEventListener("click", () => { $("confirm-dialog").close(); if (confirmResolve) confirmResolve(false); });
$("confirm-dialog").addEventListener("close", () => { if (confirmResolve) { confirmResolve(false); confirmResolve = null; } });

window.NN_AUTH.onAuth(() => load());
