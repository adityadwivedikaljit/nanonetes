// W6 — the ship queue (brief 016: "deployed real time live as soon as I
// change them"). Deploys take minutes; saves land seconds apart. The runner
// never stacks deploys: the first save starts one, saves landing mid-deploy
// coalesce into exactly one follow-up (last-wins — every deploy syncs from
// disk, so the final state always converges to what was saved last).
// Extracted from the control plane so the coalescing law is unit-testable
// without binding the port.

export interface DeployStatus {
  running: boolean;
  queued: boolean;
  startedAt: number | null;
  lastFinishedAt: number | null;
  lastOk: boolean | null;
  lastTail: string;
}

export interface DeployRunner {
  /** Fire-and-forget: starts a deploy now, or marks one queued mid-flight. */
  request(): void;
  /** Blocking variant for the manual Deploy card. 409 while busy. */
  runNow(): Promise<string>;
  status(): DeployStatus;
}

export function createDeployRunner(runDeploy: () => Promise<string>): DeployRunner {
  const state: DeployStatus = {
    running: false, queued: false,
    startedAt: null, lastFinishedAt: null,
    lastOk: null, lastTail: "",
  };

  const cycle = async (): Promise<void> => {
    do {
      state.queued = false;
      state.running = true;
      state.startedAt = Date.now();
      try {
        const tail = await runDeploy();
        state.lastOk = true;
        state.lastTail = tail.slice(-2000);
      } catch (e) {
        state.lastOk = false;
        state.lastTail = String((e as Error)?.message ?? e).slice(-2000);
      } finally {
        state.running = false;
        state.lastFinishedAt = Date.now();
      }
    } while (state.queued); // a save landed mid-deploy — ship the newest disk state
  };

  return {
    request(): void {
      if (state.running) { state.queued = true; return; }
      void cycle();
    },
    async runNow(): Promise<string> {
      if (state.running || state.queued) {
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
