// packages/mindlink/records/structures-a6.ts — Wave A6: fibers II of the Mai
// 919-index (110 records) — the remaining tracts, nerves/ganglia and vessels
// of the atlas's fiber family. Bhashya citation law as in A2.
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
const duv = (where: string) => ({ ...SOURCES.duvernoy, locator: where } as Citation);

export const structuresA6: readonly StructureDescriptionRecord[] = [
  {
    name: "angular bundle",
    anatomical: { text: "The angular bundle — the fibre bundle of the parahippocampal region named in the atlas (the angular fasciculus of the medial temporal white matter).", citations: [maiNom("Ab")] },
  },
  {
    name: "ansa lenticularis",
    anatomical: { text: "The ansa lenticularis loops pallidal efferent fibres around the internal capsule's posterior limb from the globus pallidus' lateral segment, joining the thalamic fasciculus en route to the ventrolateral thalamus — one of the two pallidal exit channels (with the lenticular fasciculus).", citations: [duv("basal ganglia, pallidal efferents")] },
  },
  {
    name: "anterior commissure",
    anatomical: { text: "The anterior commissure is the round compact crossing in the lamina terminalis' wake, joining the temporal lobes (its main posterior limb), the olfactory bulbs (anterior limb) and the amygdalae across the midline.", citations: [mai("97, 162~268")] },
    functional: { text: "Temporal-lobe hemidecussation: enough transfer that split-brain patients retain crude bitemporal visual integration.", citations: [gaz("ch. 4, Hemispheric Specialization")] },
  },
  {
    name: "anterior corona radiata",
    anatomical: { text: "The anterior corona radiata — the frontal fan of projection fibres between the anterior thalamus/capsule and the frontal cortex.", citations: [maiNom("acr")] },
  },
  {
    name: "anterior longitudinal ligament",
    anatomical: { text: "The anterior longitudinal ligament is the spine's long ventral strap, running the vertebral bodies' anterior faces from skull base to sacrum — the extension-limiting ligament of the column.", citations: [mai("37, 38, 83 205, 209, 435")] },
  },
  {
    name: "anterior thalamic radiation",
    anatomical: { text: "The anterior thalamic radiation runs in the internal capsule's anterior limb, connecting the medial and anterior thalamic nuclei with prefrontal and cingulate cortex — the Papez circuit's thalamocortical arm.", citations: [gaz("ch. 9, Memory")] },
  },
  {
    name: "arcuate fasciculus",
    anatomical: { text: "The arcuate fasciculus is the long temporal-frontal association bundle sweeping around the insula and Sylvian fissure — classically the direct Wernicke-to-Broca connection of the language network (with long and segments + shorter perisylvian arcs in modern tractography).", citations: [gaz("ch. 11, Language")] },
    functional: { text: "Phonological transfer between comprehension and production; its dominant-hemisphere lesion is the classical conduction aphasia's anatomy (repetition lost, fluency and comprehension spared).", citations: [gaz("ch. 11, Language")] },
  },
  {
    name: "band of Giacomini",
    anatomical: { text: "The band of Giacomini — the vestigial tail of the dentate gyrus curling over the uncus' surface, joining the uncinate gyrus; a landmark of the medial temporal allocortex.", citations: [gaz("ch. 9, Memory")] },
  },
  {
    name: "body of fornix",
    anatomical: { text: "The fornix's body — the paired crura united beneath the septum, running under the corpus callosum's body toward the foramina of Monro.", citations: [gaz("ch. 9, Memory")] },
  },
  {
    name: "brachium of the superior colliculus",
    anatomical: { text: "The brachium of the superior colliculus carries retinal (optic tract) fibres into the superior colliculus from below — the tectum's visual input arm for gaze reflexes.", citations: [duv("midbrain, tectum")] },
  },
  {
    name: "central tegmental tract",
    anatomical: { text: "The central tegmental tract is the brainstem's tegmental thoroughfare — carrying red-nucleus-to-inferior-olive fibres, ascending reticular traffic and the gustatory pathway's brainstem leg.", citations: [mai("264, ~271, 424, 425")] },
  },
  {
    name: "cerebral peduncle",
    anatomical: { text: "The cerebral peduncle (basis pedunculi) is the midbrain's ventral mass on each side — corticospinal, corticobulbar and corticopontine fibres packed in its middle three-fifths, with frontotemporal fibres medially and laterally.", citations: [mai("25, 55-57, 80, 81, 226~268")] },
    functional: { text: "Weber's syndrome (third-nerve palsy with contralateral hemiplegia) is the peduncle's lesion anatomy.", citations: [gaz("ch. 8, Action")] },
  },
  {
    name: "column of fornix",
    anatomical: { text: "The fornix's columns descend in front of the foramina of Monro through the hypothalamus to the mammillary bodies — the limbic loop's descending arm.", citations: [gaz("ch. 9, Memory")] },
  },
  {
    name: "commissure of the inferior colliculi",
    anatomical: { text: "The commissure of the inferior colliculi — the auditory tectum's crossing, joining the paired inferior colliculi for binaural integration.", citations: [mai("280, 282, 286, 287")] },
  },
  {
    name: "corpus callosum",
    anatomical: { text: "The corpus callosum is the brain's great commissure — roughly 200 million axons arched as rostrum, genu, body and splenium above the ventricles, joining the hemispheres' cortices point-to-point (forceps minor and major fanning front and back).", citations: [maiNom("cc")] },
    functional: { text: "The hemispheres' dialogue: split-brain surgery isolates each hemisphere's awareness; callosal transfer paces bimanual coordination and binocular integration.", citations: [gaz("ch. 4, Hemispheric Specialization")] },
  },
  {
    name: "crus of fornix",
    anatomical: { text: "The fornix's crus — the hippocampal fimbria's arched continuation around the thalamus toward the body, flattened beneath the splenium.", citations: [gaz("ch. 9, Memory")] },
  },
  {
    name: "diagonal band (Bandeletta diagonalis, Broca)",
    anatomical: { text: "Broca's diagonal band — the narrow diagonal gyral band between the optic chiasm and the uncus, bearing the nucleus of the diagonal band (septo-hippocampal cholinergic system's forebrain member).", citations: [gaz("ch. 9, Memory")] },
  },
  {
    name: "dorsal tegmental decussation",
    anatomical: { text: "The dorsal tegmental decussation (of Meynert) — the crossing of the tectospinal tracts in the midbrain's dorsal tegmentum, carrying superior-colliculus output to neck motor neurons.", citations: [duv("midbrain, tegmentum")] },
  },
  {
    name: "external capsule",
    anatomical: { text: "The external capsule is the white-matter lamina between the putamen and the claustrum — carrying claustrocortical and uncinate/slf traffic around the lentiform nucleus' lateral face.", citations: [mai("23, 148~257")] },
  },
  {
    name: "extreme capsule",
    anatomical: { text: "The extreme capsule is the thin fibre sheet between claustrum and insular cortex — carrying insular and temporofrontal association fibres (including the ventral language stream's deep frontotemporal leg).", citations: [mai("23, 148~226, 234~257")] },
    functional: { text: "Modern tractography places a ventral semantic language pathway through it, parallel to the arcuate's dorsal route.", citations: [gaz("ch. 11, Language")] },
  },
  {
    name: "fasciculus retroflexus (habenulo-interpeduncular tract)",
    anatomical: { text: "The fasciculus retroflexus carries habenular output to the interpeduncular nucleus — the epithalamus' cable linking pineal-region limbic circuitry to midbrain tegmentum (and a landmark of nicotine's receptor-rich pathway).", citations: [mai("421-424")] },
  },
  {
    name: "forceps minor of the corpus callosum",
    anatomical: { text: "The forceps minor is the genu's great anterior fan — callosal fibres sweeping into both frontal lobes, the prefrontal interhemispheric channel on diffusion imaging.", citations: [mai("21, 143~169")] },
  },
  {
    name: "fornix longus",
    anatomical: { text: "The fornix longus — the long (direct) hippocampal projection fibres running in the fornix without synapsing at the mammillary bodies, passing to thalamus and diencephalic targets.", citations: [mai("156~174, 186, 196, 198~216")] },
  },
  {
    name: "lenticular fasciculus",
    anatomical: { text: "A second nomenclature entry (lenf) of the lenticular fasciculus (Forel's H2) at its pallidal origin.", citations: [mai("220~240, 419, 420")] },
  },
  {
    name: "longitudinal stria",
    anatomical: { text: "The longitudinal striae — the medial and lateral white striae on the corpus callosum's upper surface (the indusium griseum's embedded fibre bands), vestiges of the hippocampal continuation.", citations: [mai("301")] },
  },
  {
    name: "mammillothalamic tract",
    anatomical: { text: "The mammillothalamic tract (of Vicq d'Azyr) ascends from the mammillary bodies to the anterior thalamic nuclei — the Papez circuit's signature leg, prominent in sectioned diencephalons.", citations: [mai("227-229, 232-234, 418-420")] },
    functional: { text: "Its damage (with the mammillary bodies) is central to Wernicke–Korsakoff amnesia.", citations: [gaz("ch. 9, Memory")] },
  },
  {
    name: "medial lemniscus",
    anatomical: { text: "The medial lemniscus is the great sensory ribbon of the brainstem — dorsal-column nuclei' axons after the sensory decussation, climbing to the ventroposterolateral thalamus with touch, vibration and position from the body (face joining via the trigeminal lemniscus).", citations: [mai("246~277, 423-425")] },
    functional: { text: "Fine somatosensory ascension: its brainstem course (medial, then lateral as it rises) explains crossed sensory loss patterns.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },

  {
    name: "medial longitudinal stria",
    anatomical: { text: "The medial longitudinal stria — the Lancisi stria on the callosal surface's medial side, the indusium griseum's embedded fibre band.", citations: [mai("144~241, 250, 262, 294, 298, 300, 304")] },
  },
  {
    name: "medial olfactory radiation",
    anatomical: { text: "The medial olfactory radiation — the medial stria's projection carrying olfactory fibres to septal and contralateral (via the anterior commissure) targets.", citations: [mai("173, 175 97")] },
  },
  {
    name: "middle longitudinal fasciculus",
    anatomical: { text: "The middle longitudinal fasciculus — the lateral surface's middle association bundle running within the superior temporal gyrus/supramarginal region, linking temporal and parietal association cortex.", citations: [mai("178~294, 424, 425 205, 209, 211, 428-430")] },
  },
  {
    name: "olfactory radiation",
    anatomical: { text: "The olfactory radiation — the collective fibres spreading from the olfactory trigone to piriform, entorhinal and septal targets.", citations: [mai("168, 172, 173")] },
  },
  {
    name: "optic chiasma",
    anatomical: { text: "The optic chiasma is the X-shaped crossing at the hypothalamus' anterior floor: nasal-retinal fibres decussate so each hemisphere owns the opposite visual field; the pituitary sits beneath, carotids beside.", citations: [mai("26, 52, 53, 84, 178~199, 407, 409, 428")] },
    functional: { text: "Mid-saggital compression (pituitary adenoma below, craniopharyngioma above) slices the crossing fibres into bitemporal hemianopia.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "orbitofrontal fibers",
    anatomical: { text: "The orbitofrontal fibres — the projection and association bundles serving the orbital surface (via the capsule's anterior limb and the anterior thalamic peduncle's orbitofrontal radiation).", citations: [mai("144~196 96, 97, 348~385")] },
  },
  {
    name: "pallidosubthalamic fibers",
    anatomical: { text: "The pallidosubthalamic fibres run from the globus pallidus' external segment to the subthalamic nucleus — the indirect pathway's tonic-inhibition channel (the subthalamic fascicle's pallidal leg).", citations: [gaz("ch. 8, Action")] },
  },
  {
    name: "posterior commissure",
    anatomical: { text: "The posterior commissure crosses at the cerebral aqueduct's dorsal opening, joining the pretectal nuclei — the pupillary light reflex's bilateral bridge (lesioned, Wernicke's hemianopic pupil appears).", citations: [mai("97, 264~271, 406, 409, 424-426")] },
  },
  {
    name: "posterior limb of the internal capsule",
    anatomical: { text: "The capsule's posterior limb runs between thalamus and lentiform nucleus — corticospinal fibres somatotopically ordered (shoulder-early, leg-late), thalamocortical sensory radiations, and corticoreticular traffic; the brain's most consequential half-inch.", citations: [mai("23, 228~276")] },
    functional: { text: "A lacune here is a dense contralateral hemiparesis; the homunculus is literally mapped across it.", citations: [gaz("ch. 8, Action")] },
  },
  {
    name: "precommissural fornix",
    anatomical: { text: "The precommissural fornix — the columns' fibres spreading BEFORE the anterior commissure to the septal nuclei (as against the postcommissural fibres continuing to the mammillary bodies).", citations: [gaz("ch. 9, Memory")] },
  },
  {
    name: "pyramidal tract",
    anatomical: { text: "The pyramidal tract — the corticospinal system under its classical name (so called for the medullary pyramids it crosses in), with its corticobulbar companions for cranial motor nuclei.", citations: [mai("57, 84, 240, 244, 246, 250")] },
  },
  {
    name: "rostrum of corpus callosum",
    anatomical: { text: "The corpus callosum's rostrum is the thin underswept beak joining genu to lamina terminalis, beneath which run the medial frontobasal fibres and the subcallosal region.", citations: [mai("51, 97, 154, 156, 160, 162, 166")] },
  },
  {
    name: "spinothalamic tract",
    anatomical: { text: "The spinothalamic tract is pain-temperature's ascending cable — second-order neurons crossing within a cord segment or two, ascending the anterolateral cord, through the brainstem's lateral field to the ventroposterolateral thalamus (with spinoreticular and spinomesencephalic companions).", citations: [mai("270, 271, 274, 276, 280")] },
    functional: { text: "Its cordotomy history (surgical pain section) and its syringomyelia pattern (dissociated loss) are the clinical grammar of this tract.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "stria medullaris of thalamus",
    anatomical: { text: "The stria medullaris runs along the thalamus' medial (dorsomedial) surface, carrying septal and hypothalamic fibres to the habenular nuclei — the epithalamus' afferent cable (with the thalamostriate vein as companion).", citations: [mai("23, 210~265, 417-424 341")] },
  },
  {
    name: "subcallosal fasciculus",
    anatomical: { text: "The subcallosal fasciculus — the medial frontobasal association bundle running beneath the callosal rostrum (Muratoff's bundle neighbourhood), linking medial frontal and parolfactory cortex.", citations: [mai("155~169, 187~193, 197, 271, 275")] },
  },
  {
    name: "subependymal stratum",
    anatomical: { text: "The subependymal stratum — the fine fibre stratum beneath the ventricular ependyma (over caudate and thalamus), carrying periventricular traffic.", citations: [mai("211, 215, 229, 235, 239")] },
  },
  {
    name: "sublenticular stria",
    anatomical: { text: "The sublenticular stria (of Arnold) — the temporal limb of the acoustic radiation's older nomenclature beneath the lentiform nucleus.", citations: [mai("192, 196, 198, 202, 204, 208, 210")] },
  },
  {
    name: "superior cerebellar peduncle",
    anatomical: { text: "The superior cerebellar peduncle is the cerebellum's main OUT channel — deep-nucleus (chiefly dentate) fibres ascending to decussate in the caudal midbrain for the red nucleus and ventrolateral thalamus.", citations: [mai("58, 246~263, 270~283, 426")] },
  },
  {
    name: "superior fronto-occipital fasciculus",
    anatomical: { text: "The superior fronto-occipital fasciculus runs beneath the corpus callosum, linking frontal and occipital cortices along the medial hemisphere (its inferior twin lies in the sagittal stratum).", citations: [mai("136~268, 274~294")] },
  },
  {
    name: "superior longitudinal fasciculus I, dorsal component",
    anatomical: { text: "SLF I — the dorsal component arcing between superior parietal and superior frontal (supplementary motor) cortex, serving limb and body action-at-a-distance control.", citations: [gaz("ch. 8, Action")] },
  },
  {
    name: "superior longitudinal fasciculus III, ventral component",
    anatomical: { text: "SLF III — the ventral component linking supramarginal (area 40) with ventral premotor (area 44-adjacent) cortex — the parietal-premotor channel of imitation, articulation and tool use.", citations: [gaz("ch. 11, Language")] },
  },
  {
    name: "superior thalamic stria",
    anatomical: { text: "The superior thalamic stria — the fibre stria along the thalamus' dorsal surface (the lamina affixa's line) marking the attachment of the epithalamic margin.", citations: [mai("208~244")] },
  },
  {
    name: "supraoptic commissure",
    anatomical: { text: "The supraoptic commissure (of Gudden) — the fibre crossing above the optic chiasm's dorsum, carrying hypothalamic and tegmental traffic (Meynert's commissure's companion).", citations: [mai("196~215, 220, 221, 417-419")] },
  },
  {
    name: "thalamic fasciculus",
    anatomical: { text: "The thalamic fasciculus (Forel's H1) is the merged pallidal and cerebellar input channel running along the thalamus' ventral surface to the ventrolateral and ventroanterior nuclei — the motor thalamus' gate.", citations: [mai("232~252, 418~422 406~414")] },
  },
  {
    name: "triangular area (Wernicke)",
    anatomical: { text: "Wernicke's triangular area — the triangulum of the ventral tegmentum beside the red nucleus, named in the atlas nomenclature (the triangle of Wernicke, tegmental field).", citations: [mai("265, 269")] },
  },
  {
    name: "ventral amygdalofugal fibers (pathway)",
    anatomical: { text: "The ventral amygdalofugal pathway is the amygdala's diffuse exit — fibres sweeping medially beneath the lentiform nucleus (ansa peduncularis' territory) to hypothalamus, septum, brainstem and thalamus (especially the dorsomedial nucleus).", citations: [mai("196~216, 417-419")] },
    functional: { text: "With the stria terminalis, the amygdala's two output channels: this one diffuse and polysynaptic — autonomic and behavioural state change.", citations: [gaz("ch. 10, Emotion")] },
  },

  {
    name: "Nerves | Ganglia",
    anatomical: { text: "A leaked section header of the atlas index ('Nerves | Ganglia') captured as a data row — not itself a structure. Held verbatim for the A11 audit sweep (candidate removal through the build pipeline), never treated as anatomy.", citations: [maiNom("index header")] },
  },
  {
    name: "accessory nerve",
    anatomical: { text: "The accessory (XI) nerve — cranial rootlets from the medulla joined by spinal rootlets climbing from C1–C5, exiting the jugular foramen to innervate sternocleidomastoid and trapezius.", citations: [mai("25, 265, 269~277")] },
    functional: { text: "XI palsies give the drooping shoulder and weak head-turn — the classic post-neck-surgery injury.", citations: [gaz("ch. 8, Action")] },
  },
  {
    name: "buccal nerve",
    anatomical: { text: "The buccal nerve — the mandibular division's sensory branch to the cheek's skin and mucosa (it pierces the buccinator without supplying it).", citations: [maiNom("bucn")] },
  },
  {
    name: "cervical nerve",
    anatomical: { text: "A named cervical spinal nerve of the atlas's neck plates (with dorsal and ventral rams to neck musculature and skin).", citations: [mai("39, 40")] },
  },
  {
    name: "chorda tympani",
    anatomical: { text: "The chorda tympani branches from the facial nerve in the middle ear's cavity (crossing the tympanic membrane's inner face), carrying anterior-tongue taste and submandibular/sublingual parasympathetic secretomotor fibres to the lingual nerve.", citations: [mai("31, 32")] },
  },
  {
    name: "frontal nerve",
    anatomical: { text: "The frontal nerve — the ophthalmic division's (V1) largest branch, running the orbit's roof to split into supraorbital and supratrochlear nerves for the forehead and scalp.", citations: [mai("211~223, 229~257")] },
  },
  {
    name: "greater occipital nerve",
    anatomical: { text: "The greater occipital nerve — the C2 dorsal ramus — climbs through the semispinalis to supply the posterior scalp as far as the vertex; its entrapment is the greater-occipital neuralgia of migraine lore.", citations: [mai("25, 29-36, 78-81")] },
  },
  {
    name: "root",
    anatomical: { text: "The hypoglossal (XII) nerve root — rootlets leaving the medulla's preolivary sulcus, uniting through the hypoglossal canal to innervate all tongue muscles (except palatoglossus).", citations: [mai("118~294")] },
    functional: { text: "XII palsy deviates the tongue toward the lesion — the lower-motor-neurone sign at the mouth's floor.", citations: [gaz("ch. 8, Action")] },
  },
  {
    name: "inferior alveolar nerve",
    anatomical: { text: "The inferior alveolar nerve — the V3 branch entering the mandibular canal, supplying the lower teeth and emerging at the mental foramen as the mental nerve.", citations: [mai("83")] },
  },
  {
    name: "lacrimal nerve",
    anatomical: { text: "The lacrimal nerve — the ophthalmic division's smallest branch, running the orbit's lateral roof to the lacrimal gland and upper eyelid's lateral skin.", citations: [maiNom("5lac")] },
  },
  {
    name: "mandibular nerve",
    anatomical: { text: "The mandibular division (V3) leaves the skull through the foramen ovale — the trigeminal division with motor fibres to the muscles of mastication plus sensory supply of the lower face, tongue, ear and temple.", citations: [mai("234~268, 282")] },
  },
  {
    name: "superior cervical ganglion",
    anatomical: { text: "The superior cervical ganglion is the sympathetic trunk's largest cephalic ganglion (C1–C2 level), dispatching the internal carotid plexus to the orbit and brain, and external carotid branches to the face's vasculature and sweat glands.", citations: [mai("36, 37, 38")] },
    functional: { text: "Its interruption is Horner's syndrome's preganglionic-to-postganglionic anatomy at the head's end.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "supratrochlear nerve",
    anatomical: { text: "The supratrochlear nerve — the frontal nerve's medial terminal branch, emerging above the trochlea for the forehead's midline skin.", citations: [mai("27")] },
  },
  {
    name: "trigeminal ganglion",
    anatomical: { text: "The trigeminal (Gasserian) ganglion sits in Meckel's cave over the petrous apex — the pseudo-unipolar cell bodies of the face's sensation, from whose convex margin the three divisions fan out.", citations: [mai("322~399")] },
  },
  {
    name: "root",
    anatomical: { text: "The trochlear (IV) nerve root — the only cranial nerve leaving the brainstem's dorsal surface, decussating in the superior medullary velum to wind around the midbrain for the superior oblique muscle.", citations: [mai("120~143")] },
    functional: { text: "Fourth palsy = vertical diplopia worse on downgaze with contralateral head tilt.", citations: [gaz("ch. 7, Attention")] },
  },
  {
    name: "ventral root",
    anatomical: { text: "The ventral root — the spinal nerve's motor half, efferent axons of anterior-horn and autonomic neurons leaving the cord to join the dorsal root in the mixed spinal nerve.", citations: [mai("ventral root, spinal levels")] },
  },
  {
    name: "Arteries, Veins and | Sinuses",
    anatomical: { text: "A leaked section header of the atlas index ('Arteries, Veins and | Sinuses') captured as a data row — not itself a structure. Held verbatim for the A11 audit sweep (candidate removal through the build pipeline), never treated as anatomy.", citations: [maiNom("index header")] },
  },

  {
    name: "angular artery",
    anatomical: { text: "The angular artery — the maxillary artery's terminal branch, emerging beside the pterygomaxillary fissure for the face's cheek and orbit floor.", citations: [mai("30~38")] },
  },
  {
    name: "angular vein",
    anatomical: { text: "The angular vein forms at the medial canthus from the supraorbital and supratrochlear veins, descending to become the facial vein — the valveless head of the dangerous facial venous line.", citations: [mai("27-29")] },
  },
  {
    name: "anterior cerebral artery",
    anatomical: { text: "The anterior cerebral artery is the internal carotid's medial branch — running above the optic chiasm into the interhemispheric fissure, curving around the corpus callosum (pericallosal and callosomarginal branches) for the medial frontal and parietal surfaces.", citations: [mai("40")] },
    functional: { text: "ACA infarcts paralyse the leg (the paracentral lobule's territory) with urinary urgency — the medial-surface stroke.", citations: [gaz("ch. 8, Action")] },
  },
  {
    name: "ascending palatine artery",
    anatomical: { text: "The ascending palatine artery — the facial artery's branch — climbs the pharyngeal wall to the soft palate and tonsillar bed.", citations: [mai("39, 40, 53, 55")] },
  },
  {
    name: "basilar artery",
    anatomical: { text: "The basilar artery forms from the vertebrals at the pontomedullary junction and ascends the pons' ventral groove, giving pontine perforators, AICAs and superior cerebellar arteries before bifurcating into the posterior cerebral arteries — the posterior circulation's trunk.", citations: [duv("vascularization, basilar artery")] },
    functional: { text: "Basilar occlusion is the posterior circulation's catastrophic stroke — locked-in or coma; its tip is the 'top of the basilar' syndrome of gaze and consciousness failure.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "cavernous sinus",
    anatomical: { text: "The cavernous sinus is the paired venous cavern beside the sella turcica — carrying the internal carotid's S-curve with III, IV, V1, V2 in its wall and VI within, receiving ophthalmic veins and draining to petrosal sinuses.", citations: [duv("cavernous sinus")] },
    functional: { text: "Cavernous thrombosis or aneurysm lights up the cranial nerves strung through it — ophthalmoplegia with V1/V2 pain.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "common carotid artery",
    anatomical: { text: "The common carotid artery ascends the carotid sheath, dividing at the C4 level (the carotid sinus and body at the bifurcation) into internal (brain) and external (face/neck) carotids.", citations: [mai("common carotid, neck levels")] },
  },
  {
    name: "deep cervical artery and vein",
    anatomical: { text: "The deep cervical vessels — the costocervical trunk's branch with its vein — run the neck's deep muscular plane between the transverse processes.", citations: [mai("32-40")] },
  },
  {
    name: "deep temporal artery",
    anatomical: { text: "The deep temporal arteries — maxillary branches climbing between temporalis and the skull to supply the muscle of mastication.", citations: [mai("30, 31, 47, 49")] },
  },
  {
    name: "diploic vein",
    anatomical: { text: "The diploic veins run the skull's marrow channels between inner and outer tables, connecting scalp veins with dural sinuses — valveless emissary territory.", citations: [mai("57")] },
  },
  {
    name: "external carotid artery",
    anatomical: { text: "The external carotid artery supplies everything of head and neck outside the brain and orbit — eight branches from superior thyroid to superficial temporal, ascending the parotid to end behind the mandibular neck.", citations: [mai("34-39, 53, 74-77 39, 40, 53, 80 95, 96, 144~289")] },
  },
  {
    name: "facial artery (glandular branches)",
    anatomical: { text: "The facial artery's glandular (ascending palatine/submandibular) branches supply the submandibular gland and palatine territory en route over the mandible.", citations: [mai("79")] },
  },
  {
    name: "greater palatine artery",
    anatomical: { text: "The greater palatine artery descends the palatine canal to the hard palate through the greater palatine foramen, anastomosing across the midline.", citations: [mai("34-37")] },
  },
  {
    name: "greater palatine vein",
    anatomical: { text: "The greater palatine vein drains the hard palate's territory back to the pterygoid plexus via the palatine canal.", citations: [maiNom("gpalv")] },
  },
  {
    name: "inferior alveolar vein",
    anatomical: { text: "The inferior alveolar vein accompanies the artery and nerve in the mandibular canal, draining to the pterygoid plexus.", citations: [mai("34")] },
  },
  {
    name: "inferior petrosal sinus",
    anatomical: { text: "The inferior petrosal sinus drains the cavernous sinus down the petro-occipital suture into the jugular bulb — the direct (and sampling-familiar) petrosal channel.", citations: [mai("29, 55, 77, 81")] },
  },
  {
    name: "inferior temporal artery",
    anatomical: { text: "The inferior temporal artery — a choroidal or posterior cerebral branch to the inferior temporal surface's cortex.", citations: [mai("24")] },
  },
  {
    name: "internal carotid artery",
    anatomical: { text: "The internal carotid artery enters the skull through the carotid canal, S-curving through the cavernous sinus (its cavernous segment) and beside the chiasm, dividing into anterior and middle cerebral arteries — the anterior circulation's trunk.", citations: [mai("26-39, 51, 53, 55, 76-82")] },
    functional: { text: "Its course names the syndromes: cavernous-carotid fistula, the ophthalmic artery's monocular blindness, and the bifurcation where emboli choose hemisphere.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "internal jugular vein (sigmoid sinus/jugular bulb)",
    anatomical: { text: "The internal jugular vein begins at the jugular bulb beneath the sigmoid sinus' floor and drains the brain's venous outflow down the neck with the carotid sheath.", citations: [mai("jugular bulb, skull base")] },
  },
  {
    name: "internal vertebral venous plexus",
    anatomical: { text: "The internal vertebral venous plexus (Batson's) runs the epidural space's valveless web — the spine's venous lake through which pressure transmits and metastases travel.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "lacrimal artery",
    anatomical: { text: "The lacrimal artery — the ophthalmic's lateral orbital branch — supplies the lacrimal gland and anastomoses with the temporal circulation.", citations: [mai("47")] },
  },
  {
    name: "lingual artery",
    anatomical: { text: "The lingual artery — the external carotid's tongue branch — hooks forward above the hyoid (facial-lingual trunk territory) into the tongue's substance.", citations: [mai("38-40, 47, 49, 51, 78-81")] },
  },
  {
    name: "maxillary artery",
    anatomical: { text: "The maxillary artery is the external carotid's deep terminal branch — crossing the pterygopalatine fossa in three parts (mandibular, pterygoid, pterygopalatine) supplying the jaws, meninges (middle meningeal) and nasal territory.", citations: [mai("30-33, 49, 51, 53, 76-80")] },
  },
  {
    name: "middle cerebral artery",
    anatomical: { text: "The middle cerebral artery is the internal carotid's great lateral branch — through the Sylvian fissure in M1, turning at its insular genu (M2), fanning over the convexity (M3–M5) for the lateral hemisphere's two-thirds including the language zones.", citations: [mai("16~26, 46, 48, 52-58, 60, 62, 64, 77")] },
    functional: { text: "The stroke artery of clinical life: M1 occlusion is dense hemiparesis-haemianaesthesia-haemianopia with aphasia (dominant) or neglect (nondominant).", citations: [gaz("ch. 11, Language")] },
  },
  {
    name: "middle meningeal artery, frontal branch",
    anatomical: { text: "The frontal branch of the middle meningeal artery climbs the greater sphenoid wing's groove across the pterion — the extradural haematoma's classic vessel.", citations: [mai("27, 51")] },
  },
  {
    name: "nasopalatine artery (sphenopalatine artery)",
    anatomical: { text: "The sphenopalatine (nasopalatine) artery enters the nasal cavity through the sphenopalatine foramen to supply the septum and turbinates — epistaxis' principal artery.", citations: [mai("35, 84")] },
  },
  {
    name: "occipital artery, vein and (greater occipital) nerve",
    anatomical: { text: "The occipital triad — artery, vein and the greater occipital nerve — climbs the posterior neck together to the occiput, the neurovascular bundle of posterior scalp (and migraine's injection landmark).", citations: [mai("26-29")] },
  },
  {
    name: "ophthalmic artery",
    anatomical: { text: "The ophthalmic artery branches from the internal carotid as it leaves the cavernous sinus, entering the orbit through the optic canal beneath the nerve — giving the central retinal, lacrimal, ciliary and ethmoidal branches and the supraorbital family.", citations: [mai("45, 47, 49, 80, 81")] },
  },
  {
    name: "posterior auricular artery",
    anatomical: { text: "The posterior auricular artery — the external carotid's small branch behind the ear — supplies the auricle's posterior surface, mastoid air cells and scalp.", citations: [mai("53, 55, 57 31, 51, 75, 76, 78, 79")] },
  },
  {
    name: "posterior auricular vein",
    anatomical: { text: "The posterior auricular vein drains the ear's posterior territory into the external jugular system.", citations: [mai("26-29, 57, 59")] },
  },
  {
    name: "posterior communicating artery",
    anatomical: { text: "The posterior communicating artery joins internal carotid to posterior cerebral artery on each side — the circle of Willis' lateral bridge, aneurysm-prone (third-nerve palsy's classic culprit).", citations: [mai("26 409")] },
  },
  {
    name: "posterior nasal artery",
    anatomical: { text: "The posterior nasal artery — a sphenopalatine branch to the nasal cavity's posterior territory.", citations: [mai("49")] },
  },
  {
    name: "posterior superior alveolar nerve",
    anatomical: { text: "The posterior superior alveolar nerve — the V2 branch entering the maxilla's posterior surface for the upper molars and sinus lining.", citations: [mai("33")] },
  },
  {
    name: "retroarticular (venous) plexus",
    anatomical: { text: "The retroarticular venous plexus — the vein web behind the temporomandibular joint's condyle, draining the joint region into the retromandibular system.", citations: [maiNom("rapx")] },
  },
  {
    name: "septal vein",
    anatomical: { text: "The septal vein drains the nasal septum's territory toward the facial and ophthalmic venous systems.", citations: [mai("145, 163~211 410, 418-420, 435")] },
  },
  {
    name: "supraorbital artery",
    anatomical: { text: "The supraorbital artery — the ophthalmic's terminal branch — leaves the supraorbital notch with the nerve for the forehead and scalp.", citations: [mai("45")] },
  },
  {
    name: "supratrochlear vein",
    anatomical: { text: "The supratrochlear vein drains the forehead's medial scalp, joining the angular vein at the medial canthus.", citations: [mai("26")] },
  },
  {
    name: "thalamostriate vein",
    anatomical: { text: "The thalamostriate (terminal) vein runs the thalamostriate groove at the lateral ventricle's floor, draining caudate and thalamus medially to the internal cerebral vein at the foramen of Monro.", citations: [mai("21, 58, 191~241, 247, 251, 257, 263, 283, 287")] },
  },
  {
    name: "transverse facial vein",
    anatomical: { text: "The transverse facial vein drains the cheek's territory along the zygomatic arch into the retromandibular vein.", citations: [mai("53")] },
  },
  {
    name: "vein",
    anatomical: { text: "A generic index entry ('vein', abbreviation v) of the atlas's cervical-plate nomenclature — a labelled unnamed vein of the neck's dissected field rather than a named anatomical vein.", citations: [mai("37-40")] },
  },
];
