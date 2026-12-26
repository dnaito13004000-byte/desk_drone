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

// ---- デッキ選択：まず紋章（色）、そのあと主神。t＝選んだ色（なければ紋章の画面）----
const HOWTO={2:'味方を守り、攻めてきた敵に落雷',20:'毎ターン、好きな敵に落雷',0:'進化すると、1ターンに2回攻撃',24:'幻影を出して、数で攻める',10:'しもべを生贄に、相手を削る',22:'魂をためて、敵を破壊する',5:'神力を増やして、大きな神を育てる',23:'カードを引き、手札の多さで戦う',3:'敵を足止めして、手札に戻す',21:'呪文を重ねて、敵全体を攻撃'}; // 主神のひとこと
window.deckSelect=function(t){tag.textContent='';let F=window.__towerFloor,rk=window.__rivalNext,ri=rk&&rivalInfo(rk),adm=isAdmin(),owns=id=>adm||save.cards.some(x=>x[0]===id),my=typeof deckValid==='function'&&deckValid(save.deck);
 let head=F!=null?'試練の塔 '+(F+1)+'階':ri?'ライバル対戦':'対戦する',L=t?emGods(t).sort((a,b)=>owns(b)-owns(a)):[],back=t?'deckSelect()':'window.__towerFloor=null;'+(ri?'rivalMenu()':F!=null?'towerMenu()':'home()');
 app.innerHTML='<div class="scene pl"><div class="sc-bg dim"></div><header class="sc-head"><button class="btn-back" onclick="'+back+'">‹ '+(t?'紋章':ri||F!=null?'もどる':'ホーム')+'</button><b>'+head+'</b><span></span></header>'
 +(t?emBar('deckSelect',t)+'<p class="em-ttl">'+t+'の主神<small>'+emOf(t).d+'</small></p><div class="dsl-grid big">'
 +L.map(id=>{let o=owns(id);return '<button class="dsl-god'+(o?'':' lock')+'" '+(o?'onclick="start('+id+')"':'aria-disabled="true"')+'>'+gcard(id,2,null,'',true)+'<span><b>'+GOD_CARDS[id].name+'</b>'+'<small>'+(o?(HOWTO[id]||'').replace('、','、<br>'):'パックで出会える')+'</small>'+'</span></button>'}).join('')+'</div>':''
 +(ri?'<div class="dsl-foe" style="--rc:'+ri.c+'"><img src="'+ri.art+'" alt=""><p><small>対戦相手'+(ri.lvName?'（'+ri.lvName+'）':'')+'</small><b>'+ri.name+'</b><span>'+GOD_CARDS[ri.id].type+'・'+GOD_CARDS[ri.id].name+'</span></p></div>':'')
 +'<h3 class="pl-h">紋章を選ぶ</h3>'+emRing('deckSelect',owns)
 +'<h3 class="pl-h">自分で組んだデッキ</h3>'
 +(my?'<button class="dsl-my" onclick="window.__myDeckNext=true;start('+save.deck.hero+')"><span class="dsl-art">'+gcard(save.deck.hero,2,null,'',true)+'</span><span><b>マイデッキ</b><small>'+GOD_CARDS[save.deck.hero].type+'・'+GOD_CARDS[save.deck.hero].name+'　20枚</small></span><em>対戦 ›</em></button>'
  :'<button class="dsl-my none" onclick="deckEdit()"><span><b>マイデッキを組む</b><small>20枚そろえると、ここから使えます</small></span><em>編成 ›</em></button>')
 )+'</div>';fitCards(app)};
{const cg=chooseGod;chooseGod=function(open=true){if(open===false)return cg.apply(this,arguments);deckSelect()}}

// ---- 試練の塔：下から上へ登る1本の塔に ----
{const tm=towerMenu;towerMenu=window.towerMenu=function(){let r=tm.apply(this,arguments);try{let s=app.querySelector('.scene'),b=[...s.querySelectorAll('button:not(.btn-back)')],list=b[0].parentElement,cl=save.tower||0;s.classList.add('pl','tw');list.className='tw-list';list.removeAttribute('style');
 let lead=s.querySelector('p');lead.className='pl-lead';lead.removeAttribute('style');
 b.forEach((x,i)=>{x.removeAttribute('style');x.className='tw-f '+(i<cl?'done':i===cl?'now':'lock');if(x.disabled){x.disabled=false;x.setAttribute('aria-disabled','true')}let t=x.querySelector('b');t.innerHTML='<i>'+(i+1)+'</i>'+t.textContent.replace(/^\d+階　/,'')});
 b.reverse().forEach(x=>list.appendChild(x));lead.innerHTML='初回クリアでパックチケット。<br>2回目からは神の欠片 +2。';list.appendChild(lead);let now=s.querySelector('.tw-f.now');now?.scrollIntoView({block:'center'})}catch(e){console.error(e)}return r}}

window.towerPick=function(i){window.__rivalNext=null;window.__towerFloor=i;deckSelect()};

// ---- ホーム：入口を6つに並べ、欠片から交換所へ ----
let pmPre=null; // 対戦メニューの絵は、ホームが出たあとに裏で読んでおく
{const hm=home;home=function(){window.__towerFloor=null;document.querySelectorAll('.pmenu').forEach(x=>x.remove());let r=hm.apply(this,arguments);if(!pmPre&&document.querySelector('.home4')){pmPre=[];setTimeout(()=>['hd/p2','hd/p11','rv-takeru','rv-saku','opening_door'].forEach(n=>{let i=new Image();i.src='art/'+n+'.webp';pmPre.push(i)}),900)}return r}}
// 「対戦する」を押すと下から出る、遊び方の選択（ホームのボタンを減らすため、対戦の入口はここに集める）
window.playMenu=function(){document.querySelectorAll('.pmenu').forEach(x=>x.remove());
 let t=save.tower||0,pz=Object.keys(save.puzzle||{}).length,rv=Object.values(save.rival||{}).reduce((a,x)=>a+x.lv,0),o=document.createElement('div');
 o.className='pmenu';o.setAttribute('role','dialog');o.setAttribute('aria-label','対戦のえらび方');
 let row=(k,n,d,v,m)=>'<button class="pm-b k-'+k+'" data-k="'+k+'"><i class="pm-art">'+(k==='rival'?'<i></i><i></i>':'')+'</i><span><b>'+n+'</b><small>'+d+'</small>'+(m?'<em><u style="transform:scaleX('+Math.min(1,v/m)+')"></u></em><strong>'+(v>=m?'制覇':v+'<s>/'+m+'</s>')+'</strong>':'')+'</span></button>';
 o.innerHTML='<header><button class="pm-back" data-k="x">‹ ホーム</button><b>対戦</b><small>通算 '+(save.wins||0)+'勝</small></header><div class="pm-list">'
  +row('free','自由対戦','デッキを選んですぐ対戦')
  +row('rival','ライバル','物語の仲間に挑む',rv,15)
  +row('tower','試練の塔',t>=10?'最上階まで登りきった':'次は '+(t+1)+'階',t,10)
  +row('puzzle','詰め神','1ターンで勝つパズル',pz,PZ_LIST.length)+'</div>';
 o.onclick=e=>{let b=e.target.closest('button');if(!b)return;o.remove();let k=b&&b.dataset.k;if(k==='free')chooseGod();else if(k==='rival')rivalMenu();else if(k==='tower')towerMenu();else if(k==='puzzle')puzzleMenu()};
 document.body.appendChild(o)};
})();

// ==== 2026-12-25 設定画面：ホームと対戦中で同じ1枚。音・演出・その他にまとめる ====
(function(){
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
// 音楽と効果音を別々に調節する。s.volume＝効果音とボイス、s.bgm＝音楽（まだ決めていなければ同じ値）
{const lv=bgmLevel;bgmLevel=function(){let s=soundCfg();return s.muted?0:Math.max(0,Math.min(1,s.bgm==null?s.volume:s.bgm))}}
let sheet=null,tap=0,devMsg='';
const DEV_H='a557b5199e72bf0683252a507068799a0a38437d776549ffb2b2f7b01137b6a1';
async function devTry(t){try{let e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(t.trim().toLowerCase()),'PBKDF2',false,['deriveBits']),b=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:e.encode('kamigami-dev-v1'),iterations:300000},k,256);
 if([...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')===DEV_H){ls('kamigami-dev','1');devMsg=''}else devMsg='合言葉がちがいます'}catch(e){devMsg='この画面では確かめられませんでした'}re()}
const row=(ttl,sub,ctl)=>'<div class="ux-row"><p><b>'+ttl+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</p>'+ctl+'</div>';
const sw=(k,on,lb)=>'<button class="ux-sw'+(on?' on':'')+'" role="switch" aria-checked="'+on+'" aria-label="'+lb+'" data-k="'+k+'"><i></i></button>';
const seg=(k,cur,L)=>'<div class="ux-seg" role="radiogroup">'+L.map(([v,t])=>'<button role="radio" aria-checked="'+(v===cur)+'" data-k="'+k+'" data-v="'+v+'">'+t+'</button>').join('')+'</div>';
const range=(k,v,t)=>'<label class="ux-range"><b>'+t+'</b><input type="range" min="0" max="100" step="5" value="'+v+'" data-k="'+k+'" style="--v:'+v+'%"><output>'+v+'</output></label>';
const nav=(k,t,sub)=>'<button class="ux-nav" data-k="'+k+'"><p><b>'+t+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</p><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
function body(){let s=soundCfg(),lite=isLite(),v=Math.round(s.volume*100),b=Math.round((s.bgm==null?s.volume:s.bgm)*100),d3=ls('kamigami-3d')!=='0',can=window.G3&&G3.can&&G3.can(),duel=!!document.querySelector('.arena.duel'),h='';
 h+='<section'+(lite?' class="off"':'')+'><h3>音</h3>'+range('bgm',b,'音楽')+range('se',v,'効果音')+row('消音','',sw('mute',!!s.muted,'消音'))+row('会場の環境音','対戦中の風や水の音',sw('amb',ls('kamigami-amb')!=='0','会場の環境音'))+(lite?'<p class="ux-note">軽量化モードの間は、音は鳴りません。</p>':'')+'</section>';
 h+='<section><h3>演出</h3>'+row('軽量化モード','発熱と電池の減りを抑えます。音・動画・立体の演出を止めます',sw('lite',lite,'軽量化モード'))
  +(lite?'':row('立体の演出','会場と攻撃を立体で見せます',sw('d3',d3,'立体の演出'))+(d3?'<div class="ux-row col"><p><b>演出の量</b></p>'+seg('amt',V3.full()?'full':'calm',[['calm','ひかえめ'],['full','たっぷり']])+'</div><div class="ux-row col"><p><b>攻撃のカメラ</b></p>'+seg('cam',V3.acam(),[['off','なし'],['ko','とどめだけ'],['all','いつも']])+'</div>':''))+'</section>';
 h+='<section><h3>そのほか</h3>'+(duel?'':nav('how','遊び方・用語集'))+nav('credit','音源について')+'</section>';
 if(tap>=5&&!devOK())h+='<section><h3>確認用</h3><div class="ux-row col"><p><b>合言葉</b><small>'+(devMsg||'開発の確認に使います')+'</small></p><div class="dev-in"><input type="password" class="dev-key" autocomplete="off" autocapitalize="off" aria-label="合言葉"><button data-k="devgo">開く</button></div></div></section>';
 if(isAdmin()||(tap>=5&&devOK()))h+='<section><h3>開発用</h3>'+row('管理者モード','全カード所持・全話開放の確認用。記録はプレイヤー用と別です。切り替えると読み込み直します',sw('admin',isAdmin(),'管理者モード'))
  +(isAdmin()&&!PUBLIC_SITE?row('パラくんモード','',sw('para',isPara(),'パラくんモード'))+row('ハシモモード','',sw('hashimo',isHashimo(),'ハシモモード')):'')+'</section>';
 return h+'<button class="ux-ver" data-k="ver">神々の一手　2026.12.26</button>'}
const re=()=>{if(!sheet)return;let q=sheet.querySelector('.ux-body'),y=q.scrollTop;q.innerHTML=body();q.scrollTop=y};
const draw=()=>{if(document.querySelector('.arena.duel')&&!ending)render()};
function act(k,v){let s=soundCfg();
 if(k==='mute'){s.muted=!s.muted;persist();bgmApply();if(!s.muted)sfx('hit',.6)}
 else if(k==='amb')V3.amb.toggle&&document.querySelector('.arena.duel')?V3.amb.toggle():ls('kamigami-amb',ls('kamigami-amb')!=='0'?'0':'1');
 else if(k==='lite'){setLite(!isLite());draw()}
 else if(k==='d3'){G3.set(ls('kamigami-3d')==='0');draw()}
 else if(k==='amt'){ls('kamigami-fxamt',v);draw()}else if(k==='cam'){ls('kamigami-atkcam',v);draw()}
 else if(k==='how'){close();howto();return}
 else if(k==='credit'){let c=sheet.querySelector('.ux-credit');if(c){c.remove();return}sheet.querySelector('[data-k=credit]').insertAdjacentHTML('afterend','<p class="ux-note ux-credit">効果音：Kenney、lentikula、CoMiGo、Wyzowl（いずれもCC0）</p>');return}
 else if(k==='ver'){tap++;if(tap!==5)return}
 else if(k==='devgo'){let i=sheet.querySelector('.dev-key');if(i&&i.value)devTry(i.value);return}
 else if(k==='admin'){setAdmin(!isAdmin());return}
 else if(k==='para'){let n=!isPara();setPara(n);if(n)setHashimo(false)}else if(k==='hashimo'){let n=!isHashimo();setHashimo(n);if(n)setPara(false)}
 re()}
function close(){if(sheet){sheet.remove();sheet=null;document.removeEventListener('keydown',esc)}}
function esc(e){if(e.key==='Escape')close()}
window.settingsClose=close;
settingsOpen=function(){close();let duel=!!document.querySelector('.arena.duel');sheet=document.createElement('div');sheet.className='ux ux-page settings2';sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');sheet.setAttribute('aria-label','設定');
 sheet.innerHTML='<header><button class="ux-back"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'+(duel?'対戦へ':'ホーム')+'</button><b>設定</b><span></span></header><div class="ux-body">'+body()+'</div>';
 sheet.querySelector('.ux-back').onclick=close;for(const t of ['pointerdown','pointerup','touchstart','touchend'])sheet.addEventListener(t,e=>e.stopPropagation(),{passive:true});
 sheet.addEventListener('click',e=>{e.stopPropagation();let b=e.target.closest('button[data-k]');if(b)act(b.dataset.k,b.dataset.v)});
 sheet.addEventListener('input',e=>{let i=e.target,k=i.dataset.k,s=soundCfg(),x=i.value/100;if(!k)return;i.style.setProperty('--v',i.value+'%');i.nextElementSibling.textContent=i.value;if(s.bgm==null)s.bgm=s.volume;if(k==='bgm')s.bgm=x;else s.volume=x;bgmApply()});
 sheet.addEventListener('change',e=>{if(!e.target.dataset.k)return;persist();if(e.target.dataset.k==='se')sfx('hit')});
 document.addEventListener('keydown',esc);document.body.appendChild(sheet)};
// 対戦中のメニューの「音量」も、同じ設定画面を開く
soundPanel=function(){soundOpen=false;setTimeout(()=>{if(!sheet)settingsOpen()},0);return ''};
{const h=home;home=function(){close();return h.apply(this,arguments)}}
})();

// ==== 2026-12-26 SNSアプリの中のブラウザで開いた人への案内（記録がSafariやChromeと別になるため）====
(function(){
if(!/Instagram|FBAN|FBAV|FB_IAB|Line\/|Twitter|TikTok|musical_ly|Bytedance|Barcelona|Threads/i.test(navigator.userAgent))return;
let done=false;const h=home;home=function(){let r=h.apply(this,arguments);
 if(!done){done=true;let ios=/iPhone|iPad/.test(navigator.userAgent),br=ios?'Safari':'Chrome',d=document.createElement('div');d.className='inapp';d.setAttribute('role','dialog');d.setAttribute('aria-label',br+'で開く案内');
  d.innerHTML='<b>'+br+'で開くのがおすすめです</b><p>このまま遊べますが、集めたカードの記録はこのアプリの中だけに残ります。リンクをコピーして、'+br+'に貼り付けてください。</p><div><button>このまま遊ぶ</button><button class="g">リンクをコピー</button></div>';
  let [a,b]=d.querySelectorAll('button');a.onclick=()=>d.remove();b.onclick=async()=>{let u=location.origin+location.pathname,ok=false;try{await navigator.clipboard.writeText(u);ok=true}catch(e){let t=document.createElement('textarea');t.value=u;document.body.appendChild(t);t.select();try{ok=document.execCommand('copy')}catch(x){}t.remove()}b.textContent=ok?'コピーしました':'右上のメニューから開く'};
  let put=n=>{if(document.querySelector('.opEm')&&n<60)return setTimeout(()=>put(n+1),200);document.body.appendChild(d)};put(0)} // 起動の画面が消えてから出す
 return r}})();
