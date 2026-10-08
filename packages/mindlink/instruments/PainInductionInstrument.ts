// instruments/PainInductionInstrument.ts — the pain-induction instrument of record.
import { Modulator } from "./Modulator.ts";

/** pain-induction — graded against 14 brain regions in the matrix of
    record (roles: stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class PainInductionInstrument extends Modulator {
  readonly id = "pain-induction";
  readonly name = "pain-induction";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["pog-l","ins-l","cg-m","th-l","mb-mes-m","amg-l","hi-l","phg-l","ec-l","un-l","cg-m-2","scg-m","ba25-m","mb-l"];
  readonly provenance = "the CEO of Nanonetes — graded articulation of 2026-10-06 (report 055)";
  /** The graded records in the matrix of record. */
  static readonly records = 29;
}
