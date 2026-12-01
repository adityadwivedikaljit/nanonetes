// build-studio-engine.ts — bundles the studio engine for the browser.
//
//   scripts/studio-engine-entry.ts → public/studio/js/engine.js
//
// GENERATED ASSET, committed like the rest of studio/js: regenerate with
// `deno task studio-engine` whenever the engine (shared/webnetes/**) changes —
// the bundle is the source of truth's shadow, never edited by hand. Since
// 2026-12-02 `deno task artifacts` proves that shadow against its source.
//
// The build is a function that takes its output path, so the artifact check
// (scripts/artifacts.ts) can rebuild into a scratch directory and compare bytes
// without touching the tree. Run as a task, it writes where it always wrote.
import { build } from "esbuild";

export async function buildStudioEngine(outfile = "public/studio/js/engine.js"): Promise<void> {
  await build({
    entryPoints: ["scripts/studio-engine-entry.ts"],
    outfile,
    bundle: true,
    format: "iife",
    target: "es2020",
    minify: true,
  });
}

if (import.meta.main) {
  await buildStudioEngine();
  console.log("studio engine → public/studio/js/engine.js");
}
