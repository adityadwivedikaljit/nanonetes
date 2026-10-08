// instruments/SoundLocalizationInstrument.ts — the sound-localization instrument of record.
import { Modulator } from "./Modulator.ts";

/** sound-localization — graded against 3 brain regions in the matrix of
    record (roles: assessor, stimulator). Literature-graded; not yet hosted as an applet. */
export class SoundLocalizationInstrument extends Modulator {
  readonly id = "sound-localization";
  readonly name = "sound-localization";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["ttg-l","ba41-l","stg-l"];
  readonly provenance = "Kandel, Koester, Mack & Siegelbaum — Principles of Neural Science 6th ed. (auditory chapters)";
  /** The graded records in the matrix of record. */
  static readonly records = 6;
}
