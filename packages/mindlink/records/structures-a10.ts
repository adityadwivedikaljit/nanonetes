// packages/mindlink/records/structures-a10.ts — Wave A10: bones, joints, soft
// tissue and muscles of the Mai 919-index (160 records) — the cranial and
// cervical context anatomy the atlas plates carry. Bhashya citation law as in
// A2; Mai page-refs are the atlas's own labels-of-record.
import type { Citation } from "../descriptions.ts";
import { SOURCES } from "../sources.ts";

export interface StructureDescriptionRecord {
  /** Exact name of record in structures.json — the join key. */
  readonly name: string;
  readonly anatomical: { readonly text: string; readonly citations: readonly Citation[] };
  readonly functional?: { readonly text: string; readonly citations: readonly Citation[] };
}

const mai = (pages: string) => ({ ...SOURCES.maiAtlas, locator: `pp. ${pages}` } as Citation);
const maiNom = (abbr: string) => ({ ...SOURCES.maiAtlas, locator: `4th ed., plate nomenclature legends (abbr ${abbr})` } as Citation);

export const structuresA10: readonly StructureDescriptionRecord[] = [
  {
    name: "anterior cervical intertransversarii muscles",
    anatomical: { text: "The anterior cervical intertransversarii — small slips joining adjacent cervical transverse processes in front of the foramina transversaria, assisting lateral flexion of the neck.", citations: [maiNom("AceIT")] },
  },
  {
    name: "anterior rectus capitis muscle",
    anatomical: { text: "The anterior rectus capitis runs from the atlas' lateral mass to the occipital basilar part, flexing the head at the atlanto-occipital joint.", citations: [maiNom("AReCa")] },
  },
  {
    name: "aryepiglotticus muscle",
    anatomical: { text: "The aryepiglotticus — fibres of the oblique arytenoid continuing into the aryepiglottic folds, drawing the epiglottis down over the laryngeal inlet during swallowing.", citations: [maiNom("AryE")] },
  },
  {
    name: "buccinator muscle",
    anatomical: { text: "The buccinator arises from the maxilla, mandible and pterygomandibular raphe to blend into the orbicularis oris — the cheek's flattening muscle (facial nerve territory, despite its chewing-adjacent seat).", citations: [maiNom("BucM")] },
    functional: { text: "It presses the cheek against the teeth — food placement in mastication and the trumpet-player's muscle.", citations: [maiNom("BucM")] },
  },
  {
    name: "cervical interspinal muscle",
    anatomical: { text: "The cervical interspinales — paired slips between adjacent cervical spinous processes, extending and stabilising the neck segmentally.", citations: [mai("61")] },
  },
  {
    name: "ciliaris muscle",
    anatomical: { text: "The ciliary muscle is the eyeball's ring of smooth muscle around the lens' equator (parasympathetic via III).", citations: [mai("29")] },
    functional: { text: "Accommodation: contraction slackens zonular tension, letting the lens round for near vision.", citations: [mai("29")] },
  },
  {
    name: "corrugator supercilii muscle",
    anatomical: { text: "The corrugator supercilii arises from the frontal bone's superciliary arch to the brow's skin — the frowning muscle knitting the eyebrows.", citations: [mai("26, 27")] },
  },
  {
    name: "depressor anguli oris muscle",
    anatomical: { text: "The depressor anguli oris descends from the mandible's oblique line to the mouth's angle, pulling it downward (the sneer's antagonist).", citations: [mai("38, 39, 40, 78")] },
  },
  {
    name: "depressor labii inferioris muscle",
    anatomical: { text: "The depressor labii inferioris pulls the lower lip down and out from its mandibular origin — facial-nerve innervated like all expression muscles.", citations: [maiNom("DpLb")] },
  },
  {
    name: "depressor supercilii muscle",
    anatomical: { text: "The depressor supercilii — a small medial slip drawing the brow downward, often conflated with the orbicularis' upper fibres.", citations: [maiNom("DpSCil")] },
  },
  {
    name: "digastric muscle",
    anatomical: { text: "The digastric has two bellies joined by a pulley-tendon at the hyoid — anterior belly (V) from the mandible, posterior belly (VII) from the mastoid — hauling the hyoid up or opening the mouth against it.", citations: [mai("30-40, 45, 47, 51, 53, 55, 57, 74-82")] },
  },
  {
    name: "digastric muscle, tendon",
    anatomical: { text: "The digastric tendon — the intermediate pulley perforating the stylohyoid and binding to the hyoid's greater horn.", citations: [mai("38, 39, 49, 78, 79")] },
  },
  {
    name: "genioglossus muscle",
    anatomical: { text: "The genioglossus fans from the mandible's genial tubercle into the tongue's whole body — the tongue's protrusor and its largest extrinsic muscle (hypoglossal nerve).", citations: [mai("38-40, 45, 47, 82-84")] },
    functional: { text: "Bilateral contraction protrudes the tongue; its relaxation in unconsciousness lets the tongue obstruct the airway.", citations: [mai("38-40")] },
  },
  {
    name: "geniohyoid muscle",
    anatomical: { text: "The geniohyoid runs from the mandible's genial spine to the hyoid's body (C1 fibres riding XII), advancing the hyoid in swallowing.", citations: [mai("40, 45, 47, 83, 84")] },
  },
  {
    name: "greater zygomaticus muscle",
    anatomical: { text: "The zygomaticus major runs from the zygomatic bone to the mouth's angle — the smile's principal cord (VII).", citations: [mai("32-38, 45, 73-75")] },
  },
  {
    name: "hyoglossus muscle",
    anatomical: { text: "The hyoglossus arises from the greater horn and body of the hyoid into the tongue's side, depressing and retracting it (XII); the lingual artery passes deep to it.", citations: [mai("37-40, 45, 47, 49, 80")] },
  },
  {
    name: "iliocostalis cervicis muscle",
    anatomical: { text: "The iliocostalis cervicis — the erector spinae's lateral column rising to the cervical transverse processes, extending and laterally flexing the neck.", citations: [mai("40")] },
  },
  {
    name: "inferior constrictor muscle of the pharynx",
    anatomical: { text: "The inferior pharyngeal constrictor (thyropharyngeus + cricopharyngeus) arises from thyroid and cricoid cartilages; the cricopharyngeus acts as the pharynx's upper oesophageal sphincter.", citations: [maiNom("ICM")] },
  },
  {
    name: "inferior oblique capitis muscle",
    anatomical: { text: "The inferior oblique capitis runs from the axis' spinous process to the atlas' transverse process — the suboccipital rotator turning the head (with the atlas) on the axis.", citations: [mai("34, 57, 59, 61, 76-84")] },
  },
  {
    name: "inferior oblique muscle (tendon)",
    anatomical: { text: "The inferior oblique — the only extraocular muscle not arising from the annulus; it loops the orbit's floor from the lacrimal bone to the sclera's under-posterior aspect (III), extorting and elevating the adducted eye.", citations: [mai("30, 31, 45, 78, 81")] },
  },
  {
    name: "inferior rectus muscle",
    anatomical: { text: "The inferior rectus descends the orbit's floor from the annulus of Zinn to the sclera below (III) — depressing the eye primarily, with adduction and extorsion as secondary actions.", citations: [mai("28-31, 45, 47, 49")] },
  },
  {
    name: "interspinalis muscle",
    anatomical: { text: "The interspinales — segmental slips between adjacent spinous processes throughout the cervical column, fine extensors and proprioceptive stabilisers.", citations: [mai("36-40")] },
  },
  {
    name: "intertransversarii muscles",
    anatomical: { text: "The intertransversarii join adjacent transverse processes segmentally — small lateral flexors dense in muscle-spindles, functioning largely as postural proprioceptors.", citations: [mai("36, 37, 38")] },
  },
  {
    name: "lateral pterygoid muscle",
    anatomical: { text: "The lateral pterygoid runs from the pterygoid process' lateral lamina and the greater wing to the mandible's condyle and disc — the jaw's protractor and (unilaterally) side-to-side grinder (V3).", citations: [mai("32, 33, 49, 51, 53, 76, 77, 79")] },
  },
  {
    name: "lateral pterygoid muscle, lateral belly",
    anatomical: { text: "The lateral pterygoid's upper (lateral) belly — inserting on the joint's disc and capsule.", citations: [mai("30, 31")] },
  },
  {
    name: "lateral pterygoid muscle, medial belly",
    anatomical: { text: "The lateral pterygoid's lower (medial) belly — inserting on the condyle's pterygoid fovea.", citations: [mai("30, 31")] },
  },
  {
    name: "lateral rectus capitis muscle",
    anatomical: { text: "The lateral rectus capitis spans the atlas' transverse process to the occipital jugular process — a short lateral flexor of the head.", citations: [mai("32, 33, 55, 74")] },
  },
  {
    name: "lateral rectus muscle",
    anatomical: { text: "The lateral rectus abducts the eye from the annulus of Zinn along the orbit's lateral wall (VI — the only muscle the abducens owns).", citations: [mai("28, 29, 45, 47, 49, 78")] },
  },
  {
    name: "levator anguli oris muscle",
    anatomical: { text: "The levator anguli oris raises the mouth's angle from the maxilla below the infraorbital foramen (VII).", citations: [mai("33-37, 78, 79")] },
  },
  {
    name: "levator labii superioris alaeque nasi muscle",
    anatomical: { text: "The levator labii superioris alaeque nasi — the medial strap from the maxilla's frontal process to lip and nasal ala, elevating both (the 'snarl' muscle's medial edge).", citations: [mai("33")] },
  },
  {
    name: "levator labii superioris muscle",
    anatomical: { text: "The levator labii superioris elevates the upper lip from the maxilla's orbital margin (VII).", citations: [mai("32, 33, 35, 78, 79")] },
  },
  {
    name: "levator palpebrae superioris muscle",
    anatomical: { text: "The levator palpebrae superioris raises the upper eyelid from the orbit's roof (III, with sympathetic Müller's fibres beneath).", citations: [mai("26, 27, 45, 47, 49, 80")] },
  },
  {
    name: "levator scapulae muscle",
    anatomical: { text: "The levator scapulae descends from the upper cervical transverse processes to the scapula's superior angle — the shoulder's elevator and neck's rotator.", citations: [mai("36-40, 57, 59, 74, 75")] },
  },
  {
    name: "levator veli palatini muscle",
    anatomical: { text: "The levator veli palatini lifts the soft palate to seal the nasopharynx during swallowing and speech (X-pharyngeal plexus), dilating the auditory tube's mouth.", citations: [mai("32, 33, 51, 53, 80, 81")] },
  },
  {
    name: "longissimus capitis muscle",
    anatomical: { text: "The longissimus capitis — the intermediate erector column rising to the mastoid process, extending and rotating the head.", citations: [mai("32-40, 57, 59, 61, 74-77")] },
  },
  {
    name: "longissimus cervicis muscle",
    anatomical: { text: "The longissimus cervicis — the intermediate erector column's cervical stretch between transverse processes.", citations: [mai("36-40")] },
  },
  {
    name: "longissimus cervicis muscle, tendon",
    anatomical: { text: "The longissimus cervicis' tendon — its distal insertion slips on the cervical transverse processes.", citations: [mai("37, 38")] },
  },
  {
    name: "longus capitis and colli muscles",
    anatomical: { text: "The longus capitis and colli — the prevertebral strap pair on the vertebral column's front, flexing the head and neck and stabilising the cervical curve.", citations: [mai("78-81")] },
  },
  {
    name: "longus capitis muscle",
    anatomical: { text: "The longus capitis runs from cervical transverse processes to the occipital basilar part — the head's flexor.", citations: [mai("30-40, 53, 55")] },
  },

  {
    name: "longus colli muscle",
    anatomical: { text: "The longus colli spans vertebral bodies and transverse processes from atlas to T3 on the column's front — the neck's principal flexor and curve stabiliser.", citations: [mai("30, 35-40")] },
  },
  {
    name: "masseter muscle",
    anatomical: { text: "The masseter rises from the zygomatic arch to the mandible's angle and ramus — the jaw's most powerful closer (V3), quadriceps of mastication.", citations: [mai("31-38, 45, 47, 49, 51, 73-75")] },
  },
  {
    name: "medial pterygoid muscle",
    anatomical: { text: "The medial pterygoid runs from the pterygoid fossa to the mandible's inner angle — the masseter's inside twin, elevating the jaw (V3).", citations: [mai("32-38, 49, 51, 76-81")] },
  },
  {
    name: "medial rectus muscle",
    anatomical: { text: "The medial rectus adducts the eye from the annulus of Zinn along the orbit's medial wall (III).", citations: [mai("28, 29, 45, 47, 49, 80")] },
  },
  {
    name: "mentalis muscle",
    anatomical: { text: "The mentalis arises from the mandible's incisive fossa into the chin's skin — raising and puckering the chin (VII).", citations: [mai("40")] },
  },
  {
    name: "middle constrictor muscle of the pharynx",
    anatomical: { text: "The middle pharyngeal constrictor fans from the hyoid's horns into the pharyngeal raphe, stacking below the superior constrictor in the swallow's sequential squeeze.", citations: [maiNom("MCM")] },
  },
  {
    name: "middle scalenus muscle",
    anatomical: { text: "The middle scalene drops from cervical transverse processes to the first rib (with the brachial plexus crossing above it on the rib), elevating the rib in inspiration and flexing the neck.", citations: [mai("35, 36")] },
  },
  {
    name: "minor zygomaticus muscle",
    anatomical: { text: "The zygomaticus minor runs from the zygomatic bone's orbital-margin face to the upper lip's lateral part (VII).", citations: [mai("32, 33, 34, 35 199, 203, 205, 209, 211, 429")] },
  },
  {
    name: "multifidus cervicis muscle",
    anatomical: { text: "The cervical multifidus — short oblique slips spanning two-to-four segments from lamina to spinous process, the neck's segmental extensor and rotator.", citations: [mai("36-40, 59, 80")] },
  },
  {
    name: "mylohyoid muscle",
    anatomical: { text: "The mylohyoid slings from the mandible's mylohyoid line to the hyoid and its fellow — the oral cavity's muscular floor (V-trigeminal), raising in the swallow's first stroke.", citations: [mai("37-40, 45, 47, 78-84")] },
  },
  {
    name: "nasalis muscle",
    anatomical: { text: "The nasalis compresses (transverse part) and widens (alar part) the nostrils from the maxilla — the flare-and-pinch of the nose (VII).", citations: [mai("30-35")] },
  },
  {
    name: "occipito-frontal muscle, frontal belly",
    anatomical: { text: "The occipitofrontalis' frontal belly rises from the galea to the brow skin, wrinkling the forehead and lifting the brows (VII).", citations: [mai("45, 47, 73~82 408, 410")] },
  },
  {
    name: "occipito-frontal muscle, occipital belly",
    anatomical: { text: "The occipital belly pulls the galea backward from the occipital bone, tightening the scalp.", citations: [mai("65, 67, 73, 75, 76")] },
  },
  {
    name: "omohyoid muscle",
    anatomical: { text: "The omohyoid runs scapula-to-hyoid through an intermediate tendon (splitting the carotid sheath's view), depressing and steadying the hyoid.", citations: [mai("40, 49, 51 412-414")] },
  },
  {
    name: "orbicularis oculi muscle",
    anatomical: { text: "The orbicularis oculi rings the orbit from the medial palpebral ligament — its palpebral part blinks, its orbital part squeezes shut (VII).", citations: [mai("26-33, 45, 73-80")] },
  },
  {
    name: "orbicularis oris muscle",
    anatomical: { text: "The orbicularis oris is the lips' sphincter — fibres of its own plus contributions from every mouth muscle converging into it (VII).", citations: [mai("36-40, 77-80, 82")] },
  },
  {
    name: "palatoglossus muscle",
    anatomical: { text: "The palatoglossus arches from the palate's aponeurosis into the tongue's side within the palatoglossal fold, raising the tongue and narrowing the isthmus (X-pharyngeal plexus).", citations: [mai("37")] },
  },
  {
    name: "palatopharyngeus muscle",
    anatomical: { text: "The palatopharyngeus descends within its fold from palate to pharyngeal wall, lifting the pharynx over the descending bolus.", citations: [mai("38, 51, 80")] },
  },
  {
    name: "platysma",
    anatomical: { text: "The platysma is the neck's subcutaneous muscular sheet from fascia to mandible and mouth corner (VII) — tensing the neck and depressing the jaw's soft parts.", citations: [mai("37-40, 45, 47, 49, 73, 75-78, 80, 82")] },
  },
  {
    name: "posterior auricular muscle",
    anatomical: { text: "The posterior auricular muscle draws the ear backward from the mastoid (VII) — in humans a vestigial ear-wiggler.", citations: [mai("28")] },
  },
  {
    name: "rectus capitis posterior major muscle",
    anatomical: { text: "The rectus capitis posterior major runs from the axis' spinous process to the occiput's inferior nuchal line — the suboccipital extensor-rotator within the vertebral artery's triangle.", citations: [mai("32-35, 61, 63, 76-81")] },
  },
  {
    name: "rectus capitis posterior minor muscle",
    anatomical: { text: "The rectus capitis posterior minor rises from the atlas' posterior tubercle to the occiput's medial nuchal line — the head's finest extensor, dense in proprioceptors.", citations: [mai("30-33, 61, 63, 80, 81")] },
  },
  {
    name: "risorius muscle",
    anatomical: { text: "The risorius pulls the mouth's angle laterally from the parotid fascia — the smile's lateral stretch (VII).", citations: [mai("38, 39")] },
  },
  {
    name: "salpingopharyngeus muscle",
    anatomical: { text: "The salpingopharyngeus descends from the auditory tube's cartilage into the pharyngeal wall, helping open the tube during swallowing.", citations: [mai("33")] },
  },
  {
    name: "scalenus muscle",
    anatomical: { text: "The scalene group (anterior, middle, posterior) drops from cervical transverse processes to the upper ribs — neck flexors, rib-lifters, and the brachial plexus' crossing landmark.", citations: [mai("36-40, 55, 57, 59, 77")] },
  },
  {
    name: "semispinal cervicis muscle",
    anatomical: { text: "The semispinalis cervicis — the transversospinal column's cervical stretch from thoracic laminae to C2's spinous process, extending and rotating the neck.", citations: [mai("37-40, 61, 79")] },
  },
  {
    name: "semispinalis capitis muscle",
    anatomical: { text: "The semispinalis capitis climbs from upper thoracic and cervical vertebrae to the occiput between nuchal lines — the head's principal extensor (the 'pilomotor' slab under the trapezius).", citations: [mai("26-40, 59, 61, 63, 65, 76-79, 81")] },
  },
  {
    name: "spinalis muscle",
    anatomical: { text: "The spinalis — the erector spinae's medial column hugging the spinous processes, segmental extensor of the column.", citations: [mai("37-40")] },
  },
  {
    name: "splenius capitis and cervicis muscle",
    anatomical: { text: "The splenius group — capitis to the occiput and mastoid, cervicis to the upper cervical transverse processes — the neck's strap-like extensor-rotator draped over the deeper columns.", citations: [mai("40")] },
  },
  {
    name: "splenius capitis muscle",
    anatomical: { text: "The splenius capitis splays from the nuchal ligament and spinous processes to the mastoid and occiput, extending and turning the head.", citations: [mai("28-40, 59, 61, 63, 65, 73-79, 81")] },
  },
  {
    name: "splenius cervicis muscle",
    anatomical: { text: "The splenius cervicis ascends to the first cervical vertebrae's transverse processes, extending and rotating the neck.", citations: [mai("36-40, 77")] },
  },
  {
    name: "sternohyoid muscle",
    anatomical: { text: "The sternohyoid depresses the hyoid from the sternum's manubrium — the strap that opens the mouth's floor and steadies swallowing.", citations: [mai("47, 49, 79-81")] },
  },
  {
    name: "trapezius muscle",
    anatomical: { text: "The trapezius drapes from occiput and spines to the clavicle and scapula's spine (XI + cervical plexus) — the shoulder's elevator-retractor and the neck's extensor partner.", citations: [mai("31-40, 65, 67, 76-81")] },
  },
  {
    name: "zygomatic muscle(s)",
    anatomical: { text: "The zygomatic muscles collectively — major and minor running from zygomatic bone to the lips, the smile's elevator pair (VII).", citations: [mai("76, 77")] },
  },

  {
    name: "anterior arch of atlas",
    anatomical: { text: "The atlas' anterior arch — the ring of C1 facing the odontoid process, its tubercle bearing the anterior atlanto-axial ligament and longus colli.", citations: [mai("26-29, 55")] },
  },
  {
    name: "articular disc of temporo-mandibular joint",
    anatomical: { text: "The TMJ's articular disc — the biconcave fibrocartilage dividing the joint into upper (gliding) and lower (hinging) compartments, riding the condyle through every chew.", citations: [mai("30, 31, 75")] },
    functional: { text: "Disc displacement is clicking-and-locking jaw; its perforation, grinding pain.", citations: [mai("30, 31")] },
  },
  {
    name: "articular tubercle",
    anatomical: { text: "The articular tubercle — the temporal bone's smooth anterior knob that the condyle slides beneath in wide mouth-opening.", citations: [maiNom("ATub")] },
  },
  {
    name: "atlanto-axial membrane",
    anatomical: { text: "The atlanto-axial membrane — the continuation of the posterior atlanto-occipital membrane spanning C1–C2 behind the dens, closing the spinal canal's top joint.", citations: [maiNom("AtAxMe")] },
  },
  {
    name: "atlantooccipital joint",
    anatomical: { text: "The atlanto-occipital joint — the paired condyle-on-atlas articulation whose elliptical axes make the head's nodding 'yes'.", citations: [maiNom("AtOc")] },
  },
  {
    name: "atlantooccipital membrane",
    anatomical: { text: "The posterior atlanto-occipital membrane spans C1's arch to the occiput, pierced by the vertebral artery and C1 nerve.", citations: [maiNom("AtOcMe")] },
  },
  {
    name: "atlas (C1 vertebra)",
    anatomical: { text: "The atlas — the first cervical vertebra, a ring without body or spinous process: lateral masses bearing the skull's condyles, anterior arch hugging the dens, transverse foramina carrying the vertebral arteries.", citations: [maiNom("Atlas")] },
  },
  {
    name: "auditory tube",
    anatomical: { text: "The auditory (Eustachian) tube joins the nasopharynx to the middle-ear cavity — one-third bone, two-thirds cartilage — equalising pressure and clearing the ear (opened by swallowing via the levator's and tensor's fibres).", citations: [maiNom("Aud")] },
  },
  {
    name: "axis (C2 vertebra)",
    anatomical: { text: "The axis — the second cervical vertebra crowned by the odontoid dens pivoting within the atlas' ring; the head's rotation ('no') joint.", citations: [maiNom("Axis")] },
  },
  {
    name: "body of hyoid bone",
    anatomical: { text: "The hyoid's body — the anterior bar of the free-floating bone, strapped by mylohyoid, geniohyoid and the strap muscles, swallow's central pulley.", citations: [maiNom("BHy")] },
  },
  {
    name: "body of mandible",
    anatomical: { text: "The mandible's body — the horizontal jaw bearing the lower teeth, its inner face giving rise to mylohyoid and its outer face to the expression muscles.", citations: [maiNom("BMan")] },
  },
  {
    name: "buccal fat pad",
    anatomical: { text: "The buccal fat pad — the encapsulated fat body of the cheek between buccinator and masseter, the infant's suckling cushion and the adult's cheek contour.", citations: [maiNom("BFat")] },
  },
  {
    name: "cartilage of auditory tube",
    anatomical: { text: "The auditory tube's cartilage — the elastic medial two-thirds of the tube, opened by the tensor veli palatini's hook.", citations: [maiNom("CAT")] },
  },
  {
    name: "cervical vertebra",
    anatomical: { text: "The typical cervical vertebra — small body, foramen transversarium carrying the vertebral artery, and bifid spinous process; C1 (atlas) and C2 (axis) are the specialized exceptions the plates detail.", citations: [maiNom("Vert")] },
  },
  {
    name: "common anular tendon",
    anatomical: { text: "The common anular tendon (of Zinn) — the fibrous ring at the optic canal's margin from which five of the six extraocular muscles arise (all but the inferior oblique).", citations: [maiNom("CAnT")] },
  },
  {
    name: "condylar process of the mandible",
    anatomical: { text: "The mandible's condylar process — the vertical ramus' top carrying the condyle into the temporal fossa, the jaw's hinge-head.", citations: [mai("30, 31, 53")] },
  },
  {
    name: "coronoid process of the mandible",
    anatomical: { text: "The mandible's coronoid process — the anterior ramus' triangular peak receiving the temporalis' tendon.", citations: [mai("31")] },
  },
  {
    name: "crista galli",
    anatomical: { text: "The crista galli — the ethmoid's cock's-comb rising into the anterior cranial fossa, anchoring the falx cerebri at the midline.", citations: [mai("27, 45, 47")] },
  },
  {
    name: "dens axis",
    anatomical: { text: "The dens (odontoid process) — the axis' tooth rising into the atlas' ring, held by the transverse ligament; its fracture is the hangman-neighbour of high-cord danger.", citations: [maiNom("DAx")] },
  },
  {
    name: "diaphragma sellae",
    anatomical: { text: "The diaphragma sellae is the dural roof over the pituitary fossa, pierced by the infundibular stalk — the membrane a growing adenoma domes before it reaches the chiasm.", citations: [mai("53 228~269, 268, 75~288, 292, 293")] },
  },
  {
    name: "dura mater",
    anatomical: { text: "The dura mater is the meninges' tough outer coat — periosteal and meningeal layers splitting to form the venous sinuses and the falx/tentorium partitions that brace the brain within the skull.", citations: [mai("81")] },
  },
  {
    name: "epiglottis",
    anatomical: { text: "The epiglottis is the elastic cartilage leaf hinged behind the tongue's base, folding over the laryngeal inlet as the swallow closes the airway.", citations: [mai("51, 81, 82, 84")] },
  },
  {
    name: "ethmoidal cell(s)",
    anatomical: { text: "The ethmoid air cells — the labyrinth of thin-walled sinuses between the orbit and nasal cavity, draining into the middle and superior meati.", citations: [mai("28, 29, 45, 47, 49")] },
  },
  {
    name: "external auditory meatus",
    anatomical: { text: "The external acoustic meatus — the cartilage-and-bone canal from the concha to the eardrum, the ear's outer third and inner two-thirds.", citations: [mai("73, 75")] },
  },
  {
    name: "eyeball",
    anatomical: { text: "The eyeball — the 24-millimetre optical globe: refracting cornea and lens, iris aperture, retinal photoreceptor screen, and vitreous filling, suspended in orbital fat by six muscles and the optic nerve behind.", citations: [mai("27, 29, 45")] },
  },
  {
    name: "falx cerebri",
    anatomical: { text: "The falx cerebri is the sickle of dura descending the midline between the hemispheres, anchored frontally at the crista galli and carrying the superior and inferior sagittal sinuses in its margins.", citations: [mai("45, 49")] },
  },
  {
    name: "frontal bone",
    anatomical: { text: "The frontal bone forms the forehead, orbital roofs and anterior cranial fossa's floor — squama, orbital and nasal parts with a sinus hollowing the squama.", citations: [mai("25")] },
  },
  {
    name: "frontal bone, nasal part",
    anatomical: { text: "The frontal bone's nasal part — the serrated midline segment between the supraorbital margins meeting the nasal bones.", citations: [mai("26, 27")] },
  },
  {
    name: "frontal bone, orbital part",
    anatomical: { text: "The frontal bone's orbital part — the plate roofing the orbit and flooing the frontal lobe (orbital gyri imprint its underside).", citations: [mai("26, 27, 45")] },
  },
  {
    name: "frontal bone, squamosal part",
    anatomical: { text: "The frontal bone's squamous part — the forehead's curved plate.", citations: [mai("47")] },
  },
  {
    name: "frontal bone,crest",
    anatomical: { text: "The frontal crest — the midline spine descending from the frontal bone's inner surface to anchor the falx before the crista galli.", citations: [mai("45, 75")] },
  },
  {
    name: "frontal sinus",
    anatomical: { text: "The frontal sinus — the mucosa-lined cavity hollowing the frontal bone above the brows, draining through the frontonasal duct into the middle meatus.", citations: [mai("25, 28, 45, 47")] },
  },
  {
    name: "galea aponeurotica (epicranial aponeurosis)",
    anatomical: { text: "The galea aponeurotica — the scalp's tough tendinous hood between frontal and occipital bellies, the layer that tears loose in scalp avulsion and holds the infections of the danger zone.", citations: [mai("25")] },
  },
  {
    name: "greater horn of hyoid bone",
    anatomical: { text: "The hyoid's greater horn — the lateral bar projecting backward from the body, anchored by stylohyoid ligament and middle constrictor.", citations: [mai("38, 39, 40")] },
  },
  {
    name: "greater palatine foramen",
    anatomical: { text: "The greater palatine foramen — the palate's posterolateral opening passing the greater palatine vessels and nerve up the palatine canal.", citations: [mai("47")] },
  },
  {
    name: "hamulus of the pterygoid bone",
    anatomical: { text: "The pterygoid hamulus — the medial lamina's hook curving behind the palate, over which the tensor veli palatini turns like a pulley.", citations: [mai("35, 49")] },
  },
  {
    name: "hyoid bone",
    anatomical: { text: "The hyoid — the free-floating U-shaped bone at C3 suspended between floor of mouth and neck straps, the swallow's fulcrum and the forensic marker of strangulation.", citations: [mai("49, 51, 53, 79-81")] },
  },
  {
    name: "hypoglossal canal",
    anatomical: { text: "The hypoglossal canal — the occipital bone's channel through which the XII nerve and a meningeal branch leave the skull.", citations: [mai("423")] },
  },
  {
    name: "incisive canal",
    anatomical: { text: "The incisive canal — the midline palatal channel behind the incisors passing the nasopalatine nerve and vessels between nose and palate.", citations: [mai("37")] },
  },
  {
    name: "inferior nasal concha",
    anatomical: { text: "The inferior nasal concha — the independent bone curling from the lateral nasal wall, its meatus receiving the nasolacrimal duct.", citations: [mai("33, 45")] },
  },
  {
    name: "infraorbital canal",
    anatomical: { text: "The infraorbital canal — the orbital floor's channel carrying the V2 nerve and vessels from the fissure to the cheek's foramen.", citations: [mai("45, 47")] },
  },
  {
    name: "infraorbital foramen",
    anatomical: { text: "The infraorbital foramen opens the V2 nerve's cheek exit below the orbit — the nerve-block landmark of the upper lip.", citations: [mai("79")] },
  },
  {
    name: "internal auditory meatus",
    anatomical: { text: "The internal acoustic meatus — the petrous temporal's channel carrying VII/VIII and the labyrinthine vessels into the ear's depths.", citations: [mai("78, 79")] },
  },
  {
    name: "jugular process",
    anatomical: { text: "The occipital bone's jugular process — the lateral extension bearing the jugular notch that completes the jugular foramen with the temporal bone.", citations: [mai("78, 79")] },
  },
  {
    name: "lacrimal gland",
    anatomical: { text: "The lacrimal gland — the almond secreting tears in the orbit's upper-lateral fossa, its fluid sweeping medially over the eye to the puncta and nasolacrimal duct.", citations: [mai("26, 27, 45")] },
    functional: { text: "Reflex tears (VII via the pterygopalatine ganglion) and basal moistening — the eye's washer system.", citations: [mai("26, 27")] },
  },
  {
    name: "lambdoid suture",
    anatomical: { text: "The lambdoid suture — the lambdashaped join between occipital bone and the two parietals across the skull's back.", citations: [mai("25, 26, 27")] },
  },
  {
    name: "lateral lamina of pterygoid process",
    anatomical: { text: "The pterygoid process' lateral lamina — the sphenoid's outward plate between which and the medial plate runs the pterygoid fossa housing the pterygoid muscles.", citations: [mai("49")] },
  },
  {
    name: "lens",
    anatomical: { text: "The lens — the biconvex elastic crystalline body hung behind the iris, rounding for near vision by ciliary slackening (and clouding with age as cataract).", citations: [mai("78, 79")] },
  },

  {
    name: "lingual follicle",
    anatomical: { text: "The lingual follicles — the lymphoid follicles of the tongue's base (lingual tonsil) pitting the posterior third's mucosa.", citations: [mai("81")] },
  },
  {
    name: "lingual gland",
    anatomical: { text: "The lingual glands — the posterior lingual mucous glands seromucous-moistening the tongue's base and margins.", citations: [mai("39, 49")] },
  },
  {
    name: "lingual septum",
    anatomical: { text: "The lingual septum — the median fibrous wall bisecting the tongue into mirror halves (no muscle crosses it).", citations: [mai("45")] },
  },
  {
    name: "lymph node",
    anatomical: { text: "The cervical lymph nodes — the head-and-neck's drainage filter chains (submental, submandibular, jugular, posterior triangle), the staging map of every head-neck cancer.", citations: [mai("37-40, 47, 55, 74-76")] },
  },
  {
    name: "major alar cartilage",
    anatomical: { text: "The major alar cartilage — the U-shaped cartilage shaping each nostril's rim and the nasal tip.", citations: [mai("33, 34")] },
  },
  {
    name: "mandible",
    anatomical: { text: "The mandible — the face's strongest bone: body and arch of the lower jaw, rami rising to condylar and coronoid processes, built for the strongest bite in the head.", citations: [mai("32, 33, 35, 36, 37, 39, 49, 75-83")] },
  },
  {
    name: "mandibular canal",
    anatomical: { text: "The mandibular canal tunnels the inferior alveolar nerve and vessels through the mandible's body to the mental foramen.", citations: [mai("40, 45, 47, 49")] },
  },
  {
    name: "mandibular fossa",
    anatomical: { text: "The mandibular fossa — the temporal bone's articular hollow receiving the condyle beneath the articular tubercle.", citations: [mai("75")] },
  },
  {
    name: "mastoid antrum",
    anatomical: { text: "The mastoid antrum — the air cavity behind the middle ear into which the mastoid cells open, contiguous with the tympanic space (middle-ear infection's posterior path).", citations: [mai("57")] },
  },
  {
    name: "mastoid cells",
    anatomical: { text: "The mastoid cells — the honeycomb air cells hollowing the mastoid process from the antrum outward.", citations: [mai("73, 74 411")] },
  },
  {
    name: "mastoid process of temporal bone",
    anatomical: { text: "The mastoid process — the temporal bone's downward papilla behind the ear, anchor of sternocleidomastoid and the digastric's posterior belly.", citations: [mai("57, 73-75")] },
  },
  {
    name: "maxilla",
    anatomical: { text: "The maxilla — the upper jaw's paired bone: alveolar arch of the upper teeth, orbital floor, nasal wall and the largest sinus hollowing it.", citations: [mai("31, 33, 35-37, 78, 82, 84")] },
  },
  {
    name: "maxillary sinus",
    anatomical: { text: "The maxillary sinus — the largest paranasal cavity, pyramidal within the maxilla beneath the orbit, draining high into the middle meatus (why its infections drain poorly).", citations: [mai("30, 31, 45, 47, 49, 78-81 217")] },
  },
  {
    name: "medial lamina of pterygoid process",
    anatomical: { text: "The pterygoid process' medial lamina — the sphenoid's inner plate ending in the hamulus, walling the pterygoid fossa and the choana.", citations: [mai("49 217, 221, 417, 430")] },
  },
  {
    name: "middle nasal concha",
    anatomical: { text: "The middle nasal concha — the ethmoid's middle scroll overhanging the middle meatus, the drainage door of most sinuses.", citations: [mai("45")] },
  },
  {
    name: "nasal bone",
    anatomical: { text: "The paired nasal bones — the bridge's small rectangular plates between frontal bone and cartilages.", citations: [mai("29, 31")] },
  },
  {
    name: "nasal septum",
    anatomical: { text: "The nasal septum — the midline wall of vomer, perpendicular ethmoid plate and septal cartilage dividing the nose.", citations: [mai("31, 45, 47")] },
  },
  {
    name: "nasolacrimal duct",
    anatomical: { text: "The nasolacrimal duct carries tears from the lacrimal sac down to the inferior meatus — tears into the nose (hence the sniffle of crying).", citations: [mai("31")] },
  },
  {
    name: "nasopharyngeal tonsil",
    anatomical: { text: "The nasopharyngeal tonsil (adenoid) — the lymphoid pad on the nasopharynx's roof, childhood's airway-crowding hypertrophier.", citations: [mai("83")] },
  },
  {
    name: "nuchal fascia",
    anatomical: { text: "The nuchal fascia — the neck's investing deep fascia over the posterior muscular planes.", citations: [mai("29, 31, 33, 37")] },
  },
  {
    name: "nuchal ligament",
    anatomical: { text: "The nuchal ligament — the fibrous cord from occipital protuberance to C7's spine, the trapezius' median anchor and the head's elastic brace.", citations: [mai("31, 33, 35")] },
  },
  {
    name: "occipital bone",
    anatomical: { text: "The occipital bone — the skull's back and base: squama, basilar part, and lateral parts bored by the foramen magnum and hypoglossal canals, condyles nodding on the atlas.", citations: [mai("25-27, 29, 31, 33, 82")] },
  },
  {
    name: "occipital sinus",
    anatomical: { text: "The occipital sinus — the small midline dural channel from foramen magnum's rim up to the confluence of sinuses within the falx cerebelli.", citations: [mai("26, 59, 61, 63 97")] },
  },
  {
    name: "occipito-mastoid suture",
    anatomical: { text: "The occipito-mastoid suture — the join between occipital bone and mastoid temporal, running past the jugular foramen.", citations: [mai("96")] },
  },
  {
    name: "oral cavity",
    anatomical: { text: "The oral cavity — mouth proper and vestibule from lips to palatoglossal arches: tongue, floor (mylohyoid), palate above, teeth-girt walls.", citations: [mai("78, 80, 82")] },
  },
  {
    name: "orbital fat body",
    anatomical: { text: "The orbital fat body — the cushioning fat in which the globe, muscles and nerve glide.", citations: [mai("45, 47")] },
  },
  {
    name: "palatine bone",
    anatomical: { text: "The palatine bone — the L-shaped bone behind the maxilla forming the hard palate's rear and the nasal cavity's lateral wall.", citations: [maiNom("Pal")] },
  },
  {
    name: "palatine gland(s)",
    anatomical: { text: "The palatine glands — the mucous glands packed in the palate's submucosa.", citations: [mai("35, 36, 45, 47")] },
  },
  {
    name: "palatine tonsil septal",
    anatomical: { text: "The palatine tonsil — the lymphoid mass in the oropharynx's side-wall between the palatoglossal and palatopharyngeal folds.", citations: [maiNom("PtT")] },
  },
  {
    name: "nasal cartilage",
    anatomical: { text: "The septal nasal cartilage — the quadrilateral cartilage forming the septum's flexible front.", citations: [mai("33, 35")] },
  },
  {
    name: "superior petrosal sinus",
    anatomical: { text: "The superior petrosal sinus runs the petrous ridge's top from cavernous sinus to the transverse sinus, draining the temporal territory.", citations: [mai("55, 57")] },
  },
  {
    name: "zygomatic arch",
    anatomical: { text: "The zygomatic arch — the cheekbone's bridge from zygomatic to temporal bone, roof of the temporal fossa and origin of the masseter.", citations: [mai("47, 49, 51, 73")] },
  },
  {
    name: "sigmoid sinus",
    anatomical: { text: "The sigmoid sinus curves the transverse sinus' flow down the temporal bone's sigmoid groove to the jugular bulb — the brain's main venous exit channel.", citations: [mai("26-31, 57, 59, 61, 75")] },
  },
  {
    name: "temporal bone",
    anatomical: { text: "The temporal bone — the skull's hardest and most architecturally dense bone: squama, mastoid, petrous (hiding ear, VII/VIII and labyrinth), tympanic and styloid parts.", citations: [mai("25-27, 31, 55 39, 40, 55")] },
  },
  {
    name: "zygomatic bone",
    anatomical: { text: "The zygomatic bone — the cheek's quadrilateral plate joining frontal, temporal and maxilla, carrying the smile muscles' origin.", citations: [mai("29, 31, 33, 45, 75")] },
  },
  {
    name: "soft palate",
    anatomical: { text: "The soft palate — the muscular curtain (levator and tensor veli palatini, uvula, palatoglossus/pharyngeus) sealing the nasopharynx in swallowing and tuning speech.", citations: [mai("49, 51, 83, 84")] },
  },
  {
    name: "temporal bone, petrosal part",
    anatomical: { text: "The petrous part — the temporal bone's rocky pyramid housing the inner ear's labyrinth and spanning the skull base between middle and posterior fossae.", citations: [mai("29")] },
  },
  {
    name: "sphenoid bone",
    anatomical: { text: "The sphenoid — the keystone bone of the skull base: body with its sinus and sella turcica, greater and lesser wings, pterygoid processes descending for the pterygoids.", citations: [mai("26, 27, 29, 31 245 419-421")] },
  },
  {
    name: "temporal fascia",
    anatomical: { text: "The temporal fascia — the tough sheet roofing the temporalis, split over the zygomatic arch into superficial and deep leaves.", citations: [mai("25, 29, 31 241~247, 410, 420, 421")] },
  },
];
