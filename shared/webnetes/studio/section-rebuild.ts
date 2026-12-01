/**
 * section-rebuild.ts — the writer's rebuild, as a function. The §88 law lives here.
 *
 * The studio composes by rebuilding every section on every pass: the author's
 * model, the citizen's defaults and the unsaved draft become the section that is
 * composed. Until 2026-12-02 that rebuild was an allow-list in compose.js, a line
 * per field, and a field it did not name was dropped in silence on the next
 * compose. It struck on hidden and locked (ISSUE-8), style and size (ISSUE-48),
 * fx (ISSUE-44), grid (B-2/B-3), bp (ISSUE-40) and bind (ISSUE-46). The code's own
 * comment on the bp line read: "A field-by-field copy here is exactly how the
 * earlier §88 strikes dropped a field."
 *
 * So the field list is declared ONCE, here, and the copy is driven by it:
 *
 *   - SECTION_IDENTITY and SECTION_FIELDS name every top-level field of a
 *     section. The declaration is checked at compile time against
 *     SectionInstance: a field added to the type but not declared here fails
 *     typecheck, and so does a declared name the type does not have.
 *   - rebuildSection carries each declared field by its rule and nothing else:
 *     the copy is closed, so a key no declaration owns can never reach the model.
 *   - A declared field that its rule carries but that is missing from the result
 *     throws (assertSectionCarried). The list-driven copy makes that unreachable
 *     today; the guard is what keeps it unreachable after the next refactor.
 *
 * Pure: state in, state out. The browser reaches it through the engine bundle
 * (window.StudioEngine.rebuildSection); tests call it directly. The compose
 * pipeline validates on every pass, so a rebuilt section is always the wire's
 * input, never its own authority.
 */
import type { SectionInstance } from "../layout/page-model.ts";
import type { CitizenProps } from "../catalog/types.ts";

/** The four fields every section is built from: named by the citizen and the writer. */
export const SECTION_IDENTITY = ["kind", "variant", "id", "props"] as const;

/**
 * How a carried field rides the rebuild.
 *
 *   "value" — carried as it is, when truthy. The writer's exact semantics: an
 *             empty label, an empty map or a false flag is not carried, so a
 *             section without the field and a section with it empty compose to
 *             the same bytes.
 *   "flag"  — an editor flag (hidden, locked): carried as `true` when truthy.
 */
export type CarryRule = "value" | "flag";

/** The nine fields the writer carries besides a section's identity, in carry order. */
export const SECTION_FIELDS = [
  { name: "label", carry: "value" },
  { name: "hidden", carry: "flag" },
  { name: "locked", carry: "flag" },
  { name: "style", carry: "value" },
  { name: "size", carry: "value" },
  { name: "pos", carry: "value" },
  { name: "grid", carry: "value" },
  { name: "bp", carry: "value" },
  { name: "bind", carry: "value" },
] as const;

export type CarriedField = (typeof SECTION_FIELDS)[number]["name"];
type DeclaredField = (typeof SECTION_IDENTITY)[number] | CarriedField;

/**
 * `never` while the declaration and SectionInstance agree; otherwise the field on
 * one side that the other lacks. SECTION_DECLARATION_IS_COMPLETE turns this into a
 * compile-time gate: the constant below only typechecks when this is `never`.
 */
export type SectionDeclarationGap =
  | Exclude<keyof SectionInstance, DeclaredField>
  | Exclude<DeclaredField, keyof SectionInstance>;

/** Compile-time gate: `true` only while every section field is declared and every declared name exists. */
export const SECTION_DECLARATION_IS_COMPLETE: SectionDeclarationGap extends never ? true : false = true;

export interface RebuildContext {
  /** The section's own variant, else the citizen's first. */
  readonly variant: string;
  /** The instance id after the writer's assignment: a fresh placement adopts one before this runs. */
  readonly id: string;
  /** The author's unsaved draft for this instance; an empty object when there is none. */
  readonly draft: CitizenProps;
  /** The citizen's default props; an empty object when it has none. */
  readonly defaults: CitizenProps;
}

/** Thrown when a declared field enters the rebuild and does not leave it. */
export class SectionFieldLostError extends Error {
  constructor(readonly field: CarriedField) {
    super(`the writer's rebuild dropped "${field}": a declared section field must survive the rebuild (§88)`);
    this.name = "SectionFieldLostError";
  }
}

/** The fail-loud guard: every carried field that truthy rule says to carry must be in the result. */
export function assertSectionCarried(input: SectionInstance, output: Record<string, unknown>): void {
  // Indexed by declared name; every name is checked against SectionInstance at compile time.
  const source = input as unknown as Record<string, unknown>;
  for (const field of SECTION_FIELDS) {
    if (source[field.name] && !(field.name in output)) throw new SectionFieldLostError(field.name);
  }
}

/**
 * The §88 law as a function: rebuild one section for the compose, carrying every
 * declared field by its rule and nothing else.
 */
export function rebuildSection(section: SectionInstance, ctx: RebuildContext): SectionInstance {
  const identity: SectionInstance = {
    id: ctx.id,
    kind: section.kind,
    variant: ctx.variant,
    props: { ...ctx.defaults, ...(section.props ?? {}), ...ctx.draft },
  };
  const carried: Record<string, unknown> = {};
  // Read by declared name; every name is checked against SectionInstance at compile time.
  const source = section as unknown as Record<string, unknown>;
  for (const field of SECTION_FIELDS) {
    const value = source[field.name];
    if (value) carried[field.name] = field.carry === "flag" ? true : value;
  }
  assertSectionCarried(section, carried);
  // The identity is typed; the carried bag holds only declared fields; no cast is needed.
  return { ...identity, ...carried };
}
