// 災害の導入演出：発災 → 災害対策本部 → 庁舎屋上のドローンポート → 協定先へ出動要請 → 現場
import {THREE,V3,D,clamp,lerp,sst,Batch,box,mat4,canvasTex,U,Q,rockGeo,hash} from './engine.js';
import {human} from './people.js';
import {house,car,makeDrone,cyl,sph,rbox,std} from './props.js';
const {PI,sin,cos,abs,min,max,hypot,atan2,exp,floor}=Math;

/** 土砂の先端(U.front)を境に、崩れる前／後のものを出し分ける材質 */
export function clipMats(m,sign){const o={};for(const k in m){const c=o[k]=m[k].clone();c.onBeforeCompile=s=>{s.uniforms.uF=U.front;s.uniforms.uD=U.fd;s.uniforms.uS={value:sign};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vCx;').replace('#include <begin_vertex>','#include <begin_vertex>\nvCx=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vCx;uniform float uF,uS;uniform vec2 uD;').replace('#include <clipping_planes_fragment>','if(uS*(dot(vCx.xz,uD)+4.*sin(dot(vCx.xz,vec2(uD.y,uD.x))*.35)-uF)<0.)discard;\n#include <clipping_planes_fragment>')}}return o}

const sign=(t,w,h,bg,fg,px)=>new THREE.MeshStandardMaterial({map:canvasTex(w,h,x=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=fg;x.font=`900 ${px}px "Zen Kaku Gothic New","Hiragino Sans",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(t,w/2,h/2+px*.04)},{rep:false}),roughness:.6});

/** 市役所。屋上にドローンポート。x,zは中心、河川側(-x)が正面 */
export function cityHall(S,b,m,x,z,y,lit,o={}){
  const W=13,L=30,F=4,H=F*3.6+.4,a=(k,g,l,c)=>b.add(m[k],g,mat4(x,y,z).multiply(l),c);
  a('conc',box(W+8,.18,L+8),mat4(-1,.02,0),0xb9b6ae);a('stuc',box(W,H,L),mat4(0,H/2,0),0xe9e6de);
  for(let f=0;f<F;f++){const yy=1.95+f*3.6;for(const s of[-1,1]){a('glass',box(.06,1.75,L-2.4),mat4(s*(W/2+.01),yy,0));for(let i=0;i<=16;i++)a('alu',box(.12,1.8,.08),mat4(s*(W/2+.05),yy,-L/2+1.2+i*(L-2.4)/16),0x7d8488);a('conc',box(.5,.14,L+.2),mat4(s*(W/2+.2),yy+1.05,0),0xd8d5cc);if(lit)for(let i=0;i<16;i++)if(hash(i+s,f*3)<.62)a('lit',box(.03,1.6,(L-2.4)/16-.12),mat4(s*(W/2+.06),yy,-L/2+1.2+(i+.5)*(L-2.4)/16),0xfff0d0)}for(const s of[-1,1])for(let i=0;i<4;i++)a('glass',box(1.8,1.6,.06),mat4(-4.5+i*3,yy,s*(L/2+.01)))}
  a('conc',box(4.4,.3,8),mat4(-W/2-2,3.5,0),0xdedbd3);for(const s of[-1,1])a('conc',box(.45,3.4,.45),mat4(-W/2-3.8,1.7,s*3.5),0xdedbd3);a('glass',box(.08,2.7,5),mat4(-W/2-.06,1.45,0));
  for(const[px,pz,w,d]of[[0,-L/2,W,.3],[0,L/2,W,.3],[-W/2,0,.3,L],[W/2,0,.3,L]])a('conc',box(w,1.1,d),mat4(px,H+.5,pz),0xdedbd3);a('conc',box(W-.4,.06,L-.4),mat4(0,H+.02,0),0x8f9690);
  a('stuc',box(5,3,5.5),mat4(2.6,H+1.5,10),0xe0ddd4);a('metal',box(1.8,1.4,3),mat4(3.6,H+.75,-11),0xc9cfce);a('metal',box(1.8,1.4,2),mat4(3.6,H+.75,-7.4),0xc9cfce);a('alu',cyl(.05,.09,9,10),mat4(4,H+7.4,10),0xc8332a);for(let i=0;i<3;i++)a('alu',cyl(.55,.55,.08,20),mat4(4.3,H+5+i*1.6,10,0,0,PI/2),0xe8e8e4);
  for(let i=0;i<3;i++)a('alu',cyl(.04,.06,8,10),mat4(-W/2-6.5,4,-6+i*1.6),0xd9dcdc);
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(6.4,1.5),sign(o.sign||'市役所',512,120,'#e9e6de','#2c3438',92));pl.position.set(x-W/2-.06,y+H-.95+.0,z-9);pl.rotation.y=-PI/2;S.scene.add(pl);
  for(const[cx,cz,c,k]of[[-10,10,0xf0f0ee,'box'],[-10,13,0x2a4f86,'sedan'],[-10,-12.5,0xc8261a,'box']])car(b,m,mat4(x+cx,y+.12,z+cz,0,PI/2),c,k);
  S.col.push({x,z,w:W/2+.4,d:L/2+.4,a:y-2,b:y+H+1.1});
  if(o.cross){for(const[w,h]of[[2.4,.7],[.7,2.4]])b.add(m.lit,box(.1,h,w),mat4(x-W/2-.1,y+H-1.6,z+8),new THREE.Color(1.6,.12,.1))}if(!o.port)return H;
  // ポート
  const P=S.port={x:x-2,y:y+H+.1,z:z-1,doors:[]};const g=new THREE.Group();g.position.set(P.x,P.y,P.z);S.scene.add(g);
  const B2=new Batch(),mm=m;B2.add(mm.conc,box(3.4,.22,3.4),mat4(0,.11,0),0xc9c6bd);B2.add(mm.line,new THREE.RingGeometry(1.32,1.45,48).rotateX(-PI/2),mat4(0,.235,0),0xe8662a);B2.add(mm.paint,rbox(1.7,.62,1.5,.09,4),mat4(0,.55,0),0xe9ebea);B2.add(mm.rub,box(1.36,.03,1.16),mat4(0,.865,0),0x1c2022);B2.add(mm.paint,rbox(.5,.95,.9,.06,3),mat4(1.25,.7,0),0xdfe2e1);B2.add(mm.alu,cyl(.025,.03,2.6,10),mat4(1.35,1.9,.5),0xd0d4d4);B2.add(mm.alu,sph(.09),mat4(1.35,3.2,.5),0xffffff);for(let i=0;i<3;i++)B2.add(mm.rub,sph(.05,10,8),mat4(1.35+.18*cos(i*2.1),2.9,.5+.18*sin(i*2.1)),0x222222);B2.flush(g);
  for(const s of[-1,1]){const h=new THREE.Group();h.position.set(s*.85,.87,0);const o=new THREE.Mesh(rbox(.85,.09,1.5,.04,3),std(0xf4f5f4,.35,.05));o.position.set(-s*.425,.05,0);o.castShadow=true;h.add(o);g.add(h);P.doors.push([h,s])}
  P.lamp=new THREE.Mesh(sph(.07,12,10),new THREE.MeshBasicMaterial({color:0x226633}));P.lamp.position.set(1.25,1.24,0);g.add(P.lamp);
  P.drone=makeDrone();P.drone.scale.setScalar(1.5);P.drone.position.set(P.x,P.y+1.02,P.z);S.scene.add(P.drone);return H}

/* 災害対策本部の部屋。別の場面として描く */
function room(S,m0){const T0=k=>{const[h,m]=S.V.clock,t=h*60+m+k;return`${floor(t/60)%24}:${String(t%60).padStart(2,'0')}`};
  const I={scene:new THREE.Scene(),dir:new V3(.2,1,.3).normalize(),fog:{beta:0,h:100,gain:1},sk:S.sk,exp:1.0,grade:{sat:1.12,con:1.12,tint:[1,1,.98]},upd:[],bloom:.04},sc=I.scene,b=new Batch(),m={};for(const k in m0)m[k]=m0[k].clone();
  sc.environment=S.sk.env.texture;sc.environmentIntensity=S.night?.5:.28;const a=(k,g,l,c)=>b.add(m[k],g,l,c);
  a('stuc',box(14,.1,11),mat4(0,-.05,0),0x9a9c9a);a('stuc',box(14,3.1,.1),mat4(0,1.5,-5),0xe8e6df);for(const s of[-1,1])a('stuc',box(.1,3.1,11),mat4(s*7,1.5,0),0xe2e0d8);a('stuc',box(14,3.1,.1),mat4(0,1.5,5.5),0xe2e0d8);a('stuc',box(14,.1,11),mat4(0,3,0),0xf1f0ec);
  for(let i=-2;i<=2;i++)for(const z of[-2.6,.6,3.6])b.add(m.lit,box(1.3,.02,.3),mat4(i*2.6,2.94,z),new THREE.Color(5,5.2,5));
  for(const[z,n]of[[-1.7,4],[.7,4],[3,4]])for(let i=0;i<n;i++){const x=-3.9+i*2.6;a('wood',box(2.4,.04,.8),mat4(x,.72,z),0xf3ead8);for(const s of[-1,1])a('alu',box(.05,.7,.7),mat4(x+s*1.1,.36,z),0x9aa0a2);
    a('rub',rbox(.38,.02,.26,.008,1),mat4(x+.3,.75,z),0x24282a);a('lit',box(.36,.23,.006),mat4(x+.3,.88,z-.15,-.25),new THREE.Color(.5,.75,1).multiplyScalar(.9+hash(i,z)*.5));a('rub',rbox(.38,.25,.012,.005,1),mat4(x+.3,.88,z-.158,-.25),0x24282a);a('paint',box(.3,.012,.21),mat4(x-.5,.75,z+.05,0,.2),0xffffff);a('paint',box(.2,.05,.09),mat4(x-.85,.76,z-.1),0x2d3234)}
  a('rub',box(5.3,2.05,.08),mat4(0,1.72,-4.92),0x101314);b.flush(sc);
  const c=document.createElement('canvas');c.width=1024;c.height=394;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const scr=new THREE.Mesh(new THREE.PlaneGeometry(5.1,1.86),new THREE.MeshBasicMaterial({map:t,color:new THREE.Color(1.35,1.35,1.35)}));scr.position.set(0,1.72,-4.87);sc.add(scr);
  const bn=new THREE.Mesh(new THREE.PlaneGeometry(1.0,2.3),sign('',16,16,'#fff','#000',8));bn.material.map=canvasTex(150,345,x=>{x.fillStyle='#fbfaf6';x.fillRect(0,0,150,345);x.strokeStyle='#22282a';x.lineWidth=6;x.strokeRect(8,8,134,329);x.fillStyle='#14181a';x.font='900 46px "Zen Kaku Gothic New","Hiragino Sans",sans-serif';x.textAlign='center';[...'災害対策本部'].forEach((q,i)=>x.fillText(q,75,60+i*52))},{rep:false});bn.position.set(-3.6,1.65,-4.9);sc.add(bn);
  const wb=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1.9),new THREE.MeshStandardMaterial({roughness:.3,map:canvasTex(512,572,x=>{x.fillStyle='#f7f8f7';x.fillRect(0,0,512,572);x.fillStyle='#1d3a7a';x.font='700 30px "Zen Kaku Gothic New",sans-serif';[T0(0)+' '+S.V.hq.split(' ')[0]+' 発生',T0(4)+' 避難指示',T0(8)+' 本部設置','消防・警察へ出動要請','県へ防災ヘリ要請','道路 通行止め多数'].forEach((q,i)=>{x.fillStyle=i%3===2?'#b3261a':'#1d3a7a';x.fillText(q,26,58+i*62)});x.strokeStyle='#b3261a';x.lineWidth=5;x.strokeRect(20,440,470,100);x.fillStyle='#b3261a';x.fillText('孤立世帯 確認中',50,500)},{rep:false})}));wb.position.set(4,1.6,-4.9);sc.add(wb);
  I.ppl=[];const put=(x,z,r,o={})=>{const n=I.ppl.length,q=human({id:o.vest?'staff':['m1','f1','m2','m1'][n%4],tint:o.vest?undefined:[0x8fa6bd,0xe4e6e4,0x5b7388,0xb9c4cc][(n*3)%4],seed:n}),P=o.pose==='sit'?'chair':o.pose==='call'?'phone':'stand';q.g.position.set(x,0,z);q.g.rotation.y=r;sc.add(q.g);q.P=P;q.pose(P,n);q.rotation=q.g.rotation;q.position=q.g.position;I.ppl.push([q,r]);return q};
  put(-1.6,-3.7,.5,{vest:0xd8e23a});put(1.9,-3.6,-.5,{c:[0xd9d6cc,0x30353c,0x6e6a66]});for(const[x,z]of[[-3.6,-1],[-1,-1.05],[1.6,-1],[4.2,-1],[-3.7,1.4],[1.5,1.45],[4.1,1.4]])put(x,z,PI,{pose:'sit'});I.caller=put(-1.0,1.5,PI+.25,{pose:'call',vest:0xe86a1c});put(3.2,3.9,PI-.3);put(-4.6,3.8,PI+.4,{vest:0xd8e23a});
  for(const[x,z,i]of[[-3,1,16],[3,-1,16],[0,-3.4,9]]){const l=new THREE.PointLight(0xfdfcf4,i,14,1.6);l.position.set(x,2.75,z);sc.add(l)}const sp=new THREE.DirectionalLight(0xffffff,.9);sp.position.set(2,6,3);sc.add(sp);
  let last='';I.screen=(st,t2)=>{const bl=floor(t2*2)%2,key=st+bl;if(key===last)return;last=key;const x=c.getContext('2d');x.fillStyle='#0d1417';x.fillRect(0,0,1024,394);x.imageSmoothingEnabled=true;{const mk=S.mk,V=S.V,sx=clamp(100+V.hot[0]/mk-48,0,104),sy=clamp(100+V.hot[1]/mk-34,0,132);x.drawImage(S.map,sx,sy,96,68,0,0,560,394);const ex=(100+V.hot[0]/mk-sx)/96*560,ey=(100+V.hot[1]/mk-sy)/68*394;if(bl||st>1){x.fillStyle='rgba(230,50,20,.38)';x.beginPath();x.ellipse(ex,ey,150,92,0,0,7);x.fill();x.strokeStyle='#ff4a1c';x.lineWidth=5;x.stroke()}}
    const F=(q,X,Y,s,col='#fff',w=900)=>{x.fillStyle=col;x.font=`${w} ${s}px "Zen Kaku Gothic New","Hiragino Sans",sans-serif`;x.fillText(q,X,Y)};F(S.V.hq,590,58,min(46,400/S.V.hq.length*1.02),'#ff6a45');
    const L=st===1?[['消防・警察','出動'],['道路','通行止'],['ドローンポート','発進準備'],['被害の範囲','不明']]:[['消防・警察','活動中'],['防災ヘリ','向かっています'],['ポート機','映像受信中'],['災害協定先',bl?'要請中':'']];L.forEach(([p,q],i)=>{x.fillStyle='#ffffff22';x.fillRect(590,92+i*72,410,62);F(p,606,133+i*72,28,'#dfe7e8',700);x.textAlign='right';F(q,988,133+i*72,28,i===3?'#ffb36a':'#8fe3b4');x.textAlign='left'});t.needsUpdate=true};
  return I}

export const smoke=()=>canvasTex(128,128,x=>{for(let i=0;i<26;i++){const a=hash(i,1)*6.3,r=hash(i,2)*30,X=64+cos(a)*r,Y=64+sin(a)*r,q=x.createRadialGradient(X,Y,0,X,Y,34);q.addColorStop(0,'rgba(255,255,255,.075)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,128,128)}},{rep:false});

export const STAGES=['発災','災害対策本部','屋上ポート','協定先へ要請','現場'];
const CUT=[0,9.6,17.2,29.4,37,44];
export const LEN=CUT[5];
export function setupIntro(S,m,V){
  const X={room:room(S,m)},P=S.port,big=!!V.vc,n=big?520:420,[ux,uz]=V.dir,at=(f,s)=>ux?[ux*f,s]:[s,uz*f],hasF=!V.flat;
  const pos=new Float32Array(n*3),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));const dm=new THREE.PointsMaterial({size:big?84:46,map:smoke(),transparent:true,depthWrite:false,color:S.night?0x15110c:big?0x7f7a74:S.lens?0x5f5648:0x9a8a76,opacity:.5}),dust=new THREE.Points(g,dm);dust.frustumCulled=false;S.scene.add(dust);const ds=Array.from({length:n},()=>({a:9,l:1,x:0,y:-99,z:0,vx:0,vy:0,vz:0}));
  const rk=new THREE.InstancedMesh(rockGeo(3,2),std(big?0x5d5955:0x7d6d5b,.95),46),o=new THREE.Object3D();rk.castShadow=true;rk.frustumCulled=false;S.scene.add(rk);
  // 先端fのまわりに土けむり（噴煙）を出す
  const emit=(f,k,any)=>{for(let i=0;i<k;i++){const q=ds.find(q=>q.a>q.l);if(!q)break;const[x,z]=at(f+(Math.random()-.3)*(big?46:14),lerp(V.span[0],V.span[1],Math.random()));if(!any&&V.slide(x,z)<.2)continue;q.a=0;q.l=2.2+Math.random()*(big?3.4:2);q.x=x;q.z=z;q.y=S.gnd(x,z,1)+3;const v=big?13+Math.random()*10:7+Math.random()*8;q.vx=-ux*v;q.vz=-uz*v;q.vy=(big?5:2)+Math.random()*(big?7:3)}},stepD=dt=>{ds.forEach((q,i)=>{if(q.a<=q.l){q.a+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.vx*=1-dt*.8;q.vz*=1-dt*.8;q.vy*=1-dt*.5}pos[i*3]=q.x;pos[i*3+1]=q.a>q.l?-999:q.y;pos[i*3+2]=q.z});g.attributes.position.needsUpdate=true};
  X.puff=(f,dt)=>{dust.visible=true;dm.opacity=.5;if(f!=null)emit(f,10);stepD(dt)};X.puffOff=()=>{dust.visible=false;for(const q of ds)q.a=9};
  const vis=v=>{dust.visible=v&&hasF;rk.visible=v&&hasF&&!V.quake},set=on=>{S.preG.visible=on;if(S.preF)S.preF.visible=on;S.postG.traverse(q=>{if(q.isMesh)q.castShadow=!on});for(const p of S.ppl)for(const q of[p.main,...p.ex])q.g.visible=!on&&!!q.on;S.crew.forEach(c=>c.g.visible=!on);vis(on);if(!on){U.front.value=-1e3;S.setWater(V.wy[1])}};
  const parkPort=()=>{P.drone.position.set(P.x,P.y+1.02,P.z);P.drone.rotation.set(0,PI/2,0);P.drone.visible=true;for(const[h]of P.doors)h.rotation.z=0;P.drone.disc.forEach(q=>q.visible=false);P.drone.rot.forEach(q=>q.visible=true)};
  set(false);parkPort();
  X.end=()=>{set(false);parkPort()};X.begin=()=>{for(const q of ds)q.a=9;U.fd.value.set(ux,uz);U.front.value=V.F[0];S.setWater(V.wy[0]);set(true)};
  let stage=-1;const spinP=(dt,k)=>P.drone.rot.forEach((r,i)=>{r.rotation.y+=(i%3?1:-1)*dt*60*k;r.visible=k<.4;const q=P.drone.disc[i];q.visible=k>=.4;q.rotation.z+=dt*20;q.material.opacity=1});
  const hx=P.x,hy=P.y,hz=P.z,v=new V3(),tg=new V3();
  X.update=(t,dt,cam)=>{ // カメラを置き、画面に出す情報を返す
    let s=0;while(s<4&&t>=CUT[s+1])s++;const u=t-CUT[s],r={stage:s,inRoom:false,fov:50,focus:null,ext:120,rumble:0,cam:false,call:0,spin:0,first:s!==stage};stage=s;let sh=0;
    if(s===0){const e=V.quake?sst(2.4,4.4,t):sst(2.2,8,t)**1.15,f=lerp(V.F[0],V.F[1],e),h=V.shot(t,u/9.6);if(hasF)U.front.value=f;S.setWater(lerp(V.wy[0],V.wy[1],sst(.6,8.4,t)));r.rumble=V.flat?.12:sst(1.2,3,t)*(1-sst(8,9.6,t));sh=V.flat?0:r.rumble*(V.quake?1.1:.35);cam.position.set(...h.p);cam.position.y=max(cam.position.y,S.gnd(h.p[0],h.p[2],1)+6);tg.set(...h.t);r.fov=52;r.ext=130;r.focus=new V3(...h.f);
      if(hasF&&t>2.2&&t<8.2){if(V.quake)for(let i=0;i<5;i++)emit(lerp(V.F[1],V.F[0]*.4,Math.random()),1,true);emit(f,big?14:9)}
      if(rk.visible){for(let i=0;i<46;i++){const[x,z]=at(f+hash(i,1)*26-9+sin(t*3+i)*1.5,lerp(V.span[0],V.span[1],hash(i,2))),q=V.slide(x,z)>.4&&t>2.3&&t<8.3?.5+hash(i,3)**2*1.8:0;o.position.set(x,S.gnd(x,z,1)+q*.5+abs(sin(t*6+i*2))*q*.8,z);o.rotation.set(i,i*2,t*(4+hash(i,4)*4));o.scale.setScalar(q||.0001);o.updateMatrix();rk.setMatrixAt(i,o.matrix)}rk.instanceMatrix.needsUpdate=true}}
    else if(S.preG.visible&&s>0){set(false)}
    if(dust.visible){stepD(dt);dm.opacity=.5*(1-sst(8.4,9.6,t))}
    if(s===1){r.inRoom=true;X.room.screen(1,t);cam.position.set(lerp(4.6,2.2,sst(0,7.6,u)),lerp(2.1,1.75,u/7.6),lerp(4.9,2.6,sst(0,7.6,u)));tg.set(lerp(-1.4,-.6,u/7.6),1.35,-4.2);r.fov=54}
    if(s===2){const op=sst(.6,2.4,u);for(const[h,e]of P.doors)h.rotation.z=-e*op*2.0;P.lamp.material.color.setRGB(...(floor(t*4)%2?[6,2.4,.2]:[.3,.15,.05]));const k=sst(1.6,3.4,u);r.spin=k;spinP(dt,k);const up=max(0,u-3.4),px=hx-max(0,up-1.6)**2*1.7,py=P.y+1.02+min(26,up**1.8*2.0),pz=hz-max(0,up-1.6)**2*3.0;P.drone.position.set(px,py,pz);P.drone.rotation.set(up>1.6?-.22:0,atan2(hx-20,150+0)*.5+.35,0);
      if(u<6){cam.position.set(hx-4.4+u*.12,hy+2.3+max(0,up)*.25,hz+4.6-u*.1);tg.set(hx+(px-hx)*.7,lerp(hy+.9,py,sst(3.4,4.6,u)*.92),hz+(pz-hz)*.7);r.fov=44;r.ext=30;r.focus=v.set(hx,hy,hz).clone()}
      else if(u<8.4){const q=(u-6)/2.4,x=lerp(38,24,q),z=lerp(104,52,q),y=lerp(46,54,q);P.drone.position.set(x,y,z);P.drone.rotation.set(-.24,.26,0);cam.position.set(x+2.1,y+.75,z+2.7);tg.set(x-1.2,y-.6,z-3);r.fov=54;r.ext=150;r.focus=v.set(x,4,z-30).clone()}
      else{const q=(u-8.4)/3.8;P.drone.visible=false;r.cam=true;const[a,b,c,e]=V.cam3;cam.position.set(...a.map((k,i)=>lerp(k,b[i],q)));tg.set(...c.map((k,i)=>lerp(k,e[i],q)));r.fov=46;r.ext=120;r.focus=new V3(...e)}}
    if(s===3){r.inRoom=true;X.room.screen(3,t);r.call=u<1?0:u<4.2?1:2;cam.position.set(lerp(.55,.15,u/7.6),1.78,lerp(4.3,3.7,u/7.6));tg.set(-.35,1.42,-4.6);r.fov=40}
    if(s===4){parkPort();const q=sst(0,7,u);cam.position.set(lerp(-36.8,-33.1,q),S.ground(-32,70)+lerp(2.3,.62,q),lerp(63,68.1,q));tg.set(lerp(-31.4,-31.9,q),S.ground(-32,70)+lerp(1.0,.3,q),lerp(75,70.4,q));r.fov=50;r.ext=32;r.focus=v.set(-32,2,70).clone();r.ours=true}
    if(S.calm)sh*=.2;if(sh)cam.position.add(v.set((Math.random()-.5)*sh,(Math.random()-.5)*sh,0));cam.up.set(0,1,0);cam.lookAt(tg);
    r.black=max(...CUT.slice(1,5).map(c=>1-min(1,abs(t-c)/.35)),1-min(1,t/.8),sst(LEN-.5,LEN,t),s===2?max(0,1-abs(u-6)/.12,1-abs(u-8.4)/.12):0);X.room.ppl.forEach(([q,ry],i)=>{q.rotation.y=ry+sin(t*.6+i*1.7)*.05;if(r.inRoom)q.pose(q.P,t+i)});r.u=u;return r};
  return X}
