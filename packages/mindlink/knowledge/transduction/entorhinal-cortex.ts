// packages/mindlink/knowledge/transduction/entorhinal-cortex.ts — the
// entorhinal cortex' computation.
//
// WHAT IT DOES (the CEO's framing, 2026-11-25): the gate. Sensory input is
// always more than the hippocampus can process; the entorhinal cortex is where
// the redundant part is suppressed before the perforant path carries the rest
// on. The mechanism is deliberately UNWRITTEN: it is the CEO's to shape.
//
// THE CONTRACT and the channel caveat are as in ./dentate-gyrus.ts.
import { UnmodelledError } from "../../core/NeuralStructure.ts";
import type { Transduction } from "../../core/structure.ts";

export interface EntorhinalState {
  /** What the cortex currently holds: one value per entorhinal channel. */
  readonly held: Float64Array;
}

export const entorhinalCortex: Transduction<EntorhinalState> = {
  structure: "entorhinal-cortex",
  incoming: ["cortical-input"], // everything the cortex is handed
  outgoing: ["perforant-path"], // what it lets through
  init: () => ({ held: new Float64Array(0) }),
  step(incoming, state, _dt) {
    const cortical = incoming["cortical-input"] ?? new Float64Array(0);

    // TODO(Aditya) — the gate, if you want this one too:
    //   1. DECIDE   which of `cortical` is worth keeping
    //   2. RETURN   { outgoing: { "perforant-path": <the kept part> }, state }
    void cortical; // referenced so the scaffold type-checks before the body is written
    void state;

    throw new UnmodelledError("entorhinal-cortex", "its transduction is scaffolded but not yet written");
  },
};
