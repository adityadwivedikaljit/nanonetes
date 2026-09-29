#!/usr/bin/env node
/**
 * Section registry generator (B5) — scans 33 therapist sites for every `<section id>` under `<main>`.
 * Produces roster/sections-registry.json with stable per-site inventories; treat drift as an error.
 * Usage: deno run --allow-read=. --allow-write=roster scripts/section-registry.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const ROSTER_PATH = join(ROOT, "roster", "sites.json");
const OUTPUT_PATH = join(ROOT, "roster", "sections-registry.json");
const THERAPISTS_PATH = join(ROOT, "public", "therapists");

const rosterData = JSON.parse(readFileSync(ROSTER_PATH, "utf8"));
const therapistSites = rosterData.therapists;

const registry = {};
let totalSections = 0;

for (const site of therapistSites) {
  const slug = site.slug;
  const indexPath = join(THERAPISTS_PATH, slug, "index.html");
  try {
    const html = readFileSync(indexPath, "utf8");
    
    // Extract content between <main...> and </main>
    const mainMatch = html.match(/<main[^>]*>([\s\S]*)<\/main>/i);
    if (!mainMatch) {
      console.warn(`WARN: ${slug} has no <main>`);
      continue;
    }
    const mainHtml = mainMatch[1];
    
    // Match all <section...> tags under main and collect ids
    let pos = 0;
    while (pos < mainHtml.length) {
      const tagStart = mainHtml.indexOf("<section", pos);
      if (tagStart === -1) break;
      
      const tagEnd = mainHtml.indexOf(">", tagStart);
      if (tagEnd === -1) { pos = tagStart + 1; continue; }
      
      const tagContent = mainHtml.substring(tagStart, tagEnd + 1);
      const idMatch = tagContent.match(/\bid\s*=\s*['"]([^'"]+)['"]/i);
      if (idMatch) {
        const id = idMatch[1];
        
        // Find first h1/h2/h3 in this section by finding </section>
        let closeTagPos = mainHtml.indexOf("</section", tagEnd);
        if (closeTagPos !== -1) {
          const sectionInner = mainHtml.substring(tagEnd + 1, closeTagPos);
          const titleMatch = sectionInner.match(/<h[1-6][^>]*>([^<]+)<\/h[1-6]>/i);
          const title = titleMatch ? titleMatch[1].trim() : null;
          
          registry[slug] = registry[slug] || { site: `${slug}.nanonetes.com`, slug, sections: [] };
          registry[slug].sections.push({ id, title, order: registry[slug].sections.length });
          totalSections++;
        }
      }
      
      pos = tagEnd + 1;
    }
    
    registry[slug] = registry[slug] || { site: `${slug}.nanonetes.com`, slug, sections: [] };
  } catch (e) {
    console.warn(`WARN: ${slug} failed: ${e.message}`);
  }
}

const output = { _doc: "section-registry-v1", _version: 1, generatedAt: new Date().toISOString(), sites: registry };
writeFileSync(OUTPUT_PATH, JSON.stringify(output, null, 2) + "\n");

console.log(`Wrote ${OUTPUT_PATH}: ${Object.keys(registry).length} sites, ${totalSections} sections total.`);