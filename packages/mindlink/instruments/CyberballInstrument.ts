// instruments/CyberballInstrument.ts — the cyberball instrument of record.
import { Modulator } from "./Modulator.ts";

/** cyberball — graded against 13 brain regions in the matrix of
    record (roles: stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class CyberballInstrument extends Modulator {
  readonly id = "cyberball";
  readonly name = "cyberball";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["cg-m","ins-l","fp-m","amg-l","th-l","hi-l","phg-l","ec-l","un-l","cg-m-2","scg-m","ba25-m","mb-l"];
  readonly provenance = "the CEO of Nanonetes — graded articulation of 2026-10-06 (report 055)";
  /** The graded records in the matrix of record. */
  static readonly records = 28;
}
