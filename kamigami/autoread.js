// ==== 2026-12-02 オート対戦中にカードを読む：タップしたカードを大きく表示し、読んでいる間はオートを一時停止。閉じると自動で再開 ====
// 対戦の中身（手札・場・神力）には一切さわらない。表示だけの窓。
(()=>{
const css=`
.autoread{position:fixed;inset:0;z-index:9200;display:grid;grid-template-rows:auto 1fr auto;gap:8px;padding:max(10px,env(safe-area-inset-top)) 12px max(14px,env(safe-area-inset-bottom));background:rgba(4,3,12,.93);color:#f3e6c4}
.autoread .ar-top{display:flex;align-items:center;justify-content:center;gap:8px;font:700 12px/1.4 sans-serif;color:#ffe1a0}
.autoread .ar-top i{display:inline-block;width:8px;height:8px;border-radius:50%;background:#ffb84a;box-shadow:0 0 8px #ffb84a}
.autoread .ar-card{justify-self:center;align-self:center;width:min(74vw,330px,calc((100svh - 230px)*.666))}
.autoread .ar-card .cardbox,.autoread .ar-card>.gc{display:block;width:100%}
.autoread .ar-info{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center}
.autoread .ar-name{font:800 18px "Noto Serif JP",serif;color:#fff}
.autoread .ar-live{font:700 13px sans-serif;color:#e8dcc0}
.autoread .ar-text{max-width:min(92vw,460px);font:500 14px/1.6 sans-serif;color:#f3e6c4;background:rgba(30,24,60,.8);border:1px solid rgba(226,181,74,.35);border-radius:10px;padding:8px 12px}
.autoread .ar-btns{display:flex;gap:8px}
.autoread .ar-btns button{padding:.6em 1.4em;border-radius:999px;font:700 14px sans-serif}
.autoread .ar-close{background:linear-gradient(#f3d27a,#b9862c);color:#2a1c05;border:1px solid #ffe9a8}
.autoread .ar-more{background:rgba(30,24,60,.9);color:#ffe7a8;border:1px solid rgba(226,181,74,.6)}
body:has(.autoread) .gdetail{z-index:9300}
`;
{let s=document.createElement('style');s.textContent=css;document.head.appendChild(s)}
const reading=()=>!!document.querySelector('.autoread');
window.autoReading=reading;
// オートの行動の前に、読んでいる間は待つ（いま動いている演出は最後まで終わらせてから止まる）
const hold=async()=>{while(window.__autoBattle&&reading()&&!ending)await pause(200)};
for(const name of ['castSpell','strike','chargeUI','ascendUI','useSkill']){const f0=window[name];if(typeof f0!=='function')continue;
 window[name]=async function(){if(window.__autoBattle)await hold();return f0.apply(this,arguments)};
}
function stageNo(f,u){try{return routeStage(f)}catch(e){return f.stage||0}}
function textOf(k,u,f){try{if(u&&u.hero)return stageText(u.id,stageNo(f,u));let key=typeof k==='number'?k:(/^g\d+$/.test(k)?+k.slice(1):k);
 if(typeof cardFull==='function'){let t=cardFull(key);if(t)return t}let ct=CARD_TABLE[key];return ct?(ct.full||ct.short||''):''}catch(e){return ''}}
function openReader(kind,ref){if(reading())return;let html='',name='',live='',text='',more=null;
 if(kind==='hand'){let k=p.hand[ref];if(k==null)return;let key=/^g\d+$/.test(k)?+k.slice(1):k;html=ucard(key);name=cardLabel(k);text=textOf(k);more=()=>cardInfo(key)}
 else{let u=ref,f=[p,c].find(s=>s&&s.units.includes(u));if(!u||!f)return;
  if(u.hero){let st=stageNo(f,u);html=gcard(u.id,st);name=stageOf(u.id,st).name;more=()=>godDetail(u.id,st,{atk:atkOf(u),hp:u.hp,max:u.max})}
  else{html=ucard(u.id);name=(titles[u.id]?titles[u.id]+' ':'')+names[u.id];more=()=>cardInfo(u.id)}
  live=(f===p?'味方':'相手')+'の場　攻撃力 '+atkOf(u)+'　体力 '+u.hp+' / '+u.max+(u.shield?'　シールド '+u.shield:'');text=textOf(u.id,u,f)}
 let o=document.createElement('div');o.className='autoread';o.setAttribute('role','dialog');o.setAttribute('aria-label',name+'の効果');
 o.innerHTML='<div class="ar-top"><i></i>オート対戦は一時停止中（閉じると再開します）</div><div class="ar-card">'+html+'</div>'
 +'<div class="ar-info"><div class="ar-name"></div>'+(live?'<div class="ar-live"></div>':'')+(text?'<div class="ar-text"></div>':'')+'<div class="ar-btns"><button class="ar-more">くわしく・用語</button><button class="ar-close">閉じて再開</button></div></div>';
 o.querySelector('.ar-name').textContent=name;if(live)o.querySelector('.ar-live').textContent=live;if(text)o.querySelector('.ar-text').textContent=text;
 o.querySelector('.ar-close').onclick=()=>{o.remove();try{closeGodDetail()}catch(e){}};
 o.querySelector('.ar-more').onclick=()=>{try{more&&more()}catch(e){}};
 o.addEventListener('click',e=>{if(e.target===o){o.remove()}});
 document.body.appendChild(o)}
// オート中だけ、手札・場のカードのタップを「読む」に置きかえる（遊ぶ操作はしない）
document.addEventListener('click',e=>{if(!window.__autoBattle||ending||!document.querySelector('.arena.duel'))return;
 let h=e.target.closest('.arena.duel .handrail > .spell');if(h){let i=[...h.parentNode.querySelectorAll(':scope > .spell')].indexOf(h);e.stopPropagation();e.preventDefault();openReader('hand',i);return}
 let un=e.target.closest('.arena.duel .unit[id^="u"]');if(un){let uid=+un.id.slice(1),u=[p,c].flatMap(s=>s?s.units:[]).find(x=>x.uid===uid);if(u){e.stopPropagation();e.preventDefault();openReader('unit',u)}}},true);
// オートが止まったら窓も閉じる（勝負がついたとき・オートを切ったとき）
setInterval(()=>{let o=document.querySelector('.autoread');if(o&&(!window.__autoBattle||ending||!document.querySelector('.arena.duel')))o.remove()},500);
})();
