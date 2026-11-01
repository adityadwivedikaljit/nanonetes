// shared/webnetes/studio/ig-manifest.ts — the Instagram picker's data shape.
// Walks the harvest (aside/<site>/instagram/<handle>/) and emits the picker's
// rows: handle, business, city, followers, and the real reel file paths
// (relative to the site root, ready for the feed citizen's reels prop).
export interface IgProfileRow {
  handle: string;
  business: string;
  city: string;
  followers: number;
  reelCount: number;
  site: string;
  reels: string[];
}

export async function walkIgProfiles(root: string): Promise<IgProfileRow[]> {
  const rows: IgProfileRow[] = [];
  let sites: Deno.DirEntry[] = [];
  try { sites = []; for await (const e of Deno.readDir(root)) if (e.isDirectory) sites.push(e); } catch { return rows; }
  for (const site of sites) {
    const handles: Deno.DirEntry[] = [];
    const igRoot = `${root}/${site.name}/instagram`;
    try { for await (const e of Deno.readDir(igRoot)) if (e.isDirectory) handles.push(e); } catch { continue; }
    for (const h of handles) {
      const dir = `${igRoot}/${h.name}`;
      let profile: Record<string, unknown> = {};
      try { profile = JSON.parse(await Deno.readTextFile(`${dir}/profile.json`)) as Record<string, unknown>; } catch { continue; }
      const reels: string[] = [];
      try {
        for await (const f of Deno.readDir(`${dir}/reels`)) {
          if (f.isFile && f.name.endsWith(".mp4")) reels.push(`instagram/${h.name}/reels/${f.name}`);
        }
      } catch { /* no reels dir — the profile still lists */ }
      reels.sort();
      rows.push({
        handle: String(profile["handle"] ?? h.name),
        business: String(profile["business_name"] ?? site.name),
        city: String(profile["city"] ?? ""),
        followers: Number(profile["followers"] ?? 0),
        reelCount: Number(profile["reel_count"] ?? reels.length),
        site: site.name,
        reels,
      });
    }
  }
  rows.sort((a, b) => b.followers - a.followers);
  return rows;
}
