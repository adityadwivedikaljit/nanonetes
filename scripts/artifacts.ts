/**
 * artifacts.ts — the committed artifacts, and the proof that each is its build.
 *
 * A generated file is a promise: what is committed is what the builder produces
 * from the source that is committed. Until 2026-12-02 nothing checked it. Three
 * bundle families had to be proven by hand that night, each with its own ad-hoc
 * script; public/assets/app/hologram.js had been tracked for six weeks with no
 * source and no consumer; and the edge worker's own bundle sat stale for five
 * commits after a change to the source it bundles, while a different bundle was
 * being pronounced byte-identical. The last one is why this file exists.
 *
 * This module owns the table. Each entry names the files an artifact owns and
 * either rebuilds them into a scratch directory (never into the tree) or states
 * the exact bytes the source yields. Every file gets one verdict:
 *
 *   identical   the committed file is the build, byte for byte
 *   differs     the source moved and nobody rebuilt: the committed file is stale
 *   missing     the table names a file the tree does not have
 *   unbuilt     the builder wrote nothing where the table said it would
 *   skipped     the build needs something this checkout does not hold
 *
 * A builder's output directory is also swept: a tracked file there that no
 * builder produces is an orphan, and an orphan fails the check unless the table
 * acknowledges it and says why it is still there. The check never writes into
 * the tree.
 *
 * Not every generated file is here. The MindLink class, glasser and system
 * generators, the CRM data and the Python generators (brain volumes, region
 * pages, figures, favicons) read inputs the repository does not hold or does not
 * document; docs/adr/0003 lists each with the reason it is unproven.
 *
 *   deno task artifacts
 */
// The builders are loaded when a rebuild runs, not when the table is read, so the
// table's shape can be tested without a bundler in the room.
import { appNames } from "./web-apps.ts";
import { citizenManifest, templatesHandler } from "../shared/webnetes/studio/handlers.ts";

export type Verdict = "identical" | "differs" | "missing" | "unbuilt" | "skipped";

export interface Artifact {
  /** A short name for the report. */
  readonly name: string;
  /** The tracked files this artifact owns, relative to the repository root. */
  readonly outputs: readonly string[];
  /** Rebuilds into `scratch`, each output at its own relative path under it. Never writes into the tree. */
  readonly build?: (scratch: string) => Promise<void>;
  /** Or, for a file that is a function of the source: the exact bytes the source yields for one output. */
  readonly expected?: (output: string) => string | Promise<string>;
  /** What the build needs that a checkout may not hold: an absolute path, and what it is. */
  readonly needs?: readonly (readonly [path: string, what: string])[];
  /** A directory every tracked file of which this artifact must own: the orphan sweep. */
  readonly directory?: string;
  /** Tracked files in `directory` this artifact does not produce, each with the reason it is still there. */
  readonly acknowledged?: readonly (readonly [path: string, reason: string])[];
}

export interface FileReport {
  readonly path: string;
  readonly verdict: Verdict;
  readonly detail: string;
}

export interface OrphanReport {
  readonly path: string;
  readonly acknowledged: boolean;
  readonly reason: string;
}

export interface ArtifactReport {
  readonly name: string;
  readonly files: readonly FileReport[];
  readonly orphans: readonly OrphanReport[];
  readonly ms: number;
}

export interface CheckOptions {
  /** The repository root, absolute. */
  readonly root: string;
  readonly artifacts?: readonly Artifact[];
  /** Where scratch directories are made and removed. */
  readonly scratchParent?: string;
  /** The tracked files under a directory, as paths relative to the root. */
  readonly tracked?: (directory: string) => string[];
}

/** Green unless a file differs, is missing, was never built, or an orphan is unacknowledged. A skip is not red: a checkout without the registry can still deploy. */
export const reportOk = (report: ArtifactReport): boolean =>
  report.files.every((file) => file.verdict === "identical" || file.verdict === "skipped") &&
  report.orphans.every((orphan) => orphan.acknowledged);

const join = (root: string, path: string): string => (root.endsWith("/") ? root : root + "/") + path;
const describe = (e: unknown): string => (e instanceof Error ? e.message : String(e)).slice(0, 300);
const sameBytes = (a: Uint8Array, b: Uint8Array): boolean => a.length === b.length && a.every((byte, i) => byte === b[i]);
const size = (bytes: Uint8Array): string => `${bytes.length.toLocaleString("en-US")} bytes`;

async function holds(path: string): Promise<boolean> {
  try {
    await Deno.stat(path);
    return true;
  } catch (e) {
    if (e instanceof Deno.errors.NotFound || e instanceof Deno.errors.PermissionDenied) return false;
    throw e;
  }
}

async function readBytes(path: string): Promise<Uint8Array | null> {
  try {
    return await Deno.readFile(path);
  } catch (e) {
    if (e instanceof Deno.errors.NotFound) return null;
    throw e;
  }
}

/** Check one artifact. Nothing here writes anywhere but the scratch directory, which is removed whatever happens. */
async function checkArtifact(artifact: Artifact, options: CheckOptions): Promise<ArtifactReport> {
  const started = performance.now();
  const files: FileReport[] = [];
  const orphans: OrphanReport[] = [];
  const scratch = await Deno.makeTempDir(options.scratchParent ? { dir: options.scratchParent } : {});
  try {
    const unmet: Array<readonly [path: string, what: string]> = [];
    for (const need of artifact.needs ?? []) {
      if (!(await holds(need[0]))) unmet.push(need);
    }
    const absent = (path: string): FileReport => ({ path, verdict: "missing", detail: "the table names it; the tree does not have it" });

    if (unmet.length > 0) {
      const why = `${unmet.map(([, what]) => `needs ${what}`).join(", ")} at ${unmet.map(([path]) => path).join(", ")}`;
      for (const path of artifact.outputs) files.push({ path, verdict: "skipped", detail: `${why}, which this checkout does not hold` });
    } else if (artifact.expected) {
      for (const path of artifact.outputs) {
        const committed = await readBytes(join(options.root, path));
        if (committed === null) {
          files.push(absent(path));
          continue;
        }
        const expected = new TextEncoder().encode(await artifact.expected(path));
        files.push(
          sameBytes(committed, expected)
            ? { path, verdict: "identical", detail: size(committed) }
            : { path, verdict: "differs", detail: `committed ${size(committed)}; the source yields ${size(expected)}` },
        );
      }
    } else if (artifact.build) {
      let failed = false;
      let failure: unknown;
      try {
        await artifact.build(scratch);
      } catch (e) {
        failed = true;
        failure = e;
      }
      for (const path of artifact.outputs) {
        const committed = await readBytes(join(options.root, path));
        if (committed === null) {
          files.push(absent(path));
          continue;
        }
        if (failed) {
          files.push({ path, verdict: "unbuilt", detail: `the builder threw: ${describe(failure)}` });
          continue;
        }
        const built = await readBytes(join(scratch, path));
        if (built === null) {
          files.push({ path, verdict: "unbuilt", detail: "the builder wrote nothing here" });
          continue;
        }
        files.push(
          sameBytes(committed, built)
            ? { path, verdict: "identical", detail: size(committed) }
            : { path, verdict: "differs", detail: `committed ${size(committed)}; the source builds ${size(built)}` },
        );
      }
    }

    if (artifact.directory) {
      const owned = new Set(artifact.outputs);
      for (const path of options.tracked?.(artifact.directory) ?? []) {
        if (owned.has(path)) continue;
        const reason = artifact.acknowledged?.find(([known]) => known === path)?.[1];
        orphans.push({
          path,
          acknowledged: reason !== undefined,
          reason: reason ?? "tracked in a builder's output directory; no builder produces it",
        });
      }
    }
  } finally {
    await Deno.remove(scratch, { recursive: true });
  }
  return { name: artifact.name, files, orphans, ms: Math.round(performance.now() - started) };
}

/** Check the whole table, in order. */
export async function checkArtifacts(options: CheckOptions): Promise<ArtifactReport[]> {
  const reports: ArtifactReport[] = [];
  for (const artifact of options.artifacts ?? ARTIFACTS) reports.push(await checkArtifact(artifact, options));
  return reports;
}

/** The registry of record (Memory 1). It lives in the workspace, not in this repository. */
const REGISTRY_DB = "/home/kaljit/dev/workspace/resources/rag/brain_facts.db";

// The apps are discovered the way the builder discovers them, so a new app is
// checked the day it is added and needs no entry here.
const appBundleNames: readonly string[] = await appNames();

export const ARTIFACTS: readonly Artifact[] = [
  {
    name: "edge worker",
    outputs: ["public/_worker.js"],
    build: async (scratch) => {
      const { buildEdgeWorker } = await import("./build-edge-worker.ts");
      await buildEdgeWorker(join(scratch, "public/_worker.js"));
    },
  },
  {
    name: "app bundles",
    outputs: appBundleNames.map((app) => `public/assets/app/${app}.js`),
    directory: "public/assets/app",
    acknowledged: [[
      "public/assets/app/hologram.js",
      "tracked since 2026-10-22; there is no web/apps/hologram/main.ts and nothing in public/ loads it; removal is the CEO's call",
    ]],
    build: async (scratch) => {
      // silent: the check speaks; the builder has nothing to say while it is being compared.
      const { buildWeb } = await import("./build-web.ts");
      await buildWeb(join(scratch, "public/assets/app"), appBundleNames, "silent");
    },
  },
  {
    name: "studio engine",
    outputs: ["public/studio/js/engine.js"],
    build: async (scratch) => {
      const { buildStudioEngine } = await import("./build-studio-engine.ts");
      await buildStudioEngine(join(scratch, "public/studio/js/engine.js"));
    },
  },
  {
    name: "studio boot APIs",
    outputs: ["public/assets/studio/citizens.json", "public/assets/studio/templates.json"],
    expected: (output) => JSON.stringify(output.endsWith("citizens.json") ? citizenManifest() : templatesHandler()),
  },
  {
    name: "MindLink registry projection",
    outputs: ["packages/mindlink/core/registry.generated.ts", "packages/mindlink/structures.registered.generated.ts"],
    needs: [[REGISTRY_DB, "the registry of record"]],
    build: async (scratch) => {
      const out = join(scratch, "packages/mindlink");
      await Deno.mkdir(join(out, "core"), { recursive: true });
      // The generator runs as its own process, with only the two permissions its own header documents.
      const result = await new Deno.Command("deno", {
        args: [
          "run",
          `--allow-read=${REGISTRY_DB},packages/mindlink`,
          `--allow-write=${out}`,
          "scripts/gen-mindlink-identity.ts",
          REGISTRY_DB,
          out,
        ],
        stdout: "null",
        stderr: "piped",
      }).output();
      if (!result.success) {
        throw new Error(`gen-mindlink-identity exited ${result.code}: ${new TextDecoder().decode(result.stderr).trim().slice(0, 400)}`);
      }
    },
  },
];

if (import.meta.main) {
  const tracked = (directory: string): string[] => {
    const listed = new Deno.Command("git", { args: ["ls-files", "--", directory], stdout: "piped" }).outputSync();
    return new TextDecoder().decode(listed.stdout).split("\n").filter(Boolean);
  };
  // Scratch lives in /tmp and the task grants write to /tmp and nothing else.
  const reports = await checkArtifacts({ root: Deno.cwd(), scratchParent: "/tmp", tracked });
  console.log("== committed artifacts ==");
  for (const report of reports) {
    for (const file of report.files) {
      console.log(`${file.verdict.padEnd(10)}  ${report.name.padEnd(28)} ${file.path} ${file.verdict === "identical" ? `(${file.detail})` : `- ${file.detail}`}`);
    }
    for (const orphan of report.orphans) {
      console.log(`orphan      ${report.name.padEnd(28)} ${orphan.path} - ${orphan.acknowledged ? "acknowledged" : "UNACKNOWLEDGED"}: ${orphan.reason}`);
    }
  }
  const count = (verdict: Verdict): number => reports.flatMap((report) => report.files).filter((file) => file.verdict === verdict).length;
  const orphans = reports.flatMap((report) => report.orphans);
  const ok = reports.every(reportOk);
  const unacknowledged = orphans.filter((orphan) => !orphan.acknowledged).length;
  console.log(
    `== artifacts: ${ok ? "GREEN" : "RED"} - ${count("identical")} identical, ${count("differs")} differ, ${count("missing")} missing, `
      + `${count("unbuilt")} unbuilt, ${count("skipped")} skipped, ${orphans.length - unacknowledged} acknowledged orphan(s), ${unacknowledged} unacknowledged ==`,
  );
  Deno.exit(ok ? 0 : 1);
}
