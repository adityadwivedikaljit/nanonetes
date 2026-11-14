#!/usr/bin/env python3
"""region_label_map.py — Mai region (context/regions.json) → volumetric label keys.

Emits public/assets/brain/context/region_label_map.json.
Keys reference public/assets/brain/solids/<key>.bin:
  - cortical: Destrieux slugs from aparc.a2009s annot, suffix -l / -r
  - subcortical: aseg-<name>-l / -r / (midline, no suffix)
Every entry is honest: approx=true marks a neighboring-patch approximation,
keys=[] means the volumetric atlas has no counterpart (point-only view).
Run: python3 scripts/region_label_map.py
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "assets" / "brain" / "context" / "region_label_map.json"


def cortical(slug, side, approx=False, note=""):
    sides = "lr" if side == "M" else side.lower()
    return {
        "keys": [f"{slug}-{s}" for s in sides],
        "approx": approx,
        "note": note,
    }


def aseg(name, side, approx=False, note=""):
    if side == "M":
        keys = [f"aseg-{name}"]
    else:
        keys = [f"aseg-{name}-{side.lower()}"]
    return {"keys": keys, "approx": approx, "note": note}


# id → (builder call). Notes state the anatomical relationship, plainly.
M = {}
M["fp-m"] = cortical("g-front-sup", "M", True,
    "Destrieux has no frontal-pole patch; approximated by the anterior superior frontal gyri.")
M["sfg-l"] = cortical("g-front-sup", "L")
M["mfg-l"] = cortical("g-front-middle", "L")
M["ifgop-l"] = cortical("g-front-inf-opercular", "L")
M["ifgtr-l"] = cortical("g-front-inf-triangul", "L")
M["ifgor-l"] = cortical("g-front-inf-orbital", "L")
M["prg-l"] = cortical("g-precentral", "L")
M["prg-r"] = cortical("g-precentral", "R",
    True, "Mai marks the face/tongue subregion; the solid is the whole right precentral gyrus.")
M["pcl-m"] = cortical("g-and-s-paracentral", "M")
M["sma-m"] = cortical("g-front-sup", "M", True,
    "Destrieux has no dedicated SMA parcel; approximated by the bilateral superior frontal gyri (which include the medial SMA bank).")
M["ofg-l"] = cortical("g-orbital", "L",
    True, "Orbital gyri complex reduced to the Destrieux orbital gyrus patch.")
M["sg-l"] = cortical("g-rectus", "L")
M["fmg-l"] = cortical("g-and-s-frontomargin", "L")
M["olfs-l"] = cortical("s-orbital-med-olfact", "L")
M["sfs-l"] = cortical("s-front-sup", "L")
M["ifs-l"] = cortical("s-front-inf", "L")
M["ce-l"] = cortical("s-central", "L")
M["pog-l"] = cortical("g-postcentral", "L")
M["spl-l"] = cortical("g-parietal-sup", "L")
M["pcun-m"] = cortical("g-precuneus", "M")
M["smg-l"] = cortical("g-pariet-inf-supramar", "L")
M["ang-l"] = cortical("g-pariet-inf-angular", "L")
M["ipocs-l"] = cortical("s-postcentral", "L")
M["ips-l"] = cortical("s-intrapariet-and-p-trans", "L")
M["pos-m"] = cortical("s-parieto-occipital", "M")
M["tp-l"] = cortical("pole-temporal", "L")
M["stg-l"] = cortical("g-temp-sup-lateral", "L")
M["sts-l"] = cortical("s-temporal-sup", "L")
M["mtg-l"] = cortical("g-temporal-middle", "L")
M["itg-l"] = cortical("g-temporal-inf", "L")
M["ttg-l"] = cortical("g-temp-sup-g-t-transv", "L")
M["pte-l"] = cortical("g-temp-sup-plan-tempo", "L")
M["ppo-l"] = cortical("g-temp-sup-plan-polar", "L")
M["fug-l"] = cortical("g-oc-temp-lat-fusifor", "L")
M["phg-l"] = cortical("g-oc-temp-med-parahip", "L")
M["ec-l"] = cortical("g-oc-temp-med-parahip", "L", True,
    "Entorhinal cortex = anterior parahippocampal patch in this atlas.")
M["un-l"] = cortical("g-oc-temp-med-parahip", "L", True,
    "Uncus is the anteromedial hook of the parahippocampal gyrus; shown as that patch.")
M["its-l"] = cortical("s-temporal-inf", "L")
M["cos-l"] = cortical("s-collat-transv-ant", "L")
M["cos-l"]["keys"] += ["s-collat-transv-post-l"]
M["rhs-l"] = cortical("s-collat-transv-ant", "L", True,
    "Rhinal sulcus ≈ the anterior end of the collateral sulcus in Destrieux.")
M["ocp-m"] = cortical("pole-occipital", "M")
M["cun-m"] = cortical("g-cuneus", "M")
M["lgg-m"] = cortical("g-oc-temp-med-lingual", "M")
M["sog-l"] = cortical("g-occipital-sup", "L")
M["mog-l"] = cortical("g-occipital-middle", "L")
M["iog-l"] = cortical("g-and-s-occipital-inf", "L")
M["cs-m"] = cortical("s-calcarine", "M")
M["tos-l"] = cortical("s-oc-sup-and-transversal", "L")
M["cg-m"] = cortical("g-and-s-cingul-ant", "M")
M["cg-m-2"] = {
    "keys": ["g-cingul-post-dorsal-l", "g-cingul-post-dorsal-r",
             "g-cingul-post-ventral-l", "g-cingul-post-ventral-r"],
    "approx": False, "note": "",
}
M["icg-m"] = cortical("g-cingul-post-ventral", "M", True,
    "Isthmus = the most ventral posterior cingulate band in this atlas.")
M["ptg-m"] = cortical("g-subcallosal", "M", True,
    "Paraterminal gyrus ≈ the subcallosal patch just anterior to it.")
M["scg-m"] = cortical("g-subcallosal", "M")
M["pcg-m"] = cortical("g-and-s-cingul-mid-ant", "M", True,
    "Paracingulate runs dorsal to the cingulate; shown as the mid-anterior cingulate patch.")
M["hf-l"] = aseg("hippocampus", "L", True,
    "The fissure hugs the hippocampus; no separate cortical patch exists — hippocampal volume shown.")
M["ins-l"] = {
    "keys": ["g-insular-short-l", "g-ins-lg-and-s-cent-ins-l"],
    "approx": False, "note": "",
}
M["lf-l"] = {
    "keys": ["lat-fis-ant-horizont-l", "lat-fis-ant-vertical-l", "lat-fis-post-l"],
    "approx": False, "note": "",
}
M["cis-l"] = {
    "keys": ["s-circular-insula-ant-l", "s-circular-insula-inf-l", "s-circular-insula-sup-l"],
    "approx": False, "note": "",
}
# BA fields → parent gyral patches
M["ba4-r"] = cortical("g-precentral", "R")
M["ba6-l"] = cortical("g-precentral", "L", True,
    "BA 6 spans premotor cortex: precentral gyrus and posterior SFG; shown as precentral+SFG.")
M["ba6-l"]["keys"] += ["g-front-sup-l"]
M["ba8-l"] = cortical("g-front-middle", "L", True,
    "Frontal eye field sits at the middle-frontal/precentral junction; shown as those patches.")
M["ba8-l"]["keys"] += ["g-precentral-l"]
M["ba9-l"] = cortical("g-front-middle", "L", True,
    "DLPFC spans middle and superior frontal gyri.")
M["ba9-l"]["keys"] += ["g-front-sup-l"]
M["ba10-l"] = cortical("g-front-sup", "L", True,
    "Frontopolar cortex = the anterior poles of SFG and MFG in this atlas.")
M["ba10-l"]["keys"] += ["g-front-middle-l"]
M["ba11-l"] = {
    "keys": ["g-orbital-l", "g-front-inf-orbital-l", "g-rectus-l"],
    "approx": True, "note": "Orbitofrontal BA 11 shown as the orbital complex.",
}
M["ba44-l"] = cortical("g-front-inf-opercular", "L")
M["ba45-l"] = cortical("g-front-inf-triangul", "L")
M["ba1-r"] = cortical("g-postcentral", "R")
M["ba17-m"] = cortical("s-calcarine", "M", True,
    "V1 banks the calcarine sulcus; shown as the calcarine patch (plus cuneus/lingual walls).")
M["ba17-m"]["keys"] += ["g-cuneus-l", "g-cuneus-r", "g-oc-temp-med-lingual-l", "g-oc-temp-med-lingual-r"]
M["ba18-m"] = {
    "keys": ["g-cuneus-l", "g-cuneus-r", "g-oc-temp-med-lingual-l",
             "g-oc-temp-med-lingual-r", "g-occipital-middle-l", "g-occipital-middle-r"],
    "approx": True, "note": "Visual association cortex spread across cuneus, lingual and middle occipital patches.",
}
M["ba20-l"] = cortical("g-temporal-inf", "L")
M["ba21-l"] = cortical("g-temporal-middle", "L")
M["ba22-l"] = cortical("g-temp-sup-lateral", "L")
M["ba37-l"] = {
    "keys": ["g-oc-temp-lat-fusifor-l", "g-temporal-inf-l", "g-temporal-middle-l"],
    "approx": True, "note": "Occipitotemporal BA 37 spans fusiform and posterior IT/MTG.",
}
M["ba39-l"] = cortical("g-pariet-inf-angular", "L")
M["ba40-l"] = cortical("g-pariet-inf-supramar", "L")
M["ba41-l"] = {
    "keys": ["g-temp-sup-g-t-transv-l", "g-temp-sup-plan-polar-l", "g-temp-sup-plan-tempo-l"],
    "approx": True, "note": "Auditory core+belt: transverse temporal gyri plus the flanking plana.",
}
M["ba24-m"] = cortical("g-and-s-cingul-ant", "M", True,
    "ACC shown as the anterior + mid-anterior cingulate patches.")
M["ba24-m"]["keys"] += ["g-and-s-cingul-mid-ant-l", "g-and-s-cingul-mid-ant-r"]
M["ba25-m"] = cortical("g-subcallosal", "M", True,
    "Subgenual cingulate ≈ subcallosal patch.")
M["ba28-l"] = cortical("g-oc-temp-med-parahip", "L", True,
    "Entorhinal BA 28 = anterior parahippocampal patch.")
M["ba23-m"] = {
    "keys": ["g-cingul-post-dorsal-l", "g-cingul-post-dorsal-r",
             "g-cingul-post-ventral-l", "g-cingul-post-ventral-r"],
    "approx": False, "note": "",
}
M["cd-l"] = aseg("caudate", "L")
M["pu-l"] = aseg("putamen", "L")
M["egp-l"] = aseg("pallidum", "L", True,
    "Mai separates external/internal segments; aseg pallidum is the whole nucleus.")
M["th-l"] = aseg("thalamus-proper", "L")
M["hi-l"] = aseg("hippocampus", "L")
M["amg-l"] = aseg("amygdala", "L")
M["cl-l"] = {"keys": [], "approx": True,
    "note": "Claustrum is a thin sheet in the external/extreme capsule corridor between lateral putamen and insular cortex; extracted volumetrically from that corridor."}
M["rn-l"] = {"keys": [], "approx": False,
    "note": "Red nucleus is not segmented in the volumetric atlas. Point view only."}
M["sn-l"] = {"keys": [], "approx": False,
    "note": "Substantia nigra is not segmented in the volumetric atlas. Point view only."}
M["dt-l"] = {"keys": [], "approx": False,
    "note": "Dentate nucleus is inside the cerebellar white matter, below atlas resolution. Point view only."}
M["lv-l"] = aseg("lateral-ventricle", "L")
M["3v-m"] = aseg("third-ventricle", "M")
M["aq-m"] = aseg("brain-stem", "M", True,
    "The aqueduct runs inside the midbrain; the whole brainstem volume shown faintly.")
M["4v-m"] = aseg("fourth-ventricle", "M")
M["cc-m"] = {"keys": [], "approx": False,
    "note": "The corpus callosum is not isolated from cerebral white matter in this atlas. Point view only."}
M["fx-m"] = {"keys": [], "approx": False,
    "note": "The fornix is below volumetric atlas resolution. Point view only."}
M["mb-l"] = {"keys": [], "approx": False,
    "note": "Mammillary body is a few voxels wide — not segmented. Point view only."}
M["ob-l"] = {"keys": [], "approx": False,
    "note": "Olfactory bulb/tract is not part of the volumetric atlas. Point view only."}
M["och-m"] = {"keys": [], "approx": False,
    "note": "Optic chiasm is not segmented in the volumetric atlas. Point view only."}
M["pit-m"] = {"keys": [], "approx": False,
    "note": "Pituitary is outside the cerebrum and not segmented here. Point view only."}
M["ep-m"] = {"keys": [], "approx": False,
    "note": "Pineal gland is not segmented in the volumetric atlas. Point view only."}
M["ch-l"] = aseg("cerebellum-cortex", "L")
M["ver-m"] = aseg("cerebellum-cortex", "M", True,
    "The vermis is the midline strip of cerebellar cortex; shown as both hemispheres' cortex.")
M["to-l"] = aseg("cerebellum-cortex", "L", True,
    "The tonsil is a inferior cerebellar subregion; whole left cerebellar cortex shown.")
M["mb-mes-m"] = aseg("brain-stem", "M", True,
    "Midbrain shown as the whole brainstem volume.")
M["pons-m"] = aseg("brain-stem", "M", True,
    "Pons shown as the whole brainstem volume.")
M["md-m"] = aseg("brain-stem", "M", True,
    "Medulla shown as the whole brainstem volume.")
M["sc-r"] = aseg("brain-stem", "R", True,
    "Superior colliculus (dorsal midbrain) not segmented; whole brainstem shown.")
M["ic-r"] = aseg("brain-stem", "R", True,
    "Inferior colliculus (dorsal midbrain) not segmented; whole brainstem shown.")
M["th-r"] = aseg("thalamus-proper", "R")
M["cd-r"] = aseg("caudate", "R")
M["pu-r"] = aseg("putamen", "R")
M["egp-r"] = aseg("pallidum", "R", True,
    "Mai separates external/internal segments; aseg pallidum is the whole nucleus.")
M["hi-r"] = aseg("hippocampus", "R")
M["amg-r"] = aseg("amygdala", "R")
M["rn-r"] = {"keys": [], "approx": False,
    "note": "Red nucleus is not segmented in the volumetric atlas. Point view only."}
M["sn-r"] = {"keys": [], "approx": False,
    "note": "Substantia nigra is not segmented in the volumetric atlas. Point view only."}
M["dt-r"] = {"keys": [], "approx": False,
    "note": "Dentate nucleus is below atlas resolution. Point view only."}
M["ins-r"] = {
    "keys": ["g-insular-short-r", "g-ins-lg-and-s-cent-ins-r"],
    "approx": False, "note": "",
}
M["cl-r"] = {"keys": [], "approx": True,
    "note": "Claustrum is a thin sheet in the external/extreme capsule corridor between lateral putamen and insular cortex; extracted volumetrically from that corridor."}

# sanity: cover every region in regions.json
regions = json.load(open(ROOT / "public" / "assets" / "brain" / "context" / "regions.json"))["regions"]
missing = [r["id"] for r in regions if r["id"] not in M]
extra = [k for k in M if k not in {r["id"] for r in regions}]
if missing or extra:
    raise SystemExit(f"MAP MISMATCH missing={missing} extra={extra}")

blob = {
    "generated": "region_label_map.py — Mai→volumetric binding (2026-10-21)",
    "approxCount": sum(1 for v in M.values() if v["approx"]),
    "emptyCount": sum(1 for v in M.values() if not v["keys"]),
    "map": M,
}
OUT.write_text(json.dumps(blob, indent=1) + "\n")
n_cortical = sum(1 for v in M.values() if any(k.startswith(("g-", "s-", "lat-", "pole-", "medial")) for k in v["keys"]))
n_aseg = sum(1 for v in M.values() if any(k.startswith("aseg-") for k in v["keys"]))
print(f"WROTE {OUT} — {len(M)} regions | {n_cortical} cortical-bound | {n_aseg} aseg-bound | "
      f"{blob['approxCount']} approx | {blob['emptyCount']} point-only")
