// shared/brain/axes.ts — directional classification, DERIVED from MNI
// coordinates (brief §3.1): never hand-maintained, never stored in data.
// Convention (MNI152, the atlas of record's space):
//   x < 0 left · x > 0 right · x = 0 midline
//   y > 0 superior · y < 0 inferior
//   z > 0 anterior (rostral) · z < 0 posterior (caudal)
// Threshold is 0 by the brief's law — a coordinate exactly on the plane
// classifies to the plane (midline), never to a side.
import type { Vec3 } from "../models/brain.ts";

export interface AxisPosition {
  readonly lateral: "left" | "right" | "midline";
  readonly vertical: "superior" | "inferior";
  readonly frontBack: "anterior" | "posterior";
}

export function axisPosition(mni: Vec3): AxisPosition {
  return {
    lateral: mni.x < 0 ? "left" : mni.x > 0 ? "right" : "midline",
    vertical: mni.y >= 0 ? "superior" : "inferior",
    frontBack: mni.z >= 0 ? "anterior" : "posterior",
  };
}
