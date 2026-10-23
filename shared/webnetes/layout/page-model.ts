/**
 * THE LAYOUT ENGINE — pages as typed models, composition as pure function.
 *
 * A page = named slots (header, optional sidebars, main, footer), each holding
 * ordered section instances (citizen + variant + props). composePage turns a
 * model into a document; extractPage reads a document back into a model; and
 * the page-level byte law — composePage(extractPage(html)) === html — is the
 * notary at the top of the whole stack. Section boundaries are carried by
 * build markers (the fleet's existing convention), so no citizen's bytes are
 * ever modified by composition.
 */
import type { CitizenProps } from "../catalog/types.ts";
import { citizen } from "../catalog/registry.ts";

export const SLOT_IDS = ["header", "sidebar-left", "main", "sidebar-right", "footer"] as const;
export type SlotId = (typeof SLOT_IDS)[number];

export type PageLayout = "single" | "with-left-sidebar" | "with-right-sidebar" | "both-sidebars";

export interface SectionInstance {
  kind: string;
  variant?: string | undefined;
  props: CitizenProps;
}

export interface PageModel {
  title: string;
  theme?: string | undefined;
  layout: PageLayout;
  slots: Partial<Record<SlotId, SectionInstance[]>>;
}

/** the five named page tiers — page-level macro only; citizens use containers */
export const MEDIA_TIERS = { xs: 480, sm: 768, md: 1024, lg: 1280, xl: 1536 } as const;

/** the nine world palettes, light and dark (verified: aside-catalog registry) */
const THEMES: Record<string, { light: Record<string, string>; dark: Record<string, string> }> = {
  beauty: { light: { paper: "#faf6f1", ink: "#2b2420", soft: "#6f6259", accent: "#9c5a4c", "accent-soft": "rgba(156,90,76,.14)", line: "rgba(43,36,32,.16)", card: "#fffdf9" }, dark: { paper: "#191412", ink: "#ede4da", soft: "#a89a8e", accent: "#d29486", "accent-soft": "rgba(210,148,134,.13)", line: "rgba(237,228,218,.18)", card: "#221b18" } },
  interiors: { light: { paper: "#f4f1ea", ink: "#3b3126", soft: "#857b6e", accent: "#a98d5f", "accent-soft": "rgba(169,141,95,.15)", line: "rgba(59,49,38,.18)", card: "#fffdf6" }, dark: { paper: "#1c1915", ink: "#e4dcc8", soft: "#a39a8a", accent: "#c9ae7c", "accent-soft": "rgba(201,174,124,.14)", line: "rgba(228,220,200,.2)", card: "#262119" } },
  wellness: { light: { paper: "#f5f7f2", ink: "#26332b", soft: "#66756c", accent: "#4f7a5e", "accent-soft": "rgba(79,122,94,.14)", line: "rgba(38,51,43,.17)", card: "#fdfefb" }, dark: { paper: "#151b17", ink: "#e2e8df", soft: "#93a298", accent: "#8fb99e", "accent-soft": "rgba(143,185,158,.13)", line: "rgba(226,232,223,.19)", card: "#1c2420" } },
  coaching: { light: { paper: "#faf7f0", ink: "#23211c", soft: "#6e6a60", accent: "#a07d22", "accent-soft": "rgba(160,125,34,.15)", line: "rgba(35,33,28,.16)", card: "#fffdf7" }, dark: { paper: "#181613", ink: "#ece7da", soft: "#a29b8c", accent: "#d3ac4e", "accent-soft": "rgba(211,172,78,.14)", line: "rgba(236,231,218,.19)", card: "#201d18" } },
  bakes: { light: { paper: "#fbf6ec", ink: "#35281e", soft: "#77664f", accent: "#b4763b", "accent-soft": "rgba(180,118,59,.15)", line: "rgba(53,40,30,.17)", card: "#fffdf6" }, dark: { paper: "#1a1410", ink: "#f0e6d6", soft: "#a8977f", accent: "#d19a5e", "accent-soft": "rgba(209,154,94,.14)", line: "rgba(240,230,214,.19)", card: "#241b14" } },
  estates: { light: { paper: "#f7f6f3", ink: "#262b31", soft: "#68707a", accent: "#8c7a54", "accent-soft": "rgba(140,122,84,.15)", line: "rgba(38,43,49,.16)", card: "#fefdfb" }, dark: { paper: "#16191c", ink: "#e5e7e4", soft: "#98a1a8", accent: "#c0aa78", "accent-soft": "rgba(192,170,120,.14)", line: "rgba(229,231,228,.19)", card: "#1d2125" } },
  atelier: { light: { paper: "#fbfaf8", ink: "#1e1c1a", soft: "#6c6862", accent: "#7a3b3b", "accent-soft": "rgba(122,59,59,.13)", line: "rgba(30,28,26,.15)", card: "#ffffff" }, dark: { paper: "#171514", ink: "#ece8e2", soft: "#a29c93", accent: "#c07a6f", "accent-soft": "rgba(192,122,111,.13)", line: "rgba(236,232,226,.18)", card: "#201d1b" } },
  education: { light: { paper: "#f8f7f2", ink: "#2a2d33", soft: "#6a6f78", accent: "#46617a", "accent-soft": "rgba(70,97,122,.14)", line: "rgba(42,45,51,.16)", card: "#fefdfb" }, dark: { paper: "#16181b", ink: "#e4e6ea", soft: "#99a0ab", accent: "#8ba6c0", "accent-soft": "rgba(139,166,192,.14)", line: "rgba(228,230,234,.19)", card: "#1d2024" } },
  pets: { light: { paper: "#f7f5ef", ink: "#2e2a22", soft: "#6f6a5c", accent: "#5a6b3f", "accent-soft": "rgba(90,107,63,.14)", line: "rgba(46,42,34,.16)", card: "#fefcf7" }, dark: { paper: "#171612", ink: "#eae6da", soft: "#a19a88", accent: "#a9ba80", "accent-soft": "rgba(169,186,128,.13)", line: "rgba(234,230,218,.18)", card: "#201e18" } },
};

const esc = (s: string) => s.split("&").join("&"+"amp;").split("<").join("&"+"lt;").split(">").join("&"+"gt;").split('"').join("&"+"quot;");

const GRID: Record<PageLayout, string> = {
  single: "minmax(0, 1fr)",
  "with-left-sidebar": "minmax(0, 280px) minmax(0, 1fr)",
  "with-right-sidebar": "minmax(0, 1fr) minmax(0, 280px)",
  "both-sidebars": "minmax(0, 240px) minmax(0, 1fr) minmax(0, 240px)",
};

const SLOT_ORDER: SlotId[] = ["header", "sidebar-left", "main", "sidebar-right", "footer"];

function slotTag(id: SlotId): string {
  if (id === "header") return "header";
  if (id === "main") return "main";
  if (id === "sidebar-left" || id === "sidebar-right") return "aside";
  return "div";
}

function renderSections(sections: SectionInstance[] | undefined): string {
  return (sections ?? [])
    .map((s) => {
      const c = citizen(s.kind);
      const variant = s.variant ?? c.variants[0] ?? "";
      const inner = c.render(s.props, variant);
      return `<!--nn-section:${s.kind}:${variant}-->\n${inner}\n<!--/nn-section-->`;
    })
    .join("\n");
}

export function composePage(model: PageModel): string {
  const themeName = model.theme ?? "beauty";
  const t = THEMES[themeName] ?? THEMES.beauty!;
  const vars = (set: Record<string, string>) =>
    Object.entries(set).map(([k, v]) => `--${k}:${v}`).join(";");
  const tierRules = (Object.entries(MEDIA_TIERS) as Array<[string, number]>)
    .map(([name, px], i) => `@media (max-width:${px}px){.nn-page{--nn-pad:${18 - i * 2}px}}`)
    .join("\n");
  const layout = GRID[model.layout] ?? GRID.single;

  const slotHtml = (id: SlotId) => {
    const inner = renderSections(model.slots[id]);
    if (!inner) return "";
    // slot boundaries are markers, not tags: citizens may contain their own
    // closing tags (a navbar renders </header>), so tags can never be the frame
    return `<!--nn-slot:${id}-->\n<${slotTag(id)} class="nn-slot" data-slot="${id}">\n${inner}\n</${slotTag(id)}>\n<!--/nn-slot:${id}-->`;
  };

  const has = (id: SlotId) => (model.slots[id]?.length ?? 0) > 0;
  const header = slotHtml("header");
  const shellBits: string[] = [];
  if (has("sidebar-left")) shellBits.push(slotHtml("sidebar-left"));
  shellBits.push(slotHtml("main"));
  if (has("sidebar-right")) shellBits.push(slotHtml("sidebar-right"));
  const shell = model.layout === "single"
    ? shellBits.join("\n")
    : `<div class="nn-shell">\n${shellBits.join("\n")}\n</div>`;
  const footer = slotHtml("footer");

  return `<!DOCTYPE html>
<html lang="en" data-theme-domain="${esc(themeName)}" data-layout="${model.layout}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(model.title)}</title>
<meta name="theme-color" content="${t.light.paper}">
<style>
@layer nn-page {
  :root {
    color-scheme: light;
    ${vars(t.light)}
    --body: Georgia, "Iowan Old Style", serif;
    --display: Georgia, "Iowan Old Style", serif;
    --label: system-ui, "Segoe UI", sans-serif;
  }
  [data-theme="dark"] {
    color-scheme: dark;
    ${vars(t.dark)}
  }
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme="light"]) { color-scheme: dark; ${vars(t.dark)} }
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: var(--paper);
    color: var(--ink);
    font: 17.5px/1.72 var(--body);
    -webkit-font-smoothing: antialiased;
  }
  .nn-page { --nn-pad: 20px; max-width: 1160px; margin: 0 auto; padding: 0 var(--nn-pad); }
  .nn-shell { display: grid; grid-template-columns: ${layout}; gap: 28px; align-items: start; }
  .nn-slot { min-width: 0; }
  @media (max-width: ${MEDIA_TIERS.sm}px) {
    .nn-shell { grid-template-columns: minmax(0, 1fr); }
  }
  /* the host chrome: the FULL premium dressing the family grammar assumes */
  @layer nn-chrome {
    body { font-family: var(--body, Georgia, serif); font-size: 17.5px; line-height: 1.72; -webkit-font-smoothing: antialiased; }
    header.site {
      display: flex; align-items: baseline; gap: 14px; width: 100%;
      padding: 18px 0 14px; border-bottom: 1px solid var(--line);
    }
    header.site .brand { text-decoration: none; font-family: var(--display, Georgia, serif); font-size: 1.05rem; }
    header.site .brand strong { font-weight: 650; color: var(--ink); }
    header.site .small.mono {
      font-family: var(--label, system-ui, sans-serif); font-size: 11px;
      color: var(--soft); letter-spacing: .1em;
    }
    header.site .site-nav { margin-inline-start: auto; display: flex; gap: 4px; }
    header.site .site-nav a {
      text-decoration: none; font-family: var(--label, system-ui, sans-serif);
      font-size: .72rem; letter-spacing: .09em; text-transform: uppercase;
      color: var(--soft); padding: 6px 9px; transition: color .2s;
    }
    header.site .site-nav a:hover { color: var(--accent); }
    section.hero {
      display: grid; grid-template-columns: 1.06fr .94fr; gap: clamp(32px, 5.5vw, 64px);
      align-items: center; padding: clamp(56px, 10vh, 104px) 0 clamp(44px, 7vh, 72px);
      background:
        radial-gradient(ellipse 80% 60% at 85% 10%, var(--accent-soft, rgba(0,0,0,.05)) 0%, transparent 60%),
        radial-gradient(ellipse 60% 50% at 10% 90%, var(--accent-soft, rgba(0,0,0,.04)) 0%, transparent 55%);
    }
    section.hero > :first-child { grid-column: 1; }
    section.hero .kicker {
      font-family: var(--label, system-ui, sans-serif); font-size: .72rem;
      letter-spacing: .28em; text-transform: uppercase; color: var(--accent);
      margin: 0 0 16px;
    }
    section.hero h1 {
      font-family: var(--display, Georgia, serif); font-weight: 400;
      font-size: clamp(2.3rem, 5.6vw, 3.5rem); line-height: 1.12;
      letter-spacing: -.01em; margin: 0 0 14px; color: var(--ink);
    }
    section.hero .lede {
      font-family: var(--display, Georgia, serif); font-style: italic;
      font-size: clamp(1.12rem, 2vw, 1.35rem); margin: 0 0 10px; color: var(--ink);
    }
    section.hero .facts.mono {
      font-family: var(--label, system-ui, sans-serif); font-size: .72rem;
      letter-spacing: .16em; text-transform: uppercase; color: var(--soft); margin: 0;
    }
    section.hero .hero-art { position: absolute; inset: 0; pointer-events: none; z-index: 0; }
    section.hero .hero-art svg { position: absolute; }
    section.hero .hero-text { position: relative; z-index: 1; }
    section.hero { position: relative; overflow: hidden; }
    section.hero .actions { display: flex; gap: 12px; margin-top: 22px; }
    section.hero .actions a {
      display: inline-block; padding: 12px 28px; border-radius: 100px;
      background: var(--accent); color: var(--paper); border: 1px solid var(--accent);
      font-family: var(--label, system-ui, sans-serif); font-size: .85rem;
      text-decoration: none; transition: transform .25s, box-shadow .25s;
    }
    section.hero .actions a:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 30px -10px var(--accent);
    }
    @media (max-width: ${MEDIA_TIERS.xs}px) { section.hero { grid-template-columns: 1fr; } }
  }
  ${tierRules}
}
</style>
</head>
<body>
<div class="nn-page">
${header}
${shell}
${footer}
</div>
</body>
</html>
`;
}

export function extractPage(html: string): PageModel {
  const title = unesc(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "");
  const theme = html.match(/data-theme-domain="([a-z]+)"/)?.[1];
  const layout = (html.match(/data-layout="([a-z-]+)"/)?.[1] ?? "single") as PageModel["layout"];
  const slots: Partial<Record<SlotId, SectionInstance[]>> = {};
  for (const id of SLOT_IDS) {
    const region = html.match(new RegExp(`<!--nn-slot:${id}-->([\\s\\S]*?)<!--/nn-slot:${id}-->`))?.[1];
    if (region === undefined) continue;
    const sections: SectionInstance[] = [];
    for (const m of region.matchAll(/<!--nn-section:([a-z-]+):([a-z-]*)-->\n([\s\S]*?)\n<!--\/nn-section-->/g)) {
      const kind = m[1] ?? "";
      const variant = m[2] || undefined;
      const inner = m[3] ?? "";
      sections.push(variant
      ? { kind, variant, props: citizen(kind).extract(inner) }
      : { kind, props: citizen(kind).extract(inner) });
    }
    slots[id] = sections;
  }
  return { title, theme, layout, slots };
}

function unesc(s: string): string {
  return s.split("&"+"quot;").join('"').split("&"+"lt;").join("<").split("&"+"gt;").join(">").split("&"+"amp;").join("&");
}
