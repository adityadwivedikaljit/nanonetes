/**
 * THE CATALOG REGISTRY (S of SOLID, round 2) — now ONE job: the map from
 * kind to citizen, and the loud lookups. The citizens live in citizens/*.ts
 * (one file each); the delegating two wrap their proven definitions via
 * proven.ts; the shared dressing is spine.ts. Adding a citizen = a new file
 * + one line in the map — the modularity law unchanged.
 */
import type { CitizenDef } from "./types.ts";
import { canon } from "./citizens/canon.ts";
import { navbar } from "./citizens/navbar.ts";
import { hero } from "./citizens/hero.ts";
import { proof } from "./citizens/proof.ts";
import { story } from "./citizens/story.ts";
import { ledger } from "./citizens/ledger.ts";
import { faq } from "./citizens/faq.ts";
import { testimonials } from "./citizens/testimonials.ts";
import { pricing } from "./citizens/pricing.ts";
import { cards } from "./citizens/cards.ts";
import { cta } from "./citizens/cta.ts";
import { feed } from "./citizens/feed.ts";
import { contact } from "./citizens/contact.ts";
import { footer } from "./citizens/footer.ts";
import { image } from "./citizens/image.ts";
import { text, button, box } from "./citizens/basics.ts";
import { textInput, dropdown, slider, toggle, checkbox, rating, textArea, numberInput, radioGroup, dateInput, fileUpload, searchInput, checksGroup, timeInput, multiSelect, tagsInput, captcha, autoComplete, signatureInput, addressInput, richTextInput } from "./citizens/ui-components.ts";
import { repeater } from "./citizens/repeater.ts";
import { grid } from "./citizens/grid.ts";
import { video } from "./citizens/video.ts";
import { map } from "./citizens/map.ts";
import { table } from "./citizens/table.ts";
import { tabs } from "./citizens/tabs.ts";
import { popup } from "./citizens/popup.ts";
import { flexbox, stack, container, accordion, multistate } from "./citizens/layout-tools.ts";
import { embed, lottie, social, shape, menu, textfx } from "./citizens/wix-elements.ts";

export { MEDIA_TIERS } from "../tiers.ts";

const BY_KIND = new Map<string, CitizenDef>(
  [navbar, hero, proof, story, ledger, faq, testimonials, pricing, cards, cta, feed, contact, footer, image, text, button, box, textInput, dropdown, slider, toggle, checkbox, rating, textArea, numberInput, radioGroup, dateInput, fileUpload, searchInput, checksGroup, timeInput, multiSelect, tagsInput, captcha, autoComplete, signatureInput, addressInput, richTextInput, repeater, grid, video, map, table, tabs, popup, flexbox, stack, container, accordion, multistate, embed, lottie, social, shape, menu, textfx, canon].map((c) => [c.kind, c]),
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
