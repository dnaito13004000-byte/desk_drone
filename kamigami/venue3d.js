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
 await G3.load();K=G3.kit();if(!K.T)return false;let T=K.T,R=K.renderer();K=G3.kit();K.TXA=await K.texReady('art/fx/aura-w.webp?v=1');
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
// 会場ごとの盤面の背景。4枚を1つのファイルにまとめてあり（tools/venue/still.py）、使う会場の分だけ取り出す
let bgs=null,bgu={},bgn=null;V3.bg=()=>{let k=null;try{if(V3.tilt()&&document.querySelector('.arena.duel')!==undefined&&c)k=(TH[vtype()]||{}).key||null}catch(e){}if(k===bgn)return;bgn=k;let st=document.body.style;if(!k){st.removeProperty('--b3bg');return}
 const put=()=>{if(bgn===k&&bgu[k])st.setProperty('--b3bg','url('+bgu[k]+')')};if(bgu[k])return put();
 (bgs||(bgs=fetch(D+'stills.bin?v=1').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}))).then(b=>{let n=new Uint32Array(b,0,1)[0],h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));for(const q in h)if(!bgu[q])bgu[q]=URL.createObjectURL(new Blob([new Uint8Array(b,4+n+h[q][0],h[q][1])],{type:'image/webp'}));put()}).catch(()=>{bgs=null;bgn=null;st.removeProperty('--b3bg')})};
{const r0=render;render=function(){document.body.classList.toggle('b3d',V3.tilt());V3.bg();return r0.apply(this,arguments)}}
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
// ==================== 会場の種類（相手の主神の属性で変わる） ====================
// 建物の形と光の計算は共通。色の当て直し・空・床・灯り・飛ぶもの・背景の地形を差し替える。神秘は元の「月夜の神殿」
const vtype=()=>{try{return (GOD_CARDS[c.id]||{}).type||'神秘'}catch(e){return '神秘'}};
const TH={
 '神秘':{name:'月夜の神殿'},
 '天象':{name:'雷雲の社',key:'sky',cool:[.62,.58,1.12],warm:[1.0,.86,.62],fog:0x39336a,dens:.0125,leaf:[.86,.62,1.45],paint:[.62,.36,1.35],top:[.42,.36,1.15],lamp:0xa9c4ff,floor:1,f0:[.20,.18,.38],f1:[.78,.76,1.0],bits:['#d9d2ff','#9fb4ff','#ffffff','#c8a6ff'],mote:0xbcd0ff,shaft:0xb8b4ff},
 '烈火':{name:'火山の神殿',key:'fire',cool:[.95,.42,.36],warm:[1.25,.72,.34],fog:0x3a100c,dens:.0125,leaf:[1.45,.40,.14],paint:[1.5,.20,.10],top:[1.05,.26,.20],lamp:0xff7a2a,floor:2,f0:[.09,.018,.012],f1:[1.35,.42,.07],bits:['#ff8a2a','#ffc24a','#ff5a1e','#5a2018'],mote:0xff8a3a,shaft:0xff7a3a,rise:2.6},
 '大地':{name:'巨樹の森',key:'earth',cool:[.52,.86,.50],warm:[1.0,.92,.55],fog:0x2c5236,dens:.0135,leaf:[.50,1.15,.30],paint:[1.35,.42,.20],top:[.28,.86,.40],lamp:0xffe9a0,floor:3,f0:[.03,.11,.05],f1:[.42,.62,.24],bits:['#8fd45a','#5fae3a','#cbe87a','#f0f2b0'],mote:0xe8ff9a,shaft:0xf2ffc0},
 '奔流':{name:'海の底の宮',key:'sea',cool:[.36,.92,1.06],warm:[1.0,.72,.70],fog:0x0c5a74,dens:.0215,leaf:[1.45,.62,.95],paint:[1.35,.52,.58],top:[.12,.80,1.05],lamp:0x8ff0ff,floor:4,f0:[.03,.24,.30],f1:[.55,.98,.92],bits:['#c8fbff','#9fe8f5','#ffffff','#7fd8ea'],mote:0xd8fbff,shaft:0xa8f4ff,rise:1.3}};
const FLOOR='varying vec3 w;uniform float t;uniform float mode;uniform vec3 f0;uniform vec3 f1;float hs(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return ns(p)*.55+ns(p*2.1+3.7)*.28+ns(p*4.3+9.1)*.17;}'
 +'void main(){float d=length(cameraPosition-w);vec2 p=w.xz;vec3 c;float a=1.;'
 +'if(mode<1.5){float q=fb(p*.13+vec2(t*.05,t*.02)+fb(p*.09-t*.03)*1.6);c=mix(f0,f1,smoothstep(.28,.74,q));a=.97;}'
 +'else if(mode<2.5){float q=fb(p*.30+vec2(t*.04,-t*.05)),r=abs(fb(p*.42+q*1.7+vec2(-t*.03,t*.03))-.5)*2.;float v=1.-smoothstep(.02,.30,r);c=mix(f0,f1,v)+vec3(.9,.55,.12)*pow(v,5.);c*=.82+.18*sin(t*1.6+p.x*.5+p.y*.4);}'
 +'else if(mode<3.5){float q=fb(p*.24),n=sin(p.x*1.1+t*.6+sin(p.y*.6+t*.3)*1.5)*sin(p.y*1.5-t*.5);c=mix(f0,f1*.62,smoothstep(.42,.70,q))+vec3(.24,.30,.14)*smoothstep(.72,.99,n)*(1.-smoothstep(.40,.56,q));a=.98;}'
 +'else{float q=fb(p*.5);vec2 k=p*.62+vec2(sin(t*.5+p.y*.4),cos(t*.45+p.x*.4))*.5;float r=abs(ns(k+t*.12)-.5)+abs(ns(k*1.7-t*.16)-.5);float v=pow(1.-smoothstep(.0,.34,r),2.);c=mix(f0,f0*1.9,q)+f1*v*.55;}'
 +'gl_FragColor=vec4(c,a);\n#ifdef USE_FOG2\n#endif\nfloat fg=1.-exp(-pow(d*FD,2.));gl_FragColor.rgb=mix(gl_FragColor.rgb,fgc,fg);\n#include <colorspace_fragment>\n}';
// 空の絵
function skyTex(H){const T=K.T;return K.canvasTex('v3sky_'+H.key,1024,512,(g,w,h)=>{
 const gr=(L)=>{let l=g.createLinearGradient(0,0,0,h);L.forEach(([a,b])=>l.addColorStop(a,b));g.fillStyle=l;g.fillRect(0,0,w,h)},bl=(x,y,r,c,o=1,sy=1)=>{g.save();g.globalAlpha=o;g.translate(x,y);g.scale(1,sy);let q=g.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,c);q.addColorStop(1,c+'00');g.fillStyle=q;g.fillRect(-r,-r,r*2,r*2);g.restore()},R=(a,b)=>a+Math.random()*(b-a);
 if(H.key==='sky'){gr([[0,'#0d0a26'],[.30,'#2a2358'],[.46,'#5a4f98'],[.52,'#8d84c8'],[1,'#38316a']]);for(let i=0;i<120;i++){let y=R(.02,.46)*h;bl(R(0,w),y,R(40,120),i%3?'#15112f':'#6c61ae',R(.25,.6),.34)}for(let i=0;i<7;i++)bl(R(0,w),R(.2,.42)*h,R(30,80),'#cfd4ff',.5,.5)}
 if(H.key==='fire'){gr([[0,'#100406'],[.28,'#3a0d0a'],[.44,'#8c2a12'],[.505,'#ff8a32'],[.52,'#3a0d08'],[1,'#160504']]);for(let i=0;i<110;i++){let y=R(.0,.42)*h;bl(R(0,w),y,R(40,130),i%4?'#120506':'#a83a16',R(.3,.6),.30)}}
 if(H.key==='earth'){gr([[0,'#1d4a3c'],[.25,'#4d8a58'],[.44,'#c4dc8c'],[.51,'#f0f2b8'],[.54,'#4c7a44'],[1,'#1c3a22']]);for(let i=0;i<60;i++)bl(R(0,w),R(.22,.5)*h,R(30,110),'#ffffff',R(.06,.2),.3);bl(w*.56,h*.36,170,'#fff8c8',.95);for(let i=0;i<w;i+=7){let y=h*(.47+.02*Math.sin(i*.02)+.015*Math.random());g.fillStyle='#2f5a38';g.beginPath();g.arc(i,y+8,R(8,18),0,7);g.fill()}}
 if(H.key==='sea'){gr([[0,'#c9fff6'],[.12,'#6fe0e4'],[.34,'#1f93ae'],[.52,'#0c5a74'],[1,'#052a3c']]);g.globalCompositeOperation='lighter';for(let i=0;i<46;i++){let x=R(0,w);g.globalAlpha=R(.03,.11);g.fillStyle='#d8fff8';g.beginPath();g.moveTo(x,0);g.lineTo(x+R(10,34),0);g.lineTo(x+R(20,90),h*R(.4,.6));g.lineTo(x-R(10,60),h*R(.4,.6));g.fill()}g.globalAlpha=1;g.globalCompositeOperation='source-over'}
 })}
// 会場ごとの地形と生きもの。戻り値は毎こまの動き
function props(H,W,bendM,basic){const T=K.T,{s}=W,{glow,rnd,canvasTex}=K,add=m=>{m.frustumCulled=false;s.add(m);return m},B=o=>bendM(basic(o)),mv=[];
 if(H.key==='fire'){let tx=canvasTex('v3volc',256,256,(g,w,h)=>{let l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,'#ff7a28');l.addColorStop(.14,'#7a2412');l.addColorStop(.5,'#2c0c0a');l.addColorStop(1,'#120506');g.fillStyle=l;g.fillRect(0,0,w,h);g.lineCap='round';for(let i=0;i<13;i++){let x=Math.random()*w,y=0;g.strokeStyle=i%3?'#ff8a2e':'#ffd070';g.lineWidth=rnd(2,6);g.beginPath();g.moveTo(x,y);while(y<h*rnd(.5,1)){x+=rnd(-9,9);y+=rnd(10,22);g.lineTo(x,y)}g.stroke()}});
  for(const [x,z,r,h] of [[-30,-58,22,30],[26,-70,28,40],[-62,-40,26,26],[62,-46,24,30],[2,-96,34,30],[-44,30,20,22],[46,28,20,24]]){let g=new T.CylinderGeometry(r*.16,r,h,14,6,true),a=g.attributes.position;for(let i=0;i<a.count;i++){let k=rnd(.88,1.12);a.setX(i,a.getX(i)*k);a.setZ(i,a.getZ(i)*k)}let m=add(new T.Mesh(g,B({map:tx})));m.position.set(x,h/2-4,z);let q=glow(0xff6a20,r*1.5,.75);q.position.set(x,h-3,z);q.material.fog=false;s.add(q);q.userData.p=[x,h-3,z];q.userData.r=r*1.5;mv.push((t,dt,ve)=>{let k=vbend(...q.userData.p,ve);q.position.set(k[0],k[1],k[2]);q.scale.setScalar(q.userData.r*k[3]*(1+.08*Math.sin(t*2+x)));})}}
 if(H.key==='sky'){let rk=new T.IcosahedronGeometry(1,1),a=rk.attributes.position;for(let i=0;i<a.count;i++)if(a.getY(i)>0)a.setY(i,a.getY(i)*.28);let col=[];for(let i=0;i<a.count;i+=3){let up=(a.getY(i)+a.getY(i+1)+a.getY(i+2))/3,k=rnd(.75,1.1),q=up>.05?[.52*k,.50*k,.82*k]:[.20*k,.18*k,.36*k];col.push(...q,...q,...q)}rk.setAttribute('color',new T.Float32BufferAttribute(col,3));
  for(const [x,y,z,r] of [[-9,3.5,-15,1.7],[10,5.5,-18,2.2],[-15,8,-26,3.0],[17,2,-10,2.2],[-13,1,2,1.6],[13,3,8,1.7],[-22,6,-8,3.2],[24,9,-30,4.4],[-7,9.5,-34,2.4]]){let m=add(new T.Mesh(rk,B({vertexColors:true})));m.scale.set(r,r*1.1,r);m.rotation.y=rnd(0,6);m.position.set(x,y,z);mv.push(t=>{m.position.y=y+Math.sin(t*.8+x)*.25})}
  for(let i=0;i<20;i++){let q=new T.Sprite(new T.SpriteMaterial({map:K.soft(),color:i%2?0x8f88cc:0xc9c6f4,transparent:true,opacity:.34,depthWrite:false,fog:false})),b=[rnd(-40,40),rnd(-3.4,-1),rnd(-46,-12)],w=rnd(9,20);s.add(q);mv.push((t,dt,ve)=>{let k=vbend(b[0]+Math.sin(t*.1+i)*2,b[1],b[2],ve);q.position.set(k[0],k[1],k[2]);q.scale.set(w*k[3],w*.36*k[3],1)})}
  // 稲妻：ときどき一瞬だけ光る
  let bolts=[];for(let i=0;i<5;i++){let P=[],x=0,y=0,seg0=[];while(y>-26){let nx=x+rnd(-2.0,2.0),ny=y-rnd(1.6,3.0);seg0.push([x,y,nx,ny,.20]);if(Math.random()<.28){let bx=nx,by=ny,sg=Math.random()<.5?-1:1;for(let j=0;j<4;j++){let ex=bx+sg*rnd(.6,1.8),ey=by-rnd(.8,1.8);seg0.push([bx,by,ex,ey,.09]);bx=ex;by=ey}}x=nx;y=ny}for(const [a1,b1,c1,d1,w] of seg0)P.push(a1-w,b1,0,a1+w,b1,0,c1+w,d1,0,a1-w,b1,0,c1+w,d1,0,c1-w,d1,0);
   let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));let m=add(new T.Mesh(g,basic({color:0xf2f0ff,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false})));let q=glow(0xb9b8ff,34,0);q.material.fog=false;s.add(q);let bx=[-20,16,-6,27,-33][i],bz=[-46,-54,-70,-40,-36][i];mv.push((t,dt,ve)=>{let c=(t*.55+i*.37)%1.9,o=c<.05?1:c<.10?.25:c<.17?.95:c<.34?(.34-c)*5:0;m.material.opacity=o*(1-ve);q.material.opacity=.5*o*(1-ve);m.position.set(bx,24,bz);q.position.set(bx,18,bz)})}}
 if(H.key==='earth'){let tx=canvasTex('v3bark',128,256,(g,w,h)=>{g.fillStyle='#4a4630';g.fillRect(0,0,w,h);for(let i=0;i<150;i++){g.strokeStyle=['#2c2c1c','#6a6440','#3a4a26','#7f8a4a'][i&3];g.globalAlpha=.5;g.lineWidth=rnd(1,5);let x=Math.random()*w;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+rnd(-14,14),h*.3,x+rnd(-14,14),h*.7,x+rnd(-10,10),h);g.stroke()}g.globalAlpha=1;let l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,'#8fbf5a55');l.addColorStop(1,'#0c1a0ccc');g.fillStyle=l;g.fillRect(0,0,w,h)});
  for(const [x,z,r,h] of [[-14,-22,2.4,60],[15,-27,3.0,64],[-27,-12,3.2,60],[29,-9,3.0,60],[-9,-44,3.4,76],[21,-52,4,84],[-34,14,3,56],[33,16,3,56],[3,-66,4.6,96]]){let g=new T.CylinderGeometry(r*.62,r,h,11,8,true),a=g.attributes.position;for(let i=0;i<a.count;i++){let y=a.getY(i)/h+.5,f=1+Math.pow(1-y,7)*1.6+Math.sin(Math.atan2(a.getZ(i),a.getX(i))*5)*.09;a.setX(i,a.getX(i)*f+Math.sin(y*3+x)*.7);a.setZ(i,a.getZ(i)*f)}let m=add(new T.Mesh(g,B({map:tx})));m.position.set(x,h/2-3.2,z);
   for(let i=0;i<4;i++){let q=new T.Sprite(new T.SpriteMaterial({map:canvasTex('v3leafs',128,128,g=>{for(let j=0;j<240;j++){let a=Math.random()*6.28,d=Math.pow(Math.random(),.6)*56;g.fillStyle=['#2f6a30','#4f9a3c','#86c84e','#234f28'][j&3];g.beginPath();g.ellipse(64+Math.cos(a)*d,64+Math.sin(a)*d*.72,7,3.4,a,0,7);g.fill()}}),transparent:true,depthWrite:false,fog:true})),b=[x+rnd(-5,5),rnd(9.5,17),z+rnd(-3,3)],w=rnd(9,15);s.add(q);mv.push((t,dt,ve)=>{let k=vbend(b[0]+Math.sin(t*.4+i+x)*.15,b[1],b[2],ve);q.position.set(k[0],k[1],k[2]);q.scale.set(w*k[3],w*.62*k[3],1)})}}}
 if(H.key==='sea'){let fg=new T.BufferGeometry();fg.setAttribute('position',new T.Float32BufferAttribute([.5,0,0, 0,.16,0, -.34,0,0, .5,0,0, -.34,0,0, 0,-.16,0, -.28,0,0, -.62,.17,0, -.54,0,0, -.28,0,0, -.54,0,0, -.62,-.17,0],3));
  let N=64,m=new T.InstancedMesh(fg,B({side:T.DoubleSide}),N),o=new T.Object3D(),cc=new T.Color(),F=[];m.material.customProgramCacheKey=()=>'fish';m.material.onBeforeCompile=()=>{};for(let i=0;i<N;i++){let k=i%4;F.push({r:[11,17,14,22][k]+rnd(-1.8,1.8),y:[4,7,1.5,10][k]+rnd(-1.1,1.1),a:[0,2,4,1][k]+rnd(-.5,.5),v:[.24,-.17,.2,-.13][k],s:rnd(.7,1.3)});m.setColorAt(i,cc.set(['#ffb86a','#d8f4ff','#ff8a7a','#8fe0ff'][k]))}add(m);
  mv.push((t,dt,ve)=>{m.visible=ve<.6;F.forEach((q,i)=>{let a=q.a+t*q.v;o.position.set(Math.cos(a)*q.r,q.y+Math.sin(t+i)*.12,Math.sin(a)*q.r*.8-19);o.rotation.set(0,-a+(q.v>0?-Math.PI/2:Math.PI/2)+Math.sin(t*7+i)*.18,0);o.scale.setScalar(q.s);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.instanceMatrix.needsUpdate=true});
  let ct=canvasTex('v3coral',64,128,(g,w,h)=>{let l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,'#ffc0b0');l.addColorStop(1,'#7a2a50');g.fillStyle=l;g.fillRect(0,0,w,h)}),kt=canvasTex('v3kelp',64,128,(g,w,h)=>{let l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,'#5fe0a0');l.addColorStop(1,'#0c4a44');g.fillStyle=l;g.fillRect(0,0,w,h)});
  for(const [x,z,k] of [[-9,-13,0],[10,-14,1],[-14,-4,1],[15,-3,0],[-12,9,0],[13,10,1],[-19,-20,1],[21,-24,0],[-6,-30,0],[8,-36,1]])for(let i=0;i<7;i++){let h=k?rnd(5,11):rnd(1.6,3.8),g=k?new T.PlaneGeometry(.5,h,1,8):new T.CylinderGeometry(.10,.30,h,6,3);g.translate(0,h/2,0);if(k){let a=g.attributes.position;for(let j=0;j<a.count;j++)a.setX(j,a.getX(j)+Math.sin(a.getY(j)*.8+i)*.4)}let m=add(new T.Mesh(g,B({map:k?kt:ct,side:T.DoubleSide})));m.position.set(x+rnd(-1.6,1.6),-3.4,z+rnd(-1.6,1.6));m.rotation.set(k?0:rnd(-.5,.5),rnd(0,6),k?0:rnd(-.5,.5));if(k)mv.push(t=>{m.rotation.z=Math.sin(t*.9+i+x)*.10})}
  for(let i=0;i<7;i++){let q=glow(i%2?0xffa8d8:0x9fe8ff,1,.55),b=[rnd(-15,15),rnd(3,12),rnd(-26,-8)],w=rnd(1.4,2.8);q.material.fog=false;s.add(q);mv.push((t,dt,ve)=>{let k=vbend(b[0],b[1]+Math.sin(t*.7+i)*.7,b[2],ve);q.position.set(k[0],k[1],k[2]);let p=1+.14*Math.sin(t*2.4+i);q.scale.set(w*p*k[3],w*(2-p)*.8*k[3],1)})}}
 return (t,dt,ve)=>mv.forEach(f=>f(t,dt,ve))}
// 会場と、札を作る道具。開幕で組み立てたものを、対戦中のカメラ演出でもそのまま使う
let stage=null;
function world(backT){const H=TH[vtype()]||TH['神秘'],th=!!H.key;const {T,renderer,env,canvasTex,ray,glow,points}=K;
 let s=new T.Scene(),cam=new T.PerspectiveCamera(56,1,.1,420),R=renderer();s.fog=new T.FogExp2(H.fog||0x0d303c,H.dens||.0105);
 // ---- 会場 ----
 let bend={value:0},bendM=m=>{let ob=m.onBeforeCompile;m.onBeforeCompile=(q,r)=>{ob&&ob.call(m,q,r);q.uniforms.bend=bend;q.vertexShader=GL+q.vertexShader.replace('#include <project_vertex>','vec4 mvPosition=viewMatrix*vec4(vbend((modelMatrix*vec4(transformed,1.)).xyz),1.);gl_Position=projectionMatrix*mvPosition;')};m.customProgramCacheKey=()=>'vb';return m};
 let basic=o=>new T.MeshBasicMaterial(Object.assign({toneMapped:false},o)),keep=m=>{m.userData.keep=true;return m},mats=[];
 // 焼き込んだ光を「冷たい地の光」と「灯りの当たる所」に分け、会場の色に当て直す
 let grade=(m,am=.88,cc=H.cool,cw=H.warm,cp=H.paint)=>{if(!th)return m;let ob=m.onBeforeCompile;m.onBeforeCompile=(q,r)=>{ob&&ob.call(m,q,r);q.uniforms.gc={value:new T.Vector3(...cc)};q.uniforms.gw={value:new T.Vector3(...cw)};q.uniforms.gp={value:new T.Vector3(...cp)};q.uniforms.ga={value:am};q.fragmentShader='uniform vec3 gc;uniform vec3 gw;uniform vec3 gp;uniform float ga;\n'+q.fragmentShader.replace('#include <opaque_fragment>','{float l=max(dot(outgoingLight,vec3(.30,.50,.20)),max(outgoingLight.r,outgoingLight.b)*.55),k=smoothstep(-.10,.55,(outgoingLight.r-outgoingLight.b)/(max(outgoingLight.r,outgoingLight.b)+.02));float pr=k*smoothstep(.50,.82,(outgoingLight.r-outgoingLight.g)/(outgoingLight.r+.02));vec3 tn=mix(mix(gc,gw,k),gp*1.25,pr);outgoingLight=mix(outgoingLight,(l*1.6+.012)*tn,ga);}\n#include <opaque_fragment>')};let kk=m.customProgramCacheKey;m.customProgramCacheKey=()=>'gr'+(kk?kk.call(m):'');return m};
 let put=(k,m,mir)=>{let g=set.G[k],o=keep(new T.Mesh(g.B,m));o.position.set(...g.lo);o.scale.set(...g.s);if(mir){o.position.y=-5.4-g.lo[1];o.scale.y=-g.s[1]}o.frustumCulled=false;s.add(o);mats.push(m);return o};
 let mA=basic({map:set.tx.a}),mB=basic({map:set.tx.b}),mC=basic({map:set.tx.c}),mD=basic({vertexColors:true,side:T.DoubleSide});
 [mA,mB,mC,mD].forEach(bendM);[mA,mB,mC].forEach(m=>grade(m));if(th)grade(mD,.92,H.leaf,H.leaf,H.leaf);
 put('a',mA);put('b',mB);put('c',mC);put('d',mD);if(!th){put('b',mB,true);put('c',mC,true);put('d',mD,true)}   // 水面の映り込みは、上下さかさまの会場
 let dome=new T.Group();{let g=new T.SphereGeometry(300,40,24);g.scale(-1,1,1);let m=new T.Mesh(g,basic({map:th?skyTex(H):set.tx.sky,fog:false,depthWrite:false}));m.rotation.y=-Math.PI/2;m.renderOrder=-5;dome.add(m);s.add(dome)}
 let water=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},bend},vertexShader:GL+'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;p.xyz=vbend(p.xyz);gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:'varying vec3 w;uniform float t;void main(){vec3 v=normalize(cameraPosition-w);float d=length(cameraPosition-w);vec2 p=w.xz;float n=sin(p.x*1.3+t*.9+sin(p.y*.7+t*.4)*1.6)*sin(p.y*1.9-t*.7+sin(p.x*.6)*1.4);float f=pow(1.-clamp(v.y,0.,1.),2.2);float r=smoothstep(.55,.98,n)*(1.-smoothstep(30.,90.,d));vec3 c=vec3(.012,.055,.075)+r*vec3(.16,.26,.27)*(.35+f);gl_FragColor=vec4(c,mix(.93,.42,f)+r*.12);}'});
 if(th){let q=s.fog.color;water=new T.ShaderMaterial({transparent:true,depthWrite:true,uniforms:{t:{value:0},bend,mode:{value:H.floor},f0:{value:new T.Vector3(...H.f0)},f1:{value:new T.Vector3(...H.f1)},fgc:{value:q}},vertexShader:GL+'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;p.xyz=vbend(p.xyz);gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:'uniform vec3 fgc;\n#define FD '+H.dens.toFixed(4)+'\n'+FLOOR})}
 {let m=new T.Mesh(new T.RingGeometry(12,290,64,28),water);m.frustumCulled=false;m.rotation.x=-Math.PI/2;m.position.y=-2.7;s.add(m)}
 // ---- 卓：天面はいまの盤面の絵そのもの。上に淡いつや、まわりに金の縁 ----
 let topM=grade(basic({map:set.tx.top,fog:false}),.9,H.top,H.warm,H.warm),tp=new T.Mesh(new T.PlaneGeometry(TW,TL),topM);tp.rotation.x=-Math.PI/2;s.add(tp);
 let sheen=new T.MeshStandardMaterial({color:0,metalness:0,roughness:.34,envMap:env,envMapIntensity:1.1,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false});
 {let m=new T.Mesh(new T.PlaneGeometry(TW,TL),sheen);m.rotation.x=-Math.PI/2;m.position.y=.002;s.add(m)}
 let gold=new T.MeshStandardMaterial({color:0xe0b45c,metalness:.9,roughness:.3,envMap:env,envMapIntensity:1.6,emissive:0x6b4a18,emissiveIntensity:.35,fog:false});
 {let W=TW+.30,L=TL+.30,sh=new T.Shape([[-W/2,-L/2],[W/2,-L/2],[W/2,L/2],[-W/2,L/2]].map(q=>new T.Vector2(...q))),h=new T.Path([[-TW/2,-TL/2],[-TW/2,TL/2],[TW/2,TL/2],[TW/2,-TL/2]].map(q=>new T.Vector2(...q)));sh.holes.push(h);
  let m=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.06,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:3}),gold);m.rotation.x=-Math.PI/2;m.position.y=-.05;s.add(m)}
 let moon=new T.DirectionalLight(0xbfe0ff,1.5);moon.position.set(-6,12,-6);let warm=new T.DirectionalLight(0xffd9a0,2.2);warm.position.set(5,7,9);s.add(moon,warm,new T.AmbientLight(0x90a8c0,.7));
 // 灯り・月の光の筋・大きな金の輪・舞う葉と光の粒
 let lamps=set.lamps.map(p=>{let g=glow(H.lamp||0xffa040,2.6,.5);g.position.set(...p);g.userData.p=p;g.material.fog=false;s.add(g);return g});
 let shafts=[];for(let i=0;i<4;i++){let m=new T.Mesh(new T.PlaneGeometry(3.4,34),basic({map:ray(),color:H.shaft||0x9fd0e0,transparent:true,opacity:.10,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));m.position.set(3+i*2.6,8,-13+i*2);m.rotation.z=-.42;s.add(m);shafts.push(m)}
 let hoop=[];for(const [r,y,z] of [[11.5,1.5,-12.6],[13.2,.5,-12.9]]){let m=new T.Mesh(new T.TorusGeometry(r,.045,8,120),new T.MeshStandardMaterial({color:0xe2ab45,metalness:1,roughness:.3,envMap:env,envMapIntensity:1.4,emissive:0x8a5a18,emissiveIntensity:.5}));bendM(m.material);m.material.customProgramCacheKey=()=>'vbs';m.frustumCulled=false;m.position.set(0,y,z);s.add(m);hoop.push(m)}
 let N=46,lf=new T.InstancedMesh((()=>{let q=new T.Shape();q.moveTo(-.11,0);q.quadraticCurveTo(-.02,.075,.12,0);q.quadraticCurveTo(-.02,-.075,-.11,0);return new T.ShapeGeometry(q,5)})(),basic({side:T.DoubleSide}),N),ld=[],cc=new T.Color();for(let i=0;i<N;i++){ld.push({x:K.rnd(-11,11),y:K.rnd(-1,11),z:K.rnd(-10,24),v:K.rnd(.5,1.1),p:Math.random()*6});lf.setColorAt(i,cc.set((H.bits||['#c8641e','#e09030','#a83418','#e6b04a'])[i&3]))}lf.frustumCulled=false;s.add(lf);let O=new T.Object3D();
 let dust=points(90,H.mote||0xffd88a,th?.12:.085,()=>({x:K.rnd(-6,6),y:K.rnd(-1,6),z:K.rnd(-7,9),v:K.rnd(.1,.45),p:Math.random()*6}));dust.material.fog=false;s.add(dust);

 // ---- カード：角の丸い、厚みのある札 ----
 const rr=(w,h,r)=>{let q=new T.Shape(),x=w/2,y=h/2;q.moveTo(-x+r,-y);q.lineTo(x-r,-y);q.absarc(x-r,-y+r,r,-Math.PI/2,0);q.lineTo(x,y-r);q.absarc(x-r,y-r,r,0,Math.PI/2);q.lineTo(-x+r,y);q.absarc(-x+r,y-r,r,Math.PI/2,Math.PI);q.lineTo(-x,-y+r);q.absarc(-x+r,-y+r,r,Math.PI,Math.PI*1.5);return q};
 const face=(w,h,flip)=>{let g=new T.ShapeGeometry(rr(w,h,w*.05),5),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(flip?-1:1)*p.getX(i)/w+.5,p.getY(i)/h+.5);return g};
 let edge=new T.MeshStandardMaterial({color:0xcfae6a,metalness:.7,roughness:.4,envMap:env,envMapIntensity:1.1,fog:false}),shadowT=canvasTex('v3sh',64,64,g=>{/* iPhoneは g.filter のぼかしが効かないので、薄い四角を重ねて影のにじみを作る */g.fillStyle='rgba(0,0,0,.16)';for(let i=0;i<14;i++){let q=6+i*1.1;g.beginPath();g.moveTo(32,q);g.arcTo(64-q,q,64-q,64-q,7);g.arcTo(64-q,64-q,q,64-q,7);g.arcTo(q,64-q,q,q,7);g.arcTo(q,q,64-q,q,7);g.closePath();g.fill()}});
 // つやと、見る角度で流れる虹の箔
 let plain={value:0};   // 1に近づくほど、2D盤面と同じ「絵そのまま」の色になる
 const skin=(map,foil)=>{let m=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.42,metalness:.42,roughness:.27,envMap:env,envMapIntensity:1.25,fog:false});
  m.onBeforeCompile=q=>{q.uniforms.foil={value:foil};q.uniforms.plain=plain;q.fragmentShader='uniform float foil;uniform float plain;\n'+q.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor.rgb=mix(gl_FragColor.rgb,linearToOutputTexel(texture2D(map,vMapUv)).rgb,plain);').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{vec3 vd=normalize(vViewPosition);float a=dot(normal,vd);float l=dot(diffuseColor.rgb,vec3(.33));float h=vMapUv.x*1.3+vMapUv.y*.8+a*3.2;vec3 rb=.5+.5*cos(6.2832*(h+vec3(0.,.33,.67)));float band=pow(.5+.5*sin(h*7.),6.);totalEmissiveRadiance+=foil*(rb*.22*smoothstep(.15,.8,l)+vec3(1.,.93,.75)*band*.16);}')};return m};
 const card=(w,h,front,foil=.5)=>{let g=new T.Group(),t=Math.max(.02,w*.022),b=new T.Mesh(new T.ExtrudeGeometry(rr(w,h,w*.05),{depth:t,bevelEnabled:false,curveSegments:5}),edge);b.position.z=-t;let f=new T.Mesh(face(w,h),front?skin(front,foil):edge),k=new T.Mesh(face(w,h,true),skin(backT,.25));f.position.z=.002;k.position.z=-t-.002;k.rotation.y=Math.PI;g.add(b,f,k);
  let sd=new T.Mesh(new T.PlaneGeometry(w*1.65,h*1.65),basic({map:shadowT,transparent:true,opacity:0,depthWrite:false,fog:false}));sd.rotation.x=-Math.PI/2;sd.position.y=.006;s.add(g,sd);g.userData={sd,t};return g};
 const flat=new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,0,0)),up=new T.Vector3(0,1,0),q1=new T.Quaternion(),q2=new T.Quaternion(),E=new T.Euler();
 const lie=(o,x,y,z,a=0,flip=0)=>{q2.setFromAxisAngle(up,a);o.quaternion.copy(q2).multiply(flat);if(flip){q1.setFromAxisAngle(new T.Vector3(0,1,0),flip*Math.PI);o.quaternion.multiply(q1)}o.position.set(x,y,z)};
 const shade=(o,op=.6)=>{let d=o.userData.sd,y=Math.max(0,o.position.y);d.visible=o.visible;d.position.x=o.position.x+y*.12;d.position.z=o.position.z+y*.1;d.material.opacity=op/(1+y*.9);d.scale.setScalar(1+y*.16)};
 let live=th?props(H,{s},bendM,basic):()=>0;
 let spare=card(.1,.1,backT);spare.visible=spare.userData.sd.visible=false;   // 札の描き方を覚えさせておくための、見えない1枚
 s.traverse(o=>{o.userData.keep=true});
 return {H,live,s,cam,R,bend,basic,dome,water,topM,sheen,gold,lamps,shafts,hoop,lf,ld,N,O,dust,plain,rr,edge,skin,card,flat,up,q1,q2,E,lie,shade}}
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
 const SHS=[[0,'shLift'],[.46,'shSplit'],[.72,'shBend'],[1,'shRiffle'],[1.66,'shPush'],[1.84,'shFall'],[2.24,'shTwist']];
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
  let tEnd=0;play(host,s,cam,(t,dt)=>{
   tEnd=t;if(run.done){done();return false}if(t>.02)once('cv',()=>introCover(false));
   let v=cm(t),a=v[7],ve=tilt?io(seg(t,TS,TF-.05)):0;cam.position.set(v[0],v[1],v[2]);cam.up.set(0,1-a,-a).normalize();cam.fov=v[6]*(tilt?1+(wide-1)*(1-ve):a>=1?1:1+(wide-1)*(1-a));if(ve){let fh=innerHeight+(bh-innerHeight)*ve;cam.aspect=innerWidth/fh;cam.setViewOffset(innerWidth,fh,off[0]*ve,off[1]*ve,innerWidth,innerHeight)}cam.updateProjectionMatrix();bend.value=ve;dome.rotation.x=-F.phi*ve;cam.lookAt(look.set(v[3],v[4],v[5]));
   veil.style.opacity=1-seg(t,.05,.55);lab.style.opacity=seg(t,3.0,3.3)*(1-seg(t,4.15,4.4));
   W.live(t,dt,ve);water.uniforms.t.value=t;let end=seg(t,TS,TF-.05);sheen.opacity=1-end*(tilt?.75:1);if(tilt)gold.envMapIntensity=1.6-.85*ve;plain.value=io(seg(t,TS,TF-.05));
   lamps.forEach((g,i)=>{g.material.opacity=(.46+.08*Math.sin(t*7+i*2.3)+.05*Math.sin(t*17+i))*(1-.12*ve);if(ve){let q=vbend(...g.userData.p,ve);g.position.set(q[0],q[1],q[2]);g.scale.setScalar(2.6*(q[3]+(1-q[3])*.06))}});shafts.forEach((m,i)=>m.material.opacity=(.09+.03*Math.sin(t*.8+i))*(1-ve));
   hoop.forEach((m,i)=>m.rotation.z=t*(i?-.05:.07));if(V3.shot&&t>TF){V3.shot({T,R,s,cam,H,SH,PL,fly,land,lf,dust,veil,lab});return true}
   for(let i=0;i<N;i++){let q=ld[i];q.y-=q.v*dt*(W.H.rise?-W.H.rise*.6:1);if(q.y<-1.6)q.y=10;if(q.y>10.5)q.y=-1.5;O.position.set(q.x+Math.sin(t*.9+q.p)*.8,q.y,q.z+Math.cos(t*.7+q.p)*.5);O.rotation.set(t*1.7*q.v+q.p,t*1.1+q.p,q.p);O.scale.setScalar(Math.max(.001,1-end*1.6)*seg(cam.position.distanceTo(O.position),1.6,4));O.updateMatrix();lf.setMatrixAt(i,O.matrix)}lf.instanceMatrix.needsUpdate=true;
   dust.step(q=>{q.y+=q.v*dt*(W.H.rise||1);q.x+=Math.sin(t+q.p)*.003;if(q.y>6)q.y=-1});dust.material.opacity=.8*(1-end);
   // 主神：伏せた札が光の柱の中で立ち上がり、最後に卓へ下りる
   H.forEach((h,i)=>{let o=h.o,st=stand[i],r0=2.15+i*.28,k=out(seg(t,r0,r0+.75)),dn=io(seg(t,4.2+i*.13,4.95+i*.13));
    let x=h.q.x+(st.p[0]-h.q.x)*k*(1-dn),z=h.z+(st.p[2]-h.z)*k*(1-dn),y=.03+(st.p[1]-.03)*k*(1-dn)+Math.sin(dn*Math.PI)*.9;
    E.set(-Math.PI/2*(1-k),(1-k)*Math.PI+st.y*k+Math.sin(t*1.5+i*2)*.07*k,Math.sin(t*1.1+i)*.02*k,'YXZ');q1.setFromEuler(E);if(k<1){/* 伏せた状態から、ひねりながら起きる */q2.setFromEuler(new T.Euler(-Math.PI/2,Math.PI,0,'XYZ'));q1.copy(q2).slerp(new T.Quaternion().setFromEuler(new T.Euler(0,st.y,0)),k)}
    if(dn>0)q1.slerp(flat,dn);o.quaternion.copy(q1);o.position.set(x,y,z);o.scale.setScalar(1+(st.s-1)*k*(1-dn));shade(o,.7);
    let l=land[i],b=t-(4.95+i*.13);l.b.position.set(x,4.4,z);l.b.rotation.y=Math.atan2(cam.position.x-x,cam.position.z-z);l.b.material.opacity=.55*seg(t,r0-.05,r0+.2)*(1-seg(t,r0+.35,r0+1.1));
    if(b>-.05){once('l'+i,()=>SE.play('land',{v:.4,pan:i?.25:-.25}));l.m.material.opacity=Math.max(0,.9-b*1.7);l.m.scale.setScalar(1.6+Math.max(0,b)*6)}else l.m.material.opacity=0;if(t>r0)once('r'+i,()=>SE.play('rise',{pan:i?-.3:.3}))});
   // 神殿の札が並ぶ
   SH.forEach((h,i)=>{let k=out(seg(t,h.t0,h.t0+.34));if(t>h.t0+.16)once('h'+i,()=>SE.play('place',{v:.3,pan:h.q.x*.12}));h.o.visible=k>0;lie(h.o,h.q.x,.02+(1-k)*1.6,h.q.z,0);shade(h.o,.5)});
   // 山札：切ってから配る
   PL.forEach((P,j)=>P.g.forEach((o,i)=>{if(!j&&t>4.95){riffle(P,o,i,seg(t,4.95,7.6));return}lie(o,P.q.x,.02+i*.022,P.q.z,0,1)}));shuffleMe(t);
   fly.forEach(f=>{let P=pile[f.me?'me':'foe'];
    if(!f.me){let k=io(seg(t,f.t0,f.t0+.42));f.o.visible=k>0;if(!k){f.o.userData.sd.visible=false;return}lie(f.o,P.x+(f.q.x-P.x)*k,.24+Math.sin(k*Math.PI)*.8-.18*k+(f.n||0)*.012,P.z+(f.q.z-P.z)*k,f.q.a*k,1);f.o.scale.setScalar(P.w/f.q.w+(1-P.w/f.q.w)*k);shade(f.o,.4);return}
    let k=out(seg(t,f.t0,f.t0+.42)),b=io(seg(t,TS-.05+f.n*.04,TS+.58+f.n*.04)),v=slot(f.n),y0=.06+(f.n||0)*.012;f.o.visible=k>0;if(!k){f.o.userData.sd.visible=false;return}
    let px=DC.x+(v.x-DC.x)*k,py=1.0+(v.y-1.0)*k+Math.sin(k*Math.PI)*.35,pz=DC.z+(v.z-DC.z)*k,sc=cw/f.q.w*(.55+.45*k);
    q2.setFromAxisAngle(new T.Vector3(0,1,0),Math.PI*(1-k));q1.copy(fq).multiply(q2);q2.setFromAxisAngle(new T.Vector3(0,0,1),(f.n%2?1:-1)*1.1*(1-k)*(1-k));q1.multiply(q2);
    if(b>0){q2.setFromAxisAngle(W.up,f.q.a).multiply(flat);q1.slerp(q2,b)}
    f.o.quaternion.copy(q1);f.o.position.set(px+(f.q.x-px)*b,py+(y0-py)*b+Math.sin(b*Math.PI)*.25,pz+(f.q.z-pz)*b);f.o.scale.setScalar(sc+(1-sc)*b);if(b>.6)shade(f.o,.4);else f.o.userData.sd.visible=false});
   // シャッフルの音：shuffleMe の動き（u=t-T0）の区切りごとに、その動きに合わせて作った音を鳴らす。中のカード1枚ずつの音は tools/sfx/game.py で同じ式から置いてある
   for(const [q,k] of SHS)if(t>=T0+q)once(k,()=>SE.play(k,{late:t-T0-q}));
   if(t>T0-.5)once('dk',()=>SE.duck(.55,.6));if(t>TR+.9)once('du',()=>SE.duck(1,.9));
   // 手札：1枚開くたびに少しずつ高く、置き場所の向きから。最後は手元へ順に置く
   fly.forEach(f=>{if(!f.me)return;if(t>=f.t0)once('o'+f.n,()=>SE.play('flip',{v:1,pan:slot(f.n).x*.5,rate:.94+f.n*.045}));let q=TS+.50+f.n*.04;if(t>=q)once('p'+f.n,()=>SE.play('place',{v:.38,pan:(f.n/Math.max(1,nH-1)-.5)*.8}))});
   if(t>=TF){let A=document.querySelector('.arena.duel');once('x',()=>{A&&A.classList.remove('intro');if(tool.sign)tool.sign()});host.style.opacity=1-seg(t,TF+.05,TF+.45);if(t>=TF+.5){done();return false}}
   return true},{dpr:1.5,end(){if(tEnd<TF)SE.stop();/* 途中で飛ばしたら、鳴っている音も止める */own.forEach(q=>q.dispose());deck.free();done();setTimeout(()=>{sweep();if(!document.querySelector('.arena.duel')||!V3.tilt())drop()},0)}});
  if(run.done)done()})};
// 演出に入らず終わったときも、会場をメモリから下ろす
// 開幕演出の途中でホームへ戻ったときは、演出の後始末で対戦画面が描き直されないように止める
{const h=home;home=function(){introCover(false);if(introRun){let r=introRun;r.done=true;introRun=null;busy=false;r.timers.forEach(clearTimeout);r.nodes.forEach(n=>n.remove());if(r.wake)r.wake();if(window.G3)G3.stop()}drop();return h.apply(this,arguments)}}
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
  if(stage&&stage.H!==(TH[vtype()]||TH['神秘']))dropStage();if(!stage){let bt=await texReady('cards/card_back.webp');if(!bt||!set||!canCutNow())return false;stage=world(bt)}W=stage;
  still(arena);let M=measure(arena),{bh,off,camF,spot}=M,fp=camF.position,{s,cam,card,lie,shade,basic}=W;
  host=document.createElement('div');host.className='v3-host v3-cut';let speed=1;host.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();speed=3.2});for(const k of ['click','pointerup','touchend'])host.addEventListener(k,e=>{e.preventDefault();e.stopPropagation()});
  let add=o=>{s.add(o);own.push(o);return o};
  // 札の絵が読み終わっていないと演出を飛ばしてしまうので、少しだけ待つ
  await Promise.race([Promise.all([...arena.querySelectorAll('.zone .unit .gc img')].map(i=>i.complete&&i.naturalWidth?0:i.decode().catch(()=>0))),new Promise(r=>setTimeout(r,700))]);
  let U=new Map();{const g0=U.get.bind(U);U.get=e=>g0(e)||(e&&e.id?[...U.values()].find(q=>q.el.id===e.id):undefined)}   // 描き直しで部品が入れ替わっていても、同じ札を見つける
  for(const el of arena.querySelectorAll('.zone .unit[id]')){if(el.style.visibility==='hidden')continue;let q=spot(el),tx=unitTex(el);if(!tx)return false;own.push(tx);if(window.__g3test)(window.__spots=window.__spots||{})[el.id]=[el.getBoundingClientRect()].map(r=>[r.left+r.width/2,r.top+r.height/2,el.offsetWidth])[0];let o=card(q.w,q.h,tx,.35);U.set(el,{o,q,tx,el,foe:!!el.closest('.zone.foe')})}
  let shT=canvasTex('v3shrine',96,128,(g,w,h)=>{let l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,'#24387e');l.addColorStop(1,'#101a48');g.fillStyle=l;g.fillRect(0,0,w,h);g.strokeStyle='#d8b05a';g.lineWidth=5;g.strokeRect(4,4,w-8,h-8);g.fillStyle='#e6c274';g.beginPath();g.moveTo(48,34);g.lineTo(74,52);g.lineTo(22,52);g.fill();for(let i=0;i<4;i++)g.fillRect(27+i*12,56,6,24);g.fillRect(22,82,52,6)});
  for(const el of arena.querySelectorAll('.zone .back')){let q=spot(el),o=card(q.w,q.h,shT,.2);lie(o,q.x,.02,q.z);shade(o,.5)}
  for(const el of arena.querySelectorAll('.pile-deck')){let q=spot(el);for(let i=0;i<6;i++)lie(card(q.w,q.h,null,0),q.x,.02+i*.03,q.z,0,1)}
  let rt=canvasTex('v3ring',128,128,g=>{let r=g.createRadialGradient(64,64,30,64,64,63);r.addColorStop(0,'#fff0');r.addColorStop(.7,'#ffffff');r.addColorStop(1,'#fff0');g.fillStyle=r;g.fillRect(0,0,128,128)});
  const ring=col=>{let m=add(new T.Mesh(new T.PlaneGeometry(1,1),basic({map:rt,color:col,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false})));m.rotation.x=-Math.PI/2;return m},spr=(col,z,o=0)=>{let g=glow(col,z,o);g.material.fog=false;g.material.depthTest=false;g.renderOrder=6;return add(g)};
  // 札のふちの光（卓の上に敷く、にじんだ四角）
  let ht=K.TXA||K.soft();
  const halo=(col,w,h)=>{let m=add(new T.Mesh(new T.PlaneGeometry(w*1.68,h*1.461),basic({map:ht,color:col,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false})));return m};
  const sparks=(col,n=60)=>{let q=points(n,col,.13,()=>({x:0,y:-9,z:0,vx:0,vy:0,vz:0}));q.material.fog=false;add(q);let on=false;q.fire=(x,y,z,dz,k=1)=>{on=true;q.userData.d.forEach(d=>{let a=Math.random()*6.283,r=K.rnd(.5,3.6)*k;d.x=x;d.y=y;d.z=z;d.vx=Math.cos(a)*r;d.vz=Math.sin(a)*r*.7+dz*1.6;d.vy=K.rnd(.4,4.2)*k})};q.run=(dt,o)=>{if(!on)return;q.step(d=>{d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;d.vy-=7*dt;if(d.y<.03){d.y=.03;d.vy*=-.3}});q.material.opacity=o};return q};
  let v=new T.Vector3();
  const text=(cls,html)=>{let e=document.createElement('b');e.className='cutt '+cls;e.innerHTML=html;e.dataset.t=e.textContent;host.appendChild(e);return {at(x,y,z,o,sc=1){v.set(x,y,z).project(cam);e.style.transform='translate(-50%,-50%) translate('+Math.max(60,Math.min(innerWidth-60,(v.x+1)/2*innerWidth)).toFixed(1)+'px,'+((1-v.y)/2*innerHeight).toFixed(1)+'px) scale('+sc+')';e.style.opacity=o}}};
  // 札を置く：pit=手前/奥への傾き、roll=ひねり
  let qa=new T.Quaternion(),qe=new T.Euler();const pose=(u,x,y,z,pit=0,yaw=0,roll=0)=>{qe.set(-Math.PI/2+pit,yaw,roll,'YXZ');u.o.quaternion.setFromEuler(qe);u.o.position.set(x,y,z);shade(u.o,.65)};
  const rest=u=>pose(u,u.q.x,.02,u.q.z);U.forEach(rest);
  let P=plan({T,U,card,add,ring,spr,halo,sparks,text,pose,rest,shards:(tx,w,h)=>{let r=shards(tx,w,h);r.L.forEach(q=>{q.o.visible=false;add(q.o)});own.push(r.m);return r},spot});if(!P)return false;
  let cp=new T.Vector3(),cl=new T.Vector3(),home={p:[fp.x,fp.y,fp.z],l:[0,0,F.tz]},wide=Math.min(1.2,Math.max(1,.54/(innerWidth/innerHeight)));
  arena.parentNode.appendChild(host);document.body.appendChild(host);
  await new Promise(res=>{let ok=false;const fin=()=>{if(!ok){ok=true;res()}};setTimeout(fin,window.__g3test?120000:16000);let tt=0;
   play(host,s,cam,(t0,dt0)=>{let rt=1;if(P.pace&&turn!==p&&!V3.full())speed=Math.max(speed,2);if(P.pace)for(const q of P.pace)if(tt<q[0]){rt=q[1];break}V3.spd=speed;let dt=dt0*speed*rt;tt+=dt;let t=tt,D=P.D,ti=P.tin||.42,to=P.tout||.44,e=io(seg(t,.04,ti))*(P.stay?1:1-io(seg(t,D-to,D-.02))),ve=1-e,c=P.cam(t);
    cp.set(...home.p).lerp(v.set(...c.p),e);cp.y+=Math.sin(e*Math.PI)*.2;cl.set(...home.l).lerp(v.set(...c.l),e);cam.up.set(0,1,0);cam.position.copy(cp);let fv=c.f||52;cam.fov=F.fov+(fv*wide-F.fov)*e;let fh=innerHeight+(bh-innerHeight)*ve;cam.aspect=innerWidth/fh;cam.setViewOffset(innerWidth,fh,off[0]*ve,off[1]*ve,innerWidth,innerHeight);cam.updateProjectionMatrix();W.bend.value=ve;W.dome.rotation.x=-F.phi*ve;cam.lookAt(cl);cam.updateMatrixWorld();
    W.live(t,dt,ve);W.water.uniforms.t.value=t;W.sheen.opacity=.25+.45*e;W.gold.envMapIntensity=.85+.75*e;W.plain.value=1-e*.75;W.lf.visible=false;W.dust.material.opacity=.7*e;W.dust.step(q=>{q.y+=q.v*dt*(W.H.rise||1);if(q.y>6)q.y=-1});W.shafts.forEach(m=>m.material.opacity=.08*e);
    W.lamps.forEach(g=>{g.material.opacity=.46;let q=ve>.001?vbend(...g.userData.p,ve):[...g.userData.p,1];g.position.set(q[0],q[1],q[2]);g.scale.setScalar(2.6*(q[3]+(1-q[3])*.06))});
    P.act(t,dt);if(t>D-.03&&!host.sync){host.sync=1;still(arena);if(P.done)try{P.done()}catch(e){}}host.style.opacity=seg(t,0,.1)*(1-seg(t,D,D+.14));if(t>D+.15){fin();return false}return true},{dpr:1.4,end:fin})});
  return true
 }catch(e){console.error(e);return false}
 finally{cutting=null;arena.classList.remove('still');if(host)host.remove();if(stage){stage.lf.visible=true;own.forEach(o=>{if(o.isTexture||o.isMaterial)o.dispose()});sweep()}}}
// 場の札の動き（登場の下り・浮き沈み）を止まった位置に戻す。動いている途中を測ると、立体の札と盤面の札の場所がずれる
const still=a=>{a.classList.add('still');for(const el of a.querySelectorAll('.zone .unit'))for(const n of el.getAnimations())try{if(n.effect&&n.effect.getComputedTiming().iterations===Infinity)n.currentTime=0;else n.finish()}catch(e){}};
const canCutNow=()=>V3.tilt()&&!!document.querySelector('.arena.duel');
const mix=(a,b,k)=>a+(b-a)*k;
// 攻撃。o:{node,tgt(札か神殿の札),mine,col,dmg,cd,ko,koMe,unit(相手が札か),label}
// 攻撃のときにカメラを動かすか（この端末だけの設定）：ko=とどめだけ（標準）／all=いつも／off=動かさない
const ACAM={ko:'とどめだけ',all:'いつも',off:'なし（カードだけ）'};
V3.acam=()=>{try{let v=localStorage.getItem('kamigami-atkcam');return ACAM[v]?v:'ko'}catch(e){return 'ko'}};
V3.nextAcam=()=>{let k=Object.keys(ACAM),v=k[(k.indexOf(V3.acam())+1)%k.length];try{localStorage.setItem('kamigami-atkcam',v)}catch(e){}render()};
// 演出の量（この端末だけの設定）：calm=ひかえめ（標準。強いカードと撃破だけカメラ、相手の番は短く、場の札は静止）／full=たっぷり（毎回カメラ）
V3.full=()=>{try{return localStorage.getItem('kamigami-fxamt')==='full'}catch(e){return false}};
V3.nextAmt=()=>{try{localStorage.setItem('kamigami-fxamt',V3.full()?'calm':'full')}catch(e){}render()};
V3.wantStrike=ko=>{let m=V3.acam();return canCut()&&(m==='all'||m==='ko'&&ko)};
{const sp=soundPanel;soundPanel=function(){return sp.apply(this,arguments).replace(/(<button[^>]*soundOpen=false)/,(V3.tilt()?'<button class="btn3d" onclick="V3.nextAmt()">演出の量：'+(V3.full()?'たっぷり':'ひかえめ')+'</button><button class="btn3d" onclick="V3.nextAcam()">攻撃のカメラ：'+ACAM[V3.acam()]+'</button>':'')+(typeof isLite==='function'&&isLite()?'':'<button class="btn3d" onclick="V3.amb.toggle()">会場の環境音：'+(V3.amb.on()?'ON':'OFF')+'</button>')+'$1')}}
V3.strike=o=>cutScene(G=>{let a=G.U.get(o.node),b=o.unit?G.U.get(o.tgt):null;if(!a||(o.unit&&!b))return null;let A=a.q,B=b?b.q:G.spot(o.tgt),d=o.mine?1:-1,sg=(B.x-A.x)>.3?-1:(B.x-A.x)<-.3?1:(A.x>.4?-1:1);
 let t2=.98,t3=1.28,back=t3+(o.cd?.34:.10),cdT=t3+.15,D=t3+(b?(o.ko||o.koMe?1.62:1.36):.34);
 let hl=G.halo(o.col,A.w,A.h),fl=G.spr(o.col,1),fw=G.spr(0xffffff,1),rg=G.ring(o.col),sk=G.sparks(o.col,70),sk2=o.cd?G.sparks(0xffc070,36):null,ha=o.unit?null:G.halo(0xffd77a,B.w,B.h);
 let dm=b&&o.label?G.text(o.dmg?'':'guard',o.label):null,cdt=o.cd?G.text('small','−'+o.cd):null,kt=o.ko||o.koMe?G.text('kot','撃破！'):null;
 let S=o.ko?G.shards(b.tx,B.w,B.h):null,S2=o.koMe?G.shards(a.tx,A.w,A.h):null,hit=0,hit2=0,ex=B.x,ez=B.z+d*((b?B.h*.42:.25)+A.h*.30);
 const burst=(S,u,dz)=>{u.o.visible=u.o.userData.sd.visible=false;S.t=0;S.L.forEach(q=>{q.o.visible=true;q.o.position.copy(q.l).applyQuaternion(u.o.quaternion).add(u.o.position);q.o.quaternion.copy(u.o.quaternion);q.v=new G.T.Vector3(q.l.x*2.1+K.rnd(-.7,.7),K.rnd(1.1,3.4),dz*K.rnd(.6,2.6)+(-q.l.y)*1.1);q.w=new G.T.Vector3(K.rnd(-6,6),K.rnd(-6,6),K.rnd(-5,5))})};
 const fly=(S,dt)=>{S.t+=dt;let k=dt*(S.t<.10?1:S.t<.62?.22:.9);S.L.forEach(q=>{q.v.y-=5.5*k;q.o.position.addScaledVector(q.v,k);q.o.rotation.x+=q.w.x*k;q.o.rotation.y+=q.w.y*k;q.o.rotation.z+=q.w.z*k});S.m.opacity=1-seg(S.t,.62,1.0)};
 // カメラは正面から両方を収めた1か所でほぼ止め、動くのはカードだけにする。倒したときだけ、当たった所へまっすぐ1回寄る
 let mx=(A.x+B.x)/2,mz=(A.z+B.z)/2,ko=o.ko||o.koMe,K1={p:[mx*.5,6.0,mz+8.9],l:[mx*.5,.1,mz+.25]},K2={p:[mix(mx*.5,B.x,.6),3.9,B.z+5.9],l:[mix(mx*.5,B.x,.78),.15,B.z+.1]};
 return {D,done:o.done,tin:.40,cam:t=>{let k=ko?io(seg(t,t3-.04,t3+.50)):0,q=seg(t,0,t3);return {p:K1.p.map((v,i)=>mix(v,K2.p[i],k)-(i===2?.22*q:0)),l:K1.l.map((v,i)=>mix(v,K2.l[i],k)),f:50}},
  act(t,dt){let up=io(seg(t,.16,.66)),wd=io(seg(t,.58,t2)),go=Math.pow(seg(t,t2,t3),2.2),bk=io(seg(t,back,back+.5));
   // 攻める札：浮いて身を引き、前のめりに突っ込み、戻る
   let x=mix(A.x,ex,go),z=mix(A.z+d*.42*wd,ez,go),y=.02+.55*up+.18*wd*(1-go)-.22*go,pit=o.mine?.5*wd*(1-go)-.34*go+.10*up:.75*wd*(1-go)+.30*go+.12*up,yaw=-(B.x-A.x)*.07*wd;
   if(hit){let r=seg(t,t3,t3+.22);pit=mix(pit,d*.12,io(r));y=mix(y,.12,io(r));z+=d*.35*io(r)}
   if(bk>0&&!(o.koMe&&hit2)){x=mix(x,A.x,bk);z=mix(z,A.z,bk);y=mix(y,.02,bk)+Math.sin(bk*Math.PI)*.5;pit*=1-bk;yaw*=1-bk}
   if(!(S2&&hit2)){G.pose(a,x,y,z,pit,yaw,Math.sin(t*9)*.012*wd);hl.quaternion.copy(a.o.quaternion);hl.position.copy(a.o.position);hl.position.y-=.03}hl.material.opacity=.95*up*(1-seg(t,t3+.1,t3+.5))*(S2&&hit2?0:1);
   if(ha){ha.rotation.x=-Math.PI/2;ha.position.set(B.x,.05,B.z);ha.material.opacity=.9*seg(t,.3,.5)}
   if(t>=t2&&!this.s1){this.s1=1;SE.play(S?'dashK':'attack',{late:Math.max(0,.25-.30/(V3.spd||1))})}
   if(t>=t3&&!hit){hit=1;sfx(S?'ko':o.unit&&!o.dmg?'guard':'hit');/* 倒したときは「当たる＋砕ける」を1つにした音だけ */navigator.vibrate?.(o.ko?[30,30,50]:25);sk.fire(B.x,.35,B.z+d*B.h*.3,-d,o.ko?1.35:1);if(S)burst(S,b,-d)}
   let h=t-t3;fl.position.set(B.x,.4,B.z+d*B.h*.25);fw.position.copy(fl.position);fl.scale.setScalar(2.2+h*7);fw.scale.setScalar(1.4+h*5);fl.material.opacity=h>0?Math.max(0,1-h*2.6):0;fw.material.opacity=h>0?Math.max(0,1-h*5):0;
   rg.position.set(B.x,.014,B.z);rg.scale.setScalar(1.2+Math.max(0,h)*7);rg.material.opacity=h>0?Math.max(0,.9-h*1.7):0;sk.run(dt*(o.ko&&h>.08&&h<.6?.45:1),Math.max(0,1-h*1.1));
   // 受ける札：押されて跳ね上がり、沈んで戻る（倒れるなら砕ける）
   if(b){if(S&&hit)fly(S,dt);else{let q=h>0?Math.sin(Math.PI*Math.min(1,h/.46)):0,q2=h>0?out(Math.min(1,h/.1))*(1-io(seg(h,.12,.55))):0;G.pose(b,B.x,.02+q*.42,B.z-d*q2*.35,-d*.62*q2,0,q2*.08*sg)}
    if(dm){let o1=h>0?1-seg(h,.75,1):0;dm.at(B.x,.85+Math.min(.5,Math.max(0,h)*1.6),B.z-.1,o1,h>0?mix(1.7,1,out(seg(h,0,.16))):1)}}
   if(o.cd){let g=t-cdT;if(g>=0&&!hit2){hit2=1;S2?sfx('ko',S?.6:.9):sfx('hitS',S?.6:1);/* 反撃は軽い音にして、攻撃や撃破の音を隠さない */sk2.fire(x,y+.1,z,d,.7);if(S2)burst(S2,a,d)}sk2.run(dt,Math.max(0,1-g*1.5));if(S2&&hit2)fly(S2,dt);cdt.at(S2?ex:x,(S2?.6:y)+.75,z,g>0?1-seg(g,.6,.8):0,g>0?mix(1.5,1,out(seg(g,0,.14))):1)}
   if(kt){let tk=t-(S?t3:cdT)-.12;kt.at(S?B.x:ex,.1,S?B.z+(o.mine?.5:.8):ez+.6,tk>0?1-seg(tk,1.05,1.25):0,tk>0?mix(2.1,1,out(seg(tk,0,.18))):1)}
  }}});
// しもべの登場：低いカメラの前に札が立ち、卓へ叩きつけられる
V3.summon=(el,o={})=>cutScene(G=>{let a=G.U.get(el);if(!a)return null;let A=a.q,sg=A.x>.3?-1:1,t1=.30,t2=.86,t3=1.0,D=1.78,hl=G.halo(o.col,A.w,A.h),fl=G.spr(o.col,1),r1=G.ring(o.col),r2=G.ring(0xffffff),sk=G.sparks(o.col,54),hit=0,z0=A.z+.15;
 let bm=[];for(let i=0;i<9;i++){let m=G.add(new G.T.Mesh(new G.T.PlaneGeometry(.10,1.5),new G.T.MeshBasicMaterial({map:K.ray(),color:o.col,transparent:true,opacity:0,blending:G.T.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false,side:G.T.DoubleSide})));let an=i/9*Math.PI*2+K.rnd(-.2,.2);m.rotation.set(-Math.PI/2,0,an);bm.push({m,an})}
 a.o.visible=false;
 return {D,done:o.done,pace:[[.46,.60],[.86,.34],[1.02,1],[1.36,.38],[9,.70]],tin:.34,tout:.42,cam:t=>{let k=seg(t,0,D),q=io(seg(t,t2,t3+.1));return {p:[A.x+sg*(1.25-.5*k),1.75-.15*q,A.z+4.0-.45*q],l:[A.x+sg*.1,1.25-1.0*q,A.z],f:54}},
  act(t,dt){if(t>.06&&!this.s0){this.s0=1;/* 着地までの実時間は (.40/.60+.40/.34+.14)=1.98秒÷速さ。音の盛り上がりの終わりが着地に重なるよう、余る分は途中から鳴らす */SE.play('summonUp',{late:Math.max(0,2-1.98/(V3.spd||1))})}let k=out(seg(t,.06,t1+.16)),dn=Math.pow(seg(t,t2,t3),2.4);a.o.visible=a.o.userData.sd.visible=k>0;if(k>0){let yaw=(1-k)*-2.6+Math.sin((t-t1)*2.2)*.10*(1-dn),y=mix(A.h*.5+.5+(1-k)*1.1,.02,dn);G.pose(a,A.x,y,mix(z0,A.z,dn),(Math.PI/2-.06)*(1-dn),yaw*(1-dn),0);if(!hit)a.o.userData.sd.material.opacity=.5}
   if(t>=t3&&!hit){hit=1;SE.fade('summonUp',.08);sfx('summonHit');navigator.vibrate?.(20);sk.fire(A.x,.08,A.z,0,.95)}
   let h=t-t3;hl.rotation.x=-Math.PI/2;hl.position.set(A.x,.012,A.z);hl.material.opacity=h>0?Math.max(0,1.1-h*1.7):0;fl.position.set(A.x,.2,A.z);fl.scale.setScalar(2.4+h*6);fl.material.opacity=h>0?Math.max(0,.5-h*3):0;
   [r1,r2].forEach((r,i)=>{let g=h-i*.09;r.position.set(A.x,.014,A.z);r.scale.setScalar(1.3+Math.max(0,g)*(5.5-i));r.material.opacity=g>0?Math.max(0,.9-g*1.9):0});
   bm.forEach(q=>{let e=h>0?out(seg(h,0,.28)):0;q.m.position.set(A.x-Math.sin(q.an)*(A.w*.6+e*.7),.03,A.z-Math.cos(q.an)*(A.h*.55+e*.7));q.m.scale.set(1,.5+e*.8,1);q.m.material.opacity=h>0?Math.max(0,1-h*2.2):0});sk.run(dt,Math.max(0,1-h*1.4))}}});
// 呪文と神の効果。札（または主神）が立ち上がって光になり、対象へ飛ぶ
// o:{img,html（呪文の札） か hero（主神の要素）, name, col, mine, hits:[{el,kind,label,ko}]}
V3.cast=async o=>{if(!canCut())return false;let face=null;if(o.img){let t=await K.texReady(o.img);if(!t||!t.image||!canCut())return false;face=faceTex(o.html,t.image,660,true)}
 let ok=await cutScene(G=>{const T=G.T;let h=o.hero&&G.U.get(o.hero);if(!face&&!h)return null;let hits=o.hits.map(q=>({...q,u:G.U.get(q.el)})).filter(q=>q.u),n=hits.length;
  let w=face?1.42:h.q.w,hh=face?w*991/660:h.q.h,C=face?[0,1.95,o.mine?2.5:.7]:[h.q.x,1.55,h.q.z+.25],c=face?{o:G.card(w,hh,face,.9)}:h,t1=.78,t2=1.12,t3=n?1.98:1.18,D=t3+.42;
  let hl=G.halo(o.col,w,hh),core=G.spr(o.col,1),wht=G.spr(0xffffff,1),rg=G.ring(o.col),sk=G.sparks(o.col,70),nm=G.text('name',o.name),fired=0,landed=0,g0=K.points(46,o.col,.12,i=>({a:Math.random()*6.283,r:K.rnd(1.2,2.8),v:K.rnd(.6,1.5),y0:K.rnd(-1.1,1.1),x:0,y:-9,z:0}));g0.material.fog=false;G.add(g0);
  let mx=0,mz=0,sp=0;hits.forEach(q=>{mx+=q.u.q.x/n;mz+=q.u.q.z/n});hits.forEach(q=>{sp=Math.max(sp,Math.abs(q.u.q.x-mx)*2,Math.abs(q.u.q.z-mz)*1.2)});
  const KC={dmg:o.col,heal:0x9dffb0,shield:0x8fd0ff,up:0xffd76a,down:0xb48cff,bind:0x6fd8ff,gone:0xffffff};
  hits.forEach((q,i)=>{let k=KC[q.kind]||o.col;q.ball=G.spr(o.col,.9);q.tail=[0,1,2,3,4].map(j=>G.spr(o.col,.6-.09*j));q.fl=G.spr(k,1);q.rg=G.ring(k);q.sk=G.sparks(k,q.kind==='dmg'?44:26);q.tx=q.label?G.text(q.kind==='dmg'?'':q.kind==='heal'?'heal':'guard',q.label):null;q.S=q.ko?G.shards(q.u.tx,q.u.q.w,q.u.q.h):null;q.dl=i*.05;
   if(q.kind!=='dmg'){q.pl=G.add(new T.Mesh(new T.PlaneGeometry(q.u.q.w*1.5,4.2),new T.MeshBasicMaterial({map:K.ray(),color:k,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false,side:T.DoubleSide})));q.pl.scale.y=-1}});
  let sg=n&&mx>.4?-1:1,p1={p:[C[0]+.75,C[1]+.25,C[2]+(face?4.1:4.5)],l:[C[0],C[1]-.35,C[2]]},p2=n?{p:[mx*.8+sg*.55,2.5+sp*.35,mz+3.8+sp*.8],l:[mx,.25,mz]}:p1;
  return {D,done:()=>hits.forEach(q=>{let e=q.ko&&document.getElementById(q.el.id);if(e)e.style.visibility='hidden'}),pace:n?[[.42,.60],[.70,.30],[.86,.75],[1.12,.60],[1.98,.50],[9,.75]]:[[.42,.60],[.70,.30],[.86,.75],[9,.50]],tin:.36,cam:t=>{let k=n?io(seg(t,t1+.02,t2+.04)):0,d=seg(t,0,D);return {p:p1.p.map((v,i)=>mix(v,p2.p[i],k)-(i===0?.7*d:0)),l:p1.l.map((v,i)=>mix(v,p2.l[i],k)),f:54}},
   act(t,dt){if(t>.04&&!this.s0){this.s0=1;sfx('flip')}if(t>.46&&!this.s1){this.s1=1;sfx('gather')}let e=out(seg(t,.04,.42)),br=seg(t,t1-.16,t1+.06),x,y,z;
    if(face){c.o.visible=e>0&&br<1;x=C[0];y=C[1]-(1-e)*1.2+Math.sin(t*3)*.03;z=C[2];G.pose(c,x,y,z,Math.PI/2-.05,(1-e)*-2.9+Math.sin(t*2.4)*.07,0);c.o.scale.setScalar((.55+.45*e)*(1+.18*br));c.o.userData.sd.visible=false}
    else{let dn=io(seg(t,t2+.02,t2+.5)),u=e*(1-dn);x=mix(h.q.x,C[0],u);y=mix(.02,C[1],u);z=mix(h.q.z,C[2],u);G.pose(h,x,y,z,(Math.PI/2-.12)*u,Math.sin(t*2.4)*.08*u,0)}
    hl.quaternion.copy(c.o.quaternion);hl.position.set(x,y,z-.04);hl.scale.setScalar(face?1+.18*br:1);hl.material.opacity=(.35+.65*seg(t,.3,t1))*(face?1-seg(t,t1,t1+.1):1-seg(t,t1+.1,t1+.5));
    // 光が集まって、弾ける
    g0.step(q=>{q.a+=dt*2.2*q.v;let r=q.r*(1-.92*seg(t,.15,t1));q.x=C[0]+Math.cos(q.a)*r;q.y=C[1]+q.y0*(1-.8*seg(t,.15,t1));q.z=C[2]+Math.sin(q.a)*r*.5+.1});g0.material.opacity=seg(t,.1,.3)*(1-seg(t,t1,t1+.12));
    let b=t-t1;core.position.set(C[0],C[1],C[2]+.15);wht.position.copy(core.position);core.scale.setScalar(2.6+Math.max(0,b)*9);wht.scale.setScalar(1.6+Math.max(0,b)*6);core.material.opacity=b>0?Math.max(0,1-b*3.4):.5*br;wht.material.opacity=b>0?Math.max(0,1-b*5.5):.8*br;
    if(b>0&&!fired){fired=1;sfx('cast');sk.fire(C[0],C[1],C[2],0,1)}sk.run(dt,Math.max(0,1-b*1.4));rg.position.set(C[0],.014,C[2]);rg.scale.setScalar(1.4+Math.max(0,b)*6);rg.material.opacity=b>0?Math.max(0,.8-b*1.8):0;
    nm.at(C[0],C[1]-hh*.5-.28,C[2]+.1,seg(t,.2,.36)*(1-seg(t,t1+.12,t1+.3)));
    // 対象へ飛んで、当たる
    hits.forEach((q,i)=>{let a=t1+q.dl,z1=t2+q.dl,B=q.u.q,at=s=>{let k=Math.pow(Math.max(0,Math.min(1,(s-a)/(z1-a))),1.5);return [mix(C[0],B.x,k),mix(C[1],.25,k)+Math.sin(k*Math.PI)*.9,mix(C[2],B.z,k)]},live=t>a&&t<z1;
     q.ball.position.set(...at(t));q.ball.material.opacity=live?1:0;q.tail.forEach((g,j)=>{g.position.set(...at(t-.022*(j+1)));g.material.opacity=live?.7-.12*j:0});
     let g=t-z1;if(g>=0&&!q.hit){q.hit=1;if(!landed||q.kind==='dmg'){landed=1;sfx(q.S?'ko':q.kind==='dmg'||q.kind==='gone'?'hit':q.kind==='down'||q.kind==='bind'?'guard':'bless')}q.sk.fire(B.x,.2,B.z,0,q.kind==='dmg'?1:.75);if(q.S){let S=q.S;q.u.o.visible=q.u.o.userData.sd.visible=false;S.t=0;S.L.forEach(w=>{w.o.visible=true;w.o.position.copy(w.l).applyQuaternion(q.u.o.quaternion).add(q.u.o.position);w.o.quaternion.copy(q.u.o.quaternion);w.v=new T.Vector3(w.l.x*2.2+K.rnd(-.7,.7),K.rnd(1.2,3.6),-w.l.y*2.2+K.rnd(-.6,.6));w.w=new T.Vector3(K.rnd(-6,6),K.rnd(-6,6),K.rnd(-5,5))})}}
     q.sk.run(dt,g>0?Math.max(0,1-g*1.3):0);q.fl.position.set(B.x,.35,B.z);q.fl.scale.setScalar(2+Math.max(0,g)*6);q.fl.material.opacity=g>0?Math.max(0,.9-g*2.8):0;q.rg.position.set(B.x,.014,B.z);q.rg.scale.setScalar(1.3+Math.max(0,g)*5);q.rg.material.opacity=g>0?Math.max(0,.9-g*1.6):0;
     if(q.pl){q.pl.position.set(B.x,2,B.z);q.pl.material.opacity=g>0?.75*out(seg(g,0,.12))*(1-seg(g,.25,.75)):0}
     if(q.S&&q.hit){let S=q.S;S.t+=dt;let k=dt*(S.t<.1?1:S.t<.5?.25:.9);S.L.forEach(w=>{w.v.y-=5.5*k;w.o.position.addScaledVector(w.v,k);w.o.rotation.x+=w.w.x*k;w.o.rotation.y+=w.w.y*k;w.o.rotation.z+=w.w.z*k});S.m.opacity=1-seg(S.t,.5,.85)}
     else if(q.u!==h){let j=g>0?Math.sin(Math.PI*Math.min(1,g/.5)):0;G.pose(q.u,B.x,.02+j*(q.kind==='dmg'?.3:.42),B.z,q.kind==='dmg'?-.4*j:.12*j,0,0)}
     if(q.tx)q.tx.at(B.x,.75+Math.min(.4,Math.max(0,g)*1.3),B.z,g>0?1-seg(g,.72,.92):0,g>0?mix(1.6,1,out(seg(g,0,.16))):1)});
   }}});if(face)face.dispose();return ok};
// 決着：とどめの一撃 → 倒れる主神に光のひびが走り、会場ごと光に包まれる。終わりの幕は結果画面の上でほどける
// o:{el（倒れる主神）, by（とどめを刺した札。無ければ null）, col, win, dmg}
V3.finale=async o=>{document.querySelectorAll('.finalbanner').forEach(x=>x.remove());let ok=await cutScene(G=>{const T=G.T;let b=G.U.get(o.el),a=o.by&&G.U.get(o.by);if(!b)return null;let B=b.q,A=a&&a.q,d=b.foe?1:-1,t2=a?.95:.2,t3=a?1.23:.40,tx=t3+1.45,D=tx+1.45,col=o.win?0xffe09a:0x9fb0ff,fl=G.spr(col,1),fw=G.spr(0xffffff,1),R3=[0,1,2,3].map(i=>G.ring(i%2?0xffffff:col)),sk=G.sparks(o.col,60),sk2=G.sparks(col,150),hb=G.halo(col,B.w,B.h),ha=a?G.halo(o.col,A.w,A.h):null,S=G.shards(b.tx,B.w,B.h),dm=o.dmg?G.text('','−'+o.dmg):null,kt=G.text('fin'+(o.win?'':' lose'),'決着'),hit=0,ex=0;
  // 光のひび
  let cv=document.createElement('canvas');cv.width=256;cv.height=Math.round(256*B.h/B.w);let g=cv.getContext('2d'),W=256,H=cv.height;g.lineCap='round';g.shadowColor='#fff';g.shadowBlur=10;for(let i=0;i<11;i++){let an=i/11*6.283+K.rnd(-.25,.25),x=W/2,y=H*.46;g.strokeStyle='#fff';g.beginPath();g.moveTo(x,y);let n=6;for(let j=0;j<n;j++){let l=K.rnd(18,36);an+=K.rnd(-.55,.55);x+=Math.cos(an)*l;y+=Math.sin(an)*l;g.lineWidth=5-j*.6;g.lineTo(x,y);if(j===2){g.moveTo(x,y);g.lineTo(x+K.rnd(-30,30),y+K.rnd(-30,30));g.moveTo(x,y)}}g.stroke()}
  let ct=new T.CanvasTexture(cv);ct.colorSpace=T.SRGBColorSpace;let cr=G.add(new T.Mesh(new T.PlaneGeometry(B.w,B.h),new T.MeshBasicMaterial({map:ct,color:col,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false})));
  let bm=[];for(let i=0;i<10;i++){let m=G.add(new T.Mesh(new T.PlaneGeometry(.55,9),new T.MeshBasicMaterial({map:K.ray(),color:i%3?col:0xffffff,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false,side:T.DoubleSide})));m.geometry.translate(0,4.5,0);bm.push({m,a:(i/9-.5)*2.5+K.rnd(-.1,.1),v:K.rnd(-.25,.25)})}
  let pil=G.add(new T.Mesh(new T.PlaneGeometry(1,16),new T.MeshBasicMaterial({map:K.ray(),color:0xffffff,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false,side:T.DoubleSide})));
  let mx=A?(A.x+B.x)/2:B.x,mz=A?(A.z+B.z)/2:B.z,K1={p:[mx*.5,5.6,mz+8.4],l:[mx*.5,.1,mz+.2]},K2={p:[B.x*.9,2.1,B.z+4.6],l:[B.x,.55,B.z]},K3={p:[B.x*.9,2.5,B.z+6.6],l:[B.x,1.5,B.z]};
  return {D,stay:true,tin:.40,cam:t=>{let k=io(seg(t,t3,t3+1.2)),q=out(seg(t,tx,tx+1.2));return {p:K1.p.map((v,i)=>mix(mix(v,K2.p[i],k),K3.p[i],q)),l:K1.l.map((v,i)=>mix(mix(v,K2.l[i],k),K3.l[i],q)),f:50}},
   act(t,dt){if(a){let up=io(seg(t,.16,.62)),wd=io(seg(t,.55,t2)),go=Math.pow(seg(t,t2,t3),2.2),bk=io(seg(t,t3+.12,t3+.55)),x=mix(A.x,B.x,go),z=mix(A.z+d*.4*wd,B.z+d*(B.h*.42+A.h*.3),go);x=mix(x,A.x,bk);z=mix(z,A.z,bk);G.pose(a,x,mix(.02+.55*up+.18*wd*(1-go)-.22*go,.02,bk),z,(a.foe?.75*wd*(1-go)+.3*go:.5*wd*(1-go)-.34*go)*(1-bk),0,0);ha.quaternion.copy(a.o.quaternion);ha.position.copy(a.o.position);ha.position.y-=.03;ha.material.opacity=.95*up*(1-seg(t,t3+.1,t3+.4))}
    if(t>=t2&&a&&!this.s){this.s=1;sfx('attack')}
    if(t>=t3&&!hit){hit=1;sfx('hit');SE.play('finUp',{late:Math.max(0,1.45-1.45/(V3.spd||1))});/* ひびが走る音。終わりが砕ける瞬間に重なる */navigator.vibrate?.(40);sk.fire(B.x,.35,B.z+d*B.h*.3,-d,1.3)}
    let h=t-t3,c=io(seg(t,t3+.15,tx)),e=t-tx;sk.run(dt*(h<.7?.35:1),Math.max(0,1-h*.9));
    // 倒れる主神：ゆっくり浮き上がり、ひびから光が漏れる
    if(!ex){let j=h>0?Math.sin(Math.PI*Math.min(1,h/.4))*.35:0;G.pose(b,B.x,.02+j+(B.h*.5+.12)*c,B.z,1.15*c-d*.4*j,Math.sin(t*2)*.05*c,Math.sin(t*31)*.006*c)}
    cr.position.copy(b.o.position);cr.quaternion.copy(b.o.quaternion);cr.translateZ(.02);cr.material.opacity=e<0?Math.min(1,c*1.25):0;hb.position.copy(b.o.position);hb.quaternion.copy(b.o.quaternion);hb.translateZ(-.04);hb.scale.setScalar(1+.25*c);hb.material.opacity=e<0?c:0;
    bm.forEach((q,i)=>{q.m.position.copy(b.o.position);q.m.position.z-=.05;q.m.rotation.z=q.a+q.v*t;q.m.scale.set(.5+c,(.2+.8*c)*(e>0?1+e*.8:1),1);q.m.material.opacity=e<0?.75*seg(c,.12+i*.06,.4+i*.06):Math.max(0,.9-e*.9)});
    if(e>=0&&!ex){ex=1;SE.fade('finUp',.08);sfx('finEnd');navigator.vibrate?.([60,40,120]);b.o.visible=b.o.userData.sd.visible=false;S.L.forEach(w=>{w.o.visible=true;w.o.position.copy(w.l).applyQuaternion(b.o.quaternion).add(b.o.position);w.o.quaternion.copy(b.o.quaternion);let v=w.l.clone().applyQuaternion(b.o.quaternion);w.v=new T.Vector3(v.x*3+K.rnd(-1.4,1.4),v.y*2.4+K.rnd(.6,3.6),v.z*2+K.rnd(-1,2.6));w.w=new T.Vector3(K.rnd(-6,6),K.rnd(-6,6),K.rnd(-5,5))});sk2.fire(B.x,1.2,B.z,0,1.9)}
    if(ex){let k=dt*(e<.12?1:e<.8?.2:.7);S.L.forEach(w=>{w.v.y-=2.6*k;w.o.position.addScaledVector(w.v,k);w.o.rotation.x+=w.w.x*k;w.o.rotation.y+=w.w.y*k;w.o.rotation.z+=w.w.z*k});S.m.opacity=1-seg(e,.9,1.4)}sk2.run(dt*(e<.8?.35:.8),Math.max(0,1-e*.6));
    let hh=e<0?h:e,big=e<0?1:2.2;fl.position.set(B.x,e<0?.4:1.2,B.z+.2);fw.position.copy(fl.position);fl.scale.setScalar((2.2+Math.max(0,hh)*7)*big);fw.scale.setScalar((1.4+Math.max(0,hh)*5)*big);fl.material.opacity=hh>0?Math.max(0,1-hh*(e<0?2.6:.9)):0;fw.material.opacity=hh>0?Math.max(0,1-hh*(e<0?5:1.6)):0;
    R3.forEach((r,i)=>{let q=e-i*.13;r.position.set(B.x,.014+i*.002,B.z);r.scale.setScalar(1.5+Math.max(0,q)*9);r.material.opacity=q>0?Math.max(0,1-q*1.0):0});pil.position.set(B.x,6,B.z-.1);pil.scale.set(.6+out(seg(e,0,.5))*3.4,1,1);pil.material.opacity=e>0?.9*(1-seg(e,.7,1.5)):0;
    if(dm)dm.at(B.x,.95+Math.min(.5,Math.max(0,h)*1.4),B.z,h>0?1-seg(h,.8,1.05):0,h>0?mix(1.9,1,out(seg(h,0,.16))):1);
    kt.at(B.x,1.35,B.z,e>.16?1:0,e>0?mix(2.4,1,out(seg(e,.16,.42)))+.05*e:1);
    if(t>D-.55&&!this.v){this.v=1;let v=document.createElement('div');v.className='finveil'+(o.win?'':' lose');document.body.appendChild(v);v.animate([{opacity:0},{opacity:1}],{duration:480,easing:'ease-in',fill:'forwards'})}}}});
 let v=document.querySelector('.finveil');if(v){if(!ok){v.remove()}else setTimeout(()=>{v.animate([{opacity:1},{opacity:0}],{duration:1100,easing:'ease-out',fill:'forwards'});setTimeout(()=>v.remove(),1120)},260)}return ok};
// 対戦の状態を控えておき、呪文の前後で「誰に何が起きたか」を出す
V3.snap=()=>{let m={};for(const f of [p,c])for(const u of f.units)m[u.uid]={u,hp:u.hp,atk:atkOf(u),ward:!!u.ward,bar:u.barrierN||0,sh:u.shield||0,weak:u.weak||0,bind:!!u.bindNext};return m};
V3.spell=async(f,k,A)=>{if(!canCut())return false;let B=V3.snap(),hits=[];for(const id in A){let a=A[id],b=B[id],el=document.getElementById('u'+id);if(!el)continue;
  if(!b||b.hp<=0&&!a.u.hero){let d=a.hp-Math.max(0,a.u.hp),back=a.u.hp>0;hits.push(back?{el,kind:'gone',label:'場を離れる'}:{el,kind:'dmg',label:d>0?'−'+d:'破壊',ko:true})}
  else if(b.hp<a.hp)hits.push({el,kind:'dmg',label:'−'+(a.hp-b.hp)});else if(b.hp>a.hp)hits.push({el,kind:'heal',label:'+'+(b.hp-a.hp)});
  else if(b.ward&&!a.ward)hits.push({el,kind:'shield',label:'守護'});else if(b.bar>a.bar||b.sh>a.sh)hits.push({el,kind:'shield',label:'シールド+'+Math.max(b.bar-a.bar,b.sh-a.sh)});
  else if(b.bind&&!a.bind)hits.push({el,kind:'bind',label:'足止め'});else if(b.atk>a.atk)hits.push({el,kind:'up',label:'攻撃力+'+(b.atk-a.atk)});else if(b.atk<a.atk)hits.push({el,kind:'down',label:'攻撃力−'+(a.atk-b.atk)})}
 if(!V3.full()&&cardRarity(k)!=='R'&&!hits.some(q=>q.ko)&&!ending){if(window.CAM&&CAM.on()){await CAM.present(ucard(k,{}),ELEM_COL[colorOf(k)]||'#ffe2a0',turn===c?620:820);window.__cardShown=true}return false}
 let html=ucard(k,{}),img=(html.match(/src="([^"]+)"/)||[])[1];if(!img)return false;let col=ELEM_COL[colorOf(k)]||'#ffe2a0';
 return V3.cast({img,html,name:spellName(k),col,mine:f===p,hits})};
{const rs=runSkill;runSkill=async function(f,k,P){let ok=false;try{let h=heroOf(f),el=h&&document.getElementById('u'+h.uid);let T=P&&P.t,kill=!!T&&!T.hero&&(k.kind==='doom'||k.p2==='anu'||k.kind==='sac'&&T.hp<=k.n&&!T.ward);if(el&&k&&canCut()&&!V3.full()&&!kill){if(window.CAM)CAM.glow(el,elemColor(h));await pause(300)}else if(el&&k&&canCut()){let b=busy;busy=true;skillMode=null;try{let L=[...new Set([P&&P.mate,P&&P.t].filter(Boolean))].map(u=>({el:document.getElementById('u'+u.uid),kind:f.units.includes(u)&&u!==(P&&P.mate)?'shield':'dmg',label:''})).filter(q=>q.el);
   ok=await V3.cast({hero:el,name:k.name,col:elemColor(h),mine:f===p,hits:L})}finally{busy=b}}}catch(e){console.error(e)}
  window.__cutJust=ok;try{return await rs.apply(this,arguments)}finally{window.__cutJust=false}}}
// ==================== 会場の環境音 ====================
// 音のファイルは使わず、その場で作る。BGMと同じ音量・ミュートに従う。対戦中だけ鳴る
V3.amb=(()=>{let cur=null,nb={},T0=[],AN=null;const on=()=>{try{return localStorage.getItem('kamigami-amb')!=='0'}catch(e){return true}},r=(a,b)=>a+Math.random()*(b-a);
 const noise=(ctx,brown)=>{let k=brown?'b':'w';if(nb[k]&&nb[k].sampleRate===ctx.sampleRate)return nb[k];let n=ctx.sampleRate*5,B=ctx.createBuffer(1,n,ctx.sampleRate),d=B.getChannelData(0),l=0;for(let i=0;i<n;i++){let w=Math.random()*2-1;if(brown){l=(l+.02*w)/1.02;d[i]=l*3.5}else d[i]=w}let f=ctx.sampleRate*.05|0;for(let i=0;i<f;i++)d[i]=d[i]*i/f+d[n-f+i]*(1-i/f);return nb[k]=B};
 function make(ctx,out,key){let N=[],live=true;
  // ずっと続く音（風・水・地鳴り）。強さがゆっくり揺れる
  const bed=(brown,type,freq,q,vol,rate,dep)=>{let s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),l=ctx.createOscillator(),lg=ctx.createGain();s.buffer=noise(ctx,brown);s.loop=true;s.loopEnd=4.9;f.type=type;f.frequency.value=freq;f.Q.value=q;g.gain.value=vol;l.frequency.value=rate;lg.gain.value=vol*dep;l.connect(lg).connect(g.gain);s.connect(f).connect(g).connect(out);s.start();l.start();N.push(s,l)};
  const pan=x=>{if(!ctx.createStereoPanner)return out;let p=ctx.createStereoPanner();p.pan.value=x;p.connect(out);return p};
  const hiss=(t,dur,type,f0,f1,q,vol,brown,to,att=.004)=>{let s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise(ctx,brown);f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f).connect(g).connect(to||out);s.start(t,r(0,2));s.stop(t+dur+.05)};
  const tone=(t,dur,f0,f1,vol,to,am)=>{let o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+Math.min(.3,dur*.25));g.gain.exponentialRampToValueAtTime(.0001,t+dur);if(am){let a=ctx.createOscillator(),ag=ctx.createGain(),m=ctx.createGain();a.frequency.value=am;ag.gain.value=.5;m.gain.value=.5;a.connect(ag).connect(m.gain);o.connect(m).connect(g);a.start(t);a.stop(t+dur+.05)}else o.connect(g);g.connect(to||out);o.start(t);o.stop(t+dur+.05)};
  const every=(a,b,fn,first)=>{let id;const go=()=>{if(!live)return;if(!document.hidden&&ctx.state==='running')try{fn(ctx.currentTime+.03)}catch(e){}id=setTimeout(go,r(a,b)*1000)};id=setTimeout(go,(first??r(a,b)*.5)*1000);N.push({stop(){clearTimeout(id)}})};
  if(key==='天象'){bed(true,'bandpass',360,.7,.55,.09,.6);bed(false,'bandpass',900,2.2,.018,.13,.8);every(7,15,t=>{let v=r(.5,1),p=pan(r(-.6,.6));hiss(t,.35,'lowpass',900,180,.4,.16*v,false,p,.01);hiss(t+.1,r(2.6,4.2),'lowpass',240,45,.5,1.5*v,true,p,.12)},2.5)}
  else if(key==='烈火'){bed(true,'lowpass',150,.6,.75,.11,.35);bed(false,'bandpass',520,.8,.016,.21,.7);every(.06,.42,t=>hiss(t,r(.012,.045),'highpass',r(1200,3600),r(900,2500),.8,r(.02,.10),false,pan(r(-.8,.8)),.002));every(1.2,3.6,t=>{let f=r(70,120);for(let i=0;i<2+Math.random()*3;i++)tone(t+i*r(.10,.2),r(.14,.24),f*r(.9,1.2),f*.55,.20)})}
  else if(key==='大地'){bed(false,'highpass',2600,.4,.010,.12,.8);bed(true,'bandpass',420,.6,.16,.07,.6);every(1.8,5.2,t=>{let p=pan(r(-.9,.9)),f=r(2500,4000),k=Math.random();if(k<.6)for(let i=0;i<2+Math.random()*4;i++)tone(t+i*r(.10,.15),r(.06,.10),f*r(.92,1.1),f*r(1.12,1.4),.035,p);else for(let i=0;i<2;i++){tone(t+i*.42,.11,f*.62,f*.70,.035,p);tone(t+i*.42+.13,.2,f*.58,f*.5,.03,p)}},1)}
  else if(key==='奔流'){bed(true,'lowpass',300,.8,.62,.06,.5);bed(true,'bandpass',620,1.4,.10,.17,.8);every(1.6,4.6,t=>{let p=pan(r(-.8,.8)),n=4+Math.random()*7|0,q=t;for(let i=0;i<n;i++){let f=r(320,760);tone(q,r(.05,.10),f,f*r(1.6,2.4),r(.02,.055),p);q+=r(.04,.13)}},1);every(9,19,t=>{let f=r(150,230);tone(t,r(1.6,2.6),f,f*r(1.3,1.7),.045,pan(r(-.7,.7)))})}
  else{bed(true,'bandpass',300,.6,.20,.06,.6);bed(true,'lowpass',240,.7,.18,.19,.8);let f=r(3900,4300);every(2.2,3.4,t=>{let p=pan(.45);for(let i=0;i<2;i++)tone(t+i*.95,.85,f,f*1.004,.016,p,24)},.8);every(3.4,6.5,t=>tone(t,1.1,3350,3360,.010,pan(-.6),17))}
  return ()=>{live=false;N.forEach(n=>{try{n.stop()}catch(e){}})}}
 function stop(ms=600){if(!cur)return;let q=cur;cur=null;try{let t=q.ctx.currentTime;q.g.gain.cancelScheduledValues(t);q.g.gain.setValueAtTime(q.g.gain.value,t);q.g.gain.linearRampToValueAtTime(0,t+ms/1000)}catch(e){}setTimeout(()=>{q.kill();try{q.g.disconnect()}catch(e){}},ms+60)}
 function sync(){let key=null;try{if(on()&&V3.tilt()&&!ending&&c&&document.querySelector('.arena.duel')&&!window.__NOR)key=vtype()}catch(e){}if(!key){stop();return}if(cur&&cur.key===key)return;stop();let ctx=bgmCtx();if(!ctx||!bgm.gain)return;let g=ctx.createGain();g.gain.value=0;g.gain.linearRampToValueAtTime(.42,ctx.currentTime+2.2);g.connect(bgm.gain);cur={key,ctx,g,kill:make(ctx,g,key)}}
 return {on,sync,stop,make,get cur(){return cur},toggle(){try{localStorage.setItem('kamigami-amb',on()?'0':'1')}catch(e){}sync();render()}}})();
{const rd=render;render=function(){let r=rd.apply(this,arguments);try{V3.amb.sync()}catch(e){}return r}}
{const h=home;home=function(){V3.amb.stop();return h.apply(this,arguments)}}
{const rs=resultScreen;resultScreen=function(){V3.amb.stop(1200);return rs.apply(this,arguments)}}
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
