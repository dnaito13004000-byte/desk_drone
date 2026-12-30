// 3Dの人体：1枚の皮膚でつながった体を、測った角度のとおりに動かす
import {WebGLRenderer,Scene,PerspectiveCamera,HemisphereLight,DirectionalLight,Mesh,CircleGeometry,MeshBasicMaterial,MeshStandardMaterial,BufferGeometry,BufferAttribute,Vector3,Bone,Skeleton,SkinnedMesh,Color,Line,LineDashedMaterial,LineSegments,LineBasicMaterial,SRGBColorSpace,GridHelper,Uint16BufferAttribute,DoubleSide,NotEqualStencilFunc,AlwaysStencilFunc,ReplaceStencilOp} from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
const R=Math.PI/180;
let bodyP;
const loadBody=()=>bodyP||(bodyP=fetch(new URL(BODY_URL,document.baseURI)).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>{
 const n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));let o=4+n;
 const q=new Uint16Array(b.slice(o,o+h.n*6));o+=h.n*6;const si=new Uint8Array(b.slice(o,o+h.n*4));o+=h.n*4;const sw=new Uint8Array(b.slice(o,o+h.n*4));o+=h.n*4;const rg=new Uint8Array(b.slice(o,o+h.n*h.regions.length));o+=h.n*h.regions.length;o+=o%2;const ix=new Uint16Array(b.slice(o,o+h.t*6));
 const pos=new Float32Array(h.n*3);for(let i=0;i<h.n*3;i++)pos[i]=h.min[i%3]+(h.max[i%3]-h.min[i%3])*q[i]/65535;
 return {h,pos,si:new Uint16Array(si),sw:Float32Array.from(sw,v=>v/255),rg,ix};
}).catch(e=>{bodyP=null;throw e}));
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
 return {T:v('trunk'),L:m.pelvisS!=null?v('pelvisS')-3.5+1.6:1.6,H:m.headFwd!=null?Math.atan2(v('headFwd'),cmLen)/R:0,kn:v('kneeS'),hz:-v('head'),sz:-v('shoulder'),pz:-v('pelvis'),lz:-v('center'),ox:(m.knee&&Math.abs(m.knee)>3)?m.knee*1.2:0,ky:Math.max(0,Math.min(14,(v('kyph')-3)*1.4)),lo:Math.max(0,Math.min(12,(v('lord')-3)*1.4)),rd:m.kyph>4||v('trunk')>4||v('headFwd')>2.5?1:0};
}
export const IDEAL={T:0,L:1.6,H:0};
const lim=(x,a)=>Math.max(-a,Math.min(a,x));
function apply(o,p,k=1,arm){
 const b=o.by,r=o.rest,f=n=>(p[n]||0)*k,T=lim(f('T'),32)-r.T,L=lim((p.L-1.6)*k+1.6,18)-r.L,H=lim(f('H'),42)-r.H,ky=f('ky'),lo=f('lo'),lz=lim(f('lz'),12),pz=lim(f('pz'),12),sz=lim(f('sz'),14),hz=lim(f('hz'),18);
 for(const n in b)b[n].rotation.set(0,0,0);
 // 角度はすべて「床に対する傾き」。上の部位では、下の部位の傾きを差し引く
 b.pelvis.rotation.set(lo*.5*R,0,pz*R);b.lspine.rotation.set((T-ky*.35-lo*.5-lo*.3)*R,0,(lz-pz)*R);b.chest.rotation.set((ky*.35+lo*.3+ky*.5)*R,0,(sz-lz)*R);
 b.neck.rotation.set((H-T-ky*.5)*R,0,(hz-sz)*.45*R);b.head.rotation.set(-H*R,0,(hz-sz)*.55*R);
 for(const [S,s] of [['L',1],['R',-1]]){
  const kn=lim(f('kn'),16),ox=lim(f('ox'),12);
  b['cl'+S].rotation.set(0,-s*(p.rd?9:0)*k*R,0);
  b['ua'+S].rotation.set((-(T+ky*.5)+(p.rd?4:0))*R,0,(-s*8.5-sz)*R);b['fa'+S].rotation.set(0,0,s*-2*R);
  b['th'+S].rotation.set((L-lo*.5-kn*.5)*R,0,(s*(ox*.8)-pz)*R);b['sh'+S].rotation.set(kn*R,0,-s*ox*1.6*R);b['ft'+S].rotation.set((-L-kn*.5)*R,0,s*ox*.8*R);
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
 const V={angle:[-2.1*face,1.35,3.75],front:[0,1.05,4.35],side:[-4.35*face,1.05,0],back:[0,1.05,-4.35]};let to=null,k=1;const p=poseOf(m);
 const set=()=>{apply(o,p,k);apply(g,IDEAL)};set();paint(o,red,yel);
 const view=(n,now)=>{const v=new Vector3(...V[n]);if(now){s.cam.position.copy(v)}else to=v};view('angle',true);ct.update();
 ct.addEventListener('start',()=>{to=null});
 s.run(()=>{if(to){// 体のまわりを回って移動する
   const a=Math.atan2(s.cam.position.x,s.cam.position.z),b=Math.atan2(to.x,to.z);let d=b-a;d=Math.atan2(Math.sin(d),Math.cos(d));const r=Math.hypot(s.cam.position.x,s.cam.position.z),R2=Math.hypot(to.x,to.z),na=a+d*.14,nr=r+(R2-r)*.14;s.cam.position.set(Math.sin(na)*nr,s.cam.position.y+(to.y-s.cam.position.y)*.14,Math.cos(na)*nr);if(Math.abs(d)<.004)to=null}
  ct.update();s.re.render(s.sc,s.cam)});
 return {view,ghost(on){g.mesh.visible=on},strong(x){k=x;set()},sel(r){paint(o,red,yel,r)},shot(){s.re.render(s.sc,s.cam);return s.re.domElement.toDataURL('image/png')}};
}
/* 歩き方：今の姿勢のまま／まっすぐな姿勢 */
export async function walker(el,{m}){
 const B=await loadBody(),s=stage(el),a=make(B),b=make(B,{color:'#8FD9DF'});a.mesh.userData.z=.62;b.mesh.userData.z=-.62;const w=[],P=poseOf(m);
 for(const o of [a,b]){const h=new Mesh(new CircleGeometry(.36,40),new MeshBasicMaterial({color:'#0B1626',transparent:true,opacity:.35}));h.rotation.x=-Math.PI/2;h.position.z=o.mesh.userData.z;w.push(h);s.sc.add(h);s.sc.add(o.mesh)}
 let ph=0,play=!matchMedia('(prefers-reduced-motion: reduce)').matches;
 const step=(o,p)=>{apply(o,p,1,k=>{for(const [S,q] of [['L',ph],['R',ph+Math.PI]]){k['th'+S].rotation.x+=-.4*Math.sin(q);k['sh'+S].rotation.x+=.85*Math.pow(Math.max(0,Math.cos(q-.45)),1.7);k['ft'+S].rotation.x+=.16*Math.sin(q);k['ua'+S].rotation.x+=.36*Math.sin(q);k['fa'+S].rotation.x+=-.22}k.chest.rotation.y+=.07*Math.sin(ph)});o.mesh.position.z=o.mesh.userData.z};
 s.run(d=>{const as=s.cam.aspect,Z=Math.max(.36,Math.min(.62,.5*as)),q=Math.max(4.6,(Z+.6)/(Math.tan(12*R)*as));a.mesh.userData.z=Z;b.mesh.userData.z=-Z;w[0].position.z=Z;w[1].position.z=-Z;s.cam.position.set(q,1.05,0);s.cam.lookAt(0,.86,0);if(play)ph+=d*5.2;step(a,P);step(b,IDEAL);s.re.render(s.sc,s.cam)});
 return {toggle(){play=!play;return play}};
}
