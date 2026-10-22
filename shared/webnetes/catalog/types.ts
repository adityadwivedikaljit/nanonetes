/**
 * THE CATALOG TYPES — the tiered customization contract.
 *
 * A CitizenDef is the Flutter class, translated: kind is the class name,
 * variants are the named constructors, propSpecs are the typed inspector —
 * stratified into tiers so the necessary sits on top and the berserk is
 * reachable but flagged — and the container law holds by construction.
 */
export type PropTier = "recommended" | "advanced" | "berserk";

export type PropType = "text" | "longtext" | "url" | "number" | "enum";

export interface PropSpec {
  name: string;
  tier: PropTier;
  type: PropType;
  label: string;
  /** inclusive bounds for number props (the guardrail, not the cage) */
  range?: readonly [number, number];
  /** the choices for enum props */
  options?: readonly string[];
  /** the ground law this prop touches, when it does */
  law?: string;
}

export type CitizenProps = Record<string, unknown>;

export interface CitizenDef {
  kind: string;
  name: string;
  variants: readonly string[];
  propSpecs: readonly PropSpec[];
  defaults(): CitizenProps;
  render(props: CitizenProps, variant?: string): string;
  extract(html: string): CitizenProps;
}
