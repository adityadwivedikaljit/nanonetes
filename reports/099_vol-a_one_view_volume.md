# REPORT 099 — VOL-A: THE VOLUME BRAIN (one view, voxel-level hide/show)

**Issue(s):** #32 (volumes, priority #1) + the view-simplification half of #35
**Branch:** `brain-vol/slice-fill` · **Draft PR:** #52 · **Deploy:** gated pipeline under `/tmp/nn-deploy.lock`, verified live
**Executed by:** Nancy (in-session — the pool died twice mid-flight; per the never-pause law the work continued here)

## What the CEO ordered
1. "I shouldn't see any 3d surface, but 3d volume of brain" — priority #1.
2. "Remove bullshit options and views, there's only one view, that shows entire brain."
3. "We can select one or more regions to show only them or unselect to hide them."

## What shipped
- **THE VOXEL BRAIN.** The root truth: every prior "solid" was a surface mesh (the .bin files are vertex/index dumps — header `28 30 00 00` = vertex count). The real voxel source of record was found in the pipeline: FreeSurfer `aparc.a2009s+aseg.mgz` — 256³ @ 1mm, every voxel labeled, **191 structures**. `scripts/gen-brain-volume.py` reorders it into RAS (the fsaverage affine is a pure permutation+flip — same mapping the meshes used), remaps labels to dense u8 ids, and writes `assets/brain/volume/` (16.8 MB label volume + LUT).
- **The raymarch stage** (`web/apps/atlas/main.ts`): a GLSL3 `ShaderMaterial` — ray/box intersection, 420-step front-to-back march, label → LUT color, `Data3DTexture` + 256×1 LUT/mask textures. Surfaces stand down the moment the volume stands up.
- **ONE VIEW.** The modes row (Photoreal/Regions/Ghost), the Labels row (Key/All/Off), the CUT row and the reveal-slices slider — REMOVED from the DISPLAY panel. The engine-required hidden inputs stay in the markup (absent as UI, alive for the engine). Orientation presets remain: camera angles, not views.
- **Region hide/show at the voxel level.** Index rows with 3D parts carry an eye toggle: hidden structures vanish FROM THE VOXELS (label-mask). Double-click solos a structure ("show only them"). A Full-brain button resets and reports the hidden count.
- **The join:** 62/112 regions voxel-addressable tonight — verified name/side joins for the aseg core (thalamus, caudate, putamen, pallidum, amygdala, hippocampus, SN, ventricles, aqueduct, CC, chiasm, insula, cerebellar set) + greedy MNI sphere-sampling (7 mm) for cortex gyri and BA areas. The remaining regions render as always-visible context; the join refines next flight.

## How it was verified
- In-browser (CDP Chrome, worktree served locally): hero render screenshot (full voxel brain — cerebrum, cerebellum below, brainstem descending, subcorticals inside), DISPLAY panel shows only Full-brain + Orientation.
- Thalamus hide: eye on the Thalamus row → button reads "2 hidden" (th-l + th-r), the thalamic voxels vanish from the render, Full-brain restores. Screenshots: `screenshots/brain-vol/volume/01-volume-hero.png`, `04-thalamus-hidden.png`, `05-full-brain-reset.png`.
- 0 page errors on the final state.

## Honest limits
- 50 of 112 regions (whose MNI vote lost the greedy assignment or whose voxels were never sampled) remain always-visible context — hide/show comes to them with the join refinement.
- Ventricle/choroid labels have no eye yet.
- A cut-plane uniform is trivial to add to the shader (cuts are solid by construction) — intentionally NOT in the UI per the CEO's one-view order; it awaits his word.

## The flight itself (honesty ledger)
Two subagent launches died on provider quota walls; the work continued in-session per the standing law. The first build was verified with screenshots, then /tmp was wiped overnight and the uncommitted work was lost — rebuilt the same day from the session record, re-verified, then landed. One self-caught bug class in the join (raw-vs-dense label keys) and one mask-logic bug (a leftover zeroing branch hid the whole volume) — both caught by screenshot-vs-expectation, both fixed, both re-verified.
