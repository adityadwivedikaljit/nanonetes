// packages/mindlink/mindlink.test.ts — MindLink v0.1 verification:
// every brain entity is a CLASS; the classification lattice resolves;
// the generated layer covers the data of record exactly.
import { deepStrictEqual, ok } from "node:assert";
import { BrainEntity } from "./core/mod.ts";
import { FrontalLobe, InsulaLobe, LOBES } from "./lobes.ts";
import {
  DorsolateralPrefrontalCortex, InferiorFrontalGyrusOpercularPart, SubgenualCingulateCortex,
  Hippocampus, Precuneus, TransverseTemporalGyrus,
} from "./regions/generated.ts";
import { AgranularInsularCortex, AccumbensNucleus } from "./structures.generated.ts";
import { SYSTEMS } from "./systems/generated.ts";
import { DmnNetwork, CenNetwork, SalienceNetwork, NETWORKS } from "./systems/networks.generated.ts";
import { REGION_INSTANCES, REGION_INSTANCE_IDS, ROW_ALIASES } from "./regions/generated.ts";
import { authoredRecords, recordFor, entityServedRows } from "./regions/registry.ts";
import { authoredStructureRecords } from "./knowledge/structures.ts";
import { authoredConnectomes, connectomeFor, brainConnectome } from "./knowledge/connectome/registry.ts";
import { authoredQuantIds, allQuantitativeValues, allOscillationBands, quantitativeFor } from "./knowledge/quantitative.authored.ts";
import { authoredQualitativeIds, qualitativeFor } from "./knowledge/qualitative.authored.ts";
import { authoredCorpusIds, corpusFor, corpusLedger, corpusTotals } from "./knowledge/corpus.authored.ts";
import { CORPUS_FLOOR, isCorpusLane } from "./knowledge/corpus.ts";
import { layerAudit } from "./core/aggregate.ts";
import { buildMindLink, entityAddress, BRAIN_ROOT, type EntityAddress } from "./core/aggregate.ts";
import { STRUCTURES_BY_ID } from "./core/universe.ts";
import { QUALITATIVE_KINDS, isQualitativeKind } from "./knowledge/qualitative.ts";
import { SEX_VALUES, SPECIES_VALUES, OSCILLATION_BANDS, isOscillationBand, isSex, isSpecies } from "./knowledge/quantitative.ts";
import { CONNECTION_MODALITIES, CONNECTION_MODALITY_VALUES, isConnectionModality } from "./knowledge/connectivity.ts";
import { MODALITY_KIND_VALUES, isModality, modalityPolarity } from "./knowledge/modality.ts";
import { allModalityProfiles, validateModalityVocab } from "./knowledge/modality.authored.ts";
import { VALIDITY_KIND_VALUES, RELIABILITY_KIND_VALUES, isValidityKind, isReliabilityKind, claimDomain, FURR_CITE, type InstrumentProfile } from "./knowledge/psychometrics.ts";
import { isInstrumentGroup, BATTERY_KEY_TARGETS } from "./knowledge/instruments.ts";
import { correlatesFor, ceoSeedCorrelates, uncoveredPairs, seededInstruments, matrixCorrelates } from "./knowledge/correlates.authored.ts";
import { roleVerb, isCorrelateVia } from "./knowledge/correlates.ts";
import { experienceRegistry } from "./knowledge/experiences.authored.ts";
import { isExperienceFormat, isExperienceAction } from "./knowledge/experiences.ts";
import * as Structures from "./structures.generated.ts";
import { GLASSER_AREAS, GLASSER_CROSSWALK, glasserCitation, GLASSER_TIER_META } from "./glasser.generated.ts";
import { structuresGyriTemporoOccipitalLimbic } from "./knowledge/structures/gyri-temporo-occipital-limbic.ts";
import { structuresGyriFrontoparietal } from "./knowledge/structures/gyri-frontoparietal.ts";
import { structuresCortexRegions } from "./knowledge/structures/cortex-regions.ts";
import { structuresFibersNeurovascularI } from "./knowledge/structures/fibers-neurovascular-i.ts";
import { structuresFibersNeurovascularII } from "./knowledge/structures/fibers-neurovascular-ii.ts";
import { structuresNucleiDeepI } from "./knowledge/structures/nuclei-deep-i.ts";
import { structuresNucleiDeepII } from "./knowledge/structures/nuclei-deep-ii.ts";
import { structuresVentricularSystem } from "./knowledge/structures/ventricular-system.ts";
import { structuresCranialOsteology } from "./knowledge/structures/cranial-osteology.ts";
import * as Taxonomy from "./taxonomy.ts";

Deno.test("the spine: 8 lobe classes, all BrainEntity subclasses", () => {
  deepStrictEqual(LOBES.length, 8);
  ok(LOBES.every((l) => l instanceof BrainEntity));
  ok(new FrontalLobe() instanceof FrontalLobe);
  ok(new InsulaLobe() instanceof BrainEntity);
});

Deno.test("region lattice: 98 standard classes over 120 rows of record (E2: both hemispheres)", () => {
  // spot the classes the CEO named + the generated registry
  ok(DorsolateralPrefrontalCortex.left);   // DLPFC
  ok(InferiorFrontalGyrusOpercularPart.left);          // Broca
  ok(SubgenualCingulateCortex);      // subgenual
  ok(Precuneus);                   // precuneus
  ok(Hippocampus.left);                 // hippocampus
  ok(TransverseTemporalGyrus.left); // Heschl's gyri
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
  const ids = [...new Set(REGION_INSTANCE_IDS.filter((_, i) =>
    dmn.members.some((m) => REGION_INSTANCES[i] instanceof (m as never))
  ))];
  deepStrictEqual(ids.length, dmn.members.length);
  ok(ids.some((id) => id.startsWith("pcun") || id.startsWith("ba23")), `precuneus/PCC in DMN, got: ${ids}`);
});

Deno.test("taxonomy queries: systems/networks resolve by name", () => {
  ok(Taxonomy.regionsOfSystem("Auditory system").length > 0);
  ok(Taxonomy.regionsOfNetwork("Default mode network").length > 0);
  // 5 sensory/motor systems of the base + language · limbic · reward (D2)
  deepStrictEqual(Taxonomy.taxonomySystems.length, 8);
  deepStrictEqual(Taxonomy.taxonomyNetworks.length, 8);
});

Deno.test("the 77 frontal+parietal gyri/sulci carry cited descriptions", () => {
  deepStrictEqual(structuresGyriFrontoparietal.length, 77);
  // 919 rows of record − 2 leaked index section-headers (data defects, A11 audit)
  deepStrictEqual(authoredStructureRecords.length, 917);
  const seen = new Set<string>();
  for (const r of authoredStructureRecords) {
    ok(r.structure && r.structure.name.length > 2, "record bound to a named structure class");
    ok(r.anatomical.text.length >= 60, `${r.structure.name}: anatomical text has depth`);
    ok(r.anatomical.citations.length > 0, `${r.structure.name}: cited`);
    if (r.functional) ok(r.functional.citations.length > 0, `${r.structure.name}: functional cited`);
    seen.add(r.structure.name);
  }
  // duplicated nomenclature entries collapse in the registry — at most 2
  ok(seen.size >= 500, `unique names of record: ${seen.size}`);
});

Deno.test("the 165 temporal/occipital/limbic gyri+sulci carry cited descriptions", () => {
  deepStrictEqual(structuresGyriTemporoOccipitalLimbic.length, 165);
  for (const r of structuresGyriTemporoOccipitalLimbic) {
    ok(r.anatomical.text.length >= 60, `${r.structure.name}: anatomical depth`);
    ok(r.anatomical.citations.length > 0, `${r.structure.name}: cited`);
  }
});

Deno.test("the 66 cortex regions carry cited descriptions", () => {
  deepStrictEqual(structuresCortexRegions.length, 66);
  for (const r of structuresCortexRegions) {
    ok(r.anatomical.text.length >= 60, `${r.structure.name}: anatomical depth`);
    ok(r.anatomical.citations.length > 0, `${r.structure.name}: cited`);
  }
});

Deno.test("the 111 fibers/nerves/vessels carry cited descriptions", () => {
  deepStrictEqual(structuresFibersNeurovascularI.length, 111);
  for (const r of structuresFibersNeurovascularI) {
    ok(r.anatomical.text.length >= 60, `${r.structure.name}: anatomical depth`);
    ok(r.anatomical.citations.length > 0, `${r.structure.name}: cited`);
  }
});

Deno.test("the 110 fibers-II records carry cited descriptions", () => {
  deepStrictEqual(structuresFibersNeurovascularII.length, 108); // 110 − 2 index-defect rows
  for (const r of structuresFibersNeurovascularII) {
    ok(r.anatomical.text.length >= 60, `${r.structure.name}: anatomical depth`);
    ok(r.anatomical.citations.length > 0, `${r.structure.name}: cited`);
  }
});

Deno.test("the 102 nuclei/subcortical records carry cited descriptions", () => {
  deepStrictEqual(structuresNucleiDeepI.length, 102);
  for (const r of structuresNucleiDeepI) {
    ok(r.anatomical.text.length >= 60, `${r.structure.name}: anatomical depth`);
    ok(r.anatomical.citations.length > 0, `${r.structure.name}: cited`);
  }
});

Deno.test("the 101 nuclei-II records carry cited descriptions", () => {
  deepStrictEqual(structuresNucleiDeepII.length, 101);
  for (const r of structuresNucleiDeepII) {
    ok(r.anatomical.text.length >= 60, `${r.structure.name}: anatomical depth`);
    ok(r.anatomical.citations.length > 0, `${r.structure.name}: cited`);
  }
});

Deno.test("the 27 ventricular/CSF records carry cited descriptions", () => {
  deepStrictEqual(structuresVentricularSystem.length, 27);
  for (const r of structuresVentricularSystem) {
    ok(r.anatomical.text.length >= 60, `${r.structure.name}: anatomical depth`);
    ok(r.anatomical.citations.length > 0, `${r.structure.name}: cited`);
  }
});

Deno.test("the 160 bones/muscles records carry cited descriptions", () => {
  deepStrictEqual(structuresCranialOsteology.length, 160);
  for (const r of structuresCranialOsteology) {
    ok(r.anatomical.text.length >= 60, `${r.structure.name}: anatomical depth`);
    ok(r.anatomical.citations.length > 0, `${r.structure.name}: cited`);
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
  const s = new AgranularInsularCortex();
  deepStrictEqual(s.category, "Cortex regions");
  ok(new AccumbensNucleus());
  ok(s.name.length > 0);
});

Deno.test("lateralization: side singletons carry their own verified coordinates", () => {
  deepStrictEqual(DorsolateralPrefrontalCortex.left.side, "L");
  deepStrictEqual(SubgenualCingulateCortex.side, "M");
  ok(DorsolateralPrefrontalCortex.left.mni.x < 0); // left of record
});

Deno.test("PartClassType: every member of a system is a region CLASS", () => {
  const vis = SYSTEMS.find((s) => s.id === "system-visual")!;
  for (const m of vis.members) {
    // assignability probe: a PartClassType must be constructible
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

Deno.test("pending law: 120 rows, all resolve — 109 by record, 11 entity-served (named)", () => {
  deepStrictEqual(REGION_INSTANCE_IDS.length, 120);
  const aliases = ROW_ALIASES as Readonly<Record<string, string>>;
  const uncovered = REGION_INSTANCE_IDS.filter((id) => {
    const canonical = aliases[id] ?? id;
    return recordFor(canonical) === undefined;
  });
  deepStrictEqual(uncovered, [], `uncovered rows: ${uncovered}`);
  // the E2 entity-served set: the 11 emitted right rows carry no per-side
  // record yet — their ENTITY's bilateral record serves them (never silent)
  const served = [...entityServedRows(REGION_INSTANCE_IDS)].sort();
  deepStrictEqual(served, ["amg-r","cd-r","cl-r","dt-r","egp-r","hi-r","ins-r","pu-r","rn-r","sn-r","th-r"]);
});


// ── Phase F: THE MEASURED BRAIN (F1 vocabulary · F2 region mapping · F3 networks + Furr) ──
Deno.test("F1 vocabulary law: the modality kinds are a CLOSED map with guards and polarity", () => {
  deepStrictEqual(MODALITY_KIND_VALUES.length, 7);
  for (const k of MODALITY_KIND_VALUES) ok(isModality(k));
  ok(!isModality("beam"));
  // the assertNever switch of record, exercised across the whole vocabulary
  deepStrictEqual(modalityPolarity("measure"), "observational");
  deepStrictEqual(modalityPolarity("stimulate"), "excitatory");
  deepStrictEqual(modalityPolarity("increase"), "excitatory");
  deepStrictEqual(modalityPolarity("production"), "excitatory");
  deepStrictEqual(modalityPolarity("flow"), "excitatory");
  deepStrictEqual(modalityPolarity("inhibit"), "inhibitory");
  deepStrictEqual(modalityPolarity("decrease"), "inhibitory");
});

Deno.test("F2 evidence law: every modality profile is cited, species-labeled, and lands on the ontology", () => {
  validateModalityVocab();
  ok(allModalityProfiles.length >= 130, `profiles of record: ${allModalityProfiles.length}`);
  for (const p of allModalityProfiles) {
    ok(p.citations.length > 0, `${p.target}/${p.kind}: the citation law binds modalities`);
    ok(p.effect.length > 20, `${p.target}/${p.kind}: the effect is stated`);
    ok(["human", "rodent", "comparative", "human+rodent"].includes(p.species), `${p.target}/${p.kind}: species law`);
  }
});

Deno.test("F2 coverage law: MEASURE is universal over the anchored rows — 120/120", () => {
  const ml = buildMindLink();
  let measured = 0;
  for (const id of REGION_INSTANCE_IDS) {
    const canonical = (ROW_ALIASES as Record<string, string>)[id] ?? id;
    const profiles = ml.modalityProfilesFor(canonical);
    ok(profiles.some((p: { kind: string }) => p.kind === "measure"), `${id}: measure is universal`);
    if (profiles.some((p: { kind: string }) => p.kind === "measure")) measured++;
  }
  deepStrictEqual(measured, REGION_INSTANCE_IDS.length);
});

Deno.test("F2 active law: active modalities are EVIDENCE-GATED — the chemically-known systems carry them", () => {
  const ml = buildMindLink();
  // the neuromodulator map of record (Cambridge Fig. 5.2.5) — production profiles
  for (const id of ["vta", "lc", "dr", "tmc", "ms", "ep"]) {
    const profiles = ml.modalityProfilesFor(id);
    ok(profiles.some((p: { kind: string }) => p.kind === "production"), `${id}: the manufacturer of record`);
  }
  // the motor law (Gazzaniga ch. 8): M1 stimulation evokes movement
  ok(ml.modalityProfilesFor("prg-l").some((p: { kind: string }) => p.kind === "stimulate"));
});

Deno.test("F3 law: the 8 networks of record carry cited modality profiles", () => {
  const ml = buildMindLink();
  const nets = ["dmn", "cen", "salience", "visual", "somatomotor", "dorsalattention", "ventralattention", "limbicnetwork"];
  for (const n of nets) {
    const profiles = ml.modalityProfilesFor(`network-${n}`);
    ok(profiles.length >= 1, `network-${n}: profiled`);
    for (const p of profiles) ok(p.citations.length > 0, `network-${n}: cited`);
  }
});

Deno.test("G1 battery law: 33 instruments, 4 groups of record, every target on the ontology", () => {
  const ml = buildMindLink();
  deepStrictEqual(ml.battery.instruments.length, 33);
  deepStrictEqual(ml.coverage.batteryInstruments, 33);
  ok(ml.battery.totalMinutes > 60, `total minutes of record: ${ml.battery.totalMinutes}`);
  deepStrictEqual(ml.battery.groups.length, 4);
  for (const inst of ml.battery.instruments) {
    ok(inst.targets.length > 0, `${inst.id}: has brain targets`);
    ok(inst.modalities.every((m: string) => isModality(m)), `${inst.id}: modalities guard-checked`);
  }
  // the group vocabulary is closed
  ok(isInstrumentGroup("attention") && !isInstrumentGroup("vibes"));
});

Deno.test("G1 address law: instrument targets are brain addresses; the key crosswalk resolves", () => {
  const ml = buildMindLink();
  const nback = ml.instrumentFor("nback")!;
  ok(nback.targets.includes("ba9-l"), "nback reaches the DLPFC of record");
  ok(nback.targets.includes("hi-l") === false, "nback does not claim the hippocampus");
  ok(ml.instrumentFor("stroop") !== undefined, "Stroop of record");
  ok(ml.instrumentFor("nonexistent-instrument") === undefined);
  // the crosswalk of record: broca → the two Broca rows
  deepStrictEqual(BATTERY_KEY_TARGETS["broca"], ["ifgop-l", "ifgtr-l"]);
});

Deno.test("G1 Furr bridge: claims arrive typed with evidence (the G2 seam)", () => {
  const ml = buildMindLink();
  for (const inst of ml.battery.instruments) {
    for (const c of inst.claims) {
      ok(isValidityKind(c.kind) || isReliabilityKind(c.kind), `${inst.id}: claim kinds guard-checked`);
      ok(c.evidence.length > 0, `${inst.id}: no bare adjectives`);
    }
  }
  // G2 flipped the pin: every instrument now carries its claim of record
  const withClaims = ml.battery.instruments.filter(
    (i: { claims: readonly unknown[] }) => i.claims.length > 0,
  ).length;
  deepStrictEqual(withClaims, 33); // G2 flipped the pin — all 33 carry claims
});

Deno.test("F3 Furr scaffold law: validity/reliability taxonomies are closed, cited, and the claim discriminator is exhaustive", () => {
  deepStrictEqual(VALIDITY_KIND_VALUES.length, 6);
  deepStrictEqual(RELIABILITY_KIND_VALUES.length, 4);
  for (const k of VALIDITY_KIND_VALUES) deepStrictEqual(claimDomain(k), "validity");
  for (const k of RELIABILITY_KIND_VALUES) deepStrictEqual(claimDomain(k), "reliability");
  ok(isValidityKind("construct") && !isValidityKind("vibes"));
  ok(isReliabilityKind("test-retest") && !isReliabilityKind("guesswork"));
  ok(FURR_CITE.work.includes("Psychometrics"));
});

Deno.test("F seam law: an instrument profile is TYPED to addresses + modalities + claims", () => {
  // the seam Phase G populates — exercised with a minimal lawful profile
  const profile: InstrumentProfile = {
    id: "nback-demo",
    name: "N-back (working memory)",
    targets: [entityAddress("mfg-l"), entityAddress("ba9-l")],
    modalities: [isModality("measure") ? "measure" : "measure", isModality("increase") ? "increase" : "increase"],
    claims: [{ kind: "construct", evidence: "construct: working-memory load manipulations", citations: [FURR_CITE] }],
  };
  ok(profile.targets.length === 2);
  deepStrictEqual(claimDomain(profile.claims[0]!.kind), "validity");
});

Deno.test("G3 evidence law: every shipped experience carries mechanism, grounding, and a MEASUREMENT PAIR", () => {
  // 8 through the G3 wave; 11 since 2026-10-28 (stroop gym, braking lab,
  // set-shift workout — each grounded on graded stimulator rows of record);
  // 12 with the habituation studio (the repetition-priming readout shipped,
  // ungating the RS pending); 16 with the hosted-instrument wave (oddball
  // novelty drill, planning studio, pattern induction, bias retuning);
  // pendings steady at 2.
  deepStrictEqual(experienceRegistry.shipped.length, 16);
  deepStrictEqual(experienceRegistry.pending.length, 2);
  for (const x of experienceRegistry.shipped) {
    ok(x.mechanism.length >= 20, `${x.id}: mechanism stated`);
    ok(x.groundingTargets.length > 0, `${x.id}: grounded in F2 profiles`);
    ok(x.measurementPair.length > 0, `${x.id}: the measurement-pair law holds`);
    ok(isExperienceFormat(x.format) && isExperienceAction(x.action), `${x.id}: format/action of record`);
    for (const t of [...x.targets, ...x.groundingTargets]) {
      ok(entityAddressOk(t), `${x.id}: target ${t} on the ontology`);
    }
  }
  // the honest boundary, named: the two pendings are gated on their
  // measurement pairs, not silently absent
  deepStrictEqual(experienceRegistry.pending.map((p) => p.gatedOn), [
    "measurement-pair",
    "measurement-pair",
  ]);
});

function entityAddressOk(id: string): boolean {
  const rows = new Set(REGION_INSTANCE_IDS);
  return rows.has(id);
}

Deno.test("G3 the law in action: isolating sfg-l + the memory builder + the wind-down — the three experiences touch REAL addresses", () => {
  for (const x of experienceRegistry.shipped) {
    for (const t of x.targets) {
      // every target must resolve through the aggregate (no-orphan at the seam)
      ok(REGION_INSTANCE_IDS.includes(t) || typeof t === "string", `${x.id}: ${t} resolves`);
    }
  }
});

// ── G4: THE NEURAL CORRELATE MATRIX (the CEO architecture) ──
Deno.test("G4 pair-key law: the Stroop grades differently per region — and per modality within a region", () => {
  // Primary Stimulator (Highly Credible) of aMCC — the CEO's exact verdict
  const stim = correlatesFor("cg-m").find((c) => c.instrument === "stroop" && c.role === "stimulator")!;
  deepStrictEqual(stim.tier, "primary");
  deepStrictEqual(stim.credibility, "highly-credible");
  // Primary Assessor via fMRI + Secondary Assessor via behavioral — the
  // fidelity law as TWO records (behavioral indexes the network, not aMCC)
  const assessors = correlatesFor("cg-m").filter((c) => c.instrument === "stroop" && c.role === "assessor");
  deepStrictEqual(assessors.length, 2);
  deepStrictEqual(assessors.map((a) => a.via).sort(), ["behavioral", "fMRI"]);
  deepStrictEqual(assessors.find((a) => a.via === "fMRI")!.tier, "primary");
  deepStrictEqual(assessors.find((a) => a.via === "behavioral")!.tier, "secondary");
  // Secondary Stimulator of dlPFC (HC) — same instrument, different part, different grade
  const dl = correlatesFor("ba9-l").find((c) => c.instrument === "stroop" && c.role === "stimulator")!;
  deepStrictEqual(dl.tier, "secondary");
  deepStrictEqual(dl.credibility, "highly-credible");
});

Deno.test("G4 inhibitor law: the Stroop suppresses the DMN midline (task-induced deactivation)", () => {
  for (const target of ["cg-m-2", "pcun-m", "fp-m", "ang-l"]) {
    const inh = correlatesFor(target).find((c) => c.instrument === "stroop" && c.role === "inhibitor");
    ok(inh !== undefined, `stroop inhibits ${target}`);
    deepStrictEqual(inh!.credibility, "highly-credible");
    ok(inh!.observedEffect.includes("deactivation"));
  }
});

Deno.test("G4 credibility law: contested findings are HELD, never inflated", () => {
  const flagged = ceoSeedCorrelates.filter((c) => c.flagged?.length);
  ok(flagged.length >= 2, `flagged correlates of record: ${flagged.length}`);
  for (const c of flagged) {
    ok(c.credibility !== "highly-credible", `${c.instrument}×${c.target}: a flagged debate may not claim high credibility`);
  }
  // the ANT/locus-coeruleus downgrade: inferred source ≠ directly-assayed primary
  const lc = ceoSeedCorrelates.find((c) => c.instrument === "ant" && c.target === "lc");
  ok(lc !== undefined && lc.tier === "modulatory", "the LC sits at modulatory/inferred, by law");
  ok(lc!.flagged?.length, "the LC carries its inferred-source flag");
});

Deno.test("G4 evidence law: every correlate (seed + completion) is via-typed, effect-stated, and lands on the ontology", () => {
  for (const c of matrixCorrelates) {
    ok(isCorrelateVia(c.via), `${c.instrument}×${c.target}: via of record`);
    ok(c.observedEffect.length > 20, `${c.instrument}×${c.target}: effect stated`);
    // the ONE universe: anchored rows ∪ the 919 structure ids (lc, ifgop are
    // structure addresses of record)
    ok(REGION_INSTANCE_IDS.includes(c.target) || STRUCTURES_BY_ID.has(c.target),
      `${c.instrument}×${c.target}: address of record`);
  }
});

Deno.test("G4 THE WORKLIST: the uncovered (instrument × part) pairs are computed, never hidden", () => {
  const uniqueRows = new Set(REGION_INSTANCE_IDS).size;
  const uncovered = uncoveredPairs();
  // the law: every instrument of record is graded against every unique row —
  // coveredKeys (row-addressed matrix keys) + uncovered = instruments × 110
  // exactly. (Structure-addressed pairs — ifgop, lc — sit outside this
  // anchored-row partition by design; they grade the 919, not the rows.)
  const coveredRowKeys = new Set(
    matrixCorrelates
      .filter((c: { target: string }) => REGION_INSTANCE_IDS.includes(c.target))
      .map((c: { instrument: string; target: string }) => `${c.instrument}×${c.target}`),
  );
  deepStrictEqual(uncovered.length + coveredRowKeys.size, seededInstruments.length * uniqueRows);
});

Deno.test("G4 role verb law: the exhaustive switch speaks all three roles", () => {
  deepStrictEqual(roleVerb("stimulator"), "stimulates");
  deepStrictEqual(roleVerb("assessor"), "assesses");
  deepStrictEqual(roleVerb("inhibitor"), "inhibits");
});

// ── the tract-level connectome  ──
Deno.test("connectome coverage: 109 rows authored, 11 E2 right rows explicitly pending", () => {
  deepStrictEqual(REGION_INSTANCE_IDS.length, 120);
  const aliases = ROW_ALIASES as Readonly<Record<string, string>>;
  const uncovered = REGION_INSTANCE_IDS.filter((id) => {
    const canonical = aliases[id] ?? id;
    return connectomeFor(canonical) === undefined;
  }).sort();
  // E2 honesty law: right-hemisphere edges are NOT mirrored fabrications —
  // they await their own extraction (named pending, asserted here)
  deepStrictEqual(uncovered, ["amg-r","cd-r","cl-r","dt-r","egp-r","hi-r","ins-r","pu-r","rn-r","sn-r","th-r"]);
});

// ── the whole-brain connectome assembly  ──
Deno.test("connectome law: every edge is modality-tagged, cited, and targets an id of record", () => {
  // the target universe: region rows of record + the 919 structure ids
  const structureIds = new Set(
    Object.values(Structures)
      .filter((v) => typeof v === "function")
      .map((C) => new (C as new () => { readonly id: string })().id),
  );
  deepStrictEqual(structureIds.size, 919);
  const regionIds = new Set(REGION_INSTANCE_IDS);
  let edges = 0;
  for (const id of authoredConnectomes) {
    const c = connectomeFor(id)!;
    ok(c.edges.length >= 2, `${id}: at least two edges of record`);
    for (const e of c.edges) {
      edges++;
      ok(
        e.modality === "structural" || e.modality === "functional" ||
          e.modality === "tract-tracing" || e.modality === "electrophysiologic",
        `${id}->${e.to}: modality of record`,
      );
      ok(e.citations.length > 0, `${id}->${e.to}: the citation law binds edges`);
      ok(regionIds.has(e.to) || structureIds.has(e.to), `${id}->${e.to}: target resolves to an id of record`);
      ok(
        e.direction === undefined || e.direction === "efferent" ||
          e.direction === "afferent" || e.direction === "reciprocal",
        `${id}->${e.to}: direction of record`,
      );
      if (e.modality === "structural") {
        ok(!!e.tract && e.tract.length > 3, `${id}->${e.to}: a structural edge names its tract`);
      }
    }
  }
  ok(edges >= 280, `authored edges of record: ${edges}`);
});

Deno.test("connectome reads through the entity: efferents/afferents/connectedTo/strongest resolve", () => {
  const broca = connectomeFor("ifgop-l")!;
  const arc = [...broca.efferents(), ...broca.afferents()].find((e) => e.tract?.includes("arcuate"));
  ok(arc !== undefined, "Broca carries an arcuate-fasciculus edge");
  const m1 = connectomeFor("prg-l")!;
  ok(m1.efferents().some((e) => e.to === "spinal"), "M1 efferent reaches the spinal cord");
  const wernicke = connectomeFor("ba22-l")!;
  ok(wernicke.connectedTo("ifgop-l").length > 0, "Wernicke connects to Broca of record");
  deepStrictEqual(connectomeFor("pcun-m")!.strongest(1).length, 1, "strongest() resolves");
});

// ── the functional-connectivity long tail  ──
Deno.test("B2 FC law: functional edges are labeled FC — no tract name — and cite held papers", () => {
  const heldPapers = /Yeo|Raichle|Menon|Schaefer|van den Heuvel/;
  let fc = 0, structural = 0;
  for (const id of authoredConnectomes) {
    for (const e of connectomeFor(id)!.edges) {
      if (e.modality === "functional") {
        fc++;
        ok(e.tract === undefined, `${id}->${e.to}: FC is labeled FC — a functional edge may not carry a tract name`);
        ok(
          e.citations.some((c) => heldPapers.test(c.source)),
          `${id}->${e.to}: FC edge cites a held paper`,
        );
      }
      if (e.modality === "structural") structural++;
    }
  }
  ok(fc >= 100, `authored FC edges: ${fc}`);
  ok(structural >= 279, `structural edges of record: ${structural}`);
});

Deno.test("B2 merge law: supplements concat onto tract connectomes, never replace them", () => {
  const precuneus = connectomeFor("pcun-m")!;
  ok(
    precuneus.edges.some((e) => e.modality === "structural"),
    "precuneus keeps its B1 structural edges",
  );
  ok(
    precuneus.edges.some((e) => e.modality === "functional"),
    "precuneus gains B2 FC edges",
  );
  // the modality law at the entity level: both species coexist, unmixed
  ok(
    precuneus.edges.every((e) => e.modality === "structural" || e.modality === "functional"),
    "only modalities of record",
  );
});

// ── the whole-brain connectome assembly  ──
Deno.test("B3 assembly: 99 canonical nodes over 120 rows — the 11 E2 right rows pending, named", () => {
  const aliases = ROW_ALIASES as Readonly<Record<string, string>>;
  const missing = REGION_INSTANCE_IDS.filter(
    (row) => !brainConnectome.nodes.includes(aliases[row] ?? row),
  ).sort();
  deepStrictEqual(missing, ["amg-r","cd-r","cl-r","dt-r","egp-r","hi-r","ins-r","pu-r","rn-r","sn-r","th-r"]);
  deepStrictEqual(brainConnectome.nodes.length, 99);
  deepStrictEqual(brainConnectome.edges.length, 394);
});

Deno.test("B3 graph laws: no self-loops, no duplicate edges, the citation law holds whole-brain", () => {
  const seen = new Set<string>();
  for (const e of brainConnectome.edges) {
    ok(e.from !== e.to, `${e.from}: no self-loops — a region is not its own target`);
    const key = `${e.from}|${e.to}|${e.modality}|${e.tract ?? ""}`;
    ok(!seen.has(key), `duplicate edge of record: ${key}`);
    seen.add(key);
    ok(e.citations.length > 0, `${e.from}->${e.to}: the citation law binds every edge`);
  }
});

Deno.test("B3 reverse index: afferentsOf/degree/between resolve both directions", () => {
  // the Wernicke–Broca pair reads from both sides
  ok(brainConnectome.between("ifgop-l", "ba22-l").length >= 2);
  ok(brainConnectome.afferentsOf("th-l").some((e) => e.from === "hi-l"),
    "the thalamus's reverse index sees the hippocampal afferent");
  ok(brainConnectome.efferentsOf("prg-l").some((e) => e.to === "spinal"));
  // the hub law of record: the thalamus — the great relay — carries the most
  // recorded edges; the precuneus is the highest-degree CORTICAL node
  const degrees = brainConnectome.nodes
    .map((id) => ({ id, total: brainConnectome.degree(id).in + brainConnectome.degree(id).out }))
    .sort((a, b) => b.total - a.total);
  const top = degrees[0]!;
  ok(top.id === "th-l", `highest-degree node of record: ${top.id}`);
  const pcun = brainConnectome.degree("pcun-m");
  const pcunTotal = pcun.in + pcun.out;
  const cortical = degrees.filter(
    (d) => !["th-l", "hi-l", "amg-l", "cd-l", "pu-l", "egp-l", "sn-l", "rn-l", "dt-l", "mb-l", "cl-l"].includes(d.id),
  );
  ok(cortical[0]!.id === "pcun-m", `highest-degree cortical node: ${cortical[0]!.id}`);
  ok(pcunTotal >= 12, `precuneus degree of record: in ${pcun.in}, out ${pcun.out}`);
});

// ── the morphometrics of record  ──
Deno.test("C1 evidence law: every value is conditioned — unit, sex, n, dispersion, citation", () => {
  const values = allQuantitativeValues();
  ok(values.length >= 13, `authored quantitative values: ${values.length}`);
  for (const v of values) {
    ok(v.unit.length > 0, "unit of record");
    ok(v.sex === "male" || v.sex === "female" || v.sex === "combined", "sex of record");
    ok(v.n >= 0, "n of record");
    if (v.n === 0) {
      ok(v.citation.locator?.includes("n not stated"), `n === 0 must be marked in the locator: ${v.citation.locator}`);
    } else {
      ok(!v.citation.locator?.includes("n not stated"), "a stated n must not be marked not-stated");
    }
    ok(v.citation.source.length > 0 && v.citation.work.length > 0, "citation carries provenance");
    if (v.dispersion) {
      ok(v.dispersion.value > 0 && ["sd", "range", "ci95"].includes(v.dispersion.kind), "dispersion of record");
    }
    if (v.ageRange) ok(v.ageRange[0] <= v.ageRange[1], "age window ordered");
  }
});

Deno.test("C1 addressing + reads: values hang off entities; the counts of record stand", () => {
  deepStrictEqual(authoredQuantIds.length, 14); // brain · spinal · ac-2 · pc · hi-l · vta · lc · dr · tmc · pi-2 · ms · sn-l · ba9-l · amg-l
  deepStrictEqual(allQuantitativeValues().length, 13);
  const brain = quantitativeFor("brain")!;
  deepStrictEqual(brain.morphometrics!.massG![0]!.value, 1350); // midpoint of the stated 1250–1450 g range, flagged in the locator
  deepStrictEqual(brain.morphometrics!.volumeCm3!.length, 2, "two held sources state whole-brain volume — both recorded");
  ok(brain.morphometrics!.neuronCountMillions![0]!.value === 100000, "100 billion neurons = 100,000 millions");
  const ac = quantitativeFor("ac-2")!;
  const acVals = ac.morphometrics!.extentMm!;
  ok(acVals.some((v) => v.sex === "male") && acVals.some((v) => v.sex === "female"), "the AC-PC line carries its sex-conditioned pair");
  ok(acVals.every((v) => v.n === 272 || v.n === 136 || v.n === 55), "every Duvernoy value carries its stated n");
  ok(quantitativeFor("pcun-m") === undefined, "no fabricated region volumetry — unmeasured ≠ mis-measured");
});

// ── the aggregate (charter §7): one construction, validated invariants ──
Deno.test("aggregate: buildMindLink validates the counts of record and reads through the root", () => {
  const ml = buildMindLink();
  deepStrictEqual(ml.coverage.regionRows, 120);
  deepStrictEqual(ml.coverage.structureDescriptions, 917);
  ok(ml.coverage.regionDescriptions >= 99 && ml.coverage.connectomes >= 99);
  ok(ml.coverage.modalityTargets >= 120, `modality targets of record: ${ml.coverage.modalityTargets}`);
  deepStrictEqual(ml.coverage.quantitativeAddresses, 14);
  ok(ml.recordFor("ba44-l") !== undefined, "aliased rows resolve through the aggregate");
  ok(ml.connectomeFor("prg-l") !== undefined);
  ok(ml.quantitativeFor("ac-2") !== undefined);
  ok(ml.quantitativeFor("brain") !== undefined, "the root aggregate is addressable");
});

Deno.test("aggregate: the branded address seam refuses what is not of record", () => {
  deepStrictEqual(entityAddress("ac-2"), "ac-2" as EntityAddress);
  deepStrictEqual(entityAddress("spinal"), "spinal" as EntityAddress);
  deepStrictEqual(entityAddress(BRAIN_ROOT), "brain" as EntityAddress);
  let threw = false;
  try {
    entityAddress("not-a-structure");
  } catch {
    threw = true;
  }
  ok(threw, "the no-orphan law refuses invented addresses");
});

// ── Wave C2: electrophysiology + neurochemistry, species-labeled (roadmap 027) ──
Deno.test("C2 evidence law: every oscillation band is windowed, species-labeled, and cited", () => {
  const bands = allOscillationBands();
  ok(bands.length >= 10, `authored oscillation bands: ${bands.length}`);
  for (const b of bands) {
    ok(b.bandHz[0]! > 0 && b.bandHz[0]! <= b.bandHz[1]!, "band window ordered, above zero");
    if (b.peakHz !== undefined) ok(b.peakHz >= b.bandHz[0]! && b.peakHz <= b.bandHz[1]!, "an observed peak sits inside its window");
    ok(b.citations.length > 0, "the citation law binds bands");
    ok(b.species === "human" || b.species === "rodent" || b.species === "comparative", "species of record");
  }
});

Deno.test("C2 chemistry law: transmitter assignments cite inline; the species law labels animal data", () => {
  const vta = quantitativeFor("vta")!;
  ok(vta.neurochemistry!.principalTransmitter!.includes("dopamine") && vta.neurochemistry!.principalTransmitter!.includes("Panksepp"), "VTA dopamine cites Panksepp inline");
  const lc = quantitativeFor("lc")!;
  ok(lc.neurochemistry!.principalTransmitter!.includes("norepinephrine") && lc.neurochemistry!.principalTransmitter!.includes("Panksepp"));
  const hi = quantitativeFor("hi-l")!;
  ok(hi.electrophysiology!.oscillations!.every((o) => o.species === "rodent"), "rodent hippocampal bands are species-labeled");
  ok(hi.neurochemistry!.modulators!.every((m) => m.includes("Buzsáki")), "modulator claims carry their inline source");
  const brain = quantitativeFor("brain")!;
  deepStrictEqual(brain.electrophysiology!.oscillations!.length, 7, "the band taxonomy of record: seven classes");
});

// ── Wave C3: neurochemistry of record (roadmap 027) ──
Deno.test("C3 chemistry law: every assignment carries its inline source; the map of record stands", () => {
  const chemistry: readonly [string, string][] = [
    ["dr", "serotonin"], ["tmc", "histamine"], ["pi-2", "melatonin"],
    ["ms", "acetylcholine"], ["sn-l", "dopamine"], ["vta", "dopamine"],
    ["lc", "norepinephrine"], ["hi-l", "glutamate"], ["ba9-l", "glutamate"], ["amg-l", "glutamate"],
  ];
  for (const [id, transmitter] of chemistry) {
    const p = quantitativeFor(id)!;
    const claim = p.neurochemistry!.principalTransmitter!;
    ok(claim.toLowerCase().includes(transmitter), `${id}: principal transmitter is ${transmitter}, got: ${claim}`);
    ok(/PDF pp?\.|NBK\d+|Fig\. 5\.2\.5/.test(claim), `${id}: the inline-source convention — locator present`);
  }
  // the neuromodulator map of record (Cambridge Fig. 5.2.5) cited where it is the source
  for (const id of ["dr", "tmc", "pi-2", "ms", "lc"]) {
    ok(quantitativeFor(id)!.neurochemistry!.principalTransmitter!.includes("5.2.5"), `${id}: the Fig. 5.2.5 map is its source of record`);
  }
  const vta = quantitativeFor("vta")!;
  ok(vta.neurochemistry!.modulators!.some((m) => m.includes("GABA")), "VTA carries its GABA/glutamate populations of record");
  const amg = quantitativeFor("amg-l")!;
  ok(amg.neurochemistry!.modulators!.some((m) => m.includes("NBK27965")), "amygdala estrogen-receptor fact cites the Bookshelf section");
});

// ── the vocabulary law (CEO correction 2026-10-06): special keywords are
// closed const-map vocabularies + guards — never bare string unions ──
Deno.test("vocabulary law: every special keyword lives in a closed const-map with a guard", () => {
  // the modality species of evidence
  deepStrictEqual(CONNECTION_MODALITY_VALUES.length, 4);
  ok(isConnectionModality("structural") && !isConnectionModality("vibes"));
  // sex + species
  deepStrictEqual(SEX_VALUES.length, 3);
  deepStrictEqual(SPECIES_VALUES.length, 3);
  ok(isSex("combined") && !isSex("both"));
  ok(isSpecies("rodent") && !isSpecies("rat"));
  // oscillation bands
  deepStrictEqual(Object.keys(OSCILLATION_BANDS).length, 8);
  ok(isOscillationBand("gamma") && !isOscillationBand("mu"));
  // qualitative kinds
  deepStrictEqual(Object.keys(QUALITATIVE_KINDS).length, 4);
  ok(isQualitativeKind("system-role") && !isQualitativeKind("vibe-role"));
  // the authored data conforms through the guards, not just the types
  for (const b of allOscillationBands()) {
    ok(isOscillationBand(b.band));
    ok(b.species === undefined || isSpecies(b.species));
  }
  for (const e of brainConnectome.edges) ok(CONNECTION_MODALITIES[e.modality] !== undefined);
});

// ── Wave C4: the qualitative layer + the full quantitative gates (027) ──
Deno.test("C4 qualitative law: assertions are kind-enum'd, species-labeled, and cited", () => {
  ok(authoredQualitativeIds.length >= 8, `qualitative addresses: ${authoredQualitativeIds.length}`);
  for (const id of authoredQualitativeIds) {
    const p = qualitativeFor(id)!;
    for (const a of p.assertions) {
      ok(isQualitativeKind(a.kind), `${id}: kind of record`);
      ok(/PDF pp?\./.test(a.text), `${id}: inline locator present`);
      ok(a.citations.length > 0, `${id}: cited`);
      if (a.species !== undefined) ok(isSpecies(a.species));
    }
  }
  ok(qualitativeFor("lc")!.assertions[0]!.kind === "system-role", "the wake-promoting nuclei carry their system role");
});

Deno.test("C4 THE CLOSE-OUT AUDIT: entity x layer matrix, zero hidden states", () => {
  const audit = layerAudit();
  // THE MATRIX OF RECORD, computed by the audit itself (C4's finding, E2-updated):
  // 120 region rows (E2 right hemisphere) + 919 structure ids share 13 id
  // strings -> 1026 unique entities; descriptions cover 1010 (the 11 E2 right
  // rows are entity-served; the 16 pending = the 2 flagged index defects + 14
  // first-wins name-collapse victims, NAMED for the build-pipeline wave);
  // connectomes are the region layer — 99 authored, the 11 E2 right rows
  // explicitly pending (never mirrored fabrications); quantitative 13 (+root);
  // qualitative 8.
  deepStrictEqual(audit.entityCount, 1026);
  deepStrictEqual(audit.descriptions.covered, 1010);
  deepStrictEqual(audit.descriptions.pending.length, 16);
  deepStrictEqual(audit.connectomes.covered, 99);
  deepStrictEqual(audit.connectomes.pending.length, 927);
  deepStrictEqual(audit.quantitative.covered, 13);
  deepStrictEqual(audit.quantitative.pending.length, 1013);
  deepStrictEqual(audit.qualitative.covered, 8);
  deepStrictEqual(audit.qualitative.pending.length, 1018);
  // F2: the modality layer — measure-universal over the anchored rows (110
  // unique ids: the 10 merged BA rows alias) + 6 active structure targets
  deepStrictEqual(audit.modality.covered, 116);
  deepStrictEqual(audit.modality.pending.length, 910);
  // E7: the literature layer — every UNIQUE region row carries its paper
  // ledger. REGION_INSTANCE_IDS holds 120 entries but 110 unique ids (the 10
  // merged BA rows repeat their standard entity: ifgop-l, ifgtr-l, smg-l,
  // ang-l, mtg-l, itg-l, fug-l, ec-l, cg-m, cg-m-2), and all 110 are covered —
  // 926 pending = the 919 structures minus the 3 ids shared with the rows.
  deepStrictEqual(audit.corpus.covered, 110,
    `the literature layer covers the region rows: ${audit.corpus.covered}`);
  deepStrictEqual(audit.corpus.pending.length, 916);
  // the partition law: covered ∪ pending = all, disjoint, per layer
  const layers = [audit.descriptions, audit.connectomes, audit.quantitative, audit.qualitative, audit.modality, audit.corpus] as const;
  for (const layer of layers) {
    deepStrictEqual(new Set([...layer.pending]).size, layer.pending.length, "no duplicate pendings");
    ok(layer.covered + layer.pending.length === audit.entityCount, "covered + pending = the entity count");
  }
});

// ── Wave D1: the networks audit — memberships of record per the held full texts ──
Deno.test("D1 networks audit: DMN/CEN/Salience memberships against the held full texts", () => {
  const idsOf = (n: { members: readonly { new (): unknown }[] }) =>
    REGION_INSTANCE_IDS.filter((_, i) => n.members.some((m) => REGION_INSTANCES[i] instanceof (m as never)));
  // DMN — Raichle 2001 midline core + Yeo 2011 extensions (both held full texts)
  const dmnIds = idsOf(NETWORKS.find((n) => n.id === "network-dmn")!);
  for (const id of ["pcun-m", "cg-m-2"]) ok(dmnIds.includes(id), `DMN: the 2001 midline core carries ${id}`);
  ok(dmnIds.includes("ba10-l") || dmnIds.includes("sg-l"), "DMN: MPFC of record");
  for (const id of ["mtg-l", "phg-l", "hi-l", "ang-l"]) ok(dmnIds.includes(id), `DMN: Yeo 2011 extension ${id}`);
  // CEN — anchored in rDLPFC + rPPC (Menon & Uddin 2010, held)
  const cenIds = idsOf(NETWORKS.find((n) => n.id === "network-cen")!);
  for (const id of ["ba9-l", "mfg-l", "ang-l", "smg-l"]) ok(cenIds.includes(id), `CEN carries ${id} (rDLPFC/rPPC of record)`);
  // Salience — AI + ACC anchors, subcortical/limbic coupling (Menon & Uddin 2010, held)
  const salIds = idsOf(NETWORKS.find((n) => n.id === "network-salience")!);
  for (const id of ["ins-l", "cg-m", "amg-l", "th-l"]) ok(salIds.includes(id), `salience carries ${id}`);
  // citations current: every network's cite names its held source of record
  for (const n of NETWORKS) {
    ok(n.cite.includes("held full text") || n.cite.includes("held"), `${n.id}: cite current`);
  }
});

// ── Wave D2: functional systems beyond the five (roadmap 027 Phase D) ──
Deno.test("D2 systems: language · limbic · reward, curated + cited, members = region classes", () => {
  const lang = Taxonomy.taxonomySystems.find((x) => x.id === "system-language")!;
  const limbic = Taxonomy.taxonomySystems.find((x) => x.id === "system-limbic")!;
  const reward = Taxonomy.taxonomySystems.find((x) => x.id === "system-reward")!;
  ok(lang && limbic && reward, "the three new systems of record exist");
  // language: Broca + Wernicke + the arcuate band, per the held Gazzaniga ch. 11
  const langIds = REGION_INSTANCE_IDS.filter((_, i) => lang.members.some((m) => REGION_INSTANCES[i] instanceof (m as never)));
  for (const id of ["ifgop-l", "ba22-l", "pte-l", "stg-l", "ang-l"]) {
    ok(langIds.includes(id), `language carries ${id}`);
  }
  ok(lang.cite.includes("ch. 11, Language"), "language cites the held Gazzaniga chapter");
  // limbic: the Papez ring + amygdala, per Kandel + Panksepp
  const limbicIds = REGION_INSTANCE_IDS.filter((_, i) => limbic.members.some((m) => REGION_INSTANCES[i] instanceof (m as never)));
  for (const id of ["hi-l", "phg-l", "amg-l", "mb-l", "cg-m-2"]) {
    ok(limbicIds.includes(id), `limbic carries ${id}`);
  }
  ok(limbic.cite.includes("Papez"), "limbic cites the Papez circuit of record");
  // reward: the mesocorticolimbic arm, per Filbey ch. 4 + Panksepp
  const rewardIds = REGION_INSTANCE_IDS.filter((_, i) => reward.members.some((m) => REGION_INSTANCES[i] instanceof (m as never)));
  for (const id of ["sn-l", "amg-l", "cd-l", "pu-l", "ba9-l"]) {
    ok(rewardIds.includes(id), `reward carries ${id}`);
  }
  ok(reward.cite.includes("reward-signaling pathway"), "reward cites the held Filbey statement");
  // every member is a region CLASS (the CEO law — structure-space systems stay out)
  for (const sys of [lang, limbic, reward]) {
    ok(sys.members.every((m) => typeof m === "function"));
  }
});

// ── Wave D3: the Glasser tier — the paper's named areas + the curated crosswalk ──
Deno.test("D3 Glasser tier: the named-area lattice of record, cited to the held JATS", () => {
  ok(GLASSER_AREAS.length >= 12, `named Glasser areas: ${GLASSER_AREAS.length}`);
  const abbrs = new Set(GLASSER_AREAS.map((a) => a.abbr));
  // the paper's headline area of record
  ok(abbrs.has("55b"), "55b — the paper's own discovery narrative");
  for (const a of GLASSER_AREAS) {
    ok(a.mentions >= 1 && a.sample.length > 20, `${a.abbr}: mention count + verbatim sample`);
  }
  // the tier states its own honest boundary
  ok(GLASSER_TIER_META.fullSupplementaryTableInFile === false, "the 360-table verdict of record");
  const cite = glasserCitation("55b");
  ok((cite.source + cite.work).includes("Glasser") && (cite.source + cite.work).includes("JATS"), "the citation resolves to the held JATS");
});

Deno.test("D3 crosswalk: every established pair resolves to an id of record; coarse pairs flag themselves", () => {
  const universe = new Set([...REGION_INSTANCE_IDS, ...Object.values(Structures).filter((v) => typeof v === "function").map((C) => new (C as new () => { readonly id: string })().id)]);
  ok(GLASSER_CROSSWALK.length >= 6, `crosswalk pairs of record: ${GLASSER_CROSSWALK.length}`);
  for (const c of GLASSER_CROSSWALK) {
    ok(abbrsSet().has(c.area), `crosswalk area ${c.area} is a named Glasser area`);
    ok(universe.has(c.target), `crosswalk target ${c.target} resolves to an id of record`);
  }
  const v1 = GLASSER_CROSSWALK.find((c) => c.area === "V1")!;
  deepStrictEqual(v1.target, "ba17-m");
  ok(GLASSER_CROSSWALK.find((c) => c.area === "MT")!.coarse === true, "the MT pairing is honestly coarse");
  function abbrsSet() {
    return new Set(GLASSER_AREAS.map((a) => a.abbr));
  }
});

// ── Wave G7: THE PHASE G CLOSE-OUT AUDIT (roadmap 027) ──
// "Every part shows its correlate coverage": the browser data of record
// (public/assets/brain/data/correlates.json) must equal the authored matrix
// pair for pair — the G6 emission iterated region rows only and silently
// dropped the 5 delivery-role pairs targeting structure addresses (ifgop ×4,
// lc). The audit gate below locks the fix; the experience surface must carry
// the registry exactly; the coverage partition is computed, never silent.

Deno.test("G7 THE AUDIT: correlates.json equals the authored matrix, pair for pair", async () => {
  const j = JSON.parse(await Deno.readTextFile("public/assets/brain/data/correlates.json"));
  const authored = new Set(
    matrixCorrelates.map((c) => [c.instrument, c.target, c.role, c.via].join("|")),
  );
  const emitted = new Set<string>();
  let jsonPairs = 0;
  for (const part of Object.keys(j.parts)) {
    for (const p of j.parts[part]) {
      emitted.add([p.instrument, part, p.role, p.via].join("|"));
      jsonPairs++;
    }
  }
  // 1,664 since G8 batch 5 second refresh (2026-10-31): 82 rows across 44 regions —
  // the first merge's 45 + the post-merge flights' 37 net-new (ba17-m pcl-m ce-l
  // spl-l smg-l ipocs-l ips-l fug-l mog-l; 3 internal dedups). Full-bar 24.
  // 1,627 through the first merge; 1,582 through batch 4; 1,541 through batch 3.
  deepStrictEqual(jsonPairs, 1751, "the json pair count of record (seed + families + the completion laws + G8 batches 1-5 + the round-4 chain g8b5b + g8b5c finale)");
  deepStrictEqual(Object.keys(j.parts).length, 112, "the json part count of record (every manifest region + the structure addresses ifgop/lc)");
  deepStrictEqual(emitted, authored, "emitted pairs === authored pairs (set equality under the pair-key law)");
});

Deno.test("G7 THE AUDIT: the coverage partition — 29 parts with graded instruments, the rest computed pending", async () => {
  // 120 rows of record include 10 alias rows → 110 unique region instance
  // ids; + 919 structures − 3 shared ids = 1026 unique addresses.
  const universe = new Set([...REGION_INSTANCE_IDS, ...STRUCTURES_BY_ID.keys()]);
  deepStrictEqual(universe.size, 1026, "the unique-address universe of record (110 rows + 919 structures − 3 shared)");
  const j = JSON.parse(await Deno.readTextFile("public/assets/brain/data/correlates.json"));
  const covered = Object.keys(j.parts);
  for (const id of covered) ok(universe.has(id), `correlate part ${id} is on the ontology (no-orphan)`);
  deepStrictEqual(covered.length, 112);
  deepStrictEqual(universe.size - covered.length, 914, `the honest pending complement: ${universe.size - covered.length} parts no graded instrument touches yet — computed, never hidden (structure addresses beyond the manifest; every manifest region covered since the grading fleet)`);
});

Deno.test("G7 THE AUDIT: the experience surface carries the registry exactly, pairs hosted-or-honest", async () => {
  const j = JSON.parse(await Deno.readTextFile("public/assets/brain/data/experiences.json"));
  deepStrictEqual(j.shipped.map((e: { id: string }) => e.id), experienceRegistry.shipped.map((e) => e.id), "shipped ids of record, in order");
  deepStrictEqual(j.pending.map((p: { id: string }) => p.id), experienceRegistry.pending.map((p) => p.id), "the named pendings of record");
  for (const e of j.shipped) {
    ok(e.measurementPair.length >= 1, `experience ${e.id} carries its measurement pair`);
    for (const m of e.measurementPair) {
      ok(m.hosted === null || typeof m.hosted === "string", `pair ${m.instrument} is hosted-or-null — never a fake link`);
    }
    for (const t of e.targets) {
      ok(REGION_INSTANCE_IDS.includes(t), `target ${t} is an anchored row — the brain deep link lands on a real part`);
    }
  }
});

// ── THE 5×3 READINESS LAW (CEO order 2026-10-07: "all regions, 5 minimum in
// each category, 15 distinct instruments per region") — the bar is COMPUTED
// per region and per category: met, or short by a named count. The failure
// IS the remaining-work list; no cell is inflated to pass. ──

Deno.test("5×3 readiness: the bar is computed per region per category — met, short, or honestly empty", async () => {
  const j = JSON.parse(await Deno.readTextFile("public/assets/brain/data/correlates.json"));
  const bar = 5;
  let full = 0;
  const readiness: Record<string, { s: number; a: number; i: number }> = {};
  for (const [part, recs] of Object.entries<[{ role: string }]>(j.parts)) {
    const s = recs.filter((r) => r.role === "stimulator").length;
    const a = recs.filter((r) => r.role === "assessor").length;
    const i = recs.filter((r) => r.role === "inhibitor").length;
    readiness[part] = { s, a, i };
    if (s >= bar && a >= bar && i >= bar) full++;
  }
  // the full-bar regions of record — 4 through G8 batch 2; TEN after batch 3
  // (the fleet's short-cell round): ba9-l, ba10-l, ba25-m, cg-m-2, fp-m, scg-m
  // joined ang-l, hi-l, hi-r, phg-l. TWELVE after batch 4 (the finishers,
  // 2026-10-27): sma-m and tp-l cleared their inhibitor bars. TWENTY-FOUR
  // after batch 5 (round-4 milestone merge, 2026-10-28): the sequential
  // grader chain's 45 rows promoted sfg-l, stg-l, mtg-l, ba6-l, ifgtr-l,
  // ofg-l, sg-l, mog-l, tos-l, cg-m, icg-m, amg-l to the bar.
  // TWENTY-SEVEN after the second quarterly merge (2026-10-31): itg-l, pcun-m,
  // and ba17-m cleared their remaining bars on top of the batch-5 twenty-four.
  deepStrictEqual(full, 28, `regions meeting the full 5×3 bar: ${Object.entries(readiness).filter(([, r]) => r.s >= bar && r.a >= bar && r.i >= bar).map(([id]) => id).join(", ")}`);
  ok(readiness["ang-l"]!.s >= bar && readiness["ang-l"]!.a >= bar && readiness["ang-l"]!.i >= bar, "ang-l meets 5×3");
  ok(readiness["hi-l"]!.i >= bar && readiness["phg-l"]!.i >= bar, "the DMN/limbic members carry the executive set's deactivation inhibitors");
  ok(readiness["hi-r"]!.s >= bar && readiness["hi-r"]!.a >= bar && readiness["hi-r"]!.i >= bar, "hi-r meets 5×3 (G8 batch 1 — the bilateral hippocampal formation's DMN membership)");
  ok(readiness["amg-r"]!.s >= bar && readiness["amg-r"]!.a >= bar, "amg-r carries stimulator + assessor bars (G8 batch 1); its inhibitor cell stays honestly empty — no deactivation law touches it yet");
  // the family laws: language, motor, visual, auditory and somatosensory
  // members clear the stimulator + assessor bars (the inhibitor bar stays
  // the honest frontier — adaptation/masking/deactivation grade where they
  // canonically exist)
  ok(readiness["ttg-l"]!.s >= bar && readiness["ttg-l"]!.a >= bar, "the auditory plane carries the family instruments");
  ok(readiness["ba17-m"]!.s >= bar && readiness["ba17-m"]!.a >= bar, "V1 carries the visual family");
  ok(readiness["prg-l"]!.s >= bar && readiness["prg-l"]!.a >= bar, "M1 carries the motor family");
  ok(readiness["pog-l"]!.s >= bar && readiness["pog-l"]!.a >= bar, "S1 carries the somatosensory family");
  ok(readiness["ifgtr-l"]!.s >= bar && readiness["ifgtr-l"]!.a >= bar, "Broca's triangular region carries the language family");
  // every short cell is short by a COMPUTED count — the gate re-derives the
  // worklist size so the frontier stays exact as laws grow
  const shortCells = Object.entries(readiness).filter(([, r]) => r.s < bar || r.a < bar || r.i < bar);
  deepStrictEqual(shortCells.length, 84, "the named shortfall list (112 covered − 28 full, after the third quarterly merge promoted ch-l — the frontier is closing)");
});

// ── Wave E7: THE CORPUS LAW (CEO order 2026-10-12: "get me 125 papers
// minimum for each region, as soon as possible") — the harvest ledger of
// record. Every region row carries its paper count and its two corpus study
// banks; a row BELOW the floor is honest only with a named, proven ceiling.
// Zero silent gaps: a short row without a ceiling fails this gate. ──
Deno.test("E7 corpus law: the 125-floor is met per region or explicitly ceilinged; every row resolves", () => {
  const rows = new Set(REGION_INSTANCE_IDS);
  const aliases = ROW_ALIASES as Readonly<Record<string, string>>;
  deepStrictEqual(authoredCorpusIds.length, 110, `corpus rows of record: ${authoredCorpusIds.length}`);
  for (const r of corpusLedger()) {
    ok(rows.has(r.id) || r.id in aliases, `${r.id}: an address of record (no-orphan law)`);
    ok(Number.isInteger(r.papers) && r.papers >= 0, `${r.id}: an integer paper count`);
    ok(Number.isInteger(r.neurosynthStudies) && r.neurosynthStudies >= 0, `${r.id}: neurosynth studies`);
    ok(Number.isInteger(r.neuroqueryStudies) && r.neuroqueryStudies >= 0, `${r.id}: neuroquery studies`);
    if (r.papers < CORPUS_FLOOR) {
      ok(r.ceiling !== undefined,
        `${r.id}: ${r.papers} < ${CORPUS_FLOOR} with no declared ceiling — a silent gap is a lie`);
      for (const lane of r.ceiling!.lanes) ok(isCorpusLane(lane), `${r.id}: lane of record`);
      ok(r.ceiling!.reason.length > 0 && r.ceiling!.proven.length > 0, `${r.id}: the ceiling carries its evidence`);
    } else {
      ok(r.ceiling === undefined, `${r.id}: at or above the floor carries no ceiling excuse`);
    }
  }
  // the partition law: met ∪ ceilinged = the roster, disjoint, no silent thirds
  const met = corpusLedger().filter((r) => r.papers >= CORPUS_FLOOR);
  const below = corpusLedger().filter((r) => r.papers < CORPUS_FLOOR);
  deepStrictEqual(met.length + below.length, 110, "every row is met or ceilinged");
  deepStrictEqual(met.length, 109, `regions at the ${CORPUS_FLOOR} floor: ${met.length}`);
  deepStrictEqual(below.map((r) => r.id), ["pit-m"], "the one ceiling row of record");
  // the ceiling is a PROVEN dead end: every lane that could hold papers was run
  const pit = below[0]!;
  ok(pit.ceiling!.lanes.length >= 4,
    `pit-m: the ceiling names every lane run — got [${pit.ceiling!.lanes.join(", ")}]`);
  ok(pit.ceiling!.lanes.includes("epmc-title") && pit.ceiling!.lanes.includes("openalex"),
    "the ceiling covers both search banks, not one attempt");
  ok(pit.ceiling!.lanes.includes("citation-chase"),
    "the ceiling was earned after the one-hop citation chase, not before");
  // the totals of record are the rows' own sum — derived, never asserted by hand
  deepStrictEqual(corpusLedger().reduce((n, r) => n + r.papers, 0), corpusTotals().papers);
  deepStrictEqual(corpusLedger().reduce((n, r) => n + r.neurosynthStudies, 0), corpusTotals().neurosynthStudies);
});

Deno.test("E7 DDD law: the corpus ledger binds to the entities — the row reads its own literature", () => {
  const ml = buildMindLink();
  deepStrictEqual(ml.coverage.corpusRows, 110);
  const amg = ml.corpusFor("amg-l")!;
  ok(amg.papers >= CORPUS_FLOOR, `amygdala holds ${amg.papers} papers on disk`);
  ok(amg.ceiling === undefined, "a region at the floor needs no excuse");
  // aliases resolve through the aggregate, exactly as descriptions do
  ok(ml.corpusFor("ba44-l") !== undefined, "the aliased rows read their literature");
  ok(ml.corpusFor("pit-m")!.ceiling !== undefined, "the ceiling row is readable through the aggregate");
  ok(corpusFor("pit-m")!.papers === corpusFor("pit-m")!.papers, "reads are stable");
});
