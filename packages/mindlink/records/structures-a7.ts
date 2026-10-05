// packages/mindlink/records/structures-a7.ts — Wave A7: nuclei & subcortical
// gray I of the Mai 919-index (102 records) — the amygdaloid nuclear complex,
// striatum/pallidum/accumbens, hypothalamic nuclei, thalamic nuclei and
// brainstem tegmental nuclei. Bhashya citation law as in A2; brainstem nuclei
// additionally cite Duvernoy (held).
import type { Citation } from "../descriptions.ts";
import { SOURCES } from "../sources.ts";

export interface StructureDescriptionRecord {
  /** Exact name of record in structures.json — the join key. */
  readonly name: string;
  readonly anatomical: { readonly text: string; readonly citations: readonly Citation[] };
  readonly functional?: { readonly text: string; readonly citations: readonly Citation[] };
}

const mai = (pages: string) => ({ ...SOURCES.maiAtlas, locator: `pp. ${pages}` } as Citation);
const maiNom = (abbr: string) => ({ ...SOURCES.maiAtlas, locator: `4th ed., plate nomenclature legends (abbr ${abbr})` } as Citation);
const gaz = (ch: string) => ({ ...SOURCES.gazzaniga, locator: ch } as Citation);
const _duv = (where: string) => ({ ...SOURCES.duvernoy, locator: where } as Citation);

export const structuresA7: readonly StructureDescriptionRecord[] = [
  {
    name: "accessory basal amygdaloid nucleus",
    anatomical: { text: "The accessory basal (basomedial companion) amygdaloid nucleus — a basolateral-complex division medial to the basal nucleus, pyramidal-and-granular architecture receiving heavy cortical input and projecting through the ventral amygdalofugal pathway.", citations: [mai("193~209, 215, 221~233, 429")] },
    functional: { text: "Object-affect association: pairing sensory identity with emotional significance en route to orbitofrontal value systems.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "accumbens nucleus, central part",
    anatomical: { text: "The nucleus accumbens' central (core-like) part — the ventral striatum's central sector at the caudate-putamen junction beneath the anterior commissure, interfacing limbic input with motor output.", citations: [mai("45, 49")] },
    functional: { text: "Dopamine's reward epicentre: incentive salience and drug-dependence machinery in the core subregion.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "accumbens nucleus, medial part",
    anatomical: { text: "The accumbens' medial (shell-like) part — the ventromedial sector abutting the septum and diagonal band, the 'shell' of modern parcellation with distinct histochemistry and extended-amygdala continuities.", citations: [mai("203~211, 217, 229, 233, 407~411, 25, 65")] },
    functional: { text: "The shell: hedonic 'liking' hotspots and aversion escape circuitry — the affective gate of ventral striatum.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "amygdaloid island (extended amygdala)",
    anatomical: { text: "The amygdaloid island of the extended amygdala — cell bridges (including the interstitial nucleus of the posterior limb of the anterior commissure) linking the centromedial amygdala to the bed nucleus of the stria terminalis along the stria's course.", citations: [maiNom("AI")] },
    functional: { text: "One functional continuum: amygdala and bed nucleus share fear-and-anxiety circuitry along these bridges.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "anterior amygdaloid area",
    anatomical: { text: "The anterior amygdaloid area — the diffuse cortical-cell field at the amygdala's rostral pole, between piriform cortex and the lateral nucleus.", citations: [mai("209 37, 55~59, 82, 84")] },
  },
  {
    name: "anterior cortical amygdaloid nucleus, dorsal part",
    anatomical: { text: "The dorsal part of the anterior cortical amygdaloid nucleus — superficial allocortex of the amygdala's anterodorsal rim, primary olfactory-amygdaloid territory.", citations: [maiNom("ACoD")] },
  },
  {
    name: "anterior hypothalamic area",
    anatomical: { text: "The anterior hypothalamic area — the hypothalamus' forward zone above and behind the chiasm, continuous with the preoptic region; thermoregulation's heat-defence field among its diffuse nuclei.", citations: [maiNom("AHA")] },
    functional: { text: "Heat-dissipation trigger zone and parasympathetic-favouring anterior hypothalamus (with the preoptic field).", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "anterior medial preoptic nucleus",
    anatomical: { text: "The anterior medial preoptic nucleus — the preoptic area's medial cell column, sexually dimorphic territory (the SDN's neighborhood) of the hypothalamus' rostral pole.", citations: [mai("203, 205, 209")] },
  },
  {
    name: "anterior olfactory nucleus (retrobulbar region)",
    anatomical: { text: "The anterior olfactory nucleus — the scattered cell mass along the olfactory peduncle (the 'retrobulbar' region), relaying bulb output both onward (piriform, entorhinal) and across (through the anterior commissure's olfactory limb).", citations: [mai("52, 151~167 241~299")] },
  },
  {
    name: "anterior perforated substance",
    anatomical: { text: "The anterior perforated substance is the basal surface's speckled field behind the olfactory trigone — pierced by striate (lenticulostriate) arteries, underlain by the ventral striatum and nucleus accumbens, and part of the olfactory cortex's territory.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "anterior ventrolateral thalamic nucleus",
    anatomical: { text: "The ventrolateral thalamic nucleus' anterior sector (VLA) — the pallidal-receiving part of the motor thalamus, over the cerebellar-receiving posterior division.", citations: [maiNom("VLA")] },
    functional: { text: "The basal ganglia's thalamic mouth: pallidal output exits to cortex through here — the surgical target neighbourhood of tremor.", citations: [gaz("ch. 8, Action")] },
  },
  {
    name: "anterior ventrolateral thalamic nucleus, internal part",
    anatomical: { text: "The internal (medial) part of VLA — the subdivision nearest the internal medullary lamina within the pallidal-receiving sector.", citations: [maiNom("VLAI")] },
  },
  {
    name: "basolateral amygdaloid nucleus, intermediate part",
    anatomical: { text: "The basolateral amygdaloid nucleus' intermediate part (BLI) — the mid subdivision of the lateral-basolateral complex, cortical-input rich, pyramidal-cell architecture.", citations: [maiNom("BLI")] },
  },
  {
    name: "basolateral amygdaloid nucleus, ventrolateral part",
    anatomical: { text: "The basolateral complex' ventrolateral part (BLVL) — the lower-lateral subdivision adjoining the capsula extrema and temporal horn.", citations: [maiNom("BLVL")] },
  },
  {
    name: "basomedial amygdaloid nucleus",
    anatomical: { text: "The basomedial (accessory basal) amygdaloid nucleus as a group entry — the medial basolateral divisions receiving cortical association input and feeding emotional salience into ventral striatum and prefrontal cortex.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "basomedial amygdaloid nucleus, dorsolateral part",
    anatomical: { text: "The basomedial nucleus' dorsolateral subdivision (BMDL) — the upper-lateral sector of the accessory basal complex, adjoining the lateral nucleus' ventral margin within the basolateral amygdaloid architecture.", citations: [maiNom("BMDL")] },
  },
  {
    name: "basomedial amygdaloid nucleus, ventromedial part",
    anatomical: { text: "The basomedial nucleus' ventromedial subdivision (BMVM), toward the corticomedial boundary.", citations: [maiNom("BMVM")] },
  },
  {
    name: "bed nucleus of the stria terminalis, central division",
    anatomical: { text: "The bed nucleus of the stria terminalis' central division (BSTC) — the centromedial-amygdala-continuation around the stria's course; CRH-rich anxiety territory.", citations: [maiNom("BSTC")] },
    functional: { text: "Sustained anxiety's seat (versus the amygdala's phasic fear) in the extended-amygdala model.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "bed nucleus of the stria terminalis, ventral division",
    anatomical: { text: "The bed nucleus' ventral division (BSTV) — the subcommissural sector joining accumbens-shell and hypothalamic circuitry.", citations: [maiNom("BSTV")] },
  },
  {
    name: "capsule of red nucleus",
    anatomical: { text: "The red nucleus' capsule — the fibre envelope of crossed superior-cerebellar-peduncle fibres converging around the nucleus.", citations: [mai("239, 241, 245, 247, 251, 420")] },
  },
  {
    name: "central amygdaloid nucleus",
    anatomical: { text: "The central amygdaloid nucleus (Ce) — the centromedial complex's output hub, GABAergic striatal-like cells dispatching autonomic and behavioural fear responses to hypothalamus and brainstem.", citations: [gaz("ch. 10, Emotion")] },
    functional: { text: "Fear's executor: autonomic outflow (heart, breathing, freeze) organised through its medial division.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "central amygdaloid nucleus, medial part",
    anatomical: { text: "The central nucleus' medial division (CeM) — the output-specific sector projecting to brainstem autonomic centres.", citations: [mai("221, 223, 227, 229, 233")] },
  },
  {
    name: "centromedian thalamic nucleus",
    anatomical: { text: "The centromedian nucleus — the intralaminar complex's largest member, nested in the internal medullary lamina; part of the diffuse thalamic system with striatal and cortical projections.", citations: [maiNom("CM")] },
    functional: { text: "Arousal-and-integration intralaminar relay; classic target of pallidotomies and DBS leads for tremor and dystonia.", citations: [gaz("ch. 8, Action")] },
  },
  {
    name: "commissural nucleus",
    anatomical: { text: "The commissural nucleus of the medial temporal region — the small cell group at the hippocampal commissure's neighborhood named in the atlas nomenclature.", citations: [mai("229, 233, 241")] },
  },
  {
    name: "cucullaris nucleus",
    anatomical: { text: "The cucullaris nucleus — the brainstem cell group at the spinomedullary junction associated with the cucullaris (trapezius-sternocleidomastoid) musculature's ancestral territory.", citations: [mai("229~239, 419, 420")] },
  },
  {
    name: "cuneiform nucleus",
    anatomical: { text: "The cuneiform nucleus — the midbrain tegmentum's wedge of reticular cells beneath the inferior colliculus, part of the mesencephalic locomotor and arousal systems.", citations: [mai("281, 283")] },
  },

  {
    name: "diffuse insular claustrum",
    anatomical: { text: "The diffuse insular claustrum — the claustrum's scattered-cell extension toward the insular cortex, the 'diffuse' part of the claustral complex blurring into extreme-capsule fibre traffic.", citations: [mai("179~233")] },
  },
  {
    name: "dorsal claustrum",
    anatomical: { text: "The dorsal claustrum — the claustrum's principal (dorsal) slab between putamen and insula, the near-universally-connected thin grey sheet.", citations: [mai("203~223, 229, 233, 245")] },
  },
  {
    name: "dorsal hypothalamic nucleus",
    anatomical: { text: "The dorsal hypothalamic nucleus — a small diffuse cell field on the hypothalamus' dorsal margin above the ventromedial nucleus.", citations: [mai("203, 205")] },
  },
  {
    name: "dorsal raphe nucleus",
    anatomical: { text: "The dorsal raphe nucleus — the midbrain's principal serotonin field astride the periaqueductal grey, seeding the ascending serotonergic system to cortex and striatum.", citations: [mai("275, 277")] },
    functional: { text: "Serotonin's forebrain fountainhead: mood, sleep and impulsivity pharmacology all pass through its projections.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "dorsal tegmental nucleus",
    anatomical: { text: "The dorsal tegmental nucleus — a tegmental cell group of the limbic-midbrain circuitry (part of the mammillary-tegmental loop of the Limicz circuitry), connected with mammillary bodies and habenula.", citations: [mai("281, 283")] },
  },
  {
    name: "dorsomedial hypothalamic nucleus, compact part",
    anatomical: { text: "The dorsomedial hypothalamic nucleus' compact part — the dense core of the DMH, a circadian-and-metabolic relay between the suprachiasmatic clock and feeding/autonomic outputs.", citations: [mai("217, 429, 430")] },
  },
  {
    name: "entopeduncular nucleus",
    anatomical: { text: "The entopeduncular nucleus — the internal pallidal segment's continuation into the hypothalamus' field (the primate internal segment's caudal part), a pallidal output station beside the capsule.", citations: [mai("223, 227")] },
  },
  {
    name: "external globus pallidus",
    anatomical: { text: "The external segment of the globus pallidus — the pale medial companion of the putamen, the indirect pathway's central relay linked to the subthalamic nucleus by the subthalamic fascicle.", citations: [mai("54, 55, 179~251, 406, 410, 411 223 95, 96, 97, 127~151")] },
    functional: { text: "The brake-amplifier of action selection: pallidosubthalamic inhibition lets STN excite output nuclei.", citations: [gaz("ch. 8, Action")] },
  },
  {
    name: "fundus region of caudate nucleus",
    anatomical: { text: "The caudate nucleus' fundus — the transitional zone where head turns to body at the foramen of Monro's level, blending into ventral striatum below.", citations: [mai("410")] },
  },
  {
    name: "fundus striati",
    anatomical: { text: "The fundus striati — the striatum's fund (base), the accumbens-continuity zone where caudate, putamen and nucleus accumbens merge beneath the anterior commissure.", citations: [mai("25, 82, 83")] },
  },
  {
    name: "great terminal island",
    anatomical: { text: "The great terminal island — a named cell island of the striatum's ventral territory (one of the terminal islands scattered through the fundus striati and tubercular region).", citations: [mai("179~199")] },
  },
  {
    name: "head of caudate nucleus",
    anatomical: { text: "The caudate head — the large rounded mass bulging into the lateral ventricle's frontal horn, fused with the putamen below; its atrophy is Huntington's signature.", citations: [maiNom("HCd")] },
    functional: { text: "Associative striatum: prefrontal loops for goals and working memory pass through it.", citations: [gaz("ch. 8, Action")] },
  },
  {
    name: "horizontal limb of the diagonal band",
    anatomical: { text: "The horizontal limb of the diagonal band nucleus — the cholinergic septo-diagonal cell group running medially from the medial septum toward the amygdala, part of the basal forebrain's memory-critical cholinergic projection system.", citations: [mai("191, 193, 428, 429")] },
    functional: { text: "Basal forebrain cholinergics: hippocampal and cortical attention-memory modulation; early Alzheimer degeneration's home.", citations: [gaz("ch. 9, Memory")] },
  },
  {
    name: "indusium griseum",
    anatomical: { text: "The indusium griseum is the thin grey veil on the corpus callosum's dorsal surface — the hippocampus' vestigial supracallosal continuation, streaked by the medial and lateral longitudinal striae.", citations: [mai("149~247, 257, 277, 289, 293~301")] },
  },
  {
    name: "inferior olive",
    anatomical: { text: "The inferior olivary complex — the medulla's folded grey lamina sending climbing fibres to every Purkinje cell of the cerebellum (one-to-one, the most powerful synapses in the CNS).", citations: [mai("57, 82")] },
    functional: { text: "Cerebellar error-and-timing teacher: olivary oscillation paces motor learning; hypertrophy here follows dentate lesions.", citations: [gaz("ch. 8, Action")] },
  },
  {
    name: "inferior pulvinar nucleus, dorsal part",
    anatomical: { text: "The inferior pulvinar's dorsal part (IDPul) — the pulvinar's visual-association quadrant adjoining the lateral geniculate complex.", citations: [mai("275, 277, 281, 283, 425, 426 96")] },
    functional: { text: "Visual attention's thalamic gate: pulvinar filtering of saliency to occipito-parietal cortex.", citations: [gaz("ch. 7, Attention")] },
  },
  {
    name: "inferior pulvinar nucleus, ventral p",
    anatomical: { text: "The inferior pulvinar's ventral part (IVPul) — the retinotopically organised visual quadrant receiving superior-colliculus and cortical input.", citations: [maiNom("IVPul")] },
  },
  {
    name: "interfascicular nucleus",
    anatomical: { text: "The interfascicular nucleus — a midline raphe-adjacent cell group between the oculomotor nuclei, serotonergic limb of the raphe system.", citations: [mai("253, 257, 259")] },
  },
  {
    name: "internal globus pallidus",
    anatomical: { text: "The internal segment of the globus pallidus — the basal ganglia's output nucleus: GABAergic tonic inhibition through the lenticular fasciculus and ansa lenticularis to the ventrolateral thalamus.", citations: [mai("54, 55, 209~241, 406~411")] },
    functional: { text: "The brake itself: DBS here (GPi) is established therapy for Parkinson's and dystonia.", citations: [gaz("ch. 8, Action")] },
  },
  {
    name: "interthalamic adhesion",
    anatomical: { text: "The interthalamic adhesion (massa intermedia) — the grey bridge across the third ventricle joining the paired thalami when present (a variable human feature).", citations: [mai("223, 227")] },
  },
  {
    name: "lateral amygdaloid nucleus, dorsal anterior part",
    anatomical: { text: "The lateral amygdaloid nucleus' dorsal anterior part (LaDA) — the thalamo-cortical input gateway of the fear-conditioning circuit's first amygdaloid station.", citations: [mai("215, 217, 221")] },
    functional: { text: "Where tone and shock meet: LTP in the lateral nucleus is fear conditioning's cellular substrate.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "lateral amygdaloid nucleus, dorsomedial part",
    anatomical: { text: "The lateral amygdaloid nucleus' dorsomedial subdivision (LaDM) — the medial-dorsal sector of the lateral complex between the dorsal anterior and ventral parts.", citations: [mai("215")] },
  },
  {
    name: "lateral amygdaloid nucleus, ventral part",
    anatomical: { text: "The lateral nucleus' ventral subdivision (LaV), adjoining the basal complex.", citations: [mai("221")] },
  },
  {
    name: "lateral dorsal thalamic nucleus",
    anatomical: { text: "The lateral dorsal nucleus — an anterior-nucleus-group thalamic member over the pulvinar's front, limbic (cingulate/parahippocampal) connections and spatial-navigation associations.", citations: [mai("57, 82")] },
  },
  {
    name: "limitans nucleus",
    anatomical: { text: "The limitans nucleus — the thalamus' thin marginal shell at the pulvinar's rim (with the suprageniculate complex), multisensory and tectal-linked.", citations: [mai("265, 269, 271, 275, 406, 423-425")] },
  },
  {
    name: "locus coeruleus",
    anatomical: { text: "The locus coeruleus — the pontine's small blue-spot nucleus beside the fourth ventricle: the brain's sole noradrenaline field, projecting axons near-universally through forebrain and cord.", citations: [mai("83")] },
    functional: { text: "Global gain control: arousal, attention and stress signalling from ~50,000 neurons; its degeneration colours Alzheimer's and Parkinson pathology.", citations: [gaz("ch. 7, Attention")] },
  },

  {
    name: "medial amygdaloid nucleus",
    anatomical: { text: "The medial amygdaloid nucleus — the corticomedial complex's main member, chemosensory (olfactory-pheronome) territory with heavy hypothalamic projections.", citations: [mai("227, 229, 233, 235")] },
    functional: { text: "Pheromonal-social processing: reproductive and defensive social behaviour via hypothalamic circuits.", citations: [gaz("ch. 13, Social Cognition")] },
  },
  {
    name: "medial caudate nucleus",
    anatomical: { text: "The caudate nucleus' medial (ventral-facing) division toward the ventral striatum's boundary.", citations: [maiNom("CdM")] },
  },
  {
    name: "medial geniculate nucleus, dorsal posterior part",
    anatomical: { text: "The medial geniculate body's dorsal posterior part (MGDP) — the auditory thalamus' dorsal division's rear sector, belt-and-parabelt-associated rather than core-projecting.", citations: [mai("271")] },
  },
  {
    name: "medial geniculate nucleus, limitans part",
    anatomical: { text: "The medial geniculate's limitans part (MGLi) — the marginal shell sector at the thalamus' rim, multisensory associations.", citations: [mai("265, 269, 271")] },
  },
  {
    name: "medial geniculate nucleus, parvocellular part",
    anatomical: { text: "The medial geniculate's parvocellular part (MGPC) — the small-celled division associated with complex-sound (non-core) thalamocortical channels.", citations: [mai("265")] },
  },
  {
    name: "medial mammillary nucleus, lateral part",
    anatomical: { text: "The medial mammillary nucleus' lateral part (ML) — the mammillary body's principal nuclear mass's lateral division, the Papez circuit's relay core.", citations: [mai("223, 227, 430, 431")] },
  },
  {
    name: "medial preoptic nucleus",
    anatomical: { text: "The medial preoptic nucleus — the preoptic area's medial cell mass, sexually dimorphic reproductive-behaviour centre (the male-dimorphic nucleus' region) and thermoregulatory sleep gate's neighbourhood.", citations: [mai("191, 193, 197, 199, 203, 205, 409, 428")] },
  },
  {
    name: "medial pulvinar nucleus",
    anatomical: { text: "The medial pulvinar nucleus — the pulvinar's medial quadrants, limbic-and-association linked (cingulate, parietal, temporal), enlarged in the human thalamus.", citations: [mai("426 410")] },
    functional: { text: "Integration-and-salience pulvinar: its lesions produce attentional neglect and memory-linked visual disturbances.", citations: [gaz("ch. 7, Attention")] },
  },
  {
    name: "medial septal nucleus",
    anatomical: { text: "The medial septal nucleus — the basal forebrain's cholinergic-GABAergic pacemaker for the hippocampal theta rhythm, septo-hippocampal cable's origin.", citations: [mai("197, 199, 203, 205, 209, 211, 215, 217, 435 230, 407, 435")] },
    functional: { text: "Theta's pacemaker: its inactivation flattens hippocampal theta and wrecks encoding.", citations: [gaz("ch. 9, Memory")] },
  },
  {
    name: "(ventral anterior nucleus)",
    anatomical: { text: "The ventral anterior thalamic nucleus — the motor thalamus' foremost member (bracketed in the index to mark its group entry), receiving pallidal and nigral output for premotor and prefrontal dispatch.", citations: [maiNom("VA")] },
  },
  {
    name: "median preoptic nucleus",
    anatomical: { text: "The median preoptic nucleus — the thin preoptic sheet at the third ventricle's anterior wall (OVLT's neighbour), the thermoregulatory and thirst integration hub.", citations: [mai("193")] },
  },
  {
    name: "dorsomedial part",
    anatomical: { text: "An orphaned division name (abbreviation VMHDM, 'dorsomedial part') — evidently the ventromedial hypothalamic nucleus' dorsomedial subdivision whose parent name was truncated in the index. Held pending A11 parent resolution; the parenthood is not guessed.", citations: [maiNom("VMHDM")] },
  },
  {
    name: "mediodorsal thalamic nucleus, magnocellular part",
    anatomical: { text: "The mediodorsal nucleus' magnocellular part (MDMC) — the medial-dorsal thalamus' limbic sector projecting to orbitofrontal cortex (olfactory associations included).", citations: [maiNom("MDMC")] },
  },
  {
    name: "mediodorsal thalamic nucleus, paralamellar part",
    anatomical: { text: "The mediodorsal nucleus' paralamellar part (MDPL) — the sector laminated against the internal medullary lamina, projecting to dorsolateral prefrontal cortex (the working-memory thalamus).", citations: [maiNom("MDPL")] },
  },
  {
    name: "mediolateral pulvinar nucleus",
    anatomical: { text: "The mediolateral pulvinar nucleus — the pulvinar's mediolateral quadrant between medial and inferior divisions.", citations: [mai("275, 277, 281, 283, 287, 425, 426 31 414")] },
  },
  {
    name: "microcellular tegmental nucleus",
    anatomical: { text: "The microcellular tegmental nucleus — a tiny-celled tegmental group beside the dorsal raphe complex, named in the atlas nomenclature.", citations: [mai("277")] },
  },
  {
    name: "nucleus of the diagonal band",
    anatomical: { text: "The nucleus of the diagonal band (of Broca) — the vertical and horizontal limb cholinergic cell groups along Broca's diagonal band, basal forebrain's septo-hippocampal projection system member.", citations: [mai("53, 435")] },
  },
  {
    name: "olfactory tubercle",
    anatomical: { text: "The olfactory tubercle — the striatum's ventral olfactory field on the basal surface (part of ventral striatum), island-of-Calleja studded, receiving bulb input directly.", citations: [mai("52, 53, 175~205")] },
    functional: { text: "Olfactory striatum: odour-valence reward processing at smell's striatal gate.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "parabigeminal nucleus",
    anatomical: { text: "The parabigeminal nucleus — a small pretectal-neighbourhood cell group cholinergically linked to the superior colliculus (the avian isthmo-optic system's mammalian cousin).", citations: [mai("287")] },
  },
  {
    name: "parafascicular thalamic nucleus",
    anatomical: { text: "The parafascicular nucleus — the intralaminar complex's caudal member (centromedian's companion), embracing the fasciculus retroflexus, diffusely connected with striatum and cortex.", citations: [mai("245~263, 420-423 232, 233, 234, 235, 238, 239")] },
  },
  {
    name: "paraoptic nucleus",
    anatomical: { text: "The paraoptic nucleus — a small hypothalamic cell group beside the optic chiasm's dorsum.", citations: [mai("215")] },
  },
  {
    name: "paraventricular hypothalamic nucleus, dorsal part",
    anatomical: { text: "The paraventricular nucleus' dorsal part (PaD) — the hypothalamic PVN's magnocellular-and-parvocellular field's dorsal sector: oxytocin/vasopressin magnocellular output and autonomic (sympathetic, stress-axis) parvocellular control.", citations: [maiNom("PaD")] },
    functional: { text: "The neuroendocrine choke point: HPA-axis activation (CRH) and pituitary dispatch.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "paraventricular thalamic nucleus",
    anatomical: { text: "The paraventricular thalamic nucleus — the midline thalamus' rostral member along the ventricle's roof, stress-and-arousal midline relay to prefrontal and limbic cortex.", citations: [mai("215~259, 418-423")] },
  },

  {
    name: "periaqueductal gray",
    anatomical: { text: "The periaqueductal grey — the cell-rich sleeve around the cerebral aqueduct, columned (dorsomedial, lateral, ventrolateral) into behaviourally distinct fields wiring limbic forebrain to autonomic brainstem.", citations: [maiNom("PAG")] },
    functional: { text: "The survival-switchboard: opiate analgesia (stimulation), fear-freeze, laryngeal vocalization and micturition control live here.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "peripeduncular area",
    anatomical: { text: "The peripeduncular area — the cell zone hugging the cerebral peduncle's lateral face at the medial geniculate's margin, multisensory tegmental-thalamic transition territory.", citations: [mai("259, 263, 265, 269, 422, 423 402, 409-412")] },
  },
  {
    name: "periventricular nucleus",
    anatomical: { text: "The periventricular nucleus — the thin hypothalamic cell sheet along the third ventricle's wall, neurosecretory-and-autonomic regulation with somatostatin and CRH populations.", citations: [mai("209, 211, 215, 217, 409")] },
  },
  {
    name: "posterior cortical amygdaloid nucleus",
    anatomical: { text: "The posterior cortical amygdaloid nucleus — the amygdala's posterodorsal superficial allocortex, olfactory-association rim of the cortical amygdaloid nuclei.", citations: [maiNom("PCo")] },
  },
  {
    name: "posterior ventrolateral thalamic nucleus, internal part",
    anatomical: { text: "The ventrolateral nucleus' posterior (cerebellar-receiving) division's internal part (VLPI) — the deep-sensory and cerebellar relay sector for the motor thalamus.", citations: [maiNom("VLPI")] },
  },
  {
    name: "prepiriform claustrum",
    anatomical: { text: "The prepiriform claustrum — the claustral complex's anterior (olfactory-associated) part beneath the piriform cortex.", citations: [mai("161~191")] },
  },
  {
    name: "pretectal area",
    anatomical: { text: "The pretectal area — the cell field rostral to the superior colliculus at the thalamus' edge: the pupillary light reflex's integrator (with olivary pretectal nucleus) and visual-motor transition station.", citations: [mai("265, 269, 271, 275, 424, 425")] },
    functional: { text: "Light-reflex wiring: pretectal-to-Edinger-Westphal decussations (posterior commissure) make both pupils constrict from one eye's light.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "putamen",
    anatomical: { text: "The putamen is the striatum's large lateral egg — between external capsule and globus pallidus, fused with the caudate head below the capsule's anterior limb; neostriatum's motor-dominant division with somatotopic maturation.", citations: [mai("23, 52-57, 78-80, 151~277, 405-407, 411, 436")] },
    functional: { text: "Skeletal-motor selection's hub: dopamine loss in its posterior half IS Parkinson's motor signature; lateral-edge lesions join hemiballism's circuit.", citations: [gaz("ch. 8, Action")] },
  },
  {
    name: "red nucleus",
    anatomical: { text: "The red nucleus — the midbrain tegmentum's iron-pigmented round nucleus, magnocellular (rubrospinal) caudally and parvocellular (olivary-projecting) rostrally, wrapped in crossed cerebellar fibres.", citations: [mai("24, 56, 57, 82-84, 245, 406, 407, 409, 438")] },
    functional: { text: "In humans the parvocellular olivary limb dominates motor learning; lesions contribute to tremor and Benedikt's syndrome with third-nerve involvement.", citations: [gaz("ch. 8, Action")] },
  },
  {
    name: "reticular thalamic nucleus",
    anatomical: { text: "The reticular thalamic nucleus — the GABAergic shell sheathing the thalamus' lateral face, gating every thalamocortical line and pacing sleep spindles and absence-spike rhythms.", citations: [mai("56-59, 215~287, 405, 406, 417~426")] },
    functional: { text: "The thalamus' doorman: its oscillations are sleep-spindle and absence-epilepsy physiology.", citations: [gaz("ch. 14, Consciousness and Free Will")] },
  },
  {
    name: "rostral linear nucleus",
    anatomical: { text: "The rostral linear nucleus — a midline (raphe) serotonergic cell group at the interpeduncular fossa's rostral rim.", citations: [mai("245, 253, 257, 259")] },
  },
  {
    name: "septum pellucidum",
    anatomical: { text: "The septum pellucidum is the twin-sheet translucent membrane between the lateral ventricles' frontal horns, hanging from the corpus callosum's body to the fornix's body.", citations: [mai("53, 173")] },
  },
  {
    name: "suprageniculate nucleus",
    anatomical: { text: "The suprageniculate nucleus — the lateral thalamus' marginal shell above the medial geniculate, multisensory (pain-attention, auditory-startle-linked) relay.", citations: [mai("257, 271, 275, 424")] },
  },
  {
    name: "supraoptic nucleus",
    anatomical: { text: "The supraoptic nucleus — the magnocellular neurosecretory nucleus straddling the optic tract: vasopressin (and some oxytocin) neurons dispatching axons down the infundibulum to the posterior pituitary.", citations: [mai("191~205, 407, 409, 428, 429")] },
    functional: { text: "Water balance's endocrine switch: osmosensory neurons firing vasopressin into the bloodstream.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "supraoptic nucleus, ventromedial part",
    anatomical: { text: "The supraoptic nucleus' ventromedial subdivision (SOVM) at the chiasm's rear.", citations: [mai("209, 211, 215, 429, 430")] },
  },
  {
    name: "tectum of midbrain",
    anatomical: { text: "The midbrain tectum — the quadrigeminal 'roof': superior colliculi (gaze maps) above, inferior colliculi (auditory integration) below.", citations: [mai("58, 82-84")] },
  },
  {
    name: "thalamus",
    anatomical: { text: "The thalamus — the paired ovoid diencephalic nuclear mass flanking the third ventricle: a dozen relay, association and intralaminar nuclei sheathed in medullary laminae and the reticular shell, the obligatory gate between most of the world and cortex.", citations: [mai("20-23, 81, 83, 84, 436")] },
    functional: { text: "Relay-and-gate of cortex: every sensory stream (except smell) and every cerebellar/basal-ganglia loop passes thalamic nuclei that also pace arousal and attention.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "tubercular terminal islands",
    anatomical: { text: "The tubercular terminal islands — the cell islands of the olfactory tubercle's striatal field (Calleja-complex-adjacent terminal clusters).", citations: [mai("179~199")] },
  },
  {
    name: "tuberomammillary nucleus",
    anatomical: { text: "The tuberomammillary nucleus — the hypothalamus' histamine field along the mammillary bodies' upper rim, the brain's sole histamine projection system.", citations: [mai("215, 217, 221, 223, 407, 430, 431")] },
    functional: { text: "Histamine's wakefulness system: antihistamine drowsiness is its pharmacological fingerprint.", citations: [gaz("ch. 14, Consciousness and Free Will")] },
  },
  {
    name: "ventral claustrum",
    anatomical: { text: "The ventral claustrum — the claustral complex's ventral (endopiriform) division beneath the anterior perforated substance.", citations: [mai("175~245")] },
  },
  {
    name: "ventral pallidum",
    anatomical: { text: "The ventral pallidum — the ventral striatum's pallidal partner beneath the accumbens (the 'VGP' of the index), reward-and-motivation output station of the mesolimbic loop.", citations: [mai("187~245")] },
    functional: { text: "Hedonic hotspots and motivation's output gate: accumbens → ventral pallidum is addiction circuitry's final common path.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "ventral putamen",
    anatomical: { text: "The ventral putamen — the striatum's ventral division blending into accumbens and tubercle (limbic striatum).", citations: [mai("217~251")] },
  },
  {
    name: "ventroanterior thalamic nucleus, magnocellular part",
    anatomical: { text: "The ventroanterior nucleus' magnocellular part (VAMC) — the medial sector of the pallidal-receiving motor thalamus.", citations: [maiNom("VAMC")] },
  },
  {
    name: "ventrolateral thalamic nucleus",
    anatomical: { text: "The ventrolateral nucleus — the motor thalamus' core: cerebellar (posterior division) and pallidal (anterior division) inputs converging for premotor and motor cortex dispatch.", citations: [mai("56, 57, 229, 405, 406, 410, 435")] },
    functional: { text: "Tremor's thalamic address: VL/VIM is the stereotactic target in Parkinsonian and essential tremor.", citations: [gaz("ch. 8, Action")] },
  },
  {
    name: "ventroposterior thalamic nucleus, parvicellular part",
    anatomical: { text: "The ventroposterior nucleus' parvicellular part (VPPC) — the small-celled medial sector carrying gustatory and visceral sensation to insular cortex.", citations: [maiNom("VPPC")] },
  },
  {
    name: "zona incerta",
    anatomical: { text: "The zona incerta — the thalamus' 'zone of uncertainty' beneath it, a diffuse multisensory-autonomic nucleus wedged between thalamic fasciculus and subthalamus, sleep-and-visceral integrator.", citations: [mai("215~239, 245~259, 406, 418-422, 435")] },
  },
  {
    name: "zona incerta, ventral part",
    anatomical: { text: "The zona incerta's ventral division (ZIV), toward the cerebral peduncle.", citations: [mai("241")] },
  },
];
