#!/usr/bin/env bash
# Render the HyperFrames overlays of PressureEdit to transparent VP9 WebM
# (public/pressure/hf/*.webm), which src/edits/pressure/Graphics.tsx lays over the footage.
# Cue times inside hyperframes/pressure/*/index.html follow the EDL; re-render after
# changing src/edits/pressure/edl.ts.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; OUT="$ROOT/public/pressure/hf"; mkdir -p "$OUT"
export HYPERFRAMES_TELEMETRY_DISABLED=1
for n in hook endcard; do
  (cd "$ROOT/hyperframes/pressure/$n" && npx --yes hyperframes@0.9.106 lint && \
   npx --yes hyperframes@0.9.106 render --format webm --fps 30 --quality delivery --output "$OUT/$n.webm")
done
echo "overlays ready in $OUT"
