// instruments/RewardPunishmentInstrument.ts — the reward-punishment instrument of record.
import { Modulator } from "./Modulator.ts";

/** reward-punishment — graded against 12 brain regions in the matrix of
    record (roles: stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class RewardPunishmentInstrument extends Modulator {
  readonly id = "reward-punishment";
  readonly name = "reward-punishment";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["pu-l","fp-m","cg-m","ins-l","amg-l","hi-l","phg-l","ec-l","ofg-l","sn-l","cd-l","ba9-l"];
  readonly provenance = "the CEO of Nanonetes — graded articulation of 2026-10-06 (report 055)";
  /** The graded records in the matrix of record. */
  static readonly records = 22;
}
