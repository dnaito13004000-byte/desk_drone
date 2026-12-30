// 3Dの人体：1枚の皮膚でつながった体を、測った角度のとおりに動かす
import {Quaternion,Matrix4,Euler,Group,CylinderGeometry,ConeGeometry,SphereGeometry,PlaneGeometry,Shape,ShapeGeometry,WebGLRenderer,Scene,PerspectiveCamera,HemisphereLight,DirectionalLight,Mesh,CircleGeometry,MeshBasicMaterial,MeshStandardMaterial,BufferGeometry,BufferAttribute,Vector3,Bone,Skeleton,SkinnedMesh,Color,Line,LineDashedMaterial,LineSegments,LineBasicMaterial,SRGBColorSpace,GridHelper,Uint16BufferAttribute,DoubleSide,NotEqualStencilFunc,AlwaysStencilFunc,ReplaceStencilOp} from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {gaitAt,styleOf,NORMAL} from './gait.js';
const R=Math.PI/180;
let bodyP;
const loadBody=()=>bodyP||(bodyP=fetch(new URL(BODY_URL,document.baseURI)).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>{
 const n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));let o=4+n;
 const q=new Uint16Array(b.slice(o,o+h.n*6));o+=h.n*6;const si=new Uint8Array(b.slice(o,o+h.n*4));o+=h.n*4;const sw=new Uint8Array(b.slice(o,o+h.n*4));o+=h.n*4;const rg=new Uint8Array(b.slice(o,o+h.n*h.regions.length));o+=h.n*h.regions.length;o+=o%2;const ix=new Uint16Array(b.slice(o,o+h.t*6));
 const pos=new Float32Array(h.n*3);for(let i=0;i<h.n*3;i++)pos[i]=h.min[i%3]+(h.max[i%3]-h.min[i%3])*q[i]/65535;
 const SI=new Uint16Array(si),SW=Float32Array.from(sw,v=>v/255);toes(h,pos,SI,SW);return {h,pos,si:SI,sw:SW,rg,ix};
}).catch(e=>{bodyP=null;throw e}));
/* つま先の指が反るように、足の先に骨を足す */
function toes(h,pos,si,sw){
 for(const S of ['L','R']){const f=h.bones.findIndex(q=>q[0]==='ft'+S),n=h.bones.length,J=h.bones[f];h.bones.push(['to'+S,f,J[2]*1.04,.016,.078]);
  for(let i=0;i<h.n;i++)for(let k=0;k<4;k++)if(si[i*4+k]===f&&sw[i*4+k]>0){let t=(pos[i*3+2]-.062)/.034;t=Math.max(0,Math.min(1,t));t=t*t*(3-2*t);if(!t)break;let e=-1;for(let q=0;q<4;q++)if(q!==k&&sw[i*4+q]===0){e=q;break}if(e<0)break;si[i*4+e]=n;sw[i*4+e]=sw[i*4+k]*t;sw[i*4+k]*=1-t;break}}
}
/* 骨盤の骨の形（自作の模式図） */
let pelP;
const loadPelvis=()=>pelP||(pelP=fetch(new URL(PELVIS_URL,document.baseURI)).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>{const n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));let o=4+n;const q=new Uint16Array(b.slice(o,o+h.n*6));o+=h.n*6;const ix=new Uint16Array(b.slice(o,o+h.t*6)),p=new Float32Array(h.n*3);for(let i=0;i<h.n*3;i++)p[i]=h.min[i%3]+(h.max[i%3]-h.min[i%3])*q[i]/65535;const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(p,3));g.setIndex(new BufferAttribute(ix,1));g.computeVertexNormals();return g}).catch(e=>{pelP=null;throw e}));
/* 骨盤を体の上に透かして重ねる。矢印＝骨盤の正面、横棒＝左右の高さ、白い点線＝まっすぐのとき */
async function addPelvis(o,sc){
 if(o.pel)return o.pel;const g=await loadPelvis();if(o.pel)return o.pel;const G=new Group(),N=new Group(),J=o.J.pelvis,top=(m,r)=>{m.material.transparent=true;m.renderOrder=r;m.frustumCulled=false;return m},c='#19C3CF';
 const m=top(new Mesh(g,new MeshStandardMaterial({color:'#F7EFDD',roughness:.55})),10);m.onBeforeRender=r=>{r.state.buffers.depth.setMask(true);r.clearDepth()};m.position.set(-J[0],-J[1],-J[2]);G.add(m);
 const mat=new MeshBasicMaterial({color:c}),cyl=(r,l)=>new CylinderGeometry(r,r,l,14),ar=top(new Mesh(cyl(.008,.15),mat),12);ar.rotation.x=Math.PI/2;ar.position.set(0,.045,.185);const hd=top(new Mesh(new ConeGeometry(.024,.055,20),mat),12);hd.rotation.x=Math.PI/2;hd.position.set(0,.045,.285);
 const br=top(new Mesh(cyl(.0055,.42),new MeshBasicMaterial({color:'#FFB020'})),12);br.rotation.z=Math.PI/2;br.position.set(0,.075,.055);G.add(ar,hd,br);for(const s of [1,-1]){const d=top(new Mesh(new SphereGeometry(.013,16,12),new MeshBasicMaterial({color:'#FFB020'})),12);d.position.set(s*.21,.075,.055);G.add(d)}
 const ln=(a,b)=>{const l=top(new Line(new BufferGeometry().setFromPoints([new Vector3(...a),new Vector3(...b)]),new LineDashedMaterial({color:'#FFFFFF',dashSize:.018,gapSize:.013,opacity:.85})),11);l.computeLineDistances();return l};N.add(ln([-.27,.075,.055],[.27,.075,.055]),ln([0,.045,.09],[0,.045,.36]));
 o.by.pelvis.add(G);sc.add(N);return o.pel={G,N,show(v){G.visible=N.visible=v;o.mesh.material.color.set(v?'#93A0B4':'#FFFFFF')},sync(){o.by.pelvis.getWorldPosition(_a);N.position.copy(_a)}};
}
/* 体を1つ作る */
function make(B,{ghost,color}={}){
 const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(B.pos.slice(),3));g.setAttribute('skinIndex',new Uint16BufferAttribute(B.si,4));g.setAttribute('skinWeight',new BufferAttribute(B.sw,4));g.setIndex(new BufferAttribute(B.ix,1));g.computeVertexNormals();
 const base=new Color(color||'#CBD3DD');const col=new Float32Array(B.h.n*3);for(let i=0;i<B.h.n;i++)base.toArray(col,i*3);g.setAttribute('color',new BufferAttribute(col,3));
 const m=ghost?new MeshBasicMaterial({color:'#19C3CF',transparent:true,opacity:.34,depthWrite:false,stencilWrite:true,stencilRef:1,stencilFunc:NotEqualStencilFunc,stencilZPass:ReplaceStencilOp}):new MeshStandardMaterial({vertexColors:true,roughness:.66,metalness:.02,stencilWrite:true,stencilRef:1,stencilFunc:AlwaysStencilFunc,stencilZPass:ReplaceStencilOp});
 const mesh=new SkinnedMesh(g,m),bones=[],by={},J={};mesh.frustumCulled=false;mesh.renderOrder=ghost?2:0;
 B.h.bones.forEach(([n,p,x,y,z],i)=>{const b=new Bone();J[n]=[x,y,z];const q=p<0?[0,0,0]:B.h.bones[p].slice(2);b.position.set(x-q[0],y-q[1],z-q[2]);b.userData.p=b.position.clone();bones.push(b);by[n]=b;if(p<0)mesh.add(b);else bones[p].add(b)});
 mesh.bind(new Skeleton(bones));
 const an=(a,b)=>Math.atan2(a[2]-b[2],a[1]-b[1])/R; // もともとの体の前後の角度
 const rest={T:an(J.uaL,J.thL),L:an(J.thL,J.ftL),H:an(B.h.ear,J.uaL)};
 return {mesh,by,J,rest,base,B};
}
/* 測定値 → 体の角度 */
export function poseOf(m,cmLen=17){
 const v=k=>m[k]||0;
 return {T:v('trunk'),L:m.pelvisS!=null?v('pelvisS')-3.5+1.6:1.6,H:m.headFwd!=null?Math.atan2(v('headFwd'),cmLen)/R:0,kn:v('kneeS'),hz:-v('head'),sz:-v('shoulder'),pz:-v('pelvis'),lz:-v('center'),ry:-(m.pelR&&Math.abs(m.pelR)>=6?m.pelR:0),cy:-((m.pelR&&Math.abs(m.pelR)>=6?m.pelR:0)+(m.twist&&Math.abs(m.twist)>=6?m.twist:0)),ox:(m.knee&&Math.abs(m.knee)>3)?m.knee*1.2:0,ky:Math.max(0,Math.min(14,(v('kyph')-3)*1.4)),lo:Math.max(0,Math.min(10,(v('lord')-2)*3)),ti:m.tiltS!=null?Math.max(-9,Math.min(9,(v('tiltS')+.25)*6)):null,rd:m.kyph>4||v('trunk')>4||v('headFwd')>2.5?1:0};
}
export const IDEAL={T:0,L:1.6,H:0};
const lim=(x,a)=>Math.max(-a,Math.min(a,x));
function apply(o,p,k=1,arm){
 const b=o.by,r=o.rest,f=n=>(p[n]||0)*k,T=lim(f('T'),32)-r.T,L=lim((p.L-1.6)*k+1.6,18)-r.L,H=lim(f('H'),42)-r.H,ky=f('ky'),lo=f('lo'),lz=lim(f('lz'),12),pz=lim(f('pz'),12),sz=lim(f('sz'),14),hz=lim(f('hz'),18);
 for(const n in b)b[n].rotation.set(0,0,0,'XYZ');
 // 角度はすべて「床に対する傾き」。上の部位では、下の部位の傾きを差し引く
 const ry=lim(f('ry'),25)*R,cy=lim(f('cy'),25)*R;const px=p.ti!=null?lim(f('ti'),16):lo*.5;b.pelvis.rotation.set(px*R,ry,pz*R,'YXZ');b.lspine.rotation.set((T-ky*.35-px-lo*.3)*R,(cy-ry)*.5,(lz-pz)*R);b.chest.rotation.set((ky*.35+lo*.3+ky*.5)*R,(cy-ry)*.5,(sz-lz)*R);
 b.neck.rotation.set((H-T-ky*.5)*R,-cy*.5,(hz-sz)*.45*R);b.head.rotation.set(-H*R,-cy*.5,(hz-sz)*.55*R);
 for(const [S,s] of [['L',1],['R',-1]]){
  const kn=lim(f('kn'),16),ox=lim(f('ox'),12);
  b['cl'+S].rotation.set(0,-s*(p.rd?9:0)*k*R,0);
  b['ua'+S].rotation.set((-(T+ky*.5)+(p.rd?4:0))*R,0,(-s*8.5-sz)*R);b['fa'+S].rotation.set(0,0,s*-2*R);
  b['th'+S].rotation.set((L-px-kn*.5)*R,-ry,(s*(ox*.8)-pz)*R);b['sh'+S].rotation.set(kn*R,0,-s*ox*1.6*R);b['ft'+S].rotation.set((-L-kn*.5)*R,0,s*ox*.8*R);
 }
 b.pelvis.position.copy(b.pelvis.userData.p);if(arm)arm(b);ground(o);
}
const _a=new Vector3(),_b=new Vector3();
function ground(o){
 const b=o.by;o.mesh.position.set(0,0,0);o.mesh.updateMatrixWorld(true);b.ftL.getWorldPosition(_a);b.ftR.getWorldPosition(_b);const y=Math.min(_a.y,_b.y)-o.J.ftL[1];
 b.pelvis.position.x-=(_a.x+_b.x)/2;b.pelvis.position.y-=y;b.pelvis.position.z-=(_a.z+_b.z)/2-o.J.ftL[2];o.mesh.updateMatrixWorld(true);
}
/* 皮膚の色：かたくなりやすい所（赤）・弱くなりやすい所（黄） */
function paint(o,red,yel,sel){
 const a=o.mesh.geometry.attributes.color,h=o.B.h,n=h.regions.length,rg=o.B.rg,c=new Color(),r=new Color('#E4483F'),y=new Color('#F3A81C'),ri=red.map(k=>h.regions.indexOf(k)),yi=yel.map(k=>h.regions.indexOf(k)),si=sel?h.regions.indexOf(sel):-1;
 for(let i=0;i<h.n;i++){let R=0,Y=0;for(const k of ri)R=Math.max(R,rg[i*n+k]*(si<0||si===k?1:.35));for(const k of yi)Y=Math.max(Y,rg[i*n+k]*(si<0||si===k?1:.35));c.copy(o.base);if(Y)c.lerp(y,Y/255*.95);if(R)c.lerp(r,R/255*.95);c.toArray(a.array,i*3)}
 a.needsUpdate=true;
}
function stage(el,{grid}={}){
 const re=new WebGLRenderer({antialias:true,alpha:true,stencil:true,preserveDrawingBuffer:true});re.setPixelRatio(Math.min(devicePixelRatio||1,2));re.outputColorSpace=SRGBColorSpace;el.appendChild(re.domElement);
 const sc=new Scene(),cam=new PerspectiveCamera(24,1,.1,30);sc.add(new HemisphereLight('#FFFFFF','#6F8299',1.5));const k=new DirectionalLight('#FFFFFF',2.3);k.position.set(1.6,3,2.6);sc.add(k);const rim=new DirectionalLight('#CFE6F2',.9);rim.position.set(-2.4,2,-2.6);sc.add(rim);const fl=new DirectionalLight('#FFFFFF',.5);fl.position.set(-2,.6,2);sc.add(fl);
 if(grid){const g=new GridHelper(2.4,12,'#3B5273','#2A3E5C');g.material.transparent=true;g.material.opacity=.55;sc.add(g)}
 const fit=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;re.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};const ro=new ResizeObserver(fit);ro.observe(el);fit();
 let seen=true,alive=true;const io=new IntersectionObserver(e=>{seen=e[0].isIntersecting});io.observe(el);
 return {re,sc,cam,fit,run(f){let last=0;(function loop(t){if(!alive)return;if(!el.isConnected){alive=false;ro.disconnect();io.disconnect();re.dispose();re.forceContextLoss();return}if(seen)f(Math.min(.05,((t||0)-last)/1000));last=t||0;requestAnimationFrame(loop)})()}};
}
/* 今の姿勢（理想の姿勢を重ねられる） */
export async function viewer(el,{m,face=1,red=[],yel=[]}){
 const B=await loadBody(),s=stage(el,{grid:1}),o=make(B),g=make(B,{ghost:1});s.sc.add(o.mesh,g.mesh);
 const pl=new Line(new BufferGeometry().setFromPoints([new Vector3(0,0,.036),new Vector3(0,1.86,.036)]),new LineDashedMaterial({color:'#19C3CF',dashSize:.03,gapSize:.018,transparent:true,opacity:.95}));pl.computeLineDistances();pl.renderOrder=3;s.sc.add(pl);
 const ct=new OrbitControls(s.cam,s.re.domElement);ct.enablePan=false;ct.enableDamping=true;ct.dampingFactor=.09;ct.minDistance=2.6;ct.maxDistance=6.5;ct.minPolarAngle=.5;ct.maxPolarAngle=1.7;ct.target.set(0,.87,0);
 const V={angle:[-2.1*face,1.35,3.75],front:[0,1.05,4.35],side:[-4.35*face,1.05,0],back:[0,1.05,-4.35]};let to=null,k=1,gh=true;const p=poseOf(m);
 const set=()=>{apply(o,p,k);apply(g,IDEAL)};set();paint(o,red,yel);
 const view=(n,now)=>{const v=new Vector3(...V[n]);if(now){s.cam.position.copy(v)}else to=v};view('angle',true);ct.update();
 ct.addEventListener('start',()=>{to=null});
 s.run(()=>{if(to){// 体のまわりを回って移動する
   const a=Math.atan2(s.cam.position.x,s.cam.position.z),b=Math.atan2(to.x,to.z);let d=b-a;d=Math.atan2(Math.sin(d),Math.cos(d));const r=Math.hypot(s.cam.position.x,s.cam.position.z),R2=Math.hypot(to.x,to.z),na=a+d*.14,nr=r+(R2-r)*.14;s.cam.position.set(Math.sin(na)*nr,s.cam.position.y+(to.y-s.cam.position.y)*.14,Math.cos(na)*nr);if(Math.abs(d)<.004)to=null}
  o.pel&&o.pel.sync();ct.update();s.re.render(s.sc,s.cam)});
 return {view,async pelvis(on){(await addPelvis(o,s.sc)).show(on);g.mesh.visible=on?false:gh},ghost(on){gh=on;g.mesh.visible=on&&!(o.pel&&o.pel.G.visible)},strong(x){k=x;set()},sel(r){paint(o,red,yel,r)},shot(){s.re.render(s.sc,s.cam);return s.re.domElement.toDataURL('image/png')}};
}
/* ---- 歩き方 ---- */
const _q=new Quaternion(),_v=new Vector3(),_x=new Vector3(),_y=new Vector3(),_z=new Vector3(),_m=new Matrix4(),X=new Vector3(1,0,0),E=(x,y,z)=>new Quaternion().setFromEuler(new Euler(x*R,y*R,z*R,'YXZ'));
/* 線の向きから、横軸をなるべく左右に保った向きを作る */
const along=v=>{_y.copy(v).negate().normalize();_x.copy(X).addScaledVector(_y,-X.dot(_y)).normalize();_z.crossVectors(_x,_y);return new Quaternion().setFromRotationMatrix(_m.makeBasis(_x,_y,_z))};
const tri=(a,b,c)=>Math.acos(Math.max(-1,Math.min(1,(a*a+c*c-b*b)/(2*a*c)))); // 辺aとcの間の角
function legs(o){if(o.leg)return o.leg;const J=o.J,v=n=>new Vector3(...J[n]),r={};for(const S of ['L','R']){const h=v('th'+S),k=v('sh'+S),a=v('ft'+S),lt=h.distanceTo(k),ls=k.distanceTo(a),d=h.distanceTo(a);r[S]={h,lt,ls,b0:tri(lt,ls,d),c0:tri(ls,lt,d),F0:along(a.clone().sub(h)).invert()}}const l=r.L;r.G={lt:l.lt,ls:l.ls,leg:l.lt+l.ls,ay:J.ftL[1]-.0026,heel:-.046,ball:.078,toe:.125,hipY:J.thL[1],fz:0};return o.leg=r}
function applyGait(o,ph,st){
 const b=o.by,J=o.J,Lg=legs(o),g=gaitAt(ph,st,Lg.G),set=(n,w,p)=>{b[n].quaternion.copy(p).invert().multiply(w);return w},T=st.T-o.rest.T,H=st.H-o.rest.H;
 const P=E(g.tilt,g.rot,g.obl);b.pelvis.quaternion.copy(P);b.pelvis.position.set(g.x,g.y+J.pelvis[1]-J.thL[1],g.z+J.pelvis[2]-J.thL[2]);
 const S1=set('lspine',E(T-st.ky*.35-st.lo*.3,(g.rot*.35+g.chestYaw*.35),st.lz+g.obl*.25),P),C=set('chest',E(T+st.ky*.5,g.chestYaw,st.sz-g.x*40),S1),N=set('neck',E(H,g.chestYaw*.3,st.hz*.5),C);set('head',E(st.head,0,st.hz),N);
 for(const [S,s] of [['L',1],['R',-1]]){
  const l=g.legs[S],q=Lg[S];_v.copy(q.h).sub(_a.set(...J.pelvis)).applyQuaternion(P).add(b.pelvis.position);const A=_b.set(l.x,l.y,l.z).sub(_v),d=Math.min(A.length(),(q.lt+q.ls)*.9997),F=along(A);
  const rot=a=>F.clone().multiply(_q.setFromAxisAngle(X,a)).multiply(q.F0),th=set('th'+S,rot(q.b0-tri(q.lt,q.ls,d)),P),sh=set('sh'+S,rot(tri(q.ls,q.lt,d)-q.c0),th);set('ft'+S,E(-l.pitch,0,0),sh);b['to'+S].rotation.set(-l.toe*R,0,0);
  b['cl'+S].rotation.set(0,0,0);const U=set('ua'+S,E(-g.arms[S]*1+T*.4,g.chestYaw*.5,-s*7),C);b['fa'+S].quaternion.copy(E(-g.elb[S],-s*8,s*-3));
 }
 return g;
}
/* 足あと */
function footShape(){const s=new Shape();s.moveTo(-.022,-.035);s.bezierCurveTo(-.026,-.062,.022,-.062,.02,-.035);s.bezierCurveTo(.018,0,.024,.03,.034,.062);s.bezierCurveTo(.042,.10,.022,.135,-.006,.138);s.bezierCurveTo(-.034,.136,-.04,.10,-.034,.06);s.bezierCurveTo(-.028,.03,-.02,0,-.022,-.035);return s}
/* 歩く人：mode＝ideal（理想）／now（今の姿勢）／both（並べる） */
export async function walker(el,{m,lv={},mode='ideal',view='side',pelvis=true,onFrame}={}){
 const B=await loadBody(),s=stage(el),W={ideal:{o:make(B,{color:'#8FD9DF'}),st:NORMAL,c:'#8FD9DF'},now:{o:make(B),st:styleOf(poseOf(m),lv),c:'#CBD3DD'}},fg=new ShapeGeometry(footShape(),8);fg.rotateX(Math.PI/2);
 for(const w of Object.values(W)){w.g=new Group();w.g.add(w.o.mesh);w.f=[];for(const S of ['L','R'])for(let j=0;j<4;j++){const p=new Mesh(fg,new MeshBasicMaterial({color:S==='R'?'#19C3CF':'#6F88AB',transparent:true,side:DoubleSide,depthWrite:false}));p.scale.x=S==='R'?-1:1;p.userData={S,j};p.position.y=.002;w.g.add(p);w.f.push(p)}
  w.t=[];for(let j=0;j<9;j++){const l=new Mesh(new PlaneGeometry(.5,.006),new MeshBasicMaterial({color:'#8FB0D6',transparent:true,depthWrite:false}));l.rotation.x=-Math.PI/2;w.g.add(l);w.t.push(l)}
  const sh=new Mesh(new CircleGeometry(.24,40),new MeshBasicMaterial({color:'#0B1626',transparent:true,opacity:.4,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.scale.y=1.7;sh.position.y=.001;w.sh=sh;w.g.add(sh);s.sc.add(w.g)}
 const ct=new OrbitControls(s.cam,s.re.domElement);ct.enablePan=false;ct.enableZoom=false;ct.enableDamping=true;ct.dampingFactor=.09;ct.minPolarAngle=.01;ct.maxPolarAngle=1.62;s.re.domElement.style.touchAction='pan-y';
 let ph=.02,play=!matchMedia('(prefers-reduced-motion: reduce)').matches,sp=1,near=false,go=null;
 const DIR={side:[-1,.045,0],front:[0,.06,1],back:[0,.06,-1],top:[0,1,-.012],angle:[-.72,.2,.72]};
 const lay=()=>{const as=s.cam.aspect,bo=mode==='both',t=Math.tan(12*R),dep=view==='side';W.ideal.g.visible=mode!=='now';W.now.g.visible=mode!=='ideal';
  // 並べるときの間隔と、画面に入る距離
  const gap=bo?(dep?Math.max(.42,Math.min(.72,.5*as)):.36):0,sg=view==='front'?-1:1;W.now.g.position.set(dep?0:sg*gap,0,dep?-gap:0);W.ideal.g.position.set(dep?0:-sg*gap,0,dep?gap:0);if(!bo){W.now.g.position.set(0,0,0);W.ideal.g.position.set(0,0,0)}
  const hw=(near?.36:dep||view==='angle'?.62:view==='top'?.42:.36)+gap,hh=near?.34:view==='top'?.62:.97,D=Math.max(hh/t,hw/(t*as)),d=DIR[view],n=Math.hypot(...d);ct.target.set(0,near?.97:view==='top'?.8:.88,0);return new Vector3(d[0]/n*D,d[1]/n*D+ct.target.y,d[2]/n*D)};
 const move=now=>{const p=lay();if(now||view==='top'||s.cam.position.y>3){s.cam.position.copy(p);go=null}else go=p;ct.update()};move(true);ct.addEventListener('start',()=>{go=null});
 let as0=0;
 const put=w=>{const g=applyGait(w.o,ph,w.st),S=g.S;for(const p of w.f){const l=g.legs[p.userData.S],z=l.base-S*p.userData.j+.0122;p.position.x=(p.userData.S==='L'?1:-1)*w.st.wide;p.position.z=z;p.material.opacity=Math.max(0,.95-Math.max(0,-z)*.62)*(p.userData.S==='R'?1:.8);p.visible=z>-1.5}
  const st=.25,o=((S*ph)%st+st)%st;w.t.forEach((l,j)=>{const z=.9-j*st-o;l.position.set(0,.001,z);l.material.opacity=.26*Math.max(0,1-Math.abs(z)/1.1)});w.sh.position.set(g.x*.6,.001,0);w.o.mesh.updateMatrixWorld(true);if(w.o.pel)w.o.pel.sync();return g};
 const pel=async on=>{pelvis=on;for(const w of Object.values(W)){const p=await addPelvis(w.o,s.sc);p.show(on);p.w=w}};if(pelvis)await pel(true).catch(()=>{});
 s.run(d=>{
  if(s.cam.aspect!==as0){as0=s.cam.aspect;move(true)}
  if(play)ph=(ph+d*.92*sp)%1;let g=null;for(const k of ['ideal','now'])if(W[k].g.visible){const q=put(W[k]);if(k===(mode==='now'?'now':'ideal'))g=q}for(const w of Object.values(W))if(w.o.pel)w.o.pel.N.visible=pelvis&&w.g.visible;
  if(go){const c=s.cam.position,t=ct.target,a=Math.atan2(c.x,c.z),b=Math.atan2(go.x,go.z);let e=Math.atan2(Math.sin(b-a),Math.cos(b-a));const r=Math.hypot(c.x,c.z),r2=Math.hypot(go.x,go.z),k=.16,na=a+e*k,nr=r+(r2-r)*k;c.set(Math.sin(na)*nr,c.y+(go.y-c.y)*k,Math.cos(na)*nr);if(Math.abs(e)<.004&&Math.abs(r2-r)<.01)go=null}
  ct.update();s.re.render(s.sc,s.cam);onFrame&&onFrame({ph:(ph+.5)%1,rot:-g.rot,obl:g.obl,tilt:g.tilt,play});
 });
 return {mode(x){mode=x;move()},view(x){const t=view==='top'||x==='top';view=x;move(t)},near(x){near=x;move(true)},pelvis:pel,play(x){play=x==null?!play:x;return play},seek(q){ph=(q+.5)%1},speed(x){sp=x},get playing(){return play}};
}
