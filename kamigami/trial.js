// ==== お試し版：使い手の技「神々の一手」（本編には読み込まない。trial.html だけで使う）====
// 自分の番の始めに、神殿が残り1枚以下で相手より少ないとき、その番のあいだ1試合に1回だけ使える。
(function(){
const LD=window.LD={
 takeru:{col:'烈火',gods:[0,24],name:'二の打ち',say:'まだだ、まだ折れてねえ！',say2:'これが、鍛えた拳だ！',text:'自分の主神の攻撃力+1。もう1回攻撃できる。',sfx:'dash'},
 yuma:{col:'天象',gods:[2,20],name:'雷鳴の一手',say:'ここからが、俺たちの本番だ！',say2:'これが、俺たちの一手だ！',text:'敵すべてに1ダメージ。',sfx:'cast'},
 nagare:{col:'奔流',gods:[3,21],name:'三手先の潮',say:'…ここまで、全部読んでた。',say2:'ここから先は、追いつけない。',text:'いちばん強い敵のしもべ1体を手札に戻し、残りの敵のしもべすべてを足止め。',sfx:'cast'},
 aoi:{col:'大地',gods:[5,23],name:'芽吹きの祈り',say:'まだ枯れてないよ…！',say2:'森ぜんぶが、力を貸してくれる！',text:'神力を1回復し、カードを1枚引く。',sfx:'bless'},
 saku:{col:'神秘',gods:[10,22],name:'月下の呼び声',say:'追い詰められるのも、悪くない。',say2:'さあ、もう一度おいで。',text:'墓地のコスト4以下のしもべ1体を、場に戻す。そのしもべは、すぐ攻撃できる。',sfx:'cast'}};
const ORDER=['yuma','takeru','nagare','aoi','saku'],R=k=>Object.assign({key:k},RIVALS[k],LD[k],{name:RIVALS[k].name,name0:LD[k].name}),ofGod=id=>ORDER.find(k=>LD[k].gods.includes(id)),L=f=>R(ofGod(f.id));
let pick='yuma',god=2,hard=false;
SET_ALL.cards.forEach(k=>save.cards.push([k,'N'],[k,'N']));grantReward=won=>({won,tickets:0,wins:0,shards:0});
document.querySelectorAll('body>div').forEach(x=>{if(x.querySelector('#opTitle'))x.remove()});
// ---- 入口 ----
window.trialMenu=function(){tag.textContent='';let r=R(pick);if(!r.gods.includes(god))god=r.gods[0];
 app.innerHTML='<div class="ldm" style="--rc:'+r.c+'"><div class="ldm-top"><h1>使い手の技<small>お試し版</small></h1><a href="./">本編へ</a></div>'
 +'<div class="ldm-row">'+ORDER.map(k=>'<button aria-pressed="'+(k===pick)+'" aria-label="'+RIVALS[k].name+'" style="--c:'+RIVALS[k].c+'" onclick="trialPick(\''+k+'\')"><img src="'+RIVALS[k].art+'" alt=""><b>'+RIVALS[k].name.split(' ').pop()+'</b></button>').join('')+'</div>'
 +'<div class="ldm-who"><img src="'+r.art+'" alt=""><small>'+r.col+'の使い手　'+r.name+'</small><b>'+r.name0+'</b><p>'+r.text+'</p></div>'
 +'<div><h2>主神を選ぶ</h2><div class="ldm-gods">'+r.gods.map(g=>'<button aria-pressed="'+(g===god)+'" onclick="trialGod('+g+')"><img src="'+GSRC(g)+'" alt="">'+names[g]+'</button>').join('')+'</div></div>'
 +'<div class="ldm-go"><button class="a" onclick="trialGo(true)">追い込まれた場面から<small>神殿は残り1枚。すぐに技を試せます</small></button><button class="b" onclick="trialGo(false)">最初から対戦する<small>神殿が残り1枚以下で、相手より少ない番に使えます</small></button></div></div>'};
const GSRC=g=>(gcard(g,2,null,'').match(/src="([^"]+)"/)||[])[1]||'';
window.trialPick=k=>{pick=k;god=LD[k].gods[0];sfx('pick');trialMenu()};window.trialGod=g=>{god=g;sfx('pick');trialMenu()};
window.trialGo=h=>{hard=h;start(god)};
{const h=home;home=function(){window.__rivalKey=null;document.querySelectorAll('.ldtip,.ldask,.ldcut,.rvl-say').forEach(x=>x.remove());return trialMenu()}}
let foeLast=null;
{const st=start;start=function(id){god=id;pick=ofGod(id);let P=SET_ALL.heroes.filter(h=>ofGod(h)&&ofGod(h)!==pick&&h!==foeLast),e=P[Math.random()*P.length|0];foeLast=e;
 window.__myDeckNext=false;window.__rivalNext=null;window.__storyFoe={id:e,stage:0,shrines:3,deck:standardDeck(e)};
 let ni=window.__noIntro;if(hard)window.__noIntro=true;try{st.apply(this,arguments)}finally{window.__noIntro=ni}
 for(const f of [p,c]){f.ldUsed=0;f.ldOK=0}
 if(hard){let q=p.shrines.splice(0,2);p.hand.push(...q);p.gauge=2;c.hand.push(...c.shrines.splice(0,1));c.gauge=2;p.max=p.mp=4;c.max=3;round=4;p.turns=4;c.turns=3;for(const f of [p,c]){let h=heroOf(f);h.bornTurn=null;f.firstMpBonus=false}
  // 場にしもべを1体ずつ。墓地にも1体（朔の技のため）
  const put=(f,cost)=>{let i=f.deck.findIndex(k=>isSum(k)&&costOf(k)===cost);if(i<0)return;let k=f.deck.splice(i,1)[0],u=mk(f,sumId(k));u.bornTurn=null;u.side=f.id;f.units.push(u)};
  put(p,2);put(c,3);put(c,2);for(const z of [4,3,2,1]){let i=p.deck.findIndex(k=>isSum(k)&&costOf(k)===z);if(i>=0){p.grave=[p.deck.splice(i,1)[0]];break}
   let j=p.hand.findIndex(k=>isSum(k)&&costOf(k)===z);if(j>=0&&p.deck.length){p.grave=[p.hand.splice(j,1)[0]];p.hand.push(p.deck.pop());break}}
  if(cond(p))p.ldOK=p.turns;latest='追い込まれた！ 使い手の技で逆転しよう'}
 render()}}
// ---- 使える条件 ----
const cond=f=>f.shrines.length<=1&&f.shrines.length<foeOf(f).shrines.length,open=f=>!f.ldUsed&&!ending&&turn===f&&(f.ldOK===f.turns||cond(f));
{const b=begin;begin=function(f){let r=b.apply(this,arguments);try{if(!f.ldUsed&&f.turns&&cond(f))f.ldOK=f.turns}catch(e){}return r}}
const graveL=f=>graveAllies(f).filter(k=>costOf(k)<=4).sort((a,b)=>costOf(b)-costOf(a));
function why(f){let k=ofGod(f.id),d=foeOf(f),h=heroOf(f);
 if(f.ldUsed)return 'この試合では、もう使いました。';if(turn!==f)return '自分の番に使えます。';
 if(!open(f))return '自分の番に、神殿が残り1枚以下で、相手より少ないときに使えます。';
 if(k==='takeru'){if(h.bound)return '主神が足止めされているので使えません。';if(!(h.att>0))return '先に主神で攻撃しましょう。そのあとに使えます。'}
 if(k==='nagare'&&!mates(d).length)return '相手の場に、しもべがいません。';
 if(k==='saku'){if(mates(f).length>=2)return '自分の場がいっぱいです。';if(!graveL(f).length)return '墓地に、コスト4以下のしもべがいません。'}
 return ''}
// ---- 効果 ----
async function use(f){let k=ofGod(f.id),d=foeOf(f),h=heroOf(f),wb=busy;if(why(f))return;busy=true;f.ldUsed=f.turns;f.ldRound=round;render();await cut(f);
 let before=snap(),N=LD[k].name;latest='神々の一手「'+N+'」！';const hp=u=>{let e=document.getElementById('u'+u.uid);return e?body(e,.4):null},fx=(u,b,t,c)=>{let r=hp(u);if(!r||calm())return;burst(b,r.x,r.y);if(t)pop(t,r.x,r.y,2,c)};
 if(k==='yuma'){let T=d.units.filter(u=>u.hp>0);sfx('hit');T.forEach(u=>fx(u,'bolt'));let D=T.map(u=>[u,hurt(u,1),hp(u)]);render();if(!calm())D.forEach(([u,n,r])=>r&&pop(n?'−'+n:'守護',r.x,r.y,n||1,n?'':'guard'));await pause(520);settle(d,f);latest+=' 敵すべてに1ダメージ'}
 else if(k==='takeru'){h.tmpAtk=(h.tmpAtk||0)+1;h.att=0;h.used=false;h.extraAtt=0;h.extraAtt=1-maxAttacks(f,h);latest+=' 主神がもう1回攻撃できる（攻撃力+1）';render();fx(h,'spark','攻+1','heal');await pause(420)}
 else if(k==='nagare'){let T=mates(d).sort((a,b)=>threat(b)-threat(a)),t=T.shift();fx(t,'water','手札へ','guard');await pause(420);bounce(d,t);f.ctrl=(f.ctrl||0)+1;T.forEach(u=>{bindFoe(f,u);fx(u,'water','足止め','guard')});render();await pause(420)}
 else if(k==='aoi'){let m0=f.mp;gainMana(f,1,'榊原 葵');let up=f.mp>m0;drawN(f,1);latest+='　カードを1枚引いた';render();fx(h,'leaf',up?'神力+1':'1枚引いた','heal');await pause(420)}
 else if(k==='saku'){let g=graveL(f)[0],u=revive(f,g);if(u){u.haste=true;u.hp=u.max;latest+=' '+names[u.id]+'が墓地から戻った';render();sfx('place');fx(u,'spark');await pause(420)}}
 busy=wb;render();await shrineReveal();try{if(typeof finalCheck==='function'&&!ending)finalCheck()}catch(e){}render()}
window.ldUse=use;window.ldWhy=why;
// ---- 割り込みの演出 ----
function cut(f){if(window.__NOR)return Promise.resolve();let r=L(f),mine=f===p,o=document.createElement('div');document.querySelectorAll('.ldtip,.rvl-say').forEach(x=>x.remove());o.className='ldcut'+(mine?'':' foe');o.style.setProperty('--rc',r.c);o.setAttribute('role','status');
 o.innerHTML='<div class="bd"></div><img src="'+r.art+'" alt=""><div class="tx"><i>神々の一手</i><b>'+r.name0+'</b><p>「'+r.say2+'」</p></div>';document.body.appendChild(o);sfx('dash');setTimeout(()=>sfx('evolve'),330);
 return new Promise(res=>{let done=0,end=()=>{if(done++)return;o.classList.add('out');setTimeout(()=>o.remove(),270);setTimeout(res,140)};setTimeout(()=>o.addEventListener('click',end),350);setTimeout(end,calm()?900:2100)})}
// ---- CPU ----
const wantAI=f=>{let k=ofGod(f.id),d=foeOf(f);if(why(f))return false;
 if(k==='yuma'){let T=d.units.filter(u=>u.hp>0);return T.length>=2||T.some(u=>!u.ward&&u.hp<=1&&(!u.hero||!d.shrines.length))}
 if(k==='aoi')return f.hand.some(x=>costOf(x)===f.mp+1)||f.hand.reduce((a,x)=>a+costOf(x),0)>f.mp+1;
 if(k==='saku')return costOf(graveL(f)[0])>=2;
 if(k==='takeru'){let h=heroOf(f),a=atkOf(h)+1;return h.hp>0&&(d.shrines.length>0||!mates(d).length||mates(d).some(u=>u.hp<=a))}return true};
const mineAuto=f=>f===c||window.__autoP;
{const ap=aiPlay;aiPlay=async function(f,post){if(!post&&mineAuto(f)&&ofGod(f.id)!=='takeru'&&wantAI(f))await use(f);return ending?undefined:ap.apply(this,arguments)}}
{const aa=aiAttack;aiAttack=async function(f){let r=await aa.apply(this,arguments);if(f.ldAt===f.turns){if(!ending&&mineAuto(f)&&ofGod(f.id)==='takeru'&&wantAI(f)){await use(f);if(!ending)await aa.apply(this,arguments)}}else f.ldAt=f.turns;return r}}
// ---- 盤面の使い手 ----
const mk1=(cls)=>{let b=document.createElement('button');b.className='ldbtn '+cls;b.innerHTML='<img alt=""><span></span>';b.onclick=e=>{e.stopPropagation();ask(cls==='mine'?p:c)};return b},BM=mk1('mine'),BF=mk1('foe');let told=null;
function place(){let A=document.querySelector('.arena.duel');if(!A||!p||ending)return;let a=A.getBoundingClientRect(),g=[...A.querySelectorAll('[aria-label^="神の効果"]')].pop(),m=[...A.querySelectorAll('.pile-deck.mine')].pop(),q=[...A.querySelectorAll('.pile-deck.foe')].pop();if(!g||!m)return;let G=g.getBoundingClientRect(),M=m.getBoundingClientRect(),top=G.bottom+9,h=Math.min(136,M.top-top-8),w=Math.min(G.width-16,h*.86);
 Object.assign(BM.style,{left:(G.right-w-a.left)+'px',top:(top-a.top)+'px',width:w+'px',height:h+'px'});
 let Q=q&&q.getBoundingClientRect(),s=40;Object.assign(BF.style,{left:((Q?Q.right:a.right-10)-s-a.left)+'px',top:((Q?Q.top-s-12:a.top+90)-a.top)+'px',width:s+'px',height:s+'px'});
 for(const [b,f] of [[BM,p],[BF,c]]){let r=L(f),o=open(f)&&(f===c||!why(f)||ofGod(f.id)==='takeru'&&!heroOf(f).bound);b.style.setProperty('--rc',r.c);let i=b.firstChild;if(i.getAttribute('src')!==r.art)i.src=r.art;b.classList.toggle('on',!!o);b.classList.toggle('done',!!f.ldUsed);
  b.lastChild.textContent=f.ldUsed?'使用済み':o?(h<96?'一手':'神々の一手'):r.name.split(' ').pop();b.setAttribute('aria-label',(f===p?'自分':'相手')+'の使い手 '+r.name+(o?'（技を使える）':''));if(b.parentNode!==A)A.appendChild(b)}
 let key=p.uidKey||(p.uidKey=Math.random()),free=!busy&&turn===p&&!document.querySelector('.intro-layer,.introcover,.turncut,.handzoom,.ldcut,.prep,.arena.intro');
 if(free&&BM.classList.contains('on')&&told!==key){told=key;let r=L(p),t=document.createElement('div');t.className='ldtip';t.textContent=r.say;t.style.top=(BM.offsetTop+BM.offsetHeight+10)+'px';A.appendChild(t);sfx('bless',.7);setTimeout(()=>t.classList.add('out'),3600);setTimeout(()=>t.remove(),4000)}}
{const rr=render;render=function(){let tip=document.querySelector('.ldtip'),r=rr.apply(this,arguments);try{if(!window.__NOR){place();let A=document.querySelector('.arena.duel');if(tip&&A&&!tip.isConnected)A.appendChild(tip)}}catch(e){console.error(e)}return r}}
setInterval(()=>{try{if(document.querySelector('.arena.duel')&&!busy)place()}catch(e){}},600);addEventListener('resize',()=>setTimeout(()=>{try{place()}catch(e){}},200));
function ask(f){if(busy&&f===p&&turn===p)return;document.querySelectorAll('.ldask').forEach(x=>x.remove());let r=L(f),w=f===p?why(f):f.ldUsed?'この試合では、もう使われました。':'相手も、神殿が残り1枚以下で、こちらより少ない番に使ってきます。',o=document.createElement('div');o.className='ldask';o.style.setProperty('--rc',r.c);o.setAttribute('role','dialog');o.setAttribute('aria-label',r.name+'の技');
 o.innerHTML='<div><img src="'+r.art+'" alt=""><section><small>'+(f===p?'':'相手の')+'使い手　'+r.name+'　・　1試合に1回</small><b>'+r.name0+'</b><p>'+r.text+'</p>'+(w?'<p class="why">'+w+'</p>':f===p&&ofGod(f.id)==='aoi'&&f.mp>=f.max?'<p class="why">神力がいっぱいです。先に神力を使うと、1回復できます。</p>':'')+(f===p?'<div class="row"><button data-a="no">もどる</button><button class="go" data-a="go"'+(w?' disabled':'')+'>この技を使う</button></div>':'<button data-a="no" style="width:100%">もどる</button>')+'</section></div>';
 o.onclick=e=>{let b=e.target.closest('button');if(e.target!==o&&!b)return;o.remove();if(b&&b.dataset.a==='go'){attacker=-1;attackMode=false;skillMode=null;use(p)}};document.body.appendChild(o)}
// ---- 結果に、技が使われたかを出す ----
{const rs=resultScreen;resultScreen=function(){let r=rs.apply(this,arguments);try{let w=document.querySelector('.resultscreen .rs-why');if(w&&!document.querySelector('.ldres')){let me=L(p),fo=L(c);w.insertAdjacentHTML('afterend','<div class="ldres" style="--rc:'+me.c+'">自分：'+me.name0+(p.ldUsed?'を'+p.ldRound+'ターン目に使った':'は使わなかった')+'<br>相手：'+fo.name0+(c.ldUsed?'を'+c.ldRound+'ターン目に使われた':'は使われなかった')+'</div>')}
 document.querySelectorAll('.res-actions .ux-sub').forEach(b=>{if(b.textContent==='ホーム')b.textContent='使い手を選ぶ'})}catch(e){}return r}}
})();
