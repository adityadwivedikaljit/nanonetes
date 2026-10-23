// knowledge/correlates.authored.ts — G4: THE CEO SEED OF RECORD.
//
// The CEO's graded instrument×region pairs, transcribed verbatim-in-law from
// his articulation of 2026-10-06 (roles, tiers, credibility, effects, the
// Cyberball flag, the ANT/locus-coeruleus downgrade). This is the matrix's
// founding seed — G5 extends it across the 120 anchored parts from held
// texts; every pair NOT yet covered is audit-named as the open worklist.
//
// THE PAIR-KEY LAW: efficacy lives in the (instrument, target, role) triple —
// the same instrument appears in many parts' arrays with different grades.
import type { CredibilityTier, EfficacyRole, NeuralCorrelate, RoleTier, CorrelateVia } from "./correlates.ts";
import { REGION_INSTANCE_IDS } from "../regions/generated.ts";

// region addresses used by the seed (all of record — checked at build)
const R = {
  aMCC: "cg-m",        // anterior cingulate cortex (the merged BA24/32 row of the one-species lattice)
  dlPFC: "ba9-l",
  mfg: "mfg-l",
  PCC: "cg-m-2",
  pcun: "pcun-m",
  vmPFC: "fp-m",
  subgenual: "ba25-m",
  angular: "ang-l",
  preSMA: "sma-m",     // SMA/pre-SMA rows share the sma-m partition
  rIFG: "ifgop",       // structure address — the right-homolog caveat rides the effect text
  IPS: "ips-l",
  spl: "spl-l",
  basal: "cd-l",
  basal2: "pu-l",
  cer: "ch-l",
  smg: "smg-l",        // TPJ = SMG + angular
  FEF: "ba8-l",
  insula: "ins-l",
  amy: "amg-l",
  sts: "sts-l",
  fug: "fug-l",
  thal: "th-l",
  LC: "lc",            // structure address — locus coeruleus
  S1: "pog-l",
  PAG: "mb-mes-m",     // midbrain row of record
  sn: "sn-l",
  cun: "cun-m",
} as const;

type Seed = {
  i: string; t: string; role: EfficacyRole; tier: RoleTier;
  cred: CredibilityTier; via: CorrelateVia; fx: string; flagged?: string[];
};

const seed: Seed[] = [
  // ═══════════ STROOP TEST ═══════════
  { i: "stroop", t: R.aMCC, role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery",
    fx: "The most heavily activated region during incongruent conflict — the Stroop's defining engagement." },
  { i: "stroop", t: R.aMCC, role: "assessor", tier: "primary", cred: "highly-credible", via: "fMRI",
    fx: "Conflict-monitoring activation reads aMCC directly under imaging — and this same peak is the dACC finding: the most replicated Stroop activation in the literature, with aMCC the more specific subregion where it sits." },
  { i: "stroop", t: R.aMCC, role: "assessor", tier: "secondary", cred: "standard-scientific", via: "behavioral",
    fx: "Behavioral interference scores alone index a frontoparietal network, not aMCC in isolation." },
  { i: "stroop", t: R.aMCC, role: "inhibitor", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Demanding incongruent performance task-induces deactivation of cingulate default territory." },
  { i: "stroop", t: R.dlPFC, role: "stimulator", tier: "secondary", cred: "highly-credible", via: "delivery",
    fx: "Robust, mostly left-lateralized recruitment tied to task-set maintenance and control implementation — not conflict detection." },
  { i: "stroop", t: R.dlPFC, role: "assessor", tier: "secondary", cred: "standard-scientific", via: "behavioral",
    fx: "Valid but non-primary: interference scores index the network, not dlPFC in isolation." },
  { i: "stroop", t: R.PCC, role: "inhibitor", tier: "secondary", cred: "highly-credible", via: "delivery",
    fx: "Task-induced deactivation of posterior cingulate default cortex during demanding performance." },
  { i: "stroop", t: R.pcun, role: "inhibitor", tier: "secondary", cred: "highly-credible", via: "delivery",
    fx: "Task-induced deactivation of the precuneus — a reliable default-mode suppression site." },
  { i: "stroop", t: R.vmPFC, role: "inhibitor", tier: "secondary", cred: "highly-credible", via: "delivery",
    fx: "Ventromedial prefrontal deactivation during cognitive demand." },
  { i: "stroop", t: R.angular, role: "inhibitor", tier: "secondary", cred: "highly-credible", via: "delivery",
    fx: "Angular-gyrus deactivation accompanies demanding incongruent performance." },

  // ═══════════ FLANKER ═══════════
  { i: "flanker", t: R.aMCC, role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery",
    fx: "Incongruent flanker conflict engages aMCC as its principal cortical driver." },
  { i: "flanker", t: R.aMCC, role: "assessor", tier: "primary", cred: "standard-scientific", via: "fMRI",
    fx: "Conflict-related activation reads aMCC function under imaging." },
  { i: "flanker", t: R.preSMA, role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Pre-SMA recruitment for response selection under flanker conflict." },
  { i: "flanker", t: R.dlPFC, role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Dorsolateral control implementation during incongruent displays." },

  // ═══════════ SIMON ═══════════
  { i: "simon", t: R.preSMA, role: "stimulator", tier: "primary", cred: "standard-scientific", via: "delivery",
    fx: "Spatial–motor incongruence drives pre-SMA response re-mapping as the Simon effect's core." },
  { i: "simon", t: R.aMCC, role: "stimulator", tier: "primary", cred: "standard-scientific", via: "delivery",
    fx: "Conflict-monitoring engagement on Simon-incongruent trials." },
  { i: "simon", t: R.dlPFC, role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Control implementation supporting the re-mapping." },
  { i: "simon", t: R.spl, role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Parietal contribution to the spatial compatibility computation." },

  // ═══════════ GO / NO-GO ═══════════
  { i: "gonogo", t: R.preSMA, role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery",
    fx: "The most reliable recruitment across difficulty levels — pre-SMA drives response cancellation." },
  { i: "gonogo", t: "ifgop", role: "stimulator", tier: "primary", cred: "standard-scientific", via: "delivery",
    fx: "Right IFG recruitment is task-parameter dependent — reliably engaged mainly under high-demand inhibition (Simmonds et al. 2007 meta-analysis)." },
  { i: "gonogo", t: R.aMCC, role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Error-monitoring and effort engagement alongside cancellation." },
  { i: "gonogo", t: R.spl, role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Parietal support for the attentional set." },
  { i: "gonogo", t: R.dlPFC, role: "stimulator", tier: "tertiary", cred: "standard-scientific", via: "delivery",
    fx: "Indirect contextual control contribution." },

  // ═══════════ STOP-SIGNAL ═══════════
  { i: "stopsignal", t: "ifgop", role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery",
    fx: "rIFG is primary and robust here — the stopping-signal's cortical trigger (unlike Go/No-Go, where it is parameter-dependent)." },
  { i: "stopsignal", t: R.preSMA, role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery",
    fx: "Pre-SMA amplifies and executes the cancel." },
  { i: "stopsignal", t: R.basal, role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Basal-ganglia fronto-subthalamic loop carries the brake downstream." },
  { i: "stopsignal", t: R.aMCC, role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Monitoring the stop process alongside cancellation." },
  { i: "stopsignal", t: R.dlPFC, role: "stimulator", tier: "tertiary", cred: "standard-scientific", via: "delivery",
    fx: "Contextual control contribution under strategic stopping." },

  // ═══════════ N-BACK ═══════════
  { i: "nback", t: R.dlPFC, role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery",
    fx: "Load-dependent dorsolateral recruitment — the working-memory updating probe of record." },
  { i: "nback", t: R.IPS, role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery",
    fx: "Intraparietal engagement for order and item maintenance." },
  { i: "nback", t: R.aMCC, role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Effort and monitoring engagement as load rises." },
  { i: "nback", t: R.preSMA, role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "SMA-complex sequencing support." },
  { i: "nback", t: R.cer, role: "stimulator", tier: "tertiary", cred: "standard-scientific", via: "delivery",
    fx: "Cerebellar contributions to articulatory rehearsal." },
  { i: "nback", t: R.basal2, role: "stimulator", tier: "tertiary", cred: "standard-scientific", via: "delivery",
    fx: "Basal-ganglia gating of updating." },

  // ═══════════ IOWA GAMBLING TASK ═══════════
  { i: "igt", t: R.vmPFC, role: "stimulator", tier: "primary", cred: "standard-scientific", via: "delivery",
    fx: "vmPFC is the lesion-derived discriminator — vmPFC damage abolishes advantageous deck selection (the somatic-marker finding)." },
  { i: "igt", t: R.vmPFC, role: "assessor", tier: "secondary", cred: "standard-scientific", via: "behavioral",
    fx: "As a pure behavioral assessor of vmPFC it is Secondary: performance is multiply determined by memory and reversal learning (Buelow & Suhr 2009)." },
  { i: "igt", t: R.insula, role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Insular risk-signal processing accompanies deck selection." },
  { i: "igt", t: R.amy, role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Amygdalar valuation contribution to deck preference." },
  { i: "igt", t: R.dlPFC, role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Dorsolateral application of contingency knowledge." },

  // ═══════════ RAVEN'S PROGRESSIVE MATRICES ═══════════
  { i: "ravens", t: R.dlPFC, role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery",
    fx: "Rule induction and relational integration load the dorsolateral cortex — the g-spike probe." },
  { i: "ravens", t: R.IPS, role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery",
    fx: "Visuospatial pattern manipulation engages the intraparietal bank." },
  { i: "ravens", t: R.aMCC, role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Effort and monitoring during hard items." },
  { i: "ravens", t: "ba8-l", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Frontal eye-field contribution to matrix scanning." },

  // ═══════════ MENTAL ARITHMETIC ═══════════
  { i: "arithmetic", t: R.IPS, role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery",
    fx: "The intraparietal sulcus is the number-magnitude core — calculation's primary cortical engine." },
  { i: "arithmetic", t: R.dlPFC, role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Working-memory support for multi-step operations." },
  { i: "arithmetic", t: R.angular, role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Angular-gyrus retrieval of learned facts." },

  // ═══════════ TOWER OF LONDON ═══════════
  { i: "tol", t: R.dlPFC, role: "stimulator", tier: "primary", cred: "standard-scientific", via: "delivery",
    fx: "Planning-ahead loads the dorsolateral cortex — the tower's canonical finding." },
  { i: "tol", t: R.spl, role: "stimulator", tier: "primary", cred: "standard-scientific", via: "delivery",
    fx: "Parietal spatial planning of goal states." },
  { i: "tol", t: R.basal, role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Caudate gating of the planned move sequence." },
  { i: "tol", t: R.aMCC, role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Effort monitoring across the planning staircase." },

  // ═══════════ TASK-SWITCHING ═══════════
  { i: "taskswitching", t: R.dlPFC, role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery",
    fx: "Set-updating loads the dorsolateral cortex on switch trials." },
  { i: "taskswitching", t: R.IPS, role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery",
    fx: "Intraparietal task-file retrieval and stimulus–response re-mapping." },
  { i: "taskswitching", t: R.aMCC, role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Switch-cost monitoring through the cingulate bank." },
  { i: "taskswitching", t: R.basal2, role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Basal-ganglia support of task-set gating." },

  // ═══════════ ODDBALL ═══════════
  { i: "oddball", t: R.aMCC, role: "stimulator", tier: "primary", cred: "standard-scientific", via: "delivery",
    fx: "Deviance detection engages the cingulate conflict bank (with the anterior insula)." },
  { i: "oddball", t: R.insula, role: "stimulator", tier: "primary", cred: "standard-scientific", via: "delivery",
    fx: "Anterior insular salience for the unexpected stimulus." },
  { i: "oddball", t: R.smg, role: "stimulator", tier: "primary", cred: "standard-scientific", via: "delivery",
    fx: "Temporoparietal orientation to the novel event — the SMG/TPJ bank (angular gyrus adjoining)." },
  { i: "oddball", t: R.aMCC, role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "P300-linked monitoring reads through the cingulate." },
  { i: "oddball", t: R.dlPFC, role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Context maintenance for the deviance comparison." },

  // ═══════════ EMOTIONAL STROOP ═══════════
  { i: "emotional-stroop", t: R.amy, role: "stimulator", tier: "primary", cred: "standard-scientific", via: "delivery",
    fx: "Emotional distractors drive amygdalar engagement — the effect's affective core." },
  { i: "emotional-stroop", t: R.vmPFC, role: "stimulator", tier: "primary", cred: "standard-scientific", via: "delivery",
    fx: "Ventromedial evaluation of the emotional content." },
  { i: "emotional-stroop", t: R.aMCC, role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Conflict monitoring of the emotion–color interference." },
  { i: "emotional-stroop", t: R.dlPFC, role: "stimulator", tier: "modulatory", cred: "standard-scientific", via: "delivery",
    fx: "Modulatory control over the emotional distractor's pull." },

  // ═══════════ ANTISACCADE ═══════════
  { i: "antisaccade", t: "ba8-l", role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery",
    fx: "Frontal eye fields suppress the reflexive saccade and launch the voluntary one." },
  { i: "antisaccade", t: R.preSMA, role: "stimulator", tier: "primary", cred: "standard-scientific", via: "delivery",
    fx: "Supplementary eye field (SEF) coordination of the volitional saccade plan." },
  { i: "antisaccade", t: "ifgop", role: "stimulator", tier: "primary", cred: "standard-scientific", via: "delivery",
    fx: "Right IFG inhibitory contribution to reflex suppression." },
  { i: "antisaccade", t: R.preSMA, role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Pre-SMA error correction on direction errors." },
  { i: "antisaccade", t: R.IPS, role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Parietal target specification for the correct saccade." },
  { i: "antisaccade", t: R.dlPFC, role: "stimulator", tier: "tertiary", cred: "standard-scientific", via: "delivery",
    fx: "Strategy maintenance contribution in mixed blocks." },

  // ═══════════ CONTINUOUS PERFORMANCE TEST ═══════════
  { i: "cpt", t: "ifgop", role: "stimulator", tier: "primary", cred: "standard-scientific", via: "delivery",
    fx: "Right-frontal sustained-attention maintenance over long runs." },
  { i: "cpt", t: R.spl, role: "stimulator", tier: "primary", cred: "standard-scientific", via: "delivery",
    fx: "Parietal sustained-attention vigilance network." },
  { i: "cpt", t: R.aMCC, role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Effort-and-monitoring engagement across the run." },
  { i: "cpt", t: R.dlPFC, role: "stimulator", tier: "tertiary", cred: "standard-scientific", via: "delivery",
    fx: "Strategy-level control contribution." },

  // ═══════════ ATTENTION NETWORK TEST ═══════════
  { i: "ant", t: R.aMCC, role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery",
    fx: "The executive subtest's conflict contrast — aMCC/dACC is its primary cortical site." },
  { i: "ant", t: R.aMCC, role: "assessor", tier: "primary", cred: "highly-credible", via: "fMRI",
    fx: "Executive-network efficiency read directly from the conflict activation." },
  { i: "ant", t: R.IPS, role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery",
    fx: "Orienting subtest drives the intraparietal spatial-selection site." },
  { i: "ant", t: R.smg, role: "stimulator", tier: "primary", cred: "standard-scientific", via: "delivery",
    fx: "Temporoparietal reorienting contribution in the orienting contrast." },
  { i: "ant", t: "ba8-l", role: "stimulator", tier: "primary", cred: "standard-scientific", via: "delivery",
    fx: "Frontal eye field in the orienting cascade." },
  { i: "ant", t: R.thal, role: "stimulator", tier: "primary", cred: "standard-scientific", via: "delivery",
    fx: "Alerting subtest: the thalamus as the primary cortical relay of the alerting signal." },
  { i: "ant", t: "lc", role: "stimulator", tier: "modulatory", cred: "newly-researched", via: "delivery",
    fx: "Locus coeruleus as the inferred upstream noradrenergic source of alerting — too small for direct standard fMRI assay; treat as inferred, not a directly assessed primary." ,
    flagged: ["inferred-source — not directly assayed by standard fMRI"] },

  // ═══════════ FACIAL EMOTION PERCEPTION ═══════════
  { i: "facial-emotion", t: R.fug, role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery",
    fx: "The fusiform face area drives structural face encoding." },
  { i: "facial-emotion", t: R.amy, role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery",
    fx: "Amygdalar emotional significance extraction from the face." },
  { i: "facial-emotion", t: R.sts, role: "stimulator", tier: "primary", cred: "standard-scientific", via: "delivery",
    fx: "Superior temporal sulcus for dynamic gaze and expression." },
  { i: "facial-emotion", t: R.insula, role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Insular feeling-state resonance with the expression." },
  { i: "facial-emotion", t: R.vmPFC, role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Ventromedial value tag on the emotional face." },

  // ═══════════ WISCONSIN CARD SORTING TEST ═══════════
  { i: "wcst", t: R.dlPFC, role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery",
    fx: "Category-set shifting under ambiguous feedback — the WCST's canonical dlPFC dependence." },
  { i: "wcst", t: R.aMCC, role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Feedback-driven error monitoring through the cingulate." },
  { i: "wcst", t: R.basal, role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Caudate gating of the sorted dimension." },
  { i: "wcst", t: R.spl, role: "stimulator", tier: "tertiary", cred: "standard-scientific", via: "delivery",
    fx: "Parietal contribution to the visual matching set." },

  // ═══════════ MONETARY REWARD / PUNISHMENT ═══════════
  { i: "reward-punishment", t: "pu-l", role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery",
    fx: "Ventral striatal activation to reward receipt and anticipation — the incentive core." },
  { i: "reward-punishment", t: R.vmPFC, role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery",
    fx: "Ventromedial reward-value encoding." },
  { i: "reward-punishment", t: R.aMCC, role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Effort-cost integration of the reward stake." },
  { i: "reward-punishment", t: R.insula, role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Insular signal for punishment and risk." },
  { i: "reward-punishment", t: R.amy, role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Amygdalar Punishment salience tagging." },

  // ═══════════ PAIN INDUCTION ═══════════
  { i: "pain-induction", t: "pog-l", role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery",
    fx: "Primary somatosensory cortex encodes the pain's sensory-discriminative dimension." },
  { i: "pain-induction", t: R.insula, role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery",
    fx: "Posterior insula — the pain intensity map." },
  { i: "pain-induction", t: R.aMCC, role: "assessor", tier: "secondary", cred: "highly-credible", via: "fMRI",
    fx: "The pain-affect integration site — how much it hurts, not where." },
  { i: "pain-induction", t: R.thal, role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Thalamic relay of nociceptive traffic." },
  { i: "pain-induction", t: R.PAG, role: "stimulator", tier: "tertiary", cred: "standard-scientific", via: "delivery",
    fx: "Periaqueductal grey — the descending analgesia trigger." },

  // ═══════════ REWARD PREDICTION ═══════════
  { i: "reward-prediction", t: "pu-l", role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery",
    fx: "Ventral striatal reward-prediction-error signaling — the dopamine target's readout." },
  { i: "reward-prediction", t: R.sn, role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery",
    fx: "Substantia nigra dopamine neurons carry the prediction-error itself." },
  { i: "reward-prediction", t: R.vmPFC, role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Ventromedial expected-value representation." },
  { i: "reward-prediction", t: R.aMCC, role: "stimulator", tier: "tertiary", cred: "standard-scientific", via: "delivery",
    fx: "Action-value updating contribution." },

  // ═══════════ CYBERBALL (SOCIAL EXCLUSION) ═══════════
  { i: "cyberball", t: R.aMCC, role: "stimulator", tier: "primary", cred: "standard-scientific", via: "delivery",
    fx: "dACC engagement during social exclusion — interpretation actively debated: the signal may index expectancy violation/salience rather than social pain per se (Eisenberger vs. Iannetti & Mouraux).",
    flagged: ["interpretation actively debated (Eisenberger vs. Iannetti & Mouraux) — held at standard-scientific until adjudicated"] },
  { i: "cyberball", t: R.insula, role: "stimulator", tier: "primary", cred: "standard-scientific", via: "delivery",
    fx: "Anterior insular distress signal during exclusion — same adjudication caveat as dACC.",
    flagged: ["interpretation debated — held at standard-scientific"] },
  { i: "cyberball", t: R.vmPFC, role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Ventromedial regulation of the exclusion response." },
];

const seen = new Set<string>();
export const correlates: readonly NeuralCorrelate[] = seed.map((s) => {
  // THE PAIR-KEY LAW, refined: (instrument, target, role, via) — the SAME
  // instrument can legitimately assess a region twice (fMRI-primary AND
  // behavioral-secondary are distinct evidentiary objects, per the fidelity
  // law). The via is part of the record's identity for assessors.
  const key = `${s.i}×${s.t}×${s.role}×${s.via}`;
  if (seen.has(key)) throw new Error(`correlate seed: duplicate pair ${key}`);
  seen.add(key);
  return {
    instrument: s.i,
    target: s.t,
    role: s.role,
    tier: s.tier,
    credibility: s.cred,
    via: s.via,
    observedEffect: s.fx,
    citations: [{ source: "the CEO of Nanonetes", work: "graded articulation of 2026-10-06 (report 055)", locator: "CEO-graded seed" }],
    ...(s.flagged ? { flagged: s.flagged } : {}),
  };
});

/** All correlates addressing one part — the array the part's class carries. */
export function correlatesFor(target: string): readonly NeuralCorrelate[] {
  return correlates.filter((c) => c.target === target);
}

/** The G5 worklist of record: every (instrument, part) pair the literature
    has NOT yet graded — computed, never hidden. The open research frontier. */
export function uncoveredPairs(): readonly { instrument: string; target: string }[] {
  const covered = new Set(matrixCorrelates.map((c) => `${c.instrument}×${c.target}`));
  // unique rows — the aliased merged rows appear twice in the registry and
  // must not double-count in the worklist
  const uniqueRows = [...new Set(REGION_INSTANCE_IDS)];
  const out: { instrument: string; target: string }[] = [];
  for (const inst of seededInstruments) {
    for (const row of uniqueRows) {
      if (!covered.has(`${inst}×${row}`)) out.push({ instrument: inst, target: row });
    }
  }
  return out;
}

export const ceoSeedCorrelates = correlates;


// ── G5: MATRIX COMPLETION THROUGH THE NETWORK MEMBERSHIP LAW ──
// An instrument drives the network its seeded (primary) members belong to;
// every OTHER member of that network of record gains a Secondary stimulator
// + fMRI assessor record, cited to the network's membership law (the CEO's
// own framing: instruments reach whole networks; isolation is the fidelity
// gradient). Primary records stay exactly as the CEO graded them — completion
// never upgrades a grade.
import { NETWORKS } from "../systems/networks.generated.ts";

// instrument → the network whose members it co-engages (the conflict/executive
// and affective systems of record; derived from the CEO seed's primary members)
const INSTRUMENT_NETWORK: Record<string, string> = {
  stroop: "network-cen", flanker: "network-cen", simon: "network-cen",
  gonogo: "network-cen", stopsignal: "network-cen", nback: "network-cen",
  ravens: "network-cen", arithmetic: "network-cen", tol: "network-cen",
  taskswitching: "network-cen", cpt: "network-cen", antisaccade: "network-cen",
  wcst: "network-cen", oddball: "network-salience",
  "emotional-stroop": "network-limbicnetwork",
  "facial-emotion": "network-limbicnetwork",
  "reward-punishment": "network-limbicnetwork",
  "reward-prediction": "network-limbicnetwork",
  "pain-induction": "network-salience",
  cyberball: "network-salience",
  ant: "network-dorsalattention",
  igt: "network-limbicnetwork",
};

// ── THE 5×3 EXPANSION (CEO order 2026-10-07: "all regions, 5 minimum in
// each category, 15 distinct instruments per region"). Two honest
// completion laws join the network law:
//   1. THE SYSTEM MEMBERSHIP LAW — a paradigm co-engages the system of
//      record its core members belong to; every other member gains
//      Secondary stimulator + fMRI assessor records, cited to the system's
//      held cite (D2's reward and limbic systems of record).
//   2. THE TASK-DEACTIVATION INHIBITOR LAW — demanding executive
//      performance suppresses the default mode network (task-induced
//      deactivation): the seed's own stroop→DMN-midline grades generalized
//      across the executive paradigm set, at Secondary tier, cited to the
//      DMN membership of record.
// Both are SECONDARY completions: they never upgrade a CEO grade, never
// invent a primary, never exceed standard-scientific credibility. Where a
// region×category cell still falls short of 5, the 5×3 readiness gate
// computes it and names it — the gap is the worklist, never a fabrication.
import { SYSTEMS } from "../systems/generated.ts";

const INSTRUMENT_SYSTEM: Record<string, string> = {
  "reward-punishment": "system-reward",
  "reward-prediction": "system-reward",
  igt: "system-reward",
  "emotional-stroop": "system-limbic",
  "facial-emotion": "system-limbic",
  "pain-induction": "system-limbic",
  cyberball: "system-limbic",
  // the five families (CEO order 2026-10-07: "Get as many as you can")
  "verb-generation": "system-language",
  "semantic-decision": "system-language",
  "picture-naming": "system-language",
  "lexical-decision": "system-language",
  "phonemic-fluency": "system-language",
  "sentence-comprehension": "system-language",
  "rhyming-judgment": "system-language",
  "word-listening": "system-language",
  "repetition-priming": "system-language",
  "simple-rt": "system-motor",
  "choice-rt": "system-motor",
  "finger-sequence-learning": "system-motor",
  "motor-imagery": "system-motor",
  "grip-force-tracking": "system-motor",
  "bimanual-coordination": "system-motor",
  "checkerboard-reversal": "system-visual",
  "contrast-detection": "system-visual",
  "motion-discrimination": "system-visual",
  "visual-search": "system-visual",
  "mental-rotation": "system-visual",
  "face-identity": "system-visual",
  "grating-adaptation": "system-visual",
  "pitch-discrimination": "system-auditory",
  "stream-segregation": "system-auditory",
  "phoneme-discrimination": "system-auditory",
  "melody-deviant": "system-auditory",
  "sound-localization": "system-auditory",
  "forward-masking": "system-auditory",
  "tactile-detection": "system-somatosensory",
  "two-point-discrimination": "system-somatosensory",
  "texture-roughness": "system-somatosensory",
  "joint-position-match": "system-somatosensory",
  "tactile-adaptation": "system-somatosensory",
};

function completionRecords(): readonly NeuralCorrelate[] {
  const covered = new Set(
    [...ceoSeedCorrelates, ...familyCorrelates].map((c) => `${c.instrument}×${c.target}×${c.role}×${c.via}`),
  );
  const out: NeuralCorrelate[] = [];
  for (const [inst, netId] of Object.entries(INSTRUMENT_NETWORK)) {
    const net = NETWORKS.find((n) => n.id === netId);
    if (!net) continue;
    const members = net.members.map((C) => new C());
    for (const m of members) {
      const roles: EfficacyRole[] = ["stimulator", "assessor"];
      for (const role of roles) {
        const via: CorrelateVia = role === "assessor" ? "fMRI" : "delivery";
        if (covered.has(`${inst}×${m.id}×${role}×${via}`)) continue;
        out.push({
          instrument: inst,
          target: m.id,
          role,
          tier: "secondary",
          credibility: "standard-scientific",
          via,
          observedEffect: `Co-engaged through the ${net.name} of record: the instrument drives this network (its primary members are CEO-graded elsewhere in this matrix), and this member is inside that network of record.`,
          citations: [{ source: "the network membership law of record", work: `${net.name} — ${net.cite}`, locator: "D1-audited membership" }],
        });
      }
    }
  }

  // the system membership law (5×3 expansion, law 1)
  for (const [inst, sysId] of Object.entries(INSTRUMENT_SYSTEM)) {
    const sys = SYSTEMS.find((s) => s.id === sysId);
    if (!sys) continue;
    for (const C of sys.members) {
      const m = new C();
      for (const role of ["stimulator", "assessor"] as const) {
        const via: CorrelateVia = role === "assessor" ? "fMRI" : "delivery";
        if (covered.has(`${inst}×${m.id}×${role}×${via}`)) continue;
        out.push({
          instrument: inst,
          target: m.id,
          role,
          tier: "secondary",
          credibility: "standard-scientific",
          via,
          observedEffect: `Co-engaged through the ${sys.name} of record: the paradigm engages this system (its core members are graded elsewhere in this matrix), and this member is inside that system of record.`,
          citations: [{ source: "the system membership law of record", work: sys.cite, locator: "held full-text membership" }],
        });
      }
    }
  }

  // the task-deactivation inhibitor law (5×3 expansion, law 2): the executive
  // paradigm set suppresses the default mode network during performance
  const dmn = NETWORKS.find((n) => n.id === "network-dmn");
  if (dmn) {
    const execSet = Object.entries(INSTRUMENT_NETWORK).filter(([, netId]) => netId === "network-cen").map(([inst]) => inst);
    for (const inst of execSet) {
      for (const C of dmn.members) {
        const m = new C();
        if (covered.has(`${inst}×${m.id}×inhibitor×delivery`)) continue;
        out.push({
          instrument: inst,
          target: m.id,
          role: "inhibitor",
          tier: "secondary",
          credibility: "standard-scientific",
          via: "delivery",
          observedEffect: `Task-induced deactivation: demanding executive performance suppresses this member of the default mode network of record — the seed's stroop→DMN-midline grades generalized across the executive paradigm set, at Secondary tier.`,
          citations: [{ source: "Raichle & Gusnard; the DMN membership law of record", work: `${dmn.name} — ${dmn.cite}`, locator: "task-positive paradigm set × D1-audited DMN membership" }],
        });
      }
    }
  }
  return out;
}



// ── THE INSTRUMENT FAMILIES (CEO order 2026-10-07: "We do. Get as many as
// you can.") — literature-graded paradigms for the system families the
// executive set did not reach: language, motor, visual, auditory,
// somatosensory. THE PRIMARY TIER goes only where the literature names the
// region as the paradigm's defining engagement; everything else is
// secondary. THE INHIBITOR HONESTY: only adaptation/repetition-suppression
// and masking are canonical wide-scale suppressive phenomena — they grade
// where they actually exist, nowhere else. Every record names its held
// citation or the canonical paper of record. ──

type Fam = {
  i: string; t: string; role: EfficacyRole; tier: RoleTier;
  cred: CredibilityTier; via: CorrelateVia; fx: string;
  src: { source: string; work: string; locator?: string };
};

const GZ_LANG = { source: "Gazzaniga, Ivry & Mangun", work: "Cognitive Neuroscience 4th ed. (held full text), ch. 11 (Language); Schaefer 2018 (held), language-band parcels" };
const GZ_MOT = { source: "Gazzaniga, Ivry & Mangun", work: "Cognitive Neuroscience 4th ed. (held full text), chs. 7–8 (motor control)" };
const KAN_MOT = { source: "Kandel, Koester, Mack & Siegelbaum", work: "Principles of Neural Science 6th ed. (motor chapters)" };
const GZ_VIS = { source: "Gazzaniga, Ivry & Mangun", work: "Cognitive Neuroscience 4th ed. (held full text), the vision chapters" };
const KAN_AUD = { source: "Kandel, Koester, Mack & Siegelbaum", work: "Principles of Neural Science 6th ed. (auditory chapters)" };
const KAN_SOM = { source: "Kandel, Koester, Mack & Siegelbaum", work: "Principles of Neural Science 6th ed. (the somatosensory chapters)" };
const GK = { source: "Goodglass & Kaplan", work: "Neuropsychology / The Assessment of Aphasia and Related Disorders (held)" };

const F: Fam[] = [
  // ═══ LANGUAGE ═══
  { i: "verb-generation", t: "ifgtr-l", role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery", fx: "Producing verbs to noun cues — the canonical frontal-language activation, replicated across imaging generations.", src: GZ_LANG },
  { i: "verb-generation", t: "ifgtr-l", role: "assessor", tier: "primary", cred: "highly-credible", via: "fMRI", fx: "Frontal language activation reads directly under imaging — the classic presurgical language-mapping contrast.", src: GZ_LANG },
  { i: "verb-generation", t: "ba22-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "Posterior temporal engagement during lexical retrieval — Wernicke's territory co-activates with frontal production.", src: GZ_LANG },
  { i: "verb-generation", t: "ang-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "The semantic arm of the language lattice co-activates during meaning retrieval.", src: GZ_LANG },
  { i: "semantic-decision", t: "ifgtr-l", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery", fx: "Deciding meaning (abstract/concrete) engages inferior frontal semantic control.", src: GZ_LANG },
  { i: "semantic-decision", t: "ang-l", role: "assessor", tier: "primary", cred: "standard-scientific", via: "fMRI", fx: "The angular gyrus of the semantic arm reads under semantic decision.", src: GZ_LANG },
  { i: "semantic-decision", t: "pte-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "Planum temporale co-activates in auditory-semantic access.", src: GZ_LANG },
  { i: "picture-naming", t: "ifgop-l", role: "stimulator", tier: "primary", cred: "standard-scientific", via: "delivery", fx: "Confrontation naming drives Broca's opercular region through articulatory planning.", src: GK },
  { i: "picture-naming", t: "stg-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "Superior temporal word-form engagement during naming.", src: GZ_LANG },
  { i: "picture-naming", t: "ttg-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "Heschl-plane neighbors co-activate in auditory-phonological output monitoring.", src: GK },
  { i: "lexical-decision", t: "ba22-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "Posterior temporal lexical access reads under word/nonword decision.", src: GZ_LANG },
  { i: "lexical-decision", t: "ifgtr-l", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery", fx: "Frontal decision load in lexical judgment.", src: GZ_LANG },
  { i: "phonemic-fluency", t: "ifgtr-l", role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery", fx: "Phonemic fluency is the classic frontal engagement — lesion and imaging literatures converge.", src: GK },
  { i: "phonemic-fluency", t: "ang-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "Search through phonological-semantic space co-activates the angular semantic arm.", src: GK },
  { i: "sentence-comprehension", t: "ba22-l", role: "stimulator", tier: "primary", cred: "standard-scientific", via: "delivery", fx: "Comprehending sentences drives Wernicke's territory — the comprehension pole of the lattice.", src: GZ_LANG },
  { i: "sentence-comprehension", t: "pte-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "Planum temporale reads during syntactic-semantic integration.", src: GZ_LANG },
  { i: "sentence-comprehension", t: "ifgtr-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "Frontal engagement tracks sentence-level working memory and reanalysis.", src: GZ_LANG },
  { i: "rhyming-judgment", t: "ifgop-l", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery", fx: "Phonological judgment engages the opercular phonological-output region.", src: GK },
  { i: "rhyming-judgment", t: "ttg-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "Phonological code access reads at the auditory-language cortex.", src: GZ_LANG },
  { i: "word-listening", t: "ttg-l", role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery", fx: "Passive speech perception drives the transverse temporal plane — the auditory-language cortex of record.", src: KAN_AUD },
  { i: "word-listening", t: "stg-l", role: "assessor", tier: "primary", cred: "highly-credible", via: "fMRI", fx: "Superior temporal cortex reads speech-sound structure directly.", src: KAN_AUD },
  { i: "word-listening", t: "ba22-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "Posterior temporal word-form processing under passive listening.", src: GZ_LANG },
  { i: "repetition-priming", t: "ifgtr-l", role: "inhibitor", tier: "secondary", cred: "standard-scientific", via: "delivery", fx: "Repetition suppression: repeated words elicit REDUCED frontal-language response — the canonical priming physiology.", src: GZ_LANG },
  { i: "repetition-priming", t: "ba22-l", role: "inhibitor", tier: "secondary", cred: "standard-scientific", via: "delivery", fx: "Repetition suppression of posterior-temporal word-form response.", src: GZ_LANG },
  // ═══ MOTOR ═══
  { i: "simple-rt", t: "sma-m", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery", fx: "Releasing a prepared movement engages the supplementary motor complex.", src: GZ_MOT },
  { i: "simple-rt", t: "prg-l", role: "assessor", tier: "primary", cred: "highly-credible", via: "fMRI", fx: "Contralateral primary motor cortex reads directly under imaging during finger response.", src: KAN_MOT },
  { i: "simple-rt", t: "pcl-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "Medial sensorimotor cortex co-activates with the response hand.", src: KAN_MOT },
  { i: "choice-rt", t: "prg-l", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery", fx: "Selecting among alternatives adds premotor recruitment beyond simple response.", src: GZ_MOT },
  { i: "choice-rt", t: "ba6-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "Lateral premotor cortex reads action selection under imaging.", src: GZ_MOT },
  { i: "choice-rt", t: "sma-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "The SMA complex reads response-selection load.", src: GZ_MOT },
  { i: "finger-sequence-learning", t: "sma-m", role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery", fx: "Sequence learning is the SMA's defining engagement — the canonical motor-learning finding.", src: GZ_MOT },
  { i: "finger-sequence-learning", t: "prg-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "Primary motor engagement grows with sequence practice.", src: KAN_MOT },
  { i: "finger-sequence-learning", t: "ba6-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "Premotor engagement tracks sequence-specific learning.", src: GZ_MOT },
  { i: "motor-imagery", t: "sma-m", role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery", fx: "Imagined movement engages the SMA without peripheral output — the imagery literature's most replicated site.", src: GZ_MOT },
  { i: "grip-force-tracking", t: "ba6-l", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery", fx: "Visuomotor force control recruits lateral premotor circuits.", src: GZ_MOT },
  { i: "grip-force-tracking", t: "prg-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "M1 reads graded force output under imaging.", src: KAN_MOT },
  { i: "bimanual-coordination", t: "sma-m", role: "stimulator", tier: "primary", cred: "standard-scientific", via: "delivery", fx: "Coordinating both hands is the SMA's signature demand — medial motor recruitment.", src: GZ_MOT },
  { i: "bimanual-coordination", t: "pcl-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "Medial sensorimotor cortex reads bimanual control.", src: KAN_MOT },
  // ═══ VISUAL ═══
  { i: "checkerboard-reversal", t: "ba17-m", role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery", fx: "The reversing checkerboard is THE canonical V1 stimulus — the field's calibration activation.", src: GZ_VIS },
  { i: "checkerboard-reversal", t: "ba18-m", role: "assessor", tier: "primary", cred: "highly-credible", via: "fMRI", fx: "Early extrastriate cortex reads retinotopic stimulation directly.", src: GZ_VIS },
  { i: "checkerboard-reversal", t: "cun-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "Superior retinotopic cortex (cuneus) engages with full-field stimulation.", src: GZ_VIS },
  { i: "contrast-detection", t: "ba17-m", role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery", fx: "Contrast-varying gratings drive V1 in the field's foundational response function.", src: GZ_VIS },
  { i: "contrast-detection", t: "lgg-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "Lingual (ventral retinotopic) cortex reads the lower-field stimulation.", src: GZ_VIS },
  { i: "motion-discrimination", t: "iog-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "Lateral occipito-temporal motion-complex territory reads random-dot motion.", src: GZ_VIS },
  { i: "motion-discrimination", t: "mog-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "Middle occipital engagement in motion integration.", src: GZ_VIS },
  { i: "motion-discrimination", t: "ba17-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "V1 feeds the motion stream — early activation under RDK stimulation.", src: GZ_VIS },
  { i: "visual-search", t: "sog-l", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery", fx: "Conjunction search drives superior parietal orienting of attention.", src: GZ_VIS },
  { i: "visual-search", t: "mog-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "Occipital engagement tracks search displays.", src: GZ_VIS },
  { i: "mental-rotation", t: "sog-l", role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery", fx: "Shepard–Metzler rotation is the canonical superior-parietal engagement — response time grows with angle.", src: GZ_VIS },
  { i: "mental-rotation", t: "mog-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "Occipital engagement tracks rotated imagery.", src: GZ_VIS },
  { i: "face-identity", t: "fug-l", role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery", fx: "The fusiform face area — Kanwisher's canonical FFA paradigm: faces drive fusiform more than any matched category.", src: { source: "Kanwisher, McDermott & Chun", work: "The fusiform face area: a module in human extrastriate cortex", locator: "J. Neurosci. 17, 4302–4311 (1997)" } },
  { i: "face-identity", t: "iog-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "Occipital face-patch territory co-activates with the fusiform response.", src: GZ_VIS },
  { i: "grating-adaptation", t: "ba17-m", role: "inhibitor", tier: "secondary", cred: "standard-scientific", via: "delivery", fx: "fMRI adaptation: prolonged grating exposure REDUCES V1 response — the canonical suppressive psychophysics.", src: GZ_VIS },
  { i: "grating-adaptation", t: "ba18-m", role: "inhibitor", tier: "secondary", cred: "standard-scientific", via: "delivery", fx: "Adaptation suppresses early extrastriate response to the adapted orientation.", src: GZ_VIS },
  // ═══ AUDITORY ═══
  { i: "pitch-discrimination", t: "ttg-l", role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery", fx: "Pitch processing drives Heschl's gyri and the transverse plane — the auditory cortex of record.", src: KAN_AUD },
  { i: "pitch-discrimination", t: "ba41-l", role: "assessor", tier: "primary", cred: "highly-credible", via: "fMRI", fx: "Primary auditory cortex (BA41) reads tonal stimulation directly.", src: KAN_AUD },
  { i: "pitch-discrimination", t: "stg-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "Superior temporal pitch-complex engagement beyond primary fields.", src: KAN_AUD },
  { i: "stream-segregation", t: "stg-l", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery", fx: "Auditory scene analysis engages superior temporal streams.", src: KAN_AUD },
  { i: "stream-segregation", t: "ttg-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "Primary-plane engagement in stream formation.", src: KAN_AUD },
  { i: "phoneme-discrimination", t: "stg-l", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery", fx: "Phonetic categories engage superior temporal speech cortex.", src: KAN_AUD },
  { i: "phoneme-discrimination", t: "ttg-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "Primary-plane reads under phonetic contrast.", src: KAN_AUD },
  { i: "melody-deviant", t: "ttg-l", role: "stimulator", tier: "primary", cred: "standard-scientific", via: "delivery", fx: "The mismatch negativity generator: deviant tones drive superior temporal response automatically.", src: { source: "Näätänen et al.", work: "The mismatch negativity (MMN)", locator: "pre-attentive deviance detection, canonical literature" } },
  { i: "melody-deviant", t: "ba41-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "Primary fields engage in automatic deviance detection.", src: KAN_AUD },
  { i: "sound-localization", t: "ttg-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "Spatial-stream processing reads at the transverse plane.", src: KAN_AUD },
  { i: "forward-masking", t: "ttg-l", role: "inhibitor", tier: "secondary", cred: "standard-scientific", via: "delivery", fx: "Forward masking SUPPRESSES auditory-cortex response to the masked tone — the canonical auditory suppressive phenomenon.", src: KAN_AUD },
  { i: "forward-masking", t: "ba41-l", role: "inhibitor", tier: "secondary", cred: "standard-scientific", via: "delivery", fx: "Masker-induced suppression of primary-field response.", src: KAN_AUD },
  // ═══ SOMATOSENSORY ═══
  { i: "tactile-detection", t: "pog-l", role: "stimulator", tier: "primary", cred: "highly-credible", via: "delivery", fx: "Cutaneous vibration drives contralateral S1 — the textbook somatosensory activation.", src: KAN_SOM },
  { i: "tactile-detection", t: "pcl-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "Medial S1 representation reads leg-region stimulation.", src: KAN_SOM },
  { i: "two-point-discrimination", t: "pog-l", role: "stimulator", tier: "primary", cred: "standard-scientific", via: "delivery", fx: "Acuity judgment engages S1's fingertip representation.", src: KAN_SOM },
  { i: "two-point-discrimination", t: "ba1-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "Right-hemisphere S1 (BA1) reads the measured hand's representation.", src: KAN_SOM },
  { i: "texture-roughness", t: "ba1-r", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery", fx: "Roughness exploration engages area-1 texture channels.", src: KAN_SOM },
  { i: "texture-roughness", t: "pog-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "S1 postcentral engagement during haptic exploration.", src: KAN_SOM },
  { i: "joint-position-match", t: "pcl-m", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery", fx: "Proprioceptive matching engages medial S1 and its parietal loop.", src: KAN_SOM },
  { i: "joint-position-match", t: "pog-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI", fx: "Postcentral reads under proprioceptive judgment.", src: KAN_SOM },
  { i: "tactile-adaptation", t: "pog-l", role: "inhibitor", tier: "secondary", cred: "standard-scientific", via: "delivery", fx: "Sustained vibration REDUCES S1 response — the canonical somatosensory adaptation.", src: KAN_SOM },
  { i: "tactile-adaptation", t: "ba1-r", role: "inhibitor", tier: "secondary", cred: "standard-scientific", via: "delivery", fx: "Adaptation suppresses the right-hemisphere S1 representation.", src: KAN_SOM },
];

/** The family matrix: the literature-graded paradigm layer, each record
    naming its held citation or the canonical paper of record. */
export const familyCorrelates: readonly NeuralCorrelate[] = F.map((s) => {
  return {
    instrument: s.i,
    target: s.t,
    role: s.role,
    tier: s.tier,
    credibility: s.cred,
    via: s.via,
    observedEffect: s.fx,
    citations: [{ source: s.src.source, work: s.src.work, locator: s.src.locator ?? "held full text" }],
  };
});

/** G5 completion records — network-membership-derived, never fabricated
    primaries. The 5×3 expansion's two laws join here; the family layer's
    records join the covered-set so no pair-key is ever duplicated. */
export const completionCorrelates: readonly NeuralCorrelate[] = completionRecords();

// ── G8 · BATCH 1: RIGHT-HEMISPHERE COMPLETION (2026-10-22) ──
// The ontology's canonical-representative habit ("coarse Mai-mapping") had
// left the right hemisphere out of the systems and networks of record; the
// bilateral structures are restored at the cites in
// gen-mindlink-systems-networks.ts, whose membership laws re-emit their rows
// mechanically. The DIRECT rows below are the only hand-authored part of the
// batch. LAW OF THE BATCH: completion never rises above the CEO's grades —
// every row here is Secondary / standard-scientific, never a primary, never
// highly-credible; the right-homolog caveat rides each effect, and the
// evidence named is the region's OWN downloaded decoded profile.
type G8 = { i: string; t: string; role: EfficacyRole; tier: RoleTier;
            cred: CredibilityTier; via: CorrelateVia; fx: string };
const g8: G8[] = [
  { i: "facial-emotion", t: "amg-r", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Right amygdala extraction of facial affect — right-homolog completion of the seed's left row, one grade down. Profile evidence: faces 0.019, facial 0.009, fearful 0.007. The literature's right-lateralized rapid-subcortical-route findings stay below the primary bar." },
  { i: "emotional-stroop", t: "amg-r", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Emotional distractors engage the right amygdala alongside the left — right-homolog completion, one grade down. Profile evidence: emotional 0.025, negative 0.008, affective 0.007." },
  { i: "igt", t: "amg-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Amygdalar valuation contribution to deck preference reads under imaging on the right as on the left — right-homolog completion of the seed's assessor row." },
  { i: "reward-punishment", t: "amg-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Punishment-salience tagging reads at the right amygdala — right-homolog completion of the seed's assessor row. Profile evidence: reward 0.009, negative 0.008, pain 0.007." },
];

export const g8Correlates: readonly NeuralCorrelate[] = g8.map((s) => ({
  instrument: s.i,
  target: s.t,
  role: s.role,
  tier: s.tier,
  credibility: s.cred,
  via: s.via,
  observedEffect: s.fx,
  citations: [{ source: "G8 batch 1 — the right amygdala's downloaded Neurosynth decoded profile (v7) + the right-homolog completion law", work: "region master AmygdalaRight — decoded terms of record", locator: "profile associations as cited in each effect" }],
}));

// ── G8 · BATCH 2: THE GRADING FLEET (2026-10-23) ──
// 47 uncovered regions graded in parallel by the fleet — 47 graders + repairers,
// 158M tokens, every row passed scripts/validate_campaign_rows.py (instrument of
// record, tier/credibility fixed, pair-key unused, DOI on disk or profile term
// grounded) and Vidya's review gate read a 12-row semantic sample against the
// actual held papers — all supported, coordinates and honesty qualifiers intact.
// Machine-emitted from corpus/campaign/admitted-g8b2.json by
// scripts/emit_g8_batch2.py; the fleet law holds: secondary/standard-scientific
// only — primaries and highly-credible remain the CEO's pen.
type G8B2 = { i: string; t: string; role: EfficacyRole; tier: RoleTier;
              cred: CredibilityTier; via: CorrelateVia; fx: string;
              src: { source: string; work: string; locator: string } };
const g8b2: G8B2[] = [
  { i: "pain-induction", t: "3v-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Affective pain provocation (painful-lifting visualization) in chronic low-back-pain patients drove insula and thalamus activation vs controls; the parcel's top decoded profile term is 'pain' (0.014).", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0026681", locator: "on disk at regions/ThirdVentricleMid/papers" } },
  { i: "reward-prediction", t: "3v-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "During juice-reward prediction, fMRI signals tracked reward prediction error scaled by reward-cue discriminability; 'reward' (0.009) and 'anticipation' (0.006) are decoded profile terms of this parcel.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0028337", locator: "on disk at regions/ThirdVentricleMid/papers" } },
  { i: "reward-punishment", t: "3v-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Unexpectedly omitted or delayed registering feedback produced a graded dorsal-striatum/substantia-nigra response vs immediate feedback, engaging reward and non-reward (omission) processing; 'feedback' (0.005) and 'reward' (0.009) are decoded profile terms.", src: { source: "held full text — the region's own papers folder", work: "10.3389/fnhum.2012.00243", locator: "on disk at regions/ThirdVentricleMid/papers" } },
  { i: "igt", t: "3v-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "In a cautious-vs-risky cents gambling task with rising loss odds, decision trials and win/loss outcomes engaged OFC, ACC, basal ganglia, insula and amygdala in controls; 'monetary' (0.003) is a decoded profile term.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0012835", locator: "on disk at regions/ThirdVentricleMid/papers" } },
  { i: "simple-rt", t: "3v-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "An intrinsic-alertness paradigm controlling sensorimotor load activated thalamus, brainstem, anterior cingulate and insula \u2014 the arousal network; 'arousal' (0.003) and 'thalamus' (0.013) are decoded profile terms.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0025453", locator: "on disk at regions/ThirdVentricleMid/papers" } },
  { i: "emotional-stroop", t: "3v-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "A pain-word emotional Stroop in chronic musculoskeletal pain patients raised ACC/insula/somatosensory BOLD to pain-related words vs controls despite equal response times; 'pain' (0.014) is the parcel's top decoded term.", src: { source: "held full text — the region's own papers folder", work: "10.1186/s40359-016-0109-4", locator: "on disk at regions/ThirdVentricleMid/papers" } },
  { i: "pain-induction", t: "4v-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Human fMRI of delayed-onset muscle soreness: painful stimulation activated S1/M1, cingulate, insula and thalamus, and movement of the affected limb additionally engaged the anterior cerebellum \u2014 the pain-by-movement pattern behind this region's top decode pairing cerebellar (rank 1) with pain (rank 2).", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0047230", locator: "on disk at regions/FourthVentricleMid/papers" } },
  { i: "nback", t: "4v-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Decoded profile carries the working-memory vocabulary the n-back probe indexes \u2014 memory (rank 11, association 0.0047) with maintenance, manipulation and rehearsal terms \u2014 inside a cerebellar/brainstem-territory decode.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master FourthVentricleMid — decoded terms of record", locator: "term \"memory\" in the association-ranked profile" } },
  { i: "simple-rt", t: "4v-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "behavioral",
    fx: "Profile carries stress-and-autonomic-arousal vocabulary \u2014 stress (rank 7, association 0.0068) with autonomic (rank 79), heart rate (rank 83) and speed (rank 74) \u2014 the arousal/response-speed readout a simple reaction-time probe captures behaviorally.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master FourthVentricleMid — decoded terms of record", locator: "term \"stress\" in the association-ranked profile" } },
  { i: "oddball", t: "4v-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Profile carries the temporal-deviance vocabulary an oddball probe indexes \u2014 timing (rank 16, association 0.004) with events (rank 31), duration (rank 48) and unexpected (rank 80) \u2014 deviance detection grounded in this decode's timing signal.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master FourthVentricleMid — decoded terms of record", locator: "term \"timing\" in the association-ranked profile" } },
  { i: "reward-prediction", t: "4v-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Profile carries the reinforcement-learning vocabulary reward prediction errors drive \u2014 learning (rank 5, association 0.0072) with conditioning (rank 50) and anticipation (rank 52) \u2014 the ground this region's decode offers the reward-anticipation/prediction-error probe.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master FourthVentricleMid — decoded terms of record", locator: "term \"learning\" in the association-ranked profile" } },
  { i: "pain-induction", t: "aq-m", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Experimental pain evokes activity in the periaqueductal gray surrounding this aqueduct: the folder's PAG fcMRI study measured PAG responses evoked by experimental pain and their reduction under electroacupuncture. The decoded profile leads with pain (0.014) and carries periaqueductal (0.005), aversive and intensity terms.", src: { source: "held full text — the region's own papers folder", work: "10.1186/1744-8069-6-80", locator: "on disk at regions/CerebralAqueductMid/papers" } },
  { i: "reward-prediction", t: "aq-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "The folder holds an event-related fMRI monetary incentive delay study of reward anticipation to gain and loss cues. The decoded profile carries reward (0.011), anticipation (0.005), cues, expectancy and prediction terms - anticipation-phase reward processing recurs in studies decoding this midbrain region.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0045938", locator: "on disk at regions/CerebralAqueductMid/papers" } },
  { i: "facial-emotion", t: "aq-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "A systematic review of 25 facial-emotion fMRI studies in the folder reports amygdala and insula responsiveness to negative and positive faces. The decoded profile carries emotional (0.008), emotion (0.006) and amygdala (0.005) - emotional face processing sits in this region's decoded neighborhood.", src: { source: "held full text — the region's own papers folder", work: "10.1186/2045-5380-1-10", locator: "on disk at regions/CerebralAqueductMid/papers" } },
  { i: "igt", t: "aq-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "The folder holds a risky-decision fMRI study (cautious vs risky choices with wins and losses; OFC, amygdala, insula and basal ganglia engaged). The profile carries decision (0.0014), risky (0.0011) and feedback (0.0024) alongside strong reward and aversive terms - affective decision-making under risk co-activates this region.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0012835", locator: "on disk at regions/CerebralAqueductMid/papers" } },
  { i: "cyberball", t: "aq-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "The folder holds a social-exclusion fMRI study using a ball-passing ostracism paradigm (medial prefrontal response modulated by exclusion, blunted in schizophrenia). The decoded profile carries social (0.003); no exclusion-specific term ranks high, so this rests on lexical and on-disk evidence only.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0042608", locator: "on disk at regions/CerebralAqueductMid/papers" } },
  { i: "reward-punishment", t: "aq-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "The decoded profile pairs reward (0.011) with aversive (0.004), unpleasant (0.003), negative (0.003) and pleasant (0.003) terms - a two-sided valence signature rather than one pole. Reward-versus-aversive processing is characteristic of midbrain salience circuitry where this region co-activates.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master CerebralAqueductMid — decoded terms of record", locator: "term \"aversive\" in the association-ranked profile" } },
  { i: "gonogo", t: "aq-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "The folder holds a go/no-go fMRI study - a novel go/no-go task built to independently manipulate goal maintenance, performance monitoring and response inhibition (PLoS ONE 2012); activations were distinct to each process, and response inhibition interacted with goal maintenance in dorsal anterior cingulate cortex. The decode carries response (0.006); no go/no-go-specific term ranks above threshold.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0040334", locator: "on disk at regions/CerebralAqueductMid/papers" } },
  { i: "oddball", t: "aq-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "The folder holds a visual-oddball fMRI study - 41 participants performed a choice-reaction oddball task (64 infrequent targets among 256 frequent checkerboards) under nicotine and placebo in a crossover design, BOLD and reaction time recorded throughout. The decode's deviance vocabulary stays below threshold; this row rests on the on-disk paper.", src: { source: "held full text — the region's own papers folder", work: "10.1007/s00213-010-2145-8", locator: "on disk at regions/CerebralAqueductMid/papers" } },
  { i: "stopsignal", t: "cc-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Stop-signal fMRI in adolescents with and without ADHD showed right-IFG reactive stopping and opposite prospective-inhibition dynamics in ADHD; the region's profile co-holds stop, response inhibition, inhibitory control and adhd terms, tying its co-activation space to response cancellation.", src: { source: "held full text — the region's own papers folder", work: "10.1002/brb3.244", locator: "on disk at regions/CorpusCallosumMid/papers" } },
  { i: "reward-prediction", t: "cc-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Reward is the region's top decoded term (0.008) with anticipation third; on disk, youth at high familial risk for depression showed reduced ventral striatal reactivity during reward anticipation on a fMRI reward task \u2014 the anticipation signal this profile co-holds.", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.dcn.2013.11.005", locator: "on disk at regions/CorpusCallosumMid/papers" } },
  { i: "igt", t: "cc-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "In a risky-decision game (cautious 1-cent vs risky 5-cent gain / 10-cent loss), antisocial-substance-disorder boys hypoactivated orbitofrontal and anterior cingulate cortex and basal ganglia during decisions; the profile co-holds decision making, risky and losses terms.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0012835", locator: "on disk at regions/CorpusCallosumMid/papers" } },
  { i: "pain-induction", t: "cc-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "fMRI of noxious heat pain showed activation of supraspinal pain areas that electroacupuncture preferentially deactivated; the region's profile co-holds pain and nociceptive terms beside cingulate/thalamic co-activations, indexing affective-nociceptive processing.", src: { source: "held full text — the region's own papers folder", work: "10.1186/1744-8069-7-45", locator: "on disk at regions/CorpusCallosumMid/papers" } },
  { i: "mental-rotation", t: "ce-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Mental rotation of the hand and motor imagery both drive bilateral premotor/SMA BOLD around the central-sulcus motor bank; the region's own decoded profile holds imagery (0.0059) and motor imagery (0.0032) associations.", src: { source: "held full text — the region's own papers folder", work: "10.1007/s11682-017-9821-9", locator: "on disk at regions/CentralSulcusLeft/papers" } },
  { i: "nback", t: "ce-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "ALE meta-analysis of M1 activation in higher cognition finds left Area 4a engaged by working-memory contrasts after contrasts were selected to eliminate button-press effects; ce-l holds motor cortex (0.0057) and m1 (0.0038) terms.", src: { source: "held full text — the region's own papers folder", work: "10.3389/fnhum.2016.00298", locator: "on disk at regions/CentralSulcusLeft/papers" } },
  { i: "emotional-stroop", t: "ce-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "In a modified Stroop with pain-related vs positive/neutral words, chronic musculoskeletal pain patients showed increased BOLD in primary and secondary somatosensory cortex - the postcentral bank ce-l borders; profile holds somatosensory (0.0057).", src: { source: "held full text — the region's own papers folder", work: "10.1186/s40359-016-0109-4", locator: "on disk at regions/CentralSulcusLeft/papers" } },
  { i: "pain-induction", t: "ce-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Nociceptive and somatosensory processing engages primary/secondary somatosensory cortex on the region's postcentral bank; the region's decoded profile holds somatosensory (0.0057) and a small pain association (0.0010).", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master CentralSulcusLeft — decoded terms of record", locator: "term \"somatosensory\" in the association-ranked profile" } },
  { i: "simple-rt", t: "ce-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "behavioral",
    fx: "Response speed indexes the hand-knob motor area within ce-l that executes every speeded response; motor is the region's strongest decoded term (0.0255), with execution (0.0028) also held.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master CentralSulcusLeft — decoded terms of record", locator: "term \"motor\" in the association-ranked profile" } },
  { i: "choice-rt", t: "ce-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "behavioral",
    fx: "Preparing and executing a choice response recruits the sensorimotor bank around the central sulcus; the region holds sensorimotor (0.0064) and execution (0.0028) decoded associations, with postcentral gyrus co-activating 578 times.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master CentralSulcusLeft — decoded terms of record", locator: "term \"sensorimotor\" in the association-ranked profile" } },
  { i: "pain-induction", t: "cis-l", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Noxious heat and laser stimuli delivered in fMRI studies engage this insular region: noxious laser pain drove left and right anterior insula activity that rose further under negative emotional pictures, and heat-pain needling paradigms list the insular cortex among pain-related supraspinal regions; the profile's top decoded term is pain (association 0.021).", src: { source: "held full text — the region's own papers folder", work: "10.3389/fnhum.2013.00552", locator: "on disk at regions/CircularInsularSulcusLeft/papers" } },
  { i: "reward-punishment", t: "cis-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "During a probabilistic reward/punishment learning task under fMRI, induced inflammation biased behavior toward punishment sensitivity and shifted prediction-error coding within ventral striatum and anterior insula; this region thus carries punishment-vs-reward value signals alongside the striatal terms the profile holds (reward, striatum, putamen).", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.biopsych.2015.07.018", locator: "on disk at regions/CircularInsularSulcusLeft/papers" } },
  { i: "reward-prediction", t: "cis-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "When visual-search targets appeared at context-predicted locations, activation rose in left posterior putamen and adjacent left posterior insula, interpreted as an intrinsic prediction-error-like signal \u2014 direct grounding for reward anticipation/prediction error in this region, matching profile terms reward, putamen, striatum.", src: { source: "held full text — the region's own papers folder", work: "10.2174/1874440001610010126", locator: "on disk at regions/CircularInsularSulcusLeft/papers" } },
  { i: "cyberball", t: "cis-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "A Cyberball social-exclusion fMRI study in social anxiety disorder is held in this region's folder: patients reported stronger exclusion feelings, and re-inclusion-phase left inferior frontal gyrus activity tracked self-reported exclusion; folder membership records exclusion-related peaks for this region.", src: { source: "held full text — the region's own papers folder", work: "10.1038/s41598-017-00310-9", locator: "on disk at regions/CircularInsularSulcusLeft/papers" } },
  { i: "pain-induction", t: "cl-l", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "The region's decoded profile ranks pain second among its terms (0.017, with somatosensory 0.005 and painful follow-ons); delivered noxious stimuli therefore engage a region whose own decoded signature is somatosensory-nociceptive, making pain induction a plausible stimulator for this insula-adjacent grey sheet.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master ClaustrumLeft — decoded terms of record", locator: "term \"pain\" in the association-ranked profile" } },
  { i: "reward-prediction", t: "cl-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "The region's decoded profile carries reward (0.006), striatum, striatal, putamen and learning terms; on-disk fMRI shows reward anticipation and expected reward outcomes modulate frontoinsular and ventral-striatal nodes of this same cued-anticipation circuit.", src: { source: "held full text — the region's own papers folder", work: "10.1002/brb3.80", locator: "on disk at regions/ClaustrumLeft/papers" } },
  { i: "reward-punishment", t: "cl-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "In the same on-disk fMRI study, surprising non-reward outcomes activated frontoinsular cortex bilaterally and deactivated ventral striatum \u2014 reward-versus-punishment processing in the striatal/insular circuit where this region's profile sits (insula 0.009, putamen 0.010).", src: { source: "held full text — the region's own papers folder", work: "10.1002/brb3.80", locator: "on disk at regions/ClaustrumLeft/papers" } },
  { i: "simple-rt", t: "cl-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "behavioral",
    fx: "The region's strongest decoded term is motor (0.019, with movements, execution, hand); simple response time is the behavioral readout of motor response speed, and claustral lesions alter motor abilities per the on-disk lesion review, making RT a candidate behavioral correlate.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master ClaustrumLeft — decoded terms of record", locator: "term \"motor\" in the association-ranked profile" } },
  { i: "pain-induction", t: "cl-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Pain is cl-r's rank-1 decoded term (0.020; also painful, somatosensory, intensity). This folder's pCASL study of ongoing post-surgical pain reports right claustrum at t=4.31, MNI 32,0,8 \u2014 at cl-r's own coordinates (30,-2,6) \u2014 within the insula/thalamus/lentiform/somatosensory pain network.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0017096", locator: "on disk at regions/ClaustrumRight/papers" } },
  { i: "reward-prediction", t: "cl-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Profile holds reward (0.007), feedback (0.007) and putamen (0.012) among top terms, and cl-r's largest co-activation is putamen (1,335 studies). The folder's fMRI conditioning study measured temporal-difference reward signals for predictable vs unexpectedly delayed juice delivery in midbrain and putamen.", src: { source: "held full text — the region's own papers folder", work: "10.1038/npp.2008.214", locator: "on disk at regions/ClaustrumRight/papers" } },
  { i: "reward-punishment", t: "cl-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Reward-vs-punishment outcome processing maps onto the profile's reward (0.007) and feedback (0.007) terms with striatal/putamen terms alongside. The folder's fMRI study scanned participants during monetary gains, losses and non-losses, dissociating outcome valuation in the mOFC reward network.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0025307", locator: "on disk at regions/ClaustrumRight/papers" } },
  { i: "igt", t: "cl-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Affective decision-making under risk with win/loss stakes: the folder's fMRI study of cautious-vs-risky choices found decision trials engaging basal ganglia, insula and cerebellum (its claustrum activation was left-hemisphere), matching cl-r's basal-ganglia (0.007), insula (0.011) and reward terms.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0012835", locator: "on disk at regions/ClaustrumRight/papers" } },
  { i: "oddball", t: "cos-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "fMRI novelty paradigms show greater BOLD to novel vs familiar environments in hippocampus and adjacent parahippocampal gyrus, and object novelty in posterior parahippocampal/fusiform territory containing the collateral sulcus; region profile holds 'novel' (0.0029).", src: { source: "held full text — the region's own papers folder", work: "10.1002/hipo.22264", locator: "on disk at regions/CollateralSulcusLeft/papers" } },
  { i: "nback", t: "cos-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "MTL is more active during working-memory maintenance of spatially bound associations; the study concludes the MTL is implicated in WM maintenance \u2014 a secondary territory-level readout for this sulcus, not a core WM role (profile term 'wm' 0.0019).", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0010214", locator: "on disk at regions/CollateralSulcusLeft/papers" } },
  { i: "emotional-stroop", t: "cos-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "In-folder fMRI affective Stroop study (emotional-distracter Stroop variant): left fusiform gyrus (BA 37/19, ventral temporal territory flanking the collateral sulcus) showed a diagnosis-by-condition-by-emotion interaction \u2014 emotion-modulated task activity in this territory supports a secondary assessor readout for the sulcus.", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.nicl.2015.10.005", locator: "on disk at regions/CollateralSulcusLeft/papers" } },
  { i: "stroop", t: "cs-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "During Stroop color-word interference fMRI in hypertension, bilateral calcarine fissure cortex showed patient-vs-control group main effects (left t=6.62, 143 voxels; right t=6.43), framed by the authors as compensatory reorganization - calcarine engages the color-conflict component of Stroop.", src: { source: "held full text — the region's own papers folder", work: "10.1097/HJH.0000000000001293", locator: "on disk at regions/CalcarineSulcusMid/papers" } },
  { i: "stopsignal", t: "cs-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "In an adaptive stop-signal-task fMRI study of adolescents, calcarine gyrus BOLD (BA 17, peak 2, -82, 14, t=5.16, k=850) positively tracked the accumulating number of successful inhibitions (tracked during go trials) - the region's activity indexes the accumulated history of cancelled responses during stop-signal performance.", src: { source: "held full text — the region's own papers folder", work: "10.1162/jocn_a_01206", locator: "on disk at regions/CalcarineSulcusMid/papers" } },
  { i: "pain-induction", t: "cs-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "In chronic musculoskeletal pain patients imagining painful daily-activity photographs (PIT), intracalcarine cortex BOLD increased with anxiety ratings versus controls; the paper notes occipital/calcarine visual cortex is modulated by emotional visual stimuli.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0141133", locator: "on disk at regions/CalcarineSulcusMid/papers" } },
  { i: "igt", t: "dt-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "The folder holds an fMRI study in which 81 adolescents repeatedly chose a cautious response earning 1 cent or a risky one winning 5 or losing 10 cents; clinically problem-burdened youths showed broad neural hypoactivity during deliberation and the study registers 2 activation peaks in this region (master study list). The decoded profile carries risky (0.0047) and choice (0.0034).", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0132322", locator: "on disk at regions/DentateNucleusLeft/papers" } },
  { i: "reward-punishment", t: "dt-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "The folder holds an fMRI task presenting two simultaneous lotteries; encoding of expected value in medial prefrontal and parietal cortex depended on whether choices were over gains or losses, and the study registers 1 peak in this region (master study list). The decoded profile carries risky (0.0047) and choice (0.0034).", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.neuroimage.2013.05.023", locator: "on disk at regions/DentateNucleusLeft/papers" } },
  { i: "nback", t: "dt-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "N-back fMRI in preadolescent children found that a single session of moderate aerobic exercise improved N-back performance and increased bilateral cerebellar activation together with parietal cortex and left hippocampus. The decoded profile carries wm (0.0063, rank 10) and manipulation (0.0039) \u2014 the dentate's working-memory neighborhood.", src: { source: "held full text — the region's own papers folder", work: "10.3389/fpsyg.2016.01804", locator: "on disk at regions/DentateNucleusLeft/papers" } },
  { i: "stroop", t: "dt-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "The folder holds an affective-Stroop fMRI study (congruent and incongruent trials under cognitive load while viewing emotional images): ADHD youth under-recruited dorsomedial frontal cortex as demands rose, and the study registers 1 activation peak in this region (master study list). The decoded profile carries task (0.0051) and divided (0.0019).", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.nicl.2015.10.005", locator: "on disk at regions/DentateNucleusLeft/papers" } },
  { i: "pain-induction", t: "dt-l", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Source-imaged laser-evoked potentials: noxious laser stimuli paired with negative emotional pictures were rated most painful, with cerebellar activation present before and during the first 100 ms of nociceptive processing. The decoded profile carries somatosensory (0.0057), tactile (0.0057) and pain (0.0039).", src: { source: "held full text — the region's own papers folder", work: "10.3389/fnhum.2013.00552", locator: "on disk at regions/DentateNucleusLeft/papers" } },
  { i: "simple-rt", t: "dt-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Dual-task fMRI across 70 days of head-down bed rest (bimanual tapping, single vs dual): the pre-to-post change in dual-task cost of reaction time correlated with the change in dual-task activation cost in cerebellar as well as cerebral regions, and the study registers 2 peaks in this region. The decoded profile carries dual (0.0063, rank 9) and simultaneously (0.0040).", src: { source: "held full text — the region's own papers folder", work: "10.3389/fnsys.2016.00071", locator: "on disk at regions/DentateNucleusLeft/papers" } },
  { i: "oddball", t: "dt-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "behavioral",
    fx: "Profile-only ground, stated as such: this right-dentate decoded profile ranks novel 14th (0.0055) \u2014 the novelty signal oddball tasks isolate by embedding rare deviants in a periodic stream; oddball itself decodes at 0.0027, below the 0.004 bar, and no paper in the region folder runs an oddball or omission task here.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master DentateNucleusRight — decoded terms of record", locator: "term \"novel\" in the association-ranked profile" } },
  { i: "nback", t: "dt-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "2-back fMRI in healthy elderly (with 0-back and alertness tasks): the 2-back main effect included right cerebellum at 24,-59,-36, near this region, and higher white-matter lesion load brought compensatory over-activation (reduced functional reserve). Registers 1 peak here (master study list). Profile carries wm (0.0070, rank 6), white matter (0.0057, rank 12), working memory (0.0055, rank 15).", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0103359", locator: "on disk at regions/DentateNucleusRight/papers" } },
  { i: "reward-prediction", t: "dt-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "fMRI reward task: midbrain activity carried the primary reward-prediction-error correlation; at lowered thresholds right cerebellar clusters also correlated with predicted reward value. Registers 1 peak in this region (master study list). Profile carries conditioning (0.0033, rank 60) and predictions (0.0026, rank 101).", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0028337", locator: "on disk at regions/DentateNucleusRight/papers" } },
  { i: "gonogo", t: "dt-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Developmental fMRI review of response inhibition: age-course studies show a typical inhibition network of inferior fronto-striato-thalamic and cerebellar regions whose activation correlates with faster motor inhibition speed. Profile carries response (0.0024, rank 117).", src: { source: "held full text — the region's own papers folder", work: "10.1007/s00787-012-0291-8", locator: "on disk at regions/DentateNucleusRight/papers" } },
  { i: "simple-rt", t: "dt-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Profile-only ground, stated as such: the decoded association ranks tapping 19th (0.0054) with finger tapping (0.0041), preparation (0.0044), force (0.0042) and arousal (0.0027) \u2014 the alertness-and-motor-responding lane that simple-RT indexes; no paper in the folder measures simple RT directly in this region.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master DentateNucleusRight — decoded terms of record", locator: "term \"tapping\" in the association-ranked profile" } },
  { i: "stopsignal", t: "egp-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "In an fMRI stop-signal task, response-phase activity in left globus pallidus correlated with stop accuracy (r2=0.40, p=0.009) and predicted stopping success (r2=0.65, p=0.00032) alongside left putamen, part of the subcortical networks the authors tie to implementing top-down inhibition.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0130992", locator: "on disk at regions/GlobusPallidusExternalSegmentLeft/papers" } },
  { i: "pain-induction", t: "egp-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "During thermal noxious stimulation under a placebo-analgesia fMRI protocol, late-phase pain activation was reported in left putamen/globus pallidus (-18,-2,2), close to this region's own MNI coordinates, while reappraisal ability drove dlPFC-to-PAG analgesia.", src: { source: "held full text — the region's own papers folder", work: "10.1093/scan/nsx033", locator: "on disk at regions/GlobusPallidusExternalSegmentLeft/papers" } },
  { i: "gonogo", t: "egp-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Acute cannabis and cocaine raised cognitive impulsivity (Matching Familiar Figures Test) and reduced nucleus accumbens connectivity with a left putamen/globus pallidus/thalamus cluster (-21,-6,11) in low-DBH users; subcortical connectivity was negatively associated with impulsivity.", src: { source: "held full text — the region's own papers folder", work: "10.1007/s11682-015-9488-z", locator: "on disk at regions/GlobusPallidusExternalSegmentLeft/papers" } },
  { i: "reward-prediction", t: "egp-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "ALE meta-analysis of reward fMRI lists left lateral globus pallidus (GPe) among reward-anticipation substrates (-12,6,0) and bilateral GPe in reward consummation (16 studies, 160 foci); anticipatory anhedonia maps onto frontal-striatal circuitry.", src: { source: "held full text — the region's own papers folder", work: "10.1007/s11682-015-9457-6", locator: "on disk at regions/GlobusPallidusExternalSegmentLeft/papers" } },
  { i: "reward-punishment", t: "egp-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Transdiagnostic ALE meta-analysis ties consummatory anhedonia in MDD and schizophrenia to decreased ventral basal ganglia activation, with bilateral GPe prominent among reward-consummatory foci; it cites lesion cases showing anhedonia after bilateral globus pallidus damage.", src: { source: "held full text — the region's own papers folder", work: "10.1007/s11682-015-9457-6", locator: "on disk at regions/GlobusPallidusExternalSegmentLeft/papers" } },
  { i: "igt", t: "egp-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Adolescents weighing risky vs cautious monetary choices (win 5 cents/lose 10 cents) showed between-group activation differences before cautious responses involving bilateral globus pallidus (table); patients with substance/conduct problems showed widespread neural hypoactivity.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0132322", locator: "on disk at regions/GlobusPallidusExternalSegmentLeft/papers" } },
  { i: "pain-induction", t: "egp-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Watching a confederate receive noxious shock engaged the pain matrix: the pain localizer lists left pallidum inside its main 56k-voxel cluster (T=8.6), and the empathy-for-pain contrast lists right pallidum at 20,2,6 beside right putamen/insula (T=3.9), near this region's own MNI (20,-6,2).", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.neuroimage.2015.03.034", locator: "on disk at regions/GlobusPallidusExternalSegmentRight/papers" } },
  { i: "reward-prediction", t: "egp-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "In an fMRI reinforcement-learning task, the model letting stimulus discriminability adjust reward prediction fit best, and left putamen/lateral globus pallidus (lateral GP = external segment) showed a significantly higher effect size under that winning model.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0028337", locator: "on disk at regions/GlobusPallidusExternalSegmentRight/papers" } },
  { i: "igt", t: "egp-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "81 adolescents chose between a cautious option (1 cent certain) and a risky one (win 5 / lose 10 cents, odds falling) in fMRI; the activation table lists bilateral globus pallidus among striatal decision structures engaged during deliberation, with broadly reduced activity in substance/conduct-problem youths.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0132322", locator: "on disk at regions/GlobusPallidusExternalSegmentRight/papers" } },
  { i: "reward-punishment", t: "egp-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "In a valenced-picture distraction paradigm, MDD patients showed reduced activation in only the positive task across bilateral thalamus extending to caudate, putamen and pallidum; authors tie these subcortical areas to pleasure processing and reward anticipation/receipt.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0155092", locator: "on disk at regions/GlobusPallidusExternalSegmentRight/papers" } },
  { i: "gonogo", t: "egp-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "The region's own decoded profile holds 'inhibition' (0.005) and 'response' (0.004) among its top terms, and its anatomical record names it the indirect pathway's central relay - a GABAergic gate on prepotent output - making go/no-go response inhibition the battery's natural assay here.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master GlobusPallidusExternalSegmentRight — decoded terms of record", locator: "term \"inhibition\" in the association-ranked profile" } },
  { i: "pain-induction", t: "ep-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Thermal noxious stimuli delivered during fMRI with placebo: dlPFC activation correlated with pain-intensity reduction and reappraisal ability, with stronger dlPFC-periaqueductal-grey connectivity for descending analgesia; 'pain' (0.010) is this parcel's no. 2 decoded term and the adjacent aqueduct (aq-m) co-activates (452).", src: { source: "held full text — the region's own papers folder", work: "10.1093/scan/nsx033", locator: "on disk at regions/PinealGlandMid/papers" } },
  { i: "simple-rt", t: "ep-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "An intrinsic-alertness paradigm controlling sensorimotor load activated brainstem, thalamus, anterior cingulate and insula \u2014 the arousal network; 'arousal' (0.004), 'thalamus' (0.014, top term), 'anterior cingulate' (0.004) and 'insula' (0.006) are decoded terms of this parcel.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0025453", locator: "on disk at regions/PinealGlandMid/papers" } },
  { i: "nback", t: "ep-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "N-back during fMRI in fibromyalgia vs healthy controls: inferior-parietal working-memory activation tracked pain ratings (r=0.309 mild, r=0.331 moderate); 'pain' (0.010) is the parcel's no. 2 decoded term, consistent with chronic pain modulating the memory network.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0037808", locator: "on disk at regions/PinealGlandMid/papers" } },
  { i: "reward-prediction", t: "ep-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "A monetary-incentive-delay task during fMRI (OCD vs controls) decreased nucleus-accumbens\u2013amygdala connectivity during incentive processing; 'reward' (0.005) and 'anticipation' (0.005) are decoded terms of this parcel, matching its incentive-anticipation profile.", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.nicl.2013.06.013", locator: "on disk at regions/PinealGlandMid/papers" } },
  { i: "reward-punishment", t: "ep-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Appetitive and aversive sights and tastes delivered during fMRI were decoded from whole-brain activity patterns (73-92% accuracy), evidencing separable valence networks; 'reward' (0.005) and 'feedback' (0.004) are decoded terms of this parcel.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0165295", locator: "on disk at regions/PinealGlandMid/papers" } },
  { i: "igt", t: "ep-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "A gambling task in fMRI activated ventromedial PFC, anterior cingulate and hippocampus for regret over chosen-vs-discarded outcomes, first-person and observed; 'anterior cingulate' (0.004) and 'feedback' (0.004) are decoded terms of this parcel.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0007402", locator: "on disk at regions/PinealGlandMid/papers" } },
  { i: "taskswitching", t: "fmg-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "fMRI letter/digit task switching in OCD and depression: both patient groups failed to recruit anterior prefrontal cortex during switching while controls did; OCD switching additionally recruited putamen, anterior cingulate and insula.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0059600", locator: "on disk at regions/FrontomarginalGyrusLeft/papers" } },
  { i: "ravens", t: "fmg-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "In nonverbal fluid-reasoning problems of the Raven's-matrices type, analogical demand (remapping rules onto novel features) recruited left rostrolateral prefrontal cortex, while rule complexity modulated a right frontoparietal network.", src: { source: "held full text — the region's own papers folder", work: "10.1093/cercor/bhq085", locator: "on disk at regions/FrontomarginalGyrusLeft/papers" } },
  { i: "nback", t: "fmg-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Verbal working-memory fMRI with a modified Brown-Peterson paradigm (children 8-16): distinct encoding, maintenance and retrieval patterns, with retrieval engaging fronto-parietal executive-control regions under interference.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0179959", locator: "on disk at regions/FrontomarginalGyrusLeft/papers" } },
  { i: "pain-induction", t: "fmg-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Vicarious affective pain: watching a confederate receive a noxious shock during a flanker task, pain-matrix activation (anterior insula strongest) scaled with the participant's responsibility for the observed pain.", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.neuroimage.2015.03.034", locator: "on disk at regions/FrontomarginalGyrusLeft/papers" } },
  { i: "reward-prediction", t: "fmg-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "fMRI BOLD during a monetary gambling task: ventral striatal activation tracked reward magnitude and value, while medial and lateral orbitofrontal activation was best predicted by reward uncertainty \u2014 expectation-phase reward signaling of the kind reward-prediction instruments probe.", src: { source: "held full text — the region's own papers folder", work: "10.1186/1471-2202-10-154", locator: "on disk at regions/FrontomarginalGyrusLeft/papers" } },
  { i: "igt", t: "fmg-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "The region's decoded profile carries 'orbitofrontal cortex' (association 0.0067), with 'orbitofrontal' (0.0081) and 'ofc' (0.0076) nearby \u2014 placing fmg-l amid the orbitofrontal decision-and-reward literature whose lesion-defined substrate the Iowa Gambling Task probes.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master FrontomarginalGyrusLeft — decoded terms of record", locator: "term \"orbitofrontal cortex\" in the association-ranked profile" } },
  { i: "pain-induction", t: "fx-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "CRPS chronic-pain DTI found altered diffusivity in the fornix column and body among the affected tracts; fx-m's own decoded profile is pain-led (pain, nociceptive, painful, placebo), fitting the tract as a secondary structural marker of nociceptive/affective pain state.", src: { source: "held full text — the region's own papers folder", work: "10.1002/brb3.647", locator: "on disk at regions/FornixMid/papers" } },
  { i: "reward-punishment", t: "fx-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "In an fMRI gambling task, unexpected monetary gains and losses engaged a shared fronto-striatal-limbic network with a tabulated activation peak in the fornix, and amygdala connectivity rose after losses; the profile holds losses, feedback, valence, aversive.", src: { source: "held full text — the region's own papers folder", work: "10.3389/neuro.09.019.2008", locator: "on disk at regions/FornixMid/papers" } },
  { i: "facial-emotion", t: "fx-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "behavioral",
    fx: "In frontotemporal dementia, impaired canonical emotion identification - the closest on-disk analogue of the facial-emotion construct - correlated with altered fornix diffusivity; the authors call the fornix a core limbic tract linking affective-autonomic to evaluative cortex.", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.nicl.2015.06.005", locator: "on disk at regions/FornixMid/papers" } },
  { i: "reward-prediction", t: "fx-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Reward anticipation before an effortful cognitive task engaged ACC and striatal BOLD; fx-m's profile carries anticipation, reward anticipation, incentive-delay and monetary terms alongside caudate/striatum vocabulary, placing it in the circuit such anticipation probes.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0091008", locator: "on disk at regions/FornixMid/papers" } },
  { i: "simple-rt", t: "fx-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "behavioral",
    fx: "fx-m's decoded profile carries sleep (rank 5, association 0.0047) as its strongest state-level term above threshold, with arousal itself just below the gate bar (rank 13, 0.0037); simple response-time tasks index fluctuating arousal along this state axis behaviorally - a secondary, profile-level ground.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master FornixMid — decoded terms of record", locator: "term \"sleep\" in the association-ranked profile" } },
  { i: "oddball", t: "hf-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Hippocampal BOLD was greater for novel than familiar environments and objects during virtual navigation, with anterior hippocampus responding to both novelty types \u2014 the region indexes stimulus novelty, the signal oddball tasks measure.", src: { source: "held full text — the region's own papers folder", work: "10.1002/hipo.22264", locator: "on disk at regions/HippocampalFissureLeft/papers" } },
  { i: "nback", t: "hf-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "During an N-back working memory task embedded in acute stress, anterior medial temporal lobe showed WM-related deactivation whose stress effect depended on COMT genotype \u2014 hippocampal engagement tracks working memory under stress context.", src: { source: "held full text — the region's own papers folder", work: "10.3389/fnint.2012.00016", locator: "on disk at regions/HippocampalFissureLeft/papers" } },
  { i: "reward-prediction", t: "hf-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "In a monetary incentive delay task with scene cues, repetition suppression for reward-predicting stimuli showed a reward-anticipation interaction specifically in anterior hippocampus \u2014 the region responds to reward-predicting value.", src: { source: "held full text — the region's own papers folder", work: "10.3389/fnhum.2011.00144", locator: "on disk at regions/HippocampalFissureLeft/papers" } },
  { i: "emotional-stroop", t: "hf-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Uncertain visual threat \u2014 absence of threat information \u2014 increased hippocampal activity alongside amygdala and ventromedial PFC, anticipated in high trait-anxiety participants; engagement indexes processing of affectively loaded content.", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.neulet.2015.11.026", locator: "on disk at regions/HippocampalFissureLeft/papers" } },
  { i: "oddball", t: "ic-r", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Profile-only ground: stimuli (0.0041), responses (0.0059) and modulation (0.0046) decode beside brainstem (0.0122) and midbrain (0.0109) terms \u2014 stimulus-driven response structure in the auditory midbrain that the oddball's rare-deviant stream engages; oddball decodes at 0.0013, and the region's stimulus-specific-adaptation papers sit on disk under oa- filenames the gate does not resolve.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master InferiorColliculusRight — decoded terms of record", locator: "term \"stimuli\" in the association-ranked profile" } },
  { i: "pain-induction", t: "ic-r", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Pain is the region's strongest decoded association (0.026), with amygdala (0.009) and periaqueductal (0.007) terms beside it \u2014 the right inferior colliculus sits within midbrain nociceptive-defensive circuitry that delivered noxious stimuli engage.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master InferiorColliculusRight — decoded terms of record", locator: "term \"pain\" in the association-ranked profile" } },
  { i: "reward-punishment", t: "ic-r", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Profile-only ground: reward (0.006) and dopaminergic (0.004) decode for this region \u2014 reward and punishment outcomes that drive midbrain dopamine would modulate this auditory station; the folder's dopaminergic-input evidence is filed under oa- filenames the gate does not resolve.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master InferiorColliculusRight — decoded terms of record", locator: "term \"reward\" in the association-ranked profile" } },
  { i: "simple-rt", t: "ic-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "behavioral",
    fx: "Profile-only ground: responses (0.0059), threat (0.0067) and fear (0.0051) decode for this region \u2014 a defensive sound-driven midbrain relay whose behavioral output speed the simple reaction-time probe reads; the folder's corticofugal sound-driven-defense evidence is filed under oa- filenames the gate does not resolve.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master InferiorColliculusRight — decoded terms of record", locator: "term \"responses\" in the association-ranked profile" } },
  { i: "cyberball", t: "icg-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "In non-medicated ASD children, social-deficit severity tracked the strength of the DMN midline-core mPFC-PCC connection, and poor DMN segregation was framed as central to social-cognitive impairment; the region's own profile carries social (0.0073), self (0.0128) and dmn (0.0152).", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.nicl.2015.07.018", locator: "on disk at regions/IsthmusOfCingulateGyrusMid/papers" } },
  { i: "igt", t: "icg-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "In risky gain/loss choices, each person's PCC reaction to losses correlated with how much attention they gave to probabilities - stronger posteromedial loss responses marked probability-focused search; profile term posterior cingulate (0.0086) and amygdala among top co-activations (amg-l, 420).", src: { source: "held full text — the region's own papers folder", work: "10.1523/eneuro.0189-16.2016", locator: "on disk at regions/IsthmusOfCingulateGyrusMid/papers" } },
  { i: "pain-induction", t: "icg-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Somatisation severity - affective-somatic distress - scaled with PCC (BA23) activity during implicit sad-face processing in healthy volunteers, placing bodily-emotional pain signalling in this posteromedial zone; profile carries posterior cingulate (0.0086) and medial (0.005).", src: { source: "held full text — the region's own papers folder", work: "10.1038/srep01032", locator: "on disk at regions/IsthmusOfCingulateGyrusMid/papers" } },
  { i: "emotional-stroop", t: "icg-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Emotional autobiographical recall drove stronger PCC activation than resting state, while a serial-subtraction control task suppressed the DMN core - emotional-content processing, not idling, drives this zone; profile carries autobiographical (0.006), retrieval (0.0065), self (0.0128).", src: { source: "held full text — the region's own papers folder", work: "10.1002/hbm.22403", locator: "on disk at regions/IsthmusOfCingulateGyrusMid/papers" } },
  { i: "reward-punishment", t: "ifgor-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "In an fMRI reversal-learning task, lateral orbitofrontal cortex \u2014 ROI'd as inferior orbitalis (BA47, the IFG orbital part), bilateral \u2014 responded most strongly at the point of reversal, when reward and punishment contingencies flipped.", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.neuroimage.2011.10.072", locator: "on disk at regions/InferiorFrontalGyrusOrbitalPartLeft/papers" } },
  { i: "igt", t: "ifgor-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "During fMRI choice between two risky lotteries, the gain>loss contrast peaked in left inferior frontal gyrus pars orbitalis (-36, 32, -14), essentially this region's own coordinates, while parietal cortex tracked which riskier option was chosen.", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.neuroimage.2013.05.023", locator: "on disk at regions/InferiorFrontalGyrusOrbitalPartLeft/papers" } },
  { i: "reward-prediction", t: "ifgor-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "In an fMRI study of social vs monetary reward processing, anticipating monetary reward engaged left inferior frontal gyrus pars orbitalis (-36, 34, -6, BA47), inside this region's territory.", src: { source: "held full text — the region's own papers folder", work: "10.1186/2040-2392-3-7", locator: "on disk at regions/InferiorFrontalGyrusOrbitalPartLeft/papers" } },
  { i: "facial-emotion", t: "ifgor-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "In fMRI of haptic recognition of basic facial expressions, left lateral orbitofrontal gyrus peaked at (-42, 32, -8) \u2014 this region's own MNI coordinates \u2014 for facial expressions compared with control objects.", src: { source: "held full text — the region's own papers folder", work: "10.3389/fnhum.2013.00007", locator: "on disk at regions/InferiorFrontalGyrusOrbitalPartLeft/papers" } },
  { i: "face-identity", t: "ifgor-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "In masked-priming fMRI, long-lag repetition suppression for familiar faces appeared in left inferior frontal gyrus (-36, 26, -6) alongside mid-fusiform cortex, even when faces were invisible to awareness.", src: { source: "held full text — the region's own papers folder", work: "10.1093/cercor/bhn048", locator: "on disk at regions/InferiorFrontalGyrusOrbitalPartLeft/papers" } },
  { i: "pain-induction", t: "ifgor-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Watching a confederate receive painful stimulation after a flanker task, the observed-pain network included left inferior frontal gyrus pars orbitalis (-46, 18, -14), with pain-matrix responses modulated by felt responsibility.", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.neuroimage.2015.03.034", locator: "on disk at regions/InferiorFrontalGyrusOrbitalPartLeft/papers" } },
  { i: "emotional-stroop", t: "ifgor-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "In longitudinal fMRI of attending versus ignoring emotional pictures, inferior frontal gyrus and anterior cingulate activation increased across conditions from age 14 to 16, implicating IFG in coping with distracting emotional content.", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.dcn.2015.05.001", locator: "on disk at regions/InferiorFrontalGyrusOrbitalPartLeft/papers" } },
  { i: "nback", t: "ifs-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "ALE meta-analysis of working-memory/attention task-fMRI (n-Back and PASAT named in its keywords) reports altered DLPFC/VLPFC engagement in this left inferior frontal neighborhood; the region's own profile ranks memory 0.0135, wm 0.0095 and working memory 0.0068 among top terms.", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.neubiorev.2013.09.005", locator: "on disk at regions/InferiorFrontalSulcusLeft/papers" } },
  { i: "stroop", t: "ifs-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "A Stroop-type color-word conflict fMRI study (incongruent vs neutral trials, dissociating perceptual from response conflict) sits on disk in this region's papers folder, and its decoded profile ranks 'interference' 0.0043, so incongruent-conflict (Stroop) engagement is a task-fMRI readout the region's own held evidence supports.", src: { source: "held full text — the region's own papers folder", work: "10.1002/hbm.21020", locator: "on disk at regions/InferiorFrontalSulcusLeft/papers" } },
  { i: "taskswitching", t: "ifs-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "A set-shifting fMRI study (WCST-style planning and execution of a set shift with prefrontal engagement, L-Dopa manipulation in Parkinson's) sits on disk in this region's papers folder, so task-switching cost paradigms read out control processes the region's own held evidence covers.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0006154", locator: "on disk at regions/InferiorFrontalSulcusLeft/papers" } },
  { i: "flanker", t: "ifs-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "The region's decoded profile carries 'interference' (0.0043) \u2014 the construct flanker paradigms measure as response interference from flanking distractors \u2014 so flanker-type engagement is a secondary fMRI readout on that ground; no flanker-named term exceeds threshold in this profile.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master InferiorFrontalSulcusLeft — decoded terms of record", locator: "term \"interference\" in the association-ranked profile" } },
  { i: "gonogo", t: "ifs-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "A NoGo response-inhibition fMRI study (prepotent-response withholding during functional magnetic resonance imaging, with inferior frontal gyrus activation on successful inhibition) sits on disk in this region's papers folder, so Go/No-Go probing reads out inhibition the region's own held evidence covers.", src: { source: "held full text — the region's own papers folder", work: "10.1038/npp.2012.264", locator: "on disk at regions/InferiorFrontalSulcusLeft/papers" } },
  { i: "ravens", t: "ifs-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "A fluid-reasoning fMRI study (nonverbal matrix problems similar to Raven's Progressive Matrices, dissociable lateral-prefrontal contributions under manipulated reasoning demands) sits on disk in this region's papers folder, so Raven's-style assessment is a secondary readout the region's own held evidence covers.", src: { source: "held full text — the region's own papers folder", work: "10.1093/cercor/bhq085", locator: "on disk at regions/InferiorFrontalSulcusLeft/papers" } },
  { i: "oddball", t: "ins-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Co-engaged through the Salience network of record: the instrument's primary members (ins-l, cg-m) are CEO-graded elsewhere in this matrix, and this parcel's decoded profile carries functional connectivity (0.0055) with meta-analytic co-activation ins-l (772) and cg-m (640) \u2014 right-homolog mirror of ins-l's row; no task-specific oddball paper in this folder.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master InsularCortexRight — decoded terms of record", locator: "term \"functional connectivity\" in the association-ranked profile" } },
  { i: "facial-emotion", t: "ins-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Watching another person's dynamic facial expressions of pain engaged the functionally localized pain-matrix, anterior insula in particular, most strongly under observer responsibility \u2014 insular feeling-state resonance with the expression; right-homolog mirror of ins-l's row.", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.neuroimage.2015.03.034", locator: "on disk at regions/InsularCortexRight/papers" } },
  { i: "reward-punishment", t: "ins-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "During aversive conditioning with monetary loss, right anterior insula (peaks 36,19,3 and 40,-1,-4) responded more on cues predicting the potentially aversive outcome than on safe cues \u2014 insular signal for punishment and risk; right-homolog mirror of ins-l's row.", src: { source: "held full text — the region's own papers folder", work: "10.3389/fnins.2011.00071", locator: "on disk at regions/InsularCortexRight/papers" } },
  { i: "pain-induction", t: "ins-r", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Right posterior insula participates in the pain-intensity map: this parcel's own decode leads with pain (0.030) and carries painful (0.0052), noxious (0.0028), nociceptive (0.0016) and posterior insula (0.0040) \u2014 right-homolog mirror of ins-l's highly-credible row, held at secondary here.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master InsularCortexRight — decoded terms of record", locator: "term \"pain\" in the association-ranked profile" } },
  { i: "pain-induction", t: "ins-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Co-engaged through the Salience network of record (primary members CEO-graded elsewhere in this matrix); the folder's responsibility-for-pain fMRI study measured anterior-insula pain-matrix responses to observed noxious shock \u2014 right-homolog mirror of ins-l's row.", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.neuroimage.2015.03.034", locator: "on disk at regions/InsularCortexRight/papers" } },
  { i: "cyberball", t: "ins-r", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Anterior insular distress signal during exclusion \u2014 right-homolog mirror of ins-l's primary cyberball row, held at secondary here; grounded in this parcel's dominant decoded term pain (0.0299), carrying the same interpretation-debated caveat as ins-l's matrix row \u2014 no social-exclusion paper with insular findings in this folder.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master InsularCortexRight — decoded terms of record", locator: "term \"pain\" in the association-ranked profile" } },
  { i: "cyberball", t: "ins-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Co-engaged through the Salience network of record: the instrument's primary members (ins-l, cg-m) are CEO-graded elsewhere in this matrix, and this parcel's decoded profile carries functional connectivity (0.0055) with top meta-analytic co-activations cl-r (980) and ins-l (772) \u2014 right-homolog mirror of ins-l's row; no task-specific exclusion paper in this folder.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master InsularCortexRight — decoded terms of record", locator: "term \"functional connectivity\" in the association-ranked profile" } },
  { i: "mental-rotation", t: "ipocs-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Mental rotation of the hand vs motor imagery in fMRI: FWE-corrected table shows MRot > MI in left postcentral gyrus BA 3 (x -42, y -19, z 47, Z 3.55), i.e. this region's own zone; decoded profile carries hand 0.010, imagery 0.005, spatial 0.006. Body-part rotation is an honest readout here.", src: { source: "held full text — the region's own papers folder", work: "10.1007/s11682-017-9821-9", locator: "on disk at regions/PostcentralSulcusLeft/papers" } },
  { i: "pain-induction", t: "ipocs-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Electrical tooth-pain fMRI with pain-matrix ROIs: postcentral gyrus (SI) activated bilaterally, left cluster 970 voxels at -38,-36,54 (T 14.74), the somatotopic discriminative node of nociceptive processing; profile: somatosensory 0.006, tactile 0.005. This S1-boundary sulcus tracks acute pain load.", src: { source: "held full text — the region's own papers folder", work: "10.3389/fnhum.2011.00012", locator: "on disk at regions/PostcentralSulcusLeft/papers" } },
  { i: "choice-rt", t: "ipocs-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Race-model fMRI of free selection between actions: cumulative decision-unit activity tracks cingulate-motor and premotor cortex bordering this sensorimotor zone (profile: motor 0.018, action 0.010, premotor 0.008); lateral PFC tracked switching instead. Choice-RT probes the action-selection network this region adjoins; the paper names no postcentral activation itself.", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.neuroimage.2010.02.045", locator: "on disk at regions/PostcentralSulcusLeft/papers" } },
  { i: "taskswitching", t: "ipocs-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Switching between novel and practiced tasks in fMRI: learning shrinks fronto-parietal activation, with inferior frontal junction and posterior parietal cortex showing joint univariate-plus-pattern effects; profile: task 0.010, parietal 0.009. Switch-cost processing rides the parietal zone this sulcus bounds; the paper does not name postcentral cortex directly.", src: { source: "held full text — the region's own papers folder", work: "10.3389/fnhum.2014.00339", locator: "on disk at regions/PostcentralSulcusLeft/papers" } },
  { i: "simple-rt", t: "ipocs-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "behavioral",
    fx: "Decoded profile is sensorimotor-first (motor 0.018, movement 0.008, hand 0.010) at the S1/parietal-association boundary named in the master dossier. Simple-RT speed behaviorally indexes the motor readiness of this hand-dominant zone; motor is the profile's top decoded term.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master PostcentralSulcusLeft — decoded terms of record", locator: "term \"motor\" in the association-ranked profile" } },
  { i: "emotional-stroop", t: "its-l", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Event-related fMRI of passive word viewing found a left inferior temporal cluster (peak -60,-34,-2) among the three most robust all-words>hash-mark-baseline clusters; emotion words engaged it like abstract verbs and animal names (word-category x group p>.9). Emotional-word delivery stimulates this lexical region, not selectively.", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.neuroimage.2014.09.046", locator: "on disk at regions/InferiorTemporalSulcusLeft/papers" } },
  { i: "facial-emotion", t: "its-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "MEG",
    fx: "MEG beamformer source analysis (Bayle et al., PLoS ONE 2009, paper on disk) found the left inferior temporal sulcus (-50,-39,-6; t=4.82) more active for fearful than neutral centrally presented faces at 80-130 ms: its response discriminates fearful from neutral faces, supporting use of its response to assess facial emotion processing.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0008207", locator: "on disk at regions/InferiorTemporalSulcusLeft/papers" } },
  { i: "pain-induction", t: "lf-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "ASL perfusion fMRI in knee osteoarthritis patients: higher self-rated ongoing pain intensity tracked blood flow in left central operculum (-42,0,12) and mid-insula (-40,-2,2), the opercular/insular space of this region's profile whose top terms are pain, insula, somatosensory.", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.nicl.2016.06.022", locator: "on disk at regions/LateralFissureLeft/papers" } },
  { i: "stopsignal", t: "lf-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Tracking stop task (50% failed stops) in ADHD boys under fMRI: healthy controls engaged left/right inferior frontal cortex/anterior insula on failed stops, and single-dose methylphenidate restored IFC/anterior-insula plus left premotor activation in patients - matching frontal, premotor, action and insula profile terms.", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.biopsych.2011.04.018", locator: "on disk at regions/LateralFissureLeft/papers" } },
  { i: "oddball", t: "lf-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Visual oddball fMRI in children with vs without ADHD: novel and target stimuli drove bilateral insula activation alongside medial frontal regions, and salience (novelty) processing differed in ADHD - consistent with this region's insula, frontal and tasks profile terms.", src: { source: "held full text — the region's own papers folder", work: "10.1002/hbm.22755", locator: "on disk at regions/LateralFissureLeft/papers" } },
  { i: "igt", t: "lf-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Young occasional stimulant users on a risky-gains gamble task (safe cash-out vs double-or-nothing; not IGT proper) showed attenuated BOLD across decisions in prefrontal cortex, insula and dorsal striatum, deepening with heavier use - affective decision-making under risk engaging this region's insula/IFG territory.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0127010", locator: "on disk at regions/LateralFissureLeft/papers" } },
  { i: "pain-induction", t: "lv-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Pain is the region's top decoded term (pain 0.009; nociceptive 0.0016; noxious 0.0013); on disk, thermal noxious stimuli plus inert cream induced placebo analgesia, with dlPFC activation tracking pain-rating reduction and periaqueductal-grey coupling for descending nociceptive control.", src: { source: "held full text — the region's own papers folder", work: "10.1093/scan/nsx033", locator: "on disk at regions/LateralVentricleLeft/papers" } },
  { i: "reward-prediction", t: "lv-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Region profile holds reward (0.0077), anticipation (0.0034) and reward anticipation (0.0019); adapted social and monetary incentive-delay tasks probed anticipation and receipt, with anticipation engaging reward circuitry and dorsal-striatum group effects at receipt.", src: { source: "held full text — the region's own papers folder", work: "10.1186/2040-2392-3-7", locator: "on disk at regions/LateralVentricleLeft/papers" } },
  { i: "reward-punishment", t: "lv-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Region profile holds reward (0.0077) as its second-strongest decoded term, so valenced-outcome processing - reward vs punishment - is a construct this ROI's own association evidence supports assessing.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master LateralVentricleLeft — decoded terms of record", locator: "term \"reward\" in the association-ranked profile" } },
  { i: "nback", t: "lv-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Region profile holds working memory (0.0046), wm (0.0055) and stress (0.0036); on disk, a numerical n-back task under moderate acute stress shifted working-memory performance and task-related activity in a COMT-genotype-dependent way.", src: { source: "held full text — the region's own papers folder", work: "10.3389/fnint.2012.00016", locator: "on disk at regions/LateralVentricleLeft/papers" } },
  { i: "stroop", t: "lv-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "behavioral",
    fx: "Region profile holds executive (0.0044) among its above-threshold decoded terms, so incongruent-conflict resolution - resolving color-word interference between word reading and ink naming - is a construct this ROI's own association evidence supports assessing.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master LateralVentricleLeft — decoded terms of record", locator: "term \"executive\" in the association-ranked profile" } },
  { i: "stopsignal", t: "lv-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Region profile holds inhibition (0.0052); on disk, a stop-signal fMRI task showed 22q11.2 deletion carriers and idiopathic ADHD sharing a deficit in response-inhibition-related activation, with neural activity tracking self-reported cognitive impulsivity.", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.nicl.2015.08.006", locator: "on disk at regions/LateralVentricleLeft/papers" } },
  { i: "gonogo", t: "lv-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Region profile holds inhibition (0.0052) among its above-threshold decoded terms, so prepotent-response suppression - withholding a prepared response on no-go cues - is a construct this ROI's own association evidence supports assessing.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master LateralVentricleLeft — decoded terms of record", locator: "term \"inhibition\" in the association-ranked profile" } },
  { i: "pain-induction", t: "md-m", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "pCASL perfusion fMRI of ongoing post-surgical pain shows reproducible rCBF increases in a network the paper names as including midbrain and brainstem; md-m's own profile carries pain (0.0022), nociceptive (0.0019) and intensity (0.0057), placing noxious-pain delivery in this relay's held evidence.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0017096", locator: "on disk at regions/MedullaOblongataMid/papers" } },
  { i: "nback", t: "md-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "N-back training transferred to delayed matching-to-sample with greater cerebellar activation during maintenance; md-m's profile is led by cerebellar (0.026) and carries memory (0.0052), load (0.0031) and maintenance (0.0032), so WM-load probes index this region's cerebellar-linked engagement.", src: { source: "held full text — the region's own papers folder", work: "10.3389/fnsys.2015.00086", locator: "on disk at regions/MedullaOblongataMid/papers" } },
  { i: "igt", t: "md-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "In a cautious-vs-risky choice task with win/loss outcomes, loss processing shifted activity in regions the paper names as brain stem and cerebellum; md-m's profile carries risky (0.0023), grounding IGT-style probes of affective decision-making under risk at this region.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0012835", locator: "on disk at regions/MedullaOblongataMid/papers" } },
  { i: "simple-rt", t: "md-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "behavioral",
    fx: "Breath-hold sympathoexcitation (MSNA bursts 29 to 49 per 100 heartbeats) tracked BOLD in insula, dorsal ACC and fastigial/dentate cerebellar nuclei; md-m's profile carries stress (0.0020), physiological (0.0017) and skin (0.0018), so simple-RT speed indexes an arousal state this region's held autonomic terms tie it to.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0082525", locator: "on disk at regions/MedullaOblongataMid/papers" } },
  { i: "choice-rt", t: "md-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "behavioral",
    fx: "Profile-only ground: md-m's decoded association carries responses (0.0042) and motor (0.0063), so choice-RT response-selection probes read out this region's held evidence rather than an opened paper; kept secondary/standard accordingly.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master MedullaOblongataMid — decoded terms of record", locator: "term \"responses\" in the association-ranked profile" } },
  { i: "emotional-stroop", t: "md-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "PTSD alpha-neurofeedback shifted amygdala connectivity away from periaqueductal gray (brainstem) toward prefrontal regulation, reducing arousal; md-m's profile carries threat (0.0045), so threat-biased attention probes (emotional Stroop) read out this region's threat-linked engagement.", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.nicl.2016.07.006", locator: "on disk at regions/MedullaOblongataMid/papers" } },
  { i: "igt", t: "ob-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "behavioral",
    fx: "Region profile carries decision-risk vocabulary (choices .0057, risk .0057, gambling .0029, losses .004); on-disk IGT study covaries frontal atrophy (frontopolar, anterior cingulate) with poor Iowa Gambling Task performance in dementia.", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.nicl.2013.01.011", locator: "on disk at regions/OlfactoryBulbTractLeft/papers" } },
  { i: "reward-prediction", t: "ob-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Profile term reward (.008) with the region's top term ofc (.022); on-disk fMRI gambling study finds medial/lateral orbitofrontal BOLD best predicted by reward uncertainty during monetary anticipation, alongside ventral-striatal magnitude coding.", src: { source: "held full text — the region's own papers folder", work: "10.1186/1471-2202-10-154", locator: "on disk at regions/OlfactoryBulbTractLeft/papers" } },
  { i: "reward-punishment", t: "ob-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Profile pairs reward (.008) with losses (.004) and threat (.0056); on-disk fMRI monetary-incentive-delay study during marijuana withdrawal dissociates reward-region responses to positive vs negative incentives, with amygdala reactivity under negative incentives.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0061470", locator: "on disk at regions/OlfactoryBulbTractLeft/papers" } },
  { i: "emotional-stroop", t: "ob-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Profile is emotion-loaded (emotional .011, emotional valence .0019, bias .0025); on-disk fMRI shows parametrically revealed negative visual content and its arousal jointly modulate ventromedial prefrontal activity, i.e. content-locked emotional processing.", src: { source: "held full text — the region's own papers folder", work: "10.1007/s00429-017-1576-y", locator: "on disk at regions/OlfactoryBulbTractLeft/papers" } },
  { i: "pain-induction", t: "ob-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Profile carries placebo (.0034), pain (.0034) and disgust (.004); on-disk fMRI 'smell study' shows nocebo suggestion amplifies disgust with enhanced left orbitofrontal activation and piriform/insula connectivity in an olfactory context.", src: { source: "held full text — the region's own papers folder", work: "10.1007/s11682-017-9675-1", locator: "on disk at regions/OlfactoryBulbTractLeft/papers" } },
  { i: "face-identity", t: "ob-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Profile carries person (.0055), faces (.0023), gaze (.0015) and asd (.009); on-disk fMRI of virtual-character faces shows direct-gaze duration drives person-perception/social-network engagement in controls, absent in high-functioning autism.", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.nicl.2013.08.014", locator: "on disk at regions/OlfactoryBulbTractLeft/papers" } },
  { i: "cyberball", t: "ob-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "behavioral",
    fx: "Region's second-ranked decoded term is social (.018) with distress (.0035) and partner (.0035); exclusion paradigms index this broad social-affective processing, though the profile holds no ostracism-specific evidence.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master OlfactoryBulbTractLeft — decoded terms of record", locator: "term \"social\" in the association-ranked profile" } },
  { i: "gonogo", t: "ob-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "behavioral",
    fx: "Profile carries impulsivity (.008, rank 11) and regulation (.005); go/no-go indexes prepotent-response control along this impulsive-control dimension, though no on-disk paper in the folder tests go/no-go directly.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master OlfactoryBulbTractLeft — decoded terms of record", locator: "term \"impulsivity\" in the association-ranked profile" } },
  { i: "simple-rt", t: "ob-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "behavioral",
    fx: "Profile carries arousal (.0047), autonomic (.004) and skin conductance (.0026) terms consistent with state/arousal coding; speeded-RT arousal indexing rests on these terms, with no task-specific on-disk paper.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master OlfactoryBulbTractLeft — decoded terms of record", locator: "term \"arousal\" in the association-ranked profile" } },
  { i: "reward-prediction", t: "och-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "On-disk monetary incentive delay fMRI in pathological gambling: ventromedial caudate activation during anticipation of gain and loss fell below controls, and anterior insula response during loss anticipation tracked South Oaks Gambling Screen severity. The region's own profile lists reward as its top term (0.025).", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0045938", locator: "on disk at regions/OpticChiasmMid/papers" } },
  { i: "reward-punishment", t: "och-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "On-disk reversal-learning fMRI: medial orbitofrontal activity correlated with the positive affect of feedback while lateral OFC carried the implementation of contingency reversal - reward-versus-punishment outcome processing. The profile independently carries punishment (0.005) and ofc (0.008).", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.neuroimage.2011.10.072", locator: "on disk at regions/OpticChiasmMid/papers" } },
  { i: "igt", t: "och-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "On-disk adolescent risk fMRI: 81 youths repeatedly chose a cautious response earning 1 cent or a risky one winning 5 or losing 10 cents; substance- and conduct-problem youths showed extensive neural hypoactivity, with striatum and medial prefrontal cortex engaged before cautious choices. Profile terms: risk 0.008, adolescents 0.007.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0132322", locator: "on disk at regions/OpticChiasmMid/papers" } },
  { i: "facial-emotion", t: "och-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "On-disk pharmacological fMRI: healthy men's amygdala hemodynamic response to masked sad faces rose under both steroid-receptor antagonists while the masked happy-face response fell - implicit facial-emotion processing biased toward negative valence. Profile: amygdala 0.017, emotional 0.011.", src: { source: "held full text — the region's own papers folder", work: "10.1093/ijnp/pyw036", locator: "on disk at regions/OpticChiasmMid/papers" } },
  { i: "emotional-stroop", t: "och-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "On-disk fMRI of emotional complexity: valenced animations conveyed emotion by motion alone, and attending to social rather than spatial aspects amplified the emotion effect in regions coding emotion from facial and bodily cues - attention-to-emotional-content modulation. Profile: emotional 0.011, emotion 0.007.", src: { source: "held full text — the region's own papers folder", work: "10.1093/scan/nsq021", locator: "on disk at regions/OpticChiasmMid/papers" } },
  { i: "pain-induction", t: "och-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Profile-only ground: the region's decoded Neurosynth association ranks pain 11th of 250 terms (0.008), so activation at this location covaries with nociceptive and affective pain study content. No pain paper XML sits in the folder to cite on-disk, so this row rests on the profile term alone.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master OpticChiasmMid — decoded terms of record", locator: "term \"pain\" in the association-ranked profile" } },
  { i: "igt", t: "olfs-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "behavioral",
    fx: "Iowa Gambling Task performance covaried with frontal atrophy (frontopolar, anterior cingulate) in bvFTD; gambling decision-making deficits localize to frontal valuation territory matching this region's value/gambling/decision-making profile terms.", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.nicl.2013.01.011", locator: "on disk at regions/OlfactorySulcusLeft/papers" } },
  { i: "cyberball", t: "olfs-l", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Cyberball exclusion raised orbitofrontal and anterior cingulate activity in healthy adults, and chemosensory anxiety cues abolished it \u2014 directly matching the region's social and olfactory profile terms.", src: { source: "held full text — the region's own papers folder", work: "10.3389/fpsyg.2015.01475", locator: "on disk at regions/OlfactorySulcusLeft/papers" } },
  { i: "pain-induction", t: "olfs-l", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "During placebo analgesia of brief laser pain, anticipation engaged orbitofrontal cortex alongside left DLPFC and aMCC, and pain ratings fell \u2014 grounding the region's placebo and pain profile terms.", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.pain.2009.04.003", locator: "on disk at regions/OlfactorySulcusLeft/papers" } },
  { i: "reward-prediction", t: "olfs-l", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Processing of reliably predictable rewards activated ventromedial prefrontal cortex, whose BOLD tracked successful memory for those items; reward anticipation engaged ventral striatum \u2014 the reward/vmPFC core of this region's profile.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0016695", locator: "on disk at regions/OlfactorySulcusLeft/papers" } },
  { i: "reward-punishment", t: "olfs-l", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Fair-Trade labeling of foods raised willingness-to-pay and reward/salience activity (ventral striatum, cingulate); subjective value correlated with ventromedial prefrontal BOLD \u2014 the value/reward terms of this region's profile.", src: { source: "held full text — the region's own papers folder", work: "10.3389/fnbeh.2015.00247", locator: "on disk at regions/OlfactorySulcusLeft/papers" } },
  { i: "stroop", t: "pcg-m", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Emotional Stroop fMRI (naming words vs. face expressions): incongruent trials yielded longer reaction times and more errors than congruent ones, and the Stroop effect engaged the anterior medial prefrontal cortex including the anterior cingulate; the paper sits in this region's paper set with an activation peak inside pcg-m.", src: { source: "held full text — the region's own papers folder", work: "10.3389/fnhum.2010.00234", locator: "on disk at regions/ParacingulateGyrusMid/papers" } },
  { i: "flanker", t: "pcg-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Multi-source interference fMRI (flanked distractors): posterior medial frontal/paracingulate activity rose on incongruent trials and errors; accuracy effects survived RT covariation, matching profile terms conflict (0.0046), error (0.0046), monitoring (0.0043).", src: { source: "held full text — the region's own papers folder", work: "10.3389/fnhum.2010.00231", locator: "on disk at regions/ParacingulateGyrusMid/papers" } },
  { i: "igt", t: "pcg-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Risky gain/loss choice fMRI: controls showed robust anterior cingulate engagement during decisions with hypoactivation in antisocial-substance-disorder boys; matches profile terms decision (0.0063) and decision making (0.0037).", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0012835", locator: "on disk at regions/ParacingulateGyrusMid/papers" } },
  { i: "reward-prediction", t: "pcg-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Model-based fMRI of probabilistic reversal learning probed reward-prediction-error signals in adaptive decision making (adolescents over-responded to negative RPEs across the RPE network); profile holds feedback (0.0034) and learning (0.0032).", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.neuroimage.2014.09.018", locator: "on disk at regions/ParacingulateGyrusMid/papers" } },
  { i: "pain-induction", t: "pcg-m", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Brief noxious heat (A-delta 'first pain') evoked convergent forebrain nociceptive responses in fMRI, and the study sits in this region's paper set; the decoded profile ranks pain sixth (0.0059).", src: { source: "held full text — the region's own papers folder", work: "10.1186/1744-8069-6-81", locator: "on disk at regions/ParacingulateGyrusMid/papers" } },
  { i: "nback", t: "pcg-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "behavioral",
    fx: "Verbal working-memory capacity (digit span) correlated with intrinsic activity of the dorsal anterior cingulate/paracingulate in youths; the region's profile holds memory (0.0069) and working memory (0.0029).", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.dcn.2015.07.007", locator: "on disk at regions/ParacingulateGyrusMid/papers" } },
  { i: "facial-emotion", t: "pit-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "The region's decoded profile is led by 'amygdala' (0.069) with 'faces', 'emotional', 'neutral', 'fearful' close behind, and it co-activates most with left/right amygdala (129 and 100 studies) \u2014 the amygdala face-emotion circuitry a facial-emotion task probes.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master PituitaryGlandInfundibulumMid — decoded terms of record", locator: "term \"amygdala\" in the association-ranked profile" } },
  { i: "pain-induction", t: "pit-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Profile holds 'pain' (0.011) with 'suffering', 'distress' and 'empathic'; the region's own study list places two peaks of an emotional-pain-perception fMRI study in this region, so region response during affective-pain tasks assesses the construct.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master PituitaryGlandInfundibulumMid — decoded terms of record", locator: "term \"pain\" in the association-ranked profile" } },
  { i: "emotional-stroop", t: "pit-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Opened paper: high spider-fear individuals show biased interpretation of ambiguous stimuli as threatening at initial perception (MVPA on BOLD), with a region-listed activation peak; profile carries 'fear', 'threat', 'emotional' \u2014 the threat-content bias the emotional-stroop family indexes.", src: { source: "held full text — the region's own papers folder", work: "10.3389/fnhum.2016.00222", locator: "on disk at regions/PituitaryGlandInfundibulumMid/papers" } },
  { i: "stopsignal", t: "pit-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Opened paper ran an fMRI stop task of motor response inhibition in ADHD/ASD boys; the region's study list logs one activation peak for it. Profile carries 'errors', 'impulsive', 'adhd', 'asd' \u2014 inhibitory failure indexed by region response.", src: { source: "held full text — the region's own papers folder", work: "10.1007/s00213-014-3837-2", locator: "on disk at regions/PituitaryGlandInfundibulumMid/papers" } },
  { i: "nback", t: "pit-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Opened paper: a visuospatial N-back fMRI study (pre-chemotherapy breast-cancer patients vs matched controls) places two activation peaks in this region; its abstract reports slower, less accurate performance with commission errors, echoing the profile term 'errors'.", src: { source: "held full text — the region's own papers folder", work: "10.3389/fnhum.2011.00122", locator: "on disk at regions/PituitaryGlandInfundibulumMid/papers" } },
  { i: "simple-rt", t: "pit-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "behavioral",
    fx: "Profile's second-ranked term is 'light' (0.031) with 'sleep' and 'deprivation' present, and its study list holds light-response (seasonal-affective hypothalamic) and sleep-deprivation fMRI studies with peaks here \u2014 the circadian arousal axis that simple-rt indexes behaviorally.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master PituitaryGlandInfundibulumMid — decoded terms of record", locator: "term \"light\" in the association-ranked profile" } },
  { i: "reward-prediction", t: "pit-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Profile carries 'anticipation' (0.011, rank 34) and 'reward anticipation' (rank 82) with 'incentive', and its study list includes a social/non-social reward-processing fMRI study with one peak in this region \u2014 reward anticipation assessable from region response.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master PituitaryGlandInfundibulumMid — decoded terms of record", locator: "term \"reward anticipation\" in the association-ranked profile" } },
  { i: "pain-induction", t: "pons-m", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Decoded profile's dominant term is pain (0.038) with periaqueductal (0.006), nociceptive (0.003) and intensity (0.005) following; the on-disk migraine paper maps periaqueductal gray descending pain-modulation circuitry of the kind noxious stimulation recruits at this brainstem node.", src: { source: "held full text — the region's own papers folder", work: "10.1038/srep20298", locator: "on disk at regions/PonsMid/papers" } },
  { i: "reward-punishment", t: "pons-m", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Profile carries reward (0.006) with aversive, unpleasant and error terms, and the region co-activates with midbrain SN/VTA (355 co-activations); the on-disk ultimatum-game paper ties norm-violation value and error signals to this midbrain-brainstem valuation circuit.", src: { source: "held full text — the region's own papers folder", work: "10.1093/scan/nsx097", locator: "on disk at regions/PonsMid/papers" } },
  { i: "facial-emotion", t: "pons-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Empathy (0.006) and facial (0.0036) terms head the region's affective-face cluster, with empathic and sad nearby; the on-disk mimicry paper shows dynamic facial expressions driving reward and trait-empathy circuitry in this same literature.", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.neuropsychologia.2017.08.018", locator: "on disk at regions/PonsMid/papers" } },
  { i: "gonogo", t: "pons-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Profile holds inhibition (0.0043) beside response (0.0046) and error (0.004) \u2014 cancelling a prepotent response and registering the errors it produces is engagement this region's own held evidence records.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master PonsMid — decoded terms of record", locator: "term \"inhibition\" in the association-ranked profile" } },
  { i: "simple-rt", t: "pons-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "behavioral",
    fx: "Profile holds heart rate (0.005), autonomic (0.004), arousal (0.004) and speed (0.0025) \u2014 the autonomic-arousal tone a brainstem node sets; simple reaction time reads that arousal and speed out behaviorally.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master PonsMid — decoded terms of record", locator: "term \"heart rate\" in the association-ranked profile" } },
  { i: "oddball", t: "pons-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Profile holds arousal (0.004) among its autonomic cluster beside heart rate (0.0047) \u2014 the orienting tone a brainstem node sets; rare-deviant detection in an oddball probes exactly this engagement.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master PonsMid — decoded terms of record", locator: "term \"arousal\" in the association-ranked profile" } },
  { i: "reward-punishment", t: "pos-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "In a wheel-of-fortune fMRI study (on-disk), outcome-phase activity in precuneus, lingual gyrus, caudate and pallidum scaled linearly with subjective incentive value across win/lose outcomes; pos-m's own decoded profile carries 'precuneus' (0.0036) and 'value' (0.0012) - a secondary BOLD assay of reward vs punishment outcome processing.", src: { source: "held full text — the region's own papers folder", work: "10.1186/1744-9081-4-55", locator: "on disk at regions/ParietoOccipitalSulcusMid/papers" } },
  { i: "nback", t: "pos-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "MEG/EEG of visual short-term memory (on-disk): a sustained posterior potential tracks the number of items held across the delay, with maintenance-specific generators localized to posterior intraparietal sulcus; pos-m's decoded profile carries 'delayed' (0.0022), 'delay' (0.0020) and 'manipulation' (0.0023) - secondary assay of WM maintenance load.", src: { source: "held full text — the region's own papers folder", work: "10.3389/fnhum.2011.00018", locator: "on disk at regions/ParietoOccipitalSulcusMid/papers" } },
  { i: "stopsignal", t: "pos-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Stop-signal-task fMRI (on-disk) shows warning stimuli activate posterior networks signaling the need for top-down control, with posterior cingulate activity predicting stop accuracy; pos-m's decoded profile carries 'monitoring' (0.0018) and 'executive' (0.0015) - a secondary BOLD assay of stop-signal preparation and control demands.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0130992", locator: "on disk at regions/ParietoOccipitalSulcusMid/papers" } },
  { i: "gonogo", t: "pos-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "In adolescent stop-signal fMRI (on-disk), withholding a pending response (prospective inhibition) engaged right IFG in controls with opposite sign in ADHD across task-specific and default-mode structures; pos-m's decoded profile itself carries 'nogo' (0.0020), tying posterior cortex to prepotent-response management.", src: { source: "held full text — the region's own papers folder", work: "10.1002/brb3.244", locator: "on disk at regions/ParietoOccipitalSulcusMid/papers" } },
  { i: "facial-emotion", t: "pos-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Dynamic emotional-face fMRI (on-disk) shows viewing mode alters social-brain activation and per-emotion amygdala connectivity; pos-m's decoded profile carries 'sad' (0.0022), 'emotion regulation' (0.0014) and 'emotionally' (0.0013), supporting pos-m as a secondary BOLD assay of facial-emotion perception demands.", src: { source: "held full text — the region's own papers folder", work: "10.1093/scan/nsx046", locator: "on disk at regions/ParietoOccipitalSulcusMid/papers" } },
  { i: "igt", t: "pos-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "On-disk risky-gains fMRI (n=208): choosing a safe cash-in (20 cents) vs a double-or-nothing gamble (40/80 cents) dissociated ACC, dorsal striatum and prefrontal activity, and post-punishment adjustment regressions carried positive cuneus clusters ([4 -78 21] CS; [-5 -80 12] OSU; 9.8-18.8 mm from pos-m's own coordinates [0 -78 30]) - a secondary BOLD assay of decision-making under risk.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0127010", locator: "on disk at regions/ParietoOccipitalSulcusMid/papers" } },
  { i: "mental-rotation", t: "pos-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "pos-m's decoded profile carries 'visual' (0.0094) as its third-ranked term, while its spatial cluster ('mental' 0.0032, 'spatial' 0.0021, 'imagery' 0.0020) sits just below the grounding threshold; as mental rotation is a visual-spatial transformation task, this parieto-occipital site plausibly serves as a secondary BOLD assay of transformation demands.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master ParietoOccipitalSulcusMid — decoded terms of record", locator: "term \"visual\" in the association-ranked profile" } },
  { i: "reward-punishment", t: "ppo-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Gaussian-process classifiers on fMRI during pleasant/unpleasant tastes and sights separated appetitive from aversive processing (taste accuracies 73-86.5%); the paper's own table lists left anterior superior-temporal/insular peaks at MNI (-46,11,-21) and (-44,5,-13) - planum polare territory (region center -44,6,-8), matching its taste/food profile terms.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0165295", locator: "on disk at regions/PlanumPolareLeft/papers" } },
  { i: "pain-induction", t: "ppo-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Event-related fMRI of laser-evoked pain (440-640 mJ) in early-stage Parkinson's patients vs controls: comparable central pain-matrix activation in both groups, with reduced posterior default-mode deactivation in patients; the region's decode attributes 2 activation peaks to this study, consistent with its top decoded terms pain (0.021) and painful (0.004).", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0164607", locator: "on disk at regions/PlanumPolareLeft/papers" } },
  { i: "oddball", t: "ppo-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Roving tactile oddball fMRI: unexpected stimuli strengthened forward connections from thalamus/somatosensory cortex toward insula, cingulate and prefrontal cortices, with anterior insula uniquely increasing backward connectivity; the region's own decoded profile carries the term 'oddball' (rank 187) plus insula (rank 2), and the decode attributes 2 peaks here.", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.neuroimage.2015.11.030", locator: "on disk at regions/PlanumPolareLeft/papers" } },
  { i: "igt", t: "ppo-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "behavioral",
    fx: "Iowa Gambling Task in 75 stable schizophrenia patients vs 25 controls: impaired IGT performance with poor memory for past outcomes; IGT component scores correlated with grey-matter volume in temporal regions in both groups; the region's decode attributes 1 peak to this study, matching its empathy/affective profile terms.", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.neuropsychologia.2008.01.022", locator: "on disk at regions/PlanumPolareLeft/papers" } },
  { i: "nback", t: "ppo-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "n-back fMRI in 19 fibromyalgia patients vs 22 healthy controls: working-memory-network activation differences (strong inferior-parietal involvement at mild loads) attributed to pain itself plus associated depression/anxiety; the region's decode attributes 1 peak to this study - chronic-pain working-memory load probed in a region whose top decoded term is pain.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0037808", locator: "on disk at regions/PlanumPolareLeft/papers" } },
  { i: "taskswitching", t: "ppo-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Event-related fMRI of cognitive set-shifting in high- vs average-IQ adults with matched performance: average-IQ participants showed greater prefrontal activation during response selection, high-IQ greater parietal activation during feedback evaluation; the region's decode attributes 1 peak to this study, fitting its feedback (rank 24) and salience (rank 63) profile terms.", src: { source: "held full text — the region's own papers folder", work: "10.1093/cercor/bhp130", locator: "on disk at regions/PlanumPolareLeft/papers" } },
  { i: "igt", t: "ptg-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "fMRI risky-gains task (safe vs gamble choices): young stimulant users showed attenuated risk processing, including reduced subgenual ACC/BA25 (2,6,-8) activation for risky decisions versus controls; profile holds risky 0.004, decision 0.003, uncertainty 0.0025.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0127010", locator: "on disk at regions/ParaterminalGyrusMid/papers" } },
  { i: "reward-prediction", t: "ptg-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "fMRI reinforcement paradigm: ventral striatum activated during reward anticipation, and reliably predictable rewards engaged ventromedial prefrontal cortex with BOLD linked to memory formation; profile carries reward 0.012, reward anticipation 0.0022, incentive delay 0.001.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0016695", locator: "on disk at regions/ParaterminalGyrusMid/papers" } },
  { i: "reward-punishment", t: "ptg-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "behavioral",
    fx: "Decoded profile of record: 'reward' is the top-ranked cognitive term for the paraterminal gyrus (Neurosynth v7 meta-analytic association 0.011609, rank 1 of 250 terms, 801 studies touching the region). Reward contingency is thus the region's strongest decoded signature, grounding reward-punishment assessment here.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master ParaterminalGyrusMid — decoded terms of record", locator: "term \"reward\" in the association-ranked profile" } },
  { i: "facial-emotion", t: "ptg-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Dynamic-expression fMRI: angry-expression offsets drove ventral striatum; happy onset and angry offset drove dorsal striatum. Indirect ground: paper never names this region, but right caudate is its top co-activation (647) and profile holds happy 0.0018, expressions 0.001.", src: { source: "held full text — the region's own papers folder", work: "10.1093/scan/nsq039", locator: "on disk at regions/ParaterminalGyrusMid/papers" } },
  { i: "facial-emotion", t: "rhs-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "fMRI of dynamic angry and happy facial expressions: onset of angry and offset of happy jointly engaged bilateral lateral orbitofrontal cortex, left amygdala and left insula, while expression offsets drove ventral striatum; subjective valence and threat ratings tracked the direction of change.", src: { source: "held full text — the region's own papers folder", work: "10.1093/scan/nsq039", locator: "on disk at regions/RhinalSulcusLeft/papers" } },
  { i: "reward-punishment", t: "rhs-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Same faces, dissociated motivation networks: angry-expression offsets engaged ventral striatum (reward-related) whereas happy onsets and angry offsets engaged left dorsal striatum, with threat-related lateral orbitofrontal-amygdala activity for angry onsets \u2014 reward- vs punishment-valence processing within one task.", src: { source: "held full text — the region's own papers folder", work: "10.1093/scan/nsq039", locator: "on disk at regions/RhinalSulcusLeft/papers" } },
  { i: "emotional-stroop", t: "rhs-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Emotion-in-motion fMRI: attention to social meaning amplified affective responses to valenced animated scenes (left amygdala among engaged regions), and individual emotional-awareness scores correlated with left temporal-polar activity \u2014 an attention-emotion engagement analogue, not a bias task.", src: { source: "held full text — the region's own papers folder", work: "10.1093/scan/nsq021", locator: "on disk at regions/RhinalSulcusLeft/papers" } },
  { i: "igt", t: "rhs-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Costly social decisions: spending money to change another's payoff engaged putamen, orbitofrontal cortex and insula, and stronger amygdala responses to disadvantageous inequality predicted spending to reduce others' payoff \u2014 affective valuation guiding decisions (no explicit risk component in the task).", src: { source: "held full text — the region's own papers folder", work: "10.1002/hbm.22402", locator: "on disk at regions/RhinalSulcusLeft/papers" } },
  { i: "pain-induction", t: "rhs-l", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Co-activation basis only: this region's Neurosynth decode ranks 'pain' 22nd of 250 terms (association 0.0066) with 'aversive' and 'arousal' adjacent, making nociceptive/affective pain probes candidate stimulators; no direct pain task-activation paper exists in this region's folder.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master RhinalSulcusLeft — decoded terms of record", locator: "term \"pain\" in the association-ranked profile" } },
  { i: "pain-induction", t: "rn-l", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Ongoing post-surgical pain raises regional cerebral blood flow through the midbrain tegmentum, with the red nucleus named inside the pCASL cluster alongside substantia nigra, VTA and PAG, reproducible across within-subject repeat scans. The region's decoded profile carries pain (0.0129).", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0017096", locator: "on disk at regions/RedNucleusLeft/papers" } },
  { i: "reward-prediction", t: "rn-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Profile-led ground, stated as such: the region's decoded association ranks reward first (0.017) with anticipation (0.0063), rewards (0.0050), striatal (0.0045) and monetary (0.0041) \u2014 a reward-anticipation signature over this midbrain neighborhood; the evidence is the region's decoded profile rather than a single on-disk task paper.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master RedNucleusLeft — decoded terms of record", locator: "term \"reward\" in the association-ranked profile" } },
  { i: "igt", t: "rn-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "During the decision phase of a probabilistic beads task (25 healthy subjects), FWE-corrected whole-brain fMRI detected brainstem activity labeled left red nucleus (Tmax 11.11, -6 -22 -5) and right red nucleus (Tmax 6.72); midbrain activity accompanied probabilistic decision-making under risk.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0058536", locator: "on disk at regions/RedNucleusLeft/papers" } },
  { i: "reward-punishment", t: "rn-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "The region's decoded profile pairs its top term 'reward' (0.017) with 'fear' (0.006), indicating the literature reporting this nucleus spans both reward and punishment valuation.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master RedNucleusLeft — decoded terms of record", locator: "term \"fear\" in the association-ranked profile" } },
  { i: "simple-rt", t: "rn-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "The region's decoded Neurosynth profile lists 'responses' among its decoded terms (association 0.0053, rank 11 of 250), placing red-nucleus engagement in motor-response space probed by simple reaction-time tasks.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master RedNucleusLeft — decoded terms of record", locator: "term \"responses\" in the association-ranked profile" } },
  { i: "pain-induction", t: "rn-r", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Ongoing post-surgical pain raises regional cerebral blood flow through the midbrain tegmentum, with the red nucleus named inside the pCASL cluster alongside substantia nigra, VTA and PAG, reproducible across within-subject repeat scans. The decoded profile carries pain (0.0123).", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0017096", locator: "on disk at regions/RedNucleusRight/papers" } },
  { i: "nback", t: "rn-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Direct region finding: RN-ROI task fMRI shows red-nucleus activation during 1-back and 2-back (absent at 0-back, stronger at 2-back), localized against anatomy and finger-tapping convergence; the authors read it as reflecting working-memory capacity. Profile carries responses (0.0066).", src: { source: "held full text — the region's own papers folder", work: "10.1093/texcom/tgac037", locator: "on disk at regions/RedNucleusRight/papers" } },
  { i: "igt", t: "rn-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Modified beads task of probabilistic decision-making (not the IGT proper): right red nucleus activates during jump-to-conclusion vs control blocks (Tmax 6.72 at 6 -25 -14) and left RN at the last-fish decision moment (Tmax 11.11), with midbrain and ventral-striatal salience regions. Profile carries monetary (0.0041) and risk taking (0.0026).", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0058536", locator: "on disk at regions/RedNucleusRight/papers" } },
  { i: "reward-punishment", t: "rn-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Self-scratching fMRI during itch: red nucleus and substantia nigra activate with ventral tegmental reward circuitry, and reward networks mediate relief of an aversive sensation while pleasurable scratching deactivates ACC and insula. Profile pairs reward (0.0178) with aversive (0.0045).", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0082389", locator: "on disk at regions/RedNucleusRight/papers" } },
  { i: "reward-prediction", t: "rn-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Profile-led ground, stated as such: the decoded association ranks reward first (0.0178) with dopaminergic (0.0054), dopamine (0.0053), ventral tegmental (0.0038), prediction (0.0033) and anticipation (0.0030) - a reward-anticipation signature over this SN/VTA-adjacent midbrain neighborhood; no on-disk paper runs a reward-anticipation task on the red nucleus itself.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master RedNucleusRight — decoded terms of record", locator: "term \"reward\" in the association-ranked profile" } },
  { i: "stopsignal", t: "rn-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Profile-only ground, stated as such: the decoded profile carries inhibition (0.0042) alongside motor (0.0047) and response (0.0045) - inhibition and motor-output language recurs in studies decoding this region, consistent with its role as a motor-output structure; no on-disk paper runs a stop-signal task on the red nucleus.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master RedNucleusRight — decoded terms of record", locator: "term \"inhibition\" in the association-ranked profile" } },
  { i: "pain-induction", t: "sc-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "behavioral",
    fx: "sc-r's decoded profile is led by pain (0.021) with periaqueductal, insula and noxious terms nearby. An on-disk laser-evoked-pain study shows perceived pain strongest under negative emotional pictures with anterior-insula engagement \u2014 the region's own top-term theme, read out through pain ratings.", src: { source: "held full text — the region's own papers folder", work: "10.3389/fnhum.2013.00552", locator: "on disk at regions/SuperiorColliculusRight/papers" } },
  { i: "reward-prediction", t: "sc-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Profile holds reward (0.018), anticipation, prediction error and dopaminergic, and sc-r's top co-activation is substantia nigra (874). An on-disk fMRI study shows accumbens BOLD tracking pleasant relief from pain \u2014 reward signaled by a violated negative expectation, with dread and pessimism modulating it.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0017870", locator: "on disk at regions/SuperiorColliculusRight/papers" } },
  { i: "reward-punishment", t: "sc-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Profile carries aversive, unpleasant and reward terms alongside the top reward term. The on-disk reversal-learning fMRI study shows anterior ventral striatum responding to unexpected punishment as well as unexpected reward \u2014 valence-mixed feedback processing in the striatal-midbrain circuitry sc-r co-activates with.", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.neuroimage.2010.03.036", locator: "on disk at regions/SuperiorColliculusRight/papers" } },
  { i: "gonogo", t: "sc-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Profile terms response inhibition, inhibition, stop and stop signal tie sc-r to prepotent-response control. The on-disk affective go/no-go fMRI study maps depressed-versus-healthy group differences during emotional go/no-go performance in adolescents, with distractor-valence effects in cingulate and parietal sites.", src: { source: "held full text — the region's own papers folder", work: "10.3389/fpsyt.2017.00119", locator: "on disk at regions/SuperiorColliculusRight/papers" } },
  { i: "simple-rt", t: "sc-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "behavioral",
    fx: "An on-disk human SC fMRI study shows the re-centering bias directly: SC activity drops while saccadic reaction times speed up toward primary position. Profile holds response (0.007), motor response and saccades terms \u2014 response speed is this region's most direct behavioral readout.", src: { source: "held full text — the region's own papers folder", work: "10.3389/fnhum.2010.00193", locator: "on disk at regions/SuperiorColliculusRight/papers" } },
  { i: "oddball", t: "sc-r", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "sc-r's profile holds novelty and salience terms and its densest co-activation is midbrain (1,104). The on-disk salience-system paper frames responding to salient or novel information as a distinct insula-anchored loop that breaks down in psychosis \u2014 the systems context for deviance detection.", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.neuron.2013.06.027", locator: "on disk at regions/SuperiorColliculusRight/papers" } },
  { i: "nback", t: "sfg-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Intrinsic fMRI in children and adolescents ties left superior frontal gyrus activity (degree centrality and fALFF) to verbal working-memory capacity: a significant digit-span-by-age interaction, marking SFG as a developmental WM-capacity readout.", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.dcn.2015.07.007", locator: "on disk at regions/SuperiorFrontalGyrusLeft/papers" } },
  { i: "stopsignal", t: "sfg-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Stop-signal fMRI: controls preactivate left superior frontal gyrus (-19, 64, 19; Z=12.99) during prospective inhibition (withholding a response pending the stop signal), whereas ADHD adolescents deactivate left SFG (BA 8) across inhibition phases.", src: { source: "held full text — the region's own papers folder", work: "10.1002/brb3.244", locator: "on disk at regions/SuperiorFrontalGyrusLeft/papers" } },
  { i: "pain-induction", t: "sfg-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Vicarious-pain fMRI: watching a confederate receive a noxious shock engages left superior frontal gyrus (-12, 42, 46; -14, 32, 56) within the functionally localized pain matrix, strongest when the observer bears full responsibility for the pain.", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.neuroimage.2015.03.034", locator: "on disk at regions/SuperiorFrontalGyrusLeft/papers" } },
  { i: "facial-emotion", t: "sfg-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Emotional Faces Shifting Attention Task fMRI: a group-by-emotion interaction appears in superior frontal gyrus (-18, 32, 54) as generalized-social-anxiety and control participants direct attention toward angry, fearful and happy faces.", src: { source: "held full text — the region's own papers folder", work: "10.1186/2045-5380-3-7", locator: "on disk at regions/SuperiorFrontalGyrusLeft/papers" } },
  { i: "reward-prediction", t: "sfg-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "The region's Neurosynth decode ranks 'reward' 5th of 250 terms (association 0.0069), with 'feedback' (0.0044) and 'outcome' (0.0030) also present - value-updating vocabulary matching reward-anticipation and prediction-error probes.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master SuperiorFrontalGyrusLeft — decoded terms of record", locator: "term \"reward\" in the association-ranked profile" } },
  { i: "cyberball", t: "sfg-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Decode ranks 'self' 2nd (0.010) - the region's second-strongest association - with 'social' (0.0042) and 'tom' (0.0032) nearby; social-exclusion paradigms probe exactly this self-relevant social processing.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master SuperiorFrontalGyrusLeft — decoded terms of record", locator: "term \"self\" in the association-ranked profile" } },
  { i: "flanker", t: "sfs-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Attention Network Test flanker conflict: aMCI patients show a larger behavioral conflict effect with reduced executive-control activation in prefrontal and anterior cingulate cortex; whole-brain tables place superior frontal gyrus clusters (medial L BA32; R 46,24,44; R 10,22,56) among activated regions. Profile term 'conflict' (0.0012).", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0054035", locator: "on disk at regions/SuperiorFrontalSulcusLeft/papers" } },
  { i: "igt", t: "sfs-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Balloon Analogue Risk Task fMRI: parametric pumping activation (pumps > control) in bilateral striatum, anterior insula, dorsal ACC and superior frontal cortex (right SFG cluster); vmPFC value coding differs between young and older adults. 'Risk taking' (0.0024) and 'risk' (0.0022) are decoded profile terms of sfs-l.", src: { source: "held full text — the region's own papers folder", work: "10.3389/fnagi.2016.00210", locator: "on disk at regions/SuperiorFrontalSulcusLeft/papers" } },
  { i: "nback", t: "sfs-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Decoded profile carries the memory vocabulary an n-back probe indexes \u2014 memory (rank 4, association 0.0072), behind only networks, network and self \u2014 with wm (0.0014), maintenance (0.0012) and executive (0.0010) further down, inside a default-network-tilted decode.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master SuperiorFrontalSulcusLeft — decoded terms of record", locator: "term \"memory\" in the association-ranked profile" } },
  { i: "reward-punishment", t: "sfs-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "MVPA (Gaussian-process classifier) on fMRI separates appetitive vs aversive vs neutral tastes and pictures; the highest-discriminative-weight regions include superior frontal gyrus and superior frontal sulcus for pleasant-vs-neutral and superior frontal gyrus for unpleasant-vs-neutral, across both modalities.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0165295", locator: "on disk at regions/SuperiorFrontalSulcusLeft/papers" } },
  { i: "choice-rt", t: "sfs-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Simultaneous EEG-fMRI face-vs-car perceptual decision task: high-vs-low coherence activation clusters include superior frontal sulcus (left SFS peak -21,27,39), and categorical decision information is carried in superior frontal gyrus/DLPFC with intraparietal sulcus. 'Decision' is a decoded profile term (0.0043).", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0033896", locator: "on disk at regions/SuperiorFrontalSulcusLeft/papers" } },
  { i: "stroop", t: "sfs-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Physical Stroop (number size-congruity) and number comparison in 6-7-year-olds born prematurely: overlapping fronto-parietal activation for automatic and intentional number processing, with left superior frontal gyrus (BA 10) among the frontal activations; behavioral size-congruity effects were significant.", src: { source: "held full text — the region's own papers folder", work: "10.1080/87565641.2014.939179", locator: "on disk at regions/SuperiorFrontalSulcusLeft/papers" } },
  { i: "pain-induction", t: "to-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Chronic musculoskeletal pain patients imagining daily-activity photos showed cerebellar BOLD activation (Crus II, lobules V and VIIIb) that the authors tie to pain catastrophizing, alongside insula and anterior cingulate pain-processing responses.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0141133", locator: "on disk at regions/CerebellarTonsilLeft/papers" } },
  { i: "igt", t: "to-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "In a Balloon Analog Risk Task fMRI experiment, win outcomes evoked stronger BOLD than losses in left cerebellar posterior lobe (peak -24,-54,-54) during risky choices; simulated microgravity attenuated this win-loss separation.", src: { source: "held full text — the region's own papers folder", work: "10.3389/fnbeh.2014.00187", locator: "on disk at regions/CerebellarTonsilLeft/papers" } },
  { i: "reward-punishment", t: "to-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "In a risky-choice game with monetary wins and losses, controls recruited cerebellum during decisions; boys with antisocial substance disorder showed reduced win-related and amplified loss-related cerebellar BOLD activity.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0012835", locator: "on disk at regions/CerebellarTonsilLeft/papers" } },
  { i: "nback", t: "to-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Resting-state degree centrality and ReHo in left posterior cerebellum (peaks -24,-59,-52 and -19,-53,-47) interacted with age to predict forward and backward digit span, indexing verbal working memory maintenance and manipulation.", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.dcn.2015.07.007", locator: "on disk at regions/CerebellarTonsilLeft/papers" } },
  { i: "simple-rt", t: "to-l", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Profile-only ground: the region's decoded profile ranks motor 3rd of 250 terms (0.0258), with coordination (0.0157) and performance (0.0085) beside it \u2014 the speeded-motor lane simple reaction time reads out; the region's cerebellar-tDCS meta-analysis (Oldrati et al. 2018) sits on disk under epmc-pmc5849643.xml, a filename the gate does not resolve to its DOI.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master CerebellarTonsilLeft — decoded terms of record", locator: "term \"motor\" in the association-ranked profile" } },
  { i: "mental-rotation", t: "tos-l", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "fMRI mental-rotation-of-the-hand task vs motor imagery: both evoked bilateral middle occipital gyrus (BA 18) plus premotor/SMA activation; tos-l profile carries rotation 0.0030 and spatial 0.0055 \u2014 its visuospatial-transformation signature.", src: { source: "held full text — the region's own papers folder", work: "10.1007/s11682-017-9821-9", locator: "on disk at regions/TransverseOccipitalSulcusLeft/papers" } },
  { i: "reward-prediction", t: "tos-l", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Posner-type cueing with cash incentives: incentive magnitude drove cue- and target-specific BOLD modulations across visual cortex, with an occipital results table (inferior/middle occipital); profile terms cues 0.0031, anticipation 0.0012, predicting 0.0017.", src: { source: "held full text — the region's own papers folder", work: "10.3389/neuro.09.004.2009", locator: "on disk at regions/TransverseOccipitalSulcusLeft/papers" } },
  { i: "taskswitching", t: "tos-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Event-related fMRI of cognitive set-shifting comparing high- vs average-IQ adults; activation tables include left superior occipital gyrus clusters, abstract centers prefrontal response selection and parietal feedback evaluation; profile task 0.0038, shifting 0.0013.", src: { source: "held full text — the region's own papers folder", work: "10.1093/cercor/bhp130", locator: "on disk at regions/TransverseOccipitalSulcusLeft/papers" } },
  { i: "emotional-stroop", t: "tos-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Affective Stroop fMRI (emotional vs neutral images under varying cognitive load) in ADHD vs controls: load-dependent dorsomedial frontal under-recruitment tied to symptoms; a diagnosis-by-condition interaction included right middle occipital gyrus. Profile: emotional 0.0022, attentional 0.0019.", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.nicl.2015.10.005", locator: "on disk at regions/TransverseOccipitalSulcusLeft/papers" } },
  { i: "facial-emotion", t: "tos-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Randomized crossover in schizophrenia using angry facial-emotion recognition during fMRI (raloxifene vs placebo; ROI gains in right hippocampus and left IFG); results tables include lingual and middle occipital regions. Profile: faces 0.0017, emotional 0.0022.", src: { source: "held full text — the region's own papers folder", work: "10.1038/tp.2016.59", locator: "on disk at regions/TransverseOccipitalSulcusLeft/papers" } },
  { i: "flanker", t: "tos-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "behavioral",
    fx: "tos-l's decoded profile carries attention 0.0041 \u2014 the selective-attention core of the flanker construct \u2014 alongside distractor 0.0022, distractors 0.0012, irrelevant 0.0027 and congruent 0.0015 \u2014 flanker-interference vocabulary at this visual site.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master TransverseOccipitalSulcusLeft — decoded terms of record", locator: "term \"attention\" in the association-ranked profile" } },
  { i: "nback", t: "tos-l", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Profile's third-ranked term is memory 0.0065, with memory load 0.0013, maintenance 0.0021 and manipulation 0.0018 \u2014 n-back's load, maintenance and manipulation operations over visual items are the working-memory engagement this occipital evidence indexes.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master TransverseOccipitalSulcusLeft — decoded terms of record", locator: "term \"memory\" in the association-ranked profile" } },
  { i: "facial-emotion", t: "tp-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "tp-l's decoded profile carries facial (0.0056), faces (0.0052) and emotion (0.0059) high \u2014 facial-emotion evaluation native to the pole. The direct pediatric-anxiety TP study is on disk under a harvest-route name (epmc-pmc8373898.xml, title-verified) the DOI check cannot resolve; ground is the region's decoded profile.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master TemporalPoleLeft — decoded terms of record", locator: "term \"facial\" in the association-ranked profile" } },
  { i: "face-identity", t: "tp-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "tp-l's decoded profile ranks person (0.0061) and facial (0.0056) high \u2014 the person/familiar-face processing selectivity a face-identity assessor probes. The 'social switch' paper is on disk under a harvest-route name (epmc-pmc11295026.xml, title-verified) the DOI check cannot resolve; ground is the region's decoded profile.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master TemporalPoleLeft — decoded terms of record", locator: "term \"person\" in the association-ranked profile" } },
  { i: "reward-punishment", t: "tp-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "In fMRI sentencing of murder cases, left temporal pole appeared in the small-volume-corrected punishment/sympathy analysis (MNI -36,22,-32, t~3.2), tying aversive-punishment evaluation to the region's affective machinery rather than only dmPFC/insula.", src: { source: "held full text — the region's own papers folder", work: "10.1038/ncomms1757", locator: "on disk at regions/TemporalPoleLeft/papers" } },
  { i: "cyberball", t: "tp-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "Social vs basic emotions preferentially couple anterior temporal cortex with the mentalising network (arMPFC-ATC PPI in adults and adolescents); tp-l's decoded profile ranks social (0.017) and mentalizing (0.007) highest \u2014 the person-directed evaluation ostracism probes.", src: { source: "held full text — the region's own papers folder", work: "10.1111/j.1460-9568.2009.06674.x", locator: "on disk at regions/TemporalPoleLeft/papers" } },
  { i: "emotional-stroop", t: "tp-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "ALE of 97 neuroimaging studies finds left ATL likelier activated for written words and word retrieval; the region's profile pairs word (0.007) with emotional (0.012) and negative (0.007) terms \u2014 the affective-content bias on word processing that emotional Stroop measures.", src: { source: "held full text — the region's own papers folder", work: "10.1093/cercor/bhv024", locator: "on disk at regions/TemporalPoleLeft/papers" } },
  { i: "igt", t: "tp-l", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "tp-l's held evidence: amygdala among top decoded terms (0.007) and 272 co-activation studies with left amygdala \u2014 somatic-marker circuitry Iowa Gambling performance leans on. No direct IGT task study in the folder; ground is the region's profile, not a task finding.", src: { source: "the region's downloaded Neurosynth decoded profile (v7)", work: "region master TemporalPoleLeft — decoded terms of record", locator: "term \"amygdala\" in the association-ranked profile" } },
  { i: "nback", t: "ver-m", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Working-memory tasks drive this vermis region: an on-disk simultaneous EEG-fMRI n-back study reports cerebellar BOLD foci during retention (e.g. left -30,-63,-33), and an on-disk verbal WM study observes fronto-parieto-cerebellar activity during encoding and retrieval; profile carries 'working memory' (0.0043).", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0010298", locator: "on disk at regions/VermisOfCerebellumMid/papers" } },
  { i: "igt", t: "ver-m", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Risky-choice tasks engage the cerebellum: an on-disk parametric lottery study (risk x EV encoding) lists cerebellar foci (-49,-84; 12,-61,-47; -27,-58,-44), and an on-disk adolescent risky-decision fMRI finds cerebellar hypoactivity in disordered youths; decoded profile carries 'risky' (0.0037).", src: { source: "held full text — the region's own papers folder", work: "10.1016/j.neuroimage.2013.05.023", locator: "on disk at regions/VermisOfCerebellumMid/papers" } },
  { i: "pain-induction", t: "ver-m", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Pain is the region's No. 4 decoded term (0.0072): an on-disk adolescent abdominal-pain study ties pain severity to altered resting-state connectivity with left cerebellum, and the region's own study list holds nociceptive leg-withdrawal fMRI with nine in-region peaks plus thermal-pain studies.", src: { source: "held full text — the region's own papers folder", work: "10.1371/journal.pone.0156545", locator: "on disk at regions/VermisOfCerebellumMid/papers" } },
  { i: "facial-emotion", t: "ver-m", role: "assessor", tier: "secondary", cred: "standard-scientific", via: "fMRI",
    fx: "On-disk systematic review of facial emotion processing in major depression reports patients' orbitofrontal cortex co-activates less with cerebellum (with dorsal ACC and precuneus) than controls; decoded profile carries 'emotion' (0.0028) - facial-emotion fMRI can index this region's affective-network coupling.", src: { source: "held full text — the region's own papers folder", work: "10.1186/2045-5380-1-10", locator: "on disk at regions/VermisOfCerebellumMid/papers" } },
  { i: "oddball", t: "ver-m", role: "stimulator", tier: "secondary", cred: "standard-scientific", via: "delivery",
    fx: "Novelty processing engages this vermis region: an on-disk fMRI study of overlapping neural activity across different forms of novelty (Hawco & Lepage 2014) reports a peak inside the region at (0,-52,-40), midline cerebellar vermis; the region's study list also holds a rare visual target/distractor event-related fMRI, so oddball deviance detection delivers novelty-demanding stimuli to it.", src: { source: "held full text — the region's own papers folder", work: "10.3389/fnhum.2014.00699", locator: "on disk at regions/VermisOfCerebellumMid/papers" } },
];

export const g8Batch2Correlates: readonly NeuralCorrelate[] = g8b2.map((s) => ({
  instrument: s.i,
  target: s.t,
  role: s.role,
  tier: s.tier,
  credibility: s.cred,
  via: s.via,
  observedEffect: s.fx,
  citations: [s.src],
}));
// ── END G8 BATCH 2 ──

/** THE MATRIX OF RECORD: CEO seed + instrument families + the membership
    laws' completions + the G8 batches. The one array every consumer reads. */
export const matrixCorrelates: readonly NeuralCorrelate[] = [
  ...ceoSeedCorrelates,
  ...familyCorrelates,
  ...completionCorrelates,
  ...g8Correlates,
  ...g8Batch2Correlates,
];

/** The instruments of record that have graded pairs — the whole matrix
    (seed + families + completion), not just the founding seed. */
export const seededInstruments: readonly string[] = [...new Set(matrixCorrelates.map((c) => c.instrument))];
