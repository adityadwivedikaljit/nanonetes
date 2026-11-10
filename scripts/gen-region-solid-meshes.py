#!/usr/bin/env python3
"""gen-region-solid-meshes.py — PER-REGION SOLID MESHES for the atlas selection
layer (report 101, deliverable 4).

For every region that genuinely has voxels in the voxel brain of record, this
takes that region's OWN voxels out of labels-u8.lo.bin (using volume.json's
`regions` map, so a region gets every label it legitimately owns), marching-
cubes them into a solid surface, decimates it to a render budget, and writes:

  public/assets/brain/volume/regions/<rid>.glb
  public/assets/brain/volume/regions-index.json

FRAME (the contract the stage lane codes against — also written into the index):
the GLB vertices are already in the VOLUME SCENE frame, i.e. exactly what
main.ts's voxToWorld() produces:

    scene = ( (vx - cx)/90 , (vz - cz)/90 , -(vy - cy)/90 )

where v is the voxel index in the 256^3 label grid and c is the bboxVox centre
from volume.json. Units: scene units (1 unit = 90 mm). Origin: the volume box
centre = the world origin. So the stage adds these meshes with an IDENTITY
transform; brain.glb's alignSurfaceToVolume() shift must NOT be applied to
them. No node transform, no Draco, no meshopt: plain glTF 2.0 binary with
POSITION + NORMAL + uint32 indices, one mesh per file.

DECIMATION is vertex clustering (adaptive cell size in voxel units, searched
until the file fits the budget) — reproducible, no external mesher.

Run: corpus/.venv/bin/python scripts/gen-region-solid-meshes.py
"""
from __future__ import annotations

import json
import struct
from pathlib import Path

import numpy as np
from scipy import ndimage
from skimage import measure

ROOT = Path(__file__).resolve().parent.parent
VOL = ROOT / "public" / "assets" / "brain" / "volume"
OUT = VOL / "regions"
DATA = ROOT / "public" / "assets" / "brain" / "data"

MAX_BYTES = 150_000        # per-file budget (target < 150 KB)
TOTAL_BUDGET = 15_000_000  # all regions together
MAX_TRIS = 5_000           # triangle cap per region (file budget)


def write_glb(path: Path, name: str, verts: np.ndarray, idx: np.ndarray,
              normals: np.ndarray) -> int:
    """minimal uncompressed glTF 2.0 binary: POSITION + NORMAL + uint32 indices"""
    pos = verts.astype("<f4").tobytes()
    nor = normals.astype("<f4").tobytes()
    tri = idx.astype("<u4").tobytes()
    body = bytearray()
    views = []
    off = 0
    for buf, target in ((pos, 34962), (nor, 34962), (tri, 34963)):
        while off % 4:
            body += b"\x00"
            off += 1
        views.append({"buffer": 0, "byteOffset": off, "byteLength": len(buf), "target": target})
        body += buf
        off += len(buf)
    gltf = {
        "asset": {"version": "2.0", "generator": "gen-region-solid-meshes.py (nanonetes brain rebuild 101)"},
        "scenes": [{"nodes": [0]}], "scene": 0,
        "nodes": [{"mesh": 0, "name": name}],
        "meshes": [{"name": name, "primitives": [
            {"attributes": {"POSITION": 0, "NORMAL": 1}, "indices": 2, "mode": 4}]}],
        "buffers": [{"byteLength": len(body)}],
        "bufferViews": views,
        "accessors": [
            {"bufferView": 0, "componentType": 5126, "count": int(len(verts)), "type": "VEC3",
             "min": [float(verts[:, i].min()) for i in range(3)],
             "max": [float(verts[:, i].max()) for i in range(3)]},
            {"bufferView": 1, "componentType": 5126, "count": int(len(verts)), "type": "VEC3"},
            {"bufferView": 2, "componentType": 5125, "count": int(idx.size), "type": "SCALAR"},
        ],
    }
    js = json.dumps(gltf, separators=(",", ":")).encode()
    while len(js) % 4:
        js += b" "
    while len(body) % 4:
        body += b"\x00"
    with open(path, "wb") as f:
        f.write(struct.pack("<III", 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(body)))
        f.write(struct.pack("<I", len(js)) + b"JSON" + js)
        f.write(struct.pack("<I", len(body)) + b"BIN\0" + bytes(body))
    return path.stat().st_size


def vertex_normals(v: np.ndarray, f: np.ndarray) -> np.ndarray:
    a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]
    fn = np.cross(b - a, c - a)
    vn = np.zeros_like(v)
    for k in range(3):
        np.add.at(vn, f[:, k], fn)
    ln = np.linalg.norm(vn, axis=1, keepdims=True)
    ln[ln == 0] = 1.0
    return (vn / ln).astype(np.float32)


def decimate_cluster(v: np.ndarray, f: np.ndarray, cell: float):
    """vertex clustering on a cubic lattice of side `cell` (voxel units)"""
    if cell <= 1e-9:
        return v, f
    keys = np.floor(v / cell).astype(np.int64)
    uniq, inv = np.unique(keys, axis=0, return_inverse=True)
    rep = np.zeros((len(uniq), 3))
    cnt = np.zeros(len(uniq))
    np.add.at(rep, inv, v)
    np.add.at(cnt, inv, 1.0)
    rep /= cnt[:, None]
    f2 = inv[f]
    ok = (f2[:, 0] != f2[:, 1]) & (f2[:, 1] != f2[:, 2]) & (f2[:, 0] != f2[:, 2])
    return rep, f2[ok]


def smooth_into_budget(v: np.ndarray, f: np.ndarray, target_tris: int):
    """grow the clustering cell until the triangle count fits the target"""
    if len(f) <= target_tris:
        return v, f, 0.0
    lo, hi = 0.3, 12.0
    best = decimate_cluster(v, f, hi)
    for _ in range(14):
        mid = (lo + hi) / 2
        cv, cf = decimate_cluster(v, f, mid)
        if len(cf) > target_tris:
            lo = mid
        else:
            best = (cv, cf)
            hi = mid
    return best[0], best[1], hi


def main() -> None:
    meta = json.loads((VOL / "volume.json").read_text())
    regions = meta["regions"]
    dims = tuple(meta["dims"])
    vol = np.fromfile(VOL / "labels-u8.lo.bin", dtype=np.uint8).reshape(dims)
    bb = meta["bboxVox"]
    cen = np.array([(bb[i][0] + bb[i][1]) / 2.0 for i in range(3)])
    colours = json.loads((VOL / "parcel-colors.json").read_text())["labels"]
    lut_by_dense = {e["id"]: e for e in meta["lut"]}
    regions_doc = {r["id"]: r for r in json.loads((DATA / "regions.json").read_text())["regions"]}

    OUT.mkdir(parents=True, exist_ok=True)
    for stale in OUT.glob("*.glb"):
        stale.unlink()

    index: dict[str, dict] = {}
    total = 0
    for rid, e in sorted(regions.items()):
        if e["voxels"] == 0:
            continue
        mask = np.isin(vol, e["ids"])
        pts = np.argwhere(mask)
        lo = np.maximum(pts.min(0) - 2, 0)
        hi = np.minimum(pts.max(0) + 3, np.array(dims))
        sub = mask[lo[0]:hi[0], lo[1]:hi[1], lo[2]:hi[2]]
        field = ndimage.gaussian_filter(sub.astype(np.float32), 0.55)
        try:
            v, f, _, _ = measure.marching_cubes(field, 0.5, allow_degenerate=False)
        except (ValueError, RuntimeError):
            print(f"  {rid:10s} SKIP — no isosurface")
            continue
        n_raw = int(len(f))
        # marching_cubes works in the cropped array's index space; the crop
        # started at `lo`, so global voxel coordinate = local + lo
        v = v + lo[None, :]

        # budget: cap triangles, then shrink further if the written file is
        # over MAX_BYTES (the stage lane asked for < 150 KB per region)
        target = MAX_TRIS
        cell = 0.0
        for attempt in range(7):
            cell = smooth_into_budget(v, f, target)[2] if attempt == 0 else max(cell * 1.35, 0.35)
            cv, cf = decimate_cluster(v, f, cell)
            if len(cf) == 0:
                cf = f
                cv = v
            vol6 = float(np.einsum("ij,ij->", cv[cf[:, 0]], np.cross(cv[cf[:, 1]], cv[cf[:, 2]])))
            if vol6 < 0:                  # keep the surface wound outward
                cf = cf[:, ::-1]
            n = vertex_normals(cv, cf)
            scene = np.stack([(cv[:, 0] - cen[0]) / 90.0,
                              (cv[:, 2] - cen[2]) / 90.0,
                              -(cv[:, 1] - cen[1]) / 90.0], axis=1).astype(np.float32)
            size = write_glb(OUT / f"{rid}.glb", rid, scene, cf.reshape(-1), n)
            if size <= MAX_BYTES or target <= 300:
                break
            target = max(300, int(target * 0.62))
        total += size
        c = e["centroid"]
        bc = e["bbox"]
        index[rid] = {
            "glb": f"regions/{rid}.glb",
            "voxels": e["voxels"],
            "ids": e["ids"],
            "tris": int(len(cf)),
            "vertices": int(len(cv)),
            "bytes": int(size),
            "decimateCellVox": round(float(cell), 3),
            "trisBeforeDecimation": n_raw,
            "color": colours.get(str(e["ids"][0]), {}).get("hex", "#B8B8B0"),
            "lobe": regions_doc.get(rid, {}).get("lobe", ""),
            "name": regions_doc.get(rid, {}).get("name", rid),
            "approx": e.get("approx", False),
            "meshBbox": [[round(float(scene[:, i].min()), 5), round(float(scene[:, i].max()), 5)]
                         for i in range(3)],
            "centroid": [round(float((c[0] - cen[0]) / 90), 5),
                         round(float((c[2] - cen[2]) / 90), 5),
                         round(float(-(c[1] - cen[1]) / 90), 5)],
            "bbox": [[round(float((bc[0][0] - cen[0]) / 90), 5), round(float((bc[0][1] - cen[0]) / 90), 5)],
                     [round(float((bc[2][0] - cen[2]) / 90), 5), round(float((bc[2][1] - cen[2]) / 90), 5)],
                     [round(float(-(bc[1][1] - cen[1]) / 90), 5), round(float(-(bc[1][0] - cen[1]) / 90), 5)]],
            "centroidVox": c,
            "bboxVox": bc,
        }
        print(f"  {rid:10s} {e['voxels']:6,d} vox  {n_raw:6,d} -> {len(cf):6,d} tris  "
              f"{len(cv):5,d} verts  {size / 1024:6.1f} KB")

    doc = {
        "generated": "gen-region-solid-meshes.py — per-region solid meshes for the selection layer (report 101)",
        "source": "public/assets/brain/volume/labels-u8.lo.bin + volume.json regions map",
        "regionIdNote": "ids = the LUT dense ids this region owns (a label may be shared with other regions). Use these, NOT lut[].regionId, for hide/show masks: lut[].regionId is only the exact primary owner and is null-secondary for 32 approximated regions.",
        "bboxSemantics": "bbox = the region's VOXEL bbox in scene units; meshBbox = the decimated surface's own extent (a fraction of a voxel smaller)",
        "frame": "volume-scene-mm90",
        "frameFormula": "X=(vx-cx)/90, Y=(vz-cz)/90, Z=-(vy-cy)/90 with c = voxelBoxCentre; vertices are ALREADY in this frame",
        "units": "scene units (1 unit = 90 mm); X=RAS_x, Y=RAS_z, Z=-RAS_y",
        "voxelBoxCentre": [round(float(x), 2) for x in cen],
        "compression": "none — plain glTF 2.0 binary, POSITION+NORMAL+uint32 indices, identity node",
        "regions": index,
        "totals": {"regions": len(index), "bytes": int(total), "tris": int(sum(v["tris"] for v in index.values())),
                   "maxBytes": int(max(v["bytes"] for v in index.values())) if index else 0},
    }
    (VOL / "regions-index.json").write_text(json.dumps(doc, indent=1) + "\n")
    doc.pop("regions")
    print(f"\nwrote {len(index)} region GLBs, {total / 1e6:.2f} MB total "
          f"(max {doc['totals']['maxBytes'] / 1024:.1f} KB), {doc['totals']['tris']:,} tris")
    print("wrote regions-index.json")


if __name__ == "__main__":
    main()