#!/bin/zsh
# scripts/flat100_watcher.sh — THE PATIENCE LOOP (CEO standing order: keep
# working, don't stop). Waits out OpenAlex's daily budget with a single cheap
# probe every 15 minutes; the moment the API answers 200, runs the flat-100
# deficit round to completion. Bounded at 24 hours.
for i in {1..96}; do
  CODE=$(curl -s -o /dev/null -w "%{http_code}" --max-time 20 \
    "https://api.openalex.org/works?filter=title.search:putamen,open_access.is_oa:true&per-page=1&mailto=dwikaljit@gmail.com" \
    -A "MindLink/0.1 (mailto:dwikaljit@gmail.com)")
  echo "$(date '+%H:%M:%S') probe $i → $CODE"
  if [ "$CODE" = "200" ]; then
    echo "$(date '+%H:%M:%S') budget restored — launching the flat-100 deficit round"
    /home/kaljit/dev/workspace/nanonetes/corpus/.venv/bin/python \
      /home/kaljit/dev/workspace/nanonetes/scripts/harvest_openalex_regions.py 0 16
    exit 0
  fi
  sleep 900
done
echo "24h elapsed — budget never returned"
