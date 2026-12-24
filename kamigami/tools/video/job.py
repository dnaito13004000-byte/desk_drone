# 使い方: job.py 番号 総数 … 担当のコマだけを処理（途中から再開できる）
import sys,os,cv2,time,ncnn,upn
w,nw=int(sys.argv[1]),int(sys.argv[2]);upn.cfg(use_bf16_storage=True,num_threads=2//nw);upn.load();K='/home/claude/desk_drone/kamigami/'
for f in open('list.txt').read().split():
    d='fr/'+f.replace('/','_');os.makedirs(d,exist_ok=True)
    if os.path.exists(d+'.done'):continue
    v=cv2.VideoCapture(K+f+'.mp4');i=0
    while True:
        ok,a=v.read()
        if not ok:break
        p=f'{d}/{i:04d}.png'
        if i%nw==w and not os.path.exists(p):
            cnt=globals().get('cnt',0)+1
            if cnt>50:sys.exit(9)
            b=upn.up(a);b=cv2.resize(b,(a.shape[1]*3//2,a.shape[0]*3//2),interpolation=cv2.INTER_AREA);cv2.imwrite(p+'.t.png',b,[cv2.IMWRITE_PNG_COMPRESSION,1]);os.rename(p+'.t.png',p)
        i+=1
    print(w,f,i,time.strftime('%H:%M:%S'),flush=True)
