// instruments/OddballInstrument.ts — the oddball instrument of record.
import { Modulator } from "./Modulator.ts";

/** oddball — graded against 6 brain regions in the matrix of
    record (roles: stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class OddballInstrument extends Modulator {
  readonly id = "oddball";
  readonly name = "oddball";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["cg-m","ins-l","smg-l","ba9-l","amg-l","th-l"];
  readonly provenance = "the CEO of Nanonetes — graded articulation of 2026-10-06 (report 055)";
  /** The graded records in the matrix of record. */
  static readonly records = 10;
}
