// 1回分の測定：写真を受け取り、裏で読み取り、そろったら自動で保存する
import {today,uid,loadImg} from './util.js';
import {analyze,frontPts,frontRot,sidePts,headPitch,sideInfo} from './ai.js';
import {measure,score,typeOf,motion,classify,legCm,AV,CV,I} from './measure.js';
import {S as DATA,person,saveRec,savePerson,DB} from './db.js';
export const KINDS=['front','side','bendL','bendR','arms','fwd'];
export const newSes=pid=>({id:uid(),t:Date.now(),pid,date:today(),shots:{},rec:null,on:()=>{}});
const toCanvas=(im,mx=1500)=>{const W=im.naturalWidth||im.width,H=im.naturalHeight||im.height,k=Math.min(1,mx/Math.max(W,H)),c=document.createElement('canvas');c.width=Math.round(W*k);c.height=Math.round(H*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c};
export async function fileCanvas(f){const u=URL.createObjectURL(f);try{return toCanvas(await loadImg(u))}finally{URL.revokeObjectURL(u)}}
const r1=p=>[Math.round(p[0]*10)/10,Math.round(p[1]*10)/10],rp=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,r1(v)]));
/* 写真を1枚足す。kindが無いときは、写っている姿勢から自動で見分ける */
export async function add(S,cv,kind,meta={}){
 const key=kind||'?'+uid(),sh={cv,st:'busy',step:0,meta,kind};S.shots[key]=sh;S.on();
 try{
  const a=await analyze(cv,n=>{sh.step=n;S.on()});if(S.shots[key]!==sh)return;if(!a)throw new Error('none');
  const si=sideInfo(a.lm),got=classify(a.lm,si.yaw);sh.lm=a.lm.map(p=>r1(p));sh.a=a;sh.w=cv.width;sh.h=cv.height;sh.outline=a.outline;sh.yaw=si.yaw;sh.got=got;let k=kind;
  if(!kind){k=got;delete S.shots[key];S.shots[k]=sh;sh.kind=k}
  // 正面と横が逆に入っているときは、入れ替える
  else if((kind==='front'&&got==='side')||(kind==='side'&&got==='front'&&si.yaw>.6)){const o=S.shots[got];if(!o||o.got===kind){delete S.shots[key];if(o){S.shots[kind]=o;o.kind=kind;prep(o,kind)}S.shots[got]=sh;sh.kind=k=got;sh.moved=1}}
  prep(sh,k);sh.st='ok';
 }catch(e){if(S.shots[key]===sh||Object.values(S.shots).includes(sh)){sh.st='ng';sh.err=e.message==='none'?'人を見つけられませんでした。全身が写った写真でお試しください':e.message==='timeout'||e.message==='load'?'AIを読み込めませんでした。通信の状態を確かめてください':'読み取れませんでした'}}
 S.pend=(S.pend||0)+1;S.on();S.q=(S.q||Promise.resolve()).then(()=>commit(S)).catch(e=>{console.error(e);S.err=e});await S.q;S.pend--;S.on();
}
/* 点と、ぶれの元になる4回分の点 */
function prep(sh,k){
 const a=sh.a;if(k==='front'){sh.pts=rp(frontPts(a.lm));sh.rp=a.runs.map(frontPts);const q=frontRot(a.lm);sh.rot={pel:Math.round(q.pel*10)/10,sh:Math.round(q.sh*10)/10};sh.rr=a.runs.map(frontRot)}
 else if(k==='side'){const s=a.mask?a.mask.width/sh.w:1,q=sidePts(a.lm,a.mask,s);sh.pts=rp(q.pts);sh.F=q.F;sh.hp=headPitch(a.lm,q.pts.ear,q.F);sh.rp=a.runs.map(r=>sidePts(r,a.mask,s).pts)}
 sh.ai=sh.pts&&JSON.parse(JSON.stringify(sh.pts));
}
export const view=sh=>({pts:sh.pts,w:sh.w,h:sh.h,F:sh.F,hp:sh.hp,outline:sh.outline});
const r2=o=>{for(const k in o)o[k]=Math.round(o[k]*100)/100;return o};
function sdOf(sh,v,w){const o={};if(!sh.rp||sh.rp.length<2)return o;const ms=sh.rp.map((p,i)=>measure(v,{pts:p,w:sh.w,h:sh.h,F:sh.F,rot:sh.rr&&sh.rr[i]},w));for(const k in ms[0]){const a=ms.map(m=>m[k]).filter(x=>x!=null);if(a.length<2)continue;const q=a.reduce((x,y)=>x+y)/a.length;o[k]=Math.sqrt(a.reduce((s,x)=>s+(x-q)**2,0)/(a.length-1)/a.length)}return r2(o)}
/* 点から記録の数値を作り直す（点を直したあとにも使う） */
export function calc(r){
 r.cv=CV; const w={age:r.age,height:r.height};r.m=r2({...(r.front?measure('front',r.front,w):{}),...(r.side?measure('side',r.side,w):{})});/* 読み取りが安定しなかった項目は判定しない */r.un=[];for(const k of ['pelR','twist'])if(r.sd&&r.sd[k]>3)delete r.m[k];for(const k in r.m)if(!I[k].ref&&r.sd&&r.sd[k]>I[k].a*.5){r.un.push(k);delete r.m[k]}r.score=score(r.m);r.type=typeOf(r.m);
 const leg=r.side?legCm(r.side,w):null;for(const k in r.mo||{}){const q=r.mo[k],x=motion(k,q.lm,w,leg,q.outline);for(const a of ['deg','L','R','ffd'])if(x[a]!=null)q[a]=Math.round(x[a]*10)/10;q.pts=x.pts}
 return r;
}
/* 保存ずみの記録を、新しい計算でやり直す（点や写真は変えない） */
export async function upgrade(){for(const r of [...DATA.recs])if(r.av===AV&&r.cv!==CV&&(r.front||r.side))try{calc(r);await saveRec(r)}catch(e){console.error(e)}}
const jpg=(c,mx,q)=>toCanvas(c,mx).toDataURL('image/jpeg',q);
/* 正面と横がそろったら記録にする。動きの写真があとから来たら足す */
export async function commit(S){
 const f=S.shots.front,s=S.shots.side,p=person(S.pid);if(!f||!s||f.st!=='ok'||s.st!=='ok'||(!p&&!S.demo))return null;
 const w=p?{age:p.age,height:p.height||null}:S.demo,slim=q=>({pts:q.pts,ai:q.ai,w:q.w,h:q.h,outline:q.outline,tilt:q.meta.tilt??null,fix:q.meta.fix??null,...(q.F?{F:q.F,hp:q.hp??0}:{}),...(q.rot?{rot:q.rot}:{})});
 const r=S.rec||{id:S.id,t:S.t,pid:S.pid,date:S.date,memo:'',av:AV};Object.assign(r,{age:w.age||'adult',height:w.height||null});r.front=slim(f);r.side=slim(s);r.sd={...(r.sd||{}),...sdOf(f,'front',w),...sdOf(s,'side',w)};r.mo={};
 for(const k of KINDS.slice(2)){const q=S.shots[k];if(q&&q.st==='ok')r.mo[k]={lm:q.lm,w:q.w,h:q.h,outline:q.outline}}
 calc(r);S.rec=r;const ph={};for(const k of KINDS){const q=S.shots[k];if(q&&q.st==='ok')ph[k]=q.jpg=q.jpg||jpg(q.cv,1500,.86)}S.ph=ph;
 if(!S.demo)await saveRec(r,ph);S.on();return r;
}
/* 記録の写真（以前の版の形にも対応） */
export async function photos(r){if(r.demo&&r.ph)return r.ph;const p=await DB.get('ph',r.id).catch(()=>null)||{};return {...p,front:p.front||p.pf||r.tf||null,side:p.side||p.ps||r.ts||null}}
export {savePerson,I};
