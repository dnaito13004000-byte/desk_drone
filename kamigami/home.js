// 新規セーブか（スタート特典の判定に使う。既存セーブには配らない）
const NEW_SAVE=!!window.__freshSave&&!(typeof isAdmin==='function'&&isAdmin());
if(NEW_SAVE)save.starterPending=true;
// ==== ホーム・パック開封・図鑑（第1弾「雷鳴の社」）====
// index.html の最後で読み込み、旧 home / pack / reveal / take / album / card を置き換える。
// 対戦ルール・カードの数値は arena.js / index.html の既存定義（gods・moves）をそのまま使う。

// 第1弾「雷鳴の社」：天象デッキ（ライガの対戦デッキ）を構成する6枚
// ---- 資源と報酬：パックチケット・神の欠片・通算勝利数（セーブに追加。既存の所持カード・図鑑はそのまま） ----
const UNLIMITED_PACKS=(typeof isAdmin==='function'&&isAdmin());    // 管理者モードだけ開封し放題
// パックのレア度の出やすさ（%）。合計100。以前は N52・U30・R14・SR4
// パックの中身：1パック5枚＝主神1枚（確定）＋しもべ・呪文4枚。4枚の枠はレアリティの出やすさ（%）で選び、その中からカードを選ぶ。
// レアリティはカードごとに固定（godcards.js の CARD_TABLE）。SRの段階は無い。
const RARITY_RATES={N:60,U:28,R:12};
function rollRank(t){let acc=0,sum=RARITY_RATES.N+RARITY_RATES.U+RARITY_RATES.R;for(const r of ['N','U','R']){acc+=RARITY_RATES[r]/sum;if(t<acc)return r}return 'R'}
const pickOne=a=>a[Math.floor(Math.random()*a.length)];
// 主神枠の形態の出やすさ（%）。引いたR・SRはコレクション専用（対戦は常にN形態から）
const HERO_FORM_RATES={N:80,R:15,SR:5},FORM_STAGE={N:0,R:1,SR:2};
function rollForm(t){let acc=0;for(const f of ['N','R','SR']){acc+=HERO_FORM_RATES[f]/100;if(t<acc)return f}return 'SR'}
const heroForm=x=>x[1]==='R'||x[1]==='SR'?x[1]:'N';   // 以前の '主神' はN形態
const ownForm=(id,f)=>save.cards.some(x=>x[0]===id&&heroForm(x)===f);
function rollPack(){let pool=[...SET_ALL.allies,...SET_ALL.spells],out=[[pickOne(SET_ALL.heroes),rollForm(Math.random())]];
 for(let i=0;i<4;i++){let r=rollRank(Math.random()),c=pool.filter(k=>cardRarity(k)===r);if(!c.length)c=pool;let k=pickOne(c);out.push([k,cardRarity(k)])}
 for(let i=out.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out}
const REWARD={win:{tickets:1,wins:1},lose:{shards:1},firstTickets:3};
// 実験版：全カードを2枚ずつ（主神は1枚）持った状態から始める。足りない分だけ足す（セーブの形は同じ）
const EXPERIMENT_ALL_CARDS=(typeof isAdmin==='function'&&isAdmin());    // 管理者モードだけ全カード所持
if(EXPERIMENT_ALL_CARDS){let add=0;for(const id of SET_ALL.cards){let need=SET_ALL.heroes.includes(id)?1:2,have=SET_ALL.heroes.includes(id)?(ownForm(id,'N')?1:0):save.cards.filter(x=>x[0]===id).length;for(;have<need;have++){save.cards.push([id,SET_ALL.heroes.includes(id)?'N':cardRarity(id)]);add++}}if(add)persist()}
if(typeof save.tickets!=='number'){save.tickets=REWARD.firstTickets;persist()}   // 初回起動・チケット未保存のデータは3枚から
if(typeof save.shards!=='number')save.shards=0;
if(typeof save.wins!=='number')save.wins=0;
const packsLeft=()=>UNLIMITED_PACKS?Infinity:save.tickets,packLabel=()=>UNLIMITED_PACKS?'∞':save.tickets;
let lastReward=null;
function grantReward(won){if(window.__storyBattle||window.__tutorial)return {won,story:true};let r=won?REWARD.win:REWARD.lose;for(const k in r)save[k]=(save[k]||0)+r[k];persist();return {won,...r}}
const TICKET='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M9 8v8" stroke="currentColor" stroke-width="1.4" stroke-dasharray="2 2"/></svg>';
const SHARD='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l6 8-6 12-6-12z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M6 10h12M12 2v20" stroke="currentColor" stroke-width="1" opacity=".6"/></svg>';
const CROWN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18h18l1-11-5 4-5-7-5 7-5-4z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>';
// ---- ホーム（2026-11-28）の線画アイコン ----
const TORII='<svg class="ic" viewBox="0 0 32 28" aria-hidden="true"><path d="M2 4.5c5 1.6 23 1.6 28 0M5 9.5h22M9 6v20M23 6v20M16 9.5v-4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
const IC_BOOK='<svg class="ic" viewBox="0 0 32 28" aria-hidden="true"><path d="M16 7c-3-2.2-7.5-2.6-12-1.6v17c4.5-1 9-.6 12 1.6 3-2.2 7.5-2.6 12-1.6v-17C23.5 4.4 19 4.8 16 7zM16 7v17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
const IC_CARDS='<svg class="ic" viewBox="0 0 32 28" aria-hidden="true"><rect x="12" y="4" width="13" height="19" rx="2" transform="rotate(10 18 13)" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="6" y="5" width="13" height="19" rx="2" transform="rotate(-8 12 14)" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
const IC_GEAR='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8z" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M10.3 2.8h3.4l.5 2.6 1.6.9 2.5-.9 1.7 2.9-2 1.8v1.8l2 1.8-1.7 2.9-2.5-.9-1.6.9-.5 2.6h-3.4l-.5-2.6-1.6-.9-2.5.9-1.7-2.9 2-1.8v-1.8l-2-1.8 1.7-2.9 2.5.9 1.6-.9z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>';
const IC_HELP='<svg class="ic" viewBox="0 0 32 28" aria-hidden="true"><circle cx="16" cy="14" r="11" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12.4 11.2c.4-2.2 2-3.4 3.9-3.4 2.2 0 3.8 1.4 3.8 3.3 0 2.6-3.6 2.8-3.6 5.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="16.5" cy="20.4" r="1.2" fill="currentColor"/></svg>';
const IC_PACK='<svg class="ic" viewBox="0 0 32 28" aria-hidden="true"><path d="M8 4.5l16-1.8 1.4 21-16 1.8z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.6 8l16-1.8M10 21.8l16-1.8" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="17" cy="14" r="3.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M17 10.4c1.6 1 1.6 2.6 0 3.6s-1.6 2.6 0 3.6" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>';
function wallet(){return '<div class="wallet"><span class="w-tk">'+TICKET+'<small>チケット</small><b>'+packLabel()+'</b></span><span class="w-sh">'+SHARD+'<small>神の欠片</small><b>'+save.shards+'</b></span><span class="w-wn">'+CROWN+'<small>通算勝利</small><b>'+save.wins+'</b></span></div>'}
// 対戦終了画面：勝敗ともらった報酬
const RS_COL={'天象':'#a98bff','大地':'#6fd07a','烈火':'#ff7a45','奔流':'#4cc0ff','神秘':'#cf74ff'};
function resultScreen(){if(window.__storyBattle&&typeof storyResult==='function'){storyResult();return}if(window.__tutorial){tutorialResult();return}tag.textContent='';let r=lastReward||{won:ending==='勝利'},won=ending==='勝利';
 // 自分の主神の、いまの姿の絵を大きく出す
 let src=(gcard(p.id,typeof routeStage==='function'?routeStage(p):p.stage,null,'').match(/src="([^"]+)"/)||[])[1]||'',col=RS_COL[GOD_CARDS[p.id].type]||'#f1d98f',again=window.__rsSeen===p;window.__rsSeen=p;
 let why=won?'':r.surrender?'降参しました。':'主神を倒されました。';
 app.innerHTML='<div class="scene resultscreen ux '+(won?'win':'lose')+(again?' still':'')+'" style="--el:'+col+'">'
 +'<div class="rs-hero" aria-hidden="true"><div class="rs-cut"><img src="'+src+'" alt=""><i></i></div></div>'
 +'<div class="rs-in"><div class="rs-head"><p class="rs-sub">'+names[p.id]+'<i>対</i>'+names[c.id]+'</p><h2 class="rs-title">'+(won?'勝利':'敗北')+'</h2></div><p class="rs-why">'+why+'</p>'
 +'<div class="rs-reward" aria-label="報酬">'+(won?'<span class="rw">'+TICKET+'<b>+'+(r.tickets||0)+'</b>パックチケット</span><span class="rw">'+CROWN+'<b>+'+(r.wins||0)+'</b>通算 '+save.wins+'勝</span>':(r.surrender?'<small>降参のため報酬はありません</small>':'<span class="rw">'+SHARD+'<b>+'+(r.shards||0)+'</b>神の欠片</span>'))+'</div>'
 +'<div class="res-actions"><button class="ux-main" onclick="start('+p.id+')">もう一度戦う</button>'+(packsLeft()?'<button class="ux-sub" onclick="pack()"><b class="t">パック<span>を開ける</span></b>'+(UNLIMITED_PACKS?'':'<em>'+save.tickets+'</em>')+'</button>':'')
 +'<button class="ux-sub" onclick="home()">ホーム</button></div></div></div>';
 if(!again&&!r.surrender)setTimeout(()=>{if(window.__rsSeen===p&&document.querySelector('.resultscreen.ux'))sfx(won?'bless':'place',.6)},900)}
function resetCollection(){if(!document.getElementById('rsok')){let b=document.getElementById('rsbtn');if(b){b.outerHTML='<span class="rs-ask">図鑑を空にしますか？ <button class="btn-navy" id="rsok" onclick="resetCollection()">空にする</button> <button class="btn-navy" onclick="album()">やめる</button></span>'}return}save.cards=[];save.pending=[];persist();album()}
const SET1=SET_ALL;
let chooseOpen=false,lastPack=[],zoom=null;

const isGod=id=>typeof id==='number';
function cardNo(id){let i=SET1.cards.indexOf(id);return i<0?'':'雷鳴-'+String(i+1).padStart(3,'0')}
function cardArt(id,r){return isGod(id)?(id===2&&r==='SR'&&portraits[12]?portraits[12]:portraits[id]):art(id)}
function cardName(id){return isGod(id)?titles[id]+' '+names[id]:spellName(id)}
function cardText(id){if(GOD_CARDS[id])return stageText(id,0);let t=CARD_TABLE[id]||{},full=cardFull(id),e=EXP_CARDS[id],g=isGod(id)?allyStats(id):e&&e.kind==='ally'?[e.atk,e.hp]:null;
 return (g?'攻撃力'+g[0]+' / 体力'+g[1]+'。':'')+full+(t.later?'<br><small>（今の対戦デッキにはまだ入っていません）</small>':'')}
const BOLT='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 1 4 14h7l-2 9 11-14h-7z" fill="currentColor"/></svg>';

// カード（開封・図鑑共通）。レア度で枠が変わる：N通常／U銀／R金箔／SR虹箔
function card(x,cls=''){let id=x[0],hero=GOD_CARDS[id]&&SET_ALL.heroes.includes(id);return '<span class="cardbox '+cls+'">'+ucard(id,hero?{stage:FORM_STAGE[heroForm(x)]}:{rank:cardRarity(id)})+'</span>'}

// ---- ホーム ----
// 画面の共通部品（色とボタンは ui.css）
const IC_LOCK='<svg class="u-lock" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>';
function navBar(cur,cls){let b=(k,fn,ic,t,x)=>'<button'+(k===cur?' class="on" aria-current="page"':'')+' onclick="'+fn+'">'+ic+'<span>'+t+'</span>'+(x||'')+'</button>';
 return '<nav class="'+(cls||'u-nav')+'" aria-label="メニュー">'+b('home','home()',TORII,'ホーム')+b('pack','pack()',IC_PACK,'パック',save.pending.length?'<em>開封中</em>':packsLeft()?'<em>'+packLabel()+'</em>':'')+b('deck','deckEdit()',IC_CARDS,'デッキ')+b('album','album()',IC_BOOK,'図鑑')+'</nav>'}
// 詳細の文：能力ごとに段を分ける
function abLines(t){return String(t).split(/(?<=。)(?=(?:[^。：、]{1,9}(?:（神力\d）)?：|自分のターン開始時|自分の幻影が))/).map(x=>'<span class="ab">'+x+'</span>').join('')}
function statLine(a,h){return '<p class="gd-stat"><span>'+ICON_SWORD+'<small>攻撃力</small>'+a+'</span><span>'+ICON_HEART+'<small>体力</small>'+h+'</span></p>'}
function home(){if(save.starterPending){starter();return}tag.textContent='';chooseOpen=false;zoom=null;
 app.innerHTML='<div class="scene home home4">'
 // 1. ヘッダー：チケット・神の欠片・設定だけの細い1段
 +'<header class="h4-head"><button class="h4-pill" onclick="pack()" aria-label="チケット '+packLabel()+'枚　パック開封へ">'+TICKET+'<b>'+packLabel()+'</b></button><button class="h4-pill sh" onclick="shardShop()" aria-label="神の欠片 '+save.shards+'個　交換所へ">'+SHARD+'<b>'+save.shards+'</b></button>'
 +'<button class="h4-gear" onclick="settingsOpen()" aria-label="設定・遊び方">'+IC_GEAR+'</button></header>'
 // 2. メインビジュアル（5人の集合絵。ロゴは絵に含まれている）
 +'<div class="h4-visual" id="h4visual"><img class="h4-art" id="h4art" src="art/home-hero-sq.webp" alt="神々の一手　5人の神子"></div>'
 // 3. メイン操作
 +'<div class="h4-main">'
 +'<button class="h4-duel" onclick="playMenu()"><b>対戦する</b><svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'
 +'<div class="h4-two"><button onclick="storyMenu()">'+IC_BOOK+'<span>ストーリー</span></button></div>'
 +(warning?'<small class="warn">'+warning+'</small>':'')+'</div>'
 // 4. 下部ナビ（選択中＝金色の下線。パック開封のバッジは今までと同じ条件）
 +navBar('home','h4-nav')
+'<div class="choose" id="choose" hidden><div class="ch-in"><h2>使う主神を選ぶ</h2>'+(typeof deckValid==='function'&&deckValid(save.deck)?'<button class="ch-my" onclick="window.__myDeckNext=true;start('+save.deck.hero+')"><b>マイデッキで対戦</b><small>'+GOD_CARDS[save.deck.hero].type+' '+GOD_CARDS[save.deck.hero].name+'・'+save.deck.cards.length+'枚</small></button><p class="ch-or">または、標準デッキで</p>':'')+'<div class="ch-list five">'
 +HERO_IDS.map(i=>[i,GOD_CARDS[i].type,stageOf(i,0).name+'（攻'+stageOf(i,0).atk+' / 体'+stageOf(i,0).hp+'）']).map(([i,t,h])=>'<button class="ch-god" onclick="start('+i+')">'+gcard(i,0,null,'mini')+'<span><small>'+t+'</small><em>'+({2:'雷撃で敵を撃つ',5:'芽吹きで味方を癒す',0:'火の拳で押し切る',3:'すぐ攻めに出られる',10:'冥火で敵を弱める'})[i]+'</em></span></button>').join('')
 +'</div><button class="btn-navy" onclick="chooseGod(false)">もどる</button></div></div></div>'}
function chooseGodFromPack(){home();chooseGod()}
function chooseGod(open=true){let c=document.getElementById('choose');if(c){c.hidden=!open;if(open)requestAnimationFrame(()=>fitCards(c))}}

// ---- パック開封 ----
const TOMOE='<path d="M0,-40 A40,40 0 0 1 39.4,6.9 Q26,-10 0,-9 A15.5,15.5 0 0 1 0,-40 Z"/>';
function packArt(){return '<svg class="pk-art" viewBox="0 0 300 440" aria-hidden="true"><defs>'
 +'<linearGradient id="pkg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2b8"/><stop offset=".35" stop-color="#e2b54a"/><stop offset=".6" stop-color="#9c6a1c"/><stop offset="1" stop-color="#f3d27a"/></linearGradient></defs>'
 +'<g fill="none" stroke="url(#pkg)" stroke-width="2.4" stroke-linecap="round" opacity=".95">'
 +'<path d="M28 70c10-18 34-16 38 0 6-14 30-12 30 6 12-6 26 4 18 16H34c-14 0-16-16-6-22z"/><path d="M40 80c8 0 10-8 4-10M70 78c6-6 14-4 14 2"/>'
 +'<path d="M206 118c8-14 28-12 30 2 8-8 24-4 22 10 10 0 14 14 2 18h-48c-12 0-14-24-6-30z"/><path d="M220 126c6 0 8-6 2-8"/>'
 +'<path d="M20 360c20-10 40-6 54 4 18-14 44-14 62 0"/><path d="M180 368c18-14 46-14 70 2 12-6 24-6 32 0"/></g>'
 +'<g fill="url(#pkg)"><path d="M150 24 132 62h12l-10 30 26-40h-13l11-28z"/><path d="M262 214l-18 30h10l-8 24 22-32h-11l9-22z" opacity=".9"/><path d="M36 236l-14 22h8l-6 18 18-26h-9l7-14z" opacity=".85"/></g>'
 +'<g transform="translate(150 196)"><circle r="76" fill="#1b1648" stroke="url(#pkg)" stroke-width="7"/><circle r="64" fill="none" stroke="url(#pkg)" stroke-width="1.5"/>'
 +Array.from({length:20},(_,i)=>{let a=i/20*Math.PI*2;return '<circle cx="'+(70*Math.cos(a)).toFixed(1)+'" cy="'+(70*Math.sin(a)).toFixed(1)+'" r="3" fill="url(#pkg)"/>'}).join('')
 +'<g fill="url(#pkg)" transform="scale(1.15)">'+[0,120,240].map(r=>'<g transform="rotate('+r+')">'+TOMOE+'</g>').join('')+'</g></g>'
 +'<g fill="none" stroke="url(#pkg)" stroke-width="1.5"><path d="M60 318h50M190 318h50"/><path d="M150 334l6 5-6 5-6-5z" fill="url(#pkg)"/></g>'
 +'<g transform="translate(0 392)" fill="url(#pkg)">'
 +'<g transform="translate(62 0) scale(.22)">'+[0,120,240].map(r=>'<g transform="rotate('+r+')">'+TOMOE+'</g>').join('')+'</g>'
 +'<path transform="translate(106 0)" d="M-14 2c2-8 12-8 14-2 4-6 14-4 12 4h-26z"/>'
 +'<path transform="translate(150 0)" d="M3-14-7 2h6l-3 12 11-16h-6l4-12z"/>'
 +'<g transform="translate(194 0)">'+Array.from({length:12},(_,i)=>'<ellipse rx="3" ry="9" transform="rotate('+i*30+') translate(0 -7)"/>').join('')+'<circle r="4" fill="#1b1648"/></g>'
 +'<path transform="translate(238 0)" d="M0-14c6 6 10 12 0 24-10-12-6-18 0-24zM-12-4c6 0 10 6 12 14-8 0-12-6-12-14zM12-4c-6 0-10 6-12 14 8 0 12-6 12-14z"/></g></svg>'}
function pack(){tag.textContent='';zoom=null;if(save.pending.length){revealStep();return}
 let n=packsLeft();
 app.innerHTML='<div class="scene packscreen"><div class="sc-bg dim"></div><div class="sc-frame"></div>'
 +'<header class="sc-head"><button class="btn-back" onclick="home()">‹ ホーム</button><b>パック</b><span class="pk-count" aria-label="チケット">'+TICKET+'<em id="tkn">'+packLabel()+'</em></span></header>'
 +'<div class="pk-stage"><button class="tpack'+(n?'':' empty')+'" id="wrapper" aria-label="雷鳴の社のパック。上のギザギザを横になぞるか、タップして開封" '+(n?'':'disabled')+'>'
 +'<span class="p3d-tilt"><span class="crimp top"><img src="art/pack3d-top.webp?v=2" alt="" draggable="false"><i class="cut"></i></span><span class="pk-body"><img src="art/pack3d-body.webp?v=2" alt="" draggable="false"><span class="p3d-holo"></span><span class="p3d-glare"></span></span></span></button></div>'
 +'<p class="pk-hint">'+(n?'上を横になぞるか、タップして開封':'チケットがありません。チケットは対戦に勝つともらえます')+'</p>'+(n?'':'<button class="btn-gold-s" onclick="chooseGodFromPack()">対戦する</button>')
 +'<details class="pk-odds"><summary>出やすさを見る</summary><div>1パック5枚入り。主神が必ず1枚入ります。<table><tr><th>主神</th><td>N '+HERO_FORM_RATES.N+'%</td><td>R '+HERO_FORM_RATES.R+'%</td><td>SR '+HERO_FORM_RATES.SR+'%</td></tr><tr><th>ほか4枚</th><td>N '+RARITY_RATES.N+'%</td><td>U '+RARITY_RATES.U+'%</td><td>R '+RARITY_RATES.R+'%</td></tr></table><p>全'+SET_ALL.cards.length+'種（主神'+SET_ALL.heroes.length+'・しもべ'+SET_ALL.allies.length+'・呪文'+SET_ALL.spells.length+'）。同じ形態の主神は、2枚目から神の欠片5個になります。</p>'+(UNLIMITED_PACKS?'<span class="test-tag">実験中：パック無制限</span>':'')+'</div></details>'+navBar('pack')+'</div>';
 if(!n)return;
 let w=document.getElementById('wrapper'),x0=null,done=false,cut=w.querySelector('.cut');
 p3dTilt(w);
 let open=()=>{if(done)return;done=true;navigator.vibrate?.(25);if(!UNLIMITED_PACKS){save.tickets--;let t=document.getElementById('tkn');if(t){t.textContent=save.tickets;t.animate([{transform:'scale(1.8)',color:'#ff9c7a'},{transform:'none'}],{duration:600})}}
  save.pending=rollPack();
  lastPack=[];persist();w.classList.add('torn');setTimeout(revealStep,calm()?0:900)};
 w.onpointerdown=e=>{let r=w.getBoundingClientRect();if(e.clientY-r.top<r.height*.22){x0=e.clientX;w.setPointerCapture(e.pointerId)}};
 w.onpointermove=e=>{if(x0==null||done)return;let r=w.getBoundingClientRect(),k=Math.min(1,Math.abs(e.clientX-x0)/(r.width*.6));cut.style.width=k*100+'%';if(k>=1)open()};
 w.onpointerup=()=>{if(!done&&x0!=null&&parseFloat(cut.style.width||0)<8)open();x0=null;if(!done)cut.style.width='0'};
 w.onclick=()=>{if(x0==null)open()}}

// 1枚ずつ公開：裏 → めくれる（Rは金、SRは虹の前触れ）。タップか上スワイプで次へ
function revealStep(){let x=save.pending[0];if(!x){packResult();return}
 let idx=5-save.pending.length+1,id=x[0],r=isGod(id)&&HERO_IDS.includes(id)?(heroForm(x)==='SR'?'SR':'主神'):cardRarity(id);
 // 裏面の時点ではレアリティを匂わせない（光・震え・待ち時間はどのカードも同じ）
 app.innerHTML='<div class="scene revealscreen"><div class="sc-bg dim"></div><div class="sc-frame"></div>'
 +'<header class="sc-head"><span></span><b>雷鳴の社　'+idx+' / 5</b><span></span></header>'
 +'<div class="rv-stage"><i class="rv-aura"></i><div class="flipper"><div class="face back"><span class="cb-emblem"><svg viewBox="-60 -60 120 120"><g fill="#e8c060">'+[0,120,240].map(r=>'<g transform="rotate('+r+')">'+TOMOE+'</g>').join('')+'</g></svg></span></div><div class="face front">'+card(x)+'</div></div></div>'
 +'<p class="rv-tip" id="rvtip"></p><button class="btn-more" onclick="'+(GOD_CARDS[id]&&SET_ALL.heroes.includes(id)?'godDetail('+id+','+FORM_STAGE[heroForm(x)]+')':'cardInfo('+(typeof id==='number'?id:'\''+id+'\'')+')')+'">くわしく・用語</button>'
 +'<button class="btn-gold-s" id="next">'+(save.pending.length===1?'結果を見る':'次のカードへ')+'</button></div>';
 let st=app.querySelector('.rv-stage'),y=null;
 st.dataset.r=r;
 setTimeout(()=>flipCard(st),calm()?0:420);
 document.getElementById('next').onclick=take;
 st.onpointerdown=e=>{y=e.clientY;st.setPointerCapture(e.pointerId)};st.onpointerup=e=>{if(y!=null&&y-e.clientY>50)take();else if(y!=null)flipCard(st);y=null}}
// 表になった後だけ、主神は金枠＋「主神あらわる！」、Rは金枠まで
function afterFlip(st){let r=st.dataset.r,tip=document.getElementById('rvtip');
 let x=save.pending[0]||[],dup=x.length&&GOD_CARDS[x[0]]&&SET_ALL.heroes.includes(x[0])&&ownForm(x[0],heroForm(x)),conv=dup?'<br><small class="convtxt">この形態は所持済み → 神の欠片×5に変換</small>':'';
 if(r==='SR'){st.classList.add('hero','sr');if(tip)tip.innerHTML='<b class="srtxt">スーパーレア！</b>'+conv;sfx('summon')}
 else if(r==='主神'){st.classList.add('hero');if(tip)tip.innerHTML='<b class="herotxt">主神あらわる！</b>'+(heroForm(x)==='R'?'<small class="formtxt">R形態</small>':'')+conv;sfx('summon')}
 else{if(r==='R')st.classList.add('r');if(tip)tip.textContent=RANK_NAME(r)}}
// めくる：90度まで回して裏→表に差し替え、残り90度を戻す（端末を問わず確実に表が出る）
async function flipCard(st){if(st.classList.contains('flip'))return;st.classList.add('flip');let f=st.querySelector('.flipper'),bk=st.querySelector('.face.back'),fr=st.querySelector('.face.front');
 if(!calm())await f.animate([{transform:'perspective(1100px) rotateY(0)'},{transform:'perspective(1100px) rotateY(90deg)'}],{duration:220,easing:'ease-in',fill:'forwards'}).finished;
 bk.style.visibility='hidden';fr.style.visibility='visible';afterFlip(st);
 if(!calm())await f.animate([{transform:'perspective(1100px) rotateY(-90deg) scale(1.04)'},{transform:'perspective(1100px) rotateY(0) scale(1)'}],{duration:320,easing:'cubic-bezier(.2,.8,.3,1.2)',fill:'forwards'}).finished}
function RANK_NAME(r){return {N:'ノーマル',U:'アンコモン',R:'レア','主神':'主神'}[r]||r}
function take(){if(!save.pending.length)return;let x=save.pending.shift(),hero=GOD_CARDS[x[0]]&&SET_ALL.heroes.includes(x[0]),isNew=hero?!ownForm(x[0],heroForm(x)):!save.cards.some(c=>c[0]===x[0]);
 if(hero&&!isNew){save.shards=(save.shards||0)+5;lastPack.push([x,false,true])}else{save.cards.push(x);lastPack.push([x,isNew])}persist();if(save.pending.length)revealStep();else packResult()}
function packResult(){
 app.innerHTML='<div class="scene revealscreen"><div class="sc-bg dim"></div><div class="sc-frame"></div>'
 +'<header class="sc-head"><span></span><b>今回のパック</b><span></span></header>'
 +'<div class="res-grid">'+(lastPack.length?lastPack:save.cards.slice(-5).map(x=>[x,false])).map(([x,n,sh])=>'<button class="res-cell" onclick="'+(GOD_CARDS[x[0]]&&SET_ALL.heroes.includes(x[0])?'godDetail('+x[0]+','+FORM_STAGE[heroForm(x)]+')':'cardInfo('+(typeof x[0]==='number'?x[0]:'\''+x[0]+'\'')+')')+'">'+card(x,'mini')+(n?'<i class="new">NEW</i>':'')+(sh?'<i class="shardconv">欠片+5</i>':'')+'</button>').join('')+'</div>'
 +'<div class="res-actions">'+(packsLeft()?'<button class="btn-gold-s" onclick="pack()">もう1パック'+(UNLIMITED_PACKS?'':'（チケット'+packLabel()+'枚）')+'</button>':'')
 +(packsLeft()?'':'<p class="pk-hint">チケットがなくなりました。チケットは対戦に勝つともらえます</p>')+'<button class="btn-navy" onclick="album()">図鑑で見る</button><button class="btn-navy" onclick="home()">ホーム</button></div></div>'}

// ---- 図鑑 ----
let alColor='all',alSort='no';
function alList(list){let L=list.filter(id=>alColor==='all'||(alColor==='none'?!colorOf(id):colorOf(id)===alColor)),rk={N:0,U:1,R:2},ci=id=>{let i=COLORS.indexOf(colorOf(id));return i<0?9:i};
 if(alSort==='cost')L=[...L].sort((a,b)=>cardCost(a)-cardCost(b));else if(alSort==='rare')L=[...L].sort((a,b)=>(rk[cardRarity(b)]||0)-(rk[cardRarity(a)]||0));else if(alSort==='color')L=[...L].sort((a,b)=>ci(a)-ci(b));return L}
function alSet(k,v){let y=document.querySelector('.al-scroll')?.scrollTop||0;if(k==='c')alColor=v;else alSort=v;album();let sc=document.querySelector('.al-scroll');if(sc)sc.scrollTop=y}
function alControls(){return '<div class="al-ctl"><div class="al-tabs" role="group" aria-label="色で絞り込み">'+[['all','すべて','<i>全</i>','']].concat(EMBLEMS.map(e=>[e.t,e.t,'<img src="art/emblem_'+e.a+'.webp?v=1" alt="">',e.c])).map(([v,l,ic,c])=>'<button class="'+(alColor===v?'on':'')+'"'+(c?' style="--ec:'+c+'"':'')+' aria-pressed="'+(alColor===v)+'" onclick="alSet(\'c\',\''+v+'\')">'+ic+l+'</button>').join('')+'</div></div>'}
function alSorter(){return '<label class="al-sort">並べ替え <select onchange="alSet(\'s\',this.value)">'+[['no','番号順'],['color','色順'],['cost','コスト順'],['rare','レア度順']].map(([v,l])=>'<option value="'+v+'"'+(alSort===v?' selected':'')+'>'+l+'</option>').join('')+'</select></label>'}
function album(){tag.textContent='';
 let cnt=id=>save.cards.filter(c=>c[0]===id).length,gotGods=HERO_IDS.filter(id=>cnt(id)).length,gotForms=HERO_IDS.reduce((a,i)=>a+['N','R','SR'].filter(f=>ownForm(i,f)).length,0),
  mates=[...SET_ALL.allies,...SET_ALL.spells],gotMates=mates.filter(id=>cnt(id)).length,
  cell=id=>{let n=cnt(id),q=JSON.stringify(id).replace(/"/g,"'");return n
   ?'<button class="al-cell" onclick="zoomCard('+q+')"><span class="al-ruby">'+(readingOf(nameOfCard(id))||'&nbsp;')+'</span>'+card([id],'mini')+'<span class="al-meta"><i class="rr r-'+cardRarity(id)+'">'+cardRarity(id)+'</i>'+colorChip(id)+'<em>×'+n+'</em></span></button>'
   :'<div class="al-cell none"><div class="tcard mini unknown"><div class="tc-in"><span>'+cardNo(id)+'</span><b>？</b><small>未入手</small></div></div><span class="al-meta">'+colorChip(id)+'<em>×0</em></span></div>'};
 app.innerHTML='<div class="scene albumscreen"><div class="sc-bg dim"></div><div class="sc-frame"></div>'
 +'<header class="sc-head"><button class="btn-back" onclick="home()">‹ ホーム</button><b>図鑑</b><span></span></header>'
 +'<div class="al-scroll">'+alControls()+'<h2 class="al-set">主神<span>'+HERO_IDS.filter(i=>alColor==='all'||GOD_CARDS[i].type===alColor).reduce((a,i)=>a+['N','R','SR'].filter(f=>ownForm(i,f)).length,0)+' / '+HERO_IDS.filter(i=>alColor==='all'||GOD_CARDS[i].type===alColor).length*3+' 形態</span></h2><div class="al-gods">'
 +EMBLEMS.filter(e=>alColor==='all'||alColor===e.t).flatMap(e=>emGods(e.t).map(i=>[i,e])).map(([i,e])=>{let k=['N','R','SR'].filter(f=>ownForm(i,f)).length;return '<p class="al-godrow" data-g="'+i+'" style="--ec:'+e.c+'"><span class="tp">'+e.t+'</span>'+GOD_CARDS[i].name+'<em>'+k+' / 3</em></p>'
  +['N','R','SR'].map((f,st)=>{let own=ownForm(i,f);return '<button class="'+(own?'':'locked')+'" aria-label="'+stageOf(i,st).name+(own?'':'　未入手')+'" onclick="godDetail('+i+','+st+')">'+gcard(i,st,null,'mini')+'<span>'+(own?f:f+'　未入手')+'</span></button>'}).join('')}).join('')+'</div>'
 +'<h2 class="al-set"><small>雷鳴の社</small>しもべ<span>'+alList(SET_ALL.allies).filter(id=>cnt(id)).length+' / '+alList(SET_ALL.allies).length+' 種</span></h2>'+alSorter()+'<div class="al-grid" style="margin-top:12px">'+(alList(SET_ALL.allies).map(cell).join('')||'<p class="al-empty">この色のしもべはいません</p>')+'</div>'
 +'<h2 class="al-set"><small>雷鳴の社</small>呪文<span>'+alList(SET_ALL.spells).filter(id=>cnt(id)).length+' / '+alList(SET_ALL.spells).length+' 種</span></h2><div class="al-grid">'+(alList(SET_ALL.spells).map(cell).join('')||'<p class="al-empty">この色の呪文はありません</p>')+'</div>'
 +'<p class="al-foot">'+(UNLIMITED_PACKS?'<span class="test-tag">実証実験版</span>　'+save.cards.length+'枚所持　<button class="btn-back" id="rsbtn" onclick="resetCollection()">図鑑をリセット</button><br>':'')+'カードをタップすると大きく見られます。</p></div>'+navBar('album')
 +(zoom?zoomHtml():'')+'</div>'}
function zoomCard(id){zoom={id};let sc=document.querySelector('.albumscreen');if(sc){sc.querySelectorAll('.al-zoom').forEach(x=>x.remove());sc.insertAdjacentHTML('beforeend',zoomHtml());return}album()}
// 図鑑の拡大を閉じる：図鑑全体を描き直さず、拡大だけ外す（見た目は同じ）
function closeZoom(){zoom=null;let z=document.querySelectorAll('.albumscreen .al-zoom');if(z.length){z.forEach(x=>x.remove());return}album()}
function zoomHtml(){let {id}=zoom,r=cardRarity(id);
 return '<div class="al-zoom" onclick="if(event.target===this){closeZoom()}">'+card([id],'big')+'<p class="zt"><b>'+cardName(id)+'</b>　<i class="rr r-'+r+'">'+RANK_NAME(r)+'</i>　'+colorChip(id)+(GOD_CARDS[id]?'':'<small class="zcost">コスト'+cardCost(id)+'</small>')+'<br>'+cardText(id)+'</p>'+termList(cardText(id)+(isGod(id)&&!GOD_CARDS[id]?'しもべ':''))
 +'<button class="btn-navy" onclick="closeZoom()">閉じる</button></div>'}
// メインビジュアルの収まり（2026-11-28 正方形の絵）：5人とロゴが入る範囲（絵の x245〜1005・y230〜1090）を、表示エリアいっぱいに拡大する。
// 横は5人の幅に合わせ、縦が足りない端末では5人とロゴが入るところまでにとどめる。ロゴの下端は「通算勝利」のすぐ上。絵はエリアを全面で覆う
function fitHomeArt(){let box=document.getElementById('h4visual'),img=document.getElementById('h4art');if(!box||!img)return;
 let W=box.clientWidth,H=box.clientHeight,N=1254,L=245,R=1005,T=230,B=1090,GAP=30;if(!W||!H)return;
 let s=Math.min(W/(R-L),(H-GAP)/(B-T));s=Math.max(s,W/N,H/N);
 let w=N*s,x=W/2-(L+R)/2*s,y=H-GAP-B*s;
 x=Math.min(0,Math.max(W-w,x));y=Math.min(0,Math.max(H-w,y));
 img.style.cssText='left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+w+'px'}
window.addEventListener('resize',()=>requestAnimationFrame(fitHomeArt));
{const h0=home;home=function(){let r=h0.apply(this,arguments);let img=document.getElementById('h4art');if(img){if(img.complete)fitHomeArt();else img.addEventListener('load',fitHomeArt,{once:true});requestAnimationFrame(fitHomeArt)}return r}}
// 最初のホームは、全部のファイルを読み終えてから index.html の最後で1回だけ描く（途中で描くと、あとから足すボタンが出ない）
app.innerHTML='<div class="boot"><b>神々の一手</b><small>読み込み中…</small></div>';

// ---- 遊び方・用語集（ホームの「遊び方」ボタンから） ----
function howto(){tag.textContent='';
 const sec=(h,body,open)=>'<details class="ht-sec"'+(open?' open':'')+'><summary>'+h+'</summary><div>'+body+'</div></details>',
  win=(ic,t)=>'<li><i>'+ic+'</i><span>'+t+'</span></li>',IC_SHR='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3 3 8v2h18V8zM5 11h2.4v6H5zm5.8 0h2.4v6h-2.4zm5.8 0H19v6h-2.4zM3 18.5h18V21H3z"/></svg>';
 app.innerHTML='<div class="scene howto"><div class="sc-bg dim"></div><div class="sc-frame"></div>'
 +'<header class="sc-head"><button class="btn-back" onclick="home()">‹ ホーム</button><b>遊び方</b><span></span></header><div class="ht-body">'
 +'<button class="btn-gold-s ht-tut" onclick="tutorialStart()">チュートリアルをはじめる</button>'+sec('勝ち方','<ol class="ht-win">'+win(IC_SHR,'<b>相手の神殿を3つ割る。</b>相手のしもべが場にいる間は、先にしもべを倒します。')+win(ICON_SWORD,'<b>相手のしもべを全滅させる。</b>神殿がなくなると、主神を守るのはしもべだけです。')+win(ICON_HEART,'<b>相手の主神の体力を0にする。</b>ここまで来たら勝ちです（最終決戦）。')+'</ol>',true)
 +sec('神殿と主神','<p>すり抜けを持つカードは、神殿を無視して主神を攻撃できます（相手のしもべが残っていると攻撃できません）。</p><p><b>破殿解放</b>：神殿が割れたとき、そのカードをコストなしで使えます（破殿解放）。使わなければ手札に加わります。主神の身代わりで割れたときも同じ。</p><p><b>主神は倒れない。倒れる代わりに神殿が1枚割れる</b>（主神は最大体力まで回復する。神殿が0枚のときに倒れると負け）。</p>')
 +sec('神力','<p>カードを使うためのポイント。どのカードもコストぶんの神力を払って使う。</p><ul><li>手札を毎ターン1枚まで「神力に置く」と、神力の最大値が1増える。</li><li>自分のターンの始めに、最大値まで回復する。</li><li>最大値（<b>供給量</b>）は「神力に置く」と主神コダマの技で増える。しもべや呪文の「神力を回復」は、使った神力を最大値まで戻す（最大値は増えない）。</li></ul>')
 +sec('効果の名前','<p>カードの金色の言葉は、効果の名前です。これだけ覚えれば、ほとんどのカードが読めます。</p>'+kwList(KEYWORDS.map(k=>k[0]).join('')))
 +sec('ターンの流れ','<ol><li>ターン開始：神力が回復し、山札から1枚引く。</li><li>手札を1枚まで神力に置ける。</li><li>しもべを召喚したり、呪文を使ったりする。</li><li>自分の神で攻撃する（1体につき1回）。場に出たターンは攻撃できません（速攻を持つカードは例外です）。主神もおたがい1ターン目は攻撃できない。相手のしもべか、中央の相手の神殿をねらう（神殿がなくなったら相手の主神）。神どうしは、おたがいに攻撃力ぶんのダメージを与える。</li><li>「ターン終了」を押すと相手の番。</li></ol>')
 +sec('進化と覚醒','<ul><li><b>進化</b>：主神が通常攻撃を当てるたびに進化ゲージが1増える。自分の神殿が割れたときも、進化ゲージが1増えます。'+ASCEND.evolve.gauge+'たまると、神力'+ASCEND.evolve.cost+'を払って進化できる。</li><li><b>覚醒</b>：進化した主神は、自分の神殿が1枚でも割られたあと（身代わりで割れた場合も含む）、神力'+ASCEND.awaken.cost+'を払って覚醒できる。</li><li>形が変わると攻撃力・体力が上がり、スキルも強くなる。</li><li><b>主神の技</b>（神力を払って使うもの）は、どの主神も<b>1ターンに1回まで</b>。ターン開始時に自動で起きる効果は技ではない。</li><li>先攻の1ターン目だけは、大地の神力を増やす・回復する効果（主神コダマの技を含む）は使えない。</li></ul>')
 +sec('カグラの分岐進化','<p>カグラは進化するとき、<b>神ルート</b>（炎拳解放カグラ）か<b>アスラルート</b>（炎鎖解放アスラ）を選べます。選んだルートは試合中変わりません。</p><ul><li><b>炎鎖解放アスラ（R）</b>：進化したターンに、相手のしもべすべてに3ダメージ。そのターンは反撃のダメージを受けません。</li><li><b>日月修羅神アスラ（SR）</b>の技（神力2・1ターンに1回）は、次のどちらかを選びます。<br>修羅滅天：このターン、相手のしもべを倒すたびにもう1回攻撃できる。<br>金剛不壊：次の相手のターン、受けるダメージを1度だけ0にする。</li></ul>')
 +sec('断末魔','<p><b>断末魔</b>＝そのしもべが<b>墓地に送られたとき</b>に発動する効果。</p><ul><li>戦闘や効果で破壊されたとき、生贄にされたとき、自分の効果で墓地に送ったときに発動する。</li><li>手札に戻ったとき（手札に戻す効果・守護）と、ゲームから取り除かれたときは発動しない。</li></ul>')
 +sec('シールド（軽減）','<p>「<b>次に受けるダメージ−N</b>」を付ける効果（盾の印と数字で表示）。主神としもべに付く（神殿には付かない）。</p><ul><li>次にダメージを受けたとき（攻撃・効果・呪文どれでも）、その分だけ減って<b>消える</b>。受けるまでは、ターンが終わっても残る。</li><li>1体に付けられるシールドは1つだけ。別のシールドが付いたら、大きい方に置き換わる（小さい方では上書きしない）。</li><li>天象のカード（主神ライガ・雲紡ぎのアヤ・霹靂を喰う天狗・嵐呼の雷獣・雨脚の矢・稲光）が付ける。ライガの雷壁は、自分のターン開始時に神力2を払って付ける（神力が2未満なら付けない）。覚醒後の天守は、神力を払わずに付く。</li><li>シールドを持つ味方は、陽神アカツキ・霙神・雨乞い・雲払い・嵐呼の雷獣を強くする。雲間の返照は、自分のシールドを取り除いて2枚引く。</li><li>招雷の「次に受けるダメージを0」も同じく、受けたら消える。</li></ul>')
 +sec('用語集','<dl class="terms">'+TERMS.map(([w,d])=>'<dt>'+w+'</dt><dd>'+d+'</dd>').join('')+'</dl>')
 +'</div></div>'}

// ---- スタート特典：新規セーブのときだけ、好きな主神のSR形態を1種プレゼント ----
function starter(){tag.textContent='';
 app.innerHTML='<div class="scene starter"><div class="sc-bg dim"></div><div class="sc-frame"></div><header class="sc-head"><span></span><b>スタート特典</b><span></span></header>'
 +'<div class="st-body"><p class="st-lead">ようこそ。好きな主神の<b>SR形態</b>を1体えらんでください。<br><small>図鑑に登録されます（対戦はどの主神もN形態から始まります）</small></p>'
 +'<div class="st-list">'+HERO_IDS.map(i=>'<button class="st-god" onclick="starterPick('+i+')">'+gcard(i,2,null,'mini')+'<span><small>'+GOD_CARDS[i].type+'</small>'+stageOf(i,2).name+'</span></button>').join('')+'</div></div></div>'}
function starterPick(i){let o=document.createElement('div');o.className='handzoom confirm';o.setAttribute('role','dialog');
 o.innerHTML='<div class="hz-in"><div class="hz-card">'+gcard(i,2,null,'')+'</div><div class="hz-text"><h3>'+stageOf(i,2).name+'</h3><p class="hz-eff">この主神のSR形態を受け取りますか？</p></div><div class="hz-acts"><button class="hz-btn gold" data-a="ok">受け取る</button><button class="hz-btn ghost" data-a="no">えらびなおす</button></div></div>';
 o.querySelector('.hz-card').style.width='min(52vw,220px)';
 o.onclick=e=>{let b=e.target.closest('button');if(e.target===o||b&&b.dataset.a==='no'){o.remove();return}if(!b)return;o.remove();
  if(!ownForm(i,'SR'))save.cards.push([i,'SR']);delete save.starterPending;persist();
  save.pending=[];lastPack=[];let x=[i,'SR'];
  app.innerHTML='<div class="scene revealscreen"><div class="sc-bg dim"></div><div class="sc-frame"></div><header class="sc-head"><span></span><b>スタート特典</b><span></span></header>'
  +'<div class="rv-stage sr hero flip"><i class="rv-aura"></i><div class="flipper"><div class="face front" style="visibility:visible">'+card(x)+'</div></div></div><p class="rv-tip"><b class="srtxt">スーパーレア！</b><br>'+stageOf(i,2).name+'を受け取りました</p><button class="btn-gold-s" onclick="if(!save.tutorialDone&&typeof epOpen===\'function\')epOpen();else if(!save.tutorialDone&&typeof tutorialStart===\'function\')tutorialStart();else home()">はじめる</button></div>';
  sfx&&sfx('summon')};document.body.appendChild(o)}

// ==== 長押しで詳細（デッキ編成・図鑑）／詳細を閉じても元のスクロール位置に戻る（2026-11-26）====
// タップ＝今までどおり（編成の追加・削除、図鑑の拡大）、長押し0.4秒＝詳細を見るだけ（編成は変わらない）
(function(){let t=null,sx=0,sy=0,fired=false,tgt=null;
 const SEL='.dk-cell,.dk-wc,.dk-hero,.al-cell,.al-gods button';
 function argsOf(el){let m=/\((.*)\)/.exec(el.getAttribute('onclick')||'');if(!m)return null;return m[1].split(',').map(x=>x.trim().replace(/^'(.*)'$/,'$1').replace(/^"(.*)"$/,'$1'))}
 function open(el){let oc=el.getAttribute('onclick')||'',a=argsOf(el);if(!a||a[0]==='')return;
  if(/godDetail|dkHero/.test(oc)){godDetail(+a[0],a[1]!=null&&a[1]!==''?+a[1]:0);return}
  let k=a[0];if(/^\d+$/.test(k))k=+k;cardInfo(k)}
 const stop=()=>{clearTimeout(t);t=null};
 addEventListener('pointerdown',e=>{fired=false;let el=e.target.closest&&e.target.closest(SEL);if(!el||!e.isPrimary){stop();return}tgt=el;sx=e.clientX;sy=e.clientY;stop();
  t=setTimeout(()=>{t=null;fired=true;open(el);try{navigator.vibrate&&navigator.vibrate(12)}catch(_){}} ,400)},true);
 addEventListener('pointermove',e=>{if(t&&Math.hypot(e.clientX-sx,e.clientY-sy)>10)stop()},true);
 addEventListener('pointerup',stop,true);addEventListener('pointercancel',stop,true);addEventListener('scroll',stop,true);
 addEventListener('touchstart',e=>{if(e.touches.length>1)stop()},{capture:true,passive:true});
 addEventListener('click',e=>{if(fired&&tgt&&tgt.contains(e.target)){e.stopPropagation();e.preventDefault();fired=false}},true);
 addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest(SEL))e.preventDefault()},true);
})();
function keepScroll(fn,sel){return function(){let el=document.querySelector(sel),y=el?el.scrollTop:null;let r=fn.apply(this,arguments);if(y!=null){let n=document.querySelector(sel);if(n)n.scrollTop=y}return r}}
album=keepScroll(album,'.al-scroll');
album=withImgReuse(album);
album=withLazy(album);


// ==== 2026-11-29 パック：5枚の絵を開封の演出中に解凍し、解凍が済んでから1枚ずつ見せる ====
{const rp=rollPack;rollPack=function(){let r=rp.apply(this,arguments);try{warmSrcs(srcsOf(r.map(x=>card(x)).join('')))}catch(e){}return r}}
{const rv=revealStep;revealStep=function(){let x=save.pending&&save.pending[0];if(!x||typeof warmSrcs!=='function')return rv.apply(this,arguments);
 warmSrcs(srcsOf(card(x)),1200).then(()=>{if(save.pending[0]!==x)return;rv();let im=app.querySelector('.rv-stage .face.front img');if(im&&im.decode)im.decode().catch(()=>{})})}}

// ==== 2026-11-29 図鑑：カグラの分岐進化「アスラルート」を表示（所持の判定はカグラのR・SRと同じ。セーブ形式は変えない）====
{const al0=album;album=function(){let r=al0.apply(this,arguments);try{let g=document.querySelector('.al-gods');if(!g)return r;
 let rows=[...g.querySelectorAll('.al-godrow')],kg=rows.find(x=>x.dataset.g==='0');if(!kg)return r;
 let after=kg;for(let i=0;i<3;i++)after=after.nextElementSibling||after;
 let own=f=>save.cards.some(x=>x[0]===0&&(x[1]==='R'||x[1]==='SR'?x[1]:'N')===f);
 let html='<p class="al-godrow" style="--ec:#ff8a4a"><span class="tp">分岐進化</span>アスラ<em>カグラのR・SRで解放</em></p>'
  +[['R',3],['SR',4]].map(([f,st])=>{let o=own(f);return '<button class="'+(o?'':'locked')+'" onclick="godDetail(0,'+st+')">'+gcard(0,st,null,'mini')+'<span>'+(o?f:f+'　未入手')+'</span></button>'}).join('');
 after.insertAdjacentHTML('afterend',html)}catch(e){console.error(e)}return r}}
// 詳細画面：アスラRの「次の形態」はアスラSR
{const gd=godDetail;godDetail=function(id,st,live){let r=gd.apply(this,arguments);try{if(id===0&&st>=3){let n=document.querySelector('.gd-next');let t='<p class="gd-next">'+(st===3?'次の形態：'+stageOf(0,4).name+'（攻'+stageOf(0,4).atk+' / 体'+stageOf(0,4).hp+'）':'分岐進化：アスラルート（カグラから）')+'</p>';
  if(n)n.outerHTML=t;else{let e=document.querySelector('.gd-evo');if(e)e.insertAdjacentHTML('afterend',t)}}}catch(e){}return r}}

// ==== 2026-11-29 パック：Blenderで描いた立体パック＋指の動き・スマホの傾きでゆれる光（軽い2D効果だけ）====
function p3dTilt(w){let st=w.closest('.pk-stage')||w,raf=0,tx=0,ty=0;
 const set=(x,y)=>{tx=Math.max(-1,Math.min(1,x));ty=Math.max(-1,Math.min(1,y));if(raf)return;raf=requestAnimationFrame(()=>{raf=0;w.style.setProperty('--rx',(-ty*9).toFixed(2)+'deg');w.style.setProperty('--ry',(tx*12).toFixed(2)+'deg');w.style.setProperty('--gx',(50+tx*40).toFixed(1)+'%');w.style.setProperty('--gy',(40+ty*35).toFixed(1)+'%');w.style.setProperty('--hp',(tx*30+ty*20).toFixed(1)+'%')})};
 st.addEventListener('pointermove',e=>{let r=w.getBoundingClientRect();set((e.clientX-r.left)/r.width*2-1,(e.clientY-r.top)/r.height*2-1)});
 st.addEventListener('pointerleave',()=>set(0,0));
 const ori=e=>{if(!document.body.contains(w)){removeEventListener('deviceorientation',ori);return}if(e.gamma==null)return;set(e.gamma/25,(e.beta-45)/25)};
 addEventListener('deviceorientation',ori);
 // 何もしていないときは、ゆっくり光が流れる
 let t0=performance.now();const idle=()=>{if(!document.body.contains(w))return;if(!w.matches(':hover')&&!w.classList.contains('torn')&&!(typeof isLite==='function'&&isLite())){let t=(performance.now()-t0)/1000;w.style.setProperty('--hp',(Math.sin(t*.6)*35).toFixed(1)+'%');w.style.setProperty('--gx',(50+Math.sin(t*.5)*30).toFixed(1)+'%')}setTimeout(()=>requestAnimationFrame(idle),60)};if(!calm())idle()}

// ==== 2026-11-29 パックを指で動かす：本体をドラッグで大きく傾ける／上のギザギザを横になぞってちぎる（指について紙がめくれる）====
{const pk0=pack;pack=function(){let r=pk0.apply(this,arguments);try{p3dDrag()}catch(e){console.error(e)}return r}}
function p3dDrag(){let w=document.getElementById('wrapper');if(!w||w.disabled)return;let openFn=w.onclick,top=w.querySelector('.crimp.top'),cut=w.querySelector('.cut'),tilt=w.querySelector('.p3d-tilt');
 w.onpointerdown=w.onpointermove=w.onpointerup=w.onclick=null;
 let st=null,done=false,moved=false;
 const setRot=(rx,ry)=>{w.style.setProperty('--rx',rx.toFixed(1)+'deg');w.style.setProperty('--ry',ry.toFixed(1)+'deg');w.style.setProperty('--gx',(50+ry*2.2).toFixed(1)+'%');w.style.setProperty('--gy',(40-rx*2).toFixed(1)+'%');w.style.setProperty('--hp',(ry*1.6+rx).toFixed(1)+'%')};
 const peel=k=>{cut.style.width=(k*100)+'%';top.style.transformOrigin='100% 100%';top.style.transform=k?'rotate('+(-k*24)+'deg) translate('+(k*6)+'px,'+(-k*14)+'px)':'';top.style.clipPath=k?'inset(0 0 0 0)':'';};
 const finish=()=>{if(done)return;done=true;w.classList.add('dragging');peel(0);top.style.transform='';w.classList.remove('dragging');openFn&&openFn.call(w)};
 w.addEventListener('pointerdown',e=>{if(done)return;let r=w.getBoundingClientRect();st={x:e.clientX,y:e.clientY,tear:e.clientY-r.top<r.height*.25,w:r.width,h:r.height,t:Date.now()};moved=false;w.setPointerCapture(e.pointerId);w.classList.add('dragging')});
 w.addEventListener('pointermove',e=>{if(!st||done)return;let dx=e.clientX-st.x,dy=e.clientY-st.y;if(Math.abs(dx)+Math.abs(dy)>6)moved=true;
  if(st.tear){let k=Math.min(1,Math.abs(dx)/(st.w*.6));peel(k);if(k>=1){st=null;finish()}}
  else setRot(Math.max(-28,Math.min(28,-dy/st.h*70)),Math.max(-32,Math.min(32,dx/st.w*80)))});
 const up=e=>{if(!st||done){st=null;return}let tap=!moved&&Date.now()-st.t<400;w.classList.remove('dragging');
  if(st.tear&&!tap)peel(0);if(!st.tear)setRot(0,0);st=null;if(tap)finish()};
 w.addEventListener('pointerup',up);w.addEventListener('pointercancel',up)}
