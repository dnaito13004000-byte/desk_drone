// ==== 2026-12-24 対戦中のカメラ：攻撃・撃破・SR登場で、卓に寄って戻る（3D演出ONのときだけ）====
// 盤面（.arena）と演出の層（#fx）を同じ動きで拡大するだけ。揺れ・跳ねは入れない。ルールや進行には触れない
// 寄っている間は、盤面の中の要素の位置を「寄っていないときの座標」で返す。演出の位置計算はどれもそのままで合う
(function(){
const RAW=Element.prototype.getBoundingClientRect;
let live=false,CA=null,CF=null,A=null,F=null,an=[],cur={s:1,x:0,y:0},seq=0,shade=null;
const on=()=>{try{return !!(window.V3&&V3.tilt()&&document.body.classList.contains('b3d')&&!window.__NOR&&!document.querySelector('.arena.duel.intro'))}catch(e){return false}};
function now(){if(!live||!A||!A.isConnected)return {s:1,x:0,y:0};let c=getComputedStyle(A),t=c.translate==='none'?[0,0]:c.translate.split(' ').map(parseFloat);return {...((s)=>({s,x:(t[0]||0)-CA[0]*(s-1),y:(t[1]||0)-CA[1]*(s-1)}))(c.scale==='none'?1:parseFloat(c.scale)||1)}}
function rect(){let r=RAW.call(this);if(!live||!A||!(A===this||A.contains(this)||(F&&F.contains(this))))return r;let m=now();return new DOMRect((r.left-m.x)/m.s,(r.top-m.y)/m.s,r.width/m.s,r.height/m.s)}
function clear(){an.forEach(a=>{try{a.cancel()}catch(e){}});an=[];live=false;document.documentElement.classList.remove('camon');A=null;if(shade){shade.remove();shade=null}Element.prototype.getBoundingClientRect=RAW}
// 盤面の点 (px,py) を中心へ寄せながら s 倍に。端の外は見せない
function go(s,px,py,ms,ease,from){
 let a=document.querySelector('.arena.duel');if(!a)return clear();if(live&&A!==a)clear();
 let W=innerWidth,H=innerHeight,m=from||now(),lim=(v,n)=>Math.max(n*(1-s),Math.min(0,v)),x=lim(W/2-s*px,W),y=lim(H*.46-s*py,H);
 if(!live){live=true;A=a;document.documentElement.classList.add('camon');[CA,CF]=[a,fxLayer()].map(e=>{let r=RAW.call(e),o=getComputedStyle(e).transformOrigin.split(' ').map(parseFloat);return [r.left+o[0],r.top+o[1]]});Element.prototype.getBoundingClientRect=rect}F=fxLayer();
 let old=an;
 // 支点は要素がもともと持つ位置のまま（支点を動かすと1コマずれて見えることがある）。画面の左上を基準にした動きへ直して渡す
 let K=(el,C)=>el.animate([{scale:m.s,translate:(m.x+C[0]*(m.s-1))+'px '+(m.y+C[1]*(m.s-1))+'px'},{scale:s,translate:(x+C[0]*(s-1))+'px '+(y+C[1]*(s-1))+'px'}],{duration:ms,easing:ease||'cubic-bezier(.45,.05,.25,1)',fill:'forwards'});
 an=[K(a,CA),K(F,CF)];old.forEach(q=>q.cancel());seq++;return an[0]}
function dark(px,py,r,op,ms){if(!shade||!shade.isConnected){shade=document.createElement('i');shade.className='camshade';fxLayer().prepend(shade)}
 let o0=+getComputedStyle(shade).opacity||0;shade.style.background='radial-gradient(circle at '+px+'px '+py+'px,#0000 '+r+'px,#02060ae6 '+r*2.6+'px)';shade.animate([{opacity:o0},{opacity:op}],{duration:ms,easing:'ease-out',fill:'forwards'})}
const mid=el=>{let r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height}};
const safe=f=>function(){try{return f.apply(this,arguments)}catch(e){console.error(e);clear()}};
window.CAM={on,raw:el=>RAW.call(el),now,clear,
 // 狙い：攻める側と受ける側の間へ、少し寄る
 aim:safe((a,b)=>{if(!on())return;let p=mid(a),q=mid(b);go(1.09,p.x*.4+q.x*.6,p.y*.4+q.y*.6,620)}),
 // とどめ：倒れる相手へ、もう一段寄って周りを落とす
 ko:safe(el=>{if(!on())return;let q=mid(el);go(1.3,q.x,q.y,420,'cubic-bezier(.15,.7,.2,1)');dark(q.x,q.y,q.h*.62,.8,300)}),
 // 倒れた札を、斜めの光で断ってすべらせる。使ったら true
 slice:safe(el=>{if(!on())return false;let g=el.parentNode,b=g.getBoundingClientRect(),w=el.offsetWidth,h=el.offsetHeight,r=el.getBoundingClientRect(),k=r.width/w;
  [['0 0,100% 0,100% 38%,0 62%',7,-13],['0 62%,100% 38%,100% 100%,0 100%',-7,13]].forEach(([c,x,y])=>{let n=el.cloneNode(true);n.removeAttribute('id');n.classList.remove('attacking','aimed','ko');n.classList.add('camcut');n.querySelectorAll('.gtag,.mark,.whiteflash,.v2marks,.side-tag').forEach(q=>q.remove());
   for(const [p,v] of Object.entries({position:'absolute','grid-area':'auto',inset:'auto',left:(r.left-b.left)+'px',top:(r.top-b.top)+'px',width:r.width+'px',height:r.height+'px',margin:'0',animation:'none',transform:'none','pointer-events':'none','z-index':'7','clip-path':'polygon('+c+')'}))n.style.setProperty(p,v,'important');
   g.appendChild(n);n.animate([{translate:'0 0',opacity:1,filter:'brightness(1.9)'},{translate:x*.55+'px '+y*.55+'px',opacity:1,filter:'brightness(1.1)',offset:.35},{translate:x*1.6+'px '+y*1.6+'px',opacity:0,filter:'brightness(.5) saturate(.3)'}],{duration:760,easing:'cubic-bezier(.2,.6,.3,1)',fill:'forwards'});setTimeout(()=>n.remove(),1400)});
  el.style.visibility='hidden';let q=mid(el),l=document.createElement('i');l.className='camslash';l.style.cssText='left:'+q.x+'px;top:'+q.y+'px;width:'+q.w*2.1+'px;rotate:'+(-Math.atan2(q.h*.24,q.w)*180/Math.PI)+'deg';fxLayer().appendChild(l);
  l.animate([{scale:'0 1',opacity:1},{scale:'1 1',opacity:1,offset:.3},{scale:'1 .2',opacity:0}],{duration:460,easing:'ease-out',fill:'forwards'});setTimeout(()=>l.remove(),500);return true}),
 // 進化：主神へ寄る
 evolve:safe(el=>{if(!on()||!el)return;let q=mid(el);go(1.2,q.x,q.y,520);dark(q.x,q.y,q.h*.7,.6,400)}),
 // SR登場：顔の近くから始め、光が広がるのに合わせて卓全体まで引く
 sr:safe(async el=>{if(!on()||!el)return;let q=mid(el),L=fxLayer(),col=getComputedStyle(el).getPropertyValue('--el')||'#ffe2a0';
  let W=innerWidth,H=innerHeight,s=2.05,lim=(v,n)=>Math.max(n*(1-s),Math.min(0,v)),f={s,x:lim(W/2-s*q.x,W),y:lim(H*.46-s*q.y,H)};
  go(1.72,q.x,q.y,900,'linear',f);let me=seq;dark(q.x,q.y,q.h*.75,.85,1);
  let o=document.createElement('div');o.className='camsr';o.style.cssText='left:'+q.x+'px;top:'+(q.y+q.h/2)+'px;--w:'+q.w+'px;--el:'+col;o.innerHTML='<i class="r"></i><i class="r r2"></i>';L.appendChild(o);setTimeout(()=>o.remove(),2600);
  await pause(880);if(me!==seq||!live)return;go(1.0,W/2,H/2,1150,'cubic-bezier(.5,0,.15,1)');dark(q.x,q.y,q.h*.75,0,1000);let k=seq;await pause(1160);if(k===seq)clear()}),
 // 元の位置へ戻す
 home:safe((ms=460)=>{if(!live)return;if(!A||!A.isConnected){clear();return}if(an.home)return;go(1,innerWidth/2,innerHeight/2,ms);an.home=true;if(shade)dark(0,0,1,0,ms*.7);let k=seq;setTimeout(()=>{if(k===seq)clear()},ms+30)})};
// 画面が変わったら必ず元に戻す
{const h=home;home=function(){clear();return h.apply(this,arguments)}}
{const rs=resultScreen;resultScreen=function(){clear();return rs.apply(this,arguments)}}
{const sk=strike;strike=async function(){try{return await sk.apply(this,arguments)}finally{CAM.home()}}}
})();
