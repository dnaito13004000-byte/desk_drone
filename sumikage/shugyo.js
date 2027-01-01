'use strict';
/* ===== 師匠との修行：物語の節目ごとに、ひとつずつ技を覚える =====
   竹林で師匠と向き合い、体で覚える。けがはしない。覚えた稽古は、拠点の「修行」でいつでもやり直せる */
const LES=(()=>{const B={s:'b1',nb:1},X={i:'hero2',x:1},g=()=>TOUCH?'<kbd class="p">守</kbd>':K('F','p');return[
 {at:[0,0],who:'gensai',t:'其ノ一　三つの型',nm:'斬る・守る・遅らせる',
  pre:[['','旅立ちの朝。竹林で、師匠が待っていた。'],['gensai','墨影。行く前に、三つだけ教える。',B],['gensai','斬る。守る。遅らせる。……三つとも、生きて帰るための技だ。'],['hero','はい、師匠。']],
  steps:[{t:'斬る',h:()=>`${HK.a} を続けて三回。<b>三連撃</b>を当てる`,n:3,m:'stand',ev:['k3'],say:'来い。わしに、当ててみよ。',ok:'腰が入っている。よい。'},
   {t:'守る',h:()=>`師匠が斬りかかる。${g()} を押したままにして<b>受ける</b>`,n:3,m:'atk',T:.92,ev:['grd','dfl'],say:'次は、わしが打つ。逃げずに、受けてみよ。',ok:'腕が痛むか。痛むなら、生きている。'},
   {t:'遅らせる',h:()=>`${HK.s} で時を遅くして、${HK.a} で<b>六太刀</b>きざむ。もう一度 ${HK.s} で、まとめて斬れる`,n:1,m:'stand',ev:['iss'],if:v=>v.n>5,no:'六太刀、届いておらぬ。もう一度だ。',say:'最後だ。息を止めろ。世界のほうが、遅くなる。',ok:'……はじめてで、六太刀か。'}],
  post:[['gensai','忘れるな。力で勝つな。間で勝て。'],['hero','間……。'],['gensai','帯がゆるんでいるぞ。迷ったら、締め直せ。'],['','師匠の手が、赤い帯を結び直した。その手は、ひどく冷たかった。']]},
 {at:[0,1],who:'gensai',t:'其ノ二　弾く剣',nm:'弾き・崩し斬り',
  pre:[['','荒れ寺の裏の竹林に、師匠が立っていた。'],['gensai','関を越えたか。……顔に、迷いが出ておるな。',B],['hero','あの……。紅蓮丸は、悪党じゃないって。関守の人が。'],['gensai','負けた者は、みなそう言う。'],['gensai','鬼の金棒は、受けるだけでは腕がもたぬ。今夜は「弾き」を教える。']],
  steps:[{t:'弾く',h:()=>`当たる<b>直前</b>に ${g()}。刃が光ったら、ひと呼吸おいて押す`,n:3,m:'atk',T:.86,ev:['dfl'],say:'当たる寸前まで、待て。こわいと思った、その次の瞬間だ。',ok:'そうだ。その音だ。'},
   {t:'崩し斬り',h:()=>`体勢が崩れた！　${HK.a} の一太刀が<b>崩し斬り</b>になる`,n:1,m:'down',ev:['kuz'],say:'崩れた相手を逃すな。一太刀で、決めろ。',ok:'……よい。'}],
  post:[['gensai','弾く剣は、人を生かす剣だ。相手も、自分もな。'],['hero','師匠は、だれかを生かしたんですか。'],['gensai','……昔、娘に教えた。それだけだ。'],['','師匠は、そのあと一度も、こちらを見なかった。']]},
 {at:[1,0],who:'gensai',t:'其ノ三　刀と話す',nm:'錬成',
  pre:[['gensai','戻ったか。赤の珠は、そこに置いておけ。',B],['hero','師匠。鬼が、最後に……「渡すな」って。'],['hero','……まだ、ぼくが持っていても、いいですか。'],['gensai','…………好きにしろ。五つそろうまでは、な。'],['gensai','それより、刀を見せろ。刃こぼれだらけではないか。刀は、打てば応える。']],
  steps:[{t:'錬成',h:()=>`刀を一度<b>鍛える</b>。墨と鋼は、師匠が足してくれる`,n:1,m:'forge',ev:['forge'],say:'まず一度、鍛えてみよ。',ok:'刃の色が、変わったな。'},
   {t:'試し斬り',h:()=>`鍛えた刀で、<b>三連撃</b>を当てる`,n:3,m:'stand',ev:['k3'],say:'その刀で、打ってこい。音が、変わっておるはずだ。',ok:'いい音だ。'}],
  post:[['gensai','刀は、嘘をつかぬ。人と、ちがってな。'],['hero','師匠の刀は、鳴らないんですか。'],['gensai','……とうに、やめた。'],['','竹の葉が、いちまい、灰色になって落ちた。']]},
 {at:[1,1],who:'gensai',t:'其ノ四　五つの段',nm:'必殺技の五段',
  pre:[['','師匠が振り返る。月明かりの中で、その目は、灰色をしていた。'],['hero','…………！'],['gensai','どうした。幽霊でも、見たか。',B],['hero','い、いえ。……なんでも、ないです。'],['gensai','刀が、しゃべるようになったろう。わしにも、昔は聞こえた。'],['gensai','刀の力は、使うたびに一段深くなる。五段目まで、届かせてみよ。']],
  steps:[{t:'必殺技',h:()=>`${TOUCH&&SP.el()?K(EL[SP.el()].h,'s'):HK.t} を五回。使うたびに<b>一段ずつ</b>強くなる`,n:5,m:'stand',on(){const d=RPG.d;if(!SP.el()){const q=d.bag.find(q=>q.el);if(q)RPG.equip(q.id);else SP.get('water')}d.art='kat';RPG.calc();G.dan=1;G.art=1},tick(){if(!(G.hero.atk&&G.hero.atk.k==='sp')&&!G.tr.wait)G.art=Math.min(1,G.art+G.rdt*1.6)},ev:['sp'],say:'遠慮は、いらぬ。全部、見せてみよ。',ok:'五段目まで、見えたか。'},
   {t:'組手',h:()=>`師匠の打ち終わりを狙って、<b>六太刀</b>当てる`,n:6,m:'spar',ev:['hit'],say:'では、手合わせといこう。',ok:'そこまで。'}],
  post:[['gensai','よい。……よすぎるほどだ。'],['gensai','強くなりすぎるな、墨影。強い者から、色は抜けていく。'],['hero','色……？'],['gensai','……独り言だ。行け。']]},
 {at:[2,1],who:'gensai',t:'其ノ五　もうひとりの自分',nm:'変身・拾ノ型',
  pre:[['gensai','墨影。おまえの中に、もう一人いるのを知っているか。',B],['hero','……夢に、出ます。黒い羽織の、ぼく。'],['gensai','「拾ノ型」。歴代の墨影が、最後にたどり着いた型だ。'],['gensai','呑まれるな。帯の赤だけを、見ていろ。']],
  steps:[{t:'変身',h:()=>`気配が満ちた。${HK.h} で<b>拾ノ型</b>へ`,n:1,m:'stand',on(){G.hero.setForm(1);G.hero.ke=1},tick(){if(G.hero.form===1)G.hero.ke=1},ev:['hen'],say:'目を閉じろ。……呼べ。もう一人の、自分を。'},
   {t:'拾ノ型',h:()=>`変身しているあいだに、<b>三連撃</b>を三回`,n:3,m:'stand',tick(){if(G.hero.form===10)G.hero.hen10=Math.max(G.hero.hen10,3);else G.hero.ke=1},ev:['k3'],say:'速さに、酔うな。',ok:'もういい。……戻ってこい。'}],
  post:[['hero','……は、ぁ。いまの、ぼく、ですか。'],['gensai','七人とも、そう言った。'],['hero','七人？'],['gensai','…………。'],['gensai','この町の先は、墓場だ。何を見ても、何を聞いても、足を止めるな。']]},
 {at:[4,0],who:'gensai',t:'其ノ六　疑う剣',nm:'瞬刻からの一閃',
  pre:[['','その夜、竹林に師匠がいた。呼んでいないのに。'],['gensai','墓を、見たな。',B],['hero','……七人、いました。'],['gensai','わしを、疑うか。'],['hero','…………。'],['gensai','ならば、剣で聞け。剣は、嘘をつかぬ。']],
  steps:[{t:'瞬刻',h:()=>`刃が<b>光った瞬間</b>に ${HK.s}。技がすり抜ける`,n:2,m:'atk',T:.86,ev:['just'],say:'わしの刃を、見切ってみせろ。',ok:'……見えて、いるのだな。'},
   {t:'一閃',h:()=>`瞬刻のまま <b>八太刀</b>きざみ、もう一度 ${HK.s} で離す`,n:1,m:'atk',T:.86,ev:['iss'],if:v=>v.jb&&v.n>7,no:'浅い。光った瞬間に遅らせ、八太刀だ。',say:'迷いごと、斬ってみせろ。',ok:'…………。'},
   {t:'本気の組手',h:()=>`弾くか、かわして、<b>八太刀</b>当てる`,n:8,m:'spar',hd:1,ev:['hit'],say:'来い、墨影。答えが、ほしいのだろう。',ok:'そこまで、だ。'}],
  post:[['gensai','……迷いが、ないな。'],['hero','師匠。その目、どうして灰色なんですか。'],['gensai','見なくていいものを、見すぎた。'],['gensai','雪の町に、紫の珠がある。おまえの知っている男が、待っている。'],['hero','行きます。答えは、自分で見つけます。',X]]},
 {at:[5,1],who:'shion',t:'其ノ七　兄の剣',nm:'一太刀・鍔迫り合い',
  pre:[['shion','師匠は、もう来ない。今夜は、俺が見る。',B],['hero','兄さんが？'],['shion','白夜は、一太刀に懸ける男だ。あの間合いを知っているのは、俺だけだからな。'],['shion','光るまで、動くな。光ったら、迷うな。']],
  steps:[{t:'一太刀',h:()=>`構えたまま待ち、<b>光った瞬間</b>に ${HK.a}`,n:1,m:'iai',ev:['crush'],say:'息を、合わせろ。',ok:'……見事だ。'},
   {t:'鍔迫り合い',h:()=>`${HK.a} を<b>連打</b>して、押しきる`,n:1,m:'tsb',ev:['crush'],say:'押されたら、押し返せ。遠慮するな。',ok:'重くなったな。おまえの剣は。'}],
  post:[['shion','……ああ。もう、教えることはない。'],['hero','兄さん。師匠は、まだ師匠かな。'],['shion','帯を締めてくれた手を、覚えているだろう。'],['hero','冷たかった。でも、ほどけなかった。'],['shion','なら、まだ師匠だ。……止めてやれ。']]},
 {at:[6,0],sc:1,who:'gensai',t:'其ノ八　ひとりの竹林',nm:'帯を締める',
  pre:[['','竹林には、だれもいなかった。'],['','踏み固められた土に、ふたりぶんの足跡だけが残っている。'],['hero','斬る。守る。遅らせる。'],['hero','三つとも、生きて帰るための技……だったよな。師匠。'],['','赤い帯を、はじめて、自分の手で締め直した。'],['hero','生きて帰ろう。……あの人も、いっしょに。',X]]}]})();
G.tr=null;
const SHU={
  has(n){return!!((SAVE.d.les|0)>>n&1)},mark(n){SAVE.d.les=(SAVE.d.les|0)|1<<n;SAVE.put()},
  /* 変身は「其ノ五」で覚える */
  hen(){return!!(SAVE.d.done||SAVE.d.hv||this.has(4)||G.tr&&G.tr.n===4)},
  cur(){return G.tr&&G.tr.L.steps[G.tr.i]},
  /* 出陣：節目なら、先に修行へ */
  go(i,h){const new_=!SAVE.d.done&&!RPG.d.loop&&i===SAVE.d.ch&&h===(SAVE.d.hf|0),n=new_?LES.findIndex((l,k)=>!l.mp&&l.at[0]===i&&l.at[1]===h&&!this.has(k)):-1;n<0?openChapter(i,{half:h}):this.open(n,{to:[i,h]})},
  async open(n,o={}){const L=LES[n];if(G.loading)return;
    if(L.sc){hide();say(L.pre,()=>{this.mark(n);o.to?openChapter(o.to[0],{half:o.to[1]}):toHub()},true);return}
    G.loading=true;G.mode='load';hide();stage.classList.remove('play');B3.load(L.who);const cu=$('cur');$('cun').textContent='修行';$('cut2').textContent=L.t.split('　')[1];cu.classList.add('on');cu.classList.toggle('pro',!!o.pro);
    try{await wait(480);clearWorld();G.raid=null;G.md=null;G.hf=1;const k=L.who;dropSpr([k,'gensai']);B3.drop([k]);await Promise.all([loadSpr(k),o.pro?loadSpr('gensai'):0]);await wait(30);G.ch=1;G.bi=0;G.seen=1;buildStage(G.scene,1);RSM.clr();SOJI.go();AREAS=[];Object.assign(G,{score:0,combo:0,maxCombo:0,dodges:0,hits:0,runT:0,falls:0,justs:0,art:.5,loop:0,dan:1,spn:0});RPG.calc();EV.clear();G.hero.reset(168);TR.warm(SP.el());orbs();resize();
      if(o.pro){await new Promise(r=>{G.loading=false;say(PRO,r,true)});G.loading=true}
      if(!B3.D[k]){const c=$('cut2'),t=c.textContent,m=setTimeout(()=>{c.textContent=NAME[k]+'を待っている……'},900);await B3.ready(k,30000);clearTimeout(m);c.textContent=t}G.tr={n,L,i:-1,c:0,wait:1,to:o.to,re:!o.to&&!o.fst};AR.enter();G.step(.016);G.draw();await wait(o.pro?900:500);cu.classList.remove('on');G.mode='play';stage.classList.add('play','les');$('hint').classList.remove('on');G.loading=false;CINE.want(['h'+CINE.lvl(),CINE.fierce(),k])}
    catch(e){console.error(e);G.tr=null;G.loading=false;cu.classList.remove('on');o.to?openChapter(o.to[0],{half:o.to[1]}):openHub()}},
  /* 次の課題へ */
  next(){const t=G.tr;if(!t)return;t.i++;t.c=0;t.wait=0;const S=this.cur();if(!S)return this.end();const H=G.hero;H.ki=1;H.out=0;S.on?.();this.draw();if(S.say)CINE.sub(t.L.who,S.say);
    if(S.m==='down'){const b=G.boss;b.crush({T:60,t:'崩れた！'})}else if(S.m==='forge')G.later(1.9,()=>this.forge())},
  forge(){const S=this.cur();if(!S||S.m!=='forge'||G.tr.c||G.mode!=='play')return;const d=RPG.d;let q=RPG.on('k');if(!q){q=d.bag.find(x=>x.t==='k');if(q)RPG.equip(q.id)}if(!q){G.tr.c=1;return this.done()}if((q.p||0)>8){G.tr.c=1;return this.done()}{const c=RPG.fmt(q);for(const k in c)d.mt[k]=Math.max(RPG.mt(k),c[k])}d.sumi=Math.max(d.sumi,RPG.fcost(q));d.st=Math.max(d.st,RPG.fst(q));PREP.tab='f';openPrep('shu');PREP.f=q.id;drawPrep()},
  draw(){const t=G.tr,e=$('les'),S=this.cur();if(!t||!S){e.className='';return}e.innerHTML=`<div><b>${S.t}</b><span>${Array.from({length:S.n},(_,i)=>`<i class="${i<t.c?'f':''}"></i>`).join('')}</span><button id="lsk">とばす</button></div><p>${S.h()}</p>`;e.className='on'+(t.wait?' ok':'')},
  /* できごとを数える */
  ev(k,v){const t=G.tr,S=this.cur();if(!t||!S||t.wait||!S.ev.includes(k))return;if(S.if&&!S.if(v)){if(S.no&&!(t.nt>G.rt)){t.nt=G.rt+3;CINE.sub(t.L.who,S.no)}return}t.c++;SFX.tink();if(t.c>=S.n)this.done();else{this.draw();SFX.page()}},
  done(){const t=G.tr,S=this.cur();t.wait=1;t.c=S.n;this.draw();SFX.get();const H=G.hero;G.pop('よし！',H.s,H.y+2.7,'r',1);if(S.ok)CINE.sub(t.L.who,S.ok);const b=G.boss;if(b&&S.m==='down')G.later(1.0,()=>{if(b.st==='dizzy'){b.co=b.wake();b.w=0;b.st='act'}});G.later(S.ok?2.1:1.1,()=>{if(G.tr===t)this.next()})},
  end(){const t=G.tr,H=G.hero;t.wait=1;$('les').className='';CINE.q.length=0;G.later(.5,()=>{if(G.tr!==t)return;if(H.form===10){H.setForm(1);H.ke=0}H.atk=null;H.gd=false;if(t.re)return this.fin();say(t.L.post,()=>this.fin())})},
  fin(){const t=G.tr;if(!t)return;this.mark(t.n);SFX.hen();G.flash=.5;banner('会得',t.L.nm);RPG.gain(60+Math.min(t.n,4)*50,G.hero.s,G.hero.y+2);RPG.put();G.later(2.5,()=>{if(G.tr===t)this.leave()})},
  leave(){const t=G.tr;if(!t||G.loading)return;this.mark(t.n);$('les').className='';t.to?openChapter(t.to[0],{half:t.to[1]}):openHub()},
  clear(){G.tr=null;stage.classList.remove('les');const e=$('les');if(e)e.className=''},
  step(){const t=G.tr;if(!t||G.mode!=='play')return;const H=G.hero,S=this.cur();H.hp=ST.mhp;if(!G.slowOn&&H.ki<.6)H.ki=.6;if(H.out>0)H.out=0;S&&S.tick?.()}
};
$('les').addEventListener('pointerdown',e=>{e.stopPropagation();if(e.target.id==='lsk'){SFX.ok();SHU.leave()}else if(SHU.cur()?.m==='forge')SHU.forge()});
/* ===== 稽古のあいだの、体と判定 ===== */
{const P=Boss.prototype,o={turn3:P.turn3,block:P.block,hurt:P.hurt,deflected:P.deflected,crush:P.crush,gim:P.gim};
Object.assign(P,{
  gim(){return G.tr?{}:o.gim.call(this)},
  *turn3(){if(!G.tr){yield*o.turn3.call(this);return}this.f1=1;const S=SHU.cur(),t=G.tr;this.st='act';this.lk=0;this.pass=0;this.cm=0;this.op=0;this.bgO=0;this.rcT=0;
    if(!S||t.wait||G.talk||AR.side){this.gp('K',10);yield .12;return}
    if(S.m==='atk'){if(AR.D()>3.5)yield*this.close3(2.9);this.gp('K',10);let q=0;const w=R(.7,1.15);while(q<w){q+=this.dt;if(AR.D()<2.3)this.s+=2.2*this.dt;yield 0}if(SHU.cur()!==S||t.wait)return;const c=pickR([['KE.R'],['TU.R'],['YO.L'],['KE.L']]);yield*this.cut3([c[0],S.T/1.06,3.5,1],1);this.cm=0;this.P({to:6,x:-6,d:{to:12,y:-20,x:-14,aR:6,aL:0}},8);yield .55;return}
    if(S.m==='spar'){if(AR.D()>3.5)yield*this.close3(2.9);const L=pickR(CB[this.kd]);for(const c of L.slice(0,S.hd?3:2)){yield*this.cut3([c[0],c[1]*(S.hd?1.25:1.5),c[2],Math.min(1,c[3])],0);if(t.wait)return}this.cm=0;this.op=S.hd?1.3:1.7;this.P({to:8,y:-14,d:{to:18,hd:-6,y:-34,x:-26,aR:10,aL:6}},9);let q=0;while(q<this.op&&!t.wait){q+=this.dt;yield 0}return}
    if(S.m==='iai'){yield .7;if(t.wait)return;yield*this.gIai();yield .9;return}
    if(S.m==='tsb'){yield .5;yield*this.close3(2.3);if(t.wait)return;if(AR.D()<3.6)yield*this.gLock();yield 1;return}
    /* 受けて立つ：間合いだけ保つ */
    this.gp('K',12);const D=AR.D();if(D>3.0)this.s-=Math.min(D-2.9,3*this.dt);else if(D<2.1)this.s+=1.6*this.dt;yield 0},
  /* 師匠は、刀で受けて見せる */
  block(dir,q){if(!G.tr)return o.block.call(this,dir,q);if(this.st==='dizzy'||this.gone||q.raw||q.chain||q.sp||q.iss||q.refl||G.slowOn)return false;const S=SHU.cur();if(S&&S.m==='spar'&&!(this.op>0)){this.gp('K',40);SFX.guard(1);FX.hit(this.s-this.r,this.y+1.3,.6,'gold');G.stop(.03);G.hero.vs=-3;return 2}
    this.bk=(this.bk||0)+1;if(!this.cm){this.grT=.22;this.gp(this.bk%2?'H':'K',44)}SFX.guard(q.k3?2:1);SFX.hit(1);FX.hit(this.s-this.r-.1,this.y+1.25,q.k3?1.25:.8,'gold');FX.splash(this.s-this.r,this.y+1.25,q.k3?14:7,'steel',7,-1,.14);G.stop(q.k3?.09:.045);G.jolt(q.k3?.42:.17,1,.5);G.combo++;G.comboT=2;G.maxCombo=Math.max(G.maxCombo,G.combo);SHU.ev('hit',q);if(q.k3)SHU.ev('k3',q);return 2},
  hurt(d,dir,q){if(!G.tr)return o.hurt.call(this,d,dir,q);if(this.gone)return;this.fl=1;if(this.pu.r3&&B3.is(this))this.pu.r3.hit(clamp(.4+d/50,.5,1.1),this.hs=-(this.hs||1));if(this.fin&&this.st==='dizzy'&&!q.raw&&!q.iss){this.fin=0;G.pop('崩し斬り',this.s,this.y+this.h*.7,'r',1);SFX.heavy();SFX.crit();G.stop(.14);G.jolt(1.1,1,1.5);TR.add(SP.el()||'wind',{s:this.s-.6,y:this.y+this.hc,fx:1,a0:150,a1:-60,R:1.7,W:1,rz:-24,hs:.08,dur:.5});SHU.ev('kuz')}else if(this.st!=='dizzy'&&!this.cm){this.grT=.25;this.gp('H',44)}},
  deflected(H,hv){if(!G.tr)return o.deflected.call(this,H,hv);this.fl=.45;this.rcT=.16;this.gp('R')},
  crush(q={}){o.crush.call(this,q);if(G.tr)SHU.ev('crush',q)}});
 const tk=DUEL.take;DUEL.take=function(H,dir,src,hv){const b=H.dfT;H.dfT=0;const r=tk.call(this,H,dir,src,hv);if(!r)H.dfT=b;else if(G.tr)SHU.ev(H.dfT>0?'dfl':'grd');return r};
 const rl=G.release;G.release=ok=>{const n=G.foes.reduce((a,f)=>a+(f.kz&&!f.dead?f.kz.n:0),0),jb=KOKU.jb;rl(ok);if(G.tr&&n)SHU.ev('iss',{n,jb})};
 const ju=G.just;G.just=L=>{ju(L);SHU.ev('just')};
 const sc=SP.cast;SP.cast=function(){const r=sc.call(this);SHU.ev('sp');return r};
 const fg=RPG.forge;RPG.forge=function(i){const r=fg.call(this,i);if(r)SHU.ev('forge');return r};
 const b0=AR.begin;AR.begin=()=>{if(!G.tr)return b0();AR.side=false;AR.ca=AR.ha;SFX.whoosh();SHU.next()};
 const lv=CINE.lvl;CINE.lvl=function(){if(!G.tr)return lv.call(this);const p=G.tr.to?G.tr.to[0]:PRG();return p<1?0:p<4?1:p<6?2:3}}
/* ===== 物語のつなぎ ===== */
{const B={s:'b1',nb:1},X={i:'hero2',x:1};
 MID.forEach((m,i)=>{m.t=['峠の関','雨の竹林','からくり門','墓守の丘','菫の屋根','色のない廊下','影の道'][i];m.in2=[[['','関が開いた。夕日の奥で、何かが吠えている。'],['hero','紅蓮丸……。どんな人なんだろう。']],[['','竹林の奥で、狐火が九つ、ゆれている。'],['hero','灰色の目の、男……。いや。今は、前だけ見よう。']],[['','門の向こうは、祭りの灯の海。笛と太鼓が、だれもいない町に響く。'],['hero','待ってて。今、行くから。']],[['','墓守の丘を越えると、笑い声が近くなった。'],['hero','……うしろには、だれもいない。よし。']],[['','雪がやんだ。屋根の上に、立っている人影がある。'],['hero','兄さん。']],[['','廊下の先に、まっ白な天守。雪の降る音だけがする。'],['hero','ハヤテさん。見ていてください。']],[['','影といっしょに、日輪の真下へ。師の背中が、見えた。'],['hero','行こう。いっしょに。']]][i]});
 HUBT[1][0][1]='寺にもどると、懐で、赤の珠がことりと鳴った。';
 const L=CH[6].pre;L.push(['gensai','……ならば、最後の稽古だ。来い、墨影。'],['hero','はい、師匠。',X])}
const HUBH=[
 [['','峠のふもとの、名もない荒れ寺。ここを仮の宿とした。'],['','火のそばに、握り飯がひとつ。関守の字で「食え」とある。'],['hero','……敵、だったのに。'],['hero','紅蓮丸は、悪党じゃない……。ほんとうかな。']],
 [['guren','おい、小僧。灰色の目の男、とか言うておったな。'],['hero','……うん。'],['guren','心当たりのある顔だ。'],['hero','…………ない。そんな人、知らない。'],['guren','ガハハ！　嘘が下手なのは、狐だけではないらしい。']],
 [['','懐の風車が、風もないのに、からりと回った。'],['kogane','からくり師の仕事ね。……子どものために、作ったものだわ。'],['hero','あの町に、ひとりでいるんだ。行かなきゃ。'],['guren','行くなら、面の色をよう見ろ。弱みが、顔に出る。']],
 [['hero','背中から、斬られてた。七人とも。'],['kogane','…………。'],['warabe','お兄ちゃん。今日は、壁のほうで寝たら？'],['hero','……うん。そうする。'],['','その夜、墨影は何度も、うしろを振り返った。']],
 [['warabe','ごはん、ふたりぶん多く炊いとくね。'],['hero','まだ、会えるかどうかも、わからないのに。'],['warabe','でも、連れて帰るんでしょ？'],['hero','……うん。']],
 [['','赤い鉢巻は、墓場の風にまぎれて、どこかへ消えた。'],['shion','ハヤテは、俺の次に来た奴だ。足が速くて、飯を食うのも速かった。'],['hero','兄さん。もっと、教えて。みんなの話。'],['shion','……ああ。長くなるぞ。']],
 [['byakuya','顔つきが変わったな。'],['hero','変わってないよ。こわいままだ。'],['byakuya','……それでいい。こわさを忘れた剣を、私は一人だけ知っている。'],['guren','行ってこい、小僧。珠は五つとも、おまえの背におる。']]];

/* ===== 次に向き合う相手の体を、先に読んでおく（始まってから絵のまま待たせない） ===== */
B3.pre=()=>{if(window.NOLOOP||G.loading)return;const i=Math.min(6,SAVE.d.ch|0),h=SAVE.d.hf|0,l=SAVE.d.done?null:LES.find((l,k)=>!l.sc&&!l.mp&&l.at[0]===i&&l.at[1]===h&&!SHU.has(k)),n=l?l.who:h?CH[i].boss[0]:MID[i].n;if(!B3.D[n])B3.load(n)};
B3.soon=()=>{clearTimeout(B3.pt);B3.pt=setTimeout(()=>{if(G.mode==='title'||G.mode==='hub')B3.pre()},900)};
