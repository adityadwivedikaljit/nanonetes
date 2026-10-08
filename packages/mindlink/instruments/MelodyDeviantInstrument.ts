// instruments/MelodyDeviantInstrument.ts — the melody-deviant instrument of record.
import { Modulator } from "./Modulator.ts";

/** melody-deviant — graded against 3 brain regions in the matrix of
    record (roles: stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class MelodyDeviantInstrument extends Modulator {
  readonly id = "melody-deviant";
  readonly name = "melody-deviant";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["ttg-l","ba41-l","stg-l"];
  readonly provenance = "Näätänen et al. — The mismatch negativity (MMN)";
  /** The graded records in the matrix of record. */
  static readonly records = 6;
}
