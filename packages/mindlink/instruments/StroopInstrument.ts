// instruments/StroopInstrument.ts — the stroop instrument of record.
import { Modulator } from "./Modulator.ts";

/** stroop — graded against 17 brain regions in the matrix of
    record (roles: stimulator, assessor, inhibitor). Hosted in the battery at /battery/#stroop. */
export class StroopInstrument extends Modulator {
  readonly id = "stroop";
  readonly name = "stroop";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["cg-m","ba9-l","cg-m-2","pcun-m","fp-m","ang-l","mfg-l","smg-l","ba10-l","ba25-m","scg-m","sg-l","ba11-l","mtg-l","itg-l","phg-l","hi-l"];
  readonly provenance = "the CEO of Nanonetes — graded articulation of 2026-10-06 (report 055)";
  /** The graded records in the matrix of record. */
  static readonly records = 26;
}
