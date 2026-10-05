// packages/mindlink/records/ventricular-brainstem.ts — Wave A: the ventricular
// system and the brainstem's three divisions + tectal pair. Anatomy cited to
// the held Duvernoy atlas; systems claims to Moore/Gazzaniga.
import type { RegionRecord } from "../regions.ts";
import { LateralVentricleLInstance, ThirdVentricleMInstance, CerebralAqueductMInstance, FourthVentricleMInstance,
  MidbrainMesencephalonMInstance, PonsMInstance, MedullaOblongataMInstance, SuperiorColliculusRInstance, InferiorColliculusRInstance } from "../regions.generated.ts";
import { SOURCES } from "../sources.ts";

export const ventricularBrainstemRecords: readonly RegionRecord[] = [
  {
    instance: LateralVentricleLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The lateral ventricle is the C-shaped CSF cavity inside each hemisphere — frontal horn in the frontal lobe, body along the parietal lobe's medial floor, atrium (trigone) with its choroid plexus glomus, occipital horn, and the temporal horn curving into the medial lobe toward the hippocampus; the septum pellucidum hangs between the paired frontal horns.", citations: [{ ...SOURCES.duvernoy, locator: "ventricular system" }] },
      functional: { kind: "functional", text: "CSF's hemispheric cistern: its choroid plexus secretes most cerebrospinal fluid, which cushions the brain, clears metabolites along the glymphatic outflow, and whose obstruction (at the foramina of Monro especially) builds the obstructive hydrocephalus of colloid cysts.", citations: [{ ...SOURCES.moore, locator: "ventricular system and CSF" }] },
    },
  },
  {
    instance: ThirdVentricleMInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The third ventricle is the narrow midline slit between the paired thalami, roofed by choroid plexus and tela, floored by hypothalamus (optic chiasm, tuber, mammillary bodies), walled by the thalamic/Hypothalamic surfaces and entered in front through the foramina of Monro, behind through the cerebral aqueduct.", citations: [{ ...SOURCES.duvernoy, locator: "ventricular system, diencephalon" }] },
      functional: { kind: "functional", text: "The diencephalic CSF channel ringing the hypothalamic-thalamic core: colloid cysts at its inlet cause abrupt obstructive hydrocephalus; its floor is the hypothalamus' endocrine/autonomic seat.", citations: [{ ...SOURCES.moore, locator: "ventricular system and CSF" }] },
    },
  },
  {
    instance: CerebralAqueductMInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The cerebral aqueduct (of Sylvius) is the narrow channel through the midbrain's tegmentum, running from the third ventricle's posterior end beneath the periaqueductal grey to the fourth ventricle — about 1.5 cm long, the ventricular system's narrowest point.", citations: [{ ...SOURCES.duvernoy, locator: "midbrain, aqueduct" }] },
      functional: { kind: "functional", text: "The system's bottleneck: aqueductal stenosis (congenital, post-haemorrhagic, tumour) dams the third and lateral ventricles while sparing the fourth — the classic non-communicating hydrocephalus; the surrounding periaqueductal grey is the central pain-modulation field (stimulation analgesia lives here).", citations: [{ ...SOURCES.moore, locator: "ventricular system and CSF" }] },
    },
  },
  {
    instance: FourthVentricleMInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The fourth ventricle is the tent-shaped cavity between the cerebellum (roof) and the pons/medulla (floor — the rhomboid fossa), opening downward through the median (Magendie) and lateral (Luschka) foramina into the subarachnoid space; its floor carries the facial colliculus, hypoglossal triangle and area postrema.", citations: [{ ...SOURCES.duvernoy, locator: "fourth ventricle, rhomboid fossa" }] },
      functional: { kind: "functional", text: "CSF's exit hall to the subarachnoid space — its foramina are the system's outflow gates, whose blockage is posterior-fossa hydrocephalus; the floor's area postrema is the brain's vomiting trigger zone, and the facial colliculus betrays sixth-nerve fascicles looping around the seventh's nucleus.", citations: [{ ...SOURCES.moore, locator: "ventricular system and CSF" }] },
    },
  },
  {
    instance: MidbrainMesencephalonMInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The midbrain is the brainstem's shortest division — cerebral peduncles ventrally, substantia nigra, tegmentum with red nuclei and third/fourth-nerve nuclei, the aqueduct ringed by periaqueductal grey, and the tectal colliculi dorsally; it spans from the diencephalon's base to the pons' isthmus.", citations: [{ ...SOURCES.duvernoy, locator: "midbrain" }] },
      functional: { kind: "functional", text: "The eye-movement and arousal pivot: vertical gaze and pupillary reflexes live here (third/fourth nuclei, pretectum), dopaminergic nigral modulation, descending pain control from the PAG, and the peduncles carry every corticospinal fibre downward — uncal herniation's third-nerve palsy is midbrain compression's calling card.", citations: [{ ...SOURCES.moore, locator: "brainstem, functional systems" }] },
    },
  },
  {
    instance: PonsMInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The pons is the brainstem's bulging middle segment — a ventral basis of transverse pontocerebellar fibres and longitudinal corticospinal bundles, and a dorsal tegmentum carrying fifth through eighth nerve nuclei around the fourth ventricle's floor; the middle cerebellar peduncles sprout from its sides.", citations: [{ ...SOURCES.duvernoy, locator: "pons" }] },
      functional: { kind: "functional", text: "The cerebellum's cortical relay and the face's nuclear home: pontine nuclei broadcast cortex-to-cerebellum traffic (the largest pathway in the brain), while trigeminal, abducens, facial and vestibulocochlear nuclei run its tegmentum; paramedian pontine reticular formation drives horizontal gaze, and ventral pontine stroke with sparing of tegmentum is the locked-in syndrome's anatomy.", citations: [{ ...SOURCES.moore, locator: "brainstem, functional systems" }] },
    },
  },
  {
    instance: MedullaOblongataMInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The medulla is the brainstem's lower segment from the pons' caudal edge to the cervical cord — ventral pyramids (corticospinal tracts decussating at its base), olives (inferior olivary nuclei) beside them, and the floor of the fourth ventricle dorsally carrying ninth through twelfth nerve nuclei; the gracile and cuneate nuclei roof its closed part.", citations: [{ ...SOURCES.duvernoy, locator: "medulla oblongata" }] },
      functional: { kind: "functional", text: "The vital-programme floor: respiratory rhythm (pre-Bötzinger complex), cardiovascular vasomotor control, swallowing and vomiting centres live here — 'brain death' is in effect medullary arrest; the pyramidal decussation at its base is the anatomy of contralateral body control, and lateral medullary (Wallenberg) stroke claims hoarseness, dysphagia and crossed sensory loss.", citations: [{ ...SOURCES.moore, locator: "brainstem, functional systems" }] },
    },
  },
  {
    instance: SuperiorColliculusRInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The superior colliculus is the rostral pair of the midbrain tectum's four hillocks — layered (seven-strata) sensory-motor integrative domes receiving retinal and cortical input, discharging through tectospinal and tecto-bulbar routes, with the pretectum just rostral.", citations: [{ ...SOURCES.duvernoy, locator: "midbrain, tectum" }] },
      functional: { kind: "functional", text: "The saccade map: a retinotopic canvas on which gaze targets are chosen and launched (express saccades without cortical blessing), plus multimodal salience capture — its depth-electrode bursts precede every reflexive glance.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 7, Attention" }] },
    },
  },
  {
    instance: InferiorColliculusRInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The inferior colliculus is the caudal tectal pair — the auditory system's large midbrain integration nucleus, receiving lateral lemniscus fibres from both ears and dispatching through the brachium to the medial geniculate body.", citations: [{ ...SOURCES.duvernoy, locator: "midbrain, tectum" }] },
      functional: { kind: "functional", text: "The auditory system's obligatory midbrain hub: sound localization (binaural timing/level comparisons converge here), startle-integration with the superior colliculus, and the last pre-thalamic station every auditory fibre passes — unilateral lesions leave subtle localization deficits because both ears are already represented bilaterally.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 5, Sensation and Perception" }] },
    },
  },
];
