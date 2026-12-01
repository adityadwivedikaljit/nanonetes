// packages/mindlink/core/instrument.ts — the one Instrument of record.
//
// THE UNIFICATION (CEO order 2026-11-25): an instrument used to live in three
// unrelated schemas — a Modulator class, a battery profile and a set of
// correlate rows — each keyed by a different string. It is now one object,
// keyed by its canonical id, that carries its battery profile, its generated
// class and every graded structure it touches; and every structure carries the
// instruments that touch it (StructureInstruments). The two directions are
// built together by the structure graph, so they cannot disagree.
//
// THE PAIR-KEY LAW (knowledge/correlates.ts) is kept whole: efficacy lives in
// the (instrument, target, role, via) record, so one `actions` entry per
// correlate row — an instrument is never reduced to a single role.

import type { EfficacyRole } from "../knowledge/correlates.ts";
import type { InstrumentProfile } from "../knowledge/instruments.ts";
import type { Modulator } from "../instruments/Modulator.ts";
import type { InstrumentAction } from "./structure.ts";
import type { NeuralStructure } from "./NeuralStructure.ts";

export class Instrument {
  #actions: readonly InstrumentAction[] = [];

  constructor(
    /** The registry's canonical id (`instrument-nback`). */
    readonly id: string,
    readonly name: string,
    /** The key the correlate matrix and the battery use (`nback`); null when none is bound. */
    readonly key: string | null,
    /** The battery profile of record, when the instrument is hosted. */
    readonly battery: InstrumentProfile | undefined,
    /** The generated Modulator class instance bound to this instrument, if any. */
    readonly modulator: Modulator | undefined,
  ) {}

  /** Every graded instrument × structure pair. */
  get actions(): readonly InstrumentAction[] {
    return this.#actions;
  }

  /** Called once by the structure graph, which owns the instrument ↔ structure join. */
  attach(actions: readonly InstrumentAction[]): void {
    if (this.#actions.length) throw new Error(`instrument ${this.id}: actions are attached once`);
    this.#actions = actions;
  }

  /** The structures this instrument assesses, stimulates or inhibits — all roles, or one. */
  targets(role?: EfficacyRole): readonly NeuralStructure[] {
    const kept = this.#actions.filter((a) => role === undefined || a.role === role);
    return [...new Set(kept.map((a) => a.target))];
  }

  /** The graded pairs on one structure — all roles, or one. */
  on(target: NeuralStructure, role?: EfficacyRole): readonly InstrumentAction[] {
    return this.#actions.filter((a) => a.target === target && (role === undefined || a.role === role));
  }

  get assesses(): readonly NeuralStructure[] {
    return this.targets("assessor");
  }
  get stimulates(): readonly NeuralStructure[] {
    return this.targets("stimulator");
  }
  get inhibits(): readonly NeuralStructure[] {
    return this.targets("inhibitor");
  }
}
