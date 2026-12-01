import { createDeployRunner } from "./deploy-runner.ts";

// deferred gate: the fake deploy only finishes when we open the gate
function gate(): { done: Promise<string>; open: () => void } {
  let open!: () => void;
  const done = new Promise<string>((res) => { open = () => res("ok"); });
  return { done, open };
}
const tick = () => new Promise<void>((r) => setTimeout(r, 5));

Deno.test("deploy runner: mid-flight saves coalesce to exactly ONE follow-up (last-wins)", async () => {
  let calls: number = 0;
  let g = gate();
  const runner = createDeployRunner((_scopes) => { calls++; g = gate(); return g.done; });

  runner.request(); // starts deploy #1
  await tick();
  const afterFirst = calls;
  if (afterFirst !== 1) throw new Error("first request should start exactly one deploy, calls=" + afterFirst);
  runner.request(); // mid-flight — must coalesce
  runner.request(); // still mid-flight — still coalesced
  g.open();         // finish #1
  await tick();
  if (calls - afterFirst !== 1) throw new Error("queued saves must produce exactly one follow-up, calls=" + calls);
  g.open();         // finish #2
  await tick();
  const s = runner.status();
  if (s.running || s.queued) throw new Error("runner should be idle at the end");
  if (s.lastOk !== true || s.lastTail !== "ok") throw new Error("bad final status: " + JSON.stringify(s));
});

Deno.test("deploy runner: targeted scope — one site's save ships only that site; empty scope = full", async () => {
  const seen: string[][] = [];
  const runner = createDeployRunner((scopes) => { seen.push([...scopes]); return Promise.resolve("ok"); });
  runner.request("the-yoga-soul");
  await tick();
  if (seen.length !== 1 || seen[0]![0] !== "the-yoga-soul") throw new Error("scope not delivered: " + JSON.stringify(seen));
  runner.request(); // no scope = full deploy
  await tick();
  const cycles: number = seen.length;
  const fullScopes: number = seen[1]?.length ?? -1;
  if (cycles !== 2 || fullScopes !== 0) throw new Error("empty scope must mean full: " + JSON.stringify(seen));
});

Deno.test("deploy runner: mid-flight saves for DIFFERENT sites coalesce into one follow-up carrying BOTH scopes", async () => {
  const seen: string[][] = [];
  let g = gate();
  const runner = createDeployRunner((scopes) => { seen.push([...scopes]); g = gate(); return g.done; });

  runner.request("a"); // deploy #1 starts with scope a
  await tick();
  runner.request("b"); // mid-flight — coalesce
  runner.request("c"); // mid-flight — coalesce
  g.open();            // finish #1
  await tick();
  g.open();            // finish the follow-up
  await tick();
  if (seen.length !== 2) throw new Error("expected exactly 2 cycles: " + JSON.stringify(seen));
  if (seen[0]!.join(",") !== "a") throw new Error("first cycle wrong: " + JSON.stringify(seen[0]));
  const second = [...seen[1]!].sort().join(",");
  if (second !== "b,c") throw new Error("follow-up must carry BOTH pending scopes: " + JSON.stringify(seen[1]));
  const s = runner.status();
  if (s.running || s.queued) throw new Error("should be idle at the end");
  if (s.lastScopes.length !== 2) throw new Error("status lost the scopes");
});

Deno.test("deploy runner: failure is captured in status, request() never throws", async () => {
  const runner = createDeployRunner((_scopes) => Promise.reject(new Error("ECONNRESET from the void")));
  runner.request();
  await tick();
  const s = runner.status();
  if (s.running) throw new Error("should be idle after failure");
  if (s.lastOk !== false) throw new Error("lastOk should be false");
  if (!s.lastTail.includes("ECONNRESET")) throw new Error("tail lost the reason: " + s.lastTail);
});

Deno.test("deploy runner: runNow returns the tail; surfaces failure as a rejection", async () => {
  let fail = false;
  const runner = createDeployRunner(async (_scopes) => {
    if (fail) throw new Error("boom");
    return "tail-ok";
  });
  const tail = await runner.runNow();
  if (tail !== "tail-ok") throw new Error("unexpected tail: " + tail);
  fail = true;
  let threw = "";
  try { await runner.runNow(); } catch (e) { threw = ((e as Error)?.message ?? String(e)); }
  if (!threw.includes("boom")) throw new Error("expected the failure to surface, got: " + threw);
});

Deno.test("deploy runner: runNow refuses with 409 while a ship deploy is in flight", async () => {
  let g = gate();
  const runner = createDeployRunner((_scopes) => { g = gate(); return g.done; });
  runner.request(); // ship deploy starts
  await tick();
  let status = 0;
  try { await runner.runNow(); } catch (e) { status = (e as { status?: number }).status ?? 0; }
  if (status !== 409) throw new Error("expected 409, got " + status);
  g.open();
  await tick();
});
