# FEATURE-048a — Links in text (the inline-link convention)

**Status**: GREEN · **Employee**: aditi-links (COO solo) @ campaign dwfrun-2a80997c · **Issue**: #48 (the census checklist: links-in-text)

The document-law-friendly design for links: **the convention lives inside the text prop** — any text carrying `[label](https://url)` composes a real anchor (`<a href rel="noopener">`), because the render pipeline escapes FIRST and converts the escaped convention SECOND (the url grammar admits only `https?://` with no quotes, spaces, parens, or angle brackets — an injection-shaped string simply isn't a link). **Extract converts anchors back to the convention** — the round trip proven both ways against the real wellness template: the anchor composes, and `extractPage` carries `[the plan](https://example.com/plan)` back into the model. In-place editing stays plain-text (an edit over a link replaces the convention with the typed text — honest, documented); links are managed by editing the text prop in the inspector, which shows the raw convention.

**Studied**: study/wix/text/adding-a-link-to-text/ (the link discipline), docs/studio-ui-study.md.

**Verification**: the deterministic round-trip test (compose → anchor PRESENT; extract → convention carried); 127 batteries green; fleet byte-identical; the story chapter extract regex opened to inline elements (`[\s\S]*?` where `[^<]*` would choke on the anchor).

**Shared-tree note of record**: the first application of this edit vanished from the working tree mid-flight (another lane's git operation on the shared checkout rolled the file to a different vintage — `export function esc` became `export const esc`). The re-application used on-disk verification BEFORE building and an INSTANT commit after — the §94 law hardened: on a shared checkout, no edit is real until `grep` sees it on disk and `git commit` holds it.
