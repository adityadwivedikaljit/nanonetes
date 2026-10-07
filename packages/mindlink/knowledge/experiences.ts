// knowledge/experiences.ts — G3: THE MODULATING EXPERIENCE SCHEMA OF RECORD
// (roadmap 027 Phase G). Digital experiences that touch a part or network of
// the brain — the applets/games layer, typed against everything MindLink is.
//
// THE EVIDENCE BAR (the honest core of this layer): an experience ships only
// with (a) a MECHANISM grounded in the F2 profiles of record — the same
// cited neuromodulator/circuit facts — and (b) a MEASUREMENT PAIR: what the
// battery instrument reads before and after. An experience without its
// measurement pair is a named pending, never a shipped claim.
//
// THE KINDS: an experience ACTIVATES a modality (delivers stimulation,
// practices a production/flow) or ATTENUATES one (blocks, reduces). The
// experience is the *intervention wrapper*; the modality is the *brain fact*.

import type { ModalityKind } from "./modality.ts";
import { isModality } from "./modality.ts";

/** How the experience delivers its touch. */
export const EXPERIENCE_FORMATS = {
  applet: "a focused interactive exercise (single-session, browser)",
  game: "a scored game loop (session-based, progressive)",
  protocol: "a multi-session guided protocol (scheduled)",
} as const;

export type ExperienceFormat = keyof typeof EXPERIENCE_FORMATS;

export const EXPERIENCE_FORMAT_VALUES: readonly ExperienceFormat[] =
  Object.keys(EXPERIENCE_FORMATS) as readonly ExperienceFormat[];

export function isExperienceFormat(x: unknown): x is ExperienceFormat {
  return typeof x === "string" && x in EXPERIENCE_FORMATS;
}

/** The direction the experience acts on its target's modality. */
export const EXPERIENCE_ACTIONS = {
  activate: "engages/delivers the modality",
  attenuate: "reduces/blocks the modality",
  train: "repeated engagement to shift the baseline",
} as const;

export type ExperienceAction = keyof typeof EXPERIENCE_ACTIONS;

export function isExperienceAction(x: unknown): x is ExperienceAction {
  return typeof x === "string" && x in EXPERIENCE_ACTIONS;
}

/** THE EXPERIENCE OF RECORD: a modulating digital experience, fully cited. */
export interface ExperienceProfile {
  readonly id: string;
  readonly name: string;
  readonly format: ExperienceFormat;
  readonly action: ExperienceAction;
  /** The modality kind this experience acts through (F1 vocabulary). */
  readonly modality: ModalityKind;
  /** The brain part(s) it touches — EntityAddresses of record. */
  readonly targets: readonly string[];
  /** The mechanism of record — WHY this experience touches this part this
      way, grounded in the F2 profiles' cited facts. One sentence. */
  readonly mechanism: string;
  /** The F2 targets whose citations back the mechanism (traceability). */
  readonly groundingTargets: readonly string[];
  /** THE MEASUREMENT PAIR: the battery instrument(s) that read the effect
      (pre/post or trained-progress). An experience without this is pending. */
  readonly measurementPair: readonly string[];
  /** Administration shape. */
  readonly minutes: number;
  readonly sessions: number;
}

/** A pending experience: named, gated on its missing measurement pair. */
export interface PendingExperience {
  readonly id: string;
  readonly name: string;
  readonly modality: ModalityKind;
  readonly targets: readonly string[];
  readonly gatedOn: "measurement-pair";
}

/** Validation: the laws an experience must satisfy to ship. */
export function validateExperience(
  x: ExperienceProfile,
  resolve: (id: string) => void,
  instruments: ReadonlySet<string>,
): void {
  if (!isExperienceFormat(x.format)) throw new Error(`experience "${x.id}": unknown format`);
  if (!isExperienceAction(x.action)) throw new Error(`experience "${x.id}": unknown action`);
  if (!isModality(x.modality)) throw new Error(`experience "${x.id}": unknown modality`);
  if (!x.targets.length) throw new Error(`experience "${x.id}": no targets`);
  for (const t of x.targets) resolve(t);
  for (const g of x.groundingTargets) resolve(g);
  if (!x.groundingTargets.length) throw new Error(`experience "${x.id}": no grounding — the mechanism must trace to F2 profiles`);
  if (!x.measurementPair.length) {
    throw new Error(`experience "${x.id}": NO MEASUREMENT PAIR — an experience ships only with the instrument(s) that read its effect`);
  }
  for (const m of x.measurementPair) {
    if (!instruments.has(m)) throw new Error(`experience "${x.id}": measurement instrument "${m}" is not of record`);
  }
  if (x.minutes <= 0 || x.sessions <= 0) throw new Error(`experience "${x.id}": minutes and sessions must be positive`);
  if (!x.mechanism || x.mechanism.length < 20) throw new Error(`experience "${x.id}": mechanism too thin`);
}

/** The registry of record: validated experiences + explicit pendings. */
export interface ExperienceRegistry {
  readonly shipped: readonly ExperienceProfile[];
  readonly pending: readonly PendingExperience[];
}

export function buildExperienceRegistry(
  shipped: readonly ExperienceProfile[],
  pending: readonly PendingExperience[],
  resolve: (id: string) => void,
  instruments: ReadonlySet<string>,
): ExperienceRegistry {
  const seen = new Set<string>();
  for (const x of shipped) {
    if (seen.has(x.id)) throw new Error(`experience "${x.id}": duplicate id`);
    seen.add(x.id);
    validateExperience(x, resolve, instruments);
  }
  for (const p of pending) {
    if (seen.has(p.id)) throw new Error(`pending experience "${p.id}": duplicate id`);
    seen.add(p.id);
  }
  return { shipped, pending };
}
