// packages/mindlink/knowledge/transduction/dentate-gyrus.ts — the dentate
// gyrus' computation.
//
// WHAT IT DOES (its function of record in this package, regions/limbic.ts):
// pattern separation — overlapping entorhinal input is recoded into a sparse,
// nearly orthogonal granule-cell pattern before the mossy fibres hand it to
// CA3. The mechanism is deliberately UNWRITTEN: it is the CEO's to shape
// (CEO order 2026-11-25).
//
// THE CONTRACT (pure by law): `init` makes the state; `step` turns (incoming
// signals, state, dt) into (outgoing signals, new state). Nothing is stored on
// the structure object, so one brain definition can run many simulations.
//
// THE CHANNELS ARE NAMES, NOT CLAIMS. No connection row of record exists
// between hippocampal subfields yet, so the dentate gyrus' sockets read empty
// until a source of record supplies them; these names only say which channels
// this computation reads and drives.
import { UnmodelledError } from "../../core/NeuralStructure.ts";
import type { Transduction } from "../../core/structure.ts";

/** Granule cells the model expands into — a modelling choice, not a measured count. */
const GRANULES = 1000;

export interface DentateState {
  /** The granule-cell pattern: one activity value per granule cell. */
  readonly granule: Float64Array;
}

export const dentateGyrus: Transduction<DentateState> = {
  structure: "dentate-gyrus",
  incoming: ["perforant-path"], // the entorhinal input vector
  outgoing: ["mossy-fibers"], // the sparse pattern handed to CA3
  init: () => ({ granule: new Float64Array(GRANULES) }),
  step(incoming, state, _dt) {
    const entorhinal = incoming["perforant-path"] ?? new Float64Array(0);

    // TODO(Aditya) — the pattern separator. Roughly 8–10 lines:
    //   1. EXPAND    project `entorhinal` into the granule-cell space
    //   2. SPARSIFY  keep only the strongest k granule cells; silence the rest
    //   3. RETURN    { outgoing: { "mossy-fibers": <the sparse pattern> }, state }
    void entorhinal; // referenced so the scaffold type-checks before the body is written
    void state;

    throw new UnmodelledError("dentate-gyrus", "its transduction is scaffolded but not yet written");
  },
};
