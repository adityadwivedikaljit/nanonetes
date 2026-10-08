// instruments/BimanualCoordinationInstrument.ts — the bimanual-coordination instrument of record.
import { Modulator } from "./Modulator.ts";

/** bimanual-coordination — graded against 6 brain regions in the matrix of
    record (roles: stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class BimanualCoordinationInstrument extends Modulator {
  readonly id = "bimanual-coordination";
  readonly name = "bimanual-coordination";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["sma-m","pcl-m","ba4-r","ba6-l","prg-l","prg-r"];
  readonly provenance = "Gazzaniga, Ivry & Mangun — Cognitive Neuroscience 4th ed. (held full text), chs. 7–8 (motor control)";
  /** The graded records in the matrix of record. */
  static readonly records = 12;
}
