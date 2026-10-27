// aside-catalog/page.ts — the page renderer (S of SOLID round 2): the domain stylesheet, the nav links, and the full-site assembly (renderSite).

import { br } from "./text.ts";
import { digits } from "./text.ts";
import { esc } from "./text.ts";
import { grp } from "./text.ts";
import { initials } from "./text.ts";
import { buildProps } from "./copy.ts";
import type { DomainDef, IGAssets, IGProfile, Lead, SiteProps } from "./types.ts";
import { domainById } from "./registry.ts";
import { igForLead } from "./igdata.ts";
import { PLACEHOLDERS } from "./copy.ts";
// ---------- render ----------
const igFor = (lead: Lead, ig: Record<string, IGProfile>): IGAssets | undefined => igForLead(lead, ig);

/** the ornament scenes — pure SVG per world, derived from the domain */
const HERO_ORNAMENT: Record<string, string> = {
  beauty: "arch", interiors: "grid", wellness: "sun", coaching: "sun",
  bakes: "waves", estates: "grid", atelier: "arch", education: "grid", pets: "sun",
};
const ORNAMENT_SVG: Record<string, string> = {
  arch: `<svg viewBox="0 0 400 500" style="position:absolute;right:4%;top:10%;width:min(36%,320px);opacity:.9" aria-hidden="true"><path d="M200 40 C 90 40 40 140 40 250 L 40 460 L 360 460 L 360 250 C 360 140 310 40 200 40 Z" fill="none" stroke="var(--accent)" stroke-width="1.5" opacity=".5"/><path d="M200 80 C 120 80 80 160 80 255 L 80 460" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".3"/><circle cx="200" cy="190" r="52" fill="var(--accent)" opacity=".1"/><circle cx="200" cy="190" r="26" fill="var(--accent)" opacity=".16"/></svg>`,
  sun: `<svg viewBox="0 0 300 300" style="position:absolute;right:6%;top:8%;width:min(30%,240px)" aria-hidden="true"><circle cx="150" cy="150" r="70" fill="var(--accent)" opacity=".12"/><circle cx="150" cy="150" r="46" fill="var(--accent)" opacity=".18"/><line x1="150" y1="14" x2="150" y2="46" stroke="var(--accent)" stroke-width="1.2" opacity=".35"/><line x1="150" y1="254" x2="150" y2="286" stroke="var(--accent)" stroke-width="1.2" opacity=".35"/><line x1="14" y1="150" x2="46" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".35"/><line x1="254" y1="150" x2="286" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".35"/><line x1="54" y1="54" x2="77" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".35"/><line x1="223" y1="223" x2="246" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".35"/><line x1="246" y1="54" x2="223" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".35"/><line x1="77" y1="223" x2="54" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".35"/></svg>`,
  waves: `<svg viewBox="0 0 600 240" style="position:absolute;left:0;bottom:0;width:100%;opacity:.5" aria-hidden="true" preserveAspectRatio="none"><path d="M0 160 C 100 100 200 220 300 160 C 400 100 500 220 600 160 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".07"/><path d="M0 190 C 100 130 200 250 300 190 C 400 130 500 250 600 190 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".1"/><path d="M0 120 C 100 60 200 180 300 120 C 400 60 500 180 600 120" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".28"/></svg>`,
  grid: `<svg viewBox="0 0 400 400" style="position:absolute;right:4%;top:8%;width:min(32%,280px);opacity:.5" aria-hidden="true"><line x1="0" y1="0" x2="0" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".22"/><line x1="70" y1="0" x2="70" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".22"/><line x1="140" y1="0" x2="140" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".22"/><line x1="210" y1="0" x2="210" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".22"/><line x1="280" y1="0" x2="280" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".22"/><line x1="350" y1="0" x2="350" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".22"/><line x1="0" y1="70" x2="400" y2="70" stroke="var(--accent)" stroke-width=".6" opacity=".22"/><line x1="0" y1="140" x2="400" y2="140" stroke="var(--accent)" stroke-width=".6" opacity=".22"/><line x1="0" y1="210" x2="400" y2="210" stroke="var(--accent)" stroke-width=".6" opacity=".22"/><line x1="0" y1="280" x2="400" y2="280" stroke="var(--accent)" stroke-width=".6" opacity=".22"/><line x1="0" y1="350" x2="400" y2="350" stroke="var(--accent)" stroke-width=".6" opacity=".22"/><circle cx="210" cy="210" r="90" fill="none" stroke="var(--accent)" stroke-width="1.4" opacity=".45"/><circle cx="210" cy="210" r="60" fill="var(--accent)" opacity=".07"/></svg>`,
};

const SUN = `<svg class="ic-sun" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.4"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M19.1 4.9l-1.7 1.7M6.6 17.4l1.7 1.7"/></svg>`;
const MOON = `<svg class="ic-moon" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.6 14.2A8.6 8.6 0 0 1 9.8 3.4a8.6 8.6 0 1 0 10.8 10.8Z"/></svg>`;

function css(d: DomainDef, slug: string): string {
  const L = d.tokens.light, D = d.tokens.dark;
  return `:root{
    color-scheme:light;
    --paper:${L.paper};--ink:${L.ink};--soft:${L.soft};--accent:${L.accent};--accent-soft:${L.accentSoft};--line:${L.line};--card:${L.card};
    --display:${d.tokens.display};--body:${d.tokens.body};--label:${d.tokens.label};
  }
  [data-theme="dark"]{color-scheme:dark;
    --paper:${D.paper};--ink:${D.ink};--soft:${D.soft};--accent:${D.accent};--accent-soft:${D.accentSoft};--line:${D.line};--card:${D.card};
  }
  @media (prefers-color-scheme:dark){:root:not([data-theme="light"]){color-scheme:dark;
    --paper:${D.paper};--ink:${D.ink};--soft:${D.soft};--accent:${D.accent};--accent-soft:${D.accentSoft};--line:${D.line};--card:${D.card};
  }}
  *{box-sizing:border-box}
  body{margin:0;background:var(--paper);color:var(--ink);font:17.5px/1.78 var(--body);-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
  h1,h2,h3{font-family:var(--display);font-weight:400;line-height:1.12;margin:0;letter-spacing:-.01em}
  h2{font-size:clamp(1.7rem,4vw,2.3rem)}
  a{color:var(--accent);text-underline-offset:3px;text-decoration-thickness:1px;transition:color .2s}
  a:hover{color:var(--ink)}
  ::selection{background:var(--accent-soft)}
  :focus-visible{outline:2px solid var(--accent);outline-offset:3px}
  section{scroll-margin-top:24px}
  @media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
  .skip-link{position:absolute;inset-inline-start:-999px}
  .skip-link:focus{inset-inline-start:12px;inset-block-start:8px;background:var(--paper);padding:6px 10px;z-index:20}
  .site-head{max-width:800px;margin-inline:auto;padding:24px 20px 14px;display:flex;align-items:baseline;justify-content:space-between;gap:12px;border-bottom:1px solid var(--line)}
  .head-mark{margin:0;font-family:var(--label);font-size:12.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--soft)}
  .head-nav{margin-inline-start:auto;display:flex;gap:2px;overflow-x:auto;scrollbar-width:none}
  .head-nav::-webkit-scrollbar{display:none}
  .head-nav a{padding:6px 8px;font-family:var(--label);font-size:.72rem;letter-spacing:.09em;text-transform:uppercase;text-decoration:none;color:var(--soft);white-space:nowrap}
  .head-nav a:hover{color:var(--accent)}
  .theme-toggle{display:grid;place-items:center;width:34px;height:34px;background:none;border:1px solid var(--line);border-radius:50%;color:var(--soft);cursor:pointer;transition:color .2s,border-color .2s}
  .theme-toggle:hover{color:var(--accent);border-color:var(--accent)}
  [data-theme="dark"] .ic-sun{display:none}
  :not([data-theme="dark"]) .ic-moon{display:none}
  @media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .ic-sun{display:none}:root:not([data-theme="light"]) .ic-moon{display:block}}
  .page-main{max-width:800px;margin-inline:auto;padding:0 20px}
  .hero{display:grid;grid-template-columns:1.06fr .94fr;gap:clamp(32px,5.5vw,64px);align-items:center;padding:clamp(56px,10vh,104px) 0 clamp(44px,7vh,72px);position:relative;overflow:hidden;background:radial-gradient(ellipse 80% 60% at 85% 10%,var(--accent-soft) 0%,transparent 60%),radial-gradient(ellipse 60% 50% at 10% 90%,var(--accent-soft) 0%,transparent 55%)}
  .hero-art{position:absolute;inset:0;pointer-events:none;z-index:0}
  .hero-text{position:relative;z-index:1}
  .hero-eyebrow{margin:0 0 16px;font-family:var(--label);font-size:11.5px;letter-spacing:.28em;text-transform:uppercase;color:var(--accent)}
  .hero h1{font-size:clamp(2.3rem,5.6vw,3.5rem);margin-bottom:14px}
  .hero-headline{margin:0 0 10px;font-family:var(--display);font-style:italic;font-size:clamp(1.12rem,2vw,1.35rem);color:var(--ink)}
  .hero-lede{margin:0 0 10px;color:var(--soft);max-width:46ch}
  .hero-place{margin:0;font-family:var(--label);font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:var(--soft)}
  .hero-plate{margin:0;position:relative}
  .hero-plate::before{content:"";position:absolute;inset:14px -14px -14px 14px;border:1px solid var(--accent-soft);border-radius:200px 200px 4px 4px;z-index:-1}
  .hero-plate img,.plate-arch{width:100%;aspect-ratio:4/5;object-fit:cover;display:grid;place-items:center;border-radius:200px 200px 4px 4px;border:1px solid var(--line);box-shadow:0 1px 2px rgba(0,0,0,.06),0 18px 50px -24px rgba(0,0,0,.25);background:
    radial-gradient(120% 86% at 50% 0%,var(--accent-soft) 0%,transparent 60%),var(--card);position:relative}
  .hero-plate img{height:auto}
  .plate-arch::after{content:"";position:absolute;inset:13px;border:1px solid var(--accent-soft);border-radius:200px 200px 2px 2px;pointer-events:none}
  .plate-mono{font-family:var(--display);font-size:clamp(3rem,5vw,4.2rem);letter-spacing:.14em;color:var(--accent);transform:translateY(8px)}
  .band{padding:clamp(40px,6.5vh,64px) 0;border-top:1px solid var(--line)}
  .band-title{display:flex;align-items:center;gap:14px;margin-bottom:20px}
  .band-title::before{content:"";width:9px;height:9px;transform:rotate(45deg);background:var(--accent);opacity:.55;flex:0 0 auto;border-radius:1px}
  .band-title::after{content:"";height:1px;flex:0 0 44px;background:var(--accent-soft)}
  .band{background:linear-gradient(180deg,transparent 0%,var(--accent-soft) 340%,transparent 100%)}
  .proof-row{display:flex;align-items:baseline;gap:16px;padding:14px 0;border-bottom:1px solid var(--line)}
  .proof-row strong{font-family:var(--display);font-weight:400;font-size:clamp(1.9rem,3.6vw,2.6rem);line-height:1;letter-spacing:-.01em;min-width:3.2ch}
  .proof-row span{font-family:var(--label);font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--soft)}
  .story h3{font-family:var(--label);font-size:.78rem;letter-spacing:.2em;text-transform:uppercase;color:var(--accent);margin:26px 0 8px}
  .story h3:first-of-type{margin-top:0}
  .story p{margin:0 0 14px}
  .ledger{margin:22px 0 0;display:grid;gap:0}
  .ledger dt{font-family:var(--label);font-size:.72rem;letter-spacing:.2em;text-transform:uppercase;color:var(--accent);padding-top:16px}
  .ledger dd{margin:6px 0 0;color:var(--ink);border-bottom:1px solid var(--line);padding-bottom:16px}
  #grid{container-type:inline-size}
  .reel-grid{display:grid;gap:18px}
  @container (min-width:560px){.reel-grid{grid-template-columns:repeat(2,1fr)}}
  .reel{margin:0}
  .reel video{width:100%;aspect-ratio:4/5;object-fit:cover;display:block;border-radius:4px;border:1px solid var(--line);background:var(--card)}
  .reel figcaption{margin-top:8px;font-family:var(--label);font-size:11.5px;letter-spacing:.12em;color:var(--soft)}
  .reel-quote{margin:22px 0 0}
  .reel-quote blockquote{margin:0 0 6px;font-style:italic;font-size:1.05rem}
  .reel-quote figcaption{font-family:var(--label);font-size:11.5px;letter-spacing:.12em;color:var(--soft)}
  .approach p{color:var(--soft);margin:0 0 12px}
  .book-form{margin-top:24px;display:grid;gap:16px;max-width:520px}
  .form-label{font-family:var(--label);font-size:.72rem;letter-spacing:.18em;text-transform:uppercase;color:var(--soft)}
  .form-field{width:100%;margin-top:6px;padding:10px 2px;font:inherit;color:var(--ink);background:transparent;border:none;border-bottom:1px solid var(--line);transition:border-color .25s}
  .form-field:focus{outline:none;border-bottom-color:var(--accent);box-shadow:0 1px 0 var(--accent)}
  .form-error{min-height:1.2em;font-size:.85rem;color:#b0483a}
  .form-submit{justify-self:start;margin-top:4px;padding:12px 28px;font:inherit;font-size:15px;color:var(--paper);background:var(--accent);border:1px solid var(--accent);border-radius:100px;cursor:pointer;transition:transform .25s,box-shadow .25s}
  .form-submit:hover{transform:translateY(-2px);box-shadow:0 12px 30px -10px var(--accent-soft)}
  .book-alt{color:var(--soft);font-size:.95rem}
  .site-foot{max-width:800px;margin-inline:auto;padding:34px 20px 52px;border-top:1px solid var(--line);color:var(--soft);font-size:13.5px}
  .foot-mark{margin:0 0 10px}
  .foot-links{margin:0 0 8px}
  .foot-note{margin:0;font-size:12.5px;opacity:.85}
  @media (max-width:640px){.hero{grid-template-columns:1fr}.hero-plate{max-width:340px}}`;
}

function navLinks(props: SiteProps, d: DomainDef): string {
  const have = new Set<string>();
  const secs: Array<[string, string]> = [];
  if (props.followers != null) secs.push(["proof", d.sections[1]!.label]);
  secs.push(["story", d.sections[2]!.label]);
  secs.push(["services", d.sections[3]!.label]);
  if (props.reels.length > 0 || props.quotes.length > 0) secs.push(["grid", d.sections[4]!.label]);
  secs.push(["approach", "How we work"]);
  secs.push(["contact", d.sections[5]!.label]);
  for (const [id, label] of secs) {
    if (have.has(id)) continue;
    have.add(id);
  }
  return secs.map(([id, label]) => `    <a href="#${id}">${esc(label)}</a>`).join("\n");
}

export const renderSite = Object.assign(
function renderSiteImpl(props: SiteProps): string {  const d = domainById(props.domain);
  if (!d) throw new Error(`unknown domain ${props.domain}`);
  const L = d.tokens.light;
  const phoneDigits = digits(props.phone);
  const ig = props.igHandle;
  const hasProof = props.followers != null;
  const hasGrid = props.reels.length > 0 || props.quotes.length > 0;
  const title = `${props.name} — ${d.label} · ${props.city}`;
  const description = `${props.headline} ${props.lede}`;
  const favicon = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='${encodeURIComponent(L.ink)}'/%3E%3Ctext x='32' y='42' font-family='Georgia,serif' font-size='28' fill='${encodeURIComponent(L.paper)}' text-anchor='middle'%3E${initials(props.name)}%3C/text%3E%3C/svg%3E`;
  const sections: string[] = [];

  // hero
  const plate = props.pic
    ? `      <img class="hero-pic" src="${esc(props.pic)}" alt="${esc(props.name + " — " + props.niche)}" width="796" height="995" loading="eager" decoding="async">`
    : `      <div class="plate-arch"><span class="plate-mono">${initials(props.name)}</span></div>`;
  const ornament = ORNAMENT_SVG[HERO_ORNAMENT[props.domain] ?? "arch"] ?? "";
  sections.push(`  <section class="hero" id="hero" aria-labelledby="hero-h">
    <div class="hero-art">${ornament}</div>
    <div class="hero-text">
      <p class="hero-eyebrow">${esc(props.niche)}</p>
      <h1 id="hero-h">${esc(props.name)}</h1>
      <p class="hero-headline">${esc(props.headline)}</p>
      <p class="hero-lede">${esc(props.lede)}</p>
      <p class="hero-place">${esc(props.city)}</p>
    </div>
    <figure class="hero-plate">
${plate}
    </figure>
  </section>`);

  if (hasProof) {
    sections.push(`  <section class="band proof" id="proof" aria-labelledby="proof-h">
    <h2 id="proof-h" class="band-title">${esc(d.sections[1]!.label)}</h2>
    <p class="proof-row"><strong>${grp(props.followers!)}</strong><span>people follow the work on Instagram</span></p>${props.reelsCount ? `
    <p class="proof-row"><strong>${grp(props.reelsCount)}</strong><span>reels published</span></p>` : ""}
  </section>`);
  }

  sections.push(`  <section class="band story" id="story" aria-labelledby="story-h">
    <h2 id="story-h" class="band-title">${esc(d.sections[2]!.label)}</h2>
${props.story.map((c, i) => `${c.heading === d.sections[2]!.label && i === 0 ? "" : `    <h3>${esc(c.heading)}</h3>\n`}${c.lines.map((l) => `    <p>${esc(l)}</p>`).join("\n")}`).join("\n")}
  </section>`);

  sections.push(`  <section class="band services" id="services" aria-labelledby="services-h">
    <h2 id="services-h" class="band-title">${esc(d.sections[3]!.label)}</h2>
    <dl class="ledger">
${props.services.map((s) => `      <dt>${esc(s.name)}</dt>\n${s.lines.map((l) => `      <dd>${esc(l)}</dd>`).join("\n")}`).join("\n")}
    </dl>
  </section>`);

  if (hasGrid) {
    const vids = props.reels.map((src, i) => `      <figure class="reel">
        <video controls muted playsinline preload="metadata" aria-label="${esc(props.reelLabels?.[i] || `Reel ${i + 1} from ${props.name}`)}">
          <source src="${esc(src)}" type="video/mp4">
        </video>
      </figure>`);
    const qs = props.quotes.map((q) => `      <figure class="reel-quote">
        <blockquote><p>${br(q.text)}</p></blockquote>
        <figcaption>&#9825; ${grp(q.likes)} &middot; ${esc(q.when)}${ig ? ` &middot; @${esc(ig)}` : ""}</figcaption>
      </figure>`);
    sections.push(`  <section class="band grid" id="grid" aria-labelledby="grid-h">
    <h2 id="grid-h" class="band-title">${esc(d.sections[4]!.label)}</h2>
    <div class="reel-grid">
${vids.join("\n")}
    </div>
${qs.join("\n")}
  </section>`);
  }

  sections.push(`  <section class="band approach" id="approach" aria-labelledby="approach-h">
    <h2 id="approach-h" class="band-title">How we work</h2>
${props.approach.map((l) => `    <p>${esc(l)}</p>`).join("\n")}
  </section>`);

  sections.push(`  <section class="band contact" id="contact" aria-labelledby="contact-h">
    <h2 id="contact-h" class="band-title">${esc(d.sections[5]!.label)}</h2>
    <p>${esc(props.contactNote)}</p>
    <form class="book-form" id="book-form" novalidate>
      <label class="form-label" for="book-name">Your name</label>
      <input class="form-field" id="book-name" name="name" type="text" autocomplete="name" aria-describedby="book-error" required>
      <label class="form-label" for="book-need">What do you need</label>
      <input class="form-field" id="book-need" name="need" type="text" aria-describedby="book-error" required placeholder="${esc(PLACEHOLDERS[props.domain] ?? "a line about what you need…")}">
      <label class="form-label" for="book-when">When</label>
      <input class="form-field" id="book-when" name="when" type="text" placeholder="dates, timings&hellip;">
      <output class="form-error" id="book-error" role="alert"></output>
      <button class="form-submit" type="submit">${esc(props.cta)}</button>
    </form>
    <p class="book-alt">Prefer to write directly? <a href="https://wa.me/${phoneDigits}">WhatsApp ${esc(props.name)}</a>.</p>
  </section>`);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="${L.paper}">
<link rel="icon" href="${favicon}">
<style>
${css(d, props.slug)}
</style>
</head>
<body data-domain="${props.domain}">

<a class="skip-link" href="#hero">Skip to content</a>

<header class="site-head">
  <p class="head-mark">${esc(props.name)}</p>
  <nav class="head-nav" aria-label="Sections">
${navLinks(props, d)}
  </nav>
  <button class="theme-toggle" id="theme-toggle" type="button" aria-label="Switch light or dark theme">
    ${SUN}
    ${MOON}
  </button>
</header>

<main class="page-main">

${sections.join("\n\n")}

</main>

<footer class="site-foot">
  <p class="foot-mark">${esc(props.name)} &middot; ${esc(props.niche)} &middot; ${esc(props.city)}</p>
  <p class="foot-links">WhatsApp <a class="foot-tel" href="https://wa.me/${phoneDigits}">${esc(props.phone)}</a>${ig ? ` &middot; <a class="foot-ig" href="https://www.instagram.com/${esc(ig)}/">@${esc(ig)}</a>` : ""}</p>
</footer>

<script>
(function () {
  var k = "${props.name}-theme";
  function apply(t) { document.documentElement.setAttribute("data-theme", t); }
  var saved = null;
  try { saved = localStorage.getItem(k); } catch (e) {}
  apply(saved || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function (e) {
    var s = null; try { s = localStorage.getItem(k); } catch (err) {}
    if (!s) apply(e.matches ? "dark" : "light");
  });
  var btn = document.getElementById("theme-toggle");
  btn && btn.addEventListener("click", function () {
    var cur = document.documentElement.getAttribute("data-theme") ||
      (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    var next = cur === "dark" ? "light" : "dark";
    apply(next);
    try { localStorage.setItem(k, next); } catch (e) {}
  });
})();
</script>
<script>
(function () {
  var PHONE = "${phoneDigits}";
  var form = document.getElementById("book-form");
  if (!form) return;
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = (form.elements.name.value || "").trim();
    var need = (form.elements.need.value || "").trim();
    var when = (form.elements.when.value || "").trim();
    var err = document.getElementById("book-error");
    if (!name || !need) { err.textContent = "Two things, please — your name and what you need."; return; }
    err.textContent = "";
    var msg = "Hi ${esc(props.name).replace(/'/g, "\\'")} — I'm " + name + ". " + need + (when ? " (" + when + ")" : "");
    window.open("https://wa.me/" + PHONE + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
  });
})();
</script>
</body>
</html>
`;
}, { props: buildProps });

