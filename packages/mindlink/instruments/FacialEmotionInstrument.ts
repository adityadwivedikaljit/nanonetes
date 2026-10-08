// instruments/FacialEmotionInstrument.ts — the facial-emotion instrument of record.
import { Modulator } from "./Modulator.ts";

/** facial-emotion — graded against 15 brain regions in the matrix of
    record (roles: stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class FacialEmotionInstrument extends Modulator {
  readonly id = "facial-emotion";
  readonly name = "facial-emotion";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["fug-l","amg-l","sts-l","ins-l","fp-m","hi-l","phg-l","ec-l","ofg-l","un-l","cg-m","cg-m-2","scg-m","ba25-m","mb-l"];
  readonly provenance = "the CEO of Nanonetes — graded articulation of 2026-10-06 (report 055)";
  /** The graded records in the matrix of record. */
  static readonly records = 33;
}
