// ==== 効果の対象・攻撃する相手を選ぶとき：対象だけを色つきで残し、ほかは白黒にして暗くする ====
// 見た目だけ。選べる相手の判定は、呪文は spTargets、主神の技は本体の条件に合わせている。
(function(){
const p2t=k=>k&&k.kind==='p2'?(k.p2==='anu'?mates(c).filter(u=>u.hp<=(p.souls||0)):k.p2==='zeus'?c.units:null):null;
// いま選べる対象（fx.js の「対象」枠もこれを使う）
window.tgtUnits=function(){
 if(typeof p==='undefined'||!p||!c||busy||ending||turn!==p||!skillMode||window.__autoBattle)return [];
 let m=skillMode,L;
 if(m.spell)L=SP[m.spell]?spTargets(p,m.spell):[];
 else if(m.kind==='sac')L=m.sacUid?c.units:mates(p);
 else if(m.kind==='doom')L=mates(c);
 else L=p2t(m)||(m.side==='ally'?p:c).units;
 return L.filter(u=>u.hp>0)};
let foe=null;   // 相手が狙っているとき：{me:攻撃する神のuid, to:狙われたもの（uid か 'shrine'）}
const elOf=x=>x==='shrine'?document.getElementById('shrine'+p.id):document.getElementById('u'+x);
// display:contents の部品かどうか。毎回調べると重いので、部品の種類ごとに1回だけ調べて覚える
const CT=new Map(),isCont=(x,lv)=>{let k=x.classList[0]+'|'+(x.parentElement&&x.parentElement.classList[0])+lv;let v=CT.get(k);if(v===undefined)CT.set(k,v=getComputedStyle(x).display==='contents');return v};
function apply(){let a=document.querySelector('.arena.duel');if(!a)return;
 let L=window.__NOR?[]:tgtUnits(),els=L.map(u=>document.getElementById('u'+u.uid)).filter(Boolean),atk=!L.length&&!window.__NOR&&window.atkFocus?atkFocus():null,fo=!L.length&&!atk&&foe?[foe.me,foe.to].filter(x=>x!=null).map(elOf).filter(Boolean):[],on=els.length>0||!!atk||fo.length>0,veil=a.querySelector(':scope>.focus-veil');
 a.classList.toggle('focusing',on);a.classList.toggle('focus-atk',!!atk);a.classList.toggle('focus-foe',fo.length>0);a.querySelectorAll('.foe-me,.foe-to').forEach(x=>x.classList.remove('foe-me','foe-to'));a.querySelectorAll('.atk-to').forEach(x=>x.classList.remove('atk-to'));a.querySelectorAll('.fdim').forEach(x=>x.classList.remove('fdim'));
 if(!on){if(veil)veil.remove();return}
 if(!veil){veil=document.createElement('i');veil.className='focus-veil';veil.setAttribute('aria-hidden','true');a.prepend(veil)}
 if(fo.length){els=fo;let m=foe.me!=null&&elOf(foe.me),t=elOf(foe.to);if(m)m.classList.add('foe-me');if(t)t.classList.add('foe-to')}
 if(atk){els=[...atk.T];atk.T.forEach(x=>x.classList.add('atk-to'))}
 a.querySelectorAll('.unit.target').forEach(x=>{if(!els.includes(x))x.classList.remove('target')});
 let keep=atk?[...els,atk.me,...[...a.querySelectorAll('.dock button')].filter(b=>/^(やめる|くわしく)$/.test(b.textContent.trim()))].filter(Boolean):els;
 // 対象を含まない部品をまるごと暗くする（対象の親には掛けない）
 const lv=document.body.classList.contains('lv3on');
 (function walk(n){for(const x of n.children){if(x===veil||keep.includes(x))continue;if(keep.some(k=>x.contains(k))||isCont(x,lv))walk(x);else x.classList.add('fdim')}})(a)}
{const rd=render;render=function(){let r=rd.apply(this,arguments);try{if(!window.__fsBusy)apply()}catch(e){console.error(e)}return r}}
// 主神の技でも、呪文と同じ案内（何を選ぶか・やめる）を出す
{const rd=render;render=function(){try{let m=skillMode;if(m&&!m.spell&&!m.prompt&&turn===p)m.prompt=m.kind==='sac'?(m.sacUid?'ダメージを与える相手をタップ':'生贄にする味方のしもべをタップ'):m.kind==='doom'||m.p2==='anu'?'破壊する敵のしもべをタップ':m.side==='ally'?'対象の味方をタップ':'対象の敵をタップ'}catch(e){}return rd.apply(this,arguments)}}
// ---- 相手の番：誰が、誰を狙ったか。攻撃は動きが終わるまで、呪文・技は出す前に少しだけ見せる ----
const quiet=()=>window.__NOR||window.__autoBattle||window.__autoP||calm()||!document.querySelector('.arena.duel');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function show(me,to,ms){foe={me,to};try{apply();await wait(ms)}finally{foe=null;try{apply()}catch(e){}}}
// 攻撃が当たり終わるまで暗転を保ち、戻り始めたら明ける。向け直しで狙いが変わったら、光らせる相手も変える
window.focusOff=()=>{if(foe){foe=null;try{apply()}catch(e){}}};window.focusAim=(u,v)=>{if(foe){foe={me:u.uid,to:v?v.uid:'shrine'};try{apply()}catch(e){}}};
{const sk=strike;strike=async function(f,u,d,v){if(f!==c||quiet())return sk.apply(this,arguments);
 foe={me:u.uid,to:v?(v.hero&&heroLocked(f,u,d)?null:v.uid):'shrine'};apply();await wait(260);
 try{return await sk.apply(this,arguments)}finally{foe=null;try{apply()}catch(e){}}}}
{const dp=doPlay;doPlay=async function(f,i,t){if(f===c&&t&&t.uid!=null&&!quiet()&&!(window.V3&&V3.canCut&&V3.canCut()&&V3.full()))await show(null,t.uid,620);return dp.apply(this,arguments)}}
{const rs=runSkill;runSkill=async function(f,k,P){let t=P&&P.t;if(f===c&&!window.__cutJust&&t&&t.uid!=null&&!quiet())await show((heroOf(c)||{}).uid,t.uid,620);return rs.apply(this,arguments)}}
})();
