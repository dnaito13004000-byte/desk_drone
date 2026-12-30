from mh import *
import scipy.ndimage as nd
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
import fast_simplification as fs
d=np.load('body.npz',allow_pickle=True);Q,T,W,B,jt=d['Q'],d['T'],d['W'],list(d['B']),d['j'];j={b:p for b,p in zip(B,jt)}
bump=lambda y,c,w:np.exp(-((y-c)/w)**2)
def widen(P):
    P=P.copy();f=1+.085*bump(P[:,1],1.30,.17);P[:,0]*=f;return P
Q=widen(Q);jt=widen(jt);j={b:p for b,p in zip(B,jt)}
h=.0055;pad=8;mn=Q.min(0)-pad*h;mx=Q.max(0)+pad*h;S=np.ceil((mx-mn)/h).astype(int);print('grid',S)
def fill(axis):
    # 軸方向の光線と三角形の交わりで内側を決める
    a,b=[i for i in range(3) if i!=axis];cnt=np.zeros((S[a],S[b],S[axis]+1),np.int32)
    P=(Q-mn)/h;tr=P[T]
    for t in tr:
        u0,u1=np.floor(t[:,a].min()),np.ceil(t[:,a].max());v0,v1=np.floor(t[:,b].min()),np.ceil(t[:,b].max())
        us=np.arange(int(u0),int(u1)+1)+.5013;vs=np.arange(int(v0),int(v1)+1)+.4987
        D=(t[1,b]-t[2,b])*(t[0,a]-t[2,a])+(t[2,a]-t[1,a])*(t[0,b]-t[2,b])
        if abs(D)<1e-9:continue
        U,Vv=np.meshgrid(us,vs,indexing='ij')
        l0=((t[1,b]-t[2,b])*(U-t[2,a])+(t[2,a]-t[1,a])*(Vv-t[2,b]))/D;l1=((t[2,b]-t[0,b])*(U-t[2,a])+(t[0,a]-t[2,a])*(Vv-t[2,b]))/D;l2=1-l0-l1
        ok=(l0>=0)&(l1>=0)&(l2>=0)
        if not ok.any():continue
        w=l0*t[0,axis]+l1*t[1,axis]+l2*t[2,axis];sg=1 if D>0 else -1
        for uu,vv,ww in zip(U[ok],Vv[ok],w[ok]):cnt[int(uu),int(vv),int(np.clip(np.ceil(ww-.5),0,S[axis]))]+=sg
    c=np.cumsum(cnt,2)[:,:,:-1];return np.moveaxis(c!=0,[0,1,2],[a,b,axis])
O=(fill(0).astype(int)+fill(1)+fill(2))>=2
O=nd.binary_closing(O,iterations=3);O=nd.binary_fill_holes(O);lab,nl=nd.label(O);O=lab==1+np.argmax(nd.sum(O,lab,range(1,nl+1)))
sd=(nd.distance_transform_edt(O)-nd.distance_transform_edt(~O)).astype(np.float32)
sd=np.clip(sd,-12,12)
G1=nd.gaussian_filter(sd,1.0);G2=nd.gaussian_filter(sd,2.2);G4=nd.gaussian_filter(sd,5.0)
gx,gy,gz=np.meshgrid(*[np.arange(s)*h+m+h/2 for s,m in zip(S,mn)],indexing='ij',sparse=True)
sm=lambda x,a,b:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
# 強くならす所：胸の前・股・お尻・顔の前
inn=1-sm(np.abs(gx),.12,.15)
mch=inn*sm(gz,.03,.07)*bump(gy,1.21,.13)*1.3
mcr=bump(gx,0,.10)*bump(gy,.80,.09)
mgl=inn*sm(-gz,.0,.05)*bump(gy,.83,.10)
mfc=(1-sm(np.abs(gx),.055,.075))*sm(gz,j['head'][2]+.035,j['head'][2]+.06)*sm(gy,1.44,1.47)
m4=np.clip(np.maximum.reduce([np.broadcast_to(q,S) for q in (mch,mcr,mgl*.8,mfc*.75)]),0,1).astype(np.float32)
hand=.55*sm(-gy,-.86,-.80)*sm(np.abs(gx),.19,.21)
ear=sm(np.abs(gx),.062,.070)*sm(gy,1.50,1.54)
m1=np.clip(np.maximum(np.broadcast_to(hand,S),np.broadcast_to(ear,S)),0,1).astype(np.float32)
f=G2*(1-m4)+G4*m4;f=f*(1-m1)+G1*m1
v,t,_,_=marching_cubes(f,0.0,step_size=1);v=v*h+mn+h/2;t=t[:,::-1];print('mc',v.shape,t.shape)
v2,t2=fs.simplify(v.astype(np.float32),t.astype(np.int32),target_count=24000);print('simp',v2.shape,t2.shape)
# 向きの確認
n=np.cross(v2[t2[:,1]]-v2[t2[:,0]],v2[t2[:,2]]-v2[t2[:,0]]);vol=(v2[t2[:,0]]*n).sum()/6
if vol<0:t2=t2[:,::-1]
# 重みを近い点から移す
dd,ii=cKDTree(Q).query(v2,k=6);w=1/(dd+1e-4)**2;w/=w.sum(1,keepdims=True);W2=(W[ii]*w[...,None]).sum(1)
import scipy.sparse as sp
E=np.concatenate([t2[:,[0,1]],t2[:,[1,2]],t2[:,[2,0]]]);nn=len(v2);A=sp.coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),shape=(nn,nn)).tocsr();A=((A+A.T)>0).astype(float);A=sp.diags(1/np.asarray(A.sum(1)).ravel())@A
for _ in range(5):W2=.5*W2+.5*(A@W2)
W2/=W2.sum(1,keepdims=True)
np.savez('m.npz',v=v2,t=t2,W=W2,B=B,j=jt)
cv2.imwrite('/tmp/rv/m3.png',np.hstack([render(v2,t2,a,900) for a in (0,35,90,180)]))
