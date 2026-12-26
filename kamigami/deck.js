// ==== デッキ編成（主神1体＋20枚・同名2枚まで・所持数まで）。保存は save.deck={hero,cards}（cards は図鑑ID）====
const DECK_SIZE=20,DECK_MAX_SAME=2;
let deckDraft=null,dkColor='all',dkKind='all';
const dkOwn=id=>save.cards.filter(x=>x[0]===id).length;
const dkIn=id=>deckDraft.cards.filter(x=>x===id).length;
function dkPlayable(id){return typeof id==='number'?!!gods[id]&&!GOD_CARDS[id]:battleReady(id)}
function deckValid(d){if(!d||!GOD_CARDS[d.hero]||!Array.isArray(d.cards)||d.cards.length!==DECK_SIZE)return false;
 let cnt={};for(const id of d.cards){let k=String(id);cnt[k]=(cnt[k]||0)+1;if(cnt[k]>DECK_MAX_SAME||cnt[k]>dkOwn(id)||!dkPlayable(id))return false}return true}
function myDeckList(){return save.deck.cards.map(handKey)}
function dkWhy(){let w=[];if(deckDraft.hero==null)w.push('主神が未選択です');let n=deckDraft.cards.length;if(n<DECK_SIZE)w.push('あと'+(DECK_SIZE-n)+'枚必要です');if(n>DECK_SIZE)w.push((n-DECK_SIZE)+'枚多いです');return w.join('／')}
function deckEdit(){tag.textContent='';dkEm=null;if(!deckDraft)deckDraft=save.deck?{hero:save.deck.hero,cards:[...save.deck.cards]}:{hero:null,cards:[]};deckRender()}
function dkAdd(id){if(deckDraft.cards.length>=DECK_SIZE||dkIn(id)>=Math.min(DECK_MAX_SAME,dkOwn(id))||!dkPlayable(id))return;deckDraft.cards.push(id);dkLast=id;deckRender(true);dkLast=null}
function dkRemove(id){let i=deckDraft.cards.lastIndexOf(id);if(i>=0)deckDraft.cards.splice(i,1);deckRender(true)}
// 編成画面で見ている紋章（色）。主神を押すまでは、デッキの主神は変わらない
let dkEm=null;
let dkLast=null; // いま入れた1枚（棚と一覧で光らせる）
function dkToDeck(){let h=document.querySelectorAll('.deckscreen h2.al-set')[1],b=document.querySelector('.dk-scroll');h&&b&&b.scrollTo({top:b.scrollTop+h.getBoundingClientRect().top-b.getBoundingClientRect().top-4,behavior:'smooth'})}
function dkEmblem(t){dkEm=t;deckRender(true)}
function dkHero(id){deckDraft.hero=id;deckRender(true)}
function dkAuto(){if(deckDraft.hero==null)return;deckDraft.cards=standardDeck(deckDraft.hero).map(k=>/^g\d+$/.test(k)?+k.slice(1):k);deckRender(true)}
function dkClear(){deckDraft.cards=[];deckRender(true)}
function dkSave(){if(dkWhy())return;save.deck={hero:deckDraft.hero,cards:[...deckDraft.cards]};persist();deckRender(true);let t=document.getElementById('dktoast');if(t){t.textContent='保存しました。対戦の主神選びで「マイデッキ」を選ぶと、このデッキで戦えます';t.classList.add('on')}}
function dkSet(k,v){if(k==='c')dkColor=v;else dkKind=v;deckRender(true)}
function deckRender(keep){let y=keep?document.querySelector('.dk-scroll')?.scrollTop||0:0,d=deckDraft,n=d.cards.length,why=dkWhy(),hc=d.hero!=null?GOD_CARDS[d.hero].type:null;
 let pool=[...SET_ALL.allies,...SET_ALL.spells].filter(id=>(dkColor==='all'||(dkColor==='none'?!colorOf(id):colorOf(id)===dkColor))&&(dkKind==='all'||(dkKind==='ally')===(typeof id==='number'||isSum(id))));
 pool=[...pool].sort((a,b)=>((colorOf(b)===hc)-(colorOf(a)===hc))||((dkPlayable(b)?1:0)-(dkPlayable(a)?1:0)));
 let groups={};d.cards.forEach(id=>{let k=String(id);groups[k]=groups[k]||{id,n:0};groups[k].n++});
 // デッキの中身を絵で見せる：カードの壁・コストの山・下の20枚の棚
 let rows=Object.values(groups).sort((a,b)=>costOf(handKey(a.id))-costOf(handKey(b.id))||String(a.id).localeCompare(String(b.id))),jq=id=>JSON.stringify(id).replace(/"/g,"'"),isA=id=>typeof id==='number'||isSum(id);
 let deckRows=rows.map(g=>'<button class="dk-wc'+(g.n>1?' two':'')+(dkLast===g.id?' justin':'')+'" onclick="dkRemove('+jq(g.id)+')" aria-label="'+cardName(g.id)+' '+g.n+'枚。タップで1枚外す">'+card([g.id],'mini')+'<em>×'+g.n+'</em></button>').join('');
 let cv=[1,2,3,4,5].map(k=>{let L=d.cards.filter(id=>Math.max(1,Math.min(5,costOf(handKey(id))))===k),a=L.filter(isA).length;return {k,a,s:L.length-a}}),mx=Math.max(6,...cv.map(x=>x.a+x.s)),nA=d.cards.filter(isA).length;
 let curve='<div class="dk-curve" role="img" aria-label="コストごとの枚数：'+cv.map(x=>'コスト'+x.k+'が'+(x.a+x.s)+'枚').join('、')+'"><div class="dk-bars">'+cv.map(x=>'<div><b>'+(x.a+x.s||'')+'</b><span style="height:'+(x.s/mx*100)+'%" class="sp"></span><span style="height:'+(x.a/mx*100)+'%" class="al"></span><small>'+x.k+'</small></div>').join('')+'</div><p><small>コスト</small><span class="al"><i></i>しもべ<b>'+nA+'</b></span><span class="sp"><i></i>呪文<b>'+(n-nA)+'</b></span></p></div>';
 let pic=(h)=>(h.match(/<img[^>]*src="([^"]+)"/)||[])[1]||'',slots=[];rows.forEach(g=>{let u=pic(card([g.id],'mini'));for(let q=0;q<g.n;q++)slots.push('<i class="'+(isA(g.id)?'al':'sp')+(dkLast===g.id&&q===g.n-1?' justin':'')+'" style="background-image:url('+u+')"></i>')});while(slots.length<DECK_SIZE)slots.push('<i></i>');
 let tray='<button class="dk-tray" onclick="dkToDeck()" aria-label="デッキ '+n+'枚。タップでデッキの中身を見る"><span class="dk-th"'+(d.hero!=null?' style="background-image:url('+pic(gcard(d.hero,2,null,'mini'))+')"':'')+'>'+(d.hero!=null?'':'主神')+'</span><span class="dk-slots">'+slots.join('')+'</span></button>';
 let cell=id=>{let own=dkOwn(id),inn=dkIn(id),ok=dkPlayable(id),can=ok&&own>0&&inn<Math.min(DECK_MAX_SAME,own)&&n<DECK_SIZE,q=JSON.stringify(id).replace(/"/g,"'");
  return '<button class="dk-cell'+(inn?' in':'')+(can?'':' off')+(own&&ok?'':' none')+'" onclick="dkAdd('+q+')" aria-label="'+cardName(id)+' デッキ'+inn+'枚 所持'+own+'枚">'+card([id],'mini')+'<span class="dk-meta"><b class="dk-pip n'+inn+'" aria-hidden="true"><i></i><i></i></b><small>所持 '+own+'</small>'+(ok?'':'<small class="dk-na">対戦未対応</small>')+'</span></button>'};
 app.innerHTML='<div class="scene deckscreen"><div class="sc-bg dim"></div><div class="sc-frame"></div>'
 +'<header class="sc-head"><button class="btn-back" onclick="deckDraft=null;home()">‹ ホーム</button><b>デッキ編成</b><span class="dk-count'+(n===DECK_SIZE?' full':'')+'"><em>'+n+'</em>／'+DECK_SIZE+'枚</span></header>'
 +'<div class="dk-scroll">'
 +'<h2 class="al-set"><small>1</small>紋章と主神を選ぶ<span>'+(d.hero!=null?'<b class="dk-ok">決定：'+GOD_CARDS[d.hero].type+' '+GOD_CARDS[d.hero].name+'</b>':'<b class="dk-ng">未選択</b>')+'</span></h2>'
 +emBar('dkEmblem',dkEm||hc)+(dkEm||hc?'<div class="dk-heroes em">'+emGods(dkEm||hc).map(h=>'<button class="dk-hero'+(d.hero===h?' on':'')+'" data-id="'+h+'" onclick="dkHero('+h+')">'+gcard(h,2,null,'mini')+'<span>'+GOD_CARDS[h].name+'</span></button>').join('')+'</div>':'<p class="al-empty">まず、上の紋章から色を選んでください</p>')
 +'<h2 class="al-set"><small>2</small>デッキ<span>'+n+' / '+DECK_SIZE+'枚 · タップで1枚外す</span></h2>'
 +(n?curve:'')+'<div class="dk-wall">'+(deckRows||'<p class="al-empty">下のカード一覧からタップすると、ここに並びます（同じカードは2枚まで）</p>')+'</div>'
 +'<div class="dk-tools"><button class="btn-back" onclick="dkAuto()"'+(d.hero==null?' disabled':'')+'>おまかせで組む</button><button class="btn-back" onclick="dkClear()"'+(n?'':' disabled')+'>空にする</button></div>'
 +'<h2 class="al-set"><small>3</small>カード一覧<span>タップで1枚入れる'+(hc?' · '+hc+'のカードが先頭':'')+'</span></h2>'
 +'<div class="al-ctl"><div class="al-chips">'+[['all','すべて'],...COLORS.map(c=>[c,c]),['none','色なし']].map(([v,l])=>'<button class="'+(dkColor===v?'on':'')+(COLORS.includes(v)?' c-'+(COLORS.indexOf(v)+1):'')+'" onclick="dkSet(\'c\',\''+v+'\')">'+l+'</button>').join('')+'</div>'
 +'<div class="al-chips">'+[['all','しもべと呪文'],['ally','しもべ'],['spell','呪文']].map(([v,l])=>'<button class="'+(dkKind===v?'on':'')+'" onclick="dkSet(\'k\',\''+v+'\')">'+l+'</button>').join('')+'</div></div>'
 +'<div class="al-grid dk-grid">'+(pool.map(cell).join('')||'<p class="al-empty">該当するカードがありません</p>')+'</div></div>'
 +'<footer class="dk-foot">'+tray+'<p class="dk-why">'+(why||(save.deck&&JSON.stringify(save.deck)===JSON.stringify(d)?'保存済みのデッキです':'保存できます'))+'</p><button class="btn-gold-s" onclick="dkSave()"'+(why?' disabled':'')+'>保存する</button><p class="dk-toast" id="dktoast"></p></footer></div>';
 if(keep){let sc=document.querySelector('.dk-scroll');if(sc)sc.scrollTop=y}}
if(document.querySelector('.home3,.home4'))home();

// 編成操作のたびに一番上へ戻らないよう、スクロール位置を保つ
deckRender=keepScroll(deckRender,'.dk-scroll');
deckRender=withImgReuse(deckRender);
deckRender=withLazy(deckRender);

// ==== 単色ルール（2026-11-28）：主神の色＋色なしだけ。他の色はどうやっても入らない ====
let dkNotice='';
{const dv=deckValid;deckValid=function(d){return dv.apply(this,arguments)&&d.cards.every(id=>monoOK(d.hero,id))}}
// 読み込み時：保存デッキに他の色が混ざっていたら外して警告
{const de=deckEdit;deckEdit=function(){let fresh=!deckDraft;de.apply(this,arguments);if(fresh&&deckDraft&&deckDraft.hero!=null){let before=deckDraft.cards.length;deckDraft.cards=deckDraft.cards.filter(id=>monoOK(deckDraft.hero,id));let n=before-deckDraft.cards.length;if(n){dkNotice='保存デッキに他の色のカードが'+n+'枚混ざっていたので外しました（単色ルール）。足りない分を入れてから保存してください';deckRender(true)}}}}
// 主神を変えたら、他の色のカードを外して知らせる
dkHero=function(id){let before=deckDraft.cards.length;deckDraft.hero=id;deckDraft.cards=deckDraft.cards.filter(x=>monoOK(id,x));let n=before-deckDraft.cards.length;dkNotice=n?'主神を'+GOD_CARDS[id].type+'に変えたので、他の色のカード'+n+'枚を外しました':'';dkColor='all';deckRender(true)};
// 入れる：主神が未選択なら入れない。他の色は入れない
{const da=dkAdd;dkAdd=function(id){if(deckDraft.hero==null){dkNotice='先に主神を選んでください';deckRender(true);return}if(!monoOK(deckDraft.hero,id))return;dkNotice='';return da.apply(this,arguments)}}
// 一覧：主神を選んだら「その色＋色なし」だけ。色の絞り込みもその2つだけにする
{const dr=deckRender;deckRender=function(keep){let d=deckDraft,hc=d&&d.hero!=null?GOD_CARDS[d.hero].type:null;if(hc&&dkColor!=='all'&&dkColor!=='none'&&dkColor!==hc)dkColor='all';
 let pool0=SET_ALL.allies,sp0=SET_ALL.spells;if(hc){SET_ALL.allies=pool0.filter(id=>monoOK(d.hero,id));SET_ALL.spells=sp0.filter(id=>monoOK(d.hero,id))}
 let r;try{r=dr.apply(this,arguments)}finally{SET_ALL.allies=pool0;SET_ALL.spells=sp0}
 try{let chips=document.querySelector('.deckscreen .al-ctl .al-chips');if(chips&&hc)chips.querySelectorAll('button').forEach(b=>{let v=(b.getAttribute('onclick')||'').match(/dkSet\('c','([^']+)'\)/);if(v&&v[1]!=='all'&&v[1]!=='none'&&v[1]!==hc)b.remove()});
  let h=[...document.querySelectorAll('.deckscreen h2.al-set')][2];if(h&&hc){let s=h.querySelector('span');if(s)s.textContent=hc+'＋色なしだけ（単色）'}else if(h&&!hc){let s=h.querySelector('span');if(s)s.textContent='先に主神を選ぶと、その色のカードだけになります'}
  if(dkNotice){let w=document.querySelector('.deckscreen .dk-why');if(w)w.insertAdjacentHTML('beforebegin','<p class="dk-notice" role="status">'+dkNotice+'</p>')}}catch(e){}
 return r}}
