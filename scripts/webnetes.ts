#!/usr/bin/env -S deno run --allow-read=. --allow-write=aside,aside-sites
/**
 * webnetes CLI — the filesystem half of the Webnetes package.
 * The pure engine lives in shared/webnetes.ts (browser-safe: the dashboard
 * editor and the CRM consume the same functions); this shell adds the
 * manifest, the aside folders, and the commands.
 *
 *   deno task webnetes                                              check (round-trip × fleet)
 *   deno run -A scripts/webnetes.ts extract <slug> [--out f.json]
 *   deno run -A scripts/webnetes.ts apply <slug> <content.json> [--out f.html | --in-place]
 *   deno run -A scripts/webnetes.ts clone <template> <new-slug> --name X --craft Y --city Z --whatsapp 91… [--mark AB]
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  type WebnetesRouteKind,
  type WebnetesStorefront,
  webnetesStorefrontFromRaw,
  discoverAdapter,
  extractStorefront,
  applyStorefront,
  WebnetesError,
  reidentifyPremium,
} from "../shared/webnetes.ts";

const ROOT = join(import.meta.dirname!, "..");
const ASIDE_DIR = join(ROOT, "aside");
const MANIFEST = join(ASIDE_DIR, "aside-subs.json");

function fail(detail: string): never {
  throw new WebnetesError(detail);
}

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
  const [templateSlug, newSlugRaw] = positional as [string, string];
  const name = flags["name"];
  const city = flags["city"];
  const whatsapp = (flags["whatsapp"] || flags["phone"] || "").replace(/\D/g, "");
  if (!templateSlug || !newSlugRaw || !name || !city || !whatsapp) {
    fail('usage: clone <template-slug> <new-slug> --name "Name" --craft "Craft line" --city "City" --whatsapp 91XXXXXXXXXX [--call …] [--instagram @handle] [--mark AB] [--headline …]');
  }
  const newSlug = slugify(newSlugRaw);
  const templateFile = join(ASIDE_DIR, templateSlug, "index.html");
  if (!existsSync(templateFile)) fail(`clone: template "${templateSlug}" has no index.html`);
  const sourceHtml = readFileSync(templateFile, "utf8");
  const adapter = discoverAdapter(sourceHtml);
  if (!adapter) fail(`clone: template "${templateSlug}" is bespoke — no adapter claims it. Pick a claimed template (deno task webnetes lists them via check).`);
  const tpl = adapter.extract(sourceHtml, templateSlug);

  const routes: { kind: WebnetesRouteKind; value: string; greeting?: string }[] = [
    { kind: "whatsapp", value: whatsapp.length === 10 ? "91" + whatsapp : whatsapp, greeting: "Namaste! I found your page and would like to book a time." },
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

  const newHtml = reidentifyPremium(adapter.apply(sourceHtml, content, newSlug), content);
  const dir = join(ASIDE_DIR, newSlug);
  if (existsSync(dir)) fail(`clone: aside/${newSlug}/ already exists — refusing to touch it`);
  Deno.mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), newHtml);
  registerAside(newSlug);
  console.log(`clone: aside/${newSlug}/ created from ${templateSlug} — new practitioner: ${content.identity.name} (${content.identity.craft}, ${content.identity.city})`);
  console.log(`next: deno task aside-build, then aside-deploy when you say so`);
}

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
    const content = webnetesStorefrontFromRaw(JSON.parse(readFileSync(contentFile, "utf8")));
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
    "usage: webnetes check | extract <slug> [--out f] | apply <slug> <content.json> [--out f | --in-place] | clone <template> <new-slug> --name … --craft … --city … --whatsapp …",
  );
}

if (import.meta.main) main();
