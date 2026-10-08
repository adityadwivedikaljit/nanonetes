// instruments/SentenceComprehensionInstrument.ts — the sentence-comprehension instrument of record.
import { Modulator } from "./Modulator.ts";

/** sentence-comprehension — graded against 7 brain regions in the matrix of
    record (roles: stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class SentenceComprehensionInstrument extends Modulator {
  readonly id = "sentence-comprehension";
  readonly name = "sentence-comprehension";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["ba22-l","pte-l","ifgtr-l","ifgop-l","stg-l","ttg-l","ang-l"];
  readonly provenance = "Gazzaniga, Ivry & Mangun — Cognitive Neuroscience 4th ed. (held full text), ch. 11 (Language); Schaefer 2018 (held), language-band parcels";
  /** The graded records in the matrix of record. */
  static readonly records = 14;
}
