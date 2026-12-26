// ==== 試練の塔：階を登るほど強い守護神に挑む。初回クリアでチケット、再挑戦は欠片 ====
// 対戦そのものは通常対戦。守護神側にハンデ（神力・ゲージ・神殿・体力）が付く。
(function(){
const FLOORS=[
 {name:'門番',    note:'まずはここから',            hp:0, mp:0, gauge:0, shrine:0, tk:1},
 {name:'見習い巫女',note:'神力が少し多い',          hp:0, mp:1, gauge:0, shrine:0, tk:1},
 {name:'山の番人', note:'体力が高い',                hp:3, mp:0, gauge:0, shrine:0, tk:1},
 {name:'川の守り手',note:'進化ゲージが溜まっている', hp:0, mp:0, gauge:2, shrine:0, tk:2},
 {name:'炎の試練', note:'神殿が1枚多い',             hp:0, mp:0, gauge:0, shrine:1, tk:2},
 {name:'嵐の巫女', note:'神力と体力が高い',          hp:3, mp:1, gauge:0, shrine:0, tk:2},
 {name:'森の長老', note:'ゲージ満タンで始まる',      hp:0, mp:0, gauge:3, shrine:0, tk:3},
 {name:'影の刺客', note:'神殿が多く、神力も多い',    hp:0, mp:1, gauge:0, shrine:1, tk:3},
 {name:'雷の神官', note:'すべてが強い',              hp:4, mp:1, gauge:2, shrine:0, tk:3},
 {name:'塔の主',   note:'神殿4枚・ゲージ満タン',     hp:4, mp:1, gauge:3, shrine:1, tk:5},
];
const cleared=()=>save.tower||0;
window.towerMenu=function(){
 tag.textContent='';let cl=cleared();
 app.innerHTML='<div class="scene"><div class="sc-bg dim"></div><div class="sc-frame"></div>'
 +'<header class="sc-head"><button class="btn-back" onclick="home()">‹ ホーム</button><b>試練の塔</b><span></span></header>'
 +'<p style="text-align:center;color:#e8dcc0;margin:10px 16px 4px">守護神を倒して塔を登ろう。初回クリアでパックチケット、再挑戦の勝利は神の欠片+2。</p>'
 +'<div style="max-width:520px;margin:8px auto;padding:0 14px 24px;display:flex;flex-direction:column;gap:8px">'
 +FLOORS.map((f,i)=>{
   let open=i<=cl,done=i<cl;
   return '<button '+(open?'onclick="towerPick('+i+')"':'disabled')
    +' style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:13px 16px;border-radius:12px;'
    +'border:1px solid '+(done?'#8a7a3a':open?'#e8c060':'#444')+';background:rgba(10,10,24,.72);color:'+(open?'#fff3d6':'#777')+';text-align:left">'
    +'<span><b>'+(i+1)+'階　'+f.name+'</b><br><small style="opacity:.8">'+(open?f.note:i===cl+1?'前の階をクリアすると開く':'')+'</small></span>'
    +'<span>'+(done?'✓ クリア':open?'挑戦 ›':IC_LOCK)+'</span></button>'}).join('')
 +'</div></div>';
};
window.towerPick=function(i){
 window.__towerFloor=i;
 home();chooseGod();
 let head=document.querySelector('#choose .ch-in h2');
 if(head)head.textContent=(i+1)+'階「'+FLOORS[i].name+'」に挑む主神を選ぶ';
};
// 対戦開始時に守護神へハンデを付ける
{const st=start;start=function(){
 let r=st.apply(this,arguments);
 try{
  if(window.__towerFloor!=null&&typeof c!=='undefined'&&c){
   let f=FLOORS[window.__towerFloor],h=heroOf(c);
   if(f.mp)c.max+=f.mp;
   if(f.gauge)c.gauge=Math.min(3,f.gauge);
   if(f.hp&&h){h.hp+=f.hp;h.max+=f.hp}
   if(f.shrine&&c.deck.length)c.shrines.push(c.deck.pop());
   latest='試練の塔 '+(window.__towerFloor+1)+'階「'+f.name+'」との対戦！（'+f.note+'）';
   render();
  }
 }catch(e){}
 return r}}
// 勝敗で塔の進行と報酬
{const gr=grantReward;grantReward=function(won){
 let r=gr.apply(this,arguments);
 if(window.__towerFloor!=null&&r&&!r.story){
  let i=window.__towerFloor,f=FLOORS[i];window.__towerFloor=null;
  if(won){
   if(i>=cleared()){save.tower=i+1;save.tickets=(save.tickets||0)+f.tk;
    r.towerMsg='試練の塔 '+(i+1)+'階クリア！ パックチケット +'+f.tk}
   else{save.shards=(save.shards||0)+2;
    r.towerMsg='試練の塔 '+(i+1)+'階 再突破！ 神の欠片 +2'}
   persist();
  }
 }
 return r}}
{const rs=resultScreen;resultScreen=function(){
 let r=rs.apply(this,arguments);
 try{
  let box=document.querySelector('.rs-reward');
  if(box&&lastReward&&lastReward.towerMsg)
   box.insertAdjacentHTML('beforeend','<span class="rw" style="color:#ffe9a8">'+CROWN+lastReward.towerMsg+'</span>');
  let acts=document.querySelector('.res-actions');
  if(acts&&lastReward&&lastReward.towerMsg)
   acts.insertAdjacentHTML('beforeend','<button class="btn-navy" onclick="towerMenu()">試練の塔へ</button>');
 }catch(e){}
 return r}}
// ホームに塔の入口を追加
{const hm=home;home=function(){
 let r=hm.apply(this,arguments);
 try{
  let subs=document.querySelector('.h4-subs');
  if(subs&&!document.querySelector('.h4-tower')){
   let b=document.createElement('button');
   b.className='h4-tower';b.onclick=()=>towerMenu();
   b.innerHTML='<span>試練の塔'+(cleared()?'（'+cleared()+'階クリア）':'')+'</span>';
   subs.appendChild(b);
  }
 }catch(e){}
 return r}}
})();
