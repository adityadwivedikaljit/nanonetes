// aside-catalog/notary.ts — html → SiteProps (S of SOLID round 2): the round-trip reader for the generated sites.

import { unbr } from "./text.ts";
import { unesc } from "./text.ts";
import { domainById } from "./registry.ts";
import { igForLead } from "./igdata.ts";
import type { SiteProps } from "./types.ts";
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
