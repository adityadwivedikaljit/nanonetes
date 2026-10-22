#!/usr/bin/env -S deno run --allow-net=openrouter.ai --allow-read=.,.. --allow-env
/**
 * THE SECOND OPINION — an independent model reads a generated site and
 * judges it against the premium rubric. The CEO's law: actually verify
 * everything; decisions get an outside voice, not just the author's.
 *
 *   Models: default google/gemini-2.5-flash (long-context reviewer); inception/mercury-3 answers short pulses only. --allow-net=openrouter.ai --allow-read=.,.. --allow-env \
 *     scripts/aside-catalog/ai-verify.ts <site-dir-or-index.html> [model]
 *
 * Token hygiene: the key lives in env only — never in the repo.
 */
const KEY = Deno.env.get("OPENROUTER_API_KEY");
if (!KEY) {
  console.error("OPENROUTER_API_KEY missing — source the env file first");
  Deno.exit(2);
}

const target = Deno.args[0];
const model = Deno.args[1] ?? "google/gemini-2.5-flash";
if (!target) {
  console.error("usage: ai-verify.ts <index.html path> [model]");
  Deno.exit(2);
}

let path = target;
const bare = target.replace(/^aside\//, "");
if (!path.endsWith(".html")) path = new URL(`aside/${bare}/index.html`, `file://${Deno.cwd()}/`).pathname;
const html = Deno.readTextFileSync(path);

const rubric = `You are a merciless design reviewer. Below is a complete, single-file marketing website for a small business. Judge it against this rubric and answer with ONLY a JSON object (no markdown fence):

{"premium": <1-10 overall premium-editorial quality>,
 "typography": <1-10>, "composition": <1-10>, "copy": <1-10>, "a11y": <1-10>,
 "defects": ["<specific, actionable defect>", ...],
 "placeholders": <true if any placeholder/lorem/TODO text is present>,
 "verdict": "<one sentence, blunt>"}

Rubric: semantic HTML (sections/figure/dl, minimal divs), one h1, real copy (no filler), a designed stat/proof treatment, working nav anchors, labelled form fields, muted videos with labels, dark+light theme support, offline capability (no external fonts/CDN). Premium means: would a design lead at a top studio ship this to a paying client? Deduct for: generic template feel, cramped spacing, weak type scale, broken hierarchy, any placeholder text.

WEBSITE HTML (truncated to the first 38000 bytes):
${html.slice(0, 38000)}`;

const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
  method: "POST",
  headers: {
    "Authorization": `Bearer ${KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model,
    messages: [{ role: "user", content: rubric }],
    temperature: 0.2,
    max_tokens: 900,
  }),
});
if (!res.ok) {
  console.error(`OpenRouter ${res.status}: ${(await res.text()).slice(0, 300)}`);
  Deno.exit(1);
}
const data = await res.json() as { choices?: Array<{ message?: { content?: string } }> };
const text = data.choices?.[0]?.message?.content ?? "";
const json = text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
try {
  console.log(JSON.stringify(JSON.parse(json), null, 1));
} catch {
  console.log(text.slice(0, 1200));
}
