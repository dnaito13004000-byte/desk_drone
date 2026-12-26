// ==== 2026-12-25 基本の詰め神：ストーリー第2〜10話の対戦を「1手ずつ案内されて、勝つところまで進む一局」にする ====
// ・盤面・引くカード・相手の動きはすべて固定（運は絡まない）。ルールとカードの効果は対戦と同じ
// ・第1話は episode.js の EP1_STEPS のまま（こちらも勝つところまで案内）
// ・読み終えた話の一局は、詰め神の画面からもう一度遊べる
(function(){
const free=()=>!busy&&!document.querySelector('.handzoom,.tapview,.cm-splash,.turncut');
const clearZ=()=>document.querySelectorAll('.handzoom,.tapview').forEach(x=>x.remove());
const me=()=>heroOf(p),foe=()=>heroOf(c),mine=id=>()=>p.units.find(u=>u.id===id&&u.hp>0),theirs=id=>()=>c.units.find(u=>u.id===id&&u.hp>0);
const uidSel=g=>()=>{let u=g&&g();return u?'#u'+u.uid:null};
// ---- 手順の部品 ----
const say=(t,hl)=>({say:t,hl});
const put=(k,t)=>({say:t,hl:()=>playTarget(k,null,'.handzoom [data-a=charge]'),wait:()=>p.charged&&free(),auto:async()=>{clearZ();let i=p.hand.indexOf(k);if(i>=0)await chargeUI(p,i)}});
const call=(k,t)=>({say:t,enter(){this.n=p.units.length},hl:()=>playTarget(k),wait(){return !p.hand.includes(k)&&!!mine(sumId(k))()&&free()},auto:async()=>{clearZ();sel=-1;let i=p.hand.indexOf(k);if(i>=0)await doPlay(p,i)}});
const cast=(k,g,t)=>({say:t,hl:()=>playTarget(k,uidSel(g)),wait:()=>!p.hand.includes(k)&&free(),auto:async()=>{clearZ();sel=-1;skillMode=null;let i=p.hand.indexOf(k);if(i>=0)g?await castSpell(p,i,g()):await doPlay(p,i)}});
const shrine=(g,n,t)=>({say:t,hl:()=>epAtk(g,()=>null),wait:()=>c.shrines.length<=n&&free(),auto:()=>epAutoStrike(g(),null)});
const hit=(g,v,t,ok)=>({say:t,hl:()=>epAtk(g,v),wait:()=>ok()&&free(),auto:()=>epAutoStrike(g(),v())});
const last=(g,t)=>({say:t,hl:()=>epAtk(g,foe),wait:()=>ending==='勝利',auto:()=>epAutoStrike(g(),foe())});
const evolve=t=>({say:t,hl:()=>'[onclick*="ascendUI(p)"]',wait:()=>p.stage>=1&&free(),auto:()=>ascendUI(p)});
const power=(g,t)=>({say:t,hl:()=>skillMode?uidSel(g)():'.arena.duel [aria-label^="神の効果"]',wait:()=>p.skillUsed&&free(),auto:async()=>{clearZ();skillMode=null;await useSkill(p,g())}});
const end=t=>({say:t||'このターンはここまで。「<b>ターン終了</b>」を押そう',enter(){this.n=p.turns},hl:()=>document.querySelector('.handzoom.confirm')?'.handzoom [data-a=end]':'.ends button.end',wait(){return turn===c||p.turns>this.n},auto:async()=>{clearZ();if(turn===p&&!busy)enemyTurn()}});
// 相手の番は黙って見せ、自分の番に戻ってから何が起きたかを話す
const watch=(t,g)=>[{say:'相手の番だよ……',pos:'low',enter:epMark,hl:()=>null,wait:()=>turn===p&&free()&&epHeld(900),noNext:true},say(t,g)];
// ---- 盤面を作る（me / foe：st 形態, hp 主神の体力, mp 神力, g 進化ゲージ, u しもべ[id,体力], h 手札, d 山札（右から引く）, s 神殿, v 墓地） ----
function board(a,b){const side=(f,o)=>{f.stage=o.st||0;f.turns=o.t||2;f.max=f.mp=o.mp==null?3:o.mp;f.gauge=o.g||0;f.hand=[...(o.h||[])];f.deck=[...(o.d||[])];f.grave=[...(o.v||[])];f.shrines=[...(o.s||[])];f.shrineBroken=false;f.finalShown=!f.shrines.length;f.charged=false;f.skillUsed=false;f.spells=0;f.firstMpBonus=false;f.mpBonusOn=false;
  let h=mk(f,f.id);h.bornTurn=-5;if(o.hp)h.hp=o.hp;f.units=[h,...(o.u||[]).map(([id,hp])=>{let u=mk(f,id);u.bornTurn=-5;u.side=f.id;if(hp)u.hp=hp;return u})]};
 side(p,a);side(c,b);round=2;turn=p;sel=-1;attacker=-1;skillMode=null}
// 相手の決まった動き
const F={hit:async(u,v)=>{if(u&&!ending){await strike(c,u,p,v||null);render()}},
 cast:async(k,t)=>{let i=c.hand.indexOf(k);if(i>=0&&!ending){await castSpell(c,i,t);render();await pause(calm()?0:300)}},
 skill:async P=>{let k=skillOf(c);if(k&&!ending){await runSkill(c,k,P);render();await pause(calm()?0:300)}}};

const L={
ep2:{note:'神殿と「破殿解放」をおぼえる一局。ゼウスが勝つところまで案内します。',foe:{id:0,stage:0,shrines:1},learn:'神殿と破殿解放',breachUse:'sky-6',
 setup:()=>board({mp:3,h:['sky-3'],d:['rain','sun','draw'],s:['sky-6','draw','draw']},{hp:6,s:['fire-8']}),
 foeTurn:()=>F.hit(foe()),
 steps:[
  say('まん中の<b>神殿</b>は、神さまを守る壁。でも割られるのは、悪いことばかりじゃないんだ',()=>'#shrine'+p.id),
  end('まずは「<b>ターン終了</b>」で、相手の番を見てみよう'),
  {say:'相手の攻撃！　悠真の神殿がねらわれてる……！',pos:'low',hl:()=>null,wait:()=>!!document.querySelector('.handzoom.breach .hz-btn.gold'),noNext:true},
  {say:'割れた神殿のカードは、<b>タダで使える</b>！　これが<b>破殿解放</b>。「<b>使う</b>」を押そう',hl:()=>'.handzoom.breach .hz-btn.gold:not([disabled])',wait:()=>!document.querySelector('.handzoom.breach')&&!!mine('sky-6')(),auto:async()=>{let b=document.querySelector('.handzoom.breach .hz-btn.gold:not([disabled])');if(b)b.click()}},
  watch('コスト5の大物が、タダで出てきた！　ピンチがチャンスになったね',uidSel(mine('sky-6'))),
  shrine(me,0,'反撃だ！　まず<b>ライガ</b>で、相手の最後の<b>神殿</b>を割ろう'),
  say('相手の神殿がなくなった。しもべもいないから、<b>主神を直接攻撃できる</b>よ',uidSel(foe)),
  last(mine('sky-6'),'とどめは、さっきの<b>嵐呼の雷獣</b>！　雷獣 →「攻撃する」→ 相手の主神')]},
ep3:{note:'主神の「進化」をおぼえる一局。ゼウスが勝つところまで案内します。',foe:{id:3,stage:0,shrines:2},learn:'進化',
 setup:()=>board({mp:3,g:2,u:[['sky-7']],h:['rain'],d:['sun','draw','draw'],s:['draw','draw','draw']},{hp:6,s:['g4','g4']}),
 foeTurn:()=>F.hit(foe(),mine('sky-7')()),
 steps:[
  say('<b>進化ゲージ</b>は、ライガの攻撃が当たると1つたまる。いまは <b>2/3</b>。あと1つ！',uidSel(me)),
  shrine(me,1,'<b>ライガ</b>で神殿を攻撃！　ライガ →「攻撃する」→ 相手の<b>神殿</b>'),
  evolve('ゲージ<b>3</b>と神力<b>3</b>がそろった！「<b>進化</b>」を押そう'),
  say('雷鼓解放ライガ！　攻撃力が<b>3から4</b>に上がって、体力もふえたよ',uidSel(me)),
  end(),
  watch('相手が霙神を攻撃！　でも攻撃した側も<b>反撃</b>を受ける。ハヤテの体力が2へったよ',uidSel(foe)),
  shrine(mine('sky-7'),0,'最後の神殿は<b>霙神</b>にまかせよう'),
  last(me,'相手の体力は<b>4</b>、ライガの攻撃力も<b>4</b>。進化したから届く！　<b>ライガ</b>でとどめだ')]},
ep4:{note:'「置くか、使うか」をおぼえる一局。ゼウスが勝つところまで案内します。',foe:{id:5,stage:0,shrines:1},learn:'神力に置くか、使うか',
 setup:()=>board({mp:3,h:['sun','zs-3'],d:['rain','draw','draw'],s:['draw','draw','draw']},{hp:3,s:['earth-8']}),
 foeTurn:()=>{},
 steps:[
  say('神力は<b>3</b>。でも「雲を駆ける天馬」は<b>コスト4</b>。1つ足りない……置く？　使う？',()=>'.manazone.mine'),
  say('「雲払い」は、敵に小さな雷を落とす呪文。味方にシールドがないと<b>落雷1</b>だけ。今日はもっと大きな一手がほしいね',()=>handSel('sun')),
  put('sun','いま要らないカードは<b>神力に置く</b>！　「雲払い」を上へ引き出して「<b>神力に置く</b>」'),
  call('zs-3','神力が<b>4</b>になった！　「<b>雲を駆ける天馬</b>」を<b>召喚</b>しよう'),
  shrine(me,0,'<b>ライガ</b>で、最後の<b>神殿</b>を割ろう'),
  last(mine('zs-3'),'天馬は<b>速攻</b>。出したターンにすぐ攻撃できるんだ。<b>天馬</b>でとどめ！')]},
ep5:{note:'神力を増やして、2枚を一度に使う一局。ゼウスが勝つところまで案内します。',foe:{id:5,stage:0,shrines:2},learn:'神力を増やす',
 setup:()=>board({mp:3,h:['sun','sky-4','zs-3'],d:['draw','rain','zs-s1'],s:['draw','draw','draw']},{mp:3,hp:5,s:['earth-8','earth-8']}),
 foeTurn:()=>F.skill({}),
 steps:[
  say('葵ちゃんの<b>大地</b>は、神力がどんどん増える。こっちも<b>毎ターン1枚</b>置いて、追いつこう',()=>'.manazone.mine'),
  put('sun','「雲払い」を<b>神力に置く</b>。3 → <b>4</b>'),
  shrine(me,1,'<b>ライガ</b>で神殿を1枚割ろう'),
  end('天馬はまだ出さない。次のターン、<b>まとめて</b>使うよ。「<b>ターン終了</b>」'),
  watch('コダマの<b>芽吹き</b>！　主神の力で神力が増えた。長引くと、大物が出てくるよ',uidSel(foe)),
  put('sky-4','もう1枚。「雲間の返照」を<b>神力に置く</b>。4 → <b>5</b>'),
  shrine(me,0,'<b>ライガ</b>で最後の神殿を割ろう'),
  call('zs-3','神力は<b>5</b>。まず4つ使って<b>天馬</b>を召喚！'),
  hit(mine('zs-3'),foe,'<b>天馬</b>で相手の主神を攻撃！　体力は 5 → <b>2</b>',()=>foe()&&foe().hp<=2),
  {...cast('zs-s1',foe,'残った神力<b>1</b>で「<b>雷霆の一閃</b>」。相手の主神に2ダメージでとどめ！'),wait:()=>ending==='勝利'}]},
ep6:{note:'「足止め」と「手札に戻す」への対応をおぼえる一局。ゼウスが勝つところまで案内します。',foe:{id:3,stage:0,shrines:2},learn:'足止めと、手札に戻す',
 setup:()=>board({mp:4,u:[['sky-7'],['zs-3']],h:['rain'],d:['draw','draw','sun'],s:['draw','draw','draw']},{mp:3,hp:3,h:['water-8'],s:['g4','g4']}),
 foeTurn:async()=>{await F.cast('water-8',mine('zs-3')());await F.skill({t:me()})},
 steps:[
  say('流の<b>奔流</b>は、カードを<b>手札に戻したり</b>、<b>足止め</b>したりして、流れを止めてくるよ',uidSel(foe)),
  shrine(me,1,'まずは<b>ライガ</b>で神殿を1枚'),
  end(),
  watch('天馬が<b>手札に戻された</b>！　ライガも<b>足止め</b>。足止めされると、次の番は攻撃できないんだ',uidSel(me)),
  say('でも、なくなったわけじゃない。戻されたカードは、<b>もう一度出せる</b>よ',()=>handSel('zs-3')),
  shrine(mine('sky-7'),0,'動ける<b>霙神</b>で、最後の神殿を割ろう'),
  call('zs-3','<b>天馬</b>をもう一度<b>召喚</b>！'),
  last(mine('zs-3'),'<b>速攻</b>だから、すぐ動ける。流れを取り返したね。<b>天馬</b>でとどめ！')]},
ep7:{note:'「相手の次の手」を読む一局。ゼウスが勝つところまで案内します。',foe:{id:3,stage:0,shrines:2},learn:'相手の次を読む',
 cap:'「もう一局」。本気になった流は、<br>その先まで読んでいた——',
 setup:()=>board({mp:3,u:[['sky-2',3]],h:['bolt','rain'],d:['draw','draw','sun'],s:['draw','draw','draw']},{hp:3,u:[['water-1']],s:['g4','g4']}),
 foeTurn:()=>F.hit(theirs('water-1')(),mine('sky-2')()),
 steps:[
  say('相手の番になったら、何をしてくるかな？　<b>潮先の鷺神</b>の攻撃力は<b>3</b>……',uidSel(theirs('water-1'))),
  say('こっちの<b>天狗</b>の体力も<b>3</b>。ちょうど倒せるから、きっとここをねらってくる！',uidSel(mine('sky-2'))),
  shrine(me,1,'先に<b>ライガ</b>で神殿を1枚割っておこう'),
  cast('bolt',mine('sky-2'),'読めたら、待ちぶせだ。「<b>招雷</b>」は次のダメージを<b>0</b>にする。<b>天狗</b>に使おう'),
  end(),
  watch('読みどおり、天狗に攻撃！　ダメージは<b>0</b>。<b>反撃</b>で鷺神が倒れたよ',uidSel(mine('sky-2'))),
  shrine(me,0,'道が開いた。<b>ライガ</b>で最後の神殿を割ろう'),
  last(mine('sky-2'),'守りぬいた<b>天狗</b>で、とどめ！')]},
ep8:{note:'負けそうな番を「耐える」一局。ゼウスが勝つところまで案内します。',foe:{id:0,stage:0,shrines:1},learn:'守って耐える',
 setup:()=>board({mp:3,hp:4,h:['sky-8','sun','zs-3'],d:['draw','draw','rain'],s:[]},{hp:6,s:['fire-8']}),
 foeTurn:()=>F.hit(foe(),me()),
 steps:[
  say('悠真の<b>神殿がもうない</b>！　しもべもいないから、次はライガが<b>直接ねらわれる</b>よ',uidSel(me)),
  say('カグラは攻撃力<b>4</b>に、火の拳で<b>+1</b>。合わせて<b>5</b>ダメージ。ライガの体力は<b>4</b>……このままだと負け！',uidSel(foe)),
  cast('sky-8',null,'「<b>稲光</b>」で、ライガに<b>シールド2</b>。次に受けるダメージが2へるよ'),
  put('sun','次の番のために「雲払い」を<b>神力に置く</b>。3 → <b>4</b>'),
  end('このターンは攻めずに<b>耐える</b>。「<b>ターン終了</b>」'),
  watch('5が3に！　体力<b>1</b>で耐えた！　しかも<b>反撃</b>で、カグラの体力も3へったよ',uidSel(me)),
  call('zs-3','今度はこっちの番。<b>天馬</b>を<b>召喚</b>！'),
  shrine(mine('zs-3'),0,'<b>速攻</b>の天馬で、神殿を割ろう'),
  last(me,'カグラの体力は<b>3</b>。<b>ライガ</b>でとどめ！')]},
ep9:{note:'「使う順番」をおぼえる一局。ゼウスが勝つところまで案内します。',foe:{id:0,stage:0,shrines:1},learn:'使う順番',
 setup:()=>board({mp:4,u:[['sky-1']],h:['sky-3','zs-s1'],d:['draw','draw','draw'],s:['draw','draw','draw']},{hp:5,u:[['fire-1']],s:['fire-8']}),
 foeTurn:()=>{},
 steps:[
  say('このターンで勝てるよ。カギは<b>順番</b>。「雨脚の矢」は、<b>シールドがある味方</b>に使うと<b>攻撃力+2</b>になるんだ',()=>handSel('sky-3')),
  cast('zs-s1',theirs('fire-1'),'まず道を開けよう。「<b>雷霆の一閃</b>」を、相手の<b>しもべ</b>に'),
  shrine(mine('sky-1'),0,'次に<b>アヤ</b>で神殿を割ろう'),
  power(me,'相手の体力は5、ライガは3。足りない……そこで主神の力「<b>結界</b>」！　「<b>神の効果</b>」→ <b>ライガ</b>'),
  cast('sky-3',me,'シールドが付いた！　いまなら「<b>雨脚の矢</b>」で攻撃力+2。<b>ライガ</b>に使おう'),
  last(me,'攻撃力は<b>5</b>！　守るのも、一手だね。<b>ライガ</b>でとどめ！')]},
ep10:{note:'「墓地」と「断末魔」をおぼえる一局。ゼウスが勝つところまで案内します。',foe:{id:10,stage:0,shrines:1},learn:'墓地と断末魔',
 cap:'勝った、はずなのに。<br>この気配は、いったい——',
 setup:()=>board({mp:3,u:[['sky-1'],['sky-2']],h:['zs-s1'],d:['draw','draw','draw'],s:['draw','draw','draw']},{hp:3,u:[['mystic-6',3]],s:['mystic-8'],v:['an-1']}),
 foeTurn:()=>{},
 steps:[
  say('朔の<b>神秘</b>は「倒れても、終わらない」。<b>薄暮の呪い手</b>は、倒れたときに力を出す<b>断末魔</b>を持ってる',uidSel(theirs('mystic-6'))),
  say('倒れたカードが行く場所が<b>墓地</b>。呪い手を倒すと、ここから<b>しもべが1体戻ってくる</b>よ。先に見ておこう',()=>'.arena.duel .zone.foe .pile-grave,.arena.duel .pile-grave.foe'),
  hit(me,theirs('mystic-6'),'わかっていれば、こわくない。<b>ライガ</b>で<b>呪い手</b>を攻撃！',()=>!theirs('mystic-6')()),
  say('<b>黒ジャッカル</b>が墓地から戻ってきた！　でも体力は<b>1</b>だけ',uidSel(theirs('an-1'))),
  cast('zs-s1',theirs('an-1'),'残しておいた「<b>雷霆の一閃</b>」で、<b>黒ジャッカル</b>を倒そう'),
  shrine(mine('sky-1'),0,'<b>アヤ</b>で最後の神殿を割って……'),
  last(mine('sky-2'),'もう守るものはない。<b>天狗</b>でとどめ！')]}
};
const CAP=window.EP_CAP={};
for(const k in L){let ep=epByKey(k),x=L[k],B0=ep.battle||{};ep.battle={type:'guided',hero:2,foe:x.foe,rival:B0.rival,note:x.note,steps:x.steps.flat(),setup:x.setup,foeTurn:x.foeTurn,script:true,guideBreach:!!x.breachUse};
 ep.finale=['story/'+k+'/big1.webp'];if(x.cap)CAP[k]=x.cap}
const LEARN={ep1:'召喚と攻撃'};for(const k in L)LEARN[k]=L[k].learn;

EP1_STEPS.forEach(x=>{if(x.wait&&/ターン終了/.test(x.say)){x.enter=function(){this.n=p.turns};x.wait=function(){return turn===c||p.turns>this.n}}});
// ---- 効果の相手を選ぶ画面でも、選ぶ先を1つに決めて案内する ----
{const as=tutAskSay;tutAskSay=function(s){if(!window.__epTut)return as.apply(this,arguments);let a=document.querySelector('.handzoom.ask'),q=TUT&&TUT.el&&TUT.el.querySelector('.tut-txt p');if(!q)return;
 if(a){let L=[...a.querySelectorAll('.hz-btn')];if(L[0]&&!a.__ls){a.__ls=1;L.forEach((b,i)=>{if(i){b.disabled=true;b.style.opacity=.35}else b.classList.add('tut-glow')})}if(TUT.askHtml==null){TUT.askHtml=q.innerHTML;q.innerHTML='カードの<b>効果</b>が出たよ。光っている所をタップして、力を渡そう'}}
 else if(TUT.askHtml!=null){q.innerHTML=TUT.askHtml;TUT.askHtml=null}}}
{const pt=playTarget;playTarget=function(){return window.__epTut&&document.querySelector('.handzoom.ask')?'.handzoom.ask .hz-btn:not([disabled])':pt.apply(this,arguments)}}
// ---- 相手は決まった動きだけをする ----
const sB=()=>{let B=epCurBattle();return B&&B.script?B:null};
{const ap=aiPlay;aiPlay=async function(f){if(f===c&&sB())return;return ap.apply(this,arguments)}}
{const as=aiSkillPlan;aiSkillPlan=function(f){if(f===c&&sB())return null;return as.apply(this,arguments)}}
let did=-1;
{const aa=aiAttack;aiAttack=async function(f){let B=f===c&&sB();if(!B)return aa.apply(this,arguments);if(did===c.turns)return;did=c.turns;await B.foeTurn()}}
{const cu=chargeUI;chargeUI=async function(f){if(f===c&&sB())return;return cu.apply(this,arguments)}}
// 相手の神殿が割れても、静かに手札へ（案内にない出来事を起こさない）
{const bo=breachOne;breachOne=async function(f,k){if(f===c&&sB()){f.hand.push(k);return}return bo.apply(this,arguments)}}

// ---- 対戦の始まり：フィールドの紹介とシャッフルを流し、終わってから案内を出す ----
epGuidedStart=function(ep){let B=ep.battle;did=-1;window.__ep=ep.key;window.__epTut=ep.key;window.__tutorial=true;window.__epEarly=false;window.__epFinShown=0;window.__epFinPending=0;window.__epEvoDone=false;window.__epHintSeen={};
 TUT_STEPS.length=0;B.steps.forEach(x=>{delete x._done;TUT_STEPS.push(x)});window.__myDeckNext=false;
 window.__storyFoe={id:B.foe.id,stage:B.foe.stage||0,shrines:B.foe.shrines||1,deck:standardDeck(B.foe.id)};start(B.hero);
 try{B.setup()}catch(e){console.error(e)}render();
 let run=window.__lsRun=(window.__lsRun||0)+1,t0=Date.now(),clear=0,iv=setInterval(()=>{
  if(run!==window.__lsRun||window.__epTut!==ep.key||!document.querySelector('.arena.duel')){if(run!==window.__lsRun||Date.now()-t0>3000)clearInterval(iv);return}
  if(introRun||document.querySelector('.arena.duel.warming,.introcover,.intro-layer')){clear=0;return}
  if(++clear<4)return;clearInterval(iv);busy=false;render();TUT={i:0,el:null,ring:null,timer:null,allow:null};tutGuardOn();tutDraw();TUT.timer=setInterval(tutTick,150)},60)};
{const h=home;home=function(){window.__lsRun=(window.__lsRun||0)+1;return h.apply(this,arguments)}}
// 「スキップ」は、自由な対戦に切り替えず、その話の決着まで進める
{const te=tutEnd;tutEnd=function(skip){let k=window.__epTut,r=te.apply(this,arguments);if(skip&&k&&!ending){document.querySelectorAll('.handzoom,.tapview').forEach(x=>x.remove());busy=false;ending='勝利';resultScreen()}return r}}

// ---- 決着の大ゴマに、ひとこと添える（第7話・第10話） ----
{const es=epSplash;epSplash=function(list){let r=es.apply(this,arguments);try{let t=CAP[(/story\/(ep\d+)\/big/.exec(list&&list[0]||'')||[])[1]],o=[...document.querySelectorAll('.cm-splash')].pop();if(t&&o){let q=document.createElement('p');q.className='sp-cap';q.innerHTML=t;o.appendChild(q)}}catch(e){}return r}}

// ---- 詰め神の画面に「基本」をならべる（その話を読み終えると開く） ----
window.lessonStart=function(k){let ep=epByKey(k);if(!ep)return;window.__lsDrill=k;EPCUR=ep;epStartBattle(k)};
{const aw=epAfterWin;epAfterWin=function(ep){if(window.__lsDrill!==ep.key){window.__lsDrill=null;return aw.apply(this,arguments)}
 window.__lsDrill=null;window.__ep=null;window.__epBattle=null;ending='';window.__epScene=true;tag.textContent='';let n=EPISODES.indexOf(ep),nx=EPISODES[n+1],open=nx&&LEARN[nx.key]&&epSave()[nx.key];
 app.innerHTML='<div class="scene resultscreen win"><div class="sc-bg dim"></div><div class="sc-frame"></div><div class="rs-in"><p class="rs-sub">基本 '+(n+1)+'「'+LEARN[ep.key]+'」</p><h2 class="rs-title">詰み</h2><p class="rs-why">見事な一手です。</p><div class="rs-actions">'
 +(open?'<button class="btn-gold-s" onclick="lessonStart(\''+nx.key+'\')">次の基本へ</button>':'')+'<button class="'+(open?'btn-navy':'btn-gold-s')+'" onclick="puzzleMenu()">問題を選ぶ</button><button class="btn-navy" onclick="home()">ホーム</button></div></div></div>'}}
{const fs=epSplash;epSplash=function(){return window.__lsDrill&&window.__epTut===window.__lsDrill?Promise.resolve():fs.apply(this,arguments)}}
for(const n of ['epOpen','storyMenu','home']){const f0=window[n];window[n]=function(){window.__lsDrill=null;return f0.apply(this,arguments)}}
{const pm=puzzleMenu;puzzleMenu=function(){window.__lsDrill=null;window.__epScene=false;let r=pm.apply(this,arguments);try{let box=document.querySelector('.pz-list'),e=epSave();if(!box)return r;
 let h='<h3 class="ls-h">基本<small>ストーリーを読むと開きます・勝つまで案内つき</small></h3><div class="ls-list">'+Object.keys(LEARN).sort((a,b)=>a.slice(2)-b.slice(2)).map((k,i)=>{let o=!!e[k];return '<button class="ls-item'+(o?'':' lock')+'" '+(o?'onclick="lessonStart(\''+k+'\')"':'disabled')+'><i>'+(i+1)+'</i><b>'+LEARN[k]+'</b><small>'+(o?'第'+(i+1)+'話':'第'+(i+1)+'話を読むと開く')+'</small></button>'}).join('')+'</div><h3 class="ls-h">応用<small>このターンだけで、相手の主神を倒そう</small></h3>';
 box.insertAdjacentHTML('beforebegin',h);let ld=document.querySelector('.pl-lead');if(ld){ld.innerHTML=ld.innerHTML.replace(/^このターンだけで、相手の主神を倒そう<br>/,'');box.before(ld)}}catch(e){console.error(e)}return r}}
})();
