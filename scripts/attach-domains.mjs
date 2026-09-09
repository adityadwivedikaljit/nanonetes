#!/usr/bin/env node
/**
 * Attach custom hostnames to the Cloudflare Pages project "nanonetes".
 *
 *   CF_ACCOUNT_ID=... CF_API_TOKEN=... node scripts/attach-domains.mjs [names...]
 *
 * Names can be bare labels ("anjali" -> anjali.nanonetes.com) or full
 * hostnames. With no arguments, attaches the apex, www, and every
 * roster subdomain. Run AFTER the zone is active on Cloudflare and the
 * first deploy exists — Pages then auto-creates the DNS records too.
 *
 * API token: dash.cloudflare.com/profile/api-tokens -> Create token ->
 * permissions "Cloudflare Pages: Edit" (account-scoped).
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const roster = JSON.parse(readFileSync(join(root, "roster", "sites.json"), "utf8"));
const PROJECT = "nanonetes";

const account = process.env.CF_ACCOUNT_ID;
const token = process.env.CF_API_TOKEN;
if (!account || !token) {
  console.error("Set CF_ACCOUNT_ID and CF_API_TOKEN env vars first.");
  console.error("Token needs the 'Cloudflare Pages: Edit' permission.");
  process.exit(1);
}

const args = process.argv.slice(2);
const hosts = args.length
  ? args.map((a) => (a.includes(".") ? a : `${a}.${roster.apex}`))
  : [
      roster.apex,
      `www.${roster.apex}`,
      ...roster.therapists.map((t) => `${t.sub}.${roster.apex}`),
    ];

for (const host of hosts) {
  try {
    const res = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${account}/pages/projects/${PROJECT}/domains`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ name: host }),
      }
    );
    const data = await res.json();
    if (data.success) {
      console.log(`attached: ${host}`);
    } else {
      const why = (data.errors || []).map((e) => `${e.code} ${e.message}`).join("; ");
      console.error(`failed:   ${host} (${why})`);
    }
  } catch (err) {
    console.error(`failed:   ${host} (${err.message})`);
  }
}
console.log("\nCertificates issue within a few minutes of attachment.");
