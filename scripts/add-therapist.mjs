#!/usr/bin/env node
/**
 * Onboard a new clinician site onto the network.
 *
 *   node scripts/add-therapist.mjs <slug> <sub> "<Name>" "<Tagline>" "<Specialty>"
 *
 * e.g. node scripts/add-therapist.mjs ritika-verma ritika "Dr. Ritika Verma" \
 *        "The Quiet Room" "Clinical Psychologist · Rajouri Garden, Delhi"
 *
 * 1. Verifies public/therapists/<slug>/index.html exists
 * 2. Appends the entry to roster/sites.json
 * 3. Regenerates the router map and the brand-site roster
 * Then: npm run deploy  +  node scripts/attach-domains.mjs <sub>
 */
import { accessSync, constants, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { run as syncManifest } from "./sync-manifest.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const [slug, sub, name, tagline, specialty] = process.argv.slice(2);

const LABEL = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/;
if (!slug || !sub || !name) {
  console.error('Usage: node scripts/add-therapist.mjs <slug> <sub> "<Name>" "<Tagline>" "<Specialty>"');
  process.exit(1);
}
if (!LABEL.test(slug) || !LABEL.test(sub)) {
  console.error("slug and sub must be lowercase letters, digits and hyphens.");
  process.exit(1);
}

const siteIndex = join(root, "public", "therapists", slug, "index.html");
try {
  accessSync(siteIndex, constants.R_OK);
} catch {
  console.error(`Missing ${siteIndex} — drop the site folder into public/therapists/${slug}/ first.`);
  process.exit(1);
}

const rosterPath = join(root, "roster", "sites.json");
const roster = JSON.parse(readFileSync(rosterPath, "utf8"));

if (roster.therapists.some((t) => t.sub === sub)) {
  console.error(`Subdomain "${sub}" is already taken on ${roster.apex}.`);
  process.exit(1);
}
if (roster.therapists.some((t) => t.slug === slug)) {
  console.error(`Slug "${slug}" is already in the roster.`);
  process.exit(1);
}

roster.therapists.push({ slug, sub, name, tagline: tagline || name, specialty: specialty || "" });
writeFileSync(rosterPath, JSON.stringify(roster, null, 2) + "\n");

const count = syncManifest();
console.log(`\nAdded ${name} — https://${sub}.${roster.apex}`);
console.log(`Roster now carries ${count} sites. Next: deno task deploy && deno task attach -- ${sub}`);
