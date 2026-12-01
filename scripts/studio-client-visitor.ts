// A response-only adapter for the local visitor view. The source editor reads the
// unmodified HTML through its separate API; preview controls never enter that file.
const localOnly = (root: string) =>
  `<script data-studio-local-visitor>(function(){
  for(const k of ['localStorage','sessionStorage']){
    try{if(window[k])continue}catch{}
    const m=new Map();Object.defineProperty(window,k,{configurable:true,value:{get length(){return m.size},key:i=>[...m.keys()][i]??null,getItem:k=>m.get(String(k))??null,setItem:(k,v)=>m.set(String(k),String(v)),removeItem:k=>m.delete(String(k)),clear:()=>m.clear()}});
  }
  function notice(e){e.preventDefault();e.stopImmediatePropagation();let out=document.querySelector('output[data-studio-notice]');if(!out){out=document.createElement('output');out.setAttribute('data-studio-notice','');out.setAttribute('role','status');out.style.cssText='position:fixed;inset:auto 1rem 1rem;z-index:2147483647;background:#161616;color:#fff;padding:.65rem 1rem;font:14px system-ui';document.body.append(out)}out.textContent='External actions are disabled in this local preview.'}
  addEventListener('submit',notice,true);
  for(const type of ['click','auxclick'])addEventListener(type,e=>{const link=e.composedPath().find(x=>x instanceof Element&&x.matches('a[href],area[href]'));if(!link)return;const dest=new URL(link.getAttribute('href'),document.baseURI);if(dest.origin!==location.origin||!dest.pathname.startsWith(${
    JSON.stringify(root)
  }))notice(e);},true);
})();</script>`;

function scoped(url: string, root: string) {
  return url.startsWith("/") && !url.startsWith("//") && !url.startsWith(root) &&
      !url.startsWith("/studio/canon-data/assets/")
    ? root + url.slice(1)
    : url;
}
export function visitorCSS(css: string, root: string) {
  return css.replace(
    /(url\(\s*|@import\s+)(["']?)(\/(?!\/)[^\s()'";]+)\2/gi,
    (_m, open, quote, path) => open + quote + scoped(path, root) + quote,
  );
}
export function visitorHTML(html: string, root: string) {
  const doc = html.replace(
    /<!--[\s\S]*?-->|<script\b(?:[^>"']|"[^"]*"|'[^']*')*>[\s\S]*?<\/script\s*>|<style\b[^>]*>[\s\S]*?<\/style\s*>|<[a-zA-Z][\w:-]*\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi,
    (tag) => {
      if (tag.startsWith("<!--")) return tag;
      if (/^<meta\b/i.test(tag) && /http-equiv\s*=\s*["']?refresh\b/i.test(tag)) return "";
      if (
        /^<link\b/i.test(tag) &&
        /rel\s*=\s*["']?(?:preconnect|dns-prefetch|prefetch|prerender)\b/i.test(tag)
      ) return "";
      if (/^<style\b/i.test(tag)) return visitorCSS(tag, root);
      // Don't rewrite strings inside a script or inside escaped iframe srcdoc.
      const end = tag.match(/^<(?:[^>"']|"[^"]*"|'[^']*')*>/)?.[0];
      if (!end) return tag;
      const head = end.replace(/(\s[\w:-]+\s*=\s*)("[^"]*"|'[^']*')/g, (match, prefix, value) => {
        const name = prefix.trim().split(/\s*=/)[0].toLowerCase();
        const raw: string = value.slice(1, -1);
        let url = raw;
        if (["src", "href", "poster", "action", "data-src"].includes(name)) url = scoped(raw, root);
        else if (name === "srcset") {
          url = raw.replace(
            /(^|,)(\s*)(\/(?!\/)[^\s,]+)/g,
            (_s, comma, space, path) => comma + space + scoped(path, root),
          );
        } else if (name === "style") url = visitorCSS(raw, root);
        return url === raw ? match : prefix + value[0] + url + value[0];
      });
      return head + tag.slice(end.length);
    },
  );
  return /<head\b[^>]*>/i.test(doc)
    ? doc.replace(/<head\b[^>]*>/i, (h) => h + localOnly(root))
    : doc.replace(/^(\s*<!doctype[^>]*>)?/i, (h) => h + localOnly(root));
}
