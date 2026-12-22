// ==== 2026-12-23 ホーム画面に入れた版のための仕組み ====
// 1) sw.js：一度読んだ絵やプログラムを端末に残し、次からは取り直さない
// 2) 開きっぱなしの古い版に気づいたら、ホームにいるときに自動で最新版へ切り替える
(function(){
if('serviceWorker' in navigator&&/^http/.test(location.protocol))addEventListener('load',()=>setTimeout(()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{}),2500));
const vers=t=>[...t.matchAll(/(?:src|href)="([\w./-]+\?v=\w+)"/g)].map(m=>m[1]).sort().join();
let mine='';addEventListener('DOMContentLoaded',()=>{mine=vers([...document.querySelectorAll('script[src],link[href]')].map(e=>e.src?'src="'+e.getAttribute('src')+'"':'href="'+e.getAttribute('href')+'"').join(' '))}); // 全部の部品が並んでから控える
let last=Date.now(),old=false,busyChk=false;
const atHome=()=>!!document.querySelector('.home4')&&!document.querySelector('.settings-modal,.pmenu');
function swap(){if(!old||!atHome())return;let t=0;try{t=+sessionStorage.getItem('kamigami-swap')||0;if(Date.now()-t<6e5)return;sessionStorage.setItem('kamigami-swap',Date.now())}catch(e){return}location.reload()}
async function check(){if(busyChk||document.hidden||Date.now()-last<3e5||!mine)return;busyChk=true;last=Date.now();
 try{let r=await fetch(location.pathname,{cache:'no-store'});if(r.ok){let v=vers(await r.text());if(v&&v!==mine){old=true;swap()}}}catch(e){}busyChk=false}
document.addEventListener('visibilitychange',()=>setTimeout(check,300));addEventListener('pageshow',e=>{if(e.persisted)setTimeout(check,300)});
{const h=home;home=function(){let r=h.apply(this,arguments);setTimeout(()=>{swap();check()},50);return r}}
})();
