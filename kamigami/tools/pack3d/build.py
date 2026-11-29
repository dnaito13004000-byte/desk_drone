import bpy,math,sys
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
W,H=2.0,3.0
# メッシュ：細かいグリッドを作って、まん中がふくらむ袋の形にする
bpy.ops.mesh.primitive_grid_add(x_subdivisions=80,y_subdivisions=120,size=1)
ob=bpy.context.active_object;ob.scale=(W,H,1);bpy.ops.object.transform_apply(scale=True)
me=ob.data
CR=0.075  # 上下のギザギザ（圧着部）の高さ（全体に対する割合）
for v in me.vertices:
  x,y=v.co.x,v.co.y;u=x/W+.5;t=y/H+.5
  if t<CR or t>1-CR:
    # 圧着部：平ら＋縦の細かい筋
    s=min(t,1-t)/CR
    v.co.z=0.012*math.sin(u*math.pi*90)*(1-s*0.3)+0.02*s
  else:
    tt=(t-CR)/(1-2*CR)
    bx=math.sin(math.pi*u)**0.55;by=math.sin(math.pi*tt)**0.35
    v.co.z=0.20*bx*by
    # 両端は少し内側へ寄せる（袋のしわ）
    v.co.x*=1-0.035*(by)*(1-bx)
bpy.ops.object.shade_smooth()
# UV（グリッドの標準UVをそのまま使う：0〜1）
mat=bpy.data.materials.new('foil');mat.use_nodes=True;nt=mat.node_tree;N=nt.nodes;L=nt.links
bsdf=N['Principled BSDF']
tex=N.new('ShaderNodeTexImage');tex.image=bpy.data.images.load('/tmp/pack/front.png');tex.extension='EXTEND'
uv=N.new('ShaderNodeTexCoord');sep=N.new('ShaderNodeSeparateXYZ');L.new(uv.outputs['UV'],sep.inputs[0])
# 本体の範囲に絵を合わせる（圧着部を除いた範囲＝0〜1）
mp=N.new('ShaderNodeMapping');mp.vector_type='POINT';mp.inputs['Location'].default_value=(0,-CR/(1-2*CR),0);mp.inputs['Scale'].default_value=(1,1/(1-2*CR),1)
L.new(uv.outputs['UV'],mp.inputs[0]);L.new(mp.outputs[0],tex.inputs[0])
# 圧着部は銀色のフィルム
silver=N.new('ShaderNodeRGB');silver.outputs[0].default_value=(0.86,0.74,0.46,1)
mr1=N.new('ShaderNodeMath');mr1.operation='LESS_THAN';mr1.inputs[1].default_value=CR;L.new(sep.outputs['Y'],mr1.inputs[0])
mr2=N.new('ShaderNodeMath');mr2.operation='GREATER_THAN';mr2.inputs[1].default_value=1-CR;L.new(sep.outputs['Y'],mr2.inputs[0])
mx=N.new('ShaderNodeMath');mx.operation='MAXIMUM';L.new(mr1.outputs[0],mx.inputs[0]);L.new(mr2.outputs[0],mx.inputs[1])
mix=N.new('ShaderNodeMix');mix.data_type='RGBA';L.new(mx.outputs[0],mix.inputs['Factor']);L.new(tex.outputs['Color'],mix.inputs[6]);L.new(silver.outputs[0],mix.inputs[7])
L.new(mix.outputs[2],bsdf.inputs['Base Color'])
mtl=N.new('ShaderNodeMapRange');L.new(mx.outputs[0],mtl.inputs['Value']);mtl.inputs['To Min'].default_value=0.35;mtl.inputs['To Max'].default_value=0.95
L.new(mtl.outputs[0],bsdf.inputs['Metallic'])
bsdf.inputs['Roughness'].default_value=0.28
bsdf.inputs['Coat Weight'].default_value=0.7;bsdf.inputs['Coat Roughness'].default_value=0.05
# フィルムの細かいしわ
noi=N.new('ShaderNodeTexNoise');noi.inputs['Scale'].default_value=9;noi.inputs['Detail'].default_value=6;noi.inputs['Distortion'].default_value=0.6
bmp=N.new('ShaderNodeBump');bmp.inputs['Strength'].default_value=0.12;L.new(noi.outputs['Fac'],bmp.inputs['Height']);L.new(bmp.outputs[0],bsdf.inputs['Normal'])
fr=N.new('ShaderNodeMath');fr.operation='MULTIPLY';fr.inputs[1].default_value=46;L.new(sep.outputs['X'],fr.inputs[0])
fc=N.new('ShaderNodeMath');fc.operation='FRACT';L.new(fr.outputs[0],fc.inputs[0])
f2=N.new('ShaderNodeMath');f2.operation='SUBTRACT';f2.inputs[1].default_value=0.5;L.new(fc.outputs[0],f2.inputs[0])
f3=N.new('ShaderNodeMath');f3.operation='ABSOLUTE';L.new(f2.outputs[0],f3.inputs[0])
th=N.new('ShaderNodeMath');th.operation='MULTIPLY';th.inputs[1].default_value=0.03;L.new(f3.outputs[0],th.inputs[0])
inv=N.new('ShaderNodeMath');inv.operation='SUBTRACT';inv.inputs[0].default_value=1;L.new(sep.outputs['Y'],inv.inputs[1])
mn=N.new('ShaderNodeMath');mn.operation='MINIMUM';L.new(sep.outputs['Y'],mn.inputs[0]);L.new(inv.outputs[0],mn.inputs[1])
gt=N.new('ShaderNodeMath');gt.operation='GREATER_THAN';L.new(mn.outputs[0],gt.inputs[0]);L.new(th.outputs[0],gt.inputs[1])
tr=N.new('ShaderNodeBsdfTransparent');ms=N.new('ShaderNodeMixShader');out=N['Material Output']
L.new(gt.outputs[0],ms.inputs[0]);L.new(tr.outputs[0],ms.inputs[1]);L.new(bsdf.outputs[0],ms.inputs[2]);L.new(ms.outputs[0],out.inputs['Surface'])
ob.data.materials.append(mat)
# カメラ（正面から少し下・望遠）
cam=bpy.data.cameras.new('cam');cam.lens=150;co=bpy.data.objects.new('cam',cam);S.collection.objects.link(co);S.camera=co
co.location=(0,-0.25,14.2);co.rotation_euler=(math.radians(1.0),0,0)
# ライト
def area(name,loc,rot,e,size,col=(1,1,1)):
  l=bpy.data.lights.new(name,'AREA');l.energy=e;l.size=size;l.color=col;o=bpy.data.objects.new(name,l);o.location=loc;o.rotation_euler=[math.radians(a) for a in rot];S.collection.objects.link(o)
area('key',(-3.5,3.5,6),(-30,-28,0),650,6,(1,0.95,0.85))
area('rim',(4.5,-1,3),(15,55,0),500,2.5,(0.75,0.82,1))
area('top',(0,6,3),(-60,0,0),260,4)
area('low',(0,-6,3),(60,0,0),220,4,(0.9,0.85,1))
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(0.02,0.02,0.05,1);w.node_tree.nodes['Background'].inputs[1].default_value=0.6
S.render.engine='CYCLES';S.cycles.samples=int(sys.argv[-1]) if sys.argv[-1].isdigit() else 64;S.cycles.use_denoising=True
S.render.film_transparent=True;S.render.resolution_x=720;S.render.resolution_y=1040;S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA'
S.view_settings.view_transform='Standard'
S.render.filepath='/tmp/pack/pack.png';bpy.ops.render.render(write_still=True);print('done')
