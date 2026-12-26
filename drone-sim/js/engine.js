// 描画エンジン：空の焼き込み、実写テクスチャの地形、草、森（遠景は多方向の焼き込み画像）、水面、後処理
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import TREES from './trees-data.js';
import {asset} from './assets.js';

export const V3=THREE.Vector3;
const {PI,sin,cos,abs,min,max,hypot,atan2,exp,sqrt,floor}=Math;
export const clamp=(v,a,b)=>min(b,max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,D=PI/180;
export const sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
let seed=7;export const setSeed=s=>{seed=s},rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
export const hash=(x,y)=>{const s=sin(x*127.1+y*311.7)*43758.5453;return s-floor(s)};
export const noise=(x,y)=>{const i=floor(x),j=floor(y),u=sst(0,1,x-i),v=sst(0,1,y-j);return lerp(lerp(hash(i,j),hash(i+1,j),u),lerp(hash(i,j+1),hash(i+1,j+1),u),v)};
export const fbm=(x,y)=>noise(x,y)*.52+noise(x*2.03+5,y*2.03)*.26+noise(x*4.1,y*4.1+9)*.13+noise(x*8.3+3,y*8.3)*.09;
export const pause=()=>new Promise(r=>setTimeout(r,0));

/* ── レンダラー ── */
export const R=new THREE.WebGLRenderer({canvas:document.getElementById('cv'),antialias:false,powerPreference:'high-performance'});
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.NoToneMapping;R.autoClear=false;R.info.autoReset=false;
export const cam=new THREE.PerspectiveCamera(70,1,.1,5000);
export const Q={level:'high',grass:150,blade:120,treeN:110,treeR:75,shadow:4096,sky:3072,atlas:192,samples:4,ao:true};
export function setQuality(l){Q.level=l;Object.assign(Q,l==='high'?{grass:190,blade:170,treeN:90,treeR:75,shadow:4096,sky:4096,atlas:224,samples:4,ao:true}:l==='mid'?{grass:130,blade:104,treeN:60,treeR:48,shadow:2048,sky:3072,atlas:160,samples:4,ao:true}:{grass:70,blade:52,treeN:22,treeR:26,shadow:1024,sky:2048,atlas:128,samples:0,ao:false},{dens:1,det:1,ts:1024,ht:512,mir:1,dpr:1.5});if(l==='phone')Object.assign(Q,{grass:84,treeN:14,treeR:22,sky:1536,dens:.6,det:.62,ts:512,ht:256,mir:2,dpr:2})}
const U={spc:{value:1},time:{value:0},wind:{value:new THREE.Vector2(1,.4)},sunV:{value:new V3()},sunC:{value:new THREE.Color()},rT:{value:null},rM:{value:new THREE.Matrix4()},rO:{value:0},front:{value:-1e3},kT:{value:null},kS:{value:2000},qa:{value:0},qt:{value:0},hT:{value:null},fd:{value:new THREE.Vector2(1,0)}};
export {U};

/* ── テクスチャ ── */
const texCache={};
const loadImg=n=>new Promise((ok,ng)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ng(Error('画像を読み込めません：'+n));i.src=asset(n)});
export async function tex(n,srgb=true,rep=1){const k=n+rep;if(texCache[k])return texCache[k];const t=new THREE.Texture(await loadImg(n));t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return texCache[k]=t}
let layers;
async function layerArrays(prog){ // 地面6種を1つの配列テクスチャに
  if(layers)return layers;const N=['grass','patch','leaves','soil','cliff','rocks'],mk=async(suf,s,srgb)=>{const c=document.createElement('canvas');c.width=c.height=s;const x=c.getContext('2d',{willReadFrequently:true}),b=new Uint8Array(s*s*4*N.length);
    for(let i=0;i<N.length;i++){x.drawImage(await loadImg(N[i]+suf+'.webp'),0,0,s,s);b.set(x.getImageData(0,0,s,s).data,i*s*s*4);prog?.()}
    const t=new THREE.DataArrayTexture(b,s,s,N.length);t.format=THREE.RGBAFormat;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t};
  return layers={a:await mk('',Q.ts,true),n:await mk('_n',min(512,Q.ts),false)}}
export function canvasTex(w,h,f,{srgb=true,rep=true}={}){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t}
export function normalFrom(s,hf,k=2){ // 高さ関数→法線マップ（周期sで折り返す）
  const h=new Float32Array(s*s),b=new Uint8Array(s*s*4);for(let y=0;y<s;y++)for(let x=0;x<s;x++)h[y*s+x]=hf(x/s,y/s);
  for(let y=0;y<s;y++)for(let x=0;x<s;x++){const a=h[y*s+(x+1)%s]-h[y*s+(x+s-1)%s],c=h[((y+1)%s)*s+x]-h[((y+s-1)%s)*s+x],n=1/hypot(a*k,c*k,1),i=(y*s+x)*4;b[i]=(-a*k*n*.5+.5)*255;b[i+1]=(-c*k*n*.5+.5)*255;b[i+2]=(n*.5+.5)*255;b[i+3]=255}
  const t=new THREE.DataTexture(b,s,s);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
let waveN;export const waves=()=>waveN??=(()=>{const W=[];let q=3;const r=()=>(q=(q*48271)%2147483647)/2147483647;for(let i=0;i<46;i++){const a=(r()-.5)*2.4,k=2+floor(r()**1.6*26);W.push([Math.round(cos(a)*k),Math.round(sin(a)*k),r()*6.28,1/(k**1.15)])}
  return normalFrom(256,(x,y)=>{let h=0;for(const[a,b,p,m]of W){const s=.5+.5*sin((a*x+b*y)*2*PI+p);h+=m*s*s*(.6+.4*s)}return h},26)})();

/* ── 全画面パス ── */
const fsCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),fsQ=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),fsS=new THREE.Scene();fsQ.frustumCulled=false;fsS.add(fsQ);
const pass=(m,rt)=>{fsQ.material=m;R.setRenderTarget(rt);R.render(fsS,fsCam)};
const fsm=(frag,u,extra)=>new THREE.ShaderMaterial(Object.assign({uniforms:u,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 vUv;\n'+frag,depthTest:false,depthWrite:false},extra));

/* ── 空：大気の散乱と体積雲を一度だけ計算して焼き込む ── */
const skyBake=fsm(`
uniform vec3 sun,add0,add1,glow,ovA,ovB,ovH;uniform float sunI,cov,dens,haze,cloudL,seed,ovc;
const float R0=6371e3,R1=6451e3;const vec3 bR=vec3(5.8,13.5,33.1)*1e-6;
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float sph(vec3 o,vec3 d,float r){float b=dot(o,d),c=dot(o,o)-r*r;return -b+sqrt(max(b*b-c,0.));}
vec2 od(vec3 p,vec3 d){float L=sph(p,d,R1)/6.;vec2 s=vec2(0);for(int i=0;i<6;i++){float h=length(p+d*L*(float(i)+.5))-R0;s+=exp(-h/vec2(8e3,1200.))*L;}return s;}
vec3 atmo(vec3 d,out vec3 T){vec3 o=vec3(0,R0+60.,0);float L=sph(o,d,R1),dt;vec2 acc=vec2(0);vec3 a=vec3(0),b=vec3(0);float bM=21e-6*haze;float pt=0.;
 for(int i=0;i<18;i++){float t1=L*pow(float(i+1)/18.,2.);dt=t1-pt;vec3 p=o+d*(pt+dt*.5);pt=t1;float h=length(p)-R0;vec2 r=exp(-h/vec2(8e3,1200.))*dt;acc+=r;vec2 l=od(p,sun);vec3 t=exp(-(bR*(acc.x+l.x)+bM*1.1*(acc.y+l.y)));a+=r.x*t;b+=r.y*t;}
 float m=dot(d,sun),g=.78;float pr=.0597*(1.+m*m),pm=.1194*(1.-g*g)*(1.+m*m)/((2.+g*g)*pow(1.+g*g-2.*g*m,1.5));T=exp(-(bR*acc.x+bM*acc.y));
 return sunI*(a*bR*pr*1.6+b*bM*pm+a*bR*.012);}
float cl(vec3 p,bool hi){float y=(p.y-1300.)/1500.;if(y<0.||y>1.)return 0.;vec3 q=p*.00042+seed;float n=n3(q)*.55+n3(q*2.3)*.26+n3(q*5.1)*.12;if(hi)n+=n3(q*11.)*.055+n3(q*23.)*.03;else n+=.043;
 float s=smoothstep(0.,.14,y)*smoothstep(1.,.35,y);return clamp((n-(1.-cov))*s*3.2,0.,1.)*dens;}
void main(){float ph=(vUv.x-.5)*6.2831853,th=(vUv.y-.5)*3.14159265;vec3 d=vec3(cos(th)*cos(ph),sin(th),cos(th)*sin(ph));vec3 T;vec3 u=normalize(vec3(d.x,max(d.y,.004),d.z));vec3 c=atmo(u,T);
 vec3 sT;atmo(vec3(0,1,0),sT);vec3 T2;vec2 so=od(vec3(0,R0+2000.,0),sun);vec3 sunCol=sunI*.085*exp(-(bR*so.x+21e-6*haze*1.1*so.y))*step(-.05,sun.y);vec3 T3;vec3 zen=atmo(normalize(vec3(.2,1,.1)),T3)*.9+vec3(.012);
 c+=mix(add1,add0,pow(clamp(u.y,0.,1.),.4));c+=glow*exp(-u.y*7.)*(.35+.65*pow(max(0.,dot(normalize(u.xz),vec2(0,-1))),2.));
 if(u.y>.012&&cov>.01){float t0=1300./u.y,t1=2800./u.y;t1=min(t1,t0+9000.);float n=44.,dt=(t1-t0)/n,Tr=1.;vec3 S=vec3(0);float t=t0+dt*h3(vec3(gl_FragCoord.xy,1.));float m=dot(u,sun);float ph=mix(.0796*(1.-.49)/pow(1.49-1.4*m,1.5),.0796,.5)*12.566;
  for(int i=0;i<44;i++){vec3 p=u*t;float k=cl(p,true);if(k>.002){float l=0.;vec3 q=p;for(int j=0;j<5;j++){q+=sun*(90.+70.*float(j));l+=cl(q,false)*(90.+70.*float(j));}
    float be=max(exp(-l*.011),exp(-l*.0026)*.28);float hy=(p.y-1300.)/1500.;vec3 L=sunCol*be*ph*cloudL+(zen*(.5+.6*hy)+c*.18)*.85+glow*.5;float a=exp(-k*dt*.013);S+=Tr*(1.-a)*L;Tr*=a;if(Tr<.01)break;}t+=dt;}
  float f=smoothstep(.012,.13,u.y);c=mix(c,S+c*Tr,f);}
 if(ovc>0.){vec2 p=u.xz/(u.y+.16)*1.15;vec3 q=vec3(p,seed);float w=n3(q*.6+4.)*1.5;q.xy+=vec2(w,n3(q*.6+19.)*1.5);float n=n3(q)*.5+n3(q*2.1+3.)*.26+n3(q*4.4+7.)*.14+n3(q*9.3)*.07+n3(q*19.)*.03;float k=smoothstep(.26,.74,n);vec3 o=mix(ovA,ovB,k);o*=1.+.16*(n3(q*5.+vec3(.35,0.,0.))-n3(q*5.));float sg=pow(max(dot(u,sun),0.),3.);o+=ovB*.22*sg;o=mix(o,ovH,exp(-u.y*7.5)*.92);c=mix(c,o,ovc);}
 if(d.y<0.){vec3 g=(sunCol*max(sun.y,0.)*.5+zen*.6)*vec3(.16,.17,.11);c=mix(c,g,smoothstep(0.,-.12,d.y));}
 gl_FragColor=vec4(max(c,vec3(0)),1.);}`,{sun:{value:new V3()},add0:{value:new THREE.Color(0,0,0)},add1:{value:new THREE.Color(0,0,0)},glow:{value:new THREE.Color(0,0,0)},sunI:{value:20},cov:{value:.5},dens:{value:1},haze:{value:1},cloudL:{value:1},seed:{value:0},ovc:{value:0},ovA:{value:new THREE.Color(0,0,0)},ovB:{value:new THREE.Color(0,0,0)},ovH:{value:new THREE.Color(0,0,0)}});
export async function bakeSky(o){
  const w=Q.sky,h=w/2,rt=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,depthBuffer:false,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,wrapS:THREE.RepeatWrapping});rt.texture.mapping=THREE.EquirectangularReflectionMapping;
  const u=skyBake.uniforms;u.ovc.value=0;for(const k in o)if(u[k])u[k].value.set?u[k].value.set(...o[k]):u[k].value=o[k];u.sun.value.normalize();
  const T=w>2500?8:2;rt.scissorTest=true;for(let i=0;i<T;i++){rt.scissor.set(floor(w*i/T),0,Math.ceil(w/T),h);rt.texture.generateMipmaps=i===T-1;pass(skyBake,rt);R.getContext().flush();await pause()}rt.scissorTest=false;
  const p=new THREE.PMREMGenerator(R),env=p.fromEquirectangular(rt.texture);p.dispose();R.setRenderTarget(null);return{rt,env}}
const skyDome=(rt,sun,o)=>{const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{t:{value:rt.texture},s:{value:sun},c:{value:new THREE.Color(...(o.disc||[0,0,0]))},st:{value:o.star||0},moon:{value:new V3(...(o.moon||[0,-1,0])).normalize()}},
  vertexShader:'varying vec3 p;void main(){p=position;vec4 q=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=q.xyww;gl_Position.z*=.999999;}',
  fragmentShader:`varying vec3 p;uniform sampler2D t;uniform vec3 s,c,moon;uniform float st;float h(vec3 q){q=fract(q*.1031);q+=dot(q,q.zyx+31.32);return fract((q.x+q.y)*q.z);}
  void main(){vec3 d=normalize(p);vec2 u=vec2(atan(d.z,d.x)*.15915494+.5,asin(d.y)*.31830989+.5);vec3 k=textureLod(t,u,0.).rgb;float m=dot(d,normalize(s));k+=c*smoothstep(.99995,.99998,m)*smoothstep(-.01,.01,d.y);
  if(st>0.&&d.y>.02){vec3 g=d*260.,i=floor(g);float r=h(i);vec3 o=vec3(h(i+3.),h(i+7.),h(i+11.))*.6+.2;float v=length(fract(g)-o);k+=st*step(.9965,r)*smoothstep(.13,.0,v)*(.25+3.*pow(h(i+19.),6.))*vec3(.85+.3*h(i+23.),.95,1.1)*smoothstep(.02,.35,d.y);
   float mm=dot(d,moon);if(mm>.9998){float e=smoothstep(.9998,.99982,mm);k+=e*vec3(1.9,1.85,1.7);}k+=vec3(.05,.055,.065)*pow(max(mm,0.),90.);}
  gl_FragColor=vec4(k,1.);}`});const o3=new THREE.Mesh(new THREE.SphereGeometry(100,24,16),m);o3.frustumCulled=false;o3.renderOrder=-10;return o3};

/* ── 場面の土台 ── */
export async function baseScene(S,o){
  const sc=S.scene=new THREE.Scene();S.skyO=o;S.sk=await bakeSky(o.sky);sc.environment=S.sk.env.texture;sc.environmentIntensity=o.env??1;
  S.dir=new V3(...(o.light?.dir||o.sky.sun)).normalize();S.dome=skyDome(S.sk.rt,new V3(...o.sky.sun),o);sc.add(S.dome);
  const l=S.sun=new THREE.DirectionalLight(new THREE.Color(...o.light.c),o.light.i);l.castShadow=o.light.shadow!==false;l.shadow.mapSize.set(Q.shadow,Q.shadow);l.shadow.camera.near=1;l.shadow.camera.far=500;l.shadow.bias=-.0003;l.shadow.normalBias=.04;l.shadow.radius=2;sc.add(l,l.target);
  U.sunC.value.copy(l.color).multiplyScalar(o.light.i);
  U.spc.value=o.spec??1;
  S.fog=Object.assign({beta:.0006,h:120,gain:1},o.fog);S.exp=o.exp??1;S.grade=Object.assign({sat:1.3,con:1.22,tint:[1,1,1]},o.grade);
  S.col=[];S.upd=[];S.tick=()=>{};S.ground=()=>0;S.water=()=>false;S.pilot=[0,1.6,8];S.start=[0,0,0];S.yaw=0;S.maxV=12;return S}
export const shadowFocus=(S,c,ext)=>{const l=S.sun,k=l.shadow.camera;if(k.right!==ext){k.left=k.bottom=-ext;k.right=k.top=ext;k.updateProjectionMatrix()}const t=2*ext/l.shadow.mapSize.x,q=new THREE.Quaternion().setFromUnitVectors(new V3(0,0,1),S.dir),iq=q.clone().invert(),p=c.clone().applyQuaternion(iq);p.x=Math.round(p.x/t)*t;p.y=Math.round(p.y/t)*t;p.applyQuaternion(q);l.target.position.copy(p);l.position.copy(p).addScaledVector(S.dir,250);l.target.updateMatrixWorld()};

/* ── 地形 ── */
const NOISE2=`float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}`;
/** w(x,z,h,slope)→[芝,まだら草,落ち葉,土,崖,岩] / g→草の生え方0-1 */
export async function terrain(S,{size,seg,w,g,wet=0,tint=[1,1,1],lc=[],pre,prog,real}){
  const wrp=real?.warp;seg=Math.round(seg*Q.det*(wrp?.6:1));const L=await layerArrays(prog),geo=new THREE.PlaneGeometry(size,size,seg,seg).rotateX(-PI/2),p=geo.attributes.position,n=p.count,_w=wrp&&(()=>{const L=size/2,f=v=>{const u=v/L;return L*(.45*u+.55*u*u*u)};for(let i=0;i<n;i++){p.setX(i,f(p.getX(i)));p.setZ(i,f(p.getZ(i)))}})(),A=new Float32Array(n*4),Bw=new Float32Array(n*2);
  for(let i=0;i<n;i++)p.setY(i,S.ground(p.getX(i),p.getZ(i)));geo.computeVertexNormals();const nn=geo.attributes.normal;
  if(!real)for(let i=0;i<n;i++){const v=w(p.getX(i),p.getZ(i),p.getY(i),1-nn.getY(i)),s=v.reduce((a,b)=>a+b,0)||1;for(let k=0;k<4;k++)A[i*4+k]=v[k]/s;Bw[i*2]=v[4]/s;Bw[i*2+1]=v[5]/s}
  geo.setAttribute('w1',new THREE.BufferAttribute(A,4));geo.setAttribute('w2',new THREE.BufferAttribute(Bw,2));if(pre){const Y=new Float32Array(n),A0=new Float32Array(n*4),B0=new Float32Array(n*2);for(let i=0;i<n;i++){const x=p.getX(i),z=p.getZ(i),h=Y[i]=pre.h(x,z),v=pre.w?pre.w(x,z,h):[1,0,0,0,0,0],q=v.reduce((a,b)=>a+b,0)||1;for(let k=0;k<4;k++)A0[i*4+k]=v[k]/q;B0[i*2]=v[4]/q;B0[i*2+1]=v[5]/q}geo.setAttribute('py',new THREE.BufferAttribute(Y,1));geo.setAttribute('pA',new THREE.BufferAttribute(A0,4));geo.setAttribute('pB',new THREE.BufferAttribute(B0,2))}await pause();
  const T=Q.ht,d=new Uint16Array(T*T*4),hf=THREE.DataUtils.toHalfFloat;for(let j=0;j<T;j++)for(let i=0;i<T;i++){const x=((i+.5)/T-.5)*size,z=((j+.5)/T-.5)*size,k=(j*T+i)*4;d[k]=hf(S.ground(x,z));d[k+1]=hf(g?g(x,z):0);d[k+3]=hf(1)}
  const ht=S.ht=new THREE.DataTexture(d,T,T,THREE.RGBAFormat,THREE.HalfFloatType);ht.magFilter=ht.minFilter=THREE.LinearFilter;ht.needsUpdate=true;S.hs=size;
  const m=new THREE.MeshStandardMaterial({roughness:1});m.envMapIntensity=1;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uF:U.front,uD:U.fd,kT:U.kT,aT:{value:L.a},nT:{value:L.n},wet:{value:wet},spc:U.spc,ash:{value:S.dust||0},tnt:{value:new V3(...tint)},lc:{value:[[.74,.88,.6],[.8,.92,.68],[.4,.4,.29],[1.02,.95,.86],[.62,.6,.56],[.95,.92,.86]].map((c,i)=>new V3(...(lc[i]||c)))}});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+(real?.k?'uniform sampler2D kT;':'')+(pre?'attribute float py;attribute vec4 pA;attribute vec2 pB;uniform float uF;uniform vec2 uD;':'')+'attribute vec4 w1;attribute vec2 w2;varying vec4 vW1;varying vec2 vW2;varying vec3 vP,vN0;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW1=w1;vW2=w2;vN0=normal;'+(pre?'{float k=smoothstep(uF-7.,uF+7.,dot(position.xz,uD)+4.*sin(dot(position.xz,vec2(uD.y,uD.x))*.35));transformed.y=mix(py,position.y,k);vW1=mix(pA,w1,k);vW2=mix(pB,w2,k);}'.replace(/^.*$/,q=>real?.k?`{vec4 K=texture2D(kT,position.xz/${size}.+.5);float q=uF-(K.g>.99?9.:K.g);float k=smoothstep(-.004,.012,q);transformed.y=mix(py,position.y,k)+K.b*step(uF,1.5)*exp(-pow((q-.012)/.03,2.))*${(real.bump??4).toFixed(1)}*(.45+.3*sin(position.x*.21+uF*60.)*sin(position.z*.19-uF*47.)+.25*sin(position.x*.53+position.z*.47+uF*110.));}`:q):'')+'vP=transformed;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
    precision highp sampler2DArray;uniform sampler2DArray aT,nT;uniform float wet,ash,spc;uniform vec3 tnt;uniform vec3 lc[6];varying vec4 vW1;varying vec2 vW2;varying vec3 vP,vN0;${NOISE2}
    vec3 tNw;float tRg;
    void lay(float i,float w,float sc,float ns,inout vec3 c,inout vec3 n,inout float hh,float mx){ }
    vec3 smp(float i,vec2 u,vec2 dx,vec2 dy,out vec2 n){float k=n2(u*.9+i*7.)*.8+.1;k=smoothstep(.3,.7,k);vec2 u2=mat2(.83,.56,-.56,.83)*u*.61+.37;mat2 r=mat2(.83,.56,-.56,.83)*.61;
      vec3 a=textureGrad(aT,vec3(u,i),dx,dy).rgb,b=textureGrad(aT,vec3(u2,i),r*dx,r*dy).rgb;vec2 na=textureGrad(nT,vec3(u,i),dx,dy).xy*2.-1.,nb=(textureGrad(nT,vec3(u2,i),r*dx,r*dy).xy*2.-1.)*mat2(.83,.56,-.56,.83);n=mix(na,nb,k);return mix(a,b,k);}`)
    .replace('#include <map_fragment>',`{
      float ds=length(cameraPosition-vP);vec2 u=vP.xz;vec2 dx=dFdx(u),dy=dFdy(u);vec3 G=normalize(vN0);
      float W[6];W[0]=vW1.x;W[1]=vW1.y;W[2]=vW1.z;W[3]=vW1.w;W[4]=vW2.x;W[5]=vW2.y;
      float br=n2(u*.55)*.5+n2(u*1.9)*.3+n2(u*6.)*.2-.5;vec3 cs[6];vec3 ns[6];float hs[6];float mx=0.;
      float S6[6];S6[0]=.34;S6[1]=.3;S6[2]=.36;S6[3]=.4;S6[4]=.13;S6[5]=.24;
      for(int i=0;i<6;i++){hs[i]=0.;cs[i]=vec3(0);ns[i]=vec3(0);if(W[i]<.012)continue;float sc=S6[i];vec2 n;vec3 c;
        if(i==4){vec3 bw=pow(abs(G),vec3(3.));bw/=bw.x+bw.y+bw.z;vec2 a=vec2(vP.z,vP.y)*sc,b=vec2(vP.x,vP.y)*sc;vec2 n1,nn2;vec3 c1=smp(4.,a,dFdx(a),dFdy(a),n1),c2=smp(4.,b,dFdx(b),dFdy(b),nn2);vec2 n3;vec3 c3=smp(4.,u*sc,dx*sc,dy*sc,n3);c=c1*bw.x+c2*bw.z+c3*bw.y;ns[i]=vec3(0,n1.y,n1.x)*bw.x+vec3(nn2.x,nn2.y,0)*bw.z+vec3(n3.x,0,-n3.y)*bw.y;}
        else{c=smp(float(i),u*sc,dx*sc,dy*sc,n);ns[i]=vec3(n.x,0,-n.y);}
        float l=dot(c,vec3(.33));c*=lc[i];hs[i]=W[i]*(1.+br*.9)+l*.35*min(1.,W[i]*3.);cs[i]=c;mx=max(mx,hs[i]);}
      vec3 c=vec3(0),n=vec3(0);float sw=0.;for(int i=0;i<6;i++){float b=max(hs[i]-mx+.16,0.);c+=cs[i]*b;n+=ns[i]*b;sw+=b;}c/=max(sw,1e-4);n/=max(sw,1e-4);
      float ma=n2(u*.013)*.6+n2(u*.045+9.)*.4,mb=n2(u*.12+31.);c*=mix(.68,1.25,ma)*mix(.86,1.12,mb);c=mix(c,c*vec3(1.12,1.,.78),smoothstep(.45,.8,n2(u*.021+77.))*.6);c*=tnt;
      float pd=wet*smoothstep(.45,.75,n2(u*.35+3.)*.65+n2(u*1.3)*.35)*smoothstep(.9,.98,G.y);c*=1.-wet*.35-pd*.25;
      float nk=mix(1.25,.35,smoothstep(20.,260.,ds))*(1.-pd);tNw=normalize(G+n*nk);tRg=mix(mix(.95,.62,wet),.08,pd);
      if(ash>0.)c=mix(c,vec3(.27,.262,.248)*(.72+.5*n2(u*.31)*n2(u*.07+3.)+.18*n2(u*2.3)),ash*smoothstep(.62,.9,G.y)*(.62+.38*smoothstep(.3,.6,n2(u*.05+8.)*.6+n2(u*.4)*.4)));diffuseColor.rgb=c;}`)
    .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular*=spc;').replace('#include <roughnessmap_fragment>','float roughnessFactor=tRg;').replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(tNw,0.)).xyz);');
    if(real){Object.assign(s.uniforms,{wA:{value:real.a},wB:{value:real.b},ph:{value:real.ph}});const R=(a,b)=>{if(!s.fragmentShader.includes(a))throw Error('地面の材質を作れません');s.fragmentShader=s.fragmentShader.replace(a,b)};
      R('uniform float wet,ash,spc;',`uniform float wet,ash,spc;uniform sampler2D wA,wB,ph;${real.k?'uniform sampler2D kT;uniform float uF;':''}`);
      R('vec3 tNw;float tRg;',`vec3 tNw;float tRg;float rl(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){float n=abs(n2(p)*2.-1.);v+=a*(1.-n);p=mat2(.8,.6,-.6,.8)*p*2.1+3.7;a*=.5;}return v;}`);
      R('W[0]=vW1.x;W[1]=vW1.y;W[2]=vW1.z;W[3]=vW1.w;W[4]=vW2.x;W[5]=vW2.y;',`vec2 pu=u/${size}.+.5;pu.y=1.-pu.y;vec2 jt=(vec2(n2(u*.31),n2(u*.31+9.))-.5)*.0016+(vec2(n2(u*1.3),n2(u*1.3+5.))-.5)*.0008;vec3 qa=texture2D(wA,pu+jt).rgb,qb=texture2D(wB,pu+jt).rgb;W[0]=qa.r;W[1]=qa.g;W[2]=qa.b;W[3]=qb.r;W[4]=qb.g;W[5]=qb.b;${real.k?`vec4 K=texture2D(kT,u/${size}.+.5+jt*1.5);float kk=K.b*smoothstep(-.045,-.022,uF-(K.g>.99?9.:K.g));kk=smoothstep(.12,.55,kk);float kn=n2(u*.09+5.)*.6+n2(u*.37)*.4,ks=smoothstep(.78,.92,G.y);W[0]*=1.-kk;W[1]*=1.-kk;W[2]*=1.-kk;W[3]=mix(W[3],mix(.45,.95,ks)*(1.-.5*kn),kk);W[4]=mix(W[4],.5*(1.-ks),kk);W[5]=mix(W[5],smoothstep(.45,.8,kn)*.75,kk);`:''}
        float al=log2(max(1.,max(length(dx),length(dy))*${real.px}));vec3 pc=textureLod(ph,pu,max(al,mix(3.1,${(real.lod??1).toFixed(1)},smoothstep(120.,650.,ds)))).rgb;pc=mix(vec3(dot(pc,vec3(.3,.59,.11))),pc,1.12);pc*=.6*pow(max(dot(pc,vec3(.3,.59,.11)),.01)/.3,.22);${real.k?`pc=mix(pc,vec3(${real.mud||'.30,.215,.135'})*(.72+.55*n2(u*.05+2.)+.25*(n2(u*.6)-.5)),kk*.86);`:''}`);
      R('c*=lc[i];','{vec3 mn=textureLod(aT,vec3(.5,.5,float(i)),10.).rgb;if(i==2)c*=.42;if(i<2)c*=mix(.62,1.2,n2(u*.23+3.)*.55+n2(u*.9)*.45);if(i==2)pc=mix(vec3(dot(pc,vec3(.3,.59,.11)))*vec3(1.02,1.03,.9),pc,.3);float pk=i==2?mix(.1,.8,smoothstep(120.,420.,ds)):i<2?.7:.9;c=mix(c*lc[i]*.8,mix(c/mn,vec3(dot(c,vec3(.33))/dot(mn,vec3(.33))),.4)*pc,pk);}');
      R('c*=tnt;',`c*=tnt;{float bare=clamp(W[3]+W[4]+W[5],0.,1.)*(1.-smoothstep(260.,700.,ds))*(${real.wild||'1.'});if(bare>.05){vec2 q=u+vec2(vP.y*.35,0.);float fk=mix(1.,.16,smoothstep(35.,170.,ds)),e=.14,h0=rl(q*.36),hx=rl((q+vec2(e,0.))*.36),hz=rl((q+vec2(0.,e))*.36);float E=.6,b0=rl(q*.085+4.),bx=rl((q+vec2(E,0.))*.085+4.),bz=rl((q+vec2(0.,E))*.085+4.);n+=(vec3(h0-hx,0.,h0-hz)*4.6*fk+vec3(b0-bx,0.,b0-bz)*6.5)*bare;c*=mix(1.,mix(.34,1.16,smoothstep(.38,.8,h0)),bare*.8*fk)*mix(1.,mix(.55,1.1,smoothstep(.4,.75,b0)),bare*.75);}}`)}};
  const o=S.terr=new THREE.Mesh(geo,m);o.receiveShadow=true;o.castShadow=!!S.terrShadow;S.scene.add(o);return o}

/* ── 草 ── */
export async function grass(S,{h=.55,sp=.42,tint=[1,1,1],dry=0}){
  const t=await tex('blade.png'),n=Q.grass,q=new THREE.PlaneGeometry(1,1,1,2).translate(0,.5,0),g0=mergeGeometries([q,q.clone().rotateY(PI/2.1)]),g=new THREE.InstancedBufferGeometry();g.index=g0.index;g.attributes.position=g0.attributes.position;g.attributes.uv=g0.attributes.uv;g.attributes.normal=g0.attributes.normal;
  const c=new Float32Array(n*n*2);for(let i=0;i<n*n;i++){c[i*2]=i%n-n/2;c[i*2+1]=floor(i/n)-n/2}g.setAttribute('cell',new THREE.InstancedBufferAttribute(c,2));g.instanceCount=n*n;
  const m=new THREE.MeshStandardMaterial({map:t,alphaTest:.45,side:THREE.DoubleSide,roughness:.85,alphaToCoverage:Q.samples>0}),uni={ht:{value:S.ht},hs:{value:S.hs},sp:{value:sp},gh:{value:h},rng:{value:n*sp*.5},tn:{value:new V3(...tint)},dry:{value:dry},cp:{value:new V3()},st:{value:new V3(S.start[0],S.start[2],h>.2?1:0)}},bs=h>.2?.21:.085,nb=Q.blade,rb=nb*bs*.5;uni.nb={value:rb};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,uni,{time:U.time,wind:U.wind,sunV:U.sunV,sunC:U.sunC});
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
      attribute vec2 cell;uniform sampler2D ht;uniform float hs,sp,gh,rng,time;uniform vec2 wind;uniform vec3 cp,st;uniform float nb;varying float vY,vR;varying vec2 vXZ;${NOISE2}`)
     .replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);')
     .replace('#include <begin_vertex>',`vec2 id=cell+floor(cp.xz/sp);vec2 j=vec2(h2(id),h2(id+17.3));vec2 b=(id+j)*sp;vec4 T=texture2D(ht,b/hs+.5);float r=h2(id+5.1),a=r*6.283;float ds=length(b-cp.xz);float k=step(h2(id+9.7),T.y)*(1.-smoothstep(rng*.62,rng,ds));
       k*=mix(1.,smoothstep(1.7,4.5,length(b-st.xy)),st.z);k*=smoothstep(nb*.55,nb*.95,length(vec3(b.x,T.x,b.y)-cp)+r*nb*.2);if(k<.12)k=0.;float sz=gh*(.55+.9*h2(id+2.2))*k*(.6+.8*n2(b*.35));vec3 q=position;vec2 xz=mat2(cos(a),-sin(a),sin(a),cos(a))*q.xz;float ww=q.y*q.y*sz;vec2 sway=wind*(.12+.1*sin(time*1.7+b.x*.35+b.y*.22)+.05*sin(time*4.3+r*9.))*ww;
       vec3 transformed=vec3(b.x+xz.x*sz*1.25+sway.x,T.x+q.y*sz-.03,b.y+xz.y*sz*1.25+sway.y);if(k<=0.)transformed=vec3(0.,-1e4,0.);vY=q.y;vR=r;vXZ=b;`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      varying float vY,vR;varying vec2 vXZ;uniform vec3 tn,sunV,sunC;uniform float dry;${NOISE2}`)
     .replace('#include <map_fragment>',`#include <map_fragment>
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.4,.5,.1))),.45);float ma=n2(vXZ*.013)*.6+n2(vXZ*.045+9.)*.4;diffuseColor.rgb*=mix(vec3(.62,.66,.42),vec3(1.,.95,.55),vR)*mix(.7,1.15,ma)*tn*mix(.75,1.9,vY);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.27,.13)*mix(.4,1.1,vY),dry*step(.4,h2(floor(vXZ*3.))));`)
     .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);')
     .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
      reflectedLight.directDiffuse+=diffuseColor.rgb*sunC*.16*vY*pow(max(dot(-normalize(vViewPosition),sunV),0.),4.);`)};
  const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.receiveShadow=true;S.scene.add(o);const o2=blades(S,uni,nb,bs,h,rb);S.upd.push(c=>{uni.cp.value.copy(c);const y=c.y-S.ground(c.x,c.z);o.visible=y<rng2(n,sp);o2.visible=y<rb});return o}
/* 近くの草。葉を1本ずつ形にして、曲げて生やす。大きさ1の株を、カメラの周りの升目に並べる */
function blades(S,uni,n,sp,h,rng){
  const P=[],UV=[],X=[],I=[],R=i=>hash(i,3.7),N=h>.2?9:16;for(let b=0;b<N;b++){const a=R(b)*6.283,ox=(R(b+20)-.5)*1.5,oz=(R(b+40)-.5)*1.5,H=.5+.6*R(b+60),ln=(.12+.6*R(b+80))*H,w=(h>.2?.017:.085)*(.7+.7*R(b+100)),i0=P.length/3;
    [0,.38,.72,1].forEach((u,k)=>{const c=Math.cos(a),d=Math.sin(a),y=H*(u-.22*u*u*ln/H),e=w*(1-Math.pow(u,1.7));for(const q of k<3?[-1,1]:[0]){P.push(ox+c*ln*u*u-d*e*q,y,oz+d*ln*u*u+c*e*q);UV.push(q*.5+.5,u);X.push(R(b+120),a,ox,oz)}});I.push(i0,i0+1,i0+2,i0+2,i0+1,i0+3,i0+2,i0+3,i0+4,i0+4,i0+3,i0+5,i0+4,i0+5,i0+6)}
  const g=new THREE.InstancedBufferGeometry();g.setIndex(I);g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setAttribute('bl',new THREE.Float32BufferAttribute(X,4));
  const c=new Float32Array(n*n*2);for(let i=0;i<n*n;i++){c[i*2]=i%n-n/2;c[i*2+1]=floor(i/n)-n/2}g.setAttribute('cell',new THREE.InstancedBufferAttribute(c,2));g.instanceCount=n*n;
  const m=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.62});m.envMapIntensity=.8;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,uni,{sb:{value:sp},rb:{value:rng},time:U.time,wind:U.wind,sunV:U.sunV,sunC:U.sunC});
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
      attribute vec2 cell;attribute vec4 bl;uniform sampler2D ht;uniform float hs,sb,gh,rb,time;uniform vec2 wind;uniform vec3 cp,st;varying float gY,gR,gS;varying vec2 gXZ;varying vec3 gN;${NOISE2}`)
     .replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);')
     .replace('#include <begin_vertex>',`vec2 id=cell+floor(cp.xz/sb);vec2 b=(id+vec2(h2(id+3.),h2(id+21.7)))*sb;float r=h2(id+7.1),a=r*6.283,ca=cos(a),sa=sin(a);mat2 M=mat2(ca,sa,-sa,ca);vec2 rt=b+M*(bl.zw*sb);
       vec4 T=texture2D(ht,rt/hs+.5);float ds=length(vec3(b.x,T.x,b.y)-cp);float k=step(h2(id+11.7)*.92,T.y)*(1.-smoothstep(rb*.6,rb*.98,ds));k*=mix(1.,smoothstep(1.7,4.,length(b-st.xy)),st.z);
       float cl=n2(b*.35)*.6+n2(b*1.7+4.)*.4;float sz=gh*(gh<.2?1.25:1.)*(.45+.75*cl)*(.7+.6*bl.x)*k;vec2 lp=M*(position.xz-bl.zw);float u=uv.y;float gu=sin(time*1.7+b.x*.35+b.y*.22)+.5*sin(time*4.3+bl.x*9.);
       vec2 sw=wind*(.1+.09*gu)*u*u*sz;vec3 transformed=vec3(rt.x+lp.x*sz+sw.x,T.x+position.y*sz-.015,rt.y+lp.y*sz+sw.y);if(k<.08)transformed=vec3(0.,-1e4,0.);
       vec2 fd=M*vec2(cos(bl.y),sin(bl.y)),sd=vec2(-fd.y,fd.x)*(uv.x-.5);gN=normalize(vec3(-fd.x*.5*u+sd.x*.9,1.,-fd.y*.5*u+sd.y*.9));gY=u;gR=bl.x;gS=r;gXZ=b;`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      varying float gY,gR,gS;varying vec2 gXZ;varying vec3 gN;uniform vec3 tn,sunV,sunC;uniform float dry;${NOISE2}`)
     .replace('#include <map_fragment>',`float ma=n2(gXZ*.013)*.6+n2(gXZ*.045+9.)*.4;vec3 gc=mix(vec3(.052,.088,.022),vec3(.125,.165,.045),fract(gR*7.3+gS*3.1))*mix(.75,1.2,ma);float dr=step(1.-dry*.42,fract(gR*13.7+gS*5.3));gc=mix(gc,vec3(.27,.215,.105),dr);gc=mix(gc,vec3(.24,.21,.09),smoothstep(.82,1.,gY)*.5*step(.55,gS));diffuseColor.rgb=gc*tn*mix(.42,1.75,gY);`)
     .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize((viewMatrix*vec4(normalize(gN),0.)).xyz);')
     .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
      reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.05,1.15,.6)*sunC*.22*gY*pow(max(dot(-normalize(vViewPosition),sunV),0.),3.);`)};
  const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.receiveShadow=true;S.scene.add(o);return o}
const rng2=(n,sp)=>n*sp*.55;

/* ── 雨と降灰 ──  カメラのまわりの箱の中を落ちる粒。位置も向きもGPUで計算し、画面では1画素より細くならないように薄さで調整する */
export function fallFx(S,{n=3000,v=21,box:B=[34,20,34],w=.0032,len=.026,c=[.6,.65,.7],op=.5,flake=0}={}){
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,0,0,1,0,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);const a=new Float32Array(n*4);for(let i=0;i<n;i++)a.set([rnd(),rnd(),rnd(),rnd()],i*4);g.setAttribute('sd',new THREE.InstancedBufferAttribute(a,4));g.instanceCount=n;
  const u={cp:{value:new V3()},cv:{value:new V3()},wd:{value:new V3()},off:{value:new V3()},bx:{value:new V3(...B)},px:{value:new THREE.Vector2(1,1)},col:{value:new THREE.Color(...c)},op:{value:op},time:U.time};
  const m=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:`attribute vec4 sd;uniform vec3 cp,cv,wd,off,bx;uniform vec2 px;uniform float time;varying vec2 q;varying float al;
    void main(){float sp=.75+.5*sd.w;vec3 vel=vec3(wd.x,-${v.toFixed(1)}*sp,wd.z);${flake?'':'float gu=.5+.5*sin(time*.7+sd.w*2.);'}vec3 b=(sd.xyz-.5)*bx;b.y+=off.y*sp;b.xz+=off.xz;${flake?'b.xz+=vec2(sin(time*.9+sd.w*40.),cos(time*.8+sd.x*40.))*.35;':''}vec3 r=mod(b-cp+bx*.5,bx)-bx*.5;vec3 p=cp+r;
     vec4 A=viewMatrix*vec4(p,1.);float d=-A.z;vec3 rel=(viewMatrix*vec4(vel-cv,0.)).xyz;${flake?`float wpx=d*px.y,W=max(${w.toFixed(4)}*(.6+sd.w),wpx*1.1);al=min(1.,${w.toFixed(4)}*(.6+sd.w)/W*1.4);vec4 C=A;C.xy+=(position.xy*vec2(1.,2.)-vec2(0.,1.))*W;`:`float L=min(length(rel),34.)*${len.toFixed(4)};vec3 ax=normalize(rel);vec4 E=A+vec4(ax*L,0.);vec2 s=normalize(E.xy/-min(E.z,-.05)-A.xy/-min(A.z,-.05)+vec2(1e-5,1e-5));float wpx=d*px.y,W=max(${w.toFixed(4)}*(.6+.8*sd.w),wpx*.62);al=min(1.,${w.toFixed(4)}*(.6+.8*sd.w)/W*1.5)*(.55+.45*gu);vec4 C=mix(A,E,position.y);C.xy+=vec2(-s.y,s.x)*position.x*W;`}
     al*=smoothstep(1.2,6.,d)*(1.+.5*smoothstep(5.,12.,d))*(1.-smoothstep(bx.x*.36,bx.x*.5,length(r.xz)));q=position.xy;gl_Position=d<.5?vec4(2.,2.,2.,1.):projectionMatrix*C;}`,
    fragmentShader:`uniform vec3 col;uniform float op;varying vec2 q;varying float al;void main(){${flake?'float k=smoothstep(1.,.25,length(vec2(q.x,q.y*2.-1.)));':'float k=(1.-q.x*q.x)*smoothstep(0.,.35,q.y)*smoothstep(1.,.55,q.y);'}gl_FragColor=vec4(col,k*al*op);}`});
  m.opacity=op;const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=4;S.scene.add(o);const lp=new V3(1e9,0,0),cv=new V3();
  o.tick=(dt,wind)=>{u.wd.value.set(wind.x*1.1,0,wind.z*1.1);if(dt>0){if(lp.distanceToSquared(cam.position)<400)cv.copy(cam.position).sub(lp).divideScalar(dt);else cv.set(0,0,0);u.cv.value.lerp(cv,.35);if(u.cv.value.length()>40)u.cv.value.setLength(40)}lp.copy(cam.position);const f=u.off.value;f.y-=dt*v;f.x+=dt*wind.x*1.1;f.z+=dt*wind.z*1.1};
  o.onBeforeRender=(r,sc,c)=>{u.cp.value.setFromMatrixPosition(c.matrixWorld);u.op.value=m.opacity;const t=r.getRenderTarget();u.px.value.y=2*Math.tan(c.fov*D/2)/(t?t.height:H);m.uniformsNeedUpdate=true};
  return o}

/* ── 樹木 ── */
let treeKit;const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
async function trees(){
  if(treeKit)return treeKit;treeKit={};
  const bark={cedar:'bark_pine',cedar2:'bark_pine',oak:'bark_oak',ash:'bark_oak',bush:'bark_oak'};
  for(const t of TREES){const gs=t.parts.map((q,k)=>{const g=new THREE.BufferGeometry(),P=new Int16Array(b64(q.p)),N=P.length/3,p=new Float32Array(N*3),u0=new Int16Array(b64(q.u)),u=new Float32Array(N*2),ao=new Float32Array(N);P.forEach((v,i)=>p[i]=v/32767*t.M);u0.forEach((v,i)=>u[i]=v/1024);
      const ever=t.name.startsWith('cedar');for(let i=0;i<N;i++){const y=p[i*3+1]/t.h,r=hypot(p[i*3],p[i*3+2])/(ever?max(.15,(1.02-y)*t.w*1.25):t.w);ao[i]=k?lerp(.22,1,sst(.05,.95,r))*lerp(.55,1,y):lerp(.35,.8,1-y)}
      g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(b64(q.n)),3,true));g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setAttribute('ao',new THREE.BufferAttribute(ao,1));g.setIndex(new THREE.BufferAttribute(q.big?new Uint32Array(b64(q.i)):new Uint16Array(b64(q.i)),1));return g});
    treeKit[t.name]={h:t.h,w:t.w,gs,bark:[await tex(bark[t.name]+'.webp'),await tex(bark[t.name]+'_n.webp',false)]}}
  return treeKit}
const OCT=`vec3 ocD(vec2 e){vec2 p=vec2(e.x-e.y,-1.+e.x+e.y);vec3 v=vec3(p.x,1.-abs(p.x)-abs(p.y),p.y);return normalize(v);}
vec2 ocE(vec3 d){d.y=max(d.y,.0);d/=abs(d.x)+abs(d.y)+abs(d.z);return vec2(1.+d.x+d.z,1.+d.z-d.x)*.5;}
void bas(vec3 d,out vec3 r,out vec3 u){r=abs(d.y)>.999?vec3(1,0,0):normalize(cross(vec3(0,1,0),d));u=cross(d,r);}`;
const NF=8;
function bakeAtlas(kit,leaf){ // 8×8方向から撮った色と法線の一覧画像
  const F=Q.atlas,sz=F*NF,mk=()=>new THREE.WebGLRenderTarget(sz,sz,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,samples:Q.samples}),A=mk(),N=mk();A.texture.anisotropy=N.texture.anisotropy=4;
  const rad=hypot(kit.h*.5,kit.w)*.98,ctr=kit.h*.5,c=new THREE.OrthographicCamera(-rad,rad,rad,-rad,.1,rad*4),sc=new THREE.Scene();
  const vs='attribute float ao;varying vec2 vU;varying vec3 vN;varying float vA;void main(){vU=uv;vN=normal;vA=ao;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}';
  const fm=(map,al,nrm)=>new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{m:{value:map}},vertexShader:vs,fragmentShader:`varying vec2 vU;varying vec3 vN;varying float vA;uniform sampler2D m;void main(){vec4 t=texture2D(m,vU);${al?'if(t.a<.4)discard;':''}${nrm?'gl_FragColor=vec4(normalize(vN)*.5+.5,1.);':'gl_FragColor=vec4(sqrt(t.rgb*vA),1.);'}}`});
  const ms=[fm(kit.bark[0],0),fm(leaf,1)],mn=[fm(kit.bark[0],0,1),fm(leaf,1,1)],o=kit.gs.map((g,i)=>{const m=new THREE.Mesh(g,ms[i]);m.frustumCulled=false;sc.add(m);return m});
  const oc=new THREE.Color(),oa=R.getClearAlpha();R.getClearColor(oc);
  for(const[rt,mm,cl]of[[A,ms,0x3a4428],[N,mn,0x80ff80]]){o.forEach((m,i)=>m.material=mm[i]);R.setClearColor(cl,0);R.setRenderTarget(rt);R.clear();rt.scissorTest=true;rt.texture.generateMipmaps=false;
    for(let j=0;j<NF;j++)for(let i=0;i<NF;i++){const ex=i/(NF-1),ey=j/(NF-1),px=ex-ey,pz=-1+ex+ey,d=new V3(px,1-abs(px)-abs(pz),pz).normalize();c.up.set(0,1,0);if(abs(d.y)>.999)c.up.set(0,0,-1);c.position.copy(d).multiplyScalar(rad*2);c.position.y+=ctr;c.lookAt(0,ctr,0);
      rt.viewport.set(i*F,j*F,F,F);rt.scissor.set(i*F,j*F,F,F);if(i===NF-1&&j===NF-1)rt.texture.generateMipmaps=true;R.setRenderTarget(rt);R.render(sc,c)}
    rt.viewport.set(0,0,sz,sz);rt.scissorTest=false}
  R.setRenderTarget(null);R.setClearColor(oc,oa);[...ms,...mn].forEach(m=>m.dispose());return{A,N,rad,ctr}}
/** list:[x,z,scale,tint(Color)] */
const LEAF=e=>`{vec3 q=${e};float l=dot(q,vec3(.3,.59,.11));q=mix(vec3(l),q,.84);diffuseColor.rgb=mix(q,vec3(.2,.194,.183)*(.4+l*4.),dst);}`;
export async function forest(S,kind,leafName,list,{sway=1,near=1,lt=[1,1,1],front=false}={}){
  if(Q.dens<1)list=list.filter((_,i)=>hash(i,1.7)<Q.dens).map(([x,z,s,c])=>[x,z,s*1.1,c]);if(!list.length)return;const K=(await trees())[kind],leaf=await tex(leafName),at=bakeAtlas(K,leaf);await pause();
  const n=list.length,ip=new Float32Array(n*4),ic=new Float32Array(n*4);list.forEach(([x,z,s,c],i)=>{ip.set([x,S.ground(x,z)-.12,z,s],i*4);ic.set([c?.r??1,c?.g??1,c?.b??1,hash(x,z)*6.283],i*4)});
  const q=new THREE.PlaneGeometry(2,2),g=new THREE.InstancedBufferGeometry();g.index=q.index;for(const a of['position','uv','normal'])g.attributes[a]=q.attributes[a];g.setAttribute('ip',new THREE.InstancedBufferAttribute(ip,4));g.setAttribute('ic',new THREE.InstancedBufferAttribute(ic,4));g.instanceCount=n;
  const uni={aA:{value:at.A.texture},aN:{value:at.N.texture},rad:{value:at.rad},ctr:{value:at.ctr},cp:{value:new V3()},nr:{value:Q.treeR*near},vd:{value:new V3()},uF:U.front,uD:U.fd,kT:U.kT,kS:U.kS,uFr:{value:front===2?2:front?1:0},shd:{value:0},lt:{value:new V3(...lt)}};
  const VH=`attribute vec4 ip,ic;uniform float rad,ctr,nr,shd,uF,uFr,kS;uniform sampler2D kT;uniform vec2 uD;uniform vec3 cp,vd;varying vec2 u0,u1,u2;varying vec3 fw;varying vec2 f0,f1,f2;varying vec4 vC;varying float vF;${OCT}`;
  const VB=`vec3 C=ip.xyz+vec3(0,ctr*ip.w,0);float ca=cos(ic.w),sa=sin(ic.w);vec3 toC=shd>.5?vd:normalize(cp-C);vec3 dO=vec3(ca*toC.x-sa*toC.z,toC.y,sa*toC.x+ca*toC.z);dO=normalize(vec3(dO.x,max(dO.y,.0),dO.z));vec3 r_,u_;bas(dO,r_,u_);vec3 P=(r_*position.x+u_*position.y);
   vec2 e=ocE(dO)*${NF-1}.;vec2 fl=min(floor(e),${NF-2}.),fr=e-fl;f0=fl;f2=fl+1.;f1=fr.x>fr.y?fl+vec2(1,0):fl+vec2(0,1);fw=vec3(1.-max(fr.x,fr.y),abs(fr.x-fr.y),min(fr.x,fr.y));vec3 a,b;bas(ocD(f0/${NF-1}.),a,b);u0=vec2(dot(P,a),dot(P,b))*.5+.5;bas(ocD(f1/${NF-1}.),a,b);u1=vec2(dot(P,a),dot(P,b))*.5+.5;bas(ocD(f2/${NF-1}.),a,b);u2=vec2(dot(P,a),dot(P,b))*.5+.5;
   vC=ic;float dd=length(cp-ip.xyz);vF=smoothstep(nr-9.,nr-2.,dd);vec3 W=vec3(ca*P.x+sa*P.z,P.y,-sa*P.x+ca*P.z)*rad*ip.w+C;if(vF<=0.||(uFr>.5&&uFr<1.5&&dot(ip.xz,uD)>uF))W=vec3(0,-1e4,0);if(uFr>1.5){vec2 ku=ip.xz/kS+.5;float q=uF-texture2D(kT,ku).g;if(q>.055||uF>1.5)W=vec3(0,-1e4,0);else if(q>0.){vec2 e=vec2(6./kS,0.),gd=vec2(texture2D(kT,ku+e.xy).g-texture2D(kT,ku-e.xy).g,texture2D(kT,ku+e.yx).g-texture2D(kT,ku-e.yx).g);gd/=length(gd)+1e-4;float t=q/.055;vec3 b=W-ip.xyz;W+=vec3(gd.x,0.,gd.y)*(t*22.+b.y*t*1.1);W.y-=t*t*9.+b.y*t*t*.7;}}vec3 transformed=W+toC*(shd>.5?0.:rad*ip.w*.25);`;
  const FH=`uniform sampler2D aA,aN;varying vec2 u0,u1,u2;varying vec3 fw;varying vec2 f0,f1,f2;varying vec4 vC;varying float vF;vec4 at(sampler2D t,vec2 f,vec2 u){u=clamp(u,.004,.996);return texture2D(t,(f+u)/${NF}.);}
   float dz(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`;
  const FA=`vec4 ca=at(aA,f0,u0)*fw.x+at(aA,f1,u1)*fw.y+at(aA,f2,u2)*fw.z;${''}if(vF<dz(gl_FragCoord.xy)||ca.a<.42)discard;`,FL=FA.replace(/if\(vF.*$/,`vec2 lu=u0*rd2,dl=fwidth(lu);float lk=1.-smoothstep(.35,1.1,max(dl.x,dl.y)),ln=${Q.level==='phone'?'lk>.01?n2(lu*1.3):.5':'n2(lu)*.6+n2(lu*2.3+7.)*.4'};float lA=ca.a+(ln-.5)*.95*lk*(1.-smoothstep(.55,1.,ca.a)*.62);if(vF<dz(gl_FragCoord.xy)||lA<.42||ca.a<.25)discard;float lm=mix(1.,.62+.8*ln,lk);`);
  const m=new THREE.MeshStandardMaterial({roughness:.9});m.envMapIntensity=.9;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,uni,{sunV:U.sunV,sunC:U.sunC,dst:{value:S.dust||0},sdir:{value:S.dir},rd2:{value:at.rad*7}});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform vec3 sdir;'+VH).replace('#include <begin_vertex>',VB).replace('#include <shadowmap_vertex>','#ifdef USE_SHADOWMAP\nworldPosition.xyz+=sdir*rad*ip.w*1.15;\n#endif\n#include <shadowmap_vertex>');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 sunV,sunC,lt;uniform float dst,rd2;'+NOISE2+FH).replace('#include <map_fragment>',FL+LEAF('ca.rgb*ca.rgb/max(ca.a*ca.a,.1)*vC.rgb*lt*lm'))
     .replace('#include <normal_fragment_maps>','{vec3 k=(at(aN,f0,u0)*fw.x+at(aN,f1,u1)*fw.y+at(aN,f2,u2)*fw.z).xyz*2.-1.;float c=cos(vC.w),s=sin(vC.w);k=vec3(c*k.x+s*k.z,k.y,-s*k.x+c*k.z);k=normalize(k+vec3(0.,.55,0.));normal=normalize((viewMatrix*vec4(k,0.)).xyz);}')
     .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.indirectDiffuse*=1.4;reflectedLight.directDiffuse+=diffuseColor.rgb*sunC*.12*pow(max(dot(-normalize(vViewPosition),sunV),0.),4.);')};
  const im=new THREE.Mesh(g,m);im.frustumCulled=false;im.receiveShadow=true;im.castShadow=true;
  const sU=Object.assign({},uni,{shd:{value:1},vd:{value:S.dir.clone()}});im.customDepthMaterial=new THREE.ShaderMaterial({uniforms:sU,side:THREE.DoubleSide,vertexShader:VH+`void main(){${VB}gl_Position=projectionMatrix*viewMatrix*vec4(transformed,1.);}`,fragmentShader:'#include <packing>\n'+FH+`void main(){${FA}gl_FragColor=packDepthToRGBA(gl_FragCoord.z);}`});
  S.scene.add(im);S.disp=(S.disp||[]);S.disp.push(at.A,at.N);
  // 近くは本物の枝葉
  const cap=min(n,Math.round(Q.treeN*(kind==='oak'||kind==='ash'?.6:1))),nm=K.gs.map((g0,k)=>{const mm=new THREE.MeshStandardMaterial(k?{map:leaf,alphaTest:.45,side:THREE.DoubleSide,roughness:.75,alphaToCoverage:Q.samples>0}:{map:K.bark[0],normalMap:K.bark[1],roughness:.95});
    mm.onBeforeCompile=s=>{Object.assign(s.uniforms,{time:U.time,wind:U.wind,sunV:U.sunV,sunC:U.sunC,lt:uni.lt,dst:{value:S.dust||0},sw:{value:sway}});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float ao;varying float vAo;uniform float time,sw;uniform vec2 wind;')
      .replace('#include <begin_vertex>',`#include <begin_vertex>\nvAo=ao;{vec3 o=instanceMatrix[3].xyz;float k=transformed.y*transformed.y*.0009*sw;transformed.xz+=wind*k*(1.+.7*sin(time*1.1+o.x*.1));${k?'transformed+=vec3(sin(time*3.1+position.x*2.+o.x),sin(time*2.7+position.z*2.),cos(time*3.4+position.y*2.))*.035*sw*length(wind);':''}}`);
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vAo;uniform vec3 sunV,sunC,lt;uniform float dst;').replace('#include <map_fragment>',k?'#include <map_fragment>':'#include <map_fragment>\ndiffuseColor.rgb*=vAo;').replace('#include <color_fragment>',k?'#include <color_fragment>\n'+LEAF('diffuseColor.rgb*vAo*lt'):'#include <color_fragment>')
      .replace('#include <normal_fragment_begin>',k?'#include <normal_fragment_begin>\nnormal=normalize(normalize(vNormal)+(viewMatrix*vec4(0.,.55,0.,0.)).xyz);':'#include <normal_fragment_begin>')
      .replace('#include <lights_fragment_end>',k?'#include <lights_fragment_end>\nreflectedLight.indirectDiffuse*=1.3;reflectedLight.directDiffuse+=diffuseColor.rgb*sunC*.3*pow(max(dot(-normalize(vViewPosition),sunV),0.),3.);':'#include <lights_fragment_end>')};
    const x=new THREE.InstancedMesh(g0,mm,cap);x.castShadow=x.receiveShadow=true;x.frustumCulled=false;x.count=0;S.scene.add(x);return x});
  const last=new V3(1e9,0,0),o=new THREE.Object3D(),wc=new THREE.Color(1,1,1);S.upd.push(c=>{uni.cp.value.copy(c);if(last.distanceToSquared(c)<9)return;last.copy(c);let near_=[];for(let i=0;i<n;i++){const dx=ip[i*4]-c.x,dy=ip[i*4+1]-c.y,dz=ip[i*4+2]-c.z,q=dx*dx+dy*dy+dz*dz;if(q<uni.nrMax)near_.push([q,i])}
    near_.sort((a,b)=>a[0]-b[0]);const full=near_.length>cap;if(full)near_.length=cap;uni.nr.value=full?max(12,sqrt(near_[cap-1][0])-3):Q.treeR*near;near_.forEach(([,i],k)=>{o.position.set(ip[i*4],ip[i*4+1],ip[i*4+2]);o.rotation.y=ic[i*4+3];o.scale.setScalar(ip[i*4+3]);o.updateMatrix();const cc=wc.setRGB(ic[i*4],ic[i*4+1],ic[i*4+2]);nm.forEach((m,j)=>{m.setMatrixAt(k,o.matrix);if(j)m.setColorAt(k,cc)})});
    nm.forEach(m=>{m.count=near_.length;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true})});uni.nrMax=(Q.treeR*near)**2;
  return im}

/* ── 水面 ── */
export function water(S,{y=0,size=4000,deep=[.01,.05,.07],shal=[.08,.2,.18],clear=.35,rough=.09,flow=[.02,.012],scale=.05,foam=1,op=.55,cx=0,cz=0,sx,sz,amp=1,streak=0}){
  const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:rough,metalness:0,transparent:true});m.envMapIntensity=1.25;const uy={value:y};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{wn:{value:waves()},ht:{value:S.ht||null},hs:{value:S.hs||1},wy:uy,time:U.time,rT:U.rT,rM:U.rM,rO:U.rO,wA:{value:amp},dp:{value:new V3(...deep)},sh:{value:new V3(...shal)},stk:{value:streak},k:{value:new THREE.Vector4(clear,scale,foam,op)},fl:{value:new THREE.Vector2(...flow)}});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 wP;').replace('#include <begin_vertex>','#include <begin_vertex>\nwP=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 wP;uniform sampler2D wn,ht;uniform float hs,wy,time,wA;uniform vec3 dp,sh;uniform vec4 k;uniform float stk;uniform vec2 fl;vec3 wNw;float wF;uniform sampler2D rT;uniform mat4 rM;uniform float rO;${NOISE2}`)
     .replace('#include <opaque_fragment>',`if(rO>.5){vec3 v=normalize(cameraPosition-wP);vec4 q=rM*vec4(wP,1.);vec2 u=q.xy/q.w;float ds=length(cameraPosition-wP);float a=min(1.,18./ds)+.12;u+=wNw.xz*vec2(.1,.34)*a;float f=.03+.97*pow(1.-clamp(dot(v,normalize(mix(vec3(0,1,0),wNw,.5))),0.,1.),4.);vec3 rc=texture2D(rT,clamp(u,.002,.998)).rgb*.6+texture2D(rT,clamp(u+vec2(0.,.012),.002,.998)).rgb*.25+texture2D(rT,clamp(u-vec2(0.,.016),.002,.998)).rgb*.15;outgoingLight=mix(diffuseColor.rgb,rc,clamp(f*1.1,0.,1.));}
#include <opaque_fragment>`)
     .replace('#include <map_fragment>',`{float ds=length(cameraPosition-wP);vec2 u=wP.xz*k.y;vec2 t=fl*time;vec2 a=texture2D(wn,u*.23+t*.35).xy+texture2D(wn,u*vec2(.9,1.)+t).xy+texture2D(wn,mat2(.8,.6,-.6,.8)*u*2.7-t*1.7).xy+texture2D(wn,u*.047+t*.13).xy-2.;
      float at_=wA/(1.+ds*.0035);wNw=normalize(vec3(a.x*.26*at_,1.,a.y*.26*at_));
      vec2 hu=wP.xz/hs+.5;float inn=step(0.,hu.x)*step(hu.x,1.)*step(0.,hu.y)*step(hu.y,1.);float h=texture2D(ht,hu).x;float dpt=mix(30.,max(wy-h+a.x*.06,0.),inn);float ab=1.-exp(-dpt*k.x);vec3 c=mix(sh,dp,ab);
      float n=n2(wP.xz*1.6+t*40.)*.6+n2(wP.xz*4.7-t*55.)*.4;float w=sin(dpt*2.6-time*.9+n2(wP.xz*.12)*6.)*.5+.5;float f=smoothstep(1.7,.1,dpt)*smoothstep(.35,.75,n+w*.45-.12)*k.z;f+=k.z*.3*smoothstep(.82,.95,n2(wP.xz*.05+t*3.)*.5+n2(wP.xz*.5+t*8.)*.5)*smoothstep(400.,30.,ds)*smoothstep(.8,.95,n);
      if(stk>0.){vec2 dn=normalize(fl),p=vec2(dot(wP.xz,vec2(dn.y,-dn.x)),dot(wP.xz,dn)-time*2.6);p.x+=(n2(p*vec2(.5,.16))-.5)*1.1+(n2(p*vec2(1.9,.7)+7.)-.5)*.35;float r1=1.-abs(n2(p*vec2(3.1,.62))*2.-1.),r2=1.-abs(n2(p*vec2(8.3,1.9)+3.)*2.-1.),z=smoothstep(.45,.8,n2(p*vec2(.21,.05)+5.)*.65+n2(p*vec2(.7,.17))*.35);
        float br=smoothstep(.38,.72,n2(p*vec2(2.3,1.1)+21.)*.6+n2(p*vec2(9.,5.)+2.)*.4),q=(pow(r1,8.)*.7*br+pow(r2,10.)*.5*br+.22*z*smoothstep(.5,.8,n2(p*vec2(13.,6.))))*(.1+z)*smoothstep(420.,40.,ds);f=f*.55+q*stk*mix(1.,.45,smoothstep(20.,120.,ds));c*=.86+.3*n2(p*vec2(.33,.07)+11.);}
      wF=clamp(f,0.,1.);diffuseColor.rgb=mix(c,vec3(.82,.86,.86),wF);diffuseColor.a=clamp(max(k.w+(1.-k.w)*ab,wF),0.,1.)*smoothstep(.0,.12,dpt);}`)
     .replace('#include <roughnessmap_fragment>',`float roughnessFactor=mix(roughness+.22*smoothstep(40.,900.,length(cameraPosition-wP)),.8,wF);`).replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(wNw,0.)).xyz);')};
  const o=new THREE.Mesh(new THREE.PlaneGeometry(sx||size,sz||size).rotateX(-PI/2),m);o.position.set(cx,y,cz);o.receiveShadow=true;S.scene.add(o);(S.noRefl||=[]).push(o);o.setY=v=>{uy.value=v;o.position.y=v};return o}

/* ── 静止物をまとめて描く ── */
export class Batch{constructor(){this.m=new Map()}
  add(mat,geo,mx,col){let g=geo.index?geo.toNonIndexed():geo.clone();if(mx)g.applyMatrix4(mx);for(const k in g.attributes)if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);const n=g.attributes.position.count,c=new Float32Array(n*3),q=new THREE.Color(col??0xffffff);for(let i=0;i<n;i++)c.set([q.r,q.g,q.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(c,3));(this.m.get(mat)||this.m.set(mat,[]).get(mat)).push(g)}
  flush(sc,shadow=true){for(const[m,L]of this.m){m.vertexColors=true;const o=new THREE.Mesh(mergeGeometries(L),m);o.castShadow=shadow&&!m.transparent;o.receiveShadow=true;sc.add(o);L.forEach(g=>g.dispose())}this.m.clear()}}
/** UVが実寸（m）の箱 */
export function box(w,h,d){const g=new THREE.BoxGeometry(w,h,d),u=g.attributes.uv,s=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let i=0;i<24;i++){const[a,b]=s[i>>2];u.setXY(i,u.getX(i)*a,u.getY(i)*b)}return g}
const _o=new THREE.Object3D();export const mat4=(x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1)=>{_o.position.set(x,y,z);_o.rotation.set(rx,ry,rz,'YXZ');typeof s==='number'?_o.scale.setScalar(s):_o.scale.set(...s);_o.updateMatrix();return _o.matrix.clone()};
export function rockGeo(sd,det=3){const g=new THREE.IcosahedronGeometry(1,det),p=g.attributes.position,v=new V3(),k=sd*13.7;const pl=Array.from({length:9},(_,i)=>new V3(hash(sd,i)-.5,hash(i,sd+4)-.5,hash(sd+9,i*3)-.5).normalize());for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);let r=1;for(const q of pl)r=min(r,(.62+.2*hash(sd,q.x*9))/max(.01,v.dot(q)));r=min(r,1.05)*(1+(fbm(v.x*3+k,v.y*3+v.z*2.2)-.5)*.2);v.multiplyScalar(r);p.setXYZ(i,v.x,v.y*.78,v.z);g.attributes.uv.setXY(i,v.x*1.3+v.y*.7,v.z*1.3+v.y*.7)}g.computeVertexNormals();return g}

/* ── 後処理 ── */
let RT={},rs=1,W=1,H=1;
const mkrt=(w,h,o)=>new THREE.WebGLRenderTarget(max(1,w|0),max(1,h|0),Object.assign({type:THREE.HalfFloatType,depthBuffer:false},o));
export function resize(w=innerWidth,h=innerHeight,scale=rs){rs=scale;R.setPixelRatio(1);const dpr=min(devicePixelRatio||1,Q.dpr);W=max(2,Math.round(w*dpr*rs));H=max(2,Math.round(h*dpr*rs));R.setSize(W,H,false);cam.aspect=w/h;cam.updateProjectionMatrix();for(const k in RT)[].concat(RT[k]).forEach(r=>r.dispose());
  RT={s:mkrt(W,H,{samples:Q.samples,depthBuffer:true,depthTexture:new THREE.DepthTexture(W,H,THREE.FloatType)}),ao:mkrt(W/2,H/2,{type:THREE.UnsignedByteType}),ab:mkrt(W/2,H/2,{type:THREE.UnsignedByteType}),c:mkrt(W,H),b:[],u:[]};for(let i=1;i<=6;i++){RT.b.push(mkrt(W>>i,H>>i));RT.u.push(mkrt(W>>i,H>>i))}}
export const getScale=()=>rs;
const DEP='uniform sampler2D dT;uniform mat4 iP;vec3 vp(vec2 u){vec4 q=iP*vec4(vec3(u,texture2D(dT,u).x)*2.-1.,1.);return q.xyz/q.w;}';
const aoM=fsm(DEP+`uniform vec2 px;uniform float pr;void main(){float z=texture2D(dT,vUv).x;if(z>=.99999){gl_FragColor=vec4(1);return;}vec3 p=vp(vUv);vec3 a=vp(vUv+vec2(px.x,0.))-p,b=p-vp(vUv-vec2(px.x,0.)),c=vp(vUv+vec2(0.,px.y))-p,d=p-vp(vUv-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
 float r=clamp(-p.z*.05,.12,1.6),R=r*pr/-p.z,o=0.;float ph=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283;for(int i=0;i<14;i++){float t=(float(i)+.5)/14.;float an=ph+t*22.;vec2 su=vUv+vec2(cos(an),sin(an))*t*R*px*.5;vec3 q=vp(su)-p;float l=length(q);if(su.x>.001&&su.x<.999&&su.y>.001&&su.y<.999)o+=max(0.,dot(q,n)/max(l,1e-4)-.16)*smoothstep(r*1.6,r*.3,l);}gl_FragColor=vec4(vec3(clamp(1.-o/14.*2.6,0.,1.)),1.);}`,{dT:{value:null},iP:{value:null},px:{value:new THREE.Vector2()},pr:{value:1}});
const blM=fsm('uniform sampler2D t,dT;uniform vec2 px;float L(vec2 u){float z=texture2D(dT,u).x;return 1./(1.0001-z);}void main(){float c=L(vUv),s=0.,w=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){vec2 u=vUv+vec2(i,j)*px;float k=exp(-abs(L(u)-c)/c*18.);s+=texture2D(t,u).x*k;w+=k;}gl_FragColor=vec4(vec3(s/w),1.);}',{t:{value:null},dT:{value:null},px:{value:new THREE.Vector2()}});
const cmM=fsm(DEP+`uniform sampler2D t,ao,sk;uniform mat4 cw;uniform vec3 cp,sun,sc;uniform vec4 fg;uniform float ak;void main(){vec3 c=texture2D(t,vUv).rgb;float z=texture2D(dT,vUv).x;if(z<.999999){vec3 v=vp(vUv);float d=length(v);c*=mix(1.,texture2D(ao,vUv).x,ak*(1.-smoothstep(60.,220.,d)));vec3 w=normalize((cw*vec4(v,0.)).xyz);float y0=max(cp.y,0.),dy=w.y*d;float a=fg.x*d*exp(-y0/fg.y)*(abs(dy)>.5?(1.-exp(-clamp(dy/fg.y,-8.,20.)))/(dy/fg.y):1.);float f=1.-exp(-a);vec3 e=normalize(vec3(w.x,max(w.y,.035),w.z));vec3 k=textureLod(sk,vec2(atan(e.z,e.x)*.15915494+.5,asin(e.y)*.31830989+.5),6.).rgb*fg.z;k+=sc*.05*pow(max(dot(w,sun),0.),12.);c=mix(c,k,f);}gl_FragColor=vec4(min(c,vec3(300.)),1.);}`,{t:{value:null},ao:{value:null},sk:{value:null},dT:{value:null},iP:{value:null},cw:{value:null},cp:{value:new V3()},sun:{value:new V3()},sc:{value:new THREE.Color()},fg:{value:new THREE.Vector4()},ak:{value:1}});
const dnM=fsm('uniform sampler2D t;uniform vec2 px;uniform float f;vec3 s(float x,float y){vec3 c=texture2D(t,vUv+vec2(x,y)*px).rgb;return f>.5?c/(1.+dot(c,vec3(.3))*.12):c;}void main(){gl_FragColor=vec4(s(0.,0.)*.25+(s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.))*.125+(s(-2.,0.)+s(2.,0.)+s(0.,2.)+s(0.,-2.))*.0625,1.);}',{t:{value:null},px:{value:new THREE.Vector2()},f:{value:0}});
const upM=fsm('uniform sampler2D t,b;uniform vec2 px;void main(){vec3 c=vec3(0);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)c+=texture2D(t,vUv+vec2(i,j)*px).rgb*(2.-abs(float(i)))*(2.-abs(float(j)))/16.;gl_FragColor=vec4(mix(texture2D(b,vUv).rgb,c,.62),1.);}',{t:{value:null},b:{value:null},px:{value:new THREE.Vector2()}});
const fnM=fsm(`#include <common>
#include <tonemapping_pars_fragment>
uniform sampler2D t,b;uniform vec2 px;uniform float bk,sat,con,th,dist,tm,rain,vg,aa;float lm(vec3 c){c=c/(1.+c);return dot(c,vec3(.3,.59,.11));}uniform vec3 tint;
vec3 ramp(float x,vec3 a,vec3 b,vec3 c,vec3 d,vec3 e,vec3 f){x=clamp(x,0.,1.)*5.;return x<1.?mix(a,b,x):x<2.?mix(b,c,x-1.):x<3.?mix(c,d,x-2.):x<4.?mix(d,e,x-3.):mix(e,f,x-4.);}
float hotAt(vec2 u){return step(18.,dot(texture2D(t,u).rgb,vec3(.3,.6,.1)));}
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 drop(vec2 u,float s,float tt){vec2 g=u*s*vec2(1.78,1.);vec2 i=floor(g),f=fract(g)-.5;float r=h(i+s),q=h(i+s+5.);vec2 o=(vec2(h(i+3.),h(i+7.))-.5)*.5;f-=o;f.x*=1.+.25*(h(i+11.)-.5);float l=length(f),rad=.05+.17*q*q;float a=fract(tt*.05*(.5+r)+r*9.);float m=smoothstep(rad,rad*.45,l)*smoothstep(1.,.7,a)*smoothstep(0.,.03,a);return r>.8?vec3(-f*3.2/s,m):vec3(0);}
void main(){vec2 u=vUv,q=u-.5;float r2=dot(q,q);u=.5+q*(1.+dist*(r2-.35));vec3 rd=vec3(0);if(rain>0.&&th<.5){rd=drop(u,6.,tm);vec3 r2_=drop(u+.31,13.,tm*1.3);if(r2_.z>rd.z)rd=r2_;}vec2 ca=q*r2*(.0035+dist*.012);
 vec3 c=vec3(texture2D(t,u+ca).r,texture2D(t,u).g,texture2D(t,u-ca).b);vec3 e=(texture2D(t,u+vec2(px.x,0.)).rgb+texture2D(t,u-vec2(px.x,0.)).rgb+texture2D(t,u+vec2(0.,px.y)).rgb+texture2D(t,u-vec2(0.,px.y)).rgb)*.25;if(aa>.5){float n=lm(texture2D(t,u+vec2(-px.x,-px.y)).rgb),m=lm(texture2D(t,u+vec2(px.x,-px.y)).rgb),o=lm(texture2D(t,u+vec2(-px.x,px.y)).rgb),w=lm(texture2D(t,u+px).rgb),l0=lm(c),a=min(l0,min(min(n,m),min(o,w))),z=max(l0,max(max(n,m),max(o,w)));if(z-a>.045){vec2 g=vec2(-((n+m)-(o+w)),(n+o)-(m+w));g=clamp(g/(min(abs(g.x),abs(g.y))+.02),-6.,6.)*px;vec3 k=.5*(texture2D(t,u+g*-.1667).rgb+texture2D(t,u+g*.1667).rgb),k2=k*.5+.25*(texture2D(t,u-g*.5).rgb+texture2D(t,u+g*.5).rgb);float q=lm(k2);c=(q<a||q>z)?k:k2;e=c;}}vec3 dl=c-e;c+=clamp(dl*.35,-c*.2,c*.2);
 if(rain>0.&&th<.5&&rd.z>.001){vec3 w=texture2D(b,u+rd.xy).rgb*.55+texture2D(t,u+rd.xy*.6).rgb*.45;w*=1.+.35*smoothstep(-.02,.05,-rd.y);c=mix(c,w,rd.z*.62*rain);}
 if(th>.5){float l=dot(c,vec3(.3,.6,.1));float k=l>18.?1.:.1+.34*(l*toneMappingExposure)/(.5+l*toneMappingExposure);if(th>1.5){float H=0.;for(int i=0;i<8;i++){float a=float(i)*.7854;H+=hotAt(u+vec2(cos(a),sin(a))*px*3.);}H/=8.;float bg=min(pow(clamp((k-.1)/.34,0.,1.),.6)*1.2,1.);float x=l>18.?(th>2.5?.95:.86)+(th>2.5?.05:.14)*H:max(bg*(th>2.5?.6:.45),H*.8);x+=(h(gl_FragCoord.xy+tm*61.)-.5)*.02;
  vec3 g=th>2.5?ramp(x,vec3(.05,.02,.24),vec3(.03,.16,.78),vec3(0.,.66,.8),vec3(.12,.76,.2),vec3(1.,.82,.05),vec3(1.,.1,.04)):ramp(x,vec3(.01,0.,.05),vec3(.2,.02,.4),vec3(.55,.05,.45),vec3(.88,.28,.12),vec3(1.,.68,.08),vec3(1.,.98,.82));
  if(l>18.&&H>.95)g=mix(g,vec3(1.,.93,.88),th>2.5?.55:0.);gl_FragColor=vec4(g*(1.-r2*.3),1.);return;}
  k+=(h(gl_FragCoord.xy+tm*61.)-.5)*.03;gl_FragColor=vec4(vec3(k)*(1.-r2*.35),1.);return;}
 c=mix(c,texture2D(b,u).rgb,bk);c*=tint;c=AgXToneMapping(c);c=pow(max(c,0.),vec3(1.));float l=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(l),c,sat),0.);c=pow(c,vec3(con))*pow(.18,1.-con)*1.05;c*=1.-vg*smoothstep(.12,.75,r2*1.5);
 c=mix(12.92*c,1.055*pow(max(c,vec3(1e-5)),vec3(.41667))-.055,step(.0031308,c));c+=(h(gl_FragCoord.xy+fract(tm)*173.)-.5)*.022;gl_FragColor=vec4(c,1.);}`,{t:{value:null},b:{value:null},px:{value:new THREE.Vector2()},bk:{value:.05},sat:{value:1},con:{value:1},th:{value:0},dist:{value:0},tm:{value:0},rain:{value:0},vg:{value:.3},aa:{value:0},tint:{value:new V3(1,1,1)},toneMappingExposure:{value:1}});
const mc=new THREE.PerspectiveCamera();let mRT;
function mirror(S){ // 水面に映る景色
  const h=S.refl,w=W>>Q.mir,q=H>>Q.mir;if(!mRT||mRT.width!==w||mRT.height!==q){mRT?.dispose();mRT=mkrt(w,q,{depthBuffer:true})}
  const p=cam.position,f=new V3(0,0,-1).applyQuaternion(cam.quaternion),u=new V3(0,1,0).applyQuaternion(cam.quaternion);mc.position.set(p.x,2*h-p.y,p.z);mc.up.set(u.x,-u.y,u.z).negate();mc.lookAt(p.x+f.x,2*h-p.y-f.y,p.z+f.z);mc.updateMatrixWorld();mc.projectionMatrix.copy(cam.projectionMatrix);mc.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
  U.rM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(mc.projectionMatrix).multiply(mc.matrixWorldInverse);const o=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;S.noRefl?.forEach(o=>o.visible=false);R.setRenderTarget(mRT);R.setClearColor(0,1);R.clear();R.render(S.scene,mc);S.noRefl?.forEach(o=>o.visible=true);R.shadowMap.autoUpdate=o;U.rT.value=mRT.texture;U.rO.value=1}
export function draw(S,{thermal=false,dist=0,rain=0,t=0}={}){
  cam.updateMatrixWorld();U.sunV.value.copy(S.dir).transformDirection(cam.matrixWorldInverse);for(const f of S.upd)f(cam.position);R.info.reset();U.rO.value=0;if(S.still){R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=(S.shN=(S.shN??-1)+1)<4}else if(S.site&&Q.level==='phone'){R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=(S.shN=(S.shN??-1)+1)%3===0}else R.shadowMap.autoUpdate=true;if(S.refl!=null&&cam.position.y>S.refl)mirror(S);
  // 赤外線では空を冷たく、雨は見せない
  const dv=S.dome.visible,rv=S.rn?.visible;if(thermal){S.dome.visible=false;if(S.rn)S.rn.visible=false}R.setRenderTarget(RT.s);R.setClearColor(0,1);R.clear();R.render(S.scene,cam);if(thermal){S.dome.visible=dv;if(S.rn)S.rn.visible=rv}
  if(thermal){cam.layers.set(1);const o=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;R.render(S.scene,cam);R.shadowMap.autoUpdate=o;cam.layers.set(0)}
  const dT=RT.s.depthTexture;if(Q.ao){aoM.uniforms.dT.value=dT;aoM.uniforms.iP.value=cam.projectionMatrixInverse;aoM.uniforms.px.value.set(2/W,2/H);aoM.uniforms.pr.value=H*.5/Math.tan(cam.fov*D/2);pass(aoM,RT.ao);blM.uniforms.t.value=RT.ao.texture;blM.uniforms.dT.value=dT;blM.uniforms.px.value.set(2/W,2/H);pass(blM,RT.ab)}
  const u=cmM.uniforms;u.t.value=RT.s.texture;u.ao.value=RT.ab.texture;u.ak.value=Q.ao?.85:0;u.dT.value=dT;u.iP.value=cam.projectionMatrixInverse;u.cw.value=cam.matrixWorld;u.cp.value.copy(cam.position);u.sk.value=S.sk.rt.texture;u.sun.value.copy(S.dir);u.sc.value.copy(U.sunC.value);u.fg.value.set(thermal?0:S.fog.beta,S.fog.h,S.fog.gain,0);pass(cmM,RT.c);
  let src=RT.c;RT.b.forEach((b,i)=>{dnM.uniforms.t.value=src.texture;dnM.uniforms.px.value.set(1/src.width,1/src.height);dnM.uniforms.f.value=i?0:1;pass(dnM,b);src=b});let up=RT.b[5];for(let i=4;i>=0;i--){upM.uniforms.t.value=up.texture;upM.uniforms.b.value=RT.b[i].texture;upM.uniforms.px.value.set(1/up.width,1/up.height);pass(upM,RT.u[i]);up=RT.u[i]}
  const f=fnM.uniforms,g=S.grade;f.t.value=RT.c.texture;f.b.value=up.texture;f.px.value.set(1/W,1/H);f.bk.value=S.bloom??.06;f.sat.value=g.sat;f.con.value=g.con;f.tint.value.set(...g.tint);f.th.value=thermal?+thermal:0;f.aa.value=Q.samples?0:1;f.dist.value=dist;f.rain.value=rain;f.tm.value=t%100;f.toneMappingExposure.value=S.exp*(thermal&&S.rn&&!S.night?.62:1);pass(fnM,null)}
// 小窓：別のカメラで描いた絵を、画面の一部に重ねる（左下原点のピクセル）
let PR=null;export function inset(S,c,x,y,w,h,fresh=true){w=max(2,Math.round(w*W));h=max(2,Math.round(h*H));x=Math.round(x*W);y=Math.round(y*H);if(!PR||PR.width!==w||PR.height!==h){PR?.dispose();PR=mkrt(w,h,{samples:4,depthBuffer:true});fresh=true}
  if(fresh){c.aspect=w/h;c.updateProjectionMatrix();c.updateMatrixWorld();U.sunV.value.copy(S.dir).transformDirection(c.matrixWorldInverse);const o=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;R.setRenderTarget(PR);R.setClearColor(0x9fb4c6,1);R.clear();R.render(S.scene,c);R.shadowMap.autoUpdate=o}
  const f=fnM.uniforms;f.t.value=PR.texture;f.px.value.set(1/w,1/h);f.bk.value=0;f.aa.value=0;f.th.value=0;f.dist.value=0;f.rain.value=0;R.setViewport(x,y,w,h);pass(fnM,null);R.setViewport(0,0,W,H)}
export function disposeScene(S){if(!S)return;S.scene.traverse(o=>{if(o.userData.keep)return;o.dispose?.();if(!Object.values(treeKit||{}).some(k=>k.gs.includes(o.geometry)))o.geometry?.dispose();const m=o.material;if(m)[].concat(m).forEach(m=>m.dispose())});S.sk.rt.dispose();S.sk.env.dispose();S.intro?.room?.scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.()});S.ht?.dispose();S.disp?.forEach(r=>r.dispose());S.sun.shadow.map?.dispose()}
export {THREE,NOISE2,mergeGeometries};
