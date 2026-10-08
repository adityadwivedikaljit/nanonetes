// instruments/RhymingJudgmentInstrument.ts — the rhyming-judgment instrument of record.
import { Modulator } from "./Modulator.ts";

/** rhyming-judgment — graded against 7 brain regions in the matrix of
    record (roles: stimulator, assessor). Literature-graded; not yet hosted as an applet. */
export class RhymingJudgmentInstrument extends Modulator {
  readonly id = "rhyming-judgment";
  readonly name = "rhyming-judgment";
  readonly kind = "stimulator" as const;
  readonly format = "instrument" as const;
  readonly regions = ["ifgop-l","ttg-l","ifgtr-l","ba22-l","pte-l","stg-l","ang-l"];
  readonly provenance = "Goodglass & Kaplan — Neuropsychology / The Assessment of Aphasia and Related Disorders (held)";
  /** The graded records in the matrix of record. */
  static readonly records = 14;
}
