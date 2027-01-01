'use strict';
/* ===== 敵の人形：1枚の絵を骨で曲げて動かす =====
   絵の中に骨を通し、体の中の道のりで重みを決めてあるので、腕を振っても別の場所は引っぱられない。
   角度はすべて「元の絵からどれだけ回すか」（度・反時計回りが＋）。絵は左向きなので、＋で前へ倒れ、腕は下がる */
const SPRR={},SPRP={};
function loadSpr(n){return SPRP[n]||(SPRP[n]=new Promise((ok,ng)=>{const go=()=>{const S=window.SPR&&SPR[n];if(!S)return ng(new Error('敵の絵を読み込めません: '+n));
    const raw=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer},v=new Uint16Array(raw(S.v)),nv=v.length/2,D={n,nv,w:S.w,h:S.h,u:S.u,fl:S.fl,gx:S.gx,gy:S.gy,px:S.px,py:S.py,x:new Float32Array(nv),y:new Float32Array(nv),z:new Float32Array(nv),uv:new Float32Array(nv*2),i:new Uint16Array(raw(S.i)),bi:new Uint8Array(raw(S.bi)),bw:new Float32Array(nv*4)},zz=new Uint8Array(raw(S.z)),bw=new Uint8Array(raw(S.bw));
    for(let i=0;i<nv;i++){const x=v[i*2]/8,y=v[i*2+1]/8;D.x[i]=x-S.gx;D.y[i]=S.gy-y;D.z[i]=zz[i]/4;D.uv[i*2]=x/S.w;D.uv[i*2+1]=1-y/S.h}for(let i=0;i<nv*4;i++)D.bw[i]=bw[i]/255;
    D.b=S.b.map(([k,p,x0,y0,x1,y1])=>({k,p,x0:x0-S.gx,y0:S.gy-y0,x1:x1-S.gx,y1:S.gy-y1}));D.ix={};D.b.forEach((b,i)=>D.ix[b.k]=i);
    const tx=(src)=>new Promise((r,j)=>{const t=new THREE.Texture(),im=new Image();t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;im.onload=()=>{t.image=im;t.needsUpdate=true;r(t)};im.onerror=j;im.src=src});
    Promise.all([tx(S.src),tx(S.nrm)]).then(([a,b])=>{D.t=a;D.nm=b;D.img=a.image;SPRR[n]=D;delete SPR[n];ok(D)},ng)};
  if(window.SPR&&SPR[n])go();else{const s=document.createElement('script');s.addEventListener('load',()=>s.remove());s.src='e_'+n+'.js';s.onload=go;s.onerror=()=>{delete SPRP[n];ng(new Error('読み込み失敗: '+n))};document.head.append(s)}}))}
function dropSpr(keep){for(const n in SPRR)if(!keep.includes(n)){SPRR[n].t.dispose();SPRR[n].nm.dispose();delete SPRR[n];delete SPRP[n];if(window.SPR)delete SPR[n]}}
/* 両手で持つ武器：手が武器の決まった場所についていく */
const HOLD={yari:{F:['w',250,160],B:['w',470,280]},onimusha:{F:['w',300,325],B:['w',390,325]},byakuya:{F:['w',302,218],B:['w',335,215]},kasa:{F:['w',200,192]}};
const SWING=/^[ts]\w$|^bk$|^w[FB]$|^r[23]$/;
const mMul=(A,B,o)=>{const[a,b,c,d,e,f]=A,[g,h,i,j,k,l]=B;o[0]=a*g+c*h;o[1]=b*g+d*h;o[2]=a*i+c*j;o[3]=b*i+d*j;o[4]=a*k+c*l+e;o[5]=b*k+d*l+f;return o};
/* 点(x0,y0)を(x,y)へ移し、その点を中心に a 回して s 倍 */
const mPin=(x0,y0,x,y,a,s,o)=>{const c=Math.cos(a)*s,n=Math.sin(a)*s;o[0]=c;o[1]=n;o[2]=-n;o[3]=c;o[4]=x-(c*x0-n*y0);o[5]=y-(n*x0+c*y0);return o};
const mAp=(M,x,y)=>[M[0]*x+M[2]*y+M[4],M[1]*x+M[3]*y+M[5]];
const _m=[1,0,0,1,0,0];
class Puppet{
  constructor(n,o={}){const D=this.D=SPRR[n];if(!D)throw new Error('敵の絵がまだありません: '+n);this.n=n;this.U=D.u*(o.k||1);this.P={};this.tg={};this.f={F:{x:0,y:0},B:{x:0,y:0}};this.t=Math.random()*9;this.drag=0;this.face=-1;this.turn=-1;this.M=D.b.map(()=>[1,0,0,1,0,0]);this.am=o.am??1;this.br=o.br??1;
    const g=this.geo=new THREE.BufferGeometry();this.pos=new THREE.BufferAttribute(new Float32Array(D.nv*3),3).setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',this.pos);g.setAttribute('uv',new THREE.BufferAttribute(D.uv,2));g.setIndex(new THREE.BufferAttribute(D.i,1));
    this.u={t:{value:D.t},nm:{value:D.nm},uReal:U.uReal,uFog:U.uFog,uSc:U.uSc,uKb:U.uKb,wl:{value:0},uS:U.uS,uNz:U.uNz,...IRO_U,fl:{value:0},dis:{value:0},gh:{value:new THREE.Vector4(0,0,0,0)},gl:{value:new THREE.Vector4(0,0,0,0)},sd:{value:Math.random()}};
    this.mesh=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:this.u,vertexShader:'varying vec2 v;varying vec3 w;varying float hy;void main(){v=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;hy=p.y-modelMatrix[3].y;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader:`precision highp float;varying vec2 v;varying vec3 w;varying float hy;uniform mat4 modelMatrix;uniform sampler2D t,nm,uNz;uniform vec3 uFog,uS;uniform vec4 gh,gl;uniform float fl,dis,sd,uReal,uKb,wl;${REAL_GLSL}${SHG}
      void main(){vec4 c=texture2D(t,v,-.6);if(c.a<.5)discard;float n0=texture2D(uNz,v*2.3+sd).r*.6+texture2D(uNz,v*.8+sd).g*.4;
      // 倒れると墨に還る
      float e=0.;if(dis>0.){float k=n0*.8+.1-dis*1.05;if(k<0.)discard;e=smoothstep(.10,.03,k);}
      if(gh.a>0.){float q=texture2D(uNz,gl_FragCoord.xy*.031).r;if(q>gh.a)discard;float l=dot(c.rgb,vec3(.33));gl_FragColor=vec4(mix(gh.rgb*(.55+l*.9),vec3(1.,.95,.86),fl),.97);return;}
      vec3 col=c.rgb;
      if(uReal>.5){vec4 m=texture2D(nm,v);vec3 a=toL(col*1.04);a*=1.+m.b*1.6;a=mix(a,a*1.22,smoothstep(.05,.0,dot(a,vec3(.33))));
        float g=texture2D(uNz,v*11.).r*.55+texture2D(uNz,v*27.).r*.45;a*=.74+.52*g;
        vec3 N=normalize(mat3(modelMatrix)*vec3((m.rg-.5)*2.15,.0)+mat3(modelMatrix)*vec3(0.,0.,sqrt(max(.05,1.-dot(m.rg-.5,m.rg-.5)*4.))));if(dot(N,cameraPosition-w)<0.)N=-N;vec3 V=normalize(cameraPosition-w);
        vec3 sk=toL(uFog);sk=mix(vec3(dot(sk,vec3(.33))),sk,.5/uKb)*uKb;sk=mix(sk,vec3(.80,.79,.77),wl);float up=N.y*.5+.5;vec3 L1=normalize(vec3(.35,.75,.62));float s0=shd(w+uKl*.12,N),k=max(dot(N,L1),0.)*mix(.5,1.,s0),wr=max((dot(N,uS)+.35)/1.35,0.),fr=pow(1.-max(dot(N,V),0.),2.6);
        vec3 o=a*(lit(w,N)*.9+sunC(uFog)*max(dot(N,uKl),0.)*s0*.20+sk*mix(.40,.86,up)+sk*k*.92+sunC(uFog)*wr*.20)+sunC(uFog)*fr*(.06+.26*wr)*.5;o+=toL(gl.rgb)*gl.a*(.12+dot(a,vec3(.8)))*.8;o=mix(o,vec3(.02,.012,.016)+vec3(.5,.03,.03)*step(.55,e)*step(e,.8),e);
        gl_FragColor=vec4(mix(film(o),vec3(1.,.95,.86),fl),1.);return;}
      col=mix(col*1.04,vec3(.10,.07,.09),e);col+=gl.rgb*gl.a*.4;gl_FragColor=vec4(mix(col,vec3(1.,.95,.86),fl),1.);}`}));this.mesh.frustumCulled=false;this.mesh.scale.setScalar(this.U);this.mesh.userData.nc=1;{const s=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{t:this.u.t,dis:this.u.dis,gh:this.u.gh},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'precision mediump float;varying vec2 v;uniform sampler2D t;uniform float dis;uniform vec4 gh;void main(){if(gh.a>0.||dis>.45||texture2D(t,v).a<.5)discard;gl_FragColor=vec4(1.);}'}));s.layers.set(2);s.frustumCulled=false;s.userData.nc=1;this.mesh.add(s)}
    this.g=new THREE.Group();this.g.add(this.mesh)}
  /* 目標のポーズへ近づける */
  to(pose,k,dt){this.tg=pose;const P=this.P,q=1-Math.exp(-k*dt);for(const n in P)if(!(n in pose))P[n]+=(0-P[n])*q;for(const n in pose)if(n!=='d')P[n]=(P[n]||0)+(pose[n]-(P[n]||0))*q}
  set(pose){this.P={...pose}}
  ang(b,i){const P=this.P,n=b.k;let a=P[n]||0;if(SWING.test(n)){const s=n[0]==='s'?1.25:n[0]==='b'?.35:n[0]==='w'?.8:n[0]==='r'?.25:1,L=Math.hypot(b.x1-b.x0,b.y1-b.y0),w=n[0]==='s'?1.5:2.7;a+=this.am*(P.tk??1)*s*(5*Math.sin(this.t*w-i*1.3)+2.2*Math.sin(this.t*w*2.3+i))+this.drag*s*(b.x1>b.x0?1:-1)*(n[0]==='t'||n[0]==='s'?1:.2)*Math.min(1,L/90)}return a*D2R}
  ik(S,E,b1,b2,T,m1,m2){const l1=Math.hypot(b1.x1-b1.x0,b1.y1-b1.y0),l2=Math.hypot(b2.x1-b2.x0,b2.y1-b2.y0),dx=T[0]-S[0],dy=T[1]-S[1],d=Math.max(8,Math.hypot(dx,dy)),st=Math.max(1,d/((l1+l2)*.999)),a=l1*st,b=l2*st,hx=b2.x1-b1.x0,hy=b2.y1-b1.y0,sg=hx*(b1.y1-b1.y0)-hy*(b1.x1-b1.x0)>=0?1:-1,A=Math.acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1)),th=Math.atan2(dy,dx)+sg*A,ex=S[0]+Math.cos(th)*a,ey=S[1]+Math.sin(th)*a;
    mPin(b1.x0,b1.y0,S[0],S[1],th-Math.atan2(b1.y1-b1.y0,b1.x1-b1.x0),st,m1);mPin(b2.x0,b2.y0,ex,ey,Math.atan2(T[1]-ey,T[0]-ex)-Math.atan2(b2.y1-b2.y0,b2.x1-b2.x0),st,m2)}
  solve(){const D=this.D,B=D.b,M=this.M,P=this.P,ho=HOLD[this.n],br=Math.sin(this.t*2.1)*this.br,rx=P.x||0,ry=(P.y||0)+(D.fl?Math.sin(this.t*1.6)*9*this.br:br*1.1);
    for(let i=0;i<B.length;i++){const b=B[i],n=b.k;if(b.p===-2)continue;if(b.p===-1){mPin(b.x0,b.y0,b.x0+rx,b.y0+ry,((P[n]||0)+br*.5)*D2R,1,M[i]);continue}if(ho&&/^[ae][FB]$/.test(n)&&ho[n[1]])continue;
      const p=mAp(M[b.p],b.x0,b.y0);let a=this.ang(b,i);mPin(b.x0,b.y0,b.x0,b.y0,a,1,_m);const q=M[b.p].slice();mMul(q,_m,M[i]);if(n==='w'&&(P.wx||P.wy)){M[i][4]+=(P.wx||0);M[i][5]+=(P.wy||0)}}
    if(ho)for(const s in ho){const[wn,hx,hy]=ho[s],i=D.ix['a'+s],j=D.ix['e'+s],b1=B[i],T=mAp(M[D.ix[wn]],hx-D.gx,D.gy-hy),S=mAp(M[b1.p],b1.x0,b1.y0);this.ik(S,0,b1,B[j],T,M[i],M[j])}
    const to=B[0],c=Math.cos((P.to||0)*.35*D2R),sn=Math.sin((P.to||0)*.35*D2R);
    for(const s of['F','B']){const i=D.ix['l'+s];if(i==null)continue;const j=D.ix['k'+s],k=D.ix['g'+s],b1=B[i],b2=B[j],b3=B[k],f=this.f[s],ux=b1.x0-to.x0,uy=b1.y0-to.y0,S=[to.x0+rx+c*ux-sn*uy,to.y0+ry+sn*ux+c*uy],px=(P['f'+s+'x']||0),py=(P['f'+s+'y']||0),T=[b2.x1+f.x+px,b2.y1+f.y+py];this.ik(S,0,b1,b2,T,M[i],M[j]);mPin(b3.x0,b3.y0,T[0],T[1],(P['g'+s]||0)*D2R,1,M[k])}
    if(this.m3&&this.m3.visible)return;const A=this.pos.array,{x,y,z,bi,bw,nv}=D;for(let v=0;v<nv;v++){let X=0,Y=0;const vx=x[v],vy=y[v];for(let k=v*4,e=k+4;k<e;k++){const w=bw[k];if(w<.004)continue;const m=M[bi[k]];X+=w*(m[0]*vx+m[2]*vy+m[4]);Y+=w*(m[1]*vx+m[3]*vy+m[5])}A[v*3]=X;A[v*3+1]=Y;A[v*3+2]=z[v]}this.pos.needsUpdate=true}
  /* 歩き：足は地面に置いたまま、体から離れすぎた方の足だけを踏み出す */
  walk(ds,dt,face){const k=-face,F=this.f,mv=ds/this.U*k*-1;/* 進んだ分だけ足は置いていかれる（絵の座標：左が前） */const v=dt>0?mv/dt:0;for(const s of['F','B']){const f=F[s];if(f.st>0){f.st-=dt/.17;const u=clamp(1-f.st);f.x=lerp(f.a,f.b,sstep(0,1,u));f.y=Math.sin(u*Math.PI)*24;if(f.st<=0){f.st=0;f.y=0}}else f.x=clamp(f.x+mv,-62,62)}
    const o=['F','B'].sort((a,b)=>Math.abs(F[b].x)-Math.abs(F[a].x))[0],n=o==='F'?'B':'F',thr=Math.abs(v)>8?34:6;if(!(F[n].st>.35)&&!(F[o].st>0)&&Math.abs(F[o].x)>thr){const f=F[o];f.st=1;f.a=f.x;f.b=clamp(-v*.12,-46,46)}}
  tick(dt,face,ds=0){this.t+=dt;const vx=dt>0?ds/dt:0;this.drag=damp(this.drag,clamp(vx*face*2.6,-22,22),6,dt);if(this.D.ix.lF!=null)this.walk(ds,dt,face);this.turn=clamp(this.turn+(face>0?1:-1)*dt*9,-1,1);const t=this.turn;this.g.scale.x=-(Math.abs(t)<.12?.12*(face>0?1:-1):t);this.solve()}
  boneAt(n,end=1){const D=this.D,i=D.ix[n],b=D.b[i],[x,y]=mAp(this.M[i],end?b.x1:b.x0,end?b.y1:b.y0);return{x:x*this.U*this.g.scale.x,y:y*this.U}}
  free(){if(this.m3)this.m3.material.dispose();this.g.removeFromParent();this.geo.dispose();this.mesh.material.dispose()}
}
