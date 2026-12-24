# 対戦中の背景（少し傾いた盤面）を1枚の絵にする：venue3d.js の最後のカメラと同じ視点で描く
#   kamigami フォルダで http.server 8010 を立ててから  python3 tools/venue/still.py
import asyncio,base64,io,os,json,struct,gzip
from playwright.async_api import async_playwright
from PIL import Image
W,H=646,760
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../art/')
async def shot(b,foe):
    pg=await (await b.new_context(viewport={'width':W,'height':H},service_workers='block')).new_page();pg.on('pageerror',lambda e:print('ERR',e));pg.on('console',lambda m:'404' not in m.text and m.type=='error' and print(m.text[:600]))
    await pg.add_init_script("window.__g3test=1")
    await pg.goto('http://localhost:8010/');await pg.wait_for_function("()=>typeof save!=='undefined'&&window.V3&&!document.querySelector('.boot')",timeout=40000)
    r=await pg.evaluate("""async foe=>{save.starterDeckDone=true;G3.manual=true;await G3.load();await V3.prep();V3.bgH=a=>a.height;const st=fighter;let n=0;fighter=function(id){n++;return st.call(this,n===2?foe:id)};start(foe===2?5:2);fighter=st;for(let i=0;i<200&&!document.querySelector('.v3-host canvas');i++)await new Promise(r=>setTimeout(r,100));
      return await new Promise(res=>{V3.shot=o=>{V3.shot=null;for(const q of [...o.H,...o.SH,...o.fly]){q.o.visible=false;q.o.userData.sd.visible=false}o.PL.forEach(P=>P.g.forEach(q=>q.visible=false));o.land.forEach(l=>l.m.visible=l.b.visible=false);o.lf.visible=o.dust.visible=false;o.s.traverse(q=>{if(q.userData.deck)q.visible=false});
        o.R.setPixelRatio(2.158*2);o.R.setSize(innerWidth,innerHeight);o.R.render(o.s,o.cam);res(o.R.domElement.toDataURL('image/png'))};let k=0;while(V3.shot&&k++<400){if(k<100)G3.step(9.1);else break}})}""",foe)
    im=Image.open(io.BytesIO(base64.b64decode(r.split(',')[1]))).convert('RGB');im=im.resize((im.width//2,im.height//2),Image.LANCZOS);o=io.BytesIO();im.save(o,'WEBP',quality=80,method=6);print(foe,im.size,len(o.getvalue())//1000,'KB');await pg.close();return o.getvalue()
async def m():
  async with async_playwright() as pw:
    b=await pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    # 神秘（元の会場）は battle-bg-3d.webp、ほかの4つは art/venue/stills.bin にまとめる
    h,d={},b''
    for k,foe in (('sky',20),('fire',0),('earth',5),('sea',3)):
      x=await shot(b,foe);h[k]=[len(d),len(x)];d+=x;open('/tmp/still_%s.webp'%k,'wb').write(x)
    j=json.dumps(h).encode();open(OUT+'venue/stills.bin','wb').write(struct.pack('<I',len(j))+j+d);await b.close()
asyncio.run(m())
