// knowledge/instruments.ts — G1: THE INSTRUMENT/BATTERY SCHEMA OF RECORD
// (roadmap 027 Phase G), typed to region and network addresses.
//
// Everything here is governed by the laws handed down across Phases A–F:
//   • THE ADDRESS LAW: an instrument's targets are EntityAddresses of record
//     (branded, no-orphan-checked) — a raw string cannot pose as a brain part.
//   • THE KEY CROSSWALK: the battery's region keys (the 26 editorial keys the
//     33 test modules declare) resolve to anchored parts through
//     BATTERY_KEY_TARGETS — the anatomical equivalences of record, checked
//     against the universe at build.
//   • THE VOCABULARY LAW: modalities are F1 kinds (guard-checked); claims are
//     F3 psychometric kinds (guard-checked) with evidence — never adjectives.
//   • THE GROUP LAW: every instrument belongs to one of the battery's own
//     groups (the closed set the 33 modules declare — no invented groups).
//
// G1 delivers the schema + the 33-instrument seed of record (extracted from
// the battery modules — id, name, group, minutes, region keys; nothing
// invented). G2 authors the psychometric depth; G3 the modulating games.

import { isModality, type ModalityKind } from "./modality.ts";
import { isValidityKind, isReliabilityKind, type PsychometricClaim } from "./psychometrics.ts";

/** The battery's own groups — the closed set the 33 modules declare. */
export const INSTRUMENT_GROUPS = {
  attention: "Attention & cognitive control",
  decision: "Decision-making & risk",
  selfreport: "Self-report scales",
  workingmemory: "Working memory & speed",
} as const;

export type InstrumentGroup = keyof typeof INSTRUMENT_GROUPS;

export const INSTRUMENT_GROUP_VALUES: readonly InstrumentGroup[] =
  Object.keys(INSTRUMENT_GROUPS) as readonly InstrumentGroup[];

export function isInstrumentGroup(x: unknown): x is InstrumentGroup {
  return typeof x === "string" && x in INSTRUMENT_GROUPS;
}

/** Group label → the closed key (parse-don't-assert at the seed boundary). */
export function instrumentGroupOf(label: string): InstrumentGroup | undefined {
  const hit = (Object.entries(INSTRUMENT_GROUPS) as [InstrumentGroup, string][])
    .find(([, v]) => v === label);
  return hit?.[0];
}

/** THE KEY CROSSWALK OF RECORD: battery region key → anchored part ids.
    The anatomical equivalences the clinic view used editorially, now typed
    and universe-checked. Keys without an anchored twin resolve through their
    structure ids (also EntityAddresses). */
export const BATTERY_KEY_TARGETS: Readonly<Record<string, readonly string[]>> = {
  acc: ["cg-m"],            // anterior cingulate
  acn: ["cg-m"],            // anterior cingulate (accumbens-adjacent per the clinic map)
  amy: ["amg-l"],
  aud: ["ttg-l", "stg-l", "ba41-l"],
  broca: ["ifgop-l", "ifgtr-l"],
  cer: ["ch-l", "dt-l"],
  dlpfc: ["mfg-l", "ba9-l"],
  fpc: ["fp-m"],
  fug: ["fug-l"],
  hip: ["hi-l"],
  ins: ["ins-l"],
  itg: ["itg-l"],
  m1: ["prg-l", "ba4-r"],
  ofc: ["ofg-l", "ifgor-l"],
  phg: ["phg-l", "ec-l"],
  psc: ["cg-m-2", "pcun-m"],
  pul: ["th-l"],
  sma: ["sma-m"],
  smg: ["smg-l", "ang-l"],
  spl: ["spl-l", "pcun-m"],
  stg: ["stg-l"],
  stn: ["th-l"],            // subthalamic territory: thalamic address of record
  thal: ["th-l"],
  vassoc: ["ocp-m", "cun-m"],
  vis: ["cun-m", "lgg-m"],
  vmpfc: ["fp-m", "ifgor-l"],
  vlpfcR: ["ifgor-l"],
};

/** The final instrument shape — Phase G's product units, typed to the brain. */
export interface InstrumentProfile {
  readonly id: string;
  readonly name: string;
  readonly group: InstrumentGroup;
  /** What the instrument measures (the module's own `measures` line). */
  readonly measures: string;
  /** Administration minutes (the module's own `minutes`). */
  readonly minutes: number;
  /** The battery module of record (page-side source of truth). */
  readonly source: string;
  /** Brain targets — EntityAddresses (branded at build by the registry). */
  readonly targets: readonly string[];
  /** The F1 modality kinds the instrument exercises. */
  readonly modalities: readonly ModalityKind[];
  /** F3 psychometric claims (kind + evidence). G2 authors the depth. */
  readonly claims: readonly PsychometricClaim[];
  /** The module's own reference line (citations of the instrument itself). */
  readonly refs?: string;
}

/** The battery of record: a validated, ordered collection. */
export interface BatteryProfile {
  readonly id: string;
  readonly name: string;
  readonly instruments: readonly InstrumentProfile[];
  /** Sum of the instruments' administration minutes. */
  readonly totalMinutes: number;
  /** The groups covered (the battery must span its own group set). */
  readonly groups: readonly InstrumentGroup[];
}

/** Validation law — refuses bad targets, modalities, claims, groups,
    duplicate ids. `resolve` is injected (the universe check lives in the
    aggregate; the schema stays dependency-light). */
export function validateInstrument(
  inst: InstrumentProfile,
  resolve: (id: string) => void,
  seen: ReadonlySet<string>,
): void {
  if (seen.has(inst.id)) throw new Error(`instrument "${inst.id}": duplicate id`);
  if (!isInstrumentGroup(inst.group)) {
    throw new Error(`instrument "${inst.id}": unknown group "${String(inst.group)}"`);
  }
  if (!inst.targets.length) throw new Error(`instrument "${inst.id}": no brain targets`);
  for (const t of inst.targets) resolve(t);
  if (!inst.modalities.length) throw new Error(`instrument "${inst.id}": no modalities`);
  for (const m of inst.modalities) {
    if (!isModality(m)) throw new Error(`instrument "${inst.id}": unknown modality "${String(m)}"`);
  }
  for (const c of inst.claims) {
    if (!isValidityKind(c.kind) && !isReliabilityKind(c.kind)) {
      throw new Error(`instrument "${inst.id}": unknown claim kind "${String(c.kind)}"`);
    }
    if (!c.evidence) throw new Error(`instrument "${inst.id}": claim without evidence`);
  }
  if (!inst.name || !inst.measures) throw new Error(`instrument "${inst.id}": name and measures are required`);
}

export function validateBattery(battery: BatteryProfile): void {
  const seen = new Set<string>();
  for (const inst of battery.instruments) validateInstrument(inst, () => {}, seen);
  if (battery.instruments.length === 0) throw new Error("battery: no instruments");
}

// ── the registry of record: the 33-instrument battery, built + validated ──
import { batteryInstruments } from "./instruments.authored.ts";
import { REGION_INSTANCE_IDS, ROW_ALIASES } from "../regions/generated.ts";
import { STRUCTURES_BY_ID } from "../core/universe.ts";

const universe: ReadonlySet<string> = (() => {
  const s = new Set<string>(REGION_INSTANCE_IDS);
  for (const id of STRUCTURES_BY_ID.keys()) s.add(id);
  return s;
})();

function resolveOrThrow(id: string): void {
  if (!universe.has(id)) throw new Error(`instrument target "${id}": not an address of record (no-orphan law)`);
}

const seen = new Set<string>();
for (const inst of batteryInstruments) validateInstrument(inst, resolveOrThrow, seen);

/** THE BATTERY OF RECORD — validated at module build (the aggregate pattern). */
export const MINDLINK_BATTERY: BatteryProfile = {
  id: "mindlink-battery-33",
  name: "The MindLink battery",
  instruments: batteryInstruments,
  totalMinutes: batteryInstruments.reduce((a, i) => a + i.minutes, 0),
  groups: [...new Set(batteryInstruments.map((i) => i.group))],
};

const instrumentIndex = new Map(batteryInstruments.map((i) => [i.id, i] as const));

/** The battery instrument by id (e.g. the page anchor "nback"). */
export function instrumentFor(id: string): InstrumentProfile | undefined {
  return instrumentIndex.get(id);
}

export const batteryInstrumentIds: readonly string[] = batteryInstruments.map((i) => i.id);

/** Every brain address the battery touches (the union of instrument targets). */
export const batteryTargetAddresses: readonly string[] = [
  ...new Set(batteryInstruments.flatMap((i) => i.targets)),
];
