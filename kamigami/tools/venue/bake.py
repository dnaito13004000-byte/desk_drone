
# build.py から読み込まれる：UVを詰めて、光を焼き、軽い形式で書き出す
import time
SIZE=dict(A=2048,B=2048,C=1536);SPP=int(os.environ.get('SPP',56))
def sel(L):
    bpy.ops.object.select_all(action='DESELECT')
    for o in L:o.select_set(True)
    bpy.context.view_layer.objects.active=L[0]
S.render.bake.margin=6;S.render.bake.use_clear=True
for a,v_ in dict(use_pass_direct=True,use_pass_indirect=True,use_pass_color=True,use_pass_diffuse=True,use_pass_glossy=False,use_pass_transmission=False,use_pass_emit=True).items():setattr(S.render.bake,a,v_)
S.cycles.samples=SPP
meta={}
J={}
for g in 'ABC':
    L=groups[g]
    for o in L:
        me=o.data
        # 下を向いた面・祭壇の中に隠れた面を捨てる
        bm=bmesh.new();bm.from_mesh(me);M3=o.matrix_world.to_3x3();kill=[]
        for f_ in bm.faces:
            n=(M3@f_.normal).normalized();c=o.matrix_world@f_.calc_center_median()
            if n.z<-.95 and c.z<G+.6 or (g=='A' and n.z<-.95):kill.append(f_)
            elif g=='A' and abs(n.z)>.95 and abs(c.x)<.6 and abs(c.y)<.6 and -1.68<c.z<-.1:kill.append(f_)
        bmesh.ops.delete(bm,geom=kill,context='FACES');bm.to_mesh(me);bm.free()
        if not me.uv_layers:
            sel([o]);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=0,scale_to_bounds=False);bpy.ops.object.mode_set(mode='OBJECT')
        me.uv_layers[0].name='UV'
        # 実寸に合わせてUVの大きさをそろえる
        me.calc_loop_triangles();uv=np.empty(len(me.loops)*2,np.float32);me.uv_layers[0].data.foreach_get('uv',uv);uv=uv.reshape(-1,2)
        co=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',co);co=co.reshape(-1,3)@np.array(M3).T
        T=np.array([t.loops for t in me.loop_triangles]);V=np.array([t.vertices for t in me.loop_triangles])
        if not len(T):continue
        a3=np.linalg.norm(np.cross(co[V[:,1]]-co[V[:,0]],co[V[:,2]]-co[V[:,0]]),axis=1).sum();d1=uv[T[:,1]]-uv[T[:,0]];d2=uv[T[:,2]]-uv[T[:,0]];a2=np.abs(d1[:,0]*d2[:,1]-d1[:,1]*d2[:,0]).sum()
        uv*=math.sqrt(a3/max(a2,1e-9))*o.get('k',1);me.uv_layers[0].data.foreach_set('uv',uv.ravel())
    sel(L);bpy.ops.object.join();o=bpy.context.view_layer.objects.active;o.name='J'+g;J[g]=o
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.pack_islands(rotate=True,margin_method='FRACTION',margin=.0012);bpy.ops.object.mode_set(mode='OBJECT')
    print('packed',g,flush=True)
def tris(o):
    me=o.data;me.calc_loop_triangles();return me
for g in 'CBA':
    o=J[g];n=SIZE[g];im=bpy.data.images.new('im'+g,n,n,alpha=True,float_buffer=True);im.colorspace_settings.name='Non-Color'
    for m in o.data.materials:
        nd=m.node_tree.nodes.new('ShaderNodeTexImage');nd.image=im;m.node_tree.nodes.active=nd;nd.select=True
    t0=time.time();sel([o]);bpy.ops.object.bake(type='COMBINED');a=np.empty(n*n*4,np.float32);im.pixels.foreach_get(a);np.save(OUT+'/%s.npy'%g,a.reshape(n,n,4)[::-1,:,:3]);print('baked',g,round(time.time()-t0),'s',flush=True)
o=groups['D'][0];ca=o.data.color_attributes.new('bk','FLOAT_COLOR','POINT');o.data.color_attributes.active_color=ca;S.render.bake.target='VERTEX_COLORS';sel([o]);bpy.ops.object.bake(type='COMBINED');c=np.empty(len(o.data.vertices)*4,np.float32);ca.data.foreach_get('color',c);np.save(OUT+'/D.npy',c.reshape(-1,4)[:,:3])
for g in 'ABCD':
    o=J.get(g) or groups['D'][0];me=o.data;me.calc_loop_triangles();co=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',co);co=co.reshape(-1,3);mw=np.array(o.matrix_world);co=co@mw[:3,:3].T+mw[:3,3];co=np.stack([co[:,0],co[:,2],-co[:,1]],1)
    V=np.array([t.vertices for t in me.loop_triangles]);T=np.array([t.loops for t in me.loop_triangles]);d=dict(co=co,V=V)
    if g!='D':uv=np.empty(len(me.loops)*2,np.float32);me.uv_layers[0].data.foreach_get('uv',uv);d.update(uv=uv.reshape(-1,2),T=T)
    np.savez(OUT+'/%s_geo.npz'%g,**d)
json.dump(LAMPS,open(OUT+'/lamps.json','w'));print('done',flush=True)
