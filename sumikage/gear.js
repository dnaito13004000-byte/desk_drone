'use strict';
/* ===== 刀と具足：強くなるほど増えていく、忍者の身につける物 ===== */
/* 位（0並 1良 2業物 3妖）ごとの刀の色 */
const KAT=[
  {len:.96,w:.062,st:[.50,.52,.56],ed:[.80,.83,.87],gl:[0,0,0],h1:0x2b2428,h2:0x6a5648,ts:0x6b625a,sy:0x2a2327,bd:0x4a3f3c,tr:'steel'},
  {len:1.04,w:.066,st:[.36,.45,.58],ed:[.82,.93,1.],gl:[.10,.22,.45],h1:0x1e3352,h2:0xb9c4d2,ts:0x8d99a8,sy:0x1c2a42,bd:0x8d99a8,tr:'moon'},
  {len:1.12,w:.070,st:[.48,.43,.36],ed:[1.,.93,.72],gl:[.62,.40,.08],h1:0x3a1c14,h2:0xc2963e,ts:0xc2903a,sy:0x231716,bd:0xb98a38,tr:'gold'},
  {len:1.20,w:.078,st:[.055,.03,.05],ed:[.95,.16,.16],gl:[1.25,.06,.10],h1:0x120d12,h2:0xa81c26,ts:0x2a1418,sy:0x140e12,bd:0x7c161e,tr:'crim'}];
/* 段位ごとの具足の色 */
const ARM=[null,{p:0x5d626b,t:0x9aa0a8,c:0x8a2a2c},{p:0x201d23,t:0xa87c34,c:0xa8282c},{p:0x141116,t:0xc6963c,c:0xb8242a}];
/* aid を材質として使う：0=布・革 .3=漆 .6=鉄や金 1=光る */
const GEARM=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{uReal:U.uReal,uFog:U.uFog,uSc:U.uSc,uKb:U.uKb,uS:U.uS,uNz:U.uNz,uT:U.uT,...IRO_U,fl:{value:0}},
  vertexShader:'attribute vec3 col;attribute float aid;varying vec3 c,N0,w,o;varying float m;void main(){c=col;m=aid;o=position;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;N0=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:`precision highp float;varying vec3 c,N0,w,o;varying float m;uniform sampler2D uNz;uniform vec3 uFog,uS;uniform float uKb,uReal,uT,fl;${REAL_GLSL}${SHG}
  void main(){vec3 N=normalize(N0),V=normalize(cameraPosition-w);if(dot(N,V)<0.)N=-N;float n=texture2D(uNz,o.xy*3.1+o.z*2.).r;float mt=step(.45,m)*step(m,.9),lq=step(.15,m)*step(m,.45),gw=step(.9,m);
  /* 品の絵：丸み・つや・縁の照り返しまで付ける */
  if(uReal<-.5){vec3 L=normalize(vec3(-.42,.72,.56));float l=dot(N,L)*.5+.5,z=abs(N.z);vec3 q=c*mix(vec3(.40,.34,.46),vec3(1.07,1.04,.99),smoothstep(.16,.90,l))*(.88+.24*n);q+=c*smoothstep(.62,.68,l)*.10;float h=max(dot(N,normalize(L+vec3(0.,0.,1.))),0.);q+=pow(h,mix(30.,60.,lq))*(mt*.62+lq*.55+.12)*mix(vec3(1.),c+.35,mt*.5);q+=mt*smoothstep(.02,.16,N.y-.12+n*.1)*smoothstep(.62,.30,N.y)*.13;q+=pow(1.-z,2.6)*vec3(.26,.30,.40)*(.35+.65*step(0.,-N.x+.3))*(.5+.5*mt);q=mix(q,mix(c*1.30+.06,vec3(1.,.98,.86),smoothstep(.45,1.,z*z)*.45),gw);gl_FragColor=vec4(q,.97);return;}
  if(uReal<.5){float l=dot(N,normalize(vec3(.35,.75,.55)))*.5+.5;vec3 q=c*mix(.62,1.08,min(smoothstep(.44,.5,l),mix(.4,1.,shd(w,N))))*(.93+.16*n)*(1.+lit(w,N)*.6);q+=smoothstep(.90,.93,l)*(mt+lq*.6)*.28;q=mix(q,c*1.35+.08,gw);gl_FragColor=vec4(mix(q,vec3(1.,.95,.86),fl),.97);return;}
  vec3 a=toL(c)*(.78+.5*n);vec3 sk=toL(uFog);sk=mix(vec3(dot(sk,vec3(.33))),sk,.5/uKb)*uKb;float up=N.y*.5+.5;vec3 L1=normalize(vec3(.35,.75,.62)),H=normalize(L1+V),R0=reflect(-V,N);
  float s0=shd(w,N),k=max(dot(N,L1),0.)*mix(.42,1.,s0),wr=max((dot(N,uS)+.35)/1.35,0.),fr=pow(1.-max(dot(N,V),0.),3.);
  float sp=pow(max(dot(N,H),0.),mix(18.,70.,lq))*(mt*1.3+lq*1.1+.06);float env=smoothstep(-.15,.55,R0.y)*.75+.25*smoothstep(.55,.6,R0.y+n*.12);
  vec3 q=a*(lit(w,N)*.9+sunC(uFog)*max(dot(N,uKl),0.)*s0*.20+sk*mix(.31,.84,up)+sk*k*.95+sunC(uFog)*wr*.18);q+=mix(vec3(dot(a,vec3(.33))),a,.85)*env*mt*sk*1.5+sk*env*lq*.055;q+=sk*sp*mix(vec3(1.),a*3.+.25,mt)*.9;q+=sunC(uFog)*fr*(.05+.24*wr)*.55;
  q+=gw*a*(1.7+.7*sin(uT*4.+o.y*9.));gl_FragColor=vec4(mix(film(q),vec3(1.,.95,.86),fl),1.);}`});
/* 刃：波紋が光り、位が上がるほど強く輝く。v.x=峰→刃, v.y=根元→切先 */
function bladeMat(r){const K=KAT[r];return new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{uReal:U.uReal,uFog:U.uFog,uSc:U.uSc,uKb:U.uKb,uNz:U.uNz,uT:U.uT,uS:U.uS,st:{value:new THREE.Vector3(...K.st)},ed:{value:new THREE.Vector3(...K.ed)},gl:{value:new THREE.Vector3(...K.gl)},el:{value:new THREE.Vector4(0,0,0,0)},hot:{value:0}},
  vertexShader:'varying vec2 v;varying vec3 N0,w;void main(){v=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;N0=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:`precision highp float;varying vec2 v;varying vec3 N0,w;uniform sampler2D uNz;uniform vec3 st,ed,gl,uFog,uS;uniform vec4 el;uniform float uReal,uKb,uT,hot;${REAL_GLSL}
  void main(){vec3 N=normalize(N0),V=normalize(cameraPosition-w);if(dot(N,V)<0.)N=-N;float wv=.60+.13*sin(v.y*34.)+.10*(texture2D(uNz,vec2(v.y*2.2,.3)).r-.5);float h=smoothstep(wv-.03,wv+.05,v.x);float sh=smoothstep(.03,.0,abs(v.y-fract(uT*.33)*1.5+.2+v.x*.05));
  float gs=max(gl.r,max(gl.g,gl.b));vec3 eg=mix(gl,el.rgb,el.a);float vein=smoothstep(.56,.64,texture2D(uNz,vec2(v.x*.5+.1,v.y*1.8-uT*.12)).r+.10*sin(uT*3.));
  if(uReal<.5){vec3 q=mix(st*1.1+.06,ed,h);if(uReal<-.5)q*=mix(.66,1.03,smoothstep(-.3,.9,dot(N,normalize(vec3(-.42,.72,.56)))+.25*sin(v.y*2.6+.6)));q=mix(q,vec3(1.),sh*.7);q+=eg*(h*.30+vein*.35*step(.9,gs))+eg*hot*.4;gl_FragColor=vec4(q,.97);return;}
  vec3 sk=toL(uFog);sk=mix(vec3(dot(sk,vec3(.33))),sk,.5/uKb)*uKb;vec3 R0=reflect(-V,N);float env=.35+.75*smoothstep(-.4,.7,R0.y+.25*N.y);
  vec3 q=mix(toL(st)*1.6,toL(ed)*1.5,h)*sk*env;q+=sk*pow(1.-max(dot(N,V),0.),2.)*.30+sunC(uFog)*max(dot(N,uS)+.2,0.)*.16;q+=vec3(1.4)*sh*(.35+.65*h);
  q+=eg*(h*(.55+.25*sin(uT*5.+v.y*8.))+vein*1.3*step(.9,gs))+eg*hot*1.1+el.rgb*el.a*h*.5;gl_FragColor=vec4(film(q),1.);}`})}
/* 反りのある刃。原点が鍔、切先は −y。刃は＋x側 */
function bladeGeo(len,w){const n=18,p=[],u=[],ix=[],cv=t=>-.085*len*t*t;for(let i=0;i<=n;i++){const t=i/n,y=-t*len,x0=cv(t),tip=t>.90?(t-.90)/.10:0,ww=w*(1-.10*t),b=x0-ww*.5+ww*.95*tip*tip,e=x0+ww*.5-ww*.03*tip,md=lerp(b,e,.36),z=.010*(1-tip*.9);
    p.push(b,y,0,md,y,z,e,y,0,md,y,-z);u.push(0,t,.36,t,1,t,.36,t);if(i<n){const a=i*4;for(const[q,r]of[[0,1],[1,2],[2,3],[3,0]])ix.push(a+q,a+4+q,a+r,a+r,a+4+q,a+4+r)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);const f=g.toNonIndexed();f.computeVertexNormals();return f}
/* 柄と鍔（原点が鍔、柄は＋y） */
function hiltGeo(r){const K=KAT[r],b=new Bake(),o={jit:.02};b.add(CYL,T(0,.012,0,0,0,0,.060,.016,.046),K.ts,{...o,id:.6});if(r>1)for(let i=0;i<4;i++){const a=i*TAU/4+.78;b.add(SPH,T(Math.cos(a)*.055,.012,Math.sin(a)*.042,0,0,0,.014,.012,.014),K.ts,{...o,id:.6})}
  b.add(CYL,T(0,.032,0,0,0,0,.026,.022,.020),K.bd,{...o,id:.6});const n=9;for(let i=0;i<n;i++)b.add(CYL,T(0,.052+i*.026,0,0,0,(i%2?.32:-.32),.0245,.020,.0185),i%2?K.h2:K.h1,{...o,id:i%2?.3:0});b.add(CYL,T(0,.052+n*.013-.013,0,0,0,0,.0205,n*.026,.0155),K.h1,{...o,id:0});b.add(CYL,T(0,.052+n*.026,0,0,0,0,.027,.026,.021),K.bd,{...o,id:.6});
  if(r===3){for(let i=0;i<5;i++)b.add(CYL6,T(-.02-.013*i,.30-.045*i,.012,0,0,-.5,.008,.05,.004),0xb0202a,{...o,id:0})}return b.geo()}
/* 鞘（原点が鯉口、−yへ伸びる） */
function sayaGeo(r){const K=KAT[r],b=new Bake(),L=K.len+.03,n=9,w=K.w*.62,o={jit:.02};for(let i=0;i<n;i++){const t=(i+.5)/n,x=-.085*L*t*t,a=.17*t;b.add(CYL,T(x,-t*L,0,0,0,-a,w,L/n*1.06,.026),i===0||i===n-1?K.bd:K.sy,{...o,id:i===0||i===n-1?.6:.3})}
  b.add(CYL,T(-.004,-.17,0,0,0,0,w*1.16,.05,.032),r>1?K.bd:0x8a2a2c,{...o,id:r>1?.6:0});b.add(CYL,T(-.02,-.34,0,0,0,-.05,w*1.14,.022,.031),0x8a2a2c,{...o,id:0});b.add(CYL6,T(.02,-.215,.03,.3,0,.5,.010,.13,.010),0xa82c2e,{...o,id:0});b.add(CYL6,T(.055,-.245,.03,.2,0,1.1,.009,.11,.009),0xa82c2e,{...o,id:0});return b.geo()}
const cylA=(c,sp)=>new THREE.CylinderGeometry(1,1,1,10,1,true,c-sp/2,sp);
/* 具足。頭は首の骨、他は「手足の先が −y」の向きで作る。sd=−1が手前 */
const ARMG={
  /* 鉢金 */
  hachi(t){const A=ARM[t],b=new Bake(),o={jit:.02},R=new THREE.Matrix4().makeRotationX(-.217).setPosition(0,.127,0),q=(g,m,c,i)=>b.add(g,R.clone().multiply(m),c,{...o,id:i});
    q(cylA(0,2.0),T(0,0,0,0,0,0,.128,.058,.156),A.p,.6);for(const y of[-.028,.028])q(cylA(0,2.04),T(0,y,0,0,0,0,.131,.007,.159),A.t,.6);for(const x of[-.72,-.36,.36,.72])q(SPH,T(Math.sin(x)*.131,0,Math.cos(x)*.159,0,0,0,.0075,.0075,.0075),A.t,.6);
    if(t<3){q(CYL,T(0,0,.161,Math.PI/2,0,0,.017,.008,.017),A.t,.6)}else{/* 前立て：三日月 */const n=11;for(let i=0;i<n;i++){const u=i/(n-1)*2-1,a=u*1.25,rr=.165;q(BOX,T(Math.sin(a)*rr,.150-Math.cos(a)*rr+.055,.160,0,0,a,.050*(1-.0*u),.030*(1-u*u*.86)+.004,.010),A.t,.6)}q(CYL,T(0,.028,.163,Math.PI/2,0,0,.020,.012,.020),A.c,1)}return b.geo()},
  /* 面頬 */
  men(t){const A=ARM[t],b=new Bake(),o={jit:.02},q=(g,m,c,i)=>b.add(g,m,c,{...o,id:i});q(new THREE.CylinderGeometry(1,.80,1,12,1,true,-1.18,2.36),T(0,-.012,0,.02,0,0,.129,.092,.163),A.p,.3);q(cylA(0,2.4),T(0,.036,0,.08,0,0,.133,.008,.170),A.t,.6);q(cylA(0,2.3),T(0,-.058,0,.02,0,0,.105,.010,.133),A.t,.6);
    q(CONE,T(0,.026,.172,1.35,0,0,.020,.045,.018),A.p,.3);for(const s of[-1,1]){q(CONE,T(s*.036,-.004,.166,.1,0,0,.0085,.036,.0085),0xe8dcc0,.3);q(CONE,T(s*.056,-.022,.157,3.1,0,0,.0075,.030,.0075),0xe8dcc0,.3);q(BOX,T(s*.030,-.016,.168,0,s*.2,s*-.12,.052,.007,.006),0x7a1218,1)}for(let i=0;i<3;i++)q(cylA(0,2.0),T(0,-.078-i*.020,0,.1,0,0,.112+i*.010,.019,.140+i*.010),i%2?A.c:A.p,i%2?0:.3);return b.geo()},
  /* 籠手 */
  kote(t){const A=ARM[t],b=new Bake(),o={jit:.02},n=t>1?4:3;for(let i=0;i<n;i++){const y=-.055-i*.052,r=.074-i*.0045;b.add(new THREE.CylinderGeometry(r*.94,r*1.10,.056,10,1,true),T(0,y,0),A.p,{...o,id:t>1?.3:.6});b.add(new THREE.CylinderGeometry(r*1.105,r*1.105,.008,10,1,true),T(0,y-.027,0),i%2?A.c:A.t,{...o,id:i%2?0:.6})}
    if(t>1){for(let i=0;i<3;i++)b.add(CONE,T(0,-.075-i*.052,-.076,-1.9,0,0,.013,.055,.010),A.t,{...o,id:.6})}return b.geo()},
  /* 袖（肩の鎧）。sd側へ張り出す */
  sode(t,sd){const A=ARM[t],b=new Bake(),o={jit:.02},n=t>2?5:4;for(let i=0;i<n;i++){const y=.040-i*.052,k=1+i*.085,c=sd*Math.PI/2;b.add(cylA(c,2.5),T(0,y,0,0,0,sd*.16,.128*k,.056,.135*k),A.p,{...o,id:.3});b.add(cylA(c,2.52),T(0,y-.026,0,0,0,sd*.16,.131*k,.009,.138*k),i%2?A.c:A.t,{...o,id:i%2?0:.6})}
    b.add(SPH,T(sd*.030,.062,0,0,0,0,.112,.050,.125),A.p,{...o,id:.3});if(t>2){b.add(CONE,T(sd*.150,.075,0,0,0,sd*-1.05,.030,.13,.024),A.t,{...o,id:.6})}return b.geo()},
  /* 臑当て */
  sune(t){const A=ARM[t],b=new Bake(),o={jit:.02};for(let i=0;i<3;i++){const y=-.205-i*.072,r=.092-i*.009;b.add(new THREE.CylinderGeometry(r+.004,r-.004,.076,12,1,true,-1.35,2.7),T(0,y,.004),A.p,{...o,id:.3});b.add(new THREE.CylinderGeometry(r+.001,r,.008,12,1,true,-1.37,2.74),T(0,y-.036,.004),i===1?A.c:A.t,{...o,id:i===1?0:.6})}
    b.add(cylA(0,2.74),T(0,-.166,.004,0,0,0,.099,.010,.099),A.t,{...o,id:.6});return b.geo()},
  /* お守り */
  mori(r){const b=new Bake(),o={jit:.02},c=[0x8a6a4a,0x2f5e9e,0xd09a34,0x8a1a26][r];b.add(BOX,T(0,-.075,0,0,0,0,.062,.095,.022),c,{...o,id:r>1?.6:0});b.add(BOX,T(0,-.075,.012,0,0,0,.026,.060,.006),r===3?0xff4040:0xf0e2c0,{...o,id:r===3?1:0});b.add(CYL6,T(0,-.012,0,0,0,0,.007,.05,.007),0xe8d8b0,o);b.add(CYL6,T(0,-.155,0,0,0,0,.014,.075,.014),0xa82c2e,o);return b.geo()}};
/* 頭の品を着ける場所 */
const HDP={hachi:{p:[0,.02,0],r:[0,0,0],s:[1,1,1]},mask:{p:[-.15,.16,.02],r:[-.25,-1.25,.25],s:[1,1,1]}};
const GCACHE={};const gg=(k,f)=>GCACHE[k]||(GCACHE[k]=f());
const SWO=34,EO=34;/* 左ひじを外へ張る角度 */
/* 刃の向きは、いつも頭の上を通って移る（下を通ると切っ先が垂れて見える）。c=いまの角度 t=行き先 wind=振りかぶり（近い方へ回す） */
const swWrap=(c,t,wind)=>{if(wind)return c+360*Math.round((t-c)/360);while(c<-30)c+=360;while(c>330)c-=360;return c};
/* 刀一式：inH=手に持つ刀 onB=背中の鞘と刀 */
class Katana{
  constructor(){this.r=-1;this.inH=new THREE.Group();this.onB=new THREE.Group();const mk=(p,m)=>{const o=new THREE.Mesh(undefined,m);o.frustumCulled=false;p.add(o);return o};this.bm=null;this.b1=mk(this.inH);this.h1=mk(this.inH,GEARM);this.h2=mk(this.onB,GEARM);this.s2=mk(this.onB,GEARM);for(const o of[this.b1,this.h1])o.position.y=-.115;this.inH.visible=this.onB.visible=false}
  set(r,el,w='u'){if(r!==this.r||w!==this.w){this.r=r;this.w=w;if(r>=0){const K=KAT[r],W=WTY[w]||WTY.u;this.b1.geometry=gg('b'+r+w,()=>bladeGeo(K.len*W.len,K.w*W.wd));this.bm=gg('m'+r,()=>bladeMat(r));this.b1.material=this.bm;this.h1.geometry=this.h2.geometry=gg('h'+r,()=>hiltGeo(r));this.h1.scale.y=this.h2.scale.y=W.hl;this.s2.geometry=gg('s'+r,()=>sayaGeo(r));this.s2.scale.set(W.wd,W.len,1)}}
    if(this.bm){const e=this.bm.uniforms.el.value;el?e.set(...el,.75):e.set(0,0,0,0)}}
  show(h){const on=this.r>=0;this.inH.visible=on&&h;this.onB.visible=on;this.h2.visible=on&&!h}
}
/* 忍者の3Dの体に具足を付ける */
class Gear{
  constructor(b3){this.b=b3;const B=b3.B,x=B.ix;this.kt=new Katana();const wrap=new THREE.Group();wrap.rotation.y=Math.PI/2;wrap.add(this.kt.inH);this.hand=new THREE.Group();this.hand.add(wrap);
    const ds=B.J[x.RightHand].clone().sub(B.J[x.RightForeArm]).normalize();this.hand.position.copy(ds.multiplyScalar(.075));b3.b[x.RightHand].add(this.hand);
    const bk=this.kt.onB;b3.b[0].add(bk);/* 左の腰に差す：柄が前、鞘は後ろ下がり。刃は上 */bk.position.set(.158,.108,.085);{const Y=new THREE.Vector3(-.20,.30,.93).normalize(),X=new THREE.Vector3(.12,1,0).addScaledVector(Y,-(new THREE.Vector3(.12,1,0).dot(Y))).normalize(),Z=new THREE.Vector3().crossVectors(X,Y);bk.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z))}
    const mk=(bone,q)=>{const m=new THREE.Mesh(undefined,GEARM);m.frustumCulled=false;m.visible=false;if(q)m.quaternion.copy(q).invert();b3.b[bone].add(m);return m};
    this.ko=[mk(b3.A.N[2],b3.r0.N.fa),mk(b3.A.F[2],b3.r0.F.fa)];this.so=[mk(b3.A.N[1],b3.r0.N.ua),mk(b3.A.F[1],b3.r0.F.ua)];this.su=[mk(b3.L.N[1],b3.r0.N.sh),mk(b3.L.F[1],b3.r0.F.sh)];this.ko.forEach(m=>m.scale.set(.70,.70,.70));this.so.forEach(m=>m.scale.set(.66,.80,.70));this.su.forEach(m=>m.scale.set(.98,1.0,.98));this.hd=mk(x.Head);/* 二刀の、左手の刀 */this.kl=new Katana();const wl=new THREE.Group();wl.rotation.y=Math.PI/2;wl.add(this.kl.inH);this.hanL=new THREE.Group();this.hanL.add(wl);this.hanL.position.copy(B.J[x.LeftHand].clone().sub(B.J[x.LeftForeArm]).normalize().multiplyScalar(.075));b3.b[x.LeftHand].add(this.hanL);this.om=mk(0);this.om.position.set(-.205,.02,.085);this.om.rotation.set(0,-1.1,.12);this.t=-1;this.o=-1}
  /* 籠手は籠手の、肩と脛は胴の、頭は頭の品で変わる */
  set(t,k,o,el,S={}){const w=S.wk||'u',RT=q=>q?[1,2,2,3][q.r]:0,ta=RT(S.a),tg=RT(S.g),hk=S.h?(S.h.sk||'hachi')+RT(S.h):'',key=[ta,tg,hk].join();this.w=w;{const q=S.k,p=q?q.p||0:0,e=q&&q.el||'';this.kt.set(k,el,w,p,e);this.kl.set(w==='n'?k:-1,el,w,p,e)}if(key!==this.key){this.key=key;const on=(m,t,n,f)=>{m.visible=t>=n;if(t>=n)m.geometry=f()};this.ko.forEach(m=>on(m,ta,1,()=>gg('ko'+ta,()=>ARMG.kote(ta))));this.so.forEach((m,i)=>on(m,tg,2,()=>gg('so'+tg+i,()=>ARMG.sode(tg,i?1:-1))));this.su.forEach(m=>on(m,tg,1,()=>gg('su'+tg,()=>ARMG.sune(tg))));
      const h=this.hd,mk=hk.startsWith('mask');h.visible=!!hk;if(hk){h.geometry=gg('hd'+hk,()=>mk?ARMG.mask():ARMG.hachi(RT(S.h)));const P=mk?HDP.mask:HDP.hachi;h.position.set(...P.p);h.rotation.set(...P.r);h.scale.set(...P.s)}}
    if(o!==this.o){this.o=o;this.om.visible=o>=0;if(o>=0)this.om.geometry=gg('om'+o,()=>ARMG.mori(o))}}
  /* 刃を sw 度（0=真下 90=前 180=真上）、左へ tl 度倒して向ける。手の骨の向きを打ち消してから回す */
  aim(sw,tl=0){const b=this.b,B=b.B,q=b.qo||b.q,Q=this.Q||(this.Q=new THREE.Quaternion());let i=B.ix.RightHand;Q.identity();while(i>=0){Bq_.fromArray(q,i*4);Q.premultiply(Bq_);i=B.par[i]}this.hand.quaternion.copy(Q.invert()).multiply(this.dir(sw,tl,Bq2_))}
  /* 左手の刀：右手とほぼ同じ向きで、少し開く */
  aimL(sw,tl=0){const b=this.b,B=b.B,q=b.qo||b.q,Q=this.Q||(this.Q=new THREE.Quaternion());let i=B.ix.LeftHand;Q.identity();while(i>=0){Bq_.fromArray(q,i*4);Q.premultiply(Bq_);i=B.par[i]}this.hanL.quaternion.copy(Q.invert()).multiply(this.dir(sw,tl,Bq2_))}
  dir(sw,tl,o){return o.setFromAxisAngle(Bz_,-tl*D2R*Math.abs(Math.sin(sw*D2R*.5))).multiply(Bq3_.setFromAxisAngle(Bx_,-sw*D2R))}
  /* 左手を柄へ：肩・ひじを曲げて、右手の下を握らせる。w=効かせる強さ */
  two(sw,tl,w,eo=EO){const b=this.b,B=b.B,n=B.n,q=b.qo||(b.qo=new Float32Array(n*4));q.set(b.q);if(w<.02)return;b.low(q);const W=b.W,X=b.X,x=B.ix,Rh=x.RightHand,L=[x.LeftArm,x.LeftForeArm,x.LeftHand],V=this.V||(this.V=Array.from({length:8},()=>new THREE.Vector3())),D=this.dir(sw,tl,Bq2_);
    const tg=V[0].copy(this.hand.position).applyQuaternion(W[Rh]).add(X[Rh]),dn=V[1].set(0,1,0).applyQuaternion(D);tg.addScaledVector(dn,this.w==='m'?.25:this.w==='o'?.17:.135);const S=X[L[0]],E=X[L[1]],H0=V[2].copy(this.lp||(this.lp=B.J[L[2]].clone().sub(B.J[L[1]]).normalize().multiplyScalar(.075))).applyQuaternion(W[L[2]]).add(X[L[2]]);
    const la=B.J[L[0]].distanceTo(B.J[L[1]]),lb=E.distanceTo(H0),d=V[3].subVectors(tg,S);let l=d.length();const m=(la+lb)*.995;l=Math.min(l,m);d.normalize();const hint=V[4].set(Math.sin(eo*D2R),-Math.cos(eo*D2R),-.25);hint.addScaledVector(d,-hint.dot(d)).normalize();const c=clamp((la*la+l*l-lb*lb)/(2*la*l),-1,1),el=V[5].copy(S).addScaledVector(d,la*c).addScaledVector(hint,la*Math.sqrt(1-c*c)),T_=V[6].copy(S).addScaledVector(d,l);
    const rq=(o,a0,b0,a1,b1)=>o.setFromUnitVectors(V[7].subVectors(b0,a0).normalize(),Bw_.subVectors(b1,a1).normalize());
    const q1=rq(new THREE.Quaternion(),S,E,S,el),W1=q1.multiply(W[L[0]]);const q2=rq(new THREE.Quaternion(),E,H0,el,T_),W2=q2.multiply(W[L[1]]);
    const P=B.par,put=(i,wq,pw)=>{const lq=pw.clone().conjugate().multiply(wq),o=new THREE.Quaternion().fromArray(q,i*4);o.slerp(lq,w);o.toArray(q,i*4)};put(L[0],W1,W[P[L[0]]]);put(L[1],W2,W1);
    /* 柄へ手を運ぶ・離す途中は、ひじを外へ回して胴をよける */
    const ar=4*w*(1-w)*SWO;if(ar>.02){const pw=W[P[L[0]]],o=new THREE.Quaternion().fromArray(q,L[0]*4);o.premultiply(pw).premultiply(new THREE.Quaternion().setFromAxisAngle(Bz_,ar*D2R)).premultiply(pw.clone().conjugate());o.toArray(q,L[0]*4)}}
  tip(o,k=1){return this.kt.b1.localToWorld(o.set(0,-KAT[this.kt.r>19?(this.kt.r-20)%4:Math.max(0,this.kt.r)].len*(KATA.ok?1:(WTY[this.w]||WTY.u).len)*k,0))}
}
/* --- 刀の型（角度は他のポーズと同じ約束。sw=刃の向き tl=刃を本人の左へ倒す角度 th=両手で持つ） --- すべて順手 --- */
const KP={
  /* 中段：切っ先を相手の目に付ける */
  kst:{lean:-9,torso:-3,head:8,uaN:45,faN:87,uaF:16,faF:80,thN:-34,shN:-52,ftN:-26,toN:26,thF:44,shF:-10,ftF:0,yaw:34,aN:13,aF:8,lN:10,lF:9,ty:-20,sw:124,tl:6,th:1,bN:3,eo:82},
  /* 八相から袈裟 */
  s1a:{lean:2,torso:4,head:2,uaN:96,faN:176,uaF:92,faF:150,thN:-20,shN:-48,ftN:-20,toN:20,thF:42,shF:-14,ftF:0,yaw:30,aN:26,aF:-14,lN:9,lF:8,ty:-34,sw:222,tl:-18,th:1},
  s1b:{lean:-28,torso:-16,head:24,uaN:44,faN:60,uaF:36,faF:52,thN:-50,shN:-62,ftN:-52,toN:52,thF:70,shF:-8,ftF:0,yaw:8,aN:-10,aF:6,lN:9,lF:9,ty:30,sw:46,tl:34,th:1},
  /* 脇構えから逆袈裟 */
  s2a:{lean:-26,torso:-14,head:22,uaN:-14,faN:27,uaF:22,faF:20,thN:-36,shN:-62,ftN:-42,toN:42,thF:70,shF:-24,ftF:0,yaw:26,aN:29,aF:-24,lN:9,lF:9,ty:-40,sw:-58,tl:0,th:1,bN:31,eo:33},
  s2b:{lean:-6,torso:2,head:2,uaN:112,faN:132,uaF:104,faF:128,thN:-52,shN:-58,ftN:-54,toN:54,thF:62,shF:-10,ftF:0,yaw:8,aN:2,aF:8,lN:9,lF:9,ty:24,sw:158,tl:-26,th:1},
  /* 大上段から唐竹割り */
  s3a:{lean:12,torso:8,head:-10,uaN:158,faN:212,uaF:154,faF:204,thN:22,shN:-70,ftN:-60,thF:90,shF:-20,ftF:-20,yaw:18,aN:12,aF:8,lN:6,lF:6,ty:-4,sw:262,tl:0,th:1,eo:43},
  s3b:{lean:-40,torso:-22,head:38,uaN:46,faN:62,uaF:42,faF:58,thN:-58,shN:-80,ftN:-66,toN:66,thF:90,shF:-14,ftF:0,yaw:10,aN:-6,aF:-4,lN:11,lF:11,ty:4,sw:64,tl:0,th:1},
  saa:{lean:0,torso:6,head:-4,uaN:152,faN:205,uaF:148,faF:200,thN:70,shN:-50,ftN:-50,thF:20,shF:-86,ftF:-90,yaw:18,aN:11,aF:8,lN:6,lF:6,ty:-10,sw:250,tl:0,th:1,bN:1,eo:42},
  sab:{lean:-36,torso:-20,head:28,uaN:26,faN:42,uaF:20,faF:38,thN:34,shN:-72,ftN:-80,thF:-22,shF:-92,ftF:-100,yaw:8,aN:-6,aF:-2,lN:6,lF:6,ty:16,sw:32,tl:10,th:1},
  /* 守り：刀を立てて受ける／受けて押される／弾く */
  grd:{lean:-3,torso:2,head:4,uaN:48,faN:115,uaF:34,faF:118,thN:-32,shN:-56,ftN:-28,toN:28,thF:48,shF:-16,ftF:0,yaw:30,aN:12,aF:10,lN:12,lF:11,ty:-12,sw:176,tl:48,th:1,bN:0,eo:44},
  grh:{lean:8,torso:8,head:8,uaN:51,faN:129,uaF:18,faF:128,thN:-40,shN:-64,ftN:-34,toN:34,thF:56,shF:-20,ftF:0,yaw:30,aN:15,aF:12,lN:13,lF:12,ty:-16,sw:186,tl:56,th:1,bN:-3,eo:80},
  dfl:{lean:-14,torso:-6,head:12,uaN:64,faN:108,uaF:60,faF:112,thN:-44,shN:-58,ftN:-40,toN:40,thF:60,shF:-10,ftF:0,yaw:14,aN:4,aF:8,lN:10,lF:10,ty:20,sw:150,tl:-58,th:1},
  /* 鍔迫り合い */
  tsb:{lean:-22,torso:-8,head:18,uaN:40,faN:116,uaF:40,faF:120,thN:-50,shN:-66,ftN:-48,toN:48,thF:66,shF:-14,ftF:0,yaw:16,aN:10,aF:8,lN:10,lF:10,ty:2,sw:168,tl:20,th:1},
  /* 切っ先を下げた、無言の立ち姿（会話や決めの場面） */
  kme:{lean:1,torso:1,head:-3,uaN:-3,faN:15,uaF:3,faF:14,thN:-8,shN:-12,ftN:0,thF:10,shF:-5,ftF:0,yaw:30,aN:23,aF:15,lN:9,lF:8,ty:-10,sw:26,tl:-12,bN:13,bF:16},
  /* 印を結ぶ */
  cast:{lean:-4,torso:-2,head:2,uaN:26,faN:130,uaF:20,faF:126,thN:-24,shN:-42,ftN:-18,toN:18,thF:40,shF:-14,ftF:0,yaw:34,aN:9,aF:8,bN:-34,bF:-34,lN:9,lF:9,ty:0},
};
for(const k in KP){P3[k]=KP[k];const{yaw,aN,aF,lN,lF,bN,bF,ty,tl,th,eo,...q}=KP[k];POSES[k]={...POSE0,...q,sash:k.endsWith('b')?-50:10,tw:k.endsWith('b')?.55:.85}}
{const{yaw,aN,aF,lN,lF,ty,...q}=P3.throw;POSES.throw={...POSE0,...q,sash:-20,tw:.6}}
