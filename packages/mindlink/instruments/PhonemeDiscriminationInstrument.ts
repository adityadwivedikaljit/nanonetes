// instruments/PhonemeDiscriminationInstrument.ts — the phoneme-discrimination instrument of record.
import { Modulator } from "./Modulator.ts";

/** phoneme-discrimination — graded against 3 brain regions in the matrix of
    record (roles: stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class PhonemeDiscriminationInstrument extends Modulator {
  readonly id = "phoneme-discrimination";
  readonly name = "phoneme-discrimination";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["stg-l","ttg-l","ba41-l"];
  readonly provenance = "Kandel, Koester, Mack & Siegelbaum — Principles of Neural Science 6th ed. (auditory chapters)";
  /** The graded records in the matrix of record. */
  static readonly records = 6;
}
