// ==== 詰め神：「このターンで勝て」のパズル ====
// 対戦と同じルール・同じカードで、決まった盤面から1ターンで勝つ。引くカードも固定なので運は絡まない。
// 問題はすべて、ゲーム本体の処理で全手順を探索して「解がある」ことを確かめてから載せている。
// 2026-12-23：全問をルール点検ずみのものに作り直し（しもべは2体まで・主神と同じ色か色なしの札だけ・同じ札は2枚まで）。点検と出題は tools/puzzle-solver.js
// 記録は save.puzzle（{問題番号:1}）に足すだけ。報酬は初回クリアのみ。
(function(){
// 盤面の書き方：me＝主神, st＝形態(0幼神/1解放/2神), hp＝体力, mp＝神力, u＝しもべ[id,体力(省略=最大),シールド], h＝手札, d＝山札（右端から引く）, g＝墓地
const PZ=window.PZ_LIST=[
 {"key":"p01","lv":1,"title":"大地の値打ち","hint":"置いたカードも、神力の「供給量」になる。","first":"「種まき」を神力に置く","me":{"id":5,"st":0,"mp":2,"mx":2,"u":[["earth-7"]],"h":["earth-3","seed"],"d":["earth-2","od-s3","earth-3"],"g":[]},"foe":{"id":0,"st":0,"sh":1,"hp":5,"u":[]}},
 {"key":"p02","lv":1,"title":"弔いの鐘","hint":"鐘が鳴る条件は、このターンの攻撃の回数。","first":"「神託」を使う","me":{"id":24,"st":0,"mp":5,"mx":5,"u":[["lk-1"]],"h":["fire-3","draw","lk-1"],"d":["lk-3","fire-5","fire-5"],"g":[]},"foe":{"id":21,"st":2,"sh":1,"u":[],"hp":8}},
 {"key":"p03","lv":1,"title":"雷の通り道","hint":"しもべを倒したとき、槍はもう一度光る。","first":"「神槍ケラウノス」を「瀬渡りのカワセミ神」に使う","me":{"id":2,"st":1,"mp":4,"mx":4,"u":[["sky-1"]],"h":["zs-s3","zs-s1"],"d":["zs-3","sky-3","draw"],"g":[]},"foe":{"id":3,"st":2,"sh":0,"hp":9,"u":[["water-2"]]}},
 {"key":"p04","lv":1,"title":"波がさらう","hint":"神力がひとつ足りない。手札にいらない1枚はないか。","first":"「水面抜き」を神力に置く","me":{"id":3,"st":1,"mp":2,"mx":2,"u":[["water-1"]],"h":["water-4","ps-s3","ps-s1"],"d":["water-2","water-8","ps-s3"],"g":[]},"foe":{"id":24,"st":2,"sh":0,"hp":7,"u":[["fire-7"]]}},
 {"key":"p06","lv":1,"title":"潮の満ち引き","hint":"倒せない相手は、場にいなければいい。","first":"「潮騒の祈り」を神力に置く","me":{"id":3,"st":0,"mp":3,"mx":3,"u":[["water-6"]],"h":["ps-s1","water-8","ps-s2"],"d":["water-6","water-5","ps-s1"],"g":[]},"foe":{"id":3,"st":2,"sh":1,"hp":6,"u":[["water-6"]]}},
 {"key":"p05","lv":2,"title":"槍の先にあるもの","hint":"槍で倒しきれる相手を、見きわめる。","first":"「雲を駆ける天馬」を神力に置く","me":{"id":2,"st":0,"mp":2,"mx":2,"u":[["sky-6"],["sky-1"]],"h":["zs-s3","zs-3","zs-3","zs-s1"],"d":["sky-1","sky-4","sky-4"],"g":[]},"foe":{"id":23,"st":1,"sh":0,"hp":10,"u":[["earth-7"]]}},
 {"key":"p07","lv":2,"title":"二度の業火","hint":"1回で焼ききれない相手も、2回なら。味方の攻撃が終わってから。","first":"「嘘つきの舌」を神力に置く","me":{"id":0,"st":2,"mp":5,"mx":5,"u":[["fire-1"]],"h":["lk-s3","lk-s2","lk-s3"],"d":["fire-1","lk-3","fire-4"],"g":[]},"foe":{"id":5,"st":0,"sh":2,"u":[["earth-7"],["earth-1"]],"hp":7}},
 {"key":"p08","lv":2,"title":"角王に、すべてを","hint":"足し算を2つ重ねられるのは、誰か。","first":"「岩盤返し」を「古根の角王」に使う","me":{"id":5,"st":1,"mp":2,"mx":2,"u":[["earth-2"],["earth-7"]],"h":["earth-3","od-4"],"d":["od-4","earth-5","earth-3"],"g":[]},"foe":{"id":3,"st":0,"sh":1,"hp":3,"u":[["ps-3"]]}},
 {"key":"p09","lv":2,"title":"幻も数のうち","hint":"業火は味方も焼く。働き終えた味方なら惜しくない。","first":"「火走りのイタチ神」で「爆炎の剣神」を攻撃する","me":{"id":0,"st":0,"mp":6,"mx":6,"u":[["fire-1"],["fire-7"]],"h":["lk-1","lk-s3"],"d":["fire-2","fire-4","lk-3"],"g":[]},"foe":{"id":24,"st":0,"sh":0,"hp":6,"u":[["fire-6"],["lk-2"]]}},
 {"key":"p10","lv":2,"title":"夢のあとしまつ","hint":"「倒れたとき」の力を、自分の手で呼び起こす。","first":"「逆夢の獏神」を召喚する","me":{"id":10,"st":0,"mp":4,"mx":4,"u":[[11]],"h":["mystic-2","mystic-3"],"d":["an-1","an-3","draw"],"g":["an-3","mystic-3"]},"foe":{"id":10,"st":0,"sh":0,"hp":7,"u":[[11]]}},
 {"key":"p11","lv":3,"title":"火走りは最後に","hint":"主神への最後の1点は、いま手札にいる。","first":"主神で「嵐呼の雷獣」を攻撃する","me":{"id":0,"st":1,"mp":3,"mx":3,"u":[["lk-1"],["fire-7"]],"h":["fire-3","fire-1"],"d":["lk-1","fire-8","draw"],"g":[]},"foe":{"id":2,"st":1,"sh":0,"hp":10,"u":[["sky-6"]]}},
 {"key":"p12","lv":3,"title":"イタチの二の太刀","hint":"攻撃を終えた味方を、もう一度動かす。最後の一撃は、手札から。","first":"主神で神殿を割る","me":{"id":0,"st":0,"mp":5,"mx":5,"u":[["fire-1"],["fire-6"]],"h":["fire-4","fire-1"],"d":["lk-s3","fire-3","lk-4"],"g":[]},"foe":{"id":22,"st":2,"sh":2,"u":[["an-1"]],"hp":8}}];
window.pzBuild=function(q){
 let ni=window.__noIntro,eb=window.__epBattle;window.__noIntro=true;window.__epBattle='pz';window.__towerFloor=null;window.__rival=null;window.__myDeckNext=false;
 if(typeof attackMode!=='undefined')attackMode=false;
 window.__storyFoe={id:q.foe.id,stage:q.foe.st||0,shrines:3,deck:standardDeck(q.foe.id)};
 try{start(q.me.id)}finally{window.__noIntro=ni;window.__epBattle=eb}
 const side=(f,d,mine)=>{
  f.stage=d.st||0;f.turns=5;f.gauge=d.ga||0;f.shrineBroken=!!d.sb;f.charged=!mine;f.skillUsed=false;f.spells=0;f.souls=d.so||0;
  f.max=d.mx||d.mp||5;f.mp=d.mp==null?5:d.mp;f.hand=[...(d.h||[])];f.deck=[...(d.d||[])];f.grave=[...(d.g||[])];
  f.shrines=mine?['draw']:Array.from({length:d.sh||0},()=>'draw');f.finalShown=true;f.shrineSh&&(f.shrineSh=[]);
  let h=mk(f,f.id);h.bornTurn=1;if(d.hp){h.hp=d.hp}
  f.units=[h,...(d.u||[]).map(x=>{let u=mk(f,x[0]);u.bornTurn=1;u.side=f.id;if(x[1])u.hp=x[1];if(x[2])u.shield=x[2];return u})]};
 side(p,q.me,true);side(c,q.foe,false);
 turn=p;round=5;ending='';busy=false;attacker=-1;sel=-1;skillMode=null;latest='このターンで勝とう';
};

// ---- 画面 ----
const done=()=>save.puzzle||{},open=i=>i<3||Object.keys(done()).length>=i-2||!!done()[PZ[i].key];   // 3問ずつ先まで選べる
window.puzzleMenu=function(){pzShown=false;pzOff();tag.textContent='';let D=done(),n=PZ.filter(q=>D[q.key]).length;
 app.innerHTML='<div class="scene pl"><div class="sc-bg dim"></div><header class="sc-head"><button class="btn-back" onclick="home()">‹ ホーム</button><b>詰め神</b><span></span></header>'
 +'<p class="pl-lead">このターンだけで、相手の主神を倒そう<br><small>'+n+' / '+PZ.length+' 問クリア・初回クリアで神の欠片 +3<br>割れた神殿の札は出てきません・主神の技は使えません</small></p><div class="pz-list">'
 +PZ.map((q,i)=>{let o=open(i),d=D[q.key];return '<button class="pz-item'+(d?' done':'')+(o?'':' lock')+'" '+(o?'onclick="puzzleStart('+i+')"':'aria-disabled="true"')+'><span class="pz-art">'+gcard(q.me.id,q.me.st||0,null,'',true)+'</span><span class="pz-t"><small>第'+(i+1)+'問　<i class="lv">'+'◆'.repeat(q.lv)+'<s>'+'◆'.repeat(3-q.lv)+'</s></i></small><b>'+q.title+'</b></span><span class="pz-s">'+(d?'詰み':o?'挑戦 ›':'まだ')+'</span></button>'}).join('')+'</div></div>';fitCards(app)};
function pzOff(){window.__puzzle=null;document.body.classList.remove('pz');document.querySelectorAll('.pz-bar,.pz-pop').forEach(x=>x.remove())}
let hintN=0,pzShown=false;   // pzShown：クリア画面を出したあとの描き直しで、通常の結果画面に戻さない
const Q=i=>i==='d'?window.dailyPz():PZ[i];   // 'd'＝今日の詰め神（daily.js）
window.puzzleStart=function(i){let q=Q(i);document.querySelectorAll('.pz-pop').forEach(x=>x.remove());window.__autoBattle=false;window.__puzzle=q.key;document.body.classList.add('pz');pzBuild(q);pzBar(i);render()};
function pzBar(i){document.querySelectorAll('.pz-bar').forEach(x=>x.remove());hintN=0;let q=Q(i),b=document.createElement('div');b.className='pz-bar';
 b.innerHTML='<div><small>'+(i==='d'?'今日の詰め神':'詰め神 第'+(i+1)+'問')+'</small><b>'+q.title+'</b></div><button data-a="hint">ヒント</button><button data-a="re">最初から</button><button data-a="quit">やめる</button>';
 b.onclick=e=>{let a=e.target.closest('button');if(!a||busy&&a.dataset.a!=='quit'&&a.dataset.a!=='hint')return;a=a.dataset.a;if(a==='re')puzzleStart(i);else if(a==='quit'){if(busy)return;i==='d'?dailyMenu():puzzleMenu()}else pop2(i,'ヒント',hintN++?'最初の一手は「'+q.first+'」':q.hint,[['ok',hintN<2?'考えてみる':'わかった']])};
 document.body.appendChild(b)}
function pop2(i,h,t,acts){document.querySelectorAll('.pz-pop').forEach(x=>x.remove());let o=document.createElement('div');o.className='handzoom confirm pz-pop';o.setAttribute('role','dialog');
 o.innerHTML='<div class="hz-in"><div class="hz-text"><h3>'+h+'</h3><p class="hz-eff">'+t+'</p></div><div class="hz-acts">'+acts.map((a,j)=>'<button class="hz-btn '+(j?'ghost':'gold')+'" data-a="'+a[0]+'">'+a[1]+'</button>').join('')+'</div></div>';
 o.onclick=e=>{let b=e.target.closest('button');if(!b)return;o.remove();let a=b.dataset.a;if(a==='re')puzzleStart(i);else if(a==='menu')i==='d'?dailyMenu():puzzleMenu();else if(a==='next')puzzleStart(i+1)};document.body.appendChild(o)}
// 詰め神では、割れた神殿の札は出てこない（運と手札が変わらないように）
{const sr=shrineReveal;shrineReveal=async function(){if(window.__puzzle){if(p)p.broken=null;if(c)c.broken=null;if(!ending)render();return}return sr.apply(this,arguments)}}
const cur=()=>/^day/.test(window.__puzzle||'')?'d':PZ.findIndex(q=>q.key===window.__puzzle);
// ターンを終える＝詰めきれなかった
function fail(){let i=cur(),h=heroOf(c);pop2(i,'詰めきれなかった','相手の'+(c.shrines.length?'神殿は残り'+c.shrines.length+'枚':'主神は残り体力'+Math.max(0,h?h.hp:0))+'。順番を変えると、道が開くかもしれません。',[['re','もう一度'],['menu',i==='d'?'今日はここまで':'問題を選ぶ']])}
{const en=enemyTurn;enemyTurn=async function(){if(window.__puzzle){if(turn===p&&!busy&&!ending)fail();return}return en.apply(this,arguments)}}
{const eu=endTurnUI;endTurnUI=function(){if(window.__puzzle){if(turn===p&&!busy&&!ending)fail();return}return eu.apply(this,arguments)}}
{const gr=grantReward;grantReward=function(won){if(window.__puzzle)return {won,story:true};return gr.apply(this,arguments)}}
{const rs=resultScreen;resultScreen=function(){if(pzShown)return;if(!window.__puzzle)return rs.apply(this,arguments);let i=cur(),q=Q(i),won=ending==='勝利';
 if(!won){pzOff();puzzleStart(i);fail();return}
 if(i==='d'){pzOff();pzShown=true;dailyPzDone(q);return}
 save.puzzle=save.puzzle||{};if(window.dailyHit)dailyHit('puzzle');let first=!save.puzzle[q.key];if(first){save.puzzle[q.key]=1;save.shards=(save.shards||0)+3;persist()}
 pzOff();pzShown=true;tag.textContent='';let nx=PZ[i+1]&&open(i+1),all=PZ.every(x=>done()[x.key]);try{sfx('awaken')}catch(e){}
 app.innerHTML='<div class="scene resultscreen win"><div class="sc-bg dim"></div><div class="sc-frame"></div><div class="rs-in"><p class="rs-sub">詰め神 第'+(i+1)+'問「'+q.title+'」</p><h2 class="rs-title">詰み</h2><p class="rs-why">'+(all?'全問制覇！ 見事な一手でした。':'見事な一手です。')+'</p>'
 +(first?'<div class="rs-reward"><p>初回クリア</p><span class="rw">'+SHARD+'神の欠片 +3</span></div>':'')
 +'<div class="rs-actions">'+(nx?'<button class="btn-gold-s" onclick="puzzleStart('+(i+1)+')">次の問題へ</button>':'')+'<button class="'+(nx?'btn-navy':'btn-gold-s')+'" onclick="puzzleMenu()">問題を選ぶ</button><button class="btn-navy" onclick="home()">ホーム</button></div></div></div>'}}
{const h=home;home=function(){pzShown=false;pzOff();return h.apply(this,arguments)}}
// 詰め神は、主神の技を使わずに解く問題（技を押せると、出題と違う抜け道ができる）
{const cs=canSkill;canSkill=function(f){return window.__puzzle?false:cs.apply(this,arguments)}}
{const st=start;start=function(){pzShown=false;if(window.__puzzle&&window.__epBattle!=='pz')pzOff();return st.apply(this,arguments)}}
})();
