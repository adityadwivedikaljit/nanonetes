#!/usr/bin/env python3
"""gen-brain-volume.py — THE VOXEL BRAIN OF RECORD (rewritten 2026-11-10).

Reads FreeSurfer aparc.a2009s+aseg.mgz (the Destrieux a2009s cortical
parcellation PLUS the aseg subcortical structures, plus the CC_* callosal
subsegments), REORDERS the grid into RAS (the scene of record), and writes the
compact volume assets the viewer raymarches:

  public/assets/brain/volume/labels-u8.lo.bin   u8 dense label id, X-major
  public/assets/brain/volume/volume.json        dims, bbox, LUT, regions

WHAT WAS WRONG IN THE PREVIOUS GENERATION (report 101):
  * the LUT named 155/191 labels "Structure NNNNN" — the a2009s name table was
    simply never filled in;
  * the region join was greedy MNI-sphere voting, which put sfg-l on the
    superior frontal SULCUS (11155), its-l on the inferior temporal GYRUS
    (11137) and pu-l on the MEDIAL WALL (11142). 54/120 regions had voxels.

WHAT REPLACES IT:
  1. NAME TABLE — FREESURFER_COLOR_LUT below is FreeSurfer's own
     FreeSurferColorLUT.txt content for aseg 1-99, Fornix 250, the
     corpus-callosum subsegments 251-255 and the Destrieux a2009s parcels
     11101-11175 (lh) / 12101-12175 (rh), reproduced verbatim. No
     "Structure NNNNN" can survive: any src id without a canonical name is a
     hard error.
  2. REGION JOIN — public/assets/brain/context/region_label_map.json (the
     hand-audited Mai -> volumetric binding) resolved through the *label id
     recorded in each public/assets/brain/solids/<key>.solid.json*, which is
     the label the mask was actually cut from. No spatial voting anywhere.
     One region may own several labels; the LUT's `regionId` is the primary
     (non-approximate) owner and every owner is listed in `regions`.
  3. PROTECTED TISSUE — white matter, medial wall, ventricles and CSF labels
     are never bound to a cortical region (see PROTECTED). This drops sma-m,
     whose only audited key is the medial wall; see report 101.
  4. MESH-ONLY STRUCTURES — structures with no volumetric counterpart but a
     real mesh in public/assets/brain/models/brain.glb (red nucleus,
     substantia nigra, dentate, fornix, mammillary bodies, olfactory system,
     pituitary, pineal) are SOLID-VOXELIZED into the same 256^3 grid under
     synthetic src ids (SYNTHETIC_BASE = 90001; outside every FreeSurfer
     range). brain.glb is EXT_meshopt_compression-compressed, so it is decoded
     first by scripts/decode-brain-glb-meshes.mjs (Deno + the vendored
     meshoptimizer wasm); this script runs it automatically when needed.
     Two of the "15 missing" regions turn out to be segmented after all and
     are bound to their REAL aseg labels instead: cc-m (251-255) and och-m
     (85, Optic-Chiasm).

Run: corpus/.venv/bin/python scripts/gen-brain-volume.py
"""
from __future__ import annotations

import colorsys
import json
import shutil
import subprocess
import sys
from collections import Counter, defaultdict
from pathlib import Path

import nibabel as nib
import numpy as np
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
PRIMARY = Path("/home/kaljit/dev/workspace/nanonetes")
FS = (PRIMARY / "corpus" / "fsaverage" / "fsaverage") if (PRIMARY / "corpus" / "fsaverage" / "fsaverage" / "mri" / "aparc.a2009s+aseg.mgz").exists() else (ROOT / "corpus" / "fsaverage" / "fsaverage")
BRAIN = ROOT / "public" / "assets" / "brain"
OUT = BRAIN / "volume"
SOLIDS = BRAIN / "solids"
CONTEXT = BRAIN / "context"
DATA = BRAIN / "data"
MODELS = BRAIN / "models"
MESH_SRC = OUT / "mesh-source"
REPORTS = ROOT / "reports"
DECODER = ROOT / "scripts" / "decode-brain-glb-meshes.mjs"
GLB = MODELS / "brain.glb"

# FreeSurfer's FreeSurferColorLUT.txt, verbatim, for the ranges this volume can
# contain: "id name r g b a". Source of record: the copy MNE ships
# (corpus/.venv/lib/python3.14/site-packages/mne/data/FreeSurferColorLUT.txt).
FREESURFER_COLOR_LUT = """
1   Left-Cerebral-Exterior                  70  130 180 0
2   Left-Cerebral-White-Matter              245 245 245 0
3   Left-Cerebral-Cortex                    205 62  78  0
4   Left-Lateral-Ventricle                  120 18  134 0
5   Left-Inf-Lat-Vent                       196 58  250 0
6   Left-Cerebellum-Exterior                0   148 0   0
7   Left-Cerebellum-White-Matter            220 248 164 0
8   Left-Cerebellum-Cortex                  230 148 34  0
9   Left-Thalamus                           0   118 14  0
10  Left-Thalamus-Proper                    0   118 14  0
11  Left-Caudate                            122 186 220 0
12  Left-Putamen                            236 13  176 0
13  Left-Pallidum                           12  48  255 0
14  3rd-Ventricle                           204 182 142 0
15  4th-Ventricle                           42  204 164 0
16  Brain-Stem                              119 159 176 0
17  Left-Hippocampus                        220 216 20  0
18  Left-Amygdala                           103 255 255 0
19  Left-Insula                             80  196 98  0
20  Left-Operculum                          60  58  210 0
21  Line-1                                  60  58  210 0
22  Line-2                                  60  58  210 0
23  Line-3                                  60  58  210 0
24  CSF                                     60  60  60  0
25  Left-Lesion                             255 165 0   0
26  Left-Accumbens-area                     255 165 0   0
27  Left-Substancia-Nigra                   0   255 127 0
28  Left-VentralDC                          165 42  42  0
29  Left-undetermined                       135 206 235 0
30  Left-vessel                             160 32  240 0
31  Left-choroid-plexus                     0   200 200 0
32  Left-F3orb                              100 50  100 0
33  Left-lOg                                135 50  74  0
34  Left-aOg                                122 135 50  0
35  Left-mOg                                51  50  135 0
36  Left-pOg                                74  155 60  0
37  Left-Stellate                           120 62  43  0
38  Left-Porg                               74  155 60  0
39  Left-Aorg                               122 135 50  0
40  Right-Cerebral-Exterior                 70  130 180 0
41  Right-Cerebral-White-Matter             0   225 0   0
42  Right-Cerebral-Cortex                   205 62  78  0
43  Right-Lateral-Ventricle                 120 18  134 0
44  Right-Inf-Lat-Vent                      196 58  250 0
45  Right-Cerebellum-Exterior               0   148 0   0
46  Right-Cerebellum-White-Matter           220 248 164 0
47  Right-Cerebellum-Cortex                 230 148 34  0
48  Right-Thalamus                          0   118 14  0
49  Right-Thalamus-Proper                   0   118 14  0
50  Right-Caudate                           122 186 220 0
51  Right-Putamen                           236 13  176 0
52  Right-Pallidum                          13  48  255 0
53  Right-Hippocampus                       220 216 20  0
54  Right-Amygdala                          103 255 255 0
55  Right-Insula                            80  196 98  0
56  Right-Operculum                         60  58  210 0
57  Right-Lesion                            255 165 0   0
58  Right-Accumbens-area                    255 165 0   0
59  Right-Substancia-Nigra                  0   255 127 0
60  Right-VentralDC                         165 42  42  0
61  Right-undetermined                      135 206 235 0
62  Right-vessel                            160 32  240 0
63  Right-choroid-plexus                    0   200 221 0
64  Right-F3orb                             100 50  100 0
65  Right-lOg                               135 50  74  0
66  Right-aOg                               122 135 50  0
67  Right-mOg                               51  50  135 0
68  Right-pOg                               74  155 60  0
69  Right-Stellate                          120 62  43  0
70  Right-Porg                              74  155 60  0
71  Right-Aorg                              122 135 50  0
72  5th-Ventricle                           120 190 150 0
73  Left-Interior                           122 135 50  0
74  Right-Interior                          122 135 50  0
77  WM-hypointensities                      200 70  255 0
78  Left-WM-hypointensities                 255 148 10  0
79  Right-WM-hypointensities                255 148 10  0
80  non-WM-hypointensities                  164 108 226 0
81  Left-non-WM-hypointensities             164 108 226 0
82  Right-non-WM-hypointensities            164 108 226 0
83  Left-F1                                 255 218 185 0
84  Right-F1                                255 218 185 0
85  Optic-Chiasm                            234 169 30  0
86  Left_future_WMSA                        200 120  255 0
87  Right_future_WMSA                       200 121  255 0
88  future_WMSA                             200 122  255 0
96  Left-Amygdala-Anterior                  205 10  125 0
97  Right-Amygdala-Anterior                 205 10  125 0
98  Dura                                    160 32  240 0
250 Fornix                                  255 0   0   0
251 CC_Posterior                            0   0   64  0
252 CC_Mid_Posterior                        0   0   112 0
253 CC_Central                              0   0   160 0
254 CC_Mid_Anterior                         0   0   208 0
255 CC_Anterior                             0   0   255 0
11101  ctx_lh_G_and_S_frontomargin             23 220  60   0
11102  ctx_lh_G_and_S_occipital_inf            23  60 180   0
11103  ctx_lh_G_and_S_paracentral              63 100  60   0
11104  ctx_lh_G_and_S_subcentral               63  20 220   0
11105  ctx_lh_G_and_S_transv_frontopol         13   0 250   0
11106  ctx_lh_G_and_S_cingul-Ant               26  60   0   0
11107  ctx_lh_G_and_S_cingul-Mid-Ant           26  60  75   0
11108  ctx_lh_G_and_S_cingul-Mid-Post          26  60 150   0
11109  ctx_lh_G_cingul-Post-dorsal             25  60 250   0
11110  ctx_lh_G_cingul-Post-ventral            60  25  25   0
11111  ctx_lh_G_cuneus                        180  20  20   0
11112  ctx_lh_G_front_inf-Opercular           220  20 100   0
11113  ctx_lh_G_front_inf-Orbital             140  60  60   0
11114  ctx_lh_G_front_inf-Triangul            180 220 140   0
11115  ctx_lh_G_front_middle                  140 100 180   0
11116  ctx_lh_G_front_sup                     180  20 140   0
11117  ctx_lh_G_Ins_lg_and_S_cent_ins          23  10  10   0
11118  ctx_lh_G_insular_short                 225 140 140   0
11119  ctx_lh_G_occipital_middle              180  60 180   0
11120  ctx_lh_G_occipital_sup                  20 220  60   0
11121  ctx_lh_G_oc-temp_lat-fusifor            60  20 140   0
11122  ctx_lh_G_oc-temp_med-Lingual           220 180 140   0
11123  ctx_lh_G_oc-temp_med-Parahip            65 100  20   0
11124  ctx_lh_G_orbital                       220  60  20   0
11125  ctx_lh_G_pariet_inf-Angular             20  60 220   0
11126  ctx_lh_G_pariet_inf-Supramar           100 100  60   0
11127  ctx_lh_G_parietal_sup                  220 180 220   0
11128  ctx_lh_G_postcentral                    20 180 140   0
11129  ctx_lh_G_precentral                     60 140 180   0
11130  ctx_lh_G_precuneus                      25  20 140   0
11131  ctx_lh_G_rectus                         20  60 100   0
11132  ctx_lh_G_subcallosal                    60 220  20   0
11133  ctx_lh_G_temp_sup-G_T_transv            60  60 220   0
11134  ctx_lh_G_temp_sup-Lateral              220  60 220   0
11135  ctx_lh_G_temp_sup-Plan_polar            65 220  60   0
11136  ctx_lh_G_temp_sup-Plan_tempo            25 140  20   0
11137  ctx_lh_G_temporal_inf                  220 220 100   0
11138  ctx_lh_G_temporal_middle               180  60  60   0
11139  ctx_lh_Lat_Fis-ant-Horizont             61  20 220   0
11140  ctx_lh_Lat_Fis-ant-Vertical             61  20  60   0
11141  ctx_lh_Lat_Fis-post                     61  60 100   0
11142  ctx_lh_Medial_wall                      25  25  25   0
11143  ctx_lh_Pole_occipital                  140  20  60   0
11144  ctx_lh_Pole_temporal                   220 180  20   0
11145  ctx_lh_S_calcarine                      63 180 180   0
11146  ctx_lh_S_central                       221  20  10   0
11147  ctx_lh_S_cingul-Marginalis             221  20 100   0
11148  ctx_lh_S_circular_insula_ant           221  60 140   0
11149  ctx_lh_S_circular_insula_inf           221  20 220   0
11150  ctx_lh_S_circular_insula_sup            61 220 220   0
11151  ctx_lh_S_collat_transv_ant             100 200 200   0
11152  ctx_lh_S_collat_transv_post             10 200 200   0
11153  ctx_lh_S_front_inf                     221 220  20   0
11154  ctx_lh_S_front_middle                  141  20 100   0
11155  ctx_lh_S_front_sup                      61 220 100   0
11156  ctx_lh_S_interm_prim-Jensen            141  60  20   0
11157  ctx_lh_S_intrapariet_and_P_trans       143  20 220   0
11158  ctx_lh_S_oc_middle_and_Lunatus         101  60 220   0
11159  ctx_lh_S_oc_sup_and_transversal         21  20 140   0
11160  ctx_lh_S_occipital_ant                  61  20 180   0
11161  ctx_lh_S_oc-temp_lat                   221 140  20   0
11162  ctx_lh_S_oc-temp_med_and_Lingual       141 100 220   0
11163  ctx_lh_S_orbital_lateral               221 100  20   0
11164  ctx_lh_S_orbital_med-olfact            181 200  20   0
11165  ctx_lh_S_orbital-H_Shaped              101  20  20   0
11166  ctx_lh_S_parieto_occipital             101 100 180   0
11167  ctx_lh_S_pericallosal                  181 220  20   0
11168  ctx_lh_S_postcentral                    21 140 200   0
11169  ctx_lh_S_precentral-inf-part            21  20 240   0
11170  ctx_lh_S_precentral-sup-part            21  20 200   0
11171  ctx_lh_S_suborbital                     21  20  60   0
11172  ctx_lh_S_subparietal                   101  60  60   0
11173  ctx_lh_S_temporal_inf                   21 180 180   0
11174  ctx_lh_S_temporal_sup                  223 220  60   0
11175  ctx_lh_S_temporal_transverse           221  60  60   0
12101  ctx_rh_G_and_S_frontomargin             23 220  60   0
12102  ctx_rh_G_and_S_occipital_inf            23  60 180   0
12103  ctx_rh_G_and_S_paracentral              63 100  60   0
12104  ctx_rh_G_and_S_subcentral               63  20 220   0
12105  ctx_rh_G_and_S_transv_frontopol         13   0 250   0
12106  ctx_rh_G_and_S_cingul-Ant               26  60   0   0
12107  ctx_rh_G_and_S_cingul-Mid-Ant           26  60  75   0
12108  ctx_rh_G_and_S_cingul-Mid-Post          26  60 150   0
12109  ctx_rh_G_cingul-Post-dorsal             25  60 250   0
12110  ctx_rh_G_cingul-Post-ventral            60  25  25   0
12111  ctx_rh_G_cuneus                        180  20  20   0
12112  ctx_rh_G_front_inf-Opercular           220  20 100   0
12113  ctx_rh_G_front_inf-Orbital             140  60  60   0
12114  ctx_rh_G_front_inf-Triangul            180 220 140   0
12115  ctx_rh_G_front_middle                  140 100 180   0
12116  ctx_rh_G_front_sup                     180  20 140   0
12117  ctx_rh_G_Ins_lg_and_S_cent_ins          23  10  10   0
12118  ctx_rh_G_insular_short                 225 140 140   0
12119  ctx_rh_G_occipital_middle              180  60 180   0
12120  ctx_rh_G_occipital_sup                  20 220  60   0
12121  ctx_rh_G_oc-temp_lat-fusifor            60  20 140   0
12122  ctx_rh_G_oc-temp_med-Lingual           220 180 140   0
12123  ctx_rh_G_oc-temp_med-Parahip            65 100  20   0
12124  ctx_rh_G_orbital                       220  60  20   0
12125  ctx_rh_G_pariet_inf-Angular             20  60 220   0
12126  ctx_rh_G_pariet_inf-Supramar           100 100  60   0
12127  ctx_rh_G_parietal_sup                  220 180 220   0
12128  ctx_rh_G_postcentral                    20 180 140   0
12129  ctx_rh_G_precentral                     60 140 180   0
12130  ctx_rh_G_precuneus                      25  20 140   0
12131  ctx_rh_G_rectus                         20  60 100   0
12132  ctx_rh_G_subcallosal                    60 220  20   0
12133  ctx_rh_G_temp_sup-G_T_transv            60  60 220   0
12134  ctx_rh_G_temp_sup-Lateral              220  60 220   0
12135  ctx_rh_G_temp_sup-Plan_polar            65 220  60   0
12136  ctx_rh_G_temp_sup-Plan_tempo            25 140  20   0
12137  ctx_rh_G_temporal_inf                  220 220 100   0
12138  ctx_rh_G_temporal_middle               180  60  60   0
12139  ctx_rh_Lat_Fis-ant-Horizont             61  20 220   0
12140  ctx_rh_Lat_Fis-ant-Vertical             61  20  60   0
12141  ctx_rh_Lat_Fis-post                     61  60 100   0
12142  ctx_rh_Medial_wall                      25  25  25   0
12143  ctx_rh_Pole_occipital                  140  20  60   0
12144  ctx_rh_Pole_temporal                   220 180  20   0
12145  ctx_rh_S_calcarine                      63 180 180   0
12146  ctx_rh_S_central                       221  20  10   0
12147  ctx_rh_S_cingul-Marginalis             221  20 100   0
12148  ctx_rh_S_circular_insula_ant           221  60 140   0
12149  ctx_rh_S_circular_insula_inf           221  20 220   0
12150  ctx_rh_S_circular_insula_sup            61 220 220   0
12151  ctx_rh_S_collat_transv_ant             100 200 200   0
12152  ctx_rh_S_collat_transv_post             10 200 200   0
12153  ctx_rh_S_front_inf                     221 220  20   0
12154  ctx_rh_S_front_middle                  141  20 100   0
12155  ctx_rh_S_front_sup                      61 220 100   0
12156  ctx_rh_S_interm_prim-Jensen            141  60  20   0
12157  ctx_rh_S_intrapariet_and_P_trans       143  20 220   0
12158  ctx_rh_S_oc_middle_and_Lunatus         101  60 220   0
12159  ctx_rh_S_oc_sup_and_transversal         21  20 140   0
12160  ctx_rh_S_occipital_ant                  61  20 180   0
12161  ctx_rh_S_oc-temp_lat                   221 140  20   0
12162  ctx_rh_S_oc-temp_med_and_Lingual       141 100 220   0
12163  ctx_rh_S_orbital_lateral               221 100  20   0
12164  ctx_rh_S_orbital_med-olfact            181 200  20   0
12165  ctx_rh_S_orbital-H_Shaped              101  20  20   0
12166  ctx_rh_S_parieto_occipital             101 100 180   0
12167  ctx_rh_S_pericallosal                  181 220  20   0
12168  ctx_rh_S_postcentral                    21 140 200   0
12169  ctx_rh_S_precentral-inf-part            21  20 240   0
12170  ctx_rh_S_precentral-sup-part            21  20 200   0
12171  ctx_rh_S_suborbital                     21  20  60   0
12172  ctx_rh_S_subparietal                   101  60  60   0
12173  ctx_rh_S_temporal_inf                   21 180 180   0
12174  ctx_rh_S_temporal_sup                  223 220  60   0
12175  ctx_rh_S_temporal_transverse           221  60  60   0
"""


def parse_lut(text: str) -> dict[int, str]:
    out: dict[int, str] = {}
    for line in text.splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        p = line.split()
        if len(p) >= 2 and p[0].lstrip("-").isdigit():
            out[int(p[0])] = p[1]
    return out


FS_NAMES = parse_lut(FREESURFER_COLOR_LUT)

# ── tissue that must never be handed to a cortical parcel (requirement 1c) ──
PROTECTED = {
    "white matter": {2, 41, 46, 77, 78, 79, 250},
    "medial wall": {11142, 12142},
    "ventricle": {4, 5, 14, 15, 31, 43, 44, 63},
    "csf": {24, 98},
}

# ── structures that exist ONLY as a mesh in brain.glb ─────────────────────────
# (regionId, glb node name, synthetic src id, display name)
SYNTHETIC_BASE = 90001
MESH_REGIONS = [
    ("rn-l", "RedNucleus_L", "Red nucleus"),
    ("rn-r", "RedNucleus_R", "Red nucleus"),
    ("sn-l", "SubstantiaNigra_L", "Substantia nigra"),
    ("sn-r", "SubstantiaNigra_R", "Substantia nigra"),
    ("dt-l", "Dentate_L", "Dentate nucleus"),
    ("dt-r", "Dentate_R", "Dentate nucleus"),
    ("fx-m", "Fornix", "Fornix"),
    ("mb-l", "MammillaryBodies", "Mammillary body"),
    ("ob-l", "OlfactorySystem", "Olfactory bulb & tract"),
    ("pit-m", "Pituitary", "Pituitary gland & infundibulum"),
    ("ep-m", "Pineal", "Pineal gland"),
]

# Claustrum is not a label in aparc.a2009s+aseg and Insula_L/R in brain.glb is
# the insula (degenerate 9-vertex stub). Anatomically (Mai, Majtanik & Paxinos,
# 4th ed.) the claustrum is the 1-2 mm grey-matter sheet sitting in the
# external/extreme capsule white-matter corridor between the lateral face of the
# putamen and the medial face of the insular cortex.
CORRIDOR_REGIONS = [
    ("cl-l", 90012, "Claustrum", 2, 12, [11117, 11118, 11148, 11149, 11150]),
    ("cl-r", 90013, "Claustrum", 41, 51, [12117, 12118, 12148, 12149, 12150]),
]

# palette + tissue group for the mesh-derived ids (their names are not
# FreeSurfer names, so their group is stated here rather than inferred)
MESH_STYLE = {
    "rn-l": ("brainstem", "#C1665E"), "rn-r": ("brainstem", "#C1665E"),
    "sn-l": ("brainstem", "#5E6EC1"), "sn-r": ("brainstem", "#5E6EC1"),
    "dt-l": ("cerebellum", "#C79A5E"), "dt-r": ("cerebellum", "#C79A5E"),
    "fx-m": ("white", "#DED3BC"), "mb-l": ("limbic", "#B26EC1"),
    "ob-l": ("other", "#6EC19A"), "pit-m": ("limbic", "#C15E92"),
    "ep-m": ("limbic", "#8A7EC1"),
    "cl-l": ("subcortical", "#C985A8"), "cl-r": ("subcortical", "#C985A8"),
}

# ── corrections to the audited join, each with its evidence ──────────────────
# The audit said these had no volumetric counterpart. Two of them do.
EXTRA_JOIN: dict[str, dict] = {
    "cc-m": {
        "labels": [251, 252, 253, 254, 255],
        "why": ("the aparc.a2009s+aseg.mgz of record DOES carry the callosal "
                "subsegments CC_Posterior..CC_Anterior (FreeSurfer LUT 251-255); "
                "the audit's 'not isolated from cerebral white matter' is true of "
                "the surface annot, not of this file"),
    },
    "och-m": {
        "labels": [85],
        "why": "aseg label 85 = Optic-Chiasm is present in the source volume",
    },
    "sc-r": {
        "labels": [16],
        "why": ("the audit points at aseg-brain-stem-r, which does not exist (the "
                "brainstem is one midline label); the right colliculi are shown as "
                "the whole brainstem, exactly as pons-m/md-m/mb-mes-m/aq-m are"),
    },
    "ic-r": {
        "labels": [16],
        "why": "same as sc-r: no lateralized brainstem label exists in this atlas",
    },
    "ver-m": {
        "labels": [8, 47],
        "why": ("the audit's aseg-cerebellum-cortex key resolves to label 47 (right "
                "hemisphere) only; the vermis is midline, so both hemispheres' "
                "cerebellar cortex are bound, matching the audit's own note"),
    },
}

# ── structures with no source at all, stated up front so the run can prove it ─
NO_SOURCE = {
    "cl-l": ("no claustrum label in aparc.a2009s+aseg and no claustrum mesh in "
             "brain.glb; the Insula_L mesh the point-view uses is the insula "
             "(and is degenerate: 9 vertices / 8 triangles), not the claustrum"),
    "cl-r": ("no claustrum label in aparc.a2009s+aseg and no claustrum mesh in "
             "brain.glb; the Insula_R mesh is the insula, not the claustrum"),
    "sma-m": ("the only key in the audited map is medial-wall-l/r; requirement 1c "
              "forbids binding the medial wall to a cortical region, and Destrieux "
              "has no SMA patch"),
}

GROUP_COLOR = {
    "cortex": "#C8B8A8", "white": "#E8E2D8", "ventricle": "#8FAFDA",
    "cerebellum": "#8FDADA", "brainstem": "#9ADAB0", "subcortical": "#DA9F8F",
    "limbic": "#DA8FAF", "csf": "#7FB8DA", "other": "#B8B8B0",
}

CEREBELLUM = {6, 7, 8, 45, 46, 47}
VENTRICLE = {4, 5, 14, 15, 31, 43, 44, 63, 72}
WHITE = {2, 41, 77, 78, 79, 250, 251, 252, 253, 254, 255}
CSF = {24, 98}
SUBCORTICAL = {9, 10, 11, 12, 13, 26, 27, 28, 48, 49, 50, 51, 52, 58, 59, 60, 96, 97}
LIMBIC = {17, 18, 53, 54}
BRAINSTEM = {16}
OTHER = {30, 62, 85, 91, 92, 93, 94}


def stable_hue(label: int) -> str:
    h = (label * 137.508) % 360.0
    r, g, b = colorsys.hls_to_rgb(h / 360.0, 0.62, 0.42)
    return "#%02x%02x%02x" % (int(r * 255), int(g * 255), int(b * 255))


def group_for(label: int, name: str) -> str:
    if label in PROTECTED["medial wall"]:
        return "other"                 # not cortex: it is the unparcelled medial sheet
    if 11101 <= label <= 11175 or 12101 <= label <= 12175 or 1000 <= label < 3000:
        return "cortex"
    if label in VENTRICLE:
        return "ventricle"
    if label in CSF:
        return "csf"
    if label in CEREBELLUM:
        return "cerebellum"
    if label in BRAINSTEM:
        return "brainstem"
    if label in LIMBIC:
        return "limbic"
    if label in SUBCORTICAL:
        return "subcortical"
    if label in WHITE:
        return "white"
    if label in OTHER:
        return "other"
    n = name.lower()
    if "ventricle" in n or "aqueduct" in n:
        return "ventricle"
    if "white-matter" in n or "corpus callosum" in n:
        return "white"
    if "cerebell" in n:
        return "cerebellum"
    return "other"


# ───────────────────────────── mesh voxelization ─────────────────────────────

def glb_node_transforms(path: Path):
    """node name -> (translation, scale) and the union bbox centre of the GLB.
    The accessors are KHR_mesh_quantization int16 marked `normalized`, so the
    rendered position is translation + scale * (raw / 32767)."""
    import struct
    with open(path, "rb") as f:
        f.read(12)
        clen, ctype = struct.unpack("<II", f.read(8))
        if ctype != 0x4E4F534A:
            raise SystemExit(f"{path}: first chunk is not JSON")
        js = json.loads(f.read(clen))
    names = {n.get("name"): n for n in js["nodes"] if n.get("name")}
    lo = np.full(3, np.inf)
    hi = np.full(3, -np.inf)
    for mesh_i, n in enumerate(js["nodes"]):
        if n.get("mesh") is None:
            continue
        prim = js["meshes"][n["mesh"]]["primitives"][0]
        acc = js["accessors"][prim["attributes"]["POSITION"]]
        if not acc.get("normalized"):
            raise SystemExit(f"{n.get('name')}: POSITION accessor is not normalized")
        tr = np.array(n.get("translation", [0, 0, 0]), float)
        sc = np.array(n.get("scale", [1, 1, 1]), float)
        a = tr + sc * (np.array(acc["min"], float) / 32767.0)
        b = tr + sc * (np.array(acc["max"], float) / 32767.0)
        lo = np.minimum(lo, a)
        hi = np.maximum(hi, b)
    return names, (lo + hi) / 2.0


def ensure_mesh_source() -> dict:
    """decode brain.glb's meshes (meshopt) into MESH_SRC if they are not there"""
    index = MESH_SRC / "index.json"
    if not index.exists():
        if not DECODER.exists():
            raise SystemExit(f"missing {DECODER}")
        if not shutil.which("deno"):
            raise SystemExit("deno not found — needed to decode EXT_meshopt_compression in brain.glb")
        MESH_SRC.mkdir(parents=True, exist_ok=True)
        print(f"decoding {GLB.name} meshes -> {MESH_SRC} (deno + vendored meshoptimizer)")
        subprocess.run(["deno", "run", "--allow-read", "--allow-write", str(DECODER),
                        "--glb", str(GLB), "--out", str(MESH_SRC),
                        "--skip", "Cortex_L,Cortex_R"], check=True, cwd=str(ROOT))
    return json.loads(index.read_text())["meshes"]


def read_mesh(node: str) -> tuple[np.ndarray, np.ndarray]:
    b = (MESH_SRC / f"{node}.bin").read_bytes()
    nv, nt = np.frombuffer(b[:8], dtype="<u4")
    verts = np.frombuffer(b[8:8 + nv * 12], dtype="<f4").reshape(-1, 3).astype(np.float64)
    faces = np.frombuffer(b[8 + nv * 12:8 + nv * 12 + nt * 12], dtype="<u4").reshape(-1, 3).astype(np.int64)
    return verts, faces


def mesh_volume(verts: np.ndarray, faces: np.ndarray) -> float:
    a, b, c = verts[faces[:, 0]], verts[faces[:, 1]], verts[faces[:, 2]]
    return abs(float(np.einsum("ij,ij->i", a, np.cross(b, c)).sum()) / 6.0)


def mesh_watertight(faces: np.ndarray) -> bool:
    """every edge must be shared by exactly two triangles"""
    edges: Counter = Counter()
    for tri in faces:
        for a, b in ((0, 1), (1, 2), (2, 0)):
            edges[tuple(sorted((int(tri[a]), int(tri[b]))))] += 1
    return all(c == 2 for c in edges.values())


def voxelize_shell(verts: np.ndarray, faces: np.ndarray, shape: tuple[int, int, int],
                   step: float = 0.3) -> np.ndarray:
    """Fallback for meshes that are NOT watertight: sample the triangle surface
    on a sub-voxel lattice, mark the shell, close it and fill the interior."""
    mask = np.zeros(shape, dtype=bool)
    a, b, c = verts[faces[:, 0]], verts[faces[:, 1]], verts[faces[:, 2]]
    for t in range(len(faces)):
        A, B, C = a[t], b[t], c[t]
        e = max(np.linalg.norm(B - A), np.linalg.norm(C - A), np.linalg.norm(C - B))
        n = int(min(80, max(2, np.ceil(e / step))))
        u = np.linspace(0.0, 1.0, n)
        uu, vv = np.meshgrid(u, u, indexing="ij")
        sel = (uu + vv) <= 1.0
        uu, vv = uu[sel], vv[sel]
        pts = ((1 - uu - vv)[:, None] * A + uu[:, None] * B + vv[:, None] * C)
        idx = np.rint(pts).astype(int)
        ok = np.all((idx >= 0) & (idx < np.array(shape)), axis=1)
        if ok.any():
            idx = idx[ok]
            mask[idx[:, 0], idx[:, 1], idx[:, 2]] = True
    mask = ndimage.binary_closing(mask, structure=np.ones((3, 3, 3)), iterations=2)
    mask = ndimage.binary_fill_holes(mask)
    return mask


def voxelize_solid(verts: np.ndarray, faces: np.ndarray, shape: tuple[int, int, int]) -> np.ndarray:
    """Solid voxelization: z-ray parity test (Möller–Trumbore) on the voxel-centre
    lattice. Closed meshes -> an exact solid, no hole filling needed."""
    mask = np.zeros(shape, dtype=bool)
    lo = np.maximum(np.floor(verts.min(0)).astype(int), 0)
    hi = np.minimum(np.ceil(verts.max(0)).astype(int), np.array(shape) - 1)
    if np.any(hi < lo):
        return mask
    xs = np.arange(lo[0], hi[0] + 1)
    ys = np.arange(lo[1], hi[1] + 1)
    X, Y = np.meshgrid(xs, ys, indexing="ij")
    Xf = X.ravel().astype(float)
    Yf = Y.ravel().astype(float)
    cols: dict[int, list[float]] = defaultdict(list)
    a, b, c = verts[faces[:, 0]], verts[faces[:, 1]], verts[faces[:, 2]]
    e1, e2 = b - a, c - a
    for t in range(len(faces)):
        A, E1, E2 = a[t], e1[t], e2[t]
        hx, hy = -E2[1], E2[0]              # h = z_hat x e2
        det = E1[0] * hx + E1[1] * hy
        if abs(det) < 1e-12:
            continue
        sx, sy = Xf - A[0], Yf - A[1]
        u = (sx * hx + sy * hy) / det
        ok = (u >= 0) & (u <= 1)
        if not ok.any():
            continue
        v = (sx * E1[1] - sy * E1[0]) / det
        ok &= (v >= 0) & (u + v <= 1)
        if not ok.any():
            continue
        sz = -1.0e6 - A[2]
        qx = sy * E1[2] - sz * E1[1]
        qy = sz * E1[0] - sx * E1[2]
        qz = sx * E1[1] - sy * E1[0]
        tt = (E2[0] * qx + E2[1] * qy + E2[2] * qz) / det
        ok &= tt > 0
        if not ok.any():
            continue
        for ci in np.flatnonzero(ok):
            cols[int(ci)].append(float(tt[ci] - 1.0e6))
    for ci, ts in cols.items():
        ts.sort()
        if len(ts) < 2:
            continue
        i, j = divmod(ci, len(ys))
        for k in range(0, len(ts) - 1, 2):
            z0 = int(np.ceil(ts[k]))
            z1 = int(np.floor(ts[k + 1]))
            if z1 >= z0:
                mask[lo[0] + i, lo[1] + j, max(z0, lo[2]):min(z1, hi[2]) + 1] = True
    return mask


# ────────────────────────────────── main ─────────────────────────────────────

def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    REPORTS.mkdir(parents=True, exist_ok=True)
    img = nib.load(FS / "mri" / "aparc.a2009s+aseg.mgz")
    data = np.asanyarray(img.dataobj).astype(np.int64)
    zooms = img.header.get_zooms()[:3]

    # grid of record: index (x, y, z) -> RAS mm (x-127, y-128, z-127)
    raw_vol = np.flip(np.transpose(data, (0, 2, 1)), axis=(0, 2)).astype(np.int64)
    dims = raw_vol.shape
    GRID_RAS_OFFSET = np.array([-127.0, -128.0, -127.0])
    counts = Counter(raw_vol.ravel().tolist())

    regions_doc = json.loads((DATA / "regions.json").read_text())
    regions = regions_doc["regions"]
    by_id = {r["id"]: r for r in regions}
    audited = json.loads((CONTEXT / "region_label_map.json").read_text())

    # ── key -> label, from the label each solid mask was actually cut from ──
    key_label: dict[str, int] = {}
    for f in sorted(SOLIDS.glob("*.solid.json")):
        d = json.loads(f.read_text())
        key = d.get("key") or f.name[: -len(".solid.json")]
        key_label[key] = int(d["label"])

    # ── the join: label -> [regionId, ...] ──
    owners: dict[int, list[str]] = defaultdict(list)
    join_problems: list[str] = []
    for rid in (r["id"] for r in regions):
        entry = audited["map"].get(rid)
        if entry is None:
            join_problems.append(f"{rid}: no entry in region_label_map.json")
            continue
        for k in entry["keys"]:
            lab = key_label.get(k)
            if lab is None:
                join_problems.append(f"{rid}: key {k} has no solids/*.solid.json (no label known)")
                continue
            owners[lab].append(rid)
    for rid, spec in EXTRA_JOIN.items():
        for lab in spec["labels"]:
            if rid not in owners.get(lab, []):
                owners[lab].append(rid)

    # ── requirement 1c: protected tissue never joins a cortical region ──
    CORTICAL_KINDS = {"surface", "sulcus", "area"}
    protected_of = {lab: kind for kind, labs in PROTECTED.items() for lab in labs}
    dropped: list[tuple[str, int, str]] = []
    for lab in sorted(owners):
        if lab not in protected_of:
            continue
        keep = []
        for rid in owners[lab]:
            if by_id.get(rid, {}).get("kind") in CORTICAL_KINDS:
                dropped.append((rid, lab, protected_of[lab]))
                continue
            keep.append(rid)
        if keep:
            owners[lab] = keep
        else:
            del owners[lab]

    # ── dense ids: ascending src id (stable across runs) ──
    synthetic_ids = [SYNTHETIC_BASE + i for i in range(len(MESH_REGIONS))] + [c[1] for c in CORRIDOR_REGIONS]
    src_labels = sorted((set(k for k in counts if k != 0) | set(synthetic_ids)))
    dense = {0: 0}
    for i, lab in enumerate(src_labels, start=1):
        dense[lab] = i
    n_labels = len(dense)
    if n_labels > 256:
        raise SystemExit(f"{n_labels} labels do not fit in u8")
    remap = np.zeros(max(src_labels) + 1, dtype=np.uint16)
    for lab, d in dense.items():
        remap[lab] = d
    vol = remap[raw_vol]          # the dense grid everything downstream uses

    # ── mesh-only structures: decode, place, voxelize, paint ──
    mesh_index = ensure_mesh_source()
    nodes_js, glb_centre = glb_node_transforms(GLB)
    # brain.glb positions are KHR_mesh_quantization *normalized* int16, so the
    # rendered value is translation + scale * (raw / 32767). The decoder emits
    # raw*scale + translation, so recover the scene value from that.
    TR = {name: np.array(n.get("translation", [0, 0, 0]), float) for name, n in nodes_js.items()}

    def grid_to_scene(g: np.ndarray, cen: np.ndarray) -> np.ndarray:
        g = np.asarray(g, float)
        return np.stack([(g[..., 0] - cen[0]) / 90.0,
                         (g[..., 2] - cen[2]) / 90.0,
                         -(g[..., 1] - cen[1]) / 90.0], axis=-1)

    def scene_to_grid(s: np.ndarray, cen: np.ndarray) -> np.ndarray:
        s = np.asarray(s, float)
        return np.stack([cen[0] + s[..., 0] * 90.0,
                         cen[1] - s[..., 2] * 90.0,
                         cen[2] + s[..., 1] * 90.0], axis=-1)

    def mesh_scene(node: str) -> np.ndarray:
        v, _ = read_mesh(node)
        return v / 32767.0 + TR[node] * (1.0 - 1.0 / 32767.0)

    base_bbox = [[int(np.argwhere(vol > 0)[:, i].min()), int(np.argwhere(vol > 0)[:, i].max())] for i in range(3)]
    cen = np.array([(b[0] + b[1]) / 2 for b in base_bbox], float)

    PAIRS = {
        "Thalamus_L": [10], "Thalamus_R": [49], "Caudate_L": [11], "Caudate_R": [50],
        "Putamen_L": [12], "Putamen_R": [51], "Pallidum_L": [13], "Pallidum_R": [52],
        "Hippocampus_L": [17], "Hippocampus_R": [53], "Amygdala_L": [18], "Amygdala_R": [54],
        "Brainstem": [16], "Cerebellum": [7, 8, 46, 47], "Ventricles": [4, 5, 14, 15, 43, 44, 31, 63],
    }
    offs = []
    for node, labs in PAIRS.items():
        if node not in mesh_index:
            continue
        m = mesh_scene(node)
        idx = np.argwhere(np.isin(vol, [dense[l] for l in labs if l in dense]))
        if idx.size == 0:
            continue
        offs.append(grid_to_scene(idx.astype(float), cen).mean(0) - m.mean(0))
    offs = np.array(offs)
    T = np.median(offs, axis=0)          # robust: the brainstem/ventricle meshes are
    resid = (offs - T) * 90.0            # shaped differently from their aseg mask
    print(f"GLB->volume frame offset (median of {len(offs)} paired structures): "
          f"{np.round(T, 4)} = {np.round(T * 90, 1)} mm")
    print(f"  per-structure residual mm: rms {np.round(np.sqrt((resid ** 2).mean(0)), 1)}, "
          f"max {np.round(np.abs(resid).max(0), 1)} (shape mismatch, not placement)")

    mesh_report = []
    painted: dict[int, int] = {}
    overwritten: dict[int, Counter] = {}
    for i, (rid, node, disp) in enumerate(MESH_REGIONS):
        src = SYNTHETIC_BASE + i
        if node not in mesh_index:
            mesh_report.append({"rid": rid, "node": node, "src": src, "voxels": 0,
                                "status": "mesh node missing"})
            continue
        v_raw, faces = read_mesh(node)
        v_scene = v_raw / 32767.0 + TR[node] * (1.0 - 1.0 / 32767.0) + T
        v_vox = scene_to_grid(v_scene, cen)
        closed = mesh_watertight(faces)
        # ray-parity is exact on a closed mesh; brain.glb's small nuclei are
        # open shells (the dentate has 80 boundary edges), so fall back to
        # shell+close+fill when parity yields nothing.
        m = voxelize_solid(v_vox, faces, dims)
        method = "ray-parity (watertight)" if closed else "ray-parity (open mesh)"
        if int(m.sum()) == 0:
            m = voxelize_shell(v_vox, faces, dims)
            method = "shell+close+fill (mesh is not watertight)"
        side = by_id.get(rid, {}).get("side", "M")
        if side in ("L", "R"):          # a paired midline mesh (mammillary, olfactory)
            x_ras = np.arange(dims[0])[:, None, None] - 127.0
            m &= (x_ras < 0) if side == "L" else (x_ras > 0)
        n = int(m.sum())
        mesh_vol = mesh_volume(v_scene, faces) * 90.0 ** 3
        mesh_report.append({
            "rid": rid, "node": node, "src": src, "name": disp, "voxels": n,
            "mesh_volume_mm3": round(mesh_vol, 1) if closed else None,
            "mesh_watertight": closed,
            "mesh_tris": int(len(faces)),
            "method": method,
            "sideClipped": side in ("L", "R"),
            "centroid_vox": [round(float(x), 1) for x in (np.argwhere(m).mean(0) if n else np.zeros(3))],
            "centroid_ras_mm": [round(float(x), 1) for x in ((np.argwhere(m).mean(0) + GRID_RAS_OFFSET) if n else np.zeros(3))],
            "status": "voxelized" if n else "EMPTY — mesh landed outside the grid",
        })
        if n:
            overwritten[src] = Counter(vol[m].ravel().tolist())
            vol[m] = dense[src]
            painted[src] = n
            owners[src].append(rid)
        print(f"  {rid:6s} <- {node:18s} {n:5d} voxels  [{method}]  centroid RAS {mesh_report[-1]['centroid_ras_mm']}")

    # ── claustrum corridor: white-matter sheet between putamen & insula ──
    for rid, src, disp, wm_lab, put_lab, ins_labs in CORRIDOR_REGIONS:
        wm_mask = (raw_vol == wm_lab)
        put_mask = (raw_vol == put_lab)
        ins_mask = np.isin(raw_vol, ins_labs)
        d_put = ndimage.distance_transform_edt(~put_mask)
        d_ins = ndimage.distance_transform_edt(~ins_mask)
        m = wm_mask & (d_put >= 1.0) & (d_put <= 3.0) & (d_ins >= 1.0) & (d_ins <= 3.2)
        n = int(m.sum())
        method = "anatomical-corridor (putamen 1..3mm x insula 1..3.2mm in white matter)"
        mesh_report.append({
            "rid": rid, "node": f"corridor({put_lab}<->{ins_labs[0]})", "src": src, "name": disp, "voxels": n,
            "mesh_volume_mm3": float(n),
            "mesh_watertight": True,
            "mesh_tris": 0,
            "method": method,
            "sideClipped": False,
            "centroid_vox": [round(float(x), 1) for x in (np.argwhere(m).mean(0) if n else np.zeros(3))],
            "centroid_ras_mm": [round(float(x), 1) for x in ((np.argwhere(m).mean(0) + GRID_RAS_OFFSET) if n else np.zeros(3))],
            "status": "voxelized" if n else "EMPTY",
        })
        if n:
            overwritten[src] = Counter(vol[m].ravel().tolist())
            vol[m] = dense[src]
            painted[src] = n
            owners[src].append(rid)
        print(f"  {rid:6s} <- {'corridor':18s} {n:5d} voxels  [{method}]  centroid RAS {mesh_report[-1]['centroid_ras_mm']}")

    # ── final label table ──
    changed = np.flatnonzero(vol)
    final_counts = Counter(vol.ravel()[changed].tolist())
    nzero = np.argwhere(vol > 0)
    bbox = [[int(nzero[:, i].min()), int(nzero[:, i].max())] for i in range(3)]

    # primary owner per label: a non-approximate owner if there is one
    approx_of = {rid: bool(audited["map"].get(rid, {}).get("approx")) for rid in by_id}
    region_order = {r["id"]: i for i, r in enumerate(regions)}

    def primary(lab: int):
        cand = owners.get(lab, [])
        if not cand:
            return None
        exact = [r for r in cand if not approx_of.get(r, False)]
        pool = exact or cand
        return sorted(pool, key=lambda r: region_order.get(r, 1 << 30))[0]

    # synthetic id -> its own style, keyed by the region it owns
    src_style: dict[int, tuple[str, str]] = {}
    for i, (rid, _node, _disp) in enumerate(MESH_REGIONS):
        if rid in MESH_STYLE:
            src_style[SYNTHETIC_BASE + i] = MESH_STYLE[rid]
    for rid, src, _disp, _wm, _put, _ins in CORRIDOR_REGIONS:
        if rid in MESH_STYLE:
            src_style[src] = MESH_STYLE[rid]

    lut = []
    for lab, d in sorted(dense.items(), key=lambda kv: kv[1]):
        if d == 0:
            continue
        name = FS_NAMES.get(lab)
        if name is None:
            name = next((m["name"] for m in mesh_report if m["src"] == lab), None)
        if name is None:
            raise SystemExit(f"src id {lab} has no canonical FreeSurfer name — refusing to write 'Structure {lab}'")
        rid = primary(lab)
        if lab in src_style:
            grp, colour = src_style[lab]
        else:
            grp = group_for(lab, name)
            colour = GROUP_COLOR.get(grp, stable_hue(lab))
        lut.append({"id": d, "src": lab, "name": name, "group": grp,
                    "color": colour, "regionId": rid,
                    "voxels": int(final_counts.get(d, 0))})

    # ── authoritative region -> voxel binding ──
    region_entries: dict[str, dict] = {}
    for rid in (r["id"] for r in regions):
        ids = sorted(dense[l] for l in owners if rid in owners[l] and l in dense)
        dset = [dense[l] for l in owners if rid in owners[l] and l in dense]
        if dset:
            m = np.isin(vol, dset)
            pts = np.argwhere(m)
        else:
            m = np.zeros(dims, bool)
            pts = np.zeros((0, 3), int)
        n = int(pts.shape[0])
        region_entries[rid] = {
            "ids": ids,
            "voxels": n,
            "centroid": [round(float(x), 2) for x in (pts.mean(0) if n else (0, 0, 0))],
            "bbox": ([[int(pts[:, i].min()), int(pts[:, i].max())] for i in range(3)] if n else [[0, 0], [0, 0], [0, 0]]),
            "approx": approx_of.get(rid, False),
            "note": audited["map"].get(rid, {}).get("note", ""),
        }

    covered = sorted(r for r in region_entries if region_entries[r]["voxels"] > 0)
    empty = sorted(set(by_id) - set(covered))
    # a later mesh can paint over an earlier one (red nucleus sits inside the
    # substantia nigra's neighbourhood); report the voxels that SURVIVED
    for m in mesh_report:
        m["painted_voxels"] = m["voxels"]
        m["voxels"] = region_entries.get(m["rid"], {}).get("voxels", m["voxels"])
    print(f"\nregions with voxels: {len(covered)}/{len(by_id)}")
    for rid in empty:
        print(f"  EMPTY {rid}: {NO_SOURCE.get(rid, 'no audited key resolved to a label')}")

    lo = (vol & 0xFF).astype(np.uint8)
    (OUT / "labels-u8.lo.bin").write_bytes(lo.tobytes(order="C"))

    meta = {
        "generated": "gen-brain-volume.py — the voxel brain of record (rewritten 2026-11-10)",
        "source": "corpus/fsaverage/fsaverage/mri/aparc.a2009s+aseg.mgz",
        "lutSource": "FreeSurferColorLUT.txt (MNE mirror), reproduced verbatim in scripts/gen-brain-volume.py",
        "joinSource": "public/assets/brain/context/region_label_map.json resolved through solids/*.solid.json labels",
        "regionsFrame": "voxel index; index (x,y,z) -> RAS mm (x-127, y-128, z-127)",
        "dims": list(map(int, dims)),
        "spacing_mm": [round(float(z), 4) for z in zooms],
        "labels": n_labels - 1,
        "bboxVox": bbox,
        "meshRegions": mesh_report,
        "lut": lut,
        "regions": region_entries,
    }
    (OUT / "volume.json").write_text(json.dumps(meta, indent=1) + "\n")
    print(f"\nwrote volume.json ({len(lut)} LUT entries, {len(region_entries)} region entries), "
          f"labels-u8.lo.bin ({lo.size / 1e6:.1f} MB)")

    # ── join table for the report ──
    lines = ["# region\tsrc_ids\tlut_ids\tvoxels\tapprox\tname"]
    for rid in sorted(region_entries, key=lambda r: region_order[r]):
        e = region_entries[rid]
        srcs = sorted(l for l in owners if rid in owners[l])
        nm = by_id[rid]["name"]
        lines.append(f"{rid}\t{','.join(map(str, srcs))}\t{','.join(map(str, e['ids']))}\t"
                     f"{e['voxels']}\t{str(e['approx']).lower()}\t{nm}")
    (REPORTS / "101_brain-volume-join-table.tsv").write_text("\n".join(lines) + "\n")

    audit = {
        "protectedDropped": [{"region": r, "label": l, "tissue": k} for r, l, k in dropped],
        "joinProblems": join_problems,
        "noSource": NO_SOURCE,
        "meshRegions": mesh_report,
        "overwrittenBylabel": {str(s): {str(k): v for k, v in c.items()} for s, c in overwritten.items()},
        "emptyRegions": empty,
        "coverage": f"{len(covered)}/{len(by_id)}",
        "frameOffsetScene": [round(float(x), 6) for x in T],
        "frameOffsetMm": [round(float(x), 2) for x in T * 90],
        "frameResidualRmsMm": [round(float(x), 2) for x in np.sqrt((resid ** 2).mean(0))],
    }
    (REPORTS / "101_brain-volume-join-audit.json").write_text(json.dumps(audit, indent=1) + "\n")
    if dropped:
        print(f"\nrequirement 1c: dropped {len(dropped)} protected-label joins:")
        for r, l, k in dropped:
            print(f"  {r} -> {l} ({k})")
    if join_problems:
        print("join problems:")
        for p in join_problems:
            print("  " + p)


if __name__ == "__main__":
    main()
