// instruments/StopsignalInstrument.ts — the stopsignal instrument of record.
import { Modulator } from "./Modulator.ts";

/** stopsignal — graded against 20 brain regions in the matrix of
    record (roles: stimulator, assessor, inhibitor). Hosted in the battery at /battery/#stopsignal. */
export class StopsignalInstrument extends Modulator {
  readonly id = "stopsignal";
  readonly name = "stopsignal";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["ifgop","sma-m","cd-l","cg-m","ba9-l","mfg-l","ang-l","smg-l","pcun-m","cg-m-2","ba10-l","ba25-m","scg-m","sg-l","ba11-l","fp-m","mtg-l","itg-l","phg-l","hi-l"];
  readonly provenance = "the CEO of Nanonetes — graded articulation of 2026-10-06 (report 055)";
  /** The graded records in the matrix of record. */
  static readonly records = 25;
}
