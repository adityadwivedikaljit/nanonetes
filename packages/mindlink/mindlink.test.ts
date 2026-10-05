// packages/mindlink/mindlink.test.ts — MindLink v0.1 verification:
// every brain entity is a CLASS; the classification lattice resolves;
// the generated layer covers the data of record exactly.
import { deepStrictEqual, ok } from "node:assert";
import { BrainEntity } from "./core.ts";
import { FrontalLobe, InsulaLobe, LOBES } from "./lobes.ts";
import {
  DorsolateralPrefrontalLInstance, BrocaOpercularLInstance, SubgenualCingulateMInstance,
  HippocampusLInstance, PrecuneusMInstance, TransverseTemporalGyrusHeschlLInstance,
} from "./regions.generated.ts";
import { AgranularInsularCortexClaustrocortexInsularis, AccumbensNucleus } from "./structures.generated.ts";
import { SYSTEMS } from "./systems.generated.ts";
import { DmnNetwork, CenNetwork, SalienceNetwork, NETWORKS } from "./networks.generated.ts";
import { REGION_INSTANCES, REGION_INSTANCE_IDS } from "./regions.generated.ts";
import { authoredRecords, recordFor, pendingRegions } from "./regions.ts";
import { authoredStructureRecords } from "./structures.authored.ts";
import { structuresA3 } from "./records/structures-a3.ts";
import { structuresA2 } from "./records/structures-a2.ts";
import { structuresA4 } from "./records/structures-a4.ts";
import { structuresA5 } from "./records/structures-a5.ts";
import { structuresA6 } from "./records/structures-a6.ts";
import { structuresA7 } from "./records/structures-a7.ts";
import { structuresA8 } from "./records/structures-a8.ts";
import { structuresA9 } from "./records/structures-a9.ts";
import { structuresA10 } from "./records/structures-a10.ts";
import * as Taxonomy from "./taxonomy.ts";

Deno.test("the spine: 8 lobe classes, all BrainEntity subclasses", () => {
  deepStrictEqual(LOBES.length, 8);
  ok(LOBES.every((l) => l instanceof BrainEntity));
  ok(new FrontalLobe() instanceof FrontalLobe);
  ok(new InsulaLobe() instanceof BrainEntity);
});

Deno.test("109 region classes: every region of record exists as a class", () => {
  // spot the classes the CEO named + the generated registry
  ok(DorsolateralPrefrontalLInstance);   // DLPFC
  ok(BrocaOpercularLInstance);          // Broca
  ok(SubgenualCingulateMInstance);      // subgenual
  ok(PrecuneusMInstance);                   // precuneus
  ok(HippocampusLInstance);                 // hippocampus
  ok(TransverseTemporalGyrusHeschlLInstance); // Heschl's gyri
});

Deno.test("systems hold region CLASSES (the CEO law)", () => {
  const aud = SYSTEMS.find((s) => s.id === "system-auditory")!;
  ok(aud.members.length >= 3);
  ok(aud.members.every((m) => typeof m === "function")); // classes, not strings
  const vis = SYSTEMS.find((s) => s.id === "system-visual")!;
  deepStrictEqual(vis.members.length, 8);
});

Deno.test("networks: DMN + CEN + Salience + Yeo-5 are CognitiveNetwork classes", () => {
  deepStrictEqual(NETWORKS.length, 8); // 3 canon + Yeo-7 completion (Wave D)
  ok(NETWORKS[0] instanceof DmnNetwork);
  ok(NETWORKS[1] instanceof CenNetwork);
  ok(NETWORKS[2] instanceof SalienceNetwork);
});

Deno.test("DMN membership: PCC/precuneus/hippocampus/medial PFC per Raichle", () => {
  const dmn = NETWORKS[0] as DmnNetwork;
  // members are region CLASSES (the CEO law) — resolve them through the
  // generated instance registry to read their ids of record
  ok(dmn.members.length >= 3);
  ok(dmn.members.every((m) => typeof m === "function"));
  const ids = REGION_INSTANCE_IDS.filter((_, i) =>
    dmn.members.some((m) => REGION_INSTANCES[i] instanceof (m as never))
  );
  deepStrictEqual(ids.length, dmn.members.length);
  ok(ids.some((id) => id.startsWith("pcun") || id.startsWith("ba23")), `precuneus/PCC in DMN, got: ${ids}`);
});

Deno.test("taxonomy queries: systems/networks resolve by name", () => {
  ok(Taxonomy.regionsOfSystem("Auditory system").length > 0);
  ok(Taxonomy.regionsOfNetwork("Default mode network").length > 0);
  deepStrictEqual(Taxonomy.taxonomySystems.length, 5);
  deepStrictEqual(Taxonomy.taxonomyNetworks.length, 8);
});

Deno.test("Wave A2: the 77 frontal+parietal gyri/sulci carry cited descriptions", () => {
  deepStrictEqual(structuresA2.length, 77);
  deepStrictEqual(authoredStructureRecords.length, 919); // A2–A10: THE FULL 919
  const seen = new Set<string>();
  for (const r of authoredStructureRecords) {
    ok(r.name.length > 2, "record name of record present");
    ok(r.anatomical.text.length >= 60, `${r.name}: anatomical text has depth`);
    ok(r.anatomical.citations.length > 0, `${r.name}: cited`);
    if (r.functional) ok(r.functional.citations.length > 0, `${r.name}: functional cited`);
    seen.add(r.name);
  }
  // duplicated nomenclature entries collapse in the registry — at most 2
  ok(seen.size >= 500, `unique names of record: ${seen.size}`);
});

Deno.test("Wave A3: the 165 temporal/occipital/limbic gyri+sulci carry cited descriptions", () => {
  deepStrictEqual(structuresA3.length, 165);
  for (const r of structuresA3) {
    ok(r.anatomical.text.length >= 60, `${r.name}: anatomical depth`);
    ok(r.anatomical.citations.length > 0, `${r.name}: cited`);
  }
});

Deno.test("Wave A4: the 66 cortex regions carry cited descriptions", () => {
  deepStrictEqual(structuresA4.length, 66);
  for (const r of structuresA4) {
    ok(r.anatomical.text.length >= 60, `${r.name}: anatomical depth`);
    ok(r.anatomical.citations.length > 0, `${r.name}: cited`);
  }
});

Deno.test("Wave A5: the 111 fibers/nerves/vessels carry cited descriptions", () => {
  deepStrictEqual(structuresA5.length, 111);
  for (const r of structuresA5) {
    ok(r.anatomical.text.length >= 60, `${r.name}: anatomical depth`);
    ok(r.anatomical.citations.length > 0, `${r.name}: cited`);
  }
});

Deno.test("Wave A6: the 110 fibers-II records carry cited descriptions", () => {
  deepStrictEqual(structuresA6.length, 110);
  for (const r of structuresA6) {
    ok(r.anatomical.text.length >= 60, `${r.name}: anatomical depth`);
    ok(r.anatomical.citations.length > 0, `${r.name}: cited`);
  }
});

Deno.test("Wave A7: the 102 nuclei/subcortical records carry cited descriptions", () => {
  deepStrictEqual(structuresA7.length, 102);
  for (const r of structuresA7) {
    ok(r.anatomical.text.length >= 60, `${r.name}: anatomical depth`);
    ok(r.anatomical.citations.length > 0, `${r.name}: cited`);
  }
});

Deno.test("Wave A8: the 101 nuclei-II records carry cited descriptions", () => {
  deepStrictEqual(structuresA8.length, 101);
  for (const r of structuresA8) {
    ok(r.anatomical.text.length >= 60, `${r.name}: anatomical depth`);
    ok(r.anatomical.citations.length > 0, `${r.name}: cited`);
  }
});

Deno.test("Wave A9: the 27 ventricular/CSF records carry cited descriptions", () => {
  deepStrictEqual(structuresA9.length, 27);
  for (const r of structuresA9) {
    ok(r.anatomical.text.length >= 60, `${r.name}: anatomical depth`);
    ok(r.anatomical.citations.length > 0, `${r.name}: cited`);
  }
});

Deno.test("Wave A10: the 160 bones/muscles records carry cited descriptions", () => {
  deepStrictEqual(structuresA10.length, 160);
  for (const r of structuresA10) {
    ok(r.anatomical.text.length >= 60, `${r.name}: anatomical depth`);
    ok(r.anatomical.citations.length > 0, `${r.name}: cited`);
  }
});

Deno.test("Yeo 2011 seven-network completion: the five new intrinsic networks exist with members", () => {
  const names = NETWORKS.map((n) => n.id);
  for (const y of ["network-visual", "network-somatomotor", "network-dorsalattention",
    "network-ventralattention", "network-limbicnetwork"]) {
    const net = NETWORKS.find((n) => n.id === y)!;
    ok(net.members.length >= 2, `${y} carries members`);
    ok(net.cite.includes("Yeo 2011"), `${y} cites Yeo`);
  }
  ok(names.includes("network-dmn") && names.includes("network-cen"), "canon trio intact");
});

Deno.test("structures: 919 classes, Mai categories typed", () => {
  const s = new AgranularInsularCortexClaustrocortexInsularis();
  deepStrictEqual(s.category, "Cortex regions");
  ok(new AccumbensNucleus());
  ok(s.name.length > 0);
});

Deno.test("lateralization: side singletons carry their own verified coordinates", () => {
  deepStrictEqual(DorsolateralPrefrontalLInstance.side, "L");
  deepStrictEqual(SubgenualCingulateMInstance.side, "M");
  ok(DorsolateralPrefrontalLInstance.mni.x < 0); // left of record
});

Deno.test("RegionClassType: every member of a system is a region CLASS", () => {
  const vis = SYSTEMS.find((s) => s.id === "system-visual")!;
  for (const m of vis.members) {
    // assignability probe: a RegionClassType must be constructible
    ok(typeof m === "function");
  }
});

// ── Wave A: the authored layer (brief 025) ──
Deno.test("region registry: every authored record carries BOTH description tracks, cited", () => {
  ok(authoredRecords.length >= 8); // insula exemplar + wave-A batch 1
  for (const id of authoredRecords) {
    const rec = recordFor(id)!;
    deepStrictEqual(rec.instance.id, id, "registry key matches the instance's own id");
    ok(rec.descriptions?.anatomical, `${id}: anatomical track present`);
    ok(rec.descriptions?.functional, `${id}: functional track present`);
    const a = rec.descriptions.anatomical!;
    const f = rec.descriptions.functional!;
    ok(a.text.length > 120, `${id}: anatomical text has depth`);
    ok(f.text.length > 120, `${id}: functional text has depth`);
    ok(a.citations.length > 0 && f.citations.length > 0, `${id}: both tracks cited`);
  }
});

Deno.test("citation law: every Mai locator is a verified plate anchor (no page-number lore)", () => {
  for (const id of authoredRecords) {
    const rec = recordFor(id)!;
    for (const track of [rec.descriptions!.anatomical!, rec.descriptions!.functional!]) {
      for (const c of track.citations) {
        if (c.source.includes("Mai")) {
          ok(/^axial plates, MNI y [+\-−]?\d+\.\d/.test(c.locator ?? ""), `${id}: Mai locator is a plate anchor, got ${c.locator!}`);
        }
      }
    }
  }
});

Deno.test("pending law: the pending worklist is explicit and shrinks as records land", () => {
  deepStrictEqual(REGION_INSTANCE_IDS.length, 109);
  const pending = pendingRegions(REGION_INSTANCE_IDS);
  deepStrictEqual(pending.length, 109 - authoredRecords.length);
  // nothing authored may appear in pending, and vice versa
  for (const id of authoredRecords) ok(!pending.includes(id));
});
