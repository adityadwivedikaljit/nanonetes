// instruments/VisualSearchInstrument.ts — the visual-search instrument of record.
import { Modulator } from "./Modulator.ts";

/** visual-search — graded against 8 brain regions in the matrix of
    record (roles: stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class VisualSearchInstrument extends Modulator {
  readonly id = "visual-search";
  readonly name = "visual-search";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["sog-l","mog-l","ba17-m","ba18-m","cun-m","lgg-m","ocp-m","iog-l"];
  readonly provenance = "Gazzaniga, Ivry & Mangun — Cognitive Neuroscience 4th ed. (held full text), the vision chapters";
  /** The graded records in the matrix of record. */
  static readonly records = 16;
}
