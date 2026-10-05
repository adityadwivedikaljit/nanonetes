// packages/mindlink/records/structures-a8.ts — Wave A8: nuclei & subcortical
// gray II of the Mai 919-index (101 records) — the amygdaloid and striatal
// remainder, anterior/midline thalamic groups, geniculate bodies, pulvinar
// divisions, hypothalamic field, VTA dopamine complex, habenula and pineal.
// Bhashya citation law as in A2.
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

export const structuresA8: readonly StructureDescriptionRecord[] = [
  {
    name: "accumbens nucleus",
    anatomical: { text: "The nucleus accumbens is the ventral striatum's hallmark — the gyrus-shaped striatal mass at the caudate-putamen junction beneath the anterior commissure, split into core (central) and shell (medial) subregions with distinct connectivities.", citations: [mai("409")] },
    functional: { text: "Reward, motivation and dependence's striatal epicentre: dopamine arrives from the VTA and behaviour's incentive value is computed here.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "accumbens nucleus, lateral part",
    anatomical: { text: "The accumbens' lateral (core-adjacent) part (AcL) — the dorsolateral sector facing the striatum's fundus.", citations: [mai("265~287, 424-426")] },
  },
  {
    name: "amygdala",
    anatomical: { text: "The amygdala as a group entry — the almond-shaped nuclear complex of the medial temporal pole: basolateral (cortical-input), centromedial (output) and cortical-medial (chemosensory) divisions overlying and fused with the uncus.", citations: [mai("26, 27, 54-57, 78-80, 239~251, 407, 435 197, 199, 435")] },
    functional: { text: "Threat-and-significance evaluation: fear conditioning's essential substrate, emotional salience tagging of memory, and autonomic alarm orchestration; Urbach–Wiethe calcification renders fearlessness.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "anterior (oral) pulvinar nucleus",
    anatomical: { text: "The anterior (oral) pulvinar nucleus (APul) — the pulvinar's foremost sector adjoining the lateral geniculate complex, somatosensory-linked (with VPM's neighbourhood).", citations: [maiNom("APul")] },
  },
  {
    name: "anterior cortical amygdaloid nucleus",
    anatomical: { text: "The anterior cortical amygdaloid nucleus — the amygdala's anterodorsal superficial allocortex, primary olfactory-amygdaloid cortex receiving bulb input directly.", citations: [mai("203~214 221, 223, 227")] },
  },
  {
    name: "anterior cortical amygdaloid nucleus, ventral part",
    anatomical: { text: "The anterior cortical amygdaloid nucleus' ventral part (ACoV) at the orbitofrontal-piriform junction.", citations: [mai("209, 211, 215 227 39")] },
  },
  {
    name: "anterior lateral preoptic nucleus",
    anatomical: { text: "The anterior lateral preoptic nucleus — the preoptic field's lateral-anterior cell group, sleep-onset (VLPO-neighbourhood) territory.", citations: [maiNom("ALPO")] },
  },
  {
    name: "the anterior commissure",
    anatomical: { text: "The interpeduncular segment of the anterior commissure (IPAC) — the commissure's fibre content crossing the third ventricle's anterior wall as it passes the interpeduncular region, named in the atlas's diencephalic plates.", citations: [maiNom("IPAC")] },
  },
  {
    name: "anterior olfactory nucleus, posterior part",
    anatomical: { text: "The anterior olfactory nucleus' posterior part (AOP) — the retrobulbar cell mass's rear division at the olfactory tract's root.", citations: [maiNom("AOP")] },
  },
  {
    name: "anterior thalamic nucleus",
    anatomical: { text: "The anterior thalamic nucleus (or nuclei: AV, AM, AD as a group) — the Papez circuit's thalamic relay between mammillary bodies (mammillothalamic tract) and cingulate cortex.", citations: [maiNom("ATh")] },
    functional: { text: "Episodic memory's thalamic relay: anterior-nuclear damage (with mammillary bodies) underlies diencephalic amnesia.", citations: [gaz("ch. 9, Memory")] },
  },
  {
    name: "anterior ventrolateral thalamic nucleus, external part",
    anatomical: { text: "VLA's external part (VLAE) — the lateral subdivision of the pallidal-receiving motor thalamus.", citations: [maiNom("VLAE")] },
  },
  {
    name: "anterodorsal thalamic nucleus",
    anatomical: { text: "The anterodorsal thalamic nucleus (AD) — the anterior group's dorsal member, head-direction-associated in comparative work and cingulate/retrosplenial-connected in humans.", citations: [maiNom("AD")] },
  },
  {
    name: "basolateral amygdaloid nucleus, paralaminar part",
    anatomical: { text: "The basolateral complex' paralaminar part (BLPL) — the small-celled rim beneath the lateral nucleus, expanded in humans and notable for adult neurogenesis claims.", citations: [maiNom("BLPL")] },
  },
  {
    name: "basolateral amygdaloid nucleus, ventromedial part",
    anatomical: { text: "The basolateral complex' ventromedial part (BLVM) — toward the corticomedial boundary at the uncus' depth.", citations: [maiNom("BLVM")] },
  },
  {
    name: "basomedial amygdaloid nucleus, centromedial part",
    anatomical: { text: "The basomedial nucleus' centromedial subdivision (BMCM) — the accessory basal complex' innermost sector toward the corticomedial boundary.", citations: [maiNom("BMCM")] },
  },
  {
    name: "basomedial amygdaloid nucleus, dorsomedial part",
    anatomical: { text: "The basomedial nucleus' dorsomedial subdivision (BMDM) toward the amygdaloid body's depth.", citations: [maiNom("BMDM")] },
  },
  {
    name: "bed nucleus of the stria terminalis",
    anatomical: { text: "The bed nucleus of the stria terminalis (BST) — the stria's encircling nuclear bed around the anterior commissure, the extended amygdala's forward pole; CRH-rich divisions wiring hypothalamic and autonomic stress output.", citations: [maiNom("BST")] },
    functional: { text: "Sustained anxiety's nucleus: its central division is anxiolytic drug-action and DBS-experiment territory.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "bed nucleus of the stria terminalis, medial division",
    anatomical: { text: "The BST's medial division (BSTM) — toward the third ventricle, hypothalamic-facing.", citations: [maiNom("BSTM")] },
  },
  {
    name: "body of caudate nucleus",
    anatomical: { text: "The caudate's body — the elongated segment along the lateral ventricle's floor between foramen of Monro and the atrium, tapering to the tail.", citations: [gaz("ch. 8, Action")] },
  },
  {
    name: "caudate nucleus",
    anatomical: { text: "The caudate nucleus is the striatum's arched medial member — head bulging into the frontal horn, body along the ventricle, tail to the amygdala — associative (and ventral) striatum driving goal-directed selection.", citations: [maiNom("Cd")] },
    functional: { text: "Prefrontal loops for planning and working memory; its dopamine modulation gates prefrontal function (and its head atrophies in Huntington's).", citations: [gaz("ch. 8, Action")] },
  },
  {
    name: "central amygdaloid nucleus, lateral part",
    anatomical: { text: "The central nucleus' lateral part (CeL) — the integrative input side of the fear-execution hub, where conditioning signals gate CeM output.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "central medial thalamic nucleus",
    anatomical: { text: "The central medial thalamic nucleus (CeMe) — a midline-intralaminar member beside the third ventricle's roof, arousal-and-pain modulation relay.", citations: [mai("223, 229, 233, 235, 239, 418-420")] },
  },
  {
    name: "claustrum",
    anatomical: { text: "The claustrum as a group entry — the thin grey sheet between putamen and insula (dorsal slab, ventral and prepiriform divisions, diffuse extensions), the brain's most widely connected cortex-per-unit-volume.", citations: [maiNom("Cl")] },
    functional: { text: "Proposed global coordinator of cortical states: stimulation abruptly impairs consciousness; its true role remains an open frontier.", citations: [gaz("ch. 14, Consciousness and Free Will")] },
  },
  {
    name: "compact insular claustrum",
    anatomical: { text: "The compact insular claustrum (CoCl) — the claustrum's dense principal slab facing the insula.", citations: [mai("167~241")] },
  },
  {
    name: "cuneiform area",
    anatomical: { text: "The cuneiform area — the midbrain tegmentum's cuneiform field (nucleus and surrounds), mesencephalic locomotor-region and arousal territory.", citations: [mai("275")] },
  },
  {
    name: "dentate nucleus",
    anatomical: { text: "The cerebellum's dentate nucleus — the largest deep cerebellar nucleus, a crumpled grey band whose hilum opens to the superior peduncle; neocerebellar output for planning and timing.", citations: [mai("60")] },
    functional: { text: "Its lesions give intention tremor, dysmetria and planning's cerebellar flatness.", citations: [gaz("ch. 8, Action")] },
  },

  {
    name: "diffuse pulvinar nucleus",
    anatomical: { text: "The diffuse pulvinar nucleus (DiPul) — the pulvinar's diffuse-cell component spread between its quadrants.", citations: [mai("424, 425, 426")] },
  },
  {
    name: "dorsal hypothalamic area",
    anatomical: { text: "The dorsal hypothalamic area — the diffuse zone capping the hypothalamus between the thalamus' underside and the dorsomedial nucleus.", citations: [mai("209, 215")] },
  },
  {
    name: "dorsal periventricular hypothalamic nucleus",
    anatomical: { text: "The dorsal periventricular hypothalamic nucleus (DPeH) — the periventricular sheet's dorsal sector along the ventricle's wall.", citations: [maiNom("DPeH")] },
  },
  {
    name: "dorsal superficial nucleus",
    anatomical: { text: "The dorsal superficial nucleus (DSF) — a superficial thalamic-shell cell group named in the atlas's pulvinar-margin nomenclature.", citations: [mai("410, 420~424, 436 406~412, 434")] },
  },
  {
    name: "dorsomedial hypothalamic nucleus",
    anatomical: { text: "The dorsomedial hypothalamic nucleus (DMH) — the circadian-and-metabolic relay of the hypothalamus' middle: suprachiasmatic output arrives, feeding, autonomic and stress outputs leave.", citations: [maiNom("DMH")] },
  },
  {
    name: "Edinger-Westphal nucleus",
    anatomical: { text: "The Edinger-Westphal nucleus — the oculomotor complex's visceral column dorsal to the third-nerve motor nuclei: preganglionic parasympathetic neurons for the ciliary ganglion.", citations: [mai("257, 259, 263, 265")] },
    functional: { text: "Pupillary constriction and accommodation's final common neurons — the light reflex's efferent origin.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "extended amygdala",
    anatomical: { text: "The extended amygdala — the functional-anatomical continuum joining centromedial amygdala to bed nucleus via the sublenticular cell bridges (the 'AI' islands' system term).", citations: [mai("203, 205")] },
    functional: { text: "Fear-and-anxiety as one circuit: phasic threat in the amygdala proper, sustained dread along its extension.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "fasciculosus nucleus",
    anatomical: { text: "The fasciculosus nucleus — the thalamic cell group named for its position among the medullary fascicles (beside the stria medullaris' thalamic course).", citations: [mai("215, 217, 221, 223, 227, 417-419")] },
  },
  {
    name: "fundus region of putamen",
    anatomical: { text: "The putamen's fundus — its ventral base blending into accumbens and tubercle below the anterior commissure.", citations: [mai("155~209, 406, 407")] },
  },
  {
    name: "globus pallidus",
    anatomical: { text: "The globus pallidus as a group entry — the pale medial member of the lentiform complex, external (indirect-pathway relay) and internal (output nucleus) segments, wired to subthalamus and motor thalamus.", citations: [mai("23, 56, 57, 79-81, 436")] },
    functional: { text: "The basal ganglia's tonic brake: pallidal output tones down thalamocortical drive until striatal selection disinhibits it.", citations: [gaz("ch. 8, Action")] },
  },
  {
    name: "habenula",
    anatomical: { text: "The habenula as a group entry — the epithalamic nuclei (medial and lateral) perched beside the pineal stalk on the third ventricle's roof, receiving stria medullaris input and dispatching through the fasciculus retroflexus.", citations: [mai("23")] },
    functional: { text: "Reward-punishment's thalamic switch: lateral habenula fires for omitted reward and drives aversion; depression physiology runs through it.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "H-field of Forel",
    anatomical: { text: "The H-field of Forel (field H, the tegmental field proper) — the prerubral grey where pallidal, cerebellar and tegmental fibres mingle beneath the thalamus.", citations: [mai("233")] },
  },
  {
    name: "hypothalamus",
    anatomical: { text: "The hypothalamus is the diencephalon's floor — a four-gram field of small nuclei around the third ventricle (preoptic to mammillary, periventricular to lateral) commanding the autonomic, endocrine and behavioural state of the body.", citations: [mai("24, 25, 54, 436")] },
    functional: { text: "Homeostasis' headquarters: temperature, thirst, feeding, circadian phase, stress axis, reproduction and the pituitary's dispatch all live here.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "inferior colliculus",
    anatomical: { text: "The inferior colliculus — the auditory tectum's paired dome: nearly every ascending auditory fibre synapses here before the brachium carries sound to the medial geniculate.", citations: [mai("275, 280, 281, 283, 287, 426")] },
    functional: { text: "Binaural integration and sound localization's midbrain hub; startle's auditory arm.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "inferior pulvinar nucleus",
    anatomical: { text: "The inferior pulvinar nucleus as a group entry — the pulvinar's visual quadrants (dorsal, ventral, intermediate) retinotopically and collicularly connected.", citations: [mai("277, 283, 287, 406, 424, 425")] },
  },
  {
    name: "inferior pulvinar nucleus, intermediate part",
    anatomical: { text: "The inferior pulvinar's intermediate part (ILPul) between its dorsal and ventral visual sectors.", citations: [mai("275, 277, 283, 287")] },
  },
  {
    name: "infundibular nucleus",
    anatomical: { text: "The infundibular (arcuate) nucleus — the median eminence's rim of small neurons: releasing-factor cells feeding the portal system (GnRH, dopamine's prolactin brake), the endocrine hypothalamus' dispatch desk.", citations: [mai("407, 409, 429, 430")] },
  },
  {
    name: "intergeniculate pulvinar nucleus",
    anatomical: { text: "The intergeniculate pulvinar nucleus (IGPul) — the field between the geniculate bodies at the pulvinar's base.", citations: [mai("271, 424")] },
  },
  {
    name: "interpeduncular nucleus",
    anatomical: { text: "The interpeduncular nucleus — the midline tegmental pit between the cerebral peduncles, receiving the fasciculus retroflexus (habenular output) and feeding limbic-midbrain circuitry.", citations: [mai("154, 156, 160, 251~265 199, 203")] },
  },
  {
    name: "lateral amygdaloid nucleus",
    anatomical: { text: "The lateral amygdaloid nucleus as a group entry — the basolateral complex's largest member and the amygdala's sensory gateway, thalamo- and cortico-afferented for conditioning.", citations: [mai("193~227, 407, 408, 411")] },
  },
  {
    name: "lateral amygdaloid nucleus, dorsal lateral part",
    anatomical: { text: "The lateral nucleus' dorsal lateral subdivision (LaDL) — the upper-outer sector of the amygdala's sensory gateway.", citations: [mai("211, 215, 217")] },
  },
  {
    name: "lateral amygdaloid nucleus, intermediate part",
    anatomical: { text: "The lateral nucleus' intermediate subdivision (LaI) between dorsal and ventral parts.", citations: [mai("215, 221")] },
  },
  {
    name: "lateral caudate nucleus",
    anatomical: { text: "The caudate's lateral division (CdL) — the sector facing the internal capsule across the striatum's lateral margin.", citations: [maiNom("CdL")] },
  },
  {
    name: "lateral geniculate nucleus",
    anatomical: { text: "The lateral geniculate body — the thalamus' visual relay: six laminated layers receiving retinal fibres (ipsilateral 2/3/5, contralateral 1/4/6) with magnocellular and parvocellular streams and interlaminar koniocellular shells.", citations: [maiNom("LG")] },
    functional: { text: "The eye's thalamic gate: retinotopic, eye-segregated, attention-modulated — the gateway through which sight reaches V1.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },

  {
    name: "limitans putamen",
    anatomical: { text: "The putamen's limitans (PuLi) — its thin marginal shell named in the atlas's striatal nomenclature.", citations: [mai("235")] },
  },
  {
    name: "mammillary body",
    anatomical: { text: "The mammillary body — the paired round bulge at the hypothalamus' posterior floor, medial and lateral nuclei within, the fornix' destination and the Papez loop's diencephalic station (Wernicke–Korsakoff's haemorrhagic favourite).", citations: [mai("25, 55")] },
    functional: { text: "Its damage yields dense anterograde amnesia with confabulation.", citations: [gaz("ch. 9, Memory")] },
  },
  {
    name: "medial amygdaloid nucleus, anterior part",
    anatomical: { text: "The medial amygdaloid nucleus' anterior division (MeA) — the chemosensory nucleus' rostral sector.", citations: [mai("211, 215, 217")] },
  },
  {
    name: "medial geniculate nucleus",
    anatomical: { text: "The medial geniculate body — the thalamus' auditory relay: ventral (core, tonotopic to A1), dorsal (belt-associated) and medial (multisensory) divisions within its capsule.", citations: [mai("80, 263, 406, 410, 423, 424, 425")] },
  },
  {
    name: "medial geniculate nucleus, fibrosus part",
    anatomical: { text: "The medial geniculate's fibrosus part (MGFi) — the fibre-dense division of the auditory thalamus' complex.", citations: [maiNom("MGFi")] },
  },
  {
    name: "medial geniculate nucleus, magnocellular part",
    anatomical: { text: "The medial geniculate's magnocellular part (MGMC) — the large-celled medial division, polysensory and startle-associated.", citations: [mai("265, 269")] },
  },
  {
    name: "medial habenular nucleus",
    anatomical: { text: "The medial habenular nucleus — the epithalamic pair's medial member (nicotinic-receptor dense), relaying septal input through the fasciculus retroflexus to the interpeduncular nucleus.", citations: [mai("265, 269 407")] },
  },
  {
    name: "medial mammillary nucleus, medial part",
    anatomical: { text: "The medial mammillary nucleus' medial division (MM) — the Papez relay's inner sector within the mammillary body.", citations: [mai("431")] },
  },
  {
    name: "medial preoptic nucleus, lateral part",
    anatomical: { text: "The medial preoptic nucleus' lateral division (MPOL) — the preoptic cell mass's outward subdivision.", citations: [mai("197, 429")] },
  },
  {
    name: "medial putamen",
    anatomical: { text: "The putamen's medial division (PuM) — the sector adjoining the globus pallidus across the lateral medullary lamina.", citations: [maiNom("PuM")] },
  },
  {
    name: "medial ventroanterior thalamic nucleus",
    anatomical: { text: "The medial ventroanterior nucleus (VAM) — the VA's medial sector, nigral-and-pallidal-receiving motor thalamus.", citations: [maiNom("VAM")] },
  },
  {
    name: "median eminence",
    anatomical: { text: "The median eminence is the hypothalamus' floor's midline bulge — outside the blood-brain barrier, where releasing hormones enter the portal vessels: the neuroendocrine interface proper.", citations: [mai("217")] },
  },
  {
    name: "median raphe nucleus",
    anatomical: { text: "The median raphe nucleus — the caudal-midbrain's midline serotonergic field (superior central nucleus' territory), distinct from dorsal raphe's projections.", citations: [mai("269, 271, 275")] },
  },
  {
    name: "mediodorsal thalamic nucleus",
    anatomical: { text: "The mediodorsal nucleus (of the thalamus) — the prefrontal thalamus: magnocellular (orbitofrontal/olfactory), parvicellular (dorsolateral prefrontal) and paralamellar divisions, the large medial nuclear mass behind the anterior commissure's plane.", citations: [maiNom("MD")] },
    functional: { text: "Executive thalamus: MD-lesions mimic frontal syndromes; its loops are working memory's thalamocortical half.", citations: [gaz("ch. 12, Cognitive Control")] },
  },
  {
    name: "ventrolateral part",
    anatomical: { text: "An orphaned division name (abbreviation VMHVL, 'ventrolateral part') — evidently the ventromedial hypothalamic nucleus' ventrolateral subdivision whose parent name was truncated in the index. Held pending A11 parent resolution; not guessed.", citations: [maiNom("VMHVL")] },
  },
  {
    name: "mediodorsal thalamic nucleus, parvicellular part",
    anatomical: { text: "The mediodorsal nucleus' parvicellular part (MDPC) — the small-celled lateral sector projecting to dorsolateral prefrontal cortex.", citations: [mai("239~257, 265")] },
  },
  {
    name: "mesencephalic trigeminal nucleus",
    anatomical: { text: "The mesencephalic trigeminal nucleus — the unique sensory nucleus ABOVE the brainstem proper: primary pseudounipolar neurons sitting in the midbrain's periaqueductal edge, carrying jaw-proprioception (and the jaw-jerk's afferent limb).", citations: [mai("281, 283")] },
  },
  {
    name: "nucleus Darkschewitsch",
    anatomical: { text: "The nucleus of Darkschewitsch — the small medial-tegmental nucleus at the rostral midbrain's ventral periaqueductal edge, interstitial-rostral accessory oculomotor family member.", citations: [mai("251")] },
  },
  {
    name: "nucleus of the diagonal band, angular part",
    anatomical: { text: "The diagonal band nucleus' angular part (ADB) — the basal-forebrain cholinergic group's lateral bend toward the amygdala.", citations: [mai("197~233, 407, 435 409, 420-423")] },
  },
  {
    name: "pallidohypothalamic nucleus",
    anatomical: { text: "The pallidohypothalamic nucleus (PalHy) — the small diencephalic cell group on the pallidohypothalamic fibres' course.", citations: [mai("221, 223, 227")] },
  },
  {
    name: "parabrachial pigmented nucleus",
    anatomical: { text: "The parabrachial pigmented nucleus (PBP) — the ventral tegmental area's pigmented subnucleus within the interpeduncular fossa's arms, dopaminergic mesolimbic territory.", citations: [mai("247~259, 265")] },
    functional: { text: "Dopamine's reward geography: VTA-subnuclei (PBP, PN, parabrachial) project to accumbens and prefrontal cortex.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "paranigral nucleus",
    anatomical: { text: "The paranigral nucleus (PN) — the VTA's medial dopaminergic subnucleus hugging the substantia nigra's medial edge.", citations: [mai("245, 263, 265")] },
  },
  {
    name: "paratenial thalamic nucleus",
    anatomical: { text: "The paratenial nucleus (PT) — the midline thalamus' member beside the stria medullaris, limbic midline relay to cingulate and prefrontal cortex.", citations: [mai("215~251, 257, 417-423")] },
  },
  {
    name: "paraventricular hypothalamic nucleus, posterior part",
    anatomical: { text: "The hypothalamic PVN's posterior part (PaPo) — the magnocellular field's caudal sector over the mammillary recess.", citations: [maiNom("PaPo")] },
  },
  {
    name: "peduncle of lentiform nucleus",
    anatomical: { text: "The peduncle of the lentiform nucleus — the fibre stalk attaching the lentiform complex to the diencephalon (carrying ansa and fasciculus traffic beneath it).", citations: [mai("223, 227, 229, 233, 411")] },
  },
  {
    name: "perifornical nucleus",
    anatomical: { text: "The perifornical nucleus — the hypothalamic cell field straddling the fornix: orexin/hypocretin neurons' principal home.", citations: [mai("211, 215, 217, 429, 430")] },
    functional: { text: "Orexin's wakefulness-and-appetite switch: its loss IS narcolepsy.", citations: [gaz("ch. 14, Consciousness and Free Will")] },
  },
  {
    name: "peripeduncular nucleus",
    anatomical: { text: "The peripeduncular nucleus (PP) — the cell shell hugging the peduncle's lateral face at the geniculates' margin.", citations: [mai("259, 269")] },
  },
  {
    name: "pineal gland",
    anatomical: { text: "The pineal gland — the conical endocrine outgrowth of the diencephalon's roof between the thalami above the colliculi; calcifies with age (the skull's midline landmark) and secretes melatonin on a dark-cued circadian clock.", citations: [mai("23, 58, 59, 271, 275, 277, 281, 283")] },
    functional: { text: "The circadian endocrine clock: SCN-sympathetic darkness signals drive melatonin synthesis gating sleep propensity; tumours here give Parinaud's upgaze palsy.", citations: [gaz("ch. 10, Emotion")] },
  },

  {
    name: "posterior hypothalamic area",
    anatomical: { text: "The posterior hypothalamic area — the caudal diffuse zone above the mammillary bodies, sympathetic-favouring thermoregulation and wakefulness territory.", citations: [mai("221~233, 407, 409, 430, 431")] },
  },
  {
    name: "preamygdalar claustrum",
    anatomical: { text: "The preamygdalar claustrum (PACl) — the claustral complex's anterior extension toward the amygdala.", citations: [mai("185~215")] },
  },
  {
    name: "prereticular zone",
    anatomical: { text: "The prereticular zone (PRt) — the diencephalic field before the mesencephalic reticular formation, beneath the thalamus.", citations: [mai("191~221, 417, 418")] },
  },
  {
    name: "pulvinar thalami",
    anatomical: { text: "The pulvinar — the thalamus' posterior expansion, its largest nuclear mass and disproportionately human: inferior (visual), lateral (visual-association), medial (limbic-association) and oral (somatosensory-linked) nuclei.", citations: [mai("23, 58, 59, 79, 80, 82, 405, 409-411")] },
    functional: { text: "Visual attention's thalamic director: saliency filtering to parietal-occipital cortex; pulvinar lesions neglect.", citations: [gaz("ch. 7, Attention")] },
  },
  {
    name: "quadrigeminal plate",
    anatomical: { text: "The quadrigeminal plate — the tectum as a whole (the four colliculi' lamina) forming the midbrain's dorsal roof.", citations: [mai("59")] },
  },
  {
    name: "red nucleus, parvocellular part",
    anatomical: { text: "The red nucleus' parvocellular part (RPC) — the rostral small-celled division projecting (in the rubro-olivary tract) to the inferior olive — the cerebellar learning loop's rubral leg.", citations: [mai("247, 251, 253, 257, 259, 263")] },
  },
  {
    name: "reuniens thalamic nucleus",
    anatomical: { text: "The reuniens nucleus — the midline thalamus' member at the interthalamic adhesion, hippocampo-prefrontal relay of the midline system.", citations: [mai("223~257, 418-422")] },
  },
  {
    name: "septofimbrial nucleus",
    anatomical: { text: "The septofimbrial nucleus — the septal cell group at the fimbria's origin, hippocampal-output facing.", citations: [maiNom("SFi")] },
  },
  {
    name: "sexual dimorphic nucleus",
    anatomical: { text: "The sexually dimorphic nucleus — the preoptic-area's male-larger cell cluster (the SDN of the medial preoptic region), testosterone-organised perinatally and reproducible-behaviour associated.", citations: [maiNom("SxD")] },
  },
  {
    name: "supramammillary nucleus",
    anatomical: { text: "The supramammillary nucleus — the mammillary bodies' cap of cells, theta-pathway relay to the hippocampal formation (with septal and raphe ties).", citations: [mai("221, 223, 227, 430, 431 221, 223, 229, 409, 417, 418")] },
  },
  {
    name: "supraoptic nucleus, dorsolateral part",
    anatomical: { text: "The supraoptic nucleus' dorsolateral subdivision (SODL) — the magnocellular field's upper-lateral vasopressin sector.", citations: [mai("209, 211, 215, 429, 430 197, 199")] },
  },
  {
    name: "tail of caudate nucleus",
    anatomical: { text: "The caudate's tail — the tapering end following the ventricle's curve into the temporal lobe to end at the amygdala's roof.", citations: [mai("21, 23, 55-59, 79, 229~289, 406, 407, 411")] },
  },
  {
    name: "temporal claustrum",
    anatomical: { text: "The temporal claustrum — the claustral complex's temporal-horn division (ventral continuation).", citations: [mai("181~211")] },
  },
  {
    name: "triangular septal nucleus",
    anatomical: { text: "The triangular septal nucleus — the septum's posterior triangular cell field above the fornix's body.", citations: [mai("191, 193, 197, 199")] },
  },
  {
    name: "tuberomammillary complex",
    anatomical: { text: "The tuberomammillary complex — the histaminergic field's collective entry (diffuse and compact portions along the tuber's rear).", citations: [maiNom("TMC")] },
  },
  {
    name: "ventral caudate nucleus",
    anatomical: { text: "The caudate's ventral division (CdV) blending into accumbens territory.", citations: [maiNom("CdV")] },
  },
  {
    name: "ventral extension of BSTC",
    anatomical: { text: "The bed nucleus' central division's ventral extension (BSTCV) — the extended-amygdala's subcommissural reach toward the accumbens shell.", citations: [maiNom("BSTCV")] },
  },
  {
    name: "ventral periventricular hypothalamic nucleus",
    anatomical: { text: "The ventral periventricular hypothalamic nucleus (VPeH) — the periventricular sheet's ventral sector.", citations: [maiNom("VPeH")] },
  },
  {
    name: "ventral tegmental area",
    anatomical: { text: "The ventral tegmental area — the midbrain's dopamine heart between the substantia nigra and the red nuclei: mesolimbic (accumbens, amygdala, hippocampus) and mesocortical (prefrontal) projections for reward, motivation and salience.", citations: [mai("235~245, 251~259")] },
    functional: { text: "Reward prediction error's neuronal signature was recorded here — the computational heart of motivation, addiction and learning.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "ventrointermedius nucleus",
    anatomical: { text: "The ventrointermedius nucleus (VIM) — the human thalamus' cerebellar-receiving zone between VL's divisions: the stereotactic target of choice for essential and Parkinsonian tremor.", citations: [maiNom("VIM")] },
  },
  {
    name: "ventroposterior thalamic nucleus",
    anatomical: { text: "The ventroposterior nucleus — the body-sense thalamus: VPL (body) and VPM (face, with taste's parvicellular rim) receiving medial lemniscus and spinothalamic fibres for S1's dispatch.", citations: [mai("193~205, 221~245")] },
    functional: { text: "Its somatotopy mirrors the homunculus; VPM's lesion numbs the face's opposite half.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "vertical limb of the diagonal nucleus",
    anatomical: { text: "The diagonal band nucleus' vertical limb (VDB) — the cholinergic cell column climbing beside the septum along Broca's band's vertical arm.", citations: [mai("185, 187, 191")] },
  },
  {
    name: "zona incerta, dorsal part",
    anatomical: { text: "The zona incerta's dorsal division (ZID) toward the thalamic fasciculus.", citations: [mai("241")] },
  },
];
