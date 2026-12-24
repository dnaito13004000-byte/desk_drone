# 重みを安全に読み（任意コードは実行しない）、ONNXに組み直す
import zipfile,pickle,numpy as np,io,collections,onnx
from onnx import helper as h,numpy_helper as nh,TensorProto as TP
z=zipfile.ZipFile('/tmp/rn/av3.pth');root=[n for n in z.namelist() if n.endswith('data.pkl')][0][:-8]
class FS:pass
def rebuild(st,off,size,stride,*a):return np.frombuffer(z.read(root+'data/'+st),'<f4')[off:off+int(np.prod(size))].reshape(size)
class U(pickle.Unpickler):
    def find_class(s,m,n):
        if (m,n)==('torch._utils','_rebuild_tensor_v2'):return rebuild
        if (m,n)==('collections','OrderedDict'):return collections.OrderedDict
        if m=='torch' and n=='FloatStorage':return FS
        raise pickle.UnpicklingError((m,n))
    def persistent_load(s,p):return p[2]
d=U(io.BytesIO(z.read(root+'data.pkl'))).load();d=d.get('params',d.get('params_ema',d));K=list(d);print(len(K),K[0],K[-2],d[K[-2]].shape)
N=[];I=[];cur='x';ids=sorted({int(k.split('.')[1]) for k in K})
for i in ids:
    w=d[f'body.{i}.weight']
    if w.ndim==4:
        I+=[nh.from_array(w.copy(),f'w{i}'),nh.from_array(d[f'body.{i}.bias'].copy(),f'b{i}')];N.append(h.make_node('Conv',[cur,f'w{i}',f'b{i}'],[f'o{i}'],kernel_shape=[3,3],pads=[1]*4))
    else:
        I.append(nh.from_array(w.reshape(-1,1,1).copy(),f'w{i}'));N.append(h.make_node('PRelu',[cur,f'w{i}'],[f'o{i}']))
    cur=f'o{i}'
N.append(h.make_node('DepthToSpace',[cur],['ps'],blocksize=4,mode='CRD'));I.append(nh.from_array(np.array([1,1,4,4],'f4'),'sc'))
N.append(h.make_node('Resize',['x','','sc'],['up'],mode='nearest',coordinate_transformation_mode='asymmetric',nearest_mode='floor'))
N+=[h.make_node('Add',['ps','up'],['s4']),h.make_node('AveragePool',['s4'],['y'],kernel_shape=[2,2],strides=[2,2])]
g=h.make_graph(N,'av3',[h.make_tensor_value_info('x',TP.FLOAT,[1,3,None,None])],[h.make_tensor_value_info('y',TP.FLOAT,[1,3,None,None])],I)
m=h.make_model(g,opset_imports=[h.make_opsetid('',17)]);m.ir_version=9;onnx.checker.check_model(m);onnx.save(m,'av3x2.onnx')
