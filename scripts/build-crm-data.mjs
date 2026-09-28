// Compiles the CRM dataset for /api/admin/crm/leads (CEO item E4/A6).
// Reads: data/master-leads.csv, data/leads-psychologists.csv,
//        roster/sites.json (platform-built), aside/aside-subs.json (standalone-built).
// Writes: workers/api/src/data/leads-crm.js  (regenerable; never in public/ —
//         lead phones must not ship in any public bundle).
// Priority law (CEO 2026-09-28): website built (platform) = highest;
// website built (standalone/aside) = high; verified lead = high;
// deferred/duplicate = medium; everything else by warmth.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function parseCsv(path) {
  const text = readFileSync(path, "utf8").replace(/^\uFEFF/, "");
  const lines = [];
  let row = "", inQ = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQ) {
      if (ch === '"' && text[i + 1] === '"') { row += '"'; i++; }
      else if (ch === '"') inQ = false;
      else row += ch;
    } else if (ch === '"') inQ = true;
    else if (ch === "\n") { lines.push(row); row = ""; }
    else if (ch !== "\r") row += ch;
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
  const header = split(lines[0]);
  return lines.slice(1).filter(Boolean).map((l) => {
    const cells = split(l);
    const o = {};
    header.forEach((h, i) => (o[h] = cells[i] ?? ""));
    return o;
  });
}

const clean = (s) => (s || "").toString().trim();
const digits = (s) => clean(s).replace(/[^0-9]/g, "");
const normPhone = (s) => {
  const d = digits(s);
  if (!d) return "";
  if (d.length === 10) return "91" + d;
  return d;
};

const master = parseCsv(join(root, "data", "master-leads.csv"));
const psych = parseCsv(join(root, "data", "leads-psychologists.csv"));
const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8"));
const asideDoc = JSON.parse(readFileSync(join(root, "aside", "aside-subs.json"), "utf8"));
const aside = asideDoc.sites || [];

// name-based matcher to link leads → built sites
const key = (s) => clean(s).toLowerCase().replace(/[^a-z]/g, "");
const rosterByName = new Map();
for (const t of roster.therapists) rosterByName.set(key(t.name), t);


const leads = [];
const idOf = (name, phone) => {
  let h = 5381;
  const s = (name + "|" + phone).toLowerCase();
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return "L" + h.toString(36);
};
const seenPhone = new Set();
const seenKey = new Set();

const push = (l) => {
  const k = key(l.name) + "|" + normPhone(l.phone).slice(-10);
  if (!l.name || seenKey.has(k)) return;
  if (normPhone(l.phone) && seenPhone.has(normPhone(l.phone))) return;
  seenKey.add(k);
  if (normPhone(l.phone)) seenPhone.add(normPhone(l.phone));
  leads.push(l);
};

// 1) platform-built sites first (they are leads whose fate is sealed: built)
for (const t of roster.therapists) {
  const lead = {
    id: idOf(t.name || "", normPhone(t.phone || "")),
    name: t.name, profession: t.specialty || "Psychologist", city: (t.specialty || "").split("·").pop().trim(),
    phone: "", instagram: "", website: "https://" + t.sub + ".nanonetes.com",
    source: "roster (platform)", state: "website built", priority: "highest",
    socials: ["https://" + t.sub + ".nanonetes.com"], siteUrl: "https://" + t.sub + ".nanonetes.com",
    verification: "site live", remarks: t.tagline || "",
  };
  push(lead);
}

// 2) standalone/aside sites (cash cows — built, off-platform)
for (const a of aside) {
  push({
    name: clean(a.name || a.slug).replace(/-/g, " "), profession: a.profession || "Non-psych (aside)",
    city: a.city || "", phone: "", instagram: "", website: "https://" + a.slug + ".nanonetes.com",
    source: "aside (standalone)", state: "website built (standalone)", priority: "high",
    socials: ["https://" + a.slug + ".nanonetes.com"], siteUrl: "https://" + a.slug + ".nanonetes.com",
    verification: "site staged (A13 deploy)", remarks: "",
  });
}

// 3) psych pipeline (verified/deferred live here)
for (const r of psych) {
  const isBuilt = /verified/.test(clean(r.identity_verification)) &&
    rosterByName.get(key(r.name)) !== undefined;
  push({
    id: idOf(r.name || "", normPhone(r.phone || "")),
    name: r.name, profession: r.profession, city: r.city, phone: r.phone,
    instagram: r.instagram, website: r.website, source: "psych pipeline",
    state: isBuilt ? "website built" : clean(r.identity_verification) || "deferred",
    priority: isBuilt ? "highest" : /verified/.test(clean(r.identity_verification)) ? "high" : "medium",
    socials: [r.instagram, r.website].filter(Boolean),
    verification: clean(r.identity_verification), remarks: clean(r.verification_evidence),
  });
}

// 4) the master list (warm ocean)
for (const r of master) {
  const built = clean(r.stage) === "website built";
  push({
    id: idOf(r.name || "", normPhone(r.phone || "")),
    name: r.name, profession: r.profession, city: r.city, phone: r.phone,
    instagram: r.instagram, website: r.website, source: clean(r.source) || "master",
    state: built ? "website built" : clean(r.stage) || "lead",
    priority: built ? "high" : /warm/.test(clean(r.stage)) ? "medium" : "low",
    socials: [r.instagram, r.website].filter(Boolean),
    verification: "", remarks: clean(r.remarks || ""),
  });
}

const order = { highest: 0, high: 1, medium: 2, low: 3 };
leads.sort((a, b) => (order[a.priority] ?? 9) - (order[b.priority] ?? 9) || a.name.localeCompare(b.name));

const summary = {
  total: leads.length,
  byPriority: leads.reduce((m, l) => ((m[l.priority] = (m[l.priority] || 0) + 1), m), {}),
  byState: leads.reduce((m, l) => ((m[l.state] = (m[l.state] || 0) + 1), m), {}),
};

const out = `// GENERATED by scripts/build-crm-data.mjs — do not edit by hand.
// Served ONLY through /api/admin/crm/leads (admin-claim gated). Never public.
export const CRM_LEADS = ${JSON.stringify({ generatedAt: new Date().toISOString(), summary, leads }, null, 0)};
`;
writeFileSync(join(root, "workers", "api", "src", "data", "leads-crm.js"), out);
console.log("CRM dataset:", summary.total, "leads →", JSON.stringify(summary.byPriority));
