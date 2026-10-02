#!/usr/bin/env -S deno run --allow-net=api.cloudflare.com --allow-env=CF_ACCOUNT_ID,CF_API_TOKEN --allow-read=roster/sites.json,aside/aside-subs.json
/**
 * Attach custom hostnames to a Cloudflare Pages project.
 *
 *   CF_ACCOUNT_ID=... CF_API_TOKEN=... ./scripts/attach-domains.ts [names...]
 *   CF_ACCOUNT_ID=... CF_API_TOKEN=... ./scripts/attach-domains.ts --project-name aside-sites
 *
 * Names can be bare labels ("anjali" -> anjali.nanonetes.com) or full
 * hostnames. With no arguments, attaches every hostname of the chosen
 * project:
 *
 *   default ("nanonetes")      apex + www + every roster subdomain
 *   --project-name aside-sites every aside/aside-subs.json subdomain
 *
 * Run AFTER the zone is active on Cloudflare and the first deploy exists —
 * Pages then auto-creates the DNS records too.
 *
 * API token: dash.cloudflare.com/profile/api-tokens -> Create token ->
 * permissions "Cloudflare Pages: Edit" (account-scoped).
 *
 * TypeScript since Phase 3 (2026-10-02); output is byte-identical to the
 * .mjs original.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const argv = process.argv.slice(2);
let PROJECT = "nanonetes";
const names: string[] = [];
for (let i = 0; i < argv.length; i++) {
  const arg = argv[i]!; // loop bound guarantees the element exists
  if (arg === "--project-name") PROJECT = argv[++i]!;
  else if (arg.startsWith("--project-name=")) PROJECT = arg.split("=")[1]!;
  else names.push(arg);
}

interface PagesManifest {
  apex: string;
  therapists?: { sub: string }[];
  sites?: { sub: string }[];
}

// nanonetes reads the platform roster; every other project is an
// independent fleet with its own manifest in aside/.
const manifestFile = PROJECT === "nanonetes"
  ? join(root, "roster", "sites.json")
  : join(root, "aside", "aside-subs.json");
const manifest = JSON.parse(readFileSync(manifestFile, "utf8")) as PagesManifest;
const apex = manifest.apex;

const account = process.env.CF_ACCOUNT_ID;
const token = process.env.CF_API_TOKEN;
if (!account || !token) {
  console.error("Set CF_ACCOUNT_ID and CF_API_TOKEN env vars first.");
  console.error("Token needs the 'Cloudflare Pages: Edit' permission.");
  process.exit(1);
}

const hosts = names.length
  ? names.map((a) => (a.includes(".") ? a : `${a}.${apex}`))
  : PROJECT === "nanonetes"
  ? [apex, `www.${apex}`, ...manifest.therapists!.map((t) => `${t.sub}.${apex}`)] // assertion: absent field must keep the original TypeError path
  : manifest.sites!.map((s) => `${s.sub}.${apex}`);

interface CloudflareDomainResponse {
  success?: boolean;
  errors?: { code: number; message: string }[];
}

console.log(`project: ${PROJECT} (${hosts.length} hostnam${hosts.length === 1 ? "" : "es"})`);

for (const host of hosts) {
  try {
    const res = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${account}/pages/projects/${PROJECT}/domains`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ name: host }),
      },
    );
    const data = (await res.json()) as CloudflareDomainResponse;
    if (data.success) {
      console.log(`attached: ${host}`);
    } else {
      const why = (data.errors || []).map((e) => `${e.code} ${e.message}`).join("; ");
      console.error(`failed:   ${host} (${why})`);
    }
  } catch (err) {
    console.error(`failed:   ${host} (${(err as Error).message})`);
  }
}
console.log("\nCertificates issue within a few minutes of attachment.");
