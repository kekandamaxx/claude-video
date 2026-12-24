#!/usr/bin/env bash
# SFX (Mixkit free licence, not committed), peak-normalised to -1 dBFS -> public/shared/sfx
set -euo pipefail
cd "$(dirname "$0")/../.."; X=public/shared/sfx; W=out/base_work/sfx; mkdir -p "$X" "$W"
get(){ [ -f "$X/$1.wav" ] && return 0; u=https://assets.mixkit.co/active_storage/sfx/$2/$2
  curl -sSL --retry 3 --max-time 40 -o "$W/$1" "$u.wav"; [ "$(stat -c%s "$W/$1")" -lt 2000 ] && curl -sSL --retry 3 --max-time 40 -o "$W/$1" "$u-preview.mp3"
  pk=$(ffmpeg -hide_banner -i "$W/$1" -af volumedetect -f null - 2>&1 | sed -n 's/.*max_volume: \(.*\) dB/\1/p')
  ffmpeg -v error -y -i "$W/$1" -ar 48000 -ac 2 -af "volume=$(python3 -c "print(-1-($pk))")dB" "$X/$1.wav"; }
while read -r k id; do get "$k" "$id" </dev/null & while [ "$(jobs -r | wc -l)" -ge 6 ]; do sleep .1; done; done <<'L'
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
impact_fast 2655
bass_drum 2294
zoom_impact 772
cheer 610
drum_deep 563
wood_hit 2182
sweep 166
shield 833
L
wait
