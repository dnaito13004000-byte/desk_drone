// ==== チュートリアル：案内役ゼウスが1手ずつ教える練習バトル。新規セーブでは最初に自動で始まる ====
// 進め方：各ステップの「説明」を出し、wait があればその操作が済むまで待つ（なければ「次へ」）。
// 練習バトル：自分＝幼神ライガ（2ターン目の状態から）、相手＝幼神コダマ＋岩神ガンザ（体力2）、相手の神殿は2枚。
// 光らせる場所は「いま押すべき1か所」を毎回計算する（カードの拡大が開いていればその中のボタン、など）
const zoomKey=()=>{let z=document.querySelector('.handzoom:not(.confirm):not(.breach):not(.unitzoom)');return z&&sel>=0?p.hand[sel]:null};
function playTarget(k,then,btn){let zk=zoomKey();if(zk===k)return btn||'.handzoom .hz-btn.gold';if(!zk&&sel>=0&&p.hand[sel]===k&&document.querySelector('.v2act [data-a=use]'))return btn?btn.replace('.handzoom','.v2act'):'.v2act [data-a=use]';if(zk||document.querySelector('.handzoom.unitzoom,.gdetail'))return '.handzoom [data-a=close],.gdetail .gd-close';if(skillMode&&skillMode.spell===k&&then)return then();return handSel(k)}
function attackTargetFor(getU){if(document.querySelector('.handzoom.breach [data-a=ok]'))return '.handzoom.breach [data-a=ok]';if(busy)return null;if(document.querySelector('.handzoom.unitzoom'))return '.handzoom [data-a=atk]:not([disabled]),.handzoom [data-a=close]';let u=getU();if(!u)return null;if(attacker===u.uid)return c.shrines.length?'#shrine'+c.id:'#u'+heroOf(c).uid;if(attacker>=0||attackMode)return '#u'+u.uid;if(typeof v2sel!=='undefined'&&v2sel===u.uid)return '.v2act .v2a.atk';return '#u'+u.uid}
const myHero=()=>heroOf(p),myGanza=()=>p.units.find(u=>u.id===6);
async function autoAttack(u){document.querySelectorAll('.handzoom').forEach(x=>x.remove());if(!u)return;attackMode=false;attacker=u.uid;u.used=false;await target(c.shrines.length?0:heroOf(c).uid)}
const TUT_STEPS=[
 {say:'やっほー、『神々の一手』へようこそ！　ぼくはゼウス、相棒に戦い方を教えるね。<br>攻撃できるのは、相手の<b>しもべ</b>と、中央の<b>神殿</b>だけ。神殿をすべて割ると<b>最終決戦</b>。相手のしもべも全滅させたら主神を攻撃できて、体力を0にしたら勝ちだよ。実際に勝つところまで一緒にやってみよう！'},
 {hl:()=>'#u'+myHero().uid,say:'これが相棒の<b>主神・幼神ライガ</b>だよ。主神は手札から出すんじゃなくて、<b>試合のはじめから場の後方に召喚されてる</b>んだ。相手の主神（コダマ）も同じなんだ。'},
 {hl:()=>'#shrine'+c.id,say:'場の中央に並ぶのが相手の<b>神殿</b>（伏せたカード）。本番は3枚だけど、練習だから2枚にしてあるよ。神殿が残っている間は、相手の主神を攻撃できないんだ。'},
 {hl:()=>'.manazone.mine',say:'カードを使うには<b>神力</b>がいるよ。いまは4。毎ターン、最大まで回復するんだ。'},
 {hl:()=>playTarget('draw',null,'.handzoom [data-a=charge]'),say:'神力の最大は、手札を<b>神力に置く</b>と増えるよ（1ターンに1枚）。光っている「神託」に<b>指を置いて上へ引き出し</b>、「<b>神力に置く</b>」を押してみて！',wait:()=>p.max>=5,
  auto:async()=>{closeHandZoom();let i=p.hand.indexOf('draw');if(i>=0)await chargeUI(p,i);else{p.max++;p.mp++}render()}},
 {hl:()=>playTarget('g6'),say:'神力が5になったね！　次はしもべを呼ぼう。手札の<b>岩神ガンザ</b>（コスト3）を<b>上へ引き出して</b>「<b>召喚する</b>」！',wait:()=>!!myGanza(),
  auto:async()=>{closeHandZoom();let i=p.hand.indexOf('g6');if(i>=0)await doPlay(p,i)}},
 {hl:()=>'#u'+myGanza().uid,say:'出したばかりのしもべは<b>召喚酔い</b>。このターンは攻撃できなくて、次の自分のターンから戦えるよ。'},
 {hl:()=>playTarget('bolt',()=>unitSel(p,6)),say:'相手のしもべガンザは、次の相手の番に攻撃してくるかもしれない。<br>「<b>招雷</b>」は、味方1体が<b>次に受けるダメージを0</b>にする守りの呪文なんだ。招雷を<b>上へ引き出して</b>使い、自分の<b>ガンザ</b>をタップして守ろう！',wait:()=>{let g=myGanza();return !!g&&!!g.ward},
  auto:async()=>{closeHandZoom();skillMode=null;let i=p.hand.indexOf('bolt'),g=myGanza();if(i>=0&&g)await castSpell(p,i,g);else if(g){g.ward=true;render()}}},
 {hl:()=>attackTargetFor(myHero),say:'次は攻撃だよ。光っている所を順に：<b>ライガ</b> →「<b>攻撃する</b>」→ 相手の<b>神殿</b>。',wait:()=>c.shrines.length<2&&!busy&&!document.querySelector('.handzoom'),
  auto:()=>autoAttack(myHero())},
 {hl:()=>'#u'+myHero().uid,say:'神殿を1枚割ったね！ 割られた神殿のカードは、持ち主がコストなしで使えるんだ（<b>破殿解放</b>）。<br>そしてライガの<b>進化ゲージ</b>がたまりました（攻撃を当てるたびに1増え、3で満タン）。'},
 {hl:()=>document.querySelector('.handzoom.confirm')?'.handzoom [data-a=end]':'.ends button.end',say:'このターンはここまで。「<b>ターン終了</b>」を押してね。',wait:()=>turn===c,
  auto:async()=>{document.querySelectorAll('.handzoom').forEach(x=>x.remove());if(turn===p&&!busy)enemyTurn()}},
 {hl:()=>document.querySelector('.handzoom.ask')?'.handzoom.ask .hz-btn':document.querySelector('.handzoom.breach')?'.handzoom.breach .hz-btn.gold:not([disabled]),.handzoom.breach [data-a=hand],.handzoom.breach .hz-btn.tgt':null,say:'相手の番だよ……。相手のガンザが攻撃してきても、招雷で守ったガンザはダメージ0。<b>反撃</b>で倒せるよ！<br>神殿を割られたら、出てきたカードを「使う」か「手札に加える」か選べるからね。',wait:()=>turn===p&&!busy&&!document.querySelector('.handzoom'),noNext:true},
 {hl:()=>'button[onclick="ascendUI(p)"]',say:'相棒の番だよ。神力が回復したね。<br>進化ゲージが満タンだから、神力3で<b>主神を進化</b>できるよ。光っている「<b>進化</b>」を押してみて！',wait:()=>p.stage>=1&&!busy,
  auto:async()=>{document.querySelectorAll('.handzoom').forEach(x=>x.remove());p.gauge=Math.max(p.gauge,ASCEND.evolve.gauge);p.mp=Math.max(p.mp,ASCEND.evolve.cost);await ascendUI(p)}},
 {enter:()=>{let h=heroOf(c),me=heroOf(p);if(h&&me)h.hp=Math.min(h.hp,Math.max(1,atkOf(me)));render()},hl:()=>'#u'+myHero().uid,say:'わぁ、ライガが<b>解放形態</b>に進化した！ 攻撃力と体力が上がって、スキルも強くなるんだ。<br>さらに神殿が割られたあとなら、もう一段階「<b>覚醒</b>」もできるよ。'},
 {hl:()=>attackTargetFor(myGanza),say:'召喚酔いが解けたガンザで攻撃だよ。<b>ガンザ</b> →「<b>攻撃する</b>」→ 相手の<b>神殿</b>。これが最後の神殿！',wait:()=>c.shrines.length===0&&!busy&&!document.querySelector('.handzoom'),
  auto:()=>autoAttack(myGanza())},
 {enter:()=>{mates(c).forEach(u=>u.hp=0);c.units=c.units.filter(u=>u.hero||u.hp>0);render()},hl:()=>'#u'+heroOf(c).uid,say:'相手の神殿がぜんぶ割れたよ。<b>最終決戦</b>だ！<br>神殿がなくなって、しもべもいない側は、主神が攻撃の対象になるんだ。主神の体力が0になったら負けだよ。'},
 {hl:()=>attackTargetFor(myHero),say:'進化したライガで、相手の<b>主神コダマ</b>にとどめの一撃だ！<br>ライガ →「攻撃する」→ 相手のコダマ。',wait:()=>ending==='勝利',
  auto:()=>autoAttack(myHero())}
];
let TUT=null;
function handSel(k){let i=p.hand.indexOf(k);return i<0?null:'.handrail button:nth-of-type('+(i+1)+')'}
function unitSel(f,id){let u=f.units.find(x=>x.id===id);return u?'#u'+u.uid:null}
function tutorialStart(){if(typeof start!=='function')return;TUT_STEPS.forEach(x=>delete x._done);window.__tutorial=true;let ni=window.__noIntro;window.__noIntro=true;
 window.__storyFoe={id:5,stage:0,shrines:2,deck:['seed','seed','seed','seed','seed','seed','seed','seed']};
 start(2);window.__noIntro=ni;
 // 練習用に場を整える（2ターン目の状態。自分の主神はもう攻撃でき、進化ゲージは2/3）
 p.turns=2;round=2;p.max=p.mp=4;p.charged=false;p.hand=['draw','g6','bolt'];p.gauge=2;c.shrines=['seed','seed'];c.hand=['seed'];
 let g=mk(c,6);g.hp=2;g.bornTurn=-5;c.units.push(g);c.turns=1;render();
 TUT={i:0,el:null,ring:null,timer:null,allow:null};tutGuardOn();tutDraw();TUT.timer=setInterval(tutTick,150)}
function tutDraw(){if(TUT){TUT.t=0;TUT.askHtml=null}let s=TUT_STEPS[TUT.i];if(s.enter&&!s._done){s._done=1;try{s.enter()}catch(e){}}if(!TUT.el){TUT.el=document.createElement('div');TUT.el.className='tut-box';document.body.appendChild(TUT.el);TUT.ring=document.createElement('div');TUT.ring.className='tut-ring';document.body.appendChild(TUT.ring)}
  TUT.el.innerHTML='<img src="story/portraits/zeus-icon.webp" alt="" onerror="this.remove()"><div class="tut-txt"><b>ゼウス</b><p>'+s.say+'</p><div class="tut-acts"><small>'+(TUT.i+1)+' / '+TUT_STEPS.length+'</small>'
 +(s.wait?(s.noNext?'':'<em>光っている所を操作してね</em>')+(s.auto?'<button class="tut-help" onclick="tutAuto()" hidden>うまくいかない？ 代わりにやる</button>':''):'<button class="tut-next" onclick="tutNext()">'+(s.last?'はじめる':'次へ')+'</button>')+'<button class="tut-skip" onclick="if(this.dataset.ok){tutEnd(true)}else{this.dataset.ok=1;this.textContent=\'もう一度押すとスキップ\'}">スキップ</button></div></div>';tutRing()}
function tutRing(){if(!TUT)return;let s=TUT_STEPS[TUT.i],sel=s.hl&&s.hl(),el=sel&&[...document.querySelectorAll(sel)].find(e=>e.getClientRects().length);
 document.querySelectorAll('.tut-glow').forEach(e=>{if(e!==el)e.classList.remove('tut-glow')});TUT.allow=s.wait?el:null;if(el&&s.wait)el.classList.add('tut-glow');if(!el||!el.getClientRects().length){TUT.ring.style.display='none';tutPos(s,null);return}
 let r=el.getBoundingClientRect();TUT.ring.classList.toggle('below',r.top<90);TUT.ring.classList.toggle('info',!s.wait);Object.assign(TUT.ring.style,{display:'block',left:(r.left-6)+'px',top:(r.top-6)+'px',width:(r.width+12)+'px',height:(r.height+12)+'px'});
 // 説明の箱が光らせた場所に重ならないよう、上か下に寄せる
 let mid=(r.top+r.bottom)/2;tutPos(s,mid)}
// 手順の途中で「選ぶ画面」が出ているあいだは、案内をそれに合わせる（前の手順の文のままだと戸惑うため）
function tutAskSay(s){let q=TUT.el&&TUT.el.querySelector('.tut-txt p');if(!q)return;let ask=document.querySelector('.handzoom.ask'),on=!!ask&&!(TUT.allow&&ask.contains(TUT.allow));
 if(on&&TUT.askHtml==null){TUT.askHtml=q.innerHTML;q.innerHTML='<b>効果</b>の相手を選ぼう。どれを選んでも大丈夫だよ';let t=TUT.el.querySelector('.tut-acts em');if(t)t.style.visibility='hidden'}
 else if(!on&&TUT.askHtml!=null){q.innerHTML=TUT.askHtml;TUT.askHtml=null;let t=TUT.el.querySelector('.tut-acts em');if(t)t.style.visibility=''}}
function tutTick(){if(!TUT)return;if(ending){tutEnd(false);return}let s=TUT_STEPS[TUT.i];tutRing();tutAskSay(s);TUT.t=(TUT.t||0)+1;if(TUT.t>45){let hb=TUT.el.querySelector('.tut-help');if(hb)hb.hidden=false}if(s.wait&&s.wait())tutNext()}
function tutNext(){if(!TUT)return;let s=TUT_STEPS[TUT.i];if(s.last){tutEnd(false);return}TUT.i++;
 // 先回りして済んでいる操作は飛ばす
 while(TUT_STEPS[TUT.i]&&TUT_STEPS[TUT.i].wait&&!TUT_STEPS[TUT.i].noNext&&TUT_STEPS[TUT.i].wait())TUT.i++;if(TUT.i>=TUT_STEPS.length){TUT.i=TUT_STEPS.length-1;tutEnd(false);return}/* 最後の手順まで終わったら、そのまま誘導を閉じる */tutDraw()}
async function tutAuto(){if(!TUT||busy)return;let i0=TUT.i,s=TUT_STEPS[i0];if(!s.auto)return;try{busy=false;await s.auto()}catch(e){console.warn(e)}busy=false;render();if(!TUT||TUT.i!==i0)return;if(s.wait&&s.wait())tutNext();else{TUT.i++;tutDraw()}}
function tutEnd(skip){if(!TUT)return;clearInterval(TUT.timer);tutGuardOff();document.querySelectorAll('.tut-glow').forEach(e=>e.classList.remove('tut-glow'));TUT.el&&TUT.el.remove();TUT.ring&&TUT.ring.remove();TUT=null;save.tutorialDone=true;persist();
 if(skip&&!ending){latest='チュートリアルをスキップしました。このまま練習バトルを続けられます。';render()}}
function tutorialResult(){let won=ending==='勝利';if(TUT)tutEnd(false);save.tutorialDone=true;persist();tag.textContent='';
 app.innerHTML='<div class="scene resultscreen '+(won?'win':'lose')+'"><div class="sc-bg dim"></div><div class="sc-frame"></div><div class="rs-in"><p class="rs-sub">チュートリアル</p><h2 class="rs-title">'+(won?'勝利！':'おつかれさま')+'</h2>'
 +'<p class="rs-why">'+(won?'チュートリアル完了！ 神力・召喚・呪文・神殿・破殿解放・進化・最終決戦、これで基本はばっちりだよ、相棒！':'練習バトルはここまで。基本の流れ、つかめたかな？')+'<br>次は「対戦する」で本番、「ストーリー」で神々との物語へ。</p>'
 +'<div class="rs-actions"><button class="btn-gold-s" onclick="window.__tutorial=false;ending=\'\';home()">ホームへ</button><button class="btn-navy" onclick="ending=\'\';tutorialStart()">もう一度</button></div></div></div>'}
function tutPos(s,mid){let p0=s.pos||(s.top?'low':mid==null?'top':mid<innerHeight*0.5?'low':'top');TUT.el.classList.toggle('low',p0==='low');TUT.el.classList.toggle('mid',p0==='mid')}

// ---- 指示以外は押せないようにする（説明の箱のボタンと、光っている所だけ反応） ----
function tutGuard(e){if(!TUT)return;let t=e.target;if(t.closest&&t.closest('.tut-box'))return;if(t.closest&&t.closest('.cm-splash'))return;if(t.closest&&t.closest('.handzoom.breach'))return;if(t.closest&&t.closest('.handzoom.ask'))return;if(t.closest&&t.closest('.tapview')){let b=t.closest('button');if(!b)return;let st2=TUT_STEPS[TUT.i],sel2=st2&&st2.hl&&st2.hl(),a2=sel2&&[...document.querySelectorAll(sel2)].find(x=>x.getClientRects().length);if(/閉じる|くわしく/.test(b.textContent))return;if(a2&&b.textContent.trim()===a2.textContent.trim())return;}
 let st=TUT_STEPS[TUT.i],sel=st&&st.wait&&st.hl&&st.hl(),a=sel&&[...document.querySelectorAll(sel)].find(x=>x.getClientRects().length);if(a&&(a===t||a.contains(t)))return;
 e.preventDefault();e.stopPropagation();if(e.type==='click'){TUT.el&&TUT.el.classList.remove('nudge');void (TUT.el&&TUT.el.offsetWidth);TUT.el&&TUT.el.classList.add('nudge')}}
const TUT_EVENTS=['click','pointerdown','pointerup','mousedown','mouseup','touchstart','touchend','dragstart','dblclick','contextmenu'];
function tutGuardOn(){TUT_EVENTS.forEach(ev=>document.addEventListener(ev,tutGuard,{capture:true,passive:false}))}
function tutGuardOff(){TUT_EVENTS.forEach(ev=>document.removeEventListener(ev,tutGuard,{capture:true}))}

// 2026-11-29：主神はしもべを全滅させないと攻撃できないので、練習では相手のガンザが守られた味方ガンザに攻撃して、反撃で倒れる流れにする
{const aa=aiAttack;aiAttack=async function(f){if(window.__tutorial&&TUT&&f===c){let g=mates(c).find(u=>u.id===6&&!u.used&&!sickOf(c,u)),m=myGanza();if(g&&m&&m.ward&&!ending){await strike(c,g,p,m);render()}}return aa.apply(this,arguments)}}
