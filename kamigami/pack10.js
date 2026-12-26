// ==== 2026-12-02 パック：10連開封 と SR のド派手演出 ====
// セーブの形は変えない（10連も1パックずつと同じ結果を save.cards / save.shards に入れるだけ）。
// 演出は揺らさない・弾ませない。端末の「視差効果を減らす」設定や軽量モードでは静かな表示だけにする。
(()=>{
const lite=()=>calm()||(typeof isLite==='function'&&isLite());
const isHeroX=x=>GOD_CARDS[x[0]]&&HERO_IDS.includes(x[0]);
const isSR=x=>isHeroX(x)&&heroForm(x)==='SR';
const q=id=>typeof id==='number'?id:"'"+id+"'";

// ---------- SR演出 ----------
const CSS=`
.srfx{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;overflow:hidden;background:radial-gradient(circle at 50% 45%,#2a1450 0%,#0b0618 60%,#000 100%);cursor:pointer;-webkit-tap-highlight-color:transparent}
.srfx .fx-rays{position:absolute;left:50%;top:45%;width:180vmax;height:180vmax;margin:-90vmax 0 0 -90vmax;border-radius:50%;
 background:repeating-conic-gradient(from 0deg,rgba(255,255,255,.0) 0deg 6deg,rgba(255,236,170,.55) 8deg,rgba(255,255,255,0) 10deg 18deg),
 conic-gradient(#ff5f6d,#ffc371,#fff36b,#6bffb0,#5fd8ff,#8f7bff,#ff6bd6,#ff5f6d);
 -webkit-mask:radial-gradient(circle,#000 0%,rgba(0,0,0,.85) 22%,transparent 62%);mask:radial-gradient(circle,#000 0%,rgba(0,0,0,.85) 22%,transparent 62%);
 opacity:0;animation:fxRayIn .9s ease-out .15s forwards,fxSpin 14s linear infinite}
.srfx .fx-glow{position:absolute;left:50%;top:45%;width:120vmin;height:120vmin;margin:-60vmin 0 0 -60vmin;border-radius:50%;background:radial-gradient(circle,rgba(255,240,190,.75),rgba(255,200,90,.25) 35%,transparent 65%);opacity:0;animation:fxFade .8s ease-out .1s forwards}
.srfx .fx-flash{position:absolute;inset:0;background:#fff;animation:fxFlash .75s ease-out forwards;pointer-events:none}
.srfx .fx-ring{position:absolute;left:50%;top:45%;width:40vmin;height:40vmin;margin:-20vmin 0 0 -20vmin;border-radius:50%;border:3px solid rgba(255,226,140,.95);box-shadow:0 0 24px rgba(255,214,120,.9),inset 0 0 24px rgba(255,214,120,.6);opacity:0;animation:fxRing 1.1s ease-out forwards}
.srfx .fx-p{position:absolute;left:50%;top:45%;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;pointer-events:none}
.srfx .fx-in{position:relative;display:flex;flex-direction:column;align-items:center;gap:10px;z-index:2;padding:0 16px}
.srfx .fx-title{font:900 clamp(34px,11vw,64px)/1 "Noto Serif JP","Hiragino Mincho ProN",serif;letter-spacing:.06em;background:linear-gradient(180deg,#fffbe6 0%,#ffe08a 35%,#e9a93a 60%,#fff3c4 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 14px rgba(255,200,80,.85)) drop-shadow(0 2px 0 #6b3c00);opacity:0;animation:fxTitle .6s cubic-bezier(.2,.7,.2,1) .35s forwards}
.srfx .fx-sub{font:700 clamp(13px,3.6vw,16px)/1.2 sans-serif;letter-spacing:.4em;color:#ffe9b0;text-shadow:0 0 10px rgba(255,190,80,.9);opacity:0;animation:fxFade .5s ease-out .6s forwards}
.srfx .fx-card{position:relative;width:min(62vw,300px);opacity:0;transform:translateY(24px) scale(.88);animation:fxCard .8s cubic-bezier(.2,.7,.2,1) .5s forwards;box-shadow:0 0 26px rgba(255,214,120,.85),0 0 70px rgba(180,120,255,.5);border-radius:6%}
.srfx .fx-card .cardbox{display:block;width:100%}
.srfx .fx-card::after{content:"";position:absolute;inset:0;border-radius:6%;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.75) 45%,rgba(255,230,160,.35) 50%,transparent 62%);background-size:250% 100%;background-position:150% 0;mix-blend-mode:screen;animation:fxSheen 2.6s ease-in-out 1.2s 3;pointer-events:none}
.srfx .fx-name{font:800 clamp(16px,4.6vw,22px)/1.3 "Noto Serif JP",serif;color:#fff;text-shadow:0 0 12px rgba(255,200,90,.9),0 2px 0 #000;opacity:0;animation:fxFade .5s ease-out 1.1s forwards;text-align:center}
.srfx .fx-name small{display:block;font:700 12px/1.6 sans-serif;color:#ffdca0}
.srfx .fx-tap{position:absolute;bottom:max(24px,env(safe-area-inset-bottom));left:0;right:0;text-align:center;font:600 13px sans-serif;color:rgba(255,240,210,.85);letter-spacing:.2em;opacity:0;animation:fxFade .6s ease-out 1.8s forwards}
.srfx.calm *{animation:none!important;opacity:1!important;transform:none!important}
.srfx.calm .fx-flash,.srfx.calm .fx-ring,.srfx.calm .fx-rays{display:none}
@keyframes fxFlash{0%{opacity:1}100%{opacity:0}}
@keyframes fxFade{to{opacity:1}}
@keyframes fxRayIn{to{opacity:.6}}
@keyframes fxSpin{to{transform:rotate(360deg)}}
@keyframes fxRing{0%{opacity:1;transform:scale(.2)}100%{opacity:0;transform:scale(3.2)}}
@keyframes fxTitle{0%{opacity:0;transform:scale(1.35);filter:blur(8px) drop-shadow(0 0 14px rgba(255,200,80,.85))}100%{opacity:1;transform:scale(1);filter:blur(0) drop-shadow(0 0 14px rgba(255,200,80,.85)) drop-shadow(0 2px 0 #6b3c00)}}
@keyframes fxCard{to{opacity:1;transform:none}}
@keyframes fxSheen{0%{background-position:150% 0}60%,100%{background-position:-60% 0}}

/* 10パックを順番に開ける */
.p10open{position:fixed;inset:0;z-index:9000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:radial-gradient(circle at 50% 45%,rgba(40,24,80,.96),rgba(6,4,14,.98) 70%);cursor:pointer}
.p10open .p10h{font:800 clamp(16px,4.6vw,20px)/1.3 "Noto Serif JP",serif;color:#ffe7a8;letter-spacing:.1em;text-shadow:0 0 12px rgba(255,190,80,.7)}
.p10open .p10h b{font-size:1.3em;color:#fff}
.p10open .p10packs{display:grid;grid-template-columns:repeat(5,1fr);gap:10px 8px;width:min(94vw,520px)}
.p10open .mp{position:relative;display:flex;flex-direction:column;transition:filter .3s}
.p10open .mp img{position:relative;width:100%;height:auto;display:block;pointer-events:none}
.p10open .mp .mt{order:0;z-index:2}
.p10open .mp .mb{order:1;margin-top:-1px}
.p10open .mp.wait{filter:brightness(.55) saturate(.7)}
.p10open .mp.cur{filter:brightness(1.15) drop-shadow(0 0 10px rgba(255,220,140,.9))}
.p10open .mp .burst{position:absolute;left:50%;top:40%;width:160%;aspect-ratio:1;margin-left:-80%;transform:translateY(-50%);border-radius:50%;background:radial-gradient(circle,rgba(255,250,220,.95),rgba(255,210,120,.45) 35%,transparent 65%);opacity:0;pointer-events:none}
.p10open .mp.sr .burst{background:radial-gradient(circle,rgba(255,255,255,1),rgba(255,140,220,.6) 25%,rgba(120,200,255,.45) 45%,transparent 68%)}
.p10open .mp .got{position:absolute;left:50%;top:44%;z-index:4;transform:translateX(-50%);font:800 12px/1 sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.6);white-space:nowrap;padding:3px 6px;border-radius:999px;background:#3a2a10;color:#ffe3a0;border:1px solid #e2b54a;opacity:0}
.p10open .mp.sr .got{background:linear-gradient(90deg,#ff6bd6,#ffd36b,#6bffb0,#5fd8ff);color:#2a0b2a;border-color:#fff}
.p10open .mp.opened .mb{filter:brightness(.8)}
.p10open .p10skip{font:600 12px sans-serif;color:rgba(255,240,210,.7);letter-spacing:.15em}

.p10screen .p10sum small{font-weight:500;color:#d9caa6;font-size:11px}
.v10{position:fixed;inset:0;z-index:9500;display:grid;grid-template-rows:auto 1fr auto;background:rgba(6,4,14,.99);color:#f3e6c4;padding:max(8px,env(safe-area-inset-top)) 10px max(14px,env(safe-area-inset-bottom))}
.v10-top{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px}
.v10-back{justify-self:start;padding:.5em 1em;border-radius:999px;border:1px solid rgba(226,181,74,.6);background:rgba(30,24,60,.9);color:#ffe7a8;font:700 14px sans-serif}
.v10-n{font:800 16px "Noto Serif JP",serif;color:#fff}
.v10-p{justify-self:end;font:600 12px sans-serif;color:#cdbf9c}
.v10-stage{position:relative;display:grid;grid-template-columns:44px 1fr 44px;align-items:center;min-height:0;touch-action:pan-y}
.v10-card{justify-self:center;width:min(76vw,340px,calc((100svh - 200px)*.666));min-width:0}
.v10-card .cardbox{display:block;width:100%}
.v10-card.sr{box-shadow:0 0 22px rgba(255,214,120,.85),0 0 50px rgba(180,120,255,.45);border-radius:6%}
.v10-arw{width:40px;height:64px;border-radius:12px;border:1px solid rgba(226,181,74,.5);background:rgba(30,24,60,.85);color:#ffe7a8;font:700 28px/1 serif}
.v10-arw:disabled{opacity:.25}
.v10-info{display:flex;flex-direction:column;align-items:center;gap:6px;padding-top:6px}
.v10-name{font:800 18px "Noto Serif JP",serif;color:#fff;text-align:center}
.v10-tags{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}
.v10-tags i{font:700 11px/1 sans-serif;padding:4px 8px;border-radius:999px;font-style:normal}
.v-k{background:#2c2550;color:#e8dcff;border:1px solid #6d5bb3}
.v-sr{background:linear-gradient(90deg,#ff6bd6,#ffd36b,#6bffb0,#5fd8ff);color:#2a0b2a}
.v-new{background:#c0392b;color:#fff}
.v-sh{background:#1f6a8a;color:#fff}
.v10-more{width:auto!important;padding:.5em 1.4em}
body:has(.v10) .gdetail{z-index:9600}
/* 10連 */
.p10btn{margin-top:10px;display:inline-flex;align-items:center;gap:.4em;padding:.55em 1.3em;border-radius:999px;border:1px solid #ffe3a0;background:linear-gradient(180deg,#ff8a5b,#d2432c 55%,#9f2418);color:#fff;font:800 15px/1.2 "Noto Serif JP",serif;letter-spacing:.08em;box-shadow:0 0 0 2px rgba(0,0,0,.35),0 6px 18px rgba(210,67,44,.45);text-shadow:0 1px 0 rgba(0,0,0,.4)}
.p10btn small{font:700 11px sans-serif;opacity:.9}
.p10btn[disabled]{filter:grayscale(1);opacity:.55}
.p10screen .res-grid10{align-self:stretch;justify-self:center;width:min(100%,560px);box-sizing:border-box;min-height:0;display:flex;flex-direction:column;gap:8px;padding:6px 8px 12px;overflow-y:auto;max-height:100%;-webkit-overflow-scrolling:touch}
.p10screen .p10row{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;align-items:start}
.p10screen .p10row .res-cell .cardbox.mini{width:100%}
.p10screen .res-cell{opacity:0;animation:fxFade .35s ease-out forwards}
.p10screen .res-cell.sr{filter:drop-shadow(0 0 8px rgba(255,214,120,.95)) drop-shadow(0 0 16px rgba(190,130,255,.7))}
.p10screen .res-cell.rr{filter:drop-shadow(0 0 5px rgba(255,214,120,.7))}
.p10screen .res-cell .new{font-size:9px}
.p10screen .p10sum{margin:2px 0 0;text-align:center;color:#f3e6c4;font:700 13px/1.5 sans-serif}
.p10screen .p10sum b{color:#ffd36b}
.p10screen .res-actions{display:grid!important;grid-template-columns:1fr 1fr;gap:8px;width:min(100% - 24px,520px);padding:6px 0 12px;box-sizing:border-box}.p10screen .res-actions>*{width:100%!important;min-width:0!important;margin:0!important;height:auto!important;writing-mode:horizontal-tb;white-space:nowrap;padding:.6em .5em!important;font-size:14px!important}.p10screen .res-actions .btn-gold-s{grid-column:1/-1}
.p10screen.calm .res-cell{animation:none;opacity:1}
`;
{let s=document.createElement('style');s.textContent=CSS;document.head.appendChild(s)}

function srFx(x,note){return new Promise(res=>{let id=x[0],o=document.createElement('div');o.className='srfx'+(lite()?' calm':'');o.setAttribute('role','dialog');o.setAttribute('aria-label','スーパーレア '+(names[id]||''));
 let parts='';if(!lite()){for(let i=0;i<3;i++)parts+='<i class="fx-ring" style="animation-delay:'+(0.12+i*.22)+'s"></i>'}
 o.innerHTML='<i class="fx-glow"></i><i class="fx-rays"></i>'+parts+'<i class="fx-flash"></i>'
  +'<div class="fx-in"><div class="fx-title">SUPER RARE</div><div class="fx-sub">スーパーレア</div><div class="fx-card">'+card(x)+'</div>'
  +'<div class="fx-name">'+(stageOf(id,FORM_STAGE.SR)||{}).name+(note?'<small>'+note+'</small>':'')+'</div></div><div class="fx-tap">タップで次へ</div>';
 document.body.appendChild(o);
 try{sfx('awaken')}catch(e){}setTimeout(()=>{try{sfx('summon')}catch(e){}},450);navigator.vibrate?.([30,60,30,60,120]);
 if(!lite()){const C=['#fff7d6','#ffd36b','#ff9a5c','#ff6bd6','#8f7bff','#5fd8ff','#6bffb0'];
  for(let i=0;i<30;i++){let p=document.createElement('i');p.className='fx-p';let c=C[i%C.length],s=4+Math.random()*7;p.style.width=p.style.height=s+'px';p.style.background=c;p.style.boxShadow='0 0 10px '+c;o.appendChild(p);
   let a=Math.random()*Math.PI*2,d=28+Math.random()*48,dx=Math.cos(a)*d,dy=Math.sin(a)*d;
   p.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate('+dx+'vmin,'+dy+'vmin) scale(.3)',opacity:0}],{duration:1100+Math.random()*900,delay:120+Math.random()*350,easing:'cubic-bezier(.15,.7,.3,1)',fill:'both'})}
  // 少し遅れて、もう一度光の粒（降ってくる金の粉）
  for(let i=0;i<12;i++){let p=document.createElement('i');p.className='fx-p';p.style.background='#ffe8a8';p.style.boxShadow='0 0 8px #ffd36b';p.style.top=(-5-Math.random()*10)+'%';p.style.left=(Math.random()*100)+'%';p.style.margin='0';o.appendChild(p);
   p.animate([{transform:'translateY(0)',opacity:0},{opacity:1,offset:.15},{transform:'translateY(115vh)',opacity:0}],{duration:2600+Math.random()*1800,delay:900+Math.random()*1400,easing:'linear',iterations:2,fill:'forwards'})}}
 let t0=Date.now();o.onclick=()=>{if(Date.now()-t0<(lite()?200:900))return;o.animate([{opacity:1},{opacity:0}],{duration:lite()?1:260,fill:'forwards'}).finished.then(()=>{o.remove();res()})}})}
window.srFx=srFx;
// SR覚醒の動画がある主神は、動画→カード演出の順
async function srShow(x,note){if(!lite()&&typeof playSrVideo==='function'&&typeof SR_VIDEO!=='undefined'&&SR_VIDEO[x[0]]){try{await playSrVideo(x[0])}catch(e){}}await srFx(x,note)}

// 1パック開封：SRがめくれたら演出（めくれた後に重ねる。閉じると元の画面）
{const af=afterFlip;afterFlip=function(st){let r=af.apply(this,arguments);try{if(st&&st.dataset.r==='SR'){let x=save.pending[0];if(x){let dup=ownForm(x[0],'SR');let nx=document.getElementById('next');if(nx)nx.disabled=true;
 setTimeout(()=>srShow(x,dup?'所持済み → 神の欠片×5':'').then(()=>{let n=document.getElementById('next');if(n)n.disabled=false}),lite()?0:260)}}}catch(e){console.error(e)}return r}}

// ---------- 10連 ----------
const can10=()=>typeof UNLIMITED_PACKS!=='undefined'&&UNLIMITED_PACKS||(save.tickets||0)>=10;
function take10(x){let hero=isHeroX(x),isNew=hero?!ownForm(x[0],heroForm(x)):!save.cards.some(c=>c[0]===x[0]);
 if(hero&&!isNew){save.shards=(save.shards||0)+5;return [x,false,true]}save.cards.push(x);return [x,isNew]}

// 10パックを1つずつちぎって開ける演出（SR入りのパックは虹色に光る）。タップで早送り
function tear10(res,pn){return new Promise(done=>{if(lite()){done();return}
 let body=pn===2?'art/pack3d-body-2.webp?v=2':'art/pack3d-body.webp?v=2',o=document.createElement('div');o.className='p10open';o.setAttribute('role','dialog');o.setAttribute('aria-label','10パック開封中');
 o.innerHTML='<div class="p10h">10パック開封　<b id="p10n">0</b> / 10</div><div class="p10packs">'+res.map((pk,i)=>{let sr=pk.some(([x])=>isSR(x)),hr=pk.find(([x])=>isHeroX(x));
  return '<div class="mp wait'+(sr?' sr':'')+'" data-i="'+i+'"><i class="burst"></i><img class="mb" src="'+body+'" alt=""><img class="mt" src="art/pack3d-top.webp?v=2" alt=""><span class="got">'+(sr?'SR!':(hr&&heroForm(hr[0])==='R'?'主神R':'5枚'))+'</span></div>'}).join('')+'</div><div class="p10skip">タップで早送り</div>';
 document.body.appendChild(o);let fast=false;o.onclick=()=>{fast=true};
 let ms=[...o.querySelectorAll('.mp')],k=0;
 const step=()=>{if(k>=ms.length){setTimeout(()=>{o.animate([{opacity:1},{opacity:0}],{duration:250,fill:'forwards'}).finished.then(()=>{o.remove();done()})},fast?100:500);return}
  let m=ms[k++],sr=m.classList.contains('sr'),t=fast?.35:1;m.classList.remove('wait');m.classList.add('cur');
  document.getElementById('p10n').textContent=k;try{sfx('flip')}catch(e){}if(sr)navigator.vibrate?.([20,40,60]);
  let top=m.querySelector('.mt'),bu=m.querySelector('.burst'),got=m.querySelector('.got');
  top.animate([{transform:'none',opacity:1},{transform:'translate(18%,-70%) rotate(-18deg)',opacity:0}],{duration:420*t,easing:'cubic-bezier(.2,.7,.3,1)',fill:'forwards'});
  bu.animate([{opacity:0,transform:'translateY(-50%) scale(.3)'},{opacity:1,offset:.35},{opacity:0,transform:'translateY(-50%) scale(1.2)'}],{duration:(sr?900:600)*t,easing:'ease-out',fill:'forwards'});
  got.animate([{opacity:0,transform:'translate(-50%,6px)'},{opacity:1,transform:'translate(-50%,0)'}],{duration:300*t,delay:200*t,easing:'ease-out',fill:'forwards'});
  setTimeout(()=>{m.classList.remove('cur');m.classList.add('opened')},450*t);
  setTimeout(step,(sr?520:260)*t)};
 setTimeout(step,250)})}
let last10=null;
const K10='kamigami-last10';
function keep10(res,open){try{localStorage.setItem(K10,JSON.stringify({t:Date.now(),open:!!open,pn:(+localStorage.getItem('kamigami-lastpack')===2?2:1),res}))}catch(e){}}
function close10(){try{let o=JSON.parse(localStorage.getItem(K10)||'null');if(o){o.open=false;localStorage.setItem(K10,JSON.stringify(o))}}catch(e){}}
window.leave10=function(fn){close10();fn()};
// 端末がメモリ不足で再読み込みしても、10連の結果画面に戻れるようにする（結果はもう所持カードに入っている）
addEventListener('load',()=>{try{let o=JSON.parse(localStorage.getItem(K10)||'null');if(o&&o.open&&Date.now()-o.t<6*3600e3&&o.res&&o.res.length){last10=o.res;setTimeout(()=>{try{localStorage.setItem('kamigami-lastpack',String(o.pn||1))}catch(e){}result10()},400)}}catch(e){}});
window.open10=async function(){if(!can10()||save.pending&&save.pending.length)return;let btn=document.querySelector('.p10btn');if(btn)btn.disabled=true;
 if(!UNLIMITED_PACKS)save.tickets-=10;
 let packs=[];for(let i=0;i<10;i++)packs.push(rollPack());
 let res=packs.map(pk=>pk.map(take10));persist();last10=res;keep10(res,true);
 navigator.vibrate?.(25);try{sfx('flip')}catch(e){}
 let pn=(()=>{try{return +localStorage.getItem('kamigami-lastpack')===2?2:1}catch(e){return 1}})();
 await tear10(res,pn);
 // SRは1枚ずつド派手に
 for(const pk of res)for(const [x,n,sh] of pk)if(isSR(x))await srShow(x,sh?'所持済み → 神の欠片×5':(n?'新しく手に入れた！':''));
 result10()};
// 10連の結果一覧で使う小さいカード画像：2枚のまとめ画像（cards/t-atlas-0/1.webp）から切り出して使う（ファイル数の上限対策。見た目は同じ）
const T_ATLAS={"anubis/01-child-N.webp":[0,0,0,240,360],"anubis/02-awakened-R.webp":[0,240,0,240,360],"anubis/03-final-SR.webp":[0,480,0,240,360],"card_back.webp":[0,720,0,240,320],"expansion/an-1.webp":[0,960,0,240,360],"expansion/an-2.webp":[0,1200,0,240,360],"expansion/an-3.webp":[0,1440,0,240,360],"expansion/an-4.webp":[0,1680,0,240,360],"expansion/an-s1.webp":[0,0,360,240,360],"expansion/an-s2.webp":[0,240,360,240,360],"expansion/an-s3.webp":[0,480,360,240,360],"expansion/earth-1.webp":[0,720,360,240,360],"expansion/earth-2.webp":[0,960,360,240,360],"expansion/earth-3.webp":[0,1200,360,240,360],"expansion/earth-4.webp":[0,1440,360,240,360],"expansion/earth-5.webp":[0,1680,360,240,360],"expansion/earth-6.webp":[0,0,720,240,360],"expansion/earth-7.webp":[0,240,720,240,360],"expansion/earth-8.webp":[0,480,720,240,360],"expansion/fire-1.webp":[0,720,720,240,360],"expansion/fire-2.webp":[0,960,720,240,360],"expansion/fire-3.webp":[0,1200,720,240,360],"expansion/fire-4.webp":[0,1440,720,240,360],"expansion/fire-5.webp":[0,1680,720,240,360],"expansion/fire-6.webp":[0,0,1080,240,360],"expansion/fire-7.webp":[0,240,1080,240,360],"expansion/fire-8.webp":[0,480,1080,240,360],"expansion/lk-1.webp":[0,720,1080,240,360],"expansion/lk-2.webp":[0,960,1080,240,360],"expansion/lk-3.webp":[0,1200,1080,240,360],"expansion/lk-4.webp":[0,1440,1080,240,360],"expansion/lk-s1.webp":[0,1680,1080,240,360],"expansion/lk-s2.webp":[0,0,1440,240,360],"expansion/lk-s3.webp":[0,240,1440,240,360],"expansion/lk-t.webp":[0,480,1440,240,360],"expansion/mystic-1.webp":[0,720,1440,240,360],"expansion/mystic-2.webp":[0,960,1440,240,360],"expansion/mystic-3.webp":[0,1200,1440,240,360],"expansion/mystic-4.webp":[0,1440,1440,240,360],"expansion/mystic-5.webp":[0,1680,1440,240,360],"expansion/mystic-6.webp":[0,0,1800,240,360],"expansion/mystic-7.webp":[0,240,1800,240,360],"expansion/mystic-8.webp":[0,480,1800,240,360],"expansion/od-1.webp":[0,720,1800,240,360],"expansion/od-2.webp":[0,960,1800,240,360],"expansion/od-3.webp":[0,1200,1800,240,360],"expansion/od-4.webp":[0,1440,1800,240,360],"expansion/od-s1.webp":[0,1680,1800,240,360],"expansion/od-s2.webp":[0,0,2160,240,360],"expansion/od-s3.webp":[0,240,2160,240,360],"expansion/ps-1.webp":[0,480,2160,240,360],"expansion/ps-2.webp":[0,720,2160,240,360],"expansion/ps-3.webp":[0,960,2160,240,360],"expansion/ps-4.webp":[0,1200,2160,240,360],"expansion/ps-s1.webp":[0,1440,2160,240,360],"expansion/ps-s2.webp":[0,1680,2160,240,360],"expansion/ps-s3.webp":[0,0,2520,240,360],"expansion/sky-1.webp":[0,240,2520,240,360],"expansion/sky-2.webp":[0,480,2520,240,360],"expansion/sky-3.webp":[0,720,2520,240,360],"expansion/sky-4.webp":[0,960,2520,240,360],"expansion/sky-5.webp":[0,1200,2520,240,360],"expansion/sky-6.webp":[0,1440,2520,240,360],"expansion/sky-7.webp":[0,1680,2520,240,360],"expansion/sky-8.webp":[1,0,0,240,360],"expansion/water-1.webp":[1,240,0,240,360],"expansion/water-2.webp":[1,480,0,240,360],"expansion/water-3.webp":[1,720,0,240,360],"expansion/water-4.webp":[1,960,0,240,360],"expansion/water-5.webp":[1,1200,0,240,360],"expansion/water-6.webp":[1,1440,0,240,360],"expansion/water-7.webp":[1,1680,0,240,360],"expansion/water-8.webp":[1,0,360,240,360],"expansion/zs-1.webp":[1,240,360,240,360],"expansion/zs-2.webp":[1,480,360,240,360],"expansion/zs-3.webp":[1,720,360,240,360],"expansion/zs-4.webp":[1,960,360,240,360],"expansion/zs-s1.webp":[1,1200,360,240,360],"expansion/zs-s2.webp":[1,1440,360,240,360],"expansion/zs-s3.webp":[1,1680,360,240,360],"hayate/01-child-N.webp":[1,0,720,240,360],"hayate/02-awakened-R.webp":[1,240,720,240,360],"hayate/03-final-SR.webp":[1,480,720,240,360],"kagura/01-child-N.webp":[1,720,720,240,360],"kagura/02-awakened-R.webp":[1,960,720,240,360],"kagura/03-final-SR.webp":[1,1200,720,240,360],"kagura/04-asura-R.webp":[1,1440,720,240,360],"kagura/05-asura-SR.webp":[1,1680,720,240,360],"kodama/01-child-N.webp":[1,0,1080,240,360],"kodama/02-awakened-R.webp":[1,240,1080,240,360],"kodama/03-final-SR.webp":[1,480,1080,240,360],"loki/01-child-N.webp":[1,720,1080,240,360],"loki/02-awakened-R.webp":[1,960,1080,240,360],"loki/03-final-SR.webp":[1,1200,1080,240,360],"oboro/01-child-N.webp":[1,1440,1080,240,360],"oboro/02-awakened-R.webp":[1,1680,1080,240,360],"oboro/03-final-SR.webp":[1,0,1440,240,360],"odin/01-child-N.webp":[1,240,1440,240,360],"odin/02-awakened-R.webp":[1,480,1440,240,360],"odin/03-final-SR.webp":[1,720,1440,240,360],"poseidon/01-child-N.webp":[1,960,1440,240,360],"poseidon/02-awakened-R.webp":[1,1200,1440,240,360],"poseidon/03-final-SR.webp":[1,1440,1440,240,360],"raiga/01-child-N.webp":[1,1680,1440,240,360],"raiga/02-awakened-R.webp":[1,0,1800,240,360],"raiga/03-final-SR.webp":[1,240,1800,240,360],"starter/amagoi.webp":[1,480,1800,240,360],"starter/kakusei_kagami.webp":[1,720,1800,240,360],"starter/kumobarai.webp":[1,960,1800,240,360],"starter/shini_keishou.webp":[1,1200,1800,240,360],"starter/shintaku.webp":[1,1440,1800,240,360],"starter/shourai.webp":[1,1680,1800,240,360],"starter/shugo.webp":[1,0,2160,240,360],"starter/tanemaki.webp":[1,240,2160,240,360],"zeus/01-child-N.webp":[1,480,2160,240,360],"zeus/02-awakened-R.webp":[1,720,2160,240,360],"zeus/03-final-SR.webp":[1,960,2160,240,360]};
const T_BLANK='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
const tSheet={},tUrl={};let tFillQ=0;
function tSheetLoad(n){if(!tSheet[n])tSheet[n]=new Promise(res=>{let i=new Image();i.decoding='async';i.onload=()=>res(i);i.onerror=()=>res(null);i.src='cards/t-atlas-'+n+'.webp?v=c2'});return tSheet[n]}
function tThumbUrl(path){let m=T_ATLAS[path];if(!m)return Promise.resolve(null);if(tUrl[path])return tUrl[path];
 tUrl[path]=tSheetLoad(m[0]).then(im=>{if(!im)return null;let c=document.createElement('canvas');c.width=m[3];c.height=m[4];c.getContext('2d').drawImage(im,m[1],m[2],m[3],m[4],0,0,m[3],m[4]);
  return new Promise(r=>{try{c.toBlob(b=>r(b?URL.createObjectURL(b):c.toDataURL('image/jpeg',.9)),'image/webp',.9)}catch(e){r(null)}})});return tUrl[path]}
function tFill(){tFillQ=0;document.querySelectorAll('img[data-tsrc]').forEach(img=>{let full=img.dataset.tsrc;img.removeAttribute('data-tsrc');
 tThumbUrl(full.replace(/^cards\//,'').replace(/\?.*/,'')).then(u=>{img.src=u||full})})}   // まとめ画像に無いものは元の大きい画像で表示
const thumb=h=>{if(!tFillQ)tFillQ=setTimeout(tFill,0);return h.replace(/src="(cards\/[^"]+)"/g,(m0,u)=>'src="'+T_BLANK+'" data-tsrc="'+u+'"')};
function badge(x,n,sh){return (isSR(x)?'<i class="v-sr">SR</i>':'')+(n?'<i class="v-new">NEW</i>':'')+(sh?'<i class="v-sh">欠片+5</i>':'')}
let gridY=0;
function result10(){let res=last10||[];let all=res.flat(),sr=all.filter(([x])=>isSR(x)).length,news=all.filter(([,n])=>n).length,sh=all.filter(([,,s])=>s).length;
 keep10(res,true);
 let pn=(()=>{try{return +localStorage.getItem('kamigami-lastpack')===2?2:1}catch(e){return 1}})(),pname=window.PACKS?window.PACKS[pn-1].name:'雷鳴の社';
 let k=0,cell=([x,n,s])=>{let i=k++,id=x[0],hero=isHeroX(x),cls=isSR(x)?' sr':(hero&&heroForm(x)==='R')||(!hero&&cardRarity(id)==='R')?' rr':'';
  return '<button class="res-cell'+cls+'" style="animation-delay:'+(Math.min(i,30)*.02).toFixed(3)+'s" onclick="view10('+i+')" aria-label="'+(hero?stageOf(id,FORM_STAGE[heroForm(x)]).name:cardLabel(id))+'を大きく見る">'+thumb(card(x,'mini'))+(n?'<i class="new">NEW</i>':'')+(s?'<i class="shardconv">欠片+5</i>':'')+'</button>'};
 app.innerHTML='<div class="scene revealscreen p10screen'+(lite()?' calm':'')+'"><div class="sc-bg dim"></div><div class="sc-frame"></div>'
 +'<header class="sc-head"><span></span><b>'+pname+'　10連の結果</b><span></span></header>'
 +'<div class="res-grid10" id="g10"><p class="p10sum">50枚　SR <b>'+sr+'</b>枚・新規 <b>'+news+'</b>枚'+(sh?'・欠片 +'+(sh*5):'')+'<br><small>カードをタップすると1枚ずつ大きく見られます</small></p>'
 +res.map((pk,j)=>'<div class="p10row" aria-label="'+(j+1)+'パック目">'+pk.map(cell).join('')+'</div>').join('')+'</div>'
 +'<div class="res-actions">'+(can10()?'<button class="btn-gold-s" onclick="leave10(()=>{pack();setTimeout(()=>open10(),60)})">もう10連</button>':'')
 +'<button class="btn-navy" onclick="leave10(pack)">パックへ</button><button class="btn-navy" onclick="leave10(album)">図鑑で見る</button><button class="btn-navy" onclick="leave10(home)">ホーム</button></div></div>';
 let g=document.getElementById('g10');if(g){g.scrollTop=gridY;g.onscroll=()=>{gridY=g.scrollTop}}}
// ---- 1枚ずつ見る（左右にスワイプ／矢印。一覧に戻ると元の位置）----
let vIdx=0;
window.view10=function(i){let all=(last10||[]).flat();if(!all.length)return;vIdx=Math.max(0,Math.min(all.length-1,i));
 let o=document.querySelector('.v10');if(!o){o=document.createElement('div');o.className='v10'+(lite()?' calm':'');o.setAttribute('role','dialog');o.setAttribute('aria-label','カードを1枚ずつ見る');
  o.innerHTML='<div class="v10-top"><button class="v10-back" aria-label="一覧に戻る">‹ 一覧に戻る</button><b class="v10-n"></b><span class="v10-p"></span></div>'
  +'<div class="v10-stage"><button class="v10-arw l" aria-label="前のカード">‹</button><div class="v10-card"></div><button class="v10-arw r" aria-label="次のカード">›</button></div>'
  +'<div class="v10-info"><div class="v10-name"></div><div class="v10-tags"></div><button class="btn-navy v10-more">くわしく・用語</button></div>';
  document.body.appendChild(o);
  o.querySelector('.v10-back').onclick=()=>{o.remove();removeEventListener('keydown',key)};
  o.querySelector('.l').onclick=()=>go(-1);o.querySelector('.r').onclick=()=>go(1);
  let st=o.querySelector('.v10-stage'),x0=null,y0=0;
  st.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;x0=e.clientX;y0=e.clientY});
  st.addEventListener('pointerup',e=>{if(x0==null)return;let dx=e.clientX-x0,dy=e.clientY-y0;x0=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))go(dx<0?1:-1)});
  addEventListener('keydown',key)}
 draw(0)};
function key(e){if(!document.querySelector('.v10'))return;if(e.key==='ArrowRight')go(1);else if(e.key==='ArrowLeft')go(-1);else if(e.key==='Escape')document.querySelector('.v10-back')?.click()}
function go(d){let n=(last10||[]).flat().length,j=vIdx+d;if(j<0||j>=n)return;vIdx=j;draw(d)}
function draw(d){let o=document.querySelector('.v10');if(!o)return;let all=(last10||[]).flat(),[x,n,sh]=all[vIdx],id=x[0],hero=isHeroX(x);
 let c=o.querySelector('.v10-card');c.innerHTML=card(x);
 if(d&&!lite())c.animate([{opacity:0,transform:'translateX('+(d*28)+'px)'},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'});
 c.classList.toggle('sr',isSR(x));
 o.querySelector('.v10-n').textContent=(vIdx+1)+' / '+all.length;o.querySelector('.v10-p').textContent=(Math.floor(vIdx/5)+1)+'パック目';
 o.querySelector('.v10-name').textContent=hero?stageOf(id,FORM_STAGE[heroForm(x)]).name:cardLabel(id);
 o.querySelector('.v10-tags').innerHTML=(hero?'<i class="v-k">主神 '+heroForm(x)+'</i>':'<i class="v-k">'+RANK_NAME(cardRarity(id))+'</i>')+badge(x,n,sh);
 o.querySelector('.l').disabled=vIdx===0;o.querySelector('.r').disabled=vIdx===all.length-1;
 o.querySelector('.v10-more').onclick=()=>hero?godDetail(id,FORM_STAGE[heroForm(x)]):cardInfo(id);
 // 隣のカードの絵だけ先に読み込む（50枚まとめては読まない）
 for(const j of [vIdx-1,vIdx+1]){let y=all[j];if(!y)continue;let m=/src="([^"]+)"/.exec(card(y[0]));if(m){let im=new Image();im.decoding='async';im.src=m[1]}}}
window.result10=result10;

// パック画面に「10連開封」ボタン
{const pk=pack;pack=function(){let r=pk.apply(this,arguments);try{let st=document.querySelector('.packscreen .pk-stage');if(st&&!document.querySelector('.p10btn')){
 let b=document.createElement('button');b.className='p10btn';b.innerHTML='10連開封<small>'+(UNLIMITED_PACKS?'（50枚）':'（チケット10枚）')+'</small>';b.disabled=!can10();b.onclick=e=>{e.stopPropagation();open10()};
 st.insertAdjacentElement('afterend',b)}}catch(e){console.error(e)}return r}}
})();
