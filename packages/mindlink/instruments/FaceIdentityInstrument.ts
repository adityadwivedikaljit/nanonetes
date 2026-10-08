// instruments/FaceIdentityInstrument.ts — the face-identity instrument of record.
import { Modulator } from "./Modulator.ts";

/** face-identity — graded against 9 brain regions in the matrix of
    record (roles: stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class FaceIdentityInstrument extends Modulator {
  readonly id = "face-identity";
  readonly name = "face-identity";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["fug-l","iog-l","ba17-m","ba18-m","cun-m","lgg-m","ocp-m","sog-l","mog-l"];
  readonly provenance = "Kanwisher, McDermott & Chun — The fusiform face area: a module in human extrastriate cortex";
  /** The graded records in the matrix of record. */
  static readonly records = 17;
}
