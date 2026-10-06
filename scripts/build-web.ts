/**
 * build-web.ts — Phase 4a: bundles the platform frontends.
 *
 *   web/apps/<name>/main.ts  →  public/assets/app/<name>.js
 *
 * The output dir is GITIGNORED: sources are the truth, deploy.sh builds
 * fresh after the gates, and the @@V@@ stamp in each page's bundle URL
 * busts phone caches at deploy time (same stamp law as every other asset).
 * Shared runtimes (auth.js, nn-results.js, firebase-config.js) stay loaded
 * by the pages as globals; apps consume them through the typed ambient
 * declarations in web/shared/globals.d.ts until their own migration waves.
 */
import { build } from "npm:esbuild@0.25.0";
import { mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, dirname } from "node:path";

// Discovery, not a list: apps are web/apps/<name>/main.ts dirs. Parallel port
// waves can add apps without touching this file.
const APPS: string[] = [];
for await (const d of Deno.readDir("web/apps")) {
  if (d.isDirectory && existsSync(join("web", "apps", d.name, "main.ts"))) APPS.push(d.name);
}
APPS.sort();

await mkdir("public/assets/app", { recursive: true });
for (const app of APPS) {
  await build({
    entryPoints: [join("web", "apps", app, "main.ts")],
    bundle: true,
    format: "esm",
    target: ["es2022"],
    minify: true,
    outfile: join("public", "assets", "app", `${app}.js`),
    // three resolves through the PAGE's importmap (vendored files) — the
    // bundle keeps the bare specifier; no 600 KB duplication per app.
    external: ["three", "three/addons/*"],
    logLevel: "info",
  });
}
console.log(`web bundles: ${APPS.join(", ")} → public/assets/app/`);
