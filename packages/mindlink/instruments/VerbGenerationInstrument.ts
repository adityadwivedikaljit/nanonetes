// instruments/VerbGenerationInstrument.ts — the verb-generation instrument of record.
import { Modulator } from "./Modulator.ts";

/** verb-generation — graded against 7 brain regions in the matrix of
    record (roles: stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class VerbGenerationInstrument extends Modulator {
  readonly id = "verb-generation";
  readonly name = "verb-generation";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["ifgtr-l","ba22-l","ang-l","ifgop-l","pte-l","stg-l","ttg-l"];
  readonly provenance = "Gazzaniga, Ivry & Mangun — Cognitive Neuroscience 4th ed. (held full text), ch. 11 (Language); Schaefer 2018 (held), language-band parcels";
  /** The graded records in the matrix of record. */
  static readonly records = 14;
}
