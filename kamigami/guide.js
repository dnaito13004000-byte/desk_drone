// ==== 2026-12-02 第二弾の主神「遊び方」：4枚のスライド＋説明動画 ====
// 入口：主神の詳細（gdetail）とデッキ編成の「決定：」の横。セーブにはさわらない。
(()=>{
const G={
 20:{c:'#f1c84a',tag:'落雷で、敵を撃ち抜く',
  how:['技「雷霆」は神力1。毎ターン、敵に落雷を落とそう','「雷槌を鍛える一つ目の巨人」を出すと、自分の落雷がすべて+1','SRの「万雷」は、1体に3、別の1体に2の落雷。しもべを片づけて、主神と神殿を狙う'],
  pick:[['zs-2','落雷がすべて+1。まず場に出したい1枚'],['zs-1','登場しただけで落雷1'],['zs-4','毎ターンの終わりに落雷1を2回'],['zs-s3','4ダメージ。倒せば主神にも2']]},
 21:{c:'#4fd3e8',tag:'呪文を重ねて、津波で押し流す',
  how:['先に安い呪文を使う。「潮騒の祈り」は2枚目なら神力が1戻る','呪文を2枚使ってから技「津波」。敵のしもべ全員に2ダメージ','Rになると、呪文を使うたびに敵へ1ダメージ。SRは2回'],
  pick:[['ps-s1','1枚引く。2枚目なら神力も戻る'],['ps-3','呪文のたびに敵へ1ダメージ'],['ps-s2','2枚目以降なら3ダメージ'],['ps-4','登場で敵のしもべを手札に戻す']]},
 22:{c:'#b48cff',tag:'魂をためて、審判を下す',
  how:['しもべが倒れるたびに魂が1たまる（敵でも味方でも）','「墓守の黒ジャッカル」で早めに魂を増やす','魂5なら体力5以下の敵を一撃で破壊。「心臓の計量」で削ってから審判も'],
  pick:[['an-1','コスト1で魂+1'],['an-s2','魂の数だけダメージ'],['an-3','倒すたびに魂+1、体力も回復'],['an-4','魂2で墓地のしもべを場に戻す']]},
 23:{c:'#6fe39a',tag:'手札の知恵を、力に変える',
  how:['「大鴉」と技「知恵の泉」で手札を増やす','「八脚の神馬」は攻撃するたび1枚引く。Rオーディンは手札5枚以上で攻撃力+2','SRは「神槍」。手札5枚以上で攻撃すると、敵1体に追加で3ダメージ'],
  pick:[['od-1','登場で1枚引く'],['od-4','攻撃するたび1枚引く'],['od-s3','手札の枚数だけダメージ'],['od-3','倒れた味方を手札に戻す']]},
 24:{c:'#ff7a4a',tag:'幻影で場をかき回し、宴で燃やす',
  how:['技「化かし」（神力1）・「小鬼」・「まやかしの炎」で幻影を並べる','幻影は速攻を持つ。Rなら倒れても敵に1ダメージ','SRは毎ターン幻影が出る。「終焉の宴」で幻影1体につき主神に3ダメージ'],
  pick:[['lk-1','登場で幻影を1体'],['lk-s1','コスト1で幻影2体'],['lk-3','味方が倒れるたび主神に1'],['lk-4','攻撃した相手に追加2ダメージ']]}
};
window.GUIDE=G;
const VID=id=>'video/guide-'+GOD_CARDS[id].key+'.mp4';
let hasVid={20:false,21:false,23:false};   // 2026-12-25 技の数字が変わった3柱は、動画を撮り直すまで出さない
function checkVid(id){if(hasVid[id]!=null)return Promise.resolve(hasVid[id]);return fetch(VID(id),{method:'HEAD'}).then(r=>hasVid[id]=r.ok).catch(()=>hasVid[id]=false)}
const css=`
.gguide{position:fixed;inset:0;z-index:9400;display:grid;grid-template-rows:auto 1fr auto;background:radial-gradient(circle at 50% 30%,#1f1640,#07050f 75%);color:#f3e6c4;padding:max(10px,env(safe-area-inset-top)) 12px max(14px,env(safe-area-inset-bottom))}
.gguide .gg-top{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:8px}
.gguide .gg-top b{text-align:center;font:800 16px "Noto Serif JP",serif;color:var(--gc)}
.gguide .gg-x{padding:.45em .9em;border-radius:999px;border:1px solid rgba(226,181,74,.6);background:rgba(30,24,60,.9);color:#ffe7a8;font:700 13px sans-serif}
.gguide .gg-body{position:relative;overflow:hidden;min-height:0;touch-action:pan-y}
.gguide .gg-slide{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:6px 4px;overflow-y:auto}
.gguide h3{margin:0;font:900 clamp(20px,6vw,28px)/1.3 "Noto Serif JP",serif;color:#fff;text-align:center;text-shadow:0 0 14px var(--gc)}
.gguide .gg-sub{font:700 13px sans-serif;color:var(--gc);letter-spacing:.1em}
.gguide .gg-hero{width:min(58vw,250px,calc((100svh - 330px)*.666))}
.gguide .gg-hero .cardbox,.gguide .gg-hero>.gc{display:block;width:100%}
.gguide .gg-stages{display:flex;flex-direction:column;gap:10px;width:min(100%,480px)}
.gguide .gg-st{display:grid;grid-template-columns:64px 1fr;gap:10px;align-items:center;background:rgba(30,24,60,.75);border:1px solid rgba(226,181,74,.3);border-radius:12px;padding:8px}
.gguide .gg-st .gc,.gguide .gg-st .cardbox{width:64px;display:block}
.gguide .gg-st b{display:block;font:800 14px "Noto Serif JP",serif;color:#fff}
.gguide .gg-st small{display:block;font:500 12.5px/1.55 sans-serif;color:#e8dcc0}
.gguide .gg-steps{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px;width:min(100%,480px);counter-reset:s}
.gguide .gg-steps li{position:relative;padding:12px 12px 12px 52px;border-radius:12px;background:rgba(30,24,60,.75);border:1px solid rgba(226,181,74,.3);font:600 14.5px/1.6 sans-serif;color:#f3e6c4}
.gguide .gg-steps li::before{counter-increment:s;content:counter(s);position:absolute;left:12px;top:50%;transform:translateY(-50%);width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:var(--gc);color:#1a1030;font:900 15px serif}
.gguide .gg-picks{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:min(100%,460px)}
.gguide .gg-pick{display:flex;flex-direction:column;align-items:center;gap:4px;background:none;border:0;padding:0;color:inherit;font:inherit}
.gguide .gg-pick .cardbox,.gguide .gg-pick>.gc{width:min(36vw,150px);display:block}
.gguide .gg-pick small{font:600 11.5px/1.45 sans-serif;color:#e8dcc0;text-align:center}
.gguide .gg-vid{display:inline-flex;align-items:center;gap:.5em;padding:.6em 1.3em;border-radius:999px;border:1px solid #ffe3a0;background:linear-gradient(#f3d27a,#b9862c);color:#2a1c05;font:800 14px sans-serif}
.gguide .gg-nav{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:10px;padding-top:6px}
.gguide .gg-nav button{padding:.55em 1.1em;border-radius:999px;border:1px solid rgba(226,181,74,.6);background:rgba(30,24,60,.9);color:#ffe7a8;font:700 14px sans-serif}
.gguide .gg-nav button:disabled{opacity:.3}
.gguide .gg-dots{display:flex;justify-content:center;gap:8px}
.gguide .gg-dots i{width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.25)}
.gguide .gg-dots i.on{background:var(--gc)}
.gguide .gg-video{position:absolute;inset:0;z-index:5;display:grid;place-items:center;background:#000}
.gguide .gg-video video{max-width:100%;max-height:100%}
.gguide .gg-video button{position:absolute;top:10px;right:10px}
.gd-guide,.dk-guide{margin:8px auto 0;display:inline-flex;align-items:center;gap:.4em;padding:.45em 1.1em;border-radius:999px;border:1px solid #ffe3a0;background:linear-gradient(#f3d27a,#b9862c);color:#2a1c05;font:800 13px sans-serif;cursor:pointer}
.dk-guide{margin:0 0 0 8px;padding:.25em .8em;font-size:12px;vertical-align:middle}
body:has(.gguide) .gdetail{z-index:9500}
`;
{let s=document.createElement('style');s.textContent=css;document.head.appendChild(s)}
function slides(id){let g=G[id],key=k=>ucard(k);
 let s1='<div class="gg-sub">'+GOD_CARDS[id].type+'の主神・第2弾</div><h3>'+g.tag+'</h3><div class="gg-hero">'+gcard(id,2)+'</div><div class="gg-vidslot"></div>';
 let s2='<h3>技は進化で強くなる</h3><div class="gg-stages">'+[0,1,2].map(st=>{let s=stageOf(id,st);return '<div class="gg-st">'+gcard(id,st,null,'mini')+'<div><b>'+s.rank+'　'+s.name+'</b><small>'+stageText(id,st)+'</small></div></div>'}).join('')+'</div>';
 let s3='<h3>勝ち方の流れ</h3><ol class="gg-steps">'+g.how.map(t=>'<li>'+t+'</li>').join('')+'</ol>';
 let s4='<h3>相性のいいカード</h3><div class="gg-picks">'+g.pick.map(([k,t])=>'<button class="gg-pick" onclick="cardInfo(\''+k+'\')">'+key(k)+'<small>'+t+'</small></button>').join('')+'</div>';
 return [s1,s2,s3,s4]}
window.openGuide=function(id){if(!G[id])return;document.querySelector('.gguide')?.remove();let S=slides(id),i=0,o=document.createElement('div');
 o.className='gguide';o.style.setProperty('--gc',G[id].c);o.setAttribute('role','dialog');o.setAttribute('aria-label',GOD_CARDS[id].name+'の遊び方');
 o.innerHTML='<div class="gg-top"><span></span><b>'+stageOf(id,2).name+'の遊び方</b><button class="gg-x">閉じる</button></div><div class="gg-body"></div>'
 +'<div class="gg-nav"><button class="gg-prev">‹ 前へ</button><div class="gg-dots">'+S.map((_,j)=>'<i></i>').join('')+'</div><button class="gg-next">次へ ›</button></div>';
 document.body.appendChild(o);let body=o.querySelector('.gg-body');
 const show=d=>{body.innerHTML='<div class="gg-slide">'+S[i]+'</div>';let sl=body.firstChild;
  if(d&&!calm())sl.animate([{opacity:0,transform:'translateX('+(d*30)+'px)'},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'});
  o.querySelectorAll('.gg-dots i').forEach((e,j)=>e.classList.toggle('on',j===i));o.querySelector('.gg-prev').disabled=i===0;
  let nx=o.querySelector('.gg-next');nx.textContent=i===S.length-1?'閉じる':'次へ ›';
  let slot=sl.querySelector('.gg-vidslot');if(slot)checkVid(id).then(ok=>{if(ok&&slot.isConnected)slot.innerHTML='<button class="gg-vid">▶ 説明動画を見る（約30秒）</button>',slot.querySelector('button').onclick=()=>playVid(o,id)})};
 o.querySelector('.gg-prev').onclick=()=>{if(i>0){i--;show(-1)}};
 o.querySelector('.gg-next').onclick=()=>{if(i<S.length-1){i++;show(1)}else o.remove()};
 o.querySelector('.gg-x').onclick=()=>o.remove();
 let x0=null,y0=0;body.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;x0=e.clientX;y0=e.clientY});
 body.addEventListener('pointerup',e=>{if(x0==null)return;let dx=e.clientX-x0,dy=e.clientY-y0;x0=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)){if(dx<0&&i<S.length-1){i++;show(1)}else if(dx>0&&i>0){i--;show(-1)}}});
 show(0)};
function playVid(o,id){let w=document.createElement('div');w.className='gg-video';w.innerHTML='<video src="'+VID(id)+'" controls playsinline autoplay></video><button class="gg-x">閉じる</button>';
 o.appendChild(w);let v=w.querySelector('video');try{v.play().catch(()=>{})}catch(e){}
 const close=()=>{try{v.pause()}catch(e){}w.remove()};w.querySelector('button').onclick=close;v.onended=close}
// 入口：主神の詳細
{const gd=godDetail;godDetail=function(id){let r=gd.apply(this,arguments);try{if(G[id]){let t=document.querySelector('.gdetail .gd-text');if(t&&!t.querySelector('.gd-guide')){let b=document.createElement('button');b.className='gd-guide';b.textContent='この神の遊び方 ▶';b.onclick=()=>{try{closeGodDetail()}catch(e){}openGuide(id)};let cl=t.querySelector('.gd-close');t.insertBefore(b,cl||null)}}}catch(e){console.error(e)}return r}}
// 入口：デッキ編成（決定した主神が第2弾のとき）
addEventListener('DOMContentLoaded',()=>{if(typeof deckEdit!=='function')return;const de=deckEdit;deckEdit=function(){let r=de.apply(this,arguments);try{let d=(typeof deckDraft!=='undefined'&&deckDraft)||{},ok=document.querySelector('.dk-ok');if(ok&&G[d.hero]&&!document.querySelector('.dk-guide')){let b=document.createElement('button');b.className='dk-guide';b.textContent='遊び方';b.onclick=e=>{e.stopPropagation();openGuide(d.hero)};ok.insertAdjacentElement('afterend',b)}}catch(e){console.error(e)}return r}});
})();
