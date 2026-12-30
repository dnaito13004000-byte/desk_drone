import {$,$$,ic,toast,loadImg,esc,cfg} from './util.js';
import {load,person,team,rec} from './db.js';
import * as P from './pages.js';
import {resultPage,comparePage} from './result.js';
import {newSes,add,upgrade} from './flow.js';
const V=APP_VER,main=$('#main'),nav=$('#nav');
/* 新しい版が出ていたら読み込み直す。測定中は避ける */
fetch('version.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{if(j&&j.v&&j.v!==V&&!/^#(m|demo)/.test(location.hash)){const k='miel-reload-'+j.v;try{if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,'1')}catch(e){}const u=new URL(location.href);u.searchParams.set('v',j.v);location.replace(u.toString())}}).catch(()=>{});
const TABS=[['home','ホーム','house'],['people','お客様','users'],['measure','測る','scan-line'],['teams','チーム','users-round'],['settings','設定','settings']];
nav.innerHTML=TABS.map(([k,n,i])=>`<a href="#${k}" data-t="${k}">${ic(i)}<span>${n}</span></a>`).join('');
let DEMO=null,tok=0;const pos={};
export function go(h,rep){if(rep)history.replaceState(null,'','#'+h),route();else if(location.hash==='#'+h)route();else location.hash=h}
const ctx={go,ver:V};
async function route(){
 const t=++tok,h=decodeURIComponent(location.hash.slice(1))||'home',[a,b,c]=h.split('/');P.leaveMeasure();
 const el=document.createElement('div');el.className='page p-'+a;main.replaceChildren(el);scrollTo(0,0);document.body.dataset.p=a;
 const on={p:'people',r:'people',c:'people',m:'measure',t:'teams',demo:'home',about:'settings'}[a]||a;$$('a',nav).forEach(x=>x.dataset.t===on?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current'));
 try{
  if(a==='home')P.home(el,ctx);
  else if(a==='people')P.people(el,ctx);
  else if(a==='p')person(b)?P.personPage(el,person(b),ctx):go('people',true);
  else if(a==='r'){const r=rec(b);r?await resultPage(el,r,ctx):go('people',true)}
  else if(a==='c'){const x=rec(b),y=rec(c);x&&y?await comparePage(el,x,y,ctx):go('people',true)}
  else if(a==='m')await P.measurePage(el,b,c,ctx);
  else if(a==='measure')who(el);
  else if(a==='teams')P.teams(el,ctx);
  else if(a==='t')team(b)?P.teamPage(el,team(b),ctx):go('teams',true);
  else if(a==='settings')P.settings(el,ctx);
  else if(a==='about')P.about(el,ctx);
  else if(a==='demo')await demo(el);
  else go('home',true);
 }catch(e){if(t===tok){console.error(e);el.innerHTML=`<div class="wrap"><section class="sec"><h2>画面を表示できませんでした</h2><p>もう一度開き直してください。記録は残っています。</p><button class="btn pri" onclick="location.reload()">読み込み直す</button></section></div>`}}
}
/* 「測る」を押したとき：だれを測るか選ぶ */
async function who(el){P.home(el,ctx);const id=await P.finder();if(id==='+'){const p=await P.personForm();go(p?'m/'+p.id:'home',true)}else go(id?'m/'+id:'home',true)}
/* サンプル：実際にAIで読み取る */
async function demo(el){
 if(DEMO){await resultPage(el,DEMO,ctx);return}
 el.innerHTML=`<header class="top"><button class="ib" data-b aria-label="戻る">${ic('chevron-left')}</button><h1>サンプル</h1></header><div class="wrap ms"><div class="slots"><span class="slot busy"><img src="sample-front.jpg" alt=""><span class="sl-n">正面</span><span class="sl-b"><i></i></span></span><span class="slot busy"><img src="sample-side.jpg" alt=""><span class="sl-n">横</span><span class="sl-b"><i></i></span></span></div><p class="st" aria-live="polite">AIが読み取っています</p></div>`;$('[data-b]',el).onclick=()=>go('home');
 const S=newSes(null);S.demo={age:'adult',height:172};S.on=()=>{const b=$$('.sl-b i',el);['front','side'].forEach((k,i)=>{if(b[i]&&S.shots[k])b[i].style.width=(S.shots[k].st==='ok'?100:8+S.shots[k].step*11.5)+'%'})};
 const cv=async s=>{const im=await loadImg(s),k=Math.min(1,1500/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c};
 const [f,s]=await Promise.all([cv('sample-front.jpg'),cv('sample-side.jpg')]);await Promise.all([add(S,f,'front'),add(S,s,'side')]);
 if(!S.rec){const e=Object.values(S.shots).find(q=>q.err);$('.st',el)&&($('.st',el).textContent=(e&&e.err)||'読み取れませんでした');return}
 DEMO=S.rec;DEMO.demo=1;DEMO.ph=S.ph;if(el.isConnected)await resultPage(el,DEMO,ctx);
}
addEventListener('hashchange',route);addEventListener('jobs',()=>{if(/^#?(home|t\/|$)/.test(location.hash.slice(1)))route()});
addEventListener('beforeunload',e=>{if(P.JOBS.length){e.preventDefault();e.returnValue=''}});
(async()=>{
 if(/^#m/.test(location.hash))history.replaceState(null,'','#home');
 try{await load();await upgrade()}catch(e){console.error(e);toast('保存した記録を読み込めませんでした。ほかのタブを閉じて、開き直してください','ng')}
 $('#boot')?.remove();route();
 if('serviceWorker' in navigator&&isSecureContext)navigator.serviceWorker.register('sw.js?v='+V).catch(()=>{});
})();
