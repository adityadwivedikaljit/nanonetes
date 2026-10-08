// instruments/TactileAdaptationInstrument.ts — the tactile-adaptation instrument of record.
import { Modulator } from "./Modulator.ts";

/** tactile-adaptation — graded against 3 brain regions in the matrix of
    record (roles: inhibitor, stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class TactileAdaptationInstrument extends Modulator {
  readonly id = "tactile-adaptation";
  readonly name = "tactile-adaptation";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["pog-l","ba1-r","pcl-m"];
  readonly provenance = "Kandel, Koester, Mack & Siegelbaum — Principles of Neural Science 6th ed. (the somatosensory chapters)";
  /** The graded records in the matrix of record. */
  static readonly records = 8;
}
