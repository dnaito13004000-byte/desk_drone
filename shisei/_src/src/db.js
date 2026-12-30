// 保存：記録・写真・お客様・チームは端末のIndexedDBに置く。以前の版（localStorage）のデータは消さずに引き継ぐ
import {cfg,uid} from './util.js';
let dbp;
function open(){return dbp||(dbp=new Promise((res,rej)=>{const r=indexedDB.open('miel',2);
 r.onupgradeneeded=()=>{const d=r.result;for(const [n,o] of [['ph'],['rec',{keyPath:'id'}],['people',{keyPath:'id'}],['teams',{keyPath:'id'}]])if(!d.objectStoreNames.contains(n))d.createObjectStore(n,o)};
 r.onsuccess=()=>res(r.result);r.onerror=()=>{dbp=null;rej(r.error)};r.onblocked=()=>rej(new Error('blocked'))}))}
async function tx(store,mode,fn){const d=await open();return new Promise((res,rej)=>{const t=d.transaction(store,mode),r=fn(t.objectStore(store));t.oncomplete=()=>res(r&&r.result);t.onerror=t.onabort=()=>rej(t.error||new Error('db'))})}
export const DB={
 all:s=>tx(s,'readonly',o=>o.getAll()),get:(s,k)=>tx(s,'readonly',o=>o.get(k)),keys:s=>tx(s,'readonly',o=>o.getAllKeys()),
 put:(s,v,k)=>tx(s,'readwrite',o=>k===undefined?o.put(v):o.put(v,k)),del:(s,k)=>tx(s,'readwrite',o=>o.delete(k)),clear:s=>tx(s,'readwrite',o=>o.clear())
};
/* 一覧は起動時に読み、メモリ上でも持つ */
export const S={people:[],recs:[],teams:[]};
const byT=(a,b)=>b.t-a.t;
export const recsOf=pid=>S.recs.filter(r=>r.pid===pid).sort(byT);
export const person=id=>S.people.find(p=>p.id===id);
export const team=id=>S.teams.find(t=>t.id===id);
export const rec=id=>S.recs.find(r=>r.id===id);
export async function load(){
 await migrate();
 const [p,r,t]=await Promise.all([DB.all('people'),DB.all('rec'),DB.all('teams')]);
 S.people=p;S.recs=r.sort(byT);S.teams=t;
 try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
}
export async function savePerson(p){if(!p.id){p.id=uid();p.t=Date.now()}const i=S.people.findIndex(x=>x.id===p.id);i<0?S.people.push(p):S.people[i]=p;await DB.put('people',p);return p}
export async function saveTeam(t){if(!t.id)t.id=uid();const i=S.teams.findIndex(x=>x.id===t.id);i<0?S.teams.push(t):S.teams[i]=t;await DB.put('teams',t);return t}
export async function saveRec(r,ph){if(ph)await DB.put('ph',ph,r.id);await DB.put('rec',r);const i=S.recs.findIndex(x=>x.id===r.id);i<0?S.recs.push(r):S.recs[i]=r;S.recs.sort(byT);return r}
export async function delRec(id){S.recs=S.recs.filter(r=>r.id!==id);await DB.del('rec',id);await DB.del('ph',id)}
export async function delPerson(id){for(const r of recsOf(id))await delRec(r.id);S.people=S.people.filter(p=>p.id!==id);await DB.del('people',id)}
export async function delTeam(id){for(const p of S.people.filter(p=>p.team===id)){p.team='';await savePerson(p)}S.teams=S.teams.filter(t=>t.id!==id);await DB.del('teams',id)}
/* 以前の版からの引き継ぎ（元のデータは残しておく） */
function fromOld(hist,clients,people){
 const map=new Map(people.map(p=>[p.name,p])),np=[],nr=[];
 const who=(n,h)=>{n=(n||'').trim()||'お名前なし';let p=map.get(n);if(!p){p={id:uid(),t:h?h.t:0,name:n,age:h&&h.age||'adult'};map.set(n,p);np.push(p)}if(h){if(h.age)p.age=h.age;if(h.height)p.height=h.height}return p};
 (clients||[]).forEach(n=>who(n));
 [...(hist||[])].sort((a,b)=>a.t-b.t).forEach(h=>{const p=who(h.name,h);nr.push({id:'o'+h.t,t:h.t,pid:p.id,date:h.date,memo:h.memo||'',age:h.age||'adult',height:h.height||null,av:1,score:h.score,type:h.type,m:h.m||{},tf:h.tf,ts:h.ts,cond:h.cond||null})});
 return {np,nr};
}
async function migrate(){
 if(cfg.get('v2'))return;
 let hist=[],cl=[];try{hist=JSON.parse(localStorage.getItem('miel-hist'))||[];cl=JSON.parse(localStorage.getItem('miel-clients'))||[]}catch(e){}
 if(hist.length||cl.length){
  const {np,nr}=fromOld(hist,cl,await DB.all('people'));for(const p of np)await DB.put('people',p);
  for(const r of nr){await DB.put('rec',r);const ph=await DB.get('ph',String(r.t)).catch(()=>null);if(ph)await DB.put('ph',ph,r.id)}
 }
 cfg.set('v2',1);
}
/* バックアップ */
const CFG=['shop','next','menu','acc','age','sound'];
export async function exportAll(photos){
 const o={app:'shisei-miel',format:2,exportedAt:new Date().toISOString(),counts:{people:S.people.length,records:S.recs.length},people:S.people,teams:S.teams,recs:S.recs,cfg:Object.fromEntries(CFG.map(k=>[k,cfg.get(k,null)]))};
 const parts=[JSON.stringify(o).slice(0,-1),',"photos":{'];let first=true;
 if(photos)for(const r of S.recs){const ph=await DB.get('ph',r.id).catch(()=>null);if(ph){parts.push((first?'':',')+JSON.stringify(r.id)+':'+JSON.stringify(ph));first=false}}
 parts.push('}}');return new Blob(parts,{type:'application/json'});
}
export function readBackup(txt){
 const o=JSON.parse(txt);if(!o||o.app!=='shisei-miel')throw 0;
 if(o.format===2)return {people:o.people||[],teams:o.teams||[],recs:o.recs||[],photos:o.photos||{},cfg:o.cfg||{},at:o.exportedAt};
 if(o.format===1&&o.data){const {np,nr}=fromOld(o.data['miel-hist'],o.data['miel-clients'],[]),ph={};for(const [k,v] of Object.entries(o.photos||{}))ph['o'+k]=v;return {people:np,teams:[],recs:nr,photos:ph,cfg:{menu:o.data['miel-menu'],shop:o.data['miel-shop']},at:o.exportedAt}}
 throw new Error('new');
}
export async function restore(b,mode){
 // 先に書き込み、全部うまくいってから古いものを消す（途中で失敗したら、書き込んだ分だけ取り消す）
 const over=mode==='over',had={people:new Set(S.people.map(p=>p.id)),rec:new Set(S.recs.map(r=>r.id)),teams:new Set(S.teams.map(t=>t.id))},added=[],keep={people:new Set(),rec:new Set(),teams:new Set()};
 const put=async(st,v)=>{keep[st].add(v.id);if(!over&&had[st].has(v.id))return;await DB.put(st,v);if(!had[st].has(v.id))added.push([st,v.id])};
 try{
  const map={},names=new Map((over?[]:S.people).map(p=>[p.name,p.id]));
  for(const t of b.teams)await put('teams',t);
  for(const p of b.people){const id=names.get(p.name);if(id&&id!==p.id)map[p.id]=id;else await put('people',p)}
  for(const r of b.recs){if(!over&&had.rec.has(r.id))continue;if(b.photos[r.id]){await DB.put('ph',b.photos[r.id],r.id);if(!had.rec.has(r.id))added.push(['ph',r.id])}await put('rec',map[r.pid]?{...r,pid:map[r.pid]}:r)}
 }catch(e){for(const [st,id] of added)await DB.del(st,id).catch(()=>{});throw e}
 if(over){
  for(const st of ['people','rec','teams'])for(const id of had[st])if(!keep[st].has(id)){await DB.del(st,id);if(st==='rec')await DB.del('ph',id)}
  for(const [k,v] of Object.entries(b.cfg||{}))if(v!=null)cfg.set(k,v);
 }
 cfg.set('v2',1);
}
