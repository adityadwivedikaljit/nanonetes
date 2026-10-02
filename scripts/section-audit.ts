#!/usr/bin/env -S deno run --allow-read=.
/**
 * Sectioning audit (directive item 20) — read-only judge, safe to re-run
 * any number of times (idempotent by construction: touches nothing).
 *
 * Enforces docs/engineering-standards.md §1 + §4.6 per therapist site:
 *   [S] every thematic grouping inside <main>/<body> is a <section> with an id
 *   [D] <div> is last resort — divs directly under main/body that contain a
 *       heading (h1–h4) are thematic blocks masquerading as divs
 *   [C] class names describe what a thing IS — appearance words are defects
 *   [L] @layer present in the stylesheet
 *   [J] script.js exists and node --check-clean (reported, run separately)
 *
 * Usage: deno run scripts/section-audit.ts [slug …]   (default: all sites)
 * Exit 0 = fleet clean; exit 1 = defects listed above.
 *
 * TypeScript since Phase 3 (2026-10-02); output is byte-identical to the
 * .mjs original.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

interface RosterFile {
  therapists: { slug: string }[];
}
const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8")) as RosterFile;
const wanted = process.argv.slice(2).filter((a) => !a.startsWith("-"));
const slugs = wanted.length ? wanted : roster.therapists.map((t) => t.slug);

// Appearance words per §4.6 — describing looks, not meaning. Curated to avoid
// false positives on real words (e.g. "brighter" copy is fine, class isn't).
const APPEARANCE = /^(big|small|tiny|huge|large|wide|narrow|tall|short|red|blue|green|pink|orange|purple|gold|white|black|grey|gray|dark|light|bright|soft|hard|round|flat|thin|thick|bold|italic|left|right|top|bottom|center|centered|big-box|small-box|red-box)$/i;

const TAG_OPEN = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)((?:"[^"]*"|'[^']*'|[^>"'])*?)(\/?)>/g;

// void elements never take a closing tag — treating them as opens would
// permanently shift depth and mis-nest every container after one
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);

interface Tag {
  close: boolean;
  name: string;
  self: boolean;
  id: string | null;
  cls: string | null;
}

/** Extract the tag sequence with attributes of interest (depth-tracked). */
function parseTags(html: string): { tags: Tag[]; html: string } {
  const tags: Tag[] = [];
  const stripped = html.replace(/<!--[\s\S]*?-->/g, ""); // comments carry no structure
  const scripts: string[] = [];
  let s = stripped.replace(/<script[\s\S]*?<\/script>/gi, (m) => {
    scripts.push(m);
    return `<script data-stripped="${scripts.length - 1}"></script>`;
  });
  let m: RegExpExecArray | null;
  while ((m = TAG_OPEN.exec(s)) !== null) {
    const attrs = m[3] || "";
    const id = /\bid\s*=\s*["']([^"']+)["']/i.exec(attrs)?.[1] ?? null;
    const cls = /\bclass\s*=\s*["']([^"']+)["']/i.exec(attrs)?.[1] ?? null;
    const name = m[2]!.toLowerCase(); // the tag-name group always participates on a match
    const close = m[1] === "/";
    const self = m[4] === "/" || VOID.has(name); // voids are leaves, full stop
    tags.push({ close, name, self, id, cls });
  }
  return { tags, html: s };
}

/** Children of a given container tag occurrence (depth-matched). */
function directChildren(tags: Tag[], containerName: string, containerIndex: number): Tag[] {
  const out: Tag[] = [];
  let depth = 0;
  for (let i = containerIndex + 1; i < tags.length; i++) {
    const t = tags[i]!;
    if (t.self) { if (depth === 0) out.push(t); continue; }
    if (!t.close) {
      if (depth === 0) out.push(t);
      depth++;
    } else {
      depth--;
      if (depth < 0 && t.name === containerName) return out; // matched our close
      if (depth < 0) depth = 0; // mismatched HTML — be forgiving, keep going
    }
  }
  return out;
}

/** True if any h1–h4 opens anywhere inside the element span. */
function containsHeading(tags: Tag[], openIndex: number, name: string): boolean {
  let depth = 0;
  for (let i = openIndex + 1; i < tags.length; i++) {
    const t = tags[i]!;
    if (t.self) continue;
    if (!t.close) {
      if (depth === 0 && /^h[1-4]$/.test(t.name)) return true;
      depth++;
    } else {
      depth--;
      if (depth < 0 && t.name === name) return false;
    }
  }
  return false;
}

function appearanceDefects(cls: string | null): string[] {
  if (!cls) return [];
  return cls.trim().split(/\s+/).filter((c) => APPEARANCE.test(c));
}

interface SiteReport {
  slug: string;
  issues: string[];
  thematic?: number;
  divs?: number;
  semantic?: number;
}

let defects = 0;
const report: SiteReport[] = [];
for (const slug of slugs) {
  const issues: string[] = [];
  let html: string;
  try {
    html = readFileSync(join(root, "public", "therapists", slug, "index.html"), "utf8");
  } catch {
    issues.push(`[F] index.html unreadable`);
    defects += issues.length;
    report.push({ slug, issues });
    continue;
  }
  const { tags } = parseTags(html);

  // find <main> (or fall back to <body>) as the outline container
  const mainIdx = tags.findIndex((t) => t.name === "main" && !t.close);
  const bodyIdx = tags.findIndex((t) => t.name === "body" && !t.close);
  const containerIdx = mainIdx >= 0 ? mainIdx : bodyIdx;
  const containerName = tags[containerIdx]?.name ?? "body";
  if (containerIdx < 0) issues.push(`[S] no <main> and no <body> container found`);

  const kids = directChildren(tags, containerName, containerIdx);
  const thematic: Tag[] = [];
  for (const k of kids) {
    const tag = k.close ? "(closing)" : k.name;
    if (["header", "nav", "footer", "main", "script", "style", "noscript", "template", "dialog"].includes(k.name)) continue;
    thematic.push(k);
    const kIdx = tags.indexOf(k);
    const hasHeading = !k.close && !k.self && containsHeading(tags, kIdx, k.name);
    if (k.name === "div" && hasHeading) {
      issues.push(`[D] <div${k.cls ? ` class="${k.cls}"` : ""}${k.id ? ` id="${k.id}"` : ""}> is a thematic block (contains a heading) — must be <section>`);
    } else if (k.name === "section") {
      if (!k.id) issues.push(`[S] <section${k.cls ? ` class="${k.cls}"` : ""}> has no id — not addressable`);
    } else if (!k.close && !k.self && hasHeading && !["section", "article", "aside"].includes(k.name)) {
      // headings inside semantic-but-not-section landmars (e.g. <aside>) are fine
      if (!["aside", "article"].includes(k.name)) {
        issues.push(`[S] <${k.name}${k.cls ? ` class="${k.cls}"` : ""}> carries a thematic block — expected <section id="…">`);
      }
    }
  }

  // sections fleet-wide: id presence + duplicate ids across the document
  const seenIds = new Map<string, string>();
  for (let i = 0; i < tags.length; i++) {
    const t = tags[i]!;
    if (t.close || !t.id) continue;
    if (seenIds.has(t.id)) issues.push(`[S] duplicate id "${t.id}" (${seenIds.get(t.id)} and ${t.name})`);
    else seenIds.set(t.id, t.name);
  }

  // appearance classes anywhere
  const bad = new Set<string>();
  for (const t of tags) {
    for (const c of appearanceDefects(t.cls)) bad.add(`${t.name}.${c}`);
  }
  if (bad.size) issues.push(`[C] appearance class names: ${[...bad].slice(0, 6).join(", ")}`);

  // @layer in stylesheet (style.css, else any embedded <style> block)
  try {
    const css = readFileSync(join(root, "public", "therapists", slug, "style.css"), "utf8");
    if (!/@layer/.test(css)) issues.push(`[L] no @layer in style.css`);
  } catch {
    const inlineStyles = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join("\n");
    if (inlineStyles.trim() && !/@layer/.test(inlineStyles)) issues.push(`[L] no @layer in embedded <style> (site has no style.css)`);
  }

  // div vs semantic ratio (reported per §4.6, informational)
  const divCount = (html.match(/<div\b/g) || []).length;
  const semCount = (html.match(/<(section|article|aside|header|nav|main|footer|figure|blockquote|dl|table)\b/g) || []).length;

  defects += issues.length;
  report.push({ slug, issues, thematic: thematic.length, divs: divCount, semantic: semCount });
}

const pad = (s: string, n: number): string => String(s).padEnd(n, " ");
for (const r of report) {
  const status = r.issues.length === 0 ? "CLEAN" : `${r.issues.length} defect(s)`;
  console.log(`${pad(r.slug, 24)} ${pad(status, 14)} thematic=${r.thematic ?? "?"} div=${r.divs ?? "?"} sem=${r.semantic ?? "?"}`);
  for (const i of r.issues) console.log(`    ${i}`);
}
console.log(`\n${report.filter((r) => !r.issues.length).length}/${report.length} sites clean, ${defects} total defects${defects ? "" : " ✓"}`);
if (defects) {
  if (typeof Deno !== "undefined") Deno.exit(1);
  else process.exit(1);
}
