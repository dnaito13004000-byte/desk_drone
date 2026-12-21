// ==== 対戦入口：主神選び→デッキ選びへ（プレイヤーモード）====
// 所持している主神のデッキだけ使える。未所持はロック表示。
// デッキが20枚に足りない分は基本カードの貸し出しで補う（集めるほど自分のカードに置き換わる）。
(function(){
const admin=()=>typeof isAdmin==='function'&&isAdmin();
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
  if(!admin())document.querySelectorAll('.dk-hero').forEach((b,i)=>{
   let id=SET_ALL.heroes[i];
   if(id!=null&&!ownGod(id)){b.style.opacity='.38';b.style.filter='grayscale(1)'}
  });
 }catch(e){}
 return r}}
})();
