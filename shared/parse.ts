// shared/parse.ts — the boundary-parsing toolbox (standards §11.3).
// Every model's fromRaw() is built from these helpers: `unknown` in, typed
// value out, ParseError with the field's name on the first lie. Parse,
// don't assert.
//
// Two layers:
//   value-level  stringOf(x, what) / intOf / boolOf / arrayOf / enumValue …
//   key-level    reqString(o, k) / optString / nullString / reqEnumOf … — sugar
//                over the value layer for the common object-field case.

import { isJsonValue, type JsonValue } from "./json.ts";

export class ParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ParseError";
  }
}

/** A parsed-open JSON object whose values are still unknown. */
export type Obj = Record<string, unknown>;

export function isObj(x: unknown): x is Obj {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

/** Assert the shape is an object and return it open. */
export function reqObj(x: unknown, what: string): Obj {
  if (!isObj(x)) throw new ParseError(`${what}: expected an object, got ${describe(x)}`);
  return x;
}

function describe(x: unknown): string {
  if (x === null) return "null";
  if (Array.isArray(x)) return "an array";
  return typeof x;
}

// ---- value-level primitives -------------------------------------------------

type Bounds = { readonly max?: number; readonly pattern?: RegExp };

export function stringOf(x: unknown, what: string, b: Bounds = {}): string {
  if (typeof x !== "string") throw new ParseError(`${what}: expected a string, got ${describe(x)}`);
  if (b.max !== undefined && x.length > b.max) throw new ParseError(`${what}: longer than ${b.max} characters`);
  if (b.pattern !== undefined && !b.pattern.test(x)) throw new ParseError(`${what}: malformed`);
  return x;
}

export function intOf(x: unknown, what: string, b: { min?: number; max?: number } = {}): number {
  if (typeof x !== "number" || !Number.isInteger(x)) {
    throw new ParseError(`${what}: expected an integer, got ${describe(x)}`);
  }
  if (b.min !== undefined && x < b.min) throw new ParseError(`${what}: below ${b.min}`);
  if (b.max !== undefined && x > b.max) throw new ParseError(`${what}: above ${b.max}`);
  return x;
}

export function finiteOf(x: unknown, what: string): number {
  if (typeof x !== "number" || !Number.isFinite(x)) {
    throw new ParseError(`${what}: expected a finite number, got ${describe(x)}`);
  }
  return x;
}

export function boolOf(x: unknown, what: string): boolean {
  if (typeof x !== "boolean") throw new ParseError(`${what}: expected a boolean, got ${describe(x)}`);
  return x;
}

export function arrayOf(x: unknown, what: string): readonly unknown[] {
  if (!Array.isArray(x)) throw new ParseError(`${what}: expected an array, got ${describe(x)}`);
  return x;
}

/** Membership in a closed vocabulary — the ONLY door a raw string uses as an enum. */
export function enumValue<T extends string>(x: unknown, what: string, values: readonly T[]): T {
  if (typeof x !== "string" || !(values as readonly string[]).includes(x)) {
    throw new ParseError(`${what}: expected one of ${values.join(" | ")}, got ${describe(x)}`);
  }
  return x as T;
}

// ---- key-level sugar ---------------------------------------------------------

export function reqString(o: Obj, k: string, b: Bounds = {}): string {
  return stringOf(o[k], k, b);
}

/** Key may be absent (undefined), but if present it must be a string. */
export function optString(o: Obj, k: string, b: Bounds = {}): string | undefined {
  return o[k] === undefined ? undefined : stringOf(o[k], k, b);
}

/** Key may be absent or null — the API's "cleared" representation (A4 fields). */
export function nullString(o: Obj, k: string, b: Bounds = {}): string | null {
  const v = o[k];
  return v === undefined || v === null ? null : stringOf(v, k, b);
}

export function reqInt(o: Obj, k: string, b: { min?: number; max?: number } = {}): number {
  return intOf(o[k], k, b);
}

export function optInt(o: Obj, k: string, b: { min?: number; max?: number } = {}): number | undefined {
  return o[k] === undefined ? undefined : intOf(o[k], k, b);
}

export function nullNumber(o: Obj, k: string): number | null {
  const v = o[k];
  return v === undefined || v === null ? null : finiteOf(v, k);
}

export function reqBool(o: Obj, k: string): boolean {
  return boolOf(o[k], k);
}

export function reqArray(o: Obj, k: string): readonly unknown[] {
  return arrayOf(o[k], k);
}

/** Membership in a closed vocabulary, by key. */
export function reqEnumOf<T extends string>(o: Obj, k: string, values: readonly T[]): T {
  return enumValue(o[k], k, values);
}

/** Key must hold a valid JSON value (deep check). */
export function reqJsonValue(o: Obj, k: string): JsonValue {
  const v = o[k];
  if (!isJsonValue(v)) throw new ParseError(`${k}: not valid JSON`);
  return v;
}
