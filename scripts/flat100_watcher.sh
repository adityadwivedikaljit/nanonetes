#!/bin/zsh
# scripts/flat100_watcher.sh v3 — the outer-loop guardian: probe OpenAlex,
# launch the flat-100 round when the budget truly returns (3 consecutive
# clean probes), then RETURN TO PROBING — deficits may remain, budget may
# flap, and the round may need repeats. Bounded at 24 hours total.
DEADLINE=$((SECONDS + 86400))
while [ $SECONDS -lt $DEADLINE ]; do
  STREAK=0
  LAUNCHED=0
  while [ $SECONDS -lt $DEADLINE ]; do
    CODE=$(curl -s -o /dev/null -w "%{http_code}" --max-time 20 \
      "https://api.openalex.org/works?filter=title.search:putamen,open_access.is_oa:true&per-page=1&mailto=dwikaljit@gmail.com" \
      -A "MindLink/0.1 (mailto:dwikaljit@gmail.com)")
    echo "$(date '+%H:%M:%S') probe → $CODE (streak $STREAK)"
    if [ "$CODE" = "200" ]; then
      STREAK=$((STREAK+1))
      [ "$STREAK" -ge 3 ] && break
      sleep 10
    else
      STREAK=0
      sleep 300
    fi
  done
  [ $SECONDS -ge $DEADLINE ] && break
  echo "$(date '+%H:%M:%S') budget restored — launching the flat-100 deficit round"
  /home/kaljit/dev/workspace/nanonetes/corpus/.venv/bin/python \
    /home/kaljit/dev/workspace/nanonetes/scripts/harvest_openalex_regions.py 0 16
  echo "$(date '+%H:%M:%S') round finished — returning to probe duty"
  sleep 60
done
echo "watcher shift complete (24h)"
