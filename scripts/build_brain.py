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
# RIGHT-HEMISPHERE EMISSION (wave E2, 2026-10-06):
# regions.json of record was left-dominant — 32 M + 72 L + 5 R rows while the
# GLB of record carries 11 bilateral mesh pairs. Ten deep/insular _R meshes
# were ORPHANS (no region row referenced them; the atlas could never light
# them). This stage emits the mirrored R rows through the pipeline — never a
# hand-edit: pos/mni/normal x are negated, fields copied, the target mesh is
# VERIFIED to exist in brain.glb before emission, and the run is idempotent.
#
# Run from the repo root:  python3 scripts/build_brain.py
# The script is idempotent and verifies its own output before writing.
import json
import math
import struct
import sys

GLB_PATH = "public/assets/brain/models/brain.glb"

# L row id -> the right GLB mesh its mirror binds to (evidence: brain.glb nodes)
RIGHT_EMISSION = {
    "th-l": "Thalamus_R",
    "cd-l": "Caudate_R",
    "pu-l": "Putamen_R",
    "egp-l": "Pallidum_R",
    "hi-l": "Hippocampus_R",
    "amg-l": "Amygdala_R",
    "rn-l": "RedNucleus_R",
    "sn-l": "SubstantiaNigra_R",
    "dt-l": "Dentate_R",
    "ins-l": "Insula_R",
    "cl-l": "Insula_R",   # the claustrum shares the insular mesh, as on the left
}
LEGACY_ROWS = 109          # rows of record before E2 (32 M + 72 L + 5 R)
ROWS_AFTER_E2 = LEGACY_ROWS + len(RIGHT_EMISSION)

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


def glb_mesh_names(path):
    """Parse the GLB's JSON chunk header for node names (no dependencies)."""
    with open(path, "rb") as f:
        f.read(12)  # magic + version + length
        clen, ctype = struct.unpack("<II", f.read(8))
        if ctype != 0x4E4F534A:  # 'JSON'
            sys.exit("brain.glb: first chunk is not JSON — refusing")
        return [n.get("name", "") for n in json.loads(f.read(clen)).get("nodes", [])]


def emit_right_hemisphere(regions):
    """E2: emit the mirrored R rows for every bilateral mesh of record.
    Idempotent — existing R ids are never duplicated; the target mesh must
    exist in the GLB or the pipeline refuses."""
    meshes = set(glb_mesh_names(GLB_PATH))
    by_id = {r["id"]: r for r in regions}
    emitted = 0
    for l_id, mesh in RIGHT_EMISSION.items():
        l = by_id.get(l_id)
        if l is None:
            sys.exit(f"right emission: L counterpart {l_id} missing — refusing")
        if mesh not in meshes:
            sys.exit(f"right emission: mesh {mesh} not in brain.glb — refusing")
        r_id = l_id[:-1] + "r" if l_id.endswith("l") else None
        if r_id is None or r_id in by_id:
            continue  # already emitted — idempotent
        r = json.loads(json.dumps(l))  # deep copy
        r["id"] = r_id
        r["side"] = "R"          # the laterality field itself — geometry alone is not side
        r["node"] = mesh
        r["pos"][0] = -r["pos"][0]
        r["mni"][0] = -r["mni"][0]
        r["normal"][0] = -r["normal"][0]
        regions.append(r)
        by_id[r_id] = r
        emitted += 1
    return emitted


GROUPS_PATH = "shared/brain/region-groups.json"


def mirror_group_membership():
    """E2: the right twin joins every group its left twin belongs to —
    bilateral structures share their functional group memberships of record.
    Idempotent; the file is data of record, edited only here."""
    g = json.load(open(GROUPS_PATH, encoding="utf-8"))
    groups = g if isinstance(g, list) else g.get("groups", [])
    added = 0
    for grp in groups:
        members = grp["members"]
        known = set(members)
        for l_id, mesh in RIGHT_EMISSION.items():
            r_id = l_id[:-1] + "r" if l_id.endswith("l") else None
            if r_id and l_id in known and r_id not in known:
                members.append(r_id)
                known.add(r_id)
                added += 1
    with open(GROUPS_PATH, "w", encoding="utf-8") as f:
        json.dump(g, f, ensure_ascii=False, indent=1)
        f.write("\n")
    return added


def main():
    data = json.load(open(REGIONS_PATH, encoding="utf-8"))
    regions = data["regions"]
    if len(regions) not in (LEGACY_ROWS, ROWS_AFTER_E2):
        sys.exit(f"unexpected region count {len(regions)} — refusing (of record: {LEGACY_ROWS} legacy or {ROWS_AFTER_E2} post-E2)")

    emitted = emit_right_hemisphere(regions)
    if len(regions) != ROWS_AFTER_E2:
        sys.exit(f"post-emission count {len(regions)} != {ROWS_AFTER_E2} — refusing")
    membership = mirror_group_membership()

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

    print(f"regions.json: {len(regions)} regions — right-hemisphere emitted {emitted}, group memberships mirrored {membership}, normals repaired {repaired}, preserved {preserved}")


if __name__ == "__main__":
    main()
