// ==== 神々の気まぐれ（隠し仕様）====
// 連勝・日替わり・天井・黄金パック・図鑑の節目・対戦の気まぐれ。
// 既存の関数を包むだけで、ルール・数値・セーブ形式（save.__s を追加）は壊さない。
(function(){
const S=()=>{save.__s=save.__s||{};let s=save.__s;
 s.streak=s.streak||0;s.lose=s.lose||0;s.dry=s.dry||0;s.mile=s.mile||{};return s};
let queue=[];
function toast(html,ms,slim){
 let d=document.createElement('div');
 d.innerHTML=html;
 d.style.cssText='position:fixed;left:50%;top:16%;transform:translateX(-50%);z-index:9999;'
  +'background:linear-gradient(160deg,rgba(40,30,8,.94),rgba(16,12,4,.94));color:#ffe9a8;'
  +'border:1px solid #e8c060;border-radius:14px;padding:14px 22px;text-align:center;'
  +'font-weight:700;box-shadow:0 8px 32px rgba(0,0,0,.55);pointer-events:none;width:max-content;max-width:86vw;box-sizing:border-box';
 // 細い帯：盤面のカードに重ならないよう、いちばん上に短く出す
 if(slim)d.style.cssText+=';top:max(5px,env(safe-area-inset-top));padding:7px 18px;font-size:14px;line-height:1.4;border-radius:999px;white-space:nowrap';
 document.body.appendChild(d);
 d.animate([{opacity:0,transform:'translateX(-50%) translateY(-14px) scale(.94)'},
            {opacity:1,transform:'translateX(-50%) scale(1)'}],{duration:380,easing:'cubic-bezier(.2,.8,.3,1.2)'});
 setTimeout(()=>{d.animate([{opacity:1},{opacity:0}],{duration:500}).finished.then(()=>d.remove())},ms||3400);
}
const bonusLine=t=>'<span class="rw" style="color:#ffe9a8">'+CROWN+t+'</span>';

// ---- 対戦報酬：連勝・雪辱・今日の初勝利 ----
{const gr=grantReward;grantReward=function(won){
 let r=gr.apply(this,arguments);
 if(!r||r.story)return r;
 let s=S(),msgs=[];
 if(won){
  if(s.lose>=3){save.shards=(save.shards||0)+3;msgs.push('雪辱の勝利！ 神の欠片 +3')}
  s.lose=0;s.streak++;
  let today=new Date().toDateString();
  if(s.lastWinDay!==today){s.lastWinDay=today;save.tickets=(save.tickets||0)+1;
   msgs.push('今日の初勝利！ パックチケット +1')}
  let m={3:1,5:2,7:3,10:5,15:8}[s.streak];
  if(m){save.tickets=(save.tickets||0)+m;
   msgs.push(s.streak+'連勝！ パックチケット +'+m)}
 }else{s.streak=0;s.lose++}
 if(msgs.length){queue.push(...msgs);persist()}
 return r}}
{const rs=resultScreen;resultScreen=function(){
 let r=rs.apply(this,arguments);
 if(queue.length){let box=document.querySelector('.rs-reward');
  if(box)box.insertAdjacentHTML('beforeend',queue.map(bonusLine).join(''));
  queue=[]}
 return r}}

// ---- パック：黄金パック（3%）と天井（Rなし7パックで次はR確定）----
let golden=false;
{const rp=rollPack;rollPack=function(){
 let out=rp.apply(this,arguments),s=S();
 const isHero=x=>typeof x[0]==='number'&&SET_ALL.heroes.includes(x[0]);
 const hasR=out.some(x=>isHero(x)?(x[1]==='R'||x[1]==='SR'):cardRarity(x[0])==='R');
 const upgrade=()=>{let pool=[...SET_ALL.allies,...SET_ALL.spells].filter(k=>cardRarity(k)==='R');
  if(!pool.length)return;
  let i=out.findIndex(x=>!isHero(x)&&cardRarity(x[0])!=='R');
  if(i<0)i=out.findIndex(x=>!isHero(x));
  if(i>=0){let k=pool[Math.floor(Math.random()*pool.length)];out[i]=[k,'R']}};
 golden=Math.random()<0.03;
 if(golden){
  let h=out.find(isHero);
  if(h&&h[1]==='N')h[1]='R';
  if(!out.some(x=>!isHero(x)&&cardRarity(x[0])==='R'))upgrade();
 }
 if(!hasR&&!golden){
  s.dry++;
  if(s.dry>=7){upgrade();s.dry=0;queue.push('神託が届いた… レア確定！')}
 }else s.dry=0;
 persist();
 return out}}
{const pr=packResult;packResult=function(){
 let r=pr.apply(this,arguments);
 if(golden){golden=false;
  let head=document.querySelector('.revealscreen .sc-head b');
  if(head)head.innerHTML='<span style="color:#ffe9a8">✦ 黄金のパックだった！ ✦</span>';
  toast('✦ 黄金のパック ✦<br><small>神々の気まぐれで、中身が豪華になっていた</small>')}
 if(queue.length){toast(queue.map(t=>'✦ '+t).join('<br>'));queue=[]}
 checkMile();
 return r}}

// ---- 図鑑の節目 ----
function checkMile(){
 let s=S(),msgs=[];
 let forms=HERO_IDS.reduce((a,i)=>a+['N','R','SR'].filter(f=>ownForm(i,f)).length,0);
 let kinds=new Set(save.cards.map(x=>x[0])).size;
 [[forms,5,'主神の形態 5種集めた！',1],[forms,10,'主神の形態 10種集めた！',2],
  [forms,15,'主神の形態 全15種コンプリート！',5],
  [kinds,30,'図鑑 30種到達！',1],[kinds,45,'図鑑 45種到達！',2],[kinds,60,'図鑑 60種到達！',3]
 ].forEach(([v,th,label,tk])=>{
  let key=label;
  if(v>=th&&!s.mile[key]){s.mile[key]=1;save.tickets=(save.tickets||0)+tk;
   msgs.push(label+' パックチケット +'+tk)}});
 if(msgs.length){persist();toast(msgs.map(t=>'✦ '+t).join('<br>'),4200)}
}

// ---- 対戦の気まぐれ：たまに両者 神力+1 で始まる ----
{const st=start;start=function(){
 let r=st.apply(this,arguments);
 try{
  if(!window.__storyBattle&&!window.__tutorial&&!window.__epBattle
     &&typeof p!=='undefined'&&p&&c&&Math.random()<1/12){
   p.max++;p.mp++;c.max++;
   latest='神の気まぐれ！ 両者とも神力が1多い状態で始まる。';
   render();
   {let n=0,show=()=>{if(typeof introRun!=='undefined'&&(introRun||document.querySelector('.prep,.arena.warming'))&&n++<80){setTimeout(show,200);return}if(document.querySelector('.arena.duel'))toast('✦ 神の気まぐれ　両者とも神力+1',2400,true)};setTimeout(show,300)}   // 開幕演出が終わってから出す
  }
 }catch(e){}
 return r}}
})();
