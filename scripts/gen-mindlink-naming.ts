// scripts/gen-mindlink-naming.ts — the ubiquitous-language layer of the
// generator (architecture charter §1): every region row of record resolves to
// its STANDARD name and class identity here. BA codes are attributes, never
// identities; duplicate rows merge into the standard-named class.

export function pascal(name: string): string {
  return name
    .replace(/\([^)]*\)/g, " ")           // drop parentheticals from identity
    .replace(/[^A-Za-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0]!.toUpperCase() + w.slice(1))
    .join("") || "Unnamed";
}

/** Standard nomenclature for rows whose data name is a BA shorthand
    (the naming law: standard names, no BA codes, no invented nicknames). */
export const STANDARD_NAMES: Record<string, string> = {
  "ba4-r": "Primary motor cortex",
  "ba1-r": "Primary somatosensory cortex",
  "ba6-l": "Premotor cortex",
  "ba8-l": "Frontal eye field",
  "ba9-l": "Dorsolateral prefrontal cortex",
  "ba10-l": "Frontopolar cortex",
  "ba11-l": "Orbitofrontal cortex",
  "ba17-m": "Primary visual cortex",
  "ba18-m": "Visual association cortex",
  "ba22-l": "Wernicke area",
  "ba41-l": "Auditory cortex",
  "ba25-m": "Subgenual cingulate cortex",
};

/** Rows whose territory duplicates a standard-named entity — merged into it,
    the BA code carried as an attribute of the surviving class. */
export const MERGES: Record<string, { into: string; brodmannArea: string }> = {
  "ba20-l": { into: "itg-l", brodmannArea: "20" },
  "ba21-l": { into: "mtg-l", brodmannArea: "21" },
  "ba37-l": { into: "fug-l", brodmannArea: "37" },
  "ba39-l": { into: "ang-l", brodmannArea: "39" },
  "ba40-l": { into: "smg-l", brodmannArea: "40" },
  "ba44-l": { into: "ifgop-l", brodmannArea: "44" },
  "ba45-l": { into: "ifgtr-l", brodmannArea: "45" },
  "ba28-l": { into: "ec-l", brodmannArea: "28" },
  "ba23-m": { into: "cg-m-2", brodmannArea: "23/31" },
  "ba24-m": { into: "cg-m", brodmannArea: "24/32" },
};

/** Eponym attributes for merged standard rows (kept on the class). */
export const EPONYMS: Record<string, string> = {
  "ifgop-l": "Broca (opercular part)",
  "ifgtr-l": "Broca (triangular part)",
};

/** The standard (base) name of a row — after merges and standard renames. */
export function standardName(id: string, dataName: string): string {
  if (STANDARD_NAMES[id]) return STANDARD_NAMES[id]!;
  const merge = Object.entries(MERGES).find(([row]) => row === id);
  void merge;
  // special standard cleanups (parenthetical eponyms live in .name, not identity)
  const cleanups: Record<string, string> = {
    "sg-l": "Straight gyrus",
    "ttg-l": "Transverse temporal gyrus",
    "lf-l": "Lateral fissure",
    "cg-m": "Anterior cingulate gyrus",
    "cg-m-2": "Posterior cingulate gyrus",
    "ob-l": "Olfactory bulb and tract",
    "mb-mes-m": "Midbrain",
    "ofg-l": "Orbitofrontal gyri",
    "prg-r": "Precentral gyrus (face-tongue region)",
  };
  return cleanups[id] ?? dataName.replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+/g, " ").trim();
}

/** The base identity (pair-grouping key) of a row: standard name minus any
    trailing "…" qualifier rows that share the same gyrus across sides. */
export function baseKey(id: string, standard: string): string {
  // prg-r is the right side of the same gyrus as prg-l
  if (id === "prg-r") return standardName("prg-l", "Precentral gyrus");
  return standard;
}
