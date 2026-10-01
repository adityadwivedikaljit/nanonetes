// shared/models/result.ts — a battery-run result.
// Source of truth: worker.js ResultSchema + db.js listResults.
// The API's timeline rows are snake_case TODAY ({battery_run_id, created_at}):
// batteryResultFromApiRow parses that truth, batteryResultToJson emits the
// canonical camelCase form, and Phase 2 retires the snake seam.

import { instrumentId, type InstrumentId } from "../ids.ts";
import type { JsonValue } from "../json.ts";
import { reqInt, reqJsonValue, reqObj, reqString } from "../parse.ts";

export interface BatteryResult {
  readonly id: string;
  readonly instrument: InstrumentId;
  readonly batteryRunId: string | null;
  /** Opaque instrument output by design — the instrument models own its shape. */
  readonly payload: JsonValue;
  /** Unix seconds. */
  readonly createdAt: number;
}

/** Parse a GET /api/results timeline row (snake_case today — documented seam). */
export function batteryResultFromApiRow(x: unknown): BatteryResult {
  const o = reqObj(x, "result");
  return {
    id: reqString(o, "id"),
    instrument: instrumentId(reqString(o, "instrument")),
    batteryRunId: o["battery_run_id"] === undefined || o["battery_run_id"] === null
      ? null
      : reqString(o, "battery_run_id"),
    payload: reqJsonValue(o, "payload"),
    createdAt: reqInt(o, "created_at", { min: 0 }),
  };
}

/** Canonical camelCase form — what the API will emit after Phase 2. */
export function batteryResultToJson(r: BatteryResult): JsonValue {
  return {
    id: r.id,
    instrument: r.instrument,
    batteryRunId: r.batteryRunId,
    payload: r.payload,
    createdAt: r.createdAt,
  };
}

export function batteryResultFromJson(x: unknown): BatteryResult {
  const o = reqObj(x, "result");
  return {
    id: reqString(o, "id"),
    instrument: instrumentId(reqString(o, "instrument")),
    batteryRunId: o["batteryRunId"] === undefined || o["batteryRunId"] === null
      ? null
      : reqString(o, "batteryRunId"),
    payload: reqJsonValue(o, "payload"),
    createdAt: reqInt(o, "createdAt", { min: 0 }),
  };
}
