'use strict';
/* ===== 墨影の刀：もらった絵を、そのまま立体に巻いた二振り =====
   刀身と柄の形はMeshyの模型、色は絵。はじめは三日月の刀。心が決まった時、月が満ちて環になり、刃に赤い流れが目を覚ます */
const KATA={ok:!!window.KATD,
  /* 0＝三日月　1＝目覚めた刀 */
  form(){return SAVE.d.done||SAVE.d.awk||SAVE.d.ch>=5?1:0},
  w:[],pre(){if(!this.ok)return 0;for(const k of['t0','u0','t1','u1'])this.tex(k);return Promise.all(this.w)},T:{},tex(k){if(this.T[k])return this.T[k];const t=new THREE.Texture(),im=new Image();t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=8;this.w.push(new Promise(r=>{im.onload=()=>{t.image=im;t.needsUpdate=true;r()};im.onerror=()=>r()}));im.src=KATD[k];return this.T[k]=t},
  mat(k,f,sy){return new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{t:{value:this.tex(k)},uReal:U.uReal,uFog:U.uFog,uSc:U.uSc,uKb:U.uKb,uNz:U.uNz,uT:U.uT,uS:U.uS,el:{value:new THREE.Vector4(0,0,0,0)},hot:{value:0},f:{value:f},sy:{value:sy?1:0}},
    vertexShader:'attribute float mt;varying float m;varying vec2 v;varying vec3 N0,w;void main(){v=uv;m=mt;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;N0=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:`precision highp float;varying float m;varying vec2 v;varying vec3 N0,w;uniform sampler2D t,uNz;uniform vec3 uFog,uS;uniform vec4 el;uniform float uReal,uKb,uT,hot,f,sy;${REAL_GLSL}
    void main(){vec4 c4=texture2D(t,v,-.6);if(sy>.5&&c4.a<.45)discard;vec3 c=c4.rgb,N=normalize(N0),V=normalize(cameraPosition-w);if(dot(N,V)<0.)N=-N;
    // 赤い流れと金の環は、自分で光る
    float red=smoothstep(.22,.42,c.r-max(c.g,c.b))*(1.-smoothstep(.45,.6,c.g/max(c.r,.01))),ring=smoothstep(.55,.80,c.r)*smoothstep(.30,.55,c.r-c.b)*(1.-red),pul=.75+.25*sin(uT*3.2+v.x*14.);
    vec3 em=f*(red*vec3(1.25,.10,.06)*pul*(sy>.5?.5:1.)+ring*vec3(1.3,.70,.16)*.55*(1.-step(.5,m)));float sh=smoothstep(.022,.0,abs(v.x-fract(uT*.30)*1.6+.15-v.y*.06))*step(.5,m);
    vec3 eg=el.rgb*el.a*smoothstep(1.45,2.,m)*(.42+.12*sin(uT*5.+v.x*22.));
    if(uReal<.5){gl_FragColor=vec4(c*1.04+em*.30+eg*.35+sh*.5+hot*el.rgb*.3*step(.5,m),.97);return;}
    vec3 sk=toL(uFog);sk=mix(vec3(dot(sk,vec3(.33))),sk,.5/uKb)*uKb;vec3 R0=reflect(-V,N);float env=.55+.65*smoothstep(-.4,.7,R0.y+.25*N.y);
    vec3 q=toL(c)*(.94+.20*step(.5,m))*sk*env*1.25;q+=sk*pow(1.-max(dot(N,V),0.),3.)*(.10+.25*step(.5,m))+sunC(uFog)*max(dot(N,uS)+.2,0.)*(.05+.14*step(.5,m))+vec3(1.2)*sh*.6+em*.85+eg+el.rgb*el.a*hot*.8*step(.5,m);gl_FragColor=vec4(film(q),1.);}`})},
  /* 列ごとの輪郭から、断面をつないで立体にする。K＝絵の1ピクセルの長さ */
  geo(P,uv,mt){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('mt',new THREE.Float32BufferAttribute(mt,1));g.computeVertexNormals();return g},
  loft(L,W,H,X0,K,cy,sec,m,out,wk=1){const n=sec.length,R_=L.map(([x,a,b])=>{const c=(a+b)/2,h=(b-a)/2*wk;return sec.map(([u,z])=>[(c+u*h-cy)*K,-(x-X0)*K,z*Math.min(1,h/20),x/W,1-(c+u*h/wk-0)/H])});for(let i=0;i+1<R_.length;i++)for(let j=0;j<n;j++){const a=R_[i][j],b=R_[i+1][j],c=R_[i+1][(j+1)%n],d=R_[i][(j+1)%n];for(const[q,w]of[[a,j],[b,j],[c,j+1],[a,j],[c,j+1],[d,j+1]]){out.P.push(q[0],q[1],q[2]);out.u.push(q[3],q[4]);const e=w%n;out.m.push(m?(e===2||e===3?2:1):0)}}
    for(const[r,s]of[[R_[0],1],[R_.at(-1),-1]]){for(let j=1;j+1<n;j++)for(const q of s>0?[r[0],r[j],r[j+1]]:[r[0],r[j+1],r[j]]){out.P.push(q[0],q[1],q[2]);out.u.push(q[3],q[4]);out.m.push(m)}}},
  /* Meshyの形（単位は絵のピクセル）を、長さに合わせて読み出す */
  mesh(q,K,bl,o){const r=b=>{const a=atob(b),u=new Uint8Array(a.length);for(let i=0;i<a.length;i++)u[i]=a.charCodeAt(i);return u.buffer},p=new Int16Array(r(q.p)),n=new Int8Array(r(q.n)),u=new Uint16Array(r(q.u)),m=new Uint8Array(r(q.m)),ix=new Uint16Array(r(q.i));o.N=o.N||[];for(const i of ix){const j=i*3;o.P.push((p[j]/32-126)*K,(p[j+1]/16+498)*K,p[j+2]/64*K);const a=n[j],b=n[j+1],c=n[j+2],l=Math.hypot(a,b,c)||1;o.N.push(a/l,b/l,c/l);o.u.push(u[i*2]/65535,u[i*2+1]/65535);o.m.push(bl?1+m[i]/255:0)}},
  build(f,len){const D=KATD,[W,H]=D['z'+f],K=len/1209,X0=498,cy=126,A={P:[],u:[],m:[]},B={P:[],u:[],m:[]},MM=window.KATM&&KATM['m'+f];if(MM){this.mesh(MM.b,K,1,A);this.mesh(MM.h,K,0,B)}else{
    this.loft(D['b'+f],W,H,X0,K,cy,[[-1,.0035],[-.35,.0085],[1,.0008],[1,-.0008],[-.35,-.0085],[-1,-.0035]],1,A,1.12);
    const el=[];for(let i=0;i<14;i++){const a=i/14*TAU;el.push([Math.cos(a),Math.sin(a)*.0225])}this.loft(D['h'+f],W,H,X0,K,cy,el,0,B)}
    /* 鍔：絵では斜めから見た楕円。正面の円にもどして、両面に貼る */
    const[gx,gy,rx,ry]=D['g'+f],r=ry*K*.86,n=28,y0=MM?40*K:.012,th=MM?8*K:.006,c0=(gy-cy)*K,pt=(a,k,s)=>[c0+Math.sin(a)*r*k,y0+s*th,Math.cos(a)*r*k,(gx+Math.cos(a)*rx*k*.93)/W,1-(gy+Math.sin(a)*ry*k*.96)/H];for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU;for(const s of[1,-1]){const T_=[[0,0],[a,.5],[b,.5]].map(([q,k])=>pt(q,k,s)),Q=[pt(a,.5,s),pt(a,1,s),pt(b,1,s),pt(b,.5,s)];for(const q of[...T_,Q[0],Q[1],Q[2],Q[0],Q[2],Q[3]]){B.P.push(q[0],q[1],q[2]);B.u.push(q[3],q[4]);B.m.push(0)}}for(const q of[pt(a,1,1),pt(a,1,-1),pt(b,1,-1),pt(a,1,1),pt(b,1,-1),pt(b,1,1)]){B.P.push(q[0],q[1],q[2]);B.u.push(q[3],q[4]);B.m.push(0)}}
    /* 鞘 */const[w,h]=D['y'+f],S={P:[],u:[],m:[]},K2=len*1.03/1209,e2=[];for(let i=0;i<12;i++){const a=i/12*TAU;e2.push([Math.cos(a),Math.sin(a)*.021])}this.loft(D['s'+f],w,h,12,K2,58,e2,0,S);
    /* 下緒：絵の板を両側に */for(const s of[1,-1]){const q=(x,y)=>[(y-58)*K2,-(x-12)*K2,s*.0225,x/w,1-y/h],a=q(44,2),b=q(236,2),c=q(236,h-2),d=q(44,h-2);for(const v of[a,b,c,a,c,d]){S.P.push(v[0],v[1],v[2]);S.u.push(v[3],v[4]);S.m.push(0)}}
    return[A,B,S].map(o=>{const g=this.geo(o.P,o.u,o.m);if(o.N){const a=g.attributes.normal;a.array.set(o.N);a.needsUpdate=true}return g})}};
if(KATA.ok){const set0=Katana.prototype.set;Katana.prototype.set=function(r,el){if(r<0){set0.call(this,r,el);return}const f=KATA.form(),id=20+f*4+r;if(id!==this.r){this.r=id;const G_=gg('kt'+f+r,()=>KATA.build(f,[1.0,1.05,1.10,1.15][r])),M=gg('kb'+f,()=>KATA.mat('t'+f,f)),Y=gg('ky'+f,()=>KATA.mat('u'+f,f,1));this.b1.geometry=G_[0];this.h1.geometry=this.h2.geometry=G_[1];this.s2.geometry=G_[2];this.bm=M;this.b1.material=this.h1.material=this.h2.material=M;this.s2.material=Y}
    const e=this.bm.uniforms.el.value;el?e.set(...el,.75):e.set(0,0,0,0)}}
