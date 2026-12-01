// build-edge-worker.ts — bundles workers/edge/worker.ts (the typed source,
// covered by deno check) into public/_worker.js (the deploy artifact Pages
// runs). The compose chain comes along: the edge can render a saved site.
//
// The build is a function that takes its output path, so the artifact check
// (scripts/artifacts.ts) can rebuild into a scratch directory and compare bytes
// without touching the tree. Run as a task, it writes where it always wrote.
import * as esbuild from "esbuild";

export async function buildEdgeWorker(outfile = "public/_worker.js"): Promise<void> {
  await esbuild.build({
    entryPoints: ["workers/edge/worker.ts"],
    outfile,
    bundle: true,
    format: "esm",
    platform: "browser",
    target: "es2022",
    minify: false,
    legalComments: "none",
  });
}

if (import.meta.main) {
  await buildEdgeWorker();
  console.log("edge worker → public/_worker.js");
}
