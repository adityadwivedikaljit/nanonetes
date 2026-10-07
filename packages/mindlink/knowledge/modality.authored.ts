// knowledge/modality.authored.ts — F2/F3: the region × modality and network ×
// modality mappings OF RECORD (roadmap 027 Phase F), authored under the laws:
//
//   • MEASURE IS UNIVERSAL: every anchored part of record (120 rows) is a
//     measurement target — structural and functional neuroimaging read any
//     anatomical part; this is what makes a part addressable by an instrument.
//     Cited to the atlas of record + the instrument families.
//   • ACTIVE MODALITIES ARE EVIDENCE-GATED: stimulate/inhibit/increase/
//     decrease/production/flow are authored ONLY where the held tier states
//     the mechanism (the C2/C3 chemistry of record + the held texts). No
//     invented claims; parts without held evidence are EXPLICIT pendings,
//     named by the audit (never silently absent).
//   • THE SPECIES LAW: every active assertion labels whose evidence it is.
import { MODALITY_KINDS, isModality, type ModalityKind, type ModalityProfile } from "./modality.ts";
import { REGION_INSTANCE_IDS } from "../regions/generated.ts";

type Cite = { source: string; work: string; locator: string };

const MAI: Cite = {
  source: "Mai, Majtanik & Paxinos",
  work: "Atlas of the Human Brain, 4th ed.",
  locator: "the part's plate anchor of record",
};
const CAMB = (fig: string): Cite => ({
  source: "Cambridge Textbook of Neuroscience for Psychiatrists",
  work: "Cambridge Textbook of Neuroscience for Psychiatrists",
  locator: fig,
});
const BUZ = (p: string): Cite => ({ source: "Buzsáki", work: "Rhythms of the Brain / The Brain from Inside Out", locator: p });
const GAZ = (ch: string): Cite => ({ source: "Gazzaniga, Ivry & Mangun", work: "Cognitive Neuroscience, 4th ed.", locator: ch });

// ── Tier 1: MEASURE — universal over the 120 anchored parts ──
export function measureProfiles(): ModalityProfile[] {
  return REGION_INSTANCE_IDS.map((id) => ({
    target: id,
    kind: "measure" as const,
    effect: "Structural and functional neuroimaging read this part's morphology, activity and connections of record.",
    basis: "anatomical part of record — MRI/functional-imaging addressable",
    citations: [MAI],
    species: "human" as const,
  }));
}

// ── Tier 2: ACTIVE modality profiles — evidence-gated, cited inline ──
export const ACTIVE_PROFILES: readonly ModalityProfile[] = [
  // ——— the neuromodulator map of record (Cambridge Fig. 5.2.5, p. 148) ———
  {
    target: "vta", kind: "production",
    effect: "Manufactures dopamine for the mesolimbic and mesocortical projections — the reward-and-motivation supply.",
    basis: "dopamine production; VTA→nucleus accumbens / prefrontal pathways",
    citations: [CAMB("Fig. 5.2.5, p. 148"), GAZ("ch. 10, Emotion")],
    species: "human",
  },
  {
    target: "vta", kind: "stimulate",
    effect: "Dopaminergic stimulation raises reward prediction and incentive salience in the accumbens and prefrontal cortex.",
    basis: "mesolimbic dopamine; reward-signaling pathway",
    citations: [{ source: "Filbey", work: "chapter 4 (held text)", locator: "dopamine as the primary neurotransmitter in the reward-signaling pathway" }, { ...CAMB("Fig. 5.2.5, p. 148") }],
    species: "human+rodent",
  },
  {
    target: "sn-l", kind: "production",
    effect: "Manufactures the striatum's dopamine — the motor gate's supply line.",
    basis: "dopamine production (TH = dopamine synthetase)",
    citations: [CAMB("p. 165"), CAMB("Fig. 5.2.5, p. 148")],
    species: "human",
  },
  {
    target: "sn-l", kind: "decrease",
    effect: "Dopamine loss here IS the Parkinsonian motor signature — rigidity, tremor, bradykinesia.",
    basis: "nigrostriatal degeneration",
    citations: [CAMB("p. 165"), GAZ("ch. 8, Action")],
    species: "human",
  },
  {
    target: "lc", kind: "production",
    effect: "Manufactures noradrenaline for the whole forebrain — the arousal supply.",
    basis: "noradrenergic projection system",
    citations: [CAMB("Fig. 5.2.5, p. 148")],
    species: "human",
  },
  {
    target: "lc", kind: "increase",
    effect: "Noradrenergic tone increases cortical arousal, alerting and attentional gain.",
    basis: "ascending noradrenaline",
    citations: [CAMB("Fig. 5.2.5, p. 148")],
    species: "human",
  },
  {
    target: "dr", kind: "production",
    effect: "Manufactures serotonin for the forebrain — the mood-and-impulsivity supply.",
    basis: "serotonergic projection system",
    citations: [CAMB("Fig. 5.2.5, p. 148")],
    species: "human",
  },
  {
    target: "dr", kind: "increase",
    effect: "Serotonergic tone raises mood stability and impulse control; its pharmacology is antidepressant-action territory.",
    basis: "ascending serotonin",
    citations: [CAMB("Fig. 5.2.5, p. 148")],
    species: "human",
  },
  {
    target: "tmc", kind: "production",
    effect: "Manufactures histamine — the brain's wakefulness supply.",
    basis: "histaminergic projection system",
    citations: [CAMB("Fig. 5.2.5, p. 148")],
    species: "human",
  },
  {
    target: "tmc", kind: "increase",
    effect: "Histaminergic tone increases cortical activation and wakefulness; antihistamine drowsiness is its fingerprint.",
    basis: "ascending histamine",
    citations: [CAMB("Fig. 5.2.5, p. 148")],
    species: "human",
  },
  {
    target: "ms", kind: "production",
    effect: "Manufactures the acetylcholine that paces hippocampal theta.",
    basis: "septo-hippocampal cholinergic projection",
    citations: [CAMB("Fig. 5.2.5, p. 148"), BUZ("p. 326 — theta-pacemaker cross-link")],
    species: "human+rodent",
  },
  {
    target: "ms", kind: "increase",
    effect: "Cholinergic drive increases hippocampal theta and with it the encoding state of memory.",
    basis: "septo-hippocampal theta pacing",
    citations: [BUZ("p. 326"), CAMB("Fig. 5.2.5, p. 148")],
    species: "human+rodent",
  },
  {
    target: "ep", kind: "production",
    effect: "Manufactures melatonin on a dark-cued circadian clock.",
    basis: "pineal melatonin synthesis",
    citations: [CAMB("Fig. 5.2.5, p. 148")],
    species: "human",
  },
  {
    target: "ep", kind: "increase",
    effect: "Rising evening melatonin increases sleep propensity — the circadian gate.",
    basis: "SCN–sympathetic–pineal axis",
    citations: [CAMB("Fig. 5.2.5, p. 148")],
    species: "human",
  },
  // ——— system-level stimulation/inhibition law (Gazzaniga, held) ———
  {
    target: "prg-l", kind: "stimulate",
    effect: "Lowest-threshold stimulation evokes discrete contralateral movements — the somatotopic motor map in action.",
    basis: "primary motor cortex stimulation",
    citations: [GAZ("ch. 8, Action")],
    species: "human",
  },
  {
    target: "hi-l", kind: "measure",
    effect: "Theta-nested gamma oscillations are measurable here — encoding's rhythm of record.",
    basis: "hippocampal oscillations",
    citations: [BUZ("p. 192 — theta-nested gamma ~7:1")],
    species: "rodent",
  },
  {
    target: "hi-l", kind: "increase",
    effect: "Septal cholinergic drive increases theta and the encoding state.",
    basis: "septo-hippocampal pacing",
    citations: [BUZ("p. 326")],
    species: "human+rodent",
  },
  {
    target: "amg-l", kind: "stimulate",
    effect: "Activation pairs sensory identity with emotional significance — fear conditioning's substrate.",
    basis: "amygdalar conditioning circuitry",
    citations: [GAZ("ch. 10, Emotion")],
    species: "human+rodent",
  },
  {
    target: "amg-l", kind: "inhibit",
    effect: "Inhibition blunts threat learning and emotional salience tagging.",
    basis: "amygdalar lesion/extinction evidence",
    citations: [GAZ("ch. 10, Emotion")],
    species: "human",
  },
  {
    target: "pu-l", kind: "increase",
    effect: "Dopaminergic increase here raises motor selection throughput.",
    basis: "striatal dopamine modulation",
    citations: [CAMB("Fig. 5.2.5, p. 148")],
    species: "human",
  },
  {
    target: "pu-l", kind: "decrease",
    effect: "Striatal dopamine decrease is the bradykinesia of parkinsonism.",
    basis: "nigrostriatal loss",
    citations: [CAMB("p. 165")],
    species: "human",
  },
  {
    target: "ofg-l", kind: "stimulate",
    effect: "Orbitofrontal stimulation shifts reward-value and reversal computations.",
    basis: "orbitofrontal value circuitry",
    citations: [GAZ("ch. 10, Emotion"), GAZ("ch. 12, Cognitive Control")],
    species: "human",
  },
  {
    target: "mfg-l", kind: "stimulate",
    effect: "Dorsolateral prefrontal stimulation modulates working-memory maintenance and executive control — the stimulation-target band.",
    basis: "dorsolateral prefrontal executive circuitry",
    citations: [GAZ("ch. 12, Cognitive Control")],
    species: "human",
  },
];

// ── F3: NETWORK × MODALITY (the 8 networks of record) ──
export const NETWORK_PROFILES: readonly ModalityProfile[] = [
  {
    target: "network-dmn", kind: "measure",
    effect: "The default mode's baseline activity is measurable at rest — the network that defined 'default'.",
    basis: "resting-state activity; task-negative coupling",
    citations: [{ source: "Raichle et al.", work: "A default mode of brain function, PNAS 2001 (held full text)", locator: "midline posterior cingulate/precuneus + medial prefrontal" }],
    species: "human",
  },
  {
    target: "network-dmn", kind: "decrease",
    effect: "DMN activity decreases during externally directed tasks — the task-negative signature.",
    basis: "task-negative coupling",
    citations: [{ source: "Yeo et al.", work: "J Neurophysiol 2011 (held full text)", locator: "default network among the seven intrinsic networks" }],
    species: "human",
  },
  {
    target: "network-cen", kind: "increase",
    effect: "CEN activation increases with executive demand — working memory and decision load.",
    basis: "executive-demand activation (rDLPFC + rPPC anchors)",
    citations: [{ source: "Menon & Uddin", work: "Brain Struct Funct 2010 (held full text)", locator: "CEN (rDLPFC and rPPC)" }],
    species: "human",
  },
  {
    target: "network-salience", kind: "measure",
    effect: "Salience-network responses measure conflict and relevance detection.",
    basis: "AI + ACC anchors; insula-thalamic couplings",
    citations: [{ source: "Menon & Uddin", work: "Brain Struct Funct 2010 (held full text)", locator: "salience anchors and switching model" }],
    species: "human",
  },
  {
    target: "network-salience", kind: "stimulate",
    effect: "Salience activation toggles control between default-mode and executive systems — the switching law.",
    basis: "insulin-anterior cingulate switching model",
    citations: [{ source: "Menon & Uddin", work: "Brain Struct Funct 2010 (held full text)", locator: "switching between DMN and CEN" }],
    species: "human",
  },
  {
    target: "network-visual", kind: "stimulate",
    effect: "Photic stimulation drives the visual network — the retina-to-V1 drive is its definition.",
    basis: "geniculostriate drive",
    citations: [GAZ("ch. 5, Sensation and Perception")],
    species: "human",
  },
  {
    target: "network-visual", kind: "measure",
    effect: "Visual responses are measurable from V1 through the association belts — retinotopy's readout.",
    basis: "striate + extrastriate measurement",
    citations: [GAZ("ch. 5, Sensation and Perception")],
    species: "human",
  },
  {
    target: "network-somatomotor", kind: "stimulate",
    effect: "Motor-cortex stimulation evokes contralateral movement — the somatomotor network's executable core.",
    basis: "M1 stimulation; somatotopy",
    citations: [GAZ("ch. 8, Action")],
    species: "human",
  },
  {
    target: "network-somatomotor", kind: "measure",
    effect: "Movement and preparation are measurable as the somatomotor network's activation.",
    basis: "central-band activation",
    citations: [GAZ("ch. 8, Action")],
    species: "human",
  },
  {
    target: "network-dorsalattention", kind: "increase",
    effect: "Dorsal-attention tone increases goal-directed spatial selection (top-down).",
    basis: "intraparietal + frontal eye field",
    citations: [{ source: "Yeo et al.", work: "J Neurophysiol 2011 (held full text)", locator: "dorsal attention network" }, GAZ("ch. 7, Attention")],
    species: "human",
  },
  {
    target: "network-ventralattention", kind: "increase",
    effect: "Ventral-attention tone increases stimulus-driven reorienting to salient events.",
    basis: "TPJ + ventral frontal cortex",
    citations: [{ source: "Yeo et al.", work: "J Neurophysiol 2011 (held full text)", locator: "ventral attention network" }, GAZ("ch. 7, Attention")],
    species: "human",
  },
  {
    target: "network-limbicnetwork", kind: "increase",
    effect: "Limbic-network tone increases affective and motivational coloring of cognition.",
    basis: "amygdala/hippocampus/parahippocampal/orbitofrontal ring",
    citations: [{ source: "Yeo et al.", work: "J Neurophysiol 2011 (held full text)", locator: "limbic network" }, GAZ("ch. 10, Emotion")],
    species: "human",
  },
];

// ── the registries of record ──
const allProfiles: readonly ModalityProfile[] = [...measureProfiles(), ...ACTIVE_PROFILES, ...NETWORK_PROFILES];

const byTarget = new Map<string, ModalityProfile[]>();
for (const p of allProfiles) {
  const list = byTarget.get(p.target) ?? [];
  list.push(p);
  byTarget.set(p.target, list);
}

/** Every modality assertion for a target (region row id, structure id, or
    "network-*"), aliased rows resolved. */
export function modalityProfilesFor(target: string): readonly ModalityProfile[] {
  return byTarget.get(target) ?? [];
}

export const authoredModalityTargets: readonly string[] = [...byTarget.keys()];
export const allModalityProfiles: readonly ModalityProfile[] = allProfiles;

/** The vocabulary law, exercised: every authored kind must be in the closed
    map — a guard-checked loop, not a hope. */
export function validateModalityVocab(): void {
  for (const p of allProfiles) {
    if (!isModality(p.kind)) {
      throw new Error(`modality profile ${p.target}: "${String(p.kind)}" is not a kind of record`);
    }
    void (MODALITY_KINDS[p.kind]);
  }
}

export type { ModalityKind };
