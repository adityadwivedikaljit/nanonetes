// shared/components/catalog.ts — the registry of named parts.
//
// One map, registration order preserved, lookups loud at the call site. The
// navbar ships as the founding entry; every future kind (hero, gallery-band,
// contact-ribbon, …) registers here and inherits the three laws by contract
// (round-trip, named drift, theme portability — see types.ts).

import { type ComponentCatalog, type ComponentDefinition } from "./types.ts";
import { navbarDefinition } from "./navbar.ts";
import { galleryBandDefinition } from "./gallery-band.ts";
import { heroDefinition } from "./hero.ts";

const REGISTRY = new Map<string, ComponentDefinition<never>>();

export function registerComponent<P>(def: ComponentDefinition<P>): void {
  REGISTRY.set(def.kind, def as unknown as ComponentDefinition<never>);
}

export function getComponent(kind: string): ComponentDefinition<never> | undefined {
  return REGISTRY.get(kind);
}

export function listComponents(): readonly string[] {
  return [...REGISTRY.keys()];
}

export const catalog: ComponentCatalog = { register: registerComponent, get: getComponent, list: listComponents };

registerComponent(navbarDefinition);
registerComponent(galleryBandDefinition);
registerComponent(heroDefinition);
