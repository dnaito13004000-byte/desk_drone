# 焼いた光を、ゲームで使う軽い形（絵3枚＋空＋形のデータ）にする
#   python3 pack.py  → art/venue/
import numpy as np,json,gzip,os,struct
from PIL import Image
I='/tmp/v/out/';O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../art/venue/');os.makedirs(O,exist_ok=True)
EXP=float(os.environ.get('EXP',1.5))
def tone(x):   # 色みを保ったまま明るい所を丸める
    x=np.maximum(x*EXP,0);m=np.minimum(x.min(-1,keepdims=True),.08);off=np.where(m<.08,m-6.25*m*m,.04);x=x-off;p=x.max(-1,keepdims=True);s=.76;d=1-s;np_=np.where(p<s,p,1-d*d/(p+d-s));x=x*np_/np.maximum(p,1e-6);g=1-1/(.15*(p-np_)+1);x=x*(1-g)+np_*g
    ex=np.maximum(0,x[...,1]-np.maximum(x[...,0],x[...,2]));x=x.copy();x[...,1]-=ex*.75;x[...,0]+=ex*.45   # 月明かりで緑に転ぶ金を、くすんだ金色へ
    x=np.clip(x,0,1);y=np.where(x<.0031308,x*12.92,1.055*x**(1/2.4)-.055);l=y.mean(-1,keepdims=True);y=l+(y-l)*1.12;return np.clip(y+.05*np.sin((y-.5)*np.pi)*(1-np.abs(2*y-1)),0,1)
import cv2
for g in 'ABC':
    a=np.load(I+g+'.npy').astype(np.float32);t=(tone(a)*255+.5).astype(np.uint8)
    e=(a.sum(-1)<=0).astype(np.uint8);k=np.ones((3,3),np.uint8);d=t.copy()
    for _ in range(10):   # 島の外側へ色を広げ、縮小時に黒がにじむのを防ぐ
        q=cv2.dilate(d,k);m=e.astype(bool);d[m]=q[m];e=cv2.erode(e,k)
    Image.fromarray(d).save(O+g.lower()+'.webp',quality=84,method=6);print(g,d.shape,os.path.getsize(O+g.lower()+'.webp')//1000,'KB',d.mean((0,1)))
head={'lamps':[[round(x,2),round(z,2),round(-y,2)] for x,y,z in json.load(open(I+'lamps.json'))],'g':{}};buf=b''
def put(a):
    global buf
    while len(buf)%4:buf+=b'\0'
    o=len(buf);buf+=a.tobytes();return [o,a.size]
for g in 'ABCD':
    z=np.load(I+g+'_geo.npz');co=z['co'];V=z['V'].ravel();lo=co.min(0);hi=co.max(0)
    if g=='D':
        c=np.load(I+'D.npy');c=c.reshape(-1,4,3).mean(1,keepdims=True).repeat(4,1).reshape(-1,3);c=(tone(c*1.25)*255).astype(np.uint8);q=np.round((co-lo)/(hi-lo)*65535).astype(np.uint16);h={'p':put(q),'c':put(c),'i':put(V.astype(np.uint32))}
    else:
        uv=z['uv'][z['T'].ravel()];k=np.concatenate([np.round((co[V]-lo)/(hi-lo)*65535),np.round(np.clip(uv,0,1)*65535)],1).astype(np.uint16);u,inv=np.unique(k,axis=0,return_inverse=True);inv=inv.ravel()
        h={'p':put(u[:,:3].copy()),'u':put(u[:,3:].copy()),'i':put(inv.astype(np.uint32))}
    h['lo']=[round(float(x),4) for x in lo];h['s']=[round(float(x),4) for x in hi-lo];head['g'][g.lower()]=h
js=json.dumps(head,separators=(',',':')).encode();js+=b' '*(-(len(js)+4)%4);raw=struct.pack('<I',len(js))+js+buf;open(O+'geo.bin','wb').write(gzip.compress(raw,9));print('geo',len(raw)//1000,os.path.getsize(O+'geo.bin')//1000,'KB')
# ---- 空：星・月・雲・遠い山（下半分は水面への映り込み） ----
W,H=2048,1024;rng=np.random.default_rng(5)
def fbm(w,h,sx,sy,oc=6,seed=1):
    r=np.random.default_rng(seed);o=np.zeros((h,w),np.float32);A=1
    for i in range(oc):
        gx,gy=max(2,int(sx*2**i)),max(2,int(sy*2**i));n=r.random((gy+1,gx)).astype(np.float32);n=np.concatenate([n,n[:,:3]],1);xx=np.linspace(0,gx,w,endpoint=False,dtype=np.float32);yy=np.linspace(0,gy,h,endpoint=False,dtype=np.float32);mx,my=np.meshgrid(xx,yy);fx=mx-np.floor(mx);fy=my-np.floor(my);fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);ix=mx.astype(int);iy=my.astype(int);o+=A*((n[iy,ix]*(1-fx)+n[iy,ix+1]*fx)*(1-fy)+(n[np.minimum(iy+1,gy),ix]*(1-fx)+n[np.minimum(iy+1,gy),ix+1]*fx)*fy);A*=.5
    return o/2
h=H//2;el=(1-(np.arange(h)+.5)/h)[:,None]*90;az=((np.arange(W)+.5)/W*360-180)[None,:]   # 中央（az=0）が奥
t=np.clip(el/90,0,1)[...,None];sky=np.array([.085,.245,.30])*(1-t)**3.2+np.array([.018,.075,.125])*(1-(1-t)**3.2)*(1-t*.6)
sky=np.repeat(sky,W,1).astype(np.float32)
st=np.zeros((h,W),np.float32)
for _ in range(1500):
    y=int(rng.random()**1.1*h*.93);x=rng.integers(W);b=rng.random()**4*1.0+.10;st[y,x]=b
    if b>.75:
        for d in(-1,1):st[y,(x+d)%W]=max(st[y,(x+d)%W],b*.35);st[min(h-1,max(0,y+d)),x]=max(st[min(h-1,max(0,y+d)),x],b*.35)
sky+=st[...,None]*np.array([.85,.95,1.0])
mx_,my_=22,41;dd=np.sqrt(((az-mx_)*np.cos(np.radians(my_)))**2+(el-my_)**2)
cl=np.clip((fbm(W,h,5,5,6,3)-.52)*3.2,0,1)*np.clip(1.25-el/62,0,1);gl=np.exp(-dd/7)[...,None]
sky=sky*(1-cl[...,None]*.85)+cl[...,None]*(np.array([.07,.19,.235])+gl*np.array([.62,.60,.46])*.9)
mo=np.clip((3.6-dd)*6,0,1)[...,None];cr=fbm(W,h,60,30,4,9)[...,None];sky=sky*(1-mo)+mo*(np.array([1,.955,.82])*(.52+.72*cr));sky+=(1-mo)*gl*np.array([.22,.24,.20])+(1-mo)*np.exp(-dd/28)[...,None]*np.array([.05,.09,.09])
for k,(hh,am,c,sd) in enumerate(((7,9,(.062,.185,.23),11),(4,7,(.040,.125,.165),12),(1.6,4.5,(.022,.075,.105),13))):
    r=fbm(W,1,7+k*4,2,6,sd)[0][None,:];rd=hh+(r-.5)*am*2.6;m=np.clip((rd-el)*3.2,0,1)[...,None];f=np.clip(el/np.maximum(rd,1),0,1)[...,None];sky=sky*(1-m)+m*(np.array(c)*(.75+.35*f)+np.array([.03,.09,.11])*(1-f))
sky=np.clip(sky,0,1);full=np.concatenate([sky,sky[::-1]*np.array([.62,.72,.78])],0);full+=rng.normal(0,.0035,full.shape);Image.fromarray((np.clip(full,0,1)*255).astype(np.uint8)).save(O+'sky.webp',quality=86,method=6);print('sky',os.path.getsize(O+'sky.webp')//1000)
