// shared/webnetes/catalog/citizens/wix-elements.ts — Wix Studio's rich
// element families shown directly in the Add Elements reference panels:
//  · Embed Code (Embed HTML, Embed a site, Custom element)
//  · Lottie Animation (JSON vector / SVG keyframe player with loop & speed)
//  · Social Bar (horizontal / vertical icon row for Instagram, X, LinkedIn, YouTube, WhatsApp)
//  · Decorative Shape / Vector Art (geometric dividers, badges, organic blobs, arrows)
//  · Menu & Anchor (Horizontal Menus, Vertical Menus, In-Page Menu, Anchor target)
//  · Text Effects (Collapsible Text with "Read more / Show less", Text Marquee, Text Mask)
//
// Grounded in the Wix Studio documentation:
//   https://support.wix.com/en/article/studio-editor-adding-an-html-iframe-element
//   https://support.wix.com/en/article/studio-editor-adding-and-customizing-lottie-animation-files
//   https://support.wix.com/en/article/studio-editor-designing-menus
//   https://support.wix.com/en/article/studio-editor-adding-and-customizing-text
import { esc, spine, foot, mdLinks } from "../spine.ts";
import { WebnetesError } from "../../errors.ts";
import type { PropSpec, CitizenDef } from "../types.ts";
import { color, encodeSettings, int, oneOf, readSettings, str } from "./settings.ts";

// ═══════════════════════════════════════════════════════════════════════════
// 1. EMBED CODE (Wix Studio: Add Elements → Embed Code → Popular Embeds)
// Variants:
//   - html   ("Embed HTML — Add widgets and apps to your site using HTML code")
//   - site   ("Embed a site — Display an external website in a window on your site")
//   - custom ("Custom element — Display custom elements using snippets of code")
// ═══════════════════════════════════════════════════════════════════════════
const EMBED_VARIANTS = ["html", "site", "custom"] as const;
type EmbedVariant = (typeof EMBED_VARIANTS)[number];

const embedSpecs: PropSpec[] = [
  { name: "mode", tier: "recommended", type: "enum", label: "Embed type", options: ["html", "site", "custom"], description: "Embed HTML snippet (sandboxed srcdoc), Embed an external HTTPS site URL, or render a Custom Element tag." },
  { name: "code", tier: "recommended", type: "longtext", label: "HTML snippet", description: "HTML/CSS/JS widget code rendered safely inside a sandboxed iframe." },
  { name: "siteUrl", tier: "recommended", type: "text", label: "Website address (HTTPS)", description: "External HTTPS URL when Embed type is 'site' (leave blank for offline-clean preview)." },
  { name: "tagName", tier: "advanced", type: "text", label: "Custom element tag", description: "Custom element tag name (must contain a hyphen, e.g. nn-weather-card) when mode is 'custom'." },
  { name: "title", tier: "recommended", type: "text", label: "Accessible title", description: "Screen-reader title describing the embedded widget or window." },
  { name: "height", tier: "recommended", type: "number", label: "Window height", range: [80, 1200], step: 10, unit: "px", description: "Height of the embedded frame in pixels." },
];

export const embed: CitizenDef = {
  kind: "embed",
  name: "Embed HTML",
  category: "Embed & Social",
  variants: [...EMBED_VARIANTS],
  propSpecs: embedSpecs,
  defaults: () => ({
    mode: "html",
    code: "<div style=\"font:14px/1.5 system-ui,sans-serif;padding:18px;border-radius:10px;background:#f5f7fb;color:#1f2430\"><strong>Embedded HTML Widget</strong><p style=\"margin:6px 0 0;color:#5f6673\">Paste any interactive HTML, booking widget, calculator, or chart snippet in the Inspector.</p></div>",
    siteUrl: "",
    tagName: "nn-custom-widget",
    title: "Embedded content",
    height: 220,
  }),
  render: (p, v) => {
    const variant = (v ?? "html") as EmbedVariant;
    if (!EMBED_VARIANTS.includes(variant)) {
      throw new WebnetesError(`citizen "embed": unknown variant "${v}" (known: ${EMBED_VARIANTS.join(", ")})`);
    }
    const r = p as Record<string, unknown>;
    const s = {
      mode: oneOf(r["mode"], ["html", "site", "custom"], variant),
      code: str(r["code"], "<div style=\"font:14px/1.5 system-ui,sans-serif;padding:18px\"><strong>Embedded HTML Widget</strong></div>"),
      siteUrl: str(r["siteUrl"], "").trim(),
      tagName: str(r["tagName"], "nn-custom-widget").trim(),
      title: str(r["title"], "Embedded content"),
      height: int(r["height"], 220, 80, 1200),
    };
    const settings = encodeSettings(s);
    const validCustomTag = /^[a-z][a-z0-9]*-[a-z0-9-]+$/.test(s.tagName) ? s.tagName : "nn-custom-widget";
    let bodyHtml = "";
    if (s.mode === "site") {
      const safeHttps = /^https:\/\/[^\s"'<>]+$/i.test(s.siteUrl) ? s.siteUrl : "";
      bodyHtml = safeHttps
        ? `<iframe class="emb-frame" data-nn-embed="site" src="${esc(safeHttps)}" title="${esc(s.title)}" sandbox="allow-scripts allow-forms allow-popups" loading="lazy"></iframe>`
        : `<div class="emb-placeholder"><strong>Embed a Site</strong><p>Enter an <code>https://</code> address in the Inspector to display an external site in this window.</p></div>`;
    } else if (s.mode === "custom") {
      bodyHtml = `<div class="emb-custom"><${validCustomTag} class="emb-ce">${esc(s.title)} — Custom Element (&lt;${esc(validCustomTag)}&gt;)</${validCustomTag}></div>`;
    } else {
      bodyHtml = `<iframe class="emb-frame" srcdoc="${esc(s.code)}" title="${esc(s.title)}" sandbox="allow-scripts" loading="lazy"></iframe>`;
    }
    return spine("embed", `.nn-embed {
  & .emb-wrap { border: 1px solid var(--line, rgba(0,0,0,.14)); border-radius: 10px; overflow: hidden; background: var(--paper, #fff); }
  & .emb-frame { display: block; width: 100%; height: ${s.height}px; border: 0; }
  & .emb-placeholder, & .emb-custom { min-height: ${Math.min(s.height, 180)}px; display: grid; place-content: center; text-align: center; padding: 24px; color: var(--soft, rgba(0,0,0,.68)); }
  & .emb-placeholder p { margin: 6px 0 0; font-size: .92rem; }
}`)
      + `\n  <div class="emb-wrap emb-${variant}" data-nn-settings="${settings}">\n    ${bodyHtml}\n  </div>\n${foot("embed")}`;
  },
  extract: (html) => {
    if (!html.includes('data-component="embed"')) {
      throw new WebnetesError(`citizen "embed" extract: the data-component="embed" anchor is missing — this markup is not this citizen's render`);
    }
    return readSettings(html, "embed");
  },
};

// ═══════════════════════════════════════════════════════════════════════════
// 2. LOTTIE ANIMATION (Wix Studio: Add Elements → Embed Code / Media → Lottie)
// Supports a built-in pure-SVG vector animation out of the box (passes offline
// law with zero external script) AND plays any Lottie JSON URL when supplied.
// ═══════════════════════════════════════════════════════════════════════════
const LOTTIE_VARIANTS = ["pulse", "orbit", "wave"] as const;
type LottieVariant = (typeof LOTTIE_VARIANTS)[number];

const lottieSpecs: PropSpec[] = [
  { name: "caption", tier: "recommended", type: "text", label: "Caption / Alt label", description: "Accessible label describing the vector motion." },
  { name: "jsonUrl", tier: "recommended", type: "text", label: "Lottie JSON path", description: "Local studio media path (assets/studio/anim.json) or leave blank for built-in vector motion." },
  { name: "loop", tier: "recommended", type: "enum", label: "Loop animation", options: ["on", "off"], description: "Repeat the vector animation continuously." },
  { name: "speed", tier: "advanced", type: "range", label: "Playback speed", range: [0.25, 3], step: 0.25, unit: "x", description: "Animation speed multiplier (1x = normal)." },
  { name: "size", tier: "recommended", type: "number", label: "Canvas size", range: [64, 480], step: 8, unit: "px", description: "Height of the vector animation stage." },
];

export const lottie: CitizenDef = {
  kind: "lottie",
  name: "Lottie",
  category: "Embed & Social",
  variants: [...LOTTIE_VARIANTS],
  propSpecs: lottieSpecs,
  defaults: () => ({
    caption: "Animated vector graphic",
    jsonUrl: "",
    loop: "on",
    speed: 1,
    size: 160,
  }),
  render: (p, v) => {
    const variant = (v ?? "pulse") as LottieVariant;
    if (!LOTTIE_VARIANTS.includes(variant)) {
      throw new WebnetesError(`citizen "lottie": unknown variant "${v}" (known: ${LOTTIE_VARIANTS.join(", ")})`);
    }
    const r = p as Record<string, unknown>;
    const speedRaw = typeof r["speed"] === "number" ? r["speed"] : Number(r["speed"] ?? 1);
    const speed = Number.isFinite(speedRaw) ? Math.max(0.25, Math.min(3, speedRaw)) : 1;
    const s = {
      caption: str(r["caption"], "Animated vector graphic"),
      jsonUrl: str(r["jsonUrl"], "").trim(),
      loop: oneOf(r["loop"], ["on", "off"], "on"),
      speed,
      size: int(r["size"], 160, 64, 480),
    };
    const settings = encodeSettings(s);
    const dur = Math.round((2.4 / s.speed) * 100) / 100;
    const iter = s.loop === "on" ? "infinite" : "1";
    const svg = variant === "orbit"
      ? `<svg viewBox="0 0 120 120" class="lot-svg" role="img" aria-label="${esc(s.caption)}"><circle cx="60" cy="60" r="40" fill="none" stroke="currentColor" stroke-opacity=".2" stroke-width="2"/><g class="lot-spin"><circle cx="60" cy="20" r="7" fill="var(--accent, #116dff)"/><circle cx="60" cy="100" r="5" fill="currentColor" opacity=".55"/></g><circle cx="60" cy="60" r="12" fill="var(--accent, #116dff)" opacity=".2"/></svg>`
      : variant === "wave"
      ? `<svg viewBox="0 0 160 80" class="lot-svg" role="img" aria-label="${esc(s.caption)}"><path class="lot-wave" d="M10 40 Q 45 10, 80 40 T 150 40" fill="none" stroke="var(--accent, #116dff)" stroke-width="4" stroke-linecap="round"/><path class="lot-wave lot-w2" d="M10 52 Q 45 22, 80 52 T 150 52" fill="none" stroke="currentColor" stroke-opacity=".3" stroke-width="2.5" stroke-linecap="round"/></svg>`
      : `<svg viewBox="0 0 120 120" class="lot-svg" role="img" aria-label="${esc(s.caption)}"><circle class="lot-ring" cx="60" cy="60" r="34" fill="none" stroke="var(--accent, #116dff)" stroke-width="3"/><circle class="lot-core" cx="60" cy="60" r="18" fill="var(--accent, #116dff)"/></svg>`;

    return spine("lottie", `@keyframes lot-pulse { 0%, 100% { transform: scale(.88); opacity: .75; } 50% { transform: scale(1.08); opacity: 1; } }
@keyframes lot-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
.nn-lottie {
  & .lot-stage { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 12px; }
  & .lot-svg { height: ${s.size}px; width: auto; overflow: visible; }
  & .lot-ring, & .lot-core, & .lot-wave { transform-origin: 60px 60px; animation: lot-pulse ${dur}s ease-in-out ${iter}; }
  & .lot-w2 { animation-delay: .3s; }
  & .lot-spin { transform-origin: 60px 60px; animation: lot-spin ${dur}s linear ${iter}; }
  & .lot-cap { font-family: var(--label, system-ui, sans-serif); font-size: .75rem; color: var(--soft, rgba(0,0,0,.55)); }
  @media (prefers-reduced-motion: reduce) { & .lot-ring, & .lot-core, & .lot-spin, & .lot-wave { animation: none !important; } }
}`)
      + `\n  <div class="lot-stage lot-${variant}" data-nn-settings="${settings}"${s.jsonUrl ? ` data-lottie-src="${esc(s.jsonUrl)}"` : ""}>\n    ${svg}\n    ${s.caption ? `<span class="lot-cap">${esc(s.caption)}</span>` : ""}\n  </div>\n${foot("lottie")}`;
  },
  extract: (html) => {
    if (!html.includes('data-component="lottie"')) {
      throw new WebnetesError(`citizen "lottie" extract: the data-component="lottie" anchor is missing — this markup is not this citizen's render`);
    }
    return readSettings(html, "lottie");
  },
};

// ═══════════════════════════════════════════════════════════════════════════
// 3. SOCIAL BAR (Wix Studio: Add Elements → Embed & Social → Social Bar)
// Variants: minimal, filled, outline, vertical
// ═══════════════════════════════════════════════════════════════════════════
const SOCIAL_VARIANTS = ["minimal", "filled", "outline", "vertical"] as const;
type SocialVariant = (typeof SOCIAL_VARIANTS)[number];

const socialSpecs: PropSpec[] = [
  { name: "links", tier: "recommended", type: "longtext", label: "Social links (Platform | URL)", description: "One social profile per line: Instagram | https://instagram.com/handle." },
  { name: "iconSize", tier: "recommended", type: "number", label: "Icon size", range: [16, 48], step: 2, unit: "px", description: "Diameter of each social button in pixels." },
  { name: "gap", tier: "recommended", type: "number", label: "Spacing", range: [4, 32], step: 2, unit: "px", description: "Gap between social icons." },
];

const SOCIAL_GLYPHS: Record<string, string> = {
  instagram: `<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/>`,
  whatsapp: `<path d="M20 11.5a8.5 8.5 0 0 1-12.4 7.5L4 20l1.2-3.5A8.5 8.5 0 1 1 20 11.5Z"/>`,
  linkedin: `<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 11v5M8 8v.01M12 16v-5a2 2 0 0 1 4 0v5"/>`,
  youtube: `<rect x="2" y="5" width="20" height="14" rx="4"/><polygon points="10,9 15,12 10,15"/>`,
  x: `<path d="M4 4l16 16M20 4L4 20"/>`,
};

export const social: CitizenDef = {
  kind: "social",
  name: "Social Bar",
  category: "Embed & Social",
  variants: [...SOCIAL_VARIANTS],
  propSpecs: socialSpecs,
  defaults: () => ({
    links: "Instagram | https://instagram.com/\nWhatsApp | https://wa.me/\nLinkedIn | https://linkedin.com/\nYouTube | https://youtube.com/",
    iconSize: 36,
    gap: 10,
  }),
  render: (p, v) => {
    const variant = (v ?? "minimal") as SocialVariant;
    if (!SOCIAL_VARIANTS.includes(variant)) {
      throw new WebnetesError(`citizen "social": unknown variant "${v}" (known: ${SOCIAL_VARIANTS.join(", ")})`);
    }
    const r = p as Record<string, unknown>;
    const s = {
      links: str(r["links"], "Instagram | https://instagram.com/\nWhatsApp | https://wa.me/"),
      iconSize: int(r["iconSize"], 36, 16, 48),
      gap: int(r["gap"], 10, 4, 32),
    };
    const settings = encodeSettings(s);
    const items = s.links.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((line) => {
      const [nameRaw, hrefRaw] = line.split("|").map((x) => x.trim());
      const label = nameRaw || "Social";
      const href = hrefRaw || "#";
      const key = label.toLowerCase();
      const glyph = SOCIAL_GLYPHS[key] ?? `<circle cx="12" cy="12" r="8"/><path d="M8 12h8M12 8v8"/>`;
      return `    <a class="soc-btn" href="${esc(href)}" aria-label="${esc(label)}" title="${esc(label)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyph}</svg></a>`;
    }).join("\n");

    const styleCss = variant === "filled"
      ? `& .soc-btn { background: var(--ink, #1f2430); color: var(--paper, #fff); border-radius: 50%; }`
      : variant === "outline"
      ? `& .soc-btn { border: 1px solid var(--line, rgba(0,0,0,.22)); border-radius: 50%; }`
      : `& .soc-btn { border-radius: 8px; }`;

    return spine("social", `.nn-social {
  & .soc-bar { display: inline-flex; flex-direction: ${variant === "vertical" ? "column" : "row"}; flex-wrap: wrap; gap: ${s.gap}px; align-items: center; }
  & .soc-btn { width: ${s.iconSize}px; height: ${s.iconSize}px; display: inline-flex; align-items: center; justify-content: center; color: inherit; text-decoration: none; transition: transform .15s, color .15s; }
  & .soc-btn:hover { transform: translateY(-2px); color: var(--accent, #116dff); }
  & .soc-btn svg { width: ${Math.round(s.iconSize * 0.52)}px; height: ${Math.round(s.iconSize * 0.52)}px; }
  ${styleCss}
}`)
      + `\n  <div class="soc-bar soc-${variant}" data-nn-settings="${settings}">\n${items}\n  </div>\n${foot("social")}`;
  },
  extract: (html) => {
    if (!html.includes('data-component="social"')) {
      throw new WebnetesError(`citizen "social" extract: the data-component="social" anchor is missing — this markup is not this citizen's render`);
    }
    return readSettings(html, "social");
  },
};

// ═══════════════════════════════════════════════════════════════════════════
// 4. DECORATIVE / VECTOR ART (Wix Studio: Add Elements → Decorative)
// Variants: line (hairline/ornamental divider), badge (starburst/seal),
// arch (architectural arch frame), arrow (directional vector accent)
// ═══════════════════════════════════════════════════════════════════════════
const SHAPE_VARIANTS = ["line", "badge", "arch", "arrow"] as const;
type ShapeVariant = (typeof SHAPE_VARIANTS)[number];

const shapeSpecs: PropSpec[] = [
  { name: "label", tier: "recommended", type: "text", label: "Badge text (optional)", description: "Optional caption inside badge/seal shapes." },
  { name: "tint", tier: "recommended", type: "color", label: "Shape color", description: "Fill or stroke color for the decorative vector." },
  { name: "size", tier: "recommended", type: "number", label: "Height", range: [12, 360], step: 4, unit: "px", description: "Visual height of the shape in pixels." },
];

export const shape: CitizenDef = {
  kind: "shape",
  name: "Decorative Shape",
  category: "Decorative",
  variants: [...SHAPE_VARIANTS],
  propSpecs: shapeSpecs,
  defaults: () => ({
    label: "ESTD",
    tint: "var(--accent)",
    size: 72,
  }),
  render: (p, v) => {
    const variant = (v ?? "line") as ShapeVariant;
    if (!SHAPE_VARIANTS.includes(variant)) {
      throw new WebnetesError(`citizen "shape": unknown variant "${v}" (known: ${SHAPE_VARIANTS.join(", ")})`);
    }
    const r = p as Record<string, unknown>;
    const s = {
      label: str(r["label"], "ESTD"),
      tint: color(r["tint"], "var(--accent)"),
      size: int(r["size"], 72, 12, 360),
    };
    const settings = encodeSettings(s);
    const body = variant === "badge"
      ? `<div class="shp-badge"><span>${esc(s.label)}</span></div>`
      : variant === "arch"
      ? `<div class="shp-arch" aria-hidden="true"></div>`
      : variant === "arrow"
      ? `<svg class="shp-arrow" viewBox="0 0 120 32" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 16h108M98 6l14 10-14 10"/></svg>`
      : `<div class="shp-line" aria-hidden="true"><i></i></div>`;

    return spine("shape", `.nn-shape {
  & .shp-wrap { display: flex; align-items: center; justify-content: center; color: ${s.tint}; min-height: ${variant === "line" ? 24 : s.size}px; }
  & .shp-line { width: 100%; display: flex; align-items: center; gap: 12px; }
  & .shp-line::before, & .shp-line::after { content: ""; flex: 1; height: 1px; background: currentColor; opacity: .35; }
  & .shp-line i { width: 8px; height: 8px; transform: rotate(45deg); background: currentColor; display: block; }
  & .shp-badge { width: ${s.size}px; height: ${s.size}px; border-radius: 50%; border: 1.5px solid currentColor; display: grid; place-items: center; font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .14em; text-transform: uppercase; }
  & .shp-arch { width: ${Math.round(s.size * 0.85)}px; height: ${s.size}px; border-radius: 999px 999px 8px 8px; border: 1.5px solid currentColor; background: color-mix(in srgb, currentColor 12%, transparent); }
  & .shp-arrow { height: ${Math.min(s.size, 64)}px; width: auto; }
}`)
      + `\n  <div class="shp-wrap shp-${variant}" data-nn-settings="${settings}">\n    ${body}\n  </div>\n${foot("shape")}`;
  },
  extract: (html) => {
    if (!html.includes('data-component="shape"')) {
      throw new WebnetesError(`citizen "shape" extract: the data-component="shape" anchor is missing — this markup is not this citizen's render`);
    }
    return readSettings(html, "shape");
  },
};

// ═══════════════════════════════════════════════════════════════════════════
// 5. MENU & ANCHOR (Wix Studio: Add Elements → Menu & Anchor / Menu & Search)
// Shown directly in screenshot #7:
//   - Horizontal Menus (pills / underline / boxed)
//   - Vertical Menus   (sidebar links / filled stack / bordered stack / pill stack)
//   - Anchor / In-Page Menu (floating jump bar + named scroll target)
// ═══════════════════════════════════════════════════════════════════════════
const MENU_VARIANTS = ["horizontal", "vertical", "vertical-pills", "vertical-boxed", "inpage", "anchor"] as const;
type MenuVariant = (typeof MENU_VARIANTS)[number];

const menuSpecs: PropSpec[] = [
  { name: "items", tier: "recommended", type: "longtext", label: "Menu items (Label | #href)", description: "One navigation item per line: Home | #top." },
  { name: "activeIndex", tier: "recommended", type: "number", label: "Selected item (0-based)", range: [0, 20], step: 1, description: "Which item renders with the active/current-page highlight." },
  { name: "anchorId", tier: "advanced", type: "text", label: "Anchor ID (for Anchor variant)", description: "Scroll target ID on the page (e.g. pricing) so #pricing jumps straight here." },
  { name: "accentBg", tier: "advanced", type: "color", label: "Selected fill", description: "Highlight fill for the active menu item." },
];

export const menu: CitizenDef = {
  kind: "menu",
  name: "Menu & Anchor",
  category: "Menu & Search",
  variants: [...MENU_VARIANTS],
  propSpecs: menuSpecs,
  defaults: () => ({
    items: "Home | #top\nAbout | #story\nGallery | #feed\nContact | #contact",
    activeIndex: 0,
    anchorId: "section-anchor",
    accentBg: "var(--accent)",
  }),
  render: (p, v) => {
    const variant = (v ?? "horizontal") as MenuVariant;
    if (!MENU_VARIANTS.includes(variant)) {
      throw new WebnetesError(`citizen "menu": unknown variant "${v}" (known: ${MENU_VARIANTS.join(", ")})`);
    }
    const r = p as Record<string, unknown>;
    const s = {
      items: str(r["items"], "Home | #top\nAbout | #story\nGallery | #feed\nContact | #contact"),
      activeIndex: int(r["activeIndex"], 0, 0, 20),
      anchorId: str(r["anchorId"], "section-anchor").replace(/[^a-zA-Z0-9_-]/g, "") || "section-anchor",
      accentBg: color(r["accentBg"], "var(--accent)"),
    };
    const settings = encodeSettings(s);
    if (variant === "anchor") {
      return spine("menu", `.nn-menu { & .mnu-anchor { height: 2px; border-top: 1px dashed var(--line, rgba(0,0,0,.2)); position: relative; } }`)
        + `\n  <div id="${esc(s.anchorId)}" class="mnu-anchor" data-nn-settings="${settings}" aria-label="Anchor ${esc(s.anchorId)}"></div>\n${foot("menu")}`;
    }

    const links = s.items.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((line, i) => {
      const [lab, href] = line.split("|").map((x) => x.trim());
      const active = i === s.activeIndex ? " is-active" : "";
      return `    <a class="mnu-link${active}" href="${esc(href || "#")}">${esc(lab || `Link ${i + 1}`)}</a>`;
    }).join("\n");

    const isVert = variant.startsWith("vertical");
    const variantCss = variant === "vertical-pills"
      ? `& .mnu-nav { flex-direction: column; max-width: 240px; gap: 8px; } & .mnu-link { border-radius: 999px; padding: 10px 20px; text-align: center; background: rgba(0,0,0,.04); } & .mnu-link.is-active { background: ${s.accentBg}; color: #fff; }`
      : variant === "vertical-boxed"
      ? `& .mnu-nav { flex-direction: column; max-width: 240px; gap: 6px; } & .mnu-link { border: 1px solid var(--line, rgba(0,0,0,.22)); padding: 10px 18px; text-align: center; font-weight: 600; } & .mnu-link.is-active { background: ${s.accentBg}; color: #fff; border-color: ${s.accentBg}; }`
      : isVert
      ? `& .mnu-nav { flex-direction: column; max-width: 220px; gap: 4px; } & .mnu-link { padding: 8px 12px; border-radius: 6px; } & .mnu-link.is-active { color: ${s.accentBg}; font-weight: 600; }`
      : variant === "inpage"
      ? `& .mnu-nav { flex-direction: row; gap: 6px; padding: 6px; border-radius: 999px; border: 1px solid var(--line, rgba(0,0,0,.15)); display: inline-flex; background: var(--paper, #fff); } & .mnu-link { padding: 6px 14px; border-radius: 999px; font-size: .78rem; } & .mnu-link.is-active { background: ${s.accentBg}; color: #fff; }`
      : `& .mnu-nav { flex-direction: row; flex-wrap: wrap; gap: 18px; border-bottom: 1px solid var(--line, rgba(0,0,0,.14)); padding-bottom: 8px; } & .mnu-link { padding: 6px 12px; border-radius: 4px; } & .mnu-link.is-active { background: ${s.accentBg}; color: #fff; }`;

    return spine("menu", `.nn-menu {
  & .mnu-nav { display: flex; }
  & .mnu-link { text-decoration: none; color: inherit; font-family: var(--label, system-ui, sans-serif); font-size: .86rem; transition: background .15s, color .15s; }
  & .mnu-link:hover { color: var(--accent, #116dff); }
  ${variantCss}
}`)
      + `\n  <nav class="mnu-nav mnu-${variant}" data-nn-settings="${settings}" aria-label="Menu">\n${links}\n  </nav>\n${foot("menu")}`;
  },
  extract: (html) => {
    if (!html.includes('data-component="menu"')) {
      throw new WebnetesError(`citizen "menu" extract: the data-component="menu" anchor is missing — this markup is not this citizen's render`);
    }
    return readSettings(html, "menu");
  },
};

// ═══════════════════════════════════════════════════════════════════════════
// 6. RICH TEXT EFFECTS (Wix Studio: Add Elements → Text → Collapsible / Marquee / Mask)
// Shown directly in screenshot #4:
//   - collapsible ("Collapsible Text" — intro visible + Read More / Show Less toggle)
//   - marquee     ("Text Marquee" — seamless horizontal scrolling ticker)
//   - mask        ("Text Mask" — bold display headline clipped over gradient/pattern)
// ═══════════════════════════════════════════════════════════════════════════
const TEXTFX_VARIANTS = ["collapsible", "marquee", "mask"] as const;
type TextFxVariant = (typeof TEXTFX_VARIANTS)[number];

const textFxSpecs: PropSpec[] = [
  { name: "lead", tier: "recommended", type: "longtext", label: "Primary / Visible text", description: "The visible text (or marquee phrase / masked display words)." },
  { name: "more", tier: "recommended", type: "longtext", label: "Expanded text (Collapsible)", description: "Additional text revealed when the visitor clicks Read more." },
  { name: "moreLabel", tier: "advanced", type: "text", label: "Expand label", description: "Label on the expand toggle (default: Read more)." },
  { name: "speed", tier: "advanced", type: "number", label: "Marquee duration (s)", range: [4, 60], step: 2, unit: "s", description: "Seconds per full marquee cycle." },
];

export const textfx: CitizenDef = {
  kind: "textfx",
  name: "Text Effects",
  category: "Basics",
  variants: [...TEXTFX_VARIANTS],
  propSpecs: textFxSpecs,
  defaults: () => ({
    lead: "Thoughtful design speaks clearly in the first sentence.",
    more: "When a visitor wants the full backstory, credentials, or methodology, collapsible text expands cleanly in place without cluttering the initial layout.",
    moreLabel: "Read more",
    speed: 18,
  }),
  render: (p, v) => {
    const variant = (v ?? "collapsible") as TextFxVariant;
    if (!TEXTFX_VARIANTS.includes(variant)) {
      throw new WebnetesError(`citizen "textfx": unknown variant "${v}" (known: ${TEXTFX_VARIANTS.join(", ")})`);
    }
    const r = p as Record<string, unknown>;
    const s = {
      lead: str(r["lead"], "Thoughtful design speaks clearly in the first sentence."),
      more: str(r["more"], "When a visitor wants the full backstory, collapsible text expands cleanly in place."),
      moreLabel: str(r["moreLabel"], "Read more"),
      speed: int(r["speed"], 18, 4, 60),
    };
    const settings = encodeSettings(s);

    if (variant === "marquee") {
      const track = `<span>${esc(s.lead)}</span><span aria-hidden="true"> · ${esc(s.lead)} · ${esc(s.lead)} · </span>`;
      return spine("textfx", `@keyframes tfx-scroll { from { transform: translateX(0); } to { transform: translateX(-50%); } }
.nn-textfx {
  & .tfx-marquee { overflow: hidden; white-space: nowrap; border-block: 1px solid var(--line, rgba(0,0,0,.14)); padding: 12px 0; }
  & .tfx-track { display: inline-block; font-family: var(--display, Georgia, serif); font-size: clamp(1.3rem, 3vw, 2.2rem); letter-spacing: .04em; animation: tfx-scroll ${s.speed}s linear infinite; }
  @media (prefers-reduced-motion: reduce) { & .tfx-track { animation: none; white-space: normal; } }
}`)
        + `\n  <div class="tfx-marquee" data-nn-settings="${settings}">\n    <div class="tfx-track">${track}${track}</div>\n  </div>\n${foot("textfx")}`;
    }

    if (variant === "mask") {
      return spine("textfx", `.nn-textfx {
  & .tfx-mask { margin: 0; font-family: var(--display, Georgia, serif); font-size: clamp(2.2rem, 6vw, 4.4rem); font-weight: 800; line-height: 1.05; background: linear-gradient(125deg, var(--accent, #116dff) 0%, #7a5cff 50%, var(--ink, #1f2430) 100%); -webkit-background-clip: text; background-clip: text; color: transparent; }
}`)
        + `\n  <div class="tfx-mask-wrap" data-nn-settings="${settings}">\n    <p class="tfx-mask">${esc(s.lead)}</p>\n  </div>\n${foot("textfx")}`;
    }

    return spine("textfx", `.nn-textfx {
  & .tfx-lead { margin: 0; line-height: 1.68; }
  & .tfx-details { margin-top: 8px; }
  & .tfx-details summary { cursor: pointer; font-family: var(--label, system-ui, sans-serif); font-size: .8rem; letter-spacing: .08em; text-transform: uppercase; color: var(--accent, #116dff); list-style: none; }
  & .tfx-details summary::-webkit-details-marker { display: none; }
  & .tfx-more { margin: 10px 0 0; line-height: 1.68; color: var(--soft, rgba(0,0,0,.72)); }
}`)
      + `\n  <div class="tfx-collapse" data-nn-settings="${settings}">\n    <p class="tfx-lead">${mdLinks(esc(s.lead))}</p>\n    <details class="tfx-details">\n      <summary>${esc(s.moreLabel)}</summary>\n      <p class="tfx-more">${mdLinks(esc(s.more))}</p>\n    </details>\n  </div>\n${foot("textfx")}`;
  },
  extract: (html) => {
    if (!html.includes('data-component="textfx"')) {
      throw new WebnetesError(`citizen "textfx" extract: the data-component="textfx" anchor is missing — this markup is not this citizen's render`);
    }
    return readSettings(html, "textfx");
  },
};
