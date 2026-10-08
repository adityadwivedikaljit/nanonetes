// instruments/AntInstrument.ts — the ant instrument of record.
import { Modulator } from "./Modulator.ts";

/** ant — graded against 7 brain regions in the matrix of
    record (roles: stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class AntInstrument extends Modulator {
  readonly id = "ant";
  readonly name = "ant";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["cg-m","ips-l","smg-l","ba8-l","th-l","lc","spl-l"];
  readonly provenance = "the CEO of Nanonetes — graded articulation of 2026-10-06 (report 055)";
  /** The graded records in the matrix of record. */
  static readonly records = 11;
}
