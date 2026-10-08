// instruments/PictureNamingInstrument.ts — the picture-naming instrument of record.
import { Modulator } from "./Modulator.ts";

/** picture-naming — graded against 7 brain regions in the matrix of
    record (roles: stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class PictureNamingInstrument extends Modulator {
  readonly id = "picture-naming";
  readonly name = "picture-naming";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["ifgop-l","stg-l","ttg-l","ifgtr-l","ba22-l","pte-l","ang-l"];
  readonly provenance = "Goodglass & Kaplan — Neuropsychology / The Assessment of Aphasia and Related Disorders (held)";
  /** The graded records in the matrix of record. */
  static readonly records = 14;
}
