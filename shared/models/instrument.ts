// shared/models/instrument.ts — a battery instrument's declared metadata.
// Source of truth: the meta objects the 33 modules in
// public/assets/battery/tests/ export and engine.js renders (renderChooser /
// renderBrief). `mount` is a function, not data — it stays in the module
// world; this model types the DATA the engine and admin tooling consume.
// `modality` (measure/inhibit/stimulate) joins at Phase 4d when the runner
// migrates; the vocabulary is already in shared/enums.ts.

import { type InstrumentId } from "../ids.ts";
import {
  arrayOf,
  enumValue,
  intOf,
  optString,
  reqObj,
  stringOf,
} from "../parse.ts";

export const INSTRUMENT_MODES = ["scale", "performance"] as const;
export type InstrumentMode = (typeof INSTRUMENT_MODES)[number];

export interface InstrumentMeta {
  readonly id: InstrumentId;
  readonly name: string;
  /** Chooser group heading (engine.js groups by meta.group). */
  readonly group: string;
  /** One-line "what it measures". */
  readonly measures: string;
  /** Approximate duration, whole minutes. */
  readonly minutes: number;
  readonly mode: InstrumentMode;
  /** Citation — plain text or the pre-rendered HTML variant. */
  readonly refs?: string | undefined;
  readonly refsHtml?: string | undefined;
  /** Intro paragraphs on the brief screen. */
  readonly brief: readonly string[];
  /** Safety note (e.g. PHQ-9 item 9) rendered prominently when present. */
  readonly safety?: string | undefined;
  /** Brain region keys this instrument speaks to (→ /brain/?region=). */
  readonly regions: readonly string[];
}

export function instrumentMetaFromRaw(x: unknown, id: InstrumentId): InstrumentMeta {
  const o = reqObj(x, `instrument ${id}`);
  return {
    id,
    name: stringOf(o["name"], "name", { max: 120 }),
    group: stringOf(o["group"], "group", { max: 60 }),
    measures: stringOf(o["measures"], "measures", { max: 300 }),
    minutes: intOf(o["minutes"], "minutes", { min: 1, max: 120 }),
    mode: enumValue(o["mode"], "mode", INSTRUMENT_MODES),
    refs: optString(o, "refs", { max: 400 }),
    refsHtml: optString(o, "refsHtml", { max: 400 }),
    brief: arrayOf(o["brief"], "brief").map((p) => stringOf(p, "brief[]", { max: 2000 })),
    safety: optString(o, "safety", { max: 600 }),
    regions: o["regions"] === undefined
      ? []
      : arrayOf(o["regions"], "regions").map((r) => stringOf(r, "regions[]", { max: 64 })),
  };
}
