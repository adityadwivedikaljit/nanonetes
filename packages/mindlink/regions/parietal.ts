// packages/mindlink/records/parietal.ts — Wave A: the parietal family.
import type { RegionRecord } from "./registry.ts";
import { AngularGyrus, IntraparietalSulcus, ParacentralLobule, PostcentralGyrus, PostcentralSulcus, Precuneus, SuperiorParietalLobule, SupramarginalGyrus } from "./generated.ts";
import { SOURCES, maiLocator } from "../knowledge/sources.ts";

export const parietalRecords: readonly RegionRecord[] = [
  {
    instance: SuperiorParietalLobule.left,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The superior parietal lobule lies between the postcentral sulcus (in front) and the transverse occipital sulcus (behind), above the intraparietal sulcus; its medial continuation is the precuneus. It is somatosensory association cortex (areas 5/7), one synapse beyond S1.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 5, Sensation and Perception" }] },
      functional: { kind: "functional", text: "Somatosensory integration into spatial action: stereognosis (recognising objects by touch), the body schema's metric map, and visuospatial reaching. Damage to the dominant-side lobule yields contralateral neglect of tactile and positional sense with intact primary sensation.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 12, Cognitive Control" }] },
    },
  },
  {
    instance: SupramarginalGyrus.left,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The supramarginal gyrus arches over the upturned posterior end of the lateral (Sylvian) fissure, continuous with the superior parietal lobule behind — area 40. It caps the inferior parietal lobule's anterior division, opposite the planum temporale across the fissure.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 11, Language" }] },
      functional: { kind: "functional", text: "Phonological working memory and speech-sound-to-articulation conversion in the dominant hemisphere (lesion: conduction-type aphasia); on the right, empathy and emotional-context reading. Part of the ventral-attention/orienting machinery of the inferior parietal lobule.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 11, Language" }] },
    },
  },
  {
    instance: AngularGyrus.left,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The angular gyrus caps the posterior end of the superior temporal sulcus, behind the supramarginal gyrus — area 39, the inferior parietal lobule's posterior division. It is among the cortex's most connectologically central heteromodal zones, joining visual, auditory and somatosensory association streams.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 11, Language" }] },
      functional: { kind: "functional", text: "Cross-modal convergence: reading and writing (visual word form to meaning), number and arithmetic (the classic Gerstmann tetrad follows dominant-hemisphere damage), metaphor and semantic combination. An inferior-parietal seed band of the default network's cortical canopy.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 9, Memory" }] },
    },
  },
  {
    instance: PostcentralSulcus.left,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The postcentral sulcus runs behind (and roughly parallel to) the central sulcus, bounding the postcentral gyrus posteriorly and separating it from the superior parietal lobule above and supramarginal gyrus below; its upper end often reaches the midline.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −50.7…−2.0 mm", 22, "pocs/ipocs") }] },
      functional: { kind: "functional", text: "Landmark sulcus: the S1/parietal-association boundary; its depth transmits short U-fibres linking primary somatosensory cortex to areas 5/40.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 5, Sensation and Perception" }] },
    },
  },
  {
    instance: IntraparietalSulcus.left,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The intraparietal sulcus divides the parietal lobe's lateral surface into superior and inferior parietal lobules, running from the postcentral sulcus toward the occipital lobe; its banks (areas 5/7 above, 39/40 below) form a continuous intraparietal cortex.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 5, Sensation and Perception" }] },
      functional: { kind: "functional", text: "The dorsal-stream's computational hub: visually guided reaching and grasping (parietal reach region), saccade targets (lateral bank with frontal eye field), numerosity, and attention shifting — a node of the dorsal-attention network in intrinsic-connectivity maps.", citations: [{ ...SOURCES.yeo2011, locator: "dorsal attention among the seven intrinsic networks" }] },
    },
  },
  {
    instance: ParacentralLobule,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The paracentral lobule is the medial-surface continuation of pre- and postcentral gyri, bounded by the cingulate sulcus below and extending to the hemisphere's superior margin; it contains the medial (leg/foot) motor and sensory cortex and the supplementary motor area's posterior edge.", citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −35.1…+14.2 mm", 20, "PCL") }] },
      functional: { kind: "functional", text: "Cortical control of the contralateral lower limb and continence machinery: its damage (classically parasagittal meningioma or anterior cerebral artery stroke) yields leg-predominant weakness with urinary urgency — the homunculus' lower half lives here.", citations: [{ ...SOURCES.gazzaniga, locator: "ch. 8, Action" }] },
    },
  },
{
  instance: PostcentralGyrus.left,
  descriptions: {
    anatomical: {
      kind: "anatomical",
      text: "The postcentral gyrus lies immediately behind the central sulcus, bounded behind by the postcentral sulcus and continuous medially with the paracentral lobule. Cytologically it is primary somatosensory cortex — Brodmann areas 3, 1 and 2, with the granular layer IV (internal granular layer) densely developed.",
      citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −50.7…−8.4 mm", 29, "PoG") }],
    },
    functional: {
      kind: "functional",
      text: "Primary somatosensory cortex (S1): the first cortical map of touch, pressure, limb position and fine vibration, arranged somatotopically as the sensory homunculus. It grounds tactile discrimination and feeds the parietal association cortex for spatial body sense; its intrinsic connectivity forms the sensory half of the somatomotor network.",
      citations: [
        { ...SOURCES.gazzaniga, locator: "ch. 5, Sensation and Perception" },
        { ...SOURCES.yeo2011, locator: "somatomotor network (fcMRI topography within motor and somatosensory cortex)" },
      ],
    },
  },
},
{
  instance: Precuneus,
  descriptions: {
    anatomical: {
      kind: "anatomical",
      text: "The precuneus is the large medial surface of the parietal lobe, wedged between the marginal branch of the cingulate sulcus (in front), the parieto-occipital sulcus (behind) and the subparietal sulcus (below). It is one of the largest single medial cortical masses, heteromodal association in structure, with among the highest resting metabolic rates in the brain.",
      citations: [{ ...SOURCES.maiAtlas, locator: maiLocator("y −82.3…−38.0 mm", 28, "PCu") }],
    },
    functional: {
      kind: "functional",
      text: "Posterior hub of the default mode network: the midline posterior cingulate–precuneus band is a principal node of the brain's baseline activity, first mapped as a 'default mode' in Raichle's 2001 analysis. Cognitively it supports episodic memory retrieval, visuospatial imagery, first-person perspective and self-referential thought; its metabolic activity drops during goaldirected external tasks.",
      citations: [
        { ...SOURCES.raichle2001, locator: "midline areas within the posterior cingulate and precuneus" },
        { ...SOURCES.yeo2011, locator: "pCun among the default-network seeds" },
      ],
    },
  },
},

];
