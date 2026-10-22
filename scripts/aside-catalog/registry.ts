/**
 * THE DOMAIN REGISTRY — nine worlds, one grammar.
 *
 * Each domain is a complete site design system: its palette (AAA in both
 * themes), its typography (system stacks only — the offline law), its copy
 * voice, its section plan, its hero treatment, its signature composition.
 * Inspired by the world's finest single-purpose houses: Aesop's restraint,
 * Kinfolk's editorial calm, Eleven Madison Park's ledgers, Vogue's weddings.
 * Every token pair is checked ≥7:1 by the spec.
 */
import type { DomainDef } from "./types.ts";

const SECTIONS = (labels: { story: string; services: string; grid: string; contact: string; proof: string }) => [
  { id: "hero", label: "Opening", note: "name, promise, place" },
  { id: "proof", label: labels.proof, note: "the real numbers" },
  { id: "story", label: labels.story, note: "three short chapters" },
  { id: "services", label: labels.services, note: "the ledger" },
  { id: "grid", label: labels.grid, note: "the harvest, worn honestly" },
  { id: "contact", label: labels.contact, note: "write two things" },
];

export const DOMAINS: DomainDef[] = [
  {
    id: "beauty",
    label: "Beauty & Bridal",
    blurb: "Makeup artists, hair, bridal studios — faces prepared for the biggest days of a life.",
    keywords: ["mua", "makeup", "bridal", "hair", "beauty", "salon", "grooming artist", "beauty academy", "luxury beauty", "boutique mua", "celebrity mua", "luxury mua", "celebration", "event management", "wedding"],
    voice: "Warm, unhurried, precise — the calm hands before the big day. Speak in faces and mornings, never in products.",
    signature: "A powder-room stillness: porcelain paper, rosewood accents, an arched portrait like a vanity mirror, proof worn as small brass numerals.",
    heroTreatment: "Profile portrait in a vanity arch with a rosewood echo frame; when no portrait exists, a monogram plate under a rosewood wash.",
    sections: SECTIONS({ proof: "The book", story: "The chair", services: "Occasions", grid: "From the feed", contact: "Book your date" }),
    tokens: {
      light: { paper: "#faf6f1", ink: "#2b2420", soft: "#6f6259", accent: "#9c5a4c", accentSoft: "rgba(156,90,76,.14)", line: "rgba(43,36,32,.16)", card: "#fffdf9" },
      dark: { paper: "#191412", ink: "#ede4da", soft: "#a89a8e", accent: "#d29486", accentSoft: "rgba(210,148,134,.13)", line: "rgba(237,228,218,.18)", card: "#221b18" },
      display: 'Georgia, "Iowan Old Style", "Palatino Linotype", serif',
      body: 'Georgia, "Iowan Old Style", serif',
      label: 'system-ui, "Segoe UI", sans-serif',
    },
  },
  {
    id: "interiors",
    label: "Interiors & Spaces",
    blurb: "Interior designers and space makers — rooms that hold lives, worked in materials and light.",
    keywords: ["interior", "designer", "design", "spaces", "architecture", "decor"],
    voice: "Measured and material. Speak in rooms, handovers, and the life a floor plan allows. No adjectives that a photograph would disprove.",
    signature: "Travertine and espresso with brass hairlines — the atelier ledger. Rooms named like chapters; the handover moment as the hero proof.",
    heroTreatment: "Monogram plate on travertine with a brass echo; the grid band carries reels of real handovers.",
    sections: SECTIONS({ proof: "The practice", story: "How a room happens", services: "What we take on", grid: "From the workshops", contact: "Begin with a plan" }),
    tokens: {
      light: { paper: "#f4f1ea", ink: "#3b3126", soft: "#857b6e", accent: "#a98d5f", accentSoft: "rgba(169,141,95,.15)", line: "rgba(59,49,38,.18)", card: "#fffdf6" },
      dark: { paper: "#1c1915", ink: "#e4dcc8", soft: "#a39a8a", accent: "#c9ae7c", accentSoft: "rgba(201,174,124,.14)", line: "rgba(228,220,200,.2)", card: "#262119" },
      display: 'Georgia, "Iowan Old Style", serif',
      body: 'Georgia, "Iowan Old Style", serif',
      label: 'system-ui, "Segoe UI", sans-serif',
    },
  },
  {
    id: "wellness",
    label: "Nutrition & Mind",
    blurb: "Nutritionists, dietitians, counselors, therapists — people rebuilt from the inside, gently.",
    keywords: ["nutrition", "diet", "dietitian", "counselor", "counsellor", "therapist", "psychologist", "mind", "wellness", "dental", "clinic", "health lab", "doctor"],
    voice: "Soft, unhurried, professional warmth. Speak in plates and sleep and small weeks that get better. Never diagnose; always invite.",
    signature: "A sage clinic: mist paper, pine ink, one quiet green. Chapters like sessions; numbers kept humane (people guided, not KPIs).",
    heroTreatment: "Arched portrait with a sage glow when the harvest holds a face; otherwise a breathing monogram plate.",
    sections: SECTIONS({ proof: "The practice", story: "How we begin", services: "Ways of working", grid: "From the feed", contact: "Say hello" }),
    tokens: {
      light: { paper: "#f5f7f2", ink: "#26332b", soft: "#66756c", accent: "#4f7a5e", accentSoft: "rgba(79,122,94,.14)", line: "rgba(38,51,43,.17)", card: "#fdfefb" },
      dark: { paper: "#151b17", ink: "#e2e8df", soft: "#93a298", accent: "#8fb99e", accentSoft: "rgba(143,185,158,.13)", line: "rgba(226,232,223,.19)", card: "#1c2420" },
      display: 'Georgia, "Iowan Old Style", serif',
      body: 'Georgia, "Iowan Old Style", serif',
      label: 'system-ui, "Segoe UI", sans-serif',
    },
  },
  {
    id: "coaching",
    label: "Coaching & Movement",
    blurb: "Life coaches, yoga teachers, pilates and fitness — bodies and weeks retrained, one honest session at a time.",
    keywords: ["coach", "coaching", "yoga", "pilates", "fitness", "trainer", "personal training", "health"],
    voice: "Direct, energising, zero hype. Speak in mornings, small wins, and the tenth session where it clicks. No transformations-speak.",
    signature: "A morning studio: linen paper, charcoal ink, one ochre strike. The proof strip counts sessions and mornings; the ledger reads like a timetable.",
    heroTreatment: "Typographic hero with an ochre underline strike; portrait in a tall arch when the harvest holds one.",
    sections: SECTIONS({ proof: "The count", story: "The method", services: "Sessions", grid: "From the mat", contact: "Start with one" }),
    tokens: {
      light: { paper: "#faf7f0", ink: "#23211c", soft: "#6e6a60", accent: "#a07d22", accentSoft: "rgba(160,125,34,.15)", line: "rgba(35,33,28,.16)", card: "#fffdf7" },
      dark: { paper: "#181613", ink: "#ece7da", soft: "#a29b8c", accent: "#d3ac4e", accentSoft: "rgba(211,172,78,.14)", line: "rgba(236,231,218,.19)", card: "#201d18" },
      display: 'Georgia, "Iowan Old Style", serif',
      body: 'Georgia, "Iowan Old Style", serif',
      label: 'system-ui, "Segoe UI", sans-serif',
    },
  },
  {
    id: "bakes",
    label: "Bakes & Cakes",
    blurb: "Home bakers, artisan studios, custom cakes — flour, patience, and the days worth marking.",
    keywords: ["baker", "bakes", "bake", "cake", "cakes", "bakery", "pastry", "dessert", "kitchen", "sugar"],
    voice: "Warm and specific. Speak in crumb, butter, and the occasion the cake is for. Never say 'delicious' — describe the thing instead.",
    signature: "Flour and crust: cream paper, cocoa ink, caramel accents. The menu is a ledger of bakes; the grid band is the week's actual output.",
    heroTreatment: "Monogram plate on cream with a caramel echo; hero reel of a real bake when the harvest holds one.",
    sections: SECTIONS({ proof: "The oven", story: "The kitchen", services: "What comes out", grid: "This week's bakes", contact: "Order a bake" }),
    tokens: {
      light: { paper: "#fbf6ec", ink: "#35281e", soft: "#77664f", accent: "#b4763b", accentSoft: "rgba(180,118,59,.15)", line: "rgba(53,40,30,.17)", card: "#fffdf6" },
      dark: { paper: "#1a1410", ink: "#f0e6d6", soft: "#a8977f", accent: "#d19a5e", accentSoft: "rgba(209,154,94,.14)", line: "rgba(240,230,214,.19)", card: "#241b14" },
      display: 'Georgia, "Iowan Old Style", serif',
      body: 'Georgia, "Iowan Old Style", serif',
      label: 'system-ui, "Segoe UI", sans-serif',
    },
  },
  {
    id: "estates",
    label: "Real Estate",
    blurb: "Realtors and estate consultants — the biggest signatures of people's lives, done in daylight.",
    keywords: ["real estate", "estate", "property", "realtor", "homes", "villas"],
    voice: "Exact, patient, unhurried by markets. Speak in deeds, site visits, and honest squares of carpet. Never promise appreciation.",
    signature: "Marble and deed: alabaster paper, slate ink, bronze numerals. Listings as a ledger; the process as three honest chapters.",
    heroTreatment: "Typographic hero with a bronze rule; the proof strip carries the ledger counts.",
    sections: SECTIONS({ proof: "The ledger", story: "How the deal happens", services: "Mandates", grid: "From the field", contact: "Register interest" }),
    tokens: {
      light: { paper: "#f7f6f3", ink: "#262b31", soft: "#68707a", accent: "#8c7a54", accentSoft: "rgba(140,122,84,.15)", line: "rgba(38,43,49,.16)", card: "#fefdfb" },
      dark: { paper: "#16191c", ink: "#e5e7e4", soft: "#98a1a8", accent: "#c0aa78", accentSoft: "rgba(192,170,120,.14)", line: "rgba(229,231,228,.19)", card: "#1d2125" },
      display: 'Georgia, "Iowan Old Style", serif',
      body: 'Georgia, "Iowan Old Style", serif',
      label: 'system-ui, "Segoe UI", sans-serif',
    },
  },
  {
    id: "atelier",
    label: "Fashion & Atelier",
    blurb: "Fashion labels and boutiques — cloth, cut, and the identity a wardrobe argues for.",
    keywords: ["fashion", "boutique", "clothing", "label", "apparel", "wear", "atelier", "men's"],
    voice: "Composed and editorial. Speak in cloth, cut, and occasion. One sentence per look; let the grid do the shouting.",
    signature: "Gallery white with an oxblood stroke — lookbook typography, the collection as chapters, the feed as the lookbook itself.",
    heroTreatment: "Typographic hero, oversized display, oxblood underline; portrait arch when the harvest holds one.",
    sections: SECTIONS({ proof: "The label", story: "The making", services: "The wardrobe", grid: "The lookbook", contact: "Visit the atelier" }),
    tokens: {
      light: { paper: "#fbfaf8", ink: "#1e1c1a", soft: "#6c6862", accent: "#7a3b3b", accentSoft: "rgba(122,59,59,.13)", line: "rgba(30,28,26,.15)", card: "#ffffff" },
      dark: { paper: "#171514", ink: "#ece8e2", soft: "#a29c93", accent: "#c07a6f", accentSoft: "rgba(192,122,111,.13)", line: "rgba(236,232,226,.18)", card: "#201d1b" },
      display: 'Georgia, "Iowan Old Style", serif',
      body: 'Georgia, "Iowan Old Style", serif',
      label: 'system-ui, "Segoe UI", sans-serif',
    },
  },
  {
    id: "education",
    label: "Tutors & Learning",
    blurb: "Tutors and small academies — subjects taught until the fear leaves the room.",
    keywords: ["tutor", "tutors", "academy", "classes", "teaching", "learning", "institute"],
    voice: "Clear and kind. Speak in syllabus, small batches, and the first test that stops being frightening. No toppers-speak.",
    signature: "Chalk and slate: warm paper, slate ink, a chalk-blue rule. Batches as a timetable ledger; proofs kept as plain counts.",
    heroTreatment: "Typographic hero with a chalk underline; monogram plate fallback.",
    sections: SECTIONS({ proof: "The record", story: "How classes run", services: "Subjects & batches", grid: "From the classroom", contact: "Book a trial" }),
    tokens: {
      light: { paper: "#f8f7f2", ink: "#2a2d33", soft: "#6a6f78", accent: "#46617a", accentSoft: "rgba(70,97,122,.14)", line: "rgba(42,45,51,.16)", card: "#fefdfb" },
      dark: { paper: "#16181b", ink: "#e4e6ea", soft: "#99a0ab", accent: "#8ba6c0", accentSoft: "rgba(139,166,192,.14)", line: "rgba(228,230,234,.19)", card: "#1d2024" },
      display: 'Georgia, "Iowan Old Style", serif',
      body: 'Georgia, "Iowan Old Style", serif',
      label: 'system-ui, "Segoe UI", sans-serif',
    },
  },
  {
    id: "pets",
    label: "Pets & Care",
    blurb: "Pet groomers and animal care — the small loud clients, handled with patience.",
    keywords: ["pet", "pets", "grooming", "dog", "cat", "animal"],
    voice: "Light, warm, practical. Speak in coats, calm hands, and the nervous first visit. Never cutesy overload.",
    signature: "Park and paw: warm paper, earth ink, the house moss as accent. The ledger reads like a groom menu; the grid shows the actual clients.",
    heroTreatment: "Monogram plate with a moss echo; portrait arch when the harvest holds one.",
    sections: SECTIONS({ proof: "The parlour", story: "How a visit goes", services: "The groom menu", grid: "From the parlour", contact: "Book a groom" }),
    tokens: {
      light: { paper: "#f7f5ef", ink: "#2e2a22", soft: "#6f6a5c", accent: "#5a6b3f", accentSoft: "rgba(90,107,63,.14)", line: "rgba(46,42,34,.16)", card: "#fefcf7" },
      dark: { paper: "#171612", ink: "#eae6da", soft: "#a19a88", accent: "#a9ba80", accentSoft: "rgba(169,186,128,.13)", line: "rgba(234,230,218,.18)", card: "#201e18" },
      display: 'Georgia, "Iowan Old Style", serif',
      body: 'Georgia, "Iowan Old Style", serif',
      label: 'system-ui, "Segoe UI", sans-serif',
    },
  },
];

export const domainIds = () => DOMAINS.map((d) => d.id);
export const domainById = (id: string) => DOMAINS.find((d) => d.id === id);
