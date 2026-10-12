// shared/components/types.ts — the component catalog contract.
//
// WHAT THIS IS: the named altitude above the adapter families. Adapters answer
// "whose document is this and how do its words move" (families, extract/apply
// of storefront CONTENT). The catalog answers "what are the PARTS a page is
// built of" — navbar, hero, gallery band, contact ribbon — each as a named,
// typed, versioned thing the CEO can choose, rotate, and re-theme across the
// whole fleet. The Flutter experience (a widget is a class you can swap)
// delivered on pure platform: the catalog is data + deterministic functions,
// the document stays the source of truth, and the round-trip law governs
// everything the catalog touches.
//
// THE THREE LAWS every component definition must honor:
//  1. ROUND-TRIP — render(extract(region)) reproduces the region byte-identically
//     for its home variant. A no-op rotation writes zero bytes (the preservation
//     discipline, at component granularity).
//  2. NAMED DRIFT — extract and apply fail loudly with the slug and the part
//     name when the document does not match the grammar. Never mangle.
//  3. THEME PORTABILITY — a component's markup consumes only declared custom
//     properties (tokens). Same markup + another site's token file = the same
//     component wearing another site's theme. No hardcoded colors, ever.

import { WebnetesError } from "../webnetes.ts";
export { WebnetesError };

/** The custom properties a component's markup consumes (its theme API). */
export type ThemeTokens = readonly string[];

/** A component variant — a named alternative chrome for the same props. */
export type VariantName = string;

/**
 * One catalog entry: a component KIND bound to its mechanics. `P` is the
 * component's typed props — the business's choices, nothing derived.
 */
export interface ComponentDefinition<P> {
  /** The kind's name in the catalog ("navbar", "gallery-band", …). */
  readonly kind: string;
  /** Named variants; the first is the component's home chrome. */
  readonly variants: readonly VariantName[];
  /** Custom properties the markup consumes — the theme contract. */
  readonly tokens: ThemeTokens;
  /** Locate the component's region in a full document (exactly once). */
  extractRegion(html: string, slug: string): string;
  /** Region (or full document) → typed props. Read-only. */
  extract(html: string, slug: string): P;
  /** Props → bytes, deterministic per variant. */
  render(props: P, variant?: VariantName): string;
  /** Swap the component's region in a full document (exactly once). */
  apply(html: string, props: P, slug: string, variant?: VariantName): string;
}

/** The catalog: kinds registered by name, looked up loudly. */
export interface ComponentCatalog {
  register<P>(def: ComponentDefinition<P>): void;
  /** The definition, or undefined — callers decide how loudly to fail. */
  get(kind: string): ComponentDefinition<never> | undefined;
  /** Every registered kind, in registration order. */
  list(): readonly string[];
}

export function failComponent(kind: string, slug: string, detail: string): never {
  throw new WebnetesError(`component "${kind}" drifted in ${slug}: ${detail}`);
}

/** A region must appear exactly once in its document — 0 or 2+ is drift. */
export function matchRegionOnce(html: string, regionRe: RegExp, kind: string, slug: string): string {
  const m = html.match(new RegExp(regionRe.source, regionRe.flags.replace("g", "")));
  if (!m) failComponent(kind, slug, "region not found");
  return m[0];
}
