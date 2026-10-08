// instruments/StreamSegregationInstrument.ts — the stream-segregation instrument of record.
import { Modulator } from "./Modulator.ts";

/** stream-segregation — graded against 3 brain regions in the matrix of
    record (roles: stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class StreamSegregationInstrument extends Modulator {
  readonly id = "stream-segregation";
  readonly name = "stream-segregation";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["stg-l","ttg-l","ba41-l"];
  readonly provenance = "Kandel, Koester, Mack & Siegelbaum — Principles of Neural Science 6th ed. (auditory chapters)";
  /** The graded records in the matrix of record. */
  static readonly records = 6;
}
