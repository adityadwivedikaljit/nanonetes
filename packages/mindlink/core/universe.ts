// core/universe.ts — the address universe of record: every 919 structure
// class indexed by id, built once (the aggregate's addressing substrate).
import type { StructureClassType } from "./mod.ts";
import * as Structures from "../structures.generated.ts";

export const STRUCTURES_BY_ID: ReadonlyMap<string, StructureClassType> = (() => {
  const m = new Map<string, StructureClassType>();
  for (const C of Object.values(Structures)) {
    if (typeof C !== "function") continue;
    const cls = C as StructureClassType;
    m.set(new cls().id, cls);
  }
  return m;
})();
