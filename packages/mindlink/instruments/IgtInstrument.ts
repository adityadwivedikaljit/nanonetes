// instruments/IgtInstrument.ts — the igt instrument of record.
import { Modulator } from "./Modulator.ts";

/** igt — graded against 11 brain regions in the matrix of
    record (roles: stimulator, assessor). Hosted in the battery at /battery/#igt. */
export class IgtInstrument extends Modulator {
  readonly id = "igt";
  readonly name = "igt";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["fp-m","ins-l","amg-l","ba9-l","hi-l","phg-l","ec-l","ofg-l","sn-l","cd-l","pu-l"];
  readonly provenance = "the CEO of Nanonetes — graded articulation of 2026-10-06 (report 055)";
  /** The graded records in the matrix of record. */
  static readonly records = 22;
}
