// instruments/GratingAdaptationInstrument.ts — the grating-adaptation instrument of record.
import { Modulator } from "./Modulator.ts";

/** grating-adaptation — graded against 8 brain regions in the matrix of
    record (roles: inhibitor, stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class GratingAdaptationInstrument extends Modulator {
  readonly id = "grating-adaptation";
  readonly name = "grating-adaptation";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["ba17-m","ba18-m","cun-m","lgg-m","ocp-m","sog-l","mog-l","iog-l"];
  readonly provenance = "Gazzaniga, Ivry & Mangun — Cognitive Neuroscience 4th ed. (held full text), the vision chapters";
  /** The graded records in the matrix of record. */
  static readonly records = 18;
}
