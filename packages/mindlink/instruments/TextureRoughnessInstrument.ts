// instruments/TextureRoughnessInstrument.ts — the texture-roughness instrument of record.
import { Modulator } from "./Modulator.ts";

/** texture-roughness — graded against 3 brain regions in the matrix of
    record (roles: stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class TextureRoughnessInstrument extends Modulator {
  readonly id = "texture-roughness";
  readonly name = "texture-roughness";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["ba1-r","pog-l","pcl-m"];
  readonly provenance = "Kandel, Koester, Mack & Siegelbaum — Principles of Neural Science 6th ed. (the somatosensory chapters)";
  /** The graded records in the matrix of record. */
  static readonly records = 6;
}
