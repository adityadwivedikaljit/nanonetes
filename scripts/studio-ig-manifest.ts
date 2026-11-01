// studio-ig-manifest.ts — bakes the Instagram picker's data: the captured
// profiles (aside/*/instagram/*/profile.json) with their real reel files.
// OUTPUT IS A COMMITTED ARTIFACT (public/studio/ig-profiles.json):
// regenerate with `deno task ig-manifest` whenever the harvest grows — the
// deploy re-stamps it into staging like citizens.json. The picker reads it
// client-side, so the edge serves it straight from the CDN.
import { walkIgProfiles } from "../shared/webnetes/studio/ig-manifest.ts";

const out = await walkIgProfiles("aside");
await Deno.mkdir("public/studio", { recursive: true });
await Deno.writeTextFile("public/studio/ig-profiles.json", JSON.stringify(out));
console.log(`ig manifest → public/studio/ig-profiles.json (${out.length} profiles)`);
