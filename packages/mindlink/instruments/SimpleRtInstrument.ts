// instruments/SimpleRtInstrument.ts — the simple-rt instrument of record.
import { Modulator } from "./Modulator.ts";

/** simple-rt — graded against 6 brain regions in the matrix of
    record (roles: stimulator, assessor). Hosted in the battery at /battery/#rt. */
export class SimpleRtInstrument extends Modulator {
  readonly id = "simple-rt";
  readonly name = "simple-rt";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["sma-m","prg-l","pcl-m","ba4-r","ba6-l","prg-r"];
  readonly provenance = "Gazzaniga, Ivry & Mangun — Cognitive Neuroscience 4th ed. (held full text), chs. 7–8 (motor control)";
  /** The graded records in the matrix of record. */
  static readonly records = 12;
}
