#!/usr/bin/env python3
"""ストーリーの漫画（story/ep*/, story/thumb/）の外側の白い余白を、上下左右とも切り落とす。
使い方: kamigami/ で python3 tools/trim_story.py [--dry] [ep21 …]   絵を差し替えたら実行し、episode.js の EP_VER を1つ上げる"""
import sys,glob
import numpy as np
from PIL import Image
SKIP=('ep1/o02','ep11/o01')
dry='--dry' in sys.argv;K=[a for a in sys.argv[1:] if a[0]!='-']
fs=sorted(glob.glob('story/ep*/*.webp')+glob.glob('story/thumb/*.webp'));n=0
for f in fs:
    if K and not any(f'/{k}/' in f or f'/{k}.' in f for k in K):continue
    im=Image.open(f).convert('RGB');a=np.asarray(im).min(2);H,W=a.shape;t,b,l,r=0,H,0,W
    lim=lambda s:max(12,int(s*.12))
    def white(v):return (v>=200).mean()>=.9 and (v>=225).mean()>=.6
    while True:                       # 四辺を交互に、白い列・行が続くかぎり削る
        c=a[t:b,l:r];o=(t,b,l,r)
        if white(c[0]) and t<lim(H):t+=1
        if white(c[-1]) and H-b<lim(H):b-=1
        if white(c[:,0]) and l<lim(W):l+=1
        if white(c[:,-1]) and W-r<lim(W):r-=1
        if o==(t,b,l,r):break
    # 余白と絵の境目のにじみも1〜2px落とす
    t+=2*(t>0);b-=2*(b<H);l+=2*(l>0);r-=2*(r<W)
    # ふちの3px以内に残った細い白線も落とす（白い背景の絵は除く）
    if not any(x in f for x in SKIP):
        c=a[t:b,l:r];bad=lambda v:(v>=200).mean()>=.75
        for k in (2,1,0):
            if bad(c[k]):t+=k+1;break
        for k in (2,1,0):
            if bad(c[-1-k]):b-=k+1;break
        for k in (2,1,0):
            if bad(c[:,k]):l+=k+1;break
        for k in (2,1,0):
            if bad(c[:,-1-k]):r-=k+1;break
    if (t,b,l,r)==(0,H,0,W):continue
    n+=1
    print(f,(W,H),'上',t,'下',H-b,'左',l,'右',W-r)
    if not dry:im.crop((l,t,r,b)).save(f,quality=92,method=6)
print(n,'枚 /',len(fs))
