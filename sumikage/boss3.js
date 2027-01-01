'use strict';
/* ===== ボス戦のボスだけ、Meshyで作った3Dの体に替える =====
   動きは今までの人形の骨をそのまま使う。骨は絵の面（x,y）の中で回り、奥行き（z）は体の厚みとして残る。
   読み込みが間に合わない時と「絵巻」のときは、今までどおり絵で出る */
const B3={D:{},P:{},
  /* β=絵の中で体がどちらを向いているか。0=真横（左）、90=こちら向き */
  F:{guren:52,kogane:54,mikoshi:56,warai:60,shion:47,byakuya:44,gensai:58,rokuhi:90,mu:76,rikishi:47,kasa:38,deku:46,karasu:50,kunoichi:48},NB:28};
/* 届いている3Dの体（ほかは絵のまま） */
B3.HAS=['guren','kogane','mikoshi','warai','shion','byakuya','gensai','rokuhi','mu','rikishi','kasa','deku','karasu','kunoichi'];
B3.load=n=>B3.P[n]||(B3.P[n]=new Promise((ok,ng)=>{if(!B3.HAS.includes(n))return ng(0);const s=document.createElement('script');s.addEventListener('load',()=>s.remove());s.src='m_'+n+'.js';s.onerror=()=>ng(new Error('m_'+n));s.onload=()=>{const S=window.M3D&&M3D[n];if(!S)return ng(new Error('m_'+n));s.remove();
  const raw=t=>{const b=atob(t),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer},q=new Uint16Array(raw(S.p)),p=new Float32Array(S.nv*3);for(let i=0;i<p.length;i++){const k=i%3;p[i]=S.mn[k]+q[i]/65535*(S.mx[k]-S.mn[k])}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(raw(S.uv)),2,true));g.setAttribute('bi',new THREE.BufferAttribute(new Uint8Array(raw(S.bi)),4));g.setAttribute('bw',new THREE.BufferAttribute(new Uint8Array(raw(S.bw)),4,true));g.setIndex(new THREE.BufferAttribute(new Uint16Array(raw(S.i)),1));
  const tx=src=>new Promise((r,j)=>{const t=new THREE.Texture(),im=new Image();t.flipY=false;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;im.onload=()=>{t.image=im;t.needsUpdate=true;r(t)};im.onerror=j;im.src=src});
  Promise.all([tx(S.t),tx(S.n),tx(S.m)]).then(([t,nm,mr])=>{const D=B3.D[n]={g,t,nm,mr,nb:S.nb,mn:S.mn,mx:S.mx};delete M3D[n];ok(D)},ng)};document.head.append(s)}).catch(e=>{delete B3.P[n];if(e)console.warn('3Dのボスを読み込めません',e.message);return null}));
B3.drop=keep=>{for(const n in B3.D)if(!keep.includes(n)){const D=B3.D[n];D.g.dispose();D.t.dispose();D.nm.dispose();D.mr.dispose();delete B3.D[n];delete B3.P[n]}};
B3.VS=`attribute vec4 bi,bw;uniform vec4 bR[${B3.NB*3}];uniform float cbn;varying vec2 v;varying vec3 w,rA,rB,rC;varying float hy,cb;
void main(){v=uv;cb=dot(bw,step(abs(bi-vec4(cbn)),vec4(.5)));vec4 h=vec4(position,1.),A=vec4(0.),B=vec4(0.),C=vec4(0.);int b;
b=int(bi.x+.5)*3;A+=bw.x*bR[b];B+=bw.x*bR[b+1];C+=bw.x*bR[b+2];b=int(bi.y+.5)*3;A+=bw.y*bR[b];B+=bw.y*bR[b+1];C+=bw.y*bR[b+2];
b=int(bi.z+.5)*3;A+=bw.z*bR[b];B+=bw.z*bR[b+1];C+=bw.z*bR[b+2];b=int(bi.w+.5)*3;A+=bw.w*bR[b];B+=bw.w*bR[b+1];C+=bw.w*bR[b+2];
rA=A.xyz;rB=B.xyz;rC=C.xyz;vec4 p=modelMatrix*vec4(dot(A,h),dot(B,h),dot(C,h),1.);w=p.xyz;hy=p.y;gl_Position=projectionMatrix*viewMatrix*p;}`;
B3.FS=`precision highp float;varying vec2 v;varying vec3 w,rA,rB,rC;varying float hy,cb;uniform vec4 cg;uniform mat4 modelMatrix;uniform sampler2D t,nm,mr,uNz;uniform vec3 uFog,uS;uniform vec4 gh,gl;uniform float fl,dis,sd,uKb,wl,uReal;${REAL_GLSL}${SHG}
void main(){vec3 c=texture2D(t,v,-.7).rgb;
  float e=0.;if(dis>0.){float n0=texture2D(uNz,v*5.3+sd).r*.6+texture2D(uNz,v*1.9+sd).g*.4,k=n0*.8+.1-dis*1.05;if(k<0.)discard;e=smoothstep(.10,.03,k);}
  if(gh.a>0.){float q=texture2D(uNz,gl_FragCoord.xy*.031).r;if(q>gh.a)discard;float l=dot(c,vec3(.33));gl_FragColor=vec4(mix(mix(gh.rgb*(.55+l*.9),cg.rgb*(.7+.5*l),clamp(cg.a*smoothstep(.3,.8,cb),0.,.95)),vec3(1.,.95,.86),fl),.97);return;}
  vec3 n=texture2D(nm,v,-.5).rgb*2.-1.;vec3 N=normalize(mat3(modelMatrix)*vec3(dot(rA,n),dot(rB,n),dot(rC,n))),V=normalize(cameraPosition-w),a=toL(c);float dv=dot(N,V);if(dv<0.)N=normalize(N-2.*dv*V);
  // 絵巻：二段の影と、墨の縁
  if(uReal<.5){float l=dot(N,normalize(vec3(.35,.75,.55)))*.5+.5,nv=max(dot(N,V),0.);vec3 b=clamp(c,0.,1.);b=mix(b,sqrt(b),.30*smoothstep(.35,.05,dot(c,vec3(.33))));b*=mix(.66,1.08,min(smoothstep(.43,.50,l),mix(.45,1.,shd(w,N))));b*=1.+lit(w,N)*.6;b+=pow(1.-nv,4.)*.10+gl.rgb*gl.a*.3+cg.rgb*cg.a*smoothstep(.3,.8,cb)*(.55+.9*pow(1.-nv,1.5));b=mix(b,vec3(.05,.03,.04)+vec3(.5,.05,.05)*step(.55,e)*step(e,.8),e);gl_FragColor=vec4(mix(b,vec3(1.,.95,.86),fl),.97);return;}
  a=mix(vec3(dot(a,vec3(.3,.55,.15))),a,.9);
  a*=mix(1.6,1.,smoothstep(.02,.14,dot(a,vec3(.3,.55,.15))));vec2 s=texture2D(mr,v).rg;float M=s.r,G2=clamp(s.g,.12,1.);
  vec3 sk=toL(uFog);sk=mix(vec3(dot(sk,vec3(.33))),sk,.5/uKb)*uKb;sk=mix(sk,vec3(.80,.79,.77),wl);float up=N.y*.5+.5;vec3 L1=normalize(vec3(.35,.75,.62));float s0=shd(w,N),k=max(dot(N,L1),0.)*mix(.42,1.,s0),wr=max((dot(N,uS)+.35)/1.35,0.),nv=max(dot(N,V),0.),fr=pow(1.-nv,3.);
  vec3 o=a*(1.-.55*M)*(lit(w,N)*.9+sunC(uFog)*max(dot(N,uKl),0.)*s0*.24+sk*mix(.40,.88,up)+sk*k*1.12+sunC(uFog)*wr*.17);
  // 金具のつや
  vec3 R=reflect(-V,N),F0=mix(vec3(.035),a*1.25,M);float sh=mix(60.,7.,G2),s1=pow(max(dot(N,normalize(L1+V)),0.),sh)*mix(1.7,.35,G2),ev=smoothstep(-.5,.8,R.y);o+=F0*(sk*(s1*2.2+ev*mix(.9,.35,G2))+sunC(uFog)*pow(max(dot(N,normalize(uS+V)),0.),sh)*.6);
  o+=sunC(uFog)*fr*(.05+.24*wr)*.55;o+=toL(gl.rgb)*gl.a*(.12+dot(a,vec3(.8)))*.8;o=mix(o,vec3(.02,.012,.016)+vec3(.5,.03,.03)*step(.55,e)*step(e,.8),e);
  {float k2=cg.a*smoothstep(.3,.8,cb);vec3 fo=film(o);fo=mix(fo,cg.rgb*(.55+.75*pow(1.-nv,1.3))+vec3(.5)*pow(1.-nv,4.),clamp(k2,0.,.92));gl_FragColor=vec4(mix(fo,vec3(1.,.95,.86),fl),1.);}}`;
/* 人形に3Dの体をつなぐ */
B3.wear=(pu,n)=>{const D=B3.D[n];if(!D||pu.m3)return;pu.r3=new Rig3(n,D);const u={...pu.u,...IRO_U,t:{value:D.t},nm:{value:D.nm},mr:{value:D.mr},bR:{value:pu.r3.R},cg:pu.cg||(pu.cg={value:new THREE.Vector4(.30,.62,1.25,0)}),cbn:{value:n==='guren'?pu.r3.nb:-9}};
  const m=pu.m3=new THREE.Mesh(D.g,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:u,vertexShader:B3.VS,fragmentShader:B3.FS}));m.frustumCulled=false;m.scale.setScalar(pu.U);{const s=new THREE.Mesh(D.g,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{bR:u.bR,cbn:u.cbn,dis:u.dis,gh:u.gh},vertexShader:B3.VS,fragmentShader:'precision mediump float;uniform float dis;uniform vec4 gh;void main(){if(gh.a>0.||dis>.45)discard;gl_FragColor=vec4(1.);}'}));s.layers.set(2);s.frustumCulled=false;s.userData.nc=1;m.add(s)}pu.m3n=n;pu.g.add(m)};
B3.on=()=>AR.on;
/* いま3Dの体で戦っているか */
B3.is=b=>!!(b&&b.pu.m3&&B3.on());
/* 毎コマ：体を a の向きへ回し、関節を動かす。v は振り向く速さ、o は {b:ボス} */
B3.tick=(pu,n,a,dt,v,o={})=>{if(!pu.m3&&B3.on()){B3.wear(pu,n);if(!pu.m3&&!B3.P[n]&&B3.HAS.includes(n)&&!(B3.rt>G.rt)){B3.rt=G.rt+2;B3.load(n)}}const m=pu.m3;if(!m)return false;const on=B3.on();m.visible=on;pu.mesh.visible=!on;if(!on)return false;
  pu.yw=pu.yw==null?a:pu.yw+wrapA(a-pu.yw)*(1-Math.exp(-v*dt));pu.g.scale.x=1;pu.r3.step(pu,dt,o);m.rotation.y=pu.yw-pu.g.rotation.y+(pu.r3.sp?pu.r3.sp.x*D2R:0);return true};
/* --- 3Dの構え：p 姿勢、k そこへ移る速さ、c 金棒の角度 --- */
B3.K={guren:{
  roar:{k:12,c:14,p:{to:-20,hd:-26,y:10,aF:-62,eF:-18,aF_y:-20,aB:-34,aB_y:46,aB_r:-24,eB:-30,t1:-10}},
  dizzy:{k:7,c:232,p:{to:20,hd:14,y:-56,aF:-10,eF:34,aB:10,aB_r:-6,eB:14}},
  sweepA:{k:9,c:-24,p:{to:12,to_y:-60,hy:-16,x:20,y:-46,aF:22,eF:40,aF_y:-24,cl_y:108,aB:-66,aB_y:-16,eB:-24,hd:-6}},
  sweepB:{k:26,c:-26,p:{to:20,to_y:56,hy:18,x:-52,y:-58,aF:14,eF:62,aF_y:20,cl_y:196,aB:52,aB_y:26,eB:10,hd:-8,fFx:-26}},
  sweepC:{k:9,c:-20,p:{to:10,to_y:68,hy:24,x:-40,y:-40,aF:6,eF:50,aF_y:26,cl_y:222,aB:70,aB_y:30,eB:6,hd:-4,fFx:-26}},
  slamC:{k:7,c:203,p:{to:24,to_y:8,x:-48,y:-60,aF:-8,eF:62,aB:22,aB_y:34,eB:-14,hd:-30,fFx:-52}},
  slamA:{k:9,c:18,p:{to:-24,to_y:-16,x:26,y:14,aF:-104,eF:-22,aB:-84,aB_y:-10,eB:-16,hd:14,fFy:34,fFx:-20}},
  slamB:{k:40,c:206,p:{to:40,to_y:16,x:-64,y:-84,aF:-14,eF:74,aB:44,aB_y:30,hd:-26,fFx:-52}},
  rec:{k:11,c:84,p:{to:-6,to_y:-34,hy:-10,y:-10,aF:-34,aF_y:-20,cl_y:-46,aB:-20}},
  leapA:{k:11,c:-8,p:{to:30,y:-104,aB:54,aB_y:26,hd:-24,aF:16}},
  leapB:{k:13,c:22,p:{to:-20,aF:-108,eF:-20,aB:-70,aB_y:34,aB_r:-20,eB:-20,fFy:92,fFx:-30,fBy:120,fBx:-20,hd:12}},
  leapC:{k:24,c:206,p:{to:34,aF:-30,eF:70,aB:30,aB_y:40,fFy:20,fBy:30,hd:-18}},
  chargeA:{k:9,c:-30,p:{to:36,y:-66,x:40,aF:34,eF:26,aB:-50,aB_y:20,eB:-30,hd:-30,fBx:34}},
  chargeB:{k:18,c:-32,p:{to:44,y:-44,x:-20,aF:44,eF:22,aB:-30,aB_y:24,eB:-20,hd:-34}},
  fireA:{k:12,c:0,p:{to:-6,to_y:-34,y:-20,x:14,aB:-30,aB_y:-6,eB:-58,hd:4}},
  fireB:{k:34,c:0,p:{to:16,to_y:42,y:-34,x:-26,aB:-86,aB_y:-34,eB:-8,hd:0,fBx:0}}},
 kogane:{roar:{k:8,p:{to:-10,hd:-8,y:12,to_y:-20,aF:-64,aB:-20,s1:14,s2:10}},dizzy:{k:7,p:{to:22,hd:16,y:-40,aF:34,aB:26,s1:-40,s2:-34,s3:-20}}},
 mikoshi:{roar:{k:9,p:{to:-14,aR:-80,aL:-80,eR:-30,eL:-30,y:8}},dizzy:{k:7,p:{to:20,y:-90,aR:30,aL:30,eR:20,eL:20}}},
 warai:{roar:{k:8,p:{to:-20,hd:-20,y:30,aR:-60,aL:-50,aR_y:-50,aL_y:50}},dizzy:{k:7,p:{to:30,hd:20,y:-60,aR:36,aL:36}}},
 shion:{roar:{k:9,p:{to:8,hd:4,y:-30,aR:-10,aL:-10}},dizzy:{k:7,p:{to:30,hd:16,y:-78,aR:40,eR:40,aL:30,eL:40}}},
 byakuya:{roar:{k:8,p:{to:-4,y:4,w:-60,wy:70,wx:-10,w_y:-20}},dizzy:{k:7,p:{to:28,hd:16,y:-86,w:52,wx:-56,wy:6}}},
 gensai:{roar:{k:8,p:{to:-4,to_y:-20,aR:-30,aL:-70,y:-10}},dizzy:{k:7,p:{to:28,hd:16,y:-130,aR:40,eR:40,aL:10}}},
 rokuhi:{roar:{k:8,p:RW},dizzy:{k:7,p:{to:26,hd:14,y:-130,u1:40,v1:-40,m1:30,n1:-30,aF:20,aB:-20,u1_y:30,v1_y:-30}}},
 mu:{roar:{k:7,p:{to:-14,hd:-16,y:44,aR_r:-70,aL_r:66}},dizzy:{k:7,p:{to:28,hd:20,y:-60,aR_r:16,aL_r:-16}}}};
/* 紅蓮丸の金棒：握った手を中心に、体のひねりと一緒に回る。ca＝0で肩に担ぎ、180で正面へ伸びる */
const CLUB3=(r,I,W)=>{const x=n=>r.C[n]?r.C[n].x:0,h=r.B[r.ix.eF],g=r.gp||(r.gp=V3(90-r.S.gx,r.S.gy-130,h.e.z)),q=r.cq;r.at(h,g,r.cp);q.setFromAxisAngle(r.u,(x('hy')+x('to_y')*.9+x('cl_y')+r.k.y+r.s2*14*W)*D2R).multiply(_q1.setFromAxisAngle(r.l,(x('ca')+x('cl')+Math.sin(r.bt-1.1)*2.4*I+r.k.p*.8-r.k.h*.5)*D2R));r.put(r.nb,q,r.cp,g)};
/* 章を開いたら、その章のボスを裏で読んでおく。2体目からは順番に */
B3.want=async()=>{if(G.md){await B3.load(G.md);return}for(const n of chap().boss)await B3.load(n)};
/* まだ届いていなければ、幕の間だけ少し待つ */
B3.ready=async(n,t)=>{if(!B3.HAS.includes(n)&&!PU3[n])return;const e=performance.now()+t;let k=0;const m=setTimeout(()=>{const c=$('cut2');if(c&&$('cur').classList.contains('on')&&!c.textContent)c.textContent=(NAME[n]||'')+'を呼んでいる……'},1500);
  /* 失敗したら、少し待って読み直す */
  while(performance.now()<e){const r=await Promise.race([B3.load(n),new Promise(r=>setTimeout(()=>r('t'),Math.max(0,e-performance.now())))]);if(r)break;k++;await new Promise(r=>setTimeout(r,500*k))}clearTimeout(m)};
