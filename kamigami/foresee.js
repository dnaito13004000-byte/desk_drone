// ==== 攻撃の先読み：攻撃する味方を選ぶと、相手ごとに「どうなるか」を先に見せる ====
// 本体の resolveStrike を、盤面の写しに対して実行して結果を読むだけ。本物の盤面・報酬・記録には触れない。
(function(){
window.foresee=function(uid,vid){
 const P=p,C=c,T=turn,E=ending,L=latest,A=attacker,R=lastReward,Z=zeroWhy,SL=subLog.length,NR=window.__NOR,S=window.__S,k=structuredClone({p,c});
 const g={render,sfx,pop,grantReward},hooks=['__onShield','__onNino','__onKagura'].map(n=>[n,window[n]]);let o=null;
 window.__fsBusy=true;
 try{window.__NOR=true;window.__S=null;hooks.forEach(h=>window[h[0]]=null);render=sfx=pop=function(){};grantReward=function(w){return {won:w,story:true}};
  p=k.p;c=k.c;turn=p;ending='';
  let u=p.units.find(x=>x.uid===uid),v=vid?c.units.find(x=>x.uid===vid):null,uh=u.hp,vh=v&&v.hp,sh=c.shrines.length;
  resolveStrike(p,u,c,v);
  let alive=x=>x.hp>0&&(p.units.includes(x)||c.units.includes(x));
  o={win:ending==='勝利',lose:!!ending&&ending!=='勝利',dmg:v?Math.max(0,vh-v.hp):0,sub:!!(v&&v.hero&&c.shrines.length<sh),kill:!!(v&&!v.hero&&!alive(v)),shrine:!v&&c.shrines.length<sh,back:Math.max(0,uh-u.hp),die:!u.hero&&!alive(u),un:sh-c.shrines.length}
 }catch(e){console.error('foresee',e)}
 finally{p=P;c=C;turn=T;ending=E;latest=L;attacker=A;lastReward=R;zeroWhy=Z;subLog.length=Math.min(subLog.length,SL);window.__NOR=NR;window.__S=S;hooks.forEach(h=>window[h[0]]=h[1]);render=g.render;sfx=g.sfx;pop=g.pop;grantReward=g.grantReward;window.__fsBusy=false}
 return o};
// 攻撃できる相手か（arena.js の target() と同じ条件）
function okTarget(u,v){if(!v)return c.shrines.length>0&&firstHit(u)&&!(typeof mates==='function'&&mates(c).length&&!canHitShrine(u));if(v.hp<=0)return false;if(v.hero&&heroLocked(p,u,c))return false;if(v.hero&&!firstHit(u))return false;return !(v.dodge&&!u.hero)}
function canHitShrine(){return false}
// 攻撃する味方を選んでいるとき：選べる相手の要素と、攻撃する味方の要素（focus.js が暗転に使う）
window.atkFocus=function(){if(ending||typeof p==='undefined'||!p||turn!==p||busy||attacker<0||skillMode||window.__autoBattle)return null;
 let u=p.units.find(x=>x.uid===attacker);if(!u||u.used||u.hp<=0||sickOf(p,u))return null;
 let T=[...c.units,null].filter(v=>okTarget(u,v)).map(v=>document.getElementById(v?'u'+v.uid:'shrine'+c.id)).filter(Boolean);return T.length?{T,me:document.getElementById('u'+u.uid)}:null};
function tag(el,cls,main,sub){let b=document.createElement('span');b.className='fsee f-'+cls;b.setAttribute('aria-hidden','true');b.innerHTML='<b>'+main+'</b>'+(sub?'<small>'+sub+'</small>':'');el.appendChild(b)}
function draw(){
 document.querySelectorAll('.fsee').forEach(x=>x.remove());
 if(window.__NOR||window.__autoBattle||ending||typeof p==='undefined'||!p||turn!==p||busy||attacker<0||skillMode)return;
 let u=p.units.find(x=>x.uid===attacker);if(!u||u.used||u.hp<=0||sickOf(p,u))return;
 for(const v of [...c.units,null]){if(!okTarget(u,v))continue;let el=document.getElementById(v?'u'+v.uid:'shrine'+c.id);if(!el)continue;
  let o=foresee(u.uid,v?v.uid:0);if(!o)continue;let back=o.die?'こちらも倒れる':o.back?'反撃 −'+o.back:v?'反撃なし':'';
  if(o.win)tag(el,'win','勝てる！','');
  else if(!v)tag(el,'shr',o.shrine?'神殿を割る':'防がれる','');
  else if(o.kill)tag(el,'kill','倒せる',back);
  else if(o.sub)tag(el,'kill','神殿を割る',back);
  else tag(el,o.dmg?'dmg':'zero',o.dmg?'−'+o.dmg:'効かない',back)}
}
// やることが残っていないときだけ、ターン終了を光らせる
function endHint(){let b=document.querySelector('.arena.duel .ends .end');if(!b)return;let done=false;
 try{done=turn===p&&!busy&&!ending&&!window.__tutorial&&!window.__puzzle&&!canAttackAny()&&!p.hand.some(k=>legal(p,k))&&!canEvolve(p)&&!canAwaken(p)&&!canSkill(p)&&(p.charged||!p.hand.length)}catch(e){}
 b.classList.toggle('endglow',done)}
{const rd=render;render=function(){let r=rd.apply(this,arguments);try{if(!window.__fsBusy&&!window.__NOR){draw();endHint()}}catch(e){console.error(e)}return r}}
})();
