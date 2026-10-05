// packages/mindlink/records/brodmann.ts — Wave A: the Brodmann-area entries.
// The BA code is an ATTRIBUTE of these records' identity (naming law) — the
// class names carry the functional designation. Chapter cites resolve to the
// held Gazzaniga 4th ed.; network cites to the held Yeo/Raichle/Menon-Uddin
// full texts (sentence-verified in resources/papers/).
import type { RegionRecord } from "../regions.ts";
import { PrimaryMotorRInstance, PremotorSMALInstance, FrontalEyeFieldLInstance, DorsolateralPrefrontalLInstance, FrontopolarLInstance,
  OrbitofrontalLInstance, BrocaOpercularLInstance, BrocaTriangularLInstance, PrimarySomatosensoryRInstance, PrimaryVisualV1MInstance,
  VisualAssociationMInstance, InferiorTemporalLInstance, MiddleTemporalLInstance, WernickeLInstance, OccipitotemporalLInstance,
  AngularLInstance, SupramarginalLInstance, AuditoryCoreBeltLInstance, AnteriorCingulateMInstance, SubgenualCingulateMInstance,
  EntorhinalLInstance, PosteriorCingulateMInstance } from "../regions.generated.ts";
import { SOURCES } from "../sources.ts";

export const brodmannRecords: readonly RegionRecord[] = [
  {
    instance: PrimaryMotorRInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "Brodmann area 4: the agranular strip of precentral cortex with giant Betz cells in layer V — the primary motor cortex's cytological signature, somatotopically ordered (leg medial, face lateral).", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 8, Action" }] },
      functional: { kind: "functional", text: "Voluntary movement's final common cortical path: lowest-threshold stimulation evokes discrete contralateral movements; it launches the corticospinal volley that the basal ganglia and cerebellum shape in advance.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 8, Action" }] },
    },
  },
  {
    instance: PremotorSMALInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "Brodmann area 6: premotor cortex laterally and the supplementary motor area medially — agranular cortex rostral to area 4 without Betz giants, divided by intrinsic-connectivity evidence into distinct lateral (PMC) and medial (SMA/pre-SMA) fields.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 8, Action" }] },
      functional: { kind: "functional", text: "Movement planning's cortical belt: external-cue-guided action laterally (mirror-neuron territory), internally sequenced action medially; area 6 readies the motor set that area 4 executes.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 8, Action" }] },
    },
  },
  {
    instance: FrontalEyeFieldLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "Brodmann area 8: the frontal eye field in the posterior middle frontal gyrus — dysgranular cortex at the premotor belt's anterior edge, distinct from SMA on functional grounds.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 7, Attention" }] },
      functional: { kind: "functional", text: "Voluntary gaze: stimulation evokes CONTRALATERAL conjugate saccades; damage yields gaze palsy toward the lesion with deviation away — the cortex's saccade command post, working with the superior colliculus and parietal eye field.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 7, Attention" }] },
    },
  },
  {
    instance: DorsolateralPrefrontalLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "Brodmann area 9: granular heteromodal dorsolateral prefrontal cortex on the superior frontal/middle frontal gyri's middle stretch — the classic working-memory substrate of Goldman-Rakic's delay units.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 12, Cognitive Control" }] },
      functional: { kind: "functional", text: "Working memory and rule maintenance: delay-period activity holds 'what/where' online for action; it anchors the frontoparietal control network, and its lesions flatten planning, set-shifting and strategy (frontal-lobe syndrome's executive half).", citations: [{ ...SOURCES.yeo2011, locator: "frontoparietal control network among the seven intrinsic networks" }] },
    },
  },
  {
    instance: FrontopolarLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "Brodmann area 10: the largest granular prefrontal field in humans — the frontopolar mass rostral to area 9/46, disproportionately expanded in our species.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 12, Cognitive Control" }] },
      functional: { kind: "functional", text: "Branch-point cognition: holding one goal while pursuing another (secondary-task interleaving), episodic future simulation, and meta-level integration of subgoals — the pole's activation signature is 'thought about thought's targets'.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 12, Cognitive Control" }] },
    },
  },
  {
    instance: OrbitofrontalLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "Brodmann area 11: orbitofrontal granulo-dysgranular cortex of the frontal lobe's orbital surface, within the olfactory-sulcus-bounded medial orbital complex; dense amygdala, insular and taste/visceral connectivity.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 10, Emotion" }] },
      functional: { kind: "functional", text: "Reward value and reversal: secondary-taste/odour value coding, rapid reversal when contingencies flip, and the somatic-marker modulation of decisions — its damage leaves IQ intact and judgement impaired.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 10, Emotion" }] },
    },
  },
  {
    instance: BrocaOpercularLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "Brodmann area 44: pars opercularis — dysgranular premotor-type cortex of the frontal operculum, the posterior division of Broca's region, abutting the orofacial motor strip across the precentral sulcus.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 11, Language" }] },
      functional: { kind: "functional", text: "Syntactic-phonological assembly: hierarchical structure building in speech and (some argue) action; with area 45 it constitutes the dominant-hemisphere expressive pole whose lesion is Broca's aphasia.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 11, Language" }] },
    },
  },
  {
    instance: BrocaTriangularLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "Brodmann area 45: pars triangularis — granular prefrontal cortex between the ascending and anterior rami of the lateral fissure, the anterior division of Broca's region.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 11, Language" }] },
      functional: { kind: "functional", text: "Semantic-selection and syntactic-workbench pole of Broca's region: lexical competition resolution and controlled retrieval feed the opercular articulatory assembly; its right homologue hosts response-inhibition (the stop-signal frontier).", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 12, Cognitive Control" }] },
    },
  },
  {
    instance: PrimarySomatosensoryRInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "Brodmann areas 1–3: the postcentral gyrus' granular koniocortex — area 3b receives the thalamic VP core input, areas 3a/1/2 integrate muscle-spindle and cutaneous maps; a strict somatotopy runs medial (foot) to lateral (face).", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 5, Sensation and Perception" }] },
      functional: { kind: "functional", text: "Primary body-sense map: touch, vibration, position — the first cortical somatosensory stage whose local damage yields contralateral astereognosis and tactile extinction with intact primary detection thresholds.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 5, Sensation and Perception" }] },
    },
  },
  {
    instance: PrimaryVisualV1MInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "Brodmann area 17: striate cortex along the calcarine sulcus — the geniculostriate terminus with its line-of-Gennari stria, a strict retinotopic map occupying ~1.5–2 cm of medial occipital wall per hemisphere.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 5, Sensation and Perception" }] },
      functional: { kind: "functional", text: "The first cortical image: orientation, ocular dominance and spatial-frequency columns decompose the retinal scene for every downstream stream; its destruction gives contralateral homonymous hemianopia (macular sparing with pole-sparing infarcts).", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 5, Sensation and Perception" }] },
    },
  },
  {
    instance: VisualAssociationMInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "Brodmann areas 18/19: extrastriate visual association belts surrounding V1 — V2/V3/VP/V4 bands on the medial and lateral occipital surfaces where feature streams segregate into dorsal and ventral routes.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 6, Object Recognition" }] },
      functional: { kind: "functional", text: "Feature binding's second stage: contour, colour-constancy and motion segmentation complete here before the dorsal (where/how) and ventral (what) streams diverge; bilateral extrastriate damage yields cortical blindness with preserved pupillary reflexes.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 6, Object Recognition" }] },
    },
  },
  {
    instance: InferiorTemporalLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "Brodmann area 20: inferior temporal gyrus cortex — the ventral stream's high-order inferotemporal stretch with category-selective columns.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 6, Object Recognition" }] },
      functional: { kind: "functional", text: "Invariant object identity: IT neurons fire for an object across size/position/illumination — the macaque IT is the canonical object-recognition cortex, mirrored in human ventral temporal categorisation maps; an IT seed defined the default network's original anatomy.", citations: [{ ...SOURCES.yeo2011, locator: "ITG among the default-network seeds" }] },
    },
  },
  {
    instance: MiddleTemporalLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "Brodmann area 21: middle temporal gyrus association cortex, spanning the lateral temporal lobe between STS and ITG with auditory-visual polysensory character.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 11, Language" }] },
      functional: { kind: "functional", text: "Lexical-semantic and multimodal integration: middle-temporal lesions (left) contribute to word-meaning access deficits; the region bridges the temporal semantic store with phonological systems above.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 11, Language" }] },
    },
  },
  {
    instance: WernickeLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "Brodmann area 22: posterior superior temporal cortex — the planum temporale and posterior STG belt classically called Wernicke's region, at the auditory-association crown of the dominant hemisphere.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 11, Language" }] },
      functional: { kind: "functional", text: "Speech comprehension's waystation: phoneme-to-lexicon conversion and auditory word recognition; its destruction (posterior MCA territory) yields fluent, phonemic-paraphasic speech lacking meaning — Wernicke's aphasia — with intact articulation and grammar-shaped output.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 11, Language" }] },
    },
  },
  {
    instance: OccipitotemporalLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "Brodmann area 37: the occipitotemporal (fusiform/posterior parahippocampal) transition cortex at the ventral stream's temporal terminus.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 6, Object Recognition" }] },
      functional: { kind: "functional", text: "The visual word form area lives at its left lateral-fusiform edge (letter-string expertise), alongside colour and object/face transitions; its damage produces alexia without agraphia and visual object anomia.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 11, Language" }] },
    },
  },
  {
    instance: AngularLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "Brodmann area 39: the angular gyrus proper — the inferior parietal lobule's posterior heteromodal cap over the superior temporal sulcus' end. Cytologically granular (area 39), it is one of the last regions to mature myelinationally and sits at the convergence of the dorsal and ventral streamways.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 11, Language" }] },
      functional: { kind: "functional", text: "Cross-modal symbols: reading, calculation and semantic combination converge here; the dominant-hemisphere Gerstmann syndrome (agraphia, acalculia, left-right confusion, finger agnosia) and the angular contribution to the default network's retrieval traffic both live in this patch.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 9, Memory" }] },
    },
  },
  {
    instance: SupramarginalLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "Brodmann area 40: the supramarginal gyrus — the inferior parietal lobule's anterior division arching the Sylvian fissure's end.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 11, Language" }] },
      functional: { kind: "functional", text: "Phonological storage and body-schema construction: the classic conduction-aphasia substrate (arcuate-fascicle territory), praxis representation for learned skilled action, and right-side emotional-context reading.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 11, Language" }] },
    },
  },
  {
    instance: AuditoryCoreBeltLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "Brodmann areas 41/42: the auditory core (koniocortex of Heschl's gyrus) and its belt — the thalamocortical reception field of the medial geniculate body.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 5, Sensation and Perception" }] },
      functional: { kind: "functional", text: "Primary and belt auditory analysis: tonotopy in the core, sound-object patterns in the belt; bilateral loss is cortical deafness, unilateral loss is clinically silent.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 5, Sensation and Perception" }] },
    },
  },
  {
    instance: AnteriorCingulateMInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "Brodmann areas 24/32: anterior cingulate cortex — agranular limen cortex around the genu with its famous spindle-shaped von Economo neurons at the granular transition.", citations: [{ ...SOURCES.moore, locator: "limbic system, functional systems" }] },
      functional: { kind: "functional", text: "Conflict, pain affect and motivational drive: error-likelihood monitoring (the ERN generator), the emotional dimension of pain, and effort-based choice; the salience network's dorsal pole toggling default-mode and executive systems — Menon & Uddin's switching model runs through it.", citations: [{ ...SOURCES.moore, locator: "limbic system, functional systems" }] },
    },
  },
  {
    instance: SubgenualCingulateMInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "Brodmann area 25: subgenual cingulate cortex beneath the genu's rostrum — a small autonomic-visceral limen zone with dense hypothalamic and brainstem projections.", citations: [{ ...SOURCES.moore, locator: "limbic system, functional systems" }] },
      functional: { kind: "functional", text: "Depression's subgenual hub: metabolic hyperactivity marks treatment-resistant depression, and deep-brain stimulation at area 25 produces remission in a subset — the smallest cortex with a psychiatric neurosurgical target.", citations: [{ ...SOURCES.moore, locator: "limbic system, functional systems" }] },
    },
  },
  {
    instance: EntorhinalLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "Brodmann area 28: entorhinal cortex of the anterior parahippocampal gyrus — multilaminar cortex with layer-II cell islands issuing the perforant path.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 9, Memory" }] },
      functional: { kind: "functional", text: "Memory's gate and the brain's spatial metric: all declarative input enters hippocampus through it; grid-cell hexadirectional coding and Alzheimer tau's first cortical beachhead are both entorhinal facts.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 9, Memory" }] },
    },
  },
  {
    instance: PosteriorCingulateMInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "Brodmann areas 23/31: posterior cingulate cortex beneath the precuneus around the splenium — granular retrosplenial-adjacent belt of the posteromedial cortex.", citations: [{ ...SOURCES.raichle2001, locator: "midline areas within the posterior cingulate and precuneus" }] },
      functional: { kind: "functional", text: "The default mode's metabolic maximum: self-referential and episodic retrieval traffic, hippocampal-cortical consolidation dialogue, and the earliest-hypometabolic cortical zone in Alzheimer's disease.", citations: [{ ...SOURCES.raichle2001, locator: "posterior cingulate as a principal default-mode node" }] },
    },
  },
];
