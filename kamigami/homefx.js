// ホーム画面：光の粒を漂わせる
(function(){
 const style=document.createElement('style');
 style.textContent=`
 .h4-video{opacity:0;transition:opacity .4s;pointer-events:none}
 @keyframes h4mote{0%{transform:translateY(12px);opacity:0}
  18%{opacity:.85}82%{opacity:.5}
  100%{transform:translateY(-46vh) translateX(14px);opacity:0}}
 .h4-mote{position:absolute;border-radius:50%;pointer-events:none;z-index:1;
  background:radial-gradient(circle,#fff6d8 0,#ffd76a88 45%,transparent 70%);
  animation:h4mote linear infinite}
 @media (prefers-reduced-motion:reduce){.h4-mote{display:none}}
 `;
 document.head.appendChild(style);
 function add(){
  let v=document.getElementById('h4visual');
  if(!v||v.dataset.motes)return;
  v.dataset.motes=1;
  for(let i=0;i<22;i++){
   let m=document.createElement('i');m.className='h4-mote';
   let s=4+Math.random()*9;
   m.style.cssText='left:'+(Math.random()*96)+'%;bottom:'+(Math.random()*30)+'%;width:'+s+'px;height:'+s+'px;animation-duration:'+(7+Math.random()*8)+'s;animation-delay:-'+(Math.random()*12)+'s';
   v.appendChild(m);
  }
 }
 {const h=home;home=function(){let r=h.apply(this,arguments);try{add()}catch(e){}return r}}
})();

// ホーム集合絵：キャラクターが動くループ動画を、静止画の上に重ねる
// ・動画が実際に動き出してから見せる（省電力モードなどで再生できない端末では、静止画のまま）
// ・動画の部品は1つだけ作って使い回す（ホームを開くたびに作り直さない）
// ・軽量化モードと「視差効果を減らす」のときは静止画のまま
(function(){
 let v=null;const still=()=>(typeof isLite==='function'&&isLite())||matchMedia('(prefers-reduced-motion:reduce)').matches;
 const fit=()=>{let i=document.getElementById('h4art');if(i&&v&&v.isConnected)for(const k of ['left','top','width','height','objectFit','objectPosition'])v.style[k]=i.style[k]};
 function make(){v=document.createElement('video');v.muted=true;v.loop=true;v.playsInline=true;v.preload='auto';
  for(const k of ['muted','playsinline','webkit-playsinline'])v.setAttribute(k,'');v.setAttribute('aria-hidden','true');v.className='h4-art h4-video';
  v.addEventListener('playing',()=>{fit();v.style.opacity=1});v.src='art/home-hero-idle.mp4?v=3'}
 function put(){let i=document.getElementById('h4art');if(!i||still())return;if(!v)make();if(i.nextSibling!==v){v.style.opacity=0;i.after(v)}fit();let q=v.play();if(q)q.catch(()=>{})}
 {const h=home;home=function(){let r=h.apply(this,arguments);try{put();requestAnimationFrame(()=>requestAnimationFrame(fit))}catch(e){}return r}}
 {const f=fitHomeArt;fitHomeArt=function(){let r=f.apply(this,arguments);fit();return r}}
 addEventListener('resize',()=>requestAnimationFrame(fit));
 document.addEventListener('visibilitychange',()=>{if(!v||!v.isConnected)return;if(document.hidden)v.pause();else v.play().catch(()=>{})});
 // 最初の再生が端末に止められたときは、触った瞬間にもう一度試す
 document.addEventListener('pointerdown',()=>{if(v&&v.isConnected&&v.paused)v.play().catch(()=>{})},{passive:true});
})();
