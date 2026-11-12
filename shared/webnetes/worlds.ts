// shared/webnetes/worlds.ts — THE WORLDS REGISTRY (O of SOLID): the nine
// domain palettes and their labels, single-sourced. The layout engine
// (page-model) reads the palettes; the studio (handlers) reads the labels;
// a tenth world is added HERE and only here, and the worlds single-source
// test (webnetes-studio.test.ts) holds both consumers to this registry.

export interface WorldPalette {
  paper: string;
  ink: string;
  soft: string;
  accent: string;
  "accent-soft": string;
  line: string;
  card: string;
}

export interface WorldDef {
  /** The human label ("Beauty & Bridal"). */
  label: string;
  light: WorldPalette;
  dark: WorldPalette;
}

export const WORLDS: Readonly<Record<string, WorldDef>> = {
  beauty: { label: "Beauty & Bridal", light: { paper: "#faf6f1", ink: "#2b2420", soft: "#6f6259", accent: "#9c5a4c", "accent-soft": "rgba(156,90,76,.14)", line: "rgba(43,36,32,.16)", card: "#fffdf9" }, dark: { paper: "#191412", ink: "#ede4da", soft: "#a89a8e", accent: "#d29486", "accent-soft": "rgba(210,148,134,.13)", line: "rgba(237,228,218,.18)", card: "#221b18" } },
  interiors: { label: "Interiors & Spaces", light: { paper: "#f4f1ea", ink: "#3b3126", soft: "#857b6e", accent: "#a98d5f", "accent-soft": "rgba(169,141,95,.15)", line: "rgba(59,49,38,.18)", card: "#fffdf6" }, dark: { paper: "#1c1915", ink: "#e4dcc8", soft: "#a39a8a", accent: "#c9ae7c", "accent-soft": "rgba(201,174,124,.14)", line: "rgba(228,220,200,.2)", card: "#262119" } },
  wellness: { label: "Nutrition & Mind", light: { paper: "#f5f7f2", ink: "#26332b", soft: "#66756c", accent: "#4f7a5e", "accent-soft": "rgba(79,122,94,.14)", line: "rgba(38,51,43,.17)", card: "#fdfefb" }, dark: { paper: "#151b17", ink: "#e2e8df", soft: "#93a298", accent: "#8fb99e", "accent-soft": "rgba(143,185,158,.13)", line: "rgba(226,232,223,.19)", card: "#1c2420" } },
  coaching: { label: "Coaching & Movement", light: { paper: "#faf7f0", ink: "#23211c", soft: "#6e6a60", accent: "#a07d22", "accent-soft": "rgba(160,125,34,.15)", line: "rgba(35,33,28,.16)", card: "#fffdf7" }, dark: { paper: "#181613", ink: "#ece7da", soft: "#a29b8c", accent: "#d3ac4e", "accent-soft": "rgba(211,172,78,.14)", line: "rgba(236,231,218,.19)", card: "#201d18" } },
  bakes: { label: "Bakes & Cakes", light: { paper: "#fbf6ec", ink: "#35281e", soft: "#77664f", accent: "#b4763b", "accent-soft": "rgba(180,118,59,.15)", line: "rgba(53,40,30,.17)", card: "#fffdf6" }, dark: { paper: "#1a1410", ink: "#f0e6d6", soft: "#a8977f", accent: "#d19a5e", "accent-soft": "rgba(209,154,94,.14)", line: "rgba(240,230,214,.19)", card: "#241b14" } },
  estates: { label: "Real Estate", light: { paper: "#f7f6f3", ink: "#262b31", soft: "#68707a", accent: "#8c7a54", "accent-soft": "rgba(140,122,84,.15)", line: "rgba(38,43,49,.16)", card: "#fefdfb" }, dark: { paper: "#16191c", ink: "#e5e7e4", soft: "#98a1a8", accent: "#c0aa78", "accent-soft": "rgba(192,170,120,.14)", line: "rgba(229,231,228,.19)", card: "#1d2125" } },
  atelier: { label: "Fashion & Atelier", light: { paper: "#fbfaf8", ink: "#1e1c1a", soft: "#6c6862", accent: "#7a3b3b", "accent-soft": "rgba(122,59,59,.13)", line: "rgba(30,28,26,.15)", card: "#ffffff" }, dark: { paper: "#171514", ink: "#ece8e2", soft: "#a29c93", accent: "#c07a6f", "accent-soft": "rgba(192,122,111,.13)", line: "rgba(236,232,226,.18)", card: "#201d1b" } },
  education: { label: "Tutors & Learning", light: { paper: "#f8f7f2", ink: "#2a2d33", soft: "#6a6f78", accent: "#46617a", "accent-soft": "rgba(70,97,122,.14)", line: "rgba(42,45,51,.16)", card: "#fefdfb" }, dark: { paper: "#16181b", ink: "#e4e6ea", soft: "#99a0ab", accent: "#8ba6c0", "accent-soft": "rgba(139,166,192,.14)", line: "rgba(228,230,234,.19)", card: "#1d2024" } },
  pets: { label: "Pets & Care", light: { paper: "#f7f5ef", ink: "#2e2a22", soft: "#6f6a5c", accent: "#5a6b3f", "accent-soft": "rgba(90,107,63,.14)", line: "rgba(46,42,34,.16)", card: "#fefcf7" }, dark: { paper: "#171612", ink: "#eae6da", soft: "#a19a88", accent: "#a9ba80", "accent-soft": "rgba(169,186,128,.13)", line: "rgba(234,230,218,.18)", card: "#201e18" } },
  therapy: { label: "Psychologists", light: { paper: "#f6f7f5", ink: "#242a2b", soft: "#5f6b6b", accent: "#3f6b63", "accent-soft": "rgba(63,107,99,.14)", line: "rgba(36,42,43,.16)", card: "#fdfefd" }, dark: { paper: "#151a1a", ink: "#e3e9e8", soft: "#93a3a1", accent: "#7fb0a6", "accent-soft": "rgba(127,176,166,.13)", line: "rgba(227,233,232,.19)", card: "#1b2222" } },
};
