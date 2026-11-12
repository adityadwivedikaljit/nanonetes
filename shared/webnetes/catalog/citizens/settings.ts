// shared/webnetes/catalog/citizens/settings.ts — the settings envelope for the
// Wix-parity elements (Video, Map, Table, Tabs, Popup). Their Inspector has
// many controls whose state is not all visible content (zoom, delays, close
// toggles); the whole applicable setting set therefore rides ONE escaped JSON
// attribute (`data-nn-settings`) on the citizen's inner wrapper. Render writes
// it, extract reads it — the round trip is byte-exact by construction, the
// same way the page marker carries its design token.
//
// The helpers also clamp every control at the render boundary: a model that
// arrives with a string where a number belongs still composes a lawful page.
import { esc, unesc } from "../spine.ts";
import { WebnetesError } from "../../errors.ts";

export const str = (v: unknown, fallback = ""): string =>
  v === undefined || v === null ? fallback : String(v);

export const onOff = (v: unknown): "on" | "off" => (String(v) === "on" ? "on" : "off");

export const num = (v: unknown, fallback: number, lo: number, hi: number): number => {
  const n = typeof v === "number" ? v : Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(Math.max(n, lo), hi);
};

export const int = (v: unknown, fallback: number, lo: number, hi: number): number =>
  Math.round(num(v, fallback, lo, hi));

export function oneOf<T extends string>(v: unknown, options: readonly T[], fallback: T): T {
  return (options as readonly unknown[]).includes(v) ? (v as T) : fallback;
}

/** The colour law at the citizen boundary: hex, a role/swatch var, a name, or a
 *  function form. A value that cannot be a colour never reaches the stylesheet
 *  (props are not gate-checked by validate.ts, so the citizen is the last door). */
const COLOR_RE = /^(#[0-9a-fA-F]{3,8}|var\(--[a-z0-9-]+\)|[a-z][a-z0-9 ,().%/#-]*)$/i;
export const color = (v: unknown, fallback: string): string => {
  const s = str(v, fallback).trim();
  return COLOR_RE.test(s) ? s : fallback;
};

/** A stable token for radio/checkbox names and storage keys — identical bytes
 *  produce the identical token (determinism), and different tab sets differ. */
export const token = (s: string): string => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
};

export const encodeSettings = (o: object): string => esc(JSON.stringify(o));

/** Read the envelope. A missing/invalid envelope is foreign markup — the same
 *  loud named-drift contract every citizen's extract keeps. */
export function readSettings(html: string, kind: string): Record<string, unknown> {
  const m = html.match(/data-nn-settings="([^"]*)"/);
  if (!m) {
    throw new WebnetesError(
      `citizen "${kind}" extract: the data-nn-settings anchor is missing — this markup is not this citizen's render`,
    );
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(unesc(m[1] ?? ""));
  } catch {
    throw new WebnetesError(
      `citizen "${kind}" extract: the settings envelope is not valid JSON — this markup is not this citizen's render`,
    );
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new WebnetesError(
      `citizen "${kind}" extract: the settings envelope is not an object — this markup is not this citizen's render`,
    );
  }
  return parsed as Record<string, unknown>;
}

/** Split a longtext "one entry per line" control, dropping blank lines. */
export const lines = (v: unknown): string[] =>
  str(v).split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);
