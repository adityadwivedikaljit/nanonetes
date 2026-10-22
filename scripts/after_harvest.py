#!/usr/bin/env python3
"""after_harvest.py — THE MIRROR-STAMP.

Every harvest lane calls this at the end of its run (the stale-mirror law,
2026-10-22: a folder that gains papers while the masters stay old is the
house politely lying). Rebuilds the region masters and the dossier site —
which includes the harvest chart — then stamps the mirror so its age is
always readable.

Run: python3 scripts/after_harvest.py ["<lane name>"]
"""
import json
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STAMP = ROOT / "corpus" / "logs" / "mirror.stamp"


def main():
    lane = sys.argv[1] if len(sys.argv) > 1 else "unknown-lane"
    t0 = time.time()
    print(f"[mirror] rebuilding masters + site (triggered by: {lane})", flush=True)
    for script in ["build_region_master.py", "build_dossier_site.py"]:
        r = subprocess.run([sys.executable, str(ROOT / "scripts" / script)],
                           capture_output=True, text=True)
        tail = (r.stdout or r.stderr).strip().splitlines()[-1:] or ["(no output)"]
        print(f"[mirror] {script}: {tail[0][:110]}", flush=True)
        if r.returncode != 0:
            print(f"[mirror] FAILED in {script} — masters may be stale, loud on purpose", flush=True)
            sys.exit(1)

    regions = sorted((ROOT / "packages" / "mindlink" / "regions").glob("*/master.json"))
    total = sum(json.load(open(m))["evidence"]["papersOnDisk"] for m in regions)
    below = [m.parent.name for m in regions
             if json.load(open(m))["evidence"]["papersOnDisk"] < 100]
    STAMP.parent.mkdir(parents=True, exist_ok=True)
    STAMP.write_text(
        f"stamp: {time.strftime('%Y-%m-%d %H:%M:%S')}\n"
        f"lane: {lane}\n"
        f"regions: {len(regions)}  entries: {total}\n"
        f"below flat-100: {', '.join(below) if below else 'none'}\n")
    print(f"[mirror] stamped in {time.time()-t0:.1f}s — {len(regions)} regions, "
          f"{total} entries, below-floor: {below or 'none'}", flush=True)


if __name__ == "__main__":
    main()
