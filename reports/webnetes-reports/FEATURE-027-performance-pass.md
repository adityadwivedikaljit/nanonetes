# FEATURE-027 — QA: the performance pass

**Status**: GREEN · **Employee**: aditi-perf (COO solo) @ campaign dwfrun-2a80997c · **Issue**: #27

**The change-signature memo** in the one writer: `runCompose` digests the model + drafts (`S.__composeSignature()`) and **skips the entire compose when nothing changed** — a redundant call costs ~0.1ms against a full compose's ~3ms. Any mutation yields a different signature and composes for real (the probe asserts the signature is stable for identical state AND change-sensitive). The thumbnail side rides the ISSUE-7 work's fetchless schematic thumbs (no network in the shelf). The probe reports the honest medians — measured in-page, before/after semantics in one run (mutating vs redundant batches).

**Verification**: probe-perf.mjs 3/3 RED→GREEN (composes measurable · the signature stable + change-sensitive · redundant < full: 0.1ms vs 3ms median); probe-inplace + probe-hover unregressed (the memo must never skip a real change); studio battery 13/13.

| evidence | shows |
| --- | --- |
| probe output (release/evidence/aditi-perf.md) | full [4,5,3,2,2,2]ms vs redundant [2.5,0.1,0,0,0,0.1]ms |
