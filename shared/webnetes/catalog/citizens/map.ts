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
// Those controls are LIVE here, not decoration: the canvas pans by drag (or
// arrow keys), zooms by the +/− control, wheel-with-modifier and keyboard,
// switches between the map and satellite surfaces, and every location gets a
// pin. The Offline Law (docs/webnetes-ground-laws.md statute 6) forbids external
// subresources, so the tile surface is drawn locally (an inline SVG street
// grid) rather than fetched from Google; Directions and Street View are
// navigation anchors, which the same statute explicitly permits. Street View
// deep-links when the Address is a "lat,lng" pair (the manual's own FAQ tells
// authors to paste coordinates there); otherwise it opens Google Maps at the
// address, where Street View is one click away. Link cannot be an anchor, a
// lightbox or a page top/bottom (Wix's restriction), so such a value is refused
// at render and the location shows as plain text.
import { esc, spine, foot } from "../spine.ts";
import { WebnetesError } from "../../errors.ts";
import type { PropSpec, CitizenDef } from "../types.ts";
import { color, encodeSettings, int, lines, onOff, oneOf, readSettings, str } from "./settings.ts";

const VARIANTS = ["map", "full-width"] as const;
type Variant = (typeof VARIANTS)[number];

const mapSpecs: PropSpec[] = [
  { name: "manage", tier: "recommended", type: "enum", label: "Manage Locations", options: ["one", "multiple"], description: "Wix's One location / Multiple locations choice. Multiple puts every address on the map and lists them under it." },
  { name: "title", tier: "recommended", type: "text", label: "Location title", description: "The place's name, shown above the address and on the pin's label." },
  { name: "address", tier: "recommended", type: "text", label: "Address", description: "The street address the pin marks; it is also the Directions destination. Coordinates (lat,lng) are accepted, as the Wix manual advises." },
  { name: "description", tier: "advanced", type: "longtext", label: "Description", description: "A short note about the place — opening hours, the door to use, parking." },
  { name: "link", tier: "advanced", type: "text", label: "Link", description: "An optional destination URL for the location. Wix forbids anchors, lightboxes and page top/bottom here." },
  { name: "linkText", tier: "advanced", type: "text", label: "Link text", description: "The words that carry the location link, when a destination is set." },
  { name: "moreLocations", tier: "advanced", type: "longtext", label: "More locations", whenVariant: "map", description: "Additional pins when Manage Locations is Multiple — one per line: Title | Address | Description | Link | Link text." },
  { name: "zoom", tier: "recommended", type: "range", label: "Zoom", range: [1, 20], step: 1, unit: "\u00d7", description: "The zoom the map opens at — higher numbers show a smaller area. Visitors can change it with the zoom control." },
  { name: "showViews", tier: "advanced", type: "enum", label: "Show map and satellite views", options: ["off", "on"], description: "On: visitors can switch between the map and satellite views. Off: they cannot." },
  { name: "showZoom", tier: "advanced", type: "enum", label: "Show zoom control", options: ["off", "on"], description: "On: visitors can change the zoom with the + and − controls. Off: the opening zoom stays fixed." },
  { name: "showStreetView", tier: "advanced", type: "enum", label: "Show Street View control", options: ["off", "on"], description: "On: visitors can open Google Street View for the location. Off: no Street View affordance." },
  { name: "showDirections", tier: "advanced", type: "enum", label: "Show Directions link", options: ["off", "on"], description: "On: visitors can click Directions to find their way to the location. Off: no directions service." },
  { name: "allowDrag", tier: "advanced", type: "enum", label: "Allow dragging", options: ["off", "on"], description: "On: visitors can click and drag the map. Off: the map stays put (the keyboard still pans it)." },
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

/** The manual's FAQ: "paste coordinates ... into the Address field". A
 *  "lat,lng" pair is a real destination for Directions and Street View. */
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
 *  the author pasted coordinates into Address (Wix's own FAQ), deep-link the
 *  panorama; otherwise open Google Maps at the address, where Street View is
 *  one click away. Both are navigation anchors, which the Offline Law permits. */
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

// ---- the local tile surface ------------------------------------------------
// Google's tiles are an external subresource, which statute 6 refuses. The
// surface below is drawn locally: a deterministic street grid seeded by the
// address, so the same address always draws the same map and the bytes stay
// reproducible. It is a real pan/zoom surface, not a ruled backdrop.

const hashSeed = (s: string): number => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

/** A stable pseudo-random fraction in [0, 1) — no Math.random in render. */
const fraction = (seed: number, i: number): number => {
  let x = (seed ^ Math.imul(i + 1, 0x9e3779b1)) >>> 0;
  x = Math.imul(x ^ (x >>> 15), 0x85ebca6b) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
};

const mapSurface = (address: string): string => {
  const seed = hashSeed(address);
  const blocks: string[] = [];
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 6; col++) {
      const i = row * 6 + col;
      if (fraction(seed, i + 1600) < 0.1) continue; // an open square in the grid
      const x = 22 + col * 126 + Math.round(fraction(seed, i) * 10);
      const y = 22 + row * 138 + Math.round(fraction(seed, i + 400) * 10);
      const w = 80 + Math.round(fraction(seed, i + 800) * 26);
      const h = 86 + Math.round(fraction(seed, i + 1200) * 28);
      blocks.push(`<rect class="mp-block" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`);
    }
  }
  return `<svg class="mp-surface" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <rect class="mp-land" width="800" height="600"/>
        <g class="mp-blocks">${blocks.join("")}</g>
        <rect class="mp-park" x="574" y="${40 + Math.round(fraction(seed, 9) * 60)}" width="176" height="126" rx="6"/>
        <path class="mp-water" d="M0 466 C 110 430 176 516 292 492 S 452 424 548 452 L 548 600 L 0 600 Z"/>
        <path class="mp-rail" d="M0 556 L 800 500"/>
        <path class="mp-road-casing" d="M0 306 H800 M404 0 V600"/>
        <path class="mp-road-major" d="M0 306 H800 M404 0 V600"/>
        <g class="mp-roads">
          <path d="M148 0 V600 M272 0 V600 M526 0 V600 M650 0 V600" />
          <path d="M0 160 H800 M0 444 H800" />
        </g>
        <text class="mp-roadlabel" x="416" y="298">Market Road</text>
        <text class="mp-roadlabel" x="416" y="462">Second Avenue</text>
      </svg>`;
};

/** Pin positions in stage percentages. The first pin is centred (the map opens
 *  on it); each extra pin sits on a deterministic golden-angle ring so a
 *  multiple-location map shows them all without overlap. */
const pinPosition = (i: number): { x: number; y: number } => {
  if (i === 0) return { x: 50, y: 50 };
  const angle = i * 2.399963229728653;
  const radius = 14 + (i % 3) * 4;
  return { x: 50 + Math.cos(angle) * radius, y: 50 + Math.sin(angle) * radius * 0.72 };
};

const canvasPin = (
  loc: MapLocation,
  i: number,
  s: MapSettings,
): string => {
  const pos = pinPosition(i);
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
    const locationLink = dest
      ? `\n    <a class="mp-link" href="${esc(dest)}" target="_blank" rel="noopener">${esc(s.linkText)}</a>`
      : "";
    const directions = s.showDirections === "on" && s.address
      ? `\n      <a class="mp-dir" href="${directionsHref(s.address)}" target="_blank" rel="noopener">Directions</a>`
      : "";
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
    const many = s.manage === "multiple" && s.moreLocations.trim().length > 0;
    const first: MapLocation = { title: s.title, address: s.address, description: s.description, link: s.link, linkText: s.linkText };
    const extra = many ? moreLocations(s.moreLocations) : [];
    const all = [first, ...extra];
    const list = many
      ? `\n  <ul class="mp-locs">\n${all.map((loc, i) => locationBlock(loc, i, s.pinImage)).join("\n")}\n  </ul>`
      : "";
    const drag = s.allowDrag === "on" ? " mp-drag" : "";
    const pins = all.map((loc, i) => canvasPin(loc, i, s)).join("");
    const help = `Use the arrow keys to pan and plus or minus to zoom.`;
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
  else if(k==="-"||k==="_")zoom(-1);
  else used=false;
  if(used){e.preventDefault();draw();}
});
c.addEventListener("wheel",function(e){
  if(!e.ctrlKey&&!e.metaKey)return;
  e.preventDefault();zoom(e.deltaY<0?1:-1);
},{passive:false});
draw();`);
    const script = `<script data-nn-map>(function(){
var r=document.currentScript.closest(".nn-map");if(!r)return;
var c=r.querySelector(".mp-canvas"),st=r.querySelector(".mp-stage");
if(!c||!st)return;
var min=1,max=20,z=parseFloat(c.getAttribute("data-mp-zoom"))||12;
if(!isFinite(z))z=12;
var x=0,y=0,zin=r.querySelector(".mp-zin"),zout=r.querySelector(".mp-zout");
function draw(){
  var sc=Math.pow(1.18,z-12);
  st.style.transform="translate("+x+"px,"+y+"px) scale("+sc.toFixed(3)+")";
  st.style.setProperty("--mp-inv",(1/sc).toFixed(3));
  if(zin)zin.disabled=z>=max;
  if(zout)zout.disabled=z<=min;
}
function zoom(d){var n=Math.max(min,Math.min(max,z+d));if(n!==z){z=n;draw();}}
${wire.join("\n")}
})();</script>`;
    return spine("map", `.nn-map {
  & .mp { --mp-pin: ${s.pinColor}; --mp-land: #f6f2e8; --mp-block: #e4dccb; --mp-road: #ffffff; --mp-roadline: #d9d0bd; --mp-water: #c3dce2; --mp-park: #d8e5c3; --mp-ui: #24211c; --mp-ui-bg: rgba(255,255,255,.9); --mp-ui-line: rgba(0,0,0,.18); }
  & .mp-design-slate { --mp-land: #232830; --mp-block: #2f353e; --mp-road: #4c5560; --mp-roadline: #171b21; --mp-water: #1d2f3a; --mp-park: #31422c; --mp-ui: #f2f0ea; --mp-ui-bg: rgba(20,24,28,.78); --mp-ui-line: rgba(255,255,255,.28); }
  & .mp-design-terrain { --mp-land: #eef0e2; --mp-block: #dde3c9; --mp-road: #faf9ef; --mp-roadline: #ccd3b8; --mp-water: #bfd8dc; --mp-park: #c4dcaa; }
  & .mp-view-satellite { --mp-land: #3c4a2f; --mp-block: #5a5c50; --mp-road: #b9b3a1; --mp-roadline: #232a1e; --mp-water: #29414c; --mp-park: #465c33; --mp-ui: #f5f2e8; --mp-ui-bg: rgba(18,22,16,.78); --mp-ui-line: rgba(255,255,255,.28); }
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
  & .mp-block { fill: var(--mp-block, #e4dccb); }
  & .mp-park { fill: var(--mp-park, #d8e5c3); }
  & .mp-water { fill: var(--mp-water, #c3dce2); }
  & .mp-road-casing { fill: none; stroke: var(--mp-roadline, #d9d0bd); stroke-width: 20; }
  & .mp-road-major { fill: none; stroke: var(--mp-road, #fff); stroke-width: 14; }
  & .mp-roads { fill: none; stroke: var(--mp-road, #fff); stroke-width: 7; opacity: .9; }
  & .mp-rail { fill: none; stroke: var(--mp-roadline, #d9d0bd); stroke-width: 3; stroke-dasharray: 2 9; }
  & .mp-roadlabel { fill: var(--mp-ui, #24211c); opacity: .5; font-family: var(--label, system-ui, sans-serif); font-size: 11px; letter-spacing: .16em; text-transform: uppercase; }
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
    <div class="mp-canvas" data-mp-zoom="${s.zoom}" tabindex="0" role="region" aria-roledescription="map" aria-label="${esc(`Map of ${s.title || s.address}`)}" aria-describedby="${uid}-help"><div class="mp-stage">${mapSurface(s.address)}${pins}</div>${views}${zoomCtl}${street}${directions}<span class="mp-credit" aria-hidden="true">Map preview</span><span class="mp-help" id="${uid}-help">${esc(help)}</span></div>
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
