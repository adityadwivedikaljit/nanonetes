// shared/webnetes/clone.ts — the clone's content-building (S of SOLID round 2):
// DOMAIN logic, moved out of the CLI shell so the battery can gate it. The
// shell parses flags and touches the filesystem; THIS module decides what a
// clone's storefront is: the template's own truth (story, headline fallback,
// lede scaffold) wearing the clone's facts (name, craft, city, number, mark).

import { fail } from "./encoding.ts";
import { type WebnetesRouteKind, type WebnetesStorefront, webnetesStorefrontFromRaw } from "../models/webnetes.ts";

export interface CloneOpts {
  readonly newSlug: string;
  readonly name: string;
  readonly city: string;
  /** The WhatsApp number as the business holds it (10-digit or 91-prefixed). */
  readonly whatsapp: string;
  /** The craft line; omitted = the template's own craft carries over. */
  readonly craft?: string;
  /** The brand mark; omitted = derived from the name's initials. */
  readonly mark?: string;
  /** The headline; omitted = the template's own headline carries over. */
  readonly headline?: string;
  readonly call?: string;
  readonly instagram?: string;
  readonly linkedin?: string;
  readonly x?: string;
  readonly email?: string;
}

const EXTRA_ROUTES: ReadonlyArray<[flag: keyof Omit<CloneOpts, "newSlug" | "name" | "city" | "whatsapp" | "craft" | "mark" | "headline">, kind: WebnetesRouteKind]> = [
  ["call", "call"],
  ["instagram", "instagram"],
  ["linkedin", "linkedin"],
  ["x", "x"],
  ["email", "email"],
];

/** Build a clone's storefront from its template: the template's narrative
 * inherits 1:1; every identity fact is the clone's own (the derivation law
 * does the rest at apply time). */
export function buildCloneContent(tpl: WebnetesStorefront, opts: CloneOpts): WebnetesStorefront {
  const digits = opts.whatsapp.replace(/\D/g, "");
  if (!opts.newSlug || !opts.name || !opts.city || !digits) {
    fail("clone: newSlug, name, city and whatsapp are required");
  }

  const routes: { kind: WebnetesRouteKind; value: string; greeting?: string }[] = [
    {
      kind: "whatsapp",
      value: digits.length === 10 ? "91" + digits : digits,
      greeting: "Namaste! I found your page and would like to book a time.",
    },
  ];
  for (const [flag, kind] of EXTRA_ROUTES) {
    const value = opts[flag];
    if (value) routes.push({ kind, value });
  }

  const content = webnetesStorefrontFromRaw({
    slug: opts.newSlug,
    identity: {
      name: opts.name,
      craft: opts.craft || tpl.identity.craft,
      city: opts.city,
      mark:
        opts.mark ||
        opts.name
          .split(/\s+/)
          .map((w) => w[0] ?? "")
          .join("")
          .slice(0, 2)
          .toUpperCase(),
    },
    channel: { routes, primary: "whatsapp" },
    pitch: {
      headline: opts.headline || tpl.pitch.headline,
      lede: `${opts.name} practises in ${opts.city} — book a direct hour on WhatsApp, no forms, no waiting rooms.`,
    },
    story: tpl.story.map((sec) => ({ id: sec.id, heading: sec.heading, lines: [...sec.lines] })),
    description: tpl.description
      .replace(tpl.identity.name, opts.name)
      .replace(tpl.identity.craft, opts.craft || tpl.identity.craft)
      .replace(tpl.identity.city, opts.city),
  });
  return content;
}
