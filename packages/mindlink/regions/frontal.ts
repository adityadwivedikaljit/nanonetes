// packages/mindlink/records/frontal.ts — Wave A: the frontal family.
// Citation law: Mai locators are machine-verified plate anchors; book cites
// resolve to held works (Gazzaniga 4th ed., chapters verified from its TOC).
import type { RegionRecord } from "./registry.ts";
import { CentralSulcus, FrontalPole, FrontomarginalGyrus, InferiorFrontalGyrusOpercularPart, InferiorFrontalGyrusOrbitalPart, InferiorFrontalGyrusTriangularPart, InferiorFrontalSulcus, MiddleFrontalGyrus, OlfactorySulcus, OrbitofrontalGyri, PrecentralGyrus, StraightGyrus, SuperiorFrontalGyrus, SuperiorFrontalSulcus, SupplementaryMotorArea } from "./generated.ts";
import { SOURCES, maiLocator } from "../knowledge/sources.ts";

export const frontalRecords: readonly RegionRecord[] = [
  {
    instance: FrontalPole,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The most anterior region of the frontal lobe, where the superior, middle and inferior frontal gyri merge into a single polar mass frontopolar cortex — rostral to the frontomarginal sulcus. It is granular heteromodal association cortex, the cortical territory farthest from sensory input in connectional terms.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 12, Cognitive Control" }] },
      functional: { kind: "functional", text: "The apex of executive hierarchy: prospection — imagining future scenarios and multi-step plans — and the integration of one's current goals into a coherent behavioural policy. Polar lesions classically blunt planning and initiative while leaving perception, movement and language intact.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 12, Cognitive Control" }] },
    },
  },
  {
    instance: InferiorFrontalGyrusOpercularPart.left,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The opercular (most posterior-inferior) part of the inferior frontal gyrus, wrapping the frontal operculum behind the ascending ramus of the lateral fissure; in the dominant hemisphere its territory coincides with Broca's area proper (with area 44). It lies between the precentral gyrus and the triangular part.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 11, Language" }] },
      functional: { kind: "functional", text: "Speech production and phonological assembly: with the triangular part it forms Broca's region, whose dominant-hemisphere damage produces expressive (non-fluent) aphasia — effortful, agrammatic speech with preserved comprehension. It also supports speech-sound-to-motor mapping in speech learning.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 11, Language" }] },
    },
  },
  {
    instance: InferiorFrontalGyrusTriangularPart.left,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The triangular part of the inferior frontal gyrus, wedged between the ascending and anterior rami of the lateral fissure — the cap between opercular and orbital parts. Cytologically granular area 45; with the opercular part it constitutes Broca's region in the dominant hemisphere.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 11, Language" }] },
      functional: { kind: "functional", text: "High-level language and cognitive control: semantic selection among competing alternatives, syntactic working memory, and response inhibition in the non-dominant homologue. Its boundary with the opercular part is the classic cytoarchitectonic 45/44 transition.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 11, Language" }] },
    },
  },
  {
    instance: InferiorFrontalGyrusOrbitalPart.left,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The orbital part of the inferior frontal gyrus, basalmost of the three divisions, curving onto the orbital surface anterior to the anterior ramus of the lateral fissure, lateral to the orbitofrontal gyri.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 10, Emotion" }] },
      functional: { kind: "functional", text: "Ventrolateral prefrontal cortex: response inhibition and reappraisal — the brake side of limbic regulation, working with orbitofrontal and anterior cingulate territory. In the language hemisphere it participates in lexical retrieval at the semantics-to-speech boundary.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 12, Cognitive Control" }] },
    },
  },
  {
    instance: PrecentralGyrus.right,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The inferior (face/tongue) sector of the right precentral gyrus — the homunculus' ventral extremity adjacent to the Sylvian fissure and operculum, where orofacial musculature is represented; contiguous with Broca's homologue across the fissure.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 8, Action" }] },
      functional: { kind: "functional", text: "Voluntary orofacial movement: speech articulation, chewing and facial expression on the contralateral lower face and tongue; in the right hemisphere, the motor side of prosody and emotional facial expression.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 8, Action" }] },
    },
  },
  {
    instance: SupplementaryMotorArea,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The supplementary motor area occupies the medial surface of the frontal lobe anterior to the paracentral lobule (mostly on the superior frontal gyrus, area 6 medial). It sits above the cingulate sulcus and extends toward the vertex, continuous laterally with premotor cortex.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 8, Action" }] },
      functional: { kind: "functional", text: "Internally generated action: sequencing movements from memory rather than sensory cueing, bimanual coordination, and the 'urge to move' precedes its discharge. Lesions yield difficulties initiating movement sequences despite preserved strength — the medial counterpart of lateral premotor cortex.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 8, Action" }] },
    },
  },
  {
    instance: OrbitofrontalGyri.left,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The orbitofrontal gyri form the inferior (orbital) surface of the frontal lobe, an H-shaped or zigzag complex of gyri framed by the olfactory sulcus medially and the orbital sulcus, above the orbit. Cytologically granular dysgranular areas 11/13/47; heavily connected with amygdala, insula and taste/visceral afferents.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 10, Emotion" }] },
      functional: { kind: "functional", text: "Value computation: encoding reward and punishment magnitude, reversing learned stimulus–reward associations, and decision-making flavoured by emotion. Famous sequelae of bilateral damage (classically orbitofrontal) are disinhibition, social-ethical lapses and reversal-learning failure with otherwise normal IQ.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 12, Cognitive Control" }] },
    },
  },
  {
    instance: StraightGyrus.left,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The straight gyrus (gyrus rectus) is the most medial orbital convolution, a narrow strip between the olfactory sulcus laterally and the medial orbital margin, running from the frontal pole back to the subcallosal area; the olfactory bulb and tract ride upon it.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y +13.0…+57.9 mm", 15, "SG") }] },
      functional: { kind: "functional", text: "Ventromedial prefrontal/parolfactory territory: participates in the medial orbitofrontal value network and in olfactory processing as the tract's substrate; its posterior reach joins the subcallosal cingulate in mood regulation circuitry.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 10, Emotion" }] },
    },
  },
  {
    instance: FrontomarginalGyrus.left,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The frontomarginal gyrus is a short orbital-surface convolution at the frontal pole, bordered by the frontomarginal sulcus — a supranumerary gyrus well-developed in humans, marking the pole's transition to the orbital surface.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y +50.7…+66.2 mm", 8, "FMG") }] },
      functional: { kind: "functional", text: "Frontopolar-orbital transition cortex: shares the pole's prospection and value-integration roles at their ventral edge; a landmark of human frontal expansion rather than a functionally isolated module.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 12, Cognitive Control" }] },
    },
  },
  {
    instance: OlfactorySulcus.left,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The olfactory sulcus runs anteroposteriorly along the orbital surface, between the gyrus rectus medially and the orbital gyri laterally; it lodges the olfactory bulb and tract along its whole length.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y +7.2…+52.2 mm", 14, "olfs") }] },
      functional: { kind: "functional", text: "The sulcus is the groove that carries primary olfactory axons from bulb toward piriform/entorhinal targets — a purely structural landmark whose sides delimit olfactory from orbital value cortex.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 5, Sensation and Perception" }] },
    },
  },
  {
    instance: SuperiorFrontalSulcus.left,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The superior frontal sulcus separates the superior from the middle frontal gyrus along the dorsolateral convexity, running roughly parallel to the interhemispheric margin; accessory supranumerary sulci often flank it.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −19.7…+57.9 mm", 34, "sfs/asfs") }] },
      functional: { kind: "functional", text: "A landmark sulcus: its anterior segment borders the rostral prefrontal (working-memory) territory, its posterior end approaches the frontal eye field — surgeons and imaging parcellations use it as the SFG/MFG boundary of record.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 5, Sensation and Perception" }] },
    },
  },
  {
    instance: InferiorFrontalSulcus.left,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The inferior frontal sulcus separates the middle from the inferior frontal gyrus, running anteroposteriorly above the lateral fissure's rami and ending near the precentral sulcus.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −19.7…+46.5 mm", 22, "ifs/imfs") }] },
      functional: { kind: "functional", text: "Landmark sulcus delimiting ventrolateral prefrontal cortex; its depth carries short association fibres joining the executive (MFG) and language/orofacial (IFG) banks.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 11, Language" }] },
    },
  },
  {
    instance: CentralSulcus.left,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The central sulcus (of Rolando) runs obliquely from the interhemispheric margin (its upper end lies behind the midpoint of the frontal lobe) down toward the Sylvian fissure, separating the precentral (motor) from the postcentral (sensory) gyrus — the frontal–parietal boundary of record.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −50.7…+10.1 mm", 30, "cs/ce") }] },
      functional: { kind: "functional", text: "The brain's single most important surface landmark: the hand knob ('omega sign') within it marks the hand motor area; it is the border between the somatomotor network's frontal (execution) and parietal (sensory) banks.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 8, Action" }] },
    },
  },
{
  instance: SuperiorFrontalGyrus.left,
  descriptions: {
    anatomical: {
      kind: "anatomical",
      text: "The largest and most medial of the three longitudinal frontal convolutions. Laterally it runs from the frontopolar region back to the precentral sulcus, bounded below by the superior frontal sulcus (with its accessory parts); medially it is continuous with its medial part around the superior margin of the hemisphere. Its rostral two-thirds are heteromodal association cortex; its most posterior dorsal bend approaches the supplementary motor and frontal-eye-field region.",
      citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −19.7…+63.5 mm", 47, "SFG/SFGL/SFGM") }],
    },
    functional: {
      kind: "functional",
      text: "Rostral (prefrontal) territory: working memory, task-set maintenance and executive control — the dorsolateral prefrontal band. The caudal-dorsal portion participates in oculomotor control (frontal eye field) and in the frontoparietal control network identified by intrinsic connectivity, which bridges external-attention and default-mode systems.",
      citations: [
        { ...SOURCES.gazzaniga, locator: "ch. 12, Cognitive Control" },
        { ...SOURCES.yeo2011, locator: "frontoparietal control network among the seven intrinsic networks" },
      ],
    },
  },
},
{
  instance: MiddleFrontalGyrus.left,
  descriptions: {
    anatomical: {
      kind: "anatomical",
      text: "The middle frontal gyrus stretches between the superior and inferior frontal sulci along the dorsolateral convexity, from the frontal pole nearly to the precentral sulcus. Its posterior bank houses area 8 (frontal eye field); its mid-rostral expanse corresponds to the granular dorsolateral prefrontal areas (9/46 in the Brodmann-derived nomenclature) that thicken toward the pole.",
      citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −9.7…+63.5 mm", 39, "MFG") }],
    },
    functional: {
      kind: "functional",
      text: "Core dorsolateral prefrontal cortex: the active-maintenance and manipulation store of working memory, top-down attentional selection, and decision forming. Its posterior margin executes voluntary saccades through the frontal eye field. Damage here impairs executive control rather than sensory capacity.",
      citations: [{ ...SOURCES.gazzaniga, locator: "ch. 12, Cognitive Control" }],
    },
  },
},
{
  instance: PrecentralGyrus.left,
  descriptions: {
    anatomical: {
      kind: "anatomical",
      text: "The precentral gyrus runs parallel to and immediately in front of the central sulcus, from the medial surface (continuous with the paracentral lobule) down toward the Sylvian fissure, bordered behind by the central sulcus and before by the precentral sulcus. Its layer V contains the giant Betz pyramidal cells; together with the posterior bank of the precentral sulcus it forms the primary motor area (Brodmann area 4), anterior to area 6.",
      citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −35.1…+10.1 mm", 37, "PrG") }],
    },
    functional: {
      kind: "functional",
      text: "Primary motor cortex: the final somatotopically organized cortical stage for voluntary movement execution, projecting through the corticospinal tract. Intrinsic-connectivity parcellations place it at the core of the somatomotor network; stimulation evokes focal movements ordered as the motor homunculus. Lesion produces contralateral paresis of the represented body part.",
      citations: [
        { ...SOURCES.gazzaniga, locator: "ch. 8, Action" },
        { ...SOURCES.yeo2011, locator: "somatomotor network (fcMRI topography within motor and somatosensory cortex)" },
      ],
    },
  },
},

];
