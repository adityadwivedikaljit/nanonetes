# Webnetes

The page as an author builds it: a typed model of sections placed in slots, composed to a document a browser can read without any script, and read back from that document without loss.

## Language

### The page and its parts

**Page**:
A document an author builds from sections, existing first as a model and rendered as bytes.
_Avoid_: document, site, template

**Slot**:
One of the five named regions of a page (header, left sidebar, main, right sidebar, footer), each holding an ordered run of sections.
_Avoid_: region, zone, area, container

**Section**:
One placed citizen in a slot — "the second hero on this page", not the hero in general.
_Avoid_: component, block, module, element instance

**Citizen**:
A kind of element an author can place (a hero, a navbar, a proof), with its variants, its defaults and the props its rendering reads.
_Avoid_: component, widget, block

**Variant**:
One of a citizen's named forms.

**Prop**:
A value a citizen's rendering reads, such as a headline or a list of actions.
_Avoid_: field (that is a section's own value), attribute, parameter

**World**:
A named theme a page can wear: its palette and typography.
_Avoid_: skin, brand, theme-file

### What belongs to the section itself

**Section field**:
A value that belongs to the section rather than to its citizen's rendering: its identity, its label, its editor flags, its style, its size, its position, its grid placement, its breakpoint overrides and its bindings.
_Avoid_: prop, attribute, option, setting

**Identity field**:
The four fields every section is built from: its citizen, its variant, its instance id and its props.

**Page-carried field**:
A section field that travels on the page's bytes and comes back from them: label, style, size, position, grid placement, breakpoint overrides, bindings.

**Editor flag**:
A section field that exists only in the studio and never reaches the page: hidden, locked.
_Avoid_: state, meta

**Style member**:
One design property inside a section's style, such as its padding, its typography or a colour.
_Avoid_: style prop, CSS property, token

**Breakpoint override**:
A section's field values that apply only within one device-width tier.
_Avoid_: responsive value, media value

**Collection**:
A named table of records kept on a page.

**Binding**:
The link from a citizen's list prop to a collection, so the list is filled from the collection's records.
_Avoid_: mapping, data source, feed

### Editing and composing

**Draft**:
An author's unsaved edits for one section, kept apart from the saved model.
_Avoid_: buffer, working copy, temp state

**Writer**:
The studio's single path that rebuilds every section and composes the page on each change.
_Avoid_: renderer, saver

**Admin**:
A Nanonetes staff identity, admitted by the admin claim on a sign-in token, who may use the whole studio and author any client site.
_Avoid_: superuser, owner, staff account

**Member**:
A signed-in Nanonetes account with a workspace of its own, who may build and publish its own sites and nobody else's.
_Avoid_: user, account, customer

**Client site**:
A site Nanonetes built for a client, kept in the studio's private library and published at its own address.
_Avoid_: tenant, customer site, portfolio page

**Rebuild**:
The writer's construction of the section that will be composed, from the saved section, the citizen's defaults and the draft.

**Compose**:
Turning a page model into the document's bytes.
_Avoid_: render, generate, serialize

**Extract**:
Turning a document's bytes back into a page model.
_Avoid_: parse, import, deserialize

**Marker**:
The comment a section's bytes begin with, carrying the section's identity and its page-carried fields so they can be read back.

**Byte law**:
Extracting a composed page and composing it again returns the same bytes. It is a promise within one version of the engine; across versions the promises are that nothing is lost (a second pass changes nothing) and nothing is dropped (every marker is reproduced).
_Avoid_: round-trip guarantee (say which one: same bytes, nothing lost, or nothing dropped)

### Proof

**Census**:
The proof, for each section field, that the field survives the rebuild and the round trip.

**Corpus**:
The real composed pages kept in the repository, replayed as the regression net for the byte law.
