// instruments/RepetitionPrimingInstrument.ts — the repetition-priming instrument of record.
import { Modulator } from "./Modulator.ts";

/** repetition-priming — graded against 7 brain regions in the matrix of
    record (roles: inhibitor, stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class RepetitionPrimingInstrument extends Modulator {
  readonly id = "repetition-priming";
  readonly name = "repetition-priming";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["ifgtr-l","ba22-l","ifgop-l","pte-l","stg-l","ttg-l","ang-l"];
  readonly provenance = "Gazzaniga, Ivry & Mangun — Cognitive Neuroscience 4th ed. (held full text), ch. 11 (Language); Schaefer 2018 (held), language-band parcels";
  /** The graded records in the matrix of record. */
  static readonly records = 16;
}
