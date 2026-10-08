#!/home/kaljit/dev/workspace/nanonetes/corpus/.venv/bin/python
# scripts/fetch_region_evidence.py — THE DOWNLOAD (CEO order 2026-10-08).
#
# Slices the Neurosynth v7 corpus (all studies, all peaks) and the NeuroQuery
# v1 corpus PER BRAIN REGION, alphabetically by region name, into each
# region's OWN class folder under packages/mindlink/regions/<Region>/:
#
#   nimare/       — a READY-TO-LOAD NiMare Dataset (coordinates + metadata +
#                   tfidf features restricted to the region's studies)
#   neurosynth/   — studies.tsv (the literature of record for the region),
#                   coactivation.tsv (every OTHER anchored region those
#                   studies' peaks hit — what else they modulate),
#                   decoded_terms.tsv + decoded_topics.tsv (the region's
#                   cognitive profile — candidate modulators/instruments)
#   neuroquery/   — the same-region studies from the NeuroQuery corpus
#
# ROI law: a study "touches" a region when ≥1 of its reported peaks falls
# within a 10 mm sphere of the region's MNI coordinate of record.
#
# Run: corpus/.venv/bin/python scripts/fetch_region_evidence.py [--limit N]
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd
import scipy.sparse as sp

ROOT = Path(__file__).resolve().parent.parent
NS = ROOT / "corpus" / "neurosynth" / "repo"
NQ = ROOT / "corpus" / "neuroquery" / "repo" / "data"
VERSION = "7"
ROI_MM = 10.0

log = lambda *a: print(*a, flush=True)

log("loading Neurosynth v7 corpus of record ...")
coords = pd.read_csv(NS / f"data-neurosynth_version-{VERSION}_coordinates.tsv.gz", sep="\t", dtype={"id": str})
meta = pd.read_csv(NS / f"data-neurosynth_version-{VERSION}_metadata.tsv.gz", sep="\t", dtype={"id": str, "doi": str})
terms = sp.load_npz(NS / f"data-neurosynth_version-{VERSION}_vocab-terms_source-abstract_type-tfidf_features.npz").tocsr()
terms_vocab = (NS / f"data-neurosynth_version-{VERSION}_vocab-terms_vocabulary.txt").read_text().splitlines()
topics = sp.load_npz(NS / f"data-neurosynth_version-{VERSION}_vocab-LDA200_source-abstract_type-weight_features.npz").tocsr()
topics_vocab = (NS / f"data-neurosynth_version-{VERSION}_vocab-LDA200_vocabulary.txt").read_text().splitlines()
log(f"  studies: {len(meta)} | peaks: {len(coords)} | terms: {terms.shape[1]} | topics: {topics.shape[1]}")

# feature rows align with metadata order (the NiMare dataset layout of record)
meta = meta.reset_index(drop=True)
sid_row = pd.Series(meta.index, index=meta["id"].values)

log("loading NeuroQuery v1 corpus ...")
nq_coords = pd.read_csv(NQ / "data-neuroquery_version-1_coordinates.tsv.gz", sep="\t", dtype={"id": str})
nq_meta = pd.read_csv(NQ / "data-neuroquery_version-1_metadata.tsv.gz", sep="\t", dtype={"id": str, "doi": str})
log(f"  neuroquery studies: {len(nq_meta)} | peaks: {len(nq_coords)}")

manifest = json.loads((ROOT / "corpus" / "regions_manifest.json").read_text())["regions"]
log(f"regions of record: {len(manifest)} — processing ALPHABETICALLY\n")

# anchored-region centers for the coactivation map (unique ids)
centers = np.array([r["mni"] for r in manifest], dtype=float)
center_ids = [r["id"] for r in manifest]
center_names = [f"{r['name']} ({r['id']})" for r in manifest]

limit = None
if "--limit" in sys.argv:
    limit = int(sys.argv[sys.argv.index("--limit") + 1])

evidence = []
for idx, reg in enumerate(manifest):
    if limit is not None and idx >= limit:
        break
    name, rid, folder = reg["name"], reg["id"], reg["folder"]
    c = np.array(reg["mni"], dtype=float)
    rdir = ROOT / "packages" / "mindlink" / "regions" / folder
    (rdir / "nimare").mkdir(exist_ok=True)
    (rdir / "neurosynth").mkdir(exist_ok=True)
    (rdir / "neuroquery").mkdir(exist_ok=True)

    peaks_xyz = coords[["x", "y", "z"]].to_numpy(dtype=float)
    in_roi = np.linalg.norm(peaks_xyz - c, axis=1) <= ROI_MM
    roi = coords[in_roi]
    study_ids = roi["id"].astype(str).unique()
    n_studies = len(study_ids)

    if n_studies:
        rows = sid_row.loc[sid_row.index.intersection(study_ids)].to_numpy()
        rows = np.sort(rows)
        sel_meta = meta.iloc[rows]
        sel_peaks = roi[roi["id"].isin(sel_meta["id"])]

        # ── nimare/ : the ready-to-load dataset (NiMare converter-native shape) ──
        sel_peaks[["id", "x", "y", "z"]].to_csv(rdir / "nimare" / "coordinates.tsv", sep="\t", index=False)
        sel_meta.to_csv(rdir / "nimare" / "metadata.tsv", sep="\t", index=False)
        sp.save_npz(rdir / "nimare" / "data-vocab-terms_source-abstract_type-tfidf_features.npz", terms[rows])
        (rdir / "nimare" / "vocab-terms_vocabulary.txt").write_text("\n".join(terms_vocab) + "\n")

        # ── neurosynth/ : studies, coactivation, decoded profiles ──
        counts = sel_peaks.groupby("id").size()
        pd.DataFrame({
            "study_id": sel_meta["id"].values,
            "title": sel_meta["title"].values,
            "authors": sel_meta["authors"].values,
            "year": sel_meta["year"].values,
            "journal": sel_meta["journal"].values,
            "doi": sel_meta["doi"].values,
            "peaks_in_region": sel_meta["id"].map(counts).fillna(0).astype(int).values,
        }).to_csv(rdir / "neurosynth" / "studies.tsv", sep="\t", index=False)

        # every OTHER anchored region the ROI studies' peaks hit
        others = coords[coords["id"].isin(sel_meta["id"])]
        oxyz = others[["x", "y", "z"]].to_numpy(dtype=float)
        d = np.linalg.norm(oxyz[:, None, :] - centers[None, :, :], axis=2) <= ROI_MM
        hit_counts = d.sum(axis=0).astype(int)
        coact = pd.DataFrame({"region": center_ids, "region_name": center_names, "coactivations": hit_counts})
        coact = coact[(coact["region"] != rid) & (coact["coactivations"] > 0)].sort_values("coactivations", ascending=False)
        coact.to_csv(rdir / "neurosynth" / "coactivation.tsv", sep="\t", index=False)

        # decoded cognitive profile: ROI studies' mean feature weight vs global mean
        glob = np.asarray(terms.mean(axis=0)).ravel()
        loc = np.asarray(terms[rows].mean(axis=0)).ravel()
        assoc = loc - glob
        order = np.argsort(assoc)[::-1][:250]
        pd.DataFrame({
            "rank": np.arange(1, len(order) + 1),
            "term": [terms_vocab[i] for i in order],
            "association": assoc[order].round(6),
            "mean_weight_in_region": loc[order].round(6),
        }).to_csv(rdir / "neurosynth" / "decoded_terms.tsv", sep="\t", index=False)

        tglob = np.asarray(topics.mean(axis=0)).ravel()
        tloc = np.asarray(topics[rows].mean(axis=0)).ravel()
        torder = np.argsort(tloc - tglob)[::-1][:50]
        pd.DataFrame({
            "rank": np.arange(1, len(torder) + 1),
            "topic": [f"LDA{i:03d}" for i in torder],
            "top_words": [" ".join(topics_vocab[j].split()[:1]) if False else topics_vocab[j] for j in torder],
            "mean_weight_in_region": tloc[torder].round(6),
        }).to_csv(rdir / "neurosynth" / "decoded_topics.tsv", sep="\t", index=False)
    else:
        for rel in ["nimare/coordinates.tsv", "nimare/metadata.tsv", "neurosynth/studies.tsv",
                    "neurosynth/coactivation.tsv", "neurosynth/decoded_terms.tsv", "neurosynth/decoded_topics.tsv"]:
            (rdir / rel).write_text("")
        rows = np.array([], dtype=int)
        sel_meta = meta.iloc[rows]
        coact = pd.DataFrame(columns=["region", "region_name", "coactivations"])
        assoc = np.zeros(len(terms_vocab))

    # ── neuroquery/ : the same ROI on the NeuroQuery corpus ──
    nq_xyz = nq_coords[["x", "y", "z"]].to_numpy(dtype=float)
    nq_in = np.linalg.norm(nq_xyz - c, axis=1) <= ROI_MM
    nq_studies = nq_coords[nq_in]["id"].unique()
    nq_sel = nq_meta[nq_meta["id"].isin(nq_studies)]
    nq_sel.to_csv(rdir / "neuroquery" / "studies.tsv", sep="\t", index=False)

    top_terms = []
    if n_studies:
        top_terms = [{"term": terms_vocab[i], "association": round(float(assoc[i]), 4)} for i in np.argsort(assoc)[::-1][:12]]
    n_candidates = int((assoc > 0.05 * (assoc.max() if n_studies else 1)).sum())
    readme = f"""# {name} ({rid}) — the downloaded evidence of record

*Processed ALPHABETICALLY (position {idx + 1} of {len(manifest)}) by
`scripts/fetch_region_evidence.py` from the corpora of record: Neurosynth
v7 (14,371 studies, every reported peak) and NeuroQuery v1 (140k studies).
ROI law: a study touches {name} when ≥1 of its reported MNI peaks falls
within {ROI_MM:.0f} mm of the region's coordinate of record ({reg['mni'][0]}, {reg['mni'][1]}, {reg['mni'][2]}).*

- **Studies touching this region: {n_studies}** (Neurosynth) · {len(nq_sel)} (NeuroQuery)
- **Peaks inside the region: {len(roi) if n_studies else 0}**
- **Decoded cognitive profile: {n_candidates} candidate modulator terms**
- **Co-activated anchored regions: {len(coact)}**

## Contents
- `nimare/` — a ready-to-load NiMare Dataset:
  `convert_neurosynth_to_dataset("nimare/coordinates.tsv", "nimare/metadata.tsv",
      annotations_files={{"features": "nimare/data-vocab-terms_source-abstract_type-tfidf_features.npz", "vocabulary": "nimare/vocab-terms_vocabulary.txt"}})`
- `neurosynth/studies.tsv` — every study (title/authors/year/journal/DOI)
- `neurosynth/coactivation.tsv` — every other anchored region these studies hit
- `neurosynth/decoded_terms.tsv` — the region's cognitive profile, top 250
- `neuroquery/studies.tsv` — the NeuroQuery same-region studies

The raw abstract text is not part of the distributed corpora; the term-weight
vectors ARE what Neurosynth/NeuroQuery distribute of each study's abstract,
and every study carries its DOI/title for full retrieval.
"""
    (rdir / "README.md").write_text(readme)

    evidence.append({
        "id": rid, "name": name, "folder": folder, "lobe": reg["lobe"],
        "studies": int(n_studies), "peaks": int(len(roi)) if n_studies else 0,
        "neuroqueryStudies": int(len(nq_sel)),
        "coactivatingRegions": int(len(coact)),
        "candidateModulators": n_candidates,
        "topTerms": top_terms,
    })
    log(f"[{idx + 1:3d}/{len(manifest)}] {name} ({rid}) — studies {n_studies} · peaks {len(roi) if n_studies else 0} · terms {n_candidates} · coactive {len(coact)}")

out = {
    "generated": "fetch_region_evidence.py (CEO order 2026-10-08 — THE DOWNLOAD, alphabetical campaign)",
    "corpus": {"neurosynth": f"v{VERSION} — 14,371 studies, all reported peaks, terms+LDA200 features", "neuroquery": "v1 — 140k studies"},
    "roiLaw": "≥1 reported MNI peak within 10 mm of the region coordinate of record",
    "regions": evidence,
}
(ROOT / "public" / "assets" / "brain" / "data" / "evidence.json").write_text(json.dumps(out, indent=1) + "\n")
log(f"\nevidence.json written — {len(evidence)} regions")
