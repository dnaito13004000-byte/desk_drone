// ==== 戦いの記録：結果画面に、ランク・MVP・決め手を出す ====
// 数えるだけ。勝敗・報酬・ルールには関わらない。
(function(){
let R=null;const fresh=()=>({u:new Map(),spell:0,best:null,last:'',mine:false});
window.battleRec=()=>R;
{const st=start;start=function(){let mine=!!window.__myDeckNext;R=fresh();R.mine=mine;return st.apply(this,arguments)}}
const row=(u)=>{let x=R.u.get(u.uid);if(!x)R.u.set(u.uid,x={id:u.id,hero:!!u.hero,dmg:0,sh:0,kill:0});return x};
{const rs=resolveStrike;resolveStrike=function(f,u,d,v){
 if(window.__fsBusy||window.__NOR||!R||f!==p)return rs.apply(this,arguments);
 let h=v&&v.hp,s=d.shrines.length,x=row(u),nm=names[u.id],r=rs.apply(this,arguments);
 try{let n=v?Math.max(0,h-(v.hero&&d.shrines.length<s?0:v.hp)):0,b=s-d.shrines.length;x.dmg+=n;x.sh+=b;if(v&&!v.hero&&v.hp<=0)x.kill++;
  if(n&&(!R.best||n>R.best.n))R.best={n,nm};if(ending==='勝利')R.last=(u.hero?titles[u.id]+' ':'')+nm+'の一撃'}catch(e){}return r}}
{const pl=play;play=function(f,i,t){
 if(window.__fsBusy||window.__NOR||!R||f!==p)return pl.apply(this,arguments);
 let k=f.hand[i],b=new Map(c.units.map(u=>[u,u.hp])),r=pl.apply(this,arguments);
 try{let n=0;b.forEach((h,u)=>{n+=Math.max(0,h-Math.max(0,u.hp))});if(r&&!isSum(k))R.spell+=n;if(ending==='勝利'&&!R.last)R.last='呪文「'+cardLabel(k)+'」'}catch(e){}return r}}
function rank(){let t=p.turns||round,s=p.shrines.length*15+(t<=5?45:t<=7?30:t<=9?15:0);return s>=60?'S':s>=30?'A':'B'}
// 結果画面の部品：ランクは見出しの横、あとは1段の帯で見せる
window.recParts=function(won){if(!R)return null;let L=[...R.u.values()].sort((a,b)=>(b.dmg+b.sh*4+b.kill)-(a.dmg+a.sh*4+a.kill)),m=L[0];if(m&&!(m.dmg+m.sh))m=null;
 let foeH=heroOf(c),br=L.reduce((a,x)=>a+x.sh,0),src=m&&((m.hero?gcard(m.id,typeof routeStage==='function'?routeStage(p):p.stage,null,''):ucard(m.id,{})).match(/src="([^"]+)"/)||[])[1];
 return {rank:won?'<div class="rs-rank r'+rank()+'"><small>ランク</small><b>'+rank()+'</b></div>':'',
  body:'<div class="rs-stats"><p><b>'+(p.turns||round)+'</b>ターン</p><p><b>'+(won?p.shrines.length:br)+'</b>'+(won?'残した神殿':'割った神殿')+'</p><p><b>'+(R.best?R.best.n:0)+'</b>最大の一撃</p></div>'
  +(m?'<div class="rs-mvp"><span class="im"><img src="'+src+'" alt=""></span><p><small>MVP</small><b>'+names[m.id]+'</b></p><p class="did">'+[m.dmg?'<span>'+m.dmg+'ダメージ</span>':'',m.sh?'<span>神殿 '+m.sh+'枚</span>':'',m.kill?'<span>'+m.kill+'体撃破</span>':''].filter(Boolean).slice(0,2).join('')+'</p></div>':''),
  last:won?(R.last?'決め手は '+R.last:''):(c.shrines.length?'相手の神殿は残り'+c.shrines.length+'枚。':'相手の主神は残り体力'+Math.max(0,foeH?foeH.hp:0)+'。'+(foeH&&foeH.hp<=5?'あと少しでした。':''))}};
window.battleAgain=function(){let id=p.id;if(R&&R.mine)window.__myDeckNext=true;if(window.__rivalKey)window.__rivalNext=window.__rivalKey;start(id)};
{const rs=resultScreen;resultScreen=function(){let r=rs.apply(this,arguments);
 try{let box=document.querySelector('.resultscreen .rs-reward');if(!box||document.querySelector('.rec')||!R||window.__storyBattle||window.__tutorial||window.__epBattle||!lastReward||lastReward.surrender)return r;
  let won=ending==='勝利';document.querySelector('.resultscreen').classList.add('hasrec');let q=recParts(won),hd=document.querySelector('.rs-head'),wy=document.querySelector('.rs-why');if(q){hd.insertAdjacentHTML('beforeend',q.rank);if(wy&&q.last)wy.textContent=q.last;box.insertAdjacentHTML('beforebegin','<div class="rec">'+q.body+'</div>')}
  document.querySelectorAll('.res-actions button').forEach(b=>{if(b.textContent==='もう一度戦う')b.setAttribute('onclick','battleAgain()')});fitCards(app)}catch(e){console.error(e)}return r}}
})();
