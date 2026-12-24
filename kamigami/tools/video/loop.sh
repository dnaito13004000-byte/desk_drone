w=$1; while :; do python3 -u job.py $w 2 >> j$w.log 2>&1; r=$?; [ $r = 0 ] && break; sleep 1; done
