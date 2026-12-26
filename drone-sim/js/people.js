// 人物：本物の体型と服のモデルを骨で動かす
import * as THREE from 'three';
import {META,BIN} from './people-data.js';
import {asset} from './assets.js';
const {PI,sin,cos,max,min,abs}=Math,V=(x,y,z)=>new THREE.Vector3(x,y,z),B=META.bones,ID=Object.fromEntries(B.map((b,i)=>[b[0],i])),C={},hot=new THREE.MeshBasicMaterial({color:new THREE.Color(60,60,60)});
let ready;
/** 形と画像を一度だけ読む */
export const loadPeople=()=>ready||=(async()=>{
  const raw=Uint8Array.from(atob(BIN),c=>c.charCodeAt(0)),buf=await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  await Promise.all(Object.entries(META.ch).map(async([id,m])=>{let o=m.o;const n=m.n,take=(T,k)=>{const a=new T(buf,o,k);o+=a.byteLength;o+=(4-o%4)%4;return a},g=new THREE.BufferGeometry(),q=take(Uint16Array,n*4),p=new Float32Array(n*3);for(let i=0;i<n;i++)for(let k=0;k<3;k++)p[i*3+k]=m.lo[k]+q[i*4+k]/65535*m.sz[k];
    g.setAttribute('position',new THREE.BufferAttribute(p,3));const nr=take(Int8Array,n*4);g.setAttribute('normal',new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(nr,4),3,0,true));g.setAttribute('uv',new THREE.BufferAttribute(take(Uint16Array,n*2),2,true));g.setAttribute('skinIndex',new THREE.BufferAttribute(take(Uint8Array,n*4),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(take(Uint8Array,n*4),4,true));const c=take(Uint8Array,n*4),cf=new Float32Array(n*3);for(let i=0;i<n;i++)for(let k=0;k<3;k++)cf[i*3+k]=c[i*4+k]/255*1.25;g.setAttribute('color',new THREE.BufferAttribute(cf,3));g.setIndex(new THREE.BufferAttribute(take(Uint16Array,m.i),1));
    const t=await new THREE.TextureLoader().loadAsync(asset('p_'+id+'.webp'));t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;C[id]={g,t,j:m.j.map(a=>V(...a)),top:m.lo[1]+m.sz[1],mats:{}}}))})();
// 服の部分だけ色を替えられる素材
const mat=(id,tint)=>C[id].mats[tint??'']||=(()=>{const m=new THREE.MeshStandardMaterial({map:C[id].t,vertexColors:true,roughness:.78,alphaTest:.42,side:THREE.DoubleSide,envMapIntensity:.9});if(tint!=null){const c=new THREE.Color(tint);m.onBeforeCompile=s=>{s.uniforms.uT={value:c};s.fragmentShader='uniform vec3 uT;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nif(vMapUv.x<.624&&vMapUv.y<.624){if(diffuseColor.a<.9){float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=uT*(.45+l*1.1);}diffuseColor.a=1.;}')};m.customProgramCacheKey=()=>'tint'}return m})();
const HL=new THREE.LatheGeometry([[.002,.135],[.05,.13],[.095,.105],[.123,.06],[.133,.012],[.137,-.01],[.16,-.02],[.158,-.026],[.128,-.02]].reverse().map(p=>new THREE.Vector2(...p)),28).scale(.98,1,1.14),HG=new THREE.CylinderGeometry(.02,.02,.24,8).rotateX(PI/2);
const q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),X=V(1,0,0),v=V(0,0,0),S={L:1,R:-1},UPD=['spine','chest','neck','head'],KID={};for(const s of'LR')Object.assign(KID,{['cl'+s]:'ua'+s,['ua'+s]:'fa'+s,['fa'+s]:'ha'+s,['ha'+s]:'fi'+s,['ul'+s]:'ll'+s,['ll'+s]:'fo'+s});
/** idは m1 f1 m2 f2 crew staff。戻り値のgを置き、pose(名前, 時刻)で動かす */
export function human({id='m1',tint,helmet,seed=0,prop}={}){
  const c=C[id],bones=B.map((b,i)=>{const o=new THREE.Bone();o.position.copy(c.j[i]);if(b[1]>=0)o.position.sub(c.j[b[1]]);return o});B.forEach((b,i)=>b[1]>=0&&bones[b[1]].add(bones[i]));const g=new THREE.Group();g.userData.hum=1;const mesh=new THREE.SkinnedMesh(c.g,mat(id,tint)),h=new THREE.SkinnedMesh(c.g,hot);g.add(bones[0],mesh);bones[0].updateMatrixWorld(true);const sk=new THREE.Skeleton(bones);mesh.bind(sk,new THREE.Matrix4());h.bind(sk,new THREE.Matrix4());h.layers.set(1);mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=h.frustumCulled=false;
  if(helmet!=null){const m=new THREE.MeshStandardMaterial({color:helmet,roughness:.35}),e=new THREE.Mesh(HL,m),r=new THREE.Mesh(HG,m);e.position.set(0,c.top-.115-c.j[ID.head].y,.012);r.position.set(0,.128,0);r.scale.set(1,.5,.9);e.add(r);e.castShadow=true;bones[ID.head].add(e)}
  if(prop==='tx'){const m=new THREE.MeshStandardMaterial({color:0x2a2d30,roughness:.5}),e=new THREE.Mesh(new THREE.BoxGeometry(.26,.035,.12),m),s=new THREE.Mesh(new THREE.BoxGeometry(.2,.12,.012),new THREE.MeshStandardMaterial({color:0x0c1114,roughness:.15}));s.position.set(0,.07,.06);s.rotation.x=.5;e.add(s);e.position.set(0,1.1,.36);g.add(e)}
  const W=B.map(()=>new THREE.Quaternion()),D=B.map((b,i)=>KID[b[0]]?c.j[ID[KID[b[0]]]].clone().sub(c.j[i]).normalize():null),len=(a,b)=>c.j[ID[a]].distanceTo(c.j[ID[b]]),L1=len('ulL','llL'),L2=len('llL','foL'),ank=c.j[ID.foL].y,hy=c.j[0].y,drop=hy-c.j[ID.ulL].y;
  const put=(n,q)=>{const i=ID[n];W[i].copy(q);if(i)bones[i].quaternion.copy(q2.copy(W[B[i][1]]).invert().multiply(q))},aim=(n,x,y,z)=>{const i=ID[n];put(n,q1.setFromUnitVectors(D[i],v.set(x,y,z).normalize()))},rot=(n,x,y=0,z=0)=>{const i=ID[n];q1.setFromEuler(new THREE.Euler(x,y,z));put(n,q1.clone())};
  const o={g,h,mesh,bones,pose(P,t=0){const u=t+seed*1.7,br=sin(u*1.5)*.012,hip=bones[0];hip.quaternion.identity();W[0].identity();let y=hy;
    let lean=.02,yaw=0,nod=0;if(P==='sit')lean=.42+br;if(P==='chair')lean=.12+br;if(P==='wave'){lean=-.03;nod=-.3;yaw=sin(u*2.6)*.08}if(P==='walk')lean=.06;if(P==='tx')nod=.22;if(P==='phone')yaw=sin(u*.4)*.12;if(P==='lie')lean=br*.6;
    rot('spine',lean*.5+br*.5,yaw*.5,P==='stand'?sin(u*.35)*.012:0);rot('chest',lean+br,yaw,0);const hd=P==='sit'?.30+sin(u*.5)*.08:nod+sin(u*.31)*.05;rot('neck',lean*.6+hd*.5,yaw+sin(u*.23)*.14,0);rot('head',lean*.3+hd,yaw+sin(u*.23)*.3,P==='lie'?.25:0);
    for(const s of'LR'){const k=S[s];rot('cl'+s,lean,yaw,P==='wave'?k*.32:0);
      if(P==='wave'){const a=sin(u*5.2+(k>0?0:.5));aim('ua'+s,k*(.62+a*.1),.72,.18);aim('fa'+s,k*(.12+a*.42),.92,.12);aim('ha'+s,k*(.1+a*.5),.88,.1)}
      else if(P==='sit'){aim('ua'+s,k*.3,-.5,.8);aim('fa'+s,-k*.12,-.12,.98);aim('ha'+s,-k*.3,-.55,.75)}
      else if(P==='chair'){aim('ua'+s,k*.2,-.85,.5);aim('fa'+s,-k*.3,.08+.02*sin(u*3+k),.95);aim('ha'+s,-k*.2,-.1,.97)}
      else if(P==='lie'){aim('ua'+s,k*(s==='L'?.8:.42),-.75,.02);aim('fa'+s,k*(s==='L'?.75:.05),s==='L'?.35:-.95,.12);aim('ha'+s,k*(s==='L'?.5:-.1),s==='L'?.8:-.95,.05)}
      else if(P==='tx'){aim('ua'+s,k*.22,-.93,.2);aim('fa'+s,-k*.18,-.02,.97);aim('ha'+s,-k*.35,.1,.9)}
      else if(P==='phone'&&s==='R'){aim('ua'+s,-.36,-.72,.55);aim('fa'+s,.2,.9,-.02);aim('ha'+s,.35,.85,.05)}
      else if(P==='walk'){const a=-.42*k*sin(u*5.6);aim('ua'+s,k*.17,-cos(a),sin(a));const b=a+.42;aim('fa'+s,k*.06,-cos(b),sin(b));aim('ha'+s,0,-cos(b),sin(b))}
      else{aim('ua'+s,k*.17,-.97,.0);aim('fa'+s,k*.09,-.96,.2+br);aim('ha'+s,0,-.97,.16)}}
    if(P==='sit'){y=.13+drop;for(const s of'LR'){const k=S[s];aim('ul'+s,k*.22,.66,.7);aim('ll'+s,-k*.05,-.86,.42);rot('fo'+s,.05)}}
    else if(P==='chair'){y=.5+drop;for(const s of'LR'){const k=S[s];aim('ul'+s,k*.12,-.04,.99);aim('ll'+s,0,-1,.06);rot('fo'+s,0)}}
    else if(P==='walk'){let e=0;const F=[];for(const s of'LR'){const p=u*5.6+(s==='L'?0:PI),a=.46*sin(p),f=.12+.8*max(0,cos(p))**1.3;F.push([s,a,f]);e=max(e,L1*cos(a)+L2*cos(a-f))}y=e+ank+drop;for(const[s,a,f]of F){aim('ul'+s,S[s]*.02,-cos(a),sin(a));aim('ll'+s,0,-cos(a-f),sin(a-f));rot('fo'+s,-min(.25,max(-.5,a-f*.55))*.6)}}
    else if(P==='lie'){aim('ulL',.18,-.93,.32);aim('llL',.05,-.9,-.42);aim('ulR',-.1,-.99,.03);aim('llR',-.05,-1,-.02);rot('foL',.5);rot('foR',.55)}
    else for(const s of'LR'){const k=S[s];aim('ul'+s,k*.035,-.998,.02);aim('ll'+s,k*.0,-.998,-.05);rot('fo'+s,0,k*.18)}
    if(P==='lie'){hip.quaternion.setFromAxisAngle(X,-PI/2);y=.12}hip.position.set(c.j[0].x,y,P==='lie'?0:c.j[0].z);return o}};
  return o.pose('stand',0)}
