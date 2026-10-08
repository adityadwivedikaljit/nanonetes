// instruments/NbackInstrument.ts — the nback instrument of record.
import { Modulator } from "./Modulator.ts";

/** nback — graded against 21 brain regions in the matrix of
    record (roles: stimulator, assessor, inhibitor). Hosted in the battery at /battery/#nback. */
export class NbackInstrument extends Modulator {
  readonly id = "nback";
  readonly name = "nback";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["ba9-l","ips-l","cg-m","sma-m","ch-l","pu-l","mfg-l","ang-l","smg-l","pcun-m","cg-m-2","ba10-l","ba25-m","scg-m","sg-l","ba11-l","fp-m","mtg-l","itg-l","phg-l","hi-l"];
  readonly provenance = "the CEO of Nanonetes — graded articulation of 2026-10-06 (report 055)";
  /** The graded records in the matrix of record. */
  static readonly records = 26;
}
