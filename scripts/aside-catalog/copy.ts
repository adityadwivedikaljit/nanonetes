// aside-catalog/copy.ts — the copy engine (S of SOLID round 2): display-ready SiteProps from a lead + its harvest.

import { cleanCaption } from "./text.ts";
import { grp } from "./text.ts";
import { whenOf } from "./text.ts";
import { classify } from "./classify.ts";
import { domainById } from "./registry.ts";
import { igForLead } from "./igdata.ts";

const igFor = (lead: Lead, ig: Record<string, IGProfile>): IGAssets | undefined => igForLead(lead, ig);
import type { IGAssets, IGProfile, Lead, SiteProps } from "./types.ts";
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
export const PLACEHOLDERS: Record<string, string> = {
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
