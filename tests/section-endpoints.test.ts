// B5 section endpoints — REAL integration tests (the gate Qaynat's stub faked).
// Spawns the control plane as a real child process, mints a REAL Firebase ID
// token for the test admin via the Identity Toolkit REST API (same live-auth
// norm as auth.e2e — no mocks, no bypasses), then drives every endpoint
// and proves the byte-identity law with git.
//
// Run: deno test --allow-read=. --allow-run --allow-env --allow-net tests/section-endpoints.test.ts
// Exit 0 = all green.
import http from "node:http";
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const exec = promisify(execFile);
const SLUG = "anjali-gupta"; // the anjali precedent site — round-trip proof happens here
const FILE = `public/therapists/${SLUG}/index.html`;
const PORT = 8788;
let pass = 0, fail = 0;
const ok = (name: string, cond: boolean, detail?: string) => {
  if (cond) { pass++; console.log("  PASS", name); }
  else { fail++; console.log("  FAIL", name, detail || ""); }
};

// JSON.parse boundary: the response fields these endpoint assertions read.
type ApiBody = {
  sections?: { id?: string; hidden?: boolean }[];
  restored?: boolean;
};

// 1. the plane must own the port — a stale plane makes this test lie
const busy = await new Promise<boolean>((resolve) => {
  const probe = http.get({ host: "127.0.0.1", port: PORT, path: "/api/sites", timeout: 800 }, (r) => { r.resume(); resolve(true); });
  probe.on("error", () => resolve(false));
  probe.on("timeout", () => { probe.destroy(); resolve(false); });
});
if (busy) { console.error(`FATAL: something already listens on 127.0.0.1:${PORT} — kill it first (see /tmp/cp.pid).`); process.exit(1); }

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
    const probe = http.get({ host: "127.0.0.1", port: PORT, path: "/api/sites", timeout: 500 }, (r) => { r.resume(); resolve(true); });
    probe.on("error", () => resolve(false));
    probe.on("timeout", () => { probe.destroy(); resolve(false); });
  });
}
if (!up) { console.error("FATAL: plane did not start:", bootLog.slice(-400)); child.kill(); process.exit(1); }

const git = async (...args: string[]) => (await exec("git", args, { cwd: process.cwd(), maxBuffer: 8_000_000 })).stdout;
const preState = readFileSync(FILE, "utf8");

try {
  console.log("[1] security: the gate holds before anything else");
  ok("unauthenticated GET → 401", (await call(`/api/sections/${SLUG}`)).status === 401);
  ok("forged token → 401/403", [401, 403].includes((await call(`/api/sections/${SLUG}`, { auth: "FORGED" })).status));
  ok("unauthenticated mutation → 401", (await call(`/api/sections/${SLUG}/hide`, { method: "POST", body: { sectionId: "view-home" } })).status === 401);

  console.log("[2] inventory");
  const inv = await call(`/api/sections/${SLUG}`, { auth: token });
  ok("GET /api/sections returns sections", inv.status === 200 && Array.isArray(inv.body.sections) && inv.body.sections.length > 0);
  ok("sections carry hidden flags", inv.body.sections!.every((s) => typeof s.hidden === "boolean")); // Array.isArray-guarded above
  const target = inv.body.sections![0]!; // length > 0 asserted above

  console.log("[3] edit a VISIBLE section (the path that was dead on arrival)");
  const spanText = (readFileSync(FILE, "utf8").match(new RegExp(`id="${target.id}"[\\s\\S]*?<h[1-6][^>]*>([^<]+)<`, "i")) || [])[1] as string; // the ok() below proves a heading was found; this is the capture group
  ok("picked a real findText from the section", !!spanText, "no heading text found");
  const newTitle = spanText + " (cp test)";
  const edit = await call(`/api/sections/${SLUG}/edit`, { method: "POST", auth: token, body: { sectionId: target.id, findText: spanText, replaceText: newTitle } });
  ok("edit 200", edit.status === 200, JSON.stringify(edit.body));
  ok("file shows the edit", readFileSync(FILE, "utf8").includes(newTitle));
  const lastSubject = (await git("log", "--format=%s", "-1", "--", FILE)).trim();
  ok("commit message is cp(edit) format", lastSubject.startsWith(`cp(edit): ${SLUG}#${target.id}`), lastSubject);
  ok("git diff shows the edit", (await git("diff", "HEAD~1", "HEAD", "--", FILE)).includes(newTitle));
  const nofind = await call(`/api/sections/${SLUG}/edit`, { method: "POST", auth: token, body: { sectionId: target.id, findText: "never-present-string-xyz", replaceText: "y" } });
  ok("edit with absent findText → honest 404, no empty commit", nofind.status === 404);

  console.log("[4] hide → show, byte-identity proven in git");
  const hid = await call(`/api/sections/${SLUG}/hide`, { method: "POST", auth: token, body: { sectionId: target.id } });
  ok("hide 200", hid.status === 200, JSON.stringify(hid.body));
  ok("markers present in file", readFileSync(FILE, "utf8").includes(`NN_SECTION_HIDDEN_START:${target.id}`));
  const again = await call(`/api/sections/${SLUG}/hide`, { method: "POST", auth: token, body: { sectionId: target.id } });
  ok("double hide → 409", again.status === 409, String(again.status));
  const inv2 = await call(`/api/sections/${SLUG}`, { auth: token });
  ok("GET reports hidden:true after hide", inv2.body.sections!.find((s) => s.id === target.id)?.hidden === true); // inventory list, same guard as [2]
  const shw = await call(`/api/sections/${SLUG}/show`, { method: "POST", auth: token, body: { sectionId: target.id } });
  ok("show 200", shw.status === 200, JSON.stringify(shw.body));
  const preHide = (await git("log", "--format=%H", "-3", "--", FILE)).trim().split("\n")[2]; // the edit commit (log is [show, hide, edit])
  const preHideBlob = await git("show", `${preHide}:${FILE}`);
  ok("hide→show round trip: file is BYTE-identical to the pre-hide blob (edit preserved)", preHideBlob === readFileSync(FILE, "utf8"));

  console.log("[5] image swap");
  const TINY_PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
  const img = await call(`/api/sections/${SLUG}/image`, { method: "POST", auth: token, body: { sectionId: target.id, imageData: TINY_PNG, filename: "cp-proof.png" } });
  ok("image swap 200", img.status === 200, JSON.stringify(img.body));
  ok("asset committed in the site's own folder", (await git("ls-files", `public/therapists/${SLUG}/assets/`)).includes("cp-proof.png"));
  const badImg = await call(`/api/sections/${SLUG}/image`, { method: "POST", auth: token, body: { sectionId: target.id, imageData: "data:image/png;base64,SGVsbG8=", filename: "lies.png" } });
  ok("content/extension lie → 400 magic-byte", badImg.status === 400, JSON.stringify(badImg.body));

  console.log("[6] restore original — the byte-identical promise");
  const auth0 = (await git("log", "--format=%H%x00%s", "--", FILE)).trim().split("\n").map((l) => l.split("\0")).find(([, s]) => !s!.startsWith("cp(")); // every %H%x00%s line carries both hash and subject
  ok("authored baseline found (non-cp commit)", !!auth0, auth0 && auth0[1]);
  const res = await call(`/api/sections/${SLUG}/restore`, { method: "POST", auth: token });
  ok("restore 200 + restored:true", res.status === 200 && res.body.restored === true, JSON.stringify(res.body));
  const vsAuthored = (await git("diff", auth0![0] as string, "HEAD", "--", FILE)).trim(); // baseline found by the ok() above
  ok("git diff authored..HEAD is EMPTY — byte-identical to authored state", vsAuthored === "", vsAuthored.slice(0, 200));
  const res2 = await call(`/api/sections/${SLUG}/restore`, { method: "POST", auth: token });
  ok("second restore → ok, restored:false (no-op)", res2.status === 200 && res2.body.restored === false);
  ok("file equals pre-test state", readFileSync(FILE, "utf8") === preState);

  console.log("[7] unknown slug / unknown section honesty");
  ok("unknown slug → 400", (await call(`/api/sections/not-a-slug`, { auth: token })).status === 400);
  ok("unknown sectionId hide → 404", (await call(`/api/sections/${SLUG}/hide`, { method: "POST", auth: token, body: { sectionId: "no-such-id" } })).status === 404);
} catch (e) {
  fail++;
  console.error("  UNEXPECTED:", (e as Error).message); // request/git failures surface as Errors
} finally {
  child.kill();
}

console.log(`\n== RESULT: ${pass} passed, ${fail} failed${fail ? " — RED ==" : " — ALL GREEN =="}`);
process.exit(fail ? 1 : 0);
