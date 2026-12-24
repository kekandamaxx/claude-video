#!/usr/bin/env bash
# Picture for BaseEdit: three 720x1280 phone clips -> one 1440x2560 reel (the virtual camera in
# src/edits/base/camera.ts crops into it) plus a half-speed copy of IMG_7571 9.4-13.1 s.
# Usage: scripts/base/prepare_video.sh <folder with IMG_7569/7570/7571.mp4>
set -euo pipefail
SRC="$(cd "${1:?folder}" && pwd)"; cd "$(dirname "$0")/../.."; W="$PWD/out/base_work"; P=public/base/video; mkdir -p "$W" "$P"
UP="scale=1440:2560:flags=lanczos,unsharp=5:5:0.55:3:3:0"
ENC=(-an -c:v libx264 -preset veryfast -crf 15 -g 15 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -video_track_timescale 30000 -threads 1)
ffmpeg -v error -y -i "$SRC/IMG_7569.mp4" -vf "fps=30,$UP" -frames:v 717 "${ENC[@]}" "$W/a.mp4" &
ffmpeg -v error -y -i "$SRC/IMG_7570.mp4" -vf "fps=30,$UP" -frames:v 393 "${ENC[@]}" "$W/b.mp4" &
ffmpeg -v error -y -i "$SRC/IMG_7571.mp4" -vf "fps=30,$UP" -frames:v 394 "${ENC[@]}" "$W/c.mp4" &
# Motion-interpolated at source size, then upscaled.
ffmpeg -v error -y -ss 9.4 -t 3.7 -i "$SRC/IMG_7571.mp4" -vf "minterpolate=fps=60:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none,setpts=2*PTS,fps=30,$UP" -frames:v 216 "${ENC[@]}" "$W/s.mp4" &
wait
for f in a b c s; do echo "file '$W/$f.mp4'"; done > "$W/list.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$W/list.txt" -c copy -movflags +faststart "$P/master.mp4"
n=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$P/master.mp4")
[ "$n" = 1720 ] || { echo "reel has $n frames, the edit expects 1720" >&2; exit 1; }
ffmpeg -v error -y -i "$P/master.mp4" -vf scale=720:1280 -c:v libx264 -preset veryfast -crf 20 -g 15 -pix_fmt yuv420p "$P/proxy.mp4"
