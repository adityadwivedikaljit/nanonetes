/**
 * THE ARTIFACT CHECK'S OWN BATTERY — the gate, turned red on purpose.
 *
 * scripts/artifacts.ts proves that every committed generated file is its build.
 * A check that has only ever been green is not yet a gate, so each verdict here
 * is produced deliberately, with a fixture builder that writes a string: no
 * esbuild, no network, milliseconds. The last two tests hold the real table to
 * its own shape.
 *
 *   deno task test-artifacts
 */
import { assert, assertEquals } from "jsr:@std/assert@1";
import { dirname, join } from "node:path";
import { appNames } from "./web-apps.ts";
import { ARTIFACTS, checkArtifacts, reportOk, type Artifact, type ArtifactReport } from "./artifacts.ts";

// Fixtures live in /tmp, and the task grants read and write to /tmp and nothing else.
const newTempDir = (): Promise<string> => Deno.makeTempDir({ dir: "/tmp" });

async function put(root: string, path: string, text: string): Promise<void> {
  await Deno.mkdir(dirname(join(root, path)), { recursive: true });
  await Deno.writeTextFile(join(root, path), text);
}

/** Everything under a directory, as sorted relative paths. */
async function treeOf(root: string, prefix = ""): Promise<string[]> {
  const out: string[] = [];
  for await (const entry of Deno.readDir(join(root, prefix))) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory) out.push(...await treeOf(root, rel));
    else out.push(rel);
  }
  return out.sort();
}

const THING = "out/thing.txt";
/** A builder that writes one file where the table says. */
const writes = (text: string) => async (scratch: string): Promise<void> => {
  await put(scratch, THING, text);
};
const tracked = (...paths: string[]) => () => paths;

async function check(root: string, artifact: Artifact, trackedPaths: string[] = [THING]): Promise<ArtifactReport> {
  const reports = await checkArtifacts({ root, artifacts: [artifact], tracked: tracked(...trackedPaths) });
  const report = reports[0];
  assert(report, "one artifact in, one report out");
  return report;
}

Deno.test("artifact check: identical when the committed file is the build", async () => {
  const root = await newTempDir();
  await put(root, THING, "alpha\nbeta\n");
  const report = await check(root, { name: "words", outputs: [THING], build: writes("alpha\nbeta\n") });
  assertEquals(report.files, [{ path: THING, verdict: "identical", detail: "11 bytes" }]);
  assert(reportOk(report));
});

Deno.test("artifact check: differs when the source moved and nobody rebuilt", async () => {
  const root = await newTempDir();
  await put(root, THING, "alpha\n");
  const report = await check(root, { name: "words", outputs: [THING], build: writes("alpha\nbeta\n") });
  const [file] = report.files;
  assertEquals(file?.verdict, "differs");
  assertEquals(file?.detail, "committed 6 bytes; the source builds 11 bytes");
  assert(!reportOk(report), "a stale artifact is red");
});

Deno.test("artifact check: missing when the table names a file the tree does not have", async () => {
  const root = await newTempDir();
  const report = await check(root, { name: "words", outputs: [THING], build: writes("anything") }, []);
  assertEquals(report.files[0]?.verdict, "missing");
  assert(!reportOk(report));
});

Deno.test("artifact check: unbuilt when the builder writes nothing, and when it throws", async () => {
  const root = await newTempDir();
  await put(root, THING, "alpha\n");
  const silent = await check(root, { name: "words", outputs: [THING], build: () => Promise.resolve() });
  assertEquals(silent.files[0]?.verdict, "unbuilt");
  assertEquals(silent.files[0]?.detail, "the builder wrote nothing here");
  const thrown = await check(root, {
    name: "words",
    outputs: [THING],
    build: () => Promise.reject(new Error("esbuild is missing")),
  });
  assertEquals(thrown.files[0]?.verdict, "unbuilt");
  assertEquals(thrown.files[0]?.detail, "the builder threw: esbuild is missing");
  assert(!reportOk(silent) && !reportOk(thrown));
});

Deno.test("artifact check: skipped while a need is absent, and proven once it is there", async () => {
  const root = await newTempDir();
  await put(root, THING, "alpha\n");
  const need = join(root, "elsewhere/registry.db");
  const artifact: Artifact = {
    name: "projection",
    outputs: [THING],
    needs: [[need, "the registry of record"]],
    build: writes("alpha\n"),
  };
  const skipped = await check(root, artifact);
  assertEquals(skipped.files[0]?.verdict, "skipped");
  assertEquals(skipped.files[0]?.detail, `needs the registry of record at ${need}, which this checkout does not hold`);
  assert(reportOk(skipped), "a checkout without the registry is not red");
  await put(root, "elsewhere/registry.db", "sqlite");
  assertEquals((await check(root, artifact)).files[0]?.verdict, "identical");
});

Deno.test("artifact check: a file the source yields is compared byte for byte", async () => {
  const root = await newTempDir();
  await put(root, THING, "exact");
  const exact: Artifact = { name: "boot", outputs: [THING], expected: () => "exact" };
  assertEquals((await check(root, exact)).files[0]?.verdict, "identical");
  const stale: Artifact = { name: "boot", outputs: [THING], expected: () => "renewed" };
  const report = await check(root, stale);
  assertEquals(report.files[0]?.verdict, "differs");
  assertEquals(report.files[0]?.detail, "committed 5 bytes; the source yields 7 bytes");
});

Deno.test("artifact check: an orphan is red until the table acknowledges it and says why", async () => {
  const root = await newTempDir();
  await put(root, THING, "alpha\n");
  await put(root, "out/leftover.js", "// nobody builds me");
  const swept: Artifact = { name: "words", outputs: [THING], directory: "out", build: writes("alpha\n") };
  const report = await check(root, swept, [THING, "out/leftover.js"]);
  assertEquals(report.orphans, [{
    path: "out/leftover.js",
    acknowledged: false,
    reason: "tracked in a builder's output directory; no builder produces it",
  }]);
  assert(!reportOk(report), "an unacknowledged orphan is red");
  const acknowledged: Artifact = { ...swept, acknowledged: [["out/leftover.js", "kept until the CEO decides"]] };
  const kept = await check(root, acknowledged, [THING, "out/leftover.js"]);
  assertEquals(kept.orphans, [{ path: "out/leftover.js", acknowledged: true, reason: "kept until the CEO decides" }]);
  assert(reportOk(kept), "an acknowledged orphan is still reported every run, and is not red");
});

Deno.test("artifact check: it never writes into the tree, and leaves no scratch behind", async () => {
  const root = await newTempDir();
  await put(root, THING, "alpha\n");
  const scratchParent = await newTempDir();
  const before = await treeOf(root);
  const scratchBefore = await treeOf(scratchParent);
  await checkArtifacts({
    root,
    artifacts: [{ name: "words", outputs: [THING], directory: "out", build: writes("alpha\n") }],
    scratchParent,
    tracked: tracked(THING),
  });
  assertEquals(await treeOf(root), before, "the tree is exactly what it was");
  assertEquals(await treeOf(scratchParent), scratchBefore, "the scratch directory was removed");
});

Deno.test("the table: every artifact owns files, proves them one way, and owns no file twice", () => {
  const owned = new Set<string>();
  for (const artifact of ARTIFACTS) {
    assert(artifact.outputs.length > 0, `${artifact.name} owns no file`);
    assert((artifact.build !== undefined) !== (artifact.expected !== undefined), `${artifact.name} proves its files exactly one way`);
    for (const path of artifact.outputs) {
      assert(!owned.has(path), `${path} is owned by two artifacts`);
      owned.add(path);
    }
    for (const [path] of artifact.acknowledged ?? []) {
      assert(!owned.has(path), `${artifact.name} acknowledges ${path} and also owns it`);
    }
  }
});

Deno.test("the table: every file it names is in the tree, and the app bundles are the apps that exist", async () => {
  const root = Deno.cwd();
  for (const artifact of ARTIFACTS) {
    for (const path of artifact.outputs) {
      const stat = await Deno.stat(join(root, path)).catch(() => null);
      assert(stat?.isFile, `${artifact.name} names ${path}, which is not a file in the tree`);
    }
  }
  const bundles = (await appNames()).map((app) => `public/assets/app/${app}.js`).sort();
  const named = ARTIFACTS.find((artifact) => artifact.name === "app bundles")?.outputs.toSorted();
  assertEquals(named, bundles, "the table discovers the apps the way the builder does");
});
