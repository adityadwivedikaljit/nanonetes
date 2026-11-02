# FEATURE-029 — Header/footer compose dignity

**Status**: GREEN · **Employee**: aditi-hf (COO solo) @ campaign dwfrun-2a80997c · **Issue**: #29

Header and footer citizens are first-class: **clicking the navbar or the footer binds the inspector to that instance** (the child posts the slot name with `nnSelect`; the parent resolves within that slot), and **a draft edit recomposes into the composed page** — the probe types a new business name and the navbar in the srcdoc changes. The deep bug the probe exposed: `renderInspector`'s placed-instance lookup scanned `slots.main` ONLY, so every navbar/footer edit landed in the prototype scratch (`@proto:*`) where nothing composed ever reads — one fix (`S.findSection`, the helper the keys work built) gave every slot identical dignity.

**Studied**: compose.js's selection contract, inspector.js's PKG-013 instance binding, docs/studio-ui-study.md.

**Verification**: probe-hf.mjs 4/4 RED→GREEN (navbar selects into the inspector · the business-name edit recomposes into the srcdoc · the footer selects · zero console errors); **the full 15-suite probe regression re-run — every suite green**; studio battery 13/13.

| shot | shows |
| --- | --- |
| FEATURE-029-1-navbar-selected.png | the navbar selected, the inspector bound to #navbar-1 |
| FEATURE-029-2-brand-recomposed.png | the edit recomposed: the composed navbar reads the new name |
