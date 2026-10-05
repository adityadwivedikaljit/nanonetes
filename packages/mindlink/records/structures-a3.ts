// packages/mindlink/records/structures-a3.ts — Wave A3: temporal, occipital
// and limbic gyri of the Mai 919-index (165 records), plus the whole-organ
// entries the index files under this category. Bhashya citation law as in A2;
// brainstem/cerebellar gross anatomy additionally cites Duvernoy (held).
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

export const structuresA3: readonly StructureDescriptionRecord[] = [
  {
    name: "amygdalostriatal transition area",
    anatomical: { text: "The amygdalostriatal transition area is the zone where amygdaloid tissue blends into the putamen's ventral reach at the anterior temporal lobe's depth — a cytologically mixed band of striatal and amygdaloid cells marking the boundary between the two systems.", citations: [maiNom("AStr")] },
  },
  {
    name: "ambiens gyrus",
    anatomical: { text: "The ambiens gyrus is the small semilunar convolution on the uncus' medial surface, part of the uncinate gyrus complex overlying the amygdala — superficial olfactory-allocortical tissue of the semiannular complex.", citations: [mai("221")] },
  },
  {
    name: "angular gyrus",
    anatomical: { text: "The angular gyrus caps the posterior end of the superior temporal sulcus in the inferior parietal lobule — area 39, heteromodal association cortex joining visual, auditory and somatosensory streams.", citations: [mai("34-40, 45, 47, 76-79")] },
    functional: { text: "Reading, calculation and semantic combination converge here; dominant-hemisphere damage yields the Gerstmann tetrad, and the region is a default-network parietal canopy node.", citations: [gaz("ch. 9, Memory")] },
  },
  {
    name: "angular gyrus, anterior division",
    anatomical: { text: "The anterior division of the angular gyrus, the forward bank of its defining arch around the superior temporal sulcus' end.", citations: [mai("1-52 101~399 410, 420~423")] },
  },
  {
    name: "anterior central operculum",
    anatomical: { text: "The anterior central operculum — the frontal-bank half of the deep opercular cortex behind the inferior frontal gyrus, overlying the insula's anterior face and adjacent to the orofacial motor strip.", citations: [mai("214, 216~244, 405, 406, 413")] },
  },
  {
    name: "anterior subcentral gyrus",
    anatomical: { text: "The anterior subcentral gyrus is the small convolution below the central sulcus' inferior end, between the inferior precentral sulcus and the lateral fissure's posterior ramus — opercular frontoparietal transition cortex.", citations: [maiNom("ASCe")] },
  },
  {
    name: "anterior transverse temporal gyrus",
    anatomical: { text: "The first (anterior) of Heschl's transverse convolutions on the superior temporal plane — in most hemispheres the one carrying the primary auditory core (area 41) with its tonotopic map.", citations: [mai("210~292, 405, 412-414")] },
    functional: { text: "Primary auditory reception: frequency-ordered cortical mapping of sound; the anterior gyrus typically hosts the core.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "arcus parieto-occipitalis, anterior division",
    anatomical: { text: "The anterior division of the parieto-occipital arcus — the arched gyral bundle accompanying the parieto-occipital fissure's course, named in the Vogt-style medial-surface nomenclature.", citations: [maiNom("APOc-a")] },
  },
  {
    name: "arcus parieto-occipitalis, posterior division",
    anatomical: { text: "The posterior division of the parieto-occipital arcus, the arched gyral band behind the parieto-occipital fissure.", citations: [maiNom("APOc-p")] },
  },
  {
    name: "basal operculum",
    anatomical: { text: "The basal operculum is the opercular floor where frontal and temporal curtains meet beneath the insula — the deep junction of frontal and temporal opercular cortex at the fissure's root.", citations: [maiNom("BOp")] },
  },
  {
    name: "brainstem",
    anatomical: { text: "The brainstem is the brain's caudal stalk — midbrain, pons and medulla — carrying the long ascending and descending pathways between cord and forebrain, the nuclei of cranial nerves III–XII, the reticular formation, and the cerebellar peduncles on its way.", citations: [duv("surface anatomy, whole brainstem")] },
    functional: { text: "The vital infrastructure: consciousness pacing (reticular activating system), respiratory and cardiovascular programmes, gaze and swallow machinery — the structures that cannot fail.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "central operculum (Rolandi)",
    anatomical: { text: "The central operculum (of Rolando) is the opercular strip buried at the fissure's depth where the central sulcus' axis continues — frontoparietal opercular cortex hiding the second somatosensory region's anterior field.", citations: [mai("96, 412, 413")] },
    functional: { text: "SII territory: bilateral tactile integration at the deep operculum.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "cerebellar hemisphere",
    anatomical: { text: "The cerebellar hemisphere is the lateral, massively foliated cerebellar mass — three-layered cortex corrugated into lobules I–X over a white core with the deep nuclei, peduncled to the brainstem and housed in the posterior fossa.", citations: [mai("57-60")] },
    functional: { text: "Movement's calibration engine: the lateral hemispheres plan and time skilled action and join language/working-memory loops; damage gives ipsilateral limb ataxia.", citations: [gaz("ch. 8, Action")] },
  },
  {
    name: "cerebellum",
    anatomical: { text: "The cerebellum is the hindbrain's great movement-calibration organ — paired hemispheres and midline vermis of foliated three-layer cortex over deep nuclei, attached to the brainstem by three paired peduncles, beneath the tentorium in the posterior fossa.", citations: [duv("cerebellum, gross anatomy")] },
    functional: { text: "It compares intended with performed movement and corrects in real time, times intervals to the tens of milliseconds, and participates in language and cognition through closed loops with prefrontal cortex.", citations: [gaz("ch. 8, Action")] },
  },
  {
    name: "cuneal point",
    anatomical: { text: "The cuneal point — the named apex of the cuneus at the occipital pole's medial surface, where the calcarine and parieto-occipital sulci converge; a landmark of the striate cortex's posterior extent.", citations: [mai("25")] },
  },
  {
    name: "cuneolingual gyrus (in depth)",
    anatomical: { text: "The cuneolingual gyrus is the buried gyral bridge in the depths between cuneus and lingual gyrus, joining the two across the calcarine sulcus' bed — cortex of the visual continuity beneath the surface.", citations: [mai("166-169, 173")] },
  },
  {
    name: "cuneus",
    anatomical: { text: "The cuneus is the wedge of medial occipital cortex between the calcarine and parieto-occipital sulci, apex at the pole; its calcarine bank is striate cortex, its upper reach visual association.", citations: [mai("20, 63-68, 80, 81, 82, 84, 97")] },
    functional: { text: "The upper visual field's cortical ground: cuneal (lower-bank) V1 represents the contralateral lower quadrant; cuneal damage yields inferior quadrantanopia.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "dentate gyrus",
    anatomical: { text: "The dentate gyrus is the hippocampal formation's notched (dentated) band — a three-layered allocortical strip between the hippocampus and the parahippocampal gyrus, whose granule cells receive perforant-path input and feed CA3 via mossy fibres.", citations: [mai("25, 78, 79, 81, 229~299")] },
    functional: { text: "Pattern separation: the dentate's sparse, adult-neurogenic granule code keeps similar memories distinct — the gate through which all episodic input enters the trisynaptic loop.", citations: [gaz("ch. 9, Memory")] },
  },
  {
    name: "diverticulum unci",
    anatomical: { text: "The diverticulum of the uncus — a small named pocket of uncal cortex in the anterior medial temporal region, part of the uncus' folded semilunar complex.", citations: [mai("220, 221")] },
  },
  {
    name: "fasciolar gyrus",
    anatomical: { text: "The fasciolar gyrus is the thin gyral band continuing the indusium griseum around the splenium — the vestigial hippocampal continuation's caudal arch above the callosal splenium.", citations: [mai("60, 81, 292")] },
  },
  {
    name: "frontomarginal gyrus",
    anatomical: { text: "The frontomarginal gyrus is the short orbital-surface convolution at the frontal pole, bordered by the frontomarginal sulcus — a supranumerary, human-prominent gyral fold marking the pole's orbital transition.", citations: [mai("95-97, 102~118, 406~411")] },
  },
  {
    name: "fusiform gyrus",
    anatomical: { text: "The fusiform (occipitotemporal) gyrus lies on the basal occipitotemporal surface between the inferior temporal sulcus above and the collateral sulcus below, spanning occipital to mid-temporal levels; its lateral bank carries face- and category-selective fields.", citations: [mai("23, 49-64, 75-80, 95-97, 166~375, 406-408, 410- 215 412")] },
    functional: { text: "High-order visual recognition: the fusiform face area for identity, expert within-category discrimination, colour-form binding; bilateral damage is prosopagnosia.", citations: [gaz("ch. 6, Object Recognition")] },
  },
  {
    name: "fusiform gyrus, posterior part",
    anatomical: { text: "The posterior division of the fusiform gyrus, at the occipital end where it narrows between the inferior occipital and lingual cortices.", citations: [mai("352~393")] },
  },
  {
    name: "gyri Andreae Retzii",
    anatomical: { text: "The gyri of Andrea Retzius — the historical name for the uncinate/semilunar gyral folds of the uncus' medial surface, retained in the atlas nomenclature for the uncus' band gyri.", citations: [maiNom("ARG")] },
  },
  {
    name: "gyrus ambiens",
    anatomical: { text: "The gyrus ambiens is the semilunar gyral fold on the uncus' medial aspect overlying the amygdala — superficial allocortex of the semiannular complex, continuous with the prepiriform olfactory cortex.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "gyrus descendens",
    anatomical: { text: "The gyrus descendens is the descending occipital convolution running down from the gyrus descendens' origin near the transverse occipital sulcus toward the inferior occipital region — a named occipital fold of the lateral surface.", citations: [mai("95, 97, 382~399, 405~410")] },
  },
  {
    name: "gyrus semilunaris",
    anatomical: { text: "The semilunar gyrus is the crescentic fold capping the uncus' anterior surface, overlying the amygdala and forming part of the olfactory (piriform) cortex's superficial band.", citations: [mai("203, 205, 209, 211, 215, 221")] },
    functional: { text: "Piriform (primary olfactory) cortex territory: the first cortical processing of odour identity.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "gyrus uncinate",
    anatomical: { text: "The uncinate gyrus is the hooked anterior fold of the uncus complex, uniting the semilunar and ambient gyri across the uncal notch — uncal allocortex over the amygdala's head.", citations: [mai("229, 230")] },
  },
  {
    name: "inferior frontopolar gyrus",
    anatomical: { text: "The inferior frontopolar gyrus — the ventral-most gyral limb of the frontal pole's frontopolar complex, above the frontomarginal sulcus' orbital end.", citations: [mai("95, 97, 102~118, 406~411")] },
  },
  {
    name: "inferior lingual gyrus",
    anatomical: { text: "The inferior lingual gyrus — the lower division of the lingual gyrus on the medial occipital surface below the lingual sulcus, ventral visual association cortex.", citations: [mai("328~340")] },
  },
  {
    name: "inferior lingual gyrus",
    anatomical: { text: "A second nomenclature entry of the inferior lingual gyrus (abbreviated ILgG in the index) at its medial-occipital position.", citations: [mai("97, 406~411")] },
  },
  {
    name: "inferior lingual gyrus, lateral part",
    anatomical: { text: "The lateral division of the inferior lingual gyrus, toward the fusiform/occipitotemporal transition.", citations: [mai("342~387")] },
  },
  {
    name: "inferior lingual gyrus, medial part",
    anatomical: { text: "The medial division of the inferior lingual gyrus, adjoining the calcarine sulcus' lower bank.", citations: [mai("342~382 226, 227")] },
  },
  {
    name: "inferior occipital gyrus",
    anatomical: { text: "The inferior occipital gyrus is the ventralmost lateral occipital convolution, below the inferior occipital sulcus, continuous over the occipitotemporal margin with the fusiform gyrus.", citations: [mai("95-97, 342~399, 405-407, 410-413")] },
    functional: { text: "Early ventral-stream categorisation: occipital face and letter-string patches here seed fusiform and word-form systems.", citations: [gaz("ch. 6, Object Recognition")] },
  },
  {
    name: "inferior rostral gyrus",
    anatomical: { text: "The inferior rostral gyrus — the lower limb of the rostral (prostriate-supracallosal) gyral complex on the medial frontal surface near the rostrum.", citations: [mai("46-50")] },
  },
  {
    name: "inferior sagittal gyrus",
    anatomical: { text: "The inferior sagittal gyrus — a named gyral band of the medial occipital surface in the atlas's sagittal-gyral nomenclature, below the superior sagittal gyrus near the parieto-occipital transition.", citations: [mai("97, 405, 406, 409, 410 419-425")] },
  },
  {
    name: "inferior temporal gyrus",
    anatomical: { text: "The inferior temporal gyrus runs along the temporal lobe's lower convexity between the inferior temporal sulcus and the occipitotemporal sulcus, from pole into ventral occiput; high-order ventral-stream association cortex.", citations: [mai("22-27, 49-64, 73-79, 95-97, 156~375, 425")] },
    functional: { text: "Invariant object and face identity feeding semantic memory; an IT seed was among the default network's defining regions.", citations: [gaz("ch. 6, Object Recognition")] },
  },
  {
    name: "inferior temporopolar region",
    anatomical: { text: "The inferior temporopolar region — the ventral sector of the temporal pole's cortex at the junction with inferior temporal gyrus and fusiform cortex.", citations: [mai("147~177, 411")] },
  },
  {
    name: "infundibular stalk",
    anatomical: { text: "The infundibular stalk is the funnel-shaped cable joining the hypothalamus' tuber cinereum to the pituitary gland, carrying the hypophyseal portal vessels and the neurosecretory fibres to the posterior lobe.", citations: [mai("53, 197, 199, 203, 205")] },
    functional: { text: "The neuroendocrine bridge: portal blood carries releasing factors to the adenohypophysis; section of the stalk disconnects hypothalamic control of the pituitary.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "insular gyrus",
    anatomical: { text: "The insular gyri — the short gyri of the insular surface proper: the three short gyri of the insula's anterior lobule and the two long gyri of its posterior lobule, separated by the insular central sulcus.", citations: [mai("148~172")] },
  },

  {
    name: "insular pole",
    anatomical: { text: "The insular pole — the insula's anteroventral tip, where its short gyri converge toward the limen insulae and the frontal operculum's undersurface.", citations: [mai("407, 412")] },
  },
  {
    name: "isthmus",
    anatomical: { text: "The isthmus (of the cingulate gyrus) — the narrow cingulate bridge around the splenium joining cingulate cortex to the parahippocampal gyrus.", citations: [mai("97, 406")] },
  },
  {
    name: "lamina terminalis",
    anatomical: { text: "The lamina terminalis is the thin grey-glial sheet closing the third ventricle's anterior wall, stretching from the optic chiasm to the anterior commissure — the adult remnant of the neural tube's rostral closure.", citations: [mai("25, 84, 179, 181, 185, 187")] },
    functional: { text: "Home of the circumventricular organ OVLT — a fenestrated osmoreceptor zone that senses plasma osmolality and drives thirst and vasopressin release.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "lateral fusiform gyrus",
    anatomical: { text: "The lateral fusiform gyrus — a named lateral division of the fusiform complex in the atlas nomenclature, toward the occipitotemporal sulcus.", citations: [mai("97")] },
  },
  {
    name: "limen insulae",
    anatomical: { text: "The limen insulae is the insula's threshold — the gyral gateway where the orbital surface's posterior end meets the temporal pole's anterior limb across the fissure's root, marking the insular circle's entry point.", citations: [mai("80, 82, 83, 178-181, 184-187, 191")] },
  },
  {
    name: "medulla oblongata",
    anatomical: { text: "The medulla oblongata is the brainstem's lower segment from the pons' edge to the cervicomedullary junction — pyramids and olives ventrally, fourth-ventricle floor dorsally, cranial nerve nuclei IX–XII within, and the pyramidal decussation at its base.", citations: [duv("medulla oblongata")] },
    functional: { text: "The vital floor: respiratory rhythm, vasomotor control, swallowing and vomiting centres; 'brainstem death' is in practice medullary arrest.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "middle frontopolar gyrus",
    anatomical: { text: "The middle gyral limb of the frontopolar complex, between the superior and inferior frontopolar gyri at the frontal pole.", citations: [maiNom("MFPG")] },
  },
  {
    name: "middle occipital gyrus",
    anatomical: { text: "The middle occipital gyrus is the largest lateral occipital convolution, between the superior and inferior occipital sulci; its lateral bank hosts the object-sensitive lateral occipital complex and borders MT+.", citations: [mai("95, 96, 370~388, 404-406, 411-413 97, 172~181, 407, 409")] },
    functional: { text: "Shape and object identity waystation; damage contributes to visual agnosia, and its anterior edge is the motion hub's neighborhood.", citations: [gaz("ch. 6, Object Recognition")] },
  },
  {
    name: "middle sagittal gyrus",
    anatomical: { text: "The middle sagittal gyrus — the middle member of the atlas's sagittal (medial occipital) gyral series near the parieto-occipital transition.", citations: [mai("97, 376~393, 404, 405, 409, 410")] },
  },
  {
    name: "middle temporal gyrus",
    anatomical: { text: "The middle temporal gyrus stretches between the superior and inferior temporal sulci from pole to occipital crossing; its posterior end merges into the occipitotemporal (area 37) transition.", citations: [mai("408, 412-414")] },
    functional: { text: "Language's middle-temporal core (with STG/IFG the modern language network), lexical-semantic access, and motion associations anteriorly.", citations: [gaz("ch. 11, Language")] },
  },
  {
    name: "occipital gyrus (gyri)",
    anatomical: { text: "The occipital gyri collectively — the lateral occipital convolutions (superior, middle, inferior) and their medial companions as a group term of the atlas nomenclature.", citations: [mai("409-411")] },
  },
  {
    name: "occipital pole",
    anatomical: { text: "The occipital pole is the hemisphere's most posterior tip where the occipital gyri converge; medially the cuneus above and lingual below flank it, and striate cortex wraps onto its surfaces.", citations: [mai("96, 97")] },
    functional: { text: "The macular (central-vision) end of the V1 map — pole infarcts give central scotomas; pole cortex survives many posterior-circulation strokes via middle-cerebral collaterals (macular sparing).", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "occipito-temporal gyrus",
    anatomical: { text: "The occipito-temporal (fusiform) gyrus — the group term for the fusiform complex spanning occipital to temporal basal surfaces.", citations: [maiNom("OTG")] },
  },
  {
    name: "olfactory bulb",
    anatomical: { text: "The olfactory bulb is the flattened ovoid telencephalic outgrowth on the cribriform plate where olfactory-nerve axons synapse in glomeruli onto mitral and tufted cells — the first relay of smell.", citations: [mai("47 174~209, 407")] },
    functional: { text: "Odour-quality mapping by glomerular convergence; the only sensory relay reaching cortex without a thalamic gate.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "olfactory trigone",
    anatomical: { text: "The olfactory trigone is the small triangular field where the olfactory tract splits into its medial and lateral striae at the anterior perforated substance.", citations: [maiNom("OTr")] },
  },
  {
    name: "optic papilla",
    anatomical: { text: "The optic papilla (optic disc) is the retina's blind spot where ganglion-cell axons leave the eye as the optic nerve — the visible disc at the fundus whose swelling signals raised intracranial pressure (papilloedema).", citations: [mai("45")] },
  },
  {
    name: "parieto-occipital arc, anterior part",
    anatomical: { text: "The anterior part of the parieto-occipital arc — the gyral arch accompanying the parieto-occipital fissure's anterior course on the medial surface.", citations: [maiNom("POc-A")] },
  },
  {
    name: "parieto-occipital arc, posterior part",
    anatomical: { text: "The posterior part of the parieto-occipital arc, the gyral band behind the fissure toward the occipital pole.", citations: [maiNom("POc-P")] },
  },
  {
    name: "perisplenial gyri (von Economo)",
    anatomical: { text: "The perisplenial gyri of von Economo — the gyral ring around the corpus callosum's splenium in von Economo and Koskinas' nomenclature, comprising the isthmus and retrosplenial folds.", citations: [maiNom("PSG")] },
  },
  {
    name: "planum polare",
    anatomical: { text: "The planum polare is the flat superior temporal plane anterior to Heschl's gyrus, running toward the temporal pole along the insula's edge — anteroventral auditory belt/parabelt territory.", citations: [mai("55, 56, 148~249, 406-408, 412-414")] },
    functional: { text: "Complex sound-pattern and melody processing feeding anterior temporal semantics — the auditory 'what' stream's forward reach.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "planum polare, lateral part",
    anatomical: { text: "The lateral division of the planum polare, toward the superior temporal sulcus' origin.", citations: [mai("184~225")] },
  },
  {
    name: "planum temporale",
    anatomical: { text: "The planum temporale is the flat superior temporal plane behind Heschl's gyrus, ending at the lateral fissure's posterior end; markedly larger in the language-dominant hemisphere — the classic human asymmetry.", citations: [maiNom("PTe")] },
    functional: { text: "Speech-sound categorisation and audiomotor integration; its asymmetry anatomically flags the dominant hemisphere's language specialisation.", citations: [gaz("ch. 11, Language")] },
  },
  {
    name: "pons",
    anatomical: { text: "The pons is the brainstem's bulging middle segment — ventral basis of transverse pontocerebellar fibres and bundled corticospinal fibres, dorsal tegmentum with fifth–eighth nerve nuclei around the fourth ventricle's floor, and the middle cerebellar peduncles flanking it.", citations: [mai("27, 29, 55-57, 82, 84, 235~263")] },
    functional: { text: "Cortex-to-cerebellum broadcast (the brain's largest pathway) plus the face's nuclear home; ventral pontine stroke with tegmental sparing is locked-in syndrome.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "posterior angular gyrus",
    anatomical: { text: "The posterior angular gyrus — the angular gyrus' rearward division toward the intraparietal and transverse occipital sulci.", citations: [mai("95, 96, 330~382, 402-405, 411-413")] },
  },
  {
    name: "posterior central operculum",
    anatomical: { text: "The posterior central operculum — the parietal-bank half of the deep operculum behind the central sulcus' axis, over the insula's posterior face; second somatosensory cortex's principal seat.", citations: [mai("228~255, 404, 405, 413, 414")] },
  },
  {
    name: "posterior subcentral gyrus",
    anatomical: { text: "The posterior subcentral gyrus — the small convolution below the central sulcus' end on the parietal side, between the postcentral sulcus' inferior end and the lateral fissure.", citations: [mai("96")] },
  },
  {
    name: "posterior transverse temporal gyrus",
    anatomical: { text: "The second (posterior) of Heschl's transverse convolutions — often auditory belt/parabelt rather than core, and the more variable of the pair.", citations: [mai("252~292, 404, 405")] },
  },
  {
    name: "precallosal gyrus",
    anatomical: { text: "The precallosal gyrus — the thin gyral fold in front of the corpus callosum's genu (the indusium griseum's rostral continuation), part of the vestigial hippocampal arc.", citations: [mai("97, 142~159")] },
  },
  {
    name: "preoccipital notch",
    anatomical: { text: "The preoccipital notch (temporo-occipital incisure) is the named notch on the hemisphere's inferior-lateral margin that traditionally bounds temporal from occipital lobe — an imaginary line from it to the parieto-occipital sulcus completes the boundary.", citations: [mai("96, 97")] },
  },
  {
    name: "radiation of straight gyrus",
    anatomical: { text: "The radiation of the straight gyrus — the small white-fibre fan leaving the gyrus rectus, named in the atlas's fiber nomenclature.", citations: [maiNom("rsg")] },
  },
  {
    name: "radiation of straight gyrus",
    anatomical: { text: "A second nomenclature entry (abbreviation sgr) of the straight gyrus' radiation.", citations: [maiNom("sgr")] },
  },
  {
    name: "rostral gyrus",
    anatomical: { text: "The rostral gyrus is the orbital-surface convolution behind the fronto-orbital sulcus, between olfactory sulcus and the orbital complex's rear limb — medial orbitofrontal cortex.", citations: [mai("97, 118~154, 406~410")] },
    functional: { text: "Medial orbitofrontal value cortex adjoining the subcallosal mood circuitry.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "spinal cord",
    anatomical: { text: "The spinal cord is the CNS's caudal cable — segmented cervical, thoracic, lumbar and sacral levels of butterfly-centred grey matter surrounded by ascending and descending white columns, ending as the conus medullaris around L1–L2.", citations: [mai("35")] },
    functional: { text: "The body's final common path and its sensory entry: reflex integration, ascending modality columns, and descending motor control.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "straight gyrus",
    anatomical: { text: "The straight gyrus (gyrus rectus) is the narrow medial orbital convolution between the olfactory sulcus and the medial orbital margin, from pole to subcallosal area, carrying the olfactory bulb and tract upon it.", citations: [maiNom("SG")] },
  },
  {
    name: "striate area (Brodmann area 17)",
    anatomical: { text: "The striate area — primary visual cortex (V1, area 17) lining the calcarine sulcus' banks, named for the line of Gennari myelinated stria that marks it histologically.", citations: [mai("31, 33, 80")] },
    functional: { text: "The first cortical image: retinotopic maps, orientation and ocular-dominance columns; its destruction is contralateral homonymous hemianopia.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "subcallosal gyrus",
    anatomical: { text: "The subcallosal gyrus (parolfactory area) sits below the callosal rostrum between the anterior commissure and the chiasm region — area 25's subgenual territory and the septal cortex's cortical face.", citations: [mai("149, 166")] },
    functional: { text: "Mood regulation's subgenual choke point: metabolic hyperactivity marks treatment-resistant depression; DBS here remits a subset.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    name: "subsplenial gyrus",
    anatomical: { text: "The subsplenial gyrus — the gyral fold beneath the splenium joining the isthmus to the lingual gyrus across the callosal underside.", citations: [mai("299, 300, 303, 304")] },
  },

  {
    name: "superior frontopolar gyrus",
    anatomical: { text: "The superior frontopolar gyrus — the dorsal gyral limb of the frontal pole's frontopolar complex, above the frontopolar sulci.", citations: [mai("95-7, 102~124, 404-406, 409-411")] },
  },
  {
    name: "superior lingual gyrus",
    anatomical: { text: "The superior lingual gyrus — the upper division of the lingual gyrus adjoining the calcarine sulcus' lower bank on the medial occipital surface.", citations: [mai("52, 53, 226, 228, 232, 328~369")] },
  },
  {
    name: "superior lingual gyrus",
    anatomical: { text: "A second nomenclature entry (SLgG) of the superior lingual gyrus at its parieto-occipital position.", citations: [mai("97, 405-407, 409-411")] },
  },
  {
    name: "superior medullary velum",
    anatomical: { text: "The superior medullary velum is the thin white sheet forming the fourth ventricle's upper roof, stretching between the superior cerebellar peduncles, with the trochlear nerves decussating in it.", citations: [mai("58")] },
  },
  {
    name: "superior occipital gyrus",
    anatomical: { text: "The superior occipital gyrus caps the occipital convexity's dorsal margin between the transverse occipital sulcus and the middle occipital sulcus — dorsal-stream association cortex (V3/V3A adjacency).", citations: [mai("95-97, 394, 399, 404-406, 410-412")] },
  },
  {
    name: "superior occipital gyrus, lat part",
    anatomical: { text: "The lateral division of the superior occipital gyrus on the convexity proper.", citations: [mai("382, 384, 387, 388, 390, 393")] },
  },
  {
    name: "superior occipital gyrus, medial part",
    anatomical: { text: "The medial division of the superior occipital gyrus, toward the parieto-occipital arc on the medial surface's edge.", citations: [mai("376~393")] },
  },
  {
    name: "superior rostral gyrus",
    anatomical: { text: "The superior rostral gyrus — the upper limb of the rostral gyral complex on the medial frontal surface near the callosal rostrum.", citations: [mai("45, 46-51")] },
  },
  {
    name: "superior sagittal gyrus",
    anatomical: { text: "The superior sagittal gyrus — the upper member of the atlas's sagittal (medial occipital) gyral series along the parieto-occipital transition.", citations: [mai("404-406, 409, 410")] },
  },
  {
    name: "superior sagittal gyrus, anterior part",
    anatomical: { text: "The anterior division of the superior sagittal gyrus — the forward segment of the upper member of the atlas's sagittal (medial occipital) gyral series, running along the parieto-occipital transition toward the cuneus.", citations: [mai("95")] },
  },
  {
    name: "superior sagittal gyrus, posterior part",
    anatomical: { text: "The posterior division of the superior sagittal gyrus, toward the occipital pole.", citations: [mai("95 150, 153, 154")] },
  },
  {
    name: "superior temporal gyrus",
    anatomical: { text: "The superior temporal gyrus forms the temporal lobe's upper bank from pole to behind, bordered by the lateral fissure above and the superior temporal sulcus below; its deep surface hides Heschl's gyri and the plana, its posterior territory is Wernicke's region in the dominant hemisphere.", citations: [maiNom("STG")] },
    functional: { text: "Auditory association and language comprehension's superior bank; posterior dominant damage yields sensory (fluent) aphasia.", citations: [gaz("ch. 11, Language")] },
  },
  {
    name: "supramarginal gyrus",
    anatomical: { text: "The supramarginal gyrus arches over the lateral fissure's upturned end in the inferior parietal lobule — area 40, continuous behind with the angular gyrus.", citations: [mai("15-21, 60-65, 73-75, 95, 96, 228~327, 402- 25, 29, 55, 57 405, 411-414")] },
    functional: { text: "Phonological working memory and praxis in the dominant hemisphere (conduction-aphasia territory); empathy and context reading on the right.", citations: [gaz("ch. 11, Language")] },
  },
  {
    name: "temporal lobe",
    anatomical: { text: "The temporal lobe extends from the temporal pole to the preoccipital notch beneath the lateral fissure: superior, middle and inferior temporal gyri laterally, occipitotemporal and parahippocampal bands below, the hippocampal formation and amygdala medially, and the auditory plana on its superior plane.", citations: [mai("28, 29, 51, 55")] },
    functional: { text: "Hearing, comprehension and memory's lobe: auditory analysis, language comprehension (dominant posterior), declarative memory's medial machinery, and the amygdala's affective evaluation.", citations: [gaz("ch. 9, Memory")] },
  },
  {
    name: "temporal operculum",
    anatomical: { text: "The temporal operculum is the temporal lobe's superior curtain over the insula — the planum polare, Heschl's gyri and planum temporale folded into the fissure's floor.", citations: [mai("74-77, 96")] },
  },
  {
    name: "temporal pole",
    anatomical: { text: "The temporal pole is the temporal lobe's anterior tip where its gyri coalesce ahead of the sulcal pattern — dysgranular-to-granular association cortex bridging neocortex to limbic temporopolar fields.", citations: [mai("26, 27, 49, 50, 51, 96, 407, 408, 410-412")] },
    functional: { text: "Unique-entity semantics (people, places) and affective-social colouring of perception; anterior temporal damage (frontotemporal dementia) dissolves semantic knowledge.", citations: [gaz("ch. 11, Language")] },
  },
  {
    name: "temporopolar gyrus",
    anatomical: { text: "The temporopolar gyrus — the pole's own gyral formation as a named convolution in the atlas nomenclature.", citations: [mai("95, 97, 156~172, 407, 408, 411-413")] },
  },

  {
    name: "anterior occipital sulcus",
    anatomical: { text: "The anterior occipital sulcus runs across the occipital lobe's anterior convexity near its temporal boundary — a variable fold of the occipitotemporal transition.", citations: [mai("29 430")] },
  },
  {
    name: "anterior occipital sulcus, dorsal segment",
    anatomical: { text: "The dorsal segment of the anterior occipital sulcus, toward the convexity's upper edge.", citations: [mai("33")] },
  },
  {
    name: "anterior occipital sulcus, inferior ramus",
    anatomical: { text: "The inferior ramus of the anterior occipital sulcus, descending toward the occipitotemporal margin.", citations: [mai("27, 28, 51, 53")] },
  },
  {
    name: "anterior occipital sulcus, superior ramus",
    anatomical: { text: "The superior ramus of the anterior occipital sulcus, climbing toward the lateral occipital sulcus.", citations: [mai("78-80")] },
  },
  {
    name: "anterior subcentral sulcus",
    anatomical: { text: "The anterior subcentral sulcus bounds the anterior subcentral gyrus, between the inferior precentral sulcus' end and the lateral fissure's posterior ramus.", citations: [maiNom("ascs")] },
  },
  {
    name: "anterior transverse collateral sulcus",
    anatomical: { text: "The anterior transverse collateral sulcus — a transverse branch of the collateral complex on the basal occipitotemporal surface, named in the atlas nomenclature.", citations: [maiNom("atcos")] },
  },
  {
    name: "calcarine sulcus",
    anatomical: { text: "The calcarine sulcus runs horizontally along the medial occipital surface from near the parieto-occipital sulcus to the pole; primary visual cortex lines its banks as the striate stripe.", citations: [maiNom("cs")] },
    functional: { text: "The visual retina-of-record: strict retinotopy (periphery posterior, centre anterior; fields invert across the sulcus); total unilateral destruction is contralateral homonymous hemianopia.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    name: "calcarine sulcus, anterior part",
    anatomical: { text: "The anterior part of the calcarine sulcus, from its junction with the parieto-occipital sulcus forward beneath the isthmus.", citations: [mai("97, 214-216, 286~353 227")] },
  },
  {
    name: "calcarine sulcus, central part",
    anatomical: { text: "The central part of the calcarine sulcus — the segment carrying the striate cortex's mid-map.", citations: [maiNom("ccs")] },
  },
  {
    name: "calcarine sulcus, central part",
    anatomical: { text: "A second nomenclature entry (cs-c) of the calcarine sulcus' central segment at its occipital course.", citations: [mai("354~383")] },
  },
  {
    name: "callosal sulcus",
    anatomical: { text: "The callosal sulcus is the groove embracing the corpus callosum's dorsal surface, separating it from the cingulate gyrus along the genu, body and splenium.", citations: [maiNom("cals")] },
  },
  {
    name: "central sulcus",
    anatomical: { text: "The central sulcus (of Rolando) runs obliquely from the midline down toward the lateral fissure, separating precentral motor from postcentral sensory cortex — the frontal–parietal boundary of record.", citations: [mai("55, 95-97, 214~299")] },
    functional: { text: "The hemisphere's most important surface landmark; the hand knob ('omega sign') within it marks the hand motor area.", citations: [gaz("ch. 8, Action")] },
  },
  {
    name: "choroidal fissure",
    anatomical: { text: "The choroidal fissure is the C-shaped cleft along the lateral ventricle's choroid plexus, between the fornix and the thalamus (and the C-shaped sweep into the temporal horn) — the route by which choroid plexus invaginates into the ventricles.", citations: [maiNom("chf")] },
  },
  {
    name: "circular insular sulcus",
    anatomical: { text: "The circular sulcus rings the insula on all sides, separating it from the frontal, parietal and temporal opercula; opening the lateral fissure reveals the annular groove enclosing the insular surface.", citations: [mai("150~287")] },
  },
  {
    name: "collateral sulcus (medial occipitotemporal sulcus)",
    anatomical: { text: "The collateral sulcus runs anteroposteriorly on the basal surface between the fusiform/parahippocampal complex laterally and the entorhinal/lingual cortex medially — the deep groove guarding the medial temporal limbic band.", citations: [mai("97, 268~385")] },
    functional: { text: "The surgeon's guide to the memory-critical resection margin: its medial bank is entorhinal/parahippocampal memory cortex.", citations: [gaz("ch. 9, Memory")] },
  },
  {
    name: "collateral sulcus, occipital ramus",
    anatomical: { text: "The occipital ramus of the collateral sulcus, running beneath the lingual and posterior fusiform cortex.", citations: [mai("97")] },
  },
  {
    name: "collateral sulcus, temporal ramus",
    anatomical: { text: "The temporal ramus of the collateral sulcus, along the anterior basal temporal surface beside the entorhinal cortex.", citations: [mai("95, 97, 210, 214, 216, 217")] },
  },
  {
    name: "cuneal limiting sulcus",
    anatomical: { text: "The cuneal limiting sulcus — one of the Vogt-named limiting sulci bounding the cuneus, on the medial occipital surface.", citations: [mai("97, 376, 378, 382-385, 388, 389")] },
  },
  {
    name: "diagonal sulcus",
    anatomical: { text: "The diagonal sulcus (of Eberstaller) cuts diagonally across the inferior frontal gyrus' opercular part when present — a common human variant fold within Broca's territory.", citations: [mai("96, 154, 156")] },
    functional: { text: "A variant landmark inside area 44; neurosurgical and imaging parcellations of Broca's region note its presence.", citations: [gaz("ch. 11, Language")] },
  },
  {
    name: "endorhinal sulcus",
    anatomical: { text: "The endorhinal sulcus bounds the anterior perforated substance, marking the boundary between orbital surface and the piriform/entorhinal zone at the limen insulae.", citations: [maiNom("ers")] },
  },
  {
    name: "fragmentosus sulcus",
    anatomical: { text: "The fragmentosus sulcus — a small fragmented accessory sulcus of the orbital surface named in the atlas nomenclature.", citations: [mai("97, 124, 125-127, 130-133, 136")] },
  },
  {
    name: "frontomarginal sulcus",
    anatomical: { text: "The frontomarginal sulcus bounds the frontomarginal gyrus at the frontal pole, separating pole from orbital surface — a constant human sulcus (Wernicke's).", citations: [mai("96, 97")] },
  },
  {
    name: "frontopolar sulcus",
    anatomical: { text: "The frontopolar sulci are the short grooves segmenting the frontopolar gyral complex at the pole's tip.", citations: [mai("103 196~228, 231~292, 404~413")] },
  },
  {
    name: "Heschl sulcus",
    anatomical: { text: "Heschl's sulcus is the short groove limiting Heschl's transverse gyrus (typically posterior to it) on the superior temporal plane.", citations: [maiNom("sH")] },
  },
  {
    name: "hippocampal fissure",
    anatomical: { text: "The hippocampal fissure is the transverse groove between the dentate gyrus/fimbria below and the parahippocampal shoulder above — the vestige of the hippocampal sulcus along which the archicortex folded.", citations: [maiNom("hf")] },
  },
  {
    name: "inferior frontopolar sulcus",
    anatomical: { text: "The inferior frontopolar sulcus separates the inferior from the middle frontopolar gyrus at the pole's ventral aspect.", citations: [mai("95, 97, 102~113")] },
  },
  {
    name: "inferior occipital sulcus",
    anatomical: { text: "The inferior occipital sulcus separates the inferior from the middle occipital gyrus on the occipital convexity.", citations: [mai("95-97, 354~385")] },
  },
  {
    name: "inferior sagittal sulcus (S. limitans superior)",
    anatomical: { text: "The inferior sagittal sulcus — the 'superior limiting sulcus' of the medial occipital sagittal-gyral series in the atlas nomenclature.", citations: [mai("55, 57, 378~389 423")] },
  },
  {
    name: "inferior temporal sulcus",
    anatomical: { text: "The inferior temporal sulcus separates the middle from the inferior temporal gyrus along the temporal lobe's length, continuing into the occipital transition.", citations: [mai("96, 97, 156~371")] },
  },
  {
    name: "intralingual sulcus",
    anatomical: { text: "The intralingual sulcus runs within the lingual gyrus, dividing it into its superior and inferior divisions on the medial occipital surface.", citations: [mai("328~365")] },
  },
  {
    name: "intrarhinal sulcus",
    anatomical: { text: "The intrarhinal sulcus is a small groove within the rhinal (entorhinal) region of the anterior medial temporal surface, subdividing entorhinal fields.", citations: [mai("168~199 39, 40, 51, 53")] },
  },
  {
    name: "intrarhinal sulcus",
    anatomical: { text: "A second nomenclature entry (irs) of the intrarhinal sulcus at its uncal course.", citations: [mai("217, 233")] },
  },
  {
    name: "lateral (Sylvian) fissure",
    anatomical: { text: "The lateral (Sylvian) fissure is the brain's deepest and most constant sulcus, separating frontal/parietal above from temporal below and hiding the insula on its floor; it divides into a main stem with anterior horizontal, anterior ascending and posterior rami.", citations: [maiNom("lf")] },
    functional: { text: "The hemisphere's master landmark: the perisylvian crown carries the language network, the middle cerebral artery's trunk courses within it.", citations: [gaz("ch. 11, Language")] },
  },
  {
    name: "lateral fissure, horizontal segment",
    anatomical: { text: "The horizontal anterior ramus of the lateral fissure, dividing the inferior frontal gyrus' orbital from its triangular part.", citations: [maiNom("lf-h")] },
  },
  {
    name: "lateral fissure, anterior segment",
    anatomical: { text: "The fissure's anterior segment, from the limen insulae forward beneath the frontal operculum.", citations: [maiNom("lf-a")] },
  },
  {
    name: "lateral fissure, middle segment",
    anatomical: { text: "The fissure's middle (main stem) segment, over the insula between the limen and the circular sulcus' opening.", citations: [mai("96")] },
  },
  {
    name: "lateral fissure, posterior segment",
    anatomical: { text: "The posterior segment of the lateral fissure, running back beneath the supramarginal gyrus toward the preoccipital notch.", citations: [maiNom("lf-p")] },
  },
  {
    name: "lateral fissure, vertical segment",
    anatomical: { text: "The vertical (ascending) anterior ramus of the lateral fissure, separating the triangular from the opercular part of the inferior frontal gyrus.", citations: [maiNom("lf-v")] },
  },

  {
    name: "lateral frontomarginal sulcus",
    anatomical: { text: "The lateral branch of the frontomarginal sulcus at the frontal pole's lateral edge.", citations: [mai("95, 106-109, 112-114, 118, 120")] },
  },
  {
    name: "lateral occipitotemporal sulcus",
    anatomical: { text: "The lateral occipitotemporal sulcus runs along the basal surface lateral to the collateral sulcus, separating the fusiform/occipitotemporal gyri from the inferior temporal gyrus.", citations: [mai("95, 97, 156~226, 244~359")] },
  },
  {
    name: "lateral occipital sulcus",
    anatomical: { text: "The lateral occipital sulcus is a short groove on the occipital convexity between the middle and inferior occipital gyri.", citations: [mai("96, 372~397")] },
  },
  {
    name: "lingual sulcus",
    anatomical: { text: "The lingual sulcus divides the lingual gyrus on the medial occipital surface, running beneath the calcarine sulcus' lower bank.", citations: [mai("97, 406")] },
  },
  {
    name: "lingual sulcus, posterior ramus",
    anatomical: { text: "The posterior ramus of the lingual sulcus, extending toward the occipital pole beneath the striate area.", citations: [mai("372, 373, 376-379")] },
  },
  {
    name: "lunate sulcus",
    anatomical: { text: "The lunate sulcus is a curved sulcus of the occipital convexity — in humans a vestige of the boundary sulcus prominent in other primates (where it fronted primary visual cortex).", citations: [mai("95, 96, 405, 406")] },
  },
  {
    name: "medial frontomarginal sulcus",
    anatomical: { text: "The medial branch of the frontomarginal sulcus at the pole's medial edge.", citations: [maiNom("mfms")] },
  },
  {
    name: "middle frontopolar sulcus",
    anatomical: { text: "The middle frontopolar sulcus separates the middle from the inferior frontopolar gyrus at the pole.", citations: [mai("102, 103, 106-109, 112, 114")] },
  },
  {
    name: "midfusiform sulcus",
    anatomical: { text: "The midfusiform sulcus divides the fusiform gyrus lengthwise into medial and lateral banks — a constant human feature marking the cytoarchitectonic split between them.", citations: [mai("97, 305")] },
  },
  {
    name: "occipitopolar sulcus (extreme fissure of Seitz)",
    anatomical: { text: "The occipitopolar sulcus (Seitz' extreme fissure) — a short sulcus at the occipital pole's convexity, named in the atlas's occipital nomenclature.", citations: [mai("394, 395")] },
  },
  {
    name: "olfactory sulcus",
    anatomical: { text: "The olfactory sulcus runs anteroposteriorly along the orbital surface between gyrus rectus and the orbital gyri, lodging the olfactory bulb and tract along its length.", citations: [mai("97, 112~169 238, 240, 252")] },
  },
  {
    name: "parieto-occipital fissure",
    anatomical: { text: "The parieto-occipital fissure is the deep medial-surface groove separating precuneus from cuneus, running from the calcarine sulcus up to notch the hemisphere's margin (the parieto-occipital incisure).", citations: [maiNom("pof")] },
  },
  {
    name: "polar sulcus",
    anatomical: { text: "The polar sulcus — a short groove of the temporal pole's surface segmenting the temporopolar gyri.", citations: [mai("150~175")] },
  },
  {
    name: "semiannular sulcus",
    anatomical: { text: "The semiannular sulcus curves around the uncus' medial semilunar complex, bounding the gyri of the semiannular (uncinate-ambient) band.", citations: [mai("204~232")] },
  },
  {
    name: "subcalcarine sulcus",
    anatomical: { text: "The subcalcarine sulcus runs below the calcarine sulcus on the medial occipital surface, within the lingual gyrus' upper reach.", citations: [mai("97, 262, 409")] },
  },
  {
    name: "sulcus acusticus",
    anatomical: { text: "The sulcus acusticus — a named groove of the medial temporal/uncal region in the atlas nomenclature (the acoustic sulcus of the rhinal complex).", citations: [mai("215, 223, 227 270, 271~300")] },
  },
  {
    name: "sulcus semiannularis",
    anatomical: { text: "The sulcus semiannularis — the semiannular sulcus' second nomenclature entry along the uncus' arc.", citations: [mai("413 425")] },
  },
  {
    name: "superior frontopolar sulcus",
    anatomical: { text: "The superior frontopolar sulcus separates the superior from the middle frontopolar gyrus at the pole's dorsal aspect.", citations: [mai("95, 97, 106-109, 112-115, 118-121")] },
  },
  {
    name: "superior occipital sulcus",
    anatomical: { text: "The superior occipital sulcus runs within or bounding the superior occipital gyrus on the convexity's upper reach.", citations: [mai("95, 96, 102~119, 126, 127, 382, 383")] },
  },
  {
    name: "superior sagittal sulcus",
    anatomical: { text: "The superior sagittal sulcus — the groove of the medial occipital sagittal-gyral series above the middle sagittal gyrus.", citations: [mai("95, 97, 376~391")] },
  },
  {
    name: "superior temporal sulcus",
    anatomical: { text: "The superior temporal sulcus runs beneath the superior temporal gyrus along the whole temporal lobe, its posterior arm deeply convoluted and asymmetric; the social-perception and language waystation sulcus.", citations: [mai("95, 96, 151~307, 354~371")] },
    functional: { text: "Biological motion, gaze and voice integration along its length; posterior STS is a phoneme-to-lexicon station of the language network.", citations: [gaz("ch. 13, Social Cognition")] },
  },
  {
    name: "superior temporal sulcus, anterior segment",
    anatomical: { text: "The anterior segment of the superior temporal sulcus, beside the temporal pole.", citations: [mai("96")] },
  },
  {
    name: "superior temporal sulcus, horizontal segment",
    anatomical: { text: "The horizontal main segment of the superior temporal sulcus along the gyri's mid-length.", citations: [mai("96, 306~365")] },
  },
  {
    name: "superior temporal sulcus, posterior segment",
    anatomical: { text: "The posterior (ascending) segment of the superior temporal sulcus, arching into the inferior parietal lobule.", citations: [mai("96")] },
  },
  {
    name: "lateral part",
    anatomical: { text: "An orphaned division name of the atlas index (abbreviation BSTPL, 'lateral part') whose parent structure is not stated in the index of record — held as a named division pending parent resolution in the A11 audit sweep; not guessed.", citations: [maiNom("BSTPL")] },
  },
  {
    name: "transverse occipital sulcus",
    anatomical: { text: "The transverse occipital sulcus crosses the dorsal occipital convexity near the lobe's anterior border, marking the parieto-occipital transition on the lateral surface.", citations: [mai("95, 96, 382-385")] },
  },
  {
    name: "medial part",
    anatomical: { text: "An orphaned division name of the atlas index (abbreviation BSTPM, 'medial part') whose parent structure is not stated in the index of record — held as a named division pending parent resolution in the A11 audit sweep; not guessed.", citations: [maiNom("BSTPM")] },
  },
  {
    name: "transverse occipital sulcus, lateral ramus",
    anatomical: { text: "The lateral ramus of the transverse occipital sulcus on the convexity.", citations: [mai("95, 96, 384, 388, 389")] },
  },
  {
    name: "transverse occipital sulcus, medial ramus",
    anatomical: { text: "The medial ramus of the transverse occipital sulcus, toward the medial occipital surface.", citations: [mai("95, 96, 384, 388, 389 256, 258")] },
  },
  {
    name: "transverse temporal sulcus",
    anatomical: { text: "The transverse temporal sulcus runs between Heschl's transverse gyri (or bounding them) on the superior temporal plane.", citations: [mai("96")] },
  },
  {
    name: "triangular sulcus",
    anatomical: { text: "The triangular sulcus lies within the inferior frontal gyrus' triangular part — an accessory fold of Broca's region.", citations: [mai("96")] },
  },
  {
    name: "uncal sulcus",
    anatomical: { text: "The uncal sulcus is the groove at the uncus' notch where the uncinate band folds back on itself over the amygdala — the medial temporal surface's hook-line.", citations: [mai("95, 97, 221, 241, 245, 247")] },
  },
  {
    name: "vertical ramus of lateral fissure",
    anatomical: { text: "The vertical ramus of the lateral fissure — the ascending anterior cleft separating the inferior frontal gyrus' triangular and opercular parts (Broca's region's anterior boundary).", citations: [maiNom("lfv")] },
  },
];
