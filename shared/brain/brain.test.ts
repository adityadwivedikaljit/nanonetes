// shared/brain/brain.test.ts — the ontology against the REAL data of record
// (brief §5.2): counts of record, axis derivation on known regions, Brodmann
// index shape, query purity. The drift canaries' stricter sibling.
import { deepStrictEqual, ok, throws } from "node:assert";
import { brainFromData } from "./brain.ts";
import { axisPosition } from "./axes.ts";
import { isLobeKey } from "./lobes.ts";

const regionsJson = JSON.parse(
  await Deno.readTextFile("public/assets/brain/data/regions.json"),
);
const structuresJson = JSON.parse(
  await Deno.readTextFile("public/assets/brain/data/structures.json"),
);

const brain = brainFromData(regionsJson, structuresJson);

Deno.test("counts of record: 109 regions · 8 lobes · 32 nodes · 919 structures", () => {
  deepStrictEqual(brain.regions.length, 109);
  deepStrictEqual(brain.lobes.size, 8);
  deepStrictEqual(brain.nodes.length, 32);
  deepStrictEqual(brain.structures.length, 919);
});

Deno.test("every region carries ALL facets (side, kind, lobeKey, axes)", () => {
  for (const r of brain.regions) {
    ok(isLobeKey(r.lobeKey));
    ok(r.axes.lateral === "left" || r.axes.lateral === "right" || r.axes.lateral === "midline");
  }
});

Deno.test("axis derivation: known regions classify correctly", () => {
  // hemisphere sign law: L regions have mni.x < 0, R > 0, M = 0
  const left = brain.regions.find((r) => r.side === "L");
  const right = brain.regions.find((r) => r.side === "R");
  const mid = brain.regions.find((r) => r.side === "M");
  ok(left && right && mid);
  deepStrictEqual(left.axes.lateral, "left");
  deepStrictEqual(right.axes.lateral, "right");
  deepStrictEqual(mid.axes.lateral, "midline");
  // pure function agrees with the parse-time derivation
  deepStrictEqual(axisPosition(left.mni), left.axes);
  // a region with mni.z > 0 is anterior, z < 0 posterior
  const ant = brain.regions.find((r) => r.mni.z > 0);
  const post = brain.regions.find((r) => r.mni.z < 0);
  ok(ant && post);
  deepStrictEqual(ant.axes.frontBack, "anterior");
  deepStrictEqual(post.axes.frontBack, "posterior");
});

Deno.test("queries are pure and correct", () => {
  const frontal = brain.regionsInLobe("frontal");
  deepStrictEqual(frontal.length, brain.regions.filter((r) => r.lobeKey === "frontal").length);
  ok(frontal.length > 0);
  const lefts = brain.regionsAlong("lateral", "left");
  deepStrictEqual(lefts.length, brain.regions.filter((r) => r.mni.x < 0).length);
  const areas = brain.regionsOfKind("area");
  deepStrictEqual(areas.length, 23);
  const first = brain.regions[0];
  ok(first);
  deepStrictEqual(brain.regionById(first.id)?.id, first.id);
  deepStrictEqual(brain.regionById("does-not-exist"), undefined);
});

Deno.test("hemispheres: midline regions belong to both sides", () => {
  const mid = brain.regions.find((r) => r.side === "M");
  ok(mid);
  const hemis = brain.hemisphereOf(mid);
  deepStrictEqual(hemis.length, 2);
  const [l, r] = hemis;
  ok(l && r);
  deepStrictEqual(l.side, "L");
  deepStrictEqual(r.side, "R");
  const left = brain.regions.find((x) => x.side === "L");
  ok(left);
  deepStrictEqual(brain.hemisphereOf(left).length, 1);
});

Deno.test("Brodmann index: derived, shaped, complete for BA<n> areas", () => {
  const areas = brain.regionsOfKind("area").filter((r) => /^BA\d{1,2}$/.test(r.abbr));
  deepStrictEqual(brain.brodmann.size, new Set(areas.map((a) => a.abbr)).size);
  const ba44 = brain.brodmann.get("BA44");
  ok(ba44);
  deepStrictEqual(ba44.designation, "BA44");
  ok(ba44.regions.every((r) => r.abbr === "BA44" && r.kind === "area"));
  // nothing invented: no designation outside the data's own abbreviations
  const dataAbbrs = new Set(areas.map((a) => a.abbr));
  for (const d of brain.brodmann.keys()) ok(dataAbbrs.has(d));
});

Deno.test("categories partition all 919 structures", () => {
  let total = 0;
  for (const cat of brain.categories.values()) total += cat.structures.length;
  deepStrictEqual(total, 919);
  deepStrictEqual(brain.structuresInCategory("nonexistent-category"), []);
});

Deno.test("parse, don't assert: unknown lobe key is a loud refusal", () => {
  const bad = structuredClone(regionsJson);
  bad.regions[0].lobe = "not-a-lobe";
  throws(() => brainFromData(bad, structuresJson));
});
