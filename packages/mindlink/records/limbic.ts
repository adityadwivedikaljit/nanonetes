// packages/mindlink/records/limbic.ts — Wave A: the limbic family
// (medial temporal memory band, cingulate band, diencephalic endocrine pivots).
import type { RegionRecord } from "../regions.ts";
import { ParahippocampalGyrusLInstance, EntorhinalCortexLInstance, CingulateGyrusAnteriorMInstance, CingulateGyrusPosteriorMInstance,
  IsthmusOfCingulateGyrusMInstance, ParaterminalGyrusMInstance, SubcallosalGyrusMInstance, ParacingulateGyrusMInstance,
  HippocampalFissureLInstance, HippocampusLInstance, FornixMInstance, MammillaryBodyLInstance, PituitaryGlandInfundibulumMInstance,
  PinealGlandMInstance } from "../regions.generated.ts";
import { SOURCES, maiLocator } from "../sources.ts";

export const limbicRecords: readonly RegionRecord[] = [
  {
    instance: ParahippocampalGyrusLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The parahippocampal gyrus is the medial temporal cortical band between the collateral/rhinal sulci (laterally) and the hippocampal fissure (medially), running from the uncus forward to the isthmus behind; its anterior reach is entorhinal cortex, its posterior surface parahippocampal proper (areas TF/TH).", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 9, Memory" }] },
      functional: { kind: "functional", text: "Scene-and-context memory: parahippocampal cortex encodes places, backgrounds and spatial layouts (the parahippocampal place area) and funnels neocortical experience into the hippocampus via entorhinal entry; medial resections across it cost memory encoding before they cost recognition.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 9, Memory" }] },
    },
  },
  {
    instance: EntorhinalCortexLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The entorhinal cortex (area 28) occupies the anterior parahippocampal gyrus medial to the rhinal sulcus — multilaminar allocortex-adjacent tissue whose surface bears the characteristic 'warts' (verrucae) of layer II islands; the perforant path fans from it into the hippocampus.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 9, Memory" }] },
      functional: { kind: "functional", text: "The hippocampus' gateway: every cortical stream entering declarative memory funnels through entorhinal layer II; it also carries the grid-cell spatial metric (the human entorhinal shows hexadirectional grid signals). It is the first cortical zone of Alzheimer pathology — which is why memory is the disease's first casualty.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 9, Memory" }] },
    },
  },
  {
    instance: CingulateGyrusAnteriorMInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The anterior cingulate gyrus arches above the corpus callosum's rostrum/genu/body, between the callosal sulcus below and the cingulate (or paracingulate) sulcus above; cytologically agranular anteriorly (areas 24/32) with a von Economo-neuron rich granular transition behind.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −19.7…+35.3 mm", 26, "CG/ACG") }] },
      functional: { kind: "functional", text: "Conflict, pain and effort: the anterior cingulate registers response conflict and error, drives autonomic arousal with feeling states, and gates motivational effort. It is the salience network's dorsal anchor — its damage blunts spontaneous speech and affect (akinetic mutism at the extreme), its hyperactivity shows in obsessive-compulsive spectrum.", citations: [{ ...SOURCES.moore, locator: "limbic system, functional systems" }] },
    },
  },
  {
    instance: CingulateGyrusPosteriorMInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The posterior cingulate gyrus lies beneath the precuneus around the splenium (areas 23/31), between the callosal sulcus and cingulate sulcus' marginal branch; with the precuneus it forms the posteromedial cortex — the brain's metabolic maximum at rest.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −82.3…−19.7 mm", 24, "CG/PCG") }] },
      functional: { kind: "functional", text: "The default mode's midline hub with the precuneus: self-referential and episodic-retrieval traffic, autonomic-visceral integration, and the earliest-clearing activity during external tasks. Its metabolism falls earliest in Alzheimer's and it gates hippocampal-cortical dialogue in memory consolidation.", citations: [{ ...SOURCES.raichle2001, locator: "midline areas within the posterior cingulate and precuneus" }] },
    },
  },
  {
    instance: IsthmusOfCingulateGyrusMInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The isthmus of the cingulate gyrus is the narrow bridge where the cingulate band narrows around the splenium, continuous behind with the parahippocampal gyrus — the cingulum bundle's cingulo-temporal junction.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −50.7…−19.7 mm", 8, "ist") }] },
      functional: { kind: "functional", text: "Cingulo-medial-temporal crossover: the fibre route by which cingulate (limbic-cingulum) traffic descends into entorhinal/hippocampal memory machinery — the Papez circuit's limbic return path.", citations: [{ ...SOURCES.moore, locator: "limbic system, functional systems" }] },
    },
  },
  {
    instance: ParaterminalGyrusMInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The paraterminal gyrus is a thin strip hugging the corpus callosum's rostrum and anterior commissure's underside, between the callosal sulcus and the subcallosal area — periterminal allocortex of the septal region's cortical rim.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −28.0…+17.1 mm", 8, "ptg") }] },
      functional: { kind: "functional", text: "Septal-cortical rim: part of the periterminal septal cortex tied to reward/approach circuitry and autonomic regulation through septal and hypothalamic connections.", citations: [{ ...SOURCES.moore, locator: "limbic system, functional systems" }] },
    },
  },
  {
    instance: SubcallosalGyrusMInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The subcallosal gyrus (parolfactory area, area 25's subgenual territory) sits below the rostrum of the corpus callosum between the anterior commissure and the optic chiasm region, medial to the olfactory sulcus' posterior end.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −28.0…+17.1 mm", 12, "scg") }] },
      functional: { kind: "functional", text: "The subgenual cingulate — mood regulation's cortical choke point: its activity marks depression states and responds to deep-brain stimulation for treatment-resistant depression; it couples limbic affect with autonomic and motivational outflow.", citations: [{ ...SOURCES.moore, locator: "limbic system, functional systems" }] },
    },
  },
  {
    instance: ParacingulateGyrusMInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The paracingulate gyrus is a supranumerary medial-frontal convolution running above the cingulate gyrus, separated from it by the paracingulate sulcus — present variably in humans (more often leftward), a signature of medial prefrontal convolution expansion.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −9.7…+35.3 mm", 10, "pcgs") }] },
      functional: { kind: "functional", text: "Higher cingulate cognition: mentalising, self-other distinction and error monitoring recruit paracingulate (dorsal anterior cingulate) territory more than the gyral bank; its leftward prevalence is debated as a language/social-cognition correlate.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 13, Social Cognition" }] },
    },
  },
  {
    instance: HippocampalFissureLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The hippocampal fissure is the transverse groove between the dentate gyrus/fimbria below and the parahippocampal gyrus' gyrus dentatus shoulder above — the vestige of the hippocampal sulcus along which the archicortical fold invaginated.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −50.7…−13.0 mm", 8, "hf/hs") }] },
      functional: { kind: "functional", text: "The archicortical fold-line: a purely anatomical landmark marking where memory-allocortex is rolled into the temporal lobe — the surgeon's plane along the medial temporal memory structures.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 9, Memory" }] },
    },
  },
  {
    instance: HippocampusLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The hippocampus is the sea-horse-shaped allocortical structure folded into the medial temporal lobe beneath the parahippocampal gyrus: the dentate gyrus, the Cornu Ammonis fields (CA3, CA2, CA1) and subiculum, rolling ventrally as the hippocampus' body, tail and alveus-fimbria efferent sheet. Its trisynaptic circuit runs entorhinal cortex → dentate → CA3 → CA1 → subiculum → back to entorhinal.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 9, Memory" }] },
      functional: { kind: "functional", text: "Declarative memory's encoder: rapid binding of episodes into cortically stored traces (the patient H.M. — bilateral medial temporal resection — could not form new conscious memories), spatial mapping through place cells, and pattern separation/completion via dentate-CA3 dynamics. Theta rhythms organize its traffic (Buzsáki's two-stage memory program: encoding during theta, replay-consolidation during sharp-wave ripples in sleep).", citations: [
        { ...SOURCES.gazzaniga, locator: "ch. 9, Memory" },
        { ...SOURCES.buzsaki2006, locator: "hippocampal theta and sharp-wave ripples" },
      ] },
    },
  },
  {
    instance: FornixMInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The fornix is the hippocampus' efferent cable: fimbriae gather along each hippocampus' medial edge, arch upward as the crura, join as the body beneath the septum, split as columns descending before the interventricular foramina, and terminate in the mammillary bodies — the Papez circuit's link.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −50.7…+3.1 mm", 12, "fx/fo") }] },
      functional: { kind: "functional", text: "Memory's limbic cable: it carries hippocampo-mammillary traffic (with direct hippocampo-thalamic fibres alongside); its damage (classically colloid cysts at the foramen of Monro) yields prominent anterograde amnesia despite an intact hippocampus.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 9, Memory" }] },
    },
  },
  {
    instance: MammillaryBodyLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The mammillary bodies are the paired round bulges at the hypothalamus' posterior-inferior floor between the cerebral peduncles, each shell of cortex-like nuclei around a medial core; they receive the fornix columns and project via the mammillothalamic tract to the anterior thalamic nuclei.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −28.0…−2.0 mm", 6, "mb/mbodies") }] },
      functional: { kind: "functional", text: "Diencephalic relay of the limbic memory loop: the Papez circuit's hypothalamic station. Their flagship pathology is Wernicke–Korsakoff disease — thiamine deficiency haemorrhages the mammillary bodies and periaqueductal grey, leaving dense anterograde amnesia with confabulation.", citations: [{ ...SOURCES.moore, locator: "limbic system, functional systems" }] },
    },
  },
  {
    instance: PituitaryGlandInfundibulumMInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The pituitary gland sits in the sella turcica beneath the optic chiasm, joined to the hypothalamic tuber cinereum by the infundibular stalk; anterior (glandular, adenohypophysis) and posterior (neural, neurohypophysis) lobes are embryologically and functionally distinct.", citations: [{ ...SOURCES.moore, locator: "sellar region, endocrine systems" }] },
      functional: { kind: "functional", text: "The neuroendocrine transducer: hypothalamic releasing factors reach the anterior lobe through the portal system (corticotroph, thyrotroph, gonadotroph, somatotroph, lactotroph axes); the posterior lobe releases hypothalamic oxytocin and vasopressin directly. The chiasm sits above — pituitary tumours classically press it from below (bitemporal hemianopia).", citations: [{ ...SOURCES.moore, locator: "autonomic-endocrine systems" }] },
    },
  },
  {
    instance: PinealGlandMInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The pineal gland is a small conical endocrine outgrowth from the diencephalon's posterior roof, lying between the thalami above the superior colliculi, attached by stalks to the habenular and posterior commissures; it calcifies progressively from childhood — the skull X-ray's midline landmark.", citations: [{ ...SOURCES.moore, locator: "quadrigeminal region, endocrine systems" }] },
      functional: { kind: "functional", text: "The circadian endocrine clock: retinal-hypothalamic (SCN–paraventricular–sympathetic) darkness signals drive pineal serotonin→melatonin synthesis, whose rising evening levels gate sleep propensity; pineal tumours compress the superior colliculi and aqueduct (Parinaud's upgaze palsy, hydrocephalus).", citations: [{ ...SOURCES.moore, locator: "autonomic-endocrine systems" }] },
    },
  },
];
