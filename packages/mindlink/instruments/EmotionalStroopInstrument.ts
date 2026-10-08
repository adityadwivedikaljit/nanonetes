// instruments/EmotionalStroopInstrument.ts — the emotional-stroop instrument of record.
import { Modulator } from "./Modulator.ts";

/** emotional-stroop — graded against 13 brain regions in the matrix of
    record (roles: stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class EmotionalStroopInstrument extends Modulator {
  readonly id = "emotional-stroop";
  readonly name = "emotional-stroop";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["amg-l","fp-m","cg-m","ba9-l","hi-l","phg-l","ec-l","ofg-l","un-l","cg-m-2","scg-m","ba25-m","mb-l"];
  readonly provenance = "the CEO of Nanonetes — graded articulation of 2026-10-06 (report 055)";
  /** The graded records in the matrix of record. */
  static readonly records = 31;
}
