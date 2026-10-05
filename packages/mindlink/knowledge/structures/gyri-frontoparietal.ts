// packages/mindlink/records/structures-a2.ts — frontal + parietal
// gyri and sulci of the Mai 919-index (77 records).
// Bhashya citation law: semantics-preserving authored text, cited to the work
// and pages of record (Mai page refs are the atlas's own, A1-verified);
// Gazzaniga 4th-ed. chapters verified from the held PDF's TOC.
import type { Citation } from "../descriptions.ts";
import type { StructureClassType } from "../../core/mod.ts";
import { AnteriorOrbitalGyrus, AnteriorOrbitalGyrusLateralPart, AnteriorOrbitalGyrusLateralPart2, AnteriorOrbitalGyrusMedialPart, AnteriorOrbitalGyrusMedialPart2, AnteriorParietalSulcus, AnteriorParolfactorySulcus, AnteriorParolfactorySulcusInferiorBranch, AnteriorParolfactorySulcusSuperiorBranch, CingulateGyrus, CingulateSulcus, CingulateSulcusAnteriorP, CingulateSulcusPosteriorP, FrontalDimple, FrontalLobe, FrontalOperculum, FrontalParamidlineSulcus2, FrontalPole, FrontoOrbitalSulcus, InferiorCingulateSulcus, InferiorFrontalGyrus, InferiorFrontalGyrusAscendingPart, InferiorFrontalGyrusBasilarPart, InferiorFrontalGyrusOpercularPart, InferiorFrontalGyrusOrbitalPart, InferiorFrontalGyrusTriangularPart, InferiorFrontalSulcus, InferiorParietalLobule, InferiorPostcentralSulcus, InferiorPrecentralSulcus, IntermediateFrontalSulcus, IntermediateOrbitalGyrus, IntermediateOrbitalSulcus2, IntraparietalSulcus, IntraparietalSulcusHorizontalSegment, IsthmusOfCingulateGyrus, LateralOrbitalGyrus, LateralOrbitalSulcus, MarginalPrecentralSulcus, MiddleFrontalGyrus, MiddleOrbitalSulcus, OrbitalGyrusGyri, OrbitalSulcus, OrbitofrontalGyri, ParacentralFossa, ParacentralLobule, ParacentralSulcus, ParacingulateGyrus, ParacingulateSulcus, ParahippocampalGyrus, ParaterminalGyrus, ParaterminalSulcus, ParietalOperculum, PostcentralGyrus, PostcentralSulcus, PosteriorOrbitalGyrus, PosteriorOrbitalSulcus, PosteriorOrbitalSulcusMiddleBranch, PosteriorParamidlineSulcus, PosteriorParietalSulcus, PosteriorParolfactorySulcus, PosteromedialOrbitalLobule, PrecentralGyrus, SubparietalSulcus, SuperiorFrontalGyrus, SuperiorFrontalGyrusLateralPart, SuperiorFrontalGyrusMedialPart, SuperiorFrontalSulcus, SuperiorParietalLobule, SuperiorParietalSulcus, SuperiorPostcentralSulcus, SuperiorPrecentralSulcus, SupraorbitalSulcus, ThirdIntermediateParietalSulcus, TransverseOrbitalSulcus } from "../../structures.generated.ts";
import { SOURCES } from "../sources.ts";

export interface StructureDescriptionRecord {
  /** The Mai-index structure CLASS this record describes (typed binding). */
  readonly structure: StructureClassType;
  readonly anatomical: { readonly text: string; readonly citations: readonly Citation[] };
  readonly functional?: { readonly text: string; readonly citations: readonly Citation[] };
}

const mai = (pages: string) => ({ ...SOURCES.maiAtlas, locator: `pp. ${pages}` } as Citation);
const maiNom = (abbr: string) => ({ ...SOURCES.maiAtlas, locator: `4th ed., plate nomenclature legends (abbr ${abbr})` } as Citation);
const gaz = (ch: string) => ({ ...SOURCES.gazzaniga, locator: ch } as Citation);

export const structuresGyriFrontoparietal: readonly StructureDescriptionRecord[] = [
  {
    structure: AnteriorOrbitalGyrus,
    anatomical: { text: "One of the zigzag orbital gyri of the frontal lobe's inferior surface, forming the anterior limb of the H-shaped orbital complex between the olfactory sulcus and the orbital sulci. It is orbitofrontal association cortex continuous with the medial and lateral orbital divisions.", citations: [mai("313")] },
    functional: { text: "Part of the secondary olfactory and reward-value orbital cortex:encoding stimulus-reward associations feeding decision-making circuitry.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    structure: AnteriorOrbitalGyrusLateralPart,
    anatomical: { text: "The lateral half of the anterior orbital gyrus, bounded by the transverse and lateral orbital sulci; named as a distinct sub-gyrus in the Mai nomenclature.", citations: [maiNom("AOrGL")] },
  },
  {
    structure: AnteriorOrbitalGyrusMedialPart,
    anatomical: { text: "The medial half of the anterior orbital gyrus, adjoining the olfactory sulcus — the side closest to primary olfactory traffic.", citations: [maiNom("AOrGM")] },
  },
  {
    structure: AnteriorOrbitalGyrusLateralPart2,
    anatomical: { text: "The lateral division of the anterior orbital gyrus on the orbital surface, one of the paired gyri making up the anterior loop of the H-complex; it lies between the transverse orbital sulcus and the lateral orbital sulcus.", citations: [mai("97, 144~317")] },
    functional: { text: "Orbitofrontal value cortex: participates in reward and olfactory-visual association along with the rest of the orbital gyri.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    structure: AnteriorOrbitalGyrusMedialPart2,
    anatomical: { text: "The medial division of the anterior orbital gyrus, bordering the olfactory sulcus' anterior end on the orbital surface.", citations: [mai("149, 151, 155, 157, 161")] },
  },
  {
    structure: CingulateGyrus,
    anatomical: { text: "The cingulate gyrus is the long banana-shaped convolution draped over the corpus callosum, between the callosal sulcus below and the cingulate sulcus above, running from the subcallosal area in front, around the genu and body, to the isthmus behind. Anteriorly it is agranular limbic cortex (areas 24/32/25); posteriorly granular (areas 23/31).", citations: [mai("16-25, 49-63, 80-84, 97, 118~322, 403-410")] },
    functional: { text: "The limbic belt proper: anterior cingulate carries conflict monitoring, error, pain affect and autonomic drive; posterior cingulate carries self-referential and memory traffic. Together they anchor the salience and default networks' medial line.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    structure: FrontalDimple,
    anatomical: { text: "A small named surface landmark of the frontal region carried in the atlas nomenclature — a shallow dimple of the frontal bone's inner surface rather than a neural structure.", citations: [mai("95, 102, 103, 106")] },
  },
  {
    structure: FrontalLobe,
    anatomical: { text: "The frontal lobe is the largest lobe, extending from the frontal pole to the central sulcus, bounded below by the lateral fissure and above by the superior margin. Its lateral surface carries the superior, middle and inferior frontal gyri divided by their sulci, with precentral cortex behind; its medial surface carries the superior frontal gyrus and cingulate; its base the orbital gyri. Cytologically it ranges from agranular motor cortex (area 4) through premotor (6) to the granular heteromodal prefrontal expanse (9–12, 44–47).", citations: [mai("47")] },
    functional: { text: "The executive lobe: voluntary movement and its planning, speech production in the dominant operculum, working memory, decision and social conduct in prefrontal cortex. Its damage defines the frontal-lobe syndromes — dysexecution, disinhibition, abulia — with perception and memory-for-facts largely spared.", citations: [gaz("ch. 12, Cognitive Control")] },
  },
  {
    structure: FrontalOperculum,
    anatomical: { text: "The frontal operculum is the frontal lobe's curtain over the insula, the strip of inferior frontal cortex folded into the lateral fissure between its ascending ramus and the insular circular sulcus; it contains the opercular part of the inferior frontal gyrus (area 44 territory) and basally extends toward the orbitofrontal transition.", citations: [mai("20, 21, 76-79, 96, 148~225, 405, 406, 411-413")] },
    functional: { text: "Speech-motor and taste territory: the dominant operculum articulates phonological assembly (with Broca's region), while its more basal reaches belong to gustatory-orbitofrontal processing.", citations: [gaz("ch. 11, Language")] },
  },
  {
    structure: FrontalPole,
    anatomical: { text: "The most anterior extremity of the frontal lobe, where its three longitudinal gyri converge ahead of the frontomarginal sulcus into granular frontopolar cortex — the human brain's most expanded prefrontal territory (area 10).", citations: [mai("96")] },
    functional: { text: "Prospection and branch-point control: simulating future scenarios and interleaving goals; polar damage blunts initiative and multi-step planning.", citations: [gaz("ch. 12, Cognitive Control")] },
  },
  {
    structure: InferiorFrontalGyrus,
    anatomical: { text: "The inferior frontal gyrus runs along the frontal lobe's lower convexity between the inferior frontal sulcus and the lateral fissure, divided by the fissure's anterior rami into orbital, triangular and opercular parts from before backward. In the dominant hemisphere its opercular-triangular mass is Broca's region (areas 44/45).", citations: [mai("17, 24, 25, 45-57, 73-79 96, 142~160")] },
    functional: { text: "Language production and cognitive control: articulatory-phonological assembly, semantic selection and response inhibition — the ventrolateral prefrontal belt whose dominant-hemisphere lesion is Broca's aphasia.", citations: [gaz("ch. 11, Language")] },
  },
  {
    structure: InferiorFrontalGyrusAscendingPart,
    anatomical: { text: "The ascending (slanting) anterior ramus of the lateral fissure as a named feature of the inferior frontal gyrus' division — the cleft separating triangular from opercular parts.", citations: [mai("96")] },
  },
  {
    structure: InferiorFrontalGyrusBasilarPart,
    anatomical: { text: "The basilar (basal) part of the inferior frontal gyrus — its foot on the orbital surface below the anterior ramus, merging with lateral orbitofrontal cortex.", citations: [mai("96 436")] },
  },
  {
    structure: InferiorFrontalGyrusOpercularPart,
    anatomical: { text: "Pars opercularis — the posterior-most division of the inferior frontal gyrus, wedged between the ascending ramus and the precentral sulcus; dysgranular premotor-type cortex corresponding to area 44, the core of Broca's region.", citations: [maiNom("IFGOp")] },
    functional: { text: "Phonological-syntactic assembly: hierarchical structure building for speech; its dominant-hemisphere destruction yields the expressive, agrammatic core of Broca's aphasia.", citations: [gaz("ch. 11, Language")] },
  },
  {
    structure: InferiorFrontalGyrusOrbitalPart,
    anatomical: { text: "Pars orbitalis — the anteroinferior division of the inferior frontal gyrus, curving onto the orbital surface ahead of the anterior ramus; granular cortex continuous with lateral orbitofrontum (area 47).", citations: [mai("20-23, 95-97, 112~160, 406~413")] },
    functional: { text: "Ventrolateral inhibition and reappraisal: braking prepotent responses and re-framing affective value, alongside lexical retrieval at the semantic-motor boundary.", citations: [gaz("ch. 12, Cognitive Control")] },
  },
  {
    structure: InferiorFrontalGyrusTriangularPart,
    anatomical: { text: "Pars triangularis — the division between the ascending and anterior rami of the lateral fissure; granular area 45, the anterior half of Broca's region.", citations: [maiNom("IFGTr")] },
    functional: { text: "Semantic competition resolution and controlled lexical retrieval feeding the opercular articulatory assembly; right homologue hosts stop-signal inhibition.", citations: [gaz("ch. 11, Language")] },
  },
  {
    structure: InferiorParietalLobule,
    anatomical: { text: "The inferior parietal lobule is the parietal lobe's lower lateral mass, divided into the supramarginal gyrus (arching the lateral fissure's end, area 40) and the angular gyrus (arching the superior temporal sulcus' end, area 39) — heteromodal association cortex joining touch, sight and sound.", citations: [mai("16-20")] },
    functional: { text: "Cross-modal convergence: language comprehension's parietal side, calculation, reading, praxis and — on the right — spatial attention and body ownership; its lesions give Gerstmann's syndrome dominantly and neglect non-dominantly.", citations: [gaz("ch. 11, Language")] },
  },
  {
    structure: IntermediateOrbitalGyrus,
    anatomical: { text: "The middle gyral segment of the orbital H-complex, between the anterior and posterior orbital gyri, framed by the intermediate orbital sulci.", citations: [maiNom("IOrG")] },
  },
  {
    structure: IsthmusOfCingulateGyrus,
    anatomical: { text: "The narrow bridge where the cingulate gyrus narrows around the splenium of the corpus callosum and turns downward to continue as the parahippocampal gyrus — the cingulo-temporal junction of the limbic lobe.", citations: [mai("298~333")] },
    functional: { text: "Cingulum-bundle crossover: the route by which cingulate traffic descends into hippocampal memory circuitry (the Papez loop's return path).", citations: [gaz("ch. 9, Memory")] },
  },
  {
    structure: LateralOrbitalGyrus,
    anatomical: { text: "The lateral-most gyral limb of the orbital H-complex, between the lateral orbital sulcus and the inferior frontal gyrus' orbital part's edge — lateral orbitofrontal cortex.", citations: [mai("97, 118~142, 406, 407, 411, 412")] },
    functional: { text: "Lateral orbitofrontal value cortex: punishment and reversal signalling alongside the medial orbital gyri.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    structure: MiddleFrontalGyrus,
    anatomical: { text: "The middle frontal gyrus stretches between the superior and inferior frontal sulci along the dorsolateral convexity, from pole to precentral sulcus; its posterior bank carries the frontal eye field (area 8) and its mid-rostral expanse the granular dorsolateral prefrontal cortex (areas 9/46).", citations: [maiNom("MFG")] },
    functional: { text: "Working memory's cortical store and executive controller: active maintenance, manipulation and decision; its posterior margin launches voluntary saccades.", citations: [gaz("ch. 12, Cognitive Control")] },
  },
  {
    structure: OrbitalGyrusGyri,
    anatomical: { text: "The orbital gyri collectively — the H- (or K-) shaped gyral complex covering the frontal lobe's orbital surface, arranged around the transverse, intermediate and lateral orbital sulci on either side of the olfactory sulcus.", citations: [mai("24-27, 96")] },
    functional: { text: "Orbitofrontal cortex as a whole: secondary olfactory and taste cortex and the brain's reward-value computer.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    structure: OrbitofrontalGyri,
    anatomical: { text: "The orbitofrontal gyri as a group term for the orbital surface's convolutions — anterior, medial, posterior, lateral and intermediate orbital gyri with their sulci — granular and dysgranular orbitofrontal areas 11–13/47.", citations: [mai("45-51, 76-84")] },
    functional: { text: "Value, reversal and social conduct: encoding reward and punishment, reversing learned associations, and the somatic-marker modulation of choice; bilateral damage produces the classic acquired-sociopathy picture.", citations: [gaz("ch. 12, Cognitive Control")] },
  },

  {
    structure: ParacentralFossa,
    anatomical: { text: "A shallow fossa (depression) of the paracentral region named in the atlas nomenclature — a surface landmark of the medial frontal-parietal junction rather than a neural structure.", citations: [mai("97, 250~281")] },
  },
  {
    structure: ParacentralLobule,
    anatomical: { text: "The paracentral lobule is the medial-surface continuation of the pre- and postcentral gyri, hooked around the central sulcus' medial end between the cingulate sulcus below and the superior margin above. It contains the leg-and-foot motor and sensory cortex and the supplementary motor area's posterior edge.", citations: [mai("14, 16, 17, 59-65, 97, 208~310, 402-404, 409, 30, 31")] },
    functional: { text: "Cortical control of the contralateral lower limb, plus continence machinery: its injury (parasagittal meningioma, anterior-cerebral-artery stroke) gives leg-predominant weakness with urinary urgency.", citations: [gaz("ch. 8, Action")] },
  },
  {
    structure: ParacingulateGyrus,
    anatomical: { text: "A supranumerary convolution of the medial frontal surface running above the cingulate gyrus, separated by the paracingulate sulcus; present in a majority of human hemispheres (leftward-biased), a signature of medial prefrontal convolution expansion.", citations: [maiNom("PCg")] },
    functional: { text: "Dorsal anterior cingulate territory: mentalising, self-other distinction and error monitoring recruit it disproportionately when present.", citations: [gaz("ch. 13, Social Cognition")] },
  },
  {
    structure: ParahippocampalGyrus,
    anatomical: { text: "The parahippocampal gyrus is the medial temporal cortical band between the collateral/rhinal sulci and the hippocampal fissure, running from the uncus to the isthmus; anteriorly it is entorhinal cortex, its posterior surface areas TF/TH.", citations: [maiNom("PHG")] },
    functional: { text: "Scene-and-context memory: the parahippocampal place area encodes spatial layouts and funnels neocortical experience into the hippocampus via entorhinal entry.", citations: [gaz("ch. 9, Memory")] },
  },
  {
    structure: ParaterminalGyrus,
    anatomical: { text: "A thin strip of periterminal (septal) cortex hugging the corpus callosum's rostrum and the anterior commissure's underside, between the callosal sulcus and the subcallosal area.", citations: [mai("52, 53, 97, 168, 171~180, 407")] },
    functional: { text: "Septal-cortical rim tied to reward/approach circuitry and autonomic regulation through septal and hypothalamic connections.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    structure: ParietalOperculum,
    anatomical: { text: "The parietal lobe's curtain over the insula — the strip of cortex above the lateral fissure's posterior stem hiding second somatosensory cortex (SII) and the parietal opercular gustatory field on its deep surface.", citations: [maiNom("POp")] },
    functional: { text: "Second somatosensory cortex: bilateral tactile integration, pain's discriminative-limbic handoff, and taste representation adjacent to the insula.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    structure: PostcentralGyrus,
    anatomical: { text: "The postcentral gyrus lies immediately behind the central sulcus, bounded behind by the postcentral sulcus and continuous over the midline with the paracentral lobule. Its granular koniocortex is primary somatosensory cortex — Brodmann areas 3, 1 and 2 with a dense internal granular layer.", citations: [mai("11-23, 55-66, 73-84, 95-97, 220~309, 402~414")] },
    functional: { text: "The first cortical body map: touch, vibration, limb position, arranged somatotopically as the sensory homunculus; local damage yields astereognosis and tactile extinction with preserved detection.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    structure: PosteriorOrbitalGyrus,
    anatomical: { text: "The posterior gyral limb of the orbital H-complex, between the posterior orbital sulcus and the transverse orbital sulcus, adjoining the posteromedial orbital lobule medially.", citations: [mai("97, 130~166, 406, 407, 410, 411")] },
    functional: { text: "Posterior orbitofrontal cortex: part of the value-and-reversal network at the transition to insular gustatory cortex.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    structure: PosteromedialOrbitalLobule,
    anatomical: { text: "A small lobule at the orbital surface's posteromedial corner, behind and medial to the posterior orbital gyrus, adjoining the olfactory tract's root and the substantia innominata below.", citations: [maiNom("PMOL")] },
  },
  {
    structure: PrecentralGyrus,
    anatomical: { text: "The precentral gyrus runs between the central and precentral sulci from the paracentral lobule to the frontal operculum; its agranular cortex is primary motor cortex (area 4) with the giant Betz cells of layer V, somatotopically ordered leg-medial to face-lateral.", citations: [maiNom("PrG")] },
    functional: { text: "Voluntary movement's final common cortical path: lowest-threshold, discrete, contralateral movements; the corticospinal volley's origin.", citations: [gaz("ch. 8, Action")] },
  },
  {
    structure: SuperiorFrontalGyrus,
    anatomical: { text: "The medial-most and largest of the three longitudinal frontal gyri, running from the frontal pole to the precentral sulcus between the superior frontal sulcus and the hemisphere's medial edge (where it continues as its medial part and the paracentral lobule).", citations: [maiNom("SFG")] },
    functional: { text: "Rostrally dorsolateral-prefrontal working-memory territory; caudodorsally the supplementary and frontal-eye-field belt.", citations: [gaz("ch. 12, Cognitive Control")] },
  },
  {
    structure: SuperiorFrontalGyrusLateralPart,
    anatomical: { text: "The lateral bank of the superior frontal gyrus on the convexity, between the midline and the superior frontal sulcus — dorsolateral association cortex with its accessory sulci.", citations: [mai("112~244, 402-405")] },
    functional: { text: "Working memory and executive set maintenance; its posterior end borders the frontal eye field.", citations: [gaz("ch. 12, Cognitive Control")] },
  },
  {
    structure: SuperiorFrontalGyrusMedialPart,
    anatomical: { text: "The gyrus' medial-surface division, above the cingulate sulcus from the paracentral lobule forward — medial prefrontal and premotor territory including the supplementary motor area's rostral spread.", citations: [mai("97, 112~225, 402-405, 409")] },
    functional: { text: "Medial prefrontal function: self-referential thought, motivational drive, and internally generated action at its caudal end.", citations: [gaz("ch. 12, Cognitive Control")] },
  },
  {
    structure: SuperiorParietalLobule,
    anatomical: { text: "The superior parietal lobule occupies the parietal convexity between the postcentral sulcus and the transverse occipital sulcus, above the intraparietal sulcus, continuing medially as the precuneus; somatosensory association areas 5 and 7.", citations: [mai("404, 409-413")] },
    functional: { text: "Somatospatial integration: stereognosis, body schema metrics and visuospatial reaching; dominant-side damage gives tactile-position neglect with intact primary sensation.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },

  {
    structure: AnteriorParietalSulcus,
    anatomical: { text: "Vogt's anterior parietal sulcus — the short sulcus on the medial parietal surface limiting the precuneus in front, running between the cingulate sulcus and the superior margin; one of the precuneal limiting sulci of the Vogt nomenclature.", citations: [mai("95, 97, 405, 406")] },
  },
  {
    structure: AnteriorParolfactorySulcus,
    anatomical: { text: "The anterior parolfactory sulcus runs vertically on the medial frontal surface just before the lamina terminalis, bordering the paraterminal gyrus and the subcallosal area — the anterior boundary of the septal cortex's cortical rim.", citations: [maiNom("aps")] },
  },
  {
    structure: AnteriorParolfactorySulcusInferiorBranch,
    anatomical: { text: "The inferior branch of the anterior parolfactory sulcus, a small ramus of the medial-frontal septal boundary named in the atlas nomenclature.", citations: [maiNom("apsi")] },
  },
  {
    structure: AnteriorParolfactorySulcusSuperiorBranch,
    anatomical: { text: "The superior branch of the anterior parolfactory sulcus, ascending toward the rostrum of the corpus callosum.", citations: [maiNom("apss")] },
  },
  {
    structure: CingulateSulcus,
    anatomical: { text: "The cingulate sulcus is the long medial-surface groove above the cingulate gyrus, running parallel to the corpus callosum from the subcallosal region back to its marginal branch, which reaches the superior margin behind the paracentral lobule; it separates cingulate limbic cortex from medial frontal and parietal association cortex.", citations: [mai("157, 232, 234, 235, 238-241, 244-247, 256~277")] },
    functional: { text: "The limbic belt's dorsal boundary: its course is the imaging landmark dividing medial prefrontal/parietal executive cortex from cingulate affective cortex.", citations: [gaz("ch. 12, Cognitive Control")] },
  },
  {
    structure: CingulateSulcusAnteriorP,
    anatomical: { text: "The anterior part of the cingulate sulcus, from its subcallosal origin along the frontal midline — the boundary over the agranular anterior cingulate and paracingulate region.", citations: [mai("97, 120~205")] },
  },
  {
    structure: CingulateSulcusPosteriorP,
    anatomical: { text: "The posterior part of the cingulate sulcus, running over the granular posterior cingulate toward its upturned marginal branch (the marginal ramus) behind the paracentral lobule.", citations: [mai("97, 208~283")] },
  },
  {
    structure: FrontalParamidlineSulcus2,
    anatomical: { text: "A short vertical sulcus on the medial frontal surface hugging the midline, between the superior frontal gyrus' medial part and the paramidline margin — a common accessory frontal sulcus.", citations: [mai("95, 150~210")] },
  },
  {
    structure: FrontalParamidlineSulcus2,
    anatomical: { text: "A second entry of the same paramidline accessory sulcus in the atlas index (the nomenclature lists it at both of its common positions).", citations: [mai("95, 150~210")] },
  },
  {
    structure: FrontoOrbitalSulcus,
    anatomical: { text: "The fronto-orbital sulcus crosses the orbital surface's front, separating the frontal pole's orbital continuation from the anterior orbital gyri.", citations: [mai("96")] },
  },
  {
    structure: InferiorCingulateSulcus,
    anatomical: { text: "An accessory sulcus of the medial surface running below the main cingulate sulcus, splitting the cingulate gyrus' superior bank when present — a supranumerary cingulate groove.", citations: [maiNom("cgs-i")] },
  },
  {
    structure: InferiorFrontalSulcus,
    anatomical: { text: "The inferior frontal sulcus separates the middle from the inferior frontal gyrus along the convexity, ending near the precentral sulcus; its depth carries short association fibres between the two gyri.", citations: [mai("95, 96, 112~167")] },
    functional: { text: "Landmark of the ventrolateral prefrontal boundary between executive (MFG) and language (IFG) banks.", citations: [gaz("ch. 11, Language")] },
  },
  {
    structure: InferiorPostcentralSulcus,
    anatomical: { text: "The lower segment of the postcentral sulcus, running behind the postcentral gyrus' inferior half toward the supramarginal gyrus.", citations: [mai("232~239, 264~287")] },
  },
  {
    structure: InferiorPrecentralSulcus,
    anatomical: { text: "The inferior precentral sulcus is the lower arm of the precentral sulcus in front of the gyrus' inferior (face/mouth) half, reaching toward the lateral fissure — a boundary of the frontal operculum and Broca's region behind it.", citations: [mai("95, 96, 168~209")] },
    functional: { text: "Marks the anterior border of orofacial motor cortex and abuts articulatory (area 44) territory.", citations: [gaz("ch. 11, Language")] },
  },
  {
    structure: IntermediateFrontalSulcus,
    anatomical: { text: "The intermediate frontal sulcus is a short accessory groove within the middle frontal gyrus, between the superior and inferior frontal sulci — a common human variant segmenting the gyrus.", citations: [mai("136~149")] },
  },
  {
    structure: IntermediateOrbitalSulcus2,
    anatomical: { text: "A short transverse groove of the orbital surface between the anterior and posterior orbital gyri, part of the H-complex's framing sulci.", citations: [maiNom("iors")] },
  },
  {
    structure: IntermediateOrbitalSulcus2,
    anatomical: { text: "A second nomenclature entry of the intermediate orbital sulcus at its other common orbital position.", citations: [mai("97")] },
  },
  {
    structure: IntraparietalSulcus,
    anatomical: { text: "The intraparietal sulcus divides the parietal lobe's lateral surface into superior and inferior parietal lobules, running from the postcentral sulcus deep into the occipital transition; its banks (areas 5/7 above, 39/40 below) form continuous intraparietal cortex.", citations: [mai("95, 96, 298~341")] },
    functional: { text: "The dorsal stream's computational groove: reach and grasp planning, saccade targets, numerosity and attention shifts — a dorsal-attention node.", citations: [gaz("ch. 7, Attention")] },
  },
  {
    structure: IntraparietalSulcusHorizontalSegment,
    anatomical: { text: "The horizontal (main) segment of the intraparietal sulcus, running posterolaterally across the parietal surface toward the occipital lobe.", citations: [mai("96, 300~313, 342~379")] },
  },

  {
    structure: LateralOrbitalSulcus,
    anatomical: { text: "The lateral orbital sulcus runs along the orbital surface's outer edge, separating the lateral orbital gyrus from the inferior frontal gyrus' orbital part and the temporal pole's front behind.", citations: [mai("96, 97, 108~143")] },
  },
  {
    structure: MarginalPrecentralSulcus,
    anatomical: { text: "The marginal precentral sulcus — a short accessory segment of the precentral sulcus complex near its upper end on the medial convexity, marginal to the precentral gyrus' superior reach.", citations: [mai("222, 226-229, 232-235, 238-240, 244")] },
  },
  {
    structure: MiddleOrbitalSulcus,
    anatomical: { text: "One of the short transverse grooves framing the orbital H-complex's middle limb, between the anterior and posterior orbital gyri.", citations: [mai("97, 112-115, 118-121, 124, 125")] },
  },
  {
    structure: OrbitalSulcus,
    anatomical: { text: "The orbital sulcus proper — the (often Y- or H-shaped) groove of the orbital surface that divides the orbital gyral complex into its medial, lateral, anterior and posterior limbs.", citations: [mai("169")] },
  },
  {
    structure: ParacentralSulcus,
    anatomical: { text: "The paracentral sulcus is the short medial-surface groove in front of the paracentral lobule, separating it from the supplementary motor area's anterior reach of the superior frontal gyrus.", citations: [mai("95-97, 192~239 420")] },
  },
  {
    structure: ParacingulateSulcus,
    anatomical: { text: "The paracingulate sulcus runs above and parallel to the cingulate sulcus when the paracingulate gyrus is present, separating it from the gyrus proper — a common human variant (leftward-biased) of the medial frontal surface.", citations: [mai("97, 142")] },
    functional: { text: "Its presence marks the paracingulate cortex recruited for mentalising and error monitoring; imaging parcellations treat it as the dorsal ACC's superior border.", citations: [gaz("ch. 13, Social Cognition")] },
  },
  {
    structure: ParaterminalSulcus,
    anatomical: { text: "A short groove bounding the paraterminal gyrus, between the septal cortical rim and the medial frontal cortex in front of the lamina terminalis.", citations: [mai("97")] },
  },
  {
    structure: PostcentralSulcus,
    anatomical: { text: "The postcentral sulcus runs behind and roughly parallel to the central sulcus, bounding the postcentral gyrus posteriorly and separating it from the superior parietal lobule above and the supramarginal gyrus below; its upper end often reaches the midline.", citations: [maiNom("pocs")] },
  },
  {
    structure: PosteriorOrbitalSulcus,
    anatomical: { text: "The posterior orbital sulcus bounds the posterior orbital gyrus in front of the limen insulae, marking the orbital surface's transition to the insula and temporal pole.", citations: [mai("97, 136~168 275")] },
  },
  {
    structure: PosteriorOrbitalSulcusMiddleBranch,
    anatomical: { text: "The middle branch of the posterior orbital sulcus — an intermediate ramus of the orbital surface's posterior boundary named in the nomenclature.", citations: [maiNom("porsm")] },
  },
  {
    structure: PosteriorParamidlineSulcus,
    anatomical: { text: "A short accessory groove on the medial frontal surface behind the paramidline sulcus proper, near the paracentral region's anterior edge.", citations: [mai("96, 276~335 185, 187, 191, 193")] },
  },
  {
    structure: PosteriorParietalSulcus,
    anatomical: { text: "Vogt's posterior parietal sulcus — the medial-surface groove limiting the precuneus behind, running between the subparietal sulcus and the parieto-occipital sulcus in the Vogt nomenclature.", citations: [mai("95, 96, 97")] },
  },
  {
    structure: PosteriorParolfactorySulcus,
    anatomical: { text: "The posterior parolfactory sulcus borders the paraterminal gyrus behind, on the medial surface just before the lamina terminalis — the posterior limit of the septal parolfactory field.", citations: [mai("97, 168~180")] },
  },
  {
    structure: SubparietalSulcus,
    anatomical: { text: "The subparietal sulcus runs along the medial parietal surface below the precuneus, above the corpus callosum's body — separating the precuneus from the posterior cingulate gyrus (and continuable with the cingulate sulcus).", citations: [mai("97, 292~367")] },
    functional: { text: "The precuneus–posterior cingulate boundary: the imaging landmark between spatial-imagery cortex and the default network's metabolic hub below it.", citations: [gaz("ch. 9, Memory")] },
  },
  {
    structure: SuperiorFrontalSulcus,
    anatomical: { text: "The superior frontal sulcus separates the superior from the middle frontal gyrus along the dorsolateral convexity, running parallel to the interhemispheric margin with accessory sulci flanking it.", citations: [mai("95, 96, 108~223")] },
    functional: { text: "Landmark of the dorsolateral prefrontal boundary; its posterior end approaches the frontal eye field.", citations: [gaz("ch. 12, Cognitive Control")] },
  },
  {
    structure: SuperiorParietalSulcus,
    anatomical: { text: "A sulcus of the superior parietal lobule's surface — an accessory groove within or bounding areas 5/7, named in the atlas nomenclature.", citations: [mai("95, 96, 322~343")] },
  },
  {
    structure: SuperiorPostcentralSulcus,
    anatomical: { text: "The upper segment of the postcentral sulcus, running behind the postcentral gyrus' superior (arm/shoulder) half toward the midline.", citations: [mai("96, 289~307")] },
  },
  {
    structure: SuperiorPrecentralSulcus,
    anatomical: { text: "The superior precentral sulcus is the upper arm of the precentral sulcus in front of the gyrus' hand-and-arm segment — a boundary of the dorsal premotor cortex and the frontal eye field's neighborhood.", citations: [mai("95, 96, 174~235")] },
    functional: { text: "Anterior border of upper-limb motor cortex; adjacent premotor banks host grasp- and saccade-related fields.", citations: [gaz("ch. 8, Action")] },
  },
  {
    structure: SupraorbitalSulcus,
    anatomical: { text: "The supraorbital sulcus runs above the orbital margin's projection on the frontal base — a short groove at the frontoorbital transition.", citations: [mai("97")] },
  },
  {
    structure: ThirdIntermediateParietalSulcus,
    anatomical: { text: "The third of the intermediate parietal sulci — an accessory intraparietal groove numbered in the Vogt-style nomenclature of the parietal surface's segmentation.", citations: [maiNom("imIII")] },
  },
  {
    structure: TransverseOrbitalSulcus,
    anatomical: { text: "The transverse orbital sulcus crosses the orbital surface transversely, helping frame the H-complex between the anterior and posterior orbital gyri.", citations: [mai("97, 126, 127, 130-133, 136")] },
  },
];
