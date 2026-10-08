// instruments/MotorImageryInstrument.ts — the motor-imagery instrument of record.
import { Modulator } from "./Modulator.ts";

/** motor-imagery — graded against 6 brain regions in the matrix of
    record (roles: stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class MotorImageryInstrument extends Modulator {
  readonly id = "motor-imagery";
  readonly name = "motor-imagery";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["sma-m","ba4-r","ba6-l","prg-l","prg-r","pcl-m"];
  readonly provenance = "Gazzaniga, Ivry & Mangun — Cognitive Neuroscience 4th ed. (held full text), chs. 7–8 (motor control)";
  /** The graded records in the matrix of record. */
  static readonly records = 12;
}
