// packages/mindlink/records/structures-a9.ts — the ventricular
// system + CSF spaces of the Mai 919-index (27 records) — ventricles, horns,
// cisterns, choroid structures and teniae. Bhashya citation law as in A2.
import type { Citation } from "../descriptions.ts";
import type { StructureClassType } from "../../core/mod.ts";
import { ArachnoidGranulations, CalcarAvis, CavityOfSeptumPellucidum, CentralPartOfLateralVentricle, CerebralAqueduct, ChoroidPlexus, Cistern, FourthVentricle, FrontalHornOfLateralVentricle, GreatCistern, InterpeduncularCistern, InterpeduncularFossa, InterventricularForamen, LateralVentricle, OccipitalHornOfLateralVentricle, PontineCistern, PreopticRecessOfTheThirdVentricle, SubarachnoidSpace, TelaChoroideaOfTheLateralVentricle, TemporalHornOfLateralVentricle, TeniaOfFimbria, TeniaOfFornix, TeniaOfThalamus, TeniaSemicircularis, ThirdVentricle, TrigoneOfLateralVentricle, VelumTerminale } from "../../structures.generated.ts";
import { SOURCES } from "../sources.ts";

export interface StructureDescriptionRecord {
  /** The Mai-index structure CLASS this record describes (typed binding). */
  readonly structure: StructureClassType;
  readonly anatomical: { readonly text: string; readonly citations: readonly Citation[] };
  readonly functional?: { readonly text: string; readonly citations: readonly Citation[] };
}

const mai = (pages: string) => ({ ...SOURCES.maiAtlas, locator: `pp. ${pages}` } as Citation);
const maiNom = (abbr: string) => ({ ...SOURCES.maiAtlas, locator: `4th ed., plate nomenclature legends (abbr ${abbr})` } as Citation);
const duv = (where: string) => ({ ...SOURCES.duvernoy, locator: where } as Citation);

export const structuresVentricularSystem: readonly StructureDescriptionRecord[] = [
  {
    structure: ArachnoidGranulations,
    anatomical: { text: "Arachnoid granulations — the cauliflower-like arachnoid herniations through the dural wall (chiefly beside the superior sagittal sinus) through which CSF passes one-way into the venous blood.", citations: [maiNom("argr")] },
    functional: { text: "The brain's CSF outflow valves: their obstruction raises intracranial pressure (and enlarged granulations pit the inner skull table).", citations: [duv("meninges, arachnoid")] },
  },
  {
    structure: CalcarAvis,
    anatomical: { text: "The calcar avis is the prominent bulge the deep calcarine sulcus raises into the occipital horn's medial wall — the ventricle's imprint of visual cortex.", citations: [maiNom("cal")] },
  },
  {
    structure: CavityOfSeptumPellucidum,
    anatomical: { text: "The cavity of the septum pellucidum (the 'fifth ventricle' by old usage, though it lacks CSF-producing walls) — the slit between the septum's two leaflets, present in a minority of adults as a developmental persistence.", citations: [mai("163, 167, 169, 203, 209")] },
  },
  {
    structure: CentralPartOfLateralVentricle,
    anatomical: { text: "The lateral ventricle's central part runs the parietal lobe's floor from the foramen of Monro to the atrium, roofed by the corpus callosum, floored by thalamus and caudate body with the choroid plexus between them.", citations: [mai("54, 56, 57")] },
  },
  {
    structure: CerebralAqueduct,
    anatomical: { text: "The cerebral aqueduct — the narrow channel through the midbrain's tegmentum between third and fourth ventricles, ringed by periaqueductal grey; the ventricular system's bottleneck.", citations: [maiNom("Aq")] },
    functional: { text: "Aqueductal stenosis dams the proximal ventricles (the classic non-communicating hydrocephalus); the surrounding grey is stimulation-analgesia's field.", citations: [duv("midbrain, aqueduct")] },
  },
  {
    structure: ChoroidPlexus,
    anatomical: { text: "The choroid plexus is the frond-like vascular secretory tissue invaginating the ventricles' floors and roofs (lateral, third, fourth) — epithelial-covered capillaries making the cerebrospinal fluid.", citations: [maiNom("chpx")] },
    functional: { text: "CSF's factory: ~500 ml/day secreted against pressure, cushioning the brain, clearing metabolites along glymphatic routes.", citations: [duv("choroid plexus")] },
  },
  {
    structure: Cistern,
    anatomical: { text: "The subarachnoid cisterns — the widened pools of the subarachnoid space at the brain's base and around the brainstem (suprasellar, ambient, quadrigeminal and their neighbours), where CSF pools and arteries course.", citations: [maiNom("Ci")] },
  },
  {
    structure: FourthVentricle,
    anatomical: { text: "The fourth ventricle is the tent-shaped cavity between cerebellum and pons/medulla, its floor the rhomboid fossa (facial colliculus, hypoglossal triangle, area postrema), its roof opening through Magendie's median and Luschka's lateral foramina.", citations: [mai("120~136")] },
    functional: { text: "CSF's exit hall to the subarachnoid space; floor nuclei run swallowing and breathing; the area postrema is the vomiting trigger zone.", citations: [duv("fourth ventricle")] },
  },
  {
    structure: FrontalHornOfLateralVentricle,
    anatomical: { text: "The lateral ventricle's frontal horn curves into the frontal lobe ahead of the foramen of Monro — caudate head in its floor, septum pellucidum between the paired horns, corpus callosum roofing.", citations: [mai("187~199")] },
  },
  {
    structure: GreatCistern,
    anatomical: { text: "The great cistern (cisterna magna) — the CSF pool between cerebellum's inferior surface and medulla, continuous with the fourth ventricle through Magendie's foramen; the cistern accessed for suboccipital puncture.", citations: [mai("59")] },
  },
  {
    structure: InterpeduncularCistern,
    anatomical: { text: "The interpeduncular cistern — the basal pool between the cerebral peduncles, housing the basilar artery's tip, the circle's posterior limbs and the third-nerve roots.", citations: [maiNom("IPCi")] },
  },
  {
    structure: InterpeduncularFossa,
    anatomical: { text: "The interpeduncular fossa is the midline pit between the cerebral peduncles' ventral faces — the mammillary bodies in its roof, the posterior perforated substance in its floor, third-nerve roots leaving its walls.", citations: [mai("24, 25, 55, 82, 241, 253")] },
  },
  {
    structure: InterventricularForamen,
    anatomical: { text: "The interventricular foramen (of Monro) — the paired short channels joining each lateral ventricle to the third, framed by fornix columns before and thalamus behind, the colloid cyst's choke point.", citations: [maiNom("IVF")] },
  },
  {
    structure: LateralVentricle,
    anatomical: { text: "The lateral ventricle is the C-shaped CSF cavity inside each hemisphere — frontal horn, body, atrium, occipital horn and temporal horn — with the choroid plexus riding its choroidal fissure throughout.", citations: [mai("18~26, 53, 58, 59, 203~211, 229~287")] },
    functional: { text: "The hemispheres' CSF cistern: its choroid plexus secretes most of the fluid; obstruction at Monro builds the obstructive hydrocephalus.", citations: [duv("ventricular system")] },
  },
  {
    structure: OccipitalHornOfLateralVentricle,
    anatomical: { text: "The occipital horn projects into the occipital lobe from the atrium, between the forceps major (roof) and the calcar avis (medial wall) — the most variable of the horns.", citations: [mai("21, 23, 62-65, 79")] },
  },
  {
    structure: PontineCistern,
    anatomical: { text: "The pontine cistern — the basal subarachnoid pool ventral to the pons, carrying the basilar artery on its climb.", citations: [mai("27, 29, 55")] },
  },
  {
    structure: PreopticRecessOfTheThirdVentricle,
    anatomical: { text: "The preoptic recess — the third ventricle's forward pocket above the optic chiasm at the lamina terminalis, ringing the preoptic and osmoreceptive field (OVLT's neighbourhood).", citations: [mai("84, 179~193 95, 97, 168~256, 407, 408, 411, 412")] },
  },
  {
    structure: SubarachnoidSpace,
    anatomical: { text: "The subarachnoid space is the fluid-filled interval between arachnoid and pia — bathing the brain's surface, carrying its vessels, and draining via arachnoid granulations; its lumbar pool is the lumbar puncture's target.", citations: [mai("35")] },
  },
  {
    structure: TelaChoroideaOfTheLateralVentricle,
    anatomical: { text: "The tela choroidea of the lateral ventricle — the twin vascular membrane invaginating through the choroidal fissure, carrying the plexus and its choroidal arteries between thalamus and fornix.", citations: [mai("247")] },
  },
  {
    structure: TemporalHornOfLateralVentricle,
    anatomical: { text: "The temporal horn curves down and forward into the temporal lobe toward the hippocampus — choroid plexus, tail of caudate, hippocampal structures framing it; the surgeon's landmark corridor for the medial temporal lobe.", citations: [mai("27, 54-59, 80, 217~287 421-424")] },
  },
  {
    structure: TeniaOfFimbria,
    anatomical: { text: "The tenia of the fimbria — the attachment line of the choroid plexus along the fimbria in the temporal horn.", citations: [mai("239, 247, 253")] },
  },
  {
    structure: TeniaOfFornix,
    anatomical: { text: "The tenia of the fornix — the plexus' attachment line along the fornix's body beneath the corpus callosum.", citations: [maiNom("tfx")] },
  },
  {
    structure: TeniaOfThalamus,
    anatomical: { text: "The tenia of the thalamus — the attachment line along the thalamus' dorsomedial edge (stria medullaris' bed) where tela meets the third ventricle's roof.", citations: [mai("217, 227, 239, 253")] },
  },
  {
    structure: TeniaSemicircularis,
    anatomical: { text: "The tenia semicircularis — the semicircular attachment line of the choroid plexus sweeping the ventricular system's curve (thalamus to temporal horn).", citations: [mai("217, 239, 247, 253, 277")] },
  },
  {
    structure: ThirdVentricle,
    anatomical: { text: "The third ventricle is the midline slit between the paired thalami — roofed by choroid plexus and tela, floored by hypothalamus (chiasm, tuber, mammillaries), walled by thalamic and hypothalamic surfaces, entered by Monro and exited by the aqueduct.", citations: [mai("95, 96, 108~119, 139")] },
    functional: { text: "The diencephalic channel ringing the hypothalamic-thalamic core; colloid cysts at its inlet cause abrupt obstructive hydrocephalus.", citations: [duv("third ventricle")] },
  },
  {
    structure: TrigoneOfLateralVentricle,
    anatomical: { text: "The trigone (atrium) of the lateral ventricle — the confluence of body, occipital and temporal horns, holding the choroid plexus' largest tuft (the glomus, often calcified with age on imaging).", citations: [mai("60, 61, 78, 79, 289~307")] },
  },
  {
    structure: VelumTerminale,
    anatomical: { text: "The velum terminale — the dural fold capping the fourth ventricle's apex beneath the cerebellar vermis, closing the ventricle's downward cone.", citations: [mai("235")] },
  },
];
