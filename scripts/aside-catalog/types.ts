/**
 * The aside catalog's type system — props, domains, harvest assets.
 * The law from mine.md: every component kind carries a props schema,
 * a render, an extract, a container contract, theme tokens, variants.
 * Here the "kinds" are DOMAINS: whole site grammars, typed end to end.
 */

export interface Lead {
  name: string;
  niche: string;
  igLink: string;
  phone: string;
  city: string;
  gap: string;
  slug: string;
}

export interface IGFact {
  id: string;
  code?: string;
  taken?: string;
  type: string;
  likes: number;
  caption: string;
}

export interface IGMedia {
  images: string[];
  reels: string[];
  reelLabels?: string[] | undefined;
}

/** Raw profile as the harvest compiler wrote it (media/facts may be
 * python-repr / JSON strings — the wart the normalizer absorbs). */
export interface IGProfile {
  handle: string;
  businessName?: string;
  city?: string;
  fullName?: string;
  status?: string;
  followers?: string;
  mediaCount?: string;
  pic?: string | undefined;
  facts: string | IGFact[];
  media: string | IGMedia;
}

export interface IGAssets {
  sourceSlug: string;
  handle: string;
  followers: number;
  mediaCount: number;
  pic: string;
  reels: string[];
  reelLabels?: string[] | undefined;
  facts: IGFact[];
}

/** Display-ready site properties — the render's whole world. Values are
 * formatted exactly as they will read; extract reads them back verbatim. */
export interface SiteProps {
  domain: string;
  name: string;
  slug: string;
  niche: string;
  city: string;
  phone: string;
  igHandle?: string | undefined;
  followers?: number | undefined;
  mediaCount?: number | undefined;
  reelsCount?: number | undefined;
  pic?: string | undefined;
  heroReel?: string | undefined;
  reels: string[];
  reelLabels?: string[] | undefined;
  headline: string;
  lede: string;
  story: Array<{ heading: string; lines: string[] }>;
  services: Array<{ name: string; lines: string[] }>;
  quotes: Array<{ text: string; likes: number; when: string }>;
  approach: string[];
  contactNote: string;
  cta: string;
}

export interface SectionPlan {
  id: string;
  label: string;
  note: string;
}

/** A domain = one site grammar: tokens, type, voice, plan, hero treatment. */
export interface DomainDef {
  id: string;
  label: string;
  blurb: string;
  keywords: string[];
  voice: string;
  signature: string;
  heroTreatment: string;
  sections: SectionPlan[];
  tokens: {
    light: Palette;
    dark: Palette;
    display: string;
    body: string;
    label: string;
  };
}

export interface Palette {
  paper: string;
  ink: string;
  soft: string;
  accent: string;
  accentSoft: string;
  line: string;
  card: string;
}
