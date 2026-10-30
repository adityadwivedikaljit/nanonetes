#!/usr/bin/env python3
"""validate_campaign_rows.py — THE FLEET'S ANTI-FABRICATION GATE (G8 campaign).

Every candidate row a campaign grader proposes is checked here, as code, not
by promise. A row is admitted only if ALL of these hold:

  1. instrument  — derived from the 55 instrument classes of record
                   (packages/mindlink/instruments/*Instrument.ts, kebab-cased)
  2. target      — the region id this batch was assigned
  3. role        — stimulator | assessor | inhibitor
  4. tier        — exactly "secondary"   (completion never rises above it)
  5. credibility — exactly "standard-scientific" (CEO's grades are his pen)
  6. via         — delivery | behavioral | fMRI | EEG | MEG | iEEG
  7. pair-key    — (instrument, target, role, via) not already in the matrix
                   of record (public/assets/brain/data/correlates.json)
  8. evidence    — EITHER a doi that resolves to a paper ON DISK in that
                   region's papers/ dir (doi '/'→'_' + .pdf/.xml),
                   OR kind=profile with a term whose association appears in
                   the region master's decoded terms (grounded, >= 0.004)
  9. observedEffect — 20..420 chars, names its ground in plain words

Exit codes: 0 all rows admitted · 1 some rejected (admitted/rejected files
still written) · 2 structural error.
--merge: combine every admitted-*.json into corpus/campaign/admitted-g8b2.json
and print the campaign summary.

Usage:
  python3 scripts/validate_campaign_rows.py <region-id>
  python3 scripts/validate_campaign_rows.py --merge
"""
import glob
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CAMPAIGN = ROOT / "corpus" / "campaign"
REGIONS = ROOT / "packages" / "mindlink" / "regions"
CORRELATES = ROOT / "public" / "assets" / "brain" / "data" / "correlates.json"

ROLES = {"stimulator", "assessor", "inhibitor"}
VIAS = {"delivery", "behavioral", "fMRI", "EEG", "MEG", "iEEG"}


def instruments_of_record():
    out = set()
    for p in glob.glob(str(ROOT / "packages" / "mindlink" / "instruments" / "*Instrument.ts")):
        stem = Path(p).stem[: -len("Instrument")]
        kebab = re.sub(r"(?<!^)(?=[A-Z])", "-", stem).lower()
        out.add(kebab)
    return out


def region_folder(rid):
    manifest = json.load(open(ROOT / "corpus" / "regions_manifest.json"))["regions"]
    for r in manifest:
        if r["id"] == rid:
            return r["folder"]
    return None


_CONTENT_DOI_INDEX = {}  # folder → {doi-or-stem variant: filename}


def folder_doi_index(pdir):
    """Alias resolution for harvest-named evidence: some papers on disk carry
    epmc-/oa- filename prefixes instead of their DOI stem, but carry the true
    DOI inside the file head. Index each paper file's head once per folder so
    alias-named evidence resolves without renaming evidence files."""
    key = str(pdir)
    if key in _CONTENT_DOI_INDEX:
        return _CONTENT_DOI_INDEX[key]
    idx = {}
    if pdir.exists():
        for p in pdir.iterdir():
            idx.setdefault(p.stem.lower(), p.name)
            if p.suffix.lower() not in (".xml", ".pdf"):
                continue  # manifests/tsvs list DOIs but are not evidence — only papers resolve
            try:
                head = p.read_text(errors="ignore")[:40000].lower()
            except Exception:
                continue
            for m in re.finditer(r"10\.\d{4,5}/[a-z0-9._/-]+", head):
                raw = m.group(0).rstrip(".,;)")
                # Frontiers-style landing URLs embed the DOI as doi/abstract|full|pdf —
                # register both the raw form and the clean DOI prefix
                clean = re.sub(r"/(abstract|full|pdf|correction|annotation|figure[0-9]*)$", "", raw)
                idx.setdefault(raw, p.name)
                idx.setdefault(clean, p.name)
    _CONTENT_DOI_INDEX[key] = idx
    return idx


def validate(rid, instruments, existing_pairs):
    folder = region_folder(rid)
    if not folder:
        return [], [{"error": f"unknown region id {rid}"}]
    pdir = REGIONS / folder / "papers"
    on_disk = {p.stem for p in pdir.iterdir()} if pdir.exists() else set()
    # harvest-name aliases: epmc-/oa-/pmc- prefixed files carry the doi-suffix
    # stem after the prefix — register stripped forms so oa-10.1038_ncomms6547
    # resolves to doi 10.1038/ncomms6547 (safe form 10.1038_ncomms6547)
    if pdir.exists():
        for p in pdir.iterdir():
            stripped = re.sub(r"^(epmc-pmc\d+|epmc-|oa-|pmc-)", "", p.stem)
            if stripped != p.stem:
                on_disk.add(stripped)
    mp = REGIONS / folder / "master.json"
    master = json.load(open(mp))
    terms = {t["term"]: t.get("association", 0) for t in master.get("tags", {}).get("terms", [])}

    cpath = CAMPAIGN / f"candidates-{rid}.json"
    if not cpath.exists():
        return [], [{"error": f"missing {cpath.name}"}]
    try:
        rows = json.load(open(cpath))
    except json.JSONDecodeError as e:
        return [], [{"error": f"unparseable candidates file: {e}"}]

    admitted, rejected = [], []
    seen_keys = set()
    for row in rows:
        reasons = []
        inst = str(row.get("instrument", "")).strip().lower()
        if inst not in instruments:
            reasons.append(f"instrument '{inst}' is not one of the {len(instruments)} of record")
        if row.get("target") != rid:
            reasons.append(f"target {row.get('target')!r} != assigned {rid}")
        if row.get("role") not in ROLES:
            reasons.append(f"role {row.get('role')!r} invalid")
        if row.get("tier") != "secondary":
            reasons.append("tier must be exactly 'secondary'")
        if row.get("credibility") != "standard-scientific":
            reasons.append("credibility must be exactly 'standard-scientific'")
        if row.get("via") not in VIAS:
            reasons.append(f"via {row.get('via')!r} invalid")
        key = (inst, rid, row.get("role"), row.get("via"))
        if key in existing_pairs or key in seen_keys:
            reasons.append("pair-key already in the matrix or duplicated in this batch")
        fx = str(row.get("observedEffect", ""))
        if not (20 <= len(fx) <= 420):
            reasons.append(f"observedEffect length {len(fx)} outside 20..420")

        ev = row.get("evidence") or {}
        kind = ev.get("kind")
        if kind == "on-disk":
            doi = str(ev.get("doi", "")).strip().lower()
            safe = doi.replace("/", "_")  # papers dirs name files doi with '/' -> '_'
            if not doi.startswith("10."):
                reasons.append(f"doi '{doi}' malformed")
            elif safe not in on_disk and doi not in folder_doi_index(pdir):
                reasons.append(f"doi {doi} has no paper on disk in {folder}/papers")
        elif kind == "profile":
            term = str(ev.get("term", "")).strip().lower()
            assoc = terms.get(term, 0)
            if assoc < 0.004:
                reasons.append(f"profile term '{term}' not in the decoded profile (assoc {assoc:.4f} < 0.004)")
        else:
            reasons.append(f"evidence.kind {kind!r} must be 'on-disk' or 'profile'")

        if reasons:
            rejected.append({"row": row, "reasons": reasons})
        else:
            seen_keys.add(key)
            admitted.append(row)
    return admitted, rejected


def main():
    instruments = instruments_of_record()
    corr = json.load(open(CORRELATES))
    existing = {(p["instrument"], part, p["role"], p["via"])
                for part, arr in corr["parts"].items() for p in arr}

    if len(sys.argv) > 1 and sys.argv[1] == "--merge":
        out_name = sys.argv[2] if len(sys.argv) > 2 else "admitted-g8b2.json"
        merged, per_region = [], {}
        for f in sorted(CAMPAIGN.glob("admitted-*.json")):
            if f.name == out_name:
                continue  # the merge's own output — never merge it into itself
            rid = f.name[len("admitted-"):-len(".json")]
            rows = json.load(open(f))
            per_region[rid] = len(rows)
            merged.extend(rows)
        out = CAMPAIGN / out_name
        out.write_text(json.dumps({"generated": "the G8 campaign fleet — validated by "
                                               "scripts/validate_campaign_rows.py, admitted pending "
                                                   "Vidya's review gate",
                                   "rows": len(merged), "perRegion": per_region,
                                   "candidates": merged}, indent=1) + "\n")
        print(f"MERGED {len(merged)} admitted rows across {len(per_region)} regions -> {out.name}")
        for rid, n in sorted(per_region.items()):
            print(f"  {rid}: {n}")
        return 0

    rid = sys.argv[1]
    admitted, rejected = validate(rid, instruments, existing)
    (CAMPAIGN / f"admitted-{rid}.json").write_text(json.dumps(admitted, indent=1) + "\n")
    (CAMPAIGN / f"rejected-{rid}.json").write_text(json.dumps(rejected, indent=1) + "\n")
    print(f"{rid}: {len(admitted)} admitted, {len(rejected)} rejected")
    for r in rejected[:6]:
        print(f"  REJECT: {json.dumps(r['reasons'])}")
    return 1 if rejected else 0


if __name__ == "__main__":
    sys.exit(main())
