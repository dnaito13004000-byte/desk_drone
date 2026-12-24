import ncnn,cv2,numpy as np,time
net=ncnn.Net();net.opt.num_threads=2;net.opt.use_winograd_convolution=True;net.opt.use_sgemm_convolution=True;net.opt.use_bf16_storage=False;net.opt.use_packing_layout=True
def cfg(**k):
    for a,b in k.items():setattr(net.opt,a,b)
def load():net.load_param('av3.param');net.load_model('av3.bin')
def up(im):
    x=(cv2.cvtColor(im,cv2.COLOR_BGR2RGB).astype('f4')/255).transpose(2,0,1).copy();ex=net.create_extractor();ex.input('x',ncnn.Mat(x));_,y=ex.extract('y');y=np.array(y);return cv2.cvtColor((np.clip(y,0,1)*255+.5).astype('u1').transpose(1,2,0),cv2.COLOR_RGB2BGR)
if __name__=='__main__':
    import sys
    if len(sys.argv)>1:cfg(use_bf16_storage=True)
    load();a=cv2.imread('h.png')
    for i in range(3):t=time.time();b=up(a);print(b.shape,round(time.time()-t,2))
    r=cv2.imread('h2.png');print('差',np.abs(b.astype(int)-r).mean(),np.abs(b.astype(int)-r).max())
