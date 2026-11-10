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
    /** ISSUE-44: the motion — a load entrance and/or a scroll reveal. A
     * base-layer choice (not per-bp); the reveal hides NOTHING until script
     * runs (the document-king law: meaning never depends on it). */
    fx?: { entrance?: "rise" | "fade" | "zoom"; reveal?: true };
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
  /** ISSUE-40: per-breakpoint style overrides — the device toggles switch
   * the editing context; edits on tablet/mobile land here. FULL PARITY with
   * style (plus the freeform size/pos): a design row that writes a field the
   * bp layer cannot emit is the writer's lie, the silent kind. compose emits
   * scoped @media blocks at the device toggles' own widths. */
  bp?: {
    tablet?: BpOverride;
    mobile?: BpOverride;
  };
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

export interface PageModel {
  title: string;
  /** the page's meta description (PKG-029) — composePage emits
   * <meta name="description"> when present; extractPage recovers it. */
  description?: string | undefined;
  /** per-role palette overrides (PKG-030, the Role editor's Apply) — merged
   * after the world's light vars in :root, so a role override re-skins the
   * page without touching the nine-world registry. */
  palette?: Record<string, string> | undefined;
  /** ISSUE-41: the site's design tokens — named text styles and swatches.
   * composePage emits the .nn-ts-* classes and --sw-* vars; extractPage
   * recovers the field from the html tag's data-design attribute. */
  design?: PageDesign | undefined;
  /** ISSUE-47: the author's own head/body bytes, verbatim between the
   * nn-head/nn-body markers. The laws still judge the composed page — a
   * custom external script earns its violation honestly. */
  custom?: { head?: string; body?: string } | undefined;
  /** ISSUE-46: the content collections — named record lists the sections'
   * list props bind to (the section's bind token names the collection). */
  collections?: ContentCollection[] | undefined;
  theme?: string | undefined;
  layout: PageLayout;
  slots: Partial<Record<SlotId, SectionInstance[]>>;
}

/** the five named page tiers — page-level macro only; citizens use containers.
 * Single-sourced in tiers.ts (D of SOLID); re-exported for existing importers. */
export { MEDIA_TIERS } from "../tiers.ts";
import { MEDIA_TIERS } from "../tiers.ts";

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

function renderSections(sections: SectionInstance[] | undefined, lookup: CitizenLookup, collections?: ContentCollection[]): string {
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
      const styleAttr = stl.length ? ` style="${stl.join(";")}"` : "";
      // ISSUE-44: the motion class rides the root tag beside the token class
      const fxCls = s.style?.fx?.entrance ? ` nn-fx-${s.style.fx.entrance}` : "";
      const revealAttr = s.style?.fx?.reveal ? " data-nn-reveal" : "";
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
      const inner = (styleAttr || tsSlug || fxCls || revealAttr)
        ? inner0.replace(/(<(?:section|div|header|footer|nav|article|main|figure|aside|blockquote|p|h[1-6]|dl|ul|ol)\b)([^>]*)/, (_m, tag: string, rest: string) => {
            let attrs = rest;
            if (tsSlug) {
              const cm = attrs.match(/\s*class="([^"]*)"/);
              if (cm) attrs = attrs.replace(cm[0], ` class="${cm[1]} nn-ts-${tsSlug}"`);
              else attrs = ` class="nn-ts-${tsSlug}"` + attrs;
            }
            if (fxCls) {
              const cm = attrs.match(/\s*class="([^"]*)"/);
              if (cm) attrs = attrs.replace(cm[0], ` class="${cm[1]}${fxCls}"`);
              else attrs = ` class="${fxCls.trim()}"` + attrs;
            }
            return tag + (styleAttr ?? "") + attrs + revealAttr;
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
        return decls.length ? `@media (max-width:${px}px){#${s.kind}-${n}{${decls.join(";")}}}` : "";
      };
      // the breakpoints ARE the device toggles' widths (768 tablet, 390
      // mobile) — the editing context and the emitted query always agree
      if (s.bp?.tablet) bpCss.push(mkBp(s.bp.tablet, 768));
      if (s.bp?.mobile) bpCss.push(mkBp(s.bp.mobile, 390));
      const bpBlock = bpCss.length ? `<style>${bpCss.join("")}</style>` : "";
      return `<!--nn-section:${s.kind}:${variant}:id="${s.kind}-${n}"${label}${w}${h}${stEnc}${pEnc}${gEnc}${bEnc}${bindEnc}-->\n${bpBlock}${inner}\n<!--/nn-section-->`;
    })
    .filter((x): x is string => x !== null)
    .join("\n");
}

export function composePage(model: PageModel, lookup: CitizenLookup): string {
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
  // ISSUE-44: the motion layer — the keyframes for the entrances in use, the
  // reveal's no-JS-safe CSS, and the observer script. The document-king law:
  // the reveal hides NOTHING until script runs (the hidden class is ADDED by
  // the script, then removed as the section scrolls in); reduced-motion
  // users get none of it.
  const slotsForFx = Object.values(model.slots).flat();
  const entrances = new Set(slotsForFx.map((s) => s.style?.fx?.entrance).filter((e): e is NonNullable<typeof e> => !!e));
  const anyReveal = slotsForFx.some((s) => s.style?.fx?.reveal);
  const FX_CSS: Record<string, string> = {
    rise: "@keyframes nn-rise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}",
    fade: "@keyframes nn-fade{from{opacity:0}to{opacity:1}}",
    zoom: "@keyframes nn-zoom{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}",
  };
  const fxStyles = [...entrances].map((e) => `[class*=nn-fx-${e}]{animation:nn-${e} .7s ease-out both}`).join("");
  const fxBlock = entrances.size || anyReveal
    ? `<style data-nn-fx>@media (prefers-reduced-motion: no-preference){${[...entrances].map((e) => FX_CSS[e] ?? "").join("")}${fxStyles}}${anyReveal ? `[data-nn-reveal]{will-change:opacity,transform}` : ""}</style>`
    : "";
  const fxScript = anyReveal
    ? `<script data-nn-fx>(function(){var els=[].slice.call(document.querySelectorAll("[data-nn-reveal]"));if(!els.length)return;if(!("IntersectionObserver" in window))return;var hidden="nn-reveal-hidden";var css=document.createElement("style");css.textContent="."+hidden+"{opacity:0;transform:translateY(24px)}."+hidden+"[class*=nn-fx-]{animation:none}";document.head.appendChild(css);els.forEach(function(el){el.classList.add(hidden)});var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.remove(hidden);io.unobserve(en.target)}})},{threshold:.18});els.forEach(function(el){io.observe(el)})})();</script>`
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

  const slotHtml = (id: SlotId) => {
    const inner = renderSections(model.slots[id], lookup, model.collections);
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
<html lang="en" data-theme-domain="${esc(themeName)}" data-layout="${model.layout}"${design && (design.textStyles?.length || design.swatches?.length) ? ` data-design="${encodeURIComponent(JSON.stringify(design))}"` : ""}${model.collections?.length ? ` data-collections="${encodeURIComponent(JSON.stringify(model.collections))}"` : ""}>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(model.title)}</title>
${model.custom?.head ? `<!--nn-head-->
${model.custom.head}
<!--/nn-head-->` : ""}
${model.description ? `<meta name="description" content="${esc(model.description)}">\n` : ""}<meta name="theme-color" content="${t.light.paper}">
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
  ${fxBlock}
}
</style>
</head>
<body>
<div class="nn-page">
${header}
${shell}
${footer}
</div>
${tsBlock}${fxScript}${model.custom?.body ? `
<!--nn-body-->
${model.custom.body}
<!--/nn-body-->` : ""}
</body>
</html>
`;
}

export function extractPage(html: string, lookup: CitizenLookup, slug?: string): PageModel {
  const title = unesc(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "");
  // PKG-029: the page's own identity survives the round trip — the meta
  // description is recovered when the bytes carry it (compose only ever
  // emits it for a non-empty description, so absent stays absent)
  const descRaw = html.match(/<meta name="description" content="([^"]*)">/)?.[1];
  const theme = html.match(/data-theme-domain="([a-z]+)"/)?.[1];
  const layout = (html.match(/data-layout="([a-z-]+)"/)?.[1] ?? "single") as PageModel["layout"];
  // ISSUE-41: the design tokens ride the html tag — the source of truth, not
  // the emitted CSS (the classes/vars are the cascade's mechanism, re-derived)
  // ISSUE-47: the author's own bytes — the verbatim slices between the
  // markers, no decoding (they are code, not prose)
  let custom: PageModel["custom"] = undefined;
  const headRaw = html.match(/<!--nn-head-->\n?([\s\S]*?)\n?<!--\/nn-head-->/)?.[1];
  const bodyRaw = html.match(/<!--nn-body-->\n?([\s\S]*?)\n?<!--\/nn-body-->/)?.[1];
  if (headRaw !== undefined || bodyRaw !== undefined) custom = { ...(headRaw !== undefined ? { head: headRaw } : {}), ...(bodyRaw !== undefined ? { body: bodyRaw } : {}) };
  let design: PageModel["design"] = undefined;
  // ISSUE-46: the collections ride the html tag beside the design
  let collections: PageModel["collections"] = undefined;
  const collRaw = html.match(/ data-collections="([^"]*)"/)?.[1];
  if (collRaw) {
    try { collections = JSON.parse(decodeURIComponent(collRaw)) as PageModel["collections"]; } catch { /* corrupt is absent */ }
  }
  const designRaw = html.match(/ data-design="([^"]*)"/)?.[1];
  if (designRaw) {
    try { design = JSON.parse(decodeURIComponent(designRaw)) as PageModel["design"]; } catch { /* corrupt is absent — the tokens are a loss the author can rebuild */ }
  }
  // PKG-030: the Role editor's override is recovered by diffing the :root
  // block against the world's own light palette — compose only ever merges
  // what differs, so the diff is exact and the byte law round-trips.
  const t = THEMES[theme ?? "beauty"] ?? THEMES.beauty!;
  const palette: Record<string, string> = {};
  const rootBlock = html.match(/:root\s*\{([^}]*)\}/)?.[1] ?? "";
  for (const m of rootBlock.matchAll(/--([a-z-]+):([^;}\n]+)/g)) {
    const key = m[1] ?? "";
    const value = (m[2] ?? "").trim();
    if (key in t.light && value !== t.light[key as keyof WorldPalette]) palette[key] = value;
  }
  const slots: Partial<Record<SlotId, SectionInstance[]>> = {};
  for (const id of SLOT_IDS) {
    const region = html.match(new RegExp(`<!--nn-slot:${id}-->([\\s\\S]*?)<!--/nn-slot:${id}-->`))?.[1];
    if (region === undefined) continue;
    const sections: SectionInstance[] = [];
    // marker v2 with optional legacy: v2 carries :id="…" [label="…"]; the legacy
    // 3-part form (kind:variant only) still extracts — id/label simply absent.
    for (const m of region.matchAll(
      /<!--nn-section:([a-z-]+):([a-z-]*)(?::id="([^"]*)")?(?: label="([^"]*)")?(?: w="([\d]+)")?(?: h="([\d]+)")?(?: style="([^"]*)")?(?: pos="([^"]*)")?(?: grid="([^"]*)")?(?: bp="([^"]*)")?(?: bind="([^"]*)")?-->\n([\s\S]*?)\n<!--\/nn-section-->/g,
    )) {
      const kind = m[1] ?? "";
      const variant = m[2] || undefined;
      const id = m[3] || undefined;
      const labelEnc = m[4];
      const wEnc = m[5];
      const hEnc = m[6];
      const stEnc = m[7];
      const pEnc = m[8];
      const gEnc2 = m[9];
      const bEnc = m[10];
      const bindEnc = m[11];
      const inner = m[12] ?? "";
      const props = lookup(kind).extract(inner, slug);
      // ISSUE-48: size + style ride the marker back into the model — the byte
      // law holds because compose emits exactly what extract reads.
      const carried: Record<string, unknown> = {};
      if (wEnc !== undefined || hEnc !== undefined) {
        carried.size = { ...(wEnc !== undefined ? { w: Number(wEnc) } : {}), ...(hEnc !== undefined ? { h: Number(hEnc) } : {}) };
      }
      if (stEnc !== undefined) {
        try { carried.style = JSON.parse(decodeURIComponent(stEnc)); } catch { /* a corrupt token is dropped, never composed */ }
      }
      if (pEnc !== undefined) {
        try { carried.pos = JSON.parse(decodeURIComponent(pEnc)); } catch { /* same: corrupt is dropped */ }
      }
      if (gEnc2 !== undefined) {
        try { carried.grid = JSON.parse(decodeURIComponent(gEnc2)); } catch { /* same: corrupt is dropped */ }
      }
      if (bEnc !== undefined) {
        try { carried.bp = JSON.parse(decodeURIComponent(bEnc)); } catch { /* same: corrupt is dropped */ }
      }
      if (bindEnc !== undefined) {
        try { carried.bind = JSON.parse(decodeURIComponent(bindEnc)); } catch { /* corrupt is dropped */ }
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
    ...(Object.keys(palette).length ? { palette } : {}),
    ...(design && (design.textStyles?.length || design.swatches?.length) ? { design } : {}),
    ...(custom && (custom.head || custom.body) ? { custom } : {}),
    ...(collections?.length ? { collections } : {}),
    theme,
    layout,
    slots,
  };
}

function unesc(s: string): string {
  return s.split("&"+"quot;").join('"').split("&"+"lt;").join("<").split("&"+"gt;").join(">").split("&"+"amp;").join("&");
}
