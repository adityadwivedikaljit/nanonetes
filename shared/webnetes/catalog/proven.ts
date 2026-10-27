// shared/webnetes/catalog/proven.ts — the seam (S of SOLID, round 2): the
// wrapper that lifts a proven ComponentDefinition into a CitizenDef (the
// container law + the region mark applied around the delegated bytes). One
// narrow, visible narrowing; the definitions pass through cast-free.

import type { CitizenDef, CitizenProps, PropSpec } from "./types.ts";

interface ProvenDef {
  render(props: unknown, variant?: string): string;
  extract(html: string, slug: string): unknown;
}

export const markAndType = (kind: string, inner: string): string =>
`<style>[data-component="${kind}"]{container-type:inline-size;display:block}</style>
<div data-component="${kind}">
${inner}
</div>`;

/** the erase signature (ISP): unknown-params accept any definition's methods
 *  (method bivariance), unknown-returns accept any props — the proven
 *  ComponentDefinitions pass through WITHOUT casts; the one narrowing below
 *  is the seam's single, visible type decision */
interface ProvenDef {
  render(props: unknown, variant?: string): string;
  extract(html: string, slug: string): unknown;
}

export const wrap = (
  kind: string,
  name: string,
  category: string,
  variants: readonly string[],
  propSpecs: readonly PropSpec[],
  defaults: () => CitizenProps,
  def: ProvenDef,
): CitizenDef => ({
  kind,
  name,
  category,
  variants,
  propSpecs,
  defaults,
  render: (p, v) => markAndType(kind, def.render(p, v)),
  extract: (html, slug) => def.extract(html, slug ?? "catalog") as CitizenProps,
});

