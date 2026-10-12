#!/usr/bin/env -S deno run --allow-read=/home/kaljit/dev/workspace --allow-write=/home/kaljit/dev/workspace
// ig-merge.mjs — the Instagram harvest, compiled into ONE deterministic index.
//
// Sources of truth, in order of authority per field:
//   1. aside/<slug>/instagram/<handle>_/profile.json — the live capture (business
//      name, city, followers, media totals, type tally, timestamps).
//   2. ig_scrape/final_report.csv — the harvest ledger (captured posts, reels
//      downloaded, likes/comments totals, per-slug status).
//   3. The profile dir's own files — media inventory, as SITE-RELATIVE paths
//      (profile_pic.jpg, post images, reels/<id>.mp4) so the webnetes gallery
//      can reference them with zero uploads.
//   4. posts.json — per-post facts (caption, likes, type) when the harvest got
//      them; top 6 by likes, captions truncated.
//
// Output: workers/api/src/data/ig-index.json — consumed by the worker's
// /api/admin/crm/ig/:slug route and the CRM's Instagram card. Deterministic:
// every list sorted; zero fs-iteration-order dependence.

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const REPORT = ROOT + "/../ig_scrape/final_report.csv";

function readJson(p: string): Record<string, unknown> | null {
  try { return JSON.parse(Deno.readTextFileSync(p)); } catch { return null; }
}

function csvRows(p: string): Record<string, string>[] {
  const text = Deno.readTextFileSync(p);
  const lines = text.trim().split("\n");
  const keys = lines[0]!.split(",");
  return lines.slice(1).map((line) => {
    const out: Record<string, string> = {};
    line.split(",").forEach((v, i) => { out[keys[i]!] = v; });
    return out;
  });
}

function num(v: unknown, fallback = 0): number {
  const n = typeof v === "number" ? v : Number(v ?? 0);
  return Number.isFinite(n) ? n : fallback;
}

const report = new Map(csvRows(REPORT).map((r) => [r["slug"]!, r]));

interface IgFact { id: string; code: string; taken: string; type: string; likes: number; caption: string }
interface IgMedia { images: string[]; reels: string[] }

interface IgEntry {
  handle: string; businessName: string; city: string; fullName: string; status: string;
  followers: number; mediaCount: number; capturedPosts: number; reelsDl: number;
  likes: number; comments: number; scrapedAt: string;
  pic: string | null; facts: IgFact[]; media: IgMedia;
}

const bySlug = new Map<string, IgEntry>();
let profileCount = 0;

for (const entry of Deno.readDirSync(ROOT + "/aside")) {
  if (!entry.isDirectory) continue;
  const slug = entry.name;
  const igDir = `${ROOT}/aside/${slug}/instagram`;
  let stat;
  try { stat = Deno.statSync(igDir); } catch { continue; }
  if (!stat.isDirectory) continue;
  for (const handleEntry of Deno.readDirSync(igDir)) {
    if (!handleEntry.isDirectory) continue;
    const h = handleEntry.name;
    const dir = `${igDir}/${h}`;
    const profile = readJson(`${dir}/profile.json`);
    if (!profile) continue;
    profileCount++;
    const row = report.get(slug) ?? {};

    const files = (() => {
      const out: string[] = [];
      for (const f of Deno.readDirSync(dir)) if (f.isFile) out.push(f.name);
      return out;
    })();
    const reelDir = `${dir}/reels`;
    const reels = (() => {
      const out: string[] = [];
      try { for (const f of Deno.readDirSync(reelDir)) if (f.isFile && f.name.endsWith(".mp4")) out.push(`instagram/${h}/reels/${f.name}`); } catch { /* no reels dir */ }
      return out.sort();
    })();
    const images = files
      .filter((f) => f.endsWith(".jpg") && f !== "profile_pic.jpg")
      .map((f) => `instagram/${h}/${f}`).sort();
    const pic = files.includes("profile_pic.jpg") ? `instagram/${h}/profile_pic.jpg` : null;

    const posts = (readJson(`${dir}/posts.json`) as unknown[] | null) ?? [];
    const facts = (posts as Record<string, unknown>[])
      .map((p) => ({
        id: String(p["id"] ?? ""), code: String(p["code"] ?? ""),
        taken: String(p["taken_at"] ?? ""), type: String(p["type"] ?? ""),
        likes: num(p["like_count"]), caption: String(p["caption"] ?? "").slice(0, 300),
      }))
      .sort((a, b) => b.likes - a.likes).slice(0, 6);

    bySlug.set(slug, {
      handle: String(profile["handle"] ?? h),
      businessName: String(profile["business_name"] ?? row["name"] ?? ""),
      city: String(profile["city"] ?? ""),
      fullName: String(profile["full_name"] ?? ""),
      status: String(row["status"] ?? ""),
      followers: num(profile["followers"], num(row["followers"])),
      mediaCount: num(profile["media_count"]),
      capturedPosts: num(row["captured_posts"], num(profile["fetched_posts"])),
      reelsDl: num(row["reels_dl"], reels.length),
      likes: num(row["likes"]),
      comments: num(row["comments"]),
      scrapedAt: String(profile["scraped_at"] ?? ""),
      pic, facts, media: { images, reels },
    });
  }
}

const out = {
  generatedAt: new Date().toISOString(),
  sources: { reportRows: report.size, profiles: profileCount, indexedSlugs: bySlug.size },
  bySlug: Object.fromEntries([...bySlug.entries()].sort(([a], [b]) => a.localeCompare(b))),
};
Deno.writeTextFileSync(ROOT + "/workers/api/src/data/ig-index.json", JSON.stringify(out, null, 1) + "\n");
console.log(`ig-index.json: ${bySlug.size} profiles indexed (${profileCount} profile.json, ${report.size} CSV rows)`);
