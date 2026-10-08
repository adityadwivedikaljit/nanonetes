// instruments/PitchDiscriminationInstrument.ts — the pitch-discrimination instrument of record.
import { Modulator } from "./Modulator.ts";

/** pitch-discrimination — graded against 3 brain regions in the matrix of
    record (roles: stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class PitchDiscriminationInstrument extends Modulator {
  readonly id = "pitch-discrimination";
  readonly name = "pitch-discrimination";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["ttg-l","ba41-l","stg-l"];
  readonly provenance = "Kandel, Koester, Mack & Siegelbaum — Principles of Neural Science 6th ed. (auditory chapters)";
  /** The graded records in the matrix of record. */
  static readonly records = 6;
}
