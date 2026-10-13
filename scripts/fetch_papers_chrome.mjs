// scripts/fetch_papers_chrome.mjs — THE ANNA'S LANE (CEO permission granted
// 2026-10-08: "I am giving you the permission. Download them all.").
//
// Downloads the PAYWALLED remainder of the corpus (the DOIs the open tier
// could not fetch) through Anna's Archive, driven through the CEO's own
// profiled Chrome (the only client that passes DDoS-Guard), downloading via
// CDP's download subsystem into the shared cache — hardlinked into each
// region's papers/ folder, journaled per paper (the dashboard counts it).
//
// HONESTY OF THE TIER: Anna's anonymous tier throttles hard (the first fast
// download succeeded; the partner then walls the IP for a window). This lane
// paces politely, detects the daily cap, and is fully resumable — the
// scale unlock is an Anna's membership API key (see report 064).
//
// Run (background): deno run --allow-net --allow-read --allow-write scripts/fetch_papers_chrome.mjs
const DBG = "http://127.0.0.1:9222";
const ROOT = "/home/kaljit/dev/workspace/nanonetes";
const DLDIR = `${ROOT}/corpus/papers-cache/chrome-dl`;
const CACHE = `${ROOT}/corpus/papers-cache`;
const JOURNAL = `${CACHE}/journal.jsonl`;
const REGIONS = `${ROOT}/packages/mindlink/regions`;
const PACE_MS = 90_000; // 1.5 min between Anna's attempts — anonymous kindness

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

// ── the worklist: paywalled DOIs of record (open tier said not-found) ──
const manifestTxt = await Deno.readTextFile(`${CACHE}/manifest.tsv`).catch(() => "");
const done = new Set();      // attempted (any status)
const have = new Set();      // already fetched (pdf/xml) — never re-fetch
for (const line of manifestTxt.split("\n").slice(1)) {
  const p = line.split("\t");
  if (!p[0]) continue;
  done.add(p[0].toLowerCase());
  if (p[1] === "pdf" || p[1] === "xml") have.add(p[0].toLowerCase());
}
const journalTxt = await Deno.readTextFile(JOURNAL).catch(() => "");
for (const line of journalTxt.split("\n")) {
  if (!line.trim()) continue;
  try {
    const j = JSON.parse(line);
    done.add(j.doi.toLowerCase());
    if (j.status === "pdf" || j.status === "xml") have.add(j.doi.toLowerCase());
  } catch {}
}
// doi → region folders (prebuild once)
const doiRegions = new Map();
for (const e of Deno.readDirSync(REGIONS)) {
  if (!e.isDirectory) continue;
  const st = `${REGIONS}/${e.name}/neurosynth/studies.tsv`;
  try {
    for (const line of Deno.readTextFileSync(st).split("\n").slice(1)) {
      const p = line.split("\t");
      if (p[5]?.trim()) {
        const doi = p[5].trim().toLowerCase();
        if (!doiRegions.has(doi)) doiRegions.set(doi, []);
        doiRegions.get(doi).push(e.name);
      }
    }
  } catch {}
}
let paywalled;
// deficit override: a prioritized worklist (doi<TAB>region per line) takes the lane first
const deficitTxt = await Deno.readTextFile(`${CACHE}/deficit-worklist.tsv`).catch(() => "");
if (deficitTxt.trim()) {
  for (const line of deficitTxt.split("\n")) {
    const p = line.split("\t");
    if (!p[0]) continue;
    const doi = p[0].trim().toLowerCase();
    if (!doiRegions.has(doi)) doiRegions.set(doi, []);
    if (p[1] && !doiRegions.get(doi).includes(p[1])) doiRegions.get(doi).push(p[1]);
  }
  paywalled = [...new Set(deficitTxt.split("\n").map((l) => l.split("\t")[0].trim().toLowerCase()).filter(Boolean))]
    .filter((d) => !have.has(d));
  log(`deficit worklist: ${paywalled.length} DOIs of record`);
} else {
  paywalled = [...done].filter((d) => doiRegions.has(d) && !have.has(d));
  log(`paywalled worklist: ${paywalled.length} DOIs of record`);
}

// ── chrome connection (browser-level) ──
const ver = await (await fetch(`${DBG}/json/version`)).json();
let ws, mid = 0;
const pending = new Map();
const dlEvents = [];
const send = (m, p = {}) => new Promise((res) => { const id = ++mid; pending.set(id, res); ws.send(JSON.stringify({ id, method: m, params: p })); });
ws = new WebSocket(ver.webSocketDebuggerUrl);
await new Promise((res) => (ws.onopen = res));
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id && pending.has(d.id)) { const fn = pending.get(d.id); pending.delete(d.id); fn(d.result); }
  if (d.method?.includes("download")) dlEvents.push(d.params);
};
await send("Browser.setDownloadBehavior", { behavior: "allowAndName", downloadPath: DLDIR, eventsEnabled: true });

const journal = (entry) => Deno.writeTextFile(JOURNAL, JSON.stringify({ ts: Date.now() / 1000, ...entry }) + "\n", { append: true });

async function fetchOne(doi) {
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  await sleep(700);
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const ss = (m, p = {}) => new Promise((res) => { const id = ++mid; pending.set(id, res); ws.send(JSON.stringify({ id, method: m, params: p, sessionId })); });
  try {
    await ss("Page.enable"); await ss("Runtime.enable");
    dlEvents.length = 0;
    await ss("Page.navigate", { url: `https://annas-archive.gd/scidb/${doi}` });
    await sleep(14000);
    let probe = await ss("Runtime.evaluate", { expression: `(() => {
      const a = [...document.querySelectorAll('a')].find(x => x.href.includes('.pdf'));
      return { anchor: !!a, guard: /DDoS-Guard|Checking your browser/.test(document.title + document.body.innerText.slice(0, 300)),
               cap: /download limit|no downloads left|come back tomorrow/i.test(document.body.innerText.slice(0, 2000)) };
    })()`, returnByValue: true });
    let v = probe.result?.result?.value;
    if (v?.guard) { await sleep(15000); probe = await ss("Runtime.evaluate", { expression: `(() => { const a = [...document.querySelectorAll('a')].find(x => x.href.includes('.pdf')); return { anchor: !!a, cap: /download limit|no downloads left|come back tomorrow/i.test(document.body.innerText.slice(0, 2000)) }; })()`, returnByValue: true }); v = probe.result?.result?.value; }
    if (v?.cap) return { status: "daily-cap" };
    if (!v?.anchor) return { status: "not-found" };
    await ss("Runtime.evaluate", { expression: `[...document.querySelectorAll('a')].find(x => x.href.includes('.pdf')).click()` });
    let doneEv = null;
    for (let i = 0; i < 30 && !doneEv; i++) {
      await sleep(3000);
      doneEv = dlEvents.find((e) => e.state === "completed" || e.state === "canceled" || e.state === "interrupted");
    }
    if (!doneEv || doneEv.state !== "completed") return { status: "not-found" };
    // wait for the guid file to land
    for (let i = 0; i < 15; i++) {
      await sleep(2000);
      try {
        const st = Deno.statSync(doneEv.filePath);
        if (st.size > 10000) {
          const bytes = Deno.readFileSync(doneEv.filePath);
          if (bytes[0] === 0x25 && bytes[1] === 0x50) {
            const key = doi.toLowerCase().replace(/[^a-z0-9.-]/g, "_");
            Deno.renameSync(doneEv.filePath, `${CACHE}/${key}.pdf`);
            // hardlink into every region that cites the doi
            for (const folder of doiRegions.get(doi.toLowerCase()) ?? []) {
              const dir = `${REGIONS}/${folder}/papers`;
              try { Deno.mkdirSync(dir, { recursive: true }); } catch {}
              try { Deno.linkSync(`${CACHE}/${key}.pdf`, `${dir}/${key}.pdf`); } catch { try { Deno.copySync(`${CACHE}/${key}.pdf`, `${dir}/${key}.pdf`); } catch {} }
            }
            return { status: "pdf", source: "annas-archive(gd)", file: `${key}.pdf` };
          }
          return { status: "not-found" };
        }
      } catch { /* not landed yet */ }
    }
    return { status: "not-found" };
  } catch (e) {
    return { status: "error", error: String(e).slice(0, 100) };
  } finally {
    await send("Target.closeTarget", { targetId }).catch(() => {});
  }
}

let ok = 0, cap = 0;
for (const doi of paywalled) {
  const entry = await fetchOne(doi);
  await journal({ doi, ...entry });
  if (entry.status === "pdf") { ok++; log(`pdf  ${doi} → ${entry.file} (${ok} this lane)`); }
  else if (entry.status === "daily-cap") { cap++; log(`DAILY CAP detected — stopping the lane; resumable tomorrow`); break; }
  else log(`${entry.status}  ${doi}`);
  await sleep(PACE_MS);
}
log(`LANE PASS COMPLETE — ${ok} paywalled papers fetched`);
