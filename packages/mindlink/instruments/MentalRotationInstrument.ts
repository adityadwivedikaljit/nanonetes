// instruments/MentalRotationInstrument.ts — the mental-rotation instrument of record.
import { Modulator } from "./Modulator.ts";

/** mental-rotation — graded against 8 brain regions in the matrix of
    record (roles: stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class MentalRotationInstrument extends Modulator {
  readonly id = "mental-rotation";
  readonly name = "mental-rotation";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["sog-l","mog-l","ba17-m","ba18-m","cun-m","lgg-m","ocp-m","iog-l"];
  readonly provenance = "Gazzaniga, Ivry & Mangun — Cognitive Neuroscience 4th ed. (held full text), the vision chapters";
  /** The graded records in the matrix of record. */
  static readonly records = 16;
}
