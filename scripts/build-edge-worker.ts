// build-edge-worker.ts — bundles workers/edge/worker.ts (the typed source,
// covered by deno check) into public/_worker.js (the deploy artifact Pages
// runs). The compose chain comes along: the edge can render a saved site.
import * as esbuild from "esbuild";

await esbuild.build({
  entryPoints: ["workers/edge/worker.ts"],
  outfile: "public/_worker.js",
  bundle: true,
  format: "esm",
  platform: "browser",
  target: "es2022",
  minify: false,
  legalComments: "none",
});
console.log("edge worker → public/_worker.js");
