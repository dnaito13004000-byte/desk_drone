// ==== ライバル対戦：物語の仲間たちが相手。登場の演出・対戦中のセリフ・戦績 ====
// 使う札とAIは通常対戦と同じ。勝つと相手が本気になる（第2戦＝進化ゲージ2から、第3戦＝進化した姿から）。
// 記録は save.rival に足すだけ：{流:{w:勝ち,l:負け,lv:突破した段}}
(function(){
const RV=window.RIVALS={
 aoi:{name:'榊原 葵',id:5,art:'art/rv-aoi.webp',c:'#7fce8a',sub:'森を守る人',style:'神力を増やして、大きな神を育てる',
  l:{start:['ゆっくり育てるから、待っててね。','この子たちと一緒に、がんばるね！'],broken:['あっ…！ 根はまだ、残ってるよ。','だいじょうぶ、また芽は出るから。'],hit:['神殿、いただくね。','ここまで伸びてきたよ！'],evolve:['見て、樹が目を覚ましたよ！'],awaken:['森ぜんぶが、力を貸してくれる！'],my:['わあ、きれい…！ でも負けないよ。'],low:['まだ枯れてないよ…！'],kill:['ごめんね、土に還ってね。'],win:['ふふ、大きく育ったでしょ？ またやろうね。'],lose:['負けちゃった。でも、いい勝負だったね！']}},
 takeru:{name:'火渡 猛',id:0,art:'art/rv-takeru.webp',c:'#ff8a55',sub:'鍛冶場の猛',style:'とにかく殴る。連続攻撃で一気に決める',
  l:{start:['小細工はいらねえ。正面から来い！','鍛えた拳、見せてやる。'],broken:['やるじゃねえか…！','へっ、熱くなってきた！'],hit:['まず一枚！','そんな壁じゃ止まらねえぞ！'],evolve:['炉に火が入ったぜ！'],awaken:['これが俺の全力だ！ 受けてみろ！'],my:['おお、いい火だ。燃えてきた！'],low:['まだだ、まだ折れてねえ！'],kill:['どけ！'],win:['いい打ち込みだった。また鍛えてこい。'],lose:['…完敗だ。お前、強えな。']}},
 nagare:{name:'早瀬 流',id:3,art:'art/rv-nagare.webp',c:'#6fc3ff',sub:'退屈な天才',style:'動きを封じて、すり抜けて主神を討つ',
  l:{start:['…退屈させないでよ。','三手先まで、もう見えてる。'],broken:['ふうん。そこに来るんだ。','…今のは、読んでなかった。'],hit:['はい、一枚。','隙だらけ。'],evolve:['風、変わったよ。気づいた？'],awaken:['ここから先は、追いつけない。'],my:['へえ…ちょっと面白くなった。'],low:['…嘘。計算が、合わない。'],kill:['邪魔。'],win:['まあまあ楽しめた。次はもっと速く来て。'],lose:['負け…か。ねえ、もう一回やろう。今すぐ。']}},
 saku:{name:'影宮 朔',id:10,art:'art/rv-saku.webp',c:'#c79bff',sub:'紫の転校生',style:'倒れたしもべまで使う。墓地が力になる',
  l:{start:['今宵の月は、君に微笑むかな。','さあ、影の中へどうぞ。'],broken:['おや…月が欠けたね。','構わないよ。闇は深いほどいい。'],hit:['ひとつ、いただいたよ。','影が、そこまで伸びていたのさ。'],evolve:['魔紋がほどける…美しいだろう？'],awaken:['夜明けは、もう来ない。'],my:['眩しいね。影が濃くなる。'],low:['ふふ…追い詰められるのも悪くない。'],kill:['おやすみ。'],win:['いい夢だったかい？ また夜に会おう。'],lose:['参ったな。君の光には、勝てなかった。']}},
 yuma:{name:'悠真',id:2,art:'art/rv-yuma.webp',c:'#ffd76a',sub:'もう一人の自分',style:'シールドで守りを固め、雷神で押し切る',
  l:{start:['ライガ、行くぞ！ 相手は…俺！？','手の内は全部知ってる。お互いにな！'],broken:['くっ…！ まだまだ！','さすが俺。そこを突くよな！'],hit:['よし、通った！','この一手で崩す！'],evolve:['ライガ、力を貸してくれ！'],awaken:['これが、俺たちの一手だ！'],my:['来たな…！ 負けられない！'],low:['ここからが、俺たちの本番だ！'],kill:['ごめん、通らせてもらう！'],win:['勝った！ でも、もう一回やったら分からないな。'],lose:['負けた…！ くそっ、最高に楽しかった！']}}};
const 
// 相手別の強化（自動対戦 各100戦で測って決めた。朔は弱すぎ、流は強すぎたので個別に調整）：st＝はじめの形態, ga＝進化ゲージ, mp＝神力の上乗せ
 UP={nagare:[{},{ga:2},{ga:3}],saku:[{},{mp:1},{st:1,mp:1}],any:[{},{ga:2},{st:1}]},upOf=(k,lv)=>(UP[k]||UP.any)[lv],
 ORDER=['aoi','takeru','nagare','saku','yuma'],BONUS=[3,5,8],LV=['','本気','覚醒'];
const rec=k=>(save.rival&&save.rival[k])||{w:0,l:0,lv:0},locked=k=>k==='yuma'&&!ORDER.slice(0,4).every(x=>rec(x).lv>0);
window.rivalMenu=function(){tag.textContent='';window.__rivalNext=null;window.__towerFloor=null;
 app.innerHTML='<div class="scene pl"><div class="sc-bg dim"></div><header class="sc-head"><button class="btn-back" onclick="home()">‹ ホーム</button><b>ライバル対戦</b><span></span></header>'
 +'<p class="pl-lead">勝つたびに相手が本気になる。3段すべて突破しよう</p><div class="rvl-list">'
 +ORDER.map(k=>{let r=RV[k],s=rec(k),L=locked(k);return '<button class="rvl-card'+(L?' lock':'')+'" style="--rc:'+r.c+'" '+(L?'aria-disabled="true"':'onclick="rivalPick(\''+k+'\')"')+'><img src="'+r.art+'" alt="" loading="lazy" draggable="false"><span class="rvl-in"><small>'+(L?'？？？':r.sub)+'</small><b>'+(L?'まだ見ぬ相手':r.name)+'</b><em>'+(L?'4人に1回ずつ勝つと現れる':GOD_CARDS[r.id].type+'・'+GOD_CARDS[r.id].name+'　'+r.style)+'</em>'
  +'<span class="rvl-foot"><span class="rvl-lv" aria-label="突破 '+s.lv+' / 3">'+[0,1,2].map(i=>'<i class="'+(i<s.lv?'on':'')+'"></i>').join('')+'</span>'+(L?'':'<span>'+s.w+'勝 '+s.l+'敗</span>'+(s.lv<3?'<span class="rvl-next">'+(s.lv?LV[s.lv]+'戦　':'')+SHARD+'+'+BONUS[s.lv]+'</span>':'<span class="rvl-next">制覇</span>'))+'</span></span></button>'}).join('')+'</div></div>'};
window.rivalPick=function(k){window.__rivalNext=k;deckSelect()};
window.rivalInfo=k=>({...RV[k],...rec(k),lvName:LV[Math.min(2,rec(k).lv)]});
function vs(k,go){let r=RV[k],s=rec(k),done=false;
 if(typeof calm==='function'&&calm()||window.__noIntro){go();return}
 let o=document.createElement('div');o.className='rvl-vs';o.style.setProperty('--rc',r.c);o.setAttribute('role','dialog');o.setAttribute('aria-label',r.name+'との対戦（タップで進む）');
 let line=r.l.start[Math.floor(Math.random()*r.l.start.length)];
 o.innerHTML='<div class="vs-art"><img src="'+r.art+'" alt=""></div><div class="vs-txt"><small>'+r.sub+(s.lv?'　―'+LV[Math.min(2,s.lv)]+'―':'')+'</small><b>'+r.name+'</b><p>「'+line+'」</p></div><i class="vs-line"></i><span class="vs-tap">タップで対戦へ</span>';
 document.body.appendChild(o);try{sfx('summon')}catch(e){}
 const end=()=>{if(done)return;done=true;let n=window.__noIntro;go();o.classList.add('out');setTimeout(()=>o.remove(),320)};
 o.addEventListener('click',end);setTimeout(end,3200)}
{const st=start;start=function(id){let k=window.__rivalNext;window.__rivalNext=null;
 if(!k||!RV[k]){window.__rivalKey=null;snapS=null;return st.apply(this,arguments)}
 let mine=window.__myDeckNext,lv=Math.min(2,rec(k).lv),run=()=>{
  window.__myDeckNext=mine;window.__towerFloor=null;window.__rivalKey=k;window.__rivalLv=lv;snapS=null;
  window.__storyFoe={id:RV[k].id,stage:upOf(k,lv).st||0,shrines:SHRINES,deck:standardDeck(RV[k].id)};
  st.call(window,id);let U=upOf(k,lv);if(U.ga)c.gauge=U.ga;if(U.mp)c.max+=U.mp;if(U.ga||U.mp)render()};
 vs(k,run)}}
// ---- セリフ ----
let snapS=null,lastSay=0,sayT=null;
function say(ev,force){let k=window.__rivalKey,r=RV[k];if(!r)return;let L=r.l[ev];if(!L)return;let now=Date.now();if(!force&&now-lastSay<2600)return;lastSay=now;
 document.querySelectorAll('.rvl-say').forEach(x=>x.remove());let o=document.createElement('div');o.className='rvl-say';o.style.setProperty('--rc',r.c);o.setAttribute('role','status');
 o.innerHTML='<img src="'+r.art+'" alt=""><p>'+L[Math.floor(Math.random()*L.length)]+'</p>';document.body.appendChild(o);clearTimeout(sayT);sayT=setTimeout(()=>{o.classList.add('out');setTimeout(()=>o.remove(),300)},2500)}
const S=()=>({f:p,cs:c.shrines.length,ps:p.shrines.length,cst:c.stage,pst:p.stage,pu:p.units.length,ch:(heroOf(c)||{}).hp,low:snapS&&snapS.low});
{const rd=render;render=function(){let r=rd.apply(this,arguments);try{
 if(!window.__rivalKey||window.__NOR||window.__fsBusy||typeof p==='undefined'||!p)return r;
 if(ending){document.querySelectorAll('.rvl-say').forEach(x=>x.remove());return r}
 let w=document.querySelector('.arena.duel .opp .who');if(w)w.textContent=RV[window.__rivalKey].name;
 let a=snapS;if(!a||a.f!==p){snapS=S();return r}let b=S();
 if(b.cst>a.cst)say(b.cst===2?'awaken':'evolve',true);else if(b.cs<a.cs)say('broken',true);else if(b.ps<a.ps)say('hit',true);
 else if(b.pst>a.pst)say('my');else if(!b.low&&!b.cs&&b.ch<=4&&b.ch>0){b.low=true;say('low')}else if(turn===c&&b.pu<a.pu&&Math.random()<.4)say('kill');
 snapS=b}catch(e){console.error(e)}return r}}
// ---- 勝敗の記録（報酬は通常対戦のもの＋段を突破した初回だけ欠片） ----
{const gr=grantReward;grantReward=function(won){let r=gr.apply(this,arguments),k=window.__rivalKey;
 if(!k||window.__fsBusy||window.__NOR||!r||r.story)return r;
 save.rival=save.rival||{};let s=save.rival[k]=Object.assign({w:0,l:0,lv:0},save.rival[k]);
 if(won){s.w++;if(window.__rivalLv===s.lv&&s.lv<3){let n=BONUS[s.lv];s.lv++;save.shards=(save.shards||0)+n;r.rivalMsg=s.lv===3?'三段突破！ 神の欠片 +'+n:'第'+s.lv+'段 突破！ 神の欠片 +'+n}}else s.l++;
 persist();return r}}
{const rs=resultScreen;resultScreen=function(){let r=rs.apply(this,arguments);try{let k=window.__rivalKey,R=RV[k],box=document.querySelector('.resultscreen .rs-in');if(!R||!box||document.querySelector('.rvl-end')||window.__storyBattle||window.__tutorial||window.__epBattle)return r;
 let won=ending==='勝利',L=won?R.l.lose:R.l.win;let why=box.querySelector('.rs-why');
 why.outerHTML='<div class="rvl-end" style="--rc:'+R.c+'"><img src="'+R.art+'" alt=""><p><b>'+R.name+'</b>'+L[0]+'</p></div>';
 if(lastReward&&lastReward.rivalMsg){let q=document.querySelector('.rs-reward');q&&q.insertAdjacentHTML('beforeend','<span class="rw">'+SHARD+lastReward.rivalMsg+'</span>')}
 document.querySelectorAll('.res-actions button').forEach(b=>{if(b.textContent==='もう一度戦う'){let nx=won&&rec(k).lv<3&&window.__rivalLv<rec(k).lv;b.textContent=nx?LV[rec(k).lv]+'の相手に挑む':'もう一度戦う';b.setAttribute('onclick','battleAgain()')}});
 let acts=document.querySelector('.res-actions');acts&&acts.insertAdjacentHTML('beforeend','<button class="btn-navy" onclick="rivalMenu()">ライバルへ</button>')}catch(e){console.error(e)}return r}}
{const h=home;home=function(){window.__rivalKey=null;window.__rivalNext=null;document.querySelectorAll('.rvl-say,.rvl-vs').forEach(x=>x.remove());return h.apply(this,arguments)}}
})();
