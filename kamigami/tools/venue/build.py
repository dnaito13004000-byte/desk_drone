# 対戦の会場「月夜の神殿」をつくり、光を焼き込む（Blender の Cycles を使用）
#   python3 build.py preview   … 形の確認用に数枚描く
#   python3 build.py bake      … 光を焼き込み /tmp/v/out に書き出す（10分前後）
# 座標：x右・y奥・z上。卓の天面が z=0、大きさ 5.887×10（盤面の絵 962:1634 と同じ比）。手前が自分（-y）
import bpy,bmesh,math,random,sys,json,os
import numpy as np
from mathutils import Vector,Matrix
MODE=sys.argv[1] if len(sys.argv)>1 else 'preview'
OUT='/tmp/v/out';os.makedirs(OUT,exist_ok=True)
random.seed(7);np.random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU'
TW,TL,G=5.887,10.0,-1.7   # 卓の幅・長さ、広場の高さ
C2=math.cos;S2=math.sin
groups={}
def reg(ob,g,mat):
    ob.data.materials.clear();ob.data.materials.append(mat);groups.setdefault(g,[]).append(ob);return ob
def mesh(name,v,f,uv=None,smooth=False):
    m=bpy.data.meshes.new(name);m.from_pydata(v,[],f);m.update()
    if uv is not None:
        l=m.uv_layers.new(name='UV');l.data.foreach_set('uv',np.array(uv,dtype=np.float32).ravel())
    if smooth:m.polygons.foreach_set('use_smooth',[True]*len(m.polygons))
    o=bpy.data.objects.new(name,m);S.collection.objects.link(o);return o
# ---- 素材 ----
def mat(name,base,rough=.8,scale=3,var=.35,bump=.25,tint=None,metal=0,emit=None,ribs=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links
    p=n.get('Principled BSDF');p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
    p.inputs['Specular IOR Level'].default_value=.15
    if emit:p.inputs['Emission Color'].default_value=(*emit[0],1);p.inputs['Emission Strength'].default_value=emit[1]
    g=n.new('ShaderNodeNewGeometry');a=n.new('ShaderNodeTexNoise');a.inputs['Scale'].default_value=scale;a.inputs['Detail'].default_value=8;a.inputs['Roughness'].default_value=.65
    l.new(g.outputs['Position'],a.inputs['Vector'])
    b=n.new('ShaderNodeTexNoise');b.inputs['Scale'].default_value=scale*.17;b.inputs['Detail'].default_value=3;l.new(g.outputs['Position'],b.inputs['Vector'])
    r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.3;r.color_ramp.elements[1].position=.72
    dk=[c*(1-var) for c in base];lt=[min(1,c*(1+var*.7)) for c in base]
    r.color_ramp.elements[0].color=(*dk,1);r.color_ramp.elements[1].color=(*lt,1);l.new(a.outputs['Fac'],r.inputs['Fac'])
    mx=n.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs['Factor'].default_value=.5;l.new(b.outputs['Fac'],mx.inputs['Factor'])
    l.new(r.outputs['Color'],mx.inputs[6]);t=tint or [c*.6 for c in base];mx.inputs[7].default_value=(*t,1)
    l.new(mx.outputs[2],p.inputs['Base Color'])
    bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.06;h=a.outputs['Fac']
    if ribs:
        uvn=n.new('ShaderNodeAttribute');uvn.attribute_name='rib';w=n.new('ShaderNodeMath');w.operation='SINE';l.new(uvn.outputs['Fac'],w.inputs[0])
        ad=n.new('ShaderNodeMath');ad.operation='MULTIPLY_ADD';l.new(w.outputs[0],ad.inputs[0]);ad.inputs[1].default_value=ribs;l.new(h,ad.inputs[2]);h=ad.outputs[0]
    l.new(h,bp.inputs['Height']);l.new(bp.outputs['Normal'],p.inputs['Normal']);return m
M=dict(stone=mat('stone',(.50,.45,.38),scale=2.6,tint=(.28,.30,.30)),floor=mat('floor',(.20,.235,.25),scale=1.6,tint=(.10,.14,.155),bump=.18),
 dark=mat('dark',(.10,.125,.15),scale=2,tint=(.05,.075,.10)),altar=mat('altar',(.30,.29,.29),scale=2.2,tint=(.15,.17,.19)),
 red=mat('red',(.50,.075,.035),rough=.55,scale=5,var=.3,bump=.1,tint=(.30,.04,.03)),black=mat('black',(.035,.035,.045),rough=.5,scale=4),
 gold=mat('goldb',(.75,.47,.13),rough=.6,scale=6,var=.25,bump=.08,tint=(.5,.29,.07)),roof=mat('roof',(.055,.10,.125),rough=.6,scale=4,tint=(.03,.06,.08),ribs=1.2),
 wood=mat('wood',(.20,.09,.045),scale=5,tint=(.10,.045,.03)),wall=mat('wall',(.65,.55,.40),scale=3,tint=(.45,.35,.24)),
 lamp=mat('lamp',(1,.6,.25),emit=((1,.52,.17),9)),win=mat('win',(1,.6,.25),emit=((1,.50,.16),4.5)),rock=mat('rock',(.16,.17,.18),scale=2.5,var=.5,bump=.6,tint=(.07,.09,.09)))
def leafmat(n,c):
    m=bpy.data.materials.new(n);m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=.7;p.inputs['Specular IOR Level'].default_value=.1;return m
LF=[leafmat('lf%d'%i,c) for i,c in enumerate([(.62,.20,.05),(.80,.36,.07),(.55,.10,.05),(.85,.50,.14)])]
# ---- 形 ----
def lathe(prof,seg=28,flute=0,frng=(0,0),at=(0,0,0),rot=0,sc=1):
    v=[];uv=[];f=[];N=len(prof);ln=[0]
    for i in range(1,N):ln.append(ln[-1]+math.dist(prof[i-1],prof[i]))
    for i,(r,z) in enumerate(prof):
        for j in range(seg):
            a=2*math.pi*j/seg;k=1
            if flute and frng[0]<=i<=frng[1]:k=1-flute*(j%2)
            v.append((r*k*C2(a),r*k*S2(a),z))
    R=max(p[0] for p in prof)
    for i in range(N-1):
        for j in range(seg):
            q=(j+1)%seg;f.append((i*seg+j,i*seg+q,(i+1)*seg+q,(i+1)*seg+j));u0,u1=j/seg*6.28*R,(j+1)/seg*6.28*R;uv+=[(u0,ln[i]),(u1,ln[i]),(u1,ln[i+1]),(u0,ln[i+1])]
    o=mesh('l',v,f,uv,True);o.matrix_world=Matrix.Translation(at)@Matrix.Rotation(rot,4,'Z')@Matrix.Scale(sc,4);return o
def box(w,d,h,at=(0,0,0),rot=0,bev=.04,tilt=None):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=(w,d,h),verts=bm.verts)
    if bev:bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bev,segments=1,affect='EDGES')
    m=bpy.data.meshes.new('b');bm.to_mesh(m);o=bpy.data.objects.new('b',m);S.collection.objects.link(o)
    o.matrix_world=Matrix.Translation(at)@Matrix.Rotation(rot,4,'Z')@(tilt or Matrix());return o
def arc(r0,r1,z0,z1,a0,a1,n=40,close=True):   # 弧を描く梁や段
    v=[];f=[]
    for i in range(n+1):
        a=a0+(a1-a0)*i/n
        for r,z in((r0,z0),(r1,z0),(r1,z1),(r0,z1)):v.append((r*S2(a),r*C2(a),z))
    for i in range(n):
        for k in range(4):q=(k+1)%4;f.append((i*4+k,i*4+q,i*4+4+q,i*4+4+k))
    if close:f+=[(3,2,1,0),(n*4,n*4+1,n*4+2,n*4+3)]
    o=mesh('arc',v,f);return o
def sweep(pts,w,h):   # 反りのある梁（xz面の曲線、断面 w×h）
    v=[];f=[]
    for x,z,hh in pts:
        for y,k in((-w/2,0),(w/2,0),(w/2,1),(-w/2,1)):v.append((x,y*(1+.18*k),z+hh*k))
    n=len(pts)
    for i in range(n-1):
        for k in range(4):q=(k+1)%4;f.append((i*4+k,i*4+4+k,i*4+4+q,i*4+q))
    f+=[(0,1,2,3),((n-1)*4+3,(n-1)*4+2,(n-1)*4+1,(n-1)*4)];return mesh('sw',v,f)
def place(o,at,rot=0,sc=1):o.matrix_world=Matrix.Translation(at)@Matrix.Rotation(rot,4,'Z')@Matrix.Scale(sc,4)@o.matrix_world;return o
# ---- 祭壇（卓） ----
W,L=TW+.55,TL+.55
def ring(w,l,z0,z1,bev,m,g='A'):return reg(box(w,l,z1-z0,(0,0,(z0+z1)/2),bev=bev),g,m)
ring(W+.10,L+.10,-.30,-.012,.06,M['altar']);ring(W-.45,L-.45,-.52,-.30,.03,M['gold']);ring(W-.8,L-.8,-1.15,-.50,.03,M['altar']);ring(W-.35,L-.35,-1.32,-1.15,.05,M['altar']);ring(W+.3,L+.3,-1.5,-1.32,.05,M['stone']);ring(W+1.2,L+1.2,G-.02,-1.5,.05,M['stone'])
for sx in(-1,1):
    for k in range(7):reg(box(.09,.75,.42,(sx*(W/2-.39),-L/2+1.35+k*(L-2.7)/6,-.82),bev=.03),'A',M['gold'])
for sy in(-1,1):
    for k in range(4):reg(box(.75,.09,.42,(-W/2+1.4+k*(W-2.8)/3,sy*(L/2-.39),-.82),bev=.03),'A',M['gold'])
# ---- 広場：同心の敷石と段 ----
R0=13.5
def disc(r0,r1,z,n,joint=.05,mt='floor'):
    for i in range(n):
        a0=2*math.pi*i/n+joint/r1/1.2;a1=2*math.pi*(i+1)/n-joint/r1/1.2;reg(arc(r0+joint/2,r1-joint/2,z-.2,z+random.uniform(-.012,.012),a0,a1,max(2,int(48/n)),False),'A',M[mt])
reg(lathe([(R0,G-.16),(.1,G-.16)],72),'A',M['dark'])['k']=.12
rs=[4.2,5.9,7.5,8.0,9.7,11.4,11.9,13.4];ns=[14,20,26,48,30,36,60,40]
for i in range(len(rs)-1):
    thin=rs[i+1]-rs[i]<.8
    if thin:
        o=reg(arc(rs[i]+.06,rs[i+1]-.06,G-.2,G+.02,0,2*math.pi,96,False),'A',M['gold'])
    else:disc(rs[i],rs[i+1],G,ns[i])
disc(.2,4.2,G,8)
for k in range(4):reg(arc(R0+k*.55,R0+(k+1)*.55+.02,G-1.5,G-.12-k*.22,0,2*math.pi,96,False),'A',M['stone'])
# ---- 列柱（左右の弧） ----
RC=16.6
prof=[(.86,0),(.86,.28),(.74,.32),(.78,.50),(.66,.60),(.60,.72),(.575,1.6),(.56,3.2),(.53,4.8),(.485,6.2),(.50,6.3),(.62,6.42),(.52,6.5),(.72,6.78),(.86,6.86),(.86,7.12)]
def column(a,r=RC,z=G+.25,sc=1,g='B'):return reg(lathe(prof,36,.055,(5,9),(r*S2(a),r*C2(a),z),-a,sc),g,M['stone'])
def lantern(at,sc=1,g='B'):
    P=[('lamp',box(.34,.34,.46,(0,0,-.45),bev=.03)),('black',box(.50,.50,.07,(0,0,-.70),bev=.02)),('black',lathe([(.03,.02),(.14,-.06),(.42,-.20),(.40,-.24),(.1,-.22)],8))]
    for x in(-1,1):
        for y in(-1,1):P.append(('black',box(.045,.045,.5,(x*.19,y*.19,-.45),bev=0)))
    for m_,o in P:place(o,at,0,sc);reg(o,g,M[m_])
LAMPS=[]
for s in(-1,1):
    A=[math.radians(s*(38+k*13.2)) for k in range(9)]
    lo,hi=min(A)-.06,max(A)+.06
    reg(arc(RC-1.5,RC+1.5,G-1.6,G+.02,lo-.03,hi+.03,44),'B',M['stone']);reg(arc(RC-1.15,RC+1.15,G,G+.26,lo,hi,44),'B',M['stone'])
    top=G+.25+7.12
    reg(arc(RC-.62,RC+.62,top,top+.50,lo,hi,44),'B',M['stone']);reg(arc(RC-.70,RC+.70,top+.50,top+.64,lo,hi,44),'B',M['gold']);reg(arc(RC-.60,RC+.60,top+.64,top+1.12,lo,hi,44),'B',M['stone']);reg(arc(RC-.95,RC+.95,top+1.12,top+1.36,lo-.01,hi+.01,44),'B',M['stone'])
    for a in A:column(a)
    for k in range(8):
        a=(A[k]+A[k+1])/2;at=(RC*S2(a),RC*C2(a),top-1.25)
        reg(box(.025,.025,1.3,(at[0],at[1],top-.62),bev=0),'B',M['black']);lantern(at,1.35);LAMPS.append((at[0],at[1],at[2]-.6))
# ---- 鳥居 ----
def torii(y,W_,H,g,sc=1):
    P=[]
    for s in(-1,1):
        o=lathe([(.52,0),(.52,.5),(.44,.56),(.40,H*.55),(.36,H)],24);o.matrix_world=Matrix.Translation((s*W_/2,0,0))@Matrix.Rotation(-s*.035,4,'Y');P.append((o,'red'));P.append((lathe([(.60,0),(.60,.62),(.5,.7)],24,at=(s*W_/2,0,0)),'black'))
        P.append((box(.62,.62,.16,(s*(W_/2-.02-H*.033),0,H-.02),bev=.03),'black'))
    P.append((box(W_+1.5,.36,.50,(0,0,H*.74),bev=.04),'red'));P.append((box(.62,.30,H*.26-.7,(0,0,H*.87-.05),bev=.03),'black'));P.append((box(.42,.36,H*.26-1.0,(0,0,H*.87-.05),bev=.03),'gold'))
    for s in(-1,1):P.append((box(.3,.42,.34,(s*(W_/2+.75),0,H*.74),bev=.03),'gold'))
    def cur(e,z,h):return [(x,z+.55*abs(x/e)**2.4,h*(1+.18*abs(x/e)**2)) for x in np.linspace(-e,e,25)]
    P.append((sweep(cur(W_/2+1.45,H,.42),.62,0),'red'));P.append((sweep(cur(W_/2+1.75,H+.42,.34),.82,0),'black'));P.append((sweep(cur(W_/2+1.80,H+.76,.07),.95,0),'gold'))
    for o,m_ in P:place(o,(0,y,G+.02),0,sc);reg(o,g,M[m_])
torii(-19.5,8.6,8.6,'B');torii(15.2,8.2,8.2,'B')
for y in(-19.5,15.2):
    for s in(-1,1):
        reg(box(1.7,1.7,1.5,(s*4.3 if y<0 else s*4.1,y,G-.75),bev=.06),'B',M['stone'])
# 参道と灯籠
reg(box(5.2,12,1.5,(0,-21,G-.80),bev=.05),'A',M['floor'])['k']=.3
for k in range(7):
    for s in(-1,1):reg(box(2.45,1.5,.1,(s*1.27,-15.9-k*1.62,G-.01),bev=.03),'A',M['stone'])
def toro(x,y,sc=1):
    z=G
    for o,m_ in((box(.95,.95,.2,(0,0,.1),bev=.04),'stone'),(lathe([(.30,.2),(.22,.35),(.2,1.3),(.3,1.45)],16),'stone'),(box(.85,.85,.14,(0,0,1.52),bev=.03),'stone'),(box(.46,.46,.5,(0,0,1.84),bev=.02),'lamp'),(lathe([(.72,2.08),(.70,2.17),(.40,2.38),(.12,2.52),(.12,2.60),(.17,2.68),(.10,2.80),(.02,2.90)],6,rot=math.pi/6),'stone')):place(o,(x,y,z),0,sc);reg(o,'B',M[m_])
    for a in(-1,1):
        for b in(-1,1):o=box(.09,.09,.5,(a*.25,b*.25,1.84),bev=0);place(o,(x,y,z),0,sc);reg(o,'B',M['stone'])
    LAMPS.append((x,y,z+1.85*sc))
for x,y,s in((-5.6,-9.3,1.25),(5.6,-9.3,1.25),(-5.9,8.9,1.25),(5.9,8.9,1.25),(-3.3,-17,1.1),(3.3,-17,1.1)):toro(x,y,s)
# ---- 奥の社：階段と三重の屋根 ----
ZT=G+3.4;YT=27.5
for k in range(13):reg(box(7.6,1.0,.30,(0,17.2+k*.62,G-.1+k*.27),bev=.02),'C',M['stone'])
for s in(-1,1):
    o=box(.55,9.2,.7,(s*4.05,20.9,G+1.75),bev=.05,tilt=Matrix.Rotation(math.atan2(.27,.62),4,'X'));reg(o,'C',M['stone'])
reg(box(19,12,5.4,(0,YT+3.0,ZT-2.72),bev=.08),'C',M['stone']);reg(box(19.4,12.4,.25,(0,YT+3.0,ZT-.08),bev=.05),'C',M['gold'])
def roof(w,d,h,z,y,lift=.75):
    n=22;v=[];f=[];rib=[]
    for j in range(n+1):
        for i in range(n+1):
            u=i/n*2-1;t=j/n*2-1;q=max(abs(u),abs(t));hh=(1-q)**1.35;c=(min(abs(u),abs(t))/max(q,1e-6))**4*q**6
            v.append((u*w/2,t*d/2,h*hh+lift*c));rib.append((u*w/2 if abs(t)>=abs(u) else t*d/2)*9)
    for j in range(n):
        for i in range(n):a=j*(n+1)+i;f.append((a,a+1,a+n+2,a+n+1))
    o=mesh('roof',v,f,None,True);at=o.data.attributes.new('rib','FLOAT','POINT');at.data.foreach_set('value',rib);o.matrix_world=Matrix.Translation((0,y,z));reg(o,'C',M['roof'])
    # 軒裏
    b=[(x,y2,zz-.16) for x,y2,zz in v if True];o2=mesh('eave',[(x*.985,yy*.985,.0+lift*0+(zz if False else 0)-.02+max(0,0)) for x,yy,zz in b],[tuple(reversed(q)) for q in f]);vv=[(v[i][0]*.985,v[i][1]*.985,min(v[i][2]-.14,.35*lift)) for i in range(len(v))]
    for i,p_ in enumerate(vv):o2.data.vertices[i].co=p_
    o2.matrix_world=Matrix.Translation((0,y,z));reg(o2,'C',M['wood'])
    e=[]
    for k in range(4):
        for i in range(n):
            pass
    return o
def tier(w,d,h,z,y,rw,rd,rh,wn):
    reg(box(w,d,h,(0,y,z+h/2),bev=.03),'C',M['wall'])
    for i in range(wn+1):
        x=-w/2+i*w/wn;reg(lathe([(.17,0),(.16,h)],12,at=(x,y-d/2-.06,z)),'C',M['red'])
        if i<wn:
            ww=w/wn;reg(box(ww-.62,.08,h*.58,(x+ww/2,y-d/2-.02,z+h*.42),bev=.01),'C',M['win'])
            for k in range(1,4):reg(box(.05,.06,h*.58,(x+.31+(ww-.62)*k/4,y-d/2-.09,z+h*.42),bev=0),'C',M['wood'])
            for k in(.30,.54):reg(box(ww-.6,.06,.05,(x+ww/2,y-d/2-.09,z+h*k),bev=0),'C',M['wood'])
    reg(box(w+.3,d+.3,.28,(0,y,z+h-.1),bev=.03),'C',M['red']);reg(box(w+.5,d+.5,.1,(0,y,z+.05),bev=.02),'C',M['red'])
    roof(rw,rd,rh,z+h+.05,y)
tier(11.5,6.5,3.1,ZT,YT+3,16.5,11.0,2.3,5);tier(7.6,4.6,2.2,ZT+4.4,YT+3,12.0,8.6,2.0,5);tier(4.6,3.2,1.9,ZT+7.8,YT+3,8.6,6.6,3.0,3)
reg(lathe([(.35,0),(.30,.2),(.12,.3),(.12,2.3),(.02,3.0)],12,at=(0,YT+3,ZT+12.5)),'C',M['gold'])
for k in range(5):reg(lathe([(.10,-.05),(.42-.05*k,0),(.10,.05)],16,at=(0,YT+3,ZT+13.0+k*.36)),'C',M['gold'])
# ---- 岩 ----
def rock(x,y,z,r):
    bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1);sd=random.random()*50
    from mathutils import noise
    for v in bm.verts:k=1+.42*noise.noise(v.co*1.3+Vector((sd,0,0)))+.16*noise.noise(v.co*3.1+Vector((0,sd,0)));v.co*=k
    m=bpy.data.meshes.new('r');bm.to_mesh(m);o=bpy.data.objects.new('r',m);S.collection.objects.link(o);o.matrix_world=Matrix.Translation((x,y,z))@Matrix.Rotation(random.random()*6,4,'Z')@Matrix.Diagonal((r*random.uniform(.9,1.4),r,r*random.uniform(.55,.85),1));reg(o,'B',M['rock'])
for s in(-1,1):
    for a,r,rr in((22,17.6,1.5),(26,20,1.9),(17,20.5,1.2),(162,17.8,1.5),(156,20,1.8),(60,20.6,1.3),(95,21,1.5),(130,20.8,1.2),(30,23,2.3),(12,23.5,1.5)):
        an=math.radians(s*a);rock(r*S2(an),r*C2(an),G-1.2,rr)
# ---- 木：幹と葉 ----
leaves=[]
def tree(x,y,z,h,spread,n):
    def limb(p,d,l,r,dep):
        pts=[];q=Vector(p);dd=Vector(d).normalized()
        for i in range(5):pts.append((q.copy(),r*(1-.14*i)));dd=(dd+Vector((random.uniform(-.22,.22),random.uniform(-.22,.22),random.uniform(-.06,.16)))).normalized();q=q+dd*l/4
        v=[];f=[];sg=7
        for i,(c,rr) in enumerate(pts):
            t=(pts[min(4,i+1)][0]-pts[max(0,i-1)][0]).normalized();u=t.orthogonal().normalized();w=t.cross(u)
            for j in range(sg):a=j/sg*6.283;v.append(tuple(c+(u*C2(a)+w*S2(a))*rr))
        for i in range(4):
            for j in range(sg):f.append((i*sg+j,i*sg+(j+1)%sg,(i+1)*sg+(j+1)%sg,(i+1)*sg+j))
        reg(mesh('limb',v,f,None,True),'B',M['wood']);e=pts[-1][0]
        if dep:
            for k in range(3 if dep>1 else 3):
                a=random.random()*6.28;limb(e if k else pts[3][0],(dd+Vector((C2(a),S2(a),random.uniform(-.1,.45)))*.95),l*.66,r*.48,dep-1)
        else:ends.append(e)
        if dep<=1:ends.append(e)
    ends=[];limb((x,y,z),(random.uniform(-.12,.12),random.uniform(-.12,.12),1),h*.5,h*.055,2)
    per=n//len(ends)
    for e in ends:
        for i in range(per):
            d=Vector(np.random.normal(size=3));d.normalize();d*=spread*random.random()**.45;d.z*=.55;leaves.append((e+d+Vector((0,0,spread*.12)),random.uniform(.10,.18)))
for s in(-1,1):
    for a,r,h,n in((25,19.6,8.6,3000),(150,20.6,8.6,2600),(14,24.0,8,1500)):
        an=math.radians(s*a);tree(r*S2(an),r*C2(an),G-.9,h*random.uniform(.92,1.08),1.75,n)
print('leaves',len(leaves))
v=[];f=[];mi=[]
for i,(q,sz) in enumerate(leaves):
    n=Vector(np.random.normal(size=3)).normalized();u=n.orthogonal().normalized()*sz;w=n.cross(u);k=len(v);v+=[tuple(q-u),tuple(q+w*.62),tuple(q+u),tuple(q-w*.62)];f.append((k,k+1,k+2,k+3));mi.append(random.choice([0,0,1,1,2,3]))
lo=mesh('leaves',v,f)
for m_ in LF:lo.data.materials.append(m_)
lo.data.polygons.foreach_set('material_index',mi);groups['D']=[lo]
# ---- 光 ----
W_=bpy.data.worlds.new('w');S.world=W_;W_.use_nodes=True;bg=W_.node_tree.nodes['Background'];bg.inputs[0].default_value=(.030,.135,.215,1);bg.inputs[1].default_value=.50
def light(t,loc,e,col,size=.3,rot=None):
    d=bpy.data.lights.new('L',t);d.energy=e;d.color=col
    if t=='SUN':d.angle=size
    elif t=='AREA':d.size=size
    else:d.shadow_soft_size=size
    o=bpy.data.objects.new('L',d);o.location=loc
    if rot:o.rotation_euler=rot
    S.collection.objects.link(o);return o
light('SUN',(0,0,0),1.7,(.50,.76,1),.03,(math.radians(52),0,math.radians(150)))   # 月（左奥から）
for x,y,z in LAMPS:light('POINT',(x,y,z),190 if z>0 else 150,(1,.50,.18),.32)
light('SPOT',(0,0,11),1900,(1,.80,.52),1.2).data.spot_size=1.15
for x in(-5,0,5):light('POINT',(x,YT-3.4,ZT+2.2),190,(1,.50,.18),.5)
light('POINT',(0,13.4,G+.8),330,(1,.55,.22),.5);light('POINT',(0,-16.8,G+.6),240,(1,.55,.22),.5)
S.view_settings.view_transform='AgX';S.view_settings.look='None';S.view_settings.exposure=0
S.cycles.use_denoising=True;S.cycles.denoiser='OPENIMAGEDENOISE';S.cycles.max_bounces=5;S.cycles.diffuse_bounces=3
print('tris',{g:sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in L_) for g,L_ in groups.items()})
if MODE=='preview':
    # 仮の天面と水
    t=mesh('top',[(-TW/2,-5,0),(TW/2,-5,0),(TW/2,5,0),(-TW/2,5,0)],[(0,1,2,3)],[(0,0),(1,0),(1,1),(0,1)]);m=bpy.data.materials.new('t');m.use_nodes=True;n=m.node_tree;im=n.nodes.new('ShaderNodeTexImage');im.image=bpy.data.images.load('/home/claude/desk_drone/kamigami/art/battle-bg.jpg');n.links.new(im.outputs[0],n.nodes['Principled BSDF'].inputs[0]);t.data.materials.append(m)
    w=mesh('water',[(-90,-90,G-1.0),(90,-90,G-1.0),(90,90,G-1.0),(-90,90,G-1.0)],[(0,1,2,3)]);m=bpy.data.materials.new('wa');m.use_nodes=True;pp=m.node_tree.nodes['Principled BSDF'];pp.inputs['Base Color'].default_value=(.005,.02,.03,1);pp.inputs['Roughness'].default_value=.12;w.data.materials.append(m)
    S.cycles.samples=24;S.render.resolution_x=390;S.render.resolution_y=700;cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);S.collection.objects.link(cam);S.camera=cam;cd.sensor_fit='VERTICAL';cd.angle=math.radians(56)
    for i,(p,q) in enumerate((((0,-31,5.5),(0,0,3)),((0,-14,7),(0,3,0)),((5.5,-8.5,3.2),(-1,3,1)))):
        cam.location=p;cam.rotation_euler=(Vector(q)-Vector(p)).to_track_quat('-Z','Y').to_euler();S.render.filepath='/tmp/v/p%d.png'%i;bpy.ops.render.render(write_still=True)
    sys.exit()
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'bake.py')).read())
