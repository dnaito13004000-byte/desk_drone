// ==== 第二弾パック『異国の神々たち』（2026-12-02）====
// 新しい主神5柱（ゼウス・ポセイドン・アヌビス・オーディン・ロキ）と、しもべ20・呪文15・幻影。数値は勝率シミュレーションで調整済み。
// セーブの形は変えない（所持カードは今までと同じ [id, レア] の並び。主神は 20〜24、カードは zs-1 などのキー）。
(()=>{
const T=window.__P2T||{};const V=(k,d)=>T[k]!=null?T[k]:d;
const NEW=[20,21,22,23,24];
const PACK1={no:1,name:'雷鳴の社',heroes:[...SET_ALL.heroes],allies:[...SET_ALL.allies],spells:[...SET_ALL.spells]};
const st=(rank,name,atk,hp,skill,cost,fx,text)=>({rank,name,atk,hp,skill,cost,fx,text});
// 2026-12-25 能力が控えめだった3柱（ゼウス・ポセイドン・オーディン）：技を神力1にして強め、攻撃力・体力を下げた
GOD_CARDS[20]={key:'zeus',name:'ゼウス',type:'天象',pack:2,stages:[
 st('N','幼神ゼウス',V('z0a',3),V('z0h',7),'雷霆',1,{p2:'zeus',bolt0:V('zb0',1)},'雷霆（神力{cost}）：敵1体に落雷{bolt0}'),
 st('R','雷雲解放ゼウス',V('z1a',3),V('z1h',9),'雷霆',1,{p2:'zeus',bolt0:V('zb1',2),killDraw:1},'雷霆（神力{cost}）：敵1体に落雷{bolt0}。落雷で敵のしもべを倒したら1枚引く'),
 st('SR','万雷天神ゼウス',V('z2a',4),V('z2h',10),'万雷',1,{p2:'zeus',bolt0:V('zb2',3),killDraw:1,chain:2,amp:V('zamp',0)},'万雷（神力{cost}）：敵1体に落雷{bolt0}、さらに別の敵1体に落雷{chain}。落雷で敵のしもべを倒したら1枚引く')]};
GOD_CARDS[21]={key:'poseidon',name:'ポセイドン',type:'奔流',pack:2,stages:[
 st('N','幼神ポセイドン',V('p0a',3),V('p0h',8),'津波',1,{p2:'pos',cap:V('pc0',2)},'津波（神力{cost}）：敵のしもべすべてに、このターン自分が使った呪文の数だけダメージ（最大{cap}）'),
 st('R','大波解放ポセイドン',V('p1a',4),V('p1h',11),'津波',1,{p2:'pos',cap:V('pc1',3),spHeal:1,spDmg:1},'津波（神力{cost}）：敵のしもべすべてに、このターン自分が使った呪文の数だけダメージ（最大{cap}）。呪文を使うたび、敵1体に1ダメージを与え、このカードの体力を1回復する'),
 st('SR','深海震神ポセイドン',V('p2a',5),V('p2h',13),'津波',1,{p2:'pos',cap:V('pc2',4),spDmg:2},'津波（神力{cost}）：敵のしもべすべてに、このターン自分が使った呪文の数だけダメージ（最大{cap}）。呪文を使うたび、敵1体に1ダメージを{spDmg}回')]};
GOD_CARDS[22]={key:'anubis',name:'アヌビス',type:'神秘',pack:2,stages:[
 st('N','幼神アヌビス',V('a0a',2),V('a0h',8),'審判',2,{p2:'anu'},'審判（神力{cost}）：体力が自分の魂の数以下の、敵のしもべ1体を破壊する'),
 st('R','天秤解放アヌビス',V('a1a',3),V('a1h',10),'審判',2,{p2:'anu',soulDraw:1},'審判（神力{cost}）：体力が自分の魂の数以下の、敵のしもべ1体を破壊する。自分のターン開始時、魂が3以上なら1枚引く'),
 st('SR','冥界審判神アヌビス',V('a2a',5),V('a2h',13),'審判',2,{p2:'anu',soulDraw:1,judgeSoul:1,revive:1},'審判（神力{cost}）：体力が自分の魂の数以下の、敵のしもべ1体を破壊し、魂+1。破壊できる相手がいないときは、魂を3使って墓地のしもべ1体を場に戻す。自分のターン開始時、魂が3以上なら1枚引く')]};
GOD_CARDS[23]={key:'odin',name:'オーディン',type:'大地',pack:2,stages:[
 st('N','幼神オーディン',V('o0a',3),V('o0h',9),'知恵の泉',1,{p2:'odin',drawN:1},'知恵の泉（神力{cost}）：1枚引く'),
 st('R','ルーン解放オーディン',V('o1a',3),V('o1h',12),'知恵の泉',1,{p2:'odin',drawN:1,handAtk:2},'知恵の泉（神力{cost}）：1枚引く。手札が5枚以上なら、このカードの攻撃力+{handAtk}'),
 st('SR','全知神オーディン',V('o2a',4),V('o2h',12),'知恵の泉',1,{p2:'odin',drawN:2,lowDraw:1,spear:3},'神槍：このカードが攻撃したとき、手札が5枚以上なら、敵1体に{spear}ダメージ。知恵の泉（神力{cost}）：2枚引く。自分のターン開始時、手札が3枚以下なら1枚引く')]};
GOD_CARDS[24]={key:'loki',name:'ロキ',type:'烈火',pack:2,stages:[
 st('N','幼神ロキ',V('l0a',3),V('l0h',8),'化かし',V('lc0',1),{p2:'loki'},'化かし（神力{cost}）：幻影（攻撃力1・体力1、出たターンから攻撃できる）を1体出す'),
 st('R','変幻解放ロキ',V('l1a',4),V('l1h',10),'化かし',V('lc0',1),{p2:'loki',illPing:1},'化かし（神力{cost}）：幻影を1体出す。自分の幻影が倒れたとき、敵1体に1ダメージ'),
 st('SR','終末戯神ロキ',V('l2a',6),V('l2h',12),'終焉の宴',2,{p2:'loki',illPing:1,illStart:1,feast:V('lf',3)},'自分のターン開始時、幻影を1体出す。自分の幻影が倒れたとき、敵1体に1ダメージ。終焉の宴（神力{cost}）：自分の幻影をすべて破壊し、1体につき敵の主神に{feast}ダメージ')]};
for(const id of NEW){names[id]=GOD_CARDS[id].name;titles[id]=titles[id]||'';SET_ALL.heroes.push(id);if(!HERO_IDS.includes(id))HERO_IDS.push(id)}
// ---- カード（しもべ・呪文）----
const A=(k,name,color,r,cost,atk,hp,full)=>EXP_CARDS[k]={name,color,kind:'ally',r,cost,atk,hp,text:full,full,p2:1};
const S=(k,name,color,r,cost,full)=>EXP_CARDS[k]={name,color,kind:'spell',r,cost,atk:null,hp:null,text:full,full,p2:1};
A('zs-1','天翔ける神鷲','天象','N',2,2,3,'登場したとき、敵1体に落雷1');
A('zs-2','雷槌を鍛える一つ目の巨人','天象','N',3,2,5,'自分の落雷のダメージ+1');
A('zs-3','雲を駆ける天馬','天象','R',4,3,5,'出たターンから攻撃できる。登場したとき、このしもべにシールド（次に受けるダメージ−1）');
A('zs-4','百腕の巨神','天象','R',5,4,8,'自分のターン終了時、ランダムな敵1体に落雷1を2回');
S('zs-s1','雷霆の一閃','天象','N',1,'敵1体に落雷2');
S('zs-s2','天空の玉座','天象','N',2,'味方全員にシールド（次に受けるダメージ−1）。自分の主神が天象なら1枚引く');
S('zs-s3','神槍ケラウノス','天象','R',3,'敵のしもべ1体に落雷4。倒したら、敵の主神に2ダメージ');
A('ps-1','波間を跳ねる海馬','奔流','N',2,2,3,'自分が呪文を使ったターン、攻撃力+2');
A('ps-2','歌で惑わす海の魔女','奔流','N',3,2,4,'敵を足止めするか手札に戻したターン、攻撃力+2');
A('ps-3','渦を呑む大渦の魔物','奔流','R',4,2,6,'自分が呪文を使うたび、敵1体に1ダメージ');
A('ps-4','深淵の大海獣','奔流','R',5,4,6,'登場したとき、敵のしもべ1体を手札に戻す');
S('ps-s1','潮騒の祈り','奔流','N',1,'1枚引く。このターンすでに呪文を使っていれば、神力を1回復する');
S('ps-s2','海神の三叉矛','奔流','N',2,'敵1体に2ダメージ。このターン2枚目以降の呪文なら3ダメージ');
S('ps-s3','沈む都の大波','奔流','R',3,'敵のしもべすべてに1ダメージ。そのあと、敵のしもべ1体を手札に戻す');
A('an-1','墓守の黒ジャッカル','神秘','N',1,1,2,'登場したとき、魂+1');
A('an-2','天秤を記す書記神','神秘','N',3,2,4,'登場したとき、魂が3以上なら1枚引く');
A('an-3','心臓を喰らう獣','神秘','R',4,3,6,'攻撃で敵のしもべを倒したとき、魂+1。このしもべの体力を2回復する');
A('an-4','冥府の舟守','神秘','R',5,3,7,'自分のターン開始時、魂を2使って、自分の墓地のコスト3以下のしもべ1体を体力1で場に戻す');
S('an-s1','永遠の包帯','神秘','N',1,'自分の墓地のしもべ1体を手札に戻す。魂+1');
S('an-s2','心臓の計量','神秘','N',2,'敵のしもべ1体に、自分の魂の数だけダメージ（最大5）。魂が1以上のときに使える');
S('an-s3','死者の書','神秘','R',3,'魂を3使い、2枚引く。自分の墓地のしもべ1体を手札に戻す。魂が3以上のときに使える');
A('od-1','思考の大鴉','大地','N',2,1,3,'登場したとき、1枚引く');
A('od-2','記憶の大鴉','大地','N',2,1,3,'登場したとき、自分の墓地の呪文1枚を手札に戻す');
A('od-3','魂を選ぶ戦乙女','大地','R',4,3,5,'味方のしもべが倒れたとき、そのしもべを手札に戻す（1ターンに1回）');
A('od-4','八脚の神馬','大地','R',5,5,7,'攻撃したとき、1枚引く');
S('od-s1','ルーンの刻印','大地','N',1,'1枚引く。このターンに自分の神力が増えていたら、もう1枚引く');
S('od-s2','賢者の泉','大地','N',2,'山札の上3枚を見て1枚を手札に加え、残りを山札の下に置く');
S('od-s3','神槍グングニル','大地','R',3,'敵1体に、自分の手札の枚数だけダメージ（最大5）');
A('lk-1','いたずら火の小鬼','烈火','N',2,2,3,'登場したとき、幻影を1体出す');
A('lk-2','世界を巻く大蛇の子','烈火','N',3,2,6,'自分のターン終了時、攻撃力+1（最大+3）');
A('lk-3','冥府の娘','烈火','R',4,3,5,'味方のしもべが倒れるたび、敵の主神に1ダメージ');
A('lk-4','鎖を断つ大狼','烈火','R',5,6,5,'攻撃した相手に、追加で2ダメージ');
S('lk-s1','まやかしの炎','烈火','N',1,'幻影を2体出す');
S('lk-s2','嘘つきの舌','烈火','N',2,'敵のしもべ1体に、このターンに味方が攻撃した回数+1のダメージ（最大3）');
S('lk-s3','終末の業火','烈火','R',3,'おたがいのしもべすべてに3ダメージ');
EXP_CARDS['lk-t']={name:'幻影',color:'烈火',kind:'ally',r:'N',cost:0,atk:1,hp:1,text:'出たターンから攻撃できる',full:'出たターンから攻撃できる（ロキや炎のカードが出す、攻撃力1・体力1のしもべ。山札には入らない）',p2:1,token:1};
const P2K=Object.keys(EXP_CARDS).filter(k=>EXP_CARDS[k].p2);
for(const k of P2K){let e=EXP_CARDS[k];CARD_TABLE[k]={r:e.r,name:e.name,short:e.text,full:e.full,exp:true};if(e.kind==='ally'){names[k]=e.name;titles[k]='';types[k]=e.color;gods[k]=[e.atk,e.hp]}}
const PACK2={no:2,name:'異国の神々たち',heroes:NEW.slice(),allies:P2K.filter(k=>EXP_CARDS[k].kind==='ally'&&!EXP_CARDS[k].token),spells:P2K.filter(k=>EXP_CARDS[k].kind==='spell')};
SET_ALL.allies.push(...PACK2.allies);SET_ALL.spells.push(...PACK2.spells);SET_ALL.cards=[...SET_ALL.heroes,...SET_ALL.allies,...SET_ALL.spells];
window.PACKS=[PACK1,PACK2];
TERMS.push(['落雷','敵1体にダメージを与える効果。「落雷N」はNダメージ。一つ目の巨人など「落雷+1」の効果があると増える。'],
 ['魂','どちらかのしもべが倒れるたびに1つたまる（最大6）。アヌビスの審判や、神秘の第二弾カードが使う。'],
 ['幻影','攻撃力1・体力1のしもべ。出たターンから攻撃できる。倒れても墓地には行かない。']);
// ---- デッキ：新しい主神は、第二弾の自分の色のカード2枚ずつ（14枚）＋同じ色の第1弾カード6枚 ----
const BASEOF={20:2,21:3,22:10,23:5,24:0};
{const sd=standardDeck;standardDeck=function(id){if(!NEW.includes(id))return sd.apply(this,arguments);
 let col=GOD_CARDS[id].type,own=k=>save.cards.filter(x=>x[0]===k).length,mine=P2K.filter(k=>!EXP_CARDS[k].token&&EXP_CARDS[k].color===col&&own(k)>0),deck=[];
 for(const k of mine)for(let j=0;j<Math.min(2,own(k));j++)deck.push(k);
 let old=sd.call(this,BASEOF[id]).filter(k=>!P2K.includes(k));
 for(const k of old){if(deck.length>=20)break;if(!deck.includes(k))deck.push(k)}for(const k of old){if(deck.length>=20)break;if(deck.filter(x=>x===k).length<2)deck.push(k)}return deck.slice(0,20)}}
// ---- 小道具 ----
const ST=()=>window.__S;const cnt=(k,n=1)=>{let s=ST();if(s)s[k]=(s[k]||0)+n};
const P2=f=>f&&NEW.includes(f.id)?heroFx(f):{};
const alive=f=>f.units.filter(u=>u.hp>0);
const space=f=>f.units.filter(u=>u.hp>0).length<3;
function token(f,n){for(let i=0;i<n&&space(f);i++){let u=mk(f,'lk-t');u.bornTurn=f.turns;u.haste=true;u.side=f.id;u.tok=1;f.units.push(u);cnt('ill'+f.id)}}
function boltAmp(f){let n=f.units.filter(u=>u.id==='zs-2'&&u.hp>0).length;if(P2(f).amp)n+=P2(f).amp;return n}
// ライガ（R・SR）：シールドを持つ味方が攻撃されたら、攻撃した敵に落雷。獅子王の2回目など「攻撃されたときの効果を受けない」攻撃には出ない
{const rs=resolveStrike;resolveStrike=function(f,u,d,v){let g=v&&d&&(v.shield||0)>0&&heroOf(d)?heroFx(d).thunder||0:0,nm=g&&d.stage>=2?'天守':'雷壁';f.thunderHit=null;let r=rs.apply(this,arguments);
 try{if(g&&!ending&&!f.pureHit&&u.hp>0&&f.units.includes(u)){let n=g+boltAmp(d),x=hurt(u,n);latest+='　'+nm+'の落雷：'+names[u.id]+'に'+x;f.thunderHit={n:x};cnt('thunder');settle(f,d)}}catch(e){console.error(e)}return r}}
{const us=unitStatus;unitStatus=function(f,u){let t=us.apply(this,arguments);try{let g=f&&heroOf(f)&&heroFx(f).thunder;if(g&&u.shield>0)t.push('落雷の反撃：このカードを攻撃した敵に落雷'+g)}catch(e){}return t}}
// 神槍（オーディンSR）：攻撃したとき、手札が5枚以上なら敵1体に3ダメージ。倒せるしもべ→（神殿が残る間は）攻撃力の高いしもべ→主神 の順にねらう
{const rs=resolveStrike;resolveStrike=function(f,u,d,v){f.spearHit=null;let r=rs.apply(this,arguments);
 try{let n=u.hero&&!ending&&f.units.includes(u)?P2(f).spear||0:0;if(n&&f.hand.length>=5){let L=d.units.filter(x=>x.hp>0),M=L.filter(x=>!x.hero).sort((a,b)=>atkOf(b)-atkOf(a)),t=M.find(x=>x.hp<=n-(x.shield||0)&&!x.ward)||(d.shrines.length?M[0]:null)||heroOf(d);
  if(t&&t.hp>0){let sh=d.shrines.length,x=hurt(t,n);latest+='　神槍：'+names[t.id]+'に'+x+'ダメージ';cnt('spear');let uid=t.uid;settle(d,f);f.spearHit={uid,n:x,sh:sh-d.shrines.length}}}}catch(e){console.error(e)}return r}}
function pickFoe(f,n,heroOK=true){let d=foeOf(f),L=d.units.filter(u=>u.hp>0&&(heroOK||!u.hero));if(!L.length)return null;
 let kill=L.filter(u=>!u.hero&&u.hp<=n-(dmgCut(u)||0)-(u.shield||0)).sort((a,b)=>atkOf(b)-atkOf(a));if(kill.length)return kill[0];
 let m=L.filter(u=>!u.hero).sort((a,b)=>atkOf(b)*2-b.hp-(atkOf(a)*2-a.hp));if(m.length)return m[0];return L[0]}
function bolt(f,t,n,src){if(!t)return 0;n+=boltAmp(f);let was=t.hp>0,x=hurt(t,n);cnt('bolt'+f.id,x);latest+='　'+src+'：'+names[t.id]+'に'+x;
 try{if(/雷|神鷲|百腕/.test(src)&&typeof burst==='function'&&!calm()){let e=document.getElementById('u'+t.uid);if(e){let r=body(e,.45);burst('bolt',r.x,r.y);struck(e)}}}catch(e){}
 if(was&&t.hp<=0&&!t.hero&&P2(f).killDraw){drawN(f,1);cnt('zdraw')}return x}
function revive(f,k,hp){if(!space(f))return null;let u=mk(f,sumId(k));u.hp=hp||u.max;u.bornTurn=f.turns;u.side=f.id;f.units.push(u);let i=(f.grave||[]).lastIndexOf(k);if(i>=0)f.grave.splice(i,1);return u}
const graveA=f=>(f.grave||[]).filter(k=>isSum(k)&&!(EXP_CARDS[k]&&EXP_CARDS[k].token));
const graveS=f=>(f.grave||[]).filter(k=>!isSum(k));
const soul=(f,n)=>{f.souls=Math.max(0,Math.min(6,(f.souls||0)+n))};
let tkey=0;{const b0=begin;begin=function(f){tkey++;return b0.apply(this,arguments)}}
// 呪文が墓地に行く（記憶の大鴉用）
// ---- 攻撃力の補正 ----
{const sa=sunAura;sunAura=function(u){let r=sa.apply(this,arguments)||0;try{let s=u&&ownerOf(u);if(!s)return r;
 if(u.id==='ps-1'&&turn===s&&(s.spells||0)>0)r+=2;
 if(u.id==='ps-2'&&turn===s&&(s.ctrl||0)>0)r+=2;
 if(u.hero&&s.id===23&&s.stage===1&&s.hand.length>=5)r+=V('oHand',2);
 }catch(e){}return r}}
// ---- 速攻 ----
{const ho=hasteOf;hasteOf=function(f,u){if(u&&(u.id==='zs-3'||u.id==='lk-t'))return true;return ho.apply(this,arguments)}}
// ---- 登場時 ----
{const oe=onEnter;onEnter=function(f,u){let r=oe.apply(this,arguments);try{let d=foeOf(f);
 if(u.id==='zs-1')bolt(f,pickFoe(f,1+boltAmp(f)),1,'神鷲');
 if(u.id==='zs-3')addBarrier(u,'zs',1);
 if(u.id==='ps-4'){let t=mates(d).sort((a,b)=>threat(b)-threat(a))[0];if(t){f.ctrl=(f.ctrl||0)+1;d.units=d.units.filter(x=>x!==t);if(!(EXP_CARDS[t.id]&&EXP_CARDS[t.id].token))d.hand.push(handKey(t.id))}}
 if(u.id==='an-1')soul(f,1);
 if(u.id==='an-2'&&(f.souls||0)>=3)drawN(f,1);
 if(u.id==='od-1')drawN(f,1);
 if(u.id==='od-2'){let L=graveS(f);if(L.length){let k=L[L.length-1];f.grave.splice(f.grave.lastIndexOf(k),1);f.hand.push(k)}}
 if(u.id==='lk-1')token(f,1);
 settle(d,f)}catch(e){console.error(e)}return r}}
// ---- 攻撃のあと ----
{const as=afterStrike;afterStrike=function(f,u,d,v,w){try{
 if(u.id==='lk-4'&&v&&v.hp>0){hurt(v,V('fenX',2));cnt('fen')}
 if(u.id==='od-4'){drawN(f,1);latest+='　八脚の神馬：1枚引いた'}
 if(u.id==='an-3'&&v&&!v.hero&&v.hp<=0){soul(f,1);u.hp=Math.min(u.max,u.hp+2)}
 }catch(e){console.error(e)}return as.apply(this,arguments)}}
// ---- 呪文を使ったとき ----
{const pl=play;play=function(f,i,t){let k=f.hand[i],r=pl.apply(this,arguments);try{if(r===true&&!isSum(k)){let d=foeOf(f); let x=P2(f);if(x.spHeal){let h=heroOf(f);if(h)h.hp=Math.min(h.max,h.hp+1)}
 for(let j=0;j<(x.spDmg||0)&&!ending;j++){bolt(f,pickFoe(f,1),1-boltAmp(f),'海神');settle(d,f)}
 for(const u of f.units)if(u.id==='ps-3'&&u.hp>0)bolt(f,pickFoe(f,1),1-boltAmp(f),'大渦');
 settle(d,f)}}catch(e){console.error(e)}return r}}
// ---- 倒れたとき（settle の前後で比べる）----
let depth=0;
{const sg=settle;settle=function(...sides){let all=[p,c].filter(Boolean),before=new Map();for(const s of all)for(const u of s.units)if(!u.hero&&u.hp<=0)before.set(u,s);
 let r=sg.apply(this,arguments);if(depth>4||ending||!before.size)return r;depth++;try{
 for(const [u,s] of before){if(s.units.includes(u))continue;let o=foeOf(s);
  if(u.tok){let i=(s.grave||[]).lastIndexOf('lk-t');if(i>=0)s.grave.splice(i,1);if(P2(s).illPing){bolt(s,pickFoe(s,1),1-boltAmp(s),'幻影');cnt('illPing')}}
  for(const x of all)soul(x,1);
  let val=s.units.find(x=>x.id==='od-3'&&x.hp>0);if(val&&!u.tok&&s.valkT!==tkey){s.valkT=tkey;let i=(s.grave||[]).lastIndexOf(handKey(u.id));if(i>=0){s.grave.splice(i,1);s.hand.push(handKey(u.id));cnt('valk')}}
  for(const x of s.units)if(x.id==='lk-3'&&x.hp>0){dmgHero(o,1,'冥府の娘');cnt('hel')}}
 settle(p,c)}catch(e){console.error(e)}finally{depth--}return r}}
// ---- ターン開始・終了 ----
{const ts=turnStart;turnStart=function(f){let r=ts.apply(this,arguments);try{if(!f||ending)return r;let x=P2(f);
 if(x.soulDraw&&(f.souls||0)>=3)drawN(f,1);
 for(const u of f.units)if(u.id==='an-4'&&u.hp>0&&(f.souls||0)>=2&&space(f)){let L=graveA(f).filter(k=>cardCost(k)<=3);if(L.length){let k=L.sort((a,b)=>cardCost(b)-cardCost(a))[0];revive(f,k,1);soul(f,-2);cnt('charon')}}
 if(x.lowDraw&&f.hand.length<=3)drawN(f,1);
 if(x.illStart)token(f,1);
 }catch(e){console.error(e)}return r}}
{const te=turnEndFx;turnEndFx=function(f){let r=te.apply(this,arguments);try{if(!f||ending)return r;
 for(const u of f.units)if(u.id==='zs-4'&&u.hp>0)for(let j=0;j<2;j++){let L=foeOf(f).units.filter(x=>x.hp>0);if(L.length)bolt(f,L[Math.floor(Math.random()*L.length)],1,'百腕')}
 for(const u of f.units)if(u.id==='lk-2'&&u.hp>0&&(u.grow||0)<3){u.grow=(u.grow||0)+1;u.atk++}
 settle(p,c)}catch(e){console.error(e)}return r}}
// ---- 呪文 ----
const foeAny=f=>foeOf(f).units.filter(u=>u.hp>0);
Object.assign(SP,{
 'zs-s1':{tgt:'foe',run:(f,t)=>bolt(f,t,2,'雷霆の一閃'),ai:f=>pickFoe(f,2+boltAmp(f))},
 'zs-s2':{run:f=>{for(const u of f.units)if(u.hp>0)addBarrier(u,'zs',1);if(GOD_CARDS[f.id]&&GOD_CARDS[f.id].type==='天象')drawN(f,1)},ai:f=>foeOf(f).units.some(u=>atkOf(u)>0)&&mates(f).length?'none':null},
 'zs-s3':{tgt:'foeMate',run:(f,t)=>{bolt(f,t,4,'神槍ケラウノスの落雷');if(t.hp<=0)dmgHero(foeOf(f),2,'ケラウノス')},ai:f=>{let N=4+boltAmp(f),L=mates(foeOf(f)).sort((a,b)=>((a.hp<=N)?-100:0)-atkOf(a)-(((b.hp<=N)?-100:0)-atkOf(b)));return L[0]||null}},
 'ps-s1':{can:f=>f.deck.length>0,run:f=>{let pre=(f.spells||0)>0;drawN(f,1);if(pre)gainMana(f,1,'潮騒の祈り')},ai:f=>'none'},
 'ps-s2':{tgt:'foe',run:(f,t)=>{hurt(t,(f.spells||0)>0?3:2)},ai:f=>pickFoe(f,(f.spells||0)>0?3:2)},
 'ps-s3':{run:f=>{let d=foeOf(f);for(const u of mates(d))hurt(u,1);settle(d,f);let t=mates(d).sort((a,b)=>threat(b)-threat(a))[0];if(t){f.ctrl=(f.ctrl||0)+1;d.units=d.units.filter(x=>x!==t);if(!t.tok)d.hand.push(handKey(t.id))}},ai:f=>mates(foeOf(f)).length?'none':null},
 'an-s1':{can:f=>graveA(f).length>0,why:'自分の墓地にしもべがいるときだけ使える',run:f=>{let k=graveA(f).sort((a,b)=>cardCost(b)-cardCost(a))[0];f.grave.splice(f.grave.lastIndexOf(k),1);f.hand.push(k);soul(f,1)},ai:f=>'none'},
 'an-s2':{tgt:'foeMate',can:f=>(f.souls||0)>=1,why:'魂が1以上のときに使える',run:(f,t)=>hurt(t,Math.min(5,f.souls||0)),ai:f=>{let n=Math.min(5,f.souls||0),L=mates(foeOf(f)).filter(u=>u.hp<=n).sort((a,b)=>atkOf(b)-atkOf(a));return L[0]||(n>=3?mates(foeOf(f)).sort((a,b)=>atkOf(b)-atkOf(a))[0]:null)||null}},
 'an-s3':{can:f=>(f.souls||0)>=3,why:'魂が3以上のときに使える',run:f=>{soul(f,-3);drawN(f,2);let L=graveA(f);if(L.length){let k=L.sort((a,b)=>cardCost(b)-cardCost(a))[0];f.grave.splice(f.grave.lastIndexOf(k),1);f.hand.push(k)}},ai:f=>'none'},
 'od-s1':{can:f=>f.deck.length>0,run:f=>{drawN(f,f.manaUp?2:1)},ai:f=>'none'},
 'od-s2':{can:f=>f.deck.length>0,run:f=>{let top=f.deck.slice(-3);if(!top.length)return;let best=top.slice().sort((a,b)=>cardCost(b)*(isSum(b)?1.2:1)-cardCost(a)*(isSum(a)?1.2:1))[0];let i=f.deck.lastIndexOf(best);f.deck.splice(i,1);f.hand.push(best);let rest=f.deck.splice(-Math.min(2,f.deck.length));f.deck.unshift(...rest)},ai:f=>'none'},
 'od-s3':{tgt:'foe',run:(f,t)=>hurt(t,Math.min(V('gungMax',5),f.hand.length)),ai:f=>{let n=Math.min(V('gungMax',5),f.hand.length-1);if(n<2)return null;return pickFoe(f,n)}},
 'lk-s1':{can:f=>space(f),run:f=>token(f,2),ai:f=>space(f)?'none':null},
 'lk-s2':{tgt:'foeMate',run:(f,t)=>{let n=Math.min(3,(f.atkCount||0)+1),x=hurt(t,n);latest+='　嘘つきの舌：'+names[t.id]+'に'+x+'ダメージ'},post:true,ai:f=>{let n=Math.min(3,(f.atkCount||0)+1),L=mates(foeOf(f)).filter(u=>u.hp>0),k=L.filter(u=>u.hp<=n-(u.shield||0)&&!u.ward).sort((a,b)=>threat(b)-threat(a))[0];return k||(n>=3?L.sort((a,b)=>threat(b)-threat(a))[0]||null:null)}},
 'sun':{tgt:'foe',run:(f,t)=>{bolt(f,t,f.units.some(u=>u.hp>0&&(u.shield||0)>0)?3:1,'雲払いの落雷')},ai:f=>{let n=(f.units.some(u=>u.hp>0&&(u.shield||0)>0)?3:1)+boltAmp(f),t=pickFoe(f,n);return t&&(n>=3||!t.hero&&t.hp<=n-(t.shield||0))?t:null}},
 'earth-4':{tgt:'allyMate',run:(f,t)=>{t.atk++;t.max+=2;t.hp+=2;latest+='　'+names[t.id]+'の攻撃力+1・体力+2'},ai:f=>mates(f).filter(u=>u.hp>0&&!u.tok).sort((a,b)=>threat(b)-threat(a))[0]||null},
 'lk-s3':{run:f=>{for(const s of [f,foeOf(f)])for(const u of mates(s))hurt(u,3)},ai:f=>{let v=s=>mates(s).filter(u=>u.hp<=3).reduce((a,u)=>a+cardCost(u.id)+atkOf(u),0);return v(foeOf(f))>=v(f)+3?'none':null}},
});
// ---- 主神の技 ----
{const so=skillOf;skillOf=function(f){let h=f&&heroOf(f);if(!h||!NEW.includes(f.id))return so.apply(this,arguments);let s=stageOf(f.id,routeStage(f)),x=s.fx;return {kind:'p2',p2:x.p2,name:s.skill,cost:s.cost||1,side:'foe',x}}}
{const cs=canSkill;canSkill=function(f){let k=skillOf(f);if(!k||k.kind!=='p2')return cs.apply(this,arguments);if(f.skillUsed||f.mp<k.cost)return false;let d=foeOf(f),x=k.x;
 if(k.p2==='anu')return mates(d).some(u=>u.hp<=(f.souls||0))||(x.revive&&(f.souls||0)>=3&&graveA(f).length>0&&space(f));
 if(k.p2==='loki'&&!x.feast)return space(f);if(k.p2==='loki')return f.units.some(u=>u.tok&&u.hp>0);
 if(k.p2==='pos')return (f.spells||0)>0&&mates(d).length>0;
 if(k.p2==='odin')return f.deck.length>0;return true}}
{const ap=aiSkillPlan;aiSkillPlan=function(f,k,ph){if(k.kind!=='p2')return ap.apply(this,arguments);let d=foeOf(f),x=k.x;
 if(k.p2==='zeus'){let n=x.bolt0+boltAmp(f);let t=pickFoe(f,n);return t?{t}:null}
 if(k.p2==='pos'){if(ph==='pre')return null;let n=Math.min(x.cap,f.spells||0);return n>=1&&(mates(d).some(u=>u.hp<=n)||n*mates(d).length>=2)?{}:null}
 if(k.p2==='anu'){let L=mates(d).filter(u=>u.hp<=(f.souls||0)).sort((a,b)=>threat(b)-threat(a));if(L.length)return {t:L[0]};if(x.revive&&(f.souls||0)>=3&&graveA(f).length&&space(f))return {rev:1};return null}
 if(k.p2==='odin'){return f.hand.length<6?{}:null}
 if(k.p2==='loki'){if(x.feast){let n=f.units.filter(u=>u.tok&&u.hp>0).length;if(n>=2||(n>=1&&!d.shrines.length))return {feast:1};return null}return space(f)&&ph==='pre'?{}:null}
 return null}}
{const rs=runSkill;runSkill=async function(f,k,P){if(!k||k.kind!=='p2')return rs.apply(this,arguments);let d=foeOf(f),x=k.x;f.mp-=k.cost;f.skillUsed=true;skillMode=null;cnt('sk'+f.id);
 if(k.p2==='zeus'){bolt(f,P.t,x.bolt0,k.name);if(x.chain){let t2=pickFoe(f,1+boltAmp(f));if(t2&&t2!==P.t)bolt(f,t2,x.chain,k.name)}}
 if(k.p2==='pos'){let n=Math.min(x.cap,f.spells||0);for(const u of mates(d))hurt(u,n);cnt('tsu',n);latest+='　津波：敵のしもべすべてに'+n+'ダメージ'}
 if(k.p2==='anu'){if(P.rev){let k2=graveA(f).sort((a,b)=>cardCost(b)-cardCost(a))[0];revive(f,k2);soul(f,-3);latest+='　審判：魂3で'+cardLabel(k2)+'を場に戻した'}else{latest+='　審判：'+names[P.t.id]+'を破壊';P.t.ward=false;P.t.hp=0;if(x.judgeSoul)soul(f,1)}}
 if(k.p2==='odin'){drawN(f,x.drawN);latest+='　知恵の泉：'+x.drawN+'枚引いた'}
 if(k.p2==='loki'){if(P.feast){let L=f.units.filter(u=>u.tok);for(const u of L){u.hp=0;dmgHero(d,x.feast,'終焉の宴')}f.units=f.units.filter(u=>!u.tok);cnt('feast',L.length);latest+='　終焉の宴：幻影'+L.length+'体で敵の主神に'+(L.length*x.feast)+'ダメージ'}else{token(f,1);latest+='　化かし：幻影を出した'}}
 settle(d,f);if(!window.__NOR)try{render()}catch(e){}}}

// ---- 人が使う主神の技（相手を選ぶ技は対象をタップ、選ばない技はボタンで即使う）----
{const us=useSkill;useSkill=async function(f,v){let k=skillOf(f);if(!k||k.kind!=='p2'||isAI(f))return us.apply(this,arguments);if(!canSkill(f))return;let d=foeOf(f),x=k.x;
 if(k.p2==='zeus'){if(!v||!d.units.includes(v)){latest='落雷を落とす敵を選んでください';render();return}return runSkill(f,k,{t:v})}
 if(k.p2==='anu'){let ok=mates(d).filter(u=>u.hp<=(f.souls||0));if(ok.length){if(!v||!ok.includes(v)){latest='破壊する敵のしもべを選んでください（体力'+(f.souls||0)+'以下）';render();return}return runSkill(f,k,{t:v})}
  return runSkill(f,k,{rev:1})}
 if(k.p2==='loki'&&x.feast)return runSkill(f,k,{feast:1});
 return runSkill(f,k,{})}}
const NOTGT=k=>k&&k.kind==='p2'&&(k.p2==='pos'||k.p2==='odin'||k.p2==='loki'||(k.p2==='anu'&&!mates(foeOf(p)).some(u=>u.hp<=(p.souls||0))));
{const ha=heroActs;heroActs=function(){let o=ha.apply(this,arguments),k=skillOf(p);if(NOTGT(k))o=o.split("skillMode=skillOf(p);attacker=-1;render()").join("useSkill(p,heroOf(p))");return o}}
// 審判の対象：体力が魂以下の敵のしもべだけ光らせる（ほかは押しても選べない旨を出す）
// ---- 魂の数を主神の横に表示 ----
{const vl=v2Layout;v2Layout=function(){let r=vl.apply(this,arguments);try{for(const s of [p,c]){if(!s)continue;let h=heroOf(s),e=h&&document.getElementById('u'+h.uid);if(!e)continue;
 let show=s.id===22||(s.souls||0)>0&&s.deck.concat(s.hand,s.grave||[]).some(k=>/^an-/.test(k));let b=e.querySelector('.p2soul');
 if(!show){if(b)b.remove();continue}if(!b){b=document.createElement('span');b.className='p2soul';b.setAttribute('aria-label','魂');e.appendChild(b)}b.textContent='魂'+(s.souls||0)}}catch(e){console.error(e)}return r}}
// 試合のはじめは魂0
{const s0=start;start=function(){let r=s0.apply(this,arguments);for(const f of [p,c])if(f)f.souls=0;return r}}
// ---- パック：2種類から選んで開ける（選んだパックは端末に記録。セーブには入れない）----
const packNo=()=>{try{return +localStorage.getItem('kamigami-packno')===2?2:1}catch(e){return 1}};
function packSwap(fn){let P=window.PACKS[packNo()-1],sv={h:SET_ALL.heroes,a:SET_ALL.allies,s:SET_ALL.spells,c:SET_ALL.cards};
 SET_ALL.heroes=P.heroes;SET_ALL.allies=P.allies;SET_ALL.spells=P.spells;SET_ALL.cards=[...P.heroes,...P.allies,...P.spells];
 try{return fn()}finally{SET_ALL.heroes=sv.h;SET_ALL.allies=sv.a;SET_ALL.spells=sv.s;SET_ALL.cards=sv.c}}
window.pickPack=function(n){try{localStorage.setItem('kamigami-packno',String(n))}catch(e){}pack()};
addEventListener('DOMContentLoaded',()=>{
 {const rp=rollPack;rollPack=function(){let a=arguments;try{localStorage.setItem('kamigami-lastpack',String(packNo()))}catch(e){}return packSwap(()=>rp.apply(this,a))}}
 // 開封中の見出し・図鑑の見出しを、パックに合わせて書き換える
 const fix=()=>{try{let last=+localStorage.getItem('kamigami-lastpack')===2;
  document.querySelectorAll('.sc-head b').forEach(b=>{if(last&&/^雷鳴の社　\d/.test(b.textContent))b.textContent=b.textContent.replace('雷鳴の社','異国の神々たち')});
  document.querySelectorAll('.al-set small').forEach(x=>{if(x.textContent==='雷鳴の社')x.textContent='第1弾・第2弾'})}catch(e){}};
 new MutationObserver(fix).observe(document.getElementById('app')||document.body,{childList:true,subtree:true});
 {const pk=pack;pack=function(){let r=packSwap(()=>pk.apply(this,arguments));try{let sc=document.querySelector('.packscreen');if(!sc)return r;let n=packNo(),P=window.PACKS[n-1];
  sc.classList.add('hastabs');sc.classList.toggle('pk2',n===2);if(n===2){let bi=sc.querySelector('.pk-body img');if(bi)bi.src='art/pack3d-body-2.webp'}let hb=sc.querySelector('.sc-head b');if(hb)hb.textContent='第'+n+'弾　'+P.name;
  let w=sc.querySelector('#wrapper');if(w)w.setAttribute('aria-label',P.name+'のパック。上のギザギザを横になぞるか、タップして開封');
  let tabs=document.createElement('div');tabs.className='pk-tabs';tabs.setAttribute('role','tablist');
  tabs.innerHTML=window.PACKS.map(q=>'<button role="tab" aria-selected="'+(q.no===n)+'" class="'+(q.no===n?'on':'')+'" onclick="pickPack('+q.no+')"><small>第'+q.no+'弾</small>'+q.name+'</button>').join('');
  let head=sc.querySelector('.sc-head');if(head)head.insertAdjacentElement('afterend',tabs)}catch(e){console.error(e)}return r}}
});
})();
