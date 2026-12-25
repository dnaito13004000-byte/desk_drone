# カードの周りの光の絵を作る。角の丸い札から光がにじみ、向きによって長さがゆらぐ。色つき3枚と、色を後から付ける白1枚
import numpy as np,sys
from PIL import Image
out=sys.argv[1] if len(sys.argv)>1 else 'art/fx/';W=1.0;H=1.474;M=.34;S=230;rng=np.random.default_rng(12)
nx,ny=int((W+2*M)*S),int((H+2*M)*S);y,x=np.mgrid[0:ny,0:nx];x=(x+.5)/S-(W/2+M);y=(y+.5)/S-(H/2+M)
r=.09;qx,qy=np.abs(x)-W/2+r,np.abs(y)-H/2+r;d=np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-r   # 札の縁からの距離
a=np.arctan2(y/H,x/W)
def ring(freqs,amp):return sum(np.cos(a*f+rng.uniform(0,6.283))*amp/np.sqrt(f) for f in freqs)
n=ring((2,3,5,7),.20)+ring((11,17,23),.16);fine=ring((31,43,59,71),.34)
L=np.clip(1+n,.55,1.6);o=np.maximum(d,0)
core=np.exp(-(o/(.020*L))**1.0);mid=np.exp(-(o/(.085*L))**1.15);far=np.exp(-(o/(.17*L))**1.5);ray=np.clip(1+fine*np.clip(o/.10,0,1),.5,1.6)
v=np.minimum(1,.60*core+.62*mid*ray+.26*far*ray)
edge=np.minimum(np.minimum(x+W/2+M,W/2+M-x),np.minimum(y+H/2+M,H/2+M-y));v*=np.clip(edge/.10,0,1)**1.5*1.0      # 絵の端では必ず消える
v*=np.where(d<0,np.clip(1+d/.10,0,1),1)      # 札の下は描かない（立体では札の裏に光がたまらない）
def save(n,hot,near,rim):
    t=np.clip(o/.05,0,1)[...,None];u=np.clip(o/.22,0,1)[...,None];c=np.array(hot)*(1-t)+np.array(near)*t;c=c*(1-u)+np.array(rim)*u
    im=np.dstack([np.clip(c,0,255),v*255]).round().astype('uint8');Image.fromarray(im,'RGBA').save(out+n,quality=82,method=6,alpha_quality=88)
save('aura-gold.webp',(255,252,232),(255,214,112),(255,160,52));save('aura-ice.webp',(246,254,255),(140,220,255),(150,120,255));save('aura-ember.webp',(255,244,220),(255,170,84),(255,74,40))
Image.fromarray(np.dstack([np.full(v.shape+(3,),255,'uint8'),(v*255).round().astype('uint8')]),'RGBA').save(out+'aura-w.webp',quality=82,method=6,alpha_quality=90)
print(nx,ny)
