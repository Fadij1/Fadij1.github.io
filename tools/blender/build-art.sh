#!/usr/bin/env bash
# Renders the page loops and encodes them to public/lab/art/<scene>.mp4 + .jpg (first frame).
# usage: tools/blender/build-art.sh [scene ...]   (run from the repo root, needs Blender + ffmpeg)
set -e
here="$(dirname "$0")"; out=public/lab/art; tmp="$(cygpath -m "$(mktemp -d)")"; mkdir -p "$out"
all=("$@"); [ ${#all[@]} -eq 0 ] && all=(air falcon nova jarvis yolo balancer aegis marketplace locker dino elearning rating motor washer mips)
job() {
  "$here/run.sh" "$here/scenes.py" "$tmp" anim "$@" | grep -iE 'error|trace' || true
  for s in "$@"; do (
    # A soft bloom makes the emissive parts glow; the light scenes only need a plain encode
    bloom="split[a][b];[b]curves=all='0/0 0.72/0 1/1',gblur=sigma=16[g];[a][g]blend=all_mode=screen:all_opacity=0.55,format=yuv420p"
    case $s in marketplace|elearning|washer|dino|nova) bloom="format=yuv420p";; esac
    ffmpeg -v error -y -framerate 24 -i "$tmp/${s}_%03d.jpg" -filter_complex "[0]format=gbrp,$bloom" -c:v libx264 -preset slow -crf 23 -g 24 -movflags +faststart -an "$out/$s.mp4"
    ffmpeg -v error -y -i "$out/$s.mp4" -frames:v 1 -q:v 3 "$out/$s.jpg"
    echo "$s ok"
  ) & done; wait
}
# Three Blender processes at a time keep the GPU busy without filling its memory
n=${#all[@]}; k=$(( (n + 2) / 3 ))
for ((i = 0; i < n; i += k)); do job "${all[@]:i:k}" & done; wait
rm -rf "$tmp"
