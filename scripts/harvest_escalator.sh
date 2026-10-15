#!/bin/zsh
# scripts/harvest_escalator.sh — THE AUTO-ESCALATOR: waits for the running
# harvester round to finish, then launches each escalating cap round in
# sequence (500 → 1200 → 3000 → 8000) until ~30k unique papers sit in the
# cache. Bounded at 24 hours; every round is resumable via the seen-set.
DEADLINE=$((SECONDS + 86400))
for CAP in 500 1200 3000 8000; do
  # wait for any running harvester to finish
  while pgrep -f "harvest_openalex_regions" > /dev/null 2>&1; do
    echo "$(date '+%H:%M:%S') a harvester round is running — waiting"
    sleep 300
    [ $SECONDS -ge $DEADLINE ] && exit 0
  done
  echo "$(date '+%H:%M:%S') launching cap $CAP round (16 workers)"
  /home/kaljit/dev/workspace/nanonetes/corpus/.venv/bin/python \
    /home/kaljit/dev/workspace/nanonetes/scripts/harvest_openalex_regions.py "$CAP" 16
  echo "$(date '+%H:%M:%S') cap $CAP round complete"
done
