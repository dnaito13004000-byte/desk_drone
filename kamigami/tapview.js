// ==== 2026-12-03 対戦中にカードをタップすると、画面いっぱいに大きく表示 ／ 覚醒できるときは覚醒ボタンを虹色に ====
// 遊ぶ操作は今までどおり（大きな表示の下に、そのカードで使えるボタンを並べる。押すと元のボタンと同じ動き）。
// 攻撃先・技や呪文の対象を選んでいる最中のタップは、ふだんどおり「対象を選ぶ」として扱い、大きな表示は出さない。
(()=>{
const css=`
.tapview{position:fixed;inset:0;z-index:9150;display:grid;grid-template-rows:1fr auto;gap:10px;padding:max(12px,env(safe-area-inset-top)) 12px max(14px,env(safe-area-inset-bottom));background:rgba(4,3,12,.94);color:#f3e6c4}
.tapview .tv-card{align-self:center;justify-self:center;width:min(86vw,400px,calc((100svh - 210px)*.666))}
.tapview .tv-card .cardbox,.tapview .tv-card>.gc{display:block;width:100%}
.tapview .tv-info{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center}
.tapview .tv-live{white-space:pre-line;line-height:1.5;font:700 13px sans-serif;color:#e8dcc0}
.tapview .tv-btns{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;width:min(100%,460px)}
.tapview .tv-btns button{flex:1 1 40%;min-height:46px;padding:.6em 1em;border-radius:12px;font:800 15px sans-serif;border:1.5px solid #e8c46a;background:linear-gradient(#3b2472,#25154c);color:#fff4d8}
.tapview .tv-btns button.tv-go{background:linear-gradient(#ffe39a,#d29b35);color:#2d1c04;border-color:#fff3c4}
.tapview .tv-btns button[disabled]{opacity:.45}
.tapview .tv-btns .tv-more,.tapview .tv-btns .tv-close{background:rgba(30,24,60,.9);border-color:rgba(226,181,74,.6);color:#ffe7a8}
.tapview .tv-tip{font:600 11.5px sans-serif;color:#bfb293}
body:has(.tapview) .gdetail{z-index:9300}
/* 覚醒できるときの虹色 */
@keyframes awkFlow{0%{background-position:0% 50%}100%{background-position:200% 50%}}
@keyframes awkGlow{0%,100%{box-shadow:0 0 10px rgba(255,120,220,.75),0 0 22px rgba(120,200,255,.55)}50%{box-shadow:0 0 16px rgba(255,230,120,.95),0 0 32px rgba(150,120,255,.75)}}
.arena.duel.v2 .v2evo.can.awk{background:linear-gradient(90deg,#ff5f9e,#ffb35c,#ffe86b,#6bffb0,#5fd8ff,#9a7bff,#ff5f9e,#ffb35c)!important;background-size:200% 100%!important;animation:awkFlow 2.4s linear infinite,awkGlow 1.8s ease-in-out infinite;border-color:#fff!important;color:#2a0b2a!important;text-shadow:0 1px 0 rgba(255,255,255,.6)}
.arena.duel.v2 .v2evo.can.awk b{color:#2a0b2a!important}
@media (prefers-reduced-motion:reduce){.arena.duel.v2 .v2evo.can.awk{animation:none}}
`;
{let s=document.createElement('style');s.textContent=css;document.head.appendChild(s)}
// 覚醒ボタンに虹色クラス
{const vl=v2Layout;v2Layout=function(){let r=vl.apply(this,arguments);try{let b=document.querySelector('.arena.duel .v2evo');if(b){let on=p&&p.stage===1&&typeof canAwaken==='function'&&canAwaken(p)&&!ending;b.classList.toggle('awk',!!on)}}catch(e){}return r}}

const off=()=>window.__autoBattle||window.__tutorial||ending||!document.querySelector('.arena.duel');
const targeting=()=>{try{if(attacker!=null&&attacker>=0)return true;if(skillMode)return true;if(typeof attackMode!=='undefined'&&attackMode)return true;
 if(document.querySelector('.handzoom,.ep-modal,.tapview,.autoread,.gdetail,.sr-video,.srfx'))return true}catch(e){}return false};
let pre=null;
document.addEventListener('click',e=>{pre=null;if(off())return;let h=e.target.closest('.arena.duel .handrail > .spell'),un=e.target.closest('.arena.duel .unit[id^="u"]');if(!h&&!un)return;
 pre={tg:targeting(),h,un}},true);
document.addEventListener('click',()=>{let q=pre;pre=null;if(!q||q.tg||off())return;
 setTimeout(()=>{if(off())return;
  {let uz=document.querySelector('.handzoom.unitzoom');if(uz&&q.un&&!document.querySelector('.ep-modal,.tapview,.gdetail,.autoread'))uz.remove()}
  if(document.querySelector('.handzoom,.ep-modal,.tapview,.gdetail,.autoread'))return;
  if(q.h){let i=[...q.h.parentNode.querySelectorAll(':scope > .spell')].indexOf(q.h);if(i>=0)view('hand',i)}
  else{let uid=+q.un.id.slice(1),u=[p,c].flatMap(s=>s?s.units:[]).find(x=>x.uid===uid);if(u)view('unit',u)}},40)});
function stg(f){try{return routeStage(f)}catch(e){return f.stage||0}}
function view(kind,ref){let html='',name='',live='',more=null;
 if(kind==='hand'){let k=p.hand[ref];if(k==null)return;let key=/^g\d+$/.test(k)?+k.slice(1):k;html=ucard(key);name=cardLabel(k);more=()=>cardInfo(key)}
 else{let u=ref,f=[p,c].find(s=>s&&s.units.includes(u));if(!f)return;
  if(u.hero){let st=stg(f);html=gcard(u.id,st);name=stageOf(u.id,st).name;more=()=>godDetail(u.id,st,{atk:atkOf(u),hp:u.hp,max:u.max})}
  else{html=ucard(u.id);name=(titles[u.id]?titles[u.id]+' ':'')+names[u.id];more=()=>cardInfo(u.id)}
  live=(f===p?'味方':'相手')+'の場　攻撃力 '+atkOf(u)+'　体力 '+u.hp+' / '+u.max+(u.shield?'　シールド '+u.shield:'');try{let t=unitStatus(f,u).filter(x=>!/^命/.test(x));if(t.length)live+='\n'+t.join(' ／ ')}catch(e){}}
 // いま使えるボタン（v2act）を写す。「くわしく」「×」は写さない
 let src=[...document.querySelectorAll('.arena.duel .v2act .v2a')].filter(b=>!/くわしく|^\s*[×✕]\s*$|閉じる/.test(b.textContent)&&b.dataset.a!=='info'&&b.dataset.a!=='close');
 let closer=[...document.querySelectorAll('.arena.duel .v2act .v2a')].find(b=>b.dataset.a==='close'||/^\s*[×✕]\s*$/.test(b.textContent));
 let o=document.createElement('div');o.className='tapview';o.setAttribute('role','dialog');o.setAttribute('aria-label',name);
 o.innerHTML='<div class="tv-card">'+html+'</div><div class="tv-info">'+(live?'<div class="tv-live"></div>':'')+'<div class="tv-btns"></div><div class="tv-tip">カードの外をタップしても閉じます</div></div>';
 if(live)o.querySelector('.tv-live').textContent=live;
 let box=o.querySelector('.tv-btns');
 src.forEach((b,j)=>{let n=document.createElement('button');n.textContent=b.textContent.trim();n.disabled=b.disabled;if(j===0)n.className='tv-go';n.onclick=()=>{o.remove();b.click()};box.appendChild(n)});
 let mo=document.createElement('button');mo.className='tv-more';mo.textContent='くわしく・用語';mo.onclick=()=>{try{more&&more()}catch(e){}};box.appendChild(mo);
 let cl=document.createElement('button');cl.className='tv-close';cl.textContent='閉じる';box.appendChild(cl);
 const close=()=>{o.remove();try{if(closer&&closer.isConnected)closer.click()}catch(e){}};
 cl.onclick=close;o.addEventListener('click',e=>{if(e.target===o||e.target.classList.contains('tv-card'))close()});
 document.body.appendChild(o)}
// 勝負がついた・画面が変わったら閉じる
setInterval(()=>{let o=document.querySelector('.tapview');if(o&&(ending||!document.querySelector('.arena.duel')))o.remove()},500);
})();
