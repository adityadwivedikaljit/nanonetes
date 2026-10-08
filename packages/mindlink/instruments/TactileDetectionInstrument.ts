// instruments/TactileDetectionInstrument.ts — the tactile-detection instrument of record.
import { Modulator } from "./Modulator.ts";

/** tactile-detection — graded against 3 brain regions in the matrix of
    record (roles: stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class TactileDetectionInstrument extends Modulator {
  readonly id = "tactile-detection";
  readonly name = "tactile-detection";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["pog-l","pcl-m","ba1-r"];
  readonly provenance = "Kandel, Koester, Mack & Siegelbaum — Principles of Neural Science 6th ed. (the somatosensory chapters)";
  /** The graded records in the matrix of record. */
  static readonly records = 6;
}
