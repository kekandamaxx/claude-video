#!/usr/bin/env bash
# Media for PressureEdit: two iPhone takes of the same pre-match talk
# (Google Drive: IMG_8247.MOV = team talk vs the army side, IMG_8248.MOV = defence brief).
# Both are 4K 60 fps HEVC in HLG (BT.2020); they are tone-mapped to SDR BT.709,
# conformed to 1080x1920 @ 30 fps and joined into ONE source so the shared
# single-clip EDL template works: take B starts at B_OFFSET seconds.
# Usage: scripts/prepare_pressure.sh IMG_8247.MOV IMG_8248.MOV
set -euo pipefail
A="${1:?IMG_8247.MOV}"; B="${2:?IMG_8248.MOV}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; PUB="$ROOT/public/pressure"; SHARED="$ROOT/public/shared"; TMP="$(mktemp -d)"
mkdir -p "$PUB/video" "$PUB/audio" "$SHARED/music" "$SHARED/sfx"
A_FRAMES=1406   # 46.867 s of take A (its last word ends at 46.12 s); B_OFFSET = 1406/30
TM="zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p"
GRADE="eq=saturation=1.12:contrast=1.03,scale=1080:1920:flags=lanczos"
i=0; for src in "$A" "$B"; do
  i=$((i+1)); n=$([ $i = 1 ] && echo "-frames:v $A_FRAMES" || echo "")
  ffmpeg -v error -y -i "$src" -map 0:v:0 -an -vf "fps=30,$TM,$GRADE" $n \
    -c:v libx264 -preset medium -crf 16 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 "$TMP/v$i.mp4"
  dur=$([ $i = 1 ] && python3 -c "print($A_FRAMES/30)" || ffprobe -v error -show_entries format=duration -of csv=p=0 "$src")
  ffmpeg -v error -y -i "$src" -map 0:a:0 -t "$dur" -ac 1 -ar 48000 "$TMP/a$i.wav"
done
printf "file '%s'\nfile '%s'\n" "$TMP/v1.mp4" "$TMP/v2.mp4" > "$TMP/list.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$TMP/list.txt" -c copy -movflags +faststart "$PUB/video/master.mp4"
ffmpeg -v error -y -i "$PUB/video/master.mp4" -vf scale=540:960 -c:v libx264 -preset veryfast -crf 23 -g 15 -pix_fmt yuv420p "$PUB/video/proxy.mp4"

# Dialogue: same chain as the other coach edits, run over the joined takes.
ffmpeg -v error -y -i "$TMP/a1.wav" -i "$TMP/a2.wav" -filter_complex "[0][1]concat=n=2:v=0:a=1,\
highpass=f=90,afftdn=nr=10:nf=-32:tn=1,\
equalizer=f=250:t=o:w=1:g=-2,equalizer=f=3400:t=o:w=1.2:g=3,\
acompressor=threshold=-22dB:ratio=3:attack=5:release=90:makeup=2,\
loudnorm=I=-14:TP=-1.5:LRA=9" -ar 48000 "$PUB/audio/voice.wav"
rm -rf "$TMP"; echo "media ready in $PUB"
