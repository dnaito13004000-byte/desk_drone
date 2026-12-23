// 『神々の一手』専用の保存係。kamigami/ の中だけに効く。
// ・index.html：いつも最新を取りに行く（3秒つながらなければ保存した版）
// ・?v= つきのファイル：保存した版をすぐ出す（?v= の書き換え忘れに備え、10分以上たっていれば裏で新しくする）
// ・絵など：保存した版をすぐ出し、10分以上たっていれば裏で新しくする
// ・音と動画、よそのサイトのものには触らない
const C='kamigami-1',AGE=6e5;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('kamigami-')&&k!==C)await caches.delete(k);await self.clients.claim()})()));
async function save(req,res){if(!res||res.status!==200||res.type!=='basic')return;try{let c=await caches.open(C),u=new URL(req.url);
 if(u.searchParams.has('v'))for(const k of await c.keys(req,{ignoreSearch:true}))if(k.url!==req.url)await c.delete(k);
 await c.put(req,res)}catch(e){}}
self.addEventListener('fetch',e=>{let q=e.request,u=new URL(q.url);
 if(q.method!=='GET'||u.origin!==location.origin||q.headers.has('range')||/\.(mp3|wav|mp4|m4a)$/.test(u.pathname)||q.cache==='no-store')return;
 if(q.mode==='navigate'){let key=new Request(u.origin+u.pathname);
  e.respondWith((async()=>{let net=fetch(q.url,{cache:'no-cache'}).then(r=>{e.waitUntil(save(key,r.clone()));return r});net.catch(()=>{});
   let c=await caches.open(C),old=await c.match(key);if(!old)return net;
   return Promise.race([net,new Promise((_,x)=>setTimeout(x,3000))]).catch(()=>old)})());return}
 e.respondWith((async()=>{let c=await caches.open(C),old=await c.match(q);
  let get=()=>fetch(q).then(r=>{e.waitUntil(save(q,r.clone()));return r});
  if(!old)return get();
  if(Date.now()-Date.parse(old.headers.get('date')||0)>AGE)e.waitUntil(get().catch(()=>{}));
  return old})())});
