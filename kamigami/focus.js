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
function apply(){let a=document.querySelector('.arena.duel');if(!a)return;
 let L=window.__NOR?[]:tgtUnits(),els=L.map(u=>document.getElementById('u'+u.uid)).filter(Boolean),atk=!L.length&&!window.__NOR&&window.atkFocus?atkFocus():null,on=els.length>0||!!atk,veil=a.querySelector(':scope>.focus-veil');
 a.classList.toggle('focusing',on);a.classList.toggle('focus-atk',!!atk);a.querySelectorAll('.atk-to').forEach(x=>x.classList.remove('atk-to'));a.querySelectorAll('.fdim').forEach(x=>x.classList.remove('fdim'));
 if(!on){if(veil)veil.remove();return}
 if(!veil){veil=document.createElement('i');veil.className='focus-veil';veil.setAttribute('aria-hidden','true');a.prepend(veil)}
 if(atk){els=[...atk.T];atk.T.forEach(x=>x.classList.add('atk-to'))}
 a.querySelectorAll('.unit.target').forEach(x=>{if(!els.includes(x))x.classList.remove('target')});
 let keep=atk?[...els,atk.me,...[...a.querySelectorAll('.dock button')].filter(b=>/^(やめる|くわしく)$/.test(b.textContent.trim()))].filter(Boolean):els;
 // 対象を含まない部品をまるごと暗くする（対象の親には掛けない）
 (function walk(n){for(const x of n.children){if(x===veil||keep.includes(x))continue;if(keep.some(k=>x.contains(k))||getComputedStyle(x).display==='contents')walk(x);else x.classList.add('fdim')}})(a)}
{const rd=render;render=function(){let r=rd.apply(this,arguments);try{if(!window.__fsBusy)apply()}catch(e){console.error(e)}return r}}
// 主神の技でも、呪文と同じ案内（何を選ぶか・やめる）を出す
{const rd=render;render=function(){try{let m=skillMode;if(m&&!m.spell&&!m.prompt&&turn===p)m.prompt=m.kind==='sac'?(m.sacUid?'ダメージを与える相手をタップ':'生贄にする味方のしもべをタップ'):m.kind==='doom'||m.p2==='anu'?'破壊する敵のしもべをタップ':m.side==='ally'?'対象の味方をタップ':'対象の敵をタップ'}catch(e){}return rd.apply(this,arguments)}}
})();
