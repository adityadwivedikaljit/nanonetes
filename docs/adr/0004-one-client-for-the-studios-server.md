---
status: accepted
date: 2026-12-02
---

# The studio talks to its server through one client

Every editor script that called the server did it alone: forty-two calls across nine files, five copies of the token dance, two different things called ok. What a refusal looked like was decided per call site and mostly swallowed. We decided that one typed client owns the wire, exposed on the engine, and that editor scripts migrate to it one panel at a time, each pinned in a real browser before it moves.

## Considered options

- **A classic script under public/studio/js.** Rejected: the studio's new logic belongs in typed modules behind the engine bundle, where the type laws of the standards reach it.
- **Rewrite every call site in one pass.** Rejected: library.js and save.js are the hottest and most critical files in the repository, and no browser test reaches their save and publish paths. Moving them unpinned is how behaviour changes unnoticed.
- **Leave the scripts as they are and document the conventions.** Rejected: the conventions had already failed. The comments write had never carried its token.

## Consequences

- An operation returns its payload or throws one error type. A panel with a local fallback catches exactly the refusals; a bug surfaces.
- The client is tested with a recording transport, so the wire is known without a browser, and a panel is pinned in a browser before it moves.
- Migrating a panel can fix a bug by omission: the comments write now carries the token, which it never did.
- Thirty-eight calls remain, in seven files, as of 2026-12-02. Each needs its own pin first. save.js is the one that matters most and should go next.
- The client's operation list grows one panel at a time. A CSV download and multipart uploads are shapes it does not yet carry.
