/**
 * gen-region-groups.ts — derive + curate the whole-brain group graph.
 *
 *   deno run -A scripts/gen-region-groups.ts
 *     → shared/brain/region-groups.json   (GENERATED — commit the output)
 *
 * Three layers, all addressed objects in the ontology:
 *   1. Lateralized families — every L/R twin in the data gets a group whose
 *      members are the twins (the group is SIDE-AGNOSTIC; side lives on the
 *      member). Derived from the data, never invented.
 *   2. Lobe families — one per lobe, guaranteeing 100% region coverage.
 *   3. Curated families — anatomical wholes and functional territories
 *      (striatum, lentiform, medial temporal, motor, language, …), each
 *      cited. Neuroanatomy here is standard teaching anatomy; anything not
 *      in the data stays out.
 */
import type { BrainRegionTyped } from "../shared/models/brain.ts";
import { atlasDataFromRaw } from "../shared/models/brain.ts";

const regions: BrainRegionTyped[] =
  atlasDataFromRaw(JSON.parse(await Deno.readTextFile("public/assets/brain/data/regions.json"))).regions;

type Group = { id: string; label: string; relation: "anatomical" | "functional" | "system"; members: string[]; cite: string };
const groups: Group[] = [];
const push = (g: Group): void => groups.push(g);

// ── 1. lateralized families: every abbr with both -l and -r instances ──
const byAbbr = new Map<string, BrainRegionTyped[]>();
for (const r of regions) {
  const list = byAbbr.get(r.abbr) ?? [];
  byAbbr.set(r.abbr, [...list, r]);
}
for (const [abbr, list] of byAbbr) {
  const sides = new Set(list.map((r) => r.side));
  if (!(sides.has("L") && sides.has("R"))) continue; // only true L/R twins
  push({
    id: abbr.toLowerCase(),
    label: `${list[0]!.name.replace(/ \(L\)| \(R\)/g, "")} — both hemispheres`,
    relation: "anatomical",
    members: list.map((r) => r.id),
    cite: "derived from regions.json (L/R twins of record)",
  });
}

// ── 2. lobe families: guaranteed 100% coverage ──
for (const key of ["frontal", "parietal", "temporal", "occipital", "insula", "limbic", "cerebellum", "brainstem"] as const) {
  const label = { frontal: "Frontal lobe", parietal: "Parietal lobe", temporal: "Temporal lobe",
    occipital: "Occipital lobe", insula: "Insula", limbic: "Limbic lobe & medial ring",
    cerebellum: "Cerebellum", brainstem: "Brainstem" }[key];
  push({
    id: `lobe-${key}`,
    label: label!,
    relation: "anatomical",
    members: regions.filter((r) => r.lobeKey === key).map((r) => r.id),
    cite: "regions.json lobe facet (Mai 4th ed. mapping)",
  });
}

// ── 3. curated families (standard teaching anatomy, cited) ──
const F = (id: string, label: string, relation: Group["relation"], cite: string, members: string[]): void => {
  // members may be region ids OR previously-defined group ids (nesting)
  const unknown = members.filter((m) =>
    !regions.some((r) => r.id === m) && !groups.some((g) => g.id === m)
  );
  if (unknown.length) throw new Error(`family ${id}: unknown region ids ${unknown.join(", ")}`);
  push({ id, label, relation, members, cite });
};

F("ifg", "Inferior frontal gyrus", "anatomical",
  "opercular + triangular + orbital parts (Mai 4th ed.)",
  ["ifgop-l", "ifgtr-l", "ifgor-l"]);
F("vlpfc", "Ventrolateral prefrontal cortex", "functional",
  "BA44/45/47 territory — the inferior frontal parts",
  ["ifgop-l", "ifgtr-l", "ifgor-l"]);
F("dlpfc", "Dorsolateral prefrontal cortex", "functional",
  "BA9 dorsolateral territory (BA46 absent from this build)",
  ["ba9-l"]);
F("pfc", "Prefrontal cortex", "anatomical",
  "frontal pole + superior/middle/inferior frontal gyri + BA9/10/11 + the vl/dl territories nested below",
  ["fp-m", "sfg-l", "mfg-l", "ifgop-l", "ifgtr-l", "ifgor-l", "ba9-l", "ba10-l", "ba11-l", "vlpfc", "dlpfc"]);
F("motor", "Motor execution system", "functional",
  "primary motor strip (BA4), premotor (BA6), SMA, paracentral lobule",
  ["ba4-r", "ba6-l", "prg-l", "prg-r", "sma-m", "pcl-m"]);
F("somatosensory", "Somatosensory system", "functional",
  "postcentral gyrus + BA1",
  ["pog-l", "ba1-r"]);
F("striatum", "Striatum", "anatomical",
  "caudate + putamen",
  ["cd-l", "pu-l"]);
F("lentiform", "Lentiform nucleus", "anatomical",
  "putamen + external globus pallidus",
  ["pu-l", "egp-l"]);
F("medial-temporal", "Medial temporal complex", "anatomical",
  "hippocampus, amygdala, entorhinal & parahippocampal cortex",
  ["hi-l", "amg-l", "ec-l", "phg-l"]);
F("language", "Language network (classic)", "functional",
  "Broca (IFGOp/BA44-45) — Wernicke (STG/BA22) axis + SMG/ANG",
  ["ifgop-l", "ba22-l", "smg-l", "ang-l", "stg-l"]);
F("visual", "Visual cortex", "anatomical",
  "primary (BA17) + association (BA18) + cuneus + lingual gyrus",
  ["ba17-m", "ba18-m", "cun-m", "lgg-m", "ocp-m"]);
F("occipital-gyri", "Occipital gyri", "anatomical",
  "superior/middle/inferior occipital gyri",
  ["sog-l", "mog-l", "iog-l"]);
F("temporal-gyri", "Temporal gyri", "anatomical",
  "superior/middle/inferior temporal, fusiform, inferior temporal area BA37",
  ["stg-l", "mtg-l", "itg-l", "fug-l", "pte-l"]);
F("cingulate", "Cingulate cortex", "anatomical",
  "anterior + posterior cingulate",
  ["cg-m", "cg-m-2", "icg-m"]);
F("ventricles", "Ventricular system", "anatomical",
  "lateral ventricle, 3rd, 4th, aqueduct",
  ["lv-l", "3v-m", "4v-m", "aq-m"]);
F("brainstem-core", "Brainstem core", "anatomical",
  "midbrain, pons, medulla, red nucleus, substantia nigra, superior colliculus",
  ["mb-mes-m", "pons-m", "md-m", "rn-l", "sn-l", "sc-r"]);
F("diencephalon-endocrine", "Diencephalon & endocrine", "anatomical",
  "thalamus, pituitary, optic chiasm",
  ["th-l", "pit-m", "och-m"]);
F("olfactory", "Olfactory system", "anatomical",
  "olfactory bulb + sulcus",
  ["ob-l", "olfs-l"]);
F("insular", "Insula & circular sulcus", "anatomical",
  "insula proper with its surrounding sulcus",
  ["ins-l", "cis-l"]);
F("sylvian", "Sylvian fissure (lateral sulcus)", "anatomical",
  "the lateral sulcus separating frontal/temporal opercula",
  ["lf-l"]);
// — named medial-surface territories (the CEO's list, 2026-10-02) —
// identities DERIVED from the data's own names + MNI (cg pieces: anterior
// y+12 vs posterior y−40; BA24/32 anterior midcingulate; BA25 subgenual).
F("midcingulate-anterior", "Anterior midcingulate cortex (BA24/32)", "anatomical",
  "BA 24/32 — anterior cingulate (midcingulate in the Vogt nomenclature)",
  ["ba24-m", "cg-m"]);
F("subgenual", "Subgenual cingulate cortex (BA25)", "anatomical",
  "BA 25 — subgenual cingulate (posterior-subgenual territory)",
  ["ba25-m"]);
F("cingulate-posterior", "Posterior cingulate cortex", "anatomical",
  "cingulate gyrus, posterior division (MNI y −40)",
  ["cg-m-2"]);
F("precuneus", "Precuneus", "anatomical",
  "precuneus — medial parietal",
  ["pcun-m"]);
F("temporal-pole", "Temporal pole", "anatomical",
  "anterior temporal pole (left instance of record)",
  ["tp-l"]);
F("caudate", "Caudate nucleus", "anatomical",
  "caudate nucleus (left instance of record)",
  ["cd-l"]);
F("dmn", "Default mode network", "system",
  "medial prefrontal + posterior cingulate/precuneus + angular + hippocampus (Raichle & Snyder 2007, Nat Rev Neurosci)",
  ["fp-m", "ba10-l", "cg-m-2", "pcun-m", "ang-l", "hi-l"]);

// ── coverage law: every region is a member of at least one group ──
const covered = new Set(groups.flatMap((g) => g.members));
const uncovered = regions.filter((r) => !covered.has(r.id));
if (uncovered.length) {
  throw new Error(`coverage law violated — regions without a group: ${uncovered.map((r) => r.id).join(", ")}`);
}

const out = {
  generatedBy: "scripts/gen-region-groups.ts",
  dataLimitations: [
    "The atlas build (fsaverage extraction) is LEFT-DOMINANT: most cortical regions have a left instance only. Right-hemisphere twins exist for BA1/4/6, precentral, inferior colliculus and superior colliculus; everything else is a build-pipeline gap (build_brain.py), not an ontology gap — the BrainRegion type carries side for the moment the pipeline adds them.",
    "IFG parts (opercularis/triangularis/orbitalis) exist LEFT-only, so VLPFC resolves to 3 left members; DLPFC = BA9 left. Do not 'fix' by inventing right coordinates.",
  ],
  groups,
};
await Deno.writeTextFile(
  new URL("../shared/brain/region-groups.json", import.meta.url),
  JSON.stringify(out, null, 2) + "\n",
);
console.log(`region-groups.json: ${groups.length} groups · coverage ${covered.size}/${regions.length} · all regions addressed`);
