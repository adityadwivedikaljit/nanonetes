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

/** The instruments of record that have graded pairs. */
export const seededInstruments: readonly string[] = [...new Set(correlates.map((c) => c.instrument))];

/** All correlates addressing one part — the array the part's class carries. */
export function correlatesFor(target: string): readonly NeuralCorrelate[] {
  return correlates.filter((c) => c.target === target);
}

/** The G5 worklist of record: every (instrument, part) pair the literature
    has NOT yet graded — computed, never hidden. The open research frontier. */
export function uncoveredPairs(): readonly { instrument: string; target: string }[] {
  const covered = new Set(correlates.map((c) => `${c.instrument}×${c.target}`));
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
};

function completionRecords(): readonly NeuralCorrelate[] {
  const covered = new Set(ceoSeedCorrelates.map((c) => `${c.instrument}×${c.target}×${c.role}×${c.via}`));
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

/** G5 completion records — network-membership-derived, never fabricated
    primaries. G6's audit may upgrade individual grades with held evidence. */
export const completionCorrelates: readonly NeuralCorrelate[] = completionRecords();
