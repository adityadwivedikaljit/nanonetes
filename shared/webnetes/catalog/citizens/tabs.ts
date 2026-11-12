// shared/webnetes/catalog/citizens/tabs.ts — the Tabs citizen (Wix Studio's
// Layout Tools > Tabs). The controls are Wix's:
//  · Manage Tabs: Rename / Delete / Duplicate / Add Tab / Set as default —
//    modelled as two longtext lists (one label per line; panels separated by
//    a line of ---) plus a numeric default index. Tab count is unlimited.
//  · Settings: Crossfade + duration, or Float + direction (below/above) +
//    duration.
//  · Layout: tab distribution Default | Stretch (L/C/R), space between tabs,
//    space between tabs & container, horizontal/vertical padding, overflow
//    Scroll | Wrap, direction, alignment.
//  · Design: tab background (regular/hover/selected), text colour, border,
//    corners, shadow.
//
// The tabs are CSS-only: native radio inputs drive :has() selectors, so the
// meaning survives with no script (the Document-King law). The radios carry a
// deterministic token from the settings envelope as their group name.
import { esc, spine, foot, mdLinks } from "../spine.ts";
import { WebnetesError } from "../../errors.ts";
import type { PropSpec, CitizenDef } from "../types.ts";
import { color, encodeSettings, int, oneOf, readSettings, str, token } from "./settings.ts";

const VARIANTS = ["tabs"] as const;
type Variant = (typeof VARIANTS)[number];

const tabsSpecs: PropSpec[] = [
  { name: "labels", tier: "recommended", type: "longtext", label: "Tab labels", description: "One tab label per line, in order; add, rename or delete by editing the lines." },
  { name: "bodies", tier: "recommended", type: "longtext", label: "Tab panels", description: "The panel for each tab, in order; separate panels with a line containing only ---." },
  { name: "defaultTab", tier: "recommended", type: "number", label: "Default tab", range: [0, 30], step: 1, description: "Which tab opens first — 0 is the first tab, 1 the second, and so on." },
  { name: "transition", tier: "advanced", type: "enum", label: "Transition", options: ["crossfade", "float"], description: "How the next panel arrives — a crossfade, or a float from below/above." },
  { name: "duration", tier: "advanced", type: "range", label: "Transition duration", range: [100, 2000], step: 50, unit: "ms", description: "How long the crossfade or float takes, in milliseconds." },
  { name: "floatDirection", tier: "advanced", type: "enum", label: "Float direction", options: ["below", "above"], whenVariant: "tabs", description: "When the transition is Float — the panel rises from below or settles from above." },
  { name: "distribution", tier: "advanced", type: "enum", label: "Tab distribution", options: ["default", "stretch-left", "stretch-center", "stretch-right"], description: "Natural tab widths, or tabs stretched to fill and aligned left, centre or right." },
  { name: "tabGap", tier: "advanced", type: "number", label: "Space between tabs", range: [0, 60], step: 2, unit: "px", description: "The gap between neighbouring tab labels, in pixels." },
  { name: "containerGap", tier: "advanced", type: "number", label: "Space to panels", range: [0, 60], step: 2, unit: "px", description: "The gap between the tab row and the panel below it, in pixels." },
  { name: "padH", tier: "advanced", type: "number", label: "Horizontal padding", range: [0, 60], step: 2, unit: "px", description: "The padding inside each tab, left and right." },
  { name: "padV", tier: "advanced", type: "number", label: "Vertical padding", range: [0, 60], step: 2, unit: "px", description: "The padding inside each tab, top and bottom." },
  { name: "overflow", tier: "advanced", type: "enum", label: "Overflow tabs", options: ["scroll", "wrap"], description: "Many tabs scroll sideways, or wrap onto a second row." },
  { name: "direction", tier: "advanced", type: "enum", label: "Direction", options: ["horizontal", "vertical"], description: "The tab row runs across the page, or down its side." },
  { name: "align", tier: "advanced", type: "enum", label: "Alignment", options: ["left", "center", "right"], description: "Where the tab row sits when it does not fill the width." },
  { name: "tabBg", tier: "advanced", type: "color", label: "Tab background", description: "The resting fill behind each tab label." },
  { name: "hoverBg", tier: "advanced", type: "color", label: "Hover background", description: "The fill a tab takes while the pointer is over it." },
  { name: "selectedBg", tier: "advanced", type: "color", label: "Selected background", description: "The fill of the open tab — the one whose panel is showing." },
  { name: "textColor", tier: "advanced", type: "color", label: "Text color", description: "The colour of the tab labels in every state." },
  { name: "borderWidth", tier: "advanced", type: "number", label: "Border width", range: [0, 8], step: 1, unit: "px", description: "The weight of each tab's border; 0 removes it." },
  { name: "radius", tier: "advanced", type: "number", label: "Corners", range: [0, 24], step: 1, unit: "px", description: "The corner radius of each tab, in pixels." },
  { name: "shadow", tier: "advanced", type: "enum", label: "Shadow", options: ["off", "on"], description: "A soft shadow under each tab, for lift off the page." },
];

interface TabsSettings {
  labels: string;
  bodies: string;
  defaultTab: number;
  transition: "crossfade" | "float";
  duration: number;
  floatDirection: "below" | "above";
  distribution: "default" | "stretch-left" | "stretch-center" | "stretch-right";
  tabGap: number;
  containerGap: number;
  padH: number;
  padV: number;
  overflow: "scroll" | "wrap";
  direction: "horizontal" | "vertical";
  align: "left" | "center" | "right";
  tabBg: string;
  hoverBg: string;
  selectedBg: string;
  textColor: string;
  borderWidth: number;
  radius: number;
  shadow: "on" | "off";
}

const read = (p: Record<string, unknown>): TabsSettings => ({
  labels: str(p["labels"], "Story\nOffer\nContact"),
  bodies: str(p["bodies"], "The first panel speaks here.\n---\nThe second panel speaks here.\n---\nThe third panel speaks here."),
  defaultTab: int(p["defaultTab"], 0, 0, 30),
  transition: oneOf(p["transition"], ["crossfade", "float"], "crossfade"),
  duration: int(p["duration"], 300, 100, 2000),
  floatDirection: oneOf(p["floatDirection"], ["below", "above"], "below"),
  distribution: oneOf(p["distribution"], ["default", "stretch-left", "stretch-center", "stretch-right"], "default"),
  tabGap: int(p["tabGap"], 6, 0, 60),
  containerGap: int(p["containerGap"], 16, 0, 60),
  padH: int(p["padH"], 14, 0, 60),
  padV: int(p["padV"], 8, 0, 60),
  overflow: oneOf(p["overflow"], ["scroll", "wrap"], "wrap"),
  direction: oneOf(p["direction"], ["horizontal", "vertical"], "horizontal"),
  align: oneOf(p["align"], ["left", "center", "right"], "left"),
  tabBg: color(p["tabBg"], "transparent"),
  hoverBg: color(p["hoverBg"], "rgba(0,0,0,.06)"),
  selectedBg: color(p["selectedBg"], "rgba(0,0,0,.10)"),
  textColor: color(p["textColor"], "inherit"),
  borderWidth: int(p["borderWidth"], 1, 0, 8),
  radius: int(p["radius"], 999, 0, 24),
  shadow: oneOf(p["shadow"], ["on", "off"], "off"),
});

const panelText = (body: string): string =>
  body.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => `<p>${mdLinks(esc(l))}</p>`).join("");

export const tabs: CitizenDef = {
  kind: "tabs",
  name: "Tabs",
  category: "Layout Tools",
  variants: [...VARIANTS],
  propSpecs: tabsSpecs,
  defaults: () => ({
    labels: "Story\nOffer\nContact",
    bodies: "The first panel speaks here.\n---\nThe second panel speaks here.\n---\nThe third panel speaks here.",
    defaultTab: 0,
    transition: "crossfade",
    duration: 300,
    floatDirection: "below",
    distribution: "default",
    tabGap: 6,
    containerGap: 16,
    padH: 14,
    padV: 8,
    overflow: "wrap",
    direction: "horizontal",
    align: "left",
    tabBg: "transparent",
    hoverBg: "rgba(0,0,0,.06)",
    selectedBg: "rgba(0,0,0,.10)",
    textColor: "inherit",
  borderWidth: 1,
  radius: 6,
  shadow: "off",
  }),
  render: (p, v) => {
    const variant = (v ?? "tabs") as Variant;
    if (!VARIANTS.includes(variant)) {
      throw new WebnetesError(`citizen "tabs": unknown variant "${v}" (known: ${VARIANTS.join(", ")})`);
    }
    const s = read(p as Record<string, unknown>);
    const settings = encodeSettings(s);
    const labels = s.labels.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const bodies = s.bodies.split(/\r?\n---\r?\n/);
    const fallback = "Add a tab label per line in the Inspector.";
    const empty = labels.length === 0;
    const group = "nn-tabs-" + token(settings);
    const active = labels.length ? Math.min(s.defaultTab, labels.length - 1) : 0;
    const anim = s.transition === "float" ? `tbs-${s.floatDirection}` : "tbs-fade";
    const justify = s.align === "center" ? "center" : s.align === "right" ? "flex-end" : "flex-start";
    const tabsHtml = labels.map((label, i) =>
      `      <label class="tbs-tab" role="tab"><input type="radio" name="${group}"${i === active ? " checked" : ""}><span>${esc(label)}</span></label>`
    ).join("\n");
    const panelsHtml = labels.map((_, i) =>
      `      <section class="tbs-panel" role="tabpanel">${panelText((bodies[i] ?? "").trim())}</section>`
    ).join("\n");
    const showRules = labels.map((_, i) =>
      `  & .tbs:has(.tbs-tab:nth-of-type(${i + 1}) input:checked) .tbs-panel:nth-of-type(${i + 1}) { display: block; animation: ${anim} var(--tbs-dur) ease both; }`
    ).join("\n");
    const directionCss = s.direction === "vertical"
      ? `  & .tbs-tabs { flex-direction: column; align-items: ${s.align === "right" ? "flex-end" : s.align === "center" ? "center" : "flex-start"}; }`
      : `  & .tbs-tabs { flex-direction: row; justify-content: ${justify}; }`;
    const overflowCss = s.overflow === "scroll"
      ? `  & .tbs-tabs { flex-wrap: nowrap; overflow-x: auto; }`
      : `  & .tbs-tabs { flex-wrap: wrap; }`;
    const stretchCss = s.distribution === "default"
      ? ""
      : `  & .tbs-tabs .tbs-tab { flex: 1 1 0; text-align: ${s.distribution.slice("stretch-".length)}; }`;
    const shadowCss = s.shadow === "on" ? "box-shadow: 0 8px 18px -12px rgba(0,0,0,.4);" : "";
    const vars = `--tbs-gap:${s.tabGap}px;--tbs-cgap:${s.containerGap}px;--tbs-padh:${s.padH}px;--tbs-padv:${s.padV}px;--tbs-bg:${s.tabBg};--tbs-hover:${s.hoverBg};--tbs-sel:${s.selectedBg};--tbs-text:${s.textColor};--tbs-border:${s.borderWidth}px;--tbs-radius:${s.radius}px;--tbs-dur:${s.duration}ms;`;
    return spine("tabs", `@keyframes tbs-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes tbs-below { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
@keyframes tbs-above { from { opacity: 0; transform: translateY(-12px); } to { opacity: 1; transform: none; } }
.nn-tabs {
  & .tbs-tabs { display: flex; gap: var(--tbs-gap); border-bottom: 1px solid var(--line, rgba(0,0,0,.12)); padding-bottom: 2px; }
  & .tbs-tab { display: inline-flex; align-items: center; gap: 6px; padding: var(--tbs-padv) var(--tbs-padh); background: var(--tbs-bg); color: var(--tbs-text); border: var(--tbs-border) solid var(--line, rgba(0,0,0,.15)); border-radius: var(--tbs-radius); cursor: pointer; font-family: var(--label, system-ui, sans-serif); font-size: .76rem; letter-spacing: .08em; text-transform: uppercase; ${shadowCss} }
  & .tbs-tab input { position: absolute; opacity: 0; width: 0; height: 0; pointer-events: none; }
  & .tbs-tab:hover { background: var(--tbs-hover); }
  & .tbs-tab:has(input:checked) { background: var(--tbs-sel); }
  & .tbs-tab:focus-within { outline: 2px solid var(--accent, currentColor); outline-offset: 2px; }
  & .tbs-panels { margin-top: var(--tbs-cgap); }
  & .tbs-panel { display: none; }
  & .tbs-panel p { margin: 0 0 10px; line-height: 1.7; }
  & .tbs-panel p:last-child { margin-bottom: 0; }
  & .tbs-empty { margin: 0; font-size: .92rem; color: var(--soft, rgba(0,0,0,.55)); }
${directionCss}
${overflowCss}
${stretchCss}
${showRules}
  @media (prefers-reduced-motion: reduce) { & .tbs-panel { animation: none !important; } }
}`)
      + `\n  <div class="tbs" data-nn-settings="${settings}" style="${esc(vars)}">
    ${empty ? `<p class="tbs-empty">${fallback}</p>` : `<div class="tbs-tabs" role="tablist" aria-label="Tabs">\n${tabsHtml}\n    </div>\n    <div class="tbs-panels">\n${panelsHtml}\n    </div>`}
  </div>\n${foot("tabs")}`;
  },
  extract: (html) => {
    if (!html.includes('data-component="tabs"')) {
      throw new WebnetesError(`citizen "tabs" extract: the data-component="tabs" anchor is missing — this markup is not this citizen's render`);
    }
    return readSettings(html, "tabs");
  },
};
