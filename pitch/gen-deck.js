// gen-deck.js — the nanonetes pitch deck (the brain, and its instruments).
// Every number on these slides is from the docs of record:
// docs/mindlink-efficacy-brief.md, docs/brain-deploy-prep.md, docs/mindlink-architecture.md,
// and the live correlates.json on nanonetes.com (pairs: 1751).
const pptxgen = require("pptxgenjs");

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5

// ── the brand law: near-black canvas, near-white ink, ONE accent ──
const BG = "0C0C0C";
const INK = "EDEBE6";
const DIM = "9A9A94";
const ACCENT = "D9A45B"; // amber-copper — the single accent
const HAIR = "262626";

const THEME = {
  name: "nanonetes",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: { dk1: INK, lt1: BG, dk2: DIM, lt2: "1A1A1A", accent1: ACCENT, accent2: DIM, accent3: HAIR, accent4: HAIR, accent5: HAIR, accent6: HAIR, hlink: ACCENT, folHlink: DIM },
};
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };

pres.defineSlideMaster({
  title: "DARK",
  background: { color: BG },
  objects: [
    { text: { text: "nanonetes · the brain, and its instruments", options: { x: 0.6, y: 7.08, w: 6, h: 0.3, fontSize: 9, fontFace: "Calibri", color: DIM, charSpacing: 2, margin: 0, isTextBox: true } } },
  ],
  slideNumber: { x: 12.5, y: 7.08, w: 0.4, h: 0.3, fontSize: 9, color: DIM, fontFace: "Calibri" },
});

// the S/A/I triad motif — three small dots, top-right of every content slide
function triad(slide) {
  slide.addShape("ellipse", { x: 12.30, y: 0.62, w: 0.11, h: 0.11, fill: { color: ACCENT } });
  slide.addShape("ellipse", { x: 12.50, y: 0.62, w: 0.11, h: 0.11, fill: { color: DIM } });
  slide.addShape("ellipse", { x: 12.70, y: 0.62, w: 0.11, h: 0.11, fill: { color: HAIR } });
}

const title = (slide, t) => slide.addText(t, { placeholder: "title" });
const T = (slide, text, o = {}) => slide.addText(text, { fontFace: "Calibri", color: INK, margin: 0, isTextBox: true, ...o });

// ── S1 · cover ──
{
  const s = pres.addSlide({ masterName: "DARK" });
  triad(s);
  T(s, "nanonetes", { x: 0.9, y: 2.15, w: 11.5, h: 1.15, fontSize: 60, fontFace: "Cambria", charSpacing: 6 });
  T(s, "the brain, and its instruments", { x: 0.95, y: 3.30, w: 11, h: 0.5, fontSize: 22, italic: true, color: DIM, fontFace: "Cambria" });
  T(s, [
    { text: "1,751", options: { color: ACCENT, bold: true } },
    { text: " graded region × instrument pairs · ", options: { color: DIM } },
    { text: "112", options: { color: ACCENT, bold: true } },
    { text: " brain regions · ", options: { color: DIM } },
    { text: "55", options: { color: ACCENT, bold: true } },
    { text: " instruments — live in production", options: { color: DIM } },
  ], { x: 0.95, y: 5.55, w: 11, h: 0.4, fontSize: 15 });
  T(s, "nanonetes.com/brain", { x: 0.95, y: 6.05, w: 8, h: 0.35, fontSize: 13, color: DIM, charSpacing: 2 });
  s.addNotes("Open with the one line: nanonetes wires every brain region to the instruments that probe it — graded, cited, live today.");
}

// ── S2 · the problem ──
{
  const s = pres.addSlide({ masterName: "DARK" });
  triad(s);
  title(s, "Two maps of the mind that never joined");
  T(s, "Psychology built the instruments", { x: 0.9, y: 1.7, w: 5.6, h: 0.4, fontSize: 18, bold: true, fontFace: "Cambria" });
  T(s, "A century of validated tasks — Stroop, n-back, Raven's matrices, the Iowa Gambling Task, the Wisconsin Card Sort — measuring everything from attention to decision-making.", { x: 0.9, y: 2.2, w: 5.6, h: 1.6, fontSize: 15, color: DIM, lineSpacing: 22 });
  T(s, "Neuroscience built the anatomy", { x: 6.9, y: 1.7, w: 5.6, h: 0.4, fontSize: 18, bold: true, fontFace: "Cambria" });
  T(s, "112 named regions, their connections, their systems — documented across a century of literature, locked in papers, atlases and PDFs.", { x: 6.9, y: 2.2, w: 5.6, h: 1.6, fontSize: 15, color: DIM, lineSpacing: 22 });
  T(s, "Between them: search tabs, spreadsheets, and hours. No machine-readable answer to the one question that matters —", { x: 0.9, y: 4.35, w: 11.6, h: 0.9, fontSize: 16, color: DIM, lineSpacing: 23 });
  T(s, "which instrument touches which region — and how hard?", { x: 0.9, y: 5.3, w: 11.6, h: 0.6, fontSize: 24, italic: true, fontFace: "Cambria", color: INK });
  s.addNotes("The gap is the product. Both sides exist; nobody joined them.");
}

// ── S3 · the product ──
{
  const s = pres.addSlide({ masterName: "DARK" });
  triad(s);
  title(s, "One atlas wires them together");
  T(s, "Every brain region in the atlas carries the instruments that relate to it — in three named relations, each pair graded for strength and bound to its citation.", { x: 0.9, y: 1.55, w: 11.5, h: 0.75, fontSize: 15, color: DIM, lineSpacing: 22 });
  const rows = [
    ["STIMULATE", "tasks known to engage the region — the finger-tap of the motor strip, the emotional Stroop of the amygdala"],
    ["ASSESS", "fMRI and behavioral probes that measure it — what a scanner or a battery should show"],
    ["INHIBIT", "what suppresses it — task-induced deactivation of the default mode network"],
  ];
  rows.forEach(([k, d], i) => {
    const y = 2.6 + i * 1.35;
    s.addShape("ellipse", { x: 0.95, y: y + 0.16, w: 0.16, h: 0.16, fill: { color: i === 0 ? ACCENT : DIM } });
    T(s, k, { x: 1.35, y, w: 2.2, h: 0.45, fontSize: 19, bold: true, fontFace: "Cambria", charSpacing: 3 });
    T(s, d, { x: 1.35, y: y + 0.44, w: 10.8, h: 0.7, fontSize: 14.5, color: DIM, lineSpacing: 20 });
  });
  s.addNotes("Three relations per pair. Every pair is graded — Primary where the literature names the region directly.");
}

// ── S4 · live today (stats + the 112-dot grid) ──
{
  const s = pres.addSlide({ masterName: "DARK" });
  triad(s);
  title(s, "Live today, at nanonetes.com/brain");
  const stats = [["112", "brain regions addressed"], ["55", "instruments"], ["1,751", "graded pairs"], ["27", "regions at the full bar"]];
  stats.forEach(([n, l], i) => {
    const x = 0.9 + i * 3.0;
    T(s, n, { x, y: 1.8, w: 2.8, h: 1.05, fontSize: 54, bold: true, fontFace: "Cambria", color: INK });
    T(s, l, { x, y: 2.9, w: 2.8, h: 0.4, fontSize: 13, color: DIM });
  });
  // the coverage grid: 112 dots, 27 at the full 5x3 bar
  s.addShape("line", { x: 0.9, y: 3.9, w: 11.9, h: 0, line: { color: HAIR, width: 0.75 } });
  const cols = 28, size = 0.22, gap = 0.405, x0 = 0.92, y0 = 4.25;
  for (let i = 0; i < 112; i++) {
    const cx = x0 + (i % cols) * gap, cy = y0 + Math.floor(i / cols) * 0.42;
    s.addShape("ellipse", { x: cx, y: cy, w: size, h: size, fill: { color: i < 27 ? ACCENT : "2E2E2A" } });
  }
  T(s, [
    { text: "each dot is a region · ", options: { color: DIM } },
    { text: "amber", options: { color: ACCENT, bold: true } },
    { text: " = the full 5×3 bar met — ≥5 stimulators, ≥5 assessors, ≥5 inhibitors · every pair carries a grade and a citation", options: { color: DIM } },
  ], { x: 0.9, y: 5.75, w: 12, h: 0.75, fontSize: 13, lineSpacing: 19 });
  s.addNotes("All numbers are live in production — the data of record serves at nanonetes.com. The amber grid is the honesty visual: progress you can count.");
}

// ── S5 · the instruments ──
{
  const s = pres.addSlide({ masterName: "DARK" });
  triad(s);
  title(s, "Fifty-five instruments, seven families");
  const fams = [
    ["Executive", "Stroop · n-back · Flanker · Raven's matrices · Wisconsin Card Sort · stop-signal · task switching"],
    ["Language", "verb generation · picture naming · lexical decision · phonemic fluency · sentence comprehension"],
    ["Affective", "emotional Stroop · facial emotion · Iowa Gambling Task · reward–punishment · social exclusion (Cyberball)"],
    ["Visual", "contrast detection · motion discrimination · mental rotation · face identity · visual search"],
    ["Auditory", "pitch discrimination · melody-deviant MMN · sound localization · forward masking"],
    ["Motor", "reaction time · finger-sequence learning · motor imagery · grip-force tracking · bimanual coordination"],
    ["Somatosensory", "tactile detection · two-point discrimination · proprioceptive matching · tactile adaptation"],
    ["+ Pain", "pain induction — the bridge between affective and somatosensory"],
  ];
  fams.forEach(([f, d], i) => {
    const x = i % 2 === 0 ? 0.9 : 6.85, y = 1.75 + Math.floor(i / 2) * 1.28;
    T(s, f, { x, y, w: 5.5, h: 0.38, fontSize: 16, bold: true, fontFace: "Cambria", color: INK });
    T(s, d, { x, y: y + 0.37, w: 5.5, h: 0.75, fontSize: 12.5, color: DIM, lineSpacing: 16 });
  });
  s.addNotes("Real, validated, citable tasks — the everyday toolkit of cognitive neuroscience, organized by family.");
}

// ── S6 · the honesty system ──
{
  const s = pres.addSlide({ masterName: "DARK" });
  triad(s);
  title(s, "Graded, cited — or named empty");
  T(s, "The bar is computed per region: at least five stimulators, five assessors, five inhibitors. No cell is inflated to pass. Where the literature is silent, the gap is named — never faked.", { x: 0.9, y: 1.55, w: 11.5, h: 0.85, fontSize: 15, color: DIM, lineSpacing: 22 });
  // two region cards
  const card = (x, name, rows, verdict, vColor) => {
    s.addShape("rect", { x, y: 2.75, w: 5.6, h: 3.35, fill: { color: "141414" }, line: { color: HAIR, width: 0.75 } });
    T(s, name, { x: x + 0.35, y: 3.0, w: 5, h: 0.4, fontSize: 17, bold: true, fontFace: "Cambria" });
    rows.forEach(([k, v], i) => {
      T(s, k, { x: x + 0.35, y: 3.55 + i * 0.5, w: 3.4, h: 0.4, fontSize: 14, color: DIM });
      T(s, v, { x: x + 3.9, y: 3.55 + i * 0.5, w: 1.5, h: 0.4, fontSize: 14, bold: true, color: INK, align: "right" });
    });
    T(s, verdict, { x: x + 0.35, y: 5.6, w: 5, h: 0.35, fontSize: 13, bold: true, color: vColor });
  };
  card(0.9, "Angular gyrus", [["Stimulators", "22"], ["Assessors", "22"], ["Inhibitors", "13"]], "FULL BAR MET — arithmetic, Stroop, Raven's, verb generation…", ACCENT);
  card(6.85, "Precuneus", [["Stimulators", "0"], ["Assessors", "0"], ["Inhibitors", "13"]], "NAMED EMPTY — the literature does not reach here yet", DIM);
  T(s, "\u201CA fabricated matrix would poison the product the first neuroscientist who touches it.\u201D", { x: 0.9, y: 6.35, w: 11.6, h: 0.45, fontSize: 14, italic: true, fontFace: "Cambria", color: ACCENT });
  s.addNotes("The honesty IS the product for a scientific audience. Empty cells are a feature: they tell a researcher exactly where a study could be first.");
}

// ── S7 · the data of record ──
{
  const s = pres.addSlide({ masterName: "DARK" });
  triad(s);
  title(s, "The scholarly record, as code");
  const pts = [
    ["One entity, one name", "standard neuroanatomical nomenclature (Mai 4th ed., Terminologia) — Brodmann areas survive as attributes, never as identity; duplicate names merge into the standard class"],
    ["Regeneration is persistence", "the generated files are the store of record — the machine-readable JSON serves byte-identical from the edge, reproducible end to end"],
    ["Architecture mirrors the brain", "lobes, regions, systems, networks — the codebase is organized the way the organ is (domain-driven, read-only knowledge base)"],
    ["Every claim traceable", "each of the 1,751 pairs carries its grade and its citation; the SOURCES pool is frozen and versioned"],
  ];
  pts.forEach(([k, d], i) => {
    const y = 1.7 + i * 1.28;
    s.addShape("ellipse", { x: 0.95, y: y + 0.09, w: 0.13, h: 0.13, fill: { color: ACCENT } });
    T(s, k, { x: 1.35, y, w: 3.4, h: 0.85, fontSize: 16, bold: true, fontFace: "Cambria", color: INK });
    T(s, d, { x: 4.9, y, w: 7.8, h: 1.1, fontSize: 14, color: DIM, lineSpacing: 19 });
  });
  s.addNotes("This is why the atlas can grow: new literature folds in through quarterly merges without breaking a byte.");
}

// ── S8 · how it's used ──
{
  const s = pres.addSlide({ masterName: "DARK" });
  triad(s);
  title(s, "Built for the questions researchers actually ask");
  const uses = [
    ["Design an experiment", "target a region — read off the tasks that engage it, the probes that measure it, and what suppresses it"],
    ["Plan neuromodulation", "stimulation and inhibition candidates per cortical target — the rTMS/tDCS family is the next extraction pass"],
    ["Assemble a battery", "30 of 55 instruments are already crosswalked to hosted test modules — pick instruments by the region you need to see"],
    ["Teach the brain", "the atlas as a living lab manual — every claim a student clicks resolves to its citation"],
  ];
  uses.forEach(([k, d], i) => {
    const x = i % 2 === 0 ? 0.9 : 6.85, y = 1.8 + Math.floor(i / 2) * 2.35;
    T(s, `0${i + 1}`, { x, y, w: 0.9, h: 0.5, fontSize: 22, bold: true, fontFace: "Cambria", color: ACCENT });
    T(s, k, { x: x + 0.85, y: y + 0.05, w: 4.7, h: 0.45, fontSize: 17, bold: true, fontFace: "Cambria" });
    T(s, d, { x: x + 0.85, y: y + 0.5, w: 4.7, h: 1.5, fontSize: 13.5, color: DIM, lineSpacing: 19 });
  });
  s.addNotes("Use cases are drawn from how the matrix was built — the crosswalk count is live (30 of 55).");
}

// ── S9 · who it serves ──
{
  const s = pres.addSlide({ masterName: "DARK" });
  triad(s);
  title(s, "Who this serves");
  const who = [
    ["Neuroscience labs", "experiment planning and literature review, compressed from weeks of reading to minutes of query"],
    ["Neurotech & BCI teams", "targeting evidence for stimulation and recording decisions, with the citations to defend them"],
    ["Mental-health product teams", "instrument selection grounded in anatomy — what a digital battery actually exercises"],
    ["Educators & publishers", "a citable, interactive atlas — the anatomy textbook that answers back"],
  ];
  who.forEach(([k, d], i) => {
    const x = i % 2 === 0 ? 0.9 : 6.85, y = 1.75 + Math.floor(i / 2) * 1.95;
    s.addShape("rect", { x, y, w: 5.6, h: 1.7, fill: { color: "141414" }, line: { color: HAIR, width: 0.75 } });
    T(s, k, { x: x + 0.3, y: y + 0.18, w: 5, h: 0.4, fontSize: 16, bold: true, fontFace: "Cambria" });
    T(s, d, { x: x + 0.3, y: y + 0.6, w: 5.05, h: 1, fontSize: 12.5, color: DIM, lineSpacing: 17 });
  });
  T(s, "Positioning on record: first conversations, not yet paying customers — the atlas earns that by being right, not by claiming.", { x: 0.9, y: 6.0, w: 11.6, h: 0.5, fontSize: 12.5, italic: true, color: DIM });
  s.addNotes("No invented traction. The deck says what is true: the product is live, the market is positioned.");
}

// ── S10 · the moat ──
{
  const s = pres.addSlide({ masterName: "DARK" });
  triad(s);
  title(s, "Why this defends");
  const moat = [
    ["The taxonomy", "years of nomenclature discipline — one entity, one name, aliases resolved, BA codes as attributes. Rebuilding it means redoing the years"],
    ["The grading", "citation-bound grades and honestly empty cells — a corpus a scientist can trust is the scarce asset, not the software"],
    ["The engine", "quarterly literature merges fold new papers into the same store — the atlas compounds while spreadsheets rot"],
    ["The cost base", "₹0 edge infrastructure — the whole atlas serves free at the fastest anycast network, fast in Lucknow and Delhi alike"],
  ];
  moat.forEach(([k, d], i) => {
    const y = 1.7 + i * 1.28;
    s.addShape("ellipse", { x: 0.95, y: y + 0.09, w: 0.13, h: 0.13, fill: { color: i === 0 ? ACCENT : DIM } });
    T(s, k, { x: 1.35, y, w: 2.9, h: 0.85, fontSize: 16, bold: true, fontFace: "Cambria" });
    T(s, d, { x: 4.4, y, w: 8.3, h: 1.1, fontSize: 14, color: DIM, lineSpacing: 19 });
  });
  s.addNotes("The moat is the corpus plus the discipline — software is the easy part to copy.");
}

// ── S11 · the road ──
{
  const s = pres.addSlide({ masterName: "DARK" });
  triad(s);
  title(s, "The road ahead");
  const road = [
    ["Every region to the full bar", "27 of 112 today — the honest path is per-region literature passes and the instrument families that complete each system"],
    ["The neuromodulation family", "rTMS · cTBS · tDCS as a citable stimulator/inhibitor layer per cortical target"],
    ["The full crosswalk", "the remaining 25 instruments mapped to hosted battery modules — the atlas becomes executable"],
    ["The quarterly merge", "the round cadence that took the matrix from 911 to 1,751 pairs — and keeps going"],
  ];
  road.forEach(([k, d], i) => {
    const y = 1.75 + i * 1.28;
    T(s, `${i + 1}`, { x: 0.92, y, w: 0.5, h: 0.5, fontSize: 20, bold: true, fontFace: "Cambria", color: ACCENT });
    T(s, k, { x: 1.55, y: y + 0.02, w: 3.6, h: 0.9, fontSize: 16, bold: true, fontFace: "Cambria", color: INK });
    T(s, d, { x: 5.3, y: y + 0.02, w: 7.4, h: 1.1, fontSize: 14, color: DIM, lineSpacing: 19 });
  });
  s.addNotes("Each road item is already scoped in the docs of record — this is execution, not wishing.");
}

// ── S12 · close ──
{
  const s = pres.addSlide({ masterName: "DARK" });
  triad(s);
  T(s, "The brain, and its instruments.", { x: 0.9, y: 2.5, w: 11.5, h: 0.9, fontSize: 40, fontFace: "Cambria", color: INK });
  T(s, "Live today · graded, cited, honest · nanonetes.com/brain", { x: 0.92, y: 3.55, w: 11, h: 0.45, fontSize: 17, color: DIM });
  T(s, "aditya@nanonetes.com", { x: 0.92, y: 4.55, w: 8, h: 0.45, fontSize: 18, bold: true, color: ACCENT, fontFace: "Cambria", charSpacing: 1 });
  s.addNotes("Close on the live product and the owner address — which runs on nanonetes' own mail system.");
}

pres.writeFile({ fileName: "nanonetes-pitch.pptx" }).then(() => console.log("deck written"));
