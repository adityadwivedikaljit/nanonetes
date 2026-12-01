// W6 — the ship queue (brief 016: "deployed real time live as soon as I
// change them"). Deploys take minutes; saves land seconds apart. The runner
// never stacks deploys: the first save starts one, saves landing mid-deploy
// coalesce into exactly one follow-up (last-wins — each deploy builds from
// disk, so the final state always converges to what was saved last).
//
// SCOPES (2026-11-06, the targeted-ship law): a save names the site it
// changed; a follow-up ships exactly the pending scopes — one site's save
// never rebuilds the whole fleet. An empty scope list means "full" (the
// manual Deploy card).

export interface DeployStatus {
  running: boolean;
  queued: boolean;
  startedAt: number | null;
  lastFinishedAt: number | null;
  lastOk: boolean | null;
  lastTail: string;
  lastScopes: string[];
}

export interface DeployRunner {
  /** Fire-and-forget: starts a deploy now, or joins the coalescing follow-up. */
  request(scope?: string): void;
  /** Blocking variant for the manual Deploy card. 409 while busy. */
  runNow(): Promise<string>;
  status(): DeployStatus;
}

export function createDeployRunner(runDeploy: (pendingScopes: string[]) => Promise<string>): DeployRunner {
  const state: DeployStatus = {
    running: false, queued: false,
    startedAt: null, lastFinishedAt: null,
    lastOk: null, lastTail: "", lastScopes: [],
  };
  const pending = new Set<string>();
  let followUpWanted = false; // any request landing mid-deploy demands a follow-up

  const cycle = async (): Promise<void> => {
    do {
      const scopes = [...pending];
      pending.clear();
      followUpWanted = false;
      state.queued = false;
      state.running = true;
      state.startedAt = Date.now();
      try {
        const tail = await runDeploy(scopes);
        state.lastOk = true;
        state.lastTail = tail.slice(-2000);
        state.lastScopes = scopes;
      } catch (e) {
        state.lastOk = false;
        state.lastTail = String((e as Error)?.message ?? e).slice(-2000);
        state.lastScopes = scopes;
      } finally {
        state.running = false;
        state.lastFinishedAt = Date.now();
      }
    } while (pending.size > 0 || followUpWanted); // a save landed mid-deploy — ship what's pending
  };

  return {
    request(scope?: string): void {
      if (scope) pending.add(scope);
      if (state.running) { state.queued = true; followUpWanted = true; return; }
      void cycle();
    },
    async runNow(): Promise<string> {
      if (state.running || state.queued || pending.size) {
        throw { status: 409, message: "A deploy is already in flight — GET /api/deploy/status for progress." };
      }
      await cycle();
      if (!state.lastOk) throw { status: 500, message: "Deploy failed — tail: " + state.lastTail.slice(-300) };
      return state.lastTail;
    },
    status(): DeployStatus {
      return { ...state };
    },
  };
}
