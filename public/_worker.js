// roster/site-map.js
var APEX = "nanonetes.com";
var SITES = {
  "anjali": "anjali-gupta",
  "aprajita": "aprajita-khanna",
  "deepak": "deepak-nandvanshi",
  "deepali": "deepali-srivastava",
  "geeta": "geeta-pande",
  "kajal": "kajal-sharma",
  "mehak": "mehak-arora",
  "namrata": "namrata-singh",
  "neha": "neha-nakra",
  "preeti": "preeti-upadhyaya",
  "priyanka": "priyanka-srivastava",
  "sadaf": "sadaf-rais",
  "sarita": "sarita-chauhan",
  "shireen": "shireen-dargan",
  "shreya": "shreya-tyagi",
  "tanya": "tanya-dixit",
  "vineeta": "vineeta-motiani",
  "arati-bhatt": "arati-bhatt",
  "surabhi-sengar": "surabhi-sengar",
  "nimesh-g-desai": "nimesh-g-desai",
  "udayan-mental-health": "udayan-mental-health",
  "dr-megha": "dr-megha",
  "aarushi": "aarushi-dewan",
  "owais": "owais-farooqui",
  "vijayta": "vijayta-jagnani",
  "pinky": "pinky-goswami",
  "shilpa": "shilpa-gupta",
  "archana": "archana-krishna",
  "harshmeet": "harshmeet-kaur",
  "kavita": "kavita-dhingra",
  "megha-psych": "megha-psych",
  "rachna": "rachna-khanna-singh",
  "psychline": "psychline"
};

// workers/platform/admin-nav.ts
var ADMIN_SLOT = "<!--admin-nav--><!--/admin-nav-->";
var ADMIN_ROW = (links = true) => `<div class="nn-admin" data-admin="1"><span class="nn-admin-label">Your company</span>` + (links ? `<a href="https://admin.nanonetes.com/">Admin</a><a href="https://crm.nanonetes.com/">CRM</a><a href="https://mail.nanonetes.com/">Mail</a>` : "") + `</div>`;
var AUTH_SLOT = '<div class="auth-slot" id="auth-slot"><a class="auth-signin" href="/account/">Sign in</a></div>';
function withAuthSlot(html, email) {
  if (!email) return html;
  const at = html.indexOf(AUTH_SLOT);
  if (at < 0) return html;
  const initial = (email[0] || "n").toUpperCase();
  const chip = `<div class="auth-slot" id="auth-slot"><details class="auth-account"><summary><span class="auth-monogram">${initial}</span><span class="auth-label">${email.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c])}</span></summary></details></div>`;
  return html.slice(0, at) + chip + html.slice(at + AUTH_SLOT.length);
}
async function proveIdentity(req, fetchImpl = fetch) {
  const seen = (req.headers.get("Cookie") || "").split(";").map((part) => part.trim()).filter((part) => part.startsWith(SESSION_COOKIE + "="));
  if (seen.length !== 1) return null;
  const token2 = seen[0].slice(SESSION_COOKIE.length + 1);
  if (!SESSION_SHAPE.test(token2)) return null;
  try {
    const res = await fetchImpl(`${AUTH_HOST}/api/me`, {
      method: "GET",
      headers: { cookie: `${SESSION_COOKIE}=${token2}`, accept: "application/json" },
      redirect: "manual",
      signal: AbortSignal.timeout(5e3)
    });
    if (!res.ok) return null;
    const body = await res.json();
    const user = body?.user;
    if (!user || typeof user.id !== "string" || !user.id) return null;
    return typeof user.email === "string" && user.email ? user.email : null;
  } catch {
    return null;
  }
}
function withAdminNav(html, admin) {
  const at = html.indexOf(ADMIN_SLOT);
  if (at < 0) return html;
  if (!admin) return html;
  return html.slice(0, at) + ADMIN_ROW() + html.slice(at + ADMIN_SLOT.length);
}
var SESSION_COOKIE = "nn_session";
var SESSION_SHAPE = /^[a-f0-9]{64}$/;
var AUTH_HOST = "https://auth.nanonetes.com";
async function proveAdmin(req, fetchImpl = fetch) {
  const seen = (req.headers.get("Cookie") || "").split(";").map((part) => part.trim()).filter((part) => part.startsWith(SESSION_COOKIE + "="));
  if (seen.length !== 1) return false;
  const token2 = seen[0].slice(SESSION_COOKIE.length + 1);
  if (!SESSION_SHAPE.test(token2)) return false;
  try {
    const res = await fetchImpl(`${AUTH_HOST}/api/me`, {
      method: "GET",
      headers: { cookie: `${SESSION_COOKIE}=${token2}`, accept: "application/json" },
      redirect: "manual",
      signal: AbortSignal.timeout(5e3)
    });
    if (!res.ok) return false;
    const body = await res.json();
    return body?.user?.isAdmin === true;
  } catch {
    return false;
  }
}

// shared/webnetes/canon-document.ts
var escapeText = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
var scriptLiteral = (value) => JSON.stringify(value).replaceAll("<", "\\u003c").replaceAll("\u2028", "\\u2028").replaceAll("\u2029", "\\u2029");
var sizeMessage = "webnetes:canon-height";
var canonFrameSizingScript = `addEventListener('message',function(e){
  var d=e.data;if(!d||d.type!=='${sizeMessage}'||!Number.isFinite(d.height)||e.origin!=='null')return;
  for(var f of document.querySelectorAll('iframe[data-canon-frame]')){
    if(f.contentWindow!==e.source)continue;
    var h=Math.min(8192,Math.max(24,Math.ceil(d.height)))+'px';
    if(f.style.height!==h)f.style.height=h;
    break;
  }
});`;
function canonDocument(instance) {
  const policy = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data: blob: https: http:; media-src 'self' data: blob: https: http:; font-src 'self' data: https: http:; connect-src 'none'; object-src 'none'; frame-src 'none'; worker-src 'none'; form-action 'none'; base-uri 'none'";
  const boot = `var mount=document.getElementById('mount');
  var media="data: blob:";
  try{var base=new URL(document.baseURI);if(base.protocol==='http:'||base.protocol==='https:')media+=' '+base.origin+'/studio/canon-data/assets/';}catch{}
  ${instance.allowLinkedMedia === true ? "media+=' https:';" : ""}
  var gate=document.createElement('meta');gate.httpEquiv='Content-Security-Policy';gate.content='img-src '+media+'; media-src '+media+'; font-src '+media;document.head.append(gate);
  var data=${scriptLiteral({ html: instance.html, css: instance.css, js: instance.js, tokens: instance.tokens ?? {} })};
  var style=document.createElement('style');style.textContent=data.css;document.head.append(style);
  mount.innerHTML=data.html;
  if(Object.keys(data.tokens).length){
    var overrides=document.createElement('style');document.head.append(overrides);
    var sheet=overrides.sheet;sheet.insertRule(':root,#mount,#mount *,#mount *::before,#mount *::after{}');
    for(var [key,value] of Object.entries(data.tokens))if(key.startsWith('--c-')&&typeof value==='string')sheet.cssRules[0].style.setProperty(key,value,'important');
  }
  var last=-1,queued=false;
  function measure(){queued=false;var h=Math.ceil(mount.getBoundingClientRect().height);if(h!==last){last=h;parent.postMessage({type:'${sizeMessage}',height:h},'*')}}
  function queue(){if(!queued){queued=true;requestAnimationFrame(measure)}}
  new ResizeObserver(queue).observe(mount);addEventListener('load',queue);queue();
  var behavior=document.createElement('script');behavior.textContent='(function(){\\n'+data.js+'\\n;if(typeof mountComponent==="function"){var stop=mountComponent(document.getElementById("mount"));if(typeof stop==="function")addEventListener("pagehide",stop,{once:true})}\\n})();';document.body.append(behavior);`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${policy}"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeText(instance.name)}</title><style>:root{color-scheme:light dark}body{margin:0}#mount{display:flow-root;min-inline-size:0}</style></head><body><main id="mount"></main><script>(function(){${boot}})();<\/script></body></html>`;
}

// shared/webnetes/tiers.ts
var MEDIA_TIERS = { xs: 480, sm: 768, md: 1024, lg: 1280, xl: 1536 };

// shared/webnetes/breakpoints.ts
var DESKTOP_MIN = 1001;
var MIN_VIEWPORT = 320;
var MAX_ADDITIONAL_BREAKPOINTS = 3;
var BUILTIN_BREAKPOINTS = [
  { id: "desktop", label: "Desktop", min: DESKTOP_MIN, max: null, editingWidth: null },
  { id: "tablet", label: "Tablet", min: 751, max: 1e3, editingWidth: 768 },
  { id: "mobile", label: "Mobile", min: 320, max: 750, editingWidth: 390 }
];
var RESERVED_BREAKPOINT_IDS = BUILTIN_BREAKPOINTS.map((b) => b.id);
function additionalMaxOK(max, taken = []) {
  return Number.isInteger(max) && max > MIN_VIEWPORT && max < DESKTOP_MIN && !taken.includes(max);
}
function overrideBreakpoints(additional) {
  const list = [
    { id: "tablet", max: 1e3 },
    { id: "mobile", max: 750 }
  ];
  for (const a of additional ?? []) list.push({ id: a.id, max: a.max });
  return list.sort((a, b) => b.max - a.max);
}

// shared/webnetes/worlds.ts
var WORLDS = {
  beauty: { label: "Beauty & Bridal", light: { paper: "#faf6f1", ink: "#2b2420", soft: "#6f6259", accent: "#9c5a4c", "accent-soft": "rgba(156,90,76,.14)", line: "rgba(43,36,32,.16)", card: "#fffdf9" }, dark: { paper: "#191412", ink: "#ede4da", soft: "#a89a8e", accent: "#d29486", "accent-soft": "rgba(210,148,134,.13)", line: "rgba(237,228,218,.18)", card: "#221b18" } },
  interiors: { label: "Interiors & Spaces", light: { paper: "#f4f1ea", ink: "#3b3126", soft: "#857b6e", accent: "#a98d5f", "accent-soft": "rgba(169,141,95,.15)", line: "rgba(59,49,38,.18)", card: "#fffdf6" }, dark: { paper: "#1c1915", ink: "#e4dcc8", soft: "#a39a8a", accent: "#c9ae7c", "accent-soft": "rgba(201,174,124,.14)", line: "rgba(228,220,200,.2)", card: "#262119" } },
  wellness: { label: "Nutrition & Mind", light: { paper: "#f5f7f2", ink: "#26332b", soft: "#66756c", accent: "#4f7a5e", "accent-soft": "rgba(79,122,94,.14)", line: "rgba(38,51,43,.17)", card: "#fdfefb" }, dark: { paper: "#151b17", ink: "#e2e8df", soft: "#93a298", accent: "#8fb99e", "accent-soft": "rgba(143,185,158,.13)", line: "rgba(226,232,223,.19)", card: "#1c2420" } },
  coaching: { label: "Coaching & Movement", light: { paper: "#faf7f0", ink: "#23211c", soft: "#6e6a60", accent: "#a07d22", "accent-soft": "rgba(160,125,34,.15)", line: "rgba(35,33,28,.16)", card: "#fffdf7" }, dark: { paper: "#181613", ink: "#ece7da", soft: "#a29b8c", accent: "#d3ac4e", "accent-soft": "rgba(211,172,78,.14)", line: "rgba(236,231,218,.19)", card: "#201d18" } },
  bakes: { label: "Bakes & Cakes", light: { paper: "#fbf6ec", ink: "#35281e", soft: "#77664f", accent: "#b4763b", "accent-soft": "rgba(180,118,59,.15)", line: "rgba(53,40,30,.17)", card: "#fffdf6" }, dark: { paper: "#1a1410", ink: "#f0e6d6", soft: "#a8977f", accent: "#d19a5e", "accent-soft": "rgba(209,154,94,.14)", line: "rgba(240,230,214,.19)", card: "#241b14" } },
  estates: { label: "Real Estate", light: { paper: "#f7f6f3", ink: "#262b31", soft: "#68707a", accent: "#8c7a54", "accent-soft": "rgba(140,122,84,.15)", line: "rgba(38,43,49,.16)", card: "#fefdfb" }, dark: { paper: "#16191c", ink: "#e5e7e4", soft: "#98a1a8", accent: "#c0aa78", "accent-soft": "rgba(192,170,120,.14)", line: "rgba(229,231,228,.19)", card: "#1d2125" } },
  atelier: { label: "Fashion & Atelier", light: { paper: "#fbfaf8", ink: "#1e1c1a", soft: "#6c6862", accent: "#7a3b3b", "accent-soft": "rgba(122,59,59,.13)", line: "rgba(30,28,26,.15)", card: "#ffffff" }, dark: { paper: "#171514", ink: "#ece8e2", soft: "#a29c93", accent: "#c07a6f", "accent-soft": "rgba(192,122,111,.13)", line: "rgba(236,232,226,.18)", card: "#201d1b" } },
  education: { label: "Tutors & Learning", light: { paper: "#f8f7f2", ink: "#2a2d33", soft: "#6a6f78", accent: "#46617a", "accent-soft": "rgba(70,97,122,.14)", line: "rgba(42,45,51,.16)", card: "#fefdfb" }, dark: { paper: "#16181b", ink: "#e4e6ea", soft: "#99a0ab", accent: "#8ba6c0", "accent-soft": "rgba(139,166,192,.14)", line: "rgba(228,230,234,.19)", card: "#1d2024" } },
  pets: { label: "Pets & Care", light: { paper: "#f7f5ef", ink: "#2e2a22", soft: "#6f6a5c", accent: "#5a6b3f", "accent-soft": "rgba(90,107,63,.14)", line: "rgba(46,42,34,.16)", card: "#fefcf7" }, dark: { paper: "#171612", ink: "#eae6da", soft: "#a19a88", accent: "#a9ba80", "accent-soft": "rgba(169,186,128,.13)", line: "rgba(234,230,218,.18)", card: "#201e18" } },
  therapy: { label: "Psychologists", light: { paper: "#f6f7f5", ink: "#242a2b", soft: "#5f6b6b", accent: "#3f6b63", "accent-soft": "rgba(63,107,99,.14)", line: "rgba(36,42,43,.16)", card: "#fdfefd" }, dark: { paper: "#151a1a", ink: "#e3e9e8", soft: "#93a3a1", accent: "#7fb0a6", "accent-soft": "rgba(127,176,166,.13)", line: "rgba(227,233,232,.19)", card: "#1b2222" } }
};

// shared/webnetes/layout/page-model.ts
var cssLen = (v) => v === void 0 ? "0" : typeof v === "number" ? `${v}px` : v;
var SLOT_IDS = ["header", "sidebar-left", "main", "sidebar-right", "footer"];
var tokenSlug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
var CUSTOM_PLACEMENTS = ["head", "body-start", "body-end"];
var CUSTOM_CATEGORIES = ["essential", "marketing", "analytic", "functional"];
var CUSTOM_SCOPES = ["all-pages", "specific-pages"];
var CUSTOM_LOADS = ["once-per-visit", "each-page-view"];
var SITE_CUSTOM_HOME = "home";
function siteCustomId(c) {
  const key = JSON.stringify([
    c.name,
    c.code,
    c.placement,
    c.category,
    c.scope,
    c.load ?? "",
    c.pages ?? []
  ]);
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return "sc-" + h.toString(36);
}
var siteCustomAppliesTo = (c, pageName) => c.scope === "all-pages" || (c.pages ?? []).includes(pageName);
function pageNameOfSlug(slug) {
  const tilde = slug.indexOf("~");
  return tilde === -1 ? SITE_CUSTOM_HOME : slug.slice(tilde + 1);
}
var THEMES = WORLDS;
var esc = (s) => s.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;");
var GRID = {
  single: "minmax(0, 1fr)",
  "with-left-sidebar": "minmax(0, 280px) minmax(0, 1fr)",
  "with-right-sidebar": "minmax(0, 1fr) minmax(0, 280px)",
  "both-sidebars": "minmax(0, 240px) minmax(0, 1fr) minmax(0, 240px)"
};
function slotTag(id) {
  if (id === "header") return "header";
  if (id === "main") return "main";
  if (id === "sidebar-left" || id === "sidebar-right") return "aside";
  return "div";
}
var fxEntranceOf = (fx) => {
  const e = fx?.entrance;
  if (e === void 0) return void 0;
  return typeof e === "string" ? { preset: e } : e;
};
var fxTargetSel = (i) => {
  const t = i.target;
  return t && t !== "self" ? t : "";
};
function fxInteractionDecls(i, p) {
  switch (i.preset) {
    case "expand":
      return `transform:scale(var(--nn-${p}-scale,1.05))`;
    case "shrink":
      return `transform:scale(var(--nn-${p}-scale,.95))`;
    case "skew":
      return `transform:skewX(var(--nn-${p}-angle,8deg))`;
    case "rotate":
      return `transform:rotate(var(--nn-${p}-angle,8deg))`;
    case "move":
      return `transform:translate(calc(cos(var(--nn-${p}-dir,0deg)) * var(--nn-${p}-dist,16px)), calc(sin(var(--nn-${p}-dir,0deg)) * var(--nn-${p}-dist,16px)))`;
    case "twist":
      return `transform:rotate(var(--nn-${p}-angle,8deg)) scale(var(--nn-${p}-scale,1.04))`;
    case "fade":
      return `opacity:.35`;
    case "appear":
      return `opacity:1`;
    case "color":
      return `background-color:var(--accent,currentColor)`;
  }
}
var FX_ENTRANCE_CSS = {
  rise: "@keyframes nn-ent-rise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}",
  fade: "@keyframes nn-ent-fade{from{opacity:0}to{opacity:1}}",
  zoom: "@keyframes nn-ent-zoom{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}",
  slide: "@keyframes nn-ent-slide{from{opacity:0;transform:translateX(-28px)}to{opacity:1;transform:none}}",
  spin: "@keyframes nn-ent-spin{from{opacity:0;transform:rotate(var(--nn-ent-dir,180deg)) scale(.92)}to{opacity:1;transform:none}}",
  flip: "@keyframes nn-ent-flip{from{opacity:0;transform:perspective(600px) rotateY(var(--nn-ent-dir,90deg))}to{opacity:1;transform:none}}",
  expand: "@keyframes nn-ent-expand{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:none}}",
  shrink: "@keyframes nn-ent-shrink{from{opacity:0;transform:scale(1.08)}to{opacity:1;transform:none}}"
};
function fxLoopKeyframes(name, preset, active) {
  const mid = Math.round(active / 2 * 100) / 100;
  switch (preset) {
    case "pulse":
      return `@keyframes ${name}{0%,100%{transform:scale(1)}${mid}%{transform:scale(var(--nn-loop-scale,1.06))}}`;
    case "float":
    case "bounce": {
      const move = "transform:translate(calc(cos(var(--nn-loop-dir,270deg)) * var(--nn-loop-dist,16px)),calc(sin(var(--nn-loop-dir,270deg)) * var(--nn-loop-dist,16px)))";
      return `@keyframes ${name}{0%,100%{transform:none}${mid}%{${move}}}`;
    }
    case "sway":
      return `@keyframes ${name}{0%,100%{transform:rotate(calc(var(--nn-loop-angle,4deg) * -1))}${mid}%{transform:rotate(var(--nn-loop-angle,4deg))}}`;
    case "spin":
      return `@keyframes ${name}{0%{transform:rotate(0)}${active}%{transform:rotate(var(--nn-loop-turn,360deg))}100%{transform:rotate(var(--nn-loop-turn,360deg))}}`;
    case "shake": {
      const p = (f) => Math.round(active * f * 100) / 100;
      const left = "transform:translateX(calc(var(--nn-loop-dist,16px) * -1))";
      const right = "transform:translateX(var(--nn-loop-dist,16px))";
      return `@keyframes ${name}{0%,${active}%,100%{transform:none}${p(0.2)}%{${left}}${p(0.4)}%{${right}}${p(0.6)}%{${left}}${p(0.8)}%{${right}}}`;
    }
    case "fade":
      return `@keyframes ${name}{0%,100%{opacity:1}${mid}%{opacity:var(--nn-loop-fade,.4)}}`;
  }
}
function renderSections(sections, lookup, collections, slotId, overrideBps) {
  const ordinals = /* @__PURE__ */ new Map();
  return (sections ?? []).map((s) => {
    if (s.hidden) return null;
    const c = lookup(s.kind);
    const variant = s.variant ?? c.variants[0] ?? "";
    const n = (ordinals.get(s.kind) ?? 0) + 1;
    ordinals.set(s.kind, n);
    const label = s.label === void 0 ? "" : ` label="${encodeURIComponent(s.label)}"`;
    const w = s.size?.w === void 0 ? "" : ` w="${s.size.w}"`;
    const h = s.size?.h === void 0 ? "" : ` h="${s.size.h}"`;
    const stEnc = s.style === void 0 ? "" : ` style="${encodeURIComponent(JSON.stringify(s.style))}"`;
    const pEnc = s.pos === void 0 ? "" : ` pos="${encodeURIComponent(JSON.stringify(s.pos))}"`;
    const gEnc = s.grid === void 0 ? "" : ` grid="${encodeURIComponent(JSON.stringify(s.grid))}"`;
    const bEnc = s.bp === void 0 ? "" : ` bp="${encodeURIComponent(JSON.stringify(s.bp))}"`;
    const bindEnc = s.bind === void 0 || Object.keys(s.bind).length === 0 ? "" : ` bind="${encodeURIComponent(JSON.stringify(s.bind))}"`;
    const stl = [];
    if (s.size?.w !== void 0) stl.push(`width:${s.size.w}px`, "margin-inline:auto");
    if (s.size?.h !== void 0) stl.push(`height:${s.size.h}px`);
    if (s.pos) stl.push(s.style?.absolutized ? "position:absolute" : "position:relative", `left:${s.pos.x}px`, `top:${s.pos.y}px`);
    else if (s.style?.absolutized) stl.push("position:absolute", "left:0px", "top:0px");
    if (s.grid) {
      if (s.grid.c !== void 0 || s.grid.span !== void 0) stl.push(`grid-column:${s.grid.c ?? "auto"} / span ${s.grid.span ?? 12}`);
      if (s.grid.r !== void 0 || s.grid.rspan !== void 0) stl.push(`grid-row:${s.grid.r ?? "auto"} / span ${s.grid.rspan ?? 1}`);
    }
    if (s.style?.align) stl.push(`text-align:${s.style.align}`);
    if (s.style?.valign) stl.push(`align-self:${s.style.valign}`);
    if (s.style?.width !== void 0) stl.push(`max-width:${s.style.width}px`, "margin-inline:auto");
    else if (s.style?.stretch) stl.push("max-width:100%", "margin-inline:auto");
    if (s.style?.padSides) {
      const ps = s.style.padSides;
      stl.push(`padding:${cssLen(ps.t)} ${cssLen(ps.r)} ${cssLen(ps.b)} ${cssLen(ps.l)}`);
    } else if (s.style?.pad !== void 0) stl.push(`padding:${cssLen(s.style.pad)}`);
    if (s.style?.dock === "left" && (s.style.width !== void 0 || s.style.stretch)) stl.push("margin-left:0", "margin-right:auto");
    else if (s.style?.dock === "right" && (s.style.width !== void 0 || s.style.stretch)) stl.push("margin-left:auto", "margin-right:0");
    else if (s.style?.dock === "center" && (s.style.width !== void 0 || s.style.stretch)) stl.push("margin-inline:auto");
    if (s.style?.fontSize !== void 0) stl.push(`font-size:${s.style.fontSize}px`);
    if (s.style?.fontWeight !== void 0) stl.push(`font-weight:${s.style.fontWeight}`);
    if (s.style?.textColor) stl.push(`color:${s.style.textColor}`);
    if (s.style?.bg) stl.push(`background:${s.style.bg}`);
    if (s.style?.fontFamily) stl.push(`font-family:${s.style.fontFamily}`);
    if (s.style?.opacity !== void 0) stl.push(`opacity:${s.style.opacity / 100}`);
    if (s.style?.z !== void 0) stl.push(`z-index:${s.style.z}`);
    if (s.style?.lineHeight !== void 0) stl.push(`line-height:${s.style.lineHeight}`);
    if (s.style?.letterSpacing !== void 0) stl.push(`letter-spacing:${s.style.letterSpacing}px`);
    if (s.style?.textTransform) stl.push(`text-transform:${s.style.textTransform}`);
    if (s.style?.radiusCorners) {
      const c2 = s.style.radiusCorners;
      stl.push(`border-radius:${c2.tl ?? 0}px ${c2.tr ?? 0}px ${c2.br ?? 0}px ${c2.bl ?? 0}px`);
    } else if (s.style?.radius !== void 0) stl.push(`border-radius:${s.style.radius}px`);
    if (s.style?.borderSides) {
      const b = s.style.borderSides;
      stl.push(`border-width:${b.t ?? 0}px ${b.r ?? 0}px ${b.b ?? 0}px ${b.l ?? 0}px`);
      stl.push(`border-style:${s.style.borderStyle ?? "solid"}`);
      stl.push(`border-color:${s.style.borderColor ?? "currentColor"}`);
    } else if (s.style?.borderWidth) stl.push(`border:${s.style.borderWidth}px solid ${s.style.borderColor ?? "currentColor"}`);
    if (s.style?.shadow) {
      const sh = s.style.shadow;
      stl.push(`box-shadow:${sh.x ?? 0}px ${sh.y ?? 2}px ${sh.blur ?? 8}px ${sh.spread ?? 0}px ${sh.color ?? "rgba(0,0,0,.16)"}`);
    } else if (s.style?.shadowBlur) stl.push(`box-shadow:0 2px ${s.style.shadowBlur}px rgba(0,0,0,.16)`);
    if (s.style?.marginSides) {
      const m = s.style.marginSides;
      stl.push(`margin:${cssLen(m.t)} ${cssLen(m.r)} ${cssLen(m.b)} ${cssLen(m.l)}`);
    } else if (s.style?.margin !== void 0) stl.push(`margin-bottom:${cssLen(s.style.margin)}`);
    if (s.style?.cssW !== void 0) stl.push(`width:${cssLen(s.style.cssW)}`);
    if (s.style?.cssH !== void 0) stl.push(`height:${cssLen(s.style.cssH)}`);
    if (s.style?.minW !== void 0) stl.push(`min-width:${cssLen(s.style.minW)}`);
    if (s.style?.maxW !== void 0) stl.push(`max-width:${cssLen(s.style.maxW)}`);
    if (s.style?.minH !== void 0) stl.push(`min-height:${cssLen(s.style.minH)}`);
    if (s.style?.maxH !== void 0) stl.push(`max-height:${cssLen(s.style.maxH)}`);
    if (s.style?.heightMode === "fit-screen") stl.push("min-height:100vh");
    else if (s.style?.heightMode === "auto") stl.push("height:auto");
    if (s.style?.responsive === "hug") stl.push("width:fit-content", "height:fit-content");
    else if (s.style?.responsive === "stretch") stl.push("width:100%");
    else if (s.style?.responsive === "scale") stl.push("aspect-ratio:auto");
    if (s.style?.aspectRatio) stl.push(`aspect-ratio:${s.style.aspectRatio}`);
    if (s.style?.posType === "sticky") {
      const off = s.style.pinOffset ?? 0;
      stl.push("position:sticky");
      if (s.style.pinEdge === "bottom") stl.push(`bottom:${off}px`);
      else if (s.style.pinEdge === "both") stl.push(`top:${off}px`, `bottom:${off}px`);
      else stl.push(`top:${off}px`);
    } else if (s.style?.posType === "pinned") {
      const off = s.style.pinOffset ?? 0;
      stl.push("position:fixed");
      if (s.style.pinEdge === "bottom") stl.push(`bottom:${off}px`);
      else stl.push(`top:${off}px`);
    }
    if (s.style?.overflow) stl.push(`overflow:${s.style.overflow}`);
    if (s.style?.fontMin !== void 0 && s.style?.fontMax !== void 0) {
      stl.push(`font-size:clamp(${s.style.fontMin}px,2.5vw,${s.style.fontMax}px)`);
    }
    const fx = s.style?.fx;
    const fxScope = `${slotId}-${s.kind}-${n}`;
    const fxVars = [];
    const fxCss = [];
    const fxAttrs = [];
    if (fx) {
      fxAttrs.push(`data-nn-fx-scope="${fxScope}"`);
      let loopKeyframes = "";
      let loopName = "";
      let loopTotal = 0;
      if (fx.loop) {
        const dur = fx.loop.duration ?? 2;
        const rep = fx.loop.repeatDelay ?? 0;
        const ease = fx.loop.easing ?? "linear";
        const amp = (fx.loop.intensity ?? 100) / 100;
        const dir = fx.loop.direction ?? (fx.loop.preset === "float" || fx.loop.preset === "bounce" ? 270 : 0);
        const dist = Math.round(16 * amp * 100) / 100;
        const angle = Math.round(4 * amp * 100) / 100;
        const scale = Math.round((1 + 0.06 * amp) * 1e3) / 1e3;
        const fade = Math.round((1 - 0.6 * amp) * 100) / 100;
        loopTotal = Math.round((dur + rep) * 1e3) / 1e3;
        const active = Math.round(dur / (dur + rep) * 1e4) / 100;
        loopName = `nn-loop-${fxScope}-${fx.loop.preset}`;
        fxVars.push(`--nn-loop-t:${loopTotal}s`, `--nn-loop-ease:${ease}`, `--nn-loop-dir:${dir}deg`, `--nn-loop-dist:${dist}px`, `--nn-loop-angle:${angle}deg`, `--nn-loop-scale:${scale}`, `--nn-loop-fade:${fade}`);
        fxAttrs.push(`data-nn-loop="${fx.loop.preset}"`);
        loopKeyframes = fxLoopKeyframes(loopName, fx.loop.preset, active);
      }
      const ent = fxEntranceOf(fx);
      let animParts = "";
      if (ent) {
        const dur = ent.duration ?? 0.7;
        const delay = ent.delay ?? 0;
        const ease = ent.easing ?? "ease-out";
        const dir = ent.direction ?? (ent.preset === "flip" ? 90 : ent.preset === "spin" ? 180 : 0);
        fxVars.push(`--nn-ent-d:${dur}s`, `--nn-ent-delay:${delay}s`, `--nn-ent-ease:${ease}`, `--nn-ent-dir:${dir}deg`);
        animParts = `nn-ent-${ent.preset} var(--nn-ent-d,.7s) var(--nn-ent-ease,ease-out) var(--nn-ent-delay,0s) both`;
        if (loopName) animParts += `,${loopName} var(--nn-loop-t,${loopTotal}s) var(--nn-loop-ease,linear) ${Math.round((dur + delay) * 1e3) / 1e3}s infinite`;
      } else if (loopName) {
        animParts = `${loopName} var(--nn-loop-t,${loopTotal}s) var(--nn-loop-ease,linear) 0s infinite`;
      }
      if (animParts) {
        fxCss.push(`@media (prefers-reduced-motion: no-preference){${ent ? FX_ENTRANCE_CSS[ent.preset] : ""}${loopKeyframes}[data-nn-fx-scope="${fxScope}"]{animation:${animParts}}}`);
      }
      for (const [key, inter] of [["hover", fx.hover], ["click", fx.click]]) {
        if (!inter) continue;
        const p = key === "hover" ? "hv" : "cl";
        const dur = inter.duration ?? 0.3;
        const delay = inter.delay ?? 0;
        const ease = inter.easing ?? "ease-out";
        const scale = inter.scale !== void 0 ? inter.scale / 100 : inter.preset === "shrink" ? 0.95 : inter.preset === "expand" ? 1.05 : 1.04;
        const angle = inter.angle ?? 8;
        const dist = inter.distance ?? 16;
        const dir = inter.direction ?? 0;
        fxVars.push(`--nn-${p}-d:${dur}s`, `--nn-${p}-delay:${delay}s`, `--nn-${p}-ease:${ease}`, `--nn-${p}-scale:${scale}`, `--nn-${p}-angle:${angle}deg`, `--nn-${p}-dist:${dist}px`, `--nn-${p}-dir:${dir}deg`);
        const sel = fxTargetSel(inter);
        const targetBase = sel ? `[data-nn-fx-scope="${fxScope}"] ${sel}` : `[data-nn-fx-scope="${fxScope}"]`;
        const decls = fxInteractionDecls(inter, p);
        const transition = `transition:transform var(--nn-${p}-d,.3s) var(--nn-${p}-ease,ease-out) var(--nn-${p}-delay,0s),opacity var(--nn-${p}-d,.3s) var(--nn-${p}-ease,ease-out) var(--nn-${p}-delay,0s),background-color var(--nn-${p}-d,.3s) var(--nn-${p}-ease,ease-out) var(--nn-${p}-delay,0s)`;
        if (key === "hover") {
          const trigger = inter.trigger ?? "start";
          if (trigger === "reset") {
            fxCss.push(`${targetBase}{${transition};${decls}}`);
            fxCss.push(`${targetBase}:hover{transform:none;opacity:1;background-color:inherit}`);
          } else {
            if (inter.preset === "appear") fxCss.push(`${targetBase}{opacity:.3}`);
            fxCss.push(`${targetBase}{${transition}}`);
            fxCss.push(`${targetBase}:hover{${decls}}`);
          }
        } else {
          const mode = inter.trigger ?? "toggle";
          fxAttrs.push(`data-nn-click="${mode}"`);
          if (sel) fxAttrs.push(`data-nn-click-target="${sel}"`);
          if (inter.preset === "appear") fxCss.push(`${targetBase}:not(.nn-fx-on){opacity:.3}`);
          fxCss.push(`${targetBase}{${transition}}`);
          fxCss.push(`${targetBase}.nn-fx-on{${decls}}`);
        }
      }
      if (fx.reveal) {
        const rev = fx.reveal === true ? {} : fx.reveal;
        const type = rev.type ?? "in";
        const preset = rev.preset ?? "rise";
        const dur = rev.duration ?? 0.7;
        const delay = rev.delay ?? 0;
        const ease = rev.easing ?? "ease-out";
        const dist = rev.distance ?? (preset === "fade" ? 0 : preset === "slide" ? 32 : 24);
        const scale = rev.scale !== void 0 ? rev.scale / 100 : preset === "zoom" ? 0.92 : 1;
        const dir = rev.direction ?? 90;
        const area = rev.area ?? [0, 50];
        fxVars.push(`--nn-rev-d:${dur}s`, `--nn-rev-delay:${delay}s`, `--nn-rev-ease:${ease}`, `--nn-rev-dist:${dist}px`, `--nn-rev-scale:${scale}`, `--nn-rev-dir:${dir}deg`);
        fxAttrs.push("data-nn-reveal", `data-nn-rev-type="${type}"`, `data-nn-rev-area-a="${area[0]}"`, `data-nn-rev-area-b="${area[1]}"`);
        fxCss.push(`@media (prefers-reduced-motion: no-preference){[data-nn-fx-scope="${fxScope}"]{transition:opacity var(--nn-rev-d,.7s) var(--nn-rev-ease,ease-out) var(--nn-rev-delay,0s),transform var(--nn-rev-d,.7s) var(--nn-rev-ease,ease-out) var(--nn-rev-delay,0s)}.nn-rev-hidden[data-nn-fx-scope="${fxScope}"]{opacity:0;animation:none;transform:translate(calc(cos(var(--nn-rev-dir,90deg)) * var(--nn-rev-dist,24px)), calc(sin(var(--nn-rev-dir,90deg)) * var(--nn-rev-dist,24px))) scale(var(--nn-rev-scale,.92))}}`);
      }
    }
    const styleAttr = stl.length || fxVars.length ? ` style="${stl.concat(fxVars).join(";")}"` : "";
    const fxAttr = fxAttrs.length ? " " + fxAttrs.join(" ") : "";
    const fxStyleBlock = fxCss.length ? `<style data-nn-fx>${fxCss.join("")}</style>` : "";
    const __c = c;
    const __defs = typeof __c.defaults === "function" ? __c.defaults() : __c.defaults ?? {};
    let effectiveProps = { ...__defs, ...s.props ?? {} };
    if (s.bind && collections) {
      const resolved = { ...s.props };
      for (const [prop, collName] of Object.entries(s.bind)) {
        const coll = collections.find((x) => x.name === collName);
        if (coll) {
          resolved[prop] = coll.records.map((r) => {
            const out = {};
            for (const [k, v] of Object.entries(r)) out[k] = String(v ?? "");
            return out;
          });
        }
      }
      effectiveProps = resolved;
    }
    const inner0 = c.render(effectiveProps, variant);
    const tsSlug = s.style?.ts ? tokenSlug(String(s.style.ts)) : null;
    const bpPresent = s.bp !== void 0 && Object.values(s.bp).some((v) => v !== void 0);
    const rootTagRe = /(<(?:section|div|header|footer|nav|article|main|figure|aside|blockquote|p|h[1-6]|dl|ul|ol)\b)([^>]*)/;
    const firstTag = rootTagRe.exec(inner0);
    const existingRootId = firstTag ? /\sid="([^"]*)"/.exec(firstTag[2] ?? "")?.[1] : void 0;
    const bpScope = bpPresent ? existingRootId ?? `${slotId}-${s.kind}-${n}` : "";
    const bpIdAttr = bpScope && existingRootId === void 0 ? ` id="${bpScope}"` : "";
    const inner = styleAttr || tsSlug || fxAttr || bpIdAttr ? inner0.replace(rootTagRe, (_m, tag, rest) => {
      let attrs = rest;
      if (tsSlug) {
        const cm = attrs.match(/\s*class="([^"]*)"/);
        if (cm) attrs = attrs.replace(cm[0], ` class="${cm[1]} nn-ts-${tsSlug}"`);
        else attrs = ` class="nn-ts-${tsSlug}"` + attrs;
      }
      return tag + bpIdAttr + (styleAttr ?? "") + attrs + fxAttr;
    }) : inner0;
    const bpCss = [];
    const bpStyle = (o) => {
      const t = [];
      if (!o) return t;
      if (o.hidden) t.push("display:none");
      if (o.order !== void 0) t.push(`order:${o.order}`);
      if (o.align) t.push(`text-align:${o.align}`);
      if (o.valign) t.push(`align-self:${o.valign}`);
      if (o.width !== void 0) t.push(`max-width:${o.width}px`, "margin-inline:auto");
      if (o.padSides) {
        const ps = o.padSides;
        t.push(`padding:${cssLen(ps.t)} ${cssLen(ps.r)} ${cssLen(ps.b)} ${cssLen(ps.l)}`);
      } else if (o.pad !== void 0) t.push(`padding:${cssLen(o.pad)}`);
      if (o.fontSize !== void 0) t.push(`font-size:${o.fontSize}px`);
      if (o.fontWeight !== void 0) t.push(`font-weight:${o.fontWeight}`);
      if (o.textColor) t.push(`color:${o.textColor}`);
      if (o.bg) t.push(`background:${o.bg}`);
      if (o.fontFamily) t.push(`font-family:${o.fontFamily}`);
      if (o.borderSides) {
        const b = o.borderSides;
        t.push(`border-width:${b.t ?? 0}px ${b.r ?? 0}px ${b.b ?? 0}px ${b.l ?? 0}px`);
        t.push(`border-style:${o.borderStyle ?? "solid"}`);
        t.push(`border-color:${o.borderColor ?? "currentColor"}`);
      } else if (o.borderWidth) t.push(`border:${o.borderWidth}px solid ${o.borderColor ?? "currentColor"}`);
      if (o.radiusCorners) {
        const c2 = o.radiusCorners;
        t.push(`border-radius:${c2.tl ?? 0}px ${c2.tr ?? 0}px ${c2.br ?? 0}px ${c2.bl ?? 0}px`);
      } else if (o.radius !== void 0) t.push(`border-radius:${o.radius}px`);
      if (o.shadow) {
        const sh = o.shadow;
        t.push(`box-shadow:${sh.x ?? 0}px ${sh.y ?? 2}px ${sh.blur ?? 8}px ${sh.spread ?? 0}px ${sh.color ?? "rgba(0,0,0,.16)"}`);
      } else if (o.shadowBlur) t.push(`box-shadow:0 2px ${o.shadowBlur}px rgba(0,0,0,.16)`);
      if (o.lineHeight !== void 0) t.push(`line-height:${o.lineHeight}`);
      if (o.letterSpacing !== void 0) t.push(`letter-spacing:${o.letterSpacing}px`);
      if (o.textTransform) t.push(`text-transform:${o.textTransform}`);
      if (o.opacity !== void 0) t.push(`opacity:${o.opacity / 100}`);
      if (o.z !== void 0) t.push(`z-index:${o.z}`);
      if (o.marginSides) {
        const m = o.marginSides;
        t.push(`margin:${cssLen(m.t)} ${cssLen(m.r)} ${cssLen(m.b)} ${cssLen(m.l)}`);
      } else if (o.margin !== void 0) t.push(`margin-bottom:${cssLen(o.margin)}`);
      if (o.cssW !== void 0) t.push(`width:${cssLen(o.cssW)}`);
      if (o.cssH !== void 0) t.push(`height:${cssLen(o.cssH)}`);
      if (o.minW !== void 0) t.push(`min-width:${cssLen(o.minW)}`);
      if (o.maxW !== void 0) t.push(`max-width:${cssLen(o.maxW)}`);
      if (o.minH !== void 0) t.push(`min-height:${cssLen(o.minH)}`);
      if (o.maxH !== void 0) t.push(`max-height:${cssLen(o.maxH)}`);
      if (o.heightMode === "fit-screen") t.push("min-height:100vh");
      else if (o.heightMode === "auto") t.push("height:auto");
      if (o.responsive === "hug") t.push("width:fit-content", "height:fit-content");
      else if (o.responsive === "stretch") t.push("width:100%");
      if (o.aspectRatio) t.push(`aspect-ratio:${o.aspectRatio}`);
      if (o.posType === "sticky") {
        const off = o.pinOffset ?? 0;
        t.push("position:sticky");
        if (o.pinEdge === "bottom") t.push(`bottom:${off}px`);
        else if (o.pinEdge === "both") t.push(`top:${off}px`, `bottom:${off}px`);
        else t.push(`top:${off}px`);
      } else if (o.posType === "pinned") {
        const off = o.pinOffset ?? 0;
        t.push("position:fixed");
        if (o.pinEdge === "bottom") t.push(`bottom:${off}px`);
        else t.push(`top:${off}px`);
      }
      if (o.overflow) t.push(`overflow:${o.overflow}`);
      if (o.fontMin !== void 0 && o.fontMax !== void 0) {
        t.push(`font-size:clamp(${o.fontMin}px,2.5vw,${o.fontMax}px)`);
      }
      if (o.size?.w !== void 0) t.push(`width:${o.size.w}px`, "margin-inline:auto");
      if (o.size?.h !== void 0) t.push(`height:${o.size.h}px`);
      if (o.pos) t.push("position:relative", `left:${o.pos.x ?? 0}px`, `top:${o.pos.y ?? 0}px`);
      if (o.grid) {
        if (o.grid.c !== void 0 || o.grid.span !== void 0) t.push(`grid-column:${o.grid.c ?? "auto"} / span ${o.grid.span ?? 12}`);
        if (o.grid.r !== void 0 || o.grid.rspan !== void 0) t.push(`grid-row:${o.grid.r ?? "auto"} / span ${o.grid.rspan ?? 1}`);
      }
      return t;
    };
    const mkBp = (o, px) => {
      const decls = bpStyle(o);
      return decls.length && bpScope ? `@media (max-width:${px}px){#${bpScope}{${decls.join(";")}}}` : "";
    };
    for (const bp of overrideBps) {
      const css2 = mkBp(s.bp?.[bp.id], bp.max);
      if (css2) bpCss.push(css2);
    }
    const bpBlock = bpCss.length ? `<style>${bpCss.join("")}</style>` : "";
    return `<!--nn-section:${s.kind}:${variant}:id="${s.kind}-${n}"${label}${w}${h}${stEnc}${pEnc}${gEnc}${bEnc}${bindEnc}-->
${bpBlock}${fxStyleBlock}${inner}
<!--/nn-section-->`;
  }).filter((x) => x !== null).join("\n");
}
var jsonLdBytes = (m) => JSON.stringify(m).replace(/</g, "\\u003c");
function seoHead(model) {
  const seo = model.seo;
  const lines2 = [];
  if (seo?.index === false) lines2.push('<meta name="robots" content="noindex">');
  if (seo?.canonical) lines2.push(`<link rel="canonical" href="${esc(seo.canonical)}">`);
  const social2 = seo?.social;
  const ogTitle = social2?.title ?? model.title;
  const ogDescription = social2?.description ?? model.description;
  const ogImage = social2?.image;
  const ogUrl = social2?.url ?? seo?.canonical;
  if (ogTitle) lines2.push(`<meta property="og:title" content="${esc(ogTitle)}">`);
  lines2.push('<meta property="og:type" content="Website">');
  if (ogUrl) lines2.push(`<meta property="og:url" content="${esc(ogUrl)}">`);
  if (ogDescription) lines2.push(`<meta property="og:description" content="${esc(ogDescription)}">`);
  if (ogImage) lines2.push(`<meta property="og:image" content="${esc(ogImage)}">`);
  if (social2?.siteName) lines2.push(`<meta property="og:site_name" content="${esc(social2.siteName)}">`);
  const x = social2?.x;
  if (x) {
    if (x.card) lines2.push(`<meta name="x:card" content="${esc(x.card)}">`);
    const xTitle = x.title ?? ogTitle;
    const xDescription = x.description ?? ogDescription;
    const xImage = x.image ?? ogImage;
    if (xTitle) lines2.push(`<meta name="x:title" content="${esc(xTitle)}">`);
    if (xDescription) lines2.push(`<meta name="x:description" content="${esc(xDescription)}">`);
    if (xImage) lines2.push(`<meta name="x:image" content="${esc(xImage)}">`);
  }
  for (const tag of seo?.tags ?? []) {
    lines2.push(tag.type === "meta" ? `<meta name="${esc(tag.name)}" content="${esc(tag.content)}">` : `<link rel="${esc(tag.rel)}" href="${esc(tag.href)}">`);
  }
  for (const markup of seo?.jsonLd ?? []) {
    lines2.push(`<script type="application/ld+json">${jsonLdBytes(markup)}<\/script>`);
  }
  return lines2.length ? lines2.join("\n") + "\n" : "";
}
var customBlock = (c) => `<!--nn-custom placement="${c.placement}" name="${encodeURIComponent(c.name)}" category="${c.category}"-->
${c.code}
<!--/nn-custom-->`;
var customBlocks = (custom, placement) => (custom ?? []).filter((c) => c.placement === placement).map(customBlock).join("\n");
var siteCustomBlock = (c) => {
  const id = siteCustomId(c);
  const content = c.scope === "all-pages" && c.load === "once-per-visit" ? oncePerVisitCode(c) : c.code;
  const loadAttr = c.load === void 0 ? "" : ` load="${c.load}"`;
  const pagesAttr = c.scope === "specific-pages" ? ` pages="${encodeURIComponent(JSON.stringify(c.pages ?? []))}"` : "";
  return `<!--nn-site-custom placement="${c.placement}" name="${encodeURIComponent(c.name)}" category="${c.category}" scope="${c.scope}"${loadAttr}${pagesAttr} id="${id}"-->
${content}
<!--/nn-site-custom-->`;
};
function splitScripts(code) {
  const scripts = [];
  const rest = code.replace(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi, (_m, attrs, body) => {
    scripts.push({ attrs: attrs.trim(), body });
    return "";
  });
  return { scripts, rest };
}
var attrValue = (attrs, name) => {
  const m = new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(attrs);
  return m ? m[1] ?? m[2] ?? m[3] ?? "" : null;
};
function oncePerVisitCode(c) {
  const id = siteCustomId(c);
  const { scripts, rest } = splitScripts(c.code);
  if (scripts.length === 0) return c.code;
  const inert = scripts.map((s, i) => {
    const originalId = attrValue(s.attrs, "id");
    const originalType = attrValue(s.attrs, "type");
    const attrs = s.attrs.replace(/(?:^|\s)(?:id|type)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "").trim();
    const idAttr = originalId === null ? "" : ` data-nn-once-id="${esc(originalId)}"`;
    const typeAttr = originalType === null || originalType.toLowerCase() === "text/javascript" ? "" : ` data-nn-once-type="${esc(originalType)}"`;
    return `<script type="text/plain"${attrs ? " " + attrs : ""}${idAttr}${typeAttr} data-nn-once-src="${id}:${i}">${s.body}<\/script>`;
  }).join("\n");
  const guard = `<script data-nn-once="${id}">(function(){var k="nn-custom:${id}";try{if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,"1")}catch(e){}var l=document.querySelectorAll('script[data-nn-once-src^="${id}:"]');for(var i=0;i<l.length;i++){var o=l[i],s=document.createElement("script");for(var j=0;j<o.attributes.length;j++){var a=o.attributes[j];if(a.name==="type"||a.name.indexOf("data-nn-once")===0)continue;s.setAttribute(a.name,a.value)}var tid=o.getAttribute("data-nn-once-id"),tt=o.getAttribute("data-nn-once-type");if(tid)s.id=tid;if(tt)s.type=tt;else if(s.src)s.async=false;s.text=o.text;o.parentNode.insertBefore(s,o.nextSibling)}})();<\/script>`;
  return `${guard}
${inert}${rest ? "\n" + rest.trim() : ""}`;
}
var siteCustomBlocks = (site, placement) => {
  if (!site) return "";
  const pageName = site.pageName;
  return site.custom.filter((c) => c.placement === placement && siteCustomAppliesTo(c, pageName)).map(siteCustomBlock).join("\n");
};
function composePage(model, lookup, site) {
  const themeName = model.theme ?? "beauty";
  const t = THEMES[themeName] ?? THEMES.beauty;
  const vars = (set) => Object.entries(set).map(([k, v]) => `--${k}:${v}`).join(";");
  const overrides = model.palette ? Object.entries(model.palette).filter(
    ([k, v]) => k in t.light && v !== t.light[k]
  ).map(([k, v]) => `--${k}:${v}`) : [];
  const design = model.design;
  const swatchVars = design?.swatches?.length ? design.swatches.map((s) => `--sw-${tokenSlug(s.name)}:${s.color}`).join(";") : "";
  const slotsForFx = Object.values(model.slots).flat();
  const anyClick = slotsForFx.some((s) => s.style?.fx?.click !== void 0);
  const anyReveal = slotsForFx.some((s) => s.style?.fx?.reveal !== void 0);
  const fxScript = anyClick || anyReveal ? `<script data-nn-fx>(function(){` + (anyReveal ? `var els=[].slice.call(document.querySelectorAll("[data-nn-reveal]"));if(els.length&&("IntersectionObserver" in window)){els.forEach(function(el){el.classList.add("nn-rev-hidden");var type=el.getAttribute("data-nn-rev-type")||"in";var a=parseFloat(el.getAttribute("data-nn-rev-area-a")||"0")||0;var b=parseFloat(el.getAttribute("data-nn-rev-area-b")||"50");b=(b===b)?b:50;var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.remove("nn-rev-hidden")}else if(type==="out"){en.target.classList.add("nn-rev-hidden")}})},{rootMargin:"-"+(100-b)+"% 0px -"+a+"% 0px",threshold:0});io.observe(el)})}` : "") + (anyClick ? `document.addEventListener("click",function(e){var root=e.target&&e.target.closest?e.target.closest("[data-nn-click]"):null;if(!root)return;var mode=root.getAttribute("data-nn-click");var sel=root.getAttribute("data-nn-click-target")||"";var target=sel?root.querySelector(sel):root;if(!target)return;if(mode==="toggle")target.classList.toggle("nn-fx-on");else if(mode==="start")target.classList.add("nn-fx-on");else if(mode==="reset")target.classList.remove("nn-fx-on")});` : "") + `})();<\/script>` : "";
  const tsBlock = design?.textStyles?.length ? "<style data-nn-ts>" + design.textStyles.map((tk) => {
    const decls = [];
    if (tk.fontFamily) decls.push(`font-family:${tk.fontFamily}`);
    if (tk.fontSize !== void 0) decls.push(`font-size:${tk.fontSize}px`);
    if (tk.fontWeight !== void 0) decls.push(`font-weight:${tk.fontWeight}`);
    if (tk.textColor) decls.push(`color:${tk.textColor}`);
    if (tk.lineHeight !== void 0) decls.push(`line-height:${tk.lineHeight}`);
    if (!decls.length) return "";
    const slug = tokenSlug(tk.name);
    return `.nn-ts-${slug}{${decls.join(";")}}`;
  }).filter(Boolean).join("") + "</style>" : "";
  const tierRules = Object.entries(MEDIA_TIERS).map(([_tier, px], i) => `@media (max-width:${px}px){.nn-page{--nn-pad:${18 - i * 2}px}}`).join("\n");
  const layout = GRID[model.layout] ?? GRID.single;
  const customAt = (placement) => [customBlocks(model.custom, placement), siteCustomBlocks(site, placement)].filter(Boolean).join("\n");
  const customHead = customAt("head");
  const customBodyStart = customAt("body-start");
  const customBodyEnd = customAt("body-end");
  const overrideBps = overrideBreakpoints(model.breakpoints);
  const slotHtml = (id) => {
    const inner = renderSections(model.slots[id], lookup, model.collections, id, overrideBps);
    if (!inner) return "";
    return `<!--nn-slot:${id}-->
<${slotTag(id)} class="nn-slot" data-slot="${id}">
${inner}
</${slotTag(id)}>
<!--/nn-slot:${id}-->`;
  };
  const has = (id) => (model.slots[id]?.length ?? 0) > 0;
  const header = slotHtml("header");
  const shellBits = [];
  if (has("sidebar-left")) shellBits.push(slotHtml("sidebar-left"));
  shellBits.push(slotHtml("main"));
  if (has("sidebar-right")) shellBits.push(slotHtml("sidebar-right"));
  const shell = model.layout === "single" ? shellBits.join("\n") : `<div class="nn-shell">
${shellBits.join("\n")}
</div>`;
  const footer2 = slotHtml("footer");
  return `<!DOCTYPE html>
<html lang="en" data-theme-domain="${esc(themeName)}" data-layout="${model.layout}"${design && (design.textStyles?.length || design.swatches?.length) ? ` data-design="${encodeURIComponent(JSON.stringify(design))}"` : ""}${model.collections?.length ? ` data-collections="${encodeURIComponent(JSON.stringify(model.collections))}"` : ""}${model.breakpoints?.length ? ` data-breakpoints="${encodeURIComponent(JSON.stringify(model.breakpoints))}"` : ""}${model.seo && Object.keys(model.seo).length ? ` data-seo="${encodeURIComponent(JSON.stringify(model.seo))}"` : ""}>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(model.title)}</title>
${model.description ? `<meta name="description" content="${esc(model.description)}">
` : ""}${seoHead(model)}<meta name="theme-color" content="${t.light.paper}">
<style>
@layer nn-page {
  :root {
    color-scheme: light;
    ${vars(t.light)}${overrides.length ? ";" + overrides.join(";") : ""}${swatchVars ? ";" + swatchVars : ""}
    --body: Georgia, "Iowan Old Style", serif;
    --display: Georgia, "Iowan Old Style", serif;
    --label: system-ui, "Segoe UI", sans-serif;
  }
  [data-theme="dark"] {
    color-scheme: dark;
    ${vars(t.dark)}
  }
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme="light"]) { color-scheme: dark; ${vars(t.dark)} }
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: var(--paper);
    color: var(--ink);
    font: 17.5px/1.72 var(--body);
    -webkit-font-smoothing: antialiased;
  }
  .nn-page { --nn-pad: 20px; max-width: 1160px; margin: 0 auto; padding: 0 var(--nn-pad); }
  .nn-shell { display: grid; grid-template-columns: ${layout}; gap: 28px; align-items: start; }
  .nn-slot { min-width: 0; position: relative; display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); } /* ISSUE-38: the containing block for the absolutized. B-2: the slot IS the 12-track canvas. */
  .nn-slot > * { grid-column: 1 / -1; min-width: 0; } /* B-2: a section spans all 12 tracks unless it carries a grid placement (an inline grid-column beats this rule) */
  @media (max-width: ${MEDIA_TIERS.sm}px) {
    .nn-shell { grid-template-columns: minmax(0, 1fr); }
  }
  /* the host chrome: the FULL premium dressing the family grammar assumes */
  @layer nn-chrome {
    body { font-family: var(--body, Georgia, serif); font-size: 17.5px; line-height: 1.72; -webkit-font-smoothing: antialiased; }
    header.site {
      display: flex; align-items: baseline; gap: 14px; width: 100%;
      padding: 18px 0 14px; border-bottom: 1px solid var(--line);
    }
    header.site .brand { text-decoration: none; font-family: var(--display, Georgia, serif); font-size: 1.05rem; }
    header.site .brand strong { font-weight: 650; color: var(--ink); }
    header.site .small.mono {
      font-family: var(--label, system-ui, sans-serif); font-size: 11px;
      color: var(--soft); letter-spacing: .1em;
    }
    header.site .site-nav { margin-inline-start: auto; display: flex; gap: 4px; }
    header.site .site-nav a {
      text-decoration: none; font-family: var(--label, system-ui, sans-serif);
      font-size: .72rem; letter-spacing: .09em; text-transform: uppercase;
      color: var(--soft); padding: 6px 9px; transition: color .2s;
    }
    header.site .site-nav a:hover { color: var(--accent); }
    section.hero {
      display: grid; grid-template-columns: 1.06fr .94fr; gap: clamp(32px, 5.5vw, 64px);
      align-items: center; padding: clamp(56px, 10vh, 104px) 0 clamp(44px, 7vh, 72px);
      background:
        radial-gradient(ellipse 80% 60% at 85% 10%, var(--accent-soft, rgba(0,0,0,.05)) 0%, transparent 60%),
        radial-gradient(ellipse 60% 50% at 10% 90%, var(--accent-soft, rgba(0,0,0,.04)) 0%, transparent 55%);
    }
    section.hero > :first-child { grid-column: 1; }
    section.hero .kicker {
      font-family: var(--label, system-ui, sans-serif); font-size: .72rem;
      letter-spacing: .28em; text-transform: uppercase; color: var(--accent);
      margin: 0 0 16px;
    }
    section.hero h1 {
      font-family: var(--display, Georgia, serif); font-weight: 400;
      font-size: clamp(2.3rem, 5.6vw, 3.5rem); line-height: 1.12;
      letter-spacing: -.01em; margin: 0 0 14px; color: var(--ink);
    }
    section.hero .lede {
      font-family: var(--display, Georgia, serif); font-style: italic;
      font-size: clamp(1.12rem, 2vw, 1.35rem); margin: 0 0 10px; color: var(--ink);
    }
    section.hero .facts.mono {
      font-family: var(--label, system-ui, sans-serif); font-size: .72rem;
      letter-spacing: .16em; text-transform: uppercase; color: var(--soft); margin: 0;
    }
    section.hero .hero-art { position: absolute; inset: 0; pointer-events: none; z-index: 0; }
    section.hero .hero-art svg { position: absolute; }
    section.hero .hero-text { position: relative; z-index: 1; }
    section.hero { position: relative; overflow: hidden; }
    section.hero .actions { display: flex; gap: 12px; margin-top: 22px; }
    section.hero .actions a {
      display: inline-block; padding: 12px 28px; border-radius: 100px;
      background: var(--accent); color: var(--paper); border: 1px solid var(--accent);
      font-family: var(--label, system-ui, sans-serif); font-size: .85rem;
      text-decoration: none; transition: transform .25s, box-shadow .25s;
    }
    section.hero .actions a:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 30px -10px var(--accent);
    }
    @media (max-width: ${MEDIA_TIERS.xs}px) { section.hero { grid-template-columns: 1fr; } }
  }
  ${tierRules}
}
</style>
${customHead ? customHead + "\n" : ""}</head>
<body>
${customBodyStart ? customBodyStart + "\n" : ""}<div class="nn-page">
${header}
${shell}
${footer2}
</div>
${tsBlock}${fxScript}${slotsForFx.some((s) => s.kind === "canon" && !s.hidden) ? `<script data-canon-sizing>${canonFrameSizingScript}<\/script>` : ""}${customBodyEnd ? "\n" + customBodyEnd : ""}
</body>
</html>
`;
}
var MARKER_RE = /<!--nn-section:([a-z-]+):([a-z-]*)(?::id="([^"]*)")?((?: [a-z]+="[^"]*")*)-->\n([\s\S]*?)\n<!--\/nn-section-->/g;
var MARKER_ATTRIBUTES = [["style", "style"], ["pos", "pos"], ["grid", "grid"], ["bp", "bp"], ["bind", "bind"]];
function markerAttributes(head) {
  const attrs = /* @__PURE__ */ new Map();
  const repeated = /* @__PURE__ */ new Set();
  for (const attribute of head.matchAll(/ ([a-z]+)="([^"]*)"/g)) {
    const name = attribute[1] ?? "";
    if (attrs.has(name)) repeated.add(name);
    else attrs.set(name, attribute[2] ?? "");
  }
  for (const name of repeated) attrs.delete(name);
  return attrs;
}
function wholeNumber(value) {
  return value !== void 0 && /^\d+$/.test(value) ? value : void 0;
}
function extractPage(html, lookup, slug) {
  let doc = html.replace(/<!--nn-site-custom [\s\S]*?-->\n?[\s\S]*?\n?<!--\/nn-site-custom-->/g, "");
  const customs = [];
  const customMarkerRe = /<!--nn-custom placement="([a-z-]+)" name="([^"]*)" category="([a-z]+)"-->\n([\s\S]*?)\n<!--\/nn-custom-->/g;
  doc = doc.replace(customMarkerRe, (_whole, placement, nameEnc, category, code) => {
    const pl = placement;
    const cat = category;
    if ((pl === "head" || pl === "body-start" || pl === "body-end") && (cat === "essential" || cat === "marketing" || cat === "analytic" || cat === "functional")) {
      customs.push({ name: decodeURIComponent(nameEnc), code, placement: pl, category: cat });
    }
    return "";
  });
  const legacyHeadRe = /<!--nn-head-->\n?([\s\S]*?)\n?<!--\/nn-head-->/;
  const legacyBodyRe = /<!--nn-body-->\n?([\s\S]*?)\n?<!--\/nn-body-->/;
  const legacyHead = doc.match(legacyHeadRe)?.[1];
  if (legacyHead !== void 0) {
    customs.push({ name: "Custom head code", code: legacyHead, placement: "head", category: "essential" });
    doc = doc.replace(legacyHeadRe, "");
  }
  const legacyBody = doc.match(legacyBodyRe)?.[1];
  if (legacyBody !== void 0) {
    customs.push({ name: "Custom body code", code: legacyBody, placement: "body-end", category: "essential" });
    doc = doc.replace(legacyBodyRe, "");
  }
  const custom = customs.length ? customs : void 0;
  const title = unesc(doc.match(/<title>([^<]*)<\/title>/)?.[1] ?? "");
  const descRaw = doc.match(/<meta name="description" content="([^"]*)">/)?.[1];
  const theme = doc.match(/data-theme-domain="([a-z]+)"/)?.[1];
  const layout = doc.match(/data-layout="([a-z-]+)"/)?.[1] ?? "single";
  let design = void 0;
  let collections = void 0;
  const collRaw = doc.match(/ data-collections="([^"]*)"/)?.[1];
  if (collRaw) {
    try {
      collections = JSON.parse(decodeURIComponent(collRaw));
    } catch {
    }
  }
  let breakpoints = void 0;
  const bpRaw = doc.match(/ data-breakpoints="([^"]*)"/)?.[1];
  if (bpRaw) {
    try {
      breakpoints = JSON.parse(decodeURIComponent(bpRaw));
    } catch {
    }
  }
  const designRaw = doc.match(/ data-design="([^"]*)"/)?.[1];
  if (designRaw) {
    try {
      design = JSON.parse(decodeURIComponent(designRaw));
    } catch {
    }
  }
  let seo = void 0;
  const seoRaw = doc.match(/ data-seo="([^"]*)"/)?.[1];
  if (seoRaw) {
    try {
      seo = JSON.parse(decodeURIComponent(seoRaw));
    } catch {
    }
  }
  const t = THEMES[theme ?? "beauty"] ?? THEMES.beauty;
  const palette = {};
  const rootBlock = doc.match(/:root\s*\{([^}]*)\}/)?.[1] ?? "";
  for (const m of rootBlock.matchAll(/--([a-z-]+):([^;}\n]+)/g)) {
    const key = m[1] ?? "";
    const value = (m[2] ?? "").trim();
    if (key in t.light && value !== t.light[key]) palette[key] = value;
  }
  const slots = {};
  for (const id of SLOT_IDS) {
    const region = doc.match(new RegExp(`<!--nn-slot:${id}-->([\\s\\S]*?)<!--/nn-slot:${id}-->`))?.[1];
    if (region === void 0) continue;
    const sections = [];
    for (const m of region.matchAll(MARKER_RE)) {
      const kind = m[1] ?? "";
      const variant = m[2] || void 0;
      const id2 = m[3] || void 0;
      const attrs = markerAttributes(m[4] ?? "");
      const wEnc = wholeNumber(attrs.get("w"));
      const hEnc = wholeNumber(attrs.get("h"));
      const labelEnc = attrs.get("label");
      const inner = m[5] ?? "";
      const props = lookup(kind).extract(inner, slug);
      const carried = {};
      if (wEnc !== void 0 || hEnc !== void 0) {
        carried.size = { ...wEnc !== void 0 ? { w: Number(wEnc) } : {}, ...hEnc !== void 0 ? { h: Number(hEnc) } : {} };
      }
      for (const [attribute, field] of MARKER_ATTRIBUTES) {
        const encoded = attrs.get(attribute);
        if (encoded === void 0) continue;
        try {
          carried[field] = JSON.parse(decodeURIComponent(encoded));
        } catch {
        }
      }
      if (id2 === void 0 && labelEnc === void 0 && Object.keys(carried).length === 0) {
        sections.push(variant ? { kind, variant, props } : { kind, props });
      } else {
        sections.push({
          kind,
          ...variant ? { variant } : {},
          ...id2 !== void 0 ? { id: id2 } : {},
          ...labelEnc !== void 0 ? { label: decodeURIComponent(labelEnc) } : {},
          ...carried,
          props
        });
      }
    }
    slots[id] = sections;
  }
  return {
    title,
    ...descRaw !== void 0 ? { description: unesc(descRaw) } : {},
    ...seo && Object.keys(seo).length ? { seo } : {},
    ...Object.keys(palette).length ? { palette } : {},
    ...design && (design.textStyles?.length || design.swatches?.length) ? { design } : {},
    ...custom?.length ? { custom } : {},
    ...collections?.length ? { collections } : {},
    ...breakpoints?.length ? { breakpoints } : {},
    theme,
    layout,
    slots
  };
}
function unesc(s) {
  return s.split("&quot;").join('"').split("&lt;").join("<").split("&gt;").join(">").split("&amp;").join("&");
}

// shared/json.ts
function isJsonValue(x) {
  switch (typeof x) {
    case "string":
    case "number":
    case "boolean":
      return true;
    case "object":
      break;
    default:
      return false;
  }
  if (x === null) return true;
  if (Array.isArray(x)) return x.every(isJsonValue);
  const proto = Object.getPrototypeOf(x);
  if (proto !== Object.prototype && proto !== null) return false;
  return Object.values(x).every(isJsonValue);
}

// shared/webnetes/canon-instance.ts
var encoder = new TextEncoder();
var MAX_CANON_BYTES = 12e6;
var MAX_CANON_RECORD_BYTES = 2e7;
var jsonBytes = (value) => encoder.encode(JSON.stringify(value)).byteLength;
var record = (v) => !!v && typeof v === "object" && !Array.isArray(v);
function canonInstanceFromRaw(value, path = "instance") {
  if (!record(value)) throw new TypeError(`${path}: expected an editable Canon instance`);
  for (const key of ["id", "name", "html", "css", "js"]) {
    const s = value[key];
    if (typeof s !== "string") throw new TypeError(`${path}.${key}: expected a string`);
    if ((key === "id" || key === "name") && (!s.trim() || s.length > (key === "name" ? 200 : 512))) {
      throw new TypeError(`${path}.${key}: expected a nonempty ${key} of at most ${key === "name" ? 200 : 512} characters`);
    }
  }
  if (!record(value.tokens) || Object.values(value.tokens).some((v) => typeof v !== "string")) {
    throw new TypeError(`${path}.tokens: expected a map of token names to strings`);
  }
  if (value.allowLinkedMedia !== void 0 && typeof value.allowLinkedMedia !== "boolean") throw new TypeError(`${path}.allowLinkedMedia: expected a boolean`);
  if (!isJsonValue(value)) throw new TypeError(`${path}: metadata must be JSON`);
  if (jsonBytes(value) > MAX_CANON_BYTES) throw new TypeError(`${path}: exceeds ${MAX_CANON_BYTES} UTF-8 bytes`);
  return value;
}
function canonSections(model) {
  return record(model) && record(model.slots) ? Object.values(model.slots).flatMap((v) => Array.isArray(v) ? v.filter((s) => record(s) && s.kind === "canon") : []) : [];
}
function canonAssets(libraries) {
  return libraries.flatMap((lib) => record(lib) && Array.isArray(lib.assets) ? lib.assets.map((a) => a?.model).filter((s) => record(s) && s.kind === "canon") : []);
}
var StudioSizeError = class extends TypeError {
};
function checkStudioStorage(payload, envelope, sections, base, label) {
  const total = jsonBytes(payload);
  if (sections.length && jsonBytes(envelope) > MAX_CANON_RECORD_BYTES) {
    throw new StudioSizeError(`${label} exceeds ${MAX_CANON_RECORD_BYTES} UTF-8 bytes; export a local copy instead`);
  }
  let sourceBytes = 0;
  for (const [i, section] of sections.entries()) {
    const instance = canonInstanceFromRaw(record(section.props) ? section.props.instance : null, `${label}.canon[${i}].instance`);
    sourceBytes += jsonBytes({ html: instance.html, css: instance.css, js: instance.js, tokens: instance.tokens });
  }
  if (total - sourceBytes > base) {
    throw new StudioSizeError(`${label} exceeds ${base} UTF-8 bytes of non-Canon content; export a local copy instead`);
  }
}

// shared/webnetes/errors.ts
var WebnetesError = class extends Error {
};

// shared/webnetes/encoding.ts
var decode = (s) => s.replaceAll("&#x27;", "'").replaceAll("&#39;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");
var encode = (s) => s.replaceAll("&", "&amp;").replaceAll("'", "&#x27;").replaceAll('"', "&quot;");
var mdLinks = (escaped) => escaped.replace(/\[([^\]]+)\]\((https?:[^\s)'"<>]+)\)/g, '<a href="$2" rel="noopener">$1</a>');
var unmdLinks = (html) => html.replace(/<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, "[$2]($1)");

// shared/webnetes/catalog/spine.ts
var esc2 = (s) => s.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;");
var unesc2 = (s) => s.split("&quot;").join('"').split("&lt;").join("<").split("&gt;").join(">").split("&amp;").join("&");
var grp = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
var spine = (kind, body) => `<style>
@layer nn-${kind} {
  .nn-${kind} {
    container-type: inline-size;
    display: block;
    font-family: var(--body, Georgia, serif);
    color: var(--ink, inherit);
    & .band-title {
      display: flex;
      align-items: center;
      gap: 14px;
      margin: 0 0 20px;
      font-family: var(--display, Georgia, serif);
      font-weight: 400;
      font-size: clamp(1.7rem, 4vw, 2.3rem);
      line-height: 1.12;
      &::before { content: ""; width: 9px; height: 9px; transform: rotate(45deg); background: var(--accent, currentColor); opacity: .55; flex: 0 0 auto; border-radius: 1px; }
      &::after { content: ""; height: 1px; flex: 0 0 44px; background: var(--accent-soft, rgba(0,0,0,.15)); }
    }
    & { background: linear-gradient(180deg, transparent 0%, var(--accent-soft, transparent) 340%, transparent 100%); }
    @media (max-width: ${MEDIA_TIERS.xs}px) { & { padding-inline: 2px; } }
  }
}
@layer nn-${kind} {
${body}
}
</style>
<section class="nn-${kind}" data-component="${kind}">`;
var foot = (_kind) => `</section>`;

// shared/webnetes/catalog/citizens/settings.ts
var str = (v, fallback = "") => v === void 0 || v === null ? fallback : String(v);
var onOff = (v) => String(v) === "on" ? "on" : "off";
var num = (v, fallback, lo, hi) => {
  const n = typeof v === "number" ? v : Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(Math.max(n, lo), hi);
};
var int = (v, fallback, lo, hi) => Math.round(num(v, fallback, lo, hi));
function oneOf(v, options, fallback) {
  return options.includes(v) ? v : fallback;
}
var COLOR_RE = /^(#[0-9a-fA-F]{3,8}|var\(--[a-z0-9-]+\)|[a-z][a-z0-9 ,().%/#-]*)$/i;
var color = (v, fallback) => {
  const s = str(v, fallback).trim();
  return COLOR_RE.test(s) ? s : fallback;
};
var token = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
};
var encodeSettings = (o) => esc2(JSON.stringify(o));
function readSettings(html, kind) {
  const m = html.match(/data-nn-settings="([^"]*)"/);
  if (!m) {
    throw new WebnetesError(
      `citizen "${kind}" extract: the data-nn-settings anchor is missing \u2014 this markup is not this citizen's render`
    );
  }
  let parsed;
  try {
    parsed = JSON.parse(unesc2(m[1] ?? ""));
  } catch {
    throw new WebnetesError(
      `citizen "${kind}" extract: the settings envelope is not valid JSON \u2014 this markup is not this citizen's render`
    );
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new WebnetesError(
      `citizen "${kind}" extract: the settings envelope is not an object \u2014 this markup is not this citizen's render`
    );
  }
  return parsed;
}
var lines = (v) => str(v).split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);

// shared/webnetes/catalog/citizens/canon.ts
var canon = {
  kind: "canon",
  name: "Canon component",
  category: "Canon",
  variants: ["component"],
  propSpecs: [],
  defaults: () => ({ instance: { id: "custom", name: "Custom component", html: "<p>Custom component</p>", css: "", js: "", tokens: {} } }),
  render(props, variant = "component") {
    if (variant !== "component") throw new WebnetesError(`citizen "canon": unknown variant "${variant}"`);
    const instance = canonInstanceFromRaw(props.instance);
    return `<style>.nn-canon{container-type:inline-size;min-width:0}.nn-canon>iframe{display:block;width:100%;border:0}</style>
<section class="nn-canon" data-component="canon" data-nn-settings="${encodeSettings({ instance })}"><iframe data-canon-frame sandbox="allow-scripts" referrerpolicy="no-referrer" title="${esc2(instance.name)}" srcdoc="${esc2(canonDocument(instance))}"></iframe></section>`;
  },
  extract(html) {
    return { instance: canonInstanceFromRaw(readSettings(html, "canon").instance) };
  }
};

// shared/components/types.ts
function failComponent(kind, slug, detail) {
  throw new WebnetesError(`component "${kind}" drifted in ${slug}: ${detail}`);
}
function matchRegionOnce(html, regionRe, kind, slug) {
  const m = html.match(new RegExp(regionRe.source, regionRe.flags.replace("g", "")));
  if (!m) failComponent(kind, slug, "region not found");
  return m[0];
}

// shared/components/navbar.ts
var NAVBAR_VARIANTS = ["site", "stack"];
var REGION_RE = /<header class="site[^"]*">[\s\S]*?<\/header>/;
var MARK_RE = /<span class="brand-mark">([^<]*)<\/span>/;
var NAME_RE = /<span><strong>([\s\S]*?)<\/strong><br>/;
var CRAFT_RE = /<small class="mono" style="font-size:11px;color:var\(--soft\);letter-spacing:\.1em">([^<]*)<\/small>/;
var BRAND_HREF_RE = /<a class="brand" href="([^"]*)">/;
var NAV_RE = /<nav class="site-nav" aria-label="([^"]*)">/;
var NAV_LINKS_RE = /<a href="([^"]*)">([^<]*)<\/a>/g;
function extractNavbarRegion(html, slug) {
  return matchRegionOnce(html, REGION_RE, "navbar", slug);
}
function extractNavbar(html, slug) {
  const region = REGION_RE.test(html) && html.match(/^<header/)?.index === 0 ? html : extractNavbarRegion(html, slug);
  const once = (re, what) => {
    const m = region.match(re);
    if (!m || m[1] === void 0) failComponent("navbar", slug, `field "${what}" not found`);
    return m[1];
  };
  const navMatch = region.match(NAV_RE);
  if (!navMatch) failComponent("navbar", slug, 'field "nav" not found');
  const navStart = navMatch.index + navMatch[0].length;
  const navEnd = region.indexOf("</nav>", navStart);
  if (navEnd < 0) failComponent("navbar", slug, 'field "nav" not closed');
  const links = [...region.slice(navStart, navEnd).matchAll(NAV_LINKS_RE)].map((l) => ({
    href: decode(l[1]),
    label: decode(l[2])
  }));
  if (!links.length) failComponent("navbar", slug, "nav has no links");
  return {
    brandHref: decode(once(BRAND_HREF_RE, "brand href")),
    mark: decode(once(MARK_RE, "mark")),
    name: decode(once(NAME_RE, "name")),
    craftUpper: decode(once(CRAFT_RE, "craft")),
    navLabel: decode(navMatch[1]),
    links
  };
}
function renderSiteVariant(p) {
  const links = p.links.map((l) => `<a href="${encode(l.href)}">${encode(l.label)}</a>`).join("");
  return `<header class="site">
  <a class="brand" href="${encode(p.brandHref)}"><span class="brand-mark">${encode(p.mark)}</span>
    <span><strong>${encode(p.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${encode(p.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${encode(p.navLabel)}">
    ${links}
  </nav>
</header>`;
}
function renderStackVariant(p) {
  const links = p.links.map((l) => `<a href="${encode(l.href)}">${encode(l.label)}</a>`).join("");
  const style = `<style>header.site.stack{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}header.site.stack .site-nav{display:flex;flex-wrap:wrap;gap:16px;justify-content:center}</style>`;
  return `<header class="site stack">
  ${style}
  <a class="brand" href="${encode(p.brandHref)}"><span class="brand-mark">${encode(p.mark)}</span>
    <span><strong>${encode(p.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${encode(p.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${encode(p.navLabel)}">
    ${links}
  </nav>
</header>`;
}
function renderNavbar(p, variant = "site") {
  if (variant === "site") return renderSiteVariant(p);
  if (variant === "stack") return renderStackVariant(p);
  return failComponent("navbar", "(render)", `unknown variant "${variant}" (known: ${NAVBAR_VARIANTS.join(", ")})`);
}
var navbarDefinition = {
  kind: "navbar",
  variants: NAVBAR_VARIANTS,
  tokens: ["--soft"],
  extract: extractNavbar,
  render: renderNavbar,
  apply(html, props, slug, variant = "site") {
    const region = extractNavbarRegion(html, slug);
    const next = renderNavbar(props, variant);
    if (region === next) return html;
    return html.replace(region, () => next);
  }
};

// shared/webnetes/catalog/proven.ts
var markAndType = (kind, inner) => `<style>[data-component="${kind}"]{container-type:inline-size;display:block}</style>
<div data-component="${kind}">
${inner}
</div>`;
var wrap = (kind, name, category, variants, propSpecs, defaults, def) => ({
  kind,
  name,
  category,
  variants,
  propSpecs,
  defaults,
  render: (p, v) => markAndType(kind, def.render(p, v)),
  extract: (html, slug) => def.extract(html, slug ?? "catalog")
});

// shared/webnetes/catalog/citizens/navbar.ts
var NAVBAR_STANDALONE = `<style>
[data-component="navbar"]{border-bottom:1px solid var(--line,rgba(0,0,0,.15));padding:14px 20px;display:flex;align-items:baseline;gap:14px}
[data-component="navbar"] .brand{text-decoration:none;font-family:var(--display,Georgia,serif);font-size:1.05rem}
[data-component="navbar"] .brand strong{font-weight:650}
[data-component="navbar"] nav{margin-inline-start:auto;display:flex;gap:10px}
[data-component="navbar"] nav a{text-decoration:none;font-family:var(--label,system-ui,sans-serif);font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;color:var(--soft,rgba(0,0,0,.6))}
[data-component="navbar"] nav a:hover{color:var(--accent,currentColor)}
</style>`;
var navbar = (() => {
  const c = wrap("navbar", "Navigation", "Headers", ["site", "stack"], [
    { name: "name", tier: "recommended", type: "text", label: "Business name", description: "The business name the header opens every page with." },
    { name: "links", tier: "recommended", type: "list", label: "Nav items", item: { name: "link", tier: "recommended", type: "text", label: "Link", description: "One menu entry \u2014 the label shown in the nav and the anchor it opens." }, description: "The menu across the top, in order \u2014 each entry's label and the section it scrolls to." },
    { name: "craftUpper", tier: "advanced", type: "text", label: "Craft line (small caps)", description: "The small-caps craft line beside the name \u2014 the trade, in capitals." }
  ], () => ({
    brandHref: "#top",
    mark: "YM",
    name: "Your Business Name",
    craftUpper: "YOUR CRAFT LINE",
    navLabel: "Site",
    links: [{ label: "Story", href: "#story" }]
  }), navbarDefinition);
  const bare = c.render;
  c.render = (p, v) => NAVBAR_STANDALONE + bare(p, v);
  return c;
})();

// shared/components/hero.ts
var HERO_VARIANTS = ["atelier", "centered", "split", "editorial", "ledger"];
var HERO_VARIANT_RULES = {
  atelier: "section.hero.atelier{display:flex;flex-direction:column;gap:30px;max-width:760px}",
  centered: "section.hero.centered{display:flex;flex-direction:column;align-items:center;text-align:center}",
  split: "section.hero.split{display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:center}",
  editorial: "section.hero.editorial{display:grid;gap:34px}",
  ledger: "section.hero.ledger{display:grid;gap:26px;border-left:3px solid var(--accent);padding-left:26px}"
};
var REGION_RE2 = /<section class="hero[^"]*">[\s\S]*?<\/section>/;
var KICKER_RE = /<p class="kicker">([\s\S]*?)<\/p>/;
var HEADLINE_RE = /<h1>([\s\S]*?)<\/h1>/;
var LEDE_RE = /<p class="lede">([\s\S]*?)<\/p>/;
var CREDENTIALS_RE = /<div class="facts mono">\s*<span>([\s\S]*?)<\/span>/;
var ACTION_RE = /<a class="(btn[^"]*)" href="([^"]*)">([^<]*)<\/a>/g;
function extractHeroRegion(html, slug) {
  return matchRegionOnce(html, REGION_RE2, "hero", slug);
}
function extractHero(html, slug) {
  const region = /<section class="hero/.test(html) && /^<section class="hero/.test(html.trim()) ? html : extractHeroRegion(html, slug);
  const cls = region.match(/<section class="(hero[^"]*)"/)?.[1];
  if (!cls) failComponent("hero", slug, "section class not found");
  const tokens = cls.split(/\s+/);
  if (tokens[0] !== "hero" || tokens.length !== 2) failComponent("hero", slug, `class "${cls}" is not "hero <variant>"`);
  const variant = HERO_VARIANTS.find((v) => v === tokens[1]);
  if (!variant) failComponent("hero", slug, `unknown variant "${tokens[1]}"`);
  const once = (re, what) => {
    const m = region.match(re);
    if (!m || m[1] === void 0) failComponent("hero", slug, `field "${what}" not found`);
    return m[1];
  };
  const actions = [...region.matchAll(ACTION_RE)].map((a) => ({
    cls: decode(a[1]),
    // HREFS ARE URLS: carried verbatim (already percent-encoded — the engine's
    // minimalHrefEncode idiom). Text-encoding here would corrupt the shipped
    // bytes (raw apostrophes inside wa.me greetings are the fleet's form).
    href: a[2],
    label: decode(a[3])
  }));
  if (!actions.length) failComponent("hero", slug, "no actions found");
  return {
    variant,
    veil: region.includes('class="hero-veil"'),
    kicker: decode(once(KICKER_RE, "kicker")),
    headline: decode(once(HEADLINE_RE, "headline")),
    // ISSUE-48: the links-in-text convention — anchors become the markdown
    lede: decode(unmdLinks(once(LEDE_RE, "lede"))),
    credentials: decode(once(CREDENTIALS_RE, "credentials")),
    actions
  };
}
function renderHeroShipped(p) {
  const links = p.actions.map((a) => `      <a class="${encode(a.cls)}" href="${a.href}">${encode(a.label)}</a>`).join("\n");
  const veil = p.veil ? `      <div class="hero-veil" aria-hidden="true"></div>
` : "";
  return `<section class="hero ${p.variant}">
` + veil + `    <p class="kicker">${encode(p.kicker)}</p>
    <h1>${encode(p.headline)}</h1>
    <p class="lede">${mdLinks(encode(p.lede))}</p>
    <div class="facts mono">
      <span>${encode(p.credentials)}</span>
    </div>
    <div class="actions">
${links}
    </div>
  </section>`;
}
function renderHeroRotated(p) {
  const style = `<style>${HERO_VARIANT_RULES[p.variant]}</style>`;
  return renderHeroShipped(p).replace(
    `<section class="hero ${p.variant}">
`,
    `<section class="hero ${p.variant}">
      ${style}
`
  );
}
function currentVariant(region, slug) {
  return extractHero(region, slug).variant;
}
function applyHero(html, props, slug, variant) {
  const target = variant ?? props.variant;
  if (!HERO_VARIANTS.includes(target)) {
    failComponent("hero", slug, `unknown variant "${target}" (known: ${HERO_VARIANTS.join(", ")})`);
  }
  const region = extractHeroRegion(html, slug);
  if (currentVariant(region, slug) === target) return html;
  const next = renderHeroRotated({ ...props, variant: target });
  if (region === next) return html;
  return html.replace(region, () => next);
}
var heroDefinition = {
  kind: "hero",
  variants: HERO_VARIANTS,
  tokens: ["--accent", "--soft"],
  extract: extractHero,
  render: (props, variant) => {
    const v = variant ?? props.variant;
    if (!HERO_VARIANTS.includes(v)) failComponent("hero", "(render)", `unknown variant "${variant}"`);
    return renderHeroRotated({ ...props, variant: v });
  },
  apply: (html, props, slug, variant) => applyHero(html, props, slug, variant),
  renderShipped: renderHeroShipped
};

// shared/webnetes/catalog/citizens/hero.ts
var ORNAMENTS = {
  arch: `<svg viewBox="0 0 400 500" style="right:4%;top:12%;width:min(38%,340px);opacity:.9" aria-hidden="true"><path d="M200 40 C 90 40 40 140 40 250 L 40 460 L 360 460 L 360 250 C 360 140 310 40 200 40 Z" fill="none" stroke="var(--accent)" stroke-width="1.5" opacity=".55"/><path d="M200 80 C 120 80 80 160 80 255 L 80 460" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".35"/><circle cx="200" cy="190" r="52" fill="var(--accent)" opacity=".12"/><circle cx="200" cy="190" r="26" fill="var(--accent)" opacity=".2"/></svg>`,
  sun: `<svg viewBox="0 0 300 300" style="right:6%;top:8%;width:min(30%,260px)" aria-hidden="true"><circle cx="150" cy="150" r="70" fill="var(--accent)" opacity=".14"/><circle cx="150" cy="150" r="46" fill="var(--accent)" opacity=".2"/><line x1="150" y1="14" x2="150" y2="46" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="150" y1="254" x2="150" y2="286" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="14" y1="150" x2="46" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="254" y1="150" x2="286" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="54" y1="54" x2="77" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="223" y1="223" x2="246" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="246" y1="54" x2="223" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="77" y1="223" x2="54" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/></svg>`,
  waves: `<svg viewBox="0 0 600 240" style="left:0;bottom:0;width:100%;opacity:.5" aria-hidden="true" preserveAspectRatio="none"><path d="M0 160 C 100 100 200 220 300 160 C 400 100 500 220 600 160 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".08"/><path d="M0 190 C 100 130 200 250 300 190 C 400 130 500 250 600 190 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".12"/><path d="M0 120 C 100 60 200 180 300 120 C 400 60 500 180 600 120" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".3"/></svg>`,
  grid: `<svg viewBox="0 0 400 400" style="right:4%;top:10%;width:min(32%,300px);opacity:.5" aria-hidden="true"><line x1="0" y1="0" x2="0" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="70" y1="0" x2="70" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="140" y1="0" x2="140" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="210" y1="0" x2="210" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="280" y1="0" x2="280" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="350" y1="0" x2="350" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="70" x2="400" y2="70" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="140" x2="400" y2="140" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="210" x2="400" y2="210" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="280" x2="400" y2="280" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="350" x2="400" y2="350" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><circle cx="210" cy="210" r="90" fill="none" stroke="var(--accent)" stroke-width="1.4" opacity=".5"/><circle cx="210" cy="210" r="60" fill="var(--accent)" opacity=".08"/></svg>`
};
var HERO_ORNAMENT_BY_VARIANT = {
  atelier: "arch",
  centered: "sun",
  split: "grid",
  editorial: "waves",
  ledger: "grid"
};
var hero = (() => {
  const c = wrap("hero", "Hero Section", "Sections", ["atelier", "centered", "split", "editorial", "ledger"], [
    { name: "headline", tier: "recommended", type: "text", label: "Headline", description: "The page's opening line \u2014 the largest words on the site, set as the h1." },
    { name: "actions", tier: "recommended", type: "list", label: "Buttons", item: { name: "action", tier: "recommended", type: "text", label: "Button", description: "One call-to-action - the label on the button and where it points." }, description: "The hero call-to-action buttons, in order." },
    { name: "lede", tier: "recommended", type: "longtext", label: "Lede", description: "The sentence under the headline \u2014 what you do, in one breath." },
    { name: "variant", tier: "recommended", type: "enum", label: "Chrome", options: ["atelier", "centered", "split", "editorial", "ledger"], description: "Which chrome dresses the hero \u2014 the layout and ornament the headline sits in." },
    { name: "veil", tier: "advanced", type: "enum", label: "Veil", options: ["on", "off"], description: "A soft accent glow layered behind the headline \u2014 'off' keeps the background plain." }
  ], () => ({
    variant: "atelier",
    veil: false,
    kicker: "THE MAKING",
    headline: "Rooms that hold lives.",
    lede: "Measured, made, handed over.",
    credentials: "SINCE 2012",
    actions: [{ cls: "btn primary", href: "#contact", label: "Begin with a plan" }]
  }), heroDefinition);
  const bareHero = c.render;
  c.render = (p, v) => {
    const html = bareHero(p, v);
    const variant = v ?? (p.variant ?? "atelier");
    const orn = ORNAMENTS[HERO_ORNAMENT_BY_VARIANT[variant] ?? "arch"] ?? "";
    return html.replace(/(<section class="hero [^"]*">)/, `$1
      <div class="hero-art">${orn}</div>`);
  };
  return c;
})();

// shared/webnetes/catalog/citizens/proof.ts
var proofSpecs = [
  { name: "heading", tier: "recommended", type: "text", label: "Band title", description: "The band's title, shown with the chapter marker." },
  { name: "stats", tier: "recommended", type: "enum", label: "Stat rows", options: ["two", "three"], description: "How many rows the strip carries \u2014 two for a quiet practice, three when the numbers earn the space." },
  { name: "numeralScale", tier: "advanced", type: "range", label: "Numeral size (rem)", range: [1.6, 3.4], step: 0.1, unit: "rem", description: "How large the stat numerals render, in rem." }
];
var proof = {
  kind: "proof",
  name: "Stats",
  category: "Sections",
  variants: ["rows"],
  propSpecs: proofSpecs,
  defaults: () => ({ heading: "The practice", stats: [{ value: "8,145", label: "people follow the work" }, { value: "73", label: "reels published" }] }),
  render: (p, v) => {
    if (v !== void 0 && v !== "rows") throw new WebnetesError(`citizen "proof": unknown variant "${v}" (known: "rows")`);
    const d = p;
    const rows = (d.stats ?? []).map((s) => `    <p class="proof-row"><strong>${esc2(s.value)}</strong><span>${esc2(s.label)}</span></p>`).join("\n");
    return spine("proof", `.nn-proof {
  & .proof-row {
    display: flex;
    align-items: baseline;
    gap: 16px;
    padding: 14px 0;
    border-bottom: 1px solid var(--line, rgba(0,0,0,.12));
    margin: 0;
    & strong { font-weight: 400; font-size: ${d.numeralScale ?? 2.6}rem; line-height: 1; min-width: 3.2ch; }
    & span { font-family: var(--label, system-ui, sans-serif); font-size: 11px; letter-spacing: .18em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.55)); }
  }
  /* a real :has: hover any row and the chapter marker takes the accent */
  &:has(.proof-row:hover) .band-title::after { background: var(--accent, currentColor); flex-basis: 72px; }
  @media (max-width: ${MEDIA_TIERS.xs}px) { & .proof-row { gap: 10px; } }
}`) + `
  <h2 class="band-title">${esc2(d.heading)}</h2>
${rows}
${foot("proof")}`;
  },
  extract: (html) => {
    if (!html.includes('<h2 class="band-title">')) throw new WebnetesError(`citizen "proof" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);
    const heading = unesc2(html.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1] ?? "");
    const stats = [...html.matchAll(/<p class="proof-row"><strong>([^<]*)<\/strong><span>([^<]*)<\/span><\/p>/g)].map((m) => ({ value: unesc2(m[1] ?? ""), label: unesc2(m[2] ?? "") }));
    return { heading, stats };
  }
};

// shared/webnetes/catalog/citizens/story.ts
var storySpecs = [
  { name: "heading", tier: "recommended", type: "text", label: "Band title", description: "The section's title, drawn above the chapters with the marker beneath it." },
  { name: "chapters", tier: "recommended", type: "longtext", label: "Chapters", description: "The chapter bodies \u2014 each heading in small caps, its lines of prose beneath." },
  { name: "chapterMarker", tier: "advanced", type: "enum", label: "Chapter marker", options: ["tick", "none"], description: "The short accent tick under the title \u2014 'none' hides it for a quieter section." }
];
var story = {
  kind: "story",
  name: "Text Section",
  category: "Sections",
  variants: ["chapters"],
  propSpecs: storySpecs,
  defaults: () => ({ heading: "How we work", chapters: [{ heading: "The making", lines: ["A measured survey first.", "Nothing is bought before the plan is agreed on paper."] }] }),
  render: (p, v) => {
    if (v !== void 0 && v !== "chapters") throw new WebnetesError(`citizen "story": unknown variant "${v}" (known: "chapters")`);
    const d = p;
    const marker = d.chapterMarker === "none" ? "display:none" : `content:"";height:1px;flex:0 0 44px;background:var(--accent-soft,rgba(0,0,0,.15))`;
    const body = (d.chapters ?? []).map((c) => `    <h3>${esc2(c.heading)}</h3>
${(c.lines ?? []).map((l) => `    <p>${mdLinks(esc2(l))}</p>`).join("\n")}`).join("\n");
    return spine("story", `.nn-story {
  & .band-title {
    &::after { ${marker} }
    /* a real :has: a chapter heading directly after the title tightens the gap */
    &:has(+ h3) { margin-block-end: 12px; }
  }
  & h3 { font-family: var(--label, system-ui, sans-serif); font-size: .78rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); margin: 26px 0 8px; }
  & h3:first-of-type { margin-top: 0; }
  & p { margin: 0 0 14px; line-height: 1.72; }
}`) + `
  <h2 class="band-title">${esc2(d.heading)}</h2>
${body}
${foot("story")}`;
  },
  extract: (html) => {
    if (!html.includes('<h2 class="band-title">')) throw new WebnetesError(`citizen "story" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);
    const heading = unesc2(html.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1] ?? "");
    const chapters = [...html.matchAll(/<h3>([^<]*)<\/h3>\n((?: {4}<p>[\s\S]*?<\/p>\n?)+)/g)].map((m) => ({
      heading: unesc2(m[1] ?? ""),
      lines: [...(m[2] ?? "").matchAll(/<p>([\s\S]*?)<\/p>/g)].map((x) => unesc2(unmdLinks(x[1] ?? "")))
    }));
    return { heading, chapters };
  }
};

// shared/webnetes/catalog/citizens/ledger.ts
var ledgerSpecs = [
  { name: "heading", tier: "recommended", type: "text", label: "Band title", description: "The promise line above the ledger \u2014 what the practice takes on." },
  { name: "items", tier: "recommended", type: "longtext", label: "Ledger entries", description: "Each entry is a name over a line: the service in small caps, its one-sentence description below." },
  { name: "accentEdge", tier: "advanced", type: "enum", label: "Entry edge", options: ["bottom", "left"], law: "laws-over-taste", description: "Where the accent rule sits \u2014 a hairline under each entry, or a bar down the name's left edge." }
];
var ledger = {
  kind: "ledger",
  name: "Services List",
  category: "Sections",
  variants: ["ledger"],
  propSpecs: ledgerSpecs,
  defaults: () => ({ heading: "What we take on", items: [{ name: "Full homes", line: "Concept to handover, one accountable team." }] }),
  render: (p, v) => {
    if (v !== void 0 && v !== "ledger") throw new WebnetesError(`citizen "ledger": unknown variant "${v}" (known: "ledger")`);
    const d = p;
    const edge = d.accentEdge === "left" ? `.nn-ledger dt{border-inline-start:3px solid var(--accent,currentColor);padding-inline-start:10px}` : `.nn-ledger dd{border-bottom:1px solid var(--line,rgba(0,0,0,.12));padding-bottom:16px}`;
    const rows = (d.items ?? []).map((i) => `      <dt>${esc2(i.name)}</dt>
      <dd>${esc2(i.line)}</dd>`).join("\n");
    return spine("ledger", `.nn-ledger {
  margin: 22px 0 0;
  display: grid;
  & dt { font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); padding-top: 16px; transition: color .2s; }
  & dd { margin: 6px 0 0; }
  /* a real :has: hovering an entry returns its name to full ink */
  &:has(dd:hover) dt { color: var(--ink, currentColor); }
  ${edge}
}`) + `
  <h2 class="band-title">${esc2(d.heading)}</h2>
    <dl class="ledger nn-ledger">
${rows}
    </dl>
${foot("ledger")}`;
  },
  extract: (html) => {
    if (!html.includes('<h2 class="band-title">')) throw new WebnetesError(`citizen "ledger" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);
    const heading = unesc2(html.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1] ?? "");
    const items = [...html.matchAll(/<dt>([^<]*)<\/dt>\n {6}<dd>([^<]*)<\/dd>/g)].map((m) => ({ name: unesc2(m[1] ?? ""), line: unesc2(m[2] ?? "") }));
    return { heading, items };
  }
};

// shared/webnetes/catalog/citizens/faq.ts
var faqSpecs = [
  { name: "heading", tier: "recommended", type: "text", label: "Band title", description: "The line above the questions \u2014 usually 'Questions', or 'Before you book'." },
  { name: "items", tier: "recommended", type: "longtext", label: "Questions & answers", description: "Each entry is a question over its answer; the answer stays hidden until the question is opened." }
];
var faq = {
  kind: "faq",
  name: "FAQ",
  category: "Sections",
  variants: ["accordion"],
  propSpecs: faqSpecs,
  defaults: () => ({
    heading: "Questions",
    items: [
      { q: "What happens in the first session?", a: "We talk \u2014 you set the pace, and nothing is decided for you." },
      { q: "Is everything confidential?", a: "Yes. What you say stays in the room, within the limits we agree on day one." }
    ]
  }),
  render: (p, v) => {
    if (v !== void 0 && v !== "accordion") throw new WebnetesError(`citizen "faq": unknown variant "${v}" (known: "accordion")`);
    const d = p;
    const rows = (d.items ?? []).map((i) => `      <details class="faq-item">
        <summary>${esc2(i.q)}</summary>
        <p>${esc2(i.a)}</p>
      </details>`).join("\n");
    return spine("faq", `.faq-box {
  margin: 22px 0 0;
  max-width: 66ch;
  & .faq-item { border-bottom: 1px solid var(--line, rgba(0,0,0,.12)); }
  & summary { cursor: pointer; list-style: none; padding: 16px 28px 16px 0; position: relative; font-family: var(--display, Georgia, serif); font-size: 1.05rem; }
  & summary::-webkit-details-marker { display: none; }
  & summary::after { content: "+"; position: absolute; right: 2px; top: 13px; color: var(--accent, currentColor); font-size: 1.2rem; line-height: 1; }
  & details[open] summary::after { content: "\\2212"; }
  & .faq-item p { margin: 0 0 18px; }
}`) + `
  <h2 class="band-title">${esc2(d.heading)}</h2>
    <div class="faq-box">
${rows}
    </div>
${foot("faq")}`;
  },
  extract: (html) => {
    if (!html.includes('<h2 class="band-title">')) throw new WebnetesError(`citizen "faq" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);
    const heading = unesc2(html.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1] ?? "");
    const items = [...html.matchAll(/<details class="faq-item">\s*<summary>([^<]*)<\/summary>\s*<p>([^<]*)<\/p>\s*<\/details>/g)].map((m) => ({ q: unesc2(m[1] ?? ""), a: unesc2(m[2] ?? "") }));
    return { heading, items };
  }
};

// shared/webnetes/catalog/citizens/testimonials.ts
var specs = [
  { name: "heading", tier: "recommended", type: "text", label: "Band title", description: "The line above the quotes \u2014 usually 'In their words'." },
  { name: "items", tier: "recommended", type: "longtext", label: "Quotes", description: "Each entry is a quote, the name of the person who said it, and a short line about them." }
];
var testimonials = {
  kind: "testimonials",
  name: "Testimonials",
  category: "Sections",
  variants: ["quotes"],
  propSpecs: specs,
  defaults: () => ({
    heading: "In their words",
    items: [
      { quote: "I came in exhausted and left with a plan I could actually keep.", name: "A. Sharma", role: "twelve weeks in" },
      { quote: "The first session made more sense than a year of reading on my own.", name: "R. Iyer", role: "parent" }
    ]
  }),
  render: (p, v) => {
    if (v !== void 0 && v !== "quotes") throw new WebnetesError(`citizen "testimonials": unknown variant "${v}" (known: "quotes")`);
    const d = p;
    const rows = (d.items ?? []).map((i) => `      <figure class="testi">
        <blockquote>${esc2(i.quote)}</blockquote>
        <figcaption><span class="testi-name">${esc2(i.name)}</span><span class="testi-role">${esc2(i.role)}</span></figcaption>
      </figure>`).join("\n");
    return spine("testimonials", `.testi-grid {
  margin: 22px 0 0;
  display: grid;
  gap: 22px;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  & .testi { margin: 0; border-top: 1px solid var(--line, rgba(0,0,0,.12)); padding-top: 16px; }
  & blockquote { margin: 0; font-family: var(--display, Georgia, serif); font-size: 1.12rem; line-height: 1.5; }
  & blockquote::before { content: "\\201C"; color: var(--accent, currentColor); margin-right: 1px; }
  & blockquote::after { content: "\\201D"; color: var(--accent, currentColor); }
  & figcaption { margin-top: 12px; display: flex; gap: 8px; align-items: baseline; font-family: var(--label, system-ui, sans-serif); font-size: 11px; letter-spacing: .1em; text-transform: uppercase; }
  & .testi-name { color: var(--ink, inherit); }
  & .testi-role { color: var(--soft, rgba(0,0,0,.55)); }
}`) + `
  <h2 class="band-title">${esc2(d.heading)}</h2>
    <div class="testi-grid">
${rows}
    </div>
${foot("testimonials")}`;
  },
  extract: (html) => {
    if (!html.includes('<h2 class="band-title">')) throw new WebnetesError(`citizen "testimonials" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);
    const heading = unesc2(html.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1] ?? "");
    const items = [...html.matchAll(/<figure class="testi">\s*<blockquote>(.*?)<\/blockquote>\s*<figcaption><span class="testi-name">([^<]*)<\/span><span class="testi-role">([^<]*)<\/span><\/figcaption>\s*<\/figure>/g)].map((m) => ({ quote: unesc2(stripQuoteMarks(m[1] ?? "")), name: unesc2(m[2] ?? ""), role: unesc2(m[3] ?? "") }));
    return { heading, items };
  }
};
function stripQuoteMarks(s) {
  return s.replace(/^\u201C/, "").replace(/\u201D$/, "");
}

// shared/webnetes/catalog/citizens/pricing.ts
var specs2 = [
  { name: "heading", tier: "recommended", type: "text", label: "Band title", description: "The line above the tiers \u2014 usually 'Fees' or 'Ways to work together'." },
  { name: "items", tier: "recommended", type: "longtext", label: "Tiers", description: "Each tier is a name, a price, a period, and the features listed under it, one per line." }
];
var pricing = {
  kind: "pricing",
  name: "Pricing",
  category: "Sections",
  variants: ["tiers"],
  propSpecs: specs2,
  defaults: () => ({
    heading: "Ways to work together",
    items: [
      { name: "Single session", price: "\u20B92,500", period: "50 minutes", features: ["One focused hour", "A written summary", "A next step you can start"] },
      { name: "Six sessions", price: "\u20B913,500", period: "six weeks", features: ["Weekly, same time", "Between-session notes", "A plan reviewed at the end"] }
    ]
  }),
  render: (p, v) => {
    if (v !== void 0 && v !== "tiers") throw new WebnetesError(`citizen "pricing": unknown variant "${v}" (known: "tiers")`);
    const d = p;
    const rows = (d.items ?? []).map((t) => `      <article class="tier">
        <h3>${esc2(t.name)}</h3>
        <p class="tier-price">${esc2(t.price)}<span class="tier-period">${esc2(t.period)}</span></p>
        <ul class="tier-feats">${(t.features ?? []).map((f) => `<li>${esc2(f)}</li>`).join("")}</ul>
      </article>`).join("\n");
    return spine("pricing", `.tier-grid {
  margin: 22px 0 0;
  display: grid;
  gap: 18px;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  & .tier { border: 1px solid var(--line, rgba(0,0,0,.12)); border-radius: 8px; padding: 20px 18px; }
  & h3 { margin: 0; font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .18em; text-transform: uppercase; color: var(--accent, inherit); }
  & .tier-price { margin: 10px 0 14px; font-family: var(--display, Georgia, serif); font-size: 1.6rem; line-height: 1.1; }
  & .tier-period { display: block; margin-top: 2px; font-family: var(--label, system-ui, sans-serif); font-size: 11px; letter-spacing: .1em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.55)); }
  & .tier-feats { margin: 0; padding: 0; list-style: none; }
  & .tier-feats li { padding: 7px 0; border-top: 1px solid var(--line, rgba(0,0,0,.1)); }
}`) + `
  <h2 class="band-title">${esc2(d.heading)}</h2>
    <div class="tier-grid">
${rows}
    </div>
${foot("pricing")}`;
  },
  extract: (html) => {
    if (!html.includes('<h2 class="band-title">')) throw new WebnetesError(`citizen "pricing" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);
    const heading = unesc2(html.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1] ?? "");
    const items = [...html.matchAll(/<article class="tier">\s*<h3>([^<]*)<\/h3>\s*<p class="tier-price">([^<]*)<span class="tier-period">([^<]*)<\/span><\/p>\s*<ul class="tier-feats">([\s\S]*?)<\/ul>\s*<\/article>/g)].map((m) => ({ name: unesc2(m[1] ?? ""), price: unesc2(m[2] ?? ""), period: unesc2(m[3] ?? ""), features: [...(m[4] ?? "").matchAll(/<li>([^<]*)<\/li>/g)].map((x) => unesc2(x[1] ?? "")) }));
    return { heading, items };
  }
};

// shared/webnetes/catalog/citizens/cards.ts
var specs3 = [
  { name: "heading", tier: "recommended", type: "text", label: "Band title", description: "The line above the cards \u2014 usually 'What I help with'." },
  { name: "items", tier: "recommended", type: "longtext", label: "Cards", description: "Each card is a short kicker, a title, and one line describing the service." }
];
var cards = {
  kind: "cards",
  name: "Service Cards",
  category: "Sections",
  variants: ["grid"],
  propSpecs: specs3,
  defaults: () => ({
    heading: "What I help with",
    items: [
      { kicker: "01", title: "Anxiety & stress", line: "Tools you can use the same week, not someday." },
      { kicker: "02", title: "Relationships", line: "Understanding the pattern before changing it." },
      { kicker: "03", title: "Burnout", line: "Rebuilding a week that does not run you down." }
    ]
  }),
  render: (p, v) => {
    if (v !== void 0 && v !== "grid") throw new WebnetesError(`citizen "cards": unknown variant "${v}" (known: "grid")`);
    const d = p;
    const rows = (d.items ?? []).map((c) => `      <article class="card">
        <span class="card-kicker">${esc2(c.kicker)}</span>
        <h3>${esc2(c.title)}</h3>
        <p>${esc2(c.line)}</p>
      </article>`).join("\n");
    return spine("cards", `.card-grid {
  margin: 22px 0 0;
  display: grid;
  gap: 20px;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  & .card { border-top: 2px solid var(--accent, currentColor); padding-top: 14px; }
  & .card-kicker { font-family: var(--label, system-ui, sans-serif); font-size: 11px; letter-spacing: .16em; color: var(--soft, rgba(0,0,0,.55)); }
  & h3 { margin: 8px 0 6px; font-family: var(--display, Georgia, serif); font-size: 1.2rem; font-weight: 400; }
  & p { margin: 0; }
}`) + `
  <h2 class="band-title">${esc2(d.heading)}</h2>
    <div class="card-grid">
${rows}
    </div>
${foot("cards")}`;
  },
  extract: (html) => {
    if (!html.includes('<h2 class="band-title">')) throw new WebnetesError(`citizen "cards" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);
    const heading = unesc2(html.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1] ?? "");
    const items = [...html.matchAll(/<article class="card">\s*<span class="card-kicker">([^<]*)<\/span>\s*<h3>([^<]*)<\/h3>\s*<p>([^<]*)<\/p>\s*<\/article>/g)].map((m) => ({ kicker: unesc2(m[1] ?? ""), title: unesc2(m[2] ?? ""), line: unesc2(m[3] ?? "") }));
    return { heading, items };
  }
};

// shared/webnetes/catalog/citizens/cta.ts
var specs4 = [
  { name: "heading", tier: "recommended", type: "text", label: "Band title", description: "The line the band leads with \u2014 a short, direct invitation." },
  { name: "note", tier: "recommended", type: "text", label: "Supporting line", description: "One sentence under the title \u2014 the reassurance that lowers the ask." },
  { name: "cta", tier: "recommended", type: "text", label: "Button label", description: "The words on the button \u2014 an action, not a noun." },
  { name: "href", tier: "advanced", type: "url", label: "Button link", description: "Where the button goes \u2014 usually the contact section's anchor." }
];
var cta = {
  kind: "cta",
  name: "Call to Action",
  category: "Sections",
  variants: ["banner"],
  propSpecs: specs4,
  defaults: () => ({ heading: "The first step is a conversation.", note: "No commitment, no cost \u2014 just a few minutes to see if this is right for you.", cta: "Start with a call", href: "#contact" }),
  render: (p, v) => {
    if (v !== void 0 && v !== "banner") throw new WebnetesError(`citizen "cta": unknown variant "${v}" (known: "banner")`);
    const d = p;
    return spine("cta", `.cta-box {
  margin: 22px 0 0;
  border-top: 1px solid var(--line, rgba(0,0,0,.12));
  border-bottom: 1px solid var(--line, rgba(0,0,0,.12));
  padding: 34px 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
  align-items: flex-start;
  & .cta-note { margin: 0; max-width: 52ch; }
}`) + `
  <h2 class="band-title">${esc2(d.heading)}</h2>
    <div class="cta-box">
      <p class="cta-note">${esc2(d.note)}</p>
      <a class="btn primary" href="${esc2(d.href || "#contact")}">${esc2(d.cta)}</a>
    </div>
${foot("cta")}`;
  },
  extract: (html) => {
    if (!html.includes('<h2 class="band-title">')) throw new WebnetesError(`citizen "cta" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);
    const heading = unesc2(html.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1] ?? "");
    const note = unesc2(html.match(/<p class="cta-note">([^<]*)<\/p>/)?.[1] ?? "");
    const href = html.match(/<a class="btn primary" href="([^"]*)"/)?.[1] ?? "";
    const cta2 = unesc2(html.match(/<a class="btn primary" href="[^"]*">([^<]*)<\/a>/)?.[1] ?? "");
    return { heading, note, cta: cta2, href: unesc2(href) };
  }
};

// shared/webnetes/catalog/citizens/feed.ts
var LAYOUTS = ["grid", "masonry", "carousel"];
var feedSpecs = [
  { name: "heading", tier: "recommended", type: "text", label: "Band title", description: "The gallery's title, set above the reel grid." },
  { name: "reels", tier: "recommended", type: "longtext", label: "Reel paths", description: "Reel paths from your media folder, one per line \u2014 each video shows 4:5 inside the grid." },
  { name: "quotes", tier: "recommended", type: "longtext", label: "Quotes", description: "Captions worth keeping \u2014 each shows its text, the like count, and the month posted." },
  { name: "columns", tier: "advanced", type: "number", label: "Grid columns", range: [1, 3], description: "How many reels share a row \u2014 one stacked column up to three abreast; in the carousel, how many show per view." },
  { name: "autoplay", tier: "advanced", type: "enum", label: "Autoplay", options: ["off", "on"], whenVariant: "carousel", description: "Carousel only \u2014 the strip drifts a reel at a time until the visitor hovers or focuses it." },
  { name: "arrows", tier: "advanced", type: "enum", label: "Arrows", options: ["off", "on"], whenVariant: "carousel", description: "Carousel only \u2014 prev and next arrows ride the strip; without script it still scrolls by wheel or touch." }
];
var VIDEO_CSS = `  & video { width: 100%; aspect-ratio: 4/5; object-fit: cover; display: block; border-radius: 4px; border: 1px solid var(--line, rgba(0,0,0,.12)); background: var(--card, transparent); }`;
var QUOTE_CSS = `  & .reel-quote { margin: 22px 0 0; & blockquote { margin: 0 0 6px; font-style: italic; } & figcaption { font-family: var(--label, system-ui, sans-serif); font-size: 11.5px; letter-spacing: .12em; color: var(--soft, rgba(0,0,0,.55)); } }`;
var feed = {
  kind: "feed",
  name: "Gallery",
  category: "Media",
  variants: [...LAYOUTS],
  propSpecs: feedSpecs,
  defaults: () => ({ heading: "From the feed", reels: [], quotes: [{ text: "A caption worth reading, from the real feed.", likes: 12, when: "Jul 2026" }], autoplay: "off", arrows: "off" }),
  render: (p, v) => {
    const layout = v ?? "grid";
    if (!LAYOUTS.includes(layout)) {
      throw new WebnetesError(`citizen "feed": unknown layout "${v}" (known: ${LAYOUTS.join(", ")})`);
    }
    const d = p;
    const cols = Math.min(Math.max(d.columns ?? 2, 1), 3);
    const on = (x) => String(x ?? "off") === "on";
    const play = on(d.autoplay), arrows = on(d.arrows);
    const vids = (d.reels ?? []).map((src, i) => `        <figure class="reel">
          <video controls muted playsinline preload="metadata" aria-label="${esc2(d.reelLabels?.[i] || `Reel ${i + 1}`)}">
            <source src="${esc2(src)}" type="video/mp4">
          </video>
        </figure>`).join("\n");
    const qs = (d.quotes ?? []).map((q) => `      <figure class="reel-quote">
        <blockquote><p>${esc2(q.text)}</p></blockquote>
        <figcaption>&#9825; ${grp(q.likes)} &middot; ${esc2(q.when)}</figcaption>
      </figure>`).join("\n");
    const reelsBlock = vids ? `  <div class="reel-grid">
${vids}
  </div>
` : "";
    let layoutCss = "";
    let body = "";
    if (layout === "grid") {
      layoutCss = `  & .reel-grid {
    --nn-feed-cols: ${cols};
    display: grid;
    gap: 18px;
    grid-template-columns: repeat(var(--nn-feed-cols), 1fr);
    @container (max-width: 559px) { & { grid-template-columns: 1fr; } }
    @media (max-width: ${MEDIA_TIERS.xs}px) { & { gap: 12px; } }
  }
  & .reel { margin: 0; }`;
      body = `  <h2 class="band-title">${esc2(d.heading)}</h2>
${reelsBlock}${qs}`;
    } else if (layout === "masonry") {
      layoutCss = `  & .reel-grid {
    --nn-feed-cols: ${cols};
    column-count: var(--nn-feed-cols);
    column-gap: 18px;
    @container (max-width: 559px) { & { column-count: 1; } }
  }
  & .reel { margin: 0 0 18px; break-inside: avoid; }`;
      body = `  <h2 class="band-title">${esc2(d.heading)}</h2>
${reelsBlock}${qs}`;
    } else {
      const arrowCss = arrows ? `  & .car-arrow {
    position: absolute; top: 50%; transform: translateY(-50%); z-index: 2;
    width: 34px; height: 34px; border-radius: 50%; cursor: pointer;
    background: var(--card, #fff); border: 1px solid var(--line, rgba(0,0,0,.12));
    color: var(--ink, inherit); font-size: 18px; line-height: 1;
    display: flex; align-items: center; justify-content: center;
  }
  & .car-prev { left: -12px; }
  & .car-next { right: -12px; }
` : "";
      layoutCss = `  & .car { position: relative; }
  & .car-strip {
    --nn-feed-cols: ${cols};
    display: flex;
    gap: 18px;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scroll-behavior: smooth;
    padding-bottom: 4px;
    @container (max-width: 559px) { & .reel { flex-basis: 86%; } }
  }
  & .car-strip .reel { flex: 0 0 calc((100% - (var(--nn-feed-cols) - 1) * 18px) / var(--nn-feed-cols)); scroll-snap-align: start; margin: 0; }
${arrowCss}  & .reel { margin: 0; }`;
      const arrowHtml = arrows && vids ? `  <button class="car-arrow car-prev" type="button" aria-label="Previous reels">\u2039</button>
  <button class="car-arrow car-next" type="button" aria-label="Next reels">\u203A</button>
` : "";
      let script = "";
      if (vids && (arrows || play)) {
        const parts = [];
        if (arrows) {
          parts.push(
            `document.addEventListener("click",function(e){var b=e.target.closest?e.target.closest(".nn-feed .car-arrow"):null;if(!b)return;var st=b.closest(".nn-feed").querySelector(".car-strip");var t=st?st.querySelector(".reel"):null;if(t)st.scrollBy({left:(b.classList.contains("car-prev")?-1:1)*(t.getBoundingClientRect().width+18),behavior:"smooth"});});`
          );
        }
        if (play) {
          parts.push(
            `setInterval(function(){if(s.matches(":hover")||s.matches(":focus-within"))return;var t=s.querySelector(".reel");if(!t)return;var m=s.scrollWidth-s.clientWidth;if(m<=0)return;var n=s.scrollLeft+t.getBoundingClientRect().width+18;s.scrollTo({left:n>m?0:n,behavior:"smooth"});},4000);`
          );
        }
        script = `  <script>(function(){var f=document.currentScript.closest(".nn-feed");var s=f?f.querySelector(".car-strip"):null;if(!s)return;${parts.join("")}})();<\/script>
`;
      }
      const carBlock = vids ? `  <div class="car${play ? " car-play" : ""}">
  <div class="car-strip">
${vids}
  </div>
${arrowHtml}</div>
` : "";
      body = `  <h2 class="band-title">${esc2(d.heading)}</h2>
${carBlock}${qs}`;
      return spine("feed", `.nn-feed {
${layoutCss}
${VIDEO_CSS}
${QUOTE_CSS}
}`) + `
${body}
${script}${foot("feed")}`;
    }
    return spine("feed", `.nn-feed {
${layoutCss}
${VIDEO_CSS}
${QUOTE_CSS}
}`) + `
${body}
${foot("feed")}`;
  },
  extract: (html) => {
    if (!html.includes('<h2 class="band-title">')) throw new WebnetesError(`citizen "feed" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);
    const heading = unesc2(html.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1] ?? "");
    const reels = [...html.matchAll(/<source src="([^"]+)" type="video\/mp4">/g)].map((m) => m[1] ?? "");
    const reelLabels = [...html.matchAll(/<video [^>]*aria-label="([^"]*)">/g)].map((m) => unesc2(m[1] ?? ""));
    const quotes = [...html.matchAll(/<blockquote><p>([\s\S]*?)<\/p><\/blockquote>\s*<figcaption>&#9825; ([\d,]+) &middot; ([^<&]+)<\/figcaption>/g)].map((m) => ({ text: unesc2((m[1] ?? "").replace(/<br\s*\/?>/g, "\n")), likes: Number((m[2] ?? "0").replace(/,/g, "")), when: (m[3] ?? "").trim() }));
    const columns = Number(html.match(/--nn-feed-cols:\s*(\d+)/)?.[1] ?? 2);
    const autoplay = html.includes("car-play") ? "on" : "off";
    const arrows = html.includes("car-arrow") ? "on" : "off";
    return { heading, reels, reelLabels, quotes, columns, autoplay, arrows };
  }
};

// shared/webnetes/catalog/citizens/contact.ts
var FORM_SCRIPT = `<script data-nn-contact>(function(){
  function trim(v){ return String(v == null ? "" : v).replace(/^\\s+|\\s+$/g, ""); }
  function siteKey(){
    var m = location.pathname.match(/^\\/site\\/([a-z0-9~-]+)/i);
    if (m) return m[1].toLowerCase();
    var host = location.hostname.toLowerCase(), suffix = ".nanonetes.com";
    if (host.length > suffix.length && host.slice(-suffix.length) === suffix) return host.slice(0, -suffix.length);
    return "nanonetes";
  }
  var forms = document.querySelectorAll("form.book-form");
  for (var i = 0; i < forms.length; i++) (function(form){
    var openedAt = Date.now();
    var status = form.querySelector(".form-status");
    var button = form.querySelector(".form-submit");
    var trap = form.querySelector(".form-trap");
    function show(message, isError){
      if (!status) return;
      status.hidden = false;
      status.textContent = message;
      status.className = "form-status " + (isError ? "is-error" : "is-sent");
    }
    function fail(message){
      if (button) button.disabled = false;
      show(message, true);
    }
    function field(name){
      var el = form.querySelector("[name=" + name + "]");
      return el ? trim(el.value) : "";
    }
    form.addEventListener("submit", function(ev){
      ev.preventDefault();
      var firstName = field("firstName");
      var lastName = field("lastName");
      var email = field("email");
      var message = field("message");
      var honey = trap ? trim(trap.value) : "";
      if (honey) {
        form.reset();
        show("Thank you \u2014 your message is received.", false);
        return;
      }
      if (!firstName) return fail("Please add your first name.");
      if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) return fail("Please add an email address we can reply to.");
      if (message.length < 2) return fail("Please write a message.");
      if (button) button.disabled = true;
      show("Sending\u2026", false);
      fetch("/api/forms/contact/submissions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          firstName: firstName,
          lastName: lastName,
          email: email,
          message: message,
          website: honey,
          elapsedMs: Date.now() - openedAt,
          site: siteKey()
        })
      }).then(function(res){
        return res.json().catch(function(){ return {}; }).then(function(body){ return { ok: res.ok, body: body || {} }; });
      }).then(function(result){
        if (result.ok && result.body.ok) {
          form.reset();
          if (button) button.disabled = false;
          show("Thank you \u2014 your message is received. We reply the same day.", false);
        } else {
          fail(result.body.error || "Something went wrong \u2014 please try again, or write to us on WhatsApp.");
        }
      }).catch(function(){
        fail("The message could not reach us \u2014 please try again, or write to us on WhatsApp.");
      });
    });
  })(forms[i]);
})();<\/script>`;
var contactSpecs = [
  {
    name: "heading",
    tier: "recommended",
    type: "text",
    label: "Band title",
    description: "The band's title above the booking form."
  },
  {
    name: "note",
    tier: "recommended",
    type: "longtext",
    label: "Intro note",
    description: "The one-line promise under the title \u2014 what writing in earns the visitor."
  },
  {
    name: "cta",
    tier: "recommended",
    type: "text",
    label: "Button text",
    description: "The submit button's text \u2014 the words the visitor presses to send the form."
  },
  {
    name: "whatsapp",
    tier: "recommended",
    type: "text",
    label: "WhatsApp digits",
    description: "The number the WhatsApp link dials \u2014 digits only."
  },
  {
    name: "fieldStyle",
    tier: "advanced",
    type: "enum",
    label: "Field style",
    options: ["boxed", "underline"],
    law: "laws-over-taste",
    description: "How the fields draw \u2014 a boxed outline the eye can rest on (the default), or the quiet underline for bands that want to disappear."
  }
];
var contact = {
  kind: "contact",
  name: "Contact Form",
  category: "Forms",
  variants: ["form"],
  propSpecs: contactSpecs,
  defaults: () => ({
    heading: "Say hello",
    note: "Write two lines \u2014 the reply comes the same day.",
    cta: "Say hello",
    whatsapp: "919876543210"
  }),
  render: (p, v) => {
    if (v !== void 0 && v !== "form") {
      throw new WebnetesError(`citizen "contact": unknown variant "${v}" (known: "form")`);
    }
    const d = p;
    const box2 = d.fieldStyle === "underline" ? "is-underline" : "is-boxed";
    return spine(
      "contact",
      `.nn-contact {
  & .book-form {
    position: relative;
    display: grid;
    gap: 16px;
    max-width: 520px;
    margin-top: 24px;
    & .form-label { font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .18em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.55)); transition: color .2s; }
    & .form-field { width: 100%; margin-top: 6px; font: inherit; color: inherit; background: transparent; transition: border-color .25s; }
    /* both variants live in the sheet, the ELEMENT carries the choice \u2014 a
       per-instance style must never fight another instance's block */
    & .form-field.is-boxed { border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 6px; padding: 10px 12px; background: color-mix(in srgb, var(--paper, #fff) 60%, transparent); }
    & .form-field.is-underline { border: none; border-bottom: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 0; padding: 10px 2px; }
    & .form-field.is-textarea { min-height: 108px; resize: vertical; line-height: 1.5; }
    & .form-field:focus { outline: none; border-color: var(--accent, currentColor); box-shadow: 0 1px 0 var(--accent, currentColor); }
    /* a real :has: the label above the focused field takes the accent */
    & .form-label:has(+ .form-field:focus) { color: var(--accent, currentColor); }
    /* the honeypot is for bots, not people: out of the flow and out of sight */
    & .form-trap { position: absolute; inline-size: 1px; block-size: 1px; padding: 0; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; border: 0; }
    & .form-status { margin: 0; font-size: .95rem; color: var(--soft, rgba(0,0,0,.6)); }
    & .form-status.is-error { color: var(--danger, #b3261e); }
    & .form-status.is-sent { color: var(--accent, currentColor); }
    & .form-submit { justify-self: start; margin-top: 4px; padding: 12px 28px; font: inherit; font-size: 15px; color: var(--paper, #fff); background: var(--accent, #333); border: 1px solid var(--accent, currentColor); border-radius: 100px; cursor: pointer; }
    & .form-submit:disabled { opacity: .6; cursor: progress; }
  }
  & .book-alt { color: var(--soft, rgba(0,0,0,.55)); font-size: .95rem; }
}`
    ) + `
  <h2 class="band-title">${esc2(d.heading)}</h2>
    <p>${mdLinks(esc2(d.note))}</p>
    <form class="book-form" novalidate>
      <label class="form-label" for="nn-contact-first">First name</label>
      <input class="form-field ${box2}" id="nn-contact-first" name="firstName" type="text" autocomplete="given-name" aria-describedby="nn-contact-status" required>
      <label class="form-label" for="nn-contact-last">Last name</label>
      <input class="form-field ${box2}" id="nn-contact-last" name="lastName" type="text" autocomplete="family-name" aria-describedby="nn-contact-status">
      <label class="form-label" for="nn-contact-email">Email</label>
      <input class="form-field ${box2}" id="nn-contact-email" name="email" type="email" autocomplete="email" aria-describedby="nn-contact-status" required>
      <label class="form-label" for="nn-contact-message">Message</label>
      <textarea class="form-field is-textarea ${box2}" id="nn-contact-message" name="message" rows="4" aria-describedby="nn-contact-status" required></textarea>
      <span class="form-trap" aria-hidden="true"><label for="nn-contact-website">Website</label><input id="nn-contact-website" name="website" type="text" tabindex="-1" autocomplete="off"></span>
      <output class="form-status" id="nn-contact-status" role="status" aria-live="polite" hidden></output>
      <button class="form-submit" type="submit">${esc2(d.cta)}</button>
    </form>
${FORM_SCRIPT}
    <p class="book-alt">Prefer to write directly? <a href="https://wa.me/${esc2(d.whatsapp)}">WhatsApp us</a>.</p>
${foot("contact")}`;
  },
  extract: (html) => {
    if (!html.includes('class="book-form"')) {
      throw new WebnetesError(
        `citizen "contact" extract: the class="book-form" anchor is missing \u2014 this markup is not this citizen's render`
      );
    }
    return {
      heading: unesc2(html.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1] ?? ""),
      note: unesc2(unmdLinks(html.match(/<\/h2>\s*<p>([\s\S]*?)<\/p>/)?.[1] ?? "")),
      cta: unesc2(html.match(/<button class="form-submit"[^>]*>([^<]+)<\/button>/)?.[1] ?? ""),
      whatsapp: html.match(/https:\/\/wa\.me\/(\d+)/)?.[1] ?? "",
      fieldStyle: html.match(/class="form-field is-(\w+)"/)?.[1] === "underline" ? "underline" : void 0
    };
  }
};

// shared/webnetes/catalog/citizens/footer.ts
var footerSpecs = [
  { name: "mark", tier: "recommended", type: "text", label: "Footer mark", description: "The closing line of every page \u2014 the studio's name and city, in soft ink." },
  { name: "phone", tier: "recommended", type: "text", label: "Phone", description: "The number shown at the close, linked to WhatsApp with the same digits." },
  { name: "igHandle", tier: "advanced", type: "text", label: "Instagram handle", description: "The Instagram profile linked after the phone \u2014 the handle without the @." }
];
var footer = {
  kind: "footer",
  name: "Footer",
  category: "Footer",
  variants: ["closing"],
  propSpecs: footerSpecs,
  defaults: () => ({ mark: "The Studio \xB7 The City", phone: "+91 98765 43210", igHandle: "thestudio" }),
  render: (p, v) => {
    if (v !== void 0 && v !== "closing") throw new WebnetesError(`citizen "footer": unknown variant "${v}" (known: "closing")`);
    const d = p;
    const digits = d.phone.replace(/\D/g, "");
    const ig = d.igHandle ? ` &middot; <a class="foot-ig" href="https://www.instagram.com/${esc2(d.igHandle)}/">@${esc2(d.igHandle)}</a>` : "";
    return `<style>
.nn-footer{container-type:inline-size;display:block;border-top:1px solid var(--line,rgba(0,0,0,.15));padding:34px 20px 52px;color:var(--soft,rgba(0,0,0,.55));font-size:13.5px}
.nn-footer p{margin:0 0 8px}
.nn-footer a{color:inherit}
</style>
<footer class="nn-footer" data-component="footer">
  <p class="foot-mark">${esc2(d.mark)}</p>
  <p class="foot-links">WhatsApp <a class="foot-tel" href="https://wa.me/${digits}">${esc2(d.phone)}</a>${ig}</p>
</footer>`;
  },
  extract: (html) => {
    if (!html.includes('class="foot-mark"')) throw new WebnetesError(`citizen "footer" extract: the class="foot-mark" anchor is missing \u2014 this markup is not this citizen's render`);
    return {
      mark: unesc2(html.match(/class="foot-mark">([^<]*)<\/p>/)?.[1] ?? ""),
      phone: unesc2(html.match(/class="foot-tel"[^>]*>([^<]+)<\/a>/)?.[1] ?? ""),
      igHandle: html.match(/class="foot-ig" href="https:\/\/www\.instagram\.com\/([^"/]+)\/">/)?.[1] ?? ""
    };
  }
};

// shared/webnetes/catalog/citizens/image.ts
var SHAPES = ["free", "arch", "circle"];
var imageSpecs = [
  {
    name: "src",
    tier: "recommended",
    type: "media",
    label: "Picture",
    accept: ["image/jpeg", "image/png", "image/webp", "image/gif"],
    description: "The picture: upload from your device (embedded, works everywhere), a site path (assets/studio/\u2026 or instagram/\u2026), or a data URL. No https:// links \u2014 the offline law keeps the page alive on a plane."
  },
  {
    name: "alt",
    tier: "recommended",
    type: "text",
    label: "Alt text",
    required: true,
    description: "What the picture shows, in words \u2014 the honesty law. An unnamed picture does not enter the page; say what a visitor would see."
  },
  {
    name: "shape",
    tier: "recommended",
    type: "enum",
    label: "Shape",
    options: [...SHAPES],
    description: "The frame the picture wears \u2014 free stands square, arch carries the house's rounded vault, circle rounds it to a coin."
  },
  {
    name: "focal",
    tier: "advanced",
    type: "text",
    label: "Focal point",
    description: "Where the picture's centre sits when the shape must crop it \u2014 'X% Y%'; '50% 30%' keeps a face high inside the arch."
  }
];
var image = {
  kind: "image",
  name: "Image",
  category: "Media",
  variants: ["frame"],
  propSpecs: imageSpecs,
  defaults: () => ({ src: "", alt: "The picture's name, in one honest line.", shape: "arch", focal: "" }),
  render: (p, v) => {
    if (v !== void 0 && v !== "frame") {
      throw new WebnetesError(`citizen "image": unknown variant "${v}" (known: "frame")`);
    }
    const d = p;
    const shape2 = SHAPES.includes(d.shape) ? d.shape : void 0;
    if (!shape2) {
      throw new WebnetesError(
        `citizen "image": unknown shape "${String(d.shape)}" (known: ${SHAPES.join(", ")})`
      );
    }
    const alt = String(d.alt ?? "");
    const focal = String(d.focal ?? "").trim();
    const focalStyle = focal ? ` style="object-position: ${esc2(focal)}"` : "";
    const figure = String(d.src ?? "").trim() === "" ? `  <figure class="pic shape-${shape2} pic-empty" role="img" aria-label="${esc2(alt)}"></figure>` : `  <figure class="pic shape-${shape2}">
    <img src="${esc2(d.src)}" alt="${esc2(alt)}" loading="lazy"${focalStyle}>
  </figure>`;
    return spine("image", `.nn-image {
  & .pic { margin: 0; }
  & .pic img, & .pic.pic-empty { width: 100%; display: block; object-fit: cover; }
  & .shape-free img, & .shape-free.pic-empty { aspect-ratio: 4/3; border-radius: 6px; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .shape-arch img, & .shape-arch.pic-empty { aspect-ratio: 3/4; border-radius: 999px 999px 6px 6px; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .shape-circle img, & .shape-circle.pic-empty { aspect-ratio: 1/1; border-radius: 50%; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .pic-empty {
    background: repeating-linear-gradient(45deg, transparent 0 9px, var(--accent-soft, rgba(0,0,0,.05)) 9px 18px);
  }
  @media (max-width: ${MEDIA_TIERS.xs}px) { & .pic { margin-inline: 2px; } }
}`) + `
${figure}
${foot("image")}`;
  },
  extract: (html, slug) => {
    const ctx = slug ?? "catalog";
    if (!html.includes('data-component="image"')) {
      throw new WebnetesError(
        `citizen "image" extract [${ctx}]: the data-component="image" anchor is missing \u2014 this markup is not this citizen's render`
      );
    }
    const shape2 = html.match(/<figure[^>]*class="pic shape-(free|arch|circle)/)?.[1];
    if (!shape2) {
      throw new WebnetesError(
        `citizen "image" extract [${ctx}]: no shape class found \u2014 this markup is not this citizen's render`
      );
    }
    const imgTag = html.match(/<img ([^>]*)>/)?.[1] ?? "";
    const attr = (tag, name) => tag.match(new RegExp(`${name}="([^"]*)"`))?.[1];
    const alt = attr(imgTag, "alt") ?? html.match(/aria-label="([^"]*)"/)?.[1] ?? "";
    const src = attr(imgTag, "src") ?? "";
    const focal = (html.match(/object-position:\s*([^"]+)/)?.[1] ?? "").trim();
    return { src: unesc2(src), alt: unesc2(alt), shape: shape2, focal: unesc2(focal) };
  }
};

// shared/webnetes/catalog/citizens/basics.ts
var TAGS = ["p", "h1", "h2", "h3", "h4", "h5", "h6"];
var textSpecs = [
  { name: "text", tier: "recommended", type: "longtext", label: "Text", description: "The text itself \u2014 [label](https://url) makes a link, the DESIGN group sets its type." },
  { name: "tag", tier: "recommended", type: "enum", label: "Tag", options: [...TAGS], description: "Which HTML element carries it \u2014 H1\u2013H6 headings or p paragraph." }
];
var text = {
  kind: "text",
  name: "Text",
  category: "Basics",
  variants: ["block"],
  propSpecs: textSpecs,
  defaults: () => ({ text: "Write here \u2014 one honest paragraph.", tag: "p" }),
  render: (p, v) => {
    if (v !== void 0 && v !== "block") throw new WebnetesError(`citizen "text": unknown variant "${v}" (known: "block")`);
    const d = p;
    const tag = TAGS.includes(d.tag) ? d.tag : "p";
    return spine("text", `& .nn-text-body { margin: 0; }
`) + `
  <div class="nn-text"><${tag} class="nn-text-body">${mdLinks(esc2(d.text))}</${tag}></div>
${foot("text")}`;
  },
  extract: (html) => {
    const m = html.match(/<div[^>]*class="[^"]*nn-text[^"]*"[^>]*><(p|h[1-6])[^>]*>([\s\S]*?)<\/\1><\/div>/);
    if (!m) throw new WebnetesError(`citizen "text" extract: the class="nn-text" anchor is missing \u2014 this markup is not this citizen's render`);
    return { text: unesc2(unmdLinks(m[2] ?? "")), tag: TAGS.includes(m[1] ?? "") ? m[1] : "p" };
  }
};
var BUTTON_VARIANTS = ["cta", "ghost", "outline", "pill-arrow", "soft", "framed"];
var buttonSpecs = [
  { name: "label", tier: "recommended", type: "text", label: "Label", description: "The words on the button." },
  { name: "href", tier: "recommended", type: "text", label: "Points to", description: "Where it opens \u2014 an anchor (#section) or a path (/page)." }
];
var button = {
  kind: "button",
  name: "Button",
  category: "Basics",
  variants: [...BUTTON_VARIANTS],
  propSpecs: buttonSpecs,
  defaults: () => ({ label: "Say hello", href: "#contact" }),
  render: (p, v) => {
    const variant = v ?? "cta";
    if (!BUTTON_VARIANTS.includes(variant)) {
      throw new WebnetesError(`citizen "button": unknown variant "${v}" (known: ${BUTTON_VARIANTS.join(", ")})`);
    }
    const d = p;
    const vCss = variant === "ghost" ? `& .btn { background: transparent; color: inherit; border: 0; padding: 6px 2px; border-bottom: 1.5px solid currentColor; border-radius: 0; }` : variant === "outline" ? `& .btn { background: transparent; color: var(--accent, #116dff); border: 2px solid var(--accent, #116dff); border-radius: 0; padding: 10px 24px; font-weight: 600; }` : variant === "pill-arrow" ? `& .btn { background: #3b6e52; color: #fff; border-radius: 999px; padding: 10px 24px; letter-spacing: .12em; text-transform: uppercase; } & .btn::after { content: " \u2192"; }` : variant === "soft" ? `& .btn { background: rgba(17,109,255,.12); color: var(--accent, #116dff); border-radius: 999px; padding: 10px 26px; border: 0; }` : variant === "framed" ? `& .btn { background: #14345c; color: #fff; border: 1px solid #14345c; outline: 1px solid rgba(255,255,255,.65); outline-offset: -4px; padding: 10px 26px; letter-spacing: .14em; text-transform: uppercase; }` : `& .btn { display: inline-block; margin: 0; }`;
    return spine("button", `& .btn { display: inline-block; margin: 0; text-decoration: none; }
  ${vCss}
`) + `
  <div class="nn-button nn-btn-${variant}"><a class="btn" href="${esc2(d.href)}">${esc2(d.label)}</a></div>
${foot("button")}`;
  },
  extract: (html) => {
    const m = html.match(/<div[^>]*class="[^"]*nn-button[^"]*"[^>]*>\s*<a[^>]*class="[^"]*\bbtn\b[^"]*"\s+href="([^"]*)">([^<]*)<\/a>\s*<\/div>/);
    if (!m) throw new WebnetesError(`citizen "button" extract: the class="nn-button" anchor is missing \u2014 this markup is not this citizen's render`);
    return { href: unesc2(m[1] ?? ""), label: unesc2(m[2] ?? "") };
  }
};
var box = {
  kind: "box",
  name: "Box",
  category: "Basics",
  variants: ["area"],
  propSpecs: [],
  defaults: () => ({}),
  render: (_p, v) => {
    if (v !== void 0 && v !== "area") throw new WebnetesError(`citizen "box": unknown variant "${v}" (known: "area")`);
    return spine("box", `& { min-height: 120px; }
`) + foot("box");
  },
  extract: (html) => {
    if (!/<section[^>]*class="[^"]*\bnn-box\b/.test(html)) throw new WebnetesError(`citizen "box" extract: the class="nn-box" anchor is missing \u2014 this markup is not this citizen's render`);
    return {};
  }
};

// shared/webnetes/catalog/citizens/ui-components.ts
var labelField = (kind) => [
  { name: "label", tier: "recommended", type: "text", label: "Label", description: `The ${kind}'s label, above the field.` },
  { name: "placeholder", tier: "recommended", type: "text", label: "Placeholder", description: "The hint inside the empty field." },
  { name: "help", tier: "advanced", type: "text", label: "Help text", description: "The small line under the field." }
];
var uiSpine = (kind, extra) => spine("ui-" + kind, extra);
var css = `& .ui-label { display: block; font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .14em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.55)); margin-bottom: 8px; }
  & .ui-field { width: 100%; box-sizing: border-box; font: inherit; color: inherit; background: color-mix(in srgb, var(--paper, #fff) 60%, transparent); border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 6px; padding: 10px 12px; }
  & .ui-field:focus { outline: none; border-color: var(--accent, currentColor); box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent, currentColor) 18%, transparent); }
  & .ui-help { font-size: .8rem; color: var(--soft, rgba(0,0,0,.5)); margin-top: 6px; }
  & .ui-row { display: flex; align-items: center; gap: 10px; }
  & .ui-row .ui-label { margin: 0; text-transform: none; font-size: .95rem; letter-spacing: 0; }
  & .ui-row .ui-field { width: auto; } /* a checkbox must not stretch across the row */`;
var inputSpecs = [
  ...labelField("input"),
  { name: "required", tier: "advanced", type: "enum", label: "Required", options: ["off", "on"], description: "Marks the field required \u2014 the browser enforces it when a Submit pairs." }
];
var uiSlice = (html, kind) => {
  const anchor = html.indexOf('class="nn-' + kind + '"');
  if (anchor === -1) return "";
  const open = html.indexOf("<div", anchor);
  let depth = 0, i = open;
  while (i < html.length) {
    const openAt = html.indexOf("<div", i);
    const closeAt = html.indexOf("</div>", i);
    if (closeAt === -1) break;
    if (openAt !== -1 && openAt < closeAt) {
      depth++;
      i = openAt + 4;
      continue;
    }
    depth--;
    i = closeAt + 6;
    if (depth === 0) return html.slice(open, closeAt + 6);
  }
  return html.slice(open);
};
var uiLabel = (block) => unesc2((block.match(/<label[^>]*>([\s\S]*?)<\/label>/) ?? ["", ""])[1] ?? "");
var uiHelp = (block) => unesc2((block.match(/<div class="ui-help">([\s\S]*?)<\/div>/) ?? ["", ""])[1] ?? "");
var textInput = {
  kind: "ui-input",
  name: "Text Input",
  category: "UI Components",
  variants: ["field"],
  propSpecs: inputSpecs,
  defaults: () => ({ label: "Your name", placeholder: "Type here\u2026", help: "", required: "off" }),
  render: (p, v) => {
    if (v !== void 0 && v !== "field") throw new WebnetesError(`citizen "ui-input": unknown variant "${v}" (known: "field")`);
    const d = p;
    return uiSpine("input", css) + `
  <div class="nn-ui-input">
    <label class="ui-label">${esc2(d.label)}</label>
    <input class="ui-field" type="text" placeholder="${esc2(d.placeholder)}"${d.required === "on" ? " required" : ""}>
    ${d.help ? `<div class="ui-help">${esc2(d.help)}</div>` : ""}
  </div>
${foot("ui-input")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-input");
    if (!block) throw new WebnetesError(`citizen "ui-input" extract: the class="nn-ui-input" anchor is missing \u2014 this markup is not this citizen's render`);
    return {
      label: uiLabel(block),
      placeholder: unesc2((block.match(/placeholder="([^"]*)"/) ?? ["", ""])[1] ?? ""),
      required: /\srequired[\s>]/.test(block) ? "on" : "off",
      help: uiHelp(block)
    };
  }
};
var dropdownSpecs = [
  ...labelField("dropdown"),
  { name: "options", tier: "recommended", type: "list", label: "Options", item: { name: "option", tier: "recommended", type: "text", label: "Option", description: "One choice in the dropdown." }, description: "The choices, in order." }
];
var dropdown = {
  kind: "ui-dropdown",
  name: "Dropdown",
  category: "UI Components",
  variants: ["select"],
  propSpecs: dropdownSpecs,
  defaults: () => ({ label: "What do you need", placeholder: "Choose one\u2026", help: "", options: ["Option one", "Option two", "Option three"] }),
  render: (p, v) => {
    if (v !== void 0 && v !== "select") throw new WebnetesError(`citizen "ui-dropdown": unknown variant "${v}" (known: "select")`);
    const d = p;
    const opts = (d.options ?? []).map((o) => `      <option>${esc2(o)}</option>`).join("\n");
    return uiSpine("dropdown", css) + `
  <div class="nn-ui-dropdown">
    <label class="ui-label">${esc2(d.label)}</label>
    <select class="ui-field">
      <option disabled selected>${esc2(d.placeholder)}</option>
${opts}
    </select>
    ${d.help ? `<div class="ui-help">${esc2(d.help)}</div>` : ""}
  </div>
${foot("ui-dropdown")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-dropdown");
    if (!block) throw new WebnetesError(`citizen "ui-dropdown" extract: the class="nn-ui-dropdown" anchor is missing \u2014 this markup is not this citizen's render`);
    const options = [...block.matchAll(/<option>([\s\S]*?)<\/option>/g)].map((x) => unesc2(x[1] ?? ""));
    return { label: uiLabel(block), placeholder: unesc2((block.match(/<option disabled selected>([\s\S]*?)<\/option>/) ?? ["", ""])[1] ?? ""), options, help: uiHelp(block) };
  }
};
var sliderSpecs = [
  ...labelField("slider"),
  { name: "min", tier: "recommended", type: "number", label: "Min", range: [0, 1e3], description: "The lowest value the slider reaches." },
  { name: "max", tier: "recommended", type: "number", label: "Max", range: [1, 1e3], description: "The highest value the slider reaches." },
  { name: "value", tier: "recommended", type: "number", label: "Start at", range: [0, 1e3], description: "The value the handle starts at." }
];
var slider = {
  kind: "ui-slider",
  name: "Slider",
  category: "UI Components",
  variants: ["range"],
  propSpecs: sliderSpecs,
  defaults: () => ({ label: "Budget", placeholder: "", help: "", min: 0, max: 100, value: 40 }),
  render: (p, v) => {
    if (v !== void 0 && v !== "range") throw new WebnetesError(`citizen "ui-slider": unknown variant "${v}" (known: "range")`);
    const d = p;
    return uiSpine("slider", css) + `
  <div class="nn-ui-slider">
    <label class="ui-label">${esc2(d.label)}</label>
    <input class="ui-field" type="range" min="${d.min ?? 0}" max="${d.max ?? 100}" value="${d.value ?? 0}">
    ${d.help ? `<div class="ui-help">${esc2(d.help)}</div>` : ""}
  </div>
${foot("ui-slider")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-slider");
    if (!block) throw new WebnetesError(`citizen "ui-slider" extract: the class="nn-ui-slider" anchor is missing \u2014 this markup is not this citizen's render`);
    const num2 = (k) => Number((block.match(new RegExp(k + '="([\\d.-]+)"')) ?? ["", "0"])[1] ?? 0);
    return { label: uiLabel(block), min: num2("min"), max: num2("max"), value: num2("value"), help: uiHelp(block) };
  }
};
var TOGGLE_VARIANTS = ["switch", "line-knob", "outline-purple", "square-check", "dark-pill", "coral-pill", "square-mono", "line-ring"];
var toggleSpecs = [
  { name: "label", tier: "recommended", type: "text", label: "Label", description: "The toggle's label, beside the switch." },
  { name: "on", tier: "recommended", type: "enum", label: "Starts", options: ["off", "on"], description: "Whether the switch starts on." }
];
var toggle = {
  kind: "ui-toggle",
  name: "Switch",
  category: "UI Components",
  variants: [...TOGGLE_VARIANTS],
  propSpecs: toggleSpecs,
  defaults: () => ({ label: "Email me updates", on: "off" }),
  render: (p, v) => {
    const variant = v ?? "switch";
    if (!TOGGLE_VARIANTS.includes(variant)) {
      throw new WebnetesError(`citizen "ui-toggle": unknown variant "${v}" (known: ${TOGGLE_VARIANTS.join(", ")})`);
    }
    const d = p;
    const on = d.on === "on";
    const vCss = variant === "line-knob" ? `& .ui-switch { height: 4px; background: #111; border-radius: 2px; margin: 10px 0; } & .ui-switch::after { top: -8px; left: 0; width: 20px; height: 20px; background: #111; } & .ui-switch:checked::after { left: 24px; }` : variant === "outline-purple" ? `& .ui-switch { background: transparent; border: 2px solid #8c7ae6; } & .ui-switch::after { top: 2px; left: 2px; width: 16px; height: 16px; background: #8c7ae6; } & .ui-switch:checked { background: rgba(140,122,230,.12); } & .ui-switch:checked::after { left: 22px; }` : variant === "square-check" ? `& .ui-switch { border-radius: 4px; border: 1.5px solid #2ecc71; background: #fff; } & .ui-switch:checked { background: #2ecc71; } & .ui-switch::after { border-radius: 2px; background: #2ecc71; } & .ui-switch:checked::after { background: #fff; }` : variant === "dark-pill" ? `& .ui-switch { background: #484b52; } & .ui-switch:checked { background: #232529; }` : variant === "coral-pill" ? `& .ui-switch { background: #fab1a0; } & .ui-switch:checked { background: #e17055; }` : variant === "square-mono" ? `& .ui-switch { border-radius: 4px; background: #f1f2f6; border: 1px solid #dfe4ea; } & .ui-switch::after { border-radius: 3px; background: #111; } & .ui-switch:checked { background: #dfe4ea; }` : variant === "line-ring" ? `& .ui-switch { height: 3px; background: #38ada9; margin: 10px 0; } & .ui-switch::after { top: -9px; left: 0; width: 20px; height: 20px; border: 2px solid #38ada9; background: #fff; box-sizing: border-box; } & .ui-switch:checked::after { left: 24px; background: #38ada9; }` : "";
    return uiSpine("toggle", css + `& .ui-switch { appearance: none; width: 44px; height: 24px; border-radius: 999px; background: var(--line, rgba(0,0,0,.2)); position: relative; cursor: pointer; transition: background .2s; }
  & .ui-switch:checked { background: var(--accent, currentColor); }
  & .ui-switch::after { content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: #fff; transition: left .2s; }
  & .ui-switch:checked::after { left: 23px; }
  ${vCss}
`) + `
  <div class="nn-ui-toggle">
    <div class="ui-row">
      <input class="ui-switch" type="checkbox"${on ? " checked" : ""}>
      <label class="ui-label">${esc2(d.label)}</label>
    </div>
  </div>
${foot("ui-toggle")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-toggle");
    if (!block) throw new WebnetesError(`citizen "ui-toggle" extract: the class="nn-ui-toggle" anchor is missing \u2014 this markup is not this citizen's render`);
    return { label: uiLabel(block), on: /\schecked[\s>]/.test(block) ? "on" : "off" };
  }
};
var checkboxSpecs = [
  { name: "label", tier: "recommended", type: "text", label: "Label", description: "The checkbox's label, beside it." },
  { name: "checked", tier: "advanced", type: "enum", label: "Starts", options: ["off", "on"], description: "Whether it starts checked." }
];
var checkbox = {
  kind: "ui-check",
  name: "Checkbox",
  category: "UI Components",
  variants: ["check"],
  propSpecs: checkboxSpecs,
  defaults: () => ({ label: "I agree to the terms", checked: "off" }),
  render: (p, v) => {
    if (v !== void 0 && v !== "check") throw new WebnetesError(`citizen "ui-check": unknown variant "${v}" (known: "check")`);
    const d = p;
    return uiSpine("check", css) + `
  <div class="nn-ui-check">
    <div class="ui-row">
      <input class="ui-field" type="checkbox"${d.checked === "on" ? " checked" : ""}>
      <label class="ui-label">${esc2(d.label)}</label>
    </div>
  </div>
${foot("ui-check")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-check");
    if (!block) throw new WebnetesError(`citizen "ui-check" extract: the class="nn-ui-check" anchor is missing \u2014 this markup is not this citizen's render`);
    return { label: uiLabel(block), checked: /\schecked[\s>]/.test(block) ? "on" : "off" };
  }
};
var ratingSpecs = [
  { name: "label", tier: "recommended", type: "text", label: "Label", description: "The rating's label, above the stars." },
  { name: "max", tier: "recommended", type: "number", label: "Stars", range: [3, 10], description: "How many stars the rating shows." },
  { name: "value", tier: "advanced", type: "number", label: "Filled", range: [0, 10], description: "How many start filled." }
];
var rating = {
  kind: "ui-rating",
  name: "Rating",
  category: "UI Components",
  variants: ["stars"],
  propSpecs: ratingSpecs,
  defaults: () => ({ label: "Rate the work", max: 5, value: 0 }),
  render: (p, v) => {
    if (v !== void 0 && v !== "stars") throw new WebnetesError(`citizen "ui-rating": unknown variant "${v}" (known: "stars")`);
    const d = p;
    const max = Math.max(3, Math.min(10, d.max ?? 5));
    const value = Math.max(0, Math.min(max, d.value ?? 0));
    let stars = "";
    for (let i = 1; i <= max; i++) stars += `<span class="ui-star${i <= value ? " filled" : ""}">\u2605</span>`;
    return uiSpine("rating", css + `& .ui-stars { font-size: 22px; letter-spacing: 4px; color: var(--line, rgba(0,0,0,.2)); }
  & .ui-star.filled { color: var(--accent, currentColor); }
`) + `
  <div class="nn-ui-rating">
    <label class="ui-label">${esc2(d.label)}</label>
    <div class="ui-stars">${stars}</div>
  </div>
${foot("ui-rating")}`;
  },
  extract: (html) => {
    if (html.indexOf('class="nn-ui-rating"') === -1) throw new WebnetesError(`citizen "ui-rating" extract: the class="nn-ui-rating" anchor is missing \u2014 this markup is not this citizen's render`);
    const labelStart = html.indexOf("<label", html.indexOf('class="nn-ui-rating"'));
    const label = unesc2((html.slice(labelStart, html.indexOf("</label>", labelStart)).match(/>([\s\S]*)$/) ?? ["", ""])[1] ?? "");
    const starsStart = html.indexOf('class="ui-stars"', labelStart);
    const starBlock = html.slice(html.indexOf(">", starsStart) + 1, html.indexOf("</div>", starsStart));
    if (!starBlock) throw new WebnetesError(`citizen "ui-rating" extract: the class="nn-ui-rating" anchor is missing \u2014 this markup is not this citizen's render`);
    const max = (starBlock.match(/ui-star/g) ?? []).length;
    const value = (starBlock.match(/ui-star filled/g) ?? []).length;
    return { label, max, value };
  }
};
var textareaSpecs = [
  ...labelField("text area"),
  { name: "rows", tier: "advanced", type: "number", label: "Rows", range: [2, 20], description: "How tall the field starts." }
];
var textArea = {
  kind: "ui-textarea",
  name: "Text Area",
  category: "UI Components",
  variants: ["long"],
  propSpecs: textareaSpecs,
  defaults: () => ({ label: "Tell us more", placeholder: "A few lines\u2026", help: "", rows: 5 }),
  render: (p, v) => {
    if (v !== void 0 && v !== "long") throw new WebnetesError(`citizen "ui-textarea": unknown variant "${v}" (known: "long")`);
    const d = p;
    const rows = Math.max(2, Math.min(20, d.rows ?? 5));
    return uiSpine("textarea", css) + `
  <div class="nn-ui-textarea">
    <label class="ui-label">${esc2(d.label)}</label>
    <textarea class="ui-field" rows="${rows}" placeholder="${esc2(d.placeholder)}"></textarea>
    ${d.help ? `<div class="ui-help">${esc2(d.help)}</div>` : ""}
  </div>
${foot("ui-textarea")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-textarea");
    if (!block) throw new WebnetesError(`citizen "ui-textarea" extract: the class="nn-ui-textarea" anchor is missing \u2014 this markup is not this citizen's render`);
    return {
      label: uiLabel(block),
      placeholder: unesc2((block.match(/placeholder="([^"]*)"/) ?? ["", ""])[1] ?? ""),
      rows: Number((block.match(/rows="(\d+)"/) ?? ["", "5"])[1] ?? 5),
      help: uiHelp(block)
    };
  }
};
var numberSpecs = [
  ...labelField("number input"),
  { name: "min", tier: "recommended", type: "number", label: "Min", range: [-1e4, 1e4], description: "The lowest value accepted." },
  { name: "max", tier: "recommended", type: "number", label: "Max", range: [-1e4, 1e4], description: "The highest value accepted." },
  { name: "step", tier: "advanced", type: "number", label: "Step", range: [1, 1e3], description: "How much one arrow-click moves." }
];
var numberInput = {
  kind: "ui-number",
  name: "Number Input",
  category: "UI Components",
  variants: ["field"],
  propSpecs: numberSpecs,
  defaults: () => ({ label: "Guests", placeholder: "How many?", help: "", min: 1, max: 20, step: 1 }),
  render: (p, v) => {
    if (v !== void 0 && v !== "field") throw new WebnetesError(`citizen "ui-number": unknown variant "${v}" (known: "field")`);
    const d = p;
    return uiSpine("number", css) + `
  <div class="nn-ui-number">
    <label class="ui-label">${esc2(d.label)}</label>
    <input class="ui-field" type="number" min="${d.min ?? 0}" max="${d.max ?? 100}" step="${d.step ?? 1}" placeholder="${esc2(d.placeholder)}">
    ${d.help ? `<div class="ui-help">${esc2(d.help)}</div>` : ""}
  </div>
${foot("ui-number")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-number");
    if (!block) throw new WebnetesError(`citizen "ui-number" extract: the class="nn-ui-number" anchor is missing \u2014 this markup is not this citizen's render`);
    const num2 = (k, dflt) => Number((block.match(new RegExp("\\s" + k + '="(-?[\\d.]+)"')) ?? ["", String(dflt)])[1] ?? dflt);
    return {
      label: uiLabel(block),
      placeholder: unesc2((block.match(/placeholder="([^"]*)"/) ?? ["", ""])[1] ?? ""),
      min: num2("min", 0),
      max: num2("max", 100),
      step: num2("step", 1),
      help: uiHelp(block)
    };
  }
};
var radioSpecs = [
  ...labelField("radio group"),
  { name: "options", tier: "recommended", type: "list", label: "Choices", item: { name: "option", tier: "recommended", type: "text", label: "Choice", description: "One choice in the group." }, description: "The choices, in order \u2014 one carries the check." },
  { name: "picked", tier: "advanced", type: "number", label: "Checked choice", range: [1, 30], description: "Which choice starts checked (1-based)." }
];
var radioGroup = {
  kind: "ui-radio",
  name: "Radio Group",
  category: "UI Components",
  variants: ["one"],
  propSpecs: radioSpecs,
  defaults: () => ({ label: "The occasion", placeholder: "", help: "", options: ["Bridal", "Party", "Everyday"], picked: 1 }),
  render: (p, v) => {
    if (v !== void 0 && v !== "one") throw new WebnetesError(`citizen "ui-radio": unknown variant "${v}" (known: "one")`);
    const d = p;
    const picked = Math.max(1, Math.min((d.options ?? []).length, d.picked ?? 1));
    const rows = (d.options ?? []).map((o, i) => `    <div class="ui-row">
      <input class="ui-field" type="radio"${i + 1 === picked ? " checked" : ""}>
      <label class="ui-label">${esc2(o)}</label>
    </div>`).join("\n");
    return uiSpine("radio", css) + `
  <div class="nn-ui-radio">
    <label class="ui-label">${esc2(d.label)}</label>
${rows}
    ${d.help ? `<div class="ui-help">${esc2(d.help)}</div>` : ""}
  </div>
${foot("ui-radio")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-radio");
    if (!block) throw new WebnetesError(`citizen "ui-radio" extract: the class="nn-ui-radio" anchor is missing \u2014 this markup is not this citizen's render`);
    const labels = [...block.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map((x) => unesc2(x[1] ?? ""));
    const picked = [...block.matchAll(/<input class="ui-field" type="radio"(\s+checked)?>/g)].findIndex((m) => m[1]) + 1 || 1;
    return {
      label: labels[0] ?? "",
      options: labels.slice(1),
      picked,
      help: uiHelp(block)
    };
  }
};
var dateSpecs = [
  { name: "label", tier: "recommended", type: "text", label: "Label", description: "The date's label, above the field." },
  { name: "help", tier: "advanced", type: "text", label: "Help text", description: "The small line under the field." }
];
var dateInput = {
  kind: "ui-date",
  name: "Date",
  category: "UI Components",
  variants: ["day"],
  propSpecs: dateSpecs,
  defaults: () => ({ label: "The date", help: "" }),
  render: (p, v) => {
    if (v !== void 0 && v !== "day") throw new WebnetesError(`citizen "ui-date": unknown variant "${v}" (known: "day")`);
    const d = p;
    return uiSpine("date", css) + `
  <div class="nn-ui-date">
    <label class="ui-label">${esc2(d.label)}</label>
    <input class="ui-field" type="date">
    ${d.help ? `<div class="ui-help">${esc2(d.help)}</div>` : ""}
  </div>
${foot("ui-date")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-date");
    if (!block) throw new WebnetesError(`citizen "ui-date" extract: the class="nn-ui-date" anchor is missing \u2014 this markup is not this citizen's render`);
    if (!/type="date"/.test(block)) throw new WebnetesError(`citizen "ui-date" extract: the date field is missing from the anchor slice`);
    return { label: uiLabel(block), help: uiHelp(block) };
  }
};
var fileSpecs = [
  { name: "label", tier: "recommended", type: "text", label: "Label", description: "The upload's label, above the picker." },
  { name: "accept", tier: "advanced", type: "text", label: "Accept", description: "The file types the picker allows \u2014 e.g. .pdf,.jpg" },
  { name: "help", tier: "advanced", type: "text", label: "Help text", description: "The small line under the picker." }
];
var fileUpload = {
  kind: "ui-file",
  name: "File Upload",
  category: "UI Components",
  variants: ["pick"],
  propSpecs: fileSpecs,
  defaults: () => ({ label: "Send a reference", accept: "", help: "" }),
  render: (p, v) => {
    if (v !== void 0 && v !== "pick") throw new WebnetesError(`citizen "ui-file": unknown variant "${v}" (known: "pick")`);
    const d = p;
    const accept = (d.accept ?? "").trim();
    return uiSpine("file", css + `& .ui-filefield { padding: 8px 10px; }
`) + `
  <div class="nn-ui-file">
    <label class="ui-label">${esc2(d.label)}</label>
    <input class="ui-field ui-filefield" type="file"${accept ? ` accept="${esc2(accept)}"` : ""}>
    ${d.help ? `<div class="ui-help">${esc2(d.help)}</div>` : ""}
  </div>
${foot("ui-file")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-file");
    if (!block) throw new WebnetesError(`citizen "ui-file" extract: the class="nn-ui-file" anchor is missing \u2014 this markup is not this citizen's render`);
    return {
      label: uiLabel(block),
      accept: unesc2((block.match(/accept="([^"]*)"/) ?? ["", ""])[1] ?? ""),
      help: uiHelp(block)
    };
  }
};
var searchSpecs = [
  ...labelField("search field")
];
var searchInput = {
  kind: "ui-search",
  name: "Search",
  category: "UI Components",
  variants: ["field"],
  propSpecs: searchSpecs,
  defaults: () => ({ label: "Search the site", placeholder: "What are you looking for\u2026", help: "" }),
  render: (p, v) => {
    if (v !== void 0 && v !== "field") throw new WebnetesError(`citizen "ui-search": unknown variant "${v}" (known: "field")`);
    const d = p;
    return uiSpine("search", css) + `
  <div class="nn-ui-search">
    <label class="ui-label">${esc2(d.label)}</label>
    <input class="ui-field" type="search" placeholder="${esc2(d.placeholder)}">
    ${d.help ? `<div class="ui-help">${esc2(d.help)}</div>` : ""}
  </div>
${foot("ui-search")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-search");
    if (!block) throw new WebnetesError(`citizen "ui-search" extract: the class="nn-ui-search" anchor is missing \u2014 this markup is not this citizen's render`);
    if (!/type="search"/.test(block)) throw new WebnetesError(`citizen "ui-search" extract: the search field is missing from the anchor slice`);
    return {
      label: uiLabel(block),
      placeholder: unesc2((block.match(/placeholder="([^"]*)"/) ?? ["", ""])[1] ?? ""),
      help: uiHelp(block)
    };
  }
};
var checksSpecs = [
  ...labelField("checkbox group"),
  { name: "options", tier: "recommended", type: "list", label: "Choices", item: { name: "option", tier: "recommended", type: "text", label: "Choice", description: "One choice in the group." }, description: "The choices, in order \u2014 any number carry checks." },
  { name: "checked", tier: "advanced", type: "text", label: "Checked choices", description: 'Which choices start checked, comma-separated positions \u2014 e.g. "1,3" (1-based).' }
];
var checksGroup = {
  kind: "ui-checks",
  name: "Checkbox Group",
  category: "UI Components",
  variants: ["many"],
  propSpecs: checksSpecs,
  defaults: () => ({ label: "The services", placeholder: "", help: "", options: ["Bridal", "Party", "Everyday"], checked: "1" }),
  render: (p, v) => {
    if (v !== void 0 && v !== "many") throw new WebnetesError(`citizen "ui-checks": unknown variant "${v}" (known: "many")`);
    const d = p;
    const picked = new Set((d.checked ?? "").split(",").map((s) => parseInt(s.trim(), 10)).filter((n) => Number.isFinite(n) && n >= 1));
    const rows = (d.options ?? []).map((o, i) => `    <div class="ui-row">
      <input class="ui-field" type="checkbox"${picked.has(i + 1) ? " checked" : ""}>
      <label class="ui-label">${esc2(o)}</label>
    </div>`).join("\n");
    return uiSpine("checks", css) + `
  <div class="nn-ui-checks">
    <label class="ui-label">${esc2(d.label)}</label>
${rows}
    ${d.help ? `<div class="ui-help">${esc2(d.help)}</div>` : ""}
  </div>
${foot("ui-checks")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-checks");
    if (!block) throw new WebnetesError(`citizen "ui-checks" extract: the class="nn-ui-checks" anchor is missing \u2014 this markup is not this citizen's render`);
    const labels = [...block.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map((x) => unesc2(x[1] ?? ""));
    const picked = [...block.matchAll(/<input class="ui-field" type="checkbox"(\s+checked)?>/g)].map((m, i) => m[1] ? i + 1 : 0).filter(Boolean);
    return {
      label: labels[0] ?? "",
      options: labels.slice(1),
      checked: picked.join(","),
      help: uiHelp(block)
    };
  }
};
var timeSpecs = [
  { name: "label", tier: "recommended", type: "text", label: "Label", description: "The time's label, above the field." },
  { name: "help", tier: "advanced", type: "text", label: "Help text", description: "The small line under the field." }
];
var timeInput = {
  kind: "ui-time",
  name: "Time",
  category: "UI Components",
  variants: ["hour"],
  propSpecs: timeSpecs,
  defaults: () => ({ label: "The time", help: "" }),
  render: (p, v) => {
    if (v !== void 0 && v !== "hour") throw new WebnetesError(`citizen "ui-time": unknown variant "${v}" (known: "hour")`);
    const d = p;
    return uiSpine("time", css) + `
  <div class="nn-ui-time">
    <label class="ui-label">${esc2(d.label)}</label>
    <input class="ui-field" type="time">
    ${d.help ? `<div class="ui-help">${esc2(d.help)}</div>` : ""}
  </div>
${foot("ui-time")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-time");
    if (!block) throw new WebnetesError(`citizen "ui-time" extract: the class="nn-ui-time" anchor is missing \u2014 this markup is not this citizen's render`);
    if (!/type="time"/.test(block)) throw new WebnetesError(`citizen "ui-time" extract: the time field is missing from the anchor slice`);
    return { label: uiLabel(block), help: uiHelp(block) };
  }
};
var multiSpecs = [
  ...labelField("multi-select"),
  { name: "options", tier: "recommended", type: "list", label: "Choices", item: { name: "option", tier: "recommended", type: "text", label: "Choice", description: "One choice in the list." }, description: "The choices, in order \u2014 the visitor picks any number." },
  { name: "size", tier: "advanced", type: "number", label: "Rows shown", range: [2, 12], description: "How many choices the list shows at once." }
];
var multiSelect = {
  kind: "ui-multi",
  name: "Multi-Select",
  category: "UI Components",
  variants: ["list"],
  propSpecs: multiSpecs,
  defaults: () => ({ label: "The days", placeholder: "", help: "", options: ["Monday", "Wednesday", "Friday"], size: 3 }),
  render: (p, v) => {
    if (v !== void 0 && v !== "list") throw new WebnetesError(`citizen "ui-multi": unknown variant "${v}" (known: "list")`);
    const d = p;
    const size = Math.max(2, Math.min(12, d.size ?? 3));
    const opts = (d.options ?? []).map((o) => `      <option>${esc2(o)}</option>`).join("\n");
    return uiSpine("multi", css + `& select.ui-field[multiple] { padding: 6px; }
`) + `
  <div class="nn-ui-multi">
    <label class="ui-label">${esc2(d.label)}</label>
    <select class="ui-field" multiple size="${size}">
${opts}
    </select>
    ${d.help ? `<div class="ui-help">${esc2(d.help)}</div>` : ""}
  </div>
${foot("ui-multi")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-multi");
    if (!block) throw new WebnetesError(`citizen "ui-multi" extract: the class="nn-ui-multi" anchor is missing \u2014 this markup is not this citizen's render`);
    return {
      label: uiLabel(block),
      options: [...block.matchAll(/<option>([\s\S]*?)<\/option>/g)].map((x) => unesc2(x[1] ?? "")),
      size: Number((block.match(/size="(\d+)"/) ?? ["", "3"])[1] ?? 3),
      help: uiHelp(block)
    };
  }
};
var tagsSpecs = [
  ...labelField("tags field"),
  { name: "tags", tier: "recommended", type: "list", label: "Tags", item: { name: "tag", tier: "recommended", type: "text", label: "Tag", description: "One tag chip." }, description: "The chips, in order." }
];
var tagsInput = {
  kind: "ui-tags",
  name: "Tags",
  category: "UI Components",
  variants: ["chips"],
  propSpecs: tagsSpecs,
  defaults: () => ({ label: "The interests", placeholder: "", help: "", tags: ["Henna", "Bridal", "Minimal"] }),
  render: (p, v) => {
    if (v !== void 0 && v !== "chips") throw new WebnetesError(`citizen "ui-tags": unknown variant "${v}" (known: "chips")`);
    const d = p;
    const chips = (d.tags ?? []).map((t) => `<span class="ui-tag">${esc2(t)}</span>`).join("");
    return uiSpine("tags", css + `& .ui-tags { display: flex; flex-wrap: wrap; gap: 8px; }
  & .ui-tag { font-family: var(--label, system-ui, sans-serif); font-size: .8rem; padding: 4px 12px; border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 999px; background: color-mix(in srgb, var(--paper, #fff) 60%, transparent); }
`) + `
  <div class="nn-ui-tags">
    <label class="ui-label">${esc2(d.label)}</label>
    <div class="ui-tags">${chips}</div>
    ${d.help ? `<div class="ui-help">${esc2(d.help)}</div>` : ""}
  </div>
${foot("ui-tags")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-tags");
    if (!block) throw new WebnetesError(`citizen "ui-tags" extract: the class="nn-ui-tags" anchor is missing \u2014 this markup is not this citizen's render`);
    return {
      label: uiLabel(block),
      tags: [...block.matchAll(/<span class="ui-tag">([^<]*)<\/span>/g)].map((x) => unesc2(x[1] ?? "")),
      help: uiHelp(block)
    };
  }
};
var captchaSpecs = [
  { name: "label", tier: "recommended", type: "text", label: "Line", description: "The line beside the bot-check box." },
  { name: "help", tier: "advanced", type: "text", label: "Help text", description: "The small line under the box." }
];
var captcha = {
  kind: "ui-captcha",
  name: "Captcha",
  category: "UI Components",
  variants: ["bot"],
  propSpecs: captchaSpecs,
  defaults: () => ({ label: "I'm not a robot", help: "" }),
  render: (p, v) => {
    if (v !== void 0 && v !== "bot") throw new WebnetesError(`citizen "ui-captcha": unknown variant "${v}" (known: "bot")`);
    const d = p;
    return uiSpine("captcha", css + `& .ui-captcha { display: inline-flex; flex-direction: column; gap: 8px; border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 6px; background: color-mix(in srgb, var(--paper, #fff) 75%, transparent); padding: 14px 16px; max-width: 320px; }
`) + `
  <div class="nn-ui-captcha">
    <div class="ui-captcha">
      <div class="ui-row">
        <input class="ui-field" type="checkbox">
        <label class="ui-label">${esc2(d.label)}</label>
      </div>
    </div>
    ${d.help ? `<div class="ui-help">${esc2(d.help)}</div>` : ""}
  </div>
${foot("ui-captcha")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-captcha");
    if (!block) throw new WebnetesError(`citizen "ui-captcha" extract: the class="nn-ui-captcha" anchor is missing \u2014 this markup is not this citizen's render`);
    if (!/type="checkbox"/.test(block)) throw new WebnetesError(`citizen "ui-captcha" extract: the bot-check box is missing from the anchor slice`);
    const labels = [...block.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map((x) => unesc2(x[1] ?? ""));
    return { label: labels[0] ?? "", help: uiHelp(block) };
  }
};
var completeSpecs = [
  ...labelField("autocomplete"),
  { name: "suggestions", tier: "recommended", type: "list", label: "Suggestions", item: { name: "suggestion", tier: "recommended", type: "text", label: "Suggestion", description: "One suggestion as the visitor types." }, description: "The suggestions the field offers." }
];
var autoComplete = {
  kind: "ui-complete",
  name: "Autocomplete",
  category: "UI Components",
  variants: ["suggest"],
  propSpecs: completeSpecs,
  defaults: () => ({ label: "The city", placeholder: "Start typing\u2026", help: "", suggestions: ["Mumbai", "Delhi", "Bengaluru"] }),
  render: (p, v) => {
    if (v !== void 0 && v !== "suggest") throw new WebnetesError(`citizen "ui-complete": unknown variant "${v}" (known: "suggest")`);
    const d = p;
    const opts = (d.suggestions ?? []).map((s) => `      <option value="${esc2(s)}"></option>`).join("\n");
    return uiSpine("complete", css) + `
  <div class="nn-ui-complete">
    <label class="ui-label">${esc2(d.label)}</label>
    <input class="ui-field" type="text" list="nn-dl-ui-complete" placeholder="${esc2(d.placeholder)}">
    <datalist id="nn-dl-ui-complete">
${opts}
    </datalist>
    ${d.help ? `<div class="ui-help">${esc2(d.help)}</div>` : ""}
  </div>
${foot("ui-complete")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-complete");
    if (!block) throw new WebnetesError(`citizen "ui-complete" extract: the class="nn-ui-complete" anchor is missing \u2014 this markup is not this citizen's render`);
    return {
      label: uiLabel(block),
      placeholder: unesc2((block.match(/placeholder="([^"]*)"/) ?? ["", ""])[1] ?? ""),
      suggestions: [...block.matchAll(/<option value="([^"]*)"><\/option>/g)].map((x) => unesc2(x[1] ?? "")),
      help: uiHelp(block)
    };
  }
};
var SIGNATURE_VARIANTS = ["pad", "teal"];
var signatureSpecs = [
  { name: "label", tier: "recommended", type: "text", label: "Label", description: "The signature field's label above the signing box." },
  { name: "clearLabel", tier: "advanced", type: "text", label: "Clear text", description: "The Clear link text below the signature box." },
  { name: "help", tier: "advanced", type: "text", label: "Help text", description: "Optional helper note below the signature pad." }
];
var signatureInput = {
  kind: "ui-signature",
  name: "Signature Input",
  category: "UI Components",
  variants: [...SIGNATURE_VARIANTS],
  propSpecs: signatureSpecs,
  defaults: () => ({ label: "Your Signature", clearLabel: "Clear", help: "" }),
  render: (p, v) => {
    const variant = v ?? "pad";
    if (!SIGNATURE_VARIANTS.includes(variant)) {
      throw new WebnetesError(`citizen "ui-signature": unknown variant "${v}" (known: ${SIGNATURE_VARIANTS.join(", ")})`);
    }
    const d = p;
    const tealCss = variant === "teal" ? `& .ui-label { font-family: Georgia, serif; font-style: italic; font-weight: 700; color: #38ada9; text-transform: none; letter-spacing: 0; font-size: .92rem; } & .ui-sig-box { border-color: #38ada9; } & .ui-sig-line { background: rgba(56,173,169,.45); }` : "";
    return uiSpine("signature", css + `& .ui-sig-box { position: relative; border: 1.5px solid var(--line, rgba(0,0,0,.38)); border-radius: 4px; background: color-mix(in srgb, var(--paper, #fff) 85%, transparent); height: 96px; display: flex; align-items: flex-end; padding: 18px 24px; box-sizing: border-box; }
  & .ui-sig-canvas { position: absolute; inset: 0; width: 100%; height: 100%; cursor: crosshair; touch-action: none; }
  & .ui-sig-line { width: 100%; height: 1px; background: var(--ink, rgba(0,0,0,.55)); pointer-events: none; }
  & .ui-sig-foot { display: flex; justify-content: flex-end; margin-top: 4px; }
  & .ui-sig-clear { border: 0; background: none; color: var(--soft, rgba(0,0,0,.5)); font-family: var(--label, system-ui, sans-serif); font-size: .76rem; cursor: pointer; padding: 2px 0; }
  ${tealCss}
`) + `
  <div class="nn-ui-signature">
    <label class="ui-label">${esc2(d.label ?? "Your Signature")}</label>
    <div class="ui-sig-box"><canvas class="ui-sig-canvas" width="400" height="96"></canvas><div class="ui-sig-line"></div></div>
    <div class="ui-sig-foot"><button type="button" class="ui-sig-clear">${esc2(d.clearLabel ?? "Clear")}</button></div>
    ${d.help ? `<div class="ui-help">${esc2(d.help)}</div>` : ""}
  </div>
${foot("ui-signature")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-signature");
    if (!block) throw new WebnetesError(`citizen "ui-signature" extract: the class="nn-ui-signature" anchor is missing \u2014 this markup is not this citizen's render`);
    return {
      label: uiLabel(block),
      clearLabel: unesc2((block.match(/<button type="button" class="ui-sig-clear">([^<]*)<\/button>/) ?? ["", "Clear"])[1] ?? "Clear"),
      help: uiHelp(block)
    };
  }
};
var addressSpecs = [
  ...labelField("address input")
];
var addressInput = {
  kind: "ui-address",
  name: "Address Input",
  category: "UI Components",
  variants: ["address"],
  propSpecs: addressSpecs,
  defaults: () => ({ label: "Street address", placeholder: "Enter a location or street address\u2026", help: "" }),
  render: (p, v) => {
    if (v !== void 0 && v !== "address") throw new WebnetesError(`citizen "ui-address": unknown variant "${v}" (known: "address")`);
    const d = p;
    return uiSpine("address", css + `& .ui-addr-wrap { position: relative; } & .ui-addr-pin { position: absolute; left: 11px; top: 50%; transform: translateY(-50%); opacity: .5; pointer-events: none; font-style: normal; } & .ui-addr-wrap .ui-field { padding-left: 32px; }
`) + `
  <div class="nn-ui-address">
    <label class="ui-label">${esc2(d.label)}</label>
    <div class="ui-addr-wrap"><i class="ui-addr-pin" aria-hidden="true">\u2316</i><input class="ui-field" type="text" autocomplete="street-address" placeholder="${esc2(d.placeholder)}"></div>
    ${d.help ? `<div class="ui-help">${esc2(d.help)}</div>` : ""}
  </div>
${foot("ui-address")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-address");
    if (!block) throw new WebnetesError(`citizen "ui-address" extract: the class="nn-ui-address" anchor is missing \u2014 this markup is not this citizen's render`);
    return {
      label: uiLabel(block),
      placeholder: unesc2((block.match(/placeholder="([^"]*)"/) ?? ["", ""])[1] ?? ""),
      help: uiHelp(block)
    };
  }
};
var richTextSpecs = [
  ...labelField("rich text input")
];
var richTextInput = {
  kind: "ui-richtext",
  name: "Rich Text",
  category: "UI Components",
  variants: ["editor"],
  propSpecs: richTextSpecs,
  defaults: () => ({ label: "Your story", placeholder: "Write formatted text\u2026", help: "" }),
  render: (p, v) => {
    if (v !== void 0 && v !== "editor") throw new WebnetesError(`citizen "ui-richtext": unknown variant "${v}" (known: "editor")`);
    const d = p;
    return uiSpine("richtext", css + `& .ui-rt-box { border: 1px solid var(--line, rgba(0,0,0,.22)); border-radius: 6px; overflow: hidden; background: color-mix(in srgb, var(--paper, #fff) 65%, transparent); }
  & .ui-rt-bar { display: flex; gap: 6px; padding: 6px 10px; border-bottom: 1px solid var(--line, rgba(0,0,0,.14)); font-family: var(--label, system-ui, sans-serif); font-size: .76rem; color: var(--soft, rgba(0,0,0,.65)); }
  & .ui-rt-bar span { padding: 2px 6px; border-radius: 4px; background: rgba(0,0,0,.04); }
  & .ui-rt-area { border: 0; border-radius: 0; background: transparent; min-height: 92px; }
`) + `
  <div class="nn-ui-richtext">
    <label class="ui-label">${esc2(d.label)}</label>
    <div class="ui-rt-box"><div class="ui-rt-bar" aria-hidden="true"><span><b>B</b></span><span><i>I</i></span><span><u>U</u></span><span>\u2261</span><span>\u{1F517}</span></div><textarea class="ui-field ui-rt-area" rows="4" placeholder="${esc2(d.placeholder)}"></textarea></div>
    ${d.help ? `<div class="ui-help">${esc2(d.help)}</div>` : ""}
  </div>
${foot("ui-richtext")}`;
  },
  extract: (html) => {
    const block = uiSlice(html, "ui-richtext");
    if (!block) throw new WebnetesError(`citizen "ui-richtext" extract: the class="nn-ui-richtext" anchor is missing \u2014 this markup is not this citizen's render`);
    return {
      label: uiLabel(block),
      placeholder: unesc2((block.match(/placeholder="([^"]*)"/) ?? ["", ""])[1] ?? ""),
      help: uiHelp(block)
    };
  }
};

// shared/webnetes/catalog/citizens/repeater.ts
var repeaterSpecs = [
  { name: "stats", tier: "recommended", type: "list", label: "Cards (unbound)", item: { name: "item", tier: "recommended", type: "text", label: "Card", description: "One card's raw data \u2014 the keys the card renders." }, description: "The cards when the repeater is NOT bound to a collection." },
  { name: "heading", tier: "recommended", type: "text", label: "Band title", description: "The band's title above the cards." },
  { name: "titleField", tier: "recommended", type: "text", label: "Title field", description: "The collection's field the card titles come from." },
  { name: "textField", tier: "recommended", type: "text", label: "Text field", description: "The collection's field the card texts come from." },
  { name: "columns", tier: "advanced", type: "enum", label: "Columns", options: ["two", "three", "four"], description: "How many cards a row carries." }
];
var repeater = {
  kind: "repeater",
  name: "Repeater",
  category: "CMS",
  variants: ["cards"],
  propSpecs: repeaterSpecs,
  defaults: () => ({ heading: "What we offer", titleField: "title", textField: "text", columns: "three" }),
  render: (p, v) => {
    if (v !== void 0 && v !== "cards") throw new WebnetesError(`citizen "repeater": unknown variant "${v}" (known: "cards")`);
    const d = p;
    const cols = d.columns === "two" ? 2 : d.columns === "four" ? 4 : 3;
    const items = d.stats ?? [];
    const cards2 = items.map((it) => {
      const title = it[d.titleField ?? "title"] ?? "";
      const text2 = it[d.textField ?? "text"] ?? "";
      return `      <div class="rp-card">
        <div class="rp-title">${esc2(title)}</div>
        <div class="rp-text">${mdLinks(esc2(text2))}</div>
      </div>`;
    }).join("\n");
    return spine("repeater", `& .rp-grid { display: grid; grid-template-columns: repeat(${cols}, 1fr); gap: 20px; max-width: 960px; margin-top: 24px; }
  & .rp-card { background: color-mix(in srgb, var(--paper, #fff) 55%, transparent); border: 1px solid var(--line, rgba(0,0,0,.15)); border-radius: 10px; padding: 18px 20px; }
  & .rp-title { font-family: var(--display, Georgia, serif); font-size: 1.05rem; margin-bottom: 8px; }
  & .rp-text { font-size: .95rem; color: var(--soft, rgba(0,0,0,.6)); line-height: 1.6; }
  @media (max-width: 768px) { & .rp-grid { grid-template-columns: 1fr; } }
`) + `
  <h2 class="band-title">${esc2(d.heading)}</h2>
    <div class="rp-grid">
${cards2}
    </div>
${foot("repeater")}`;
  },
  extract: (html) => {
    if (!html.includes('class="nn-repeater"') && !html.includes("rp-grid")) throw new WebnetesError(`citizen "repeater" extract: the class="nn-repeater" anchor is missing \u2014 this markup is not this citizen's render`);
    const heading = unesc2((html.match(/<h2 class="band-title">([^<]*)<\/h2>/) ?? ["", ""])[1] ?? "");
    const cols = (html.match(/repeat\((\d)/) ?? [])[1];
    const cards2 = [...html.matchAll(/<div class="rp-card">\s*<div class="rp-title">([^<]*)<\/div>\s*<div class="rp-text">([\s\S]*?)<\/div>\s*<\/div>/g)].map((m) => ({ title: unesc2(m[1] ?? ""), text: unmdLinks(unesc2((m[2] ?? "").trim())) }));
    return {
      heading,
      columns: cols === "2" ? "two" : cols === "4" ? "four" : "three",
      ...cards2.length ? { stats: cards2, titleField: "title", textField: "text" } : {}
    };
  }
};

// shared/webnetes/catalog/citizens/grid.ts
var TRACK = /^(auto|\d+(\.\d+)?fr|\d+px|minmax\(\d+px,\s*auto\))$/i;
var splitTracks = (raw) => {
  const out = [];
  let depth = 0, cur = "";
  for (const ch of raw) {
    if (ch === "(") depth++;
    else if (ch === ")") depth--;
    if (ch === "," && depth === 0) {
      out.push(cur);
      cur = "";
    } else cur += ch;
  }
  out.push(cur);
  return out.map((s) => s.trim()).filter(Boolean);
};
var tracks = (raw, fallback) => {
  const list = splitTracks(raw ?? "");
  const src = list.length ? list : splitTracks(fallback);
  return src.map((t) => TRACK.test(t) ? t.toLowerCase().replace(/\s*,\s*/g, ",") : "1fr");
};
var gridSpecs = [
  { name: "heading", tier: "recommended", type: "text", label: "Band title", description: "The band's title above the grid." },
  { name: "cols", tier: "recommended", type: "text", label: "Column tracks", description: "The fr template, comma-separated \u2014 e.g. 1fr,9fr. The canvas ruler reads these off the selected section." },
  { name: "rows", tier: "recommended", type: "text", label: "Row tracks", description: "The row template, comma-separated \u2014 e.g. minmax(240px,Auto),minmax(180px,Auto). The left ladder reads these." },
  { name: "cells", tier: "recommended", type: "list", label: "Cells", item: { name: "cell", tier: "recommended", type: "text", label: "Cell", description: "One cell \u2014 Title | The cell's text." }, description: "The cells flow into the tracks in order." },
  { name: "gap", tier: "advanced", type: "text", label: "Gap", description: "The gutter between tracks, px \u2014 e.g. 24px." }
];
var grid = {
  kind: "grid",
  name: "Grid",
  category: "Sections",
  variants: ["tracks"],
  propSpecs: gridSpecs,
  defaults: () => ({
    heading: "Built on the grid",
    cols: "1fr,1fr",
    rows: "minmax(220px,Auto)",
    gap: "24px",
    cells: [
      { cell: "Measured first | Every track is named before a single pixel is placed." },
      { cell: "Honest reflow | The same tracks collapse to one column on a phone." }
    ]
  }),
  render: (p, v) => {
    if (v !== void 0 && v !== "tracks") throw new WebnetesError(`citizen "grid": unknown variant "${v}" (known: "tracks")`);
    const d = p;
    const colsT = tracks(d.cols, "1fr,1fr");
    const rowsT = tracks(d.rows, "minmax(220px,auto)");
    const gap = /^\d+px$/.test((d.gap ?? "").trim()) ? (d.gap ?? "").trim() : "24px";
    const cells = (d.cells ?? []).map((it) => {
      const raw = it?.cell ?? "";
      const i = raw.indexOf("|");
      const title = (i >= 0 ? raw.slice(0, i) : raw).trim();
      const text2 = i >= 0 ? raw.slice(i + 1).trim() : "";
      return `      <div class="nn-cell">
        <div class="nn-cell-title">${esc2(title)}</div>
        <div class="nn-cell-text">${mdLinks(esc2(text2))}</div>
      </div>`;
    }).join("\n");
    return spine("grid", `& .nn-grid-canvas { display: grid; grid-template-columns: ${colsT.join(" ")}; grid-template-rows: ${rowsT.join(" ")}; gap: ${gap}; max-width: 1080px; margin-top: 24px; }
  & .nn-cell { background: color-mix(in srgb, var(--paper, #fff) 55%, transparent); border: 1px solid var(--line, rgba(0,0,0,.15)); border-radius: 10px; padding: 18px 20px; }
  & .nn-cell-title { font-family: var(--display, Georgia, serif); font-size: 1.05rem; margin-bottom: 8px; }
  & .nn-cell-text { font-size: .95rem; color: var(--soft, rgba(0,0,0,.6)); line-height: 1.6; }
  @media (max-width: 768px) { & .nn-grid-canvas { grid-template-columns: 1fr; grid-template-rows: auto; } }
`) + `
  <h2 class="band-title">${esc2(d.heading ?? "")}</h2>
    <div class="nn-grid-canvas">
${cells}
    </div>
${foot("grid")}`;
  },
  extract: (html) => {
    if (!html.includes("nn-grid-canvas")) throw new WebnetesError(`citizen "grid" extract: the class="nn-grid-canvas" anchor is missing \u2014 this markup is not this citizen's render`);
    const heading = unesc2((html.match(/<h2 class="band-title">([^<]*)<\/h2>/) ?? ["", ""])[1] ?? "");
    const depthSplit = (s) => {
      const out = [];
      let depth = 0, cur = "";
      for (const ch of s) {
        if (ch === "(") depth++;
        else if (ch === ")") depth--;
        if (ch === " " && depth === 0) {
          out.push(cur);
          cur = "";
        } else cur += ch;
      }
      out.push(cur);
      return out.map((x) => x.trim()).filter(Boolean);
    };
    const cols = depthSplit((html.match(/grid-template-columns:\s*([^;]+);/) ?? ["", ""])[1]?.trim() ?? "");
    const rows = depthSplit((html.match(/grid-template-rows:\s*([^;]+);/) ?? ["", ""])[1]?.trim() ?? "");
    const gap = (html.match(/\.nn-grid-canvas \{[^}]*?gap:\s*(\d+px)/) ?? [])[1] ?? "24px";
    const cells = [...html.matchAll(/<div class="nn-cell">\s*<div class="nn-cell-title">([^<]*)<\/div>\s*<div class="nn-cell-text">([\s\S]*?)<\/div>\s*<\/div>/g)].map((m) => ({ cell: [unesc2(m[1] ?? ""), unmdLinks(unesc2((m[2] ?? "").trim()))].filter(Boolean).join(" | ") }));
    return {
      heading,
      cols: cols.join(","),
      rows: rows.join(","),
      gap,
      cells
    };
  }
};

// shared/webnetes/video-embed.ts
var VIDEO_EMBED_HOSTS = [
  "www.youtube.com",
  "youtube.com",
  "www.youtube-nocookie.com",
  "player.vimeo.com",
  "www.facebook.com",
  "www.dailymotion.com"
];
var YT_ID = /^[A-Za-z0-9_-]{11}$/;
var VIMEO_ID = /^\d{5,}$/;
var FB_ID = /^[A-Za-z0-9._-]{3,}$/;
var DM_ID = /^[A-Za-z0-9]{6,}$/;
var segments = (pathname) => pathname.split("/").filter((s) => s.length > 0);
function youtube(host, u) {
  if (host !== "youtu.be" && host !== "youtube.com" && host !== "youtube-nocookie.com") return null;
  const parts = segments(u.pathname);
  let id = "";
  if (host === "youtu.be") {
    id = parts[0] ?? "";
  } else {
    const v = u.searchParams.get("v");
    if (v) id = v;
    else if (["embed", "shorts", "live", "v"].includes(parts[0] ?? "")) id = parts[1] ?? "";
  }
  if (!YT_ID.test(id)) return null;
  return { provider: "youtube", id, page: `https://www.youtube.com/watch?v=${id}` };
}
function vimeo(host, u) {
  if (host !== "vimeo.com" && host !== "player.vimeo.com") return null;
  const id = segments(u.pathname).find((s) => VIMEO_ID.test(s)) ?? "";
  if (!id) return null;
  return { provider: "vimeo", id, page: `https://vimeo.com/${id}` };
}
function facebook(host, u) {
  const parts = segments(u.pathname);
  if (host === "fb.watch" || host === "fb.com") {
    const id2 = parts[0] ?? "";
    if (!FB_ID.test(id2)) return null;
    return { provider: "facebook", id: id2, page: `https://fb.watch/${parts.join("/")}/` };
  }
  if (host !== "facebook.com") return null;
  let id = u.searchParams.get("v") ?? "";
  if (!id && parts[0] === "watch") id = parts.find((s, i) => i > 0 && FB_ID.test(s)) ?? "";
  if (!id && parts[0] === "reel") id = parts[1] ?? "";
  if (!id && parts[1] === "videos") id = parts[2] ?? "";
  if (!FB_ID.test(id)) return null;
  const path = u.pathname.endsWith("/") ? u.pathname : `${u.pathname}/`;
  return { provider: "facebook", id, page: `https://www.facebook.com${path}` };
}
function dailymotion(host, u) {
  const parts = segments(u.pathname);
  if (host === "dai.ly") {
    const id2 = parts[0] ?? "";
    return DM_ID.test(id2) ? { provider: "dailymotion", id: id2, page: `https://www.dailymotion.com/video/${id2}` } : null;
  }
  if (host !== "dailymotion.com") return null;
  const id = parts[0] === "video" ? parts[1] ?? "" : parts.find((s) => DM_ID.test(s)) ?? "";
  if (!DM_ID.test(id)) return null;
  return { provider: "dailymotion", id, page: `https://www.dailymotion.com/video/${id}` };
}
function parseVideoAddress(raw) {
  const s = raw.trim();
  if (!s || s.length > 2e3) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(s) ? s : `https://${s.replace(/^\/+/, "")}`;
  let u;
  try {
    u = new URL(withScheme);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  if (u.username || u.password) return null;
  const host = u.hostname.toLowerCase().replace(/^www\./, "").replace(/^m\./, "");
  return youtube(host, u) ?? vimeo(host, u) ?? facebook(host, u) ?? dailymotion(host, u);
}
function videoEmbedUrl(ref, opts = {}) {
  const p = new URLSearchParams();
  if (ref.provider === "youtube") {
    if (opts.autoplay) {
      p.set("autoplay", "1");
      if (opts.muted) p.set("mute", "1");
    }
    if (opts.loop) {
      p.set("loop", "1");
      p.set("playlist", ref.id);
    }
    if (opts.controls === false) p.set("controls", "0");
    const q2 = p.toString();
    return `https://www.youtube.com/embed/${ref.id}${q2 ? `?${q2}` : ""}`;
  }
  if (ref.provider === "vimeo") {
    if (opts.autoplay) {
      p.set("autoplay", "1");
      if (opts.muted) p.set("muted", "1");
    }
    if (opts.loop) p.set("loop", "1");
    if (opts.controls === false) p.set("controls", "0");
    const q2 = p.toString();
    return `https://player.vimeo.com/video/${ref.id}${q2 ? `?${q2}` : ""}`;
  }
  if (ref.provider === "facebook") {
    p.set("href", ref.page);
    p.set("show_text", "false");
    if (opts.autoplay) p.set("autoplay", "1");
    return `https://www.facebook.com/plugins/video.php?${p.toString()}`;
  }
  if (opts.autoplay) {
    p.set("autoplay", "1");
    if (opts.muted) p.set("mute", "1");
  }
  const q = p.toString();
  return `https://www.dailymotion.com/embed/video/${ref.id}${q ? `?${q}` : ""}`;
}
function isVideoEmbedHost(host) {
  const h = host.toLowerCase();
  return VIDEO_EMBED_HOSTS.includes(h);
}

// shared/webnetes/catalog/citizens/video.ts
var VARIANTS = ["single", "videobox", "transparent"];
var SINGLE = /* @__PURE__ */ new Set([
  "src",
  "url",
  "title",
  "poster",
  "autoplay",
  "loop",
  "showTitle",
  "playButtonSize",
  "controlsShow",
  "fillColor",
  "fillOpacity",
  "borderWidth",
  "shadow",
  "textColor"
]);
var VIDEOBOX = /* @__PURE__ */ new Set([
  "src",
  "title",
  "poster",
  "start",
  "loopBehavior",
  "playback",
  "focal",
  "patternOverlay",
  "mask",
  "borderWidth",
  "contour",
  "shadow",
  "textColor"
]);
var TRANSPARENT = /* @__PURE__ */ new Set([
  "src",
  "title",
  "autoplay",
  "loop",
  "showTitle",
  "playButtonSize",
  "controlsShow",
  "shadow",
  "textColor"
]);
var videoSpecs = [
  { name: "src", tier: "recommended", type: "media", label: "Change video", accept: ["video/*"], description: "The video file \u2014 upload it through the Kiln (a site path) or let it embed as a data URL; the offline law keeps the page alive on a plane." },
  { name: "url", tier: "recommended", type: "text", label: "What's the video's web address?", whenVariant: "single", description: "Paste a YouTube, Vimeo, Facebook or Dailymotion address to embed the player \u2014 Wix's other door beside Change Video. An address takes precedence over an uploaded file." },
  { name: "title", tier: "recommended", type: "text", label: "Video title", description: "The title the player can show above the frame; leave it empty for a silent player." },
  { name: "poster", tier: "advanced", type: "media", label: "Cover image", accept: ["image/*"], description: "The still shown before playback starts \u2014 the VideoBox cover image; a site path or data URL." },
  { name: "autoplay", tier: "recommended", type: "enum", label: "Autoplay", options: ["off", "on"], whenVariant: "single", description: "Single player only \u2014 starts with the page. Browsers block autoplay with sound, so the player starts muted." },
  { name: "loop", tier: "recommended", type: "enum", label: "Plays in a loop", options: ["off", "on"], whenVariant: "single", description: "Single player only \u2014 restarts when it ends; Wix notes not every external source allows it." },
  { name: "showTitle", tier: "advanced", type: "enum", label: "Show video title", options: ["off", "on"], whenVariant: "single", description: "Single player only \u2014 the title line sits above the frame while the video plays." },
  { name: "playButtonSize", tier: "advanced", type: "range", label: "Play-button size", range: [32, 96], step: 4, unit: "px", whenVariant: "single", description: "Single player only \u2014 the round play button's diameter in pixels." },
  { name: "controlsShow", tier: "advanced", type: "enum", label: "When playing, controls show", options: ["hover", "never"], whenVariant: "single", description: "Single player only \u2014 controls appear while the pointer is over the frame, or never." },
  { name: "fillColor", tier: "advanced", type: "color", label: "Fill color", whenVariant: "single", description: "The player's backdrop color behind the picture." },
  { name: "fillOpacity", tier: "advanced", type: "range", label: "Fill opacity", range: [0, 100], step: 5, unit: "%", whenVariant: "single", description: "How solid the fill color sits \u2014 0 lets the page's paper show through." },
  { name: "borderWidth", tier: "advanced", type: "number", label: "Border width", range: [0, 12], step: 1, unit: "px", description: "The frame's border weight in pixels; 0 removes the border." },
  { name: "contour", tier: "advanced", type: "enum", label: "Contour", options: ["off", "on"], whenVariant: "videobox", description: "VideoBox only \u2014 a fine outline inside the frame; unavailable while a video mask is on." },
  { name: "shadow", tier: "advanced", type: "enum", label: "Enable shadow", options: ["off", "on"], description: "A soft drop shadow under the player, for lift off the page." },
  { name: "textColor", tier: "advanced", type: "color", label: "Text color", description: "The title and control text color over the video." },
  { name: "start", tier: "recommended", type: "enum", label: "Behavior", options: ["click", "hover", "automatic"], whenVariant: "videobox", description: "VideoBox only \u2014 whether playback starts on click, on hover, or automatically." },
  { name: "loopBehavior", tier: "recommended", type: "enum", label: "At the end", options: ["loop", "replay", "stop"], whenVariant: "videobox", description: "VideoBox only \u2014 loop continuously, replay on click, or stop once it ends." },
  { name: "playback", tier: "advanced", type: "enum", label: "Slow motion or sound", options: ["normal", "slow-motion", "sound"], whenVariant: "videobox", description: "VideoBox only \u2014 slow motion or sound, offered only when the recording supports it." },
  { name: "focal", tier: "advanced", type: "text", label: "Focal point", whenVariant: "videobox", description: "VideoBox only \u2014 the crop centre, 'X% Y%'; set it per breakpoint to keep a face in frame." },
  { name: "patternOverlay", tier: "advanced", type: "enum", label: "Apply pattern overlay", options: ["off", "on"], whenVariant: "videobox", description: "VideoBox only \u2014 a fine pattern sits over the cover image for texture." },
  { name: "mask", tier: "advanced", type: "enum", label: "Video mask", options: ["none", "shape", "svg"], whenVariant: "videobox", description: "VideoBox only \u2014 no mask, the house shape, or the silhouette of the SVG you uploaded." }
];
var read = (p) => ({
  src: str(p["src"]),
  url: str(p["url"]),
  title: str(p["title"], "Untitled video"),
  poster: str(p["poster"]),
  autoplay: onOff(p["autoplay"]),
  loop: onOff(p["loop"]),
  showTitle: onOff(p["showTitle"]),
  playButtonSize: int(p["playButtonSize"], 56, 32, 96),
  controlsShow: oneOf(p["controlsShow"], ["hover", "never"], "hover"),
  fillColor: color(p["fillColor"], "#111111"),
  fillOpacity: int(p["fillOpacity"], 60, 0, 100),
  borderWidth: int(p["borderWidth"], 1, 0, 12),
  contour: onOff(p["contour"]),
  shadow: onOff(p["shadow"]),
  textColor: color(p["textColor"], "#f7f4ef"),
  start: oneOf(p["start"], ["click", "hover", "automatic"], "click"),
  loopBehavior: oneOf(p["loopBehavior"], ["loop", "replay", "stop"], "loop"),
  playback: oneOf(p["playback"], ["normal", "slow-motion", "sound"], "normal"),
  focal: str(p["focal"]),
  patternOverlay: onOff(p["patternOverlay"]),
  mask: oneOf(p["mask"], ["none", "shape", "svg"], "none")
});
var applicable = (variant) => variant === "single" ? SINGLE : variant === "videobox" ? VIDEOBOX : TRANSPARENT;
var typeOf = (src) => /\.webm$/i.test(src) ? "video/webm" : /\.og[gv]$/i.test(src) ? "video/ogg" : "video/mp4";
var focalOf = (focal) => {
  const s = focal.trim();
  return /^-?\d+(\.\d+)?%\s+-?\d+(\.\d+)?%$/.test(s) ? `;object-position:${s}` : "";
};
var video = {
  kind: "video",
  name: "Video",
  category: "Media",
  variants: [...VARIANTS],
  propSpecs: videoSpecs,
  defaults: () => ({
    src: "",
    url: "",
    title: "A film from the house",
    poster: "",
    autoplay: "off",
    loop: "off",
    showTitle: "on",
    playButtonSize: 56,
    controlsShow: "hover",
    fillColor: "#111111",
    fillOpacity: 60,
    borderWidth: 1,
    contour: "off",
    shadow: "off",
    textColor: "#f7f4ef",
    start: "click",
    loopBehavior: "loop",
    playback: "normal",
    focal: "",
    patternOverlay: "off",
    mask: "none"
  }),
  render: (p, v) => {
    const variant = v ?? "single";
    if (!VARIANTS.includes(variant)) {
      throw new WebnetesError(`citizen "video": unknown variant "${v}" (known: ${VARIANTS.join(", ")})`);
    }
    const all = read(p);
    const keep = applicable(variant);
    const isBox = variant === "videobox";
    const scoped = Object.entries(all).filter(([k]) => keep.has(k));
    const masked = isBox && all.mask !== "none";
    const s = Object.fromEntries(scoped.filter(([k]) => !(masked && (k === "borderWidth" || k === "contour"))));
    const settings = encodeSettings(s);
    const src = s.src ?? "";
    const title = s.title ?? "";
    const autoplayOn = !isBox && s.autoplay === "on";
    const webAddress = variant === "single" ? (s.url ?? "").trim() : "";
    const ref = webAddress ? parseVideoAddress(webAddress) : null;
    const embed2 = ref ? videoEmbedUrl(ref, {
      autoplay: autoplayOn,
      muted: autoplayOn,
      loop: s.loop === "on",
      controls: s.controlsShow !== "never"
    }) : "";
    const loopAttr = !isBox && s.loop === "on" ? " loop" : isBox && s.loopBehavior === "loop" ? " loop" : "";
    const autoAttr = autoplayOn || isBox && s.start === "automatic" ? " autoplay muted" : "";
    const poster = s.poster ? ` poster="${esc2(s.poster)}"` : "";
    const showTitle = isBox ? title.length > 0 : s.showTitle === "on" && title.length > 0;
    const titleLine = showTitle ? `
  <p class="vd-title">${esc2(title)}</p>` : "";
    const focal = isBox ? focalOf(s.focal ?? "") : "";
    const maskClass = isBox && s.mask !== "none" ? ` vd-masked vd-mask-${s.mask}` : "";
    const pattern = isBox && s.patternOverlay === "on" ? `
    <span class="vd-pattern" aria-hidden="true"></span>` : "";
    const controls = !isBox && s.controlsShow === "hover";
    const playBtn = !embed2 && (controls || isBox && s.start !== "automatic") && src ? `
    <button class="vd-play" type="button" aria-label="Play video">Play</button>` : "";
    const media = embed2 ? `<iframe class="vd-el vd-embed" src="${esc2(embed2)}" title="${esc2(title || "Video")}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>` : src ? `<video class="vd-el"${poster}${autoAttr}${loopAttr} playsinline preload="metadata" style="width:100%;display:block;${isBox && s.poster ? "object-fit:cover;" : ""}${focal}">
      <source src="${esc2(src)}" type="${typeOf(src)}">
    </video>` : `<div class="vd-empty" role="img" aria-label="${esc2(title || "A video, not yet added")}"><span class="vd-empty-mark" aria-hidden="true">&#9654;</span></div>`;
    const frameClass = `vd-frame vd-frame-${variant}${maskClass}${s.contour === "on" && !masked ? " vd-contour" : ""}${s.shadow === "on" ? " vd-shadow" : ""}`;
    const frameStyle = variant === "transparent" ? "" : isBox ? ` style="border-width:${s.borderWidth ?? 0}px;color:${s.textColor}"` : ` style="background:color-mix(in srgb, ${s.fillColor} ${s.fillOpacity}%, transparent);border-width:${s.borderWidth}px;color:${s.textColor}"`;
    const wrapStyle = isBox ? `color:${s.textColor}` : `--vd-play:${s.playButtonSize}px;color:${s.textColor}`;
    let script = "";
    if (src && !embed2) {
      const parts = [];
      if (controls || isBox && s.start !== "automatic") {
        parts.push(`if(b)b.addEventListener("click",function(){if(v.paused){v.play().catch(function(){})}else{v.pause()}});function set(){if(b)b.textContent=v.paused?"Play":"Pause"}v.addEventListener("play",set);v.addEventListener("pause",set);`);
      }
      if (isBox && s.start === "hover") {
        parts.push(`r.addEventListener("mouseenter",function(){if(v.paused)v.play().catch(function(){})});r.addEventListener("mouseleave",function(){v.pause()});`);
      }
      if (isBox && s.start === "automatic") parts.push(`v.play().catch(function(){});`);
      if (isBox && s.loopBehavior === "replay") parts.push(`v.addEventListener("ended",function(){v.currentTime=0;v.play().catch(function(){})});`);
      if (isBox && s.playback === "slow-motion") parts.push(`v.playbackRate=0.5;`);
      if (isBox && s.playback === "sound") parts.push(`r.addEventListener("click",function(){v.muted=false});`);
      if (parts.length) {
        script = `
  <script>(function(){var r=document.currentScript.closest(".nn-video");if(!r)return;var v=r.querySelector("video");if(!v)return;var b=r.querySelector(".vd-play");${parts.join("")}})();<\/script>`;
      }
    }
    return spine("video", `.nn-video {
  & .vd { margin: 0; }
  & .vd-title { margin: 0 0 10px; font-family: var(--display, Georgia, serif); font-size: 1.05rem; color: var(--vd-text, inherit); }
  & .vd-frame { position: relative; border-style: solid; border-color: var(--line, rgba(0,0,0,.14)); border-radius: 6px; overflow: hidden; }
  & .vd-frame-transparent { background: transparent; border: 0; }
  & .vd-el { aspect-ratio: 16 / 9; background: transparent; }
  & .vd-embed { display: block; width: 100%; border: 0; }
  & .vd-empty { aspect-ratio: 16 / 9; display: flex; align-items: center; justify-content: center; background: repeating-linear-gradient(45deg, transparent 0 10px, var(--accent-soft, rgba(0,0,0,.05)) 10px 20px); }
  & .vd-empty-mark { font-size: 1.4rem; opacity: .55; }
  & .vd-shadow { box-shadow: 0 14px 34px -18px rgba(0,0,0,.5); }
  & .vd-contour::after { content: ""; position: absolute; inset: 5px; border: 1px solid currentColor; border-radius: inherit; pointer-events: none; opacity: .55; }
  & .vd-masked.vd-mask-shape { border-radius: 999px; }
  & .vd-masked.vd-mask-svg { border-radius: 0; clip-path: polygon(50% 0, 100% 38%, 82% 100%, 18% 100%, 0 38%); }
  & .vd-pattern { position: absolute; inset: 0; pointer-events: none; background-image: repeating-linear-gradient(45deg, rgba(255,255,255,.08) 0 2px, transparent 2px 9px); }
  & .vd-play { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: var(--vd-play, 56px); height: var(--vd-play, 56px); border-radius: 50%; border: 1px solid currentColor; background: rgba(0,0,0,.45); color: inherit; font: .72rem/1 var(--label, system-ui, sans-serif); letter-spacing: .08em; cursor: pointer; opacity: 0; transition: opacity .2s; }
  & .vd-frame:hover .vd-play, & .vd-play:focus-visible { opacity: 1; }
  & .vd-frame-transparent .vd-play { position: static; transform: none; margin-top: 12px; opacity: 1; width: auto; height: auto; padding: 8px 16px; border-radius: 999px; }
}`) + `${titleLine}
  <div class="vd" data-nn-settings="${settings}" style="${esc2(wrapStyle)}">
    <div class="${frameClass}"${frameStyle}>${pattern}
    ${media}${playBtn}
    </div>
  </div>${script}
${foot("video")}`;
  },
  extract: (html) => {
    if (!html.includes('data-component="video"')) {
      throw new WebnetesError(`citizen "video" extract: the data-component="video" anchor is missing \u2014 this markup is not this citizen's render`);
    }
    return readSettings(html, "video");
  }
};

// shared/webnetes/map-embed.ts
var MAP_EMBED_MAX = 4e3;
var MAP_EMBED_HOSTS = [
  "www.google.com",
  "google.com",
  "maps.google.com"
];
var embedPath = (pathname) => pathname.replace(/\/+$/, "") === "/maps/embed";
var srcOf = (input) => {
  const m = input.match(/<iframe\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/i);
  return (m?.[1] ?? input).trim();
};
function parseMapEmbed(raw) {
  const s = raw.trim();
  if (!s || s.length > MAP_EMBED_MAX) return null;
  const candidate = srcOf(s);
  if (!/^https?:\/\//i.test(candidate)) return null;
  let u;
  try {
    u = new URL(candidate);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  if (u.username || u.password) return null;
  if (!MAP_EMBED_HOSTS.includes(u.hostname.toLowerCase())) return null;
  if (!embedPath(u.pathname)) return null;
  if (!u.searchParams.get("pb")) return null;
  const query = u.search.startsWith("?") ? u.search.slice(1) : "";
  return `https://www.google.com/maps/embed?${query}`;
}
function isMapEmbedUrl(url) {
  let u;
  try {
    u = new URL(url);
  } catch {
    return false;
  }
  return u.protocol === "https:" && !u.username && !u.password && MAP_EMBED_HOSTS.includes(u.hostname.toLowerCase()) && embedPath(u.pathname) && Boolean(u.searchParams.get("pb"));
}

// shared/webnetes/catalog/citizens/map.ts
var VARIANTS2 = ["map", "full-width"];
var mapSpecs = [
  { name: "manage", tier: "recommended", type: "enum", label: "Manage Locations", options: ["one", "multiple"], description: "Wix's One location / Multiple locations choice. Multiple puts every address on the map and lists them under it." },
  { name: "title", tier: "recommended", type: "text", label: "Location title", description: "The place's name, shown above the address and on the pin's label." },
  { name: "address", tier: "recommended", type: "text", label: "Address", description: "The street address the pin marks; it is also the Directions destination. Coordinates (lat,lng) are accepted and are the manual's remedy when the pin lands wrong." },
  { name: "description", tier: "advanced", type: "longtext", label: "Description", description: "A short note about the place \u2014 opening hours, the door to use, parking." },
  { name: "link", tier: "advanced", type: "text", label: "Link", description: "An optional destination URL for the location. Wix forbids anchors, lightboxes and page top/bottom here." },
  { name: "linkText", tier: "advanced", type: "text", label: "Link text", description: "The words that carry the location link, when a destination is set." },
  { name: "moreLocations", tier: "advanced", type: "longtext", label: "More locations", whenVariant: "map", description: "Additional pins when Manage Locations is Multiple \u2014 one per line: Title | Address | Description | Link | Link text." },
  { name: "embed", tier: "advanced", type: "text", label: "Live Google map", description: "Paste Google Maps' embed address (Share \u2192 Embed a map \u2192 Copy HTML) to render the real, draggable map with Google's own Street View. Leave empty and the canvas is the studio's offline locator instead." },
  { name: "zoom", tier: "recommended", type: "range", label: "Zoom", range: [1, 20], step: 1, unit: "\xD7", description: "The zoom the map opens at \u2014 higher numbers show a smaller area. Visitors can change it with the zoom control." },
  { name: "showViews", tier: "advanced", type: "enum", label: "Show map and satellite views", options: ["off", "on"], description: "On: visitors can switch between the map and satellite views. Off: they cannot. On a live Google map, Google supplies the view switch." },
  { name: "showZoom", tier: "advanced", type: "enum", label: "Show zoom control", options: ["off", "on"], description: "On: visitors can change the zoom with the + and \u2212 controls. Off: the opening zoom stays fixed. On a live Google map, Google supplies the zoom control." },
  { name: "showStreetView", tier: "advanced", type: "enum", label: "Show Street View control", options: ["off", "on"], description: "On: visitors can use Google Street View on the map. Off: no Street View affordance. On a live Google map, Google's pegman does this on the map itself." },
  { name: "showDirections", tier: "advanced", type: "enum", label: "Show Directions link", options: ["off", "on"], description: "On: visitors can click Directions to find their way to the location. Off: no directions service." },
  { name: "allowDrag", tier: "advanced", type: "enum", label: "Allow dragging", options: ["off", "on"], description: "On: visitors can click and drag the map. Off: the map stays put (the keyboard still pans it). On a live Google map, Google supplies dragging." },
  { name: "design", tier: "advanced", type: "enum", label: "Map design", options: ["paper", "slate", "terrain"], description: "The locator's palette: warm paper, slate, or a green terrain wash. The live Google map keeps its own cartography." },
  { name: "pinShape", tier: "advanced", type: "enum", label: "Pin shape", options: ["teardrop", "dot", "square"], description: "The locator pin's silhouette \u2014 teardrop, dot, or square. The live Google map keeps Google's marker." },
  { name: "pinColor", tier: "advanced", type: "color", label: "Pin color", description: "The locator pin's colour, when the preset allows a colour." },
  { name: "pinImage", tier: "advanced", type: "media", label: "Upload a pin", accept: ["image/*"], description: "Your own pin graphic replaces the preset shape; a site path or data URL, never an external link." }
];
var read2 = (p) => ({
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
  pinImage: str(p["pinImage"])
});
var linkDest = (url) => {
  const s = url.trim();
  if (!s || s.startsWith("#") || s.toLowerCase().startsWith("javascript:")) return "";
  return s;
};
var moreLocations = (raw) => lines(raw).map((line) => {
  const [title = "", address = "", description = "", link = "", linkText = ""] = line.split("|").map((x) => x.trim());
  return { title, address, description, link, linkText };
});
var latLng = (address) => {
  const m = address.trim().match(/^(-?\d{1,3}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)$/);
  if (!m) return null;
  const lat = Number(m[1] ?? "");
  const lng = Number(m[2] ?? "");
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return [lat, lng];
};
var destOf = (address) => {
  const coords = latLng(address);
  return coords ? `${coords[0]},${coords[1]}` : address.trim();
};
var directionsHref = (address) => `https://www.google.com/maps/dir/?api=1&destination=${esc2(encodeURIComponent(destOf(address)))}`;
var streetViewHref = (address) => {
  const coords = latLng(address);
  return coords ? `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${coords[0]},${coords[1]}` : `https://www.google.com/maps/search/?api=1&query=${esc2(encodeURIComponent(address.trim()))}`;
};
var pin = (shape2, colorValue, image2 = "") => image2 ? `<img class="mp-pin-img" src="${esc2(image2)}" alt="" aria-hidden="true">` : `<span class="mp-pin mp-pin-${shape2}" style="--mp-pin:${esc2(colorValue)}" aria-hidden="true"></span>`;
var locationBlock = (loc, i, image2 = "") => {
  const dest = linkDest(loc.link);
  const link = dest ? `<a class="mp-link" href="${esc2(dest)}" target="_blank" rel="noopener">${esc2(loc.linkText || loc.title || "Open")}</a>` : "";
  return `    <li class="mp-loc">
      ${pin("dot", "var(--mp-pin, #8c3b2e)", image2)}
      <span class="mp-loc-body">
        <span class="mp-loc-title">${esc2(loc.title || `Location ${i + 1}`)}</span>
        <span class="mp-loc-address">${esc2(loc.address)}</span>
        ${loc.description ? `<span class="mp-loc-desc">${esc2(loc.description)}</span>` : ""}
        ${link}
      </span>
    </li>`;
};
var hashSeed = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};
var graticule = () => {
  const vertical = [100, 200, 300, 400, 500, 600, 700].map((x) => `<path d="M${x} 0V600"/>`).join("");
  const horizontal = [100, 200, 300, 400, 500].map((y) => `<path d="M0 ${y}H800"/>`).join("");
  return `<svg class="mp-surface" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <rect class="mp-land" width="800" height="600"/>
        <g class="mp-grid">${vertical}${horizontal}</g>
        <path class="mp-axis" d="M0 300H800 M400 0V600"/>
        <circle class="mp-ring" cx="400" cy="300" r="22"/>
      </svg>`;
};
var plate = () => `<svg class="mp-surface mp-plate" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <rect class="mp-land" width="800" height="600"/>
        <path class="mp-ticks" d="M20 60V20H60 M740 20H780V60 M20 540V580H60 M780 540V580H740"/>
        <circle class="mp-ring" cx="400" cy="300" r="64"/>
      </svg>`;
var clampPos = (n, lo, hi) => Math.min(Math.max(n, lo), hi);
var pinPositions = (locs) => {
  const first = latLng(locs[0]?.address ?? "");
  const pts = locs.map((loc) => latLng(loc.address));
  if (!first || !pts.every((pt) => pt !== null)) {
    return locs.map((_, i) => i === 0 ? { x: 50, y: 50 } : null);
  }
  const cosLat = Math.max(Math.cos(first[0] * Math.PI / 180), 1e-6);
  const dx = pts.map((pt) => (pt[1] - first[1]) * cosLat);
  const dy = pts.map((pt) => pt[0] - first[0]);
  const span = Math.max(...dx.map(Math.abs), ...dy.map(Math.abs), 1e-9);
  const k = 40 / span;
  return pts.map((_, i) => ({
    x: clampPos(50 + (dx[i] ?? 0) * k, 6, 94),
    y: clampPos(50 - (dy[i] ?? 0) * k, 8, 92)
  }));
};
var canvasPin = (loc, i, pos, s) => {
  const title = loc.title || `Location ${i + 1}`;
  const label = loc.address ? `${title} \u2014 ${loc.address}` : title;
  return `<button type="button" class="mp-pinbtn" style="left:${pos.x.toFixed(2)}%;top:${pos.y.toFixed(2)}%" data-loc="${i}" aria-label="${esc2(label)}">${pin(s.pinShape, s.pinColor, s.pinImage)}<span class="mp-pin-label">${esc2(title)}</span></button>`;
};
var map = {
  kind: "map",
  name: "Map",
  category: "Contact & Forms",
  variants: [...VARIANTS2],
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
    pinColor: "#8c3b2e"
  }),
  render: (p, v) => {
    const variant = v ?? "map";
    if (!VARIANTS2.includes(variant)) {
      throw new WebnetesError(`citizen "map": unknown variant "${v}" (known: ${VARIANTS2.join(", ")})`);
    }
    const s = read2(p);
    const settings = encodeSettings(s);
    const uid = "mp" + hashSeed(settings).toString(36);
    const dest = linkDest(s.link);
    const embed2 = parseMapEmbed(s.embed);
    const locationLink = dest ? `
    <a class="mp-link" href="${esc2(dest)}" target="_blank" rel="noopener">${esc2(s.linkText)}</a>` : "";
    const directions = s.showDirections === "on" && s.address ? `
      <a class="mp-dir" href="${directionsHref(s.address)}" target="_blank" rel="noopener">Directions</a>` : "";
    const many = s.manage === "multiple" && s.moreLocations.trim().length > 0;
    const first = { title: s.title, address: s.address, description: s.description, link: s.link, linkText: s.linkText };
    const extra = many ? moreLocations(s.moreLocations) : [];
    const all = [first, ...extra];
    const list = many ? `
  <ul class="mp-locs">
${all.map((loc, i) => locationBlock(loc, i, s.pinImage)).join("\n")}
  </ul>` : "";
    const coord = latLng(s.address);
    const lat0 = coord ? coord[0] : NaN;
    const lng0 = coord ? coord[1] : NaN;
    if (embed2) {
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
}`) + `
  <div class="mp mp-live mp-design-${s.design} mp-v-${variant}" data-nn-settings="${settings}">
    <div class="mp-head">
      <p class="mp-title">${esc2(s.title)}</p>
      <p class="mp-address">${esc2(s.address)}</p>${locationLink}
    </div>
    <div class="mp-canvas" role="region" aria-roledescription="map" aria-label="${esc2(mapTitle)}"><iframe class="mp-frame" src="${esc2(embed2)}" title="${esc2(mapTitle)}" loading="lazy" allowfullscreen referrerpolicy="no-referrer-when-downgrade"></iframe>${directions}<span class="mp-credit">Google Maps</span></div>
    ${s.description ? `<p class="mp-desc">${esc2(s.description)}</p>` : ""}${list}
  </div>
${foot("map")}`;
    }
    const views = s.showViews === "on" ? `
      <span class="mp-views" role="group" aria-label="Map view">
        <button type="button" class="mp-view-btn" data-view="map" aria-pressed="true">Map</button>
        <button type="button" class="mp-view-btn" data-view="satellite" aria-pressed="false">Satellite</button>
      </span>` : "";
    const zoomCtl = s.showZoom === "on" ? `
      <span class="mp-zoom" role="group" aria-label="Zoom">
        <button type="button" class="mp-zin" aria-label="Zoom in">+</button>
        <button type="button" class="mp-zout" aria-label="Zoom out">\u2212</button>
      </span>` : "";
    const street = s.showStreetView === "on" && s.address ? `
      <a class="mp-street" href="${streetViewHref(s.address)}" target="_blank" rel="noopener" title="Open Street View in Google Maps">Street View</a>` : "";
    const drag = s.allowDrag === "on" ? " mp-drag" : "";
    const positions = pinPositions(all);
    const pins = all.map((loc, i) => {
      const pos = positions[i];
      return pos ? canvasPin(loc, i, pos, s) : "";
    }).join("");
    const surface = coord ? graticule() : plate();
    const geoUi = coord ? `
      <span class="mp-coord">${esc2(`${Math.abs(coord[0]).toFixed(5)}\xB0 ${coord[0] >= 0 ? "N" : "S"}, ${Math.abs(coord[1]).toFixed(5)}\xB0 ${coord[1] >= 0 ? "E" : "W"}`)}</span>
      <span class="mp-scale" aria-hidden="true"><i></i><b></b></span>` : "";
    const help = coord ? `Use the arrow keys to pan and plus or minus to zoom. The readout shows the map centre's latitude and longitude.` : `Use the arrow keys to pan and plus or minus to zoom.`;
    const wire = [];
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
})();<\/script>`;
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
}`) + `
  <div class="mp mp-design-${s.design} mp-v-${variant}${drag}" data-nn-settings="${settings}">
    <div class="mp-head">
      <p class="mp-title">${esc2(s.title)}</p>
      <p class="mp-address">${esc2(s.address)}</p>${locationLink}
    </div>
    <div class="mp-canvas" data-mp-zoom="${s.zoom}" data-mp-lat="${Number.isFinite(lat0) ? lat0 : ""}" data-mp-lng="${Number.isFinite(lng0) ? lng0 : ""}" tabindex="0" role="region" aria-roledescription="map" aria-label="${esc2(`Map of ${s.title || s.address}`)}" aria-describedby="${uid}-help"><div class="mp-stage">${surface}${pins}</div>${views}${zoomCtl}${street}${directions}${geoUi}<span class="mp-help" id="${uid}-help">${esc2(help)}</span></div>
    ${s.description ? `<p class="mp-desc">${esc2(s.description)}</p>` : ""}${list}
  </div>${script}
${foot("map")}`;
  },
  extract: (html) => {
    if (!html.includes('data-component="map"')) {
      throw new WebnetesError(`citizen "map" extract: the data-component="map" anchor is missing \u2014 this markup is not this citizen's render`);
    }
    return readSettings(html, "map");
  }
};

// shared/webnetes/catalog/citizens/table.ts
var VARIANTS3 = ["table"];
var DATE_FORMATS = ["YYYY-MM-DD", "DD/MM/YYYY", "MM/DD/YYYY", "D MMM YYYY"];
var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
var tableSpecs = [
  { name: "caption", tier: "recommended", type: "text", label: "Caption", description: "The table's caption line \u2014 what the grid holds, said once above it." },
  { name: "columns", tier: "recommended", type: "longtext", label: "Columns", description: "One header label per line; the first line is the first column." },
  { name: "rows", tier: "recommended", type: "longtext", label: "Rows", description: "One row per line, cells split by ' | '; a cell may use [label](https://url) for a link." },
  { name: "selectMode", tier: "recommended", type: "enum", label: "Clicking selects", options: ["nothing", "rows", "cells"], description: "What a click selects \u2014 nothing at all, a whole row, or one cell." },
  { name: "linkTarget", tier: "advanced", type: "enum", label: "Links open in", options: ["new", "current"], description: "Whether a link in a cell opens a new window or the current one." },
  { name: "dateFormat", tier: "advanced", type: "enum", label: "Date format", options: [...DATE_FORMATS], description: "How ISO dates read \u2014 2026-11-12 becomes 12/11/2026, 11/12/2026, or 12 Nov 2026." },
  { name: "tableHeight", tier: "advanced", type: "number", label: "Table height", range: [0, 2e3], step: 10, unit: "px", description: "The scroll viewport's height in pixels; 0 lets the table take its natural height." },
  { name: "columnWidth", tier: "advanced", type: "enum", label: "Column width", options: ["equal", "custom"], description: "Equal shares the width evenly; custom reads the width value below." },
  { name: "columnWidthValue", tier: "advanced", type: "text", label: "Set column width", description: "A custom width in px or %, or 'auto' \u2014 applied when Column width is Custom." },
  { name: "showHeader", tier: "advanced", type: "enum", label: "Show header", options: ["off", "on"], description: "Shows the header row built from the Columns lines." },
  { name: "headerHeight", tier: "advanced", type: "number", label: "Header height", range: [24, 120], step: 2, unit: "px", description: "The header row's height in pixels." },
  { name: "rowHeight", tier: "advanced", type: "number", label: "Row height", range: [24, 200], step: 2, unit: "px", description: "Each body row's height in pixels." },
  { name: "direction", tier: "advanced", type: "enum", label: "Direction", options: ["ltr", "rtl"], description: "The reading direction \u2014 left-to-right, or right-to-left for RTL scripts." },
  { name: "align", tier: "advanced", type: "enum", label: "Alignment", options: ["left", "center", "right"], description: "How cell text sits inside its column." }
];
var textOf = (v, fallback) => {
  if (!Array.isArray(v)) return str(v, fallback);
  return v.map((entry) => {
    if (entry && typeof entry === "object") {
      return Object.values(entry).map((x) => String(x ?? "")).join(" | ");
    }
    return String(entry ?? "");
  }).join("\n");
};
var read3 = (p) => ({
  caption: str(p["caption"], "Hours and fees"),
  columns: textOf(p["columns"], "Service\nLength\nFee"),
  rows: textOf(p["rows"], "First visit | 50 min | Rs 1,800\nFollow-up | 40 min | Rs 1,400"),
  selectMode: oneOf(p["selectMode"], ["nothing", "rows", "cells"], "nothing"),
  linkTarget: oneOf(p["linkTarget"], ["new", "current"], "new"),
  dateFormat: oneOf(p["dateFormat"], DATE_FORMATS, "YYYY-MM-DD"),
  tableHeight: int(p["tableHeight"], 0, 0, 2e3),
  columnWidth: oneOf(p["columnWidth"], ["equal", "custom"], "equal"),
  columnWidthValue: str(p["columnWidthValue"], "auto"),
  showHeader: onOff(p["showHeader"]),
  headerHeight: int(p["headerHeight"], 40, 24, 120),
  rowHeight: int(p["rowHeight"], 36, 24, 200),
  direction: oneOf(p["direction"], ["ltr", "rtl"], "ltr"),
  align: oneOf(p["align"], ["left", "center", "right"], "left")
});
var fmtDate = (cell, format) => {
  const m = cell.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return cell;
  const y = m[1] ?? "", mo = m[2] ?? "", d = m[3] ?? "";
  const month = Number(mo);
  if (month < 1 || month > 12) return cell;
  if (format === "DD/MM/YYYY") return `${d}/${mo}/${y}`;
  if (format === "MM/DD/YYYY") return `${mo}/${d}/${y}`;
  if (format === "D MMM YYYY") return `${Number(d)} ${MONTHS[month - 1]} ${y}`;
  return cell;
};
var widthValue = (v) => /^(\d+(\.\d+)?(px|%|rem|em)?|auto)$/i.test(v.trim()) ? v.trim() : "auto";
var cellHtml = (raw, s) => {
  const text2 = fmtDate(raw, s.dateFormat);
  let html = mdLinks(esc2(text2));
  if (s.linkTarget === "new") html = html.replace(/<a /g, '<a target="_blank" ');
  return html;
};
var table = {
  kind: "table",
  name: "Table",
  category: "Layout Tools",
  variants: [...VARIANTS3],
  propSpecs: tableSpecs,
  defaults: () => ({
    caption: "Hours and fees",
    columns: "Service\nLength\nFee",
    rows: "First visit | 50 min | Rs 1,800\nFollow-up | 40 min | Rs 1,400",
    selectMode: "nothing",
    linkTarget: "new",
    dateFormat: "YYYY-MM-DD",
    tableHeight: 0,
    columnWidth: "equal",
    columnWidthValue: "auto",
    showHeader: "on",
    headerHeight: 40,
    rowHeight: 36,
    direction: "ltr",
    align: "left"
  }),
  render: (p, v) => {
    const variant = v ?? "table";
    if (!VARIANTS3.includes(variant)) {
      throw new WebnetesError(`citizen "table": unknown variant "${v}" (known: ${VARIANTS3.join(", ")})`);
    }
    const s = read3(p);
    const settings = encodeSettings(s);
    const cols = lines(s.columns);
    const rows = lines(s.rows).map((line) => line.split("|").map((c) => c.trim()));
    const head = s.showHeader === "on" && cols.length ? `
      <thead><tr>${cols.map((c) => `<th scope="col">${cellHtml(c, s)}</th>`).join("")}</tr></thead>` : "";
    const body = rows.length ? `
      <tbody>${rows.map((r) => `
        <tr>${r.map((c) => `<td>${cellHtml(c, s)}</td>`).join("")}</tr>`).join("")}
      </tbody>` : "";
    const empty = rows.length ? "" : `
    <p class="tb-empty">No rows yet \u2014 add one per line in the Inspector.</p>`;
    const caption = s.caption.trim() ? `
      <caption class="tb-caption">${esc2(s.caption)}</caption>` : "";
    const scrollStyle = s.tableHeight > 0 ? ` style="max-height:${s.tableHeight}px;overflow:auto"` : "";
    const tableStyle = `--tb-row:${s.rowHeight}px;--tb-head:${s.headerHeight}px;${s.columnWidth === "custom" ? `--tb-col:${widthValue(s.columnWidthValue)};` : ""}`;
    const headerRule = s.columnWidth === "custom" ? `  & .tb-table th { width: var(--tb-col, auto); }` : `  & .tb-table { table-layout: fixed; }`;
    return spine("table", `.nn-table {
  & .tb { margin: 0; }
  & .tb-scroll { width: 100%; }
  & .tb-table { width: 100%; border-collapse: collapse; font-size: .95rem; }
  & .tb-caption { caption-side: top; text-align: ${s.align}; font-family: var(--display, Georgia, serif); font-size: 1.02rem; padding: 0 0 8px; }
  & .tb-table th, & .tb-table td { text-align: ${s.align}; padding: 0 12px; height: var(--tb-row, 36px); border-bottom: 1px solid var(--line, rgba(0,0,0,.12)); vertical-align: middle; }
  & .tb-table th { height: var(--tb-head, 40px); font-family: var(--label, system-ui, sans-serif); font-size: .7rem; letter-spacing: .12em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.62)); border-bottom-color: var(--line, rgba(0,0,0,.2)); }
  ${headerRule}
  & .tb-select-rows tbody tr { cursor: pointer; }
  & .tb-select-cells td { cursor: cell; }
  & .tb-select-nothing th, & .tb-select-nothing td { user-select: none; }
  & .tb-select-rows tbody tr:hover, & .tb-select-cells td:hover { background: var(--accent-soft, rgba(0,0,0,.04)); }
  & .tb-empty { margin: 10px 0 0; font-size: .9rem; color: var(--soft, rgba(0,0,0,.55)); }
  @media (max-width: 559px) { & .tb-table { font-size: .88rem; } & .tb-table th, & .tb-table td { padding: 0 8px; } }
}`) + `
  <div class="tb" data-nn-settings="${settings}">
    <div class="tb-scroll"${scrollStyle}>
      <table class="tb-table tb-select-${s.selectMode}" dir="${s.direction}" style="${esc2(tableStyle)}">${caption}${head}${body}
      </table>
    </div>${empty}
  </div>
${foot("table")}`;
  },
  extract: (html) => {
    if (!html.includes('data-component="table"')) {
      throw new WebnetesError(`citizen "table" extract: the data-component="table" anchor is missing \u2014 this markup is not this citizen's render`);
    }
    return readSettings(html, "table");
  }
};

// shared/webnetes/catalog/citizens/tabs.ts
var VARIANTS4 = ["tabs"];
var tabsSpecs = [
  { name: "labels", tier: "recommended", type: "longtext", label: "Tab labels", description: "One tab label per line, in order; add, rename or delete by editing the lines." },
  { name: "bodies", tier: "recommended", type: "longtext", label: "Tab panels", description: "The panel for each tab, in order; separate panels with a line containing only ---." },
  { name: "defaultTab", tier: "recommended", type: "number", label: "Default tab", range: [0, 30], step: 1, description: "Which tab opens first \u2014 0 is the first tab, 1 the second, and so on." },
  { name: "transition", tier: "advanced", type: "enum", label: "Transition", options: ["crossfade", "float"], description: "How the next panel arrives \u2014 a crossfade, or a float from below/above." },
  { name: "duration", tier: "advanced", type: "range", label: "Transition duration", range: [100, 2e3], step: 50, unit: "ms", description: "How long the crossfade or float takes, in milliseconds." },
  { name: "floatDirection", tier: "advanced", type: "enum", label: "Float direction", options: ["below", "above"], whenVariant: "tabs", description: "When the transition is Float \u2014 the panel rises from below or settles from above." },
  { name: "distribution", tier: "advanced", type: "enum", label: "Tab distribution", options: ["default", "stretch-left", "stretch-center", "stretch-right"], description: "Natural tab widths, or tabs stretched to fill and aligned left, centre or right." },
  { name: "tabGap", tier: "advanced", type: "number", label: "Space between tabs", range: [0, 60], step: 2, unit: "px", description: "The gap between neighbouring tab labels, in pixels." },
  { name: "containerGap", tier: "advanced", type: "number", label: "Space to panels", range: [0, 60], step: 2, unit: "px", description: "The gap between the tab row and the panel below it, in pixels." },
  { name: "padH", tier: "advanced", type: "number", label: "Horizontal padding", range: [0, 60], step: 2, unit: "px", description: "The padding inside each tab, left and right." },
  { name: "padV", tier: "advanced", type: "number", label: "Vertical padding", range: [0, 60], step: 2, unit: "px", description: "The padding inside each tab, top and bottom." },
  { name: "overflow", tier: "advanced", type: "enum", label: "Overflow tabs", options: ["scroll", "wrap"], description: "Many tabs scroll sideways, or wrap onto a second row." },
  { name: "direction", tier: "advanced", type: "enum", label: "Direction", options: ["horizontal", "vertical"], description: "The tab row runs across the page, or down its side." },
  { name: "align", tier: "advanced", type: "enum", label: "Alignment", options: ["left", "center", "right"], description: "Where the tab row sits when it does not fill the width." },
  { name: "tabBg", tier: "advanced", type: "color", label: "Tab background", description: "The resting fill behind each tab label." },
  { name: "hoverBg", tier: "advanced", type: "color", label: "Hover background", description: "The fill a tab takes while the pointer is over it." },
  { name: "selectedBg", tier: "advanced", type: "color", label: "Selected background", description: "The fill of the open tab \u2014 the one whose panel is showing." },
  { name: "textColor", tier: "advanced", type: "color", label: "Text color", description: "The colour of the tab labels in every state." },
  { name: "borderWidth", tier: "advanced", type: "number", label: "Border width", range: [0, 8], step: 1, unit: "px", description: "The weight of each tab's border; 0 removes it." },
  { name: "radius", tier: "advanced", type: "number", label: "Corners", range: [0, 24], step: 1, unit: "px", description: "The corner radius of each tab, in pixels." },
  { name: "shadow", tier: "advanced", type: "enum", label: "Shadow", options: ["off", "on"], description: "A soft shadow under each tab, for lift off the page." }
];
var read4 = (p) => ({
  labels: str(p["labels"], "Story\nOffer\nContact"),
  bodies: str(p["bodies"], "The first panel speaks here.\n---\nThe second panel speaks here.\n---\nThe third panel speaks here."),
  defaultTab: int(p["defaultTab"], 0, 0, 30),
  transition: oneOf(p["transition"], ["crossfade", "float"], "crossfade"),
  duration: int(p["duration"], 300, 100, 2e3),
  floatDirection: oneOf(p["floatDirection"], ["below", "above"], "below"),
  distribution: oneOf(p["distribution"], ["default", "stretch-left", "stretch-center", "stretch-right"], "default"),
  tabGap: int(p["tabGap"], 6, 0, 60),
  containerGap: int(p["containerGap"], 16, 0, 60),
  padH: int(p["padH"], 14, 0, 60),
  padV: int(p["padV"], 8, 0, 60),
  overflow: oneOf(p["overflow"], ["scroll", "wrap"], "wrap"),
  direction: oneOf(p["direction"], ["horizontal", "vertical"], "horizontal"),
  align: oneOf(p["align"], ["left", "center", "right"], "left"),
  tabBg: color(p["tabBg"], "transparent"),
  hoverBg: color(p["hoverBg"], "rgba(0,0,0,.06)"),
  selectedBg: color(p["selectedBg"], "rgba(0,0,0,.10)"),
  textColor: color(p["textColor"], "inherit"),
  borderWidth: int(p["borderWidth"], 1, 0, 8),
  radius: int(p["radius"], 999, 0, 24),
  shadow: oneOf(p["shadow"], ["on", "off"], "off")
});
var panelText = (body) => body.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => `<p>${mdLinks(esc2(l))}</p>`).join("");
var tabs = {
  kind: "tabs",
  name: "Tabs",
  category: "Layout Tools",
  variants: [...VARIANTS4],
  propSpecs: tabsSpecs,
  defaults: () => ({
    labels: "Story\nOffer\nContact",
    bodies: "The first panel speaks here.\n---\nThe second panel speaks here.\n---\nThe third panel speaks here.",
    defaultTab: 0,
    transition: "crossfade",
    duration: 300,
    floatDirection: "below",
    distribution: "default",
    tabGap: 6,
    containerGap: 16,
    padH: 14,
    padV: 8,
    overflow: "wrap",
    direction: "horizontal",
    align: "left",
    tabBg: "transparent",
    hoverBg: "rgba(0,0,0,.06)",
    selectedBg: "rgba(0,0,0,.10)",
    textColor: "inherit",
    borderWidth: 1,
    radius: 6,
    shadow: "off"
  }),
  render: (p, v) => {
    const variant = v ?? "tabs";
    if (!VARIANTS4.includes(variant)) {
      throw new WebnetesError(`citizen "tabs": unknown variant "${v}" (known: ${VARIANTS4.join(", ")})`);
    }
    const s = read4(p);
    const settings = encodeSettings(s);
    const labels = s.labels.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const bodies = s.bodies.split(/\r?\n---\r?\n/);
    const fallback = "Add a tab label per line in the Inspector.";
    const empty = labels.length === 0;
    const group = "nn-tabs-" + token(settings);
    const active = labels.length ? Math.min(s.defaultTab, labels.length - 1) : 0;
    const anim = s.transition === "float" ? `tbs-${s.floatDirection}` : "tbs-fade";
    const justify = s.align === "center" ? "center" : s.align === "right" ? "flex-end" : "flex-start";
    const tabsHtml = labels.map(
      (label, i) => `      <label class="tbs-tab" role="tab"><input type="radio" name="${group}"${i === active ? " checked" : ""}><span>${esc2(label)}</span></label>`
    ).join("\n");
    const panelsHtml = labels.map(
      (_, i) => `      <section class="tbs-panel" role="tabpanel">${panelText((bodies[i] ?? "").trim())}</section>`
    ).join("\n");
    const showRules = labels.map(
      (_, i) => `  & .tbs:has(.tbs-tab:nth-of-type(${i + 1}) input:checked) .tbs-panel:nth-of-type(${i + 1}) { display: block; animation: ${anim} var(--tbs-dur) ease both; }`
    ).join("\n");
    const directionCss = s.direction === "vertical" ? `  & .tbs-tabs { flex-direction: column; align-items: ${s.align === "right" ? "flex-end" : s.align === "center" ? "center" : "flex-start"}; }` : `  & .tbs-tabs { flex-direction: row; justify-content: ${justify}; }`;
    const overflowCss = s.overflow === "scroll" ? `  & .tbs-tabs { flex-wrap: nowrap; overflow-x: auto; }` : `  & .tbs-tabs { flex-wrap: wrap; }`;
    const stretchCss = s.distribution === "default" ? "" : `  & .tbs-tabs .tbs-tab { flex: 1 1 0; text-align: ${s.distribution.slice("stretch-".length)}; }`;
    const shadowCss = s.shadow === "on" ? "box-shadow: 0 8px 18px -12px rgba(0,0,0,.4);" : "";
    const vars = `--tbs-gap:${s.tabGap}px;--tbs-cgap:${s.containerGap}px;--tbs-padh:${s.padH}px;--tbs-padv:${s.padV}px;--tbs-bg:${s.tabBg};--tbs-hover:${s.hoverBg};--tbs-sel:${s.selectedBg};--tbs-text:${s.textColor};--tbs-border:${s.borderWidth}px;--tbs-radius:${s.radius}px;--tbs-dur:${s.duration}ms;`;
    return spine("tabs", `@keyframes tbs-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes tbs-below { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
@keyframes tbs-above { from { opacity: 0; transform: translateY(-12px); } to { opacity: 1; transform: none; } }
.nn-tabs {
  & .tbs-tabs { display: flex; gap: var(--tbs-gap); border-bottom: 1px solid var(--line, rgba(0,0,0,.12)); padding-bottom: 2px; }
  & .tbs-tab { display: inline-flex; align-items: center; gap: 6px; padding: var(--tbs-padv) var(--tbs-padh); background: var(--tbs-bg); color: var(--tbs-text); border: var(--tbs-border) solid var(--line, rgba(0,0,0,.15)); border-radius: var(--tbs-radius); cursor: pointer; font-family: var(--label, system-ui, sans-serif); font-size: .76rem; letter-spacing: .08em; text-transform: uppercase; ${shadowCss} }
  & .tbs-tab input { position: absolute; opacity: 0; width: 0; height: 0; pointer-events: none; }
  & .tbs-tab:hover { background: var(--tbs-hover); }
  & .tbs-tab:has(input:checked) { background: var(--tbs-sel); }
  & .tbs-tab:focus-within { outline: 2px solid var(--accent, currentColor); outline-offset: 2px; }
  & .tbs-panels { margin-top: var(--tbs-cgap); }
  & .tbs-panel { display: none; }
  & .tbs-panel p { margin: 0 0 10px; line-height: 1.7; }
  & .tbs-panel p:last-child { margin-bottom: 0; }
  & .tbs-empty { margin: 0; font-size: .92rem; color: var(--soft, rgba(0,0,0,.55)); }
${directionCss}
${overflowCss}
${stretchCss}
${showRules}
  @media (prefers-reduced-motion: reduce) { & .tbs-panel { animation: none !important; } }
}`) + `
  <div class="tbs" data-nn-settings="${settings}" style="${esc2(vars)}">
    ${empty ? `<p class="tbs-empty">${fallback}</p>` : `<div class="tbs-tabs" role="tablist" aria-label="Tabs">
${tabsHtml}
    </div>
    <div class="tbs-panels">
${panelsHtml}
    </div>`}
  </div>
${foot("tabs")}`;
  },
  extract: (html) => {
    if (!html.includes('data-component="tabs"')) {
      throw new WebnetesError(`citizen "tabs" extract: the data-component="tabs" anchor is missing \u2014 this markup is not this citizen's render`);
    }
    return readSettings(html, "tabs");
  }
};

// shared/webnetes/catalog/citizens/popup.ts
var VARIANTS5 = ["modal"];
var popupSpecs = [
  { name: "heading", tier: "recommended", type: "text", label: "Popup title", description: "The one line the popup opens with \u2014 the reason it appeared." },
  { name: "body", tier: "recommended", type: "longtext", label: "Popup text", description: "The message inside the popup; a blank line starts a new paragraph." },
  { name: "autoDisplay", tier: "recommended", type: "enum", label: "Automatically display", options: ["no", "yes"], description: "No keeps a trigger button on the page; Yes opens the popup by itself." },
  { name: "delay", tier: "advanced", type: "range", label: "Delay", range: [0, 30], step: 1, unit: "s", whenVariant: "modal", description: "Automatic popups only \u2014 how many seconds pass before the popup appears." },
  { name: "schedule", tier: "advanced", type: "enum", label: "Set schedule", options: ["off", "on"], description: "Automatic popups only \u2014 show the popup between a start and an end." },
  { name: "scheduleStart", tier: "advanced", type: "text", label: "Start", description: "The schedule's start, as 2026-11-12T09:00 \u2014 the popup waits until then." },
  { name: "scheduleEnd", tier: "advanced", type: "text", label: "End", description: "The schedule's end, as 2026-11-19T18:00 \u2014 after it the popup stops appearing." },
  { name: "closeX", tier: "recommended", type: "enum", label: "X icon", options: ["on", "off"], description: "Shows the X in the corner; with the Close button off too, clicking outside closes." },
  { name: "closeButton", tier: "recommended", type: "enum", label: "Close button", options: ["on", "off"], description: "Shows a labelled Close button under the message." },
  { name: "overlayClose", tier: "advanced", type: "enum", label: "Set overlay", options: ["on", "off"], description: "Turns the dim overlay into a close target \u2014 a click on it closes the popup." },
  { name: "overlayColor", tier: "advanced", type: "color", label: "Overlay color", description: "The colour of the dim layer behind the popup; black by default." },
  { name: "overlayOpacity", tier: "advanced", type: "range", label: "Overlay opacity", range: [0, 100], step: 5, unit: "%", description: "How dark the overlay sits; 0% removes the overlay entirely." },
  { name: "openLabel", tier: "advanced", type: "text", label: "Trigger label", description: "The words on the page that open a manual popup." }
];
var read5 = (p) => ({
  heading: str(p["heading"], "A word before you go"),
  body: str(p["body"], "One honest note, kept short. It displays once per visitor, then leaves the page in peace."),
  autoDisplay: oneOf(p["autoDisplay"], ["no", "yes"], "no"),
  delay: int(p["delay"], 2, 0, 30),
  schedule: oneOf(p["schedule"], ["off", "on"], "off"),
  scheduleStart: str(p["scheduleStart"]),
  scheduleEnd: str(p["scheduleEnd"]),
  closeX: oneOf(p["closeX"], ["on", "off"], "on"),
  closeButton: oneOf(p["closeButton"], ["on", "off"], "on"),
  overlayClose: oneOf(p["overlayClose"], ["on", "off"], "on"),
  overlayColor: color(p["overlayColor"], "#000000"),
  overlayOpacity: int(p["overlayOpacity"], 60, 0, 100),
  openLabel: str(p["openLabel"], "Open the note")
});
var AUTO_KEYS = /* @__PURE__ */ new Set([
  "heading",
  "body",
  "autoDisplay",
  "delay",
  "schedule",
  "scheduleStart",
  "scheduleEnd",
  "closeX",
  "closeButton",
  "overlayClose",
  "overlayColor",
  "overlayOpacity"
]);
var MANUAL_KEYS = /* @__PURE__ */ new Set([
  "heading",
  "body",
  "autoDisplay",
  "closeX",
  "closeButton",
  "overlayClose",
  "overlayColor",
  "overlayOpacity",
  "openLabel"
]);
var paragraphs = (body) => body.split(/\r?\n\s*\r?\n/).map((p) => p.trim()).filter(Boolean).map((p) => `<p>${esc2(p)}</p>`).join("\n        ");
var popup = {
  kind: "popup",
  name: "Popup",
  category: "Layout Tools",
  variants: [...VARIANTS5],
  propSpecs: popupSpecs,
  defaults: () => ({
    heading: "A word before you go",
    body: "One honest note, kept short. It displays once per visitor, then leaves the page in peace.",
    autoDisplay: "no",
    delay: 2,
    schedule: "off",
    scheduleStart: "",
    scheduleEnd: "",
    closeX: "on",
    closeButton: "on",
    overlayClose: "on",
    overlayColor: "#000000",
    overlayOpacity: 60,
    openLabel: "Open the note"
  }),
  render: (p, v) => {
    const variant = v ?? "modal";
    if (!VARIANTS5.includes(variant)) {
      throw new WebnetesError(`citizen "popup": unknown variant "${v}" (known: ${VARIANTS5.join(", ")})`);
    }
    const all = read5(p);
    const auto = all.autoDisplay === "yes";
    const keep = auto ? AUTO_KEYS : MANUAL_KEYS;
    const s = Object.fromEntries(Object.entries(all).filter(([k]) => keep.has(k)));
    const settings = encodeSettings(s);
    const key = "nn-popup-" + token(settings);
    const outside = s.overlayClose === "on" || s.closeX === "off" && s.closeButton === "off";
    const xBtn = s.closeX === "on" ? `
        <form method="dialog" class="pp-x-form"><button class="pp-x" type="submit" aria-label="Close popup">&times;</button></form>` : "";
    const closeBtn = s.closeButton === "on" ? `
        <form method="dialog" class="pp-close-form"><button class="pp-close" type="submit">Close</button></form>` : "";
    const trigger = auto ? "" : `
  <button class="pp-open" type="button">${esc2(s.openLabel ?? "Open")}</button>`;
    const scheduleOn = auto && s.schedule === "on";
    const start = scheduleOn ? String(s.scheduleStart ?? "").trim() : "";
    const end = scheduleOn ? String(s.scheduleEnd ?? "").trim() : "";
    let script = "";
    {
      const guards = [];
      if (auto) {
        guards.push(`var t=setTimeout(open,${s.delay ?? 0}*1000);`);
        if (scheduleOn) {
          guards.push(`var st=${start ? `Date.parse(${JSON.stringify(start)})` : "0"},en=${end ? `Date.parse(${JSON.stringify(end)})` : "0"},now=Date.now();if((st&&now<st)||(en&&now>en))clearTimeout(t);`);
        }
      } else {
        guards.push(`if(o)o.addEventListener("click",open);`);
      }
      script = `
  <script>(function(){var r=document.currentScript.closest(".nn-popup");if(!r)return;var d=r.querySelector("dialog");if(!d)return;var o=r.querySelector(".pp-open");var key=${JSON.stringify(key)},seen=false;try{seen=localStorage.getItem(key)==="1"}catch(e){}function remember(){try{localStorage.setItem(key,"1")}catch(e){}}function open(){${auto ? "if(seen)return;" : ""}try{d.showModal()}catch(e){d.setAttribute("open","")}${auto ? "remember();" : ""}}${guards.join("")}d.addEventListener("click",function(e){if(e.target===d&&${outside ? "true" : "false"})d.close()});})();<\/script>`;
    }
    return spine("popup", `.nn-popup {
  & { --pp-ov: ${s.overlayColor ?? "#000000"}; --pp-ov-op: ${s.overlayOpacity ?? 60}%; }
  & .pp-open { display: inline-block; margin: 0; padding: 0 0 2px; border: 0; border-bottom: 1px solid currentColor; background: none; color: inherit; font: inherit; cursor: pointer; }
  & .pp-open:hover { color: var(--accent, currentColor); }
  & .pp-dialog { width: min(560px, calc(100vw - 32px)); margin: auto; padding: 0; border: 1px solid var(--line, rgba(0,0,0,.16)); border-radius: 10px; background: var(--paper, #fff); color: var(--ink, #161616); box-shadow: 0 30px 80px -30px rgba(0,0,0,.5); }
  & .pp-dialog::backdrop { background: color-mix(in srgb, var(--pp-ov, #000) var(--pp-ov-op, 60%), transparent); }
  & .pp-box { position: relative; padding: 30px 30px 26px; }
  & .pp-title { margin: 0 0 10px; font-family: var(--display, Georgia, serif); font-weight: 400; font-size: 1.4rem; line-height: 1.15; }
  & .pp-body p { margin: 0 0 10px; line-height: 1.7; font-size: .97rem; color: var(--soft, rgba(0,0,0,.72)); }
  & .pp-body p:last-child { margin-bottom: 0; }
  & .pp-x-form { position: absolute; top: 10px; right: 10px; margin: 0; }
  & .pp-x { width: 30px; height: 30px; border: 0; border-radius: 50%; background: none; color: inherit; font-size: 1.2rem; line-height: 1; cursor: pointer; }
  & .pp-x:hover { background: var(--accent-soft, rgba(0,0,0,.06)); }
  & .pp-close-form { margin: 18px 0 0; }
  & .pp-close { padding: 9px 20px; border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 999px; background: none; color: inherit; font: .82rem var(--label, system-ui, sans-serif); letter-spacing: .06em; cursor: pointer; }
  & .pp-close:hover { border-color: var(--accent, currentColor); color: var(--accent, currentColor); }
  @media (max-width: 559px) { & .pp-box { padding: 24px 20px 20px; } }
}`) + `${trigger}
  <dialog class="pp-dialog" data-nn-settings="${settings}" aria-label="${esc2(String(s.heading ?? "Popup"))}">
    <div class="pp-box">${xBtn}
        <h2 class="pp-title">${esc2(String(s.heading ?? ""))}</h2>
        <div class="pp-body">
        ${paragraphs(String(s.body ?? ""))}
        </div>${closeBtn}
    </div>
  </dialog>${script}
${foot("popup")}`;
  },
  extract: (html) => {
    if (!html.includes('data-component="popup"')) {
      throw new WebnetesError(`citizen "popup" extract: the data-component="popup" anchor is missing \u2014 this markup is not this citizen's render`);
    }
    return readSettings(html, "popup");
  }
};

// shared/webnetes/catalog/citizens/layout-tools.ts
var FLEX_VARIANTS = ["columns", "rows", "mosaic", "slider"];
var flexboxSpecs = [
  { name: "heading", tier: "recommended", type: "text", label: "Heading", description: "Optional heading above the flexbox container." },
  { name: "items", tier: "recommended", type: "longtext", label: "Flexbox items", description: "One item per line as Title | Body | Optional CTA label -> #href." },
  { name: "direction", tier: "recommended", type: "enum", label: "Direction", options: ["row", "column", "row-reverse", "column-reverse"], description: "How items flow inside the flexbox container." },
  { name: "wrap", tier: "recommended", type: "enum", label: "Wrap items", options: ["wrap", "nowrap"], description: "Whether items wrap onto multiple lines or stay on a single line." },
  { name: "gap", tier: "recommended", type: "number", label: "Item gap", range: [0, 80], step: 2, unit: "px", description: "The gap between flex items in pixels." },
  { name: "justify", tier: "advanced", type: "enum", label: "Justify content", options: ["flex-start", "center", "flex-end", "space-between", "space-around", "space-evenly"], description: "How items distribute along the main axis." },
  { name: "alignItems", tier: "advanced", type: "enum", label: "Align items", options: ["stretch", "flex-start", "center", "flex-end", "baseline"], description: "How items align on the cross axis." },
  { name: "minItemWidth", tier: "advanced", type: "number", label: "Min item width", range: [120, 600], step: 10, unit: "px", description: "Minimum width before an item wraps onto the next line." },
  { name: "cardBg", tier: "advanced", type: "color", label: "Item background", description: "Background fill for each flex item container." },
  { name: "cardRadius", tier: "advanced", type: "number", label: "Item corners", range: [0, 32], step: 2, unit: "px", description: "Corner radius on each flex item." },
  { name: "cardPad", tier: "advanced", type: "number", label: "Item padding", range: [0, 64], step: 4, unit: "px", description: "Internal padding of each flex item." }
];
var flexbox = {
  kind: "flexbox",
  name: "Flexbox",
  category: "Layout Tools",
  variants: [...FLEX_VARIANTS],
  propSpecs: flexboxSpecs,
  defaults: () => ({
    heading: "Responsive Flexbox",
    items: "First item | Adapts smoothly across breakpoints with real flex basis and wrapping.\nSecond item | Grows and shrinks proportionally inside the container.\nThird item | Keeps consistent gaps and alignment at every viewport width.",
    direction: "row",
    wrap: "wrap",
    gap: 20,
    justify: "flex-start",
    alignItems: "stretch",
    minItemWidth: 240,
    cardBg: "rgba(0,0,0,.03)",
    cardRadius: 10,
    cardPad: 22
  }),
  render: (p, v) => {
    const variant = v ?? "columns";
    if (!FLEX_VARIANTS.includes(variant)) {
      throw new WebnetesError(`citizen "flexbox": unknown variant "${v}" (known: ${FLEX_VARIANTS.join(", ")})`);
    }
    const r = p;
    const s = {
      heading: str(r["heading"], "Responsive Flexbox"),
      items: str(r["items"], "First item | Adapts smoothly across breakpoints.\nSecond item | Grows and shrinks proportionally.\nThird item | Keeps consistent gaps."),
      direction: oneOf(r["direction"], ["row", "column", "row-reverse", "column-reverse"], variant === "rows" ? "column" : "row"),
      wrap: oneOf(r["wrap"], ["wrap", "nowrap"], variant === "slider" ? "nowrap" : "wrap"),
      gap: int(r["gap"], 20, 0, 80),
      justify: oneOf(r["justify"], ["flex-start", "center", "flex-end", "space-between", "space-around", "space-evenly"], "flex-start"),
      alignItems: oneOf(r["alignItems"], ["stretch", "flex-start", "center", "flex-end", "baseline"], "stretch"),
      minItemWidth: int(r["minItemWidth"], 240, 120, 600),
      cardBg: color(r["cardBg"], "rgba(0,0,0,.03)"),
      cardRadius: int(r["cardRadius"], 10, 0, 32),
      cardPad: int(r["cardPad"], 22, 0, 64)
    };
    const settings = encodeSettings(s);
    const parsedItems = s.items.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((line, idx) => {
      const parts = line.split("|").map((x) => x.trim());
      const title = parts[0] ?? `Item ${idx + 1}`;
      const body = parts[1] ?? "";
      const ctaRaw = parts[2] ?? "";
      let ctaHtml = "";
      if (ctaRaw) {
        const [label, href] = ctaRaw.split("->").map((x) => x.trim());
        if (label) ctaHtml = `
        <a class="flx-cta" href="${esc2(href || "#contact")}">${esc2(label)}</a>`;
      }
      const mosaicSpan = variant === "mosaic" && idx === 0 ? ` style="flex: 2 1 ${s.minItemWidth * 1.6}px"` : "";
      return `      <div class="flx-item"${mosaicSpan}>
        <h3 class="flx-title">${esc2(title)}</h3>
        ${body ? `<p class="flx-body">${mdLinks(esc2(body))}</p>` : ""}${ctaHtml}
      </div>`;
    }).join("\n");
    const variantCss = variant === "slider" ? `& .flx-track { flex-wrap: nowrap; overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 8px; } & .flx-item { flex: 0 0 min(320px, 82cqi); scroll-snap-align: start; }` : variant === "rows" ? `& .flx-track { flex-direction: column; } & .flx-item { flex: 1 1 auto; }` : `& .flx-item { flex: 1 1 ${s.minItemWidth}px; }`;
    return spine("flexbox", `.nn-flexbox {
  & .flx-head { margin: 0 0 18px; font-family: var(--display, Georgia, serif); font-weight: 400; font-size: clamp(1.35rem, 2.5vw, 1.9rem); }
  & .flx-track { display: flex; flex-direction: ${s.direction}; flex-wrap: ${s.wrap}; gap: ${s.gap}px; justify-content: ${s.justify}; align-items: ${s.alignItems}; }
  & .flx-item { background: ${s.cardBg}; border: 1px solid var(--line, rgba(0,0,0,.12)); border-radius: ${s.cardRadius}px; padding: ${s.cardPad}px; box-sizing: border-box; }
  & .flx-title { margin: 0 0 8px; font-family: var(--display, Georgia, serif); font-size: 1.12rem; font-weight: 500; }
  & .flx-body { margin: 0; font-size: .95rem; line-height: 1.65; color: var(--soft, rgba(0,0,0,.68)); }
  & .flx-cta { display: inline-block; margin-top: 12px; font-family: var(--label, system-ui, sans-serif); font-size: .78rem; letter-spacing: .08em; text-transform: uppercase; color: var(--accent, currentColor); text-decoration: none; }
  ${variantCss}
}`) + `
  <div class="flx flx-${variant}" data-nn-settings="${settings}">
    ${s.heading ? `<h2 class="flx-head">${esc2(s.heading)}</h2>
    ` : ""}<div class="flx-track">
${parsedItems}
    </div>
  </div>
${foot("flexbox")}`;
  },
  extract: (html) => {
    if (!html.includes('data-component="flexbox"')) {
      throw new WebnetesError(`citizen "flexbox" extract: the data-component="flexbox" anchor is missing \u2014 this markup is not this citizen's render`);
    }
    return readSettings(html, "flexbox");
  }
};
var STACK_VARIANTS = ["vertical", "horizontal"];
var stackSpecs = [
  { name: "orientation", tier: "recommended", type: "enum", label: "Stack direction", options: ["vertical", "horizontal"], description: "Stack items top-to-bottom (vertical) or side-by-side (horizontal)." },
  { name: "spacing", tier: "recommended", type: "number", label: "Item spacing", range: [-40, 80], step: 2, unit: "px", description: "Consistent gap between stacked elements; negative values overlap intentionally." },
  { name: "align", tier: "recommended", type: "enum", label: "Alignment", options: ["left", "center", "right", "justified"], description: "Wix Stack alignment: Left, Center, Right, or Justified." },
  { name: "items", tier: "recommended", type: "longtext", label: "Stacked elements", description: "One stacked element per line: kicker:Text, heading:Text, text:Prose, or button:Label -> #href." }
];
var stack = {
  kind: "stack",
  name: "Stack",
  category: "Layout Tools",
  variants: [...STACK_VARIANTS],
  propSpecs: stackSpecs,
  defaults: () => ({
    orientation: "vertical",
    spacing: 14,
    align: "left",
    items: "kicker:STACKED GROUP\nheading:Elements that hug and never overlap\ntext:Wix Studio's Stack keeps every child in order with exact item spacing across all screen sizes.\nbutton:Explore Stack -> #contact"
  }),
  render: (p, v) => {
    const variant = v ?? "vertical";
    if (!STACK_VARIANTS.includes(variant)) {
      throw new WebnetesError(`citizen "stack": unknown variant "${v}" (known: ${STACK_VARIANTS.join(", ")})`);
    }
    const r = p;
    const s = {
      orientation: oneOf(r["orientation"], ["vertical", "horizontal"], variant),
      spacing: int(r["spacing"], 14, -40, 80),
      align: oneOf(r["align"], ["left", "center", "right", "justified"], "left"),
      items: str(r["items"], "kicker:STACKED GROUP\nheading:Elements that hug and never overlap\ntext:Wix Studio's Stack keeps every child in order.\nbutton:Explore Stack -> #contact")
    };
    const settings = encodeSettings(s);
    const alignItems = s.align === "center" ? "center" : s.align === "right" ? "flex-end" : s.align === "justified" ? "stretch" : "flex-start";
    const textAlign = s.align === "center" ? "center" : s.align === "right" ? "right" : "left";
    const isHoriz = s.orientation === "horizontal";
    const gapVal = Math.max(0, s.spacing);
    const negMargin = s.spacing < 0 ? isHoriz ? `margin-left: ${s.spacing}px;` : `margin-top: ${s.spacing}px;` : "";
    const children = s.items.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((line) => {
      const colon = line.indexOf(":");
      const kind = colon > 0 ? line.slice(0, colon).trim().toLowerCase() : "text";
      const val = colon > 0 ? line.slice(colon + 1).trim() : line;
      if (kind === "kicker" || kind === "badge") {
        return `    <span class="stk-kicker">${esc2(val)}</span>`;
      }
      if (kind === "heading" || kind === "title") {
        return `    <h2 class="stk-heading">${esc2(val)}</h2>`;
      }
      if (kind === "button" || kind === "cta") {
        const [label, href] = val.split("->").map((x) => x.trim());
        return `    <a class="stk-btn" href="${esc2(href || "#contact")}">${esc2(label || "Learn more")}</a>`;
      }
      return `    <p class="stk-text">${mdLinks(esc2(val))}</p>`;
    }).join("\n");
    return spine("stack", `.nn-stack {
  & .stk-box { display: inline-flex; flex-direction: ${isHoriz ? "row" : "column"}; flex-wrap: ${isHoriz ? "wrap" : "nowrap"}; gap: ${gapVal}px; align-items: ${alignItems}; text-align: ${textAlign}; width: ${s.align === "justified" ? "100%" : "auto"}; max-width: 100%; }
  ${negMargin ? `& .stk-box > * + * { ${negMargin} }` : ""}
  & .stk-kicker { font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .16em; text-transform: uppercase; color: var(--accent, currentColor); }
  & .stk-heading { margin: 0; font-family: var(--display, Georgia, serif); font-size: clamp(1.3rem, 2.4vw, 1.85rem); font-weight: 400; line-height: 1.2; }
  & .stk-text { margin: 0; font-size: .98rem; line-height: 1.65; color: var(--soft, rgba(0,0,0,.72)); max-width: 62ch; }
  & .stk-btn { display: inline-flex; align-items: center; justify-content: center; padding: 10px 22px; border-radius: 999px; background: var(--accent, #116dff); color: #fff; text-decoration: none; font-family: var(--label, system-ui, sans-serif); font-size: .8rem; letter-spacing: .06em; }
}`) + `
  <div class="stk-box" data-nn-settings="${settings}">
${children}
  </div>
${foot("stack")}`;
  },
  extract: (html) => {
    if (!html.includes('data-component="stack"')) {
      throw new WebnetesError(`citizen "stack" extract: the data-component="stack" anchor is missing \u2014 this markup is not this citizen's render`);
    }
    return readSettings(html, "stack");
  }
};
var CONTAINER_VARIANTS = ["card", "strip", "glass", "split"];
var containerSpecs = [
  { name: "eyebrow", tier: "recommended", type: "text", label: "Eyebrow", description: "Small uppercase label at the top of the container." },
  { name: "heading", tier: "recommended", type: "text", label: "Heading", description: "Headline inside the container or strip." },
  { name: "body", tier: "recommended", type: "longtext", label: "Content", description: "Paragraph content inside the container." },
  { name: "ctaLabel", tier: "recommended", type: "text", label: "Button label", description: "Optional button text inside the container." },
  { name: "ctaHref", tier: "recommended", type: "text", label: "Button link", description: "Where the container button points." },
  { name: "bg", tier: "advanced", type: "color", label: "Container fill", description: "Background color or gradient for the container box." },
  { name: "radius", tier: "advanced", type: "number", label: "Corner radius", range: [0, 48], step: 2, unit: "px", description: "Corner rounding of the container." },
  { name: "pad", tier: "advanced", type: "number", label: "Inner padding", range: [12, 96], step: 4, unit: "px", description: "Padding inside the container box." }
];
var container = {
  kind: "container",
  name: "Container",
  category: "Containers",
  variants: [...CONTAINER_VARIANTS],
  propSpecs: containerSpecs,
  defaults: () => ({
    eyebrow: "CONTAINER BOX",
    heading: "A self-contained layout box",
    body: "Group headings, prose, and calls to action inside a framed container or full-width strip.",
    ctaLabel: "Get started",
    ctaHref: "#contact",
    bg: "rgba(0,0,0,.04)",
    radius: 14,
    pad: 32
  }),
  render: (p, v) => {
    const variant = v ?? "card";
    if (!CONTAINER_VARIANTS.includes(variant)) {
      throw new WebnetesError(`citizen "container": unknown variant "${v}" (known: ${CONTAINER_VARIANTS.join(", ")})`);
    }
    const r = p;
    const s = {
      eyebrow: str(r["eyebrow"], "CONTAINER BOX"),
      heading: str(r["heading"], "A self-contained layout box"),
      body: str(r["body"], "Group headings, prose, and calls to action inside a framed container or full-width strip."),
      ctaLabel: str(r["ctaLabel"], "Get started"),
      ctaHref: str(r["ctaHref"], "#contact"),
      bg: color(r["bg"], "rgba(0,0,0,.04)"),
      radius: int(r["radius"], 14, 0, 48),
      pad: int(r["pad"], 32, 12, 96)
    };
    const settings = encodeSettings(s);
    const glassCss = variant === "glass" ? "backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); box-shadow: 0 12px 32px rgba(0,0,0,.08);" : "";
    const stripCss = variant === "strip" ? "border-radius: 0; border-inline: 0;" : "";
    const splitCss = variant === "split" ? "display: grid; grid-template-columns: 1.2fr 1fr; gap: 24px; align-items: center;" : "";
    return spine("container", `.nn-container {
  & .cnt-box { background: ${s.bg}; border: 1px solid var(--line, rgba(0,0,0,.14)); border-radius: ${s.radius}px; padding: ${s.pad}px; ${glassCss} ${stripCss} ${splitCss} }
  & .cnt-eyebrow { margin: 0 0 8px; font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .14em; text-transform: uppercase; color: var(--accent, currentColor); }
  & .cnt-head { margin: 0 0 10px; font-family: var(--display, Georgia, serif); font-size: clamp(1.3rem, 2.2vw, 1.75rem); font-weight: 400; }
  & .cnt-body { margin: 0; font-size: .96rem; line-height: 1.65; color: var(--soft, rgba(0,0,0,.7)); }
  & .cnt-cta { display: inline-block; margin-top: 16px; padding: 9px 20px; border-radius: 999px; border: 1px solid var(--line, rgba(0,0,0,.22)); color: inherit; text-decoration: none; font-family: var(--label, system-ui, sans-serif); font-size: .78rem; letter-spacing: .06em; }
  @media (max-width: 750px) { & .cnt-box { grid-template-columns: 1fr; } }
}`) + `
  <div class="cnt-box cnt-${variant}" data-nn-settings="${settings}">
    <div class="cnt-main">
      ${s.eyebrow ? `<p class="cnt-eyebrow">${esc2(s.eyebrow)}</p>
      ` : ""}<h2 class="cnt-head">${esc2(s.heading)}</h2>
    </div>
    <div class="cnt-side">
      <p class="cnt-body">${mdLinks(esc2(s.body))}</p>${s.ctaLabel ? `
      <a class="cnt-cta" href="${esc2(s.ctaHref || "#")}">${esc2(s.ctaLabel)}</a>` : ""}
    </div>
  </div>
${foot("container")}`;
  },
  extract: (html) => {
    if (!html.includes('data-component="container"')) {
      throw new WebnetesError(`citizen "container" extract: the data-component="container" anchor is missing \u2014 this markup is not this citizen's render`);
    }
    return readSettings(html, "container");
  }
};
var ACCORDION_VARIANTS = ["clean", "boxed", "plus"];
var accordionSpecs = [
  { name: "heading", tier: "recommended", type: "text", label: "Heading", description: "Optional title above the accordion stack." },
  { name: "items", tier: "recommended", type: "longtext", label: "Accordion items", description: "One item per line as Title | Expandable content." },
  { name: "mode", tier: "recommended", type: "enum", label: "Expand mode", options: ["single", "multiple"], description: "Single closes other panels when one opens; Multiple allows any number open." },
  { name: "firstOpen", tier: "recommended", type: "enum", label: "First item open", options: ["on", "off"], description: "Whether the first accordion item starts expanded." },
  { name: "gap", tier: "advanced", type: "number", label: "Item gap", range: [0, 32], step: 2, unit: "px", description: "Vertical space between accordion panels." }
];
var accordion = {
  kind: "accordion",
  name: "Accordion",
  category: "Layout Tools",
  variants: [...ACCORDION_VARIANTS],
  propSpecs: accordionSpecs,
  defaults: () => ({
    heading: "Details & Specifications",
    items: "How does the layout adapt? | Every panel expands smoothly without shifting surrounding columns.\nCan visitors open multiple items? | Switch between Single and Multiple expand modes in the Inspector.\nDoes it work without JavaScript? | Yes \u2014 built on native HTML disclosure elements so the document stays king.",
    mode: "single",
    firstOpen: "on",
    gap: 10
  }),
  render: (p, v) => {
    const variant = v ?? "clean";
    if (!ACCORDION_VARIANTS.includes(variant)) {
      throw new WebnetesError(`citizen "accordion": unknown variant "${v}" (known: ${ACCORDION_VARIANTS.join(", ")})`);
    }
    const r = p;
    const s = {
      heading: str(r["heading"], "Details & Specifications"),
      items: str(r["items"], "How does the layout adapt? | Every panel expands smoothly.\nCan visitors open multiple items? | Switch between Single and Multiple modes."),
      mode: oneOf(r["mode"], ["single", "multiple"], "single"),
      firstOpen: oneOf(r["firstOpen"], ["on", "off"], "on"),
      gap: int(r["gap"], 10, 0, 32)
    };
    const settings = encodeSettings(s);
    const grp2 = "nn-acc-" + token(settings);
    const rows = s.items.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((line, i) => {
      const [q, a] = line.split("|").map((x) => x.trim());
      const nameAttr = s.mode === "single" ? ` name="${grp2}"` : "";
      const openAttr = i === 0 && s.firstOpen === "on" ? " open" : "";
      return `    <details class="acc-item"${nameAttr}${openAttr}>
      <summary class="acc-sum"><span>${esc2(q || `Section ${i + 1}`)}</span><i class="acc-icon" aria-hidden="true"></i></summary>
      <div class="acc-body"><p>${mdLinks(esc2(a || ""))}</p></div>
    </details>`;
    }).join("\n");
    const boxedCss = variant === "boxed" ? `& .acc-item { border: 1px solid var(--line, rgba(0,0,0,.15)); border-radius: 10px; padding: 0 18px; background: color-mix(in srgb, var(--paper, #fff) 65%, transparent); }` : `& .acc-item { border-bottom: 1px solid var(--line, rgba(0,0,0,.15)); }`;
    return spine("accordion", `.nn-accordion {
  & .acc-head { margin: 0 0 16px; font-family: var(--display, Georgia, serif); font-size: clamp(1.3rem, 2.3vw, 1.8rem); font-weight: 400; }
  & .acc-list { display: flex; flex-direction: column; gap: ${s.gap}px; }
  ${boxedCss}
  & .acc-sum { list-style: none; cursor: pointer; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 16px 0; font-family: var(--display, Georgia, serif); font-size: 1.06rem; }
  & .acc-sum::-webkit-details-marker { display: none; }
  & .acc-icon::before { content: "${variant === "plus" ? "+" : "\u2304"}"; font-style: normal; font-size: 1.1rem; color: var(--soft, rgba(0,0,0,.55)); transition: transform .2s; display: inline-block; }
  & .acc-item[open] .acc-icon::before { content: "${variant === "plus" ? "\u2212" : "\u2304"}"; transform: ${variant === "plus" ? "none" : "rotate(180deg)"}; }
  & .acc-body { padding: 0 0 16px; color: var(--soft, rgba(0,0,0,.7)); line-height: 1.65; font-size: .95rem; }
  & .acc-body p { margin: 0; }
}`) + `
  <div class="acc-wrap acc-${variant}" data-nn-settings="${settings}">
    ${s.heading ? `<h2 class="acc-head">${esc2(s.heading)}</h2>
    ` : ""}<div class="acc-list">
${rows}
    </div>
  </div>
${foot("accordion")}`;
  },
  extract: (html) => {
    if (!html.includes('data-component="accordion"')) {
      throw new WebnetesError(`citizen "accordion" extract: the data-component="accordion" anchor is missing \u2014 this markup is not this citizen's render`);
    }
    return readSettings(html, "accordion");
  }
};
var MSB_VARIANTS = ["states"];
var multistateSpecs = [
  { name: "states", tier: "recommended", type: "longtext", label: "States (State ID | Heading | Body)", description: "One state per line: State Name | State Heading | State Content." },
  { name: "activeState", tier: "recommended", type: "number", label: "Default state (0-based)", range: [0, 20], step: 1, description: "Which state is displayed initially (0 = first state)." },
  { name: "showSwitcher", tier: "recommended", type: "enum", label: "State switcher bar", options: ["on", "off"], description: "Show interactive state buttons so visitors or previews can switch states." },
  { name: "transition", tier: "advanced", type: "enum", label: "State transition", options: ["fade", "slide", "none"], description: "Animation when switching between states." }
];
var multistate = {
  kind: "multistate",
  name: "Multi-state Box",
  category: "Layout Tools",
  variants: [...MSB_VARIANTS],
  propSpecs: multistateSpecs,
  defaults: () => ({
    states: "state1 | Overview | The primary state of the container \u2014 ideal for default content, pricing tiers, or step 1 of an onboarding flow.\nstate2 | Details | The second state \u2014 swaps into the exact same footprint with zero layout shift.\nstate3 | Confirmation | The final state \u2014 ready for completion messages or secondary offers.",
    activeState: 0,
    showSwitcher: "on",
    transition: "fade"
  }),
  render: (p, v) => {
    if (v !== void 0 && v !== "states") {
      throw new WebnetesError(`citizen "multistate": unknown variant "${v}" (known: states)`);
    }
    const r = p;
    const s = {
      states: str(r["states"], "state1 | Overview | The primary state.\nstate2 | Details | The second state."),
      activeState: int(r["activeState"], 0, 0, 20),
      showSwitcher: oneOf(r["showSwitcher"], ["on", "off"], "on"),
      transition: oneOf(r["transition"], ["fade", "slide", "none"], "fade")
    };
    const settings = encodeSettings(s);
    const grp2 = "nn-msb-" + token(settings);
    const parsed = s.states.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((line, i) => {
      const parts = line.split("|").map((x) => x.trim());
      return {
        id: parts[0] || `state${i + 1}`,
        title: parts[1] || parts[0] || `State ${i + 1}`,
        body: parts[2] || ""
      };
    });
    const active = parsed.length ? Math.min(s.activeState, parsed.length - 1) : 0;
    const pills = parsed.map(
      (st, i) => `      <label class="msb-pill"><input type="radio" name="${grp2}"${i === active ? " checked" : ""}><span>${esc2(st.id)}</span></label>`
    ).join("\n");
    const panels = parsed.map(
      (st) => `      <div class="msb-state" data-state-id="${esc2(st.id)}">
        <h3 class="msb-title">${esc2(st.title)}</h3>
        <p class="msb-body">${mdLinks(esc2(st.body))}</p>
      </div>`
    ).join("\n");
    const showRules = parsed.map(
      (_, i) => `  & .msb:has(.msb-pill:nth-of-type(${i + 1}) input:checked) .msb-state:nth-of-type(${i + 1}) { display: block; }`
    ).join("\n");
    return spine("multistate", `.nn-multistate {
  & .msb { border: 1px solid var(--line, rgba(0,0,0,.15)); border-radius: 12px; padding: 24px; background: color-mix(in srgb, var(--paper, #fff) 75%, transparent); }
  & .msb-bar { display: ${s.showSwitcher === "on" ? "flex" : "none"}; flex-wrap: wrap; gap: 6px; margin-bottom: 16px; padding-bottom: 12px; border-bottom: 1px solid var(--line, rgba(0,0,0,.1)); }
  & .msb-pill { cursor: pointer; font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .08em; text-transform: uppercase; padding: 5px 12px; border-radius: 999px; border: 1px solid var(--line, rgba(0,0,0,.16)); }
  & .msb-pill input { position: absolute; opacity: 0; pointer-events: none; }
  & .msb-pill:has(input:checked) { background: var(--accent, #116dff); color: #fff; border-color: var(--accent, #116dff); }
  & .msb-state { display: none; }
  & .msb-title { margin: 0 0 8px; font-family: var(--display, Georgia, serif); font-size: 1.25rem; font-weight: 400; }
  & .msb-body { margin: 0; color: var(--soft, rgba(0,0,0,.7)); line-height: 1.65; }
${showRules}
}`) + `
  <div class="msb" data-nn-settings="${settings}">
    <div class="msb-bar" role="tablist" aria-label="State switcher">
${pills}
    </div>
    <div class="msb-stage">
${panels}
    </div>
  </div>
${foot("multistate")}`;
  },
  extract: (html) => {
    if (!html.includes('data-component="multistate"')) {
      throw new WebnetesError(`citizen "multistate" extract: the data-component="multistate" anchor is missing \u2014 this markup is not this citizen's render`);
    }
    return readSettings(html, "multistate");
  }
};

// shared/webnetes/catalog/citizens/wix-elements.ts
var EMBED_VARIANTS = ["html", "site", "custom"];
var embedSpecs = [
  { name: "mode", tier: "recommended", type: "enum", label: "Embed type", options: ["html", "site", "custom"], description: "Embed HTML snippet (sandboxed srcdoc), Embed an external HTTPS site URL, or render a Custom Element tag." },
  { name: "code", tier: "recommended", type: "longtext", label: "HTML snippet", description: "HTML/CSS/JS widget code rendered safely inside a sandboxed iframe." },
  { name: "siteUrl", tier: "recommended", type: "text", label: "Website address (HTTPS)", description: "External HTTPS URL when Embed type is 'site' (leave blank for offline-clean preview)." },
  { name: "tagName", tier: "advanced", type: "text", label: "Custom element tag", description: "Custom element tag name (must contain a hyphen, e.g. nn-weather-card) when mode is 'custom'." },
  { name: "title", tier: "recommended", type: "text", label: "Accessible title", description: "Screen-reader title describing the embedded widget or window." },
  { name: "height", tier: "recommended", type: "number", label: "Window height", range: [80, 1200], step: 10, unit: "px", description: "Height of the embedded frame in pixels." }
];
var embed = {
  kind: "embed",
  name: "Embed HTML",
  category: "Embed & Social",
  variants: [...EMBED_VARIANTS],
  propSpecs: embedSpecs,
  defaults: () => ({
    mode: "html",
    code: '<div style="font:14px/1.5 system-ui,sans-serif;padding:18px;border-radius:10px;background:#f5f7fb;color:#1f2430"><strong>Embedded HTML Widget</strong><p style="margin:6px 0 0;color:#5f6673">Paste any interactive HTML, booking widget, calculator, or chart snippet in the Inspector.</p></div>',
    siteUrl: "",
    tagName: "nn-custom-widget",
    title: "Embedded content",
    height: 220
  }),
  render: (p, v) => {
    const variant = v ?? "html";
    if (!EMBED_VARIANTS.includes(variant)) {
      throw new WebnetesError(`citizen "embed": unknown variant "${v}" (known: ${EMBED_VARIANTS.join(", ")})`);
    }
    const r = p;
    const s = {
      mode: oneOf(r["mode"], ["html", "site", "custom"], variant),
      code: str(r["code"], '<div style="font:14px/1.5 system-ui,sans-serif;padding:18px"><strong>Embedded HTML Widget</strong></div>'),
      siteUrl: str(r["siteUrl"], "").trim(),
      tagName: str(r["tagName"], "nn-custom-widget").trim(),
      title: str(r["title"], "Embedded content"),
      height: int(r["height"], 220, 80, 1200)
    };
    const settings = encodeSettings(s);
    const validCustomTag = /^[a-z][a-z0-9]*-[a-z0-9-]+$/.test(s.tagName) ? s.tagName : "nn-custom-widget";
    let bodyHtml = "";
    if (s.mode === "site") {
      const safeHttps = /^https:\/\/[^\s"'<>]+$/i.test(s.siteUrl) ? s.siteUrl : "";
      bodyHtml = safeHttps ? `<iframe class="emb-frame" data-nn-embed="site" src="${esc2(safeHttps)}" title="${esc2(s.title)}" sandbox="allow-scripts allow-forms allow-popups" loading="lazy"></iframe>` : `<div class="emb-placeholder"><strong>Embed a Site</strong><p>Enter an <code>https://</code> address in the Inspector to display an external site in this window.</p></div>`;
    } else if (s.mode === "custom") {
      bodyHtml = `<div class="emb-custom"><${validCustomTag} class="emb-ce">${esc2(s.title)} \u2014 Custom Element (&lt;${esc2(validCustomTag)}&gt;)</${validCustomTag}></div>`;
    } else {
      bodyHtml = `<iframe class="emb-frame" srcdoc="${esc2(s.code)}" title="${esc2(s.title)}" sandbox="allow-scripts" loading="lazy"></iframe>`;
    }
    return spine("embed", `.nn-embed {
  & .emb-wrap { border: 1px solid var(--line, rgba(0,0,0,.14)); border-radius: 10px; overflow: hidden; background: var(--paper, #fff); }
  & .emb-frame { display: block; width: 100%; height: ${s.height}px; border: 0; }
  & .emb-placeholder, & .emb-custom { min-height: ${Math.min(s.height, 180)}px; display: grid; place-content: center; text-align: center; padding: 24px; color: var(--soft, rgba(0,0,0,.68)); }
  & .emb-placeholder p { margin: 6px 0 0; font-size: .92rem; }
}`) + `
  <div class="emb-wrap emb-${variant}" data-nn-settings="${settings}">
    ${bodyHtml}
  </div>
${foot("embed")}`;
  },
  extract: (html) => {
    if (!html.includes('data-component="embed"')) {
      throw new WebnetesError(`citizen "embed" extract: the data-component="embed" anchor is missing \u2014 this markup is not this citizen's render`);
    }
    return readSettings(html, "embed");
  }
};
var LOTTIE_VARIANTS = ["pulse", "orbit", "wave"];
var lottieSpecs = [
  { name: "caption", tier: "recommended", type: "text", label: "Caption / Alt label", description: "Accessible label describing the vector motion." },
  { name: "jsonUrl", tier: "recommended", type: "text", label: "Lottie JSON path", description: "Local studio media path (assets/studio/anim.json) or leave blank for built-in vector motion." },
  { name: "loop", tier: "recommended", type: "enum", label: "Loop animation", options: ["on", "off"], description: "Repeat the vector animation continuously." },
  { name: "speed", tier: "advanced", type: "range", label: "Playback speed", range: [0.25, 3], step: 0.25, unit: "x", description: "Animation speed multiplier (1x = normal)." },
  { name: "size", tier: "recommended", type: "number", label: "Canvas size", range: [64, 480], step: 8, unit: "px", description: "Height of the vector animation stage." }
];
var lottie = {
  kind: "lottie",
  name: "Lottie",
  category: "Embed & Social",
  variants: [...LOTTIE_VARIANTS],
  propSpecs: lottieSpecs,
  defaults: () => ({
    caption: "Animated vector graphic",
    jsonUrl: "",
    loop: "on",
    speed: 1,
    size: 160
  }),
  render: (p, v) => {
    const variant = v ?? "pulse";
    if (!LOTTIE_VARIANTS.includes(variant)) {
      throw new WebnetesError(`citizen "lottie": unknown variant "${v}" (known: ${LOTTIE_VARIANTS.join(", ")})`);
    }
    const r = p;
    const speedRaw = typeof r["speed"] === "number" ? r["speed"] : Number(r["speed"] ?? 1);
    const speed = Number.isFinite(speedRaw) ? Math.max(0.25, Math.min(3, speedRaw)) : 1;
    const s = {
      caption: str(r["caption"], "Animated vector graphic"),
      jsonUrl: str(r["jsonUrl"], "").trim(),
      loop: oneOf(r["loop"], ["on", "off"], "on"),
      speed,
      size: int(r["size"], 160, 64, 480)
    };
    const settings = encodeSettings(s);
    const dur = Math.round(2.4 / s.speed * 100) / 100;
    const iter = s.loop === "on" ? "infinite" : "1";
    const svg = variant === "orbit" ? `<svg viewBox="0 0 120 120" class="lot-svg" role="img" aria-label="${esc2(s.caption)}"><circle cx="60" cy="60" r="40" fill="none" stroke="currentColor" stroke-opacity=".2" stroke-width="2"/><g class="lot-spin"><circle cx="60" cy="20" r="7" fill="var(--accent, #116dff)"/><circle cx="60" cy="100" r="5" fill="currentColor" opacity=".55"/></g><circle cx="60" cy="60" r="12" fill="var(--accent, #116dff)" opacity=".2"/></svg>` : variant === "wave" ? `<svg viewBox="0 0 160 80" class="lot-svg" role="img" aria-label="${esc2(s.caption)}"><path class="lot-wave" d="M10 40 Q 45 10, 80 40 T 150 40" fill="none" stroke="var(--accent, #116dff)" stroke-width="4" stroke-linecap="round"/><path class="lot-wave lot-w2" d="M10 52 Q 45 22, 80 52 T 150 52" fill="none" stroke="currentColor" stroke-opacity=".3" stroke-width="2.5" stroke-linecap="round"/></svg>` : `<svg viewBox="0 0 120 120" class="lot-svg" role="img" aria-label="${esc2(s.caption)}"><circle class="lot-ring" cx="60" cy="60" r="34" fill="none" stroke="var(--accent, #116dff)" stroke-width="3"/><circle class="lot-core" cx="60" cy="60" r="18" fill="var(--accent, #116dff)"/></svg>`;
    return spine("lottie", `@keyframes lot-pulse { 0%, 100% { transform: scale(.88); opacity: .75; } 50% { transform: scale(1.08); opacity: 1; } }
@keyframes lot-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
.nn-lottie {
  & .lot-stage { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 12px; }
  & .lot-svg { height: ${s.size}px; width: auto; overflow: visible; }
  & .lot-ring, & .lot-core, & .lot-wave { transform-origin: 60px 60px; animation: lot-pulse ${dur}s ease-in-out ${iter}; }
  & .lot-w2 { animation-delay: .3s; }
  & .lot-spin { transform-origin: 60px 60px; animation: lot-spin ${dur}s linear ${iter}; }
  & .lot-cap { font-family: var(--label, system-ui, sans-serif); font-size: .75rem; color: var(--soft, rgba(0,0,0,.55)); }
  @media (prefers-reduced-motion: reduce) { & .lot-ring, & .lot-core, & .lot-spin, & .lot-wave { animation: none !important; } }
}`) + `
  <div class="lot-stage lot-${variant}" data-nn-settings="${settings}"${s.jsonUrl ? ` data-lottie-src="${esc2(s.jsonUrl)}"` : ""}>
    ${svg}
    ${s.caption ? `<span class="lot-cap">${esc2(s.caption)}</span>` : ""}
  </div>
${foot("lottie")}`;
  },
  extract: (html) => {
    if (!html.includes('data-component="lottie"')) {
      throw new WebnetesError(`citizen "lottie" extract: the data-component="lottie" anchor is missing \u2014 this markup is not this citizen's render`);
    }
    return readSettings(html, "lottie");
  }
};
var SOCIAL_VARIANTS = ["minimal", "filled", "outline", "vertical"];
var socialSpecs = [
  { name: "links", tier: "recommended", type: "longtext", label: "Social links (Platform | URL)", description: "One social profile per line: Instagram | https://instagram.com/handle." },
  { name: "iconSize", tier: "recommended", type: "number", label: "Icon size", range: [16, 48], step: 2, unit: "px", description: "Diameter of each social button in pixels." },
  { name: "gap", tier: "recommended", type: "number", label: "Spacing", range: [4, 32], step: 2, unit: "px", description: "Gap between social icons." }
];
var SOCIAL_GLYPHS = {
  instagram: `<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/>`,
  whatsapp: `<path d="M20 11.5a8.5 8.5 0 0 1-12.4 7.5L4 20l1.2-3.5A8.5 8.5 0 1 1 20 11.5Z"/>`,
  linkedin: `<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 11v5M8 8v.01M12 16v-5a2 2 0 0 1 4 0v5"/>`,
  youtube: `<rect x="2" y="5" width="20" height="14" rx="4"/><polygon points="10,9 15,12 10,15"/>`,
  x: `<path d="M4 4l16 16M20 4L4 20"/>`
};
var social = {
  kind: "social",
  name: "Social Bar",
  category: "Embed & Social",
  variants: [...SOCIAL_VARIANTS],
  propSpecs: socialSpecs,
  defaults: () => ({
    links: "Instagram | https://instagram.com/\nWhatsApp | https://wa.me/\nLinkedIn | https://linkedin.com/\nYouTube | https://youtube.com/",
    iconSize: 36,
    gap: 10
  }),
  render: (p, v) => {
    const variant = v ?? "minimal";
    if (!SOCIAL_VARIANTS.includes(variant)) {
      throw new WebnetesError(`citizen "social": unknown variant "${v}" (known: ${SOCIAL_VARIANTS.join(", ")})`);
    }
    const r = p;
    const s = {
      links: str(r["links"], "Instagram | https://instagram.com/\nWhatsApp | https://wa.me/"),
      iconSize: int(r["iconSize"], 36, 16, 48),
      gap: int(r["gap"], 10, 4, 32)
    };
    const settings = encodeSettings(s);
    const items = s.links.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((line) => {
      const [nameRaw, hrefRaw] = line.split("|").map((x) => x.trim());
      const label = nameRaw || "Social";
      const href = hrefRaw || "#";
      const key = label.toLowerCase();
      const glyph = SOCIAL_GLYPHS[key] ?? `<circle cx="12" cy="12" r="8"/><path d="M8 12h8M12 8v8"/>`;
      return `    <a class="soc-btn" href="${esc2(href)}" aria-label="${esc2(label)}" title="${esc2(label)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyph}</svg></a>`;
    }).join("\n");
    const styleCss = variant === "filled" ? `& .soc-btn { background: var(--ink, #1f2430); color: var(--paper, #fff); border-radius: 50%; }` : variant === "outline" ? `& .soc-btn { border: 1px solid var(--line, rgba(0,0,0,.22)); border-radius: 50%; }` : `& .soc-btn { border-radius: 8px; }`;
    return spine("social", `.nn-social {
  & .soc-bar { display: inline-flex; flex-direction: ${variant === "vertical" ? "column" : "row"}; flex-wrap: wrap; gap: ${s.gap}px; align-items: center; }
  & .soc-btn { width: ${s.iconSize}px; height: ${s.iconSize}px; display: inline-flex; align-items: center; justify-content: center; color: inherit; text-decoration: none; transition: transform .15s, color .15s; }
  & .soc-btn:hover { transform: translateY(-2px); color: var(--accent, #116dff); }
  & .soc-btn svg { width: ${Math.round(s.iconSize * 0.52)}px; height: ${Math.round(s.iconSize * 0.52)}px; }
  ${styleCss}
}`) + `
  <div class="soc-bar soc-${variant}" data-nn-settings="${settings}">
${items}
  </div>
${foot("social")}`;
  },
  extract: (html) => {
    if (!html.includes('data-component="social"')) {
      throw new WebnetesError(`citizen "social" extract: the data-component="social" anchor is missing \u2014 this markup is not this citizen's render`);
    }
    return readSettings(html, "social");
  }
};
var SHAPE_VARIANTS = ["line", "badge", "arch", "arrow"];
var shapeSpecs = [
  { name: "label", tier: "recommended", type: "text", label: "Badge text (optional)", description: "Optional caption inside badge/seal shapes." },
  { name: "tint", tier: "recommended", type: "color", label: "Shape color", description: "Fill or stroke color for the decorative vector." },
  { name: "size", tier: "recommended", type: "number", label: "Height", range: [12, 360], step: 4, unit: "px", description: "Visual height of the shape in pixels." }
];
var shape = {
  kind: "shape",
  name: "Decorative Shape",
  category: "Decorative",
  variants: [...SHAPE_VARIANTS],
  propSpecs: shapeSpecs,
  defaults: () => ({
    label: "ESTD",
    tint: "var(--accent)",
    size: 72
  }),
  render: (p, v) => {
    const variant = v ?? "line";
    if (!SHAPE_VARIANTS.includes(variant)) {
      throw new WebnetesError(`citizen "shape": unknown variant "${v}" (known: ${SHAPE_VARIANTS.join(", ")})`);
    }
    const r = p;
    const s = {
      label: str(r["label"], "ESTD"),
      tint: color(r["tint"], "var(--accent)"),
      size: int(r["size"], 72, 12, 360)
    };
    const settings = encodeSettings(s);
    const body = variant === "badge" ? `<div class="shp-badge"><span>${esc2(s.label)}</span></div>` : variant === "arch" ? `<div class="shp-arch" aria-hidden="true"></div>` : variant === "arrow" ? `<svg class="shp-arrow" viewBox="0 0 120 32" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 16h108M98 6l14 10-14 10"/></svg>` : `<div class="shp-line" aria-hidden="true"><i></i></div>`;
    return spine("shape", `.nn-shape {
  & .shp-wrap { display: flex; align-items: center; justify-content: center; color: ${s.tint}; min-height: ${variant === "line" ? 24 : s.size}px; }
  & .shp-line { width: 100%; display: flex; align-items: center; gap: 12px; }
  & .shp-line::before, & .shp-line::after { content: ""; flex: 1; height: 1px; background: currentColor; opacity: .35; }
  & .shp-line i { width: 8px; height: 8px; transform: rotate(45deg); background: currentColor; display: block; }
  & .shp-badge { width: ${s.size}px; height: ${s.size}px; border-radius: 50%; border: 1.5px solid currentColor; display: grid; place-items: center; font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .14em; text-transform: uppercase; }
  & .shp-arch { width: ${Math.round(s.size * 0.85)}px; height: ${s.size}px; border-radius: 999px 999px 8px 8px; border: 1.5px solid currentColor; background: color-mix(in srgb, currentColor 12%, transparent); }
  & .shp-arrow { height: ${Math.min(s.size, 64)}px; width: auto; }
}`) + `
  <div class="shp-wrap shp-${variant}" data-nn-settings="${settings}">
    ${body}
  </div>
${foot("shape")}`;
  },
  extract: (html) => {
    if (!html.includes('data-component="shape"')) {
      throw new WebnetesError(`citizen "shape" extract: the data-component="shape" anchor is missing \u2014 this markup is not this citizen's render`);
    }
    return readSettings(html, "shape");
  }
};
var MENU_VARIANTS = ["horizontal", "vertical", "vertical-pills", "vertical-boxed", "inpage", "anchor"];
var menuSpecs = [
  { name: "items", tier: "recommended", type: "longtext", label: "Menu items (Label | #href)", description: "One navigation item per line: Home | #top." },
  { name: "activeIndex", tier: "recommended", type: "number", label: "Selected item (0-based)", range: [0, 20], step: 1, description: "Which item renders with the active/current-page highlight." },
  { name: "anchorId", tier: "advanced", type: "text", label: "Anchor ID (for Anchor variant)", description: "Scroll target ID on the page (e.g. pricing) so #pricing jumps straight here." },
  { name: "accentBg", tier: "advanced", type: "color", label: "Selected fill", description: "Highlight fill for the active menu item." }
];
var menu = {
  kind: "menu",
  name: "Menu & Anchor",
  category: "Menu & Search",
  variants: [...MENU_VARIANTS],
  propSpecs: menuSpecs,
  defaults: () => ({
    items: "Home | #top\nAbout | #story\nGallery | #feed\nContact | #contact",
    activeIndex: 0,
    anchorId: "section-anchor",
    accentBg: "var(--accent)"
  }),
  render: (p, v) => {
    const variant = v ?? "horizontal";
    if (!MENU_VARIANTS.includes(variant)) {
      throw new WebnetesError(`citizen "menu": unknown variant "${v}" (known: ${MENU_VARIANTS.join(", ")})`);
    }
    const r = p;
    const s = {
      items: str(r["items"], "Home | #top\nAbout | #story\nGallery | #feed\nContact | #contact"),
      activeIndex: int(r["activeIndex"], 0, 0, 20),
      anchorId: str(r["anchorId"], "section-anchor").replace(/[^a-zA-Z0-9_-]/g, "") || "section-anchor",
      accentBg: color(r["accentBg"], "var(--accent)")
    };
    const settings = encodeSettings(s);
    if (variant === "anchor") {
      return spine("menu", `.nn-menu { & .mnu-anchor { height: 2px; border-top: 1px dashed var(--line, rgba(0,0,0,.2)); position: relative; } }`) + `
  <div id="${esc2(s.anchorId)}" class="mnu-anchor" data-nn-settings="${settings}" aria-label="Anchor ${esc2(s.anchorId)}"></div>
${foot("menu")}`;
    }
    const links = s.items.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((line, i) => {
      const [lab, href] = line.split("|").map((x) => x.trim());
      const active = i === s.activeIndex ? " is-active" : "";
      return `    <a class="mnu-link${active}" href="${esc2(href || "#")}">${esc2(lab || `Link ${i + 1}`)}</a>`;
    }).join("\n");
    const isVert = variant.startsWith("vertical");
    const variantCss = variant === "vertical-pills" ? `& .mnu-nav { flex-direction: column; max-width: 240px; gap: 8px; } & .mnu-link { border-radius: 999px; padding: 10px 20px; text-align: center; background: rgba(0,0,0,.04); } & .mnu-link.is-active { background: ${s.accentBg}; color: #fff; }` : variant === "vertical-boxed" ? `& .mnu-nav { flex-direction: column; max-width: 240px; gap: 6px; } & .mnu-link { border: 1px solid var(--line, rgba(0,0,0,.22)); padding: 10px 18px; text-align: center; font-weight: 600; } & .mnu-link.is-active { background: ${s.accentBg}; color: #fff; border-color: ${s.accentBg}; }` : isVert ? `& .mnu-nav { flex-direction: column; max-width: 220px; gap: 4px; } & .mnu-link { padding: 8px 12px; border-radius: 6px; } & .mnu-link.is-active { color: ${s.accentBg}; font-weight: 600; }` : variant === "inpage" ? `& .mnu-nav { flex-direction: row; gap: 6px; padding: 6px; border-radius: 999px; border: 1px solid var(--line, rgba(0,0,0,.15)); display: inline-flex; background: var(--paper, #fff); } & .mnu-link { padding: 6px 14px; border-radius: 999px; font-size: .78rem; } & .mnu-link.is-active { background: ${s.accentBg}; color: #fff; }` : `& .mnu-nav { flex-direction: row; flex-wrap: wrap; gap: 18px; border-bottom: 1px solid var(--line, rgba(0,0,0,.14)); padding-bottom: 8px; } & .mnu-link { padding: 6px 12px; border-radius: 4px; } & .mnu-link.is-active { background: ${s.accentBg}; color: #fff; }`;
    return spine("menu", `.nn-menu {
  & .mnu-nav { display: flex; }
  & .mnu-link { text-decoration: none; color: inherit; font-family: var(--label, system-ui, sans-serif); font-size: .86rem; transition: background .15s, color .15s; }
  & .mnu-link:hover { color: var(--accent, #116dff); }
  ${variantCss}
}`) + `
  <nav class="mnu-nav mnu-${variant}" data-nn-settings="${settings}" aria-label="Menu">
${links}
  </nav>
${foot("menu")}`;
  },
  extract: (html) => {
    if (!html.includes('data-component="menu"')) {
      throw new WebnetesError(`citizen "menu" extract: the data-component="menu" anchor is missing \u2014 this markup is not this citizen's render`);
    }
    return readSettings(html, "menu");
  }
};
var TEXTFX_VARIANTS = ["collapsible", "marquee", "mask"];
var textFxSpecs = [
  { name: "lead", tier: "recommended", type: "longtext", label: "Primary / Visible text", description: "The visible text (or marquee phrase / masked display words)." },
  { name: "more", tier: "recommended", type: "longtext", label: "Expanded text (Collapsible)", description: "Additional text revealed when the visitor clicks Read more." },
  { name: "moreLabel", tier: "advanced", type: "text", label: "Expand label", description: "Label on the expand toggle (default: Read more)." },
  { name: "speed", tier: "advanced", type: "number", label: "Marquee duration (s)", range: [4, 60], step: 2, unit: "s", description: "Seconds per full marquee cycle." }
];
var textfx = {
  kind: "textfx",
  name: "Text Effects",
  category: "Basics",
  variants: [...TEXTFX_VARIANTS],
  propSpecs: textFxSpecs,
  defaults: () => ({
    lead: "Thoughtful design speaks clearly in the first sentence.",
    more: "When a visitor wants the full backstory, credentials, or methodology, collapsible text expands cleanly in place without cluttering the initial layout.",
    moreLabel: "Read more",
    speed: 18
  }),
  render: (p, v) => {
    const variant = v ?? "collapsible";
    if (!TEXTFX_VARIANTS.includes(variant)) {
      throw new WebnetesError(`citizen "textfx": unknown variant "${v}" (known: ${TEXTFX_VARIANTS.join(", ")})`);
    }
    const r = p;
    const s = {
      lead: str(r["lead"], "Thoughtful design speaks clearly in the first sentence."),
      more: str(r["more"], "When a visitor wants the full backstory, collapsible text expands cleanly in place."),
      moreLabel: str(r["moreLabel"], "Read more"),
      speed: int(r["speed"], 18, 4, 60)
    };
    const settings = encodeSettings(s);
    if (variant === "marquee") {
      const track = `<span>${esc2(s.lead)}</span><span aria-hidden="true"> \xB7 ${esc2(s.lead)} \xB7 ${esc2(s.lead)} \xB7 </span>`;
      return spine("textfx", `@keyframes tfx-scroll { from { transform: translateX(0); } to { transform: translateX(-50%); } }
.nn-textfx {
  & .tfx-marquee { overflow: hidden; white-space: nowrap; border-block: 1px solid var(--line, rgba(0,0,0,.14)); padding: 12px 0; }
  & .tfx-track { display: inline-block; font-family: var(--display, Georgia, serif); font-size: clamp(1.3rem, 3vw, 2.2rem); letter-spacing: .04em; animation: tfx-scroll ${s.speed}s linear infinite; }
  @media (prefers-reduced-motion: reduce) { & .tfx-track { animation: none; white-space: normal; } }
}`) + `
  <div class="tfx-marquee" data-nn-settings="${settings}">
    <div class="tfx-track">${track}${track}</div>
  </div>
${foot("textfx")}`;
    }
    if (variant === "mask") {
      return spine("textfx", `.nn-textfx {
  & .tfx-mask { margin: 0; font-family: var(--display, Georgia, serif); font-size: clamp(2.2rem, 6vw, 4.4rem); font-weight: 800; line-height: 1.05; background: linear-gradient(125deg, var(--accent, #116dff) 0%, #7a5cff 50%, var(--ink, #1f2430) 100%); -webkit-background-clip: text; background-clip: text; color: transparent; }
}`) + `
  <div class="tfx-mask-wrap" data-nn-settings="${settings}">
    <p class="tfx-mask">${esc2(s.lead)}</p>
  </div>
${foot("textfx")}`;
    }
    return spine("textfx", `.nn-textfx {
  & .tfx-lead { margin: 0; line-height: 1.68; }
  & .tfx-details { margin-top: 8px; }
  & .tfx-details summary { cursor: pointer; font-family: var(--label, system-ui, sans-serif); font-size: .8rem; letter-spacing: .08em; text-transform: uppercase; color: var(--accent, #116dff); list-style: none; }
  & .tfx-details summary::-webkit-details-marker { display: none; }
  & .tfx-more { margin: 10px 0 0; line-height: 1.68; color: var(--soft, rgba(0,0,0,.72)); }
}`) + `
  <div class="tfx-collapse" data-nn-settings="${settings}">
    <p class="tfx-lead">${mdLinks(esc2(s.lead))}</p>
    <details class="tfx-details">
      <summary>${esc2(s.moreLabel)}</summary>
      <p class="tfx-more">${mdLinks(esc2(s.more))}</p>
    </details>
  </div>
${foot("textfx")}`;
  },
  extract: (html) => {
    if (!html.includes('data-component="textfx"')) {
      throw new WebnetesError(`citizen "textfx" extract: the data-component="textfx" anchor is missing \u2014 this markup is not this citizen's render`);
    }
    return readSettings(html, "textfx");
  }
};

// shared/webnetes/catalog/registry.ts
var BY_KIND = new Map(
  [navbar, hero, proof, story, ledger, faq, testimonials, pricing, cards, cta, feed, contact, footer, image, text, button, box, textInput, dropdown, slider, toggle, checkbox, rating, textArea, numberInput, radioGroup, dateInput, fileUpload, searchInput, checksGroup, timeInput, multiSelect, tagsInput, captcha, autoComplete, signatureInput, addressInput, richTextInput, repeater, grid, video, map, table, tabs, popup, flexbox, stack, container, accordion, multistate, embed, lottie, social, shape, menu, textfx, canon].map((c) => [c.kind, c])
);
function citizen(kind) {
  const c = BY_KIND.get(kind);
  if (!c) throw new Error(`catalog: no citizen named "${kind}" \u2014 the known kinds are: ${citizenKinds().join(", ")}`);
  return c;
}
function citizenKinds() {
  return [...BY_KIND.keys()];
}

// shared/webnetes/seo.ts
var xmlEsc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
var baseUrl = (pageUrl) => pageUrl.endsWith("/") ? pageUrl : pageUrl + "/";
var norm = (u) => u.replace(/\/+$/, "");
var dirOf = (pageUrl) => {
  if (pageUrl.endsWith("/")) return pageUrl;
  const slash = pageUrl.lastIndexOf("/");
  return slash > pageUrl.indexOf("://") + 2 ? pageUrl.slice(0, slash + 1) : baseUrl(pageUrl);
};
function resolveImage(base, src) {
  if (/^https?:\/\//i.test(src)) return src;
  return base + src.replace(/^\.?\//, "");
}
function pageImages(model, base) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const sections of Object.values(model.slots)) {
    for (const sec of sections ?? []) {
      if (sec.hidden || sec.kind !== "image") continue;
      const src = String(sec.props.src ?? "").trim();
      if (!src) continue;
      const loc = resolveImage(base, src);
      if (!seen.has(loc)) {
        seen.add(loc);
        out.push(loc);
      }
    }
  }
  return out;
}
function sitemapEntryFor(model, pageUrl, lastmod) {
  if (model.seo?.index === false) return null;
  const canonical = model.seo?.canonical;
  if (canonical && norm(canonical) !== norm(pageUrl)) return null;
  const images = pageImages(model, dirOf(pageUrl));
  return { loc: pageUrl, ...lastmod ? { lastmod } : {}, ...images.length ? { images } : {} };
}
function sitemapIndex(entries) {
  const lines2 = entries.map(
    (e) => `  <sitemap><loc>${xmlEsc(e.loc)}</loc>${e.lastmod ? `<lastmod>${xmlEsc(e.lastmod)}</lastmod>` : ""}</sitemap>`
  );
  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${lines2.join("\n")}
</sitemapindex>
`;
}
function pagesSitemap(entries) {
  const lines2 = entries.map((e) => {
    const images = (e.images ?? []).map((src) => `<image:image><image:loc>${xmlEsc(src)}</image:loc></image:image>`).join("");
    return `  <url><loc>${xmlEsc(e.loc)}</loc>${e.lastmod ? `<lastmod>${xmlEsc(e.lastmod)}</lastmod>` : ""}${images}</url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${lines2.join("\n")}
</urlset>
`;
}
function robotsTxt(indexUrl) {
  return `User-agent: *
Allow: /

Sitemap: ${indexUrl}
`;
}
function siteSitemapEntries(pages) {
  const out = [];
  for (const page of pages) {
    const entry = sitemapEntryFor(page.model, page.pageUrl, page.lastmod);
    if (entry) out.push(entry);
  }
  return out;
}
function latestLastmod(pages) {
  let latest;
  for (const page of pages) {
    if (page.lastmod && (!latest || page.lastmod > latest)) latest = page.lastmod;
  }
  return latest;
}
function siteSeoFilesFor(pages, siteUrl) {
  const base = baseUrl(siteUrl);
  const lastmod = latestLastmod(pages);
  return {
    index: sitemapIndex([{ loc: base + "pages-sitemap.xml", ...lastmod ? { lastmod } : {} }]),
    pages: pagesSitemap(siteSitemapEntries(pages)),
    robots: robotsTxt(base + "sitemap.xml")
  };
}
function isoDate(ms) {
  return new Date(ms).toISOString().slice(0, 10);
}
function withDefaultCanonical(model, pageUrl) {
  return { ...model, seo: { ...model.seo ?? {}, canonical: model.seo?.canonical ?? pageUrl } };
}

// shared/webnetes/laws.ts
var vi = (law, message) => ({ law, message });
function validateHeaderLaw(html) {
  const out = [];
  const body = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1] ?? "";
  if (!body) return out;
  const headerOpen = body.match(/<header[\s>]/i);
  if (!headerOpen) return out;
  let head = body.slice(0, headerOpen.index ?? 0);
  head = head.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "").replace(/<!--[\s\S]*?-->/g, "");
  head = head.replace(/<a class="skip-link"[\s\S]*?<\/a>/i, "");
  const visible = head.replace(/<[^>]+>/g, "").trim();
  if (visible.length > 0) {
    out.push(vi("header", `visible content precedes the header in the body: ${visible.slice(0, 60)}`));
  }
  const openTag = body.slice(headerOpen.index ?? 0).match(/<header[^>]*>/i)?.[0] ?? "";
  if (/\sstyle="[^"]*(max-)?width\s*:/i.test(openTag)) {
    out.push(vi("header", "the header carries an inline width constraint \u2014 its width is grammar, not style"));
  }
  return out;
}
function validateDocumentKing(html) {
  const out = [];
  const staticHtml = html.replace(/<script[\s\S]*?<\/script>/gi, "");
  if (!/<h1[\s>]/i.test(staticHtml)) {
    out.push(vi("document-king", "no h1 in the static markup \u2014 the name of the page is injected by script"));
  }
  if (!/<a\s[^>]*href="#[^"]+"/i.test(staticHtml)) {
    out.push(vi("document-king", "no in-page link in the static markup \u2014 navigation depends on script"));
  }
  if ((staticHtml.match(/<p[\s>]/gi) ?? []).length === 0) {
    out.push(vi("document-king", "no prose in the static markup \u2014 the meaning is borrowed from script"));
  }
  return out;
}
function validateSingleH1(html) {
  const n = (html.match(/<h1[\s>]/gi) ?? []).length;
  if (n === 1) return [];
  return [vi("single-h1", `a page announces itself once; found ${n}`)];
}
function validateContainerContract(html, css2) {
  const out = [];
  const raw = css2 ?? [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1] ?? "").join("\n");
  const sheet = raw.replace(/@layer\s+[a-z0-9-]+\s*\{/gi, "");
  const markers = [...html.matchAll(/data-component="([a-z0-9-]+)"/gi)].map((m) => m[1] ?? "");
  for (const name of new Set(markers)) {
    const elementRe = new RegExp(`<[^>]*data-component="${name}"[^>]*>`, "i");
    const el = html.match(elementRe)?.[0] ?? "";
    const id = el.match(/\bid="([^"]+)"/i)?.[1] ?? "";
    const classes = (el.match(/\bclass="([^"]+)"/i)?.[1] ?? "").split(/\s+/).filter(Boolean);
    const hasContainerType = /container-type\s*:\s*inline-size/.test(sheet);
    if (!hasContainerType) {
      out.push(vi("container", `component "${name}" has no container-type: inline-size anywhere in the stylesheet`));
      continue;
    }
    const referenced = [...sheet.matchAll(/([^{}]+)\{[^}]*container-type[^}]*\}/g)].some((m) => {
      const selector = m[1] ?? "";
      return selector.includes(`data-component="${name}"`) || id && selector.includes(`#${id}`) || classes.some((c) => selector.includes(`.${c}`));
    });
    if (!referenced) {
      out.push(vi("container", `component "${name}" is not covered by a container-type rule`));
    }
  }
  return out;
}
var ALLOWED_EXTERNAL = ["https://wa.me/", "https://www.instagram.com/", "https://instagram.com/"];
function validateOffline(html) {
  const out = [];
  for (const m of html.matchAll(/\b(?:src|href)="(https?:\/\/[^"]+)"/gi)) {
    const url = m[1] ?? "";
    const tagStart = Math.max(html.lastIndexOf("<a ", m.index ?? 0), html.lastIndexOf("<a	", m.index ?? 0));
    const tagEnd = html.indexOf(">", m.index ?? 0);
    const inAnchor = tagStart !== -1 && tagEnd !== -1 && html.slice(tagStart, tagEnd).startsWith("<a ");
    if (inAnchor) continue;
    if (ALLOWED_EXTERNAL.some((a) => url.startsWith(a))) continue;
    const open = html.lastIndexOf("<", m.index ?? 0);
    const tagName = open === -1 ? "" : (/^<([a-z0-9]+)/i.exec(html.slice(open))?.[1] ?? "").toLowerCase();
    if (tagName === "iframe") {
      try {
        if (isVideoEmbedHost(new URL(url).hostname)) continue;
      } catch {
      }
      if (isMapEmbedUrl(url)) continue;
      const tagClose = html.indexOf(">", m.index ?? 0);
      if (open !== -1 && tagClose !== -1 && html.slice(open, tagClose).includes('data-nn-embed="site"')) continue;
    }
    out.push(vi("offline", `external subresource: ${url.slice(0, 80)}`));
  }
  return out;
}
function checkByteLaw(html, extract, apply) {
  try {
    const content = extract(html);
    const out = apply(html, content);
    if (out === html) return [];
    return [vi("byte", "apply(extract(html)) drifted from html \u2014 the incision is not surgical")];
  } catch (e) {
    return [vi("byte", `the round trip threw: ${String(e).slice(0, 90)}`)];
  }
}
var LAW_VALIDATORS = {
  "header": {
    statute: { id: "header", name: "The Header Stands Full Width", statement: "The header, if present, stands at the top of the body and takes the full width of the screen; its height is free, its width is grammar.", severity: "reject" },
    validate: (html) => validateHeaderLaw(html),
    checks: 2
  },
  "document-king": {
    statute: { id: "document-king", name: "The Document Stays King", statement: "No script is ever required for a page to render its meaning; the static markup carries the name, the voice, the way in.", severity: "reject" },
    validate: (html) => validateDocumentKing(html),
    checks: 3
  },
  "byte": {
    statute: { id: "byte", name: "The Byte Law", statement: "An edit that changes nothing writes nothing, and every edit proves its own incision: apply(extract(html)) is html, byte for byte.", severity: "reject" },
    validate: (html, opts) => checkByteLaw(html, opts.byte.extract, opts.byte.apply),
    checks: 1,
    when: (opts) => !!opts.byte
  },
  "single-h1": {
    statute: { id: "single-h1", name: "One Announcement", statement: "A page announces itself exactly once \u2014 one h1, no more, no fewer.", severity: "reject" },
    validate: (html) => validateSingleH1(html),
    checks: 1
  },
  "container": {
    statute: { id: "container", name: "Every Component Is a Container", statement: "Every declared component declares container-type: inline-size \u2014 the pot before the weather.", severity: "reject" },
    validate: (html, opts) => validateContainerContract(html, opts.css),
    checks: 1
  },
  "offline": {
    statute: { id: "offline", name: "The Offline Law", statement: "No external subresources; a page's meaning survives an airplane. WhatsApp and Instagram profile links are channels, not subresources.", severity: "reject" },
    validate: (html) => validateOffline(html),
    checks: 2
  },
  "laws-over-taste": {
    statute: { id: "laws-over-taste", name: "Laws Override Taste", statement: "The laws reject; taste merely colors. Everything not forbidden is allowed, and the forbidden is small, argued, and tested.", severity: "reject" },
    validate: () => [],
    checks: 0
  }
};
var LAWS = Object.values(LAW_VALIDATORS).map((v) => v.statute);
var LAW_BOOK = Object.values(LAW_VALIDATORS).map((v) => ({
  id: v.statute.id,
  name: v.statute.name,
  statement: v.statute.statement
}));
function runAllLaws(html, opts = {}) {
  const violations = [];
  let checks = 0;
  for (const statute of LAWS) {
    const v = LAW_VALIDATORS[statute.id];
    if (v.when && !v.when(opts)) continue;
    checks += v.checks;
    violations.push(...v.validate(html, opts));
  }
  return { ok: violations.length === 0, violations, checks };
}

// shared/parse.ts
var ParseError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "ParseError";
  }
};
function isObj(x) {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}
function reqObj(x, what) {
  if (!isObj(x)) throw new ParseError(`${what}: expected an object, got ${describe(x)}`);
  return x;
}
function describe(x) {
  if (x === null) return "null";
  if (Array.isArray(x)) return "an array";
  return typeof x;
}
function stringOf(x, what, b = {}) {
  if (typeof x !== "string") throw new ParseError(`${what}: expected a string, got ${describe(x)}`);
  if (b.max !== void 0 && x.length > b.max) throw new ParseError(`${what}: longer than ${b.max} characters`);
  if (b.pattern !== void 0 && !b.pattern.test(x)) throw new ParseError(`${what}: malformed`);
  return x;
}
function boolOf(x, what) {
  if (typeof x !== "boolean") throw new ParseError(`${what}: expected a boolean, got ${describe(x)}`);
  return x;
}
function arrayOf(x, what) {
  if (!Array.isArray(x)) throw new ParseError(`${what}: expected an array, got ${describe(x)}`);
  return x;
}
function reqString(o, k, b = {}) {
  return stringOf(o[k], k, b);
}
function optString(o, k, b = {}) {
  return o[k] === void 0 ? void 0 : stringOf(o[k], k, b);
}

// shared/webnetes/layout/validate.ts
var PAGE_LAYOUTS = [
  "single",
  "with-left-sidebar",
  "with-right-sidebar",
  "both-sidebars"
];
var cssLenV = (v, path, max) => {
  if (typeof v === "number") {
    if (!Number.isFinite(v) || v < 0 || v > max) throw new TypeError(`${path}: expected 0-${max}`);
    return v;
  }
  const s = stringOf(v, path, { max: 48 });
  if (!/^(-?\d*\.?\d+(px|%|rem|em|vw|vh|cqi|fr)|auto|max-content|min-content|fit-content|calc\([0-9a-zA-Z.%+\-*/ ()]+\))$/.test(s)) {
    throw new TypeError(`${path}: expected a number or a CSS length (px/%/rem/em/vw/vh/auto/max-content/calc)`);
  }
  return s;
};
var quadV = (v, path, max, keys = ["t", "r", "b", "l"]) => {
  const o = reqObj(v, path);
  const out = {};
  for (const k of keys) {
    if (o[k] !== void 0) out[k] = cssLenV(o[k], `${path}.${k}`, max);
  }
  return out;
};
var COLOR_RE2 = /^(#[0-9a-fA-F]{3,8}|var\(--[a-z0-9-]+\)|[a-z][a-z0-9 ,().%\/#-]*)$/i;
var colorV = (v, path) => {
  const cs = stringOf(v, path, { max: 200 });
  if (!COLOR_RE2.test(cs)) throw new TypeError(`${path}: expected a color, a var, or a gradient`);
  return cs;
};
var enumV = (v, path, opts, max = 12) => {
  const s = stringOf(v, path, { max });
  if (!opts.includes(s)) throw new TypeError(`${path}: expected ${opts.join("|")}`);
  return s;
};
var FX_EASINGS = ["linear", "ease", "ease-in", "ease-out", "ease-in-out"];
var FX_ENTRANCE = ["rise", "fade", "zoom", "slide", "spin", "flip", "expand", "shrink"];
var FX_INTERACTION = ["expand", "shrink", "skew", "rotate", "move", "twist", "fade", "appear", "color"];
var FX_SCROLL_PRESET = ["rise", "fade", "zoom", "slide"];
var FX_LOOP = ["pulse", "float", "sway", "spin", "bounce", "shake", "fade"];
var fxNumV = (v, path, lo, hi) => {
  if (typeof v !== "number" || !Number.isFinite(v) || v < lo || v > hi) throw new TypeError(`${path}: expected ${lo}-${hi}`);
  return v;
};
var fxTargetV = (v, path) => {
  const s = stringOf(v, path, { max: 60 });
  if (s !== "self" && !/^\.[A-Za-z][A-Za-z0-9_-]*$/.test(s)) throw new TypeError(`${path}: expected "self" or a single class selector (.name)`);
  return s;
};
var fxInteractionV = (v, path, allowToggle) => {
  const o = reqObj(v, path);
  const out = { preset: enumV(o["preset"], `${path}.preset`, FX_INTERACTION) };
  if (o["trigger"] !== void 0) out["trigger"] = enumV(o["trigger"], `${path}.trigger`, allowToggle ? ["start", "reset", "toggle"] : ["start", "reset"]);
  if (o["target"] !== void 0) out["target"] = fxTargetV(o["target"], `${path}.target`);
  if (o["direction"] !== void 0) out["direction"] = fxNumV(o["direction"], `${path}.direction`, -360, 360);
  if (o["duration"] !== void 0) out["duration"] = fxNumV(o["duration"], `${path}.duration`, 0, 20);
  if (o["delay"] !== void 0) out["delay"] = fxNumV(o["delay"], `${path}.delay`, 0, 20);
  if (o["easing"] !== void 0) out["easing"] = enumV(o["easing"], `${path}.easing`, FX_EASINGS);
  if (o["scale"] !== void 0) out["scale"] = fxNumV(o["scale"], `${path}.scale`, 0, 400);
  if (o["angle"] !== void 0) out["angle"] = fxNumV(o["angle"], `${path}.angle`, -360, 360);
  if (o["distance"] !== void 0) out["distance"] = fxNumV(o["distance"], `${path}.distance`, 0, 2e3);
  return out;
};
var fxEntranceV = (v, path) => {
  if (typeof v === "string") return { preset: enumV(v, path, FX_ENTRANCE) };
  const o = reqObj(v, path);
  const out = { preset: enumV(o["preset"], `${path}.preset`, FX_ENTRANCE) };
  if (o["direction"] !== void 0) out["direction"] = fxNumV(o["direction"], `${path}.direction`, -360, 360);
  if (o["duration"] !== void 0) out["duration"] = fxNumV(o["duration"], `${path}.duration`, 0, 20);
  if (o["delay"] !== void 0) out["delay"] = fxNumV(o["delay"], `${path}.delay`, 0, 20);
  if (o["easing"] !== void 0) out["easing"] = enumV(o["easing"], `${path}.easing`, FX_EASINGS);
  return out;
};
var fxLoopV = (v, path) => {
  const o = reqObj(v, path);
  const out = { preset: enumV(o["preset"], `${path}.preset`, FX_LOOP) };
  if (o["direction"] !== void 0) out["direction"] = fxNumV(o["direction"], `${path}.direction`, -360, 360);
  if (o["intensity"] !== void 0) out["intensity"] = fxNumV(o["intensity"], `${path}.intensity`, 0, 200);
  if (o["duration"] !== void 0) out["duration"] = fxNumV(o["duration"], `${path}.duration`, 0.1, 20);
  if (o["repeatDelay"] !== void 0) out["repeatDelay"] = fxNumV(o["repeatDelay"], `${path}.repeatDelay`, 0, 20);
  if (o["easing"] !== void 0) out["easing"] = enumV(o["easing"], `${path}.easing`, FX_EASINGS);
  return out;
};
var fxRevealV = (v, path) => {
  if (v === true) return true;
  const o = reqObj(v, path);
  const out = {};
  if (o["type"] !== void 0) out["type"] = enumV(o["type"], `${path}.type`, ["in", "out"]);
  if (o["preset"] !== void 0) out["preset"] = enumV(o["preset"], `${path}.preset`, FX_SCROLL_PRESET);
  if (o["direction"] !== void 0) out["direction"] = fxNumV(o["direction"], `${path}.direction`, -360, 360);
  if (o["scale"] !== void 0) out["scale"] = fxNumV(o["scale"], `${path}.scale`, 0, 400);
  if (o["distance"] !== void 0) out["distance"] = fxNumV(o["distance"], `${path}.distance`, 0, 2e3);
  if (o["duration"] !== void 0) out["duration"] = fxNumV(o["duration"], `${path}.duration`, 0, 20);
  if (o["delay"] !== void 0) out["delay"] = fxNumV(o["delay"], `${path}.delay`, 0, 20);
  if (o["easing"] !== void 0) out["easing"] = enumV(o["easing"], `${path}.easing`, FX_EASINGS);
  if (o["area"] !== void 0) {
    const a = arrayOf(o["area"], `${path}.area`);
    if (a.length !== 2) throw new TypeError(`${path}.area: expected [from, to]`);
    const from = fxNumV(a[0], `${path}.area[0]`, 0, 100);
    const to = fxNumV(a[1], `${path}.area[1]`, 0, 100);
    if (from > to) throw new TypeError(`${path}.area: expected from \u2264 to`);
    out["area"] = [from, to];
  }
  return out;
};
var shadowV = (v, path) => {
  const o = reqObj(v, path);
  const out = {};
  const n = (k, lo, hi) => {
    const x = o[k];
    if (x !== void 0) {
      if (typeof x !== "number" || !Number.isFinite(x) || x < lo || x > hi) throw new TypeError(`${path}.${k}: expected ${lo}-${hi}`);
      out[k] = x;
    }
  };
  n("x", -200, 200);
  n("y", -200, 200);
  n("blur", 0, 300);
  n("spread", -100, 200);
  if (o["color"] !== void 0) out["color"] = colorV(o["color"], `${path}.color`);
  return out;
};
var VIDEO_ADDRESS_MAX = 2e3;
function videoPropsV(props, path) {
  const raw = props["url"];
  if (raw === void 0) return;
  if (typeof raw !== "string") throw new TypeError(`${path}.url: expected a video web address string`);
  if (raw.length > VIDEO_ADDRESS_MAX) {
    throw new TypeError(`${path}.url: over ${VIDEO_ADDRESS_MAX} characters`);
  }
  if (raw.trim() !== "" && !parseVideoAddress(raw)) {
    throw new TypeError(
      `${path}.url: expected a YouTube, Vimeo, Facebook or Dailymotion video address`
    );
  }
}
var MAP_EMBED_MAX2 = 4e3;
function mapPropsV(props, path) {
  const raw = props["embed"];
  if (raw === void 0) return;
  if (typeof raw !== "string") throw new TypeError(`${path}.embed: expected the Google Maps embed address as a string`);
  if (raw.length > MAP_EMBED_MAX2) {
    throw new TypeError(`${path}.embed: over ${MAP_EMBED_MAX2} characters`);
  }
  if (raw.trim() !== "" && !parseMapEmbed(raw)) {
    throw new TypeError(
      `${path}.embed: expected a Google Maps "Share \u2192 Embed a map" address (https://www.google.com/maps/embed?pb=\u2026)`
    );
  }
}
function parseSlots(x, knownBpIds) {
  const slots = reqObj(x, "slots");
  for (const key of Object.keys(slots)) {
    if (!SLOT_IDS.some((s) => s === key)) {
      throw new TypeError(`slots.${key}: unknown slot id (expected one of ${SLOT_IDS.join(" | ")})`);
    }
  }
  const out = {};
  for (const id of SLOT_IDS) {
    const raw = slots[id];
    if (raw === void 0) continue;
    out[id] = arrayOf(raw, `slots.${id}`).map((rawSection, i) => {
      const sec = reqObj(rawSection, `slots.${id}[${i}]`);
      const kind = stringOf(sec["kind"], `slots.${id}[${i}].kind`, { max: 60 });
      const variant = sec["variant"] === void 0 ? void 0 : stringOf(sec["variant"], `slots.${id}[${i}].variant`, { max: 40 });
      const props = reqObj(sec["props"], `slots.${id}[${i}].props`);
      if (kind === "canon") {
        if (variant !== void 0 && variant !== "component") throw new TypeError(`slots.${id}[${i}].variant: expected component`);
        if (sec["bind"] !== void 0) throw new TypeError(`slots.${id}[${i}].bind: Canon source cannot be collection-bound`);
        canonInstanceFromRaw(props["instance"], `slots.${id}[${i}].props.instance`);
      }
      if (kind === "video") videoPropsV(props, `slots.${id}[${i}].props`);
      if (kind === "map") mapPropsV(props, `slots.${id}[${i}].props`);
      const section = { kind, props };
      if (variant !== void 0) section["variant"] = variant;
      const sid = sec["id"] === void 0 ? void 0 : stringOf(sec["id"], `slots.${id}[${i}].id`, { max: 60 });
      if (sid !== void 0) section["id"] = sid;
      const label = sec["label"] === void 0 ? void 0 : stringOf(sec["label"], `slots.${id}[${i}].label`, { max: 200 });
      if (label !== void 0) section["label"] = label;
      const hidden = sec["hidden"];
      if (hidden !== void 0) {
        if (hidden !== true) throw new TypeError(`slots.${id}[${i}].hidden: expected true when present`);
        section["hidden"] = true;
      }
      const locked = sec["locked"];
      if (locked !== void 0) {
        if (locked !== true) throw new TypeError(`slots.${id}[${i}].locked: expected true when present`);
        section["locked"] = true;
      }
      const size = sec["size"];
      if (size !== void 0) {
        const so2 = reqObj(size, `slots.${id}[${i}].size`);
        const outS = {};
        for (const k of ["w", "h"]) {
          const n = so2[k];
          if (n !== void 0) {
            if (typeof n !== "number" || !Number.isFinite(n) || n < 120 || n > 5e3) throw new TypeError(`slots.${id}[${i}].size.${k}: expected 120-5000`);
            outS[k] = n;
          }
        }
        if (Object.keys(outS).length) section["size"] = outS;
      }
      const posRaw = sec["pos"];
      if (posRaw !== void 0) {
        const po = reqObj(posRaw, `slots.${id}[${i}].pos`);
        const px = po["x"], py = po["y"];
        const sane = (n) => typeof n === "number" && Number.isFinite(n) && Math.abs(n) <= 4e3;
        if (!sane(px) || !sane(py)) throw new TypeError(`slots.${id}[${i}].pos: expected x/y within \xB14000`);
        section["pos"] = { x: px, y: py };
      }
      const gridRaw = sec["grid"];
      if (gridRaw !== void 0) {
        const go = reqObj(gridRaw, `slots.${id}[${i}].grid`);
        const outG = {};
        const gi = (n, lo, hi, name) => {
          if (n === void 0) return;
          if (typeof n !== "number" || !Number.isInteger(n) || n < lo || n > hi) throw new TypeError(`slots.${id}[${i}].grid.${name}: expected ${lo}-${hi}`);
          outG[name] = n;
        };
        gi(go["c"], 1, 12, "c");
        gi(go["span"], 1, 12, "span");
        gi(go["r"], 1, 200, "r");
        gi(go["rspan"], 1, 200, "rspan");
        if (Object.keys(outG).length) section["grid"] = outG;
      }
      const style = sec["style"];
      if (style !== void 0) {
        const so = reqObj(style, `slots.${id}[${i}].style`);
        const out2 = {};
        const ALIGN = ["left", "center", "right"];
        if (so["align"] !== void 0) {
          const a = stringOf(so["align"], `slots.${id}[${i}].style.align`, { max: 6 });
          if (!ALIGN.includes(a)) throw new TypeError(`slots.${id}[${i}].style.align: expected left|center|right`);
          out2["align"] = a;
        }
        if (so["ts"] !== void 0) {
          out2["ts"] = stringOf(so["ts"], `slots.${id}[${i}].style.ts`, { max: 60 });
        }
        if (so["dock"] !== void 0) {
          const dk = stringOf(so["dock"], `slots.${id}[${i}].style.dock`, { max: 6 });
          if (!["left", "center", "right"].includes(dk)) throw new TypeError(`slots.${id}[${i}].style.dock: expected left|center|right`);
          out2["dock"] = dk;
        }
        if (so["stretch"] !== void 0) {
          if (so["stretch"] !== true) throw new TypeError(`slots.${id}[${i}].style.stretch: expected true when present`);
          out2["stretch"] = true;
        }
        if (so["absolutized"] !== void 0) {
          if (so["absolutized"] !== true) throw new TypeError(`slots.${id}[${i}].style.absolutized: expected true when present`);
          out2["absolutized"] = true;
        }
        if (so["fx"] !== void 0) {
          const fxPath = `slots.${id}[${i}].style.fx`;
          const fxo = reqObj(so["fx"], fxPath);
          const outFx = {};
          if (fxo["entrance"] !== void 0) outFx["entrance"] = fxEntranceV(fxo["entrance"], `${fxPath}.entrance`);
          if (fxo["hover"] !== void 0) outFx["hover"] = fxInteractionV(fxo["hover"], `${fxPath}.hover`, false);
          if (fxo["click"] !== void 0) outFx["click"] = fxInteractionV(fxo["click"], `${fxPath}.click`, true);
          if (fxo["reveal"] !== void 0) outFx["reveal"] = fxRevealV(fxo["reveal"], `${fxPath}.reveal`);
          if (fxo["loop"] !== void 0) outFx["loop"] = fxLoopV(fxo["loop"], `${fxPath}.loop`);
          if (Object.keys(outFx).length) out2["fx"] = outFx;
        }
        if (so["padSides"] !== void 0) {
          const ps = quadV(so["padSides"], `slots.${id}[${i}].style.padSides`, 400);
          if (Object.keys(ps).length) out2["padSides"] = ps;
        }
        for (const [k, max] of [["width", 2e3], ["fontSize", 200], ["fontWeight", 900]]) {
          const v = so[k];
          if (v !== void 0) {
            if (typeof v !== "number" || !Number.isFinite(v) || v <= 0 || v > max) throw new TypeError(`slots.${id}[${i}].style.${k}: expected a sane positive number`);
            out2[k] = v;
          }
        }
        if (so["pad"] !== void 0) out2["pad"] = cssLenV(so["pad"], `slots.${id}[${i}].style.pad`, 400);
        if (so["valign"] !== void 0) out2["valign"] = enumV(so["valign"], `slots.${id}[${i}].style.valign`, ["top", "center", "bottom"]);
        for (const k of ["textColor", "bg", "borderColor"]) {
          const v = so[k];
          if (v !== void 0) out2[k] = colorV(v, `slots.${id}[${i}].style.${k}`);
        }
        const z = so["z"];
        if (z !== void 0) {
          if (typeof z !== "number" || !Number.isInteger(z) || z < 0 || z > 999) throw new TypeError(`slots.${id}[${i}].style.z: expected an integer 0-999`);
          out2["z"] = z;
        }
        if (so["margin"] !== void 0) out2["margin"] = cssLenV(so["margin"], `slots.${id}[${i}].style.margin`, 400);
        if (so["marginSides"] !== void 0) {
          const ms = quadV(so["marginSides"], `slots.${id}[${i}].style.marginSides`, 400);
          if (Object.keys(ms).length) out2["marginSides"] = ms;
        }
        for (const [k, max] of [["borderWidth", 40], ["radius", 200], ["shadowBlur", 100]]) {
          const v = so[k];
          if (v !== void 0) {
            if (typeof v !== "number" || !Number.isFinite(v) || v < 0 || v > max) throw new TypeError(`slots.${id}[${i}].style.${k}: expected a sane number`);
            out2[k] = v;
          }
        }
        if (so["borderSides"] !== void 0) {
          const bs = quadV(so["borderSides"], `slots.${id}[${i}].style.borderSides`, 40);
          if (Object.keys(bs).length) out2["borderSides"] = bs;
        }
        if (so["borderStyle"] !== void 0) out2["borderStyle"] = enumV(so["borderStyle"], `slots.${id}[${i}].style.borderStyle`, ["solid", "dashed", "dotted", "none"]);
        if (so["radiusCorners"] !== void 0) {
          const rc = quadV(so["radiusCorners"], `slots.${id}[${i}].style.radiusCorners`, 200, ["tl", "tr", "br", "bl"]);
          if (Object.keys(rc).length) out2["radiusCorners"] = rc;
        }
        if (so["shadow"] !== void 0) {
          const sh = shadowV(so["shadow"], `slots.${id}[${i}].style.shadow`);
          if (Object.keys(sh).length) out2["shadow"] = sh;
        }
        if (so["lineHeight"] !== void 0) {
          const lh = so["lineHeight"];
          if (typeof lh !== "number" || !Number.isFinite(lh) || lh <= 0 || lh > 4) throw new TypeError(`slots.${id}[${i}].style.lineHeight: expected 0-4`);
          out2["lineHeight"] = lh;
        }
        if (so["letterSpacing"] !== void 0) {
          const ls = so["letterSpacing"];
          if (typeof ls !== "number" || !Number.isFinite(ls) || ls < -20 || ls > 60) throw new TypeError(`slots.${id}[${i}].style.letterSpacing: expected -20 to 60`);
          out2["letterSpacing"] = ls;
        }
        if (so["textTransform"] !== void 0) out2["textTransform"] = enumV(so["textTransform"], `slots.${id}[${i}].style.textTransform`, ["none", "uppercase", "lowercase", "capitalize"]);
        const op = so["opacity"];
        if (op !== void 0) {
          if (typeof op !== "number" || !Number.isFinite(op) || op < 0 || op > 100) throw new TypeError(`slots.${id}[${i}].style.opacity: expected 0-100`);
          out2["opacity"] = op;
        }
        const ff = so["fontFamily"];
        if (ff !== void 0) {
          const fs = stringOf(ff, `slots.${id}[${i}].style.fontFamily`, { max: 80 });
          if (!/^[\w ,'-]+$/.test(fs)) throw new TypeError(`slots.${id}[${i}].style.fontFamily: expected a font family list`);
          out2["fontFamily"] = fs;
        }
        for (const k of ["cssW", "cssH", "minW", "maxW", "minH", "maxH"]) {
          if (so[k] !== void 0) out2[k] = cssLenV(so[k], `slots.${id}[${i}].style.${k}`, 5e3);
        }
        if (so["heightMode"] !== void 0) out2["heightMode"] = enumV(so["heightMode"], `slots.${id}[${i}].style.heightMode`, ["fixed", "fit-screen", "auto"], 16);
        if (so["responsive"] !== void 0) out2["responsive"] = enumV(so["responsive"], `slots.${id}[${i}].style.responsive`, ["scale", "relative", "fixed", "stretch", "hug"], 16);
        if (so["aspectRatio"] !== void 0) {
          const ar = stringOf(so["aspectRatio"], `slots.${id}[${i}].style.aspectRatio`, { max: 20 });
          if (!/^(auto|\d+(\.\d+)?\s*\/\s*\d+(\.\d+)?)$/.test(ar)) throw new TypeError(`slots.${id}[${i}].style.aspectRatio: expected auto or W/H (e.g. 16/9)`);
          out2["aspectRatio"] = ar;
        }
        if (so["posType"] !== void 0) out2["posType"] = enumV(so["posType"], `slots.${id}[${i}].style.posType`, ["default", "sticky", "pinned"], 12);
        if (so["pinEdge"] !== void 0) out2["pinEdge"] = enumV(so["pinEdge"], `slots.${id}[${i}].style.pinEdge`, ["top", "bottom", "both"], 12);
        if (so["pinOffset"] !== void 0) {
          const po = so["pinOffset"];
          if (typeof po !== "number" || !Number.isFinite(po) || po < -500 || po > 2e3) throw new TypeError(`slots.${id}[${i}].style.pinOffset: expected -500 to 2000`);
          out2["pinOffset"] = po;
        }
        if (so["overflow"] !== void 0) out2["overflow"] = enumV(so["overflow"], `slots.${id}[${i}].style.overflow`, ["visible", "hidden", "scroll", "auto"], 12);
        for (const fk of ["fontMin", "fontMax"]) {
          if (so[fk] !== void 0) {
            const fv = so[fk];
            if (typeof fv !== "number" || !Number.isFinite(fv) || fv < 8 || fv > 240) throw new TypeError(`slots.${id}[${i}].style.${fk}: expected 8-240`);
            out2[fk] = fv;
          }
        }
        if (Object.keys(out2).length) section["style"] = out2;
      }
      const bpRaw = sec["bp"];
      if (bpRaw !== void 0) {
        const bo = reqObj(bpRaw, `slots.${id}[${i}].bp`);
        const outBp = {};
        const bpStyle = (o, path) => {
          const out2 = {};
          const ALIGN = ["left", "center", "right"];
          if (o["hidden"] !== void 0) {
            if (o["hidden"] !== true) throw new TypeError(`${path}.hidden: expected true when present`);
            out2["hidden"] = true;
          }
          if (o["order"] !== void 0) {
            const v = o["order"];
            if (typeof v !== "number" || !Number.isInteger(v) || v < -100 || v > 100) throw new TypeError(`${path}.order: expected an integer -100 to 100`);
            out2["order"] = v;
          }
          if (o["align"] !== void 0) {
            const a = stringOf(o["align"], `${path}.align`, { max: 6 });
            if (!ALIGN.includes(a)) throw new TypeError(`${path}.align: expected left|center|right`);
            out2["align"] = a;
          }
          for (const [k, max] of [["width", 2e3], ["fontSize", 200], ["fontWeight", 900]]) {
            const v = o[k];
            if (v !== void 0) {
              if (typeof v !== "number" || !Number.isFinite(v) || v <= 0 || v > max) throw new TypeError(`${path}.${k}: expected a sane positive number`);
              out2[k] = v;
            }
          }
          if (o["pad"] !== void 0) out2["pad"] = cssLenV(o["pad"], `${path}.pad`, 400);
          if (o["padSides"] !== void 0) {
            const ps = quadV(o["padSides"], `${path}.padSides`, 400);
            if (Object.keys(ps).length) out2["padSides"] = ps;
          }
          if (o["valign"] !== void 0) out2["valign"] = enumV(o["valign"], `${path}.valign`, ["top", "center", "bottom"]);
          for (const k of ["textColor", "bg", "borderColor"]) {
            const v = o[k];
            if (v !== void 0) out2[k] = colorV(v, `${path}.${k}`);
          }
          const z = o["z"];
          if (z !== void 0) {
            if (typeof z !== "number" || !Number.isInteger(z) || z < 0 || z > 999) throw new TypeError(`${path}.z: expected an integer 0-999`);
            out2["z"] = z;
          }
          if (o["margin"] !== void 0) out2["margin"] = cssLenV(o["margin"], `${path}.margin`, 400);
          if (o["marginSides"] !== void 0) {
            const ms = quadV(o["marginSides"], `${path}.marginSides`, 400);
            if (Object.keys(ms).length) out2["marginSides"] = ms;
          }
          for (const [k, max] of [["borderWidth", 40], ["radius", 200], ["shadowBlur", 100]]) {
            const v = o[k];
            if (v !== void 0) {
              if (typeof v !== "number" || !Number.isFinite(v) || v < 0 || v > max) throw new TypeError(`${path}.${k}: expected a sane number`);
              out2[k] = v;
            }
          }
          if (o["borderSides"] !== void 0) {
            const bs = quadV(o["borderSides"], `${path}.borderSides`, 40);
            if (Object.keys(bs).length) out2["borderSides"] = bs;
          }
          if (o["borderStyle"] !== void 0) out2["borderStyle"] = enumV(o["borderStyle"], `${path}.borderStyle`, ["solid", "dashed", "dotted", "none"]);
          if (o["radiusCorners"] !== void 0) {
            const rc = quadV(o["radiusCorners"], `${path}.radiusCorners`, 200, ["tl", "tr", "br", "bl"]);
            if (Object.keys(rc).length) out2["radiusCorners"] = rc;
          }
          if (o["shadow"] !== void 0) {
            const sh = shadowV(o["shadow"], `${path}.shadow`);
            if (Object.keys(sh).length) out2["shadow"] = sh;
          }
          if (o["lineHeight"] !== void 0) {
            const lh = o["lineHeight"];
            if (typeof lh !== "number" || !Number.isFinite(lh) || lh <= 0 || lh > 4) throw new TypeError(`${path}.lineHeight: expected 0-4`);
            out2["lineHeight"] = lh;
          }
          if (o["letterSpacing"] !== void 0) {
            const ls = o["letterSpacing"];
            if (typeof ls !== "number" || !Number.isFinite(ls) || ls < -20 || ls > 60) throw new TypeError(`${path}.letterSpacing: expected -20 to 60`);
            out2["letterSpacing"] = ls;
          }
          if (o["textTransform"] !== void 0) out2["textTransform"] = enumV(o["textTransform"], `${path}.textTransform`, ["none", "uppercase", "lowercase", "capitalize"]);
          const op = o["opacity"];
          if (op !== void 0) {
            if (typeof op !== "number" || !Number.isFinite(op) || op < 0 || op > 100) throw new TypeError(`${path}.opacity: expected 0-100`);
            out2["opacity"] = op;
          }
          const ff = o["fontFamily"];
          if (ff !== void 0) {
            const fs = stringOf(ff, `${path}.fontFamily`, { max: 80 });
            if (!/^[\w ,'-]+$/.test(fs)) throw new TypeError(`${path}.fontFamily: expected a font family list`);
            out2["fontFamily"] = fs;
          }
          for (const k of ["cssW", "cssH", "minW", "maxW", "minH", "maxH"]) {
            if (o[k] !== void 0) out2[k] = cssLenV(o[k], `${path}.${k}`, 5e3);
          }
          if (o["heightMode"] !== void 0) out2["heightMode"] = enumV(o["heightMode"], `${path}.heightMode`, ["fixed", "fit-screen", "auto"], 16);
          if (o["responsive"] !== void 0) out2["responsive"] = enumV(o["responsive"], `${path}.responsive`, ["scale", "relative", "fixed", "stretch", "hug"], 16);
          if (o["aspectRatio"] !== void 0) {
            const ar = stringOf(o["aspectRatio"], `${path}.aspectRatio`, { max: 20 });
            if (!/^(auto|\d+(\.\d+)?\s*\/\s*\d+(\.\d+)?)$/.test(ar)) throw new TypeError(`${path}.aspectRatio: expected auto or W/H (e.g. 16/9)`);
            out2["aspectRatio"] = ar;
          }
          if (o["posType"] !== void 0) out2["posType"] = enumV(o["posType"], `${path}.posType`, ["default", "sticky", "pinned"], 12);
          if (o["pinEdge"] !== void 0) out2["pinEdge"] = enumV(o["pinEdge"], `${path}.pinEdge`, ["top", "bottom", "both"], 12);
          if (o["pinOffset"] !== void 0) {
            const po = o["pinOffset"];
            if (typeof po !== "number" || !Number.isFinite(po) || po < -500 || po > 2e3) throw new TypeError(`${path}.pinOffset: expected -500 to 2000`);
            out2["pinOffset"] = po;
          }
          if (o["overflow"] !== void 0) out2["overflow"] = enumV(o["overflow"], `${path}.overflow`, ["visible", "hidden", "scroll", "auto"], 12);
          for (const fk of ["fontMin", "fontMax"]) {
            if (o[fk] !== void 0) {
              const fv = o[fk];
              if (typeof fv !== "number" || !Number.isFinite(fv) || fv < 8 || fv > 240) throw new TypeError(`${path}.${fk}: expected 8-240`);
              out2[fk] = fv;
            }
          }
          if (Object.keys(out2).length) return out2;
          return {};
        };
        for (const bpn of Object.keys(bo)) {
          if (bpn === "desktop") {
            throw new TypeError(`slots.${id}[${i}].bp.desktop: Desktop is the base layer \u2014 edit the section style, not a breakpoint override`);
          }
          if (!knownBpIds.includes(bpn)) {
            throw new TypeError(`slots.${id}[${i}].bp.${bpn}: no breakpoint "${bpn}" on this page (overridable: ${knownBpIds.join(" | ")})`);
          }
          const raw2 = bo[bpn];
          if (raw2 === void 0) continue;
          const bpo = reqObj(raw2, `slots.${id}[${i}].bp.${bpn}`);
          const out2 = bpStyle(bpo, `slots.${id}[${i}].bp.${bpn}`);
          const sz = bpo["size"];
          if (sz !== void 0) {
            const so2 = reqObj(sz, `slots.${id}[${i}].bp.${bpn}.size`);
            const outS = {};
            for (const k of ["w", "h"]) {
              const n = so2[k];
              if (n !== void 0) {
                if (typeof n !== "number" || !Number.isFinite(n) || n < 120 || n > 5e3) throw new TypeError(`slots.${id}[${i}].bp.${bpn}.size.${k}: expected 120-5000`);
                outS[k] = n;
              }
            }
            if (Object.keys(outS).length) out2["size"] = outS;
          }
          const ps = bpo["pos"];
          if (ps !== void 0) {
            const po = reqObj(ps, `slots.${id}[${i}].bp.${bpn}.pos`);
            const px = po["x"], py = po["y"];
            const sane = (n) => typeof n === "number" && Number.isFinite(n) && Math.abs(n) <= 4e3;
            if (!sane(px) || !sane(py)) throw new TypeError(`slots.${id}[${i}].bp.${bpn}.pos: expected x/y within \xB14000`);
            out2["pos"] = { x: px, y: py };
          }
          const gs = bpo["grid"];
          if (gs !== void 0) {
            const go = reqObj(gs, `slots.${id}[${i}].bp.${bpn}.grid`);
            const outG = {};
            const gi = (n, lo, hi, name) => {
              if (n === void 0) return;
              if (typeof n !== "number" || !Number.isInteger(n) || n < lo || n > hi) throw new TypeError(`slots.${id}[${i}].bp.${bpn}.grid.${name}: expected ${lo}-${hi}`);
              outG[name] = n;
            };
            gi(go["c"], 1, 12, "c");
            gi(go["span"], 1, 12, "span");
            gi(go["r"], 1, 200, "r");
            gi(go["rspan"], 1, 200, "rspan");
            if (Object.keys(outG).length) out2["grid"] = outG;
          }
          if (Object.keys(out2).length) outBp[bpn] = out2;
        }
        if (Object.keys(outBp).length) section["bp"] = outBp;
      }
      const bindRaw = sec["bind"];
      if (bindRaw !== void 0) {
        const bo = reqObj(bindRaw, `slots.${id}[${i}].bind`);
        const outBind = {};
        for (const [k, v] of Object.entries(bo)) {
          outBind[stringOf(k, `slots.${id}[${i}].bind key`, { max: 60 })] = stringOf(v, `slots.${id}[${i}].bind.${k}`, { max: 60 });
        }
        if (Object.keys(outBind).length) section["bind"] = outBind;
      }
      return section;
    });
  }
  const popups = Object.values(out).flat().filter((s) => s !== void 0 && s.kind === "popup").length;
  if (popups > 1) {
    throw new TypeError(`slots: a page carries at most one popup \u2014 found ${popups}`);
  }
  return out;
}
var URL_OR_PATH_RE = /^(https?:\/\/[^\s"'<>]+|\/[^\s"'<>]*|[A-Za-z0-9._~\-/]+)$/;
var urlOrPathV = (v, path, max = 2e3) => {
  const s = stringOf(v, path, { max });
  if (!URL_OR_PATH_RE.test(s)) throw new TypeError(`${path}: expected an absolute URL or a site path`);
  return s;
};
var WIX_META_NAMES = /* @__PURE__ */ new Set(["description", "robots", "viewport", "charset", "theme-color"]);
var WIX_LINK_RELS = /* @__PURE__ */ new Set(["canonical"]);
function parseSeo(x) {
  const o = reqObj(x, "seo");
  const out = {};
  if (o["canonical"] !== void 0) out["canonical"] = urlOrPathV(o["canonical"], "seo.canonical");
  if (o["index"] !== void 0) out["index"] = boolOf(o["index"], "seo.index");
  if (o["tags"] !== void 0) {
    const arr = arrayOf(o["tags"], "seo.tags");
    if (arr.length > 10) throw new TypeError(`seo.tags: at most 10 additional tags per page \u2014 got ${arr.length}`);
    out["tags"] = arr.map((raw, i) => {
      const t = reqObj(raw, `seo.tags[${i}]`);
      const type = enumV(t["type"], `seo.tags[${i}].type`, ["meta", "link"]);
      if (type === "meta") {
        const name = stringOf(t["name"], `seo.tags[${i}].name`, { max: 80 });
        if (!/^[A-Za-z][A-Za-z0-9:._-]*$/.test(name)) throw new TypeError(`seo.tags[${i}].name: expected a meta name`);
        const lower = name.toLowerCase();
        if (WIX_META_NAMES.has(lower) || lower.startsWith("og:") || lower.startsWith("x:") || lower.startsWith("twitter:")) {
          throw new TypeError(`seo.tags[${i}].name: "${name}" duplicates a tag Wix creates automatically`);
        }
        return { type, name, content: stringOf(t["content"], `seo.tags[${i}].content`, { max: 2e3 }) };
      }
      const rel = stringOf(t["rel"], `seo.tags[${i}].rel`, { max: 60 });
      if (!/^[A-Za-z][A-Za-z0-9._-]*$/.test(rel)) throw new TypeError(`seo.tags[${i}].rel: expected a link rel`);
      if (WIX_LINK_RELS.has(rel.toLowerCase())) throw new TypeError(`seo.tags[${i}].rel: "${rel}" duplicates a tag Wix creates automatically`);
      return { type, rel, href: urlOrPathV(t["href"], `seo.tags[${i}].href`) };
    });
  }
  if (o["jsonLd"] !== void 0) {
    const arr = arrayOf(o["jsonLd"], "seo.jsonLd");
    if (arr.length > 5) throw new TypeError(`seo.jsonLd: at most 5 markups per page \u2014 got ${arr.length}`);
    out["jsonLd"] = arr.map((raw, i) => {
      const m = reqObj(raw, `seo.jsonLd[${i}]`);
      if (!isJsonValue(m)) throw new TypeError(`seo.jsonLd[${i}]: expected plain JSON-LD`);
      const bytes = JSON.stringify(m);
      if (bytes.length > 2e4) throw new TypeError(`seo.jsonLd[${i}]: over 20 KB \u2014 split or trim the markup`);
      return m;
    });
  }
  if (o["social"] !== void 0) {
    const s = reqObj(o["social"], "seo.social");
    const outS = {};
    if (s["title"] !== void 0) outS["title"] = stringOf(s["title"], "seo.social.title", { max: 80 });
    if (s["description"] !== void 0) outS["description"] = stringOf(s["description"], "seo.social.description", { max: 300 });
    if (s["image"] !== void 0) outS["image"] = urlOrPathV(s["image"], "seo.social.image");
    if (s["siteName"] !== void 0) outS["siteName"] = stringOf(s["siteName"], "seo.social.siteName", { max: 100 });
    if (s["url"] !== void 0) outS["url"] = urlOrPathV(s["url"], "seo.social.url");
    if (s["x"] !== void 0) {
      const xo = reqObj(s["x"], "seo.social.x");
      const outX = {};
      if (xo["card"] !== void 0) outX["card"] = enumV(xo["card"], "seo.social.x.card", ["large", "small"]);
      if (xo["title"] !== void 0) outX["title"] = stringOf(xo["title"], "seo.social.x.title", { max: 80 });
      if (xo["description"] !== void 0) outX["description"] = stringOf(xo["description"], "seo.social.x.description", { max: 300 });
      if (xo["image"] !== void 0) outX["image"] = urlOrPathV(xo["image"], "seo.social.x.image");
      if (Object.keys(outX).length) outS["x"] = outX;
    }
    if (Object.keys(outS).length) out["social"] = outS;
  }
  return out;
}
var CUSTOM_CLOSE = "<!--/nn-custom-->";
var SITE_CUSTOM_CLOSE = "<!--/nn-site-custom-->";
function parseCustom(x) {
  const out = [];
  const legacy = (key, placement) => {
    if (x === null || typeof x !== "object" || Array.isArray(x)) return;
    const raw = x[key];
    if (raw === void 0) return;
    const code = stringOf(raw, `custom.${key}`, { max: 65536 });
    if (!code.trim()) return;
    out.push({
      name: key === "head" ? "Custom head code" : "Custom body code",
      code,
      placement,
      category: "essential"
    });
  };
  if (x !== null && typeof x === "object" && !Array.isArray(x)) {
    legacy("head", "head");
    legacy("body", "body-end");
    return out.length ? out : void 0;
  }
  const arr = arrayOf(x, "custom");
  if (arr.length > 50) throw new TypeError(`custom: at most 50 snippets per page \u2014 got ${arr.length}`);
  arr.forEach((rawItem, i) => {
    const o = reqObj(rawItem, `custom[${i}]`);
    const name = stringOf(o["name"], `custom[${i}].name`, { max: 100 }).trim();
    if (!name) throw new TypeError(`custom[${i}].name: expected a name for your code`);
    const code = stringOf(o["code"], `custom[${i}].code`, { max: 65536 });
    if (!code.trim()) throw new TypeError(`custom[${i}].code: expected the code snippet`);
    if (code.includes(CUSTOM_CLOSE)) {
      throw new TypeError(`custom[${i}].code: contains "${CUSTOM_CLOSE}", which would end the snippet early`);
    }
    const placement = enumV(o["placement"], `custom[${i}].placement`, CUSTOM_PLACEMENTS);
    const category = o["category"] === void 0 ? "essential" : enumV(o["category"], `custom[${i}].category`, CUSTOM_CATEGORIES);
    out.push({
      name,
      code,
      placement,
      category
    });
  });
  return out.length ? out : void 0;
}
function siteCustomFromRaw(x) {
  try {
    return parseSiteCustom(x);
  } catch (e) {
    if (e instanceof ParseError) throw new TypeError(e.message);
    throw e;
  }
}
function parseSiteCustom(x) {
  const value = x !== null && typeof x === "object" && !Array.isArray(x) && "custom" in x ? x["custom"] : x;
  const arr = arrayOf(value, "custom");
  if (arr.length > 50) throw new TypeError(`custom: at most 50 site snippets \u2014 got ${arr.length}`);
  const out = [];
  arr.forEach((rawItem, i) => {
    const o = reqObj(rawItem, `custom[${i}]`);
    const name = stringOf(o["name"], `custom[${i}].name`, { max: 100 }).trim();
    if (!name) throw new TypeError(`custom[${i}].name: expected a name for your code`);
    const code = stringOf(o["code"], `custom[${i}].code`, { max: 65536 });
    if (!code.trim()) throw new TypeError(`custom[${i}].code: expected the code snippet`);
    if (code.includes(CUSTOM_CLOSE) || code.includes(SITE_CUSTOM_CLOSE)) {
      throw new TypeError(`custom[${i}].code: contains a custom-code closing marker, which would end the snippet early`);
    }
    const placement = enumV(o["placement"], `custom[${i}].placement`, CUSTOM_PLACEMENTS);
    const category = o["category"] === void 0 ? "essential" : enumV(o["category"], `custom[${i}].category`, CUSTOM_CATEGORIES);
    const scope = enumV(o["scope"], `custom[${i}].scope`, CUSTOM_SCOPES, 20);
    if (scope === "all-pages") {
      if (o["pages"] !== void 0) {
        throw new TypeError(`custom[${i}].pages: "All pages" includes every page \u2014 remove the page list`);
      }
      const load = enumV(o["load"], `custom[${i}].load`, CUSTOM_LOADS, 20);
      out.push({ name, code, placement, category, scope, load });
      return;
    }
    if (o["load"] !== void 0) {
      throw new TypeError(`custom[${i}].load: the load choice applies to "All pages" only`);
    }
    const rawPages = arrayOf(o["pages"], `custom[${i}].pages`);
    if (rawPages.length === 0) throw new TypeError(`custom[${i}].pages: choose at least one page`);
    if (rawPages.length > 100) throw new TypeError(`custom[${i}].pages: at most 100 pages \u2014 got ${rawPages.length}`);
    const pages = [];
    rawPages.forEach((p, k) => {
      const page = stringOf(p, `custom[${i}].pages[${k}]`, { max: 40 });
      if (page !== SITE_CUSTOM_HOME && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(page)) {
        throw new TypeError(`custom[${i}].pages[${k}]: expected a page name (letters, digits, dashes) or "home"`);
      }
      if (pages.includes(page)) throw new TypeError(`custom[${i}].pages[${k}]: "${page}" is listed twice`);
      pages.push(page);
    });
    out.push({ name, code, placement, category, scope, pages });
  });
  return out;
}
function parseBreakpoints(x) {
  const arr = arrayOf(x, "breakpoints");
  if (arr.length > MAX_ADDITIONAL_BREAKPOINTS) {
    throw new TypeError(`breakpoints: at most ${MAX_ADDITIONAL_BREAKPOINTS} additional breakpoints per page (Wix's six with the three built-ins) \u2014 got ${arr.length}`);
  }
  const out = [];
  const ids = /* @__PURE__ */ new Set();
  const bounds = [];
  arr.forEach((raw, i) => {
    const o = reqObj(raw, `breakpoints[${i}]`);
    const id = stringOf(o["id"], `breakpoints[${i}].id`, { max: 24 });
    if (!/^[a-z][a-z0-9-]{0,23}$/.test(id)) throw new TypeError(`breakpoints[${i}].id: expected a lowercase slug (letters, digits, hyphens)`);
    if (RESERVED_BREAKPOINT_IDS.includes(id)) throw new TypeError(`breakpoints[${i}].id: "${id}" is a built-in breakpoint \u2014 pick another name`);
    if (ids.has(id)) throw new TypeError(`breakpoints[${i}].id: "${id}" collides with another additional breakpoint`);
    ids.add(id);
    const max = o["max"];
    if (typeof max !== "number" || !additionalMaxOK(max, bounds)) {
      throw new TypeError(`breakpoints[${i}].max: expected an integer ${MIN_VIEWPORT + 1}-1000 that no other breakpoint uses`);
    }
    bounds.push(max);
    out.push({ id, max });
  });
  return out.length ? out : void 0;
}
function pageModelFromRaw(x) {
  try {
    const o = reqObj(x, "page");
    const title = reqString(o, "title", { max: 200 });
    const themeName = optString(o, "theme", { max: 40 });
    if (themeName !== void 0 && !Object.keys(WORLDS).includes(themeName)) {
      throw new TypeError(`theme: "${themeName}" is not a known world`);
    }
    const layoutName = reqString(o, "layout", { max: 20 });
    const layout = PAGE_LAYOUTS.find((l) => l === layoutName);
    if (!layout) {
      throw new TypeError(
        `layout: "${layoutName}" is not a known layout (expected one of ${PAGE_LAYOUTS.join(" | ")})`
      );
    }
    const description = optString(o, "description", { max: 400 });
    let palette;
    if (o["palette"] !== void 0 && o["palette"] !== null) {
      const rawPal = reqObj(o["palette"], "palette");
      palette = {};
      for (const [k, v] of Object.entries(rawPal)) {
        if (typeof v !== "string") throw new TypeError(`palette.${k}: expected a string, got ${typeof v}`);
        palette[k] = v;
      }
    }
    let collectionsFinal;
    const collRaw2 = o["collections"];
    if (collRaw2 !== void 0 && collRaw2 !== null) {
      const arr = arrayOf(collRaw2, "collections");
      const names = /* @__PURE__ */ new Set();
      const collectionsOut = arr.map((raw, j) => {
        const co = reqObj(raw, `collections[${j}]`);
        const name = stringOf(co["name"], `collections[${j}].name`, { max: 60 });
        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        if (!slug) throw new TypeError(`collections[${j}].name: expected a name with letters or digits`);
        if (names.has(slug)) throw new TypeError(`collections[${j}].name: "${name}" collides with another collection`);
        names.add(slug);
        const fields = arrayOf(co["fields"] ?? [], `collections[${j}].fields`).map((f, k) => stringOf(f, `collections[${j}].fields[${k}]`, { max: 30 }));
        if (fields.length === 0 || fields.length > 12) throw new TypeError(`collections[${j}].fields: expected 1-12 fields`);
        const records = arrayOf(co["records"] ?? [], `collections[${j}].records`).slice(0, 200).map((r, k) => {
          const ro = reqObj(r, `collections[${j}].records[${k}]`);
          const outR = {};
          for (const f of fields) {
            const v = ro[f];
            outR[f] = v === void 0 ? "" : stringOf(v, `collections[${j}].records[${k}].${f}`, { max: 2e3 });
          }
          return outR;
        });
        return { name, fields, records };
      });
      if (collectionsOut.length) collectionsFinal = collectionsOut;
    }
    let customOut = void 0;
    const customRaw = o["custom"];
    if (customRaw !== void 0 && customRaw !== null) customOut = parseCustom(customRaw);
    let breakpointsOut = void 0;
    const bpPageRaw = o["breakpoints"];
    if (bpPageRaw !== void 0 && bpPageRaw !== null) breakpointsOut = parseBreakpoints(bpPageRaw);
    let designOut;
    const designRaw2 = o["design"];
    if (designRaw2 !== void 0 && designRaw2 !== null) {
      const d = reqObj(designRaw2, "design");
      const outD = {};
      const slugs = /* @__PURE__ */ new Set();
      const slugOf = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      if (d["textStyles"] !== void 0) {
        const arr = arrayOf(d["textStyles"], "design.textStyles");
        outD["textStyles"] = arr.map((raw, j) => {
          const t = reqObj(raw, `design.textStyles[${j}]`);
          const name = stringOf(t["name"], `design.textStyles[${j}].name`, { max: 60 });
          const slug = slugOf(name);
          if (!slug) throw new TypeError(`design.textStyles[${j}].name: expected a name with letters or digits`);
          if (slugs.has("ts:" + slug)) throw new TypeError(`design.textStyles[${j}].name: "${name}" collides with another token`);
          slugs.add("ts:" + slug);
          const outT = { name };
          if (t["fontFamily"] !== void 0) {
            const fs = stringOf(t["fontFamily"], `design.textStyles[${j}].fontFamily`, { max: 80 });
            if (!/^[\w ,'-]+$/.test(fs)) throw new TypeError(`design.textStyles[${j}].fontFamily: expected a font family list`);
            outT["fontFamily"] = fs;
          }
          for (const [k, max] of [["fontSize", 200], ["fontWeight", 900]]) {
            const v = t[k];
            if (v !== void 0) {
              if (typeof v !== "number" || !Number.isFinite(v) || v <= 0 || v > max) throw new TypeError(`design.textStyles[${j}].${k}: expected a sane positive number`);
              outT[k] = v;
            }
          }
          if (t["lineHeight"] !== void 0) {
            const v = t["lineHeight"];
            if (typeof v !== "number" || !Number.isFinite(v) || v < 0.5 || v > 4) throw new TypeError(`design.textStyles[${j}].lineHeight: expected 0.5-4`);
            outT["lineHeight"] = v;
          }
          if (t["textColor"] !== void 0) {
            const cs = stringOf(t["textColor"], `design.textStyles[${j}].textColor`, { max: 60 });
            if (!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$|^var\(--[a-z0-9-]+\)$/.test(cs)) throw new TypeError(`design.textStyles[${j}].textColor: expected a color, a role var, or a swatch var`);
            outT["textColor"] = cs;
          }
          return outT;
        });
      }
      if (d["swatches"] !== void 0) {
        const arr = arrayOf(d["swatches"], "design.swatches");
        outD["swatches"] = arr.map((raw, j) => {
          const t = reqObj(raw, `design.swatches[${j}]`);
          const name = stringOf(t["name"], `design.swatches[${j}].name`, { max: 60 });
          const slug = slugOf(name);
          if (!slug) throw new TypeError(`design.swatches[${j}].name: expected a name with letters or digits`);
          if (slugs.has("sw:" + slug)) throw new TypeError(`design.swatches[${j}].name: "${name}" collides with another token`);
          slugs.add("sw:" + slug);
          const cs = stringOf(t["color"], `design.swatches[${j}].color`, { max: 60 });
          if (!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$/.test(cs)) throw new TypeError(`design.swatches[${j}].color: expected a literal color`);
          return { name, color: cs };
        });
      }
      if (Object.keys(outD).length) designOut = outD;
    }
    let seoOut;
    if (o["seo"] !== void 0 && o["seo"] !== null) seoOut = parseSeo(o["seo"]);
    return {
      title,
      theme: themeName,
      layout,
      slots: parseSlots(o["slots"], [
        ...BUILTIN_BREAKPOINTS.filter((b) => b.id !== "desktop").map((b) => b.id),
        ...(breakpointsOut ?? []).map((b) => b.id)
      ]),
      ...description !== void 0 ? { description } : {},
      ...seoOut !== void 0 ? { seo: seoOut } : {},
      ...palette !== void 0 ? { palette } : {},
      ...designOut !== void 0 ? { design: designOut } : {},
      ...customOut !== void 0 ? { custom: customOut } : {},
      ...collectionsFinal !== void 0 ? { collections: collectionsFinal } : {},
      ...breakpointsOut !== void 0 ? { breakpoints: breakpointsOut } : {}
    };
  } catch (e) {
    if (e instanceof ParseError) throw new TypeError(e.message);
    throw e;
  }
}

// shared/webnetes/studio/slug.ts
var PAGE_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// shared/webnetes/studio/pages.ts
var MAX_STATIC_PAGES = 100;
var MAX_TOTAL_PAGES = 298;
var RESERVED_HOME_NAME = "home";
var validPageName = (raw) => typeof raw === "string" && raw !== RESERVED_HOME_NAME && PAGE_RE.test(raw) ? raw : null;
var normalizePageName = (raw) => {
  if (typeof raw !== "string") return null;
  const s = raw.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  if (!s || s === RESERVED_HOME_NAME) return null;
  return PAGE_RE.test(s) ? s : null;
};
var parsePageRegistry = (raw) => {
  let value = raw;
  if (typeof raw === "string") {
    if (raw.trim() === "") return [];
    try {
      value = JSON.parse(raw);
    } catch {
      return [];
    }
  }
  let list = [];
  if (Array.isArray(value)) list = value;
  else if (value && typeof value === "object") {
    const pages = value["pages"];
    if (Array.isArray(pages)) list = pages;
  }
  const out = [];
  for (const item of list) {
    const candidate = typeof item === "string" ? item : item && typeof item === "object" ? item["slug"] ?? item["name"] : null;
    const name = validPageName(candidate);
    if (name && !out.includes(name)) out.push(name);
  }
  return out;
};
var serializePageRegistry = (site, pages, savedAt = Date.now()) => JSON.stringify({ site, pages: [...pages], savedAt });
function addPage(pages, rawName) {
  if (typeof rawName !== "string" || rawName.trim() === "") {
    return { ok: false, error: "type a page name first" };
  }
  if (rawName.trim().toLowerCase() === RESERVED_HOME_NAME) {
    return { ok: false, error: `"home" is the site itself \u2014 the home page is not a registry entry` };
  }
  const slug = normalizePageName(rawName);
  if (!slug) {
    return { ok: false, error: `"${rawName}" is not a page name \u2014 use lowercase letters, numbers, and dashes` };
  }
  const list = [...pages];
  if (list.includes(slug)) return { ok: false, error: `a page named "${slug}" already exists` };
  if (list.length >= MAX_STATIC_PAGES || list.length + 1 > MAX_TOTAL_PAGES) {
    return {
      ok: false,
      error: `Wix sites allow up to ${MAX_TOTAL_PAGES} pages, including ${MAX_STATIC_PAGES} static pages \u2014 this site has reached its ${MAX_STATIC_PAGES} static pages`
    };
  }
  return { ok: true, pages: [...list, slug], slug };
}
var removePage = (pages, name) => pages.filter((p) => p !== name);
var titleCase = (slug) => slug.split("-").map((w) => w ? w[0].toUpperCase() + w.slice(1) : w).join(" ");
var menuLinksFor = (pages) => pages.map((p) => ({ label: titleCase(p), href: "/" + p }));
var normHref = (value) => String(value ?? "").trim().replace(/^\/+/, "").replace(/\/+$/, "");
function applySiteMenu(model, pages) {
  const links = menuLinksFor(pages);
  if (links.length === 0) return model;
  const header = model.slots.header;
  if (!Array.isArray(header)) return model;
  const index = header.findIndex((section) => section.kind === "navbar");
  if (index === -1) return model;
  const nav = header[index];
  const props = nav.props ?? {};
  const existing = Array.isArray(props["links"]) ? props["links"] : [];
  const have = new Set(existing.map((link) => normHref(link["href"])));
  const added = links.filter((link) => !have.has(normHref(link.href)));
  if (added.length === 0) return model;
  const nextHeader = header.slice();
  nextHeader[index] = { ...nav, props: { ...props, links: [...existing, ...added] } };
  return { ...model, slots: { ...model.slots, header: nextHeader } };
}
function planSitePublish(site, currentSlug, currentModel, pages, htmlBySlug) {
  if (!PAGE_RE.test(site)) return { ok: false, error: `illegal site slug "${site}"` };
  if (currentSlug !== site && !currentSlug.startsWith(site + "~")) {
    return { ok: false, error: `"${currentSlug}" is not a page of "${site}"` };
  }
  let current;
  try {
    current = pageModelFromRaw(currentModel);
  } catch (e) {
    if (e instanceof TypeError) return { ok: false, error: e.message };
    throw e;
  }
  const targets = [.../* @__PURE__ */ new Set([site, ...pages.map((p) => site + "~" + p)])];
  if (!targets.includes(currentSlug)) targets.push(currentSlug);
  const entries = [];
  const skipped = [];
  for (const slug of targets) {
    if (slug === currentSlug) {
      entries.push({ slug, model: applySiteMenu(current, pages) });
      continue;
    }
    const html = htmlBySlug(slug);
    if (!html || !html.includes("<!--nn-slot:")) {
      skipped.push(slug);
      continue;
    }
    entries.push({ slug, model: applySiteMenu(extractPage(html, citizen, slug), pages) });
  }
  try {
    for (const { slug, model } of entries) {
      const sections = canonSections(model);
      if (sections.length) checkStudioStorage(model, { slug, model, savedAt: Number.MAX_SAFE_INTEGER }, sections, 2e6, "page model");
    }
  } catch (e) {
    if (e instanceof TypeError) return { ok: false, error: e.message };
    throw e;
  }
  return { ok: true, site, entries, skipped };
}

// shared/webnetes/pages.ts
var HOME_PAGE = "";
var pagePathFor = (pageName) => pageName === HOME_PAGE ? "/" : "/" + pageName;
function pageNameFromPath(pathname) {
  let raw = pathname;
  if (raw.length > 1) raw = raw.replace(/\/+$/, "");
  if (raw === "" || raw === "/") return HOME_PAGE;
  if (!raw.startsWith("/")) return null;
  let decoded;
  try {
    decoded = decodeURIComponent(raw.slice(1));
  } catch {
    return null;
  }
  return PAGE_RE.test(decoded) ? decoded : null;
}
var needsCanonicalRedirect = (pathname) => pathname.length > 1 && pathname.endsWith("/") && pageNameFromPath(pathname) !== null;
var MAX_REDIRECTS = 298;
function parseRedirects(raw) {
  let parsed;
  try {
    parsed = JSON.parse(raw ?? "{}");
  } catch {
    return {};
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
  const out = {};
  for (const [from, to] of Object.entries(parsed)) {
    if (typeof to !== "string") continue;
    if (!isPageName(from) || !isPageName(to)) continue;
    if (from === to) continue;
    out[from] = to;
  }
  return out;
}
var isPageName = (name) => name === HOME_PAGE || name.length <= 80 && PAGE_RE.test(name);
var redirectTarget = (map2, pageName) => Object.prototype.hasOwnProperty.call(map2, pageName) ? map2[pageName] : void 0;
function addRedirect(map2, from, to) {
  if (!isPageName(from) || !isPageName(to) || from === to) return map2;
  const next = { ...map2, [from]: to };
  const keys = Object.keys(next);
  if (keys.length <= MAX_REDIRECTS) return next;
  const trimmed = {};
  for (const k of keys.slice(keys.length - MAX_REDIRECTS)) trimmed[k] = next[k];
  return trimmed;
}

// shared/webnetes/studio/media.ts
var NAME_RE2 = /^[A-Za-z0-9.-]+$/;
var IMAGE_EXTS = /* @__PURE__ */ new Set(["jpg", "jpeg", "png", "webp", "gif"]);
var VIDEO_EXTS = /* @__PURE__ */ new Set(["mp4", "webm", "ogv", "ogg"]);
var MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
function videoMagic(b) {
  const tag = (from, text2) => {
    for (let i = 0; i < text2.length; i++) {
      if (b[from + i] !== text2.charCodeAt(i)) return false;
    }
    return true;
  };
  return b.length > 12 && tag(4, "ftyp") || // MP4: [size]ftyp<brand>
  b.length > 8 && tag(0, "OggS") || // Ogg (Theora/Vorbis)
  b[0] === 26 && b[1] === 69 && b[2] === 223 && b[3] === 163;
}
function imageMagic(b) {
  const tag = (from, text2) => {
    for (let i = 0; i < text2.length; i++) {
      if (b[from + i] !== text2.charCodeAt(i)) return false;
    }
    return true;
  };
  return b[0] === 255 && b[1] === 216 && b[2] === 255 || // JPEG
  b[0] === 137 && b[1] === 80 && b[2] === 78 && b[3] === 71 || // PNG
  tag(0, "RIFF") && tag(8, "WEBP") || // WEBP inside its RIFF container
  tag(0, "GIF8");
}
function validateMediaBytes(name, bytes) {
  if (typeof name !== "string") throw new TypeError("media name must be a string");
  if (name.length === 0 || name.length > 80) {
    throw new TypeError(`illegal media name \u2014 must be 1\u201380 characters, got ${name.length}`);
  }
  if (!NAME_RE2.test(name)) {
    throw new TypeError(
      `illegal media name "${name}" \u2014 path separators are not allowed; use a bare name of ASCII letters, digits, dots and hyphens`
    );
  }
  const dot = name.lastIndexOf(".");
  const stem = dot === -1 ? "" : name.slice(0, dot);
  const ext = dot === -1 ? "" : name.slice(dot + 1).toLowerCase();
  if (stem === "" || stem.startsWith(".") || !(IMAGE_EXTS.has(ext) || VIDEO_EXTS.has(ext))) {
    throw new TypeError(
      `illegal media name "${name}" \u2014 a media extension (jpg, jpeg, png, webp, gif, mp4, webm, ogg) is required`
    );
  }
  if (bytes.byteLength > MAX_UPLOAD_BYTES) {
    throw new TypeError(
      `media too large \u2014 ${bytes.byteLength} bytes decoded, the limit is ${MAX_UPLOAD_BYTES} (25 MB)`
    );
  }
  if (!imageMagic(bytes) && !videoMagic(bytes)) {
    throw new TypeError(
      `media magic bytes do not name an accepted type (JPEG, PNG, WEBP, GIF, MP4, WEBM, OGG) \u2014 refusing "${name}"`
    );
  }
  return { name, bytes };
}
function validateMediaPayload(x) {
  if (typeof x !== "object" || x === null) {
    throw new TypeError("media payload must be an object with name and dataBase64");
  }
  const { name, dataBase64 } = x;
  if (typeof dataBase64 !== "string") throw new TypeError("media data must be a base64 string");
  let bytes;
  try {
    bytes = Uint8Array.from(atob(dataBase64), (c) => c.charCodeAt(0));
  } catch {
    throw new TypeError("media data is not valid base64");
  }
  return validateMediaBytes(name, bytes);
}
var IMPORT_MIME_EXT = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif"
};
function privateV4(host) {
  const parts = host.split(".");
  if (parts.length !== 4) return false;
  const nums = [];
  for (const p of parts) {
    if (!/^\d{1,3}$/.test(p)) return false;
    const n = Number(p);
    if (n > 255) return false;
    nums.push(n);
  }
  const a = nums[0];
  const b = nums[1];
  if (a === void 0 || b === void 0) return true;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a === 198 && (b === 18 || b === 19)) return true;
  if (a >= 224) return true;
  return false;
}
function isPrivateHost(rawHost) {
  const host = rawHost.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
  if (host === "") return true;
  if (host === "localhost" || host.endsWith(".localhost")) return true;
  if (host.endsWith(".local") || host.endsWith(".internal") || host.endsWith(".home.arpa")) return true;
  if (host === "::" || host === "::1") return true;
  if (host.startsWith("::ffff:")) return privateV4(host.slice("::ffff:".length));
  if (/^f[cd][0-9a-f]{2}:/.test(host)) return true;
  if (/^fe[89ab][0-9a-f]:/.test(host)) return true;
  return privateV4(host);
}
function parseImportUrl(raw) {
  if (typeof raw !== "string" || raw.trim() === "") {
    throw new TypeError("the import URL must be a non-empty string");
  }
  let u;
  try {
    u = new URL(raw.trim());
  } catch {
    throw new TypeError(`the import URL "${raw.trim().slice(0, 120)}" is not a URL`);
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") {
    throw new TypeError(`the import URL must be http:// or https:// \u2014 refusing "${u.protocol}"`);
  }
  if (u.username !== "" || u.password !== "") {
    throw new TypeError("the import URL must not carry credentials");
  }
  if (isPrivateHost(u.hostname)) {
    throw new TypeError(`the import URL points at this machine or its network \u2014 refusing "${u.hostname}"`);
  }
  return u;
}
function importNameFor(src, contentType) {
  const type = contentType.split(";")[0].trim().toLowerCase();
  const ext = IMPORT_MIME_EXT[type];
  if (ext === void 0) {
    throw new TypeError(`the URL is not an image (content-type "${type || "none"}")`);
  }
  let base = src.pathname.split("/").pop() ?? "";
  try {
    base = decodeURIComponent(base);
  } catch {
  }
  const stem = base.replace(/\.[^.]*$/, "").replace(/[^A-Za-z0-9.-]+/g, "-").replace(/^[.-]+|[.-]+$/g, "").slice(0, 60);
  return `${stem || "imported"}.${ext}`;
}
var FOLDER_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// workers/edge/media-store.ts
var MEDIA_CHUNK_BYTES = 4 * 1024 * 1024;
var MediaStoreError = class extends Error {
};
var metaKey = (site, path) => `media-meta:${site}:${path}`;
var chunkKey = (site, path, i) => `media-chunk:${site}:${path}:${i}`;
var indexKey = (site) => `media-index:${site}`;
function parseMediaName(raw) {
  if (typeof raw !== "string" || raw.length === 0) {
    throw new TypeError("media name must be a non-empty string");
  }
  if (raw.length > 160) throw new TypeError(`media name is over 160 characters`);
  if (raw.includes("..") || raw.includes("\\") || raw.startsWith("/")) {
    throw new TypeError(`illegal media name "${raw}" \u2014 traversal is not a name`);
  }
  const slash = raw.indexOf("/");
  const folder = slash === -1 ? "" : raw.slice(0, slash);
  const name = slash === -1 ? raw : raw.slice(slash + 1);
  if (folder !== "" && !FOLDER_RE.test(folder)) {
    throw new TypeError(`illegal media folder "${folder}" \u2014 one lowercase kebab shelf`);
  }
  if (name === "" || !/^[A-Za-z0-9][A-Za-z0-9.-]*$/.test(name)) {
    throw new TypeError(`illegal media name "${raw}" \u2014 a bare file name is required`);
  }
  return { name, folder, path: folder ? `assets/studio/${folder}/${name}` : `assets/studio/${name}` };
}
function mediaPathFor(name, folder) {
  if (folder !== void 0 && folder !== "") {
    if (!FOLDER_RE.test(folder)) throw new TypeError(`illegal folder "${folder}"`);
    return parseMediaName(`${folder}/${name}`);
  }
  return parseMediaName(name);
}
var TYPE_BY_EXT = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".ogv": "video/ogg",
  ".ogg": "video/ogg"
};
function mediaTypeFor(name) {
  const dot = name.lastIndexOf(".");
  const ext = dot === -1 ? "" : name.slice(dot).toLowerCase();
  return TYPE_BY_EXT[ext] ?? "application/octet-stream";
}
var BIN_SLICE = 32768;
function bytesToBase64(bytes) {
  let bin = "";
  for (let i = 0; i < bytes.length; i += BIN_SLICE) {
    bin += String.fromCharCode(...bytes.subarray(i, i + BIN_SLICE));
  }
  return btoa(bin);
}
function base64ToBytes(text2) {
  const bin = atob(text2);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
var emptyIndex = () => ({ media: [] });
async function readIndex(kv, site) {
  const raw = await kv.get(indexKey(site));
  if (typeof raw !== "string" || raw === "") return null;
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || !Array.isArray(parsed.media)) return null;
    return parsed;
  } catch {
    return null;
  }
}
async function rebuildIndex(kv, site) {
  if (!kv.list) return emptyIndex();
  const prefix = `media-meta:${site}:`;
  const media = [];
  let cursor;
  do {
    const page = await kv.list({ prefix, limit: 200, ...cursor ? { cursor } : {} });
    for (const key of page.keys) {
      const raw = await kv.get(key.name);
      if (typeof raw !== "string") continue;
      try {
        const m = JSON.parse(raw);
        if (m && m.v === 1 && typeof m.path === "string") media.push(m);
      } catch {
      }
    }
    cursor = page.list_complete === false ? page.cursor : void 0;
  } while (cursor !== void 0 && media.length < 500);
  return { media };
}
async function writeIndex(kv, site, index) {
  await kv.put(indexKey(site), JSON.stringify(index));
}
async function saveMedia(kv, site, name, folder, bytes, now = Date.now()) {
  const ref = mediaPathFor(name, folder === "" ? void 0 : folder);
  if (bytes.byteLength === 0) throw new TypeError("media bytes are empty");
  if (bytes.byteLength > MAX_UPLOAD_BYTES) {
    throw new TypeError(`media too large \u2014 ${bytes.byteLength} bytes, the limit is ${MAX_UPLOAD_BYTES} (25 MB)`);
  }
  const chunks = Math.max(1, Math.ceil(bytes.byteLength / MEDIA_CHUNK_BYTES));
  const type = mediaTypeFor(ref.name);
  for (let i = 0; i < chunks; i++) {
    const slice = bytes.subarray(i * MEDIA_CHUNK_BYTES, (i + 1) * MEDIA_CHUNK_BYTES);
    await kv.put(chunkKey(site, ref.path, i), bytesToBase64(slice));
  }
  const manifest = {
    v: 1,
    site,
    path: ref.path,
    name: ref.name,
    folder: ref.folder,
    type,
    size: bytes.byteLength,
    chunks,
    addedAt: now
  };
  await kv.put(metaKey(site, ref.path), JSON.stringify(manifest));
  const index = await readIndex(kv, site) ?? await rebuildIndex(kv, site);
  const next = index.media.filter((m) => m.path !== ref.path);
  next.push(manifest);
  await writeIndex(kv, site, { media: next });
  return { path: ref.path, size: bytes.byteLength, type };
}
async function readMedia(kv, site, name) {
  const ref = parseMediaName(name);
  return await readMediaPath(kv, site, ref.path);
}
async function readMediaPath(kv, site, path) {
  if (!path.startsWith("assets/studio/")) throw new TypeError(`not a studio media path: "${path}"`);
  const ref = parseMediaName(path.slice("assets/studio/".length));
  const raw = await kv.get(metaKey(site, ref.path));
  if (typeof raw !== "string" || raw === "") return null;
  let manifest;
  try {
    manifest = JSON.parse(raw);
  } catch {
    throw new MediaStoreError(`the manifest for "${ref.path}" is not JSON \u2014 the stored object is corrupt`);
  }
  if (!manifest || manifest.v !== 1 || manifest.path !== ref.path) {
    throw new MediaStoreError(`the manifest for "${ref.path}" does not describe this object`);
  }
  const parts = await Promise.all(
    Array.from({ length: manifest.chunks }, (_, i) => kv.get(chunkKey(site, ref.path, i)))
  );
  let total = 0;
  const decoded = [];
  for (const [i, part] of parts.entries()) {
    if (typeof part !== "string") {
      throw new MediaStoreError(`chunk ${i} of "${ref.path}" is missing \u2014 the object is incomplete`);
    }
    const bytes = base64ToBytes(part);
    decoded.push(bytes);
    total += bytes.byteLength;
  }
  if (total !== manifest.size) {
    throw new MediaStoreError(
      `"${ref.path}" checksum mismatch \u2014 manifest says ${manifest.size} bytes, the chunks carry ${total}`
    );
  }
  const all = new Uint8Array(total);
  let at = 0;
  for (const part of decoded) {
    all.set(part, at);
    at += part.byteLength;
  }
  return { manifest, bytes: all };
}
async function listMedia(kv, site, folder = "") {
  if (folder !== "" && !FOLDER_RE.test(folder)) throw new TypeError(`illegal folder "${folder}"`);
  const index = await readIndex(kv, site) ?? await rebuildIndex(kv, site);
  const folders = /* @__PURE__ */ new Set();
  for (const m of index.media) {
    if (m.folder) folders.add(m.folder);
  }
  const wanted = index.media.filter((m) => folder === "" ? true : m.folder === folder);
  const files = wanted.map((m) => ({ name: m.name, path: m.path, mtime: m.addedAt })).sort((a, b) => b.mtime - a.mtime || a.name.localeCompare(b.name));
  return { files, folders: [...folders].sort() };
}
async function listAccountSites(kv, limit = 60) {
  if (!kv.list) return [];
  const names = /* @__PURE__ */ new Set();
  let cursor;
  do {
    const page = await kv.list({ prefix: "site:", limit: 1e3, ...cursor ? { cursor } : {} });
    for (const key of page.keys) {
      const m = /^site:([a-z0-9]+(?:-[a-z0-9]+)*)(?:~[a-z0-9]+(?:-[a-z0-9]+)*)?$/.exec(key.name);
      if (m?.[1] && !m[1].startsWith("draft-")) names.add(m[1]);
    }
    cursor = page.list_complete === false ? page.cursor : void 0;
  } while (cursor !== void 0 && names.size < 500);
  const slugs = [...names].sort().slice(0, limit);
  const counts = await Promise.all(slugs.map(async (slug) => {
    const index = await readIndex(kv, slug);
    return index?.media.length ?? 0;
  }));
  return slugs.map((slug, i) => ({ slug, media: counts[i] ?? 0, instagram: false }));
}
function parseRange(header, size) {
  if (!header || size <= 0) return null;
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!m) return null;
  const startRaw = m[1] ?? "";
  const endRaw = m[2] ?? "";
  if (startRaw === "" && endRaw === "") return null;
  if (startRaw === "") {
    const n = Number(endRaw);
    if (!Number.isFinite(n) || n <= 0) return null;
    return { start: Math.max(0, size - n), end: size - 1 };
  }
  const start = Number(startRaw);
  const end = endRaw === "" ? size - 1 : Number(endRaw);
  if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= size) return null;
  return { start, end: Math.min(end, size - 1) };
}
function mediaResponse(media, request) {
  const { manifest, bytes } = media;
  const etag = `"${manifest.size}-${manifest.addedAt}"`;
  const headers = new Headers({
    "content-type": manifest.type,
    "accept-ranges": "bytes",
    "cache-control": "public, max-age=3600",
    etag,
    "x-content-type-options": "nosniff"
  });
  if (request.headers.get("if-none-match") === etag) {
    return new Response(null, { status: 304, headers });
  }
  const range = parseRange(request.headers.get("range"), bytes.byteLength);
  if (range) {
    const slice = bytes.subarray(range.start, range.end + 1);
    headers.set("content-length", String(slice.byteLength));
    headers.set("content-range", `bytes ${range.start}-${range.end}/${bytes.byteLength}`);
    return new Response(request.method === "HEAD" ? null : slice, { status: 206, headers });
  }
  if (request.headers.get("range") !== null && bytes.byteLength > 0) {
    headers.set("content-range", `bytes */${bytes.byteLength}`);
    return new Response(null, { status: 416, headers });
  }
  headers.set("content-length", String(bytes.byteLength));
  return new Response(request.method === "HEAD" ? null : bytes, { status: 200, headers });
}

// workers/edge/worker.ts
var SPAM_RETENTION_MS = 30 * 24 * 60 * 60 * 1e3;
var TRASH_RETENTION_MS = 180 * 24 * 60 * 60 * 1e3;
var formTableKey = (site, formId) => `form:${site}:${formId}:submissions`;
var FORM_AGGREGATE_KEY = "submissions:all";
var csvCell = (v) => {
  const s = String(v ?? "");
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
var SUBMISSION_COLUMNS = [
  { key: "at", label: "Submission time (UTC)" },
  { key: "firstName", label: "First name" },
  { key: "lastName", label: "Last name" },
  { key: "email", label: "Email" },
  { key: "message", label: "Message" }
];
var SUBMISSION_ACTIONS = [
  "report_spam",
  "spam",
  "not_spam",
  "report_as_not_spam",
  "restore",
  "not_trash",
  "trash",
  "move_to_trash",
  "delete",
  "permanently_delete",
  "edit"
];
var applySubmissionAction = (rows, id, action, edits) => {
  const idx = rows.findIndex((s) => s.id === id);
  if (idx < 0) return null;
  const rec = rows[idx];
  if (action === "delete" || action === "permanently_delete") {
    rows.splice(idx, 1);
    return rec;
  }
  if (action === "edit") {
    const e = edits && typeof edits === "object" && !Array.isArray(edits) ? edits : {};
    const strv = (v, max) => String(v ?? "").trim().slice(0, max);
    if (e.firstName !== void 0) rec.firstName = strv(e.firstName, 120);
    if (e.lastName !== void 0) rec.lastName = strv(e.lastName, 120);
    if (e.email !== void 0) rec.email = strv(e.email, 200).toLowerCase();
    if (e.message !== void 0) rec.message = strv(e.message, 4e3);
    return rec;
  }
  if (action === "report_spam" || action === "spam") {
    rec.status = "spam";
    rec.expiresAt = new Date(Date.now() + SPAM_RETENTION_MS).toISOString();
  } else if (action === "not_spam" || action === "report_as_not_spam" || action === "restore" || action === "not_trash") {
    rec.status = "inbox";
    delete rec.expiresAt;
  } else if (action === "trash" || action === "move_to_trash") {
    rec.status = "trash";
    rec.expiresAt = new Date(Date.now() + TRASH_RETENTION_MS).toISOString();
  }
  return rec;
};
var submissionsCsv = (rows, fields = []) => {
  const columns = fields.length ? SUBMISSION_COLUMNS.filter((c) => fields.includes(c.key)) : SUBMISSION_COLUMNS;
  const lines2 = [columns.map((c) => csvCell(c.label)).join(",")];
  for (const s of rows) lines2.push(columns.map((c) => csvCell(s[c.key])).join(","));
  return lines2.join("\r\n") + "\r\n";
};
var TABLE_CHUNK_BYTES = 4e6;
var BYTES = new TextEncoder();
var byteLen = (s) => BYTES.encode(s).length;
var decodeHeadValue = (raw, asRow) => {
  const obj = raw && typeof raw === "object" ? raw : {};
  const rows = Array.isArray(obj.submissions) ? obj.submissions.map(asRow) : [];
  const n = obj.chunks;
  const chunks = typeof n === "number" && Number.isInteger(n) && n >= 0 ? n : 0;
  return { rows, chunks };
};
var decodeChunkValue = (raw, asRow) => {
  const obj = raw && typeof raw === "object" ? raw : {};
  return Array.isArray(obj.rows) ? obj.rows.map(asRow) : [];
};
var splitRows = (rows, budget, bytes) => {
  const head = [];
  let headBytes = 0;
  let cut = 0;
  for (; cut < rows.length; cut++) {
    const r = rows[cut];
    const b = bytes(r);
    if (head.length > 0 && headBytes + b > budget) break;
    head.push(r);
    headBytes += b;
  }
  const older = rows.slice(cut);
  const chunks = [];
  let block = [];
  let blockBytes = 0;
  for (let j = older.length - 1; j >= 0; j--) {
    const r = older[j];
    const b = bytes(r);
    if (block.length > 0 && blockBytes + b > budget) {
      chunks.push(block);
      block = [];
      blockBytes = 0;
    }
    block.push(r);
    blockBytes += b;
  }
  if (block.length > 0) chunks.push(block);
  for (const c of chunks) c.reverse();
  return { head, chunks };
};
var readList = async (env, list) => {
  const raw = await env.STUDIO_SITES.get(list.headKey);
  if (!raw) return [];
  const now = Date.now();
  let head;
  try {
    head = list.decodeHead(JSON.parse(raw));
  } catch {
    return [];
  }
  const out = [];
  for (const r of head.rows) if (list.keep(r, now)) out.push(r);
  for (let i = head.chunks - 1; i >= 0; i--) {
    const craw = await env.STUDIO_SITES.get(list.chunkKey(i));
    if (!craw) continue;
    let rows;
    try {
      rows = list.decodeChunk(JSON.parse(craw));
    } catch {
      continue;
    }
    for (const r of rows) if (list.keep(r, now)) out.push(r);
  }
  return out;
};
var writeList = async (env, list, rows) => {
  const now = Date.now();
  const kept = rows.filter((r) => list.keep(r, now));
  const { head, chunks } = splitRows(kept, TABLE_CHUNK_BYTES, list.bytes);
  for (let i = 0; i < chunks.length; i++) {
    await env.STUDIO_SITES.put(list.chunkKey(i), list.encodeChunk(chunks[i]));
  }
  await env.STUDIO_SITES.put(list.headKey, list.encodeHead(head, chunks.length));
};
var appendToList = async (env, list, row) => {
  const now = Date.now();
  const raw = await env.STUDIO_SITES.get(list.headKey);
  let head = { rows: [], chunks: 0 };
  if (raw) {
    try {
      head = list.decodeHead(JSON.parse(raw));
    } catch {
      head = { rows: [], chunks: 0 };
    }
  }
  const liveHead = head.rows.filter((r) => list.keep(r, now));
  let headBytes = list.bytes(row);
  for (const r of liveHead) headBytes += list.bytes(r);
  if (headBytes <= TABLE_CHUNK_BYTES || liveHead.length === 0) {
    await env.STUDIO_SITES.put(list.headKey, list.encodeHead([row, ...liveHead], head.chunks));
    return;
  }
  await env.STUDIO_SITES.put(list.chunkKey(head.chunks), list.encodeChunk(liveHead));
  await env.STUDIO_SITES.put(list.headKey, list.encodeHead([row], head.chunks + 1));
};
var liveFormRecord = (r, now) => !r.expiresAt || Date.parse(r.expiresAt) > now;
var formList = (site, formId) => {
  const headKey = formTableKey(site, formId);
  return {
    headKey,
    chunkKey: (i) => `${headKey}:c${i}`,
    decodeHead: (raw) => decodeHeadValue(raw, (v) => v),
    encodeHead: (rows, chunks) => JSON.stringify({ site, formId, submissions: rows, chunks, savedAt: Date.now() }),
    decodeChunk: (raw) => decodeChunkValue(raw, (v) => v),
    encodeChunk: (rows) => JSON.stringify({ rows }),
    bytes: (r) => byteLen(JSON.stringify(r)),
    keep: liveFormRecord
  };
};
var AGG_LIST = {
  headKey: FORM_AGGREGATE_KEY,
  chunkKey: (i) => `${FORM_AGGREGATE_KEY}:c${i}`,
  decodeHead: (raw) => decodeHeadValue(raw, (v) => v),
  encodeHead: (rows, chunks) => JSON.stringify({ submissions: rows, chunks, savedAt: Date.now() }),
  decodeChunk: (raw) => decodeChunkValue(raw, (v) => v),
  encodeChunk: (rows) => JSON.stringify({ rows }),
  bytes: (r) => byteLen(JSON.stringify(r)),
  keep: () => true
};
var readSubmissions = (env, site, formId) => readList(env, formList(site, formId));
var appendSubmission = (env, site, formId, record2) => appendToList(env, formList(site, formId), record2);
var writeSubmissions = (env, site, formId, rows) => writeList(env, formList(site, formId), rows);
var readAggregate = (env) => readList(env, AGG_LIST);
var appendAggregate = (env, row) => appendToList(env, AGG_LIST, row);
async function attachSiteDomain(env, site) {
  if (!env.CF_GLOBAL_KEY || !env.CF_EMAIL) return;
  const siteHost = site + ".nanonetes.com";
  const cfHeaders = { "X-Auth-Email": env.CF_EMAIL, "X-Auth-Key": env.CF_GLOBAL_KEY, "content-type": "application/json" };
  const zoneId = "295c60d741d85526055460881b2d77e0";
  const cfCall = (method, path, body) => fetch("https://api.cloudflare.com/client/v4" + path, {
    method,
    headers: cfHeaders,
    body: body ? JSON.stringify(body) : null
  }).then((r) => r.json()).catch(() => null);
  const dns = await cfCall("POST", `/zones/${zoneId}/dns_records`, {
    type: "CNAME",
    name: siteHost,
    content: "nanonetes.pages.dev",
    proxied: true,
    comment: "the studio site: " + site
  });
  if (dns?.success === true) {
    const acctId = "87126963bd48f158786778253ca7c398";
    await cfCall("POST", `/accounts/${acctId}/pages/projects/nanonetes/domains`, { name: siteHost });
  }
}
var readSitePagesForSeo = async (env, site, pageUrlFor) => {
  const pages = [];
  const add = (raw, name) => {
    try {
      const stored = JSON.parse(raw);
      const lastmod = stored.savedAt ? isoDate(stored.savedAt) : void 0;
      pages.push({ model: stored.model, pageUrl: pageUrlFor(name), ...lastmod ? { lastmod } : {} });
    } catch {
    }
  };
  const homeRaw = await env.STUDIO_SITES.get("site:" + site);
  if (!homeRaw) return pages;
  add(homeRaw, HOME_PAGE);
  for (const name of parsePageRegistry(await env.STUDIO_SITES.get("pages:" + site))) {
    const raw = await env.STUDIO_SITES.get("site:" + site + "~" + name);
    if (raw) add(raw, name);
  }
  return pages;
};
var readSiteCustom = async (env, site) => {
  const raw = await env.STUDIO_SITES.get("custom:" + site);
  if (!raw) return [];
  let value;
  try {
    value = JSON.parse(raw);
  } catch {
    return [];
  }
  try {
    return siteCustomFromRaw(value);
  } catch {
    return [];
  }
};
var seoResponse = async (env, site, siteUrl, pageUrlFor, file) => {
  const files = siteSeoFilesFor(await readSitePagesForSeo(env, site, pageUrlFor), siteUrl);
  if (file === "sitemap.xml") {
    return new Response(files.index, { status: 200, headers: { "content-type": "application/xml; charset=utf-8" } });
  }
  if (file === "pages-sitemap.xml") {
    return new Response(files.pages, { status: 200, headers: { "content-type": "application/xml; charset=utf-8" } });
  }
  return new Response(files.robots, { status: 200, headers: { "content-type": "text/plain; charset=utf-8" } });
};
var notFoundPage = async (env, url, request) => {
  const nf = await env.ASSETS.fetch(new Request(new URL("/404.html", url.origin), request));
  return new Response(nf.body, { status: 404, headers: nf.headers });
};
var notifyOwner = async (env, r) => {
  const owner = env.FORM_OWNER || "dwikaljit@gmail.com";
  const from = env.FORM_FROM || "notifications@nanonetes.com";
  const name = [r.firstName, r.lastName].filter(Boolean).join(" ") || "(no name)";
  const text2 = [
    `A visitor submitted the ${r.formId} form on ${r.site}.`,
    "",
    `Name: ${r.firstName} ${r.lastName}`.trim(),
    `Email: ${r.email}`,
    `Message: ${r.message}`,
    "",
    `Received: ${r.at} (UTC)`
  ].join("\n");
  const mail = {
    from,
    to: owner,
    subject: `New ${r.formId} form submission from ${name}`,
    text: text2,
    replyTo: r.email
  };
  try {
    if (env.FORM_EMAIL?.send) {
      await env.FORM_EMAIL.send(mail);
      return true;
    }
    if (env.FORM_NOTIFY_URL) {
      const headers = { "content-type": "application/json" };
      if (env.FORM_NOTIFY_TOKEN) {
        headers.authorization = "Bearer " + env.FORM_NOTIFY_TOKEN;
      } else if (env.CF_GLOBAL_KEY && env.CF_EMAIL) {
        headers["x-auth-email"] = env.CF_EMAIL;
        headers["x-auth-key"] = env.CF_GLOBAL_KEY;
      }
      const res = await fetch(env.FORM_NOTIFY_URL, {
        method: "POST",
        headers,
        body: JSON.stringify({ from, to: owner, subject: mail.subject, text: text2, reply_to: r.email })
      });
      return res.ok;
    }
  } catch {
    return false;
  }
  return false;
};
var worker_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const host = (request.headers.get("host") || "").toLowerCase().split(":")[0] ?? "";
    const suffix = "." + APEX;
    const candidate = host.endsWith(suffix) ? host.slice(0, -suffix.length) : null;
    if ((request.method === "GET" || request.method === "HEAD") && /^\/studio\/canon-data\/assets\/[a-f0-9]{64}\.(?:png|jpe?g|webp|gif|avif|svg|ico|woff2?|ttf|otf|webm|mp4)$/.test(url.pathname)) {
      const res = await env.ASSETS.fetch(request);
      const headers = new Headers(res.headers);
      headers.set("Access-Control-Allow-Origin", "*");
      headers.set("X-Content-Type-Options", "nosniff");
      headers.set("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; sandbox");
      if (res.ok) headers.set("Cache-Control", "public, max-age=31536000, immutable");
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
    }
    if (url.pathname.startsWith("/studio/js/")) {
      const res = await env.ASSETS.fetch(request);
      const headers = new Headers(res.headers);
      headers.set("Cache-Control", "public, max-age=0, must-revalidate");
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
    }
    const SLUG_RE2 = /^[a-z0-9]+(-[a-z0-9]+)*(~[a-z0-9]+(-[a-z0-9]+)*)?$/;
    const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json" } });
    const decSeg = (s) => JSON.parse(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice(0, (4 - s.length % 4) % 4)));
    const derTLV = (der, pos) => {
      const tag = der[pos];
      let len = der[pos + 1] ?? 0;
      let hdr = 2;
      if (len & 128) {
        const n = len & 127;
        len = 0;
        for (let k = 0; k < n; k++) len = len * 256 + (der[pos + 2 + k] ?? 0);
        hdr = 2 + n;
      }
      return { tag, start: pos, contentStart: pos + hdr, end: pos + hdr + len };
    };
    const certToSpki = (pem) => {
      const b64 = pem.split("\n").filter((l) => l && !l.includes("-----")).join("");
      const der = new Uint8Array(atob(b64).split("").map((ch) => ch.charCodeAt(0)));
      const root = derTLV(der, 0);
      const tbs = derTLV(der, root.contentStart);
      let pos = tbs.contentStart;
      while (pos < tbs.end) {
        const t = derTLV(der, pos);
        if (t.tag === 48) {
          const alg = derTLV(der, t.contentStart);
          const o = alg.contentStart + 2;
          const isRsa = der.length - o > 8 && der[o] === 42 && der[o + 1] === 134 && der[o + 2] === 72 && der[o + 3] === 134 && der[o + 4] === 247 && der[o + 5] === 13 && der[o + 6] === 1 && der[o + 7] === 1 && der[o + 8] === 1;
          if (isRsa) return der.buffer.slice(t.start, t.end);
        }
        pos = t.end;
      }
      throw new Error("no RSA SPKI in the cert");
    };
    const verifyAdmin = async () => {
      try {
        const auth = request.headers.get("authorization") || "";
        if (!auth.startsWith("Bearer ")) return null;
        const token2 = auth.slice(7);
        const parts = token2.split(".");
        if (parts.length !== 3) return null;
        const header = decSeg(parts[0] ?? "");
        const claims = decSeg(parts[1] ?? "");
        if (claims.aud !== "nanonetes" || claims.iss !== "https://securetoken.google.com/nanonetes") return null;
        if ((claims.exp ?? 0) * 1e3 < Date.now()) return null;
        if (claims.admin !== true) return null;
        const certs = await fetch("https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com").then((r) => r.json());
        const pem = certs[header.kid];
        if (!pem) return null;
        const key = await crypto.subtle.importKey("spki", certToSpki(pem), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
        const sigB64 = parts[2] ?? "";
        const sig = Uint8Array.from(atob(sigB64.replace(/-/g, "+").replace(/_/g, "/") + "===".slice(0, (4 - sigB64.length % 4) % 4)), (ch) => ch.charCodeAt(0));
        const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, sig, new TextEncoder().encode((parts[0] ?? "") + "." + (parts[1] ?? "")));
        return ok ? claims : null;
      } catch {
        return null;
      }
    };
    const FORM_ID_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
    const SITE_KEY_RE = /^(?:nanonetes|www|[a-z0-9]+(?:-[a-z0-9]+)*(?:~[a-z0-9]+(?:-[a-z0-9]+)*)?)$/;
    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const formsRoute = url.pathname.match(/^\/api\/forms\/([^/]+)\/submissions(\.csv)?$/);
    const formsRowRoute = url.pathname.match(/^\/api\/forms\/([^/]+)\/submissions\/([^/]+)$/);
    const str2 = (v, max) => String(v ?? "").trim().slice(0, max);
    if (formsRowRoute && (request.method === "PATCH" || request.method === "DELETE")) {
      const formId = decodeURIComponent(formsRowRoute[1] ?? "");
      const subId = decodeURIComponent(formsRowRoute[2] ?? "");
      if (!FORM_ID_RE.test(formId)) return json({ ok: false, error: `illegal form id "${formId}"` }, 400);
      if (!await verifyAdmin()) return json({ ok: false, error: "log in as the site's owner to manage submissions" }, 401);
      let body = {};
      if (request.method === "PATCH") {
        try {
          body = await request.json();
        } catch {
          return json({ ok: false, error: "the body is not JSON" }, 400);
        }
        if (!body || typeof body !== "object" || Array.isArray(body)) {
          return json({ ok: false, error: "the body is not an object" }, 400);
        }
      }
      const site = str2(body.site ?? url.searchParams.get("site") ?? "", 80).toLowerCase();
      if (!site) return json({ ok: false, error: "the site is required" }, 400);
      if (!SITE_KEY_RE.test(site)) return json({ ok: false, error: `illegal site "${site}"` }, 400);
      const action = request.method === "DELETE" ? "delete" : str2(body.action, 40).toLowerCase().replace(/[\s-]/g, "_");
      if (!SUBMISSION_ACTIONS.includes(action)) {
        return json({ ok: false, error: `unknown action "${action}"` }, 400);
      }
      const rows = await readSubmissions(env, site, formId);
      const edits = body.edits && typeof body.edits === "object" && !Array.isArray(body.edits) ? body.edits : void 0;
      const rec = applySubmissionAction(rows, subId, action, edits);
      if (!rec) return json({ ok: false, error: "that submission is not in the table" }, 404);
      await writeSubmissions(env, site, formId, rows);
      if (action === "delete" || action === "permanently_delete") {
        return json({ ok: true, site, formId, id: subId, deleted: true });
      }
      return json({ ok: true, site, formId, submission: rec });
    }
    if (formsRoute) {
      const formId = decodeURIComponent(formsRoute[1] ?? "");
      const isCsv = formsRoute[2] === ".csv";
      if (!FORM_ID_RE.test(formId)) return json({ ok: false, error: `illegal form id "${formId}"` }, 400);
      if (request.method === "GET") {
        if (!await verifyAdmin()) return json({ ok: false, error: "log in as the site's owner to read submissions" }, 401);
        const site2 = (url.searchParams.get("site") || "nanonetes").toLowerCase();
        if (!SITE_KEY_RE.test(site2)) return json({ ok: false, error: `illegal site "${site2}"` }, 400);
        const all = await readSubmissions(env, site2, formId);
        if (isCsv) {
          const status2 = (url.searchParams.get("status") || "").toLowerCase();
          const ids = (url.searchParams.get("ids") || "").split(",").map((s) => s.trim()).filter(Boolean);
          const requested = (url.searchParams.get("fields") || "").split(",").map((s) => s.trim()).filter(Boolean);
          let rows2 = all;
          if (status2 && status2 !== "all") rows2 = rows2.filter((s) => s.status === status2);
          if (ids.length) rows2 = rows2.filter((s) => ids.includes(s.id));
          return new Response(submissionsCsv(rows2, requested), {
            status: 200,
            headers: {
              "content-type": "text/csv; charset=utf-8",
              "content-disposition": `attachment; filename="${formId}-submissions.csv"`
            }
          });
        }
        const status = url.searchParams.get("status");
        const rows = status && status !== "all" ? all.filter((s) => s.status === status) : all;
        return json({ ok: true, site: site2, formId, submissions: rows });
      }
      if (request.method !== "POST") return json({ ok: false, error: "method not allowed" }, 405);
      const declared = Number(request.headers.get("content-length") || 0);
      if (declared > 16384) return json({ ok: false, error: "the submission is too large" }, 413);
      let body;
      try {
        body = await request.json();
      } catch {
        return json({ ok: false, error: "the body is not JSON" }, 400);
      }
      if (!body || typeof body !== "object" || Array.isArray(body)) {
        return json({ ok: false, error: "the body is not an object" }, 400);
      }
      const site = str2(body.site, 80).toLowerCase() || "nanonetes";
      if (!SITE_KEY_RE.test(site)) return json({ ok: false, error: `illegal site "${site}"` }, 400);
      const firstName = str2(body.firstName, 120);
      const lastName = str2(body.lastName, 120);
      const email = str2(body.email, 200).toLowerCase();
      const message = str2(body.message, 4e3);
      const honeypot = str2(body.website, 200);
      const elapsedMs = Number(body.elapsedMs);
      const linkCount = (message.match(/https?:\/\//gi) ?? []).length;
      const spam = honeypot.length > 0 || Number.isFinite(elapsedMs) && elapsedMs >= 0 && elapsedMs < 1e3 || linkCount > 3;
      if (!spam) {
        if (!firstName) return json({ ok: false, error: "Please add your first name." }, 400);
        if (!EMAIL_RE.test(email)) return json({ ok: false, error: "Please add an email address we can reply to." }, 400);
        if (message.length < 2) return json({ ok: false, error: "Please write a message." }, 400);
        const ip = (request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "local").split(",")[0].trim().slice(0, 64);
        const rateKey = `rate:${formId}:${site}:${ip}`;
        const rawRate = await env.STUDIO_SITES.get(rateKey);
        const rate = rawRate ? JSON.parse(rawRate) : { count: 0 };
        if ((rate.count ?? 0) >= 5) {
          return json({ ok: false, error: "Too many messages from this connection \u2014 please try again in a few minutes." }, 429);
        }
        await env.STUDIO_SITES.put(rateKey, JSON.stringify({ count: (rate.count ?? 0) + 1, at: Date.now() }), { expirationTtl: 600 });
      }
      const record2 = {
        id: crypto.randomUUID(),
        at: (/* @__PURE__ */ new Date()).toISOString(),
        // UTC — Wix exports every date/time in UTC
        firstName,
        lastName,
        email,
        message,
        site,
        formId,
        status: spam ? "spam" : "inbox",
        emailed: false
      };
      if (spam) record2.expiresAt = new Date(Date.now() + SPAM_RETENTION_MS).toISOString();
      record2.emailed = spam ? false : await notifyOwner(env, record2);
      await appendSubmission(env, site, formId, record2);
      await appendAggregate(env, { id: record2.id, at: record2.at, site, formId, status: record2.status });
      return json({ ok: true, id: record2.id, receivedAt: record2.at, emailed: record2.emailed });
    }
    if (url.pathname.startsWith("/site/") && request.method === "GET") {
      const rest = url.pathname.slice("/site/".length);
      const seoMatch = rest.match(/^([^/]+)\/(sitemap\.xml|pages-sitemap\.xml|robots\.txt)$/);
      if (seoMatch) {
        const slug2 = decodeURIComponent(seoMatch[1] ?? "");
        const file = seoMatch[2] ?? "";
        if (!SLUG_RE2.test(slug2)) return json({ ok: false, error: `illegal slug "${slug2}"` }, 400);
        const raw2 = await env.STUDIO_SITES.get("site:" + slug2);
        if (!raw2) return json({ ok: false, error: `"${slug2}" was not built by the studio` }, 404);
        const siteUrl = `${url.origin}/site/${slug2}/`;
        return seoResponse(env, slug2, siteUrl, (name) => name === HOME_PAGE ? siteUrl : siteUrl + name, file);
      }
      const parts = rest.replace(/\/+$/, "").split("/");
      const siteSlug = decodeURIComponent(parts[0] ?? "");
      const pageName = parts.length > 1 ? decodeURIComponent(parts.slice(1).join("/")) : HOME_PAGE;
      if (!SLUG_RE2.test(siteSlug) || siteSlug.includes("~") || parts.length > 1 && !PAGE_RE.test(pageName)) {
        return json({ ok: false, error: `illegal site or page "${rest}"` }, 400);
      }
      const key = pageName === HOME_PAGE ? "site:" + siteSlug : "site:" + siteSlug + "~" + pageName;
      const raw = await env.STUDIO_SITES.get(key);
      if (!raw) {
        const nf = await env.ASSETS.fetch(new Request(new URL("/404.html", url.origin), request));
        return new Response(nf.body, { status: 404, headers: nf.headers });
      }
      try {
        const stored = JSON.parse(raw);
        const pageUrl = pageName === HOME_PAGE ? `${url.origin}/site/${siteSlug}/` : `${url.origin}/site/${siteSlug}/${pageName}`;
        const model = withDefaultCanonical(stored.model, pageUrl);
        const custom = await readSiteCustom(env, siteSlug);
        const html = composePage(model, citizen, { pageName, custom });
        const widget = `<script data-nn-feedback>(function(){
          var bar=document.createElement("div");
          bar.style.cssText="position:fixed;bottom:14px;right:14px;z-index:2147483000";
          var btn=document.createElement("button");
          btn.textContent="Leave feedback";
          btn.style.cssText="padding:9px 16px;border:0;border-radius:999px;background:#116dff;color:#fff;font:14px system-ui;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.25)";
          var form=document.createElement("div");
          form.style.cssText="display:none;position:fixed;bottom:60px;right:14px;z-index:2147483000;background:#fff;border-radius:10px;padding:14px;box-shadow:0 8px 30px rgba(0,0,0,.3);width:min(320px,90vw)";
          form.innerHTML='<textarea placeholder="Your feedback\u2026" style="width:100%;box-sizing:border-box;height:80px;font:14px system-ui;border:1px solid #ddd;border-radius:6px;padding:8px"></textarea><button style="margin-top:8px;padding:8px 16px;border:0;border-radius:999px;background:#116dff;color:#fff;font:14px system-ui;cursor:pointer">Send</button><div class="nn-fb-done" style="display:none;color:#2ba45e;font:14px system-ui;padding:8px 0">Thank you \u2014 the author will see this.</div>';
          var ta=form.querySelector("textarea"), send=form.querySelector("button"), done=form.querySelector(".nn-fb-done");
          btn.addEventListener("click",function(){form.style.display=form.style.display==="none"?"block":"none"});
          send.addEventListener("click",function(){
            var t=ta.value.trim();if(!t)return;
            fetch("/api/feedback" + location.pathname.replace("/site/", "/") , {method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({text:t})}).then(function(){ta.value="";form.style.display="none";done.style.display="block";setTimeout(function(){done.style.display="none"},2500)});
          });
          bar.append(btn);document.body.append(bar,form);
        })();<\/script>`;
        const withWidget = html.replace("</body>", widget + "</body>");
        return new Response(withWidget, { status: 200, headers: { "content-type": "text/html; charset=utf-8" } });
      } catch (e) {
        return json({ ok: false, error: "the stored model failed to compose: " + String(e).slice(0, 120) }, 500);
      }
    }
    if (url.pathname.startsWith("/api/comments/") && (request.method === "GET" || request.method === "POST")) {
      const claims = await verifyAdmin();
      if (!claims) return json({ ok: false, error: "log in as the site's owner" }, 401);
      const slug2 = decodeURIComponent(url.pathname.slice("/api/comments/".length));
      if (!SLUG_RE2.test(slug2)) return json({ ok: false, error: `illegal slug "${slug2}"` }, 400);
      const key = "comments:" + slug2;
      if (request.method === "POST") {
        let body;
        try {
          body = await request.json();
        } catch {
          return json({ ok: false, error: "the body is not JSON" }, 400);
        }
        const list = Array.isArray(body.comments) ? body.comments.slice(0, 200) : null;
        if (!list) return json({ ok: false, error: "comments: expected a list" }, 400);
        for (const [i, cm] of list.entries()) {
          if (typeof cm !== "object" || cm === null) throw new TypeError(`comments[${i}]: expected an object`);
        }
        await env.STUDIO_SITES.put(key, JSON.stringify({ slug: slug2, comments: list, savedAt: Date.now() }));
        return json({ ok: true, slug: slug2, count: list.length });
      }
      const raw = await env.STUDIO_SITES.get(key);
      return json({ ok: true, slug: slug2, comments: raw ? JSON.parse(raw).comments ?? [] : [] });
    }
    if (url.pathname.startsWith("/api/feedback/") && request.method === "POST") {
      const slug2 = decodeURIComponent(url.pathname.slice("/api/feedback/".length));
      if (!SLUG_RE2.test(slug2)) return json({ ok: false, error: `illegal slug "${slug2}"` }, 400);
      let body;
      try {
        body = await request.json();
      } catch {
        return json({ ok: false, error: "the body is not JSON" }, 400);
      }
      const text2 = String(body.text ?? "").trim().slice(0, 2e3);
      if (!text2) return json({ ok: false, error: "the feedback is empty" }, 400);
      const key = "comments:" + slug2;
      const raw = await env.STUDIO_SITES.get(key);
      const list = raw ? JSON.parse(raw).comments ?? [] : [];
      if (list.length >= 200) return json({ ok: false, error: "the feedback is full \u2014 the author will clear it" }, 409);
      list.push({ section: "from a visitor", text: text2, client: true, at: Date.now() });
      await env.STUDIO_SITES.put(key, JSON.stringify({ slug: slug2, comments: list, savedAt: Date.now() }));
      return json({ ok: true });
    }
    if (url.pathname.startsWith("/api/assets/") && (request.method === "GET" || request.method === "POST")) {
      const claims = await verifyAdmin();
      if (!claims) return json({ ok: false, error: "log in as the site's owner" }, 401);
      const slug2 = decodeURIComponent(url.pathname.slice("/api/assets/".length));
      if (!SLUG_RE2.test(slug2)) return json({ ok: false, error: `illegal slug "${slug2}"` }, 400);
      const key = "assets:" + slug2;
      if (request.method === "POST") {
        let body;
        try {
          body = await request.json();
        } catch {
          return json({ ok: false, error: "the body is not JSON" }, 400);
        }
        const libs = Array.isArray(body.libraries) ? body.libraries.slice(0, 24) : null;
        if (!libs) return json({ ok: false, error: "libraries: expected a list" }, 400);
        for (const [i, lib] of libs.entries()) {
          if (typeof lib !== "object" || lib === null || !Array.isArray(lib.assets)) {
            throw new TypeError(`libraries[${i}]: expected an object with an assets list`);
          }
          if (lib.assets.length > 40) lib.assets = lib.assets.slice(0, 40);
        }
        const stored = { slug: slug2, libraries: libs, savedAt: Date.now() };
        try {
          checkStudioStorage(libs, stored, canonAssets(libs), 512e3, "asset library");
        } catch (e) {
          if (e instanceof TypeError) return json({ ok: false, error: e.message }, e instanceof StudioSizeError ? 413 : 400);
          throw e;
        }
        await env.STUDIO_SITES.put(key, JSON.stringify(stored));
        return json({ ok: true, slug: slug2, count: libs.length });
      }
      const raw = await env.STUDIO_SITES.get(key);
      return json({ ok: true, slug: slug2, libraries: raw ? JSON.parse(raw).libraries ?? [] : [] });
    }
    const mediaKV = env.STUDIO_SITES;
    const mediaSite = (raw) => {
      const slug2 = raw ?? "";
      if (!SLUG_RE2.test(slug2)) throw new TypeError(`illegal slug "${slug2}"`);
      return slug2.split("~")[0] ?? slug2;
    };
    const mediaError = (e) => {
      if (e instanceof TypeError) return json({ ok: false, error: e.message }, 400);
      if (e instanceof MediaStoreError) return json({ ok: false, error: e.message }, 503);
      throw e;
    };
    const fetchImport = async (src) => {
      let current = src;
      for (let hop = 0; hop <= 3; hop++) {
        const res = await fetch(current, {
          redirect: "manual",
          signal: AbortSignal.timeout(15e3),
          headers: { accept: "image/*", "user-agent": "nanonetes-studio-media-import/1" }
        });
        if (res.status >= 300 && res.status < 400) {
          const location = res.headers.get("location");
          if (!location) throw new TypeError("the import URL redirected without a location");
          if (hop === 3) throw new TypeError("the import URL redirected too many times");
          current = parseImportUrl(new URL(location, current).toString());
          continue;
        }
        if (!res.ok) throw new TypeError(`the import URL answered ${res.status}`);
        const type = (res.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
        const announced = Number(res.headers.get("content-length") ?? "0");
        if (Number.isFinite(announced) && announced > MAX_UPLOAD_BYTES) {
          throw new TypeError(`the import is over ${MAX_UPLOAD_BYTES} bytes (25 MB)`);
        }
        const bytes = new Uint8Array(await res.arrayBuffer());
        if (bytes.byteLength > MAX_UPLOAD_BYTES) {
          throw new TypeError(`the import is over ${MAX_UPLOAD_BYTES} bytes (25 MB)`);
        }
        return { bytes, type };
      }
      throw new TypeError("the import URL redirected too many times");
    };
    if (url.pathname === "/api/studio/media" && request.method === "POST") {
      if (!await verifyAdmin()) return json({ ok: false, error: "log in as the site's owner to upload media" }, 401);
      const contentType = (request.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
      try {
        let site;
        let name;
        let folder;
        let bytes;
        if (contentType === "application/json") {
          let body;
          try {
            body = await request.json();
          } catch {
            return json({ ok: false, error: "the body is not JSON" }, 400);
          }
          site = mediaSite(typeof body["slug"] === "string" ? body["slug"] : null);
          const media = validateMediaPayload({ name: body["filename"], dataBase64: body["dataBase64"] });
          name = media.name;
          bytes = media.bytes;
          folder = body["folder"] === void 0 ? "" : String(body["folder"]);
        } else {
          site = mediaSite(url.searchParams.get("slug"));
          bytes = new Uint8Array(await request.arrayBuffer());
          if (bytes.byteLength > MAX_UPLOAD_BYTES) {
            return json({ ok: false, error: `media too large \u2014 ${bytes.byteLength} bytes, the limit is ${MAX_UPLOAD_BYTES} (25 MB)` }, 413);
          }
          const media = validateMediaBytes(url.searchParams.get("filename"), bytes);
          name = media.name;
          folder = url.searchParams.get("folder") ?? "";
        }
        mediaPathFor(name, folder === "" ? void 0 : folder);
        const saved = await saveMedia(mediaKV, site, name, folder, bytes);
        return json({ ok: true, path: saved.path, name, size: saved.size });
      } catch (e) {
        return mediaError(e);
      }
    }
    if (url.pathname === "/api/studio/sites" && request.method === "GET") {
      if (!await verifyAdmin()) return json({ ok: false, error: "log in as the site's owner to read the account's sites" }, 401);
      try {
        return json({ ok: true, sites: await listAccountSites(mediaKV) });
      } catch (e) {
        return mediaError(e);
      }
    }
    if (url.pathname === "/api/studio/media-import" && request.method === "POST") {
      if (!await verifyAdmin()) return json({ ok: false, error: "log in as the site's owner to import media" }, 401);
      let body;
      try {
        body = await request.json();
      } catch {
        return json({ ok: false, error: "the body is not JSON" }, 400);
      }
      try {
        const site = mediaSite(typeof body["slug"] === "string" ? body["slug"] : null);
        const src = parseImportUrl(body["url"]);
        const { bytes, type } = await fetchImport(src);
        const served = importNameFor(src, type);
        const name = typeof body["filename"] === "string" && body["filename"] !== "" ? body["filename"] : served;
        const media = validateMediaBytes(name, bytes);
        const folder = body["folder"] === void 0 ? "" : String(body["folder"]);
        mediaPathFor(media.name, folder === "" ? void 0 : folder);
        const saved = await saveMedia(mediaKV, site, media.name, folder, media.bytes);
        return json({ ok: true, path: saved.path, name: media.name, size: saved.size });
      } catch (e) {
        return mediaError(e);
      }
    }
    if (url.pathname === "/api/studio/media-list" && request.method === "GET") {
      if (!await verifyAdmin()) return json({ ok: false, error: "log in as the site's owner to read the media shelf" }, 401);
      const slug2 = url.searchParams.get("slug") ?? "";
      try {
        const site = mediaSite(slug2);
        const folder = url.searchParams.get("folder") ?? "";
        const listing = await listMedia(mediaKV, site, folder);
        return json({ ok: true, slug: slug2, folder, files: listing.files, folders: listing.folders });
      } catch (e) {
        return mediaError(e);
      }
    }
    if (url.pathname === "/api/studio/media" && (request.method === "GET" || request.method === "HEAD")) {
      try {
        const path = url.searchParams.get("name") ?? "";
        const site = mediaSite(url.searchParams.get("slug"));
        parseMediaName(path);
        const stored = await readMedia(mediaKV, site, path);
        if (!stored) return json({ ok: false, error: "not found" }, 404);
        return mediaResponse(stored, request);
      } catch (e) {
        return mediaError(e);
      }
    }
    if (url.pathname.startsWith("/api/redirects/") && request.method === "POST") {
      const claims = await verifyAdmin();
      if (!claims) return json({ ok: false, error: "log in as the site's owner" }, 401);
      const site = decodeURIComponent(url.pathname.slice("/api/redirects/".length));
      if (!SLUG_RE2.test(site) || site.includes("~")) return json({ ok: false, error: `illegal site "${site}"` }, 400);
      let body;
      try {
        body = await request.json();
      } catch {
        return json({ ok: false, error: "the body is not JSON" }, 400);
      }
      const from = typeof body.from === "string" ? body.from : null;
      const to = typeof body.to === "string" ? body.to : null;
      if (from === null || to === null) return json({ ok: false, error: "redirects: expected from and to" }, 400);
      const key = "redirects:" + site;
      const map2 = addRedirect(parseRedirects(await env.STUDIO_SITES.get(key)), from, to);
      await env.STUDIO_SITES.put(key, JSON.stringify(map2));
      return json({ ok: true, site, count: Object.keys(map2).length });
    }
    if (url.pathname === "/api/save" && request.method === "POST") {
      const claims = await verifyAdmin();
      if (!claims) return json({ ok: false, error: "log in as the site's owner to save" }, 401);
      let body;
      try {
        body = await request.json();
      } catch {
        return json({ ok: false, error: "the body is not JSON" }, 400);
      }
      const slug2 = String(body.slug ?? "");
      if (!SLUG_RE2.test(slug2)) return json({ ok: false, error: `illegal slug "${slug2}"` }, 400);
      const model = body.model;
      if (!model || typeof model !== "object" || !model.slots) return json({ ok: false, error: "the model carries no slots" }, 400);
      const stored = { slug: slug2, model, savedAt: Date.now() };
      try {
        const sections = canonSections(model);
        checkStudioStorage(model, stored, sections, 2e6, "page model");
        if (sections.length) pageModelFromRaw(model);
      } catch (e) {
        if (e instanceof TypeError) return json({ ok: false, error: e.message }, e instanceof StudioSizeError ? 413 : 400);
        throw e;
      }
      await env.STUDIO_SITES.put("site:" + slug2, JSON.stringify(stored));
      await attachSiteDomain(env, slug2.split("~")[0] || slug2);
      return json({ ok: true, slug: slug2 });
    }
    if (url.pathname.startsWith("/api/pages/")) {
      const parts = url.pathname.slice("/api/pages/".length).split("/");
      const site = decodeURIComponent(parts[0] ?? "");
      if (!SLUG_RE2.test(site) || site.includes("~")) return json({ ok: false, error: `illegal site "${site}"` }, 400);
      const key = "pages:" + site;
      if (request.method === "GET" && parts.length === 1) {
        return json({ ok: true, site, pages: parsePageRegistry(await env.STUDIO_SITES.get(key)) });
      }
      const claims = await verifyAdmin();
      if (!claims) return json({ ok: false, error: "log in as the site's owner to manage pages" }, 401);
      if (request.method === "POST" && parts.length === 1) {
        let body;
        try {
          body = await request.json();
        } catch {
          return json({ ok: false, error: "the body is not JSON" }, 400);
        }
        const added = addPage(parsePageRegistry(await env.STUDIO_SITES.get(key)), typeof body?.name === "string" ? body.name : "");
        if (!added.ok) return json(added, 400);
        await env.STUDIO_SITES.put(key, serializePageRegistry(site, added.pages));
        return json({ ok: true, site, pages: added.pages, slug: site + "~" + added.slug });
      }
      if (request.method === "DELETE" && parts.length === 2) {
        const name = validPageName(decodeURIComponent(parts[1] ?? ""));
        if (!name) return json({ ok: false, error: `"${parts[1] ?? ""}" is not a page name` }, 400);
        const pages = parsePageRegistry(await env.STUDIO_SITES.get(key));
        if (!pages.includes(name)) return json({ ok: false, error: `"${name}" is not a page of "${site}"` }, 400);
        const next = removePage(pages, name);
        await env.STUDIO_SITES.put(key, serializePageRegistry(site, next));
        return json({ ok: true, site, pages: next, slug: site + "~" + name });
      }
      return json({ ok: false, error: "method not allowed" }, 405);
    }
    if (url.pathname.startsWith("/api/site-custom/")) {
      const site = decodeURIComponent(url.pathname.slice("/api/site-custom/".length));
      if (!SLUG_RE2.test(site) || site.includes("~")) return json({ ok: false, error: `illegal site "${site}"` }, 400);
      const claims = await verifyAdmin();
      if (!claims) return json({ ok: false, error: "log in as the site's owner to manage custom code" }, 401);
      const key = "custom:" + site;
      if (request.method === "GET") {
        return json({ ok: true, site, custom: await readSiteCustom(env, site) });
      }
      if (request.method === "POST") {
        let body;
        try {
          body = await request.json();
        } catch {
          return json({ ok: false, error: "the body is not JSON" }, 400);
        }
        let custom;
        try {
          custom = siteCustomFromRaw(body?.custom ?? []);
        } catch (e) {
          if (e instanceof TypeError) return json({ ok: false, error: e.message }, 400);
          throw e;
        }
        await env.STUDIO_SITES.put(key, JSON.stringify({ site, custom, savedAt: Date.now() }));
        return json({ ok: true, site, custom });
      }
      return json({ ok: false, error: "method not allowed" }, 405);
    }
    if (url.pathname.startsWith("/api/publish/") && request.method === "POST") {
      const claims = await verifyAdmin();
      if (!claims) return json({ ok: false, error: "log in as the site's owner to publish" }, 401);
      const site = decodeURIComponent(url.pathname.slice("/api/publish/".length));
      if (!SLUG_RE2.test(site) || site.includes("~")) return json({ ok: false, error: `illegal site "${site}"` }, 400);
      let body;
      try {
        body = await request.json();
      } catch {
        return json({ ok: false, error: "the body is not JSON" }, 400);
      }
      const slug2 = typeof body?.slug === "string" ? body.slug : site;
      const pages = parsePageRegistry(await env.STUDIO_SITES.get("pages:" + site));
      const targets = [.../* @__PURE__ */ new Set([site, slug2, ...pages.map((p) => site + "~" + p)])];
      const htmlBySlug = /* @__PURE__ */ new Map();
      for (const t of targets) {
        const raw = await env.STUDIO_SITES.get("site:" + t);
        if (!raw) continue;
        try {
          htmlBySlug.set(t, composePage(JSON.parse(raw).model, citizen));
        } catch {
        }
      }
      const plan = planSitePublish(site, slug2, body?.model, pages, (t) => htmlBySlug.get(t) ?? "");
      if (!plan.ok || !plan.entries) {
        return json({ ok: false, site, published: [], skipped: [], lawReport: { ok: false, checks: 0, violationsCount: 0 }, error: plan.error ?? "the publish plan could not be built" }, 400);
      }
      const published = [];
      const skipped = [...plan.skipped ?? []];
      let siteCustom = await readSiteCustom(env, site);
      if (body?.siteCustom !== void 0) {
        let incoming;
        try {
          incoming = siteCustomFromRaw(body.siteCustom);
        } catch (e) {
          if (e instanceof TypeError) return json({ ok: false, error: e.message }, 400);
          throw e;
        }
        await env.STUDIO_SITES.put("custom:" + site, JSON.stringify({ site, custom: incoming, savedAt: Date.now() }));
        siteCustom = incoming;
      }
      let checks = 0;
      let violations = 0;
      for (const entry of plan.entries) {
        const pageName = pageNameOfSlug(entry.slug);
        const siteCtx = siteCustom.length ? { pageName, custom: siteCustom } : void 0;
        const report = runAllLaws(composePage(entry.model, citizen, siteCtx));
        checks += report.checks;
        violations += report.violations.length;
        await env.STUDIO_SITES.put("site:" + entry.slug, JSON.stringify({ slug: entry.slug, model: entry.model, savedAt: Date.now() }));
        published.push(entry.slug);
      }
      await attachSiteDomain(env, site);
      return json({ ok: published.length > 0, site, published, skipped, lawReport: { ok: violations === 0, checks, violationsCount: violations } });
    }
    if (url.pathname.startsWith("/api/working/") && request.method === "GET") {
      const claims = await verifyAdmin();
      if (!claims) return json({ ok: false, error: "log in as the site's owner to open the editor" }, 401);
      const slug2 = decodeURIComponent(url.pathname.slice("/api/working/".length));
      if (!SLUG_RE2.test(slug2)) return json({ ok: false, error: `illegal slug "${slug2}"` }, 400);
      const draftRaw = await env.STUDIO_SITES.get("site:draft-" + slug2);
      if (draftRaw) {
        try {
          return json({ ok: true, slug: slug2, source: "draft", model: JSON.parse(draftRaw).model });
        } catch {
        }
      }
      const pubRaw = await env.STUDIO_SITES.get("site:" + slug2);
      if (!pubRaw) return json({ ok: false, reason: `"${slug2}" was not built by the studio \u2014 it opens read-only until it is` }, 404);
      return json({ ok: true, slug: slug2, source: "published", model: JSON.parse(pubRaw).model });
    }
    if (url.pathname.startsWith("/api/site/") && request.method === "GET") {
      const slug2 = decodeURIComponent(url.pathname.slice("/api/site/".length));
      if (!SLUG_RE2.test(slug2)) return json({ ok: false, error: `illegal slug "${slug2}"` }, 400);
      const raw = await env.STUDIO_SITES.get("site:" + slug2);
      if (!raw) return json({ ok: false, reason: `"${slug2}" was not built by the studio \u2014 it opens read-only until it is` }, 404);
      return json({ ok: true, slug: slug2, model: JSON.parse(raw).model });
    }
    if (url.pathname === "/api/citizens" || url.pathname === "/api/templates") {
      const file = "/assets/studio/" + url.pathname.slice(5) + ".json";
      return env.ASSETS.fetch(new Request(new URL(file, url.origin), request));
    }
    if (candidate === null || candidate === "" || candidate === "www") {
      const moved = {
        "/admin": "https://admin.nanonetes.com/",
        "/mail": "https://mail.nanonetes.com/",
        "/crm": "https://crm.nanonetes.com/"
      };
      const path = url.pathname;
      for (const [from, to] of Object.entries(moved)) {
        if (path === from || path === from + "/" || path.startsWith(from + "/")) {
          return new Response(null, {
            status: 301,
            headers: {
              location: to + path.slice(from.length + 1) + url.search,
              "cache-control": "public, max-age=3600"
            }
          });
        }
      }
      if ((path === "/" || path === "/index.html") && (request.method === "GET" || request.method === "HEAD")) {
        const cookie = request.headers.get("Cookie") || "";
        if (cookie.includes("nn_session=")) {
          const page = await env.ASSETS.fetch(request);
          if (page.ok) {
            const email = await proveIdentity(request);
            const admin = await proveAdmin(request);
            const body = withAdminNav(withAuthSlot(await page.text(), email), admin);
            return new Response(request.method === "HEAD" ? null : body, {
              status: page.status,
              headers: page.headers
            });
          }
          return page;
        }
      }
      return env.ASSETS.fetch(request);
    }
    if (candidate === "crm" || candidate === "admin") {
      if (url.pathname === "/" || url.pathname === "") {
        if (candidate === "admin" && !await proveAdmin(request)) {
          return new Response(null, {
            status: 302,
            headers: { location: "https://nanonetes.com/account/", "cache-control": "private, no-store" }
          });
        }
        return env.ASSETS.fetch(new Request(new URL("/" + candidate + "/", url.origin), request));
      }
      return env.ASSETS.fetch(request);
    }
    if (candidate === "studio") {
      if (url.pathname === "/" || url.pathname === "") {
        return env.ASSETS.fetch(new Request(new URL("/studio/", url.origin), request));
      }
      return env.ASSETS.fetch(request);
    }
    if (candidate === "mindlink") {
      const p = url.pathname;
      const target = p === "/" || p === "" ? "/mindlink/" : p.startsWith("/mindlink/") ? p : "/mindlink" + p;
      return env.ASSETS.fetch(new Request(new URL(target + url.search, url.origin), request));
    }
    if (candidate === "sitemap") {
      if (url.pathname === "/" || url.pathname === "") {
        return env.ASSETS.fetch(new Request(new URL("/sitemap/", url.origin), request));
      }
      if (url.pathname === "/sitemap.xml") {
        return env.ASSETS.fetch(new Request(new URL("/sitemap.xml", url.origin), request));
      }
      return env.ASSETS.fetch(request);
    }
    let slug = null;
    const SITES_MAP = SITES;
    if (!candidate.includes(".") && SITES_MAP[candidate]) {
      slug = candidate;
    }
    if (!slug && !candidate.includes(".") && SLUG_RE2.test(candidate)) {
      const site = candidate;
      const seoFile = url.pathname === "/sitemap.xml" ? "sitemap.xml" : url.pathname === "/pages-sitemap.xml" ? "pages-sitemap.xml" : url.pathname === "/robots.txt" ? "robots.txt" : null;
      if (seoFile) {
        const raw2 = await env.STUDIO_SITES.get("site:" + site);
        if (!raw2) return notFoundPage(env, url, request);
        return await seoResponse(env, site, `${url.origin}/`, (name) => url.origin + pagePathFor(name), seoFile);
      }
      if (url.pathname.startsWith("/assets/studio/")) {
        let rel;
        try {
          rel = decodeURIComponent(url.pathname.slice(1));
        } catch {
          return json({ ok: false, error: "the media path is not valid URL encoding" }, 400);
        }
        try {
          const stored = await readMediaPath(mediaKV, site, rel);
          if (stored) return mediaResponse(stored, request);
        } catch (e) {
          if (e instanceof MediaStoreError) return json({ ok: false, error: e.message }, 503);
          if (e instanceof TypeError) return json({ ok: false, error: e.message }, 400);
          throw e;
        }
      }
      const pageName = pageNameFromPath(url.pathname);
      if (pageName === null) {
        return env.ASSETS.fetch(request);
      }
      if (needsCanonicalRedirect(url.pathname)) {
        return new Response(null, { status: 301, headers: { location: url.origin + pagePathFor(pageName) + url.search } });
      }
      const key = pageName === HOME_PAGE ? "site:" + site : "site:" + site + "~" + pageName;
      const raw = await env.STUDIO_SITES.get(key);
      if (raw) {
        try {
          const stored = JSON.parse(raw);
          const model = withDefaultCanonical(stored.model, url.origin + pagePathFor(pageName));
          const custom = await readSiteCustom(env, site);
          const html = composePage(model, citizen, { pageName, custom });
          return new Response(html, { status: 200, headers: { "content-type": "text/html; charset=utf-8" } });
        } catch (e) {
          return json({ ok: false, error: "the stored model failed to compose: " + String(e).slice(0, 120) }, 500);
        }
      }
      const target = pageName === HOME_PAGE ? void 0 : redirectTarget(
        parseRedirects(await env.STUDIO_SITES.get("redirects:" + site)),
        pageName
      );
      if (target !== void 0) {
        return new Response(null, { status: 301, headers: { location: url.origin + pagePathFor(target) } });
      }
      const clientUrl = new URL("/clients/" + site + (url.pathname === "/" ? "/" : url.pathname), url.origin);
      const clientRes = await env.ASSETS.fetch(new Request(clientUrl, request));
      if (clientRes.status !== 404) {
        return clientRes;
      }
      return notFoundPage(env, url, request);
    }
    if (!slug) {
      const notFound2 = await env.ASSETS.fetch(new Request(new URL("/404.html", url.origin), request));
      return new Response(notFound2.body, { status: 404, headers: notFound2.headers });
    }
    const rewritten = new URL(request.url);
    rewritten.pathname = "/therapists/" + SITES_MAP[slug] + (url.pathname === "/" ? "/" : url.pathname);
    const response = await env.ASSETS.fetch(new Request(rewritten, request));
    if (response.status !== 404) {
      return response;
    }
    const notFound = await env.ASSETS.fetch(new Request(new URL("/404.html", url.origin), request));
    return new Response(notFound.body, { status: 404, headers: notFound.headers });
  }
};
export {
  SUBMISSION_ACTIONS,
  SUBMISSION_COLUMNS,
  appendAggregate,
  appendSubmission,
  applySubmissionAction,
  worker_default as default,
  readAggregate,
  readSubmissions,
  splitRows,
  submissionsCsv,
  writeSubmissions
};
