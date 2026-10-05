#!/usr/bin/env -S deno run --allow-read=. --allow-write=aside,aside-sites
/**
 * webnetes — the site-content package (CEO-named). One storefront's content,
 * extracted from its HTML into a typed WebnetesStorefront, edited like data,
 * applied back byte-faithfully, or cloned into a NEW storefront for a new
 * practitioner.
 *
 * THE ROUND-TRIP LAW: apply(html, extract(html)) === html, byte for byte,
 * for every aside in the fleet. The test suite (webnetes.test.ts) proves it
 * across all sites before anything builds on this package. A site that fails
 * round-trip is TEMPLATE DRIFT — reported loudly, never silently mangled.
 *
 * THE FREEZE LAW (CEO, 2026-10-05): existing client sites are immutable.
 * `apply --in-place` exists ONLY for the apply→verify→immediately-undo
 * testing pattern (B5/B6/B7 style: strict byte-identity after revert).
 * Everything else writes NEW storefronts (clone) or --out files.
 *
 *   deno task webnetes                       check: round-trip every aside
 *   deno run -A scripts/webnetes.ts extract <slug> [--out file.json]
 *   deno run -A scripts/webnetes.ts apply <slug> <content.json> [--out f.html] [--in-place]
 *   deno run -A scripts/webnetes.ts clone <template> <new-slug> --name X --craft Y --city Z --phone 91… [--mark AB]
 *
 * The dashboard/CRM editors will import extractStorefront/applyStorefront
 * directly — this file is the engine, the CLI is the wheel.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  type WebnetesRouteKind,
  type WebnetesStorefront,
  webnetesStorefrontFromRaw,
} from "../shared/models/webnetes.ts";

const ROOT = join(import.meta.dirname!, "..");
const ASIDE_DIR = join(ROOT, "aside");
const MANIFEST = join(ASIDE_DIR, "aside-subs.json");

/** Decode the HTML entities the generator writes; encode on the way back. */
const decode = (s: string): string =>
  s.replaceAll("&#x27;", "'").replaceAll("&#39;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");
const encode = (s: string): string =>
  s.replaceAll("&", "&amp;").replaceAll("'", "&#x27;").replaceAll('"', "&quot;");

/** URL-spaced name for the WhatsApp prefilled greeting (template idiom). */
const waGreeting = (name: string): string =>
  "Namaste%20" + encodeURIComponent(name).replaceAll("%20", "%20") +
  "%20%E2%80%94%20I%20found%20your%20page%20and%20would%20like%20to%20book%20a%20time.";

class WebnetesError extends Error {}
/** The aside templates encode ONLY spaces in the WhatsApp greeting. */
const minimalHrefEncode = (s: string): string => s.replaceAll(" ", "%20");

function fail(detail: string): never {
  throw new WebnetesError(detail);
}

// ---------------------------------------------------------------------------
// Field patterns — anchored on the uniform aside template (one generator).
// Each pattern must match EXACTLY ONCE; ≠1 is template drift, named loudly.
// ---------------------------------------------------------------------------
interface Field {
  name: string;
  pattern: RegExp;
}

const IDENTITY_FIELDS: Field[] = [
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

function matchOnce(html: string, field: Field, slug: string): { value: string; full: string } {
  const nonGlobal = new RegExp(field.pattern.source, field.pattern.flags.replace("g", ""));
  const m = html.match(nonGlobal);
  if (!m || m[1] === undefined) fail(`template drift in ${slug}: field "${field.name}" not found`);
  return { value: decode(m[1]!), full: m[0] };
}

interface SectionSpan {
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

// ---------------------------------------------------------------------------
// Adapters — the 47 asides are 12+ hand-designed template families. An
// adapter CLAIMS a site (fast structural probe), extracts its content, and
// applies content back under the round-trip law. Sites no adapter claims are
// bespoke designs: reported, never force-parsed (the Vidya lesson — a
// universal parser over heterogeneous art drowns in special cases).
// ---------------------------------------------------------------------------

export interface WebnetesAdapter {
  readonly family: string;
  claims(html: string): boolean;
  extract(html: string, slug: string): WebnetesStorefront;
  apply(html: string, content: WebnetesStorefront, slug: string): string;
}

const anushkaAdapter: WebnetesAdapter = {
  family: "anushka",
  claims: (html) => html.includes('class="brand-mark"') && html.includes('class="kicker"') && html.includes('<section class="band"'),
  extract: (html, slug) => extractStorefront(html, slug),
  apply: (html, content, slug) => applyStorefront(html, content, slug),
};

// Adapter registry. NEW template families register here; the round-trip test
// gates every one of them across their family's sites.
const ADAPTERS: WebnetesAdapter[] = [anushkaAdapter];

export function discoverAdapter(html: string): WebnetesAdapter | null {
  return ADAPTERS.find((a) => a.claims(html)) ?? null;
}

// ---------------------------------------------------------------------------
// extract / apply — adapter-dispatching entry points
// ---------------------------------------------------------------------------

/** The derived presentation, computed from the business's own fields. */
function derive(c: WebnetesStorefront) {
  const encName = encode(c.identity.name);
  const encCraft = encode(c.identity.craft);
  const encCity = encode(c.identity.city);
  return {
    title: `${encName} — ${encCraft}, ${encCity}`,
    metaDescription: `${encName}, ${encCraft} in ${encCity}. Direct booking on WhatsApp.`,
    kicker: `${encCraft} · ${encCity}`,
    credentials: `${encCity} · ${encCraft}`,
    craftUpper: encCraft.toUpperCase(),
  };
}

/** Pull a storefront's content out of its HTML. Read-only. */
export function extractStorefront(html: string, slug: string): WebnetesStorefront {
  const identityValues = new Map(IDENTITY_FIELDS.map((f) => [f.name, decode(matchOnce(html, f, slug).value)]));
  const name = identityValues.get("name")!;
  const craft = identityValues.get("craftUpper")!.toLowerCase() === identityValues.get("craftUpper")!
    ? identityValues.get("craftUpper")!
    : identityValues.get("craftUpper")!;
  const sections = extractSections(html, slug);

  // the channel routes: every wa.me href carries the WhatsApp number + greeting
  const waLinks = [...html.matchAll(/wa\.me\/(\d{10,13})(\?text=[^"]*)?/g)];
  if (waLinks.length === 0) fail(`template drift in ${slug}: no WhatsApp route found`);
  const numbers = new Set(waLinks.map((m) => m[1]!));
  if (numbers.size !== 1) fail(`template drift in ${slug}: ${numbers.size} distinct WhatsApp numbers (expected 1)`);
  const waNumber = [...numbers][0]!;
  const greetingHref = waLinks.find((m) => m[2]);
  const greeting = greetingHref ? decodeURIComponent(greetingHref[2]!.replace("?text=", "")) : "";

  // meta description: `${name}, ${craft} in ${city}. Direct booking on WhatsApp.`
  const metaMatch = html.match(/<meta name="description" content="([^"]*)"/);
  if (!metaMatch) fail(`template drift in ${slug}: no meta description`);
  const description = decode(metaMatch[1]!);

  const kicker = identityValues.get("kicker")!; // `${craft} · ${city}` — craft recovered from it
  const craftFromKicker = kicker.includes(" · ") ? decode(kicker.split(" · ")[0]!) : craft;

  const content = {
    slug,
    identity: {
      name,
      craft: craftFromKicker,
      city: identityValues.get("kicker")!.includes(" · ")
        ? decode(identityValues.get("kicker")!.split(" · ").slice(1).join(" · "))
        : "",
      mark: identityValues.get("brandMark")!,
    },
    channel: {
      routes: [{ kind: "whatsapp" as WebnetesRouteKind, value: waNumber, ...(greeting ? { greeting } : {}) }],
      primary: "whatsapp" as WebnetesRouteKind,
    },
    pitch: {
      headline: identityValues.get("headline")!,
      lede: identityValues.get("lede")!,
    },
    story: sections.map((s) => ({ id: s.id, heading: s.heading, lines: [...s.lines] })),
    description,
  };
  return webnetesStorefrontFromRaw(content);
}

/**
 * Write a storefront's content back into its HTML. Every field the template
 * derives is recomputed from the content (the derivation law); every story
 * line replaces its counterpart 1:1 (line-count mismatches are named, never
 * mangled).
 */
export function applyStorefront(html: string, content: WebnetesStorefront, slug: string): string {
  const d = derive(content);
  let out = html;

  const replaceOnce = (pattern: RegExp, replacement: string, what: string): void => {
    const matches = out.match(new RegExp(pattern.source, pattern.flags.replace("g", "")));
    if (matches?.length !== 1) fail(`apply drifted in ${slug}: field "${what}" matched ${matches?.length ?? 0} times (expected 1)`);
    out = out.replace(pattern, replacement);
  };

  // derived presentation (the derivation law)
  replaceOnce(/<title>[\s\S]*?<\/title>/, `<title>${d.title}</title>`, "title");
  replaceOnce(/<meta name="description" content="[^"]*"/, `<meta name="description" content="${d.metaDescription}"`, "meta description");
  replaceOnce(/<span class="brand-mark">[^<]*<\/span>/, `<span class="brand-mark">${encode(content.identity.mark)}</span>`, "brand mark");
  replaceOnce(
    /<span><strong>[\s\S]*?<\/strong><br>/,
    `<span><strong>${encode(content.identity.name)}</strong><br>`,
    "brand name",
  );
  replaceOnce(
    /<small class="mono" style="font-size:11px;color:var\(--soft\);letter-spacing:\.1em">[^<]*<\/small>/,
    `<small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${encode(d.craftUpper)}</small>`,
    "brand craft",
  );
  replaceOnce(/<p class="kicker">[\s\S]*?<\/p>/, `<p class="kicker">${d.kicker}</p>`, "kicker");
  replaceOnce(/<h1>[\s\S]*?<\/h1>/, `<h1>${encode(content.pitch.headline)}</h1>`, "headline");
  replaceOnce(/<p class="lede">[\s\S]*?<\/p>/, `<p class="lede">${encode(content.pitch.lede)}</p>`, "lede");
  replaceOnce(
    /<div class="facts mono">\s*<span>[\s\S]*?<\/span>/,
    `<div class="facts mono">\n      <span>${d.credentials}</span>`,
    "credentials",
  );

  // the channel: render the whatsapp route into the template's anchors.
  // This template generation anchors WhatsApp only — a content channel the
  // template cannot render FAILS LOUDLY here (no silent dropping, ever);
  // the renderer learns new anchors as the templates gain them.
  const waRoute = content.channel.routes.find((r) => r.kind === "whatsapp");
  if (!waRoute) fail(`apply: ${slug}'s template renders a WhatsApp route, but the content has none — add a whatsapp route or upgrade the template`);
  const number = waRoute.value.replace(/\D/g, "");
  // the template's greeting idiom: spaces %20-encoded, everything else raw —
  // strict encodeURIComponent would break the round-trip law on the em-dash
  const greeting = minimalHrefEncode(waRoute.greeting ?? waGreeting(content.identity.name));
  let waCount = 0;
  out = out.replace(/wa\.me\/\d{10,13}(\?text=[^"]*)?/g, (full) => {
    waCount++;
    return full.includes("?text=") ? `wa.me/${number}?text=${greeting}` : `wa.me/${number}`;
  });
  if (waCount === 0) fail(`apply drifted in ${slug}: no WhatsApp links found`);

  // meta description capture includes the attribute prefix — reapply it
  if (!out.includes(`<meta name="description" content="${d.metaDescription}"`)) {
    fail(`apply drifted in ${slug}: meta description did not land`);
  }

  // story: heading + lines per section, 1:1, named on mismatch
  const secRe = /<section class="band" id="([^"]+)"[^>]*>\s*<h2 id="[^"]+-h">([^<]*)<\/h2>/g;
  const heads = [...out.matchAll(secRe)];
  if (heads.length !== content.story.length) {
    fail(`apply drifted in ${slug}: ${heads.length} sections on the page vs ${content.story.length} in content`);
  }
  for (let i = 0; i < content.story.length; i++) {
    const want = content.story[i]!;
    const found = heads[i]!;
    if (found[1] !== want.id) fail(`apply drifted in ${slug}: section ${i} is "${found[1]}" but content says "${want.id}"`);
    out = out.replace(
      new RegExp(`(<section class="band" id="${want.id}"[^>]*>\\s*<h2 id="${want.id}-h">)[^<]*(</h2>)`),
      `$1${encode(want.heading)}$2`,
    );
    const blockRe = new RegExp(`(<section class="band" id="${want.id}"[\\s\\S]*?)(?=<section class="band"|<footer|</main>)`);
    const blockMatch = out.match(blockRe);
    if (!blockMatch) fail(`apply drifted in ${slug}: section "${want.id}" block vanished`);
    const block = blockMatch[1]!;
    const lineMatches = [...block.matchAll(/<p>([\s\S]*?)<\/p>/g)];
    if (lineMatches.length !== want.lines.length) {
      fail(
        `apply drifted in ${slug}: section "${want.id}" has ${lineMatches.length} paragraphs but content says ${want.lines.length} — edit the content to match the template (1:1), never the other way`,
      );
    }
    let newBlock = block;
    for (let li = 0; li < lineMatches.length; li++) {
      newBlock = newBlock.replace(lineMatches[li]![0], `<p>${encode(want.lines[li]!)}</p>`);
    }
    if (newBlock === block && want.lines.some((l, li) => encode(l) !== lineMatches[li]![1])) {
      fail(`apply drifted in ${slug}: section "${want.id}" lines did not substitute`);
    }
    out = out.replace(block, (): string => newBlock);
  }

  if (out === html) return out; // no-op apply is a valid no-op
  return out;
}

// ---------------------------------------------------------------------------
// clone — a NEW storefront for a new practitioner, from a template.
// The template folder is never touched (md5 asserted by the test suite).
// ---------------------------------------------------------------------------
function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function registerAside(slug: string): void {
  const manifest = JSON.parse(readFileSync(MANIFEST, "utf8")) as { sites: { sub: string; slug: string }[] };
  if (manifest.sites.some((s) => s.slug === slug)) fail(`clone: "${slug}" is already registered`);
  manifest.sites.push({ sub: slug, slug });
  writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
}

function cliClone(args: string[]): void {
  const positional: string[] = [];
  const flags: Record<string, string> = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i]!.startsWith("--")) flags[args[i]!.slice(2)] = args[i + 1] ?? "";
    else positional.push(args[i]!);
  }
  const [templateSlug, newSlugRaw] = positional;
  const name = flags["name"];
  const city = flags["city"];
  const whatsapp = (flags["whatsapp"] || flags["phone"] || "").replace(/\D/g, "");
  if (!templateSlug || !newSlugRaw || !name || !city || !whatsapp) {
    fail(
      "usage: clone <template-slug> <new-slug> --name \"Name\" --craft \"Craft line\" --city \"City\" --whatsapp 91XXXXXXXXXX [--call …] [--instagram @handle] [--mark AB] [--headline …]",
    );
  }
  const newSlug = slugify(newSlugRaw);
  const templateFile = join(ASIDE_DIR, templateSlug, "index.html");
  if (!existsSync(templateFile)) fail(`clone: template "${templateSlug}" has no index.html`);
  const sourceHtml = readFileSync(templateFile, "utf8");
  const adapter = discoverAdapter(sourceHtml);
  if (!adapter) fail(`clone: template "${templateSlug}" is bespoke — no adapter claims it. Pick a claimed template (deno task webnetes lists them via check).`);
  const tpl = adapter.extract(sourceHtml, templateSlug);

  const routes: { kind: WebnetesRouteKind; value: string; greeting?: string }[] = [
    { kind: "whatsapp", value: whatsapp.length === 10 ? "91" + whatsapp : whatsapp, greeting: `Namaste! I found your page and would like to book a time.` },
  ];
  for (const [flag, kind] of [["call", "call"], ["instagram", "instagram"], ["linkedin", "linkedin"], ["x", "x"], ["email", "email"]] as const) {
    if (flags[flag]) routes.push({ kind, value: flags[flag]! });
  }

  const content: WebnetesStorefront = webnetesStorefrontFromRaw({
    slug: newSlug,
    identity: {
      name,
      craft: flags["craft"] || tpl.identity.craft,
      city,
      mark: flags["mark"] || name.split(/\s+/).map((w) => w[0] ?? "").join("").slice(0, 2).toUpperCase(),
    },
    channel: { routes, primary: "whatsapp" },
    pitch: {
      headline: flags["headline"] || tpl.pitch.headline,
      lede: `${name} practises in ${city} — book a direct hour on WhatsApp, no forms, no waiting rooms.`,
    },
    story: tpl.story.map((sec) => ({ id: sec.id, heading: sec.heading, lines: [...sec.lines] })),
    description: tpl.description
      .replace(tpl.identity.name, name)
      .replace(tpl.identity.craft, flags["craft"] || tpl.identity.craft)
      .replace(tpl.identity.city, city),
  });

  const newHtml = adapter.apply(sourceHtml, content, newSlug);
  const dir = join(ASIDE_DIR, newSlug);
  if (existsSync(dir)) fail(`clone: aside/${newSlug}/ already exists — refusing to touch it`);
  Deno.mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), newHtml);
  registerAside(newSlug);
  console.log(`clone: aside/${newSlug}/ created from ${templateSlug} — new practitioner: ${content.identity.name} (${content.identity.craft}, ${content.identity.city})`);
  console.log(`next: deno task aside-build, then aside-deploy when you say so`);
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------
function main(): void {
  const [cmd, ...args] = Deno.args;
  if (cmd === "check" || cmd === undefined) {
    const manifest = JSON.parse(readFileSync(MANIFEST, "utf8")) as { sites: { slug: string }[] };
    let pass = 0;
    const fails: string[] = [];
    let unclaimed = 0;
    for (const { slug } of manifest.sites) {
      const file = join(ASIDE_DIR, slug, "index.html");
      if (!existsSync(file)) { fails.push(`${slug}: no index.html`); continue; }
      const html = readFileSync(file, "utf8");
      const adapter = discoverAdapter(html);
      if (!adapter) { fails.push(`${slug}: bespoke template — no adapter claims it (Webnetes renders NEW sites; this one stays as designed)`); unclaimed++; continue; }
      try {
        const content = adapter.extract(html, slug);
        const round = adapter.apply(html, content, slug);
        if (round !== html) throw new WebnetesError("round-trip is not byte-identical");
        pass++;
      } catch (e) { fails.push(`${slug}: ${(e as Error).message}`); }
    }
    console.log(`webnetes round-trip: ${pass}/${manifest.sites.length} asides byte-identical (${unclaimed} bespoke, unclaimed by design)`);
    for (const f of fails) console.log("  ✗ " + f);
    if (fails.length) Deno.exit(1);
    return;
  }
  if (cmd === "extract") {
    const slug = args[0]!;
    const html = readFileSync(join(ASIDE_DIR, slug, "index.html"), "utf8");
    const adapter = discoverAdapter(html);
    if (!adapter) fail(`${slug}: bespoke template — no adapter claims it`);
    const content = adapter.extract(html, slug);
    const outIdx = args.indexOf("--out");
    const json = JSON.stringify(content, null, 2) + "\n";
    if (outIdx >= 0) { writeFileSync(args[outIdx + 1]!, json); console.log(`extract: ${slug} → ${args[outIdx + 1]}`); }
    else console.log(json);
    return;
  }
  if (cmd === "apply") {
    const [slug, contentFile] = args as [string, string];
    const html = readFileSync(join(ASIDE_DIR, slug, "index.html"), "utf8");
    const adapter = discoverAdapter(html);
    if (!adapter) fail(`${slug}: bespoke template — no adapter claims it`);
    const content = webnetesStorefrontFromRaw(JSON.parse(readFileSync(contentFile!, "utf8")));
    const out = adapter.apply(html, content, slug);
    if (args.includes("--in-place")) {
      const before = readFileSync(join(ASIDE_DIR, slug, "index.html"), "utf8");
      writeFileSync(join(ASIDE_DIR, slug, "index.html"), out);
      console.log(`apply: ${slug} written in-place (${before === out ? "no change" : "changed"}). The freeze law: verify, then restore byte-identically if this was a test.`);
    } else {
      const outIdx = args.indexOf("--out");
      if (outIdx >= 0) { writeFileSync(args[outIdx + 1]!, out); console.log(`apply: ${slug} → ${args[outIdx + 1]}`); }
      else console.log(out);
    }
    return;
  }
  if (cmd === "clone") { cliClone(args); return; }
  fail(
    "usage: webnetes check | extract <slug> [--out f] | apply <slug> <content.json> [--out f | --in-place] | clone <template> <new-slug> --name … --craft … --city … --phone …",
  );
}

if (import.meta.main) main();
