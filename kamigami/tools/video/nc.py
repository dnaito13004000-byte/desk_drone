import onnx,numpy as np,struct
from onnx import numpy_helper as nh
m=onnx.load('av3x2.onnx');W={i.name:nh.to_array(i) for i in m.graph.initializer}
ids=sorted(int(k[1:]) for k in W if k[0]=='w' and k!='sc');L=['Input x 0 1 x','Split sp 1 2 x xa xb'];B=b'';cur='xa'
for i in ids:
    w=W[f'w{i}'].astype('<f4')
    if w.ndim==4:
        b=W[f'b{i}'].astype('<f4');L.append(f'Convolution c{i} 1 1 {cur} o{i} 0={w.shape[0]} 1=3 4=1 5=1 6={w.size}');B+=struct.pack('<I',0)+w.tobytes()+b.tobytes()
    else:L.append(f'PReLU p{i} 1 1 {cur} o{i} 0={w.size}');B+=w.tobytes()
    cur=f'o{i}'
L+=[f'PixelShuffle ps 1 1 {cur} ps 0=4','Interp up 1 1 xb up 0=1 1=4.0 2=4.0','BinaryOp add 2 1 ps up s4 0=0','Pooling pl 1 1 s4 y 0=1 1=2 2=2']
bl=set();[bl.update(l.split()[4:4+int(l.split()[2])+int(l.split()[3])]) for l in L]
open('av3.param','w').write('7767517\n%d %d\n'%(len(L),len(bl))+'\n'.join(L)+'\n');open('av3.bin','wb').write(B)
