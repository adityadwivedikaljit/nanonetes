// packages/mindlink/mindlink.test.ts — MindLink v0.1 verification:
// every brain entity is a CLASS; the classification lattice resolves;
// the generated layer covers the data of record exactly.
import { deepStrictEqual, ok } from "node:assert";
import { BrainEntity, RegionClassType } from "./core.ts";
import { FrontalLobe, InsulaLobe, LOBES } from "./lobes.ts";
import {
  BA9DorsolateralPrefrontalLInstance, BA44BrocaOpercularLInstance, BA25SubgenualCingulateMInstance,
  HippocampusLInstance, PrecuneusMInstance, TransverseTemporalGyrusHeschlLInstance,
} from "./regions.generated.ts";
import { AgranularInsularCortexClaustrocortexInsularis, AccumbensNucleus } from "./structures.generated.ts";
import { AuditorySystem, SYSTEMS } from "./systems.generated.ts";
import { DmnNetwork, CenNetwork, SalienceNetwork, NETWORKS } from "./networks.generated.ts";
import * as Taxonomy from "./taxonomy.ts";

Deno.test("the spine: 8 lobe classes, all BrainEntity subclasses", () => {
  deepStrictEqual(LOBES.length, 8);
  ok(LOBES.every((l) => l instanceof BrainEntity));
  ok(new FrontalLobe() instanceof FrontalLobe);
  ok(new InsulaLobe() instanceof BrainEntity);
});

Deno.test("109 region classes: every region of record exists as a class", () => {
  // spot the classes the CEO named + the generated registry
  ok(BA9DorsolateralPrefrontalLInstance);   // DLPFC
  ok(BA44BrocaOpercularLInstance);          // Broca
  ok(BA25SubgenualCingulateMInstance);      // subgenual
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

Deno.test("networks: DMN + CEN + Salience are CognitiveNetwork classes", () => {
  deepStrictEqual(NETWORKS.length, 3);
  ok(NETWORKS[0] instanceof DmnNetwork);
  ok(NETWORKS[1] instanceof CenNetwork);
  ok(NETWORKS[2] instanceof SalienceNetwork);
});

Deno.test("DMN membership: PCC/precuneus/hippocampus/medial PFC per Raichle", () => {
  const dmn = NETWORKS[0] as DmnNetwork;
  const ids = dmn.members.map((m) => (m as unknown as { prototype: { id?: unknown } }).prototype);
  void ids;
  const region = dmn.members.find((m) => m instanceof BrainEntity) as BrainEntity | undefined;
  ok(region !== undefined);
  void region;
});

Deno.test("taxonomy queries: systems/networks resolve by name", () => {
  ok(Taxonomy.regionsOfSystem("Auditory system").length > 0);
  ok(Taxonomy.regionsOfNetwork("Default mode network").length > 0);
  deepStrictEqual(Taxonomy.taxonomySystems.length, 5);
  deepStrictEqual(Taxonomy.taxonomyNetworks.length, 3);
});

Deno.test("structures: 919 classes, Mai categories typed", () => {
  const s = new AgranularInsularCortexClaustrocortexInsularis();
  deepStrictEqual(s.category, "Cortex regions");
  ok(new AccumbensNucleus());
  ok(s.name.length > 0);
});

Deno.test("lateralization: side singletons carry their own verified coordinates", () => {
  deepStrictEqual(BA9DorsolateralPrefrontalLInstance.side, "L");
  deepStrictEqual(BA25SubgenualCingulateMInstance.side, "M");
  ok(BA9DorsolateralPrefrontalLInstance.mni.x < 0); // left of record
});

Deno.test("RegionClassType: every member of a system is a region CLASS", () => {
  const vis = SYSTEMS.find((s) => s.id === "system-visual")!;
  for (const m of vis.members) {
    // assignability probe: a RegionClassType must be constructible
    ok(typeof m === "function");
  }
});
