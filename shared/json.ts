// shared/json.ts — the JSON boundary type.
// Everything that crosses a wire (fetch, D1 JSON columns, KV, localStorage) is
// `unknown` until it parses. JsonValue is what a *valid* JSON document can be;
// models are what the platform's documents MEAN (see shared/models/).

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | readonly JsonValue[]
  | { readonly [key: string]: JsonValue };

/** Type guard: is this value representable as JSON (deep check)? */
export function isJsonValue(x: unknown): x is JsonValue {
  switch (typeof x) {
    case "string":
    case "number":
    case "boolean":
      return true;
    case "object":
      break;
    default:
      return false;
  }
  if (x === null) return true;
  if (Array.isArray(x)) return x.every(isJsonValue);
  const proto = Object.getPrototypeOf(x) as unknown;
  if (proto !== Object.prototype && proto !== null) return false;
  return Object.values(x as Record<string, unknown>).every(isJsonValue);
}
