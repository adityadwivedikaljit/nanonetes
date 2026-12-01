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
import type { CitizenProps, RendersCitizen } from "../catalog/types.ts";
import { canonFrameSizingScript } from "../canon-document.ts";

/** a CSS length: a number means px; a string is emitted verbatim (so the
 *  inspector's px/% (and rem/em/vw) unit pickers are real, not a lie). */
const cssLen = (v: number | string | undefined): string =>
  v === undefined ? "0" : typeof v === "number" ? `${v}px` : v;

export const SLOT_IDS = ["header", "sidebar-left", "main", "sidebar-right", "footer"] as const;
export type SlotId = (typeof SLOT_IDS)[number];

export type PageLayout = "single" | "with-left-sidebar" | "with-right-sidebar" | "both-sidebars";

/** ISSUE-40: one breakpoint's override — every field style carries, plus the
 * freeform size/pos (the device toggles are the editing context AND the media
 * query widths: 768 tablet, 390 mobile). */
export interface BpOverride {
  align?: "left" | "center" | "right"; valign?: "top" | "center" | "bottom";
  width?: number; pad?: number | string; fontSize?: number; fontWeight?: number;
  textColor?: string; bg?: string; opacity?: number; margin?: number | string;
  fontFamily?: string; borderColor?: string; borderWidth?: number;
  radius?: number; shadowBlur?: number; z?: number;
  size?: { w?: number; h?: number };
  pos?: { x?: number; y?: number };
  /** B-2: per-breakpoint grid placement (same shape as the section's grid). */
  grid?: { c?: number; span?: number; r?: number; rspan?: number };
  // the Wix-grade property vocabulary — full parity with the base style, or a
  // design row that writes a field the bp layer cannot emit is a silent lie
  lineHeight?: number; letterSpacing?: number;
  textTransform?: "none" | "uppercase" | "lowercase" | "capitalize";
  radiusCorners?: { tl?: number; tr?: number; br?: number; bl?: number };
  borderSides?: { t?: number; r?: number; b?: number; l?: number };
  borderStyle?: "solid" | "dashed" | "dotted" | "none";
  shadow?: { x?: number; y?: number; blur?: number; spread?: number; color?: string };
  marginSides?: { t?: number | string; r?: number | string; b?: number | string; l?: number | string };
  padSides?: { t?: number | string; r?: number | string; b?: number | string; l?: number | string };
  // ---- Wix Studio Layout & Sizing Parity (Findings #4-#16) ----
  /** CSS sizing with any unit (px, %, vw, vh, auto, max-content, calc(...)) */
  cssW?: number | string;
  cssH?: number | string;
  minW?: number | string;
  maxW?: number | string;
  minH?: number | string;
  maxH?: number | string;
  /** Section height behavior: fixed | fit-screen (100vh) | auto */
  heightMode?: "fixed" | "fit-screen" | "auto";
  /** Element responsive behavior: scale | relative | fixed | stretch | hug */
  responsive?: "scale" | "relative" | "fixed" | "stretch" | "hug";
  /** Aspect-ratio lock (e.g. "16/9", "1/1", "4/3", "auto") */
  aspectRatio?: string;
  /** Position type: default | sticky | pinned */
  posType?: "default" | "sticky" | "pinned";
  /** Sticky / Pinned edge & offset */
  pinEdge?: "top" | "bottom" | "both";
  pinOffset?: number;
  /** Overflow content: visible (Show) | hidden (Hide) | scroll (Scroll) | auto */
  overflow?: "visible" | "hidden" | "scroll" | "auto";
  /** Fluid text scaling bounds (min/max px for clamp(min, vw, max)) */
  fontMin?: number;
  fontMax?: number;
  /** Wix per-breakpoint LAYOUT: hide this section at this breakpoint.
   *  The emitted query is max-width, so the Wix cascade holds by construction:
   *  a hide set on tablet also applies at mobile (larger → smaller), while a
   *  hide set on mobile never touches tablet or desktop. The manual's Hide is
   *  a visibility override, not a design override
   *  (https://support.wix.com/en/article/studio-editor-designing-across-breakpoints). */
  hidden?: true;
  /** Wix per-breakpoint LAYOUT: the visual order within the SAME parent (the
   *  slot's grid), emitted as the CSS `order` property inside the scoped
   *  @media block. Deliberately visual, not DOM: the manual splits layout
   *  overrides ("position and size, as long as it does not move to a different
   *  parent element" — per breakpoint) from structural changes such as DOM
   *  order ("reflected across all breakpoints"). Reordering the marker order
   *  here would be the structural kind, so it stays out of this field. */
  order?: number;
}

// ---- ISSUE-44 (Wix "Animations and Effects"): the interaction vocabulary ----
// The Wix manual's five animation types are Entrance, Hover/Click, Scroll,
// Loop and WebGL media effects; this engine implements the four that are
// pure CSS/DOM for a section (https://support.wix.com/en/article/
// studio-editor-about-animations). The manual does not enumerate entrance
// preset names and states no numeric duration/delay/easing defaults — the
// names below are the engine's own, and the defaults are documented in the
// emission (they are the product's, not invented manual claims).
export type FxEasing = "linear" | "ease" | "ease-in" | "ease-out" | "ease-in-out";
export type FxEntrancePreset = "rise" | "fade" | "zoom" | "slide" | "spin" | "flip" | "expand" | "shrink";
export type FxHoverPreset = "expand" | "shrink" | "skew" | "rotate" | "move" | "twist" | "fade" | "appear" | "color";
export type FxTrigger = "start" | "reset" | "toggle";
export type FxScrollPreset = "rise" | "fade" | "zoom" | "slide";
export type FxScrollType = "in" | "out";
/** Loop Animation (Wix: Inspector → "Animations and Effects" tab → "+ Add"
 *  under "Loop" → pick an animation; "Adjust Animation" then exposes
 *  Direction, Intensity, Duration, Repeat Delay (seconds between the infinite
 *  repeats) and Easing —
 *  https://support.wix.com/en/article/studio-editor-adding-a-loop-animation).
 *  The manual names no presets and states no numeric limits, so the preset
 *  names are the engine's own (same policy as the entrance set); `intensity`
 *  is a percent (100 = the engine's base amplitude), `duration` and
 *  `repeatDelay` are seconds, `direction` is degrees. */
export type FxLoopPreset = "pulse" | "float" | "sway" | "spin" | "bounce" | "shake" | "fade";
export interface FxLoop {
  preset: FxLoopPreset;
  direction?: number;
  /** percent: motion amplitude (100 = base, 0 = still) */
  intensity?: number;
  /** seconds: the length of one animation pass */
  duration?: number;
  /** seconds: the pause between infinite repeats (Wix "Repeat Delay") */
  repeatDelay?: number;
  easing?: FxEasing;
}
/** Entrance (Wix: "+ Add under Entrance" → adjust Direction/Duration/Delay/Easing).
 *  `direction` is degrees; `duration`/`delay` are seconds (the manual's unit). */
export interface FxEntrance {
  preset: FxEntrancePreset;
  direction?: number;
  duration?: number;
  delay?: number;
  easing?: FxEasing;
}
/** Hover/Click (Wix: trigger Start Animation / Reset Animation / Toggle On/Off,
 *  animated element self-or-child, presets Expand..Color, adjust
 *  Delay/Duration/Easing/Scale/Angle/Distance/Direction). One hover and one
 *  click may coexist with one entrance (the manual's self-element limit). */
export interface FxInteraction {
  preset: FxHoverPreset;
  /** start = play on trigger, reset = return to base, toggle = on/off (click only) */
  trigger?: FxTrigger;
  /** "self" or a single-class child selector (".lede") — the manual's
   *  "Animated element" dropdown / "Choose on Canvas". */
  target?: "self" | string;
  direction?: number;
  duration?: number;
  delay?: number;
  easing?: FxEasing;
  /** percent: the target size (100 = unchanged) */
  scale?: number;
  /** degrees: rotate/skew/twist amount */
  angle?: number;
  /** px: move distance */
  distance?: number;
}
/** Scroll reveal (Wix: Animation type In/Out, Direction/Scale/Distance/
 *  Animation area; 0% = bottom of the screen, 100% = top). */
export interface FxReveal {
  type?: FxScrollType;
  preset?: FxScrollPreset;
  direction?: number;
  scale?: number;
  distance?: number;
  /** [from, to] in 0-100 — the screen band that triggers the animation */
  area?: [number, number];
  duration?: number;
  delay?: number;
  easing?: FxEasing;
}
export interface FxStyle {
  /** legacy ISSUE-44 form ("rise" | "fade" | "zoom") stays legal */
  entrance?: FxEntrancePreset | FxEntrance;
  hover?: FxInteraction;
  click?: FxInteraction;
  reveal?: true | FxReveal;
  /** Wix Loop Animation — a continuous, infinitely repeating motion */
  loop?: FxLoop;
}

export interface SectionInstance {
  kind: string;
  variant?: string | undefined;
  /** studio metadata recovered from the v2 marker: `:id="hero-1"` — deterministic
   * (kind + 1-based occurrence within its slot), always present on compose. */
  readonly id?: string;
  /** studio metadata recovered from the v2 marker: `label="…"` (URL-encoded user
   * text) — emitted on compose only when the instance carries a label. */
  readonly label?: string;
  /** studio draft state (ISSUE-8): true = the instance is parked out of the
   * composed bytes. composePage renders NOTHING for it — no marker, no html —
   * while the instance itself stays in the model (the layers row ghosts it and
   * the drafts survive). The marker ordinals count only RENDERED sections, so
   * the ids stay dense and the page byte law composePage(extractPage(html)) ===
   * html holds: a shipped page never contains a hidden instance, so extract can
   * never recover one. Editor-side only — extractPage never emits it. */
  hidden?: boolean;
  /** studio draft state (ISSUE-8): true = the instance refuses selection and
   * edits in the studio (canvas click, double-click edit, drag, context menu).
   * Pure editor state — composePage output is byte-identical with it set. */
  locked?: boolean;
  /** ISSUE-48: the instance's DESIGN style — the right panel's per-element
   * design properties (align, boxed width, padding, typography, colors).
   * Carried in the marker (v3) as an encoded token so the byte law survives:
   * extract reads it back into the model. Deterministic emission order. */
  style?: {
    /** ISSUE-41: the bound text token's NAME — compose emits the matching
     * .nn-ts-<slug> class on this section's root tag. */
    ts?: string;
    /** ISSUE-43: the horizontal dock — where a boxed element sits in its
     * slot. Emitted as the margin-inline pair; a FULL span has no width to
     * dock, the field is inert until a width exists. */
    dock?: "left" | "center" | "right";
    /** ISSUE-43: stretch — the element fills the slot's width (max-width:100%). */
    stretch?: true;
    /** ISSUE-43: per-side padding — replaces the uniform pad when present
     * (padding: t r b l; unset sides are 0). The box-model visual edits these. */
    padSides?: { t?: number | string; r?: number | string; b?: number | string; l?: number | string };
    /** ISSUE-44: the motion — an entrance, a hover behaviour, a click
     * behaviour and/or a scroll reveal. A base-layer choice (not per-bp); the
     * reveal hides NOTHING until script runs (the document-king law: meaning
     * never depends on it). Emitted as real CSS/DOM, never a panel-only lie. */
    fx?: FxStyle;
    /** ISSUE-38: absolute mode — the element leaves the flow and sits at its
     * pos inside the slot. The slot is the containing block. */
    absolutized?: true;
    align?: "left" | "center" | "right";
    /** vertical alignment of the section within its grid slot — the 2-D align
     *  grid's vertical axis (emits align-self on the grid item) */
    valign?: "top" | "center" | "bottom";
    width?: number;
    pad?: number | string;
    fontSize?: number;
    fontWeight?: number;
    textColor?: string;
    bg?: string;
    fontFamily?: string;
    borderColor?: string;
    borderWidth?: number;
    radius?: number;
    shadowBlur?: number;
    /** percent, 0-100 */
    opacity?: number;
    /** the stacking order (z-index) */
    z?: number;
    /** the gap BELOW the section — the spacing between sections */
    margin?: number | string;
    // ---- the Wix-grade property vocabulary (studio parity): every field the
    // inspector's style widgets write has an emission voice here, or the row
    // is a lie (the writer-§88 mirror of the bp law). New fields ride the
    // encoded style JSON, so the byte-law round trip is automatic. ----
    /** typography: line-height (unitless multiplier) and letter-spacing (px) */
    lineHeight?: number;
    letterSpacing?: number;
    textTransform?: "none" | "uppercase" | "lowercase" | "capitalize";
    /** per-corner radius (px) — supersedes the uniform `radius` when present */
    radiusCorners?: { tl?: number; tr?: number; br?: number; bl?: number };
    /** per-side border widths (px) + the shared style/colour — supersedes the
     * uniform `borderWidth` when present */
    borderSides?: { t?: number; r?: number; b?: number; l?: number };
    borderStyle?: "solid" | "dashed" | "dotted" | "none";
    /** a full shadow (x/y/blur/spread px + colour) — supersedes `shadowBlur` */
    shadow?: { x?: number; y?: number; blur?: number; spread?: number; color?: string };
    /** per-side margin (px) — supersedes the single bottom `margin` */
    marginSides?: { t?: number | string; r?: number | string; b?: number | string; l?: number | string };
    // ---- Wix Studio Layout & Sizing Parity (Findings #4-#16) ----
    /** CSS sizing in px, %, vw, vh, auto, max-content, or calc(...) */
    cssW?: number | string;
    cssH?: number | string;
    minW?: number | string;
    maxW?: number | string;
    minH?: number | string;
    maxH?: number | string;
    /** Section height behavior: fixed | fit-screen (min-height:100vh) | auto */
    heightMode?: "fixed" | "fit-screen" | "auto";
    /** Responsive behavior: scale | relative | fixed | stretch | hug */
    responsive?: "scale" | "relative" | "fixed" | "stretch" | "hug";
    /** Aspect-ratio lock ("16/9", "4/3", "1/1", "auto") */
    aspectRatio?: string;
    /** Position type: default | sticky | pinned */
    posType?: "default" | "sticky" | "pinned";
    /** Sticky / Pinned edge & offset (px) */
    pinEdge?: "top" | "bottom" | "both";
    pinOffset?: number;
    /** Overflow content: visible | hidden | scroll | auto */
    overflow?: "visible" | "hidden" | "scroll" | "auto";
    /** Fluid text scaling bounds (min/max px) */
    fontMin?: number;
    fontMax?: number;
  };
  /** ISSUE-38: the freeform size — px; carried in the marker (v3) so the
   * byte law survives the round trip: extract reads it back into the model. */
  size?: { w?: number; h?: number };
  /** ISSUE-38b: the freeform offset — px from the flow position; marker v3
   * carries px/py the same way; compose emits position:relative + left/top. */
  pos?: { x: number; y: number };
  /** B-2: grid placement — the section as a grid ITEM of its slot's 12-track
   * canvas (c/span columns, r/rspan rows). The grid-native successor to the
   * px-offset pos: a section spans tracks, not pixels. Carried on the marker
   * so the byte law survives the round trip. */
  grid?: { c?: number; span?: number; r?: number; rspan?: number };
  /** ISSUE-40/WIX-BP: per-breakpoint style overrides, keyed by breakpoint id.
   *  The device toggles switch the editing context; edits on a non-desktop
   *  breakpoint land here. The bulk of the layer rides the marker under the
   *  page's `breakpoints` field. FULL PARITY with style (plus the freeform
   *  size/pos): a design row that writes a field the bp layer cannot emit is
   *  the writer's lie, the silent kind. compose emits scoped @media blocks at
   *  the breakpoint's own max-width — Tablet 1000, Mobile 750, an additional
   *  breakpoint at its own bound — largest first, so the Wix cascade holds. */
  bp?: Record<string, BpOverride | undefined>;
  /** ISSUE-46: the content bindings — prop name → collection name. compose
   * resolves bound list props from the collection's records; the marker
   * carries the map so the round-trip keeps it. */
  bind?: Record<string, string>;
  props: CitizenProps;
}

/** ISSUE-41: one named text style — the site's type token. An instance binds
 * it via style.ts; compose emits the .nn-ts-<slug> classes and the binding
 * rides the class, so editing the token re-skins every bound instance. */
export interface TextToken {
  name: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: number;
  textColor?: string;
  lineHeight?: number;
}
/** ISSUE-41: one named color — compose emits --sw-<slug> vars; the color
 * popover binds them as var(--sw-slug), so recoloring the swatch recolors
 * every bound property. */
export interface SwatchToken {
  name: string;
  color: string;
}
export interface PageDesign {
  textStyles?: TextToken[];
  swatches?: SwatchToken[];
}

/** ISSUE-41: the token slug — deterministic, the class/var name and the
 * collision law's key. Shared by compose, the validator and the panel. */
export const tokenSlug = (name: string): string =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** ISSUE-46: one content collection — the site's repeated content as data.
 * The fields ARE the schema (the panel edits columns); a bound list renders
 * the records verbatim, so editing a record edits every bound section. */
export interface ContentCollection {
  name: string;
  fields: string[];
  records: Array<Record<string, string>>;
}

// ---- SEO (Wix: Pages > More Actions > SEO Basics; Advanced SEO; Social share) --
// Sources read 2026-11-12:
//   https://support.wix.com/en/article/customizing-your-pages-seo-settings-in-the-seo-panel
//   https://support.wix.com/en/article/adding-additional-meta-tags-to-your-sites-pages
//   https://support.wix.com/en/article/customizing-the-social-share-settings-for-your-sites-pages
//   https://support.wix.com/en/article/understanding-your-pages-default-seo-settings
// The manual's labels ARE the field names: 'Title tag (title in search results)'
// is the model's `title` (compose emits it in <title>), 'Meta description' is
// `description`, and the block below carries the rest of the SEO panel.
/** One 'Additional Tag' (Wix: Advanced SEO > Additional Tags > '+ Add New Tag').
 *  The manual permits only <meta>/<link> types and at most 10 per page. */
export type SeoTag =
  | { type: "meta"; name: string; content: string }
  | { type: "link"; rel: string; href: string };

/** 'Social share' (og:*) and 'X (Twitter)' overrides. Wix's cascade:
 *  og:title ← the title tag, og:description ← the meta description,
 *  og:image ← none, x:* ← the og:* values. */
export interface SeoSocial {
  title?: string;
  description?: string;
  image?: string;
  /** og:site_name — the site's own name (Wix's default). */
  siteName?: string;
  /** og:url — the page URL; defaults to the canonical. */
  url?: string;
  /** 'X (Twitter)': 'Select card size' Large/Small + x:title/x:description/x:image. */
  x?: { card?: "large" | "small"; title?: string; description?: string; image?: string };
}

/** The page's SEO block — everything the Wix SEO panel holds beyond the title
 *  tag and meta description. An absent field means the manual's default. */
export interface PageSeo {
  /** Advanced SEO > Canonical; the manual's default is the page URL. */
  canonical?: string;
  /** 'Let search engines index this page' — the manual: all pages indexed by
   *  default; false emits <meta name="robots" content="noindex">. */
  index?: boolean;
  /** Additional Tags — up to 10; only <meta>/<link>. */
  tags?: SeoTag[];
  /** Structured Data Markup — JSON-LD, up to 5 markups per page. */
  jsonLd?: Array<Record<string, unknown>>;
  social?: SeoSocial;
}

// ---- CUSTOM CODE (Wix: Settings > Custom Code → "+ Add Custom Code") --------
// The manual's dialog is the field list, verbatim:
//   (1) "Paste the code snippet in the text box."  → `code`
//   (2) "Enter a name for your code."             → `name`
//   (3) "Add Code to Pages" — either "All pages" or "Choose specific pages".
//       The manual's All pages copy: "This adds the code to all of your site's
//       pages, including any new pages that you create in the future." Choosing
//       All pages then asks whether to "load the code only once per visit, or
//       on each page your visitor opens." Choosing specific pages: "Click the
//       drop-down menu to select the relevant pages."
//       → a page's own `custom` list is the page-scoped half; a site's
//         SiteCustomCode[] registry is the site-wide half (all-pages and
//         specific-pages snippets). The page model stays ONE page; the site
//         registry is site metadata, like the page list.
//   (4) "Place Code in" — exactly three options: Head, Body – start, Body – end.
//       → `placement`; the manual states no default for these radios, so the
//         validator requires one rather than inventing a default.
//   (5) Apply.
// The Code Type tab (Privacy) categorizes snippets: Essential / Marketing /
// Analytic / Functional; the manual says custom code is treated as Essential
// by default, so `category` defaults to "essential" when absent.
// Placement rule (the manual): "The placement of your code is crucial for it to
// load and execute properly"; tracking/verification code goes in Head, other
// functional scripts in the Body. Snippets are always invisible to visitors.
// https://support.wix.com/en/article/wix-editor-embedding-custom-code-on-your-site
// https://support.wix.com/en/article/categorizing-your-custom-code
export const CUSTOM_PLACEMENTS = ["head", "body-start", "body-end"] as const;
export const CUSTOM_CATEGORIES = ["essential", "marketing", "analytic", "functional"] as const;
export const CUSTOM_SCOPES = ["all-pages", "specific-pages"] as const;
export const CUSTOM_LOADS = ["once-per-visit", "each-page-view"] as const;
export type CustomPlacement = (typeof CUSTOM_PLACEMENTS)[number];
export type CustomCategory = (typeof CUSTOM_CATEGORIES)[number];
/** Wix's "Add Code to Pages" choice. */
export type CustomScope = (typeof CUSTOM_SCOPES)[number];
/** Wix's All-pages load choice: "load the code only once per visit, or on each
 *  page your visitor opens." */
export type CustomLoad = (typeof CUSTOM_LOADS)[number];

/** One custom-code snippet, exactly the Wix add-dialog's fields that change
 *  the emitted document: name, code, placement, and the privacy category. */
export interface CustomCode {
  name: string;
  code: string;
  placement: CustomPlacement;
  category: CustomCategory;
}

/**
 * One SITE-LEVEL custom-code snippet — the Wix dashboard's Settings > Custom
 * Code list, whose dialog adds the "Add Code to Pages" field a page model
 * cannot hold:
 *
 *   scope: "all-pages"      → every page, including future pages; `load`
 *                             carries the manual's once-per-visit /
 *                             each-page-view choice.
 *   scope: "specific-pages" → only the named pages; `pages` names registry
 *                             page names, with "home" for the site's own home
 *                             page (Wix's page picker includes Home).
 *
 * The manual publishes no default for either choice, so the validator requires
 * both rather than inventing one. These live in the site registry
 * (aside/<site>/custom.json, KV "custom:<site>"), never in a page model — a
 * site is many pages, a page model is one.
 */
export interface SiteCustomCode extends CustomCode {
  scope: CustomScope;
  /** All pages only — the manual's load choice. */
  load?: CustomLoad;
  /** Specific pages only — "home" or a registry page name. */
  pages?: string[];
}

/** The page name a site snippet's `pages` list refers to. The home page is
 *  not a registry entry (it is the site itself), so it is named "home". */
export const SITE_CUSTOM_HOME = "home";

/** Deterministic identity for a site snippet: the marker must be reproducible
 *  across compose passes, runtimes, and a saved page re-read from bytes. */
export function siteCustomId(c: SiteCustomCode): string {
  const key = JSON.stringify([
    c.name, c.code, c.placement, c.category, c.scope, c.load ?? "", c.pages ?? [],
  ]);
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return "sc-" + h.toString(36);
}

/** Does this site snippet run on the named page? Unknown page names simply
 *  never match a specific-pages snippet — the picker only offers real pages. */
export const siteCustomAppliesTo = (c: SiteCustomCode, pageName: string): boolean =>
  c.scope === "all-pages" || (c.pages ?? []).includes(pageName);

/** The page name of a studio slug: `site` is the home page, `site~about` is
 *  "about". Compose, publish and serve all use this one vocabulary so the
 *  page picker's names mean the same thing everywhere. */
export function pageNameOfSlug(slug: string): string {
  const tilde = slug.indexOf("~");
  return tilde === -1 ? SITE_CUSTOM_HOME : slug.slice(tilde + 1);
}

export interface PageModel {
  title: string;
  /** the page's meta description (PKG-029) — composePage emits
   * <meta name="description"> when present; extractPage recovers it. */
  description?: string | undefined;
  /** the SEO panel's remaining fields (canonical/index/tags/JSON-LD/social).
   *  Carried on the html tag's data-seo marker so the round trip is exact. */
  seo?: PageSeo | undefined;
  /** per-role palette overrides (PKG-030, the Role editor's Apply) — merged
   * after the world's light vars in :root, so a role override re-skins the
   * page without touching the nine-world registry. */
  palette?: Record<string, string> | undefined;
  /** ISSUE-41: the site's design tokens — named text styles and swatches.
   * composePage emits the .nn-ts-* classes and --sw-* vars; extractPage
   * recovers the field from the html tag's data-design attribute. */
  design?: PageDesign | undefined;
  /** ISSUE-47/ISSUE-custom: this PAGE's own code snippets, verbatim inside
   * their own markers — head snippets in <head>, body-start snippets right
   * after <body>, body-end snippets just before </body>. They execute as the
   * author wrote them; the laws still judge the composed page, so an external
   * script earns its violation honestly.
   * SITE-WIDE code (Wix's "All pages" / "Choose specific pages") is NOT a
   * page field: it lives in the site's custom-code registry and is merged at
   * compose time, with its own markers, so a saved page never absorbs it. */
  custom?: CustomCode[] | undefined;
  /** ISSUE-46: the content collections — named record lists the sections'
   *  list props bind to (the section's bind token names the collection). */
  collections?: ContentCollection[] | undefined;
  /** WIX-BP: the author's ADDITIONAL breakpoints (0-3) beyond Wix's three
   *  built-ins — "You can add up to 3 additional breakpoints ... up to 6
   *  different breakpoints for each page / master section." Each carries its
   *  upper bound; the built-ins (Desktop/Tablet/Mobile) are implicit. Carried
   *  on the html tag's data-breakpoints marker so the round trip is exact. */
  breakpoints?: AdditionalBreakpoint[] | undefined;
  theme?: string | undefined;
  layout: PageLayout;
  slots: Partial<Record<SlotId, SectionInstance[]>>;
}

/** the five named page tiers — page-level macro only; citizens use containers.
 * Single-sourced in tiers.ts (D of SOLID); re-exported for existing importers. */
export { MEDIA_TIERS } from "../tiers.ts";
import { MEDIA_TIERS } from "../tiers.ts";
// The Wix breakpoint model's one home: the 1001+/751-1000/320-750 built-ins,
// the add-up-to-3 · max-6 limits, and the cascade-safe emission order.
import { overrideBreakpoints, type AdditionalBreakpoint } from "../breakpoints.ts";

/** The citizen lookup the layout depends on (D of SOLID): the engine holds
 * the ABSTRACTION; the composition root (handlers, tests) binds the registry.
 * This is the seam a sandboxed subset registry plugs into. */
export type CitizenLookup = (kind: string) => RendersCitizen;

/** the nine world palettes, single-sourced from the worlds registry (O of SOLID) */
import { WORLDS, type WorldPalette } from "../worlds.ts";
const THEMES = WORLDS;

const esc = (s: string) => s.split("&").join("&"+"amp;").split("<").join("&"+"lt;").split(">").join("&"+"gt;").split('"').join("&"+"quot;");

const GRID: Record<PageLayout, string> = {
  single: "minmax(0, 1fr)",
  "with-left-sidebar": "minmax(0, 280px) minmax(0, 1fr)",
  "with-right-sidebar": "minmax(0, 1fr) minmax(0, 280px)",
  "both-sidebars": "minmax(0, 240px) minmax(0, 1fr) minmax(0, 240px)",
};

function slotTag(id: SlotId): string {
  if (id === "header") return "header";
  if (id === "main") return "main";
  if (id === "sidebar-left" || id === "sidebar-right") return "aside";
  return "div";
}

/** the legacy ISSUE-44 string form normalizes to the object form */
const fxEntranceOf = (fx: FxStyle | undefined): FxEntrance | undefined => {
  const e = fx?.entrance;
  if (e === undefined) return undefined;
  return typeof e === "string" ? { preset: e } : e;
};

/** the child selector a hover/click targets — a single class, scoped to the
 *  section root; "self" (or absent) targets the root itself. */
const fxTargetSel = (i: FxInteraction): string => {
  const t = i.target;
  return t && t !== "self" ? t : "";
};

/** the transform/opacity/background declarations a Hover/Click preset drives.
 *  Every numeric knob is a CSS var on the root, so the emitted CSS stays one
 *  deterministic rule per interaction. */
function fxInteractionDecls(i: FxInteraction, p: string): string {
  switch (i.preset) {
    case "expand": return `transform:scale(var(--nn-${p}-scale,1.05))`;
    case "shrink": return `transform:scale(var(--nn-${p}-scale,.95))`;
    case "skew": return `transform:skewX(var(--nn-${p}-angle,8deg))`;
    case "rotate": return `transform:rotate(var(--nn-${p}-angle,8deg))`;
    case "move": return `transform:translate(calc(cos(var(--nn-${p}-dir,0deg)) * var(--nn-${p}-dist,16px)), calc(sin(var(--nn-${p}-dir,0deg)) * var(--nn-${p}-dist,16px)))`;
    case "twist": return `transform:rotate(var(--nn-${p}-angle,8deg)) scale(var(--nn-${p}-scale,1.04))`;
    case "fade": return `opacity:.35`;
    case "appear": return `opacity:1`;
    case "color": return `background-color:var(--accent,currentColor)`;
  }
}

/** the entrance keyframes — one per preset, deterministic names */
const FX_ENTRANCE_CSS: Record<FxEntrancePreset, string> = {
  rise: "@keyframes nn-ent-rise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}",
  fade: "@keyframes nn-ent-fade{from{opacity:0}to{opacity:1}}",
  zoom: "@keyframes nn-ent-zoom{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}",
  slide: "@keyframes nn-ent-slide{from{opacity:0;transform:translateX(-28px)}to{opacity:1;transform:none}}",
  spin: "@keyframes nn-ent-spin{from{opacity:0;transform:rotate(var(--nn-ent-dir,180deg)) scale(.92)}to{opacity:1;transform:none}}",
  flip: "@keyframes nn-ent-flip{from{opacity:0;transform:perspective(600px) rotateY(var(--nn-ent-dir,90deg))}to{opacity:1;transform:none}}",
  expand: "@keyframes nn-ent-expand{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:none}}",
  shrink: "@keyframes nn-ent-shrink{from{opacity:0;transform:scale(1.08)}to{opacity:1;transform:none}}",
};

/** the loop keyframes — ONE cycle of (Duration + Repeat Delay). CSS has no
 *  repeat-delay for an infinite animation, so the cycle is stretched: the
 *  motion runs over `active`% of the cycle and the remaining `100-active`%
 *  holds the start frame (the Wix "Repeat Delay", in seconds). Magnitudes ride
 *  the root's --nn-loop-* vars so Intensity is one declaration, not a rewrite
 *  of the keyframes. */
function fxLoopKeyframes(name: string, preset: FxLoopPreset, active: number): string {
  const mid = Math.round((active / 2) * 100) / 100;
  switch (preset) {
    case "pulse":
      return `@keyframes ${name}{0%,100%{transform:scale(1)}${mid}%{transform:scale(var(--nn-loop-scale,1.06))}}`;
    case "float":
    case "bounce": {
      const move = "transform:translate(calc(cos(var(--nn-loop-dir,270deg)) * var(--nn-loop-dist,16px)),calc(sin(var(--nn-loop-dir,270deg)) * var(--nn-loop-dist,16px)))";
      return `@keyframes ${name}{0%,100%{transform:none}${mid}%{${move}}}`;
    }
    case "sway":
      return `@keyframes ${name}{0%,100%{transform:rotate(calc(var(--nn-loop-angle,4deg) * -1))}${mid}%{transform:rotate(var(--nn-loop-angle,4deg))}}`;
    case "spin":
      return `@keyframes ${name}{0%{transform:rotate(0)}${active}%{transform:rotate(var(--nn-loop-turn,360deg))}100%{transform:rotate(var(--nn-loop-turn,360deg))}}`;
    case "shake": {
      const p = (f: number) => Math.round(active * f * 100) / 100;
      const left = "transform:translateX(calc(var(--nn-loop-dist,16px) * -1))";
      const right = "transform:translateX(var(--nn-loop-dist,16px))";
      return `@keyframes ${name}{0%,${active}%,100%{transform:none}${p(.2)}%{${left}}${p(.4)}%{${right}}${p(.6)}%{${left}}${p(.8)}%{${right}}}`;
    }
    case "fade":
      return `@keyframes ${name}{0%,100%{opacity:1}${mid}%{opacity:var(--nn-loop-fade,.4)}}`;
  }
}

function renderSections(sections: SectionInstance[] | undefined, lookup: CitizenLookup, collections: ContentCollection[] | undefined, slotId: SlotId, overrideBps: Array<{ id: string; max: number }>): string {
  // marker v2: nn-section:kind:variant:id="kind-N"[ label="…"] — the id is a
  // deterministic function of the instance's place (kind + 1-based occurrence
  // within this slot); the label rides the marker so it survives the round trip.
  // ISSUE-8: a hidden instance contributes nothing — skipped BEFORE the ordinal
  // bump, so the rendered markers stay dense (hero-1 is the first RENDERED
  // hero) and the byte law survives: extract only ever sees rendered sections,
  // and recomposing them reproduces the bytes exactly.
  const ordinals = new Map<string, number>();
  return (sections ?? [])
    .map((s) => {
      if (s.hidden) return null;
      const c = lookup(s.kind);
      const variant = s.variant ?? c.variants[0] ?? "";
      const n = (ordinals.get(s.kind) ?? 0) + 1;
      ordinals.set(s.kind, n);
      const label = s.label === undefined ? "" : ` label="${encodeURIComponent(s.label)}"`;
      // ISSUE-48: size + DESIGN style ride the marker (v3) — encoded, so the
      // byte law survives: extract reads them back into the model.
      const w = s.size?.w === undefined ? "" : ` w="${s.size.w}"`;
      const h = s.size?.h === undefined ? "" : ` h="${s.size.h}"`;
      const stEnc = s.style === undefined ? "" : ` style="${encodeURIComponent(JSON.stringify(s.style))}"`;
      const pEnc = s.pos === undefined ? "" : ` pos="${encodeURIComponent(JSON.stringify(s.pos))}"`;
      const gEnc = s.grid === undefined ? "" : ` grid="${encodeURIComponent(JSON.stringify(s.grid))}"`;
      const bEnc = s.bp === undefined ? "" : ` bp="${encodeURIComponent(JSON.stringify(s.bp))}"`;
      // ISSUE-46: the binding rides the marker (the round-trip keeps it) and
      // the bound lists resolve FROM the collections before render
      const bindEnc = s.bind === undefined || Object.keys(s.bind).length === 0 ? "" : ` bind="${encodeURIComponent(JSON.stringify(s.bind))}"`;
      // the DESIGN style emits as deterministic inline styles on the section's
      // own tag: the right panel's per-element properties reach the page.
      const stl: string[] = [];
      if (s.size?.w !== undefined) stl.push(`width:${s.size.w}px`, "margin-inline:auto");
      if (s.size?.h !== undefined) stl.push(`height:${s.size.h}px`);
      if (s.pos) stl.push(s.style?.absolutized ? "position:absolute" : "position:relative", `left:${s.pos.x}px`, `top:${s.pos.y}px`);
      else if (s.style?.absolutized) stl.push("position:absolute", "left:0px", "top:0px");
      // B-2: grid placement — the section as a grid item of the slot's 12
      // tracks. Emitted ONLY when a placement is set, so a section without it
      // keeps its bytes (the stylesheet's `.nn-slot > *` default spans it full).
      if (s.grid) {
        if (s.grid.c !== undefined || s.grid.span !== undefined) stl.push(`grid-column:${s.grid.c ?? "auto"} / span ${s.grid.span ?? 12}`);
        if (s.grid.r !== undefined || s.grid.rspan !== undefined) stl.push(`grid-row:${s.grid.r ?? "auto"} / span ${s.grid.rspan ?? 1}`);
      }
      if (s.style?.align) stl.push(`text-align:${s.style.align}`);
      if (s.style?.valign) stl.push(`align-self:${s.style.valign}`);
      if (s.style?.width !== undefined) stl.push(`max-width:${s.style.width}px`, "margin-inline:auto");
      else if (s.style?.stretch) stl.push("max-width:100%", "margin-inline:auto");
      if (s.style?.padSides) {
        const ps = s.style.padSides;
        stl.push(`padding:${cssLen(ps.t)} ${cssLen(ps.r)} ${cssLen(ps.b)} ${cssLen(ps.l)}`);
      } else if (s.style?.pad !== undefined) stl.push(`padding:${cssLen(s.style.pad)}`);
      // ISSUE-43: the dock rides the margin-inline pair (a width must exist
      // for the margins to bite — a FULL span simply has nothing to dock)
      if (s.style?.dock === "left" && (s.style.width !== undefined || s.style.stretch)) stl.push("margin-left:0", "margin-right:auto");
      else if (s.style?.dock === "right" && (s.style.width !== undefined || s.style.stretch)) stl.push("margin-left:auto", "margin-right:0");
      else if (s.style?.dock === "center" && (s.style.width !== undefined || s.style.stretch)) stl.push("margin-inline:auto");
      if (s.style?.fontSize !== undefined) stl.push(`font-size:${s.style.fontSize}px`);
      if (s.style?.fontWeight !== undefined) stl.push(`font-weight:${s.style.fontWeight}`);
      if (s.style?.textColor) stl.push(`color:${s.style.textColor}`);
      if (s.style?.bg) stl.push(`background:${s.style.bg}`);
      if (s.style?.fontFamily) stl.push(`font-family:${s.style.fontFamily}`);
      if (s.style?.opacity !== undefined) stl.push(`opacity:${s.style.opacity / 100}`);
      if (s.style?.z !== undefined) stl.push(`z-index:${s.style.z}`);
      // the Wix-grade vocabulary — deterministic order, only when present.
      if (s.style?.lineHeight !== undefined) stl.push(`line-height:${s.style.lineHeight}`);
      if (s.style?.letterSpacing !== undefined) stl.push(`letter-spacing:${s.style.letterSpacing}px`);
      if (s.style?.textTransform) stl.push(`text-transform:${s.style.textTransform}`);
      if (s.style?.radiusCorners) {
        const c = s.style.radiusCorners;
        stl.push(`border-radius:${c.tl ?? 0}px ${c.tr ?? 0}px ${c.br ?? 0}px ${c.bl ?? 0}px`);
      } else if (s.style?.radius !== undefined) stl.push(`border-radius:${s.style.radius}px`);
      if (s.style?.borderSides) {
        const b = s.style.borderSides;
        stl.push(`border-width:${b.t ?? 0}px ${b.r ?? 0}px ${b.b ?? 0}px ${b.l ?? 0}px`);
        stl.push(`border-style:${s.style.borderStyle ?? "solid"}`);
        stl.push(`border-color:${s.style.borderColor ?? "currentColor"}`);
      } else if (s.style?.borderWidth) stl.push(`border:${s.style.borderWidth}px solid ${s.style.borderColor ?? "currentColor"}`);
      if (s.style?.shadow) {
        const sh = s.style.shadow;
        stl.push(`box-shadow:${sh.x ?? 0}px ${sh.y ?? 2}px ${sh.blur ?? 8}px ${sh.spread ?? 0}px ${sh.color ?? "rgba(0,0,0,.16)"}`);
      } else if (s.style?.shadowBlur) stl.push(`box-shadow:0 2px ${s.style.shadowBlur}px rgba(0,0,0,.16)`);
      if (s.style?.marginSides) {
        const m = s.style.marginSides;
        stl.push(`margin:${cssLen(m.t)} ${cssLen(m.r)} ${cssLen(m.b)} ${cssLen(m.l)}`);
      } else if (s.style?.margin !== undefined) stl.push(`margin-bottom:${cssLen(s.style.margin)}`);
      // ---- Wix Studio Layout & Sizing Parity emission ----
      if (s.style?.cssW !== undefined) stl.push(`width:${cssLen(s.style.cssW)}`);
      if (s.style?.cssH !== undefined) stl.push(`height:${cssLen(s.style.cssH)}`);
      if (s.style?.minW !== undefined) stl.push(`min-width:${cssLen(s.style.minW)}`);
      if (s.style?.maxW !== undefined) stl.push(`max-width:${cssLen(s.style.maxW)}`);
      if (s.style?.minH !== undefined) stl.push(`min-height:${cssLen(s.style.minH)}`);
      if (s.style?.maxH !== undefined) stl.push(`max-height:${cssLen(s.style.maxH)}`);
      if (s.style?.heightMode === "fit-screen") stl.push("min-height:100vh");
      else if (s.style?.heightMode === "auto") stl.push("height:auto");
      if (s.style?.responsive === "hug") stl.push("width:fit-content", "height:fit-content");
      else if (s.style?.responsive === "stretch") stl.push("width:100%");
      else if (s.style?.responsive === "scale") stl.push("aspect-ratio:auto");
      if (s.style?.aspectRatio) stl.push(`aspect-ratio:${s.style.aspectRatio}`);
      if (s.style?.posType === "sticky") {
        const off = s.style.pinOffset ?? 0;
        stl.push("position:sticky");
        if (s.style.pinEdge === "bottom") stl.push(`bottom:${off}px`);
        else if (s.style.pinEdge === "both") stl.push(`top:${off}px`, `bottom:${off}px`);
        else stl.push(`top:${off}px`);
      } else if (s.style?.posType === "pinned") {
        const off = s.style.pinOffset ?? 0;
        stl.push("position:fixed");
        if (s.style.pinEdge === "bottom") stl.push(`bottom:${off}px`);
        else stl.push(`top:${off}px`);
      }
      if (s.style?.overflow) stl.push(`overflow:${s.style.overflow}`);
      if (s.style?.fontMin !== undefined && s.style?.fontMax !== undefined) {
        stl.push(`font-size:clamp(${s.style.fontMin}px,2.5vw,${s.style.fontMax}px)`);
      }
      // ---- ISSUE-44 (Wix "Animations and Effects"): real CSS/DOM emission ----
      // The section root carries a deterministic scope, the inline knobs, and
      // the interaction attributes; the <style data-nn-fx> block below carries
      // the keyframes and rules. No panel-only state: what the inspector sets
      // is what the document plays. The Wix manual's control names are the
      // vocabulary: Entrance (Direction/Duration/Delay/Easing), Hover / Click
      // (Start/Reset/Toggle, Animated element, Expand..Color, Delay/Duration/
      // Easing/Scale/Angle/Distance/Direction), Scroll (In/Out, Direction/
      // Scale/Distance/Animation area), and Loop (+ Add under Loop; Adjust
      // Animation exposes Direction / Intensity / Duration / Repeat Delay /
      // Easing — https://support.wix.com/en/article/studio-editor-adding-a-loop-animation).
      // The manual states no numeric defaults, so the fallbacks below are the
      // engine's documented ones.
      const fx = s.style?.fx;
      const fxScope = `${slotId}-${s.kind}-${n}`;
      const fxVars: string[] = [];
      const fxCss: string[] = [];
      const fxAttrs: string[] = [];
      if (fx) {
        fxAttrs.push(`data-nn-fx-scope="${fxScope}"`);
        // Loop Animation: infinite repeats. CSS has no "repeat delay" for an
        // infinite animation, so one keyframe cycle is Duration + Repeat Delay
        // and the motion holds for the remainder (fxLoopKeyframes builds the
        // percentages from the two documented numbers).
        let loopKeyframes = "";
        let loopName = "";
        let loopTotal = 0;
        if (fx.loop) {
          const dur = fx.loop.duration ?? 2;
          const rep = fx.loop.repeatDelay ?? 0;
          const ease = fx.loop.easing ?? "linear";
          const amp = (fx.loop.intensity ?? 100) / 100;
          const dir = fx.loop.direction ?? (fx.loop.preset === "float" || fx.loop.preset === "bounce" ? 270 : 0);
          const dist = Math.round(16 * amp * 100) / 100;
          const angle = Math.round(4 * amp * 100) / 100;
          const scale = Math.round((1 + 0.06 * amp) * 1000) / 1000;
          const fade = Math.round((1 - 0.6 * amp) * 100) / 100;
          loopTotal = Math.round((dur + rep) * 1000) / 1000;
          const active = Math.round((dur / (dur + rep)) * 10000) / 100;
          loopName = `nn-loop-${fxScope}-${fx.loop.preset}`;
          fxVars.push(`--nn-loop-t:${loopTotal}s`, `--nn-loop-ease:${ease}`, `--nn-loop-dir:${dir}deg`, `--nn-loop-dist:${dist}px`, `--nn-loop-angle:${angle}deg`, `--nn-loop-scale:${scale}`, `--nn-loop-fade:${fade}`);
          fxAttrs.push(`data-nn-loop="${fx.loop.preset}"`);
          loopKeyframes = fxLoopKeyframes(loopName, fx.loop.preset, active);
        }
        const ent = fxEntranceOf(fx);
        let animParts = "";
        if (ent) {
          const dur = ent.duration ?? 0.7;
          const delay = ent.delay ?? 0;
          const ease = ent.easing ?? "ease-out";
          const dir = ent.direction ?? (ent.preset === "flip" ? 90 : ent.preset === "spin" ? 180 : 0);
          fxVars.push(`--nn-ent-d:${dur}s`, `--nn-ent-delay:${delay}s`, `--nn-ent-ease:${ease}`, `--nn-ent-dir:${dir}deg`);
          animParts = `nn-ent-${ent.preset} var(--nn-ent-d,.7s) var(--nn-ent-ease,ease-out) var(--nn-ent-delay,0s) both`;
          // a loop waits for the entrance to finish, then repeats forever: the
          // manual does not state the combination, and starting both at t=0
          // would let the infinite animation erase the one-shot entrance.
          if (loopName) animParts += `,${loopName} var(--nn-loop-t,${loopTotal}s) var(--nn-loop-ease,linear) ${Math.round((dur + delay) * 1000) / 1000}s infinite`;
        } else if (loopName) {
          animParts = `${loopName} var(--nn-loop-t,${loopTotal}s) var(--nn-loop-ease,linear) 0s infinite`;
        }
        if (animParts) {
          fxCss.push(`@media (prefers-reduced-motion: no-preference){${ent ? FX_ENTRANCE_CSS[ent.preset] : ""}${loopKeyframes}[data-nn-fx-scope="${fxScope}"]{animation:${animParts}}}`);
        }
        for (const [key, inter] of [["hover", fx.hover], ["click", fx.click]] as const) {
          if (!inter) continue;
          // hover and click own separate variable namespaces: one element may
          // combine both (the manual's limit), so sharing --nn-fx-* would make
          // the later interaction's duration/angle silently overwrite the
          // earlier one's on the same root.
          const p = key === "hover" ? "hv" : "cl";
          const dur = inter.duration ?? 0.3;
          const delay = inter.delay ?? 0;
          const ease = inter.easing ?? "ease-out";
          const scale = inter.scale !== undefined ? inter.scale / 100 : (inter.preset === "shrink" ? .95 : inter.preset === "expand" ? 1.05 : 1.04);
          const angle = inter.angle ?? 8;
          const dist = inter.distance ?? 16;
          const dir = inter.direction ?? 0;
          fxVars.push(`--nn-${p}-d:${dur}s`, `--nn-${p}-delay:${delay}s`, `--nn-${p}-ease:${ease}`, `--nn-${p}-scale:${scale}`, `--nn-${p}-angle:${angle}deg`, `--nn-${p}-dist:${dist}px`, `--nn-${p}-dir:${dir}deg`);
          const sel = fxTargetSel(inter);
          const targetBase = sel ? `[data-nn-fx-scope="${fxScope}"] ${sel}` : `[data-nn-fx-scope="${fxScope}"]`;
          const decls = fxInteractionDecls(inter, p);
          const transition = `transition:transform var(--nn-${p}-d,.3s) var(--nn-${p}-ease,ease-out) var(--nn-${p}-delay,0s),opacity var(--nn-${p}-d,.3s) var(--nn-${p}-ease,ease-out) var(--nn-${p}-delay,0s),background-color var(--nn-${p}-d,.3s) var(--nn-${p}-ease,ease-out) var(--nn-${p}-delay,0s)`;
          if (key === "hover") {
            const trigger = inter.trigger ?? "start";
            if (trigger === "reset") {
              fxCss.push(`${targetBase}{${transition};${decls}}`);
              fxCss.push(`${targetBase}:hover{transform:none;opacity:1;background-color:inherit}`);
            } else {
              if (inter.preset === "appear") fxCss.push(`${targetBase}{opacity:.3}`);
              fxCss.push(`${targetBase}{${transition}}`);
              fxCss.push(`${targetBase}:hover{${decls}}`);
            }
          } else {
            const mode = inter.trigger ?? "toggle";
            fxAttrs.push(`data-nn-click="${mode}"`);
            if (sel) fxAttrs.push(`data-nn-click-target="${sel}"`);
            if (inter.preset === "appear") fxCss.push(`${targetBase}:not(.nn-fx-on){opacity:.3}`);
            fxCss.push(`${targetBase}{${transition}}`);
            fxCss.push(`${targetBase}.nn-fx-on{${decls}}`);
          }
        }
        if (fx.reveal) {
          const rev = fx.reveal === true ? {} : fx.reveal;
          const type = rev.type ?? "in";
          const preset = rev.preset ?? "rise";
          const dur = rev.duration ?? 0.7;
          const delay = rev.delay ?? 0;
          const ease = rev.easing ?? "ease-out";
          const dist = rev.distance ?? (preset === "fade" ? 0 : preset === "slide" ? 32 : 24);
          const scale = rev.scale !== undefined ? rev.scale / 100 : (preset === "zoom" ? .92 : 1);
          const dir = rev.direction ?? 90;
          const area = rev.area ?? [0, 50];
          fxVars.push(`--nn-rev-d:${dur}s`, `--nn-rev-delay:${delay}s`, `--nn-rev-ease:${ease}`, `--nn-rev-dist:${dist}px`, `--nn-rev-scale:${scale}`, `--nn-rev-dir:${dir}deg`);
          fxAttrs.push("data-nn-reveal", `data-nn-rev-type="${type}"`, `data-nn-rev-area-a="${area[0]}"`, `data-nn-rev-area-b="${area[1]}"`);
          fxCss.push(`@media (prefers-reduced-motion: no-preference){[data-nn-fx-scope="${fxScope}"]{transition:opacity var(--nn-rev-d,.7s) var(--nn-rev-ease,ease-out) var(--nn-rev-delay,0s),transform var(--nn-rev-d,.7s) var(--nn-rev-ease,ease-out) var(--nn-rev-delay,0s)}.nn-rev-hidden[data-nn-fx-scope="${fxScope}"]{opacity:0;animation:none;transform:translate(calc(cos(var(--nn-rev-dir,90deg)) * var(--nn-rev-dist,24px)), calc(sin(var(--nn-rev-dir,90deg)) * var(--nn-rev-dist,24px))) scale(var(--nn-rev-scale,.92))}}`);
        }
      }
      const styleAttr = stl.length || fxVars.length ? ` style="${stl.concat(fxVars).join(";")}"` : "";
      const fxAttr = fxAttrs.length ? " " + fxAttrs.join(" ") : "";
      const fxStyleBlock = fxCss.length ? `<style data-nn-fx>${fxCss.join("")}</style>` : "";
      // the style lands on the citizen's own ROOT tag (one deterministic
      // injection point — the citizens stay untouched):
      // ISSUE-46: the bound list props render the collection's records —
      // edit a record, every bound section moves. Undefined values stringify
      // (the citizens esc() their text; a missing field is an empty one).
      // B-fix: a freshly-placed section carries NO props yet — render must
      // still see the citizen's defaults, or a props-less section crashes the
      // citizen (basics/text read d.tag off undefined). compose is the
      // defaults-then-overrides ground; extract reads the rendered values back.
      const __c = c as unknown as { defaults?: unknown };
      const __defs = typeof __c.defaults === "function" ? (__c.defaults as () => Record<string, unknown>)() : ((__c.defaults as Record<string, unknown> | undefined) ?? {});
      let effectiveProps = { ...__defs, ...(s.props ?? {}) };
      if (s.bind && collections) {
        const resolved: Record<string, unknown> = { ...s.props };
        for (const [prop, collName] of Object.entries(s.bind)) {
          const coll = collections.find((x) => x.name === collName);
          if (coll) {
            resolved[prop] = coll.records.map((r) => {
              const out: Record<string, string> = {};
              for (const [k, v] of Object.entries(r)) out[k] = String(v ?? "");
              return out;
            });
          }
        }
        effectiveProps = resolved as typeof s.props;
      }
      const inner0 = c.render(effectiveProps, variant);
      // ISSUE-41: a bound text style rides the ROOT tag's class — the
      // .nn-ts-<slug> rules cascade from there; the instance's own inline
      // overrides still win over the class
      const tsSlug = s.style?.ts ? tokenSlug(String(s.style.ts)) : null;
      // the first CONTENT tag (never the citizen's own <style> block)
      // ISSUE-40/per-bp LAYOUT: the scoped @media rule needs a target. The
      // marker id is per-kind-in-slot (two slots may each hold a hero-1), so
      // the ROOT id is the slot-scoped deterministic name the fx layer also
      // uses. It is injected only when a bp override exists, so a page with no
      // breakpoint edits keeps its exact bytes; a citizen that already carries
      // an id on its root is honoured (never a duplicate id attribute).
      const bpPresent = s.bp !== undefined && Object.values(s.bp).some((v) => v !== undefined);
      const rootTagRe = /(<(?:section|div|header|footer|nav|article|main|figure|aside|blockquote|p|h[1-6]|dl|ul|ol)\b)([^>]*)/;
      const firstTag = rootTagRe.exec(inner0);
      const existingRootId = firstTag ? /\sid="([^"]*)"/.exec(firstTag[2] ?? "")?.[1] : undefined;
      const bpScope = bpPresent ? (existingRootId ?? `${slotId}-${s.kind}-${n}`) : "";
      const bpIdAttr = bpScope && existingRootId === undefined ? ` id="${bpScope}"` : "";
      const inner = (styleAttr || tsSlug || fxAttr || bpIdAttr)
        ? inner0.replace(rootTagRe, (_m, tag: string, rest: string) => {
            let attrs = rest;
            if (tsSlug) {
              const cm = attrs.match(/\s*class="([^"]*)"/);
              if (cm) attrs = attrs.replace(cm[0], ` class="${cm[1]} nn-ts-${tsSlug}"`);
              else attrs = ` class="nn-ts-${tsSlug}"` + attrs;
            }
            return tag + bpIdAttr + (styleAttr ?? "") + attrs + fxAttr;
          })
        : inner0;
      // ISSUE-40: the per-breakpoint overrides emit as scoped @media blocks —
      // the section's marker id is the scope, deterministic and round-tripped.
      const bpCss: string[] = [];
      // full parity with the base style/size/pos emission — every field the
      // DESIGN group writes has an @media voice, or the row is a lie
      const bpStyle = (o: BpOverride | undefined): string[] => {
        const t: string[] = [];
        if (!o) return t;
        // Wix per-breakpoint LAYOUT, in the manual's own vocabulary. `display:
        // none` is the Hide action; `order` is the layout override for the
        // section's place inside the SAME parent (the slot's grid), never a
        // DOM move — the manual keeps DOM order structural across breakpoints.
        if (o.hidden) t.push("display:none");
        if (o.order !== undefined) t.push(`order:${o.order}`);
        if (o.align) t.push(`text-align:${o.align}`);
        if (o.valign) t.push(`align-self:${o.valign}`);
        if (o.width !== undefined) t.push(`max-width:${o.width}px`, "margin-inline:auto");
        if (o.padSides) {
          const ps = o.padSides;
          t.push(`padding:${cssLen(ps.t)} ${cssLen(ps.r)} ${cssLen(ps.b)} ${cssLen(ps.l)}`);
        } else if (o.pad !== undefined) t.push(`padding:${cssLen(o.pad)}`);
        if (o.fontSize !== undefined) t.push(`font-size:${o.fontSize}px`);
        if (o.fontWeight !== undefined) t.push(`font-weight:${o.fontWeight}`);
        if (o.textColor) t.push(`color:${o.textColor}`);
        if (o.bg) t.push(`background:${o.bg}`);
        if (o.fontFamily) t.push(`font-family:${o.fontFamily}`);
        if (o.borderSides) {
          const b = o.borderSides;
          t.push(`border-width:${b.t ?? 0}px ${b.r ?? 0}px ${b.b ?? 0}px ${b.l ?? 0}px`);
          t.push(`border-style:${o.borderStyle ?? "solid"}`);
          t.push(`border-color:${o.borderColor ?? "currentColor"}`);
        } else if (o.borderWidth) t.push(`border:${o.borderWidth}px solid ${o.borderColor ?? "currentColor"}`);
        if (o.radiusCorners) {
          const c = o.radiusCorners;
          t.push(`border-radius:${c.tl ?? 0}px ${c.tr ?? 0}px ${c.br ?? 0}px ${c.bl ?? 0}px`);
        } else if (o.radius !== undefined) t.push(`border-radius:${o.radius}px`);
        if (o.shadow) {
          const sh = o.shadow;
          t.push(`box-shadow:${sh.x ?? 0}px ${sh.y ?? 2}px ${sh.blur ?? 8}px ${sh.spread ?? 0}px ${sh.color ?? "rgba(0,0,0,.16)"}`);
        } else if (o.shadowBlur) t.push(`box-shadow:0 2px ${o.shadowBlur}px rgba(0,0,0,.16)`);
        if (o.lineHeight !== undefined) t.push(`line-height:${o.lineHeight}`);
        if (o.letterSpacing !== undefined) t.push(`letter-spacing:${o.letterSpacing}px`);
        if (o.textTransform) t.push(`text-transform:${o.textTransform}`);
        if (o.opacity !== undefined) t.push(`opacity:${o.opacity / 100}`);
        if (o.z !== undefined) t.push(`z-index:${o.z}`);
        if (o.marginSides) {
          const m = o.marginSides;
          t.push(`margin:${cssLen(m.t)} ${cssLen(m.r)} ${cssLen(m.b)} ${cssLen(m.l)}`);
        } else if (o.margin !== undefined) t.push(`margin-bottom:${cssLen(o.margin)}`);
        if (o.cssW !== undefined) t.push(`width:${cssLen(o.cssW)}`);
        if (o.cssH !== undefined) t.push(`height:${cssLen(o.cssH)}`);
        if (o.minW !== undefined) t.push(`min-width:${cssLen(o.minW)}`);
        if (o.maxW !== undefined) t.push(`max-width:${cssLen(o.maxW)}`);
        if (o.minH !== undefined) t.push(`min-height:${cssLen(o.minH)}`);
        if (o.maxH !== undefined) t.push(`max-height:${cssLen(o.maxH)}`);
        if (o.heightMode === "fit-screen") t.push("min-height:100vh");
        else if (o.heightMode === "auto") t.push("height:auto");
        if (o.responsive === "hug") t.push("width:fit-content", "height:fit-content");
        else if (o.responsive === "stretch") t.push("width:100%");
        if (o.aspectRatio) t.push(`aspect-ratio:${o.aspectRatio}`);
        if (o.posType === "sticky") {
          const off = o.pinOffset ?? 0;
          t.push("position:sticky");
          if (o.pinEdge === "bottom") t.push(`bottom:${off}px`);
          else if (o.pinEdge === "both") t.push(`top:${off}px`, `bottom:${off}px`);
          else t.push(`top:${off}px`);
        } else if (o.posType === "pinned") {
          const off = o.pinOffset ?? 0;
          t.push("position:fixed");
          if (o.pinEdge === "bottom") t.push(`bottom:${off}px`);
          else t.push(`top:${off}px`);
        }
        if (o.overflow) t.push(`overflow:${o.overflow}`);
        if (o.fontMin !== undefined && o.fontMax !== undefined) {
          t.push(`font-size:clamp(${o.fontMin}px,2.5vw,${o.fontMax}px)`);
        }
        if (o.size?.w !== undefined) t.push(`width:${o.size.w}px`, "margin-inline:auto");
        if (o.size?.h !== undefined) t.push(`height:${o.size.h}px`);
        if (o.pos) t.push("position:relative", `left:${o.pos.x ?? 0}px`, `top:${o.pos.y ?? 0}px`);
        if (o.grid) {
          if (o.grid.c !== undefined || o.grid.span !== undefined) t.push(`grid-column:${o.grid.c ?? "auto"} / span ${o.grid.span ?? 12}`);
          if (o.grid.r !== undefined || o.grid.rspan !== undefined) t.push(`grid-row:${o.grid.r ?? "auto"} / span ${o.grid.rspan ?? 1}`);
        }
        return t;
      };
      const mkBp = (o: BpOverride | undefined, px: number): string => {
        const decls = bpStyle(o);
        // bpScope is the id the root actually carries (injected above); the
        // old `#kind-n` selector had no matching element and was inert.
        return decls.length && bpScope ? `@media (max-width:${px}px){#${bpScope}{${decls.join(";")}}}` : "";
      };
      // WIX-BP: each override rides its breakpoint's OWN max-width, not the
      // device toggle's preview width. "Tablet: 751px - 1000px" → max-width
      // 1000; "Mobile: 320px - 750px" → max-width 750; an additional
      // breakpoint at its own bound. Largest bound FIRST, so the manual's
      // cascade holds: a smaller breakpoint's later rule wins, and a larger
      // breakpoint's rule still covers every smaller viewport.
      for (const bp of overrideBps) {
        const css = mkBp(s.bp?.[bp.id], bp.max);
        if (css) bpCss.push(css);
      }
      const bpBlock = bpCss.length ? `<style>${bpCss.join("")}</style>` : "";
      return `<!--nn-section:${s.kind}:${variant}:id="${s.kind}-${n}"${label}${w}${h}${stEnc}${pEnc}${gEnc}${bEnc}${bindEnc}-->\n${bpBlock}${fxStyleBlock}${inner}\n<!--/nn-section-->`;
    })
    .filter((x): x is string => x !== null)
    .join("\n");
}

/** JSON-LD inside a <script> must not be able to close the element: every "<"
 *  becomes the JSON escape \u003c — still the same parsed value (the round trip
 *  reads data-seo, not the script), never a parser breakout. */
const jsonLdBytes = (m: Record<string, unknown>): string => JSON.stringify(m).replace(/</g, "\\u003c");

/** THE SEO HEAD — the Wix manual's per-page tags, emitted from the model.
 *  Order is fixed and only-present-fields emit, so composition stays
 *  deterministic. Defaults follow the manual's cascade:
 *    og:title ← the title tag; og:description ← the meta description;
 *    og:image ← none; og:type always 'Website'; og:url ← the page URL
 *    (the canonical); og:site_name ← the site name. x:* ← the og:* values.
 *  (https://support.wix.com/en/article/understanding-your-pages-default-seo-settings,
 *   https://support.wix.com/en/article/customizing-the-social-share-settings-for-your-sites-pages) */
function seoHead(model: PageModel): string {
  const seo = model.seo;
  const lines: string[] = [];
  if (seo?.index === false) lines.push('<meta name="robots" content="noindex">');
  if (seo?.canonical) lines.push(`<link rel="canonical" href="${esc(seo.canonical)}">`);
  const social = seo?.social;
  const ogTitle = social?.title ?? model.title;
  const ogDescription = social?.description ?? model.description;
  const ogImage = social?.image;
  const ogUrl = social?.url ?? seo?.canonical;
  if (ogTitle) lines.push(`<meta property="og:title" content="${esc(ogTitle)}">`);
  lines.push('<meta property="og:type" content="Website">');
  if (ogUrl) lines.push(`<meta property="og:url" content="${esc(ogUrl)}">`);
  if (ogDescription) lines.push(`<meta property="og:description" content="${esc(ogDescription)}">`);
  if (ogImage) lines.push(`<meta property="og:image" content="${esc(ogImage)}">`);
  if (social?.siteName) lines.push(`<meta property="og:site_name" content="${esc(social.siteName)}">`);
  const x = social?.x;
  if (x) {
    // the manual's 'Select card size' control is Large/Small; the values are
    // emitted literally (the manual names the control, not a meta token)
    if (x.card) lines.push(`<meta name="x:card" content="${esc(x.card)}">`);
    const xTitle = x.title ?? ogTitle;
    const xDescription = x.description ?? ogDescription;
    const xImage = x.image ?? ogImage;
    if (xTitle) lines.push(`<meta name="x:title" content="${esc(xTitle)}">`);
    if (xDescription) lines.push(`<meta name="x:description" content="${esc(xDescription)}">`);
    if (xImage) lines.push(`<meta name="x:image" content="${esc(xImage)}">`);
  }
  // Additional Tags — the manual: <meta>/<link> only, up to 10 (the door
  // refuses more and refuses the tags Wix itself creates).
  for (const tag of seo?.tags ?? []) {
    lines.push(tag.type === "meta"
      ? `<meta name="${esc(tag.name)}" content="${esc(tag.content)}">`
      : `<link rel="${esc(tag.rel)}" href="${esc(tag.href)}">`);
  }
  // Structured Data Markup — JSON-LD, up to 5 markups per page.
  for (const markup of seo?.jsonLd ?? []) {
    lines.push(`<script type="application/ld+json">${jsonLdBytes(markup)}</script>`);
  }
  return lines.length ? lines.join("\n") + "\n" : "";
}

/** One custom-code block. The marker names the snippet so extract can rebuild
 *  the model exactly; the code between the markers is the author's verbatim
 *  bytes (no escaping, no rewriting — Wix's snippet is the author's own).
 *  `name` is URL-encoded because it is user text and the marker is one line. */
const customBlock = (c: CustomCode): string =>
  `<!--nn-custom placement="${c.placement}" name="${encodeURIComponent(c.name)}" category="${c.category}"-->\n${c.code}\n<!--/nn-custom-->`;

/** The snippets for one of the manual's three placements, in author order. */
const customBlocks = (custom: CustomCode[] | undefined, placement: CustomPlacement): string =>
  (custom ?? []).filter((c) => c.placement === placement).map(customBlock).join("\n");

// ---- site-wide custom code (Wix: "Add Code to Pages") ----------------------
//
// A site snippet is emitted by compose, never stored on the page model: the
// page registry and the publish plan are site metadata, and so is this list.
// The marker differs from the page marker (`nn-site-custom`) so extractPage
// strips it BEFORE parsing — a published page re-read into the editor must
// not absorb the site's code into its own model (that would duplicate it on
// the next publish and make the snippet look page-owned).

/** The context a site-wide snippet needs to be emitted for one page. */
export interface SiteCustomContext {
  /** "home" or a registry page name — the page these bytes are for. */
  pageName: string;
  custom: readonly SiteCustomCode[];
}

/** One site-level snippet's marker + emitted bytes. `each-page-view` (and the
 *  page-level list) keeps the author's bytes VERBATIM. `once-per-visit` must
 *  change the bytes: a static page cannot know it is a repeat view, so the
 *  snippet's executable parts are made inert and a guard re-injects them only
 *  on the visit's first page view (sessionStorage — the browser's visit
 *  boundary). Declarative parts (meta/link/style) carry no execution and are
 *  emitted verbatim on every page either way. */
const siteCustomBlock = (c: SiteCustomCode): string => {
  const id = siteCustomId(c);
  const content = c.scope === "all-pages" && c.load === "once-per-visit"
    ? oncePerVisitCode(c)
    : c.code;
  const loadAttr = c.load === undefined ? "" : ` load="${c.load}"`;
  const pagesAttr = c.scope === "specific-pages"
    ? ` pages="${encodeURIComponent(JSON.stringify(c.pages ?? []))}"`
    : "";
  return `<!--nn-site-custom placement="${c.placement}" name="${encodeURIComponent(c.name)}" category="${c.category}" scope="${c.scope}"${loadAttr}${pagesAttr} id="${id}"-->\n${content}\n<!--/nn-site-custom-->`;
};

interface ScriptPart {
  attrs: string;
  body: string;
}

/** Split a snippet into its <script> elements and the declarative remainder.
 *  A script body cannot contain `</script>` in valid HTML, so the match is
 *  exact for real snippets; comments and text around the scripts stay in the
 *  remainder. */
function splitScripts(code: string): { scripts: ScriptPart[]; rest: string } {
  const scripts: ScriptPart[] = [];
  const rest = code.replace(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi, (_m, attrs: string, body: string) => {
    scripts.push({ attrs: attrs.trim(), body });
    return "";
  });
  return { scripts, rest };
}

const attrValue = (attrs: string, name: string): string | null => {
  const m = new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(attrs);
  return m ? (m[1] ?? m[2] ?? m[3] ?? "") : null;
};

/** The once-per-visit form: each executable <script> becomes an inert
 *  `type="text/plain"` placeholder, and one guard (at the snippet's own
 *  position) recreates the real scripts only when this visit has not run the
 *  snippet yet. The guard's identity is the snippet id, so the same snippet
 *  on page 2 of a visit is skipped while page 1's ran it. */
function oncePerVisitCode(c: SiteCustomCode): string {
  const id = siteCustomId(c);
  const { scripts, rest } = splitScripts(c.code);
  if (scripts.length === 0) return c.code; // declarative code: nothing to gate
  const inert = scripts.map((s, i) => {
    const originalId = attrValue(s.attrs, "id");
    const originalType = attrValue(s.attrs, "type");
    const attrs = s.attrs.replace(/(?:^|\s)(?:id|type)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "").trim();
    const idAttr = originalId === null ? "" : ` data-nn-once-id="${esc(originalId)}"`;
    const typeAttr = originalType === null || originalType.toLowerCase() === "text/javascript"
      ? ""
      : ` data-nn-once-type="${esc(originalType)}"`;
    return `<script type="text/plain"${attrs ? " " + attrs : ""}${idAttr}${typeAttr} data-nn-once-src="${id}:${i}">${s.body}</script>`;
  }).join("\n");
  const guard = `<script data-nn-once="${id}">(function(){var k="nn-custom:${id}";try{if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,"1")}catch(e){}` +
    `var l=document.querySelectorAll('script[data-nn-once-src^="${id}:"]');` +
    `for(var i=0;i<l.length;i++){var o=l[i],s=document.createElement("script");` +
    `for(var j=0;j<o.attributes.length;j++){var a=o.attributes[j];if(a.name==="type"||a.name.indexOf("data-nn-once")===0)continue;s.setAttribute(a.name,a.value)}` +
    `var tid=o.getAttribute("data-nn-once-id"),tt=o.getAttribute("data-nn-once-type");` +
    `if(tid)s.id=tid;if(tt)s.type=tt;else if(s.src)s.async=false;s.text=o.text;o.parentNode.insertBefore(s,o.nextSibling)}})();</script>`;
  return `${guard}\n${inert}${rest ? "\n" + rest.trim() : ""}`;
}

/** The site snippets for one placement, in registry order — already filtered
 *  to the pages they apply to. */
const siteCustomBlocks = (site: SiteCustomContext | undefined, placement: CustomPlacement): string => {
  if (!site) return "";
  const pageName = site.pageName;
  return site.custom
    .filter((c) => c.placement === placement && siteCustomAppliesTo(c, pageName))
    .map(siteCustomBlock)
    .join("\n");
};

export function composePage(model: PageModel, lookup: CitizenLookup, site?: SiteCustomContext): string {
  const themeName = model.theme ?? "beauty";
  const t = THEMES[themeName] ?? THEMES.beauty!;
  const vars = (set: WorldPalette) =>
    Object.entries(set).map(([k, v]) => `--${k}:${v}`).join(";");
  // PKG-030: the Role editor's override — merged after the world's light vars
  // in :root (last write wins), so a role recolor re-skins the page without
  // touching the nine-world registry. An entry equal to the world's own value
  // is no override at all — dropped, so the byte law survives the extract
  // side's diff (extract can only recover what differs from the world).
  const overrides = model.palette
    ? Object.entries(model.palette)
      .filter(([k, v]) =>
        k in t.light && v !== t.light[k as keyof WorldPalette]
      )
      .map(([k, v]) => `--${k}:${v}`)
    : [];
  // ISSUE-41: the design tokens. The swatches become --sw-* vars beside the
  // palette overrides; the text styles become .nn-ts-* classes emitted AFTER
  // every citizen's own <style> (end of body) — at equal specificity the last
  // rule wins, so a token beats a citizen's default and loses to the
  // instance's inline overrides. The source of truth rides data-design.
  const design = model.design;
  const swatchVars = design?.swatches?.length
    ? design.swatches.map((s) => `--sw-${tokenSlug(s.name)}:${s.color}`).join(";")
    : "";
  // ISSUE-44 (Wix Animations and Effects): the per-section CSS (entrance
  // keyframes, hover :hover rules, click .nn-fx-on rules, scroll hidden state)
  // is emitted beside each section root. This page-level block is only the
  // runtime: the IntersectionObserver that toggles the reveal class and the
  // delegated click handler that toggles .nn-fx-on. The document-king law
  // holds — the reveal hides NOTHING until this script runs, and reduced-
  // motion users never see the hidden state (its CSS lives in a
  // prefers-reduced-motion: no-preference block).
  const slotsForFx = Object.values(model.slots).flat();
  const anyClick = slotsForFx.some((s) => s.style?.fx?.click !== undefined);
  const anyReveal = slotsForFx.some((s) => s.style?.fx?.reveal !== undefined);
  const fxScript = anyClick || anyReveal
    ? `<script data-nn-fx>(function(){` +
      (anyReveal
        ? `var els=[].slice.call(document.querySelectorAll("[data-nn-reveal]"));` +
          `if(els.length&&("IntersectionObserver" in window)){els.forEach(function(el){el.classList.add("nn-rev-hidden");var type=el.getAttribute("data-nn-rev-type")||"in";var a=parseFloat(el.getAttribute("data-nn-rev-area-a")||"0")||0;var b=parseFloat(el.getAttribute("data-nn-rev-area-b")||"50");b=(b===b)?b:50;var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.remove("nn-rev-hidden")}else if(type==="out"){en.target.classList.add("nn-rev-hidden")}})},{rootMargin:"-"+(100-b)+"% 0px -"+a+"% 0px",threshold:0});io.observe(el)})}`
        : "") +
      (anyClick
        ? `document.addEventListener("click",function(e){var root=e.target&&e.target.closest?e.target.closest("[data-nn-click]"):null;if(!root)return;var mode=root.getAttribute("data-nn-click");var sel=root.getAttribute("data-nn-click-target")||"";var target=sel?root.querySelector(sel):root;if(!target)return;if(mode==="toggle")target.classList.toggle("nn-fx-on");else if(mode==="start")target.classList.add("nn-fx-on");else if(mode==="reset")target.classList.remove("nn-fx-on")});`
        : "") +
      `})();</script>`
    : "";
  const tsBlock = design?.textStyles?.length
    ? "<style data-nn-ts>" + design.textStyles.map((tk) => {
        const decls: string[] = [];
        if (tk.fontFamily) decls.push(`font-family:${tk.fontFamily}`);
        if (tk.fontSize !== undefined) decls.push(`font-size:${tk.fontSize}px`);
        if (tk.fontWeight !== undefined) decls.push(`font-weight:${tk.fontWeight}`);
        if (tk.textColor) decls.push(`color:${tk.textColor}`);
        if (tk.lineHeight !== undefined) decls.push(`line-height:${tk.lineHeight}`);
        if (!decls.length) return "";
        const slug = tokenSlug(tk.name);
        // the ROOT only: the citizens keep their craft (their own typography
        // rules win), the token is the default layer the root's text and
        // inheriting children follow, and the instance's inline overrides
        // always beat the class
        return `.nn-ts-${slug}{${decls.join(";")}}`;
      }).filter(Boolean).join("") + "</style>"
    : "";
  const tierRules = (Object.entries(MEDIA_TIERS) as Array<[string, number]>)
    .map(([_tier, px], i) => `@media (max-width:${px}px){.nn-page{--nn-pad:${18 - i * 2}px}}`)
    .join("\n");
  const layout = GRID[model.layout] ?? GRID.single;
  // The custom-code placements (Wix: Head / Body – start / Body – end). Each
  // block is emitted at its real position, so the browser can execute it:
  // head snippets just before </head>; body-start right after <body>; body-end
  // last, where the manual recommends third-party scripts ("Place third-party
  // scripts at the end of the code body" — so site content is not blocked).
  // Nothing is emitted when the page carries no snippet at that placement, so
  // a page without custom code keeps its exact bytes. The page's own snippets
  // come first, then the site's applicable ones — each list keeps author order.
  const customAt = (placement: CustomPlacement): string =>
    [customBlocks(model.custom, placement), siteCustomBlocks(site, placement)].filter(Boolean).join("\n");
  const customHead = customAt("head");
  const customBodyStart = customAt("body-start");
  const customBodyEnd = customAt("body-end");
  // WIX-BP: the non-desktop breakpoints every section's override layer emits
  // against — the two built-ins plus the page's additional breakpoints, largest
  // bound first (the cascade order). Computed once, shared by every slot.
  const overrideBps = overrideBreakpoints(model.breakpoints);

  const slotHtml = (id: SlotId) => {
    const inner = renderSections(model.slots[id], lookup, model.collections, id, overrideBps);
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
<html lang="en" data-theme-domain="${esc(themeName)}" data-layout="${model.layout}"${design && (design.textStyles?.length || design.swatches?.length) ? ` data-design="${encodeURIComponent(JSON.stringify(design))}"` : ""}${model.collections?.length ? ` data-collections="${encodeURIComponent(JSON.stringify(model.collections))}"` : ""}${model.breakpoints?.length ? ` data-breakpoints="${encodeURIComponent(JSON.stringify(model.breakpoints))}"` : ""}${model.seo && Object.keys(model.seo).length ? ` data-seo="${encodeURIComponent(JSON.stringify(model.seo))}"` : ""}>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(model.title)}</title>
${model.description ? `<meta name="description" content="${esc(model.description)}">\n` : ""}${seoHead(model)}<meta name="theme-color" content="${t.light.paper}">
<style>
@layer nn-page {
  :root {
    color-scheme: light;
    ${vars(t.light)}${overrides.length ? ";" + overrides.join(";") : ""}${swatchVars ? ";" + swatchVars : ""}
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
  .nn-slot { min-width: 0; position: relative; display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); } /* ISSUE-38: the containing block for the absolutized. B-2: the slot IS the 12-track canvas. */
  .nn-slot > * { grid-column: 1 / -1; min-width: 0; } /* B-2: a section spans all 12 tracks unless it carries a grid placement (an inline grid-column beats this rule) */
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
${customHead ? customHead + "\n" : ""}</head>
<body>
${customBodyStart ? customBodyStart + "\n" : ""}<div class="nn-page">
${header}
${shell}
${footer}
</div>
${tsBlock}${fxScript}${slotsForFx.some(s => s.kind === "canon" && !s.hidden) ? `<script data-canon-sizing>${canonFrameSizingScript}</script>` : ""}${customBodyEnd ? "\n" + customBodyEnd : ""}
</body>
</html>
`;
}

/**
 * A section marker, read by name. The head is `kind:variant[:id="…"]` followed by
 * a chain of ` name="value"` attributes in any order; the body follows on the next
 * line. Emit order and read order are deliberately not coupled.
 */
const MARKER_RE = /<!--nn-section:([a-z-]+):([a-z-]*)(?::id="([^"]*)")?((?: [a-z]+="[^"]*")*)-->\n([\s\S]*?)\n<!--\/nn-section-->/g;

/** The marker attributes that carry a section field as encoded JSON: attribute → field. */
const MARKER_ATTRIBUTES = [["style", "style"], ["pos", "pos"], ["grid", "grid"], ["bp", "bp"], ["bind", "bind"]] as const;

/**
 * The attributes of one marker head, by name. A repeated attribute is corrupt: it
 * is dropped and never guessed at — it costs that attribute, never the section,
 * the same policy a corrupt JSON token already has.
 */
function markerAttributes(head: string): Map<string, string> {
  const attrs = new Map<string, string>();
  const repeated = new Set<string>();
  for (const attribute of head.matchAll(/ ([a-z]+)="([^"]*)"/g)) {
    const name = attribute[1] ?? "";
    if (attrs.has(name)) repeated.add(name);
    else attrs.set(name, attribute[2] ?? "");
  }
  for (const name of repeated) attrs.delete(name);
  return attrs;
}

/** A marker value that must be a whole number of pixels, or absent. */
function wholeNumber(value: string | undefined): string | undefined {
  return value !== undefined && /^\d+$/.test(value) ? value : undefined;
}

export function extractPage(html: string, lookup: CitizenLookup, slug?: string): PageModel {
  // SITE-WIDE custom code (Wix's "All pages" / "Choose specific pages") is
  // site state, never page state: strip its blocks first so a published page
  // re-read into the editor cannot absorb the site's code into its own model
  // (which would duplicate it on the next publish and misreport its owner).
  // The site registry is the source of truth; compose re-applies it by page.
  let doc = html.replace(/<!--nn-site-custom [\s\S]*?-->\n?[\s\S]*?\n?<!--\/nn-site-custom-->/g, "");
  // ISSUE-47/ISSUE-custom: the author's own code snippets. Extract them FIRST
  // and remove their blocks from the document before anything else is parsed:
  // a snippet is arbitrary code and may contain text that looks like a slot or
  // section marker; stripping it keeps the model's structure the engine's own.
  const customs: CustomCode[] = [];
  const customMarkerRe = /<!--nn-custom placement="([a-z-]+)" name="([^"]*)" category="([a-z]+)"-->\n([\s\S]*?)\n<!--\/nn-custom-->/g;
  doc = doc.replace(customMarkerRe, (_whole, placement: string, nameEnc: string, category: string, code: string) => {
    const pl = placement as CustomPlacement;
    const cat = category as CustomCategory;
    if ((pl === "head" || pl === "body-start" || pl === "body-end") &&
        (cat === "essential" || cat === "marketing" || cat === "analytic" || cat === "functional")) {
      customs.push({ name: decodeURIComponent(nameEnc), code, placement: pl, category: cat });
    }
    return "";
  });
  // Legacy (ISSUE-47) markers from pages composed before the Wix dialog shape:
  // a head block is a Head snippet, a body block a Body – end snippet. Read
  // after the new blocks are gone, so code inside them can never fake one.
  const legacyHeadRe = /<!--nn-head-->\n?([\s\S]*?)\n?<!--\/nn-head-->/;
  const legacyBodyRe = /<!--nn-body-->\n?([\s\S]*?)\n?<!--\/nn-body-->/;
  const legacyHead = doc.match(legacyHeadRe)?.[1];
  if (legacyHead !== undefined) {
    customs.push({ name: "Custom head code", code: legacyHead, placement: "head", category: "essential" });
    doc = doc.replace(legacyHeadRe, "");
  }
  const legacyBody = doc.match(legacyBodyRe)?.[1];
  if (legacyBody !== undefined) {
    customs.push({ name: "Custom body code", code: legacyBody, placement: "body-end", category: "essential" });
    doc = doc.replace(legacyBodyRe, "");
  }
  const custom: PageModel["custom"] = customs.length ? customs : undefined;

  const title = unesc(doc.match(/<title>([^<]*)<\/title>/)?.[1] ?? "");
  // PKG-029: the page's own identity survives the round trip — the meta
  // description is recovered when the bytes carry it (compose only ever
  // emits it for a non-empty description, so absent stays absent)
  const descRaw = doc.match(/<meta name="description" content="([^"]*)">/)?.[1];
  const theme = doc.match(/data-theme-domain="([a-z]+)"/)?.[1];
  const layout = (doc.match(/data-layout="([a-z-]+)"/)?.[1] ?? "single") as PageModel["layout"];
  let design: PageModel["design"] = undefined;
  // ISSUE-46: the collections ride the html tag beside the design
  let collections: PageModel["collections"] = undefined;
  const collRaw = doc.match(/ data-collections="([^"]*)"/)?.[1];
  if (collRaw) {
    try { collections = JSON.parse(decodeURIComponent(collRaw)) as PageModel["collections"]; } catch { /* corrupt is absent */ }
  }
  // WIX-BP: the author's additional breakpoints ride the html tag beside the
  // collections — the built-ins are implicit, only the added ones are stored.
  let breakpoints: PageModel["breakpoints"] = undefined;
  const bpRaw = doc.match(/ data-breakpoints="([^"]*)"/)?.[1];
  if (bpRaw) {
    try { breakpoints = JSON.parse(decodeURIComponent(bpRaw)) as PageModel["breakpoints"]; } catch { /* corrupt is absent — the author can re-add it */ }
  }
  const designRaw = doc.match(/ data-design="([^"]*)"/)?.[1];
  if (designRaw) {
    try { design = JSON.parse(decodeURIComponent(designRaw)) as PageModel["design"]; } catch { /* corrupt is absent — the tokens are a loss the author can rebuild */ }
  }
  // SEO: the panel's own fields ride the html tag beside the design — the
  // head tags are their emission, the marker is their source of truth. A
  // derived og:title/og:type is never recovered as an author field, so the
  // byte law stays exact.
  let seo: PageModel["seo"] = undefined;
  const seoRaw = doc.match(/ data-seo="([^"]*)"/)?.[1];
  if (seoRaw) {
    try { seo = JSON.parse(decodeURIComponent(seoRaw)) as PageModel["seo"]; } catch { /* corrupt is absent — the author can re-enter it */ }
  }
  // PKG-030: the Role editor's override is recovered by diffing the :root
  // block against the world's own light palette — compose only ever merges
  // what differs, so the diff is exact and the byte law round-trips.
  const t = THEMES[theme ?? "beauty"] ?? THEMES.beauty!;
  const palette: Record<string, string> = {};
  const rootBlock = doc.match(/:root\s*\{([^}]*)\}/)?.[1] ?? "";
  for (const m of rootBlock.matchAll(/--([a-z-]+):([^;}\n]+)/g)) {
    const key = m[1] ?? "";
    const value = (m[2] ?? "").trim();
    if (key in t.light && value !== t.light[key as keyof WorldPalette]) palette[key] = value;
  }
  const slots: Partial<Record<SlotId, SectionInstance[]>> = {};
  for (const id of SLOT_IDS) {
    const region = doc.match(new RegExp(`<!--nn-slot:${id}-->([\\s\\S]*?)<!--/nn-slot:${id}-->`))?.[1];
    if (region === undefined) continue;
    const sections: SectionInstance[] = [];
    // marker v2 with optional legacy: v2 carries :id="…" and named attributes
    // (label, w, h, style, pos, grid, bp, bind); the legacy 3-part form
    // (kind:variant only) still extracts — id/label simply absent.
    // The attributes are read BY NAME, in any order, so emit order and read
    // order are not coupled, and an attribute this engine does not know is
    // ignored instead of costing the section. A corrupt attribute — repeated,
    // or a w or h that is not a whole number — is dropped like any corrupt
    // token: it costs that attribute, never the section. (Until 2026-12-02 a
    // fixed-order regex refused the whole marker, and the section was lost.)
    for (const m of region.matchAll(MARKER_RE)) {
      const kind = m[1] ?? "";
      const variant = m[2] || undefined;
      const id = m[3] || undefined;
      const attrs = markerAttributes(m[4] ?? "");
      const wEnc = wholeNumber(attrs.get("w"));
      const hEnc = wholeNumber(attrs.get("h"));
      const labelEnc = attrs.get("label");
      const inner = m[5] ?? "";
      const props = lookup(kind).extract(inner, slug);
      // ISSUE-48: size + style ride the marker back into the model — the byte
      // law holds because compose emits exactly what extract reads.
      const carried: Record<string, unknown> = {};
      if (wEnc !== undefined || hEnc !== undefined) {
        carried.size = { ...(wEnc !== undefined ? { w: Number(wEnc) } : {}), ...(hEnc !== undefined ? { h: Number(hEnc) } : {}) };
      }
      for (const [attribute, field] of MARKER_ATTRIBUTES) {
        const encoded = attrs.get(attribute);
        if (encoded === undefined) continue;
        try { carried[field] = JSON.parse(decodeURIComponent(encoded)); } catch { /* a corrupt token is dropped, never composed */ }
      }
      // legacy markers keep the exact legacy shape — no undefined keys synthesized
      if (id === undefined && labelEnc === undefined && Object.keys(carried).length === 0) {
        sections.push(variant ? { kind, variant, props } : { kind, props });
      } else {
        sections.push({
          kind,
          ...(variant ? { variant } : {}),
          ...(id !== undefined ? { id } : {}),
          ...(labelEnc !== undefined ? { label: decodeURIComponent(labelEnc) } : {}),
          ...carried,
          props,
        });
      }
    }
    slots[id] = sections;
  }
  return {
    title,
    ...(descRaw !== undefined ? { description: unesc(descRaw) } : {}),
    ...(seo && Object.keys(seo).length ? { seo } : {}),
    ...(Object.keys(palette).length ? { palette } : {}),
    ...(design && (design.textStyles?.length || design.swatches?.length) ? { design } : {}),
    ...(custom?.length ? { custom } : {}),
    ...(collections?.length ? { collections } : {}),
    ...(breakpoints?.length ? { breakpoints } : {}),
    theme,
    layout,
    slots,
  };
}

function unesc(s: string): string {
  return s.split("&"+"quot;").join('"').split("&"+"lt;").join("<").split("&"+"gt;").join(">").split("&"+"amp;").join("&");
}
