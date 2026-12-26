// ==== 2026-12-24 効果の名前（キーワード）：よく出る効果に名前を付けて、カードの文章を短くする ====
// 変えているのは表示の文章だけ。効果・コスト・攻撃力・体力はそのまま。
// 新しいカードを足すときも、同じ効果にはこの名前を使う（文章は「速攻。登場：〜。断末魔：〜。」の順）。
(function(){
// 名前、色の組、短い説明
const KW=window.KEYWORDS=[
 ['速攻','atk','出たターンから攻撃できる'],
 ['登場','on','場に出したときに発動する'],
 ['断末魔','die','倒されるなどで墓地に送られたときに発動する'],
 ['足止め','stop','次の相手のターンに攻撃できなくなる'],
 ['すり抜け','atk','神殿を無視して主神を攻撃できる（相手のしもべがいる間はできない）'],
 ['シールド','def','次に受けるダメージを、数字の分だけ減らす'],
 ['落雷','atk','数字の分だけダメージを与える'],
 ['魂','die','しもべが倒れるたびに1つたまる（敵でも味方でも・最大6）'],
 ['幻影','on','攻撃力1・体力1のしもべ。速攻を持つ']];
const T={
 1:'攻撃した敵を足止め。',
 4:'登場：敵のしもべ1体を足止め。',
 6:'登場：神力を1回復。',
 7:'攻撃しなかった自分のターンの終了時、敵のしもべ1体を足止め。',
 11:'自分の墓地のカードの数だけ、攻撃力が上がる（最大+3）。',
 'sky-1':'登場：味方1体にシールド1。',
 'sky-2':'登場：味方全体にシールド1。',
 'sky-6':'登場：このしもべにシールド1。シールドがある間、攻撃力+2。',
 'sky-7':'登場：1枚引く。シールドを持つ味方がいれば、このしもべの攻撃力+2（この試合の間）。',
 'earth-1':'攻撃したとき、神力を1回復。',
 'earth-2':'自分の神力が増えたとき、このターン攻撃力+2（1ターンに1回）。',
 'earth-6':'自分の神殿が割れたとき、神力を3回復。',
 'earth-7':'登場：神力を2回復。',
 'fire-1':'速攻。攻撃後、このしもべに1ダメージ。',
 'fire-7':'攻撃したとき、敵の主神に1ダメージ。',
 'fire-6':'断末魔：敵1体に2ダメージ。',
 'water-1':'呪文を使ったターン、すり抜け。',
 'water-2':'敵を足止めするか手札に戻したターン、すり抜け。',
 'water-6':'すり抜け。',
 'water-7':'速攻。攻撃した敵を足止め。',
 'mystic-1':'登場：自分の他のしもべ1体を生贄にしてもよい。そうしたら、敵のしもべ1体に3ダメージ。',
 'zs-1':'登場：敵1体に落雷1。',
 'zs-2':'自分の落雷のダメージ+1。',
 'zs-3':'速攻。登場：このしもべにシールド1。',
 'zs-4':'自分のターン終了時、ランダムな敵1体に落雷1を2回。',
 'ps-1':'呪文を使ったターン、攻撃力+2。',
 'ps-2':'敵を足止めするか手札に戻したターン、攻撃力+2。',
 'ps-3':'自分が呪文を使うたび、敵1体に1ダメージ。',
 'ps-4':'登場：敵のしもべ1体を手札に戻す。',
 'an-1':'登場：魂+1。',
 'an-2':'登場：魂が3以上なら1枚引く。',
 'an-3':'攻撃で敵のしもべを倒したとき、魂+1、このしもべの体力を2回復。',
 'an-4':'自分のターン開始時、魂を2使って、自分の墓地のコスト3以下のしもべ1体を体力1で場に戻す。',
 'od-1':'登場：1枚引く。',
 'od-2':'登場：自分の墓地の呪文1枚を手札に戻す。',
 'od-3':'味方のしもべが倒れたとき、手札に戻す（1ターンに1回）。',
 'od-4':'攻撃したとき、1枚引く。',
 'lk-1':'登場：幻影を1体出す。',
 'lk-2':'自分のターン終了時、攻撃力+1（最大+3）。',
 'lk-3':'味方のしもべが倒れるたび、敵の主神に1ダメージ。',
 'lk-4':'攻撃した相手に、追加で2ダメージ。',
 draw:'2枚引く。',
 seed:'神力を2回復。',
 'sky-3':'味方1体にシールド1。すでにシールドがあれば、代わりにこのターン攻撃力+2。',
 'sky-4':'味方1体のシールドを取り除く。取り除いたら2枚引く。',
 'sky-8':'自分の主神にシールド2。',
 'earth-4':'味方のしもべ1体の攻撃力+1・体力+2（場を離れるまで続く）。',
 'sun':'敵1体に落雷1。シールドを持つ味方がいれば、代わりに落雷3。',
 'lk-s2':'敵のしもべ1体に、このターンに味方が攻撃した回数+1のダメージ（最大3）。',
 'water-4':'味方のしもべ1体は、このターンすり抜けを得る。',
 'water-5':'このターンに、敵のしもべが手札に戻るか足止めされていたら使える。2枚引く。',
 'zs-s1':'敵1体に落雷2。',
 'zs-s2':'味方全員にシールド1。自分の主神が天象なら1枚引く。',
 'lk-s1':'幻影を2体出す。'};
for(const k in T){let e=EXP_CARDS[k],c=CARD_TABLE[k];if(e){e.text=T[k];if(e.full)e.full=T[k]}if(c){c.full=T[k];c.short=T[k]}if(typeof NEW_TEXT!=='undefined')NEW_TEXT[k]=T[k]}
// 主神
const G=(id,st,t)=>{GOD_CARDS[id].stages[st].text=t};
G(2,0,'結界（神力{cost}）：味方1体にシールド{barrier}');
// 2026-12-25 ライガは「守ってから反撃する」主神に：シールドを持つ味方が攻撃されたら、攻撃した敵に落雷（処理は pack2.js）。天守はシールド1、結界は神力2、SRは5/13
{const S=GOD_CARDS[2].stages;S[1].fx.thunder=1;Object.assign(S[2],{atk:5,hp:13,cost:2});Object.assign(S[2].fx,{wall:1,thunder:2})}
G(2,1,'雷壁：自分のターン開始時、神力2を払って味方全員にシールド{wall}。シールドを持つ味方を攻撃した敵に落雷{thunder}。結界（神力{cost}）：味方1体にシールド{barrier}');
G(2,2,'天守：自分のターン開始時、味方全員にシールド{wall}。シールドを持つ味方を攻撃した敵に落雷{thunder}。結界（神力{cost}）：味方1体にシールド{barrier}');
// 2026-12-25 カグラの体力+1（N 7／R 9／SR 11）。アスラルートはそのまま
[7,9,11].forEach((h,i)=>GOD_CARDS[0].stages[i].hp=h);
// 2026-12-26 勝率の低い3柱の体力を上げる：オーディン・アヌビス・ポセイドン
for(const [id,hp] of [[23,[10,13,14]],[22,[9,11,14]],[21,[9,12,14]]])hp.forEach((h,i)=>GOD_CARDS[id].stages[i].hp=h);
G(3,0,'水縛り（神力{cost}）：敵1体を足止め');
G(3,1,'渦巻：自分のターン開始時、敵のしもべ1体を足止め');
G(24,0,'化かし（神力{cost}）：幻影（攻撃力1・体力1、速攻）を1体出す');
{const t=TERMS.find(t=>t[0]==='結界');if(t)t[1]='主神ライガの技（神力2）。味方1体にシールドを付ける。'}
// 用語：名前の付いた効果を先頭にそろえる
const set=(w,d,old)=>{let i=TERMS.findIndex(t=>t[0]===(old||w));if(i>=0)TERMS.splice(i,1);return [w,d]};
const keep=w=>{let i=TERMS.findIndex(t=>t[0]===w);return i<0?null:TERMS.splice(i,1)[0]};
const head=[
 set('速攻','出たターンから攻撃できる（召喚酔いにならない）。'),
 set('登場','そのしもべを場に出したときに発動する効果。墓地から場に戻ったとき（蘇生）は発動しない。','登場時'),
 set('断末魔','そのしもべが墓地に送られたときに発動する効果。戦闘や効果で倒されたとき・生贄にされたとき・自分の効果で墓地に送ったときに発動する。手札に戻ったときと、ゲームから取り除かれたときは発動しない。'),
 ['足止め','次の相手のターンに攻撃できなくなる（反撃はできる）。'],
 set('すり抜け','神殿を無視して主神を攻撃できる。ただし、相手のしもべが残っている間は主神を攻撃できない。'),
 keep('シールド'),keep('落雷'),keep('魂'),
 set('幻影','攻撃力1・体力1で、速攻を持つしもべ。倒れても墓地には行かない。')].filter(Boolean);
for(const h of head)if(h[0]==='シールド')h[1]='「シールド1」なら、次に受けるダメージ−1。'+h[1].replace('「次に受けるダメージ−N」（盾の印と数字で表示）。','盾の印と数字で表示。');
TERMS.unshift(...head);
set('水縛り','');TERMS.push(['水縛り','主神ハヤテの技。敵1体を足止めする。']);

// ---- 見せ方：文中の名前に色を付け、押すと説明が出る ----
const NAMES=KW.map(k=>k[0]).join('|'),SRC='('+NAMES+')(\\d*)',INFO=Object.fromEntries(KW.map(k=>[k[0],k]));
const ICON={速攻:'M13 2 5 13h6l-2 9 10-13h-6z',登場:'M12 3v11m-5-5 5 5 5-5M4 20h16',断末魔:'M12 3a8 8 0 0 0-5 14v3h10v-3a8 8 0 0 0-5-14M9 11v2m6-2v2',足止め:'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',すり抜け:'M3 12h16m-5-5 5 5-5 5M9 4v4m0 8v4',シールド:'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z',落雷:'M4 9a5 5 0 0 1 10-2 4 4 0 0 1 4 6H7M12 13l-3 5h4l-2 4',魂:'M12 3c5 5 6 8 6 11a6 6 0 0 1-12 0c0-3 3-4 3-7 2 1 3 2 3 4',幻影:'M5 20V10a7 7 0 0 1 14 0v10l-3-2-2 2-2-2-2 2-2-2zM9.5 10v1.5m5-1.5v1.5'};
const icon=n=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+ICON[n]+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
window.kwIn=t=>{t=String(t||'').replace(/<[^>]+>/g,'');return KW.filter(k=>new RegExp(k[0]).test(t))};
const chip=(n,num)=>'<button type="button" class="kw kw-'+INFO[n][1]+'" data-kw="'+n+'">'+icon(n)+n+(num||'')+'</button>';
window.kwList=t=>{let L=kwIn(t);return L.length?'<dl class="kwlist">'+L.map(k=>'<dt class="kw-'+k[1]+'">'+icon(k[0])+k[0]+'</dt><dd>'+k[2]+'</dd>').join('')+'</dl>':''};
// カードの面の小さい文字：名前だけ金色に
window.kwFace=h=>h.replace(new RegExp(SRC,'g'),'<b class="kwc">$&</b>');
function mark(root){root.querySelectorAll('.gd-eff,.hz-eff').forEach(el=>{if(el.dataset.kw)return;el.dataset.kw=1;
  let w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),L=[];while(w.nextNode())if(!w.currentNode.parentElement.closest('small,button'))L.push(w.currentNode);
  for(const n of L){let s=n.nodeValue.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]),h=s.replace(new RegExp(SRC,'g'),(m,a,b)=>chip(a,b));if(h!==s){let t=document.createElement('span');t.innerHTML=h;n.replaceWith(...t.childNodes)}}})}
function tell(b){document.querySelectorAll('.kwpop').forEach(x=>x.remove());let n=b.dataset.kw,d=(TERMS.find(t=>t[0]===n)||[n,INFO[n][2]])[1],o=document.createElement('div');
 o.className='kwpop';o.setAttribute('role','status');o.innerHTML='<b class="kw-'+INFO[n][1]+'">'+icon(n)+n+'</b><p>'+d+'</p>';document.body.appendChild(o);
 let r=b.getBoundingClientRect(),h=o.offsetHeight,top=r.top-h-10;o.style.top=Math.max(8,top<8?Math.min(r.bottom+10,innerHeight-h-8):top)+'px'}
document.addEventListener('click',e=>{let b=e.target.closest&&e.target.closest('.kw[data-kw]');if(b){e.preventDefault();e.stopPropagation();tell(b);return}
 let q=document.querySelector('.kwpop');if(q){q.remove();if(document.querySelector('.gdetail,.handzoom,.tapview')&&!e.target.closest('button')){e.preventDefault();e.stopPropagation()}}},true);
// 詳細・拡大の画面が開いたら名前に色を付ける。対戦中にカードを押したときは、カードの下に意味を並べる
new MutationObserver(L=>{for(const m of L){for(const n of m.addedNodes){if(n.nodeType!==1)continue;
   if(n.matches('.gdetail,.handzoom'))mark(n);
   else if(n.matches('.tapview')){let c=n.querySelector('.tv-card [data-t],.tv-card .fit.ml'),t=n.dataset.txt||(c?c.dataset.t||c.textContent:''),h=kwList(t);if(h)n.querySelector('.tv-info').insertAdjacentHTML('afterbegin',h)}
   else if(n.matches('.autoread')){let t=n.querySelector('.ar-text');if(t)t.insertAdjacentHTML('afterend',kwList(t.textContent))}}
  if(m.removedNodes.length&&!document.querySelector('.gdetail,.handzoom'))document.querySelectorAll('.kwpop').forEach(x=>x.remove())}}).observe(document.body,{childList:true});
document.head.insertAdjacentHTML('beforeend',`<style>
.gc .kwc{font-weight:inherit;color:#ffd35c}
.kw{display:inline-flex;align-items:center;gap:.2em;margin:0 .1em;padding:.1em .5em .14em .36em;border:1px solid currentColor;border-radius:.5em;background:#ffffff12;font:inherit;font-weight:800;line-height:1.35;vertical-align:baseline;cursor:pointer;white-space:nowrap}
.kw svg,.kwlist svg,.kwpop svg{width:1.05em;height:1.05em;flex:none}
.kw-atk{color:#ffab6b}.kw-on{color:#ffe08a}.kw-die{color:#d3b1ff}.kw-stop{color:#7fd6ff}.kw-def{color:#9be8b4}
.kwlist{display:grid;grid-template-columns:auto 1fr;gap:5px 10px;margin:0;width:min(100%,400px);text-align:left;font:600 13.5px/1.45 system-ui,"Hiragino Sans",sans-serif}
.kwlist dt{display:flex;align-items:center;gap:4px;font-weight:800;white-space:nowrap;align-self:start}.kwlist dd{margin:0;color:#f0e6cc}
.kwpop{position:fixed;left:50%;transform:translateX(-50%);z-index:9800;box-sizing:border-box;width:min(92vw,380px);padding:12px 16px 14px;border:1.5px solid #e8c46a;border-radius:12px;background:#171136;color:#f6eedc;box-shadow:0 10px 30px #000c;pointer-events:none}
.kwpop b{display:flex;align-items:center;gap:6px;font:800 18px/1.3 "Shippori Mincho B1","Yu Mincho",serif}.kwpop p{margin:5px 0 0;font:600 14px/1.65 system-ui,"Hiragino Sans",sans-serif}
.autoread .kwlist{margin:4px auto}
.ht-sec .kwlist{gap:10px 14px;font-size:15px;width:auto}
</style>`);
})();
