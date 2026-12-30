from mh import *
import struct
d=np.load('m.npz',allow_pickle=True);v,t,W,B,jt=d['v'].astype(float),d['t'],d['W'],list(d['B']),d['j'];j={b:p for b,p in zip(B,jt)}
import scipy.sparse as sp
nn=len(v);E=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]);A=sp.coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),shape=(nn,nn)).tocsr();A=((A+A.T)>0).astype(float);A=sp.diags(1/np.asarray(A.sum(1)).ravel())@A
v=v+.35*(A@v-v);v=v+.35*(A@v-v)
hh=np.clip((W[:,B.index('hdL')]+W[:,B.index('hdR')]-.3)/.5,0,1)[:,None];hd_=np.clip((W[:,B.index('head')]-.6)/.4,0,1)[:,None]
for _ in range(16):v=v+.5*hh*(A@v-v)
for _ in range(6):v=v+.5*hd_*(A@v-v)
fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);N=np.zeros_like(v)
for k in range(3):np.add.at(N,t[:,k],fn)
N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12
x,y,z=np.abs(v[:,0]),v[:,1],v[:,2];w=lambda b:W[:,B.index(b)]
trunk=w('pelvis')+w('lspine')+w('chest')+w('neck')+w('clL')+w('clR');leg=w('thL')+w('thR')
g=lambda a,c,s:np.exp(-((a-c)/s)**2);sm=lambda a,lo,hi:np.clip((a-lo)/(hi-lo),0,1)**2*(3-2*np.clip((a-lo)/(hi-lo),0,1))
fr=sm(N[:,2],-.05,.45);bk=sm(-N[:,2],-.05,.45);up=sm(N[:,1],.1,.6);tk=sm(trunk,.35,.75)
sy=j['uaL'][1];ny=j['neck'][1];py=j['pelvis'][1]
R={
 'neckBack':np.clip(bk*g(x,0,.05)*sm(y,ny-.02,ny+.03)*(1-sm(y,ny+.10,ny+.15))+np.maximum(up*sm(-z,-.05,.0),bk*.9)*g(y,ny-.055,.05)*g(x,.075,.075)*tk*1.1,0,1),
 'chest':np.clip(fr*np.exp(-(((x-.082)/.07)**2+((y-(sy-.048)-.18*(x-.082))/.05)**2))*tk*1.15,0,1),
 'deepNeck':np.clip(sm(N[:,2],.1,.6)*g(x,0,.045)*sm(y,ny-.035,ny+.0)*(1-sm(y,ny+.05,ny+.085)),0,1),
 'upperBack':np.clip(bk*g(y,sy-.12,.095)*g(x,.06,.085)*tk*1.1,0,1),
 'abdomen':np.clip(fr*g(y,py+.12,.095)*g(x,0,.095)*tk*1.1,0,1),
 'lowBack':np.clip(bk*g(y,py+.14,.07)*g(x,.035,.065)*tk*1.15,0,1),
 'glutes':np.clip(bk*g(y,py-.045,.065)*g(x,.075,.085)*1.05,0,1),
 'hipFlexor':np.clip(fr*g(y,py-.06,.075)*g(x,.10,.05)*1.05,0,1),
 'hamstring':np.clip(bk*g(y,py-.26,.13)*g(x,.105,.06)*sm(leg,.4,.8)*1.05,0,1),
 'knee':np.clip(g(y,j['shL'][1],.05)*sm(leg+w('shL')+w('shR'),.4,.8),0,1),
 'shoulder':np.clip(np.exp(-((np.linalg.norm(np.c_[x-j['uaL'][0],y-sy-.01,z-j['uaL'][2]],axis=1))/.085)**2)*1.1,0,1),
 'pelvis':np.clip(g(y,py-.01,.055)*sm(trunk+leg,.5,.9)*.95,0,1),
}
names=list(R)
ear=[j['head'][2]*0+0,0,0]
# 耳の位置（頭の横に張り出した所）
hm=(w('head')>.8)&(y>j['head'][1]+.0)&(y<j['head'][1]+.09);e=np.argsort(-x*hm)[:12];ear=[float(x[e].mean()),float(y[e].mean()),float(z[e].mean())];print('ear',ear)
# 4つの骨まで
o=np.argsort(-W,1)[:,:4];ww=np.take_along_axis(W,o,1);ww/=ww.sum(1,keepdims=True);wq=np.round(ww*255).astype(int);wq[:,0]+=255-wq.sum(1)
mn,mx=v.min(0),v.max(0);q=np.round((v-mn)/(mx-mn)*65535).astype('<u2');par={'pelvis':-1,'lspine':0,'chest':1,'neck':2,'head':3}
for S in 'LR':
    par.update({'cl'+S:2});
    for a,b in (('ua','cl'),('fa','ua'),('hd','fa')):par[a+S]=B.index(b+S)
    par['th'+S]=0;par['sh'+S]=B.index('th'+S);par['ft'+S]=B.index('sh'+S)
H=dict(n=nn,t=len(t),min=mn.round(5).tolist(),max=mx.round(5).tolist(),bones=[[b,par[b],*np.round(j[b],4).tolist()] for b in B],regions=names,ear=[round(a,4) for a in ear])
hd=json.dumps(H,separators=(',',':')).encode();hd+=b' '*((4-len(hd)%4)%4)
blob=struct.pack('<I',len(hd))+hd+q.tobytes()+o.astype(np.uint8).tobytes()+wq.astype(np.uint8).tobytes()+np.stack([np.round(R[k]*255) for k in names],1).astype(np.uint8).tobytes()
blob+=b'\0'*((2-len(blob)%2)%2)+t.astype('<u2').tobytes();open('body.bin','wb').write(blob);print(len(blob),nn,len(t));import gzip;print('gz',len(gzip.compress(blob)))
base=np.array([222,200,190.]);red=np.array([96,86,232.]);yel=np.array([50,180,245.])
def col(ks):
    c=np.tile(base,(nn,1))
    for k,cc in ks:c=c*(1-R[k][:,None])+cc*R[k][:,None]
    return c
a=col([('neckBack',red),('chest',red),('deepNeck',yel),('upperBack',yel)]);b=col([('lowBack',red),('hipFlexor',red),('abdomen',yel),('glutes',yel)]);c=col([('hamstring',red),('knee',yel),('shoulder',yel),('pelvis',red)])
cv2.imwrite('/tmp/rv/m4.png',np.hstack([render(v,t,an,860,vc=cc) for cc in (a,b,c) for an in (20,200)]))
