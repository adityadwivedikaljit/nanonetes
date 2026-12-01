/* The bridge runs first, in the opaque preview only. Parent messages can pick a
 * source element or describe a link; they never authorize a write or navigation. */
(() => {
  'use strict';
  const C = window.ClientSource;
  function bridge(config) {
    const { key, pickAttr, base, root, inspect } = config;
    const send = (type, detail) => parent.postMessage({ studioClient: key, type, detail }, '*');
    const stop = e => { e.preventDefault(); e.stopImmediatePropagation(); };
    let picked;
    const applyMark = (index, scroll) => {
      picked?.removeAttribute(pickAttr + '-on');
      picked = document.querySelector('[' + pickAttr + '="' + Number(index) + '"]');
      if (picked && inspect) { picked.setAttribute(pickAttr + '-on', ''); if (scroll) picked.scrollIntoView({ block: 'center', behavior: 'instant' }); }
    };
    addEventListener('message', e => {
      if (e.source === parent && e.data?.studioClient === key && e.data.type === 'mark') applyMark(e.data.index, e.data.scroll === true);
    });
    addEventListener('submit', e => { stop(e); send('notice', 'Forms stay offline in Studio.'); }, true);
    addEventListener('auxclick', e => { if (e.target.closest?.('a,area')) stop(e); }, true);
    addEventListener('click', e => {
      const target = e.composedPath().find(n => n instanceof Element);
      if (!target) return;
      if (inspect) {
        stop(e); const hit = target.closest('[' + pickAttr + ']');
        if (hit) send('pick', Number(hit.getAttribute(pickAttr)));
        return;
      }
      const a = target.closest('a[href],area[href]');
      if (!a) return;
      const href = a.getAttribute('href') || '';
      let url; try { url = new URL(href, base); } catch { stop(e); return; }
      if (href.startsWith('#') || (url.href.split('#')[0] === base.split('#')[0] && url.hash)) {
        e.preventDefault(); let id; try { id = decodeURIComponent(url.hash.slice(1)); } catch { return; }
        if (!id) scrollTo(0, 0); else (document.getElementById(id) || document.getElementsByName(id)[0])?.scrollIntoView();
        return;
      }
      stop(e);
      send(url.href.startsWith(root) ? 'page-link' : 'notice', url.href.startsWith(root) ? url.pathname : 'External links stay closed in Studio.');
    }, true);
    // Sandboxed documents have no Storage origin. Many real pages read a theme
    // preference at startup; keep it per frame, never grant host storage.
    for (const prop of ['localStorage','sessionStorage']) {
      try { if (window[prop]) continue; } catch { /* opaque origin */ }
      const data = new Map();
      try { Object.defineProperty(window, prop, { value: { get length() { return data.size; }, key: i => [...data.keys()][i] ?? null, getItem: k => data.get(String(k)) ?? null, setItem: (k,v) => data.set(String(k), String(v)), removeItem: k => data.delete(String(k)), clear: () => data.clear() } }); } catch { /* optional */ }
    }
    document.addEventListener('DOMContentLoaded', () => {
      if (inspect) applyMark(config.selected, false);
      if (config.scrollY) scrollTo(0, config.scrollY);
      send('ready', null);
    }, { once: true });
    let tick = false;
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; send('scroll', scrollY); }); } }, { passive: true });
  }
  function build(p, opts) {
    const { pageURL, root, key, selected, inspect, styles, scrollY } = opts;
    const { attr, value, attrPatch, loc, range } = C;
    const media = `${root} ${location.origin}/studio/canon-data/assets/ data: blob:`;
    const csp = `default-src 'none'; script-src 'unsafe-inline' ${root}; style-src 'unsafe-inline' ${root}; img-src ${media}; media-src ${media}; font-src ${media}; connect-src ${root}; frame-src about: ${root}; form-action 'none'; base-uri ${root}; object-src 'none'; worker-src 'none'; manifest-src 'none'`;
    const pickAttr = 'data-studio-pick-' + key;
    const patches = [];
    const rootURL = s => {
      if (s.startsWith('/') && !s.startsWith('//') && !s.startsWith('/studio/canon-data/assets/') && !s.startsWith(new URL(root).pathname)) return root + s.slice(1);
      return s;
    };
    const originalBase = value(p.all.find(n => n.tagName === 'base' && value(n,'href') !== undefined), 'href');
    let base = pageURL;
    if (originalBase) { try { const u = new URL(rootURL(originalBase), pageURL); if (u.href.startsWith(root)) base = u.href; } catch { /* use working path */ } }
    const asURL = (s, from) => { try { return new URL(rootURL(s), from).href; } catch { return s; } };
    const cssURLs = (css, from, all) => css.replace(/(url\(\s*|@import\s+)(["']?)([^\s()'";]+)\2/gi, (match, prefix, q, url) => {
      if (url.startsWith('#') || (!all && !url.startsWith('/'))) return match;
      return prefix + q + asURL(url, from) + q;
    });
    const boot = `<meta http-equiv="Content-Security-Policy" content="${attr(csp)}"><meta name="referrer" content="no-referrer"><base href="${attr(base)}"><script>(${bridge})(${JSON.stringify({ key, pickAttr, base:pageURL, root, inspect, selected, scrollY }).replaceAll('<','\\u003c')})</script>`;
    // Preserve the original doctype, html/head attributes, body structure and script order.
    // Only comments, whitespace and document shells may precede the safety policy.
    const prefix = loc(p.head)?.startTag?.endOffset;
    const shellOnly = prefix != null && !p.html.slice(0, prefix).replace(/^\uFEFF/,'').replace(/<!--[\s\S]*?-->|<!doctype\b[^>]*>|<(?:html|head)\b(?:"[^"]*"|'[^']*'|[^'">])*>/gi,'').trim();
    const docType = p.doc.childNodes.find(n => n.nodeName === '#documentType');
    const top = shellOnly ? prefix : (docType && !p.html.slice(0, loc(docType).startOffset).trim() ? loc(docType).endOffset : 0);
    patches.push([top, top, boot]);
    for (const n of p.all) {
      const tag = n.tagName;
      const v = k => value(n, k);
      if (tag === 'base' || (tag === 'meta' && /^(?:refresh|content-security-policy|set-cookie)$/i.test((v('http-equiv') || '').trim())) ||
        (tag === 'link' && /(?:^|\s)(?:preconnect|dns-prefetch|prefetch|prerender|manifest)(?:\s|$)/i.test(v('rel') || '')) || (tag === 'script' && v('type') === 'speculationrules')) { patches.push(range(n, '')); continue; }
      if (tag === 'link' && /(?:^|\s)stylesheet(?:\s|$)/i.test(v('rel') || '') && v('href')) {
        const url = asURL(v('href'), base), css = styles.get(url.split(/[?#]/)[0]);
        if (css !== undefined) {
          const safeCSS = cssURLs(css, url, true).replace(/<\/style/gi,'<\\/style');
          patches.push(range(n, `<style${v('media') ? ` media="${attr(v('media'))}"` : ''}>${safeCSS}</style>`)); continue;
        }
      }
      if (tag === 'style') {
        for (const c of n.childNodes || []) if (loc(c)) { const css = p.html.slice(loc(c).startOffset,loc(c).endOffset); const next = cssURLs(css, base, false); if (next !== css) patches.push(range(c,next)); }
      }
      for (const a of n.attrs) {
        const k = a.prefix ? `${a.prefix}:${a.name}` : a.name, old = a.value;
        let next = old;
        if (/^(?:href|xlink:href|src|poster|data-src|data-background|background|action|formaction)$/.test(k)) next = rootURL(old.trim());
        if (/^(?:srcset|imagesrcset|data-srcset)$/.test(k)) next = old.replace(/(^|,)(\s*)(\/(?!\/)[^\s,]+)/g, (_, sep, ws, url) => sep + ws + rootURL(url));
        if (k === 'style') next = cssURLs(old, base, false);
        if (k === 'ping') next = null;
        if (next !== old) patches.push(attrPatch(p.html, n, k, next));
      }
      if (inspect && p.ord.has(n)) patches.push(attrPatch(p.html,n,pickAttr,String(p.ord.get(n))));
    }
    if (inspect) { const at = C.headEnd(p); patches.push([at, at, `<style>[${pickAttr}-on]{outline:2px solid #116dff!important;outline-offset:-2px!important}iframe,object,embed{pointer-events:none!important}</style>`]); }
    return C.edits(p.html, patches);
  }
  window.ClientPreview = { build };
})();
