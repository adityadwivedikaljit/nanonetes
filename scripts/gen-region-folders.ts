// scripts/gen-region-folders.ts — THE PER-REGION CLASS FOLDERS (CEO order
// 2026-10-08): each brain-part class of the anchored lattice lives in its
// OWN folder, and that folder owns the region's downloaded Neurosynth/NiMare
// evidence (nimare/ + neurosynth/ + neuroquery/ subfolders, filled by
// scripts/fetch_region_evidence.py, processed ALPHABETICALLY by region name).
//
// Run: deno run --allow-read --allow-write scripts/gen-region-folders.ts
import * as Gen from "../packages/mindlink/regions/generated.ts";
import { REGION_INSTANCES } from "../packages/mindlink/regions/generated.ts";

const pascal = (name: string) =>
  name.replace(/[^a-zA-Z0-9]+(.)?/g, (_, c: string | undefined) => (c ? c.toUpperCase() : "")).replace(/^./, (c) => c.toUpperCase());

// map each unique region id → its generated class export name
const idToExport = new Map<string, string>();
for (const [exportName, val] of Object.entries(Gen)) {
  if (typeof val !== "function") continue;
  try {
    const inst = new (val as new () => { readonly id: string })();
    if (inst && typeof inst.id === "string" && REGION_INSTANCES.some((i) => i.id === inst.id)) {
      if (!idToExport.has(inst.id)) idToExport.set(inst.id, exportName);
    }
  } catch { /* not a region class */ }
}

const sideSuffix: Record<string, string> = { L: "Left", R: "Right", M: "Mid" };
const seen = new Set<string>();
const manifest: {
  id: string; name: string; side: string; abbr: string; lobe: string;
  mni: [number, number, number]; folder: string; className: string;
}[] = [];

for (const inst of REGION_INSTANCES) {
  if (seen.has(inst.id)) continue; // the 10 aliased rows share a canonical region
  seen.add(inst.id);
  const side = inst.side ?? "M";
  const className = pascal(inst.name ?? inst.id) + (sideSuffix[side] ?? "");
  const folder = className;
  manifest.push({
    id: inst.id,
    name: inst.name,
    side: inst.side ?? "M",
    abbr: inst.abbr ?? "",
    lobe: inst.lobe?.label ?? "",
    mni: [inst.mni?.x ?? 0, inst.mni?.y ?? 0, inst.mni?.z ?? 0],
    folder,
    className: idToExport.get(inst.id) ?? className,
  });
}
manifest.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()) || a.side.localeCompare(b.side));

let ok = 0;
for (const r of manifest) {
  const dir = `packages/mindlink/regions/${r.folder}`;
  await Deno.mkdir(`${dir}/nimare`, { recursive: true });
  await Deno.mkdir(`${dir}/neurosynth`, { recursive: true });
  await Deno.mkdir(`${dir}/neuroquery`, { recursive: true });
  const cls = `// packages/mindlink/regions/${r.folder}/${r.className}.ts — THE ${r.name.toUpperCase()} (${r.side}) CLASS OF RECORD.
// One brain part, one folder: the class lives here; the region's downloaded
// Neurosynth / NiMare / NeuroQuery evidence lives beside it (nimare/,
// neurosynth/, neuroquery/ — filled alphabetically by
// scripts/fetch_region_evidence.py from the corpora of record).
//
// Region of record: ${r.name} (id ${r.id}, ${r.lobe}, Mai pp. per the atlas of record)
export { ${r.className} } from "../generated.ts"; // class re-export carries value + type

/** The evidence manifest this folder's downloader fills (typed seam — the
    implementation lands with the campaign; the DATA lands first). */
export interface RegionEvidenceManifest {
  readonly regionId: "${r.id}";
  readonly corpus: { readonly neurosynth: string; readonly neuroquery: string };
  readonly nimareDataset: "./nimare/";
  readonly studies: number;
  readonly peaksInRegion: number;
  readonly decodedTerms: number;
  readonly candidateModulators: number;
}
`;
  await Deno.writeTextFile(`${dir}/${r.className}.ts`, cls);
  ok++;
}
await Deno.writeTextFile("corpus/regions_manifest.json", JSON.stringify({
  generated: "gen-region-folders.ts (CEO order 2026-10-08 — alphabetical campaign)",
  processed: "alphabetically by region display name",
  regions: manifest,
}, null, 1) + "\n");
const firstR = manifest[0];
const lastR = manifest[manifest.length - 1];
console.log(`region folders: ${ok} of ${manifest.length} written | first: ${firstR?.name} (${firstR?.folder}) | last: ${lastR?.name}`);
console.log(`classes resolved from generated spine: ${manifest.filter((r) => idToExport.has(r.id)).length}/${manifest.length}`);
