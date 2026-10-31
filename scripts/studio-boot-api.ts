// Generates the studio's boot APIs as static JSON build artifacts — the same
// bytes the local studio server serves live from handlers.ts. The deploy
// stamps these into the staging public/, and the edge router answers
// /api/citizens and /api/templates straight from the CDN: the catalog and the
// ready-mades are deploy-time data, not per-request compute.
// Usage: deno run --allow-read=. --allow-write=<dir> scripts/studio-boot-api.ts <dir>
import { citizenManifest, templatesHandler } from "../shared/webnetes/studio/handlers.ts";

const out = Deno.args[0] ?? "public/assets/studio";
await Deno.mkdir(out, { recursive: true });
await Deno.writeTextFile(`${out}/citizens.json`, JSON.stringify(citizenManifest()));
await Deno.writeTextFile(`${out}/templates.json`, JSON.stringify(templatesHandler()));
console.log(`studio boot api → ${out}/citizens.json, templates.json`);
