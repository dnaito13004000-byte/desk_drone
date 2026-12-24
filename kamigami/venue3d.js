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
function drop(){if(!set)return;let s=set;set=null;Object.values(s.tx).forEach(t=>t.dispose());Object.values(s.G).forEach(g=>g.B.dispose())}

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

// run：intro.js の進行役（スキップ・後片づけを受け持つ）
V3.play=async function(run,tool){
 if(!set||!V3.ok()){if(ready)ready.then(()=>drop());return false}
 const {T,play,renderer,env,texReady,canvasTex,soft,ray,glow,points}=K;let arena=document.querySelector('.arena.duel');if(!arena)return false;
 // ---- いまの2D盤面の位置を、卓の上の座標に直す ----
 let ar=arena.getBoundingClientRect(),is=Math.max(ar.width/962,ar.height/1634),U=TL/1634/is,wx=x=>(x-ar.left-ar.width/2)*U,wz=y=>(y-ar.top)*U-TL/2,tilt=V3.tilt(),bh=V3.bgH(ar);
 // 最後のカメラ（傾いた盤面のとき）
 let camF=new T.PerspectiveCamera(F.fov,innerWidth/bh,.1,420),off=[innerWidth/2-(ar.left+ar.width/2),-ar.top];camF.position.set(0,Math.cos(F.tilt)*F.d,F.tz+Math.sin(F.tilt)*F.d);camF.lookAt(0,0,F.tz);camF.updateMatrixWorld();camF.updateProjectionMatrix();
 let at=(x,y)=>{if(!tilt)return {x:wx(x),z:wz(y),u:U};let v=new T.Vector3((x+off[0])/innerWidth*2-1,1-(y+off[1])/bh*2,.5).unproject(camF),o=camF.position,k=-o.y/(v.y-o.y),X=o.x+(v.x-o.x)*k,Z=o.z+(v.z-o.z)*k,dep=o.y*Math.cos(F.tilt)+(o.z-Z)*Math.sin(F.tilt);return {x:X,z:Z,u:dep*2*Math.tan(F.fov*Math.PI/360)/bh}};
 let spot=el=>{let r=el.getBoundingClientRect(),w=el.offsetWidth,h=el.offsetHeight,cs=getComputedStyle(el),m=new DOMMatrixReadOnly(cs.transform),ro=(parseFloat(cs.rotate)||0)*Math.PI/180;let P=at(r.left+r.width/2,r.top+r.height/2);return {x:P.x,z:P.z,w:w*P.u,h:h*P.u,a:-Math.atan2(m.b,m.a)-ro,el}};
 let S=q=>[...document.querySelectorAll('.arena.duel '+q)].map(spot),src=el=>{let i=el.querySelector('img');return i&&(i.getAttribute('src')||'').replace(/^\.\//,'')};
 let hero={foe:S('.zone.foe .unit')[0],me:S('.zone.mine .unit')[0]};if(!hero.foe||!hero.me)return false;
 let shr=[...S('.zone.foe .back'),...S('.zone.mine .back')],hand=S('.handrail .spell').map(q=>{let e=q.el,r=parseFloat(e.style.getPropertyValue('--rot')),R0=e.parentNode.getBoundingClientRect();if(isNaN(r))return q;   // 扇の動きの途中でも、止まったあとの位置を使う
  r*=Math.PI/180;let w=e.offsetWidth,h=e.offsetHeight,x=R0.left+(parseFloat(e.style.left)||0)+w/2,b=R0.top+e.offsetTop+h+(parseFloat(e.style.getPropertyValue('--dy'))||0);let P=at(x+Math.sin(r)*h/2,b-Math.cos(r)*h/2);q.x=P.x;q.z=P.z;q.a=-r;return q}),oh=S('.opp .ohand i'),pile={foe:S('.pile-deck.foe')[0]||{x:2.6,z:-1.6,w:.45,h:.68},me:S('.pile-deck.mine')[0]||{x:2.6,z:2,w:.45,h:.68}};
 let backT=await texReady('cards/card_back.webp'),need=[src(hero.foe.el),src(hero.me.el),...hand.map(h=>src(h.el))].map(s=>s?texReady(s):null),tex=await Promise.all(need);
 if(run.done||!set||!tex[0]||!tex[1])return false;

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
 // 主神の札は大きく映るので、攻撃・体力・効果の文字を絵に書き込む
 const full=(f,t)=>{let w=660,h=991,cv=document.createElement('canvas');cv.width=w;cv.height=h;let g=cv.getContext('2d');g.drawImage(t.image,0,0,w,h);let d=document.createElement('div');d.innerHTML=gcard(f.id,f.stage);let tx=q=>{let e=d.querySelector(q);return e?e.innerText||e.textContent:''},F='"Shippori Mincho B1","Hiragino Mincho ProN","Yu Mincho",serif';g.textAlign='center';g.textBaseline='middle';
  let big=(s,x)=>{g.font='900 74px system-ui,sans-serif';g.lineJoin='round';g.lineWidth=14;g.strokeStyle='#0a0710';g.strokeText(s,x,h*.915);g.fillStyle='#fff';g.fillText(s,x,h*.915)};big(tx('.gstat.atk .fit'),w*.110);big(tx('.gstat.hp .fit'),w*.890);
  g.fillStyle='#fff3d6';g.font='700 19px '+F;g.fillText(tx('.gb.evo'),w/2,h*.8095,w*.7);
  let e=tx('.gb.eff').replace(/\s+/g,''),W=w*.53,z=28,L;for(;z>13;z--){g.font='700 '+z+'px '+F;L=[''];for(const ch of e){if(g.measureText(L[L.length-1]+ch).width>W)L.push('');L[L.length-1]+=ch}if(L.length*z*1.32<h*.092&&(L.length<2||L[L.length-1].length>2))break}L.forEach((l,i)=>g.fillText(l,w/2,h*.902+(i-(L.length-1)/2)*z*1.32));
  let q=new T.CanvasTexture(cv);q.colorSpace=T.SRGBColorSpace;q.anisotropy=8;own.push(q);return q};
 // 主神
 let own=[],H=['foe','me'].map((k,i)=>{let q=hero[k],w=q.w*1.0,h=w*991/660,o=card(w,h,full(i?p:c,tex[i]),1);return {o,q,w,h,z:q.z-q.h/2+h/2,k}});
 // 神殿の札
 let shT=canvasTex('v3shrine',96,128,(g,w,h)=>{let l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,'#24387e');l.addColorStop(1,'#101a48');g.fillStyle=l;g.fillRect(0,0,w,h);g.strokeStyle='#d8b05a';g.lineWidth=5;g.strokeRect(4,4,w-8,h-8);g.fillStyle='#e6c274';g.beginPath();g.moveTo(48,34);g.lineTo(74,52);g.lineTo(22,52);g.fill();for(let i=0;i<4;i++)g.fillRect(27+i*12,56,6,24);g.fillRect(22,82,52,6)});
 let SH=shr.map((q,i)=>({o:card(q.w,q.h,shT,.3),q,t0:4.75+(i%Math.max(1,shr.length/2|0))*.09}));
 // 山札
 let PL=['foe','me'].map(k=>{let q=pile[k],g=[];for(let i=0;i<9;i++){let o=card(q.w,q.h,null,0);o.userData.sd.visible=false;g.push(o)}return {q,g}});
 // 手札（自分は表、相手は裏）
 let fly=[];hand.forEach((q,i)=>fly.push({o:card(q.w,q.w*991/660,tex[2+i]||backT,.6),q,me:1,h:q.w*991/660}));oh.forEach(q=>fly.push({o:card(q.w,q.h,null,0),q,me:0,h:q.h}));
 const SD=1.75;   // シャッフルにかける秒数
 let sp=Math.min(.09,.62/Math.max(1,hand.length));fly.forEach((f,i)=>{f.n=f.me?i:i-hand.length;f.t0=5.0+SD+(f.me?i:i-hand.length)*sp;f.o.visible=false});
 // 着地の光と、立ち上る光の柱
 let ringT=canvasTex('v3ring',128,128,g=>{let r=g.createRadialGradient(64,64,30,64,64,63);r.addColorStop(0,'#fff0');r.addColorStop(.7,'#ffffff');r.addColorStop(1,'#fff0');g.fillStyle=r;g.fillRect(0,0,128,128)});
 let land=H.map(h=>{let m=new T.Mesh(new T.PlaneGeometry(1,1),basic({map:ringT,color:0xffd27a,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false}));m.rotation.x=-Math.PI/2;m.position.set(h.q.x,.02,h.z);let b=new T.Mesh(new T.PlaneGeometry(2.3,9),basic({map:ray(),color:0xffe0a0,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));b.scale.y=-1;s.add(m,b);return {m,b}});

 // ---- カメラ ----
 let vh=innerHeight*U,fv=34,hz=vh/2/Math.tan(fv*Math.PI/360),cx=wx(innerWidth/2),cz=wz(innerHeight/2),fp=camF.position,wide=Math.min(1.25,Math.max(1,.56/(innerWidth/innerHeight)));
 //            時刻   カメラの位置 x y z      見る先 x y z        画角  上向き(0→1で真上からの視点)
 let cm=track([[0,[1.2,2.2,38,-.4,10.5,0,58,0]],[1.15,[.4,1.7,27,0,6.6,0,58,0]],[2.15,[-1.6,3.1,15,0,2.2,0,56,0]],[2.95,[-3.7,2.7,11.2,.35,2.3,0,55,0]],[4.25,[-2.9,3.0,10.8,.25,2.1,0,54,0]],...(tilt?[[5.35,[-.4,11.2,6.6,0,0,.1,46,0]],[6.2,[0,fp.y,fp.z,0,0,F.tz,F.fov,0]],[9,[0,fp.y,fp.z,0,0,F.tz,F.fov,0]]]:[[5.35,[-.4,12.5,6.2,0,0,.3,42,.85]],[6.2,[cx,hz,cz+.001,cx,0,cz,fv,1]],[9,[cx,hz,cz+.001,cx,0,cz,fv,1]]])]);
 let look=new T.Vector3(),stand=[{p:[2.95,3.75,-2.4],s:1.85,y:-.42},{p:[-2.05,1.45,3.9],s:1.0,y:-.30}],fired={},once=(k,f)=>{if(!fired[k]){fired[k]=1;try{f()}catch(e){}}};
 let host=document.createElement('div');host.className='v3-host';host.innerHTML='<i class="v3-veil"></i>';tool.layer.prepend(host);run.nodes.push(host);let veil=host.firstChild;
 let lab=document.createElement('div');lab.className='v3-vs';let nm=f=>{let g=GOD_CARDS[f.id],a=(typeof stageOf==='function'&&stageOf(f.id,f.stage)||{}).name||g.name;return a};
 lab.innerHTML='<p class="foe"><small>相手</small><b>'+nm(c)+'</b></p><p class="me"><small>あなた</small><b>'+nm(p)+'</b></p>';host.appendChild(lab);
 // シャッフル：山札を手前に出し、2つに分けて噛み合わせるのを2回くり返し、そろえて戻す。u=0→1
 const riffle=(P,j,o,i,u)=>{let n=P.g.length,me=j===1,cx=me?0:P.q.x-1.5,cz=me?P.q.z+(hand.length?(hand[0].z-P.q.z)*.45:.6):P.q.z,m=io(seg(u,0,.16))*(1-io(seg(u,.84,1))),S=me?2.5:1.5,x=P.q.x+(cx-P.q.x)*m,z=P.q.z+(cz-P.q.z)*m,y=.02+i*.022*(1+m)+m*.5,a=0,w=P.q.w*(1+(S-1)*m);
  for(const [b,c,e] of [[.15,.28,.47],[.48,.6,.8]]){let sp=io(seg(u,b,c)),d=io(seg(u,c+(e-c)*.72*i/n,c+(e-c)*(.28+.72*i/n))),s=i%2?1:-1,k=sp*(1-d);x+=s*w*.62*k;a+=s*-.2*k;y+=Math.sin(d*Math.PI)*.34*(u>c&&u<e?1:0)+k*.04}
  lie(o,x,y,z,a,1);o.scale.setScalar(1+(S-1)*m)};
 return new Promise(res=>{let fin=false,done=()=>{if(!fin){fin=true;res(!run.done)}};
  play(host,s,cam,(t,dt)=>{
   if(run.done){done();return false}
   let v=cm(t),a=v[7],ve=tilt?io(seg(t,4.5,6.1)):0;cam.position.set(v[0],v[1],v[2]);cam.up.set(0,1-a,-a).normalize();cam.fov=v[6]*(tilt?1+(wide-1)*(1-ve):a>=1?1:1+(wide-1)*(1-a));if(ve){let fh=innerHeight+(bh-innerHeight)*ve;cam.aspect=innerWidth/fh;cam.setViewOffset(innerWidth,fh,off[0]*ve,off[1]*ve,innerWidth,innerHeight)}cam.updateProjectionMatrix();bend.value=ve;dome.rotation.x=-F.phi*ve;cam.lookAt(look.set(v[3],v[4],v[5]));
   veil.style.opacity=1-seg(t,.05,.55);lab.style.opacity=seg(t,3.0,3.3)*(1-seg(t,4.15,4.4));
   water.uniforms.t.value=t;let end=seg(t,5.0,6.1);sheen.opacity=1-end*(tilt?.75:1);if(tilt)gold.envMapIntensity=1.6-.85*ve;plain.value=io(seg(t,4.9,6.1));
   lamps.forEach((g,i)=>{g.material.opacity=(.46+.08*Math.sin(t*7+i*2.3)+.05*Math.sin(t*17+i))*(1-.12*ve);if(ve){let q=vbend(...g.userData.p,ve);g.position.set(q[0],q[1],q[2]);g.scale.setScalar(2.6*(q[3]+(1-q[3])*.06))}});shafts.forEach((m,i)=>m.material.opacity=(.09+.03*Math.sin(t*.8+i))*(1-ve));
   hoop.forEach((m,i)=>m.rotation.z=t*(i?-.05:.07));if(V3.shot&&t>6.15){V3.shot({T,R,s,cam,H,SH,PL,fly,land,lf,dust,veil,lab});return true}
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
   PL.forEach((P,j)=>P.g.forEach((o,i)=>{if(t>4.95){riffle(P,j,o,i,(t-4.95)/SD);return}o.scale.setScalar(1);let c0=seg(t,2.3,3.0),w=Math.sin(c0*Math.PI*2)*(i%2?1:-1)*.42*Math.sin(c0*Math.PI);lie(o,P.q.x+w,.02+i*.022,P.q.z,w*.5,1)}));
   fly.forEach(f=>{let k=io(seg(t,f.t0,f.t0+.42)),P=pile[f.me?'me':'foe'];f.o.visible=k>0;if(!k){f.o.userData.sd.visible=false;return}lie(f.o,P.x+(f.q.x-P.x)*k,.24+Math.sin(k*Math.PI)*.8-.18*k+(f.n||0)*.012,P.z+(f.q.z-P.z)*k,f.q.a*k,f.me?1-k:1);f.o.scale.setScalar(P.w/f.q.w+(1-P.w/f.q.w)*k);shade(f.o,.4)});
   if(t>5.2)once('s1',()=>sfx('flip'));if(t>5.85)once('s2',()=>sfx('flip'));if(t>5.0+SD)once('d',()=>sfx('flip'));
   if(t>=6.15+SD){let A=document.querySelector('.arena.duel');once('x',()=>{A&&A.classList.remove('intro');if(tool.sign)tool.sign()});host.style.opacity=1-seg(t,6.2+SD,6.6+SD);if(t>=6.65+SD){done();return false}}
   return true},{dpr:1.5,end(){own.forEach(q=>q.dispose());done();setTimeout(drop,0)}});
  if(run.done)done()})};
// 演出に入らず終わったときも、会場をメモリから下ろす
// 開幕演出の途中でホームへ戻ったときは、演出の後始末で対戦画面が描き直されないように止める
{const h=home;home=function(){if(introRun){let r=introRun;r.done=true;introRun=null;busy=false;r.timers.forEach(clearTimeout);r.nodes.forEach(n=>n.remove());if(r.wake)r.wake();if(window.G3)G3.stop()}drop();return h.apply(this,arguments)}}
V3.drop=drop;
})();
