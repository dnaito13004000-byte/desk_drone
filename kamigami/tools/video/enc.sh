# 終わった動画を順に mp4 にする
K=/home/claude/desk_drone/kamigami; mkdir -p out
for f in $(cat list.txt); do d=fr/$(echo $f|tr / _); [ -f $d.done ] && continue; n=$(python3 -c "import cv2;v=cv2.VideoCapture('$K/$f.mp4');i=0
while v.grab():i+=1
print(i)"); c=$(ls $d 2>/dev/null | grep -vc '\.t\.png'); [ "$c" = "$n" ] || { echo "$f $c/$n"; continue; }
o=out/$(echo $f|tr / _).mp4
for crf in 23 25 27 29 31; do ffmpeg -nostdin -v error -y -framerate 24 -i $d/%04d.png -i $K/$f.mp4 -map 0:v -map 1:a? -c:a copy -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -preset medium -crf $crf -movflags +faststart $o; s=$(stat -c %s $o); [ $s -le 5400000 ] && break; done
echo "$f 完成 crf$crf $s"; touch $d.done; done
