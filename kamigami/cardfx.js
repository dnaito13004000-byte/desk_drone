// ==== 2026-12-24 大きく見ているカード：指やマウスの動きに合わせて傾き、表面を光が走る ====
(function(){
if(typeof calm==='function'&&calm())return;
const SEL='.gdetail .gc,.tapview .tv-card .gc,.al-zoom .gc,.handzoom .hz-card .gc,.autoread .ar-card .gc';let cur=null,raf=0,X=0,Y=0;
function put(){raf=0;if(!cur)return;let r=cur.parentElement.getBoundingClientRect(),u=Math.max(0,Math.min(1,(X-r.left)/r.width)),v=Math.max(0,Math.min(1,(Y-r.top)/(r.width*1.5)));
 cur.style.transform='perspective(900px) rotateX('+((.5-v)*13).toFixed(2)+'deg) rotateY('+((u-.5)*17).toFixed(2)+'deg)';let g=cur.querySelector('.gleam');if(g){g.style.opacity=1;g.style.setProperty('--gx',(u*100).toFixed(1)+'%');g.style.setProperty('--gy',(v*100).toFixed(1)+'%')}}
function off(){if(!cur)return;let c=cur;cur=null;c.style.transform='';let g=c.querySelector('.gleam');if(g)g.style.opacity=0}
function on(e){if(typeof isLite==='function'&&isLite())return;let c=e.target.closest&&e.target.closest(SEL);if(e.type==='pointerdown'||e.pointerType==='mouse'){if(c!==cur){off();if(c){cur=c;c.classList.add('tilt');if(!c.querySelector('.gleam'))c.insertAdjacentHTML('beforeend','<i class="gleam"></i>')}}}
 if(cur){X=e.clientX;Y=e.clientY;if(!raf)raf=requestAnimationFrame(put)}}
addEventListener('pointerdown',on,{passive:true,capture:true});addEventListener('pointermove',on,{passive:true,capture:true});for(const t of ['pointerup','pointercancel'])addEventListener(t,e=>{if(e.pointerType!=='mouse')off()},{passive:true,capture:true});
})();
