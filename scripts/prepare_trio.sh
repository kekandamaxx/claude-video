#!/usr/bin/env bash
# Media for the handball edit (IMG_6011 huddle, IMG_6013 sideline, IMG_6017 huddle,
# IMG_6015 sideline with the goal). The four clips are joined back to back into one master + one voice track, so the
# EDL addresses them on one source clock:
#   6011 -> 0.000 s, 6013 -> 49.400 s, 6017 -> 94.533 s, 6015 -> 131.067 s  (see src/edits/trio/edl.ts OFF).
# fps=30 gives 1482 / 1354 / 1096 / 2156 frames, so each audio track is padded/cut to its
# clip's video length before the join (keeps lip sync exact on the later clips).
# Usage: scripts/prepare_trio.sh IMG_6011.mp4 IMG_6013.mp4 IMG_6017.mp4 IMG_6015.mp4
set -euo pipefail
A="$1"; B="$2"; Cc="$3"; D="$4"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; PUB="$ROOT/public/trio"; SHARED="$ROOT/public/shared"; TMP="$(mktemp -d)"
mkdir -p "$PUB/video" "$PUB/audio" "$SHARED/music"
# 720x1280 29.97 phone exports -> 1080x1920 30 fps (lanczos + light unsharp), joined.
ffmpeg -v error -y -i "$A" -i "$B" -i "$Cc" -i "$D" -filter_complex "\
[0:v]fps=30,scale=1080:1920:flags=lanczos,unsharp=5:5:0.5,setsar=1[v0];\
[1:v]fps=30,scale=1080:1920:flags=lanczos,unsharp=5:5:0.5,setsar=1[v1];\
[2:v]fps=30,scale=1080:1920:flags=lanczos,unsharp=5:5:0.5,setsar=1[v2];\
[3:v]fps=30,scale=1080:1920:flags=lanczos,unsharp=5:5:0.5,setsar=1[v3];\
[v0][v1][v2][v3]concat=n=4:v=1:a=0[v]" -map "[v]" -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -movflags +faststart "$PUB/video/master.mp4"
ffmpeg -v error -y -i "$PUB/video/master.mp4" -vf scale=540:960 -c:v libx264 -preset veryfast -crf 23 -g 15 -pix_fmt yuv420p "$PUB/video/proxy.mp4"
# Dialogue: same chain as the other coach edits, run on the joined track.
ffmpeg -v error -y -i "$A" -i "$B" -i "$Cc" -i "$D" -filter_complex "[0:a]apad,atrim=0:49.4[a0];[1:a]apad,atrim=0:45.133333[a1];[2:a]apad,atrim=0:36.533333[a2];[3:a]apad,atrim=0:71.866667[a3];[a0][a1][a2][a3]concat=n=4:v=0:a=1,aformat=channel_layouts=mono,aresample=48000,\
highpass=f=90,afftdn=nr=12:nf=-30:tn=1,\
equalizer=f=250:t=o:w=1:g=-2,equalizer=f=3400:t=o:w=1.2:g=3,\
acompressor=threshold=-22dB:ratio=3:attack=5:release=90:makeup=2,\
loudnorm=I=-14:TP=-1.5:LRA=9[a]" -map "[a]" "$PUB/audio/voice.wav"
rm -rf "$TMP"; echo "media ready in $PUB"
