---
status: accepted
date: 2026-12-02
---

# A Studio route declares its gate, and admission happens in one place

Each branch of the Studio router used to call its own identity check and choose its own refusal, so whether a route was protected depended on its author remembering a call. We decided that a route carries its gate as data, that one function admits or refuses for every gate, and that a path no route owns meets the table's default gate.

## Considered options

- **Keep the branches and add a review checklist.** Rejected: it is the arrangement that produced the risk, and a checklist is not a gate.
- **One flat table for the whole Worker, host routing included.** Deferred: host routing (the apex, client sites, the origin fallback) is order-sensitive and had no test before 2026-12-02. It stays imperative until it has a characterization of its own.
- **Let each handler guard itself.** Rejected: a handler that forgets is open, and nothing says so.

## Consequences

- Adding a route is adding an entry with a gate. There is no way to add one without saying who may reach it.
- Deny-by-default is a property of a table (its default gate), not of the order of its branches. The studio host refuses a stranger for an unknown path before it admits the path is unknown.
- The method check comes after the gate: a stranger is refused for who they are, an insider for what they sent.
- Two checks are preferences, not gates, and stay imperative: a member may read the editor's assets and otherwise falls through to the admin table, and a signed-in admin at the root is offered the member home.
- The identity check is an input to the router. Production verifies Firebase tokens against Google's signing keys; the router's characterization passes a fixture, which is what made the router testable offline for the first time.
- A refactor can pass its own safety net without having happened. The first rewrite left the old gate in place above the table and every pinned case took the old road; reading the result, not the green run, is what found it.
- This decision deploys nothing. The dedicated Worker ships through its release pack, and a release is its own act.
