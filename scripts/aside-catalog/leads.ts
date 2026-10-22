/**
 * The leads loader — the coverage set: 100 IG-era aside leads from the
 * CEO's CSV. Every lead gets a deterministic, collision-free slug.
 */
import type { Lead } from "./types.ts";

const CSV_URL = new URL("../../../withInstagramLeads.csv", import.meta.url);

export function slugify(name: string): string {
  return name.toLowerCase().replace(/&/g, " ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "", inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQ) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') inQ = false;
      else cur += ch;
    } else if (ch === '"') inQ = true;
    else if (ch === ",") { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out;
}

export function loadLeads(): Lead[] {
  const lines = Deno.readTextFileSync(CSV_URL).split(/\r?\n/).filter((l) => l.trim());
  const rows: Lead[] = [];
  const seen = new Map<string, number>();
  for (const line of lines.slice(1)) {
    const [name = "", niche = "", igLink = "", phone = "", city = "", gap = ""] = parseCsvLine(line);
    if (!name) continue;
    let slug = slugify(name);
    const n = (seen.get(slug) ?? 0) + 1;
    seen.set(slug, n);
    if (n > 1) slug = `${slug}-${n}`;
    rows.push({ name: name.trim(), niche: (niche ?? "").trim(), igLink: (igLink ?? "").trim(), phone: (phone ?? "").trim(), city: (city ?? "").trim(), gap: (gap ?? "").trim(), slug });
  }
  return rows;
}
