// shared/webnetes/catalog/citizens/layout-tools.ts — Wix Studio's missing
// Layout Tools & Containers:
//  · Flexbox (Layout Tools > Flexboxes — Columns, Mosaic, Slider, Rows presets;
//    responsive flex container with wrap, direction, item gap, alignment)
//  · Stack (Layout Tools > Stacks — horizontal/vertical flex hug container
//    that keeps items in order and prevents overlap, with item spacing & align)
//  · Container (Containers / Strip — themed box, gradient box, glass card,
//    full-bleed strip with inner content and background treatment)
//  · Accordion (Layout Tools > Accordions — expandable items with smooth
//    CSS-first disclosure, single/multi open mode, icon style)
//  · Multi-state Box (Layout Tools > Multi-state Boxes — stateful container
//    showing one state at a time with interactive state tabs/triggers)
//
// Grounded in the Wix Studio documentation:
//   https://support.wix.com/en/article/studio-editor-adding-and-setting-up-flexboxes
//   https://support.wix.com/en/article/studio-editor-stacking-elements
//   https://support.wix.com/en/article/studio-editor-using-multi-state-boxes
import { esc, spine, foot, mdLinks } from "../spine.ts";
import { WebnetesError } from "../../errors.ts";
import type { PropSpec, CitizenDef } from "../types.ts";
import { color, encodeSettings, int, oneOf, readSettings, str, token } from "./settings.ts";

// ═══════════════════════════════════════════════════════════════════════════
// 1. FLEXBOX (Wix Studio: Add Elements → Layout Tools → Flexboxes)
// Presets shown in Wix's Add a Layout Tool panel:
//   - columns (even columns side-by-side)
//   - rows (stacked horizontal bands)
//   - mosaic (asymmetric feature + side items, the 2×2 / 1+2 mosaic shown in Wix)
//   - slider (horizontal snap-scroll strip)
// ═══════════════════════════════════════════════════════════════════════════
const FLEX_VARIANTS = ["columns", "rows", "mosaic", "slider"] as const;
type FlexVariant = (typeof FLEX_VARIANTS)[number];

const flexboxSpecs: PropSpec[] = [
  { name: "heading", tier: "recommended", type: "text", label: "Heading", description: "Optional heading above the flexbox container." },
  { name: "items", tier: "recommended", type: "longtext", label: "Flexbox items", description: "One item per line as Title | Body | Optional CTA label -> #href." },
  { name: "direction", tier: "recommended", type: "enum", label: "Direction", options: ["row", "column", "row-reverse", "column-reverse"], description: "How items flow inside the flexbox container." },
  { name: "wrap", tier: "recommended", type: "enum", label: "Wrap items", options: ["wrap", "nowrap"], description: "Whether items wrap onto multiple lines or stay on a single line." },
  { name: "gap", tier: "recommended", type: "number", label: "Item gap", range: [0, 80], step: 2, unit: "px", description: "The gap between flex items in pixels." },
  { name: "justify", tier: "advanced", type: "enum", label: "Justify content", options: ["flex-start", "center", "flex-end", "space-between", "space-around", "space-evenly"], description: "How items distribute along the main axis." },
  { name: "alignItems", tier: "advanced", type: "enum", label: "Align items", options: ["stretch", "flex-start", "center", "flex-end", "baseline"], description: "How items align on the cross axis." },
  { name: "minItemWidth", tier: "advanced", type: "number", label: "Min item width", range: [120, 600], step: 10, unit: "px", description: "Minimum width before an item wraps onto the next line." },
  { name: "cardBg", tier: "advanced", type: "color", label: "Item background", description: "Background fill for each flex item container." },
  { name: "cardRadius", tier: "advanced", type: "number", label: "Item corners", range: [0, 32], step: 2, unit: "px", description: "Corner radius on each flex item." },
  { name: "cardPad", tier: "advanced", type: "number", label: "Item padding", range: [0, 64], step: 4, unit: "px", description: "Internal padding of each flex item." },
];

export const flexbox: CitizenDef = {
  kind: "flexbox",
  name: "Flexbox",
  category: "Layout Tools",
  variants: [...FLEX_VARIANTS],
  propSpecs: flexboxSpecs,
  defaults: () => ({
    heading: "Responsive Flexbox",
    items: "First item | Adapts smoothly across breakpoints with real flex basis and wrapping.\nSecond item | Grows and shrinks proportionally inside the container.\nThird item | Keeps consistent gaps and alignment at every viewport width.",
    direction: "row",
    wrap: "wrap",
    gap: 20,
    justify: "flex-start",
    alignItems: "stretch",
    minItemWidth: 240,
    cardBg: "rgba(0,0,0,.03)",
    cardRadius: 10,
    cardPad: 22,
  }),
  render: (p, v) => {
    const variant = (v ?? "columns") as FlexVariant;
    if (!FLEX_VARIANTS.includes(variant)) {
      throw new WebnetesError(`citizen "flexbox": unknown variant "${v}" (known: ${FLEX_VARIANTS.join(", ")})`);
    }
    const r = p as Record<string, unknown>;
    const s = {
      heading: str(r["heading"], "Responsive Flexbox"),
      items: str(r["items"], "First item | Adapts smoothly across breakpoints.\nSecond item | Grows and shrinks proportionally.\nThird item | Keeps consistent gaps."),
      direction: oneOf(r["direction"], ["row", "column", "row-reverse", "column-reverse"], variant === "rows" ? "column" : "row"),
      wrap: oneOf(r["wrap"], ["wrap", "nowrap"], variant === "slider" ? "nowrap" : "wrap"),
      gap: int(r["gap"], 20, 0, 80),
      justify: oneOf(r["justify"], ["flex-start", "center", "flex-end", "space-between", "space-around", "space-evenly"], "flex-start"),
      alignItems: oneOf(r["alignItems"], ["stretch", "flex-start", "center", "flex-end", "baseline"], "stretch"),
      minItemWidth: int(r["minItemWidth"], 240, 120, 600),
      cardBg: color(r["cardBg"], "rgba(0,0,0,.03)"),
      cardRadius: int(r["cardRadius"], 10, 0, 32),
      cardPad: int(r["cardPad"], 22, 0, 64),
    };
    const settings = encodeSettings(s);
    const parsedItems = s.items.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((line, idx) => {
      const parts = line.split("|").map((x) => x.trim());
      const title = parts[0] ?? `Item ${idx + 1}`;
      const body = parts[1] ?? "";
      const ctaRaw = parts[2] ?? "";
      let ctaHtml = "";
      if (ctaRaw) {
        const [label, href] = ctaRaw.split("->").map((x) => x.trim());
        if (label) ctaHtml = `\n        <a class="flx-cta" href="${esc(href || "#contact")}">${esc(label)}</a>`;
      }
      const mosaicSpan = variant === "mosaic" && idx === 0 ? ` style="flex: 2 1 ${s.minItemWidth * 1.6}px"` : "";
      return `      <div class="flx-item"${mosaicSpan}>\n        <h3 class="flx-title">${esc(title)}</h3>\n        ${body ? `<p class="flx-body">${mdLinks(esc(body))}</p>` : ""}${ctaHtml}\n      </div>`;
    }).join("\n");

    const variantCss = variant === "slider"
      ? `& .flx-track { flex-wrap: nowrap; overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 8px; } & .flx-item { flex: 0 0 min(320px, 82cqi); scroll-snap-align: start; }`
      : variant === "rows"
      ? `& .flx-track { flex-direction: column; } & .flx-item { flex: 1 1 auto; }`
      : `& .flx-item { flex: 1 1 ${s.minItemWidth}px; }`;

    return spine("flexbox", `.nn-flexbox {
  & .flx-head { margin: 0 0 18px; font-family: var(--display, Georgia, serif); font-weight: 400; font-size: clamp(1.35rem, 2.5vw, 1.9rem); }
  & .flx-track { display: flex; flex-direction: ${s.direction}; flex-wrap: ${s.wrap}; gap: ${s.gap}px; justify-content: ${s.justify}; align-items: ${s.alignItems}; }
  & .flx-item { background: ${s.cardBg}; border: 1px solid var(--line, rgba(0,0,0,.12)); border-radius: ${s.cardRadius}px; padding: ${s.cardPad}px; box-sizing: border-box; }
  & .flx-title { margin: 0 0 8px; font-family: var(--display, Georgia, serif); font-size: 1.12rem; font-weight: 500; }
  & .flx-body { margin: 0; font-size: .95rem; line-height: 1.65; color: var(--soft, rgba(0,0,0,.68)); }
  & .flx-cta { display: inline-block; margin-top: 12px; font-family: var(--label, system-ui, sans-serif); font-size: .78rem; letter-spacing: .08em; text-transform: uppercase; color: var(--accent, currentColor); text-decoration: none; }
  ${variantCss}
}`)
      + `\n  <div class="flx flx-${variant}" data-nn-settings="${settings}">\n    ${s.heading ? `<h2 class="flx-head">${esc(s.heading)}</h2>\n    ` : ""}<div class="flx-track">\n${parsedItems}\n    </div>\n  </div>\n${foot("flexbox")}`;
  },
  extract: (html) => {
    if (!html.includes('data-component="flexbox"')) {
      throw new WebnetesError(`citizen "flexbox" extract: the data-component="flexbox" anchor is missing — this markup is not this citizen's render`);
    }
    return readSettings(html, "flexbox");
  },
};

// ═══════════════════════════════════════════════════════════════════════════
// 2. STACK (Wix Studio: Add Elements → Layout Tools → Stacks)
// "A stack is a flexbox container that 'hugs' a group of elements — ensuring
// they stay in order (with the spacing you define), and never overlap."
// Controls: Orientation (vertical | horizontal), Item spacing (px), Alignment
// (left | center | right | justified), Items (tag:heading/prose/button/badge).
// ═══════════════════════════════════════════════════════════════════════════
const STACK_VARIANTS = ["vertical", "horizontal"] as const;
type StackVariant = (typeof STACK_VARIANTS)[number];

const stackSpecs: PropSpec[] = [
  { name: "orientation", tier: "recommended", type: "enum", label: "Stack direction", options: ["vertical", "horizontal"], description: "Stack items top-to-bottom (vertical) or side-by-side (horizontal)." },
  { name: "spacing", tier: "recommended", type: "number", label: "Item spacing", range: [-40, 80], step: 2, unit: "px", description: "Consistent gap between stacked elements; negative values overlap intentionally." },
  { name: "align", tier: "recommended", type: "enum", label: "Alignment", options: ["left", "center", "right", "justified"], description: "Wix Stack alignment: Left, Center, Right, or Justified." },
  { name: "items", tier: "recommended", type: "longtext", label: "Stacked elements", description: "One stacked element per line: kicker:Text, heading:Text, text:Prose, or button:Label -> #href." },
];

export const stack: CitizenDef = {
  kind: "stack",
  name: "Stack",
  category: "Layout Tools",
  variants: [...STACK_VARIANTS],
  propSpecs: stackSpecs,
  defaults: () => ({
    orientation: "vertical",
    spacing: 14,
    align: "left",
    items: "kicker:STACKED GROUP\nheading:Elements that hug and never overlap\ntext:Wix Studio's Stack keeps every child in order with exact item spacing across all screen sizes.\nbutton:Explore Stack -> #contact",
  }),
  render: (p, v) => {
    const variant = (v ?? "vertical") as StackVariant;
    if (!STACK_VARIANTS.includes(variant)) {
      throw new WebnetesError(`citizen "stack": unknown variant "${v}" (known: ${STACK_VARIANTS.join(", ")})`);
    }
    const r = p as Record<string, unknown>;
    const s = {
      orientation: oneOf(r["orientation"], ["vertical", "horizontal"], variant),
      spacing: int(r["spacing"], 14, -40, 80),
      align: oneOf(r["align"], ["left", "center", "right", "justified"], "left"),
      items: str(r["items"], "kicker:STACKED GROUP\nheading:Elements that hug and never overlap\ntext:Wix Studio's Stack keeps every child in order.\nbutton:Explore Stack -> #contact"),
    };
    const settings = encodeSettings(s);
    const alignItems = s.align === "center" ? "center" : s.align === "right" ? "flex-end" : s.align === "justified" ? "stretch" : "flex-start";
    const textAlign = s.align === "center" ? "center" : s.align === "right" ? "right" : "left";
    const isHoriz = s.orientation === "horizontal";
    const gapVal = Math.max(0, s.spacing);
    const negMargin = s.spacing < 0 ? (isHoriz ? `margin-left: ${s.spacing}px;` : `margin-top: ${s.spacing}px;`) : "";

    const children = s.items.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((line) => {
      const colon = line.indexOf(":");
      const kind = colon > 0 ? line.slice(0, colon).trim().toLowerCase() : "text";
      const val = colon > 0 ? line.slice(colon + 1).trim() : line;
      if (kind === "kicker" || kind === "badge") {
        return `    <span class="stk-kicker">${esc(val)}</span>`;
      }
      if (kind === "heading" || kind === "title") {
        return `    <h2 class="stk-heading">${esc(val)}</h2>`;
      }
      if (kind === "button" || kind === "cta") {
        const [label, href] = val.split("->").map((x) => x.trim());
        return `    <a class="stk-btn" href="${esc(href || "#contact")}">${esc(label || "Learn more")}</a>`;
      }
      return `    <p class="stk-text">${mdLinks(esc(val))}</p>`;
    }).join("\n");

    return spine("stack", `.nn-stack {
  & .stk-box { display: inline-flex; flex-direction: ${isHoriz ? "row" : "column"}; flex-wrap: ${isHoriz ? "wrap" : "nowrap"}; gap: ${gapVal}px; align-items: ${alignItems}; text-align: ${textAlign}; width: ${s.align === "justified" ? "100%" : "auto"}; max-width: 100%; }
  ${negMargin ? `& .stk-box > * + * { ${negMargin} }` : ""}
  & .stk-kicker { font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .16em; text-transform: uppercase; color: var(--accent, currentColor); }
  & .stk-heading { margin: 0; font-family: var(--display, Georgia, serif); font-size: clamp(1.3rem, 2.4vw, 1.85rem); font-weight: 400; line-height: 1.2; }
  & .stk-text { margin: 0; font-size: .98rem; line-height: 1.65; color: var(--soft, rgba(0,0,0,.72)); max-width: 62ch; }
  & .stk-btn { display: inline-flex; align-items: center; justify-content: center; padding: 10px 22px; border-radius: 999px; background: var(--accent, #116dff); color: #fff; text-decoration: none; font-family: var(--label, system-ui, sans-serif); font-size: .8rem; letter-spacing: .06em; }
}`)
      + `\n  <div class="stk-box" data-nn-settings="${settings}">\n${children}\n  </div>\n${foot("stack")}`;
  },
  extract: (html) => {
    if (!html.includes('data-component="stack"')) {
      throw new WebnetesError(`citizen "stack" extract: the data-component="stack" anchor is missing — this markup is not this citizen's render`);
    }
    return readSettings(html, "stack");
  },
};

// ═══════════════════════════════════════════════════════════════════════════
// 3. CONTAINER / STRIP (Wix Studio: Add Elements → Containers / Strip)
// Presets: card (framed container box), strip (full-bleed horizontal band),
// glass (frosted glass container), split (two-column strip).
// ═══════════════════════════════════════════════════════════════════════════
const CONTAINER_VARIANTS = ["card", "strip", "glass", "split"] as const;
type ContainerVariant = (typeof CONTAINER_VARIANTS)[number];

const containerSpecs: PropSpec[] = [
  { name: "eyebrow", tier: "recommended", type: "text", label: "Eyebrow", description: "Small uppercase label at the top of the container." },
  { name: "heading", tier: "recommended", type: "text", label: "Heading", description: "Headline inside the container or strip." },
  { name: "body", tier: "recommended", type: "longtext", label: "Content", description: "Paragraph content inside the container." },
  { name: "ctaLabel", tier: "recommended", type: "text", label: "Button label", description: "Optional button text inside the container." },
  { name: "ctaHref", tier: "recommended", type: "text", label: "Button link", description: "Where the container button points." },
  { name: "bg", tier: "advanced", type: "color", label: "Container fill", description: "Background color or gradient for the container box." },
  { name: "radius", tier: "advanced", type: "number", label: "Corner radius", range: [0, 48], step: 2, unit: "px", description: "Corner rounding of the container." },
  { name: "pad", tier: "advanced", type: "number", label: "Inner padding", range: [12, 96], step: 4, unit: "px", description: "Padding inside the container box." },
];

export const container: CitizenDef = {
  kind: "container",
  name: "Container",
  category: "Containers",
  variants: [...CONTAINER_VARIANTS],
  propSpecs: containerSpecs,
  defaults: () => ({
    eyebrow: "CONTAINER BOX",
    heading: "A self-contained layout box",
    body: "Group headings, prose, and calls to action inside a framed container or full-width strip.",
    ctaLabel: "Get started",
    ctaHref: "#contact",
    bg: "rgba(0,0,0,.04)",
    radius: 14,
    pad: 32,
  }),
  render: (p, v) => {
    const variant = (v ?? "card") as ContainerVariant;
    if (!CONTAINER_VARIANTS.includes(variant)) {
      throw new WebnetesError(`citizen "container": unknown variant "${v}" (known: ${CONTAINER_VARIANTS.join(", ")})`);
    }
    const r = p as Record<string, unknown>;
    const s = {
      eyebrow: str(r["eyebrow"], "CONTAINER BOX"),
      heading: str(r["heading"], "A self-contained layout box"),
      body: str(r["body"], "Group headings, prose, and calls to action inside a framed container or full-width strip."),
      ctaLabel: str(r["ctaLabel"], "Get started"),
      ctaHref: str(r["ctaHref"], "#contact"),
      bg: color(r["bg"], "rgba(0,0,0,.04)"),
      radius: int(r["radius"], 14, 0, 48),
      pad: int(r["pad"], 32, 12, 96),
    };
    const settings = encodeSettings(s);
    const glassCss = variant === "glass" ? "backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); box-shadow: 0 12px 32px rgba(0,0,0,.08);" : "";
    const stripCss = variant === "strip" ? "border-radius: 0; border-inline: 0;" : "";
    const splitCss = variant === "split" ? "display: grid; grid-template-columns: 1.2fr 1fr; gap: 24px; align-items: center;" : "";

    return spine("container", `.nn-container {
  & .cnt-box { background: ${s.bg}; border: 1px solid var(--line, rgba(0,0,0,.14)); border-radius: ${s.radius}px; padding: ${s.pad}px; ${glassCss} ${stripCss} ${splitCss} }
  & .cnt-eyebrow { margin: 0 0 8px; font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .14em; text-transform: uppercase; color: var(--accent, currentColor); }
  & .cnt-head { margin: 0 0 10px; font-family: var(--display, Georgia, serif); font-size: clamp(1.3rem, 2.2vw, 1.75rem); font-weight: 400; }
  & .cnt-body { margin: 0; font-size: .96rem; line-height: 1.65; color: var(--soft, rgba(0,0,0,.7)); }
  & .cnt-cta { display: inline-block; margin-top: 16px; padding: 9px 20px; border-radius: 999px; border: 1px solid var(--line, rgba(0,0,0,.22)); color: inherit; text-decoration: none; font-family: var(--label, system-ui, sans-serif); font-size: .78rem; letter-spacing: .06em; }
  @media (max-width: 750px) { & .cnt-box { grid-template-columns: 1fr; } }
}`)
      + `\n  <div class="cnt-box cnt-${variant}" data-nn-settings="${settings}">\n    <div class="cnt-main">\n      ${s.eyebrow ? `<p class="cnt-eyebrow">${esc(s.eyebrow)}</p>\n      ` : ""}<h2 class="cnt-head">${esc(s.heading)}</h2>\n    </div>\n    <div class="cnt-side">\n      <p class="cnt-body">${mdLinks(esc(s.body))}</p>${s.ctaLabel ? `\n      <a class="cnt-cta" href="${esc(s.ctaHref || "#")}">${esc(s.ctaLabel)}</a>` : ""}\n    </div>\n  </div>\n${foot("container")}`;
  },
  extract: (html) => {
    if (!html.includes('data-component="container"')) {
      throw new WebnetesError(`citizen "container" extract: the data-component="container" anchor is missing — this markup is not this citizen's render`);
    }
    return readSettings(html, "container");
  },
};

// ═══════════════════════════════════════════════════════════════════════════
// 4. ACCORDION (Wix Studio: Add Elements → Layout Tools → Accordions)
// Expandable Q&A / collapsible sections using native <details> with optional
// exclusive group name (so opening one closes others when mode = single).
// ═══════════════════════════════════════════════════════════════════════════
const ACCORDION_VARIANTS = ["clean", "boxed", "plus"] as const;
type AccordionVariant = (typeof ACCORDION_VARIANTS)[number];

const accordionSpecs: PropSpec[] = [
  { name: "heading", tier: "recommended", type: "text", label: "Heading", description: "Optional title above the accordion stack." },
  { name: "items", tier: "recommended", type: "longtext", label: "Accordion items", description: "One item per line as Title | Expandable content." },
  { name: "mode", tier: "recommended", type: "enum", label: "Expand mode", options: ["single", "multiple"], description: "Single closes other panels when one opens; Multiple allows any number open." },
  { name: "firstOpen", tier: "recommended", type: "enum", label: "First item open", options: ["on", "off"], description: "Whether the first accordion item starts expanded." },
  { name: "gap", tier: "advanced", type: "number", label: "Item gap", range: [0, 32], step: 2, unit: "px", description: "Vertical space between accordion panels." },
];

export const accordion: CitizenDef = {
  kind: "accordion",
  name: "Accordion",
  category: "Layout Tools",
  variants: [...ACCORDION_VARIANTS],
  propSpecs: accordionSpecs,
  defaults: () => ({
    heading: "Details & Specifications",
    items: "How does the layout adapt? | Every panel expands smoothly without shifting surrounding columns.\nCan visitors open multiple items? | Switch between Single and Multiple expand modes in the Inspector.\nDoes it work without JavaScript? | Yes — built on native HTML disclosure elements so the document stays king.",
    mode: "single",
    firstOpen: "on",
    gap: 10,
  }),
  render: (p, v) => {
    const variant = (v ?? "clean") as AccordionVariant;
    if (!ACCORDION_VARIANTS.includes(variant)) {
      throw new WebnetesError(`citizen "accordion": unknown variant "${v}" (known: ${ACCORDION_VARIANTS.join(", ")})`);
    }
    const r = p as Record<string, unknown>;
    const s = {
      heading: str(r["heading"], "Details & Specifications"),
      items: str(r["items"], "How does the layout adapt? | Every panel expands smoothly.\nCan visitors open multiple items? | Switch between Single and Multiple modes."),
      mode: oneOf(r["mode"], ["single", "multiple"], "single"),
      firstOpen: oneOf(r["firstOpen"], ["on", "off"], "on"),
      gap: int(r["gap"], 10, 0, 32),
    };
    const settings = encodeSettings(s);
    const grp = "nn-acc-" + token(settings);
    const rows = s.items.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((line, i) => {
      const [q, a] = line.split("|").map((x) => x.trim());
      const nameAttr = s.mode === "single" ? ` name="${grp}"` : "";
      const openAttr = i === 0 && s.firstOpen === "on" ? " open" : "";
      return `    <details class="acc-item"${nameAttr}${openAttr}>\n      <summary class="acc-sum"><span>${esc(q || `Section ${i + 1}`)}</span><i class="acc-icon" aria-hidden="true"></i></summary>\n      <div class="acc-body"><p>${mdLinks(esc(a || ""))}</p></div>\n    </details>`;
    }).join("\n");

    const boxedCss = variant === "boxed"
      ? `& .acc-item { border: 1px solid var(--line, rgba(0,0,0,.15)); border-radius: 10px; padding: 0 18px; background: color-mix(in srgb, var(--paper, #fff) 65%, transparent); }`
      : `& .acc-item { border-bottom: 1px solid var(--line, rgba(0,0,0,.15)); }`;

    return spine("accordion", `.nn-accordion {
  & .acc-head { margin: 0 0 16px; font-family: var(--display, Georgia, serif); font-size: clamp(1.3rem, 2.3vw, 1.8rem); font-weight: 400; }
  & .acc-list { display: flex; flex-direction: column; gap: ${s.gap}px; }
  ${boxedCss}
  & .acc-sum { list-style: none; cursor: pointer; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 16px 0; font-family: var(--display, Georgia, serif); font-size: 1.06rem; }
  & .acc-sum::-webkit-details-marker { display: none; }
  & .acc-icon::before { content: "${variant === "plus" ? "+" : "⌄"}"; font-style: normal; font-size: 1.1rem; color: var(--soft, rgba(0,0,0,.55)); transition: transform .2s; display: inline-block; }
  & .acc-item[open] .acc-icon::before { content: "${variant === "plus" ? "−" : "⌄"}"; transform: ${variant === "plus" ? "none" : "rotate(180deg)"}; }
  & .acc-body { padding: 0 0 16px; color: var(--soft, rgba(0,0,0,.7)); line-height: 1.65; font-size: .95rem; }
  & .acc-body p { margin: 0; }
}`)
      + `\n  <div class="acc-wrap acc-${variant}" data-nn-settings="${settings}">\n    ${s.heading ? `<h2 class="acc-head">${esc(s.heading)}</h2>\n    ` : ""}<div class="acc-list">\n${rows}\n    </div>\n  </div>\n${foot("accordion")}`;
  },
  extract: (html) => {
    if (!html.includes('data-component="accordion"')) {
      throw new WebnetesError(`citizen "accordion" extract: the data-component="accordion" anchor is missing — this markup is not this citizen's render`);
    }
    return readSettings(html, "accordion");
  },
};

// ═══════════════════════════════════════════════════════════════════════════
// 5. MULTI-STATE BOX (Wix Studio: Add Elements → Layout Tools → Multi-state Boxes)
// "Multi-state boxes let you show different content for different situations in
// the same container box, displaying one state at a time."
// ═══════════════════════════════════════════════════════════════════════════
const MSB_VARIANTS = ["states"] as const;

const multistateSpecs: PropSpec[] = [
  { name: "states", tier: "recommended", type: "longtext", label: "States (State ID | Heading | Body)", description: "One state per line: State Name | State Heading | State Content." },
  { name: "activeState", tier: "recommended", type: "number", label: "Default state (0-based)", range: [0, 20], step: 1, description: "Which state is displayed initially (0 = first state)." },
  { name: "showSwitcher", tier: "recommended", type: "enum", label: "State switcher bar", options: ["on", "off"], description: "Show interactive state buttons so visitors or previews can switch states." },
  { name: "transition", tier: "advanced", type: "enum", label: "State transition", options: ["fade", "slide", "none"], description: "Animation when switching between states." },
];

export const multistate: CitizenDef = {
  kind: "multistate",
  name: "Multi-state Box",
  category: "Layout Tools",
  variants: [...MSB_VARIANTS],
  propSpecs: multistateSpecs,
  defaults: () => ({
    states: "state1 | Overview | The primary state of the container — ideal for default content, pricing tiers, or step 1 of an onboarding flow.\nstate2 | Details | The second state — swaps into the exact same footprint with zero layout shift.\nstate3 | Confirmation | The final state — ready for completion messages or secondary offers.",
    activeState: 0,
    showSwitcher: "on",
    transition: "fade",
  }),
  render: (p, v) => {
    if (v !== undefined && v !== "states") {
      throw new WebnetesError(`citizen "multistate": unknown variant "${v}" (known: states)`);
    }
    const r = p as Record<string, unknown>;
    const s = {
      states: str(r["states"], "state1 | Overview | The primary state.\nstate2 | Details | The second state."),
      activeState: int(r["activeState"], 0, 0, 20),
      showSwitcher: oneOf(r["showSwitcher"], ["on", "off"], "on"),
      transition: oneOf(r["transition"], ["fade", "slide", "none"], "fade"),
    };
    const settings = encodeSettings(s);
    const grp = "nn-msb-" + token(settings);
    const parsed = s.states.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((line, i) => {
      const parts = line.split("|").map((x) => x.trim());
      return {
        id: parts[0] || `state${i + 1}`,
        title: parts[1] || parts[0] || `State ${i + 1}`,
        body: parts[2] || "",
      };
    });
    const active = parsed.length ? Math.min(s.activeState, parsed.length - 1) : 0;
    const pills = parsed.map((st, i) =>
      `      <label class="msb-pill"><input type="radio" name="${grp}"${i === active ? " checked" : ""}><span>${esc(st.id)}</span></label>`
    ).join("\n");
    const panels = parsed.map((st) =>
      `      <div class="msb-state" data-state-id="${esc(st.id)}">\n        <h3 class="msb-title">${esc(st.title)}</h3>\n        <p class="msb-body">${mdLinks(esc(st.body))}</p>\n      </div>`
    ).join("\n");
    const showRules = parsed.map((_, i) =>
      `  & .msb:has(.msb-pill:nth-of-type(${i + 1}) input:checked) .msb-state:nth-of-type(${i + 1}) { display: block; }`
    ).join("\n");

    return spine("multistate", `.nn-multistate {
  & .msb { border: 1px solid var(--line, rgba(0,0,0,.15)); border-radius: 12px; padding: 24px; background: color-mix(in srgb, var(--paper, #fff) 75%, transparent); }
  & .msb-bar { display: ${s.showSwitcher === "on" ? "flex" : "none"}; flex-wrap: wrap; gap: 6px; margin-bottom: 16px; padding-bottom: 12px; border-bottom: 1px solid var(--line, rgba(0,0,0,.1)); }
  & .msb-pill { cursor: pointer; font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .08em; text-transform: uppercase; padding: 5px 12px; border-radius: 999px; border: 1px solid var(--line, rgba(0,0,0,.16)); }
  & .msb-pill input { position: absolute; opacity: 0; pointer-events: none; }
  & .msb-pill:has(input:checked) { background: var(--accent, #116dff); color: #fff; border-color: var(--accent, #116dff); }
  & .msb-state { display: none; }
  & .msb-title { margin: 0 0 8px; font-family: var(--display, Georgia, serif); font-size: 1.25rem; font-weight: 400; }
  & .msb-body { margin: 0; color: var(--soft, rgba(0,0,0,.7)); line-height: 1.65; }
${showRules}
}`)
      + `\n  <div class="msb" data-nn-settings="${settings}">\n    <div class="msb-bar" role="tablist" aria-label="State switcher">\n${pills}\n    </div>\n    <div class="msb-stage">\n${panels}\n    </div>\n  </div>\n${foot("multistate")}`;
  },
  extract: (html) => {
    if (!html.includes('data-component="multistate"')) {
      throw new WebnetesError(`citizen "multistate" extract: the data-component="multistate" anchor is missing — this markup is not this citizen's render`);
    }
    return readSettings(html, "multistate");
  },
};
