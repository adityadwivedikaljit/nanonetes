// packages/mindlink/records/occipital.ts — Wave A: the occipital family
// (incl. the parieto-occipital and calcarine landmarks on the medial surface).
import type { RegionRecord } from "../regions.ts";
import { ParietoOccipitalSulcusMInstance, OccipitalPoleMInstance, LingualGyrusMInstance, SuperiorOccipitalGyrusLInstance,
  MiddleOccipitalGyrusLInstance, InferiorOccipitalGyrusLInstance, CalcarineSulcusMInstance, TransverseOccipitalSulcusLInstance,
  CuneusMInstance } from "../regions.generated.ts";
import { SOURCES, maiLocator } from "../sources.ts";

export const occipitalRecords: readonly RegionRecord[] = [
  {
    instance: ParietoOccipitalSulcusMInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The parieto-occipital sulcus is the deep medial-surface groove separating the parietal precuneus from the occipital cuneus; it runs obliquely from the calcarine sulcus up to the hemisphere's superior margin, where it notches the surface (the parieto-occipital incisure).", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −85.1…−19.7 mm", 16, "pos") }] },
      functional: { kind: "functional", text: "The occipital–parietal boundary of record: its posterior bank is V2/V3 transition cortex of the dorsal stream's origin; the sulcus is the standard imaging landmark dividing parietal attention cortex from visual cortex.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 5, Sensation and Perception" }] },
    },
  },
  {
    instance: OccipitalPoleMInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The occipital pole is the most posterior tip of the hemisphere, where superior, middle and inferior occipital gyri converge; medially it is flanked by the cuneus above and lingual gyrus below the calcarine axis. Striate cortex wraps onto its medial and lateral surfaces.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −107.6…−50.7 mm", 22, "OcP") }] },
      functional: { kind: "functional", text: "The cortical representation of central vision: the pole carries the macular (foveal) end of the V1 map — which is why bilateral pole infarcts give central scotomas while sparing peripheral fields, and why the pole survives posterior-circulation strokes supplied by the middle-cerebral collaterals.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 5, Sensation and Perception" }] },
    },
  },
  {
    instance: LingualGyrusMInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The lingual gyrus is the medial-occipital convolution below the calcarine sulcus, continuous forward with the parahippocampal gyrus beneath the anterior calcarine (the 'lingula' of early anatomists); its banks are visual association (V2/V3/VP) with striate cortex along the sulcus itself.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −107.6…−28.0 mm", 16, "lig/ligg") }] },
      functional: { kind: "functional", text: "Ventral visual cortex of the lower visual field: colour processing (the lingual/fusiform colour complex), word-form adjacency, and visual dream/hallucination substrate — posterior lingual lesions yield homonymous hemianopia with colour-name disturbances.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 6, Object Recognition" }] },
    },
  },
  {
    instance: SuperiorOccipitalGyrusLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The superior occipital gyrus caps the dorsal occipital convexity between the transverse occipital sulcus (anteriorly, where it meets parietal cortex) and the yoked middle occipital sulcus; it is dorsal-stream visual association (V3/V3A/LOC adjacency).", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 5, Sensation and Perception" }] },
      functional: { kind: "functional", text: "Dorsal visual association: motion-and-position integration feeding the parietal reach/saccade machinery; lesions here contribute to the dorsal-stream syndromes of misreaching and motion-insensitivity rather than object-recognition loss.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 6, Object Recognition" }] },
    },
  },
  {
    instance: MiddleOccipitalGyrusLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The middle occipital gyrus is the largest lateral occipital convolution, between the superior and inferior occipital sulci; its lateral surface hosts the lateral occipital complex (object-sensitive) and borders V5/MT+ anteriorly.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −107.6…−46.4 mm", 18, "OcG/mog") }] },
      functional: { kind: "functional", text: "Object-identity waystation: the lateral occipital complex responds to shape and object category regardless of cue; damage gives visual agnosias and apperceptive failures, and its anterior edge (MT+) is the motion-analysis hub.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 6, Object Recognition" }] },
    },
  },
  {
    instance: InferiorOccipitalGyrusLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The inferior occipital gyrus is the ventralmost lateral occipital convolution, below the inferior occipital sulcus, continuous over the occipitotemporal margin with the fusiform gyrus.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 6, Object Recognition" }] },
      functional: { kind: "functional", text: "Early ventral-stream categorisation: its occipital face patch feeds the fusiform face area, and letter-string responses at its posterior bank seed the visual word form system; lesions contribute to apperceptive agnosia and alexia-adjacent deficits.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 6, Object Recognition" }] },
    },
  },
  {
    instance: CalcarineSulcusMInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The calcarine sulcus runs horizontally along the medial occipital surface, from near the parieto-occipital sulcus to the pole, sometimes notching the medial wall deeply; primary visual cortex (V1/area 17) lines its banks as the 'striate' stripe.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −107.6…−35.1 mm", 14, "cal") }] },
      functional: { kind: "functional", text: "The cortex's visual retina-of-record: a strict retinotopic map lies along it (periphery posterior/central anterior; upper field below the sulcus, lower above). Total unilateral destruction produces contralateral homonymous hemianopia with macular sparing when the pole's collaterals survive.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 5, Sensation and Perception" }] },
    },
  },
  {
    instance: TransverseOccipitalSulcusLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The transverse occipital sulcus crosses the dorsal occipital convexity near the lobe's anterior border, marking the parieto-occipital transition on the lateral surface; V3A/V6-adjacent cortex borders it.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 5, Sensation and Perception" }] },
      functional: { kind: "functional", text: "Landmark of the lateral occipito-parietal border: imaging parcellations use it as the dorsal-stream's gateway between parietal spatial maps and occipital feature maps.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 5, Sensation and Perception" }] },
    },
  },
  {
    instance: CuneusMInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The cuneus is the wedge of medial occipital cortex between the calcarine sulcus (below) and parieto-occipital sulcus (above), its apex at the occipital pole; striate cortex lines its calcarine bank, with V2/V3 association above.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −106.2…−35.1 mm", 14, "cun") }] },
      functional: { kind: "functional", text: "Upper-field visual cortex: the cuneal bank of V1 represents the contralateral LOWER visual quadrant (retinotopy inverts across the calcarine axis); cuneal damage yields inferior quadrantanopia.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 5, Sensation and Perception" }] },
    },
  },
];
