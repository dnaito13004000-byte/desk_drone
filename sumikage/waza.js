'use strict';
/* ===== 技：兜割り・硬い肌・二本勝負・奥義 =====
   切れ味が足りないと、鬼の肌に刃が通らない。鍛えるか、弾きと兜割りで肌を割るか。
   二本目の奥義「三つ打ち」は、師匠に「三つ返し」を習わないと、まず返せない */
const SKV={guren:{c:0,v:25,pw:24,two:1,hx:1.7}},IKB=LES.length,IMI=LES.length+1;
BIGN.gMitsu='地獄の三つ打ち';BIGN.gNami='業火の輪';
const WAZA={
  /* 兜割りと三つ返しを、もう習ったか */
  kb(){return SHU.has(IKB)||!!(G.tr&&G.tr.n===IKB)},mi(){return SHU.has(IMI)||!!(G.tr&&G.tr.n===IMI)},
  /* 打を押しつづけると構え、離すと振りおろす */
  hold(H,I,dt){const on=I===IN&&!!(IN.k.a||IN.b.a),a=H.atk;
    if(a&&a.k==='schg'){const T=this.T();if(H.gd||H.hurtT>0||H.hen>0||!H.gnd&&!AR.on){H.atk=null;return}
      if(a.t>=T&&!a.rdy){a.rdy=1;SFX.glint();G.jolt(.12,0,.5);FX.ring(H.s,H.y+1.1,1.1,'gold',false);if(H.b3)H.b3.u.fl.value=1}
      if(Math.random()<dt*(a.rdy?40:14))FX.p(H.s+R(-.5,.5),H.y+R(1.2,2.1),.1,{vy:R(.3,1.2),g:-.6,c:a.rdy?'gold':'paper',sz:R(.03,.08),life:R(.2,.4)});
      if(!on){if(a.rdy)this.chop(H);else H.atk=null}return}
    if(!on||!ST.k||!this.kb()){H.aht=0;return}H.aht=(H.aht||0)+dt;
    if(H.aht>.24&&H.gnd&&!H.gd&&H.hurtT<=0&&!(H.hen>0)&&!(H.gbk>0)&&!G.slowOn&&!KOKU.iss&&(!a||a.k[0]==='s'&&a.k!=='sp'&&a.t>a.d*.72)){H.atk={k:'schg',t:0,d:99,f:99,n:-9,hit:new Set()};H.crouch=false;H.cT=0;H.aim();SFX.draw()}},
  T(){return({u:.50,o:.64,n:.40,m:.54}[ST.wk]||.5)/ST.asp},
  chop(H){const W=ST.wt,L=W.mv.at(-1);H.aim();H.atk={k:'s3',n:-9,t:0,d:.56,f:.06,dmg:34*({u:1,o:1.32,n:.84,m:1.06}[ST.wk]||1),r:L.r+.45,big:true,kb:1,all:L.all,hit:new Set()};H.aht=-9;const e=H.near(AR.fight()?5.2:4),gp=e?Math.abs(e.s-H.s)-e.r:0;H.vs=H.face*(e?clamp(gp*8,0,15):6);SFX.slash(1);SFX.whoosh();H.cutFX(2);TR.add(SP.el()||'wind',{s:H.s+.5*H.face,y:H.y+1.2,fx:H.face,a0:165,a1:-70,R:L.r*.72,W:1.1,hs:.08,dur:.42});G.jolt(.3,H.face,.8);H.swT=.8},
  /* ボスごとの硬さと力を、始まりに付ける */
  gear(b){const q=G.ms_&&G.ms_[b.kd]||(SKV[b.kd]&&SKV[b.kd].c===G.ch?SKV[b.kd]:null);b.skv=q&&!G.tr?q.v:0;b.skn=q&&q.nm||'肌';b.crk=0;b.skT=0;b.pw=q?q.pw:G.ch===0?12:20+G.ch*6;b.pwD=!!(q&&q.pw);b.pwH=q&&q.th||.55;b.two=q&&q.two&&!G.tr&&!G.raid;if(q&&q.hx&&!G.raid)b.max=Math.round(b.max*q.hx);b.r2=0;b.ogN=0;b.r2t=0;G.ogi=0},
  /* 刃が通るか。戻り値は、傷の深さ */
  skin(b,o){if(!b.skv)return 1;if(b.skT>0)return 1.35;if(b.st==='dizzy')return 1;const c=ST.cut,v=b.skv,ok=c>=v;
    if(o.raw||o.chain||o.refl)return ok?1:.5;const br=(1+(ST.fx.brk||0)/100)*(ST.x.iwa?1.6:1);if(o.kb)this.crack(b,.30*br);else if(o.iss)this.crack(b,.10*br);if(ok)return 1;
    if(!(b.skS>G.rt)&&!o.kb){b.skS=G.rt+.55;SFX.tink();FX.splash(b.s-b.r*.6,b.y+Math.min(b.h*.5,1.7),8,'gold',8,-1,.12);G.pop('刃が通らない',b.s,b.y+b.h*.72,'n su');if(!G.slowOn)G.hero.vs=-3}
    b.skN=(b.skN||0)+1;if(b.skN===6)CINE.sub('sensei',`刃が通っておらぬ。弾くか、兜割りで、${b.skn}を割れ。`);if(b.skN===26)CINE.sub('sensei','その刀では、骨が折れるぞ。……退いて、鍛え直すのも兵法だ。');return clamp(.14+.55*Math.pow(c/v,3),.14,.7)},
  crack(b,k){if(!b.skv||b.skT>0||b.st==='dead')return;b.crk=(b.crk||0)+k;if(b.crk>=1){b.crk=0;b.skT=11;G.pop(`${b.skn}が割れた！`,b.s,b.y+b.h+.4,'r',1);SFX.brk();SFX.boom();FX.splash(b.s-.4,b.y+b.hc,30,'ink',9,0,.5);FX.splash(b.s-.4,b.y+b.hc,18,'fire',8,0,.4);G.stop(.12);G.jolt(.9,1,1.3);if(b.st!=='dizzy')b.poise+=b.max*(b.pk0||.24)*.25}},
  step(b,dt){INK.og.value=G.ogi?1:0;if(b.skT>0){b.skT-=b.st==='dizzy'?0:dt;b.pu.u.gl.value.set(1.,.42,.12,.75+.25*Math.sin(G.rt*9));b.glt=.12;if(b.skT<=0){G.pop(`${b.skn}がもどった`,b.s,b.y+b.h*.7,'n su');SFX.ice()}}if(b.r2)b.r2t+=dt;this.hud(b);
    if(G.ogi&&(b.st==='dizzy'||b.st==='dead'||G.hero.dead))this.ogEnd();
    const e=$('ogi'),on=!!(G.ogi&&this.mi()&&b.rm&&b.rm.t>0&&b.ck);e.classList.toggle('on',on);if(on){const t=b.rm.t;e.style.setProperty('--q',(1+Math.max(0,t-.06)*3.1).toFixed(3));e.classList.toggle('now',t<.15)}},
  ogEnd(){G.ogi=0;INK.og.value=0;this.hud(null);stage.classList.remove('ogi');$('ogi').classList.remove('on','now')},
  hud(b){const e=$('bsk'),on=!!(b&&b.skv&&b.st!=='dead');if(!on){if(e.className)e.className='';this.hk='';return}const c=ST.cut,ok=c>=b.skv,op=b.skT>0,t=op?`${b.skn}が割れている！`:ok?`刃が通る ${c}／${b.skv}`:`刃が通らない ${c}／${b.skv}`;if(this.hk!==t){this.hk=t;$('bst').textContent=t;e.className='on'+(op?' open':ok?' ok':'')}$('bsc').style.transform=`scaleX(${(op?b.skT/12:clamp(b.crk||0)).toFixed(3)})`},
  /* 守りが足りないと、一撃が重くなる。足りていれば、軽くなる */
  dmg(n,src){const b=G.boss;if(MS.on&&!AR.on&&!G.tr&&src&&src!==0){const w=MS.nd();if(ST.def<w*.7){G.pop(`守りが足りない ${ST.def}／${w}`,G.hero.s,G.hero.y+2.9,'n su');return n+1}return ST.def>=w*1.7&&n>1?n-1:n}if(!b||!AR.on||G.tr||MIND.on||!b.pwD)return n;const r=ST.def/b.pw;if(r<(b.pwH||.55)){G.pop('守りが足りない',G.hero.s,G.hero.y+2.9,'n su');return n+1}return r>=1.4&&n>1?n-1:n},
  gc(){const b=G.boss;return b&&AR.on&&b.pw&&!G.tr?clamp(1.55-.55*ST.def/b.pw,.72,1.55):1},
  /* 一本目を取ると、鬼は立ち上がる */
  twice(b,d){if(!b.two||b.r2||b.hp-d>0||b.st==='dead'||b.gone)return false;b.r2=1;b.r2t=0;b.hp=1;b.poise=0;b.rgd=1;b.fin=0;b.cm=0;b.bgO=0;b.skT=0;b.crk=0;this.ogEnd();AR.cut?.();AR.clear2?.();if(b.kz)unCut(b);b.mark(null);b.rm=null;b.co=b.nihon();b.w=0;b.st='act';b.gone=true;const H=G.hero;H.atk=null;H.gd=false;H.inv=Math.max(H.inv,4);G.stop(.3);G.koT=1.1;G.jolt(1.3,1,1.5);G.burst(1,b.s,b.y+b.hc);SFX.heavy();SFX.brk();SFX.boom();for(let i=0;i<2;i++)FX.splash(b.s,b.y+b.hc,24,['ink','red'][i],11,0,.55);return true},
  mark2(b){if(b.two)$('bnm').textContent=`${b.B.nm}　${b.r2?'◯●':'●●'}`}};
/* ===== ボスへの割りこみ ===== */
{const P=Boss.prototype,o={hurt:P.hurt,update:P.update,deflected:P.deflected,block:P.block,crush:P.crush,stuck:P.stuck,turn3:P.turn3};
 const rg=Object.getOwnPropertyDescriptor(P,'rage').get;Object.defineProperty(P,'rage',{configurable:true,get(){return this.r2?true:this.two?false:rg.call(this)}});
 Object.assign(P,{
  hurt(d,dir,q){if(!G.tr&&this.skv&&this.st!=='dead'&&!this.gone)d*=WAZA.skin(this,q);if(!G.tr&&this.two&&!this.r2){const f=this.fin&&this.st==='dizzy'&&!q.raw&&!q.iss?3.2*(1+(ST.fx.dz||0)/100):1;if(WAZA.twice(this,d*f))return}o.hurt.call(this,d,dir,q)},
  update(dt){if(dt>0&&AR.on&&!G.tr)WAZA.step(this,dt);o.update.call(this,dt)},
  deflected(H,hv){o.deflected.call(this,H,hv);if(!G.tr)WAZA.crack(this,.13*(1+(ST.fx.brk||0)/100)*(ST.x.iwa?1.3:1))},
  /* 兜割りは、受けごと断ち割る */
  block(dir,q){if(q.kb&&!G.tr&&AR.on&&this.st!=='dizzy'&&!this.gone){if(this.gim().shell?.(this))return o.block.call(this,dir,q);this.poise+=this.max*(this.pk0||.24)*.24*(ST.wt.po>1.5?1.35:1);this.grT=.2;if(!this.cm){SFX.guard(2);this.gp('R',40)}if(this.poise>=this.max*(this.pk0||.24))this.crush({t:'受けを割った！'});return false}
    /* 稽古：受けられても、割れていれば合格 */
    if(q.kb&&G.tr){const S=SHU.cur();if(S&&S.ev.includes('kb')){SHU.ev('kb',q);SFX.guard(2);SFX.brk();FX.hit(this.s-this.r,this.y+1.3,1.4,'gold');FX.splash(this.s-this.r,this.y+1.2,16,'paper',8,-1,.3);this.gp('R',40);G.stop(.09);G.jolt(.5,1,1);return 2}}
    return o.block.call(this,dir,q)},
  stuck(){if(G.ogi)return true;return o.stuck?o.stuck.call(this):false},
  /* ひざをつき、語り、立ち上がる */
  *nihon(){const gu=this.kd==='guren',N2={guren:['……ハハ。一本、取られたか。','だがな小僧。鬼は、二度死なねば倒れん！','地獄の門'],rikishi:['……ふう。よし、体があたたまった。','ここからが、本気の一番じゃ！　立て、ちいさいの！','本気の一番'],kasa:['……一本、折れちゃった。いい音ね。','雨は、ここからが本降りよ。','本降り'],kogane:['……あら。尾が一本、切れちゃった。','ふふ。じゃあ、残りの八本で、お相手するわ。','九尾の舞']}[this.kd],L=[[this.kd,N2[0],{s:'k1',nb:1}],[this.kd,N2[1],{x:1,s:'r1'}]];this.P({...KNEEL,cl:60,cl_y:40},9);yield 1.15;if(!(G.loop>0)){say(L,()=>{});while(G.talk)yield 0}G.cine=1.5;CINE.bars(1);CINE.sh='r1';CINE.t=0;CINE.hold=1.5;SFX.roar(this.kd);if(!this.K('roar'))this.P({to:-18,hd:-16,y:14},14);this.big0();G.jolt(1,0,1.6);G.burst(1,this.s,this.y+this.hc);AR.ring(AR.bw.x,AR.bw.z,{own:null,c:gu?'fire':'gold',r0:1,r1:12,v:13});AR.wl.at(-1).hit=1;let q=0;while(q<.9){q+=this.dt;this.hp=this.max*clamp(q/.8);yield 0}this.hp=this.max;this.gone=false;this.tn=0;const H=G.hero;H.hp=Math.min(ST.mhp,H.hp+2);H.ki=1;SFX.get();WAZA.mark2(this);banner('二本目',N2[2]);CINE.bars(0);H.inv=Math.max(0,Math.min(H.inv,.6));yield .5},
  /* 業火の輪：三つの輪を、続けて跳ぶ */
  *gNami(){this.st='tel';this.cm=1;if(!this.K('leapA'))this.P({y:-40,to:10},14);SFX.tel('lo');yield .7;for(let i=0;i<3;i++){if(!this.K('slamB'))this.P({to:26,y:-60},50);this.boom3({x:AR.bw.x,z:AR.bw.z},.8);AR.ring(AR.bw.x,AR.bw.z,{own:this,c:'fire',r0:1.6,r1:12,v:8.4+i*.5});SFX.fire();yield i<2?[.82,.66][i]:.3;if(i<2&&!this.K('leapA'))this.P({y:-40,to:10},18)}this.cm=0;this.op=1.0;this.K('rec');yield .9},
  /* 地獄の三つ打ち：長い、短い、いちばん長い */
  *gMitsu(){const H=G.hero;this.ogN=(this.ogN||0)+1;if(!SAVE.d.ogs){SAVE.d.ogs=1;SAVE.put()}G.ogi=1;G.ogS=0;stage.classList.add('ogi');SFX.slowOn();SFX.roar('guren');this.P({to:-20,hd:-16,x:20,y:10},10);this.K('roar');yield 1.0;if(AR.D()>3.6)yield*this.close3(3);let h=0;const go=G.hero;
    for(const[k,T]of[['R',.74],['L',.50],['O',.92]]){const b=G.dfl||0,c=go.hp;if(H.dead)break;yield*this.cut3([k,T/(1.06*EZ()*.9),7.5,3],0);if(this.st==='dizzy')return;if((G.dfl||0)>b)h++;else if(go.hp<c||H.hurtT>0)G.ogS=1;yield .05}
    WAZA.ogEnd();if(h===3){this.skT=12;this.crush({T:4.8,t:'三つ返し！'});yield 99}this.cm=0;this.op=1.3;this.P({to:10,y:-20},9);yield 1.1;if(h<3&&!WAZA.mi()&&this.ogN===1)CINE.sub('sensei','あの三つ打ち……。習わねば、返せぬ。')}});
 const gs=GIM.guren.step,gt=GIM.guren.turn,gi=GIM.guren.init;
 GIM.guren.init=function(b){gi.call(this,b);WAZA.mark2(b);if(b.skv&&ST.cut<b.skv)tip('guren2','鬼の<b>肌は硬い</b>。弾きと兜割りで割るか、刀を鍛えて出直せ',6)};
 GIM.guren.turn=function*(b){if(b.r2){const p=b.hp/b.max;if(b.ogN<1&&b.r2t>5||b.ogN<2&&p<.58||b.ogN<3&&p<.26){b.lm='gMitsu';b.big('gMitsu');yield .2;yield*b.gMitsu();return true}if(b.lm!=='gNami'&&Math.random()<.17){b.lm='gNami';b.big('gNami');yield .2;yield*b.gNami();b.bgO=0;return true}}return yield*gt.call(this,b)};}
/* ===== 負けた時：次にやることを、師匠がひとことで ===== */
WAZA.over=()=>{const b=G.boss,e=$('ovm');if(!b||!AR.on||G.tr)return;let t='';if(b.skv&&ST.cut<b.skv)t=`刃が通っておらぬ。鍛え直せ。\n要る切れ味は ${b.skv}。いまは ${ST.cut}。`;else if(G.ogS&&!WAZA.mi())t='あの三つ打ちは、習わねば返せぬ。\n地図の「竹林」へ来い。';else if(b.pwD&&ST.def<b.pw*(b.pwH||.55))t=`身を守る物が、足りぬ。\n相手の力は ${b.pw}。いまの守りは ${ST.def}。防具を作れ。`;else if(b.skv&&!WAZA.kb())t='肌を割る技がある。「兜割り」だ。\n地図の「竹林」へ来い。';if(!t)return;e.innerHTML='';const q=document.createElement('b');q.textContent='師匠';e.append(q,`「${t}」`)};
/* ===== 修行：中伝と奥伝（地図の竹林から） ===== */
LES.push({at:[0,1],mp:1,who:'gensai',t:'中伝　兜割り',nm:'兜割り',
  pre:[['','竹林の奥に、注連縄を張った大岩があった。'],['gensai','あの鬼の肌は、岩より硬い。おまえの刀では、傷もつくまい。',{s:'b1',nb:1}],['hero','じゃあ、どうすれば……。'],['gensai','割るのだ。一太刀に、息をぜんぶ乗せろ。'],['gensai','溜めて、溜めて、光ったら離す。「兜割り」という。']],
  steps:[{t:'溜めて、割る',h:()=>`${HK.a} を<b>押しつづけて</b>、光ったら<b>離す</b>`,n:3,m:'stand',ev:['kb'],say:'刀を振りかぶったまま、息を溜めろ。',ok:'重い。……よい重さだ。'},
   {t:'動く相手を、割る',h:()=>`${HK.a} を押しつづけて、<b>光ったら離す</b>。受けられても、かまわない`,n:3,m:'spar',ev:['kb'],say:'今度は、わしも斬る。息を溜める場所を、えらべ。',ok:'受けた腕が、しびれたわ。それでいい。'}],
  post:[['gensai','覚えておけ。硬い物ほど、割れる時は一息だ。'],['hero','師匠も、だれかを割ったことが？'],['gensai','……人の心なら、一度な。'],['','大岩の注連縄が、風もないのに、ひとすじ切れた。']]},
 {at:[0,1],mp:1,who:'gensai',t:'奥伝　三つ返し',nm:'三つ返し',
  pre:[['gensai','その傷。……三つ打ちを、もらったな。',{s:'b1',nb:1}],['hero','一つ目を受けたら、二つ目が、もう来ていて。'],['gensai','受けるから間に合わぬ。三つとも、弾け。'],['gensai','拍子は決まっておる。長く。短く。いちばん長く。']],
  steps:[{t:'三つ返し',h:()=>`長い・短い・<b>いちばん長い</b>。三つ続けて、直前に ${KG()}`,n:2,m:'mitsu',ev:['mi3'],say:'輪が縮みきる時が、当たる時だ。よく見ろ。',ok:'三つとも、返したな。'}],
  post:[['gensai','紅蓮丸のあの技を、真正面から返した者は、おらぬ。'],['hero','師匠は、あの人を知ってるんですか。'],['gensai','昔、酒を酌みかわした。……それだけだ。'],['','師匠の声が、ほんのすこし、やわらかかった。']]});
{const P=Boss.prototype,t0=P.turn3;P.turn3=function*(){const S=G.tr&&SHU.cur(),t=G.tr;if(!S||S.m!=='mitsu'||t.wait||G.talk||AR.side){yield*t0.call(this);return}
  this.f1=1;this.st='act';this.lk=0;this.pass=0;this.cm=0;this.op=0;this.bgO=0;this.rcT=0;if(AR.D()>3.3)yield*this.close3(2.9);this.gp('K',10);let q=0;while(q<.9){q+=this.dt;if(AR.D()<2.3)this.s+=2.2*this.dt;yield 0}if(SHU.cur()!==S||t.wait)return;G.ogi=1;let h=0;
  for(const[k,T]of[['KE.R',.74],['YO.L',.50],['RY',.92]]){const b=G.dfl||0;yield*this.cut3([k,T/1.06/EZ(),4.6,1],0);if((G.dfl||0)>b)h++;yield .05}
  WAZA.ogEnd();this.cm=0;if(h===3)SHU.ev('mi3');else if(!(t.nt>G.rt)){t.nt=G.rt+2;CINE.sub('gensai',['ひとつも返せておらぬ。輪を見ろ。','一つだけか。拍子を、体に入れろ。','惜しい。最後の一つは、思うより長いぞ。'][h])}this.P({to:6,d:{to:12,y:-20}},8);yield .9};
 const st=WAZA.step;P.update=(u=>function(dt){if(dt>0&&G.tr&&G.ogi)st.call(WAZA,this,dt);u.call(this,dt)})(P.update)}
