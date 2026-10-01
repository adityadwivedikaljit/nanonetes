// shared/models/form.ts — therapist-authored questionnaires (C3).
// Source of truth: worker.js validateFormDef() (the field grammar),
// publicForm()/publicLink() (API shapes), db.js listFormResponses().

import { capabilityToken } from "../ids.ts";
import type { JsonValue } from "../json.ts";
import {
  ParseError,
  arrayOf,
  enumValue,
  intOf,
  isObj,
  nullNumber,
  reqArray,
  reqBool,
  reqInt,
  reqObj,
  reqString,
  stringOf,
} from "../parse.ts";

export const FORM_FIELD_TYPES = ["text", "likert", "choice"] as const;
export type FormFieldType = (typeof FORM_FIELD_TYPES)[number];

export interface FormField {
  /** Slug, a-z/0-9/dash, ≤32 (validateFormDef). */
  readonly id: string;
  readonly label: string;
  readonly type: FormFieldType;
  /** choice only: 2–12 options, 1–100 chars each. */
  readonly options?: readonly string[];
  /** likert only: integer 2–10 (default 5 at render time). */
  readonly max?: number;
  readonly required: boolean;
}

export interface FormDefinition {
  readonly title: string;
  readonly fields: readonly FormField[];
}

export interface Form extends FormDefinition {
  readonly id: string;
  readonly createdAt: number;
}

export interface FormSummary {
  readonly id: string;
  readonly title: string;
  readonly fieldCount: number;
  readonly createdAt: number;
}

export interface FormLink {
  readonly id: string;
  readonly token: ReturnType<typeof capabilityToken>;
  readonly url: string;
  readonly formId: string;
  readonly expiresAt: number | null;
  readonly revokedAt: number | null;
  readonly createdAt: number;
}

export interface FormResponse {
  readonly id: string;
  /** The completion-link token — identity without login. */
  readonly patientRef: string;
  readonly payload: { readonly [fieldId: string]: JsonValue };
  readonly submittedAt: number;
}

export function formFieldFromRaw(x: unknown): FormField {
  const o = reqObj(x, "field");
  const id = reqString(o, "id", { max: 32, pattern: /^[a-z0-9-]+$/ });
  const type = enumValue(o["type"], "type", FORM_FIELD_TYPES);
  const field: {
    id: string;
    label: string;
    type: FormFieldType;
    options?: readonly string[];
    max?: number;
    required: boolean;
  } = {
    id,
    label: reqString(o, "label", { max: 200 }),
    type,
    required: o["required"] === undefined ? false : reqBool(o, "required"),
  };
  if (type === "choice") {
    const options = arrayOf(o["options"], "options").map((v) => stringOf(v, "options[]", { max: 100 }));
    if (options.length < 2 || options.length > 12) {
      throw new ParseError(`field ${id}: choice needs 2–12 options`);
    }
    field.options = options;
  }
  if (type === "likert") {
    const max = o["max"];
    if (max !== undefined) field.max = intOf(max, "max", { min: 2, max: 10 });
  }
  return field;
}

export function formDefinitionFromRaw(x: unknown): FormDefinition {
  const o = reqObj(x, "form-definition");
  const fields = reqArray(o, "fields").map(formFieldFromRaw);
  if (fields.length < 1 || fields.length > 40) {
    throw new ParseError("form: 1–40 fields required");
  }
  return { title: reqString(o, "title", { max: 120 }), fields };
}

export function formFromApi(x: unknown): Form {
  const o = reqObj(x, "form");
  const def = formDefinitionFromRaw({ title: o["title"], fields: o["fields"] });
  return { id: reqString(o, "id"), ...def, createdAt: reqInt(o, "createdAt", { min: 0 }) };
}

export function formSummaryFromApi(x: unknown): FormSummary {
  const o = reqObj(x, "form-summary");
  return {
    id: reqString(o, "id"),
    title: reqString(o, "title", { max: 120 }),
    fieldCount: reqInt(o, "fieldCount", { min: 0 }),
    createdAt: reqInt(o, "createdAt", { min: 0 }),
  };
}

export function formLinkFromApi(x: unknown): FormLink {
  const o = reqObj(x, "link");
  return {
    id: reqString(o, "id"),
    token: capabilityToken(reqString(o, "token")),
    url: reqString(o, "url"),
    formId: reqString(o, "formId"),
    expiresAt: nullNumber(o, "expiresAt"),
    revokedAt: nullNumber(o, "revokedAt"),
    createdAt: reqInt(o, "createdAt", { min: 0 }),
  };
}

export function formResponseFromApi(x: unknown): FormResponse {
  const o = reqObj(x, "response");
  const payloadRaw = o["payload"];
  if (!isObj(payloadRaw)) throw new ParseError("payload: expected an object");
  const payload: { [k: string]: JsonValue } = {};
  for (const [k, v] of Object.entries(payloadRaw)) {
    if (v === null || ["string", "number", "boolean"].includes(typeof v)) {
      payload[k] = v as JsonValue;
    } else {
      throw new ParseError(`payload.${k}: answers are string | number | boolean`);
    }
  }
  return {
    id: reqString(o, "id"),
    patientRef: reqString(o, "patientRef"),
    payload,
    submittedAt: reqInt(o, "submittedAt", { min: 0 }),
  };
}
