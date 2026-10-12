// Compiles the CRM dataset for /api/admin/crm/leads (CEO item E4/A6 → the
// 2026-10-01 sales-ops rewrite: one ocean, every source, zero duplicates).
// Reads: data/master-leads.csv, data/leads-psychologists.csv,
//        data/ai-studio-code.csv, data/with-instagram-leads.csv,
//        roster/sites.json (platform-built), aside/aside-subs.json (standalone-built).
// Writes: workers/api/src/data/leads-crm.js  (regenerable; never in public/ —
//         lead phones must not ship in any public bundle).
//
// Dedupe law: identity = first occurrence (phone last-10, else name key);
// later rows that match NEVER create a second lead — they enrich the existing
// one by filling only its empty fields. So the GMap harvest can attach pitch
// strategy to a lead the master list already owns, and vice versa.
//
// Stage + priority enums come from shared/enums.ts (Phase 3: the compiler and
// the worker now share ONE vocabulary). TypeScript since Phase 3 (2026-10-02);
// output proven content-identical to the .mjs original (reports/015).
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { LEAD_STAGE_RANK, type LeadStage } from "../shared/enums.ts";
import { LEAD_PRIORITIES, type LeadPriority } from "../shared/models/lead.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

type Cell = Record<string, string>;

function parseCsv(path: string): Cell[] {
  const text = readFileSync(path, "utf8").replace(/^\uFEFF/, "");
  // Pass 1 assembles physical lines, PRESERVING quote chars — quotes toggle
  // inQ only to decide whether a newline is a row break. Stripping them here
  // (the old bug) left quoted commas naked to the splitter and shifted fields
  // ("Greater Kailash 1, New Delhi (recovered)" → city + phone garbage).
  const lines: string[] = [];
  let row = "", inQ = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      row += ch;
      if (inQ && text[i + 1] === '"') row += ch, i++; // escaped quote, stays
      else inQ = !inQ;
    } else if (ch === "\n") {
      if (inQ) row += " "; // newline inside a quoted value — one value, not two rows
      else { lines.push(row); row = ""; }
    } else if (ch !== "\r" || inQ) row += ch;
  }
  if (row) lines.push(row);
  const split = (l: string): string[] => {
    const out: string[] = []; let f = "", q = false;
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
  const header = split(lines[0] ?? "");
  return lines.slice(1).filter(Boolean).map((l) => {
    const cells = split(l);
    const o: Cell = {};
    header.forEach((h, i) => (o[h] = cells[i] ?? ""));
    return o;
  });
}

const clean = (s: unknown) => (s ?? "")
  .toString()
  .replace(/&#x27;|&#39;/g, "'")
  .replace(/&quot;/g, '"')
  .replace(/&amp;/g, "&")
  .replace(/\s+/g, " ")
  .trim();
const junk = (s: unknown) => (!s || /^%s/.test(String(s)) ? "" : String(s)); // spreadsheet artifacts like "%s1.00"
const digits = (s: unknown) => clean(s).replace(/[^0-9]/g, "");
const normPhone = (s: unknown) => {
  const d = digits(s);
  if (!d) return "";
  if (d.length === 10) return "91" + d;
  return d;
};
const key = (s: unknown) => clean(s).toLowerCase().replace(/[^a-z]/g, "");

// stage normalization — old CRM free-text → the pipeline enum (typed)
function normStage(raw: unknown, built: boolean): LeadStage {
  const s = clean(raw).toLowerCase();
  if (built) return "built";
  if (/pay/.test(s)) return "paying";
  if (/lost|dead|no answer|rejected/.test(s)) return "lost";
  if (/negotiat|scop|price|quote/.test(s)) return "negotiating";
  if (/queued|warm|repli/.test(s)) return "queued"; // the harvest sheets said "warm" — same meaning, one vocabulary
  if (/contact|pitch|reach|messag|sent/.test(s)) return "contacted";
  return "new";
}
function normPriority(raw: unknown): LeadPriority {
  const s = clean(raw).toLowerCase();
  if (/^(high|higgest|highest|1)$/.test(s)) return "high";
  if (/^low|3$/.test(s)) return "low";
  return "normal";
}

const idOf = (name: unknown, phone: unknown) => {
  let h = 5381;
  const s = (String(name) + "|" + String(phone)).toLowerCase();
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return "L" + h.toString(36);
};

interface LeadRow {
  id: string;
  name: string;
  stage: LeadStage;
  priority: LeadPriority;
  source: string;
  notes: string;
  phone: string;
  website: string;
  [field: string]: unknown;
}

// ---- the ocean: dedupe + enrichment -------------------------------------
const leads: LeadRow[] = [];
const byPhone = new Map<string, LeadRow>(); // 10-digit → lead
const byName = new Map<string, LeadRow>();  // name key → lead
const EMPTY = {
  business: "", profession: "", city: "", rating: "", phone: "", instagram: "",
  website: "", facebook: "", linkedin: "", practo: "", email: "", digitalGap: "", pitch: "", notes: "",
};

// defense in depth: a phone that isn't digits is a parse shift — refuse it,
// keep the text as a note so nothing is silently lost.
const safePhone = (s: unknown) => (/^[0-9+ ]+$/.test(clean(s)) ? clean(s) : "");

function absorb(l: Record<string, unknown>): LeadRow {
  if (l.phone && !safePhone(l.phone)) {
    if (l.phone) l.notes = [l.notes, "unparsed phone text: " + l.phone].filter(Boolean).join(" · ");
    l.phone = "";
  }
  // identity: name + whatever phone we have at this point
  const p10 = normPhone(l.phone).slice(-10);
  const hit = (p10 && byPhone.get(p10)) || byName.get(key(l.name));
  if (hit) {
    // capture the phone BEFORE the fill loop — the fill would set hit.phone
    // first and the !hit.phone guard would then never fire (self-clobber)
    const incomingPhone = l.phone && !hit.phone ? l.phone as string : "";
    for (const [f, v] of Object.entries(l)) {
      if (f === "id" || f === "stage" || f === "priority" || f === "source") continue;
      if (v && !hit[f]) hit[f] = v;
    }
    if (incomingPhone) {
      const np = normPhone(incomingPhone).slice(-10);
      if (np && !byPhone.has(np)) { byPhone.set(np, hit); hit.phone = incomingPhone; }
    }
    return hit;
  }
  // rows are assembled from loose CSV fields; the shape contract is the seed schema
  const lead = { id: idOf(l.name, normPhone(l.phone)), ...EMPTY, ...l } as unknown as LeadRow;
  leads.push(lead);
  byName.set(key(lead.name), lead);
  const np = normPhone(lead.phone).slice(-10);
  if (np) byPhone.set(np, lead);
  return lead;
}

// 1) platform-built sites — the fate of these leads is sealed: built.
// Their phone lives in the product itself: every site displays the
// practitioner's own WhatsApp (gate-verified content). Read it from our
// own built HTML via the canonical sub→folder map — never invent numbers.
const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8")) as {
  therapists: { name: string; specialty?: string; tagline?: string; sub: string }[];
};
const { SITES: SUB_TO_FOLDER } = await import("file://" + join(root, "roster", "site-map.js")) as { SITES: Record<string, string> };
const sitePhone = (sub: string) => {
  const folder = SUB_TO_FOLDER[sub];
  const file = folder && join(root, "public", "therapists", folder, "index.html");
  if (!file || !existsSync(file)) return "";
  const m = readFileSync(file, "utf8").match(/wa\.me\/(\d{10,13})/);
  if (!m) return "";
  const d = m[1] ?? "";
  return d.length === 12 && d.startsWith("91") ? d.slice(2) : d;
};
for (const t of roster.therapists) {
  absorb({
    name: t.name, profession: t.specialty || "Psychologist",
    city: junk((t.specialty || "").split("·").pop()?.trim()),
    phone: sitePhone(t.sub),
    website: "https://" + t.sub + ".nanonetes.com",
    source: "roster (platform)", stage: "built", priority: "high",
    notes: t.tagline || "",
  });
}

// 2) standalone/aside sites — cash cows, built off-platform.
// Their phones live in sales/aside-pitches/LEAD-MAP.md (slug-keyed, researched
// during the pitch wave) — joined here by slug, because the manifests never
// carried contact data and 19 built sites sat phoneless for no reason.
const asideDoc = JSON.parse(readFileSync(join(root, "aside", "aside-subs.json"), "utf8")) as {
  sites?: { slug: string; name?: string; profession?: string; city?: string }[];
};
const leadMapRows = (() => {
  const map = new Map<string, { slug: string; business: string; phone: string; city: string; instagram: string; digitalGap: string }>();
  let inTable = false;
  for (const raw of readFileSync(join(root, "..", "sales", "aside-pitches", "LEAD-MAP.md"), "utf8").split("\n")) {
    const line = raw.trim();
    if (line.startsWith("| slug |")) { inTable = true; continue; }
    if (!inTable || !line.startsWith("|")) continue;
    const cells = line.split("|").map((c) => c.trim());
    if (cells.length < 7 || cells[1] === "slug" || /^-+$/.test(cells[1] || "-")) continue;
    const dash = (v: string | undefined) => (v === "—" || v === "-" ? "" : v ?? "");
    map.set(cells[1] ?? "", { slug: cells[1] ?? "", business: dash(cells[2]), phone: dash(cells[3]), city: dash(cells[4]), instagram: dash(cells[5]), digitalGap: dash(cells[6]) });
  }
  return map;
})();
for (const a of asideDoc.sites || []) {
  const lm = leadMapRows.get(a.slug) || { slug: a.slug, business: "", phone: "", city: "", instagram: "", digitalGap: "" };
  absorb({
    name: clean(lm.business || a.name || a.slug).replace(/-/g, " "), profession: a.profession || "Non-psych (aside)",
    city: junk(lm.city || a.city || ""), phone: lm.phone || "",
    instagram: lm.instagram ? "https://instagram.com/" + lm.instagram.replace(/^@/, "") : "",
    digitalGap: junk(lm.digitalGap || ""),
    website: "https://" + a.slug + ".nanonetes.com",
    source: "aside (standalone)", stage: "built", priority: "normal",
  });
}

// 3) psych pipeline (verified clinicians awaiting outreach)
const rosterByName = new Map(roster.therapists.map((t) => [key(t.name), t]));
for (const r of parseCsv(join(root, "data", "leads-psychologists.csv"))) {
  const built = rosterByName.has(key(r.name));
  const verification = clean(r.identity_verification);
  absorb({
    name: r.name, profession: r.profession, city: junk(r.city), phone: clean(r.phone),
    instagram: clean(r.instagram), website: clean(r.website),
    source: "psych pipeline",
    stage: normStage(verification, built),
    priority: built ? "high" : /verified/.test(verification) ? "high" : "normal",
    notes: [verification && "verification: " + verification, clean(r.verification_evidence)]
      .filter(Boolean).join(" · ").slice(0, 500),
  });
}

// 4) the master list — the operational queued ocean (358)
for (const r of parseCsv(join(root, "data", "master-leads.csv"))) {
  const built = clean(r.stage) === "website built";
  absorb({
    name: r.name, profession: r.profession, city: junk(r.city), phone: clean(r.phone),
    instagram: clean(r.instagram), website: clean(r.website),
    source: clean(r.source) || "master",
    stage: normStage(r.stage, built),
    priority: normPriority(built ? "high" : r.priority),
    notes: clean(r.remarks).slice(0, 500),
  });
}

// 5) the GMap harvest — curated targets with digital gap + pitch strategy
for (const r of parseCsv(join(root, "data", "ai-studio-code.csv"))) {
  absorb({
    name: r["Target Name"], business: clean(r["Business Name"]), profession: clean(r["Niche"]),
    city: junk(r["Location"]), rating: clean(r["Rating"]), phone: clean(r["Phone/WhatsApp"]),
    digitalGap: junk(r["Digital Gap"]), pitch: clean(r["Pitch Strategy"]),
    source: "gmap harvest", stage: "new", priority: "high",
  });
}

// 6) the Instagram harvest — gap-tagged social-first leads
for (const r of parseCsv(join(root, "data", "with-instagram-leads.csv"))) {
  absorb({
    name: r["Name/Business"], profession: clean(r["Niche"]), city: junk(r["City"]),
    phone: clean(r["WhatsApp Phone"]), instagram: clean(r["Instagram Link"]),
    digitalGap: junk(r["Digital Gap"]),
    source: "instagram harvest", stage: "new", priority: "normal",
  });
}

// 7) the gemini research export — per-lead research rows with direct clinic
// mobiles ("verify on call" flag in the source). Enrichment only: joins by
// phone/name and fills what earlier sources lack; column 6 is spreadsheet-
// mangled number soup and is deliberately ignored.
const geminiText = readFileSync(join(root, "..", "gemini-export-2026-09-07.md"), "utf8");
const parseCsvText = (text: string): Record<string, string>[] => {
  const lines: string[] = [];
  let row = "", inQ = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      row += ch;
      if (inQ && text[i + 1] === '"') { row += ch; i++; }
      else inQ = !inQ;
    } else if (ch === "\n") {
      if (inQ) row += " ";
      else { lines.push(row); row = ""; }
    } else if (ch !== "\r" || inQ) row += ch;
  }
  if (row) lines.push(row);
  const split = (l: string): string[] => {
    const out: string[] = []; let f = "", q = false;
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
    return out.map((x) => x.trim());
  };
  return lines.filter(Boolean).map((l) => {
    const cells = split(l);
    const o: Record<string, string> = {};
    cells.forEach((c, i) => (o[i] = c));
    return o;
  });
};
for (const r of parseCsvText(geminiText)) {
  if (!/^\d+$/.test(clean(r[0]) || "")) continue;   // only the numbered research rows
  const phone1 = digits(clean(r[5]));
  if (!clean(r[1]) || phone1.length < 10) continue;
  absorb({
    name: clean(r[1]), city: junk(r[3]), profession: clean(r[4]),
    phone: clean(r[5]),
    source: "gemini research", stage: "new", priority: "normal",
  });
}

// ---- reconciliation pass: reunite leads the sources split ----------------
// The queued master named people one way ("Bridal Makeup Artist | Delhi
// (@makeoversbyarzoo)"), the build records another ("Bridal Makeup Artist
// (Delhi)") — so one twin held the phone and the other the site URL.
// Merge rules, tightest first:
//   a. same nanonetes website   → same lead, unconditional (URL = identity)
//   b. complementary (exactly one has a nn site) AND the shorter name's token
//      set is contained in the longer's (≥2 significant tokens, honorifics
//      dropped) → same lead. Fills empties only; never overwrites.
const HONORIFICS = new Set(["dr", "mr", "mrs", "ms", "md", "prof"]);
const nameTokens = (name: unknown) =>
  new Set(
    clean(name)
      .toLowerCase()
      .split(/[^a-z]+/)
      .filter((t) => t.length >= 3 && !HONORIFICS.has(t))
  );
const GARBAGE = ["&#x27;", "demonstration site", "pending confirmation", " - edit", "– edit"];
const nameIsGarbage = (n: unknown) => GARBAGE.some((g) => clean(n).toLowerCase().includes(g));
const hasNnSite = (l: LeadRow) => /nanonetes\.com/i.test(l.website || "");

const ALIASES = JSON.parse(readFileSync(join(root, "data", "lead-aliases.json"), "utf8")) as { pairs?: [string, string][] };

function reconcile(): void {
  const parent = new Map(leads.map((l) => [l.id, l.id])); // id → id (never mix id with index)
  const find = (x: string): string => (parent.get(x) === x ? x : (parent.set(x, find(parent.get(x) as string)), parent.get(x) as string));
  const union = (a: string, b: string) => { const ra = find(a), rb = find(b); if (ra !== rb) parent.set(rb, ra); };

  // a0. declared aliases (data/lead-aliases.json — reviewed pairs, not guesses)
  for (const [aName, bName] of ALIASES.pairs || []) {
    const a = leads.find((l) => l.name === aName) || leads.find((l) => l.name.toLowerCase() === aName.toLowerCase());
    const b = leads.find((l) => l.name === bName) || leads.find((l) => l.name.toLowerCase() === bName.toLowerCase());
    if (a && b && a !== b) {
      if (process.env.NN_DEBUG) console.log("  alias:", a.name, "<->", b.name);
      union(a.id, b.id);
    }
  }

  // a. identical nanonetes website
  const bySite = new Map<string, LeadRow>();
  for (const l of leads) {
    if (!hasNnSite(l)) continue;
    const k = l.website.replace(/\/+$/, "").toLowerCase();
    if (bySite.has(k)) {
      const first = bySite.get(k) as LeadRow;
      if (process.env.NN_DEBUG) console.log("  same-site:", first.name, "<->", l.name);
      union(first.id, l.id);
    } else bySite.set(k, l);
  }
  // b. complementary + token containment. A lone distinctive token also
  //    merges ("PsychLine" ↔ "PsychLine.in") when it appears in ≤2 leads
  //    globally — "gupta"/"megha" appear everywhere and stay alone.
  const info = leads.map((l) => ({ l, t: nameTokens(l.name), site: hasNnSite(l) }));
  for (let i = 0; i < info.length; i++) {
    for (let j = i + 1; j < info.length; j++) {
      const A = info[i] as (typeof info)[number], B = info[j] as (typeof info)[number]; // i,j < info.length by loop bounds
      if (A.site === B.site) continue;                    // not complementary
      const [small, big] = A.t.size <= B.t.size ? [A.t, B.t] : [B.t, A.t];
      // containment: the shorter name is fully inside the longer (≥2 tokens)
      let contained = small.size >= 2;
      for (const t of small) if (contained && !big.has(t)) { contained = false; break; }
      if (!contained) continue;   // fuzzy token overlap merged wrong people three
                                  // times today — real aliases live in
                                  // data/lead-aliases.json instead (auditable)
      if (process.env.NN_DEBUG) console.log("  reconcile:", A.l.name, "<->", B.l.name, "| contained");
      union(A.l.id, B.l.id);
    }
  }

  const groups = new Map<string, LeadRow[]>();
  for (const l of leads) {
    const r = find(l.id);
    if (!groups.has(r)) groups.set(r, []);
    groups.get(r)?.push(l);
  }
  const out: LeadRow[] = [];
  for (const group of groups.values()) {
    if (group.length === 1) { out.push(group[0] as LeadRow); continue; }
    // survivor: a clean-named row, preferring one that carries the site
    const sorted = group.slice().sort((x, y) => (nameIsGarbage(x.name) ? 1 : 0) - (nameIsGarbage(y.name) ? 1 : 0));
    const survivor = sorted[0] as LeadRow;
    for (const twin of group) {
      if (twin === survivor) continue;
      for (const [f, v] of Object.entries(twin)) {
        if (f === "id" || f === "source" || v === undefined) continue;
        if (v && !survivor[f]) survivor[f] = v;
        if (f === "phone" && v && !survivor.phone) survivor.phone = v as string;
      }
      survivor.notes = [survivor.notes, twin.notes].filter(Boolean).join(" · ").slice(0, 500);
      if (nameIsGarbage(survivor.name) && !nameIsGarbage(twin.name)) survivor.name = twin.name;
    }
    out.push(survivor);
  }
  leads.length = 0;
  leads.push(...out);
}
reconcile();

// rank orders live in shared/enums.ts — one vocabulary, compiler and consumer
leads.sort(
  (a, b) =>
    (LEAD_STAGE_RANK[a.stage] ?? 9) - (LEAD_STAGE_RANK[b.stage] ?? 9) ||
    (LEAD_PRIORITIES.indexOf(a.priority) - LEAD_PRIORITIES.indexOf(b.priority)) ||
    a.name.localeCompare(b.name)
);

// ---- W4 evidence gate: "built" must mean A SITE EXISTS FOR THIS PHONE -------
// The harvest CSVs carried their own "site built" flags; twelve of those rows
// say built while their phone appears in NO site we operate (checked across
// all roster + aside HTML wa.me links, 2026-10-09). Phantom builds inflate the
// SITES BUILT stat and strand the CRM's site editor on leads it cannot serve.
// A lead is built only when the fleet proves it: a nanonetes website on the
// row, or the row's phone inside a built site's WhatsApp links.
{
  const builtPhones = new Set<string>();
  const scanSite = (p: string): void => {
    if (!existsSync(p)) return;
    for (const m of readFileSync(p, "utf8").matchAll(/wa\.me\/(\d{10,13})/g)) {
      const d = m[1] ?? "";
      builtPhones.add(d.length === 12 && d.startsWith("91") ? d.slice(2) : d);
    }
  };
  for (const folder of readdirSync(join(root, "public", "therapists"))) scanSite(join(root, "public", "therapists", folder, "index.html"));
  for (const entry of readdirSync(join(root, "aside"), { withFileTypes: true })) {
    if (entry.isDirectory()) scanSite(join(root, "aside", entry.name, "index.html"));
  }
  const demoted: string[] = [];
  for (const l of leads) {
    if (l.stage !== "built") continue;
    const onOurDomain = /([a-z0-9-]+)\.nanonetes\.com/i.test(l.website || "");
    if (onOurDomain || builtPhones.has(normPhone(l.phone).slice(-10))) continue;
    l.stage = "queued";
    demoted.push(`${l.id} ${l.name || "(unnamed)"}`);
  }
  if (demoted.length) console.error(`[build-crm-data] PHANTOM BUILDS demoted to queued (no site carries their phone):\n  ${demoted.join("\n  ")}`);
}

// the no-duplicates gate (CEO: "no duplicates of course") — build fails loudly
// if any two leads share a phone. Trust nothing; assert the invariant.
const phoneSeen = new Map<string, LeadRow>();
for (const l of leads) {
  const p = normPhone(l.phone).slice(-10);
  if (!p) continue;
  if (phoneSeen.has(p)) throw new Error(`duplicate phone ${p}: "${l.name}" vs "${phoneSeen.get(p)?.name}"`);
  phoneSeen.set(p, l);
}

const summary = {
  total: leads.length,
  byStage: leads.reduce<Record<string, number>>((m, l) => ((m[l.stage] = (m[l.stage] || 0) + 1), m), {}),
  byPriority: leads.reduce<Record<string, number>>((m, l) => ((m[l.priority] = (m[l.priority] || 0) + 1), m), {}),
};

const out = `// GENERATED by scripts/build-crm-data.ts — do not edit by hand.
// Served ONLY through /api/admin/crm/leads (admin-claim gated). Never public.
export const CRM_LEADS = ${JSON.stringify({ generatedAt: new Date().toISOString(), summary, leads }, null, 0)};
`;
writeFileSync(join(root, "workers", "api", "src", "data", "leads-crm.js"), out);
console.log(
  "CRM dataset:", summary.total, "leads",
  "\n  byStage:", JSON.stringify(summary.byStage),
  "\n  byPriority:", JSON.stringify(summary.byPriority)
);
