#!/usr/bin/env node
/**
 * Section registry generator (B5) — scans every therapist site for each
 * `<section id>` under `<main>`, nested-section-safe (depth-aware span walk).
 * Produces roster/sections-registry.json: stable per-site inventories.
 *
 * Modes:
 *   node scripts/section-registry.mjs            regenerate the registry
 *   node scripts/section-registry.mjs --check    drift gate: exit 1 + report if
 *                                                the sites no longer match the
 *                                                stored registry (ids drift is
 *                                                an error to REPORT, never to
 *                                                silently auto-fix)
 *
 * The registry is an inventory only — hidden state lives in the site files'
 * comment markers, never here. One source of truth per fact.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const CHECK = process.argv.includes("--check");
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const ROSTER_PATH = join(ROOT, "roster", "sites.json");
const OUTPUT_PATH = join(ROOT, "roster", "sections-registry.json");
const THERAPISTS_PATH = join(ROOT, "public", "therapists");

const decodeEntities = (s) => s
  .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
  .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, " ");

function scanSite(html) {
  const main = html.match(/<main[^>]*>([\s\S]*)<\/main>/i);
  if (!main) return { sections: [], noMain: true };
  const mainHtml = main[1];
  const sections = [];
  const openRe = /<section\b/gi;
  let m;
  while ((m = openRe.exec(mainHtml)) !== null) {
    const tagEnd = mainHtml.indexOf(">", m.index);
    if (tagEnd === -1) break;
    const tag = mainHtml.slice(m.index, tagEnd + 1);
    const id = (tag.match(/\bid\s*=\s*(['"])(.*?)\1/i) || [])[2];
    // walk to the matching close, counting nested <section> opens
    let depth = 1;
    const walkRe = /<section\b|<\/section/gi;
    walkRe.lastIndex = tagEnd + 1;
    let t;
    while ((t = walkRe.exec(mainHtml)) !== null) {
      depth += t[0].toLowerCase().startsWith("<section") ? 1 : -1;
      if (depth === 0) {
        const closeEnd = mainHtml.indexOf(">", t.index);
        const inner = mainHtml.slice(tagEnd + 1, closeEnd === -1 ? undefined : closeEnd);
        const title = (inner.match(/<h[1-6][^>]*>([^<]+)<\/h[1-6]>/i) || [])[1];
        if (id) sections.push({ id, title: title ? decodeEntities(title.trim()) : null, order: sections.length });
        break;
      }
    }
  }
  return { sections, noMain: false };
}

const rosterData = JSON.parse(readFileSync(ROSTER_PATH, "utf8"));
const registry = {};
let totalSections = 0;
const warnings = [];

for (const site of rosterData.therapists) {
  const slug = site.slug;
  try {
    const html = readFileSync(join(THERAPISTS_PATH, slug, "index.html"), "utf8");
    const { sections, noMain } = scanSite(html);
    if (noMain) warnings.push(`${slug}: no <main>`);
    registry[slug] = { site: `${slug}.nanonetes.com`, slug, sections };
    totalSections += sections.length;
    const dup = sections.map((s) => s.id).filter((id, i, a) => a.indexOf(id) !== i);
    if (dup.length) warnings.push(`${slug}: duplicate section ids ${[...new Set(dup)].join(", ")}`);
  } catch (e) {
    warnings.push(`${slug}: FAILED — ${e.message}`);
  }
}

if (CHECK) {
  const stored = JSON.parse(readFileSync(OUTPUT_PATH, "utf8"));
  const fresh = JSON.stringify({ sites: Object.fromEntries(Object.entries(registry).map(([k, v]) => [k, { site: v.site, slug: v.slug, sections: v.sections }])) });
  const old = JSON.stringify({ sites: Object.fromEntries(Object.entries(stored.sites).map(([k, v]) => [k, { site: v.site, slug: v.slug, sections: v.sections }])) });
  if (fresh === old) {
    console.log(`drift-check clean: ${Object.keys(registry).length} sites, ${totalSections} sections match the stored registry.`);
    process.exit(0);
  }
  console.error(`REGISTRY DRIFT — the sites no longer match ${"roster/sections-registry.json"}. Report it; never auto-fix.`);
  for (const slug of Object.keys(registry).sort()) {
    const a = JSON.stringify(registry[slug].sections);
    const b = JSON.stringify(stored.sites[slug]?.sections);
    if (a !== b) console.error(`  ${slug}: ${registry[slug].sections.length} now vs ${stored.sites[slug]?.sections.length ?? 0} stored`);
  }
  process.exit(1);
}

for (const w of warnings) console.warn(`WARN: ${w}`);
const output = { _doc: "section-registry-v1 — inventory of <section id> under <main>, nested-safe; hidden state lives in site-file markers, not here", _version: 2, generatedAt: new Date().toISOString(), sites: registry };
writeFileSync(OUTPUT_PATH, JSON.stringify(output, null, 2) + "\n");
console.log(`Wrote ${OUTPUT_PATH}: ${Object.keys(registry).length} sites, ${totalSections} sections total.`);
