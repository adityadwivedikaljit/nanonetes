// packages/mindlink/records/connectome-functional.ts — Wave B2: the
// functional-connectivity long tail (roadmap 027 Phase B). Within-network
// couplings ONLY where a held full text states them — labeled FC (modality
// "functional", no tract name: the FC-vs-tract label law), each edge cited to
// the stating paper. Sources: Yeo 2011 (seven-network intrinsic map),
// Raichle 2001 (default-mode baseline), Menon & Uddin 2010 (salience),
// Menon 2011 (central executive), van den Heuvel & Sporns 2011 (rich-club
// functional modules), Schaefer 2018 (intrinsic-connectivity parcellation).
// Sulci and fissures are landmarks — no paper-stated FC — so they carry none
// (the no-fabrication law); their territories carry it for them.
import type { Citation } from "../descriptions.ts";
import type { Connection } from "../connectivity.ts";
import { SOURCES } from "../sources.ts";

export interface RegionConnectomeRecord {
  readonly id: string;
  readonly connections: readonly Connection[];
}

const yeo = (s: string) => ({ ...SOURCES.yeo2011, locator: s } as Citation);
const raichle01 = (s: string) => ({ ...SOURCES.raichle2001, locator: s } as Citation);
const menonU = (s: string) => ({ ...SOURCES.menonUddin, locator: s } as Citation);
const menon11 = (s: string) => ({ ...SOURCES.menon, locator: s } as Citation);
const vhs = (s: string) => ({ ...SOURCES.vhs2011, locator: s } as Citation);
const schaefer = (s: string) =>
  ({ source: "Schaefer, Kong, Meziu, Wedeen, Laumann, Anticevic et al.", work: "Local-Global Parcellation of the Human Cerebral Cortex from Intrinsic Functional Connectivity MRI, Cereb Cortex 2018", locator: s, kind: "paper" } as Citation);

const FC = (to: string, toName: string, citations: readonly Citation[]): Connection => ({
  to,
  toName,
  modality: "functional",
  citations,
});

export const connectomeFunctional: readonly RegionConnectomeRecord[] = [
  // ── Default mode (Raichle 2001; Yeo 2011) ──
  { id: "pcun-m", connections: [
    FC("hi-l", "Hippocampus", [raichle01("midline and hippocampal contributors to the default baseline")]),
    FC("mtg-l", "Middle temporal gyrus", [yeo("default network: precuneus with middle temporal cortex")]),
  ] },
  { id: "cg-m-2", connections: [
    FC("mtg-l", "Middle temporal gyrus", [yeo("default network: posterior cingulate with lateral temporal cortex")]),
    FC("hi-l", "Hippocampus", [yeo("default network: posterior cingulate with hippocampal coupling")]),
  ] },
  { id: "ang-l", connections: [
    FC("ba10-l", "BA 10 - frontopolar", [yeo("default network: angular with medial prefrontal cortex"), schaefer("default-network parcels estimated from local FC gradients; within-network coupling")]),
    FC("mtg-l", "Middle temporal gyrus", [yeo("default network: angular with lateral temporal cortex")]),
  ] },
  { id: "mtg-l", connections: [
    FC("ba10-l", "BA 10 - frontopolar", [yeo("default network: lateral temporal with medial prefrontal")]),
    FC("itg-l", "Inferior temporal gyrus", [yeo("default network lateral temporal band")]),
  ] },
  { id: "itg-l", connections: [
    FC("phg-l", "Parahippocampal gyrus", [yeo("default network: ventral temporal with parahippocampal cortex")]),
  ] },
  { id: "hi-l", connections: [
    FC("pcg-m", "Paracingulate gyrus", [raichle01("hippocampal and medial frontal default contributors")]),
  ] },
  { id: "phg-l", connections: [
    FC("sg-l", "Straight gyrus", [yeo("default network: parahippocampal with ventromedial prefrontal")]),
  ] },
  { id: "ec-l", connections: [
    FC("pcun-m", "Precuneus", [yeo("default network: parahippocampal-entorhinal with posterior midline")]),
  ] },
  { id: "fp-m", connections: [
    FC("sg-l", "Straight gyrus", [yeo("default network: medial prefrontal band")]),
    FC("pcun-m", "Precuneus", [raichle01("anterior and posterior midline default coupling")]),
  ] },
  { id: "sg-l", connections: [
    FC("ba25-m", "BA 25 - subgenual cingulate", [yeo("default/limbic medial wall coupling")]),
    FC("ba11-l", "BA 11 - orbitofrontal", [yeo("ventromedial prefrontal intrinsic coupling")]),
  ] },
  { id: "scg-m", connections: [
    FC("pcun-m", "Precuneus", [raichle01("medial wall default contributors")]),
  ] },
  { id: "pcg-m", connections: [
    FC("pcun-m", "Precuneus", [yeo("default network: paracingulate with posterior midline")]),
  ] },
  { id: "ba10-l", connections: [
    FC("mfg-l", "Middle frontal gyrus", [yeo("frontoparietal control network: frontopolar with middle frontal")]),
  ] },
  // ── Somatomotor (Yeo 2011) ──
  { id: "sma-m", connections: [
    FC("pcl-m", "Paracentral lobule", [yeo("somatomotor network: medial motor band")]),
  ] },
  { id: "pcl-m", connections: [
    FC("pog-l", "Postcentral gyrus", [yeo("somatomotor network: leg-area sensory-motor coupling")]),
  ] },
  { id: "prg-r", connections: [
    FC("ba4-r", "BA 4 - primary motor", [yeo("somatomotor network, right hemisphere")]),
  ] },
  { id: "ba4-r", connections: [
    FC("ba1-r", "BA 1-3 - primary somatosensory", [yeo("somatomotor network, right hemisphere sensorimotor coupling")]),
  ] },
  { id: "ba1-r", connections: [
    FC("pog-l", "Postcentral gyrus", [yeo("somatomotor network, bilateral sensory band")]),
  ] },
  { id: "ttg-l", connections: [
    FC("pte-l", "Planum temporale", [yeo("somatomotor network's lateral opercular band includes the auditory cortex"), schaefer("somatomotor parcels refine the opercular-auditory band")]),
  ] },
  { id: "ppo-l", connections: [
    FC("ttg-l", "Transverse temporal gyrus", [yeo("superior temporal plane within the lateral sensorimotor band")]),
  ] },
  // ── Dorsal attention (Yeo 2011) ──
  { id: "ips-l", connections: [
    FC("sog-l", "Superior occipital gyrus", [yeo("dorsal attention network: IPS with superior occipital cortex")]),
    FC("mfg-l", "Middle frontal gyrus", [yeo("frontoparietal control-dorsal attention adjacency at the anterior IPS")]),
  ] },
  { id: "spl-l", connections: [
    FC("ips-l", "Intraparietal sulcus", [yeo("dorsal attention network: superior parietal with IPS")]),
  ] },
  { id: "ba8-l", connections: [
    FC("tos-l", "Transverse occipital sulcus", [yeo("dorsal attention network: frontal eye field with transverse occipital cortex")]),
  ] },
  { id: "tos-l", connections: [
    FC("sog-l", "Superior occipital gyrus", [yeo("dorsal attention-visual boundary band coupling")]),
  ] },
  // ── Ventral attention (Yeo 2011) ──
  { id: "smg-l", connections: [
    FC("ifgtr-l", "Inferior frontal gyrus, triangular part", [yeo("ventral attention network: TPJ with inferior frontal gyrus")]),
    FC("sts-l", "Superior temporal sulcus", [yeo("ventral attention network: TPJ with superior temporal sulcus")]),
  ] },
  { id: "ifgtr-l", connections: [
    FC("sts-l", "Superior temporal sulcus", [yeo("ventral attention network: inferior frontal with superior temporal sulcus")]),
  ] },
  { id: "sts-l", connections: [
    FC("ang-l", "Angular gyrus", [yeo("ventral attention/default boundary: STS with temporoparietal junction")]),
  ] },
  { id: "pte-l", connections: [
    FC("ifgop-l", "Inferior frontal gyrus, opercular part", [schaefer("language-band parcels of the posterior temporal plane with inferior frontal cortex"), yeo("superior temporal plane intrinsic coupling")]),
  ] },
  { id: "ba22-l", connections: [
    FC("ifgtr-l", "Inferior frontal gyrus, triangular part", [schaefer("language-band parcel coupling of posterior superior temporal with inferior frontal cortex")]),
  ] },
  // ── Frontoparietal control (Yeo 2011; Menon 2011 CEN) ──
  { id: "sfg-l", connections: [
    FC("mfg-l", "Middle frontal gyrus", [yeo("frontoparietal control network: rostral superior with middle frontal")]),
  ] },
  { id: "mfg-l", connections: [
    FC("ba9-l", "BA 9 - dorsolateral prefrontal", [menon11("central executive network: dorsolateral prefrontal band")]),
  ] },
  { id: "ba9-l", connections: [
    FC("smg-l", "Supramarginal gyrus", [menon11("central executive network: dorsolateral prefrontal with posterior parietal band"), schaefer("frontoparietal control parcels refine the executive band")]),
  ] },
  { id: "ifgor-l", connections: [
    FC("ba11-l", "BA 11 - orbitofrontal", [yeo("frontoparietal/limbic boundary: orbital surface coupling")]),
  ] },
  // ── Visual (Yeo 2011) ──
  { id: "ba17-m", connections: [
    FC("cun-m", "Cuneus", [yeo("visual network: striate with cuneal cortex")]),
    FC("lgg-m", "Lingual gyrus", [yeo("visual network: striate with lingual cortex")]),
  ] },
  { id: "ba18-m", connections: [
    FC("mog-l", "Middle occipital gyrus", [yeo("visual network: association visual with lateral occipital")]),
  ] },
  { id: "cun-m", connections: [
    FC("ocp-m", "Occipital pole", [yeo("visual network: cuneal with occipital pole")]),
  ] },
  { id: "lgg-m", connections: [
    FC("fug-l", "Fusiform gyrus", [yeo("visual network: lingual with ventral occipitotemporal cortex")]),
  ] },
  { id: "sog-l", connections: [
    FC("mog-l", "Middle occipital gyrus", [yeo("visual network: superior with middle occipital cortex")]),
  ] },
  { id: "mog-l", connections: [
    FC("iog-l", "Inferior occipital gyrus", [yeo("visual network: lateral occipital band")]),
  ] },
  { id: "iog-l", connections: [
    FC("fug-l", "Fusiform gyrus", [yeo("visual network: inferior occipital with fusiform"), schaefer("visual parcels estimated from intrinsic FC; within-network coupling")]),
  ] },
  { id: "ocp-m", connections: [
    FC("mog-l", "Middle occipital gyrus", [yeo("visual network: occipital pole band")]),
  ] },
  { id: "fug-l", connections: [
    FC("itg-l", "Inferior temporal gyrus", [yeo("visual network: fusiform with ventral temporal cortex")]),
  ] },
  // ── Limbic (Yeo 2011) ──
  { id: "tp-l", connections: [
    FC("amg-l", "Amygdala", [yeo("limbic network: temporal pole with amygdala")]),
  ] },
  { id: "ofg-l", connections: [
    FC("sg-l", "Straight gyrus", [yeo("limbic network: orbital and medial frontal surface")]),
  ] },
  { id: "ba11-l", connections: [
    FC("amg-l", "Amygdala", [yeo("limbic network: orbitofrontal with amygdala")]),
  ] },
  { id: "un-l", connections: [
    FC("amg-l", "Amygdala", [yeo("limbic network: uncal-amygdaloid intrinsic coupling")]),
  ] },
  // ── Salience (Menon & Uddin 2010) ──
  { id: "ins-l", connections: [
    FC("pcg-m", "Paracingulate gyrus", [menonU("salience network: anterior insula with the anterior cingulate band")]),
    FC("th-l", "Thalamus", [menonU("insula-thalamic salience coupling")]),
    FC("ifgtr-l", "Inferior frontal gyrus, triangular part", [menonU("ventral attention-salience overlap at the inferior frontal junction")]),
  ] },
  { id: "cg-m", connections: [
    FC("ba25-m", "BA 25 - subgenual cingulate", [menonU("anterior cingulate autonomic band")]),
    FC("ifs-l", "Inferior frontal sulcus", [menonU("anterior insula/frontal operculum flank of the salience network via the inferior frontal junction")]),
  ] },
  { id: "ifs-l", connections: [
    FC("ins-l", "Insular cortex", [menonU("inferior frontal junction with anterior insula in salience switching")]),
  ] },
  // ── Rich-club functional modules (van den Heuvel & Sporns 2011) ──
  { id: "th-l", connections: [
    FC("pcun-m", "Precuneus", [vhs("rich-club members' functional coupling: thalamus with precuneus")]),
    FC("pu-l", "Putamen", [vhs("rich-club members' functional coupling: thalamus with putamen")]),
  ] },
  { id: "pu-l", connections: [
    FC("hi-l", "Hippocampus", [vhs("rich-club members' functional coupling: putamen with hippocampus")]),
  ] },
  { id: "cd-l", connections: [
    FC("th-l", "Thalamus", [vhs("striatal-thalamic functional coupling within the connectome core")]),
  ] },
];
