import numpy as np,struct,json,cv2,re
b=open('body.bin','rb').read();n=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+n]);o=4+n
q=np.frombuffer(b,'<u2',h['n']*3,o).reshape(-1,3);v=np.array(h['min'])+(np.array(h['max'])-np.array(h['min']))*q/65535
t=np.frombuffer(b[-h['t']*6:],'<u2').reshape(-1,3)
out={}
for name,ax,s in (('front',0,1),('side',2,1)):
    k=4;S=780/1.70*k
    x=(v[:,ax]*S*s+300*k);y=(110+780)*k-v[:,1]*S
    im=np.zeros((960*k,600*k),np.uint8);P=np.stack([x,y],1)
    for a in t: cv2.fillConvexPoly(im,np.round(P[a]).astype(np.int32),255)
    im=cv2.GaussianBlur(im,(0,0),3*k);im=(im>127).astype(np.uint8)*255
    cs,_=cv2.findContours(im,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);c=max(cs,key=len)[:,0].astype(float)/k
    # 等間隔に取り直す
    d=np.r_[0,np.cumsum(np.hypot(*(np.roll(c,-1,0)-c).T))];m=110 if name=='front' else 84;u=np.linspace(0,d[-1],m,endpoint=False);cc=np.vstack([c,c[:1]]);pts=np.stack([np.interp(u,d,cc[:,0]),np.interp(u,d,cc[:,1])],1)
    out[name]=np.round(pts).astype(int).tolist();print(name,pts.min(0),pts.max(0))
s=open('../src/outline.js').read();i=s.index('export const GUIDE_PTS')
s=s[:i]+'export const GUIDE_PTS='+json.dumps(out,separators=(',',':')).replace('"front"','front').replace('"side"','side')+';\n'
open('../src/outline.js','w').write(s)
