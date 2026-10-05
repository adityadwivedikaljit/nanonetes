// packages/mindlink/lobes.ts — the lobe classes (structural spine level 1).
import { BrainEntity } from "./core/mod.ts";
import type { LobeRef } from "./core/mod.ts";

export class Lobe extends BrainEntity implements LobeRef {
  override readonly kind = "lobe";
  readonly id: string;
  readonly name: string;
  constructor(
    readonly key: string,
    readonly label: string,
    readonly color: string,
  ) {
    super();
    this.id = `lobe-${key}`;
    this.name = label;
  }
}

export class FrontalLobe extends Lobe {
  constructor() { super("frontal", "Frontal lobe", "#6f9fc9"); }
}
export class ParietalLobe extends Lobe {
  constructor() { super("parietal", "Parietal lobe", "#c9b96f"); }
}
export class TemporalLobe extends Lobe {
  constructor() { super("temporal", "Temporal lobe", "#c98a6f"); }
}
export class OccipitalLobe extends Lobe {
  constructor() { super("occipital", "Occipital lobe", "#9a7fc9"); }
}
export class InsulaLobe extends Lobe {
  constructor() { super("insula", "Insula", "#d97fa6"); }
}
export class LimbicLobe extends Lobe {
  constructor() { super("limbic", "Limbic lobe & medial ring", "#7fc9a6"); }
}
export class CerebellumLobe extends Lobe {
  constructor() { super("cerebellum", "Cerebellum", "#c9a06a"); }
}
export class BrainstemLobe extends Lobe {
  constructor() { super("brainstem", "Brainstem", "#a8b8a0"); }
}

export const LOBES: readonly Lobe[] = [
  new FrontalLobe(), new ParietalLobe(), new TemporalLobe(), new OccipitalLobe(),
  new InsulaLobe(), new LimbicLobe(), new CerebellumLobe(), new BrainstemLobe(),
];
