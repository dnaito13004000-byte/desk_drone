// AIで骨格の点を読み取る（MediaPipe Pose。写真は端末の外に出ない）
import {cfg} from './util.js';
import {guided,contourLoops,chaikin,boxMean} from './outline.js';
const BASE='https://cdn.jsdelivr.net/npm/@mediapipe/pose@0.5.1675469404/';
let pp=null,lock=Promise.resolve();
const script=src=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.crossOrigin='anonymous';s.onload=res;s.onerror=()=>rej(new Error('load'));document.head.appendChild(s)});
export function getPose(){
 return pp||(pp=(async()=>{
  if(!window.Pose)await script(BASE+'pose.js');
  const p=new window.Pose({locateFile:f=>BASE+f});p.setOptions({modelComplexity:cfg.get('acc','std')==='high'?2:1,smoothLandmarks:false,enableSegmentation:true,minDetectionConfidence:.4});
  await Promise.race([p.initialize(),new Promise((_,r)=>setTimeout(()=>r(new Error('timeout')),60000))]);return p;
 })().catch(e=>{pp=null;throw e}));
}
export const setAcc=()=>{if(pp)pp.then(p=>p.setOptions({modelComplexity:cfg.get('acc','std')==='high'?2:1})).catch(()=>{})};
/* 1枚を読む。同時には1つだけ動かす */
export function infer(cv,mask){
 const run=async()=>{const p=await getPose();return new Promise((res,rej)=>{const t=setTimeout(()=>rej(new Error('timeout')),30000);
  p.onResults(r=>{clearTimeout(t);let m=null;if(mask&&r.segmentationMask){m=document.createElement('canvas');m.width=cv.width;m.height=cv.height;m.getContext('2d').drawImage(r.segmentationMask,0,0,m.width,m.height)}res({lm:r.poseLandmarks||null,mask:m})});p.reset();p.send({image:cv}).catch(rej)})};
 const q=lock.then(run,run);lock=q.catch(()=>{});return q;
}
const PAIR=[[1,4],[2,5],[3,6],[7,8],[9,10],[11,12],[13,14],[15,16],[17,18],[19,20],[21,22],[23,24],[25,26],[27,28],[29,30],[31,32]];
/* 写真を切り出し・左右反転して読み、元の写真の座標に戻す */
async function pass(img,crop,size,flip,mask){
 const [cx,cy,cw,ch]=crop,k=Math.min(1.6,size/Math.max(cw,ch)),W=Math.round(cw*k),H=Math.round(ch*k),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
 x.fillStyle='#808080';x.fillRect(0,0,W,H);if(flip){x.translate(W,0);x.scale(-1,1)}x.drawImage(img,-cx*k,-cy*k,img.width*k,img.height*k);
 const r=await infer(c,mask);if(!r.lm)return null;
 const L=r.lm.map(p=>[(flip?W-p.x*W:p.x*W)/k+cx,p.y*H/k+cy,p.visibility??1]);if(flip)for(const [a,b] of PAIR){const t=L[a];L[a]=L[b];L[b]=t}
 return {L,mask:r.mask};
}
/* 見方を変えて4回読み、いちばん外れた値を除いて平均する（1回だけより、ぶれが小さくなる） */
export async function analyze(img,step){
 const full=[0,0,img.width,img.height],a=await pass(img,full,1100,false,true);step&&step(1);if(!a)return null;
 const runs=[a.L],xs=a.L.map(p=>p[0]),ys=a.L.map(p=>p[1]);
 const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),h=y1-y0,w=Math.max(x1-x0,h*.42),mx=(x0+x1)/2,crop=[mx-w*.8,y0-h*.17,w*1.6,h*1.29].map(Math.round);
 for(const [cr,sz,fl] of [[full,1100,true],[crop,900,false],[crop,900,true]]){await new Promise(r=>setTimeout(r,16));const r=await pass(img,cr,sz,fl,false).catch(()=>null);if(r&&Math.abs(r.L[0][1]-a.L[0][1])<h*.15)runs.push(r.L);step&&step(runs.length)}
 const lm=a.L.map((_,i)=>[0,1].map(d=>{const v=runs.map(r=>r[i][d]).sort((p,q)=>p-q);if(v.length<4)return v.reduce((p,q)=>p+q,0)/v.length;const m=(v[1]+v[2])/2;v.splice(m-v[0]>v[3]-m?0:3,1);return (v[0]+v[1]+v[2])/3}).concat(Math.max(...runs.map(r=>r[i][2]))));
 return {lm,runs,mask:a.mask,outline:a.mask?outline(a.mask,img):null};
}
/* 輪郭 */
function outline(m,img){
 try{
  const W=Math.min(520,img.width),H=Math.round(img.height*W/img.width),N=W*H,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});
  x.drawImage(m,0,0,W,H);const md=x.getImageData(0,0,W,H).data;x.clearRect(0,0,W,H);x.drawImage(img,0,0,W,H);const id=x.getImageData(0,0,W,H).data;
  const p=new Float32Array(N),q=new Float32Array(N);for(let i=0;i<N;i++)p[i]=md[i*4]/255;
  for(let ch=0;ch<3;ch++){const I=new Float32Array(N);for(let i=0;i<N;i++)I[i]=id[i*4+ch]/255;const g=guided(I,p,W,H,6,.0025);for(let i=0;i<N;i++)q[i]+=g[i]/3}
  const mp=boxMean(p,W,H,10);for(let i=0;i<N;i++)if(mp[i]<.02)q[i]=0;else if(mp[i]>.98)q[i]=1;
  let l=contourLoops(q,W,H,.5);if(!l.length)return null;const mx=Math.max(...l.map(a=>a.length)),sx=img.width/W,sy=img.height/H;
  return l.filter(a=>a.length>mx*.12).map(a=>{a=chaikin(a.filter((_,i)=>i%3===0),1);return a.map(([u,v])=>[Math.round((u+.5)*sx),Math.round((v+.5)*sy)])});
 }catch(e){return null}
}
const mid=(a,b,w=.5)=>[a[0]*w+b[0]*(1-w),a[1]*w+b[1]*(1-w)];
/* 正面：33点 → 使う点。頭の傾きは、目・耳・口の左右の組をまとめて求める（1組だけよりぶれにくい） */
export function frontPts(L){
 const s=Math.sign(L[11][0]-L[12][0])||1;let a=0,b=0;for(const [l,r] of [[2,5],[3,6],[1,4],[7,8],[9,10]]){const dx=(L[l][0]-L[r][0])*s,dy=L[l][1]-L[r][1];a+=dx*dy;b+=dx*dx}
 const t=b?a/b:0,e=mid(L[2],L[5]),h=Math.abs(L[2][0]-L[5][0])/2,P=i=>[L[i][0],L[i][1]];
 return {eyeR:[e[0]-h*s,e[1]-h*t],eyeL:[e[0]+h*s,e[1]+h*t],shR:P(12),shL:P(11),hipR:P(24),hipL:P(23),kneeR:P(26),kneeL:P(25),ankR:P(28),ankL:P(27)};
}
/* 横向き：体の左右の点の真ん中を使う。AIの「耳」は実際の耳より前（ほお骨のあたり）に出るので、鼻との距離と頭の輪郭から本来の位置へ直す */
export function sideInfo(L){
 const F=L[0][0]-(L[7][0]+L[8][0])/2>=0?1:-1,nr=F<0?0:1; // 左を向く＝体の左側が手前
 const vis=k=>[L[k][2],L[k+1][2]],near=(k)=>L[k+nr],far=k=>L[k+1-nr],P=k=>mid(near(k),far(k),vis(k)[1-nr]<.25?.8:.55);
 return {F,near,P,yaw:Math.abs(L[11][0]-L[12][0])/(Math.hypot(P(11)[0]-P(23)[0],P(11)[1]-P(23)[1])*.75||1)};
}
export function sidePts(L,mask,scale=1){
 const {F,near,P}=sideInfo(L),n=L[0],e=near(7),eye=near(2),d=Math.abs(P(11)[1]-e[1])||1;
 let x=n[0]-F*Math.abs(e[0]-n[0])*1.33,y=e[1]+.09*d;
 if(mask){try{
  const w=mask.width,h=mask.height,k=scale,g=mask.getContext('2d',{willReadFrequently:true}),row=(yy,dir)=>{const r=Math.max(0,Math.min(h-1,Math.round(yy*k))),a=g.getImageData(0,r,w,1).data;let i=Math.round(e[0]*k),c=0;while(i>=0&&i<w&&a[i*4]>110&&c<d*k*2.5){i+=dir;c++}return i/k};
  const fr=(row(eye[1]-.06*d,F)+row(eye[1]-.12*d,F))/2,bk=(row(y,-F)+row(y-.1*d,-F))/2,len=Math.abs(fr-bk),x2=fr-F*.47*len;
  if(len>.7*d&&len<2.2*d&&Math.abs(x2-x)<.2*len)x=(x+x2)/2;
 }catch(_){}}
 return {pts:{ear:[x,y],sh:P(11),hip:P(23),knee:P(25),ank:P(27)},F};
}
