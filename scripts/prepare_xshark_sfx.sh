#!/usr/bin/env bash
# Shared SFX + the X-Shark music bed (Mixkit free licence: use in videos, not redistributed as files).
# SFX are peak-normalised to -1 dBFS, 48 kHz stereo -> public/shared/sfx/<name>.wav
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SHARED="$ROOT/public/shared"; TMP="$(mktemp -d)"
mkdir -p "$SHARED/music" "$SHARED/sfx"
declare -A SFX=(
  # template set (scripts/prepare_media.sh)
  [impact_trailer]=2908 [whoosh_fast]=1492 [whoosh_cine]=1490 [swoosh_wind]=1471
  [swoosh_accent]=1464 [riser]=790 [heartbeat]=498 [pop_light]=3005 [pop_hard]=2364
  [tick]=1061 [bass_hit]=2299 [glitch_break]=2952 [buzzer]=1647 [crowd]=3022
  [impact_fast]=2655 [zoom_impact]=772 [bass_drum]=2294 [whoosh_hit]=2919
  # X-Shark additions
  [whistle]=615        # Police short whistle (referee stand-in)
  [rewind_fast]=1092   # Fast tape rewind cinematic transition
  [flashback]=1087     # Flashback echo rewind
  [shutter]=1438       # Vintage camera shutter
  [cheer_short]=459    # Male crowd cheering short
  [cheer_big]=462      # Huge crowd cheering victory
  [vinyl_stop]=704     # Vinyl stop fast scratch
  [bells]=938          # Uplifting bells notification
  [sweep_small]=166    # Fast small sweep transition
)
for name in "${!SFX[@]}"; do
  [ -f "$SHARED/sfx/$name.wav" ] && continue
  id=${SFX[$name]}
  curl -sSL -o "$TMP/$id.wav" "https://assets.mixkit.co/active_storage/sfx/$id/$id.wav"
  if [ "$(stat -c%s "$TMP/$id.wav")" -lt 2000 ] || ! ffprobe -v error "$TMP/$id.wav" >/dev/null 2>&1; then
    curl -sSL -o "$TMP/$id.wav" "https://assets.mixkit.co/active_storage/sfx/$id/$id-preview.mp3"
  fi
  peak=$(ffmpeg -hide_banner -i "$TMP/$id.wav" -af volumedetect -f null - 2>&1 | sed -n 's/.*max_volume: \(.*\) dB/\1/p')
  gain=$(python3 -c "print(-1.0-($peak))")
  ffmpeg -v error -y -i "$TMP/$id.wav" -ar 48000 -ac 2 -af "volume=${gain}dB" "$SHARED/sfx/$name.wav"
done

# Music bed: Mixkit id ${MUSIC_ID:-80}. Carve a 1-4 kHz pocket for the voice, normalise.
MID="${MUSIC_ID:-80}"
if [ ! -f "$SHARED/music/xshark_bed.wav" ]; then
  curl -sSL -o "$TMP/music.mp3" "https://assets.mixkit.co/music/$MID/$MID.mp3"
  ffmpeg -v error -y -i "$TMP/music.mp3" -ar 48000 -ac 2 -af "\
equalizer=f=1800:t=o:w=1.5:g=-6,equalizer=f=3500:t=o:w=1:g=-4,\
loudnorm=I=-14:TP=-1.5:LRA=11" "$SHARED/music/xshark_bed.wav"
fi
rm -rf "$TMP"
ls "$SHARED/sfx" | wc -l; echo "sfx + music ready"
