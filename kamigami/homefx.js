// ホーム画面：集合絵をゆっくり動かし、光の粒を漂わせる
(function(){
 const style=document.createElement('style');
 style.textContent=`
 @keyframes h4breath{0%{transform:scale(1.06) translate(0,0)}
  50%{transform:scale(1.13) translate(-1.2%,-1.6%)}
  100%{transform:scale(1.06) translate(0,0)}}
 .h4-art{animation:h4breath 26s ease-in-out infinite;will-change:transform}
 @keyframes h4mote{0%{transform:translateY(12px);opacity:0}
  18%{opacity:.85}82%{opacity:.5}
  100%{transform:translateY(-46vh) translateX(14px);opacity:0}}
 .h4-mote{position:absolute;border-radius:50%;pointer-events:none;z-index:1;
  background:radial-gradient(circle,#fff6d8 0,#ffd76a88 45%,transparent 70%);
  animation:h4mote linear infinite}
 @media (prefers-reduced-motion:reduce){.h4-art{animation:none}.h4-mote{display:none}}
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
 new MutationObserver(add).observe(document.body,{childList:true,subtree:true});
 add();
})();

// ホーム集合絵：キャラクターが動くループ動画に差し替え（静止画はポスター）
(function(){
 function swap(){
  let img=document.getElementById('h4art');
  if(!img||img.dataset.vid)return;
  img.dataset.vid=1;
  let v=document.createElement('video');
  v.src='art/home-hero-idle.mp4?v=1';
  v.poster='art/home-hero-sq.webp';
  v.autoplay=true;v.loop=true;v.muted=true;v.playsInline=true;
  v.setAttribute('playsinline','');v.setAttribute('muted','');
  v.className=img.className;v.id='h4art';
  v.style.animation='none';
  img.replaceWith(v);
  v.play().catch(()=>{});
 }
 new MutationObserver(swap).observe(document.body,{childList:true,subtree:true});
 swap();
})();
