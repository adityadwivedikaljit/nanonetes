#!/bin/zsh
# scripts/flat100_watcher.sh v2 — THE PATIENCE LOOP, hardened: a single lucky
# 200 during budget exhaustion wasted a round (16 × 429 in 15 seconds), so
# the budget test now requires THREE consecutive clean probes, 10s apart,
# before the flat-100 round launches. Bounded at 24 hours.
STREAK=0
for i in {1..288}; do
  CODE=$(curl -s -o /dev/null -w "%{http_code}" --max-time 20 \
    "https://api.openalex.org/works?filter=title.search:putamen,open_access.is_oa:true&per-page=1&mailto=dwikaljit@gmail.com" \
    -A "MindLink/0.1 (mailto:dwikaljit@gmail.com)")
  echo "$(date '+%H:%M:%S') probe $i → $CODE (streak $STREAK)"
  if [ "$CODE" = "200" ]; then
    STREAK=$((STREAK+1))
    if [ "$STREAK" -ge 3 ]; then
      echo "$(date '+%H:%M:%S') budget genuinely restored (3 clean probes) — launching the flat-100 deficit round"
      /home/kaljit/dev/workspace/nanonetes/corpus/.venv/bin/python \
        /home/kaljit/dev/workspace/nanonetes/scripts/harvest_openalex_regions.py 0 16
      exit 0
    fi
    sleep 10
  else
    STREAK=0
    sleep 300
  fi
done
echo "24h elapsed — budget never returned"
