// core/aggregate.ts — THE MINDLINK AGGREGATE (architecture charter §7).
// MindLink is a read-only knowledge base: the generated files are the store
// of record (regeneration IS persistence — there is no repository seam), and
// the registries are immutable aggregates whose invariants are validated once,
// at first construction, by buildMindLink(). Addresses are branded at the API
// seam so a raw string cannot enter as an entity of record.
import { REGION_INSTANCE_IDS, ROW_ALIASES } from "../regions/generated.ts";
import { authoredRecords, recordFor } from "../regions/registry.ts";
import { authoredStructureRecords } from "../knowledge/structures.ts";
import { authoredConnectomes, connectomeFor } from "../knowledge/connectome/registry.ts";
import { authoredQuantIds, quantitativeFor } from "../knowledge/quantitative.authored.ts";
import { STRUCTURES_BY_ID } from "./universe.ts";

/** The root aggregate of the ontology — the no-orphan law terminates here. */
export const BRAIN_ROOT = "brain";

/** A branded address of record: a region row, a structure id, or the root. */
declare const entityBrand: unique symbol;
export type EntityAddress = string & { readonly [entityBrand]: never };

const universe: ReadonlySet<string> = (() => {
  const s = new Set<string>(REGION_INSTANCE_IDS);
  for (const id of STRUCTURES_BY_ID.keys()) s.add(id);
  s.add(BRAIN_ROOT);
  return s;
})();

/** Brand a raw id into an EntityAddress — refuses anything off the ontology. */
export function entityAddress(id: string): EntityAddress {
  if (!universe.has(id)) throw new Error(`entityAddress("${id}"): not an address of record (no-orphan law)`);
  return id as EntityAddress;
}

export interface MindLinkAggregate {
  /** Canonical nodes of the connectome of record. */
  readonly nodes: readonly string[];
  /** Validated accessors — each asserts its invariants on first build. */
  recordFor(instanceId: string): ReturnType<typeof recordFor>;
  connectomeFor(instanceId: string): ReturnType<typeof connectomeFor>;
  quantitativeFor(id: string): ReturnType<typeof quantitativeFor>;
  /** Coverage of record, asserted at build. */
  readonly coverage: {
    readonly regionRows: 109;
    readonly regionDescriptions: number;
    readonly structureDescriptions: number;
    readonly connectomes: number;
    readonly quantitativeAddresses: number;
  };
}

let cached: MindLinkAggregate | undefined;

/** Construct (once) and validate the aggregate. Import-order safe: every
    invariant runs here, not as a module side effect. */
export function buildMindLink(): MindLinkAggregate {
  if (cached) return cached;

  // the region knowledge law: every row of record resolves, through aliases,
  // to an authored dual description
  const aliases = ROW_ALIASES as Readonly<Record<string, string>>;
  const undescribed = REGION_INSTANCE_IDS.filter((id) => recordFor(aliases[id] ?? id) === undefined);
  if (undescribed.length) throw new Error(`aggregate: region rows without descriptions: ${undescribed}`);

  // the pending law: nothing pending may hide — the counts of record must hold
  if (authoredRecords.length < 99) throw new Error("aggregate: region description registry under count");
  if (authoredStructureRecords.length !== 917) throw new Error("aggregate: structure knowledge must be exactly 917/919 authored (2 index-defect rows flagged)");
  if (authoredConnectomes.length < 99) throw new Error("aggregate: connectome registry under count");

  // every authored quantitative address must resolve to the ontology
  for (const id of authoredQuantIds) entityAddress(id);

  cached = {
    nodes: REGION_INSTANCE_IDS,
    recordFor: (id) => recordFor(aliases[id] ?? id),
    connectomeFor: (id) => connectomeFor(aliases[id] ?? id),
    quantitativeFor: (id) => quantitativeFor(aliases[id] ?? id),
    coverage: {
      regionRows: 109,
      regionDescriptions: authoredRecords.length,
      structureDescriptions: authoredStructureRecords.length,
      connectomes: authoredConnectomes.length,
      quantitativeAddresses: authoredQuantIds.length,
    },
  };
  return cached;
}
