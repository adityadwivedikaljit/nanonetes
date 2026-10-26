#!/usr/bin/env -S deno run --allow-read=.,.. --allow-write=aside
/**
 * THE GENERATOR — premium aside sites from leads + harvest, deterministically.
 *
 *   deno run --allow-read=.,.. --allow-write=aside scripts/aside-catalog/generate.ts --flagship
 *   deno run … generate.ts --lead "Makeup By Priya Sharma"
 *   deno run … generate.ts --all
 *
 * Coverage law: every lead renders. Collision policy: a slug that already
 * exists as an aside site gets its index.html REPLACED (git is the safety
 * net; the old generator's output is superseded, not destroyed).
 * IG assets (profile pic, chosen reels) are copied site-relative so every
 * path in the shipped page resolves on disk.
 */
import { mkdirSync, copyFileSync, existsSync, writeFileSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { loadLeads, slugify } from "./leads.ts";
import { loadIG, igForLead } from "./igdata.ts";
import { renderSite, extractSite } from "./render.ts";
import type { IGAssets, Lead } from "./types.ts";

const ROOT = new URL("../..", import.meta.url).pathname; // nanonetes/
const ASIDE = join(ROOT, "aside");

function copyAsset(slug: string, assets: IGAssets | undefined, relPath: string | undefined): string[] {
  if (!assets || !relPath) return [];
  const src = join(ASIDE, assets.sourceSlug, relPath);
  if (!existsSync(src)) return [];
  const dst = join(ASIDE, slug, relPath);
  if (src === dst) return [relPath]; // the site owns the asset already
  mkdirSync(dirname(dst), { recursive: true });
  copyFileSync(src, dst);
  return [relPath];
}

/** the pinned carriers — engine-claimed demo sites the wave must never touch
 * (the lesson paid twice: the anushka family + chromes carriers are test fixtures) */
const PINNED = new Set([
  "anushka-s-kitchen", "bhavya-makeovers", "the-cake-boutique", "the-burrow-interior",
  "ask-your-diet", "glitzy-makeover-neha", "bridal-makeup-artist",
]);

function ship(props: ReturnType<typeof renderSite.props>, assets: IGAssets | undefined): {
  path: string; copied: string[]; roundTrip: boolean; skipped?: boolean;
} {
  if (PINNED.has(props.slug)) return { path: `aside/${props.slug}/index.html`, copied: [], roundTrip: true, skipped: true };
  const html = renderSite(props);
  // the self-check: the notary must read back what we wrote
  const roundTrip = renderSite(extractSite(html) as typeof props) === html;
  const dir = join(ASIDE, props.slug);
  mkdirSync(dir, { recursive: true });
  const path = join(dir, "index.html");
  writeFileSync(path, html);
  const copied = [
    ...copyAsset(props.slug, assets, props.pic ?? undefined),
    ...props.reels.flatMap((r) => copyAsset(props.slug, assets, r)),
  ];
  return { path, copied, roundTrip };
}

const FLAGSHIP: Lead = {
  name: "Designs by Sanvi",
  niche: "Interior Design",
  igLink: "https://www.instagram.com/designsbysanvi",
  phone: "+91 95822 28698",
  city: "Gurgaon",
  gap: "IG Only - No Portfolio Site",
  slug: "designs-by-sanvi",
};

async function main() {
  const mode = Deno.args[0] ?? "--flagship";
  const leads = loadLeads();
  const ig = loadIG();

  if (mode === "--fleet") {
    // the canonical build order: manifest upgrades first, then the 100-lead
    // wave, then the authored flagship LAST — the lead wave is the author
    // of record for any slug it owns.
    Deno.args.length = 0;
    Deno.args.push("--upgrade");
    await main();
    Deno.args.length = 0;
    Deno.args.push("--all");
    await main();
    Deno.args.length = 0;
    Deno.args.push("--flagship");
    await main();
    return;
  }

  if (mode === "--flagship") {
    const assets = igForLead(FLAGSHIP, ig);
    const props = renderSite.props(FLAGSHIP, ig);
    const r = ship(props, assets);
    console.log("FLAGSHIP", r.path, "| assets:", r.copied.length, "| round-trip:", r.roundTrip);
    return;
  }

  if (mode === "--lead") {
    const name = Deno.args[1];
    const lead = leads.find((l) => l.name === name);
    if (!lead) throw new Error(`no lead named ${name}`);
    const assets = igForLead(lead, ig);
    const r = ship(renderSite.props(lead, ig), assets);
    console.log("WROTE", r.path, "| assets:", r.copied.length, "| round-trip:", r.roundTrip);
    return;
  }

  if (mode === "--upgrade") {
    // the routed fleet's remaining old builds: harvest gives name+city, the
    // old site's own WhatsApp link gives the phone — premium for every one.
    const manifest = JSON.parse(Deno.readTextFileSync(new URL("../../aside/aside-subs.json", import.meta.url))) as { sites: Array<{ slug: string; name: string }> };
    // ORDER LAW: the lead wave is the author of record — upgrade never
    // re-renders a slug the lead coverage already owns (no meta feedback loop)
    const covered = new Set(loadLeads().map((l) => slugify(l.name)));
    let n = 0;
    for (const site of manifest.sites) {
      if (covered.has(site.slug)) continue;
      const dir = join(ASIDE, site.slug);
      const oldPath = join(dir, "index.html");
      if (!existsSync(oldPath)) continue;
      const oldHtml = readFileSync(oldPath, "utf8");
      const m = oldHtml.match(/wa\.me\/(\d{10,13})/);
      if (!m) { console.log("SKIP (no phone)", site.slug); continue; }
      const prof = ig[site.slug];
      const phone = `+91 ${m[1]!.slice(2, 7)} ${m[1]!.slice(7)}`;
      const name = prof?.businessName?.split("—")[0]?.trim() || site.name;
      const metaDesc = oldHtml.match(/<meta name="description" content="([^"]{20,200})"/)?.[1] ?? "";
      const nicheGuess = prof?.businessName?.split("—")[1]?.trim() || metaDesc || site.name;
      const lead: Lead = {
        name, niche: nicheGuess, igLink: prof ? `https://www.instagram.com/${prof.handle}` : "",
        phone, city: prof?.city || "India", gap: "manifest upgrade", slug: site.slug,
      };
      const assets = igForLead(lead, ig);
      const r = ship(renderSite.props(lead, ig), assets);
      console.log("UPGRADED", r.path, "| round-trip:", r.roundTrip);
      n++;
    }
    console.log(`UPGRADED ${n} manifest sites`);
    return;
  }

  if (mode === "--all") {
    let written = 0, withIG = 0, replaced = 0, roundTrips = 0;
    const report: Array<{ slug: string; domain: string; ig: boolean; replaced: boolean }> = [];
    for (const lead of leads) {
      const assets = igForLead(lead, ig);
      const props = renderSite.props(lead, ig);
      const existed = existsSync(join(ASIDE, props.slug, "index.html"));
      const r = ship(props, assets);
      written++;
      if (assets) withIG++;
      if (existed) replaced++;
      if (r.roundTrip) roundTrips++;
      report.push({ slug: props.slug, domain: props.domain, ig: !!assets, replaced: existed });
    }
    const out = join(ROOT, "aside-coverage.json");
    writeFileSync(out, JSON.stringify({ written, withIG, replaced, roundTrips, sites: report }, null, 1));
    console.log(`WROTE ${written} sites | IG-wired ${withIG} | replaced old builds ${replaced} | round-trip ${roundTrips}/${written} | report ${out}`);
    return;
  }

  throw new Error(`unknown mode ${mode} — use --flagship | --lead "Name" | --all`);
}

if (import.meta.main) await main();
