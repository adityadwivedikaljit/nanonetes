// shared/webnetes/grammar.ts — the field grammar (S of SOLID): the anchored
// patterns that bind business fields to exactly-once document locations, and
// the story-section span reader. Anchored on the uniform aside template (one
// generator). Each pattern must match EXACTLY ONCE; ≠1 is template drift,
// named loudly.

import { decode, fail } from "./encoding.ts";

export interface Field {
  name: string;
  pattern: RegExp;
}

export const IDENTITY_FIELDS: Field[] = [
  { name: "brandMark", pattern: /<span class="brand-mark">([^<]*)<\/span>/ },
  { name: "name", pattern: /<span><strong>([\s\S]*?)<\/strong><br>/ },
  {
    name: "craftUpper",
    pattern: /<small class="mono" style="font-size:11px;color:var\(--soft\);letter-spacing:\.1em">([^<]*)<\/small>/,
  },
  { name: "kicker", pattern: /<p class="kicker">([\s\S]*?)<\/p>/ },
  { name: "headline", pattern: /<h1>([\s\S]*?)<\/h1>/ },
  { name: "lede", pattern: /<p class="lede">([\s\S]*?)<\/p>/ },
  { name: "credentials", pattern: /<div class="facts mono">\s*<span>([\s\S]*?)<\/span>/ },
];

export function matchOnce(html: string, field: Field, slug: string): { value: string; full: string } {
  const nonGlobal = new RegExp(field.pattern.source, field.pattern.flags.replace("g", ""));
  const m = html.match(nonGlobal);
  if (!m || m[1] === undefined) fail(`template drift in ${slug}: field "${field.name}" not found`);
  return { value: decode(m[1]!), full: m[0] };
}

export interface SectionSpan {
  id: string;
  heading: string;
  lines: string[];
  full: string;
}

export function extractSections(html: string, slug: string): SectionSpan[] {
  const secRe = /<section class="band" id="([^"]+)"[^>]*>\s*<h2 id="[^"]+-h">([^<]*)<\/h2>([\s\S]*?)(?=<section class="band"|<footer|<\/main>)/g;
  const out: SectionSpan[] = [];
  for (const m of html.matchAll(secRe)) {
    const id = m[1]!;
    const heading = decode(m[2]!);
    const block = m[3]!;
    const lines = [...block.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((p) => decode(p[1]!));
    if (out.some((s) => s.id === id)) fail(`template drift in ${slug}: duplicate section id "${id}"`);
    out.push({ id, heading, lines, full: m[0] });
  }
  if (!out.length) fail(`template drift in ${slug}: no story sections found`);
  return out;
}
