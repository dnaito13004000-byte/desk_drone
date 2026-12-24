# 小さいカード画像（cards/t と、10連で使うまとめ画像）を作り直す
import re,json,os
from PIL import Image
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..');s=open(R+'/pack10.js').read();A=json.loads(re.search(r'const T_ATLAS=(\{.*?\});',s).group(1))
for n in (0,1):
    p=f'{R}/cards/t-atlas-{n}.webp';o=Image.open(p).convert('RGBA')
    for k,(m,x,y,w,h) in A.items():
        if m!=n or k=='card_back.webp':continue
        im=Image.open(f'{R}/cards/{k}').convert('RGBA').resize((w,h),Image.LANCZOS);o.paste(im,(x,y))
        t=f'{R}/cards/t/{k}'
        if os.path.exists(t):im.save(t,quality=82,method=6)
    o.save(p,quality=82,method=6);print(p,o.size,os.path.getsize(p)//1000)
