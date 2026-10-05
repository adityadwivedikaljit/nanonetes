// packages/mindlink/records/structures-a5.ts — Wave A5: fibers I of the Mai
// 919-index — the white-matter tracts, cranial/peripheral nerves and vessels
// the atlas's fiber family carries (111 records). Bhashya citation law as in
// A2; tract anatomy additionally cited to Duvernoy (held), nerves/vessels to
// the atlas's own page-refs.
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

export const structuresA5: readonly StructureDescriptionRecord[] = [
  {
    name: "alveus of the hippocampus",
    anatomical: { text: "The alveus is the thin white sheet of hippocampal efferent fibres covering the ventricular (inferior) surface of the hippocampus; its fibres converge medially into the fimbria and thence the fornix.", citations: [mai("185, 191~199 33, 82, 84 300, 304")] },
  },
  {
    name: "ansa cervicalis",
    anatomical: { text: "The ansa cervicalis is the nerve loop over the carotid sheath (C1–C3 roots) supplying the infrahyoid (strap) muscles; its superior root rides the hypoglossal nerve before descending.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "ansa peduncularis",
    anatomical: { text: "The ansa peduncularis is the fibre loop sweeping around the medial hypothalamus from the thalamus and amygdala toward the septal and hypothalamic region — part of the ventral amygdalofugal pathway's course, the amygdala's diffuse 'handle'.", citations: [mai("54~58, 82, 167~193, 229, 235, 239~271")] },
    functional: { text: "One of the amygdala's two efferent channels: diffuse hypothalamo-septal modulation of autonomic and behavioural state, alongside the stria terminalis' compact channel.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "anterior commissure, anterior (olfactory) limb",
    anatomical: { text: "The anterior limb of the anterior commissure — the crossing's small forward bundle whose fibres join the two olfactory bulbs and anterior piriform cortices; the olfactory hemidecussation.", citations: [mai("186, 187, 190-193, 435")] },
  },
  {
    name: "anterior limb of the internal capsule",
    anatomical: { text: "The internal capsule's anterior limb runs between the caudate head and the lentiform nucleus, carrying frontopontine fibres and the anterior thalamic radiation (medial and anterior thalamic nuclei's cortical radiation) toward the frontal lobe.", citations: [mai("144~160, 406~412")] },
  },
  {
    name: "anterior thalamic peduncle",
    anatomical: { text: "The anterior thalamic peduncle — the forward fibre bundle linking the medial/anterior thalamic nuclei with prefrontal and orbitofrontal cortex, running in the capsule's anterior limb and inferior fronto-occipital fascicle's neighbourhood.", citations: [gaz("ch. 12, Cognitive Control")] },
  },
  {
    name: "apical ligament of dens",
    anatomical: { text: "The apical ligament of the dens — the slender midline ligament from the odontoid process' tip to the basion of the occipital bone, one of the craniocervical junction's median stabilisers (with the alar and transverse ligaments).", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "auditory radiation",
    anatomical: { text: "The auditory radiation runs from the medial geniculate body beneath the lenticular nucleus (the capsule's sublenticular part) to Heschl's transverse gyri — the thalamocortical cable of hearing.", citations: [gaz("ch. 5, Sensation and Perception")] },
    functional: { text: "Its unilateral interruption causes little perceptual loss (bilateral representation), but it is the surgical corridor landmark in temporal approaches.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "body of corpus callosum",
    anatomical: { text: "The corpus callosum's body (truncus) is the main arched mass between genu and splenium — callosal fibres joining the hemispheres' convexity cortices, roofing the lateral ventricles beneath the cingulate gyri.", citations: [maiNom("bcc")] },
    functional: { text: "Interhemispheric transfer of somatosensory and visual association information across the body's callosal channel.", citations: [gaz("ch. 4, Hemispheric Specialization")] },
  },
  {
    name: "brachium of the inferior colliculus",
    anatomical: { text: "The brachium of the inferior colliculus carries the auditory system's midbrain output to the medial geniculate body — the lemniscal auditory pathway's final subcortical arm.", citations: [duv("midbrain, tectum")] },
  },
  {
    name: "capsule of medial geniculate nucleus",
    anatomical: { text: "The fibre capsule of the medial geniculate body — the thalamic auditory nucleus' ensheathing radiation, whence the auditory radiation departs for Heschl's gyrus.", citations: [mai("274, 275")] },
  },
  {
    name: "cerebello-rubro thalamic fibers (dentato-thalamic tract)",
    anatomical: { text: "The dentato-rubro-thalamic fibres — the superior cerebellar peduncle's decussated payload, carrying deep-nucleus output through the red nucleus' neighborhood to the ventrolateral thalamus and on to motor cortex.", citations: [duv("cerebellum, superior peduncle")] },
    functional: { text: "The cerebellum's output line to cortex: its interruption (or pallidal interference) underlies tremor syndromes treated by targeting this route.", citations: [gaz("ch. 8, Action")] },
  },
  {
    name: "cingulum bundle",
    anatomical: { text: "The cingulum is the long limbic association bundle arcing within the cingulate and parahippocampal gyri — a curved highway from anterior cingulate around the corpus callosum down into the entorhinal cortex and hippocampus.", citations: [mai("124~322")] },
    functional: { text: "The limbic system's trunk line: cingulate-septal-hippocampal traffic, the Papez circuit's overland route; its fractional anisotropy is a biomarker in depression and early dementia.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "system",
    anatomical: { text: "A broken entry of the index of record — the name 'system' with abbreviation 'comb', evidently truncated in the atlas index (likely a commissural system designation). Held verbatim as an orphan pending the A11 audit sweep; the full name is not guessed.", citations: [mai("222~246")] },
  },
  {
    name: "commissure of the superior colliculi",
    anatomical: { text: "The commissure of the superior colliculi — the small crossing joining the tectal pair behind the pineal stalk, coordinating binocular tectal output.", citations: [duv("midbrain, tectal commissures")] },
  },
  {
    name: "corticospinal tract",
    anatomical: { text: "The corticospinal tract is the great voluntary-movement pathway: cortical origin (precentral gyrus foremost), through the internal capsule's posterior limb, the cerebral peduncle's middle three-fifths, the pons' basis, the medullary pyramid — where ~80–90% decussate into the lateral corticospinal tract of the cord.", citations: [duv("pyramidal tract")] },
    functional: { text: "Fine, fractionated voluntary control — especially of the hand; its capsule lesion is the pure-motor hemiparesis of lacunar stroke.", citations: [gaz("ch. 8, Action")] },
  },
  {
    name: "decussation of the superior cerebellar peduncles",
    anatomical: { text: "The decussation of the superior cerebellar peduncles is the great crossing in the caudal midbrain tegmentum where cerebellar output fibres swap sides before reaching the red nucleus and thalamus — the reason cerebellar signs are ipsilateral.", citations: [duv("midbrain, tegmentum")] },
  },
  {
    name: "dorsal hippocampal commissure",
    anatomical: { text: "The dorsal hippocampal commissure — the crossing of the fornices' psalterium fibres beneath the splenium, joining the two hippocampi dorsally.", citations: [duv("hippocampus, commissures")] },
  },
  {
    name: "dorsal trigeminothalamic tract",
    anatomical: { text: "The dorsal trigeminothalamic tract carries oral-cavity and lingual touch from the principal sensory trigeminal nucleus to the ventroposteromedial thalamus — the trigeminal counterpart of the medial lemniscus, largely uncrossed.", citations: [mai("265")] },
  },
  {
    name: "external medullary lamina of the thalamus",
    anatomical: { text: "The thalamus' external medullary lamina is the white sheet between the thalamus proper and the reticular nucleus, separating relay nuclei from their inhibitory shell.", citations: [mai("417-426")] },
  },
  {
    name: "fasciculus mammillaris princeps",
    anatomical: { text: "The fasciculus mammillaris princeps — the mammillary body's principal efferent bundle at its origin, dividing into the mammillothalamic and mammillotegmental tracts.", citations: [gaz("ch. 9, Memory")] },
  },
  {
    name: "forceps major of the corpus callosum",
    anatomical: { text: "The forceps major is the splenium's great posterior fan — callosal fibres sweeping into both occipital lobes, forming the floor of the occipital horns; on diffusion imaging the occipital forceps.", citations: [mai("21, 286~318")] },
    functional: { text: "Interhemispheric transfer of visual association information between the occipital cortices.", citations: [gaz("ch. 4, Hemispheric Specialization")] },
  },
  {
    name: "fornix",
    anatomical: { text: "The fornix is the hippocampus' efferent cable: fimbriae → crura → body beneath the septum → columns before the foramina of Monro → mammillary bodies; the Papez circuit's link, with the dorsal hippocampal commissure woven at the psalterium.", citations: [mai("21, 23, 54, 55, 59, 84, 193~223, 406, 407, 409, 417~431")] },
    functional: { text: "Memory's limbic cable: colloid cysts at the foramina of Monro or surgical manipulation produce dense anterograde amnesia despite an intact hippocampus.", citations: [gaz("ch. 9, Memory")] },
  },
  {
    name: "lenticular fasciculus",
    anatomical: { text: "The lenticular fasciculus (Forel's field H2) carries pallidal output from the globus pallidus' internal segment, looping under the thalamus toward the thalamic fasciculus (H1) and the ventrolateral/ventroanterior nuclei.", citations: [mai("240, 409, 419-422")] },
  },
  {
    name: "limiting medullary lamina of the globus pallidus",
    anatomical: { text: "The globus pallidus' limiting (lateral) medullary lamina — the white sheet separating the pallidum from the putamen.", citations: [gaz("ch. 8, Action")] },
  },
  {
    name: "mammillotegmental tract",
    anatomical: { text: "The mammillotegmental tract descends from the mammillary bodies to the midbrain and pontine tegmentum — the limbic output to autonomic and arousal machinery (the Papez circuit's downward limb).", citations: [mai("226~241, 247, 253, 257, 259, 419-426")] },
  },
  {
    name: "medial forebrain bundle",
    anatomical: { text: "The medial forebrain bundle is the diffuse fibre highway through the lateral hypothalamus, linking the ventral tegmental area and septum with hypothalamus and brainstem — dopamine's ascending limb among noradrenergic and serotonergic companions.", citations: [mai("180~234, 417-422")] },
    functional: { text: "The reward-and-arousal trunk: self-stimulation historically targeted it; its dopamine limb carries the mesolimbic projection to nucleus accumbens and prefrontal cortex.", citations: [gaz("ch. 10, Emotion")] },
  },

  {
    name: "medial longitudinal fasciculus",
    anatomical: { text: "The medial longitudinal fasciculus is the paired midline brainstem bundle wiring the ocular-motor nuclei (III, IV, VI) to each other and to vestibular, neck and cerebellar inputs — gaze's coordinating cable.", citations: [mai("264, 268, 270, 271, 274-277")] },
    functional: { text: "Conjugate gaze: the MLF carries the abducens internuclear signal; its lesion is internuclear ophthalmoplegia — the adducting eye lags.", citations: [gaz("ch. 7, Attention")] },
  },
  {
    name: "medial medullary lamina of the globus pallidus",
    anatomical: { text: "The pallidum's medial medullary lamina divides external from internal pallidal segments and carries the pallidal efferent bundles piercing toward the lenticular fasciculus and ansa lenticularis.", citations: [mai("196~239, 241")] },
  },
  {
    name: "middle cerebellar peduncle",
    anatomical: { text: "The middle cerebellar peduncle is the brainstem's largest fibre bundle — transverse pontine fibres carrying the pontine nuclei' broadcast of cortical input into the cerebellum (the cortico-ponto-cerebellar system).", citations: [mai("56, 57, 80")] },
    functional: { text: "The cortex-to-cerebellum plan line: everything the cortex intends reaches the cerebellum here for calibration.", citations: [gaz("ch. 8, Action")] },
  },
  {
    name: "olfactory peduncle",
    anatomical: { text: "The olfactory peduncle — the stalk by which the bulb and tract ride the orbital surface, with the anterior olfactory nucleus scattered along it.", citations: [mai("289, 292, 294-296")] },
  },
  {
    name: "olfactory tract",
    anatomical: { text: "The olfactory tract carries mitral/tufted axons from the bulb along the olfactory sulcus, dividing at the trigone into medial and lateral striae — the lateral stria reaching piriform cortex, periamygdaloid cortex and entorhinal area.", citations: [mai("26, 49, 51, 169, 172, 173")] },
    functional: { text: "Smell's cable to cortex without a thalamic gate — the anatomical root of odour's grip on memory and feeling.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "optic tract",
    anatomical: { text: "The optic tract is the visual pathway's post-chiasmatic cable — retinal ganglion axons (nasal fibres crossed) sweeping around the cerebral peduncle to the lateral geniculate body, with pretectal and superior-colliculus branches leaving early.", citations: [mai("24, 25, 52, 54, 55-57, 80, 197~252, 407~411, 417-421")] },
    functional: { text: "Each tract carries the contralateral visual field; tract lesions give homonymous hemianopias, and their pupillary branches keep the light reflex alive in cortical blindness.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "pallidohypothalamic fibers",
    anatomical: { text: "The pallidohypothalamic fibres — a small pallidal output bundle reaching the hypothalamus directly (via the ansa's neighbourhood), part of the basal ganglia's limbic-autonomic influence.", citations: [mai("220, 221, 417, 418")] },
  },
  {
    name: "pontine fibers",
    anatomical: { text: "The pontine fibres — the transverse pontocerebellar bundles of the pons' basis, gathered from the pontine nuclei and funnelling into the middle cerebellar peduncle.", citations: [duv("pons, basis pontis")] },
  },
  {
    name: "posterior corona radiata",
    anatomical: { text: "The posterior corona radiata is the parietal fan of projection fibres — thalamic radiations and corticofugal axons fanning between posterior thalamus and parietal cortex.", citations: [mai("244~282")] },
  },
  {
    name: "posterior thalamic radiation",
    anatomical: { text: "The posterior thalamic radiation runs from pulvinar and lateral geniculate toward occipital and posterior parietal cortex — housing the optic radiations within the sagittal stratum.", citations: [mai("298, 300, 304")] },
  },
  {
    name: "principal mammillary fasciculus",
    anatomical: { text: "The principal mammillary fasciculus — the mammillary body's main efferent trunk dividing into mammillothalamic (to anterior thalamus, in the Papez loop) and mammillotegmental limbs.", citations: [mai("227, 228, 233, 235, 418, 419")] },
  },
  {
    name: "radiation of corpus callosum",
    anatomical: { text: "The radiation (radiatio) of the corpus callosum — the collective fan of callosal fibres leaving the trunk and splenium for the hemispheres' cortices (with the forceps minor and major as its frontal and occipital peaks).", citations: [mai("138~240, 301, 305, 307")] },
  },
  {
    name: "sagittal stratum",
    anatomical: { text: "The sagittal stratum is the deep occipitotemporal fibre slab — optic radiations (including Meyer's loop), inferior longitudinal and fronto-occipital fascicles layered like plywood behind and below the insula.", citations: [mai("304~378")] },
    functional: { text: "The temporal surgeon's minefield: Meyer's loop within it explains the superior quadrantanopia after anterior temporal resections.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "splenium of the corpus callosum",
    anatomical: { text: "The splenium is the corpus callosum's thick posterior bulb — visual and temporoparietal callosal fibres, the forceps major's origin, kissed by the great vein of Galen behind.", citations: [mai("21, 59, 60, 97, 270~310")] },
    functional: { text: "Interhemispheric visual transfer: its lesion yields the split-brain alexia-in-one-field phenomena studied by Sperry and Gazzaniga.", citations: [gaz("ch. 4, Hemispheric Specialization")] },
  },
  {
    name: "stria terminalis",
    anatomical: { text: "The stria terminalis is the amygdala's compact efferent channel — a slender C-shaped bundle along the thalamus' medial wall, from amygdala to septum and hypothalamus (especially the ventromedial nucleus), riding the caudate's tail.", citations: [mai("21, 23, 56, 59, 79, 80, 82, 186~287, 417-426")] },
    functional: { text: "The amygdala's hypothalamic telephone: threat and hormonal state traffic alongside the diffuse ansa peduncularis route.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "subcallosal stratum",
    anatomical: { text: "The subcallosal stratum — the fibre stratum beneath the corpus callosum's rostrum region, part of the medial frontobasal fibre organization.", citations: [gaz("ch. 12, Cognitive Control")] },
  },
  {
    name: "sublenticular part of the internal capsule",
    anatomical: { text: "The internal capsule's sublenticular part runs beneath the lentiform nucleus, carrying auditory radiations to Heschl's gyrus and temporal fibres of the optic radiation.", citations: [mai("216~288")] },
  },
  {
    name: "superficial medullary stratum",
    anatomical: { text: "The superficial medullary stratum — a named superficial fibre layer of the atlas's deep-nucleus nomenclature (over the thalamus/pulvinar region).", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "superior corona radiata",
    anatomical: { text: "The superior corona radiata is the dorsal fan of projection fibres — corticopontine and thalamic radiation fibres fanning between the dorsal thalamus and the frontal/parietal convexity.", citations: [mai("150~226")] },
  },
  {
    name: "superior longitudinal fasciculus",
    anatomical: { text: "The superior longitudinal fasciculus is the great dorsal association bundle arcing between frontal, parietal, temporal and occipital cortices (with its numbered sub-components SLF I–III in modern tractography).", citations: [mai("420, 421, 422")] },
    functional: { text: "Dorsal-stream connectivity: spatial-attention and action-perception loops between parietal and frontal cortex (SLF II/III), and the arcuate branch's language role beneath it.", citations: [gaz("ch. 11, Language")] },
  },
  {
    name: "superior longitudinal fasciculus II, central component",
    anatomical: { text: "SLF II's central component — the parieto-frontal segment linking inferior parietal cortex with dorsolateral prefrontal cortex, the attention-to-action channel.", citations: [gaz("ch. 7, Attention")] },
  },
  {
    name: "superior occipitofrontal fasciculus",
    anatomical: { text: "The superior occipitofrontal fasciculus runs just beneath the corpus callosum (below its radiation), linking occipital and frontal cortices along the dorsal medial hemisphere.", citations: [mai("21, 155")] },
  },
  {
    name: "supramammillary commissure",
    anatomical: { text: "The supramammillary commissure — the small crossing above the mammillary bodies joining the paired supramammillary nuclei.", citations: [gaz("ch. 9, Memory")] },
  },
  {
    name: "tapetum",
    anatomical: { text: "The tapetum is the callosal sheet sweeping from the splenium along the lateral ventricles' roofs and temporal horns — callosal fibres lining the ventricles before joining occipitotemporal cortices.", citations: [mai("216~372")] },
  },
  {
    name: "thalamic radiation (corona radiata)",
    anatomical: { text: "The thalamic radiation (within the corona radiata) — the collective thalamocortical and corticothalamic fan, segregated into anterior, superior, posterior and sagittal strata.", citations: [mai("79")] },
  },
  {
    name: "uncinate fasciculus",
    anatomical: { text: "The uncinate fasciculus is the hook-shaped ventral association bundle linking orbitofrontal and anterior temporal cortex around the insula — emotion-memory-to-value wiring.", citations: [mai("120~232")] },
    functional: { text: "Frontotemporal integration: face-voice-affect and semantic-retrieval traffic; its integrity tracks social-emotional learning and name recall.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "ventral tegmental decussation",
    anatomical: { text: "The ventral tegmental decussation (of Forel) — the tegmental crossing of rubro-spinal and related descending tegmental fibres beneath the red nuclei.", citations: [duv("midbrain, tegmentum")] },
  },

  {
    name: "root",
    anatomical: { text: "The abducens (VI) nerve root — motor fibres from the abducens nucleus in the caudal pons, ascending the pontine cistern and entering the cavernous sinus and orbit through the superior orbital fissure to innervate the lateral rectus (abduction of the eye).", citations: [mai("79")] },
    functional: { text: "Sixth-nerve palsy is horizontal diplopia worst at distance — the common isolated ocular-motor palsy.", citations: [gaz("ch. 7, Attention")] },
  },
  {
    name: "auriculotemporal nerve",
    anatomical: { text: "The auriculotemporal nerve — a sensory branch of the mandibular division (V3) that loops around the middle meningeal artery, supplies the temple, external ear and temporomandibular joint, and carries parasympathetic fibres to the parotid gland.", citations: [mai("97, 108~125")] },
  },
  {
    name: "carotid plexus",
    anatomical: { text: "The carotid plexus is the sympathetic net around the internal carotid artery, spawned by the superior cervical ganglion — carrying vasomotor and sudomotor fibres into the cavernous sinus, orbit and, via the deep petrosal nerve, the pterygopalatine ganglion.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "cervical plexus",
    anatomical: { text: "The cervical plexus (C1–C4) weaves beneath the sternocleidomastoid, giving cutaneous branches to the neck and shoulder, motor supply to the strap and scalene muscles, and the phrenic nerve's C3–C5 contribution to the diaphragm.", citations: [mai("55")] },
  },
  {
    name: "root",
    anatomical: { text: "The facial (VII) nerve root — the motor root and nervus intermedius leaving the pontomedullary junction, through the internal acoustic meatus, the facial canal (with the greater petrosal and nerve to stapedius leaving en route) and out the stylomastoid foramen to the muscles of facial expression.", citations: [mai("217~245, 259, 263, 405, 408, 434")] },
    functional: { text: "All facial movement, taste's anterior tongue, lacrimation and salivation; a pontine lesion spares the forehead (upper-neurone pattern), a canal lesion (Bell's) does not.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "glossopharyngeal nerve",
    anatomical: { text: "The glossopharyngeal (IX) nerve leaves the jugular foramen carrying taste from the posterior third of the tongue, general sensation of pharynx and middle ear, baroreceptor/carotid-body afferents, and parasympathetic fibres to the parotid via the lesser petrosal nerve and otic ganglion.", citations: [mai("191, 193, 428")] },
    functional: { text: "Its testing ground is the gag reflex's afferent limb and the carotid sinus baroreflex.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "greater petrosal nerve",
    anatomical: { text: "The greater petrosal nerve branches from the facial nerve at the geniculate ganglion, runs across the middle fossa's floor, joins the deep petrosal (sympathetic) nerve as the nerve of the pterygoid canal (Vidian nerve) and reaches the pterygopalatine ganglion.", citations: [mai("51, 78~81")] },
    functional: { text: "Parasympathetic supply to lacrimal gland and nasal/palatal mucosa — the tear-and-moisten line of the facial nerve.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "inferior alveolar artery, vein and nerve",
    anatomical: { text: "The inferior alveolar triad runs in the mandibular canal: the artery (from the maxillary) with its vein and the V3 nerve supplying the lower teeth, chin (mental branch) and lip.", citations: [mai("35-38, 47")] },
  },
  {
    name: "infraorbital nerve",
    anatomical: { text: "The infraorbital nerve — the maxillary division's (V2) terminal branch, emerging through the infraorbital foramen to supply the lower eyelid, cheek, upper lip and nasal ala.", citations: [mai("95, 97")] },
  },
  {
    name: "lingual nerve",
    anatomical: { text: "The lingual nerve — the V3 sensory branch descending beside the tongue, carrying general taste-field touch of the anterior two-thirds, joined by the chorda tympani's taste and parasympathetic fibres, and looping the submandibular duct to the submandibular ganglion.", citations: [mai("23, 55, 56")] },
  },
  {
    name: "pterygopalatine ganglion",
    anatomical: { text: "The pterygopalatine (sphenopalatine) ganglion hangs from the maxillary nerve in the pterygopalatine fossa — the parasympathetic relay of the greater petrosal nerve dispatching secretomotor fibres to the lacrimal gland and nasal/palatal glands.", citations: [mai("30, 31, 49")] },
  },
  {
    name: "superior laryngeal nerve",
    anatomical: { text: "The superior laryngeal nerve branches from the vagus below the ganglion, dividing into the internal laryngeal nerve (sensory above the vocal cords) and external laryngeal nerve (motor to cricothyroid).", citations: [mai("37, 38, 39, 40")] },
  },
  {
    name: "sympathetic trunk",
    anatomical: { text: "The sympathetic trunk is the paired paravertebral chain of ganglia from skull base to coccyx — white rami in, grey rami out, the thoracolumbar fight-or-flight wiring ascending to the superior cervical ganglion and descending to the pelvis.", citations: [mai("37-40, 76 418, 419, 435")] },
  },
  {
    name: "trigeminal nerve",
    anatomical: { text: "The trigeminal (V) nerve — the great sensory nerve of the face with a small motor root to mastication; its large root enters the mid-pons and its ganglion sits in Meckel's cave, dividing into ophthalmic (V1), maxillary (V2) and mandibular (V3) divisions.", citations: [mai("83")] },
    functional: { text: "Face sensation, corneal reflex afferent limb, and jaw movement; its spinal tract nucleus' rarity maps the onion-skin face pattern.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "vagus nerve",
    anatomical: { text: "The vagus (X) nerve wanders from the jugular foramen down the neck and thorax into the abdomen — parasympathetic and visceral afferent traffic to heart, lungs and gut, motor to palate/pharynx/larynx, and the body's longest autonomic nerve.", citations: [mai("257~271, 406, 421-424 420-422")] },
    functional: { text: "The gut-brain cable: visceral sensation's main uplink and the parasympathetic downlink; its recurrent laryngeal branch is hoarseness's nerve.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "vestibulocochlear nerve",
    anatomical: { text: "The vestibulocochlear (VIII) nerve carries cochlear (auditory) and vestibular fibres from the inner ear through the internal acoustic meatus to the pontomedullary junction — hearing's cable and the balance system's wire.", citations: [mai("29 406, 409, 417-420, 436")] },
    functional: { text: "Auditory afference ordered tonotopically along the cochlear division; vestibular afference reporting head motion and gravity to the nuclei flanking the fourth ventricle.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },

  {
    name: "(anterior) choroidal artery",
    anatomical: { text: "The anterior choroidal artery — usually from the internal carotid — skirts the optic tract, enters the choroidal fissure to supply the choroid plexus' temporal horn, and sends branches to internal capsule's posterior limb, optic radiation and medial temporal structures.", citations: [mai("22, 26, 52~58")] },
    functional: { text: "Its infarct is the classic hemiparesis-hemianaesthesia-hemianopia triad (the 'three-hemi' syndrome).", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "angular artery and vein",
    anatomical: { text: "The angular artery (facial artery's terminal branch) ascends beside the nose to the medial canthus, anastomosing with the dorsal nasal artery; its vein drains to the facial vein — the dangerous-angle link to the cavernous sinus.", citations: [mai("30, 31 205, 435 268~289")] },
  },
  {
    name: "anterior auricular artery",
    anatomical: { text: "The anterior auricular artery — a superficial temporal branch to the ear's front and the external acoustic meatus region.", citations: [mai("406, 409 406, 409")] },
  },
  {
    name: "anterior inferior cerebellar artery",
    anatomical: { text: "The anterior inferior cerebellar artery arises from the basilar's lower third, courses to the cerebellopontine angle (hugging VII/VIII) and supplies the lateral pontine tegmentum, middle cerebellar peduncle and anterior cerebellum.", citations: [duv("vascularization, AICA")] },
    functional: { text: "AICA infarct: vertigo, ipsilateral deafness and facial weakness — the lateral inferior pontine syndrome.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "ascending pharyngeal artery",
    anatomical: { text: "The ascending pharyngeal artery — the external carotid's smallest branch — climbs the pharynx supplying it, the prevertebral muscles, meningeal branches through the jugular foramen, and anastomoses with the vertebral territory.", citations: [mai("80, 81, 149, 221~283, 404-406, 409, 410, 436")] },
  },
  {
    name: "callosal vein",
    anatomical: { text: "The callosal (pericallosal) vein drains the corpus callosum's surface into the deep venous system toward the internal cerebral veins and vein of Galen.", citations: [duv("deep venous system")] },
  },
  {
    name: "central artery of retina",
    anatomical: { text: "The central retinal artery — the ophthalmic artery's first orbital branch — pierces the optic nerve to run in its core; its occlusion is the sudden painless monocular blindness of central retinal artery occlusion (the eye's stroke), and its pale-filled fundus with cherry-red spot is its signature.", citations: [mai("47")] },
  },
  {
    name: "confluence of sinuses",
    anatomical: { text: "The confluence of sinuses (torcula Herophili) is the dural meeting-point where the superior sagittal, straight and occipital sinuses merge before splitting into the transverse sinuses.", citations: [duv("dural venous sinuses")] },
  },
  {
    name: "deep lingual artery and vein",
    anatomical: { text: "The deep lingual vessels run within the tongue's substance — the lingual artery's terminal intralingual course with its companion vein.", citations: [mai("45")] },
  },
  {
    name: "descending palatine artery",
    anatomical: { text: "The descending palatine artery — from the maxillary artery through the palatine canal — supplies the soft and hard palate, reaching it through the greater/lesser palatine foramina.", citations: [mai("32, 33, 47, 49, 80, 81")] },
  },
  {
    name: "emissary vein",
    anatomical: { text: "Emissary veins are the valveless Channels piercing the skull to connect extracranial veins with the dural sinuses — a route for outside infection inward and for pressure equilibration outward.", citations: [mai("29, 59, 61")] },
  },
  {
    name: "external jugular vein",
    anatomical: { text: "The external jugular vein drains the scalp and face's superficial territory, formed behind the mandible and crossing the sternocleidomastoid to the subclavian vein.", citations: [mai("55, 73")] },
  },
  {
    name: "facial vein",
    anatomical: { text: "The facial vein drains the face's terrain from the medial canthus downward, valveless throughout — its dangerous anastomoses (ophthalmic veins to the cavernous sinus) make the medial face's infections potentially intracranial.", citations: [mai("33-37, 40, 45, 47, 49, 51, 53, 75, 76, 79 76-79")] },
  },
  {
    name: "greater palatine artery, vein and nerve",
    anatomical: { text: "The greater palatine triad emerges on the hard palate through the greater palatine foramen — artery, vein and nerve (V2) supplying palate and gingiva.", citations: [mai("45")] },
  },
  {
    name: "inferior alveolar artery",
    anatomical: { text: "The inferior alveolar artery — the maxillary artery's mandibular branch — enters the mandibular canal to supply the lower jaw, teeth and chin.", citations: [mai("34, 49, 51, 76")] },
  },
  {
    name: "inferior labial artery and vein",
    anatomical: { text: "The inferior labial vessels branch from the facial vessels to the lower lip's substance.", citations: [mai("39, 40")] },
  },
  {
    name: "inferior sagittal sinus",
    anatomical: { text: "The inferior sagittal sinus runs in the falx's free lower edge above the corpus callosum, draining medial hemisphere into the straight sinus at the falcine junction.", citations: [duv("dural venous sinuses")] },
  },
  {
    name: "infraorbital artery",
    anatomical: { text: "The infraorbital artery — the maxillary artery's terminal orbital branch — travels the infraorbital groove/canal with the V2 nerve to the cheek, upper lip and nasal ala.", citations: [mai("31-33, 45, 47, 49, 79")] },
  },
  {
    name: "internal cerebral vein",
    anatomical: { text: "The internal cerebral vein drains the deep hemispheric territory (thalamus, choroid plexus, basal ganglia) along the ventricle's roof, uniting at the vein of Galen beneath the splenium.", citations: [mai("59")] },
  },
  {
    name: "internal nasal vein",
    anatomical: { text: "The internal nasal vein drains the nasal cavity's mucosa into the facial/ophthalmic venous territory.", citations: [mai("51")] },
  },
  {
    name: "labial artery",
    anatomical: { text: "The labial artery — the facial artery's branch to the upper lip, running the vermilion's depth (with its inferior counterpart below).", citations: [mai("79")] },
  },
  {
    name: "lacrimal vein",
    anatomical: { text: "The lacrimal vein drains the lacrimal gland's territory into the superior ophthalmic vein.", citations: [mai("29")] },
  },
  {
    name: "lingual vein",
    anatomical: { text: "The lingual vein drains tongue and floor of mouth into the internal jugular along the lingual artery's course.", citations: [mai("47, 49, 51")] },
  },
  {
    name: "maxillary vein",
    anatomical: { text: "The maxillary vein drains the pterygoid plexus' territory backward to the retromandibular vein.", citations: [mai("53")] },
  },
  {
    name: "middle meningeal artery",
    anatomical: { text: "The middle meningeal artery enters through the foramen spinosum to run the skull's inner grooves between dura and bone — the extradural haematoma's culprit when fractured (classically the pterion's thin roof over its frontal branch).", citations: [mai("28, 29, 53, 55")] },
  },
  {
    name: "middle meningeal artery, parietal branch",
    anatomical: { text: "The parietal (posterior) branch of the middle meningeal artery crosses the temporal bone's inner surface backward — the branch whose groove marks the skull's inner table and bleeds in temporoparietal fractures.", citations: [mai("55, 59")] },
  },
  {
    name: "occipital artery",
    anatomical: { text: "The occipital artery — the external carotid's posterior branch — ascends along the mastoid and occiput supplying scalp, meninges (mastoid branch) and posterior neck muscles.", citations: [mai("25, 30-37, 53~67, 74, 76-78")] },
  },
  {
    name: "occipital vein",
    anatomical: { text: "The occipital vein drains the posterior scalp into the external jugular system, with emissary connections to the transverse sinus.", citations: [mai("25, 31, 34, 63, 65, 73, 74")] },
  },
  {
    name: "ophthalmic vein",
    anatomical: { text: "The superior ophthalmic vein drains the orbit backward through the superior orbital fissure into the cavernous sinus — the valveless route by which facial infection becomes cavernous thrombosis.", citations: [mai("49")] },
  },
  {
    name: "posterior auricular artery and vein",
    anatomical: { text: "The posterior auricular vessels — the external carotid's small branch and its vein — supply and drain the ear's posterior surface and mastoid region.", citations: [mai("34, 35")] },
  },
  {
    name: "posterior cerebral artery",
    anatomical: { text: "The posterior cerebral artery is the basilar artery's terminal pair — sweeping around the midbrain to supply occipital cortex (calcarine branch = striate), inferior temporal surface, thalamus and midbrain via deep perforators.", citations: [mai("18~26, 54-60, 62, 64, 66")] },
    functional: { text: "PCA infarcts produce contralateral homonymous hemianopia (often with macular sparing) and, with deep-branch involvement, thalamic syndromes and memory disruption.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "posterior inferior cerebellar artery",
    anatomical: { text: "The posterior inferior cerebellar artery (PICA) arises from the vertebral artery, loops around the medulla and cerebellar tonsil, supplying the lateral medulla and inferior cerebellum.", citations: [mai("26, 57, 61")] },
    functional: { text: "PICA's territory loss is the lateral medullary (Wallenberg) syndrome — hoarseness, dysphagia, crossed sensory loss, vertigo.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "posterior superior alveolar artery",
    anatomical: { text: "The posterior superior alveolar artery descends from the maxillary artery's third part to supply the upper molars' alveolar territory and maxillary sinus lining.", citations: [mai("32, 33, 45, 47, 79")] },
  },
  {
    name: "pterygoid plexus",
    anatomical: { text: "The pterygoid plexus is the venous web within the pterygoid muscles' cleft, draining the deep face into the maxillary vein — valveless, connected to cavernous sinus and facial vein alike.", citations: [mai("pterygoid region")] },
  },
  {
    name: "retromandibular vein",
    anatomical: { text: "The retromandibular vein runs through the parotid gland behind the mandible, draining the temple and deep face and dividing into anterior (to facial) and posterior (to external jugular) limbs.", citations: [mai("34-36, 38, 51, 53, 73-77")] },
  },
  {
    name: "superior thyroid vein",
    anatomical: { text: "The superior thyroid vein drains the thyroid's upper pole into the internal jugular vein.", citations: [mai("51")] },
  },
  {
    name: "supratrochlear artery",
    anatomical: { text: "The supratrochlear artery — the ophthalmic artery's terminal branch — emerges above the trochlea to supply the forehead's medial scalp, its pulses felt beside the midline.", citations: [mai("233~241, 406, 409, 419, 420")] },
  },
  {
    name: "temporal vein(s)",
    anatomical: { text: "The temporal veins drain the temple's territory into the superficial temporal and retromandibular system.", citations: [mai("26, 27, 29")] },
  },
  {
    name: "transverse facial artery",
    anatomical: { text: "The transverse facial artery — from the superficial temporal within the parotid — crosses the face below the zygomatic arch.", citations: [mai("32, 33, 45, 47, 49, 51, 53")] },
  },
  {
    name: "transverse sinus",
    anatomical: { text: "The transverse sinuses carry the confluence's venous load laterally along the tentorium's attached edge to the sigmoid sinuses; the dural venous outflow's great lateral channels.", citations: [mai("63, 65, 74-76, 78, 79")] },
  },
  {
    name: "vertebral artery",
    anatomical: { text: "The vertebral artery climbs the transverse foramina of C6–C1, hooks over the atlas' arch, pierces the dura and foramen magnum, and joins its fellow to form the basilar artery — the posterior circulation's inlet.", citations: [mai("30-38, 40, 55, 57, 59, 78-81")] },
    functional: { text: "Its territory is the brainstem/cerebellum's supply: dissection or occlusion here is the posterior-circulation stroke's anatomy.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
];
