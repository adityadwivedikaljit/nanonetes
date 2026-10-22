/**
 * The IG harvest normalizer — the compiler's output had python-repr media
 * strings and JSON-string facts (the wart). This module absorbs the wart
 * once, so the catalog never sees it again.
 */
import type { IGAssets, IGFact, IGMedia, IGProfile, Lead } from "./types.ts";

const INDEX_URL = new URL("../../workers/api/src/data/ig-index.json", import.meta.url);

export function parseMedia(media: IGProfile["media"]): IGMedia {
  if (media && typeof media === "object") return media as IGMedia;
  const s = (media ?? "") as string;
  const t = s.trim();
  if (!t) return { images: [], reels: [] };
  if (t.startsWith("{")) {
    try {
      return JSON.parse(t) as IGMedia;
    } catch { /* python repr — fall through */ }
    // python dict repr: {'images': [], 'reels': ['a', 'b']}
    const grab = (key: string): string[] => {
      const m = t.match(new RegExp(`'${key}'\\s*:\\s*\\[(.*?)\\]`, "s"));
      if (!m) return [];
      return [...(m[1] ?? "").matchAll(/'([^']+)'/g)].map((x) => x[1] ?? "");
    };
    return { images: grab("images"), reels: grab("reels") };
  }
  return { images: [], reels: [] };
}

export function parseFacts(facts: IGProfile["facts"]): IGFact[] {
  if (Array.isArray(facts)) return facts as IGFact[];
  const s = (facts ?? "") as string;
  const t = s.trim();
  if (!t || t === "[]") return [];
  try {
    const arr = JSON.parse(t) as IGFact[];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function loadIG(): Record<string, IGProfile> {
  const raw = JSON.parse(Deno.readTextFileSync(INDEX_URL)) as Record<string, IGProfile>;
  return (raw.bySlug ?? raw) as Record<string, IGProfile>;
}

function digits(s?: string): number {
  return Number(String(s ?? "").replace(/\D/g, "")) || 0;
}

export function normalize(slug: string, p: IGProfile): IGAssets {
  return {
    sourceSlug: slug,
    handle: p.handle ?? "",
    followers: digits(p.followers),
    mediaCount: digits(p.mediaCount),
    pic: p.pic ?? "",
    reels: parseMedia(p.media).reels,
    facts: parseFacts(p.facts),
  };
}

/** Join a lead to the harvest: by instagram handle (link suffix). */
export function igForLead(lead: Lead, ig: Record<string, IGProfile>): IGAssets | undefined {
  if (!lead.igLink) return undefined;
  const handle = lead.igLink.replace(/\/+$/, "").split("/").pop()?.toLowerCase();
  if (!handle) return undefined;
  for (const [slug, p] of Object.entries(ig)) {
    if ((p.handle ?? "").toLowerCase() === handle) return normalize(slug, p);
  }
  return undefined;
}

/** Cover-page assets: profiles keyed by slug for the existing aside fleet. */
export function igForSlug(slug: string, ig: Record<string, IGProfile>): IGAssets | undefined {
  const p = ig[slug];
  return p ? normalize(slug, p) : undefined;
}
