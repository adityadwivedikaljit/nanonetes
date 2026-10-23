/**
 * THE CATALOG REGISTRY — the core eight, typed and tiered.
 *
 * Three citizens (navbar, hero, gallery) delegate to the proven definitions
 * in shared/components — their byte contracts are load-bearing and their
 * tests already gate them. Five are new: proof, story, ledger, feed, contact
 * wait — plus footer: the six bands the nine-worlds generator proved, here
 * formalized as citizens. Every render declares container-type: inline-size
 * (the container law, by construction) and carries data-component marks so
 * the ground-law validator can audit the page.
 */
import type { CitizenDef, CitizenProps, PropSpec } from "./types.ts";
import { navbarDefinition } from "../../components/navbar.ts";
import { heroDefinition } from "../../components/hero.ts";
import { galleryBandDefinition } from "../../components/gallery-band.ts";

const esc = (s: string) => s.split("&").join("&"+"amp;").split("<").join("&"+"lt;").split(">").join("&"+"gt;").split('"').join("&"+"quot;");
const unesc = (s: string) => s.split("&"+"quot;").join('"').split("&"+"lt;").join("<").split("&"+"gt;").join(">").split("&"+"amp;").join("&");
const grp = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/** the five named page tiers — the shared vocabulary, page level only */
export const MEDIA_TIERS = { xs: 480, sm: 768, md: 1024, lg: 1280, xl: 1536 } as const;

/** the shared spine: @layer + nesting + the container declaration (the doctrine) */
const spine = (kind: string, body: string): string =>
`<style>
@layer nn-${kind} {
  .nn-${kind} {
    container-type: inline-size;
    display: block;
    font-family: var(--body, Georgia, serif);
    color: var(--ink, inherit);
    & .band-title {
      display: flex;
      align-items: center;
      gap: 14px;
      margin: 0 0 20px;
      font-family: var(--display, Georgia, serif);
      font-weight: 400;
      font-size: clamp(1.7rem, 4vw, 2.3rem);
      line-height: 1.12;
      &::before { content: ""; width: 9px; height: 9px; transform: rotate(45deg); background: var(--accent, currentColor); opacity: .55; flex: 0 0 auto; border-radius: 1px; }
      &::after { content: ""; height: 1px; flex: 0 0 44px; background: var(--accent-soft, rgba(0,0,0,.15)); }
    }
    & { background: linear-gradient(180deg, transparent 0%, var(--accent-soft, transparent) 340%, transparent 100%); }
    @media (max-width: ${MEDIA_TIERS.xs}px) { & { padding-inline: 2px; } }
  }
}
@layer nn-${kind} {
${body}
}
</style>
<section class="nn-${kind}" data-component="${kind}">`;

const foot = (kind: string) => `</section>`;

const label = (t: string): string =>
`.nn-T .spec-label{font-family:var(--label,system-ui,sans-serif);font-size:.72rem;letter-spacing:.18em;text-transform:uppercase;color:var(--soft,rgba(0,0,0,.55))}`.replaceAll("T", t);

// ---------- proof: the stat strip ----------
const proofSpecs: PropSpec[] = [
  { name: "heading", tier: "recommended", type: "text", label: "Band title" },
  { name: "stats", tier: "recommended", type: "enum", label: "Stat rows", options: ["two", "three"] },
  { name: "numeralScale", tier: "advanced", type: "number", label: "Numeral size (rem)", range: [1.6, 3.4] },
];
const proof: CitizenDef = {
  kind: "proof",
  name: "Stats",
  variants: ["rows"],
  propSpecs: proofSpecs,
  defaults: () => ({ heading: "The practice", stats: [{ value: "8,145", label: "people follow the work" }, { value: "73", label: "reels published" }] }),
  render: (p) => {
    const d = p as { heading: string; stats: Array<{ value: string; label: string }>; numeralScale?: number };
    const rows = (d.stats ?? []).map((s) =>
      `    <p class="proof-row"><strong>${esc(s.value)}</strong><span>${esc(s.label)}</span></p>`).join("\n");
    return spine("proof", `.nn-proof {
  & .proof-row {
    display: flex;
    align-items: baseline;
    gap: 16px;
    padding: 14px 0;
    border-bottom: 1px solid var(--line, rgba(0,0,0,.12));
    margin: 0;
    & strong { font-weight: 400; font-size: clamp(1.9rem, 3.6vw, ${d.numeralScale ?? 2.6}rem); line-height: 1; min-width: 3.2ch; }
    & span { font-family: var(--label, system-ui, sans-serif); font-size: 11px; letter-spacing: .18em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.55)); }
  }
  /* a real :has: hover any row and the chapter marker takes the accent */
  &:has(.proof-row:hover) .band-title::after { background: var(--accent, currentColor); flex-basis: 72px; }
  @media (max-width: ${MEDIA_TIERS.xs}px) { & .proof-row { gap: 10px; } }
}`)
+ `\n  <h2 class="band-title">${esc(d.heading)}</h2>\n${rows}\n${foot("proof")}`;
  },
  extract: (html) => {
    const heading = unesc(html.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1] ?? "");
    const stats = [...html.matchAll(/<p class="proof-row"><strong>([^<]*)<\/strong><span>([^<]*)<\/span><\/p>/g)]
      .map((m) => ({ value: unesc(m[1] ?? ""), label: unesc(m[2] ?? "") }));
    return { heading, stats };
  },
};

// ---------- story: the chapters ----------
const storySpecs: PropSpec[] = [
  { name: "heading", tier: "recommended", type: "text", label: "Band title" },
  { name: "chapters", tier: "recommended", type: "longtext", label: "Chapters" },
  { name: "chapterMarker", tier: "advanced", type: "enum", label: "Chapter marker", options: ["tick", "none"] },
];
const story: CitizenDef = {
  kind: "story",
  name: "Text Section",
  variants: ["chapters"],
  propSpecs: storySpecs,
  defaults: () => ({ heading: "How we work", chapters: [{ heading: "The making", lines: ["A measured survey first.", "Nothing is bought before the plan is agreed on paper."] }] }),
  render: (p) => {
    const d = p as { heading: string; chapters: Array<{ heading: string; lines: string[] }>; chapterMarker?: string };
    const marker = d.chapterMarker === "none" ? "display:none" : `content:"";height:1px;flex:0 0 44px;background:var(--accent-soft,rgba(0,0,0,.15))`;
    const body = (d.chapters ?? []).map((c) =>
      `    <h3>${esc(c.heading)}</h3>\n${(c.lines ?? []).map((l) => `    <p>${esc(l)}</p>`).join("\n")}`).join("\n");
    return spine("story", `.nn-story {
  & .band-title {
    &::after { ${marker} }
    /* a real :has: a chapter heading directly after the title tightens the gap */
    &:has(+ h3) { margin-block-end: 12px; }
  }
  & h3 { font-family: var(--label, system-ui, sans-serif); font-size: .78rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); margin: 26px 0 8px; }
  & h3:first-of-type { margin-top: 0; }
  & p { margin: 0 0 14px; line-height: 1.72; }
}`)
+ `\n  <h2 class="band-title">${esc(d.heading)}</h2>\n${body}\n${foot("story")}`;
  },
  extract: (html) => {
    const heading = unesc(html.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1] ?? "");
    const chapters = [...html.matchAll(/<h3>([^<]*)<\/h3>\n((?:    <p>[^<]*<\/p>\n?)+)/g)].map((m) => ({
      heading: unesc(m[1] ?? ""),
      lines: [...(m[2] ?? "").matchAll(/<p>([^<]*)<\/p>/g)].map((x) => unesc(x[1] ?? "")),
    }));
    return { heading, chapters };
  },
};

// ---------- ledger: the services ----------
const ledgerSpecs: PropSpec[] = [
  { name: "heading", tier: "recommended", type: "text", label: "Band title" },
  { name: "items", tier: "recommended", type: "longtext", label: "Ledger entries" },
  { name: "accentEdge", tier: "advanced", type: "enum", label: "Entry edge", options: ["bottom", "left"], law: "laws-over-taste" },
];
const ledger: CitizenDef = {
  kind: "ledger",
  name: "Services List",
  variants: ["ledger"],
  propSpecs: ledgerSpecs,
  defaults: () => ({ heading: "What we take on", items: [{ name: "Full homes", line: "Concept to handover, one accountable team." }] }),
  render: (p) => {
    const d = p as { heading: string; items: Array<{ name: string; line: string }>; accentEdge?: string };
    const edge = d.accentEdge === "left"
      ? `.nn-ledger dt{border-inline-start:3px solid var(--accent,currentColor);padding-inline-start:10px}`
      : `.nn-ledger dd{border-bottom:1px solid var(--line,rgba(0,0,0,.12));padding-bottom:16px}`;
    const rows = (d.items ?? []).map((i) =>
      `      <dt>${esc(i.name)}</dt>\n      <dd>${esc(i.line)}</dd>`).join("\n");
    return spine("ledger", `.nn-ledger {
  margin: 22px 0 0;
  display: grid;
  & dt { font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); padding-top: 16px; transition: color .2s; }
  & dd { margin: 6px 0 0; }
  /* a real :has: hovering an entry returns its name to full ink */
  &:has(dd:hover) dt { color: var(--ink, currentColor); }
  ${edge}
}`)
+ `\n  <h2 class="band-title">${esc(d.heading)}</h2>\n    <dl class="ledger nn-ledger">\n${rows}\n    </dl>\n${foot("ledger")}`;
  },
  extract: (html) => {
    const heading = unesc(html.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1] ?? "");
    const items = [...html.matchAll(/<dt>([^<]*)<\/dt>\n      <dd>([^<]*)<\/dd>/g)]
      .map((m) => ({ name: unesc(m[1] ?? ""), line: unesc(m[2] ?? "") }));
    return { heading, items };
  },
};

// ---------- feed: the harvest band ----------
const feedSpecs: PropSpec[] = [
  { name: "heading", tier: "recommended", type: "text", label: "Band title" },
  { name: "reels", tier: "recommended", type: "longtext", label: "Reel paths" },
  { name: "quotes", tier: "recommended", type: "longtext", label: "Quotes" },
  { name: "columns", tier: "advanced", type: "number", label: "Grid columns", range: [1, 3] },
];
const feed: CitizenDef = {
  kind: "feed",
  name: "Gallery",
  variants: ["grid"],
  propSpecs: feedSpecs,
  defaults: () => ({ heading: "From the feed", reels: [], quotes: [{ text: "A caption worth reading, from the real feed.", likes: 12, when: "Jul 2026" }] }),
  render: (p) => {
    const d = p as { heading: string; reels?: string[]; reelLabels?: string[]; quotes?: Array<{ text: string; likes: number; when: string }>; columns?: number };
    const vids = (d.reels ?? []).map((src, i) =>
      `        <figure class="reel">\n          <video controls muted playsinline preload="metadata" aria-label="${esc(d.reelLabels?.[i] || `Reel ${i + 1}`)}">\n            <source src="${esc(src)}" type="video/mp4">\n          </video>\n        </figure>`).join("\n");
    const qs = (d.quotes ?? []).map((q) =>
      `      <figure class="reel-quote">\n        <blockquote><p>${esc(q.text)}</p></blockquote>\n        <figcaption>&#9825; ${grp(q.likes)} &middot; ${esc(q.when)}</figcaption>\n      </figure>`).join("\n");
    return spine("feed", `.nn-feed {
  & .reel-grid {
    display: grid;
    gap: 18px;
    grid-template-columns: repeat(${Math.min(Math.max(d.columns ?? 2, 1), 3)}, 1fr);
    @container (max-width: 559px) { & { grid-template-columns: 1fr; } }
    @media (max-width: ${MEDIA_TIERS.xs}px) { & { gap: 12px; } }
  }
  & .reel { margin: 0; }
  & video { width: 100%; aspect-ratio: 4/5; object-fit: cover; display: block; border-radius: 4px; border: 1px solid var(--line, rgba(0,0,0,.12)); background: var(--card, transparent); }
  & .reel-quote { margin: 22px 0 0; & blockquote { margin: 0 0 6px; font-style: italic; } & figcaption { font-family: var(--label, system-ui, sans-serif); font-size: 11.5px; letter-spacing: .12em; color: var(--soft, rgba(0,0,0,.55)); } }
}`)
+ `\n  <h2 class="band-title">${esc(d.heading)}</h2>\n  <div class="reel-grid">\n${vids}\n  </div>\n${qs}\n${foot("feed")}`;
  },
  extract: (html) => {
    const heading = unesc(html.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1] ?? "");
    const reels = [...html.matchAll(/<source src="([^"]+)" type="video\/mp4">/g)].map((m) => m[1] ?? "");
    const reelLabels = [...html.matchAll(/aria-label="([^"]*)">/g)].map((m) => unesc(m[1] ?? ""));
    const quotes = [...html.matchAll(/<blockquote><p>([\s\S]*?)<\/p><\/blockquote>\s*<figcaption>&#9825; ([\d,]+) &middot; ([^<&]+)<\/figcaption>/g)]
      .map((m) => ({ text: unesc((m[1] ?? "").replace(/<br\s*\/?>/g, "\n")), likes: Number((m[2] ?? "0").replace(/,/g, "")), when: (m[3] ?? "").trim() }));
    return { heading, reels, reelLabels, quotes };
  },
};

// ---------- contact: the quiet form ----------
const contactSpecs: PropSpec[] = [
  { name: "heading", tier: "recommended", type: "text", label: "Band title" },
  { name: "note", tier: "recommended", type: "longtext", label: "Intro note" },
  { name: "cta", tier: "recommended", type: "text", label: "Button text" },
  { name: "whatsapp", tier: "recommended", type: "text", label: "WhatsApp digits" },
  { name: "fieldStyle", tier: "advanced", type: "enum", label: "Field style", options: ["underline", "boxed"], law: "laws-over-taste" },
];
const contact: CitizenDef = {
  kind: "contact",
  name: "Contact Form",
  variants: ["form"],
  propSpecs: contactSpecs,
  defaults: () => ({ heading: "Say hello", note: "Write two lines — the reply comes the same day.", cta: "Say hello", whatsapp: "919876543210" }),
  render: (p) => {
    const d = p as { heading: string; note: string; cta: string; whatsapp: string; fieldStyle?: string };
    return spine("contact", `.nn-contact {
  & .book-form {
    display: grid;
    gap: 16px;
    max-width: 520px;
    margin-top: 24px;
    & .form-label { font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .18em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.55)); transition: color .2s; }
    & .form-field { width: 100%; margin-top: 6px; font: inherit; color: inherit; background: transparent; transition: border-color .25s; }
    & .form-field {
      ${d.fieldStyle === "boxed"
        ? "border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 6px; padding: 10px 12px;"
        : "border: none; border-bottom: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 0; padding: 10px 2px;"}
    }
    & .form-field:focus { outline: none; border-color: var(--accent, currentColor); box-shadow: 0 1px 0 var(--accent, currentColor); }
    /* a real :has: the label above the focused field takes the accent */
    & .form-label:has(+ .form-field:focus) { color: var(--accent, currentColor); }
    & .form-submit { justify-self: start; margin-top: 4px; padding: 12px 28px; font: inherit; font-size: 15px; color: var(--paper, #fff); background: var(--accent, #333); border: 1px solid var(--accent, currentColor); border-radius: 100px; cursor: pointer; }
  }
  & .book-alt { color: var(--soft, rgba(0,0,0,.55)); font-size: .95rem; }
}`)
+ `\n  <h2 class="band-title">${esc(d.heading)}</h2>\n    <p>${esc(d.note)}</p>\n    <form class="book-form" novalidate>\n      <label class="form-label" for="nn-contact-name">Your name</label>\n      <input class="form-field" id="nn-contact-name" name="name" type="text" aria-describedby="nn-contact-error" required>\n      <label class="form-label" for="nn-contact-need">What do you need</label>\n      <input class="form-field" id="nn-contact-need" name="need" type="text" aria-describedby="nn-contact-error" required>\n      <output class="form-error" id="nn-contact-error" role="alert"></output>\n      <button class="form-submit" type="submit">${esc(d.cta)}</button>\n    </form>\n    <p class="book-alt">Prefer to write directly? <a href="https://wa.me/${esc(d.whatsapp)}">WhatsApp us</a>.</p>\n${foot("contact")}`;
  },
  extract: (html) => ({
    heading: unesc(html.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1] ?? ""),
    note: unesc(html.match(/<\/h2>\s*<p>([^<]+)<\/p>/)?.[1] ?? ""),
    cta: unesc(html.match(/<button class="form-submit"[^>]*>([^<]+)<\/button>/)?.[1] ?? ""),
    whatsapp: html.match(/https:\/\/wa\.me\/(\d+)/)?.[1] ?? "",
  }),
};

// ---------- footer: the closing rule ----------
const footerSpecs: PropSpec[] = [
  { name: "mark", tier: "recommended", type: "text", label: "Footer mark" },
  { name: "phone", tier: "recommended", type: "text", label: "Phone" },
  { name: "igHandle", tier: "advanced", type: "text", label: "Instagram handle" },
];
const footer: CitizenDef = {
  kind: "footer",
  name: "Footer",
  variants: ["closing"],
  propSpecs: footerSpecs,
  defaults: () => ({ mark: "The Studio · The City", phone: "+91 98765 43210", igHandle: "thestudio" }),
  render: (p) => {
    const d = p as { mark: string; phone: string; igHandle?: string };
    const digits = d.phone.replace(/\D/g, "");
    const ig = d.igHandle ? ` &middot; <a class="foot-ig" href="https://www.instagram.com/${esc(d.igHandle)}/">@${esc(d.igHandle)}</a>` : "";
    return `<style>
.nn-footer{container-type:inline-size;display:block;border-top:1px solid var(--line,rgba(0,0,0,.15));padding:34px 20px 52px;color:var(--soft,rgba(0,0,0,.55));font-size:13.5px}
.nn-footer p{margin:0 0 8px}
.nn-footer a{color:inherit}
</style>
<footer class="nn-footer" data-component="footer">
  <p class="foot-mark">${esc(d.mark)}</p>
  <p class="foot-links">WhatsApp <a class="foot-tel" href="https://wa.me/${digits}">${esc(d.phone)}</a>${ig}</p>
</footer>`;
  },
  extract: (html) => ({
    mark: unesc(html.match(/class="foot-mark">([^<]*)<\/p>/)?.[1] ?? ""),
    phone: unesc(html.match(/class="foot-tel"[^>]*>([^<]+)<\/a>/)?.[1] ?? ""),
    igHandle: html.match(/class="foot-ig" href="https:\/\/www\.instagram\.com\/([^"/]+)\/">/)?.[1] ?? "",
  }),
};

// ---------- the three proven citizens, wrapped ----------
/** standalone dress for the navbar: the family bytes read tolerably outside
 * a full site stylesheet, without touching a byte of them */
const NAVBAR_STANDALONE = `<style>
[data-component="navbar"]{border-bottom:1px solid var(--line,rgba(0,0,0,.15));padding:14px 20px;display:flex;align-items:baseline;gap:14px}
[data-component="navbar"] .brand{text-decoration:none;font-family:var(--display,Georgia,serif);font-size:1.05rem}
[data-component="navbar"] .brand strong{font-weight:650}
[data-component="navbar"] nav{margin-inline-start:auto;display:flex;gap:10px}
[data-component="navbar"] nav a{text-decoration:none;font-family:var(--label,system-ui,sans-serif);font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;color:var(--soft,rgba(0,0,0,.6))}
[data-component="navbar"] nav a:hover{color:var(--accent,currentColor)}
</style>`;

/** the container law + the region mark, applied around delegated bytes */
const markAndType = (kind: string, inner: string): string =>
`<style>[data-component="${kind}"]{container-type:inline-size;display:block}</style>
<div data-component="${kind}">
${inner}
</div>`;

const wrap = (
  kind: string,
  name: string,
  variants: readonly string[],
  propSpecs: readonly PropSpec[],
  defaults: () => CitizenProps,
  def: { render: (p: never, v?: string) => string; extract: (html: string, slug: string) => unknown },
): CitizenDef => ({
  kind,
  name,
  variants,
  propSpecs,
  defaults,
  render: (p, v) => markAndType(kind, (def.render as (props: CitizenProps, variant?: string) => string)(p, v)),
  extract: (html) => (def.extract as (html: string, slug: string) => CitizenProps)(html, "catalog"),
});

const navbar: CitizenDef = (() => {
  const c = wrap("navbar", "Navigation", ["site", "stack"], [
    { name: "name", tier: "recommended", type: "text", label: "Business name" },
    { name: "links", tier: "recommended", type: "longtext", label: "Nav items" },
    { name: "craftUpper", tier: "advanced", type: "text", label: "Craft line (small caps)" },
  ], () => ({
    brandHref: "#top",
    mark: "AK",
    name: "Anushka's Kitchen",
    craftUpper: "LUXURY CAKES",
    navLabel: "Site",
    links: [{ label: "Story", href: "#story" }],
  }), navbarDefinition as unknown as Parameters<typeof wrap>[5]);
  const bare = c.render;
  c.render = (p, v) => NAVBAR_STANDALONE + bare(p, v);
  return c;
})();

/** the ornament scenes — pure SVG, themable, the graphics the pages were missing */
const ORNAMENTS: Record<string, string> = {
  arch: `<svg viewBox="0 0 400 500" style="right:4%;top:12%;width:min(38%,340px);opacity:.9" aria-hidden="true"><path d="M200 40 C 90 40 40 140 40 250 L 40 460 L 360 460 L 360 250 C 360 140 310 40 200 40 Z" fill="none" stroke="var(--accent)" stroke-width="1.5" opacity=".55"/><path d="M200 80 C 120 80 80 160 80 255 L 80 460" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".35"/><circle cx="200" cy="190" r="52" fill="var(--accent)" opacity=".12"/><circle cx="200" cy="190" r="26" fill="var(--accent)" opacity=".2"/></svg>`,
  sun: `<svg viewBox="0 0 300 300" style="right:6%;top:8%;width:min(30%,260px)" aria-hidden="true"><circle cx="150" cy="150" r="70" fill="var(--accent)" opacity=".14"/><circle cx="150" cy="150" r="46" fill="var(--accent)" opacity=".2"/><line x1="150" y1="14" x2="150" y2="46" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="150" y1="254" x2="150" y2="286" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="14" y1="150" x2="46" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="254" y1="150" x2="286" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="54" y1="54" x2="77" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="223" y1="223" x2="246" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="246" y1="54" x2="223" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="77" y1="223" x2="54" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/></svg>`,
  waves: `<svg viewBox="0 0 600 240" style="left:0;bottom:0;width:100%;opacity:.5" aria-hidden="true" preserveAspectRatio="none"><path d="M0 160 C 100 100 200 220 300 160 C 400 100 500 220 600 160 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".08"/><path d="M0 190 C 100 130 200 250 300 190 C 400 130 500 250 600 190 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".12"/><path d="M0 120 C 100 60 200 180 300 120 C 400 60 500 180 600 120" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".3"/></svg>`,
  grid: `<svg viewBox="0 0 400 400" style="right:4%;top:10%;width:min(32%,300px);opacity:.5" aria-hidden="true"><line x1="0" y1="0" x2="0" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="70" y1="0" x2="70" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="140" y1="0" x2="140" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="210" y1="0" x2="210" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="280" y1="0" x2="280" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="350" y1="0" x2="350" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="70" x2="400" y2="70" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="140" x2="400" y2="140" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="210" x2="400" y2="210" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="280" x2="400" y2="280" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="350" x2="400" y2="350" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><circle cx="210" cy="210" r="90" fill="none" stroke="var(--accent)" stroke-width="1.4" opacity=".5"/><circle cx="210" cy="210" r="60" fill="var(--accent)" opacity=".08"/></svg>`,
};
const HERO_ORNAMENT_BY_VARIANT: Record<string, string> = {
  atelier: "arch", centered: "sun", split: "grid", editorial: "waves", ledger: "grid",
};

const hero: CitizenDef = (() => {
  const c = wrap("hero", "Hero Section", ["atelier", "centered", "split", "editorial", "ledger"], [
  { name: "headline", tier: "recommended", type: "text", label: "Headline" },
  { name: "lede", tier: "recommended", type: "longtext", label: "Lede" },
  { name: "variant", tier: "recommended", type: "enum", label: "Chrome", options: ["atelier", "centered", "split", "editorial", "ledger"] },
  { name: "veil", tier: "advanced", type: "enum", label: "Veil", options: ["on", "off"] },
], () => ({
  variant: "atelier",
  veil: false,
  kicker: "THE MAKING",
  headline: "Rooms that hold lives.",
  lede: "Measured, made, handed over.",
  credentials: "SINCE 2012",
  actions: [{ cls: "btn primary", href: "#contact", label: "Begin with a plan" }],
}), heroDefinition as unknown as Parameters<typeof wrap>[5]);
  const bareHero = c.render;
  c.render = (p, v) => {
    const html = bareHero(p, v);
    const variant = v ?? ((p as { variant?: string }).variant ?? "atelier");
    const orn = ORNAMENTS[HERO_ORNAMENT_BY_VARIANT[variant] ?? "arch"] ?? "";
    return html.replace(/(<section class="hero [^"]*">)/, `$1\n      <div class="hero-art">${orn}</div>`);
  };
  return c;
})();

// ---------- the registry ----------
const BY_KIND = new Map<string, CitizenDef>(
  [navbar, hero, proof, story, ledger, feed, contact, footer].map((c) => [c.kind, c]),
);

export const CATALOG = BY_KIND;

export function citizen(kind: string): CitizenDef {
  const c = BY_KIND.get(kind);
  if (!c) throw new Error(`catalog: no citizen named "${kind}" — the known kinds are: ${citizenKinds().join(", ")}`);
  return c;
}

export function citizenKinds(): string[] {
  return [...BY_KIND.keys()];
}
