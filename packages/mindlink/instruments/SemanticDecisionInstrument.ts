// instruments/SemanticDecisionInstrument.ts — the semantic-decision instrument of record.
import { Modulator } from "./Modulator.ts";

/** semantic-decision — graded against 7 brain regions in the matrix of
    record (roles: stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class SemanticDecisionInstrument extends Modulator {
  readonly id = "semantic-decision";
  readonly name = "semantic-decision";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["ifgtr-l","ang-l","pte-l","ifgop-l","ba22-l","stg-l","ttg-l"];
  readonly provenance = "Gazzaniga, Ivry & Mangun — Cognitive Neuroscience 4th ed. (held full text), ch. 11 (Language); Schaefer 2018 (held), language-band parcels";
  /** The graded records in the matrix of record. */
  static readonly records = 14;
}
