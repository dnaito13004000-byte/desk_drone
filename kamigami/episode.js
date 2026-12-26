// ==== ストーリー（話ごと）：四コマを1コマずつ → バトル → 決め場面（全画面の大ゴマ）→ 締めの四コマ → 話の完了 ====
// 話を増やすときは EPISODES に足すだけ。
//   intro / outro：1コマずつ出す四コマ（右・左交互にスライド、タップで次）。空なら飛ばす
//   battle：{type:'tutorial'}＝チュートリアル戦 ／ {type:'story',hero,foe:{id,stage,shrines},rival,setup,hints}＝ストーリーバトル
//   finale：決め場面専用の大ゴマ。決着の瞬間（勝ったとき、結果画面の代わり）に全画面で1枚ずつドンと出す。空なら出さない
// 第1話の練習バトル：覚えるのは基本だけ（神力に置く→召喚→しもべで攻撃→相手の番→ライガでとどめ）。光っている所しか押せない
const epHeld=ms=>Date.now()-(window.__epStepT||0)>ms,epMark=()=>{window.__epStepT=Date.now()};
const ep1Ally=()=>p.units.find(u=>u.id==='sky-7'&&u.hp>0),ep1Foe=()=>c.units.find(u=>!u.hero&&u.hp>0);
function epAtk(getU,getV){if(busy)return null;if(document.querySelector('.handzoom.unitzoom'))return '.handzoom [data-a=atk]:not([disabled]),.handzoom [data-a=close]';let u=getU();if(!u)return null;let v=getV&&getV();
 if(attacker===u.uid)return v?'#u'+v.uid:'#shrine'+c.id;if(attacker>=0||attackMode)return '#u'+u.uid;if(typeof v2sel!=='undefined'&&v2sel===u.uid)return '.v2act .v2a.atk';return '#u'+u.uid}
async function epAutoStrike(u,v){document.querySelectorAll('.handzoom').forEach(x=>x.remove());if(!u)return;attackMode=false;attacker=-1;await strike(p,u,c,v||null);render()}
const EP1_STEPS=[
 {say:'ぼくはゼウス。悠真、まずは<b>基本</b>をいっしょにやってみよう！'},
 {hl:()=>playTarget('sun',null,'.handzoom [data-a=charge]'),say:'カードを使うには<b>神力</b>がいるよ。光っているカードに<b>指を置いて、上へ引き出し</b>「<b>神力に置く</b>」',wait:()=>p.charged&&!busy&&!document.querySelector('.handzoom'),
  auto:async()=>{closeHandZoom();let i=p.hand.indexOf('sun');if(i>=0)await chargeUI(p,i)}},
 {hl:()=>playTarget('sky-1'),say:'神力を使って<b>しもべ</b>を出そう。「雲紡ぎのアヤ」を<b>上へ引き出して</b>「<b>召喚する</b>」',wait:()=>p.units.some(u=>u.id==='sky-1')&&!busy&&!document.querySelector('.handzoom'),
  auto:async()=>{closeHandZoom();let i=p.hand.indexOf('sky-1');if(i>=0)await doPlay(p,i)}},
 {hl:()=>epAtk(ep1Ally,ep1Foe),say:'しもべで<b>攻撃</b>！自分の<b>霙神</b> →「<b>攻撃する</b>」→ 相手の<b>しもべ</b>',wait:()=>!ep1Foe()&&!busy&&!document.querySelector('.handzoom'),
  auto:()=>epAutoStrike(ep1Ally(),ep1Foe())},
 {hl:()=>document.querySelector('.handzoom.confirm')?'.handzoom [data-a=end]':'.ends button.end',say:'このターンはここまで。「<b>ターン終了</b>」',wait:()=>turn===c,
  auto:async()=>{document.querySelectorAll('.handzoom').forEach(x=>x.remove());if(turn===p&&!busy)enemyTurn()}},
 {enter:epMark,hl:()=>null,say:'相手の番だよ。相手の主神は、まん中の<b>神殿</b>に守られているんだ',wait:()=>turn===p&&!busy&&!document.querySelector('.handzoom')&&epHeld(3000),noNext:true},
 {hl:()=>epAtk(ep1Ally,()=>null),say:'まず<b>しもべ</b>で神殿を割ろう。<b>霙神</b> →「<b>攻撃する</b>」→ 相手の<b>神殿</b>',wait:()=>c.shrines.length===0&&!busy&&!document.querySelector('.handzoom'),
  auto:()=>epAutoStrike(ep1Ally(),null)},
 {enter:()=>{let h=heroOf(c),me=heroOf(p);if(h&&me)h.hp=Math.min(h.hp,atkOf(me));render()},hl:()=>epAtk(()=>heroOf(p),()=>heroOf(c)),say:'とどめは<b>ライガ</b>！ライガ →「攻撃する」→ 相手の主神',wait:()=>ending==='勝利',
  auto:()=>epAutoStrike(heroOf(p),heroOf(c))}];
const EP1={key:'ep1',thumb:'story/thumb/ep1.webp',no:'第1話',title:'相棒は空から',
 intro:Array.from({length:5},(_,i)=>'story/ep1/p'+String(i+1).padStart(2,'0')+'.webp'),
 battle:{type:'guided',hero:2,foe:{id:0,stage:0,shrines:1},rival:'クラスメイト',note:'ゼウスが基本を1手ずつ教えてくれる練習バトルです。',steps:EP1_STEPS,
  quietFoe:true,  // 相手は攻撃せず、神殿が割れても静かに手札へ（破殿解放は第2話で教える）
  setup(){p.turns=1;round=1;p.max=p.mp=1;p.charged=false;p.hand=['sun','sky-1','sky-2'];p.gauge=0;heroOf(p).bornTurn=-5;
   let a=mk(p,sumId('sky-7'));a.bornTurn=-5;p.units.push(a);
   c.hand=[];c.max=c.mp=0;c.firstMpBonus=false;c.mpBonusOn=false;c.gauge=0;c.shrines=['fire-8'];let e=mk(c,sumId('fire-1'));e.bornTurn=-5;c.units.push(e);c.turns=1}},
 finale:['story/ep1/big1.webp'],outro:Array.from({length:3},(_,i)=>'story/ep1/o'+String(i+1).padStart(2,'0')+'.webp')};
// 第2話の練習バトル：覚えるのは「神殿と破殿解放」だけ
const ep2Big=()=>window.__ep2Big;
const EP2_STEPS=[
 {say:'<b>神殿</b>は神さまを守る壁。割れると、中のカードが<b>タダで使える</b>（<b>破殿解放</b>）んだ'},
 {hl:()=>document.querySelector('.handzoom.confirm')?'.handzoom [data-a=end]':'.ends button.end',say:'まずは「<b>ターン終了</b>」で相手の番へ',wait:()=>turn===c,
  auto:async()=>{document.querySelectorAll('.handzoom').forEach(x=>x.remove());if(turn===p&&!busy)enemyTurn()}},
 {hl:()=>null,say:'相手の攻撃だ！　悠真の神殿が割れるよ',wait:()=>!!document.querySelector('.handzoom.breach')||(turn===p&&!busy),noNext:true},
 {hl:()=>'.handzoom.breach .hz-btn.gold:not([disabled])',say:'割れた神殿のカードは<b>タダで使える</b>！「<b>使う</b>」を押そう',wait:()=>!document.querySelector('.handzoom.breach')&&p.units.some(u=>u.id===sumId(ep2Big())),
  auto:async()=>{let b=document.querySelector('.handzoom.breach .hz-btn.gold:not([disabled])');if(b)b.click()}},
 {enter:epMark,hl:()=>null,say:'これが<b>破殿解放</b>！　ピンチがチャンスになるよ',wait:()=>turn===p&&!busy&&!document.querySelector('.handzoom')&&epHeld(2500),noNext:true},
 {say:'あとは自由に戦ってみよう。相手の神殿をぜんぶ割って、主神を倒せば勝ち！',last:true}];
const EP2={key:'ep2',thumb:'story/thumb/ep2.webp',no:'第2話',title:'はじめての勝利',
 intro:Array.from({length:5},(_,i)=>'story/ep2/p'+String(i+1).padStart(2,'0')+'.webp'),
 battle:{type:'guided',hero:2,foe:{id:0,stage:0,shrines:2},rival:'クラスメイト',note:'神殿と破殿解放をおぼえる一戦。ゼウスが1手ずつ教えてくれます。',steps:EP2_STEPS,
  earlyBreak:true,   // 相手の主神は最初の番に悠真の神殿をねらう
  guideBreach:true,  // 破殿解放のときは「使う」だけ押せる
  // 最初に割れる神殿には、山札でいちばん重いしもべを置く（入れ替えるだけ。枚数・ルールは同じ）
  setup(){round=2;p.turns=2;heroOf(p).bornTurn=-5;let i=p.deck.map((k,j)=>[isSum(k)?costOf(k):-1,j]).sort((a,b)=>b[0]-a[0])[0];if(i&&p.shrines.length){let j=i[1],t=p.shrines[0];p.shrines[0]=p.deck[j];p.deck[j]=t}window.__ep2Big=p.shrines[0];
   c.turns=2;heroOf(c).bornTurn=-5;c.firstMpBonus=false;c.mpBonusOn=false;c.hand=c.hand.slice(0,2)}},
 finale:['story/ep2/big1.webp'],
 outro:Array.from({length:3},(_,i)=>'story/ep2/o'+String(i+1).padStart(2,'0')+'.webp')};
// 第3話の練習バトル：覚えるのは「進化」だけ
const ep3NoZoom=()=>!busy&&!document.querySelector('.handzoom,.cm-splash');
const EP3_STEPS=[
 {say:'伊吹先輩は奔流使い。しもべを凍らせたり、手札に戻したりしてくるよ'},
 {hl:()=>epAtk(()=>heroOf(p),()=>null),say:'<b>ライガ</b>で神殿を攻撃！ライガ →「攻撃する」→ 相手の神殿',wait:()=>p.gauge>=2&&ep3NoZoom(),auto:()=>epAutoStrike(heroOf(p),null)},
 {hl:()=>'#u'+heroOf(p).uid,say:'ライガの攻撃が当たると<b>進化ゲージ</b>がたまる！　いま <b>2/3</b>'},
 {hl:()=>document.querySelector('.handzoom.confirm')?'.handzoom [data-a=end]':'.ends button.end',say:'「<b>ターン終了</b>」',wait:()=>turn===c,
  auto:async()=>{document.querySelectorAll('.handzoom').forEach(x=>x.remove());if(turn===p&&!busy)enemyTurn()}},
 {enter:epMark,hl:()=>null,say:'相手の番…しもべを凍らせたり、手札に戻したりしてくる！',wait:()=>turn===p&&ep3NoZoom()&&epHeld(3000),noNext:true},
 {hl:()=>epAtk(()=>heroOf(p),()=>null),say:'押されても、<b>ライガ</b>で攻撃！',wait:()=>p.gauge>=3&&ep3NoZoom(),auto:()=>epAutoStrike(heroOf(p),null)},
 {hl:()=>'[onclick*="ascendUI(p)"]',say:'ゲージ<b>3</b>＋神力<b>3</b>がそろった！「<b>進化</b>」を押そう',wait:()=>p.stage>=1&&ep3NoZoom(),auto:()=>ascendUI(p)},
 {say:'雷鼓解放ライガ！　ここから逆転だ。自由に戦って勝とう！',last:true}];
const EP3={key:'ep3',thumb:'story/thumb/ep3.webp',no:'第3話',title:'進化、雷鼓解放',
 intro:Array.from({length:5},(_,i)=>'story/ep3/p'+String(i+1).padStart(2,'0')+'.webp'),
 battle:{type:'guided',hero:2,foe:{id:3,stage:0,shrines:3},rival:'汐見伊吹',note:'格上の伊吹先輩（奔流）との一戦。ゼウスが進化までを教えてくれます。',steps:EP3_STEPS,
  keepShrine:()=>p.stage===0?3:1, // 進化までは神殿を割らない（ゲージはライガの攻撃だけでたまる）。進化後も最後の1枚は割らない
  spareHero:true,   // 相手は悠真の主神を直接ねらわない（勝って終われるように）
  bindMinions:true, // 水縛りはしもべにだけ使う（ライガの攻撃を止めない）
  // 序盤は凍結（飛沫神・水縛り）とバウンス（逆巻く潮）で押される。すり抜けの札はユキネに入れ替える（枚数は同じ）
  setup(){round=2;p.turns=2;p.max=p.mp=3;p.charged=true;p.gauge=1;heroOf(p).bornTurn=-5;
   for(const k of ['sky-1','sky-7']){let u=mk(p,sumId(k));u.bornTurn=-5;p.units.push(u)}
   const by=['water-1','water-2','water-4','water-6'];c.deck=c.deck.map(k=>by.includes(k)?'g4':k);
   c.hand=['water-8','water-7','g4'];c.max=c.mp=4;c.turns=2;c.firstMpBonus=false;c.mpBonusOn=false;c.gauge=0},
  // 進化したあと逆転できるように：相手の攻め手を、ほぼ使えない呪文に入れ替える（枚数は同じ）
  afterEvolve(){const hot=['water-1','water-2','water-4','water-6','water-7','water-8','g7'];const sw=L=>L.map(k=>hot.includes(k)?'water-5':k);c.deck=sw(c.deck);c.hand=sw(c.hand)}},
 finale:['story/ep3/big1.webp'],
 outro:Array.from({length:3},(_,i)=>'story/ep3/o'+String(i+1).padStart(2,'0')+'.webp')};
// 第4話：日常回（バトルなし）。四コマ01→02→03 → 大ゴマ04 → 四コマ05 で完了
const EP4={key:'ep4',thumb:'story/thumb/ep4.webp',no:'第4話',title:'森の社の葵',
 intro:Array.from({length:5},(_,i)=>'story/ep4/p'+String(i+1).padStart(2,'0')+'.webp'),
 battle:{type:'story',hero:2,foe:{id:5,stage:0,shrines:2},rival:'榊原葵',note:'森の社で出会った葵との練習戦。神力を「置くか、使うか」を考えよう。',
  setup(){p.gauge=1},spareHero:()=>p.stage<2,keepShrine:()=>p.stage<2?1:0,
  hints:{final:'相手の神殿はもうないよ。コダマを倒せば勝ち！'}},
 finale:['story/ep4/big1.webp'],
 outro:Array.from({length:3},(_,i)=>'story/ep4/o'+String(i+1).padStart(2,'0')+'.webp')};
// 第5話「試合」：半チュートリアル（最初だけ特性の説明、あとは自由）。コダマはN→R→SRまで必ず進化
const EP5={key:'ep5',thumb:'story/thumb/ep5.webp',no:'第5話',title:'試合',
 intro:Array.from({length:5},(_,i)=>'story/ep5/p'+String(i+1).padStart(2,'0')+'.webp'),
 battle:{type:'story',hero:2,foe:{id:5,stage:0,shrines:2},rival:'榊原葵',note:'葵とコダマ（大地）との本気の一戦。長期戦は不利、速く決めよう！',
  setup(){p.gauge=1},
  spareHero:()=>p.stage<2,   // ライガが天穿雷神になるまでは、相手は主神を直接ねらわない   // 勝てるように：ライガの進化ゲージは1から（コダマの神殿は2枚）
  forceFoeAscend:{evolveTurn:2,awakenTurn:4},   // コダマは2回目の番で進化、4回目の番で覚醒（足りない神力・ゲージは補う）
  traitModal:'葵ちゃんのコダマは<b>供給</b>が増える。<br>ターンが進むほど神力が増えていくんだ。<br><b>長期戦は不利</b>、速く決めよう！',
  hints:{final:'相手の神殿はもうないよ。コダマを倒せば勝ち！'}},
 finale:['story/ep5/big1.webp'],
 outro:Array.from({length:3},(_,i)=>'story/ep5/o'+String(i+1).padStart(2,'0')+'.webp')};
// 第6話「退屈な天才、流」：半チュートリアル（最初だけハヤテの戦い方を説明）。流のハヤテは対戦中に必ず進化（N→R）
const EP6={key:'ep6',thumb:'story/thumb/ep6.webp',no:'第6話',title:'退屈な天才、流',
 intro:Array.from({length:5},(_,i)=>'story/ep6/p'+String(i+1).padStart(2,'0')+'.webp'),
 battle:{type:'story',hero:2,foe:{id:3,stage:0,shrines:2},rival:'早瀬流',note:'学校一速いと噂の転校生・流（ハヤテ／奔流）との一戦。崩される前に決めよう！',
  setup(){p.gauge=1},           // 勝てるように：ライガの進化ゲージは1から
  spareHero:()=>p.stage<2,       // ライガが天穿雷神になるまでは、相手は主神を直接ねらわない
  keepShrine:()=>p.stage<2?1:0,  // 同じく天穿雷神になるまでは、最後の神殿1枚は割らない
  forceFoeAscend:{evolveTurn:2,awakenTurn:99},   // ハヤテは2回目の番で進化（足りない神力・ゲージは補う）。覚醒はしない
  traitModal:'流くんのハヤテは、<b>水で縛って</b>攻撃を止めたり、<b>手札に戻したり</b>して、盤面を崩してくるよ。<br>崩される前に決めよう！',
  hints:{final:'相手の神殿はもうないよ。ハヤテを倒せば勝ち！'}},
 finale:['story/ep6/big1.webp'],
 outro:Array.from({length:3},(_,i)=>'story/ep6/o'+String(i+1).padStart(2,'0')+'.webp')};
// 第9話：再戦。バトル前は「片目のアップ」で止め、次のタップで対戦紹介へ。勝ったら無言の大ゴマ3枚（1枚1タップ・自動送りなし）→ 締めの漫画
// 第7話：流との再戦。時間切れの引き分けで終わる話。バトル中、ライガの攻撃が初めてハヤテに当たった瞬間に大ゴマ（動画）
const EP7={key:'ep7',thumb:'story/thumb/ep7.webp',no:'第7話',title:'はじめての敗北',
 // 四コマは原稿1枚のまま置き、コマの位置（x,y,幅,高さ）で切り出して1コマずつ見せる（ファイル数を増やさないため）
 intro:Array.from({length:6},(_,i)=>'story/ep7/p'+String(i+1).padStart(2,'0')+'.webp'),
 battle:{type:'story',hero:2,foe:{id:3,stage:0},rival:'早瀬流',note:'流（ハヤテ）との再戦。手加減なしの本気の流に、時間切れまで食らいつこう。',
  setup(){c.gauge=1},                              // 難易度高め：ハヤテの進化ゲージは1から（神殿は通常どおり3枚、手加減なし）
  forceFoeAscend:{evolveTurn:2,awakenTurn:5},      // ハヤテは2回目の番で進化、5回目の番で覚醒
  draw:{rounds:6},                                 // 6ラウンドで時間切れ。途中で勝っても負けても、そこで引き分けとして終わる
  bigOnHeroHit:{images:['story/ep7/big1.webp']}},
 finale:[],
 outro:Array.from({length:3},(_,i)=>'story/ep7/o'+String(i+1).padStart(2,'0')+'.webp')};
// 第8話：鍛冶場の猛。火渡猛（カグラ）との格上戦。カグラの進化（N→R）は必ず起き、その瞬間に大ゴマ（動画・音あり）
const EP8={key:'ep8',thumb:'story/thumb/ep8.webp',no:'第8話',title:'鍛冶場の猛',
 intro:Array.from({length:4},(_,i)=>'story/ep8/p'+String(i+1).padStart(2,'0')+'.webp'),
 battle:{type:'story',hero:2,foe:{id:0,stage:0},rival:'火渡猛',note:'鍛冶場の猛とカグラ（烈火）との一戦。力押しの格上相手に、どこまで食らいつけるか。',
  setup(){c.gauge=1;if(p.shrines.length>2)p.shrines.pop()},   // 難易度高め：カグラの進化ゲージは1から、こちらの神殿は2枚（相手は3枚）
  forceFoeAscend:{evolveTurn:2,awakenTurn:99},                 // カグラは2回目の番で必ず進化（炎拳解放カグラ）。覚醒はしない
  bigOnFoeEvolve:{images:['story/ep8/big1.webp']},
  loseContinue:true},                                         // 負けても「続きを読む」で四コマへ進める（その場で再戦も選べる）
 finale:[],
 outro:Array.from({length:3},(_,i)=>'story/ep8/o'+String(i+1).padStart(2,'0')+'.webp')};
const EP9={key:'ep9',thumb:'story/thumb/ep9.webp',no:'第9話',title:'約束の一手',
 intro:Array.from({length:5},(_,i)=>'story/ep9/p'+String(i+1).padStart(2,'0')+'.webp'),
 battle:{type:'story',hero:2,foe:{id:0,stage:0,shrines:2},rival:'猛',note:'猛とカグラとの再戦。今度は、二発目まで見えている。'},
 finale:['story/ep9/big1.webp'],
 outro:Array.from({length:3},(_,i)=>'story/ep9/o'+String(i+1).padStart(2,'0')+'.webp')};
// 第10話：全国大会を、開いてください！ 流との練習試合（勝ち負けどちらでも感想戦へ）。
// 素材は1枚の画像（story/ep10/sheet.webp）にまとめ、位置で切り出して使う（アーティファクトのファイル数の上限対策）
const EP10={key:'ep10',thumb:'story/thumb/ep10.webp',no:'第10話',title:'紫の転校生',
 intro:Array.from({length:5},(_,i)=>'story/ep10/p'+String(i+1).padStart(2,'0')+'.webp'),
 battle:{type:'story',hero:2,foe:{id:10,stage:0},rival:'影宮朔',note:'紫の転校生・影宮朔（オボロ）。影の読み合いで、先に神殿を割られたら終わり。',
  setup(){c.gauge=1},forceFoeAscend:{evolveTurn:2,awakenTurn:99},
  shrineLoseEnd:true,endBig:{images:['story/ep10/big1.webp']}},
 finale:[],
 outro:Array.from({length:3},(_,i)=>'story/ep10/o'+String(i+1).padStart(2,'0')+'.webp')};
// 第11話：来てよ、私たちの大会に。主役は榊原葵（コダマ）。隣地区の汐見伊吹（ハヤテ）との地区交流戦（勝ち負けどちらでも感想戦へ）
// ラストは改訂版：チラシの裏（決勝の記録・同じ二人）→「今日のあの芽…」→「来てよ、私たちの大会に」→「うん。約束！」→ 転校生の話。
// 旧原稿の「だったら今度は、うちの大会に来てよ」のコマと、悠真の「本社に届ける最初の声だ」のコマは、招待が二重にならないよう使わない
const EP11={key:'ep11',thumb:'story/thumb/ep11.webp',no:'第11話',title:'見えない相手',
 intro:Array.from({length:5},(_,i)=>'story/ep11/p'+String(i+1).padStart(2,'0')+'.webp'),
 battle:{type:'story',hero:2,foe:{id:10,stage:0},rival:'影宮朔',note:'夜の神社で朔と対峙する。全部見えているという朔の読みを、崩せるか。',
  practice:true,practiceLabel:'対戦 中断',setup(){c.gauge=1},forceFoeAscend:{evolveTurn:2,awakenTurn:99},
  finishVideo:{images:['story/ep11/big1.webp'],skip:true,hold:3000}},
 finale:[],
 outro:Array.from({length:3},(_,i)=>'story/ep11/o'+String(i+1).padStart(2,'0')+'.webp')};
// 第12話：紫の転校生。影宮朔（オボロ）との一戦は、朔が先に神殿を1枚割った時点で終わる（悠真の読み負け）。終わった瞬間に大ゴマ（動画）→ 種明かし・約束
const EP12={key:'ep12',thumb:'story/thumb/ep12.webp',no:'第12話',title:'大会開幕',
 intro:Array.from({length:5},(_,i)=>'story/ep12/p'+String(i+1).padStart(2,'0')+'.webp'),
 battle:{type:'story',hero:2,foe:{id:5,stage:0,shrines:2},rival:'大地タイプの選手',note:'地区大会予選1回戦。増え続ける大地の展開に、神力を置く判断で勝とう。',
  setup(){p.gauge=1},spareHero:()=>p.stage<2,keepShrine:()=>p.stage<2?1:0,
  hints:{final:'相手の神殿はもうないよ。コダマを倒せば勝ち！'}},
 finale:['story/ep12/big1.webp'],
 outro:Array.from({length:3},(_,i)=>'story/ep12/o'+String(i+1).padStart(2,'0')+'.webp')};
// 第13話：異国の神々。大会予選で異国の使い手（異国の主神ゼウス、相棒ゼウスとは別人格）と対戦。相手は必ず進化し、その瞬間に大ゴマ。締めは朔が歪みの広がりに反応する
const EP13={key:'ep13',thumb:'story/thumb/ep13.webp',no:'第13話',title:'異国の神々',
 intro:Array.from({length:6},(_,i)=>'story/ep13/p'+String(i+1).padStart(2,'0')+'.webp'),
 battle:{type:'story',hero:2,foe:{id:20,stage:0,shrines:2},rival:'異国の使い手',note:'大会予選。異国の使い手と、異国の主神ゼウス。落雷に崩される前に決めよう！',
  setup(){p.gauge=1},           // 勝てるように：ライガの進化ゲージは1から（相手の神殿は2枚）
  spareHero:()=>p.stage<2,       // ライガが天穿雷神になるまでは、相手は主神を直接ねらわない
  keepShrine:()=>p.stage<2?1:0,  // 同じく天穿雷神になるまでは、最後の神殿1枚は割らない
  forceFoeAscend:{evolveTurn:2,awakenTurn:99},   // 異国のゼウスは2回目の番で必ず進化（雷雲解放ゼウス）。覚醒はしない
  traitModal:'あのゼウスは、ぼくとは別人だよ。<b>雷霆</b>で直接<b>落雷</b>してくるから、しもべを並べすぎないで！',
  hints:{final:'相手の神殿はもうないよ。異国のゼウスを倒せば勝ち！'}},
 finale:['story/ep13/big1.webp'],
 outro:Array.from({length:3},(_,i)=>'story/ep13/o'+String(i+1).padStart(2,'0')+'.webp')};
// 第14話：葵の決意。葵との再戦。葵は「守るために攻める」成長を見せ、コダマは必ず進化・覚醒して万象樹神になり、その瞬間に大ゴマ。供給が暴れる前に決めよう
const EP14={key:'ep14',thumb:'story/thumb/ep14.webp',no:'第14話',title:'葵の決意',
 intro:Array.from({length:5},(_,i)=>'story/ep14/p'+String(i+1).padStart(2,'0')+'.webp'),
 battle:{type:'story',hero:2,foe:{id:5,stage:0,shrines:2},rival:'榊原葵',note:'葵とコダマ（大地）との再戦。守るために攻める葵の供給が暴れる前に、速く決めよう！',
  setup(){p.gauge=1},           // 勝てるように：ライガの進化ゲージは1から（相手の神殿は2枚）
  spareHero:()=>p.stage<2,       // ライガが天穿雷神になるまでは、相手は主神を直接ねらわない
  keepShrine:()=>p.stage<2?1:0,  // 同じく天穿雷神になるまでは、最後の神殿1枚は割らない
  forceFoeAscend:{evolveTurn:2,awakenTurn:4},   // コダマは2回目の番で進化、4回目の番で覚醒して万象樹神に（足りない神力・ゲージは補う）
  traitModal:'葵ちゃん、今日は<b>攻めて</b>くるよ！<br>コダマの<b>供給</b>が暴れると神力が止まらなくなる。<br><b>長期戦は不利</b>、速く決めよう！',
  hints:{final:'相手の神殿はもうないよ。コダマを倒せば勝ち！'}},
 finale:['story/ep14/big1.webp'],
 outro:Array.from({length:3},(_,i)=>'story/ep14/o'+String(i+1).padStart(2,'0')+'.webp')};

// 第15話：流との決着（準々決勝）
const EP15={key:'ep15',thumb:'story/thumb/ep15.webp',no:'第15話',title:'流との決着',
 intro:Array.from({length:5},(_,i)=>'story/ep15/p'+String(i+1).padStart(2,'0')+'.webp'),
 battle:{type:'story',hero:2,foe:{id:3,stage:0,shrines:2},rival:'早瀬流',note:'準々決勝、流との決着。完敗した相手の読みを、今度はこちらが読む。',
  setup(){p.gauge=1},spareHero:()=>p.stage<2,keepShrine:()=>p.stage<2?1:0,
  forceFoeAscend:{evolveTurn:2,awakenTurn:99},
  hints:{final:'相手の神殿はもうないよ。ハヤテを倒せば勝ち！'}},
 finale:['story/ep15/big1.webp'],
 outro:Array.from({length:3},(_,i)=>'story/ep15/o'+String(i+1).padStart(2,'0')+'.webp')};
// 第16話：猛との全力戦（前半）。決着は次話へ（勝ち負けどちらでも続きへ）
const EP16={key:'ep16',thumb:'story/thumb/ep16.webp',no:'第16話',title:'猛との全力戦（前半）',
 intro:Array.from({length:5},(_,i)=>'story/ep16/p'+String(i+1).padStart(2,'0')+'.webp'),
 battle:{type:'story',hero:2,foe:{id:0,stage:0},rival:'火渡猛',note:'猛との全力戦・前半。歪みの異常が、会場を揺らす。',
  practice:true,practiceLabel:'対戦 中断',setup(){c.gauge=1},
  forceFoeAscend:{evolveTurn:2,awakenTurn:99},
  finishVideo:{images:['story/ep16/big1.webp'],skip:true,hold:3000}},
 finale:[],
 outro:Array.from({length:3},(_,i)=>'story/ep16/o'+String(i+1).padStart(2,'0')+'.webp')};
// 第17話：隣に立つ（猛戦決着）
const EP17={key:'ep17',thumb:'story/thumb/ep17.webp',no:'第17話',title:'隣に立つ',
 intro:Array.from({length:5},(_,i)=>'story/ep17/p'+String(i+1).padStart(2,'0')+'.webp'),
 battle:{type:'story',hero:2,foe:{id:0,stage:0,shrines:2},rival:'火渡猛',note:'歪みの中の猛戦、決着。神は道具じゃない。隣に立つ一手で勝とう。',
  setup(){p.gauge=1},spareHero:()=>p.stage<2,keepShrine:()=>p.stage<2?1:0,
  forceFoeAscend:{evolveTurn:2,awakenTurn:99},
  hints:{final:'相手の神殿はもうないよ。カグラを倒せば勝ち！'}},
 finale:['story/ep17/big1.webp'],
 outro:Array.from({length:3},(_,i)=>'story/ep17/o'+String(i+1).padStart(2,'0')+'.webp')};
// 第18話：覚醒の夜（バトルなし）
const EP18={key:'ep18',thumb:'story/thumb/ep18.webp',no:'第18話',title:'覚醒の夜',
 intro:Array.from({length:5},(_,i)=>'story/ep18/p'+String(i+1).padStart(2,'0')+'.webp'),
 battle:null,
 big:['story/ep18/big1.webp'],
 finale:[],
 outro:Array.from({length:3},(_,i)=>'story/ep18/o'+String(i+1).padStart(2,'0')+'.webp')};
// 第19話：準決勝（異国の神ポセイドン）
const EP19={key:'ep19',thumb:'story/thumb/ep19.webp',no:'第19話',title:'準決勝',
 intro:Array.from({length:5},(_,i)=>'story/ep19/p'+String(i+1).padStart(2,'0')+'.webp'),
 battle:{type:'story',hero:2,foe:{id:21,stage:0,shrines:2},rival:'異国の使い手',note:'準決勝。異国の神ポセイドンの津波に、読み切った一手で挑もう。',
  setup(){p.gauge=1},spareHero:()=>p.stage<2,keepShrine:()=>p.stage<2?1:0,
  forceFoeAscend:{evolveTurn:2,awakenTurn:99},
  hints:{final:'相手の神殿はもうないよ。ポセイドンを倒せば勝ち！'}},
 finale:['story/ep19/big1.webp'],
 outro:Array.from({length:2},(_,i)=>'story/ep19/o'+String(i+1).padStart(2,'0')+'.webp')};
// 第20話：決勝前夜（バトルなし）
const EP20={key:'ep20',thumb:'story/thumb/ep20.webp',no:'第20話',title:'決勝前夜',
 intro:Array.from({length:5},(_,i)=>'story/ep20/p'+String(i+1).padStart(2,'0')+'.webp'),
 battle:null,
 big:['story/ep20/big1.webp'],
 finale:[],
 outro:Array.from({length:1},(_,i)=>'story/ep20/o'+String(i+1).padStart(2,'0')+'.webp')};
// 第21話：決勝、朔（前半）。決着は次話へ（勝ち負けどちらでも続きへ）
const EP21={key:'ep21',thumb:'story/thumb/ep21.webp',no:'第21話',title:'決勝、朔（前半）',
 intro:Array.from({length:6},(_,i)=>'story/ep21/p'+String(i+1).padStart(2,'0')+'.webp'),
 battle:{type:'story',hero:2,foe:{id:10,stage:0},rival:'影宮朔',note:'決勝、朔との前半。墓地から蘇る影に、どこまで食らいつけるか。',
  practice:true,practiceLabel:'対戦 中断',setup(){c.gauge=1},
  forceFoeAscend:{evolveTurn:2,awakenTurn:99},
  finishVideo:{images:['story/ep21/big1.webp'],skip:true,hold:3000}},
 finale:[],
 outro:Array.from({length:3},(_,i)=>'story/ep21/o'+String(i+1).padStart(2,'0')+'.webp')};
// 第22話：幽冥魔神。オボロが覚醒し、朔を影で覆う（勝ち負けどちらでも続きへ）
const EP22={key:'ep22',thumb:'story/thumb/ep22.webp',no:'第22話',title:'幽冥魔神',
 intro:Array.from({length:5},(_,i)=>'story/ep22/p'+String(i+1).padStart(2,'0')+'.webp'),
 battle:{type:'story',hero:2,foe:{id:10,stage:0},rival:'影宮朔',note:'幽冥魔神オボロの覚醒。影に呑まれかける朔を、置いていくな。',
  practice:true,practiceLabel:'対戦 中断',setup(){c.gauge=1},
  forceFoeAscend:{evolveTurn:2,awakenTurn:4},
  finishVideo:{images:['story/ep22/big1.webp'],skip:true,hold:3000}},
 finale:[],
 outro:Array.from({length:3},(_,i)=>'story/ep22/o'+String(i+1).padStart(2,'0')+'.webp')};
// 第23話：覚醒、天穿雷神。ライガ覚醒の一戦
const EP23={key:'ep23',thumb:'story/thumb/ep23.webp',no:'第23話',title:'覚醒、天穿雷神',
 intro:Array.from({length:5},(_,i)=>'story/ep23/p'+String(i+1).padStart(2,'0')+'.webp'),
 battle:{type:'story',hero:2,foe:{id:10,stage:0,shrines:2},rival:'影宮朔',note:'神は道具じゃない。隣に立つ一手で、覚醒の光を掴もう。',
  setup(){p.gauge=2},spareHero:()=>p.stage<2,keepShrine:()=>p.stage<2?1:0,
  forceFoeAscend:{evolveTurn:2,awakenTurn:4},
  hints:{final:'相手の神殿はもうないよ。オボロを倒せば勝ち！'}},
 finale:['story/ep23/big1.webp'],
 outro:Array.from({length:3},(_,i)=>'story/ep23/o'+String(i+1).padStart(2,'0')+'.webp')};
// 第24話：隣に立つ（救出、バトルなし）
const EP24={key:'ep24',thumb:'story/thumb/ep24.webp',no:'第24話',title:'隣に立つ',
 intro:Array.from({length:5},(_,i)=>'story/ep24/p'+String(i+1).padStart(2,'0')+'.webp'),
 battle:null,
 big:['story/ep24/big1.webp'],
 finale:[],
 outro:Array.from({length:2},(_,i)=>'story/ep24/o'+String(i+1).padStart(2,'0')+'.webp')};
// 第25話：神々の一手（最終話、バトルなし）
const EP25={key:'ep25',thumb:'story/thumb/ep25.webp',no:'第25話',title:'神々の一手',
 intro:Array.from({length:3},(_,i)=>'story/ep25/p'+String(i+1).padStart(2,'0')+'.webp'),
 battle:null,
 big:['story/ep25/big1.webp'],
 finale:[],
 outro:Array.from({length:3},(_,i)=>'story/ep25/o'+String(i+1).padStart(2,'0')+'.webp')};
const EPISODES=[EP1,EP2,EP3,EP4,EP5,EP6,EP7,EP8,EP9,EP10,EP11,EP12,EP13,EP14,EP15,EP16,EP17,EP18,EP19,EP20,EP21,EP22,EP23,EP24,EP25];
const epByKey=k=>EPISODES.find(e=>e.key===k);
function epSave(){let s=storySave();if(!s.ep)s.ep={};return s.ep}
function epUnlocked(ep){let i=EPISODES.indexOf(ep);return i<=0||!!epSave()[EPISODES[i-1].key]}
// ---- 画像の先読み（コマ送り・大ゴマで読み込まない）----
// 大ゴマは画面いっぱいに切り抜くので、端にセリフがある絵は寄せる側を決めておく
const EP_FOCUS={ep12:'0% 50%',ep17:'100% 50%',ep18:'100% 50%'};
// 絵を同じ名前で差し替えたら EP_VER を1つ上げる（端末に保存された古い絵を出さないため）
const EP_VER=3;function epV(u){u=String(u);return /^story\/(ep|thumb)/.test(u)&&!u.includes('?')?u+'?v='+EP_VER:u}
const EP_CACHE={};
function epLoad(src){src=String(src).split('#')[0];if(!EP_CACHE[src]){let i=new Image();i.decoding='async';i.src=epV(src);EP_CACHE[src]={img:i,ready:(i.decode?i.decode():new Promise(r=>{i.onload=i.onerror=r})).catch(()=>{})}}return EP_CACHE[src]}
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
function epAtBottom(){let s=document.getElementById('cmS');return !s||s.classList.contains('bigmode')||s.scrollTop+s.clientHeight>=s.scrollHeight-40}
function epTap(){let v=EPV;if(!v)return;
 // 読み返しで上にいるときは、まず最新のコマまで戻す
 if(!epAtBottom()){let s=document.getElementById('cmS');s.scrollTo({top:s.scrollHeight,behavior:'smooth'});return}
 if(v.n>=v.list.length){EPV=null;v.done();return}
 epNext()}
async function epNext(){let v=EPV;if(!v||v.busy||v.n>=v.list.length)return;v.busy=true;
 let i=v.n++,src=v.list[i],solo=/@solo$/.test(src);src=src.replace(/@solo$/,'');let c=epLoad(src);await c.ready;if(EPV!==v)return;
 let d=document.createElement('figure');d.className='cm-panel '+(solo||/\/big\d+\.webp$/.test(src)?'cm-big':(i%2?'from-l':'from-r'));
 let img=c.img.cloneNode();img.alt='';
 // 「原稿#x,y,幅,高さ」なら、原稿からそのコマだけを切り出して見せる（縦横比そのまま）
 let crop=/#(\d+),(\d+),(\d+),(\d+)(?:,\d+)?$/.exec(src);
 if(crop&&img.naturalWidth){let[x,y,w,h]=crop.slice(1).map(Number),W=img.naturalWidth,box=document.createElement('div');box.className='cm-crop';box.style.aspectRatio=w+'/'+h;
  img.style.width=(W/w*100)+'%';img.style.marginLeft=(-x/w*100)+'%';img.style.marginTop=(-y/w*100)+'%';box.appendChild(img);d.appendChild(box)}else d.appendChild(img);
 let L=document.getElementById('cmL');if(!L)return;
 // 大ゴマは1枚だけを画面に置く（無言の間）。大ゴマの次のコマからは、また新しい紙面で始める
 {let big=d.classList.contains('cm-big'),S=document.getElementById('cmS');if(big||(S&&S.classList.contains('bigmode'))){L.innerHTML='';S&&S.classList.toggle('bigmode',big)}}
 L.appendChild(d);
 let s=document.getElementById('cmS');requestAnimationFrame(()=>s.scrollTo({top:s.classList.contains('bigmode')?0:s.scrollHeight,behavior:'smooth'}));
 document.getElementById('cmH').textContent=v.n>=v.list.length?'タップで先へ':'タップで次へ';
 setTimeout(()=>{if(EPV===v)v.busy=false},180)}
// ---- 決め場面：大ゴマを全画面で1枚ずつ（汎用。第3話以降の初進化・分岐進化・SR顕現でも使う）----
// 1枚ごとに hold ミリ秒（既定2.8秒）止める。0.9秒たてばタップで次へ進める
function epSplash(list,hold){hold=hold||2800;const DIS=2000;return new Promise(res=>{if(!list||!list.length)return res();epPreload(list);
 // 大ゴマ：黒から、ゆっくりディゾルブで現れる（揺れなし）。2枚目以降は前の絵から溶けるように切り替わる
 let i=0,o=document.createElement('div');o.className='cm-splash';o.setAttribute('role','dialog');o.innerHTML='<div class="sp-bgimg"></div><div class="sp-stage"></div><span class="sp-tap">タップで次へ</span>';document.body.appendChild(o);
 let tm=null,t0=0;
 const next=()=>{clearTimeout(tm);if(i>=list.length){o.classList.add('out');setTimeout(()=>{o.remove();res()},700);return}
  let src=list[i++],c=epLoad(src);c.ready.then(()=>{let st=o.querySelector('.sp-stage');
   let fr=document.createElement('div');fr.className='sp-frame';let im=c.img.cloneNode();im.alt='';fr.appendChild(im);
   let fc=EP_FOCUS[(/story\/(ep\d+)\/big/.exec(src)||[])[1]];if(fc)im.style.objectPosition=im.style.transformOrigin=fc;
   // 横長の大ゴマを縦画面で出すときは、高さいっぱいに広げて左→右へゆっくり流す（全体が見えるように）
   // 画面いっぱいに絵だけを出す（はみ出した分は切る）。1枚ごとに動かし方を変える
   let ar=(c.img.naturalWidth||1)/(c.img.naturalHeight||1),va=innerWidth/innerHeight,pan=ar>va*1.6,k=i-1;
   const MOVES=pan?['spPanL','spPanR']:['spZoomOut','spZoomIn','spDriftL','spDriftR','spRise'];
   let mv=MOVES[(k+(window.__spSeed||0))%MOVES.length];if(fc&&!pan)mv='spZoomOut';
   fr.classList.add('fill');fr.style.setProperty('--mv',mv);fr.style.setProperty('--pt',(DIS+(pan?hold+600:hold)+400)+'ms');
   st.appendChild(fr);[...st.children].slice(0,-1).forEach(x=>{x.classList.add('leave');setTimeout(()=>x.remove(),DIS+100)});
   t0=Date.now();tm=setTimeout(next,DIS+(pan?hold+600:hold))})};
 o.addEventListener('click',()=>{if(Date.now()-t0>DIS)next()});next()})}
// ---- 入口・流れ ----
function epOpen(key){let ep=epByKey(key||'ep1');if(!ep||!epUnlocked(ep))return;EPCUR=ep;epPreload(ep.finale);epPreload(ep.big);epPreload(ep.outro);let B0=ep.battle;if(B0){epPreload(B0.evolveSplash);epPreload(B0.foeEvolveSplash);if(B0.srSplash){epPreload(B0.srSplash.foe);epPreload(B0.srSplash.me)}}
 if(!ep.battle){epComic(ep,ep.intro,()=>epSplash(ep.big).then(()=>{if(ep.outro.length)epComic(ep,ep.outro,()=>epComplete(ep));else epComplete(ep)}));return}
 epComic(ep,ep.intro,()=>epBattleIntro(ep))}
function epBattleIntro(ep){tag.textContent='';epPreload(ep.finale);epPreload(ep.outro);let B=ep.battle,foeId=B.type==='tutorial'?B.foe:B.foe.id;
 app.innerHTML='<div class="scene epvs"><div class="sc-bg dim"></div><div class="sc-frame"></div><div class="ev-in">'
  +'<p class="ev-kicker">STORY BATTLE</p><h2 class="ev-title">'+ep.no+'　'+ep.title+'</h2>'
  +'<div class="ev-cards"><div class="ev-side"><small>'+(B.player||'悠真')+'</small>'+gcard(B.hero,0,null,'mini')+'</div><b class="ev-x">VS</b><div class="ev-side"><small>'+(B.rival||'相手')+'</small>'+gcard(foeId,0,null,'mini')+'</div></div>'
  +'<p class="ev-note">'+B.note+'</p>'
  +'<div class="rs-actions"><button class="btn-gold-s" onclick="epStartBattle(\''+ep.key+'\')">バトル開始</button><button class="btn-navy" onclick="storyMenu()">ストーリーへ戻る</button></div></div></div>'}
const TUT_ORIG=[...TUT_STEPS];
{const ts=tutorialStart;tutorialStart=function(){window.__epTut=null;TUT_STEPS.length=0;TUT_ORIG.forEach(x=>TUT_STEPS.push(x));return ts.apply(this,arguments)}}
function epGuidedStart(ep){let B=ep.battle;window.__ep=ep.key;window.__epTut=ep.key;window.__tutorial=true;window.__epEarly=false;window.__epFinShown=0;window.__epFinPending=0;window.__epEvoDone=false;window.__epHintSeen={};
 TUT_STEPS.length=0;B.steps.forEach(x=>{delete x._done;TUT_STEPS.push(x)});
 let ni=window.__noIntro;window.__noIntro=true;window.__myDeckNext=false;
 window.__storyFoe={id:B.foe.id,stage:B.foe.stage||0,shrines:B.foe.shrines||1,deck:standardDeck(B.foe.id)};start(B.hero);window.__noIntro=ni;
 try{B.setup()}catch(e){console.error(e)}render();
 TUT={i:0,el:null,ring:null,timer:null,allow:null};tutGuardOn();tutDraw();TUT.timer=setInterval(tutTick,150)}
function epStartBattle(key){let ep=epByKey(key);EPCUR=ep;ending='';let B=ep.battle;
 if(B.type==='tutorial'){window.__ep=ep.key;tutorialStart();return}
 if(B.type==='guided'){epGuidedStart(ep);return}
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
 app.innerHTML='<div class="scene resultscreen win"><div class="sc-bg dim"></div><div class="sc-frame"></div><div class="rs-in"><p class="rs-sub">'+ep.no+'</p><h2 class="rs-title"'+(ep.title.length>4?' style="font-size:calc(84vw / '+ep.title.length+')"':'')+'>'+ep.title+'</h2><p class="rs-why">'+(first?ep.no+' 完了！':ep.no+'を読み返しました。')+'</p>'
  +'<div class="rs-actions">'+(nx?'<button class="btn-gold-s" onclick="epOpen(\''+nx.key+'\')">'+nx.no+'へ</button>':'')+'<button class="'+(nx?'btn-navy':'btn-gold-s')+'" onclick="storyMenu()">ストーリーへ</button><button class="btn-navy" onclick="home()">ホーム</button></div></div></div>'}
// チュートリアル戦（第1話）の結果
{const tr=tutorialResult;tutorialResult=function(){let ep=epByKey(window.__ep);if(!ep)return tr.apply(this,arguments);
 let won=ending==='勝利';tr.apply(this,arguments);window.__tutorial=false;window.__epTut=null;
 if(won){(window.__epFinShown?Promise.resolve():epSplash(ep.finale)).then(()=>epAfterWin(ep));return}epLose(ep)}}
// ストーリーバトル（第2話〜）の結果：決着した瞬間、結果画面の代わりに決め場面を出す
{const rs=resultScreen;resultScreen=function(){let gep=window.__epTut&&epByKey(window.__epTut);
 // 誘導形式の話も、決着の瞬間（盤面の上）に決め場面を出してから結果へ
 if(gep){if(ending==='勝利'&&gep.finale.length&&!window.__epFinShown){if(window.__epFinPending)return;window.__epFinPending=1;document.querySelectorAll('.handzoom,.tut-box,.tut-ring').forEach(x=>x.style.display='none');
   epSplash(gep.finale).then(()=>{window.__epFinShown=1;window.__epFinPending=0;rs.call(this)});return}return rs.apply(this,arguments)}
 let ep=epByKey(window.__epBattle);if(!ep)return rs.apply(this,arguments);
 if(window.__epSplashDone)return;window.__epSplashDone=true;document.querySelectorAll('.ep-hint,.handzoom').forEach(x=>x.remove());
 if(ending==='勝利'){let a=document.querySelector('.arena.duel');if(a)a.style.pointerEvents='none';epSplash(ep.finale).then(()=>epAfterWin(ep))}else epLose(ep)}}
{const gr=grantReward;grantReward=function(won){if(window.__epBattle)return {won,story:true};return gr.apply(this,arguments)}}
// ---- バトル中の誘導（ゼウスのひとこと。操作は止めない）----
function epHint(html,key){if(!html||!window.__epBattle||ending)return;if(key){if(window.__epHintSeen[key])return;window.__epHintSeen[key]=1}
 document.querySelectorAll('.ep-hint').forEach(x=>x.remove());let o=document.createElement('div');o.className='ep-hint';o.innerHTML='<img src="story/portraits/guide.webp" alt=""><p><b>ゼウス</b>'+html+'</p>';
 o.onclick=()=>o.remove();document.body.appendChild(o);setTimeout(()=>{o.classList.add('out');setTimeout(()=>o.remove(),400)},6000)}
{const sl=shrineLost;shrineLost=function(side){let r=sl.apply(this,arguments);try{let ep=epByKey(window.__epBattle),H=ep&&ep.battle.hints;if(H&&!ending){
 if(side===p)setTimeout(()=>epHint(H.mineBroken,'mine'),400);else if(side===c){if(c.shrines.length===0)setTimeout(()=>epHint(H.final,'final'),500);else setTimeout(()=>epHint(H.foeBroken,'foe'),500)}}}catch(e){}return r}}
// ---- ストーリー一覧（話だけを並べる。前の話をクリアすると次が開く）----
storyMenu=function(){EPV=null;window.__ep=null;window.__storyBattle=null;window.__epBattle=null;tag.textContent='';let e=epSave();
 app.innerHTML='<div class="scene storymenu"><div class="sc-bg dim"></div><div class="sc-frame"></div><header class="sc-head"><button class="btn-back" onclick="home()">‹ ホーム</button><b>ストーリー</b><span>'+EPISODES.filter(x=>e[x.key]).length+' / '+EPISODES.length+'話</span></header>'
  +'<div class="sm-body">'+EPISODES.map(x=>{let done=!!e[x.key],open=epUnlocked(x),st=done?'clear':open?'open':'lock';
   return '<button class="sm-ch ep '+st+'" '+(open?'onclick="epOpen(\''+x.key+'\')"':'disabled')+' style="background-image:linear-gradient(90deg,#05070fd9 0%,#05070f80 34%,#05070f00 60%),url('+epV(x.thumb||x.intro[0])+')"><small>'+x.no+'</small><b>'+x.title+'</b><em>'+(done?'クリア済み（もう一度読む）':open?'読む':'前の話をクリアすると開く')+'</em></button>'}).join('')
  +'<p class="sm-note">つづきの話は準備中です。</p></div></div>'}
// 2026-12-03 ストーリー一覧：横長のサムネを縦に並べ、縦スクロールで選ぶ（1話ずつゆとりを持って）。最初は「次に読む話」が見える位置に
{const sm=storyMenu;storyMenu=function(){let r=sm.apply(this,arguments);try{let e=epSave(),body=document.querySelector('.storymenu .sm-body');if(!body)return r;
 let cur=EPISODES.findIndex(x=>epUnlocked(x)&&!e[x.key]);if(cur<0)cur=EPISODES.length-1;
 body.classList.add('ep-vlist');
 body.innerHTML='<div class="ep-vtrack" id="epTrack">'+EPISODES.map((x,i)=>{let done=!!e[x.key],open=epUnlocked(x),st=done?'clear':open?'open':'lock';
   return '<button class="ep-row '+st+(i===cur?' next':'')+'" data-i="'+i+'" '+(open?'onclick="epOpen(\''+x.key+'\')"':'disabled')+'>'
   +'<span class="ep-thumb"><img src="'+epV(x.thumb||x.intro[0])+'" alt="" loading="'+(Math.abs(i-cur)<3?'eager':'lazy')+'"></span>'
   +'<span class="ep-cap"><small>'+x.no+'</small><b>'+x.title+'</b><em>'+(done?'クリア済み・もう一度読む':open?'読む ›':IC_LOCK+(i===cur+1?'前の話をクリア':''))+'</em></span></button>'}).join('')
  +'<p class="sm-note">つづきの話は準備中です。</p></div>';
 let T=body.querySelector('#epTrack'),c=T.children[cur];
 // まとめ画像から切り出すサムネ（第10話）・タイトルが絵に入っているサムネは16:9で全体を見せ、文字は話数と状態だけ
 EPISODES.forEach((x,i)=>{let row=T.children[i];if(!row)return;if(/#\d/.test(x.thumb||'')){let th=row.querySelector('.ep-thumb');th.innerHTML='';th.appendChild(epCropEl(x.thumb))}if(x.thumbHasTitle)row.classList.add('titled')});
 requestAnimationFrame(()=>{if(c&&cur>0)T.scrollTop=Math.max(0,c.offsetTop-T.clientHeight*0.25)})}catch(err){}return r}}

// ==== 話ごとのバトル演出（第3話：ゲージ案内・進化の案内・進化の瞬間に大ゴマ）====
const epCurBattle=()=>{let ep=epByKey(window.__epBattle)||epByKey(window.__epTut);return ep?ep.battle:null};
{const ap=aiSkillPlan;aiSkillPlan=function(f,k,ph){let B=epCurBattle();if(B&&B.bindMinions&&f===c&&k&&k.kind==='bind'){let t=mates(p).filter(u=>!u.bindNext&&atkOf(u)>=1).sort((a,b)=>atkOf(b)-atkOf(a))[0];return t?{t}:null}return ap.apply(this,arguments)}}
{const sk=strike;strike=async function(f,u,d,v){let B=epCurBattle();
 let ks=B&&(typeof B.keepShrine==='function'?B.keepShrine():B.keepShrine);if(B&&(ks||B.spareHero)&&f===c&&d===p&&((!v&&p.shrines.length<=ks)||(v&&v.hero&&(typeof B.spareHero==='function'?B.spareHero():B.spareHero)))){let t=mates(p).filter(x=>x.hp>0&&!x.dodge).sort((a,b)=>a.hp-b.hp)[0];if(!t){u.used=true;return}v=t}
 return sk.call(this,f,u,d,v)}}
{const pv=playAwakenVideo;playAwakenVideo=function(){if(window.__noAwakenVideo)return Promise.resolve(false);return pv.apply(this,arguments)}}
{const au=ascendUI;ascendUI=async function(f){let B=epCurBattle();
 if(B&&B.evolveSplash&&f===p&&p.stage===0&&canEvolve(p)&&!busy&&!window.__epEvoDone){window.__epEvoDone=true;document.querySelectorAll('.ep-hint,.ep-modal').forEach(x=>x.remove());
  busy=true;render();await epSplash(B.evolveSplash,3000);busy=false;window.__noAwakenVideo=true;
  try{await au.apply(this,arguments)}finally{window.__noAwakenVideo=false}
  try{B.afterEvolve&&B.afterEvolve()}catch(e){}render();if(B.hints&&B.hints.evolved)epHint(B.hints.evolved,'evolved');return}
 return au.apply(this,arguments)}}
function epModal(html,ok){document.querySelectorAll('.ep-modal,.ep-hint').forEach(x=>x.remove());let o=document.createElement('div');o.className='ep-modal';o.setAttribute('role','dialog');
 o.innerHTML='<div class="em-in"><img src="story/portraits/guide.webp" alt=""><p><b>ゼウス</b>'+html+'</p><button class="btn-gold-s">わかった</button></div>';
 o.querySelector('button').onclick=()=>{o.remove();ok&&ok()};document.body.appendChild(o)}
{const rr=render;render=function(){let r=rr.apply(this,arguments);try{let B=epCurBattle();if(B&&B.hints&&!ending&&p){let H=B.hints;
  if(window.__epGauge==null)window.__epGauge=p.gauge||0;
  if(p.stage===0&&p.gauge>window.__epGauge&&H.gauge){let n=p.gauge;setTimeout(()=>epHint(n>=ASCEND.evolve.gauge&&H.gaugeFull?H.gauge(n)+'<br>'+H.gaugeFull:H.gauge(n),'g'+n),300)}
  window.__epGauge=p.gauge||0;
  if(B.guideEvolve&&p.stage===0){let can=canEvolve(p)&&turn===p&&!busy;
   if(can&&!window.__epHintSeen.ready&&!document.querySelector('.handzoom,.ep-modal,.cm-splash')){window.__epHintSeen.ready=1;epModal(H.evolveReady)}
   document.querySelectorAll('[onclick*="ascendUI(p)"]').forEach(b=>b.classList.toggle('tut-glow',can))}}}catch(e){}return r}}
{const sb=epStartBattle;epStartBattle=function(key){window.__epGauge=null;window.__epEvoDone=false;window.__epEarly=false;window.__epHintSeen={};return sb.apply(this,arguments)}}

// 第1話：相手は攻撃しない・神殿が割れても静かに手札へ（AIが「使わない」を選ぶだけ。ルールは同じ）
const epGuidedB=()=>{let ep=epByKey(window.__epTut);return ep?ep.battle:null};
{const aa=aiAttack;aiAttack=async function(f){let B=epGuidedB();if(B&&B.quietFoe&&f===c)return;return aa.apply(this,arguments)}}
{const bo=breachOne;breachOne=async function(f,k){let B=epGuidedB();if(B&&B.quietFoe&&f===c){f.hand.push(k);return}return bo.apply(this,arguments)}}
// 第2話：早めに自分の神殿が割れる場面を作る（相手の主神が最初に攻撃できる番で、神殿をねらう）
{const aa=aiAttack;aiAttack=async function(f){let B=epCurBattle();
 if(B&&B.earlyBreak&&f===c&&!window.__epEarly&&p.shrines.length>=3&&!ending){let h=heroOf(c);if(h&&!h.used&&h.hp>0&&!sickOf(c,h)){window.__epEarly=true;await strike(c,h,p,null)}}
 return aa.apply(this,arguments)}}
// 第2話：破殿解放の瞬間に一度止めて案内。自分の操作で「使う」を押す（手札に加えるは押せない）
new MutationObserver(()=>{let B=epCurBattle();if(!B||!B.guideBreach)return;let z=document.querySelector('.handzoom.breach');if(!z||z.__ep)return;
 let use=z.querySelector('.hz-btn.gold:not([disabled])'),hand=z.querySelector('[data-a=hand]');if(!use||!hand)return;z.__ep=1;
 hand.disabled=true;hand.style.opacity=.35;if(window.__epTut)return;if(window.__epHintSeen.breach)return;window.__epHintSeen.breach=1;epModal(B.hints.breach,()=>{use.classList.add('tut-glow')})}).observe(document.body,{childList:true,subtree:true});
// 話の画面（四コマ・完了・敗北）を出したあとは、バトルの描き直しが残っていても上書きしない
{const r0=render;render=function(){if(window.__epScene)return;return r0.apply(this,arguments)}}
{const s0=start;start=function(){window.__epScene=false;return s0.apply(this,arguments)}}
{for(const n of ['epComic','epComplete','epLose','epBattleIntro']){const f0=window[n];window[n]=function(){window.__epScene=true;return f0.apply(this,arguments)}}}
{const h0=home;home=function(){window.__epScene=false;return h0.apply(this,arguments)}}
{const m0=storyMenu;storyMenu=function(){window.__epScene=false;return m0.apply(this,arguments)}}

// ==== 第5話：特性の説明（最初だけ）・コダマの強制進化・SR覚醒の瞬間に大ゴマ ====
{const sb=epStartBattle;epStartBattle=function(key){let r=sb.apply(this,arguments);let ep=epByKey(key),B=ep&&ep.battle;
 if(B&&B.traitModal){setTimeout(()=>{if(!ending&&window.__epBattle===key)epModal(B.traitModal)},calm()?300:2400)}return r}}
{const bg=begin;begin=function(f){let r=bg.apply(this,arguments);try{let B=epCurBattle(),F=B&&B.forceFoeAscend;
 if(F&&f===c&&!ending){if(c.stage===0&&c.turns>=F.evolveTurn){c.gauge=Math.max(c.gauge||0,ASCEND.evolve.gauge);c.mp=Math.max(c.mp,ASCEND.evolve.cost)}
  else if(c.stage===1&&c.turns>=F.awakenTurn){c.shrineBroken=true;c.mp=Math.max(c.mp,ASCEND.awaken.cost)}}}catch(e){}return r}}
{const au=ascendUI;ascendUI=async function(f){let B=epCurBattle();
 if(B&&B.foeEvolveSplash&&f===c&&c.stage===0&&canEvolve(c)){document.querySelectorAll('.ep-hint,.ep-modal').forEach(x=>x.remove());let was=busy;busy=true;render();await epSplash(B.foeEvolveSplash,3000);busy=was;
  window.__noAwakenVideo=true;try{return await au.apply(this,arguments)}finally{window.__noAwakenVideo=false}}
 return au.apply(this,arguments)}}
{const au=ascendUI;ascendUI=async function(f){let B=epCurBattle(),S=B&&B.srSplash;
 if(S&&f&&f.stage===1&&canAwaken(f)&&!(f===p&&busy)){let list=f===p?S.me:S.foe;document.querySelectorAll('.ep-hint,.ep-modal').forEach(x=>x.remove());
  let was=busy;busy=true;render();await epSplash(list,3000);busy=was;window.__noAwakenVideo=true;try{return await au.apply(this,arguments)}finally{window.__noAwakenVideo=false}}
 return au.apply(this,arguments)}}

// ==== 2026-12-02 管理者モード（設定の⚙）：ストーリーの全話を開放。セーブ内容は変えない ====
{const eu0=epUnlocked;epUnlocked=function(ep){return (typeof isAdmin==='function'&&isAdmin())||eu0.apply(this,arguments)}}

// ==== 2026-12-03 第7話の仕組み：時間切れの引き分け／バトル途中の大ゴマ ====
const epDrawB=()=>{let ep=epByKey(window.__epBattle);return ep&&ep.battle.draw?ep:null};
// 大ゴマ：動画があれば動画（6秒）。動画が使えないときは静止画を「ぼかし→くっきり（2秒）・約3秒見せる・次へ溶け合う・最後は0.7秒で暗転」。揺れなし
function epBigPanels(o){return new Promise(done=>{let lite=typeof isLite==='function'&&isLite(),rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let w=document.createElement('div');w.className='ep-big';document.body.appendChild(w);let fin=false;
 if(o.skip){let sb=document.createElement('button');sb.className='ep-big-skip';sb.textContent='スキップ';sb.onclick=e=>{e.stopPropagation();w.querySelectorAll('video').forEach(x=>{try{x.pause()}catch(er){}});close()};w.appendChild(sb)}
 const close=()=>{if(fin)return;fin=true;w.classList.add('out');setTimeout(()=>{w.remove();done()},720)};
 let stillsOn=false;const stills=()=>{if(stillsOn||fin)return;stillsOn=true;w.querySelectorAll('video').forEach(x=>{try{x.pause()}catch(e){}x.remove()});w.classList.remove('vid');let L=(o.images||[]).map(src=>{let el=epCropEl(src,'bp');if(o.fade)el.style.transitionDuration=(o.fade/1000)+'s';w.insertBefore(el,w.querySelector('.ep-big-skip'));return el});if(!L.length){close();return}
  let k=-1,holdT=0,fading=false;
  const step=()=>{clearTimeout(holdT);k++;if(k>=L.length){close();return}fading=true;if(k>0)L[k-1].classList.add('gone');L[k].classList.add('on');
   setTimeout(()=>{fading=false;holdT=setTimeout(step,o.hold||3000)},rm?300:(o.fade||2000))};
  w.onclick=()=>{if(!fading&&!fin)step()};   // 見せている間のタップで次へ（溶けている最中は進めない）
  requestAnimationFrame(()=>requestAnimationFrame(step))};
 if(lite||!o.video){stills();return}
 let v=(EP_VID[o.video]&&!EP_VID[o.video].parentNode)?EP_VID[o.video]:document.createElement('video');if(!v.src)v.src=o.video;v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';try{v.currentTime=0}catch(e){}w.classList.add('vid');w.insertBefore(v,w.querySelector('.ep-big-skip'));
 // 音つきの動画は、音量設定に合わせて音を出す（音が出せないときは無音で流す）
 let snd=null;try{snd=soundCfg()}catch(e){}if(o.sound&&snd&&!snd.muted&&snd.volume>0){v.muted=false;v.volume=Math.min(1,snd.volume)}
 let started=false,to=setTimeout(()=>{if(!started){try{v.pause()}catch(e){}stills()}},3000);
 v.addEventListener('playing',()=>{started=true;clearTimeout(to);requestAnimationFrame(()=>w.classList.add('show'))},{once:true});
 v.addEventListener('ended',()=>close(),{once:true});
 v.addEventListener('error',()=>{if(!started){clearTimeout(to);stills()}},{once:true});
 let pr=v.play();if(pr&&pr.catch)pr.catch(()=>{if(started)return;if(!v.muted){v.muted=true;let p2=v.play();if(p2&&p2.catch)p2.catch(()=>{if(!started){clearTimeout(to);stills()}});return}clearTimeout(to);stills()})})}
const EP_VID={};
// バトル開始時に大ゴマの素材を先に読み込んでおく（出す瞬間に引っかからないように）
function epPreloadBig(o){if(!o)return;epPreload(o.images||[]);if(o.video&&!EP_VID[o.video]&&!(typeof isLite==='function'&&isLite())){let v=document.createElement('video');v.preload='auto';v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.src=o.video;try{v.load()}catch(e){}EP_VID[o.video]=v}}
// ライガ（自分の主神）の攻撃が初めてハヤテ（相手の主神）に当たった瞬間：バトルを止めて大ゴマ → 再開
{const sk=strike;strike=async function(f,u,d,v){let ep=epByKey(window.__epBattle),B=ep&&ep.battle,hp0=v&&v.hp,sh0=d&&d.shrines&&d.shrines.length;
 let r=await sk.apply(this,arguments);
 try{if(B&&B.bigOnHeroHit&&!window.__epBigShown&&f===p&&d===c&&u&&u.hero&&v&&v.hero&&(v.hp<hp0||d.shrines.length<sh0)&&!window.__NOR){window.__epBigShown=1;
  let wasBusy=busy;busy=true;document.querySelectorAll('.handzoom,.tapview,.ep-hint').forEach(x=>x.remove());
  await epBigPanels(B.bigOnHeroHit);busy=wasBusy;if(!ending)render()}}catch(e){}
 return r}}
{const sb=epStartBattle;epStartBattle=function(key){window.__epBigShown=0;window.__epDrawShown=0;let r=sb.apply(this,arguments);try{let ep=epByKey(key),B=ep&&ep.battle;if(B){epPreloadBig(B.bigOnHeroHit);epPreloadBig(B.bigOnFoeEvolve);epPreload(ep.outro)}}catch(e){}return r}}
// 第8話：相手の主神が進化した瞬間（進化の演出が終わったところ）でバトルを止めて大ゴマ → 再開
{const au=ascendUI;ascendUI=async function(f){let ep=epByKey(window.__epBattle),B=ep&&ep.battle,st=f&&f.stage;let r=await au.apply(this,arguments);
 try{if(B&&B.bigOnFoeEvolve&&f===c&&st===0&&c.stage===1&&!window.__epBigShown&&!ending&&!window.__NOR){window.__epBigShown=1;let wasBusy=busy;busy=true;
  document.querySelectorAll('.handzoom,.tapview,.ep-hint').forEach(x=>x.remove());await epBigPanels(B.bigOnFoeEvolve);busy=wasBusy;if(!ending)render()}}catch(e){}
 return r}}
// 負けても先へ進める話（第8話）：敗北画面に「続きを読む」を足す
{const el=epLose;epLose=function(ep){let r=el.apply(this,arguments);try{if(ep&&ep.battle.loseContinue){let A=document.querySelector('.resultscreen .rs-actions');if(A){let b=document.createElement('button');b.className='btn-navy';b.textContent='続きを読む';b.onclick=()=>epAfterWin(ep);A.insertBefore(b,A.children[1]||null)}
  let why=document.querySelector('.resultscreen .rs-why');if(why)why.textContent='もう一度挑戦するか、このまま続きを読むかを選べます。'}}catch(e){}return r}}
// 時間切れ：決めたラウンド数を終えて自分の番が来たら、引き分けで終わる
{const bg=begin;begin=function(f){let r=bg.apply(this,arguments);try{let ep=epDrawB();if(ep&&f===p&&!ending&&round>ep.battle.draw.rounds){ending='引き分け';latest='時間切れ'}}catch(e){}return r}}
// 決着（勝ち・負け・時間切れ）はすべて「引き分け」として、時間切れの表示 → 締めの四コマ → 完了
{const rs=resultScreen;resultScreen=function(){let ep=epDrawB();if(!ep)return rs.apply(this,arguments);
 if(window.__epDrawShown)return;window.__epDrawShown=1;window.__epSplashDone=true;document.querySelectorAll('.ep-hint,.handzoom,.tapview,.ep-timer').forEach(x=>x.remove());
 let a=document.querySelector('.arena.duel');if(a)a.style.pointerEvents='none';
 const show=()=>{let o=document.createElement('div');o.className='ep-timeup';o.innerHTML='<div><b>時間切れ</b><span>引き分け</span></div>';document.body.appendChild(o);
  setTimeout(()=>{o.classList.add('out');setTimeout(()=>{o.remove();epAfterWin(ep)},700)},2200)};
 // 大ゴマをまだ見ていなければ、ここで見せてから（話の流れを欠かさないため）
 if(!window.__epBigShown&&ep.battle.bigOnHeroHit){window.__epBigShown=1;epBigPanels(ep.battle.bigOnHeroHit).then(show)}else show()}}
// 残りラウンドの表示（バトル画面の上部・押せない）
{const rd=render;render=function(){let r=rd.apply(this,arguments);try{let ep=epDrawB(),t=document.querySelector('.ep-timer');
 if(ep&&!ending&&document.querySelector('.arena.duel')){if(!t){t=document.createElement('div');t.className='ep-timer';document.body.appendChild(t)}let n=Math.max(1,ep.battle.draw.rounds-round+1);t.textContent=n===1?'このラウンドで時間切れ':'時間切れまで あと'+n+'ラウンド';t.classList.toggle('last',n===1)}
 else if(t)t.remove()}catch(e){}return r}}

// 原稿（まとめ画像）から位置で切り出した要素を作る：'画像#x,y,幅,高さ,全体の幅'。# が無ければ普通の画像
function epCropEl(src,cls){let m=/^(.*)#(\d+),(\d+),(\d+),(\d+)(?:,(\d+))?$/.exec(src);let i=new Image();i.alt='';i.decoding='async';
 if(!m){i.src=epV(src);if(cls)i.classList.add(cls);return i}
 let[,u,x,y,w,h,W]=m;x=+x;y=+y;w=+w;h=+h;W=+(W||0);i.src=epV(u);let box=document.createElement('div');box.className='cm-crop'+(cls?' '+cls:'');box.style.aspectRatio=w+'/'+h;box.style.setProperty('--ar',w/h);
 const fit=()=>{let WW=W||i.naturalWidth;if(!WW)return;i.style.width=(WW/w*100)+'%';i.style.marginLeft=(-x/w*100)+'%';i.style.marginTop=(-y/w*100)+'%'};
 if(W)fit();else i.addEventListener('load',fit,{once:true});box.appendChild(i);return box}
// 第10話：ライガが一度攻撃したあと、ハヤテ（相手の主神）の最初の攻撃が決まった瞬間、ダメージの前にMUSE演出 → 終わったら（スキップでも）その攻撃を1回だけ処理
{const sk=strike;strike=async function(f,u,d,v){let ep=epByKey(window.__epBattle),B=ep&&ep.battle;
 try{if(B&&B.museOnFoeAttack&&!window.__NOR){
  if(f===p&&u&&u.hero)window.__epRaigaHit=1;
  else if(f===c&&u&&u.hero&&(window.__epRaigaHit||B.museOnFoeAttack.anyTime)&&!window.__epBigShown&&!ending){window.__epBigShown=1;let wasBusy=busy;busy=true;
   document.querySelectorAll('.handzoom,.tapview,.ep-hint').forEach(x=>x.remove());await epBigPanels(B.museOnFoeAttack);busy=wasBusy}}}catch(e){}
 return sk.apply(this,arguments)}}
{const sb=epStartBattle;epStartBattle=function(key){window.__epRaigaHit=0;let r=sb.apply(this,arguments);try{let B=epByKey(key)&&epByKey(key).battle;if(B&&B.museOnFoeAttack)epPreloadBig(B.museOnFoeAttack);if(B&&B.finishVideo)epPreloadBig(B.finishVideo)}catch(e){}return r}}
// 練習試合：勝っても負けても、結果を少し見せてから感想戦へ（勝ったときは勝利用の差分コマ）
{const rs=resultScreen;resultScreen=function(){let ep=epByKey(window.__epBattle);if(!ep||!ep.battle.practice)return rs.apply(this,arguments);
 if(window.__epPracDone)return;window.__epPracDone=1;window.__epSplashDone=true;let won=ending==='勝利';
 document.querySelectorAll('.ep-hint,.handzoom,.tapview').forEach(x=>x.remove());let a=document.querySelector('.arena.duel');if(a)a.style.pointerEvents='none';
 if(ep.outroWin&&ep.outroLose)ep.outro=won?ep.outroWin:ep.outroLose;epPreload(ep.outro);
 const show=()=>{let o=document.createElement('div');o.className='ep-timeup';o.innerHTML='<div><b>'+(won?'勝ち':'負け')+'</b><span>'+(ep.battle.practiceLabel||'練習試合 終了')+'</span></div>';document.body.appendChild(o);
  setTimeout(()=>{o.classList.add('out');setTimeout(()=>{o.remove();epAfterWin(ep)},700)},2000)};
 // 決着の瞬間の動画 → 勝ち／負けの表示 → 感想戦
 if(ep.battle.finishVideo)epBigPanels(ep.battle.finishVideo).then(show);else show()}}
{const sb=epStartBattle;epStartBattle=function(){window.__epPracDone=0;return sb.apply(this,arguments)}}

// 第二弾のカードをまだ使わない話（第11話）：その話の対戦だけ、主神の標準デッキから第二弾のカードを抜き、同じ枚数を既存カードで埋める
{const PACK2_RE=/^(zs|ps|an|od|lk)-/;const sd=standardDeck;standardDeck=function(id){let d=sd.apply(this,arguments);try{let ep=epByKey(window.__epBattle);
 if(ep&&ep.battle.noPack2&&Array.isArray(d)){let keep=d.filter(k=>!(typeof k==='string'&&PACK2_RE.test(k))),pool=keep.filter(k=>!/^g\d+$/.test(k)),n=d.length-keep.length,cnt={};
  keep.forEach(k=>cnt[k]=(cnt[k]||0)+1);let i=0;while(n>0&&pool.length&&i<500){let k=pool[i%pool.length];if((cnt[k]||0)<3){keep.push(k);cnt[k]=(cnt[k]||0)+1;n--}i++}return keep}}catch(e){}return d}}

// ==== 2026-12-04 第12話：先に神殿を1枚割られたら終わり → 大ゴマ → 種明かし ====
{const sb=epStartBattle;epStartBattle=function(key){window.__epSh0=null;window.__epEndDone=0;let r=sb.apply(this,arguments);try{let B=epByKey(key)&&epByKey(key).battle;if(B&&B.endBig){epPreloadBig(B.endBig);epPreload(epByKey(key).outro)}}catch(e){}return r}}
{const rd=render;render=function(){let r=rd.apply(this,arguments);try{let ep=epByKey(window.__epBattle),B=ep&&ep.battle;
 if(B&&B.shrineLoseEnd&&p&&!ending&&!window.__NOR&&document.querySelector('.arena.duel')){if(window.__epSh0==null)window.__epSh0=p.shrines.length;
  else if(p.shrines.length<window.__epSh0){ending='敗北';latest='朔が先に神殿を1枚割った';setTimeout(()=>{try{render()}catch(e){}},0)}}}catch(e){}return r}}
{const rs=resultScreen;resultScreen=function(){let ep=epByKey(window.__epBattle);if(!ep||!ep.battle.endBig)return rs.apply(this,arguments);
 if(window.__epEndDone)return;window.__epEndDone=1;window.__epSplashDone=true;document.querySelectorAll('.ep-hint,.handzoom,.tapview,.ep-timer').forEach(x=>x.remove());
 let a=document.querySelector('.arena.duel');if(a)a.style.pointerEvents='none';epBigPanels(ep.battle.endBig).then(()=>epAfterWin(ep))}}
