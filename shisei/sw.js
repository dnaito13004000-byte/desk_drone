// 一度開けば、電波の弱い場所でも使えるようにする。画面の本体は新しいものを優先し、つながらないときだけ保存分を使う
const V='miel-202612310204',L=["./","index.html","manifest.webmanifest","icon.svg","sample-front.jpg","sample-side.jpg","a/app-KQILXZ6D.js","a/body3d-YKRQQZKX.js","a/report-KIZNQN5R.js","a/chunk-F7URY645.js","a/chunk-DG2F4HRD.js","a/style-XVDDEURD.css","a/body-202612310204.bin","a/pelvis-202612310204.bin"],CDN='miel-cdn-2';
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(L.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>/^miel-/.test(n)&&n!==V&&n!==CDN).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 if(u.hostname==='cdn.jsdelivr.net'){e.respondWith(caches.open(CDN).then(async c=>{const h=await c.match(r.url);if(h)return h;const n=await fetch(r.url,{mode:'cors',credentials:'omit'}).catch(()=>fetch(r));if(n.ok)c.put(r.url,n.clone());return n}));return}
 if(u.origin!==location.origin||!u.pathname.startsWith(new URL(self.registration.scope).pathname)||u.pathname.endsWith('version.json')||u.pathname.endsWith('sw.js'))return;
 if(r.mode==='navigate'){e.respondWith(fetch(r).catch(()=>caches.match('index.html',{ignoreSearch:true})));return}
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(h=>h||fetch(r)));
});
