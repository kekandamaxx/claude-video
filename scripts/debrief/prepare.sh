#!/usr/bin/env bash
# Media for DebriefEdit: nine HDR iPhone clips -> one SDR reel, dialogue, music bed, SFX.
# Usage: DF_PY=/path/to/deepfilternet-venv/bin/python scripts/debrief/prepare.sh <folder with IMG_7299..7309.MOV>
# The clip order and lengths here are the CLIPS map in src/edits/debrief/edl.ts.
set -euo pipefail
SRC="$(cd "${1:?folder with the .MOV files}" && pwd)"; cd "$(dirname "$0")/../.."
P=public/debrief; X=public/shared/sfx; W="$PWD/out/debrief_work"; mkdir -p "$P/video" "$P/audio" "$X" "$W"/{reel,aud,mus,sfx}

# 1. HLG HDR -> BT.709. The two tent clips are darker, so they get more denoise and a gamma lift.
clip() { local pre="fps=30"; [ "${6:-}" = slow ] && pre="setpts=2*PTS,fps=30"
  ffmpeg -v error -y -ss "$3" -t "$4" -i "$SRC/$2.MOV" -an -vf "$pre,zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=mobius:param=0.4:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,$5" \
    -threads 2 -c:v libx264 -preset veryfast -crf 15 -g 15 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -video_track_timescale 30000 "$W/reel/$1.mp4"; }
export -f clip; export SRC W
DARK='hqdn3d=3:2:5:4,eq=gamma=1.14:saturation=1.04'
printf '%s\0' \
  "a7300 IMG_7300 0 15 hqdn3d=1.5:1:3:3" "b7301 IMG_7301 0 29 $DARK" "c7302 IMG_7302 0 19.8 $DARK" \
  "d7303 IMG_7303 0 24 hqdn3d=1.5:1:3:3" "e7304 IMG_7304 0 12 hqdn3d=1:1:2:2" "f7305 IMG_7305 0 12 hqdn3d=1:1:2:2" \
  "g7308 IMG_7308 0 22 hqdn3d=1:1:2:2" "h7309 IMG_7309 40 14 hqdn3d=2:1.5:4:4" \
  "sHud IMG_7309 50.6 2.4 hqdn3d=2:1.5:4:4 slow" "sPat IMG_7299 4.5 3 hqdn3d=1.5:1:3:3 slow" \
  | xargs -0 -P 3 -I{} bash -c 'clip {}'
for n in a7300 b7301 c7302 d7303 e7304 f7305 g7308 h7309 sHud sPat; do echo "file '$W/reel/$n.mp4'"; done > "$W/list.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$W/list.txt" -c copy -movflags +faststart "$P/video/master.mp4"
n=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$P/video/master.mp4")
[ "$n" = 4759 ] || { echo "reel has $n frames, the edit expects 4759" >&2; exit 1; }
ffmpeg -v error -y -i "$P/video/master.mp4" -vf scale=540:960 -c:v libx264 -preset veryfast -crf 20 -g 15 -pix_fmt yuv420p "$P/video/proxy.mp4"

# 2. SFX (Mixkit ids, free licence, not committed), peak-normalised to -1 dBFS.
while read -r k id; do [ -f "$X/$k.wav" ] && continue
  u=https://assets.mixkit.co/active_storage/sfx/$id/$id
  curl -sSL --retry 3 -o "$W/sfx/$k" "$u.wav"; [ "$(stat -c%s "$W/sfx/$k")" -lt 2000 ] && curl -sSL --retry 3 -o "$W/sfx/$k" "$u-preview.mp3"
  pk=$(ffmpeg -hide_banner -i "$W/sfx/$k" -af volumedetect -f null - 2>&1 | sed -n 's/.*max_volume: \(.*\) dB/\1/p')
  ffmpeg -v error -y -i "$W/sfx/$k" -ar 48000 -ac 2 -af "volume=$(python3 -c "print(-1-($pk))")dB" "$X/$k.wav"
done <<'S'
impact_trailer 2908
impact_big 788
whoosh_deep 1143
whoosh_fast 1492
whoosh_cine 1490
swoosh_accent 1464
swoosh_wind 1471
riser 790
heartbeat 498
pop_light 3005
pop_hard 2364
tick 1061
bass_hit 2299
glitch_break 2952
buzzer 1647
impact_fast 2655
bass_drum 2294
zoom_impact 772
rewind 1092
cheer 610
drum_deep 563
wood_hit 2182
sweep 166
shield 833
S

# 3. Overlay (also writes timing.json), dialogue, music bed.
scripts/debrief/overlay.sh
for f in "$SRC"/IMG_73*.MOV; do b=$(basename "$f" .MOV); ffmpeg -v error -y -i "$f" -map 0:a:0 -ac 1 -ar 48000 "$W/aud/$b.48.wav"; done
"${DF_PY:-python3}" scripts/debrief/denoise.py "$W/aud"
python3 scripts/debrief/voice.py "$W/aud" "$P/timing.json" "$P/audio/voice.wav"
for i in 676 846; do curl -sSL --retry 3 -o "$W/mus/$i.mp3" "https://assets.mixkit.co/music/$i/$i.mp3"; done
python3 scripts/debrief/bed.py "$W/mus/676.mp3" "$W/mus/846.mp3" "$P/timing.json" "$P/audio/bed.wav"
echo "media ready in $P"
