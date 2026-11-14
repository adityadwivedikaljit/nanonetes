#!/usr/bin/env python3
"""gen-region-chips.py — the brain-region chips the instrument runner shows.

The runner's brief and results list the regions an instrument engages. The test
modules carry short anatomical or functional-territory handles ("acc", "dlpfc",
"vmpfc", "ofc", "broca", "fug", "m1"), which resolve to either an anatomical
region or a functional territory page in /regions/<id>/.

Output: public/assets/brain/data/region-chips.json
  { "<handle>": {"name","abbrev","area","fn","href","id","leaves"} }
"""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "public" / "assets" / "brain" / "data"
OUT = DATA / "region-chips.json"

# Direct handle -> (canonical region/territory page id, display name, abbrev, area, functional summary)
HANDLE_MAP = {
    "acc": ("dacc", "Anterior cingulate cortex (dACC / aMCC)", "dACC", "Limbic", "BA24/32 dorsal anterior cingulate; conflict monitoring, error detection, and cognitive control allocation."),
    "dlpfc": ("dlpfc", "Dorsolateral prefrontal cortex", "dlPFC", "Frontal", "BA9/46 middle and superior frontal convexity; working-memory maintenance, rule representation, and top-down executive control."),
    "vmpfc": ("vmpfc", "Ventromedial prefrontal cortex", "vmPFC", "Frontal", "Gyrus rectus, medial OFC, and subcallosal/ventral mPFC (BA10m/11m/14/25/32v); subjective value integration, safety learning, and affect regulation."),
    "vlpfcr": ("vlpfc", "Ventrolateral prefrontal cortex (right)", "vlPFC-R", "Frontal", "Inferior frontal gyrus (BA44/45/47); response inhibition (stopping via hyperdirect STN pathway) and interference resolution."),
    "ofc": ("ofc", "Orbitofrontal cortex", "OFC", "Frontal", "BA11/47 orbital surface; outcome valuation, reversal learning, and contingency updating."),
    "fpc": ("apfc", "Frontopolar cortex (anterior PFC)", "aPFC", "Frontal", "BA10 rostral frontal pole; cognitive branching, prospective memory, and counterfactual evaluation."),
    "broca": ("broca", "Broca's area (IFG opercular & triangular)", "Broca", "Frontal", "BA44/45 inferior frontal cortex; phonological working memory, syntactic sequencing, and speech production."),
    "ifg": ("ifg", "Inferior frontal gyrus", "IFG", "Frontal", "Opercular, triangular, and orbital parts (BA44/45/47); cognitive control, stopping, and language selection."),
    "m1": ("m1", "Primary motor cortex (M1)", "M1", "Frontal", "Precentral gyrus (BA4); corticospinal execution of voluntary motor responses."),
    "psc": ("s1", "Primary somatosensory cortex (S1)", "S1", "Parietal", "Postcentral gyrus (BA3/1/2); tactile and proprioceptive representation."),
    "s1": ("s1", "Primary somatosensory cortex (S1)", "S1", "Parietal", "Postcentral gyrus (BA3/1/2); tactile and proprioceptive representation."),
    "aud": ("a1", "Primary & association auditory cortex", "A1", "Temporal", "Heschl's transverse temporal gyrus (BA41/42) and planum temporale; acoustic and phonological encoding."),
    "vis": ("v1", "Primary visual cortex (V1)", "V1", "Occipital", "Striate calcarine cortex (BA17); retinotopic early visual encoding."),
    "vassoc": ("mt-v5", "Extrastriate visual association cortex", "V-Assoc", "Occipital", "Middle/inferior occipital and ventral stream cortex (BA18/19/37); visual feature, form, and motion integration."),
    "hip": ("hi-l", "Hippocampus", "Hip", "Limbic", "Cornu ammonis, dentate gyrus, and subiculum; relational memory encoding, spatial context, and HPA stress feedback."),
    "amy": ("amg-l", "Amygdala", "Amy", "Limbic", "Basolateral and centromedial amygdaloid complex; threat salience, emotional conditioning, and autonomic arousal."),
    "amg": ("amg-l", "Amygdala", "Amg", "Limbic", "Basolateral and centromedial amygdaloid complex; threat salience, emotional conditioning, and autonomic arousal."),
    "thal": ("th-l", "Thalamus", "Thal", "Subcortical", "Thalamocortical relay and intralaminar arousal nuclei; sensory gating and cortical state regulation."),
    "pul": ("pul-l", "Pulvinar thalami", "Pul", "Subcortical", "Posterior visual thalamic association nucleus; spatial attention orienting and visual salience filtering."),
    "cer": ("cbl-l", "Cerebellum", "Cer", "Cerebellar", "Cerebellar hemispheres and vermis; sensorimotor timing, forward internal models, and cognitive sequencing."),
    "stn": ("stn-l", "Subthalamic nucleus", "STN", "Subcortical", "Hyperdirect basal ganglia brake; rapid global motor suppression during stop-signal and go/no-go conflict."),
    "acn": ("ac-l", "Nucleus accumbens (ventral striatum)", "NAc", "Subcortical", "Mesolimbic dopaminergic target; reward prediction error, incentive salience, and effort valuation."),
    "mcc": ("dacc", "Anterior midcingulate cortex", "aMCC", "Limbic", "Cognitive control, conflict monitoring, and adaptive action selection."),
    "pcc": ("pcc", "Posterior cingulate cortex", "PCC", "Limbic", "BA23/31 default-mode hub; autobiographical retrieval and internally directed cognition."),
    "ipc": ("ipl", "Inferior parietal lobule", "IPL", "Parietal", "Supramarginal and angular gyri (BA39/40); attentional reorienting and multimodal integration."),
    "sn": ("sn-l", "Substantia nigra", "SN", "Subcortical", "Nigrostriatal dopaminergic midbrain nucleus; action initiation and reward gating."),
    "vta": ("vta", "Ventral tegmental area", "VTA", "Subcortical", "Mesocorticolimbic dopaminergic source; reward signalling to NAc and prefrontal cortex."),
}


def main() -> None:
    regions = json.loads((DATA / "regions.json").read_text())["regions"]
    groups = json.loads((DATA / "region-groups.json").read_text())["groups"]
    by_id = {r["id"]: r for r in regions}
    by_abbr = {(r.get("abbr") or "").lower(): r for r in regions if r.get("abbr")}
    by_name = {(r.get("name") or "").lower(): r for r in regions if r.get("name")}
    group_by_id = {g["id"]: g for g in groups}

    def resolve_leaves(gid: str, seen: set[str] | None = None) -> list[str]:
        seen = seen or set()
        if gid in seen:
            return []
        seen.add(gid)
        if gid in by_id:
            return [gid]
        g = group_by_id.get(gid)
        if not g:
            return []
        out: list[str] = []
        for m in g.get("members", []):
            if m in by_id:
                if m not in out:
                    out.append(m)
            elif m in group_by_id:
                for sub in resolve_leaves(m, seen):
                    if sub not in out:
                        out.append(sub)
        return out

    # every handle the test modules actually use + all territory ids
    handles: set[str] = set(HANDLE_MAP.keys())
    for f in (ROOT / "public" / "assets" / "battery" / "tests").glob("*.js"):
        m = re.search(r"regions:\s*\[([^\]]*)\]", f.read_text())
        if m:
            handles.update(re.findall(r'"([^"]+)"', m.group(1)))

    def resolve_region(h: str) -> dict | None:
        r = by_id.get(h)
        if r is None and h not in ("-",):
            for suf in ("-l", "-r", "-m"):
                r = by_id.get(h + suf)
                if r is not None:
                    break
        if r is None:
            r = by_abbr.get(h.lower()) or by_name.get(h.lower())
        return r

    out: dict[str, dict] = {}
    for h in sorted(handles):
        hl = h.lower()
        if hl in HANDLE_MAP:
            target_id, name, abbrev, area, fn = HANDLE_MAP[hl]
            page = ROOT / "public" / "regions" / target_id / "index.html"
            leaves = resolve_leaves(target_id)
            href = f"/regions/{target_id}/" if page.exists() else (f"/brain/?circuit={target_id}" if target_id in group_by_id else f"/brain/?sel={target_id}")
            out[h] = {
                "id": target_id,
                "name": name,
                "abbrev": abbrev,
                "area": area,
                "fn": fn,
                "href": href,
                "leaves": leaves,
            }
            continue

        r = resolve_region(h)
        if r is not None:
            rid = r["id"]
            page = ROOT / "public" / "regions" / rid / "index.html"
            href = f"/regions/{rid}/" if page.exists() else f"/brain/?sel={rid}"
            out[h] = {
                "id": rid,
                "name": r.get("name") or rid,
                "abbrev": r.get("abbr") or rid.upper(),
                "area": (r.get("lobe") or "").capitalize(),
                "fn": (r.get("node") or "")[:220],
                "href": href,
                "leaves": [rid],
            }
            continue

        out[h] = {
            "id": h,
            "name": h,
            "abbrev": h.upper(),
            "area": "Anatomy",
            "fn": "",
            "href": "/brain/",
            "leaves": [],
        }

    OUT.write_text(json.dumps({"generated": "gen-region-chips.py", "chips": out}, separators=(",", ":")) + "\n")
    resolved = sum(1 for v in out.values() if v["href"].startswith("/regions/"))
    print(f"region chips: {len(out)} handles ({resolved}/{len(out)} link to a dedicated /regions/<id>/ page) -> {OUT}")


if __name__ == "__main__":
    main()
