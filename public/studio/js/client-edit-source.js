/* Source offsets, not a DOM round trip. Nothing from a copied page is parsed in
 * a document with a browsing context. Unchanged bytes always come from `html`. */
(() => {
  'use strict';
  const { parse, canon, canonFrameSizingScript } = window.ClientSourceRuntime;
  const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const attr = s => esc(s).replaceAll('"', '&quot;');
  const value = (n, k) => n?.attrs?.find(a => (a.prefix ? `${a.prefix}:${a.name}` : a.name) === k)?.value;
  const loc = n => n.sourceCodeLocation;
  const texts = n => n.childNodes?.filter(c => c.nodeName === '#text' && loc(c) && c.value.trim()) || [];
  const skip = /^(?:script|style|template|noscript|meta|link|base|title|iframe|object|embed|param|br|wbr|path|use)$/;
  function page(html) {
    const doc = parse(html, { sourceCodeLocationInfo: true });
    const all = [], elements = [], ord = new Map();
    let body, head, main, override, sizing, canonStyle;
    function walk(n, insideBody, insidePlacement) {
      const el = n.tagName;
      if (el === 'head') head = n;
      if (el === 'body') { body = n; insideBody = true; }
      if (insideBody && el === 'main' && !main) main = n;
      if (el === 'style' && value(n, 'data-client-page-css') !== undefined) override = n;
      if (el === 'style' && value(n, 'data-client-canon-style') !== undefined) canonStyle = n;
      if (el === 'script' && value(n, 'data-canon-sizing') !== undefined) sizing = n;
      if (el && loc(n)?.startTag) {
        all.push(n);
        if (insideBody && !insidePlacement && !skip.test(el)) { ord.set(n, elements.length); elements.push(n); }
      }
      for (const child of n.childNodes || []) walk(child, insideBody, insidePlacement || isCanon(n));
    }
    walk(doc, false, false);
    return { html, doc, all, elements, ord, head, body, main, override, sizing, canonStyle };
  }
  function edits(html, patches) {
    let end = html.length;
    const out = [];
    for (const [a, b, text] of patches.sort((x, y) => y[0] - x[0] || y[1] - x[1])) {
      if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b > end || b < a) throw Error('These source ranges overlap. Use HTML source for this element.');
      out.push(html.slice(b, end), text); end = a;
    }
    out.push(html.slice(0, end)); return out.reverse().join('');
  }
  const range = (n, text) => [loc(n).startOffset, loc(n).endOffset, text];
  function attrPatch(html, n, k, v) {
    const l = loc(n).attrs?.[k];
    if (l) return [l.startOffset, l.endOffset, v == null ? '' : `${k}="${attr(v)}"`];
    const i = loc(n).startTag.endOffset - (html.slice(0, loc(n).startTag.endOffset).endsWith('/>') ? 2 : 1);
    return [i, i, ` ${k}="${attr(v)}"`];
  }
  const bodyEnd = p => loc(p.body)?.endTag?.startOffset ?? p.all.find(n => n.tagName === 'html')?.sourceCodeLocation.endTag?.startOffset ?? p.html.length;
  const headEnd = p => loc(p.head)?.endTag?.startOffset ?? loc(p.body)?.startTag?.startOffset ?? p.elements[0]?.sourceCodeLocation.startOffset ?? bodyEnd(p);
  const styleText = p => p.override?.childNodes?.map(c => c.value || '').join('') || '';
  function overrideCSS(p, css) {
    if (/<\/style[\s/>]/i.test(css)) throw Error('A page CSS override cannot contain a closing style tag.');
    const style = css ? `<style data-client-page-css>${css}</style>` : '';
    const at = headEnd(p);
    return edits(p.html, [p.override ? range(p.override, style) : [at, at, style]]);
  }
  function isCanon(n) { return n.tagName === 'section' && value(n, 'data-component') === 'canon' && value(n, 'data-nn-settings') !== undefined; }
  function instance(n) { return window.StudioEngine.canonInstanceFromRaw(JSON.parse(value(n, 'data-nn-settings')).instance); }
  function placementMarkup(data, id) {
    const rendered = canon.render({ instance: data }, 'component');
    const split = rendered.indexOf('</style>') + '</style>'.length;
    return { style: rendered.slice(0, split).replace('<style>', '<style data-client-canon-style>'), section: rendered.slice(split).trimStart().replace('<section ', `<section data-client-placement="${attr(id)}" `) };
  }
  function place(p, data, id, where, node) {
    const { section, style } = placementMarkup(data, id);
    if (where === 'replace' && isCanon(node)) return edits(p.html, [range(node, section)]);
    const container = where === 'body' ? p.body : (p.main || p.body);
    let at = loc(container)?.endTag?.startOffset ?? bodyEnd(p);
    if (where === 'after' || where === 'before') {
      if (!node || [p.body, p.head].includes(node)) throw Error('Select an element inside the page first.');
      // Place a section beside a flow-level element, never inside a heading, link, table row, etc.
      while (node.parentNode && !['body','main','section','article','aside','div','nav','header','footer','figure','blockquote','li','td','form'].includes(node.parentNode.tagName)) node = node.parentNode;
      if (!loc(node)?.startTag) throw Error('Choose End of page for this element.');
      at = where === 'before' ? loc(node).startOffset : loc(node).endOffset;
    }
    const patches = [[at, at, '\n' + section + '\n']];
    if (!p.canonStyle) patches.push([headEnd(p), headEnd(p), style + '\n']);
    if (!p.sizing) patches.push([bodyEnd(p), bodyEnd(p), `\n<script data-canon-sizing>${canonFrameSizingScript}</script>\n`]);
    return edits(p.html, patches);
  }
  window.ClientSource = { page, edits, attrPatch, value, esc, attr, loc, range, texts, bodyEnd, headEnd, styleText, overrideCSS, isCanon, instance, place };
})();
