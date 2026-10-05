// packages/mindlink/records/temporal.ts — Wave A: the temporal family
// (incl. Sylvian-fissure landmarks and the uncus).
import type { RegionRecord } from "./registry.ts";
import { CircularInsularSulcus, CollateralSulcus, FusiformGyrus, InferiorTemporalGyrus, InferiorTemporalSulcus, LateralFissure, MiddleTemporalGyrus, PlanumPolare, PlanumTemporale, RhinalSulcus, SuperiorTemporalGyrus, SuperiorTemporalSulcus, TemporalPole, TransverseTemporalGyrus, Uncus } from "./generated.ts";
import { SOURCES, maiLocator } from "../knowledge/sources.ts";

export const temporalRecords: readonly RegionRecord[] = [
  {
    instance: TemporalPole.left,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The temporal pole is the most anterior tip of the temporal lobe, where superior, middle and inferior temporal gyri coalesce in front of the temporal sulci's definite pattern. Polar cortex is dysgranular-to-granular association tissue bridging neocortex to limbic temporopolar areas.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 9, Memory" }] },
      functional: { kind: "functional", text: "Semantic and personal-affective convergence: naming unique entities (people, places — temporal-pole lesions classically impair proper-name and unique-entity semantics) and endowing perception with emotional-social colouring; anterior temporal damage (e.g. frontotemporal dementia) yields semantic breakdown.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 11, Language" }] },
    },
  },
  {
    instance: SuperiorTemporalSulcus.left,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The superior temporal sulcus runs beneath the superior temporal gyrus along the whole temporal lobe, separating it from the middle temporal gyrus; its posterior arm (the angular-sulcus continuation) is deeply convoluted and asymmetric between hemispheres.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −74.6…+21.3 mm", 40, "sts") }] },
      functional: { kind: "functional", text: "The social-perception sulcus: biological-motion processing, gaze direction, mouth movement and voice — the STS band integrates human-form signals; posterior STG/STS is also a phoneme-to-lexicon waystation in the language network.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 13, Social Cognition" }] },
    },
  },
  {
    instance: MiddleTemporalGyrus.left,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The middle temporal gyrus stretches between the superior and inferior temporal sulci along nearly the whole temporal lobe, from pole to occipital crossing; its posterior end merges into the occipitotemporal (BA 37) transition.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −85.1…+24.1 mm", 44, "MTG/T") }] },
      functional: { kind: "functional", text: "A crossroads of language, semantics and motion: lexical access and sentence-level combinatorics in the dominant hemisphere (core of the modern language network alongside STG/IFG), visual-motion associations anteriorly, and semantic memory retrieval throughout — a default-network cortical margin.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 11, Language" }] },
    },
  },
  {
    instance: TransverseTemporalGyrus.left,
    descriptions: {
      anatomical: { kind: "anatomical", text: "Heschl's gyri are one to two transverse convolutions lying on the superior temporal plane's upper surface, buried inside the lateral fissure, running mediodiaterally from the temporal lobe's insular edge; they carry the primary auditory cortex (areas 41/42 core-and-belt).", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −43.7…−4.2 mm", 42, "TIG/TTG") }] },
      functional: { kind: "functional", text: "Primary auditory cortex: tonotopic frequency maps (low-to-high along the gyrus), the first cortical stage of pitch, timbre and sound-source segregation. Right-hemisphere Heschl's is relatively larger for spectral resolution; damage gives cortical deafness only when bilateral.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 5, Sensation and Perception" }] },
    },
  },
  {
    instance: PlanumTemporale.left,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The planum temporale is the flat cortical plane on the superior temporal plane behind Heschl's gyrus, ending at the Sylvian fissure's posterior end; it is markedly larger in the left (language-dominant) hemisphere in most brains — the classic human asymmetry.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −43.7…−4.2 mm", 30, "T1/PT") }] },
      functional: { kind: "functional", text: "Auditory-association 'what-where' for complex sound: speech-sound categorisation, species-specific communication sounds, and audiomotor integration for imitation; its asymmetry is an anatomical signature of the dominant hemisphere's language specialisation.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 11, Language" }] },
    },
  },
  {
    instance: PlanumPolare.left,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The planum polare is the flat superior temporal surface ANTERIOR to Heschl's gyrus, running toward the temporal pole along the insula's lateral edge — the auditory belt/parabelt's anteroventral field.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −4.2…+24.1 mm", 16, "pp") }] },
      functional: { kind: "functional", text: "Anterior auditory stream: complex-sound pattern and melody-horizon processing, feeding anterior superior temporal semantics; part of the 'what' auditory pathway toward pole and orbitofrontal value systems.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 5, Sensation and Perception" }] },
    },
  },
  {
    instance: FusiformGyrus.left,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The fusiform gyrus (occipitotemporal gyrus) lies on the basal temporal-occipital surface between the inferior temporal sulcus (above) and the collateral sulcus (below), spanning occipital to mid-temporal levels; its lateral bank hosts mid-fusiform face-selective patches.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −85.1…−4.2 mm", 30, "FuG/OcT") }] },
      functional: { kind: "functional", text: "High-order visual recognition: the 'fusiform face area' for facial identity, expert-level within-category discrimination (letters, cars, birds), and colour-form binding; bilateral fusiform damage produces prosopagnosia — face-blindness with vision otherwise intact.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 6, Object Recognition" }] },
    },
  },
  {
    instance: InferiorTemporalSulcus.left,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The inferior temporal sulcus separates the middle from the inferior temporal gyrus, running the temporal lobe's length and continuing into the occipital transition behind the pole.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −85.1…+17.1 mm", 36, "its") }] },
      functional: { kind: "functional", text: "Landmark sulcus of the ventral stream's midsection: its banks carry object-category fields feeding inferior temporal and fusiform recognition stages.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 6, Object Recognition" }] },
    },
  },
  {
    instance: CollateralSulcus.left,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The collateral sulcus runs anteroposteriorly on the basal surface between the fusiform/parahippocampal complex laterally and the entorhinal/lingual cortex medially — the deep groove guarding the medial temporal limbic band.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −85.1…+7.2 mm", 24, "cos") }] },
      functional: { kind: "functional", text: "Boundary landmark of the medial temporal lobe: its medial bank is entorhinal/parahippocampal memory cortex (the 'collateral sulcus' is the surgeon's guide to the memory-critical resection margin), laterally it frames scene- and place-responsive parahippocampal cortex.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 9, Memory" }] },
    },
  },
  {
    instance: RhinalSulcus.left,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The rhinal sulcus is the short anterior continuation of the collateral complex separating the entorhinal cortex (medial) from the fusiform/neocortical temporal bank (lateral) at the temporal pole's base.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y +7.2…+24.1 mm", 8, "rhs") }] },
      functional: { kind: "functional", text: "The neocortex–allocortex boundary line of the anterior temporal base: across it lie the memory-encoding fields (entorhinal) from high-order visual association; a critical landmark in epilepsy surgery for sparing vs. entering the memory band.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 9, Memory" }] },
    },
  },
  {
    instance: LateralFissure.left,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The lateral (Sylvian) fissure is the brain's deepest and most constant sulcus, separating frontal/parietal above from temporal below and hiding the insula on its floor; it divides into a main stem and three rami (anterior horizontal, anterior ascending, posterior) that shape the opercula.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −50.7…+24.1 mm", 34, "lf") }] },
      functional: { kind: "functional", text: "The hemisphere's master landmark: its perisylvian crown contains the language network (Broca above-front, Wernicke behind-below), the middle cerebral artery's trunk courses within it, and its depth carries the insula and the transverse temporal gyri.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 11, Language" }] },
    },
  },
  {
    instance: CircularInsularSulcus.left,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The circular sulcus of the insula rings the insular lobe on all sides, separating it from the frontal, parietal and temporal opercula that overlie it; opening the lateral fissure reveals this annular groove enclosing the insular surface.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −43.7…+7.2 mm", 12, "cis") }] },
      functional: { kind: "functional", text: "The insula's surgical boundary: it is the dissection plane between interoceptive insular cortex and opercular sensorimotor/language banks rather than a functional territory itself.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 5, Sensation and Perception" }] },
    },
  },
  {
    instance: Uncus.left,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The uncus is the hooked anterior tip of the parahippocampal gyrus, folded back on itself at the temporal lobe's medial edge, overlying the amygdala; it is separable into band (surface) and gymnocortex with entorhinal territory behind.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −13.0…+7.2 mm", 10, "un") }] },
      functional: { kind: "functional", text: "Olfactory-amygdalar pivot: the primary olfactory cortex's caudal reach lies here (the 'uncinate' smell-brain bridge), and uncal herniation — its medial displacement through the tentorial notch — compresses the oculomotor nerve as the classic rising-pressure sign.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 10, Emotion" }] },
    },
  },
{
  instance: SuperiorTemporalGyrus.left,
  descriptions: {
    anatomical: {
      kind: "anatomical",
      text: "The superior temporal gyrus forms the superior bank of the temporal lobe, bordered above by the lateral (Sylvian) fissure and below by the superior temporal sulcus. Its dorsal surface conceals the transverse temporal gyri (primary auditory cortex); its posterior part deepens into the planum temporale, which is markedly asymmetric in the language-dominant hemisphere.",
      citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −74.6…+13.0 mm", 42, "STG") }],
    },
    functional: {
      kind: "functional",
      text: "Auditory association cortex: phonemic and speech-sound analysis, environmental sound recognition, and — in the dominant hemisphere's posterior territory (Wernicke's region) — the comprehension lexis of language. Posterior damage in the dominant hemisphere yields sensory (fluent) aphasia with impaired comprehension; the region is also a core of the auditory intrinsic network.",
      citations: [{ ...SOURCES.gazzaniga, locator: "ch. 11, Language" }],
    },
  },
},
{
  instance: InferiorTemporalGyrus.left,
  descriptions: {
    anatomical: {
      kind: "anatomical",
      text: "The inferior temporal gyrus runs along the ventrolateral aspect of the hemisphere between the inferior temporal sulcus above and the occipitotemporal (fusiform) sulcus below, extending from the temporal pole into the ventral occipital region. It is six-layer association cortex whose connectivity ties lateral occipital visual areas to the anterior temporal lobe and to limbic structures.",
      citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −85.1…+17.1 mm", 60, "ITG") }],
    },
    functional: {
      kind: "functional",
      text: "High-order ventral visual stream ('what' pathway): invariant object, face and letter-string recognition, feeding semantic memory. An inferior temporal seed was among the regions defining the default network in intrinsic-connectivity work, consistent with its role in semantic and memory-guided representation.",
      citations: [
        { ...SOURCES.gazzaniga, locator: "ch. 6, Object Recognition" },
        { ...SOURCES.yeo2011, locator: "ITG among the default-network seeds" },
      ],
    },
  },
},

];
