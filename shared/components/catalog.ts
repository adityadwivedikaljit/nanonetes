// shared/components/catalog.ts — the registry of named parts.
//
// One map, registration order preserved, lookups loud at the call site. The
// navbar ships as the founding entry; every future kind (hero, gallery-band,
// contact-ribbon, …) registers here and inherits the three laws by contract
// (round-trip, named drift, theme portability — see types.ts).

import { type ComponentDefinition } from "./types.ts";
import { navbarDefinition, type NavbarProps } from "./navbar.ts";
import { galleryBandDefinition } from "./gallery-band.ts";
import { heroDefinition, type HeroProps } from "./hero.ts";
import type { WebnetesGallery } from "../models/webnetes.ts";

// STORAGE FORM (ISP): the map erases P exactly once, here at the registration
// boundary; the typed overloads below hand every caller its definition back
// WITHOUT a cast — clients never touch `never` and never write `as unknown as`.
type StoredDefinition = {
  readonly kind: string;
  readonly variants: readonly string[];
  render(props: never, variant?: string): string;
  renderShipped?(props: never): string;
  extract(html: string, slug: string): unknown;
  apply(html: string, props: never, slug: string, variant?: string): string;
};
const REGISTRY = new Map<string, StoredDefinition>();

export function registerComponent<P>(def: ComponentDefinition<P>): void {
  REGISTRY.set(def.kind, def as unknown as StoredDefinition); // the single erasure point
}

// typed lookups for the registered kinds (method bivariance makes assignment safe)
export function getComponent(kind: "navbar"): ComponentDefinition<NavbarProps> | undefined;
export function getComponent(kind: "hero"): ComponentDefinition<HeroProps> | undefined;
export function getComponent(kind: "gallery-band"): ComponentDefinition<WebnetesGallery> | undefined;
export function getComponent(kind: string): ComponentDefinition<never> | undefined;
export function getComponent(kind: string): ComponentDefinition<never> | undefined {
  return REGISTRY.get(kind) as ComponentDefinition<never> | undefined;
}

export function listComponents(): readonly string[] {
  return [...REGISTRY.keys()];
}

registerComponent(navbarDefinition);
registerComponent(galleryBandDefinition);
registerComponent(heroDefinition);
