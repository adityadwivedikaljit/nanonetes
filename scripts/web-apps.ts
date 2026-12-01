/**
 * web-apps.ts — which platform frontends exist.
 *
 * Discovery, not a list: the apps are the web/apps/<name>/ directories that hold
 * a main.ts. The web build bundles each of them, and the artifact check
 * (scripts/artifacts.ts) names each of their bundles, so both read this one
 * function and a new app is built and checked the day it is added.
 */
import { existsSync } from "node:fs";
import { join } from "node:path";

export async function appNames(): Promise<string[]> {
  const apps: string[] = [];
  for await (const d of Deno.readDir("web/apps")) {
    if (d.isDirectory && existsSync(join("web", "apps", d.name, "main.ts"))) apps.push(d.name);
  }
  return apps.sort();
}
