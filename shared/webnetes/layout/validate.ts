// shared/webnetes/layout/validate.ts — THE PAGE-MODEL BOUNDARY (PKG-002).
//
// pageModelFromRaw is the door the studio's compose endpoint stands on:
// `unknown` JSON in, a typed PageModel out — or a TypeError whose message
// NAMES the offending field path ("slots.main[0].kind: expected a string …"),
// so the studio can point the author at the exact lie instead of failing
// somewhere inside composition. Parse, don't assert: every check is built
// from the shared/parse.ts toolbox (the same toolbox webnetesStorefrontFromRaw
// uses), and every violation — ParseError inside, TypeError out — leaves this
// file as a TypeError with a named path, the shape the HTTP layer maps to 400.
import { arrayOf, boolOf, optString, reqObj, reqString, stringOf, ParseError } from "../../parse.ts";
import { isJsonValue } from "../../json.ts";
import { canonInstanceFromRaw } from "../canon-instance.ts";
import {
  CUSTOM_CATEGORIES,
  CUSTOM_LOADS,
  CUSTOM_PLACEMENTS,
  CUSTOM_SCOPES,
  SLOT_IDS,
  SITE_CUSTOM_HOME,
  type ContentCollection,
  type CustomCategory,
  type CustomLoad,
  type CustomPlacement,
  type CustomScope,
  type PageLayout,
  type PageModel,
  type SiteCustomCode,
} from "./page-model.ts";
import { WORLDS } from "../worlds.ts";
import { parseVideoAddress } from "../video-embed.ts";
import { parseMapEmbed } from "../map-embed.ts";
import {
  additionalMaxOK,
  BUILTIN_BREAKPOINTS,
  MAX_ADDITIONAL_BREAKPOINTS,
  MIN_VIEWPORT,
  RESERVED_BREAKPOINT_IDS,
  type AdditionalBreakpoint,
} from "../breakpoints.ts";

/** The five page layouts the engine's grid knows (page-model's PageLayout, as data). */
const PAGE_LAYOUTS: readonly PageLayout[] = [
  "single",
  "with-left-sidebar",
  "with-right-sidebar",
  "both-sidebars",
];

// ---- the Wix-grade style vocabulary's boundary laws -----------------------
// A CSS length: a number means px; a string is a verbatim unit (%, rem, em,
// vw, vh, auto, max-content, fit-content, or calc(...)) — the inspector's unit
// pickers are real, not a silently-dropped lie.
const cssLenV = (v: unknown, path: string, max: number): number | string => {
  if (typeof v === "number") {
    if (!Number.isFinite(v) || v < 0 || v > max) throw new TypeError(`${path}: expected 0-${max}`);
    return v;
  }
  const s = stringOf(v, path, { max: 48 });
  if (!/^(-?\d*\.?\d+(px|%|rem|em|vw|vh|cqi|fr)|auto|max-content|min-content|fit-content|calc\([0-9a-zA-Z.%+\-*/ ()]+\))$/.test(s)) {
    throw new TypeError(`${path}: expected a number or a CSS length (px/%/rem/em/vw/vh/auto/max-content/calc)`);
  }
  return s;
};
// a {t,r,b,l} quad of CSS lengths (the per-side editors) — or a named key set
// (the per-corner radii are tl/tr/br/bl)
const quadV = (v: unknown, path: string, max: number, keys: readonly string[] = ["t", "r", "b", "l"]): Record<string, number | string> => {
  const o = reqObj(v, path);
  const out: Record<string, number | string> = {};
  for (const k of keys) {
    if (o[k] !== undefined) out[k] = cssLenV(o[k], `${path}.${k}`, max);
  }
  return out;
};
// the colour law: hex (3/4/6/8), a role/swatch var, a plain name, or a
// function form (rgba/hsl/linear-gradient) — no quotes, semicolons, or
// url(), so a value can never break out of the style attribute
const COLOR_RE = /^(#[0-9a-fA-F]{3,8}|var\(--[a-z0-9-]+\)|[a-z][a-z0-9 ,().%\/#-]*)$/i;
const colorV = (v: unknown, path: string): string => {
  const cs = stringOf(v, path, { max: 200 });
  if (!COLOR_RE.test(cs)) throw new TypeError(`${path}: expected a color, a var, or a gradient`);
  return cs;
};
const enumV = (v: unknown, path: string, opts: readonly string[], max = 12): string => {
  const s = stringOf(v, path, { max });
  if (!opts.includes(s)) throw new TypeError(`${path}: expected ${opts.join("|")}`);
  return s;
};
// ---- ISSUE-44 (Wix Animations and Effects): the interaction boundary ----
// The manual's vocabulary, enforced at the door: entrance presets, the
// Hover/Click presets (Expand..Color), the Start/Reset/Toggle triggers, the
// Scroll In/Out types, the Loop presets, and the Adjust set (Direction/
// Duration/Delay/Easing/Scale/Angle/Distance/Intensity/Repeat Delay). Toggle
// is click-only, as the manual states.
const FX_EASINGS = ["linear", "ease", "ease-in", "ease-out", "ease-in-out"] as const;
const FX_ENTRANCE = ["rise", "fade", "zoom", "slide", "spin", "flip", "expand", "shrink"] as const;
const FX_INTERACTION = ["expand", "shrink", "skew", "rotate", "move", "twist", "fade", "appear", "color"] as const;
const FX_SCROLL_PRESET = ["rise", "fade", "zoom", "slide"] as const;
// the manual names no Loop presets (it only says "pick an animation"), so the
// engine's own seven are the admitted set — same policy as the entrance set
const FX_LOOP = ["pulse", "float", "sway", "spin", "bounce", "shake", "fade"] as const;
const fxNumV = (v: unknown, path: string, lo: number, hi: number): number => {
  if (typeof v !== "number" || !Number.isFinite(v) || v < lo || v > hi) throw new TypeError(`${path}: expected ${lo}-${hi}`);
  return v;
};
const fxTargetV = (v: unknown, path: string): string => {
  const s = stringOf(v, path, { max: 60 });
  if (s !== "self" && !/^\.[A-Za-z][A-Za-z0-9_-]*$/.test(s)) throw new TypeError(`${path}: expected "self" or a single class selector (.name)`);
  return s;
};
const fxInteractionV = (v: unknown, path: string, allowToggle: boolean): Record<string, unknown> => {
  const o = reqObj(v, path);
  const out: Record<string, unknown> = { preset: enumV(o["preset"], `${path}.preset`, FX_INTERACTION) };
  if (o["trigger"] !== undefined) out["trigger"] = enumV(o["trigger"], `${path}.trigger`, allowToggle ? ["start", "reset", "toggle"] : ["start", "reset"]);
  if (o["target"] !== undefined) out["target"] = fxTargetV(o["target"], `${path}.target`);
  if (o["direction"] !== undefined) out["direction"] = fxNumV(o["direction"], `${path}.direction`, -360, 360);
  if (o["duration"] !== undefined) out["duration"] = fxNumV(o["duration"], `${path}.duration`, 0, 20);
  if (o["delay"] !== undefined) out["delay"] = fxNumV(o["delay"], `${path}.delay`, 0, 20);
  if (o["easing"] !== undefined) out["easing"] = enumV(o["easing"], `${path}.easing`, FX_EASINGS);
  if (o["scale"] !== undefined) out["scale"] = fxNumV(o["scale"], `${path}.scale`, 0, 400);
  if (o["angle"] !== undefined) out["angle"] = fxNumV(o["angle"], `${path}.angle`, -360, 360);
  if (o["distance"] !== undefined) out["distance"] = fxNumV(o["distance"], `${path}.distance`, 0, 2000);
  return out;
};
const fxEntranceV = (v: unknown, path: string): Record<string, unknown> => {
  if (typeof v === "string") return { preset: enumV(v, path, FX_ENTRANCE) };
  const o = reqObj(v, path);
  const out: Record<string, unknown> = { preset: enumV(o["preset"], `${path}.preset`, FX_ENTRANCE) };
  if (o["direction"] !== undefined) out["direction"] = fxNumV(o["direction"], `${path}.direction`, -360, 360);
  if (o["duration"] !== undefined) out["duration"] = fxNumV(o["duration"], `${path}.duration`, 0, 20);
  if (o["delay"] !== undefined) out["delay"] = fxNumV(o["delay"], `${path}.delay`, 0, 20);
  if (o["easing"] !== undefined) out["easing"] = enumV(o["easing"], `${path}.easing`, FX_EASINGS);
  return out;
};
/** Loop Animation — the manual's Adjust set for a loop is Direction /
 *  Intensity / Duration / Repeat Delay / Easing
 *  (https://support.wix.com/en/article/studio-editor-adding-a-loop-animation).
 *  The manual states no numeric limits; the engine's are 0-200% intensity,
 *  0.1-20s duration (a zero-length pass would make the repeat percentage
 *  meaningless) and 0-20s repeat delay. */
const fxLoopV = (v: unknown, path: string): Record<string, unknown> => {
  const o = reqObj(v, path);
  const out: Record<string, unknown> = { preset: enumV(o["preset"], `${path}.preset`, FX_LOOP) };
  if (o["direction"] !== undefined) out["direction"] = fxNumV(o["direction"], `${path}.direction`, -360, 360);
  if (o["intensity"] !== undefined) out["intensity"] = fxNumV(o["intensity"], `${path}.intensity`, 0, 200);
  if (o["duration"] !== undefined) out["duration"] = fxNumV(o["duration"], `${path}.duration`, 0.1, 20);
  if (o["repeatDelay"] !== undefined) out["repeatDelay"] = fxNumV(o["repeatDelay"], `${path}.repeatDelay`, 0, 20);
  if (o["easing"] !== undefined) out["easing"] = enumV(o["easing"], `${path}.easing`, FX_EASINGS);
  return out;
};
const fxRevealV = (v: unknown, path: string): true | Record<string, unknown> => {
  if (v === true) return true; // the legacy ISSUE-44 flag
  const o = reqObj(v, path);
  const out: Record<string, unknown> = {};
  if (o["type"] !== undefined) out["type"] = enumV(o["type"], `${path}.type`, ["in", "out"]);
  if (o["preset"] !== undefined) out["preset"] = enumV(o["preset"], `${path}.preset`, FX_SCROLL_PRESET);
  if (o["direction"] !== undefined) out["direction"] = fxNumV(o["direction"], `${path}.direction`, -360, 360);
  if (o["scale"] !== undefined) out["scale"] = fxNumV(o["scale"], `${path}.scale`, 0, 400);
  if (o["distance"] !== undefined) out["distance"] = fxNumV(o["distance"], `${path}.distance`, 0, 2000);
  if (o["duration"] !== undefined) out["duration"] = fxNumV(o["duration"], `${path}.duration`, 0, 20);
  if (o["delay"] !== undefined) out["delay"] = fxNumV(o["delay"], `${path}.delay`, 0, 20);
  if (o["easing"] !== undefined) out["easing"] = enumV(o["easing"], `${path}.easing`, FX_EASINGS);
  if (o["area"] !== undefined) {
    const a = arrayOf(o["area"], `${path}.area`);
    if (a.length !== 2) throw new TypeError(`${path}.area: expected [from, to]`);
    const from = fxNumV(a[0], `${path}.area[0]`, 0, 100);
    const to = fxNumV(a[1], `${path}.area[1]`, 0, 100);
    if (from > to) throw new TypeError(`${path}.area: expected from ≤ to`);
    out["area"] = [from, to];
  }
  return out;
};
// a full shadow — an empty object is stripped, so a cleared shadow can never
// leak a default box-shadow into the bytes
const shadowV = (v: unknown, path: string): Record<string, unknown> => {
  const o = reqObj(v, path);
  const out: Record<string, unknown> = {};
  const n = (k: string, lo: number, hi: number) => {
    const x = o[k];
    if (x !== undefined) {
      if (typeof x !== "number" || !Number.isFinite(x) || x < lo || x > hi) throw new TypeError(`${path}.${k}: expected ${lo}-${hi}`);
      out[k] = x;
    }
  };
  n("x", -200, 200); n("y", -200, 200); n("blur", 0, 300); n("spread", -100, 200);
  if (o["color"] !== undefined) out["color"] = colorV(o["color"], `${path}.color`);
  return out;
};

// ---- the video element's web address (Wix: "What's the video's web address?") --
// The manual's Single Video Player embeds from a social network: "(e.g.,
// YouTube, Vimeo, Facebook, etc.)". The address is deliberate model state, so
// the door names the field and refuses anything the player cannot embed rather
// than composing a dead iframe. The SAME parser feeds citizenship's render and
// the offline law's allowance (shared/webnetes/video-embed.ts).
//   https://support.wix.com/en/article/studio-editor-adding-and-customizing-videos
const VIDEO_ADDRESS_MAX = 2000;
function videoPropsV(props: Record<string, unknown>, path: string): void {
  const raw = props["url"];
  if (raw === undefined) return;
  if (typeof raw !== "string") throw new TypeError(`${path}.url: expected a video web address string`);
  if (raw.length > VIDEO_ADDRESS_MAX) {
    throw new TypeError(`${path}.url: over ${VIDEO_ADDRESS_MAX} characters`);
  }
  if (raw.trim() !== "" && !parseVideoAddress(raw)) {
    throw new TypeError(
      `${path}.url: expected a YouTube, Vimeo, Facebook or Dailymotion video address`,
    );
  }
}

// ---- the map element's live embed (Wix's map is Google Maps) ----------------
// The manual's map is Google's, drawn by Wix with Wix's own key; this platform
// will not fetch a third party unless the author asks for it. "Live Google
// map" IS that ask: Google Maps' own Share → Embed a map address. The door
// names the field and refuses anything the parser cannot embed rather than
// composing a dead (or foreign) iframe.
//   https://support.wix.com/en/article/wix-editor-adding-and-setting-up-google-maps
const MAP_EMBED_MAX = 4000;
function mapPropsV(props: Record<string, unknown>, path: string): void {
  const raw = props["embed"];
  if (raw === undefined) return;
  if (typeof raw !== "string") throw new TypeError(`${path}.embed: expected the Google Maps embed address as a string`);
  if (raw.length > MAP_EMBED_MAX) {
    throw new TypeError(`${path}.embed: over ${MAP_EMBED_MAX} characters`);
  }
  if (raw.trim() !== "" && !parseMapEmbed(raw)) {
    throw new TypeError(
      `${path}.embed: expected a Google Maps "Share → Embed a map" address (https://www.google.com/maps/embed?pb=…)`,
    );
  }
}

function parseSlots(x: unknown, knownBpIds: readonly string[]): PageModel["slots"] {
  const slots = reqObj(x, "slots");
  // a foreign slot id cannot live in a PageModel (the engine holds exactly
  // SLOT_IDS) — name it rather than silently dropping the author's work
  for (const key of Object.keys(slots)) {
    if (!SLOT_IDS.some((s) => s === key)) {
      throw new TypeError(`slots.${key}: unknown slot id (expected one of ${SLOT_IDS.join(" | ")})`);
    }
  }
  const out: PageModel["slots"] = {};
  for (const id of SLOT_IDS) {
    const raw = slots[id];
    if (raw === undefined) continue; // absent slot stays absent
    out[id] = arrayOf(raw, `slots.${id}`).map((rawSection, i) => {
      const sec = reqObj(rawSection, `slots.${id}[${i}]`);
      // every label below is the FULL field path — a bare "kind:" would leave
      // the studio pointing at the wrong section in a long page
      const kind = stringOf(sec["kind"], `slots.${id}[${i}].kind`, { max: 60 });
      const variant = sec["variant"] === undefined
        ? undefined
        : stringOf(sec["variant"], `slots.${id}[${i}].variant`, { max: 40 });
      const props = reqObj(sec["props"], `slots.${id}[${i}].props`);
      if (kind === "canon") {
        if (variant !== undefined && variant !== "component") throw new TypeError(`slots.${id}[${i}].variant: expected component`);
        if (sec["bind"] !== undefined) throw new TypeError(`slots.${id}[${i}].bind: Canon source cannot be collection-bound`);
        canonInstanceFromRaw(props["instance"], `slots.${id}[${i}].props.instance`);
      }
      // the video element's web-address field: a new model field is validated
      // at the door (and carried by the writer — §88)
      if (kind === "video") videoPropsV(props, `slots.${id}[${i}].props`);
      // the map element's live-embed field: validated at the door, carried by
      // the writer (§88 — it rides the generic props spread)
      if (kind === "map") mapPropsV(props, `slots.${id}[${i}].props`);
      // instance identity rides the boundary too (marker v2): id is
      // deterministic-but-carried, label is user text — dropping either
      // silently would break the Loom's round-trip (wave-integration stitch)
      const section: Record<string, unknown> = { kind, props };
      if (variant !== undefined) section["variant"] = variant;
      const sid = sec["id"] === undefined ? undefined : stringOf(sec["id"], `slots.${id}[${i}].id`, { max: 60 });
      if (sid !== undefined) section["id"] = sid;
      const label = sec["label"] === undefined ? undefined : stringOf(sec["label"], `slots.${id}[${i}].label`, { max: 200 });
      if (label !== undefined) section["label"] = label;
      // ISSUE-8: the editor flags ride the boundary like every carried field —
      // a boolean true only; anything else is a lie the validator refuses
      const hidden = sec["hidden"];
      if (hidden !== undefined) {
        if (hidden !== true) throw new TypeError(`slots.${id}[${i}].hidden: expected true when present`);
        section["hidden"] = true;
      }
      const locked = sec["locked"];
      if (locked !== undefined) {
        if (locked !== true) throw new TypeError(`slots.${id}[${i}].locked: expected true when present`);
        section["locked"] = true;
      }
      // ISSUE-38: the freeform size rides the boundary — sane px or refused
      const size = sec["size"];
      if (size !== undefined) {
        const so2 = reqObj(size, `slots.${id}[${i}].size`);
        const outS: Record<string, number> = {};
        for (const k of ["w", "h"] as const) {
          const n = so2[k];
          if (n !== undefined) {
            if (typeof n !== "number" || !Number.isFinite(n) || n < 120 || n > 5000) throw new TypeError(`slots.${id}[${i}].size.${k}: expected 120-5000`);
            outS[k] = n;
          }
        }
        if (Object.keys(outS).length) section["size"] = outS;
      }
      // ISSUE-38b: the freeform offset rides the boundary — sane px or refused
      const posRaw = sec["pos"];
      if (posRaw !== undefined) {
        const po = reqObj(posRaw, `slots.${id}[${i}].pos`);
        const px = po["x"], py = po["y"];
        const sane = (n: unknown) => typeof n === "number" && Number.isFinite(n) && Math.abs(n) <= 4000;
        if (!sane(px) || !sane(py)) throw new TypeError(`slots.${id}[${i}].pos: expected x/y within \u00b14000`);
        section["pos"] = { x: px, y: py };
      }
      // B-2: the grid placement — column track c (1-12), span (1-12); row r
      // and rspan (1-200). Integer tracks or a named refusal; the composed
      // page places the section exactly where this admits.
      const gridRaw = sec["grid"];
      if (gridRaw !== undefined) {
        const go = reqObj(gridRaw, `slots.${id}[${i}].grid`);
        const outG: Record<string, number> = {};
        const gi = (n: unknown, lo: number, hi: number, name: string) => {
          if (n === undefined) return;
          if (typeof n !== "number" || !Number.isInteger(n) || n < lo || n > hi) throw new TypeError(`slots.${id}[${i}].grid.${name}: expected ${lo}-${hi}`);
          outG[name] = n;
        };
        gi(go["c"], 1, 12, "c"); gi(go["span"], 1, 12, "span"); gi(go["r"], 1, 200, "r"); gi(go["rspan"], 1, 200, "rspan");
        if (Object.keys(outG).length) section["grid"] = outG;
      }
      // ISSUE-48: the DESIGN style rides the boundary — validated shape or a
      // named TypeError; the composed page reads exactly what this admits.
      const style = sec["style"];
      if (style !== undefined) {
        const so = reqObj(style, `slots.${id}[${i}].style`);
        const out: Record<string, unknown> = {};
        const ALIGN = ["left", "center", "right"];
        if (so["align"] !== undefined) {
          const a = stringOf(so["align"], `slots.${id}[${i}].style.align`, { max: 6 });
          if (!ALIGN.includes(a)) throw new TypeError(`slots.${id}[${i}].style.align: expected left|center|right`);
          out["align"] = a;
        }
        // ISSUE-41: the bound text token's name — a reference, not a value
        if (so["ts"] !== undefined) {
          out["ts"] = stringOf(so["ts"], `slots.${id}[${i}].style.ts`, { max: 60 });
        }
        // ISSUE-43: the dock enum; stretch is a true-only flag like the
        // editor flags; padSides carries the same 0-400 law the uniform pad
        // carries, per side
        if (so["dock"] !== undefined) {
          const dk = stringOf(so["dock"], `slots.${id}[${i}].style.dock`, { max: 6 });
          if (!["left", "center", "right"].includes(dk)) throw new TypeError(`slots.${id}[${i}].style.dock: expected left|center|right`);
          out["dock"] = dk;
        }
        if (so["stretch"] !== undefined) {
          if (so["stretch"] !== true) throw new TypeError(`slots.${id}[${i}].style.stretch: expected true when present`);
          out["stretch"] = true;
        }
        // ISSUE-38: absolute mode is a true-only flag like the others
        if (so["absolutized"] !== undefined) {
          if (so["absolutized"] !== true) throw new TypeError(`slots.${id}[${i}].style.absolutized: expected true when present`);
          out["absolutized"] = true;
        }
        // ISSUE-44: the motion — entrance + hover + click + scroll reveal +
        // loop. The manual's limits are structural: one entrance, one hover,
        // one click, one scroll and one loop object per element; toggle is
        // click-only.
        if (so["fx"] !== undefined) {
          const fxPath = `slots.${id}[${i}].style.fx`;
          const fxo = reqObj(so["fx"], fxPath);
          const outFx: Record<string, unknown> = {};
          if (fxo["entrance"] !== undefined) outFx["entrance"] = fxEntranceV(fxo["entrance"], `${fxPath}.entrance`);
          if (fxo["hover"] !== undefined) outFx["hover"] = fxInteractionV(fxo["hover"], `${fxPath}.hover`, false);
          if (fxo["click"] !== undefined) outFx["click"] = fxInteractionV(fxo["click"], `${fxPath}.click`, true);
          if (fxo["reveal"] !== undefined) outFx["reveal"] = fxRevealV(fxo["reveal"], `${fxPath}.reveal`);
          if (fxo["loop"] !== undefined) outFx["loop"] = fxLoopV(fxo["loop"], `${fxPath}.loop`);
          if (Object.keys(outFx).length) out["fx"] = outFx;
        }
        if (so["padSides"] !== undefined) {
          const ps = quadV(so["padSides"], `slots.${id}[${i}].style.padSides`, 400);
          if (Object.keys(ps).length) out["padSides"] = ps;
        }
        for (const [k, max] of [["width", 2000], ["fontSize", 200], ["fontWeight", 900]] as const) {
          const v = so[k];
          if (v !== undefined) {
            if (typeof v !== "number" || !Number.isFinite(v) || v <= 0 || v > max) throw new TypeError(`slots.${id}[${i}].style.${k}: expected a sane positive number`);
            out[k] = v;
          }
        }
        // pad / margin: a number (px) or a verbatim CSS length (%, rem…) — the
        // unit picker's % is a real value, not a silently-dropped lie
        if (so["pad"] !== undefined) out["pad"] = cssLenV(so["pad"], `slots.${id}[${i}].style.pad`, 400);
        if (so["valign"] !== undefined) out["valign"] = enumV(so["valign"], `slots.${id}[${i}].style.valign`, ["top", "center", "bottom"]);
        for (const k of ["textColor", "bg", "borderColor"]) {
          const v = so[k];
          if (v !== undefined) out[k] = colorV(v, `slots.${id}[${i}].style.${k}`);
        }
        const z = so["z"];
        if (z !== undefined) {
          if (typeof z !== "number" || !Number.isInteger(z) || z < 0 || z > 999) throw new TypeError(`slots.${id}[${i}].style.z: expected an integer 0-999`);
          out["z"] = z;
        }
        if (so["margin"] !== undefined) out["margin"] = cssLenV(so["margin"], `slots.${id}[${i}].style.margin`, 400);
        if (so["marginSides"] !== undefined) {
          const ms = quadV(so["marginSides"], `slots.${id}[${i}].style.marginSides`, 400);
          if (Object.keys(ms).length) out["marginSides"] = ms;
        }
        for (const [k, max] of [["borderWidth", 40], ["radius", 200], ["shadowBlur", 100]] as const) {
          const v = so[k];
          if (v !== undefined) {
            if (typeof v !== "number" || !Number.isFinite(v) || v < 0 || v > max) throw new TypeError(`slots.${id}[${i}].style.${k}: expected a sane number`);
            out[k] = v;
          }
        }
        if (so["borderSides"] !== undefined) {
          const bs = quadV(so["borderSides"], `slots.${id}[${i}].style.borderSides`, 40);
          if (Object.keys(bs).length) out["borderSides"] = bs;
        }
        if (so["borderStyle"] !== undefined) out["borderStyle"] = enumV(so["borderStyle"], `slots.${id}[${i}].style.borderStyle`, ["solid", "dashed", "dotted", "none"]);
        if (so["radiusCorners"] !== undefined) {
          const rc = quadV(so["radiusCorners"], `slots.${id}[${i}].style.radiusCorners`, 200, ["tl", "tr", "br", "bl"]);
          if (Object.keys(rc).length) out["radiusCorners"] = rc;
        }
        if (so["shadow"] !== undefined) {
          const sh = shadowV(so["shadow"], `slots.${id}[${i}].style.shadow`);
          if (Object.keys(sh).length) out["shadow"] = sh;
        }
        if (so["lineHeight"] !== undefined) {
          const lh = so["lineHeight"];
          if (typeof lh !== "number" || !Number.isFinite(lh) || lh <= 0 || lh > 4) throw new TypeError(`slots.${id}[${i}].style.lineHeight: expected 0-4`);
          out["lineHeight"] = lh;
        }
        if (so["letterSpacing"] !== undefined) {
          const ls = so["letterSpacing"];
          if (typeof ls !== "number" || !Number.isFinite(ls) || ls < -20 || ls > 60) throw new TypeError(`slots.${id}[${i}].style.letterSpacing: expected -20 to 60`);
          out["letterSpacing"] = ls;
        }
        if (so["textTransform"] !== undefined) out["textTransform"] = enumV(so["textTransform"], `slots.${id}[${i}].style.textTransform`, ["none", "uppercase", "lowercase", "capitalize"]);
        const op = so["opacity"];
        if (op !== undefined) {
          if (typeof op !== "number" || !Number.isFinite(op) || op < 0 || op > 100) throw new TypeError(`slots.${id}[${i}].style.opacity: expected 0-100`);
          out["opacity"] = op;
        }
        const ff = so["fontFamily"];
        if (ff !== undefined) {
          const fs = stringOf(ff, `slots.${id}[${i}].style.fontFamily`, { max: 80 });
          if (!/^[\w ,'-]+$/.test(fs)) throw new TypeError(`slots.${id}[${i}].style.fontFamily: expected a font family list`);
          out["fontFamily"] = fs;
        }
        // Wix Studio Layout & Sizing Parity fields
        for (const k of ["cssW", "cssH", "minW", "maxW", "minH", "maxH"] as const) {
          if (so[k] !== undefined) out[k] = cssLenV(so[k], `slots.${id}[${i}].style.${k}`, 5000);
        }
        if (so["heightMode"] !== undefined) out["heightMode"] = enumV(so["heightMode"], `slots.${id}[${i}].style.heightMode`, ["fixed", "fit-screen", "auto"], 16);
        if (so["responsive"] !== undefined) out["responsive"] = enumV(so["responsive"], `slots.${id}[${i}].style.responsive`, ["scale", "relative", "fixed", "stretch", "hug"], 16);
        if (so["aspectRatio"] !== undefined) {
          const ar = stringOf(so["aspectRatio"], `slots.${id}[${i}].style.aspectRatio`, { max: 20 });
          if (!/^(auto|\d+(\.\d+)?\s*\/\s*\d+(\.\d+)?)$/.test(ar)) throw new TypeError(`slots.${id}[${i}].style.aspectRatio: expected auto or W/H (e.g. 16/9)`);
          out["aspectRatio"] = ar;
        }
        if (so["posType"] !== undefined) out["posType"] = enumV(so["posType"], `slots.${id}[${i}].style.posType`, ["default", "sticky", "pinned"], 12);
        if (so["pinEdge"] !== undefined) out["pinEdge"] = enumV(so["pinEdge"], `slots.${id}[${i}].style.pinEdge`, ["top", "bottom", "both"], 12);
        if (so["pinOffset"] !== undefined) {
          const po = so["pinOffset"];
          if (typeof po !== "number" || !Number.isFinite(po) || po < -500 || po > 2000) throw new TypeError(`slots.${id}[${i}].style.pinOffset: expected -500 to 2000`);
          out["pinOffset"] = po;
        }
        if (so["overflow"] !== undefined) out["overflow"] = enumV(so["overflow"], `slots.${id}[${i}].style.overflow`, ["visible", "hidden", "scroll", "auto"], 12);
        for (const fk of ["fontMin", "fontMax"] as const) {
          if (so[fk] !== undefined) {
            const fv = so[fk];
            if (typeof fv !== "number" || !Number.isFinite(fv) || fv < 8 || fv > 240) throw new TypeError(`slots.${id}[${i}].style.${fk}: expected 8-240`);
            out[fk] = fv;
          }
        }
        if (Object.keys(out).length) section["style"] = out;
      }
      // ISSUE-40: the per-breakpoint overrides ride the boundary like every
      // carried field — the same shape law as style (plus pos/size), or a
      // named TypeError. A bp the validator strips is a breakpoint edit that
      // dies on save — the silent kind of lie this door exists to refuse.
      const bpRaw = sec["bp"];
      if (bpRaw !== undefined) {
        const bo = reqObj(bpRaw, `slots.${id}[${i}].bp`);
        const outBp: Record<string, unknown> = {};
        const bpStyle = (o: Record<string, unknown>, path: string): Record<string, unknown> => {
          const out: Record<string, unknown> = {};
          const ALIGN = ["left", "center", "right"];
          // Wix per-breakpoint LAYOUT: Hide (true-only, like every editor
          // flag) and the visual order within the same parent (an integer —
          // CSS `order`; the manual's layout override, not a DOM move).
          if (o["hidden"] !== undefined) {
            if (o["hidden"] !== true) throw new TypeError(`${path}.hidden: expected true when present`);
            out["hidden"] = true;
          }
          if (o["order"] !== undefined) {
            const v = o["order"];
            if (typeof v !== "number" || !Number.isInteger(v) || v < -100 || v > 100) throw new TypeError(`${path}.order: expected an integer -100 to 100`);
            out["order"] = v;
          }
          if (o["align"] !== undefined) {
            const a = stringOf(o["align"], `${path}.align`, { max: 6 });
            if (!ALIGN.includes(a)) throw new TypeError(`${path}.align: expected left|center|right`);
            out["align"] = a;
          }
          for (const [k, max] of [["width", 2000], ["fontSize", 200], ["fontWeight", 900]] as const) {
            const v = o[k];
            if (v !== undefined) {
              if (typeof v !== "number" || !Number.isFinite(v) || v <= 0 || v > max) throw new TypeError(`${path}.${k}: expected a sane positive number`);
              out[k] = v;
            }
          }
          if (o["pad"] !== undefined) out["pad"] = cssLenV(o["pad"], `${path}.pad`, 400);
          if (o["padSides"] !== undefined) {
            const ps = quadV(o["padSides"], `${path}.padSides`, 400);
            if (Object.keys(ps).length) out["padSides"] = ps;
          }
          if (o["valign"] !== undefined) out["valign"] = enumV(o["valign"], `${path}.valign`, ["top", "center", "bottom"]);
          for (const k of ["textColor", "bg", "borderColor"]) {
            const v = o[k];
            if (v !== undefined) out[k] = colorV(v, `${path}.${k}`);
          }
          const z = o["z"];
          if (z !== undefined) {
            if (typeof z !== "number" || !Number.isInteger(z) || z < 0 || z > 999) throw new TypeError(`${path}.z: expected an integer 0-999`);
            out["z"] = z;
          }
          if (o["margin"] !== undefined) out["margin"] = cssLenV(o["margin"], `${path}.margin`, 400);
          if (o["marginSides"] !== undefined) {
            const ms = quadV(o["marginSides"], `${path}.marginSides`, 400);
            if (Object.keys(ms).length) out["marginSides"] = ms;
          }
          for (const [k, max] of [["borderWidth", 40], ["radius", 200], ["shadowBlur", 100]] as const) {
            const v = o[k];
            if (v !== undefined) {
              if (typeof v !== "number" || !Number.isFinite(v) || v < 0 || v > max) throw new TypeError(`${path}.${k}: expected a sane number`);
              out[k] = v;
            }
          }
          if (o["borderSides"] !== undefined) {
            const bs = quadV(o["borderSides"], `${path}.borderSides`, 40);
            if (Object.keys(bs).length) out["borderSides"] = bs;
          }
          if (o["borderStyle"] !== undefined) out["borderStyle"] = enumV(o["borderStyle"], `${path}.borderStyle`, ["solid", "dashed", "dotted", "none"]);
          if (o["radiusCorners"] !== undefined) {
            const rc = quadV(o["radiusCorners"], `${path}.radiusCorners`, 200, ["tl", "tr", "br", "bl"]);
            if (Object.keys(rc).length) out["radiusCorners"] = rc;
          }
          if (o["shadow"] !== undefined) {
            const sh = shadowV(o["shadow"], `${path}.shadow`);
            if (Object.keys(sh).length) out["shadow"] = sh;
          }
          if (o["lineHeight"] !== undefined) {
            const lh = o["lineHeight"];
            if (typeof lh !== "number" || !Number.isFinite(lh) || lh <= 0 || lh > 4) throw new TypeError(`${path}.lineHeight: expected 0-4`);
            out["lineHeight"] = lh;
          }
          if (o["letterSpacing"] !== undefined) {
            const ls = o["letterSpacing"];
            if (typeof ls !== "number" || !Number.isFinite(ls) || ls < -20 || ls > 60) throw new TypeError(`${path}.letterSpacing: expected -20 to 60`);
            out["letterSpacing"] = ls;
          }
          if (o["textTransform"] !== undefined) out["textTransform"] = enumV(o["textTransform"], `${path}.textTransform`, ["none", "uppercase", "lowercase", "capitalize"]);
          const op = o["opacity"];
          if (op !== undefined) {
            if (typeof op !== "number" || !Number.isFinite(op) || op < 0 || op > 100) throw new TypeError(`${path}.opacity: expected 0-100`);
            out["opacity"] = op;
          }
          const ff = o["fontFamily"];
          if (ff !== undefined) {
            const fs = stringOf(ff, `${path}.fontFamily`, { max: 80 });
            if (!/^[\w ,'-]+$/.test(fs)) throw new TypeError(`${path}.fontFamily: expected a font family list`);
            out["fontFamily"] = fs;
          }
          for (const k of ["cssW", "cssH", "minW", "maxW", "minH", "maxH"] as const) {
            if (o[k] !== undefined) out[k] = cssLenV(o[k], `${path}.${k}`, 5000);
          }
          if (o["heightMode"] !== undefined) out["heightMode"] = enumV(o["heightMode"], `${path}.heightMode`, ["fixed", "fit-screen", "auto"], 16);
          if (o["responsive"] !== undefined) out["responsive"] = enumV(o["responsive"], `${path}.responsive`, ["scale", "relative", "fixed", "stretch", "hug"], 16);
          if (o["aspectRatio"] !== undefined) {
            const ar = stringOf(o["aspectRatio"], `${path}.aspectRatio`, { max: 20 });
            if (!/^(auto|\d+(\.\d+)?\s*\/\s*\d+(\.\d+)?)$/.test(ar)) throw new TypeError(`${path}.aspectRatio: expected auto or W/H (e.g. 16/9)`);
            out["aspectRatio"] = ar;
          }
          if (o["posType"] !== undefined) out["posType"] = enumV(o["posType"], `${path}.posType`, ["default", "sticky", "pinned"], 12);
          if (o["pinEdge"] !== undefined) out["pinEdge"] = enumV(o["pinEdge"], `${path}.pinEdge`, ["top", "bottom", "both"], 12);
          if (o["pinOffset"] !== undefined) {
            const po = o["pinOffset"];
            if (typeof po !== "number" || !Number.isFinite(po) || po < -500 || po > 2000) throw new TypeError(`${path}.pinOffset: expected -500 to 2000`);
            out["pinOffset"] = po;
          }
          if (o["overflow"] !== undefined) out["overflow"] = enumV(o["overflow"], `${path}.overflow`, ["visible", "hidden", "scroll", "auto"], 12);
          for (const fk of ["fontMin", "fontMax"] as const) {
            if (o[fk] !== undefined) {
              const fv = o[fk];
              if (typeof fv !== "number" || !Number.isFinite(fv) || fv < 8 || fv > 240) throw new TypeError(`${path}.${fk}: expected 8-240`);
              out[fk] = fv;
            }
          }
          if (Object.keys(out).length) return out;
          return {};
        };
        // WIX-BP: every override key must name a breakpoint this page actually
        // has — the two built-in override contexts ("tablet", "mobile") plus any
        // declared additional breakpoint. A key with no breakpoint would never
        // emit, so it is refused by name (an override that dies silently is the
        // lie this door exists to catch). Desktop is the base layer, never a key.
        for (const bpn of Object.keys(bo)) {
          if (bpn === "desktop") {
            throw new TypeError(`slots.${id}[${i}].bp.desktop: Desktop is the base layer — edit the section style, not a breakpoint override`);
          }
          if (!knownBpIds.includes(bpn)) {
            throw new TypeError(`slots.${id}[${i}].bp.${bpn}: no breakpoint "${bpn}" on this page (overridable: ${knownBpIds.join(" | ")})`);
          }
          const raw = bo[bpn];
          if (raw === undefined) continue;
          const bpo = reqObj(raw, `slots.${id}[${i}].bp.${bpn}`);
          const out: Record<string, unknown> = bpStyle(bpo, `slots.${id}[${i}].bp.${bpn}`);
          // the per-bp size/pos: the same sane laws as the freeform layer
          const sz = bpo["size"];
          if (sz !== undefined) {
            const so2 = reqObj(sz, `slots.${id}[${i}].bp.${bpn}.size`);
            const outS: Record<string, number> = {};
            for (const k of ["w", "h"] as const) {
              const n = so2[k];
              if (n !== undefined) {
                if (typeof n !== "number" || !Number.isFinite(n) || n < 120 || n > 5000) throw new TypeError(`slots.${id}[${i}].bp.${bpn}.size.${k}: expected 120-5000`);
                outS[k] = n;
              }
            }
            if (Object.keys(outS).length) out["size"] = outS;
          }
          const ps = bpo["pos"];
          if (ps !== undefined) {
            const po = reqObj(ps, `slots.${id}[${i}].bp.${bpn}.pos`);
            const px = po["x"], py = po["y"];
            const sane = (n: unknown) => typeof n === "number" && Number.isFinite(n) && Math.abs(n) <= 4000;
            if (!sane(px) || !sane(py)) throw new TypeError(`slots.${id}[${i}].bp.${bpn}.pos: expected x/y within \u00b14000`);
            out["pos"] = { x: px, y: py };
          }
          // B-2: the per-breakpoint grid placement — the same track laws.
          const gs = bpo["grid"];
          if (gs !== undefined) {
            const go = reqObj(gs, `slots.${id}[${i}].bp.${bpn}.grid`);
            const outG: Record<string, number> = {};
            const gi = (n: unknown, lo: number, hi: number, name: string) => {
              if (n === undefined) return;
              if (typeof n !== "number" || !Number.isInteger(n) || n < lo || n > hi) throw new TypeError(`slots.${id}[${i}].bp.${bpn}.grid.${name}: expected ${lo}-${hi}`);
              outG[name] = n;
            };
            gi(go["c"], 1, 12, "c"); gi(go["span"], 1, 12, "span"); gi(go["r"], 1, 200, "r"); gi(go["rspan"], 1, 200, "rspan");
            if (Object.keys(outG).length) out["grid"] = outG;
          }
          if (Object.keys(out).length) outBp[bpn] = out;
        }
        if (Object.keys(outBp).length) section["bp"] = outBp;
      }
      // ISSUE-46: the content bindings — prop name → collection name, both
      // honest strings; the compose resolves what the names name
      const bindRaw = sec["bind"];
      if (bindRaw !== undefined) {
        const bo = reqObj(bindRaw, `slots.${id}[${i}].bind`);
        const outBind: Record<string, string> = {};
        for (const [k, v] of Object.entries(bo)) {
          outBind[stringOf(k, `slots.${id}[${i}].bind key`, { max: 60 })] = stringOf(v, `slots.${id}[${i}].bind.${k}`, { max: 60 });
        }
        if (Object.keys(outBind).length) section["bind"] = outBind;
      }
      return section as { kind: string; variant?: string; props: Record<string, unknown>; id?: string; label?: string; hidden?: true; locked?: true };
    });
  }
  // Wix's popup limit, enforced at the page boundary: at most ONE popup per
  // page. The citizen itself is a leaf (it cannot contain sections, saved
  // sections, section grids, slideshow repeaters, wireframes or menus), so the
  // rest of Wix's limit list holds by construction; this is the one the model
  // could otherwise violate silently.
  const popups = Object.values(out).flat().filter((s) => s !== undefined && s.kind === "popup").length;
  if (popups > 1) {
    throw new TypeError(`slots: a page carries at most one popup — found ${popups}`);
  }
  return out;
}

// ---- SEO (Wix SEO panel): the page-level block's boundary -------------------
// The manual's limits are the law here: up to 10 additional tags, only
// <meta>/<link>, no tag Wix creates itself; up to 5 JSON-LD markups; social
// titles below 80 and descriptions below 300 characters.
// https://support.wix.com/en/article/adding-additional-meta-tags-to-your-sites-pages
// https://support.wix.com/en/article/customizing-the-social-share-settings-for-your-sites-pages
const URL_OR_PATH_RE = /^(https?:\/\/[^\s"'<>]+|\/[^\s"'<>]*|[A-Za-z0-9._~\-/]+)$/;
const urlOrPathV = (v: unknown, path: string, max = 2000): string => {
  const s = stringOf(v, path, { max });
  if (!URL_OR_PATH_RE.test(s)) throw new TypeError(`${path}: expected an absolute URL or a site path`);
  return s;
};
const WIX_META_NAMES = new Set(["description", "robots", "viewport", "charset", "theme-color"]);
const WIX_LINK_RELS = new Set(["canonical"]);

function parseSeo(x: unknown): Record<string, unknown> {
  const o = reqObj(x, "seo");
  const out: Record<string, unknown> = {};
  if (o["canonical"] !== undefined) out["canonical"] = urlOrPathV(o["canonical"], "seo.canonical");
  // 'Let search engines index this page' — boolean, both directions accepted
  if (o["index"] !== undefined) out["index"] = boolOf(o["index"], "seo.index");
  if (o["tags"] !== undefined) {
    const arr = arrayOf(o["tags"], "seo.tags");
    if (arr.length > 10) throw new TypeError(`seo.tags: at most 10 additional tags per page — got ${arr.length}`);
    out["tags"] = arr.map((raw, i) => {
      const t = reqObj(raw, `seo.tags[${i}]`);
      const type = enumV(t["type"], `seo.tags[${i}].type`, ["meta", "link"]);
      if (type === "meta") {
        const name = stringOf(t["name"], `seo.tags[${i}].name`, { max: 80 });
        if (!/^[A-Za-z][A-Za-z0-9:._-]*$/.test(name)) throw new TypeError(`seo.tags[${i}].name: expected a meta name`);
        const lower = name.toLowerCase();
        // the manual: you can't add a tag Wix already created
        if (WIX_META_NAMES.has(lower) || lower.startsWith("og:") || lower.startsWith("x:") || lower.startsWith("twitter:")) {
          throw new TypeError(`seo.tags[${i}].name: "${name}" duplicates a tag Wix creates automatically`);
        }
        return { type, name, content: stringOf(t["content"], `seo.tags[${i}].content`, { max: 2000 }) };
      }
      const rel = stringOf(t["rel"], `seo.tags[${i}].rel`, { max: 60 });
      if (!/^[A-Za-z][A-Za-z0-9._-]*$/.test(rel)) throw new TypeError(`seo.tags[${i}].rel: expected a link rel`);
      if (WIX_LINK_RELS.has(rel.toLowerCase())) throw new TypeError(`seo.tags[${i}].rel: "${rel}" duplicates a tag Wix creates automatically`);
      return { type, rel, href: urlOrPathV(t["href"], `seo.tags[${i}].href`) };
    });
  }
  if (o["jsonLd"] !== undefined) {
    const arr = arrayOf(o["jsonLd"], "seo.jsonLd");
    if (arr.length > 5) throw new TypeError(`seo.jsonLd: at most 5 markups per page — got ${arr.length}`);
    out["jsonLd"] = arr.map((raw, i) => {
      const m = reqObj(raw, `seo.jsonLd[${i}]`);
      if (!isJsonValue(m)) throw new TypeError(`seo.jsonLd[${i}]: expected plain JSON-LD`);
      const bytes = JSON.stringify(m);
      if (bytes.length > 20_000) throw new TypeError(`seo.jsonLd[${i}]: over 20 KB — split or trim the markup`);
      return m;
    });
  }
  if (o["social"] !== undefined) {
    const s = reqObj(o["social"], "seo.social");
    const outS: Record<string, unknown> = {};
    if (s["title"] !== undefined) outS["title"] = stringOf(s["title"], "seo.social.title", { max: 80 });
    if (s["description"] !== undefined) outS["description"] = stringOf(s["description"], "seo.social.description", { max: 300 });
    if (s["image"] !== undefined) outS["image"] = urlOrPathV(s["image"], "seo.social.image");
    if (s["siteName"] !== undefined) outS["siteName"] = stringOf(s["siteName"], "seo.social.siteName", { max: 100 });
    if (s["url"] !== undefined) outS["url"] = urlOrPathV(s["url"], "seo.social.url");
    if (s["x"] !== undefined) {
      const xo = reqObj(s["x"], "seo.social.x");
      const outX: Record<string, unknown> = {};
      if (xo["card"] !== undefined) outX["card"] = enumV(xo["card"], "seo.social.x.card", ["large", "small"]);
      if (xo["title"] !== undefined) outX["title"] = stringOf(xo["title"], "seo.social.x.title", { max: 80 });
      if (xo["description"] !== undefined) outX["description"] = stringOf(xo["description"], "seo.social.x.description", { max: 300 });
      if (xo["image"] !== undefined) outX["image"] = urlOrPathV(xo["image"], "seo.social.x.image");
      if (Object.keys(outX).length) outS["x"] = outX;
    }
    if (Object.keys(outS).length) out["social"] = outS;
  }
  return out;
}

// ---- CUSTOM CODE (Wix: Settings > Custom Code → "+ Add Custom Code") --------
// The manual's add dialog is the boundary: a name ("Enter a name for your
// code"), the snippet itself, one of exactly three placements ("Place Code in:
// Head, Body – start, or Body – end" — the manual states no default, so a
// missing placement is refused by name), and the Code Type category
// (Essential / Marketing / Analytic / Functional; the categorizing article says
// code is treated as Essential by default, so that is the only defaulted
// field). Snippets are the author's code — no format law — but a snippet that
// contains the block's own closing marker would truncate its verbatim slice and
// break the byte law, so that one sequence is refused by name.
// https://support.wix.com/en/article/wix-editor-embedding-custom-code-on-your-site
// https://support.wix.com/en/article/categorizing-your-custom-code
// The vocabularies are single-sourced in page-model (compose reads them too).
const CUSTOM_CLOSE = "<!--/nn-custom-->";
const SITE_CUSTOM_CLOSE = "<!--/nn-site-custom-->";

function parseCustom(x: unknown): PageModel["custom"] {
  const out: NonNullable<PageModel["custom"]> = [];
  const legacy = (key: "head" | "body", placement: "head" | "body-end") => {
    if (x === null || typeof x !== "object" || Array.isArray(x)) return;
    const raw = (x as Record<string, unknown>)[key];
    if (raw === undefined) return;
    const code = stringOf(raw, `custom.${key}`, { max: 65536 });
    if (!code.trim()) return;
    out.push({
      name: key === "head" ? "Custom head code" : "Custom body code",
      code,
      placement,
      category: "essential",
    });
  };
  // The pre-dialog ISSUE-47 shape was `{head, body}`. Old saved pages and old
  // drafts must keep opening, so the door normalizes that shape instead of
  // refusing it — Head stays Head, body was emitted at the end of <body>.
  if (x !== null && typeof x === "object" && !Array.isArray(x)) {
    legacy("head", "head");
    legacy("body", "body-end");
    return out.length ? out : undefined;
  }
  const arr = arrayOf(x, "custom");
  if (arr.length > 50) throw new TypeError(`custom: at most 50 snippets per page — got ${arr.length}`);
  arr.forEach((rawItem, i) => {
    const o = reqObj(rawItem, `custom[${i}]`);
    const name = stringOf(o["name"], `custom[${i}].name`, { max: 100 }).trim();
    if (!name) throw new TypeError(`custom[${i}].name: expected a name for your code`);
    const code = stringOf(o["code"], `custom[${i}].code`, { max: 65536 });
    if (!code.trim()) throw new TypeError(`custom[${i}].code: expected the code snippet`);
    if (code.includes(CUSTOM_CLOSE)) {
      throw new TypeError(`custom[${i}].code: contains "${CUSTOM_CLOSE}", which would end the snippet early`);
    }
    const placement = enumV(o["placement"], `custom[${i}].placement`, CUSTOM_PLACEMENTS);
    const category = o["category"] === undefined ? "essential" : enumV(o["category"], `custom[${i}].category`, CUSTOM_CATEGORIES);
    out.push({
      name,
      code,
      placement: placement as (typeof CUSTOM_PLACEMENTS)[number],
      category: category as (typeof CUSTOM_CATEGORIES)[number],
    });
  });
  return out.length ? out : undefined;
}

/**
 * SITE-LEVEL custom code — the Wix dashboard's Settings > Custom Code list.
 * The Add dialog's third field is the one a page model cannot hold:
 *
 *   "Add Code to Pages": "All pages" (the manual: "including any new pages that
 *   you create in the future") or "Choose specific pages". All pages then asks
 *   whether to "load the code only once per visit, or on each page your visitor
 *   opens."
 *
 * The manual publishes no default for either choice, so both are REQUIRED: a
 * snippet without a scope, or an all-pages snippet without a load choice, is
 * refused by name. "specific-pages" without at least one page is refused too —
 * a picker that selects nothing adds code to nothing. The page names are the
 * registry's vocabulary, with "home" for the site's home page (Wix's picker
 * lists Home). These records live beside the page registry (aside/<site>/
 * custom.json, KV "custom:<site>"), never on a page model.
 */
export function siteCustomFromRaw(x: unknown): SiteCustomCode[] {
  // the toolbox speaks ParseError; this contract (and the 400 mapping) speaks
  // TypeError, with the named field path intact — the page door's own style
  try {
    return parseSiteCustom(x);
  } catch (e) {
    if (e instanceof ParseError) throw new TypeError(e.message);
    throw e;
  }
}

function parseSiteCustom(x: unknown): SiteCustomCode[] {
  // tolerate the registry record shape as well as the bare array
  const value = x !== null && typeof x === "object" && !Array.isArray(x) && "custom" in x
    ? (x as Record<string, unknown>)["custom"]
    : x;
  const arr = arrayOf(value, "custom");
  if (arr.length > 50) throw new TypeError(`custom: at most 50 site snippets — got ${arr.length}`);
  const out: SiteCustomCode[] = [];
  arr.forEach((rawItem, i) => {
    const o = reqObj(rawItem, `custom[${i}]`);
    const name = stringOf(o["name"], `custom[${i}].name`, { max: 100 }).trim();
    if (!name) throw new TypeError(`custom[${i}].name: expected a name for your code`);
    const code = stringOf(o["code"], `custom[${i}].code`, { max: 65536 });
    if (!code.trim()) throw new TypeError(`custom[${i}].code: expected the code snippet`);
    if (code.includes(CUSTOM_CLOSE) || code.includes(SITE_CUSTOM_CLOSE)) {
      throw new TypeError(`custom[${i}].code: contains a custom-code closing marker, which would end the snippet early`);
    }
    const placement = enumV(o["placement"], `custom[${i}].placement`, CUSTOM_PLACEMENTS) as CustomPlacement;
    const category = (o["category"] === undefined
      ? "essential"
      : enumV(o["category"], `custom[${i}].category`, CUSTOM_CATEGORIES)) as CustomCategory;
    const scope = enumV(o["scope"], `custom[${i}].scope`, CUSTOM_SCOPES, 20) as CustomScope;
    if (scope === "all-pages") {
      if (o["pages"] !== undefined) {
        throw new TypeError(`custom[${i}].pages: "All pages" includes every page — remove the page list`);
      }
      // The manual shows the once-per-visit / each-page-view choice but names
      // no default; refuse an absent one rather than inventing it.
      const load = enumV(o["load"], `custom[${i}].load`, CUSTOM_LOADS, 20) as CustomLoad;
      out.push({ name, code, placement, category, scope, load });
      return;
    }
    if (o["load"] !== undefined) {
      throw new TypeError(`custom[${i}].load: the load choice applies to "All pages" only`);
    }
    const rawPages = arrayOf(o["pages"], `custom[${i}].pages`);
    if (rawPages.length === 0) throw new TypeError(`custom[${i}].pages: choose at least one page`);
    if (rawPages.length > 100) throw new TypeError(`custom[${i}].pages: at most 100 pages — got ${rawPages.length}`);
    const pages: string[] = [];
    rawPages.forEach((p, k) => {
      const page = stringOf(p, `custom[${i}].pages[${k}]`, { max: 40 });
      if (page !== SITE_CUSTOM_HOME && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(page)) {
        throw new TypeError(`custom[${i}].pages[${k}]: expected a page name (letters, digits, dashes) or "home"`);
      }
      if (pages.includes(page)) throw new TypeError(`custom[${i}].pages[${k}]: "${page}" is listed twice`);
      pages.push(page);
    });
    out.push({ name, code, placement, category, scope, pages });
  });
  return out;
}

/**
 * WIX-BP: the page's additional breakpoints. "You can add up to 3 additional
 * breakpoints" and "up to 6 different breakpoints for each page / master
 * section" — the three built-ins are implicit, so at most 3 are stored here.
 * Each carries a stable slug id and an upper bound that partitions the
 * sub-desktop range (the engine's own bound — the manual publishes no number;
 * see breakpoints.ts additionalMaxOK). Ids must not squat on a built-in.
 */
function parseBreakpoints(x: unknown): PageModel["breakpoints"] {
  const arr = arrayOf(x, "breakpoints");
  if (arr.length > MAX_ADDITIONAL_BREAKPOINTS) {
    throw new TypeError(`breakpoints: at most ${MAX_ADDITIONAL_BREAKPOINTS} additional breakpoints per page (Wix's six with the three built-ins) — got ${arr.length}`);
  }
  const out: AdditionalBreakpoint[] = [];
  const ids = new Set<string>();
  const bounds: number[] = [];
  arr.forEach((raw, i) => {
    const o = reqObj(raw, `breakpoints[${i}]`);
    const id = stringOf(o["id"], `breakpoints[${i}].id`, { max: 24 });
    if (!/^[a-z][a-z0-9-]{0,23}$/.test(id)) throw new TypeError(`breakpoints[${i}].id: expected a lowercase slug (letters, digits, hyphens)`);
    if (RESERVED_BREAKPOINT_IDS.includes(id)) throw new TypeError(`breakpoints[${i}].id: "${id}" is a built-in breakpoint — pick another name`);
    if (ids.has(id)) throw new TypeError(`breakpoints[${i}].id: "${id}" collides with another additional breakpoint`);
    ids.add(id);
    const max = o["max"];
    if (typeof max !== "number" || !additionalMaxOK(max, bounds)) {
      throw new TypeError(`breakpoints[${i}].max: expected an integer ${MIN_VIEWPORT + 1}-1000 that no other breakpoint uses`);
    }
    bounds.push(max);
    out.push({ id, max });
  });
  return out.length ? out : undefined;
}

/**
 * Parse the studio's compose payload into a PageModel. Throws a TypeError
 * with a named field path on the first violation (the HTTP layer maps that
 * to a 400); never throws anything else for bad input.
 */
export function pageModelFromRaw(x: unknown): PageModel {
  try {
    const o = reqObj(x, "page");
    const title = reqString(o, "title", { max: 200 });
    // the theme is optional, but when present it must be a WORLDS key — the
    // palette registry is the only door (membership checked like parseChannel's)
    const themeName = optString(o, "theme", { max: 40 });
    if (themeName !== undefined && !Object.keys(WORLDS).includes(themeName)) {
      throw new TypeError(`theme: "${themeName}" is not a known world`);
    }
    const layoutName = reqString(o, "layout", { max: 20 });
    const layout = PAGE_LAYOUTS.find((l) => l === layoutName);
    if (!layout) {
      throw new TypeError(
        `layout: "${layoutName}" is not a known layout (expected one of ${PAGE_LAYOUTS.join(" | ")})`,
      );
    }
    // IRIS-C1: description + palette ride the boundary too — the Mirror's
    // Page section and Role editor write them; dropping them here would
    // silently erase every page-meta and re-skin on each compose
    const description = optString(o, "description", { max: 400 });
    let palette: Record<string, string> | undefined;
    if (o["palette"] !== undefined && o["palette"] !== null) {
      const rawPal = reqObj(o["palette"], "palette");
      palette = {};
      for (const [k, v] of Object.entries(rawPal)) {
        if (typeof v !== "string") throw new TypeError(`palette.${k}: expected a string, got ${typeof v}`);
        palette[k] = v;
      }
    }
  // ISSUE-47: the author's own head/body bytes — strings, size-capped, no
  // format law (they are code, the author's own); the composed page's laws
  // still judge what they carry
  // ISSUE-46: the content collections — the schema (fields) and the records
  // (rows of strings); names unique, sizes sane. The values are the authors'.
  let collectionsFinal: ContentCollection[] | undefined;
  const collRaw2 = o["collections"];
  if (collRaw2 !== undefined && collRaw2 !== null) {
    const arr = arrayOf(collRaw2, "collections");
    const names = new Set<string>();
    const collectionsOut: ContentCollection[] = arr.map((raw, j) => {
      const co = reqObj(raw, `collections[${j}]`);
      const name = stringOf(co["name"], `collections[${j}].name`, { max: 60 });
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      if (!slug) throw new TypeError(`collections[${j}].name: expected a name with letters or digits`);
      if (names.has(slug)) throw new TypeError(`collections[${j}].name: "${name}" collides with another collection`);
      names.add(slug);
      const fields = arrayOf(co["fields"] ?? [], `collections[${j}].fields`).map((f, k) => stringOf(f, `collections[${j}].fields[${k}]`, { max: 30 }));
      if (fields.length === 0 || fields.length > 12) throw new TypeError(`collections[${j}].fields: expected 1-12 fields`);
      const records = arrayOf(co["records"] ?? [], `collections[${j}].records`).slice(0, 200).map((r, k) => {
        const ro = reqObj(r, `collections[${j}].records[${k}]`);
        const outR: Record<string, string> = {};
        for (const f of fields) {
          const v = ro[f];
          outR[f] = v === undefined ? "" : stringOf(v, `collections[${j}].records[${k}].${f}`, { max: 2000 });
        }
        return outR;
      });
      return { name, fields, records };
    });
    if (collectionsOut.length) collectionsFinal = collectionsOut;
  }
  // ISSUE-47/ISSUE-custom: the author's own code snippets — the Wix add-dialog
  // shape (array of {name, code, placement, category}) or the legacy {head,
  // body} object, normalized. The composed page's laws still judge what the
  // snippets carry.
  let customOut: PageModel["custom"] = undefined;
  const customRaw = o["custom"];
  if (customRaw !== undefined && customRaw !== null) customOut = parseCustom(customRaw);
  // WIX-BP: the page's additional breakpoints ride the boundary too — the
  // device toggles write them, and the section override keys are checked against
  // the ids they declare.
  let breakpointsOut: PageModel["breakpoints"] = undefined;
  const bpPageRaw = o["breakpoints"];
  if (bpPageRaw !== undefined && bpPageRaw !== null) breakpointsOut = parseBreakpoints(bpPageRaw);
  let designOut: Record<string, unknown> | undefined;
  // ISSUE-41: the design tokens ride the boundary — named text styles and
  // swatches with the same shape laws as the instance style, plus the token
  // slug collision law (two styles slugging the same would silently share a
  // class). A reference to a missing token is not a wire lie — compose just
  // binds nothing — but a malformed token is refused by name.
  const designRaw2 = o["design"];
  if (designRaw2 !== undefined && designRaw2 !== null) {
    const d = reqObj(designRaw2, "design");
    const outD: Record<string, unknown> = {};
    const slugs = new Set<string>();
    const slugOf = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (d["textStyles"] !== undefined) {
      const arr = arrayOf(d["textStyles"], "design.textStyles");
      outD["textStyles"] = arr.map((raw, j) => {
        const t = reqObj(raw, `design.textStyles[${j}]`);
        const name = stringOf(t["name"], `design.textStyles[${j}].name`, { max: 60 });
        const slug = slugOf(name);
        if (!slug) throw new TypeError(`design.textStyles[${j}].name: expected a name with letters or digits`);
        if (slugs.has("ts:" + slug)) throw new TypeError(`design.textStyles[${j}].name: "${name}" collides with another token`);
        slugs.add("ts:" + slug);
        const outT: Record<string, unknown> = { name };
        if (t["fontFamily"] !== undefined) {
          const fs = stringOf(t["fontFamily"], `design.textStyles[${j}].fontFamily`, { max: 80 });
          if (!/^[\w ,'-]+$/.test(fs)) throw new TypeError(`design.textStyles[${j}].fontFamily: expected a font family list`);
          outT["fontFamily"] = fs;
        }
        for (const [k, max] of [["fontSize", 200], ["fontWeight", 900]] as const) {
          const v = t[k];
          if (v !== undefined) {
            if (typeof v !== "number" || !Number.isFinite(v) || v <= 0 || v > max) throw new TypeError(`design.textStyles[${j}].${k}: expected a sane positive number`);
            outT[k] = v;
          }
        }
        if (t["lineHeight"] !== undefined) {
          const v = t["lineHeight"];
          if (typeof v !== "number" || !Number.isFinite(v) || v < 0.5 || v > 4) throw new TypeError(`design.textStyles[${j}].lineHeight: expected 0.5-4`);
          outT["lineHeight"] = v;
        }
        if (t["textColor"] !== undefined) {
          const cs = stringOf(t["textColor"], `design.textStyles[${j}].textColor`, { max: 60 });
          if (!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$|^var\(--[a-z0-9-]+\)$/.test(cs)) throw new TypeError(`design.textStyles[${j}].textColor: expected a color, a role var, or a swatch var`);
          outT["textColor"] = cs;
        }
        return outT;
      });
    }
    if (d["swatches"] !== undefined) {
      const arr = arrayOf(d["swatches"], "design.swatches");
      outD["swatches"] = arr.map((raw, j) => {
        const t = reqObj(raw, `design.swatches[${j}]`);
        const name = stringOf(t["name"], `design.swatches[${j}].name`, { max: 60 });
        const slug = slugOf(name);
        if (!slug) throw new TypeError(`design.swatches[${j}].name: expected a name with letters or digits`);
        if (slugs.has("sw:" + slug)) throw new TypeError(`design.swatches[${j}].name: "${name}" collides with another token`);
        slugs.add("sw:" + slug);
        const cs = stringOf(t["color"], `design.swatches[${j}].color`, { max: 60 });
        if (!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$/.test(cs)) throw new TypeError(`design.swatches[${j}].color: expected a literal color`);
        return { name, color: cs };
      });
    }
    if (Object.keys(outD).length) designOut = outD;
  }
  let seoOut: Record<string, unknown> | undefined;
  if (o["seo"] !== undefined && o["seo"] !== null) seoOut = parseSeo(o["seo"]);
    return {
      title,
      theme: themeName,
      layout,
      slots: parseSlots(o["slots"], [
        ...BUILTIN_BREAKPOINTS.filter((b) => b.id !== "desktop").map((b) => b.id),
        ...(breakpointsOut ?? []).map((b) => b.id),
      ]),
      ...(description !== undefined ? { description } : {}),
      ...(seoOut !== undefined ? { seo: seoOut } : {}),
      ...(palette !== undefined ? { palette } : {}),
      ...(designOut !== undefined ? { design: designOut } : {}),
      ...(customOut !== undefined ? { custom: customOut } : {}),
      ...(collectionsFinal !== undefined ? { collections: collectionsFinal } : {}),
      ...(breakpointsOut !== undefined ? { breakpoints: breakpointsOut } : {}),
    };
  } catch (e) {
    // the toolbox speaks ParseError; the contract here (and the 400 mapping)
    // speaks TypeError — translate, keeping the named field path intact
    if (e instanceof ParseError) throw new TypeError(e.message);
    throw e;
  }
}
