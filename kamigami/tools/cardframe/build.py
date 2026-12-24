# カード画像の焼き直し： python3 build.py <出力先フォルダ> [カードキー...]
import sys,os,struct,subprocess
from PIL import Image,ImageDraw,ImageFont
import numpy as np
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.join(HERE,'..','..')
F=os.environ.get('CARD_FONTS','/tmp/f');BIN='/tmp/f/frame'
CW,CH=591,887;OW=int(os.environ.get('CARD_W','660'));OH=round(OW*CH/CW);SS=2
COL={'烈火':0,'奔流':1,'天象':2,'神秘':3,'大地':4,'':5};RK={'N':0,'U':1,'R':2,'SR':3}
def text(mask,s,font,box,maxpx,bold=0,sp=0,index=0):
    x,y,w,h=box;k=mask.width/CW;px=int(maxpx*k)
    while px>8:
        f=ImageFont.truetype(font,px);ws=[f.getlength(c) for c in s];tw=sum(ws)+sp*px*(len(s)-1)
        if tw<=w*k:break
        px=int(px*.97)
    b=f.getbbox('神',stroke_width=0);d=ImageDraw.Draw(mask);X=(x+w/2)*k-tw/2;Y=(y+h/2)*k-(b[1]+b[3])/2
    for c,cw in zip(s,ws):d.text((X,Y),c,font=f,fill=255,stroke_width=int(bold*k),stroke_fill=255);X+=cw+sp*px
def render(art,artbox,kind,rank,color,name,out):
    W,H=OW*SS,OH*SS;k=W/CW
    # 絵：窓いっぱいに置く（元の絵の位置と大きさは変えない）
    cv=Image.new('RGB',(W,H));x,y,w,h=artbox;cv.paste(art.resize((round(w*k),round(h*k)),Image.LANCZOS),(round(x*k),round(y*k)))
    t=Image.new('L',(W,H));r=Image.new('L',(W,H))
    if kind==0:text(t,name,F+'/ShipporiMinchoB1-ExtraBold.ttf',(34,611,523,74),60,bold=1.2)
    else:text(t,name,F+'/ShipporiMinchoB1-ExtraBold.ttf',(34,612,523,72),52,bold=.8,sp=.02)
    text(r,rank,F+'/Cinzel%5Bwght%5D.ttf',(CW-50-29,50-29,58,58),{'SR':44,'R':44}.get(rank,40),bold=2.4)
    if kind==0:text(r,'神',F+'/ShipporiMinchoB1-ExtraBold.ttf',(50-29,50-29,58,58),50 if rank=='SR' else 44,bold=.8)
    p='/tmp/f/%d'%os.getpid()
    with open(p+'.in','wb') as f:f.write(struct.pack('6i',1,W,H,kind,RK[rank],COL[color]));f.write(cv.tobytes());f.write(t.tobytes());f.write(r.tobytes())
    subprocess.check_call([BIN,p+'.in',p+'.out']);d=open(p+'.out','rb').read();n=W*H*3
    im=Image.frombytes('RGB',(W,H),d[:n]).resize((OW,OH),Image.LANCZOS);a=Image.frombytes('L',(W,H),d[n:]).resize((OW,OH),Image.LANCZOS);im.putalpha(a)
    os.makedirs(os.path.dirname(out),exist_ok=True);im.save(out,quality=84,method=6,alpha_quality=90);return im
def compile():
    s=HERE+'/frame.cpp'
    if not os.path.exists(BIN) or os.path.getmtime(BIN)<os.path.getmtime(s):subprocess.check_call(['g++','-O3','-march=native','-ffast-math','-fopenmp','-o',BIN,s])
SRC='fca8c17' # 枠を作り替える前の版（元のカード絵はここから取り出す）
def framed(path):
    import io
    for q in (path[:-5]+'.png',path):
        r=subprocess.run(['git','-C',ROOT,'show',f'{SRC}:kamigami/{q}'],capture_output=True)
        if r.returncode==0:return Image.open(io.BytesIO(r.stdout)).convert('RGB')
    raise FileNotFoundError(path)
# 主神の絵で、元の飾り枠やレア印が入り込まない範囲（元の画像での x,y,幅,高さ）
CROP={'kodama':(15,14,561,528),'hayate':(17,16,557,550),'oboro':(15,14,561,536),'raiga':(15,14,561,580),'kagura':(15,14,561,574)}
def clean(im,rank,path): # 新しい章からはみ出す元の章・飾りだけを、周りの絵でなじませる
    import cv2;a=np.asarray(im)[:,:,::-1].copy();yy,xx=np.mgrid[:a.shape[0],:a.shape[1]];d=np.hypot(xx-54,yy-54);m=d<(60 if rank=='N' else 80)
    if 'kodama/03' in path:m|=(abs(xx-295)<62)&(yy<76)
    return Image.fromarray(cv2.inpaint(a,m.astype('uint8')*255,5,cv2.INPAINT_TELEA)[:,:,::-1])
def job(k): # k=[カードキー,名前,レア度,色,元の絵,種類]
    key,name,rank,color,path,kind=k;im=framed(path)
    if path.startswith('art/hd'):box=cover(im,(38,38,im.width-76,im.height-190));out=f'cards/expansion/g{key}.webp'
    else:
        old=path.startswith('cards/starter') or 'asura' in path or path.split('/')[-1].split('-')[0] in ('sky','earth','fire','water','mystic')
        box=cover(im,(13,13,565,561) if old else CROP.get(path.split('/')[1],(20,22,551,572)) if kind==0 else (15,14,561,588));out=path
        if kind==0:im=clean(im,rank,path)
    render(im,box,kind,rank,color,name,os.path.join(sys.argv[1],out));return out

WIN=(12,12,567,597)  # 絵の窓（見える範囲より少し大きめ）
def cover(im,crop):  # crop の範囲を窓いっぱいに（縦横比は変えない）
    x,y,w,h=crop;k=max(WIN[2]/w,WIN[3]/h);return (WIN[0]+WIN[2]/2-(x+w/2)*k,WIN[1]+WIN[3]/2-(y+h/2)*k,im.width*k,im.height*k)

if __name__=='__main__':
    import json;from multiprocessing import Pool
    compile();d=json.load(open(HERE+'/cards.json'));L=d['h']+d['a']+d['s']
    if len(sys.argv)>2:L=[k for k in L if str(k[0]) in sys.argv[2:]]
    with Pool(2) as p:
        for o in p.imap(job,L):print(o,flush=True)
