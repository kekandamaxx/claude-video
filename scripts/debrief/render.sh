#!/usr/bin/env bash
# scripts/debrief/render.sh preview|final   (final only after the preview is approved)
# Picture and sound render separately, so a mix change does not re-render the picture:
# KEEP_PICTURE=1 reuses the last picture. Master: gain into an oversampled limiter, -14 LUFS, <= -1 dBTP.
set -euo pipefail
MODE="${1:?preview|final}"; cd "$(dirname "$0")/../.."; O=out/DebriefEdit; mkdir -p "$O"
B="${BUNDLE:-out/debrief_bundle}"; [ -n "${BUNDLE:-}" ] || { rm -rf "$B"; npx remotion bundle --out-dir "$B" --log=error >/dev/null; }
Q=(--crf=16); [ "$MODE" = preview ] && Q=(--crf=20 --scale=0.6666666666666666)
[ -n "${KEEP_PICTURE:-}" ] || npx remotion render "$B" DebriefEdit "$O/${MODE}_picture.mp4" --muted "${Q[@]}" --log=error --props='{"preview":false,"guides":false,"music":false,"sfx":false,"voice":false}'
npx remotion render "$B" DebriefEdit "$O/mix.wav" --codec=wav --log=error --props='{"preview":true,"guides":false,"music":true,"sfx":true,"voice":true,"qa":"audio"}'
lufs() { ffmpeg -hide_banner -nostats -i "$1" ${2:+-af "$2"} -f null - 2>&1 | awk '/^ +I:/{v=$2} END{print v}'; }
chain() { echo "volume=$1dB,aresample=192000,alimiter=limit=0.84:attack=4:release=70:level=0,aresample=48000"; }
g=0; for _ in 1 2 3 4; do l=$(lufs "$O/mix.wav" "$(chain "$g"),ebur128"); g=$(python3 -c "print(round($g + (-14 - ($l)), 2))"); done
# Remotion's JPEG frames are full-range BT.601: convert to broadcast-range BT.709, as TikTok/IG expect.
V=(-vf "scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p"
  -c:v libx264 -preset medium -crf "$([ "$MODE" = final ] && echo 16 || echo 21)" -profile:v high -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709)
ffmpeg -v error -y -i "$O/${MODE}_picture.mp4" -i "$O/mix.wav" -map 0:v -map 1:a "${V[@]}" -af "$(chain "$g")" -c:a aac -b:a 256k -movflags +faststart -shortest "$O/$MODE.mp4"
echo "gain $g dB -> $O/$MODE.mp4"
