# 骨盤の形：自作（管と板をつないで、なめらかにした模式的な形）
import numpy as np,struct,json,scipy.ndimage as nd
from scipy.spatial import cKDTree
from scipy.interpolate import PchipInterpolator
from skimage.measure import marching_cubes
import fast_simplification as fs
from mh import render
import cv2
P=[];R=[]
def add(p,r):
    p=np.atleast_2d(p);P.append(p);R.append(np.broadcast_to(r,len(p)))
def curve(k,n):
    k=np.array(k,float);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(k,axis=0),axis=1))];d/=d[-1];return PchipInterpolator(d,k)(np.linspace(0,1,n))
def tube(k,r,n=60):
    r=np.atleast_1d(r);add(curve(k,n),np.interp(np.linspace(0,1,n),np.linspace(0,1,len(r)),r))
crest=curve([(.112,.962,.082),(.126,.992,.055),(.129,1.010,.022),(.105,1.016,-.012),(.070,1.002,-.030),(.044,.978,-.036)],90)
base=curve([(.092,.915,.046),(.094,.922,.022),(.082,.928,.002),(.060,.932,-.012),(.044,.935,-.022)],90)
for v in np.linspace(0,1,46):
    m=base*(1-v)+crest*v;m=m+np.array([.007,-.004,0])*np.sin(np.pi*v)[...,None] if False else m+np.array([.007,-.003,0])*np.sin(np.pi*v)
    add(m,.0052+.0028*v**6+.002*(1-v)**2)
tube([(.112,.962,.082),(.108,.945,.074),(.098,.922,.052)],[.0085,.007,.010],40)
tube([(.092,.905,.040),(.058,.898,.070),(.028,.888,.086),(.009,.876,.090)],[.013,.0085,.0085,.011])
tube([(.0065,.884,.091),(.0065,.858,.084)],[.010,.0095],30)
tube([(.009,.858,.083),(.032,.836,.056),(.054,.818,.018)],[.0085,.0068,.009])
tube([(.090,.886,.004),(.078,.852,-.006),(.061,.820,.004)],[.017,.0125,.016])
add([(.093,.899,.018)],.0275);add([(.0945,.922,.024)],.0165);add([(.092,.914,.004)],.015)
L=(np.concatenate(P),np.concatenate(R));P=[];R=[]
# 仙骨と腰の骨
yy=np.linspace(0,1,70);c=curve([(0,.992,.004),(0,.962,-.020),(0,.925,-.036),(0,.892,-.036),(0,.868,-.022)],70);wd=np.interp(yy,[0,.25,.6,.85,1],[.046,.042,.024,.009,.004]);tk=np.interp(yy,[0,.3,.7,1],[.015,.012,.008,.0045])
for i in range(70):
    for x in np.linspace(-wd[i],wd[i],25):add([c[i]+[x,0,-.10*abs(x)-1.2*x*x]],tk[i]*(1-.25*(x/(wd[i]+1e-9))**2))
def vert(y,z):
    for a in np.linspace(0,2*np.pi,32,endpoint=False):
        for q in (0,.5,1):
            for h in np.linspace(-.009,.009,5):add([(np.cos(a)*(.0165+30*h*h)*q,y+h,z+np.sin(a)*(.012+30*h*h)*q)],.0045)
    tube([(-.034,y,z-.022),(0,y,z-.020),(.034,y,z-.022)],[.004,.007,.004],24);tube([(0,y,z-.014),(0,y-.006,z-.046)],[.008,.005],16)
vert(1.018,.008);vert(1.0495,.008)
C=(np.concatenate(P),np.concatenate(R))
h=.0022;mn=np.array([-.15,.795,-.075]);mx=np.array([.15,1.085,.115]);S=np.ceil((mx-mn)/h).astype(int);g=np.stack(np.meshgrid(*[np.arange(s)*h+m for s,m in zip(S,mn)],indexing='ij'),-1);G=g.reshape(-1,3)
def field(pts,rad,G):
    # 半径の違う点の集まりまでの距離（近い点を多めに見て最小をとる）
    t=cKDTree(pts);d,i=t.query(G,k=24,distance_upper_bound=.05);i=np.where(i==len(pts),0,i);return np.where(np.isfinite(d),d-rad[i],.05).min(1)
Gm=G.copy();Gm[:,0]=np.abs(Gm[:,0]);d=np.minimum(field(*L,Gm),field(*C,G))
cut=np.linalg.norm(Gm-[.112,.893,.022],axis=1)-.0225;d=np.maximum(d,-cut)
# 閉鎖孔・仙骨の孔
for y,x in ((.968,.021),(.950,.018),(.932,.013)):
    q=np.hypot(Gm[:,0]-x,G[:,1]-y)-.0032;d=np.where(G[:,2]<.03,np.maximum(d,-q),d)
d=nd.gaussian_filter(d.reshape(S),1.15);v,t,_,_=marching_cubes(d,0,spacing=(h,)*3);v+=mn
lab=None
v,t=fs.simplify(v.astype(np.float32),t.astype(np.int32),target_count=11000);v=v.astype(float)
print(len(v),len(t),v.min(0),v.max(0))
mn,mx=v.min(0),v.max(0);q=np.round((v-mn)/(mx-mn)*65535).astype('<u2')
H=json.dumps(dict(n=len(v),t=len(t),min=mn.round(5).tolist(),max=mx.round(5).tolist()),separators=(',',':')).encode();H+=b' '*((4-len(H)%4)%4)
open('pelvis.bin','wb').write(struct.pack('<I',len(H))+H+q.tobytes()+(b'' if len(v)%2==0 else b'')+t.astype('<u2').tobytes())
import os;print(os.path.getsize('pelvis.bin'))
np.savez('pelvis.npz',v=v,t=t)
