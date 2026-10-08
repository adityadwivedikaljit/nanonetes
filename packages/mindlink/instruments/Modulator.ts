// instruments/Modulator.ts — THE MODULATOR BASE (CEO law 2026-10-08:
// "Each Instrument/Game/Applet/Modulator gets its own class"). A modulator
// is anything that stimulates, inhibits or assesses a brain region's
// activity: a task, a game, an applet, a physical neuromodulator, a
// Neurosynth-decoded candidate paradigm. Data classes of record — the
// implementation (the runnable applet) lands per instrument; the evidence
// and the grading land first.
export type ModulatorKind = "stimulator" | "inhibitor" | "assessor" | "candidate";
export type ModulatorFormat = "instrument" | "game" | "applet" | "protocol" | "paradigm" | "candidate-term";

export abstract class Modulator {
  abstract readonly id: string;
  abstract readonly name: string;
  abstract readonly kind: ModulatorKind;
  abstract readonly format: ModulatorFormat;
  /** The brain regions this modulator acts on or indexes (addresses of record). */
  abstract readonly regions: readonly string[];
  /** Where this modulator's grading/candidacy comes from — a citation, the
      matrix of record, or the downloaded corpus. */
  abstract readonly provenance: string;
}

/** A Neurosynth-decoded candidate: a cognitive term whose association with
    the region's literature qualifies it as a modulator-in-waiting. It
    becomes a graded instrument through the campaign, never by assumption. */
export abstract class CandidateModulator extends Modulator {
  abstract readonly term: string;
  abstract readonly association: number;
  abstract readonly rank: number;
  abstract readonly regionId: string;
}
