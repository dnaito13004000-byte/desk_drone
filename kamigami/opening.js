// オープニング（ローディング）画面 A:神殿の扉 / B:五柱の紋章 ?op=a|b で切替、タップでスキップ
(function(){
 const q=new URLSearchParams(location.search).get('op');
 const mode=q==='b'?'b':'a';
 const gods=[['雷','#9fd4ff','ライガ'],['炎','#ff6a2a','カグラ'],['水','#3fd6ff','ハヤテ'],['森','#4fd46a','コダマ'],['闇','#b46bff','オボロ']];
 const ov=document.createElement('div');
 ov.id='openingOv';
 ov.style.cssText='position:fixed;inset:0;z-index:999;background:#07060d;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden;transition:opacity .6s';
 if(mode==='a'){
  ov.innerHTML=`
   <div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 55%,#ffe9a8 0,#b8862a 35%,#07060d 75%);opacity:.25" id="opGlow"></div>
   <div style="position:relative;width:min(92vw,430px);aspect-ratio:4/5;overflow:hidden;border-radius:14px">
     <img src="art/opening_door.webp?v=1" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;clip-path:inset(0 50% 0 0);transition:transform 1.6s cubic-bezier(.6,0,.3,1)" id="opL">
     <img src="art/opening_door.webp?v=1" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;clip-path:inset(0 0 0 50%);transition:transform 1.6s cubic-bezier(.6,0,.3,1)" id="opR">
   </div>
   <div id="opTitle" style="margin-top:22px;color:#f5d98a;font:800 34px serif;letter-spacing:.35em;text-indent:.35em;opacity:0;transition:opacity .8s;text-shadow:0 0 24px #b8862a">神々の一手</div>
   <div style="margin-top:10px;color:#9a8f6a;font:600 12px sans-serif;letter-spacing:.3em">読み込み中…</div>`;
 }else{
  ov.innerHTML=`
   <div style="display:flex;gap:14px" id="opEmblems">
    ${gods.map(g=>`<div class="opEm" style="width:56px;height:56px;border-radius:50%;border:2px solid #3a3450;display:flex;align-items:center;justify-content:center;color:#4a4460;font:800 22px serif;transition:all .5s" data-c="${g[1]}">${g[0]}</div>`).join('')}
   </div>
   <div id="opTitle" style="margin-top:30px;color:#f5d98a;font:800 34px serif;letter-spacing:.35em;text-indent:.35em;opacity:0;transition:opacity .8s;text-shadow:0 0 24px #b8862a">神々の一手</div>
   <div style="margin-top:10px;color:#9a8f6a;font:600 12px sans-serif;letter-spacing:.3em">読み込み中…</div>`;
 }
 document.body.appendChild(ov);
 let done=false;
 function finish(){
  if(done)return;done=true;
  let t=document.getElementById('opTitle');if(t)t.style.opacity=1;
  setTimeout(()=>{ov.style.opacity=0;setTimeout(()=>ov.remove(),650)},mode==='a'?900:700);
 }
 ov.addEventListener('click',finish);
 const started=Date.now();
 if(mode==='a'){
  setTimeout(()=>{
   document.getElementById('opL').style.transform='translateX(-46%)';
   document.getElementById('opR').style.transform='translateX(46%)';
   document.getElementById('opGlow').style.opacity=1;
  },500);
 }else{
  gods.forEach((g,i)=>setTimeout(()=>{
   let el=document.querySelectorAll('.opEm')[i];if(!el)return;
   el.style.borderColor=g[1];el.style.color=g[1];
   el.style.boxShadow='0 0 22px 4px '+g[1]+'88';el.style.transform='scale(1.12)';
  },350+i*380));
 }
 function ready(){
  let wait=Math.max(0,(mode==='a'?2300:2600)-(Date.now()-started));
  setTimeout(finish,wait);
 }
 if(document.readyState==='complete')ready();
 else addEventListener('load',ready);
 setTimeout(finish,6000);
})();
