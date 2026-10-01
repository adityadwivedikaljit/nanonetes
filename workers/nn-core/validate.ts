/**
 * nn-core/validate — composable boundary schemas. Every endpoint validates
 * input BEFORE touching D1; failures produce {ok:false, issues} which the
 * route turns into a 400 validation_failed with per-field messages.
 *
 *   const Schema = v.object({ name: v.string({min:1, max:80}), role: v.enumOf("therapist","patient") });
 *   const r = v.validate(Schema, ctx.body);
 *   if (!r.ok) throw v.validationFailed(r.issues);
 *
 * Typed (Phase 2): a Schema<T> is a validator that PRODUCES a T — object()
 * infers the per-key output type, so validate(Schema, body) narrows to a
 * typed value, not Record<string, unknown>.
 */

import { validationFailed } from "./errors.ts";

export type ValidationResult<T> = { value?: T; issues?: string[] };
export type Schema<T> = { run: (value: unknown, field: string) => ValidationResult<T> };
export type Issues = Record<string, string[]>;

const fail = (issues: string[]): ValidationResult<never> => ({ issues });

type StringOpts = { min?: number; max?: number; pattern?: RegExp | null; patternMsg?: string };

/** String: trims, enforces min/max length and optional pattern. */
export function string(opts: StringOpts = {}): Schema<string> {
  const { min = 0, max = Infinity, pattern = null, patternMsg = "has an invalid format." } = opts;
  return {
    run(value, field) {
      if (typeof value !== "string" && value !== undefined && value !== null) {
        return fail([`${field} must be a string.`]);
      }
      const s = typeof value === "string" ? value.trim() : "";
      if (s.length < min) return fail([`${field} must be at least ${min} characters.`]);
      if (s.length > max) return fail([`${field} must be at most ${max} characters.`]);
      if (pattern && s && !pattern.test(s)) return fail([`${field} ${patternMsg}`]);
      return { value: s };
    },
  };
}

/** Integer (accepts integer-valued numbers and numeric strings). */
export function integer(opts: { min?: number; max?: number } = {}): Schema<number> {
  const { min = -Infinity, max = Infinity } = opts;
  return {
    run(value, field) {
      const n = typeof value === "string" && value.trim() !== "" ? Number(value) : value;
      if (typeof n !== "number" || !Number.isInteger(n)) return fail([`${field} must be an integer.`]);
      if (n < min || n > max) return fail([`${field} must be between ${min} and ${max}.`]);
      return { value: n };
    },
  };
}

/** ISO-8601 date string (YYYY-MM-DD or full timestamp). */
export function isoDate(): Schema<string> {
  return {
    run(value, field) {
      if (typeof value !== "string" || Number.isNaN(Date.parse(value))) {
        return fail([`${field} must be an ISO-8601 date.`]);
      }
      return { value };
    },
  };
}

/** Email (RFC-lite: one @, non-empty local and domain with a dot). */
export function email(): Schema<string> {
  return {
    run(value, field) {
      if (typeof value !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return fail([`${field} must be a valid email address.`]);
      }
      return { value: value.trim().toLowerCase() };
    },
  };
}

/** Enum membership — values are const arrays for the narrowest type. */
export function enumOf<T extends string>(...values: readonly T[]): Schema<T> {
  return {
    run(value, field) {
      if (typeof value !== "string" || !(values as readonly string[]).includes(value)) {
        return fail([`${field} must be one of: ${values.join(", ")}.`]);
      }
      return { value: value as T };
    },
  };
}

/** Boolean. */
export function bool(): Schema<boolean> {
  return {
    run(value, field) {
      if (typeof value !== "boolean") return fail([`${field} must be true or false.`]);
      return { value };
    },
  };
}

/** Any JSON value passthrough (for payload columns validated elsewhere). */
export function json(): Schema<unknown> {
  return { run: (value) => ({ value }) };
}

/** Array of a schema, with optional length bounds. */
export function arrayOf<T>(schema: Schema<T>, opts: { min?: number; max?: number } = {}): Schema<T[]> {
  const { min = 0, max = Infinity } = opts;
  return {
    run(value, field) {
      if (!Array.isArray(value)) return fail([`${field} must be an array.`]);
      if (value.length < min || value.length > max) return fail([`${field} must have ${min}–${max} items.`]);
      const out: T[] = [];
      const issues: string[] = [];
      value.forEach((item, i) => {
        const r = schema.run(item, `${field}[${i}]`);
        if (r.issues) issues.push(...r.issues);
        else if (r.value !== undefined) out.push(r.value);
      });
      return issues.length ? fail(issues) : { value: out };
    },
  };
}

/** Inferred output type of a shape: { name: Schema<string> } → { name: string }. */
export type ShapeOf<S> = {
  [K in keyof S]: S[K] extends Schema<infer T> ? T : never;
};

/**
 * Nested object schema. Unknown keys are dropped (allowUnknown keeps them).
 * NOTE the §17 law, now visible in types: optional members materialize as
 * `key: undefined` in the output — always strip with definedOnly() before
 * merging into stored records.
 */
export function object<S extends Record<string, Schema<unknown>>>(
  shape: S,
  opts: { allowUnknown?: boolean } = {},
): Schema<ShapeOf<S>> {
  const { allowUnknown = false } = opts;
  return {
    run(value, field) {
      if (typeof value !== "object" || value === null || Array.isArray(value)) {
        return fail([`${field} must be an object.`]);
      }
      const input = value as Record<string, unknown>;
      const out: Record<string, unknown> = {};
      const issues: string[] = [];
      for (const [key, schema] of Object.entries(shape)) {
        const r = (schema as Schema<unknown>).run(input[key], key);
        if (r.issues) issues.push(...r.issues);
        else out[key] = r.value;
      }
      if (allowUnknown) {
        for (const [k, v] of Object.entries(input)) if (!(k in out)) out[k] = v;
      }
      return issues.length ? fail(issues) : { value: out as ShapeOf<S> };
    },
  };
}

/** Required: inner schema, plus a must-be-present check. */
export function required<T>(schema: Schema<T>): Schema<T> {
  return {
    run(value, field) {
      if (value === undefined || value === null || value === "") return fail([`${field} is required.`]);
      return schema.run(value, field);
    },
  };
}

/** Optional: passes through undefined; runs inner schema when present. */
export function optional<T>(schema: Schema<T>): Schema<T | undefined> {
  return {
    run(value, field) {
      if (value === undefined || value === null || value === "") return { value: undefined };
      return schema.run(value, field);
    },
  };
}

export type Validated<T> = { ok: true; value: T } | { ok: false; issues: Issues };

/** Run a schema over a request body; issues are grouped by their first word. */
export function validate<T>(schema: Schema<T>, data: unknown): Validated<T> {
  const r = schema.run(data ?? {}, "body");
  if (r.issues) {
    const issues: Issues = {};
    for (const msg of r.issues) {
      const key = msg.split(" ")[0] ?? "body";
      (issues[key] ??= []).push(msg);
    }
    return { ok: false, issues };
  }
  return { ok: true, value: r.value as T };
}

export { validationFailed };
