#!/usr/bin/env bash
# Renders the HyperFrames (HTML + GSAP) motion-graphics pieces of an edit as
# transparent VP9 WebM and copies them to public/<edit>/hf/ for Remotion.
# Usage: scripts/render_hyperframes.sh huddle
# Needs: cd hyperframes && npm ci (hyperframes@0.9.49, pinned).
set -euo pipefail
EDIT="${1:?edit id}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/hyperframes/$EDIT"; OUT="$ROOT/public/$EDIT/hf"; mkdir -p "$OUT" "$SRC/out"
export HYPERFRAMES_TELEMETRY_DISABLED=1 DO_NOT_TRACK=1
[ -x /opt/pw-browsers/chromium ] && export PUPPETEER_EXECUTABLE_PATH=/opt/pw-browsers/chromium
cd "$SRC"
for comp in *.html; do
  name="${comp%.html}"
  "$ROOT/hyperframes/node_modules/.bin/hyperframes" render -c "$comp" -o "out/$name.webm" --format webm --fps 30 -q delivery --quiet
  cp "out/$name.webm" "$OUT/$name.webm"
  echo "$name -> public/$EDIT/hf/$name.webm"
done
