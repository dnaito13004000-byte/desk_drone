// ==== ストーリー（話ごと）：四コマを1コマずつ → バトル → 決め場面（全画面の大ゴマ）→ 締めの四コマ → 話の完了 ====
// 話を増やすときは EPISODES に足すだけ。
//   intro / outro：1コマずつ出す四コマ（右・左交互にスライド、タップで次）。空なら飛ばす
//   battle：{type:'tutorial'}＝チュートリアル戦 ／ {type:'story',hero,foe:{id,stage,shrines},rival,setup,hints}＝ストーリーバトル
//   finale：決め場面専用の大ゴマ。決着の瞬間（勝ったとき、結果画面の代わり）に全画面で1枚ずつドンと出す。空なら出さない
const EP1={key:'ep1',no:'第1話',title:'はじまりの一手',
 intro:Array.from({length:16},(_,i)=>'story/ep1/p'+String(i+1).padStart(2,'0')+'.webp'),
 battle:{type:'tutorial',hero:2,foe:5,note:'相棒のゼウスが、1手ずつ教えてくれる練習バトルです。'},
 finale:[],outro:[]};
const EP2={key:'ep2',no:'第2話',title:'割れた神殿',
 intro:Array.from({length:12},(_,i)=>'story/ep2/p'+String(i+1).padStart(2,'0')+'.webp'),
 battle:{type:'story',hero:2,foe:{id:0,stage:0,shrines:3},rival:'クラスメイト',note:'神殿と破殿解放をおぼえる一戦。ゼウスがポイントを教えてくれます。',
  // 破殿解放を体験できるように、自分の神殿の「最初に割れる1枚」に、山札でいちばん重いカードを置く（入れ替えるだけ。枚数・ルールは同じ）
  setup(){let i=p.deck.map((k,j)=>[costOf(k),j]).sort((a,b)=>b[0]-a[0])[0];if(i&&p.shrines.length){let j=i[1],t=p.shrines[0];p.shrines[0]=p.deck[j];p.deck[j]=t}},
  hints:{start:'神殿は、神さまを守る壁だよ。相手の神殿を全部割ったら最終決戦！',
   mineBroken:'割れた神殿のカードは、タダで使えるんだ。これが<b>破殿解放</b>！　ピンチがチャンスになるよ',
   foeBroken:'相手の神殿を割ったね！　相手も破殿解放してくるから気をつけて',
   final:'相手の神殿はもうないよ。主神を倒せば勝ち！'}},
 finale:['story/ep2/big1.webp','story/ep2/big2.webp'],
 outro:Array.from({length:4},(_,i)=>'story/ep2/p'+String(i+13).padStart(2,'0')+'.webp')};
const EPISODES=[EP1,EP2];
const epByKey=k=>EPISODES.find(e=>e.key===k);
function epSave(){let s=storySave();if(!s.ep)s.ep={};return s.ep}
function epUnlocked(ep){let i=EPISODES.indexOf(ep);return i<=0||!!epSave()[EPISODES[i-1].key]}
// ---- 画像の先読み（コマ送り・大ゴマで読み込まない）----
const EP_CACHE={};
function epLoad(src){if(!EP_CACHE[src]){let i=new Image();i.decoding='async';i.src=src;EP_CACHE[src]={img:i,ready:(i.decode?i.decode():new Promise(r=>{i.onload=i.onerror=r})).catch(()=>{})}}return EP_CACHE[src]}
function epPreload(list){(list||[]).forEach(epLoad)}
// ---- 四コマ（1コマずつ）----
let EPV=null,EPCUR=null;
function epComic(ep,list,done){tag.textContent='';epPreload(list);
 EPV={list,n:0,done,busy:false};
 app.innerHTML='<div class="scene comic" id="cm"><header class="cm-top"><b>'+ep.no+'</b><span>'+ep.title+'</span><button class="cm-skip" id="cmSkip">スキップ</button></header>'
  +'<div class="cm-scroll" id="cmS"><div class="cm-list" id="cmL"></div><p class="cm-hint" id="cmH">タップで次へ</p></div></div>';
 document.getElementById('cmSkip').onclick=e=>{e.stopPropagation();let v=EPV;EPV=null;v&&v.done()};
 document.getElementById('cmS').addEventListener('click',epTap);
 epNext()}
function epAtBottom(){let s=document.getElementById('cmS');return !s||s.scrollTop+s.clientHeight>=s.scrollHeight-40}
function epTap(){let v=EPV;if(!v)return;
 // 読み返しで上にいるときは、まず最新のコマまで戻す
 if(!epAtBottom()){let s=document.getElementById('cmS');s.scrollTo({top:s.scrollHeight,behavior:'smooth'});return}
 if(v.n>=v.list.length){EPV=null;v.done();return}
 epNext()}
async function epNext(){let v=EPV;if(!v||v.busy||v.n>=v.list.length)return;v.busy=true;
 let i=v.n++,src=v.list[i],c=epLoad(src);await c.ready;if(EPV!==v)return;
 let d=document.createElement('figure');d.className='cm-panel '+(i%2?'from-l':'from-r');
 let img=c.img.cloneNode();img.alt='';d.appendChild(img);
 document.getElementById('cmL').appendChild(d);
 let s=document.getElementById('cmS');requestAnimationFrame(()=>s.scrollTo({top:s.scrollHeight,behavior:'smooth'}));
 document.getElementById('cmH').textContent=v.n>=v.list.length?'タップで先へ':'タップで次へ';
 setTimeout(()=>{if(EPV===v)v.busy=false},180)}
// ---- 決め場面：大ゴマを全画面で1枚ずつ（汎用。第3話以降の初進化・分岐進化・SR顕現でも使う）----
// 1枚ごとに hold ミリ秒（既定2.8秒）止める。0.9秒たてばタップで次へ進める
function epSplash(list,hold){hold=hold||2800;return new Promise(res=>{if(!list||!list.length)return res();epPreload(list);
 let i=0,o=document.createElement('div');o.className='cm-splash';o.setAttribute('role','dialog');o.innerHTML='<div class="sp-bgimg"></div><div class="sp-stage"></div><i class="sp-flash"></i><span class="sp-tap">タップで次へ</span>';document.body.appendChild(o);
 let tm=null,t0=0;
 const next=()=>{clearTimeout(tm);if(i>=list.length){o.classList.add('out');setTimeout(()=>{o.remove();res()},320);return}
  let src=list[i++],c=epLoad(src);c.ready.then(()=>{let st=o.querySelector('.sp-stage');st.innerHTML='';let im=c.img.cloneNode();im.alt='';st.appendChild(im);
   // 横長の大ゴマを縦画面で出すときは、高さいっぱいに広げて左→右へゆっくり流す（全体が見えるように）
   let ar=(c.img.naturalWidth||1)/(c.img.naturalHeight||1),va=innerWidth/innerHeight,pan=ar>va*1.6;st.classList.toggle('pan',pan);
   if(pan){let w=innerHeight*.78*ar,dx=Math.max(0,w-innerWidth);st.style.setProperty('--pw',w+'px');st.style.setProperty('--dx',-dx+'px');st.style.setProperty('--pt',(hold+600)+'ms')}
   o.querySelector('.sp-bgimg').style.backgroundImage='url('+src+')';o.classList.remove('hit');void o.offsetWidth;o.classList.add('hit');try{navigator.vibrate?.(40)}catch(e){}
   t0=Date.now();tm=setTimeout(next,pan?hold+600:hold)})};
 o.addEventListener('click',()=>{if(Date.now()-t0>900)next()});next()})}
// ---- 入口・流れ ----
function epOpen(key){let ep=epByKey(key||'ep1');if(!ep||!epUnlocked(ep))return;EPCUR=ep;epPreload(ep.finale);epComic(ep,ep.intro,()=>epBattleIntro(ep))}
function epBattleIntro(ep){tag.textContent='';epPreload(ep.finale);epPreload(ep.outro);let B=ep.battle,foeId=B.type==='tutorial'?B.foe:B.foe.id;
 app.innerHTML='<div class="scene epvs"><div class="sc-bg dim"></div><div class="sc-frame"></div><div class="ev-in">'
  +'<p class="ev-kicker">STORY BATTLE</p><h2 class="ev-title">'+ep.no+'　'+ep.title+'</h2>'
  +'<div class="ev-cards"><div class="ev-side"><small>悠真</small>'+gcard(B.hero,0,null,'mini')+'</div><b class="ev-x">VS</b><div class="ev-side"><small>'+(B.rival||'相手')+'</small>'+gcard(foeId,0,null,'mini')+'</div></div>'
  +'<p class="ev-note">'+B.note+'</p>'
  +'<div class="rs-actions"><button class="btn-gold-s" onclick="epStartBattle(\''+ep.key+'\')">バトル開始</button><button class="btn-navy" onclick="storyMenu()">ストーリーへ戻る</button></div></div></div>'}
function epStartBattle(key){let ep=epByKey(key);EPCUR=ep;ending='';let B=ep.battle;
 if(B.type==='tutorial'){window.__ep=ep.key;tutorialStart();return}
 window.__epBattle=ep.key;window.__epSplashDone=false;window.__epHintSeen={};window.__myDeckNext=false;
 window.__storyFoe={id:B.foe.id,stage:B.foe.stage||0,shrines:B.foe.shrines||3,deck:standardDeck(B.foe.id)};
 start(B.hero);try{B.setup&&B.setup();render()}catch(e){console.error(e)}
 if(B.hints&&B.hints.start)setTimeout(()=>epHint(B.hints.start,'start'),calm()?300:2600)}
// 勝ったら：決め場面 → 締めの四コマ → 完了 ／ 負けたら：再戦
function epAfterWin(ep){window.__ep=null;window.__epBattle=null;ending='';if(ep.outro.length)epComic(ep,ep.outro,()=>epComplete(ep));else epComplete(ep)}
function epLose(ep){tag.textContent='';window.__epBattle=null;ending='';
 app.innerHTML='<div class="scene resultscreen lose"><div class="sc-bg dim"></div><div class="sc-frame"></div><div class="rs-in"><p class="rs-sub">'+ep.no+'　'+ep.title+'</p><h2 class="rs-title">敗北</h2><p class="rs-why">もう一度挑戦できます（ペナルティはありません）。</p>'
  +'<div class="rs-actions"><button class="btn-gold-s" onclick="epStartBattle(\''+ep.key+'\')">再戦する</button><button class="btn-navy" onclick="window.__ep=null;storyMenu()">ストーリーへ戻る</button></div></div></div>'}
function epComplete(ep){let e=epSave(),first=!e[ep.key];e[ep.key]=true;persist();tag.textContent='';let nx=EPISODES[EPISODES.indexOf(ep)+1];
 app.innerHTML='<div class="scene resultscreen win"><div class="sc-bg dim"></div><div class="sc-frame"></div><div class="rs-in"><p class="rs-sub">'+ep.no+'</p><h2 class="rs-title">'+ep.title+'</h2><p class="rs-why">'+(first?ep.no+' 完了！':ep.no+'を読み返しました。')+'</p>'
  +'<div class="rs-actions">'+(nx?'<button class="btn-gold-s" onclick="epOpen(\''+nx.key+'\')">'+nx.no+'へ</button>':'')+'<button class="'+(nx?'btn-navy':'btn-gold-s')+'" onclick="storyMenu()">ストーリーへ</button><button class="btn-navy" onclick="home()">ホーム</button></div></div></div>'}
// チュートリアル戦（第1話）の結果
{const tr=tutorialResult;tutorialResult=function(){let ep=epByKey(window.__ep);if(!ep)return tr.apply(this,arguments);
 let won=ending==='勝利';tr.apply(this,arguments);window.__tutorial=false;
 if(won){epSplash(ep.finale).then(()=>epAfterWin(ep));return}epLose(ep)}}
// ストーリーバトル（第2話〜）の結果：決着した瞬間、結果画面の代わりに決め場面を出す
{const rs=resultScreen;resultScreen=function(){let ep=epByKey(window.__epBattle);if(!ep)return rs.apply(this,arguments);
 if(window.__epSplashDone)return;window.__epSplashDone=true;document.querySelectorAll('.ep-hint,.handzoom').forEach(x=>x.remove());
 if(ending==='勝利'){let a=document.querySelector('.arena.duel');if(a)a.style.pointerEvents='none';epSplash(ep.finale).then(()=>epAfterWin(ep))}else epLose(ep)}}
{const gr=grantReward;grantReward=function(won){if(window.__epBattle)return {won,story:true};return gr.apply(this,arguments)}}
// ---- バトル中の誘導（ゼウスのひとこと。操作は止めない）----
function epHint(html,key){if(!window.__epBattle||ending)return;if(key){if(window.__epHintSeen[key])return;window.__epHintSeen[key]=1}
 document.querySelectorAll('.ep-hint').forEach(x=>x.remove());let o=document.createElement('div');o.className='ep-hint';o.innerHTML='<img src="story/portraits/guide.webp" alt=""><p><b>ゼウス</b>'+html+'</p>';
 o.onclick=()=>o.remove();document.body.appendChild(o);setTimeout(()=>{o.classList.add('out');setTimeout(()=>o.remove(),400)},6000)}
{const sl=shrineLost;shrineLost=function(side){let r=sl.apply(this,arguments);try{let ep=epByKey(window.__epBattle),H=ep&&ep.battle.hints;if(H&&!ending){
 if(side===p)setTimeout(()=>epHint(H.mineBroken,'mine'),400);else if(side===c){if(c.shrines.length===0)setTimeout(()=>epHint(H.final,'final'),500);else setTimeout(()=>epHint(H.foeBroken,'foe'),500)}}}catch(e){}return r}}
// ---- ストーリー一覧（話だけを並べる。前の話をクリアすると次が開く）----
storyMenu=function(){EPV=null;window.__ep=null;window.__storyBattle=null;window.__epBattle=null;tag.textContent='';let e=epSave();
 app.innerHTML='<div class="scene storymenu"><div class="sc-bg dim"></div><div class="sc-frame"></div><header class="sc-head"><button class="btn-back" onclick="home()">‹ ホーム</button><b>ストーリー</b><span>'+EPISODES.filter(x=>e[x.key]).length+' / '+EPISODES.length+'話</span></header>'
  +'<div class="sm-body">'+EPISODES.map(x=>{let done=!!e[x.key],open=epUnlocked(x),st=done?'clear':open?'open':'lock';
   return '<button class="sm-ch ep '+st+'" '+(open?'onclick="epOpen(\''+x.key+'\')"':'disabled')+' style="background-image:linear-gradient(90deg,#05070fe6 30%,#05070f66),url('+x.intro[0]+')"><small>'+x.no+'</small><b>'+x.title+'</b><em>'+(done?'クリア済み（もう一度読む）':open?'読む':'前の話をクリアすると開く')+'</em></button>'}).join('')
  +'<p class="sm-note">つづきの話は準備中です。</p></div></div>'}
