'use strict';
/* ===== 墨しぶき・斬撃・打撃の星・衝撃波 ===== */
const FX={};
function buildFX(scene){
  const q=new THREE.PlaneGeometry(1,1);
  const layer=(N,soft)=>{const g=new THREE.InstancedBufferGeometry();g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);
    const P=new Float32Array(N*4),C=new Float32Array(N*4),O=new Float32Array(N).fill(1),at=(n,A,k)=>g.setAttribute(n,new THREE.InstancedBufferAttribute(A,k).setUsage(THREE.DynamicDrawUsage));at('ip',P,4);at('ic',C,4);at('io',O,1);
    const m=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,defines:soft?{SOFT:1}:{},transparent:soft,depthWrite:!soft,uniforms:{uNz:U.uNz},...(soft?{blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor}:{}),
      vertexShader:`attribute vec4 ip,ic;attribute float io;varying vec2 v;varying vec4 c;varying float o;void main(){v=uv-.5;c=ic;o=io;vec4 p=viewMatrix*vec4(ip.xyz,1.);vec2 e=vec2(1.);
      #ifdef SOFT
      e=vec2(1.75,.92);
      #endif
      p.xy+=position.xy*ip.w*e;gl_Position=ip.w<=0.?vec4(2.,2.,2.,1.):projectionMatrix*p;}`,
      fragmentShader:`precision highp float;varying vec2 v;varying vec4 c;varying float o;uniform sampler2D uNz;void main(){float a=atan(v.y,v.x);float n=texture2D(uNz,vec2(a*.32+c.a*7.3,c.a*3.1)).r;float n2=texture2D(uNz,v*.35+c.a).g;float r=length(v)*2.;
      #ifdef SOFT
      float k=r+(n-.5)*.5+(texture2D(uNz,v*vec2(.5,1.6)+c.a*5.).r-.5)*.7;if(k>.92)discard;float s=smoothstep(.92,.80,k);vec3 q=mix(c.rgb*.80,c.rgb,smoothstep(-.32,.12,v.y+(n2-.5)*.5));gl_FragColor=vec4(q,s*o*.92);
      #else
      if(r>.35+.62*n+.25*(n2-.5))discard;gl_FragColor=vec4(c.rgb*(.9+.25*n2),.97);
      #endif
      }`}));m.frustumCulled=false;m.renderOrder=soft?5:0;scene.add(m);const ps=[];for(let i=0;i<N;i++)ps.push({life:0});return{N,g,P,C,O,ps,ptr:0}};
  const HARD=layer(260,false),SOFT=layer(90,true);
  const COL={ink:[.17,.13,.15],red:[.70,.19,.20],paper:[.97,.91,.78],dust:[.90,.79,.60],gold:[.91,.70,.31],fire:[.93,.48,.18],blue:[.22,.33,.47],leaf:[.62,.72,.38],petal:[.93,.66,.62],steel:[.80,.84,.90],moon:[.42,.66,.98],crim:[.90,.10,.15],vio:[.50,.26,.74],ice:[.66,.88,.98],water:[.46,.80,.97],bolt:[1.,.90,.52],wind:[.74,.96,.82],shade:[.24,.09,.44]};
  FX.p=(s,y,d,o={})=>{const Y=o.soft?SOFT:HARD,p=Y.ps[Y.ptr=(Y.ptr+1)%Y.N];PATH.pos(s,d,y,_p);p.x=_p.x;p.y=y;p.z=_p.z;const a=PATH.ang(s),vs=o.vs||0,vd=o.vd||0;p.vx=Math.cos(a)*vs+Math.sin(a)*vd;p.vz=-Math.sin(a)*vs+Math.cos(a)*vd;p.vy=o.vy||0;p.g=o.g??9;p.dr=o.dr??1.5;p.sz=o.sz||.3;p.gr=o.gr||0;p.life=p.max=o.life||.5;const c=COL[o.c||'ink'];p.c=c;p.sd=Math.random()};
  FX.splash=(s,y,n,c='ink',v=6,dir=0,sz=.34)=>{n=Math.ceil(n*.55);for(let i=0;i<n;i++){const a=R(0,TAU),k=v*R(.25,1);FX.p(s,y,R(-.2,.4),{vs:Math.cos(a)*k+dir*v*.7,vy:Math.sin(a)*k+2,vd:R(-2,3),c,sz:sz*R(.4,1.4),life:R(.3,.7),gr:-.2})}};
  FX.dust=(s,y,n,dir=0)=>{const f=U.uFog.value;COL.dust[0]=f.r*.86+.06;COL.dust[1]=f.g*.86+.05;COL.dust[2]=f.b*.86+.02;for(let i=0;i<n;i++)FX.p(s+R(-.2,.2),y+R(.05,.13),R(-.5,-.15),{soft:1,vs:dir*R(.5,2.2)+R(-.5,.5),vy:R(.1,.8),g:-.5,dr:4.2,c:'dust',sz:R(.18,.40),gr:1.5,life:R(.28,.55)})};
  FX.stepP=dt=>{for(const Y of[HARD,SOFT]){const{N,P,C,O,ps,g}=Y,soft=Y===SOFT;for(let i=0;i<N;i++){const p=ps[i];if(p.life>0){p.life-=dt;const k=Math.exp(-p.dr*dt);p.vx*=k;p.vz*=k;p.vy=p.vy*k-p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const u=clamp(p.life/p.max);P[i*4]=p.x;P[i*4+1]=p.y;P[i*4+2]=p.z;P[i*4+3]=Math.max(0,p.sz*(1+p.gr*(1-u))*(soft?1:u<.35?u/.35:1));O[i]=soft?clamp(u*1.6):1;C.set(p.c,i*4);C[i*4+3]=p.sd}else P[i*4+3]=0}g.attributes.ip.needsUpdate=g.attributes.ic.needsUpdate=g.attributes.io.needsUpdate=true}};
  /* 筆の斬撃 */
  const arcG=(()=>{const n=36,p=[],u=[],ix=[];for(let i=0;i<=n;i++){const t=i/n;p.push(Math.cos(t),Math.sin(t),0,0,0,0);u.push(t,1,t,0);if(i<n){const a=i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3)}}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));G.setIndex(ix);return G})();
  const arcs=[];for(let i=0;i<8;i++){const me=new THREE.Mesh(arcG,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{uNz:U.uNz,k:{value:0},c:{value:new THREE.Color()},a0:{value:0},a1:{value:3},r:{value:1.6},e:{value:new THREE.Vector2(1,1)},sd:{value:0},th:{value:0}},
    vertexShader:'uniform float a0,a1,r,th;uniform vec2 e;varying vec2 v;void main(){v=uv;float a=mix(a0,a1,uv.x);float w=sin(uv.x*3.1416);float R=r*(1.-(1.-uv.y)*mix(.10+.33*w,.05+.24*w*(.35+.65*uv.x),th));gl_Position=projectionMatrix*modelViewMatrix*vec4(cos(a)*R*e.x,sin(a)*R*e.y,0.,1.);}',
    fragmentShader:'precision highp float;varying vec2 v;uniform sampler2D uNz;uniform float k,sd,th;uniform vec3 c;void main(){float n=texture2D(uNz,vec2(v.x*.35+sd,v.y*1.1+sd*3.)).r;float n2=texture2D(uNz,vec2(v.x*.06+sd,v.y*2.4)).r;float head=smoothstep(0.,.32,k)*1.15;if(v.x>head)discard;float tail=(k-.5)*2.1;if(v.x<tail+(n2-.5)*.7)discard;if(v.y<.16+n2*.35*(1.-v.x)||n*.6+n2*.6<.34)discard;if(th>.5){float s=texture2D(uNz,vec2(v.x*.10+sd,v.y*3.1+sd)).r;if(v.y<.62*(1.-v.x)+(s-.45)*.9)discard;vec3 t=mix(c*.42,c,smoothstep(.05,.55,v.y+(s-.5)*.5));t=mix(t,vec3(1.,.97,.90),smoothstep(.60,.86,v.y+(s-.5)*.35)*smoothstep(.15,.75,v.x));gl_FragColor=vec4(t,.98);return;}vec3 q=mix(c,vec3(1.,.95,.83),smoothstep(.80,.9,v.y)*.0+step(.9,v.y)*.85);gl_FragColor=vec4(q,.98);}'}));me.visible=false;me.frustumCulled=false;scene.add(me);arcs.push({me,t:1,d:.2})}
  let ap=0;FX.arc=(s,y,face,o)=>{if(face>0&&!o.raw&&BKV()){const q=inw(o.a0,o.a1,o.rot,o.ey,y,o.r);s+=.9;y=q.y;o={...o,a0:q.a0,a1:q.a1,ey:q.ey,rot:q.rz}}const a=arcs[ap=(ap+1)%8],u=a.me.material.uniforms;a.t=0;a.d=o.dur||.2;a.me.visible=true;u.a0.value=o.a0*D2R;u.a1.value=o.a1*D2R;u.r.value=o.r||1.6;u.e.value.set(face*(o.ex||1),o.ey||1);u.c.value.setRGB(...COL[o.c||'ink']);u.sd.value=Math.random();u.k.value=0;u.th.value=o.th?1:0;PATH.pos(s,o.d??.12,y,a.me.position);a.me.rotation.y=PATH.ang(s);a.me.rotation.z=(o.rot||0)*face*D2R};
  /* 走りの風の筋 */
  const sg=new THREE.PlaneGeometry(1,1),sk=[];for(let i=0;i<14;i++){const me=new THREE.Mesh(sg,new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:true,depthWrite:false,uniforms:{k:{value:0},uNz:U.uNz,sd:{value:0}},blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'precision highp float;varying vec2 v;uniform float k,sd;uniform sampler2D uNz;void main(){float w=sin(v.x*3.1416);float y=abs(v.y-.5)*2.;float n=texture2D(uNz,vec2(v.x*.4+sd,sd*3.)).r;if(y>w*(.55+.6*n))discard;gl_FragColor=vec4(.20,.15,.16,.42*(1.-k)*smoothstep(0.,.25,w));}'}));me.visible=false;me.frustumCulled=false;me.renderOrder=6;scene.add(me);sk.push({me,t:1})}
  let kp=0;FX.streak=(s,y,d,l)=>{const q=sk[kp=(kp+1)%14];q.t=0;q.me.visible=true;PATH.pos(s,d,y,q.me.position);q.me.rotation.y=PATH.ang(s);q.me.scale.set(l,.028,1);q.me.material.uniforms.sd.value=Math.random()};
  FX.stepS=dt=>{for(const q of sk)if(q.t<1){q.t+=dt/.2;q.me.material.uniforms.k.value=q.t;if(q.t>=1)q.me.visible=false}};
  /* 打撃の星 */
  const starG=(n,r0)=>{const sh=new THREE.Shape();for(let i=0;i<n*2;i++){const a=i/n*Math.PI,r=(i%2?r0:1)*(1+(i*7%5-2)*.09);i?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,Math.sin(a)*r)}return new THREE.ShapeGeometry(sh)};
  const flat=(c)=>new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{c:{value:new THREE.Color(...c)}},vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;void main(){gl_FragColor=vec4(c,.97);}'});
  const sA=starG(9,.46),stars=[];for(let i=0;i<6;i++){const o=new THREE.Group(),a=new THREE.Mesh(sA,flat(COL.red)),b=new THREE.Mesh(sA,flat(COL.paper));b.scale.setScalar(.66);b.position.z=.03;o.add(a,b);o.visible=false;scene.add(o);stars.push({o,t:1,a,b})}
  let sp=0;FX.hit=(s,y,k=1,c='red')=>{const q=stars[sp=(sp+1)%6];q.t=0;q.k=k*(AR.on&&!AR.side?.55:1);q.o.visible=true;q.a.material.uniforms.c.value.setRGB(...COL[c]);PATH.pos(s,.62,y,q.o.position);q.o.rotation.set(0,PATH.ang(s),R(0,6))};
  /* 衝撃波 */
  const rings=[];for(let i=0;i<4;i++){const me=new THREE.Mesh(new THREE.TorusGeometry(1,.09,6,40),flat(COL.paper));me.visible=false;scene.add(me);rings.push({me,t:1})}
  let rp=0;FX.ring=(s,y,k=4,c='paper',flatOn=true)=>{const q=rings[rp=(rp+1)%4];q.t=0;q.k=k;q.me.visible=true;q.me.material.uniforms.c.value.setRGB(...COL[c]);PATH.pos(s,flatOn?0:.2,y,q.me.position);q.me.rotation.set(flatOn?Math.PI/2:0,flatOn?0:PATH.ang(s),0)};
  FX.step=(dt,rd=dt)=>{const r2=Math.max(dt,rd*.75);FX.stepP(dt);FX.stepS(dt);for(const a of arcs)if(a.t<1){a.t+=Math.max(dt,rd*.7)/a.d;a.me.material.uniforms.k.value=a.t;if(a.t>=1)a.me.visible=false}
    for(const q of stars)if(q.t<1){q.t+=Math.max(dt,rd*.4)/.17;const k=q.t<.3?q.t/.3:1-(q.t-.3)/.7*.75;q.o.scale.setScalar(.95*q.k*k);if(q.t>=1)q.o.visible=false}
    for(const q of rings)if(q.t<1){q.t+=r2/.42;const e=1-Math.pow(1-q.t,3);q.me.scale.set(q.k*e+.1,q.k*e+.1,1+2*(1-q.t));if(q.t>=1)q.me.visible=false}};
  FX.COL=COL;FX.flat=flat;
}
