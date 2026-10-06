// scripts/gen-mindlink-knowledge.ts — E5: the knowledge sidecar of record.
//
// Emits public/assets/brain/data/knowledge.json — the authored MindLink layer
// (descriptions + citations per part id) in the exact shape the atlas UI
// consumes. Generated (§11.7): never hand-edit the output.
//
// Run: deno run --allow-read --allow-write scripts/gen-mindlink-knowledge.ts
const regions = await import("../packages/mindlink/regions/registry.ts");
const { REGION_INSTANCE_IDS, ROW_ALIASES } = await import("../packages/mindlink/regions/generated.ts");

const out: Record<string, unknown> = {};
for (const id of REGION_INSTANCE_IDS) {
  const canonical = (ROW_ALIASES as Record<string, string>)[id] ?? id;
  const rec = regions.recordFor(canonical);
  if (!rec?.descriptions) continue;
  out[id] = {
    name: rec.instance.name,
    anatomical: rec.descriptions.anatomical ?? null,
    functional: rec.descriptions.functional ?? null,
  };
}
const payload = JSON.stringify({ generated: "gen-mindlink-knowledge.ts (E5)", parts: out }, null, 1);
await Deno.writeTextFile("public/assets/brain/data/knowledge.json", payload);
console.log(`knowledge.json: ${Object.keys(out).length} parts (of ${REGION_INSTANCE_IDS.length} rows)`);
