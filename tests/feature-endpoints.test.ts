// B6 feature endpoints — REAL integration tests, same norm as B5: spawn the
// control plane as a real child, mint a REAL Firebase ID token for the test
// admin via the Identity Toolkit REST API (no mocks, no bypasses), drive every
// endpoint, and prove the byte-identity law with git.
//
// Run: deno test --allow-read=. --allow-run --allow-env --allow-net tests/feature-endpoints.test.ts
// Exit 0 = all green.
import http from "node:http";
import { spawn } from "node:child_process";
import { readFileSync, existsSync, rmSync } from "node:fs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const exec = promisify(execFile);
const SLUG = "rachna-khanna-singh"; // a new Shreya site — round-trip proof happens here
const FILE = `public/therapists/${SLUG}/index.html`;
const CONFIG = "roster/features.json";
const STASH = `roster/features-stash/${SLUG}.json`;
const PORT = 8788;
let pass = 0, fail = 0;
const ok = (name: string, cond: boolean, detail?: string) => {
  if (cond) { pass++; console.log("  PASS", name); }
  else { fail++; console.log("  FAIL", name, detail || ""); }
};

// JSON.parse boundary: the response fields these endpoint assertions read.
type ApiBody = {
  features?: Record<string, { enabled?: boolean; doc?: string }>;
  flags?: Record<string, { enabled?: boolean; source?: string }>;
  removed?: string[];
};
type FeaturesConfig = { sites?: Record<string, Record<string, unknown>>; features: { testimonialsSlot: { enabled: boolean } } };

// 1. the plane must own the port — a stale plane makes this test lie
const busy = await new Promise<boolean>((resolve) => {
  const probe = http.get({ host: "127.0.0.1", port: PORT, path: "/api/features", timeout: 800 }, (r) => { r.resume(); resolve(true); });
  probe.on("error", () => resolve(false));
  probe.on("timeout", () => { probe.destroy(); resolve(false); });
});
if (busy) { console.error(`FATAL: something already listens on 127.0.0.1:${PORT} — kill it first.`); process.exit(1); }

// 2. real admin token via Identity Toolkit (web API key is public by design)
const apiKey = (readFileSync("public/assets/brand/firebase-config.js", "utf8").match(/apiKey:\s*"([^"]+)"/) || [])[1];
if (!apiKey) { console.error("FATAL: no apiKey in firebase-config.js"); process.exit(1); }
const mintToken = async (): Promise<string> => {
  const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: "admin@test.com", password: "root1234", returnSecureToken: true }),
  });
  const data = (await res.json()) as { idToken?: string; error?: { message?: string } }; // Identity Toolkit JSON boundary
  if (!data.idToken) throw new Error("token mint failed: " + JSON.stringify(data.error || data).slice(0, 200));
  return data.idToken;
};
let token!: string; // minted below; failure path process.exit(1)s
try { token = await mintToken(); } catch (e) { console.error("FATAL:", (e as Error).message); process.exit(1); } // mint failures are Errors

const call = (path: string, { method = "GET", body, auth }: { method?: string; body?: unknown; auth?: string } = {}): Promise<{ status: number; body: ApiBody }> => new Promise((resolve, reject) => {
  const req = http.request({
    hostname: "127.0.0.1", port: PORT, path, method,
    headers: {
      "content-type": "application/json",
      ...(auth ? { authorization: `Bearer ${auth}` } : {}),
    },
  }, (res) => {
    let data = "";
    res.on("data", (c) => { data += c; });
    res.on("end", () => { try { resolve({ status: res.statusCode as number, body: JSON.parse(data || "{}") as ApiBody }); } catch (e) { reject(e); } }); // statusCode is set once the response arrived; JSON.parse boundary
  });
  req.on("error", reject);
  if (body) req.write(JSON.stringify(body));
  req.end();
});

// 3. spawn the plane — keep the REAL child handle (kill() must be a function)
const child = spawn("deno", ["run", "--node-modules-dir=manual", "--allow-read=/home/kaljit/dev/workspace", "--allow-write=/home/kaljit/dev/workspace", "--allow-run", "--allow-env", "--allow-net", "scripts/control-plane.ts"], { stdio: ["ignore", "pipe", "pipe"] });
let bootLog = "";
child.stdout!.on("data", (d) => { bootLog += d; }); // stdio pins both pipes — the streams exist
child.stderr!.on("data", (d) => { bootLog += d; });
let up = false;
for (let i = 0; i < 40 && !up; i++) {
  await new Promise((r) => setTimeout(r, 250));
  up = await new Promise<boolean>((resolve) => {
    const probe = http.get({ host: "127.0.0.1", port: PORT, path: "/api/features", timeout: 500 }, (r) => { r.resume(); resolve(true); });
    probe.on("error", () => resolve(false));
    probe.on("timeout", () => { probe.destroy(); resolve(false); });
  });
}
if (!up) { console.error("FATAL: plane did not start:", bootLog.slice(-400)); child.kill(); process.exit(1); }

const git = async (...args: string[]) => (await exec("git", args, { cwd: process.cwd(), maxBuffer: 8_000_000 })).stdout;
const preState = readFileSync(FILE, "utf8");
const preConfig = readFileSync(CONFIG, "utf8");

try {
  console.log("[1] security: the gate holds before anything else");
  ok("unauthenticated GET /api/features → 401", (await call("/api/features")).status === 401);
  ok("forged token → 401/403", [401, 403].includes((await call("/api/features", { auth: "FORGED" })).status));
  ok("unauthenticated mutation → 401", (await call(`/api/features/${SLUG}`, { method: "POST", body: { feature: "faq", value: false } })).status === 401);

  console.log("[2] inventory");
  const inv = await call("/api/features", { auth: token });
  ok("GET /api/features returns the registry with docs", inv.status === 200 && inv.body.features?.booking?.enabled === true && typeof inv.body.features!.booking!.doc === "string"); // booking's presence is the left half of this && chain
  ok("global defaults present (testimonialsSlot OFF by design)", inv.body.features?.testimonialsSlot?.enabled === false);
  const siteInv = await call(`/api/features/${SLUG}`, { auth: token });
  ok(`GET /api/features/${SLUG} returns flags with sources`, siteInv.status === 200 && siteInv.body.flags?.booking?.source === "global" && siteInv.body.flags!.booking!.enabled === true); // booking's presence is the left half of this && chain
  ok("GET unknown slug → 400", (await call("/api/features/not-a-slug", { auth: token })).status === 400);

  console.log("[3] booking OFF on " + SLUG + " — page mutates, commit lands");
  // rachna is a prose site: booking = begin-actions container + wa.me/tel/mailto
  // anchors (no faq section exists — an inert flag correctly stamps nothing,
  // which is asserted in the e2e; here we exercise a flag with real targets).
  const off = await call(`/api/features/${SLUG}`, { method: "POST", auth: token, body: { feature: "booking", value: false } });
  ok("flip OFF 200", off.status === 200, JSON.stringify(off.body));
  const afterOff = readFileSync(FILE, "utf8");
  ok("booking CTA container removed from the page", !afterOff.includes('<div class="begin-actions">'));
  ok("no wa.me anchors remain", !afterOff.includes('href="https://wa.me'));
  ok("NN-FEATURES block stamped", afterOff.includes("NN-FEATURES v1"));
  const lastSubject = (await git("log", "--format=%s", "-1")).trim();
  ok("commit message is cp(feature) format", lastSubject === `cp(feature): ${SLUG} — booking OFF`, lastSubject);
  const cfgAfterOff = JSON.parse(readFileSync(CONFIG, "utf8")) as { sites?: Record<string, Record<string, unknown>> }; // roster/features.json JSON boundary
  ok("config carries the per-site override", cfgAfterOff.sites?.[SLUG]?.booking === false);
  ok("stash file written", existsSync(STASH));
  const flagsOff = await call(`/api/features/${SLUG}`, { auth: token });
  ok("GET flags report booking off (site source) + removed list", flagsOff.body.flags!.booking!.enabled === false && flagsOff.body.flags!.booking!.source === "site" && flagsOff.body.removed!.includes("booking")); // booking flag exists — the flip above created it

  console.log("[4] negative payloads — honest 400s, no commits");
  ok("unknown feature → 400", (await call(`/api/features/${SLUG}`, { method: "POST", auth: token, body: { feature: "banana", value: true } })).status === 400);
  ok("non-boolean value → 400", (await call(`/api/features/${SLUG}`, { method: "POST", auth: token, body: { feature: "faq", value: "yes" } })).status === 400);

  console.log("[5] booking ON — byte-identity proven against the pre-test blob");
  const on = await call(`/api/features/${SLUG}`, { method: "POST", auth: token, body: { feature: "booking", value: true } });
  ok("flip ON 200", on.status === 200, JSON.stringify(on.body));
  const preTestCommit = (await git("log", "--format=%H", "--skip=2", "-1", "--", FILE)).trim();
  const preBlob = preTestCommit ? await git("show", `${preTestCommit}:${FILE}`) : null;
  const afterOn = readFileSync(FILE, "utf8");
  ok("NN-FEATURES block gone", !afterOn.includes("NN-FEATURES"));
  ok("stash file removed", !existsSync(STASH));
  if (preBlob) ok("page is BYTE-identical to the pre-test blob (strict)", preBlob === afterOn);
  else ok("page is BYTE-identical to pre-test state (in-memory)", preState === afterOn);
  const cfgAfterOn = JSON.parse(readFileSync(CONFIG, "utf8")) as { sites?: Record<string, Record<string, unknown>> }; // roster/features.json JSON boundary
  ok("config back to no overrides", JSON.stringify(cfgAfterOn.sites || {}) === "{}");
  ok("file equals pre-test state", readFileSync(FILE, "utf8") === preState);

  console.log("[6] global default flip (inert feature — config-only) + revert");
  const gOn = await call("/api/features", { method: "POST", auth: token, body: { feature: "testimonialsSlot", value: true } });
  ok("global flip 200", gOn.status === 200, JSON.stringify(gOn.body));
  ok("config global default flipped", (JSON.parse(readFileSync(CONFIG, "utf8")) as FeaturesConfig).features.testimonialsSlot.enabled === true); // roster/features.json JSON boundary
  const gBack = await call("/api/features", { method: "POST", auth: token, body: { feature: "testimonialsSlot", value: false } });
  ok("global flip back 200", gBack.status === 200);
  ok("config global default restored", (JSON.parse(readFileSync(CONFIG, "utf8")) as FeaturesConfig).features.testimonialsSlot.enabled === false);
  ok("global commit message format", (await git("log", "--format=%s", "-2")).includes("cp(feature): global — testimonialsSlot ON"));
} catch (e) {
  fail++;
  console.error("  UNEXPECTED:", (e as Error).message); // request/git failures surface as Errors
} finally {
  // the fleet must never be left in a modified state, even on failure
  try {
    const cfg = JSON.parse(readFileSync(CONFIG, "utf8")) as FeaturesConfig; // roster/features.json JSON boundary — this block MUTATES it back to defaults
    if (JSON.stringify(cfg.sites || {}) !== "{}" || cfg.features.testimonialsSlot.enabled !== false) {
      cfg.sites = {};
      cfg.features.testimonialsSlot.enabled = false;
      const { writeFileSync } = await import("node:fs");
      writeFileSync(CONFIG, JSON.stringify(cfg, null, 2) + "\n");
      const { execSync } = await import("node:child_process");
      execSync("deno run --allow-read=. --allow-write=public/therapists,roster/features-stash scripts/inject-features.ts", { cwd: process.cwd(), stdio: "pipe" });
      execSync("git add roster/features.json roster/features-stash public/therapists && git commit -q -m 'cp(feature): test cleanup — flags to defaults' || true", { cwd: process.cwd(), shell: "/bin/bash", stdio: "pipe" });
    }
  } catch {}
  child.kill();
}

console.log(`\n== RESULT: ${pass} passed, ${fail} failed${fail ? " — RED ==" : " — ALL GREEN =="}`);
process.exit(fail ? 1 : 0);
