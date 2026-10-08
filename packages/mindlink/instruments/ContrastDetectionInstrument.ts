// instruments/ContrastDetectionInstrument.ts — the contrast-detection instrument of record.
import { Modulator } from "./Modulator.ts";

/** contrast-detection — graded against 8 brain regions in the matrix of
    record (roles: stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class ContrastDetectionInstrument extends Modulator {
  readonly id = "contrast-detection";
  readonly name = "contrast-detection";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["ba17-m","lgg-m","ba18-m","cun-m","ocp-m","sog-l","mog-l","iog-l"];
  readonly provenance = "Gazzaniga, Ivry & Mangun — Cognitive Neuroscience 4th ed. (held full text), the vision chapters";
  /** The graded records in the matrix of record. */
  static readonly records = 16;
}
