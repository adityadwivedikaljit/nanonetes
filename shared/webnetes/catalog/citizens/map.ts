// shared/webnetes/catalog/citizens/map.ts — the Map citizen: the Wix Studio
// Maps / Full Width Maps element, rendered offline-first. The Inspector
// controls are Wix's: Manage Locations (one | multiple), per-location Address,
// Title, Description, Link and Link text; Zoom; Show map and satellite views;
// Show zoom control; Show Street View control; Show Directions link; Allow
// dragging; a map design; and a preset pin (shape + colour).
//
// The Offline Law is a hard statute: the page never loads Google's script or
// tiles (an external iframe src would be rejected by the ground laws). The
// citizen therefore renders the map's *meaning* — a ruled canvas, the pin, the
// address and the labelled controls — and the Directions link opens Google
// Maps in a new tab. The Wix control surface is preserved; only the tile fetch
// is replaced by the site's own typography. Link cannot be an anchor, a
// lightbox or a page top/bottom (Wix's own restriction), so such a value is
// refused at render and the location shows as plain text.
import { esc, spine, foot } from "../spine.ts";
import { WebnetesError } from "../../errors.ts";
import type { PropSpec, CitizenDef } from "../types.ts";
import { color, encodeSettings, int, lines, onOff, oneOf, readSettings, str } from "./settings.ts";

const VARIANTS = ["map", "full-width"] as const;
type Variant = (typeof VARIANTS)[number];

const mapSpecs: PropSpec[] = [
  { name: "manage", tier: "recommended", type: "enum", label: "Manage locations", options: ["one", "multiple"], description: "One address, or several — multiple adds a location list beside the map." },
  { name: "title", tier: "recommended", type: "text", label: "Location title", description: "The place's name, set above the address on the map card." },
  { name: "address", tier: "recommended", type: "text", label: "Address", description: "The street address the pin marks; it is also the Directions destination." },
  { name: "description", tier: "advanced", type: "longtext", label: "Description", description: "A short note about the place — opening hours, the door to use, parking." },
  { name: "link", tier: "advanced", type: "text", label: "Link", description: "An optional destination URL for the location. Wix forbids anchors, lightboxes and page top/bottom here." },
  { name: "linkText", tier: "advanced", type: "text", label: "Link text", description: "The words that carry the location link, when a destination is set." },
  { name: "moreLocations", tier: "advanced", type: "longtext", label: "More locations", whenVariant: "map", description: "Additional pins when Manage locations is Multiple — one per line: Title | Address | Description | Link | Link text." },
  { name: "zoom", tier: "recommended", type: "range", label: "Zoom", range: [1, 20], step: 1, unit: "\u00d7", description: "How far the map is zoomed in — higher numbers show a smaller area." },
  { name: "showViews", tier: "advanced", type: "enum", label: "Map and satellite views", options: ["off", "on"], description: "Shows the Map / Satellite view switch beside the canvas." },
  { name: "showZoom", tier: "advanced", type: "enum", label: "Zoom control", options: ["off", "on"], description: "Shows the plus and minus zoom control on the canvas." },
  { name: "showStreetView", tier: "advanced", type: "enum", label: "Street View control", options: ["off", "on"], description: "Shows the Street View affordance with the other map controls." },
  { name: "showDirections", tier: "advanced", type: "enum", label: "Directions link", options: ["off", "on"], description: "Shows the Directions link; it opens Google Maps in a new tab." },
  { name: "allowDrag", tier: "advanced", type: "enum", label: "Allow dragging", options: ["off", "on"], description: "Lets the visitor drag the canvas; off keeps the pin still." },
  { name: "design", tier: "advanced", type: "enum", label: "Map design", options: ["paper", "slate", "terrain"], description: "The map's palette: warm paper, slate, or a green terrain wash." },
  { name: "pinShape", tier: "advanced", type: "enum", label: "Pin shape", options: ["teardrop", "dot", "square"], description: "The preset pin's silhouette — teardrop, dot, or square." },
  { name: "pinColor", tier: "advanced", type: "color", label: "Pin color", description: "The pin's colour, when the preset allows a colour." },
  { name: "pinImage", tier: "advanced", type: "media", label: "Upload a pin", accept: ["image/*"], description: "Your own pin graphic replaces the preset shape; a site path or data URL, never an external link." },
];

interface MapLocation {
  title: string;
  address: string;
  description: string;
  link: string;
  linkText: string;
}

interface MapSettings {
  manage: "one" | "multiple";
  title: string;
  address: string;
  description: string;
  link: string;
  linkText: string;
  moreLocations: string;
  zoom: number;
  showViews: "on" | "off";
  showZoom: "on" | "off";
  showStreetView: "on" | "off";
  showDirections: "on" | "off";
  allowDrag: "on" | "off";
  design: "paper" | "slate" | "terrain";
  pinShape: "teardrop" | "dot" | "square";
  pinColor: string;
  pinImage: string;
}

const read = (p: Record<string, unknown>): MapSettings => ({
  manage: oneOf(p["manage"], ["one", "multiple"], "one"),
  title: str(p["title"], "The studio"),
  address: str(p["address"], "12 Example Street, Gurgaon"),
  description: str(p["description"]),
  link: str(p["link"]),
  linkText: str(p["linkText"], "Open the listing"),
  moreLocations: str(p["moreLocations"]),
  zoom: int(p["zoom"], 12, 1, 20),
  showViews: onOff(p["showViews"]),
  showZoom: onOff(p["showZoom"]),
  showStreetView: onOff(p["showStreetView"]),
  showDirections: onOff(p["showDirections"]),
  allowDrag: onOff(p["allowDrag"]),
  design: oneOf(p["design"], ["paper", "slate", "terrain"], "paper"),
  pinShape: oneOf(p["pinShape"], ["teardrop", "dot", "square"], "teardrop"),
  pinColor: color(p["pinColor"], "#8c3b2e"),
  pinImage: str(p["pinImage"]),
});

// Wix's link field refuses anchors/lightboxes/page top-bottom. The render keeps
// the promise: a refused destination shows as plain text (the setting survives
// the envelope, so switching back to a real URL restores the anchor).
const linkDest = (url: string): string => {
  const s = url.trim();
  if (!s || s.startsWith("#") || s.toLowerCase().startsWith("javascript:")) return "";
  return s;
};

const moreLocations = (raw: string): MapLocation[] =>
  lines(raw).map((line) => {
    const [title = "", address = "", description = "", link = "", linkText = ""] = line.split("|").map((x) => x.trim());
    return { title, address, description, link, linkText };
  });

const pin = (shape: MapSettings["pinShape"], colorValue: string, image = ""): string =>
  image
    ? `<img class="mp-pin-img" src="${esc(image)}" alt="" aria-hidden="true">`
    : `<span class="mp-pin mp-pin-${shape}" style="--mp-pin:${esc(colorValue)}" aria-hidden="true"></span>`;

const locationBlock = (loc: MapLocation, i: number, image = ""): string => {
  const dest = linkDest(loc.link);
  const link = dest
    ? `<a class="mp-link" href="${esc(dest)}" target="_blank" rel="noopener">${esc(loc.linkText || loc.title || "Open")}</a>`
    : "";
  return `    <li class="mp-loc">
      ${pin("dot", "var(--mp-pin, #8c3b2e)", image)}
      <span class="mp-loc-body">
        <span class="mp-loc-title">${esc(loc.title || `Location ${i + 1}`)}</span>
        <span class="mp-loc-address">${esc(loc.address)}</span>
        ${loc.description ? `<span class="mp-loc-desc">${esc(loc.description)}</span>` : ""}
        ${link}
      </span>
    </li>`;
};

export const map: CitizenDef = {
  kind: "map",
  name: "Map",
  category: "Contact & Forms",
  variants: [...VARIANTS],
  propSpecs: mapSpecs,
  defaults: () => ({
    manage: "one",
    title: "The studio",
    address: "12 Example Street, Gurgaon",
    description: "Ring the second bell; parking is behind the building.",
    link: "",
    linkText: "Open the listing",
    moreLocations: "",
    zoom: 12,
    showViews: "on",
    showZoom: "on",
    showStreetView: "off",
    showDirections: "on",
    allowDrag: "on",
    design: "paper",
    pinShape: "teardrop",
    pinColor: "#8c3b2e",
  }),
  render: (p, v) => {
    const variant = (v ?? "map") as Variant;
    if (!VARIANTS.includes(variant)) {
      throw new WebnetesError(`citizen "map": unknown variant "${v}" (known: ${VARIANTS.join(", ")})`);
    }
    // the full-width element carries the same location grammar; only the
    // layout differs, so the model is not narrowed by the variant.
    const s = read(p as Record<string, unknown>);
    const settings = encodeSettings(s);
    const dest = linkDest(s.link);
    const locationLink = dest
      ? `\n    <a class="mp-link" href="${esc(dest)}" target="_blank" rel="noopener">${esc(s.linkText)}</a>`
      : "";
    const directions = s.showDirections === "on" && s.address
      ? `\n      <a class="mp-dir" href="https://www.google.com/maps/dir/?api=1&amp;destination=${esc(encodeURIComponent(s.address))}" target="_blank" rel="noopener">Directions</a>`
      : "";
    const views = s.showViews === "on" ? `\n      <span class="mp-toggle" aria-hidden="true"><b>Map</b> \u00b7 Satellite</span>` : "";
    const zoomCtl = s.showZoom === "on" ? `\n      <span class="mp-zoom" aria-hidden="true"><b>+</b><b>\u2212</b></span>` : "";
    const street = s.showStreetView === "on" ? `\n      <span class="mp-street" aria-hidden="true">Street View</span>` : "";
    const many = s.manage === "multiple" && s.moreLocations.trim().length > 0;
    const first: MapLocation = { title: s.title, address: s.address, description: s.description, link: s.link, linkText: s.linkText };
    const extra = many ? moreLocations(s.moreLocations) : [];
    const list = many
      ? `\n  <ul class="mp-locs">\n${[first, ...extra].map((loc, i) => locationBlock(loc, i, s.pinImage)).join("\n")}\n  </ul>`
      : "";
    const drag = s.allowDrag === "on" ? " mp-drag" : "";
    return spine("map", `.nn-map {
  & .mp { --mp-pin: ${s.pinColor}; --mp-zoom: ${s.zoom}; }
  & .mp-head { margin: 0 0 12px; }
  & .mp-title { margin: 0; font-family: var(--display, Georgia, serif); font-size: 1.12rem; }
  & .mp-address { margin: 3px 0 0; font-size: .92rem; color: var(--soft, rgba(0,0,0,.6)); }
  & .mp-canvas { position: relative; min-height: 220px; border: 1px solid var(--line, rgba(0,0,0,.16)); border-radius: 8px; overflow: hidden; background-color: var(--paper, #fff); background-image: linear-gradient(var(--line, rgba(0,0,0,.10)) 1px, transparent 1px), linear-gradient(90deg, var(--line, rgba(0,0,0,.10)) 1px, transparent 1px); background-size: calc(18px * var(--mp-zoom)) calc(18px * var(--mp-zoom)); display: flex; align-items: center; justify-content: center; }
  & .mp-design-slate { background-color: #20242b; color: #f2f0ea; border-color: rgba(255,255,255,.2); }
  & .mp-design-terrain { background-color: #e9eddc; background-image: linear-gradient(rgba(84,110,64,.16) 1px, transparent 1px), linear-gradient(90deg, rgba(84,110,64,.16) 1px, transparent 1px); }
  & .mp-pin { display: inline-block; width: 16px; height: 16px; background: var(--mp-pin, #8c3b2e); }
  & .mp-pin-teardrop { border-radius: 50% 50% 50% 0; transform: rotate(-45deg); }
  & .mp-pin-dot { border-radius: 50%; }
  & .mp-pin-square { border-radius: 2px; }
  & .mp-canvas .mp-pin { position: absolute; left: 50%; top: 44%; transform: translate(-50%, -50%) rotate(-45deg); box-shadow: 0 6px 14px -6px rgba(0,0,0,.5); }
  & .mp-canvas .mp-pin-dot, & .mp-canvas .mp-pin-square { transform: translate(-50%, -50%); }
  & .mp-pin-img { display: block; width: 22px; height: auto; }
  & .mp-canvas .mp-pin-img { position: absolute; left: 50%; top: 44%; transform: translate(-50%, -100%); filter: drop-shadow(0 6px 10px rgba(0,0,0,.35)); }
  & .mp-loc .mp-pin-img { margin-top: 3px; flex: 0 0 auto; }
  & .mp-controls { position: absolute; left: 10px; bottom: 10px; display: flex; align-items: center; gap: 10px; font-family: var(--label, system-ui, sans-serif); font-size: .68rem; letter-spacing: .08em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.66)); }
  & .mp-zoom { display: inline-flex; gap: 6px; }
  & .mp-zoom b { border: 1px solid currentColor; width: 18px; height: 18px; display: inline-flex; align-items: center; justify-content: center; font-weight: 400; }
  & .mp-dir { position: absolute; right: 10px; bottom: 10px; font-family: var(--label, system-ui, sans-serif); font-size: .7rem; letter-spacing: .08em; text-transform: uppercase; color: inherit; }
  & .mp-drag .mp-canvas { cursor: grab; }
  & .mp-desc { margin: 12px 0 0; font-size: .94rem; color: var(--soft, rgba(0,0,0,.66)); line-height: 1.6; }
  & .mp-locs { list-style: none; margin: 16px 0 0; padding: 0; display: grid; gap: 12px; }
  & .mp-loc { display: flex; gap: 10px; align-items: flex-start; padding-top: 12px; border-top: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .mp-loc .mp-pin { margin-top: 4px; flex: 0 0 auto; }
  & .mp-loc-body { display: grid; gap: 2px; }
  & .mp-loc-title { font-family: var(--display, Georgia, serif); }
  & .mp-loc-address, & .mp-loc-desc { font-size: .9rem; color: var(--soft, rgba(0,0,0,.62)); }
  & .mp-link { font-size: .85rem; }
  @media (max-width: 559px) { & .mp-canvas { min-height: 180px; } }
}`)
      + `\n  <div class="mp mp-design-${s.design}${drag}" data-nn-settings="${settings}">
    <div class="mp-head">
      <p class="mp-title">${esc(s.title)}</p>
      <p class="mp-address">${esc(s.address)}</p>${locationLink}
    </div>
    <div class="mp-canvas">${pin(s.pinShape, s.pinColor, s.pinImage)}\n      <span class="mp-controls">${views}${zoomCtl}${street}</span>${directions}\n    </div>
    ${s.description ? `<p class="mp-desc">${esc(s.description)}</p>` : ""}${list}
  </div>\n${foot("map")}`;
  },
  extract: (html) => {
    if (!html.includes('data-component="map"')) {
      throw new WebnetesError(`citizen "map" extract: the data-component="map" anchor is missing — this markup is not this citizen's render`);
    }
    return readSettings(html, "map");
  },
};
