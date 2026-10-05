// packages/mindlink/records/deep.ts — Wave A: deep gray nuclei, white-matter
// commissure, olfactory and optic trunks. Anatomy for the unanchored deep
// structures is cited to the held Duvernoy/Gazzaniga/Moore corpus.
import type { RegionRecord } from "../regions.ts";
import { CaudateNucleusLInstance, PutamenLInstance, GlobusPallidusExternalSegmentLInstance, ThalamusLInstance, AmygdalaLInstance,
  ClaustrumLInstance, RedNucleusLInstance, SubstantiaNigraLInstance, DentateNucleusLInstance, CorpusCallosumMInstance,
  OlfactoryBulbTractLInstance, OpticChiasmMInstance } from "../regions.generated.ts";
import { SOURCES, maiLocator } from "../sources.ts";

export const deepRecords: readonly RegionRecord[] = [
  {
    instance: CaudateNucleusLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The caudate nucleus arches alongside the lateral ventricle — a large head bulging into the frontal horn, a body along the floor of the body of the ventricle, and a tapering tail ending at the amygdala in the temporal lobe. Its lateral face fuses with the putamen as the striatum's neostriatal mass, interrupted only by the internal capsule's anterior limb fibres.", citations: [{ ...SOURCES.duvernoy, locator: "basal ganglia, internal structure" }] },
      functional: { kind: "functional", text: "The striatum's associative division: it gathers cortical glutamate from prefrontal and limbic cortex, and its dopamine-gated output selects actions and goals through the direct/indirect pathways. Caudate degeneration is Huntington's chorea's signature; its caudal-putaminal mates parkinsonism's motor side.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 8, Action" }] },
    },
  },
  {
    instance: PutamenLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The putamen is the striatum's large lateral egg, lying between the external capsule (laterally) and the globus pallidus (medially), fused to the caudate head anteriorly; together they form the lentiform complex's outer dark mass — the neostriatum's motor-dominant division.", citations: [{ ...SOURCES.duvernoy, locator: "basal ganglia, internal structure" }] },
      functional: { kind: "functional", text: "Skeletal-motor selection's somatotopic hub: cortical sensorimotor loops converge here and return through pallidum-thalamus to premotor machinery; dopamine loss in the posterior putamen IS Parkinson's motor signature, and its lateral-edge lesions underlie hemiballism's violent contralateral flinging when the subthalamic loop breaks.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 8, Action" }] },
    },
  },
  {
    instance: GlobusPallidusExternalSegmentLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The external segment of the globus pallidus is the lentiform complex's pale medial companion plate, split from the internal segment by the medial medullary lamina; it is the indirect pathway's central relay, linked to the subthalamic nucleus by the subthalamic fascicle.", citations: [{ ...SOURCES.duvernoy, locator: "basal ganglia, internal structure" }] },
      functional: { kind: "functional", text: "The brake-amplifier of action selection: GABAergic pallidosubthalamic inhibition lets the subthalamic nucleus excite output nuclei — the indirect path's tonic-suppression loop. Its disinhibition (lesion or stimulation) quiets the ballism/dystonic overflow that loss of subthalamic control produces.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 8, Action" }] },
    },
  },
  {
    instance: ThalamusLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The thalamus is the paired ovoid nuclear mass flanking the third ventricle — a shell of myelinated laminae around a dozen major nuclei (relay: VPL/VPM, LGN, MGN, VL, pulvinar; association: mediodorsal, anterior; intralaminar/midline; reticular shell), sandwiched between internal capsule and ventricular walls; interthalamic adhesion may bridge the pair.", citations: [{ ...SOURCES.duvernoy, locator: "diencephalon, thalamus" }] },
      functional: { kind: "functional", text: "The obligatory relay-and-gate of cortex: every sensory stream (except olfaction) and every cerebellar/basal-ganglia loop passes thalamic nuclei that also gate cortical arousal and attention. Thalamic strokes yield contralateral sensory loss with burning central pain (Déjerine–Roussy); the reticular shell paces the cortex's sleep-wake rhythms.", citations: [{ ...SOURCES.moore, locator: "thalamus, functional systems" }] },
    },
  },
  {
    instance: AmygdalaLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The amygdala is the almond-shaped nuclear complex in the anterior temporal lobe's medial pole, beneath the uncus and ahead of the hippocampus — a dozen nuclei grouped as basolateral (cortical-input), centromedial (output to hypothalamus/brainstem) and cortical-medial (olfactory-chemosensory) divisions; it fuses caudally with the claustrum's tail.", citations: [{ ...SOURCES.duvernoy, locator: "medial temporal lobe, amygdala" }] },
      functional: { kind: "functional", text: "Threat-and-significance evaluation: fear conditioning's essential substrate (lesion cases like S.M. lose fear recognition and conditioning), emotional salience tagging of memories via hippocampal dialogue, and autonomic/endocrine orchestration of the alarm response; bilateral calcification (Urbach–Wiethe) renders fearlessness.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 10, Emotion" }] },
    },
  },
  {
    instance: ClaustrumLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The claustrum is a thin grey sheet between the putamen and the insular cortex, split off the lentiform complex by the external capsule's fibres; its inputs and outputs span nearly the whole cortical mantle — the brain's widest-spread cortical connectivity for its size.", citations: [{ ...SOURCES.duvernoy, locator: "deep nuclei" }] },
      functional: { kind: "functional", text: "A proposed coordinator of consciousness-scale binding: its near-universal connectivity has inspired theories of global-state coordination, and stimulation provokes abrupt impairment of consciousness; its precise role remains an open research frontier rather than settled doctrine.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 14, Consciousness and Free Will" }] },
    },
  },
  {
    instance: RedNucleusLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The red nucleus is the round pink-tinted (iron-rich) nuclear egg in the midbrain's tegmentum at the level of the third-nerve nucleus, divided into a caudal magnocellular (large-neuron) and rostral parvocellular part; superior cerebellar peduncle fibres decussate through and around it.", citations: [{ ...SOURCES.duvernoy, locator: "midbrain, tegmentum" }] },
      functional: { kind: "functional", text: "The rubrospinal origin: in humans the magnocellular rubrospinal projection is vestigial relative to corticospinal dominance, while the parvocellular part feeds the inferior-olive–cerebellar loop — red-nucleus lesions contribute to tremor and ataxic syndromes (Benedikt's syndrome when third-nerve fibres are caught).", citations: [{ ...SOURCES.moore, locator: "motor systems, brainstem" }] },
    },
  },
  {
    instance: SubstantiaNigraLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The substantia nigra is the midbrain's pigmented plate between tegmentum and cerebral peduncle — the compacta's dark dopaminergic neurons (neuromelanin) face the peduncle, the reticulata's GABAergic sheet faces the striatum; it arches the whole midbrain length.", citations: [{ ...SOURCES.duvernoy, locator: "midbrain, substantia nigra" }] },
      functional: { kind: "functional", text: "Dopamine's motor gate: nigrostriatal compacta neurons tonically license striatal action selection — their loss IS Parkinson's disease (rigidity, tremor, bradykinesia), while reticulata output mirrors pallidal suppression. The same neurons die in Parkinson-plus syndromes and are the substrate of dopaminergic therapy.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 8, Action" }] },
    },
  },
  {
    instance: DentateNucleusLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The dentate nucleus is the cerebellum's largest deep nucleus — a crumpled band of grey matter folded like a purse within each hemisphere's white core, its hilum opening medially toward the superior cerebellar peduncle, which it seeds.", citations: [{ ...SOURCES.duvernoy, locator: "cerebellum, deep nuclei" }] },
      functional: { kind: "functional", text: "The neocerebellum's output station: it receives Purkinje inhibition from the lateral (cognitive/planning) hemisphere, times and refines complex movements, and feeds the thalamus-prefrontal loop; dentate lesions give intention tremor, dysmetria and the 'cerebellar cognitive' flatness of planning.", citations: [{ ...SOURCES.moore, locator: "cerebellum, functional systems" }] },
    },
  },
  {
    instance: CorpusCallosumMInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The corpus callosum is the brain's great commissural cable — roughly 200 million axons arched as rostrum, genu, body and splenium above the ventricles, each fibre joining mirror-image (and heterotopic) cortical zones; the genu's forceps minor fronts the frontal lobes, the splenium's forceps major reaches occipital cortex.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −50.7…+43.7 mm", 30, "cc") }] },
      functional: { kind: "functional", text: "The hemispheres' dialogue: callosal transfer integrates split-field perception (its surgical section — split-brain — isolates each hemisphere's awareness), paces bimanual coordination, and its developmental absence (agenesis) reveals each hemisphere's partial autonomy.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 4, Hemispheric Specialization" }] },
    },
  },
  {
    instance: OlfactoryBulbTractLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The olfactory bulb is the flattened ovoid telencephalic outgrowth riding the cribriform plate, where olfactory-nerve axons synapse in glomeruli onto mitral/tufted cells; its axons continue as the olfactory tract along the olfactory sulcus to the piriform cortex, amygdala and entorhinal area.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y +7.2…+52.2 mm", 10, "OB/olfs") }] },
      functional: { kind: "functional", text: "The first relay of smell: glomerular convergence gives odour quality its map, and the tract's direct cortical projection makes olfaction the only sense that reaches cortex without a thalamic gate — smell's intimacy with memory and emotion is anatomical fact. Bulb/tract transection (shearing at the cribriform plate) is the anatomy of post-traumatic anosmia.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 5, Sensation and Perception" }] },
    },
  },
  {
    instance: OpticChiasmMInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The optic chiasm is the X-shaped crossing at the hypothalamus' anterior floor where the two optic tracts meet: nasal-retinal fibres decussate (each hemisphere ends up with the OPPOSITE visual field), macular fibres posteriorly, with the infundibulum behind and the internal carotids on either side.", citations: [{ ...SOURCES.duvernoy, locator: "ventral diencephalon, optic pathways" }] },
      functional: { kind: "functional", text: "The visual hemifields' crossing point: its Mid-saggital compression (pituitary adenoma from below, craniopharyngioma from above) slices the decussating nasal fibres into the classic bitemporal hemianopia — half of each eye's field, both eyes.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 5, Sensation and Perception" }] },
    },
  },
];
