#!/usr/bin/env bash
# X-Shark Handball (alumni friendly game) — five phone clips from Google Drive > Video:
#   IMG_5979 (pre-game chat), IMG_5987 + IMG_5988 (huddles), IMG_5990 + IMG_5991 (bench, live play).
# Each clip is conformed to 30 fps 1080x1920 and trimmed to whole frames, then all five
# are concatenated into one source timeline so the shared single-source EDL engine works.
# Offsets of each clip inside that timeline -> public/xshark/offsets.json.
# Usage: scripts/prepare_xshark.sh [dir with the IMG_59xx.mp4 files] (default assets/xshark)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="${1:-$ROOT/assets/xshark}"
PUB="$ROOT/public/xshark"; TMP="$(mktemp -d)"
mkdir -p "$PUB/video" "$PUB/audio"
CLIPS=(IMG_5979 IMG_5987 IMG_5988 IMG_5990 IMG_5991)

off=0; json="{"; list_v="$TMP/v.txt"; list_a="$TMP/a.txt"; : > "$list_v"; : > "$list_a"
for c in "${CLIPS[@]}"; do
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$SRC/$c.mp4")
  n=$(python3 -c "import math; print(math.floor(float('$d')*30)-1)")  # whole frames, minus one for safety
  t=$(python3 -c "print($n/30)")
  # Picture: 30 fps CFR, lanczos upscale + light unsharp (phone export is 720x1280).
  ffmpeg -v error -y -i "$SRC/$c.mp4" -map 0:v:0 -an -t "$t" \
    -vf "fps=30,scale=1080:1920:flags=lanczos,unsharp=5:5:0.45:5:5:0" -frames:v "$n" \
    -c:v libx264 -preset medium -crf 16 -pix_fmt yuv420p "$TMP/$c.mp4"
  # Dialogue per clip (levels differ between clips): rumble cut, crowd-noise reduction,
  # de-mud, presence lift, compression, -16 LUFS; the final master goes to -14.
  ffmpeg -v error -y -i "$SRC/$c.mp4" -map 0:a:0 -t "$t" -ac 1 -ar 48000 -af "\
highpass=f=100,afftdn=nr=12:nf=-30:tn=1,\
equalizer=f=250:t=o:w=1:g=-2.5,equalizer=f=3400:t=o:w=1.2:g=3,\
acompressor=threshold=-24dB:ratio=3:attack=5:release=90:makeup=2,\
loudnorm=I=-16:TP=-1.5:LRA=9,aresample=48000" "$TMP/$c.wav"
  # Raw 16 kHz mono for ASR.
  ffmpeg -v error -y -i "$SRC/$c.mp4" -map 0:a:0 -t "$t" -ac 1 -ar 16000 "$PUB/audio/${c}_asr.wav"
  echo "file '$TMP/$c.mp4'" >> "$list_v"; echo "file '$TMP/$c.wav'" >> "$list_a"
  json="$json\"$c\": {\"start\": $off, \"dur\": $t},"
  off=$(python3 -c "print(round($off+$t, 4))")
done
echo "${json%,}}" > "$PUB/offsets.json"

ffmpeg -v error -y -f concat -safe 0 -i "$list_v" -c copy -movflags +faststart "$PUB/video/master.mp4"
ffmpeg -v error -y -i "$PUB/video/master.mp4" -vf scale=540:960 -c:v libx264 -preset veryfast \
  -crf 23 -g 15 -pix_fmt yuv420p "$PUB/video/proxy.mp4"
python3 "$ROOT/scripts/assemble_voice.py" "$TMP" "$PUB"  # exact sample offsets (ffmpeg concat drifted 0.2 s)
rm -rf "$TMP"
cat "$PUB/offsets.json"; echo "media ready in $PUB (total ${off}s)"
