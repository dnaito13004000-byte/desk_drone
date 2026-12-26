# パックの表紙を作る（平らなフィルム・照りの焼き込みなし）。使い方：python3 cover.py 素材フォルダ
#   素材フォルダ：home-gods.webp（第1弾の絵）と odin/poseidon/zeus/anubis/loki の -SR.png（第2弾の絵）
#   できるもの：art/pack3d-body.webp・pack3d-body-2.webp（1080×1485）、art/pack3d-top.webp（1080×130）
import asyncio,os,sys
from playwright.async_api import async_playwright
from PIL import Image
K=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'));M=os.path.abspath(sys.argv[1]);W,H,T,C=1080,1485,130,120
zig=lambda n,h,top:','.join('%.3f%% %s'%(i*100/n,('0' if i%2 else f'{h}px') if top else ('100%' if i%2 else f'calc(100% - {h}px)')) for i in (range(n+1) if top else range(n,-1,-1)))
CSS=f"""@font-face{{font-family:S;src:url(file://{K}/fonts/shippori.woff2);font-weight:400 800}}*{{margin:0;box-sizing:border-box}}body{{width:{W}px;background:none;font-family:S,"Noto Serif CJK JP";font-weight:800}}
.crimp{{width:{W}px;background:linear-gradient(180deg,#fff3 0,#0000 30%,#0003 100%),repeating-linear-gradient(90deg,#f0dda0 0 5px,#d3ad55 5px 9px,#a37a2c 9px 12px,#c79f47 12px 15px)}}
.top{{height:{T}px;clip-path:polygon({zig(48,14,1)},100% 100%,0 100%)}}
.b{{position:relative;width:{W}px;height:{H}px;overflow:hidden}}.f{{position:absolute;inset:0 0 {C}px;overflow:hidden;background:#0c0926}}.b>.crimp{{position:absolute;bottom:0;height:{C}px;clip-path:polygon(0 0,100% 0,{zig(48,14,0)})}}
.art{{position:absolute;left:0;top:0;width:100%}}.shade{{position:absolute;inset:0;background:linear-gradient(180deg,#0c0926e0 0,#0c092600 17%)}}
.hd{{position:absolute;left:46px;right:46px;top:30px;display:flex;justify-content:space-between;align-items:baseline;color:#f7e6b0;font-size:46px;letter-spacing:.1em}}.hd b{{font:800 44px "Noto Serif CJK JP"}}
.cut{{position:absolute;inset:0;background:linear-gradient(90deg,#d9b45a,#f8e7ad 60%,#d9b45a);clip-path:polygon(0 1062px,100% 962px,100% 100%,0 100%)}}.cut2{{position:absolute;inset:0;background:linear-gradient(180deg,#2a2064 960px,#120e34 1365px);clip-path:polygon(0 1070px,100% 970px,100% 100%,0 100%)}}
h1{{position:absolute;left:0;right:0;top:1078px;text-align:center;line-height:1.15;white-space:nowrap;letter-spacing:.06em;padding-left:.06em;font-weight:800;background:linear-gradient(180deg,#fffbe6 12%,#f3d98f 48%,#c8963a 62%,#f6e2a0 88%);-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 5px 0 #07051a)}}
.n{{position:absolute;right:46px;bottom:20px;font:700 32px "Noto Sans CJK JP";color:#cfc4ec}}
.st{{position:absolute;top:0;height:1100px;overflow:hidden}}.st i{{position:absolute;inset:0;background-repeat:no-repeat}}"""
def body(art,title,size,no):return f'<div class="b" id="x"><div class="f">{art}<div class="shade"></div><div class="hd"><span>神々の一手</span><b>第{no}弾</b></div><div class="cut"></div><div class="cut2"></div><h1 style="font-size:{size}px;top:{1078 if size>180 else 1104}px">{title}</h1><p class="n">5枚入り</p></div><div class="crimp"></div></div>'
A1=f'<img class="art" src="file://{M}/home-gods.webp" style="top:-20px">'
# 第2弾：斜めに切った5枚の帯（名前・枠の文字が入らない範囲だけを使う）
P=[('odin',.42,.30),('poseidon',.50,.27),('zeus',.52,.36),('anubis',.50,.34),('loki',.55,.32)]  # 名前, 顔の中心x, y（絵全体に対する割合）
def strips():
  o='';n=5;w=W/n;sl=70;s=1.98;aw,ah=591*s,887*s
  for i,(k,fx,fy) in enumerate(P):
    x0=i*w-sl/2-2;ww=w+sl+4;mid=((.8*sl if i else 0)+(ww-.2*sl if i<4 else ww))/2;c=mid-fx*aw;y=-62*s
    cp=lambda d:f'polygon({sl+d if i else 0}px 0,{ww-d if i<4 else ww}px 0,{ww-sl-d if i<4 else ww}px 100%,{d if i else 0}px 100%)'
    c=min(-46*s,max(ww-(591-46)*s,c))
    o+=f'<div class="st" style="left:{x0}px;width:{ww}px;clip-path:{cp(0)};background:#e2bf63"></div><div class="st" style="left:{x0}px;width:{ww}px;clip-path:{cp(3)}"><i style="background-image:url(file://{M}/{k}-SR.png);background-size:{aw}px {ah}px;background-position:{c}px {y}px"></i></div>'
  return o
async def go():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':W,'height':H})
    for f,h in(('pack3d-body',body(A1,'雷鳴の社',198,1)),('pack3d-body-2',body(strips(),'異国の神々たち',134,2)),('pack3d-top','<div class="crimp top" id="x"></div>')):
      open('/tmp/_c.html','w').write(f'<meta charset="utf-8"><style>{CSS}</style>{h}');await pg.goto('file:///tmp/_c.html');await pg.evaluate('document.fonts.ready');await pg.wait_for_timeout(300)
      await pg.locator('#x').screenshot(path='/tmp/_c.png',omit_background=True);i=Image.open('/tmp/_c.png').convert('RGBA');i.save(f'{K}/art/{f}.webp',quality=90,method=6);print(f,i.size,os.path.getsize(f'{K}/art/{f}.webp'))
asyncio.run(go())
