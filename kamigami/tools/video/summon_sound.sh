#!/bin/sh
# 召喚ムービーの音を取り出す。動画を差し替えたら kamigami/ で実行する（動画は無音で流し、音は sfx/summon/*.mp3 を重ねて鳴らす。iPhoneで音楽が止まるのを防ぐため）
for f in video/*_summon.mp4; do n=$(basename "$f" _summon.mp4); ffmpeg -v error -y -i "$f" -vn -ac 2 -ar 44100 -b:a 96k "sfx/summon/$n.mp3"; done
