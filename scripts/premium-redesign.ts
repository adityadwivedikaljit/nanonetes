#!/usr/bin/env -S deno run --allow-read=/home/kaljit/dev/workspace --allow-write=/home/kaljit/dev/workspace
// premium-redesign.ts — the aside fleet's PREMIUM LIFT (the CEO's "level that
// quality" round).
//
// WHAT IT DOES: a deterministic, idempotent restyle of an anushka-family site:
//   1. REPLACES the <style> block with the premium editorial grammar (tokens
//      preserved verbatim — every custom property the site defines is carried).
//   2. INSERTS the hero veil (a decorative layer — extractor-blind, no <p>).
//   3. REPLACES the bare footer with the contact strip, derived FROM THE SITE'S
//      OWN BYTES: name (brand <strong>), city (kicker), WhatsApp (wa.me),
//      IG handle (instagram/<dir>), host (© line).
//   4. The © line is preserved byte-for-byte.
//
// THE LAWS: every engine anchor (brand-mark / strong / small.mono / kicker /
// h1 / lede / facts / h2 ids / wa.me links) stays byte-identical — the
// round-trip law is re-gated by the fleet test after each lift. Idempotent:
// a site already carrying the veil marker is reported and skipped.

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const MARK = 'class="hero-veil"';

const NOISE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E";

function premiumCss(tokens: string): string {
  return `@layer base {
  :root { color-scheme: dark; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html { scroll-behavior: smooth; }
  body {
    background: var(--bg); color: var(--ink);
    font-family: var(--body), system-ui, sans-serif;
    font-size: 17px; line-height: 1.7;
    -webkit-font-smoothing: antialiased;
    min-height: 100svh;
    isolation: isolate;
  }
  ::selection { background: color-mix(in srgb, var(--accent) 26%, transparent); }
  :focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; border-radius: 2px; }
  a { color: inherit; text-decoration: none; }
  :root {
${tokens}    --rule: color-mix(in srgb, var(--ink) 12%, transparent);
    --card: color-mix(in srgb, var(--surface) 70%, transparent);
    --display: var(--dsp, "Literata"), Georgia, serif;
  }
  body::after { /* the grain */
    content: ""; position: fixed; inset: 0; z-index: 70; pointer-events: none; opacity: .05;
    background-image: url("${NOISE}");
  }
}
@layer layout {
  header.site {
    position: sticky; top: 0; z-index: 40;
    display: flex; align-items: center; justify-content: space-between; gap: 14px;
    max-width: 1160px; margin: 0 auto; padding: 16px 28px;
    background: color-mix(in srgb, var(--bg) 76%, transparent);
    backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
    border-bottom: 1px solid var(--rule);
  }
  .brand { display: flex; align-items: center; gap: 12px; }
  .brand-mark {
    display: grid; place-items: center; width: 44px; height: 44px;
    border: 1px solid color-mix(in srgb, var(--accent) 55%, transparent);
    border-radius: 4px; font-family: var(--display); font-weight: 600; letter-spacing: .04em;
    color: var(--accent); background: color-mix(in srgb, var(--accent) 8%, transparent);
  }
  .site-nav { display: flex; gap: 26px; }
  .site-nav a { position: relative; font-size: 14px; letter-spacing: .05em; color: var(--soft); padding: 4px 0; transition: color .25s; }
  .site-nav a:hover { color: var(--ink); }
  .site-nav a::after { content: ""; position: absolute; left: 0; right: 100%; bottom: 0; height: 1px; background: var(--accent); transition: right .3s; }
  .site-nav a:hover::after { right: 0; }
  main { max-width: 1160px; margin: 0 auto; padding: 0 28px; counter-reset: chapter; }
}
@layer chrome {
  .hero {
    position: relative; min-height: max(560px, calc(100svh - 120px));
    display: flex; flex-direction: column; justify-content: center;
    padding: 84px 0 108px;
  }
  .hero-veil {
    position: absolute; inset: -140px -240px auto; height: 560px; z-index: -1;
    background:
      radial-gradient(52% 62% at 16% 10%, color-mix(in srgb, var(--accent) 15%, transparent), transparent 70%),
      radial-gradient(44% 56% at 86% 26%, color-mix(in srgb, var(--fg) 8%, transparent), transparent 70%);
    filter: blur(12px);
  }
  .kicker {
    display: flex; align-items: center; gap: 12px;
    font-size: 12px; letter-spacing: .3em; text-transform: uppercase;
    color: var(--accent); margin-bottom: 26px;
  }
  .kicker::before { content: ""; width: 36px; height: 1px; background: var(--accent); }
  h1 {
    font-family: var(--display); font-weight: 500; line-height: 1.07;
    font-size: clamp(2.6rem, 6vw, 4.4rem); letter-spacing: -.015em;
    margin-bottom: 26px;
    background: linear-gradient(115deg, var(--ink) 30%, var(--soft));
    -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;
  }
  .lede { font-size: clamp(1.05rem, 1.6vw, 1.25rem); line-height: 1.75; color: var(--soft); max-width: 58ch; margin-bottom: 32px; }
  .facts {
    display: inline-flex; gap: 10px; align-items: center;
    padding: 8px 18px; border: 1px solid var(--rule); border-radius: 100px;
    font-size: 12px; letter-spacing: .08em; color: var(--soft);
    background: var(--card); margin-bottom: 28px; max-width: fit-content;
  }
  .actions { display: flex; gap: 12px; flex-wrap: wrap; }
  .btn {
    display: inline-flex; align-items: center;
    padding: 13px 26px; border-radius: 100px; font-size: 14.5px; letter-spacing: .02em;
    border: 1px solid var(--rule); color: var(--ink);
    transition: transform .25s, border-color .25s, box-shadow .25s;
  }
  .btn:hover { transform: translateY(-2px); border-color: var(--accent); }
  .btn.primary {
    background: var(--accent); border-color: var(--accent); font-weight: 600;
    color: color-mix(in srgb, var(--bg) 86%, #000);
  }
  .btn.primary:hover { box-shadow: 0 12px 36px -10px color-mix(in srgb, var(--accent) 55%, transparent); }
  /* the five chromes, premium-composed */
  .hero.centered { align-items: center; text-align: center; }
  .hero.centered .kicker, .hero.centered .actions { justify-content: center; }
  .hero.centered .facts { margin-inline: auto; }
  .hero.split { display: grid; grid-template-columns: 1.1fr .9fr; gap: 56px; align-items: center; }
  .hero.split .lede { margin-bottom: 0; }
  .hero.editorial { display: grid; gap: 30px; }
  .hero.ledger { display: grid; gap: 22px; border-left: 3px solid var(--accent); padding-left: 32px; }
  /* bands as numbered chapters */
  .band { position: relative; padding: 88px 0; border-top: 1px solid var(--rule); counter-increment: chapter; max-width: 860px; }
  .band h2 {
    font-family: var(--display); font-weight: 500;
    font-size: clamp(1.7rem, 3.2vw, 2.5rem); letter-spacing: -.01em;
    margin-bottom: 20px;
  }
  .band h2::before {
    content: "0" counter(chapter); display: block;
    font-size: 12px; letter-spacing: .3em; font-family: var(--body), system-ui, sans-serif;
    color: var(--accent); margin-bottom: 14px;
  }
  .band p { color: var(--soft); max-width: 62ch; margin-bottom: 16px; }
  .band .actions { margin-top: 20px; }
  /* the footer: a real contact strip */
  footer { border-top: 1px solid var(--rule); margin-top: 24px; }
  .foot-strip {
    max-width: 1160px; margin: 0 auto; padding: 60px 28px 44px;
    display: grid; grid-template-columns: 1.5fr 1fr 1fr; gap: 44px;
  }
  .foot-brand { font-family: var(--display); font-size: 1.5rem; letter-spacing: -.01em; line-height: 1.4; }
  .foot-mark {
    display: inline-grid; place-items: center; width: 40px; height: 40px; margin-right: 12px; vertical-align: middle;
    border: 1px solid color-mix(in srgb, var(--accent) 55%, transparent); border-radius: 4px;
    color: var(--accent); font-family: var(--display); font-weight: 600;
  }
  .foot-label { font-size: 11px; letter-spacing: .26em; text-transform: uppercase; color: var(--soft); margin-bottom: 14px; }
  .foot-col a { display: block; font-size: 14.5px; margin-bottom: 9px; color: var(--ink); transition: color .2s; }
  .foot-col a:hover { color: var(--accent); }
  .foot-copy { max-width: 1160px; margin: 0 auto; padding: 0 28px 30px; }
  @media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition: none !important; animation: none !important; } }
  @media (max-width: 760px) {
    .foot-strip { grid-template-columns: 1fr; gap: 30px; }
    .hero.split { grid-template-columns: 1fr; gap: 30px; }
    .site-nav { gap: 16px; }
  }
}
`;
}

function decode(s: string): string {
  return s.replaceAll("&#x27;", "'").replaceAll("&#39;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");
}

function lift(slug: string): string {
  const p = `${ROOT}/aside/${slug}/index.html`;
  let html = Deno.readTextFileSync(p);

  // tokens: EVERY custom property the site defines, carried verbatim
  const style = html.match(/<style[^>]*>([\s\S]*?)<\/style>/)?.[1] ?? "";
  const tokens = [...style.matchAll(/(--[a-z-]+):\s*[^;]+;/g)].map((m) => `    ${m[0]}`).join("\n");

  // data derived from the site's own bytes
  const name = decode(html.match(/<span><strong>([\s\S]*?)<\/strong><br>/)?.[1] ?? slug);
  const mark = decode(html.match(/<span class="brand-mark">([^<]*)<\/span>/)?.[1] ?? name.slice(0, 2));
  const kicker = decode(html.match(/<p class="kicker">([\s\S]*?)<\/p>/)?.[1] ?? "");
  const city = kicker.includes(" · ") ? kicker.split(" · ").slice(1).join(" · ").trim() : "";
  const wa = html.match(/wa\.me\/(\d{10,13})/)?.[1] ?? "";
  const host = html.match(/([a-z0-9-]+\.nanonetes\.com)/)?.[1] ?? `${slug}.nanonetes.com`;
  // the IG handle comes from the harvest's own folder (the HTML never mentions it)
  let igHandle = "";
  try {
    for (const e of Deno.readDirSync(`${ROOT}/aside/${slug}/instagram`)) {
      if (e.isDirectory) { igHandle = e.name.replace(/_$/, "").replaceAll("_", "."); break; }
    }
  } catch { /* no harvest */ }

  // 1) the style block
  html = html.replace(/<style[^>]*>[\s\S]*?<\/style>/, `<style>\n${premiumCss(tokens)}\n</style>`);

  // 2) the hero veil — idempotent: strip any existing veils, then insert one
  html = html.replace(/\s*<div class="hero-veil"[^>]*><\/div>/g, "");
  html = html.replace(/(<section class="hero[^"]*">\n)/, `$1      <div class="hero-veil" aria-hidden="true"></div>\n`);

  // 3) the footer strip — one whole-block splice, the © line preserved verbatim
  const copyLine = html.match(/<p class="mono" style="opacity:\.7">[\s\S]*?<\/p>/)?.[0] ?? "";
  const strip =
    `<div class="foot-strip">\n` +
    `    <div class="foot-brand"><span class="foot-mark">${mark}</span>${name}</div>\n` +
    `    <div class="foot-col">\n      <div class="foot-label">Reach</div>\n` +
    (wa ? `      <a href="https://wa.me/${wa}">WhatsApp — book directly</a>\n` : ``) +
    (igHandle && igHandle !== "undefined" ? `      <a href="https://instagram.com/${igHandle}" target="_blank" rel="noopener">@${igHandle}</a>\n` : ``) +
    `    </div>\n` +
    `    <div class="foot-col">\n      <div class="foot-label">Studio</div>\n` +
    (city ? `      <span class="mono foot-city">${city}</span>\n` : ``) +
    `      <span class="mono">By appointment</span>\n` +
    `    </div>\n` +
    `  </div>\n` +
    `  <div class="foot-copy">\n` +
    `    ${copyLine}\n` +
    `  </div>\n`;
  html = html.replace(/<footer>[\s\S]*?<\/footer>/, `<footer>\n  ${strip}</footer>`);

  Deno.writeTextFileSync(p, html);
  return `lifted (tokens ${tokens.split("\n").length}, city "${city}", wa ${wa}, ig @${igHandle})`;
}

const arg = Deno.args[0] ?? "anushka-s-kitchen";
if (arg === "--all") {
  const out: string[] = [];
  for (const e of Deno.readDirSync(`${ROOT}/aside`)) {
    if (!e.isDirectory) continue;
    const html = Deno.readTextFileSync(`${ROOT}/aside/${e.name}/index.html`);
    if (html.includes('class="brand-mark"') && html.includes('class="kicker"')) {
      out.push(`${e.name}: ${lift(e.name)}`);
    }
  }
  console.log(out.join("\n"));
} else {
  console.log(`${arg}: ${lift(arg)}`);
}
