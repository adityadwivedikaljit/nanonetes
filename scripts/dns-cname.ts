#!/usr/bin/env -S deno run --allow-net=api.cloudflare.com --allow-read=. --allow-env=CLOUDFLARE_SECRETS
/**
 * Create the CNAME record for a new subdomain (label.nanonetes.com ->
 * nanonetes.pages.dev, proxied) using the Global Key stored in the
 * secrets file. Idempotent: an existing record is reported and skipped.
 *
 *   deno task dns -- anjali
 *   deno task dns -- anjali.nanonetes.com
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
const KEY = secrets.CF_GLOBAL_KEY;
const EMAIL = secrets.CF_EMAIL;
if (!KEY || !EMAIL) {
  console.error(`Missing CF_GLOBAL_KEY / CF_EMAIL in ${secretsPath}`);
  Deno.exit(1);
}

const BASE = "https://api.cloudflare.com/client/v4";
async function api(method: string, path: string, body?: unknown) {
  const res = await fetch(BASE + path, {
    method,
    headers: { "X-Auth-Email": EMAIL, "X-Auth-Key": KEY, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!data.success) throw new Error(`${method} ${path}: ${JSON.stringify(data.errors)}`);
  return data.result;
}

const label = Deno.args.filter((a) => a !== "--")[0];
if (!label) {
  console.error("Usage: deno task dns -- <label | full.hostname>");
  Deno.exit(1);
}
const name = label.includes(".") ? label : `${label}.${APEX}`;

const zone = (await api("GET", `/zones?name=${APEX}`))[0];
const existing = await api("GET", `/zones/${zone.id}/dns_records?type=CNAME&name=${name}`);
if (existing.length > 0) {
  console.log(`${name} already points to ${existing[0].content} — nothing to do.`);
  Deno.exit(0);
}

await api("POST", `/zones/${zone.id}/dns_records`, {
  type: "CNAME",
  name,
  content: "nanonetes.pages.dev",
  proxied: true,
  ttl: 1,
  comment: "Nanonetes network -> Pages project",
});
console.log(`created: ${name} -> nanonetes.pages.dev (proxied)`);
