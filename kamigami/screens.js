// ==== 画面の直し：欠片の交換所／デッキ選択／試練の塔／ホームの入口 ====
(function(){
// ---- 神の欠片の交換所 ----
const TK=10,PRICE={N:5,U:10,R:20},own=k=>save.cards.filter(x=>x[0]===k).length;
let shopType=null;const TYPES=['烈火','奔流','天象','大地','神秘'];
const typeOf=k=>(CARD_TABLE[k]&&CARD_TABLE[k].type)||(gods[k]&&GOD_CARDS[k]&&GOD_CARDS[k].type)||'';
const p2=k=>/^(zs|ps|an|od|lk)-/.test(k),p2ok=()=>{try{return pack2Unlocked()}catch(e){return true}};
function tint(k){for(let id of HERO_IDS)if(monoOK(id,k)&&!HERO_IDS.every(h=>monoOK(h,k)))return GOD_CARDS[id].type;return ''}
window.shardShop=function(t){tag.textContent='';if(t)shopType=t;if(!shopType)shopType=TYPES[0];let y=document.querySelector('.sh-grid')?app.querySelector('.scene').scrollTop:0;
 let L=[...SET_ALL.allies,...SET_ALL.spells].filter(k=>battleReady(k)&&(!p2(k)||p2ok())&&tint(k)===shopType&&own(k)<2).sort((a,b)=>own(a)-own(b)||PRICE[cardRarity(a)]-PRICE[cardRarity(b)]);
 let S=save.shards||0;
 app.innerHTML='<div class="scene pl"><div class="sc-bg dim"></div><header class="sc-head"><button class="btn-back" onclick="home()">‹ ホーム</button><b>欠片の交換所</b><span class="sh-have">'+SHARD+'<b>'+S+'</b></span></header>'
 +'<button class="sh-tk" '+(S<TK?'aria-disabled="true"':'')+' onclick="shardBuy(\'ticket\')">'+TICKET+'<span><b>パックチケット 1枚</b><small>何が出るかはお楽しみ</small></span><em>'+SHARD+TK+'</em></button>'
 +'<div class="sh-tabs" role="tablist">'+TYPES.map(x=>'<button role="tab" aria-selected="'+(x===shopType)+'" class="'+(x===shopType?'on':'')+'" onclick="shardShop(\''+x+'\')">'+x+'</button>').join('')+'</div>'
 +(L.length?'<div class="sh-grid">'+L.map(k=>{let c=PRICE[cardRarity(k)];return '<button class="sh-card'+(S<c?' poor':'')+'" onclick="shardBuy(\''+k+'\')">'+card([k,cardRarity(k)])+'<span class="sh-pr">'+SHARD+c+'</span>'+(own(k)?'<i>所持1</i>':'')+'</button>'}).join('')+'</div>':'<p class="pl-lead">この属性のカードは、もう2枚ずつそろっています</p>')+'</div>';fitCards(app);if(y)app.querySelector('.scene').scrollTop=y};
window.shardBuy=function(k){let tk=k==='ticket',real=tk?k:(SET_ALL.cards.find(x=>String(x)===String(k))),c=tk?TK:PRICE[cardRarity(real)],S=save.shards||0,ok=S>=c;
 let o=document.createElement('div');o.className='handzoom confirm';o.setAttribute('role','dialog');
 o.innerHTML='<div class="hz-in">'+(tk?'':'<div class="hz-card">'+card([real,cardRarity(real)])+'</div>')+'<div class="hz-text"><h3>'+(tk?'パックチケット 1枚':cardName(real))+'</h3><p class="hz-eff">'+(tk?'':cardText(real)+'<br>')+(ok?'神の欠片'+c+'個と交換しますか？（残り '+S+' → '+(S-c)+'）':'あと'+(c-S)+'個たりません。対戦・ライバル・詰め神で集められます。')+'</p></div><div class="hz-acts">'+(ok?'<button class="hz-btn gold" data-a="ok">交換する</button>':'')+'<button class="hz-btn ghost" data-a="no">'+(ok?'やめる':'とじる')+'</button></div></div>';
 let hc=o.querySelector('.hz-card');if(hc)hc.style.width='min(48vw,200px)';
 o.onclick=e=>{let b=e.target.closest('button');if(e.target===o||b&&b.dataset.a==='no'){o.remove();return}if(!b)return;o.remove();if((save.shards||0)<c)return;save.shards-=c;if(tk)save.tickets=(save.tickets||0)+1;else save.cards.push([real,cardRarity(real)]);persist();try{sfx('summon')}catch(e){}shardShop();
  let t=document.createElement('div');t.className='pl-toast';t.textContent=(tk?'パックチケット':cardName(real))+'を手に入れました';document.body.appendChild(t);setTimeout(()=>t.remove(),1900)};
 document.body.appendChild(o);fitCards(o)};

// ---- デッキ選択：主神の絵で選ぶ ----
window.deckSelect=function(){tag.textContent='';let F=window.__towerFloor,rk=window.__rivalNext,ri=rk&&rivalInfo(rk),adm=isAdmin(),owns=id=>adm||save.cards.some(x=>x[0]===id),my=typeof deckValid==='function'&&deckValid(save.deck);
 let head=F!=null?'試練の塔 '+(F+1)+'階':ri?'ライバル対戦':'対戦する',L=[...HERO_IDS].sort((a,b)=>owns(b)-owns(a));
 app.innerHTML='<div class="scene pl"><div class="sc-bg dim"></div><header class="sc-head"><button class="btn-back" onclick="window.__towerFloor=null;'+(ri?'rivalMenu()':F!=null?'towerMenu()':'home()')+'">‹ '+(ri||F!=null?'もどる':'ホーム')+'</button><b>'+head+'</b><span></span></header>'
 +(ri?'<div class="dsl-foe" style="--rc:'+ri.c+'"><img src="'+ri.art+'" alt=""><p><small>対戦相手'+(ri.lvName?'（'+ri.lvName+'）':'')+'</small><b>'+ri.name+'</b><span>'+GOD_CARDS[ri.id].type+'・'+GOD_CARDS[ri.id].name+'</span></p></div>':'')
 +'<h3 class="pl-h">自分で組んだデッキ</h3>'
 +(my?'<button class="dsl-my" onclick="window.__myDeckNext=true;start('+save.deck.hero+')"><span class="dsl-art">'+gcard(save.deck.hero,0,null,'',true)+'</span><span><b>マイデッキ</b><small>'+GOD_CARDS[save.deck.hero].type+'・'+GOD_CARDS[save.deck.hero].name+'　20枚</small></span><em>対戦 ›</em></button>'
  :'<button class="dsl-my none" onclick="deckEdit()"><span><b>マイデッキを組む</b><small>20枚そろえると、ここから使えます</small></span><em>編成 ›</em></button>')
 +'<h3 class="pl-h">主神のデッキ</h3><div class="dsl-grid">'
 +L.map(id=>{let o=owns(id);return '<button class="dsl-god'+(o?'':' lock')+'" '+(o?'onclick="start('+id+')"':'aria-disabled="true"')+'>'+gcard(id,0,null,'',true)+'<span><b>'+GOD_CARDS[id].name+'</b><small>'+(o?GOD_CARDS[id].type:'パックで出会える')+'</small></span></button>'}).join('')+'</div></div>';fitCards(app)};
{const cg=chooseGod;chooseGod=function(open=true){if(open===false)return cg.apply(this,arguments);deckSelect()}}

// ---- 試練の塔：下から上へ登る1本の塔に ----
{const tm=towerMenu;towerMenu=window.towerMenu=function(){let r=tm.apply(this,arguments);try{let s=app.querySelector('.scene'),b=[...s.querySelectorAll('button:not(.btn-back)')],list=b[0].parentElement,cl=save.tower||0;s.classList.add('pl','tw');list.className='tw-list';list.removeAttribute('style');
 let lead=s.querySelector('p');lead.className='pl-lead';lead.removeAttribute('style');
 b.forEach((x,i)=>{x.removeAttribute('style');x.className='tw-f '+(i<cl?'done':i===cl?'now':'lock');if(x.disabled){x.disabled=false;x.setAttribute('aria-disabled','true')}let t=x.querySelector('b');t.innerHTML='<i>'+(i+1)+'</i>'+t.textContent.replace(/^\d+階　/,'')});
 b.reverse().forEach(x=>list.appendChild(x));let now=s.querySelector('.tw-f.now');now?.scrollIntoView({block:'center'})}catch(e){console.error(e)}return r}}

window.towerPick=function(i){window.__rivalNext=null;window.__towerFloor=i;deckSelect()};

// ---- ホーム：入口を6つに並べ、欠片から交換所へ ----
const IC={fr:'<svg class="ic" viewBox="0 0 32 28" aria-hidden="true"><path d="M6 6h11v16H6zM19 7l7 2-4 14-4-1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',rv:'<svg class="ic" viewBox="0 0 32 28" aria-hidden="true"><path d="M5 4l15 15M27 4L12 19M9 15l7 7M23 15l-7 7M7 21l-3 3M25 21l3 3" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
 pz:'<svg class="ic" viewBox="0 0 32 28" aria-hidden="true"><path d="M16 3l10 11-10 11L6 14z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 14l3 3 5-6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 tw:'<svg class="ic" viewBox="0 0 32 28" aria-hidden="true"><path d="M5 9c7 0 9-3 11-6 2 3 4 6 11 6M8 9v5M24 9v5M4 17c8 0 24 0 24 0M9 17v8M23 17v8M14 25v-5h4v5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'};
{const hm=home;home=function(){window.__towerFloor=null;document.querySelectorAll('.pmenu').forEach(x=>x.remove());return hm.apply(this,arguments)}}
// 「対戦する」を押すと下から出る、遊び方の選択（ホームのボタンを減らすため、対戦の入口はここに集める）
window.playMenu=function(){document.querySelectorAll('.pmenu').forEach(x=>x.remove());
 let t=save.tower||0,pz=Object.keys(save.puzzle||{}).length,rv=Object.values(save.rival||{}).reduce((a,x)=>a+x.lv,0),o=document.createElement('div');
 o.className='pmenu';o.setAttribute('role','dialog');o.setAttribute('aria-label','対戦のえらび方');
 let row=(k,ic,n,d,v)=>'<button data-k="'+k+'">'+ic+'<span><b>'+n+'</b><small>'+d+'</small></span>'+(v?'<em>'+v+'</em>':'')+'</button>';
 o.innerHTML='<div class="pm-in"><header><b>対戦する</b><small>通算 '+(save.wins||0)+'勝</small></header>'
  +row('free',IC.fr,'自由対戦','デッキを選んですぐ対戦')
  +row('rival',IC.rv,'ライバル','物語の仲間に挑む',rv+' / 15')
  +row('tower',IC.tw,'試練の塔','1階ずつ登る',t+' / 10')
  +row('puzzle',IC.pz,'詰め神','1ターンで勝つパズル',pz+' / '+PZ_LIST.length)
  +'<button class="pm-x" data-k="x">閉じる</button></div>';
 o.onclick=e=>{let b=e.target.closest('button');if(!b&&e.target!==o)return;o.remove();let k=b&&b.dataset.k;if(k==='free')chooseGod();else if(k==='rival')rivalMenu();else if(k==='tower')towerMenu();else if(k==='puzzle')puzzleMenu()};
 document.body.appendChild(o)};
})();
