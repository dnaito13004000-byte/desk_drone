# アーティファクトはファイル数の上限（512）があるので、ストーリーのコマを1話1枚・見出し絵を全話1枚にまとめた版を作る。
# GitHub側のファイルは変えない。使い方：kamigami/ で python3 tools/artifact/pack_story.py 出力フォルダ
import sys,os,re,glob,json,shutil
from PIL import Image
out=sys.argv[1];os.makedirs(out,exist_ok=True);P={};S=[]
def stack(L,dst):
    I=[Image.open(f).convert('RGB') for f in L];W=max(i.width for i in I);o=Image.new('RGB',(W,sum(i.height for i in I)));y=0;r=[]
    for i in I:o.paste(i,(0,y));r.append([y,i.width,i.height]);y+=i.height
    os.makedirs(os.path.dirname(dst),exist_ok=True);o.save(dst,quality=90,method=6);return r
n=len(glob.glob('story/ep*/'))
for e in range(1,n+1):
    d=f'story/ep{e}/';p=sorted(glob.glob(d+'p*.webp'));q=sorted(glob.glob(d+'o*.webp'));P[f'ep{e}']=[len(p),stack(p+q,f'{out}/{d}all.webp')]
    for b in glob.glob(d+'big*.webp'):shutil.copy(b,f'{out}/{b}')
T=stack([f'story/thumb/ep{e}.webp' for e in range(1,n+1)],out+'/story/thumb/all.webp')
js=open('episode.js').read()+'\n// アーティファクト用：まとめた絵から位置で切り出す（tools/artifact/pack_story.py が付け足す）\n{const P='+json.dumps(P,separators=(',',':'))+',T='+json.dumps(T,separators=(',',':'))+""";EPISODES.forEach((ep,i)=>{let [n,r]=P[ep.key],L=r.map(([y,w,h])=>'story/'+ep.key+'/all.webp#0,'+y+','+w+','+h);ep.intro=L.slice(0,n);ep.outro=L.slice(n);let [y,w,h]=T[i];ep.thumb='story/thumb/all.webp#0,'+y+','+w+','+h+','+w})}\n"""
open(out+'/episode.js','w').write(js)
