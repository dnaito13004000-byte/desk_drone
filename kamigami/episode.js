// ==== ストーリー第1話：四コマ漫画（1コマずつ）→ バトル開始 → チュートリアル戦 → 締めの四コマ → 話の完了 ====
// コマ画像は story/ep1/pNN.webp。締めの四コマ（outro）は画像がそろったら並べるだけで出る。空なら完了画面へ直行。
const EP1={key:'ep1',no:'第1話',title:'はじまりの一手',
 intro:Array.from({length:16},(_,i)=>'story/ep1/p'+String(i+1).padStart(2,'0')+'.webp'),
 outro:[],
 foe:5};
function epSave(){let s=storySave();if(!s.ep)s.ep={};return s.ep}
// ---- 画像の先読み（コマ送りのたびに読み込まない）----
const EP_CACHE={};
function epLoad(src){if(!EP_CACHE[src]){let i=new Image();i.decoding='async';i.src=src;EP_CACHE[src]={img:i,ready:(i.decode?i.decode():new Promise(r=>{i.onload=i.onerror=r})).catch(()=>{})}}return EP_CACHE[src]}
function epPreload(list){list.forEach(epLoad)}
// ---- 漫画ビューア ----
let EPV=null;
function epComic(list,label,done){tag.textContent='';epPreload(list);
 EPV={list,n:0,done,busy:false};
 app.innerHTML='<div class="scene comic" id="cm"><header class="cm-top"><b>'+EP1.no+'</b><span>'+label+'</span><button class="cm-skip" id="cmSkip">スキップ</button></header>'
  +'<div class="cm-scroll" id="cmS"><div class="cm-list" id="cmL"></div><p class="cm-hint" id="cmH">タップで次へ</p></div></div>';
 document.getElementById('cmSkip').onclick=e=>{e.stopPropagation();let v=EPV;EPV=null;v&&v.done()};
 document.getElementById('cmS').addEventListener('click',epTap);
 epNext()}
function epAtBottom(){let s=document.getElementById('cmS');return !s||s.scrollTop+s.clientHeight>=s.scrollHeight-40}
function epTap(){let v=EPV;if(!v)return;
 // 読み返しで上にいるときは、まず最新のコマまで戻す
 if(!epAtBottom()){let s=document.getElementById('cmS');s.scrollTo({top:s.scrollHeight,behavior:'smooth'});return}
 if(v.n>=v.list.length){EPV=null;v.done();return}
 epNext()}
async function epNext(){let v=EPV;if(!v||v.busy||v.n>=v.list.length)return;v.busy=true;
 let i=v.n++,src=v.list[i],c=epLoad(src);await c.ready;if(EPV!==v)return;
 let d=document.createElement('figure');d.className='cm-panel '+(i%2?'from-l':'from-r');
 let img=c.img.cloneNode();img.alt='';d.appendChild(img);
 document.getElementById('cmL').appendChild(d);
 let s=document.getElementById('cmS');requestAnimationFrame(()=>s.scrollTo({top:s.scrollHeight,behavior:'smooth'}));
 document.getElementById('cmH').textContent=v.n>=v.list.length?'タップで先へ':'タップで次へ';
 setTimeout(()=>{if(EPV===v)v.busy=false},180)}
// ---- 入口・流れ ----
function epOpen(){epComic(EP1.intro,EP1.title,epBattleIntro)}
function epBattleIntro(){tag.textContent='';epPreload(EP1.outro);
 app.innerHTML='<div class="scene epvs"><div class="sc-bg dim"></div><div class="sc-frame"></div><div class="ev-in">'
  +'<p class="ev-kicker">STORY BATTLE</p><h2 class="ev-title">'+EP1.no+'　'+EP1.title+'</h2>'
  +'<div class="ev-cards"><div class="ev-side"><small>悠真</small>'+gcard(2,0,null,'mini')+'</div><b class="ev-x">VS</b><div class="ev-side"><small>相手</small>'+gcard(EP1.foe,0,null,'mini')+'</div></div>'
  +'<p class="ev-note">相棒のゼウスが、1手ずつ教えてくれる練習バトルです。</p>'
  +'<div class="rs-actions"><button class="btn-gold-s" onclick="epStartBattle()">バトル開始</button><button class="btn-navy" onclick="storyMenu()">ストーリーへ戻る</button></div></div></div>'}
function epStartBattle(){window.__ep=EP1.key;ending='';tutorialStart()}
{const tr=tutorialResult;tutorialResult=function(){if(window.__ep!==EP1.key)return tr.apply(this,arguments);
 let won=ending==='勝利';tr.apply(this,arguments);// 後片付け（チュートリアル完了の記録など）は元の処理で行う
 window.__tutorial=false;ending='';
 if(won){window.__ep=null;if(EP1.outro.length)epComic(EP1.outro,EP1.title,epComplete);else epComplete();return}
 tag.textContent='';app.innerHTML='<div class="scene resultscreen lose"><div class="sc-bg dim"></div><div class="sc-frame"></div><div class="rs-in"><p class="rs-sub">'+EP1.no+'　'+EP1.title+'</p><h2 class="rs-title">敗北</h2><p class="rs-why">もう一度挑戦できます（ペナルティはありません）。</p>'
  +'<div class="rs-actions"><button class="btn-gold-s" onclick="epStartBattle()">再戦する</button><button class="btn-navy" onclick="window.__ep=null;storyMenu()">ストーリーへ戻る</button></div></div></div>'}}
function epComplete(){let e=epSave(),first=!e[EP1.key];e[EP1.key]=true;persist();tag.textContent='';
 app.innerHTML='<div class="scene resultscreen win"><div class="sc-bg dim"></div><div class="sc-frame"></div><div class="rs-in"><p class="rs-sub">'+EP1.no+'</p><h2 class="rs-title">'+EP1.title+'</h2><p class="rs-why">'+(first?'第1話 完了！':'第1話を読み返しました。')+'<br>悠真と相棒の物語は、ここから始まる。</p>'
  +'<div class="rs-actions"><button class="btn-gold-s" onclick="storyMenu()">ストーリーへ</button><button class="btn-navy" onclick="home()">ホーム</button></div></div></div>'}
// ---- ストーリー一覧（2026-11-29：神ごとの「編」は廃止。話だけを並べる）----
const EPISODES=[EP1];
storyMenu=function(){EPV=null;window.__ep=null;window.__storyBattle=null;tag.textContent='';let e=epSave();
 app.innerHTML='<div class="scene storymenu"><div class="sc-bg dim"></div><div class="sc-frame"></div><header class="sc-head"><button class="btn-back" onclick="home()">‹ ホーム</button><b>ストーリー</b><span>'+EPISODES.filter(x=>e[x.key]).length+' / '+EPISODES.length+'話</span></header>'
  +'<div class="sm-body">'+EPISODES.map((x,i)=>{let done=!!e[x.key];
   return '<button class="sm-ch ep '+(done?'clear':'open')+'" onclick="epOpen()" style="background-image:linear-gradient(90deg,#05070fe6 30%,#05070f66),url('+x.intro[0]+')"><small>'+x.no+'</small><b>'+x.title+'</b><em>'+(done?'クリア済み（もう一度読む）':'はじめに読む')+'</em></button>'}).join('')
  +'<p class="sm-note">つづきの話は準備中です。</p></div></div>'}
