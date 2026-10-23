/**
 * THE RENDER ENGINE — props → premium semantic HTML, and the notary that
 * reads it back. One contract, two functions:
 *
 *   renderSite(props)        → html (pure, deterministic, byte-stable)
 *   extractSite(html)        → props (every dynamic value recovered)
 *   renderSite(extract(h))   === h   ← the round-trip law the tests enforce
 *
 * The copy is real: per-domain voice templates, the lead's own fields, and
 * the IG harvest's actual captions/likes. No lorem, no placeholders, no
 * external fonts (the offline law), no div soup (the last-resort law).
 */
import { domainById } from "./registry.ts";
import { classify } from "./classify.ts";
import { igForLead } from "./igdata.ts";
import type { DomainDef, IGAssets, IGProfile, Lead, SiteProps } from "./types.ts";

// ---------- helpers ----------
const esc = (s: string) => s.split("&").join("&"+"amp;").split("<").join("&"+"lt;").split(">").join("&"+"gt;").split('"').join("&"+"quot;");
const unesc = (s: string) => s.split("&"+"quot;").join('"').split("&"+"lt;").join("<").split("&"+"gt;").join(">").split("&"+"amp;").join("&");
const br = (s: string) => esc(s).replace(/\n/g, "<br>\n      ");
const unbr = (s: string) => unesc(s.replace(/<br>\s*/g, "\n").replace(/<br\s*\/?>/g, "\n")).trim();
const grp = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const digits = (s: string) => s.replace(/\D/g, "");
const initials = (name: string) => name.split(/\s+/).filter((w) => /[a-z]/i.test(w[0] ?? "")).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "NN";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const whenOf = (iso?: string) => {
  const m = (iso ?? "").match(/^(\d{4})-(\d{2})/);
  return m ? `${MONTHS[Number(m[2] ?? "01") - 1] ?? ""} ${m[1] ?? ""}` : "";
};

function cleanCaption(c: string): string {
  let t = (c.split("\n\n")[0] ?? c).replace(/#[\w]+/g, " ").replace(/\s+/g, " ").trim();
  if (t.length > 240) t = t.slice(0, t.lastIndexOf(" ", 230)).trim() + "…";
  return t;
}

// ---------- the copy engine: display-ready props from lead + harvest ----------
const HEADLINES: Record<string, string> = {
  beauty: "Faces, prepared calmly for the days that matter.",
  interiors: "Rooms that hold lives — measured, made, handed over.",
  wellness: "Better weeks, built gently, one honest session at a time.",
  coaching: "Strong mornings and steadier weeks — trained, not shouted at.",
  bakes: "Small batches, real butter, and the days worth marking.",
  estates: "The biggest signatures of a life, done in daylight.",
  atelier: "Cloth, cut, and the identity a wardrobe argues for.",
  education: "Subjects taught until the fear leaves the room.",
  pets: "Calm hands for the small loud clients.",
};
const PLACEHOLDERS: Record<string, string> = {
  beauty: "bridal, party, sangeet…",
  interiors: "a 3BHK, a villa, an office…",
  wellness: "a plan, a first session…",
  coaching: "a goal, a batch, a trial…",
  bakes: "a cake, a box, a date…",
  estates: "a plot, a floor, a budget…",
  atelier: "an occasion, a size, a fit…",
  education: "a subject, a class, a board…",
  pets: "breed, size, first visit…",
};
const CTAS: Record<string, string> = {
  beauty: "Check your date", interiors: "Begin with a plan", wellness: "Say hello",
  coaching: "Start with one", bakes: "Order a bake", estates: "Register interest",
  atelier: "Visit the atelier", education: "Book a trial", pets: "Book a groom",
};
const SERVICES: Record<string, Array<[string, string]>> = {
  beauty: [["Bridal", "The full day, planned to the minute — trial first, then the morning itself."], ["Party & sangeet", "One look, built to last a long night of dancing and photographs."], ["Editorial & shoots", "Camera-ready faces for brands, portfolios and press."], ["Hair", "Styling and setting that survives the weather and the reel."], ["Lessons", "One-to-one sessions — your own face, your own kit."]],
  interiors: [["Full homes", "Villas and builder floors — concept to handover, one accountable team."], ["Modular", "Wardrobes, kitchens and study units from the in-house factory."], ["Workspaces", "Offices and studios planned around how the team actually works."], ["Renovation", "Occupied homes renovated room by room, dust contained."], ["Consulting", "Drawings, budgets and vendor checks when you build yourself."]],
  wellness: [["First consult", "Ninety minutes on your history, your plates and your sleep."], ["Plans", "Week-by-week food plans built on what you already eat."], ["Follow-ups", "Short, regular reviews — the plan bends to your life."], ["Counselling", "A quiet room for the weeks that hum underneath everything."], ["Programs", "Twelve-week structures for families and workplaces."]],
  coaching: [["One-to-one", "Weekly sessions with one goal on the table at a time."], ["Small groups", "Six to eight people, one theme, eight honest weeks."], ["Movement", "Yoga and pilates — breath first, then range, then strength."], ["Workshops", "Half-day sessions for teams on focus and habits."], ["Accountability", "A message a day between sessions, if you want it."]],
  bakes: [["Cakes", "Custom cakes for the days worth marking — tasting before you commit."], ["Small batches", "Cookies, brownies and bakes by the box, baked to order."], ["Celebrations", "Dessert tables planned with the host, not off a catalogue."], ["Artisan loaves", "Slow-fermented breads on fixed bake days."], ["Classes", "Home-baker sessions in a working kitchen, max four."]],
  estates: [["Buyer side", "Shortlisting, site visits and papers — you see what I see."], ["Seller side", "Pricing, listing and visits without the middleman fog."], ["Site visits", "Escorted, annotated, unhurried — three per weekend."], ["Paperwork", "Title checks to registration, step by step beside you."], ["Advisory", "An hour of honest math before you commit."]],
  atelier: [["Made to measure", "Two fittings, one pattern kept on file forever."], ["Occasion wear", "The outfit planned around the event, not the rack."], ["Everyday edits", "A wardrobe rebuilt around what you actually wear."], ["Alterations", "Honest advice on what's worth changing — and what isn't."], ["Gifting", "Cloth and cut chosen with the giver, boxed with the label."]],
  education: [["One-to-one", "Sessions built around one student's gaps, not a batch's pace."], ["Small batches", "Six seats, same syllabus, questions actually answered."], ["Test prep", "Papers, timing and the calm that comes from practice."], ["Doubt hours", "Two evenings a week — no question is too small."], ["Parent reviews", "A plain-English note every month, numbers included."]],
  pets: [["Full groom", "Bath, brush, dry, nails, ears — about ninety calm minutes."], ["Bath & tidy", "The in-between visit that keeps the coat honest."], ["De-shedding", "Season deep-brush for the heavy coats."], ["First visits", "Extra time for the nervous ones — no rush, no clippers."], ["Walk-in trims", "Face, feet, fringe — fifteen minutes, no appointment."]],
};
const STORY: Record<string, Array<[string, string[]]>> = {
  beauty: [["How a booking goes", ["Write two things — your date and the occasion. You get a reply the same day.", "The trial happens before the commitment. Nobody books a big day blind."]], ["On the day", ["The kit arrives complete. The chair runs on time, every time.", "Photographs come out the way the mirror promised."]], ["After", ["Skincare notes you can actually follow.", "Most people come back for the next occasion — and send their sisters."]]],
  interiors: [["How a room happens", ["A measured survey first. Then drawings, budgets and one honest conversation about money.", "Nothing is bought before the plan is agreed on paper."]], ["The making", ["Carpentry runs from the in-house modular factory — the site stays clean.", "Weekly photographs, whether or not you ask."]], ["The handover", ["The day the keys feel deserved — snag list closed, warranty in hand.", "Most clients call again for the next home."]]],
  wellness: [["How we begin", ["The first session is long on purpose — history, plates, sleep, stress.", "No lecture. A plan you could actually follow on your worst week."]], ["The middle", ["Short follow-ups. The plan bends to festivals, travel and bad months.", "Progress is measured in weeks that feel lighter, not just kilograms."]], ["The long run", ["Food knowledge you keep for life, not a diet you rent.", "Families welcome — plans that survive a shared kitchen."]]],
  coaching: [["How it starts", ["One goal on the table. We cut it until it fits a week.", "The first session is a plan, not a pep talk."]], ["The work", ["Mornings, logged. Small wins, counted honestly.", "Bad weeks are data, not verdicts."]], ["What changes", ["By the tenth session the habits carry themselves.", "You keep the method — that's the point."]]],
  bakes: [["How an order goes", ["Write the date and the occasion. You get flavors, sizes and an honest price the same day.", "Tastings happen before the deposit."]], ["The bake", ["Small batches, real butter, nothing sitting in a display fridge.", "The box leaves the oven the morning it reaches you."]], ["After", ["Cutting notes for the caterer, so the cake serves the room.", "The repeat order is the review that matters."]]],
  estates: [["How a deal happens", ["A shortlist built from your math, not from what needs selling.", "Site visits annotated — the defects come with the photographs."]], ["The papers", ["Title checked before money moves. Every clause in plain English.", "Registration day rehearsed — you know the queue before you stand in it."]], ["After", ["Possession walkthrough with a snag list.", "A phone that keeps answering after the deal closes."]]],
  atelier: [["The making", ["Cloth chosen with you, not for you. The pattern is kept on file.", "Two fittings minimum — nothing ships half-fitted."]], ["The fit", ["Cut for the body you have and the life you lead.", "Pressed, packed, and finished by hand."]], ["After", ["Alterations honest enough to sometimes say 'don't'.", "The wardrobe edit is where most clients stay."]]],
  education: [["How classes run", ["One student's gaps set the pace — never the batch's average.", "A short test in week one, so progress has a number."]], ["The middle", ["Doubt hours twice a week. No question is too small.", "Homework that takes forty minutes, not a weekend."]], ["The result", ["A plain-English note home every month.", "The exam stops being frightening before it stops being hard."]]],
  pets: [["How a visit goes", ["The first visit is slow on purpose — the nervous ones get extra time.", "You stay for the first groom. The door doesn't close behind you."]], ["The work", ["Calm hands, clean tools, one dog at a time.", "Coats brushed out properly — the quick fix isn't offered."]], ["After", ["Coat notes you can follow at home.", "The tail-wag at the door is the review that matters."]]],
};

export function buildProps(lead: Lead, ig: Record<string, IGProfile>): SiteProps {
  const domain = classify(`${lead.niche} ${lead.name} ${lead.slug}`).domain;
  const d = domainById(domain)!;
  const assets = lead.igLink ? igFor(lead, ig) : undefined;
  const niche = lead.niche;
  const name = lead.name;
  const city = lead.city;
  const phone = lead.phone;
  const igLine = assets ? ` ${grp(assets.followers)} people follow the work on Instagram.` : "";
  const lede = `${name} — ${niche.toLowerCase()} in ${city}.${igLine} Write two lines; the reply comes from ${(d.voice.split(" ")[0] ?? "").replace(/[^a-zA-Z]/g, "").toLowerCase()} hands, the same day.`;
  const story = (STORY[domain] ?? []).map(([heading, lines]) => ({ heading, lines: [...lines] }));
  const services = (SERVICES[domain] ?? []).map(([n, l]) => ({ name: n, lines: [l] }));
  const facts = (assets?.facts ?? []).slice().sort((a, b) => b.likes - a.likes);
  const quotes = facts.slice(0, 3).map((f) => ({ text: cleanCaption(f.caption), likes: f.likes, when: whenOf(f.taken) })).filter((q) => q.text.length > 12);
  const allReels = assets ? assets.reels : [];
  const reels = allReels.slice(0, 3);
  const reelLabels = reels.map((path) => {
    const code = path.split("/").pop()?.replace(/\.mp4$/i, "") ?? "";
    const f = (assets?.facts ?? []).find((x) => x.code === code);
    return f ? cleanCaption(f.caption).slice(0, 70) : "";
  });
  return {
    domain, name, slug: lead.slug, niche, city, phone,
    igHandle: assets?.handle || undefined,
    followers: assets?.followers || undefined,
    reelsCount: assets ? assets.reels.length || undefined : undefined,
    pic: assets?.pic || undefined,
    reels,
    reelLabels: reelLabels.some((l) => l) ? reelLabels : undefined,
    headline: HEADLINES[domain] ?? "",
    lede,
    story, services, quotes,
    approach: [d.voice, d.signature],
    contactNote: `Write your name and what you need. The message opens WhatsApp already composed — the reply comes from ${name.split(" ")[0]} personally.`,
    cta: CTAS[domain] ?? "Write to us",
  };
}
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

// ---------- the notary: html → props ----------
export function extractSite(html: string): SiteProps {
  const pick = (re: RegExp): string => {
    const m = html.match(re);
    return m ? unesc(m[1] ?? "") : "";
  };
  const domain = pick(/<body data-domain="([a-z]+)">/);
  const name = pick(/<h1[^>]*>([^<]+)<\/h1>/);
  const niche = pick(/class="hero-eyebrow">([^<]+)</);
  const city = pick(/class="hero-place">([^<]+)</);
  const headline = pick(/class="hero-headline">([^<]+)</);
  const lede = pick(/class="hero-lede">([^<]+)</);
  const phone = pick(/class="foot-tel"[^>]*>([^<]+)</);
  const igM = html.match(/class="foot-ig" href="https:\/\/www\.instagram\.com\/([^"/]+)\/">/);
  const num = (label: string): number | undefined => {
    const m = html.match(new RegExp(`<strong>([\\d,]+)</strong><span>${label}`));
    return m ? Number((m[1] ?? "0").replace(/,/g, "")) : undefined;
  };
  const pic = pick(/class="hero-pic"[^>]*src="([^"]+)"/) || undefined;
  const reels = [...html.matchAll(/<source src="([^"]+)" type="video\/mp4">/g)].map((m) => m[1] ?? "");
  const reelLabels = [...html.matchAll(/<video[^>]*aria-label="([^"]*)">/g)].map((m) => unesc(m[1] ?? ""));
  const hasNamedReels = reelLabels.some((l) => l && !/^Reel \d+ from /.test(l));
  const d = domainById(domain)!;

  // story chapters: h3 + following <p>s inside #story
  const story: SiteProps["story"] = [];
  const storySec = html.match(/<section class="band story"[\s\S]*?<\/section>/)?.[0] ?? "";
  for (const m of storySec.matchAll(/<h3>([^<]+)<\/h3>\n((?:    <p>[^<]*<\/p>\n?)+)/g)) {
    story.push({
      heading: unesc(m[1] ?? ""),
      lines: [...(m[2] ?? "").matchAll(/<p>([^<]*)<\/p>/g)].map((p) => unesc(p[1] ?? "")),
    });
  }
  // the deduped first chapter: its lines live directly under the band title
  const leadGrp = storySec.match(/<\/h2>\n((?:    <p>[^<]*<\/p>\n?)+)(?=\s*<h3>|\s*<\/section>)/);
  if (leadGrp) {
    const bandTitle = pick2(storySec, /<h2 id="story-h"[^>]*>([^<]+)<\/h2>/);
    story.unshift({
      heading: bandTitle,
      lines: [...(leadGrp[1] ?? "").matchAll(/<p>([^<]*)<\/p>/g)].map((p) => unesc(p[1] ?? "")),
    });
  }

  // services ledger
  const services: SiteProps["services"] = [];
  const servicesSec = html.match(/<section class="band services"[\s\S]*?<\/section>/)?.[0] ?? "";
  for (const m of servicesSec.matchAll(/<dt>([^<]+)<\/dt>\n((?:      <dd>[^<]*<\/dd>\n?)+)/g)) {
    services.push({
      name: unesc(m[1] ?? ""),
      lines: [...(m[2] ?? "").matchAll(/<dd>([^<]*)<\/dd>/g)].map((x) => unesc(x[1] ?? "")),
    });
  }

  // quotes from the grid band
  const quotes: SiteProps["quotes"] = [];
  for (const m of html.matchAll(/<figure class="reel-quote">\s*<blockquote><p>([\s\S]*?)<\/p><\/blockquote>\s*<figcaption>&#9825; ([\d,]+) &middot; ([^<&]+)(?: &middot; @[^<]+)?<\/figcaption>\s*<\/figure>/g)) {
    quotes.push({ text: unbr(m[1] ?? ""), likes: Number((m[2] ?? "0").replace(/,/g, "")), when: (m[3] ?? "").trim() });
  }

  // approach + contact
  const approachSec = html.match(/<section class="band approach"[\s\S]*?<\/section>/)?.[0] ?? "";
  const approach = [...approachSec.matchAll(/<p>([^<]*)<\/p>/g)].map((m) => unesc(m[1] ?? ""));
  const contactSec = html.match(/<section class="band contact"[\s\S]*?<\/section>/)?.[0] ?? "";
  const contactNote = pick2(contactSec, /<h2[^>]*>[^<]*<\/h2>\s*<p>([^<]+)<\/p>/);
  const cta = pick2(contactSec, /<button class="form-submit"[^>]*>([^<]+)<\/button>/);

  return {
    domain, name, slug: "", niche, city, phone,
    igHandle: igM ? unesc(igM[1] ?? "") : undefined,
    followers: num("people follow the work on Instagram"),
    reelsCount: num("reels published"),
    pic,
    reels,
    reelLabels: hasNamedReels ? reelLabels : undefined,
    headline, lede, story, services, quotes, approach, contactNote, cta,
  };
}
function pick2(scope: string, re: RegExp): string {
  const m = scope.match(re);
  return m ? unesc(m[1] ?? "") : "";
}

// attach the props builder to renderSite (the CLI/test surface)
