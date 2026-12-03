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

// ==== 2026-12-03 効果が起きたことを見えるように ＋ 対象を選ぶ場面をはっきりさせる ====
(function(){
 const live=()=>!window.__NOR&&!!document.querySelector('.arena.duel');
 const nm=u=>{try{return names[u.id]||String(u.id)}catch(e){return '?'}};
 const isTok=u=>!!(u&&(u.tok||(typeof EXP_CARDS!=='undefined'&&EXP_CARDS[u.id]&&EXP_CARDS[u.id].token)));
 // 盤面の状態を取っておき、あとで比べて「何が起きたか」を言葉にする
 function snapAll(){let S={};for(const f of [p,c]){if(!f)continue;S[f===p?'p':'c']={hand:f.hand.length,mp:f.mp,souls:f.souls||0,grave:(f.grave||[]).length,
  units:f.units.map(u=>({u,hp:u.hp,atk:atkOf(u),bind:!!u.bindNext,cut:(typeof dmgCut==='function'?dmgCut(u):0)+(u.shield?1:0)+(u.bar?Object.keys(u.bar).length:0)}))}}return S}
 function describe(A,B,self){let out=[];for(const k of ['p','c']){let a=A[k],b=B[k];if(!a||!b)continue;let f=k==='p'?p:c,mine=(f===self);
  let before=new Map(a.units.map(x=>[x.u,x]));
  for(const x of b.units){let o=before.get(x.u);if(!o){if(x.u!==self.__enterUnit)out.push((isTok(x.u)?'幻影':nm(x.u))+'が場に出た');continue}
   if(x.hp<o.hp)out.push(nm(x.u)+'に'+(o.hp-x.hp)+'ダメージ');else if(x.hp>o.hp)out.push(nm(x.u)+'を'+(x.hp-o.hp)+'回復');
   if(x.atk!==o.atk)out.push(nm(x.u)+'の攻撃力'+(x.atk>o.atk?'+':'')+(x.atk-o.atk));
   if(x.bind&&!o.bind)out.push(nm(x.u)+'は次のターン攻撃できない');
   if(x.cut>o.cut)out.push(nm(x.u)+'にシールド')}
  for(const o of a.units)if(!b.units.some(x=>x.u===o.u))out.push(nm(o.u)+(o.u.hp<=0?'を倒した':'を手札に戻した'));
  let dh=b.hand-a.hand;if(mine&&dh>0)out.push((b.grave<a.grave?'墓地から':'')+dh+'枚'+(b.grave<a.grave?'手札に戻した':'引いた'));
  if(b.mp>a.mp)out.push('神力+'+(b.mp-a.mp));
  if(b.souls>a.souls&&mine)out.push('魂+'+(b.souls-a.souls))}
  return [...new Set(out)]}
 // 効果の知らせ（画面上部に重ねて出る。揺れなし・フェードのみ）
 let stack=null;function toast(side,title,lines){if(!live())return;if(!stack||!stack.isConnected){stack=document.createElement('div');stack.className='fx-stack';document.body.appendChild(stack)}
  let t=document.createElement('div');t.className='fx-toast '+(side===p?'me':'foe');t.innerHTML='<b>'+(side===p?'':'相手の')+title+'</b>'+(lines.length?'<span>'+lines.slice(0,3).join('<br>')+'</span>':'');
  stack.appendChild(t);while(stack.children.length>3)stack.firstChild.remove();setTimeout(()=>{t.classList.add('out');setTimeout(()=>t.remove(),500)},2600)}
 // 選択の画面（askChoice）が閉じるまで待ってから比べる（自分で選ぶ効果も、選んだあとの結果を出す）
 function afterAsk(fn){let n=0;const tick=()=>{if(document.querySelector('.handzoom.ask')&&n++<300){setTimeout(tick,150);return}setTimeout(fn,60)};setTimeout(tick,30)}
 // 登場時
 {const oe=onEnter;onEnter=function(f,u){if(!live()||!u||u.hero)return oe.apply(this,arguments);let A=snapAll(),hp=snap();f.__enterUnit=u;let r;try{r=oe.apply(this,arguments)}finally{}
  afterAsk(()=>{try{let L=describe(A,snapAll(),f);f.__enterUnit=null;if(L.length){toast(f,cardLabel(handKey(u.id))+'：登場時の効果',L);try{render();diffFx(hp)}catch(e){}}}catch(e){}});return r}}
 // ターン終了時
 {const te=turnEndFx;turnEndFx=function(f){if(!live()||!f)return te.apply(this,arguments);let A=snapAll(),hp=snap(),r=te.apply(this,arguments);
  try{let L=describe(A,snapAll(),f);if(L.length){toast(f,'ターン終了時の効果',L);try{diffFx(hp)}catch(e){}}}catch(e){}return r}}
 // 自分のしもべの「敵1体」を選ぶ登場時効果（天翔ける神鷲・歌で惑わす海の魔女・深淵の大海獣）は、自分で対象を選ぶ（相手側は今までどおり自動）
 const PICK={'zs-1':{t:'落雷1を落とす敵を選ぶ',hero:true},'ps-2':{t:'次の相手のターンに攻撃できなくする敵のしもべを選ぶ',hero:false,ok:x=>!x.bindNext},'ps-4':{t:'手札に戻す敵のしもべを選ぶ',hero:false}};
 {const oe=onEnter;onEnter=function(f,u){let P=u&&PICK[u.id];if(!P||!f||autoSide(f)||!live())return oe.apply(this,arguments);
  let d=foeOf(f),L=d.units.filter(x=>x.hp>0&&(P.hero||!x.hero)&&(!P.ok||P.ok(x)));if(L.length<=1)return oe.apply(this,arguments);
  let id=u.id;u.id='__pending';let r;try{r=oe.apply(this,arguments)}finally{u.id=id}
  runAsk(async()=>{let t=await askChoice(cardLabel(id)+'（登場時）',P.t,L.map(unitOpt));t=t||L[0];if(!t||!d.units.includes(t))return;let before=snap();
   if(id==='zs-1'){let n=1+f.units.filter(x=>x.id==='zs-2'&&x.hp>0).length,x=hurt(t,n);latest+='　神鷲：'+names[t.id]+'に'+x}
   else if(id==='ps-2')bindFoe(f,t);
   else if(id==='ps-4'){d.units=d.units.filter(x=>x!==t);if(!(EXP_CARDS[t.id]&&EXP_CARDS[t.id].token))d.hand.push(handKey(t.id))}
   try{settle(d,f)}catch(e){}render();try{await diffFx(before)}catch(e){}});return r}}
 // 対象を選ぶ場面：上に大きな案内、選べる神を強く光らせ、選べないものを暗く
 let bar=null;
 function tgtMode(){if(!live()||ending||turn!==p)return null;if(skillMode&&skillMode.prompt)return {msg:skillMode.prompt,name:skillMode.name||''};
  if(attackMode&&attacker>=0){let u=typeof selectedGod==='function'?selectedGod(attacker):null;return {msg:'攻撃する相手をタップ',name:u?nm(u)+'で攻撃':'',atk:1}}return null}
 function sync(){let m=tgtMode(),a=document.querySelector('.arena.duel');document.documentElement.classList.toggle('tgt-mode',!!m);if(a){a.classList.toggle('tgt-mode',!!m);a.classList.toggle('tgt-atk',!!(m&&m.atk))}
  // 自分の番：攻撃できる神に「⚔ 攻撃できる」、攻撃済み・召喚酔いの神は少し暗く
  if(a)a.classList.toggle('atk-hint',!m&&turn===p&&!ending&&!window.__autoBattle&&!window.__tutorial);
  // 主神の効果（特技）がいま使えるあいだ、自分の主神を光らせ続ける（使ったり、神力が足りなくなったら消える）
  try{let h=heroOf(p),el=h&&document.getElementById('u'+h.uid),on=!!(el&&!m&&turn===p&&!ending&&!busy&&!window.__autoBattle&&typeof canSkill==='function'&&canSkill(p));
   document.querySelectorAll('.unit.fx-ready').forEach(x=>{if(x!==el||!on)x.classList.remove('fx-ready')});if(on)el.classList.add('fx-ready')}catch(e){}
  // 主神カードの左右に縦書きの札：左「効果発動可」、右「進化可／覚醒可」
  try{document.querySelectorAll('.side-tag').forEach(x=>x.remove());let h=heroOf(p),el=h&&document.getElementById('u'+h.uid),show=!!(el&&!m&&turn===p&&!ending&&!busy&&!window.__autoBattle&&!window.__tutorial);
   if(show){let L=typeof canSkill==='function'&&canSkill(p),R=p.stage===0?(canEvolve(p)?'進化可':''):p.stage===1?(canAwaken(p)?'覚醒可':''):'';
    if(L){let t=document.createElement('span');t.className='side-tag l';t.textContent='効果発動可';el.appendChild(t)}
    if(R){let t=document.createElement('span');t.className='side-tag r';t.textContent=R;el.appendChild(t)}}}catch(e){}
  if(m){if(!bar||!bar.isConnected){bar=document.createElement('div');bar.className='tgt-bar';bar.setAttribute('role','status');document.body.appendChild(bar)}
   bar.innerHTML='<small>'+m.name+'</small><b>👆 '+m.msg+'</b><button type="button">やめる</button>';bar.querySelector('button').onclick=e=>{e.stopPropagation();skillMode=null;attacker=-1;attackMode=false;sel=-1;render()}}
  else if(bar){bar.remove();bar=null}}
 {const rd=render;render=function(){let r=rd.apply(this,arguments);try{sync()}catch(e){}return r}}
 let st=document.createElement('style');st.textContent=`
.fx-stack{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 96px);transform:translateX(-50%);z-index:70;display:grid;gap:6px;width:min(92vw,420px);pointer-events:none}
.fx-toast{padding:8px 14px;border-radius:12px;background:#0b1030ee;border:1px solid #e8c46a;color:#fff6df;box-shadow:0 6px 18px #000a;animation:fxIn .35s ease both;font-size:13px;line-height:1.45}
.fx-toast.foe{border-color:#ff9c7a}
.fx-toast b{display:block;color:#ffe7a8;font-size:14px}.fx-toast.foe b{color:#ffc4ad}
.fx-toast span{display:block;color:#e8e2d0}
.fx-toast.out{opacity:0;transition:opacity .5s}
@keyframes fxIn{from{opacity:0}}
.tgt-bar{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 150px);transform:translateX(-50%);width:min(88vw,380px);box-sizing:border-box;z-index:65;display:grid;gap:4px;justify-items:center;padding:10px 18px 12px;border-radius:16px;background:#1a1405f0;border:2px solid #ffd76a;box-shadow:0 0 0 4px #ffd76a33,0 10px 30px #000c;text-align:center;pointer-events:auto;animation:tgtGlow 1.4s ease-in-out infinite}
.tgt-bar small{color:#e8c46a;font-size:12px;font-weight:700}
.tgt-bar b{color:#fff6df;font-size:17px;letter-spacing:.04em}
.tgt-bar button{margin-top:4px;padding:4px 16px;border-radius:999px;border:1px solid #e8c46a88;background:#0b1030;color:#ffe7a8;font-size:13px}
@keyframes tgtGlow{50%{box-shadow:0 0 0 6px #ffd76a55,0 10px 30px #000c}}
.arena.duel.tgt-mode:not(.tgt-atk) .unit:not(.target):not(.picked),.arena.duel.tgt-atk .zone.foe .unit:not(.target),.arena.duel.tgt-atk .foe .unit:not(.target),.arena.duel.tgt-mode .shrine:not(.target){filter:brightness(.45) saturate(.6);transition:filter .25s}
.arena.duel.tgt-mode .unit.target,.arena.duel.tgt-mode .shrine.target{filter:none;z-index:3}
.arena.duel.tgt-mode .unit.target:before{border:3px solid #fff2a8!important;box-shadow:0 0 0 3px #ffd76a88,0 0 22px 6px #ffd76a!important;animation:tgtRing 1.1s ease-in-out infinite}
.arena.duel.tgt-mode .unit.target:after{content:'タップ';position:absolute;left:50%;bottom:-10px;transform:translateX(-50%);padding:1px 10px;border-radius:999px;background:#ffd76a;color:#2a1a00;font-size:11px;font-weight:800;z-index:4;pointer-events:none;white-space:nowrap}
.arena.duel.tgt-mode .shrine.target .back{box-shadow:0 0 0 3px #ffd76a,0 0 18px #ffd76a!important}
@keyframes tgtRing{50%{box-shadow:0 0 0 5px #ffd76aaa,0 0 30px 10px #ffd76a!important}}
.arena.duel.atk-hint .unit.ready:after{content:'⚔ 攻撃できる';position:absolute;left:50%;bottom:-11px;transform:translateX(-50%);padding:1px 9px;border-radius:999px;background:linear-gradient(180deg,#ffe7a8,#e0a93c);color:#2a1a00;font-size:11px;font-weight:800;white-space:nowrap;z-index:4;pointer-events:none;box-shadow:0 2px 6px #000a}
.arena.duel.atk-hint .unit.ready:before{border:2px solid #ffe7a8!important;box-shadow:0 0 12px 2px #ffd76acc!important}
.arena.duel.atk-hint .unit.used,.arena.duel.atk-hint .unit.sick{filter:brightness(.62) saturate(.75);transition:filter .25s}
.arena.duel.v2 .unit.fx-ready.is-hero:before,.arena.duel .unit.fx-ready.is-hero:before{border:2px solid #b9f0ff!important;box-shadow:0 0 0 2px #7fd8ff88,0 0 16px 4px #7fd8ffcc!important}
.arena.duel .unit.fx-ready.is-hero,.arena.duel.atk-hint .unit.fx-ready.is-hero{filter:drop-shadow(0 0 8px #7fd8ff) drop-shadow(0 0 16px #b48cffaa);animation:fxReady 1.6s ease-in-out infinite}
.side-tag{position:absolute;top:50%;transform:translateY(-50%);z-index:5;writing-mode:vertical-rl;text-orientation:upright;padding:8px 2px;border-radius:999px;font-size:11px;font-weight:800;letter-spacing:.12em;line-height:1;pointer-events:none;box-shadow:0 2px 8px #000b;white-space:nowrap}
.side-tag.l{left:-12px;background:linear-gradient(180deg,#d6f6ff,#7fd8ff);color:#06243a;border:1px solid #fff}
.side-tag.r{right:-12px;background:linear-gradient(180deg,#fff0c0,#e0a93c);color:#2a1a00;border:1px solid #fff6d8}
@keyframes fxReady{50%{filter:drop-shadow(0 0 14px #b9f0ff) drop-shadow(0 0 28px #b48cff)}}
@media (prefers-reduced-motion:reduce){.arena.duel .unit.fx-ready.is-hero{animation:none}.tgt-bar,.arena.duel.tgt-mode .unit.target:before{animation:none}}
`;document.head.appendChild(st);
})();
