'use strict';
/* ===== 中ボス：巻の半ばで道をふさぐ七人 =====
   大ボスの手前で一騎打ちをして、師匠の話の裏側を、ひとつずつ知っていく */
/* --- 主人公と同じ骨組みで動く相手（先代と、影） --- */
const PU3={kage:{k:1.0},sendai:{k:1.06}};
/* もう出てこない中ボスの体は手放す */
PU3.drop=keep=>{for(const n in PU3){const q=PU3[n];if(!q||!q.B||keep.includes(n))continue;const B=q.B;B.g&&B.g.dispose&&B.g.dispose();for(const t of[B.tex,B.face])t&&t.dispose&&t.dispose();delete q.B;delete q.w}};
PU3.load=n=>{const q=PU3[n];if(n==='kage'||q.B)return Promise.resolve(1);return q.w||(q.w=new Promise(ok=>{const s=document.createElement('script');s.src='m_'+n+'.js';s.onerror=()=>{q.w=null;ok(0)};s.onload=()=>{s.remove();const B=mkBody(window.NINJA0);delete window.NINJA0;if(!B)return ok(0);B.ready.then(()=>{q.B=B;ok(1)})};document.head.append(s)}))};
class Pu3{
  constructor(n,o={}){const k=this.k=PU3[n].k*(o.k||1);this.n=n;this.tw=1;this.U=.005*k;this.D={w:200,h:400,ix:{},b:[]};this.M=[];this.turn=-1;this.tg={};this.g=new THREE.Group();this.mesh=new THREE.Group();this.mesh.scale.setScalar(k);this.g.add(this.mesh);
    const b=this.b3=new Body3(false,PU3[n].B||BODY);this.mesh.add(b.g);this.u=b.u;b.u.gh={value:new THREE.Vector4(0,0,0,0)};b.u.wl={value:0};b.u.ink.value=n==='kage'?1:.42;b.u.ex.value=6;b.u.uCc={value:new THREE.Vector3(1,1,1)};b.u.uHc={value:new THREE.Vector3(.70,.24,.24)};b.mat.uniforms=b.u;
    const r=this.gr=new Gear(b),t=r.kt;r.set(0,n==='kage'&&ST.k?ST.k.r:0,-1,null);
    if(n==='kage'&&window.KATA&&KATA.ok){const f=KATA.form(),m=KATA.mat('t'+f,f);m.uniforms.el.value.set(.42,.14,1.1,.9);t.b1.material=t.h1.material=t.h2.material=m;this.ms=[m]}else{const m=bladeMat(1);t.b1.geometry=gg('b1',()=>bladeGeo(KAT[1].len,KAT[1].w));t.b1.material=m;t.h1.geometry=t.h2.geometry=gg('h1',()=>hiltGeo(1));t.h1.material=t.h2.material=GEARM;t.s2.geometry=gg('s1',()=>sayaGeo(1));t.s2.material=GEARM;this.ms=[m]}
    this.rib=(n==='kage'?[[13,1.20,.050,0,.28,.10],[11,.90,.042,2.1,.20,.30]]:[[14,1.45,.058,0,.28,.06],[12,1.10,.050,2.1,.22,.22]]).map(a=>{const q=new Ribbon(...a);q.mesh.material.uniforms.uHc={value:n==='kage'?new THREE.Vector3(.10,.045,.17):new THREE.Vector3(.70,.24,.24)};G.scene.add(q.mesh);return q});this.sA=50;this.sL=0;this.s2=1;this.th=0;this.ph=0;this.v=0;this.sc=0;this.rn=0}
  to(p){this.tg=p}set(p){this.tg=p}tick(){}boneAt(){return{x:0,y:1.2}}
  /* どの型をとるか */
  nm(b){const p=this.tg||{},L=G.lockUp;if(!b)return[p.h||'kst',18];if(b.st==='dizzy'||b.kn||b.st==='dead')return['crouch',9];if(L&&L.k==='tsb')return['tsb',26];if(L&&L.k==='iai'){const A=G.hero.atk;return[A&&A.k==='iaiw'?(A.t<.5?'iai':'nto'):'iar',26]}if(p.h)return[p.h,clamp(b.pk||18,8,60)];if((b.fly||0)>.3)return['fall',18];return[G.talk||b.st==='intro'||b.st==='enter'?'kme':'kst',12]}
  step3(a,dt,v,o){const b=o.b,g=this.g,G_=g.position,h0=a+Math.PI;this.yw=this.yw==null?h0:this.yw+wrapA(h0-this.yw)*(1-Math.exp(-v*dt));
    if(!this.pp||this.pp.distanceTo(G_)>1.7)this.pp=G_.clone();const dx=G_.x-this.pp.x,dz=G_.z-this.pp.z;this.pp.copy(G_);const L=Math.hypot(dx,dz);if(dt>0)this.v=damp(this.v,L/dt,16,dt);const c=Math.cos(this.yw),s=Math.sin(this.yw),fw=dx*c-dz*s,lt=dx*s+dz*c;
    const[nm,k]=this.nm(b),p=this.tg||{},run=(nm==='kst'||p.nt&&nm===p.h)&&this.v>1.15&&!(b&&b.fly>.2)&&!G.talk;let th=0,dir=1;if(run&&L>1e-4){th=Math.atan2(lt,fw);if(Math.abs(th)>1.95){th=wrapA(th+Math.PI);dir=-1}this.dir=dir;this.tt=th}else if(run){th=this.tt||0;dir=this.dir||1}this.th=wrapA(this.th+wrapA((run?th:0)-this.th)*(1-Math.exp(-13*dt)));this.rn=run?Math.min(1,this.rn+dt/.09):0;
    const stride=8*GAIT.T*(.45+.55*clamp(this.v/8));if(run)this.ph+=dir*L/stride;this.sc+=L;const B=this.b3;B.hold=damp(B.hold||0,run?1:0,14,Math.max(dt,.001));B.step(dt,{name:nm,k,run:run?this.ph:null,rb:this.rn,stride,ground:!(b&&b.fly>.2),spin:0,face:1,ac:0});
    const P=P3[nm]||{},kp=run?null:KP[nm],t=run?RHOLD.sw:P.sw!=null?P.sw:swWrap((P.faN??20)+60),hot=b&&(b.st==='tel'||b.pk>45),key=run?'run':nm;if(key!==this.swN){this.swN=key;const w=nm.endsWith('a')&&!run;if(w||!nm.endsWith('b')||run)this.sA=swWrap(this.sA,t,w)}this.sA=damp(this.sA,t,hot?40:15,dt);this.sL=damp(this.sL,kp?.tl||0,hot?34:14,dt);this.s2=damp(this.s2,kp?.th?1:0,16,dt);this.gr.kt.show(true);if(this.n==='kage')this.gr.kt.onB.visible=false;this.sE=damp(this.sE??EO,kp?.eo??EO,16,dt);this.gr.two(this.sA,this.sL,this.s2,this.sE);this.gr.aim(this.sA,this.sL);B.write();
    const hd=this.yw-this.th;this.mesh.rotation.y=hd-g.rotation.y;
    g.updateMatrixWorld(true);B.knot.getWorldPosition(_v);const kx=this.sc+(_v.x-G_.x)*Math.cos(hd)-(_v.z-G_.z)*Math.sin(hd),on=g.visible&&!(this.u.dis.value>.02),W=-(1.5+1.5*Math.sin(G.rt*.8));this.rib.forEach((r,i)=>{r.step(kx,_v.y-i*.02,1,G.rdt||0,G.rt*(.55+.45*G.ts),W*3,3.2,run?1:0,this.ph,run?.26:.5);r.draw(this.sc,G_.y,0);r.mesh.position.copy(G_);r.mesh.rotation.y=hd;r.mesh.position.x-=Math.sin(hd)*(.07+i*.01);r.mesh.position.z-=Math.cos(hd)*(.07+i*.01);r.mesh.visible=on});return true}
  free(){for(const r of this.rib){r.mesh.removeFromParent();r.geo.dispose();r.mesh.material.dispose()}for(const m of this.ms)m.dispose();this.b3.mat.dispose();this.g.removeFromParent()}
}
const mkPu=(n,o)=>PU3[n]?new Pu3(n,o):new Puppet(n,o);
{const t0=B3.tick,l0=B3.load,r0=B3.ready;B3.tick=(pu,n,a,dt,v,o={})=>pu.tw?pu.step3(a,dt,v,o):t0(pu,n,a,dt,v,o);B3.load=n=>PU3[n]?PU3.load(n):l0(n);B3.ready=r0;B3.F.sendai=B3.F.kage=0}
/* いま戦う相手 */
G.bn=()=>G.tr?G.tr.L.who:G.md||chap().boss[G.bi];

/* ===== 七人の性能 ===== */
Object.assign(BOSS,{
  rikishi:{nm:'岩鉄',sub:'峠の関守',c:'red',hp:290,h:2.7,r:1.05,hc:1.3,want:3,k:1.30,mv:{charge3:'ぶちかまし',rStomp:'四股'}},
  kasa:{nm:'時雨',sub:'色をなくした女',c:'purple',hp:250,h:2.2,r:.62,hc:1.1,want:3.4,k:1.06,mv:{uRain:'時雨',uNee:'傘骨',uSpin:'傘まわし'}},
  deku:{nm:'鋸丸',sub:'門を守るからくり',c:'green',hp:350,h:2.4,r:.68,hc:1.2,want:3,k:1.16,mv:{dSaw:'鋸車',dFly:'飛び鋸',dSpin:'大独楽'}},
  karasu:{nm:'黒羽',sub:'墓守の天狗',c:'paper',hp:330,h:2.4,r:.72,hc:1.15,want:4,k:1.20,mv:{kSky:'黒羽の雨',kGust:'羽ばたき',kSwp:'爪さらい'}},
  kunoichi:{nm:'菫',sub:'紫苑の影',c:'purple',hp:330,h:1.85,r:.5,hc:.95,want:3.6,k:.98,mv:{sMist:'霞隠れ',sStar:'苦無の雨',sDash:'影抜け'}},
  sendai:{nm:'先代・墨影',sub:'七人目の弟子',c:'paper',hp:400,h:2.0,r:.52,hc:1.02,want:3.2,mv:{zRen:'五月雨',zNuk:'墨流し',zWari:'兜割り'}},
  kage:{nm:'影法師',sub:'もうひとりの自分',c:'purple',hp:400,h:1.95,r:.52,hc:1.0,want:3.2,mv:{zRen:'影五月雨',zNuk:'影流し',zWari:'影割り',kSink:'影沈み'}}});
Object.assign(NAME,{rikishi:'岩鉄',kasa:'時雨',deku:'鋸丸',karasu:'黒羽',kunoichi:'菫',sendai:'先代・墨影',kage:'影法師'});
Object.assign(BF,{rikishi:[.43,.315,1,3.3],kasa:[.42,.425,1,3.6],deku:[.39,.36,1,3.1],karasu:[.285,.41,1,3.6],kunoichi:[.315,.39,1,3.8],sendai:[.27,.295,1,3.6],kage:[.527,.28,1.08,3.7]});
Object.assign(BEL,{rikishi:'fire',kasa:'water',deku:'wind',karasu:'shadow',kunoichi:'shadow',sendai:'shadow',kage:'shadow'});
Object.assign(MV3,{rikishi:{v:.9},kasa:{v:1.1},deku:{v:1.25},karasu:{v:1.2},kunoichi:{v:1.5},sendai:{v:1.45},kage:{v:1.5}});
Object.assign(AI,{rikishi:{big:['rStomp','charge3'],far:['charge3','rStomp'],dash:7.5,ev:0,rest:.52,bn:3},kasa:{big:['uSpin','uRain'],far:['uNee','uRain'],dash:9,ev:.06,rest:.46,bn:3},deku:{big:['dSpin','dSaw'],far:['dSaw','dFly'],dash:10,ev:0,rest:.26,bn:3},karasu:{big:['kGust','kSwp'],far:['kSwp','kGust'],dash:11,ev:.18,rest:.42,bn:2},
  kunoichi:{big:['sDash','sStar'],far:['sStar','sDash'],dash:13,ev:.28,rest:.36,bn:2},sendai:{big:['zRen','zWari','zNuk'],far:['zNuk','zWari'],dash:12.5,ev:.14,rest:.34,bn:2},kage:{big:['zRen','zWari','zNuk'],far:['zNuk','kSink'],dash:13,ev:.18,rest:.32,bn:2}});
const Hz=(a,b)=>({A:{h:a},B:{h:b}});Object.assign(SETS,{H1:Hz('s1a','s1b'),H2:Hz('s2a','s2b'),H3:Hz('s3a','s3b'),HI:Hz('iar','s1b')});
Object.assign(CB,{
  rikishi:[[['TU.R',.50,3.9,1],['TU.L',.36,3.9,1],['TU.R',.32,3.9,1]],[['YO.L',.48,3.9,1],['RY',.66,3.9,2]],[['TU.L',.42,3.9,0],['TU.R',.28,3.9,0],['TU.L',.28,3.9,0],['RY',.60,3.9,2]]],
  kasa:[[['WR',.44,3.6,0],['WL',.36,3.6,0],['WT',.48,4.2,1]],[['WT',.46,4.2,1],['WO',.50,3.7,1]],[['WL',.42,3.6,0],['WR',.34,3.6,0],['WO',.52,3.7,1]]],
  deku:[[['YO.R',.40,3.6,0],['YO.L',.28,3.6,0],['YO.R',.28,3.6,0],['KE.R',.44,3.7,1]],[['TU.R',.40,3.9,1],['KE.L',.30,3.6,0],['SPN',.40,3.8,1]],[['KE.R',.38,3.6,0],['KE.L',.28,3.6,0],['TU.R',.34,3.9,1],['RY',.52,3.7,2]]],
  karasu:[[['KE.R',.38,3.5,0],['KE.L',.28,3.5,0],['AG.R',.38,3.5,1]],[['YO.L',.38,3.5,0],['YO.R',.28,3.5,0],['KI.R',.40,3.5,1]]],
  kunoichi:[[['KE.R',.34,3.0,0],['YO.L',.26,3.0,0],['KI.R',.34,3.1,1]],[['TU.R',.36,3.4,0],['KE.L',.26,3.0,0],['SPN',.36,3.2,1]],[['KI.L',.32,3.0,0],['KE.R',.30,3.0,0],['TU.L',.42,3.5,1]]],
  sendai:[[['H1',.38,3.3,0],['H2',.28,3.3,0],['H3',.46,3.5,2]],[['H2',.36,3.3,0],['H1',.28,3.3,0],['H2',.26,3.3,0],['H3',.50,3.5,2]],[['H3',.54,3.5,1],['H1',.26,3.3,1]]],
  kage:[[['H1',.34,3.3,0],['H2',.26,3.3,0],['H3',.42,3.5,2]],[['H1',.32,3.3,0],['H2',.24,3.3,0],['H1',.24,3.3,0],['H3',.48,3.5,2]],[['H3',.50,3.5,1],['H2',.24,3.3,0],['H1',.30,3.3,1]]]});
Object.assign(RQ,{rikishi:'はっけよい……のこったァ！',kasa:'見えないなら、みんな、雨に沈めばいい。',deku:'ギギギギ……！　トオサ……ナイ！',karasu:'カカカ！　八つ目の穴に、落としてくれる！',kunoichi:'あの方を、これ以上、泣かせない！',sendai:'振り、返るな……。前だけ……見ろ……。',kage:'こわいよ……。ねえ、こわいって、言ってよ！'});
Object.assign(TNT,{rikishi:[[.80,'どすこい！　腰が軽いぞ、ちいさいの！'],[.45,'ほう……。力で、張り合わんか。']],kasa:[[.80,'雨音は、まだ聞こえるの。ふしぎね。'],[.45,'どうして、そんなに赤いの。……まぶしい。']],deku:[[.80,'ギ……。ヤクソク……マモル……。'],[.45,'ワラベ……ナク……。ナカセナイ……。']],karasu:[[.80,'いい足だ。三つ目と、よう似ておる。'],[.45,'カカ……！　見上げてばかりおると、足をすくわれるぞ！']],kunoichi:[[.80,'その足さばき……。あの方と、同じ。'],[.45,'どうして。どうして、笑っていられるの。']],sendai:[[.80,'……同じ……型……。'],[.45,'迷い……が……。ない、な……。']],kage:[[.80,'逃げようよ。今なら、まだ。'],[.45,'どうして、前に出るの。']]});

/* ===== 物語 ===== */
const MID=(()=>{const B={s:'b1',nb:1},K={s:'k1',nb:1},X={i:'hero2',x:1};return[
 {n:'rikishi',s:113.5,
  pre:[['','峠の関所。道のまん中に、土俵がひとつ。'],['rikishi','止まれ、ちいさいの。この先は、紅蓮丸の旦那の山だ。',B],['hero','と、通してください。師匠の、使いなんです。'],['rikishi','通りたきゃ、わしを土俵から出してみな。出せたら、だれでも通す。それが、ここの決まりよ。'],['hero','（力で勝つな。間で勝て……）'],['hero','……や、やってみる！',X]],
  post:[['rikishi','おっとっと……。はっは！　負けた、負けた！',K],['rikishi','なあ、ちいさいの。紅蓮丸の旦那はな、鬼じゃが、悪党ではない。'],['hero','でも、珠を盗んだって……。'],['rikishi','盗んだ？　だれが、そう言うた。'],['hero','…………師匠が。'],['rikishi','なら、旦那に会うて、自分の目で決めな。……行け。関は、開いたぞ。']]},
 {n:'kasa',s:124,
  pre:[['','晴れた竹林に、傘をさした女が立っている。'],['kasa','ねえ、そこの赤い子。……空は、いま、何色？',B],['hero','え……。青、です。'],['kasa','そう。青って、どんなふうだったかしら。わたし、もう見えないの。'],['kasa','見えないなら、みんなも見えなければいい。……そうでしょう？'],['hero','ちがうよ。青がどんなだったか、ぼくが教える。',X]],
  post:[['kasa','……傘、閉じてしまったわね。',K],['hero','雨あがりの、においがする色です。走ると、息が冷たくなる色。'],['kasa','…………ああ。思い出した。母さまの、帯の色だわ。'],['kasa','坊や。色を盗んだのは、狐さまじゃない。雨の夜に、灰色の目をした男が来たの。'],['hero','……灰色の、目。']]},
 {n:'deku',s:108.6,
  pre:[['','祭りの門の前で、からくりがひとつ、鋸を回している。'],['deku','ギ……。ココカラ、サキ……。トオサナイ……。',B],['hero','きみも、町の人を守ってるの？'],['deku','ワラベ……ヒトリ……。ヒトリニ、シナイ……。ギギ……。'],['hero','……ごめん。ぼくは、その子に会わなきゃいけない。',X]],
  post:[['deku','ギ……。ゼンマイ……オワリ……。',K],['deku','ワラベ……ヒトリ……。タノム……。'],['hero','うん。ひとりには、しない。約束する。'],['','からくりの手が、小さな風車をひとつ、差し出した。子どもが作った、へたくそな風車だった。']]},
 {n:'karasu',s:125.5,
  pre:[['','墓場の空から、黒い羽が一枚、落ちてきた。'],['karasu','カカカ！　来たか、八つ目。これで墓の数が合うて、ようやく眠れるわ。',B],['hero','八つ目……。ぼくのこと？'],['karasu','わしは墓守よ。七人、この手で埋めた。みな、おまえと同じ帯を締めておったわ。'],['hero','……だれが、そんなことを。'],['karasu','埋める前に教える墓守が、どこにおる！　カカカ！']],
  post:[['karasu','カ……。落とされたのは、三つ目以来よ。',K],['karasu','教えてやろう。七人とも、背中から斬られておった。振り返りも、せずにな。'],['hero','背中から……。どうして、振り返らなかったの。'],['karasu','信じておったのよ。うしろに立つ男を、最後までな。'],['hero','…………。']]},
 {n:'kunoichi',s:115.3,
  pre:[['kunoichi','そこまでです。紫苑さまには、会わせません。',B],['hero','兄さんの、仲間？'],['kunoichi','拾われた者です。雪の中で、色も名もなくした私に、「菫」と名をくださった。'],['kunoichi','あの方は、あなたを斬れば壊れてしまう。だから、私が斬ります。'],['hero','……やさしい人なんだね。でも、ぼくも止まれない。',X]],
  post:[['kunoichi','花びらが……見えて、いたのですね。',K],['hero','きれいだったから。'],['kunoichi','…………。紫苑さまは、毎晩うなされています。「墨影、来るな」と。'],['kunoichi','お願いです。勝って……あの方を、止めてください。'],['hero','うん。連れて帰る。ごはんも、食べさせる。'],['','くノ一は、はじめて、少しだけ笑った。']]},
 {n:'sendai',s:117,
  pre:[['','城の廊下に、赤い鉢巻の忍が立っていた。足もとから、墨がこぼれている。'],['hero','その帯……。あなたは、七人目の。'],['sendai','……構え、ろ……。',B],['hero','同じ構えだ。……師匠に、同じところを直されたんですね。'],['sendai','……来い……。最後の……墨影……。'],['hero','お願いします、兄弟子。',X]],
  post:[['sendai','……いい……太刀だ……。',K],['sendai','俺は……振り返れ、なかった……。おまえは……振り返れ……。'],['hero','はい。'],['sendai','名を……呼んで、くれ……。もう……だれも……。'],['hero','墓で聞きました。風切が、ずっと覚えていた。……ハヤテさん。'],['','頭巾の下で、だれかが笑った。赤い鉢巻だけが、風に乗って飛んでいった。']]},
 {n:'kage',s:115,
  pre:[['','黒い日輪の下。自分の影が、ゆっくりと立ち上がった。'],['kage','こわいよ。',B],['kage','帰ろうよ。師匠を斬るなんて、できない。ぼくは、ずっとこわかった。'],['hero','……ああ。俺もだ。'],['kage','強くなったふりをしてるだけだ。一歩も、変わってなんかない。'],['hero','こわいまま行くって、決めたんだ。だから、おまえも来い。',X]],
  post:[['kage','……こわくないの？',K],['hero','こわいよ。でも、足は止まらない。'],['kage','…………そっか。じゃあ、もういいや。いっしょに行く。'],['','影は、墨影の足もとへもどった。ほんの少しだけ、体が軽くなった気がした。']]}]})();
/* 道中のつぶやきと、前後の話をつなぐ */
ROAD[0].splice(1,0,[104,'rikishi','おーい。そこの、ちいさいの。上まで来い。']);ROAD[1].splice(1,0,[103,'kasa','……雨の音が、する。']);ROAD[3].splice(1,0,[104,'karasu','カカカ！　ひとつ、ふたつ……七つ。……八つ。']);ROAD[4].splice(1,0,[90,'kunoichi','……来ないで。あの方が、また泣く。']);ROAD[5].splice(1,0,[96,'hero','この足跡……。俺と、同じ歩幅だ。']);ROAD[6].splice(1,0,[101,'kage','……ねえ。帰ろうよ。']);
{const h=HUBT[3];h.splice(2,0,['warabe','あ！　その風車、ぼくの！　鋸丸が、持ってたの？'],['hero','うん。「ワラベを、たのむ」って。'],['warabe','…………そっか。']);}

/* ===== 進み方：巻は「上」と「下」の二幕。上の最後に中ボス、下の最後に大ボス ===== */
G.md=null;G.hf=1;
/* いまの相手にかかわる台詞 */
const scn=()=>G.md?MS.on&&MS.on.def.talk||MID[G.ch]:chap();
const MIDX={
  /* 幕ごとの戦いの場。波をひとつずつ足して、道のりを長くする */
  areas(c,h){const C=CH[c],L=(h?C.w.slice(2):C.w.slice(0,2)).map((a,i)=>{const w=a.w.map(x=>x);if(h||i){const[l,r]=a.lock,f=C.foes,n=c>3?3:2;w.push(Array.from({length:n},(_,k)=>[f[(k+c+i)%f.length],lerp(l+2.2,r-2.2,(k+.5)/n),k%2?{from:'drop'}:{}]))}return{...a,w,done:0}});
    L.push(h?{s:174,boss:true,lock:[171,197]}:{s:MID[c].s,boss:true,mid:1,lock:[MID[c].s-6,MID[c].s+6]});return L},
  drop(b){const d=RPG.d,n=b.kd,f=!d.kl[n];d.kl[n]=(d.kl[n]||0)+1;d.st+=3+G.ch;if(f)d.so++;G.later(.35,()=>RPG.toss(RPG.make(GSL[Math.random()*GSL.length|0],RPG.rare(f||G.ch>2?3:2),RPG.lv()),b.s,AR.y,1))}};

Object.assign(BKT,{rikishi:'峠の関守。土俵から押し出せば、だれでも通す。弾くたびに、じりじり下がる。',kasa:'色の見えなくなった女。開いた傘には、刃が通らない。弾けば傘が閉じる。',deku:'からくり師が、わが子のために残した門番。ぜんまいが切れるまで、しのげ。',karasu:'七人の弟子を埋めた墓守。空から降らせる羽を打ち返せば、落ちてくる。',kunoichi:'紫苑に拾われ、名をもらったくノ一。霞に隠れたら、花びらの集まる方を見ろ。',sendai:'七人目の弟子、ハヤテ。同じ型の太刀に、太刀を合わせろ。',kage:'墨影自身の、こわいと思う心。離れるほど濃く、踏みこむほど薄くなる。'});
/* ===== 型の読み替え（主人公と同じ骨組みの二人） ===== */
{const K0=Boss.prototype.K,gp0=Boss.prototype.gp,big0_=Boss.prototype.big;Object.assign(Boss.prototype,{
  big(n){big0_.call(this,n);if(BOSS[this.kd].k&&!B3.is(this))this.glt=.42},
  K(n){if(!this.pu.tw)return K0.call(this,n);const h={roar:'s3a',dizzy:'crouch',rec:'kst'}[n];if(!h)return false;this.P({h},12);return true},
  gp(n,k){if(!this.pu.tw)return gp0.call(this,n,k);this.P({h:{K:'grd',H:'grh',R:'hurt',J:'skid',B:'hurt'}[n]||'grd',nt:n==='K'||n==='J'?1:0},k||(n==='K'?20:40))},
  clone(s){const p=new Puppet(SPRR[this.kd]?this.kd:'shion');G.scene.add(p.g);p.u.gh.value.set(.58,.34,.80,.66);const c={p,s,ps:s,face:-1,P:{},k:20};(this.cs||(this.cs=[])).push(c);return c},

  /* --- 岩鉄 --- */
  *rStomp(){for(let i=0;i<(this.rage?3:2);i++){const s=i%2?'L':'R',e=i%2?-1:1;this.st='tel';this.P({to:-8,x:12,fFy:i%2?0:84,fBy:i%2?84:0,fFx:i%2?0:-14,d:{to:2,to_r:20*e,hy:0,y:-26,['f'+s+'y']:120,['f'+s+'x']:-16,aR:-50,aL:-50,aR_r:-34,aL_r:34}},9);SFX.tel('lo');yield*this.tel3(.66*this.ts(),()=>AR.D()<4.2,0);this.P({to:10,y:-30,d:{to:16,y:-84,aR:14,aL:14,eR:-30,eL:-30}},52);yield .05;this.boom3(AR.pt(.5),1);AR.ring(AR.bw.x,AR.bw.z,{own:this,c:'red',r0:1.5,r1:this.rage?10:8,v:this.rage?8.8:7.8});yield .44}yield .45},
  /* --- 時雨 --- */
  *uRain(){this.P({to:-10,x:10,w:-30,wy:30,d:{to:-12,hd:-10,y:10,w:-40,wy:80,wx:10,aB:-60}},9);SFX.puff();yield .45;const n=this.rage?9:6;for(let i=0;i<n;i++){const p=i%2?AR.lead(.3):(()=>{const a=R(0,TAU),r=R(1.4,3.4);return{x:AR.hw.x+Math.cos(a)*r,z:AR.hw.z+Math.sin(a)*r}})();AR.zone(p.x,p.z,{c:'blue',T:.78,r:1.05,h:3.4,own:this});yield .25}yield .8},
  *uNee(){for(let i=0;i<(this.rage?4:3);i++){this.P({to:-6,x:12,w:-20,wx:20,d:{to:-4,to_y:-40,hy:-12,x:14,w:-10,w_y:-50}},15);SFX.tel('hi');yield*this.tel3(.36,()=>AR.D()<4,0);this.P({to:12,x:-24,w:10,wx:-30,d:{to:14,to_y:40,hy:12,x:-30,y:-20,w:0,w_y:40}},36);for(const a of i%2?[-.34,-.12,.12,.34]:[-.22,0,.22])this.aim3({k:'kunai',big:1,v:10.5,y:this.y+1.05},a);SFX.star();yield .30}yield .45},
  *uSpin(){yield*this.step3(3.3,.9);yield*this.slash3({blue:1,T:.92,r:4.0,ha:1.7,c:'blue',A:{to:10,x:16,y:-16,w:20,d:{to:14,y:-50,sp:-50,sv:560,w:30,wy:-30}},B:{to:-6,x:-26,y:-24,w:-20,wx:-30,d:{to:12,y:-46,sp:350,sv:1700,w:20,wx:-20}}});if(this.rage)yield*this.uNee()},
  /* --- 鋸丸 --- */
  *dSaw(){for(let i=0;i<(this.rage?3:2);i++)yield*this.dash3({T:i?.46:.66,L:Math.min(13,AR.D()+4.5),w:1.9,v:21,crash:1,A:{to:-4,x:30,y:-20,aF:26,eF:18,d:{to:24,hd:-10,y:-60,x:26,aR:30,eR:-20,aL:-30}},B:{to:20,x:-44,y:-30,aF:-20,eF:0,d:{to:38,hd:-26,y:-56,x:-20,aR:-84,eR:0,aL:50}},fx:()=>{SFX.fire();TR.add('wind',{kd:1,s:this.s-.6,y:this.y+.7,R:.8,W:.9,a0:0,a1:352,hs:.05,dur:.5,gw:1.6})},rec:.16});yield .3},
  *dFly(){for(let i=0;i<(this.rage?4:3);i++){const e=i%2?-1:1,m=i%2?'L':'R';this.P({to:-10,x:18,aF:-60,d:{to:-4,to_y:-54*e,hy:-16*e,x:18,y:-16,['a'+m]:-50,['e'+m]:-30}},14);SFX.tel('hi');yield*this.tel3(.40,()=>AR.D()<4,0);this.P({to:16,x:-30,aF:10,d:{to:20,to_y:50*e,hy:16*e,x:-36,y:-30,['a'+m]:-60,['e'+m]:30}},38);for(const a of i%2?[-.26,.26]:[0])this.aim3({k:'slash',c:'paper',v:12,y:this.y+1.0},a);SFX.whoosh();yield .26}yield .4},
  *dSpin(){yield*this.step3(3.4,.9);yield*this.slash3({blue:1,T:.82,r:4.2,ha:3.0,ln:3,c:'gold',A:{to:6,x:16,y:-20,aF:-40,d:{to:8,y:-50,sp:-70,sv:700,aR:-60,aL:-60}},B:{to:6,x:-20,y:-26,aF:-60,aB:50,d:{to:10,y:-60,sp:720,sv:2400,aR:-80,aL:-80}},act:.24})},
  /* --- 黒羽 --- */
  *kGust(){this.P({to:-12,wF:-40,wB:34,d:{to:-10,y:16,wF:-50,wB:-50,aR:-40,aL:-40}},9);SFX.puff();yield .5;for(let i=0;i<(this.rage?4:3);i++){this.P({to:14,x:-18,wF:26,wB:-22,d:{to:18,x:-26,y:-20,wF:40,wB:40,aR:10,aL:10}},30);AR.ring(AR.bw.x,AR.bw.z,{own:this,c:'paper',r0:1.4,r1:8.5,v:8.4});SFX.whoosh();G.jolt(.2,-1,.3);yield .22;this.P({to:-10,wF:-40,wB:34,d:{to:-10,y:16,wF:-50,wB:-50}},16);yield .46}yield .4},
  *kSwp(){for(let i=0;i<(this.rage?3:2);i++)yield*this.dash3({gk:1,T:i?.44:.62,L:Math.min(13,AR.D()+4),w:1.8,v:23,A:{to:12,y:-20,wF:-34,wB:30,d:{to:30,hd:-20,y:-50,x:20,wF:-40,wB:-40}},B:{to:34,x:-30,wF:10,wB:-30,aF:-30,fFx:60,fBx:70,d:{to:46,hd:-30,y:-30,wF:20,wB:20,aR:-60,aL:-60}},rec:.14});yield .35},
  /* 空へ上がり、羽を降らせる。打ち返せば落ちる */
  *kSky(){this.big('kSky');this.P({to:-10,y:10,wF:-44,wB:38,d:{to:-8,y:-50,wF:-60,wB:-60}},9);yield .45;SFX.whoosh();FX.dust(this.s,this.y,10,1);this.cm=1;this.sky=1;let q=0;const H0=2.7,flap=()=>{const w=Math.sin(G.time*9);this.P({to:4,wF:-14+30*w,wB:12-26*w,fFx:20,fBx:30,fFy:20,fBy:26,d:{to:10,wF:-16+44*w,wB:-16+44*w,fRy:30,fLy:16,fRx:30,fLx:20,aR:-20,aL:-20}},26)};
    while(q<.55){q+=this.dt;const k=clamp(q/.55);this.fly=H0*k*(2-k);flap();yield 0}const n=this.rage?4:3;
    for(let i=0;i<n;i++){q=0;while(q<.72){q+=this.dt;this.fly=H0+.16*Math.sin(G.time*4);if(q<.48)flap();else this.P({to:16,wF:26,wB:-22,d:{to:24,wF:40,wB:40,aR:-60,aL:-60}},30);this.rem3(.72-q,()=>true);yield 0}this.rm=null;const D=Math.max(2,AR.D()),y=this.y+this.fly+.9,v=10.5;for(const a of i%2?[-.20,0,.20]:[-.10,.10]){const s=this.aim3({k:'feather',big:1.5,v,y},a);s.vy=(G.hero.y+1-y)/D*v}SFX.star()}
    /* 急降下 */
    const t=AR.lead(.18);AR.keep(t,AR.R-.6);AR.dec({ty:1,r:2.1,T:.72,fix:1,a:0,x:t.x,z:t.z});SFX.tel('hi');this.P({to:-20,y:20,wF:-50,wB:40,d:{to:-16,y:20,wF:-66,wB:-66}},14);q=0;const dx=AR.bw.x-t.x,dz=AR.bw.z-t.z,L=Math.hypot(dx,dz);if(L>.3)AR.ba=Math.atan2(-dz,dx);this.lk=1;const s0=this.s,f0=this.fly;while(q<.72){q+=this.dt;const k=clamp((q-.34)/.38),e=k*k;this.s=s0-L*e;this.fly=f0*(1-e)+.5*Math.sin(Math.PI*clamp(q/.34))*(q<.34?1:0);if(q>.34)this.P({to:44,wF:16,wB:-30,fFx:50,fBx:60,d:{to:60,hd:-40,wF:20,wB:20,aR:-70,aL:-70}},30);this.rem3(.72-q,()=>AR.hd(t)<2.5);yield 0}
    this.fly=0;this.sky=0;this.rm=null;this.lk=0;this.boom3(t,.9);if(AR.hd(t)<2&&G.hero.y<this.y+2&&!(G.hero.pas>0))(AR.why='red',G.hero).damage(-1,this,2);this.cm=0;this.bgO=0;this.op=1.0;this.P({to:18,y:-24,d:{to:30,hd:10,y:-70,wF:30,wB:30}},10);yield 1.0},
  /* --- 菫 --- */
  *sMist(){this.big('sMist');this.P({to:-4,y:-10,aF:-30,d:{to:6,hd:8,y:-30,aR:-60,eR:-60,aL:-60,eL:-60}},12);yield .5;FX.splash(this.s,this.y+1,40,'vio',7,0,.7);FX.dust(this.s,this.y,14,1);SFX.puff();this.mist=1;this.cm=1;const n=this.rage?4:3;
    for(let i=0;i<n&&this.mist;i++){this.pu.g.visible=false;this.gone=true;this.mark(null);const a=AR.ha+(Math.random()<.5?1:-1)*R(.9,1.9),w={x:AR.hw.x+Math.cos(a)*4.4,z:AR.hw.z-Math.sin(a)*4.4};if(Math.hypot(w.x-AR.CX,w.z-AR.CZ)>AR.R-.5){const b=Math.atan2(-(AR.CZ-AR.hw.z),AR.CX-AR.hw.x)+R(-.7,.7);w.x=AR.hw.x+Math.cos(b)*4.4;w.z=AR.hw.z-Math.sin(b)*4.4}AR.keep(w,AR.R-.5);AR.bw=w;AR.ba=Math.atan2(-(w.z-AR.hw.z),w.x-AR.hw.x);AR.fr=AR.mk(w.x,w.z,AR.ba,AR.bs);this.s=this.ps=AR.bs;
      let q=0;while(q<.95){q+=this.dt;const k=clamp(q/.95),r=1.7*(1-k)+.2;for(let j=0;j<2;j++){const b=G.time*7+j*Math.PI;AR.fxAt(w.x+Math.cos(b)*r,w.z+Math.sin(b)*r,()=>FX.p(0,this.y+.5+1.1*Math.random(),0,{vy:R(.1,.7),g:-.2,c:Math.random()<.6?'vio':'petal',sz:R(.06,.12),life:.5}))}yield 0}
      this.gone=false;this.pu.g.visible=true;FX.splash(this.s,this.y+1,10,'vio',4,0,.35);yield*this.cut3([['KE.R','TU.R','YO.L','KI.R'][i%4],.44,3.3,1],0);this.cm=1;yield .18}
    if(this.mist){this.mist=0;this.pu.g.visible=true;this.gone=false;this.cm=0;this.bgO=0;this.op=.8;this.P({to:10,d:{to:20,y:-40,aR:20,aL:20}},9);yield .8}},
  /* --- 先代・影法師 --- */
  *zRen(){const L=[['H1',.40,3.5,0],['H2',.22,3.5,0],['H1',.20,3.5,0],['H2',.20,3.5,0],['H3',.46,3.7,2]];if(this.rage)L.splice(3,0,['H1',.18,3.5,0]);for(let i=0;i<L.length;i++){yield*this.cut3(L[i],i===L.length-1);if(this.st==='dizzy')return}this.cm=0;this.op=.8;this.P({h:'nto'},9);yield .8},
  *zNuk(){for(let i=0;i<(this.rage?3:2);i++)yield*this.dash3({gk:1,T:i?.46:.66,L:Math.min(13,AR.D()+4),w:1.7,v:25,A:{h:'iar'},B:{h:'iai'},fx:()=>TR.add('shadow',{kd:2,s:this.s-3,y:this.y+1,R:6,W:1.1,hs:.10,dur:.6,wr:1,fr:AR.fr}),rec:.18});this.P({h:'nto'},10);yield .4},
  *zWari(){for(let i=0;i<(this.rage?2:1);i++)yield*this.hop3({C:{h:'crouch'},J:{h:'saa'},E:{h:'s3b'},h:3.0,T:.72,r:2.1,k:.9,pre:.28,c:'purple',R1:8,rv:8.6,rec:.5});yield .2},
  /* 影に沈み、足もとから現れる */
  *kSink(){for(let i=0;i<(this.rage?3:2);i++){this.P({h:'crouch'},16);SFX.puff();let q=0;while(q<.30){q+=this.dt;this.pu.u.dis.value=clamp(q/.30);yield 0}this.gone=true;this.pu.g.visible=false;q=0;const T=.85;while(q<T){q+=this.dt;const dx=AR.hw.x-AR.bw.x,dz=AR.hw.z-AR.bw.z,l=Math.hypot(dx,dz)||1,m=Math.min(l,9*this.dt);AR.bw.x+=dx/l*m;AR.bw.z+=dz/l*m;AR.fxAt(AR.bw.x,AR.bw.z,()=>{for(let j=0;j<2;j++)FX.p(R(-.5,.5),this.y+.06,R(-.5,.5),{vy:R(.1,.5),g:0,c:'shade',sz:R(.14,.26),life:.5})});yield 0}
      const t={x:AR.bw.x,z:AR.bw.z};AR.dec({ty:1,r:1.5,T:.52,fix:1,a:0,x:t.x,z:t.z});SFX.tel('hi');q=0;while(q<.52){q+=this.dt;this.rem3(.52-q,()=>AR.hd(t)<1.9);yield 0}this.rm=null;this.gone=false;this.pu.g.visible=true;this.pu.u.dis.value=0;this.ps=this.s;this.P({h:'s2b'},60);TR.add('shadow',{kd:3,s:this.s,y:this.y,R:.8,ey:1.5,W:3.6,fx:1,hs:.08,dur:.5});SFX.whoosh();if(AR.hd(t)<1.5&&G.hero.y<this.y+2.2&&!(G.hero.pas>0))(AR.why='red',G.hero).damage(-1,this,1);yield .34}this.op=.6;yield .5}
})}
/* ===== 仕掛け ===== */
Object.assign(GIM,{
  /* 岩鉄：弾くたび、強く斬るたびに下がる。土俵の外へ出せば勝ち */
  rikishi:{RR:5.4,init(b){AR.bw={x:AR.CX+1.5,z:AR.CZ+.2};AR.hw={x:AR.CX-4.0,z:AR.CZ+.2};AR.frameH();const k=new Bake(),n=40;const bl=(a,r,l,c)=>k.add(CYL6,T(Math.cos(a)*r,.11,Math.sin(a)*r,0,-a-Math.PI/2,Math.PI/2,.14,l,.14),c,{jit:.06});for(let i=0;i<n;i++)if(i%10!==5)bl((i+.5)/n*TAU,this.RR,this.RR*TAU/n*.96,i%2?0xd8bd84:0xc9a96a);else bl((i+.5)/n*TAU,this.RR+.42,this.RR*TAU/n*1.1,0xd8bd84);for(const e of[-.9,.9])k.add(BOX,T(e,.045,0,0,0,0,.14,.02,1.0),0xf4ecd8,{jit:.02});b.dh=new THREE.Mesh(k.geo(),SHARED.shm||(SHARED.shm=inkMat({})));b.dh.position.set(AR.CX,AR.y,AR.CZ);G.scene.add(b.dh);b.psh=0;tip('rikishi','<b>受けるか弾く</b>と、じりじり下がる。土俵の外へ押し出せ')},
    end(b){if(b.dh){b.dh.removeFromParent();b.dh.geometry.dispose();b.dh=null}},dd:()=>Math.hypot(AR.bw.x-AR.CX,AR.bw.z-AR.CZ),
    step(b,dt){if(b.psh>0){const d=Math.min(b.psh,10*dt);b.s+=d;b.psh-=d;if(Math.random()<.5)FX.dust(b.s,b.y,1,1)}const r=this.dd(),o=r>this.RR;if(o&&!b.oz&&b.st!=='dizzy'&&!(b.fly>.3)){b.oz=1;b.pass=0;b.psh=0;G.flash=.4;b.crush({T:4,t:'押し出し！'})}if(!o)b.oz=0;DUEL.bgm(o?'土俵の外':`土俵際まで ${KN[clamp(Math.ceil((this.RR-r)/1.15),0,9)]}歩`)},
    onDf(b){b.psh+=1.25},onHit(b,d,o){if(b.st!=='dizzy')b.psh+=o.sp&&d>6||o.iss?1.3:o.k3?.55:.10},
    *turn(b){if(!b.oz)return false;b.K('rec');b.P({to:10},12);const a=Math.atan2(-(AR.bw.z-AR.CZ),AR.bw.x-AR.CX),t={x:AR.CX+Math.cos(a)*1.2,z:AR.CZ-Math.sin(a)*1.2};let q=0;while(q<.75){q+=b.dt;const k=1-Math.exp(-5*b.dt);AR.bw.x+=(t.x-AR.bw.x)*k;AR.bw.z+=(t.z-AR.bw.z)*k;yield 0}return false}},
  /* 時雨：傘が開いているあいだは斬れない。弾くと閉じる */
  kasa:{init(b){b.um=1;b.umT=0;tip('kasa','<b>傘</b>には刃が通らない。攻撃を弾けば、傘が閉じる')},shell:b=>b.um,
    close(b){if(!b.um)return;b.um=0;b.umT=8.5;b.bk=0;SFX.brk();FX.splash(b.s-.6,b.y+1.3,16,'red',6,0,.3);G.pop('傘が閉じた！',b.s,b.y+b.h+.3,'r',1)},
    step(b,dt){if(!b.um&&b.st!=='dizzy'&&(b.umT-=dt)<0){b.um=1;SFX.whoosh();TR.add('water',{kd:1,s:b.s,y:b.y+1.2,R:1.1,W:.7,a0:0,a1:352,hs:.15,dur:.5,w:4,gw:1})}DUEL.bgm(b.um?'傘　弾けば閉じる':'傘が閉じている')},
    onBlk(b,o){if(!b.um)return false;const H=G.hero;b.grT=b.cm?0:.2;if(!b.cm)b.gp('H',40);SFX.tink();SFX.guard(1);FX.hit(b.s-b.r,b.y+1.25,.8,'gold');G.stop(.04);H.vs=-6;H.atk=null;if(!b.cm&&(b.bu=(b.bu||0)+1)>3){b.bu=0;b.co=b.counter();b.w=0;b.cm=1}return true},
    onDf(b){this.close(b)},onHit(b,d,o){if(o.sp&&d>6&&!o.raw2)this.close(b)},dm(b){return b.um&&b.st!=='dizzy'?.5:1.05},onCrush(b){b.um=0;b.umT=5}},
  /* 鋸丸：休まず攻めるが、ぜんまいが切れると止まる */
  deku:{init(b){b.zm=10;tip('deku','<b>ぜんまい</b>が切れるまで、しのげ。弾くと早くゆるむ')},
    step(b,dt){if(b.st!=='dizzy'&&b.zm>0&&!b.wd){b.zm-=dt*.46;if(b.zm<=0){b.zm=0;b.crush({T:3.9,t:'ぜんまいが切れた！'})}}const n=Math.ceil(b.zm/2);DUEL.bgm('ぜんまい '+'●'.repeat(n)+'○'.repeat(5-n))},
    onDf(b,hv){b.zm=Math.max(.05,b.zm-1.5);SFX.tink()},onHit(b,d,o){if(b.st!=='dizzy'&&(o.sp||o.iss))b.zm=Math.max(.05,b.zm-.8)},onCrush(b){b.zm=0},sl:b=>1.10-.030*b.zm,dm:b=>b.st==='dizzy'?1.15:.85,
    *turn(b){if(b.zm>0)return false;b.wd=1;b.P({to:10,y:-20,aB:60,d:{to:10,y:-30,aL:50,eL:-60,to_y:-20}},10);for(let i=0;i<5;i++){b.zm=2*(i+1);SFX.tink();SFX.guard(0);b.P({to:10,y:-20,aB:i%2?70:30,d:{to:10,y:-30,aL:i%2?60:30,eL:-70,to_y:i%2?-26:-10}},20);yield .15}b.wd=0;yield .1;return false}},
  /* 黒羽：空へ上がる。羽を打ち返せば落ちてくる */
  karasu:{init(b){b.skT=1;b.sky=0;b.dpH=0;tip('karasu','空から降る<b>羽を打ち返せ</b>。当たれば落ちてくる')},
    step(b,dt){if(b.dpH>0){b.dpv=(b.dpv||0)+26*dt;b.dpH=Math.max(0,b.dpH-b.dpv*dt);b.fly=b.dpH;if(!b.dpH){b.dpv=0;SFX.boom();G.jolt(.5,0,1);FX.dust(b.s,b.y,12,1)}}DUEL.bgm(b.sky?'空　羽を打ち返せ':'地')},
    onHit(b,d,o){if(b.sky&&b.fly>.8){const h=b.fly;b.sky=0;b.poise=0;b.crush({T:3.6,t:'撃ち落とした！'});b.dpH=h;b.dpv=0;for(let i=0;i<2;i++)FX.splash(b.s,b.y+h+1,16,'ink',6,0,.3)}},onCrush(b){b.sky=0},
    *turn(b){if(b.skT>0){b.skT--;return false}b.skT=b.rage?1:2;yield*b.kSky();return true}},
  /* 菫：霞に隠れ、花びらの集まる所から斬りこむ */
  kunoichi:{init(b){b.msT=1;b.mist=0;tip('kunoichi','霞に隠れたら、<b>花びらの集まる方</b>を待って弾け')},step(b){DUEL.bgm(b.mist?'霞　花びらを見ろ':'菫')},end(b){b.mist=0},
    onDf(b){if(b.mist){b.mist=0;b.pu.g.visible=true;b.gone=false;b.crush({T:3.4,t:'霞、破り！'})}},onHit(b){if(b.mist){b.mist=0;b.pu.g.visible=true;b.gone=false}},
    *turn(b){if(b.msT>0){b.msT--;return false}b.msT=b.rage?1:2;yield*b.sMist();return true}},
  /* 先代：同じ型。太刀に太刀を合わせる */
  sendai:{init(b){b.kz_=0;tip('sendai','同じ型だ。<b>相手が斬る瞬間に、こちらも斬れ</b>')},shell:b=>!!b.cm&&(b.st==='tel'||b.st==='act'),step(b){DUEL.bgm(`斬り結び ${KN[b.kz_]}／三`)},
    onBlk(b,o){if(!b.cm||b.pass)return false;const H=G.hero;b.kz_++;b.rcT=.16;H.atk=null;H.vs=-3.4;H.inv=Math.max(H.inv,.30);SFX.parry();SFX.tink();SFX.heavy();FX.hit(H.s+1,H.y+1.35,1.5,'gold');FX.splash(H.s+1,H.y+1.3,16,'gold',9,0,.18);G.stop(.09);G.jolt(.5,-1,1);b.poise+=b.max*.03;if(b.kz_>2){b.kz_=0;b.mark(null);AR.cut();b.rm=null;b.co=b.gLock();b.w=0}return true}},
  /* 影法師：離れるほど濃く、踏みこむほど薄くなる */
  kage:{init(b){b.dk=.8;b.iaN=0;tip('kage','影は、<b>前に出るほど</b>薄くなる。斬って、弾いて、離れるな')},
    add(b,v){if(b.st==='dizzy')return;b.dk=clamp(b.dk+v);if(b.dk<=0){b.dk=.0;b.crush({T:3.6,t:'影が薄れた！'})}},
    step(b,dt){if(b.st!=='dizzy')b.dk=clamp(b.dk+(AR.D()<3.4?-.012:.045)*dt);b.pu.u.ink.value=damp(b.pu.u.ink.value,b.st==='dizzy'?.34:.46+.54*b.dk,4,dt);const n=Math.ceil(b.dk*5);DUEL.bgm('影 '+'●'.repeat(n)+'○'.repeat(5-n))},
    dm(b){return b.st==='dizzy'?1:1-.5*b.dk},onDf(b){this.add(b,-.22)},onHit(b,d,o){this.add(b,o.sp&&d>6||o.iss?-.20:-.032)},onCrush(b){b.dk=.85},
    *turn(b){if(b.hp<b.max*.42&&!b.iaN){b.iaN=1;yield*b.gIai();return true}return false}}
});
