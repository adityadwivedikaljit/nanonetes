#!/usr/bin/env -S deno run --allow-read=. --allow-write=roster,public/assets/brand
/**
 * Regenerates, from roster/sites.json:
 *   - roster/site-map.js            (imported by public/_worker.js)
 *   - public/assets/brand/roster.js (the brand site's roster list)
 *
 * Exports run() so scripts/add-therapist.ts can invoke it in-process.
 * TypeScript since Phase 3 (2026-10-02); output is byte-identical to the
 * .mjs original (proof in reports/014).
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

interface RosterEntry {
  sub: string;
  slug: string;
  name: string;
  tagline: string;
  specialty: string;
  tier?: string;
}
interface RosterFile {
  apex: string;
  therapists: RosterEntry[];
}

const SUB_OR_SLUG = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/;

export function run(base = root): number {
  const roster = JSON.parse(readFileSync(join(base, "roster", "sites.json"), "utf8")) as RosterFile;

  const seen = new Set<string>();
  const slugsSeen = new Set<string>();
  const lines = [`export const APEX = ${JSON.stringify(roster.apex)};`, "export const SITES = {"];
  for (const t of roster.therapists) {
    if (!SUB_OR_SLUG.test(t.sub)) {
      throw new Error(`Invalid subdomain label: ${t.sub}`);
    }
    if (seen.has(t.sub)) throw new Error(`Duplicate subdomain: ${t.sub}`);
    if (!SUB_OR_SLUG.test(t.slug)) {
      throw new Error(`Invalid slug: ${t.slug}`);
    }
    if (slugsSeen.has(t.slug)) throw new Error(`Duplicate slug: ${t.slug}`);
    if (t.slug !== t.sub && slugsSeen.has(t.sub)) {
      throw new Error(`Subdomain clash: ${t.sub} equals another site's slug — every sub and slug must be globally unique`);
    }
    if (t.slug !== t.sub && seen.has(t.slug)) {
      throw new Error(`Subdomain clash: slug ${t.slug} equals another site's subdomain — every sub and slug must be globally unique`);
    }
    seen.add(t.sub);
    slugsSeen.add(t.slug);
    lines.push(`  ${JSON.stringify(t.sub)}: ${JSON.stringify(t.slug)},`);
  }
  lines.push("};", "");

  mkdirSync(join(base, "roster"), { recursive: true });
  writeFileSync(join(base, "roster", "site-map.js"), lines.join("\n"));

  const template = readFileSync(join(base, "scripts", "roster.template.js"), "utf8");
  const rosterArray = JSON.stringify(
    roster.therapists.filter((t) => t.tier !== "demo").map(({ sub, name, tagline, specialty }) => ({ sub, name, tagline, specialty })),
  );
  writeFileSync(
    join(base, "public", "assets", "brand", "roster.js"),
    template.replace("__ROSTER_ARRAY__", rosterArray),
  );

  return roster.therapists.length;
}

const invokedDirectly = import.meta.main ||
  (typeof process !== "undefined" && process.argv[1] === fileURLToPath(import.meta.url));

if (invokedDirectly) {
  const n = run();
  console.log(`site-map.js + roster.js: ${n} subdomains on nanonetes.com`);
}
