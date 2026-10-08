// instruments/PhonemicFluencyInstrument.ts — the phonemic-fluency instrument of record.
import { Modulator } from "./Modulator.ts";

/** phonemic-fluency — graded against 7 brain regions in the matrix of
    record (roles: stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class PhonemicFluencyInstrument extends Modulator {
  readonly id = "phonemic-fluency";
  readonly name = "phonemic-fluency";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["ifgtr-l","ang-l","ifgop-l","ba22-l","pte-l","stg-l","ttg-l"];
  readonly provenance = "Goodglass & Kaplan — Neuropsychology / The Assessment of Aphasia and Related Disorders (held)";
  /** The graded records in the matrix of record. */
  static readonly records = 14;
}
