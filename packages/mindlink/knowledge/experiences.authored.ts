// knowledge/experiences.authored.ts — G3: the modulating experiences OF
// RECORD, authored on the F2 profiles' cited facts + the battery's
// measurement pairs. Every shipped experience: mechanism → grounding →
// measurement pair. The pendings are named — the honest boundary of the wave.
import type { ExperienceProfile, PendingExperience } from "./experiences.ts";
import { REGION_INSTANCE_IDS } from "../regions/generated.ts";
import { buildExperienceRegistry } from "./experiences.ts";


export const shippedExperiences: readonly ExperienceProfile[] = [
  {
    id: "nback-working-memory",
    name: "Working-memory ladder (N-back trainer)",
    format: "game",
    action: "train",
    modality: "increase",
    targets: ["mfg-l", "ba9-l"],
    mechanism: "Repeated N-back engagement increases dorsolateral prefrontal working-memory demand — training the maintenance-and-manipulation loop the F2 profiles identify with executive control.",
    groundingTargets: ["mfg-l", "ba9-l"],
    measurementPair: ["nback", "digitspan"],
    minutes: 6,
    sessions: 12,
  },
  {
    id: "go-nogo-inhibition",
    name: "Go/No-Go impulse brake",
    format: "applet",
    action: "train",
    modality: "increase",
    targets: ["ifgor-l", "cg-m"],
    mechanism: "Prepotent-response inhibition recruits the ventrolateral prefrontal brake and anterior cingulate conflict monitoring — practicing restraint circuits at speed.",
    groundingTargets: ["ifgor-l", "cg-m"],
    measurementPair: ["gonogo", "flanker"],
    minutes: 5,
    sessions: 10,
  },
  {
    id: "motor-sequence-tap",
    name: "Sequence-tap motor trainer",
    format: "game",
    action: "train",
    modality: "stimulate",
    targets: ["prg-l", "ba4-r"],
    mechanism: "Repeated sequence production drives M1's somatotopic maps through the stimulation law: low-threshold, discrete, contralateral — practice shapes the map.",
    groundingTargets: ["prg-l", "ba4-r"],
    measurementPair: ["rt", "sdmt"],
    minutes: 4,
    sessions: 8,
  },
  {
    id: "attention-network-sweep",
    name: "Attention network sweep",
    format: "applet",
    action: "train",
    modality: "increase",
    targets: ["ips-l", "ba8-l", "smg-l"],
    mechanism: "Cued target discrimination exercises dorsal (top-down selection) and ventral (reorienting) attention systems in alternation.",
    groundingTargets: ["ips-l", "ba8-l", "smg-l"],
    measurementPair: ["flanker", "sdmt"],
    minutes: 6,
    sessions: 10,
  },
  {
    id: "risk-balloon-decision",
    name: "Balloon risk calibration",
    format: "game",
    action: "train",
    modality: "increase",
    targets: ["ofg-l", "ifgor-l"],
    mechanism: "Escalating-risk pumps exercise orbitofrontal value-and-reversal computation — reward magnitude learning with real consequences.",
    groundingTargets: ["ofg-l", "ifgor-l"],
    measurementPair: ["bart", "igt"],
    minutes: 5,
    sessions: 8,
  },
  {
    id: "memory-palace-pairs",
    name: "Paired-associates memory builder",
    format: "game",
    action: "train",
    modality: "increase",
    targets: ["hi-l", "phg-l", "ec-l"],
    mechanism: "Cued recall engages the medial temporal encoding loop — entorhinal entry, hippocampal binding, parahippocampal context.",
    groundingTargets: ["hi-l", "phg-l", "ec-l"],
    measurementPair: ["corsi", "digitspan"],
    minutes: 6,
    sessions: 12,
  },
  {
    id: "mindful-breath-inhibit",
    name: "Breath-anchor down-regulation",
    format: "protocol",
    action: "attenuate",
    modality: "inhibit",
    targets: ["amg-l", "cg-m"],
    mechanism: "Attention-to-breath down-regulates amygdalar threat response and anterior-cingulate arousal — the inhibition side of the salience toggle.",
    groundingTargets: ["amg-l", "cg-m"],
    measurementPair: ["stai6", "pss4"],
    minutes: 10,
    sessions: 14,
  },
  {
    id: "wind-down-protocol",
    name: "Evening wind-down protocol",
    format: "protocol",
    action: "attenuate",
    modality: "decrease",
    targets: ["ep-m", "scg-m"],
    mechanism: "Evening light reduction and wind-down cadence let melatonin rise and subgenual arousal fall — the circadian gate's natural direction.",
    groundingTargets: ["ep-m", "scg-m"],
    measurementPair: ["isi", "who5"],
    minutes: 15,
    sessions: 21,
  },
  {
    id: "stroop-conflict-gym",
    name: "Conflict gym (Stroop trainer)",
    format: "game",
    action: "train",
    modality: "increase",
    targets: ["mfg-l", "cg-m"],
    mechanism: "Incongruent-conflict resolution drives the dorsolateral control loop and anterior-cingulate conflict monitoring — both targets carry graded stroop stimulator levers in the matrix of record.",
    groundingTargets: ["mfg-l", "cg-m"],
    measurementPair: ["stroop", "flanker"],
    minutes: 6,
    sessions: 12,
  },
  {
    id: "braking-lab-stopsignal",
    name: "Braking lab (Stop-signal trainer)",
    format: "applet",
    action: "train",
    modality: "increase",
    targets: ["mfg-l", "sma-m"],
    mechanism: "Cancelling an already-launched response exercises the prepotent-response brake at its graded stop-signal levers — dorsolateral control plus supplementary-motor cancellation.",
    groundingTargets: ["mfg-l", "sma-m"],
    measurementPair: ["stopsignal", "gonogo"],
    minutes: 5,
    sessions: 10,
  },
  {
    id: "set-shift-workout",
    name: "Set-shift circuit workout",
    format: "game",
    action: "train",
    modality: "increase",
    targets: ["mfg-l", "ba9-l"],
    mechanism: "Alternating task rules over bivalent stimuli works the dorsolateral set-shifting loop — both targets carry graded taskswitching stimulator levers in the matrix of record.",
    groundingTargets: ["mfg-l", "ba9-l"],
    measurementPair: ["taskswitching", "stroop"],
    minutes: 6,
    sessions: 10,
  },
];

export const pendingExperiences: readonly PendingExperience[] = [
  {
    id: "vta-dopamine-protocol",
    name: "Reward-timing dopaminergic protocol",
    modality: "increase",
    targets: ["vta"],
    gatedOn: "measurement-pair", // needs a validated behavioral readout of VTA phasic response — not on disk yet
  },
  {
    id: "theta-neurofeedback",
    name: "Hippocampal-theta neurofeedback loop",
    modality: "increase",
    targets: ["hi-l"],
    gatedOn: "measurement-pair", // consumer EEG theta is not a validated hippocampal readout — pending the iEEG tier
  },
  {
    id: "rs-habituation-studio",
    name: "Repetition-suppression habituation studio",
    modality: "decrease",
    targets: ["tos-l", "ttg-l"],
    gatedOn: "measurement-pair", // the targets carry graded repetition-suppression inhibitor levers (G8 batch 4), but no hosted habituation readout exists yet
  },
];

export const experienceRegistry = buildExperienceRegistry(
  shippedExperiences,
  pendingExperiences,
  (id) => {
    if (!REGION_INSTANCE_IDS.includes(id)) {
      throw new Error(`experience address "${id}": not an anchored part of record`);
    }
  },
  new Set(["nback", "digitspan", "gonogo", "flanker", "rt", "sdmt", "bart", "igt",
           "corsi", "stai6", "pss4", "isi", "who5",
           // the full hosted battery vocabulary (public/assets/battery/tests/,
           // 34 modules): every instrument here is physically runnable
           "stroop", "simon", "stopsignal", "taskswitching", "trailmaking",
           "ddt", "swls", "pss10", "dass21", "gad7", "phq9", "ess", "grit",
           "k10", "audit", "sart", "iat", "brs", "rses", "aq10"]),
);
