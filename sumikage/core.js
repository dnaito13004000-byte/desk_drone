'use strict';
const $=id=>document.getElementById(id),stage=$('stage'),canvas=$('c');
/* ===== 共通の道具・曲がった道・和紙と墨の描画 ===== */
THREE.ColorManagement.enabled=false;
const lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
const sstep=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
const D2R=Math.PI/180, TAU=Math.PI*2;
let _seed=7; const rnd=()=>{_seed|=0;_seed=_seed+0x6D2B79F5|0;let t=Math.imul(_seed^_seed>>>15,1|_seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rr=(a,b)=>a+(b-a)*rnd(), R=(a,b)=>a+(b-a)*Math.random();
const RGB=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
const REDUCE=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* 道：進んだ距離 s から、3D空間の位置と向きを返す。ここが曲がるので奥行きが回り込む */
const PATH=(()=>{
  const keys=[[-60,.05],[0,.16],[24,0],[52,-.42],[86,.52],[116,-.28],[142,.3],[168,0],[260,0]];
  const ang=s=>{for(let i=1;i<keys.length;i++)if(s<keys[i][0]){const a=keys[i-1],b=keys[i];return lerp(a[1],b[1],sstep(a[0],b[0],s))}return 0};
  const s0=-60,ds=.25,n=1280,X=new Float32Array(n),Z=new Float32Array(n);
  let x=-60,z=0;for(let i=0;i<n;i++){X[i]=x;Z[i]=z;const a=ang(s0+(i+.5)*ds);x+=Math.cos(a)*ds;z-=Math.sin(a)*ds}
  return{ang,pos(s,d,y,o){const f=clamp((s-s0)/ds,0,n-2),i=f|0,t=f-i,a=ang(s);
    o.set(lerp(X[i],X[i+1],t)+Math.sin(a)*d,y,lerp(Z[i],Z[i+1],t)+Math.cos(a)*d);return o}};
})();
const _p=new THREE.Vector3(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_s=new THREE.Vector3();
/* 道の上の座標 (s, 奥行きd, 高さy) に物を置く行列 */
function at(s,d,y,ry=0,sx=1,sy=sx,sz=sx,rx=0,rz=0){
  PATH.pos(s,d,y,_p);_e.set(rx,PATH.ang(s)+ry,rz,'YXZ');_q.setFromEuler(_e);
  return new THREE.Matrix4().compose(_p.clone(),_q.clone(),_s.set(sx,sy,sz).clone());
}
const T=(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz));

/* 紙の粒子・にじみ・繊維のテクスチャ */
function makeNoise(){
  const n=256,d=new Uint8Array(n*n*4),oct=(per,seed)=>{const g=new Float32Array(per*per);let q=seed;for(let i=0;i<g.length;i++){q=(q*16807)%2147483647;g[i]=q/2147483647}
    return(x,y)=>{x=x/n*per;y=y/n*per;const xi=x|0,yi=y|0,fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),a=(i,j)=>g[((j+per)%per)*per+(i+per)%per];
      return lerp(lerp(a(xi,yi),a(xi+1,yi),u),lerp(a(xi,yi+1),a(xi+1,yi+1),u),v)}};
  const a=oct(128,11),b=oct(64,29),c=oct(8,5),e=oct(16,77),f=oct(32,91);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4;
    d[i]=255*(.5*a(x,y)+.3*b(x,y)+.2*Math.random());
    d[i+1]=255*(.5*c(x,y)+.3*e(x,y)+.2*f(x,y));
    d[i+2]=255*(.6*oct1(x,y)+.4*a(x,y)); d[i+3]=255*f(x,y)}
  function oct1(x,y){return b((x*.25)|0,y)}
  const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;
}
const U={uKb:{value:1},uSc:{value:new THREE.Vector3(1,.56,.27)},uT:{value:0},uNz:{value:makeNoise()},uFog:{value:new THREE.Color(.95,.86,.7)},uY:{value:0},uFr:{value:88},uL:{value:new THREE.Vector3(.45,.72,.55).normalize()},uReal:{value:0},uHc:{value:new THREE.Vector3(.70,.24,.24)},uCc:{value:new THREE.Vector3(1,1,1)},uS:{value:new THREE.Vector3(.1,.35,-.9).normalize()}};
/* 実写寄りの光：夕日の逆光と空の明かり。計算は画面1点につき数回で済む簡単なものにしている */
const REAL_GLSL=`
  uniform vec3 uSc;
  vec3 toL(vec3 c){return c*c*(.3+.7*c);}
  vec3 film(vec3 x){x*=.80;x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);return pow(clamp(x,0.,1.),vec3(1./2.2));}
  vec3 sunC(vec3 f){return mix(toL(f),uSc,.62)*2.0;}
  vec3 hazeC(vec3 f,float g){vec3 a=toL(f);return mix(vec3(dot(a,vec3(.33))),a,.72)*vec3(.46,.45,.52)+sunC(f)*.34*g;}`;
const SHG=`
  uniform highp sampler2D uSm;uniform mat4 uSM;uniform float uShOn;uniform vec3 uPc[4],uKl;uniform vec4 uPl[4];
  float shd(vec3 w,vec3 N){if(uShOn<.01)return 1.;vec3 p=(uSM*vec4(w+N*.04,1.)).xyz*.5+.5;if(p.x<.002||p.x>.998||p.y<.002||p.y>.998||p.z>1.)return 1.;float r=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.283,s=0.;for(int i=0;i<5;i++){float a=r+float(i)*2.4,k=sqrt((float(i)+.5)*.2)*.0021;s+=step(p.z-.0010,texture2D(uSm,p.xy+vec2(cos(a),sin(a))*k).r);}vec2 e=min(p.xy,1.-p.xy);return mix(1.,s*.2,smoothstep(0.,.07,min(e.x,e.y))*uShOn);}
  vec3 lit(vec3 w,vec3 N){vec3 o=vec3(0.);for(int i=0;i<4;i++){if(uPc[i].r+uPc[i].b<.003)break;vec3 d=uPl[i].xyz-w;float l=length(d),a=max(1.-l/uPl[i].w,0.);if(a>0.)o+=uPc[i]*a*a/(.55+l*l*.16)*(.30+.70*max(dot(N,d/max(l,.01)),0.));}return o;}`;
const IRO_GLSL=SHG+`
  uniform highp sampler2DArray uTx;uniform float uTxOn;uniform vec3 uTM[12],uGk;uniform vec4 uGr;`;
/* 墨の輪郭は、色のアルファ値に「面の番号」を入れておき、後処理で差が出た所に線を引く */
function inkMat({actor=false,sway=false,map=null,side=THREE.FrontSide}={}){
  return new THREE.ShaderMaterial({side,uniforms:{...U,uFlash:{value:0},uTint:{value:new THREE.Color(1,1,1)},uMap:{value:map}},
  defines:{...(actor?{ACTOR:1}:{}),...(sway?{SWAY:1}:{}),...(map?{MAP:1}:{})},
  vertexShader:`attribute vec3 col;attribute float aid;attribute vec3 tuv;varying vec3 vT;varying vec3 vC,vN,vO,vON,vW;varying float vI,vZ,vY;varying vec2 vUv;uniform float uT;
  void main(){vec4 p=vec4(position,1.);vec3 n=normal;vO=position;vON=normal;vUv=uv;vT=tuv;float id=aid;
  #ifdef USE_INSTANCING
  p=instanceMatrix*p;n=mat3(instanceMatrix)*n;id=fract(aid+instanceMatrix[3].x*.37);
  #endif
  #ifdef USE_INSTANCING_COLOR
  vC=col*instanceColor;
  #else
  vC=col;
  #endif
  vec4 w=modelMatrix*p;
  #ifdef SWAY
  float h=max(position.y,0.);w.x+=sin(uT*1.1+w.x*.3+w.z*.2)*h*h*.0035;w.z+=cos(uT*.9+w.x*.23)*h*h*.002;
  #endif
  vN=normalize(mat3(modelMatrix)*n);vI=id;vY=w.y;vW=w.xyz;vec4 v=viewMatrix*w;vZ=-v.z;gl_Position=projectionMatrix*v;}`,
  fragmentShader:`precision highp float;varying vec3 vC,vN,vO,vON,vW;varying float vI,vZ,vY;varying vec2 vUv;uniform sampler2D uNz,uMap;uniform vec3 uFog,uL,uTint,uS;uniform float uFlash,uY,uFr,uReal;varying vec3 vT;${REAL_GLSL}${IRO_GLSL}
  void main(){vec3 N=normalize(vN),a=abs(vON);
  #ifdef DOUBLE_SIDED
  if(!gl_FrontFacing)N=-N;
  #endif
  vec2 tc=a.y>max(a.x,a.z)?vO.xz:(a.x>a.z?vO.zy:vO.xy);
  if(uReal>.5){
    vec3 V=normalize(cameraPosition-vW);vec3 q=vC*uTint;
    #ifdef MAP
    q*=texture2D(uMap,vUv).rgb;
    #endif
    float fol=smoothstep(.0,.05,vC.g-max(vC.r,vC.b));
    #ifndef SWAY
    #ifndef ACTOR
    if(fol>.5&&a.y<.995){float lf=texture2D(uNz,tc*1.9).r*.6+texture2D(uNz,tc*.8+.4).r*.5;if(lf<.80-.95*abs(dot(N,V)))discard;}
    #endif
    #endif
    vec4 m0=texture2D(uNz,tc*.33),m1=texture2D(uNz,tc*.047+.31),m2=texture2D(uNz,tc*1.7+.17);
    /* 表面の細かな凹凸 */
    float near=1.-smoothstep(14.,46.,vZ),h0=m0.r*.7+m2.r*.3,bu=.055+fol*.10;vec3 B=N,tr=vec3(1.),tg=vec3(0.);float tk=0.,tm=0.;
    if(uTxOn>.5&&vT.z>.5){if(vT.z>18.5){/* 地面：道の土と、わきの草を混ぜる */float e=abs(vT.x)+(m1.g-.5)*1.5+(m0.g-.5)*.7,k=smoothstep(1.15,2.35,e);vec2 w=vW.xz;vec4 g0=texture(uTx,vec3(w/uGr.z,uGr.x)),g1=texture(uTx,vec3(w.yx/uGr.w+.37,uGr.y));float hb=clamp((k*1.5-.25)+(g1.a-g0.a)*.55,0.,1.);hb=smoothstep(.30,.70,hb);vec4 t=mix(g0,g1,hb);tg=mix(uTM[int(uGr.x+.5)],uTM[int(uGr.y+.5)],hb);tm=uGk.x;float cf=smoothstep(.74,.58,N.y+(g0.a-.5)*.25);vec4 g2=texture(uTx,vec3(vT.y/2.3,vW.y/2.3,3.));t=mix(t,g2,cf);tg=mix(tg,uTM[3],cf);tm=mix(tm,uGk.z,cf);tr=4.*t.rgb*t.rgb;h0=t.a;tk=1.;bu=uGk.y;if(uGk.x<.01)tr=mix(vec3(1.),vec3(dot(tr,vec3(.33))),.16+.5*cf);}
      else{vec4 t=texture(uTx,vec3(vT.xy,vT.z-1.));tr=4.*t.rgb*t.rgb;float l=dot(tr,vec3(.33,.5,.17));tr=mix(vec3(l),tr,.42);h0=t.a;{float mx=max(vC.r,max(vC.g,vC.b)),st=(mx-min(vC.r,min(vC.g,vC.b)))/max(mx,.01);tk=.92-.50*smoothstep(.55,.78,st);bu=mix(.06,.11,tk);if(vT.z>5.5&&vT.z<6.5){tk*=.55;bu*=.6;}}}}
    if(near>.02){vec3 px_=dFdx(vW),py_=dFdy(vW),r1=cross(py_,N),r2=cross(N,px_);float dt=dot(px_,r1);vec3 gr=sign(dt)*(dFdx(h0)*r1+dFdy(h0)*r2);B=normalize(abs(dt)*N-gr*bu*near*mix(mix(.45,1.,smoothstep(.55,.85,abs(N.y))),1.,tk));}
    float flat_=smoothstep(.55,.85,abs(N.y));vec3 q0=toL(q);vec3 al=q0*mix(1.,(.42+.55*m0.r+.40*m2.r+.42*m1.g),(.55+.45*near)*mix(.42,1.,flat_)*(1.-tk*.72));if(tk>.01){float qm=dot(q0,vec3(.33,.5,.17)),gm=dot(tg,vec3(.33,.5,.17));al=mix(al,mix(al,tg*(qm/max(gm,.02))*1.05,tm)*mix(vec3(1.),tr,tk)*(vT.z>18.5?.64:1.),1.);}
    #ifdef SWAY
    al=mix(vec3(dot(al,vec3(.33))),al,.72);
    #endif
    al=mix(al,al*vec3(.78,.80,.62),.45*smoothstep(.45,.7,m1.a)*step(.7,N.y));
    float sh=shd(vW,N);vec3 sun=sunC(uFog),L=uKl;float nl=dot(B,L);nl=mix(max(nl,0.),max(nl*.6+.4,0.),fol*.8);
    /* 木漏れ日のような明暗を、光の向きに長く伸ばす */
    vec2 sd=normalize(uS.xz),gx=vec2(dot(vW.xz,vec2(-sd.y,sd.x)),dot(vW.xz,sd)*.22);if(N.y>.4){float dap=smoothstep(.34,.60,texture2D(uNz,gx*.055).g*.75+m0.g*.25);nl*=mix(1.,.52+.58*dap,smoothstep(.4,.9,N.y));}nl*=sh;
    float up=B.y*.5+.5;vec3 amb=mix(toL(uFog)*vec3(.14,.115,.12),toL(uFog)*vec3(.23,.29,.43),up)*mix(.78,1.,sh);
    float nv=max(dot(B,V),0.),bk=pow(max(dot(-V,uS),0.),2.),rim=pow(1.-nv,3.5)*bk;vec3 H=normalize(L+V);float sp=pow(max(dot(B,H),0.),26.)*(.10+.25*m0.r);
    
    #ifdef ACTOR
    amb=amb*1.9+toL(uFog)*.10*max(dot(B,V),0.);
    #endif
    float gd=step(18.5,vT.z);vec3 o=al*(amb+sun*nl*1.06+lit(vW,B)*.8)+sun*(rim*.26*mix(1.,.16,gd)*mix(.4,1.,sh)+fol*.10*bk*al.g*4.*max(dot(-N,L),0.))+sun*sp*.16*sh;
    float g=pow(max(dot(-V,uS),0.),7.);
    #ifdef ACTOR
    float f=(1.-exp(-pow(vZ/uFr*.9,1.6)))*.8;o=mix(o,hazeC(uFog,g),f);o=mix(film(o),vec3(1.,.96,.86),uFlash);gl_FragColor=vec4(o,.8);
    #else
    float f=1.-exp(-pow(max(vZ-9.,0.)/uFr*1.30,1.25));f=1.-(1.-f)*(1.-smoothstep(-.8,-7.,vY-uY)*.96);o=mix(o,hazeC(uFog,g)*(.94+.14*(m1.g-.5)),clamp(f,0.,1.));gl_FragColor=vec4(film(o),.2);
    #endif
    return;}
  vec4 z=texture2D(uNz,tc*.21),b=texture2D(uNz,tc*.05+.31);vec3 c=vC*uTint;
  #ifdef MAP
  c*=texture2D(uMap,vUv).rgb;
  #endif
  c*=.94+.30*(b.g-.5)+.26*(z.r-.5);
  float l=dot(N,uL)*.5+.5+(b.g-.5)*.16+(z.g-.5)*.10;float s=smoothstep(.43,.47,l),hi=smoothstep(.80,.83,l);{float q=shd(vW,N);s=min(s,mix(.12,1.,q));hi*=q;}if(uTxOn>.5&&vT.z>.5&&vT.z<18.5){vec4 t=texture(uTx,vec3(vT.xy,vT.z-1.));float q=4.*dot(t.rgb*t.rgb,vec3(.33,.5,.17));c*=mix(1.,clamp(q,.45,1.5),.40);}else if(vT.z>18.5&&uTxOn>.5){float e=smoothstep(1.15,2.35,abs(vT.x)+(b.g-.5)*1.5);vec4 t=mix(texture(uTx,vec3(vW.xz/uGr.z,uGr.x)),texture(uTx,vec3(vW.zx/uGr.w+.37,uGr.y)),e);float q=4.*dot(t.rgb*t.rgb,vec3(.33,.5,.17));c*=mix(1.,clamp(q,.4,1.6),.45*min(1.,uGk.x*3.));c*=mix(vec3(1.),mix(vec3(1.04,1.,.95),vec3(.90,1.,.82),e),min(1.,uGk.x*2.));}
  vec3 sh=c*vec3(.60,.49,.52)+vec3(.018,.008,.02);sh*=1.-.16*step(.56,texture2D(uNz,tc*vec2(.12,.9)).b);
  c=mix(sh,c,s);c=mix(c,c*1.05+.035,hi);c+=vC*lit(vW,N)*.75;
  #ifdef ACTOR
  float f=smoothstep(30.,120.,vZ)*.8;c=mix(c,uFog,f);c=mix(c,vec3(1.,.96,.86),uFlash);
  gl_FragColor=vec4(c,.62+.30*(.6*(dot(N,vec3(.5,.62,.4))*.5+.5)+.4*vI));
  #else
  float f=smoothstep(12.5,uFr,vZ);f=1.-(1.-f)*(1.-smoothstep(-1.2,-7.5,vY-uY));c=mix(c,uFog*(.97+.08*(b.g-.5)),clamp(f*.98,0.,1.));
  gl_FragColor=vec4(c,.02+.52*(.6*(dot(N,vec3(.5,.62,.4))*.5+.5)+.4*vI));
  #endif
  }`});
}
/* 形をまとめて1つのメッシュに焼き込む */
class Bake{
  constructor(){this.p=[];this.n=[];this.c=[];this.i=[];this.u=[];this.t=[];this.q=0}
  /* 色から、木・石・漆喰などを見分ける（0は材質なし） */
  static kind(c){const[r,g,b]=c,mx=Math.max(r,g,b),mn=Math.min(r,g,b),s=mx?(mx-mn)/mx:0;if(g>=r&&g>b*1.06&&s>.12||mx>.85&&b>=r)return 0;if(mx<.20)return 1;if(s<.20)return mx>.80?6:4;if(r>=g&&g>=b*.92)return mx>.84&&s<.36?6:s>.62&&r>.55?1:1;if(b>r)return 4;return 1}
  add(g,m,col,{jit=.05,flat=false,id=null,m:mt=null}={}){
    const g0=g;if(g.index)g=g.toNonIndexed();else g=g.clone();if(flat)g.computeVertexNormals();const g1=g.clone();
    g.applyMatrix4(m);const flip=m.determinant()<0,P=g.attributes.position.array,N=g.attributes.normal.array,V=g.attributes.uv?.array;
    let c=typeof col==='number'?RGB(col):col;const j=1+rr(-jit,jit);c=[c[0]*j,c[1]*j,c[2]*j];const r=id??rnd(),k=P.length/3;const me=m.elements,S3=[Math.hypot(me[0],me[1],me[2]),Math.hypot(me[4],me[5],me[6]),Math.hypot(me[8],me[9],me[10])],L0=mt??Bake.kind(c),L1=L0?L0:0,zs=TXS[L1]||1,of=(this.q++*.618)%1*7,cy=g0===CYL||g0===CYL6||g0.type==='CylinderGeometry';if(!g0.boundingBox)g0.computeBoundingBox();const bb=g0.boundingBox,E3=[(bb.max.x-bb.min.x)*S3[0],(bb.max.y-bb.min.y)*S3[1],(bb.max.z-bb.min.z)*S3[2]],O3=g1.attributes.position.array,Q3=g1.attributes.normal.array;
    for(let t=0;t<k;t+=3)for(const o of flip?[0,2,1]:[0,1,2]){const q=t+o;this.p.push(P[q*3],P[q*3+1],P[q*3+2]);this.n.push(N[q*3],N[q*3+1],N[q*3+2]);this.c.push(c[0],c[1],c[2]);this.i.push(r);V?this.u.push(V[q*2],V[q*2+1]):this.u.push(0,0);if(!L1){this.t.push(0,0,0);continue}const X=O3[q*3]*S3[0],Y=O3[q*3+1]*S3[1],Z=O3[q*3+2]*S3[2],ax=Math.abs(Q3[t*3]+Q3[t*3+3]+Q3[t*3+6]),ay=Math.abs(Q3[t*3+1]+Q3[t*3+4]+Q3[t*3+7]),az=Math.abs(Q3[t*3+2]+Q3[t*3+5]+Q3[t*3+8]);let uu,vv,eu,ev;if(cy&&ay<Math.max(ax,az)){let an=Math.atan2(O3[q*3],O3[q*3+2]);const a0=Math.atan2(O3[t*3]+O3[t*3+3]+O3[t*3+6],O3[t*3+2]+O3[t*3+5]+O3[t*3+8]);while(an-a0>Math.PI)an-=6.28319;while(an-a0<-Math.PI)an+=6.28319;uu=an*Math.max(S3[0],S3[2])*(E3[0]/S3[0]/2);vv=Y}else if(ax>=ay&&ax>=az){uu=Z;vv=Y;eu=E3[2];ev=E3[1]}else if(ay>=az){uu=X;vv=Z;eu=E3[0];ev=E3[2]}else{uu=X;vv=Y;eu=E3[0];ev=E3[1]}if(eu>ev*1.15){const h=uu;uu=vv;vv=h}this.t.push(uu/zs+of,vv/zs+of*.7,L1)}
    return this}
  quad(a,b,c,d,col,id=0){const n=new THREE.Vector3().subVectors(b,a).cross(new THREE.Vector3().subVectors(d.distanceToSquared(a)<1e-8?c:d,a)).normalize(),k=typeof col==='number'?RGB(col):col;
    for(const v of[a,b,c,a,c,d]){this.p.push(v.x,v.y,v.z);this.n.push(n.x,n.y,n.z);this.c.push(...k);this.i.push(id);this.u.push(0,0);this.t.push(0,0,0)}}
  /* 長い道は、w メートルごとに切り分ける。画面の外の分を描かずに済む */
  parts(w=17){const n=this.p.length/9;if(n<2600)return[this.geo()];while(this.t.length<this.p.length)this.t.push(0,0,0);const B=new Map();for(let i=0;i<n;i++){const k=Math.floor((this.p[i*9]+this.p[i*9+3]+this.p[i*9+6])/3/w);let q=B.get(k);if(!q)B.set(k,q=[]);q.push(i)}const S=[['position','p',3],['normal','n',3],['col','c',3],['aid','i',1],['uv','u',2],['tuv','t',3]];return[...B.values()].map(L=>{const g=new THREE.BufferGeometry();for(const[a,k,z]of S){const o=this[k],A=new Float32Array(L.length*3*z);let c=0;for(const i of L)for(let j=i*3*z,e=j+3*z;j<e;j++)A[c++]=o[j];g.setAttribute(a,new THREE.BufferAttribute(A,z))}g.computeBoundingSphere();return g})}
  geo(){const g=new THREE.BufferGeometry(),f=(n,a,s)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));f('position',this.p,3);f('normal',this.n,3);f('col',this.c,3);f('aid',this.i,1);f('uv',this.u,2);while(this.t.length<this.p.length)this.t.push(0,0,0);f('tuv',this.t,3);g.computeBoundingSphere();return g}
}
/* 材質の大きさ（写真1枚が何メートルか）。1木 2板 3樹皮 4石 5苔石 6漆喰 7草 8土 9落ち葉 10石畳 11茅 12焼け野 */
const TXS=[1,1.5,1.9,1.1,1.9,1.7,2.8,3.2,2.6,2.4,2.4,1.6,2.8];
const BOX=new THREE.BoxGeometry(1,1,1),CYL=new THREE.CylinderGeometry(1,1,1,10),CYL6=new THREE.CylinderGeometry(1,1,1,6),SPH=new THREE.SphereGeometry(1,14,10),ICO=new THREE.IcosahedronGeometry(1,0),CONE=new THREE.ConeGeometry(1,1,8),CAP=new THREE.CapsuleGeometry(1,1,4,10);

/* ===== 後処理：墨線・空・スロー時の水墨化・集中線・紙 ===== */
class Ink{
  constructor(renderer){this.r=renderer;
    const mk=d=>{const t=new THREE.WebGLRenderTarget(4,4,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false});if(d){t.depthTexture=new THREE.DepthTexture(4,4);t.depthTexture.type=THREE.UnsignedIntType;t.texture.minFilter=t.texture.magFilter=THREE.NearestFilter}return t};
    this.a=mk(true);this.b=mk(false);this.c=mk(false);
    this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.q.frustumCulled=false;this.sc=new THREE.Scene();this.sc.add(this.q);
    const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
    this.u={tC:{value:this.a.texture},tD:{value:this.a.depthTexture},uNz:U.uNz,px:{value:new THREE.Vector2()},w:{value:1},nf:{value:new THREE.Vector2(.5,400)},uFog:U.uFog,uSc:U.uSc,uBk:{value:0},uSky:{value:new THREE.Color()},uT:{value:0},slow:{value:0},burst:{value:0},bc:{value:new THREE.Vector2(.5,.5)},asp:{value:1.8},fr:U.uFr,hurt:{value:0},hor:{value:.4},rage:{value:0},uReal:U.uReal,tR:{value:this.c.texture},sp:{value:new THREE.Vector2(.5,.6)},fz:{value:12},uSl:{value:0},yw:{value:0},uKm:{value:new THREE.Vector4(1,1,1,0)}};
    /* 光の筋とにじみ：4分の1の大きさで計算する */
    this.m0=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:this.u,vertexShader:vs,fragmentShader:`precision highp float;varying vec2 v;uniform sampler2D tC,tD,uNz;uniform vec2 px,nf,sp;uniform float asp;
    float sky(vec2 u){return step(.9995,texture2D(tD,u).x);}
    void main(){vec2 d=(sp-v)/18.;float j=texture2D(uNz,v*vec2(asp,1.)*4.).r;vec2 u=v+d*j;float r=0.,w=1.;for(int i=0;i<18;i++){vec2 q=(u-sp)*vec2(asp,1.);r+=sky(clamp(u,.002,.998))*exp(-dot(q,q)*7.)*w;w*=.955;u+=d;}
    vec3 b=vec3(0.);for(int i=0;i<10;i++){float a=float(i)*2.4,k=sqrt(float(i)+.5)*.0105;vec3 c=texture2D(tC,v+vec2(cos(a)/asp,sin(a))*k).rgb;b+=c*smoothstep(.74,1.,max(c.r,max(c.g,c.b)));}
    gl_FragColor=vec4(b*.1,r/12.);}`});
    this.m1=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:this.u,vertexShader:vs,fragmentShader:`precision highp float;varying vec2 v;uniform sampler2D tC,tD,uNz;uniform vec2 px,nf,bc;uniform sampler2D tR;uniform vec2 sp;uniform float w,uT,slow,burst,asp,hurt,hor,rage,fr,uReal,fz,yw;uniform vec3 uFog,uSky;uniform float uBk;uniform vec4 uKm;${REAL_GLSL}
    float L(vec2 u){float d=texture2D(tD,u).x;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
    void real(){vec4 c=texture2D(tC,v);float d0=L(v);bool sky=d0>nf.y*.9;float act=step(.6,c.a);vec3 col=c.rgb,sun=sunC(uFog);vec2 q=(v-sp)*vec2(asp,1.);float r=length(q);
    if(sky){float g=smoothstep(hor-.10,1.10,v.y);vec3 s=mix(hazeC(uFog,.12)*1.12,toL(uSky)*vec3(.30,.31,.44),pow(g,.8)*.92);
      vec2 cu=vec2((v.x-.5)*asp/(.35+v.y*.9)+uT*.0015+yw,1./(.30+max(v.y-hor+.25,0.)));float cl=texture2D(uNz,cu*vec2(.10,.42)).g*.62+texture2D(uNz,cu*vec2(.31,1.1)+.3).g*.38;cl=smoothstep(.50,.72,cl)*smoothstep(hor-.05,hor+.22,v.y);
      s=mix(s,s*.62+sun*.20*exp(-r*1.7),cl*.85);s+=sun*(exp(-r*2.9)*.26+exp(-r*9.)*.42);if(uBk>.5){float R=.205+.004*sin(uT*.8);float an=atan(q.y,q.x);float cn=texture2D(uNz,vec2(an*.32+uT*.006,r*.7-uT*.03)).r*.6+texture2D(uNz,vec2(an*.95,r*1.1-uT*.05)).r*.4;s+=uSc*exp(-max(r-R,0.)*(15.-8.*cn))*(1.1+cn)*1.3+vec3(1.,.85,.6)*exp(-max(r-R,0.)*90.)*1.6;s*=smoothstep(R-.006,R+.002,r);}else s+=mix(uSc,vec3(1.),.42)*3.4*smoothstep(.046,.036,r);col=film(s);if(c.a>.004)col=col*(1.-c.a)+c.rgb;}
    /* ピントの合っていない所をぼかす（忍者と敵はくっきり） */
    float coc=sky?0.:clamp(abs(1./d0-1./fz)*fz*1.15-.10,0.,1.)*(1.-act);
    if(coc>.02){float j=texture2D(uNz,v*vec2(asp,1.)*5.).r*6.28;vec3 a=col;float wt=1.;for(int i=0;i<7;i++){float an=float(i)*2.4+j,k=sqrt((float(i)+.6)/7.)*.0085*coc;vec2 u=v+vec2(cos(an)/asp,sin(an))*k;vec4 t=texture2D(tC,u);float k2=step(t.a,.6)*step(.01,t.a);a+=t.rgb*k2;wt+=k2;}col=a/wt;}
    /* 物の足元・すき間の陰 */
    if(!sky&&d0<60.){float ao=0.,j=texture2D(uNz,v*vec2(asp,1.)*6.3).g*6.28,R=clamp(.42/d0,.004,.05);for(int i=0;i<4;i++){float an=float(i)*1.57+j,k=R*(.4+.6*float(i)/4.);float s=d0-L(v+vec2(cos(an)/asp,sin(an))*k);ao+=smoothstep(.03,.25,s)*(1.-smoothstep(.7,1.6,s));}col*=1.-ao/4.*.55*(1.-act*.9)*(1.-smoothstep(26.,60.,d0));}
    /* 逆光の縁：太陽の側だけ光らせる */
    if(act>.5){vec2 dr=normalize(q+1e-4)*-1.;float k=clamp(15./d0,.7,2.4)*w*1.15;float e=0.;for(int i=1;i<=2;i++){vec2 u=v+dr/vec2(asp,1.)*px.y*k*float(i);e+=1.-step(.6,texture2D(tC,u).a);u=v+vec2(0.,px.y)*k*float(i);e+=(1.-step(.6,texture2D(tC,u).a))*.7;}col+=film(sun*.40)*min(e*.26,.55);}
    vec4 B=texture2D(tR,v);col=1.-(1.-col)*(1.-clamp(B.rgb*.75,0.,1.));col=1.-(1.-col)*(1.-clamp(film(sun*.13)*B.a*(sky?.25:.9)*(1.-act*.45),0.,1.));
    float lum=dot(col,vec3(.3,.55,.15));col=mix(vec3(lum),col,1.04);col=mix(col*vec3(.93,1.,1.10),col*vec3(1.05,1.,.93),smoothstep(.15,.75,lum));vec3 mono=pow(vec3(lum),vec3(1.15,1.08,1.))*vec3(.98,.97,.95);col=mix(col,mono,slow*(1.-act)*.90);col=mix(col,(col*.55+lum*.45)*uKm.rgb*(1.-.35*length((v-.5)*vec2(1.2,1.))),uKm.w*(1.-act));
    vec2 bq=(v-bc)*vec2(asp,1.);float br=length(bq);float k=texture2D(uNz,vec2(atan(bq.y,bq.x)*1.35,floor(uT*14.)*.137)).r;col*=1.-smoothstep(.5,.62,k)*smoothstep(.30,.95,br+burst*.1)*burst*.75*(1.-act*.8);
    col=mix(col,vec3(.42,.03,.03),hurt*smoothstep(.35,1.,br)*.75);gl_FragColor=vec4(col,1.);}
    void main(){if(uReal>.5){real();return;}vec2 wob=(texture2D(uNz,v*vec2(asp,1.)*2.3).rg-.5)*px*1.6;vec2 u=v+wob*.5;
    vec4 c=texture2D(tC,v);float d0=L(u);
    vec4 p0=texture2D(uNz,v*vec2(asp,1.)*1.7),p1=texture2D(uNz,v*vec2(asp,1.)*.45+.2);
    vec3 col=c.rgb;bool sky=d0>nf.y*.9;
    if(sky){float g=smoothstep(hor-.05,1.05,v.y+(p1.g-.5)*.12);col=mix(uFog,uSky,g*.92);col*=1.+(p0.r-.5)*.07+(p1.g-.5)*.08;if(c.a>.004)col=col*(1.-c.a)+c.rgb;}
    float act=step(.6,c.a);
    vec2 o=px*w*clamp(15./d0,.65,1.7);
    float a1=texture2D(tC,u+vec2(o.x,0.)).a,a2=texture2D(tC,u-vec2(o.x,0.)).a,a3=texture2D(tC,u+vec2(0.,o.y)).a,a4=texture2D(tC,u-vec2(0.,o.y)).a;
    float d1=L(u+vec2(o.x,0.)),d2=L(u-vec2(o.x,0.)),d3=L(u+vec2(0.,o.y)),d4=L(u-vec2(0.,o.y));
    float dm=min(d0,min(min(d1,d2),min(d3,d4)));
    float ed=(abs(d1+d2-2.*d0)+abs(d3+d4-2.*d0))/dm;ed=smoothstep(.012,.04,ed);
    float ei=max(abs(a1-a2),abs(a3-a4));ei=smoothstep(.035,.09,ei)*.85;
    float line=max(ed,ei)*(1.-smoothstep(15.,fr*.85,dm)*.94);line*=.82+.5*(p0.g-.35);
    {/* 草木の細かい葉は、線を細く薄く */vec4 k=vec4(a1,a2,a3,a4);vec4 q=step(.56,k)*step(k,vec4(.59));float vg=max(step(.56,c.a)*step(c.a,.59),max(max(q.x,q.y),max(q.z,q.w)));line*=1.-vg*.62;}
    vec3 ink=vec3(.135,.10,.12);
    float lum=dot(col,vec3(.3,.55,.15));
    vec3 mono=mix(vec3(.17,.13,.15),vec3(.93,.87,.76),smoothstep(.08,.95,lum));
    col=mix(col,mono,slow*(1.-act)*.86);col=mix(col,(col*.55+lum*.45)*uKm.rgb*1.15,uKm.w*(1.-act));
    col=mix(col,ink,clamp(line,0.,1.));
    /* 集中線 */
    vec2 q=(v-bc)*vec2(asp,1.);float r=length(q),an=atan(q.y,q.x);float k=texture2D(uNz,vec2(an*1.35,floor(uT*14.)*.137)).r;float k2=texture2D(uNz,vec2(an*3.1+.2,floor(uT*14.)*.071)).r;
    float bl=smoothstep(.53,.60,k*.6+k2*.45)*smoothstep(.34,.85,r+burst*.12);
    col=mix(col,ink,bl*burst*(1.-act*.8));
    col=mix(col,vec3(.70,.13,.14),hurt*smoothstep(.35,1.0,r)*.75);
    gl_FragColor=vec4(col,1.);}`});
    this.u2={t:{value:this.b.texture},uNz:U.uNz,px:this.u.px,asp:this.u.asp,slow:this.u.slow,uReal:U.uReal,uT:this.u.uT,og:this.og={value:0}};
    this.m2=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:this.u2,vertexShader:vs,fragmentShader:`precision highp float;varying vec2 v;uniform sampler2D t,uNz;uniform vec2 px;uniform float asp,slow,uReal,uT,og;
    float l(vec3 c){return dot(c,vec3(.3,.59,.11));}
    /* 奥義の間の、くすんだ色 */vec3 O(vec3 c){return (mix(vec3(l(c)),c,1.-.3*og)-.5)*(1.+.08*og)+.5;}
    void main(){vec3 m=texture2D(t,v).rgb;float a=l(texture2D(t,v+vec2(-1.,-1.)*px).rgb),b=l(texture2D(t,v+vec2(1.,-1.)*px).rgb),c=l(texture2D(t,v+vec2(-1.,1.)*px).rgb),d=l(texture2D(t,v+px).rgb),e=l(m);
    float mn=min(e,min(min(a,b),min(c,d))),mx=max(e,max(max(a,b),max(c,d)));
    vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float rd=max((a+b+c+d)*.03125,.0078);g=clamp(g/(min(abs(g.x),abs(g.y))+rd),-7.,7.)*px;
    vec3 A=.5*(texture2D(t,v-g*.1667).rgb+texture2D(t,v+g*.1667).rgb),B=A*.5+.25*(texture2D(t,v-g*.5).rgb+texture2D(t,v+g*.5).rgb);float lb=l(B);vec3 o=(lb<mn||lb>mx)?A:B;
    if(uReal>.5){vec2 q=v*vec2(asp,1.);o+=(texture2D(uNz,q*3.7+vec2(fract(uT*7.3),fract(uT*5.1))).r-.5)*.045;float e2=smoothstep(.35,1.02,length((v-.5)*vec2(1.05,1.1)));o*=1.-.42*e2;o=mix(o,o*o*(3.-2.*o),.22);gl_FragColor=vec4(O(o),1.);return;}
    vec2 q=v*vec2(asp,1.);float gr=texture2D(uNz,q*3.1).r-.5,fb=texture2D(uNz,q*vec2(.7,1.3)).g-.5;o*=1.+gr*.075+fb*.05;
    float e2=smoothstep(.42,.98,length((v-.5)*vec2(1.02,1.12)));o=mix(o,o*vec3(.80,.66,.54),e2*(.5+.5*slow));
    gl_FragColor=vec4(O(o),1.);}`});
  }
  size(w,h){this.a.setSize(w,h);this.b.setSize(w,h);this.c.setSize(Math.max(2,w>>2),Math.max(2,h>>2));this.u.px.value.set(1/w,1/h);this.u.asp.value=w/h;this.u.w.value=clamp(h/620,.9,2.2)}
  render(scene,cam){const r=this.r;IRO.frame(scene);this.u.nf.value.set(cam.near,cam.far);r.setRenderTarget(this.a);r.setClearColor(0,0);r.clear();r.render(scene,cam);
    if(U.uReal.value>.5){this.q.material=this.m0;r.setRenderTarget(this.c);r.render(this.sc,this.cam)}
    this.q.material=this.m1;r.setRenderTarget(this.b);r.render(this.sc,this.cam);this.q.material=this.m2;r.setRenderTarget(null);r.render(this.sc,this.cam)}
}
/* 全体で共有する状態 */
const G=window.GAME={scene:new THREE.Scene(),foes:[],shots:[],stars:[],items:[],time:0,rt:0,rdt:0,ts:1,hs:0,mode:'title',token:null,lock:null,sh:0,ch:0,bi:0,talk:false,haz:[],score:0,combo:0,comboT:0,maxCombo:0,dodges:0,hits:0,runT:0,lessons:{},less:null,tx:{},auto:0};
