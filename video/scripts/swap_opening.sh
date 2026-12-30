#!/bin/bash
# Puts a newly rendered opening in front of a finished final; picture and sound of everything after it stay as they are.
#   bash scripts/swap_opening.sh <final with sound.mp4> <opening.mp4> <out.mp4>
# Copies the old picture without re-encoding when the frame after the opening is a key frame (a hard cut usually is); otherwise it encodes once at crf 14.
set -e
F="$1"; O="$2"; OUT="$3"; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
[ -f "$F" ] || { echo "Can't find the final: $F"; exit 1; }; [ -f "$O" ] || { echo "Can't find the opening: $O"; exit 1; }
count() { ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of csv=p=0 "$1" | tr -dc 0-9; }
size() { ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0:s=x "$1" | head -1 | tr -d ' ,'; }
N=$(count "$O"); ALL=$(count "$F"); [ "$(size "$F")" = "$(size "$O")" ] || { echo "Sizes differ: final $(size "$F"), opening $(size "$O")"; exit 1; }
KEY=$(ffprobe -v error -select_streams v:0 -show_entries packet=pts_time,flags -of csv=p=0 "$F" | sort -n | awk -F, -v n="$N" 'NR == n + 1 { print ($2 ~ /K/) ? 1 : 0 }')
if [ "$KEY" = 1 ]; then
  ffmpeg -v error -y -i "$F" -map 0:v:0 -c copy -f segment -segment_frames "$N" -reset_timestamps 1 "$T/part%d.mp4"
  ffmpeg -v error -y -i "$O" -map 0:v:0 -c copy "$T/new.mp4"; printf "file '%s'\nfile '%s'\n" "$T/new.mp4" "$T/part1.mp4" > "$T/list.txt"
  ffmpeg -v error -y -f concat -safe 0 -i "$T/list.txt" -i "$F" -map 0:v:0 -map 1:a:0 -c copy -movflags +faststart "$OUT"
else
  ffmpeg -v error -y -i "$O" -i "$F" -filter_complex "[1:v]trim=start_frame=$N,setpts=PTS-STARTPTS[b];[0:v]setpts=PTS-STARTPTS[a];[a][b]concat=n=2:v=1[v]" -map "[v]" -map 1:a:0 -c:v libx264 -preset slow -crf 14 -r 30 -c:a copy -movflags +faststart "$OUT"
fi
G=$(count "$OUT"); [ "$G" = "$ALL" ] && echo "Done: $OUT ($G frames, the first $N are new)" || { echo "Frame count is off: $G instead of $ALL. Don't upload this one."; exit 1; }
