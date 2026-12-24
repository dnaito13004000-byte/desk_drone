// ==== 2026-12-24 対戦開始のカメラ演出：立体の会場「月夜の神殿」====
// 会場の光は tools/venue で先に計算して絵に焼いてあるので、スマホでは絵を貼った立体を動かすだけ。
// 最後は真上からの視点で、いまの2D盤面にぴったり重なって入れ替わる。盤面・ルールには触らない。
// 3D演出OFF・軽量化モード・準備が間に合わないとき・3Dに対応しない端末では、今までの開幕演出のまま。
(function(){
const D='art/venue/',Q='?v=1',TW=5.887,TL=10;let geo=null,ready=null,K=null,set=null;
const V3=window.V3={T:7.0,ok:()=>!!(window.G3&&G3.can()&&typeof DecompressionStream==='function')};
// 通信だけ先に済ませる（アプリを開いたとき、裏で）
V3.fetch=()=>{if(V3.ok())['a.webp','b.webp','c.webp','sky.webp','geo.bin'].forEach(f=>fetch(D+f+Q).then(r=>r.blob()).catch(()=>0))};
async function data(){let r=await fetch(D+'geo.bin'+Q),b=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),n=new Uint32Array(b,0,1)[0],h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o=4+n;return {h,b,o}}
// 対戦の直前：会場を組み立て、画像を描画装置へ渡しておく（演出の頭で引っかからないように）
V3.prep=()=>{if(!V3.ok())return Promise.resolve(false);if(set)return Promise.resolve(true);return ready||(ready=(async()=>{
 await G3.load();K=G3.kit();if(!K.T)return false;let T=K.T,R=K.renderer();K=G3.kit();
 let L=(f,srgb=true)=>new Promise((y,n)=>new T.TextureLoader().load(f,t=>{if(srgb)t.colorSpace=T.SRGBColorSpace;y(t)},undefined,n));
 let [g,a,b,c,sky,top]=await Promise.all([geo||data(),L(D+'a.webp'+Q),L(D+'b.webp'+Q),L(D+'c.webp'+Q),L(D+'sky.webp'+Q),L('art/battle-bg.jpg')]);geo=g;
 [a,b,c].forEach(t=>{t.anisotropy=8});top.anisotropy=8;let tx={a,b,c,sky,top};
 let G={};for(const k in g.h.g){let q=g.h.g[k],B=new T.BufferGeometry(),A=(C,x,n,norm)=>new T.BufferAttribute(new C(g.b.slice(g.o+x[0],g.o+x[0]+x[1]*C.BYTES_PER_ELEMENT)),n,norm);
  B.setAttribute('position',A(Uint16Array,q.p,3,true));if(q.u)B.setAttribute('uv',A(Uint16Array,q.u,2,true));if(q.c)B.setAttribute('color',A(Uint8Array,q.c,3,true));B.setIndex(A(Uint32Array,q.i,1));B.boundingSphere=new T.Sphere(new T.Vector3(.5,.5,.5),1);
  G[k]={B,lo:q.lo,s:q.s}}
 for(const t of Object.values(tx)){R.initTexture(t);await new Promise(r=>setTimeout(r,0))}
 set={G,tx,lamps:g.h.lamps};return true})().catch(e=>{console.warn('venue off',e);return false}).finally(()=>{ready=null}))};
function drop(){dropStage();if(!set)return;let s=set;set=null;Object.values(s.tx).forEach(t=>t.dispose());Object.values(s.G).forEach(g=>g.B.dispose())}

// ==== 対戦中の「少し傾いた盤面」====
// 背景は art/battle-bg-3d.webp（この会場を下の F の視点で描いた1枚絵。tools/venue/still.py で作る）。開幕のカメラも同じ視点で止まる
const F={tilt:14*Math.PI/180,d:12.75,tz:-.7,fov:44,yh:.150,K:.105,R:1.1,z0:-6.4,base:-1.7};
F.phi=Math.PI/2-F.tilt-Math.atan((.5-F.yh)*2*Math.tan(F.fov*Math.PI/360));
V3.tilt=()=>{try{return !!(window.G3&&G3.on()&&!isLite()&&!calm())}catch(e){return false}};
V3.bgH=ar=>Math.min(Math.max(ar.height,ar.width*1.6986),ar.height*1.16);   // 背景の高さ。play.css の background-size と同じ式
{const r0=render;render=function(){document.body.classList.toggle('b3d',V3.tilt());return r0.apply(this,arguments)}}
// 会場の奥（卓の向こう側）だけを、丸めて手前に見せる。傾きが浅くても社や木が画面の上に入る
const GL='uniform float bend;vec3 vbend(vec3 w){float d='+F.z0.toFixed(2)+'-w.z;if(d<=0.||bend<=0.)return w;float ph='+F.phi.toFixed(4)+'*bend,k=mix(1.,'+F.K.toFixed(4)+',smoothstep(0.,9.,d)*bend),R='+F.R.toFixed(2)+'/bend,t=min(d/R,ph),e=max(0.,d-R*ph),h=(w.y+'+(-F.base).toFixed(2)+')*k;return vec3(w.x*k,'+F.base.toFixed(2)+'-R*(1.-cos(t))-e*sin(t)+h*cos(t),'+F.z0.toFixed(2)+'-R*sin(t)-e*cos(t)-h*sin(t));}\n';
const vbend=(x,y,z,b)=>{let d=F.z0-z;if(d<=0||b<=0)return [x,y,z,1];let q=Math.max(0,Math.min(1,d/9)),ph=F.phi*b,k=1+(F.K-1)*q*q*(3-2*q)*b,R=F.R/b,t=Math.min(d/R,ph),e=Math.max(0,d-R*ph),h=(y-F.base)*k;return [x*k,F.base-R*(1-Math.cos(t))-e*Math.sin(t)+h*Math.cos(t),F.z0-R*Math.sin(t)-e*Math.cos(t)-h*Math.sin(t),k]};

// 時刻つきの点をなめらかにつなぐ
const track=keys=>{let n=keys.length,dim=keys[0][1].length,m=keys.map((k,i)=>keys[0][1].map((_,d)=>{if(i===0||i===n-1)return 0;let a=keys[i-1],b=keys[i+1];return (b[1][d]-a[1][d])/(b[0]-a[0])}));
 return t=>{let i=0;while(i<n-2&&t>keys[i+1][0])i++;let a=keys[i],b=keys[i+1],h=b[0]-a[0],x=Math.max(0,Math.min(1,(t-a[0])/h)),x2=x*x,x3=x2*x;return a[1].map((p,d)=>(2*x3-3*x2+1)*p+(x3-2*x2+x)*h*m[i][d]+(-2*x3+3*x2)*b[1][d]+(x3-x2)*h*m[i+1][d])}};
const seg=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a))),io=x=>x*x*(3-2*x),out=x=>1-Math.pow(1-x,3);

// 盤面（DOM）の位置を、卓の上の座標に直す道具
function measure(arena){const T=K.T;
 // ---- いまの2D盤面の位置を、卓の上の座標に直す ----
 let ar=arena.getBoundingClientRect(),is=Math.max(ar.width/962,ar.height/1634),U=TL/1634/is,wx=x=>(x-ar.left-ar.width/2)*U,wz=y=>(y-ar.top)*U-TL/2,tilt=V3.tilt(),bh=V3.bgH(ar);
 // 最後のカメラ（傾いた盤面のとき）
 let camF=new T.PerspectiveCamera(F.fov,innerWidth/bh,.1,420),off=[innerWidth/2-(ar.left+ar.width/2),-ar.top];camF.position.set(0,Math.cos(F.tilt)*F.d,F.tz+Math.sin(F.tilt)*F.d);camF.lookAt(0,0,F.tz);camF.updateMatrixWorld();camF.updateProjectionMatrix();
 let at=(x,y)=>{if(!tilt)return {x:wx(x),z:wz(y),u:U};let v=new T.Vector3((x+off[0])/innerWidth*2-1,1-(y+off[1])/bh*2,.5).unproject(camF),o=camF.position,k=-o.y/(v.y-o.y),X=o.x+(v.x-o.x)*k,Z=o.z+(v.z-o.z)*k,dep=o.y*Math.cos(F.tilt)+(o.z-Z)*Math.sin(F.tilt);return {x:X,z:Z,u:dep*2*Math.tan(F.fov*Math.PI/360)/bh}};
 let spot=el=>{let r=el.getBoundingClientRect(),w=el.offsetWidth,h=el.offsetHeight,cs=getComputedStyle(el),m=new DOMMatrixReadOnly(cs.transform),ro=(parseFloat(cs.rotate)||0)*Math.PI/180;let P=at(r.left+r.width/2,r.top+r.height/2);return {x:P.x,z:P.z,w:w*P.u,h:h*P.u,a:-Math.atan2(m.b,m.a)-ro,el}};
 let S=q=>[...document.querySelectorAll('.arena.duel '+q)].map(spot),src=el=>{let i=el.querySelector('img');return i&&(i.getAttribute('src')||'').replace(/^\.\//,'')};
 return {ar,U,wx,wz,tilt,bh,camF,off,at,spot,S,src}}
// 会場と、札を作る道具。開幕で組み立てたものを、対戦中のカメラ演出でもそのまま使う
let stage=null;
function world(backT){const {T,renderer,env,canvasTex,ray,glow,points}=K;
 let s=new T.Scene(),cam=new T.PerspectiveCamera(56,1,.1,420),R=renderer();s.fog=new T.FogExp2(0x0d303c,.0105);
 // ---- 会場 ----
 let bend={value:0},bendM=m=>{let ob=m.onBeforeCompile;m.onBeforeCompile=(q,r)=>{ob&&ob.call(m,q,r);q.uniforms.bend=bend;q.vertexShader=GL+q.vertexShader.replace('#include <project_vertex>','vec4 mvPosition=viewMatrix*vec4(vbend((modelMatrix*vec4(transformed,1.)).xyz),1.);gl_Position=projectionMatrix*mvPosition;')};m.customProgramCacheKey=()=>'vb';return m};
 let basic=o=>new T.MeshBasicMaterial(Object.assign({toneMapped:false},o)),keep=m=>{m.userData.keep=true;return m},mats=[];
 let put=(k,m,mir)=>{let g=set.G[k],o=keep(new T.Mesh(g.B,m));o.position.set(...g.lo);o.scale.set(...g.s);if(mir){o.position.y=-5.4-g.lo[1];o.scale.y=-g.s[1]}o.frustumCulled=false;s.add(o);mats.push(m);return o};
 let mA=basic({map:set.tx.a}),mB=basic({map:set.tx.b}),mC=basic({map:set.tx.c}),mD=basic({vertexColors:true,side:T.DoubleSide});
 [mA,mB,mC,mD].forEach(bendM);
 put('a',mA);put('b',mB);put('c',mC);put('d',mD);put('b',mB,true);put('c',mC,true);put('d',mD,true);   // 水面の映り込みは、上下さかさまの会場
 let dome=new T.Group();{let g=new T.SphereGeometry(300,40,24);g.scale(-1,1,1);let m=new T.Mesh(g,basic({map:set.tx.sky,fog:false,depthWrite:false}));m.rotation.y=-Math.PI/2;m.renderOrder=-5;dome.add(m);s.add(dome)}
 let water=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},bend},vertexShader:GL+'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;p.xyz=vbend(p.xyz);gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:'varying vec3 w;uniform float t;void main(){vec3 v=normalize(cameraPosition-w);float d=length(cameraPosition-w);vec2 p=w.xz;float n=sin(p.x*1.3+t*.9+sin(p.y*.7+t*.4)*1.6)*sin(p.y*1.9-t*.7+sin(p.x*.6)*1.4);float f=pow(1.-clamp(v.y,0.,1.),2.2);float r=smoothstep(.55,.98,n)*(1.-smoothstep(30.,90.,d));vec3 c=vec3(.012,.055,.075)+r*vec3(.16,.26,.27)*(.35+f);gl_FragColor=vec4(c,mix(.93,.42,f)+r*.12);}'});
 {let m=new T.Mesh(new T.RingGeometry(12,290,64,28),water);m.frustumCulled=false;m.rotation.x=-Math.PI/2;m.position.y=-2.7;s.add(m)}
 // ---- 卓：天面はいまの盤面の絵そのもの。上に淡いつや、まわりに金の縁 ----
 let topM=basic({map:set.tx.top,fog:false}),tp=new T.Mesh(new T.PlaneGeometry(TW,TL),topM);tp.rotation.x=-Math.PI/2;s.add(tp);
 let sheen=new T.MeshStandardMaterial({color:0,metalness:0,roughness:.34,envMap:env,envMapIntensity:1.1,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false});
 {let m=new T.Mesh(new T.PlaneGeometry(TW,TL),sheen);m.rotation.x=-Math.PI/2;m.position.y=.002;s.add(m)}
 let gold=new T.MeshStandardMaterial({color:0xe0b45c,metalness:.9,roughness:.3,envMap:env,envMapIntensity:1.6,emissive:0x6b4a18,emissiveIntensity:.35,fog:false});
 {let W=TW+.30,L=TL+.30,sh=new T.Shape([[-W/2,-L/2],[W/2,-L/2],[W/2,L/2],[-W/2,L/2]].map(q=>new T.Vector2(...q))),h=new T.Path([[-TW/2,-TL/2],[-TW/2,TL/2],[TW/2,TL/2],[TW/2,-TL/2]].map(q=>new T.Vector2(...q)));sh.holes.push(h);
  let m=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.06,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:3}),gold);m.rotation.x=-Math.PI/2;m.position.y=-.05;s.add(m)}
 let moon=new T.DirectionalLight(0xbfe0ff,1.5);moon.position.set(-6,12,-6);let warm=new T.DirectionalLight(0xffd9a0,2.2);warm.position.set(5,7,9);s.add(moon,warm,new T.AmbientLight(0x90a8c0,.7));
 // 灯り・月の光の筋・大きな金の輪・舞う葉と光の粒
 let lamps=set.lamps.map(p=>{let g=glow(0xffa040,2.6,.5);g.position.set(...p);g.userData.p=p;g.material.fog=false;s.add(g);return g});
 let shafts=[];for(let i=0;i<4;i++){let m=new T.Mesh(new T.PlaneGeometry(3.4,34),basic({map:ray(),color:0x9fd0e0,transparent:true,opacity:.10,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));m.position.set(3+i*2.6,8,-13+i*2);m.rotation.z=-.42;s.add(m);shafts.push(m)}
 let hoop=[];for(const [r,y,z] of [[11.5,1.5,-12.6],[13.2,.5,-12.9]]){let m=new T.Mesh(new T.TorusGeometry(r,.045,8,120),new T.MeshStandardMaterial({color:0xe2ab45,metalness:1,roughness:.3,envMap:env,envMapIntensity:1.4,emissive:0x8a5a18,emissiveIntensity:.5}));bendM(m.material);m.material.customProgramCacheKey=()=>'vbs';m.frustumCulled=false;m.position.set(0,y,z);s.add(m);hoop.push(m)}
 let N=46,lf=new T.InstancedMesh((()=>{let q=new T.Shape();q.moveTo(-.11,0);q.quadraticCurveTo(-.02,.075,.12,0);q.quadraticCurveTo(-.02,-.075,-.11,0);return new T.ShapeGeometry(q,5)})(),basic({side:T.DoubleSide}),N),ld=[],cc=new T.Color();for(let i=0;i<N;i++){ld.push({x:K.rnd(-11,11),y:K.rnd(-1,11),z:K.rnd(-10,24),v:K.rnd(.5,1.1),p:Math.random()*6});lf.setColorAt(i,cc.set(['#c8641e','#e09030','#a83418','#e6b04a'][i&3]))}lf.frustumCulled=false;s.add(lf);let O=new T.Object3D();
 let dust=points(90,0xffd88a,.085,()=>({x:K.rnd(-6,6),y:K.rnd(-1,6),z:K.rnd(-7,9),v:K.rnd(.1,.45),p:Math.random()*6}));dust.material.fog=false;s.add(dust);

 // ---- カード：角の丸い、厚みのある札 ----
 const rr=(w,h,r)=>{let q=new T.Shape(),x=w/2,y=h/2;q.moveTo(-x+r,-y);q.lineTo(x-r,-y);q.absarc(x-r,-y+r,r,-Math.PI/2,0);q.lineTo(x,y-r);q.absarc(x-r,y-r,r,0,Math.PI/2);q.lineTo(-x+r,y);q.absarc(-x+r,y-r,r,Math.PI/2,Math.PI);q.lineTo(-x,-y+r);q.absarc(-x+r,-y+r,r,Math.PI,Math.PI*1.5);return q};
 const face=(w,h,flip)=>{let g=new T.ShapeGeometry(rr(w,h,w*.05),5),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(flip?-1:1)*p.getX(i)/w+.5,p.getY(i)/h+.5);return g};
 let edge=new T.MeshStandardMaterial({color:0xcfae6a,metalness:.7,roughness:.4,envMap:env,envMapIntensity:1.1,fog:false}),shadowT=canvasTex('v3sh',64,64,g=>{g.filter='blur(6px)';g.fillStyle='#000';g.fillRect(13,13,38,38)});
 // つやと、見る角度で流れる虹の箔
 let plain={value:0};   // 1に近づくほど、2D盤面と同じ「絵そのまま」の色になる
 const skin=(map,foil)=>{let m=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.42,metalness:.42,roughness:.27,envMap:env,envMapIntensity:1.25,fog:false});
  m.onBeforeCompile=q=>{q.uniforms.foil={value:foil};q.uniforms.plain=plain;q.fragmentShader='uniform float foil;uniform float plain;\n'+q.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor.rgb=mix(gl_FragColor.rgb,linearToOutputTexel(texture2D(map,vMapUv)).rgb,plain);').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{vec3 vd=normalize(vViewPosition);float a=dot(normal,vd);float l=dot(diffuseColor.rgb,vec3(.33));float h=vMapUv.x*1.3+vMapUv.y*.8+a*3.2;vec3 rb=.5+.5*cos(6.2832*(h+vec3(0.,.33,.67)));float band=pow(.5+.5*sin(h*7.),6.);totalEmissiveRadiance+=foil*(rb*.22*smoothstep(.15,.8,l)+vec3(1.,.93,.75)*band*.16);}')};return m};
 const card=(w,h,front,foil=.5)=>{let g=new T.Group(),t=Math.max(.02,w*.022),b=new T.Mesh(new T.ExtrudeGeometry(rr(w,h,w*.05),{depth:t,bevelEnabled:false,curveSegments:5}),edge);b.position.z=-t;let f=new T.Mesh(face(w,h),front?skin(front,foil):edge),k=new T.Mesh(face(w,h,true),skin(backT,.25));f.position.z=.002;k.position.z=-t-.002;k.rotation.y=Math.PI;g.add(b,f,k);
  let sd=new T.Mesh(new T.PlaneGeometry(w*1.65,h*1.65),basic({map:shadowT,transparent:true,opacity:0,depthWrite:false,fog:false}));sd.rotation.x=-Math.PI/2;sd.position.y=.006;s.add(g,sd);g.userData={sd,t};return g};
 const flat=new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,0,0)),up=new T.Vector3(0,1,0),q1=new T.Quaternion(),q2=new T.Quaternion(),E=new T.Euler();
 const lie=(o,x,y,z,a=0,flip=0)=>{q2.setFromAxisAngle(up,a);o.quaternion.copy(q2).multiply(flat);if(flip){q1.setFromAxisAngle(new T.Vector3(0,1,0),flip*Math.PI);o.quaternion.multiply(q1)}o.position.set(x,y,z)};
 const shade=(o,op=.6)=>{let d=o.userData.sd,y=Math.max(0,o.position.y);d.visible=o.visible;d.position.x=o.position.x+y*.12;d.position.z=o.position.z+y*.1;d.material.opacity=op/(1+y*.9);d.scale.setScalar(1+y*.16)};
 let spare=card(.1,.1,backT);spare.visible=spare.userData.sd.visible=false;   // 札の描き方を覚えさせておくための、見えない1枚
 s.traverse(o=>{o.userData.keep=true});
 return {s,cam,R,bend,basic,dome,water,topM,sheen,gold,lamps,shafts,hoop,lf,ld,N,O,dust,plain,rr,edge,skin,card,flat,up,q1,q2,E,lie,shade}}
function dropStage(){let w=stage;stage=null;if(w)w.s.traverse(o=>{if(!o.material)return;if(set&&!Object.values(set.G).some(g=>g.B===o.geometry))o.geometry.dispose();(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose())})}

// 札の絵に、数字と効果の文字を書き込む
function faceTex(html,im,w=660,cost=false){const T=K.T;let h=w*991/660,Z=w/660,cv=document.createElement('canvas');cv.width=w;cv.height=h;let g=cv.getContext('2d');g.drawImage(im,0,0,w,h);let d=document.createElement('div');d.innerHTML=html;let tx=q=>{let e=d.querySelector(q);return e?e.innerText||e.textContent:''},F='"Shippori Mincho B1","Hiragino Mincho ProN","Yu Mincho",serif';g.textAlign='center';g.textBaseline='middle';
  let big=(s,x,y=.915)=>{if(!s)return;g.font='900 '+74*Z+'px system-ui,sans-serif';g.lineJoin='round';g.lineWidth=14*Z;g.strokeStyle='#0a0710';g.strokeText(s,x,h*y);g.fillStyle='#fff';g.fillText(s,x,h*y)};big(tx('.gstat.atk .fit'),w*.110);big(tx('.gstat.hp .fit'),w*.890);if(cost){Z*=.8;big(tx('.uc-badge b'),w*.085,.058);Z/=.8}
  g.fillStyle='#fff3d6';g.font='700 '+19*Z+'px '+F;g.fillText(tx('.gb.evo'),w/2,h*.8095,w*.7);
  let e=tx('.gb.eff').replace(/\s+/g,''),W=w*.53,z=28*Z,L;for(;z>13*Z;z--){g.font='700 '+z+'px '+F;L=[''];for(const ch of e){if(g.measureText(L[L.length-1]+ch).width>W)L.push('');L[L.length-1]+=ch}if(L.length*z*1.32<h*.092&&(L.length<2||L[L.length-1].length>2))break}L.forEach((l,i)=>g.fillText(l,w/2,h*.902+(i-(L.length-1)/2)*z*1.32));
  let q=new T.CanvasTexture(cv);q.colorSpace=T.SRGBColorSpace;q.anisotropy=8;return q}

// run：intro.js の進行役（スキップ・後片づけを受け持つ）
V3.play=async function(run,tool){
 if(!set||!V3.ok()){if(ready)ready.then(()=>drop());return false}
 const {T,play,renderer,env,texReady,canvasTex,soft,ray,glow,points}=K;let arena=document.querySelector('.arena.duel');if(!arena)return false;
 let {ar,U,wx,wz,tilt,bh,camF,off,at,S,src}=measure(arena);
 let hero={foe:S('.zone.foe .unit')[0],me:S('.zone.mine .unit')[0]};if(!hero.foe||!hero.me)return false;
 let shr=[...S('.zone.foe .back'),...S('.zone.mine .back')],hand=S('.handrail .spell').map(q=>{let e=q.el,r=parseFloat(e.style.getPropertyValue('--rot')),R0=e.parentNode.getBoundingClientRect();if(isNaN(r))return q;   // 扇の動きの途中でも、止まったあとの位置を使う
  r*=Math.PI/180;let w=e.offsetWidth,h=e.offsetHeight,x=R0.left+(parseFloat(e.style.left)||0)+w/2,b=R0.top+e.offsetTop+h+(parseFloat(e.style.getPropertyValue('--dy'))||0);let P=at(x+Math.sin(r)*h/2,b-Math.cos(r)*h/2);q.x=P.x;q.z=P.z;q.a=-r;return q}),oh=S('.opp .ohand i'),pile={foe:S('.pile-deck.foe')[0]||{x:2.6,z:-1.6,w:.45,h:.68},me:S('.pile-deck.mine')[0]||{x:2.6,z:2,w:.45,h:.68}};
 let backT=await texReady('cards/card_back.webp'),need=[src(hero.foe.el),src(hero.me.el),...hand.map(h=>src(h.el))].map(s=>s?texReady(s):null),tex=await Promise.all(need);
 if(run.done||!set||!tex[0]||!tex[1])return false;

 if(stage)dropStage();let W=stage=world(backT),{s,cam,R,bend,basic,dome,water,sheen,gold,lamps,shafts,hoop,lf,ld,N,O,dust,plain,card,flat,q1,q2,E,lie,shade}=W;
 // 主神の札は大きく映るので、攻撃・体力・効果の文字を絵に書き込む
 const full=(f,t)=>{let q=faceTex(gcard(f.id,f.stage),t.image);own.push(q);return q},htex=(k,t)=>{if(!t)return backT;let q=faceTex(ucard(/^g\d+$/.test(k)?+k.slice(1):k,{}),t.image,440,true);own.push(q);return q};
 // 主神
 let own=[],H=['foe','me'].map((k,i)=>{let q=hero[k],w=q.w*1.0,h=w*991/660,o=card(w,h,full(i?p:c,tex[i]),1);return {o,q,w,h,z:q.z-q.h/2+h/2,k}});
 // 神殿の札
 let shT=canvasTex('v3shrine',96,128,(g,w,h)=>{let l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,'#24387e');l.addColorStop(1,'#101a48');g.fillStyle=l;g.fillRect(0,0,w,h);g.strokeStyle='#d8b05a';g.lineWidth=5;g.strokeRect(4,4,w-8,h-8);g.fillStyle='#e6c274';g.beginPath();g.moveTo(48,34);g.lineTo(74,52);g.lineTo(22,52);g.fill();for(let i=0;i<4;i++)g.fillRect(27+i*12,56,6,24);g.fillRect(22,82,52,6)});
 let SH=shr.map((q,i)=>({o:card(q.w,q.h,shT,.3),q,t0:4.75+(i%Math.max(1,shr.length/2|0))*.09}));
 // 山札
 let PL=['foe','me'].map(k=>{let q=pile[k],g=[];for(let i=0;i<9;i++){let o=card(q.w,q.h,null,0);o.userData.sd.visible=false;g.push(o)}return {q,g}});
 // 手札（自分は表、相手は裏）
 let fly=[];hand.forEach((q,i)=>fly.push({o:card(q.w,q.w*991/660,htex(p.hand[i],tex[2+i]),.6),q,me:1,h:q.w*991/660}));oh.forEach(q=>fly.push({o:card(q.w,q.h,null,0),q,me:0,h:q.h}));
 // 時刻：T0から山札を手前へ出して切る → TR で手札を目の前に開く → TS からカメラが定位置へ、手札は手元へ → TF で定位置
 const T0=4.7,TR=7.2,TS=8.2,TF=9.0;fly.forEach((f,i)=>{f.n=f.me?i:i-hand.length;f.t0=f.me?TR+f.n*.075:TS-.1+f.n*.06;f.o.visible=false});
 let deck=deckMesh(W,backT,36),DC=new T.Vector3(0,1.42,4.95);s.add(deck.m);
 // 着地の光と、立ち上る光の柱
 let ringT=canvasTex('v3ring',128,128,g=>{let r=g.createRadialGradient(64,64,30,64,64,63);r.addColorStop(0,'#fff0');r.addColorStop(.7,'#ffffff');r.addColorStop(1,'#fff0');g.fillStyle=r;g.fillRect(0,0,128,128)});
 let land=H.map(h=>{let m=new T.Mesh(new T.PlaneGeometry(1,1),basic({map:ringT,color:0xffd27a,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false}));m.rotation.x=-Math.PI/2;m.position.set(h.q.x,.02,h.z);let b=new T.Mesh(new T.PlaneGeometry(2.3,9),basic({map:ray(),color:0xffe0a0,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));b.scale.y=-1;s.add(m,b);return {m,b}});

 // ---- カメラ ----
 let vh=innerHeight*U,fv=34,hz=vh/2/Math.tan(fv*Math.PI/360),cx=wx(innerWidth/2),cz=wz(innerHeight/2),fp=camF.position,wide=Math.min(1.25,Math.max(1,.56/(innerWidth/innerHeight)));
 //            時刻   カメラの位置 x y z      見る先 x y z        画角  上向き(0→1で真上からの視点)
 let cm=track([[0,[1.2,2.2,38,-.4,10.5,0,58,0]],[1.15,[.4,1.7,27,0,6.6,0,58,0]],[2.15,[-1.6,3.1,15,0,2.2,0,56,0]],[2.95,[-3.7,2.7,11.2,.35,2.3,0,55,0]],[4.25,[-2.9,3.0,10.8,.25,2.1,0,54,0]],...(tilt?[[5.2,[0,3.1,9,0,1.2,3,52,0]],[TS,[0,2.95,8.75,0,1.2,3,52,0]],[TF,[0,fp.y,fp.z,0,0,F.tz,F.fov,0]],[14,[0,fp.y,fp.z,0,0,F.tz,F.fov,0]]]:[[5.2,[0,3.1,9,0,1.2,3,52,0]],[TS,[0,2.95,8.75,0,1.2,3,52,0]],[TF,[cx,hz,cz+.001,cx,0,cz,fv,1]],[14,[cx,hz,cz+.001,cx,0,cz,fv,1]]])]);
 let look=new T.Vector3(),stand=[{p:[2.95,3.75,-2.4],s:1.85,y:-.42},{p:[-2.05,1.45,3.9],s:1.0,y:-.30}],fired={},once=(k,f)=>{if(!fired[k]){fired[k]=1;try{f()}catch(e){}}};
 let host=document.createElement('div');host.className='v3-host';host.innerHTML='<i class="v3-veil"></i>';tool.layer.prepend(host);run.nodes.push(host);let veil=host.firstChild;
 let lab=document.createElement('div');lab.className='v3-vs';let nm=f=>{let g=GOD_CARDS[f.id],a=(typeof stageOf==='function'&&stageOf(f.id,f.stage)||{}).name||g.name;return a};
 lab.innerHTML='<p class="foe"><small>相手</small><b>'+nm(c)+'</b></p><p class="me"><small>あなた</small><b>'+nm(p)+'</b></p>';host.appendChild(lab);
 // 相手の山札は、その場で小さく切る
 const riffle=(P,o,i,u)=>{let n=P.g.length,m=io(seg(u,0,.1))*(1-io(seg(u,.9,1))),x=P.q.x-1.4*m,z=P.q.z,y=.02+i*.022*(1+m)+m*.4,a=0,w=P.q.w*(1+.5*m);
  for(const [b,c,e] of [[.1,.2,.4],[.4,.5,.7],[.7,.78,.9]]){let sp=io(seg(u,b,c)),d=io(seg(u,c+(e-c)*.72*i/n,c+(e-c)*(.28+.72*i/n))),s=i%2?1:-1,k=sp*(1-d);x+=s*w*.62*k;a+=s*-.2*k;y+=Math.sin(d*Math.PI)*.34*(u>c&&u<e?1:0)+k*.04}
  lie(o,x,y,z,a,1);o.scale.setScalar(1+.5*m)};
 // 自分の山札：画面の前で、反らせて噛み合わせ、アーチにして落とし、ひねって揃える
 const shuffleMe=t=>{let u=t-T0,q=pile.me,on=u>0&&t<TS+.55;deck.m.visible=on;PL[1].g.forEach(o=>o.visible=!on);if(!on)return;
  let L=deck.L,H=deck.th*1.14,n=deck.n,h2=n/2,k=io(seg(u,0,.5)),bk=io(seg(t,TS-.25,TS+.5)),S0=q.h/L,m=k*(1-bk);
  deck.m.position.set(q.x+(DC.x-q.x)*m,.02+(DC.y-.02)*m+Math.sin(k*Math.PI)*.5*(1-bk)-1.2*io(seg(t,TR,TR+.4))*m,q.z+(DC.z-q.z)*m-1.5*io(seg(t,TR,TR+.4))*m);
  deck.m.rotation.set(.42*m,Math.PI/2*(1-m)+Math.sin(k*Math.PI)*.5*(1-bk),0,'YXZ');deck.m.scale.setScalar(S0+(1-S0)*m);
  let sp=io(seg(u,.46,.76)),bd=io(seg(u,.72,.98)),pu=io(seg(u,1.66,1.86)),tw=Math.sin(Math.PI*seg(u,2.24,2.62));
  for(let i=0;i<n;i++){let lf=i%2===0,s=lf?-1:1,j=i>>1,r=out(seg(u,1+.58*i/n,1.1+.58*i/n)),y0=(lf?j:h2+j)*H,y1=j*H,x=s*L*.53*sp,y=y0+(y1-y0)*sp+Math.sin(sp*Math.PI)*(lf?0:.28),b=1.25/L*bd*(1-r),pv=s*L/2;
   if(u>=1){x=s*(L*.53+(L*.36-L*.53)*r);y=y1+(i*H-y1)*r}
   if(u>=1.66){x=s*L*.36*(1-pu);y=i*H;let a=io(seg(u,1.84,2.0))*(1-out(seg(u,2.02+.2*i/n,2.1+.2*i/n)));b=-1.5/L*a;pv=0;if(a>0)y+=(1-Math.cos(1.5/2*a))/(1.5/L*a)}
   deck.put(i,x,y,(lf?-1:1)*.012*(1-pu),((i/n-.5)*2.6)*tw+s*-.10*sp*(1-r)*(u<1.66?1:0),b,pv)}
  deck.done()};
 // 目の前に並べるときの置き場（枚数が多ければ2段）
 let nH=hand.length,cols=nH>3?Math.ceil(nH/2):nH,cw=Math.min(.74,1.95/Math.max(1,cols)),fq=new T.Quaternion().setFromEuler(new T.Euler(-.3,0,0));
 const slot=i=>{let two=nH>3,r=two&&i>=cols?1:0,c=r?i-cols:i,m=r?nH-cols:cols;return new T.Vector3((c-(m-1)/2)*cw*1.08,1.72+(two?(r?-.60:.60)*cw*1.5*1.06:0),5.15+(two?(r?.16:-.16):0))};
 return new Promise(res=>{let fin=false,done=()=>{if(!fin){fin=true;res(!run.done)}};
  play(host,s,cam,(t,dt)=>{
   if(run.done){done();return false}
   let v=cm(t),a=v[7],ve=tilt?io(seg(t,TS,TF-.05)):0;cam.position.set(v[0],v[1],v[2]);cam.up.set(0,1-a,-a).normalize();cam.fov=v[6]*(tilt?1+(wide-1)*(1-ve):a>=1?1:1+(wide-1)*(1-a));if(ve){let fh=innerHeight+(bh-innerHeight)*ve;cam.aspect=innerWidth/fh;cam.setViewOffset(innerWidth,fh,off[0]*ve,off[1]*ve,innerWidth,innerHeight)}cam.updateProjectionMatrix();bend.value=ve;dome.rotation.x=-F.phi*ve;cam.lookAt(look.set(v[3],v[4],v[5]));
   veil.style.opacity=1-seg(t,.05,.55);lab.style.opacity=seg(t,3.0,3.3)*(1-seg(t,4.15,4.4));
   water.uniforms.t.value=t;let end=seg(t,TS,TF-.05);sheen.opacity=1-end*(tilt?.75:1);if(tilt)gold.envMapIntensity=1.6-.85*ve;plain.value=io(seg(t,TS,TF-.05));
   lamps.forEach((g,i)=>{g.material.opacity=(.46+.08*Math.sin(t*7+i*2.3)+.05*Math.sin(t*17+i))*(1-.12*ve);if(ve){let q=vbend(...g.userData.p,ve);g.position.set(q[0],q[1],q[2]);g.scale.setScalar(2.6*(q[3]+(1-q[3])*.06))}});shafts.forEach((m,i)=>m.material.opacity=(.09+.03*Math.sin(t*.8+i))*(1-ve));
   hoop.forEach((m,i)=>m.rotation.z=t*(i?-.05:.07));if(V3.shot&&t>TF){V3.shot({T,R,s,cam,H,SH,PL,fly,land,lf,dust,veil,lab});return true}
   for(let i=0;i<N;i++){let q=ld[i];q.y-=q.v*dt;if(q.y<-1.6)q.y=10;O.position.set(q.x+Math.sin(t*.9+q.p)*.8,q.y,q.z+Math.cos(t*.7+q.p)*.5);O.rotation.set(t*1.7*q.v+q.p,t*1.1+q.p,q.p);O.scale.setScalar(Math.max(.001,1-end*1.6)*seg(cam.position.distanceTo(O.position),1.6,4));O.updateMatrix();lf.setMatrixAt(i,O.matrix)}lf.instanceMatrix.needsUpdate=true;
   dust.step(q=>{q.y+=q.v*dt;q.x+=Math.sin(t+q.p)*.003;if(q.y>6)q.y=-1});dust.material.opacity=.8*(1-end);
   // 主神：伏せた札が光の柱の中で立ち上がり、最後に卓へ下りる
   H.forEach((h,i)=>{let o=h.o,st=stand[i],r0=2.15+i*.28,k=out(seg(t,r0,r0+.75)),dn=io(seg(t,4.2+i*.13,4.95+i*.13));
    let x=h.q.x+(st.p[0]-h.q.x)*k*(1-dn),z=h.z+(st.p[2]-h.z)*k*(1-dn),y=.03+(st.p[1]-.03)*k*(1-dn)+Math.sin(dn*Math.PI)*.9;
    E.set(-Math.PI/2*(1-k),(1-k)*Math.PI+st.y*k+Math.sin(t*1.5+i*2)*.07*k,Math.sin(t*1.1+i)*.02*k,'YXZ');q1.setFromEuler(E);if(k<1){/* 伏せた状態から、ひねりながら起きる */q2.setFromEuler(new T.Euler(-Math.PI/2,Math.PI,0,'XYZ'));q1.copy(q2).slerp(new T.Quaternion().setFromEuler(new T.Euler(0,st.y,0)),k)}
    if(dn>0)q1.slerp(flat,dn);o.quaternion.copy(q1);o.position.set(x,y,z);o.scale.setScalar(1+(st.s-1)*k*(1-dn));shade(o,.7);
    let l=land[i],b=t-(4.95+i*.13);l.b.position.set(x,4.4,z);l.b.rotation.y=Math.atan2(cam.position.x-x,cam.position.z-z);l.b.material.opacity=.55*seg(t,r0-.05,r0+.2)*(1-seg(t,r0+.35,r0+1.1));
    if(b>-.05){once('l'+i,()=>sfx('summon'));l.m.material.opacity=Math.max(0,.9-b*1.7);l.m.scale.setScalar(1.6+Math.max(0,b)*6)}else l.m.material.opacity=0;if(t>r0)once('r'+i,()=>sfx('flip'))});
   // 神殿の札が並ぶ
   SH.forEach(h=>{let k=out(seg(t,h.t0,h.t0+.34));h.o.visible=k>0;lie(h.o,h.q.x,.02+(1-k)*1.6,h.q.z,0);shade(h.o,.5)});
   // 山札：切ってから配る
   PL.forEach((P,j)=>P.g.forEach((o,i)=>{if(!j&&t>4.95){riffle(P,o,i,seg(t,4.95,7.6));return}lie(o,P.q.x,.02+i*.022,P.q.z,0,1)}));shuffleMe(t);
   fly.forEach(f=>{let P=pile[f.me?'me':'foe'];
    if(!f.me){let k=io(seg(t,f.t0,f.t0+.42));f.o.visible=k>0;if(!k){f.o.userData.sd.visible=false;return}lie(f.o,P.x+(f.q.x-P.x)*k,.24+Math.sin(k*Math.PI)*.8-.18*k+(f.n||0)*.012,P.z+(f.q.z-P.z)*k,f.q.a*k,1);f.o.scale.setScalar(P.w/f.q.w+(1-P.w/f.q.w)*k);shade(f.o,.4);return}
    let k=out(seg(t,f.t0,f.t0+.42)),b=io(seg(t,TS-.05+f.n*.04,TS+.58+f.n*.04)),v=slot(f.n),y0=.06+(f.n||0)*.012;f.o.visible=k>0;if(!k){f.o.userData.sd.visible=false;return}
    let px=DC.x+(v.x-DC.x)*k,py=1.0+(v.y-1.0)*k+Math.sin(k*Math.PI)*.35,pz=DC.z+(v.z-DC.z)*k,sc=cw/f.q.w*(.55+.45*k);
    q2.setFromAxisAngle(new T.Vector3(0,1,0),Math.PI*(1-k));q1.copy(fq).multiply(q2);q2.setFromAxisAngle(new T.Vector3(0,0,1),(f.n%2?1:-1)*1.1*(1-k)*(1-k));q1.multiply(q2);
    if(b>0){q2.setFromAxisAngle(W.up,f.q.a).multiply(flat);q1.slerp(q2,b)}
    f.o.quaternion.copy(q1);f.o.position.set(px+(f.q.x-px)*b,py+(y0-py)*b+Math.sin(b*Math.PI)*.25,pz+(f.q.z-pz)*b);f.o.scale.setScalar(sc+(1-sc)*b);if(b>.6)shade(f.o,.4);else f.o.userData.sd.visible=false});
   [.05,.5,1.02,1.2,1.38,1.56,2.02].forEach((q,i)=>{if(t>T0+q)once('s'+i,()=>sfx('flip'))});if(t>TR)once('d',()=>sfx('flip'));if(t>TR+.2)once('d2',()=>sfx('flip'));
   if(t>=TF){let A=document.querySelector('.arena.duel');once('x',()=>{A&&A.classList.remove('intro');if(tool.sign)tool.sign()});host.style.opacity=1-seg(t,TF+.05,TF+.45);if(t>=TF+.5){done();return false}}
   return true},{dpr:1.5,end(){own.forEach(q=>q.dispose());deck.free();done();setTimeout(()=>{sweep();if(!document.querySelector('.arena.duel')||!V3.tilt())drop()},0)}});
  if(run.done)done()})};
// 演出に入らず終わったときも、会場をメモリから下ろす
// 開幕演出の途中でホームへ戻ったときは、演出の後始末で対戦画面が描き直されないように止める
{const h=home;home=function(){if(introRun){let r=introRun;r.done=true;introRun=null;busy=false;r.timers.forEach(clearTimeout);r.nodes.forEach(n=>n.remove());if(r.wake)r.wake();if(window.G3)G3.stop()}drop();return h.apply(this,arguments)}}
// ==================== 対戦中のカメラ：攻撃と登場 ====================
// いまの盤面とぴったり重なる位置から始まり、卓すれすれまで下りて、カードと一緒に走る。終わると盤面の位置へ戻って入れ替わる
let cutting=null;
const canCut=V3.canCut=()=>!!(V3.tilt()&&!(G3.slow&&G3.slow()>1)&&G3.can()&&set&&K&&K.T&&!introRun&&!cutting&&!window.__autoBattle&&!window.__autoP&&!document.hidden&&!document.querySelector('.g3-awk'));
// 盤面のカード1枚の絵（上に絵、下に攻撃力と体力の帯）を、見えているとおりに作る
function unitTex(el){const T=K.T;let im=el.querySelector('.gc img'),st=el.querySelector('.v2st');if(!im||!im.complete||!im.naturalWidth)return null;
 let w=440,k=w/el.offsetWidth,h=Math.round(el.offsetHeight*k),cv=document.createElement('canvas');cv.width=w;cv.height=h;let g=cv.getContext('2d');g.fillStyle='#120d0a';g.fillRect(0,0,w,h);g.drawImage(im,0,0,w,w*991/660);
 if(st){let y=st.offsetTop*k,H=h-y,n=(st.innerText||'').match(/\d+/g)||[];let l=g.createLinearGradient(0,y,0,h);l.addColorStop(0,'#2a1f18');l.addColorStop(1,'#0f0a08');g.fillStyle=l;g.fillRect(0,y,w,H);g.fillStyle='#cfa650';g.fillRect(0,y,w,4);g.fillRect(0,h-6,w,6);
  g.textBaseline='middle';g.textAlign='center';g.font='900 '+H*.66+'px "Shippori Mincho B1","Hiragino Mincho ProN",serif';g.fillStyle='#fff6e0';g.fillText(n[0]||'',w*.33,y+H*.5);g.fillText(n[1]||'',w*.88,y+H*.5);
  g.save();g.translate(w*.15,y+H*.5);g.rotate(-Math.PI/4);g.fillStyle='#e9eef5';g.fillRect(-H*.05,-H*.34,H*.1,H*.46);g.fillStyle='#d9a536';g.fillRect(-H*.17,H*.1,H*.34,H*.07);g.fillRect(-H*.04,H*.15,H*.08,H*.17);g.restore();
  g.save();g.translate(w*.69,y+H*.52);g.scale(H/90,H/90);g.fillStyle='#e2445c';g.beginPath();g.moveTo(0,24);g.bezierCurveTo(-40,-4,-22,-32,0,-12);g.bezierCurveTo(22,-32,40,-4,0,24);g.fill();g.restore()}
 let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
// 砕ける札：格子をずらして三角に割り、別々に飛ばす
function shards(tex,w,h){const T=K.T;let nx=4,ny=5,P=[],out=[],m=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,transparent:true,toneMapped:false,fog:false});
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)P.push([(i/nx-.5+(i&&i<nx?K.rnd(-.09,.09):0))*w,(j/ny-.5+(j&&j<ny?K.rnd(-.07,.07):0))*h]);
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){let a=j*(nx+1)+i,b=a+1,c=a+nx+2,d=a+nx+1;for(const t of Math.random()<.5?[[a,b,c],[a,c,d]]:[[a,b,d],[b,c,d]]){let v=t.map(q=>P[q]),cx=(v[0][0]+v[1][0]+v[2][0])/3,cy=(v[0][1]+v[1][1]+v[2][1])/3,g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(v.flatMap(q=>[q[0]-cx,q[1]-cy,0]),3));g.setAttribute('uv',new T.Float32BufferAttribute(v.flatMap(q=>[q[0]/w+.5,q[1]/h+.5]),2));let o=new T.Mesh(g,m);out.push({o,l:new T.Vector3(cx,cy,0)})}}
 return {L:out,m}}
// 共通の土台。plan(道具) が、毎こまの動き act(t,dt,cam用の入れ物) と長さを返す
async function cutScene(plan){
 let arena=document.querySelector('.arena.duel');if(!arena||!canCut())return false;cutting=1;let own=[],host=null,W;
 try{const T=K.T,{play,texReady,canvasTex,soft,glow,points}=K;
  if(!stage){let bt=await texReady('cards/card_back.webp');if(!bt||!set||!canCutNow())return false;stage=world(bt)}W=stage;
  let M=measure(arena),{bh,off,camF,spot}=M,fp=camF.position,{s,cam,card,lie,shade,basic}=W;
  host=document.createElement('div');host.className='v3-host v3-cut';let speed=1;host.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();speed=3.2});for(const k of ['click','pointerup','touchend'])host.addEventListener(k,e=>{e.preventDefault();e.stopPropagation()});
  let add=o=>{s.add(o);own.push(o);return o};
  let U=new Map();for(const el of arena.querySelectorAll('.zone .unit[id]')){if(el.style.visibility==='hidden')continue;let q=spot(el),tx=unitTex(el);if(!tx)return false;own.push(tx);let n0=s.children.length,o=card(q.w,q.h,tx,.35);U.set(el,{o,q,tx,el,foe:!!el.closest('.zone.foe')})}
  let shT=canvasTex('v3shrine',96,128,(g,w,h)=>{let l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,'#24387e');l.addColorStop(1,'#101a48');g.fillStyle=l;g.fillRect(0,0,w,h);g.strokeStyle='#d8b05a';g.lineWidth=5;g.strokeRect(4,4,w-8,h-8);g.fillStyle='#e6c274';g.beginPath();g.moveTo(48,34);g.lineTo(74,52);g.lineTo(22,52);g.fill();for(let i=0;i<4;i++)g.fillRect(27+i*12,56,6,24);g.fillRect(22,82,52,6)});
  for(const el of arena.querySelectorAll('.zone .back')){let q=spot(el),o=card(q.w,q.h,shT,.2);lie(o,q.x,.02,q.z);shade(o,.5)}
  for(const el of arena.querySelectorAll('.pile-deck')){let q=spot(el);for(let i=0;i<6;i++)lie(card(q.w,q.h,null,0),q.x,.02+i*.03,q.z,0,1)}
  let rt=canvasTex('v3ring',128,128,g=>{let r=g.createRadialGradient(64,64,30,64,64,63);r.addColorStop(0,'#fff0');r.addColorStop(.7,'#ffffff');r.addColorStop(1,'#fff0');g.fillStyle=r;g.fillRect(0,0,128,128)});
  const ring=col=>{let m=add(new T.Mesh(new T.PlaneGeometry(1,1),basic({map:rt,color:col,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false})));m.rotation.x=-Math.PI/2;return m},spr=(col,z,o=0)=>{let g=glow(col,z,o);g.material.fog=false;g.material.depthTest=false;g.renderOrder=6;return add(g)};
  // 札のふちの光（卓の上に敷く、にじんだ四角）
  let ht=canvasTex('v3halo',128,128,g=>{g.filter='blur(9px)';g.strokeStyle='#fff';g.lineWidth=13;g.strokeRect(24,24,80,80)});
  const halo=(col,w,h)=>{let m=add(new T.Mesh(new T.PlaneGeometry(w*1.6,h*1.6),basic({map:ht,color:col,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false})));return m};
  const sparks=(col,n=60)=>{let q=points(n,col,.13,()=>({x:0,y:-9,z:0,vx:0,vy:0,vz:0}));q.material.fog=false;add(q);let on=false;q.fire=(x,y,z,dz,k=1)=>{on=true;q.userData.d.forEach(d=>{let a=Math.random()*6.283,r=K.rnd(.5,3.6)*k;d.x=x;d.y=y;d.z=z;d.vx=Math.cos(a)*r;d.vz=Math.sin(a)*r*.7+dz*1.6;d.vy=K.rnd(.4,4.2)*k})};q.run=(dt,o)=>{if(!on)return;q.step(d=>{d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;d.vy-=7*dt;if(d.y<.03){d.y=.03;d.vy*=-.3}});q.material.opacity=o};return q};
  let v=new T.Vector3();
  const text=(cls,html)=>{let e=document.createElement('b');e.className='cutt '+cls;e.innerHTML=html;host.appendChild(e);return {at(x,y,z,o,sc=1){v.set(x,y,z).project(cam);e.style.transform='translate(-50%,-50%) translate('+Math.max(60,Math.min(innerWidth-60,(v.x+1)/2*innerWidth)).toFixed(1)+'px,'+((1-v.y)/2*innerHeight).toFixed(1)+'px) scale('+sc+')';e.style.opacity=o}}};
  // 札を置く：pit=手前/奥への傾き、roll=ひねり
  let qa=new T.Quaternion(),qe=new T.Euler();const pose=(u,x,y,z,pit=0,yaw=0,roll=0)=>{qe.set(-Math.PI/2+pit,yaw,roll,'YXZ');u.o.quaternion.setFromEuler(qe);u.o.position.set(x,y,z);shade(u.o,.65)};
  const rest=u=>pose(u,u.q.x,.02,u.q.z);U.forEach(rest);
  let P=plan({T,U,add,ring,spr,halo,sparks,text,pose,rest,shards:(tx,w,h)=>{let r=shards(tx,w,h);r.L.forEach(q=>{q.o.visible=false;add(q.o)});own.push(r.m);return r},spot});if(!P)return false;
  let cp=new T.Vector3(),cl=new T.Vector3(),home={p:[fp.x,fp.y,fp.z],l:[0,0,F.tz]},wide=Math.min(1.2,Math.max(1,.54/(innerWidth/innerHeight)));
  arena.parentNode.appendChild(host);document.body.appendChild(host);
  await new Promise(res=>{let ok=false;const fin=()=>{if(!ok){ok=true;res()}};setTimeout(fin,9000);let tt=0;
   play(host,s,cam,(t0,dt0)=>{let dt=dt0*speed;tt+=dt;let t=tt,D=P.D,ti=P.tin||.42,to=P.tout||.44,e=io(seg(t,.04,ti))*(1-io(seg(t,D-to,D-.02))),ve=1-e,c=P.cam(t);
    cp.set(...home.p).lerp(v.set(...c.p),e);cp.y+=Math.sin(e*Math.PI)*.2;cl.set(...home.l).lerp(v.set(...c.l),e);cam.up.set(0,1,0);cam.position.copy(cp);let fv=c.f||52;cam.fov=F.fov+(fv*wide-F.fov)*e;let fh=innerHeight+(bh-innerHeight)*ve;cam.aspect=innerWidth/fh;cam.setViewOffset(innerWidth,fh,off[0]*ve,off[1]*ve,innerWidth,innerHeight);cam.updateProjectionMatrix();W.bend.value=ve;W.dome.rotation.x=-F.phi*ve;cam.lookAt(cl);cam.updateMatrixWorld();
    W.water.uniforms.t.value=t;W.sheen.opacity=.25+.45*e;W.gold.envMapIntensity=.85+.75*e;W.plain.value=1-e*.75;W.lf.visible=false;W.dust.material.opacity=.7*e;W.dust.step(q=>{q.y+=q.v*dt;if(q.y>6)q.y=-1});W.shafts.forEach(m=>m.material.opacity=.08*e);
    W.lamps.forEach(g=>{g.material.opacity=.46;let q=ve>.001?vbend(...g.userData.p,ve):[...g.userData.p,1];g.position.set(q[0],q[1],q[2]);g.scale.setScalar(2.6*(q[3]+(1-q[3])*.06))});
    P.act(t,dt);host.style.opacity=seg(t,0,.1)*(1-seg(t,D,D+.14));if(t>D+.15){fin();return false}return true},{dpr:1.4,end:fin})});
  return true
 }catch(e){console.error(e);return false}
 finally{cutting=null;if(host)host.remove();if(stage){stage.lf.visible=true;own.forEach(o=>{if(o.isTexture||o.isMaterial)o.dispose()});sweep()}}}
const canCutNow=()=>V3.tilt()&&!!document.querySelector('.arena.duel');
const mix=(a,b,k)=>a+(b-a)*k;
// 攻撃。o:{node,tgt(札か神殿の札),mine,col,dmg,cd,ko,koMe,unit(相手が札か),label}
V3.strike=o=>cutScene(G=>{let a=G.U.get(o.node),b=o.unit?G.U.get(o.tgt):null;if(!a||(o.unit&&!b))return null;let A=a.q,B=b?b.q:G.spot(o.tgt),d=o.mine?1:-1,sg=(B.x-A.x)>.3?-1:(B.x-A.x)<-.3?1:(A.x>.4?-1:1);
 let t2=.66,t3=.86,back=t3+(o.cd?.34:.10),cdT=t3+.15,D=t3+(b?(o.ko||o.koMe?1.62:1.22):.34);
 let hl=G.halo(o.col,A.w,A.h),fl=G.spr(o.col,1),fw=G.spr(0xffffff,1),rg=G.ring(o.col),sk=G.sparks(o.col,70),sk2=o.cd?G.sparks(0xffc070,36):null,ha=o.unit?null:G.halo(0xffd77a,B.w,B.h);
 let dm=b&&o.label?G.text(o.dmg?'':'guard',o.label):null,cdt=o.cd?G.text('small','−'+o.cd):null,kt=o.ko||o.koMe?G.text('kot','撃破！'):null;
 let S=o.ko?G.shards(b.tx,B.w,B.h):null,S2=o.koMe?G.shards(a.tx,A.w,A.h):null,hit=0,hit2=0,ex=B.x,ez=B.z+d*((b?B.h*.42:.25)+A.h*.30);
 const burst=(S,u,dz)=>{u.o.visible=u.o.userData.sd.visible=false;S.t=0;S.L.forEach(q=>{q.o.visible=true;q.o.position.copy(q.l).applyQuaternion(u.o.quaternion).add(u.o.position);q.o.quaternion.copy(u.o.quaternion);q.v=new G.T.Vector3(q.l.x*2.1+K.rnd(-.7,.7),K.rnd(1.1,3.4),dz*K.rnd(.6,2.6)+(-q.l.y)*1.1);q.w=new G.T.Vector3(K.rnd(-6,6),K.rnd(-6,6),K.rnd(-5,5))})};
 const fly=(S,dt)=>{S.t+=dt;let k=dt*(S.t<.10?1:S.t<.62?.22:.9);S.L.forEach(q=>{q.v.y-=5.5*k;q.o.position.addScaledVector(q.v,k);q.o.rotation.x+=q.w.x*k;q.o.rotation.y+=q.w.y*k;q.o.rotation.z+=q.w.z*k});S.m.opacity=1-seg(S.t,.62,1.0)};
 let p1=o.mine?{p:[A.x+sg*1.0,1.85,A.z+A.h*.5+3.0],l:[mix(A.x,B.x,.5),.1,mix(A.z,B.z,.55)]}:{p:[mix(A.x,B.x,.3)+sg*.3,2.1,B.z+2.6],l:[A.x,.55,A.z+.2],f:42},p2={p:[B.x+sg*1.05,o.mine?2.15:1.75,B.z+3.6],l:[B.x,o.mine?.22:.42,B.z-.05]};
 return {D,cam:t=>{let k=io(seg(t,t2-.10,t3+.02)),q=seg(t,t3,D);return {p:p1.p.map((v,i)=>mix(v,p2.p[i],k)+(i===0?-sg*.35*q:i===1?.18*q:0)),l:p1.l.map((v,i)=>mix(v,p2.l[i],k)),f:mix(p1.f||52,52,k)+6*Math.sin(Math.PI*seg(t,t2,t3+.12))}},
  act(t,dt){let up=io(seg(t,.12,.46)),wd=io(seg(t,.42,t2)),go=Math.pow(seg(t,t2,t3),2.2),bk=io(seg(t,back,back+.34));
   // 攻める札：浮いて身を引き、前のめりに突っ込み、戻る
   let x=mix(A.x,ex,go),z=mix(A.z+d*.42*wd,ez,go),y=.02+.95*up+.25*wd*(1-go)-.55*go,pit=o.mine?.5*wd*(1-go)-.34*go+.10*up:.75*wd*(1-go)+.30*go+.12*up,yaw=-(B.x-A.x)*.16*wd;
   if(hit){let r=seg(t,t3,t3+.22);pit=mix(pit,d*.12,io(r));y=mix(y,.12,io(r));z+=d*.35*io(r)}
   if(bk>0&&!(o.koMe&&hit2)){x=mix(x,A.x,bk);z=mix(z,A.z,bk);y=mix(y,.02,bk)+Math.sin(bk*Math.PI)*.5;pit*=1-bk;yaw*=1-bk}
   if(!(S2&&hit2)){G.pose(a,x,y,z,pit,yaw,Math.sin(t*9)*.012*wd);hl.quaternion.copy(a.o.quaternion);hl.position.copy(a.o.position);hl.position.y-=.03}hl.material.opacity=.95*up*(1-seg(t,t3+.1,t3+.5))*(S2&&hit2?0:1);
   if(ha){ha.rotation.x=-Math.PI/2;ha.position.set(B.x,.05,B.z);ha.material.opacity=.9*seg(t,.3,.5)}
   if(t>=t2&&!this.s1){this.s1=1;sfx('attack')}
   if(t>=t3&&!hit){hit=1;sfx('hit');navigator.vibrate?.(o.ko?[30,30,50]:25);sk.fire(B.x,.35,B.z+d*B.h*.3,-d,o.ko?1.35:1);if(S)burst(S,b,-d)}
   let h=t-t3;fl.position.set(B.x,.4,B.z+d*B.h*.25);fw.position.copy(fl.position);fl.scale.setScalar(2.2+h*7);fw.scale.setScalar(1.4+h*5);fl.material.opacity=h>0?Math.max(0,1-h*2.6):0;fw.material.opacity=h>0?Math.max(0,1-h*5):0;
   rg.position.set(B.x,.014,B.z);rg.scale.setScalar(1.2+Math.max(0,h)*7);rg.material.opacity=h>0?Math.max(0,.9-h*1.7):0;sk.run(dt*(o.ko&&h>.08&&h<.6?.45:1),Math.max(0,1-h*1.1));
   // 受ける札：押されて跳ね上がり、沈んで戻る（倒れるなら砕ける）
   if(b){if(S&&hit)fly(S,dt);else{let q=h>0?Math.sin(Math.PI*Math.min(1,h/.46)):0,q2=h>0?out(Math.min(1,h/.1))*(1-io(seg(h,.12,.55))):0;G.pose(b,B.x,.02+q*.42,B.z-d*q2*.35,-d*.62*q2,0,q2*.08*sg)}
    if(dm){let o1=h>0?1-seg(h,.75,1):0;dm.at(B.x,.85+Math.min(.5,Math.max(0,h)*1.6),B.z-.1,o1,h>0?mix(1.7,1,out(seg(h,0,.16))):1)}}
   if(o.cd){let g=t-cdT;if(g>=0&&!hit2){hit2=1;sfx('hit');sk2.fire(x,y+.1,z,d,.7);if(S2)burst(S2,a,d)}sk2.run(dt,Math.max(0,1-g*1.5));if(S2&&hit2)fly(S2,dt);cdt.at(S2?ex:x,(S2?.6:y)+.75,z,g>0?1-seg(g,.6,.8):0,g>0?mix(1.5,1,out(seg(g,0,.14))):1)}
   if(kt){let tk=t-(S?t3:cdT)-.12;kt.at(S?B.x:ex,.1,S?B.z+(o.mine?.5:.8):ez+.6,tk>0?1-seg(tk,1.05,1.25):0,tk>0?mix(2.1,1,out(seg(tk,0,.18))):1)}
  }}});
// しもべの登場：低いカメラの前に札が立ち、卓へ叩きつけられる
V3.summon=(el,o={})=>cutScene(G=>{let a=G.U.get(el);if(!a)return null;let A=a.q,sg=A.x>.3?-1:1,t1=.30,t2=.86,t3=1.0,D=1.78,hl=G.halo(o.col,A.w,A.h),fl=G.spr(o.col,1),r1=G.ring(o.col),r2=G.ring(0xffffff),sk=G.sparks(o.col,54),hit=0,z0=A.z+.15;
 let bm=[];for(let i=0;i<9;i++){let m=G.add(new G.T.Mesh(new G.T.PlaneGeometry(.10,1.5),new G.T.MeshBasicMaterial({map:K.ray(),color:o.col,transparent:true,opacity:0,blending:G.T.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false,side:G.T.DoubleSide})));let an=i/9*Math.PI*2+K.rnd(-.2,.2);m.rotation.set(-Math.PI/2,0,an);bm.push({m,an})}
 a.o.visible=false;
 return {D,tin:.34,tout:.42,cam:t=>{let k=seg(t,0,D),q=io(seg(t,t2,t3+.1));return {p:[A.x+sg*(1.25-.5*k),1.75-.15*q,A.z+4.0-.45*q],l:[A.x+sg*.1,1.25-1.0*q,A.z],f:54}},
  act(t,dt){let k=out(seg(t,.06,t1+.16)),dn=Math.pow(seg(t,t2,t3),2.4);a.o.visible=a.o.userData.sd.visible=k>0;if(k>0){let yaw=(1-k)*-2.6+Math.sin((t-t1)*2.2)*.10*(1-dn),y=mix(A.h*.5+.5+(1-k)*1.1,.02,dn);G.pose(a,A.x,y,mix(z0,A.z,dn),(Math.PI/2-.06)*(1-dn),yaw*(1-dn),0);if(!hit)a.o.userData.sd.material.opacity=.5}
   if(t>=t3&&!hit){hit=1;sfx('hit');navigator.vibrate?.(20);sk.fire(A.x,.08,A.z,0,.95)}
   let h=t-t3;hl.rotation.x=-Math.PI/2;hl.position.set(A.x,.012,A.z);hl.material.opacity=h>0?Math.max(0,1.1-h*1.7):0;fl.position.set(A.x,.2,A.z);fl.scale.setScalar(2.4+h*6);fl.material.opacity=h>0?Math.max(0,.5-h*3):0;
   [r1,r2].forEach((r,i)=>{let g=h-i*.09;r.position.set(A.x,.014,A.z);r.scale.setScalar(1.3+Math.max(0,g)*(5.5-i));r.material.opacity=g>0?Math.max(0,.9-g*1.9):0});
   bm.forEach(q=>{let e=h>0?out(seg(h,0,.28)):0;q.m.position.set(A.x-Math.sin(q.an)*(A.w*.6+e*.7),.03,A.z-Math.cos(q.an)*(A.h*.55+e*.7));q.m.scale.set(1,.5+e*.8,1);q.m.material.opacity=h>0?Math.max(0,1-h*2.2):0});sk.run(dt,Math.max(0,1-h*1.4))}}});
V3.drop=drop;
// 使い終わった札・光を会場から取り除き、会場だけを残す
function sweep(){if(stage)[...stage.s.children].forEach(o=>{if(!o.userData.keep)stage.s.remove(o)})}
// ---- 曲げられる札の束（シャッフル用）。1枚ずつ、位置・向き・反りを変えられる ----
function deckMesh(W,backT,n){const T=K.T;let L=1.2,B=.83,th=.0118,r=.07,xs=[];for(let i=0;i<=5;i++)xs.push(-L/2+r*(1-Math.cos(i/5*Math.PI/2)));for(let i=1;i<15;i++)xs.push(-L/2+r+(L-2*r)*i/15);for(let i=5;i>=0;i--)xs.push(L/2-r*(1-Math.cos(i/5*Math.PI/2)));
 let hw=x=>{let d=Math.min(x+L/2,L/2-x);return d>=r?B/2:B/2-r+Math.sqrt(Math.max(0,r*r-(r-d)*(r-d)))},P=[],N=[],U=[],gr=[];
 const quad=(a,b,c,d,nn)=>{for(const [q,m] of [[a,nn[0]],[b,nn[1]],[c,nn[2]],[a,nn[0]],[c,nn[2]],[d,nn[3]]]){P.push(...q);N.push(...m);U.push(q[2]/B+.5,q[0]/L+.5)}};
 for(const top of [1,0]){let s0=P.length/3,y=top?th/2:-th/2,m=[0,top?1:-1,0];for(let i=0;i<xs.length-1;i++){let a=xs[i],b=xs[i+1],p=[a,y,hw(a)],q=[b,y,hw(b)],u=[b,y,-hw(b)],v=[a,y,-hw(a)];top?quad(p,q,u,v,[m,m,m,m]):quad(v,u,q,p,[m,m,m,m])}gr.push([s0,P.length/3-s0,0])}
 {let s0=P.length/3;for(const z of [1,-1])for(let i=0;i<xs.length-1;i++){let a=xs[i],b=xs[i+1],m=[0,0,z],p=[a,-th/2,z*hw(a)],q=[b,-th/2,z*hw(b)],u=[b,th/2,z*hw(b)],v=[a,th/2,z*hw(a)];z>0?quad(p,q,u,v,[m,m,m,m]):quad(q,p,v,u,[m,m,m,m])}
  for(const e of [-1,1]){let x=e*L/2,w=hw(x),m=[e,0,0],p=[x,-th/2,-w],q=[x,-th/2,w],u=[x,th/2,w],v=[x,th/2,-w];e<0?quad(p,q,u,v,[m,m,m,m]):quad(q,p,v,u,[m,m,m,m])}gr.push([s0,P.length/3-s0,1])}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));gr.forEach(q=>g.addGroup(...q));
 let ab=new T.InstancedBufferAttribute(new Float32Array(n*2),2);ab.setUsage(T.DynamicDrawUsage);g.setAttribute('aB',ab);
 const bendy=m=>{m.onBeforeCompile=q=>{q.vertexShader='attribute vec2 aB;\n'+q.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nfloat bq=aB.x*(position.x-aB.y);objectNormal=vec3(objectNormal.x*cos(bq)-objectNormal.y*sin(bq),objectNormal.x*sin(bq)+objectNormal.y*cos(bq),objectNormal.z);').replace('#include <begin_vertex>','vec3 transformed=position;if(abs(aB.x)>.001){transformed.x=aB.y+sin(bq)/aB.x-position.y*sin(bq);transformed.y=(1.-cos(bq))/aB.x+position.y*cos(bq);}')};m.customProgramCacheKey=()=>'bendy';return m};
 let mt=[bendy(new T.MeshStandardMaterial({map:backT,emissiveMap:backT,emissive:0xffffff,emissiveIntensity:.5,metalness:.35,roughness:.32,envMap:K.env,envMapIntensity:1.1,fog:false})),bendy(new T.MeshStandardMaterial({color:0xe9dfc8,metalness:.1,roughness:.6,envMap:K.env,envMapIntensity:.6,fog:false}))];
 let m=new T.InstancedMesh(g,mt,n),o=new T.Object3D();m.frustumCulled=false;m.visible=false;
 return {m,L,th,n,put(i,x,y,z,yaw,b,pv){o.position.set(x,y,z);o.rotation.set(0,yaw,0);o.updateMatrix();m.setMatrixAt(i,o.matrix);ab.setXY(i,b,pv)},done(){m.instanceMatrix.needsUpdate=true;ab.needsUpdate=true},free(){g.dispose();mt.forEach(q=>q.dispose());m.dispose()}}}
})();
