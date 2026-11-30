#!/usr/bin/env bash
# Render a composition and loudness-master it.
# Usage: scripts/render.sh <Composition> preview|final  -> out/<Composition>/<mode>.mp4
set -euo pipefail
COMP="${1:?composition id}"; MODE="${2:?preview|final}"; OUT="out/$COMP"; mkdir -p "$OUT"
if [ "$MODE" = preview ]; then
  npx remotion render "$COMP" "$OUT/preview_raw.mp4" --log=error --scale=0.5 --crf=23 --audio-bitrate=256k \
    --props='{"preview":true,"guides":false,"music":true,"sfx":true,"voice":true}'
else
  npx remotion render "$COMP" "$OUT/final_raw.mp4" --log=error --crf=16 --audio-bitrate=320k \
    --props='{"preview":false,"guides":false,"music":true,"sfx":true,"voice":true}'
fi
scripts/master_audio.sh "$OUT/${MODE}_raw.mp4" "$OUT/$MODE.mp4"
if [ "$MODE" = final ]; then
  # Upload copy: Remotion's frames are full-range BT.601 (yuvj420p); convert to broadcast-range
  # BT.709 so phones and desktop players do not show it washed out. Audio is copied untouched.
  ffmpeg -v error -y -i "$OUT/final.mp4" -map 0 -c:a copy -c:v libx264 -preset slow -crf 17 -profile:v high -level 4.2 \
    -vf "scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p" \
    -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart "$OUT/${COMP}_final.mp4"
  echo "upload copy -> $OUT/${COMP}_final.mp4"
fi
