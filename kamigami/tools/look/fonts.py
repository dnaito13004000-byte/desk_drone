# ゲームで使う文字だけを抜き出して、書体をゲームの中に入れる（外部サイトから読まない）。文字を増やしたら回し直す
# 使い方: python3 fonts.py <node_modules/@fontsource のある場所>   書体はどちらも SIL Open Font License
import sys,glob,re,subprocess,os
src=sys.argv[1];os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'))
t=''.join(open(f,encoding='utf-8',errors='ignore').read() for f in glob.glob('*.js')+glob.glob('*.css')+['index.html']+glob.glob('cards/expansion/*.json'))
ch=''.join(sorted({c for c in t if ord(c)>=0x20}|set(map(chr,range(0x20,0x7f)))|set('−＋×！？…・「」『』、。ー〜')|{chr(c) for c in range(0x3041,0x30ff)}))
open('/tmp/chars.txt','w').write(ch);print(len(ch),'文字')
from fontTools.ttLib import TTFont
from fontTools.merge import Merger
from fontTools import subset
def make(name,w,out,chars):
    L=[]
    for part in('japanese','latin'):
        f=TTFont(f'{src}/{name}/files/{name}-{part}-{w}-normal.woff2');f.flavor=None
        have=set(f.getBestCmap());want=[ord(c) for c in chars if ord(c) in have and (part=='japanese' and ord(c)>0x7e or part=='latin' and ord(c)<=0x7e)]
        o=subset.Options();o.layout_features=['kern','palt'] if part=='latin' else [];o.notdef_outline=True;o.name_IDs=[0,1,2,13,14];o.drop_tables+=['GPOS','GSUB','vhea','vmtx','VORG'] if part=='japanese' else ['vhea','vmtx'];s=subset.Subsetter(o);s.populate(unicodes=want);s.subset(f)
        f.flavor='woff2';p=out.replace('.woff2',('' if part=='japanese' else '-l')+'.woff2');f.save(p);print(p,len(want),os.path.getsize(p));L.append(p)
make('shippori-mincho-b1',800,'fonts/shippori.woff2',ch)
y=set('神々の一手SABCDＳＡＢＣＤ')|{c for f in ('home.js','godcards.js','intro.js','play.js') if os.path.exists(f) for c in ''}
make('yuji-syuku',400,'fonts/yuji.woff2',''.join(sorted(y)))
