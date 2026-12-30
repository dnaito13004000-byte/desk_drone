// 続けて撮るカメラ：ガイドの人型、水平の補正、全身が入ったら自動で撮影、声の案内
import {$,ic,cfg,toast,wait,esc} from './util.js';
import {infer,getPose,sideInfo} from './ai.js';
import {guidePath,plumb} from './draw.js';
import {classify} from './measure.js';
const D=180/Math.PI;
export const KIND={front:['正面','正面を向いて、まっすぐ立ってください'],side:['横','真横を向いて、まっすぐ立ってください'],bendL:['左に倒す','正面を向いて、体を左にゆっくり倒してください'],bendR:['右に倒す','今度は、体を右にゆっくり倒してください'],arms:['バンザイ','正面を向いて、両腕をまっすぐ上げてください'],fwd:['前屈','横を向いて、膝を伸ばしたまま、指先を床に近づけてください']};
/* 声と音 */
let ac;
export function voice(t,cut=true){if(!cfg.get('sound',true)||!('speechSynthesis' in window))return;try{if(cut)speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='ja-JP';u.rate=1.05;speechSynthesis.speak(u)}catch(e){}}
function beep(f=880,d=.09){if(!cfg.get('sound',true))return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume&&ac.resume();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(.18,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}
/* スマホの傾き（重力の向き） */
let ori=null;
addEventListener('devicemotion',e=>{const g=e.accelerationIncludingGravity;if(!g||g.x==null||g.y==null)return;const ay=Math.abs(g.y)||1e-3,s=g.y<0?-1:1,r=Math.abs(g.y)>Math.abs(g.x)?Math.atan2(-s*g.x,ay)*D:null,p=Math.atan2(Math.abs(g.z||0),ay)*D,k=.25;ori=ori&&r!=null&&ori.r!=null?{r:ori.r+(r-ori.r)*k,p:ori.p+(p-ori.p)*k}:{r,p}});
/* kinds：撮る順番。onShot(kind,canvas,meta) は撮るたびに呼ばれる */
export function camera({kinds,name,onShot,onFile}){
 return new Promise(async res=>{
  try{if(window.DeviceMotionEvent&&DeviceMotionEvent.requestPermission)DeviceMotionEvent.requestPermission().catch(()=>{})}catch(e){}
  const el=document.createElement('div');el.className='cam';
  el.innerHTML=`<video playsinline muted></video><canvas class="cam-o"></canvas><div class="cam-top"><button class="cib" data-a="close" aria-label="閉じる">${ic('x')}</button><b>${esc(name||'')}</b><button class="cib" data-a="sound" aria-label="声の案内"></button></div><div class="cam-steps">${kinds.map(k=>`<button data-k="${k}">${KIND[k][0]}</button>`).join('')}</div><div class="cam-say" aria-live="polite"></div><div class="cam-count" hidden></div><div class="cam-flash"></div><div class="cam-bot"><div class="cam-mode" role="group" aria-label="シャッター"><button data-m="auto">自動</button><button data-m="3">3秒</button><button data-m="10">10秒</button></div><div class="cam-row"><button class="cib" data-a="file" aria-label="写真を選ぶ">${ic('image')}</button><button class="cam-sh" data-a="shot" aria-label="撮影する"></button><button class="cib" data-a="flip" aria-label="カメラを切り替える">${ic('refresh-cw')}</button></div></div>`;
  document.body.appendChild(el);document.documentElement.classList.add('lock');
  const vd=$('video',el),cv=$('.cam-o',el),sy=$('.cam-say',el),done=new Set();let gf=1,st=null,face=cfg.get('face','environment'),i=0,alive=true,busy=false,last=null,okN=0,hint='',ready=false,mode=cfg.get('shut','auto');
  const kind=()=>kinds[i],hud=t=>{if(hint!==t){hint=t;sy.textContent=t}};
  const ui=()=>{el.querySelectorAll('.cam-steps button').forEach((b,j)=>{b.className=(j===i?'on ':'')+(done.has(b.dataset.k)?'ok':'')});el.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===String(mode)));$('[data-a=sound]',el).innerHTML=ic(cfg.get('sound',true)?'volume-2':'volume-x')};
  const close=v=>{alive=false;if(st)st.getTracks().forEach(t=>t.stop());try{speechSynthesis.cancel()}catch(e){}el.remove();document.documentElement.classList.remove('lock');removeEventListener('hashchange',hc);res(v)},hc=()=>close([...done]);addEventListener('hashchange',hc);
  const start=async()=>{if(st)st.getTracks().forEach(t=>t.stop());st=await navigator.mediaDevices.getUserMedia({video:{facingMode:face,width:{ideal:1920},height:{ideal:1920}},audio:false});vd.srcObject=st;vd.style.transform=face==='user'?'scaleX(-1)':'';await vd.play().catch(()=>{})};
  const guide=()=>{okN=0;last=null;hud(KIND[kind()][1]);voice(KIND[kind()][1])};
  ui();
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){close('nocam');return}
  voice(KIND[kind()][1]);hud(KIND[kind()][1]);
  try{await start()}catch(e){close('nocam');return}
  setTimeout(()=>{if(alive&&!ready&&mode==='auto')hud('AIを準備しています。はじめは少し時間がかかります')},2500);getPose().then(()=>{ready=true;if(hint.startsWith('AIを'))hud(KIND[kind()][1])}).catch(()=>{ready=false;if(mode==='auto')hud('自動撮影を使えません。丸いボタンで撮影してください')});
  /* 画面の線 */
  (function loop(){if(!alive)return;const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2),W=Math.round(r.width*d),H=Math.round(r.height*d);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}const x=cv.getContext('2d');x.clearRect(0,0,W,H);
   const k=kind(),v=k==='side'||k==='fwd'?'side':'front',s=Math.min(H*.59/780,W*.98/600),ox=W/2-300*s,oy=H*.51-498*s,u=H/900;
   if(k==='front'||k==='side'){const p=guidePath(v,s,ox,oy);x.save();if(k==='side'&&gf<0){x.translate(W,0);x.scale(-1,1)}x.strokeStyle=okN?'#35C482':'rgba(255,255,255,.9)';x.lineWidth=2.4*u;x.setLineDash([9*u,7*u]);x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=5*u;x.stroke(p);x.restore()}
   const g=ori&&ori.r!=null?ori.r:0,ok=Math.abs(g)<1.5;x.save();x.translate(W/2,oy+60*s);x.globalAlpha=.9;x.rotate(0);plumb(x,0,0,800*s,1.2*u);if(ori&&ori.r!=null&&!ok){x.rotate(-g/D);x.strokeStyle='#FFB020';x.lineWidth=1.6*u;x.beginPath();x.moveTo(0,0);x.lineTo(0,800*s);x.stroke()}x.restore();
   requestAnimationFrame(loop)})();
  /* 撮影 */
  const shot=async()=>{
   if(busy||!vd.videoWidth)return;busy=true;const k=kind(),w=vd.videoWidth,h=vd.videoHeight,q=Math.min(1,1700/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*q);c.height=Math.round(h*q);const x=c.getContext('2d'),g=ori&&ori.r!=null?ori.r:null,fix=g!=null&&Math.abs(g)>=.2&&Math.abs(g)<=15;
   // カメラの傾きは画像を逆に回して直す（人の傾きはそのまま残る）
   x.fillStyle='#808080';x.fillRect(0,0,c.width,c.height);x.translate(c.width/2,c.height/2);if(fix)x.rotate(g/D);x.drawImage(vd,-c.width/2,-c.height/2,c.width,c.height);
   beep(1320,.12);const f=$('.cam-flash',el);f.classList.remove('on');void f.offsetWidth;f.classList.add('on');
   done.add(k);onShot(k,c,{tilt:g==null?null:fix?0:Math.abs(g),fix:fix?Math.round(g*10)/10:null});
   const n=kinds.findIndex((z,j)=>j>i&&!done.has(z)),m=n<0?kinds.findIndex(z=>!done.has(z)):n;ui();
   if(m<0){hud('撮影が終わりました');voice('撮影が終わりました。お疲れさまでした。');await wait(700);close([...done]);return}
   hud('撮れました');await wait(650);if(!alive)return;i=m;ui();guide();busy=false;
  };
  const count=async(n,re)=>{if(busy)return;busy=true;const c=$('.cam-count',el);c.hidden=false;for(;n>0&&alive;n--){c.textContent=n;if(n<=3)beep();if(n===1&&re){const k=kind(),[r]=await Promise.all([check(k).catch(()=>null),wait(600)]);if(r&&r.no){c.hidden=true;busy=false;if(alive&&k===kind())hud(r.no);return}}else await wait(800)}c.hidden=true;busy=false;if(alive)await shot()};
  /* 自動：全身・向き・止まっているかを確かめてから撮る */
  const check=async k=>{
   const w=vd.videoWidth,h=vd.videoHeight;if(!w)return {no:''};const q=460/Math.max(w,h),c=document.createElement('canvas');c.width=Math.round(w*q);c.height=Math.round(h*q);c.getContext('2d').drawImage(vd,0,0,c.width,c.height);
   const r=await infer(c,false),no=t=>({no:t});if(!r.lm)return no(KIND[k][1]);
   const L=r.lm.map(p=>[p.x*c.width,p.y*c.height,p.visibility??1]),H=c.height,sh=(L[11][1]+L[12][1])/2,head=L[0][1]-(sh-L[0][1])*.85,foot=Math.max(L[27][1],L[28][1],L[31][1],L[32][1]),up=k==='front'||k==='side';
   if(foot>H*.985||Math.max(L[27][2],L[28][2])<.4)return no('足元まで入るように、少し離れてください');
   if(up&&head<H*.01)return no('頭の上まで入るように、少し離れてください');
   if(up&&foot-head<H*.45)return no('もう少し近づいてください');
   const si=sideInfo(L),yaw=si.yaw,got=classify(L,yaw);if(k==='side'&&yaw<.5)gf=si.F;if(k==='side'?yaw>.35||got==='fwd':got!==k)return no(KIND[k][1]);
   if(k==='front'&&L[11][0]<L[12][0])return no('背中が写っています。正面を向いてください');
   if(ori&&ori.p>9&&up)return no('スマホをまっすぐ立ててください');
   return {key:[0,11,12,23,24,27,28].map(j=>L[j]),hh:foot-head};
  };
  const look=async()=>{
   const k=kind(),r=await check(k);if(!alive||busy||k!==kind())return;if(r.no!=null){okN=0;if(r.no)hud(r.no);return}
   const mv=last?r.key.reduce((s,p,j)=>s+Math.hypot(p[0]-last[j][0],p[1]-last[j][1]),0)/7/r.hh:1;last=r.key;hud('そのまま動かないでください');if(mv>.014){okN=Math.min(okN,1);return}
   if(++okN>=2){okN=0;last=null;await count(k==='front'||k==='side'?3:2,true)}
  };
  (async()=>{await wait(900);while(alive){if(mode==='auto'&&ready&&!busy)await look().catch(()=>{});await wait(180)}})();
  el.addEventListener('click',async e=>{
   const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;
   if(b.dataset.k){if(!busy){i=kinds.indexOf(b.dataset.k);done.delete(b.dataset.k);ui();guide()}}
   else if(b.dataset.m){mode=b.dataset.m==='auto'?'auto':+b.dataset.m;cfg.set('shut',mode);okN=0;ui();if(mode==='auto')guide();else hud('丸いボタンを押すと、'+mode+'秒後に撮影します')}
   else if(a==='close')close([...done]);
   else if(a==='shot'){if(mode==='auto')shot();else count(mode)}
   else if(a==='flip'){face=face==='environment'?'user':'environment';cfg.set('face',face);start().catch(()=>toast('カメラを切り替えられませんでした','ng'))}
   else if(a==='sound'){cfg.set('sound',!cfg.get('sound',true));if(!cfg.get('sound'))try{speechSynthesis.cancel()}catch(x){}ui()}
   else if(a==='file'){close([...done]);onFile&&onFile()}
  });
 });
}
