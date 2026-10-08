# Superior frontal sulcus (sfs-l) — the downloaded evidence of record

*Processed ALPHABETICALLY (position 96 of 110) by
`scripts/fetch_region_evidence.py` from the corpora of record: Neurosynth
v7 (14,371 studies, every reported peak) and NeuroQuery v1 (140k studies).
ROI law: a study touches Superior frontal sulcus when ≥1 of its reported MNI peaks falls
within 10 mm of the region's coordinate of record (-24, 22, 42).*

- **Studies touching this region: 706** (Neurosynth) · 723 (NeuroQuery)
- **Peaks inside the region: 902**
- **Decoded cognitive profile: 702 candidate modulator terms**
- **Co-activated anchored regions: 109**

## Contents
- `nimare/` — a ready-to-load NiMare Dataset:
  `convert_neurosynth_to_dataset("nimare/coordinates.tsv", "nimare/metadata.tsv",
      annotations_files={"features": "nimare/data-vocab-terms_source-abstract_type-tfidf_features.npz", "vocabulary": "nimare/vocab-terms_vocabulary.txt"})`
- `neurosynth/studies.tsv` — every study (title/authors/year/journal/DOI)
- `neurosynth/coactivation.tsv` — every other anchored region these studies hit
- `neurosynth/decoded_terms.tsv` — the region's cognitive profile, top 250
- `neuroquery/studies.tsv` — the NeuroQuery same-region studies

The raw abstract text is not part of the distributed corpora; the term-weight
vectors ARE what Neurosynth/NeuroQuery distribute of each study's abstract,
and every study carries its DOI/title for full retrieval.
