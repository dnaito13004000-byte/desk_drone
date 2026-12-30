import numpy as np,json,re,cv2
def load():
    V=[];G={};g=None
    for l in open('base.obj'):
        if l.startswith('v '):V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('g '):g=l.split()[1];G.setdefault(g,[])
        elif l.startswith('f '):G[g].append([int(t.split('/')[0])-1 for t in l.split()[1:]])
    return np.array(V),G
def target(n,N):
    D=np.zeros((N,3))
    for l in open(n+'.target'):
        if l[0] in '#\n':continue
        p=l.split();D[int(p[0])]=[float(x) for x in p[1:4]]
    return D
def tris(fs):
    T=[]
    for f in fs:
        T.append([f[0],f[1],f[2]])
        if len(f)==4 and f[3]!=f[0]:T.append([f[0],f[2],f[3]])
    return np.array(T)
def render(V,T,yaw=0,S=700,col=(200,170,150),vc=None):
    a=np.radians(yaw);R=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]);P=V@R.T
    u=np.unique(T);mn=P[u].min(0);mx=P[u].max(0);k=(S-40)/(mx[1]-mn[1]);W=int(S*.62);x=(P[:,0]-(mn[0]+mx[0])/2)*k+W/2;y=S-20-(P[:,1]-mn[1])*k
    n=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
    l=np.array([.35,.5,.8]);l/=np.linalg.norm(l);sh=np.clip(n@l,0,1)*.7+.3;im=np.full((S,W,3),245,np.uint8)
    for i in np.argsort(P[T].mean(1)[:,2]):
        if n[i,2]<=0:continue
        c=np.array(col if vc is None else vc[T[i]].mean(0))*sh[i];cv2.fillConvexPoly(im,np.round(np.stack([x[T[i]],y[T[i]]],1)*8).astype(np.int32),tuple(float(q) for q in c),cv2.LINE_AA,3)
    return im
