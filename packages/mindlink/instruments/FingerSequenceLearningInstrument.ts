// instruments/FingerSequenceLearningInstrument.ts — the finger-sequence-learning instrument of record.
import { Modulator } from "./Modulator.ts";

/** finger-sequence-learning — graded against 6 brain regions in the matrix of
    record (roles: stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class FingerSequenceLearningInstrument extends Modulator {
  readonly id = "finger-sequence-learning";
  readonly name = "finger-sequence-learning";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["sma-m","prg-l","ba6-l","ba4-r","prg-r","pcl-m"];
  readonly provenance = "Gazzaniga, Ivry & Mangun — Cognitive Neuroscience 4th ed. (held full text), chs. 7–8 (motor control)";
  /** The graded records in the matrix of record. */
  static readonly records = 12;
}
