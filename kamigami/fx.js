// ==== 攻撃エフェクト強化：斬撃の弧＋属性色の衝撃（A+B案）====
(function(){
const style=document.createElement('style');
style.textContent=`
#fx svg.slashfx .blade{stroke-dasharray:100;stroke-dashoffset:100;animation:slashDraw .22s cubic-bezier(.2,.8,.2,1) forwards}
#fx svg.slashfx .blade2{animation-delay:.05s}
#fx svg.slashfx .speed{stroke-dasharray:100;stroke-dashoffset:100;animation:slashDraw .3s ease-out forwards;opacity:.5}
@keyframes slashDraw{to{stroke-dashoffset:0}}
.impact2{position:fixed;width:0;height:0;pointer-events:none;z-index:60}
.impact2 .flash{position:absolute;left:-90px;top:-90px;width:180px;height:180px;border-radius:50%;
 background:radial-gradient(circle,#fff 0 18%,var(--ec) 42%,transparent 68%);animation:impFlash .42s ease-out forwards}
@keyframes impFlash{0%{transform:scale(.25);opacity:1}100%{transform:scale(1.5);opacity:0}}
.impact2 .ring{position:absolute;left:-46px;top:-46px;width:92px;height:92px;border-radius:50%;
 border:5px solid #fff;box-shadow:0 0 22px var(--ec),inset 0 0 16px var(--ec);animation:ringOut2 .55s cubic-bezier(.2,.8,.3,1) forwards}
.impact2 .ring.r2{border-width:3px;border-color:var(--ec);animation-delay:.09s;opacity:0}
@keyframes ringOut2{0%{transform:scale(.2);opacity:1}100%{transform:scale(2.1);opacity:0}}
.impact2 .cut{position:absolute;left:-70px;top:-4px;width:140px;height:8px;border-radius:4px;
 background:linear-gradient(90deg,transparent,#fff 30%,var(--ec) 55%,transparent);
 box-shadow:0 0 16px var(--ec);animation:cutIn .38s cubic-bezier(.2,.8,.3,1) forwards}
.impact2 .cut.c2{animation-delay:.06s}
@keyframes cutIn{0%{transform:rotate(var(--r)) scaleX(.2);opacity:0}25%{opacity:1}100%{transform:rotate(var(--r)) scaleX(1.25);opacity:0}}
.impact2 b{position:absolute;left:-2px;top:-11px;width:4px;height:22px;border-radius:2px;
 background:linear-gradient(#fff,var(--ec));box-shadow:0 0 8px var(--ec);
 transform:rotate(var(--a));animation:sparkOut2 .62s ease-out forwards}
@keyframes sparkOut2{0%{transform:rotate(var(--a)) translateY(0);opacity:1}
 100%{transform:rotate(var(--a)) translateY(calc(var(--d)*-1));opacity:0}}
.impact2 .shardp{position:absolute;left:-5px;top:-5px;width:10px;height:10px;background:var(--ec);
 clip-path:polygon(50% 0,100% 100%,0 80%);animation:shardFly .7s ease-out forwards}
@keyframes shardFly{0%{transform:translate(0,0) rotate(0);opacity:1}
 100%{transform:translate(var(--tx),var(--ty)) rotate(320deg);opacity:0}}
`;
document.head.appendChild(style);
const lite=()=>typeof isLite==='function'&&isLite();

// 軌跡：太い三日月の斬撃弧＋速度線。細い線1本にはしない
aim=function(a,b,ally,col,node){
 col=col||(ally?'#ffd76a':'#ff8f74');
 let s=document.createElementNS('http://www.w3.org/2000/svg','svg');
 let dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
 let bend=Math.min(110,len*.34)*(dx>=0?1:-1);
 let mx=(a.x+b.x)/2+nx*bend,my=(a.y+b.y)/2+ny*bend;
 let d='M'+a.x+' '+a.y+'Q'+mx+' '+my+' '+b.x+' '+b.y;
 let d2='M'+(a.x+nx*14)+' '+(a.y+ny*14)+'Q'+(mx+nx*22)+' '+(my+ny*22)+' '+b.x+' '+b.y;
 let speeds='';
 if(!lite())for(let i=0;i<5;i++){
  let t=.15+i*.16,ox=nx*(18+i*9)*(i%2?1:-1),oy=ny*(18+i*9)*(i%2?1:-1);
  let sx=a.x+dx*t+ox,sy=a.y+dy*t+oy;
  speeds+='<path d="M'+sx+' '+sy+'L'+(sx+dx*.16)+' '+(sy+dy*.16)+'" stroke="'+col
   +'" stroke-width="2.4" fill="none" stroke-linecap="round" pathLength="100" class="speed"/>';
 }
 s.setAttribute('class','aim slashfx');
 s.setAttribute('width',innerWidth);s.setAttribute('height',innerHeight);
 s.innerHTML=
  '<path d="'+d+'" stroke="'+col+'" stroke-width="30" fill="none" stroke-linecap="round" pathLength="100" class="blade" opacity=".28"/>'
 +'<path d="'+d+'" stroke="'+col+'" stroke-width="15" fill="none" stroke-linecap="round" pathLength="100" class="blade" opacity=".75"/>'
 +'<path d="'+d2+'" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" pathLength="100" class="blade blade2"/>'
 +speeds
 +'<circle cx="'+b.x+'" cy="'+b.y+'" r="17" fill="none" stroke="'+col+'" stroke-width="3" opacity=".9"/>'
 +'<circle cx="'+b.x+'" cy="'+b.y+'" r="4.5" fill="#fff"/>';
 fxLayer().appendChild(s);
 if(node&&!calm()){
  let r=body(node,.5),g=document.createElement('i');
  g.className='atkflare';g.style.cssText='left:'+r.x+'px;top:'+r.y+'px;--ec:'+col;
  fxLayer().appendChild(g);setTimeout(()=>g.remove(),520);
 }
 return s;
};

// 着弾：閃光＋二重リング＋十字の斬撃＋火花と破片
impactFx=function(pt,col){
 if(calm())return;
 let w=document.createElement('div');w.className='impact2';
 w.style.cssText='left:'+pt.x+'px;top:'+pt.y+'px;--ec:'+col;
 let h='<i class="flash"></i><i class="ring"></i><i class="ring r2"></i>'
  +'<i class="cut" style="--r:-32deg"></i><i class="cut c2" style="--r:38deg"></i>';
 let n=lite()?8:16;
 for(let i=0;i<n;i++)h+='<b style="--a:'+(i*(360/n)+((i*37)%19))+'deg;--d:'+(52+(i*17)%46)+'px"></b>';
 if(!lite())for(let i=0;i<8;i++){
  let a=Math.random()*Math.PI*2,dd=44+Math.random()*70;
  h+='<i class="shardp" style="--tx:'+(Math.cos(a)*dd)+'px;--ty:'+(Math.sin(a)*dd-26)+'px"></i>';
 }
 w.innerHTML=h;fxLayer().appendChild(w);setTimeout(()=>w.remove(),780);
};
})();

// 軌跡v2：均一な帯をやめ、両端が尖る三日月の刃形＋グラデーションにする
aim=function(a,b,ally,col,node){
 col=col||(ally?'#ffd76a':'#ff8f74');
 let s=document.createElementNS('http://www.w3.org/2000/svg','svg');
 let dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
 let bend=Math.min(120,len*.36)*(dx>=0?1:-1);
 let mx=(a.x+b.x)/2+nx*bend,my=(a.y+b.y)/2+ny*bend;
 const pt=t=>{let u=1-t;return{x:u*u*a.x+2*u*t*mx+t*t*b.x,y:u*u*a.y+2*u*t*my+t*t*b.y}};
 const crescent=w=>{
  let L=[],R=[];
  for(let i=0;i<=20;i++){let t=i/20,p=pt(t),q=pt(Math.min(1,t+.02));
   let vx=q.x-p.x,vy=q.y-p.y,vl=Math.hypot(vx,vy)||1,px=-vy/vl,py=vx/vl;
   let hw=w*Math.sin(Math.PI*Math.pow(t,.8));
   L.push((p.x+px*hw).toFixed(1)+' '+(p.y+py*hw).toFixed(1));
   R.unshift((p.x-px*hw).toFixed(1)+' '+(p.y-py*hw).toFixed(1));}
  return 'M'+L.join('L')+'L'+R.join('L')+'Z'};
 let id='sl'+Math.floor(Math.random()*1e9);
 s.setAttribute('class','aim slashfx');
 s.setAttribute('width',innerWidth);s.setAttribute('height',innerHeight);
 s.innerHTML='<defs>'
  +'<linearGradient id="'+id+'g" x1="'+a.x+'" y1="'+a.y+'" x2="'+b.x+'" y2="'+b.y+'" gradientUnits="userSpaceOnUse">'
  +'<stop offset="0" stop-color="'+col+'" stop-opacity="0"/>'
  +'<stop offset=".45" stop-color="'+col+'"/>'
  +'<stop offset=".8" stop-color="#fff"/>'
  +'<stop offset="1" stop-color="#fff"/></linearGradient>'
  +'<filter id="'+id+'f" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter></defs>'
  +'<path d="'+crescent(17)+'" fill="'+col+'" opacity=".5" filter="url(#'+id+'f)" class="blade"/>'
  +'<path d="'+crescent(10)+'" fill="url(#'+id+'g)" class="blade"/>'
  +'<path d="'+crescent(3.4)+'" fill="#fff" opacity=".95" class="blade blade2"/>'
  +'<circle cx="'+b.x+'" cy="'+b.y+'" r="15" fill="none" stroke="'+col+'" stroke-width="3" opacity=".9"/>'
  +'<circle cx="'+b.x+'" cy="'+b.y+'" r="4" fill="#fff"/>';
 fxLayer().appendChild(s);
 if(node&&!calm()){
  let r=body(node,.5),g=document.createElement('i');
  g.className='atkflare';g.style.cssText='left:'+r.x+'px;top:'+r.y+'px;--ec:'+col;
  fxLayer().appendChild(g);setTimeout(()=>g.remove(),520);
 }
 return s;
};

// 軌跡v3：線は引かない。突進の残像＋着弾で見せる
aim=function(a,b,ally,col,node){
 col=col||(ally?'#ffd76a':'#ff8f74');
 let s=document.createElementNS('http://www.w3.org/2000/svg','svg');
 s.setAttribute('class','aim slashfx');
 s.setAttribute('width',innerWidth);s.setAttribute('height',innerHeight);
 s.innerHTML='<circle cx="'+b.x+'" cy="'+b.y+'" r="16" fill="none" stroke="'+col+'" stroke-width="3" opacity=".85">'
  +'<animate attributeName="r" values="22;13;16" dur=".38s" fill="freeze"/>'
  +'<animate attributeName="opacity" values="0;.9;.85" dur=".38s" fill="freeze"/></circle>'
  +'<circle cx="'+b.x+'" cy="'+b.y+'" r="3.5" fill="#fff"/>';
 fxLayer().appendChild(s);
 if(node&&!calm()){
  let r=node.getBoundingClientRect();
  let n=0,timer=setInterval(()=>{
   n++;
   let cs=getComputedStyle(node);
   if(n>16||cs.transform==='none'&&n>4){clearInterval(timer);return}
   let g=node.cloneNode(true);
   g.removeAttribute('id');
   g.style.cssText='position:fixed;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height
    +'px;margin:0;pointer-events:none;z-index:45;opacity:.4;filter:brightness(1.7) saturate(.4) drop-shadow(0 0 12px '+col+');transform:'+cs.transform;
   document.body.appendChild(g);
   g.animate([{opacity:.4},{opacity:0}],{duration:300,easing:'ease-out'}).finished.then(()=>g.remove());
  },34);
  let fr=body(node,.5),fl=document.createElement('i');
  fl.className='atkflare';fl.style.cssText='left:'+fr.x+'px;top:'+fr.y+'px;--ec:'+col;
  fxLayer().appendChild(fl);setTimeout(()=>fl.remove(),520);
 }
 return s;
};

// 軌跡v4：画像素材（斬撃スプライト＋着弾バースト）。黒背景をscreen合成で抜く
const FX_HUE={'#9fd4ff':0,'#ff6a2a':165,'#3fd6ff':-12,'#4fd46a':85,'#b46bff':55,'#ffd76a':140};
const FX_HUE_IMP={'#9fd4ff':165,'#ff6a2a':0,'#3fd6ff':150,'#4fd46a':75,'#b46bff':230,'#ffd76a':0};
// 演出の絵の先読みは preload.js でまとめて行う（開いた直後に最初の画面の絵と取り合わないように）
aim=function(a,b,ally,col,node){
 col=col||(ally?'#ffd76a':'#ff8f74');
 let wrap=document.createElement('div');
 let dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1;
 // 絵ごとに「前」の向きが違うので、狙う方向へ向くように角度を足す（三日月＝右下がり、爪＝右上がり、木＝上向き）
 let ang=Math.atan2(dy,dx)*180/Math.PI+({'#ff6a2a':45,'#4fd46a':90,'#3fd6ff':0,'#b46bff':0}[col]??-45);
 let size=Math.max(180,Math.min(350,len*1.05));
 let SLASH={'#ff6a2a':'art/fx_atk_fire.webp?v=1','#3fd6ff':'art/fx_atk_water.webp?v=1','#4fd46a':'art/fx_atk_nature.webp?v=1','#b46bff':'art/fx_atk_dark.webp?v=1'};
 let slashSrc=SLASH[col]||'art/fx_slash.webp?v=2';
 let hue=SLASH[col]?0:(FX_HUE[col]||0);
 wrap.style.cssText='position:fixed;left:'+((a.x+b.x)/2)+'px;top:'+((a.y+b.y)/2)+'px;width:'+size+'px;height:'+size
  +'px;translate:-50% -50%;pointer-events:none;z-index:55';
 wrap.innerHTML='<img src="'+slashSrc+'" alt="" style="width:100%;height:100%;object-fit:contain;filter:hue-rotate('+hue+'deg) saturate(1.25)">';
 fxLayer().appendChild(wrap);
 if(!calm())wrap.animate([
  {transform:'rotate('+(ang+38)+'deg) scale(.55)',opacity:0},
  {transform:'rotate('+(ang+6)+'deg) scale(1.05)',opacity:1,offset:.45},
  {transform:'rotate('+(ang-16)+'deg) scale(1.18)',opacity:0}
 ],{duration:720,easing:'cubic-bezier(.2,.8,.3,1)',fill:'forwards'});
 setTimeout(()=>wrap.remove(),760);
 // 残像
 if(node&&!calm()){
  // 突っ込んでいる間だけ、いま実際にいる場所に残す（元の位置からの前進が続いている間。引き・戻りでは出さない）
  let r0=node.getBoundingClientRect(),n=0,far=0,made=0,timer=setInterval(()=>{
   n++;if(n>90||made>5||!node.isConnected){clearInterval(timer);return}
   let r=node.getBoundingClientRect(),d=((r.left+r.width/2-r0.left-r0.width/2)*dx+(r.top+r.height/2-r0.top-r0.height/2)*dy)/len;
   if(d<8)return;if(d<far-2){clearInterval(timer);return}if(d-far<5)return;far=d;made++;
   let g=node.cloneNode(true);g.removeAttribute('id');g.classList.remove('attacking');
   let par=node.parentNode,b3=document.body.classList.contains('b3d'),q=b3?par.getBoundingClientRect():{left:0,top:0};   // 傾いた盤面では、入れ物の中の座標で置く
   for(const [k,v] of Object.entries({position:b3?'absolute':'fixed','grid-area':'auto',inset:'auto',left:(r.left-q.left)+'px',top:(r.top-q.top)+'px',right:'auto',bottom:'auto',width:r.width+'px',height:r.height+'px',margin:'0',transform:'none',translate:'none',animation:'none','pointer-events':'none','z-index':'45',filter:'brightness(1.7) saturate(.4) drop-shadow(0 0 12px '+col+')'}))g.style.setProperty(k,v,'important');
   g.classList.add('atkghost');g.querySelectorAll('.gtag,.v2marks,.side-tag,.mark,.camaura,.whiteflash').forEach(x=>x.remove());
   (node.parentNode||document.body).appendChild(g);   // 盤面の中に置く（外に出すとカードの形が変わり、上へずれて見える）
   g.animate([{opacity:.38},{opacity:0}],{duration:300,easing:'ease-out'}).finished.then(()=>g.remove());
  },24);
 }
 // aimの戻り値は remove() できるもの
 return wrap;
};
impactFx=function(pt,col){
 if(calm())return;
 let hue=FX_HUE_IMP[col]||0;
 let w=document.createElement('div');
 w.style.cssText='position:fixed;left:'+pt.x+'px;top:'+pt.y+'px;width:300px;height:300px;translate:-50% -50%;'
  +'pointer-events:none;z-index:60';
 w.innerHTML='<img src="art/fx_impact.webp?v=2" alt="" style="width:100%;height:100%;filter:hue-rotate('+hue+'deg) saturate(1.2)">';
 fxLayer().appendChild(w);
 w.animate([
  {transform:'scale(.35) rotate(0deg)',opacity:1},
  {transform:'scale(1.05) rotate(14deg)',opacity:1,offset:.35},
  {transform:'scale(1.35) rotate(24deg)',opacity:0}
 ],{duration:560,easing:'cubic-bezier(.2,.8,.3,1)',fill:'forwards'});
 setTimeout(()=>w.remove(),600);
};

// 汎用ダメージの火花（落雷ではないもの）。図形のジグザグ流用をやめる
{let st=document.createElement('style');st.textContent='.k-spark .glow{background:radial-gradient(#fff3d0 0,#ffb35caa 30%,transparent 68%)}.k-spark span{width:16px;height:4px;background:#ffd9a0;box-shadow:0 0 6px #ffb35c}';document.head.appendChild(st)}
// 落雷：図形のジグザグを画像素材に差し替え（雷の技・呪文だけが burst('bolt') を呼ぶ）
{const bs=burst;burst=function(kind,x,y){
 if(kind!=='bolt'||calm())return bs.apply(this,arguments);
 let w=document.createElement('div');
 w.style.cssText='position:fixed;left:'+x+'px;top:'+(y+30)+'px;width:210px;height:340px;translate:-50% -100%;pointer-events:none;z-index:62';
 w.innerHTML='<img src="art/fx_bolt.webp?v=1" alt="" style="width:100%;height:100%;object-fit:contain;object-position:bottom">';
 fxLayer().appendChild(w);
 w.animate([{opacity:0,transform:'scaleY(.6)'},{opacity:1,transform:'scaleY(1)',offset:.18},
  {opacity:.55,offset:.4},{opacity:1,offset:.55},{opacity:0,transform:'scaleY(1.02)'}],
  {duration:620,easing:'ease-out',fill:'forwards'});
 setTimeout(()=>w.remove(),660);
 return bs.call(this,'spark',x,y);
}}

// その他の図形エフェクトも画像素材に差し替え
const FX_BURST_IMG={guard:'art/fx_guard.webp?v=1',leaf:'art/fx_heal.webp?v=1',
 rock:'art/fx_rock.webp?v=1',water:'art/fx_atk_water.webp?v=1',fox:'art/fx_fox.webp?v=1'};
{const bs2=burst;burst=function(kind,x,y){
 let src=FX_BURST_IMG[kind];
 if(!src||calm())return bs2.apply(this,arguments);
 let w=document.createElement('div');
 w.style.cssText='position:fixed;left:'+x+'px;top:'+y+'px;width:220px;height:220px;translate:-50% -50%;pointer-events:none;z-index:62';
 w.innerHTML='<img src="'+src+'" alt="" style="width:100%;height:100%;object-fit:contain">';
 fxLayer().appendChild(w);
 w.animate([{opacity:0,transform:'scale(.55)'},{opacity:1,transform:'scale(1.02)',offset:.3},
  {opacity:1,offset:.65},{opacity:0,transform:'scale(1.12)'}],
  {duration:780,easing:'ease-out',fill:'forwards'});
 setTimeout(()=>w.remove(),820);
}}

// 呪文エフェクト：何が起きたかを見せる（名前バナー＋対象に効果表示）
(function(){
 const IMG={shield:'art/fx_guard.webp?v=1',heal:'art/fx_heal.webp?v=1',dmg:'art/fx_impact.webp?v=2',
  up:'art/fx_heal.webp?v=1',down:'art/fx_fox.webp?v=1',bolt:'art/fx_bolt.webp?v=1'};
 function banner(text,ally){
  let w=document.createElement('div');
  w.style.cssText='position:fixed;left:50%;top:16%;translate:-50% -50%;z-index:70;pointer-events:none;'
   +'padding:10px 26px;border-radius:999px;border:1.5px solid #e8c878;background:#0b1416e8;color:#ffe9a8;'
   +'font:800 20px sans-serif;letter-spacing:.08em;box-shadow:0 8px 26px #000c;white-space:nowrap';
  w.textContent=(ally?'':'相手：')+text;
  document.body.appendChild(w);
  w.animate([{opacity:0,transform:'scale(.8)'},{opacity:1,transform:'scale(1)',offset:.25},
   {opacity:1,offset:.75},{opacity:0,transform:'scale(1.04)'}],{duration:1300,easing:'ease-out',fill:'forwards'});
  setTimeout(()=>w.remove(),1350);
 }
 function fxImg(src,x,y,size){
  let w=document.createElement('div');
  w.style.cssText='position:fixed;left:'+x+'px;top:'+y+'px;width:'+size+'px;height:'+size+'px;translate:-50% -50%;pointer-events:none;z-index:66';
  w.innerHTML='<img src="'+src+'" alt="" style="width:100%;height:100%;object-fit:contain">';
  fxLayer().appendChild(w);
  w.animate([{opacity:0,transform:'scale(.55)'},{opacity:1,transform:'scale(1.02)',offset:.3},
   {opacity:1,offset:.65},{opacity:0,transform:'scale(1.12)'}],{duration:850,easing:'ease-out',fill:'forwards'});
  setTimeout(()=>w.remove(),900);
 }
 function snapState(){
  let m={};
  for(const f of [p,c])for(const u of f.units)m[u.uid]={hp:u.hp,atk:atkOf(u),ward:!!u.ward,
   bar:u.barrierN||0,shield:u.shield||0,weak:u.weak||0,bind:!!u.bindNext,dodge:!!u.dodge,
   haste:!!u.haste,pierce:!!u.pierce,extra:u.extraAtt||0,used:!!u.used};
  return {m,ph:p.hand.length,ch:c.hand.length,pmp:p.mp,cmp:c.mp,pg:p.gauge,cg:c.gauge};
 }
 const dp=doPlay;
 doPlay=async function(f,i,t){
  let k=f.hand[i];
  if(!k||isSum(k)||calm())return dp.apply(this,arguments);
  let before=snapState();
  let r=await dp.apply(this,arguments);
  if(!r)return r;if(window.__spellShown){window.__spellShown=false;return r}
  if(window.__cardShown)window.__cardShown=false;else banner(cardLabel(k),f===p);
  let after=snapState();
  for(const side of [p,c])for(const u of side.units){
   let b=before.m[u.uid],a=after.m[u.uid];if(!b||!a)continue;
   let el=document.getElementById('u'+u.uid);if(!el)continue;
   let pt=body(el,.45),top=body(el,.15);
   if(a.bar>b.bar||a.shield>b.shield||(!b.ward&&a.ward)){
    fxImg(IMG.shield,pt.x,pt.y,200);
    pop(a.ward&&!b.ward?'守護！':'シールド+'+Math.max(a.bar-b.bar,a.shield-b.shield),top.x,top.y,1,'guard');
   }else if(a.hp<b.hp){fxImg(IMG.dmg,pt.x,pt.y,210)}
   else if(a.hp>b.hp){fxImg(IMG.heal,pt.x,pt.y,200);pop('回復+'+(a.hp-b.hp),top.x,top.y,1,'heal')}
   else if(a.atk>b.atk){fxImg(IMG.up,pt.x,pt.y,190);pop('攻撃力+'+(a.atk-b.atk),top.x,top.y,1,'heal')}
   else if(a.atk<b.atk||a.weak>b.weak){fxImg(IMG.down,pt.x,pt.y,190);pop('攻撃力−'+Math.max(b.atk-a.atk,a.weak-b.weak),top.x,top.y,1,'guard')}
   else if(!b.bind&&a.bind){fxImg('art/fx_atk_water.webp?v=1',pt.x,pt.y,200);pop('足止め',top.x,top.y,1,'guard')}
   else if(!b.dodge&&a.dodge){fxImg(IMG.down,pt.x,pt.y,190);pop('狙われない',top.x,top.y,1,'guard')}
   else if(!b.haste&&a.haste){pop('すぐ攻撃できる',top.x,top.y,1,'heal')}
   else if(!b.pierce&&a.pierce){pop('神殿を無視',top.x,top.y,1,'heal')}
   else if(a.extra>b.extra||(b.used&&!a.used)){pop('もう1回攻撃',top.x,top.y,1,'heal')}
  }
  // 消えたユニット（手札に戻る・倒れる）
  for(const uid in before.m){
   if(after.m[uid])continue;
   let el=document.getElementById('u'+uid);
   if(el){let pt=body(el,.45);fxImg('art/fx_atk_water.webp?v=1',pt.x,pt.y,200)}
  }
  // 手札・神力・ゲージ
  let me=f===p;
  if((me?after.ph:after.ch)>(me?before.ph:before.ch)-1&&k!=='draw'){}
  if(k==='draw'||k==='earth-4'||k==='water-5'||k==='mystic-8')banner2('カードを引いた');
  if(k==='seed')banner2('神力が増えた');
  if(k==='mirror')banner2('進化ゲージ+1');
  function banner2(txt){setTimeout(()=>banner(txt,me),650)}
  return r;
 };
})();

// 対象選択：選べる対象に枠をつける
(function(){
 const style=document.createElement('style');
 style.textContent=`
 @keyframes tgtPulse{0%,100%{box-shadow:0 0 0 3px #ffd76a,0 0 18px 4px #ffd76a99}
  50%{box-shadow:0 0 0 4px #fff2b0,0 0 26px 8px #ffd76acc}}
 .tgt-frame{outline:3px solid #ffd76a!important;outline-offset:2px;border-radius:12px;
  animation:tgtPulse 1s ease-in-out infinite;position:relative;z-index:5}
 .tgt-frame::after{content:'対象';position:absolute;top:-22px;left:50%;translate:-50% 0;
  background:#ffd76a;color:#3a2400;font:800 11px sans-serif;padding:2px 10px;border-radius:999px;
  white-space:nowrap;z-index:6;pointer-events:none}
 @media (prefers-reduced-motion:reduce){.tgt-frame{animation:none}}
 `;
 document.head.appendChild(style);
 function targets(){
  if(window.tgtUnits)return tgtUnits();   // focus.js：技ごとの本当の対象だけに枠を付ける
  if(typeof p==='undefined'||!p||!c||busy||ending)return [];
  if(skillMode){
   if(skillMode.spell&&SP[skillMode.spell])return spTargets(p,skillMode.spell);
   let side=skillMode.side==='ally'?p:c;
   return side.units.filter(u=>u.hp>0);
  }
  return [];
 }
 function apply(){
  let list=targets(),uids=new Set(list.map(u=>u.uid));
  document.querySelectorAll('.tgt-frame').forEach(el=>{
   if(!uids.has(+el.id.slice(1)))el.classList.remove('tgt-frame')});
  list.forEach(u=>{
   let el=document.getElementById('u'+u.uid);
   if(el&&!el.classList.contains('tgt-frame'))el.classList.add('tgt-frame')});
 }
 const rr=render;render=function(){let r=rr.apply(this,arguments);try{apply()}catch(e){}return r};
 setInterval(()=>{try{apply()}catch(e){}},400);
})();

// 進化・覚醒：神々しい光の柱（画像素材）。図形の光バーストは消す
(function(){
 const style=document.createElement('style');
 style.textContent='.lightburst{display:none!important}';
 document.head.appendChild(style);
 const au=ascendUI;
 ascendUI=async function(f){
  let h0=heroOf(f),el0=h0&&document.getElementById('u'+h0.uid);
  let r=el0?body(el0,.5):null;
  let sr=f&&f.stage===1&&window.CAM&&CAM.on();   // SR登場は、カードの絵が早く見えるように光を短く
  if(r&&!calm()){
   let w=document.createElement('div');
   w.style.cssText='position:fixed;left:'+r.x+'px;top:'+(r.y+90)+'px;width:330px;height:560px;translate:-50% -100%;pointer-events:none;z-index:68';
   w.innerHTML='<img src="art/fx_evolve.webp?v=1" alt="" style="width:100%;height:100%;object-fit:contain;object-position:bottom">';
   fxLayer().appendChild(w);
   w.animate([{opacity:0,transform:'scaleY(.55)'},{opacity:1,transform:'scaleY(1)',offset:.22},
    {opacity:sr?.55:1,offset:sr?.42:.7},{opacity:0,transform:'scaleY(1.03)'}],
    {duration:sr?1250:1900,easing:'ease-out',fill:'forwards'});
   setTimeout(()=>w.remove(),1950);
  }
  return au.apply(this,arguments);
 };
})();
