/**
 * THE CATALOG TYPES — the tiered customization contract.
 *
 * A CitizenDef is the Flutter class, translated: kind is the class name,
 * variants are the named constructors, propSpecs are the typed inspector —
 * stratified into tiers so the necessary sits on top and the berserk is
 * reachable but flagged — and the container law holds by construction.
 */
export type PropTier = "recommended" | "advanced" | "berserk";

export type PropType =
  | "text"
  | "longtext"
  | "url"
  | "number"
  | "enum"
  | "color"
  | "range"
  | "list"
  | "media";

import type { LawId } from "../laws.ts";

export interface PropSpec {
  name: string;
  tier: PropTier;
  type: PropType;
  label: string;
  /** inclusive bounds for number props (the guardrail, not the cage) */
  range?: readonly [number, number];
  /** the increment a range value moves in (the granular nudge) */
  step?: number;
  /** the unit a range value is expressed in (e.g. "rem") */
  unit?: string;
  /** the choices for enum props */
  options?: readonly string[];
  /** the row spec for list props — recursive, so a list of lists is legal */
  item?: PropSpec;
  /** the media kinds a media prop accepts (e.g. "image/*", ".mp4") */
  accept?: readonly string[];
  /** the entry law: a prop the Mirror refuses to leave empty (the honesty
   *  law lives at entry — the battery checks it, the inspector marks it) */
  required?: true;
  /** the variant whose bytes this prop applies to (e.g. the gallery's
   *  playback toggles own the carousel) — the Mirror hides the row for
   *  every other variant, and the render side keeps the other variants'
   *  bytes byte-identical without it (the dormancy law) */
  whenVariant?: string;
  /** the ground law this prop touches, when it does (a real statute id — the compiler checks it) */
  law?: LawId;
  /** the teaching copy the inspector shows under the field — what this changes
   *  on the page, in product voice (≤200 chars; no lorem, no repetition) */
  description?: string;
}

export type CitizenProps = Record<string, unknown>;

/**
 * The citizen contract, SEGREGATED BY CONSUMER (I of SOLID): the layout
 * engine composes through RendersCitizen and never sees the inspector's
 * half; the studio manifest describes through DescribesCitizen and never
 * sees the render half. CitizenDef is both — what the registry provides.
 */
export interface RendersCitizen {
  readonly kind: string;
  readonly variants: readonly string[];
  render(props: CitizenProps, variant?: string): string;
  /** slug, when the caller knows it, rides into drift errors (L of SOLID:
   *  same interface, equally-informed failures). */
  extract(html: string, slug?: string): CitizenProps;
}

export interface DescribesCitizen {
  readonly kind: string;
  readonly name: string;
  /** The library tab this citizen files under (travels in the manifest —
   * the studio never hardcodes the mapping; O of SOLID round 2). */
  readonly category: string;
  readonly variants: readonly string[];
  readonly propSpecs: readonly PropSpec[];
  defaults(): CitizenProps;
}

export interface CitizenDef extends RendersCitizen, DescribesCitizen {}
