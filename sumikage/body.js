'use strict';
/* ===== 主人公：Meshyで作った少年の3Dの体 =====
   骨は「休み姿勢で全部まっすぐ」の向きにそろえてあるので、角度はそのまま世界の向きとして扱える。
   角度の約束は2Dの忍者と同じ：0が真下、＋が前。N=手前の手足（右）、F=奥の手足（左） */
const mkBody=D=>{if(!D)return null;
  const raw=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer};
  const g=new THREE.BufferGeometry(),q=new Uint16Array(raw(D.p)),p=new Float32Array(D.nv*3);for(let i=0;i<p.length;i++){const k=i%3;p[i]=D.mn[k]+q[i]/65535*(D.mx[k]-D.mn[k])}
  g.setAttribute('position',new THREE.BufferAttribute(p,3));const n3=new Int8Array(raw(D.n)),n4=new Int8Array(D.nv*4);for(let i=0;i<D.nv;i++){n4[i*4]=n3[i*3];n4[i*4+1]=n3[i*3+1];n4[i*4+2]=n3[i*3+2]}
  g.setAttribute('normal',new THREE.BufferAttribute(n4,4,true));g.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(raw(D.uv)),2,true));g.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint8Array(raw(D.j)),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(new Uint8Array(raw(D.w)),4,true));g.setIndex(new THREE.BufferAttribute(new Uint16Array(raw(D.i)),1));
  const names=D.bones.map(b=>b[0]),par=D.bones.map(b=>b[1]),J=D.bones.map(b=>new THREE.Vector3(b[2],b[3],b[4])),ix={};names.forEach((n,i)=>ix[n]=i);
  const sp=names.map((n,i)=>/^spine/i.test(n)?i:-1).filter(i=>i>=0),nk=names.findIndex(n=>/^neck/i.test(n)),hd=names.findIndex(n=>/^head/i.test(n));
  const mkT=(src,an)=>{const tex=new THREE.Texture();tex.flipY=false;tex.generateMipmaps=true;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.anisotropy=an;const im=new Image();return[tex,new Promise(r=>{im.onload=()=>{tex.image=im;tex.needsUpdate=true;r()};im.onerror=()=>r();im.src=src})]};
  const[tex,r1]=mkT(D.tex,4),[face,r2]=D.ft?mkT(D.ft,2):[null,0],ready=Promise.all([r1,r2]);let zk=null;if(D.zk){zk=new THREE.DataTexture(new Uint8Array(raw(D.zk)),128,96,THREE.RedFormat,THREE.UnsignedByteType);zk.minFilter=zk.magFilter=THREE.LinearFilter;zk.unpackAlignment=1;zk.needsUpdate=true}
  const clips={};for(const k in D.clips){const c=D.clips[k],s=new Int16Array(raw(c.q)),f=new Float32Array(s.length);for(let i=0;i<s.length;i++)f[i]=s[i]/32767;clips[k]={T:c.T,n:c.n,q:f,h:c.h}}
  return{g,names,par,J,ix,sp,nk,hd,tex,face,zk,ready,clips,n:names.length}},BODY=mkBody(window.NINJA);
const Bq_=new THREE.Quaternion(),Bq2_=new THREE.Quaternion(),Bq3_=new THREE.Quaternion(),Bx_=new THREE.Vector3(1,0,0),By_=new THREE.Vector3(0,1,0),Bz_=new THREE.Vector3(0,0,1),Bw_=new THREE.Vector3();
/* 3D用のポーズ。書いていない角度は2DのPOSESから借りる。yaw=カメラ側へ体を開く角度 aN,aF=腕の開き lN,lF=脚の開き tw=肩のひねり pel=腰のひねり */
const P3={
  idle:{lean:-2,torso:-2,head:2,uaN:-6,faN:16,uaF:6,faF:26,thN:-5,shN:-9,ftN:0,thF:7,shF:-4,ftF:0,yaw:34,aN:18,aF:17,lN:7,lF:7,ty:0,bN:14,bF:9},
  stance:{lean:-12,torso:-6,head:8,uaN:-34,faN:48,uaF:40,faF:112,thN:-26,shN:-52,ftN:-26,toN:26,thF:44,shF:-14,ftF:0,yaw:26,aN:16,aF:10,lN:8,lF:8,ty:-14},
  /* 飛び上がり：前の膝を胸まで引き上げ、後ろ足で地面を蹴り切る。刀は順手で肩に担ぐ */
  rise:{lean:-19,torso:-7,head:6,uaN:34,faN:152,uaF:-2,faF:84,thN:116,shN:-22,ftN:-34,thF:-36,shF:-52,ftF:-96,yaw:22,aN:32,aF:20,lN:6,lF:5,ty:-26,sw:236,tl:6,bN:12},
  /* 落下：膝を畳んで的を見すえ、刀を順手で振りかぶって次の一太刀を構える */
  fall:{lean:-20,torso:-9,head:8,uaN:112,faN:184,uaF:46,faF:108,thN:98,shN:-44,ftN:-58,thF:18,shF:-104,ftF:-122,yaw:24,aN:26,aF:20,lN:9,lF:8,ty:-30,sw:236,tl:0,bN:8},
  /* 宙返り：体を小さく丸め、刀は順手で背に沿わせる */
  tuck:{lean:-44,torso:-38,head:-34,uaN:40,faN:126,uaF:70,faF:120,thN:138,shN:-26,ftN:-44,thF:128,shF:-50,ftF:-66,yaw:10,aN:44,aF:7,lN:7,lF:5,ty:-8,sw:212,tl:0,bN:20,bF:5},
  /* 着地：片手をつき、刀を順手で肩に担いで沈む */
  land:{lean:-40,torso:-20,head:26,uaN:-6,faN:128,uaF:52,faF:20,thN:22,shN:-92,ftN:-66,toN:62,thF:112,shF:-26,ftF:0,yaw:26,aN:36,aF:-15,lN:12,lF:12,ty:-22,sw:228,tl:0,bF:7,bN:14},
  crouch:{lean:-30,torso:-18,head:22,uaN:-14,faN:112,uaF:44,faF:58,thN:100,shN:-34,ftN:0,thF:34,shF:-100,ftF:-70,toF:66,yaw:18,aN:32,aF:12,lN:8,lF:8,ty:0,sw:222,bN:14,bF:3},
  hurt:{lean:24,torso:14,head:20,uaN:58,faN:84,uaF:70,faF:100,thN:48,shN:-14,ftN:-6,thF:16,shF:-46,ftF:-40,yaw:14,aN:24,aF:24,lN:6,lF:6,ty:0},
  skid:{lean:12,torso:8,head:-4,uaN:4,faN:128,uaF:62,faF:104,thN:66,shN:44,ftN:14,thF:44,shF:-66,ftF:-34,toF:34,yaw:16,aN:30,aF:14,lN:6,lF:6,ty:-10,sw:216,bN:12},
  throw:{lean:-14,torso:-10,head:10,uaN:92,faN:88,uaF:-58,faF:-8,thN:-34,shN:-56,ftN:-40,toN:40,thF:58,shF:-8,ftF:0,yaw:16,aN:4,aF:22,lN:6,lF:6,ty:24},
  p1a:{lean:-8,torso:2,head:6,uaN:-72,faN:44,uaF:58,faF:104,thN:-22,shN:-50,ftN:-24,toN:24,thF:46,shF:-14,ftF:0,yaw:26,aN:18,aF:8,lN:8,lF:8,ty:-26},
  p1b:{lean:-22,torso:-10,head:18,uaN:94,faN:92,uaF:-44,faF:34,thN:-44,shN:-58,ftN:-46,toN:46,thF:62,shF:-10,ftF:0,yaw:8,aN:-4,aF:16,lN:7,lF:7,ty:30},
  p2a:{lean:-16,torso:-8,head:12,uaN:62,faN:112,uaF:-62,faF:40,thN:-36,shN:-54,ftN:-36,toN:36,thF:56,shF:-10,ftF:0,yaw:14,aN:6,aF:18,lN:7,lF:7,ty:22},
  p2b:{lean:-24,torso:-10,head:18,uaN:-60,faN:14,uaF:96,faF:94,thN:-46,shN:-60,ftN:-48,toN:48,thF:66,shF:-8,ftF:0,yaw:30,aN:18,aF:-4,lN:7,lF:7,ty:-30},
  kka:{lean:6,torso:-4,head:4,uaN:-50,faN:30,uaF:50,faF:108,thN:96,shN:-50,ftN:-50,thF:4,shF:-22,ftF:0,yaw:20,aN:22,aF:14,lN:6,lF:4,ty:-14},
  kkb:{lean:22,torso:10,head:-10,uaN:-78,faN:-40,uaF:20,faF:96,thN:104,shN:98,ftN:60,thF:-4,shF:-16,ftF:0,yaw:34,aN:28,aF:20,lN:2,lF:4,ty:-26},
  aka:{lean:4,torso:0,head:4,uaN:-70,faN:-20,uaF:58,faF:112,thN:102,shN:-40,ftN:-50,thF:34,shF:-78,ftF:-90,yaw:18,aN:24,aF:14,lN:6,lF:6,ty:-16},
  akb:{lean:26,torso:4,head:-22,uaN:-104,faN:-76,uaF:24,faF:88,thN:88,shN:82,ftN:46,thF:74,shF:-52,ftF:-70,yaw:22,aN:28,aF:18,lN:4,lF:4,ty:-20},
};
POSES.land={...POSE0,lean:-30,torso:-14,thN:22,shN:-90,thF:110,shF:-26,sash:-40,tw:.6};
/* 走りの脚：片脚の一周。0=着地 .13=体の下 .26=つま先が離れる .30=一番開く .385=宙でもう膝をたたんで前へ .50=反対の足が着地（膝がそろう）
   .76=膝を上げる（ももは70度まで） .93=前へ振り出す。左右で半周ずらして使う [位相, もも, すね, 足] */
const RUNK=[[.26,-46,-52,-72],[.295,-50,-70,-96],[.34,-43,-92,-108],[.385,-25,-108,-110],[.44,-1,-114,-104],[.50,23,-112,-96],[.56,42,-104,-86],[.62,56,-92,-70],[.68,65,-82,-55],[.76,70,-56,-30],[.82,67,-25,-4],[.88,56,4,9],[.93,45,9,8],[.97,37,1,-3],[1.0,30,-8,-10]];
const loopN=(K,p)=>{const n=K.length;p-=Math.floor(p);if(p<K[0][0])p+=1;let i=n-1;while(i>0&&K[i][0]>p)i--;const g=j=>{const q=((j%n)+n)%n,w=Math.floor(j/n);return[K[q][0]+w,K[q]]},a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),h=c[0]-b[0],u=(p-b[0])/h,u2=u*u,u3=u2*u,o=[];for(let k=1;k<K[0].length;k++){const m0=(c[1][k]-a[1][k])/(c[0]-a[0])*h,m1=(d[1][k]-b[1][k])/(d[0]-b[0])*h;o.push((2*u3-3*u2+1)*b[1][k]+(u3-2*u2+u)*m0+(-2*u3+3*u2)*c[1][k]+(u3-u2)*m1)}return o};
/* 走り跳び：脚を大きく開いた形（Sは刀を引いた腕） */
const JMP={leap:{thN:-60,shN:-80,ftN:-118,thF:110,shF:-18,ftF:-22,uaN:22,faN:146,aN:32,bN:12,uaF:-17,faF:86,aF:38,bF:17,lean:-30,torso:-9,head:6,ty:-20,pel:-9,lF:4,lN:5,toF:0,toN:0},
  dive:{thN:-20,shN:-104,ftN:-136,thF:72,shF:14,ftF:20,uaN:112,faN:184,aN:28,bN:8,uaF:44,faF:106,aF:16,bF:0,lean:-22,torso:-9,head:8,ty:-26,pel:-6,lF:5,lN:6,toF:0,toN:0},
  leapS:{},diveS:{}},JSW={leap:[234,4],dive:[236,0]};
/* 走りながら刀を持つ形：順手のまま右の肩口に立て、刃を後ろへ寝かせる（八相）。そのまま袈裟に斬り下ろせる。sw=刃の向き（180で真上、270で真後ろ） */
const RHOLD={ua:0,fa:126,a:32,b:12,sw:222,tl:0};
class Body3{
  constructor(ghost,B=BODY){const n=B.n;this.B=B;this.ghost=ghost;this.g=new THREE.Group();this.sp=new THREE.Group();this.yw=new THREE.Group();this.g.add(this.sp);this.sp.add(this.yw);
    this.u={t:{value:B.tex},ft:{value:B.face},zt:{value:B.zk},ex:{value:0},uReal:U.uReal,uFog:U.uFog,uSc:U.uSc,uKb:U.uKb,uS:U.uS,uNz:U.uNz,uHc:U.uHc,uCc:U.uCc,...IRO_U,fl:{value:0},op:{value:1},f10:{value:0},gc:{value:new THREE.Color(.72,.16,.17)},ink:{value:0},dis:{value:0},sd:{value:Math.random()},gl:{value:new THREE.Vector4(0,0,0,0)}};
    const mat=new THREE.ShaderMaterial({uniforms:this.u,defines:ghost?{GHOST:1}:B.face?{FACE:1}:{},vertexShader:`#include <common>
      #include <skinning_pars_vertex>
      varying vec2 v;varying vec3 vN,vW,vB;void main(){v=uv;vB=position;
      #include <skinbase_vertex>
      vec3 objectNormal=normal;
      #include <skinnormal_vertex>
      vec3 transformed=position;
      #include <skinning_vertex>
      vec4 w=modelMatrix*vec4(transformed,1.);vW=w.xyz;vN=mat3(modelMatrix)*objectNormal;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader:`precision highp float;varying vec2 v;varying vec3 vN,vW,vB;uniform sampler2D t,ft,zt,uNz;uniform vec3 uFog,uS,gc,uHc,uCc;uniform float fl,op,f10,uKb,ex,uReal,ink,dis,sd;uniform vec4 gl;${REAL_GLSL}${SHG}
      void main(){vec3 c=texture2D(t,v,-.8).rgb;
      #ifdef GHOST
      float l=dot(c,vec3(.33));gl_FragColor=vec4(mix(mix(vec3(.97,.90,.76),gc,op),gc*.55,smoothstep(.32,.12,l)*.35*op),.97);
      #else
      if(dis>0.){float n0=texture2D(uNz,vB.xy*1.1+sd).r*.6+texture2D(uNz,vB.xy*.4+sd).g*.4;if(n0*.8+.1-dis*1.05<0.)discard;}
      // 表情：顔の正面から、眉・目・口の板を貼る
      float iris=0.;
      #ifdef FACE
      vec2 q=vec2(.5567+vB.x*4.3986,.24828-(vB.y-1.78)*5.885);if(vB.z>-.02&&q.x>.004&&q.x<.996&&q.y>.004&&q.y<.996){vec4 e=texture2D(ft,(vec2(mod(ex,4.),floor(ex*.25+.01))+q)/vec2(4.,3.),-.6);float k=e.a*smoothstep(.016,.009,vB.z-texture2D(zt,q).r*.25);c=mix(c,e.rgb,k);iris=k*smoothstep(.30,.45,e.r-e.b)*smoothstep(.62,.30,e.b)*step(e.g,e.r*.80)*step(.02,.17-abs(q.y-.41))*step(.10,abs(q.x-.5));}
      #endif
      vec3 N=normalize(vN),V=normalize(cameraPosition-vW);vec3 a=toL(c);
      #ifndef FACE
      // 先代の体：頭巾の影と、額の赤い鉢巻
      {float m2=max(a.g,a.b),nt=1.-smoothstep(.018,.05,max(a.r,m2)-min(a.r,m2)-dot(a,vec3(.33))*.12);a*=mix(1.,mix(.55,.26,nt),smoothstep(1.60,1.70,vB.y));float hb=vB.y-1.868-vB.z*.22,bd=smoothstep(-.031,-.027,hb)*smoothstep(.031,.027,hb)*step(1.7,vB.y)*(1.-smoothstep(.10,.16,a.r));a=mix(a,vec3(.16,.012,.014)*(.55+.9*texture2D(uNz,vec2(atan(vB.x,vB.z)*.35,hb*5.)).r),bd);}
      #else
      // 身なりの色：赤い帯とすね当て、羽織
      float mx=max(a.g,a.b),red=smoothstep(.02,.06,a.r-mx)*(1.-smoothstep(.16,.26,a.g/max(a.r,.004)))*step(vB.y,1.6),coat=smoothstep(.40,.52,a.b/max(a.r,.01))*smoothstep(.035,.09,a.r)*smoothstep(1.66,1.60,vB.y);
      a=mix(a,toL(uHc)*(a.r/.42),red*step(.02,distance(uHc,vec3(.70,.24,.24))));a=mix(a,a*uCc,coat);
      a*=mix(vec3(1.),vec3(1.02,.92,.82),smoothstep(.42,.32,a.b/max(a.r,.01))*smoothstep(.30,.50,a.r)*step(.22,a.g/max(a.r,.01)));
      // 変身：羽織が墨に染まり、赤が燃える
      a=mix(a,mix(a,vec3(.030,.026,.032)*(a.r/.8+.35),coat),f10);a=mix(a,a*vec3(1.35,.8,.8),red*f10);
      #endif
      float ik=0.;if(ink>0.){float z=texture2D(uNz,vB.xy*.9+vB.z*.5+.13).r*.7+texture2D(uNz,vB.xy*2.3).g*.3;ik=clamp((ink*1.35-.18-z*.9)/.14,0.,1.);a=mix(a,vec3(.010,.006,.018)+a*.06,ik);}
      if(uReal<.5){float l=dot(N,normalize(vec3(.35,.75,.55)))*.5+.5;vec3 b=pow(clamp(a,0.,1.),vec3(1./2.2));b*=mix(.66,1.06,min(smoothstep(.43,.50,l),mix(.45,1.,shd(vW,N))));b*=1.+lit(vW,N)*.6;b+=pow(1.-max(dot(N,V),0.),4.)*.12*smoothstep(-.12,.10,dot(N,V));b+=iris*f10*vec3(.9,.1,.05)+ik*(pow(1.-max(dot(N,V),0.),2.5)*vec3(.34,.16,.72)+iris*vec3(1.6,.1,.05))+gl.rgb*gl.a*.3;gl_FragColor=vec4(mix(b,vec3(1.,.95,.86),fl),.97);return;}
      a*=mix(1.75,1.,smoothstep(.03,.16,dot(a,vec3(.3,.55,.15))));vec3 sk=toL(uFog);sk=mix(vec3(dot(sk,vec3(.33))),sk,.5/uKb)*uKb;float up=N.y*.5+.5;
      vec3 L1=normalize(vec3(.35,.75,.62));float sh=shd(vW,N),k=max(dot(N,L1),0.)*mix(.42,1.,sh),wr=max((dot(N,uS)+.35)/1.35,0.),fr=pow(1.-max(dot(N,V),0.),3.)*smoothstep(-.12,.10,dot(N,V));
      vec3 o=a*(lit(vW,N)*.9+sunC(uFog)*max(dot(N,uKl),0.)*sh*.22+sk*mix(.30,.80,up)+sk*k*.95+sunC(uFog)*wr*.16)+sunC(uFog)*fr*(.05+.22*wr)*.55;o+=iris*(a*.22+f10*vec3(1.6,.12,.05))+ik*(fr*vec3(.42,.14,1.0)*1.5+iris*vec3(3.2,.20,.08))+toL(gl.rgb)*gl.a*(.12+dot(a,vec3(.8)))*.8;
      gl_FragColor=vec4(mix(film(o),vec3(1.,.95,.86),fl),1.);
      #endif
      }`});this.mat=mat;
    const m=this.mesh=new THREE.SkinnedMesh(B.g,mat);m.frustumCulled=false;this.yw.add(m);this.b=B.J.map((j,i)=>{const b=new THREE.Bone(),p=B.par[i];b.position.copy(j);if(p>=0)b.position.sub(B.J[p]);return b});this.b.forEach((b,i)=>{const p=B.par[i];(p<0?m:this.b[p]).add(b)});
    if(B.face){const h=this.b[B.hd].position;h.y-=.034;h.z+=.008;this.b[B.nk].position.y-=.008}/* 首を詰めて、頭を肩に近づける */this.sk=new THREE.Skeleton(this.b,B.J.map(j=>new THREE.Matrix4().makeTranslation(-j.x,-j.y,-j.z)));m.bind(this.sk,new THREE.Matrix4());
    this.q=new Float32Array(n*4);this.W=B.J.map(()=>new THREE.Quaternion());this.X=B.J.map(()=>new THREE.Vector3());for(let i=0;i<n;i++)this.q[i*4+3]=1;this.y=B.J[0].y;this.yaw=30;this.spin=0;this.face=1;this.turn=1;
    this.knot=new THREE.Object3D();if(B.face){this.b[B.sp[0]].add(this.knot);this.knot.position.set(.03,1.225-B.J[B.sp[0]].y,-.105)}else{this.b[B.hd].add(this.knot);this.knot.position.set(0,(2-B.J[B.hd].y)*.52,-.11)}
    this.sh=new THREE.Object3D();this.b[B.sp[B.sp.length-1]].add(this.sh);this.sh.position.set(0,1.50-B.J[B.sp[B.sp.length-1]].y,-.13);
    const x=B.ix;this.L={N:[x.RightUpLeg,x.RightLeg,x.RightFoot,x.RightToeBase],F:[x.LeftUpLeg,x.LeftLeg,x.LeftFoot,x.LeftToeBase]};this.A={N:[x.RightShoulder,x.RightArm,x.RightForeArm,x.RightHand],F:[x.LeftShoulder,x.LeftArm,x.LeftForeArm,x.LeftHand]};
    const d=(a,b)=>Bw_.subVectors(B.J[b],B.J[a]).normalize().clone(),dn=new THREE.Vector3(0,-1,0),fix=(a,b)=>new THREE.Quaternion().setFromUnitVectors(d(a,b),dn);
    this.r0={};for(const s of['N','F']){const l=this.L[s],a=this.A[s];this.r0[s]={th:fix(l[0],l[1]),sh:fix(l[1],l[2]),ua:fix(a[1],a[2]),fa:fix(a[2],a[3])}}
    this.lt=B.J[x.RightUpLeg].distanceTo(B.J[x.RightLeg]);this.ls=B.J[x.RightLeg].distanceTo(B.J[x.RightFoot]);this.ha=B.J[x.RightFoot].y;const tb=x.RightToeBase!=null?B.J[x.RightToeBase]:null;this.th=tb?tb.y:.03;this.bl=tb?tb.z-B.J[x.RightFoot].z:.14;this.bh=this.ha-this.th;this.hy=B.J[0].y-B.J[x.RightUpLeg].y;this.kh=B.J[x.RightUpLeg].y/1.0078;this.cache={};this.tm=new Float32Array(n*4)}
  /* 角度 → 骨ごとの回転（outへ書く） */
  solve(P,out){const B=this.B,W=this.W,rx=(a,q)=>q.setFromAxisAngle(Bx_,-a*D2R),f=-(P.lean+P.torso),pel=(P.pel??clamp((P.thN-P.thF)*.07,-10,10))*D2R,tw=(P.ty??clamp((P.uaN-P.uaF)*.13,-20,20))*D2R;for(let i=0;i<B.n;i++)W[i].identity();
    const set=(i,pitch,yaw,roll=0)=>{if(i<0||i==null)return;W[i].setFromAxisAngle(Bx_,pitch*D2R).multiply(Bq_.setFromAxisAngle(By_,yaw)).multiply(Bq_.setFromAxisAngle(Bz_,roll))};
    const hp=-P.lean*.62;set(0,hp,pel);const n=B.sp.length;B.sp.forEach((i,k)=>set(i,lerp(hp,f,(k+1)/n),lerp(pel,tw,(k+1)/n)));/* アゴは常に引く：顔はいつも前下がり */const hd=clamp(-(P.lean*.2+P.head)+12,8,52);set(B.nk,lerp(f,hd,.45),tw*.5);set(B.hd,hd,tw*.1);
    for(const s of['N','F']){const sd=s==='N'?-1:1,l=this.L[s],a=this.A[s],r=this.r0[s],ab=(P['l'+s]??5)*D2R*sd,ar=(P['a'+s]??14)*D2R*sd;
      W[l[0]].copy(rx(P['th'+s],Bq_)).multiply(Bq2_.setFromAxisAngle(Bz_,ab)).multiply(r.th);W[l[1]].copy(rx(P['sh'+s],Bq_)).multiply(Bq2_.setFromAxisAngle(Bz_,ab*.5)).multiply(r.sh);rx(P['ft'+s]||0,W[l[2]]);if(l[3]!=null)rx((P['ft'+s]||0)+(P['to'+s]||0),W[l[3]]);
      W[a[0]].copy(W[B.sp[n-1]]);W[a[1]].copy(rx(P['ua'+s],Bq_)).multiply(Bq2_.setFromAxisAngle(Bz_,ar)).multiply(r.ua);W[a[2]].copy(rx(P['fa'+s],Bq_)).multiply(Bq2_.setFromAxisAngle(Bz_,P['b'+s]!=null?P['b'+s]*D2R*sd:ar*.35)).multiply(r.fa);W[a[3]].copy(W[a[2]])}
    for(let i=0;i<B.n;i++){const p=B.par[i];Bq_.copy(W[i]);if(p>=0)Bq_.premultiply(Bq2_.copy(W[p]).conjugate());Bq_.toArray(out,i*4)}return out}
  /* 骨の位置を出し、足裏の一番低いところを返す（腰を0とした高さ） */
  low(q){const B=this.B,W=this.W,X=this.X;for(let i=0;i<B.n;i++){const p=B.par[i];W[i].fromArray(q,i*4);if(p<0){X[i].set(0,0,0);continue}W[i].premultiply(W[p]);X[i].copy(B.J[i]).sub(B.J[p]).applyQuaternion(W[p]).add(X[p])}
    let m=9;for(const s of['N','F']){const l=this.L[s],h=B.J[l[2]].y,c=(i,x,y,z)=>{Bw_.set(x,y,z).applyQuaternion(W[i]).add(X[i]);if(Bw_.y<m)m=Bw_.y};c(l[2],0,-h,-.055);if(l[3]!=null){const t=B.J[l[3]].y;c(l[3],0,-t,0);c(l[3],0,-t,.09)}}return m}
  target(name){const jp=JMP[name],k=jp&&this.hold>.4?name+'S':name;let c=this.cache[k];if(!c){const q=new Float32Array(this.B.n*4);if(jp){this.solve(jp,q);return this.cache[k]={q,yaw:20,low:0}}const P={...(POSES[name]||POSE0),...(P3[name]||{})};c=this.cache[k]={q:this.solve(P,q),yaw:P.yaw??12};c.low=-this.low(c.q)}return c}
  /* 走り：ph=位相(0〜1) stride=一周で進む距離 ac=走り出しの強さ。腕は蹴り出しで一番大きく振れ、接地中はつま先の付け根を地面の同じ場所に固定する */
  runT(ph,o,stride,ac=0){stride=stride||3.6;const P=this.rp||(this.rp={}),D=this.D=clamp(.936/stride,.20,.26),SH=.29,wk=l=>l<D?l/D*.26:.26+(l-D)/(1-D)*.74,K=clamp(stride/3.6,.45,1.12),A=lerp(.62,1,clamp((K-.45)/.55));
    for(const[S,d]of[['N',0],['F',.5]]){let l=ph+d;l-=Math.floor(l);const k=loopN(RUNK,wk(l));P['th'+S]=8+(k[0]-8)*A;P['sh'+S]=-34+(k[1]+34)*A;P['ft'+S]=k[2]*A;
      const q=ph-d-SH,u=Math.cos(TAU*q)+.10*Math.sin(2*TAU*q),e=Math.cos(TAU*(q-.065));P['ua'+S]=-29+52*A*u;P['fa'+S]=P['ua'+S]+86+(e>0?20:32)*A*e;P['a'+S]=13-9*u+13*Math.exp(-(u+.3)*(u+.3)*7);P['b'+S]=2-15*Math.max(0,u)}
    if(this.hold>0&&o===this.tm){const h=this.hold,q=Math.cos(TAU*(ph-SH));const r=RHOLD;P.uaN=lerp(P.uaN,r.ua+6*q,h);P.faN=lerp(P.faN,r.fa+5*q,h);P.aN=lerp(P.aN,r.a,h);P.bN=lerp(P.bN,r.b,h)}
    const c2=Math.cos(2*TAU*(ph-(D+.5)/2)),c1=Math.cos(TAU*(ph-SH));P.lean=-19-1.2*c2-9*ac;P.torso=-3+1.2*c2-3*ac;P.head=2;P.yaw=8;P.ty=25*A*c1;P.pel=-12*A*Math.cos(TAU*(ph-SH+.02));P.lN=P.lF=3;P.toN=P.toF=0;P.hy=(.890+.034*A*c2-.03*ac)*this.kh+this.hy;
    const T1=this.lt,S1=this.ls,hip=P.hy-this.hy,BL=this.bl,BH=this.bh,TH=this.th;
    for(const[S,d]of[['N',0],['F',.5]]){let l=ph+d;l-=Math.floor(l);if(l>.65)l-=1;const w=sstep(-.04,.0,l)*(1-sstep(D-.01,D+.10,l));let ft=P['ft'+S];if(w>0){const z=l*.26/D,g=z<.12?lerp(-14,0,sstep(0,.05,z)):lerp(0,-74,sstep(.10,.275,z));ft=lerp(ft,g,w);P['ft'+S]=ft;P['to'+S]=-ft*w}
      const a=P['th'+S]*D2R,b=P['sh'+S]*D2R,f=ft*D2R,cl=this.ha*Math.cos(f)+Math.max(0,-Math.sin(f))*(BL+.05);let x=Math.sin(a)*T1+Math.sin(b)*S1,y=hip-Math.cos(a)*T1-Math.cos(b)*S1;const x0=x,y0=y;
      if(w>0){const bx=(.13+BL*.6)*lerp(1,K,.6)-stride*l;x=lerp(x,bx-(BL*Math.cos(f)+BH*Math.sin(f)),w);y=lerp(y,TH-(BL*Math.sin(f)-BH*Math.cos(f)),w)}if(y<cl&&w<1)y=lerp(cl,y,w);
      if(x!==x0||y!==y0){const dy=y-hip,m=clamp(Math.hypot(x,dy),.15,T1+S1-.004),bb=Math.atan2(x,-dy),kk=Math.acos(clamp((T1*T1+m*m-S1*S1)/(2*T1*m),-1,1)),th=bb+kk;P['th'+S]=th/D2R;P['sh'+S]=Math.atan2(Math.sin(bb)*m-Math.sin(th)*T1,Math.cos(bb)*m-Math.cos(th)*T1)/D2R}}
    this.solve(P,o);return P}
  clip(name,t,o){const c=this.B.clips[name],n=this.B.n*4,x=clamp(t/c.T)*(c.n-1),i=Math.min(c.n-2,Math.floor(x)),u=x-i,a=i*n,b=a+n;for(let k=0;k<n;k++)o[k]=c.q[a+k]*(1-u)+c.q[b+k]*u;return lerp(c.h[i*3+1],c.h[i*3+4],u)}
  static mix(a,b,k){for(let i=0;i<a.length;i+=4){const d=a[i]*b[i]+a[i+1]*b[i+1]+a[i+2]*b[i+2]+a[i+3]*b[i+3]<0?-1:1;let x=a[i]+(b[i]*d-a[i])*k,y=a[i+1]+(b[i+1]*d-a[i+1])*k,z=a[i+2]+(b[i+2]*d-a[i+2])*k,w=a[i+3]+(b[i+3]*d-a[i+3])*k;const l=1/(Math.hypot(x,y,z,w)||1);a[i]=x*l;a[i+1]=y*l;a[i+2]=z*l;a[i+3]=w*l}}
  /* st={name,k,run:位相|null,rb,ground,spin,face} */
  step(dt,st){let yT,hT,q=this.tm;const k=1-Math.exp(-st.k*dt);
    if(st.run!=null){const P=this.runT(st.run,q,st.stride,st.ac||0);yT=P.yaw;hT=P.hy;const r=st.rb>=1?1:1-Math.exp(-(14+st.rb*st.rb*500)*dt);Body3.mix(this.q,q,r);this.y=lerp(this.y,hT,r);this.yaw=lerp(this.yaw,yT,r)}
    else{const c=this.target(st.name);Body3.mix(this.q,c.q,k);this.yaw=lerp(this.yaw,c.yaw,k);const m=-this.low(this.q);this.y=st.ground?lerp(this.y,m,1-Math.exp(-40*dt)):lerp(this.y,lerp(m,this.B.J[0].y*.98,.45),1-Math.exp(-18*dt));if(st.ground&&this.y<m)this.y=m}
    this.turn=clamp(this.turn+(st.face>0?1:-1)*dt*11,-1,1);this.spin=st.spin}
  snap(){return{q:(this.qo||this.q).slice(),y:this.y,yaw:this.yaw,turn:this.turn,spin:this.spin}}
  load(s){this.q.set(s.q);this.y=s.y;this.yaw=s.yaw;this.turn=s.turn;this.spin=s.spin}
  write(){const q=this.qo||this.q;for(let i=0;i<this.B.n;i++)this.b[i].quaternion.fromArray(q,i*4);const t=this.turn||.001,f=t<0?-1:1,c=this.y+.18;this.g.scale.x=f;this.yw.rotation.y=lerp(0,90-this.yaw,Math.sin(Math.abs(t)*Math.PI/2))*D2R;this.sp.position.y=c;this.sp.rotation.z=this.spin;this.yw.position.y=this.y-this.B.J[0].y-c}
}

/* 変身後のマント：肩から後ろへ流れる厚手の布。帯と同じ揺れ方をする */
class Cape extends Ribbon{
  constructor(){super(13,1.42,.27,.7,.15,.36);const n=this.n,W=this.W=7,g=this.geo;this.pos=new Float32Array((n+1)*W*3);const uv=new Float32Array((n+1)*W*2),ix=[];for(let i=0;i<=n;i++)for(let j=0;j<W;j++){uv[(i*W+j)*2]=j/(W-1);uv[(i*W+j)*2+1]=i/n;if(i<n&&j<W-1){const a=i*W+j;ix.push(a,a+1,a+W,a+1,a+W+1,a+W)}}g.deleteAttribute('s');g.setAttribute('position',new THREE.BufferAttribute(this.pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(ix);
    this.mesh.material=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{uNz:U.uNz,uFog:U.uFog,uSc:U.uSc,uKb:U.uKb,uS:U.uS,uCc:U.uCc},vertexShader:'varying vec2 v;varying vec3 w;void main(){v=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader:`precision highp float;varying vec2 v;varying vec3 w;uniform sampler2D uNz;uniform vec3 uFog,uS,uCc;uniform float uKb;${REAL_GLSL}void main(){float e=texture2D(uNz,vec2(v.x*1.7,v.y*.35+.2)).r;if(v.y>.80+.24*e||abs(v.x-.5)>.5-.05*texture2D(uNz,vec2(.3,v.y*1.4)).g*v.y)discard;
        vec3 N=normalize(cross(dFdx(w),dFdy(w)));float f=texture2D(uNz,vec2(v.x*1.15+v.y*.12,v.y*.22)).r,c=texture2D(uNz,v*vec2(9.,14.)).g;if(N.y<0.)N=-N;vec3 sk=toL(uFog);sk=mix(vec3(dot(sk,vec3(.33))),sk,.5/uKb)*uKb;vec3 a=uCc*vec3(.030,.029,.032)*(.45+1.1*f)*(.75+.5*c);a=mix(a,vec3(.085,.008,.010),smoothstep(.955,.975,max(1.-v.x,v.x))*.9);gl_FragColor=vec4(film(a*(sk*(.55+.65*N.y)+sunC(uFog)*(.05+.10*f))),1.);}`,extensions:{derivatives:true}})}
  draw(ox,oy,z){const P=this.p,n=this.n,W=this.W,t=this.t||0;for(let i=0;i<=n;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(n,i+1)];let nx=-(b.y-a.y),ny=b.x-a.x;const l=Math.hypot(nx,ny)||1,u=i/n,s=ny<0?-1:1;nx*=s/l;ny*=s/l;const w=this.w*(.62+.62*u)*(.86+.14*Math.sin(u*5-t*3)),x=P[i].x-ox,y=P[i].y-oy;
      for(let j=0;j<W;j++){const k=j/(W-1)*2-1,fold=Math.sin(k*5.2+u*3.4-t*3.4)*.055*(.3+u);this.pos.set([x+nx*w*k*.72,y+ny*w*k*.72,z+k*.24*(1-.25*u)+fold],(i*W+j)*3)}}this.geo.attributes.position.needsUpdate=true}
}
