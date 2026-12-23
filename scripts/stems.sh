#!/usr/bin/env bash
# Render voice / music / sfx stems of a composition to out/<Comp>/stem_*.wav (sound only, in parallel).
# BUNDLE=<dir> reuses an existing bundle.
set -euo pipefail
COMP="${1:?composition id}"; OUT="out/$COMP"; mkdir -p "$OUT"
B="${BUNDLE:-out/.stems_bundle}"; [ -n "${BUNDLE:-}" ] || npx remotion bundle --out-dir "$B" --log=error >/dev/null
pids=()
for s in voice music sfx; do
  v=false; m=false; x=false
  [ "$s" = voice ] && v=true; [ "$s" = music ] && m=true; [ "$s" = sfx ] && x=true
  npx remotion render "$B" "$COMP" "$OUT/stem_$s.wav" --codec=wav --log=error --concurrency=1 \
    --props="{\"preview\":true,\"guides\":false,\"music\":$m,\"sfx\":$x,\"voice\":$v,\"qa\":\"audio\"}" & pids+=($!)
done
for p in "${pids[@]}"; do wait "$p"; done
[ -n "${BUNDLE:-}" ] || rm -rf "$B"
