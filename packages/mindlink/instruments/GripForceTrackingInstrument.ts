// instruments/GripForceTrackingInstrument.ts — the grip-force-tracking instrument of record.
import { Modulator } from "./Modulator.ts";

/** grip-force-tracking — graded against 6 brain regions in the matrix of
    record (roles: stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class GripForceTrackingInstrument extends Modulator {
  readonly id = "grip-force-tracking";
  readonly name = "grip-force-tracking";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["ba6-l","prg-l","ba4-r","prg-r","sma-m","pcl-m"];
  readonly provenance = "Gazzaniga, Ivry & Mangun — Cognitive Neuroscience 4th ed. (held full text), chs. 7–8 (motor control)";
  /** The graded records in the matrix of record. */
  static readonly records = 12;
}
