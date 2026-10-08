// instruments/FlankerInstrument.ts — the flanker instrument of record.
import { Modulator } from "./Modulator.ts";

/** flanker — graded against 18 brain regions in the matrix of
    record (roles: stimulator, assessor, inhibitor). Hosted in the battery at /battery/#flanker. */
export class FlankerInstrument extends Modulator {
  readonly id = "flanker";
  readonly name = "flanker";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["cg-m","sma-m","ba9-l","mfg-l","ang-l","smg-l","pcun-m","cg-m-2","ba10-l","ba25-m","scg-m","sg-l","ba11-l","fp-m","mtg-l","itg-l","phg-l","hi-l"];
  readonly provenance = "the CEO of Nanonetes — graded articulation of 2026-10-06 (report 055)";
  /** The graded records in the matrix of record. */
  static readonly records = 24;
}
