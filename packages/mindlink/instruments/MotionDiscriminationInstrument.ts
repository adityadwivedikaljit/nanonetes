// instruments/MotionDiscriminationInstrument.ts — the motion-discrimination instrument of record.
import { Modulator } from "./Modulator.ts";

/** motion-discrimination — graded against 8 brain regions in the matrix of
    record (roles: assessor, stimulator). Literature-graded; not yet hosted as an applet. */
export class MotionDiscriminationInstrument extends Modulator {
  readonly id = "motion-discrimination";
  readonly name = "motion-discrimination";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["iog-l","mog-l","ba17-m","ba18-m","cun-m","lgg-m","ocp-m","sog-l"];
  readonly provenance = "Gazzaniga, Ivry & Mangun — Cognitive Neuroscience 4th ed. (held full text), the vision chapters";
  /** The graded records in the matrix of record. */
  static readonly records = 16;
}
