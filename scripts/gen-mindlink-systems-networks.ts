/**
 * gen-mindlink-systems-networks.ts — emit packages/mindlink/systems.ts and
 * networks.ts from CURATED region-ID membership (stable ids of record),
 * resolving each id to its generated class name exactly like
 * gen-mindlink-classes.ts does (pascal(name), BA-abbr rule, side tag).
 *
 *   deno run -A scripts/gen-mindlink-systems-networks.ts
 */
import { atlasDataFromRaw } from "../shared/models/brain.ts";
import { standardName, baseKey, pascal, MERGES } from "./gen-mindlink-naming.ts";

const data = atlasDataFromRaw(JSON.parse(await Deno.readTextFile("public/assets/brain/data/regions.json")));

// region id → generated class name (via the shared naming module — charter §1)
const idToClass = new Map<string, string>();
const sideWord = (s: string) => s === "L" ? "Left" : s === "R" ? "Right" : "Mid";
for (const r of data.parts) {
  if (MERGES[r.id]) continue; // merged rows live on the canonical class
  const std = standardName(r.id, r.name);
  idToClass.set(r.id, pascal(baseKey(r.id, std)) + sideWord(r.side));
}
for (const [mergedId, m] of Object.entries(MERGES)) {
  if (!idToClass.has(mergedId) && idToClass.has(m.into)) idToClass.set(mergedId, idToClass.get(m.into)!);
}
const idOf = (abbr: string, side: string): string => {
  const r = data.parts.find((x) => x.abbr === abbr && x.side === side);
  if (!r) throw new Error(`no region ${abbr} ${side}`);
  return idToClass.get(r.id)!;
};

const SYSTEMS: Array<{ key: string; name: string; cite: string; ids: string[] }> = [
  {
    key: "auditory", name: "Auditory system",
    cite: "Heschl's gyri (BA41/42 core-belt) + superior temporal plane — Mai 4th ed.; Kandel, Principles of Neural Science",
    ids: ["ttg-l", "ba41-l", "stg-l"],
  },
  {
    key: "visual", name: "Visual system",
    cite: "BA17 primary + BA18/19 association, cuneus, lingual, occipital gyri — Mai 4th ed.",
    ids: ["ba17-m", "ba18-m", "cun-m", "lgg-m", "ocp-m", "sog-l", "mog-l", "iog-l"],
  },
  {
    key: "somatosensory", name: "Somatosensory system",
    cite: "postcentral gyrus (BA1/2/3) + paracentral lobule — Mai 4th ed.",
    ids: ["ba1-r", "pog-l", "pcl-m"],
  },
  {
    key: "motor", name: "Motor system",
    cite: "precentral gyrus (BA4), premotor (BA6), SMA, paracentral lobule — Mai 4th ed.",
    ids: ["ba4-r", "ba6-l", "prg-l", "prg-r", "sma-m", "pcl-m"],
  },
  {
    key: "olfactory", name: "Olfactory system",
    cite: "olfactory bulb/tract + olfactory sulcus — Mai 4th ed.",
    ids: ["ob-l", "olfs-l"],
  },
  {
    key: "language", name: "Language system",
    cite: "Gazzaniga, Ivry & Mangun, Cognitive Neuroscience 4th ed. (held; ch. 11, Language) — Broca's region (opercular + triangular IFG), Wernicke's territory (BA22, planum temporale), the superior temporal plane and the angular gyrus of the semantic arm; Schaefer 2018 (held full text) language-band parcels",
    ids: ["ifgop-l", "ifgtr-l", "ba22-l", "pte-l", "stg-l", "ttg-l", "ang-l"],
  },
  {
    key: "limbic", name: "Limbic system",
    cite: "the classical limbic circuit of record — hippocampal formation, parahippocampal/entorhinal cortex, uncus, amygdala, cingulate gyri, subcallosal/subgenual wall, mammillary body (Papez circuit), BILATERAL (Mai 4th ed. plates show both sides of every listed structure) — Kandel, Principles of Neural Science 6th ed. (ch. 66, Hippocampus: Papez circuit) + Panksepp, Affective Neuroscience (held full text)",
    ids: ["hi-l", "hi-r", "phg-l", "ec-l", "un-l", "amg-l", "amg-r", "cg-m", "cg-m-2", "scg-m", "ba25-m", "mb-l"],
  },
  {
    key: "reward", name: "Reward system (mesocorticolimbic)",
    cite: "Filbey, The Neuroscience of Addiction, Cambridge (held full text, ch. 4, PDF pp. 68–79: 'dopamine is the primary neurotransmitter in the reward-signaling pathway', the mesocorticolimbic final common pathway) + Panksepp, Affective Neuroscience (held) — the SEEKING circuitry; the pathway is BILATERAL (dopaminergic midbrain → ventral striatum → dorsal striatum on both sides; Mai 4th ed.)",
    ids: ["sn-l", "sn-r", "amg-l", "cd-l", "cd-r", "pu-l", "pu-r", "ba9-l"],
  },
];

const NETWORKS: Array<{ key: string; name: string; cite: string; ids: string[] }> = [
  {
    key: "dmn", name: "Default mode network",
    cite: "Raichle et al., PNAS 2001 (held full text) — midline core: posterior cingulate/precuneus + medial prefrontal cortex, ventral MPFC named; Yeo 2011, J Neurophysiol (held full text) — the full intrinsic map incl. lateral temporal and parahippocampal cortex; the hippocampal formation enters BILATERALLY (Papez circuit, Mai 4th ed.); coarse Mai-mapping",
    ids: ["pcun-m", "ba23-m", "ba10-l", "ba25-m", "scg-m", "sg-l", "ba11-l", "fp-m", "ang-l", "mtg-l", "itg-l", "phg-l", "hi-l", "hi-r"],
  },
  {
    key: "cen", name: "Central executive network",
    cite: "Menon & Uddin, Brain Struct Funct 2010 (held full text) — CEN anchored in right DLPFC and right posterior parietal cortex (rDLPFC/rPPC); Menon, Trends Cogn Sci 2011 — the triple-network model; coarse Mai-mapping",
    ids: ["ba9-l", "mfg-l", "ang-l", "smg-l"],
  },
  {
    key: "salience", name: "Salience network",
    cite: "Menon & Uddin, Brain Struct Funct 2010 (held full text) — anchored in anterior insular and anterior cingulate cortices, with extensive connectivity to subcortical and limbic structures involved in reward and motivation (amygdala, thalamus of record — BILATERAL: the right amygdala's own downloaded decoded profile carries the salience-affect signature (emotional 0.025, faces 0.019, fear 0.010, reward 0.009) and it co-activates with the left member at 2,150 coactivations, the strongest bond in either's profile)",
    ids: ["ins-l", "ba24-m", "amg-l", "amg-r", "th-l", "th-r"],
  },
  // ── Yeo 2011 seven-network completion (Wave D): the five remaining intrinsic
  // networks. Membership is a CURATED coarse mapping of Yeo's network
  // characterizations onto our Mai-derived region classes — each cite states it.
  {
    key: "visual", name: "Visual network",
    cite: "Yeo 2011, J Neurophysiol (held full text) — occipital visual cortex; coarse Mai-mapping",
    ids: ["ba17-m", "ba18-m", "cun-m", "lgg-m", "sog-l", "mog-l", "iog-l", "ocp-m", "fug-l"],
  },
  {
    key: "somatomotor", name: "Somatomotor network",
    cite: "Yeo 2011 (held full text) — central band of motor/sensory cortex; coarse Mai-mapping",
    ids: ["prg-l", "pog-l", "pcl-m", "sma-m", "ba6-l"],
  },
  {
    key: "dorsalattention", name: "Dorsal attention network",
    cite: "Yeo 2011 (held full text) — intraparietal + frontal eye field; coarse Mai-mapping",
    ids: ["ips-l", "spl-l", "ba8-l"],
  },
  {
    key: "ventralattention", name: "Ventral attention network",
    cite: "Yeo 2011 (held full text) — TPJ + ventral frontal cortex; coarse Mai-mapping",
    ids: ["smg-l", "ifgtr-l"],
  },
  {
    key: "limbicnetwork", name: "Limbic network",
    cite: "Yeo 2011 (held full text) — amygdala/hippocampus/parahippocampal/orbitofrontal ring, BILATERAL on the intrinsic map; right-side members verified against each region's own downloaded decoded profile (amg-r: amygdala 0.043, emotional 0.025, faces 0.019) and the amg-r↔amg-l co-activation bond (2,150, the strongest in either profile); coarse Mai-mapping",
    ids: ["amg-l", "amg-r", "hi-l", "hi-r", "phg-l", "ec-l", "ofg-l"],
  },
];

let systemsOut = `// GENERATED by scripts/gen-mindlink-systems-networks.ts — do not hand-edit.
// CURATED + CITED membership over MindLink region classes — systems
// neuroanatomy per Mai 4th ed. + standard references in each cite.
import { FunctionalSystem } from "../core/mod.ts";
import { ${[...new Set(SYSTEMS.flatMap((s) => s.ids.map((id) => idToClass.get(id)!)))].sort().join(", ")} } from "../regions/generated.ts";
`;
for (const s of SYSTEMS) {
  systemsOut += `\nexport class ${pascal(s.key)}System extends FunctionalSystem {\n`;
  systemsOut += `  readonly id = "system-${s.key}";\n`;
  systemsOut += `  readonly name = ${JSON.stringify(s.name)};\n`;
  systemsOut += `  readonly cite = ${JSON.stringify(s.cite)};\n`;
  systemsOut += `  readonly members = [${s.ids.map((id) => idToClass.get(id)!).join(", ")}];\n`;
  systemsOut += `}\n`;
}
systemsOut += `\nexport const SYSTEMS: readonly FunctionalSystem[] = [\n${SYSTEMS.map((s) => `  new ${pascal(s.key)}System(),`).join("\n")}\n];\n`;

let networksOut = `// GENERATED by scripts/gen-mindlink-systems-networks.ts — do not hand-edit.
// Canonical cognitive networks — curated + cited (Raichle & Snyder, NeuroImage
// 2007; Menon, Trends Cogn Sci 2011; Menon & Uddin 2010).
import { CognitiveNetwork } from "../core/mod.ts";
import { ${[...new Set(NETWORKS.flatMap((n) => n.ids.map((id) => idToClass.get(id)!)))].sort().join(", ")} } from "../regions/generated.ts";
`;
for (const n of NETWORKS) {
  networksOut += `\nexport class ${pascal(n.key)}Network extends CognitiveNetwork {\n`;
  networksOut += `  readonly id = "network-${n.key}";\n`;
  networksOut += `  readonly name = ${JSON.stringify(n.name)};\n`;
  networksOut += `  readonly cite = ${JSON.stringify(n.cite)};\n`;
  networksOut += `  readonly members = [${n.ids.map((id) => idToClass.get(id)!).join(", ")}];\n`;
  networksOut += `}\n`;
}
networksOut += `\nexport const NETWORKS: readonly CognitiveNetwork[] = [\n${NETWORKS.map((n) => `  new ${pascal(n.key)}Network(),`).join("\n")}\n];\n`;

await Deno.writeTextFile("packages/mindlink/systems/generated.ts", systemsOut);
await Deno.writeTextFile("packages/mindlink/systems/networks.generated.ts", networksOut);
console.log(`systems/generated.ts: ${SYSTEMS.length} systems · networks.generated.ts: ${NETWORKS.length} networks`);
