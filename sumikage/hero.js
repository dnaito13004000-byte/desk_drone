'use strict';
/* ===== 忍者：イラストのパーツを関節でつないで動かす ===== */
const PX=.00285; // イラスト1px = 3D空間での長さ（身長 約2.0）
const ATLAS_TEX=new THREE.Texture();ATLAS_TEX.generateMipmaps=true;ATLAS_TEX.minFilter=THREE.LinearMipmapLinearFilter;ATLAS_TEX.anisotropy=4;
const atlasReady=new Promise(r=>{const i=new Image();i.onload=()=>{ATLAS_TEX.image=i;ATLAS_TEX.needsUpdate=true;r(i)};i.src=ATLAS.src});
const RUN_TEX=new THREE.Texture();RUN_TEX.generateMipmaps=true;RUN_TEX.minFilter=THREE.LinearMipmapLinearFilter;RUN_TEX.anisotropy=4;
const runReady=new Promise(r=>{const i=new Image();i.onload=()=>{RUN_TEX.image=i;RUN_TEX.needsUpdate=true;r(i)};i.src=RUN.src});
function heroMat(ghost,tint=1,tex=ATLAS_TEX){return new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{t:{value:tex},uReal:U.uReal,uFog:U.uFog,uSc:U.uSc,uNz:U.uNz,uHc:U.uHc,uCc:U.uCc,fl:{value:0},op:{value:1},ti:{value:tint},gc:{value:new THREE.Color(.72,.16,.17)}},defines:ghost?{GHOST:1}:{},
  vertexShader:'varying vec2 v;varying float hy;void main(){v=uv;hy=(modelMatrix*vec4(position,1.)).y-modelMatrix[3].y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`precision highp float;varying vec2 v;varying float hy;uniform sampler2D t,uNz;uniform float fl,op,ti,uReal;uniform vec3 gc,uFog,uHc,uCc;${REAL_GLSL}void main(){vec4 c=texture2D(t,v,-.6);if(c.a<.5)discard;{float mx=max(c.g,c.b),rm=smoothstep(.12,.25,c.r-mx)*(1.-smoothstep(.52,.66,c.g/max(c.r,.01)))*step(.02,distance(uHc,vec3(.70,.24,.24)));c.rgb=mix(c.rgb,uHc*(c.r/.72),rm);float nt=(1.-smoothstep(.06,.14,max(c.r,mx)-min(c.r,min(c.g,c.b))))*(1.-smoothstep(.42,.60,mx));c.rgb*=mix(vec3(1.),uCc,nt);}
  #ifdef GHOST
  float l=dot(c.rgb,vec3(.33));gl_FragColor=vec4(mix(mix(vec3(.97,.90,.76),gc,op),gc*.55,smoothstep(.32,.12,l)*.35*op),.97);
  #else
  if(uReal>.5){vec3 q=toL(c.rgb*1.08)*ti*ti;float n=texture2D(uNz,v*9.).r;q*=.70+.62*n;vec3 lt=toL(uFog);lt=mix(vec3(dot(lt,vec3(.33))),lt,.45);q=mix(vec3(dot(q,vec3(.3,.55,.15))),q,.82);vec3 o=q*lt*(.78+.34*smoothstep(-.1,1.7,hy));gl_FragColor=vec4(mix(film(o),vec3(1.,.95,.86),fl),1.);return;}
  gl_FragColor=vec4(mix((c.rgb*1.10+.012)*vec3(ti,ti*.985,ti*1.01),vec3(1.,.95,.86),fl),1.);
  #endif
  }`})}
/* ===== 脚：1枚の絵を、股・膝・足首・つま先でなめらかに曲げる ===== */
const LEG={k:180,a:345,st:345/320,sole:41,ball:40,hw:.77,T:180*PX,S:165*PX,A:41*PX,B:40*PX}; // 膝・足首までの長さ(px)と実寸
class Leg{
  constructor(mat,z){const m=ATLAS.p.leg,W=this.W=15,H=this.H=50;this.m=m;const g=this.geo=new THREE.PlaneGeometry(1,1,W-1,H-1),uv=g.attributes.uv;this.rx=[];this.rv=[];
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i,x=i/(W-1)*m.w,y=j/(H-1)*m.h;uv.setXY(k,(m.x+x)/ATLAS.w,1-(m.y+y)/ATLAS.h);let dx=x-m.ox;const v=y-m.oy;dx*=lerp(LEG.hw,.96,sstep(170,214,v));this.rx.push(dx);this.rv.push(v<0?v:v<320?v*LEG.st:v+345-320)}
    this.pos=g.attributes.position;this.mesh=new THREE.Mesh(g,mat);this.mesh.position.z=z;this.mesh.frustumCulled=false;this.c=[]}
  /* th,sh,ft,toe はすべて地面に対する角度（度）。0が真下／足裏が水平 */
  bend(hx,hy,th,sh,ft,toe){const{W,H,rx,rv,c}=this,K=LEG.k,A=LEG.a,bw=40,a0=th*D2R,a1=sh*D2R,f=ft*D2R,fc=Math.cos(f),fs=Math.sin(f),t=(ft+toe)*D2R,tc=Math.cos(t),ts=Math.sin(t);
    // 中心線。膝のまわりは布が丸く曲がるように角度を連続させる
    const dir=v=>lerp(a0,a1,sstep(K-bw,K+bw,v));let px=0,py=0;c.length=0;const v0=rv[0];
    const ax=Math.sin(a0)*K+Math.sin(a1)*(A-K),ay=-Math.cos(a0)*K-Math.cos(a1)*(A-K);
    let v=v0;px=Math.sin(a0)*v0;py=-Math.cos(a0)*v0;let ex=0,ey=0,got=false;
    for(let j=0;j<H;j++){const dv=(j<H-1?rv[(j+1)*W]:rv[j*W]+8)-rv[j*W],a=dir(v);c.push(px,py,a);const m=dir(v+dv/2);if(!got&&v+dv>A){const q=(A-v);ex=ax-(px+Math.sin(m)*q);ey=ay-(py-Math.cos(m)*q);got=true}px+=Math.sin(m)*dv;py-=Math.cos(m)*dv;v+=dv}
    for(let j=0;j<H;j++){const vv=rv[j*W],k=sstep(K-bw,K+bw*1.4,vv),cx=c[j*3]+ex*k,cy=c[j*3+1]+ey*k,a=c[j*3+2],ca=Math.cos(a),sa=Math.sin(a),w=sstep(A-15,A+9,vv);
      for(let i=0;i<W;i++){const n=j*W+i,dx=rx[n];let x=cx+ca*dx,y=cy+sa*dx;
        if(w>0){const d=vv-A;let X=ax+fc*dx+fs*d,Y=ay+fs*dx-fc*d;const w2=sstep(LEG.ball-8,LEG.ball+8,dx);if(w2>0&&toe){const bx=ax+fc*LEG.ball+fs*(LEG.sole-8),by=ay+fs*LEG.ball-fc*(LEG.sole-8),ux=dx-LEG.ball,ud=d-(LEG.sole-8);X=lerp(X,bx+tc*ux+ts*ud,w2);Y=lerp(Y,by+ts*ux-tc*ud,w2)}x=lerp(x,X,w);y=lerp(y,Y,w)}
        this.pos.setXY(n,hx+x*PX,hy+y*PX)}}
    this.pos.needsUpdate=true}
}
/* 外套：根元から後ろへ流れ、先端ほど遅れて波打つ一枚布。da=0が真後ろへ水平、+90で真下に垂れる */
class Flap{
  constructor(mat,key,z,len){const m=ATLAS.p[key],s=m.s,W=this.W=15,H=this.H=7;this.len=len;const g=this.geo=new THREE.PlaneGeometry(1,1,W-1,H-1),uv=g.attributes.uv;this.rx=[];this.ry=[];
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i,x=i/(W-1)*m.w,y=j/(H-1)*m.h;uv.setXY(k,(m.x+x)/ATLAS.w,1-(m.y+y)/ATLAS.h);this.rx.push((x-m.ox)/s);this.ry.push(-(y-m.oy)/s)}
    this.pos=g.attributes.position;this.mesh=new THREE.Mesh(g,mat);this.mesh.position.z=z;this.mesh.frustumCulled=false}
  bend(x,y,base,da,wave,ph){const{W,H,rx,ry}=this;for(let i=0;i<W;i++){const v=Math.max(0,-rx[i]);let px=0,py=0,a=0;const n=8;for(let q=0;q<n;q++){const u=(q+.5)/n*v/this.len;a=(base+da*sstep(0,.45,u)+wave*u*Math.sin(ph-u*4.4))*D2R;px-=Math.cos(a)*v/n;py-=Math.sin(a)*v/n}
      if(v===0){a=base*D2R;px=Math.cos(a)*rx[i];py=Math.sin(a)*rx[i]}const ca=Math.cos(a),sa=Math.sin(a);for(let j=0;j<H;j++){const k=j*W+i,h=ry[k];this.pos.setXY(k,x+(px-sa*h)*PX*1.12,y+(py+ca*h)*PX*1.12)}}
    this.pos.needsUpdate=true}
}
/* 足首の行き先から、股と膝の角度を逆算する */
function legIK(dx,dy){const T=LEG.T,S=LEG.S,l=clamp(Math.hypot(dx,dy),.24,T+S-.004),b=Math.atan2(dx,-dy),k=Math.acos(clamp((T*T+l*l-S*S)/(2*T*l),-1,1)),th=b+k,kx=Math.sin(th)*T,ky=-Math.cos(th)*T,ex=Math.sin(b)*l,ey=-Math.cos(b)*l;return[th/D2R,Math.atan2(ex-kx,-(ey-ky))/D2R]}
/* ===== 走りの一周期：参考の6コマを順に通る =====
   .00 着地 → .08[1] → .17[3] 体の下へ → .365 蹴り出し → .39[2] 膝を前へ → .46[6] 空中で大開脚 → .50 反対の足が着地 → .58[4] → .67[5] → .89[2] → .95[6]
   接地中は「つま先の付け根」を地面に固定するので、足が滑らない。腰と頭の高さはほぼ一定 */
const GAIT={T:.62,touch:1.42,ST:.365,L:3.888}; // 最高速度での1サイクル(秒)、接地中に足が後ろへ動く長さ、接地の割合と歩幅の基準
const SW=[[.39,-.86,.35,-102],[.42,-.925,.45,-114],[.46,-.955,.565,-123],[.52,-.93,.50,-114],[.575,-.84,.445,-106],[.63,-.46,.53,-112],[.68,-.165,.60,-116],[.73,.0,.575,-110],[.80,.105,.48,-107],[.86,.155,.425,-105],[.895,.32,.40,-72],[.925,.62,.335,-20],[.95,.83,.27,16],[.975,.79,.195,7]]; // 位相, 前後, 高さ, 足の角度
const HIP=[[0,.722],[.10,.705],[.20,.713],[.365,.742],[.44,.748]]; // 位相, 腰の高さ（左右の足で同じ動きをくり返す）
/* 接地の割合STが変わっても、着地・蹴り出しの瞬間に合うよう位相を読み替える */
const warp=(p,ST)=>p<ST?p/ST*GAIT.ST:GAIT.ST+(p-ST)/(1-ST)*(1-GAIT.ST);
const warpH=(p,ST)=>{p=(p%.5+.5)%.5;return p<ST?p/ST*GAIT.ST:GAIT.ST+(p-ST)/Math.max(.02,.5-ST)*(.5-GAIT.ST)};
function hipH(p){const n=HIP.length,g=i=>{const k=((i%n)+n)%n,w=Math.floor(i/n);return[HIP[k][0]+w*.5,HIP[k][1]]};let i=n-1;while(p<HIP[i][0])i--;const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),dt=c[0]-b[0],u=(p-b[0])/dt,u2=u*u,u3=u2*u,m0=(c[1]-a[1])/(c[0]-a[0])*dt,m1=(d[1]-b[1])/(d[0]-b[0])*dt;return(2*u3-3*u2+1)*b[1]+(u3-2*u2+u)*m0+(-2*u3+3*u2)*c[1]+(u3-u2)*m1}
function gait(p,L,ST,o){p-=Math.floor(p);const B=LEG.B,A=LEG.A,b0=.03,len=L*ST,x0=len*.437,kx=clamp(L/GAIT.L,.55,1.04);
  const st=q=>{const ft=q<.2?lerp(-8,-17,q/.2):q<.47?-17*(1-sstep(.2,.47,q)):-75*sstep(.47,1,q),f=ft*D2R,bx=x0-len*q;return[bx-(B*Math.cos(f)+(A-b0)*Math.sin(f)),b0-(B*Math.sin(f)-(A-b0)*Math.cos(f)),ft]};
  if(p<ST){const r=st(p/ST);o.x=r[0];o.y=r[1];o.ft=r[2];o.toe=Math.max(0,-r[2]*.92);o.c=true;return o}
  const w=warp(p,ST),S=GAIT.ST,e=st(1),e0=st(.93),s=st(0),s1=st(.07),h=.07*S,K=[[S-h,...e0],[S,...e],...SW.map(z=>[z[0],z[1]*kx,z[2],z[3]]),[1,...s],[1+h,...s1]];let i=1;while(w>K[i+1][0])i++;const a=K[i-1],b=K[i],c=K[i+1],d=K[Math.min(K.length-1,i+2)],dt=c[0]-b[0],u=(w-b[0])/dt,u2=u*u,u3=u2*u,H=n=>{const m0=(c[n]-a[n])/(c[0]-a[0])*dt,m1=(d[n]-b[n])/(d[0]-b[0])*dt;return(2*u3-3*u2+1)*b[n]+(u3-2*u2+u)*m0+(-2*u3+3*u2)*c[n]+(u3-u2)*m1};
  o.x=H(1);o.y=Math.max(.06,H(2));o.ft=H(3);o.toe=w<S+.06?lerp(68,0,sstep(S,S+.06,w)):0;o.c=false;return o}
/* 各パーツ：親、元絵の中での関節の位置、絵の中での腕や脚の傾き、重ね順 */
const LIMB={farmK:54,slv:0,thighN:-17.7,thighF:-9.5,shinN:-11.5,shinF:-1.5,uarm1:-18.3,farm1:1.3,farmF:11.5,farm10:88};
const POSE0={lean:0,torso:0,head:0,uaN:-18.3,faN:1.3,uaF:15,faF:11.5,thN:-17.7,shN:-11.5,thF:-9.5,shF:-1.5,ftN:0,ftF:0,toN:0,toF:0,sash:0,tw:1,spin:0,cx:0,mA:44,mW:4,lx:0,ly:94,pw:0,hy:450,sx:0,sn:8,sf:64,bow:0};
const POSES={
  idle:{...POSE0},
  stance:{mA:36,lean:-8,torso:-4,head:8,uaN:-38,faN:32,uaF:34,faF:92,thN:-20,shN:-40,ftN:-14,toN:14,thF:38,shF:-6,ftF:0,sash:-6,tw:.85},
  rise:{mA:46,lean:-12,torso:-10,head:10,uaN:-78,faN:-52,uaF:-60,faF:-34,thN:78,shN:-28,ftN:-44,thF:-14,shF:-58,ftF:-86,sash:-30,tw:.7},
  fall:{mA:-26,mW:9,lean:-6,torso:0,head:6,uaN:-118,faN:-96,uaF:104,faF:138,thN:52,shN:-26,ftN:-34,thF:-6,shF:-70,ftF:-82,sash:-70,tw:.75},
  tuck:{mA:10,lean:-30,torso:-34,head:-14,uaN:40,faN:80,uaF:50,faF:88,thN:108,shN:-30,ftN:-46,thF:96,shF:-44,ftF:-60,sash:-60,tw:.6},
  p1a:{lean:-4,torso:12,head:4,uaN:-70,faN:40,uaF:60,faF:100,thN:-14,shN:-44,ftN:-16,toN:16,thF:42,shF:-12,sash:20,tw:1},
  p1b:{mA:4,mW:8,lean:-20,torso:-14,head:16,uaN:96,faN:90,uaF:-58,faF:10,thN:-40,shN:-56,ftN:-44,toN:44,thF:62,shF:-6,sash:-44,tw:.55},
  p2a:{mA:18,lean:-14,torso:-14,head:10,uaN:70,faN:120,uaF:-50,faF:30,thN:-30,shN:-50,ftN:-30,toN:30,thF:54,shF:-8,sash:-30,tw:.6},
  p2b:{mA:2,mW:8,lean:-24,torso:6,head:16,uaN:-86,faN:-60,uaF:104,faF:96,thN:-42,shN:-60,ftN:-48,toN:48,thF:66,shF:-4,sash:30,tw:1.1},
  kka:{lean:8,torso:-6,head:4,uaN:-60,faN:-20,uaF:50,faF:100,thN:92,shN:-46,ftN:-60,thF:6,shF:-24,sash:20,tw:.7},
  kkb:{mA:40,mW:9,lean:24,torso:10,head:-14,uaN:-96,faN:-72,uaF:-30,faF:40,thN:106,shN:98,ftN:72,thF:-2,shF:-14,sash:-70,tw:.6},
  aka:{lean:10,torso:0,head:0,uaN:-90,faN:-60,uaF:60,faF:110,thN:98,shN:-34,ftN:-50,thF:30,shF:-74,ftF:-90,sash:-40,tw:.7},
  akb:{mA:14,mW:9,lean:34,torso:4,head:-26,uaN:-130,faN:-108,uaF:-20,faF:30,thN:88,shN:80,ftN:52,thF:62,shF:-58,ftF:-76,sash:-100,tw:.6},
  duck:{lean:-24,torso:-10,head:10,uaN:-46,faN:38,uaF:34,faF:86,thN:98,shN:-26,ftN:0,thF:50,shF:-90,ftF:-84,toF:78,sash:-30,tw:.7,mA:14},
  hurt:{mA:20,mW:9,lean:26,torso:10,head:20,uaN:60,faN:84,uaF:70,faF:100,thN:46,shN:-16,ftN:-10,thF:18,shF:-44,ftF:-40,sash:50,tw:.9},
  hang:{lean:-2,torso:0,head:18,uaN:-40,faN:50,uaF:46,faF:120,thN:-26,shN:-22,thF:22,shF:-4,sash:0,tw:.9},
  /* 走り幅跳び：走りの体のまま、前足を高く、後ろ足を伸ばして跳ぶ */
  leap:{mA:20,mW:7,body:1,lean:-36,torso:-15,head:4,uaN:-88,faN:-74,uaF:15,faF:140,thN:80,shN:36,ftN:14,thF:-76,shF:-88,ftF:-122,sash:-60,tw:.4,cx:-24,ly:42,lx:-30,pw:4,bow:-8,sx:0,sn:6,sf:78},
  dive:{mA:2,mW:9,body:1,lean:-32,torso:-13,head:3,uaN:-92,faN:-60,uaF:22,faF:138,thN:84,shN:-20,ftN:-40,thF:-60,shF:-78,ftF:-106,sash:-88,tw:.4,cx:-20,ly:42,lx:-30,pw:3,bow:14,sx:0,sn:6,sf:76},
  /* 急停止：かかとで踏ん張って滑る */
  skid:{mA:38,mW:8,lean:10,torso:12,head:-6,uaN:-52,faN:-14,uaF:62,faF:104,thN:66,shN:44,ftN:14,thF:40,shF:-62,ftF:-34,toF:34,sash:64,tw:.8,ly:88},
};
/* 腕の振り：参考の6コマから測った角度（度）。[位相, 上腕, 前腕] を手前の腕・奥の腕それぞれに持つ */
const ARM_N=[[.08,-86,-73],[.18,-94,-15],[.27,-40,74],[.37,13,136],[.46,15,137],[.58,-1,128],[.67,-66,48],[.76,-90,-34],[.88,-90,-76],[.97,-88,-74]];
const ARM_F=[[.08,-84,-66],[.17,-84,-15],[.27,-34,78],[.37,13,138],[.46,15,140],[.58,-2,129],[.67,-22,42],[.76,-66,-18],[.87,-88,-70],[.96,-89,-73]];
/* くり返す動きをなめらかにつなぐ */
function loop3(K,p){const n=K.length;p-=Math.floor(p);let i=n-1;while(i>=0&&K[i][0]>p)i--;const g=j=>{const q=((j%n)+n)%n;return[K[q][0]+Math.floor(j/n),K[q][1],K[q][2]]},a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),h=c[0]-b[0],u=(p-b[0])/h,u2=u*u,u3=u2*u;
  return[1,2].map(k=>{const s=(x,y,z)=>{const e=(y[k]-x[k])/(y[0]-x[0]),f=(z[k]-y[k])/(z[0]-y[0]);return e*f<=0?0:2*e*f/(e+f)*h};return(2*u3-3*u2+1)*b[k]+(u3-2*u2+u)*s(a,b,c)+(-2*u3+3*u2)*c[k]+(u3-u2)*s(b,c,d)})}
function runPose(ph,L,o){const c=Math.cos,s=Math.sin,w=TAU*ph,ST=o.ST||GAIT.ST,n=gait(ph,L,ST,o.gn||(o.gn={})),f=gait(ph+.5,L,ST,o.gf||(o.gf={})),sl=o.sl||0,ac=o.ac||0;n.y+=n.x*sl;f.y+=f.x*sl;
  const q=warpH(ph,ST)+(((ph%1)+1)%1>=.5?.5:0),t=w-TAU*.44,ex=c(2*t),hj=hipH(warpH(ph,ST))-.012*ac,pw=6*c(t+Math.PI),[tn,sn]=legIK(n.x-pw*PX,n.y-hj),[tf,sf]=legIK(f.x+pw*PX,f.y-hj);
  const[un,an]=loop3(ARM_N,q),[uf,af]=loop3(ARM_F,q+.5);
  return Object.assign(o,{body:1,lean:-36-4*ac,torso:-20-2.2*ex-sl*18,head:3-ex,uaN:un,faN:an,uaF:uf,faF:af,thN:tn,shN:sn,ftN:n.ft,toN:n.toe,thF:tf,shF:sf,ftF:f.ft,toF:f.toe,sash:-58+8*s(2*w+.4),tw:.4,spin:0,cx:-34,mA:24+7*ex,mW:7,lx:-30,ly:42,pw,hy:hj/PX+42,sn:28+24*Math.sin((un+36)*D2R*1.6),sf:38+42*Math.sin((uf+36)*D2R*1.6),sx:0,bow:5*s(2*w-.5)})}
/* 位相→コマ番号。着地と集めるコマは短く、宙に浮くコマは長く見せて緩急をつける */
function runCel(p){p-=Math.floor(p);const s=p>=.5?4:0,h=(p-(s?.5:0))*2,K=[0,.21,.42,.68,1];let i=0;while(h>=K[i+1]&&i<3)i++;return s+i+Math.min(.999,(h-K[i])/(K[i+1]-K[i]))}
/* ===== 走り：描かれた8枚の絵をコマ送りで見せる =====
   0 着地 1 体の下に集める 2 蹴って膝を前へ 3 空中で大開脚 4〜7 左右を入れ替えて同じ流れ。
   コマの間も止まって見えないよう、接地中は足元を地面と一緒に後ろへ送り、空中では脚をわずかに開いていく */
class RunCel{
  constructor(ghost){const W=this.W=13,H=this.H=13;this.U=.00186/RUN.s;this.mat=heroMat(ghost,1,RUN_TEX);this.g=new THREE.Group();const geo=this.geo=new THREE.PlaneGeometry(1,1,W-1,H-1);this.pos=geo.attributes.position;this.uv=geo.attributes.uv;this.mesh=new THREE.Mesh(geo,this.mat);this.mesh.frustumCulled=false;this.g.add(this.mesh);this.g.visible=false;this.f=-1;this.form=0;this.knot=new THREE.Object3D();this.g.add(this.knot);this.at={x:0,y:0}}
  /* v=コマ番号(小数はそのコマの中の進み具合) push=接地中に足元を送る量 */
  set(form,v,push,bob){const U=this.U,{W,H,pos,uv}=this,n=Math.floor(v)%8,u=v-Math.floor(v)-.5,m=RUN.f[form][n],s=RUN.s,ox=870*s,oy=868*s,hip=500*s,fly=n%4>1;
    if(this.f!==n||this.form!==form){this.f=n;this.form=form;for(let j=0;j<H;j++)for(let i=0;i<W;i++)uv.setXY(j*W+i,(m.x+i/(W-1)*m.w)/RUN.w,1-(m.y+j/(H-1)*m.h)/RUN.h);uv.needsUpdate=true}
    for(let j=0;j<H;j++){const cy=m.t+j/(H-1)*m.h,d=clamp((cy-hip)/(oy-hip)),y=(oy-cy)*U+bob*(fly?1:1-d);for(let i=0;i<W;i++){let x=(m.l+i/(W-1)*m.w-ox)*U;if(fly)x*=1+.10*u*sstep(.0,.6,clamp((cy-440*s)/(200*s)));else x-=push*u*Math.pow(d,1.15);pos.setXYZ(j*W+i,x,y,0)}}pos.needsUpdate=true;
    this.at.x=(m.k[0]-ox)*U;this.at.y=(oy-m.k[1])*U+bob;this.knot.position.set(this.at.x,this.at.y,0)}
}
class Rig{
  constructor(ghost=false){
    this.g=new THREE.Group();this.flip=new THREE.Group();this.g.add(this.flip);this.mat=heroMat(ghost);this.matF=ghost?this.mat:heroMat(false,.74);this.pose={...POSE0};this.parts={};this.cel=null;
    const mk=(k,z)=>{const m=ATLAS.p[k],geo=new THREE.PlaneGeometry(m.w*PX,m.h*PX);geo.translate((m.w/2-m.ox)*PX,(m.oy-m.h/2)*PX,0);
      const uv=geo.attributes.uv;for(let i=0;i<4;i++)uv.setXY(i,(m.x+uv.getX(i)*m.w)/ATLAS.w,1-(m.y+(1-uv.getY(i))*m.h)/ATLAS.h);
      const me=new THREE.Mesh(geo,(k==='uarm1'||k==='farmF'||k==='farmK'||k==='slv')&&z<0?this.matF:this.mat);me.position.z=z;me.frustumCulled=false;return me};
    const node=(name,parent,x,y,arts)=>{const n=new THREE.Group();n.position.set(x*PX,-y*PX,0);n.userData.x=x;parent.add(n);const o={n,art:{}};for(const[k,z]of arts){const m=mk(k,z);n.add(m);o.art[k]=m}this.parts[name]=o;return n};
    this.rig=new THREE.Group();this.flip.add(this.rig);this.hips=new THREE.Group();this.rig.add(this.hips);
    const h=this.hips;
    node('thF',h,28,94,[['thighF',-.05]]);node('shF',this.parts.thF.n,-35,208,[['shinF',-.056]]);
    node('thN',h,-39,94,[['thighN',-.02]]);node('shN',this.parts.thN.n,-64,200,[['shinN',-.026],['shinF',-.0262]]);
    node('hip',h,0,17,[['hip1',0]]);node('hipC',h,0,0,[['hipC',-.034]]);
    this.legF=new Leg(this.matF,-.05);this.legN=new Leg(this.mat,-.02);h.add(this.legF.mesh,this.legN.mesh);
    node('sash',h,21,0,[['sash1',.012],['sash10',.012]]);
    const t=node('torso',h,0,0,[['torso1',.02],['torso10',.02],['torsoC',.02]]);
    node('uaF',t,43,-98,[['uarm1',-.036],['slv',-.036]]);node('faF',this.parts.uaF.n,-34,103,[['farmF',-.03],['farmK',-.03]]);
    node('head',t,-12,-166,[['head1',.03]]);node('head10',t,66.7,-140.7,[['head10',.03]]);
    node('headC',t,75,-141,[['headC',.03]]);node('bow',t,-60,-26,[['bowC',-.012]]);node('pouch',t,-60,1,[['pouchC',.024]]);node('tail',t,51,39,[['tailC',.016]]);
    node('kun',h,-24,14,[['kunais',.014]]);
    node('uaN',t,-76,-113,[['uarm1',.05],['slv',.052]]);node('faN',this.parts.uaN.n,-34,103,[['farm1',.058]]);
    node('fa10',t,70.7,-98,[['farm10',.016]]);
    this.knot=new THREE.Object3D();this.parts.head.n.add(this.knot);this.knot.position.set(-22*PX,64*PX,0);
    this.knot10=new THREE.Object3D();this.parts.head10.n.add(this.knot10);this.knot10.position.set(-33*PX,44*PX,0);
    this.knotC=new THREE.Object3D();this.parts.headC.n.add(this.knotC);this.knotC.position.set(-12*PX,60*PX,0);
    this.mant=new Flap(this.mat,'mant',.026,290);h.add(this.mant.mesh);this.mt=0;
    this.cels={};for(const k of['crouch','stand10','throw10']){const m=mk(k,.03);m.visible=false;this.flip.add(m);this.cels[k]=m}
    const kn={crouch:[588-530,868-366],stand10:[868-890,862-205],throw10:[1307-1250,868-412]};this.celKnot={};for(const k in kn){const o=new THREE.Object3D();o.position.set(kn[k][0]*PX,kn[k][1]*PX,0);this.cels[k].add(o);this.celKnot[k]=o}
    // 走りのコマ絵と、それに付ける帯・マント・小物
    const rc=this.rc=new RunCel(ghost);this.flip.add(rc.g);this.rcOn=false;const add=(k,z)=>{const m=mk(k,z);rc.g.add(m);return m};this.rs1=add('sash1',.02);this.rs10=add('sash10',.02);this.rp1=add('pouchC',.016);this.rk10=add('kunais',.024);this.rs1.scale.setScalar(.74);this.rs10.scale.setScalar(.84);this.rp1.scale.setScalar(.85);this.rk10.scale.setScalar(.9);this.mantR=new Flap(this.mat,'mant',-.012,290);rc.g.add(this.mantR.mesh);
    this.sq=1;this.sqv=0;this.setForm(1);
  }
  setForm(f){this.form=f;this.setBody(this.body||0,true);const t=f===10;
    this.mant.mesh.visible=t}
  /* body 0=正面寄りの体（立ち・攻撃） 1=前傾の体（走り） */
  setBody(b,force){if(this.body===b&&!force)return;this.body=b;const p=this.parts,t=this.form===10,c=b===1||t&&b===2,g=t,v=(n,k,on)=>p[n].art[k].visible=on;
    v('torso','torso1',!t&&!c);v('torso','torsoC',!t&&c);v('torso','torso10',t);v('head','head1',!t&&!c);v('headC','headC',!t&&c);p.head10.n.visible=t;
    v('hip','hip1',!c);v('hipC','hipC',c);v('bow','bowC',!t&&c);v('pouch','pouchC',!t&&c);v('tail','tailC',!t&&c);
    v('uaN','uarm1',!t);v('faN','farm1',!t||g);p.fa10.n.visible=t&&!g;v('sash','sash1',!t&&!c);v('sash','sash10',t);v('kun','kunais',t&&c);v('uaF','uarm1',!t);v('uaF','slv',t);v('faF','farmF',true);v('faF','farmK',false);v('uaN','slv',t)}
  /* 走りのコマ絵に切り替える（v=nullで関節の体に戻す） */
  setRun(v,push=0){const on=v!=null;this.rcOn=on;this.rc.g.visible=on;this.rig.visible=!on&&!this.cel;if(!on)return;const t=this.form===10,c=this.rc,w=v/8*TAU,s2=Math.sin(2*w+.6),bob=.022*Math.cos(2*(w-TAU*.40));c.set(this.form,v,push,bob);
    this.rs1.visible=this.rp1.visible=!t;this.rs10.visible=this.rk10.visible=this.mantR.mesh.visible=t;const U=c.U,x=c.at.x,y=c.at.y,p=(o,dx,dy,a)=>{o.position.x=x+dx*U;o.position.y=y-dy*U;o.rotation.z=a*D2R};
    if(t){p(this.rs10,-96,132,-20+9*s2);p(this.rk10,-122,140,-30+8*s2);this.mantR.bend(x+14*U,y-34*U,3,9+7*Math.cos(2*w),15,this.mt)}else{p(this.rs1,-100,130,-60+10*s2);p(this.rp1,-136,124,-14+5*s2)}}
  /* ポーズを当てる。走り以外は、足裏の高さから腰の高さを自動計算する */
  apply(P,face,{ground=true,rest=false,lift=0}={}){
    const p=this.parts,r=(n,a)=>{p[n].n.rotation.z=a*D2R},t10=this.form===10,C=P.body===1||t10&&P.body===2,G2=P.body===2,off=t10?25:C?28.5:0,set=(n,x,y)=>p[n].n.position.set(x*PX,-y*PX,0);
    this.setBody(P.body||0);this.flip.scale.x=face;const tw=P.tw,T0=P.lean+P.torso+(t10&&P.body===1?8:0);
    if(P.body===1){set('uaN',P.sn,-106);set('uaF',P.sf,-102)}else if(C||t10){set('uaN',(t10?26:8)+P.sx,t10?-98:-90);set('uaF',(t10?62:64)-P.sx,t10?-96:-90)}else{set('uaN',lerp(-30,-76,tw)+(G2?P.sx:0),-113);set('uaF',lerp(4,43,tw)-(G2?P.sx:0),-98)}
    p.torso.art.torso1.scale.x=lerp(.84,1,clamp(tw));
    r('torso',T0+off);r('hip',P.lean*.5);r('hipC',P.lean*.85);r('sash',t10?P.sash*.3+10:P.sash);
    r('head',P.lean*.35+P.head-(T0+off));r('headC',P.head-(T0+off));r('head10',P.lean*.2+P.head+4-(T0+off));
    r('bow',P.bow*1.3+6);r('kun',-26+P.bow*2.2);r('pouch',P.bow*.7);r('tail',P.sash+14-(T0+off));
    r('uaN',P.uaN-LIMB.uarm1-(T0+off));r('faN',P.faN-LIMB.farm1-(P.uaN-LIMB.uarm1));
    const aF=t10?LIMB.slv:LIMB.uarm1,bF=LIMB.farmF;r('uaF',P.uaF-aF-(T0+off));r('faF',P.faF-bF-(P.uaF-aF));p.faF.n.position.x=(t10?0:-34)*PX;p.faF.n.position.y=-(t10?92:103)*PX;
    if(t10){r('uaN',P.uaN-(T0+off));const q=P.uaN*D2R-(T0+off)*D2R,n=p.uaN.n.position;p.fa10.n.position.set(n.x+Math.sin(q)*90*PX,n.y-Math.cos(q)*90*PX,0)}else set('fa10',70.7,-98);if(t10){set('faN',0,88);r('faN',P.faN-LIMB.farm1-P.uaN)}else set('faN',-34,103);p.fa10.art.farm10.position.z=C?.05:.016;
    r('fa10',(t10?(C?P.faN:clamp(P.faN,10,96)):0)-LIMB.farm10-(T0+off));
    this.matF.uniforms.ti.value=rest||this.matF===this.mat?1:.74;
    if(t10){const q=(T0+off)*D2R,L1=P.body===1,rx=L1?6:-4.3,ry=L1?118:141,mx=rx*Math.cos(q)-ry*Math.sin(q),my=rx*Math.sin(q)+ry*Math.cos(q),b=L1?29:(T0+off)*.4+4;this.mant.bend(mx*PX,my*PX,b,P.mA-b,P.mW*2.2,this.mt)}
    // 脚
    for(const n of['thN','shN','thF','shF'])p[n].n.visible=rest;this.legN.mesh.visible=this.legF.mesh.visible=!rest;
    if(rest){p.shN.art.shinN.visible=true;p.shN.art.shinF.visible=false;set('thN',-39,94);set('thF',28,94);r('thN',P.thN-LIMB.thighN);r('shN',P.shN-LIMB.shinN-(P.thN-LIMB.thighN));r('thF',P.thF-LIMB.thighF);r('shF',P.shF-LIMB.shinF-(P.thF-LIMB.thighF))}
    else{const xn=C||G2?P.lx+P.pw:lerp(-14,-34,tw),xf=C||G2?P.lx-P.pw:lerp(8,24,tw);this.legN.bend(xn*PX,-P.ly*PX,P.thN,P.shN,P.ftN,P.toN);this.legF.bend(xf*PX,-P.ly*PX,P.thF,P.shF,P.ftF,P.toF)}
    const leg=(th,sh,ft)=>{const f=ft*D2R;return P.ly+LEG.k*Math.cos(th*D2R)+(LEG.a-LEG.k)*Math.cos(sh*D2R)+LEG.sole*Math.cos(f)+(f<0?-34*Math.sin(f):20*Math.sin(f))};
    const H=rest?457:Math.max(leg(P.thN,P.shN,P.ftN),leg(P.thF,P.shF,P.ftF));
    this.hipH=damp(this.hipH??H,ground?H:lerp(H,425,.4),40,1/60);if(P.rw)this.hipH=lerp(this.hipH,P.hy,P.rw);
    this.rig.position.y=this.hipH*PX+lift;this.rig.position.x=P.cx*PX;
    // 宙返り
    this.rig.rotation.z=0;if(P.spin){const c=this.hipH*PX+.25;this.rig.rotation.z=P.spin;const y=this.rig.position.y,x=this.rig.position.x;const dy=y-c-lift;this.rig.position.x=x-Math.sin(P.spin)*dy;this.rig.position.y=c+lift+Math.cos(P.spin)*dy}
  }
  showCel(k){if(this.cel===k)return;if(this.cel)this.cels[this.cel].visible=false;this.cel=k;this.rig.visible=!k;if(k){this.cels[k].visible=true}this.sqv+=k?3.2:-1.5}
  squash(dt){this.sqv+=(1-this.sq)*260*dt-this.sqv*18*dt;this.sq=clamp(this.sq+this.sqv*dt,.72,1.28);this.g.scale.set(2-this.sq,this.sq,1)}
  knotObj(){return this.rcOn?this.rc.knot:this.cel?this.celKnot[this.cel]:this.form===10?this.knot10:this.body===1?this.knotC:this.knot}
}
/* 赤い鉢巻：重さと風で揺れる帯 */
class Ribbon{
  constructor(n,len,w,ph,amp=.25,sag=.1){this.amp=amp;this.sag=sag;this.n=n;this.seg=len/n;this.w=w;this.ph=ph;this.p=[];for(let i=0;i<=n;i++)this.p.push({x:0,y:0,ox:0,oy:0});
    const g=this.geo=new THREE.BufferGeometry();this.pos=new Float32Array((n+1)*6);this.sh=new Float32Array((n+1)*2);g.setAttribute('position',new THREE.BufferAttribute(this.pos,3));g.setAttribute('s',new THREE.BufferAttribute(this.sh,1));
    const ix=[];for(let i=0;i<n;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(ix);
    this.mesh=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{uNz:U.uNz,uReal:U.uReal,uFog:U.uFog,uSc:U.uSc,uHc:U.uHc},vertexShader:'attribute float s;varying float k;varying vec2 q;void main(){k=s;q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`precision highp float;varying float k;varying vec2 q;uniform sampler2D uNz;uniform float uReal;uniform vec3 uFog,uHc;${REAL_GLSL}void main(){float rd=step(distance(uHc,vec3(.70,.24,.24)),.02);vec3 c=mix(uHc*vec3(.63,.6,.66),uHc,smoothstep(.42,.5,k));c*=.9+.3*(texture2D(uNz,q*.9).r-.3);if(uReal>.5){float f=.72+.75*texture2D(uNz,vec2(q.x*.55,q.y*2.6)).r;c=film(toL(c)*mix(vec3(.60),vec3(.62,.34,.36),rd)*f*(toL(uFog)*.62+sunC(uFog)*.12));}gl_FragColor=vec4(c,1.);}`}));this.mesh.frustumCulled=false}
  reset(x,y,f){this.p.forEach((a,i)=>{a.x=a.ox=x-f*i*this.seg*.9;a.y=a.oy=y+.1*Math.sin(i*.6)})}
  /* run=1で走行中。後ろへ水平に流し、先端ほど遅れて小さく波打つ。lim は結び目より上に出てよい高さ */
  step(x,y,face,dt,t,wind,grav=2.4,run=0,ph=0,lim=9){const P=this.p,n=this.n,d=Math.min(dt,.033);if(Math.hypot(P[0].x-x,P[0].y-y)>3)this.reset(x,y,face);
    const mx=x-P[0].x,my=y-P[0].y;P[0].x=x;P[0].y=y;const dr=Math.pow(.05,d),calm=1-.85*run;
    if(d>0)for(let i=1;i<=n;i++){const a=P[i],vx=(a.x-a.ox)*dr,vy=(a.y-a.oy)*dr;a.ox=a.x;a.oy=a.y;const k=i/n;
      const wx=wind-face*3.4*(1-k)+Math.sin(t*3.1+i*.55+this.ph)*2.2*calm,wy=(Math.sin(t*4.3-i*.75+this.ph)*(5+Math.abs(wind)*.3)+2.6*(1-k)-grav)*calm;
      a.x+=vx+wx*d*d*3;a.y+=vy+wy*d*d*3;
      if(run>0){const g=run*(1-Math.exp(-d*(30-19*k))),amp=this.amp*Math.pow(k,1.5),ty=y-this.sag*k+amp*Math.sin(TAU*ph-k*4.6+this.ph),tx=x-face*i*this.seg*.985;a.x+=mx*run*(1-.10*k);a.ox+=mx*run*(1-.10*k);a.y+=my*run*(1-.8*k);a.x+=(tx-a.x)*g;a.y+=(ty-a.y)*g}
      const top=y+lim*(run>0?lerp(1,.35+.65*k,run):1);if(a.y>top){a.y=top+(a.y-top)*Math.exp(-d*26);if(a.oy<a.y)a.oy=a.y-(a.y-a.oy)*.3}}
    for(let k=0;k<5;k++)for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1e-4,e=(l-this.seg)/l;if(i===1){b.x-=dx*e;b.y-=dy*e}else{a.x+=dx*e*.4;a.y+=dy*e*.4;b.x-=dx*e*.6;b.y-=dy*e*.6}}
    this.t=t}
  draw(ox,oy,z){const P=this.p,n=this.n,t=this.t||0;for(let i=0;i<=n;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(n,i+1)];let nx=-(b.y-a.y),ny=b.x-a.x;const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;
      const u=i/n,tw=Math.sin(u*7.2-t*2.4+this.ph),w=this.w*(u<.08?.5+u*6:1)*(1-.35*u)*(.52+.48*Math.abs(tw))*(u>.97?.35:1);const x=P[i].x-ox,y=P[i].y-oy;
      this.pos.set([x+nx*w,y+ny*w,z,x-nx*w,y-ny*w,z],i*6);this.sh[i*2]=this.sh[i*2+1]=.5+.5*tw}
    this.geo.attributes.position.needsUpdate=true;this.geo.attributes.s.needsUpdate=true}
}
