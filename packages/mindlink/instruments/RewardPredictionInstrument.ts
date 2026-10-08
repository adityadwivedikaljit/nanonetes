// instruments/RewardPredictionInstrument.ts — the reward-prediction instrument of record.
import { Modulator } from "./Modulator.ts";

/** reward-prediction — graded against 11 brain regions in the matrix of
    record (roles: stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class RewardPredictionInstrument extends Modulator {
  readonly id = "reward-prediction";
  readonly name = "reward-prediction";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["pu-l","sn-l","fp-m","cg-m","amg-l","hi-l","phg-l","ec-l","ofg-l","cd-l","ba9-l"];
  readonly provenance = "the CEO of Nanonetes — graded articulation of 2026-10-06 (report 055)";
  /** The graded records in the matrix of record. */
  static readonly records = 22;
}
