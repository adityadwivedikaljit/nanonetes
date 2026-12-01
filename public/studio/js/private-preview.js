/* Trusted parent only. Parse with inert parse5 (never DOMParser/innerHTML), fetch
 * private bytes as this origin, return a disposable srcdoc. No storage, global
 * byte cache, bearer URLs, blob URLs, or frame -> parent resource proxy. */
(() => {
  'use strict';
  const MiB = 1024 * 1024, origin = location.origin, canonRoot = '/studio/canon-data/assets/';
  const catalogue = /^\/studio\/canon-data\/assets\/([0-9a-f]{64})\.(png|jpe?g|gif|avif|webp|svg|ico|woff2?|ttf|otf|mp4|webm)$/;
  const mime = Object.freeze({png:'image/png', jpg:'image/jpeg', jpeg:'image/jpeg', gif:'image/gif', avif:'image/avif', webp:'image/webp', svg:'image/svg+xml', ico:'image/x-icon', woff2:'font/woff2', woff:'font/woff', ttf:'font/ttf', otf:'font/otf', mp4:'video/mp4', webm:'video/webm', mp3:'audio/mpeg', wav:'audio/wav', vtt:'text/vtt', css:'text/css', js:'text/javascript', mjs:'text/javascript'});
  const policy = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; media-src data:; font-src data:; frame-src about:; connect-src 'none'; object-src 'none'; worker-src 'none'; form-action 'none'; base-uri 'none'; manifest-src 'none'; webrtc 'block'";
  const validPath = p => typeof p === 'string' && p.length <= 500 && !/[\\:%?#\u0000-\u001f\u007f]/.test(p) && p.split('/').every(s => s && s[0] !== '.' && s === s.trim());
  const encodePath = p => p.split('/').map(encodeURIComponent).join('/');
  const extOf = p => /\.([a-z\d]+)$/i.exec(p)?.[1].toLowerCase() || '';
  const json = v => JSON.stringify(v).replaceAll('<','\\u003c');
  class PreviewAuthError extends Error { get auth() { return true; } }

  // Only runs in the opaque frame. Never sends requests or asks the parent to
  // fetch a URL. Surface runtime-only blocked resources as well as static notes.
  function offline() {
    let warned = false;
    function notice(text) {
      if (!document.body) { addEventListener('DOMContentLoaded', () => notice(text), {once:true}); return; }
      let out = document.querySelector('output[data-private-preview-notice]');
      if (!out) { out = document.createElement('output'); out.dataset.privatePreviewNotice=''; out.setAttribute('role','status'); out.style.cssText='position:fixed;z-index:2147483647;inset:auto 8px 8px auto;max-width:90%;background:#191919;color:white;padding:6px;font:13px system-ui'; document.body.append(out); }
      out.textContent = text;
    }
    addEventListener('securitypolicyviolation', e => { if (!warned && e.blockedURI !== 'inline') { warned=true; notice('A resource was blocked in this offline preview.'); } });
    addEventListener('submit', e => { e.preventDefault(); e.stopImmediatePropagation(); notice('Forms stay offline in this preview.'); }, true);
    for (const type of ['click','auxclick']) addEventListener(type,e=>{
      const link=e.composedPath().find(n=>n instanceof Element && n.matches('a[href],area[href]'));
      if (link && !link.getAttribute('href').startsWith('#')) e.preventDefault();
    },true);
  }
  const prefix = `<!doctype html><meta http-equiv="Content-Security-Policy" content="${policy}"><meta name="referrer" content="no-referrer"><script>(${offline})();<\/script>`;

  // Keep substitutions sequential: no Promise.all over a document or a release.
  async function replace(text, pattern, fn) {
    const parts=[]; let end=0;
    for (const m of text.matchAll(pattern)) { parts.push(text.slice(end,m.index),await fn(m)); end=m.index+m[0].length; }
    return end ? parts.join('') + text.slice(end) : text;
  }
  function base64(bytes) {
    if (typeof bytes.toBase64 === 'function') return bytes.toBase64();
    const parts=[]; for(let i=0;i<bytes.length;i+=24576) parts.push(btoa(String.fromCharCode(...bytes.subarray(i,i+24576))));
    return parts.join('');
  }

  async function prepare(source, {project, path, styles=new Map(), signal, thumbnail=false} = {}) {
    const C=window.ClientSource;
    if (!C || typeof source !== 'string' || source.length > 40*MiB) throw Error('Private preview source is unavailable or too large.');
    const previewPrefix=document.querySelector('meta[name="studio-scope"][content="member"]')?'/member/preview/':'/client-sites/';
    const root = project ? previewPrefix+project.id+'/' : null;
    if (project && (!/^[a-z0-9][a-z0-9_-]{0,79}$/.test(project.id) || !validPath(path) || !project.pages?.some(p=>p.path===path))) throw Error('This page is not in the private project.');
    const pageURL = root ? origin+root+encodePath(path) : origin+canonRoot;
    const paths = new Map();
    for (const p of project?.assetPaths || []) if (validPath(p)) paths.set(p,null);
    for (const a of project?.assets || []) if (validPath(a?.path)) paths.set(a.path,a);
    const cache = new Map(), notes=new Set();
    // The current release's largest reel is 19 MiB; its largest whole site is
    // 36 MiB. Only referenced files count. Six shelf tiles get smaller budgets.
    const totalLimit=thumbnail?12*MiB:64*MiB, outputLimit=thumbnail?28*MiB:144*MiB;
    let consumed=0, expanded=0, references=0, nodes=0;
    const check=()=>signal?.throwIfAborted();
    const warn=s=>{ if(notes.size<24) notes.add(s); else notes.add('Other preview resources were also omitted.'); };
    function account(size) { expanded+=size; if(expanded>outputLimit) throw Error('Expanded preview exceeds its memory budget.'); }
    function ref(raw,base) {
      const v=raw.trim();
      if(!v || v.startsWith('//') || /[\\\u0000-\u001f\u007f]/.test(v) || /%(?:2f|5c|25|00)/i.test(v.split(/[?#]/)[0])) return null;
      let url; try {
        const scoped=root && v[0]==='/' && !v.startsWith(previewPrefix) && !v.startsWith('/studio/') ? root+v.slice(1) : v;
        url=new URL(scoped,base);
      } catch { return null; }
      if(url.origin!==origin || url.username || url.password || !['https:','http:'].includes(url.protocol)) return null;
      const cat=catalogue.exec(url.pathname); let file='',meta=null,hash;
      if(cat) { if(url.search) return null; file=cat[1]+'.'+cat[2]; hash=cat[1]; }
      else {
        if(!root || !url.pathname.startsWith(root)) return null;
        try { file=decodeURIComponent(url.pathname.slice(root.length)); } catch { return null; }
        if(!validPath(file) || !paths.has(file)) return null;
        meta=paths.get(file); hash=meta?.sha256;
      }
      // Never forward an authored query (including credentials) or fragment to HTTP.
      return {file,meta,hash,ext:extOf(file),href:origin+(cat?url.pathname:root+encodePath(file)),fragment:/^#[\w.:-]{1,160}$/.test(url.hash)?url.hash:''};
    }
    function label(raw) {
      if (/^(?:[a-z][\w+.-]*:|\/\/)/i.test(raw) && !raw.startsWith(origin+'/')) return 'external or unsupported URL';
      return raw.split(/[?#]/)[0].replace(/[\u0000-\u001f\u007f]/g,'').slice(0,110) || 'empty URL';
    }
    async function load(r) {
      check();
      if(cache.has(r.href)) { const hit=cache.get(r.href); if(hit instanceof Error) throw hit; return hit; }
      if(cache.size>=192) throw Error('file-count limit');
      const text=['css','js','mjs'].includes(r.ext), immutable=r.ext!=='css';
      const limit=Math.min(text?2*MiB:24*MiB,totalLimit-consumed);
      const run=async()=>{
        if(limit<=0 || (immutable && r.meta?.bytes>limit)) throw Error('byte limit');
        const time=AbortSignal.timeout(30000), reqSignal=signal?AbortSignal.any([time,signal]):time;
        const res=await fetch(r.href,{method:'GET',mode:'same-origin',credentials:'same-origin',redirect:'error',referrerPolicy:'no-referrer',cache:'no-store',signal:reqSignal});
        const reader=res.body?.getReader();
        try {
          if([401,403].includes(res.status)) throw new PreviewAuthError('Administrator access is no longer available. Sign in again to preview.');
          if(!res.ok || !reader || res.redirected) throw Error('HTTP '+res.status);
          const type=(res.headers.get('content-type')||'').split(';')[0].toLowerCase().trim();
          if(type !== mime[r.ext] && !(r.ext==='ico' && type==='image/vnd.microsoft.icon') && !(type==='application/javascript' && ['js','mjs'].includes(r.ext))) throw Error('unexpected file type');
          if(Number(res.headers.get('content-length'))>limit) throw Error('byte limit');
          const chunks=[];let len=0;
          for(;;){const {value,done}=await reader.read();if(done)break; consumed+=value.byteLength;len+=value.byteLength;if(len>limit)throw Error('byte limit');chunks.push(value);}
          if(immutable && r.meta?.bytes!=null && len!==r.meta.bytes) throw Error('size mismatch');
          const bytes=new Uint8Array(len);let i=0;for(const c of chunks){bytes.set(c,i);i+=c.length;}
          if(immutable && r.hash){const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));if([...digest].map(x=>x.toString(16).padStart(2,'0')).join('')!==r.hash)throw Error('integrity mismatch');}
          check(); return text?new TextDecoder('utf-8',{fatal:true}).decode(bytes):'data:'+mime[r.ext]+';base64,'+base64(bytes);
        } finally { if(reader){await reader.cancel().catch(()=>{});reader.releaseLock();} }
      };
      try { const value=await run(); cache.set(r.href,value);return value; }
      catch(e){check();cache.set(r.href,e);throw e;}
    }
    async function get(raw,base,kind) {
      check(); if(++references>4096)throw Error('Private preview has too many resource references.');
      const r=ref(raw,base);
      if(!r || !Object.hasOwn(mime,r.ext) || (kind==='css' ? r.ext!=='css' : kind==='js' ? !['js','mjs'].includes(r.ext) : ['css','js','mjs'].includes(r.ext))) {warn(`Blocked ${kind}: ${label(raw)}.`);return null;}
      try {
        const value=kind==='css' && styles.has(r.href) ? styles.get(r.href) : await load(r);
        if(typeof value!=='string' || (kind==='css' && value.length>2*MiB)) throw Error('invalid stylesheet');
        account(value.length);return {r,value};
      }catch(e){check();if(e.auth || expanded>outputLimit)throw e;warn(`Unavailable ${kind}: ${r.file.slice(0,110)} (${e.message}).`);return null;}
    }
    async function passive(raw,base) {
      const url=raw.trim(); if(url.startsWith('#'))return url;
      if(/^data:(?:image\/|video\/|audio\/|font\/|text\/vtt(?:;|,)|application\/(?:x-)?font)/i.test(url))return url;
      if(url==='data:,'){warn('An asset was not included in the source package.');return url;}
      const data=await get(url,base,'media');return data?data.value+data.r.fragment:'data:,';
    }
    async function srcset(s,base) {
      const list=[];let i=0;
      while(i<s.length){while(i<s.length && /[\s,]/.test(s[i]))i++;if(i===s.length)break;
        const start=i,data=s.slice(i,i+5).toLowerCase()==='data:';
        while(i<s.length && !/\s/.test(s[i]) && (data || s[i]!==','))i++;
        let url=s.slice(start,i),desc='';if(data && url.endsWith(',')){url=url.slice(0,-1);}else{const j=i;while(i<s.length && s[i]!==',')i++;desc=s.slice(j,i).trim();if(i<s.length)i++;}
        if(desc && !/^(?:\d+w|(?:\d+(?:\.\d+)?|\.\d+)x)$/.test(desc)){warn('Invalid responsive image candidate omitted.');continue;}
        list.push(await passive(url,base)+(desc?' '+desc:''));
      } return list.join(', ');
    }
    async function css(text,base,chain=[]) {
      const tokens=/\/\*[\s\S]*?\*\/|@import\s+(?:url\(\s*)?(?:"([^"\n]+)"|'([^'\n]+)'|([^\s'"();]+))\s*\)?\s*([^;{}]*);|\burl\(\s*(?:"((?:\\.|[^"\\])*)"|'((?:\\.|[^'\\])*)'|([^\s'"()]+))\s*\)|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/gi;
      return replace(text,tokens,async m=>{
        const imported=m[1]??m[2]??m[3], url=m[5]??m[6]??m[7];
        if(imported!=null){const r=ref(imported,base);if(!r || chain.includes(r.href) || chain.length>=5){warn('Blocked stylesheet import: '+label(imported)+'.');return '';}
          const got=await get(imported,base,'css');if(!got)return '';
          let q=m[4].trim();const layer=/^layer(?:\(([\w.-]+)\))?(?:\s+|$)/i.exec(q);if(layer)q=q.slice(layer[0].length);
          if(/^supports\(/i.test(q)){warn('Conditional stylesheet import not supported in preview.');return '';}
          let content=await css(got.value,r.href,[...chain,r.href]);if(q)content='@media '+q+'{'+content+'}';return layer?'@layer '+(layer[1]||'')+'{'+content+'}':content;
        }
        if(url!=null){if(url.startsWith('#'))return m[0];return 'url('+JSON.stringify(await passive(url,base))+')';}
        return m[0];
      });
    }
    async function js(text,base) {
      // Only replace complete, unescaped passive filename literals, never evaluate
      // JS, interpolate templates, rewrite code expressions, or resolve imports.
      return replace(text,/\/\*[\s\S]*?\*\/|\/\/[^\n\r]*|`(?:\\.|[^`\\])*`|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'/g,async ([token])=>{
        if(!['"',"'",'`'].includes(token[0]))return token;
        const v=token.slice(1,-1);if(v.length>1800 || !/^[^<>$"'`\\\r\n]+\.(?:png|jpe?g|svg|webp|gif|avif|ico|woff2?|[ot]tf|mp4|webm|mp3|wav)(?:[?#][\w.%-]+)?$/i.test(v))return token;
        return token[0]+(await passive(v,base)).replaceAll("'",'%27')+token[0];
      });
    }
    async function canonScript(script,base,depth) {
      // canonDocument serializes source as JSON inside its bootstrap, NOT as live
      // HTML attributes. Decode exactly that data island; do not evaluate the boot.
      const m=/\bvar data=(\{[^\r\n]*\});\s*var style=document\.createElement\('style'\);/.exec(script);
      if(!m)return js(script,base);
      let d;try{d=JSON.parse(m[1]);}catch{throw Error('Invalid component preview payload.');}
      if(!d || !['html','css','js'].every(k=>typeof d[k]==='string'))throw Error('Invalid component preview payload.');
      d.html=await documentHTML(d.html,base,depth+1,true);d.css=await css(d.css,base);d.js=await js(d.js,base);
      if(d.tokens && typeof d.tokens==='object') for(const k of Object.keys(d.tokens)) if(typeof d.tokens[k]==='string')d.tokens[k]=await css(d.tokens[k],base);
      const at=m.index+'var data='.length;
      return script.slice(0,at)+json(d)+script.slice(at+m[1].length);
    }
    async function documentHTML(html,base,depth,fragment=false) {
      check(); if(depth>5 || html.length>5*MiB)throw Error('Nested preview is too large or too deep.');
      const p=C.page(html), patches=[];
      const baseTag=p.all.find(n=>n.tagName==='base' && C.value(n,'href'));
      if(root && baseTag){try{const raw=C.value(baseTag,'href');const b=new URL(raw.startsWith('/')&&!raw.startsWith('//')&&!raw.startsWith(previewPrefix) ? root+raw.slice(1):raw,base);if(b.origin===origin && !b.username && !b.password && b.pathname.startsWith(root))base=b.href;}catch{/* ignored: no external bases */}}
      async function visit(n){
        check();if(++nodes>48000)throw Error('Preview contains too many elements.');
        const tag=n.tagName?.toLowerCase(), loc=C.loc(n), attr=k=>C.value(n,k), patch=(k,v)=>patches.push(C.attrPatch(html,n,k,v)), whole=v=>patches.push(C.range(n,v));
        if(tag && loc?.startTag){
          if(tag==='base' || (tag==='meta' && attr('http-equiv')!=null) || ['object','embed','frame','frameset','portal','fencedframe'].includes(tag)){
            if(!['base','meta'].includes(tag))warn('Embedded content was removed from the private preview.');whole('');return;
          }
          if(tag==='link'){
            const rel=(attr('rel')||'').toLowerCase().split(/\s+/),raw=attr('href');
            if(raw && rel.includes('stylesheet')){const got=await get(raw,base,'css');let value='';if(got)value=await css(got.value,got.r.href,[got.r.href]);whole(`<style${attr('media')?' media="'+C.attr(attr('media'))+'"':''}${attr('id')?' id="'+C.attr(attr('id'))+'"':''}>${value.replace(/<\/style/gi,'<\\/style')}<\/style>`);}
            else whole('');return;
          }
          if(tag==='script'){
            const type=(attr('type')||'').trim().toLowerCase(), raw=attr('src');
            if(type==='speculationrules' || type==='importmap'){warn('Network-dependent script configuration was omitted.');whole('');return;}
            if(raw!=null){const got=await get(raw,base,'js');if(!got){whole('');return;}
              const code=await js(got.value,base);
              if(type && !['text/javascript','application/javascript','module'].includes(type)){warn('Unsupported external script type was omitted.');whole('');return;}
              if(type==='module' && /\b(?:from\s*['"]|import\s*[('\"])/.test(code))warn('Module dependencies stay offline in this preview.');
              if(type!=='module' && (attr('defer')!=null || attr('async')!=null)){
                // Inline classic scripts ignore defer. Run after parsing, in original
                // registration order and in the script's own sandbox global scope.
                whole(`<script>(()=>{const slot=document.currentScript;const run=()=>{const s=document.createElement('script');s.textContent=${json(code)};slot.replaceWith(s)};if(document.readyState==='loading')document.addEventListener('readystatechange',run,{once:true});else run()})();<\/script>`);
              }else{patch('src',null);const start=loc.startTag.endOffset,end=loc.endTag?.startOffset??loc.endOffset;patches.push([start,end,code.replace(/<\/script/gi,'<\\/script')]);}
              return;
            }
            if(type && !['text/javascript','application/javascript','module'].includes(type))return;
            if(loc.endTag){const start=loc.startTag.endOffset,end=loc.endTag.startOffset;const s=html.slice(start,end),next=await canonScript(s,base,depth);if(next!==s)patches.push([start,end,next.replace(/<\/script/gi,'<\\/script')]);}return;
          }
          if(tag==='style' && loc.endTag){const start=loc.startTag.endOffset,end=loc.endTag.startOffset;const s=html.slice(start,end),next=await css(s,base);if(next!==s)patches.push([start,end,next.replace(/<\/style/gi,'<\\/style')]);return;}
          if(tag==='iframe'){
            if(attr('srcdoc')==null){warn('Embedded frame omitted: '+label(attr('src')||'empty URL')+'.');whole('<p role="note">Embedded content is unavailable in this offline preview.</p>');return;}
            patch('srcdoc',await documentHTML(attr('srcdoc'),base,depth+1));patch('sandbox','allow-scripts');if(attr('src')!=null)patch('src',null);return;
          }
          for(const a of n.attrs){const k=a.prefix?a.prefix+':'+a.name:a.name, v=a.value;
            if(k==='style' || /url\(/i.test(v) && ['fill','stroke','filter','mask','clip-path'].includes(k)){const updated=await css(v,base);if(updated!==v)patch(k,updated);}
            else if(['srcset','data-srcset','imagesrcset'].includes(k))patch(k,await srcset(v,base));
            else if(['src','poster','background','data-src','data-image','data-background','data-avatar','data-poster'].includes(k) || (['href','xlink:href'].includes(k) && ['image','feimage','use'].includes(tag)))patch(k,await passive(v,base));
            else if(['ping','action','formaction','attributionsrc','srcdoc','data-nn-settings'].includes(k))patch(k,null);
            else if(['href','xlink:href'].includes(k) && /^\s*(?:javascript|data|blob):/i.test(v))patch(k,'#');
          }
        }
        for(const c of n.content?.childNodes || n.childNodes || []) if(c.tagName)await visit(c);
      }
      await visit(p.doc);
      const result=C.edits(html,patches);
      if(result.length>outputLimit)throw Error('Expanded preview exceeds its memory budget.');
      return fragment?result:prefix+result;
    }
    try {const html=await documentHTML(source,pageURL,0);check();return {html,warnings:[...notes]};}
    finally {cache.clear();}
  }
  window.PrivatePreview=Object.freeze({prepare});
})();
