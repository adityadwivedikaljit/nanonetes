---
status: accepted
date: 2026-12-02
---

# A section's fields are declared once, and the writer's copy is driven by that declaration

The studio's writer rebuilt every section on every compose from a hand-written list, and a field missing from that list was dropped in silence on the next compose. It struck on hidden and locked, style and size, fx, grid, bp and bind, and each strike was patched by adding a line and a test that the line existed. We decided that the set of section fields is declared in one place, that the declaration is checked at compile time against the page model's type, and that the rebuild copies from that declaration and from nothing else.

## Considered options

- **Copy the section whole and let validation strip the unknown.** The smallest change, and every compose already validates. Rejected because nothing proves that editor code never attaches a non-model key to a section, and stripping those keys needs the same declaration anyway.
- **Keep the hand-written list and add a test for omissions.** Rejected: it leaves the failure class in place and only notices after the fact.
- **A schema version with a migration registry.** Deferred: right at scale, premature with thirteen fields and no format change in view.

## Consequences

- Adding a section field is one declaration. The validator, the marker and the inspector still handle it each in their own way, and the census stays red until the field survives all of them.
- The marker is read by attribute name, so the order the writer emits and the order the reader expects are independent. An attribute this engine does not know costs nothing. A corrupt one costs that attribute and never the section — a deliberate change: until 2026-12-02 it cost the section, and the next save kept the loss.
- The byte law is a promise within one engine version. Measured 2026-12-02 on the 53 pages then tracked: 1 was byte-exact under the current engine, and all were stable on a second pass with every marker reproduced. Republishing an old page is therefore a migration to the current engine and should be a deliberate act, never a side effect of a save.
- The page-level payload already copies the whole model and is left alone. The two levels differ on purpose, until the page level has a reason to change.
- The style members ride inside one field and are not declared individually. They have never caused a strike; they get the same treatment when they do.
- A test that matches source text guards the implementation, not the invariant. The two that did were replaced by tests of behaviour.
