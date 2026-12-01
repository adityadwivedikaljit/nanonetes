#!/usr/bin/env -S deno run --allow-read=. --allow-write=aside-sites
/**
 * Assemble the aside-sites staging directory from aside/ — the single
 * source. Produces:
 *
 *   aside-sites/public/<slug>/…     one folder per aside site (copied)
 *   aside-sites/public/_worker.js   generated edge router (sub -> slug)
 *   aside-sites/public/404.html     neutral, unbranded 404
 *
 * The fleet is INDEPENDENT of the nanonetes platform (CEO order
 * 2026-09-28): this build FAILS if any staged site carries a platform
 * marker (/assets/brand, auth-slot, NN-CONTACT, contact-test, /battery,
 * /brain), links to a nanonetes.com page, or any "Nanonetes" branding
 * text. The site's own address (the footer `© … · <sub>.nanonetes.com`
 * line) is the one allowed mention.
 *
 *   deno task aside-build                          full fleet build (clean staging)
 *   deno task aside-build --only <slug> [--only …] TARGETED SHIP: re-stage only
 *                                  the named sites into the existing
 *                                  aside-sites/public (merge — requires a prior
 *                                  full build); router + 404 regenerate. A
 *                                  one-site save never runs the whole fleet
 *                                  (CEO, 2026-11-06).
 *   (or: deno run --allow-read=. --allow-write=aside-sites scripts/aside-build.ts)
 *
 * TypeScript since Phase 3 (2026-10-02); output is byte-identical to the
 * .mjs original — including the GENERATED-by header line inside the
 * emitted _worker.js, which is emitted file content and must not change.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(root, "aside");
const OUT = join(root, "aside-sites", "public");

interface AsideSite {
  sub: string;
  slug: string;
}
interface AsideManifest {
  apex: string;
  sites: AsideSite[];
}

const manifest = JSON.parse(readFileSync(join(SRC, "aside-subs.json"), "utf8")) as AsideManifest;
const APEX = manifest.apex;
const sites = manifest.sites;

// --- targeted mode (--only <slug>, repeatable) ------------------------------
// With --only, ONLY the named sites are re-staged (merged into the existing
// aside-sites/public — never wiped) and the independence gate runs on the
// targets. The router/404 still regenerate from the FULL manifest (cheap:
// JSON only, no site copying) so the edge routing always matches the manifest.
const onlyArgs: string[] = [];
for (let i = 0; i < Deno.args.length; i++) {
  if (Deno.args[i] === "--only") {
    const v = Deno.args[i + 1] ?? "";
    if (v) onlyArgs.push(v);
    i++;
  }
}
const only = new Set(onlyArgs);
for (const s of only) {
  if (!sites.some((x) => x.slug === s)) {
    console.error(`aside-build: --only ${s}: no such aside slug`);
    process.exit(1);
  }
}
const targeted = only.size > 0;
const gateSites = targeted ? sites.filter((x) => only.has(x.slug)) : sites;

// --- independence gate -----------------------------------------------------
const FORBIDDEN = [
  /\/assets\/brand/i,
  /auth-slot/i,
  /auth\.js/i,
  /NN-CONTACT/i,
  /contact-test/i,
  /['"(]\/battery[/'")]/i,
  /['"(]\/brain[/'")]/i,
  /href="[^"]*nanonetes\.com/i,
  /\bnanonetes\b/i, // any branding text — checked after the allowed © line
];
const ALLOWED_LINE = new RegExp(
  `^\\s*<p[^>]*>©[^<]*·\\s*[a-z0-9-]+\\.${APEX.replace(/\./g, "\\.")}\\s*</p>\\s*$`,
  "i",
);

const problems: string[] = [];
for (const { slug } of gateSites) {
  const file = join(SRC, slug, "index.html");
  if (!existsSync(file)) {
    problems.push(`${slug}: missing aside/${slug}/index.html`);
    continue;
  }
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, i) => {
    if (ALLOWED_LINE.test(line)) return;
    for (const re of FORBIDDEN) {
      if (re.test(line)) {
        problems.push(`${slug}:${i + 1}: platform marker ${re} -> ${line.trim().slice(0, 90)}`);
        break;
      }
    }
    // absolute local paths would break under per-site subdomain roots
    if (/(href|src)="\/(?!\/)[^"]*"/.test(line)) {
      problems.push(
        `${slug}:${i + 1}: absolute local path (must be relative) -> ${line.trim().slice(0, 90)}`,
      );
    }
  });
}
if (problems.length) {
  console.error(`aside-build: independence gate FAILED (${problems.length})`);
  for (const p of problems) console.error("  " + p);
  process.exit(1);
}

// --- assemble --------------------------------------------------------------
// Targeted mode MERGES into the existing staging dir — wiping it would drop
// the other 46 sites from the next deploy — and therefore requires a prior
// full build to have staged the fleet.
if (!targeted) rmSync(join(root, "aside-sites"), { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
if (targeted) {
  for (const { slug } of sites) {
    if (only.has(slug)) continue;
    if (!existsSync(join(OUT, slug))) {
      console.error(`aside-build: --only needs a prior full build — aside-sites/public/${slug} is missing. Run a full aside-build first.`);
      process.exit(1);
    }
  }
}

// Plain read+write copy (not fs.cpSync): Deno's node-compat cp walks parent
// directories and trips over the narrow permission scope this task runs in.
function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  for (const e of readdirSync(from, { withFileTypes: true })) {
    const a = join(from, e.name);
    const b = join(to, e.name);
    if (e.name === "instagram") continue; // lead-intel stays internal — never staged
    if (e.isDirectory()) copyTree(a, b);
    else writeFileSync(b, readFileSync(a));
  }
}

if (targeted) {
  for (const slug of only) {
    rmSync(join(OUT, slug), { recursive: true, force: true });
    copyTree(join(SRC, slug), join(OUT, slug));
  }
} else {
  for (const { slug } of sites) {
    copyTree(join(SRC, slug), join(OUT, slug));
  }
}

const ROUTER = `/**
 * aside-sites edge router — GENERATED by scripts/aside-build.mjs. Do not edit.
 *
 * Independent fleet router: serves ONLY the ${sites.length} aside business sites at
 * their former *.${APEX} subdomains. This project has no relationship to the
 * nanonetes platform — the apex, www, and every unmapped host get the 404
 * page, never brand content, never a redirect into the platform.
 */
const APEX = ${JSON.stringify(APEX)};
const SITES = ${JSON.stringify(Object.fromEntries(sites.map((s) => [s.sub, s.slug] as [string, string])), null, 0)};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const host = (request.headers.get("host") || "").toLowerCase().split(":")[0];

    const suffix = "." + APEX;
    const label = host.endsWith(suffix) ? host.slice(0, -suffix.length) : null;
    const slug = label && !label.includes(".") && SITES[label] ? SITES[label] : null;

    const notFound = async () => {
      const page = await env.ASSETS.fetch(new Request(new URL("/404.html", url.origin), request));
      return new Response(page.body, { status: 404, headers: page.headers });
    };

    if (!slug) return notFound();

    const rewritten = new URL(request.url);
    rewritten.pathname = "/" + slug + (url.pathname === "/" ? "/" : url.pathname);
    const response = await env.ASSETS.fetch(new Request(rewritten, request));
    if (response.status !== 404) return response;
    return notFound();
  },
};
`;
writeFileSync(join(OUT, "_worker.js"), ROUTER);

writeFileSync(
  join(OUT, "404.html"),
  `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Page not found</title>
<style>
  body { margin: 0; min-height: 100vh; display: grid; place-items: center;
         font-family: Georgia, "Times New Roman", serif; background: #101014; color: #edeDF1; }
  main { text-align: center; padding: 2rem; }
  h1 { font-size: 1.6rem; font-weight: 400; margin: 0 0 .5rem; }
  p { opacity: .65; margin: 0; }
</style>
</head>
<body>
<main>
  <h1>Page not found</h1>
  <p>Check the address and try again.</p>
</main>
</body>
</html>
`,
);

const files: string[] = [];
(function walk(dir: string): void {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else files.push(p);
  }
})(OUT);

console.log(`aside-build: staged ${targeted ? `${only.size} of ${sites.length} sites (targeted ship: ${[...only].join(", ")})` : `${sites.length} sites (full)`}, ${files.length} files -> ${OUT}`);
