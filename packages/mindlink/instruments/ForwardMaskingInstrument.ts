// instruments/ForwardMaskingInstrument.ts — the forward-masking instrument of record.
import { Modulator } from "./Modulator.ts";

/** forward-masking — graded against 3 brain regions in the matrix of
    record (roles: inhibitor, stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class ForwardMaskingInstrument extends Modulator {
  readonly id = "forward-masking";
  readonly name = "forward-masking";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["ttg-l","ba41-l","stg-l"];
  readonly provenance = "Kandel, Koester, Mack & Siegelbaum — Principles of Neural Science 6th ed. (auditory chapters)";
  /** The graded records in the matrix of record. */
  static readonly records = 8;
}
