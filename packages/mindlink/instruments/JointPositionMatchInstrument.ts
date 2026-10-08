// instruments/JointPositionMatchInstrument.ts — the joint-position-match instrument of record.
import { Modulator } from "./Modulator.ts";

/** joint-position-match — graded against 3 brain regions in the matrix of
    record (roles: stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class JointPositionMatchInstrument extends Modulator {
  readonly id = "joint-position-match";
  readonly name = "joint-position-match";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["pcl-m","pog-l","ba1-r"];
  readonly provenance = "Kandel, Koester, Mack & Siegelbaum — Principles of Neural Science 6th ed. (the somatosensory chapters)";
  /** The graded records in the matrix of record. */
  static readonly records = 6;
}
