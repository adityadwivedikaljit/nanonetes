// shared/webnetes/catalog/citizens/map.ts — the Map citizen: the Wix Studio
// Maps / Full Width Maps element.
//
// The manual (https://support.wix.com/en/article/wix-editor-adding-and-setting-up-google-maps):
//   Add Elements > Contact & Forms > "Maps or Full Width Maps"; Manage
//   Locations offers "One" / "Multiple"; each location carries Address, Title,
//   Description, Link and Link text ("It is not possible to link to a lightbox,
//   anchor or the top/bottom of the page"). Settings: Zoom ("Choose the zoom of
//   your map by dragging the slider"), Show map and satellite views, Show zoom
//   control ("Visitors can change the zoom on the map using the controls"),
//   Show Street View control ("Visitors can use Google Street View on your
//   map"), Show Directions link, Allow dragging ("Visitors can click and drag
//   your map"). Design: a map design, then Pin Design — a preset shape, its
//   colour "when available", or "Upload your own pin". The manual states no
//   numeric zoom range or default.
//
//   When the pin lands wrong the manual's answer is coordinates: copy them from
//   Google Maps ("Right-click the pinned location … What's here? … Copy the
//   coordinates") and paste them into the Address field. Its companion article
//   confirms the pin cannot be moved by hand: "Currently, it is not possible to
//   manually move the pin"
//   (https://support.wix.com/en/article/wix-editor-request-manually-placing-the-pin-in-google-maps).
//
// The map itself is Google's, and Wix draws it with Wix's own Google key. This
// platform holds no such key and the Offline Law (docs/webnetes-ground-laws.md
// statute 6) admits no third-party fetch by default. So the element has TWO
// truthful forms, never a drawn fake:
//
//  1. LIVE — the author pastes the embed address Google Maps prints on
//     "Share → Embed a map → Copy HTML"
//     (https://support.google.com/maps/answer/144361). That iframe is a real
//     Google map: visitors drag and zoom it and use Google's Street View tool
//     on it, exactly as the manual promises. One external subresource, asked
//     for explicitly by the author — the same narrow allowance the Video
//     element's social-network embed already has (laws.ts).
//  2. OFFLINE — no embed. There is no street data to draw and this citizen
//     refuses to invent any: the canvas is a locator, not a fake street map.
//     When the Address is a "lat,lng" pair the locator is a real coordinate
//     map — panning moves a real latitude/longitude, the readout and scale bar
//     are computed from it, every pin sits at its true projected position, and
//     Directions/Street View deep-link that exact viewpoint. When the Address
//     is prose, the canvas is a plainly-schematic location plate: the pin at
//     the centre (the address), no made-up roads, no made-up names.
//
// Link cannot be an anchor, a lightbox or a page top/bottom (Wix's restriction),
// so such a value is refused at render and the location shows as plain text.
import { esc, spine, foot } from "../spine.ts";
import { WebnetesError } from "../../errors.ts";
import { parseMapEmbed } from "../../map-embed.ts";
import type { PropSpec, CitizenDef } from "../types.ts";
import { color, encodeSettings, int, lines, onOff, oneOf, readSettings, str } from "./settings.ts";

const VARIANTS = ["map", "full-width"] as const;
type Variant = (typeof VARIANTS)[number];

const mapSpecs: PropSpec[] = [
  { name: "manage", tier: "recommended", type: "enum", label: "Manage Locations", options: ["one", "multiple"], description: "Wix's One location / Multiple locations choice. Multiple puts every address on the map and lists them under it." },
  { name: "title", tier: "recommended", type: "text", label: "Location title", description: "The place's name, shown above the address and on the pin's label." },
  { name: "address", tier: "recommended", type: "text", label: "Address", description: "The street address the pin marks; it is also the Directions destination. Coordinates (lat,lng) are accepted and are the manual's remedy when the pin lands wrong." },
  { name: "description", tier: "advanced", type: "longtext", label: "Description", description: "A short note about the place — opening hours, the door to use, parking." },
  { name: "link", tier: "advanced", type: "text", label: "Link", description: "An optional destination URL for the location. Wix forbids anchors, lightboxes and page top/bottom here." },
  { name: "linkText", tier: "advanced", type: "text", label: "Link text", description: "The words that carry the location link, when a destination is set." },
  { name: "moreLocations", tier: "advanced", type: "longtext", label: "More locations", whenVariant: "map", description: "Additional pins when Manage Locations is Multiple — one per line: Title | Address | Description | Link | Link text." },
  { name: "embed", tier: "advanced", type: "text", label: "Live Google map", description: "Paste Google Maps' embed address (Share → Embed a map → Copy HTML) to render the real, draggable map with Google's own Street View. Leave empty and the canvas is the studio's offline locator instead." },
  { name: "zoom", tier: "recommended", type: "range", label: "Zoom", range: [1, 20], step: 1, unit: "\u00d7", description: "The zoom the map opens at — higher numbers show a smaller area. Visitors can change it with the zoom control." },
  { name: "showViews", tier: "advanced", type: "enum", label: "Show map and satellite views", options: ["off", "on"], description: "On: visitors can switch between the map and satellite views. Off: they cannot. On a live Google map, Google supplies the view switch." },
  { name: "showZoom", tier: "advanced", type: "enum", label: "Show zoom control", options: ["off", "on"], description: "On: visitors can change the zoom with the + and − controls. Off: the opening zoom stays fixed. On a live Google map, Google supplies the zoom control." },
  { name: "showStreetView", tier: "advanced", type: "enum", label: "Show Street View control", options: ["off", "on"], description: "On: visitors can use Google Street View on the map. Off: no Street View affordance. On a live Google map, Google's pegman does this on the map itself." },
  { name: "showDirections", tier: "advanced", type: "enum", label: "Show Directions link", options: ["off", "on"], description: "On: visitors can click Directions to find their way to the location. Off: no directions service." },
  { name: "allowDrag", tier: "advanced", type: "enum", label: "Allow dragging", options: ["off", "on"], description: "On: visitors can click and drag the map. Off: the map stays put (the keyboard still pans it). On a live Google map, Google supplies dragging." },
  { name: "design", tier: "advanced", type: "enum", label: "Map design", options: ["paper", "slate", "terrain"], description: "The locator's palette: warm paper, slate, or a green terrain wash. The live Google map keeps its own cartography." },
  { name: "pinShape", tier: "advanced", type: "enum", label: "Pin shape", options: ["teardrop", "dot", "square"], description: "The locator pin's silhouette — teardrop, dot, or square. The live Google map keeps Google's marker." },
  { name: "pinColor", tier: "advanced", type: "color", label: "Pin color", description: "The locator pin's colour, when the preset allows a colour." },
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
  embed: string;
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
  embed: str(p["embed"]),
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

/** The manual's FAQ: "paste coordinates ... into the Address field". A
 *  "lat,lng" pair is a real destination for Directions and Street View, and it
 *  is what lets the offline locator be a real coordinate map. */
const latLng = (address: string): readonly [number, number] | null => {
  const m = address.trim().match(/^(-?\d{1,3}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)$/);
  if (!m) return null;
  const lat = Number(m[1] ?? "");
  const lng = Number(m[2] ?? "");
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return [lat, lng];
};

const destOf = (address: string): string => {
  const coords = latLng(address);
  return coords ? `${coords[0]},${coords[1]}` : address.trim();
};

const directionsHref = (address: string): string =>
  `https://www.google.com/maps/dir/?api=1&destination=${esc(encodeURIComponent(destOf(address)))}`;

/** Street View needs a viewpoint, and Google documents viewpoint as
 *  "comma-separated latitude/longitude coordinates" — never an address
 *  (https://developers.google.com/maps/documentation/urls/get-started). When
 *  the author pasted coordinates into Address (the manual's own remedy),
 *  deep-link the panorama at that viewpoint; otherwise open Google Maps at the
 *  address, where Street View is one click away. Both are navigation anchors,
 *  which the Offline Law permits. */
const streetViewHref = (address: string): string => {
  const coords = latLng(address);
  return coords
    ? `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${coords[0]},${coords[1]}`
    : `https://www.google.com/maps/search/?api=1&query=${esc(encodeURIComponent(address.trim()))}`;
};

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

// ---- the offline locator ---------------------------------------------------
// No street data reaches this renderer, and this citizen will not draw a fake
// one. Two honest surfaces: a coordinate graticule (real relative geometry when
// the Address is a lat,lng pair) and a location plate (prose addresses — the pin
// at the centre, plainly schematic, no invented roads or names).

const hashSeed = (s: string): number => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

const graticule = (): string => {
  const vertical = [100, 200, 300, 400, 500, 600, 700].map((x) => `<path d="M${x} 0V600"/>`).join("");
  const horizontal = [100, 200, 300, 400, 500].map((y) => `<path d="M0 ${y}H800"/>`).join("");
  return `<svg class="mp-surface" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <rect class="mp-land" width="800" height="600"/>
        <g class="mp-grid">${vertical}${horizontal}</g>
        <path class="mp-axis" d="M0 300H800 M400 0V600"/>
        <circle class="mp-ring" cx="400" cy="300" r="22"/>
      </svg>`;
};

const plate = (): string =>
  `<svg class="mp-surface mp-plate" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <rect class="mp-land" width="800" height="600"/>
        <path class="mp-ticks" d="M20 60V20H60 M740 20H780V60 M20 540V580H60 M780 540V580H740"/>
        <circle class="mp-ring" cx="400" cy="300" r="64"/>
      </svg>`;

interface Pos {
  x: number;
  y: number;
}

const clampPos = (n: number, lo: number, hi: number): number => Math.min(Math.max(n, lo), hi);

/** Pin positions. Locations with real coordinates are projected around the
 *  first pin with a cosine-corrected equirectangular projection — their true
 *  relative geometry, not a decorative ring. A location whose address is prose
 *  cannot be placed anywhere honest, so it stays in the list below and gets no
 *  canvas pin. The first pin is always the address the map opens on. */
const pinPositions = (locs: MapLocation[]): (Pos | null)[] => {
  const first = latLng(locs[0]?.address ?? "");
  const pts = locs.map((loc) => latLng(loc.address));
  if (!first || !pts.every((pt) => pt !== null)) {
    // the first pin is always the address: the locator's centre. A prose
    // address has no relative geometry, so no other pin can be placed.
    return locs.map((_, i) => (i === 0 ? { x: 50, y: 50 } : null));
  }
  const cosLat = Math.max(Math.cos((first[0] * Math.PI) / 180), 1e-6);
  const dx = pts.map((pt) => (pt![1] - first[1]) * cosLat);
  const dy = pts.map((pt) => pt![0] - first[0]);
  const span = Math.max(...dx.map(Math.abs), ...dy.map(Math.abs), 1e-9);
  const k = 40 / span;
  return pts.map((_, i) => ({
    x: clampPos(50 + (dx[i] ?? 0) * k, 6, 94),
    y: clampPos(50 - (dy[i] ?? 0) * k, 8, 92),
  }));
};

const canvasPin = (
  loc: MapLocation,
  i: number,
  pos: Pos,
  s: MapSettings,
): string => {
  const title = loc.title || `Location ${i + 1}`;
  const label = loc.address ? `${title} — ${loc.address}` : title;
  return `<button type="button" class="mp-pinbtn" style="left:${pos.x.toFixed(2)}%;top:${pos.y.toFixed(2)}%" data-loc="${i}" aria-label="${esc(label)}">${pin(s.pinShape, s.pinColor, s.pinImage)}<span class="mp-pin-label">${esc(title)}</span></button>`;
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
    embed: "",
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
    const uid = "mp" + hashSeed(settings).toString(36);
    const dest = linkDest(s.link);
    // The one live source: Google's own embed, pasted by the author. Anything
    // else is refused by the shared parser (and by the offline law).
    const embed = parseMapEmbed(s.embed);
    const locationLink = dest
      ? `\n    <a class="mp-link" href="${esc(dest)}" target="_blank" rel="noopener">${esc(s.linkText)}</a>`
      : "";
    const directions = s.showDirections === "on" && s.address
      ? `\n      <a class="mp-dir" href="${directionsHref(s.address)}" target="_blank" rel="noopener">Directions</a>`
      : "";
    const many = s.manage === "multiple" && s.moreLocations.trim().length > 0;
    const first: MapLocation = { title: s.title, address: s.address, description: s.description, link: s.link, linkText: s.linkText };
    const extra = many ? moreLocations(s.moreLocations) : [];
    const all = [first, ...extra];
    const list = many
      ? `\n  <ul class="mp-locs">\n${all.map((loc, i) => locationBlock(loc, i, s.pinImage)).join("\n")}\n  </ul>`
      : "";
    const coord = latLng(s.address);
    const lat0 = coord ? coord[0] : NaN;
    const lng0 = coord ? coord[1] : NaN;

    if (embed) {
      // The live map: Google's real, draggable map with Google's own zoom,
      // view switch and Street View tool. Google supplies those controls in the
      // frame, so the citizen draws no duplicates (the Inspector says so).
      const mapTitle = `Map of ${s.title || s.address}`;
      return spine("map", `.nn-map {
  & .mp { --mp-ui: #24211c; --mp-ui-bg: rgba(255,255,255,.9); --mp-ui-line: rgba(0,0,0,.18); }
  & .mp-head { margin: 0 0 12px; }
  & .mp-title { margin: 0; font-family: var(--display, Georgia, serif); font-size: 1.12rem; }
  & .mp-address { margin: 3px 0 0; font-size: .92rem; color: var(--soft, rgba(0,0,0,.6)); }
  & .mp-canvas { position: relative; aspect-ratio: 16 / 9; min-height: 300px; max-height: 70vh; border: 1px solid var(--line, rgba(0,0,0,.16)); border-radius: 8px; overflow: hidden; background: var(--mp-ui-bg, #f6f2e8); }
  & .mp-canvas:focus-visible { outline: 2px solid var(--accent, currentColor); outline-offset: 2px; }
  & .mp-frame { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; display: block; }
  & .mp-live .mp-dir { position: absolute; left: 10px; bottom: 10px; z-index: 3; padding: 5px 8px; border: 1px solid var(--mp-ui-line, rgba(0,0,0,.18)); border-radius: 4px; background: var(--mp-ui-bg, rgba(255,255,255,.9)); color: var(--mp-ui, #24211c); font-family: var(--label, system-ui, sans-serif); font-size: .66rem; letter-spacing: .08em; text-transform: uppercase; text-decoration: none; }
  & .mp-credit { position: absolute; right: 10px; top: 10px; z-index: 3; padding: 3px 6px; border-radius: 3px; background: var(--mp-ui-bg, rgba(255,255,255,.9)); font-family: var(--label, system-ui, sans-serif); font-size: .58rem; letter-spacing: .1em; text-transform: uppercase; color: var(--mp-ui, rgba(0,0,0,.66)); }
  & .mp-desc { margin: 12px 0 0; font-size: .94rem; color: var(--soft, rgba(0,0,0,.66)); line-height: 1.6; }
  & .mp-locs { list-style: none; margin: 16px 0 0; padding: 0; display: grid; gap: 12px; }
  & .mp-loc { display: flex; gap: 10px; align-items: flex-start; padding-top: 12px; border-top: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .mp-loc .mp-pin { display: inline-block; width: 10px; height: 10px; margin-top: 5px; flex: 0 0 auto; border-radius: 50%; background: var(--mp-pin, #8c3b2e); }
  & .mp-loc-body { display: grid; gap: 2px; }
  & .mp-loc-title { font-family: var(--display, Georgia, serif); }
  & .mp-loc-address, & .mp-loc-desc { font-size: .9rem; color: var(--soft, rgba(0,0,0,.62)); }
  & .mp-link { font-size: .85rem; }
  & .mp-v-full-width .mp-canvas { border-radius: 0; border-inline: 0; aspect-ratio: 21 / 8; min-height: 340px; }
  @media (max-width: 559px) { & .mp-canvas { min-height: 220px; aspect-ratio: 4 / 3; } }
}`)
        + `\n  <div class="mp mp-live mp-design-${s.design} mp-v-${variant}" data-nn-settings="${settings}">
    <div class="mp-head">
      <p class="mp-title">${esc(s.title)}</p>
      <p class="mp-address">${esc(s.address)}</p>${locationLink}
    </div>
    <div class="mp-canvas" role="region" aria-roledescription="map" aria-label="${esc(mapTitle)}"><iframe class="mp-frame" src="${esc(embed)}" title="${esc(mapTitle)}" loading="lazy" allowfullscreen referrerpolicy="no-referrer-when-downgrade"></iframe>${directions}<span class="mp-credit">Google Maps</span></div>
    ${s.description ? `<p class="mp-desc">${esc(s.description)}</p>` : ""}${list}
  </div>\n${foot("map")}`;
    }

    const views = s.showViews === "on"
      ? `\n      <span class="mp-views" role="group" aria-label="Map view">
        <button type="button" class="mp-view-btn" data-view="map" aria-pressed="true">Map</button>
        <button type="button" class="mp-view-btn" data-view="satellite" aria-pressed="false">Satellite</button>
      </span>`
      : "";
    const zoomCtl = s.showZoom === "on"
      ? `\n      <span class="mp-zoom" role="group" aria-label="Zoom">
        <button type="button" class="mp-zin" aria-label="Zoom in">+</button>
        <button type="button" class="mp-zout" aria-label="Zoom out">\u2212</button>
      </span>`
      : "";
    const street = s.showStreetView === "on" && s.address
      ? `\n      <a class="mp-street" href="${streetViewHref(s.address)}" target="_blank" rel="noopener" title="Open Street View in Google Maps">Street View</a>`
      : "";
    const drag = s.allowDrag === "on" ? " mp-drag" : "";
    const positions = pinPositions(all);
    const pins = all.map((loc, i) => {
      const pos = positions[i];
      return pos ? canvasPin(loc, i, pos, s) : "";
    }).join("");
    const surface = coord ? graticule() : plate();
    // A real coordinate readout and scale bar — the locator's honesty. Without
    // coordinates there is nothing true to read, so neither is drawn.
    const geoUi = coord
      ? `\n      <span class="mp-coord">${esc(`${Math.abs(coord[0]).toFixed(5)}\u00b0 ${coord[0] >= 0 ? "N" : "S"}, ${Math.abs(coord[1]).toFixed(5)}\u00b0 ${coord[1] >= 0 ? "E" : "W"}`)}</span>
      <span class="mp-scale" aria-hidden="true"><i></i><b></b></span>`
      : "";
    const help = coord
      ? `Use the arrow keys to pan and plus or minus to zoom. The readout shows the map centre's latitude and longitude.`
      : `Use the arrow keys to pan and plus or minus to zoom.`;
    // Only the controls the Inspector switches on get wiring: a Settings row
    // set to off must write no byte of its behaviour (the dormancy law).
    const wire: string[] = [];
    if (s.showZoom === "on") {
      wire.push(`if(zin)zin.addEventListener("click",function(){zoom(1)});
if(zout)zout.addEventListener("click",function(){zoom(-1)});`);
    }
    if (s.showViews === "on") {
      wire.push(`r.querySelectorAll(".mp-view-btn").forEach(function(b){
  b.addEventListener("click",function(){
    var sat=b.getAttribute("data-view")==="satellite";
    c.classList.toggle("mp-view-satellite",sat);
    r.querySelectorAll(".mp-view-btn").forEach(function(o){
      o.setAttribute("aria-pressed",o===b?"true":"false");
    });
  });
});`);
    }
    if (s.allowDrag === "on") {
      wire.push(`var down=false,sx=0,sy=0,ox=0,oy=0;
c.addEventListener("pointerdown",function(e){
  if(e.target.closest("button,a"))return;
  down=true;sx=e.clientX;sy=e.clientY;ox=x;oy=y;
  c.classList.add("mp-panning");
  try{c.setPointerCapture(e.pointerId)}catch(err){}
});
c.addEventListener("pointermove",function(e){
  if(!down)return;
  x=ox+(e.clientX-sx);y=oy+(e.clientY-sy);draw();
});
function end(){if(!down)return;down=false;c.classList.remove("mp-panning");}
c.addEventListener("pointerup",end);
c.addEventListener("pointercancel",end);
c.addEventListener("dblclick",function(e){
  if(e.target.closest("button,a"))return;
  zoom(1);
});`);
    }
    wire.push(`c.addEventListener("keydown",function(e){
  var k=e.key,step=e.shiftKey?80:32,used=true;
  if(k==="ArrowLeft")x-=step;
  else if(k==="ArrowRight")x+=step;
  else if(k==="ArrowUp")y-=step;
  else if(k==="ArrowDown")y+=step;
  else if(k==="+"||k==="=")zoom(1);
  else if(k==="-")zoom(-1);
  else used=false;
  if(used){e.preventDefault();draw();}
});
c.addEventListener("wheel",function(e){
  if(!e.ctrlKey&&!e.metaKey)return;
  e.preventDefault();zoom(e.deltaY<0?1:-1);
},{passive:false});`);
    const script = `<script data-nn-map>(function(){
var r=document.currentScript.closest(".nn-map");if(!r)return;
var c=r.querySelector(".mp-canvas"),st=r.querySelector(".mp-stage");
if(!c||!st)return;
var min=1,max=20,z=parseFloat(c.getAttribute("data-mp-zoom"))||12;
if(!isFinite(z))z=12;
var x=0,y=0,zin=r.querySelector(".mp-zin"),zout=r.querySelector(".mp-zout");
var coord=r.querySelector(".mp-coord"),scale=r.querySelector(".mp-scale b");
var lat0=${lat0},lng0=${lng0},geo=isFinite(lat0)&&isFinite(lng0);
function fmt(v,pos,neg){return Math.abs(v).toFixed(5)+"\\u00b0 "+(v>=0?pos:neg);}
function mpp(){return 156543.03392*Math.cos(lat0*Math.PI/180)/4096/Math.pow(1.18,z-12);}
function readout(){
  if(!geo)return;
  var m=mpp(),cos=Math.max(Math.cos(lat0*Math.PI/180),1e-6);
  if(coord)coord.textContent=fmt(lat0+y*m/111320,"N","S")+", "+fmt(lng0-x*m/(111320*cos),"E","W");
  if(scale){var d=90*m;scale.textContent=d>=1000?(d/1000>=10?Math.round(d/1000)+" km":(d/1000).toFixed(1)+" km"):(Math.round(d/10)*10)+" m";}
}
function draw(){
  var sc=Math.pow(1.18,z-12);
  st.style.transform="translate("+x+"px,"+y+"px) scale("+sc.toFixed(3)+")";
  st.style.setProperty("--mp-inv",(1/sc).toFixed(3));
  if(zin)zin.disabled=z>=max;
  if(zout)zout.disabled=z<=min;
  readout();
}
function zoom(d){var n=Math.max(min,Math.min(max,z+d));if(n!==z){z=n;draw();}}
${wire.join("\n")}
draw();
})();</script>`;
    return spine("map", `.nn-map {
  & .mp { --mp-pin: ${s.pinColor}; --mp-land: #f6f2e8; --mp-grid: #e8e1d2; --mp-axis: #d9d0bd; --mp-ui: #24211c; --mp-ui-bg: rgba(255,255,255,.9); --mp-ui-line: rgba(0,0,0,.18); }
  & .mp-design-slate { --mp-land: #232830; --mp-grid: #2f353e; --mp-axis: #4c5560; --mp-ui: #f2f0ea; --mp-ui-bg: rgba(20,24,28,.78); --mp-ui-line: rgba(255,255,255,.28); }
  & .mp-design-terrain { --mp-land: #eef0e2; --mp-grid: #dfe5cd; --mp-axis: #ccd3b8; --mp-ui: #24211c; }
  & .mp-view-satellite { --mp-land: #3c4a2f; --mp-grid: #4a5240; --mp-axis: #6b735c; --mp-ui: #f5f2e8; --mp-ui-bg: rgba(18,22,16,.78); --mp-ui-line: rgba(255,255,255,.28); }
  & .mp-head { margin: 0 0 12px; }
  & .mp-title { margin: 0; font-family: var(--display, Georgia, serif); font-size: 1.12rem; }
  & .mp-address { margin: 3px 0 0; font-size: .92rem; color: var(--soft, rgba(0,0,0,.6)); }
  & .mp-canvas { position: relative; aspect-ratio: 16 / 9; min-height: 300px; max-height: 70vh; border: 1px solid var(--line, rgba(0,0,0,.16)); border-radius: 8px; overflow: hidden; background: var(--mp-land, #f6f2e8); cursor: default; touch-action: pan-y; }
  & .mp-drag .mp-canvas { cursor: grab; touch-action: none; }
  & .mp-canvas:focus-visible { outline: 2px solid var(--accent, currentColor); outline-offset: 2px; }
  & .mp-panning { cursor: grabbing; }
  & .mp-stage { position: absolute; inset: -50%; transform-origin: 50% 50%; will-change: transform; }
  & .mp-surface { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
  & .mp-land { fill: var(--mp-land, #f6f2e8); }
  & .mp-grid { fill: none; stroke: var(--mp-grid, #e8e1d2); stroke-width: 1.5; }
  & .mp-axis { fill: none; stroke: var(--mp-axis, #d9d0bd); stroke-width: 2; }
  & .mp-ticks { fill: none; stroke: var(--mp-axis, #d9d0bd); stroke-width: 3; }
  & .mp-ring { fill: none; stroke: var(--mp-axis, #d9d0bd); stroke-width: 1.5; stroke-dasharray: 3 7; }
  & .mp-view-satellite .mp-surface { filter: saturate(.82) contrast(1.06); }
  & .mp-pinbtn { position: absolute; transform: translate(-50%, -100%) scale(var(--mp-inv, 1)); transform-origin: 50% 100%; display: block; padding: 0; border: 0; background: none; cursor: pointer; line-height: 0; z-index: 2; }
  & .mp-pinbtn:focus-visible { outline: 2px solid var(--mp-ui, currentColor); outline-offset: 3px; border-radius: 4px; }
  & .mp-pin { display: inline-block; width: 18px; height: 18px; background: var(--mp-pin, #8c3b2e); box-shadow: 0 6px 14px -6px rgba(0,0,0,.5); }
  & .mp-pin-teardrop { border-radius: 50% 50% 50% 0; transform: rotate(-45deg); }
  & .mp-pin-dot { border-radius: 50%; }
  & .mp-pin-square { border-radius: 2px; }
  & .mp-pinbtn .mp-pin-teardrop { transform: rotate(-45deg) translate(0, 0); }
  & .mp-pin-label { position: absolute; left: 50%; bottom: calc(100% + 6px); transform: translateX(-50%); white-space: nowrap; padding: 3px 7px; border-radius: 3px; background: var(--mp-ui-bg, rgba(255,255,255,.9)); color: var(--mp-ui, #24211c); border: 1px solid var(--mp-ui-line, rgba(0,0,0,.18)); font-family: var(--label, system-ui, sans-serif); font-size: .68rem; letter-spacing: .04em; line-height: 1.4; opacity: 0; pointer-events: none; transition: opacity .15s; }
  & .mp-pinbtn:hover .mp-pin-label, & .mp-pinbtn:focus-visible .mp-pin-label { opacity: 1; }
  & .mp-pin-img { display: block; width: 24px; height: auto; filter: drop-shadow(0 6px 10px rgba(0,0,0,.35)); }
  & .mp-loc .mp-pin-img { margin-top: 3px; flex: 0 0 auto; }
  & .mp-views { position: absolute; left: 10px; top: 10px; z-index: 3; display: inline-flex; border: 1px solid var(--mp-ui-line, rgba(0,0,0,.18)); border-radius: 4px; overflow: hidden; background: var(--mp-ui-bg, rgba(255,255,255,.9)); }
  & .mp-view-btn { appearance: none; border: 0; background: none; color: var(--mp-ui, #24211c); padding: 6px 9px; font-family: var(--label, system-ui, sans-serif); font-size: .66rem; letter-spacing: .08em; text-transform: uppercase; cursor: pointer; }
  & .mp-view-btn + .mp-view-btn { border-left: 1px solid var(--mp-ui-line, rgba(0,0,0,.18)); }
  & .mp-view-btn[aria-pressed="true"] { background: var(--mp-ui, #24211c); color: var(--mp-ui-bg, #fff); }
  & .mp-zoom { position: absolute; right: 10px; bottom: 46px; z-index: 3; display: inline-flex; flex-direction: column; border: 1px solid var(--mp-ui-line, rgba(0,0,0,.18)); border-radius: 4px; overflow: hidden; background: var(--mp-ui-bg, rgba(255,255,255,.9)); }
  & .mp-zoom button { appearance: none; border: 0; background: none; color: var(--mp-ui, #24211c); width: 28px; height: 28px; font: 400 1rem/1 var(--label, system-ui, sans-serif); cursor: pointer; }
  & .mp-zoom button + button { border-top: 1px solid var(--mp-ui-line, rgba(0,0,0,.18)); }
  & .mp-zoom button:disabled { opacity: .35; cursor: default; }
  & .mp-street { position: absolute; right: 10px; bottom: 10px; z-index: 3; display: inline-block; padding: 5px 8px; border: 1px solid var(--mp-ui-line, rgba(0,0,0,.18)); border-radius: 4px; background: var(--mp-ui-bg, rgba(255,255,255,.9)); color: var(--mp-ui, #24211c); font-family: var(--label, system-ui, sans-serif); font-size: .66rem; letter-spacing: .08em; text-transform: uppercase; text-decoration: none; }
  & .mp-dir { position: absolute; left: 10px; bottom: 10px; z-index: 3; padding: 5px 8px; border: 1px solid var(--mp-ui-line, rgba(0,0,0,.18)); border-radius: 4px; background: var(--mp-ui-bg, rgba(255,255,255,.9)); color: var(--mp-ui, #24211c); font-family: var(--label, system-ui, sans-serif); font-size: .66rem; letter-spacing: .08em; text-transform: uppercase; text-decoration: none; }
  & .mp-coord { position: absolute; right: 10px; top: 10px; z-index: 3; padding: 4px 7px; border-radius: 3px; background: var(--mp-ui-bg, rgba(255,255,255,.9)); border: 1px solid var(--mp-ui-line, rgba(0,0,0,.18)); color: var(--mp-ui, #24211c); font-family: var(--label, system-ui, sans-serif); font-size: .64rem; letter-spacing: .06em; font-variant-numeric: tabular-nums; }
  & .mp-scale { position: absolute; left: 10px; bottom: 46px; z-index: 3; display: inline-flex; align-items: center; gap: 6px; padding: 4px 7px; border-radius: 3px; background: var(--mp-ui-bg, rgba(255,255,255,.9)); border: 1px solid var(--mp-ui-line, rgba(0,0,0,.18)); color: var(--mp-ui, #24211c); font-family: var(--label, system-ui, sans-serif); font-size: .62rem; letter-spacing: .06em; }
  & .mp-scale i { display: block; width: 90px; height: 6px; border: 1px solid currentColor; border-top: 0; }
  & .mp-scale b { font-weight: 400; font-variant-numeric: tabular-nums; }
  & .mp-credit { position: absolute; right: 10px; top: 10px; z-index: 3; font-family: var(--label, system-ui, sans-serif); font-size: .58rem; letter-spacing: .1em; text-transform: uppercase; color: var(--mp-ui, rgba(0,0,0,.66)); opacity: .6; }
  & .mp-help { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  & .mp-v-full-width .mp-canvas { border-radius: 0; border-inline: 0; aspect-ratio: 21 / 8; min-height: 340px; }
  & .mp-desc { margin: 12px 0 0; font-size: .94rem; color: var(--soft, rgba(0,0,0,.66)); line-height: 1.6; }
  & .mp-locs { list-style: none; margin: 16px 0 0; padding: 0; display: grid; gap: 12px; }
  & .mp-loc { display: flex; gap: 10px; align-items: flex-start; padding-top: 12px; border-top: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .mp-loc .mp-pin { margin-top: 4px; flex: 0 0 auto; box-shadow: none; }
  & .mp-loc-body { display: grid; gap: 2px; }
  & .mp-loc-title { font-family: var(--display, Georgia, serif); }
  & .mp-loc-address, & .mp-loc-desc { font-size: .9rem; color: var(--soft, rgba(0,0,0,.62)); }
  & .mp-link { font-size: .85rem; }
  @media (max-width: 559px) { & .mp-canvas { min-height: 220px; aspect-ratio: 4 / 3; } & .mp-pin-label { display: none; } }
}`)
      + `\n  <div class="mp mp-design-${s.design} mp-v-${variant}${drag}" data-nn-settings="${settings}">
    <div class="mp-head">
      <p class="mp-title">${esc(s.title)}</p>
      <p class="mp-address">${esc(s.address)}</p>${locationLink}
    </div>
    <div class="mp-canvas" data-mp-zoom="${s.zoom}" data-mp-lat="${Number.isFinite(lat0) ? lat0 : ""}" data-mp-lng="${Number.isFinite(lng0) ? lng0 : ""}" tabindex="0" role="region" aria-roledescription="map" aria-label="${esc(`Map of ${s.title || s.address}`)}" aria-describedby="${uid}-help"><div class="mp-stage">${surface}${pins}</div>${views}${zoomCtl}${street}${directions}${geoUi}<span class="mp-help" id="${uid}-help">${esc(help)}</span></div>
    ${s.description ? `<p class="mp-desc">${esc(s.description)}</p>` : ""}${list}
  </div>${script}\n${foot("map")}`;
  },
  extract: (html) => {
    if (!html.includes('data-component="map"')) {
      throw new WebnetesError(`citizen "map" extract: the data-component="map" anchor is missing — this markup is not this citizen's render`);
    }
    return readSettings(html, "map");
  },
};
