// shared/brain/categories.ts — the Mai-index structural categories
// (structures.json `category` values — closed vocabulary, data-derived).
export const STRUCTURE_CATEGORIES = [
  "Gyri, Surface Morphology",
  "Fibers",
  "Nuclei and Subcortical Brain Areas",
  "Cortex regions",
  "Ventricular system, CSF",
  "Bones, joints & soft tissue",
  "Muscles",
] as const;

export type StructureCategoryKey = (typeof STRUCTURE_CATEGORIES)[number];

export const STRUCTURE_CATEGORY_VALUES: readonly StructureCategoryKey[] =
  Object.values(STRUCTURE_CATEGORIES);

export function isStructureCategory(x: unknown): x is StructureCategoryKey {
  return typeof x === "string" && (STRUCTURE_CATEGORY_VALUES as readonly string[]).includes(x);
}
