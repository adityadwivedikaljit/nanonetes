(()=>{var d=class extends Error{};var oe=e=>e.replaceAll("&#x27;","'").replaceAll("&#39;","'").replaceAll("&quot;",'"').replaceAll("&amp;","&"),U=e=>e.replaceAll("&","&amp;").replaceAll("'","&#x27;").replaceAll('"',"&quot;"),ee=e=>e.replace(/\[([^\]]+)\]\((https?:[^\s)'"<>]+)\)/g,'<a href="$2" rel="noopener">$1</a>'),ue=e=>e.replace(/<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g,"[$2]($1)");function ae(e,t,n){throw new d(`component "${e}" drifted in ${t}: ${n}`)}function je(e,t,n,r){let o=e.match(new RegExp(t.source,t.flags.replace("g","")));return o||ae(n,r,"region not found"),o[0]}var ct=["site","stack"],dt=/<header class="site[^"]*">[\s\S]*?<\/header>/,In=/<span class="brand-mark">([^<]*)<\/span>/,Ln=/<span><strong>([\s\S]*?)<\/strong><br>/,Pn=/<small class="mono" style="font-size:11px;color:var\(--soft\);letter-spacing:\.1em">([^<]*)<\/small>/,Nn=/<a class="brand" href="([^"]*)">/,Dn=/<nav class="site-nav" aria-label="([^"]*)">/,jn=/<a href="([^"]*)">([^<]*)<\/a>/g;function pt(e,t){return je(e,dt,"navbar",t)}function Bn(e,t){let n=dt.test(e)&&e.match(/^<header/)?.index===0?e:pt(e,t),r=(l,k)=>{let S=n.match(l);return(!S||S[1]===void 0)&&ae("navbar",t,`field "${k}" not found`),S[1]},o=n.match(Dn);o||ae("navbar",t,'field "nav" not found');let i=o.index+o[0].length,s=n.indexOf("</nav>",i);s<0&&ae("navbar",t,'field "nav" not closed');let c=[...n.slice(i,s).matchAll(jn)].map(l=>({href:oe(l[1]),label:oe(l[2])}));return c.length||ae("navbar",t,"nav has no links"),{brandHref:oe(r(Nn,"brand href")),mark:oe(r(In,"mark")),name:oe(r(Ln,"name")),craftUpper:oe(r(Pn,"craft")),navLabel:oe(o[1]),links:c}}function Vn(e){let t=e.links.map(n=>`<a href="${U(n.href)}">${U(n.label)}</a>`).join("");return`<header class="site">
  <a class="brand" href="${U(e.brandHref)}"><span class="brand-mark">${U(e.mark)}</span>
    <span><strong>${U(e.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${U(e.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${U(e.navLabel)}">
    ${t}
  </nav>
</header>`}function Hn(e){let t=e.links.map(r=>`<a href="${U(r.href)}">${U(r.label)}</a>`).join("");return`<header class="site stack">
  <style>header.site.stack{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}header.site.stack .site-nav{display:flex;flex-wrap:wrap;gap:16px;justify-content:center}</style>
  <a class="brand" href="${U(e.brandHref)}"><span class="brand-mark">${U(e.mark)}</span>
    <span><strong>${U(e.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${U(e.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${U(e.navLabel)}">
    ${t}
  </nav>
</header>`}function lt(e,t="site"){return t==="site"?Vn(e):t==="stack"?Hn(e):ae("navbar","(render)",`unknown variant "${t}" (known: ${ct.join(", ")})`)}var ut={kind:"navbar",variants:ct,tokens:["--soft"],extract:Bn,render:lt,apply(e,t,n,r="site"){let o=pt(e,n),i=lt(t,r);return o===i?e:e.replace(o,()=>i)}};var Wn=(e,t)=>`<style>[data-component="${e}"]{container-type:inline-size;display:block}</style>
<div data-component="${e}">
${t}
</div>`,Be=(e,t,n,r,o,i,s)=>({kind:e,name:t,category:n,variants:r,propSpecs:o,defaults:i,render:(c,l)=>Wn(e,s.render(c,l)),extract:(c,l)=>s.extract(c,l??"catalog")});var Fn=`<style>
[data-component="navbar"]{border-bottom:1px solid var(--line,rgba(0,0,0,.15));padding:14px 20px;display:flex;align-items:baseline;gap:14px}
[data-component="navbar"] .brand{text-decoration:none;font-family:var(--display,Georgia,serif);font-size:1.05rem}
[data-component="navbar"] .brand strong{font-weight:650}
[data-component="navbar"] nav{margin-inline-start:auto;display:flex;gap:10px}
[data-component="navbar"] nav a{text-decoration:none;font-family:var(--label,system-ui,sans-serif);font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;color:var(--soft,rgba(0,0,0,.6))}
[data-component="navbar"] nav a:hover{color:var(--accent,currentColor)}
</style>`,mt=(()=>{let e=Be("navbar","Navigation","Headers",["site","stack"],[{name:"name",tier:"recommended",type:"text",label:"Business name",description:"The business name the header opens every page with."},{name:"links",tier:"recommended",type:"list",label:"Nav items",item:{name:"link",tier:"recommended",type:"text",label:"Link",description:"One menu entry \u2014 the label shown in the nav and the anchor it opens."},description:"The menu across the top, in order \u2014 each entry's label and the section it scrolls to."},{name:"craftUpper",tier:"advanced",type:"text",label:"Craft line (small caps)",description:"The small-caps craft line beside the name \u2014 the trade, in capitals."}],()=>({brandHref:"#top",mark:"YM",name:"Your Business Name",craftUpper:"YOUR CRAFT LINE",navLabel:"Site",links:[{label:"Story",href:"#story"}]}),ut),t=e.render;return e.render=(n,r)=>Fn+t(n,r),e})();var Re=["atelier","centered","split","editorial","ledger"],Mn={atelier:"section.hero.atelier{display:flex;flex-direction:column;gap:30px;max-width:760px}",centered:"section.hero.centered{display:flex;flex-direction:column;align-items:center;text-align:center}",split:"section.hero.split{display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:center}",editorial:"section.hero.editorial{display:grid;gap:34px}",ledger:"section.hero.ledger{display:grid;gap:26px;border-left:3px solid var(--accent);padding-left:26px}"},qn=/<section class="hero[^"]*">[\s\S]*?<\/section>/,_n=/<p class="kicker">([\s\S]*?)<\/p>/,Gn=/<h1>([\s\S]*?)<\/h1>/,Un=/<p class="lede">([\s\S]*?)<\/p>/,Yn=/<div class="facts mono">\s*<span>([\s\S]*?)<\/span>/,Jn=/<a class="(btn[^"]*)" href="([^"]*)">([^<]*)<\/a>/g;function ht(e,t){return je(e,qn,"hero",t)}function ft(e,t){let n=/<section class="hero/.test(e)&&/^<section class="hero/.test(e.trim())?e:ht(e,t),r=n.match(/<section class="(hero[^"]*)"/)?.[1];r||ae("hero",t,"section class not found");let o=r.split(/\s+/);(o[0]!=="hero"||o.length!==2)&&ae("hero",t,`class "${r}" is not "hero <variant>"`);let i=Re.find(l=>l===o[1]);i||ae("hero",t,`unknown variant "${o[1]}"`);let s=(l,k)=>{let S=n.match(l);return(!S||S[1]===void 0)&&ae("hero",t,`field "${k}" not found`),S[1]},c=[...n.matchAll(Jn)].map(l=>({cls:oe(l[1]),href:l[2],label:oe(l[3])}));return c.length||ae("hero",t,"no actions found"),{variant:i,veil:n.includes('class="hero-veil"'),kicker:oe(s(_n,"kicker")),headline:oe(s(Gn,"headline")),lede:oe(ue(s(Un,"lede"))),credentials:oe(s(Yn,"credentials")),actions:c}}function gt(e){let t=e.actions.map(r=>`      <a class="${U(r.cls)}" href="${r.href}">${U(r.label)}</a>`).join(`
`),n=e.veil?`      <div class="hero-veil" aria-hidden="true"></div>
`:"";return`<section class="hero ${e.variant}">
`+n+`    <p class="kicker">${U(e.kicker)}</p>
    <h1>${U(e.headline)}</h1>
    <p class="lede">${ee(U(e.lede))}</p>
    <div class="facts mono">
      <span>${U(e.credentials)}</span>
    </div>
    <div class="actions">
${t}
    </div>
  </section>`}function bt(e){let t=`<style>${Mn[e.variant]}</style>`;return gt(e).replace(`<section class="hero ${e.variant}">
`,`<section class="hero ${e.variant}">
      ${t}
`)}function Xn(e,t){return ft(e,t).variant}function Kn(e,t,n,r){let o=r??t.variant;Re.includes(o)||ae("hero",n,`unknown variant "${o}" (known: ${Re.join(", ")})`);let i=ht(e,n);if(Xn(i,n)===o)return e;let s=bt({...t,variant:o});return i===s?e:e.replace(i,()=>s)}var yt={kind:"hero",variants:Re,tokens:["--accent","--soft"],extract:ft,render:(e,t)=>{let n=t??e.variant;return Re.includes(n)||ae("hero","(render)",`unknown variant "${t}"`),bt({...e,variant:n})},apply:(e,t,n,r)=>Kn(e,t,n,r),renderShipped:gt};var Zn={arch:'<svg viewBox="0 0 400 500" style="right:4%;top:12%;width:min(38%,340px);opacity:.9" aria-hidden="true"><path d="M200 40 C 90 40 40 140 40 250 L 40 460 L 360 460 L 360 250 C 360 140 310 40 200 40 Z" fill="none" stroke="var(--accent)" stroke-width="1.5" opacity=".55"/><path d="M200 80 C 120 80 80 160 80 255 L 80 460" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".35"/><circle cx="200" cy="190" r="52" fill="var(--accent)" opacity=".12"/><circle cx="200" cy="190" r="26" fill="var(--accent)" opacity=".2"/></svg>',sun:'<svg viewBox="0 0 300 300" style="right:6%;top:8%;width:min(30%,260px)" aria-hidden="true"><circle cx="150" cy="150" r="70" fill="var(--accent)" opacity=".14"/><circle cx="150" cy="150" r="46" fill="var(--accent)" opacity=".2"/><line x1="150" y1="14" x2="150" y2="46" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="150" y1="254" x2="150" y2="286" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="14" y1="150" x2="46" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="254" y1="150" x2="286" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="54" y1="54" x2="77" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="223" y1="223" x2="246" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="246" y1="54" x2="223" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="77" y1="223" x2="54" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/></svg>',waves:'<svg viewBox="0 0 600 240" style="left:0;bottom:0;width:100%;opacity:.5" aria-hidden="true" preserveAspectRatio="none"><path d="M0 160 C 100 100 200 220 300 160 C 400 100 500 220 600 160 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".08"/><path d="M0 190 C 100 130 200 250 300 190 C 400 130 500 250 600 190 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".12"/><path d="M0 120 C 100 60 200 180 300 120 C 400 60 500 180 600 120" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".3"/></svg>',grid:'<svg viewBox="0 0 400 400" style="right:4%;top:10%;width:min(32%,300px);opacity:.5" aria-hidden="true"><line x1="0" y1="0" x2="0" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="70" y1="0" x2="70" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="140" y1="0" x2="140" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="210" y1="0" x2="210" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="280" y1="0" x2="280" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="350" y1="0" x2="350" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="70" x2="400" y2="70" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="140" x2="400" y2="140" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="210" x2="400" y2="210" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="280" x2="400" y2="280" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="350" x2="400" y2="350" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><circle cx="210" cy="210" r="90" fill="none" stroke="var(--accent)" stroke-width="1.4" opacity=".5"/><circle cx="210" cy="210" r="60" fill="var(--accent)" opacity=".08"/></svg>'},Qn={atelier:"arch",centered:"sun",split:"grid",editorial:"waves",ledger:"grid"},xt=(()=>{let e=Be("hero","Hero Section","Sections",["atelier","centered","split","editorial","ledger"],[{name:"headline",tier:"recommended",type:"text",label:"Headline",description:"The page's opening line \u2014 the largest words on the site, set as the h1."},{name:"actions",tier:"recommended",type:"list",label:"Buttons",item:{name:"action",tier:"recommended",type:"text",label:"Button",description:"One call-to-action - the label on the button and where it points."},description:"The hero call-to-action buttons, in order."},{name:"lede",tier:"recommended",type:"longtext",label:"Lede",description:"The sentence under the headline \u2014 what you do, in one breath."},{name:"variant",tier:"recommended",type:"enum",label:"Chrome",options:["atelier","centered","split","editorial","ledger"],description:"Which chrome dresses the hero \u2014 the layout and ornament the headline sits in."},{name:"veil",tier:"advanced",type:"enum",label:"Veil",options:["on","off"],description:"A soft accent glow layered behind the headline \u2014 'off' keeps the background plain."}],()=>({variant:"atelier",veil:!1,kicker:"THE MAKING",headline:"Rooms that hold lives.",lede:"Measured, made, handed over.",credentials:"SINCE 2012",actions:[{cls:"btn primary",href:"#contact",label:"Begin with a plan"}]}),yt),t=e.render;return e.render=(n,r)=>{let o=t(n,r),i=r??n.variant??"atelier",s=Zn[Qn[i]??"arch"]??"";return o.replace(/(<section class="hero [^"]*">)/,`$1
      <div class="hero-art">${s}</div>`)},e})();var ce={xs:480,sm:768,md:1024,lg:1280,xl:1536};var a=e=>e.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),m=e=>e.split("&quot;").join('"').split("&lt;").join("<").split("&gt;").join(">").split("&amp;").join("&"),wt=e=>String(e).replace(/\B(?=(\d{3})+(?!\d))/g,","),E=(e,t)=>`<style>
@layer nn-${e} {
  .nn-${e} {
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
    @media (max-width: ${ce.xs}px) { & { padding-inline: 2px; } }
  }
}
@layer nn-${e} {
${t}
}
</style>
<section class="nn-${e}" data-component="${e}">`,v=e=>"</section>";var er=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title, shown with the chapter marker."},{name:"stats",tier:"recommended",type:"enum",label:"Stat rows",options:["two","three"],description:"How many rows the strip carries \u2014 two for a quiet practice, three when the numbers earn the space."},{name:"numeralScale",tier:"advanced",type:"range",label:"Numeral size (rem)",range:[1.6,3.4],step:.1,unit:"rem",description:"How large the stat numerals render, in rem."}],vt={kind:"proof",name:"Stats",category:"Sections",variants:["rows"],propSpecs:er,defaults:()=>({heading:"The practice",stats:[{value:"8,145",label:"people follow the work"},{value:"73",label:"reels published"}]}),render:(e,t)=>{if(t!==void 0&&t!=="rows")throw new d(`citizen "proof": unknown variant "${t}" (known: "rows")`);let n=e,r=(n.stats??[]).map(o=>`    <p class="proof-row"><strong>${a(o.value)}</strong><span>${a(o.label)}</span></p>`).join(`
`);return E("proof",`.nn-proof {
  & .proof-row {
    display: flex;
    align-items: baseline;
    gap: 16px;
    padding: 14px 0;
    border-bottom: 1px solid var(--line, rgba(0,0,0,.12));
    margin: 0;
    & strong { font-weight: 400; font-size: ${n.numeralScale??2.6}rem; line-height: 1; min-width: 3.2ch; }
    & span { font-family: var(--label, system-ui, sans-serif); font-size: 11px; letter-spacing: .18em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.55)); }
  }
  /* a real :has: hover any row and the chapter marker takes the accent */
  &:has(.proof-row:hover) .band-title::after { background: var(--accent, currentColor); flex-basis: 72px; }
  @media (max-width: ${ce.xs}px) { & .proof-row { gap: 10px; } }
}`)+`
  <h2 class="band-title">${a(n.heading)}</h2>
${r}
${v("proof")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new d(`citizen "proof" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=m(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<p class="proof-row"><strong>([^<]*)<\/strong><span>([^<]*)<\/span><\/p>/g)].map(r=>({value:m(r[1]??""),label:m(r[2]??"")}));return{heading:t,stats:n}}};var tr=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The section's title, drawn above the chapters with the marker beneath it."},{name:"chapters",tier:"recommended",type:"longtext",label:"Chapters",description:"The chapter bodies \u2014 each heading in small caps, its lines of prose beneath."},{name:"chapterMarker",tier:"advanced",type:"enum",label:"Chapter marker",options:["tick","none"],description:"The short accent tick under the title \u2014 'none' hides it for a quieter section."}],kt={kind:"story",name:"Text Section",category:"Sections",variants:["chapters"],propSpecs:tr,defaults:()=>({heading:"How we work",chapters:[{heading:"The making",lines:["A measured survey first.","Nothing is bought before the plan is agreed on paper."]}]}),render:(e,t)=>{if(t!==void 0&&t!=="chapters")throw new d(`citizen "story": unknown variant "${t}" (known: "chapters")`);let n=e,r=n.chapterMarker==="none"?"display:none":'content:"";height:1px;flex:0 0 44px;background:var(--accent-soft,rgba(0,0,0,.15))',o=(n.chapters??[]).map(i=>`    <h3>${a(i.heading)}</h3>
${(i.lines??[]).map(s=>`    <p>${ee(a(s))}</p>`).join(`
`)}`).join(`
`);return E("story",`.nn-story {
  & .band-title {
    &::after { ${r} }
    /* a real :has: a chapter heading directly after the title tightens the gap */
    &:has(+ h3) { margin-block-end: 12px; }
  }
  & h3 { font-family: var(--label, system-ui, sans-serif); font-size: .78rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); margin: 26px 0 8px; }
  & h3:first-of-type { margin-top: 0; }
  & p { margin: 0 0 14px; line-height: 1.72; }
}`)+`
  <h2 class="band-title">${a(n.heading)}</h2>
${o}
${v("story")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new d(`citizen "story" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=m(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<h3>([^<]*)<\/h3>\n((?: {4}<p>[\s\S]*?<\/p>\n?)+)/g)].map(r=>({heading:m(r[1]??""),lines:[...(r[2]??"").matchAll(/<p>([\s\S]*?)<\/p>/g)].map(o=>m(ue(o[1]??"")))}));return{heading:t,chapters:n}}};var nr=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The promise line above the ledger \u2014 what the practice takes on."},{name:"items",tier:"recommended",type:"longtext",label:"Ledger entries",description:"Each entry is a name over a line: the service in small caps, its one-sentence description below."},{name:"accentEdge",tier:"advanced",type:"enum",label:"Entry edge",options:["bottom","left"],law:"laws-over-taste",description:"Where the accent rule sits \u2014 a hairline under each entry, or a bar down the name's left edge."}],$t={kind:"ledger",name:"Services List",category:"Sections",variants:["ledger"],propSpecs:nr,defaults:()=>({heading:"What we take on",items:[{name:"Full homes",line:"Concept to handover, one accountable team."}]}),render:(e,t)=>{if(t!==void 0&&t!=="ledger")throw new d(`citizen "ledger": unknown variant "${t}" (known: "ledger")`);let n=e,r=n.accentEdge==="left"?".nn-ledger dt{border-inline-start:3px solid var(--accent,currentColor);padding-inline-start:10px}":".nn-ledger dd{border-bottom:1px solid var(--line,rgba(0,0,0,.12));padding-bottom:16px}",o=(n.items??[]).map(i=>`      <dt>${a(i.name)}</dt>
      <dd>${a(i.line)}</dd>`).join(`
`);return E("ledger",`.nn-ledger {
  margin: 22px 0 0;
  display: grid;
  & dt { font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); padding-top: 16px; transition: color .2s; }
  & dd { margin: 6px 0 0; }
  /* a real :has: hovering an entry returns its name to full ink */
  &:has(dd:hover) dt { color: var(--ink, currentColor); }
  ${r}
}`)+`
  <h2 class="band-title">${a(n.heading)}</h2>
    <dl class="ledger nn-ledger">
${o}
    </dl>
${v("ledger")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new d(`citizen "ledger" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=m(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<dt>([^<]*)<\/dt>\n {6}<dd>([^<]*)<\/dd>/g)].map(r=>({name:m(r[1]??""),line:m(r[2]??"")}));return{heading:t,items:n}}};var rr=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The line above the questions \u2014 usually 'Questions', or 'Before you book'."},{name:"items",tier:"recommended",type:"longtext",label:"Questions & answers",description:"Each entry is a question over its answer; the answer stays hidden until the question is opened."}],St={kind:"faq",name:"FAQ",category:"Sections",variants:["accordion"],propSpecs:rr,defaults:()=>({heading:"Questions",items:[{q:"What happens in the first session?",a:"We talk \u2014 you set the pace, and nothing is decided for you."},{q:"Is everything confidential?",a:"Yes. What you say stays in the room, within the limits we agree on day one."}]}),render:(e,t)=>{if(t!==void 0&&t!=="accordion")throw new d(`citizen "faq": unknown variant "${t}" (known: "accordion")`);let n=e,r=(n.items??[]).map(o=>`      <details class="faq-item">
        <summary>${a(o.q)}</summary>
        <p>${a(o.a)}</p>
      </details>`).join(`
`);return E("faq",`.faq-box {
  margin: 22px 0 0;
  max-width: 66ch;
  & .faq-item { border-bottom: 1px solid var(--line, rgba(0,0,0,.12)); }
  & summary { cursor: pointer; list-style: none; padding: 16px 28px 16px 0; position: relative; font-family: var(--display, Georgia, serif); font-size: 1.05rem; }
  & summary::-webkit-details-marker { display: none; }
  & summary::after { content: "+"; position: absolute; right: 2px; top: 13px; color: var(--accent, currentColor); font-size: 1.2rem; line-height: 1; }
  & details[open] summary::after { content: "\\2212"; }
  & .faq-item p { margin: 0 0 18px; }
}`)+`
  <h2 class="band-title">${a(n.heading)}</h2>
    <div class="faq-box">
${r}
    </div>
${v("faq")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new d(`citizen "faq" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=m(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<details class="faq-item">\s*<summary>([^<]*)<\/summary>\s*<p>([^<]*)<\/p>\s*<\/details>/g)].map(r=>({q:m(r[1]??""),a:m(r[2]??"")}));return{heading:t,items:n}}};var ir=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The line above the quotes \u2014 usually 'In their words'."},{name:"items",tier:"recommended",type:"longtext",label:"Quotes",description:"Each entry is a quote, the name of the person who said it, and a short line about them."}],Tt={kind:"testimonials",name:"Testimonials",category:"Sections",variants:["quotes"],propSpecs:ir,defaults:()=>({heading:"In their words",items:[{quote:"I came in exhausted and left with a plan I could actually keep.",name:"A. Sharma",role:"twelve weeks in"},{quote:"The first session made more sense than a year of reading on my own.",name:"R. Iyer",role:"parent"}]}),render:(e,t)=>{if(t!==void 0&&t!=="quotes")throw new d(`citizen "testimonials": unknown variant "${t}" (known: "quotes")`);let n=e,r=(n.items??[]).map(o=>`      <figure class="testi">
        <blockquote>${a(o.quote)}</blockquote>
        <figcaption><span class="testi-name">${a(o.name)}</span><span class="testi-role">${a(o.role)}</span></figcaption>
      </figure>`).join(`
`);return E("testimonials",`.testi-grid {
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
}`)+`
  <h2 class="band-title">${a(n.heading)}</h2>
    <div class="testi-grid">
${r}
    </div>
${v("testimonials")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new d(`citizen "testimonials" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=m(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<figure class="testi">\s*<blockquote>(.*?)<\/blockquote>\s*<figcaption><span class="testi-name">([^<]*)<\/span><span class="testi-role">([^<]*)<\/span><\/figcaption>\s*<\/figure>/g)].map(r=>({quote:m(or(r[1]??"")),name:m(r[2]??""),role:m(r[3]??"")}));return{heading:t,items:n}}};function or(e){return e.replace(/^\u201C/,"").replace(/\u201D$/,"")}var ar=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The line above the tiers \u2014 usually 'Fees' or 'Ways to work together'."},{name:"items",tier:"recommended",type:"longtext",label:"Tiers",description:"Each tier is a name, a price, a period, and the features listed under it, one per line."}],zt={kind:"pricing",name:"Pricing",category:"Sections",variants:["tiers"],propSpecs:ar,defaults:()=>({heading:"Ways to work together",items:[{name:"Single session",price:"\u20B92,500",period:"50 minutes",features:["One focused hour","A written summary","A next step you can start"]},{name:"Six sessions",price:"\u20B913,500",period:"six weeks",features:["Weekly, same time","Between-session notes","A plan reviewed at the end"]}]}),render:(e,t)=>{if(t!==void 0&&t!=="tiers")throw new d(`citizen "pricing": unknown variant "${t}" (known: "tiers")`);let n=e,r=(n.items??[]).map(o=>`      <article class="tier">
        <h3>${a(o.name)}</h3>
        <p class="tier-price">${a(o.price)}<span class="tier-period">${a(o.period)}</span></p>
        <ul class="tier-feats">${(o.features??[]).map(i=>`<li>${a(i)}</li>`).join("")}</ul>
      </article>`).join(`
`);return E("pricing",`.tier-grid {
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
}`)+`
  <h2 class="band-title">${a(n.heading)}</h2>
    <div class="tier-grid">
${r}
    </div>
${v("pricing")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new d(`citizen "pricing" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=m(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<article class="tier">\s*<h3>([^<]*)<\/h3>\s*<p class="tier-price">([^<]*)<span class="tier-period">([^<]*)<\/span><\/p>\s*<ul class="tier-feats">([\s\S]*?)<\/ul>\s*<\/article>/g)].map(r=>({name:m(r[1]??""),price:m(r[2]??""),period:m(r[3]??""),features:[...(r[4]??"").matchAll(/<li>([^<]*)<\/li>/g)].map(o=>m(o[1]??""))}));return{heading:t,items:n}}};var sr=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The line above the cards \u2014 usually 'What I help with'."},{name:"items",tier:"recommended",type:"longtext",label:"Cards",description:"Each card is a short kicker, a title, and one line describing the service."}],Ct={kind:"cards",name:"Service Cards",category:"Sections",variants:["grid"],propSpecs:sr,defaults:()=>({heading:"What I help with",items:[{kicker:"01",title:"Anxiety & stress",line:"Tools you can use the same week, not someday."},{kicker:"02",title:"Relationships",line:"Understanding the pattern before changing it."},{kicker:"03",title:"Burnout",line:"Rebuilding a week that does not run you down."}]}),render:(e,t)=>{if(t!==void 0&&t!=="grid")throw new d(`citizen "cards": unknown variant "${t}" (known: "grid")`);let n=e,r=(n.items??[]).map(o=>`      <article class="card">
        <span class="card-kicker">${a(o.kicker)}</span>
        <h3>${a(o.title)}</h3>
        <p>${a(o.line)}</p>
      </article>`).join(`
`);return E("cards",`.card-grid {
  margin: 22px 0 0;
  display: grid;
  gap: 20px;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  & .card { border-top: 2px solid var(--accent, currentColor); padding-top: 14px; }
  & .card-kicker { font-family: var(--label, system-ui, sans-serif); font-size: 11px; letter-spacing: .16em; color: var(--soft, rgba(0,0,0,.55)); }
  & h3 { margin: 8px 0 6px; font-family: var(--display, Georgia, serif); font-size: 1.2rem; font-weight: 400; }
  & p { margin: 0; }
}`)+`
  <h2 class="band-title">${a(n.heading)}</h2>
    <div class="card-grid">
${r}
    </div>
${v("cards")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new d(`citizen "cards" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=m(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<article class="card">\s*<span class="card-kicker">([^<]*)<\/span>\s*<h3>([^<]*)<\/h3>\s*<p>([^<]*)<\/p>\s*<\/article>/g)].map(r=>({kicker:m(r[1]??""),title:m(r[2]??""),line:m(r[3]??"")}));return{heading:t,items:n}}};var lr=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The line the band leads with \u2014 a short, direct invitation."},{name:"note",tier:"recommended",type:"text",label:"Supporting line",description:"One sentence under the title \u2014 the reassurance that lowers the ask."},{name:"cta",tier:"recommended",type:"text",label:"Button label",description:"The words on the button \u2014 an action, not a noun."},{name:"href",tier:"advanced",type:"url",label:"Button link",description:"Where the button goes \u2014 usually the contact section's anchor."}],Et={kind:"cta",name:"Call to Action",category:"Sections",variants:["banner"],propSpecs:lr,defaults:()=>({heading:"The first step is a conversation.",note:"No commitment, no cost \u2014 just a few minutes to see if this is right for you.",cta:"Start with a call",href:"#contact"}),render:(e,t)=>{if(t!==void 0&&t!=="banner")throw new d(`citizen "cta": unknown variant "${t}" (known: "banner")`);let n=e;return E("cta",`.cta-box {
  margin: 22px 0 0;
  border-top: 1px solid var(--line, rgba(0,0,0,.12));
  border-bottom: 1px solid var(--line, rgba(0,0,0,.12));
  padding: 34px 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
  align-items: flex-start;
  & .cta-note { margin: 0; max-width: 52ch; }
}`)+`
  <h2 class="band-title">${a(n.heading)}</h2>
    <div class="cta-box">
      <p class="cta-note">${a(n.note)}</p>
      <a class="btn primary" href="${a(n.href||"#contact")}">${a(n.cta)}</a>
    </div>
${v("cta")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new d(`citizen "cta" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=m(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=m(e.match(/<p class="cta-note">([^<]*)<\/p>/)?.[1]??""),r=e.match(/<a class="btn primary" href="([^"]*)"/)?.[1]??"",o=m(e.match(/<a class="btn primary" href="[^"]*">([^<]*)<\/a>/)?.[1]??"");return{heading:t,note:n,cta:o,href:m(r)}}};var Ge=["grid","masonry","carousel"],cr=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The gallery's title, set above the reel grid."},{name:"reels",tier:"recommended",type:"longtext",label:"Reel paths",description:"Reel paths from your media folder, one per line \u2014 each video shows 4:5 inside the grid."},{name:"quotes",tier:"recommended",type:"longtext",label:"Quotes",description:"Captions worth keeping \u2014 each shows its text, the like count, and the month posted."},{name:"columns",tier:"advanced",type:"number",label:"Grid columns",range:[1,3],description:"How many reels share a row \u2014 one stacked column up to three abreast; in the carousel, how many show per view."},{name:"autoplay",tier:"advanced",type:"enum",label:"Autoplay",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 the strip drifts a reel at a time until the visitor hovers or focuses it."},{name:"arrows",tier:"advanced",type:"enum",label:"Arrows",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 prev and next arrows ride the strip; without script it still scrolls by wheel or touch."}],Rt="  & video { width: 100%; aspect-ratio: 4/5; object-fit: cover; display: block; border-radius: 4px; border: 1px solid var(--line, rgba(0,0,0,.12)); background: var(--card, transparent); }",At="  & .reel-quote { margin: 22px 0 0; & blockquote { margin: 0 0 6px; font-style: italic; } & figcaption { font-family: var(--label, system-ui, sans-serif); font-size: 11.5px; letter-spacing: .12em; color: var(--soft, rgba(0,0,0,.55)); } }",Ot={kind:"feed",name:"Gallery",category:"Media",variants:[...Ge],propSpecs:cr,defaults:()=>({heading:"From the feed",reels:[],quotes:[{text:"A caption worth reading, from the real feed.",likes:12,when:"Jul 2026"}],autoplay:"off",arrows:"off"}),render:(e,t)=>{let n=t??"grid";if(!Ge.includes(n))throw new d(`citizen "feed": unknown layout "${t}" (known: ${Ge.join(", ")})`);let r=e,o=Math.min(Math.max(r.columns??2,1),3),i=D=>String(D??"off")==="on",s=i(r.autoplay),c=i(r.arrows),l=(r.reels??[]).map((D,N)=>`        <figure class="reel">
          <video controls muted playsinline preload="metadata" aria-label="${a(r.reelLabels?.[N]||`Reel ${N+1}`)}">
            <source src="${a(D)}" type="video/mp4">
          </video>
        </figure>`).join(`
`),k=(r.quotes??[]).map(D=>`      <figure class="reel-quote">
        <blockquote><p>${a(D.text)}</p></blockquote>
        <figcaption>&#9825; ${wt(D.likes)} &middot; ${a(D.when)}</figcaption>
      </figure>`).join(`
`),S=l?`  <div class="reel-grid">
${l}
  </div>
`:"",R="",O="";if(n==="grid")R=`  & .reel-grid {
    --nn-feed-cols: ${o};
    display: grid;
    gap: 18px;
    grid-template-columns: repeat(var(--nn-feed-cols), 1fr);
    @container (max-width: 559px) { & { grid-template-columns: 1fr; } }
    @media (max-width: ${ce.xs}px) { & { gap: 12px; } }
  }
  & .reel { margin: 0; }`,O=`  <h2 class="band-title">${a(r.heading)}</h2>
${S}${k}`;else if(n==="masonry")R=`  & .reel-grid {
    --nn-feed-cols: ${o};
    column-count: var(--nn-feed-cols);
    column-gap: 18px;
    @container (max-width: 559px) { & { column-count: 1; } }
  }
  & .reel { margin: 0 0 18px; break-inside: avoid; }`,O=`  <h2 class="band-title">${a(r.heading)}</h2>
${S}${k}`;else{R=`  & .car { position: relative; }
  & .car-strip {
    --nn-feed-cols: ${o};
    display: flex;
    gap: 18px;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scroll-behavior: smooth;
    padding-bottom: 4px;
    @container (max-width: 559px) { & .reel { flex-basis: 86%; } }
  }
  & .car-strip .reel { flex: 0 0 calc((100% - (var(--nn-feed-cols) - 1) * 18px) / var(--nn-feed-cols)); scroll-snap-align: start; margin: 0; }
${c?`  & .car-arrow {
    position: absolute; top: 50%; transform: translateY(-50%); z-index: 2;
    width: 34px; height: 34px; border-radius: 50%; cursor: pointer;
    background: var(--card, #fff); border: 1px solid var(--line, rgba(0,0,0,.12));
    color: var(--ink, inherit); font-size: 18px; line-height: 1;
    display: flex; align-items: center; justify-content: center;
  }
  & .car-prev { left: -12px; }
  & .car-next { right: -12px; }
`:""}  & .reel { margin: 0; }`;let N=c&&l?`  <button class="car-arrow car-prev" type="button" aria-label="Previous reels">\u2039</button>
  <button class="car-arrow car-next" type="button" aria-label="Next reels">\u203A</button>
`:"",A="";if(l&&(c||s)){let g=[];c&&g.push('document.addEventListener("click",function(e){var b=e.target.closest?e.target.closest(".nn-feed .car-arrow"):null;if(!b)return;var st=b.closest(".nn-feed").querySelector(".car-strip");var t=st?st.querySelector(".reel"):null;if(t)st.scrollBy({left:(b.classList.contains("car-prev")?-1:1)*(t.getBoundingClientRect().width+18),behavior:"smooth"});});'),s&&g.push('setInterval(function(){if(s.matches(":hover")||s.matches(":focus-within"))return;var t=s.querySelector(".reel");if(!t)return;var m=s.scrollWidth-s.clientWidth;if(m<=0)return;var n=s.scrollLeft+t.getBoundingClientRect().width+18;s.scrollTo({left:n>m?0:n,behavior:"smooth"});},4000);'),A=`  <script>(function(){var f=document.currentScript.closest(".nn-feed");var s=f?f.querySelector(".car-strip"):null;if(!s)return;${g.join("")}})();<\/script>
`}let H=l?`  <div class="car${s?" car-play":""}">
  <div class="car-strip">
${l}
  </div>
${N}</div>
`:"";return O=`  <h2 class="band-title">${a(r.heading)}</h2>
${H}${k}`,E("feed",`.nn-feed {
${R}
${Rt}
${At}
}`)+`
${O}
${A}${v("feed")}`}return E("feed",`.nn-feed {
${R}
${Rt}
${At}
}`)+`
${O}
${v("feed")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new d(`citizen "feed" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=m(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<source src="([^"]+)" type="video\/mp4">/g)].map(l=>l[1]??""),r=[...e.matchAll(/<video [^>]*aria-label="([^"]*)">/g)].map(l=>m(l[1]??"")),o=[...e.matchAll(/<blockquote><p>([\s\S]*?)<\/p><\/blockquote>\s*<figcaption>&#9825; ([\d,]+) &middot; ([^<&]+)<\/figcaption>/g)].map(l=>({text:m((l[1]??"").replace(/<br\s*\/?>/g,`
`)),likes:Number((l[2]??"0").replace(/,/g,"")),when:(l[3]??"").trim()})),i=Number(e.match(/--nn-feed-cols:\s*(\d+)/)?.[1]??2),s=e.includes("car-play")?"on":"off",c=e.includes("car-arrow")?"on":"off";return{heading:t,reels:n,reelLabels:r,quotes:o,columns:i,autoplay:s,arrows:c}}};var dr=`<script data-nn-contact>(function(){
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
})();<\/script>`,pr=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the booking form."},{name:"note",tier:"recommended",type:"longtext",label:"Intro note",description:"The one-line promise under the title \u2014 what writing in earns the visitor."},{name:"cta",tier:"recommended",type:"text",label:"Button text",description:"The submit button's text \u2014 the words the visitor presses to send the form."},{name:"whatsapp",tier:"recommended",type:"text",label:"WhatsApp digits",description:"The number the WhatsApp link dials \u2014 digits only."},{name:"fieldStyle",tier:"advanced",type:"enum",label:"Field style",options:["boxed","underline"],law:"laws-over-taste",description:"How the fields draw \u2014 a boxed outline the eye can rest on (the default), or the quiet underline for bands that want to disappear."}],It={kind:"contact",name:"Contact Form",category:"Forms",variants:["form"],propSpecs:pr,defaults:()=>({heading:"Say hello",note:"Write two lines \u2014 the reply comes the same day.",cta:"Say hello",whatsapp:"919876543210"}),render:(e,t)=>{if(t!==void 0&&t!=="form")throw new d(`citizen "contact": unknown variant "${t}" (known: "form")`);let n=e,r=n.fieldStyle==="underline"?"is-underline":"is-boxed";return E("contact",`.nn-contact {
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
}`)+`
  <h2 class="band-title">${a(n.heading)}</h2>
    <p>${ee(a(n.note))}</p>
    <form class="book-form" novalidate>
      <label class="form-label" for="nn-contact-first">First name</label>
      <input class="form-field ${r}" id="nn-contact-first" name="firstName" type="text" autocomplete="given-name" aria-describedby="nn-contact-status" required>
      <label class="form-label" for="nn-contact-last">Last name</label>
      <input class="form-field ${r}" id="nn-contact-last" name="lastName" type="text" autocomplete="family-name" aria-describedby="nn-contact-status">
      <label class="form-label" for="nn-contact-email">Email</label>
      <input class="form-field ${r}" id="nn-contact-email" name="email" type="email" autocomplete="email" aria-describedby="nn-contact-status" required>
      <label class="form-label" for="nn-contact-message">Message</label>
      <textarea class="form-field is-textarea ${r}" id="nn-contact-message" name="message" rows="4" aria-describedby="nn-contact-status" required></textarea>
      <span class="form-trap" aria-hidden="true"><label for="nn-contact-website">Website</label><input id="nn-contact-website" name="website" type="text" tabindex="-1" autocomplete="off"></span>
      <output class="form-status" id="nn-contact-status" role="status" aria-live="polite" hidden></output>
      <button class="form-submit" type="submit">${a(n.cta)}</button>
    </form>
${dr}
    <p class="book-alt">Prefer to write directly? <a href="https://wa.me/${a(n.whatsapp)}">WhatsApp us</a>.</p>
${v("contact")}`},extract:e=>{if(!e.includes('class="book-form"'))throw new d(`citizen "contact" extract: the class="book-form" anchor is missing \u2014 this markup is not this citizen's render`);return{heading:m(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),note:m(ue(e.match(/<\/h2>\s*<p>([\s\S]*?)<\/p>/)?.[1]??"")),cta:m(e.match(/<button class="form-submit"[^>]*>([^<]+)<\/button>/)?.[1]??""),whatsapp:e.match(/https:\/\/wa\.me\/(\d+)/)?.[1]??"",fieldStyle:e.match(/class="form-field is-(\w+)"/)?.[1]==="underline"?"underline":void 0}}};var ur=[{name:"mark",tier:"recommended",type:"text",label:"Footer mark",description:"The closing line of every page \u2014 the studio's name and city, in soft ink."},{name:"phone",tier:"recommended",type:"text",label:"Phone",description:"The number shown at the close, linked to WhatsApp with the same digits."},{name:"igHandle",tier:"advanced",type:"text",label:"Instagram handle",description:"The Instagram profile linked after the phone \u2014 the handle without the @."}],Lt={kind:"footer",name:"Footer",category:"Footer",variants:["closing"],propSpecs:ur,defaults:()=>({mark:"The Studio \xB7 The City",phone:"+91 98765 43210",igHandle:"thestudio"}),render:(e,t)=>{if(t!==void 0&&t!=="closing")throw new d(`citizen "footer": unknown variant "${t}" (known: "closing")`);let n=e,r=n.phone.replace(/\D/g,""),o=n.igHandle?` &middot; <a class="foot-ig" href="https://www.instagram.com/${a(n.igHandle)}/">@${a(n.igHandle)}</a>`:"";return`<style>
.nn-footer{container-type:inline-size;display:block;border-top:1px solid var(--line,rgba(0,0,0,.15));padding:34px 20px 52px;color:var(--soft,rgba(0,0,0,.55));font-size:13.5px}
.nn-footer p{margin:0 0 8px}
.nn-footer a{color:inherit}
</style>
<footer class="nn-footer" data-component="footer">
  <p class="foot-mark">${a(n.mark)}</p>
  <p class="foot-links">WhatsApp <a class="foot-tel" href="https://wa.me/${r}">${a(n.phone)}</a>${o}</p>
</footer>`},extract:e=>{if(!e.includes('class="foot-mark"'))throw new d(`citizen "footer" extract: the class="foot-mark" anchor is missing \u2014 this markup is not this citizen's render`);return{mark:m(e.match(/class="foot-mark">([^<]*)<\/p>/)?.[1]??""),phone:m(e.match(/class="foot-tel"[^>]*>([^<]+)<\/a>/)?.[1]??""),igHandle:e.match(/class="foot-ig" href="https:\/\/www\.instagram\.com\/([^"/]+)\/">/)?.[1]??""}}};var Ue=["free","arch","circle"],mr=[{name:"src",tier:"recommended",type:"media",label:"Picture",accept:["image/jpeg","image/png","image/webp","image/gif"],description:"The picture: upload from your device (embedded, works everywhere), a site path (assets/studio/\u2026 or instagram/\u2026), or a data URL. No https:// links \u2014 the offline law keeps the page alive on a plane."},{name:"alt",tier:"recommended",type:"text",label:"Alt text",required:!0,description:"What the picture shows, in words \u2014 the honesty law. An unnamed picture does not enter the page; say what a visitor would see."},{name:"shape",tier:"recommended",type:"enum",label:"Shape",options:[...Ue],description:"The frame the picture wears \u2014 free stands square, arch carries the house's rounded vault, circle rounds it to a coin."},{name:"focal",tier:"advanced",type:"text",label:"Focal point",description:"Where the picture's centre sits when the shape must crop it \u2014 'X% Y%'; '50% 30%' keeps a face high inside the arch."}],Pt={kind:"image",name:"Image",category:"Media",variants:["frame"],propSpecs:mr,defaults:()=>({src:"",alt:"The picture's name, in one honest line.",shape:"arch",focal:""}),render:(e,t)=>{if(t!==void 0&&t!=="frame")throw new d(`citizen "image": unknown variant "${t}" (known: "frame")`);let n=e,r=Ue.includes(n.shape)?n.shape:void 0;if(!r)throw new d(`citizen "image": unknown shape "${String(n.shape)}" (known: ${Ue.join(", ")})`);let o=String(n.alt??""),i=String(n.focal??"").trim(),s=i?` style="object-position: ${a(i)}"`:"",c=String(n.src??"").trim()===""?`  <figure class="pic shape-${r} pic-empty" role="img" aria-label="${a(o)}"></figure>`:`  <figure class="pic shape-${r}">
    <img src="${a(n.src)}" alt="${a(o)}" loading="lazy"${s}>
  </figure>`;return E("image",`.nn-image {
  & .pic { margin: 0; }
  & .pic img, & .pic.pic-empty { width: 100%; display: block; object-fit: cover; }
  & .shape-free img, & .shape-free.pic-empty { aspect-ratio: 4/3; border-radius: 6px; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .shape-arch img, & .shape-arch.pic-empty { aspect-ratio: 3/4; border-radius: 999px 999px 6px 6px; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .shape-circle img, & .shape-circle.pic-empty { aspect-ratio: 1/1; border-radius: 50%; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .pic-empty {
    background: repeating-linear-gradient(45deg, transparent 0 9px, var(--accent-soft, rgba(0,0,0,.05)) 9px 18px);
  }
  @media (max-width: ${ce.xs}px) { & .pic { margin-inline: 2px; } }
}`)+`
${c}
${v("image")}`},extract:(e,t)=>{let n=t??"catalog";if(!e.includes('data-component="image"'))throw new d(`citizen "image" extract [${n}]: the data-component="image" anchor is missing \u2014 this markup is not this citizen's render`);let r=e.match(/<figure[^>]*class="pic shape-(free|arch|circle)/)?.[1];if(!r)throw new d(`citizen "image" extract [${n}]: no shape class found \u2014 this markup is not this citizen's render`);let o=e.match(/<img ([^>]*)>/)?.[1]??"",i=(k,S)=>k.match(new RegExp(`${S}="([^"]*)"`))?.[1],s=i(o,"alt")??e.match(/aria-label="([^"]*)"/)?.[1]??"",c=i(o,"src")??"",l=(e.match(/object-position:\s*([^"]+)/)?.[1]??"").trim();return{src:m(c),alt:m(s),shape:r,focal:m(l)}}};var Ye=["p","h2","h3","h4"],hr=[{name:"text",tier:"recommended",type:"longtext",label:"Text",description:"The paragraph itself \u2014 [label](https://url) makes a link, the DESIGN group sets its type."},{name:"tag",tier:"advanced",type:"enum",label:"Tag",options:[...Ye],description:"Which element carries it \u2014 p for prose, h2/h3/h4 for a heading (the page's one h1 stays the hero's)."}],Nt={kind:"text",name:"Text",category:"Basics",variants:["block"],propSpecs:hr,defaults:()=>({text:"Write here \u2014 one honest paragraph.",tag:"p"}),render:(e,t)=>{if(t!==void 0&&t!=="block")throw new d(`citizen "text": unknown variant "${t}" (known: "block")`);let n=e,r=Ye.includes(n.tag)?n.tag:"p";return E("text",`& .nn-text-body { margin: 0; }
`)+`
  <div class="nn-text"><${r} class="nn-text-body">${ee(a(n.text))}</${r}></div>
${v("text")}`},extract:e=>{let t=e.match(/<div[^>]*class="[^"]*nn-text[^"]*"[^>]*><(p|h2|h3|h4)[^>]*>([\s\S]*?)<\/\1><\/div>/);if(!t)throw new d(`citizen "text" extract: the class="nn-text" anchor is missing \u2014 this markup is not this citizen's render`);return{text:m(ue(t[2]??"")),tag:Ye.includes(t[1]??"")?t[1]:"p"}}},fr=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The words on the button."},{name:"href",tier:"recommended",type:"text",label:"Points to",description:"Where it opens \u2014 an anchor (#section) or a path (/page)."}],Dt={kind:"button",name:"Button",category:"Basics",variants:["cta"],propSpecs:fr,defaults:()=>({label:"Say hello",href:"#contact"}),render:(e,t)=>{if(t!==void 0&&t!=="cta")throw new d(`citizen "button": unknown variant "${t}" (known: "cta")`);let n=e;return E("button",`& .btn { display: inline-block; margin: 0; }
`)+`
  <div class="nn-button"><a class="btn" href="${a(n.href)}">${a(n.label)}</a></div>
${v("button")}`},extract:e=>{let t=e.match(/<div[^>]*class="[^"]*nn-button[^"]*"[^>]*>\s*<a[^>]*class="[^"]*\bbtn\b[^"]*"\s+href="([^"]*)">([^<]*)<\/a>\s*<\/div>/);if(!t)throw new d(`citizen "button" extract: the class="nn-button" anchor is missing \u2014 this markup is not this citizen's render`);return{href:m(t[1]??""),label:m(t[2]??"")}}},jt={kind:"box",name:"Box",category:"Basics",variants:["area"],propSpecs:[],defaults:()=>({}),render:(e,t)=>{if(t!==void 0&&t!=="area")throw new d(`citizen "box": unknown variant "${t}" (known: "area")`);return E("box",`& { min-height: 120px; }
`)+v("box")},extract:e=>{if(!/<section[^>]*class="[^"]*\bnn-box\b/.test(e))throw new d(`citizen "box" extract: the class="nn-box" anchor is missing \u2014 this markup is not this citizen's render`);return{}}};var he=e=>[{name:"label",tier:"recommended",type:"text",label:"Label",description:`The ${e}'s label, above the field.`},{name:"placeholder",tier:"recommended",type:"text",label:"Placeholder",description:"The hint inside the empty field."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the field."}],Z=(e,t)=>E("ui-"+e,t),Q=`& .ui-label { display: block; font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .14em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.55)); margin-bottom: 8px; }
  & .ui-field { width: 100%; box-sizing: border-box; font: inherit; color: inherit; background: color-mix(in srgb, var(--paper, #fff) 60%, transparent); border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 6px; padding: 10px 12px; }
  & .ui-field:focus { outline: none; border-color: var(--accent, currentColor); box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent, currentColor) 18%, transparent); }
  & .ui-help { font-size: .8rem; color: var(--soft, rgba(0,0,0,.5)); margin-top: 6px; }
  & .ui-row { display: flex; align-items: center; gap: 10px; }
  & .ui-row .ui-label { margin: 0; text-transform: none; font-size: .95rem; letter-spacing: 0; }
  & .ui-row .ui-field { width: auto; } /* a checkbox must not stretch across the row */`,gr=[...he("input"),{name:"required",tier:"advanced",type:"enum",label:"Required",options:["off","on"],description:"Marks the field required \u2014 the browser enforces it when a Submit pairs."}],te=(e,t)=>{let n=e.indexOf('class="nn-'+t+'"');if(n===-1)return"";let r=e.indexOf("<div",n),o=0,i=r;for(;i<e.length;){let s=e.indexOf("<div",i),c=e.indexOf("</div>",i);if(c===-1)break;if(s!==-1&&s<c){o++,i=s+4;continue}if(o--,i=c+6,o===0)return e.slice(r,c+6)}return e.slice(r)},de=e=>m((e.match(/<label[^>]*>([\s\S]*?)<\/label>/)??["",""])[1]??""),se=e=>m((e.match(/<div class="ui-help">([\s\S]*?)<\/div>/)??["",""])[1]??""),Bt={kind:"ui-input",name:"Text Input",category:"UI Components",variants:["field"],propSpecs:gr,defaults:()=>({label:"Your name",placeholder:"Type here\u2026",help:"",required:"off"}),render:(e,t)=>{if(t!==void 0&&t!=="field")throw new d(`citizen "ui-input": unknown variant "${t}" (known: "field")`);let n=e;return Z("input",Q)+`
  <div class="nn-ui-input">
    <label class="ui-label">${a(n.label)}</label>
    <input class="ui-field" type="text" placeholder="${a(n.placeholder)}"${n.required==="on"?" required":""}>
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${v("ui-input")}`},extract:e=>{let t=te(e,"ui-input");if(!t)throw new d(`citizen "ui-input" extract: the class="nn-ui-input" anchor is missing \u2014 this markup is not this citizen's render`);return{label:de(t),placeholder:m((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),required:/\srequired[\s>]/.test(t)?"on":"off",help:se(t)}}},br=[...he("dropdown"),{name:"options",tier:"recommended",type:"list",label:"Options",item:{name:"option",tier:"recommended",type:"text",label:"Option",description:"One choice in the dropdown."},description:"The choices, in order."}],Vt={kind:"ui-dropdown",name:"Dropdown",category:"UI Components",variants:["select"],propSpecs:br,defaults:()=>({label:"What do you need",placeholder:"Choose one\u2026",help:"",options:["Option one","Option two","Option three"]}),render:(e,t)=>{if(t!==void 0&&t!=="select")throw new d(`citizen "ui-dropdown": unknown variant "${t}" (known: "select")`);let n=e,r=(n.options??[]).map(o=>`      <option>${a(o)}</option>`).join(`
`);return Z("dropdown",Q)+`
  <div class="nn-ui-dropdown">
    <label class="ui-label">${a(n.label)}</label>
    <select class="ui-field">
      <option disabled selected>${a(n.placeholder)}</option>
${r}
    </select>
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${v("ui-dropdown")}`},extract:e=>{let t=te(e,"ui-dropdown");if(!t)throw new d(`citizen "ui-dropdown" extract: the class="nn-ui-dropdown" anchor is missing \u2014 this markup is not this citizen's render`);let n=[...t.matchAll(/<option>([\s\S]*?)<\/option>/g)].map(r=>m(r[1]??""));return{label:de(t),placeholder:m((t.match(/<option disabled selected>([\s\S]*?)<\/option>/)??["",""])[1]??""),options:n,help:se(t)}}},yr=[...he("slider"),{name:"min",tier:"recommended",type:"number",label:"Min",range:[0,1e3],description:"The lowest value the slider reaches."},{name:"max",tier:"recommended",type:"number",label:"Max",range:[1,1e3],description:"The highest value the slider reaches."},{name:"value",tier:"recommended",type:"number",label:"Start at",range:[0,1e3],description:"The value the handle starts at."}],Ht={kind:"ui-slider",name:"Slider",category:"UI Components",variants:["range"],propSpecs:yr,defaults:()=>({label:"Budget",placeholder:"",help:"",min:0,max:100,value:40}),render:(e,t)=>{if(t!==void 0&&t!=="range")throw new d(`citizen "ui-slider": unknown variant "${t}" (known: "range")`);let n=e;return Z("slider",Q)+`
  <div class="nn-ui-slider">
    <label class="ui-label">${a(n.label)}</label>
    <input class="ui-field" type="range" min="${n.min??0}" max="${n.max??100}" value="${n.value??0}">
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${v("ui-slider")}`},extract:e=>{let t=te(e,"ui-slider");if(!t)throw new d(`citizen "ui-slider" extract: the class="nn-ui-slider" anchor is missing \u2014 this markup is not this citizen's render`);let n=r=>Number((t.match(new RegExp(r+'="([\\d.-]+)"'))??["","0"])[1]??0);return{label:de(t),min:n("min"),max:n("max"),value:n("value"),help:se(t)}}},xr=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The toggle's label, beside the switch."},{name:"on",tier:"recommended",type:"enum",label:"Starts",options:["off","on"],description:"Whether the switch starts on."}],Wt={kind:"ui-toggle",name:"Toggle",category:"UI Components",variants:["switch"],propSpecs:xr,defaults:()=>({label:"Email me updates",on:"off"}),render:(e,t)=>{if(t!==void 0&&t!=="switch")throw new d(`citizen "ui-toggle": unknown variant "${t}" (known: "switch")`);let n=e,r=n.on==="on";return Z("toggle",Q+`& .ui-switch { appearance: none; width: 44px; height: 24px; border-radius: 999px; background: var(--line, rgba(0,0,0,.2)); position: relative; cursor: pointer; transition: background .2s; }
  & .ui-switch:checked { background: var(--accent, currentColor); }
  & .ui-switch::after { content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: #fff; transition: left .2s; }
  & .ui-switch:checked::after { left: 23px; }
`)+`
  <div class="nn-ui-toggle">
    <div class="ui-row">
      <input class="ui-switch" type="checkbox"${r?" checked":""}>
      <label class="ui-label">${a(n.label)}</label>
    </div>
  </div>
${v("ui-toggle")}`},extract:e=>{let t=te(e,"ui-toggle");if(!t)throw new d(`citizen "ui-toggle" extract: the class="nn-ui-toggle" anchor is missing \u2014 this markup is not this citizen's render`);return{label:de(t),on:/\schecked[\s>]/.test(t)?"on":"off"}}},wr=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The checkbox's label, beside it."},{name:"checked",tier:"advanced",type:"enum",label:"Starts",options:["off","on"],description:"Whether it starts checked."}],Ft={kind:"ui-check",name:"Checkbox",category:"UI Components",variants:["check"],propSpecs:wr,defaults:()=>({label:"I agree to the terms",checked:"off"}),render:(e,t)=>{if(t!==void 0&&t!=="check")throw new d(`citizen "ui-check": unknown variant "${t}" (known: "check")`);let n=e;return Z("check",Q)+`
  <div class="nn-ui-check">
    <div class="ui-row">
      <input class="ui-field" type="checkbox"${n.checked==="on"?" checked":""}>
      <label class="ui-label">${a(n.label)}</label>
    </div>
  </div>
${v("ui-check")}`},extract:e=>{let t=te(e,"ui-check");if(!t)throw new d(`citizen "ui-check" extract: the class="nn-ui-check" anchor is missing \u2014 this markup is not this citizen's render`);return{label:de(t),checked:/\schecked[\s>]/.test(t)?"on":"off"}}},vr=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The rating's label, above the stars."},{name:"max",tier:"recommended",type:"number",label:"Stars",range:[3,10],description:"How many stars the rating shows."},{name:"value",tier:"advanced",type:"number",label:"Filled",range:[0,10],description:"How many start filled."}],Mt={kind:"ui-rating",name:"Rating",category:"UI Components",variants:["stars"],propSpecs:vr,defaults:()=>({label:"Rate the work",max:5,value:0}),render:(e,t)=>{if(t!==void 0&&t!=="stars")throw new d(`citizen "ui-rating": unknown variant "${t}" (known: "stars")`);let n=e,r=Math.max(3,Math.min(10,n.max??5)),o=Math.max(0,Math.min(r,n.value??0)),i="";for(let s=1;s<=r;s++)i+=`<span class="ui-star${s<=o?" filled":""}">\u2605</span>`;return Z("rating",Q+`& .ui-stars { font-size: 22px; letter-spacing: 4px; color: var(--line, rgba(0,0,0,.2)); }
  & .ui-star.filled { color: var(--accent, currentColor); }
`)+`
  <div class="nn-ui-rating">
    <label class="ui-label">${a(n.label)}</label>
    <div class="ui-stars">${i}</div>
  </div>
${v("ui-rating")}`},extract:e=>{if(e.indexOf('class="nn-ui-rating"')===-1)throw new d(`citizen "ui-rating" extract: the class="nn-ui-rating" anchor is missing \u2014 this markup is not this citizen's render`);let t=e.indexOf("<label",e.indexOf('class="nn-ui-rating"')),n=m((e.slice(t,e.indexOf("</label>",t)).match(/>([\s\S]*)$/)??["",""])[1]??""),r=e.indexOf('class="ui-stars"',t),o=e.slice(e.indexOf(">",r)+1,e.indexOf("</div>",r));if(!o)throw new d(`citizen "ui-rating" extract: the class="nn-ui-rating" anchor is missing \u2014 this markup is not this citizen's render`);let i=(o.match(/ui-star/g)??[]).length,s=(o.match(/ui-star filled/g)??[]).length;return{label:n,max:i,value:s}}},kr=[...he("text area"),{name:"rows",tier:"advanced",type:"number",label:"Rows",range:[2,20],description:"How tall the field starts."}],qt={kind:"ui-textarea",name:"Text Area",category:"UI Components",variants:["long"],propSpecs:kr,defaults:()=>({label:"Tell us more",placeholder:"A few lines\u2026",help:"",rows:5}),render:(e,t)=>{if(t!==void 0&&t!=="long")throw new d(`citizen "ui-textarea": unknown variant "${t}" (known: "long")`);let n=e,r=Math.max(2,Math.min(20,n.rows??5));return Z("textarea",Q)+`
  <div class="nn-ui-textarea">
    <label class="ui-label">${a(n.label)}</label>
    <textarea class="ui-field" rows="${r}" placeholder="${a(n.placeholder)}"></textarea>
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${v("ui-textarea")}`},extract:e=>{let t=te(e,"ui-textarea");if(!t)throw new d(`citizen "ui-textarea" extract: the class="nn-ui-textarea" anchor is missing \u2014 this markup is not this citizen's render`);return{label:de(t),placeholder:m((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),rows:Number((t.match(/rows="(\d+)"/)??["","5"])[1]??5),help:se(t)}}},$r=[...he("number input"),{name:"min",tier:"recommended",type:"number",label:"Min",range:[-1e4,1e4],description:"The lowest value accepted."},{name:"max",tier:"recommended",type:"number",label:"Max",range:[-1e4,1e4],description:"The highest value accepted."},{name:"step",tier:"advanced",type:"number",label:"Step",range:[1,1e3],description:"How much one arrow-click moves."}],_t={kind:"ui-number",name:"Number Input",category:"UI Components",variants:["field"],propSpecs:$r,defaults:()=>({label:"Guests",placeholder:"How many?",help:"",min:1,max:20,step:1}),render:(e,t)=>{if(t!==void 0&&t!=="field")throw new d(`citizen "ui-number": unknown variant "${t}" (known: "field")`);let n=e;return Z("number",Q)+`
  <div class="nn-ui-number">
    <label class="ui-label">${a(n.label)}</label>
    <input class="ui-field" type="number" min="${n.min??0}" max="${n.max??100}" step="${n.step??1}" placeholder="${a(n.placeholder)}">
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${v("ui-number")}`},extract:e=>{let t=te(e,"ui-number");if(!t)throw new d(`citizen "ui-number" extract: the class="nn-ui-number" anchor is missing \u2014 this markup is not this citizen's render`);let n=(r,o)=>Number((t.match(new RegExp("\\s"+r+'="(-?[\\d.]+)"'))??["",String(o)])[1]??o);return{label:de(t),placeholder:m((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),min:n("min",0),max:n("max",100),step:n("step",1),help:se(t)}}},Sr=[...he("radio group"),{name:"options",tier:"recommended",type:"list",label:"Choices",item:{name:"option",tier:"recommended",type:"text",label:"Choice",description:"One choice in the group."},description:"The choices, in order \u2014 one carries the check."},{name:"picked",tier:"advanced",type:"number",label:"Checked choice",range:[1,30],description:"Which choice starts checked (1-based)."}],Gt={kind:"ui-radio",name:"Radio Group",category:"UI Components",variants:["one"],propSpecs:Sr,defaults:()=>({label:"The occasion",placeholder:"",help:"",options:["Bridal","Party","Everyday"],picked:1}),render:(e,t)=>{if(t!==void 0&&t!=="one")throw new d(`citizen "ui-radio": unknown variant "${t}" (known: "one")`);let n=e,r=Math.max(1,Math.min((n.options??[]).length,n.picked??1)),o=(n.options??[]).map((i,s)=>`    <div class="ui-row">
      <input class="ui-field" type="radio"${s+1===r?" checked":""}>
      <label class="ui-label">${a(i)}</label>
    </div>`).join(`
`);return Z("radio",Q)+`
  <div class="nn-ui-radio">
    <label class="ui-label">${a(n.label)}</label>
${o}
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${v("ui-radio")}`},extract:e=>{let t=te(e,"ui-radio");if(!t)throw new d(`citizen "ui-radio" extract: the class="nn-ui-radio" anchor is missing \u2014 this markup is not this citizen's render`);let n=[...t.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map(o=>m(o[1]??"")),r=[...t.matchAll(/<input class="ui-field" type="radio"(\s+checked)?>/g)].findIndex(o=>o[1])+1||1;return{label:n[0]??"",options:n.slice(1),picked:r,help:se(t)}}},Tr=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The date's label, above the field."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the field."}],Ut={kind:"ui-date",name:"Date",category:"UI Components",variants:["day"],propSpecs:Tr,defaults:()=>({label:"The date",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="day")throw new d(`citizen "ui-date": unknown variant "${t}" (known: "day")`);let n=e;return Z("date",Q)+`
  <div class="nn-ui-date">
    <label class="ui-label">${a(n.label)}</label>
    <input class="ui-field" type="date">
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${v("ui-date")}`},extract:e=>{let t=te(e,"ui-date");if(!t)throw new d(`citizen "ui-date" extract: the class="nn-ui-date" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="date"/.test(t))throw new d('citizen "ui-date" extract: the date field is missing from the anchor slice');return{label:de(t),help:se(t)}}},zr=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The upload's label, above the picker."},{name:"accept",tier:"advanced",type:"text",label:"Accept",description:"The file types the picker allows \u2014 e.g. .pdf,.jpg"},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the picker."}],Yt={kind:"ui-file",name:"File Upload",category:"UI Components",variants:["pick"],propSpecs:zr,defaults:()=>({label:"Send a reference",accept:"",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="pick")throw new d(`citizen "ui-file": unknown variant "${t}" (known: "pick")`);let n=e,r=(n.accept??"").trim();return Z("file",Q+`& .ui-filefield { padding: 8px 10px; }
`)+`
  <div class="nn-ui-file">
    <label class="ui-label">${a(n.label)}</label>
    <input class="ui-field ui-filefield" type="file"${r?` accept="${a(r)}"`:""}>
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${v("ui-file")}`},extract:e=>{let t=te(e,"ui-file");if(!t)throw new d(`citizen "ui-file" extract: the class="nn-ui-file" anchor is missing \u2014 this markup is not this citizen's render`);return{label:de(t),accept:m((t.match(/accept="([^"]*)"/)??["",""])[1]??""),help:se(t)}}},Cr=[...he("search field")],Jt={kind:"ui-search",name:"Search",category:"UI Components",variants:["field"],propSpecs:Cr,defaults:()=>({label:"Search the site",placeholder:"What are you looking for\u2026",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="field")throw new d(`citizen "ui-search": unknown variant "${t}" (known: "field")`);let n=e;return Z("search",Q)+`
  <div class="nn-ui-search">
    <label class="ui-label">${a(n.label)}</label>
    <input class="ui-field" type="search" placeholder="${a(n.placeholder)}">
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${v("ui-search")}`},extract:e=>{let t=te(e,"ui-search");if(!t)throw new d(`citizen "ui-search" extract: the class="nn-ui-search" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="search"/.test(t))throw new d('citizen "ui-search" extract: the search field is missing from the anchor slice');return{label:de(t),placeholder:m((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),help:se(t)}}},Er=[...he("checkbox group"),{name:"options",tier:"recommended",type:"list",label:"Choices",item:{name:"option",tier:"recommended",type:"text",label:"Choice",description:"One choice in the group."},description:"The choices, in order \u2014 any number carry checks."},{name:"checked",tier:"advanced",type:"text",label:"Checked choices",description:'Which choices start checked, comma-separated positions \u2014 e.g. "1,3" (1-based).'}],Xt={kind:"ui-checks",name:"Checkbox Group",category:"UI Components",variants:["many"],propSpecs:Er,defaults:()=>({label:"The services",placeholder:"",help:"",options:["Bridal","Party","Everyday"],checked:"1"}),render:(e,t)=>{if(t!==void 0&&t!=="many")throw new d(`citizen "ui-checks": unknown variant "${t}" (known: "many")`);let n=e,r=new Set((n.checked??"").split(",").map(i=>parseInt(i.trim(),10)).filter(i=>Number.isFinite(i)&&i>=1)),o=(n.options??[]).map((i,s)=>`    <div class="ui-row">
      <input class="ui-field" type="checkbox"${r.has(s+1)?" checked":""}>
      <label class="ui-label">${a(i)}</label>
    </div>`).join(`
`);return Z("checks",Q)+`
  <div class="nn-ui-checks">
    <label class="ui-label">${a(n.label)}</label>
${o}
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${v("ui-checks")}`},extract:e=>{let t=te(e,"ui-checks");if(!t)throw new d(`citizen "ui-checks" extract: the class="nn-ui-checks" anchor is missing \u2014 this markup is not this citizen's render`);let n=[...t.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map(o=>m(o[1]??"")),r=[...t.matchAll(/<input class="ui-field" type="checkbox"(\s+checked)?>/g)].map((o,i)=>o[1]?i+1:0).filter(Boolean);return{label:n[0]??"",options:n.slice(1),checked:r.join(","),help:se(t)}}},Rr=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The time's label, above the field."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the field."}],Kt={kind:"ui-time",name:"Time",category:"UI Components",variants:["hour"],propSpecs:Rr,defaults:()=>({label:"The time",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="hour")throw new d(`citizen "ui-time": unknown variant "${t}" (known: "hour")`);let n=e;return Z("time",Q)+`
  <div class="nn-ui-time">
    <label class="ui-label">${a(n.label)}</label>
    <input class="ui-field" type="time">
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${v("ui-time")}`},extract:e=>{let t=te(e,"ui-time");if(!t)throw new d(`citizen "ui-time" extract: the class="nn-ui-time" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="time"/.test(t))throw new d('citizen "ui-time" extract: the time field is missing from the anchor slice');return{label:de(t),help:se(t)}}},Ar=[...he("multi-select"),{name:"options",tier:"recommended",type:"list",label:"Choices",item:{name:"option",tier:"recommended",type:"text",label:"Choice",description:"One choice in the list."},description:"The choices, in order \u2014 the visitor picks any number."},{name:"size",tier:"advanced",type:"number",label:"Rows shown",range:[2,12],description:"How many choices the list shows at once."}],Zt={kind:"ui-multi",name:"Multi-Select",category:"UI Components",variants:["list"],propSpecs:Ar,defaults:()=>({label:"The days",placeholder:"",help:"",options:["Monday","Wednesday","Friday"],size:3}),render:(e,t)=>{if(t!==void 0&&t!=="list")throw new d(`citizen "ui-multi": unknown variant "${t}" (known: "list")`);let n=e,r=Math.max(2,Math.min(12,n.size??3)),o=(n.options??[]).map(i=>`      <option>${a(i)}</option>`).join(`
`);return Z("multi",Q+`& select.ui-field[multiple] { padding: 6px; }
`)+`
  <div class="nn-ui-multi">
    <label class="ui-label">${a(n.label)}</label>
    <select class="ui-field" multiple size="${r}">
${o}
    </select>
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${v("ui-multi")}`},extract:e=>{let t=te(e,"ui-multi");if(!t)throw new d(`citizen "ui-multi" extract: the class="nn-ui-multi" anchor is missing \u2014 this markup is not this citizen's render`);return{label:de(t),options:[...t.matchAll(/<option>([\s\S]*?)<\/option>/g)].map(n=>m(n[1]??"")),size:Number((t.match(/size="(\d+)"/)??["","3"])[1]??3),help:se(t)}}},Or=[...he("tags field"),{name:"tags",tier:"recommended",type:"list",label:"Tags",item:{name:"tag",tier:"recommended",type:"text",label:"Tag",description:"One tag chip."},description:"The chips, in order."}],Qt={kind:"ui-tags",name:"Tags",category:"UI Components",variants:["chips"],propSpecs:Or,defaults:()=>({label:"The interests",placeholder:"",help:"",tags:["Henna","Bridal","Minimal"]}),render:(e,t)=>{if(t!==void 0&&t!=="chips")throw new d(`citizen "ui-tags": unknown variant "${t}" (known: "chips")`);let n=e,r=(n.tags??[]).map(o=>`<span class="ui-tag">${a(o)}</span>`).join("");return Z("tags",Q+`& .ui-tags { display: flex; flex-wrap: wrap; gap: 8px; }
  & .ui-tag { font-family: var(--label, system-ui, sans-serif); font-size: .8rem; padding: 4px 12px; border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 999px; background: color-mix(in srgb, var(--paper, #fff) 60%, transparent); }
`)+`
  <div class="nn-ui-tags">
    <label class="ui-label">${a(n.label)}</label>
    <div class="ui-tags">${r}</div>
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${v("ui-tags")}`},extract:e=>{let t=te(e,"ui-tags");if(!t)throw new d(`citizen "ui-tags" extract: the class="nn-ui-tags" anchor is missing \u2014 this markup is not this citizen's render`);return{label:de(t),tags:[...t.matchAll(/<span class="ui-tag">([^<]*)<\/span>/g)].map(n=>m(n[1]??"")),help:se(t)}}},Ir=[{name:"label",tier:"recommended",type:"text",label:"Line",description:"The line beside the bot-check box."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the box."}],en={kind:"ui-captcha",name:"Captcha",category:"UI Components",variants:["bot"],propSpecs:Ir,defaults:()=>({label:"I'm not a robot",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="bot")throw new d(`citizen "ui-captcha": unknown variant "${t}" (known: "bot")`);let n=e;return Z("captcha",Q+`& .ui-captcha { display: inline-flex; flex-direction: column; gap: 8px; border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 6px; background: color-mix(in srgb, var(--paper, #fff) 75%, transparent); padding: 14px 16px; max-width: 320px; }
`)+`
  <div class="nn-ui-captcha">
    <div class="ui-captcha">
      <div class="ui-row">
        <input class="ui-field" type="checkbox">
        <label class="ui-label">${a(n.label)}</label>
      </div>
    </div>
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${v("ui-captcha")}`},extract:e=>{let t=te(e,"ui-captcha");if(!t)throw new d(`citizen "ui-captcha" extract: the class="nn-ui-captcha" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="checkbox"/.test(t))throw new d('citizen "ui-captcha" extract: the bot-check box is missing from the anchor slice');return{label:[...t.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map(r=>m(r[1]??""))[0]??"",help:se(t)}}},Lr=[...he("autocomplete"),{name:"suggestions",tier:"recommended",type:"list",label:"Suggestions",item:{name:"suggestion",tier:"recommended",type:"text",label:"Suggestion",description:"One suggestion as the visitor types."},description:"The suggestions the field offers."}],tn={kind:"ui-complete",name:"Autocomplete",category:"UI Components",variants:["suggest"],propSpecs:Lr,defaults:()=>({label:"The city",placeholder:"Start typing\u2026",help:"",suggestions:["Mumbai","Delhi","Bengaluru"]}),render:(e,t)=>{if(t!==void 0&&t!=="suggest")throw new d(`citizen "ui-complete": unknown variant "${t}" (known: "suggest")`);let n=e,r=(n.suggestions??[]).map(o=>`      <option value="${a(o)}"></option>`).join(`
`);return Z("complete",Q)+`
  <div class="nn-ui-complete">
    <label class="ui-label">${a(n.label)}</label>
    <input class="ui-field" type="text" list="nn-dl-ui-complete" placeholder="${a(n.placeholder)}">
    <datalist id="nn-dl-ui-complete">
${r}
    </datalist>
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${v("ui-complete")}`},extract:e=>{let t=te(e,"ui-complete");if(!t)throw new d(`citizen "ui-complete" extract: the class="nn-ui-complete" anchor is missing \u2014 this markup is not this citizen's render`);return{label:de(t),placeholder:m((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),suggestions:[...t.matchAll(/<option value="([^"]*)"><\/option>/g)].map(n=>m(n[1]??"")),help:se(t)}}};var Pr=[{name:"stats",tier:"recommended",type:"list",label:"Cards (unbound)",item:{name:"item",tier:"recommended",type:"text",label:"Card",description:"One card's raw data \u2014 the keys the card renders."},description:"The cards when the repeater is NOT bound to a collection."},{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the cards."},{name:"titleField",tier:"recommended",type:"text",label:"Title field",description:"The collection's field the card titles come from."},{name:"textField",tier:"recommended",type:"text",label:"Text field",description:"The collection's field the card texts come from."},{name:"columns",tier:"advanced",type:"enum",label:"Columns",options:["two","three","four"],description:"How many cards a row carries."}],nn={kind:"repeater",name:"Repeater",category:"CMS",variants:["cards"],propSpecs:Pr,defaults:()=>({heading:"What we offer",titleField:"title",textField:"text",columns:"three"}),render:(e,t)=>{if(t!==void 0&&t!=="cards")throw new d(`citizen "repeater": unknown variant "${t}" (known: "cards")`);let n=e,r=n.columns==="two"?2:n.columns==="four"?4:3,i=(n.stats??[]).map(s=>{let c=s[n.titleField??"title"]??"",l=s[n.textField??"text"]??"";return`      <div class="rp-card">
        <div class="rp-title">${a(c)}</div>
        <div class="rp-text">${ee(a(l))}</div>
      </div>`}).join(`
`);return E("repeater",`& .rp-grid { display: grid; grid-template-columns: repeat(${r}, 1fr); gap: 20px; max-width: 960px; margin-top: 24px; }
  & .rp-card { background: color-mix(in srgb, var(--paper, #fff) 55%, transparent); border: 1px solid var(--line, rgba(0,0,0,.15)); border-radius: 10px; padding: 18px 20px; }
  & .rp-title { font-family: var(--display, Georgia, serif); font-size: 1.05rem; margin-bottom: 8px; }
  & .rp-text { font-size: .95rem; color: var(--soft, rgba(0,0,0,.6)); line-height: 1.6; }
  @media (max-width: 768px) { & .rp-grid { grid-template-columns: 1fr; } }
`)+`
  <h2 class="band-title">${a(n.heading)}</h2>
    <div class="rp-grid">
${i}
    </div>
${v("repeater")}`},extract:e=>{if(!e.includes('class="nn-repeater"')&&!e.includes("rp-grid"))throw new d(`citizen "repeater" extract: the class="nn-repeater" anchor is missing \u2014 this markup is not this citizen's render`);let t=m((e.match(/<h2 class="band-title">([^<]*)<\/h2>/)??["",""])[1]??""),n=(e.match(/repeat\((\d)/)??[])[1],r=[...e.matchAll(/<div class="rp-card">\s*<div class="rp-title">([^<]*)<\/div>\s*<div class="rp-text">([\s\S]*?)<\/div>\s*<\/div>/g)].map(o=>({title:m(o[1]??""),text:ue(m((o[2]??"").trim()))}));return{heading:t,columns:n==="2"?"two":n==="4"?"four":"three",...r.length?{stats:r,titleField:"title",textField:"text"}:{}}}};var Nr=/^(auto|\d+(\.\d+)?fr|\d+px|minmax\(\d+px,\s*auto\))$/i,rn=e=>{let t=[],n=0,r="";for(let o of e)o==="("?n++:o===")"&&n--,o===","&&n===0?(t.push(r),r=""):r+=o;return t.push(r),t.map(o=>o.trim()).filter(Boolean)},on=(e,t)=>{let n=rn(e??"");return(n.length?n:rn(t)).map(o=>Nr.test(o)?o.toLowerCase().replace(/\s*,\s*/g,","):"1fr")},Dr=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the grid."},{name:"cols",tier:"recommended",type:"text",label:"Column tracks",description:"The fr template, comma-separated \u2014 e.g. 1fr,9fr. The canvas ruler reads these off the selected section."},{name:"rows",tier:"recommended",type:"text",label:"Row tracks",description:"The row template, comma-separated \u2014 e.g. minmax(240px,Auto),minmax(180px,Auto). The left ladder reads these."},{name:"cells",tier:"recommended",type:"list",label:"Cells",item:{name:"cell",tier:"recommended",type:"text",label:"Cell",description:"One cell \u2014 Title | The cell's text."},description:"The cells flow into the tracks in order."},{name:"gap",tier:"advanced",type:"text",label:"Gap",description:"The gutter between tracks, px \u2014 e.g. 24px."}],an={kind:"grid",name:"Grid",category:"Sections",variants:["tracks"],propSpecs:Dr,defaults:()=>({heading:"Built on the grid",cols:"1fr,1fr",rows:"minmax(220px,Auto)",gap:"24px",cells:[{cell:"Measured first | Every track is named before a single pixel is placed."},{cell:"Honest reflow | The same tracks collapse to one column on a phone."}]}),render:(e,t)=>{if(t!==void 0&&t!=="tracks")throw new d(`citizen "grid": unknown variant "${t}" (known: "tracks")`);let n=e,r=on(n.cols,"1fr,1fr"),o=on(n.rows,"minmax(220px,auto)"),i=/^\d+px$/.test((n.gap??"").trim())?(n.gap??"").trim():"24px",s=(n.cells??[]).map(c=>{let l=c?.cell??"",k=l.indexOf("|"),S=(k>=0?l.slice(0,k):l).trim(),R=k>=0?l.slice(k+1).trim():"";return`      <div class="nn-cell">
        <div class="nn-cell-title">${a(S)}</div>
        <div class="nn-cell-text">${ee(a(R))}</div>
      </div>`}).join(`
`);return E("grid",`& .nn-grid-canvas { display: grid; grid-template-columns: ${r.join(" ")}; grid-template-rows: ${o.join(" ")}; gap: ${i}; max-width: 1080px; margin-top: 24px; }
  & .nn-cell { background: color-mix(in srgb, var(--paper, #fff) 55%, transparent); border: 1px solid var(--line, rgba(0,0,0,.15)); border-radius: 10px; padding: 18px 20px; }
  & .nn-cell-title { font-family: var(--display, Georgia, serif); font-size: 1.05rem; margin-bottom: 8px; }
  & .nn-cell-text { font-size: .95rem; color: var(--soft, rgba(0,0,0,.6)); line-height: 1.6; }
  @media (max-width: 768px) { & .nn-grid-canvas { grid-template-columns: 1fr; grid-template-rows: auto; } }
`)+`
  <h2 class="band-title">${a(n.heading??"")}</h2>
    <div class="nn-grid-canvas">
${s}
    </div>
${v("grid")}`},extract:e=>{if(!e.includes("nn-grid-canvas"))throw new d(`citizen "grid" extract: the class="nn-grid-canvas" anchor is missing \u2014 this markup is not this citizen's render`);let t=m((e.match(/<h2 class="band-title">([^<]*)<\/h2>/)??["",""])[1]??""),n=c=>{let l=[],k=0,S="";for(let R of c)R==="("?k++:R===")"&&k--,R===" "&&k===0?(l.push(S),S=""):S+=R;return l.push(S),l.map(R=>R.trim()).filter(Boolean)},r=n((e.match(/grid-template-columns:\s*([^;]+);/)??["",""])[1]?.trim()??""),o=n((e.match(/grid-template-rows:\s*([^;]+);/)??["",""])[1]?.trim()??""),i=(e.match(/\.nn-grid-canvas \{[^}]*?gap:\s*(\d+px)/)??[])[1]??"24px",s=[...e.matchAll(/<div class="nn-cell">\s*<div class="nn-cell-title">([^<]*)<\/div>\s*<div class="nn-cell-text">([\s\S]*?)<\/div>\s*<\/div>/g)].map(c=>({cell:[m(c[1]??""),ue(m((c[2]??"").trim()))].filter(Boolean).join(" | ")}));return{heading:t,cols:r.join(","),rows:o.join(","),gap:i,cells:s}}};var _=(e,t="")=>e==null?t:String(e),le=e=>String(e)==="on"?"on":"off",jr=(e,t,n,r)=>{let o=typeof e=="number"?e:Number(e);return Number.isFinite(o)?Math.min(Math.max(o,n),r):t},Y=(e,t,n,r)=>Math.round(jr(e,t,n,r));function F(e,t,n){return t.includes(e)?e:n}var Br=/^(#[0-9a-fA-F]{3,8}|var\(--[a-z0-9-]+\)|[a-z][a-z0-9 ,().%/#-]*)$/i,me=(e,t)=>{let n=_(e,t).trim();return Br.test(n)?n:t},Ve=e=>{let t=2166136261;for(let n=0;n<e.length;n++)t^=e.charCodeAt(n),t=Math.imul(t,16777619);return(t>>>0).toString(36)},ge=e=>a(JSON.stringify(e));function be(e,t){let n=e.match(/data-nn-settings="([^"]*)"/);if(!n)throw new d(`citizen "${t}" extract: the data-nn-settings anchor is missing \u2014 this markup is not this citizen's render`);let r;try{r=JSON.parse(m(n[1]??""))}catch{throw new d(`citizen "${t}" extract: the settings envelope is not valid JSON \u2014 this markup is not this citizen's render`)}if(!r||typeof r!="object"||Array.isArray(r))throw new d(`citizen "${t}" extract: the settings envelope is not an object \u2014 this markup is not this citizen's render`);return r}var Ae=e=>_(e).split(/\r?\n/).map(t=>t.trim()).filter(t=>t.length>0);var Je=["single","videobox","transparent"],Vr=new Set(["src","title","poster","autoplay","loop","showTitle","playButtonSize","controlsShow","fillColor","fillOpacity","borderWidth","shadow","textColor"]),Hr=new Set(["src","title","poster","start","loopBehavior","playback","focal","patternOverlay","mask","borderWidth","contour","shadow","textColor"]),Wr=new Set(["src","title","autoplay","loop","showTitle","playButtonSize","controlsShow","shadow","textColor"]),Fr=[{name:"src",tier:"recommended",type:"media",label:"Change video",accept:["video/*"],description:"The video file \u2014 a site path (assets/studio/...) or a data URL; the offline law keeps the page alive on a plane."},{name:"title",tier:"recommended",type:"text",label:"Video title",description:"The title the player can show above the frame; leave it empty for a silent player."},{name:"poster",tier:"advanced",type:"media",label:"Cover image",accept:["image/*"],description:"The still shown before playback starts \u2014 the VideoBox cover image; a site path or data URL."},{name:"autoplay",tier:"recommended",type:"enum",label:"Autoplay",options:["off","on"],whenVariant:"single",description:"Single player only \u2014 starts with the page. Browsers block autoplay with sound, so the player starts muted."},{name:"loop",tier:"recommended",type:"enum",label:"Plays in a loop",options:["off","on"],whenVariant:"single",description:"Single player only \u2014 restarts when it ends; Wix notes not every external source allows it."},{name:"showTitle",tier:"advanced",type:"enum",label:"Show video title",options:["off","on"],whenVariant:"single",description:"Single player only \u2014 the title line sits above the frame while the video plays."},{name:"playButtonSize",tier:"advanced",type:"range",label:"Play-button size",range:[32,96],step:4,unit:"px",whenVariant:"single",description:"Single player only \u2014 the round play button's diameter in pixels."},{name:"controlsShow",tier:"advanced",type:"enum",label:"When playing, controls show",options:["hover","never"],whenVariant:"single",description:"Single player only \u2014 controls appear while the pointer is over the frame, or never."},{name:"fillColor",tier:"advanced",type:"color",label:"Fill color",whenVariant:"single",description:"The player's backdrop color behind the picture."},{name:"fillOpacity",tier:"advanced",type:"range",label:"Fill opacity",range:[0,100],step:5,unit:"%",whenVariant:"single",description:"How solid the fill color sits \u2014 0 lets the page's paper show through."},{name:"borderWidth",tier:"advanced",type:"number",label:"Border width",range:[0,12],step:1,unit:"px",description:"The frame's border weight in pixels; 0 removes the border."},{name:"contour",tier:"advanced",type:"enum",label:"Contour",options:["off","on"],whenVariant:"videobox",description:"VideoBox only \u2014 a fine outline inside the frame; unavailable while a video mask is on."},{name:"shadow",tier:"advanced",type:"enum",label:"Enable shadow",options:["off","on"],description:"A soft drop shadow under the player, for lift off the page."},{name:"textColor",tier:"advanced",type:"color",label:"Text color",description:"The title and control text color over the video."},{name:"start",tier:"recommended",type:"enum",label:"Behavior",options:["click","hover","automatic"],whenVariant:"videobox",description:"VideoBox only \u2014 whether playback starts on click, on hover, or automatically."},{name:"loopBehavior",tier:"recommended",type:"enum",label:"At the end",options:["loop","replay","stop"],whenVariant:"videobox",description:"VideoBox only \u2014 loop continuously, replay on click, or stop once it ends."},{name:"playback",tier:"advanced",type:"enum",label:"Slow motion or sound",options:["normal","slow-motion","sound"],whenVariant:"videobox",description:"VideoBox only \u2014 slow motion or sound, offered only when the recording supports it."},{name:"focal",tier:"advanced",type:"text",label:"Focal point",whenVariant:"videobox",description:"VideoBox only \u2014 the crop centre, 'X% Y%'; set it per breakpoint to keep a face in frame."},{name:"patternOverlay",tier:"advanced",type:"enum",label:"Apply pattern overlay",options:["off","on"],whenVariant:"videobox",description:"VideoBox only \u2014 a fine pattern sits over the cover image for texture."},{name:"mask",tier:"advanced",type:"enum",label:"Video mask",options:["none","shape","svg"],whenVariant:"videobox",description:"VideoBox only \u2014 no mask, the house shape, or the silhouette of the SVG you uploaded."}],Mr=e=>({src:_(e.src),title:_(e.title,"Untitled video"),poster:_(e.poster),autoplay:le(e.autoplay),loop:le(e.loop),showTitle:le(e.showTitle),playButtonSize:Y(e.playButtonSize,56,32,96),controlsShow:F(e.controlsShow,["hover","never"],"hover"),fillColor:me(e.fillColor,"#111111"),fillOpacity:Y(e.fillOpacity,60,0,100),borderWidth:Y(e.borderWidth,1,0,12),contour:le(e.contour),shadow:le(e.shadow),textColor:me(e.textColor,"#f7f4ef"),start:F(e.start,["click","hover","automatic"],"click"),loopBehavior:F(e.loopBehavior,["loop","replay","stop"],"loop"),playback:F(e.playback,["normal","slow-motion","sound"],"normal"),focal:_(e.focal),patternOverlay:le(e.patternOverlay),mask:F(e.mask,["none","shape","svg"],"none")}),qr=e=>e==="single"?Vr:e==="videobox"?Hr:Wr,_r=e=>/\.webm$/i.test(e)?"video/webm":/\.og[gv]$/i.test(e)?"video/ogg":"video/mp4",Gr=e=>{let t=e.trim();return/^-?\d+(\.\d+)?%\s+-?\d+(\.\d+)?%$/.test(t)?`;object-position:${t}`:""},sn={kind:"video",name:"Video",category:"Media",variants:[...Je],propSpecs:Fr,defaults:()=>({src:"",title:"A film from the house",poster:"",autoplay:"off",loop:"off",showTitle:"on",playButtonSize:56,controlsShow:"hover",fillColor:"#111111",fillOpacity:60,borderWidth:1,contour:"off",shadow:"off",textColor:"#f7f4ef",start:"click",loopBehavior:"loop",playback:"normal",focal:"",patternOverlay:"off",mask:"none"}),render:(e,t)=>{let n=t??"single";if(!Je.includes(n))throw new d(`citizen "video": unknown variant "${t}" (known: ${Je.join(", ")})`);let r=Mr(e),o=qr(n),i=n==="videobox",s=Object.entries(r).filter(([x])=>o.has(x)),c=i&&r.mask!=="none",l=Object.fromEntries(s.filter(([x])=>!(c&&(x==="borderWidth"||x==="contour")))),k=ge(l),S=l.src??"",R=l.title??"",O=!i&&l.autoplay==="on",D=!i&&l.loop==="on"||i&&l.loopBehavior==="loop"?" loop":"",N=O||i&&l.start==="automatic"?" autoplay muted":"",A=l.poster?` poster="${a(l.poster)}"`:"",g=(i||l.showTitle==="on")&&R.length>0?`
  <p class="vd-title">${a(R)}</p>`:"",q=i?Gr(l.focal??""):"",L=i&&l.mask!=="none"?` vd-masked vd-mask-${l.mask}`:"",G=i&&l.patternOverlay==="on"?`
    <span class="vd-pattern" aria-hidden="true"></span>`:"",h=!i&&l.controlsShow==="hover",z=(h||i&&l.start!=="automatic")&&S?`
    <button class="vd-play" type="button" aria-label="Play video">Play</button>`:"",f=S?`<video class="vd-el"${A}${N}${D} playsinline preload="metadata" style="width:100%;display:block;${i&&l.poster?"object-fit:cover;":""}${q}">
      <source src="${a(S)}" type="${_r(S)}">
    </video>`:`<div class="vd-empty" role="img" aria-label="${a(R||"A video, not yet added")}"><span class="vd-empty-mark" aria-hidden="true">&#9654;</span></div>`,w=`vd-frame vd-frame-${n}${L}${l.contour==="on"&&!c?" vd-contour":""}${l.shadow==="on"?" vd-shadow":""}`,P=n==="transparent"?"":i?` style="border-width:${l.borderWidth??0}px;color:${l.textColor}"`:` style="background:color-mix(in srgb, ${l.fillColor} ${l.fillOpacity}%, transparent);border-width:${l.borderWidth}px;color:${l.textColor}"`,u=i?`color:${l.textColor}`:`--vd-play:${l.playButtonSize}px;color:${l.textColor}`,C="";if(S){let x=[];(h||i&&l.start!=="automatic")&&x.push('if(b)b.addEventListener("click",function(){if(v.paused){v.play().catch(function(){})}else{v.pause()}});function set(){if(b)b.textContent=v.paused?"Play":"Pause"}v.addEventListener("play",set);v.addEventListener("pause",set);'),i&&l.start==="hover"&&x.push('r.addEventListener("mouseenter",function(){if(v.paused)v.play().catch(function(){})});r.addEventListener("mouseleave",function(){v.pause()});'),i&&l.start==="automatic"&&x.push("v.play().catch(function(){});"),i&&l.loopBehavior==="replay"&&x.push('v.addEventListener("ended",function(){v.currentTime=0;v.play().catch(function(){})});'),i&&l.playback==="slow-motion"&&x.push("v.playbackRate=0.5;"),i&&l.playback==="sound"&&x.push('r.addEventListener("click",function(){v.muted=false});'),x.length&&(C=`
  <script>(function(){var r=document.currentScript.closest(".nn-video");if(!r)return;var v=r.querySelector("video");if(!v)return;var b=r.querySelector(".vd-play");${x.join("")}})();<\/script>`)}return E("video",`.nn-video {
  & .vd { margin: 0; }
  & .vd-title { margin: 0 0 10px; font-family: var(--display, Georgia, serif); font-size: 1.05rem; color: var(--vd-text, inherit); }
  & .vd-frame { position: relative; border-style: solid; border-color: var(--line, rgba(0,0,0,.14)); border-radius: 6px; overflow: hidden; }
  & .vd-frame-transparent { background: transparent; border: 0; }
  & .vd-el { aspect-ratio: 16 / 9; background: transparent; }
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
}`)+`${g}
  <div class="vd" data-nn-settings="${k}" style="${a(u)}">
    <div class="${w}"${P}>${G}
    ${f}${z}
    </div>
  </div>${C}
${v("video")}`},extract:e=>{if(!e.includes('data-component="video"'))throw new d(`citizen "video" extract: the data-component="video" anchor is missing \u2014 this markup is not this citizen's render`);return be(e,"video")}};var Xe=["map","full-width"],Ur=[{name:"manage",tier:"recommended",type:"enum",label:"Manage locations",options:["one","multiple"],description:"One address, or several \u2014 multiple adds a location list beside the map."},{name:"title",tier:"recommended",type:"text",label:"Location title",description:"The place's name, set above the address on the map card."},{name:"address",tier:"recommended",type:"text",label:"Address",description:"The street address the pin marks; it is also the Directions destination."},{name:"description",tier:"advanced",type:"longtext",label:"Description",description:"A short note about the place \u2014 opening hours, the door to use, parking."},{name:"link",tier:"advanced",type:"text",label:"Link",description:"An optional destination URL for the location. Wix forbids anchors, lightboxes and page top/bottom here."},{name:"linkText",tier:"advanced",type:"text",label:"Link text",description:"The words that carry the location link, when a destination is set."},{name:"moreLocations",tier:"advanced",type:"longtext",label:"More locations",whenVariant:"map",description:"Additional pins when Manage locations is Multiple \u2014 one per line: Title | Address | Description | Link | Link text."},{name:"zoom",tier:"recommended",type:"range",label:"Zoom",range:[1,20],step:1,unit:"\xD7",description:"How far the map is zoomed in \u2014 higher numbers show a smaller area."},{name:"showViews",tier:"advanced",type:"enum",label:"Map and satellite views",options:["off","on"],description:"Shows the Map / Satellite view switch beside the canvas."},{name:"showZoom",tier:"advanced",type:"enum",label:"Zoom control",options:["off","on"],description:"Shows the plus and minus zoom control on the canvas."},{name:"showStreetView",tier:"advanced",type:"enum",label:"Street View control",options:["off","on"],description:"Shows the Street View affordance with the other map controls."},{name:"showDirections",tier:"advanced",type:"enum",label:"Directions link",options:["off","on"],description:"Shows the Directions link; it opens Google Maps in a new tab."},{name:"allowDrag",tier:"advanced",type:"enum",label:"Allow dragging",options:["off","on"],description:"Lets the visitor drag the canvas; off keeps the pin still."},{name:"design",tier:"advanced",type:"enum",label:"Map design",options:["paper","slate","terrain"],description:"The map's palette: warm paper, slate, or a green terrain wash."},{name:"pinShape",tier:"advanced",type:"enum",label:"Pin shape",options:["teardrop","dot","square"],description:"The preset pin's silhouette \u2014 teardrop, dot, or square."},{name:"pinColor",tier:"advanced",type:"color",label:"Pin color",description:"The pin's colour, when the preset allows a colour."},{name:"pinImage",tier:"advanced",type:"media",label:"Upload a pin",accept:["image/*"],description:"Your own pin graphic replaces the preset shape; a site path or data URL, never an external link."}],Yr=e=>({manage:F(e.manage,["one","multiple"],"one"),title:_(e.title,"The studio"),address:_(e.address,"12 Example Street, Gurgaon"),description:_(e.description),link:_(e.link),linkText:_(e.linkText,"Open the listing"),moreLocations:_(e.moreLocations),zoom:Y(e.zoom,12,1,20),showViews:le(e.showViews),showZoom:le(e.showZoom),showStreetView:le(e.showStreetView),showDirections:le(e.showDirections),allowDrag:le(e.allowDrag),design:F(e.design,["paper","slate","terrain"],"paper"),pinShape:F(e.pinShape,["teardrop","dot","square"],"teardrop"),pinColor:me(e.pinColor,"#8c3b2e"),pinImage:_(e.pinImage)}),ln=e=>{let t=e.trim();return!t||t.startsWith("#")||t.toLowerCase().startsWith("javascript:")?"":t},Jr=e=>Ae(e).map(t=>{let[n="",r="",o="",i="",s=""]=t.split("|").map(c=>c.trim());return{title:n,address:r,description:o,link:i,linkText:s}}),cn=(e,t,n="")=>n?`<img class="mp-pin-img" src="${a(n)}" alt="" aria-hidden="true">`:`<span class="mp-pin mp-pin-${e}" style="--mp-pin:${a(t)}" aria-hidden="true"></span>`,Xr=(e,t,n="")=>{let r=ln(e.link),o=r?`<a class="mp-link" href="${a(r)}" target="_blank" rel="noopener">${a(e.linkText||e.title||"Open")}</a>`:"";return`    <li class="mp-loc">
      ${cn("dot","var(--mp-pin, #8c3b2e)",n)}
      <span class="mp-loc-body">
        <span class="mp-loc-title">${a(e.title||`Location ${t+1}`)}</span>
        <span class="mp-loc-address">${a(e.address)}</span>
        ${e.description?`<span class="mp-loc-desc">${a(e.description)}</span>`:""}
        ${o}
      </span>
    </li>`},dn={kind:"map",name:"Map",category:"Contact & Forms",variants:[...Xe],propSpecs:Ur,defaults:()=>({manage:"one",title:"The studio",address:"12 Example Street, Gurgaon",description:"Ring the second bell; parking is behind the building.",link:"",linkText:"Open the listing",moreLocations:"",zoom:12,showViews:"on",showZoom:"on",showStreetView:"off",showDirections:"on",allowDrag:"on",design:"paper",pinShape:"teardrop",pinColor:"#8c3b2e"}),render:(e,t)=>{let n=t??"map";if(!Xe.includes(n))throw new d(`citizen "map": unknown variant "${t}" (known: ${Xe.join(", ")})`);let r=Yr(e),o=ge(r),i=ln(r.link),s=i?`
    <a class="mp-link" href="${a(i)}" target="_blank" rel="noopener">${a(r.linkText)}</a>`:"",c=r.showDirections==="on"&&r.address?`
      <a class="mp-dir" href="https://www.google.com/maps/dir/?api=1&amp;destination=${a(encodeURIComponent(r.address))}" target="_blank" rel="noopener">Directions</a>`:"",l=r.showViews==="on"?`
      <span class="mp-toggle" aria-hidden="true"><b>Map</b> \xB7 Satellite</span>`:"",k=r.showZoom==="on"?`
      <span class="mp-zoom" aria-hidden="true"><b>+</b><b>\u2212</b></span>`:"",S=r.showStreetView==="on"?`
      <span class="mp-street" aria-hidden="true">Street View</span>`:"",R=r.manage==="multiple"&&r.moreLocations.trim().length>0,O={title:r.title,address:r.address,description:r.description,link:r.link,linkText:r.linkText},D=R?Jr(r.moreLocations):[],N=R?`
  <ul class="mp-locs">
${[O,...D].map((H,g)=>Xr(H,g,r.pinImage)).join(`
`)}
  </ul>`:"",A=r.allowDrag==="on"?" mp-drag":"";return E("map",`.nn-map {
  & .mp { --mp-pin: ${r.pinColor}; --mp-zoom: ${r.zoom}; }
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
}`)+`
  <div class="mp mp-design-${r.design}${A}" data-nn-settings="${o}">
    <div class="mp-head">
      <p class="mp-title">${a(r.title)}</p>
      <p class="mp-address">${a(r.address)}</p>${s}
    </div>
    <div class="mp-canvas">${cn(r.pinShape,r.pinColor,r.pinImage)}
      <span class="mp-controls">${l}${k}${S}</span>${c}
    </div>
    ${r.description?`<p class="mp-desc">${a(r.description)}</p>`:""}${N}
  </div>
${v("map")}`},extract:e=>{if(!e.includes('data-component="map"'))throw new d(`citizen "map" extract: the data-component="map" anchor is missing \u2014 this markup is not this citizen's render`);return be(e,"map")}};var Ke=["table"],mn=["YYYY-MM-DD","DD/MM/YYYY","MM/DD/YYYY","D MMM YYYY"],Kr=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],Zr=[{name:"caption",tier:"recommended",type:"text",label:"Caption",description:"The table's caption line \u2014 what the grid holds, said once above it."},{name:"columns",tier:"recommended",type:"longtext",label:"Columns",description:"One header label per line; the first line is the first column."},{name:"rows",tier:"recommended",type:"longtext",label:"Rows",description:"One row per line, cells split by ' | '; a cell may use [label](https://url) for a link."},{name:"selectMode",tier:"recommended",type:"enum",label:"Clicking selects",options:["nothing","rows","cells"],description:"What a click selects \u2014 nothing at all, a whole row, or one cell."},{name:"linkTarget",tier:"advanced",type:"enum",label:"Links open in",options:["new","current"],description:"Whether a link in a cell opens a new window or the current one."},{name:"dateFormat",tier:"advanced",type:"enum",label:"Date format",options:[...mn],description:"How ISO dates read \u2014 2026-11-12 becomes 12/11/2026, 11/12/2026, or 12 Nov 2026."},{name:"tableHeight",tier:"advanced",type:"number",label:"Table height",range:[0,2e3],step:10,unit:"px",description:"The scroll viewport's height in pixels; 0 lets the table take its natural height."},{name:"columnWidth",tier:"advanced",type:"enum",label:"Column width",options:["equal","custom"],description:"Equal shares the width evenly; custom reads the width value below."},{name:"columnWidthValue",tier:"advanced",type:"text",label:"Set column width",description:"A custom width in px or %, or 'auto' \u2014 applied when Column width is Custom."},{name:"showHeader",tier:"advanced",type:"enum",label:"Show header",options:["off","on"],description:"Shows the header row built from the Columns lines."},{name:"headerHeight",tier:"advanced",type:"number",label:"Header height",range:[24,120],step:2,unit:"px",description:"The header row's height in pixels."},{name:"rowHeight",tier:"advanced",type:"number",label:"Row height",range:[24,200],step:2,unit:"px",description:"Each body row's height in pixels."},{name:"direction",tier:"advanced",type:"enum",label:"Direction",options:["ltr","rtl"],description:"The reading direction \u2014 left-to-right, or right-to-left for RTL scripts."},{name:"align",tier:"advanced",type:"enum",label:"Alignment",options:["left","center","right"],description:"How cell text sits inside its column."}],pn=(e,t)=>Array.isArray(e)?e.map(n=>n&&typeof n=="object"?Object.values(n).map(r=>String(r??"")).join(" | "):String(n??"")).join(`
`):_(e,t),Qr=e=>({caption:_(e.caption,"Hours and fees"),columns:pn(e.columns,`Service
Length
Fee`),rows:pn(e.rows,`First visit | 50 min | Rs 1,800
Follow-up | 40 min | Rs 1,400`),selectMode:F(e.selectMode,["nothing","rows","cells"],"nothing"),linkTarget:F(e.linkTarget,["new","current"],"new"),dateFormat:F(e.dateFormat,mn,"YYYY-MM-DD"),tableHeight:Y(e.tableHeight,0,0,2e3),columnWidth:F(e.columnWidth,["equal","custom"],"equal"),columnWidthValue:_(e.columnWidthValue,"auto"),showHeader:le(e.showHeader),headerHeight:Y(e.headerHeight,40,24,120),rowHeight:Y(e.rowHeight,36,24,200),direction:F(e.direction,["ltr","rtl"],"ltr"),align:F(e.align,["left","center","right"],"left")}),ei=(e,t)=>{let n=e.match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!n)return e;let r=n[1]??"",o=n[2]??"",i=n[3]??"",s=Number(o);return s<1||s>12?e:t==="DD/MM/YYYY"?`${i}/${o}/${r}`:t==="MM/DD/YYYY"?`${o}/${i}/${r}`:t==="D MMM YYYY"?`${Number(i)} ${Kr[s-1]} ${r}`:e},ti=e=>/^(\d+(\.\d+)?(px|%|rem|em)?|auto)$/i.test(e.trim())?e.trim():"auto",un=(e,t)=>{let n=ei(e,t.dateFormat),r=ee(a(n));return t.linkTarget==="new"&&(r=r.replace(/<a /g,'<a target="_blank" ')),r},hn={kind:"table",name:"Table",category:"Layout Tools",variants:[...Ke],propSpecs:Zr,defaults:()=>({caption:"Hours and fees",columns:`Service
Length
Fee`,rows:`First visit | 50 min | Rs 1,800
Follow-up | 40 min | Rs 1,400`,selectMode:"nothing",linkTarget:"new",dateFormat:"YYYY-MM-DD",tableHeight:0,columnWidth:"equal",columnWidthValue:"auto",showHeader:"on",headerHeight:40,rowHeight:36,direction:"ltr",align:"left"}),render:(e,t)=>{let n=t??"table";if(!Ke.includes(n))throw new d(`citizen "table": unknown variant "${t}" (known: ${Ke.join(", ")})`);let r=Qr(e),o=ge(r),i=Ae(r.columns),s=Ae(r.rows).map(N=>N.split("|").map(A=>A.trim())),c=r.showHeader==="on"&&i.length?`
      <thead><tr>${i.map(N=>`<th scope="col">${un(N,r)}</th>`).join("")}</tr></thead>`:"",l=s.length?`
      <tbody>${s.map(N=>`
        <tr>${N.map(A=>`<td>${un(A,r)}</td>`).join("")}</tr>`).join("")}
      </tbody>`:"",k=s.length?"":`
    <p class="tb-empty">No rows yet \u2014 add one per line in the Inspector.</p>`,S=r.caption.trim()?`
      <caption class="tb-caption">${a(r.caption)}</caption>`:"",R=r.tableHeight>0?` style="max-height:${r.tableHeight}px;overflow:auto"`:"",O=`--tb-row:${r.rowHeight}px;--tb-head:${r.headerHeight}px;${r.columnWidth==="custom"?`--tb-col:${ti(r.columnWidthValue)};`:""}`,D=r.columnWidth==="custom"?"  & .tb-table th { width: var(--tb-col, auto); }":"  & .tb-table { table-layout: fixed; }";return E("table",`.nn-table {
  & .tb { margin: 0; }
  & .tb-scroll { width: 100%; }
  & .tb-table { width: 100%; border-collapse: collapse; font-size: .95rem; }
  & .tb-caption { caption-side: top; text-align: ${r.align}; font-family: var(--display, Georgia, serif); font-size: 1.02rem; padding: 0 0 8px; }
  & .tb-table th, & .tb-table td { text-align: ${r.align}; padding: 0 12px; height: var(--tb-row, 36px); border-bottom: 1px solid var(--line, rgba(0,0,0,.12)); vertical-align: middle; }
  & .tb-table th { height: var(--tb-head, 40px); font-family: var(--label, system-ui, sans-serif); font-size: .7rem; letter-spacing: .12em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.62)); border-bottom-color: var(--line, rgba(0,0,0,.2)); }
  ${D}
  & .tb-select-rows tbody tr { cursor: pointer; }
  & .tb-select-cells td { cursor: cell; }
  & .tb-select-nothing th, & .tb-select-nothing td { user-select: none; }
  & .tb-select-rows tbody tr:hover, & .tb-select-cells td:hover { background: var(--accent-soft, rgba(0,0,0,.04)); }
  & .tb-empty { margin: 10px 0 0; font-size: .9rem; color: var(--soft, rgba(0,0,0,.55)); }
  @media (max-width: 559px) { & .tb-table { font-size: .88rem; } & .tb-table th, & .tb-table td { padding: 0 8px; } }
}`)+`
  <div class="tb" data-nn-settings="${o}">
    <div class="tb-scroll"${R}>
      <table class="tb-table tb-select-${r.selectMode}" dir="${r.direction}" style="${a(O)}">${S}${c}${l}
      </table>
    </div>${k}
  </div>
${v("table")}`},extract:e=>{if(!e.includes('data-component="table"'))throw new d(`citizen "table" extract: the data-component="table" anchor is missing \u2014 this markup is not this citizen's render`);return be(e,"table")}};var Ze=["tabs"],ni=[{name:"labels",tier:"recommended",type:"longtext",label:"Tab labels",description:"One tab label per line, in order; add, rename or delete by editing the lines."},{name:"bodies",tier:"recommended",type:"longtext",label:"Tab panels",description:"The panel for each tab, in order; separate panels with a line containing only ---."},{name:"defaultTab",tier:"recommended",type:"number",label:"Default tab",range:[0,30],step:1,description:"Which tab opens first \u2014 0 is the first tab, 1 the second, and so on."},{name:"transition",tier:"advanced",type:"enum",label:"Transition",options:["crossfade","float"],description:"How the next panel arrives \u2014 a crossfade, or a float from below/above."},{name:"duration",tier:"advanced",type:"range",label:"Transition duration",range:[100,2e3],step:50,unit:"ms",description:"How long the crossfade or float takes, in milliseconds."},{name:"floatDirection",tier:"advanced",type:"enum",label:"Float direction",options:["below","above"],whenVariant:"tabs",description:"When the transition is Float \u2014 the panel rises from below or settles from above."},{name:"distribution",tier:"advanced",type:"enum",label:"Tab distribution",options:["default","stretch-left","stretch-center","stretch-right"],description:"Natural tab widths, or tabs stretched to fill and aligned left, centre or right."},{name:"tabGap",tier:"advanced",type:"number",label:"Space between tabs",range:[0,60],step:2,unit:"px",description:"The gap between neighbouring tab labels, in pixels."},{name:"containerGap",tier:"advanced",type:"number",label:"Space to panels",range:[0,60],step:2,unit:"px",description:"The gap between the tab row and the panel below it, in pixels."},{name:"padH",tier:"advanced",type:"number",label:"Horizontal padding",range:[0,60],step:2,unit:"px",description:"The padding inside each tab, left and right."},{name:"padV",tier:"advanced",type:"number",label:"Vertical padding",range:[0,60],step:2,unit:"px",description:"The padding inside each tab, top and bottom."},{name:"overflow",tier:"advanced",type:"enum",label:"Overflow tabs",options:["scroll","wrap"],description:"Many tabs scroll sideways, or wrap onto a second row."},{name:"direction",tier:"advanced",type:"enum",label:"Direction",options:["horizontal","vertical"],description:"The tab row runs across the page, or down its side."},{name:"align",tier:"advanced",type:"enum",label:"Alignment",options:["left","center","right"],description:"Where the tab row sits when it does not fill the width."},{name:"tabBg",tier:"advanced",type:"color",label:"Tab background",description:"The resting fill behind each tab label."},{name:"hoverBg",tier:"advanced",type:"color",label:"Hover background",description:"The fill a tab takes while the pointer is over it."},{name:"selectedBg",tier:"advanced",type:"color",label:"Selected background",description:"The fill of the open tab \u2014 the one whose panel is showing."},{name:"textColor",tier:"advanced",type:"color",label:"Text color",description:"The colour of the tab labels in every state."},{name:"borderWidth",tier:"advanced",type:"number",label:"Border width",range:[0,8],step:1,unit:"px",description:"The weight of each tab's border; 0 removes it."},{name:"radius",tier:"advanced",type:"number",label:"Corners",range:[0,24],step:1,unit:"px",description:"The corner radius of each tab, in pixels."},{name:"shadow",tier:"advanced",type:"enum",label:"Shadow",options:["off","on"],description:"A soft shadow under each tab, for lift off the page."}],ri=e=>({labels:_(e.labels,`Story
Offer
Contact`),bodies:_(e.bodies,`The first panel speaks here.
---
The second panel speaks here.
---
The third panel speaks here.`),defaultTab:Y(e.defaultTab,0,0,30),transition:F(e.transition,["crossfade","float"],"crossfade"),duration:Y(e.duration,300,100,2e3),floatDirection:F(e.floatDirection,["below","above"],"below"),distribution:F(e.distribution,["default","stretch-left","stretch-center","stretch-right"],"default"),tabGap:Y(e.tabGap,6,0,60),containerGap:Y(e.containerGap,16,0,60),padH:Y(e.padH,14,0,60),padV:Y(e.padV,8,0,60),overflow:F(e.overflow,["scroll","wrap"],"wrap"),direction:F(e.direction,["horizontal","vertical"],"horizontal"),align:F(e.align,["left","center","right"],"left"),tabBg:me(e.tabBg,"transparent"),hoverBg:me(e.hoverBg,"rgba(0,0,0,.06)"),selectedBg:me(e.selectedBg,"rgba(0,0,0,.10)"),textColor:me(e.textColor,"inherit"),borderWidth:Y(e.borderWidth,1,0,8),radius:Y(e.radius,999,0,24),shadow:F(e.shadow,["on","off"],"off")}),ii=e=>e.split(/\r?\n/).map(t=>t.trim()).filter(Boolean).map(t=>`<p>${ee(a(t))}</p>`).join(""),fn={kind:"tabs",name:"Tabs",category:"Layout Tools",variants:[...Ze],propSpecs:ni,defaults:()=>({labels:`Story
Offer
Contact`,bodies:`The first panel speaks here.
---
The second panel speaks here.
---
The third panel speaks here.`,defaultTab:0,transition:"crossfade",duration:300,floatDirection:"below",distribution:"default",tabGap:6,containerGap:16,padH:14,padV:8,overflow:"wrap",direction:"horizontal",align:"left",tabBg:"transparent",hoverBg:"rgba(0,0,0,.06)",selectedBg:"rgba(0,0,0,.10)",textColor:"inherit",borderWidth:1,radius:6,shadow:"off"}),render:(e,t)=>{let n=t??"tabs";if(!Ze.includes(n))throw new d(`citizen "tabs": unknown variant "${t}" (known: ${Ze.join(", ")})`);let r=ri(e),o=ge(r),i=r.labels.split(/\r?\n/).map(h=>h.trim()).filter(Boolean),s=r.bodies.split(/\r?\n---\r?\n/),c="Add a tab label per line in the Inspector.",l=i.length===0,k="nn-tabs-"+Ve(o),S=i.length?Math.min(r.defaultTab,i.length-1):0,R=r.transition==="float"?`tbs-${r.floatDirection}`:"tbs-fade",O=r.align==="center"?"center":r.align==="right"?"flex-end":"flex-start",D=i.map((h,z)=>`      <label class="tbs-tab" role="tab"><input type="radio" name="${k}"${z===S?" checked":""}><span>${a(h)}</span></label>`).join(`
`),N=i.map((h,z)=>`      <section class="tbs-panel" role="tabpanel">${ii((s[z]??"").trim())}</section>`).join(`
`),A=i.map((h,z)=>`  & .tbs:has(.tbs-tab:nth-of-type(${z+1}) input:checked) .tbs-panel:nth-of-type(${z+1}) { display: block; animation: ${R} var(--tbs-dur) ease both; }`).join(`
`),H=r.direction==="vertical"?`  & .tbs-tabs { flex-direction: column; align-items: ${r.align==="right"?"flex-end":r.align==="center"?"center":"flex-start"}; }`:`  & .tbs-tabs { flex-direction: row; justify-content: ${O}; }`,g=r.overflow==="scroll"?"  & .tbs-tabs { flex-wrap: nowrap; overflow-x: auto; }":"  & .tbs-tabs { flex-wrap: wrap; }",q=r.distribution==="default"?"":`  & .tbs-tabs .tbs-tab { flex: 1 1 0; text-align: ${r.distribution.slice(8)}; }`,L=r.shadow==="on"?"box-shadow: 0 8px 18px -12px rgba(0,0,0,.4);":"",G=`--tbs-gap:${r.tabGap}px;--tbs-cgap:${r.containerGap}px;--tbs-padh:${r.padH}px;--tbs-padv:${r.padV}px;--tbs-bg:${r.tabBg};--tbs-hover:${r.hoverBg};--tbs-sel:${r.selectedBg};--tbs-text:${r.textColor};--tbs-border:${r.borderWidth}px;--tbs-radius:${r.radius}px;--tbs-dur:${r.duration}ms;`;return E("tabs",`@keyframes tbs-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes tbs-below { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
@keyframes tbs-above { from { opacity: 0; transform: translateY(-12px); } to { opacity: 1; transform: none; } }
.nn-tabs {
  & .tbs-tabs { display: flex; gap: var(--tbs-gap); border-bottom: 1px solid var(--line, rgba(0,0,0,.12)); padding-bottom: 2px; }
  & .tbs-tab { display: inline-flex; align-items: center; gap: 6px; padding: var(--tbs-padv) var(--tbs-padh); background: var(--tbs-bg); color: var(--tbs-text); border: var(--tbs-border) solid var(--line, rgba(0,0,0,.15)); border-radius: var(--tbs-radius); cursor: pointer; font-family: var(--label, system-ui, sans-serif); font-size: .76rem; letter-spacing: .08em; text-transform: uppercase; ${L} }
  & .tbs-tab input { position: absolute; opacity: 0; width: 0; height: 0; pointer-events: none; }
  & .tbs-tab:hover { background: var(--tbs-hover); }
  & .tbs-tab:has(input:checked) { background: var(--tbs-sel); }
  & .tbs-tab:focus-within { outline: 2px solid var(--accent, currentColor); outline-offset: 2px; }
  & .tbs-panels { margin-top: var(--tbs-cgap); }
  & .tbs-panel { display: none; }
  & .tbs-panel p { margin: 0 0 10px; line-height: 1.7; }
  & .tbs-panel p:last-child { margin-bottom: 0; }
  & .tbs-empty { margin: 0; font-size: .92rem; color: var(--soft, rgba(0,0,0,.55)); }
${H}
${g}
${q}
${A}
  @media (prefers-reduced-motion: reduce) { & .tbs-panel { animation: none !important; } }
}`)+`
  <div class="tbs" data-nn-settings="${o}" style="${a(G)}">
    ${l?`<p class="tbs-empty">${c}</p>`:`<div class="tbs-tabs" role="tablist" aria-label="Tabs">
${D}
    </div>
    <div class="tbs-panels">
${N}
    </div>`}
  </div>
${v("tabs")}`},extract:e=>{if(!e.includes('data-component="tabs"'))throw new d(`citizen "tabs" extract: the data-component="tabs" anchor is missing \u2014 this markup is not this citizen's render`);return be(e,"tabs")}};var Qe=["modal"],oi=[{name:"heading",tier:"recommended",type:"text",label:"Popup title",description:"The one line the popup opens with \u2014 the reason it appeared."},{name:"body",tier:"recommended",type:"longtext",label:"Popup text",description:"The message inside the popup; a blank line starts a new paragraph."},{name:"autoDisplay",tier:"recommended",type:"enum",label:"Automatically display",options:["no","yes"],description:"No keeps a trigger button on the page; Yes opens the popup by itself."},{name:"delay",tier:"advanced",type:"range",label:"Delay",range:[0,30],step:1,unit:"s",whenVariant:"modal",description:"Automatic popups only \u2014 how many seconds pass before the popup appears."},{name:"schedule",tier:"advanced",type:"enum",label:"Set schedule",options:["off","on"],description:"Automatic popups only \u2014 show the popup between a start and an end."},{name:"scheduleStart",tier:"advanced",type:"text",label:"Start",description:"The schedule's start, as 2026-11-12T09:00 \u2014 the popup waits until then."},{name:"scheduleEnd",tier:"advanced",type:"text",label:"End",description:"The schedule's end, as 2026-11-19T18:00 \u2014 after it the popup stops appearing."},{name:"closeX",tier:"recommended",type:"enum",label:"X icon",options:["on","off"],description:"Shows the X in the corner; with the Close button off too, clicking outside closes."},{name:"closeButton",tier:"recommended",type:"enum",label:"Close button",options:["on","off"],description:"Shows a labelled Close button under the message."},{name:"overlayClose",tier:"advanced",type:"enum",label:"Set overlay",options:["on","off"],description:"Turns the dim overlay into a close target \u2014 a click on it closes the popup."},{name:"overlayColor",tier:"advanced",type:"color",label:"Overlay color",description:"The colour of the dim layer behind the popup; black by default."},{name:"overlayOpacity",tier:"advanced",type:"range",label:"Overlay opacity",range:[0,100],step:5,unit:"%",description:"How dark the overlay sits; 0% removes the overlay entirely."},{name:"openLabel",tier:"advanced",type:"text",label:"Trigger label",description:"The words on the page that open a manual popup."}],ai=e=>({heading:_(e.heading,"A word before you go"),body:_(e.body,"One honest note, kept short. It displays once per visitor, then leaves the page in peace."),autoDisplay:F(e.autoDisplay,["no","yes"],"no"),delay:Y(e.delay,2,0,30),schedule:F(e.schedule,["off","on"],"off"),scheduleStart:_(e.scheduleStart),scheduleEnd:_(e.scheduleEnd),closeX:F(e.closeX,["on","off"],"on"),closeButton:F(e.closeButton,["on","off"],"on"),overlayClose:F(e.overlayClose,["on","off"],"on"),overlayColor:me(e.overlayColor,"#000000"),overlayOpacity:Y(e.overlayOpacity,60,0,100),openLabel:_(e.openLabel,"Open the note")}),si=new Set(["heading","body","autoDisplay","delay","schedule","scheduleStart","scheduleEnd","closeX","closeButton","overlayClose","overlayColor","overlayOpacity"]),li=new Set(["heading","body","autoDisplay","closeX","closeButton","overlayClose","overlayColor","overlayOpacity","openLabel"]),ci=e=>e.split(/\r?\n\s*\r?\n/).map(t=>t.trim()).filter(Boolean).map(t=>`<p>${a(t)}</p>`).join(`
        `),gn={kind:"popup",name:"Popup",category:"Layout Tools",variants:[...Qe],propSpecs:oi,defaults:()=>({heading:"A word before you go",body:"One honest note, kept short. It displays once per visitor, then leaves the page in peace.",autoDisplay:"no",delay:2,schedule:"off",scheduleStart:"",scheduleEnd:"",closeX:"on",closeButton:"on",overlayClose:"on",overlayColor:"#000000",overlayOpacity:60,openLabel:"Open the note"}),render:(e,t)=>{let n=t??"modal";if(!Qe.includes(n))throw new d(`citizen "popup": unknown variant "${t}" (known: ${Qe.join(", ")})`);let r=ai(e),o=r.autoDisplay==="yes",i=o?si:li,s=Object.fromEntries(Object.entries(r).filter(([g])=>i.has(g))),c=ge(s),l="nn-popup-"+Ve(c),k=s.overlayClose==="on"||s.closeX==="off"&&s.closeButton==="off",S=s.closeX==="on"?`
        <form method="dialog" class="pp-x-form"><button class="pp-x" type="submit" aria-label="Close popup">&times;</button></form>`:"",R=s.closeButton==="on"?`
        <form method="dialog" class="pp-close-form"><button class="pp-close" type="submit">Close</button></form>`:"",O=o?"":`
  <button class="pp-open" type="button">${a(s.openLabel??"Open")}</button>`,D=o&&s.schedule==="on",N=D?String(s.scheduleStart??"").trim():"",A=D?String(s.scheduleEnd??"").trim():"",H="";{let g=[];o?(g.push(`var t=setTimeout(open,${s.delay??0}*1000);`),D&&g.push(`var st=${N?`Date.parse(${JSON.stringify(N)})`:"0"},en=${A?`Date.parse(${JSON.stringify(A)})`:"0"},now=Date.now();if((st&&now<st)||(en&&now>en))clearTimeout(t);`)):g.push('if(o)o.addEventListener("click",open);'),H=`
  <script>(function(){var r=document.currentScript.closest(".nn-popup");if(!r)return;var d=r.querySelector("dialog");if(!d)return;var o=r.querySelector(".pp-open");var key=${JSON.stringify(l)},seen=false;try{seen=localStorage.getItem(key)==="1"}catch(e){}function remember(){try{localStorage.setItem(key,"1")}catch(e){}}function open(){${o?"if(seen)return;":""}try{d.showModal()}catch(e){d.setAttribute("open","")}${o?"remember();":""}}${g.join("")}d.addEventListener("click",function(e){if(e.target===d&&${k?"true":"false"})d.close()});})();<\/script>`}return E("popup",`.nn-popup {
  & { --pp-ov: ${s.overlayColor??"#000000"}; --pp-ov-op: ${s.overlayOpacity??60}%; }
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
}`)+`${O}
  <dialog class="pp-dialog" data-nn-settings="${c}" aria-label="${a(String(s.heading??"Popup"))}">
    <div class="pp-box">${S}
        <h2 class="pp-title">${a(String(s.heading??""))}</h2>
        <div class="pp-body">
        ${ci(String(s.body??""))}
        </div>${R}
    </div>
  </dialog>${H}
${v("popup")}`},extract:e=>{if(!e.includes('data-component="popup"'))throw new d(`citizen "popup" extract: the data-component="popup" anchor is missing \u2014 this markup is not this citizen's render`);return be(e,"popup")}};var bn=new Map([mt,xt,vt,kt,$t,St,Tt,zt,Ct,Et,Ot,It,Lt,Pt,Nt,Dt,jt,Bt,Vt,Ht,Wt,Ft,Mt,qt,_t,Gt,Ut,Yt,Jt,Xt,Kt,Zt,Qt,en,tn,nn,an,sn,dn,hn,fn,gn].map(e=>[e.kind,e]));function yn(e){let t=bn.get(e);if(!t)throw new Error(`catalog: no citizen named "${e}" \u2014 the known kinds are: ${di().join(", ")}`);return t}function di(){return[...bn.keys()]}var ze={beauty:{label:"Beauty & Bridal",light:{paper:"#faf6f1",ink:"#2b2420",soft:"#6f6259",accent:"#9c5a4c","accent-soft":"rgba(156,90,76,.14)",line:"rgba(43,36,32,.16)",card:"#fffdf9"},dark:{paper:"#191412",ink:"#ede4da",soft:"#a89a8e",accent:"#d29486","accent-soft":"rgba(210,148,134,.13)",line:"rgba(237,228,218,.18)",card:"#221b18"}},interiors:{label:"Interiors & Spaces",light:{paper:"#f4f1ea",ink:"#3b3126",soft:"#857b6e",accent:"#a98d5f","accent-soft":"rgba(169,141,95,.15)",line:"rgba(59,49,38,.18)",card:"#fffdf6"},dark:{paper:"#1c1915",ink:"#e4dcc8",soft:"#a39a8a",accent:"#c9ae7c","accent-soft":"rgba(201,174,124,.14)",line:"rgba(228,220,200,.2)",card:"#262119"}},wellness:{label:"Nutrition & Mind",light:{paper:"#f5f7f2",ink:"#26332b",soft:"#66756c",accent:"#4f7a5e","accent-soft":"rgba(79,122,94,.14)",line:"rgba(38,51,43,.17)",card:"#fdfefb"},dark:{paper:"#151b17",ink:"#e2e8df",soft:"#93a298",accent:"#8fb99e","accent-soft":"rgba(143,185,158,.13)",line:"rgba(226,232,223,.19)",card:"#1c2420"}},coaching:{label:"Coaching & Movement",light:{paper:"#faf7f0",ink:"#23211c",soft:"#6e6a60",accent:"#a07d22","accent-soft":"rgba(160,125,34,.15)",line:"rgba(35,33,28,.16)",card:"#fffdf7"},dark:{paper:"#181613",ink:"#ece7da",soft:"#a29b8c",accent:"#d3ac4e","accent-soft":"rgba(211,172,78,.14)",line:"rgba(236,231,218,.19)",card:"#201d18"}},bakes:{label:"Bakes & Cakes",light:{paper:"#fbf6ec",ink:"#35281e",soft:"#77664f",accent:"#b4763b","accent-soft":"rgba(180,118,59,.15)",line:"rgba(53,40,30,.17)",card:"#fffdf6"},dark:{paper:"#1a1410",ink:"#f0e6d6",soft:"#a8977f",accent:"#d19a5e","accent-soft":"rgba(209,154,94,.14)",line:"rgba(240,230,214,.19)",card:"#241b14"}},estates:{label:"Real Estate",light:{paper:"#f7f6f3",ink:"#262b31",soft:"#68707a",accent:"#8c7a54","accent-soft":"rgba(140,122,84,.15)",line:"rgba(38,43,49,.16)",card:"#fefdfb"},dark:{paper:"#16191c",ink:"#e5e7e4",soft:"#98a1a8",accent:"#c0aa78","accent-soft":"rgba(192,170,120,.14)",line:"rgba(229,231,228,.19)",card:"#1d2125"}},atelier:{label:"Fashion & Atelier",light:{paper:"#fbfaf8",ink:"#1e1c1a",soft:"#6c6862",accent:"#7a3b3b","accent-soft":"rgba(122,59,59,.13)",line:"rgba(30,28,26,.15)",card:"#ffffff"},dark:{paper:"#171514",ink:"#ece8e2",soft:"#a29c93",accent:"#c07a6f","accent-soft":"rgba(192,122,111,.13)",line:"rgba(236,232,226,.18)",card:"#201d1b"}},education:{label:"Tutors & Learning",light:{paper:"#f8f7f2",ink:"#2a2d33",soft:"#6a6f78",accent:"#46617a","accent-soft":"rgba(70,97,122,.14)",line:"rgba(42,45,51,.16)",card:"#fefdfb"},dark:{paper:"#16181b",ink:"#e4e6ea",soft:"#99a0ab",accent:"#8ba6c0","accent-soft":"rgba(139,166,192,.14)",line:"rgba(228,230,234,.19)",card:"#1d2024"}},pets:{label:"Pets & Care",light:{paper:"#f7f5ef",ink:"#2e2a22",soft:"#6f6a5c",accent:"#5a6b3f","accent-soft":"rgba(90,107,63,.14)",line:"rgba(46,42,34,.16)",card:"#fefcf7"},dark:{paper:"#171612",ink:"#eae6da",soft:"#a19a88",accent:"#a9ba80","accent-soft":"rgba(169,186,128,.13)",line:"rgba(234,230,218,.18)",card:"#201e18"}},therapy:{label:"Psychologists",light:{paper:"#f6f7f5",ink:"#242a2b",soft:"#5f6b6b",accent:"#3f6b63","accent-soft":"rgba(63,107,99,.14)",line:"rgba(36,42,43,.16)",card:"#fdfefd"},dark:{paper:"#151a1a",ink:"#e3e9e8",soft:"#93a3a1",accent:"#7fb0a6","accent-soft":"rgba(127,176,166,.13)",line:"rgba(227,233,232,.19)",card:"#1b2222"}}};var X=e=>e===void 0?"0":typeof e=="number"?`${e}px`:e,He=["header","sidebar-left","main","sidebar-right","footer"],et=e=>e.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""),xn=ze,ne=e=>e.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),wn={single:"minmax(0, 1fr)","with-left-sidebar":"minmax(0, 280px) minmax(0, 1fr)","with-right-sidebar":"minmax(0, 1fr) minmax(0, 280px)","both-sidebars":"minmax(0, 240px) minmax(0, 1fr) minmax(0, 240px)"};function vn(e){return e==="header"?"header":e==="main"?"main":e==="sidebar-left"||e==="sidebar-right"?"aside":"div"}var pi=e=>{let t=e?.entrance;if(t!==void 0)return typeof t=="string"?{preset:t}:t},ui=e=>{let t=e.target;return t&&t!=="self"?t:""};function mi(e,t){switch(e.preset){case"expand":return`transform:scale(var(--nn-${t}-scale,1.05))`;case"shrink":return`transform:scale(var(--nn-${t}-scale,.95))`;case"skew":return`transform:skewX(var(--nn-${t}-angle,8deg))`;case"rotate":return`transform:rotate(var(--nn-${t}-angle,8deg))`;case"move":return`transform:translate(calc(cos(var(--nn-${t}-dir,0deg)) * var(--nn-${t}-dist,16px)), calc(sin(var(--nn-${t}-dir,0deg)) * var(--nn-${t}-dist,16px)))`;case"twist":return`transform:rotate(var(--nn-${t}-angle,8deg)) scale(var(--nn-${t}-scale,1.04))`;case"fade":return"opacity:.35";case"appear":return"opacity:1";case"color":return"background-color:var(--accent,currentColor)"}}var hi={rise:"@keyframes nn-ent-rise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}",fade:"@keyframes nn-ent-fade{from{opacity:0}to{opacity:1}}",zoom:"@keyframes nn-ent-zoom{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}",slide:"@keyframes nn-ent-slide{from{opacity:0;transform:translateX(-28px)}to{opacity:1;transform:none}}",spin:"@keyframes nn-ent-spin{from{opacity:0;transform:rotate(var(--nn-ent-dir,180deg)) scale(.92)}to{opacity:1;transform:none}}",flip:"@keyframes nn-ent-flip{from{opacity:0;transform:perspective(600px) rotateY(var(--nn-ent-dir,90deg))}to{opacity:1;transform:none}}",expand:"@keyframes nn-ent-expand{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:none}}",shrink:"@keyframes nn-ent-shrink{from{opacity:0;transform:scale(1.08)}to{opacity:1;transform:none}}"};function fi(e,t,n,r="main"){let o=new Map;return(e??[]).map(i=>{if(i.hidden)return null;let s=t(i.kind),c=i.variant??s.variants[0]??"",l=(o.get(i.kind)??0)+1;o.set(i.kind,l);let k=i.label===void 0?"":` label="${encodeURIComponent(i.label)}"`,S=i.size?.w===void 0?"":` w="${i.size.w}"`,R=i.size?.h===void 0?"":` h="${i.size.h}"`,O=i.style===void 0?"":` style="${encodeURIComponent(JSON.stringify(i.style))}"`,D=i.pos===void 0?"":` pos="${encodeURIComponent(JSON.stringify(i.pos))}"`,N=i.grid===void 0?"":` grid="${encodeURIComponent(JSON.stringify(i.grid))}"`,A=i.bp===void 0?"":` bp="${encodeURIComponent(JSON.stringify(i.bp))}"`,H=i.bind===void 0||Object.keys(i.bind).length===0?"":` bind="${encodeURIComponent(JSON.stringify(i.bind))}"`,g=[];if(i.size?.w!==void 0&&g.push(`width:${i.size.w}px`,"margin-inline:auto"),i.size?.h!==void 0&&g.push(`height:${i.size.h}px`),i.pos?g.push(i.style?.absolutized?"position:absolute":"position:relative",`left:${i.pos.x}px`,`top:${i.pos.y}px`):i.style?.absolutized&&g.push("position:absolute","left:0px","top:0px"),i.grid&&((i.grid.c!==void 0||i.grid.span!==void 0)&&g.push(`grid-column:${i.grid.c??"auto"} / span ${i.grid.span??12}`),(i.grid.r!==void 0||i.grid.rspan!==void 0)&&g.push(`grid-row:${i.grid.r??"auto"} / span ${i.grid.rspan??1}`)),i.style?.align&&g.push(`text-align:${i.style.align}`),i.style?.valign&&g.push(`align-self:${i.style.valign}`),i.style?.width!==void 0?g.push(`max-width:${i.style.width}px`,"margin-inline:auto"):i.style?.stretch&&g.push("max-width:100%","margin-inline:auto"),i.style?.padSides){let p=i.style.padSides;g.push(`padding:${X(p.t)} ${X(p.r)} ${X(p.b)} ${X(p.l)}`)}else i.style?.pad!==void 0&&g.push(`padding:${X(i.style.pad)}`);if(i.style?.dock==="left"&&(i.style.width!==void 0||i.style.stretch)?g.push("margin-left:0","margin-right:auto"):i.style?.dock==="right"&&(i.style.width!==void 0||i.style.stretch)?g.push("margin-left:auto","margin-right:0"):i.style?.dock==="center"&&(i.style.width!==void 0||i.style.stretch)&&g.push("margin-inline:auto"),i.style?.fontSize!==void 0&&g.push(`font-size:${i.style.fontSize}px`),i.style?.fontWeight!==void 0&&g.push(`font-weight:${i.style.fontWeight}`),i.style?.textColor&&g.push(`color:${i.style.textColor}`),i.style?.bg&&g.push(`background:${i.style.bg}`),i.style?.fontFamily&&g.push(`font-family:${i.style.fontFamily}`),i.style?.opacity!==void 0&&g.push(`opacity:${i.style.opacity/100}`),i.style?.z!==void 0&&g.push(`z-index:${i.style.z}`),i.style?.lineHeight!==void 0&&g.push(`line-height:${i.style.lineHeight}`),i.style?.letterSpacing!==void 0&&g.push(`letter-spacing:${i.style.letterSpacing}px`),i.style?.textTransform&&g.push(`text-transform:${i.style.textTransform}`),i.style?.radiusCorners){let p=i.style.radiusCorners;g.push(`border-radius:${p.tl??0}px ${p.tr??0}px ${p.br??0}px ${p.bl??0}px`)}else i.style?.radius!==void 0&&g.push(`border-radius:${i.style.radius}px`);if(i.style?.borderSides){let p=i.style.borderSides;g.push(`border-width:${p.t??0}px ${p.r??0}px ${p.b??0}px ${p.l??0}px`),g.push(`border-style:${i.style.borderStyle??"solid"}`),g.push(`border-color:${i.style.borderColor??"currentColor"}`)}else i.style?.borderWidth&&g.push(`border:${i.style.borderWidth}px solid ${i.style.borderColor??"currentColor"}`);if(i.style?.shadow){let p=i.style.shadow;g.push(`box-shadow:${p.x??0}px ${p.y??2}px ${p.blur??8}px ${p.spread??0}px ${p.color??"rgba(0,0,0,.16)"}`)}else i.style?.shadowBlur&&g.push(`box-shadow:0 2px ${i.style.shadowBlur}px rgba(0,0,0,.16)`);if(i.style?.marginSides){let p=i.style.marginSides;g.push(`margin:${X(p.t)} ${X(p.r)} ${X(p.b)} ${X(p.l)}`)}else i.style?.margin!==void 0&&g.push(`margin-bottom:${X(i.style.margin)}`);let q=i.style?.fx,L=`${r}-${i.kind}-${l}`,G=[],h=[],z=[];if(q){z.push(`data-nn-fx-scope="${L}"`);let p=pi(q);if(p){let $=p.duration??.7,T=p.delay??0,B=p.easing??"ease-out",pe=p.direction??(p.preset==="flip"?90:p.preset==="spin"?180:0);G.push(`--nn-ent-d:${$}s`,`--nn-ent-delay:${T}s`,`--nn-ent-ease:${B}`,`--nn-ent-dir:${pe}deg`),h.push(`@media (prefers-reduced-motion: no-preference){${hi[p.preset]}[data-nn-fx-scope="${L}"]{animation:nn-ent-${p.preset} var(--nn-ent-d,.7s) var(--nn-ent-ease,ease-out) var(--nn-ent-delay,0s) both}}`)}for(let[$,T]of[["hover",q.hover],["click",q.click]]){if(!T)continue;let B=$==="hover"?"hv":"cl",pe=T.duration??.3,Te=T.delay??0,Ce=T.easing??"ease-out",Ee=T.scale!==void 0?T.scale/100:T.preset==="shrink"?.95:T.preset==="expand"?1.05:1.04,Fe=T.angle??8,Me=T.distance??16,Ne=T.direction??0;G.push(`--nn-${B}-d:${pe}s`,`--nn-${B}-delay:${Te}s`,`--nn-${B}-ease:${Ce}`,`--nn-${B}-scale:${Ee}`,`--nn-${B}-angle:${Fe}deg`,`--nn-${B}-dist:${Me}px`,`--nn-${B}-dir:${Ne}deg`);let De=ui(T),ke=De?`[data-nn-fx-scope="${L}"] ${De}`:`[data-nn-fx-scope="${L}"]`,qe=mi(T,B),_e=`transition:transform var(--nn-${B}-d,.3s) var(--nn-${B}-ease,ease-out) var(--nn-${B}-delay,0s),opacity var(--nn-${B}-d,.3s) var(--nn-${B}-ease,ease-out) var(--nn-${B}-delay,0s),background-color var(--nn-${B}-d,.3s) var(--nn-${B}-ease,ease-out) var(--nn-${B}-delay,0s)`;if($==="hover")(T.trigger??"start")==="reset"?(h.push(`${ke}{${_e};${qe}}`),h.push(`${ke}:hover{transform:none;opacity:1;background-color:inherit}`)):(T.preset==="appear"&&h.push(`${ke}{opacity:.3}`),h.push(`${ke}{${_e}}`),h.push(`${ke}:hover{${qe}}`));else{let st=T.trigger??"toggle";z.push(`data-nn-click="${st}"`),De&&z.push(`data-nn-click-target="${De}"`),T.preset==="appear"&&h.push(`${ke}:not(.nn-fx-on){opacity:.3}`),h.push(`${ke}{${_e}}`),h.push(`${ke}.nn-fx-on{${qe}}`)}}if(q.reveal){let $=q.reveal===!0?{}:q.reveal,T=$.type??"in",B=$.preset??"rise",pe=$.duration??.7,Te=$.delay??0,Ce=$.easing??"ease-out",Ee=$.distance??(B==="fade"?0:B==="slide"?32:24),Fe=$.scale!==void 0?$.scale/100:B==="zoom"?.92:1,Me=$.direction??90,Ne=$.area??[0,50];G.push(`--nn-rev-d:${pe}s`,`--nn-rev-delay:${Te}s`,`--nn-rev-ease:${Ce}`,`--nn-rev-dist:${Ee}px`,`--nn-rev-scale:${Fe}`,`--nn-rev-dir:${Me}deg`),z.push("data-nn-reveal",`data-nn-rev-type="${T}"`,`data-nn-rev-area-a="${Ne[0]}"`,`data-nn-rev-area-b="${Ne[1]}"`),h.push(`@media (prefers-reduced-motion: no-preference){[data-nn-fx-scope="${L}"]{transition:opacity var(--nn-rev-d,.7s) var(--nn-rev-ease,ease-out) var(--nn-rev-delay,0s),transform var(--nn-rev-d,.7s) var(--nn-rev-ease,ease-out) var(--nn-rev-delay,0s)}.nn-rev-hidden[data-nn-fx-scope="${L}"]{opacity:0;animation:none;transform:translate(calc(cos(var(--nn-rev-dir,90deg)) * var(--nn-rev-dist,24px)), calc(sin(var(--nn-rev-dir,90deg)) * var(--nn-rev-dist,24px))) scale(var(--nn-rev-scale,.92))}}`)}}let f=g.length||G.length?` style="${g.concat(G).join(";")}"`:"",w=z.length?" "+z.join(" "):"",P=h.length?`<style data-nn-fx>${h.join("")}</style>`:"",u=s,x={...typeof u.defaults=="function"?u.defaults():u.defaults??{},...i.props??{}};if(i.bind&&n){let p={...i.props};for(let[$,T]of Object.entries(i.bind)){let B=n.find(pe=>pe.name===T);B&&(p[$]=B.records.map(pe=>{let Te={};for(let[Ce,Ee]of Object.entries(pe))Te[Ce]=String(Ee??"");return Te}))}x=p}let b=s.render(x,c),j=i.style?.ts?et(String(i.style.ts)):null,W=i.bp?.tablet!==void 0||i.bp?.mobile!==void 0,we=/(<(?:section|div|header|footer|nav|article|main|figure|aside|blockquote|p|h[1-6]|dl|ul|ol)\b)([^>]*)/,y=we.exec(b),J=y?/\sid="([^"]*)"/.exec(y[2]??"")?.[1]:void 0,M=W?J??`${r}-${i.kind}-${l}`:"",K=M&&J===void 0?` id="${M}"`:"",ve=f||j||w||K?b.replace(we,(p,$,T)=>{let B=T;if(j){let pe=B.match(/\s*class="([^"]*)"/);pe?B=B.replace(pe[0],` class="${pe[1]} nn-ts-${j}"`):B=` class="nn-ts-${j}"`+B}return $+K+(f??"")+B+w}):b,Se=[],Pe=p=>{let $=[];if(!p)return $;if(p.hidden&&$.push("display:none"),p.order!==void 0&&$.push(`order:${p.order}`),p.align&&$.push(`text-align:${p.align}`),p.valign&&$.push(`align-self:${p.valign}`),p.width!==void 0&&$.push(`max-width:${p.width}px`,"margin-inline:auto"),p.padSides){let T=p.padSides;$.push(`padding:${X(T.t)} ${X(T.r)} ${X(T.b)} ${X(T.l)}`)}else p.pad!==void 0&&$.push(`padding:${X(p.pad)}`);if(p.fontSize!==void 0&&$.push(`font-size:${p.fontSize}px`),p.fontWeight!==void 0&&$.push(`font-weight:${p.fontWeight}`),p.textColor&&$.push(`color:${p.textColor}`),p.bg&&$.push(`background:${p.bg}`),p.fontFamily&&$.push(`font-family:${p.fontFamily}`),p.borderSides){let T=p.borderSides;$.push(`border-width:${T.t??0}px ${T.r??0}px ${T.b??0}px ${T.l??0}px`),$.push(`border-style:${p.borderStyle??"solid"}`),$.push(`border-color:${p.borderColor??"currentColor"}`)}else p.borderWidth&&$.push(`border:${p.borderWidth}px solid ${p.borderColor??"currentColor"}`);if(p.radiusCorners){let T=p.radiusCorners;$.push(`border-radius:${T.tl??0}px ${T.tr??0}px ${T.br??0}px ${T.bl??0}px`)}else p.radius!==void 0&&$.push(`border-radius:${p.radius}px`);if(p.shadow){let T=p.shadow;$.push(`box-shadow:${T.x??0}px ${T.y??2}px ${T.blur??8}px ${T.spread??0}px ${T.color??"rgba(0,0,0,.16)"}`)}else p.shadowBlur&&$.push(`box-shadow:0 2px ${p.shadowBlur}px rgba(0,0,0,.16)`);if(p.lineHeight!==void 0&&$.push(`line-height:${p.lineHeight}`),p.letterSpacing!==void 0&&$.push(`letter-spacing:${p.letterSpacing}px`),p.textTransform&&$.push(`text-transform:${p.textTransform}`),p.opacity!==void 0&&$.push(`opacity:${p.opacity/100}`),p.z!==void 0&&$.push(`z-index:${p.z}`),p.marginSides){let T=p.marginSides;$.push(`margin:${X(T.t)} ${X(T.r)} ${X(T.b)} ${X(T.l)}`)}else p.margin!==void 0&&$.push(`margin-bottom:${X(p.margin)}`);return p.size?.w!==void 0&&$.push(`width:${p.size.w}px`,"margin-inline:auto"),p.size?.h!==void 0&&$.push(`height:${p.size.h}px`),p.pos&&$.push("position:relative",`left:${p.pos.x??0}px`,`top:${p.pos.y??0}px`),p.grid&&((p.grid.c!==void 0||p.grid.span!==void 0)&&$.push(`grid-column:${p.grid.c??"auto"} / span ${p.grid.span??12}`),(p.grid.r!==void 0||p.grid.rspan!==void 0)&&$.push(`grid-row:${p.grid.r??"auto"} / span ${p.grid.rspan??1}`)),$},at=(p,$)=>{let T=Pe(p);return T.length&&M?`@media (max-width:${$}px){#${M}{${T.join(";")}}}`:""};i.bp?.tablet&&Se.push(at(i.bp.tablet,768)),i.bp?.mobile&&Se.push(at(i.bp.mobile,390));let On=Se.length?`<style>${Se.join("")}</style>`:"";return`<!--nn-section:${i.kind}:${c}:id="${i.kind}-${l}"${k}${S}${R}${O}${D}${N}${A}${H}-->
${On}${P}${ve}
<!--/nn-section-->`}).filter(i=>i!==null).join(`
`)}var gi=e=>JSON.stringify(e).replace(/</g,"\\u003c");function bi(e){let t=e.seo,n=[];t?.index===!1&&n.push('<meta name="robots" content="noindex">'),t?.canonical&&n.push(`<link rel="canonical" href="${ne(t.canonical)}">`);let r=t?.social,o=r?.title??e.title,i=r?.description??e.description,s=r?.image,c=r?.url??t?.canonical;o&&n.push(`<meta property="og:title" content="${ne(o)}">`),n.push('<meta property="og:type" content="Website">'),c&&n.push(`<meta property="og:url" content="${ne(c)}">`),i&&n.push(`<meta property="og:description" content="${ne(i)}">`),s&&n.push(`<meta property="og:image" content="${ne(s)}">`),r?.siteName&&n.push(`<meta property="og:site_name" content="${ne(r.siteName)}">`);let l=r?.x;if(l){l.card&&n.push(`<meta name="x:card" content="${ne(l.card)}">`);let k=l.title??o,S=l.description??i,R=l.image??s;k&&n.push(`<meta name="x:title" content="${ne(k)}">`),S&&n.push(`<meta name="x:description" content="${ne(S)}">`),R&&n.push(`<meta name="x:image" content="${ne(R)}">`)}for(let k of t?.tags??[])n.push(k.type==="meta"?`<meta name="${ne(k.name)}" content="${ne(k.content)}">`:`<link rel="${ne(k.rel)}" href="${ne(k.href)}">`);for(let k of t?.jsonLd??[])n.push(`<script type="application/ld+json">${gi(k)}<\/script>`);return n.length?n.join(`
`)+`
`:""}function kn(e,t){let n=e.theme??"beauty",r=xn[n]??xn.beauty,o=h=>Object.entries(h).map(([z,f])=>`--${z}:${f}`).join(";"),i=e.palette?Object.entries(e.palette).filter(([h,z])=>h in r.light&&z!==r.light[h]).map(([h,z])=>`--${h}:${z}`):[],s=e.design,c=s?.swatches?.length?s.swatches.map(h=>`--sw-${et(h.name)}:${h.color}`).join(";"):"",l=Object.values(e.slots).flat(),k=l.some(h=>h.style?.fx?.click!==void 0),S=l.some(h=>h.style?.fx?.reveal!==void 0),R=k||S?"<script data-nn-fx>(function(){"+(S?'var els=[].slice.call(document.querySelectorAll("[data-nn-reveal]"));if(els.length&&("IntersectionObserver" in window)){els.forEach(function(el){el.classList.add("nn-rev-hidden");var type=el.getAttribute("data-nn-rev-type")||"in";var a=parseFloat(el.getAttribute("data-nn-rev-area-a")||"0")||0;var b=parseFloat(el.getAttribute("data-nn-rev-area-b")||"50");b=(b===b)?b:50;var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.remove("nn-rev-hidden")}else if(type==="out"){en.target.classList.add("nn-rev-hidden")}})},{rootMargin:"-"+(100-b)+"% 0px -"+a+"% 0px",threshold:0});io.observe(el)})}':"")+(k?'document.addEventListener("click",function(e){var root=e.target&&e.target.closest?e.target.closest("[data-nn-click]"):null;if(!root)return;var mode=root.getAttribute("data-nn-click");var sel=root.getAttribute("data-nn-click-target")||"";var target=sel?root.querySelector(sel):root;if(!target)return;if(mode==="toggle")target.classList.toggle("nn-fx-on");else if(mode==="start")target.classList.add("nn-fx-on");else if(mode==="reset")target.classList.remove("nn-fx-on")});':"")+"})();<\/script>":"",O=s?.textStyles?.length?"<style data-nn-ts>"+s.textStyles.map(h=>{let z=[];return h.fontFamily&&z.push(`font-family:${h.fontFamily}`),h.fontSize!==void 0&&z.push(`font-size:${h.fontSize}px`),h.fontWeight!==void 0&&z.push(`font-weight:${h.fontWeight}`),h.textColor&&z.push(`color:${h.textColor}`),h.lineHeight!==void 0&&z.push(`line-height:${h.lineHeight}`),z.length?`.nn-ts-${et(h.name)}{${z.join(";")}}`:""}).filter(Boolean).join("")+"</style>":"",D=Object.entries(ce).map(([h,z],f)=>`@media (max-width:${z}px){.nn-page{--nn-pad:${18-f*2}px}}`).join(`
`),N=wn[e.layout]??wn.single,A=h=>{let z=fi(e.slots[h],t,e.collections,h);return z?`<!--nn-slot:${h}-->
<${vn(h)} class="nn-slot" data-slot="${h}">
${z}
</${vn(h)}>
<!--/nn-slot:${h}-->`:""},H=h=>(e.slots[h]?.length??0)>0,g=A("header"),q=[];H("sidebar-left")&&q.push(A("sidebar-left")),q.push(A("main")),H("sidebar-right")&&q.push(A("sidebar-right"));let L=e.layout==="single"?q.join(`
`):`<div class="nn-shell">
${q.join(`
`)}
</div>`,G=A("footer");return`<!DOCTYPE html>
<html lang="en" data-theme-domain="${ne(n)}" data-layout="${e.layout}"${s&&(s.textStyles?.length||s.swatches?.length)?` data-design="${encodeURIComponent(JSON.stringify(s))}"`:""}${e.collections?.length?` data-collections="${encodeURIComponent(JSON.stringify(e.collections))}"`:""}${e.seo&&Object.keys(e.seo).length?` data-seo="${encodeURIComponent(JSON.stringify(e.seo))}"`:""}>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${ne(e.title)}</title>
${e.custom?.head?`<!--nn-head-->
${e.custom.head}
<!--/nn-head-->`:""}
${e.description?`<meta name="description" content="${ne(e.description)}">
`:""}${bi(e)}<meta name="theme-color" content="${r.light.paper}">
<style>
@layer nn-page {
  :root {
    color-scheme: light;
    ${o(r.light)}${i.length?";"+i.join(";"):""}${c?";"+c:""}
    --body: Georgia, "Iowan Old Style", serif;
    --display: Georgia, "Iowan Old Style", serif;
    --label: system-ui, "Segoe UI", sans-serif;
  }
  [data-theme="dark"] {
    color-scheme: dark;
    ${o(r.dark)}
  }
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme="light"]) { color-scheme: dark; ${o(r.dark)} }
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
  .nn-shell { display: grid; grid-template-columns: ${N}; gap: 28px; align-items: start; }
  .nn-slot { min-width: 0; position: relative; display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); } /* ISSUE-38: the containing block for the absolutized. B-2: the slot IS the 12-track canvas. */
  .nn-slot > * { grid-column: 1 / -1; min-width: 0; } /* B-2: a section spans all 12 tracks unless it carries a grid placement (an inline grid-column beats this rule) */
  @media (max-width: ${ce.sm}px) {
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
    @media (max-width: ${ce.xs}px) { section.hero { grid-template-columns: 1fr; } }
  }
  ${D}
}
</style>
</head>
<body>
<div class="nn-page">
${g}
${L}
${G}
</div>
${O}${R}${e.custom?.body?`
<!--nn-body-->
${e.custom.body}
<!--/nn-body-->`:""}
</body>
</html>
`}function Oe(e){switch(typeof e){case"string":case"number":case"boolean":return!0;case"object":break;default:return!1}if(e===null)return!0;if(Array.isArray(e))return e.every(Oe);let t=Object.getPrototypeOf(e);return t!==Object.prototype&&t!==null?!1:Object.values(e).every(Oe)}var ye=class extends Error{constructor(t){super(t),this.name="ParseError"}};function yi(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}function V(e,t){if(!yi(e))throw new ye(`${t}: expected an object, got ${We(e)}`);return e}function We(e){return e===null?"null":Array.isArray(e)?"an array":typeof e}function I(e,t,n={}){if(typeof e!="string")throw new ye(`${t}: expected a string, got ${We(e)}`);if(n.max!==void 0&&e.length>n.max)throw new ye(`${t}: longer than ${n.max} characters`);if(n.pattern!==void 0&&!n.pattern.test(e))throw new ye(`${t}: malformed`);return e}function $n(e,t){if(typeof e!="boolean")throw new ye(`${t}: expected a boolean, got ${We(e)}`);return e}function xe(e,t){if(!Array.isArray(e))throw new ye(`${t}: expected an array, got ${We(e)}`);return e}function tt(e,t,n={}){return I(e[t],t,n)}function nt(e,t,n={}){return e[t]===void 0?void 0:I(e[t],t,n)}var Sn=["single","with-left-sidebar","with-right-sidebar","both-sidebars"],Le=(e,t,n)=>{if(typeof e=="number"){if(!Number.isFinite(e)||e<0||e>n)throw new TypeError(`${t}: expected 0-${n}`);return e}let r=I(e,t,{max:24});if(!/^-?\d*\.?\d+(px|%|rem|em|vw|vh)$/.test(r))throw new TypeError(`${t}: expected a number or a CSS length (px/%/rem/em/vw/vh)`);return r},$e=(e,t,n,r=["t","r","b","l"])=>{let o=V(e,t),i={};for(let s of r)o[s]!==void 0&&(i[s]=Le(o[s],`${t}.${s}`,n));return i},xi=/^(#[0-9a-fA-F]{3,8}|var\(--[a-z0-9-]+\)|[a-z][a-z0-9 ,().%\/#-]*)$/i,rt=(e,t)=>{let n=I(e,t,{max:200});if(!xi.test(n))throw new TypeError(`${t}: expected a color, a var, or a gradient`);return n},re=(e,t,n)=>{let r=I(e,t,{max:12});if(!n.includes(r))throw new TypeError(`${t}: expected ${n.join("|")}`);return r},it=["linear","ease","ease-in","ease-out","ease-in-out"],Tn=["rise","fade","zoom","slide","spin","flip","expand","shrink"],wi=["expand","shrink","skew","rotate","move","twist","fade","appear","color"],vi=["rise","fade","zoom","slide"],ie=(e,t,n,r)=>{if(typeof e!="number"||!Number.isFinite(e)||e<n||e>r)throw new TypeError(`${t}: expected ${n}-${r}`);return e},ki=(e,t)=>{let n=I(e,t,{max:60});if(n!=="self"&&!/^\.[A-Za-z][A-Za-z0-9_-]*$/.test(n))throw new TypeError(`${t}: expected "self" or a single class selector (.name)`);return n},zn=(e,t,n)=>{let r=V(e,t),o={preset:re(r.preset,`${t}.preset`,wi)};return r.trigger!==void 0&&(o.trigger=re(r.trigger,`${t}.trigger`,n?["start","reset","toggle"]:["start","reset"])),r.target!==void 0&&(o.target=ki(r.target,`${t}.target`)),r.direction!==void 0&&(o.direction=ie(r.direction,`${t}.direction`,-360,360)),r.duration!==void 0&&(o.duration=ie(r.duration,`${t}.duration`,0,20)),r.delay!==void 0&&(o.delay=ie(r.delay,`${t}.delay`,0,20)),r.easing!==void 0&&(o.easing=re(r.easing,`${t}.easing`,it)),r.scale!==void 0&&(o.scale=ie(r.scale,`${t}.scale`,0,400)),r.angle!==void 0&&(o.angle=ie(r.angle,`${t}.angle`,-360,360)),r.distance!==void 0&&(o.distance=ie(r.distance,`${t}.distance`,0,2e3)),o},$i=(e,t)=>{if(typeof e=="string")return{preset:re(e,t,Tn)};let n=V(e,t),r={preset:re(n.preset,`${t}.preset`,Tn)};return n.direction!==void 0&&(r.direction=ie(n.direction,`${t}.direction`,-360,360)),n.duration!==void 0&&(r.duration=ie(n.duration,`${t}.duration`,0,20)),n.delay!==void 0&&(r.delay=ie(n.delay,`${t}.delay`,0,20)),n.easing!==void 0&&(r.easing=re(n.easing,`${t}.easing`,it)),r},Si=(e,t)=>{if(e===!0)return!0;let n=V(e,t),r={};if(n.type!==void 0&&(r.type=re(n.type,`${t}.type`,["in","out"])),n.preset!==void 0&&(r.preset=re(n.preset,`${t}.preset`,vi)),n.direction!==void 0&&(r.direction=ie(n.direction,`${t}.direction`,-360,360)),n.scale!==void 0&&(r.scale=ie(n.scale,`${t}.scale`,0,400)),n.distance!==void 0&&(r.distance=ie(n.distance,`${t}.distance`,0,2e3)),n.duration!==void 0&&(r.duration=ie(n.duration,`${t}.duration`,0,20)),n.delay!==void 0&&(r.delay=ie(n.delay,`${t}.delay`,0,20)),n.easing!==void 0&&(r.easing=re(n.easing,`${t}.easing`,it)),n.area!==void 0){let o=xe(n.area,`${t}.area`);if(o.length!==2)throw new TypeError(`${t}.area: expected [from, to]`);let i=ie(o[0],`${t}.area[0]`,0,100),s=ie(o[1],`${t}.area[1]`,0,100);if(i>s)throw new TypeError(`${t}.area: expected from \u2264 to`);r.area=[i,s]}return r},Cn=(e,t)=>{let n=V(e,t),r={},o=(i,s,c)=>{let l=n[i];if(l!==void 0){if(typeof l!="number"||!Number.isFinite(l)||l<s||l>c)throw new TypeError(`${t}.${i}: expected ${s}-${c}`);r[i]=l}};return o("x",-200,200),o("y",-200,200),o("blur",0,300),o("spread",-100,200),n.color!==void 0&&(r.color=rt(n.color,`${t}.color`)),r};function Ti(e){let t=V(e,"slots");for(let o of Object.keys(t))if(!He.some(i=>i===o))throw new TypeError(`slots.${o}: unknown slot id (expected one of ${He.join(" | ")})`);let n={};for(let o of He){let i=t[o];i!==void 0&&(n[o]=xe(i,`slots.${o}`).map((s,c)=>{let l=V(s,`slots.${o}[${c}]`),k=I(l.kind,`slots.${o}[${c}].kind`,{max:60}),S=l.variant===void 0?void 0:I(l.variant,`slots.${o}[${c}].variant`,{max:40}),R=V(l.props,`slots.${o}[${c}].props`),O={kind:k,props:R};S!==void 0&&(O.variant=S);let D=l.id===void 0?void 0:I(l.id,`slots.${o}[${c}].id`,{max:60});D!==void 0&&(O.id=D);let N=l.label===void 0?void 0:I(l.label,`slots.${o}[${c}].label`,{max:200});N!==void 0&&(O.label=N);let A=l.hidden;if(A!==void 0){if(A!==!0)throw new TypeError(`slots.${o}[${c}].hidden: expected true when present`);O.hidden=!0}let H=l.locked;if(H!==void 0){if(H!==!0)throw new TypeError(`slots.${o}[${c}].locked: expected true when present`);O.locked=!0}let g=l.size;if(g!==void 0){let f=V(g,`slots.${o}[${c}].size`),w={};for(let P of["w","h"]){let u=f[P];if(u!==void 0){if(typeof u!="number"||!Number.isFinite(u)||u<120||u>5e3)throw new TypeError(`slots.${o}[${c}].size.${P}: expected 120-5000`);w[P]=u}}Object.keys(w).length&&(O.size=w)}let q=l.pos;if(q!==void 0){let f=V(q,`slots.${o}[${c}].pos`),w=f.x,P=f.y,u=C=>typeof C=="number"&&Number.isFinite(C)&&Math.abs(C)<=4e3;if(!u(w)||!u(P))throw new TypeError(`slots.${o}[${c}].pos: expected x/y within \xB14000`);O.pos={x:w,y:P}}let L=l.grid;if(L!==void 0){let f=V(L,`slots.${o}[${c}].grid`),w={},P=(u,C,x,b)=>{if(u!==void 0){if(typeof u!="number"||!Number.isInteger(u)||u<C||u>x)throw new TypeError(`slots.${o}[${c}].grid.${b}: expected ${C}-${x}`);w[b]=u}};P(f.c,1,12,"c"),P(f.span,1,12,"span"),P(f.r,1,200,"r"),P(f.rspan,1,200,"rspan"),Object.keys(w).length&&(O.grid=w)}let G=l.style;if(G!==void 0){let f=V(G,`slots.${o}[${c}].style`),w={},P=["left","center","right"];if(f.align!==void 0){let b=I(f.align,`slots.${o}[${c}].style.align`,{max:6});if(!P.includes(b))throw new TypeError(`slots.${o}[${c}].style.align: expected left|center|right`);w.align=b}if(f.ts!==void 0&&(w.ts=I(f.ts,`slots.${o}[${c}].style.ts`,{max:60})),f.dock!==void 0){let b=I(f.dock,`slots.${o}[${c}].style.dock`,{max:6});if(!["left","center","right"].includes(b))throw new TypeError(`slots.${o}[${c}].style.dock: expected left|center|right`);w.dock=b}if(f.stretch!==void 0){if(f.stretch!==!0)throw new TypeError(`slots.${o}[${c}].style.stretch: expected true when present`);w.stretch=!0}if(f.absolutized!==void 0){if(f.absolutized!==!0)throw new TypeError(`slots.${o}[${c}].style.absolutized: expected true when present`);w.absolutized=!0}if(f.fx!==void 0){let b=`slots.${o}[${c}].style.fx`,j=V(f.fx,b),W={};j.entrance!==void 0&&(W.entrance=$i(j.entrance,`${b}.entrance`)),j.hover!==void 0&&(W.hover=zn(j.hover,`${b}.hover`,!1)),j.click!==void 0&&(W.click=zn(j.click,`${b}.click`,!0)),j.reveal!==void 0&&(W.reveal=Si(j.reveal,`${b}.reveal`)),Object.keys(W).length&&(w.fx=W)}if(f.padSides!==void 0){let b=$e(f.padSides,`slots.${o}[${c}].style.padSides`,400);Object.keys(b).length&&(w.padSides=b)}for(let[b,j]of[["width",2e3],["fontSize",200],["fontWeight",900]]){let W=f[b];if(W!==void 0){if(typeof W!="number"||!Number.isFinite(W)||W<=0||W>j)throw new TypeError(`slots.${o}[${c}].style.${b}: expected a sane positive number`);w[b]=W}}f.pad!==void 0&&(w.pad=Le(f.pad,`slots.${o}[${c}].style.pad`,400)),f.valign!==void 0&&(w.valign=re(f.valign,`slots.${o}[${c}].style.valign`,["top","center","bottom"]));for(let b of["textColor","bg","borderColor"]){let j=f[b];j!==void 0&&(w[b]=rt(j,`slots.${o}[${c}].style.${b}`))}let u=f.z;if(u!==void 0){if(typeof u!="number"||!Number.isInteger(u)||u<0||u>999)throw new TypeError(`slots.${o}[${c}].style.z: expected an integer 0-999`);w.z=u}if(f.margin!==void 0&&(w.margin=Le(f.margin,`slots.${o}[${c}].style.margin`,400)),f.marginSides!==void 0){let b=$e(f.marginSides,`slots.${o}[${c}].style.marginSides`,400);Object.keys(b).length&&(w.marginSides=b)}for(let[b,j]of[["borderWidth",40],["radius",200],["shadowBlur",100]]){let W=f[b];if(W!==void 0){if(typeof W!="number"||!Number.isFinite(W)||W<0||W>j)throw new TypeError(`slots.${o}[${c}].style.${b}: expected a sane number`);w[b]=W}}if(f.borderSides!==void 0){let b=$e(f.borderSides,`slots.${o}[${c}].style.borderSides`,40);Object.keys(b).length&&(w.borderSides=b)}if(f.borderStyle!==void 0&&(w.borderStyle=re(f.borderStyle,`slots.${o}[${c}].style.borderStyle`,["solid","dashed","dotted","none"])),f.radiusCorners!==void 0){let b=$e(f.radiusCorners,`slots.${o}[${c}].style.radiusCorners`,200,["tl","tr","br","bl"]);Object.keys(b).length&&(w.radiusCorners=b)}if(f.shadow!==void 0){let b=Cn(f.shadow,`slots.${o}[${c}].style.shadow`);Object.keys(b).length&&(w.shadow=b)}if(f.lineHeight!==void 0){let b=f.lineHeight;if(typeof b!="number"||!Number.isFinite(b)||b<=0||b>4)throw new TypeError(`slots.${o}[${c}].style.lineHeight: expected 0-4`);w.lineHeight=b}if(f.letterSpacing!==void 0){let b=f.letterSpacing;if(typeof b!="number"||!Number.isFinite(b)||b<-20||b>60)throw new TypeError(`slots.${o}[${c}].style.letterSpacing: expected -20 to 60`);w.letterSpacing=b}f.textTransform!==void 0&&(w.textTransform=re(f.textTransform,`slots.${o}[${c}].style.textTransform`,["none","uppercase","lowercase","capitalize"]));let C=f.opacity;if(C!==void 0){if(typeof C!="number"||!Number.isFinite(C)||C<0||C>100)throw new TypeError(`slots.${o}[${c}].style.opacity: expected 0-100`);w.opacity=C}let x=f.fontFamily;if(x!==void 0){let b=I(x,`slots.${o}[${c}].style.fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(b))throw new TypeError(`slots.${o}[${c}].style.fontFamily: expected a font family list`);w.fontFamily=b}Object.keys(w).length&&(O.style=w)}let h=l.bp;if(h!==void 0){let f=V(h,`slots.${o}[${c}].bp`),w={},P=(u,C)=>{let x={},b=["left","center","right"];if(u.hidden!==void 0){if(u.hidden!==!0)throw new TypeError(`${C}.hidden: expected true when present`);x.hidden=!0}if(u.order!==void 0){let y=u.order;if(typeof y!="number"||!Number.isInteger(y)||y<-100||y>100)throw new TypeError(`${C}.order: expected an integer -100 to 100`);x.order=y}if(u.align!==void 0){let y=I(u.align,`${C}.align`,{max:6});if(!b.includes(y))throw new TypeError(`${C}.align: expected left|center|right`);x.align=y}for(let[y,J]of[["width",2e3],["fontSize",200],["fontWeight",900]]){let M=u[y];if(M!==void 0){if(typeof M!="number"||!Number.isFinite(M)||M<=0||M>J)throw new TypeError(`${C}.${y}: expected a sane positive number`);x[y]=M}}if(u.pad!==void 0&&(x.pad=Le(u.pad,`${C}.pad`,400)),u.padSides!==void 0){let y=$e(u.padSides,`${C}.padSides`,400);Object.keys(y).length&&(x.padSides=y)}u.valign!==void 0&&(x.valign=re(u.valign,`${C}.valign`,["top","center","bottom"]));for(let y of["textColor","bg","borderColor"]){let J=u[y];J!==void 0&&(x[y]=rt(J,`${C}.${y}`))}let j=u.z;if(j!==void 0){if(typeof j!="number"||!Number.isInteger(j)||j<0||j>999)throw new TypeError(`${C}.z: expected an integer 0-999`);x.z=j}if(u.margin!==void 0&&(x.margin=Le(u.margin,`${C}.margin`,400)),u.marginSides!==void 0){let y=$e(u.marginSides,`${C}.marginSides`,400);Object.keys(y).length&&(x.marginSides=y)}for(let[y,J]of[["borderWidth",40],["radius",200],["shadowBlur",100]]){let M=u[y];if(M!==void 0){if(typeof M!="number"||!Number.isFinite(M)||M<0||M>J)throw new TypeError(`${C}.${y}: expected a sane number`);x[y]=M}}if(u.borderSides!==void 0){let y=$e(u.borderSides,`${C}.borderSides`,40);Object.keys(y).length&&(x.borderSides=y)}if(u.borderStyle!==void 0&&(x.borderStyle=re(u.borderStyle,`${C}.borderStyle`,["solid","dashed","dotted","none"])),u.radiusCorners!==void 0){let y=$e(u.radiusCorners,`${C}.radiusCorners`,200,["tl","tr","br","bl"]);Object.keys(y).length&&(x.radiusCorners=y)}if(u.shadow!==void 0){let y=Cn(u.shadow,`${C}.shadow`);Object.keys(y).length&&(x.shadow=y)}if(u.lineHeight!==void 0){let y=u.lineHeight;if(typeof y!="number"||!Number.isFinite(y)||y<=0||y>4)throw new TypeError(`${C}.lineHeight: expected 0-4`);x.lineHeight=y}if(u.letterSpacing!==void 0){let y=u.letterSpacing;if(typeof y!="number"||!Number.isFinite(y)||y<-20||y>60)throw new TypeError(`${C}.letterSpacing: expected -20 to 60`);x.letterSpacing=y}u.textTransform!==void 0&&(x.textTransform=re(u.textTransform,`${C}.textTransform`,["none","uppercase","lowercase","capitalize"]));let W=u.opacity;if(W!==void 0){if(typeof W!="number"||!Number.isFinite(W)||W<0||W>100)throw new TypeError(`${C}.opacity: expected 0-100`);x.opacity=W}let we=u.fontFamily;if(we!==void 0){let y=I(we,`${C}.fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(y))throw new TypeError(`${C}.fontFamily: expected a font family list`);x.fontFamily=y}return Object.keys(x).length?x:{}};for(let u of["tablet","mobile"]){let C=f[u];if(C===void 0)continue;let x=V(C,`slots.${o}[${c}].bp.${u}`),b=P(x,`slots.${o}[${c}].bp.${u}`),j=x.size;if(j!==void 0){let y=V(j,`slots.${o}[${c}].bp.${u}.size`),J={};for(let M of["w","h"]){let K=y[M];if(K!==void 0){if(typeof K!="number"||!Number.isFinite(K)||K<120||K>5e3)throw new TypeError(`slots.${o}[${c}].bp.${u}.size.${M}: expected 120-5000`);J[M]=K}}Object.keys(J).length&&(b.size=J)}let W=x.pos;if(W!==void 0){let y=V(W,`slots.${o}[${c}].bp.${u}.pos`),J=y.x,M=y.y,K=ve=>typeof ve=="number"&&Number.isFinite(ve)&&Math.abs(ve)<=4e3;if(!K(J)||!K(M))throw new TypeError(`slots.${o}[${c}].bp.${u}.pos: expected x/y within \xB14000`);b.pos={x:J,y:M}}let we=x.grid;if(we!==void 0){let y=V(we,`slots.${o}[${c}].bp.${u}.grid`),J={},M=(K,ve,Se,Pe)=>{if(K!==void 0){if(typeof K!="number"||!Number.isInteger(K)||K<ve||K>Se)throw new TypeError(`slots.${o}[${c}].bp.${u}.grid.${Pe}: expected ${ve}-${Se}`);J[Pe]=K}};M(y.c,1,12,"c"),M(y.span,1,12,"span"),M(y.r,1,200,"r"),M(y.rspan,1,200,"rspan"),Object.keys(J).length&&(b.grid=J)}Object.keys(b).length&&(w[u]=b)}Object.keys(w).length&&(O.bp=w)}let z=l.bind;if(z!==void 0){let f=V(z,`slots.${o}[${c}].bind`),w={};for(let[P,u]of Object.entries(f))w[I(P,`slots.${o}[${c}].bind key`,{max:60})]=I(u,`slots.${o}[${c}].bind.${P}`,{max:60});Object.keys(w).length&&(O.bind=w)}return O}))}let r=Object.values(n).flat().filter(o=>o!==void 0&&o.kind==="popup").length;if(r>1)throw new TypeError(`slots: a page carries at most one popup \u2014 found ${r}`);return n}var zi=/^(https?:\/\/[^\s"'<>]+|\/[^\s"'<>]*|[A-Za-z0-9._~\-/]+)$/,Ie=(e,t,n=2e3)=>{let r=I(e,t,{max:n});if(!zi.test(r))throw new TypeError(`${t}: expected an absolute URL or a site path`);return r},Ci=new Set(["description","robots","viewport","charset","theme-color"]),Ei=new Set(["canonical"]);function Ri(e){let t=V(e,"seo"),n={};if(t.canonical!==void 0&&(n.canonical=Ie(t.canonical,"seo.canonical")),t.index!==void 0&&(n.index=$n(t.index,"seo.index")),t.tags!==void 0){let r=xe(t.tags,"seo.tags");if(r.length>10)throw new TypeError(`seo.tags: at most 10 additional tags per page \u2014 got ${r.length}`);n.tags=r.map((o,i)=>{let s=V(o,`seo.tags[${i}]`),c=re(s.type,`seo.tags[${i}].type`,["meta","link"]);if(c==="meta"){let k=I(s.name,`seo.tags[${i}].name`,{max:80});if(!/^[A-Za-z][A-Za-z0-9:._-]*$/.test(k))throw new TypeError(`seo.tags[${i}].name: expected a meta name`);let S=k.toLowerCase();if(Ci.has(S)||S.startsWith("og:")||S.startsWith("x:")||S.startsWith("twitter:"))throw new TypeError(`seo.tags[${i}].name: "${k}" duplicates a tag Wix creates automatically`);return{type:c,name:k,content:I(s.content,`seo.tags[${i}].content`,{max:2e3})}}let l=I(s.rel,`seo.tags[${i}].rel`,{max:60});if(!/^[A-Za-z][A-Za-z0-9._-]*$/.test(l))throw new TypeError(`seo.tags[${i}].rel: expected a link rel`);if(Ei.has(l.toLowerCase()))throw new TypeError(`seo.tags[${i}].rel: "${l}" duplicates a tag Wix creates automatically`);return{type:c,rel:l,href:Ie(s.href,`seo.tags[${i}].href`)}})}if(t.jsonLd!==void 0){let r=xe(t.jsonLd,"seo.jsonLd");if(r.length>5)throw new TypeError(`seo.jsonLd: at most 5 markups per page \u2014 got ${r.length}`);n.jsonLd=r.map((o,i)=>{let s=V(o,`seo.jsonLd[${i}]`);if(!Oe(s))throw new TypeError(`seo.jsonLd[${i}]: expected plain JSON-LD`);if(JSON.stringify(s).length>2e4)throw new TypeError(`seo.jsonLd[${i}]: over 20 KB \u2014 split or trim the markup`);return s})}if(t.social!==void 0){let r=V(t.social,"seo.social"),o={};if(r.title!==void 0&&(o.title=I(r.title,"seo.social.title",{max:80})),r.description!==void 0&&(o.description=I(r.description,"seo.social.description",{max:300})),r.image!==void 0&&(o.image=Ie(r.image,"seo.social.image")),r.siteName!==void 0&&(o.siteName=I(r.siteName,"seo.social.siteName",{max:100})),r.url!==void 0&&(o.url=Ie(r.url,"seo.social.url")),r.x!==void 0){let i=V(r.x,"seo.social.x"),s={};i.card!==void 0&&(s.card=re(i.card,"seo.social.x.card",["large","small"])),i.title!==void 0&&(s.title=I(i.title,"seo.social.x.title",{max:80})),i.description!==void 0&&(s.description=I(i.description,"seo.social.x.description",{max:300})),i.image!==void 0&&(s.image=Ie(i.image,"seo.social.x.image")),Object.keys(s).length&&(o.x=s)}Object.keys(o).length&&(n.social=o)}return n}function En(e){try{let t=V(e,"page"),n=tt(t,"title",{max:200}),r=nt(t,"theme",{max:40});if(r!==void 0&&!Object.keys(ze).includes(r))throw new TypeError(`theme: "${r}" is not a known world`);let o=tt(t,"layout",{max:20}),i=Sn.find(A=>A===o);if(!i)throw new TypeError(`layout: "${o}" is not a known layout (expected one of ${Sn.join(" | ")})`);let s=nt(t,"description",{max:400}),c;if(t.palette!==void 0&&t.palette!==null){let A=V(t.palette,"palette");c={};for(let[H,g]of Object.entries(A)){if(typeof g!="string")throw new TypeError(`palette.${H}: expected a string, got ${typeof g}`);c[H]=g}}let l,k=t.collections;if(k!=null){let A=xe(k,"collections"),H=new Set,g=A.map((q,L)=>{let G=V(q,`collections[${L}]`),h=I(G.name,`collections[${L}].name`,{max:60}),z=h.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");if(!z)throw new TypeError(`collections[${L}].name: expected a name with letters or digits`);if(H.has(z))throw new TypeError(`collections[${L}].name: "${h}" collides with another collection`);H.add(z);let f=xe(G.fields??[],`collections[${L}].fields`).map((P,u)=>I(P,`collections[${L}].fields[${u}]`,{max:30}));if(f.length===0||f.length>12)throw new TypeError(`collections[${L}].fields: expected 1-12 fields`);let w=xe(G.records??[],`collections[${L}].records`).slice(0,200).map((P,u)=>{let C=V(P,`collections[${L}].records[${u}]`),x={};for(let b of f){let j=C[b];x[b]=j===void 0?"":I(j,`collections[${L}].records[${u}].${b}`,{max:2e3})}return x});return{name:h,fields:f,records:w}});g.length&&(l=g)}let S,R=t.custom;if(R!=null){let A=V(R,"custom"),H={};for(let g of["head","body"]){let q=A[g];if(q!==void 0){let L=I(q,`custom.${g}`,{max:65536});L.trim()&&(H[g]=L)}}Object.keys(H).length&&(S=H)}let O,D=t.design;if(D!=null){let A=V(D,"design"),H={},g=new Set,q=L=>L.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");if(A.textStyles!==void 0){let L=xe(A.textStyles,"design.textStyles");H.textStyles=L.map((G,h)=>{let z=V(G,`design.textStyles[${h}]`),f=I(z.name,`design.textStyles[${h}].name`,{max:60}),w=q(f);if(!w)throw new TypeError(`design.textStyles[${h}].name: expected a name with letters or digits`);if(g.has("ts:"+w))throw new TypeError(`design.textStyles[${h}].name: "${f}" collides with another token`);g.add("ts:"+w);let P={name:f};if(z.fontFamily!==void 0){let u=I(z.fontFamily,`design.textStyles[${h}].fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(u))throw new TypeError(`design.textStyles[${h}].fontFamily: expected a font family list`);P.fontFamily=u}for(let[u,C]of[["fontSize",200],["fontWeight",900]]){let x=z[u];if(x!==void 0){if(typeof x!="number"||!Number.isFinite(x)||x<=0||x>C)throw new TypeError(`design.textStyles[${h}].${u}: expected a sane positive number`);P[u]=x}}if(z.lineHeight!==void 0){let u=z.lineHeight;if(typeof u!="number"||!Number.isFinite(u)||u<.5||u>4)throw new TypeError(`design.textStyles[${h}].lineHeight: expected 0.5-4`);P.lineHeight=u}if(z.textColor!==void 0){let u=I(z.textColor,`design.textStyles[${h}].textColor`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$|^var\(--[a-z0-9-]+\)$/.test(u))throw new TypeError(`design.textStyles[${h}].textColor: expected a color, a role var, or a swatch var`);P.textColor=u}return P})}if(A.swatches!==void 0){let L=xe(A.swatches,"design.swatches");H.swatches=L.map((G,h)=>{let z=V(G,`design.swatches[${h}]`),f=I(z.name,`design.swatches[${h}].name`,{max:60}),w=q(f);if(!w)throw new TypeError(`design.swatches[${h}].name: expected a name with letters or digits`);if(g.has("sw:"+w))throw new TypeError(`design.swatches[${h}].name: "${f}" collides with another token`);g.add("sw:"+w);let P=I(z.color,`design.swatches[${h}].color`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$/.test(P))throw new TypeError(`design.swatches[${h}].color: expected a literal color`);return{name:f,color:P}})}Object.keys(H).length&&(O=H)}let N;return t.seo!==void 0&&t.seo!==null&&(N=Ri(t.seo)),{title:n,theme:r,layout:i,slots:Ti(t.slots),...s!==void 0?{description:s}:{},...N!==void 0?{seo:N}:{},...c!==void 0?{palette:c}:{},...O!==void 0?{design:O}:{},...S!==void 0?{custom:S}:{},...l!==void 0?{collections:l}:{}}}catch(t){throw t instanceof ye?new TypeError(t.message):t}}var fe=(e,t)=>({law:e,message:t});function Ai(e){let t=[],n=e.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1]??"";if(!n)return t;let r=n.match(/<header[\s>]/i);if(!r)return t;let o=n.slice(0,r.index??0);o=o.replace(/<style[^>]*>[\s\S]*?<\/style>/gi,"").replace(/<!--[\s\S]*?-->/g,""),o=o.replace(/<a class="skip-link"[\s\S]*?<\/a>/i,"");let i=o.replace(/<[^>]+>/g,"").trim();i.length>0&&t.push(fe("header",`visible content precedes the header in the body: ${i.slice(0,60)}`));let s=n.slice(r.index??0).match(/<header[^>]*>/i)?.[0]??"";return/\sstyle="[^"]*(max-)?width\s*:/i.test(s)&&t.push(fe("header","the header carries an inline width constraint \u2014 its width is grammar, not style")),t}function Oi(e){let t=[],n=e.replace(/<script[\s\S]*?<\/script>/gi,"");return/<h1[\s>]/i.test(n)||t.push(fe("document-king","no h1 in the static markup \u2014 the name of the page is injected by script")),/<a\s[^>]*href="#[^"]+"/i.test(n)||t.push(fe("document-king","no in-page link in the static markup \u2014 navigation depends on script")),(n.match(/<p[\s>]/gi)??[]).length===0&&t.push(fe("document-king","no prose in the static markup \u2014 the meaning is borrowed from script")),t}function Ii(e){let t=(e.match(/<h1[\s>]/gi)??[]).length;return t===1?[]:[fe("single-h1",`a page announces itself once; found ${t}`)]}function Li(e,t){let n=[],o=(t??[...e.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(s=>s[1]??"").join(`
`)).replace(/@layer\s+[a-z0-9-]+\s*\{/gi,""),i=[...e.matchAll(/data-component="([a-z0-9-]+)"/gi)].map(s=>s[1]??"");for(let s of new Set(i)){let c=new RegExp(`<[^>]*data-component="${s}"[^>]*>`,"i"),l=e.match(c)?.[0]??"",k=l.match(/\bid="([^"]+)"/i)?.[1]??"",S=(l.match(/\bclass="([^"]+)"/i)?.[1]??"").split(/\s+/).filter(Boolean);if(!/container-type\s*:\s*inline-size/.test(o)){n.push(fe("container",`component "${s}" has no container-type: inline-size anywhere in the stylesheet`));continue}[...o.matchAll(/([^{}]+)\{[^}]*container-type[^}]*\}/g)].some(D=>{let N=D[1]??"";return N.includes(`data-component="${s}"`)||k&&N.includes(`#${k}`)||S.some(A=>N.includes(`.${A}`))})||n.push(fe("container",`component "${s}" is not covered by a container-type rule`))}return n}var Pi=["https://wa.me/","https://www.instagram.com/","https://instagram.com/"];function Ni(e){let t=[];for(let n of e.matchAll(/\b(?:src|href)="(https?:\/\/[^"]+)"/gi)){let r=n[1]??"",o=Math.max(e.lastIndexOf("<a ",n.index??0),e.lastIndexOf("<a	",n.index??0)),i=e.indexOf(">",n.index??0);o!==-1&&i!==-1&&e.slice(o,i).startsWith("<a ")||Pi.some(c=>r.startsWith(c))||t.push(fe("offline",`external subresource: ${r.slice(0,80)}`))}return t}function Di(e,t,n){try{let r=t(e);return n(e,r)===e?[]:[fe("byte","apply(extract(html)) drifted from html \u2014 the incision is not surgical")]}catch(r){return[fe("byte",`the round trip threw: ${String(r).slice(0,90)}`)]}}var ot={header:{statute:{id:"header",name:"The Header Stands Full Width",statement:"The header, if present, stands at the top of the body and takes the full width of the screen; its height is free, its width is grammar.",severity:"reject"},validate:e=>Ai(e),checks:2},"document-king":{statute:{id:"document-king",name:"The Document Stays King",statement:"No script is ever required for a page to render its meaning; the static markup carries the name, the voice, the way in.",severity:"reject"},validate:e=>Oi(e),checks:3},byte:{statute:{id:"byte",name:"The Byte Law",statement:"An edit that changes nothing writes nothing, and every edit proves its own incision: apply(extract(html)) is html, byte for byte.",severity:"reject"},validate:(e,t)=>Di(e,t.byte.extract,t.byte.apply),checks:1,when:e=>!!e.byte},"single-h1":{statute:{id:"single-h1",name:"One Announcement",statement:"A page announces itself exactly once \u2014 one h1, no more, no fewer.",severity:"reject"},validate:e=>Ii(e),checks:1},container:{statute:{id:"container",name:"Every Component Is a Container",statement:"Every declared component declares container-type: inline-size \u2014 the pot before the weather.",severity:"reject"},validate:(e,t)=>Li(e,t.css),checks:1},offline:{statute:{id:"offline",name:"The Offline Law",statement:"No external subresources; a page's meaning survives an airplane. WhatsApp and Instagram profile links are channels, not subresources.",severity:"reject"},validate:e=>Ni(e),checks:2},"laws-over-taste":{statute:{id:"laws-over-taste",name:"Laws Override Taste",statement:"The laws reject; taste merely colors. Everything not forbidden is allowed, and the forbidden is small, argued, and tested.",severity:"reject"},validate:()=>[],checks:0}},ji=Object.values(ot).map(e=>e.statute),gs=Object.values(ot).map(e=>({id:e.statute.id,name:e.statute.name,statement:e.statute.statement}));function Rn(e,t={}){let n=[],r=0;for(let o of ji){let i=ot[o.id];i.when&&!i.when(t)||(r+=i.checks,n.push(...i.validate(e,t)))}return{ok:n.length===0,violations:n,checks:r}}function An(e){let t;try{t=En(e)}catch(o){if(o instanceof TypeError)return{ok:!1,error:o.message};throw o}let n=kn(t,yn),r=Rn(n);return{ok:r.ok,html:n,violations:r.violations,checks:r.checks}}var Is=Object.fromEntries(Object.entries(ze).map(([e,t])=>[e,t.label]));window.StudioEngine={composeHandler:An};})();
