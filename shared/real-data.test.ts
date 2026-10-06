// shared/real-data.test.ts — the models against PRODUCTION data, not fixtures.
// The roster, the feature switchboard, the section registry, the generated
// lead ocean, and the atlas JSONs are parsed in full; the counts of record
// (33 sites · 197 sections · 303 leads · 120 anchored parts (E2) · 8 lobes · 919
// structures) are asserted as drift canaries — when one of these numbers
// changes for a real reason, the test failure IS the review prompt.

import { deepStrictEqual } from "node:assert";
import { featureConfigFromRaw } from "./models/feature.ts";
import { leadFromRaw } from "./models/lead.ts";
import { atlasDataFromRaw, partIndexFromRaw } from "./models/brain.ts";
import { rosterFromRaw } from "./models/site.ts";
import { sectionsRegistryFromRaw } from "./models/section.ts";

const repo = (rel: string): string => new URL(`../${rel}`, import.meta.url).pathname;
const readJson = (rel: string): unknown => JSON.parse(Deno.readTextFileSync(repo(rel)));

Deno.test("roster/sites.json — every entry parses; 33 tenants of record; slugs unique", () => {
  const roster = rosterFromRaw(readJson("roster/sites.json"));
  if (roster.apex !== "nanonetes.com") throw new Error("apex drifted");
  if (roster.therapists.length !== 33) {
    throw new Error(`expected 33 therapist sites, got ${roster.therapists.length}`);
  }
  const slugs = new Set(roster.therapists.map((s) => s.slug));
  if (slugs.size !== roster.therapists.length) throw new Error("duplicate slugs in roster");
});

Deno.test("roster/features.json — parses; exactly the six flags of record", () => {
  const cfg = featureConfigFromRaw(readJson("roster/features.json"));
  deepStrictEqual([...cfg.features.keys()].sort(), [
    "blogLink",
    "booking",
    "crisisNote",
    "faq",
    "fees",
    "testimonialsSlot",
  ]);
});

Deno.test("roster/sections-registry.json — parses; 197 sections of record", () => {
  const reg = sectionsRegistryFromRaw(readJson("roster/sections-registry.json"));
  deepStrictEqual(reg.version, 2);
  let total = 0;
  for (const site of reg.sites.values()) total += site.sections.length;
  if (total !== 197) throw new Error(`expected 197 sections (the recounted number of record), got ${total}`);
});

Deno.test("generated lead ocean — every one of the 303 leads parses into Lead", async () => {
  const { CRM_LEADS } = await import("../workers/api/src/data/leads-crm.js");
  const ocean = (CRM_LEADS as { leads: unknown[] }).leads;
  if (ocean.length !== 303) throw new Error(`expected 303 leads (§20 number of record), got ${ocean.length}`);
  const ids = new Set<string>();
  for (const raw of ocean) {
    const lead = leadFromRaw(raw);
    if (ids.has(lead.id)) throw new Error(`duplicate lead id ${lead.id}`);
    ids.add(lead.id);
  }
});

Deno.test("regions.json — parses; 120 anchored parts (E2), 8 lobes, 7 views of record", () => {
  const atlas = atlasDataFromRaw(readJson("public/assets/brain/data/regions.json"));
  if (atlas.parts.length !== 120) throw new Error(`expected 120 anchored parts (E2 count of record), got ${atlas.parts.length}`);
  if (atlas.lobes.length !== 8) throw new Error(`expected 8 lobes, got ${atlas.lobes.length}`);
  if (atlas.views.size !== 7) throw new Error(`expected 7 named views, got ${atlas.views.size}`);
});

Deno.test("structures.json — parses; 919 index parts of record", () => {
  const idx = partIndexFromRaw(readJson("public/assets/brain/data/structures.json"));
  if (idx.items.length !== 919) throw new Error(`expected 919 index parts, got ${idx.items.length}`);
});

Deno.test("regions.json — the normals law: every part normal is unit (E1 repair of record)", () => {
  const data = JSON.parse(Deno.readTextFileSync("public/assets/brain/data/regions.json"));
  const regions = data.regions as Array<{ id: string; normal: number[] }>;
  // E2 (2026-10-06): 120 = the legacy 109 (32 M + 72 L + 5 R) + the 11 mirrored
  // right-hemisphere rows, emitted by build_brain.py (the pipeline of record).
  deepStrictEqual(regions.length, 120);
  const nonUnit: string[] = [];
  for (const r of regions) {
    const m = Math.hypot(r.normal[0]!, r.normal[1]!, r.normal[2]!);
    if (Math.abs(m - 1) > 1e-6) nonUnit.push(`${r.id}(|${m.toFixed(4)}|)`);
  }
  deepStrictEqual(nonUnit, [], `non-unit normals of record: ${nonUnit.join(", ")}`);
});
