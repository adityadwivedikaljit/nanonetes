#!/usr/bin/env python3
"""gen-volume-density.py — the SMOOTH field behind the 3D stage.

The label volume is 1 mm and binary: marching it directly gives a Minecraft
staircase. This script blurs the tissue mask and downsamples to 128³, so the
shader can find a smooth 0.5 isosurface (and take a smooth normal from it)
while the label texture keeps the crisp parcellation colours.

Output: public/assets/brain/volume/density-128.bin   (128³ uint8, 0..255)
        public/assets/brain/volume/density.json      (dims, blur, source)
"""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
VOL = ROOT / "public" / "assets" / "brain" / "volume"

meta = json.loads((VOL / "volume.json").read_text())
dims = tuple(meta["dims"])  # 256³
raw = np.fromfile(VOL / "labels-u8.lo.bin", dtype=np.uint8)
vol = raw.reshape(dims)

mask = (vol > 0).astype(np.float32)


def box_blur(a: np.ndarray, r: int) -> np.ndarray:
    """separable box blur with edge clamping, via cumulative sums"""
    for axis in range(3):
        n = a.shape[axis]
        pad = [(0, 0)] * 3
        pad[axis] = (r + 1, r)
        p = np.pad(a, pad, mode="edge")
        c = np.cumsum(p, axis=axis, dtype=np.float32)
        sl_hi = [slice(None)] * 3
        sl_lo = [slice(None)] * 3
        sl_hi[axis] = slice(2 * r + 1, 2 * r + 1 + n)
        sl_lo[axis] = slice(0, n)
        a = (c[tuple(sl_hi)] - c[tuple(sl_lo)]) / float(2 * r + 1)
    return a


# a single light box pass: enough to make the field continuous, not enough to
# melt the gyri together
smooth = box_blur(mask, 1)


def interp_axis(a: np.ndarray, axis: int, n: int) -> np.ndarray:
    """linear interpolation along one axis (trilinear = three of these)"""
    m = a.shape[axis]
    pos = np.linspace(0, m - 1, n, dtype=np.float32)
    lo = np.floor(pos).astype(np.int64)
    hi = np.minimum(lo + 1, m - 1)
    w = (pos - lo).astype(np.float32)
    shape = [1, 1, 1]
    shape[axis] = n
    w = w.reshape(shape)
    return np.take(a, lo, axis=axis) * (1 - w) + np.take(a, hi, axis=axis) * w


DS = 160                                  # 1.6 mm/texel: crisp folds, 4 MB
d = interp_axis(interp_axis(interp_axis(smooth, 0, DS), 1, DS), 2, DS)
d = np.clip(d * 255.0, 0, 255).astype(np.uint8)

(VOL / "density-160.bin").write_bytes(d.tobytes())
doc = {
    "generated": "gen-volume-density.py from labels-u8.lo.bin",
    "dims": [160, 160, 160],
    "source": "labels-u8.lo.bin",
    "blur": "2x box r=1 at 256 (≈σ 0.7 mm), block-mean 2x downsample, scaled to u8",
    "covers": "the same box as the label volume (normalised coords are shared)",
}
(VOL / "density.json").write_text(json.dumps(doc, indent=1) + "\n")
print(f"density: {d.shape} -> {VOL / 'density-160.bin'} ({(VOL / 'density-160.bin').stat().st_size} bytes)")
print("occupancy at 0.5:", float(((d / 255.0) > 0.5).mean()))
