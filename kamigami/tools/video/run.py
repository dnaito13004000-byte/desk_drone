import cv2,sys,os,subprocess,time,upn
src,out,lim=sys.argv[1],sys.argv[2],float(sys.argv[3]);upn.cfg(use_bf16_storage=True);upn.load();os.makedirs(out,exist_ok=True)
v=cv2.VideoCapture(src);n=int(v.get(7));t=time.time();i=0;prev=None;pb=None
while True:
    ok,f=v.read()
    if not ok:print('完了',i);break
    p=f'{out}/{i:04d}.png'
    if not os.path.exists(p):
        if time.time()-t>lim:print('途中',i,'/',n);break
        cv2.imwrite(p+'.tmp.png',upn.up(f),[cv2.IMWRITE_PNG_COMPRESSION,1]);os.rename(p+'.tmp.png',p)
    i+=1
