// instruments/ChoiceRtInstrument.ts — the choice-rt instrument of record.
import { Modulator } from "./Modulator.ts";

/** choice-rt — graded against 6 brain regions in the matrix of
    record (roles: stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class ChoiceRtInstrument extends Modulator {
  readonly id = "choice-rt";
  readonly name = "choice-rt";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["prg-l","ba6-l","sma-m","ba4-r","prg-r","pcl-m"];
  readonly provenance = "Gazzaniga, Ivry & Mangun — Cognitive Neuroscience 4th ed. (held full text), chs. 7–8 (motor control)";
  /** The graded records in the matrix of record. */
  static readonly records = 12;
}
