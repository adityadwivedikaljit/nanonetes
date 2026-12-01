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
 *
 * The build is a function that takes its output directory, so the artifact
 * check (scripts/artifacts.ts) can rebuild into a scratch directory and
 * compare bytes without touching the tree. Run as a task, it writes where it
 * always wrote.
 */
import { build } from "esbuild";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { appNames } from "./web-apps.ts";

export async function buildWeb(
  outDir = "public/assets/app",
  apps?: readonly string[],
  logLevel: "info" | "silent" = "info",
): Promise<void> {
  const names = apps ?? await appNames();
  await mkdir(outDir, { recursive: true });
  for (const app of names) {
    await build({
      entryPoints: [join("web", "apps", app, "main.ts")],
      bundle: true,
      format: "esm",
      target: ["es2022"],
      minify: true,
      outfile: join(outDir, `${app}.js`),
      // three resolves through the PAGE's importmap (vendored files) — the
      // bundle keeps the bare specifier; no 600 KB duplication per app.
      external: ["three", "three/addons/*"],
      logLevel,
    });
  }
}

if (import.meta.main) {
  const apps = await appNames();
  await buildWeb("public/assets/app", apps);
  console.log(`web bundles: ${apps.join(", ")} → public/assets/app/`);
}
