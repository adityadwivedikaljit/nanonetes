// instruments/TwoPointDiscriminationInstrument.ts — the two-point-discrimination instrument of record.
import { Modulator } from "./Modulator.ts";

/** two-point-discrimination — graded against 3 brain regions in the matrix of
    record (roles: stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class TwoPointDiscriminationInstrument extends Modulator {
  readonly id = "two-point-discrimination";
  readonly name = "two-point-discrimination";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["pog-l","ba1-r","pcl-m"];
  readonly provenance = "Kandel, Koester, Mack & Siegelbaum — Principles of Neural Science 6th ed. (the somatosensory chapters)";
  /** The graded records in the matrix of record. */
  static readonly records = 6;
}
