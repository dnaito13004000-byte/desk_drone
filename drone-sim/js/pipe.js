// 架空の下水道管。立坑の足場から出発し、直径3.4mの管の中を調べる
import {THREE,V3,D,cam,Q,clamp,lerp,sst,hash,noise,fbm,baseScene,Batch,box,mat4,canvasTex,tex,rockGeo,waves,NOISE2,mergeGeometries,pause} from './engine.js';
import {mats,cyl,sph,rbox,std} from './props.js';
import {darkKit,motes,spray} from './tight.js';
const {PI,sin,cos,abs,min,max,hypot,exp,atan2,sqrt,floor,round}=Math,mix=a=>a.map(v=>[Math.random(),v]).sort((p,q)=>p[0]-q[0]).map(v=>v[1]);
const RAD=1.7,DS=.25,SH=2.6,SC0=-2.35,WL0=-.86,JN=2.4,SJ=98.4,HC=122,END=131,PL=-.42,TOP=10.5; // SJ=ずれた継ぎ目、HC=崩れた所、END=土砂で行き止まり
// 中心線：まっすぐ→右→まっすぐ→左→まっすぐ
const PATH=(()=>{const X=[],Z=[],TX=[],TZ=[];let x=0,z=0,a=0;for(const[l,k]of[[30,0],[20,-1/30],[26,0],[26,1/34],[34,0]])for(let i=0;i<l/DS;i++){X.push(x);Z.push(z);TX.push(-sin(a));TZ.push(-cos(a));a+=k*DS;x-=sin(a)*DS;z-=cos(a)*DS}
  const x0=(min(...X)+max(...X))/2,z0=(min(...Z)+max(...Z))/2;return{X:X.map(v=>v-x0),Z:Z.map(v=>v-z0),TX,TZ,n:X.length}})();
const at=s=>{const u=s/DS,i=clamp(floor(u),0,PATH.n-2),f=u-i,x=lerp(PATH.X[i],PATH.X[i+1],clamp(f,0,1)),z=lerp(PATH.Z[i],PATH.Z[i+1],clamp(f,0,1)),g=clamp(f,0,1),tx=lerp(PATH.TX[i],PATH.TX[i+1],g),tz=lerp(PATH.TZ[i],PATH.TZ[i+1],g),e=s<0?s:s>(PATH.n-1)*DS?s-(PATH.n-1)*DS:0;return[x+tx*e,z+tz*e,tx,tz]};
const loc=(x,z)=>{let b=0,bd=1e18;const{X,Z}=PATH;for(let i=0;i<PATH.n;i+=4){const d=(x-X[i])**2+(z-Z[i])**2;if(d<bd){bd=d;b=i}}for(let i=max(0,b-4),e=min(PATH.n-1,b+4);i<=e;i++){const d=(x-X[i])**2+(z-Z[i])**2;if(d<bd){bd=d;b=i}}const dx=x-X[b],dz=z-Z[b],tx=PATH.TX[b],tz=PATH.TZ[b];return[b*DS+dx*tx+dz*tz,-dx*tz+dz*tx]};
const off=s=>s>SJ?.15:0; // 継ぎ目から先は、管が右へ15cmずれている
const HTH=.5,HR=2.05,HD=RAD+1.12; // 崩れた穴：1時の方向。上に空洞
const hc=[sin(HTH)*HD+.15,cos(HTH)*HD]; // 空洞の中心（横、高さ）
const heap=(s,l)=>{const a=1.62*exp(-(((s-HC-.4)/2.7)**2))*(1-.2*((l-.6)/1.3)**2),b=3.6*sst(END-4.5,END+.8,s);return -RAD+max(a,b,0)+(fbm(s*1.3+7,l*1.7+3)-.5)*.34*min(1,(a+b)*1.4)};
const C0=at(SC0);
// 同じ位置にある頂点の法線をそろえて、面の継ぎ目を消す
const mergeSmooth=g=>()=>{const p=g.attributes.position,n=g.attributes.normal,m=new Map();for(let i=0;i<p.count;i++){const k=`${round(p.getX(i)*500)},${round(p.getY(i)*500)},${round(p.getZ(i)*500)}`,a=m.get(k)||m.set(k,[0,0,0,[]]).get(k);a[0]+=n.getX(i);a[1]+=n.getY(i);a[2]+=n.getZ(i);a[3].push(i)}for(const[x,y,z,L]of m.values()){const l=hypot(x,y,z)||1;for(const i of L)n.setXYZ(i,x/l,y/l,z/l)}};

export async function pipeScene(opt,prog){
  const S={tight:'pipe',still:true,near0:.025},ph=Q.level==='phone',low=ph||Q.level==='low';prog(.05,'空を計算しています');
  await baseScene(S,{sky:{sun:[.25,1,.2],cov:.52,dens:.9,haze:1.6,sunI:19,cloudL:1,seed:3.1,add0:[0,0,0],add1:[0,0,0],glow:[0,0,0]},light:{c:[1,.96,.9],i:0,shadow:false,dir:[.1,1,.1]},env:1,fog:{beta:0,h:50,gain:0},exp:.5,grade:{sat:.96,con:1.2,tint:[1.01,1,.97]}});S.sun.visible=false;
  const wlU={value:WL0},cU={value:new THREE.Vector2(C0[0],C0[1])};S.wl=WL0;S.rise=0;
  darkKit(S,`uniform vec2 uC;float vis(vec3 p){float d=length(p.xz-uC);return smoothstep(.0,1.,exp(-max(0.,d-1.9)*.62))*(.34+.66*smoothstep(-1.,9.,p.y));}`,{uC:cU,uWl:wlU});
  S.day=(x,y,z)=>{const d=hypot(x-C0[0],z-C0[1]);return exp(-max(0,d-1.9)*.62)*(.34+.66*sst(-1,9,y))*.8};
  prog(.2,'管の素材を読み込んでいます');const M=await mats(),dk=(k,o)=>S.dark(M[k],o);await pause();
  const conc=await tex('w_conc.webp'),concN=await tex('w_conc_n.webp',false),soil=await tex('soil.webp'),soilN=await tex('soil_n.webp',false),rock=await tex('rocks.webp'),rockN=await tex('rocks_n.webp',false);
  const cl=(t,a,b=a)=>{const o=t.clone();o.wrapS=o.wrapT=THREE.RepeatWrapping;o.repeat.set(a,b);o.needsUpdate=true;return o};

  /* 管の内側。uvは実寸（m）、psは（角度, 距離） */
  prog(.35,'下水道管を作っています');const NT=low?40:64,sph0=[HC,hc[0],hc[1]],inHole=(s,th,k=1)=>{const l=sin(th)*RAD+off(s),y=cos(th)*RAD;return hypot(s-HC,l-hc[0],y-hc[1])<HR*k*(1+(noise(th*5+3,s*2.3)-.5)*.16)};
  const NB=256,HB=Array.from({length:NB},(_,i)=>{const a=(i+.5)/NB*2*PI-PI;let r=.3;for(;r<2.7;r+=.01)if(!inHole(HC+sin(a)*r,HTH+.05+cos(a)*r/RAD))break;return r+(noise(i*.9,3)-.5)*.10+(noise((i%NB)*.31,8)-.5)*.16}),holeT=new THREE.DataTexture(new Uint8Array(HB.flatMap(r=>[r/3*255,0,0,255])),NB,1);holeT.wrapS=THREE.RepeatWrapping;holeT.magFilter=holeT.minFilter=THREE.LinearFilter;holeT.needsUpdate=true;
  const put=(s,l,y)=>{const[x,z,tx,tz]=at(s);return[x-tz*l,y,z+tx*l]};
  const wallMesh=(s0,s1,step)=>{const n=max(1,round((s1-s0)/step)),P=[],N=[],U0=[],Ps=[],I=[];for(let i=0;i<=n;i++){const s=lerp(s0,s1,i/n),[x,z,tx,tz]=at(s),o=off((s0+s1)/2);for(let j=0;j<=NT;j++){const th=-PI+j/NT*2*PI,r=RAD+(noise(th*3+9,s*.9)-.5)*.012,l=sin(th)*r+o,y=cos(th)*r;P.push(x-tz*l,y,z+tx*l);N.push(tz*sin(th),-cos(th),-tx*sin(th));U0.push(th*RAD,s);Ps.push(th,s)}}
    for(let i=0;i<n;i++)for(let j=0;j<NT;j++){const s=lerp(s0,s1,(i+.5)/n),th=-PI+(j+.5)/NT*2*PI;if(abs(s-HC)<3){const u=(th-HTH-.05)*RAD,v=s-HC,r=hypot(u,v);if(r<HB[floor((atan2(v,u)+PI)/(2*PI)*NB)%NB]-.35)continue}const a=i*(NT+1)+j,b=a+1,c=a+NT+1,d=c+1;I.push(a,c,b,b,c,d)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U0,2));g.setAttribute('ps',new THREE.Float32BufferAttribute(Ps,2));g.setIndex(I);return g};
  const wm=S.dark(new THREE.MeshStandardMaterial({map:cl(conc,.42),normalMap:cl(concN,.42),normalScale:new THREE.Vector2(1.5,1.5),roughness:.86,side:THREE.DoubleSide}),{v:'attribute vec2 ps;varying vec2 vP;',vm:'vP=ps;',head:'varying vec2 vP;uniform float uWl;uniform sampler2D uHole;'+NOISE2+'float gW;',
    map:`{float th=vP.x,s=vP.y,y=cos(th)*${RAD.toFixed(2)};float jn=abs(fract(s/${JN.toFixed(1)}+.5)-.5)*${JN.toFixed(1)},ri=floor(s/${JN.toFixed(1)}),rk=h2(vec2(ri,3.));float n1=n2(vec2(th*5.,s*2.2)),n3=n2(vec2(th*40.,s*24.)),n4=n2(vec2(th*2.2,s*.31+9.)),n5=n2(vec2(th*13.,s*8.)),n6=n2(vec2(th*110.,s*66.)),nm=n1*.5+n5*.3+n3*.2;vec3 c=diffuseColor.rgb;float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,.5)*vec3(.70,.66,.58)*(.80+.34*rk);
     c*=.62+.62*n4;c*=.80+.36*n3*n6+.10*n6;
     float mo=smoothstep(.46,.74,nm+(n4-.5)*.35);c=mix(c,c*vec3(.36,.32,.25),mo*.8);
     float cr=smoothstep(.50,.92,cos(th)*.50+(n1-.5)*.7+(n4-.5)*.95+(n5-.5)*.45);c=mix(c,vec3(.44,.33,.17)*(.35+.9*n3)*(.55+.8*n6)*(.6+.8*g),cr*.85);
     float run=smoothstep(.55,.84,n2(vec2(s*11.,th*1.1+3.)))*smoothstep(.15,.9,abs(th));c=mix(c,c*vec3(.26,.21,.15),run*(.35+.6*smoothstep(1.3,.0,jn)));
     float lime=smoothstep(.70,.92,n2(vec2(s*15.+7.,th*1.6)))*smoothstep(.42,.02,jn)*step(.2,abs(th))*step(.35,rk);c=mix(c,vec3(.56,.54,.47),lime*.6);
     float hi=${(WL0+.82).toFixed(2)}+.30*(n1-.5)+.16*(n4-.5)+.06*(n5-.5);float sl=smoothstep(hi+.10,hi-.12,y);c=mix(c,vec3(.040,.036,.024)*(.45+1.1*n5*n3+.3*n6),sl*.95);float sc=smoothstep(.055,.0,abs(y-hi-.05));c=mix(c,vec3(.27,.24,.17),sc*.5*n3);
     float dp=1.-smoothstep(.0,.022,jn-.007*n3);c*=1.-.86*dp;c*=1.-.35*smoothstep(.14,.0,jn)*n5;gW=max(sl,run*.65);gW=max(gW,mo*.55)*(1.-dp);{vec2 q=vec2((th-${(HTH+.05).toFixed(3)})*${RAD.toFixed(2)},s-${HC.toFixed(1)});float r=length(q);if(r<2.8){float R0=texture2D(uHole,vec2(atan(q.y,q.x)/6.2831853+.5,.5)).r*3.;if(r<R0)discard;float k=smoothstep(.16,.0,r-R0-.05*n5);c=mix(c,vec3(.33,.30,.25)*(.45+.9*n3)*(.6+.7*n6),k);gW*=1.-k;}}diffuseColor.rgb=c;}`,rough:'roughnessFactor=mix(roughnessFactor,.58,gW);',norm:'normal=normalize(mix(normal,nonPerturbedNormal,gW*.8));',u:{uHole:{value:holeT}}});
  const add=(g,m,o={})=>{const q=new THREE.Mesh(g,m);q.castShadow=o.cast!==false;q.receiveShadow=true;if(o.ord)q.renderOrder=o.ord;S.scene.add(q);return q};
  const mk=[[0,SJ,low?.6:.4],[SJ,HC-4,.5],[HC-4,HC+4,.14],[HC+4,END+3,.5]];for(const[a,b,st]of mk){add(wallMesh(a,b,st),wm);await pause()}
  // 管の表面に沿う面。中心の距離s、角度th、長さ、角度の幅
  const patch=(s,th,len,w,lift,ns=16,nt=16,f)=>{const P=[],N=[],T=[],I=[];for(let i=0;i<=ns;i++)for(let j=0;j<=nt;j++){const a=s+(i/ns-.5)*len,t=th+(j/nt-.5)*w,r=RAD-lift-(f?f(i/ns,j/nt):0),[x,z,tx,tz]=at(a),l=sin(t)*r+off(s),y=cos(t)*r;P.push(x-tz*l,y,z+tx*l);N.push(tz*sin(t),-cos(t),-tx*sin(t));T.push(j/nt,i/ns)}
    for(let i=0;i<ns;i++)for(let j=0;j<nt;j++){const a=i*(nt+1)+j,b=a+1,c=a+nt+1,d=c+1;I.push(a,c,b,b,c,d)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);return g};
  const decal=(t,o={},k={})=>S.dark(new THREE.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:.9,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,...o}),k);
  // 割れたコンクリート片：角を崩した箱
  const slab=(w,h,d,k)=>{const g=new THREE.BoxGeometry(w,h,d,4,2,4),p=g.attributes.position,u=g.attributes.uv,v=new V3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=(hash(round(v.x*400)+k,round(v.z*400)+round(v.y*400)*3)-.5),e=abs(v.x)/w+abs(v.z)/d;p.setXYZ(i,v.x*(1+n*.34-(e>.8?.16:0)),v.y*(1+n*.2),v.z*(1-n*.36-(e>.8?.12:0)));u.setXY(i,v.x*1.3+v.y,v.z*1.3+v.y)}g.computeVertexNormals();return g};
  const wp=(s,th,r=RAD)=>new V3(...put(s,sin(th)*r+off(s),cos(th)*r)),clk=h=>{const a=(h%12)*PI/6;return a>PI?a-2*PI:a};
  const tube=(pts,r,n=8,k=6)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),n,r,k);

  const soft=(x,W,H,a=.18,b=.18)=>{x.globalCompositeOperation='destination-in';for(const[w,h,k]of[[W,0,a],[0,H,b]]){const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#0000');g.addColorStop(k,'#000');g.addColorStop(1-k,'#000');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(0,0,W,H)}x.globalCompositeOperation='source-over'};
  // 垂れたしみ。side=1は右の壁（下がuの＋）、-1は左の壁
  const runs=(x,W,H,side,n,c,{c0=.5,sp=.2,top=.08,len=.6,w=6,a=.3}={})=>{for(let i=0;i<n;i++){const v=H*(c0+(Math.random()+Math.random()-1)*sp),u0=W*(top+Math.random()*.10),L=W*len*(.35+Math.random()*.65),h=1+Math.random()*w,X=u=>side>0?u:W-u,g=x.createLinearGradient(X(u0),0,X(u0+L),0),q=a*(.4+Math.random()*.6);g.addColorStop(0,`rgba(${c},0)`);g.addColorStop(.10,`rgba(${c},${q})`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.beginPath();x.moveTo(X(u0),v-h/2);x.quadraticCurveTo(X(u0+L*.5),v-h*.5+(Math.random()-.5)*5,X(u0+L),v);x.quadraticCurveTo(X(u0+L*.5),v+h*.5,X(u0),v+h/2);x.fill()}};

  /* 1 ひび割れ：2時の方向、21m */
  const crackT=canvasTex(512,1024,(x,W,H)=>{const lines=[],walk=(a,b,da,db,n,w)=>{const L=[[a,b,w]];for(let i=0;i<n;i++){a+=da+(Math.random()-.5)*9;b+=db+(Math.random()-.5)*7;const k=w*(.55+Math.random()*.8)*(1-i/n*.55);L.push([a,b,k]);if(Math.random()<.06&&w>2.2)walk(a,b,(Math.random()<.5?-1:1)*(3+Math.random()*4),(Math.random()-.5)*6,14+Math.random()*26,w*.5)}lines.push(L)};
    walk(262,20,0,7.4,132,5.2);walk(250,300,-4,5,34,2.6);walk(272,620,4.4,4,40,2.8);
    for(const L of lines)for(const[a,b,w]of L)if(Math.random()<.5){const g=x.createLinearGradient(a,0,a+60+Math.random()*120,0);g.addColorStop(0,`rgba(214,208,192,${.10+Math.random()*.14})`);g.addColorStop(1,'rgba(214,208,192,0)');x.fillStyle=g;x.fillRect(a,b-3,180,5+Math.random()*5)}
    for(let i=0;i<34;i++){const L=lines.at(-1),p=lines[floor(Math.random()*lines.length)],q=p[floor(Math.random()*p.length)],g=x.createLinearGradient(q[0],0,q[0]+170,0);g.addColorStop(0,'rgba(120,66,26,.34)');g.addColorStop(1,'rgba(120,66,26,0)');x.fillStyle=g;x.fillRect(q[0],q[1],180,2+Math.random()*7)}
    x.lineCap='round';for(const[c,k,o]of[['rgba(232,226,210,.5)',2.1,1.6],['rgba(40,34,26,.5)',1.9,0],['#070605',1,0]])for(const L of lines){x.strokeStyle=c;for(let i=1;i<L.length;i++){x.lineWidth=max(1.2,L[i][2]*k);x.beginPath();x.moveTo(L[i-1][0]+o,L[i-1][1]);x.lineTo(L[i][0]+o,L[i][1]);x.stroke()}}},{rep:false});
  add(patch(21,clk(2),3.6,1.05,.004,30,16),decal(crackT),{cast:false,ord:1});

  /* 2 継ぎ目からの水漏れ：10時、40.8m */
  {const s=40.8,th=clk(10),t=canvasTex(512,512,(x,W,H)=>{runs(x,W,H,-1,120,'14,11,8',{sp:.26,len:.85,w:26,a:.42});runs(x,W,H,-1,50,'112,78,46',{sp:.2,len:.7,w:6,a:.35});runs(x,W,H,-1,40,'206,190,160',{sp:.16,len:.5,w:5,a:.4});soft(x,W,H,.12,.3)},{rep:false});
    add(patch(s,th-.44,1.8,1.15,.004,12,18),decal(t,{roughness:.42}),{cast:false,ord:1});
    const P=[];for(const k of[-.24,-.1,.02,.13,.3]){const p=wp(s+k,th+.02*k,RAD-.01),[,,tx,tz]=at(s),v=.9+k*k*2+hash(k,3)*.7,ix=-sin(th),iy=-cos(th);P.push([p.x,p.y,p.z,-tz*ix*v,.25+iy*v*.35,tx*ix*v,.62])}
    S.jet=spray(S,P,{n:low?34:80,size:.007,len:.05,sp:.16,jit:.014,c:[.8,.86,.88],k:3.4});
    const q=put(s,sin(th)*(RAD-.75),WL0+.02);S.spl=spray(S,[[q[0],q[1],q[2],0,1.15,0,.3]],{n:low?50:120,size:.007,len:.02,sp:1.1,jit:.34,c:[.8,.84,.82],k:3})}

  /* 3 木の根：12時、57.6m */
  {const s=57.6,g=[],h=[],rn=(i,k)=>hash(i*1.7+3,k*2.3+1);for(let i=0;i<(low?46:110);i++){const fine=i%3>0,ls=(rn(i,1)-.5)*.10,th=(rn(i,2)-.5)*1.05-.06,p=wp(s+ls,th,RAD+.02),L=(fine?.35+rn(i,3)*.85:.3+rn(i,3)*1.0)*(1-abs(th)*.55),pts=[p.clone()];let vx=(rn(i,4)-.5)*.5,vz=(rn(i,5)-.5)*.5;const n=8;for(let k=1;k<=n;k++){vx+=(rn(i,k+6)-.5)*.42;vz+=(rn(i,k+16)-.5)*.42;const u=1.0*L/n;p.x+=vx*u;p.z+=vz*u;p.y-=u*(.75+rn(i,k+26)*.4);pts.push(p.clone())}g.push(tube(pts,fine?.0022+rn(i,9)*.002:.007+rn(i,9)*.011,low?10:16,fine?3:6))}
    const m=S.dark(new THREE.MeshStandardMaterial({color:0x8a6a48,roughness:.8,map:cl(await tex('bark_oak.webp'),1,3)}));add(mergeGeometries(g),m);
    const t=canvasTex(256,256,(x,W,H)=>{for(let i=0;i<120;i++){const a=Math.random()*W,g=x.createRadialGradient(a,H/2+(Math.random()-.5)*70,0,a,H/2,40+Math.random()*50);g.addColorStop(0,'rgba(16,12,8,.24)');g.addColorStop(1,'rgba(16,12,8,0)');x.fillStyle=g;x.fillRect(0,0,W,H)}x.globalCompositeOperation='destination-in';const g=x.createRadialGradient(W/2,H/2,W*.12,W/2,H/2,W*.5);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(0,0,W,H)},{rep:false});add(patch(s,0,1.6,1.9,.004),decal(t),{cast:false,ord:1})}

  /* 4 腐食と鉄筋の露出：11時、79m */
  {const s=79,th=clk(11),W=1.15,L=2.9,edge=(u,v)=>{const a=(u-.5)*2,b=(v-.5)*2;return hypot(a,b)+(fbm(u*6+2,v*5+8)-.5)*.75};
    const t=canvasTex(512,1024,(x,w,h)=>{for(let i=0;i<3;i++)for(let j=0;j<6;j++)x.drawImage(rock.image,i*171,j*171,172,172);const q=x.getImageData(0,0,w,h),d=q.data;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=(j*w+i)*4,e=edge(j/h,i/w),l=(d[k]*.3+d[k+1]*.59+d[k+2]*.11),r=fbm(i*.02+3,j*.012+5),z=clamp((.86-e)*7,0,1),sh=clamp((e-.55)*2.4,0,1);const ru=clamp((r-.42)*3,0,1);d[k]=l*(.86+ru*.12)*(1-sh*.6);d[k+1]=l*(.80-ru*.22)*(1-sh*.62);d[k+2]=l*(.70-ru*.36)*(1-sh*.65);d[k+3]=z*255}x.putImageData(q,0,0)},{rep:false});
    const nm=cl(rockN,3,6);add(patch(s,th,L,W,-.0,24,14,(u,v)=>.004),S.dark(new THREE.MeshStandardMaterial({map:t,normalMap:nm,normalScale:new THREE.Vector2(1.5,1.5),transparent:true,depthWrite:false,roughness:.95,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})),{cast:false,ord:1});
    const g=[],ok=(a,b)=>edge((a-s)/L+.5,(b-th)/W+.5)<.72;const bar=(f,n,r)=>{let c=[];const fl=()=>{if(c.length>2)g.push(tube(c,r,c.length*3,7));c=[]};for(let i=0;i<=n;i++){const[a,b,rr]=f(i/n);if(ok(a,b)&&hash(i*3.1,a*7)>.06)c.push(wp(a,b,rr+(hash(i,b*9)-.5)*.012));else fl()}fl()};
    for(let k=0;k<13;k++)bar(u=>[s-L/2+.12+k*.215+(hash(k,2)-.5)*.03,th-W/2+u*W,RAD-.026],26,.0115);for(let k=0;k<6;k++)bar(u=>[s-L/2+u*L,th-W/2+.1+k*.19,RAD-.050],34,.010);
    // 折れて垂れた鉄筋
    for(const[a,b,l]of[[.35,.1,.42],[-.5,-.15,.3],[.1,.3,.24]]){const p=wp(s+a,th+b,RAD-.03);g.push(tube([p,p.clone().add(new V3(.03,-l*.4,.05)),p.clone().add(new V3(-.02,-l*.8,.02)),p.clone().add(new V3(.05,-l,-.04))],.0075,10,6))}
    add(mergeGeometries(g),S.dark(new THREE.MeshStandardMaterial({color:0x80502f,roughness:.95,metalness:.1}),{head:NOISE2,map:'diffuseColor.rgb*=.45+1.1*n2(vW.xz*60.+vW.y*47.);'}))}

  /* 5 継ぎ目の段差：9時 */
  {const[x,z,tx,tz]=at(SJ),P=[],N=[],T=[],I=[],n=72,o=off(SJ+1);for(let j=0;j<=n;j++){const t=-PI+j/n*2*PI;for(const r of[RAD,RAD+.2]){const l=sin(t)*r+o,y=cos(t)*r;P.push(x-tz*l+tx*.004,y,z+tx*l+tz*.004);N.push(-tx,0,-tz);T.push(t*RAD,r)}}for(let j=0;j<n;j++)I.push(j*2,j*2+1,j*2+2,j*2+1,j*2+3,j*2+2);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);
    add(g,S.dark(new THREE.MeshStandardMaterial({map:cl(conc,.6),normalMap:cl(concN,.6),color:0xcfc4b0,roughness:.92,side:THREE.DoubleSide})),{cast:false});
    const t=canvasTex(512,128,(x,W,H)=>{for(let i=0;i<240;i++){const a=Math.random()*W,k=sin(a/W*PI);x.fillStyle=`rgba(8,6,4,${.3+Math.random()*.5})`;x.beginPath();x.ellipse(a,H*.5+(Math.random()-.5)*26*k,4+Math.random()*13,(2+Math.random()*9)*k+1,0,0,7);x.fill()}for(let i=0;i<70;i++){const a=W*(.2+Math.random()*.6);x.fillStyle=`rgba(116,84,50,${.2+Math.random()*.4})`;x.beginPath();x.ellipse(a,H*.55,2+Math.random()*8,2+Math.random()*6,0,0,7);x.fill()}},{rep:false});
    add(patch(SJ-.09,clk(9),.26,1.9,.003,4,30),decal(t),{cast:false,ord:1});
    const m=canvasTex(512,512,(x,W,H)=>{runs(x,W,H,-1,130,'58,40,22',{c0:.72,sp:.22,len:.8,w:15,a:.5});runs(x,W,H,-1,60,'88,66,44',{c0:.76,sp:.16,len:.6,w:8,a:.5})},{rep:false});add(patch(SJ-.36,clk(8.3),.74,1.0,.0035),decal(m),{cast:false,ord:1})}

  /* 6 崩れた所：穴のふち、上の空洞、下の土砂 */
  prog(.6,'崩れた場所を作っています');await pause();
  {const n=low?96:192,B=Array.from({length:n},(_,i)=>{const a=i/n*2*PI-PI,u=(a+PI)/(2*PI)*NB-.5,k=floor(u),f=u-k;return[a,lerp(HB[(k+NB)%NB],HB[(k+1)%NB],f)]});
    const rings=[[.012,0],[-.012,.012],[-.045,.05],[-.02,.10],[.035,.16],[.02,.235],[.12,.25]],P=[],T=[],I=[];rings.forEach(([k,dr],q)=>{for(let i=0;i<=n;i++){const[a,r0]=B[i%n],r=r0+k+(q>1?(noise(i*.55,q*3.1)-.5)*.11:0),s=HC+sin(a)*r,t=HTH+.05+cos(a)*r/RAD,p=wp(s,t,RAD+dr+(q>1?(noise(i*.7+9,q)-.5)*.035:0));P.push(p.x,p.y,p.z);T.push(i/n*7.5,q*.07)}});
    for(let q=0;q<rings.length-1;q++)for(let i=0;i<n;i++){const a=q*(n+1)+i,b=a+1,c=a+n+1,d=c+1;I.push(a,b,c,b,d,c)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);g.computeVertexNormals();
    add(g,S.dark(new THREE.MeshStandardMaterial({map:cl(rock,2.4,2.4),normalMap:cl(rockN,2.4,2.4),normalScale:new THREE.Vector2(1.2,1.2),color:0xa69c8a,roughness:.95,side:THREE.DoubleSide})),{cast:false});
    const bg=[];B.forEach(([a,r],i)=>{if(i%(low?5:9)||hash(i,4)<.2)return;const p=wp(HC+sin(a)*r,HTH+.05+cos(a)*r/RAD,RAD+.1),c=wp(HC,HTH+.05,RAD+.1),v=c.sub(p).normalize(),l=.14+hash(i,8)*.42;bg.push(tube([p.clone().addScaledVector(v,-.05),p.clone().addScaledVector(v,l*.5).add(new V3(0,-.02,0)),p.clone().addScaledVector(v,l).add(new V3(0,-.06-hash(i,9)*.26,0))],.0085,8,6))});
    add(mergeGeometries(bg),S.dark(std(0x452818,.95,.1)));
    // 空洞：土の層が見える、いびつなドーム
    const dg=new THREE.IcosahedronGeometry(1,low?5:12),p=dg.attributes.position,uv=dg.attributes.uv,c=new Float32Array(p.count*3),cut=new Uint8Array(p.count),q=new V3(),[cx,,cz]=put(HC,hc[0],0);for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i);const a=atan2(q.z,q.x),e=q.y,f=fbm(q.x*2.6+q.y*1.3+5,q.z*2.6-q.y*1.7+5),r=HR*(1.13+max(-.06,(f-.5)*.42)+.05*sin(e*9+a));const X=q.x*r,Y=q.y*r*(e>0?1.05:1),Z=q.z*r;{const[ds,dl]=loc(cx+X,cz+Z),ll=dl-off(ds),yy=Y+hc[1],lr=hypot(ll,yy);if(lr<RAD+.14){const k=(RAD+.14)/max(.2,lr),[a,,b]=put(ds,ll*k+off(ds),0);p.setXYZ(i,a-cx,yy*k-hc[1],b-cz);cut[i]=lr<RAD+.02?1:0}else p.setXYZ(i,X,Y,Z)}uv.setXY(i,(X+Z*.6)*.8,Y*.9+(X-Z)*.25);const b=Y+hc[1]+(fbm(X*.8+4,Z*.8)-.5)*.5,k=.75+f*.5,col=b>4.3?[.5,.48,.46]:b>3.7?[.80,.64,.46]:b>3.1?[.5,.42,.34]:[.72,.60,.46];c.set(col.map(v=>v*k),i*3)}
    dg.setAttribute('color',new THREE.BufferAttribute(c,3));{const I=[];for(let i=0;i<p.count;i+=3)if(!(cut[i]&&cut[i+1]&&cut[i+2]))I.push(i,i+1,i+2);dg.setIndex(I)}{const h=mergeSmooth(dg);dg.computeVertexNormals();h()}const dm=add(dg,S.dark(new THREE.MeshStandardMaterial({map:cl(soil,1),normalMap:cl(soilN,1),normalScale:new THREE.Vector2(2.4,2.4),vertexColors:true,roughness:.98,side:THREE.BackSide})),{cast:false});dm.position.set(cx,hc[1],cz);
    // 空洞の中に出てきた、折れた埋設管
    const b=new Batch(),pm=S.dark(std(0x5f6e7c,.6,.2)),y=hc[1]+.75,A=put(HC-.5,hc[0]-1.9,y),E=put(HC+.1,hc[0]-.35,y-.12),A2=put(HC+.55,hc[0]+1.95,y-.1),E2=put(HC+.3,hc[0]+.45,y-.42);for(const[a,e]of[[A,E],[A2,E2]]){const u=new V3(...a),v=new V3(...e),g=cyl(.085,.085,u.distanceTo(v),18,true),o=new THREE.Object3D();o.position.copy(u).lerp(v,.5);o.quaternion.setFromUnitVectors(new V3(0,1,0),v.sub(u).normalize());o.updateMatrix();b.add(pm,g,o.matrix)}pm.side=THREE.DoubleSide;b.flush(S.scene);
    S.sand=spray(S,[[...put(HC+.3,hc[0]-.4,RAD+1.6),0,0,0,.78],[...put(HC-.7,hc[0]+.2,RAD+1.2),0,0,0,.72]],{n:low?30:70,size:.004,len:.02,sp:.1,jit:.09,c:[.62,.46,.3],k:1.2});
    // 土砂の山
    const HX=low?.22:.12,s0=HC-6.5,s1=END+2.5,ns=round((s1-s0)/HX),nl=low?20:34,P2=[],T2=[],I2=[],C2=[];for(let i=0;i<=ns;i++)for(let j=0;j<=nl;j++){const s=lerp(s0,s1,i/ns),l=(j/nl*2-1)*1.78,h=heap(s,l-off(s));P2.push(...put(s,l+off(s),h));T2.push(l*.55,s*.55);const w=clamp((h-WL0)*3,0,1),k=lerp(.42,.9,w)*(.8+.4*noise(s*2,l*2));C2.push(k,k*.86,k*.7)}for(let i=0;i<ns;i++)for(let j=0;j<nl;j++){const a=i*(nl+1)+j,b=a+1,c=a+nl+1,d=c+1;I2.push(a,b,c,b,d,c)}
    const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(P2,3));h.setAttribute('uv',new THREE.Float32BufferAttribute(T2,2));h.setAttribute('color',new THREE.Float32BufferAttribute(C2,3));h.setIndex(I2);h.computeVertexNormals();add(h,S.dark(new THREE.MeshStandardMaterial({map:cl(soil,1),normalMap:cl(soilN,1),normalScale:new THREE.Vector2(1.7,1.7),vertexColors:true,roughness:.96,side:THREE.DoubleSide})),{cast:false});
    const rb=new Batch(),rk=S.dark(new THREE.MeshStandardMaterial({map:cl(conc,1),normalMap:cl(concN,1),roughness:.95})),rs=S.dark(new THREE.MeshStandardMaterial({map:cl(rock,.7),normalMap:cl(rockN,.7),roughness:.96}));for(let i=0;i<(low?46:110);i++){const s=HC+(hash(i,1)-.5)*8+.4,l=.5+(hash(i,2)-.5)*2.5;if(abs(l)>1.45)continue;const z=.03+hash(i,3)**3.4*.125,y=heap(s,l);const p=put(s,l+off(s),y+z*.2),big=z>.12;rb.add(big?rk:rs,big?slab(z*3,z*.95,z*2.2,i):rockGeo(i%9,1),mat4(p[0],p[1],p[2],(hash(i,5)-.5)*1.1,hash(i,4)*6,(hash(i,6)-.5)*1.1,big?1:z),big?[0x6e685c,0x5f584d,0x7b7467][i%3]:[0x7c6e5c,0x655b50,0x8b7a64][i%3])}rb.flush(S.scene)}

  /* 汚水：流れる筋と泡 */
  prog(.75,'水を作っています');const wn=waves().clone();wn.needsUpdate=true;wn.repeat.set(1,1);
  const wtr=S.dark(new THREE.MeshStandardMaterial({color:0x2a2418,roughness:.14,metalness:0,normalMap:wn,normalScale:new THREE.Vector2(.13,.13),transparent:true}),{head:NOISE2+'uniform float time;',u:{time:S0T()},
    map:'{vec2 u=vec2(vNormalMapUv.x,vNormalMapUv.y-time*.62);u.x+=(n2(u*vec2(1.3,.9)+2.)-.5)*.5+(n2(u*vec2(3.,2.4)+7.)-.5)*.16;vec2 w1=mat2(.94,.34,-.34,.94)*u*vec2(1.,.22),w2=mat2(.96,-.28,.28,.96)*u*vec2(1.,.26);float a=n2(w1*7.),b=n2(w2*21.+3.),e=n2(mat2(.7,.7,-.7,.7)*u*54.),f=smoothstep(.70,.97,a*.52+b*.33+e*.24);vec3 c=mix(vec3(.018,.016,.010),vec3(.036,.032,.021),n2(w2*3.+8.));diffuseColor.rgb=mix(c,vec3(.19,.175,.135),f*.5);diffuseColor.a=.97;}',
    norm:'{vec2 u=vNormalMapUv;vec3 a=texture2D(normalMap,vec2(u.x*.9,u.y*.45-time*.30)).xyz*2.-1.,b=texture2D(normalMap,vec2(u.x*1.9+.3,u.y*.9-time*.52)).xyz*2.-1.;vec3 m=normalize(vec3((a.xy+b.xy*.8)*normalScale,1.));normal=normalize(tbn*m);}'});
  {const P=[],N=[],T=[],I=[],n=round((END+3.4)/.5),v=(x,z,l,s)=>{P.push(x,0,z);N.push(0,1,0);T.push(l*.5,s*.5)};for(let i=0;i<=n;i++){const s=-.4+i*.5,[x,z,tx,tz]=at(s);for(const l of[-1.85,-.6,.6,1.85])v(x-tz*l,z+tx*l,l,s)}for(let i=0;i<n;i++)for(let j=0;j<3;j++){const a=i*4+j;I.push(a,a+1,a+4,a+1,a+5,a+4)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);S.wm=add(g,wtr,{cast:false,ord:2});
    const d=new THREE.CircleGeometry(SH-.02,40).rotateX(-PI/2),u=d.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,(u.getX(i)-.5)*SH,(.5-u.getY(i))*SH*-1);S.wm2=add(d,wtr,{cast:false,ord:2});S.wm2.position.set(C0[0],0,C0[1])}
  function S0T(){return S.tm||=({value:0})}

  /* 立坑：円い壁、足場、はしご、送風管、中継アンテナ */
  prog(.85,'立坑を作っています');await pause();
  {const NA=low?48:80,rows=low?40:70,y0=-RAD-.1,P=[],N=[],T=[],I=[],[tx,tz]=[C0[2],C0[3]];for(let i=0;i<=rows;i++)for(let j=0;j<=NA;j++){const a=j/NA*2*PI,y=lerp(y0,TOP,(i/rows)**1.35),l=sin(a)*SH,f=cos(a)*SH;P.push(C0[0]-tz*l+tx*f,y,C0[1]+tx*l+tz*f);N.push(tz*sin(a)-tx*cos(a),0,-tx*sin(a)-tz*cos(a));T.push(a*SH,y)}
    for(let i=0;i<rows;i++)for(let j=0;j<NA;j++){const a=(j+.5)/NA*2*PI,y=lerp(y0,TOP,((i+.5)/rows)**1.35),l=sin(a)*SH,f=cos(a);if(f>0&&hypot(l,y)<RAD+.17)continue;const p=i*(NA+1)+j,q=p+1,c=p+NA+1,d=c+1;I.push(p,q,c,q,d,c)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);
    add(g,S.dark(new THREE.MeshStandardMaterial({map:cl(conc,.42),normalMap:cl(concN,.42),normalScale:new THREE.Vector2(1.3,1.3),roughness:.9,side:THREE.DoubleSide}),{head:NOISE2,map:`{vec2 u=vMapUv/.42;float j=abs(fract(u.y/1.5)-.5)*1.5,k=abs(fract(u.x/1.36+floor(u.y/1.5)*.5)-.5)*1.36,r=smoothstep(.58,.85,n2(vec2(u.x*5.,u.y*.35)));vec3 c=diffuseColor.rgb*vec3(.92,.9,.85);c*=1.-.7*smoothstep(.735,.746,j);c*=1.-.55*smoothstep(.667,.676,k);c=mix(c,c*vec3(.42,.38,.31),r*.7);float s=smoothstep(.55,-.5,u.y+n2(u*3.)*.5);c=mix(c,vec3(.055,.05,.035),s*.85);diffuseColor.rgb=c;}`}));
    // 管の入り口のふち
    const Pr=[],Tr=[],Ir=[],n=80,ring=[];for(let q=0;q<4;q++)for(let i=0;i<=n;i++){const a=-PI+i/n*2*PI,r=[RAD-.014,RAD-.014,RAD+.34,RAD+.34][q],l=sin(a)*r,y=cos(a)*r,f=SC0+sqrt(max(0,SH*SH-l*l)),ss=q===0?f+.5:q===3?f+.3:f-.16,[x,z,ux,uz]=at(ss);Pr.push(x-uz*l,y,z+ux*l);Tr.push(a*RAD*.42,q*.12)}for(let q=0;q<3;q++)for(let i=0;i<n;i++){const a=q*(n+1)+i;Ir.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}const gr=new THREE.BufferGeometry();gr.setAttribute('position',new THREE.Float32BufferAttribute(Pr,3));gr.setAttribute('uv',new THREE.Float32BufferAttribute(Tr,2));gr.setIndex(Ir);const gf=gr.toNonIndexed();gf.computeVertexNormals();add(gf,S.dark(new THREE.MeshStandardMaterial({map:cl(conc,1),normalMap:cl(concN,1),color:0xd8d2c4,roughness:.9,side:THREE.DoubleSide})));
    const b=new Batch(),B0=mat4(C0[0],0,C0[1],0,atan2(-tx,-tz)),A=(k,g,m,c)=>b.add(typeof k==='string'?M[k]:k,g,B0.clone().multiply(m),c);for(const k of['alu','paint','rub','conc','metal','rock2'])dk(k,k==='alu'?{env:1.2}:{}); // 立坑の中の座標：−zが管の奥
    A('conc',cyl(SH,SH,.1,40),mat4(0,-RAD-.05,0),0x8d877a);
    // 足場板（格子）と手すり
    const gt=canvasTex(256,256,(x,W,H)=>{x.clearRect(0,0,W,H);x.fillStyle='#9a9d9c';for(let i=0;i<8;i++){x.fillRect(i*32,0,7,H);x.fillRect(0,i*32,W,5)}for(let i=0;i<30;i++){x.fillStyle='rgba(96,58,30,.35)';x.fillRect(Math.random()*W,Math.random()*H,9,20)}});gt.repeat.set(4,4);
    const ge=S.dark(new THREE.MeshStandardMaterial({map:gt,alphaTest:.4,metalness:.55,roughness:.5,side:THREE.DoubleSide})),sh=new THREE.Shape();{const w=SH-.05,zf=.15;const a0=Math.asin(zf/w);sh.moveTo(cos(a0)*w,-zf);for(let i=0;i<=30;i++){const a=a0+i/30*(PI-2*a0);sh.lineTo(cos(a)*w,-sin(a)*w)}}const gg=new THREE.ShapeGeometry(sh,1).rotateX(-PI/2);{const u=gg.attributes.uv,p=gg.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)*.5,p.getZ(i)*.5)}const gm=add(gg,ge);gm.applyMatrix4(B0.clone().multiply(mat4(0,PL,0)));
    for(const x of[-2.2,-1.1,0,1.1,2.2]){const z=sqrt(max(0,(SH-.1)**2-x*x));A('alu',cyl(.024,.024,z-.15,10),mat4(x,PL-.05,(z+.15)/2,PI/2),0x9a9c9a)}A('alu',cyl(.024,.024,5,10),mat4(0,PL-.05,.2,0,0,PI/2),0x9a9c9a);for(const x of[-2.2,-.75,.75,2.2])A('alu',cyl(.024,.024,1.25,10),mat4(x,PL-.62,.25),0x9a9c9a);
    for(const x of[-2.35,-1.25,1.25,2.35])A('alu',cyl(.02,.02,1.0,10),mat4(x,PL+.5,.24),0xb5b7b5);for(const s of[-1,1])for(const y of[.55,.98])A('alu',cyl(.018,.018,1.1,10),mat4(s*1.8,PL+y,.24,0,0,PI/2),0xb5b7b5);
    // はしご
    for(const x of[-.2,.2])A('alu',cyl(.022,.022,TOP-PL+1,8),mat4(x,(TOP+PL)/2+.5,SH-.16),0xb9bab6);for(let y=PL+.3;y<TOP;y+=.3)A('alu',cyl(.012,.012,.4,6),mat4(0,y,SH-.16,0,0,PI/2),0xb9bab6);
    // 送風管（黄色い布の管）とケーブル
    {const c=new THREE.CatmullRomCurve3([[1.6,TOP+.6,.9],[1.75,6,1.1],[1.6,3,1.3],[1.72,1.2,1.2],[1.55,.3,.9],[1.1,.05,.5]].map(p=>new V3(...p))),g=new THREE.TubeGeometry(c,low?120:260,.2,18),p=g.attributes.position,nr=g.attributes.normal;for(let i=0;i<p.count;i++){const k=.016*sin(floor(i/19)*(low?2.1:1.05));p.setXYZ(i,p.getX(i)+nr.getX(i)*k,p.getY(i)+nr.getY(i)*k,p.getZ(i)+nr.getZ(i)*k)}g.computeVertexNormals();A('paint',g,mat4(),0xe0a21c);A('rub',new THREE.TorusGeometry(.2,.02,8,24),mat4(1.1,.05,.5,.3,-.7),0x16181a)}
    for(const[x,z,c]of[[-1.7,1.6,0xd8481c],[-1.62,1.68,0x1b1d1f]])A('rub',new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[x,TOP+.5,z],[x+.05,5,z+.05],[x-.05,1.5,z],[x+.2,PL+.05,z-.3],[x+.9,PL+.03,z-.1]].map(p=>new V3(...p))),60,.013,6),mat4(),c);
    // 中継アンテナと計測器、発着の目印
    A('alu',cyl(.012,.016,.9,8),mat4(-1.25,PL+.45,.75),0x2b2e30);for(const a of[0,2.1,4.2])A('alu',cyl(.009,.009,.5,6),mat4(-1.25+sin(a)*.13,PL+.21,.75+cos(a)*.13,cos(a)*.6,0,-sin(a)*.6),0x2b2e30);A('paint',rbox(.17,.2,.05,.012,2),mat4(-1.25,PL+.98,.72),0xe9ebe8);for(const x of[-.05,.05])A('rub',cyl(.006,.006,.24,8),mat4(-1.25+x,PL+1.17,.72),0x17191a);
    A('paint',rbox(.42,.3,.28,.03,3),mat4(-1.75,PL+.15,1.05,0,.4),0xe4a016);A('rub',rbox(.3,.03,.03,.01,1),mat4(-1.75,PL+.32,1.05,0,.4),0x17191a);A('paint',rbox(.09,.15,.045,.012,2),mat4(-1.5,PL+.08,.62,0,.5),0xd8481c);
    const pad=canvasTex(256,256,x=>{x.clearRect(0,0,256,256);x.fillStyle='#e0501c';x.beginPath();x.arc(128,128,126,0,7);x.fill();x.fillStyle='#17191b';x.beginPath();x.arc(128,128,102,0,7);x.fill();x.fillStyle='#f4f2ec';x.font='900 132px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('H',128,138)},{rep:false}),pm=add(new THREE.CircleGeometry(.42,40).rotateX(-PI/2),S.dark(new THREE.MeshStandardMaterial({map:pad,alphaTest:.5,roughness:.85})),{cast:false});pm.applyMatrix4(B0.clone().multiply(mat4(0,PL+.012,.72)));
    // 地上の口：ふち、三脚、囲い
    A('conc',new THREE.RingGeometry(SH,16,48).rotateX(-PI/2),mat4(0,TOP,0),0x8a867c);A('conc',new THREE.TorusGeometry(SH+.12,.13,10,60).rotateX(PI/2),mat4(0,TOP+.08,0),0xb9b4a8);for(const a of[.4,2.5,4.6])A('alu',cyl(.05,.05,4.2,10),mat4(sin(a)*1.6,TOP+1.9,cos(a)*1.6,cos(a)*-.62,0,sin(a)*.62),0xe0a21c);for(let i=0;i<16;i++){const a=i/16*2*PI;A('alu',cyl(.02,.02,1.1,6),mat4(sin(a)*(SH+.3),TOP+.55,cos(a)*(SH+.3)),0xd8481c)}for(const y of[.55,1.05])A('alu',new THREE.TorusGeometry(SH+.3,.018,6,60).rotateX(PI/2),mat4(0,TOP+y,0),0xe8e6de);
    b.flush(S.scene);
    // 立坑の口から差しこむ日の光
    const l=new THREE.SpotLight(0xfff1dc,2300,60,.215,.35,1.6);l.position.set(C0[0]+1.6,TOP+11,C0[1]-1.1);l.target.position.set(C0[0]-.2,-1,C0[1]+.1);l.castShadow=true;l.shadow.mapSize.set(ph?1024:2048,ph?1024:2048);l.shadow.camera.near=6;l.shadow.camera.far=30;l.shadow.bias=-.0006;l.shadow.normalBias=.03;l.shadow.radius=3;S.scene.add(l,l.target);l.target.updateMatrixWorld();S.shaftL=l}
  motes(S,{n:low?380:900,box:[6,3.4,6],size:.0028,c:[.72,.76,.74],k:.75,v:[0,-.05,0]});

  /* 飛べる範囲と高さ */
  const cap=(p,a,b,r)=>{const vx=b[0]-a[0],vy=b[1]-a[1],vz=b[2]-a[2],t=clamp(((p[0]-a[0])*vx+(p[1]-a[1])*vy+(p[2]-a[2])*vz)/(vx*vx+vy*vy+vz*vz),0,1);return hypot(p[0]-a[0]-vx*t,p[1]-a[1]-vy*t,p[2]-a[2]-vz*t)-r},r0=put(57.6,-.1,1.5),r1=put(57.6,-.1,.98),[tx,tz]=[C0[2],C0[3]];
  S.near=(x,y,z)=>{const[s,l]=loc(x,z);let a=min(RAD-hypot(l-off(s),y),s+1.6,END+2-s);if(abs(s-HC)<4)a=max(a,HR*.98-hypot(s-HC,l-hc[0],y-hc[1]));if(s>HC-7)a=min(a,(y-heap(s,l-off(s)))*.8);if(s<2){const h=hypot(x-C0[0],z-C0[1]);a=max(a,min(SH-h,TOP+3-y));}if(abs(s-57.6)<3)a=min(a,cap([x,y,z],r0,r1,.42));return a};
  const onPl=(x,z)=>{const f=(x-C0[0])*tx+(z-C0[1])*tz;return f<-.12&&hypot(x-C0[0],z-C0[1])<SH};
  S.ground=(x,z)=>{if(onPl(x,z))return PL;const[s,l]=loc(x,z);return s>HC-7&&abs(l-off(s))<RAD?heap(s,l-off(s)):-RAD};S.water=(x,z)=>!onPl(x,z)&&S.ground(x,z)<S.wl;S.wyAt=()=>S.wl;
  S.dist=(x,y,z)=>max(0,loc(x,z)[0]);S.link=(x,y,z)=>{const s=max(0,loc(x,z)[0]);return clamp(101-s*.33-(s>30?min(20,s-30)*.75:0)-(s>76?min(26,s-76)*.55:0),12,100)};
  const st=[C0[0]-tx*.72,PL,C0[1]-tz*.72];S.start=st;S.yaw=atan2(-tx,-tz);S.pilot=[C0[0]-tx*2,1.2,C0[1]-tz*2];S.lim=200;S.ceil=TOP+2.5;S.maxV=2.2;S.leg=.07;S.amb='river';S.shC=new V3(C0[0],0,C0[1]);S.shE=8;S.fpvFov=80;S.bloom=.07;

  /* 見つけるもの */
  const CL=h=>h+'時',near3=(h)=>{const o=mix([3,-3,5,-5,6]).slice(0,2).map(k=>CL((h+k+11)%12+1));return[CL(h),...o]},SEE=['ひび割れ','継ぎ目からの水漏れ','入りこんだ木の根','鉄筋が見えている','継ぎ目の横ずれ','穴があき、上が空洞'];
  const F=(i,s,h,tip,o={})=>({at:`入口から${round(s)}m、${h}時の${['ひび割れ','水漏れ','木の根','鉄筋の露出','継ぎ目のずれ','崩れと空洞'][i]}`,p:wp(s,clk(h),o.r||RAD-.06),mk:wp(s,clk(h),o.r?o.r-.35:RAD-.25),rad:o.rad||.7,far:o.far||3.4,clr:o.clr||.8,tip,say:'傷みを見つけました',Q:()=>[['何が見えますか',[SEE[i],...mix(SEE.filter((_,k)=>k!==i&&!(i===5&&k===3))).slice(0,2)],null,'様子'],['奥を向いて、時計の何時の位置ですか（真上が12時）',near3(h),null,'位置']]});
  S.goal=[F(0,21,2,'管の方向に延びるひびは、上からの重さで割れたしるしです。',{rad:1.1}),F(1,40.8,10,'水と一緒に土が流れこむと、管の外に空洞ができます。'),F(2,57.6,12,'継ぎ目のすき間から根が入り、流れを止めます。',{r:1.2,rad:.6,far:3.2,clr:1.4}),F(3,79,11,'下水から出る硫化水素が、天井のコンクリートを溶かします。',{rad:1.1}),F(4,SJ,9,'地盤が動くと継ぎ目がずれ、土が入ってきます。'),F(5,HC,1,'空洞の真下は、いつ崩れてもおかしくありません。中へは入りません。',{r:RAD+.5,rad:1.3,far:4,clr:2.4})];
  S.pts=null;S.reset=()=>{for(const p of S.goal)p.f=false;S.rise=0;S.wl=WL0;S.lit=[]};
  let wt=0;S.tick=(dt,t)=>{S.tm.value+=dt;S.wl+=(WL0+.36*S.rise-S.wl)*min(1,dt*.5);const y=S.wl+sin(t*1.3)*.006;S.wm.position.y=S.wm2.position.y=y;wlU.value=y};

  /* 地図：管の道すじ */
  {const c=S.map=document.createElement('canvas');c.width=c.height=200;const x=c.getContext('2d'),e=max(max(...PATH.X)-min(...PATH.X),max(...PATH.Z)-min(...PATH.Z))+12;S.mk=e/176;const X=v=>100+v/S.mk;x.fillStyle='#22292a';x.fillRect(0,0,200,200);x.strokeStyle='#ffffff14';for(let i=0;i<200;i+=20){x.beginPath();x.moveTo(i,0);x.lineTo(i,200);x.moveTo(0,i);x.lineTo(200,i);x.stroke()}
    x.lineCap='round';for(const[w,q]of[[11,'#8f9a96'],[7,'#3c4644']]){x.strokeStyle=q;x.lineWidth=w;x.beginPath();for(let s=-1;s<=END;s+=1){const[a,b]=at(s);s<0?x.moveTo(X(a),X(b)):x.lineTo(X(a),X(b))}x.stroke()}x.fillStyle='#cfd6d3';x.font='700 11px sans-serif';for(const s of[25,50,75,100]){const[a,b,ux,uz]=at(s);x.fillText(s+'m',X(a-uz*-0)+9,X(b)+4)}}
  {const p=put(9,-.5,.35),q=put(24,.8,.2);S.look={p,t:q,a:[.2,.1,.2]}}
  S.auto=()=>{const w=[],P=(s,l,y)=>put(s,l+off(s),y),y=(s,b=1)=>{const[, ,tx,tz]=at(s);return Math.atan2(-tx*b,-tz*b)};for(let q=0;q<S.goal.length;q++){const s=[21,40.8,57.6,79,SJ,HC][q],f=q?[21,40.8,57.6,79,SJ][q-1]:-.5,h=[-.3,.2,-.45,-.2,.4,-.2][q];for(let a=f+1.5;a<s-2;a+=1.5)w.push({p:P(a,0,-.1),yaw:y(a)});w.push({p:P(s-1.7,q===5?-.2:0,h),yaw:y(s),g:q})}for(let a=HC-3;a>-.5;a-=1.5)w.push({p:P(a,0,-.15),yaw:y(a,-1)});w.push({p:[C0[0],.2,C0[1]]},{p:[S.start[0],.05,S.start[2]]});return w};
  S.dbg={at,loc,put,heap,wp,C0};prog(.97,'仕上げています');return S}
