// ==== 対戦入口：主神選び→デッキ選びへ（プレイヤーモード）====
// 所持している主神のデッキだけ使える。未所持はロック表示。
// デッキが20枚に足りない分は基本カードの貸し出しで補う（集めるほど自分のカードに置き換わる）。
// ファイル後半（スタートデッキ・第2弾の解放）でも使うので、外側に置く
const admin=()=>typeof isAdmin==='function'&&isAdmin();
(function(){
const ownGod=id=>save.cards.some(x=>x[0]===id);

// ---- 標準デッキの不足分を基本カードで補って必ず20枚にする ----
{const sd=standardDeck;standardDeck=function(id){
 let deck=sd.apply(this,arguments);
 if(deck.length>=20)return deck;
 let pool=[...SET_ALL.allies,...SET_ALL.spells]
  .filter(k=>battleReady(k)&&monoOK(id,k)&&cardRarity(k)==='N')
  .sort((a,b)=>costOf(handKey(a))-costOf(handKey(b)));
 for(const k of pool){
  while(deck.length<20&&deck.filter(x=>x===handKey(k)).length<2)deck.push(handKey(k));
  if(deck.length>=20)break;
 }
 return deck}}

// ---- デッキ選択画面 ----
window.deckSelect=function(){
 tag.textContent='';
 let tower=window.__towerFloor!=null;
 let myOk=typeof deckValid==='function'&&deckValid(save.deck);
 let godBtn=id=>{
  let own=ownGod(id),g=GOD_CARDS[id];
  let forms=['N','R','SR'].filter(f=>ownForm(id,f)).length;
  return '<button '+(own?'onclick="start('+id+')"':'disabled')
   +' style="display:flex;align-items:center;gap:12px;width:100%;padding:10px 14px;border-radius:12px;text-align:left;'
   +'border:1px solid '+(own?'#e8c060':'#3a3a44')+';background:rgba(10,10,24,.72);color:'+(own?'#fff3d6':'#777')+'">'
   +'<span style="flex:0 0 auto;'+(own?'':'filter:grayscale(1) brightness(.45)')+'">'+gcard(id,0,null,'mini')+'</span>'
   +'<span><b>'+g.type+'　'+g.name+'のデッキ</b><br><small style="opacity:.85">'
   +(own?'所持形態 '+forms+' / 3　・　集めたカードで戦う':'未所持　パックで引くと使えるようになる')
   +'</small></span><span style="margin-left:auto">'+(own?'対戦 ›':'🔒')+'</span></button>'};
 app.innerHTML='<div class="scene"><div class="sc-bg dim"></div><div class="sc-frame"></div>'
 +'<header class="sc-head"><button class="btn-back" onclick="window.__towerFloor=null;home()">‹ ホーム</button><b>'
 +(tower?'試練の塔 '+(window.__towerFloor+1)+'階':'対戦する')+'</b><span></span></header>'
 +'<div style="max-width:520px;margin:10px auto;padding:0 14px 24px;display:flex;flex-direction:column;gap:9px">'
 +(tower?'':'<div style="display:flex;gap:9px">'
   +'<button class="btn-gold-s" style="flex:1" disabled>通常対戦</button>'
   +'<button class="btn-navy" style="flex:1" onclick="towerMenu()">試練の塔</button></div>')
 +'<p style="text-align:center;color:#e8dcc0;margin:2px 0">使うデッキを選んでください</p>'
 +(myOk?'<button onclick="window.__myDeckNext=true;start('+save.deck.hero+')" '
   +'style="display:flex;align-items:center;gap:12px;width:100%;padding:12px 14px;border-radius:12px;text-align:left;'
   +'border:1px solid #ffe9a8;background:linear-gradient(160deg,rgba(64,48,10,.85),rgba(20,14,4,.85));color:#fff3d6">'
   +'<span>'+gcard(save.deck.hero,0,null,'mini')+'</span>'
   +'<span><b>マイデッキ</b><br><small style="opacity:.85">'
   +GOD_CARDS[save.deck.hero].type+' '+GOD_CARDS[save.deck.hero].name+'・'+save.deck.cards.length+'枚（自分で組んだデッキ）</small></span>'
   +'<span style="margin-left:auto">対戦 ›</span></button>'
  :'<button onclick="deckEdit()" style="padding:12px 14px;border-radius:12px;border:1px dashed #8a7a3a;'
   +'background:rgba(10,10,24,.6);color:#e8dcc0;text-align:left"><b>マイデッキ</b><br>'
   +'<small style="opacity:.85">まだ組めていません。デッキ編成で20枚組むと使えます ›</small></button>')
 +HERO_IDS.map(godBtn).join('')
 +'<button class="btn-navy" onclick="deckEdit()">デッキ編成</button>'
 +'</div></div>';
 try{fitCards(app)}catch(e){}
};
{const cg=chooseGod;chooseGod=function(open=true){
 if(admin()||open===false)return cg.apply(this,arguments);
 deckSelect()}}
{const cgp=chooseGodFromPack;chooseGodFromPack=function(){
 if(admin())return cgp.apply(this,arguments);
 deckSelect()}}

// ---- デッキ編成：主神は所持しているものだけ選べる ----
{const dh=dkHero;dkHero=function(id){
 if(!admin()&&!ownGod(id)){dkNotice='その主神はまだ持っていません。パックで引くと選べるようになります';deckRender(true);return}
 return dh.apply(this,arguments)}}
{const dr=deckRender;deckRender=function(){
 let r=dr.apply(this,arguments);
 try{
  if(!admin())document.querySelectorAll('.dk-hero').forEach(b=>{
   let id=+b.dataset.id;
   if(id!=null&&!ownGod(id)){b.style.opacity='.38';b.style.filter='grayscale(1)'}
  });
 }catch(e){}
 return r}}
})();

// ==== スタート特典：主神＋スタンダードデッキ（レア入り20枚）をまるごともらう ====
function starterDeckCards(id){
 const ally=k=>typeof k==='number'||isSum(k);
 const rank=k=>({R:0,U:1,N:2}[cardRarity(k)]??2);
 let pool=[...SET_ALL.allies,...SET_ALL.spells].filter(k=>battleReady(k)&&monoOK(id,k));
 let A=pool.filter(ally).sort((a,b)=>rank(a)-rank(b)||costOf(handKey(a))-costOf(handKey(b)));
 let S=pool.filter(k=>!ally(k)).sort((a,b)=>rank(a)-rank(b)||costOf(handKey(a))-costOf(handKey(b)));
 let deck=[];
 A.slice(0,6).forEach(k=>deck.push(k,k));
 S.slice(0,4).forEach(k=>deck.push(k,k));
 // 足りなければ残りから補う
 [...A.slice(6),...S.slice(4)].forEach(k=>{if(deck.length<20)deck.push(k)});
 return deck.slice(0,20);
}
{const st0=starter;starter=window.starterEm=function(t){
 if(admin())return st0.apply(this,arguments);
 tag.textContent='';
 app.innerHTML='<div class="scene starter"><div class="sc-bg dim"></div><div class="sc-frame"></div>'
 +'<header class="sc-head">'+(t?'<button class="btn-back" onclick="starterEm()">‹ 紋章</button>':'<span></span>')+'<b>スタートデッキ</b><span></span></header>'
 +'<div class="st-body">'+(t?emBar('starterEm',t):'<p class="st-lead">ようこそ。<br>好きな<b>紋章</b>を1つえらんでください。<br><small>主神とレアカード入りのデッキ20枚をまるごともらえます</small></p>'+emRing('starterEm',()=>true))
 +(t?'<p class="em-ttl">'+t+'の主神<small>'+emOf(t).d+'</small></p>':'')+'<div class="st-list em">'+(t?emGods(t):[]).map(i=>{
   let d=starterDeckCards(i),r=d.filter(k=>cardRarity(k)==='R').length;
   return '<button class="st-god" onclick="starterDeckPick('+i+')">'+gcard(i,0,null,'mini')
    +'<span><small>'+GOD_CARDS[i].type+'</small>'+GOD_CARDS[i].name+'のデッキ'
    +'<br><small>20枚・レア'+r+'枚入り</small></span></button>'}).join('')
 +'</div></div></div>';
 try{fitCards(app)}catch(e){}
}}
window.starterDeckPick=function(i){
 let o=document.createElement('div');o.className='handzoom confirm';o.setAttribute('role','dialog');
 o.innerHTML='<div class="hz-in"><div class="hz-card">'+gcard(i,2,null,'')+'</div>'
  +'<div class="hz-text"><h3>'+GOD_CARDS[i].type+' '+GOD_CARDS[i].name+'のデッキ</h3>'
  +'<p class="hz-eff">主神（SR形態つき）とデッキ20枚を受け取りますか？</p></div>'
  +'<div class="hz-acts"><button class="hz-btn gold" data-a="ok">受け取る</button>'
  +'<button class="hz-btn ghost" data-a="no">えらびなおす</button></div></div>';
 o.querySelector('.hz-card').style.width='min(52vw,220px)';
 o.onclick=e=>{let b=e.target.closest('button');
  if(e.target===o||b&&b.dataset.a==='no'){o.remove();return}
  if(!b)return;o.remove();
  let deck=starterDeckCards(i);
  if(!ownForm(i,'N'))save.cards.push([i,'N']);
  if(!ownForm(i,'SR'))save.cards.push([i,'SR']);
  deck.forEach(k=>save.cards.push([k,cardRarity(k)]));
  if(!(typeof deckValid==='function'&&deckValid(save.deck)))save.deck={hero:i,cards:[...deck]};save.starterDeckDone=true;
  delete save.starterPending;persist();
  let r=deck.filter(k=>cardRarity(k)==='R').length;
  app.innerHTML='<div class="scene revealscreen"><div class="sc-bg dim"></div><div class="sc-frame"></div>'
  +'<header class="sc-head"><span></span><b>スタートデッキ</b><span></span></header>'
  +'<div class="rv-stage sr hero flip"><i class="rv-aura"></i><div class="flipper"><div class="face front" style="visibility:visible">'
  +card([i,'SR'])+'</div></div></div>'
  +'<p class="rv-tip"><b class="srtxt">'+GOD_CARDS[i].name+'のデッキを受け取りました！</b><br>'
  +'主神＋20枚（レア'+r+'枚入り）。マイデッキにも登録済みです</p>'
  +'<button class="btn-gold-s" onclick="if(!save.tutorialDone&&typeof epOpen===\'function\')epOpen();'
  +'else if(!save.tutorialDone&&typeof tutorialStart===\'function\')tutorialStart();else home()">はじめる</button></div>';
  try{sfx('summon')}catch(e){}
 };
 document.body.appendChild(o);
};

// すでに始めてしまったプレイヤーにも、カードが少ないうちはスタートデッキを配る
if(!admin()&&!save.starterDeckDone)save.starterPending=true;

// ==== 第2弾パックの解放：条件は伏せる。満たしたら知らせる ====
function pack2Unlocked(){
 return admin()||!!save.pack2Open;
}
function checkPack2(){
 if(admin()||save.pack2Open)return;
 if((save.tower||0)>=5||(save.wins||0)>=15){
  save.pack2Open=true;persist();
  let d=document.createElement('div');
  d.innerHTML='✦ 新しいパックが解放された ✦<br><b>第2弾「異国の神々たち」</b><br><small>パック開封から選べるようになりました</small>';
  d.style.cssText='position:fixed;left:50%;top:16%;transform:translateX(-50%);z-index:9999;'
   +'background:linear-gradient(160deg,rgba(24,16,48,.95),rgba(8,6,20,.95));color:#e6dcff;'
   +'border:1px solid #9a7fe8;border-radius:14px;padding:16px 24px;text-align:center;'
   +'font-weight:700;box-shadow:0 8px 32px rgba(0,0,0,.55);pointer-events:none;max-width:86vw';
  document.body.appendChild(d);
  setTimeout(()=>{d.animate([{opacity:1},{opacity:0}],{duration:600}).finished.then(()=>d.remove())},4600);
 }
}
{const gr2=grantReward;grantReward=function(won){
 let r=gr2.apply(this,arguments);
 setTimeout(checkPack2,600);
 return r}}
// 未解放の間は第2弾タブを隠し、第1弾に固定する
new MutationObserver(()=>{
 if(pack2Unlocked())return;
 document.querySelectorAll('.pk-tabs button').forEach((b,i)=>{if(i>0)b.remove()});
 try{if(localStorage.getItem('kamigami-packno')==='2')localStorage.setItem('kamigami-packno','1')}catch(e){}
}).observe(document.body,{childList:true,subtree:true});
