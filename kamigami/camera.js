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
function float(el,i){let a=FL.get(el);if(a&&a.playState!=='idle')return;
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
const drop=safe(el=>{let d=foe(el)?-1:1;el.animate([{transform:T(0,46*d,330,-26*d,16),opacity:0},{transform:T(0,20*d,190,-15*d,8),opacity:1,offset:.4},{transform:ZERO,opacity:1}],{duration:560,easing:'cubic-bezier(.3,.1,.25,1)'})});
let sN=0;
function dark(el,op,ms){let q=mid(el),s=document.createElement('i');s.className='camshade';s.style.background='radial-gradient(circle at '+q.x+'px '+q.y+'px,#0000 '+q.h*.6+'px,#02060ae6 '+q.h*2+'px)';fxLayer().prepend(s);
 s.animate([{opacity:0},{opacity:op,offset:.2},{opacity:op,offset:.7},{opacity:0}],{duration:ms,easing:'ease-out',fill:'forwards'});setTimeout(()=>s.remove(),ms+40)}
window.CAM={on,sync,
 // 攻撃の通り道：浮いて身を引く → 前のめりに突っ込む → 高く戻って、下りる
 path(dx,dy){let n=Math.hypot(dx,dy)||1,rx=-dy/n,ry=dx/n;return {back:T(-dx*.1,-dy*.1-12,130,-rx*17,-ry*14),hit:T(dx,dy,70,rx*30,ry*24),mid:T(dx*.4,dy*.4-10,130,rx*7,ry*6),zero:ZERO}},
 spot:safe(el=>{if(on())dark(el,.6,1500)}),
 // 倒れた札を、斜めの光で断つ。2つの破片は、別々の向きに倒れながら奥へ落ちる。使ったら true
 slice:safe(el=>{if(!on())return false;let g=el.parentNode;rest(el);let w=el.offsetWidth,h=el.offsetHeight,x0=el.offsetLeft,y0=el.offsetTop,q=mid(el);
  [['0 -20%,100% -20%,100% 38%,0 62%',1],['0 62%,100% 38%,100% 110%,0 110%',-1]].forEach(([c,s])=>{let n=el.cloneNode(true);n.removeAttribute('id');n.classList.remove('attacking','aimed','ko');n.querySelectorAll('.gtag,.mark,.whiteflash,.v2marks,.side-tag').forEach(q=>q.remove());
   for(const [p,v] of Object.entries({position:'absolute','grid-area':'auto',inset:'auto',left:x0+'px',top:y0+'px',width:w+'px',height:h+'px',margin:'0',animation:'none','pointer-events':'none','z-index':'7','clip-path':'polygon('+c+')'}))n.style.setProperty(p,v,'important');
   g.appendChild(n);n.animate([{transform:T(0,0,40,0,0),opacity:1,filter:'brightness(1.9)'},{transform:T(9*s,-6*s,50,10*s,16*s),opacity:1,filter:'brightness(1.1)',offset:.3},{transform:T(26*s,s>0?-4:34,-170,46*s,52*s),opacity:0,filter:'brightness(.45)'}],{duration:820,easing:'cubic-bezier(.3,.3,.5,1)',fill:'forwards'});setTimeout(()=>n.remove(),1400)});
  el.style.visibility='hidden';let l=document.createElement('i');l.className='camslash';l.style.cssText='left:'+q.x+'px;top:'+q.y+'px;width:'+q.w*2.1+'px;rotate:'+(-Math.atan2(q.h*.24,q.w)*180/Math.PI)+'deg';fxLayer().appendChild(l);
  l.animate([{scale:'0 1',opacity:1},{scale:'1 1',opacity:1,offset:.3},{scale:'1 .2',opacity:0}],{duration:460,easing:'ease-out',fill:'forwards'});setTimeout(()=>l.remove(),500);return true}),
 // 進化・SR登場：カードが手前へ高く浮き、くるりと返って新しい姿を見せ、卓へ下りる
 async rise(el,stage){let sr=stage===2,q=mid(el),z=sr?320:170,sy=foe(el)?(sr?96:40):(sr?-70:-30),sx=(innerWidth/2-q.x)*(sr?.8:.3),ms=sr?2300:1250;rest(el);el.__fly=true;dark(el,sr?.75:.5,ms);
  let a=el.animate([{transform:ZERO,filter:'brightness(3) saturate(.3)'},{transform:T(sx*.6,sy*.6,z*.6,-8,90),filter:'brightness(2.2)',offset:.2},{transform:T(sx*.6,sy*.6,z*.6,-8,-90),filter:'brightness(2.2)',offset:.2},{transform:T(sx,sy,z,4,-14),filter:'brightness(1.15)',offset:.42},{transform:T(sx,sy-4,z+10,2,12),filter:'brightness(1)',offset:.72},{transform:T(sx*.3,sy*.4,z*.5,16,4),filter:'brightness(1)',offset:.87},{transform:ZERO,filter:'brightness(1)'}],{duration:ms,easing:'ease-in-out'});
  if(sr)setTimeout(()=>{let o=document.createElement('div');o.className='camsr';o.style.cssText='left:'+q.x+'px;top:'+(q.y+q.h/2)+'px;--w:'+q.w+'px';o.innerHTML='<i class="r"></i><i class="r r2"></i>';fxLayer().appendChild(o);setTimeout(()=>o.remove(),1700)},ms-140);
  try{await a.finished}catch(e){}}};
// 当たったカードは、押された側が沈むように傾いて戻る（画面全体は揺らさない）
{const st=struck;struck=function(el){if(!el||!on()||!el.classList.contains('unit'))return st.apply(this,arguments);
 let w=document.createElement('i');w.className='whiteflash';el.appendChild(w);w.animate([{opacity:.95},{opacity:0}],{duration:260,easing:'ease-out'}).finished.then(()=>w.remove(),()=>w.remove());
 let d=foe(el)?-1:1,z=P+'translateZ(0px) rotateX(0deg) rotateZ(0deg)';el.animate([{transform:z},{transform:P+'translateZ(-70px) rotateX('+24*d+'deg) rotateZ('+2.5*d+'deg)',offset:.2},{transform:z}],{duration:560,easing:'cubic-bezier(.2,.7,.3,1)',composite:'add'})}}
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
 setTimeout(()=>{try{sfx('flip')}catch(e){}},n*230+120)}
function foeDraw(src,dst,n){let a=mid(src),b=mid(dst),e=document.createElement('i');e.className='foedraw';e.style.cssText='left:'+a.x+'px;top:'+a.y+'px';fxLayer().appendChild(e);
 e.animate([{transform:P+'translateZ(0px) rotateX(0deg)',opacity:1},{transform:'translate('+(b.x-a.x)*.5+'px,'+((b.y-a.y)*.5-6)+'px) '+P+'translateZ(170px) rotateX(-24deg) rotateZ(-14deg)',opacity:1,offset:.5},{transform:'translate('+(b.x-a.x)+'px,'+(b.y-a.y)+'px) '+P+'translateZ(0px) rotateX(0deg)',opacity:0}],{duration:620,delay:n*160,easing:'ease-in-out',fill:'both'});setTimeout(()=>e.remove(),700+n*160)}
{const rd=render;render=function(){let r=rd.apply(this,arguments);sync();hands();return r}}
})();
