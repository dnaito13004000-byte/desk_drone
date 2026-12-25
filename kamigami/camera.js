// ==== 2026-12-24 浮いて傾くカード（3D演出ONのときだけ）====
// 画面の拡大はしない。カードそのものが卓から浮き、傾き、ぶつかって戻る。揺れ・跳ねは入れない。ルールや進行には触れない
(function(){
const on=()=>{try{return !!(window.V3&&V3.tilt()&&document.body.classList.contains('b3d')&&!window.__NOR)}catch(e){return false}};
const P='perspective(700px) ',ZERO='translate(0px,0px) '+P+'translateZ(0px) rotateX(0deg) rotateY(0deg)';
const T=(x,y,z,rx,ry)=>'translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) '+P+'translateZ('+z+'px) rotateX('+rx.toFixed(1)+'deg) rotateY('+ry.toFixed(1)+'deg)';
const mid=el=>{let r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height}};
const safe=f=>function(){try{return f.apply(this,arguments)}catch(e){console.error(e)}};
const foe=el=>!!el.closest('.zone.foe');
// ---- ふだん：ゆっくり浮き沈みしながら、わずかに向きが変わる ----
const FL=new WeakMap();
function float(el,i){if(!(window.V3&&V3.full())){rest(el);return}   // ひかえめ：場の札は動かさない（浮いた影は残る）
 let a=FL.get(el);if(a&&a.playState!=='idle')return;
 let s=i%2?-1:1,ms=[5200,4600,5700][i%3];
 // 立体の回転を常にかけると字がぼやけるので、ふだんは平面の傾き（せん断）だけで向きを出す
 let f=(y,k,z)=>'translate(0px,'+y+'px) skewY('+k*s+'deg) scale('+z+')';
 a=el.animate([{transform:f(0,0,1)},{transform:f(-5,1.1,1.015),offset:.27},{transform:f(-1.5,0,1.005),offset:.52},{transform:f(-5,-1.1,1.015),offset:.77},{transform:f(0,0,1)}],{duration:ms,iterations:Infinity,easing:'ease-in-out'});FL.set(el,a)}
function rest(el){let a=FL.get(el);if(a){a.cancel();FL.delete(el)}}
let seen=null,arenaEl=null;
const sync=safe(()=>{let A=document.querySelector('.arena.duel');if(!A){seen=null;return}
 let U=[...A.querySelectorAll('.zone .unit[id]')],ok=on()&&!A.classList.contains('intro');
 if(A!==arenaEl){arenaEl=A;seen=null}
 if(!ok){U.forEach(rest);if(!on())seen=null;else seen=new Set(U.map(e=>e.id));return}
 // 攻撃を終えたカードは、固定されたままの動きを外して、また浮かせる
 U.forEach((el,i)=>{if(!el.classList.contains('attacking')&&!el.classList.contains('ascending')&&el.__fly){el.__fly=false;el.getAnimations().forEach(a=>{if(a.effect&&a.effect.getTiming().fill==='forwards'&&a.playState==='finished')a.cancel()});rest(el)}
  float(el,i);if(seen&&!seen.has(el.id))drop(el)});
 seen=new Set(U.map(e=>e.id))});
// ---- 登場：手前の高いところから、傾きながら卓の上へ下りる ----
const drop=safe(el=>{let d=foe(el)?-1:1,sh=()=>{let e=document.getElementById(el.id);return e&&!ending&&getComputedStyle(e).opacity>0&&!document.querySelector('.v3-cut')};/* 描き直しで部品が入れ替わるので、番号で探す */setTimeout(()=>{if(sh())sfx('flip',.7)},120);setTimeout(()=>{if(sh())sfx('place')},430);el.animate([{transform:T(0,46*d,330,-26*d,16),opacity:0},{transform:T(0,20*d,190,-15*d,8),opacity:1,offset:.4},{transform:ZERO,opacity:1}],{duration:560,easing:'cubic-bezier(.3,.1,.25,1)'})});
let sN=0;
function dark(el,op,ms){let q=mid(el),s=document.createElement('i');s.className='camshade';s.style.background='radial-gradient(circle at '+q.x+'px '+q.y+'px,#0000 '+q.h*.6+'px,#02060ae6 '+q.h*2+'px)';fxLayer().prepend(s);
 s.animate([{opacity:0},{opacity:op,offset:.2},{opacity:op,offset:.7},{opacity:0}],{duration:ms,easing:'ease-out',fill:'forwards'});setTimeout(()=>s.remove(),ms+40)}
window.CAM={on,sync,drop,
 // カメラを使わない呪文：札を画面の中央に短く見せる
 present:safe(async(html,col,ms)=>{let o=document.createElement('div');o.className='cardshow';o.style.setProperty('--c',col);o.innerHTML='<div class="cs-in">'+html+'</div>';document.body.appendChild(o);let c=o.firstChild;try{sfx('flip');setTimeout(()=>sfx('cast',.6),Math.min(420,ms*.26))}catch(e){}
  o.animate([{opacity:0},{opacity:1,offset:.16},{opacity:1,offset:.8},{opacity:0}],{duration:ms,fill:'forwards'});
  await c.animate([{transform:P+'translate3d(0,46px,-120px) rotateX(18deg)'},{transform:P+'translate3d(0,0,0) rotateX(0deg)',offset:.26,easing:'linear'},{transform:P+'translate3d(0,-5px,20px)',offset:.8},{transform:P+'translate3d(0,-26px,60px)'}],{duration:ms,easing:'cubic-bezier(.2,.7,.3,1)',fill:'forwards'}).finished.catch(()=>{});o.remove()}),
 // カメラを使わない神の効果：主神が属性の光をまとう
 glow:safe((el,col)=>{let i=document.createElement('i');i.className='camaura';i.style.setProperty('--c',col);el.appendChild(i);i.animate([{opacity:0},{opacity:1,offset:.3},{opacity:1,offset:.6},{opacity:0}],{duration:1100,fill:'forwards'});setTimeout(()=>i.remove(),1120)}),
 // 戻り始めたら、まとった光を消す
 calmDown:safe(el=>el.querySelectorAll('.camaura').forEach(i=>i.animate([{opacity:1},{opacity:0}],{duration:420,fill:'forwards'}))),
 // 攻撃の通り道：浮いて身を引く → 前のめりに突っ込む → 高く戻って、下りる
 path(dx,dy){let n=Math.hypot(dx,dy)||1,rx=-dy/n,ry=dx/n;return {back:T(-dx*.16,-dy*.16-14,175,-rx*24,-ry*18),hit:T(dx,dy,60,rx*34,ry*26),mid:T(dx*.4,dy*.4-10,130,rx*7,ry*6),zero:ZERO}},
 spot:safe(el=>{if(on())dark(el,.6,1500)}),
 // ための間：攻める札が属性の光をまとい、相手のまわり以外が少し暗くなる
 charge:safe((el,tgt,col)=>{if(!on())return;let i=document.createElement('i');i.className='camaura';i.style.setProperty('--c',col);el.appendChild(i);i.animate([{opacity:0},{opacity:1}],{duration:390,fill:'forwards',easing:'ease-out'});dark(tgt,.42,1700);
  let q=mid(el),L=fxLayer();for(let n=0;n<12;n++){let s=document.createElement('i'),a=n/12*6.283+Math.random()*.4,d=q.w*(.9+Math.random()*.5);s.className='cammote';s.style.cssText='left:'+q.x+'px;top:'+q.y+'px;--c:'+col;L.appendChild(s);s.animate([{transform:'translate('+Math.cos(a)*d+'px,'+Math.sin(a)*d+'px) scale(1)',opacity:0},{opacity:1,offset:.4},{transform:'translate('+Math.cos(a)*q.w*.3+'px,'+Math.sin(a)*q.w*.4+'px) scale(.4)',opacity:0}],{duration:440,delay:n*8,easing:'ease-in',fill:'both'});setTimeout(()=>s.remove(),600)}}),
 // 当たり：受けた力の大きさに合わせて、閃光・衝撃の輪・飛び散る筋が大きくなる
 impact:safe((pt,col,dmg,dx,dy)=>{if(!on())return;let L=fxLayer(),k=Math.min(1.9,.95+(dmg||0)*.12),dir=Math.atan2(dy,dx),mk=(c,css)=>{let e=document.createElement('i');e.className=c;e.style.cssText='left:'+pt.x+'px;top:'+pt.y+'px;--c:'+col+';'+(css||'');L.appendChild(e);setTimeout(()=>e.remove(),760);return e};
  mk('camflash').animate([{scale:.3*k,opacity:1},{scale:1.5*k,opacity:0}],{duration:300,easing:'ease-out',fill:'forwards'});
  [0,90].forEach((d,i)=>mk('camring').animate([{scale:.15,opacity:1},{scale:(1.25-.35*i)*k,opacity:0}],{duration:520,delay:d,easing:'cubic-bezier(.1,.7,.3,1)',fill:'both'}));
  let n=Math.round(12*k);for(let i=0;i<n;i++){let a=dir+(Math.random()-.5)*(i%3?2.1:5.6),d=(70+Math.random()*95)*k,w=(26+Math.random()*44)*k,s=mk('camstreak','width:'+w+'px;rotate:'+a+'rad');s.animate([{translate:Math.cos(a)*14+'px '+Math.sin(a)*14+'px',scale:'.2 1',opacity:1},{translate:Math.cos(a)*d*.7+'px '+Math.sin(a)*d*.7+'px',scale:'1 1',opacity:1,offset:.45},{translate:Math.cos(a)*d+'px '+Math.sin(a)*d+'px',scale:'.1 .4',opacity:0}],{duration:330+Math.random()*200,easing:'cubic-bezier(.1,.7,.4,1)',fill:'forwards'})}}),
 // 倒れた札は細かく砕けて、別々の向きに回りながら散る。使ったら true
 slice:safe(el=>{if(!on())return false;let g=el.parentNode;sfx('break');rest(el);let w=el.offsetWidth,h=el.offsetHeight,x0=el.offsetLeft,y0=el.offsetTop,im=el.querySelector('.gc img'),q=mid(el),d=foe(el)?-1:1,nx=3,ny=4,P=[];if(!im)return false;
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)P.push([(i/nx+(i&&i<nx?(Math.random()-.5)*.18:0))*100,(j/ny+(j&&j<ny?(Math.random()-.5)*.14:0))*100]);
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){let a=j*(nx+1)+i,c=[P[a],P[a+1],P[a+nx+2],P[a+nx+1]],n=document.createElement('i');n.className='camshard';let cx=(i+.5)/nx-.5,cy=(j+.5)/ny-.5;
   for(const [p,v] of Object.entries({left:x0+'px',top:y0+'px',width:w+'px',height:h+'px','background-image':'linear-gradient(#0000 '+(el.querySelector('.v2st')?el.querySelector('.v2st').offsetTop/h*100:100)+'%,#1a120e 0),url('+im.getAttribute('src')+')','background-size':'100% 100%,100% auto','clip-path':'polygon('+c.map(z=>z[0].toFixed(1)+'% '+z[1].toFixed(1)+'%').join(',')+')','transform-origin':(cx+.5)*100+'% '+(cy+.5)*100+'%'}))n.style.setProperty(p,v);
   g.appendChild(n);let r=()=>Math.random()-.5,X=cx*w*1.0+r()*34,Y=cy*h*.55+d*-26+r()*30;
   n.animate([{transform:T(0,0,0,0,0),opacity:1,filter:'brightness(2.4)'},{transform:T(X*.55,Y*.55-8,40,r()*70,r()*70),opacity:1,filter:'brightness(1.2)',offset:.24},{transform:T(X*.78,Y*.78-6,50,r()*110,r()*110),opacity:1,filter:'brightness(1)',offset:.62},{transform:T(X*1.35,Y*1.3+46,-60,r()*260,r()*260),opacity:0,filter:'brightness(.6)'}],{duration:920,easing:'cubic-bezier(.12,.6,.4,1)',fill:'forwards'});setTimeout(()=>n.remove(),1500)}
  el.style.visibility='hidden';let t=document.createElement('b');t.className='cutt kot camko';t.textContent=t.dataset.t='撃破！';t.style.cssText='left:'+Math.max(80,Math.min(innerWidth-80,q.x))+'px;top:'+q.y+'px';fxLayer().appendChild(t);t.animate([{scale:2.1,opacity:0},{scale:1,opacity:1,offset:.2},{scale:1.02,opacity:1,offset:.75},{scale:1.04,opacity:0}],{duration:900,easing:'ease-out',fill:'forwards'});setTimeout(()=>t.remove(),920);return true}),
 // 進化・SR登場：カードが手前へ高く浮き、くるりと返って新しい姿を見せ、卓へ下りる
 async rise(el,stage){let sr=stage===2,q=mid(el),z=sr?320:170,sy=foe(el)?(sr?96:40):(sr?-70:-30),sx=(innerWidth/2-q.x)*(sr?.8:.3),ms=sr?2300:1250;rest(el);el.__fly=true;dark(el,sr?.75:.5,ms);
  let a=el.animate([{transform:ZERO,filter:'brightness(3) saturate(.3)'},{transform:T(sx*.6,sy*.6,z*.6,-8,90),filter:'brightness(2.2)',offset:.2},{transform:T(sx*.6,sy*.6,z*.6,-8,-90),filter:'brightness(2.2)',offset:.2},{transform:T(sx,sy,z,4,-14),filter:'brightness(1.15)',offset:.42},{transform:T(sx,sy-4,z+10,2,12),filter:'brightness(1)',offset:.72},{transform:T(sx*.3,sy*.4,z*.5,16,4),filter:'brightness(1)',offset:.87},{transform:ZERO,filter:'brightness(1)'}],{duration:ms,easing:'ease-in-out'});
  if(sr)setTimeout(()=>{sfx('land');let o=document.createElement('div');o.className='camsr';o.style.cssText='left:'+q.x+'px;top:'+(q.y+q.h/2)+'px;--w:'+q.w+'px';o.innerHTML='<i class="r"></i><i class="r r2"></i>';fxLayer().appendChild(o);setTimeout(()=>o.remove(),1700)},ms-140);
  try{await a.finished}catch(e){}}};
// 当たったカードは、押された側が沈むように傾いて戻る（画面全体は揺らさない）
{const st=struck;struck=function(el){if(!el||!on()||!el.classList.contains('unit'))return st.apply(this,arguments);
 let w=document.createElement('i');w.className='whiteflash';el.appendChild(w);w.animate([{opacity:.95},{opacity:0}],{duration:260,easing:'ease-out'}).finished.then(()=>w.remove(),()=>w.remove());
 let d=foe(el)?-1:1,z=P+'translateZ(0px) rotateX(0deg) rotateZ(0deg)';el.animate([{transform:z},{transform:P+'translateZ(-70px) rotateX('+24*d+'deg) rotateZ('+2.5*d+'deg)',offset:.2},{transform:z}],{duration:760,easing:'cubic-bezier(.2,.7,.3,1)',composite:'add'})}}
{const sk=shake;shake=function(){if(on())return;return sk.apply(this,arguments)}}
{const sk=strike;strike=async function(f,u){try{if(on()&&u){let e=document.getElementById('u'+u.uid);if(e)e.__fly=true}}catch(e){}return sk.apply(this,arguments)}}
// ---- ドロー：山札の上から浮き上がり、返りながら手前で絵を見せて、手札へ収まる ----
const moving=()=>!calm()&&!(typeof isLite==='function'&&isLite())&&!window.__NOR;
let H0=null;
const hands=safe(()=>{let A=document.querySelector('.arena.duel');if(!A||!p||!c){H0=null;return}
 let now={p,mine:[...p.hand],foe:c.hand.length,pd:p.deck.length,cd:c.deck.length},b=H0;H0=now;
 if(!b||b.p!==p||!moving()||ending||A.classList.contains('intro')||window.introRun)return;
 let left=[...b.mine],add=[];now.mine.forEach((k,i)=>{let j=left.indexOf(k);if(j>=0)left.splice(j,1);else add.push(i)});
 let fromDeck=Math.max(0,b.pd-now.pd),el=[...A.querySelectorAll('.handrail>.spell')];
 if(add.length&&add.length<=4)add.forEach((i,n)=>el[i]&&draw(el[i],A.querySelector(n>=add.length-fromDeck?'.pile-deck.mine':'.zone.mine .shrinerow'),n));
 let fd=Math.min(4,Math.max(0,now.foe-b.foe)),to=A.querySelector('.opp .ohand'),fr=A.querySelector(b.cd>now.cd?'.pile-deck.foe':'.zone.foe .shrinerow');if(to&&fr)for(let n=0;n<fd;n++)foeDraw(fr,to,n)});
function draw(el,src,n){if(!src)return;let a=mid(src),r=el.getBoundingClientRect(),w=el.offsetWidth,h=el.offsetHeight,X=r.left+r.width/2,Y=r.bottom,dx=a.x-X,dy=a.y+w*.25-Y,cx=innerWidth/2-X,cy=innerHeight*.9-Y-h*.62,G=(x,y,s,rx,ry,z)=>'translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) perspective(800px) rotateX('+rx+'deg) rotateY('+ry+'deg) rotateZ('+z+'deg) scale('+s+')';
 let bk=document.createElement('i');bk.className='drawback';el.appendChild(bk);let o={duration:980,delay:n*230,fill:'backwards'};
 bk.animate([{opacity:1},{opacity:1,offset:.36},{opacity:0,offset:.361},{opacity:0}],o).finished.then(()=>bk.remove(),()=>bk.remove());
 el.animate([{transform:G(dx,dy,.4,0,180,0),zIndex:95,opacity:1,easing:'cubic-bezier(.3,.2,.4,1)'},{transform:G(dx*.45+cx*.55,dy*.4+cy*.6-24,1.05,14,90,-6),zIndex:95,offset:.36,easing:'cubic-bezier(.2,.6,.3,1)'},{transform:G(cx,cy,1.55,0,0,0),zIndex:95,offset:.6},{transform:G(cx,cy-3,1.55,0,-5,0),zIndex:95,offset:.76,easing:'cubic-bezier(.4,0,.2,1)'},{zIndex:95}],o);
 setTimeout(()=>{try{sfx('draw')}catch(e){}},n*230+120)}
function foeDraw(src,dst,n){let a=mid(src),b=mid(dst),e=document.createElement('i');e.className='foedraw';e.style.cssText='left:'+a.x+'px;top:'+a.y+'px';fxLayer().appendChild(e);setTimeout(()=>sfx('flip',.4),n*160+60);
 e.animate([{transform:P+'translateZ(0px) rotateX(0deg)',opacity:1},{transform:'translate('+(b.x-a.x)*.5+'px,'+((b.y-a.y)*.5-6)+'px) '+P+'translateZ(170px) rotateX(-24deg) rotateZ(-14deg)',opacity:1,offset:.5},{transform:'translate('+(b.x-a.x)+'px,'+(b.y-a.y)+'px) '+P+'translateZ(0px) rotateX(0deg)',opacity:0}],{duration:620,delay:n*160,easing:'ease-in-out',fill:'both'});setTimeout(()=>e.remove(),700+n*160)}
{const rd=render;render=function(){let r=rd.apply(this,arguments);sync();hands();return r}}
})();
// ホームへ戻ったあと、残っていた演出や相手の番の続きが、終わった対戦の画面を描き直さないようにする（新しい対戦は p が別になるので止まらない）
{const h=home;home=function(){window.__leftP=typeof p!=='undefined'?p:null;return h.apply(this,arguments)};
const rd=render;render=function(){if(window.__leftP&&window.__leftP===p&&!document.querySelector('.arena.duel'))return;return rd.apply(this,arguments)}}
