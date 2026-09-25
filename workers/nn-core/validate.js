/**
 * nn-core/validate — composable boundary schemas. Every endpoint validates
 * input BEFORE touching D1; failures produce {ok:false, issues} which the
 * route turns into a 400 validation_failed with per-field messages.
 *
 *   const Schema = v.object({ name: v.string({min:1, max:80}), role: v.enumOf("therapist","patient") });
 *   const r = v.validate(Schema, ctx.body);
 *   if (!r.ok) throw v.validationFailed(r.issues);
 */

import { validationFailed } from "./errors.js";

/**
 * @typedef {{ run: (value: unknown, field: string) => { value?: unknown, issues?: string[] } }} Schema
 */

const fail = (issues) => ({ issues });

/** String: trims, enforces min/max length and optional pattern. */
export function string(opts = {}) {
  const { min = 0, max = Infinity, pattern = null, patternMsg = "has an invalid format." } = opts;
  return {
    run(value, field) {
      if (typeof value !== "string" && value !== undefined && value !== null) return fail([`${field} must be a string.`]);
      const s = typeof value === "string" ? value.trim() : "";
      if (s.length < min) return fail([`${field} must be at least ${min} characters.`]);
      if (s.length > max) return fail([`${field} must be at most ${max} characters.`]);
      if (pattern && s && !pattern.test(s)) return fail([`${field} ${patternMsg}`]);
      return { value: s };
    },
  };
}

/** Integer (accepts integer-valued numbers and numeric strings). */
export function integer(opts = {}) {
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
export function isoDate() {
  return {
    run(value, field) {
      if (typeof value !== "string" || Number.isNaN(Date.parse(value))) return fail([`${field} must be an ISO-8601 date.`]);
      return { value: value };
    },
  };
}

/** Email (RFC-lite: one @, non-empty local and domain with a dot). */
export function email() {
  return {
    run(value, field) {
      if (typeof value !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return fail([`${field} must be a valid email address.`]);
      return { value: value.trim().toLowerCase() };
    },
  };
}

/** Enum membership. */
export function enumOf(...values) {
  return {
    run(value, field) {
      if (!values.includes(value)) return fail([`${field} must be one of: ${values.join(", ")}.`]);
      return { value };
    },
  };
}

/** Boolean. */
export function bool() {
  return {
    run(value, field) {
      if (typeof value !== "boolean") return fail([`${field} must be true or false.`]);
      return { value };
    },
  };
}

/** Any JSON value passthrough (for payload columns validated elsewhere). */
export function json() {
  return { run: (value) => ({ value }) };
}

/** Array of a schema, with optional length bounds. */
export function arrayOf(schema, opts = {}) {
  const { min = 0, max = Infinity } = opts;
  return {
    run(value, field) {
      if (!Array.isArray(value)) return fail([`${field} must be an array.`]);
      if (value.length < min || value.length > max) return fail([`${field} must have ${min}–${max} items.`]);
      const out = [];
      const issues = [];
      value.forEach((item, i) => {
        const r = schema.run(item, `${field}[${i}]`);
        if (r.issues) issues.push(...r.issues);
        else out.push(r.value);
      });
      return issues.length ? fail(issues) : { value: out };
    },
  };
}

/** Nested object schema. Unknown keys are dropped (allowUnknown keeps them). */
export function object(shape, opts = {}) {
  const { allowUnknown = false } = opts;
  return {
    run(value, field) {
      if (typeof value !== "object" || value === null || Array.isArray(value)) {
        return fail([`${field} must be an object.`]);
      }
      const out = {};
      const issues = [];
      for (const [key, schema] of Object.entries(shape)) {
        const r = schema.run(value[key], key);
        if (r.issues) issues.push(...r.issues);
        else out[key] = r.value;
      }
      if (allowUnknown) {
        for (const [k, v] of Object.entries(value)) if (!(k in out)) out[k] = v;
      }
      return issues.length ? fail(issues) : { value: out };
    },
  };
}

/** Required: inner schema, plus a must-be-present check. */
export function required(schema) {
  return {
    run(value, field) {
      if (value === undefined || value === null || value === "") return fail([`${field} is required.`]);
      return schema.run(value, field);
    },
  };
}

/** Optional: passes through undefined; runs inner schema when present. */
export function optional(schema) {
  return {
    run(value, field) {
      if (value === undefined || value === null || value === "") return { value: undefined };
      return schema.run(value, field);
    },
  };
}

/**
 * @param {Schema} schema
 * @param {unknown} data
 * @returns {{ ok: true, value: Record<string, unknown> } | { ok: false, issues: Record<string, string[]> }}
 */
export function validate(schema, data) {
  const r = schema.run(data ?? {}, "body");
  if (r.issues) {
    const issues = {};
    for (const msg of r.issues) {
      const key = msg.split(" ")[0];
      (issues[key] ??= []).push(msg);
    }
    return { ok: false, issues };
  }
  return { ok: true, value: r.value };
}

export { validationFailed };
