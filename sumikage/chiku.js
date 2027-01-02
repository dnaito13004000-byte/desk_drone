'use strict';
/* ===== 二ノ巻の地図：黄金の竹林 =====
   化け狐を見抜く・見えない敵を弾く・火を育てて運ぶ・九尾の技を先に覚える。一ノ巻とは、遊び方を変えてある */
/* --- 素材 --- */
Object.assign(MATS,{kin:['竹','金の竹','#b88a1e','金竹の林で刈る。竹林の兵も落とす'],ke:['毛','狐の毛','#c9762e','化け狐と、竹林の狐面衆が落とす'],siz:['霧','霧の雫','#5f8fa0','霧にひそむ者が落とす'],o9:['尾','九尾の毛','#e0a72c','金葉が落とす']});
const MAT1={kitsune:'ke',tanuki:'ke',yari:'kin',rikishi:'kin',kunoichi:'siz',kusari:'siz',chochin:'ke',kasa:'siz'};
{const d0=RPG.drop;RPG.drop=function(f){d0.call(this,f);if(G.ch!==1)return;const k=MAT1[f.kd],e=f.o&&f.o.el,m=1+(ST.fx.mtl||0)/100;if(k&&Math.random()<(e?1:.30*m))this.mat(k,e?2:1,f.s+.3,f.y+Math.min(2,f.h)+.5)};
 const b0=RPG.bossDrop;RPG.bossDrop=function(s,y,n){b0.call(this,s,y,n);if((n||(G.boss?G.boss.kd:''))==='kogane'||G.ch===1&&!n){this.mat('o9',SAVE.d.o9N?1:2,s+.4,y+4.2);SAVE.d.o9N=1}}}
/* --- 品の芸 --- */
Object.assign(XFX,{haru:'弾くと、四秒のあいだ攻撃 +25%',hika:'「一閃」のあと、狐火が三つ飛ぶ',take:'崩れた相手への攻撃 +25%'});
{const p0=RPG.pre;RPG.pre=function(f,o){const r=p0.call(this,f,o);if(o.raw||o.chain)return r;if(ST.x.haru&&G.hrT>G.rt)r.m*=1.25;if(ST.x.take&&f.st==='dizzy')r.m*=1.25;return r};
 const t0=DUEL.take;DUEL.take=function(H){const r=t0.apply(this,arguments);if(r&&H.dfT>.2&&ST.x.haru)G.hrT=G.rt+4;return r};
 const r0=G.release;G.release=ok=>{const n=KOKU.n;r0(ok);if(ST.x.hika&&n>2)for(let i=0;i<3;i++)G.later(.35+i*.16,()=>{if(G.mode==='play')foxOrb(11)})}}
RCP.push(
 {c:1,id:'kiri',t:'k',w:'u',r:1,s:'waza',nm:'霧払い',fx:[['sl',2],['crit',2]],x:'haru',cx:4,m:{siz:5,tetu:3},st:9,su:150,d:'霧の雫で焼きを入れた刀。弾くほど、刃が冴える'},
 {c:1,id:'tuta',t:'k',w:'o',r:1,s:'oni',nm:'竹割り',fx:[['dz',2],['ex3',2]],x:'take',cx:5,m:{kin:6,tetu:4},st:11,su:180,d:'金の竹を、一息に割る大太刀。崩れた相手を、まっぷたつにする'},
 {c:1,id:'soh',t:'k',w:'n',r:1,s:'toki',nm:'狐爪',fx:[['air',2],['crit',2]],x:'hika',cx:5,m:{ke:6,kin:3},st:10,su:170,d:'化け狐の爪になぞらえた双刀。一閃のあとを、狐火が追う'},
 {c:1,id:'getu',t:'k',w:'m',r:1,s:'tsuki',nm:'月輪',fx:[['wave',2],['dz',1]],x:'haru',cx:4,m:{siz:4,kin:5},st:11,su:180,d:'霧の夜の、月の輪を刃にした長巻'},
 {c:1,id:'k9',t:'k',w:'u',r:2,s:'toki',nm:'九尾',fx:[['sl',3],['crit',2],['ex3',2]],x:'hika',cx:6,m:{o9:2,ke:6,kin:6},st:20,su:460,d:'九尾の毛を、九たび折り返した刀。抜くと、狐の鳴き声がする'},
 {c:1,id:'mizu',t:'t',r:2,s:'tsuki',nm:'水鏡の鍔',fx:[['pw',2],['da',2]],dx:3,m:{siz:4,ke:2},st:7,su:120,d:'水面のように澄んだ鍔。打ち込みが、ゆっくり映る'},
 {c:1,id:'kink',t:'h',r:1,s:'toki',nm:'金狐の額当て',fx:[['eye',2],['foc',2]],dx:5,m:{ke:5,kin:3},st:7,su:120,d:'金の竹を薄く打って、狐の毛で裏を張ってある'},
 {c:1,id:'kasm',t:'g',r:1,s:'waza',nm:'霞の羽織',fx:[['hp',1],['ki',2]],x:'yoi',dx:6,m:{siz:5,ke:4},st:8,su:140,d:'霧を織ったような羽織。刃が、すこし迷う'},
 {c:1,id:'hiwa',t:'a',r:1,s:'oni',nm:'火渡りの籠手',fx:[['asp',2],['gki',2]],x:'hike',dx:5,m:{kin:5,siz:2},st:7,su:120,d:'青竹を火であぶって編んだ籠手。狐火の中へ、手を入れられる'},
 {c:1,id:'hitm',t:'n',r:1,s:'oni',nm:'灯籠の根付',x:'hika',m:{ke:4,siz:2},st:4,su:90,d:'狐から預かった火が、まだ小さく燃えている'},
 {c:1,id:'tobo',t:'n',r:1,s:'waza',nm:'竹とんぼの根付',x:'tub',m:{kin:4,siz:1},st:4,su:90,d:'回すと、体がすこし軽くなる'});
/* --- 九尾・金葉の強さ --- */
Object.assign(SKV,{kogane:{c:1,v:36,pw:46,th:.68,two:1,hx:1.9,nm:'妖気'}});
/* ===== 任務 ===== */
const TGR=[[30,112,0,0],[112,120,0,1.2],[120,204,1.2,1.2]],TKF={fr:56,kb:1.1,sc:0xf5ecc8};
Object.assign(MSN,{
 bake:{rg:1,h:'化',nm:'化け狐の里',sub:'見破り',x:37,y:75,tg:1,s0:54,foes:['kitsune','kunoichi'],gear:'h',rw:{ke:6,men:3},su:170,st:7,bgm:'road',rk:S=>4-S.sv.er*2-G.falls,
  txt:'里の者にまぎれた狐を、七匹見つけて斬れ。人を斬ってはならない。',how:'影、しぐさ、そして「遅」。狐は、どこかでしっぽを出す。',
  va:{...TKF,fog:0xf0e2b0,sky:0xc9bd7c,sun:[.06,.22,26],sl:[1,.84,.52],gr:[[30,204,0,0]],ki:[],nf:1},
  in:[['','竹林のふもとの里。夕餉の煙が、まっすぐ立っている。'],['','だが、だれも笑わない。目だけで、隣をうかがっている。'],['kogane','うちの若い子たちが、いたずらをしているの。見つけたら、叱ってやって。'],['hero','今の、どこから……？'],['kogane','人を斬ったら、だめよ。三度まちがえたら、追い出されるから。']],
  out:[['','最後の狐が逃げていくと、里に、笑い声がもどった。'],['hero','（みんな、こわかったんだ。隣の人が、ほんとうに隣の人か）'],['kogane','よく見ていたわね。……あの人は、見ようともしなかった。札を、あげる。']]},
 kiri:{rg:1,h:'霧',nm:'霧の竹林',sub:'気配',x:28,y:38,tg:1,s0:54,foes:['kunoichi','yari','kusari'],solo:1,tl:1.2,hm:.56,cf:1.15,gear:'t',rw:{siz:6,yo:2},su:170,st:7,bgm:'road2',
  txt:'霧にひそむ者が、十五人。見えない刃を弾いて、引きずり出せ。',how:'斬っても、手ごたえはない。目が光ったら、直前に守って弾く。「遅」なら、影が見える。',
  va:{...TKF,fog:0xcdd6d2,sky:0xaebcba,sun:[.1,.3,18],sc:0xeef0ea,fr:19,sl:[.86,.94,.96],kb:1.2,gr:[[30,120,0,0],[123.4,204,0,0]],ki:[[121.7,2.7,2.4,.3]]},
  in:[['','自分の足もとも見えない。竹の葉から、雫が落ちる音だけがする。'],['hero','（だれか、いる。……ひとりじゃない）'],['kasa','坊や。見えないものは、聞けばいいの。わたしは、そうしてきたわ。']],
  out:[['','霧が、糸をほどくように晴れていった。'],['kasa','……耳の、いい子。母さまの帯の色を教えてくれた、お礼よ。'],['','傘の骨に、札がはさんであった。']]},
 tomo:{rg:1,h:'灯',nm:'狐火の道',sub:'火守り',x:52,y:57,tg:1,need:1,night:1,s0:54,foes:['kitsune','chochin','kasa'],gear:'a',rw:{ke:4,siz:4},su:180,st:8,bgm:'road2',
  txt:'狐から預かった火を、消さずに山の社まで運べ。灯籠は五つ。',how:'火は、ひとりでに細る。敵を斬ると育つ。走りすぎると、あおられて弱る。',
  va:{...TKF,fog:0x5a6480,sky:0x141a34,sun:[-.1,.28,20],sc:0xf3efe0,fr:58,sl:[.56,.66,1],kb:1.3,mt:[0x343c5a,0x414a6c,0x4f5982],gr:[[30,96,0,0],[96,108,0,1.4],[108,150,1.4,1.4],[150,162,1.4,2.8],[162,204,2.8,2.8]],ki:[[74,2.6,2.8,0],[124,4.1,2.6,.3]],grass:{r:[31,203],c:[.18,.22,.24,.09,.10,.11]}},
  in:[['kogane','この火を、山の社まで持っていってくれる？　今夜、消えそうなの。'],['hero','ぼくの手で、いいんですか。'],['kogane','火はね、守るだけだと細るのよ。燃やすものが、要るの。……わかる？'],['hero','……たたかえ、ってことですか。'],['kogane','ふふ。走るなら、ほどほどにね。']],
  out:[['','社の灯籠に火を移すと、山じゅうの灯が、順に目を覚ました。'],['hero','（あたたかい。……消えなくて、よかった）'],['kogane','昔ね。同じことを頼んだ男がいたの。あの人は、最後まで走ってしまった。']]},
 tame:{rg:1,h:'試',nm:'九尾の試し',sub:'手合わせ',x:69,y:78,tg:1,need:1,hud:1,s0:100,foes:['kitsune'],boss:'kogane',ms_:{kogane:{v:0,pw:22,hx:1}},gear:'o',rw:{ke:4,hi:2},su:170,st:7,rk:S=>4-S.sv.ng-G.falls,
  txt:'金葉の四つの技を、先に受けてみろ。傷を負わずに、二度ずつしのぐ。',how:'ここでの相手は、技だけを見せる。斬っても、傷はつかない。',
  va:{...TKF,fog:0xf0e0a6,sky:0xc2b070,sun:[.1,.2,28],sl:[1,.82,.46],gr:TGR,ki:[]},
  kata:[{k:'kSlash',nm:'飛ぶ爪',h:'飛んでくる爪を、当たる直前に守って<b>弾く</b>',say:'まずは、爪。目をそらさないで。'},{k:'kHalo',nm:'狐火の輪',h:'火の玉は、<b>横へ走りつづけて</b>かわす。弾き返してもいい',say:'次は、狐火。立ち止まった子から、焦げるの。'},{k:'kTail',nm:'尾の薙ぎ',h:'藍の円が縮んだら、<b>跳ぶ</b>',say:'尾が来るわ。足もとを、すくわれないで。'},{k:'kZone',nm:'追い火',h:'足もとの金の輪から、<b>走って</b>離れる',say:'最後よ。わたしの火は、あなたを追いかける。'}],
  talk:{pre:[['kogane','いらっしゃい。今日は、遊ぶだけ。',{s:'b1',nb:1}],['hero','遊ぶ……？'],['kogane','わたしの技は、四つ。ぜんぶ見せてあげる。覚えて帰ってね。'],['hero','どうして、そんなことを。'],['kogane','何も知らない子を斬るのは、もう、飽きたのよ。']],post:[['kogane','……。',{s:'k1',nb:1}]]},
  out:[['kogane','よくできました。体が覚えたものは、だれにも盗めないわ。'],['hero','あの、どうして戦うんですか。ぼくたち。'],['kogane','約束があるの。あの人が来たら、通さない。……弟子でもね。']]},
 sigu:{rg:1,h:'雨',nm:'時雨、本降り',sub:'一騎打ち',x:73,y:34,tg:1,need:2,s0:106,foes:['yari','kasa'],boss:'kasa',ms_:{kasa:{v:31,pw:38,th:.6,hx:2.5,two:1,nm:'傘'}},gear:'k',rw:{siz:5,kin:3,hi:1},su:220,st:10,
  txt:'色を取りもどした傘張りが、礼に、本気の傘を見せるという。',how:'傘が硬い。切れ味 31 で刃が通る。弾けば、傘が閉じる。',
  va:{...TKF,fog:0xb9c6c4,sky:0x7f9298,sun:[.1,.28,18],sc:0xe6ece8,fr:40,sl:[.80,.92,1],kb:1.15,gr:TGR,ki:[]},
  talk:{pre:[['kasa','坊や。今日の空、何色か当ててみて。',{s:'b1',nb:1}],['hero','……灰色。でも、ちょっとだけ、青。'],['kasa','正解。わたしにも、そう見えるの。だから、本気で相手をしてあげられる。'],['hero','お礼なら、お団子でいいです！',{i:'hero2',x:1}]],post:[['kasa','……まいったわ。傘が、三本とも折れちゃった。',{s:'k1',nb:1}],['hero','直すの、手伝います。'],['kasa','ふふ。狐さまの前で、その顔をしてごらんなさい。きっと、困るから。']]}},
 take:{rg:1,h:'刈',nm:'金竹の林',sub:'竹刈り',x:13,y:22,s0:54,foes:['tanuki','kitsune','yari'],rw:{},mt:['kin'],su:80,st:4,T:80,rk:S=>(S.got>4)+(S.got>8)+(S.got>12)+(S.got>16),
  txt:'夜明けのひととき、竹が金に光る。光った竹だけが、刀になる。',how:'光っているあいだに斬る。八十秒。四本つづけて刈ると、二本ぶんとれる。',
  va:{...TKF,fog:0xf6dd92,sky:0xd8a84e,sun:[.08,.14,40],sc:0xfbe08a,sl:[1,.78,.36],gr:[[30,204,0,0]],ki:[]}}});
/* --- 二ノ巻の地図に出る場所 --- */
RGN.push({no:'二ノ巻',tk:'札',tn:'社の札',go:'狐の社が開いた！',cl:'社へのぼる',bs:'kogane',f:'bake',k:[2.3,.34],nd:[20,4],tx:'九尾の狐・金葉。妖気をまとい、なまくらでは刃がすべる。',
 ad:()=>MS.n('tame')?'四つの技を、体で覚えた':'「九尾の試し」で、技を先に見ておける',art:()=>MAPB2(),
 pl:{tera:{h:'寺',nm:'荒れ寺',x:9,y:85,ty:'t'},iori:{h:'庵',nm:'時雨の庵',x:21,y:61,ty:'s',sm:'竹林の入口',tx:'傘張りの女の庵。まわりを、竹槍兵がうろついている。',mt:['kin','siz']},yasiro:{h:'社',nm:'狐の社',x:91,y:17,ty:'b'},moto:{h:'道',nm:'一ノ巻へ',x:10,y:43,ty:'r',to:0,tx:'紅蓮の峠へもどる道。赤鉄の谷も、手形の任務も、何度でも行ける。'}}});
const MAPB2=()=>{const bm=(x,y,h,c='#6f7a34')=>`<path d="M${x} ${y}V${y-h}" stroke="${c}" stroke-width="3.2"/><path d="M${x-3} ${y-h*.35}h6M${x-3} ${y-h*.68}h6" stroke="#e9d79a" stroke-width="1.6"/><path d="M${x} ${y-h*.72}q13 -9 21 -3q-11 1 -21 3zM${x} ${y-h*.95}q-14 -8 -21 0q11 -1 21 0zM${x} ${y-h}q9 -12 18 -9q-8 4 -18 9z" fill="${c}"/>`,G_=(x,y,w,h,c,o=1)=>`<path d="M${x-w} ${y}Q${x-w*.6} ${y-h*1.1} ${x} ${y-h}T${x+w} ${y}Z" fill="${c}" opacity="${o}"/>`,hs=(x,y,k=1)=>`<path d="M${x-13*k} ${y}h${26*k}v${-11*k}h${-26*k}zM${x-18*k} ${y-10*k}l${18*k} ${-14*k}l${18*k} ${14*k}z" fill="#5a4630"/>`;
  const R_=(n,f,s=5)=>{let q=s,o='';const r=()=>(q=q*16807%2147483647)/2147483647;for(let i=0;i<n;i++)o+=f(r,i);return o};
  return`<svg viewBox="0 0 640 390" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="mg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2e6b4"/><stop offset=".55" stop-color="#e3cf82"/><stop offset="1" stop-color="#b9a24c"/></linearGradient><filter id="mr"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="3" seed="9"/><feDisplacementMap in="SourceGraphic" scale="6"/></filter><filter id="mk2"><feGaussianBlur stdDeviation="9"/></filter></defs><rect width="640" height="390" fill="url(#mg)"/>
  <circle cx="470" cy="58" r="34" fill="#fff6d2" opacity=".85"/><g filter="url(#mr)">${G_(560,150,170,104,'#a79a50')}${G_(430,160,120,62,'#b5a75c')}${G_(300,120,130,54,'#c0b36a')}${G_(110,120,130,60,'#b2a658')}${G_(200,250,210,70,'#a39a4a',.8)}${G_(520,300,210,92,'#948b3e',.85)}${G_(320,400,360,78,'#857c36',.9)}
  <path d="M0 214C70 206 112 236 176 226S290 190 346 214S470 262 640 232" fill="none" stroke="#7fa6a4" stroke-width="15" opacity=".75"/><path d="M0 211C70 203 112 233 176 223S290 187 346 211S470 259 640 229" fill="none" stroke="#dcebe0" stroke-width="3" opacity=".8"/>
  <path d="M0 356C50 340 90 300 128 246C150 200 150 170 180 150C150 116 110 96 84 88M128 246C170 290 200 306 236 312C300 318 320 250 334 222C372 270 400 300 442 304C500 300 470 190 468 134C510 110 560 92 588 72M236 312C258 340 276 352 290 372" fill="none" stroke="#5f4522" stroke-width="5" stroke-dasharray="13 9" stroke-linecap="round" opacity=".75"/></g>
  <g opacity=".92">${R_(15,(r,i)=>bm(18+r()*150,86+r()*36,38+r()*24,i%3?'#8a7f2c':'#c79a26'))}${R_(16,(r,i)=>bm(120+r()*170,128+r()*44,30+r()*22))}${R_(12,(r,i)=>bm(372+r()*80,214+r()*60,32+r()*22,'#5f6c30'))}${R_(12,(r,i)=>bm(520+r()*110,250+r()*110,36+r()*26,'#67722f'))}</g>
  <g filter="url(#mk2)" fill="#f2f4ea"><ellipse cx="196" cy="146" rx="92" ry="17" opacity=".8"/><ellipse cx="150" cy="176" rx="70" ry="12" opacity=".7"/><ellipse cx="260" cy="168" rx="60" ry="11" opacity=".6"/></g>
  ${hs(206,352,.9)}${hs(262,362,1)}${hs(232,378,.8)}${hs(118,262,.8)}
  <g fill="#c8462f">${[[452,206],[458,186],[466,166],[484,146],[508,128],[532,112]].map(([x,y],i)=>`<path d="M${x-9} ${y}v-15h2.4v15zM${x+6.6} ${y}v-15h2.4v15zM${x-13} ${y-15}q13 -4 26 0v-3.4q-13 -4 -26 0zM${x-9} ${y-10}h18v2h-18z"/>`).join('')}</g>
  <path d="M30 358h34l-5 -12h-24zM26 347q21 -18 42 0z" fill="#3f332c"/></svg>`};
/* ===== 里の者：笠をかぶった、小さな人形 ===== */
const MURA={K:[0x6d7f8e,0x8a6a4a,0x77854e,0x9a5a50,0x62668c,0x8d7a9a],
  geo(i){const b=new Bake(),o={jit:.03},K=this.K[i%6],D=0x453a3a,S=0xe2b78e,W=0xd3b26e;for(const x of[-.11,.11]){b.add(CYL,T(x,.24,0,0,0,0,.078,.46,.078),D,o);b.add(BOX,T(x,.035,.05,0,0,0,.13,.07,.24),0x9a7c4c,o)}
    b.add(new THREE.CylinderGeometry(.19,.31,.66,12),T(0,.74,0,0,0,0,1,1,.86),K,o);b.add(SPH,T(0,1.13,0,0,0,0,.235,.22,.18),K,o);b.add(CYL,T(0,.94,0,0,0,0,.222,.11,.195),i%2?0xd9c7a0:0x3a3440,o);
    for(const e of[-1,1]){b.add(CYL,T(e*.255,1.00,.07,-.45,0,e*.24,.082,.44,.082),K,o);b.add(SPH,T(e*.305,.80,.17,0,0,0,.062,.062,.062),S,o)}b.add(BOX,T(0,1.19,.155,0,0,0,.11,.17,.05),0xf0e6d2,o);
    b.add(SPH,T(0,1.43,.01,0,0,0,.15,.17,.15),S,o);b.add(CONE,T(0,1.60,0,0,0,0,.40,.23,.40),W,o);b.add(CYL,T(0,1.49,0,0,0,0,.40,.02,.40),0xb8955a,o);b.add(BOX,T(0,1.34,.13,0,0,0,.20,.025,.06),0xb2322f,o);
    const k=i%4;if(k===0){b.add(CYL,T(0,1.0,-.30,.08,0,0,.20,.44,.15),0xb08a52,o);b.add(CYL,T(0,1.22,-.31,.08,0,0,.215,.05,.16),0x8a6a3c,o);for(let j=0;j<4;j++)b.add(SPH,T(-.10+j*.065,1.26+.03*(j%2),-.30,0,0,0,.06,.06,.06),0xc8612c,o)}
    else if(k===1){b.add(CYL,T(.36,.80,.17,0,0,.08,.022,1.45,.022),0x8a6a44,o);b.add(CONE,T(.42,.13,.17,Math.PI,0,0,.12,.30,.07),0xcaa860,o)}else if(k===2){b.add(SPH,T(-.05,.88,.27,0,0,0,.17,.14,.13),0x5d7f9a,o)}else{b.add(CYL,T(-.34,.62,.16,0,0,0,.10,.20,.10),0xe8dcc0,o);b.add(BOX,T(-.34,.75,.16,0,0,0,.02,.12,.02),0x5a4630,o)}
    return b.geo()},
  /* 遅いあいだだけ見える、しっぽと耳 */
  tail(){const b=new Bake(),o={jit:.03},C=0xd9862e;for(let j=0;j<8;j++){const u=j/7;b.add(SPH,T(.16+.50*Math.sin(u*1.9),.58+.62*u*u+.05,-.20,0,0,0,.10+.085*Math.sin(u*2.9),.13,.10+.06*Math.sin(u*2.9)),j>5?0xfff3dc:C,o)}for(const e of[-1,1]){b.add(CONE,T(e*.16,1.72,.02,0,0,e*-.22,.085,.24,.05),C,o);b.add(CONE,T(e*.16,1.70,.05,0,0,e*-.22,.045,.15,.03),0xfff3dc,o)}return b.geo()},
  /* 障子に映る影 */
  sil(fox,i){const g=new THREE.BufferGeometry(),V=[],add=(x,y,rx,ry,n=18,a0=0,a1=TAU)=>{for(let j=0;j<n;j++){const a=a0+(a1-a0)*j/n,c=a0+(a1-a0)*(j+1)/n;V.push(x,y,0,x+Math.cos(a)*rx,y+Math.sin(a)*ry,0,x+Math.cos(c)*rx,y+Math.sin(c)*ry,0)}},tri=(...p)=>V.push(p[0],p[1],0,p[2],p[3],0,p[4],p[5],0);
    tri(-.33,.06,.33,.06,0,1.5);tri(-.36,.35,.36,.35,0,1.45);add(0,1.02,.29,.34);add(0,1.42,.17,.19);if(fox){tri(-.25,1.50,-.05,1.60,-.23,1.92);tri(.25,1.50,.05,1.60,.23,1.92);for(let j=0;j<11;j++){const u=j/10;add(.22+.55*Math.sin(u*1.85),.42+.78*u*u,.10+.12*Math.sin(u*2.8),.12+.05*u,12)}}else tri(-.44,1.50,.44,1.50,0,1.84);
    if(!fox&&i%4===1)for(const d of[0,.03])tri(.36+d,.1,.40+d,.1,.44+d,1.5);g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));return g},
  mat(){return SHARED.silm||(SHARED.silm=new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'precision highp float;void main(){gl_FragColor=vec4(.40,.33,.27,.30);}'}))},
  wall(w){const b=new Bake(),o={jit:.02},F=0x4a3626;b.add(BOX,T(0,1.18,0,0,0,0,w,2.10,.05),0xf8ecc8,{jit:.005,m:0});for(let x=-w/2;x<=w/2+.01;x+=w/Math.round(w/2.1))b.add(BOX,T(x,1.2,.04,0,0,0,.12,2.4,.12),F,o);for(const y of[.10,2.30])b.add(BOX,T(0,y,.04,0,0,0,w+.1,.14,.12),F,o);b.add(BOX,T(0,.02,-.1,0,0,0,w+.3,.22,.5),0x6d6660,o);b.add(BOX,T(0,2.56,-.05,.16,0,0,w+.9,.10,1.15),0x5a4f58,o);b.add(BOX,T(0,2.70,-.55,0,0,0,w+.9,.12,.24),0x453c46,o);return b.geo()}};
Object.assign(MS,{
  /* ===== 化け狐の里 ===== */
  i_bake(S){S.sv.g=S.sv.g||0;S.sv.er=S.sv.er||0;S.sv.f=S.sv.f||0;const sh=SHARED.shm||(SHARED.shm=inkMat({})),pk=(n,k)=>{const L=[...Array(n).keys()],o=[];while(o.length<k)o.push(L.splice(Math.random()*L.length|0,1)[0]);return o};
    S.G=[[72,3,['k']],[102,4,['m']],[132,4,['s','s']],[176,5,['k','m','s']]].map(([s,n,t],g)=>{const fx=pk(n,t.length),kage=t.includes('k'),V=[],w=n*2.9+1.6,y=groundY(s);let wl=null;if(kage){const m=wl=this.add(new THREE.Mesh(MURA.wall(w),sh));m.own=1;PATH.pos(s,-2.15,y,m.position);m.rotation.y=PATH.ang(s)}
      for(let i=0;i<n;i++){const q=s+(i-(n-1)/2)*2.9,j=g*5+i*3,m=this.add(new THREE.Mesh(MURA.geo(j),sh));m.own=1;const k=(j%7===3)?.78:1;m.scale.setScalar(1.02*k);const v={s:q,g,m,k,j,d:-.75,y:groundY(q),fox:fx.includes(i)?t[fx.indexOf(i)]:'',st:g<S.sv.g?'x':'on',t:R(0,3),n:R(1,3)};m.visible=v.st==='on';
        if(kage){const q_=new THREE.Mesh(MURA.sil(v.fox==='k',j),MURA.mat());wl.add(q_);S.o.push(q_);q_.own=1;v.sh=q_;q_.scale.setScalar(1.08*k);q_.position.set((i-(n-1)/2)*2.9+.95,.12,.034)}if(v.fox==='s'){const f=this.add(new THREE.Mesh(MURA.tail(),sh));f.own=1;f.visible=false;v.tl=f;v.ey=[-1,1].map(()=>{const e=orbM('gold',.13);e.visible=false;return this.add(e)})}V.push(v)}return{s,V,n:t.length}})},
  s_bake(S,dt){const H=G.hero,g=S.G[S.sv.g];if(!S.on_&&g&&H.s>g.s-8.5&&!S.end){S.on_=1;G.lock=this.ring(g.s,10.5);S.sv.s=Math.max(54,g.s-7);S.sub=0;CINE.sub('kogane',['影は、嘘をつけないの。後ろの障子を、よく見て。','人はね、耳のうしろを、せわしなく掻いたりしないのよ。','時をゆるめてごらんなさい。しっぽの先まで、見えるから。','最後は三匹。ひとつずつ、べつの隠れかたをしてるわ。'][S.sv.g]);G.hint(`この中に、狐が <b>${KN[g.n]}匹</b>。見つけて斬れ`,5)}
    for(const G_ of S.G)for(const v of G_.V){if(v.st==='x')continue;v.t+=G.rdt||dt;v.n-=dt;const m=v.m;let rz=.02*Math.sin(v.t*1.3+v.j),y=0,ry=.25*Math.sin(v.t*.5+v.j*2),rx=0;
      if(v.st==='run'){v.d-=dt*6;v.s+=dt*v.dr*3.5;y=Math.abs(Math.sin(v.t*13))*.14;ry=Math.PI;if(v.d<-9){v.st='x';m.visible=false;if(v.sh)v.sh.visible=false}}
      else if(v.st==='fall'){v.ft+=dt;const k=clamp(v.ft/.18);rx=-1.35*k*(1-clamp((v.ft-1.6)/.4));if(v.ft>2.05)v.st='on'}
      else if(v.fox==='m'){/* 耳のうしろを、せわしなく掻く */if(v.n<0)v.n=R(2.2,3.3);if(v.n<.55){rz+=.20*Math.sin(v.t*46);y=.05*Math.abs(Math.sin(v.t*23))}}
      else{/* 人は、ゆっくりおじぎをする */if(v.n<0)v.n=R(3.2,5.5);if(v.n<1.3)rx=.34*Math.sin((1.3-v.n)/1.3*Math.PI)}
      PATH.pos(v.s,v.d,v.y+y,m.position);const a=PATH.ang(v.s);m.rotation.set(rx,a+ry,rz);
      if(v.sh&&v.st!=='run')v.sh.rotation.z=rz*.8+(v.fox==='k'?.035*Math.sin(v.t*3.2):0);
      if(v.tl){const on=v.st==='on'&&(G.slowOn||KOKU.iss);v.tl.visible=!!on;v.ey.forEach((e,i)=>{e.visible=!!on;if(on){PATH.pos(v.s+(i?.06:-.06),v.d+.20,v.y+1.44*v.k,e.position);e.quaternion.copy(cam.quaternion)}});if(on){v.tl.position.copy(m.position);v.tl.rotation.copy(m.rotation);v.tl.scale.copy(m.scale)}}}
    if(S.wv&&!G.foes.some(f=>!f.dead)){S.wv=0;const q=S.G[S.sv.g],left=q.V.some(v=>v.fox&&v.st==='on');if(!left){G.lock=null;S.on_=0;S.sv.g++;for(const v of q.V)if(v.st==='on'){v.st='run';v.dr=v.s>q.s?1:-1}if(S.sv.g>=4)this.win();else{$('go').classList.add('on');G.later(2.4,()=>$('go').classList.remove('on'))}}}},
  h_bake(S,h,a){if(S.wv||!S.on_||S.end)return;if(a.hm)return;const q=S.G[S.sv.g],c=h.s+h.face*.9,v=q.V.filter(v=>v.st==='on'&&Math.abs(v.s-c)<1.25&&(v.s-h.s)*h.face>-.5).sort((x,y)=>Math.abs(x.s-c)-Math.abs(y.s-c))[0];if(!v)return;a.hm=1;
    if(v.fox){v.st='x';v.m.visible=false;if(v.sh)v.sh.visible=false;if(v.tl){v.tl.visible=false;v.ey.forEach(e=>e.visible=false)}S.sv.f++;SFX.puff();SFX.hen();G.stop(.10);G.jolt(.5,h.face,.9);FX.splash(v.s,v.y+1,26,'gold',7,h.face,.4);FX.splash(v.s,v.y+1,16,'paper',5,0,.45);G.pop('見破った！',v.s,v.y+2.5,'r',1);RPG.mat('ke',1,v.s,v.y+3);h.ki=clamp(h.ki+.25);S.wv=1;const g=S.sv.g,k=S.sv.f;this.spawn([['kitsune',v.s,{from:'x',el:1}],...(g?[['kitsune',v.s+5,{from:'drop'}]]:[]),...(g>1?[['kunoichi',v.s-5]]:[]),...(g>2&&k>5?[['kunoichi',v.s+6]]:[])]);for(const o of q.V)if(o.st==='on'&&!o.fox)o.n=1.3;return}
    /* 人だった */S.sv.er++;v.st='fall';v.ft=0;v.t=0;h.atk=null;h.vs=-h.face*5;G.combo=0;SFX.hurt();G.jolt(.5,h.face,.8);FX.dust(v.s,v.y,8);G.pop('痛いっ！',v.s,v.y+2.4,'r');h.ki=Math.max(0,h.ki-.3);if(S.sv.er>=3){this.fail('里の者を、三人も斬った。影、しぐさ、そして「遅」。斬る前に、よく見ろ。');S.sv.er=0}else CINE.sub('hero',['ご、ごめんなさい！','ああっ、また……！'][S.sv.er-1])},
  t_bake(S){return[`狐 ${KN[Math.min(7,S.sv.f)]}／七`,S.sv.f/7,S.sv.er?`まちがい ${KN[S.sv.er]}（三で追い出される）`:S.wv?'正体をあらわした！':'斬る前に、よく見ろ']},

  /* ===== 霧の竹林 ===== */
  i_kiri(S){S.sv.w=S.sv.w||0;S.N=15;S.P=[72,104,138,172];S.W=[[[['kunoichi',5]],[['yari',-6],['kunoichi',6]]],[[['yari',6],['kusari',-6]],[['kunoichi',5],['yari',-6]]],[[['kunoichi',-5],['kunoichi',5]],[['kusari',6],['yari',-6]]],[[['yari',6],['kusari',-6]],[['kunoichi',5],['kunoichi',-5,{el:1}]]]];S.sv.n=S.W.slice(0,S.sv.w).flat(2).length;S.ey=[0,1,2,3].map(()=>{const e=orbM('red',.17);e.visible=false;return this.add(e)})},
  /* 姿が見えている時 */
  seen_(f){return f.rv>0||f.st==='dizzy'||f.st==='hurt'||f.st==='fly'||f.st==='x'||f.frz>0},
  s_kiri(S,dt){const H=G.hero;if(!S.wv&&!S.end&&S.sv.w<4&&H.s>S.P[S.sv.w]-3){const s=H.s;G.lock=this.ring(s,8.5);S.wi=0;S.wv=S.W[S.sv.w];S.c0=s;this.mist(S);SFX.tel('lo')}
    else if(S.wv&&!G.foes.some(f=>!f.dead)){S.wi++;if(S.wi<S.wv.length)this.mist(S);else{S.wv=null;G.lock=null;S.sv.w++;S.sv.s=H.s;if(S.sv.w>=4)this.win();else{$('go').classList.add('on');G.later(2.4,()=>$('go').classList.remove('on'))}}}
    const slow=G.slowOn||KOKU.iss;let e=0;for(const f of G.foes){if(f.dead||f.boss)continue;if(f.rv>0)f.rv-=dt;const v=this.seen_(f),u=f.pu.u.gh.value;if(v){u.w=0;f.pu.g.visible=true;continue}
      if(slow){f.pu.g.visible=true;u.set(.42,.58,.68,.34)}else{f.pu.g.visible=false;f.shd.visible=false;u.w=0}f.ft_=(f.ft_||R(0,.5))-dt;if(f.ft_<0&&f.st==='walk'){f.ft_=.55;FX.p(f.s,f.y+.15,R(-.2,.3),{vs:R(-.5,.5),vy:R(.3,.8),c:'paper',sz:R(.05,.10),life:.5})}
      if((f.st==='tel'||f.st==='atk')&&e<4){if(!f.ge){f.ge=1;SFX.glint()}const o=S.ey[e++];o.visible=true;PATH.pos(f.s+f.face*.12,.35,f.y+f.h*.80,o.position);o.quaternion.copy(cam.quaternion);o.scale.setScalar(.15+.10*clamp(f.st==='tel'?f.t/f.telD:1))}else f.ge=0}
    for(;e<4;e++)S.ey[e].visible=false;if(Math.random()<dt*9)FX.p(H.s+R(-9,9),H.y+R(.2,2.6),R(-3,1.2),{vs:R(-.8,-.2),vy:R(-.05,.12),c:'paper',sz:R(.10,.24),life:R(.9,1.6)})},
  mist(S){const L=this.ring(S.c0,8.5);for(const[n,d,o]of S.wv[S.wi]){const s=this.at(clamp(G.hero.s+d,L[0]+.9,L[1]-.9));this.spawn([[n,s,{from:'x',...(o||{})}]]);const f=G.foes.at(-1);f.pu.g.visible=false;f.cool=R(.5,1.3)}},
  k_kiri(S){S.sv.n++;const H=G.hero;if(S.sv.n%2===0&&H.hp<ST.mhp){H.hp++;SFX.get();G.pop('霧が、すこし晴れた',H.s,H.y+2.9,'g')}},
  t_kiri(S){const n=Math.max(0,S.N-S.sv.n);return[`気配 のこり ${n}`,1-S.sv.n/S.N,S.wv?G.slowOn?'影が見える':'目が光ったら、弾け':'先へ']},

  /* ===== 狐火の道 ===== */
  i_tomo(S){S.sv.l=S.sv.l||0;S.fl=S.sv.fl||1;S.P=[86,112,138,164,192];S.L=S.P.map((s,i)=>{const b=new Bake();toroG(b);const m=this.add(new THREE.Mesh(b.geo(),SHARED.shm||(SHARED.shm=inkMat({}))));m.own=1;const y=groundY(s);PATH.pos(s,-.6,y,m.position);m.rotation.y=PATH.ang(s);m.scale.setScalar(i===4?1.5:1.1);const f=orbM('fire',i===4?1.2:.8);PATH.pos(s,-.55,y+(i===4?1.95:1.42),f.position);this.add(f);f.visible=i<S.sv.l;return{s,y,f}});S.orb=this.add(orbM('fire',.6));S.h0=null;S.dk=.9;S.nx=1.5;S.rn=[[94,110],[146,160]]},
  s_tomo(S,dt){const H=G.hero,rain=S.rn.some(r=>H.s>r[0]&&H.s<r[1]),fast=H.sv>5.2;if(!S.end&&!H.dead){S.fl-=dt*.056*(fast?1.75:1)*(rain?1.55:1);if(S.h0!=null&&H.hp<S.h0)S.fl-=.10*(S.h0-H.hp)}S.h0=H.hp;
    if(rain&&!S.rs){S.rs=1;CINE.sub('kogane','雨よ。火が、弱るわ。斬って、燃やして。')}if(!rain)S.rs=0;if(rain)for(let i=0;i<3;i++)FX.p(H.s+R(-10,10),H.y+R(3,6),R(-3,2),{vs:-1.5,vy:-15,g:0,c:'blue',sz:R(.02,.045),life:.42});
    const k=clamp(S.fl,0,1.2);PATH.pos(H.s-H.face*.62,.15,H.y+1.85+.08*Math.sin(G.rt*3.1),S.orb.position);S.orb.quaternion.copy(cam.quaternion);S.orb.scale.setScalar((.22+.62*k)*(1+.06*Math.sin(G.rt*17)));S.orb.visible=!S.end&&k>0;if(Math.random()<dt*(4+8*k))FX.p(H.s-H.face*.62+R(-.1,.1),H.y+2,.1,{vy:R(.5,1.4),g:-.4,c:'fire',sz:R(.015,.045),life:R(.3,.7)});
    for(const[i,t]of S.L.entries()){t.f.quaternion.copy(cam.quaternion);if(i<S.sv.l&&Math.random()<dt*4)FX.p(t.s+R(-.2,.2),t.y+1.6,-.4,{vy:R(.5,1.1),g:-.4,c:'fire',sz:R(.02,.05),life:R(.4,.8)})}
    const near=S.L.some((t,i)=>i<S.sv.l&&Math.abs(t.s-H.s)<8);S.dk=damp(S.dk,S.end?0:clamp(.99-.40*k-(near?.14:0),.40,.96),4,G.rdt);this.dark(S.dk);
    if(S.fl<.25&&!S.wn&&!S.end){S.wn=1;SFX.tel('lo');G.hint('火が消えそうだ。<b>斬って</b>、燃やせ',3)}if(S.fl>.4)S.wn=0;
    if(S.fl<=0&&!S.end){S.orb.visible=false;SFX.puff();this.fail('火が消えた。敵を斬れば、火は育つ。走りつづけると、あおられて細る。');return}
    if(S.lk&&!G.foes.some(f=>!f.dead)){S.lk=0;G.lock=null}
    const t=S.L[S.sv.l];if(t&&!S.lk&&!S.end&&Math.abs(H.s-t.s)<1.5){S.sv.l++;t.f.visible=true;SFX.fire();SFX.elm('fire',1);FX.splash(t.s,t.y+1.5,26,'fire',6,0,.35);G.jolt(.25,1,.5);S.fl=Math.min(1.1,S.fl+.30);S.sv.fl=Math.max(.75,S.fl);S.sv.s=t.s;G.pop(`灯籠 ${KN[S.sv.l]}／五`,t.s,t.y+3,'g',1);if(S.sv.l>=5){this.win();return}
      if(S.sv.l===2||S.sv.l===4){S.lk=1;G.lock=this.ring(t.s+3,9);G.later(.5,()=>{if(this.on!==S||S.end)return;const s=H.s,q=S.sv.l===4;this.spawn([['kitsune',s+5],['kitsune',s-5],['chochin',s+7],...(q?[['kasa',s-6],['kitsune',s,{from:'drop',el:1}]]:[['kitsune',s+3,{from:'drop'}]])])})}}
    S.nx-=dt;const al=G.foes.filter(f=>!f.dead).length;if(!S.lk&&!S.end&&S.nx<0&&al<3){S.nx=R(1.5,2.5);const P=['kitsune','kitsune','kitsune','chochin',S.sv.l>1?'kasa':'kitsune'],n=P[Math.random()*P.length|0];this.spawn([[n,this.at(H.s+(Math.random()<.8?1:-1)*R(5.5,8.5)),{from:Math.random()<.5?'drop':'back'}]])}},
  k_tomo(S,f){if(S.end)return;const n=.11+.004*Math.min(20,G.combo);S.fl=Math.min(1.15,S.fl+n);SFX.fire();FX.splash(f.s,f.y+1.2,12,'fire',5,0,.28);G.pop('火が育った',G.hero.s,G.hero.y+3,'g')},
  t_tomo(S){return[`狐火 ${Math.max(0,Math.ceil(S.fl*100))}`,clamp(S.fl),`灯籠 ${KN[S.sv.l]}／五`]},

  /* ===== 九尾の試し ===== */
  i_tame(S){S.sv.i=S.sv.i||0;S.sv.ng=S.sv.ng||0;S.c=0;S.an=-1},
  s_tame(){$('boss').classList.remove('on')},
  *tame3(b){const S=this.on,H=G.hero;b.st='act';b.lk=0;b.pass=0;b.cl=0;b.cm=0;b.op=0;b.bgO=0;b.rcT=0;b.P({},8);if(!b.f1){b.f1=1;yield .9}if(S.end||S.sv.i>=4){b.gp('K',10);yield .5;return}
    const K=S.def.kata[S.sv.i];if(S.an!==S.sv.i){S.an=S.sv.i;S.c=0;banner(KN[S.sv.i+1]+'の技',K.nm);CINE.sub('kogane',K.say);G.hint(K.h,7);yield 1.9}
    if(K.k==='kTail'){if(AR.D()>5)yield*b.close3(3.4)}else if(AR.D()<3.4)yield*b.shift();
    const h0=H.hp;b.big(K.k);yield .25;b.cm=1;yield*b[K.k]();b.cm=0;b.bgO=0;let w=0;while(w<2.4&&G.shots.some(q=>q.own===b&&!q.dead&&!q.ref)){w+=b.dt;yield 0}yield .55;if(S.end)return;
    if(H.hp>=h0&&!H.dead){S.c++;SFX.up();G.pop(S.c>1?'見切った！':'よし',H.s,H.y+2.8,'g',1);if(H.hp<ST.mhp)H.hp++;H.ki=clamp(H.ki+.2)}else if(!H.dead){S.sv.ng++;CINE.sub('kogane',['ふふ。もう一度、ゆっくり見て。','あせらないの。はじめの動きを、覚えて。','いいのよ。痛いうちに、覚えるものだから。'][Math.random()*3|0])}
    if(S.c>=2){S.sv.i++;if(S.sv.i>=4){yield .4;this.win();while(1)yield 1}}b.P({},9);yield*b.stalk(.5)},
  t_tame(S){const K=S.def.kata[Math.min(3,S.sv.i)];return[S.sv.i>3?'四つとも、見切った':`${K.nm} ${KN[S.c]}／二`,(S.sv.i*2+Math.min(2,S.c))/8,'傷を負わずに、しのげ']},
  t_sigu(){return['',null,'']},

  /* ===== 金竹の林 ===== */
  i_take(S){S.T=S.def.T;S.got=0;S.nx=.6;S.fx=4;const sh=SHARED.shm||(SHARED.shm=inkMat({})),mk=g=>{const b=new Bake(),o={jit:.03},C=g?0xf2c440:0x93a14c,N=g?0xfff0b0:0xcfd08a,L=g?0xffdc6a:0x7e8f40;for(let i=0;i<7;i++){b.add(CYL,T(0,.44+i*.88,0,0,0,0,.115-.006*i,.86,.115-.006*i),C,o);b.add(CYL,T(0,.88+i*.88,0,0,0,0,.128-.006*i,.045,.128-.006*i),N,o)}for(let i=0;i<9;i++){const a=i*2.4,y=3.2+i*.34;b.add(CONE,T(Math.cos(a)*.36,y,Math.sin(a)*.22,0,0,Math.cos(a)>0?-1.9:1.9,.055,.62,.02),L,o)}return b.geo()},g0=mk(0),g1=mk(1);S.free=[g0,g1];S.o.push({free(){g0.dispose();g1.dispose()}});
    S.B=Array.from({length:20},(_,i)=>{const s=58+i*7+rr(-1.2,1.2),y=groundY(s),d=-.85-.35*(i%2),q={s,y,d,t:0,g:0,c:0,a:this.add(new THREE.Mesh(g0,sh)),b:this.add(new THREE.Mesh(g1,sh)),o:this.add(orbM('gold',1.5))};for(const m of[q.a,q.b]){PATH.pos(s,d,y,m.position);m.rotation.y=PATH.ang(s)+i}PATH.pos(s,d+.1,y+1.5,q.o.position);q.b.visible=q.o.visible=false;return q})},
  s_take(S,dt){const H=G.hero;S.T-=dt;for(const q of S.B){if(q.c>0){q.c-=dt;const k=6.5-q.c;if(k<.5){q.b.visible=true;q.b.rotation.z=-q.dr*1.45*(k/.5)*(k/.5)}else if(q.b.visible&&!q.g){q.b.visible=false;q.b.rotation.z=0}if(q.c<1){q.a.visible=true;q.a.scale.set(1,clamp(1-q.c),1)}if(q.c<=0)q.a.scale.set(1,1,1);continue}
      if(q.g>0){q.g-=dt;q.o.quaternion.copy(cam.quaternion);q.o.scale.setScalar(1.3+.2*Math.sin(G.rt*9));if(Math.random()<dt*14)FX.p(q.s+R(-.3,.3),q.y+R(.4,3.4),q.d+.3,{vy:R(.3,1),g:-.3,c:'gold',sz:R(.02,.06),life:.6});if(q.g<=0){q.b.visible=q.o.visible=false;q.a.visible=true;S.cn=0}}}
    S.nx-=dt;if(S.nx<0&&!S.end){S.nx=Math.max(1.35,2.3-(S.cn||0)*.10);const L=S.B.filter(q=>q.g<=0&&q.c<=0&&Math.abs(q.s-H.s)<17&&Math.abs(q.s-H.s)>2.5),q=L[Math.random()*L.length|0];if(q){q.g=2.9;q.b.visible=q.o.visible=true;q.b.rotation.z=0;q.a.visible=false;SFX.tink()}}
    S.fx-=dt;if(S.fx<0&&G.foes.filter(f=>!f.dead).length<3){S.fx=R(3.5,5.5);const P=['tanuki','kitsune','yari'];this.spawn([[P[Math.random()*3|0],this.at(H.s+(Math.random()<.5?-1:1)*R(4,7)),{from:Math.random()<.5?'drop':'back'}]])}if(S.T<=0)this.win()},
  h_take(S,h,a){for(const q of S.B){if(q.c>0||a.hit.has(q)||Math.abs(q.s-h.s-h.face*.5)>a.r*.72)continue;a.hit.add(q);if(q.g>0){q.g=0;q.c=6.5;q.dr=h.face;q.o.visible=false;S.cn=(S.cn||0)+1;S.got++;h.ki=clamp(h.ki+.12);SFX.slash(1);SFX.hit(1);SFX.up();G.stop(.06);G.jolt(.34,h.face,.7);FX.splash(q.s,q.y+1,22,'gold',7,h.face,.3);RPG.mat('kin',S.cn%4===0?2:1,q.s,q.y+2.6);if(S.cn>1)G.pop(`${S.cn}連`,h.s,h.y+3,'g')}else if(!(S.tk_>G.rt)){S.tk_=G.rt+.5;SFX.tink();FX.splash(q.s,q.y+1,5,'leaf',4,0,.14);G.pop('光っていない',q.s,q.y+2.4,'n su')}}},
  t_take(S){return[`のこり ${Math.max(0,Math.ceil(S.T))}秒`,S.T/S.def.T,`金の竹 ${S.got}${S.cn>1?'　'+S.cn+'連':''}`]}});
/* 霧の中では、姿を引きずり出すまで斬れない。試しでは、傷がつかない */
{const h0=Ene.prototype.hurt;Ene.prototype.hurt=function(d,dir,o){if(MS.on&&MS.on.id==='kiri'&&!MS.seen_(this)&&!G.slowOn&&!o.iss&&!o.sp&&!o.chain&&!o.refl&&this.st!=='fly'){if(!(this.mt_>G.rt)){this.mt_=G.rt+.6;SFX.swish();G.pop('手ごたえがない',this.s,this.y+2.3,'n su')}return}if(MS.on&&MS.on.id==='kiri')this.rv=Math.max(this.rv||0,1.2);h0.call(this,d,dir,o)};
 const a0=Ene.prototype.pickAtk;Ene.prototype.pickAtk=function(ad){if(MS.on&&MS.on.id==='kiri'){const L=this.E.atk.filter(a=>a.rc);if(L.length)return L[Math.random()*L.length|0]}return a0.call(this,ad)};
 const k0=DUEL.take;DUEL.take=function(H,dir,src,hv){const r=k0.call(this,H,dir,src,hv);/* 受けただけでも、すこしの間は見える */if(r&&src&&src.E&&MS.on&&MS.on.id==='kiri')src.rv=Math.max(src.rv||0,1.5);return r};
 const p0=Ene.prototype.opened;Ene.prototype.opened=function(t){if(MS.on&&MS.on.id==='kiri'){if(!MS.seen_(this)){G.pop('見えた！',this.s,this.y+this.h+.5,'r');FX.splash(this.s,this.y+1,16,'paper',6,0,.4)}this.rv=4.2}p0.call(this,t)};
 const P=Boss.prototype,t0=P.turn3,b0=P.hurt;P.turn3=function*(){if(MS.on&&MS.on.id==='tame'&&!G.tr){yield*MS.tame3(this);return}yield*t0.call(this)};
 P.hurt=function(d,dir,o){if(MS.on&&MS.on.id==='tame'){if(!(this.nt_>G.rt)){this.nt_=G.rt+.8;SFX.tink();G.pop('手合わせ',this.s,this.y+this.h*.7,'n su')}return}b0.call(this,d,dir,o)}}
/* ===== 九尾・金葉、本気の二本目 ===== */
BIGN.kMai='九尾の舞';
Object.assign(Boss.prototype,{*kMai(){SFX.roar('kogane');G.focus=Math.max(G.focus||0,.3);yield*this.kTail();if(this.st==='dizzy')return;yield*this.kSlash();if(this.st==='dizzy')return;yield*this.kZone();if(this.st==='dizzy')return;yield*this.kTail();this.op=1.5;this.P({to:12,hd:14,y:-20},9);yield 1.3}});
{const i0=GIM.kogane.init;GIM.kogane.init=function(b){i0.call(this,b);WAZA.mark2(b);if(b.skv&&ST.cut<b.skv)tip('kogane2','<b>妖気</b>で刃がすべる。弾きと兜割りで割るか、刀を鍛えて出直せ',6)};
 GIM.kogane.turn=function*(b){if(!b.r2)return false;const p=b.hp/b.max;if((b.ogN|0)<1&&b.r2t>4||(b.ogN|0)<2&&p<.6||(b.ogN|0)<3&&p<.3){b.ogN=(b.ogN|0)+1;b.lm='kMai';b.big('kMai');yield .3;b.cm=1;yield*b.kMai();b.cm=0;b.bgO=0;return true}return false}}
/* ===== 物語のつなぎ ===== */
MID[1].post.push(['kasa','狐さまに会うなら、社の札が三枚いるわ。……竹林は、いま、狐に化かされてる。気をつけてね。']);
HUBH[1].push(['','縁側に、竹の皮の包み。団子の下に、竹林の地図が敷いてあった。'],['guren','狐の妖気は、なまくらでは斬れんぞ。竹林の物で、刀も鎧も打ち直せ。'],['hero','「出陣」から、二ノ巻の地図へ。……行ってきます。']);
