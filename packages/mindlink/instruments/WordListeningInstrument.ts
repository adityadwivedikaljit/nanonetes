// instruments/WordListeningInstrument.ts — the word-listening instrument of record.
import { Modulator } from "./Modulator.ts";

/** word-listening — graded against 7 brain regions in the matrix of
    record (roles: stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class WordListeningInstrument extends Modulator {
  readonly id = "word-listening";
  readonly name = "word-listening";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["ttg-l","stg-l","ba22-l","ifgop-l","ifgtr-l","pte-l","ang-l"];
  readonly provenance = "Kandel, Koester, Mack & Siegelbaum — Principles of Neural Science 6th ed. (auditory chapters)";
  /** The graded records in the matrix of record. */
  static readonly records = 14;
}
