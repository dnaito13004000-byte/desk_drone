#!/bin/sh
# 召喚ムービーの音を動画から切り離す。動画を差し替えたら kamigami/ で実行し、arena.js の _summon.mp4?v= を1つ上げる
# （音つきの動画を流すと iPhone で対戦の音楽が止まるため、動画は音なしにし、音は sfx/summon/*.mp3 を音楽に重ねて鳴らす）
for f in video/*_summon.mp4; do n=$(basename "$f" _summon.mp4)
 [ -z "$(ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$f")" ] && continue
 ffmpeg -v error -y -i "$f" -vn -ac 2 -ar 44100 -b:a 96k "sfx/summon/$n.mp3"
 ffmpeg -v error -y -i "$f" -map 0:v -c copy -movflags +faststart "$f.tmp.mp4" && mv "$f.tmp.mp4" "$f"
done
