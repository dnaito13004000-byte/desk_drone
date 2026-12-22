// ==== 攻撃する味方を選ぶと、攻撃できる相手（しもべ・神殿・主神）すべてに同じ印を出す ====
// 2026-12-22：「倒せる」「−3」などの結果の予告は廃止
(function(){
// 攻撃できる相手か（arena.js の target() と同じ条件）
function okTarget(u,v){if(!v)return c.shrines.length>0&&firstHit(u);if(v.hp<=0)return false;if(v.hero&&heroLocked(p,u,c))return false;if(v.hero&&!firstHit(u))return false;return !(v.dodge&&!u.hero)}
// しもべがいても、神殿は攻撃できる
// 攻撃する味方を選んでいるとき：選べる相手の要素と、攻撃する味方の要素（focus.js が暗転に使う）
window.atkFocus=function(){if(ending||typeof p==='undefined'||!p||turn!==p||busy||attacker<0||skillMode||window.__autoBattle)return null;
 let u=p.units.find(x=>x.uid===attacker);if(!u||u.used||u.hp<=0||sickOf(p,u))return null;
 let T=[...c.units,null].filter(v=>okTarget(u,v)).map(v=>document.getElementById(v?'u'+v.uid:'shrine'+c.id)).filter(Boolean);return T.length?{T,me:document.getElementById('u'+u.uid)}:null};
function draw(){
 document.querySelectorAll('.fsee').forEach(x=>x.remove());
 let a=!window.__NOR&&atkFocus(),bar=document.querySelector('.atk-bar');if(!a){if(bar)bar.remove();return}
 let k=new Set();a.T.forEach(el=>{let sh=el.classList.contains('shrine');k.add(sh?'神殿':el.classList.contains('is-hero')?'主神':'しもべ');
  let b=document.createElement('span');b.className='fsee';b.setAttribute('aria-hidden','true');b.textContent='⚔ 攻撃';el.appendChild(b)});
 if(!bar){bar=document.createElement('div');bar.className='atk-bar';bar.setAttribute('role','status');document.body.appendChild(bar)}
 let t='<small>攻撃する相手をタップ</small><b>'+['しもべ','神殿','主神'].filter(x=>k.has(x)).join('<i>か</i>')+'</b>';if(bar.innerHTML!==t)bar.innerHTML=t}
// やることが残っていないときだけ、ターン終了を光らせる
function endHint(){let b=document.querySelector('.arena.duel .ends .end');if(!b)return;let done=false;
 try{done=turn===p&&!busy&&!ending&&!window.__tutorial&&!window.__puzzle&&!canAttackAny()&&!p.hand.some(k=>legal(p,k))&&!canEvolve(p)&&!canAwaken(p)&&!canSkill(p)&&(p.charged||!p.hand.length)}catch(e){}
 b.classList.toggle('endglow',done)}
// 攻撃が始まったら、印と案内をすぐ消す
{const sk=strike;strike=function(){document.querySelectorAll('.atk-bar,.fsee').forEach(x=>x.remove());return sk.apply(this,arguments)}}
// 対戦画面を離れたら案内も消す
{const h=home;home=function(){document.querySelectorAll('.atk-bar').forEach(x=>x.remove());return h.apply(this,arguments)}}
{const rd=render;render=function(){let r=rd.apply(this,arguments);try{if(!window.__fsBusy&&!window.__NOR){draw();endHint()}}catch(e){console.error(e)}return r}}
})();
