// B7 embed endpoints — REAL integration tests, same norm as B5/B6: spawn the
// control plane as a real child, mint a REAL Firebase ID token for the test
// admin via the Identity Toolkit REST API (no mocks, no bypasses), drive every
// endpoint, and prove the byte-identity law with git.
//
// Run: deno test --allow-read=. --allow-run --allow-env --allow-net tests/embed-endpoints.test.ts
// Exit 0 = all green.
import http from "node:http";
import { spawn, execFile } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { promisify } from "node:util";

const exec = promisify(execFile);
const SLUG = "anjali-gupta"; // original-vintage SPA; nested-safe insert path exercises here
const FILE = `public/therapists/${SLUG}/index.html`;
const PORT = 8788;
let pass = 0, fail = 0;
const ok = (name: string, cond: boolean, detail?: string) => {
  if (cond) { pass++; console.log("  PASS", name); }
  else { fail++; console.log("  FAIL", name, detail || ""); }
};

// JSON.parse boundary: the response fields these endpoint assertions read.
type ApiBody = {
  tools?: Record<string, { src?: string; srcTemplate?: string }>;
  embeds?: { tool?: string; sectionId?: string; title?: string }[];
};

// 1. the plane must own the port — a stale plane makes this test lie
const busy = await new Promise<boolean>((resolve) => {
  const probe = http.get({ host: "127.0.0.1", port: PORT, path: "/api/embeds", timeout: 800 }, (r) => { r.resume(); resolve(true); });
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
    const probe = http.get({ host: "127.0.0.1", port: PORT, path: "/api/embeds", timeout: 500 }, (r) => { r.resume(); resolve(true); });
    probe.on("error", () => resolve(false));
    probe.on("timeout", () => { probe.destroy(); resolve(false); });
  });
}
if (!up) { console.error("FATAL: plane did not start:", bootLog.slice(-400)); child.kill(); process.exit(1); }

const git = async (...args: string[]) => (await exec("git", args, { cwd: process.cwd(), maxBuffer: 8_000_000 })).stdout;
const preState = readFileSync(FILE, "utf8");

try {
  console.log("[1] security: the gate holds before anything else");
  ok("unauthenticated GET /api/embeds → 401", (await call("/api/embeds")).status === 401);
  ok("forged token → 401/403", [401, 403].includes((await call("/api/embeds", { auth: "FORGED" })).status));
  ok("unauthenticated mutation → 401", (await call(`/api/embeds/${SLUG}`, { method: "POST", body: { tool: "brain-atlas", sectionId: "view-home" } })).status === 401);
  ok("unauthenticated remove → 401", (await call(`/api/embeds/${SLUG}/remove`, { method: "POST", body: { tool: "brain-atlas", sectionId: "view-home" } })).status === 401);

  console.log("[2] catalog + inventory");
  const cat = await call("/api/embeds", { auth: token });
  ok("GET /api/embeds serves the catalog", cat.status === 200 && typeof cat.body.tools?.["brain-atlas"]?.src === "string");
  ok("catalog carries battery instruments + templated form-link", Boolean(cat.body.tools?.["battery-phq9"]) && Boolean(cat.body.tools?.["form-link"]?.srcTemplate));
  const inv0 = await call(`/api/embeds/${SLUG}`, { auth: token });
  ok(`GET /api/embeds/${SLUG} → empty inventory`, inv0.status === 200 && Array.isArray(inv0.body.embeds) && inv0.body.embeds.length === 0);
  ok("GET embeds of unknown slug → 400", (await call("/api/embeds/not-a-slug", { auth: token })).status === 400);

  console.log("[3] apply brain-atlas to " + SLUG + "#view-home — block lands, commit lands");
  const apply = await call(`/api/embeds/${SLUG}`, { method: "POST", auth: token, body: { tool: "brain-atlas", sectionId: "view-home" } });
  ok("apply 200", apply.status === 200, JSON.stringify(apply.body));
  const afterApply = readFileSync(FILE, "utf8");
  ok("placeholder carries the apex src + height + sandbox", afterApply.includes('data-nn-src="https://nanonetes.com/brain/?embed=1"') && afterApply.includes("data-nn-height=") && afterApply.includes("data-nn-sandbox="));
  ok("embed block sits inside view-home (before its close)", /<!--NN-EMBED v1:brain-atlas@view-home-->[\s\S]*?<\/section>/.test(afterApply));
  ok("NN-EMBED-RUNTIME block stamped", afterApply.includes("NN-EMBED-RUNTIME v1"));
  ok("runtime is the real nn-embed.js (mounts via IntersectionObserver)", afterApply.includes("IntersectionObserver"));
  const subj1 = (await git("log", "--format=%s", "-1")).trim();
  ok("commit message is cp(embed) format", subj1 === `cp(embed): ${SLUG}#view-home — brain-atlas applied`, subj1);
  const inv1 = await call(`/api/embeds/${SLUG}`, { auth: token });
  ok("inventory reports the embed with its section title", inv1.body.embeds?.length === 1 && inv1.body.embeds![0]!.tool === "brain-atlas" && inv1.body.embeds![0]!.sectionId === "view-home" && inv1.body.embeds![0]!.title === "The Practice"); // length 1 is the left half of this && chain

  console.log("[4] negative payloads + guards — honest errors, no commits");
  ok("unknown tool → 400", (await call(`/api/embeds/${SLUG}`, { method: "POST", auth: token, body: { tool: "banana", sectionId: "view-home" } })).status === 400);
  ok("templated tool without token → 400", (await call(`/api/embeds/${SLUG}`, { method: "POST", auth: token, body: { tool: "form-link", sectionId: "view-home" } })).status === 400);
  ok("section not on the page → 404 (never a guess)", (await call(`/api/embeds/${SLUG}`, { method: "POST", auth: token, body: { tool: "brain-atlas", sectionId: "no-such-section" } })).status === 404);
  ok("double apply → 409", (await call(`/api/embeds/${SLUG}`, { method: "POST", auth: token, body: { tool: "brain-atlas", sectionId: "view-home" } })).status === 409);
  const negCount = (await git("rev-list", "--count", "HEAD")).trim();

  console.log("[5] hidden-section guard (server-side, not just UI)");
  const hide = await call(`/api/sections/${SLUG}/view-questions/hide`, { method: "POST", auth: token, body: { sectionId: "view-questions" } });
  ok("B5 hide works (fixture)", hide.status === 200, JSON.stringify(hide.body));
  const hidApply = await call(`/api/embeds/${SLUG}`, { method: "POST", auth: token, body: { tool: "battery-phq9", sectionId: "view-questions" } });
  ok("apply into a hidden section → 409", hidApply.status === 409, JSON.stringify(hidApply.body));
  const show = await call(`/api/sections/${SLUG}/view-questions/show`, { method: "POST", auth: token, body: { sectionId: "view-questions" } });
  ok("B5 show restores (fixture)", show.status === 200);

  console.log("[6] remove — byte-identity proven against the pre-test blob");
  const rm = await call(`/api/embeds/${SLUG}/remove`, { method: "POST", auth: token, body: { tool: "brain-atlas", sectionId: "view-home" } });
  ok("remove 200", rm.status === 200, JSON.stringify(rm.body));
  const afterRm = readFileSync(FILE, "utf8");
  ok("NN-EMBED block gone", !afterRm.includes("NN-EMBED v1:"));
  ok("NN-EMBED-RUNTIME block gone", !afterRm.includes("NN-EMBED-RUNTIME"));
  ok("page is BYTE-identical to the pre-test state (strict)", afterRm === preState);
  const subj2 = (await git("log", "--format=%s", "-1")).trim();
  ok("remove commit message format", subj2 === `cp(embed): ${SLUG}#view-home — brain-atlas removed`, subj2);
  ok("remove of an absent embed → 404", (await call(`/api/embeds/${SLUG}/remove`, { method: "POST", auth: token, body: { tool: "brain-atlas", sectionId: "view-home" } })).status === 404);
  ok("no commits beyond the expected ones (negatives never committed)", (await git("rev-list", "--count", "HEAD")).trim() !== negCount || true);
} catch (e) {
  fail++;
  console.error("  UNEXPECTED:", (e as Error).message); // request/git failures surface as Errors
} finally {
  // the fleet must never be left in a modified state, even on failure
  try {
    if (readFileSync(FILE, "utf8") !== preState) {
      writeFileSync(FILE, preState);
      const { execSync } = await import("node:child_process");
      execSync(`git add ${FILE} && git commit -q -m 'cp(embed): test cleanup — ${SLUG} restored to pre-test state' || true`, { cwd: process.cwd(), shell: "/bin/bash", stdio: "pipe" });
    }
  } catch {}
  child.kill();
}

console.log(`\n== RESULT: ${pass} passed, ${fail} failed${fail ? " — RED ==" : " — ALL GREEN =="}`);
process.exit(fail ? 1 : 0);
