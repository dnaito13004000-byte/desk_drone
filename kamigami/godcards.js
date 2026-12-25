// ==== 主神カード15枚：データ定義と重ね表示 ====
// 数値はここだけで持つ。効果文の {名前} は fx の値で置き換えて表示するので、数値を変えると表示と対戦中の強さが一緒に変わる。
// 画像（dist/cards/<神>/0x-*.png）は加工せず、その上に攻撃力・体力・効果文・進化条件を重ねる。

// 進化・覚醒の条件（全主神共通）
const ASCEND={evolve:{gauge:3,cost:3},awaken:{cost:2}};
const STAGE_RULE=[
 '進化：ゲージ{gauge}＋神力{cost}',   // N形態に表示
 '覚醒：神殿が割れた後＋神力{cost}',  // R形態に表示
 '最終形態'];                        // SR形態に表示
// 2026-11-28 主神の効果を色の役割に合わせて書き換え（天象＝守り／烈火＝バトル／奔流＝場のコントロール／大地＝神力ブースト／神秘＝墓地）
// 新しい fx：barrier=結界の軽減量／wall=味方全体の常時軽減／shrineWall=自分の神殿への軽減／grow=神力の最大値を増やす量／selfHeal=自分の回復量
//  pureSecond=2回目の攻撃で相手の『攻撃されたとき』の効果を受けない／bind=水縛り／swirl=渦巻／tide=天潮／sac=生贄の冥火のダメージ／doom=幽冥
// （旧）fx の意味：bolt=雷撃のダメージ（神力cost・敵1体）／heal=芽吹きの回復量（神力cost・味方1体）／fox=冥火で下げる攻撃力（神力cost・敵1体）
//  overflow=攻撃の余ったダメージが敵の主神へ／regen=自分のターンのはじめに味方全体を回復／extra=攻撃した相手への追加ダメージ
//  attacks=1ターンの攻撃回数／second=2回目の攻撃力の減少量／haste=出たターンから攻撃／pierce='hero'（主神と神殿へすり抜け）・'all'
//  shadow=影分身（自分への攻撃を1回ダメージ0）／shadowRevive=影分身が自分のターンのはじめに復活
const GOD_CARDS={
 2:{key:'raiga',name:'ライガ',type:'天象',stages:[
  {rank:'N',name:'幼神ライガ',atk:3,hp:8,skill:'結界',cost:1,fx:{barrier:1},text:'結界（神力{cost}）：味方1体は次の相手のターンまで、受けるダメージが{barrier}減る'},
  {rank:'R',name:'雷鼓解放ライガ',atk:4,hp:11,skill:'雷壁',cost:1,fx:{barrier:2,wall:1},text:'雷壁：味方全体が受けるダメージを{wall}減らす。結界（神力{cost}）は、味方1体の受けるダメージを{barrier}減らす'},
  {rank:'SR',name:'天穿雷神ライガ',atk:6,hp:14,skill:'天守',cost:1,fx:{barrier:2,wall:2,shrineWall:2},text:'天守：味方と自分の神殿が受けるダメージを{wall}減らす。結界（神力{cost}）は{barrier}減らす'}]},
 5:{key:'kodama',name:'コダマ',type:'大地',stages:[
  {rank:'N',name:'幼神コダマ',atk:2,hp:10,skill:'芽吹き',cost:2,fx:{grow:1,selfHeal:0},text:'芽吹き（神力{cost}）：神力を{grow}増やす'},
  {rank:'R',name:'樹脈解放コダマ',atk:3,hp:13,skill:'樹脈',cost:2,fx:{grow:1,selfHeal:2},text:'樹脈（神力{cost}）：神力を{grow}増やし、このカードの体力を{selfHeal}回復する'},
  {rank:'SR',name:'万象樹神コダマ',atk:4,hp:17,skill:'千樹',cost:2,fx:{grow:1,selfHeal:3},text:'千樹（神力{cost}）：神力を{grow}増やし、このカードの体力を{selfHeal}回復する'}]},
 0:{key:'kagura',name:'カグラ',type:'烈火',stages:[
  {rank:'N',name:'幼神カグラ',atk:4,hp:6,skill:'火の拳',fx:{extra:1},text:'火の拳：攻撃した相手に追加で{extra}ダメージ'},
  {rank:'R',name:'炎拳解放カグラ',atk:5,hp:8,skill:'烈火連撃',fx:{attacks:2,second:2},text:'烈火連撃：1ターンに{attacks}回攻撃できる（2回目は攻撃力−{second}）'},
  {rank:'SR',name:'熔獅神カグラ',atk:7,hp:10,skill:'獅子王',fx:{attacks:2,pureSecond:true},text:'獅子王：{attacks}回攻撃できる。2回目の攻撃では、相手の『攻撃されたとき』に発動する効果を受けない'}]},
 3:{key:'hayate',name:'ハヤテ',type:'奔流',stages:[
  {rank:'N',name:'幼神ハヤテ',atk:3,hp:6,skill:'水縛り',cost:1,fx:{bind:true},text:'水縛り（神力{cost}）：敵1体は、次の相手のターンに攻撃できない'},
  {rank:'R',name:'風翼解放ハヤテ',atk:4,hp:8,skill:'渦巻',fx:{swirl:true},text:'渦巻：自分のターン開始時、敵のしもべ1体は次の相手のターンに攻撃できない'},
  {rank:'SR',name:'蒼翼神ハヤテ',atk:5,hp:11,skill:'天潮',fx:{tide:true},text:'天潮：自分のターン開始時、相手のしもべ1体を手札に戻す'}]},
 10:{key:'oboro',name:'オボロ',type:'神秘',stages:[
  {rank:'N',name:'幼神オボロ',atk:2,hp:7,skill:'生贄の冥火',cost:1,fx:{sac:2},text:'生贄の冥火（神力{cost}）：自分のしもべ1体と、相手のカード1体に{sac}ダメージ。自分のしもべがいないと使えない'},
  {rank:'R',name:'魔紋解放オボロ',atk:3,hp:9,skill:'生贄の冥火',cost:1,fx:{sac:3,slayer:true,graveCall:true},text:'生贄の冥火（神力{cost}）：自分のしもべ1体と、相手のカード1体に{sac}ダメージ。自分のしもべがいないと使えない。スレイヤー（1ターンに1回）。ダメージを受けたとき、自分の墓地のコスト1〜2のしもべ1体を無料で召喚する（1ターンに1回）'},
  {rank:'SR',name:'幽冥魔神オボロ',atk:4,hp:12,skill:'幽冥',cost:3,fx:{doom:true,slayer:true,graveCall:true},text:'幽冥（神力{cost}）：相手のしもべ1体を破壊する。自分の墓地のしもべ1体を手札に戻す。スレイヤー（1ターンに1回）。ダメージを受けたとき、自分の墓地のコスト1〜2のしもべ1体を無料で召喚する（1ターンに1回）'}]}
};
const HERO_IDS=[2,5,0,3,10];
const STAGE_FILES=['01-child-N.webp','02-awakened-R.webp','03-final-SR.webp'];
// layout.json と同じ内容（cards/layout.json が読めればそちらで上書きする）
let CARD_LAYOUT={canvasPx:[591,887],outerBoundsPx:{attack:[16.5,761.5,97,97],health:[477.5,761.5,97,97],effect:[118,744,355,113],evolution:[58,703,475,31]},safeTextBoundsPx:{attack:[37,788,56,44],health:[498,788,56,44],effect:[132,756,327,89],evolution:[78,708,435,21]}};
try{fetch('cards/layout.json').then(r=>r.ok?r.json():null).then(j=>{if(j&&j.safeTextBoundsPx){CARD_LAYOUT=j;document.querySelectorAll('.gc').forEach(placeBoxes);fitCards()}}).catch(()=>{})}catch(e){}

const tpl=(t,v)=>String(t).replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?v[k]:m);
function stageOf(id,st){return GOD_CARDS[id].stages[st]}
function stageText(id,st){let s=stageOf(id,st);return tpl(s.text,{...s.fx,cost:s.cost})}
function ruleText(st){return tpl(STAGE_RULE[st],st===0?ASCEND.evolve:ASCEND.awaken)}
const CARD_V='?v=c2'; // カード絵を焼き直したら上げる（tools/cardframe）
function cardImg(id,st){return 'cards/'+GOD_CARDS[id].key+'/'+STAGE_FILES[st]+CARD_V}
function pct(b){let [W,H]=CARD_LAYOUT.canvasPx;return 'left:'+(b[0]/W*100)+'%;top:'+(b[1]/H*100)+'%;width:'+(b[2]/W*100)+'%;height:'+(b[3]/H*100)+'%'}
// 主神カード1枚。live＝対戦中の値（攻撃力・現在/最大体力）
function gcard(id,st,live,cls='',short=false){let s=stageOf(id,st),VL=VESSEL_LAYOUT[id],B=VL?VL.safe:CARD_LAYOUT.safeTextBoundsPx;if(VL)cls+=' vessel';
  atk=live?live.atk:s.atk,hp=live?'<b class="cur">'+Math.max(0,live.hp)+'</b>':s.hp,weak=live&&live.weak;
 return '<span class="gc '+cls+'" data-id="'+id+'" data-st="'+st+'"><img src="'+cardImg(id,st)+'" alt="'+s.name+'" draggable="false"'+(window.__lazyImg?' loading="lazy"':'')+'>'+rubyBand(s.name,true)
 +statIcon('atk',atk,weak,null,VL&&VL.outer)
 +statIcon('hp',live?Math.max(0,live.hp):s.hp,false,live?live.max:null,VL&&VL.outer)
 +'<span class="gb eff" data-k="effect" style="'+pct(B.effect)+'"><i class="fit ml">'+(short?s.skill+(s.cost&&!s.fx.wall?'（神力'+s.cost+'）':''):stageText(id,st))+'</i></span>'
 +'<span class="gb evo" data-k="evolution" style="'+pct(B.evolution)+'"><i class="fit one" data-r=".9">'+ruleText(st)+'</i></span>'+(st===2||st===4?'<i class="holo"></i>':'')+'</span>'}
function placeBoxes(gc){let B=CARD_LAYOUT.safeTextBoundsPx;gc.querySelectorAll('.gb').forEach(b=>{if(B[b.dataset.k])b.setAttribute('style',pct(B[b.dataset.k]))})}
// 文字を安全範囲に収める：箱の高さから始めて、はみ出す間は小さくする
// ---- 効果文の改行：1〜3行のうち、枠をいちばん大きな文字で埋められる分け方を選ぶ ----
// 改行してよいのは「：、。」の後・「（」の前・助詞の後など意味の切れ目だけ（語の途中では切らない）
const BREAK_STRONG=/[：:、。，）)」』]/, OPEN_PAREN=/[（(「『]/,
 PARTICLE=/^(は|を|に|で|が|と|も|へ|から|まで|より|だけ|ずつ|して|たら|ると|ても|ば)$/;
let measureCtx=null;
function textW(t,font){measureCtx=measureCtx||document.createElement('canvas').getContext('2d');measureCtx.font=font;return measureCtx.measureText(t).width}
function breakPoints(t){let pts=[],seg=null;try{seg=new Intl.Segmenter('ja',{granularity:'word'})}catch(e){}
 for(let i=1;i<t.length;i++){let a=t[i-1],b=t[i];
  if(BREAK_STRONG.test(a)&&!BREAK_STRONG.test(b))pts.push({i,s:3});
  else if(OPEN_PAREN.test(b))pts.push({i,s:2})}
 if(seg){let pos=0;for(const w of seg.segment(t)){pos=w.index+w.segment.length;if(pos<t.length&&PARTICLE.test(w.segment)&&!BREAK_STRONG.test(t[pos])&&!pts.some(p=>p.i===pos))pts.push({i:pos,s:1})}}
 return pts.sort((x,y)=>x.i-y.i)}
function layoutLines(el){let t=el.dataset.t;if(t==null){t=el.textContent;el.dataset.t=t}
 let box=el.parentElement,[bw,bh]=boxSize(box),W=bw*.96,H=bh*.94;if(!W||!H)return;
 let cs=getComputedStyle(el),font=cs.fontWeight+' 100px '+cs.fontFamily,LH=1.22,pts=breakPoints(t),best=null;
 let tryCut=(cuts,pen)=>{let lines=[],p=0;for(const c of cuts){lines.push(t.slice(p,c));p=c}lines.push(t.slice(p));
  let wmax=Math.max(...lines.map(l=>textW(l,font)))/100,fs=Math.min(W/wmax,H/(lines.length*LH)),inner=lines.reduce((n,l)=>n+(l.slice(0,-1).match(/[：:。]/g)||[]).length,0),score=fs*pen*Math.pow(.9,lines.length>1?inner:0);
  if(!best||score>best.score)best={score,fs,lines}};
 const P=[0,.85,.95,1];tryCut([],1);
 for(const a of pts){tryCut([a.i],P[a.s]);
  for(const b of pts){if(b.i<=a.i+1)continue;tryCut([a.i,b.i],P[a.s]*P[b.s]*.98);
   for(const c of pts)if(c.i>b.i+1)tryCut([a.i,b.i,c.i],P[a.s]*P[b.s]*P[c.s]*.97)}}
 el.innerHTML=best.lines.map(l=>'<span class="ln">'+(window.kwFace||String)(l.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]))+'</span>').join('');
 el.style.lineHeight=LH;renderScaled(el,best.fs,1,box)}
// 端末の最小文字サイズに負けないよう、文字は10px以上で描いて縮小表示する。最後に実際の表示範囲で確認して、はみ出す間は縮める
const BASE_PX=10;
function renderScaled(el,fs,kx,box){let base=Math.max(fs,BASE_PX),s=fs/base,[bw,bh]=boxSize(box);el.style.fontSize=base+'px';
 let set=()=>el.style.transform='translate(-50%,-50%) scale('+(s*kx)+','+s+')';set();
 // 大きさの確認はレイアウト上の寸法で行う（演出の回転・拡大の途中でも正しく測れる）
 let w=el.offsetWidth,h=el.offsetHeight;for(let i=0;i<40&&(w*s*kx>bw+.3||h*s>bh+.3);i++){s*=.95;set()}}
// 箱の大きさ：transform の影響を受けないレイアウト上の寸法
function boxSize(box){let cs=getComputedStyle(box);return [parseFloat(cs.width)||box.clientWidth,parseFloat(cs.height)||box.clientHeight]}
function fitBox(el){if(el.classList.contains('ml')){layoutLines(el);return}let box=el.parentElement,[w,h]=boxSize(box);if(!w||!h)return;
 let fs=h*parseFloat(el.dataset.r||.5);
 if(el.classList.contains('one')){let cs=getComputedStyle(el),tw=textW(el.textContent,cs.fontWeight+' 100px '+cs.fontFamily)/100+(el.querySelector('svg')?.9:0),lim=w*.97,kx=1;
  fs=Math.min(fs,h/1.08);if(tw*fs>lim){kx=lim/(tw*fs);if(kx<.6){fs=fs*kx/.6;kx=.6}}
  renderScaled(el,fs,kx,box);return}
 el.style.transform='';el.style.fontSize=fs+'px';
 for(let i=0;i<40&&(el.scrollHeight>h+.5||el.scrollWidth>w+.5)&&fs>2;i++){fs*=.9;el.style.fontSize=fs+'px'}}
function fitCards(root=document){root.querySelectorAll('.gc .fit').forEach(fitBox)}
let fitQueued=false;const queueFit=()=>{if(fitQueued)return;fitQueued=true;requestAnimationFrame(()=>{fitQueued=false;fitCards()})};
new MutationObserver(m=>{if(m.some(r=>{let t=r.target.nodeType===1?r.target:r.target.parentElement;if(t&&t.classList&&t.classList.contains('ml'))return false;return r.addedNodes.length||r.type==='characterData'}))queueFit()}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
addEventListener('resize',queueFit);
if(document.fonts){document.fonts.ready.then(queueFit);document.fonts.addEventListener?.('loadingdone',queueFit)}

// 詳細：大きいカード＋効果文と進化条件を大きな文字で
function godDetail(id,st,live){closeGodDetail();let s=stageOf(id,st),d=document.createElement('div');d.className='gdetail';d.setAttribute('role','dialog');d.setAttribute('aria-label',s.name+'の詳細');
 d.innerHTML='<div class="gd-in">'+gcard(id,st,live,'big')+'<div class="gd-text"><p class="gd-rank">'+GOD_CARDS[id].type+' ／ '+s.rank+'</p>'+rubyP(s.name)+'<h3>'+s.name+'</h3>'
 +'<p class="gd-stat">⚔\uFE0E 攻撃力 '+(live?live.atk:s.atk)+'　♥ 体力 '+(live?Math.max(0,live.hp)+' / '+live.max:s.hp)+'</p>'
 +'<p class="gd-eff">'+stageText(id,st)+'</p><p class="gd-evo">'+ruleText(st)+'</p>'+termList(stageText(id,st)+(st<2?(st===0?'進化ゲージ 進化 ':'覚醒 神殿'):''))
 +(st<2?'<p class="gd-next">次の形態：'+stageOf(id,st+1).name+'（攻'+stageOf(id,st+1).atk+' / 体'+stageOf(id,st+1).hp+'）</p>':'')
 +'<button class="gd-close" onclick="closeGodDetail()">閉じる</button></div></div>';
 d.onclick=e=>{if(e.target===d)closeGodDetail()};document.body.appendChild(d)}
function closeGodDetail(){document.querySelectorAll('.gdetail').forEach(x=>x.remove())}

// ==== 全カード共通の表示（主神・しもべ・奇跡）====
// 主神は器つき画像＋重ね表示。しもべと奇跡は、主神カードと同じ配置（layout.json の帯・プレート）で枠をコードが描く。
// 名前・数値・文はすべてここで描く（イラストの中に文字は入れない）。
const FRAME_PX={art:[14,14,563,586],badge:[15,15,70,70],nameBand:[10,598,571,94],nameText:[48,612,495,66],panel:[8,692,575,187]};
const RANK_STAGE={N:0,U:0,R:1,SR:2};   // パックの主神カードはレア度に合う形態の絵で出す
// 高画質版（AIで拡大した dist/art/hd/）。無ければ元の画像
function hdArt(k){let m=/^g(\d+)$/.exec(k);if(m)return +m[1]<12?'art/hd/p'+m[1]+'.webp':portraits[+m[1]];if(['rain','bolt','guard','draw'].includes(k))return 'art/hd/'+k+'.webp';if(SPELL_ART[k])return SPELL_ART[k];return art(k)}
function costBadge(o){return '<span class="uc-badge'+(o.cantPay?' nopay':'')+'" style="'+pct(FRAME_PX.badge)+'" title="コスト"><b>'+(o.cost!=null?o.cost:1)+'</b></span>'}
function cardKind(key){if(typeof key==='number')return GOD_CARDS[key]?'hero':'ally';let m=/^g(\d+)$/.exec(key);if(m)return GOD_CARDS[+m[1]]?'hero':'ally';return 'spell'}
function ucard(key,o={}){if(typeof EXP_CARDS!=='undefined'&&EXP_CARDS[key])return expCard(key,o);if(STARTER_ART[key])return starterCard(key,o);if(o.cost==null){try{o=Object.assign({},o,{cost:cardCost(typeof key==='string'&&/^g\d+$/.test(key)?+key.slice(1):key)})}catch(e){}}let kind=cardKind(key),id=typeof key==='number'?key:(/^g(\d+)$/.exec(key)||[])[1];id=id==null?null:+id;
 if(kind==='hero'){let st=o.stage!=null?o.stage:0,h=gcard(id,st,o.live||null,(o.cls||'')+(o.rank?' r-hero':''),o.short);return o.showCost?h.replace(/<\/span>$/,costBadge(o)+'</span>'):h}
 if(kind==='ally')return allyCard(id,o); // 2026-12-24：しもべも枠つきの完成カード絵（cards/expansion/g<ID>.webp）
 let O=CARD_LAYOUT.outerBoundsPx||{attack:[16.5,761.5,97,97],health:[477.5,761.5,97,97],effect:[118,744,355,113],evolution:[58,703,475,31]},S=CARD_LAYOUT.safeTextBoundsPx,
  r=cardRarity(kind==='ally'?id:key),name,img,band,eff,stats=null;
 if(kind==='ally'){let g=allyStats(id);name=titles[id]+' '+names[id];img=hdArt('g'+id);band=types[id]||'';
  eff=cardShort(id);
  stats=o.live?o.live:g?{atk:g[0],hp:g[1]}:null}// 数値が未確定のしもべは「?」を出さず、数値欄ごと出さない
 else{name=spellName(key);img=hdArt(key);band='呪文';eff=cardShort(key)}
 let hp=null;
 return '<span class="gc uc uc-'+kind+' r-'+r+' '+(o.cls||'')+'" data-k="'+key+'"><span class="uc-frame"></span>'
 +'<span class="uc-art" style="'+pct(FRAME_PX.art)+'"><img src="'+img+'" alt="" draggable="false"'+(window.__lazyImg?' loading="lazy"':'')+'></span>'
 +costBadge(o)
 +(o.rank?'<span class="uc-rk">'+r+'</span>':'')
 +'<span class="uc-nameband" style="'+pct(FRAME_PX.nameBand)+'"></span><span class="uc-panel" style="'+pct(FRAME_PX.panel)+'"></span>'
 +'<span class="uc-evo" style="'+pct(O.evolution)+'"></span><span class="uc-eff" style="'+pct(O.effect)+'"></span>'
 
 +(readingOf(name)?'<span class="gb ruby rb-in" style="'+pct([60,604,471,22])+'"><i class="fit one" data-r=".9">'+readingOf(name)+'</i></span><span class="gb name" data-k="nameText" style="'+pct([48,628,495,52])+'"><i class="fit one" data-r=".78">'+name+'</i></span>':'<span class="gb name" data-k="nameText" style="'+pct(FRAME_PX.nameText)+'"><i class="fit one" data-r=".78">'+name+'</i></span>')
 +'<span class="gb evo" data-k="evolution" style="'+pct(S.evolution)+'"><i class="fit one" data-r=".9">'+band+'</i></span>'
 +'<span class="gb eff" data-k="effect" style="'+pct(S.effect)+'"><i class="fit ml">'+eff+'</i></span>'
 +(stats?statIcon('atk',stats.atk,stats.weak)+statIcon('hp',o.live?Math.max(0,stats.hp):stats.hp,false,o.live?stats.max:null):'')
 +'</span>'}

// ==== 収録カード表（第1弾「雷鳴の社」既存20種。拡張25種はファイル末尾の EXP_CARDS で追加＝全45種）====
// レアリティはカードごとに固定。主神はレアリティではなく「主神」。
// ★印の行は指定表が手元に無いため仮の値（レアリティ・短い文）。指定表が届いたらここだけ直せば全画面に反映される。
const CARD_TABLE={
 // 主神（5）
 2:{r:'主神'},5:{r:'主神'},0:{r:'主神'},3:{r:'主神'},10:{r:'主神'},
 // しもべ（7）　※効果は正本の記載だけ（技名だけの旧案「返し潮」などは廃止）
 1:{r:'U',short:'召喚したターンから攻撃できる'},              // シズク＝U（指定）
 6:{r:'U',short:'特殊能力なし'},              // ★ガンザ
 4:{r:'U',short:'登場時 敵1体が次の相手ターン攻撃不可',full:'登場したとき、敵のしもべ1体は次の相手のターンに攻撃できない。',later:true},                  // ★ユキネ
 7:{r:'U',short:'雨のとき攻撃力+1',full:'天候が「雨」のとき、攻撃力が+1される。'},       // ★ナギ
 8:{r:'R',short:'晴れのとき攻撃力+1',full:'天候が「晴れ」のとき、攻撃力が+1される。'},   // ★アカツキ
 9:{r:'R',short:'ターン終了時 一番減った味方を1回復',full:'自分のターンの終了時、体力が一番減っている味方1体を1回復する。'},                  // ★ツクヨ
 11:{r:'R',short:'登場時 山札から1枚引く',full:'登場したとき、山札から1枚引く。'},                 // ★スバル
 // 呪文（8）　short＝カードの帯、full＝詳細画面の全文
 rain:{r:'N',short:'天候を雨にする',full:'天候を「雨」にする。'},
 sun:{r:'N',short:'天候を晴れにする',full:'天候を「晴れ」にする。'},
 bolt:{r:'R',short:'雨のとき 敵1体に2ダメージ',full:'天候が「雨」のときだけ使える。敵1体に2ダメージ。'},
 guard:{r:'U',short:'味方の次のダメージを0',full:'味方1体は、次に受けるダメージが0になる。'},
 draw:{r:'N',short:'山札から2枚引く',full:'山札を2枚引く。'},
 seed:{r:'N',short:'神力を2回復',full:'自分の神力を2回復する。'},
 mirror:{r:'R',name:'覚醒の神鏡',short:'主神の進化ゲージ+1',full:'自分の主神の進化ゲージを+1する。',later:true},
 scroll:{r:'R',name:'神位継承の巻',short:'しもべ1体の攻撃力・体力+2',full:'味方のしもべ1体の攻撃力と体力を+2する。',later:true}
};
const SET_ALL={no:1,name:'雷鳴の社',heroes:[2,5,0,3,10],allies:[1,6,4,7,8,9,11],spells:['rain','sun','bolt','guard','draw','seed','mirror','scroll']};
SET_ALL.cards=[...SET_ALL.heroes,...SET_ALL.allies,...SET_ALL.spells];
const cardRarity=k=>(CARD_TABLE[k]||{}).r||'N';
function cardShort(k){let t=CARD_TABLE[k];if(t&&t.short)return t.short;if(typeof k==='number'&&GOD_CARDS[k])return stageOf(k,0).skill;return moves[k]?moves[k][2]:''}
function spellName(k){return (CARD_TABLE[k]&&CARD_TABLE[k].name)||(moves[k]?moves[k][0]:k)}
// 新しい呪文の絵（専用イラストが届くまでの仮）
const SPELL_ART={
 mirror:'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200"><defs><radialGradient id="g" cx="50%" cy="45%"><stop offset="0" stop-color="#fffbe0"/><stop offset=".45" stop-color="#9fd8ff"/><stop offset="1" stop-color="#16204a"/></radialGradient><linearGradient id="r" x1="0" x2="1"><stop offset="0" stop-color="#fff2b8"/><stop offset=".5" stop-color="#c99a3a"/><stop offset="1" stop-color="#ffe6a0"/></linearGradient></defs><rect width="300" height="200" fill="#120d33"/><g stroke="#ffe08a" stroke-opacity=".35">'+Array.from({length:24},(_,i)=>'<line x1="150" y1="95" x2="'+(150+200*Math.cos(i/24*6.283)).toFixed(0)+'" y2="'+(95+200*Math.sin(i/24*6.283)).toFixed(0)+'"/>').join('')+'</g><circle cx="150" cy="95" r="62" fill="url(#g)" stroke="url(#r)" stroke-width="10"/><circle cx="150" cy="95" r="74" fill="none" stroke="url(#r)" stroke-width="3" stroke-dasharray="4 6"/><path d="M118 168h64l-8 22h-48z" fill="url(#r)"/><ellipse cx="135" cy="75" rx="16" ry="26" fill="#fff" opacity=".5"/></svg>'),
 scroll:'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200"><defs><linearGradient id="p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8efd6"/><stop offset="1" stop-color="#d9c79c"/></linearGradient><linearGradient id="r" x1="0" x2="1"><stop offset="0" stop-color="#fff2b8"/><stop offset=".5" stop-color="#a8741c"/><stop offset="1" stop-color="#ffe6a0"/></linearGradient></defs><rect width="300" height="200" fill="#1c1446"/><circle cx="150" cy="100" r="96" fill="#3a2f8a" opacity=".6"/><rect x="62" y="48" width="176" height="104" fill="url(#p)"/><g stroke="#5a4020" stroke-width="3" stroke-linecap="round" opacity=".8"><path d="M200 66v68M180 66v56M160 66v68M140 66v40M120 66v60M100 66v50"/></g><circle cx="110" cy="128" r="11" fill="#c8402e"/><rect x="40" y="40" width="22" height="120" rx="8" fill="url(#r)"/><rect x="238" y="40" width="22" height="120" rx="8" fill="url(#r)"/><rect x="34" y="34" width="34" height="10" rx="4" fill="#6b4a12"/><rect x="34" y="156" width="34" height="10" rx="4" fill="#6b4a12"/><rect x="232" y="34" width="34" height="10" rx="4" fill="#6b4a12"/><rect x="232" y="156" width="34" height="10" rx="4" fill="#6b4a12"/></svg>')
};

// カードの大きさが変わったら（召喚・演出・画面切り替えの後など）、そのカードの文字を詰め直す
const cardRO=('ResizeObserver' in window)?new ResizeObserver(es=>es.forEach(e=>{let gc=e.target;if(gc.isConnected&&e.contentRect.width>0)gc.querySelectorAll('.fit').forEach(fitBox)})):null;
new MutationObserver(m=>{if(!cardRO)return;for(const r of m)for(const n of r.addedNodes){if(n.nodeType!==1)continue;if(n.classList&&n.classList.contains('gc'))cardRO.observe(n);n.querySelectorAll&&n.querySelectorAll('.gc').forEach(x=>cardRO.observe(x))}}).observe(document.documentElement,{childList:true,subtree:true});
// 雲払い・種まき：以前は神の絵を借りていたので、専用の仮の絵に（専用イラストが届くまで）
SPELL_ART.sun='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200"><defs><radialGradient id="s" cx="50%" cy="42%" r="60%"><stop offset="0" stop-color="#fffbe0"/><stop offset=".25" stop-color="#ffd35a"/><stop offset=".6" stop-color="#ff9a4a"/><stop offset="1" stop-color="#3a6aa8"/></radialGradient></defs><rect width="300" height="200" fill="url(#s)"/><g stroke="#fff4c0" stroke-width="3" opacity=".7">'+Array.from({length:16},(_,i)=>'<line x1="150" y1="84" x2="'+(150+180*Math.cos(i/16*6.283)).toFixed(0)+'" y2="'+(84+180*Math.sin(i/16*6.283)).toFixed(0)+'"/>').join('')+'</g><circle cx="150" cy="84" r="30" fill="#fff8d0"/><g fill="#f4f6ff" opacity=".95"><path d="M-10 170c20-30 60-30 80-8 20-26 64-22 76 6 18-10 40-4 44 14H-10z" transform="translate(-30 8)"/><path d="M160 186c16-26 52-28 70-6 14-18 46-16 54 6 14-6 30 0 30 14H160z"/></g><g fill="#dfe6ff" opacity=".8"><path d="M20 70c10-14 32-14 40-2 10-10 30-6 30 8H20z"/><path d="M210 60c10-14 30-12 36 0 10-8 28-4 28 8h-64z"/></g></svg>');
SPELL_ART.seed='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d3a2a"/><stop offset=".6" stop-color="#2f5a2e"/><stop offset="1" stop-color="#4a3420"/></linearGradient><radialGradient id="l" cx="50%" cy="60%" r="40%"><stop offset="0" stop-color="#e8ffb0" stop-opacity=".9"/><stop offset="1" stop-color="#e8ffb0" stop-opacity="0"/></radialGradient></defs><rect width="300" height="200" fill="url(#g)"/><circle cx="150" cy="120" r="80" fill="url(#l)"/><path d="M60 170q90-30 180 0v30H60z" fill="#5a3e24"/><ellipse cx="150" cy="160" rx="14" ry="9" fill="#a8742c"/><path d="M150 156c0-30 4-50 0-70" stroke="#7fd86a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M150 112c-24-4-40-22-38-40 22 2 38 18 38 40z" fill="#8fe070"/><path d="M151 96c20-10 38-30 34-48-22 6-36 26-34 48z" fill="#a8f080"/><g fill="#fff8c0">'+Array.from({length:14},(_,i)=>'<circle cx="'+(40+i*17)+'" cy="'+(30+(i*37)%90)+'" r="'+(1.5+(i%3))+'" opacity=".7"/>').join('')+'</g></svg>');

// ==== 攻撃力・体力：剣とハートのアイコンの上に数字（枠や背景のパネルなし）====
// 位置は layout.json のプレートの外枠（outerBoundsPx）。数字は白＋濃い縁取り。
const ICON_SWORD='<svg class="sic" viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(-45 32 32)"><path d="M29 4h6l2 34h-10z" fill="#e9eef5" stroke="#1a1410" stroke-width="2.4" stroke-linejoin="round"/><path d="M32 6v30" stroke="#9aa6b4" stroke-width="1.6"/><path d="M18 38h28v5H18z" fill="#d9a536" stroke="#1a1410" stroke-width="2.4" stroke-linejoin="round"/><path d="M29 43h6v11h-6z" fill="#6b4a24" stroke="#1a1410" stroke-width="2.4"/><circle cx="32" cy="57" r="3.6" fill="#d9a536" stroke="#1a1410" stroke-width="2.2"/></g></svg>';
const ICON_HEART='<svg class="sic" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 57C14 43 5 33 5 21A14 14 0 0 1 32 15a14 14 0 0 1 27 6c0 12-9 22-27 36z" fill="#e2445c" stroke="#1a1410" stroke-width="3" stroke-linejoin="round"/><path d="M15 18c3-5 9-6 12-3" stroke="#ffb3c0" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
function statIcon(kind,v,weak,max,OV){let O=OV||CARD_LAYOUT.outerBoundsPx||{attack:[16.5,761.5,97,97],health:[477.5,761.5,97,97]},box=kind==='atk'?O.attack:O.health,
  num=(v==null||v==='—')?'?':v,text=max!=null?'<b class="cur">'+num+'</b>':num;
 return '<span class="gstat '+kind+(weak?' weak':'')+'" style="'+pct(box)+'">'+(kind==='atk'?ICON_SWORD:ICON_HEART)
 +'<span class="gb '+kind+'" data-k="'+kind+'Num" style="left:6%;top:18%;width:88%;height:64%"><i class="fit one" data-r=".95">'+text+'</i></span></span>'}

// ==== 用語説明（パック・図鑑・対戦の詳細で共通）====
const TERMS=[
 ['神力','カードを使うためのポイント。手札を毎ターン1枚まで「神力に置く」と、最大値が1増える。自分のターンの始めに最大まで回復する。'],
 ['進化ゲージ','主神が通常攻撃を当てるたびに1増える。自分の神殿が割れたときも、進化ゲージが1増えます。'+ASCEND.evolve.gauge+'たまると、神力'+ASCEND.evolve.cost+'を払って進化できる。'],
 ['覚醒','進化した主神は、自分の神殿が1枚でも割られたあと（身代わりで割れた場合も含む）、神力'+ASCEND.awaken.cost+'を払って覚醒できる。'],
 ['神殿','おたがい3枚ずつ、場の中央に伏せて置くカード。攻撃されると1枚割れ、中のカードは守る側がコストなしで使うか（破殿解放）、手札に加える。神殿が残っている間は主神を攻撃できない。すべて割ると最終決戦（さらに相手のしもべを全滅させると主神を攻撃できる）。主神は倒れず、倒れるダメージを受けると代わりに神殿が1枚割れて全回復する。'],
 ['主神','デッキの中心になる神。最初から場の後方にいて、進化・覚醒で強くなる。倒れるダメージを受けても倒れず、代わりに神殿が1枚割れる。'],
 ['しもべ','手札から召喚する神。場に出たターンは攻撃できず、次の自分のターンから攻撃できる（速攻を持つカードは例外）。場に出せるのは主神を含めて3体まで。'],
 ['ダメージ','体力が減ること。体力が0になった神は場から退く。神どうしで戦うと、おたがいに攻撃力ぶんのダメージを与える（反撃）。'],
 ['山札','まだ引いていないカードの束。自分のターンの始めに1枚引く。']
];
// 文中に出てくる用語だけを並べる
function termsIn(text){let t=String(text||'').replace(/<[^>]+>/g,'');return TERMS.filter(([w])=>t.includes(w)||(w==='進化ゲージ'&&/進化/.test(t))||(w==='ダメージ'&&/反撃/.test(t)))}
function termList(text,extra){let list=termsIn(text+(extra||''));return list.length?'<dl class="terms"><dt class="th">用語</dt>'+list.map(([w,d])=>'<dt>'+w+'</dt><dd>'+d+'</dd>').join('')+'</dl>':''}
function cardFull(k){let t=CARD_TABLE[k]||{};if(t.full)return t.full;let id=typeof k==='number'?k:(/^g(\d+)$/.exec(k)||[])[1];
 if(id!=null&&+id===1)return '召喚したターンから攻撃できる（速攻）。';if(id!=null)return '特殊能力なし。';return moves[k]?moves[k][2]:''}
// どの画面からでも呼べる詳細：k は図鑑ID（数値／呪文名）でも対戦の手札キー（g2 など）でもよい
function cardInfo(k){let m=/^g(\d+)$/.exec(k);if(m)k=+m[1];if(typeof k==='number'&&GOD_CARDS[k]){godDetail(k,0);return}if(EXP_CARDS[k]){expInfo(k);return}
 closeGodDetail();let ally=typeof k==='number',t=CARD_TABLE[k]||{},g=ally?allyStats(k):null,full=cardFull(k),name=ally?titles[k]+' '+names[k]:spellName(k);
 let note=t.later?'<p class="gd-next">'+(ally?'このしもべは、今の対戦デッキにはまだ入っていません。':'この呪文は、今の対戦デッキにはまだ入っていません。')+'</p>':'';
 let d=document.createElement('div');d.className='gdetail tdetail';d.setAttribute('role','dialog');d.setAttribute('aria-label',name+'の詳細');
 d.innerHTML='<div class="gd-in">'+ucard(ally?k:k,{cls:'big'})+'<div class="gd-text"><p class="gd-rank">'+(ally?'しもべ ／ '+types[k]:'呪文 ／ コスト'+(k==='scroll'?'X':(moves[k]?moves[k][1]:1)))+' ／ '+(t.r||'N')+'</p>'+rubyP(name)+'<h3>'+name+'</h3>'
 +(g?'<p class="gd-stat">⚔︎ 攻撃力 '+g[0]+'　♥ 体力 '+g[1]+'</p>':'')
 +'<p class="gd-eff">'+full+'</p>'+note+termList(full+(ally?'しもべ':''))
 +'<button class="gd-close" onclick="closeGodDetail()">閉じる</button></div></div>';
 d.onclick=e=>{if(e.target===d)closeGodDetail()};document.body.appendChild(d)}

// ==== 拡張カード25枚（ZIP kamigami-expansion-25 の cards.json 控えから。正本 card_data.md の拡張カード節が届いたら照合する）====
// 画像は dist/cards/expansion/<ID>.webp（器・名前帯つきの完成カード絵。数値と効果文は layout.json の座標に重ねる）
const EXP_CARDS={
 'sky-1':{name:'雲紡ぎのアヤ',color:'天象',kind:'ally',r:'N',cost:1,atk:2,hp:3,text:'登場時、天候を晴れか雨に変えてもよい。'},
 'sky-2':{name:'霹靂を喰う天狗',color:'天象',kind:'ally',r:'U',cost:3,atk:3,hp:5,text:'自分のターンに天候が変わったとき、各ターン初回のみ、敵1体に2ダメージ。'},
 'sky-3':{name:'雨脚の矢',color:'天象',kind:'spell',r:'N',cost:1,atk:null,hp:null,text:'敵のしもべ1体に1ダメージ。天候を雨にする。'},
 'sky-4':{name:'雲間の返照',color:'天象',kind:'spell',r:'U',cost:2,atk:null,hp:null,text:'雨のときだけ使える。天候を晴れにし、山札から1枚引く。'},
 'sky-5':{name:'天柱落とし',color:'天象',kind:'spell',r:'R',cost:3,atk:null,hp:null,text:'敵のしもべ1体に3ダメージ。その体力を超えた分、敵の主神にダメージ。'},
 'earth-1':{name:'石臼の荒神',color:'大地',kind:'ally',r:'N',cost:2,atk:3,hp:5,text:'攻撃時、このしもべの体力が満タンなら、この攻撃中は自身の攻撃力を+1する。'},
 'earth-2':{name:'古根の角王',color:'大地',kind:'ally',r:'R',cost:3,atk:3,hp:6,text:'自分のターンに味方の体力が回復したとき、各ターン初回のみ、このターンこのしもべの攻撃力を+2する。'},
 'earth-3':{name:'岩盤返し',color:'大地',kind:'spell',r:'U',cost:2,atk:null,hp:null,text:'味方のしもべ1体を選ぶ。このターン、その攻撃力を現在の体力と同じ値にする。'},
 'earth-4':{name:'実りの分け前',color:'大地',kind:'spell',r:'N',cost:1,atk:null,hp:null,text:'体力が満タンの味方のしもべがいるときだけ使える。山札から1枚引く。'},
 'earth-5':{name:'山門の進軍',color:'大地',kind:'spell',r:'U',cost:3,atk:null,hp:null,text:'現在の体力が5以上の味方のしもべすべては、このターン攻撃力が+2される。'},
 'fire-1':{name:'火走りのイタチ神',color:'烈火',kind:'ally',r:'N',cost:1,atk:2,hp:2,text:'出たターンから攻撃できる。攻撃後、このしもべに1ダメージ。'},
 'fire-2':{name:'双炉の鍛冶神',color:'烈火',kind:'ally',r:'U',cost:2,atk:3,hp:4,text:'同じ味方がそのターン2回目の攻撃を終えたとき、敵の主神に1ダメージ。'},
 'fire-3':{name:'火挟み',color:'烈火',kind:'spell',r:'N',cost:1,atk:null,hp:null,text:'敵1体に1ダメージ。このターン、その敵がすでに攻撃でダメージを受けていれば、代わりに2ダメージ。'},
 'fire-4':{name:'二の太刀',color:'烈火',kind:'spell',r:'U',cost:2,atk:null,hp:null,text:'このターンにちょうど1回攻撃した味方のしもべ1体は、このターンもう1回攻撃できる。'},
 'fire-5':{name:'落日の火葬鐘',color:'烈火',kind:'spell',r:'R',cost:3,atk:null,hp:null,text:'このターンに味方が合計2回以上攻撃していれば使える。敵の主神に3ダメージ。'},
 'water-1':{name:'潮先の鷺神',color:'奔流',kind:'ally',r:'N',cost:1,atk:3,hp:3,text:'このターンに呪文を使っていれば、出たターンから攻撃できる。'},
 'water-2':{name:'瀬渡りのカワセミ神',color:'奔流',kind:'ally',r:'R',cost:2,atk:2,hp:4,text:'雨の間、このしもべはすり抜けを持つ（神殿を無視して敵の主神を攻撃できる）。'},
 'water-3':{name:'追い潮',color:'奔流',kind:'spell',r:'U',cost:1,atk:null,hp:null,text:'このターンに出した味方のしもべ1体は、このターンから攻撃できる。'},
 'water-4':{name:'水面抜き',color:'奔流',kind:'spell',r:'N',cost:2,atk:null,hp:null,text:'味方のしもべ1体は、このターン、すり抜けを得る（神殿を無視して敵の主神を攻撃できる）。'},
 'water-5':{name:'航跡を読む',color:'奔流',kind:'spell',r:'U',cost:1,atk:null,hp:null,text:'このターンに味方のしもべが敵の主神を攻撃していれば使える。山札から1枚引く。'},
 'mystic-1':{name:'面削りの童神',color:'神秘',kind:'ally',r:'N',cost:2,atk:2,hp:4,text:'登場時、敵1体の攻撃力を1下げる。この効果は、その敵が場を離れるまで続く。'},
 'mystic-2':{name:'逆夢の獏神',color:'神秘',kind:'ally',r:'R',cost:3,atk:3,hp:5,text:'攻撃力が元の値より低い敵を攻撃したとき、攻撃後に、その敵の攻撃力が下がった分だけ敵の主神にダメージを与える。'},
 'mystic-3':{name:'影の縫い返し',color:'神秘',kind:'spell',r:'U',cost:1,atk:null,hp:null,text:'攻撃力が元の値より低い敵1体に2ダメージ。'},
 'mystic-4':{name:'空蝉の歩法',color:'神秘',kind:'spell',r:'N',cost:1,atk:null,hp:null,text:'味方のしもべ1体は、次の相手ターン終了まで敵のしもべの攻撃対象にならない。'},
 'mystic-5':{name:'逆さ月の宣告',color:'神秘',kind:'spell',r:'R',cost:3,atk:null,hp:null,text:'攻撃力が元の値より低い敵1体に、元の値から下がった分だけダメージ。最大3ダメージ。'},
 // ---- 追加カード（2026-11-25決定）：Rしもべ5種。パック・図鑑・デッキ編成用。AIの標準デッキには入れない（R_ALLIES_AM）----
 'sky-6':{name:'嵐呼の雷獣',color:'天象',kind:'ally',r:'R',cost:5,atk:4,hp:7,text:'自分のターンに天候が変わったとき、敵の主神に1ダメージ。'},
 'earth-6':{name:'不動の山神',color:'大地',kind:'ally',r:'R',cost:5,atk:3,hp:9,text:'自分の神殿が割れたとき、このしもべを2回復する。'},
 'fire-6':{name:'爆炎の剣神',color:'烈火',kind:'ally',r:'R',cost:4,atk:5,hp:4,text:'このしもべが倒れたとき、敵1体に2ダメージ。'},
 'water-6':{name:'疾風の忍神',color:'奔流',kind:'ally',r:'R',cost:4,atk:3,hp:5,text:'このしもべは神殿を無視して、敵の主神を攻撃できる。'},
 'mystic-6':{name:'薄暮の呪い手',color:'神秘',kind:'ally',r:'R',cost:5,atk:3,hp:6,text:'登場したとき、敵全員の攻撃力を1下げる。この効果は、その敵が場を離れるまで続く。'}
};
const R_ALLIES_AM=['sky-6','earth-6','fire-6','water-6','mystic-6'];
Object.assign(EXP_CARDS,{
 // ---- 追加カード（2026-11-25決定）：N追加10種。AIの標準デッキには入れない（N_ADD_AN）----
 'sky-7':{name:'霙神',color:'天象',kind:'ally',r:'N',cost:3,atk:2,hp:5,text:'天候が変わったとき、このしもべを1回復する。'},
 'sky-8':{name:'稲光',color:'天象',kind:'spell',r:'N',cost:1,atk:null,hp:null,text:'敵の主神に1ダメージ。'},
 'earth-7':{name:'苗神',color:'大地',kind:'ally',r:'N',cost:3,atk:2,hp:4,text:'登場したとき、自分の主神を1回復する。'},
 'earth-8':{name:'大地の恵み',color:'大地',kind:'spell',r:'N',cost:1,atk:null,hp:null,text:'味方1体を2回復する。'},
 'fire-7':{name:'火達磨',color:'烈火',kind:'ally',r:'N',cost:3,atk:4,hp:2,text:'攻撃したとき、敵の主神に1ダメージ。'},
 'fire-8':{name:'火付け',color:'烈火',kind:'spell',r:'N',cost:1,atk:null,hp:null,text:'味方のしもべ1体の攻撃力を、このターン+2する。'},
 'water-7':{name:'飛沫神',color:'奔流',kind:'ally',r:'N',cost:3,atk:1,hp:3,text:'出たターンから攻撃できる。1ターンに2回まで攻撃できる。'},
 'water-8':{name:'引き潮',color:'奔流',kind:'spell',r:'N',cost:2,atk:null,hp:null,text:'敵のしもべ1体を、持ち主の手札に戻す。'},
 'mystic-7':{name:'写し神',color:'神秘',kind:'ally',r:'N',cost:2,atk:0,hp:3,text:'登場したとき、敵のしもべ1体を選ぶ。このしもべの攻撃力は、その敵の攻撃力と同じになる。'},
 'mystic-8':{name:'心読み',color:'神秘',kind:'spell',r:'N',cost:1,atk:null,hp:null,text:'相手の手札をすべて見る。山札から1枚引く。'}
});
const N_ADD_AN=['sky-7','sky-8','earth-7','earth-8','fire-7','fire-8','water-7','water-8','mystic-7','mystic-8'];
for(const [k,e] of Object.entries(EXP_CARDS)){CARD_TABLE[k]={r:e.r,name:e.name,short:e.text,full:e.text,exp:true};if(e.kind==='ally'){names[k]=e.name;titles[k]='';types[k]=e.color}}
// 対戦に入らないカード（数値未確定のしもべ・今のルールでは効果が変化しない呪文）
['mirror','scroll'].forEach(k=>CARD_TABLE[k].later=false);
SET_ALL.allies.push(...Object.keys(EXP_CARDS).filter(k=>EXP_CARDS[k].kind==='ally'));
SET_ALL.spells.push(...Object.keys(EXP_CARDS).filter(k=>EXP_CARDS[k].kind==='spell'));
SET_ALL.cards=[...SET_ALL.heroes,...SET_ALL.allies,...SET_ALL.spells];
// ---- 色 ----
// 既存のしもべは GAME.md のタイプ表どおり。既存の呪文は正本の「既存カードの色」が届くまでの仮置き（★）。神託は色なし。
const COLORS=['烈火','奔流','天象','神秘','大地'];
const BASE_COLOR={rain:'天象',sun:'天象',bolt:'天象',seed:'大地',guard:'',draw:'',mirror:'',scroll:''};// ★rain/sun/bolt/seed は仮、guard/mirror/scroll は未定
function colorOf(k){if(EXP_CARDS[k])return EXP_CARDS[k].color;if(typeof k==='number')return GOD_CARDS[k]?GOD_CARDS[k].type:(types[k]||'');return BASE_COLOR[k]||''}
function colorChip(k){let c=colorOf(k);return '<i class="colchip c-'+(COLORS.indexOf(c)+1)+'">'+(c||'色なし')+'</i>'}
function cardCost(k){if(EXP_CARDS[k])return EXP_CARDS[k].cost;if(typeof k==='number')return (typeof ALLY_COST!=='undefined'&&ALLY_COST[k])||1;return moves[k]?moves[k][1]:1}
// 拡張カードの表示：完成カード絵＋剣・ハートの器に数字（しもべ）＋効果帯に全文＋細帯にコスト
const cardColorName=k=>{try{return colorOf(typeof k==='number'?'g'+k:k)||colorOf(k)||''}catch(e){return ''}},bandText=(c,ally)=>(c&&c!=='なし'&&c!=='色なし'?c:'色なし')+'の'+(ally?'しもべ':'呪文');
function expCard(k,o={}){let e=EXP_CARDS[k],B=CARD_LAYOUT.safeTextBoundsPx,ally=e.kind==='ally';
 return '<span class="gc uc uc-exp '+(ally?'uc-ally':'uc-spell')+' r-'+e.r+' '+(o.cls||'')+'" data-k="'+k+'"><img src="cards/expansion/'+k+'.webp'+CARD_V+'" alt="'+e.name+'" draggable="false"'+(window.__lazyImg?' loading="lazy"':'')+'>'+rubyBand(e.name)
 +(ally?(o.live?statIcon('atk',o.live.atk,o.live.weak)+statIcon('hp',Math.max(0,o.live.hp),false,o.live.max):statIcon('atk',e.atk)+statIcon('hp',e.hp)):'')
 +'<span class="gb evo" data-k="evolution" style="'+pct(B.evolution)+'"><i class="fit one" data-r=".9">'+bandText(e.color,ally)+'</i></span>'
 +'<span class="gb eff" data-k="effect" style="'+pct(B.effect)+'"><i class="fit ml">'+e.text+'</i></span>'
 +costBadge({cantPay:o.cantPay,cost:o.cost!=null?o.cost:e.cost})+'</span>'}
function allyCard(id,o={}){let B=CARD_LAYOUT.safeTextBoundsPx,n=titles[id]+' '+names[id],g=allyStats(id)||[0,0],L=o.live;
 return '<span class="gc uc uc-exp uc-ally r-'+cardRarity(id)+' '+(o.cls||'')+'" data-k="'+id+'"><img src="cards/expansion/g'+id+'.webp'+CARD_V+'" alt="'+n+'" draggable="false"'+(window.__lazyImg?' loading="lazy"':'')+'>'+rubyBand(n)
 +(L?statIcon('atk',L.atk,L.weak)+statIcon('hp',Math.max(0,L.hp),false,L.max):statIcon('atk',g[0])+statIcon('hp',g[1]))
 +'<span class="gb evo" data-k="evolution" style="'+pct(B.evolution)+'"><i class="fit one" data-r=".9">'+bandText(cardColorName(id),true)+'</i></span>'
 +'<span class="gb eff" data-k="effect" style="'+pct(B.effect)+'"><i class="fit ml">'+cardShort(id)+'</i></span>'
 +costBadge({cantPay:o.cantPay,cost:o.cost!=null?o.cost:cardCost(id)})+'</span>'}
function expInfo(k){closeGodDetail();let e=EXP_CARDS[k],ally=e.kind==='ally';
 let d=document.createElement('div');d.className='gdetail tdetail';d.setAttribute('role','dialog');d.setAttribute('aria-label',e.name+'の詳細');
 d.innerHTML='<div class="gd-in">'+expCard(k,{cls:'big'})+'<div class="gd-text"><p class="gd-rank">'+(ally?'しもべ':'呪文')+' ／ '+e.color+' ／ コスト'+e.cost+' ／ '+e.r+'</p>'+rubyP(e.name)+'<h3>'+e.name+'</h3>'
 +(ally?'<p class="gd-stat">⚔︎ 攻撃力 '+e.atk+'　♥ 体力 '+e.hp+'</p>':'')+'<p class="gd-eff">'+e.text+'</p>'
 +(CARD_TABLE[k].later?'<p class="gd-next">このカードは、今の対戦デッキにはまだ入っていません。</p>':'')+termList(e.text+(ally?'しもべ':''))
 +'<button class="gd-close" onclick="closeGodDetail()">閉じる</button></div></div>';
 d.onclick=e2=>{if(e2.target===d)closeGodDetail()};document.body.appendChild(d)}
TERMS.push(['スレイヤー','バトルのあと、バトルした相手のしもべを必ず破壊する（盾や守護で防いでも破壊する）。攻撃したときも、攻撃されたときも効く（自分のターン・相手のターンそれぞれ1回まで）。幽冥魔神オボロ・魔紋解放オボロが持つ。'],['最終決戦','神殿がすべて割れた側は、しもべが全滅していれば主神が攻撃の対象になる。主神の体力を0にしたら勝ち。'],['すり抜け','神殿を無視して主神を攻撃できること（相手のしもべが残っていると攻撃できない）。雨の間の瀬渡りのカワセミ神、疾風の忍神、水面抜きの対象。'],['破殿解放','神殿が割れたとき、そのカードをコストなしで使えること。使わなければ手札に加わる。'],['召喚酔い','場に出たターンは攻撃できない状態。次の自分のターンから攻撃できる。主神もおたがい1ターン目は攻撃できない。'],['速攻','「出たターンから攻撃できる」効果。召喚酔いにならない。'],['登場時','そのしもべを場に出したとき。'],['元の値','カードに書かれている攻撃力。弱める効果などで下がっていると「元の値より低い」状態になる。']);

// ---- 初期呪文8種：枠つき完成イラスト（2026-11-25差し替え）。名前帯はアート側、コスト・効果文は既存の重ね表示で載せる ----
const STARTER_ART={rain:'amagoi',sun:'kumobarai',bolt:'shourai',guard:'shugo',draw:'shintaku',seed:'tanemaki',mirror:'kakusei_kagami',scroll:'shini_keishou'};
function starterCard(k,o={}){let B=CARD_LAYOUT.safeTextBoundsPx,t=CARD_TABLE[k]||{},cost=o.cost!=null?o.cost:(typeof costOf==='function'?costOf(k):1);
 return '<span class="gc uc uc-exp uc-spell r-'+(t.r||'N')+' '+(o.cls||'')+'" data-k="'+k+'"><img src="cards/starter/'+STARTER_ART[k]+'.webp'+CARD_V+'" alt="'+spellName(k)+'" draggable="false"'+(window.__lazyImg?' loading="lazy"':'')+'>'+rubyBand(spellName(k))
 +'<span class="gb evo" data-k="evolution" style="'+pct(B.evolution)+'"><i class="fit one" data-r=".9">'+bandText(cardColorName(k),false)+'</i></span>'
 +'<span class="gb eff" data-k="effect" style="'+pct(B.effect)+'"><i class="fit ml">'+(t.full||cardShort(k))+'</i></span>'
 +costBadge({cantPay:o.cantPay,cost})+'</span>'}

// ---- しもべの数値（表示用）：対戦用の gods に無いしもべ（まだ対戦デッキに入らない later 扱い）も、正本で確定した数値は図鑑・詳細に出す ----
// 対戦用の gods には入れない（入れると対戦デッキ・AIの標準デッキに入り、バランス測定の前提が変わるため）
const ALLY_SHOW={4:[2,5]};// 氷神ユキネ：正本 U／コスト3／攻2／体5
function allyStats(id){return (typeof gods!=='undefined'&&gods[id])||ALLY_SHOW[id]||null}

// ---- カード名の読み（図鑑・詳細モーダル用。対戦中の小さいカードには付けない）----
const READING={'幼神ライガ':'ヨウシンライガ','雷鼓解放ライガ':'ライコカイホウライガ','天穿雷神ライガ':'テンセンライジンライガ','幼神コダマ':'ヨウシンコダマ','樹脈解放コダマ':'ジュミャクカイホウコダマ','万象樹神コダマ':'バンショウジュシンコダマ','幼神カグラ':'ヨウシンカグラ','炎拳解放カグラ':'エンケンカイホウカグラ','熔獅神カグラ':'ヨウシシンカグラ','幼神ハヤテ':'ヨウシンハヤテ','風翼解放ハヤテ':'フウヨクカイホウハヤテ','蒼翼神ハヤテ':'ソウヨクシンハヤテ','幼神オボロ':'ヨウシンオボロ','魔紋解放オボロ':'マモンカイホウオボロ','幽冥魔神オボロ':'ユウメイマジンオボロ','雨神シズク':'アマガミシズク','岩神ガンザ':'イワガミガンザ','氷神ユキネ':'ヒョウシンユキネ','潮神ナギ':'ウシオガミナギ','陽神アカツキ':'ヨウシンアカツキ','月神ツクヨ':'ツキガミツクヨ','星神スバル':'ホシガミスバル','雲紡ぎのアヤ':'クモツムギノアヤ','霹靂を喰う天狗':'ヘキレキヲクウテング','石臼の荒神':'イシウスノアラガミ','古根の角王':'ココンノツノオウ','火走りのイタチ神':'ヒバシリノイタチガミ','双炉の鍛冶神':'ソウロノカジシン','潮先の鷺神':'シオサキノサギガミ','瀬渡りのカワセミ神':'セワタリノカワセミガミ','面削りの童神':'メンケズリノドウシン','逆夢の獏神':'サカユメノバクシン','嵐呼の雷獣':'アラシヨブノライジュウ','不動の山神':'フドウノヤマガミ','爆炎の剣神':'バクエンノケンシン','疾風の忍神':'シップウノニンシン','薄暮の呪い手':'ハクボノノロイテ','霙神':'ミゾレガミ','稲光':'イナビカリ','苗神':'ナエガミ','火達磨':'ヒダルマ','飛沫神':'シブキガミ','写し神':'ウツシガミ','雨乞い':'アマゴイ','雲払い':'クモバライ','招雷':'ショウライ','守護':'シュゴ','神託':'シンタク','種まき':'タネマキ','覚醒の神鏡':'カクセイノシンキョウ','神位継承の巻':'シンイケイショウノマキ','雨脚の矢':'アマアシノヤ','雲間の返照':'クモマノヘンショウ','天柱落とし':'テンチュウオトシ','岩盤返し':'ガンバンガエシ','実りの分け前':'ミノリノワケマエ','山門の進軍':'サンモンノシングン','火挟み':'ヒバサミ','二の太刀':'ニノタチ','落日の火葬鐘':'ラクジツノカソウショウ','追い潮':'オイシオ','水面抜き':'ミナモヌキ','航跡を読む':'コウセキヲヨム','大地の恵み':'ダイチノメグミ','火付け':'ヒツケ','引き潮':'ヒキシオ','心読み':'ココロヨミ','影の縫い返し':'カゲノヌイカエシ','空蝉の歩法':'ウツセミノホホウ','逆さ月の宣告':'サカサツキノセンコク'};
function readingOf(name){return READING[String(name||'').replace(/[\s　]/g,'')]||''}
function heroReading(name){let n=String(name||'').replace(/[\s　]/g,'');for(const id of Object.keys(GOD_CARDS)){let i=+id;if(typeof titles!=='undefined'&&titles[i]+names[i]===n){let st=0;try{if(typeof p!=='undefined'&&p&&p.id===i)st=p.stage;else if(typeof c!=='undefined'&&c&&c.id===i)st=c.stage}catch(e){}return readingOf(stageOf(i,st).name)}}return ''}
function rubyP(name){let r=readingOf(name)||heroReading(name);return r?'<p class="gd-ruby">'+r+'</p>':''}
function nameOfCard(id){if(typeof id==='number')return titles[id]+names[id];if(EXP_CARDS[id])return EXP_CARDS[id].name;return spellName(id)}

// 絵に名前が描かれたカード（主神・拡張・初期呪文）：名前帯のすぐ上に読みの帯を重ねる（2026-11-27）
function rubyBand(name,hero){let r=readingOf(name);return r?'<span class="gb ruby" style="'+pct(hero?[96,522,399,30]:[96,566,399,30])+'"><i class="fit one" data-r=".92">'+r+'</i></span>':''}

// ==== 文字の詰め直しを軽く（2026-11-27 夜間点検）====
// 1) 同じ文字・同じ箱の大きさ・同じ種類なら、前回の結果をそのまま使う（測り直さない）
// 2) 呼ばれた分はまとめて処理：先に全部の箱の大きさを読み、そのあと書き込む（レイアウトの計算を1回にまとめる）
// 3) すでに同じ大きさで詰めた文字は飛ばす。見た目の結果は従来と同じ
{const fitOrig=fitBox,FIT_CACHE=new Map(),pend=new Set();let queued=false;
 const keyOf=(el)=>{let box=el.parentElement;if(!box||!el.isConnected)return null;let cs=getComputedStyle(box),w=parseFloat(cs.width)||box.clientWidth,h=parseFloat(cs.height)||box.clientHeight;if(!w||!h)return null;
  let t=el.dataset.t!=null?el.dataset.t:el.textContent;return el.className+'|'+(el.dataset.r||'')+'|'+box.className+'|'+t+'|'+w.toFixed(1)+'x'+h.toFixed(1)};
 const flush=()=>{queued=false;let list=[...pend];pend.clear();let keys=list.map(keyOf),miss=[];
  list.forEach((el,i)=>{let k=keys[i];if(!k||el.__fk===k)return;let c=FIT_CACHE.get(k);if(c){if(c.dt!=null)el.dataset.t=c.dt;if(el.innerHTML!==c.html)el.innerHTML=c.html;el.style.cssText=c.css;el.__fk=k}else miss.push([el,k])});
  for(const [el,k] of miss){fitOrig(el);FIT_CACHE.set(k,{html:el.innerHTML,css:el.style.cssText,dt:el.dataset.t});el.__fk=k;if(FIT_CACHE.size>3000)FIT_CACHE.clear()}};
 fitBox=function(el){pend.add(el);if(!queued){queued=true;queueMicrotask(flush)}};
 fitBox.now=flush}

// バランス調整（2026-11-27 夜間点検）：潮先の鷺神 攻撃力2→3。奔流の勝率が全色最下位（約18%）で、単独で効果が確認できた唯一の±1調整のため

// ==== 「器」形式の主神カード（名前・レア度・上端の札は絵に描き込み済み、数値・効果文・進化条件の欄は空欄）2026-11-27 ====
// オボロ3形態：新しい枠の空欄に合わせて、重ね表示の位置と大きさを変える（数値・効果は変えない）
// 2026-11-28 主神15枚を新しい絵に差し替え。5柱とも空欄が標準のレイアウト（cards/layout.json）と一致したので、オボロ専用の位置は外した
const VESSEL_LAYOUT={};
// 描き直しのとき、読み込み済みのカード絵（<img>）を使い回す（黒い一瞬・再読み込みを防ぐ。図鑑・デッキ編成用）
function withImgReuse(fn){return function(){let old=new Map();for(const im of document.querySelectorAll('.gc>img')){if(!im.complete||!im.naturalWidth)continue;let k=im.getAttribute('src');if(!old.has(k))old.set(k,[]);old.get(k).push(im)}
 let r=fn.apply(this,arguments);if(old.size)for(const im of document.querySelectorAll('.gc>img')){let L=old.get(im.getAttribute('src'));if(L&&L.length){let o=L.shift();if(o!==im&&!o.isConnected){for(const at of im.attributes)if(at.name!=='src'&&o.getAttribute(at.name)!==at.value)o.setAttribute(at.name,at.value);im.replaceWith(o)}}}return r}}

// 図鑑・デッキ編成を描くときだけ、画面外の絵は後から読む（対戦中は黒く見えるので使わない）
function withLazy(fn){return function(){window.__lazyImg=true;try{return fn.apply(this,arguments)}finally{window.__lazyImg=false}}}

// 2026-11-28 主神の新しい効果の用語
TERMS.push(['結界','味方1体が、次の相手のターンが終わるまで、受けるダメージが減る。しもべ・主神どちらにも使える。'],
 ['水縛り','その神は、次の相手のターンに攻撃できない。'],
 ['墓地','倒れた自分のしもべや、使った呪文が置かれる場所（対戦中だけ）。場の「墓地」をタップすると中身を見られる。'],
 ['手札に戻す','場のしもべを、持ち主の手札に戻すこと。受けていたダメージや強化はなくなる。'],
 ['神力を1増やす','神力の最大値が1増える。毎ターンの始めに回復する量も、この試合のあいだずっと1増える。']);

// ==== しもべ27種・呪文28種：色の役割に合わせた新しい効果（2026-11-28）====
// 天象＝守り／烈火＝バトル（変更なし）／奔流＝場のコントロール／大地＝神力ブースト／神秘＝墓地
// 名前・レアリティ・コスト・攻撃力・体力は変えない（神位継承の巻だけコストX）。ここは表示テキストと色だけ。動きは arena.js の末尾
const NEW_TEXT={
 // 奔流
 1:'このしもべが攻撃した敵は、次の相手のターンに攻撃できない。',
 7:'このしもべが攻撃しなかった自分のターンの終了時、敵のしもべ1体は次の相手のターンに攻撃できない。',
 'water-1':'このターンに呪文を使っていれば、このしもべは神殿を無視して敵の主神を攻撃できる。',
 'water-7':'出たターンから攻撃できる。このしもべが攻撃した敵は、次の相手のターンに攻撃できない。',
 'water-3':'自分のしもべ1体を持ち主の手札に戻す。',
 'water-5':'このターンに、敵のしもべが手札に戻るか攻撃できなくなっていたら使える。山札から2枚引く。',
 // 大地
 6:'自分のターン開始時、神力を1回復する。',
 'earth-1':'このしもべが攻撃したとき、神力を1回復する。',
 'earth-2':'自分の神力が増えたとき、各ターン初回のみ、このターンの攻撃力を+2する。',
 'earth-6':'自分の神殿が割れたとき、神力を3回復する。',
 'earth-7':'登場したとき、神力を2回復する。',
 'earth-4':'このターンに自分の神力が増えていたら使える。山札から1枚引く。',
 'earth-3':'味方のしもべ1体は、このターン、自分の神力の供給量と同じ値だけ攻撃力が上がる。',
 'earth-5':'自分の神力の供給量が5以上なら使える。味方のしもべすべては、このターン攻撃力が+2される。',
 scroll:'自分の神力をすべて消費し、消費した数だけ、味方のしもべ1体の攻撃力と体力を上げる（場を離れるまで続く）。',
 // 天象
 8:'天気が晴れの間、自分の神殿が受けるダメージは1減る。',
 'sky-1':'登場したとき、天候を晴れか雨に変えてもよい。変えたら、味方1体は次の相手のターンまで、受けるダメージが1減る。',
 'sky-2':'天候が変わったとき、各ターン初回のみ、味方すべては次の相手のターンまで、受けるダメージが1減る。',
 'sky-6':'天候が変わったとき、各ターン初回のみ、自分の主神は次の相手のターンまで、受けるダメージが2減る。',
 'sky-7':'天候が変わったとき、このしもべは次の相手のターンまで、受けるダメージが2減る。',
 'sky-3':'天候を雨にする。味方1体は次の相手のターンまで、受けるダメージが1減る。',
 'sky-8':'味方1体は次の相手のターンまで、受けるダメージが1減る。天候が雨なら、代わりに2減る。',
 bolt:'雨のときだけ使える。味方1体が次に受けるダメージを0にする。',
 'sky-4':'雨のときだけ使える。天候を晴れにし、味方すべては次の相手のターンまで、受けるダメージが1減る。',
 'sky-5':'自分の神殿すべては、次の相手のターンまで、受けるダメージが2減る。',
 // 神秘
 9:'登場したとき、自分の墓地のしもべ1体を手札に戻す。',
 11:'このしもべの攻撃力は、自分の墓地のしもべの数だけ上がる（最大+3）。',
 'mystic-1':'登場したとき、自分の他のしもべ1体を生贄にしてもよい。生贄にしたら、敵のしもべ1体に3ダメージ。',
 'mystic-2':'このしもべが攻撃するとき、自分の墓地のしもべ1体をゲームから取り除いてもよい。取り除いたら、その攻撃のダメージは、取り除いたしもべの攻撃力だけ増える。',
 'mystic-6':'登場したとき、自分の墓地のしもべ1体を、体力半分（切り上げ）で場に戻す。',
 'mystic-7':'登場したとき、自分の墓地のしもべ1体を選ぶ。このしもべの攻撃力と体力は、そのしもべの値と同じになる。',
 guard:'自分のしもべ1体は、次に場を離れるとき、墓地に行かず手札に戻る。',
 'mystic-3':'自分のしもべ1体を墓地に送る。送ったら、敵のしもべ1体に、そのしもべの攻撃力だけダメージを与える。',
 'mystic-4':'自分のしもべ1体を墓地に送る。次の自分のターン開始時、そのしもべを場に戻す。',
 'mystic-8':'自分の墓地のカード1枚を手札に戻す。',
 'mystic-5':'敵のしもべ1体に、自分の墓地のしもべの数だけダメージを与える（最大5）。'
};
// カードの帯に出す短い文（全文が長いものだけ）
const NEW_SHORT={1:'攻撃した敵は次の相手ターン攻撃不可',7:'攻撃しなかったターン終了時 敵1体を攻撃不可に',6:'ターン開始時 神力1回復',8:'晴れの間 神殿ダメージ−1',9:'登場時 墓地のしもべ1体を手札へ',11:'墓地のしもべの数だけ攻撃力+（最大3）',
 bolt:'雨のとき 味方の次のダメージを0',guard:'次に場を離れるとき手札に戻る',scroll:'神力をすべて使い しもべを強化（X）'};
for(const [k,t] of Object.entries(NEW_TEXT)){let e=EXP_CARDS[k];if(e){e.text=t;CARD_TABLE[k].short=t;CARD_TABLE[k].full=t}else{let row=CARD_TABLE[k]=CARD_TABLE[k]||{};row.full=t;row.short=NEW_SHORT[k]||t;row.later=false;if(typeof moves!=='undefined'&&moves[k])moves[k][2]=t}}
// 色：雨神シズク→奔流、陽神アカツキ→天象、守護・神託→神秘、神位継承の巻→大地、覚醒の神鏡→色なし
types[1]='奔流';types[8]='天象';Object.assign(BASE_COLOR,{guard:'神秘',draw:'神秘',scroll:'大地',mirror:''});
// 神位継承の巻：コスト表示はX（使うときは神力をすべて消費）
{const cc=cardCost;cardCost=function(k){return k==='scroll'?'X':cc(k)}}
// 用語・ヘルプ：天候で強くなるしもべ（ナギ・アカツキ）の旧効果と、招雷のダメージを消す
for(const t of TERMS){if(t[0]==='雨')t[1]='天候「雨」：招雷・雲間の返照が使えるようになる。稲光の軽減が2になる。';if(t[0]==='晴れ')t[1]='天候「晴れ」：陽神アカツキがいると、自分の神殿が受けるダメージが1減る。';if(t[0]==='すり抜け')t[1]='神殿を無視して主神を攻撃できること。雨の間の瀬渡りのカワセミ神、疾風の忍神、呪文を使ったターンの潮先の鷺神、水面抜きの対象。';if(t[0]==='速攻')t[1]='「出たターンから攻撃できる」効果。召喚酔いにならない。'}
TERMS.push(['蘇生','墓地のしもべを場に戻すこと。戻ったターンは、召喚したときと同じく攻撃できない。'],['ゲームから取り除く','墓地のカードを、この対戦では二度と使えない場所に移すこと（除外）。'],['生贄','自分のしもべを墓地に送ること。'],['供給量','毎ターンの始めに回復する神力の最大値。神力に置く・主神コダマの技で増える。しもべや呪文の「回復」では増えない。'],['回復（神力）','そのターンだけ使える神力が増えること。ターンが終わると元に戻る。']);
{const uc=ucard;ucard=function(k,o){if(k==='scroll'&&o&&o.cost!=null)o=Object.assign({},o,{cost:'X'});return uc.apply(this,[k,o].concat([].slice.call(arguments,2)))}}

// ==== 調整（2026-11-28 BJ計測後）====
// 2. 神秘の「数を数える参照」を、墓地のしもべ → 墓地のカード に（星神スバル・逆さ月の宣告の2枚だけ）
NEW_TEXT[11]='このしもべの攻撃力は、自分の墓地のカードの数だけ上がる（最大+3）。';NEW_SHORT[11]='墓地のカードの数だけ攻撃力+（最大3）';
NEW_TEXT['mystic-5']='敵のしもべ1体に、自分の墓地のカードの数だけダメージを与える（最大5）。';
CARD_TABLE[11].full=NEW_TEXT[11];CARD_TABLE[11].short=NEW_SHORT[11];EXP_CARDS['mystic-5'].text=CARD_TABLE['mystic-5'].short=CARD_TABLE['mystic-5'].full=NEW_TEXT['mystic-5'];
// 3. 氷神ユキネ：正本どおり 奔流／U／コスト3／攻撃力2／体力5。数値が未設定で対戦に出ていなかった
CARD_TABLE[4].later=false;CARD_TABLE[4].r='U';
// 1. 軽減は「最も大きい値だけ」：用語の説明
for(const t of TERMS){if(t[0]==='結界')t[1]='味方1体が、次の相手のターンが終わるまで、受けるダメージが減る。しもべ・主神どちらにも使える。ほかの軽減と重なったときは、いちばん大きい値だけが効く。'}
TERMS.push(['軽減','受けるダメージを減らす効果（結界・雷壁・天守・陽神アカツキ・稲光など）。しもべ・主神・神殿のどれでも、いくつ重なっても効くのはいちばん大きい値だけ（例：−1と−2と−1が重なったら−2）。同じ効果を重ねがけしても増えない。']);
for(const t of TERMS)if(t[0]==='回復（神力）')t[1]='使った神力を、最大値（供給量）まで戻すこと。最大値は増えない。';

// ==== 軽減の統一ルール（2026-11-28 BL）：軽減＝「次に受けるダメージ−N」を付ける。受けたら消える ====
(()=>{let R=GOD_CARDS[2].stages;
 R[0].text='結界（神力{cost}）：味方1体に「次に受けるダメージ−{barrier}」を付ける';
 R[1].text='雷壁：自分のターン開始時、味方全員に「次に受けるダメージ−{wall}」を付ける。結界（神力{cost}）は、味方1体に「次に受けるダメージ−{barrier}」を付ける';
 R[2].text='天守：自分のターン開始時、味方全員と自分の神殿すべてに「次に受けるダメージ−{wall}」を付ける。結界（神力{cost}）は、味方1体に「次に受けるダメージ−{barrier}」を付ける';})();
Object.assign(NEW_TEXT,{
 8:'天気が晴れの間、自分のターン開始時、自分の神殿すべてに「次に受けるダメージ−1」を付ける。',
 'sky-1':'登場したとき、天候を晴れか雨に変えてもよい。変えたら、味方1体に「次に受けるダメージ−1」を付ける。',
 'sky-2':'天候が変わったとき（各ターン初回のみ）、味方全員に「次に受けるダメージ−1」を付ける。',
 'sky-6':'天候が変わったとき（各ターン初回のみ）、自分の主神に「次に受けるダメージ−2」を付ける。',
 'sky-7':'天候が変わったとき、このしもべに「次に受けるダメージ−2」を付ける。',
 'sky-3':'天候を雨にし、味方1体に「次に受けるダメージ−1」を付ける。',
 'sky-8':'味方1体に「次に受けるダメージ−1」を付ける。天候が雨なら代わりに−2。',
 'sky-4':'雨のときだけ使える。天候を晴れにし、味方全員に「次に受けるダメージ−1」を付ける。',
 'sky-5':'自分の神殿すべてに「次に受けるダメージ−2」を付ける。'});
NEW_SHORT[8]='晴れの間 ターン開始時 神殿に軽減−1';
for(const k of [8,'sky-1','sky-2','sky-6','sky-7','sky-3','sky-8','sky-4','sky-5']){let t=NEW_TEXT[k],e=EXP_CARDS[k];if(e){e.text=t;CARD_TABLE[k].short=t;CARD_TABLE[k].full=t}else{CARD_TABLE[k].full=t;CARD_TABLE[k].short=NEW_SHORT[k]||t}}
for(const t of TERMS){
 if(t[0]==='軽減')t[1]='「次に受けるダメージ−N」の効果。しもべ・主神・神殿に付き、次にダメージを受けたとき（攻撃・効果・呪文どれでも）その分だけ減って、消える。受けるまではターンが終わっても残る。1体に付けられる軽減は1つだけで、別の軽減が付いたら大きい方に置き換わる（小さい方では上書きしない）。雷壁・天守・陽神アカツキは、自分のターン開始時に付け直す。';
 if(t[0]==='結界')t[1]='主神ライガの技。味方1体に「次に受けるダメージ−N」を付ける（軽減）。受けたら消える。';
 if(t[0]==='晴れ')t[1]='天候「晴れ」：陽神アカツキがいると、自分のターン開始時に、自分の神殿すべてに「次に受けるダメージ−1」が付く。'}
// 2026-11-28 BM：神位継承の巻の上げ幅に上限+4
NEW_TEXT.scroll='自分の神力をすべて消費し、消費した数だけ、味方のしもべ1体の攻撃力と体力を上げる（最大+4まで。場を離れるまで続く）。';
NEW_SHORT.scroll='神力をすべて使い しもべを強化（X・最大+4）';
CARD_TABLE.scroll.full=NEW_TEXT.scroll;CARD_TABLE.scroll.short=NEW_SHORT.scroll;if(typeof moves!=='undefined'&&moves.scroll)moves.scroll[2]=NEW_TEXT.scroll;

// ==== 調整（2026-11-28 BN）====
// 変更1：主神コダマの「神力を増やす」技（芽吹き・樹脈・千樹）のコストを神力2→3（効果の中身は変えない）
GOD_CARDS[5].stages.forEach(s=>s.cost=3);
// 変更3：主神の技は、どの主神も1ターンに1回まで（ターン開始時に自動で起きる効果は技ではない）
TERMS.push(['主神の技','主神が神力を払って使う技（結界・水縛り・芽吹き・樹脈・千樹・生贄の冥火・幽冥）。どの主神も1ターンに1回まで。雷壁・天守の付け直しや渦巻・天潮など、ターン開始時に自動で起きる効果は技ではない。']);
{const ti=termsIn;termsIn=function(text){let L=ti.apply(this,arguments),t=String(text||'');if(/（神力\d+）/.test(t)&&!L.some(x=>x[0]==='主神の技'))L.push(TERMS.find(x=>x[0]==='主神の技'));return L}}
// 変更2：大地の神力ブーストは、先攻の1ターン目（試合で一番最初のターン）だけ使えない
TERMS.push(['先攻の1ターン目','試合で一番最初のターン。このターンだけ、大地の「神力を増やす／神力を回復する」効果（主神コダマの技を含む）は使えない・発動しない。手札を神力に置く基本ルールは使える。']);

// ==== 神秘の立て直し（2026-11-28 BP）：ツクヨ・獏神・写し神を「断末魔」持ちに。新規カードはなし ====
// 断末魔＝そのしもべが墓地に送られたときに発動する効果（戦闘・効果で破壊、生贄、自分の効果で墓地に送ったとき。手札に戻る・ゲームから取り除くときは発動しない）
NEW_TEXT[9]='断末魔：自分の墓地のしもべ1体を手札に戻す。';NEW_SHORT[9]='断末魔：墓地のしもべ1体を手札へ';CARD_TABLE[9].full=NEW_TEXT[9];CARD_TABLE[9].short=NEW_SHORT[9];   // 月神ツクヨ：コスト3→2
NEW_TEXT['mystic-2']=EXP_CARDS['mystic-2'].text=CARD_TABLE['mystic-2'].short=CARD_TABLE['mystic-2'].full='断末魔：敵のしもべ1体に3ダメージ。';                                    // 逆夢の獏神：コスト5→2
NEW_TEXT['mystic-7']=EXP_CARDS['mystic-7'].text=CARD_TABLE['mystic-7'].short=CARD_TABLE['mystic-7'].full='断末魔：自分の主神を2回復する。';EXP_CARDS['mystic-7'].cost=1;      // 写し神：コスト2→1
TERMS.push(['断末魔','そのしもべが墓地に送られたときに発動する効果。戦闘や効果で破壊されたとき・生贄にされたとき・自分の効果で墓地に送ったときに発動する。手札に戻ったときと、ゲームから取り除かれたときは発動しない。']);

// ==== 天象の立て直し（2026-11-28 BQ）：晴れは攻め、雨は守り。シールドは主神ライガ・霹靂を喰う天狗・招雷の3種（すべて雨のとき）====
(()=>{let R=GOD_CARDS[2].stages;
 R[0].text='結界（神力{cost}）：雨のときだけ使える。味方1体に「次に受けるダメージ−{barrier}」を付ける';
 R[1].text='雷壁：雨なら、自分のターン開始時に味方全員に「次に受けるダメージ−{wall}」を付ける。結界（神力{cost}・雨のときだけ）は−{barrier}。晴れの間、軽減は働かない';
 R[2].text='天守：雨なら、自分のターン開始時に味方全員と自分の神殿すべてに「次に受けるダメージ−{wall}」を付ける。結界（神力{cost}・雨のときだけ）は−{barrier}。晴れの間、軽減は働かない';})();
Object.assign(NEW_TEXT,{
 'sky-2':'雨のときだけ。登場したとき、味方全体に「次に受けるダメージ−1」を付ける。',
 'sky-1':'登場したとき、天気を変える。天気を変えたとき、1枚引く。',
 'sky-7':'登場したとき、天気を変える。雨に変えたら、このしもべは攻撃力+2（この試合の間）。晴れに変えたら、1枚引く。',
 'sky-6':'天気が変わったとき、このターンの間だけ攻撃力+2。',
 8:'晴れの間、味方全体の攻撃力+1。',
 'sky-3':'天気を雨に変える。自分のしもべ1体は、このターンの間、攻撃力+2。',
 'sky-8':'天気を変えたターンに使える。山札から2枚引く。',
 'sky-4':'天気を雨から晴れに変えたときだけ使える。1枚引く。',
 'sky-5':'天気を雨に変える。敵のしもべ全てに1ダメージ。'});
NEW_SHORT[8]='晴れの間 味方全体の攻撃力+1';
for(const k of ['sky-2','sky-1','sky-7','sky-6',8,'sky-3','sky-8','sky-4','sky-5']){let t=NEW_TEXT[k],e=EXP_CARDS[k];if(e){e.text=t;CARD_TABLE[k].short=t;CARD_TABLE[k].full=t}else{CARD_TABLE[k].full=t;CARD_TABLE[k].short=NEW_SHORT[k]||t}}
for(const t of TERMS){
 if(t[0]==='雨')t[1]='天候「雨」：守りの天気。主神ライガの結界・雷壁・天守、霹靂を喰う天狗の登場時の軽減、呪文「招雷」が使える・働く。';
 if(t[0]==='晴れ')t[1]='天候「晴れ」：攻めの天気。陽神アカツキがいると味方全体の攻撃力+1。晴れの間、主神ライガの軽減は働かない。';
 if(t[0]==='軽減')t[1]='「次に受けるダメージ−N」の効果。次にダメージを受けたとき、その分だけ減って消える。受けるまではターンが終わっても残る。1体に付けられる軽減は1つだけで、大きい方に置き換わる。主神ライガの軽減は雨のときだけ効く（晴れの間は効かず、雨に戻るとまた効く）。';
 if(t[0]==='結界')t[1]='主神ライガの技。雨のときだけ使える。味方1体に「次に受けるダメージ−N」を付ける（軽減）。'}

// ==== 烈火の強化（2026-11-28 BS）====
GOD_CARDS[0].stages[2].text='獅子王：{attacks}回攻撃できる。2回目の攻撃も神殿に打てる（主神は最終決戦のときだけ）。2回目の攻撃では、相手の『攻撃されたとき』に発動する効果を受けない';
NEW_TEXT['fire-4']=EXP_CARDS['fire-4'].text=CARD_TABLE['fire-4'].short=CARD_TABLE['fire-4'].full='味方1体は、このターンもう1回攻撃できる。その追加の攻撃は、相手の軽減（シールド）を無視してダメージを与える。';
TERMS.push(['2回攻撃','1ターンに2回攻撃できること。2回目の攻撃は相手のしもべだけを狙える（神殿・主神には1回目だけ）。ただし主神カグラSR（獅子王）は2回目も神殿に打てる（主神は最終決戦のときだけ）。二の太刀の追加の攻撃は、カグラSRでも相手のしもべだけ。'],
 ['軽減を無視','相手の軽減（シールド・招雷の「次のダメージ0」）を使わせずにダメージを与えること。軽減は消えずに残る。二の太刀の追加の攻撃が持つ。']);

// ==== 調整（2026-11-28 BT）====
NEW_TEXT['fire-4']=EXP_CARDS['fire-4'].text=CARD_TABLE['fire-4'].short=CARD_TABLE['fire-4'].full='このターンすでに1回攻撃した味方のしもべ1体は、もう1回攻撃できる。その追加の攻撃は、相手の軽減（シールド）を無視してダメージを与える。';
NEW_TEXT['mystic-6']=EXP_CARDS['mystic-6'].text=CARD_TABLE['mystic-6'].short=CARD_TABLE['mystic-6'].full='断末魔：自分の墓地のしもべ1体を、体力半分（切り上げ）で場に戻す。';
for(const t of TERMS){
 if(t[0]==='断末魔')t[1]='そのしもべが墓地に送られたときに発動する効果（月神ツクヨ・逆夢の獏神・写し神・薄暮の呪い手）。戦闘や効果で破壊されたとき・生贄にされたとき・自分の効果で墓地に送ったときに発動する。手札に戻ったときと、ゲームから取り除かれたときは発動しない。';
 if(t[0]==='2回攻撃')t[1]='1ターンに2回攻撃できること。2回目の攻撃は相手のしもべだけを狙える（神殿・主神には1回目だけ）。ただし主神カグラSR（獅子王）は2回目も神殿に打てる（主神は最終決戦のときだけ）。二の太刀は、このターンすでに攻撃した味方のしもべに使え、その追加の攻撃は相手のしもべだけを狙える。';
 if(t[0]==='軽減を無視')t[1]='相手の軽減（シールド・招雷の「次のダメージ0」）を使わせずにダメージを与えること。軽減は消えずに残る。二の太刀の追加の攻撃が持つ。'}

// ==== 神秘の呪文4枚の強化（2026-11-28 BU）====
EXP_CARDS['mystic-5'].cost=2;
const BU_TEXT={'mystic-5':'敵のしもべ1体に、自分の墓地のカードの数＋1だけダメージを与える（最大6）。',
 'mystic-3':'自分のしもべ1体を墓地に送る。送ったら、敵のしもべ1体に、そのしもべの攻撃力＋2だけダメージを与える。',
 'mystic-4':'自分のしもべ1体を墓地に送る。次の自分のターン開始時、そのしもべを攻撃力+2・体力+2の状態で場に戻す。',
 'mystic-8':'自分の墓地のカード1枚を手札に戻す。戻したのがしもべなら、敵のしもべ1体に1ダメージを与える。'};
for(const [k,t] of Object.entries(BU_TEXT)){NEW_TEXT[k]=EXP_CARDS[k].text=CARD_TABLE[k].short=CARD_TABLE[k].full=t}
for(const t of TERMS)if(t[0]==='蘇生')t[1]='墓地のしもべを場に戻すこと。戻ったターンは、召喚したときと同じく攻撃できない。登場時の効果は起きない（薄暮の呪い手の断末魔・空蝉の歩法など）。';

// ==== 単色ルール（2026-11-28）：デッキは主神の色＋色なし（神託・覚醒の神鏡）だけ ====
BASE_COLOR.draw='';BASE_COLOR.mirror='';   // 神託は色なし（全色のデッキに入れられる）
const monoOK=(hero,id)=>{let c=colorOf(id);return !c||(GOD_CARDS[hero]&&c===GOD_CARDS[hero].type)};
TERMS.push(['単色','デッキは主神1柱と、その主神の色のしもべ・呪文だけで組む。他の色は入れられない。色なしのカード（神託・覚醒の神鏡）だけは、どの色のデッキにも入れられる。']);

// ==== 2026-11-29 カグラの分岐進化「アスラルート」（友人考案）====
// stages[3]＝R 炎鎖解放アスラ、stages[4]＝SR 日月修羅神アスラ。N（幼神カグラ）は共通。
// 試合中の形態は f.stage（0/1/2）のまま、f.route==='asura' のとき表示・効果に 3/4 を使う（routeStage）
STAGE_FILES[3]='04-asura-R.webp';STAGE_FILES[4]='05-asura-SR.webp';
STAGE_RULE[3]=STAGE_RULE[1];STAGE_RULE[4]=STAGE_RULE[2];
{const ASURA_TEXT='技（神力{cost}）：①修羅滅天：しもべを倒すたび、もう1回攻撃できる／②金剛不壊：次の相手のターン、受けるダメージを1度だけ0';
 GOD_CARDS[0].stages[3]={rank:'R',name:'炎鎖解放アスラ',atk:4,hp:11,skill:'炎鎖',cost:0,fx:{asuraR:true},text:'炎鎖：進化したターン、相手のしもべすべてに3ダメージ。そのターン、このカードは攻撃したときの反撃ダメージを受けない',route:'asura'};
 GOD_CARDS[0].stages[4]={rank:'SR',name:'日月修羅神アスラ',atk:5,hp:14,skill:'修羅滅天／金剛不壊',cost:2,fx:{asura:true},text:ASURA_TEXT,route:'asura'};}
READING['炎鎖解放アスラ']='エンサカイホウアスラ';READING['日月修羅神アスラ']='ニチゲツシュラシンアスラ';
const routeStage=f=>f&&f.route==='asura'&&f.stage>0?f.stage+2:(f?f.stage:0);
const logicalStage=st=>st>2?st-2:st;
{const rt0=ruleText;ruleText=function(st){return rt0.call(this,st>2?st-2:st)}}
TERMS.push(['分岐進化','主神がN→Rに進化するとき、進化先を選べること。選んだ進化先は、その試合のあいだ変わらない（R→SRの覚醒も同じルートで進む）。いまはカグラだけが選べる。'],
 ['アスラルート','カグラの分岐進化。炎鎖解放アスラ（R 攻4／体11）→ 日月修羅神アスラ（SR 攻5／体14）。Rは進化したターンに「炎鎖」が発動する。SRの技は修羅滅天か金剛不壊のどちらか1つを選んで使う（神力2・1ターンに1回）。しもべ・呪文は烈火のまま。'],['炎鎖','炎鎖解放アスラの効果。進化したターン、相手のしもべすべてに3ダメージ。そのターン、アスラは攻撃したときの反撃ダメージを受けない。'],
 ['修羅滅天','日月修羅神アスラ（SR）の技①。このターン、アスラ自身の攻撃で相手のしもべを墓地へ送るたび、もう1回攻撃できる。追加の攻撃でも同じように続けられる。追加の攻撃は相手のしもべか神殿をねらえる（主神は最終決戦のときだけ）。'],
 ['金剛不壊','日月修羅神アスラ（SR）の技②。次の相手のターン、アスラが受けるダメージを1度だけ0にする。軽減（シールド）より先に効き、そのときシールドは減らない。残っている間はアスラに「金剛」のマークが出る。']);

// ==== 2026-11-29 CT：天気（晴れ／雨）を廃止。天気に依存していた効果は、天象の軸「シールド」に変換（名前・レア・コスト・攻撃力・体力はそのまま）====
(()=>{let R=GOD_CARDS[2].stages;
 R[0].text='結界（神力{cost}）：味方1体にシールド（次に受けるダメージ−{barrier}）を付ける';
 R[1].text='雷壁：自分のターン開始時、味方全員にシールド（次に受けるダメージ−{wall}）を付ける。結界（神力{cost}）は、味方1体にシールド−{barrier}';
 R[2].text='天守：自分のターン開始時、味方全員と自分の神殿すべてにシールド（次に受けるダメージ−{wall}）を付ける。結界（神力{cost}）は、味方1体にシールド−{barrier}';})();
{const CT_TEXT={
 'sky-2':'登場したとき、味方全体にシールド（次に受けるダメージ−1）を付ける。',
 'sky-1':'登場したとき、味方1体にシールド（次に受けるダメージ−1）を付ける。',
 'sky-7':'登場したとき、1枚引く。シールドを持つ味方がいれば、このしもべは攻撃力+2（この試合の間）。',
 'sky-6':'登場したとき、自分にシールド（次に受けるダメージ−1）を付ける。シールドがある間、攻撃力+2。',
 8:'シールドを持つ味方の攻撃力+1。',
 rain:'1枚引く。シールドを持つ味方がいれば、もう1枚引く。',
 sun:'相手のカード1体のシールドを取り除く。',
 'sky-3':'味方1体にシールドがなければシールド（次に受けるダメージ−1）を付け、あれば、このターンの間その味方の攻撃力+2。',
 'sky-8':'自分の主神にシールド（次に受けるダメージ−2）を付ける。',
 bolt:'味方1体が次に受けるダメージを0にする。',
 'sky-4':'自分の味方1体のシールドを取り除く。取り除いたら、山札から2枚引く。',
 'sky-5':'敵のしもべ全てに1ダメージ。',
 'water-2':'呪文を使ったターン、このしもべは神殿を無視して敵の主神を攻撃できる（すり抜け）。'};
 const CT_SHORT={8:'シールドを持つ味方 攻撃力+1',rain:'1枚引く（シールド持ちがいれば+1枚）',sun:'相手1体のシールドを取り除く',bolt:'味方の次のダメージを0'};
 for(const [k0,t] of Object.entries(CT_TEXT)){let k=/^\d+$/.test(k0)?+k0:k0;NEW_TEXT[k]=t;if(CT_SHORT[k])NEW_SHORT[k]=CT_SHORT[k];
  if(EXP_CARDS[k])EXP_CARDS[k].text=t;if(CARD_TABLE[k]){CARD_TABLE[k].full=t;CARD_TABLE[k].short=EXP_CARDS[k]?t:(CT_SHORT[k]||t)}
  if(typeof moves!=='undefined'&&moves[k])moves[k][2]=t}}
// 用語：天気の項目はなし。シールドを足し、軽減・結界・すり抜けから天気の記述を外す
for(let i=TERMS.length-1;i>=0;i--)if(['天候','晴れ','雨'].includes(TERMS[i][0]))TERMS.splice(i,1);
for(const t of TERMS){
 if(t[0]==='軽減')t[1]='シールドのこと。「次に受けるダメージ−N」の効果。次にダメージを受けたとき、その分だけ減って消える。受けるまではターンが終わっても残る。1体に付けられるのは1つだけで、大きい方に置き換わる。';
 if(t[0]==='結界')t[1]='主神ライガの技。味方1体にシールド（次に受けるダメージ−N）を付ける。';
 if(t[0]==='すり抜け')t[1]=t[1].replace('雨の間の瀬渡りのカワセミ神','呪文を使ったターンの瀬渡りのカワセミ神');}
TERMS.push(['シールド','天象の守り。「次に受けるダメージ−N」（盾の印と数字で表示）。次にダメージを受けたとき（攻撃・効果・呪文どれでも）、その分だけ減って消える。受けるまではターンが終わっても残る。1体に1つだけで、大きい方に置き換わる。シールドを持つ味方は、陽神アカツキ・霙神・雨乞い・嵐呼の雷獣の条件になる。']);

// ==== 2026-11-30 CY：結界 神力2／雷壁・天守は神力2で付け直し、神殿には付けない／守護 神力2／ガンザは登場時 ====
(()=>{let R=GOD_CARDS[2].stages;R.forEach(s=>{s.cost=2;if(s.fx)delete s.fx.shrineWall});
 R[0].text='結界（神力{cost}）：味方1体にシールド（次に受けるダメージ−{barrier}）を付ける';
 R[1].text='雷壁：自分のターン開始時、神力2を払って味方全員にシールド（次に受けるダメージ−{wall}）を付ける（神力が2未満なら付けない）。結界（神力{cost}）は、味方1体にシールド−{barrier}';
 R[2].text='天守：自分のターン開始時、神力2を払って味方全員にシールド（次に受けるダメージ−{wall}）を付ける（神力が2未満なら付けない）。結界（神力{cost}）は、味方1体にシールド−{barrier}';})();
NEW_TEXT[6]='登場したとき、神力を1回復する。';NEW_SHORT[6]='登場時 神力1回復';if(CARD_TABLE[6]){CARD_TABLE[6].full=NEW_TEXT[6];CARD_TABLE[6].short=NEW_SHORT[6]}
for(const t of TERMS){
 if(t[0]==='天守')t[1]=t[1].replace(/味方と自分の神殿|味方全員と自分の神殿すべて/g,'味方全員');
 if(t[0]==='結界')t[1]='主神ライガの技（神力2。SRのライガは神力なし）。味方1体にシールド（次に受けるダメージ−N）を付ける。';
 if(t[0]==='シールド')t[1]=t[1].replace('天象の守り。','天象の守り。主神としもべにだけ付く（神殿には付かない）。');
 if(t[0]==='雷壁')t[1]=t[1].replace(/神殿[^。]*/,'').trim()}
// ==== 2026-11-30 ハヤテの体力を+2（N 6→8／R 8→10／SR 11→13）。攻撃力・技はそのまま ====
(()=>{const H=[8,10,13];GOD_CARDS[3].stages.slice(0,3).forEach((s,i)=>s.hp=H[i])})();
