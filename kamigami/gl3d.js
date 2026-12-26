// ==== 3D演出（見せ場だけ）：神殿が割れる／パック開封／神像の間／試練の塔／第2弾の覚醒 ====
// 盤面の配置・ルール・報酬には触らない。three.js は使う場面で初めて読み込む。
// 軽量化モード・「視差効果を減らす」・3Dに対応しない端末・動きが重い端末では、今までの2D演出のまま。
(function(){
const V='1';let T=null,loading=null,R=null,env=null,cur=null,bad=false,slow=0;
const canGL=(()=>{let ok=null;return()=>{if(ok===null)try{let c=document.createElement('canvas'),g=c.getContext('webgl2');ok=!!g;g&&g.getExtension('WEBGL_lose_context')?.loseContext()}catch(e){ok=false}return ok}})();
const can=()=>!bad&&!window.__NOR&&!window.__fsBusy&&!calm()&&!isLite()&&on3d()&&canGL();
function load(){return loading||(loading=import('./vendor/three.module.min.js').then(m=>{T=m;return m}).catch(e=>{bad=true;console.warn('3D off',e)}))}
// 設定「3D演出」（この端末だけの設定。セーブとは別）
const on3d=()=>{try{return localStorage.getItem('kamigami-3d')!=='0'}catch(e){return true}};
const G3=window.G3={can,on:on3d,set(v){try{localStorage.setItem('kamigami-3d',v?'1':'0')}catch(e){}bad=false;slow=0;if(!v)stop()},load,off(){bad=true}};
// ---- 描画の土台（描画器は1つを使い回す） ----
function renderer(){if(R)return R;
 R=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:!!window.__g3test,powerPreference:'high-performance'});R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.setClearColor(0,0);
 R.domElement.className='g3';R.domElement.setAttribute('aria-hidden','true');
 R.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();stop();bad=true});
 // 金属や紙の光沢に映り込む、簡単な部屋
 let s=new T.Scene(),b=(c,i,x,y,z,w,h,d)=>{let m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i)}));m.position.set(x,y,z);s.add(m)};
 s.add(new T.Mesh(new T.SphereGeometry(20,16,12),new T.MeshBasicMaterial({color:0x1a1838,side:T.BackSide})));
 b('#fff1d0',7,0,9,2,8,.4,5);b('#bfd8ff',5,-9,3,4,.4,8,4);b('#ffd9a0',4,9,1,3,.4,6,3);b('#8f7bff',3,0,-8,6,10,.4,3);b('#ffffff',3,2,3,11,3,7,.3);
 let pm=new T.PMREMGenerator(R);env=pm.fromScene(s,.03).texture;pm.dispose();return R}
function stop(){if(!cur)return;let c=cur;cur=null;cancelAnimationFrame(c.raf);try{c.end&&c.end()}catch(e){}if(R){R.domElement.remove();R.setSize(1,1,false)}
 c.scene.traverse(o=>{if(o.userData.keep)return;o.geometry&&o.geometry.dispose&&o.geometry.dispose();let m=o.material;m&&(Array.isArray(m)?m:[m]).forEach(x=>x.dispose())})}
// host の中に描く。tick(t秒, dt秒) が false を返したら終わり
function play(host,scene,cam,tick,o={}){stop();renderer();let el=R.domElement,w=o.w||host.clientWidth,h=o.h||host.clientHeight,pr=Math.min(o.dpr||1.25,window.devicePixelRatio||1)*(slow?.7:1);
 el.style.cssText=o.css||'';R.setPixelRatio(pr);R.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();host[o.first?'prepend':'appendChild'](el);
 let c=cur={scene,cam,tick,w,h,end:o.end,raf:0},t0=0,last=0,n=0,sum=0;
 const loop=now=>{if(cur!==c)return;if(!host.isConnected){stop();return}c.raf=requestAnimationFrame(loop);if(G3.manual)return;
  if(document.hidden){last=now;return}if(!t0){t0=last=now}let dt=Math.min(.05,(now-last)/1000);let fp=slow>1?24:typeof o.fps==='function'?o.fps():o.fps;if(fp&&n&&now-last<1000/fp-4)return;
  if(n>5&&n<36){sum+=now-last;if(n===35&&sum/30>(fp?1000/fp:16.7)+14){slow++;if(slow>3&&sum/30>70)bad=true;R.setPixelRatio(Math.max(.7,pr*.7))}}n++;last=now;c.t=(c.t||0)+dt;
  let go=tick(c.t,dt,w,h);if(cur!==c)return;R.render(scene,cam);if(go===false)stop()};
 // 最初の1枚は先に作っておき、出た瞬間の引っかかりを減らす
 try{R.compile(scene,cam)}catch(e){}c.raf=requestAnimationFrame(loop);return c}
G3.stop=stop;G3.slow=()=>slow;
// 確認用：時計を止めて、決めた秒数だけ進めて1枚描く
G3.step=sec=>{let c=cur;if(!c)return;G3.manual=true;for(let i=0,n=Math.max(1,Math.round(sec*60));i<n&&cur===c;i++){c.t=(c.t||0)+1/60;if(c.tick(c.t,1/60,c.w,c.h)===false){stop();return}}if(cur===c)R.render(c.scene,c.cam)};
// ---- 共通の素材 ----
const TX={};function tex(src,srgb=true){if(TX[src])return TX[src];let t=TX[src]=new T.TextureLoader().load(src);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const texReady=src=>new Promise(r=>{if(TX[src]&&TX[src].image)return r(TX[src]);TX[src]=new T.TextureLoader().load(src,t=>r(t),undefined,()=>r(null));TX[src].colorSpace=T.SRGBColorSpace;TX[src].anisotropy=4});
function canvasTex(key,w,h,draw,srgb=true){if(TX[key])return TX[key];let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);let t=TX[key]=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;return t}
const soft=()=>canvasTex('soft',64,64,(g)=>{let r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.35,'#ffffff88');r.addColorStop(1,'#ffffff00');g.fillStyle=r;g.fillRect(0,0,64,64)});
const ray=()=>canvasTex('ray',64,256,(g,w,h)=>{let l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,'#ffffff00');l.addColorStop(.12,'#fff');l.addColorStop(1,'#ffffff00');g.fillStyle=l;g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-in';l=g.createLinearGradient(0,0,w,0);l.addColorStop(0,'#0000');l.addColorStop(.5,'#000');l.addColorStop(1,'#0000');g.fillStyle=l;g.fillRect(0,0,w,h)});
const stone=()=>{let t=canvasTex('stone',256,256,(g)=>{g.fillStyle='#d8d6d2';g.fillRect(0,0,256,256);for(let i=0;i<2600;i++){let v=150+Math.random()*105|0;g.fillStyle='rgba('+v+','+v+','+(v+6)+','+(.08+Math.random()*.2)+')';let s=1+Math.random()*7;g.fillRect(Math.random()*256,Math.random()*256,s,s*.7)}g.strokeStyle='#8b8a9055';for(let i=0;i<14;i++){g.beginPath();let x=Math.random()*256,y=Math.random()*256;g.moveTo(x,y);for(let j=0;j<5;j++)g.lineTo(x+=Math.random()*40-20,y+=Math.random()*40-12);g.stroke()}});t.wrapS=t.wrapT=T.RepeatWrapping;return t};
const glow=(c,s,o=1)=>{let m=new T.Sprite(new T.SpriteMaterial({map:soft(),color:c,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:o}));m.scale.setScalar(s);return m};
function points(n,c,size,put,add=true){let g=new T.BufferGeometry(),a=new Float32Array(n*3),d=[];for(let i=0;i<n;i++){let q=put(i);d.push(q);a.set([q.x,q.y,q.z],i*3)}g.setAttribute('position',new T.BufferAttribute(a,3));let m=new T.Points(g,new T.PointsMaterial({map:soft(),color:c,size,transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending}));m.frustumCulled=false;m.userData.d=d;
 m.step=f=>{for(let i=0;i<n;i++){f(d[i],i);a[i*3]=d[i].x;a[i*3+1]=d[i].y;a[i*3+2]=d[i].z}g.attributes.position.needsUpdate=true};return m}
const ease=x=>1-Math.pow(1-Math.max(0,Math.min(1,x)),3),clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),rnd=(a,b)=>a+Math.random()*(b-a);
function lights(s,k=1){let d=new T.DirectionalLight(0xfff0d8,2.4*k);d.position.set(3,5,6);s.add(d);let b=new T.DirectionalLight(0x86a8ff,1.3*k);b.position.set(-5,2,-3);s.add(b);s.add(new T.AmbientLight(0x8a90c0,.55*k))}

// ==================== 1. 神殿が割れる ====================
// 格子点を少しずらして切り分けるので、組んだ状態ではすき間なく、割れると不ぞろいな石になる
function chunks(w,h,d,nx,ny,nz,ox,oy,oz,taper){let P={},jt=(i,n)=>i===0||i===n?0:rnd(-.28,.28)/n,out=[];
 const pt=(i,j,k)=>P[i+','+j+','+k]||(P[i+','+j+','+k]=(()=>{let u=i/nx+jt(i,nx),v=j/ny+jt(j,ny),z=k/nz+jt(k,nz),x=(u-.5)*w;if(taper)x*=1-v*.97;return new T.Vector3(ox+x,oy+v*h,oz+(z-.5)*d)})());
 const F=[[0,1,3,2],[5,4,6,7],[4,0,2,6],[1,5,7,3],[2,3,7,6],[4,5,1,0]];
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)for(let k=0;k<nz;k++){let c=[];for(let q=0;q<8;q++)c.push(pt(i+(q&1),j+(q>>1&1),k+1-(q>>2&1)));
  let m=c.reduce((a,x)=>a.add(x),new T.Vector3()).multiplyScalar(1/8),pos=[],uv=[];for(const f of F)for(const t of [0,1,2,0,2,3]){let v=c[f[t]].clone().sub(m);pos.push(v.x,v.y,v.z);let g=c[f[t]];uv.push((g.x+g.z)*.8,g.y*.8)}
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();out.push({g,m})}
 return out}
function temple(){let grp=new T.Group(),L=[],st=new T.MeshStandardMaterial({map:stone(),color:0xcdd1e8,roughness:.75,metalness:.05,envMap:env,envMapIntensity:.32}),au=new T.MeshStandardMaterial({color:0xe0a83c,roughness:.32,metalness:.95,envMap:env,envMapIntensity:1.3});
 const add=(A,mt)=>A.forEach(({g,m})=>{let q=new T.Mesh(g,mt);q.position.copy(m);grp.add(q);L.push({o:q,p:m.clone()})});
 add(chunks(2.5,.13,1.5,5,1,3,0,-1,0),st);add(chunks(2.25,.13,1.28,5,1,3,0,-.87,0),st);
 for(const z of [.46,-.46])for(const x of (z>0?[-.9,-.31,.31,.9]:[-.9,.9]))for(let j=0;j<4;j++){let y=-.74+j*.3,c=new T.CylinderGeometry(.125-.004*j,.13-.004*j,.3,9,1);let q=new T.Mesh(c,st);q.position.set(x,y+.15,z);q.rotation.y=j*.3;grp.add(q);L.push({o:q,p:q.position.clone()})}
 for(const x of [-.9,-.31,.31,.9]){let q=new T.Mesh(new T.BoxGeometry(.36,.07,.36),au);q.position.set(x,.495,.46);grp.add(q);L.push({o:q,p:q.position.clone()})}
 add(chunks(1.5,1.2,.12,4,4,1,0,-.74,-.34),st);
 add(chunks(2.4,.2,1.36,6,1,2,0,.53,0),st);add(chunks(2.52,.05,1.46,4,1,1,0,.73,0),au);add(chunks(2.5,.55,1.3,5,3,2,0,.78,0,true),st);
 {let q=new T.Mesh(new T.CylinderGeometry(.15,.15,.07,20),au);q.rotation.x=Math.PI/2;q.position.set(0,.98,.68);grp.add(q);L.push({o:q,p:q.position.clone()})}
 return {grp,L}}
let sh=null;
function shrineView(rect){let S=520,cx=clamp(rect.left+rect.width/2,92,innerWidth-92),cy=clamp(rect.top+rect.height/2,110,innerHeight-110),h=document.createElement('div');h.className='g3-shrine';h.style.cssText='left:'+(cx-S/2)+'px;top:'+(cy-S/2)+'px;width:'+S+'px;height:'+S+'px';document.body.appendChild(h);
 let s=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,60);cam.position.set(3.3,2.05,17.2);cam.lookAt(0,-.05,0);lights(s,.68);
 let {grp,L}=temple(),core=new T.PointLight(0xffb84a,0,7,1.6),in1=glow(0xff9a2e,3.2,0),in2=glow(0xfff3c8,1.2,0);core.position.set(0,0,.2);in1.position.z=-.05;s.add(grp,core,in1,in2);
 L.forEach(q=>{let d=q.p.clone().add(new T.Vector3(rnd(-.2,.2),rnd(-.1,.3),rnd(0,.5)));q.v=d.normalize().multiplyScalar(rnd(1.6,4.2));q.v.y+=rnd(.8,2.6);q.v.z+=rnd(.6,4.6);q.w=new T.Vector3(rnd(-7,7),rnd(-7,7),rnd(-7,7))});
 let dust=points(46,0xb9b4c4,.75,()=>({x:rnd(-1.1,1.1),y:rnd(-1,.9),z:rnd(-.4,.9),vx:rnd(-1.6,1.6),vy:rnd(-.1,1.3),vz:rnd(0,1.4)}),false),sp=points(70,0xffc861,.14,()=>({x:rnd(-.6,.6),y:rnd(-.6,.7),z:rnd(-.2,.6),vx:rnd(-4,4),vy:rnd(-1,5),vz:rnd(-1,5)}));dust.material.opacity=sp.material.opacity=0;s.add(dust,sp);
 let st={h,burst:-1,done:null};st.p=new Promise(r=>st.done=r);
 st.c=play(h,s,cam,(t,dt)=>{let a=ease(t/.26);h.style.opacity=clamp(t/.1);grp.scale.setScalar(.55+.45*a);grp.rotation.y=-.5+.34*a;
  if(st.burst<0){let k=clamp((t-.1)/.3);L.forEach(q=>q.o.position.copy(q.p).multiplyScalar(1+.045*k));core.intensity=7*k;in1.material.opacity=.42*k;if(t>2.2)st.burst=t;return}
  let b=t-st.burst;core.intensity=22*Math.max(0,1-b*1.6);in1.material.opacity=.8*Math.max(0,1-b*1.7);in1.scale.setScalar(3.2+b*9);in2.material.opacity=Math.max(0,1-b*2.6);in2.scale.setScalar(1.2+b*16);
  let sl=dt*(b<.16?.55:1);   // 割れた瞬間だけ少しゆっくり
  L.forEach(q=>{q.v.y-=7.2*sl;q.o.position.addScaledVector(q.v,sl);q.o.rotation.x+=q.w.x*sl;q.o.rotation.y+=q.w.y*sl;q.o.rotation.z+=q.w.z*sl});
  dust.material.opacity=.34*clamp(b/.1)*clamp(1.25-b);dust.step(q=>{q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.vx*=.96;q.vy*=.96});dust.material.size=.75+b*.9;
  sp.material.opacity=clamp(1.15-b*1.1);sp.step(q=>{q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.vy-=6*dt});
  h.style.opacity=clamp((1.1-b)/.4);if(b>.75)st.done();return b<1.1},{end(){h.remove();st.done();if(sh===st)sh=null},dpr:1.1});
 return st}
{const ck=crack;crack=function(card){try{if(card&&T&&can()&&!sh&&!cur){sh=shrineView(card.getBoundingClientRect());sh.card=card;return}}catch(e){console.error(e);sh=null}return ck.apply(this,arguments)}}
{const bk=breakCard;breakCard=function(card){if(sh&&card&&sh.card===card){card.style.visibility='hidden';if(sh.c)sh.burst=sh.c.t||0;return}return bk.apply(this,arguments)}}
// 破片が見えるまで、次の画面（破殿解放など）を少しだけ待つ
{const sr=shrineReveal;shrineReveal=async function(){if(sh)await Promise.race([sh.p,new Promise(r=>setTimeout(r,1500))]);return sr.apply(this,arguments)}}
{const st=start;start=function(){let r=st.apply(this,arguments);if(window.__noIntro)G3.prep(true);return r}}
// 先読み（preload.js から）：部品を読み、draw なら試し描きまで済ませる
G3.prep=draw=>can()?load().then(()=>{try{if(draw&&T&&!cur&&document.querySelector('.arena.duel')){renderer();warm()}}catch(e){bad=true}}):0;
let warmed=false;function warm(){if(warmed)return;warmed=true;let s=new T.Scene(),c=new T.PerspectiveCamera(32,1,.1,60);c.position.z=8;lights(s);s.add(new T.PointLight(0xffb84a,1,7),glow(0xffffff,1),temple().grp,points(2,0xffffff,.1,()=>({x:0,y:0,z:0})));R.setSize(8,8);R.compile(s,c);R.render(s,c)}

// ==================== 2. パック開封 ====================
// 厚みのあるパック（2026-12-26）：表の面は平らなまま一定の厚みがあり、ふちだけ丸く落ちる。上下のギザギザは薄い
const PKD=.3,PKR=.13;
function packGeo(w,h,seal,sg){let cut=(L,r0,r1,n)=>{let a=[];for(let i=0;i<=8;i++)a.push(r0*(1-Math.cos(i/8*Math.PI/2)));for(let i=1;i<n;i++)a.push(r0+(L-r0-r1)*i/n);for(let i=8;i>=0;i--)a.push(L-r1*(1-Math.cos(i/8*Math.PI/2)));return a};
 let rt=.24,X=cut(w,PKR,PKR,6),Y=[0,seal*.5,...cut(h-seal,rt,rt,8).map(y=>y+seal)],P=[],U=[],I=[],nx=X.length,q=(d,r)=>{let t=Math.min(1,Math.max(0,d/r));return Math.sqrt(1-(1-t)*(1-t))};
 for(const y of Y)for(const x of X){let z=y<=seal?0:q(Math.min(x,w-x),PKR)*q(Math.min(y-seal,h-y),rt)*PKD;P.push(x-w/2,y-h/2,(z+.002)*sg);U.push(x/w,y/h)}
 for(let j=0;j<Y.length-1;j++)for(let i=0;i<nx-1;i++){let a=j*nx+i,b=a+1,c=a+nx,d=c+1;sg>0?I.push(a,b,d,a,d,c):I.push(a,d,b,a,c,d)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();{let n=g.attributes.normal;for(let j=0;j<3;j++)for(let i=0;i<nx;i++)n.setXYZ(j*nx+i,0,0,sg)}g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(P.length).fill(1),3));return g}
// ふちの明暗：左上から光が当たった濃淡を、傾きに合わせて付ける（表の平らな面は絵の色のまま）
const pkFace=z=>{let t=clamp((Math.abs(z)-.2)/.5);return t*t*(3-2*t)}; // 1＝表の面、0＝側面（絵を引き伸ばさず無地にする）
function packShade(m,e){let n=m.geometry.attributes.normal,c=m.geometry.attributes.color,v=new T.Vector3();for(let i=0;i<n.count;i++){v.fromBufferAttribute(n,i).applyEuler(e);let s=1+1.25*(-.42*v.x+.5*v.y+.76*v.z-.76);s=Math.max(.34,Math.min(1.35,s))*pkFace(n.getZ(i));c.setXYZ(i,s,s,s)}c.needsUpdate=true}
// 側面は藍色の無地。左から当たる光で面の向きが分かるようにする
function packRim(m,e){let n=m.geometry.attributes.normal,c=m.geometry.attributes.color,v=new T.Vector3();for(let i=0;i<n.count;i++){let k=1-pkFace(n.getZ(i));v.fromBufferAttribute(n,i).applyEuler(e);let l=.3+Math.max(0,-v.x)*.75+Math.max(0,v.y)*.45+Math.max(0,v.x)*.22,h=Math.pow(Math.max(0,-v.x*.72+v.z*.69),14)*.3;c.setXYZ(i,k*(.2*l+h),k*(.155*l+h*.9),k*(.5*l+h*.95))}c.needsUpdate=true}
async function pack3d(w){let img=w.querySelector('.pk-body img');if(!img||w.classList.contains('empty'))return;await load();if(!T||!w.isConnected)return;
 let src=img.getAttribute('src'),[tb,tt,tc]=await Promise.all([texReady(src),texReady('art/pack3d-top.webp?v=2'),texReady('cards/card_back.webp')]);if(!tb||!tt||!w.isConnected||w.classList.contains('torn'))return;
 let s=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.1,60);lights(s,.75);renderer();
 let W=3,HB=W*1485/1080,HT=W*130/1080,g=new T.Group();s.add(g);
 for(const m of [tb,tt]){m.anisotropy=R.capabilities.getMaxAnisotropy();m.needsUpdate=true}
 let foil=(m,c)=>new T.MeshBasicMaterial({map:m,color:c||0xffffff,alphaTest:.5,toneMapped:false});
 let sl=HB*120/1485,fr=new T.Mesh(packGeo(W,HB,sl,1),foil(tb)),bk=new T.Mesh(packGeo(W,HB,sl,-1),foil(tb));for(const m of [fr,bk])m.material.vertexColors=true;
 let rim=[fr,bk].map((m,i)=>{let q=new T.Mesh(packGeo(W,HB,sl,i?-1:1),new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.add(q);return q});
 let sd=new T.Mesh(new T.PlaneGeometry(W*1.42,(HB+HT)*1.26),new T.MeshBasicMaterial({map:canvasTex('pkshadow',256,384,(x)=>{x.filter='blur(16px)';x.fillStyle='#04021a';x.fillRect(44,44,168,296)}),transparent:true,opacity:.75,depthWrite:false,toneMapped:false}));sd.position.set(.26,-.26,-2.4);sd.scale.setScalar(1.14);sd.renderOrder=-1;s.add(sd);
 const lit=()=>{packShade(fr,g.rotation);packRim(rim[0],g.rotation);if(torn<0){packShade(bk,g.rotation);packRim(rim[1],g.rotation)}else sd.material.opacity*=.9};
 fr.position.y=bk.position.y=-HT/2;g.add(fr,bk);
 // 傾けたときだけ、うすい光の筋が表紙の上を通る
 let gc=document.createElement('canvas');gc.width=512;gc.height=8;{let x=gc.getContext('2d'),q=x.createLinearGradient(0,0,512,0);q.addColorStop(.3,'#0000');q.addColorStop(.5,'#ffffff');q.addColorStop(.7,'#0000');x.fillStyle='#000';x.fillRect(0,0,512,8);x.fillStyle=q;x.fillRect(0,0,512,8)}
 let gt=new T.CanvasTexture(gc);gt.wrapS=T.ClampToEdgeWrapping;let gl=new T.Mesh(new T.PlaneGeometry(W-PKR*2,HB-sl-.5),new T.MeshBasicMaterial({map:gt,transparent:true,opacity:.09,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));gl.position.set(0,sl/2,PKD+.02);fr.add(gl);gt.center.set(.5,.5);gt.rotation=.32;
 let tg=new T.PlaneGeometry(W,HT,48,3),tp=new T.Mesh(tg,foil(tt)),base=tg.attributes.position.array.slice();tp.material.side=T.DoubleSide;tp.position.y=HB/2-.004;g.add(tp);
 // 中のカードと光（封を切ると出てくる）
 let cards=[];if(tc)for(let i=0;i<5;i++){let m=new T.Mesh(new T.PlaneGeometry(W*.78,W*.78*1.5),new T.MeshBasicMaterial({map:tc,transparent:true,opacity:0}));m.position.set(0,-.35,-.05+i*.02);g.add(m);cards.push(m)}
 let beam=[];for(let i=0;i<7;i++){let m=new T.Mesh(new T.PlaneGeometry(1.1,5.4),new T.MeshBasicMaterial({map:ray(),color:i%2?0xffe29a:0xfff8df,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));m.position.set((i-3)*.4,HB/2+1.7,.1);m.rotation.z=-(i-3)*.12;m.scale.y=-1;g.add(m);beam.push(m)}
 let fl=glow(0xfff0c0,1,0);fl.position.set(0,HB/2,.5);g.add(fl);let sp=points(80,0xffdf8a,.13,()=>({x:rnd(-1.3,1.3),y:HB/2-.2,z:rnd(-.1,.3),vx:rnd(-1.6,1.6),vy:rnd(2.5,7),vz:rnd(-.3,2.4)}));sp.material.opacity=0;g.add(sp);
 let K=1.7,rx=5,ry=17,torn=-1,cut=w.querySelector('.cut'),pk=0;cam.position.z=(HB+HT)*K/2/Math.tan(cam.fov*Math.PI/360);
 play(w,s,cam,(t,dt)=>{let cs=w.style,vx=parseFloat(cs.getPropertyValue('--rx'))||0,vy=parseFloat(cs.getPropertyValue('--ry'))||0,drag=w.classList.contains('dragging'),f=1-Math.pow(drag?.0001:.02,dt);
  let ix=(drag?0:Math.sin(t*.8)*3)+5,iy=(drag?0:Math.sin(t*.62)*9)+17;rx+=((-vx*1.7+ix)-rx)*f;ry+=((vy*2.3+iy)-ry)*f;g.rotation.set(rx*Math.PI/180,ry*Math.PI/180,0);gt.offset.x=-ry/26;lit();
  if(torn<0&&w.classList.contains('torn'))torn=t;
  let k=torn<0?(parseFloat(cut.style.width)||0)/100:1;pk+=(k-pk)*(1-Math.pow(.0001,dt));
  let a=tg.attributes.position;for(let i=0;i<a.count;i++){let x=base[i*3],y=base[i*3+1],u=x/W+.5,q=Math.max(0,pk*1.05-u);a.setXYZ(i,x+q*q*.9,y+q*q*1.5+q*.12,q*1.15*Math.sin(Math.min(2.4,q*3.2)))}if(pk>.002){a.needsUpdate=true;tg.computeVertexNormals()}
  if(torn>=0){let b=t-torn;tp.position.set(b*2.2,HB/2+b*2.4-b*b*1.2,b*2.2);tp.rotation.set(b*3,b*1.5,-b*4);
   beam.forEach((m,i)=>{m.material.opacity=.85*clamp(b/.16)*(.65+.35*Math.sin(t*5+i*1.9))});fl.material.opacity=clamp(b/.12);fl.scale.setScalar(2+b*7);sp.material.opacity=1;sp.step(q=>{q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.vy-=3.4*dt});
   let e=ease((b-.1)/.65);cards.forEach((m,i)=>{m.material.opacity=clamp((b-.08)/.1);m.position.set((i-2)*.34*e,-.35+3.0*e-Math.abs(i-2)*.1*e,-.05+i*.02+Math.max(0,e-.7)*.9);m.rotation.z=-(i-2)*.13*e});
   let dn=ease((b-.35)/.5);fr.position.y=bk.position.y=-HT/2-dn*.9}},{css:'position:absolute;left:50%;top:50%;translate:-50% -50%;pointer-events:none;max-width:none',w:w.clientWidth*K,h:w.clientHeight*K,dpr:3,fps:()=>w.classList.contains('dragging')||torn>=0||Math.abs(pk)>.01?0:30});
 w.classList.add('g3on')}
{const pk=window.pack||pack;window.pack=pack=function(){let r=pk.apply(this,arguments);try{let w=document.getElementById('wrapper');if(w&&can())setTimeout(()=>pack3d(w).catch(e=>{console.error(e);w.classList.remove('g3on')}),0)}catch(e){}return r}}
// 主神が出たとき：カードのうしろに光の輪と粒（SRは専用の動画演出があるので付けない）
{const af=afterFlip;afterFlip=function(st){let r=af.apply(this,arguments);try{let k=st.dataset.r;if(T&&can()&&k==='主神')halo(st,false)}catch(e){console.error(e)}return r}}
function halo(host,sr){let s=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.1,60);cam.position.z=9;renderer();lights(s);let C=sr?[0xffd86a,0xff8fd0,0x7fd8ff,0xb79bff]:[0xffd86a,0xffb347],rays=[],rings=[];
 for(let i=0;i<(sr?18:10);i++){let m=new T.Mesh(new T.PlaneGeometry(.9,7),new T.MeshBasicMaterial({map:ray(),color:C[i%C.length],transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false})),p=new T.Group();m.position.y=3.3;m.scale.y=-1;p.add(m);p.rotation.z=i/(sr?18:10)*Math.PI*2;p.position.z=-1;s.add(p);rays.push(p)}
 for(let i=0;i<(sr?3:1);i++){let m=new T.Mesh(new T.TorusGeometry(2.7+i*.35,.035,10,90),new T.MeshStandardMaterial({color:C[i],metalness:1,roughness:.2,envMap:env,envMapIntensity:2.4,emissive:C[i],emissiveIntensity:.5}));s.add(m);rings.push(m)}
 let sp=points(sr?130:60,C[0],.16,()=>{let a=rnd(0,6.28),d=rnd(.4,1);return {x:0,y:0,z:0,vx:Math.cos(a)*d*6,vy:Math.sin(a)*d*6,vz:rnd(-1,3)}});s.add(sp);
 play(host,s,cam,(t,dt)=>{let a=ease(t/.6);rays.forEach((p,i)=>{p.rotation.z+=dt*(i%2?.22:-.14);p.children[0].material.opacity=(sr?.55:.35)*a;p.scale.setScalar(.2+.31*a)});rings.forEach((m,i)=>{m.scale.setScalar(.3+.7*a);m.rotation.set(1.15+Math.sin(t*.7+i)*.35,t*(.5+i*.2),i)});sp.material.opacity=clamp(2.2-t);sp.step(q=>{q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.vx*=.965;q.vy*=.965});return true},
 {first:true,css:'position:absolute;left:50%;top:50%;translate:-50% -50%;pointer-events:none;z-index:0;max-width:none;',w:Math.min(innerWidth,560)*1.25,h:Math.min(innerWidth,560)*1.25,dpr:1,fps:30})}

// ==================== 3. 神像の間 ====================
const SG={2:'raiga',5:'kodama',0:'kagura',3:'hayate',10:'oboro',20:'zeus',21:'poseidon',22:'anubis',23:'odin',24:'loki'},SP={2:'story/portraits/raiga-child.webp',5:'story/portraits/kodama-child.webp',0:'story/portraits/kagura-child.webp',3:'story/portraits/hayate-child.webp',10:'story/portraits/oboro-child.webp',20:'story/portraits/zeus.webp'},su=i=>SP[i]||'art/st-'+SG[i]+'.webp',SC={2:0xffd34d,5:0x7fce6a,0:0xff7a45,3:0x5fc4ff,10:0xb478ff,20:0xffe27a,21:0x4fd8e0,22:0xc08bff,23:0x9fe0d0,24:0xff5a5a};
const bestForm=i=>ownForm(i,'SR')?3:ownForm(i,'R')?2:ownForm(i,'N')?1:0;
let hallAt=0;
window.hall=async function(){if(!can()){album();return}tag.textContent='';let ids=HERO_IDS.filter(i=>SG[i]);
 app.innerHTML='<div class="scene hall"><div class="hall-gl"><p class="hall-load">神像の間を開いています…</p></div><header class="sc-head"><button class="btn-back" onclick="album()">‹ 図鑑</button><b>神像の間</b><span></span></header>'
 +'<div class="hall-info"><button class="hall-ar" data-d="-1" aria-label="前の主神">‹</button><div><small id="hlT"></small><b id="hlN"></b><p id="hlF"></p></div><button class="hall-ar" data-d="1" aria-label="次の主神">›</button><button class="btn-navy" id="hlB">カードを見る</button></div></div>';
 await load();let host=app.querySelector('.hall-gl');if(!T||!host){if(!T)album();return}renderer();
 await Promise.all(ids.map(i=>texReady(su(i))).concat(texReady('story/backgrounds/tenza.webp')));if(!host.isConnected)return;host.innerHTML='';
 let s=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.1,120);s.fog=new T.Fog(0x0a0922,13,34);lights(s,.8);
 let N=ids.length,RD=7.2,ring=new T.Group(),mir=new T.Group();s.add(ring,mir);mir.scale.y=-1;mir.position.y=-.02;
 let sky=new T.Mesh(new T.CylinderGeometry(24,24,26,40,1,true,Math.PI*.62,Math.PI*.76),new T.MeshBasicMaterial({map:tex('story/backgrounds/tenza.webp'),side:T.BackSide,color:0x5d5788,fog:false}));sky.position.y=6;s.add(sky);
 let ped=[0x55536a,0x9a7350,0xc4ccdc,0xe8b54a];
 const statue=(id,i,low)=>{let g=new T.Group(),f=bestForm(id),t=TX[su(id)],im=t.image,h=SP[id]?3.5:2.7,w=h*im.width/im.height;if(w>2.6){w=2.6;h=w*im.height/im.width}
  let geo=new T.PlaneGeometry(w,h),n=low?1:f?7:2,ed=new T.MeshStandardMaterial({map:t,color:f?ped[f]:0x222038,metalness:.7,roughness:.35,envMap:env,envMapIntensity:1,alphaTest:.5,side:T.DoubleSide});if(f){ed.map=null;ed.alphaMap=null;ed.map=t;ed.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <map_fragment>','vec4 sC=texture2D(map,vMapUv);diffuseColor.a*=sC.a;')}}
  for(let j=0;j<n-1;j++){let m=new T.Mesh(geo,ed);m.position.z=-.17+j*.027;g.add(m)}
  let fm=new T.Mesh(geo,f?new T.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,color:0x9a96b0,emissiveIntensity:.42,roughness:.6,metalness:.05,envMap:env,envMapIntensity:.4,alphaTest:.45}):new T.MeshStandardMaterial({map:t,color:0x1b1934,emissive:0x0c0b22,roughness:.8,alphaTest:.5}));g.add(fm);
  g.children.forEach(m=>m.position.y=h/2+1.02);
  let pm=new T.MeshStandardMaterial({color:ped[f],metalness:f?.85:.2,roughness:f>1?.28:.5,envMap:env,envMapIntensity:1.1}),sm=new T.MeshStandardMaterial({map:stone(),color:0x6d6a92,roughness:.7,envMap:env,envMapIntensity:.4});
  [[1.18,1.32,.16,.08,sm],[1,1.05,.62,.47,sm],[1.14,1.06,.1,.83,pm],[1.02,1.12,.12,.94,pm]].forEach(([a,b,hh,y,mt])=>{let m=new T.Mesh(new T.CylinderGeometry(a,b,hh,8),mt);m.position.y=y;m.rotation.y=Math.PI/8;g.add(m)});
  let a=i/N*Math.PI*2;g.position.set(Math.sin(a)*RD,0,Math.cos(a)*RD);g.userData.a=a;return g};
 let S=ids.map((id,i)=>{let g=statue(id,i);ring.add(g);let m=statue(id,i,true);mir.add(m);return {id,g,m}});
 for(let i=0;i<N;i++){let a=(i+.5)/N*Math.PI*2,m=new T.Mesh(new T.CylinderGeometry(.26,.3,7,12),new T.MeshStandardMaterial({map:stone(),color:0x4b477a,roughness:.7}));m.position.set(Math.sin(a)*(RD+2.4),3.5,Math.cos(a)*(RD+2.4));ring.add(m)}
 let fl=new T.Mesh(new T.CircleGeometry(26,48),new T.MeshBasicMaterial({color:0x0d0b22,transparent:true,opacity:.86}));fl.rotation.x=-Math.PI/2;s.add(fl);
 let cone=new T.Mesh(new T.CylinderGeometry(.5,1.7,7,28,1,true),new T.MeshBasicMaterial({color:0xffe2a0,transparent:true,opacity:.09,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));cone.position.set(0,4.2,RD);s.add(cone);
 let spot=new T.PointLight(0xfff0d0,20,9,1.6);spot.position.set(0,4.6,RD+2.2);s.add(spot);let aura=glow(0xffd34d,4.6,0);aura.position.set(0,2.3,RD-.6);s.add(aura);
 let mot=points(50,0xffe0a0,.07,()=>({x:rnd(-3,3),y:rnd(0,5),z:RD+rnd(-1.6,2),v:rnd(.1,.45),p:rnd(0,6)}));mot.material.fog=false;s.add(mot);
 let at=clamp(hallAt,0,N-1),ang=-at/N*Math.PI*2,vel=0,dn=null,yaw=0,shown=-1;
 const norm=x=>((x%N)+N)%N,info=i=>{shown=i;hallAt=i;let id=ids[i],f=bestForm(id);aura.material.color.set(SC[id]);document.getElementById('hlT').textContent=GOD_CARDS[id].type+'　'+(i+1)+' / '+N;document.getElementById('hlN').textContent=f?GOD_CARDS[id].name:'まだ見ぬ主神';
  document.getElementById('hlF').innerHTML=['N','R','SR'].map(q=>'<i class="'+(ownForm(id,q)?'on':'')+'">'+q+'</i>').join('')+(f?'<span>'+['','銅の台座','銀の台座','金の台座'][f]+'</span>':'<span>パックで出会える</span>');let b=document.getElementById('hlB');b.disabled=!f;b.onclick=()=>godDetail(id,f-1)};
 let goal=null;const go=d=>{let i=Math.round(-ang/(Math.PI*2)*N)+d;goal=-i/N*Math.PI*2};
 app.querySelectorAll('.hall-ar').forEach(b=>b.onclick=()=>go(+b.dataset.d));
 host.onpointerdown=e=>{dn={x:e.clientX,a:ang,t:e.timeStamp,lx:e.clientX};goal=null;vel=0;host.setPointerCapture(e.pointerId)};
 host.onpointermove=e=>{if(!dn)return;let k=.0042;vel=(e.clientX-dn.lx)*k;dn.lx=e.clientX;ang=dn.a+(e.clientX-dn.x)*k};
 host.onpointerup=host.onpointercancel=e=>{if(!dn)return;dn=null;let i=Math.round((-ang-vel*9)/(Math.PI*2)*N);goal=-i/N*Math.PI*2};
 play(host,s,cam,(t,dt,w,h)=>{let pt=w<h;cam.position.set(0,pt?2.75:2.5,RD+(pt?10.4:9.4));cam.lookAt(0,pt?1.35:1.9,RD-1);
  if(!dn){if(goal==null)go(0);ang+=(goal-ang)*(1-Math.pow(.004,dt))}
  ring.rotation.y=mir.rotation.y=ang;let i=norm(Math.round(-ang/(Math.PI*2)*N));if(i!==shown)info(i);
  S.forEach((q,j)=>{let r=q.g.userData.a+ang;r=Math.atan2(Math.sin(r),Math.cos(r));let sw=Math.sin(t*.7+j)*.2,y=q.g.userData.a-r+clamp(r*1.7,-1.2,1.2)+sw;q.g.rotation.y=q.m.rotation.y=y;let near=Math.abs(r);q.g.visible=near<2.2;q.m.visible=near<.9;let L=q.g.children;if(q.k==null)q.k=L.filter(c=>c.geometry.type==='PlaneGeometry').length-1;for(let e=0;e<q.k;e++)L[e].visible=near<.75||e%3===0});
  let f=bestForm(ids[i]);aura.material.opacity+=(((f?[0,.22,.34,.6][f]:0))-aura.material.opacity)*.06;mot.material.color.set(f===3?0xffd86a:0xbfc4ff);mot.step(q=>{q.y+=q.v*dt*(f===3?2.2:1);q.x+=Math.sin(t+q.p)*.002;if(q.y>5)q.y=0});return true},{dpr:1.5,fps:()=>dn||(goal!=null&&Math.abs(goal-ang)>.004)?0:30})};
{const al=album;album=window.album=function(){let r=al.apply(this,arguments);try{let h=app.querySelector('.al-set');if(h&&can())h.insertAdjacentHTML('beforebegin','<button class="hall-in" onclick="hall()"><span><b>神像の間</b><small>集めた主神を、立体で眺める</small></span><em>入る ›</em></button>')}catch(e){}return r}}

// ==================== 4. 試練の塔 ====================
function roofGeo(w,h,o){let g=new T.BufferGeometry(),P=[],n=8,q=(a,b,c)=>{P.push(...a,...b,...c)};
 // 反り上がった軒：四隅ほど高くなる
 const e=(s,u)=>{let c=u*2-1,l=w/2+o+.05*Math.pow(Math.abs(c),3),y=.16*Math.pow(Math.abs(c),3),x=c*l;return s===0?[x,y,l]:s===1?[l,y,-x]:s===2?[-x,y,-l]:[-l,y,x]},tp=(s,u)=>{let c=u*2-1,l=w*.36,x=c*l;return s===0?[x,h,l]:s===1?[l,h,-x]:s===2?[-x,h,-l]:[-l,h,x]};
 for(let s=0;s<4;s++)for(let i=0;i<n;i++){let a=e(s,i/n),b=e(s,(i+1)/n),c=tp(s,(i+1)/n),d=tp(s,i/n),m=(p,r)=>p.map((v,k)=>k===1?v*.5+r[k]*.5-.09:(v+r[k])/2),ab=m(a,d),bb=m(b,c);q(a,b,bb);q(a,bb,ab);q(ab,bb,c);q(ab,c,d)}
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();return g}
async function tower3d(sc){await load();if(!T||!sc.isConnected)return;renderer();let N=sc.querySelectorAll('.tw-f').length,cl=save.tower||0,host=document.createElement('div');host.className='tw-gl';sc.prepend(host);sc.classList.add('tw3');
 let s=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.1,140);s.fog=new T.Fog(0x15123a,24,62);lights(s,.7);let tw=new T.Group(),H=1.5;s.add(tw);
 let win=k=>canvasTex('win'+k,128,96,(g)=>{g.fillStyle=k?'#5a1d1a':'#2c2854';g.fillRect(0,0,128,96);g.fillStyle=k?'#8c2f22':'#3d3870';for(let i=0;i<5;i++)g.fillRect(i*31-3,0,7,96);g.fillRect(0,0,128,9);g.fillRect(0,86,128,10);for(let i=0;i<4;i++){g.fillStyle=k?(k>1?'#fff2c0':'#ffc765'):'#100e26';g.fillRect(i*31+8,20,16,56);g.strokeStyle=k?'#5a1d1a':'#2c2854';g.lineWidth=2;for(let j=1;j<4;j++){g.beginPath();g.moveTo(i*31+8,20+j*14);g.lineTo(i*31+24,20+j*14);g.stroke()}g.beginPath();g.moveTo(i*31+16,20);g.lineTo(i*31+16,76);g.stroke()}});
 let rf=[0x454080,0x2f4a63,0x3b6f86],gold=new T.MeshStandardMaterial({color:0xe5ad42,metalness:.95,roughness:.3,envMap:env}),dull=new T.MeshStandardMaterial({color:0x4a466e,metalness:.5,roughness:.5,envMap:env});
 let base=new T.Mesh(new T.CylinderGeometry(3.1,3.9,1.1,8),new T.MeshStandardMaterial({map:stone(),color:0x7c78a4,roughness:.8}));base.position.y=-.55;tw.add(base);
 for(let i=0;i<N;i++){let st=i<cl?1:i===cl?2:0,w=3.2-i*.17,y=i*H,t=win(st),b=new T.Mesh(new T.BoxGeometry(w,H*.74,w),new T.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:st===2?1.1:st?.75:.3,roughness:.7}));b.position.y=y+H*.37;tw.add(b);
  let r=new T.Mesh(roofGeo(w,H*.36,.55),new T.MeshStandardMaterial({color:rf[st],roughness:.45,metalness:.35,envMap:env,envMapIntensity:.8,side:T.DoubleSide}));r.position.y=y+H*.68;tw.add(r);
  let rl=new T.Mesh(new T.BoxGeometry(w+.42,.07,w+.42),st?gold:dull);rl.position.y=y+.04;tw.add(rl);
  if(st)for(const [x,z] of [[1,1],[1,-1],[-1,1],[-1,-1]]){let g=glow(0xffa94a,.55,.9);g.position.set(x*(w/2+.5),y+H*.7,z*(w/2+.5));tw.add(g)}}
 let sp=new T.Mesh(new T.ConeGeometry(.16,1.9,8),cl>=N?gold:dull);sp.position.y=N*H+.8;tw.add(sp);
 let bc=glow(0xffdf80,5,.5);bc.position.y=(Math.min(cl,N-1)+.4)*H;tw.add(bc);
 let stars=points(170,0xdfe6ff,.16,()=>({x:rnd(-24,24),y:rnd(5,44),z:rnd(-30,-12)}));stars.material.fog=false;s.add(stars);
 let cd=[];for(let i=0;i<8;i++){let m=new T.Sprite(new T.SpriteMaterial({map:soft(),color:0x8d86c8,transparent:true,opacity:.17,depthWrite:false,fog:false}));m.scale.set(rnd(6,12),rnd(1.6,3),1);m.position.set(rnd(-9,9),rnd(-1.5,N*H*.8),rnd(-7,4));s.add(m);cd.push(m)}
 let mv=0,y=0,first=true,fs=[...sc.querySelectorAll('.tw-f')].reverse(); // fs[0]=1階
 play(host,s,cam,(t,dt,w,h)=>{let r0=fs[0].getBoundingClientRect(),r9=fs[N-1].getBoundingClientRect(),mid=h*.52,k=(r0.top+r0.height/2-mid)/((r0.top+r0.height/2)-(r9.top+r9.height/2)||1)*(N-1);k=clamp(k,-.4,N-.4);
  let g=k*H+.6;y=first?g:y+(g-y)*(1-Math.pow(.002,dt));mv=Math.abs(g-y);first=false;let pt=w<h,D=pt?31:21,a=.62+Math.sin(t*.12)*.16+y*.035;
  let v=pt?3.4+y*.52:y;cam.position.set(Math.sin(a)*D,v+3.2,Math.cos(a)*D);cam.lookAt(0,v+.6,0);cam.setViewOffset(w,h,pt?w*.31:w*.27,0,w,h);
  bc.material.opacity=.36+.2*Math.sin(t*2);cd.forEach((m,i)=>{m.position.x+=dt*(.1+i%3*.06);if(m.position.x>11)m.position.x=-11});return true},{dpr:1.25,fps:()=>mv>.02?0:20})}
{const tm=towerMenu;towerMenu=window.towerMenu=function(){let r=tm.apply(this,arguments);try{let sc=app.querySelector('.scene.tw');if(sc&&can())tower3d(sc).catch(e=>{console.error(e);sc.classList.remove('tw3')})}catch(e){}return r}}

// ==================== 5. 第2弾の主神の覚醒 ====================
const AW={20:['zeus',0xffe27a,0x6f9bff],21:['poseidon',0x59e6ee,0x2f7fff],22:['anubis',0xffc861,0xb06bff],23:['odin',0xa8f0e0,0x6f9bd8],24:['loki',0xff8a4a,0xff3a5a]};
function bulge(w,h,d){let g=new T.PlaneGeometry(w,h,24,24),a=g.attributes.position;for(let i=0;i<a.count;i++){let x=a.getX(i)/(w/2),y=a.getY(i)/(h/2);a.setZ(i,d*(1-Math.min(1,x*x*.8+y*y*.6)))}return g}
async function awaken3d(id){let [n,c1,c2]=AW[id];await load();if(!T)return;renderer();let [f,b]=await Promise.race([Promise.all([texReady('art/aw-'+n+'-f.webp'),texReady('art/aw-'+n+'-b.webp')]),new Promise(r=>setTimeout(()=>r([]),2500))]);if(!f||!b)return;
 let o=document.createElement('div'),nm=stageOf(id,2).name;o.className='g3-awk';o.setAttribute('role','dialog');o.setAttribute('aria-label',nm+' 覚醒（タップで進む）');o.innerHTML='<div class="g3-awk-gl"></div><div class="g3-awk-t"><small>覚醒</small><b>'+nm+'</b></div><i class="g3-awk-f"></i>';document.body.appendChild(o);
 let s=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.1,80),D=10,vis=2*D*Math.tan(18*Math.PI/180),pt=innerWidth<innerHeight,A=innerWidth/innerHeight,IW=pt?vis*A*1.38:vis*1.02,IH=IW*563/538,cy=pt?.55:0;
 const at=z=>(D-z)/D;
 let bg=new T.Mesh(new T.PlaneGeometry(IW,IH),new T.MeshBasicMaterial({map:b,color:0x000000,toneMapped:false}));bg.position.z=-4;bg.scale.setScalar(at(-4)*1.12);bg.position.y=cy*at(-4);
 let wash=glow(c2,vis*2.4,.35);wash.position.set(0,cy,-5);
 let ray2=[];for(let i=0;i<5;i++){let m=new T.Mesh(new T.PlaneGeometry(2.2,vis*1.7),new T.MeshBasicMaterial({map:ray(),color:i%2?c1:c2,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));m.position.set((i-2)*2.1,cy+1.5,-2.5);m.rotation.z=-(i-2)*.24;s.add(m);ray2.push(m)}
 let mk=(op,add,col,sc,z)=>{let m=new T.Mesh(bulge(IW,IH,.9),new T.MeshBasicMaterial({map:f,color:col,transparent:true,opacity:op,depthWrite:false,toneMapped:false,blending:add?T.AdditiveBlending:T.NormalBlending}));m.position.set(0,cy*at(z),z);m.scale.setScalar(at(z)*sc);s.add(m);return m};
 s.add(wash,bg);let rim=mk(0,true,c1,1.05,-.6),fg=mk(1,false,0x000000,1,0);
 let pz=()=>({a:rnd(0,6.28),r:rnd(3,7),x:0,y:0,z:rnd(-2,4),v:rnd(.6,1.4)}),sp=points(120,c1,.15,pz),up=points(90,0xfff4d8,.1,()=>({x:rnd(-4,4),y:rnd(-5,5),z:rnd(-1,5),v:rnd(.8,3)}));up.material.opacity=0;s.add(sp,up);
 let fl=o.querySelector('.g3-awk-f'),X=.95,sf=false;try{sfx('charge')}catch(e){}
 return new Promise(res=>{let fin=false;const end=()=>{if(fin)return;fin=true;o.classList.add('out');setTimeout(()=>{stop();o.remove();res()},260)};o.onclick=end;setTimeout(end,4200);
  play(o.querySelector('.g3-awk-gl'),s,cam,(t,dt)=>{let pre=clamp(t/X),b2=t-X,q=ease(b2/1.5);
   // カメラ：顔の近くから、回り込みながら引く
   let e=ease(t/2.9),x=-1.5+e*2.1,z=6.4+e*3.6;cam.position.set(x,cy+.9-e*.9,z);cam.lookAt(x*.25,cy+.55-e*.55,-1);
   if(b2<0){rim.material.opacity=.95*pre;wash.material.opacity=.3+.4*pre;sp.material.opacity=pre;sp.step(p=>{p.r=Math.max(.2,p.r-dt*5*p.v);p.a+=dt*1.6;p.x=Math.cos(p.a)*p.r;p.y=cy+Math.sin(p.a)*p.r});fl.style.opacity=clamp((t-X+.16)/.16)}
   else{if(!sf){sf=true;try{sfx('awaken')}catch(e){}o.classList.add('on')}fl.style.opacity=clamp(1-b2/.5);fg.material.color.setScalar(1);bg.material.color.setScalar(.35+.65*q);rim.material.opacity=.5*clamp(1.4-b2);wash.material.opacity=.4;
    ray2.forEach((m,i)=>{m.material.opacity=.42*clamp(b2/.3)*(.6+.4*Math.sin(t*2.2+i*2))});sp.material.opacity=clamp(1-b2);sp.step(p=>{p.r+=dt*9*p.v;p.x=Math.cos(p.a)*p.r;p.y=cy+Math.sin(p.a)*p.r});up.material.opacity=.9;up.step(p=>{p.y+=p.v*dt;if(p.y>6)p.y=-5})}
   if(t>3.5)end();return true},{dpr:1.5})})}
// 覚醒ムービー（SR_VIDEO）がある主神は、そちらだけを流す。3Dの覚醒は、ムービーがない主神（いまはロキ）だけ
const movie=id=>{try{return !!SR_VIDEO[id]}catch(e){return false}};
{const au=ascendUI;ascendUI=async function(f){
 if(f&&AW[f.id]&&!movie(f.id)&&f.stage===1&&canAwaken(f)&&!(f===p&&busy)&&can()&&!window.__aw3){window.__aw3=true;let was=busy;busy=true;
  try{document.querySelectorAll('.ep-hint,.handzoom,.tapview').forEach(x=>x.remove());render();await awaken3d(f.id)}catch(e){console.error(e);stop();document.querySelectorAll('.g3-awk').forEach(x=>x.remove())}finally{busy=was;window.__aw3=false}}
 return au.apply(this,arguments)}}
{const st=start;start=function(){let r=st.apply(this,arguments);try{if(can())[p,c].forEach(q=>{if(q&&AW[q.id]&&!movie(q.id))['f','b'].forEach(k=>{new Image().src='art/aw-'+AW[q.id][0]+'-'+k+'.webp'})})}catch(e){}return r}}
// 画面を移ったら、残った3Dを片づける
// ホームに戻ったら、3Dで使った絵をメモリから下ろす（次に使うとき読み直す）
function free(){for(const k in TX){try{TX[k].dispose()}catch(e){}if(/\.(webp|png|jpg)/.test(k))delete TX[k]}}
{const h=home;home=function(){stop();free();document.querySelectorAll('.g3-shrine,.g3-awk').forEach(x=>x.remove());return h.apply(this,arguments)}}
G3.awaken=awaken3d;
G3.kit=()=>({T,play,stop,renderer,env,texReady,canvasTex,soft,ray,glow,points,rnd});   // venue3d.js（対戦開始の会場）で使う道具
window.toggle3d=function(){G3.set(!on3d());render()};
{const sp=soundPanel;soundPanel=function(){return sp.apply(this,arguments).replace(/(<button[^>]*soundOpen=false)/,(isLite()?'':'<button class="btn3d" onclick="toggle3d()">3D演出：'+(on3d()?'ON（タップでOFF）':'OFF（タップでON）')+'</button>')+'$1')}}
})();
