// instruments/ArithmeticInstrument.ts — the arithmetic instrument of record.
import { Modulator } from "./Modulator.ts";

/** arithmetic — graded against 17 brain regions in the matrix of
    record (roles: stimulator, assessor, inhibitor). Literature-graded; not yet hosted as an applet. */
export class ArithmeticInstrument extends Modulator {
  readonly id = "arithmetic";
  readonly name = "arithmetic";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["ips-l","ba9-l","ang-l","mfg-l","smg-l","pcun-m","cg-m-2","ba10-l","ba25-m","scg-m","sg-l","ba11-l","fp-m","mtg-l","itg-l","phg-l","hi-l"];
  readonly provenance = "the CEO of Nanonetes — graded articulation of 2026-10-06 (report 055)";
  /** The graded records in the matrix of record. */
  static readonly records = 22;
}
