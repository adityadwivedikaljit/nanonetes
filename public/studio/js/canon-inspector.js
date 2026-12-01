// A placed Canon's source is data here. Only the canvas renderer may run it,
// inside its isolated frame. Never adopt a parsed component node/stylesheet.
(() => {
  'use strict';
  const S = window.Studio;
  const el = (tag, text) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    return node;
  };
  function button(text, fn) {
    const b = el('button', text);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  }
  function group(...nodes) {
    const row = el('div');
    row.className = 'ci-actions';
    row.append(...nodes);
    return row;
  }
  function label(text, control) {
    const l = el('label');
    control.setAttribute('aria-label', text);
    l.append(el('span', text), control);
    return l;
  }
  function area(text, value, change, rows = 2) {
    const a = el('textarea');
    a.rows = rows;
    a.value = value;
    a.spellcheck = false;
    a.addEventListener('input', () => change(a.value));
    return label(text, a);
  }
  function option(text, value) {
    const o = el('option', text);
    o.value = value;
    return o;
  }
  function note(text) { const p = el('p', text); p.className = 'ci-note'; return p; }

  function fragment(html) {
    // This template belongs to a document without a browsing context. Its
    // contents are only traversed/serialized, never inserted in Studio's DOM.
    const template = document.implementation.createHTMLDocument('').createElement('template');
    template.innerHTML = html;
    return template;
  }
  function declarations(css, html) {
    const found = new Map();
    const remember = (name, value) => {
      if (name.startsWith('--c-') && !found.has(name)) found.set(name, value.trim());
    };
    const style = s => {
      if (s) for (let i = 0; i < s.length; i++) remember(s[i], s.getPropertyValue(s[i]));
    };
    function rules(list) {
      for (const r of list) {
        style(r.style);
        if (r.cssRules) rules(r.cssRules);
        if ('initialValue' in r && r.name) remember(r.name, r.initialValue ?? '');
      }
    }
    function sheet(text) {
      const s = new CSSStyleSheet();
      s.replaceSync(text); // never adopted; @import is ignored
      rules(s.cssRules);
    }
    sheet(css);
    function inline(tree) {
      for (const n of tree.querySelectorAll('style, [style], template')) {
        if (n.localName === 'style') sheet(n.textContent);
        if (n.hasAttribute('style')) style(n.style);
        if (n.content instanceof DocumentFragment) inline(n.content);
      }
    }
    inline(fragment(html).content);
    return found;
  }

  // Offer common children that round-trip through the HTML fragment parser.
  // For example, appending a <p> to a <p> would silently create a sibling.
  function childTags(node) {
    if (node.namespaceURI !== 'http://www.w3.org/1999/xhtml') return [];
    const restricted = { table: ['caption', 'thead', 'tbody', 'tfoot'], thead: ['tr'], tbody: ['tr'], tfoot: ['tr'], tr: ['th', 'td'], colgroup: ['col'],
      ul: ['li'], ol: ['li'], dl: ['dt', 'dd'], select: ['option', 'optgroup'], optgroup: ['option'], datalist: ['option'], picture: ['source', 'img'], option: [], textarea: [], title: [] };
    if (Object.hasOwn(restricted, node.localName)) return restricted[node.localName];
    const inline = ['span', 'strong', 'em', 'img'];
    if (!node.closest('a,button')) inline.push('a', 'button');
    return node.closest('p,h1,h2,h3,h4,h5,h6,span,strong,em,a,button,label,summary') ? inline : [...inline, 'p', 'section', 'div', 'h2', 'ul'];
  }

  const modes = ['Elements', 'Tokens', 'Source'];
  const fields = ['html', 'css', 'js', 'tokens', 'allowLinkedMedia'];
  const sources = { html: 'HTML', css: 'CSS', js: 'JavaScript' };
  const snapshot = x => ({ html: x.html ?? '', css: x.css ?? '', js: x.js ?? '', tokens: { ...x.tokens }, allowLinkedMedia: x.allowLinkedMedia === true });
  const same = (key, a, b) => key !== 'tokens' ? a === b :
    Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(k => Object.hasOwn(b, k) && a[k] === b[k]);
  const placement = () => S.state.selectedId;
  const mounted = new WeakMap();

  class Inspector {
    constructor(box, instance) {
      this.id = instance.id;
      this.placement = placement();
      this.base = snapshot(instance);
      this.draft = snapshot(instance);
      this.conflicts = new Set();
      this.mode = 'Elements';
      this.source = 'html';
      this.index = 0;
      this.search = '';
      this.root = el('section');
      this.root.className = 'canon-inspector';
      this.root.setAttribute('aria-label', 'Component editor');
      this.title = el('h2', instance.name);
      this.title.className = 'sel-name';
      const scope = note('Component instance · ' + (this.placement ?? this.id));
      const switches = group();
      switches.setAttribute('role', 'group');
      switches.setAttribute('aria-label', 'Component views');
      this.buttons = modes.map(name => {
        const b = button(name, () => { if (this.mode !== name) { this.mode = name; this.paint(); } });
        switches.append(b);
        return b;
      });
      this.apply = button('Apply changes', () => this.commit());
      this.discard = button('Discard draft', () => this.reload());
      this.status = note('');
      this.status.setAttribute('role', 'status');
      this.body = el('div');
      this.body.className = 'ci-body';
      this.root.append(this.title, scope, switches, group(this.apply, this.discard), this.status, this.body);
      this.tools = el('div');
      box.replaceChildren(this.root, this.tools);
      this.paint();
    }
    live() {
      if (!this.root.isConnected || this.placement !== placement()) return null;
      const x = S.selectedCanon?.();
      return x && x.id === this.id ? x : null;
    }
    dirty(k) { return !same(k, this.draft[k], this.base[k]); }
    statusLine(message) {
      const dirty = fields.some(k => this.dirty(k));
      const locked = this.placement && S.findSection?.(this.placement)?.sec.locked;
      this.apply.disabled = !dirty || !!locked || this.conflicts.size > 0;
      this.discard.disabled = !dirty && !this.conflicts.size;
      const status = message || (locked ? 'This placement is locked.' : this.conflicts.size ?
        'The saved ' + [...this.conflicts].map(k => sources[k] || k).join(', ') + ' changed. Copy your draft, then discard it to reload.' :
        dirty ? 'Unapplied changes. Apply before selecting another placement.' : 'Changes apply only to this placement.');
      if (this.status.textContent !== status) this.status.textContent = status;
      S.onCanonDraftChange?.();
    }
    // Native history can restore new objects with the same placement ID. Merge
    // unrelated fields, but never replace a dirty input or overwrite a conflict.
    sync(instance) {
      const current = snapshot(instance);
      const changed = new Set();
      for (const k of fields) {
        this.conflicts.delete(k);
        if (same(k, current[k], this.base[k])) continue;
        if (this.dirty(k) && !same(k, this.draft[k], current[k])) { this.conflicts.add(k); continue; }
        if (!same(k, this.draft[k], current[k])) changed.add(k);
        this.base[k] = current[k];
        this.draft[k] = k === 'tokens' ? { ...current[k] } : current[k];
      }
      this.title.textContent = instance.name;
      const visible = this.mode === 'Elements' ? ['html'] : this.mode === 'Source' ? [this.source, 'allowLinkedMedia'] : ['html', 'css', 'tokens'];
      if (visible.some(k => changed.has(k))) this.paint(); else this.statusLine();
    }
    commit() {
      const live = this.live();
      if (!live) return;
      this.sync(live);
      if (this.apply.disabled) return;
      const next = structuredClone(live);
      for (const k of fields) if (this.dirty(k)) next[k] = structuredClone(this.draft[k]);
      try {
        const accepted = S.updateCanon(next);
        const saved = this.live();
        if (saved) this.sync(saved);
        if (accepted === false || fields.some(k => this.dirty(k))) this.statusLine('Changes were not applied. Your draft is still here.');
      } catch { this.statusLine('Could not apply changes. Your draft is still here.'); }
    }
    reload() {
      const live = this.live();
      if (!live) return;
      this.base = snapshot(live);
      this.draft = snapshot(live);
      this.conflicts.clear();
      this.paint();
    }
    edit(k, value) { this.draft[k] = value; this.statusLine(); }
    paint() {
      this.buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(modes[i] === this.mode)));
      this.body.replaceChildren();
      if (this.mode === 'Elements') this.elements();
      if (this.mode === 'Tokens') this.tokens();
      if (this.mode === 'Source') this.sourceEditor();
      this.statusLine();
    }
    sourceEditor() {
      const select = el('select');
      for (const [key, name] of Object.entries(sources)) select.append(option(name, key));
      select.value = this.source;
      select.onchange = () => { this.source = select.value; this.paint(); this.body.querySelector('select').focus(); };
      const k = this.source;
      this.body.append(label('Source language', select), note(k === 'js' ?
        'Behavior runs in the component sandbox after Apply, never in the inspector.' : 'Edit the placed copy. Apply changes to update the canvas.'),
        area(sources[k] + ' source', this.draft[k], value => this.edit(k, value), 13));
      this.body.querySelector('textarea').className = 'ci-code';
      const linked = el('input');
      linked.type = 'checkbox'; linked.checked = this.draft.allowLinkedMedia;
      linked.onchange = () => this.edit('allowLinkedMedia', linked.checked);
      const setting = label('Allow linked media', linked);
      setting.className = 'ci-linked-media';
      this.body.append(setting, note('Load external HTTPS images, fonts and media for this placement. Packaged files work without this permission.'));
    }
    tokens() {
      const defaults = declarations(this.draft.css, this.draft.html);
      const keys = [...new Set([...defaults.keys(), ...Object.keys(this.draft.tokens).filter(k => k.startsWith('--c-'))])].sort();
      const search = el('input');
      search.type = 'search';
      search.placeholder = 'Name or value';
      search.value = this.search;
      const list = el('select');
      const count = note('');
      const editor = el('div');
      this.body.append(label('Search tokens', search), count, label('Design token', list), editor);
      const details = () => {
        editor.replaceChildren();
        const key = list.value;
        if (!key) return;
        this.token = key;
        const declared = defaults.get(key);
        const reset = button('Reset token', () => {
          const values = { ...this.draft.tokens };
          delete values[key];
          this.edit('tokens', values);
          filter();
        });
        reset.disabled = !Object.hasOwn(this.draft.tokens, key);
        editor.append(note(declared === undefined ? 'Instance override; no declaration in source.' : 'Declared: ' + declared),
          area('Token value', this.draft.tokens[key] ?? declared ?? '', v => {
            this.edit('tokens', { ...this.draft.tokens, [key]: v });
            reset.disabled = false;
          }), reset, note('Reset removes the override and restores the CSS cascade.'));
      };
      const filter = () => {
        const q = search.value.toLowerCase().trim();
        const hit = keys.filter(k => [k, defaults.get(k), this.draft.tokens[k]].some(x => String(x ?? '').toLowerCase().includes(q)) && (defaults.has(k) || Object.hasOwn(this.draft.tokens, k)));
        list.replaceChildren(...hit.map(k => option(k, k)));
        list.disabled = !hit.length;
        if (hit.includes(this.token)) list.value = this.token;
        count.textContent = !keys.length ? 'No --c-* tokens declared in this component.' : !hit.length ? 'No matching tokens. Try a different name or value.' : hit.length + ' of ' + keys.length + ' tokens';
        details();
      };
      search.oninput = () => { this.search = search.value; filter(); };
      list.onchange = details;
      filter();
    }
    elements() {
      if (/^\s*(?:<!--[\s\S]*?-->\s*)*(?:<!doctype\s|<html[\s>])/i.test(this.draft.html)) {
        this.body.append(note('This component contains a full HTML document. Edit it in Source to preserve its head and doctype.'));
        return;
      }
      const tpl = fragment(this.draft.html);
      const nodes = Array.from(tpl.content.querySelectorAll('*'));
      this.index = Math.max(0, Math.min(this.index, nodes.length - 1));
      const n = nodes[this.index];
      const save = () => this.edit('html', tpl.innerHTML);
      const rebuild = focus => {
        this.index = Array.from(tpl.content.querySelectorAll('*')).indexOf(focus);
        save(); this.paint(); this.body.querySelector('select, button')?.focus();
      };
      if (!n) {
        this.body.append(note('No elements in this fragment. Add a paragraph or edit the HTML in Source.'), button('Add paragraph', () => {
          const p = tpl.content.ownerDocument.createElement('p'); tpl.content.append(p); rebuild(p);
        }));
        return;
      }
      const list = el('select');
      nodes.forEach((node, i) => {
        let depth = 0;
        for (let p = node.parentElement; p; p = p.parentElement) depth++;
        const snippet = [...node.childNodes].find(child => child.nodeType === 3 && child.data.trim())?.data.trim().replace(/\s+/g, ' ').slice(0, 40);
        list.append(option('\u00a0\u00a0'.repeat(Math.min(depth, 12)) + node.localName + (node.id ? '#' + node.id : '') + (snippet ? ' · ' + snippet : ''), String(i)));
      });
      list.value = String(this.index);
      list.onchange = () => { this.index = Number(list.value); this.paint(); this.body.querySelector('select').focus(); };
      this.body.append(label('Element', list));
      const voidTag = /^(area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/i.test(n.localName);
      const sourceOnly = /^(script|style|template|iframe|noscript)$/i.test(n.localName);
      if (sourceOnly) this.body.append(note('Edit this element’s contents in Source.'));
      if (!voidTag && !sourceOnly) {
        const textNodes = [...n.childNodes].filter(child => child.nodeType === 3 && child.data.trim());
        if (!textNodes.length) {
          let child;
          this.body.append(area('Element text', '', v => {
            if (!child) { child = tpl.content.ownerDocument.createTextNode(''); n.append(child); }
            child.data = v; save();
          }));
        } else textNodes.forEach((child, i) => this.body.append(area(textNodes.length === 1 ? 'Element text' : 'Text part ' + (i + 1), child.data, v => { child.data = v; save(); })));
      }
      const attrs = el('details');
      attrs.open = this.attrs?.open ?? true;
      this.attrs = attrs;
      attrs.append(el('summary', 'Attributes · ' + n.attributes.length));
      for (const attr of n.attributes) {
        const row = el('div'); row.className = 'ci-attr';
        const remove = button('Remove', () => { n.removeAttributeNode(attr); rebuild(n); });
        remove.setAttribute('aria-label', 'Remove ' + attr.name);
        row.append(area(attr.name, attr.value, v => { attr.value = v; save(); }, 1), remove);
        attrs.append(row);
      }
      const name = el('input');
      name.placeholder = 'href, alt, aria-label…';
      const addAttr = () => {
        const key = name.value.trim();
        if (!key || n.hasAttribute(key)) { name.setCustomValidity(!key ? 'Enter an attribute name.' : 'This attribute already exists.'); name.reportValidity(); return; }
        try { n.setAttribute(key, ''); } catch { name.setCustomValidity('Enter a valid attribute name.'); name.reportValidity(); return; }
        rebuild(n);
        [...this.body.querySelectorAll('.ci-attr textarea')].at(-1)?.focus();
      };
      name.oninput = () => name.setCustomValidity('');
      name.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); addAttr(); } };
      attrs.append(label('New attribute name', name), button('Add attribute', addAttr));
      this.body.append(attrs);
      const structure = el('details');
      structure.open = this.structure?.open ?? false;
      this.structure = structure;
      structure.append(el('summary', 'Structure'));
      const before = button('Move earlier', () => { n.parentNode.insertBefore(n, n.previousElementSibling); rebuild(n); });
      const after = button('Move later', () => { n.nextElementSibling.after(n); rebuild(n); });
      before.disabled = !n.previousElementSibling;
      after.disabled = !n.nextElementSibling;
      structure.append(group(before, after), button('Remove element', () => { const p = n.nextElementSibling || n.previousElementSibling || n.parentElement; n.remove(); rebuild(p); }));
      if (!voidTag && !sourceOnly && n.namespaceURI === 'http://www.w3.org/1999/xhtml') {
        const tag = el('select');
        for (const type of ['span', 'p', 'a', 'button', 'section', 'div', 'h2', 'ul', 'li', 'strong', 'img']) tag.append(option(type, type));
        structure.append(label('Child element type', tag), button('Add child', () => { const child = tpl.content.ownerDocument.createElement(tag.value); n.append(child); rebuild(child); }));
      }
      this.body.append(structure);
    }
  }
  // Let the native page editor include unapplied component text in its dirty
  // indicator, navigation guard, and explicit Save draft operation.
  S.canonDraftPending = box => {
    const panel = mounted.get(box);
    return !!(panel?.root.parentNode === box && fields.some(k => panel.dirty(k)));
  };
  S.peekCanonDraft = box => {const p=mounted.get(box);if(!p||!S.canonDraftPending(box))return null;const live=p.live();if(!live)return null;const copy=structuredClone(live);for(const k of fields)if(p.dirty(k))copy[k]=structuredClone(p.draft[k]);return copy;};
  S.applyCanonDraft = box => {
    if (S.canonDraftPending(box)) mounted.get(box).commit();
    if (S.canonDraftPending(box)) throw Error('Resolve or discard the component edit before continuing. Your text is still in the inspector.');
  };
  S.renderCanonInspector = (box, instance) => {
    let panel = mounted.get(box);
    if (!panel || panel.root.parentNode !== box || panel.id !== instance.id || panel.placement !== placement()) {
      panel = new Inspector(box, instance);
      mounted.set(box, panel);
    } else panel.sync(instance);
    return panel.tools;
  };
})();
