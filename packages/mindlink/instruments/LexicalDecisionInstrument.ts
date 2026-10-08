// instruments/LexicalDecisionInstrument.ts — the lexical-decision instrument of record.
import { Modulator } from "./Modulator.ts";

/** lexical-decision — graded against 7 brain regions in the matrix of
    record (roles: assessor, stimulator). Literature-graded; not yet hosted as an applet. */
export class LexicalDecisionInstrument extends Modulator {
  readonly id = "lexical-decision";
  readonly name = "lexical-decision";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["ba22-l","ifgtr-l","ifgop-l","pte-l","stg-l","ttg-l","ang-l"];
  readonly provenance = "Gazzaniga, Ivry & Mangun — Cognitive Neuroscience 4th ed. (held full text), ch. 11 (Language); Schaefer 2018 (held), language-band parcels";
  /** The graded records in the matrix of record. */
  static readonly records = 14;
}
