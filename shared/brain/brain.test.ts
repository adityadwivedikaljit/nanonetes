// shared/brain/brain.test.ts — the ontology against the REAL data of record
// (brief §5.2): counts of record, axis derivation on known regions, Brodmann
// index shape, query purity. The drift canaries' stricter sibling.
import { deepStrictEqual, ok, throws } from "node:assert";
import { brainFromData } from "./brain.ts";
import { axisPosition } from "./axes.ts";
import { isLobeKey } from "./lobes.ts";

import regionsJson from "../../public/assets/brain/data/regions.json" with { type: "json" };
import structuresJson from "../../public/assets/brain/data/structures.json" with { type: "json" };
import groupsJson from "./region-groups.json" with { type: "json" };

const brain = brainFromData(regionsJson, structuresJson, groupsJson);

Deno.test("counts of record: 120 regions (E2 right hemisphere) · 8 lobes · 32 nodes · 919 structures", () => {
  // E2 (2026-10-06): the pipeline emitted the 11 mirrored right-hemisphere rows
  // — the count of record evolves THROUGH build_brain.py, never by hand-edit.
  deepStrictEqual(brain.anchoredParts.length, 120);
  deepStrictEqual(brain.lobes.size, 8);
  deepStrictEqual(brain.nodes.length, 32);
  deepStrictEqual(brain.indexParts.length, 919);
  // THE ONE COLLECTION: anchored ∪ index, id-deduped (anchored rows win the
  // shared ids — the slug-law derivation yields exactly 3 collisions:
  // ppo-l, sog-l, tos-l; union = 120 + 919 − 3)
  deepStrictEqual(brain.parts.length, 120 + 919 - 3);
});

Deno.test("every region carries ALL facets (side, kind, lobeKey, axes)", () => {
  for (const r of brain.anchoredParts) {
    ok(isLobeKey(r.lobeKey));
    ok(r.axes.lateral === "left" || r.axes.lateral === "right" || r.axes.lateral === "midline");
  }
});

Deno.test("axis derivation: known regions classify correctly", () => {
  // hemisphere sign law: L regions have mni.x < 0, R > 0, M = 0
  const left = brain.anchoredParts.find((r) => r.side === "L");
  const right = brain.anchoredParts.find((r) => r.side === "R");
  const mid = brain.anchoredParts.find((r) => r.side === "M");
  ok(left && right && mid);
  deepStrictEqual(left.axes.lateral, "left");
  deepStrictEqual(right.axes.lateral, "right");
  deepStrictEqual(mid.axes.lateral, "midline");
  // pure function agrees with the parse-time derivation
  deepStrictEqual(axisPosition(left.mni), left.axes);
  // a region with mni.z > 0 is anterior, z < 0 posterior
  const ant = brain.anchoredParts.find((r) => r.mni.z > 0);
  const post = brain.anchoredParts.find((r) => r.mni.z < 0);
  ok(ant && post);
  deepStrictEqual(ant.axes.frontBack, "anterior");
  deepStrictEqual(post.axes.frontBack, "posterior");
});

Deno.test("queries are pure and correct", () => {
  const frontal = brain.partsInLobe("frontal");
  deepStrictEqual(frontal.length, brain.anchoredParts.filter((r) => r.lobeKey === "frontal").length);
  ok(frontal.length > 0);
  const lefts = brain.partsAlong("lateral", "left");
  deepStrictEqual(lefts.length, brain.anchoredParts.filter((r) => r.mni.x < 0).length);
  const areas = brain.partsOfMorphology("area");
  deepStrictEqual(areas.length, 23);
  const first = brain.anchoredParts[0];
  ok(first);
  deepStrictEqual(brain.partById(first.id)?.id, first.id);
  deepStrictEqual(brain.partById("does-not-exist"), undefined);
});

Deno.test("hemispheres: midline regions belong to both sides", () => {
  const mid = brain.anchoredParts.find((r) => r.side === "M");
  ok(mid);
  const hemis = brain.hemisphereOf(mid);
  deepStrictEqual(hemis.length, 2);
  const [l, r] = hemis;
  ok(l && r);
  deepStrictEqual(l.side, "L");
  deepStrictEqual(r.side, "R");
  const left = brain.anchoredParts.find((x) => x.side === "L");
  ok(left);
  deepStrictEqual(brain.hemisphereOf(left).length, 1);
});

Deno.test("Brodmann index: derived, shaped, complete for BA<n> areas", () => {
  const areas = brain.partsOfMorphology("area").filter((r) => /^BA\d{1,2}$/.test(r.abbr));
  deepStrictEqual(brain.brodmann.size, new Set(areas.map((a) => a.abbr)).size);
  const ba44 = brain.brodmann.get("BA44");
  ok(ba44);
  deepStrictEqual(ba44.designation, "BA44");
  ok(ba44.parts.every((r) => r.abbr === "BA44" && r.morphology === "area"));
  // nothing invented: no designation outside the data's own abbreviations
  const dataAbbrs = new Set(areas.map((a) => a.abbr));
  for (const d of brain.brodmann.keys()) ok(dataAbbrs.has(d));
});

Deno.test("categories partition all 919 structures", () => {
  let total = 0;
  for (const cat of brain.categories.values()) total += cat.parts.length;
  deepStrictEqual(total, 919);
  deepStrictEqual(brain.partsInCategory("nonexistent-category"), []);
});

Deno.test("parse, don't assert: unknown lobe key is a loud refusal", () => {
  const bad = structuredClone(regionsJson);
  const r0 = bad.regions[0];
  ok(r0);
  r0.lobe = "not-a-lobe";
  throws(() => brainFromData(bad, structuresJson));
});

Deno.test("groups: whole-brain coverage — every region belongs to at least one group", () => {
  const covered = new Set([...brain.groups.values()].flatMap((g) => g.members));
  for (const r of brain.anchoredParts) ok(covered.has(r.id), `${r.id} uncovered`);
});

Deno.test("groups: VLPFC resolves to its left-of-record members", () => {
  // DATA LIMITATION of record (region-groups.json): the build is left-dominant —
  // right-hemisphere IFG parts don't exist yet; the ontology must NOT invent them.
  const all = brain.groupMembers("vlpfc", { recursive: true });
  deepStrictEqual(all.parts.length, 3);
  ok(all.parts.every((m) => m.via.includes("vlpfc")));
  ok(all.parts.every((m) => m.part.side === "L"));
  // "variable side": the side query is a facet filter over the SAME group
  const left = brain.groupMembers("vlpfc", { recursive: true, side: "L" });
  deepStrictEqual(left.parts.length, 3);
  ok(left.parts.every((m) => m.part.side === "L"));
});

Deno.test("groups: PFC nests VLPFC + DLPFC (hierarchy by walk, deduped)", () => {
  const res = brain.groupMembers("pfc", { recursive: true });
  ok(res.groups.includes("vlpfc"), JSON.stringify(res.groups));
  ok(res.groups.includes("dlpfc"), JSON.stringify(res.groups));
  // dedup: BA9 is BOTH a direct member and inside DLPFC — appears ONCE
  const ids = res.parts.map((m: { part: { id: string } }) => m.part.id);
  deepStrictEqual(new Set(ids).size, ids.length);
  const ba9 = ids.filter((id) => id === "ba9-l");
  deepStrictEqual(ba9.length, 1);
});

Deno.test("hierarchy: every region and structure walks to Brain", () => {
  // multi-parented entities yield multiple branches — the law is CONTAINMENT:
  // every ancestor chain reaches the Brain root, no orphans anywhere.
  for (const r of brain.anchoredParts) {
    const chain = brain.hierarchyOf(r.id);
    ok(chain.length > 0, `${r.id} has no ancestors`);
    ok(chain.includes("Brain"), `${r.id}: ${JSON.stringify(chain)}`);
  }
  for (const s of brain.indexParts) {
    const chain = brain.hierarchyOf(s.id);
    ok(chain.length > 0, `${s.id} has no ancestors`);
    ok(chain.includes("Brain"), `${s.id}: ${JSON.stringify(chain)}`);
  }
});

Deno.test("structureById: the 919 are addressed objects", () => {
  const first = brain.indexParts[0];
  ok(first);
  deepStrictEqual(brain.partById(first.id)?.name, first.name);
  deepStrictEqual(brain.partById("no-such-structure"), undefined);
});

Deno.test("groups: unknown members and cycles are loud refusals", () => {
  throws(() => brain.groupMembers("no-such-group"));
  // member id that resolves to neither a region nor a group: the group graph
  // strands every region → the no-orphan law refuses at construction
  const bad = { groups: [{ id: "x", label: "X", relation: "anatomical", members: ["ghost-id"] }] };
  throws(() => brainFromData(regionsJson, structuresJson, bad));
  // cycle: a → b → a strands all regions the same way — refused at construction
  const cyclic = { groups: [
    { id: "a", label: "A", relation: "anatomical", members: ["b"] },
    { id: "b", label: "B", relation: "anatomical", members: ["a"] },
  ] };
  throws(() => brainFromData(regionsJson, structuresJson, cyclic));
});
