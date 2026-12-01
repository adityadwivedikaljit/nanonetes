---
status: accepted
date: 2026-12-02
---

# Every committed generated file is proven against its source before a deploy

A generated file is a promise spread across two files, the source and the artifact, and nothing in git ties them together. On 2026-12-02 the edge worker's bundle sat stale for five commits after a change to the source it bundles, while a different bundle was being pronounced byte-identical; `public/assets/app/hologram.js` had been tracked for six weeks with no source and no consumer. We decided that one table names every committed artifact an in-repo builder can produce, that each is rebuilt into a scratch directory and compared byte for byte before every deploy, and that a tracked file no builder produces is refused until someone acknowledges it in writing.

## Considered options

- **Rebuild in place and let git show the diff.** Rejected: a gate that writes into the tree cannot run on a dirty checkout without confusing its own changes with the author's.
- **Check only at release time, in the release pack.** Rejected: the stale bundle was committed, not released; the check belongs where the commit is judged, which is gate 0.
- **A hash manifest committed beside each artifact.** Rejected: a manifest is a second generated file that can go stale the same way.

## Consequences

- The builders take an output location, so the check never writes into the tree and a bundler can be run against a scratch directory. Importing a build script no longer runs a build.
- The table decides what gets proven. An author cannot prove the wrong bundle: a new app is discovered the way the builder discovers it and is checked the day it is added.
- An orphan is red until the table acknowledges it and states why it stays. `hologram.js` is the first acknowledged orphan; acknowledging it keeps the debt visible on every run without blocking deploys, and removing it is a separate decision.
- A skip is not red. The MindLink registry projection needs the registry of record, which lives in the workspace and not in the repository; a checkout without it can still deploy.
- Not every generated file is proven. These read inputs the repository does not hold or does not document, and stay unproven until their inputs do: the MindLink class generator (`gen-mindlink-classes.ts`), the glasser and system-network generators, the corpus and knowledge generators, the CRM data (`build-crm-data.ts`), and the Python generators for brain volumes, region pages, figures, favicons, the sitemap and the public platform pages.
- The check is as fast as the builds it runs: about two seconds on 2026-12-02.
