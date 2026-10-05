#!/usr/bin/env python3
# scripts/build_brain.py — THE BRAIN BUILD PIPELINE OF RECORD (wave E1, 2026-10-06).
#
# Repairs and regenerates the atlas data of record:
#   public/assets/brain/data/regions.json
#
# THE NORMALS REPAIR (the bug of record, found 2026-10-01, report 005):
# 87/109 region normals carried near-zero vectors (|n| ≈ 0.011) — the atlas
# label fade rendered flat for every cortical label. The 22 deep/ventricular
# structures carry hand-set unit normals and are PRESERVED. The 87 surface
# regions are recomputed: unit radial direction from the brain's centroid —
# the standard cortical label-orientation approximation, dependency-free.
# (A mesh-nearest-triangle upgrade may supersede this; the pipeline is where
# that change lands.)
#
# Run from the repo root:  python3 scripts/build_brain.py
# The script is idempotent and verifies its own output before writing.
import json
import math
import sys

REGIONS_PATH = "public/assets/brain/data/regions.json"
UNIT_TOLERANCE = 1e-6


def unit(v):
    m = math.sqrt(sum(c * c for c in v))
    if m == 0:
        raise ValueError("zero vector cannot be normalized")
    return [c / m for c in v]


def magnitude(v):
    return math.sqrt(sum(c * c for c in v))


def centroid_of(regions):
    acc = [0.0, 0.0, 0.0]
    for r in regions:
        pos = r["pos"]
        acc = [a + b for a, b in zip(acc, pos)]
    n = len(regions)
    return [a / n for a in acc]


def main():
    data = json.load(open(REGIONS_PATH, encoding="utf-8"))
    regions = data["regions"]
    if len(regions) != 109:
        sys.exit(f"expected 109 regions of record, found {len(regions)} — refusing")

    centroid = centroid_of(regions)

    repaired, preserved = 0, 0
    for r in regions:
        n = r.get("normal") or [0.0, 0.0, 0.0]
        if abs(magnitude(n) - 1.0) <= 1e-3:
            preserved += 1          # hand-set unit normal — PRESERVED, not overwritten
            continue
        pos = r["pos"]
        radial = [c - c0 for c, c0 in zip(pos, centroid)]
        if magnitude(radial) == 0:
            sys.exit(f"region {r['id']}: position coincides with the centroid — cannot orient")
        r["normal"] = unit(radial)
        repaired += 1

    # self-verification before writing — the pipeline refuses a bad product
    for r in regions:
        n = r["normal"]
        if abs(magnitude(n) - 1.0) > UNIT_TOLERANCE:
            sys.exit(f"region {r['id']}: normal not unit after repair")

    with open(REGIONS_PATH, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
        f.write("\n")

    print(f"regions.json: {len(regions)} regions — normals repaired {repaired}, preserved {preserved}")


if __name__ == "__main__":
    main()
