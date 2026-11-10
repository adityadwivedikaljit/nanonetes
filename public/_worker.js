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

// shared/webnetes/tiers.ts
var MEDIA_TIERS = { xs: 480, sm: 768, md: 1024, lg: 1280, xl: 1536 };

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
  pets: { label: "Pets & Care", light: { paper: "#f7f5ef", ink: "#2e2a22", soft: "#6f6a5c", accent: "#5a6b3f", "accent-soft": "rgba(90,107,63,.14)", line: "rgba(46,42,34,.16)", card: "#fefcf7" }, dark: { paper: "#171612", ink: "#eae6da", soft: "#a19a88", accent: "#a9ba80", "accent-soft": "rgba(169,186,128,.13)", line: "rgba(234,230,218,.18)", card: "#201e18" } }
};

// shared/webnetes/layout/page-model.ts
var tokenSlug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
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
function renderSections(sections, lookup, collections) {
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
    const bEnc = s.bp === void 0 ? "" : ` bp="${encodeURIComponent(JSON.stringify(s.bp))}"`;
    const bindEnc = s.bind === void 0 || Object.keys(s.bind).length === 0 ? "" : ` bind="${encodeURIComponent(JSON.stringify(s.bind))}"`;
    const stl = [];
    if (s.size?.w !== void 0) stl.push(`width:${s.size.w}px`, "margin-inline:auto");
    if (s.size?.h !== void 0) stl.push(`height:${s.size.h}px`);
    if (s.pos) stl.push(s.style?.absolutized ? "position:absolute" : "position:relative", `left:${s.pos.x}px`, `top:${s.pos.y}px`);
    else if (s.style?.absolutized) stl.push("position:absolute", "left:0px", "top:0px");
    if (s.style?.align) stl.push(`text-align:${s.style.align}`);
    if (s.style?.width !== void 0) stl.push(`max-width:${s.style.width}px`, "margin-inline:auto");
    else if (s.style?.stretch) stl.push("max-width:100%", "margin-inline:auto");
    if (s.style?.padSides) {
      const ps = s.style.padSides;
      stl.push(`padding:${ps.t ?? 0}px ${ps.r ?? 0}px ${ps.b ?? 0}px ${ps.l ?? 0}px`);
    } else if (s.style?.pad !== void 0) stl.push(`padding:${s.style.pad}px`);
    if (s.style?.dock === "left" && (s.style.width !== void 0 || s.style.stretch)) stl.push("margin-left:0", "margin-right:auto");
    else if (s.style?.dock === "right" && (s.style.width !== void 0 || s.style.stretch)) stl.push("margin-left:auto", "margin-right:0");
    else if (s.style?.dock === "center" && (s.style.width !== void 0 || s.style.stretch)) stl.push("margin-inline:auto");
    if (s.style?.fontSize !== void 0) stl.push(`font-size:${s.style.fontSize}px`);
    if (s.style?.fontWeight !== void 0) stl.push(`font-weight:${s.style.fontWeight}`);
    if (s.style?.textColor) stl.push(`color:${s.style.textColor}`);
    if (s.style?.bg) stl.push(`background:${s.style.bg}`);
    if (s.style?.fontFamily) stl.push(`font-family:${s.style.fontFamily}`);
    if (s.style?.borderWidth) stl.push(`border:${s.style.borderWidth}px solid ${s.style.borderColor ?? "currentColor"}`);
    if (s.style?.radius !== void 0) stl.push(`border-radius:${s.style.radius}px`);
    if (s.style?.shadowBlur) stl.push(`box-shadow:0 2px ${s.style.shadowBlur}px rgba(0,0,0,.16)`);
    if (s.style?.opacity !== void 0) stl.push(`opacity:${s.style.opacity / 100}`);
    if (s.style?.z !== void 0) stl.push(`z-index:${s.style.z}`);
    if (s.style?.margin !== void 0) stl.push(`margin-bottom:${s.style.margin}px`);
    const styleAttr = stl.length ? ` style="${stl.join(";")}"` : "";
    const fxCls = s.style?.fx?.entrance ? ` nn-fx-${s.style.fx.entrance}` : "";
    const revealAttr = s.style?.fx?.reveal ? " data-nn-reveal" : "";
    let effectiveProps = s.props;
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
    const inner = styleAttr || tsSlug || fxCls || revealAttr ? inner0.replace(/(<(?:section|div|header|footer|nav|article|main|figure|aside|blockquote|p|h[1-6]|dl|ul|ol)\b)([^>]*)/, (_m, tag, rest) => {
      let attrs = rest;
      if (tsSlug) {
        const cm = attrs.match(/\s*class="([^"]*)"/);
        if (cm) attrs = attrs.replace(cm[0], ` class="${cm[1]} nn-ts-${tsSlug}"`);
        else attrs = ` class="nn-ts-${tsSlug}"` + attrs;
      }
      if (fxCls) {
        const cm = attrs.match(/\s*class="([^"]*)"/);
        if (cm) attrs = attrs.replace(cm[0], ` class="${cm[1]}${fxCls}"`);
        else attrs = ` class="${fxCls.trim()}"` + attrs;
      }
      return tag + (styleAttr ?? "") + attrs + revealAttr;
    }) : inner0;
    const bpCss = [];
    const bpStyle = (o) => {
      const t = [];
      if (!o) return t;
      if (o.align) t.push(`text-align:${o.align}`);
      if (o.width !== void 0) t.push(`max-width:${o.width}px`, "margin-inline:auto");
      if (o.pad !== void 0) t.push(`padding:${o.pad}px`);
      if (o.fontSize !== void 0) t.push(`font-size:${o.fontSize}px`);
      if (o.fontWeight !== void 0) t.push(`font-weight:${o.fontWeight}`);
      if (o.textColor) t.push(`color:${o.textColor}`);
      if (o.bg) t.push(`background:${o.bg}`);
      if (o.fontFamily) t.push(`font-family:${o.fontFamily}`);
      if (o.borderWidth) t.push(`border:${o.borderWidth}px solid ${o.borderColor ?? "currentColor"}`);
      if (o.radius !== void 0) t.push(`border-radius:${o.radius}px`);
      if (o.shadowBlur) t.push(`box-shadow:0 2px ${o.shadowBlur}px rgba(0,0,0,.16)`);
      if (o.opacity !== void 0) t.push(`opacity:${o.opacity / 100}`);
      if (o.z !== void 0) t.push(`z-index:${o.z}`);
      if (o.margin !== void 0) t.push(`margin-bottom:${o.margin}px`);
      if (o.size?.w !== void 0) t.push(`width:${o.size.w}px`, "margin-inline:auto");
      if (o.size?.h !== void 0) t.push(`height:${o.size.h}px`);
      if (o.pos) t.push("position:relative", `left:${o.pos.x ?? 0}px`, `top:${o.pos.y ?? 0}px`);
      return t;
    };
    const mkBp = (o, px) => {
      const decls = bpStyle(o);
      return decls.length ? `@media (max-width:${px}px){#${s.kind}-${n}{${decls.join(";")}}}` : "";
    };
    if (s.bp?.tablet) bpCss.push(mkBp(s.bp.tablet, 768));
    if (s.bp?.mobile) bpCss.push(mkBp(s.bp.mobile, 390));
    const bpBlock = bpCss.length ? `<style>${bpCss.join("")}</style>` : "";
    return `<!--nn-section:${s.kind}:${variant}:id="${s.kind}-${n}"${label}${w}${h}${stEnc}${pEnc}${bEnc}${bindEnc}-->
${bpBlock}${inner}
<!--/nn-section-->`;
  }).filter((x) => x !== null).join("\n");
}
function composePage(model, lookup) {
  const themeName = model.theme ?? "beauty";
  const t = THEMES[themeName] ?? THEMES.beauty;
  const vars = (set) => Object.entries(set).map(([k, v]) => `--${k}:${v}`).join(";");
  const overrides = model.palette ? Object.entries(model.palette).filter(
    ([k, v]) => k in t.light && v !== t.light[k]
  ).map(([k, v]) => `--${k}:${v}`) : [];
  const design = model.design;
  const swatchVars = design?.swatches?.length ? design.swatches.map((s) => `--sw-${tokenSlug(s.name)}:${s.color}`).join(";") : "";
  const slotsForFx = Object.values(model.slots).flat();
  const entrances = new Set(slotsForFx.map((s) => s.style?.fx?.entrance).filter((e) => !!e));
  const anyReveal = slotsForFx.some((s) => s.style?.fx?.reveal);
  const FX_CSS = {
    rise: "@keyframes nn-rise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}",
    fade: "@keyframes nn-fade{from{opacity:0}to{opacity:1}}",
    zoom: "@keyframes nn-zoom{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}"
  };
  const fxStyles = [...entrances].map((e) => `[class*=nn-fx-${e}]{animation:nn-${e} .7s ease-out both}`).join("");
  const fxBlock = entrances.size || anyReveal ? `<style data-nn-fx>@media (prefers-reduced-motion: no-preference){${[...entrances].map((e) => FX_CSS[e] ?? "").join("")}${fxStyles}}${anyReveal ? `[data-nn-reveal]{will-change:opacity,transform}` : ""}</style>` : "";
  const fxScript = anyReveal ? `<script data-nn-fx>(function(){var els=[].slice.call(document.querySelectorAll("[data-nn-reveal]"));if(!els.length)return;if(!("IntersectionObserver" in window))return;var hidden="nn-reveal-hidden";var css=document.createElement("style");css.textContent="."+hidden+"{opacity:0;transform:translateY(24px)}."+hidden+"[class*=nn-fx-]{animation:none}";document.head.appendChild(css);els.forEach(function(el){el.classList.add(hidden)});var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.remove(hidden);io.unobserve(en.target)}})},{threshold:.18});els.forEach(function(el){io.observe(el)})})();<\/script>` : "";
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
  const slotHtml = (id) => {
    const inner = renderSections(model.slots[id], lookup, model.collections);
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
<html lang="en" data-theme-domain="${esc(themeName)}" data-layout="${model.layout}"${design && (design.textStyles?.length || design.swatches?.length) ? ` data-design="${encodeURIComponent(JSON.stringify(design))}"` : ""}${model.collections?.length ? ` data-collections="${encodeURIComponent(JSON.stringify(model.collections))}"` : ""}>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(model.title)}</title>
${model.custom?.head ? `<!--nn-head-->
${model.custom.head}
<!--/nn-head-->` : ""}
${model.description ? `<meta name="description" content="${esc(model.description)}">
` : ""}<meta name="theme-color" content="${t.light.paper}">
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
  .nn-slot { min-width: 0; position: relative; } /* ISSUE-38: the containing block for the absolutized */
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
  ${fxBlock}
}
</style>
</head>
<body>
<div class="nn-page">
${header}
${shell}
${footer2}
</div>
${tsBlock}${fxScript}${model.custom?.body ? `
<!--nn-body-->
${model.custom.body}
<!--/nn-body-->` : ""}
</body>
</html>
`;
}

// shared/webnetes/errors.ts
var WebnetesError = class extends Error {
};

// shared/webnetes/encoding.ts
var decode = (s) => s.replaceAll("&#x27;", "'").replaceAll("&#39;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");
var encode = (s) => s.replaceAll("&", "&amp;").replaceAll("'", "&#x27;").replaceAll('"', "&quot;");
var mdLinks = (escaped) => escaped.replace(/\[([^\]]+)\]\((https?:[^\s)'"<>]+)\)/g, '<a href="$2" rel="noopener">$1</a>');
var unmdLinks = (html) => html.replace(/<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, "[$2]($1)");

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

// shared/webnetes/catalog/spine.ts
var esc2 = (s) => s.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;");
var unesc = (s) => s.split("&quot;").join('"').split("&lt;").join("<").split("&gt;").join(">").split("&amp;").join("&");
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
    const heading = unesc(html.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1] ?? "");
    const stats = [...html.matchAll(/<p class="proof-row"><strong>([^<]*)<\/strong><span>([^<]*)<\/span><\/p>/g)].map((m) => ({ value: unesc(m[1] ?? ""), label: unesc(m[2] ?? "") }));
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
    const heading = unesc(html.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1] ?? "");
    const chapters = [...html.matchAll(/<h3>([^<]*)<\/h3>\n((?: {4}<p>[\s\S]*?<\/p>\n?)+)/g)].map((m) => ({
      heading: unesc(m[1] ?? ""),
      lines: [...(m[2] ?? "").matchAll(/<p>([\s\S]*?)<\/p>/g)].map((x) => unesc(unmdLinks(x[1] ?? "")))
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
    const heading = unesc(html.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1] ?? "");
    const items = [...html.matchAll(/<dt>([^<]*)<\/dt>\n {6}<dd>([^<]*)<\/dd>/g)].map((m) => ({ name: unesc(m[1] ?? ""), line: unesc(m[2] ?? "") }));
    return { heading, items };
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
  <div class="reel-grid">
${vids}
  </div>
${qs}`;
    } else if (layout === "masonry") {
      layoutCss = `  & .reel-grid {
    --nn-feed-cols: ${cols};
    column-count: var(--nn-feed-cols);
    column-gap: 18px;
    @container (max-width: 559px) { & { column-count: 1; } }
  }
  & .reel { margin: 0 0 18px; break-inside: avoid; }`;
      body = `  <h2 class="band-title">${esc2(d.heading)}</h2>
  <div class="reel-grid">
${vids}
  </div>
${qs}`;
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
      const arrowHtml = arrows ? `  <button class="car-arrow car-prev" type="button" aria-label="Previous reels">\u2039</button>
  <button class="car-arrow car-next" type="button" aria-label="Next reels">\u203A</button>
` : "";
      let script = "";
      if (arrows || play) {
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
      body = `  <h2 class="band-title">${esc2(d.heading)}</h2>
  <div class="car${play ? " car-play" : ""}">
  <div class="car-strip">
${vids}
  </div>
${arrowHtml}</div>
${qs}`;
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
    const heading = unesc(html.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1] ?? "");
    const reels = [...html.matchAll(/<source src="([^"]+)" type="video\/mp4">/g)].map((m) => m[1] ?? "");
    const reelLabels = [...html.matchAll(/<video [^>]*aria-label="([^"]*)">/g)].map((m) => unesc(m[1] ?? ""));
    const quotes = [...html.matchAll(/<blockquote><p>([\s\S]*?)<\/p><\/blockquote>\s*<figcaption>&#9825; ([\d,]+) &middot; ([^<&]+)<\/figcaption>/g)].map((m) => ({ text: unesc((m[1] ?? "").replace(/<br\s*\/?>/g, "\n")), likes: Number((m[2] ?? "0").replace(/,/g, "")), when: (m[3] ?? "").trim() }));
    const columns = Number(html.match(/--nn-feed-cols:\s*(\d+)/)?.[1] ?? 2);
    const autoplay = html.includes("car-play") ? "on" : "off";
    const arrows = html.includes("car-arrow") ? "on" : "off";
    return { heading, reels, reelLabels, quotes, columns, autoplay, arrows };
  }
};

// shared/webnetes/catalog/citizens/contact.ts
var contactSpecs = [
  { name: "heading", tier: "recommended", type: "text", label: "Band title", description: "The band's title above the booking form." },
  { name: "note", tier: "recommended", type: "longtext", label: "Intro note", description: "The one-line promise under the title \u2014 what writing in earns the visitor." },
  { name: "cta", tier: "recommended", type: "text", label: "Button text", description: "The submit button's text \u2014 the words the visitor presses to send the form." },
  { name: "whatsapp", tier: "recommended", type: "text", label: "WhatsApp digits", description: "The number the WhatsApp link dials \u2014 digits only." },
  { name: "fieldStyle", tier: "advanced", type: "enum", label: "Field style", options: ["boxed", "underline"], law: "laws-over-taste", description: "How the fields draw \u2014 a boxed outline the eye can rest on (the default), or the quiet underline for bands that want to disappear." }
];
var contact = {
  kind: "contact",
  name: "Contact Form",
  category: "Forms",
  variants: ["form"],
  propSpecs: contactSpecs,
  defaults: () => ({ heading: "Say hello", note: "Write two lines \u2014 the reply comes the same day.", cta: "Say hello", whatsapp: "919876543210" }),
  render: (p, v) => {
    if (v !== void 0 && v !== "form") throw new WebnetesError(`citizen "contact": unknown variant "${v}" (known: "form")`);
    const d = p;
    return spine("contact", `.nn-contact {
  & .book-form {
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
    & .form-field:focus { outline: none; border-color: var(--accent, currentColor); box-shadow: 0 1px 0 var(--accent, currentColor); }
    /* a real :has: the label above the focused field takes the accent */
    & .form-label:has(+ .form-field:focus) { color: var(--accent, currentColor); }
    & .form-submit { justify-self: start; margin-top: 4px; padding: 12px 28px; font: inherit; font-size: 15px; color: var(--paper, #fff); background: var(--accent, #333); border: 1px solid var(--accent, currentColor); border-radius: 100px; cursor: pointer; }
  }
  & .book-alt { color: var(--soft, rgba(0,0,0,.55)); font-size: .95rem; }
}`) + `
  <h2 class="band-title">${esc2(d.heading)}</h2>
    <p>${mdLinks(esc2(d.note))}</p>
    <form class="book-form" novalidate>
      <label class="form-label" for="nn-contact-name">Your name</label>
      <input class="form-field ${d.fieldStyle === "underline" ? "is-underline" : "is-boxed"}" id="nn-contact-name" name="name" type="text" aria-describedby="nn-contact-error" required>
      <label class="form-label" for="nn-contact-need">What do you need</label>
      <input class="form-field ${d.fieldStyle === "underline" ? "is-underline" : "is-boxed"}" id="nn-contact-need" name="need" type="text" aria-describedby="nn-contact-error" required>
      <output class="form-error" id="nn-contact-error" role="alert"></output>
      <button class="form-submit" type="submit">${esc2(d.cta)}</button>
    </form>
    <p class="book-alt">Prefer to write directly? <a href="https://wa.me/${esc2(d.whatsapp)}">WhatsApp us</a>.</p>
${foot("contact")}`;
  },
  extract: (html) => {
    if (!html.includes('class="book-form"')) throw new WebnetesError(`citizen "contact" extract: the class="book-form" anchor is missing \u2014 this markup is not this citizen's render`);
    return {
      heading: unesc(html.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1] ?? ""),
      note: unesc(unmdLinks(html.match(/<\/h2>\s*<p>([\s\S]*?)<\/p>/)?.[1] ?? "")),
      cta: unesc(html.match(/<button class="form-submit"[^>]*>([^<]+)<\/button>/)?.[1] ?? ""),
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
      mark: unesc(html.match(/class="foot-mark">([^<]*)<\/p>/)?.[1] ?? ""),
      phone: unesc(html.match(/class="foot-tel"[^>]*>([^<]+)<\/a>/)?.[1] ?? ""),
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
    const shape = SHAPES.includes(d.shape) ? d.shape : void 0;
    if (!shape) {
      throw new WebnetesError(
        `citizen "image": unknown shape "${String(d.shape)}" (known: ${SHAPES.join(", ")})`
      );
    }
    const alt = String(d.alt ?? "");
    const focal = String(d.focal ?? "").trim();
    const focalStyle = focal ? ` style="object-position: ${esc2(focal)}"` : "";
    const figure = String(d.src ?? "").trim() === "" ? `  <figure class="pic shape-${shape} pic-empty" role="img" aria-label="${esc2(alt)}"></figure>` : `  <figure class="pic shape-${shape}">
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
    const shape = html.match(/<figure[^>]*class="pic shape-(free|arch|circle)/)?.[1];
    if (!shape) {
      throw new WebnetesError(
        `citizen "image" extract [${ctx}]: no shape class found \u2014 this markup is not this citizen's render`
      );
    }
    const imgTag = html.match(/<img ([^>]*)>/)?.[1] ?? "";
    const attr = (tag, name) => tag.match(new RegExp(`${name}="([^"]*)"`))?.[1];
    const alt = attr(imgTag, "alt") ?? html.match(/aria-label="([^"]*)"/)?.[1] ?? "";
    const src = attr(imgTag, "src") ?? "";
    const focal = (html.match(/object-position:\s*([^"]+)/)?.[1] ?? "").trim();
    return { src: unesc(src), alt: unesc(alt), shape, focal: unesc(focal) };
  }
};

// shared/webnetes/catalog/citizens/basics.ts
var TAGS = ["p", "h2", "h3", "h4"];
var textSpecs = [
  { name: "text", tier: "recommended", type: "longtext", label: "Text", description: "The paragraph itself \u2014 [label](https://url) makes a link, the DESIGN group sets its type." },
  { name: "tag", tier: "advanced", type: "enum", label: "Tag", options: [...TAGS], description: "Which element carries it \u2014 p for prose, h2/h3/h4 for a heading (the page's one h1 stays the hero's)." }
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
    const m = html.match(/<div[^>]*class="[^"]*nn-text[^"]*"[^>]*><(p|h2|h3|h4)[^>]*>([\s\S]*?)<\/\1><\/div>/);
    if (!m) throw new WebnetesError(`citizen "text" extract: the class="nn-text" anchor is missing \u2014 this markup is not this citizen's render`);
    return { text: unesc(unmdLinks(m[2] ?? "")), tag: TAGS.includes(m[1] ?? "") ? m[1] : "p" };
  }
};
var buttonSpecs = [
  { name: "label", tier: "recommended", type: "text", label: "Label", description: "The words on the button." },
  { name: "href", tier: "recommended", type: "text", label: "Points to", description: "Where it opens \u2014 an anchor (#section) or a path (/page)." }
];
var button = {
  kind: "button",
  name: "Button",
  category: "Basics",
  variants: ["cta"],
  propSpecs: buttonSpecs,
  defaults: () => ({ label: "Say hello", href: "#contact" }),
  render: (p, v) => {
    if (v !== void 0 && v !== "cta") throw new WebnetesError(`citizen "button": unknown variant "${v}" (known: "cta")`);
    const d = p;
    return spine("button", `& .btn { display: inline-block; margin: 0; }
`) + `
  <div class="nn-button"><a class="btn" href="${esc2(d.href)}">${esc2(d.label)}</a></div>
${foot("button")}`;
  },
  extract: (html) => {
    const m = html.match(/<div[^>]*class="[^"]*nn-button[^"]*"[^>]*>\s*<a[^>]*class="[^"]*\bbtn\b[^"]*"\s+href="([^"]*)">([^<]*)<\/a>\s*<\/div>/);
    if (!m) throw new WebnetesError(`citizen "button" extract: the class="nn-button" anchor is missing \u2014 this markup is not this citizen's render`);
    return { href: unesc(m[1] ?? ""), label: unesc(m[2] ?? "") };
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
var uiLabel = (block) => unesc((block.match(/<label[^>]*>([\s\S]*?)<\/label>/) ?? ["", ""])[1] ?? "");
var uiHelp = (block) => unesc((block.match(/<div class="ui-help">([\s\S]*?)<\/div>/) ?? ["", ""])[1] ?? "");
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
      placeholder: unesc((block.match(/placeholder="([^"]*)"/) ?? ["", ""])[1] ?? ""),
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
    const options = [...block.matchAll(/<option>([\s\S]*?)<\/option>/g)].map((x) => unesc(x[1] ?? ""));
    return { label: uiLabel(block), placeholder: unesc((block.match(/<option disabled selected>([\s\S]*?)<\/option>/) ?? ["", ""])[1] ?? ""), options, help: uiHelp(block) };
  }
};
var sliderSpecs = [
  ...labelField("slider"),
  { name: "min", tier: "recommended", type: "number", label: "Min", range: [0, 1e3] },
  { name: "max", tier: "recommended", type: "number", label: "Max", range: [1, 1e3] },
  { name: "value", tier: "recommended", type: "number", label: "Start at", range: [0, 1e3] }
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
    const num = (k) => Number((block.match(new RegExp(k + '="([\\d.-]+)"')) ?? ["", "0"])[1] ?? 0);
    return { label: uiLabel(block), min: num("min"), max: num("max"), value: num("value"), help: uiHelp(block) };
  }
};
var toggleSpecs = [
  { name: "label", tier: "recommended", type: "text", label: "Label", description: "The toggle's label, beside the switch." },
  { name: "on", tier: "recommended", type: "enum", label: "Starts", options: ["off", "on"], description: "Whether the switch starts on." }
];
var toggle = {
  kind: "ui-toggle",
  name: "Toggle",
  category: "UI Components",
  variants: ["switch"],
  propSpecs: toggleSpecs,
  defaults: () => ({ label: "Email me updates", on: "off" }),
  render: (p, v) => {
    if (v !== void 0 && v !== "switch") throw new WebnetesError(`citizen "ui-toggle": unknown variant "${v}" (known: "switch")`);
    const d = p;
    const on = d.on === "on";
    return uiSpine("toggle", css + `& .ui-switch { appearance: none; width: 44px; height: 24px; border-radius: 999px; background: var(--line, rgba(0,0,0,.2)); position: relative; cursor: pointer; transition: background .2s; }
  & .ui-switch:checked { background: var(--accent, currentColor); }
  & .ui-switch::after { content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: #fff; transition: left .2s; }
  & .ui-switch:checked::after { left: 23px; }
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
    const labelStart = html.indexOf("<label", html.indexOf('class="nn-ui-rating"'));
    const label = unesc((html.slice(labelStart, html.indexOf("</label>", labelStart)).match(/>([\s\S]*)$/) ?? ["", ""])[1] ?? "");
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
      placeholder: unesc((block.match(/placeholder="([^"]*)"/) ?? ["", ""])[1] ?? ""),
      rows: Number((block.match(/rows="(\d+)"/) ?? ["", "5"])[1] ?? 5),
      help: uiHelp(block)
    };
  }
};
var numberSpecs = [
  ...labelField("number input"),
  { name: "min", tier: "recommended", type: "number", label: "Min", range: [-1e4, 1e4] },
  { name: "max", tier: "recommended", type: "number", label: "Max", range: [-1e4, 1e4] },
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
    const num = (k, dflt) => Number((block.match(new RegExp("\\s" + k + '="(-?[\\d.]+)"')) ?? ["", String(dflt)])[1] ?? dflt);
    return {
      label: uiLabel(block),
      placeholder: unesc((block.match(/placeholder="([^"]*)"/) ?? ["", ""])[1] ?? ""),
      min: num("min", 0),
      max: num("max", 100),
      step: num("step", 1),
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
    const labels = [...block.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map((x) => unesc(x[1] ?? ""));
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
      accept: unesc((block.match(/accept="([^"]*)"/) ?? ["", ""])[1] ?? ""),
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
      placeholder: unesc((block.match(/placeholder="([^"]*)"/) ?? ["", ""])[1] ?? ""),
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
    const labels = [...block.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map((x) => unesc(x[1] ?? ""));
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
      options: [...block.matchAll(/<option>([\s\S]*?)<\/option>/g)].map((x) => unesc(x[1] ?? "")),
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
      tags: [...block.matchAll(/<span class="ui-tag">([^<]*)<\/span>/g)].map((x) => unesc(x[1] ?? "")),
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
    const labels = [...block.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map((x) => unesc(x[1] ?? ""));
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
      placeholder: unesc((block.match(/placeholder="([^"]*)"/) ?? ["", ""])[1] ?? ""),
      suggestions: [...block.matchAll(/<option value="([^"]*)"><\/option>/g)].map((x) => unesc(x[1] ?? "")),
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
    const cards = items.map((it) => {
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
${cards}
    </div>
${foot("repeater")}`;
  },
  extract: (html) => {
    if (!html.includes('class="nn-repeater"') && !html.includes("rp-grid")) throw new WebnetesError(`citizen "repeater" extract: the class="nn-repeater" anchor is missing \u2014 this markup is not this citizen's render`);
    const heading = unesc((html.match(/<h2 class="band-title">([^<]*)<\/h2>/) ?? ["", ""])[1] ?? "");
    const cols = (html.match(/repeat\((\d)/) ?? [])[1];
    const cards = [...html.matchAll(/<div class="rp-card">\s*<div class="rp-title">([^<]*)<\/div>\s*<div class="rp-text">([\s\S]*?)<\/div>\s*<\/div>/g)].map((m) => ({ title: unesc(m[1] ?? ""), text: unmdLinks(unesc((m[2] ?? "").trim())) }));
    return {
      heading,
      columns: cols === "2" ? "two" : cols === "4" ? "four" : "three",
      ...cards.length ? { stats: cards, titleField: "title", textField: "text" } : {}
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
    const heading = unesc((html.match(/<h2 class="band-title">([^<]*)<\/h2>/) ?? ["", ""])[1] ?? "");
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
    const cells = [...html.matchAll(/<div class="nn-cell">\s*<div class="nn-cell-title">([^<]*)<\/div>\s*<div class="nn-cell-text">([\s\S]*?)<\/div>\s*<\/div>/g)].map((m) => ({ cell: [unesc(m[1] ?? ""), unmdLinks(unesc((m[2] ?? "").trim()))].filter(Boolean).join(" | ") }));
    return {
      heading,
      cols: cols.join(","),
      rows: rows.join(","),
      gap,
      cells
    };
  }
};

// shared/webnetes/catalog/registry.ts
var BY_KIND = new Map(
  [navbar, hero, proof, story, ledger, feed, contact, footer, image, text, button, box, textInput, dropdown, slider, toggle, checkbox, rating, textArea, numberInput, radioGroup, dateInput, fileUpload, searchInput, checksGroup, timeInput, multiSelect, tagsInput, captcha, autoComplete, repeater, grid].map((c) => [c.kind, c])
);
function citizen(kind) {
  const c = BY_KIND.get(kind);
  if (!c) throw new Error(`catalog: no citizen named "${kind}" \u2014 the known kinds are: ${citizenKinds().join(", ")}`);
  return c;
}
function citizenKinds() {
  return [...BY_KIND.keys()];
}

// workers/edge/worker.ts
var worker_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const host = (request.headers.get("host") || "").toLowerCase().split(":")[0] ?? "";
    const suffix = "." + APEX;
    const candidate = host.endsWith(suffix) ? host.slice(0, -suffix.length) : null;
    const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*(~[a-z0-9]+(-[a-z0-9]+)*)?$/;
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
        const token = auth.slice(7);
        const parts = token.split(".");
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
    if (url.pathname.startsWith("/site/") && request.method === "GET") {
      const slug2 = decodeURIComponent(url.pathname.slice("/site/".length));
      if (!SLUG_RE.test(slug2)) return json({ ok: false, error: `illegal slug "${slug2}"` }, 400);
      const raw = await env.STUDIO_SITES.get("site:" + slug2);
      if (!raw) {
        const nf = await env.ASSETS.fetch(new Request(new URL("/404.html", url.origin), request));
        return new Response(nf.body, { status: 404, headers: nf.headers });
      }
      try {
        const stored = JSON.parse(raw);
        const html = composePage(stored.model, citizen);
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
      if (!SLUG_RE.test(slug2)) return json({ ok: false, error: `illegal slug "${slug2}"` }, 400);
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
      if (!SLUG_RE.test(slug2)) return json({ ok: false, error: `illegal slug "${slug2}"` }, 400);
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
      if (!SLUG_RE.test(slug2)) return json({ ok: false, error: `illegal slug "${slug2}"` }, 400);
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
        const bytes = JSON.stringify(libs);
        if (bytes.length > 512e3) return json({ ok: false, error: "the asset library is over 512 KB" }, 413);
        await env.STUDIO_SITES.put(key, JSON.stringify({ slug: slug2, libraries: libs, savedAt: Date.now() }));
        return json({ ok: true, slug: slug2, count: libs.length });
      }
      const raw = await env.STUDIO_SITES.get(key);
      return json({ ok: true, slug: slug2, libraries: raw ? JSON.parse(raw).libraries ?? [] : [] });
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
      if (!SLUG_RE.test(slug2)) return json({ ok: false, error: `illegal slug "${slug2}"` }, 400);
      const model = body.model;
      if (!model || typeof model !== "object" || !model.slots) return json({ ok: false, error: "the model carries no slots" }, 400);
      const bytes = JSON.stringify(model);
      if (bytes.length > 2e6) return json({ ok: false, error: "the model is over 2 MB" }, 413);
      await env.STUDIO_SITES.put("site:" + slug2, JSON.stringify({ slug: slug2, model, savedAt: Date.now() }));
      if (env.CF_GLOBAL_KEY && env.CF_EMAIL) {
        const siteHost = slug2 + ".nanonetes.com";
        const cfHeaders = { "X-Auth-Email": env.CF_EMAIL, "X-Auth-Key": env.CF_GLOBAL_KEY, "content-type": "application/json" };
        const zoneId = "295c60d741d85526055460881b2d77e0";
        const cfCall = (method, path, body2) => fetch("https://api.cloudflare.com/client/v4" + path, {
          method,
          headers: cfHeaders,
          body: body2 ? JSON.stringify(body2) : null
        }).then((r) => r.json()).catch(() => null);
        const dns = await cfCall("POST", `/zones/${zoneId}/dns_records`, {
          type: "CNAME",
          name: siteHost,
          content: "nanonetes.pages.dev",
          proxied: true,
          comment: "the studio site: " + slug2
        });
        if (dns?.success === true) {
          const acctId = "87126963bd48f158786778253ca7c398";
          await cfCall("POST", `/accounts/${acctId}/pages/projects/nanonetes/domains`, { name: siteHost });
        }
      }
      return json({ ok: true, slug: slug2 });
    }
    if (url.pathname.startsWith("/api/site/") && request.method === "GET") {
      const slug2 = decodeURIComponent(url.pathname.slice("/api/site/".length));
      if (!SLUG_RE.test(slug2)) return json({ ok: false, error: `illegal slug "${slug2}"` }, 400);
      const raw = await env.STUDIO_SITES.get("site:" + slug2);
      if (!raw) return json({ ok: false, reason: `"${slug2}" was not built by the studio \u2014 it opens read-only until it is` }, 404);
      return json({ ok: true, slug: slug2, model: JSON.parse(raw).model });
    }
    if (url.pathname === "/api/citizens" || url.pathname === "/api/templates") {
      const file = "/assets/studio/" + url.pathname.slice(5) + ".json";
      return env.ASSETS.fetch(new Request(new URL(file, url.origin), request));
    }
    if (candidate === null || candidate === "" || candidate === "www") {
      return env.ASSETS.fetch(request);
    }
    if (candidate === "crm") {
      if (url.pathname === "/" || url.pathname === "") {
        return env.ASSETS.fetch(new Request(new URL("/crm/", url.origin), request));
      }
      return env.ASSETS.fetch(request);
    }
    if (candidate === "studio") {
      if (url.pathname === "/" || url.pathname === "") {
        return env.ASSETS.fetch(new Request(new URL("/studio/", url.origin), request));
      }
      return env.ASSETS.fetch(request);
    }
    let slug = null;
    const SITES_MAP = SITES;
    if (!candidate.includes(".") && SITES_MAP[candidate]) {
      slug = candidate;
    }
    if (!slug && !candidate.includes(".") && SLUG_RE.test(candidate)) {
      const raw = await env.STUDIO_SITES.get("site:" + candidate);
      if (raw) {
        try {
          const stored = JSON.parse(raw);
          const html = composePage(stored.model, citizen);
          return new Response(html, { status: 200, headers: { "content-type": "text/html; charset=utf-8" } });
        } catch (e) {
          return json({ ok: false, error: "the stored model failed to compose: " + String(e).slice(0, 120) }, 500);
        }
      }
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
  worker_default as default
};
