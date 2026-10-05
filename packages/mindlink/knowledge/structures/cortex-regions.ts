// packages/mindlink/records/structures-a4.ts — the 66 named cortex
// regions of the Mai 919-index — the allocortical and limbic crown (hippocampal
// fields, entorhinal subfields, perirhinal, piriform-olfactory, insular
// transitions, Vogt's cingulate subdivisions). Bhashya citation law as in A2.
import type { Citation } from "../descriptions.ts";
import type { StructureClassType } from "../../core/mod.ts";
import { AgranularInsularCortex, AmygdalohippocampalArea, AnteriorCingulateCortex, AnteriorMidcingulateCortex, AreaOrbitoinsularis, AreaPiriformisInsulae, BrodmannAreas152, CA3FieldOfHippocampus, CorticoAmygdaloidTransitionArea, DorsalPresubiculum, DorsalTemporopolarRegion, EntorhinalCortex2, EntorhinalCortexCaudalLimitingSubfield, EntorhinalCortexCaudalSubfield, EntorhinalCortexIntermediateSubfield, EntorhinalCortexLateralCaudalSubfield, EntorhinalCortexLateralRostralSubfield, EntorhinalCortexMedialIntermediateSubfield, EntorhinalCortexOlfactorySubfield, EntorhinalCortexRostralSubfield, FasciaDentata, FieldOfHippocampus2, FieldsOfHippocampus, FimbriaOfTheHippocampus, FrontalLimbicArea, FrontopolarCortex, Gratiolet, HippocampalHead, HippocampoAmygdaloidTransitionalArea, Hippocampus, Insula, LateralTemporopolarCortex, LingualParahippocampalTransitionArea, MargoDenticulatus, MedialTemporopolarCortex, OlfactoryArea, ParahippocampalAmygdaloidTransitionArea, ParahippocampalAreaTF, ParahippocampalAreaTH, ParainsularRegion, ParastriateArea, Parasubiculum, ParietooccipitalTransitionZone, PeriamygdalarArea, PeriamygdaloidCortex2, PerirhinalCortex, PerirhinalCortexBA35, PerirhinalCortexBA36, PerisplenialCortex, PiriformCortex, PiriformCortexFrontalPart, PiriformCortexTemporalPart, PostcentralInsularCortex, PosteriorCingulateCortex, PosteriorMidcingulateCortex, PrecommissuralArchicortex, PrecuneiformArea, Precuneus, Presubiculum, RetrosplenialCortex, RetrosplenialLimbicGyri, SubcallosalArea, Subiculum } from "../../structures.generated.ts";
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

export const structuresCortexRegions: readonly StructureDescriptionRecord[] = [
  {
    structure: AgranularInsularCortex,
    anatomical: { text: "The agranular insular cortex — the anterior insula's three-layer (agranular) cortex, historically the 'claustrocortex insularis' for its kinship with the claustrum; the visceral-gustatory limb of the insula, continuous with the piriform lobe behind the orbital gyri.", citations: [maiNom("AIn")] },
    functional: { text: "Primary gustatory-visceral representation and the autonomic face of interoception — anterior insular agranular cortex maps the body's inner state.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    structure: AmygdalohippocampalArea,
    anatomical: { text: "The amygdalohippocampal area (AHi) — the cortical bridge at the uncus' tail where amygdaloid cortex transitions into the hippocampal formation's head, behind the hippocampo-amygdaloid transitional area.", citations: [mai("221, 435")] },
  },
  {
    structure: AnteriorCingulateCortex,
    anatomical: { text: "The anterior cingulate cortex in Brent Vogt's parcellation — the agranular cingulate region (areas 24a/b, 32') rostral to the midcingulate, with its signature spindle-shaped von Economo neurons at the transition to granular cortex.", citations: [maiNom("ACC")] },
    functional: { text: "Affect and drive: emotional salience, autonomic arousal, pain's unpleasantness and motivational effort — the ACC of the salience network's medial pole.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    structure: AnteriorMidcingulateCortex,
    anatomical: { text: "The anterior midcingulate cortex (aMCC, Vogt's areas 24a'/b' c') — the granular-dysgranular middle cingulate band between ACC and pMCC, richest in von Economo neurons.", citations: [maiNom("aMCC")] },
    functional: { text: "The effort-and-error bank: response-conflict monitoring, the error-related negativity's generator, and action in the face of effort and pain.", citations: [gaz("ch. 12, Cognitive Control")] },
  },
  {
    structure: AreaOrbitoinsularis,
    anatomical: { text: "The orbitoinsular area — the cortical field bridging orbital surface and insula at the limen, where orbitofrontal, gustatory and piriform territories meet.", citations: [mai("229~302")] },
  },
  {
    structure: AreaPiriformisInsulae,
    anatomical: { text: "The piriform area of the insula — the insula's olfactory-field band along its anterior margin, contiguous with piriform cortex proper.", citations: [maiNom("API")] },
  },
  {
    structure: BrodmannAreas152,
    anatomical: { text: "The full Brodmann map as a group entry — Korbinian Brodmann's 1909 cytoarchitectonic parcellation of the human cortex into 52 numbered areas by Nissl architecture, still the reference grammar for cortical areas a century on (with modern refinements by von Economo, and probabilistic maps from the Human Connectome Project).", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    structure: FieldOfHippocampus2,
    anatomical: { text: "The CA1 field of the hippocampus — the Cornu Ammonis' largest pyramidal field between CA2/CA3 and the subiculum; its pyramidal layer receives CA3 Schaffer input and subiculum-bound output. CA1 is the hippocampus' most vulnerable sector — the first field lost in anoxia and Alzheimer's spread.", citations: [gaz("ch. 9, Memory")] },
    functional: { text: "The loop's comparator: associative novelty detection and the output stage of hippocampal computation before the subiculum.", citations: [gaz("ch. 9, Memory")] },
  },
  {
    structure: FieldOfHippocampus2,
    anatomical: { text: "The CA2 field — the narrow Cornu Ammonis band between CA1 and CA3, Defined by large pyramidal cells and dense parvalbumin afferents; long overlooked, now known for social-memory processing.", citations: [gaz("ch. 9, Memory")] },
  },
  {
    structure: CA3FieldOfHippocampus,
    anatomical: { text: "The CA3 field — the hippocampus' recurrent association engine: its pyramidal cells' extensive recurrent collaterals form an autoassociative network fed by dentate mossy fibres; the substrate of rapid one-trial encoding and pattern completion.", citations: [gaz("ch. 9, Memory")] },
    functional: { text: "Pattern completion and the sharp-wave ripple generator — CA3 bursts replay memory sequences to the cortex in sleep (Buzsáki's consolidation program).", citations: [gaz("ch. 9, Memory")] },
  },
  {
    structure: CorticoAmygdaloidTransitionArea,
    anatomical: { text: "The cortico-amygdaloid transition area (CxA) — the band where periamygdaloid cortex blends into the amygdaloid complex's cortical nucleus at the uncus.", citations: [maiNom("CxA")] },
  },
  {
    structure: DorsalPresubiculum,
    anatomical: { text: "The dorsal presubiculum — the presubiculum's upper (dorsal) division behind the postsubiculum's head-direction territory, at the hippocampal formation's posterior margin.", citations: [maiNom("dPrS")] },
  },
  {
    structure: DorsalTemporopolarRegion,
    anatomical: { text: "The dorsal temporopolar region — the pole's upper sector above the superior temporal sulcus' origin, adjoining the planum polare.", citations: [maiNom("DTP")] },
  },
  {
    structure: EntorhinalCortex2,
    anatomical: { text: "The entorhinal cortex (area 28, Brodmann's designation) — the parahippocampal gyrus' anterior multilaminar cortex whose layer II cell islands launch the perforant path into the hippocampus; the memory system's obligate gateway.", citations: [mai("179, 181-183")] },
    functional: { text: "All declarative input funnels through it; it carries the grid-cell spatial metric and is the first cortical site of Alzheimer's tau — memory's first casualty.", citations: [gaz("ch. 9, Memory")] },
  },
  {
    structure: EntorhinalCortex2,
    anatomical: { text: "A second index entry of the entorhinal cortex (abbreviation Ent) — the same field at its full rostrocaudal spread along the parahippocampal gyrus.", citations: [mai("24-27, 51-59, 95, 97, 166~261, 406-408, 410, 142~208, 404~414 411")] },
  },
  {
    structure: EntorhinalCortexCaudalLimitingSubfield,
    anatomical: { text: "The caudal limiting subfield (ECL) of the entorhinal cortex — the parcellation's rear boundary band, where entorhinal lamination dissolves into area TH.", citations: [mai("251, 253, 254")] },
  },
  {
    structure: EntorhinalCortexCaudalSubfield,
    anatomical: { text: "The caudal entorhinal subfield (Ec) — the posterior third of the entorhinal sheet, projecting to the hippocampus' caudal (dorsal in animals) segments.", citations: [maiNom("Ec")] },
  },
  {
    structure: EntorhinalCortexIntermediateSubfield,
    anatomical: { text: "The intermediate entorhinal subfield (EI) — the mid-rostrocaudal band of the entorhinal sheet between the rostral and caudal fields.", citations: [mai("215~233")] },
  },
  {
    structure: EntorhinalCortexLateralCaudalSubfield,
    anatomical: { text: "The lateral caudal subfield (ELC) — the entorhinal sheet's posterolateral quadrant.", citations: [maiNom("ELC")] },
  },
  {
    structure: EntorhinalCortexLateralRostralSubfield,
    anatomical: { text: "The lateral rostral subfield (ELR) — the entorhinal sheet's anterolateral quadrant, adjacent to perirhinal area 35.", citations: [maiNom("ELR")] },
  },
  {
    structure: EntorhinalCortexMedialIntermediateSubfield,
    anatomical: { text: "The medial intermediate subfield (EMI) — the entorhinal sheet's mid-medial band, overlying the hippocampal fissure's origin.", citations: [mai("209~224")] },
  },
  {
    structure: EntorhinalCortexOlfactorySubfield,
    anatomical: { text: "The olfactory subfield (Eo) — the entorhinal cortex' anterolateral olfactory sector receiving direct bulb-piriform traffic.", citations: [mai("205, 206 405~413")] },
  },
  {
    structure: EntorhinalCortexRostralSubfield,
    anatomical: { text: "The rostral entorhinal subfield (ER) — the field's anterior band behind the amygdala, the classic perforant-path origin.", citations: [maiNom("ER")] },
  },

  {
    structure: FasciaDentata,
    anatomical: { text: "The fascia dentata — the dentate gyrus under its classical name: the notched granule-cell band of the hippocampal formation, receiving perforant input and discharging via mossy fibres onto CA3.", citations: [mai("240~252")] },
    functional: { text: "Pattern separation's granule code — sparse firing keeps similar episodes distinct at memory's gate.", citations: [gaz("ch. 9, Memory")] },
  },
  {
    structure: FieldsOfHippocampus,
    anatomical: { text: "The hippocampal fields as a group entry — the Cornu Ammonis' CA1–CA3 pyramidal fields together (with the dentate gyrus, the trisynaptic circuit's stations: entorhinal → dentate → CA3 → CA1 → subiculum).", citations: [gaz("ch. 9, Memory")] },
  },
  {
    structure: FimbriaOfTheHippocampus,
    anatomical: { text: "The fimbria is the hippocampus' efferent fibre sheet — the flattened bundle along the ventricular surface gathering hippocampal output into the fornix's crus.", citations: [mai("23, 25, 78, 241~292")] },
  },
  {
    structure: FrontalLimbicArea,
    anatomical: { text: "The frontal limbic area — the anterior limbic field of the medial frontal surface embracing subcallosal, paraterminal and precallosal territory in the atlas's limbic parcellation.", citations: [mai("48-56")] },
  },
  {
    structure: FrontopolarCortex,
    anatomical: { text: "The frontopolar cortex — area 10's polar mass where the frontal gyri converge, the most expanded prefrontal territory in humans.", citations: [mai("45, 46, 47, 96")] },
    functional: { text: "Branch-point cognition: future simulation and the interleaving of goals — thought about thought's targets.", citations: [gaz("ch. 12, Cognitive Control")] },
  },
  {
    structure: HippocampalHead,
    anatomical: { text: "The hippocampal head is the hippocampus' anterior expansion behind the uncus — the widest, most digitated part of the Cornu Ammonis with its characteristic paw-like digitations on the ventricular surface.", citations: [mai("216, 217, 220, 222, 226, 228, 232")] },
  },
  {
    structure: HippocampoAmygdaloidTransitionalArea,
    anatomical: { text: "The hippocampo-amygdaloid transitional area (HATA) — the narrow cortical band where hippocampal cortex meets the amygdaloid complex at the uncus' medial aspect.", citations: [mai("227, 229, 230, 233")] },
  },
  {
    structure: Hippocampus,
    anatomical: { text: "The hippocampus — the sea-horse-shaped allocortical formation folded into the medial temporal lobe: dentate gyrus, CA fields and subiculum, from head behind the uncus to tail under the splenium, with its fimbria gathering output into the fornix.", citations: [maiNom("Hi")] },
    functional: { text: "Declarative memory's encoder (its bilateral loss — patient H.M. — abolishes new conscious memory) and the brain's cognitive map via place cells; theta organises encoding, sharp-wave ripples replay for consolidation.", citations: [gaz("ch. 9, Memory")] },
  },
  {
    structure: Insula,
    anatomical: { text: "The insula is the hidden lobe of the lateral fissure — short anterior and long posterior gyri ringed by the circular sulcus, capped by the opercula; agranular/dysgranular cortex unlike the neocortical lobes.", citations: [maiNom("Ins")] },
    functional: { text: "Interoceptive cortex: the body's inner state — pain, temperature, visceral sense, taste — integrated with emotion and salience; the anterior insula couples interoception with awareness and executive switching.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    structure: LateralTemporopolarCortex,
    anatomical: { text: "The lateral temporopolar cortex — the pole's lateral sector toward the superior temporal gyrus' origin, high-order association tissue for person and place semantics.", citations: [maiNom("TPCl")] },
  },
  {
    structure: LingualParahippocampalTransitionArea,
    anatomical: { text: "The lingual-parahippocampal transition area (LPHT) — the band where lingual (visual) cortex yields to parahippocampal (memory) cortex behind the isthmus.", citations: [mai("97")] },
  },
  {
    structure: MargoDenticulatus,
    anatomical: { text: "The margo denticulatus — the toothed (dentated) free edge of the dentate gyrus visible along the hippocampus' medial surface, the anatomical signature of the fascia dentata.", citations: [maiNom("MDe")] },
  },
  {
    structure: MedialTemporopolarCortex,
    anatomical: { text: "The medial temporopolar cortex — the pole's medial sector overlying the amygdala, rhinal and temporopolar limbic cortex of the anterior temporal base.", citations: [mai("147~167")] },
  },
  {
    structure: OlfactoryArea,
    anatomical: { text: "The olfactory area — the primary olfactory cortical field (anterior piriform and adjacent anterior perforated substance region) receiving the lateral olfactory stria.", citations: [mai("156~180, 407, 409, 410")] },
    functional: { text: "The first cortical analysis of odour — and the only sense with a direct cortical line, no thalamic gate.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    structure: ParahippocampalAreaTF,
    anatomical: { text: "Parahippocampal area TF (von Economo's designation) — the posterolateral parahippocampal field on the basal temporal surface, visual-association memory cortex.", citations: [mai("253~297")] },
    functional: { text: "Scene and context representation — with TH, the parahippocampal place region feeding hippocampal episodic encoding.", citations: [gaz("ch. 9, Memory")] },
  },
  {
    structure: ParahippocampalAreaTH,
    anatomical: { text: "Parahippocampal area TH — the posteromedial parahippocampal field adjoining the presubiculum and retrosplenial cortex.", citations: [mai("257~281")] },
  },
  {
    structure: ParahippocampalAmygdaloidTransitionArea,
    anatomical: { text: "The parahippocampal-amygdaloid transition area (PHA) — the band where the parahippocampal gyrus' anterior (entorhinal) cortex meets amygdaloid cortical nuclei at the uncus.", citations: [maiNom("PHA")] },
  },
  {
    structure: ParainsularRegion,
    anatomical: { text: "The parainsular region — the cortical belt rimming the insula's circular sulcus, transitional between insular and opercular architecture.", citations: [mai("178, 180, 184, 186")] },
  },
  {
    structure: ParastriateArea,
    anatomical: { text: "The parastriate area — visual association cortex surrounding primary V1 (areas 18/19 in classic terms), where feature streams organise before diverging dorsal and ventral.", citations: [mai("318, 321, 322, 324, 327, 328, 330, 333")] },
    functional: { text: "Second-stage vision: contour, colour constancy and motion segmentation; bilateral loss is cortical blindness with spared reflexes.", citations: [gaz("ch. 6, Object Recognition")] },
  },
  {
    structure: Parasubiculum,
    anatomical: { text: "The parasubiculum — the hippocampal formation's transitional field beyond the presubiculum, a layer-II-adjacent band relaying head-direction and grid signals into the entorhinal grid network.", citations: [mai("234~278")] },
  },

  {
    structure: ParietooccipitalTransitionZone,
    anatomical: { text: "The parieto-occipital transition zone (POTZ) — the cortical belt along the parieto-occipital fissure where parietal association (area 7's complex) hands over to visual association cortex.", citations: [maiNom("POTZ")] },
  },
  {
    structure: PeriamygdalarArea,
    anatomical: { text: "The periamygdalar area — the cortical rim surrounding the amygdaloid complex at the uncus, semilunar cortex of the olfactory-amygdaloid borderland.", citations: [maiNom("PAA")] },
  },
  {
    structure: PeriamygdaloidCortex2,
    anatomical: { text: "The periamygdaloid cortex — the multilaminar cortex clothing the amygdala's medial surface, part of the primary olfactory and viscerolimbic cortex (with its PACl/PACm/PACs subdivisions in modern parcellations).", citations: [mai("179~224")] },
    functional: { text: "Olfactory-amygdaloid interface: odour signals reaching the amygdala's value system directly.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    structure: PeriamygdaloidCortex2,
    anatomical: { text: "A second nomenclature entry (PAM) of the periamygdaloid cortex at its medial division.", citations: [maiNom("PAM")] },
  },
  {
    structure: PerirhinalCortex,
    anatomical: { text: "The perirhinal cortex — areas 35 and 36 along the rhinal sulcus' banks, the parahippocampal gyrus' anterior high-order field and the last cortical stage before entorhinal convergence; essential to object-identity memory.", citations: [maiNom("PRC")] },
    functional: { text: "Familiarity-based recognition: perirhinal neurons signal 'seen-before' novelty reductions; its damage devastates visual-object memory while sparing hippocampal recollection.", citations: [gaz("ch. 9, Memory")] },
  },
  {
    structure: PerirhinalCortexBA35,
    anatomical: { text: "Perirhinal area 35 — the dysgranular bank of the rhinal sulcus' depth, the classic perirhinal layer with its characteristic deep pyramidal layer.", citations: [mai("35")] },
  },
  {
    structure: PerirhinalCortexBA36,
    anatomical: { text: "Perirhinal area 36 — the eulaminate lateral bank between area 35 and inferotemporal cortex, object-association cortex proper.", citations: [mai("36 169~255")] },
  },
  {
    structure: PerisplenialCortex,
    anatomical: { text: "The perisplenial cortex in Vogt's parcellation — the retrosplenial and parasplenial fields ringing the callosal splenium.", citations: [maiNom("PSC")] },
  },
  {
    structure: PiriformCortex,
    anatomical: { text: "The piriform cortex — the pear-shaped primary olfactory cortex along the uncus and anterior perforated substance, three-layered allocortex receiving the lateral olfactory stria directly from the bulb.", citations: [mai("52, 53, 80, 169~189, 201, 207, 407, 410-412")] },
    functional: { text: "Odour identity's first cortical map — and olfaction's unique thalamus-free line into cortex, which is why smell sits so close to memory and feeling.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    structure: PiriformCortexFrontalPart,
    anatomical: { text: "The frontal (anterior) division of the piriform cortex, along the olfactory trigone and anterior perforated substance.", citations: [mai("168~206, 407")] },
  },
  {
    structure: PiriformCortexTemporalPart,
    anatomical: { text: "The temporal (posterior) division of the piriform cortex, along the uncus toward the amygdala and entorhinal cortex.", citations: [maiNom("PirT")] },
  },
  {
    structure: PostcentralInsularCortex,
    anatomical: { text: "The postcentral insular cortex — the insula's posterior granular field behind the central insular sulcus, the somatosensory-visceral insula adjoining the parietal operculum.", citations: [mai("222~244")] },
    functional: { text: "Secondary somatosensory and visceral integration: the posterior insula's body-map, including pain-intensity representation.", citations: [gaz("ch. 5, Sensation and Perception")] },
  },
  {
    structure: PosteriorCingulateCortex,
    anatomical: { text: "The posterior cingulate cortex in Vogt's parcellation (areas 23/31) — the granular cingulate band beneath the precuneus around the splenium, with the precuneus forming the posteromedial cortex.", citations: [maiNom("PCC")] },
    functional: { text: "The default mode's metabolic maximum: self-referential and episodic retrieval traffic, earliest-hypometabolic in Alzheimer's.", citations: [gaz("ch. 9, Memory")] },
  },
  {
    structure: PosteriorMidcingulateCortex,
    anatomical: { text: "The posterior midcingulate cortex (pMCC, Vogt's areas 23'-24') — the midcingulate band behind the aMCC, skirting the paracentral lobule's caudal edge.", citations: [maiNom("pMCC")] },
  },
  {
    structure: PrecommissuralArchicortex,
    anatomical: { text: "The precommissural archicortex — the vestigial hippocampal (archicortical) tissue before the commissure, i.e. the indusium griseum–precallosal continuation of the hippocampus across the callosal top.", citations: [maiNom("PCA")] },
  },
  {
    structure: PrecuneiformArea,
    anatomical: { text: "The precuneiform area — the cortical field of the precuneus' wedge proper as named in the atlas's cytoarchitectonic nomenclature.", citations: [maiNom("PrCuF")] },
  },
  {
    structure: Precuneus,
    anatomical: { text: "The precuneus is the large medial parietal convolution between the marginal branch of the cingulate sulcus and the parieto-occipital sulcus — one of the biggest single cortical masses, heteromodal association cortex with the brain's highest resting metabolism.", citations: [maiNom("PCun")] },
    functional: { text: "Posterior default-mode hub with the PCC: episodic retrieval, visuospatial imagery, first-person perspective; its midline band was a principal node of Raichle's original default mode.", citations: [gaz("ch. 9, Memory")] },
  },
  {
    structure: Presubiculum,
    anatomical: { text: "The presubiculum — the hippocampal formation's layered transitional field between the subiculum and the entorhinal/parasubicular fields; its dorsal part (postsubiculum) carries the classic head-direction cells.", citations: [mai("224~293")] },
  },
  {
    structure: RetrosplenialCortex,
    anatomical: { text: "The retrosplenial cortex (areas 29/30) — the granular-retrosplenial wraps around the splenium, cingulate cortex's navigational limb linking limbic memory to spatial maps.", citations: [maiNom("RSC")] },
    functional: { text: "Heading and scene translation: translating between egocentric (self-centred) and allocentric (world-centred) spatial frames — retrosplenial damage yields prominent topographical disorientation.", citations: [gaz("ch. 9, Memory")] },
  },
  {
    structure: RetrosplenialLimbicGyri,
    anatomical: { text: "The retrosplenial limbic gyri — the gyral folds of the retrosplenial field around the splenium as a named group in the atlas nomenclature.", citations: [mai("97")] },
  },
  {
    structure: SubcallosalArea,
    anatomical: { text: "The subcallosal area — the parolfactory field below the callosal rostrum (area 25's territory and the septal cortex's anterior face), between the anterior commissure and the chiasm.", citations: [mai("52, 84, 97, 156~181, 406, 407, 409")] },
    functional: { text: "The subgenual cingulate — depression's metabolic signature and the target of deep-brain stimulation for treatment-resistant mood disorder.", citations: [gaz("ch. 10, Emotion")] },
  },
  {
    structure: Subiculum,
    anatomical: { text: "The subiculum is the hippocampal formation's output face — the transition field between CA1's pyramidal sheet and the parahippocampal (entorhinal) cortex, whose broad pyramidal layer gathers hippocampal computation and returns it to entorhinal cortex and, via the fimbria, the fornix.", citations: [mai("24, 25, 54-59, 221~307, 406, 407, 408, 411")] },
  },
  {
    structure: Gratiolet,
    anatomical: { text: "A broken entry of the index of record — the name fragment 'Gratiolet)' with abbreviation POc, evidently the parieto-occipital area of Gratiolet whose full name was truncated in the index of record. Held verbatim as a pending orphan for the A11 audit sweep; the parent name is not guessed.", citations: [maiNom("POc")] },
  },
];
