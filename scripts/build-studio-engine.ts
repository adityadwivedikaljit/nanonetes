// build-studio-engine.ts — bundles the studio engine for the browser.
//
//   scripts/studio-engine-entry.ts → public/studio/js/engine.js
//
// GENERATED ASSET, committed like the rest of studio/js: regenerate with
// `deno task studio-engine` whenever the engine (shared/webnetes/**) changes —
// the bundle is the source of truth's shadow, never edited by hand.
import { build } from "esbuild";

await build({
  entryPoints: ["scripts/studio-engine-entry.ts"],
  outfile: "public/studio/js/engine.js",
  bundle: true,
  format: "iife",
  target: "es2020",
  minify: true,
});
console.log("studio engine → public/studio/js/engine.js");
