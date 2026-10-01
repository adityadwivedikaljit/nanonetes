#!/usr/bin/env -S deno run --allow-net=api.cloudflare.com --allow-read=. --allow-env=CLOUDFLARE_SECRETS
/**
 * Create the CNAME record for a new subdomain (label.nanonetes.com ->
 * <project>.pages.dev, proxied) using the Global Key stored in the
 * secrets file. Idempotent: an existing record is reported and skipped.
 *
 *   deno task dns -- anjali                      # platform project (nanonetes.pages.dev)
 *   deno task dns -- anjali.nanonetes.com
 *   deno task dns -- --project aside-sites bombay-bake-house
 *
 * Secrets file location (default ~/dev/workspace/.cloudflare-secrets.env):
 *   CF_GLOBAL_KEY=...  CF_EMAIL=...
 * This file must never be committed anywhere.
 */
import { readFileSync } from "node:fs";
import { APEX } from "../roster/site-map.js";

const secretsPath = Deno.env.get("CLOUDFLARE_SECRETS") ??
  "/home/kaljit/dev/workspace/.cloudflare-secrets.env";
const secrets = Object.fromEntries(
  readFileSync(secretsPath, "utf8").split("\n").filter((l) => l.includes("=")).map((l) => {
    const i = l.indexOf("=");
    return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
  }),
) as Record<string, string>;
const KEY = secrets.CF_GLOBAL_KEY ?? "";
const EMAIL = secrets.CF_EMAIL ?? "";
if (!KEY || !EMAIL) {
  console.error(`Missing CF_GLOBAL_KEY / CF_EMAIL in ${secretsPath}`);
  Deno.exit(1);
}

const BASE = "https://api.cloudflare.com/client/v4";
async function api(method: string, path: string, body?: unknown) {
  const res = await fetch(BASE + path, {
    method,
    headers: { "X-Auth-Email": EMAIL, "X-Auth-Key": KEY, "Content-Type": "application/json" },
    // exactOptionalPropertyTypes law: "absent" is expressed by omitting the
    // key, never by passing explicit undefined.
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const data = await res.json();
  if (!data.success) throw new Error(`${method} ${path}: ${JSON.stringify(data.errors)}`);
  return data.result;
}

// --project <name> targets an independent fleet: apex + pages.dev target
// come from aside/aside-subs.json instead of the platform roster.
const rawArgs = Deno.args.filter((a) => a !== "--");
let PROJECT = "nanonetes";
const rest: string[] = [];
for (let i = 0; i < rawArgs.length; i++) {
  const arg = rawArgs[i] ?? "";
  if (arg === "--project") {
    i += 1;
    const value = rawArgs[i];
    if (!value) {
      console.error("--project requires a value");
      Deno.exit(1);
    }
    PROJECT = value;
  } else if (arg.startsWith("--project=")) {
    const value = arg.split("=")[1];
    if (!value) {
      console.error("--project= requires a value");
      Deno.exit(1);
    }
    PROJECT = value;
  } else if (arg === "--replace") continue; // handled below
  else rest.push(arg);
}
const replace = rawArgs.includes("--replace");

let apex = APEX;
let target = "nanonetes.pages.dev";
if (PROJECT !== "nanonetes") {
  const manifest = JSON.parse(readFileSync("./aside/aside-subs.json", "utf8"));
  apex = manifest.apex;
  target = `${PROJECT}.pages.dev`;
}

let labels = rest;
if (labels.length === 0 && PROJECT !== "nanonetes") {
  // fleet mode: an independent project with no explicit labels touches all
  // of its subdomains (this is how the aside fleet's DNS is managed)
  const manifest = JSON.parse(readFileSync("./aside/aside-subs.json", "utf8"));
  labels = manifest.sites.map((s: { sub: string }) => s.sub);
}
if (labels.length === 0) {
  console.error("Usage: deno task dns -- [--project <name>] [--replace] <label | full.hostname> …");
  Deno.exit(1);
}

const zone = (await api("GET", `/zones?name=${apex}`))[0];

for (const label of labels) {
  const name = label.includes(".") ? label : `${label}.${apex}`;
  const existing = await api(
    "GET",
    `/zones/${zone.id}/dns_records?type=CNAME&name=${name}`,
  );
  if (existing.length > 0) {
    if (existing[0].content === target) {
      console.log(`${name} already points to ${existing[0].content} — nothing to do.`);
      continue;
    }
    if (!replace) {
      console.log(
        `${name} exists but points to ${existing[0].content} (expected ${target}).` +
          ` Re-run with --replace to repoint it.`,
      );
      continue;
    }
    await api("PATCH", `/zones/${zone.id}/dns_records/${existing[0].id}`, {
      content: target,
      comment: `${PROJECT} fleet -> Pages project`,
    });
    console.log(`replaced: ${name} ${existing[0].content} -> ${target} (proxied)`);
    continue;
  }

  await api("POST", `/zones/${zone.id}/dns_records`, {
    type: "CNAME",
    name,
    content: target,
    proxied: true,
    ttl: 1,
    comment: `${PROJECT} fleet -> Pages project`,
  });
  console.log(`created: ${name} -> ${target} (proxied)`);
}
