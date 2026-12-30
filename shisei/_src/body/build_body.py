from mh import *
import scipy.sparse as sp, struct, gzip
V,G=load();N=len(V)
V=V+.85*target('asian-male-young',N)+.15*target('asian-female-young',N)
J={g[6:]:V[np.unique(np.concatenate([np.array(f) for f in fs]))].mean(0) for g,fs in G.items() if g.startswith('joint-')}
F=[f for f in G['body']];T=tris(F);use=np.unique(T);ix=-np.ones(N,int);ix[use]=np.arange(len(use));T=ix[T];P=V[use];n=len(P)
# 骨の割り当て
B=['pelvis','lspine','chest','neck','head']+[f'{b}{s}' for s in 'LR' for b in ('cl','ua','fa','hd','th','sh','ft')];bi={b:i for i,b in enumerate(B)}
W=np.zeros((n,len(B)));raw=json.load(open('default_weights.mhw'))['weights']
def m(name):
    s='L' if name.endswith('.L') else 'R' if name.endswith('.R') else '';b=name.split('.')[0]
    if b in('root','pelvis','spine05'):return [('pelvis',1)]
    if b in('spine04','spine03'):return [('lspine',1)]
    if b in('spine02','spine01','breast'):return [('chest',1)]
    if b.startswith('neck'):return [('neck',1)]
    if b=='clavicle':return [('chest',.5),('cl'+s,.5)]
    if b=='shoulder01':return [('cl'+s,.55),('ua'+s,.45)]
    if b.startswith('upperarm'):return [('ua'+s,1)]
    if b.startswith('lowerarm'):return [('fa'+s,1)]
    if b in('wrist',) or b.startswith('metacarpal') or b.startswith('finger'):return [('hd'+s,1)]
    if b.startswith('upperleg'):return [('th'+s,1)]
    if b.startswith('lowerleg'):return [('sh'+s,1)]
    if b=='foot' or b.startswith('toe'):return [('ft'+s,1)]
    return [('head',1)]
for name,l in raw.items():
    for i,w in l:
        if i<N and ix[i]>=0:
            for b,k in m(name):W[ix[i],bi[b]]+=w*k
W/=W.sum(1,keepdims=True)+1e-9
# 隣り合う点
E=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);A=sp.coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),shape=(n,n)).tocsr();A=((A+A.T)>0).astype(float);A=sp.diags(1/np.maximum(A.sum(1).A1,1))@A
def smooth(X,mask,it,l=.6):
    X=X.copy();mk=mask[:,None]*l
    for _ in range(it):X=X+mk*(A@X-X)
    return X
for _ in range(6):W=.5*W+.5*(A@W)
W/=W.sum(1,keepdims=True)
sm=lambda x,a,b:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
y,z,x=P[:,1],P[:,2],np.abs(P[:,0])
hw=W[:,bi['head']];nk=J['neck'][1];hd=J['head'][1]
# 顔：目・口・鼻の細かい形をならして、個人を感じさせない顔にする（耳は残す）
face=sm(z,J['head'][2]+.35,J['head'][2]+.75)*sm(hw,.5,.9);P=smooth(P,face,60);
P=smooth(P,sm(z,J['head'][2]+.9,J['head'][2]+1.3)*sm(hw,.5,.9)*.6,20)
# 胸・腹・股：体の線が出すぎないように、なだらかにする
sy=J['l-shoulder'][1];py=J['pelvis'][1]
tr=np.maximum(W[:,bi['chest']],W[:,bi['lspine']])
chest=sm(P[:,2],J['spine-2'][2]+.3,J['spine-2'][2]+.8)*sm(tr,.4,.8)*(1-sm(y,sy-.2,sy+.3));P=smooth(P,chest,120)
cr=np.exp(-((y-(py-.75))/.75)**2)*np.exp(-(x/.75)**2);P=smooth(P,np.clip(cr*1.4,0,1),60)
gl=np.exp(-((y-(py-.55))/.7)**2)*sm(-P[:,2],-.2,.3)*(x<1.8);P=smooth(P,gl*.8,25)
ft=np.clip(W[:,bi['ftL']]+W[:,bi['ftR']],0,1)*sm(P[:,2],J['l-foot-1'][2]-.1,J['l-foot-1'][2]+.3);P=smooth(P,ft,40)
P=smooth(P,np.ones(n)*.5,2)
# 姿勢：腕を下ろし、足を腰幅にそろえる
j={'pelvis':J['pelvis'],'lspine':J['spine-3'],'chest':J['spine-2'],'neck':J['neck'],'head':J['head']}
for s,S in (('l','L'),('r','R')):
    j['cl'+S]=J[s+'-clavicle'];j['ua'+S]=J[s+'-shoulder'];j['fa'+S]=J[s+'-elbow'];j['hd'+S]=J[s+'-hand'];j['th'+S]=J[s+'-upper-leg'];j['sh'+S]=J[s+'-knee'];j['ft'+S]=J[s+'-ankle']
par={'pelvis':None,'lspine':'pelvis','chest':'lspine','neck':'chest','head':'neck'}
for S in 'LR':par.update({'cl'+S:'chest','ua'+S:'cl'+S,'fa'+S:'ua'+S,'hd'+S:'fa'+S,'th'+S:'pelvis','sh'+S:'th'+S,'ft'+S:'sh'+S})
def rot(a,b):  # a→b
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
M={}
def world(b):
    if b in M:return M[b]
    R=np.eye(3);p=par[b];pR,pt=(np.eye(3),np.zeros(3)) if p is None else world(p);s=1 if b.endswith('L') else -1
    if b[:2]=='cl':
        a=np.radians(5*s);R=np.array([[np.cos(a),-np.sin(a),0],[np.sin(a),np.cos(a),0],[0,0,1]])
        wR=R@pR
    elif b[:2]=='ua':wR=rot(j['fa'+b[2]]-j[b],np.array([s*.26,-1,-.03]))
    elif b[:2]=='fa':wR=rot(j['hd'+b[2]]-j[b],np.array([s*.17,-1,.15]))
    elif b[:2]=='hd':wR=rot(j['hd'+b[2]]-j['fa'+b[2]],np.array([s*.12,-1,.17]))
    elif b[:2]=='th':wR=rot(j['sh'+b[2]]-j[b],np.array([s*.0,-1,.015]))
    elif b[:2]=='sh':wR=rot(j['ft'+b[2]]-j[b],np.array([s*.0,-1,-.045]))
    elif b[:2]=='ft':wR=np.eye(3)
    else:wR=pR
    pj=pR@j[b]+pt;M[b]=(wR,pj-wR@j[b]);return M[b]
Q=np.zeros_like(P);nj={}
for b in B:
    R,t=world(b);Q+=W[:,[bi[b]]]*(P@R.T+t)
for b in B:R,t=world(b);nj[b]=R@j[b]+t
# 肩とわきのしわをならす
for S in 'LR':
    d=np.linalg.norm(Q-nj['ua'+S],axis=1);Q=smooth(Q,np.exp(-(d/1.15)**2),14)
    d=np.linalg.norm(Q-nj['th'+S],axis=1);Q=smooth(Q,np.exp(-(d/1.0)**2)*.7,8)
# 左右をそろえる
k=1.70/(Q[:,1].max()-Q[:,1].min());y0=Q[:,1].min();off=np.array([0,y0,nj['ftL'][2]])
Q=(Q-off)*k;nj={b:((p-off)*k) for b,p in nj.items()}
for S,O in (('L','R'),):
    for b in ('cl','ua','fa','hd','th','sh','ft'):
        a,c=nj[b+S],nj[b+O];mm=np.array([(a[0]-c[0])/2,(a[1]+c[1])/2,(a[2]+c[2])/2]);nj[b+S]=mm.copy();nj[b+O]=mm*[-1,1,1]
print({b:p.round(3).tolist() for b,p in nj.items()})
np.savez('body.npz',Q=Q,T=T,W=W,B=B,j=np.array([nj[b] for b in B]))
cv2.imwrite('/tmp/rv/m2.png',np.hstack([render(Q,T,a,900) for a in (0,35,90,180)]))
