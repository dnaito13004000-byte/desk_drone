'use strict';
/* ===== 極め：ボス戦の必殺技 =====
   放った瞬間に時が止まり、間合いを詰めて、必ず当てる。段ごとに見せ方が変わる
   一段 薙ぐ／二段 下から打ち上げる／三段 まわりを駆けて渦に巻く／四段 三度駆け抜けて、納めた時に斬れる／五段 空から落とす */
const KMT={water:[.26,.44,.74],fire:[.62,.30,.22],thunder:[.46,.38,.26],wind:[.30,.52,.40],ice:[.40,.54,.74],shadow:[.34,.24,.52]};
const KMC={water:[.25,.72,1.25],fire:[1.25,.48,.14],thunder:[1.2,.86,.3],wind:[.45,1.1,.7],ice:[.6,.95,1.3],shadow:[.7,.35,1.3]};
const KIM={on:null,was:0,
  /* ボスと向き合っている時だけ。修行と心の中では、いつもの形で出す */
  fit(){const b=G.boss;return !!(AR.fight()&&b&&b===AR.B&&!G.tr&&!MIND.on)},
  /* 出してもむだになる間は、ゲージを使わずに待つ */
  busy(){const b=G.boss;return!!(this.on||['enter','intro','dead'].includes(b.st)||b.dead||b.nhn||G.koT>0||G.talk||G.lockUp||KOKU.iss||G.henT>0)},
  go(){const H=G.hero,b=G.boss,el=SP.el(),n=G.dan=clamp(G.dan||1,1,5);G.art=0;if(KOKU.n)KOKU.flush();if(b.st==='dead'||b.gone&&b.nhn||H.dead)return true;
    const dz=b.st==='dizzy',fin=b.fin;MIND.calm(b);this.still(b,dz);IN.latch=false;IN.b.a=0;hintT=.01;
    const D0=AR.D(),a0=AR.ha,nx=Math.sin(a0),nz=Math.cos(a0),mx=(AR.hw.x+AR.bw.x)/2,mz=(AR.hw.z+AR.bw.z)/2,sg=(AR.CX-mx)*nx+(AR.CZ-mz)*nz>=0?1:-1;
    this.on={n,el,b,dz,fin,t:0,w:0,p:24*ST.atk*(1+G.ch*.05+G.loop*.3)*SPM[n],a0,sg,D0,c:b.r+1.15,k:clamp(b.h/2.2,1,1.7),sh:'a',st:0,y:null,th:0,ps:'iai',pk:26,sp:.03,km:0,kmT:1,co:null,sk:this.seen===G.boss?1:0};this.seen=b;this.on.co=this.play();
    H.atk={k:'sp',n,el,t:0,d:99,air:false,hang:0};H.crouch=false;H.cT=0;H.gd=false;H.vs=H.vd=0;H.vy=0;H.y=AR.y;H.gnd=true;H.hurtT=0;
    SFX.art();SFX.slowOn();CINE.bars(1);stage.classList.add('kim');{const c=KMT[el];INK.u.uKm.value.set(c[0],c[1],c[2],0)}G.dan=Math.min(5,n+1);G.spn=(G.spn||0)+1;return true},
  still(b,dz){b.st=dz?'dizzy':'act';if(dz){if(!b.K('dizzy'))b.P({to:12,hd:20,y:-14,aF:24,eF:12,aB:-10},8)}b.co=(function*(){while(1)yield 0})();b.w=0},
  /* 世界の速さ [相手, 自分] */
  sp(){return[this.on.sp,1]},
  cut(s){const M=this.on;M.sh=s;M.st=0},
  step(dt){const M=this.on;if(!M)return;const H=G.hero,b=M.b;if(!AR.on||H.dead||G.mode!=='play'&&G.mode!=='pause'){this.clear();return}M.t+=dt;M.st+=dt;G.cine=Math.max(G.cine,.12);H.pas=.3;H.inv=0;H.hurtT=0;M.km=damp(M.km,M.kmT,12,dt);INK.u.uKm.value.w=M.km;IN.atk=IN.jump=IN.hen=IN.art=0;
    M.w-=dt;let g=0;while(M.w<=0&&this.on===M&&g++<5){const r=M.co.next();if(r.done){this.end();return}M.w+=Math.max(r.value||.0001,.0001)}if(this.on!==M)return;
    H.vs=H.vd=0;if(M.y!=null){H.y=AR.y+M.y;H.vy=0;H.gnd=M.y<=.01}AR.frameH();H.hist.length=0},
  /* 忍者を置く。a は相手から見た向き（a0+π がもとの側）、d は相手からの距離 */
  at(a,d){const B=AR.bw;AR.hw.x=B.x+Math.cos(a)*d;AR.hw.z=B.z-Math.sin(a)*d;AR.frameH()},
  *tw(T,f){let q=0;while(q<T){q+=G.rdt||.016;f(clamp(q/T));yield .0001+(G.rdt||.016)*.999}f(1)},
  /* 当てる。相手がどこにいても、受けていても、届く */
  hit(f,big){const M=this.on,b=M&&M.b;if(!b||b.dead||b.st==='dead'||b.gone||M.x)return false;const d=M.p*f,el=M.el,h0=b.hp;G.strike(b,d,1,{raw:1,big,sp:1});M.dm=(M.dm||0)+Math.max(0,h0-Math.max(0,b.hp));
    const p=new THREE.Vector3(AR.bw.x,b.y+b.hc,AR.bw.z);IRO.flash(p,KMC[el],8,big?.45:.25,big?3.2:1.8);elDots(el,b.s,b.y+b.hc,1,0,360,b.r+.5,.9,0,.06,big?2.6:1.1);if(big){if(el==='fire')RPG.burn(b,d*.16);else if(el==='ice')RPG.freeze?.(b,1.2)}
    if(b.st==='dead'||b.gone){M.x=1;return true}this.still(b,M.dz);b.pu.r3&&b.pu.r3.hit(big?1.1:.6,this.hs=-(this.hs||1));return true},
  lamp(y,k=2.2,r=6,d=.4){const M=this.on;IRO.flash(new THREE.Vector3(AR.hw.x,AR.y+y,AR.hw.z),KMC[M.el],r,d,k)},
  /* 走った跡に残る、地を這う流れ */
  trail(a,b_,o={}){const M=this.on,dx=b_.x-a.x,dz=b_.z-a.z,l=Math.hypot(dx,dz)||1,fr=AR.mk(a.x,a.z,Math.atan2(-dz,dx),0);TR.add(M.el,{kd:2,s:l/2,y:AR.y+.95,R:l+1.8,W:1.5,hs:.11,dur:.85,fr,wr:1,...o});TR.add(M.el,{kd:2,s:l/2,y:AR.y+1.35,R:l+1,W:.8,hs:.16,lag:.04,dur:.95,op:.85,fr,wr:1,d:.3,...o})},
  rings(s,y,R_,o={}){const el=this.on.el;TR.add(el,{kd:1,s,y:y+.10,R:R_,W:.62,a0:0,a1:352,hs:.16,dur:.8,w:3,gw:2.6,...o})},
  col(R_,W,o={}){const M=this.on;return TR.add(M.el,{kd:3,s:M.b.s,y:AR.y-.05,R:R_,ey:1.25,W,fx:1,hs:.18,dur:.9,w:1.4,gw:.2,...o})},
  *play(){const M=this.on,H=G.hero,n=M.n,el=M.el,b=M.b,water=el==='water',T=M.sk?.46:.78;
    /* --- 構え：水が足もとから立ちのぼる --- */
    this.face(n,el,M.sk);this.lamp(1,2.4,7,T);this.rings(H.s,H.y,.5);[[1.15,.16,.40,6],[1.30,.72,.30,-7],[1.05,1.55,.26,8]].forEach(([R_,y,W,w],i)=>TR.add(el,{kd:1,s:H.s,y:H.y+y,R:R_,W,a0:i*130,a1:i*130+300,hs:T*.45,lag:i*T*.14,dur:.5,w,gw:.25,rs:.55}));SFX.elm(el,1);
    for(let i=0;i<3;i++){for(let j=0;j<7;j++)FX.p(H.s+R(-1,1),H.y+R(0,.4),R(-.9,.9),{vy:R(1.6,4),g:-1.5,dr:.9,c:EL[el].p,sz:R(.03,.09),life:R(.4,.8)});yield T/3}
    /* --- 詰める --- */
    if(M.D0>M.c+.5){const A={...AR.hw},U=M.a0;this.cut('b');M.ps='iai';M.pk=60;SFX.whoosh();SFX.slash(1);yield .07;const B={x:AR.bw.x-Math.cos(U)*M.c,z:AR.bw.z+Math.sin(U)*M.c};this.trail(A,B);G.jolt(.35,1,.9);M.ps='s1b';yield*this.tw(.13,k=>{const e=k*k*(3-2*k);AR.hw.x=lerp(A.x,B.x,e);AR.hw.z=lerp(A.z,B.z,e)})}else this.at(M.a0+Math.PI,M.c);
    yield*this['k'+n](M,H,b,el);
    if(M.dm)G.pop(Math.max(1,Math.round(M.dm)).toLocaleString(),b.s-.2,b.y+b.h*.8,'n is',1);if(water)this.drops();M.kmT=0;M.sp=.35;yield M.x?.12:n===5?.62:n===4?.50:.42},
  /* 一段：流れ斬り。大きく薙いで、流れが相手を抜けていく */
  *k1(M,H,b,el){const k=M.k;this.cut('c');M.sp=.2;M.ps='s1a';yield .10;M.ps='s1b';SP.arc(H,el,150,-52,2.5*k,{rz:-4,W:1.5*k});TR.add(el,{s:b.s-.5,y:b.y+b.hc,fx:1,a0:155,a1:-60,R:2.0*k,W:1.2*k,hs:.10,dur:.6,rz:-20,ey:.85});SFX.slash(1);SFX.elm(el,1);this.hit(.55,1);yield .17;
    for(let i=0;i<2;i++)TR.add(el,{s:b.s+.4,y:b.y+b.hc*.9,fx:1,a0:80,a1:-80,R:1.5*k,W:1.1*k,ey:1.05,vs:11,hs:.05,lag:i*.09,dur:.55});this.rings(b.s,b.y,b.r+.4);SFX.elm(el,1);this.hit(.45,1);G.jolt(.8,1,1.2);yield .16},
  /* 二段：逆さ波。下から噴き上げて、落ちてくる所を斬る */
  *k2(M,H,b,el){const k=M.k,up=b.h>2.7?.55:1.5;this.cut('d');M.sp=.15;M.ps='s2a';yield .09;M.ps='s2b';SP.arc(H,el,-112,96,2.7*k,{rz:6,W:1.4*k});this.col(b.r*.72+.2,up+b.h*.34,{hs:.22,ey:1.5});this.col(b.r*1.1+.4,up+.5,{hs:.16,ey:1.9,op:.85,w:-2});this.rings(b.s,b.y,b.r+.3);SFX.slash(1);SFX.elm(el,1);this.hit(.30,1);M.ps='rise';yield*this.tw(.30,q=>{const e=Math.sin(q*Math.PI/2);b.fly=up*e;M.y=2.3*e});M.ps='s3a';this.hit(.22,0);yield .18;M.ps='s3b';SP.arc(H,el,158,-58,3.0*k,{rz:-4,dur:.72,W:1.6*k});SFX.slash(1);SFX.elm(el,1);yield*this.tw(.10,q=>{b.fly=up*(1-q);M.y=2.3*(1-q*q)});M.y=null;H.y=AR.y;H.gnd=true;this.hit(.48,1);this.rings(b.s,b.y,b.r+.6,{gw:5});SFX.boom();G.jolt(1.1,0,1.4);yield .18},
  /* 三段：渦巻き。まわりを駆けながら、渦の中で刻む */
  *k3(M,H,b,el){const k=M.k,r=M.c+.5,a1=M.a0+Math.PI;this.cut('e');M.sp=.12;M.ps='s2b';[[3.0,.9,.30,-5],[2.3,.62,1.0,6],[1.7,.5,1.8,-7]].forEach(([R_,W,y,w],i)=>{TR.add(el,{kd:1,s:b.s,y:b.y+y*k,R:R_*k*.9,W:W*k,a0:i*120,a1:i*120+352,hs:.25,dur:1.35,w,gw:-.35,rs:.4,lag:i*.06})});SFX.elm(el,1);SFX.whoosh();M.th=-Math.PI/2*M.sg;let nx=.12,c=0;
    yield*this.tw(.96,q=>{const e=q<.5?2*q*q:1-2*(1-q)*(1-q);this.at(a1+M.sg*e*TAU*1.5,r);if(q>nx&&c<3){nx+=.27;c++;SFX.slash(c%2);TR.add(el,{s:b.s-.3,y:b.y+b.hc,fx:c%2?1:-1,a0:150,a1:-60,R:1.6*k,W:.9*k,hs:.07,dur:.45,rz:R(-50,50),ey:.8});this.hit(.16,0);G.jolt(.3,c%2?1:-1,.5)}});
    M.th=0;M.ps='s3a';yield .12;M.ps='s1b';this.cut('c');SP.arc(H,el,160,-60,2.9*k,{W:1.6*k});this.rings(b.s,b.y,b.r+.5,{gw:6,W:1.1});SFX.slash(1);SFX.boom();this.hit(.52,1);G.jolt(1.1,1,1.4);yield .18},
  /* 四段：早瀬。三度駆け抜け、刀を納めた時に、ぜんぶ斬れる */
  *k4(M,H,b,el){const k=M.k,far=clamp(b.r+2.9,3.6,4.8);this.cut('f');M.sp=.04;M.pk=70;let a=M.a0+Math.PI;for(let i=0;i<3;i++){const A={...AR.hw},a2=i===2?M.a0+.16*M.sg:a+Math.PI+M.sg*.62,B={x:AR.bw.x+Math.cos(a2)*far,z:AR.bw.z-Math.sin(a2)*far};this.trail(A,B);M.ps=i%2?'s2b':'s1b';SFX.slash(1);SFX.elm(el,1);let h=0;M.th=0;yield*this.tw(.115,q=>{AR.hw.x=lerp(A.x,B.x,q);AR.hw.z=lerp(A.z,B.z,q);AR.frameH();M.th=q>.5?Math.PI:0;if(q>.5&&!h){h=1;this.hit(.08,0);G.jolt(.35,i%2?1:-1,.6)}});a=a2;if(i<2){M.ps='s3a';yield .085}}
    /* 背を向けたまま、静かに納める */
    this.cut('z');M.ps='iai';M.pk=30;M.sp=.0;this.lamp(1.2,1.6,5,.9);yield .34;M.ps='nto';yield .30;SFX.tink();yield .10;M.sp=.25;const N=7;for(let i=0;i<N;i++)TR.add(el,{s:b.s+R(-.3,.3),y:b.y+b.hc+R(-.5,.6)*k,fx:i%2?1:-1,a0:150,a1:-60,R:R(1.3,2.1)*k,W:.85*k,hs:.07,lag:i*.02,dur:.6,rz:R(-80,80),ey:.75});this.col(b.r*.8+.2,.9,{ey:1.9});this.rings(b.s,b.y,b.r+.5,{gw:5});SFX.elm(el,1);SFX.boom();this.hit(.76,1);G.jolt(1.3,1,1.6);yield .30},
  /* 五段：大瀑布。空から、まるごと落とす */
  *k5(M,H,b,el){const k=M.k;this.cut('g');M.sp=.06;M.ps='rise';SFX.jump(.6);SP.arc(H,el,-112,96,2.4*k,{rz:6});this.rings(H.s,H.y,.8,{gw:4});yield*this.tw(.34,q=>{M.y=6.2*Math.sin(q*Math.PI/2)});M.ps='s3a';this.lamp(1.6,3,9,.6);SFX.pil();for(let i=0;i<3;i++)TR.add(el,{kd:1,s:b.s,y:b.y+5.6+i*.5,R:2.2-i*.5,W:.7,a0:i*100,a1:i*100+352,hs:.2,lag:i*.05,dur:.6,w:6-i*9,gw:-1.2});for(let i=0;i<14;i++)FX.p(b.s+R(-2,2),b.y+R(4,7),R(-1,1),{vy:R(-.5,1),g:-.5,c:EL[el].p,sz:R(.04,.12),life:.5});yield .40;
    M.ps='s3b';this.cut('h');M.kmT=.75;G.flash=Math.max(G.flash||0,.55);G.burst(1,b.s,b.y+b.hc);const V={water:-1,thunder:-1}[el]||1;this.col(1.75*k,8,{fx:V,ey:1.25,hs:.12,dur:1.25,gw:.3});this.col(1.1*k,8,{fx:V,ey:1.1,hs:.15,lag:.05,dur:1.2,w:-2});this.rings(b.s,b.y,1.6*k,{W:1.25,hs:.2,lag:.10,dur:1.0,gw:5.5});this.rings(b.s,b.y,1.0*k,{W:.9,hs:.2,lag:.24,dur:1.0,gw:7});SFX.elm(el,1);SFX.slash(1);SFX.boom();yield*this.tw(.13,q=>{M.y=6.2*(1-q*q)});M.y=null;H.y=AR.y;H.gnd=true;M.ps='land';M.sp=.14;
    for(let i=0;i<4;i++){this.hit(.14,0);for(let j=0;j<2;j++)elDots(el,b.s,b.y+.5+j*1.4,i%2?1:-1,-60,240,1.8*k,.8,0,.10,1.5);G.jolt(.5,i%2?1:-1,.5);yield .12}
    M.ps='s1b';SP.arc(H,el,160,-60,3.1*k,{W:1.8*k});this.rings(b.s,b.y,b.r+.6,{gw:9,W:1.3});SFX.heavy();SFX.boom();this.hit(.44,1);G.stop(.10);G.jolt(1.8,1,1.7);G.burst(1,b.s,b.y+b.hc);yield .20},
  end(q){const M=this.on;if(!M)return;const H=G.hero,b=M.b;this.on=null;this.out();H.atk=null;H.yr=0;H.y=AR.y;H.vy=0;H.gnd=true;H.vs=H.vd=0;AR.th=0;H.pas=Math.max(H.pas,.35);H.inv=Math.max(H.inv,.5);IN.atk=IN.jump=0;
    if(!AR.on||b.dead||b.st==='dead'||b.gone)return;b.fly=0;b.ps=b.s;b.pu.g.visible=true;if(AR.D()<M.c+.3)this.at(Math.atan2(-(AR.hw.z-AR.bw.z),AR.hw.x-AR.bw.x),M.c+.3);AR.keep(AR.hw,AR.R);AR.frameH();AR.ba=AR.ca=AR.ha;
    /* 崩れていた相手は、もうしばらく崩れたまま。そうでなければ、よろけてから動き出す */
    if(M.dz){b.stun(1.3);b.fin=M.fin}else{b.st='act';b.op=.9;if(!b.K('rec'))b.P({to:10,hd:12,y:-12},10);b.co=(function*(){yield .75}).call(b);b.w=0}},
  /* 画面の飾りと、暗くした色をもとへ */
  out(){INK.u.uKm.value.w=0;stage.classList.remove('kim');CINE.bars(0);SFX.slowOff();this.seenT=G.rt},
  clear(){if(this.on){const b=this.on.b;this.on=null;this.out();if(G.hero){G.hero.atk=null;G.hero.yr=0}if(b&&b.pu&&b.pu.g)b.pu.g.visible=true}this.seen=null;this.was=0;$('kcut').className='';$('kdrop').className=''},
  /* 目もとの一枚：斜めの帯で走り抜ける */
  face(n,el,quick){const e=$('kcut'),E=EL[el],k=CINE.fierce();e.style.setProperty('--ac',E.c);e.dataset.el=el;$('kcn').innerHTML=`<small>${DAN[n]}</small>${E.mv[n-1]}`;CINE.img(k).then(u=>{if(!this.on)return;const im=$('kci'),f=BF[k],S=[stage.clientWidth,stage.clientHeight],bh=S[1]*.40,hh=bh*3.35;if(im.src!==u)im.src=u;im.style.height=hh+'px';const w=hh*(im.naturalWidth/im.naturalHeight||1.3);im.style.left=S[0]*.34-w*f[0]+'px';im.style.top=bh*.52-hh*f[1]+'px'});e.className='';void e.offsetWidth;e.className='on'+(quick?' qk':'')+(n===5?' mx':'');/* 終わった帯を残すと、見えないままメモリを食いつづける */clearTimeout(this.fx_);this.fx_=setTimeout(()=>{e.className='';$('kci').removeAttribute('src')},quick?1150:1450)},
  /* 水しぶきが、画面にかかる */
  drops(){if(REDUCE)return;const e=$('kdrop');if(!e.children.length)e.innerHTML='<i></i>'.repeat(13);for(const i of e.children){const s=R(1.6,6.5);i.style.cssText=`left:${R(2,98)}%;top:${R(0,86)}%;width:${s}vmin;height:${s*R(1,1.25)}vmin;--d:${R(0,.12).toFixed(2)}s;--y:${(s*R(.8,3.4)).toFixed(1)}vmin`}e.className='';void e.offsetWidth;e.className='on';clearTimeout(this.dx_);this.dx_=setTimeout(()=>{e.className='';e.textContent=''},1400)},
  /* ---- カメラ ---- */
  cam(dt){const M=this.on;if(!M||!AR.on){if(this.was){this.was=0;AC.set=0;G.cs=null}return false}this.was=1;const H=AR.hw,B=AR.bw,b=M.b,h=b.h,t=M.st,a0=M.a0,s=M.sg,wd=clamp(1.7/cam.aspect,1,1.6),e=1-Math.exp(-t*2.2);let px,pz,a,d,cy,ly,f=38,r=0,sh=M.sh;
    if(sh==='a'){px=H.x;pz=H.z;a=a0+s*(.62-.10*e);d=(2.75-.45*e)*wd;cy=.50+.10*e;ly=1.18;r=-.07*s;f=40}
    else if(sh==='b'){px=(H.x+B.x)/2;pz=(H.z+B.z)/2;a=a0+s*Math.PI/2-s*.25;d=(Math.hypot(H.x-B.x,H.z-B.z)*.5+4.2)*wd;cy=.95;ly=1.25;r=.06*s;f=42}
    else if(sh==='c'){px=B.x;pz=B.z;a=a0+Math.PI-s*(.78-.12*e);d=(h*.62+3.9-.5*e)*wd;cy=1.05;ly=h*.42+.25;r=-.05*s;f=40}
    else if(sh==='d'){px=(B.x*2+H.x)/3;pz=(B.z*2+H.z)/3;a=a0-s*-1.25;d=(h*.5+4.0)*wd;cy=.38;ly=h*.48+.35+(b.fly||0)*.55;f=44;r=.05*s}
    else if(sh==='e'){px=B.x;pz=B.z;a=a0+Math.PI-s*(.9+t*1.7);d=(h*.45+5.0)*wd;cy=2.9;ly=h*.30+.35;f=42}
    else if(sh==='f'){px=B.x;pz=B.z;a=a0+s*Math.PI/2;d=(h*.3+6.6)*wd;cy=2.0;ly=h*.28+.45;f=42;r=-.04*s}
    else if(sh==='z'){/* 納める忍者を前から。奥に、止まったままの相手 */const q=Math.atan2(-(H.z-B.z),H.x-B.x);px=H.x;pz=H.z;a=q+s*(.34-.06*e);d=(2.9-.35*e)*wd;cy=.62;ly=1.22;f=40;r=.04*s}
    else if(sh==='g'){px=lerp(H.x,B.x,.35);pz=lerp(H.z,B.z,.35);a=a0+Math.PI-s*1.0;d=(h*.25+4.0)*wd;cy=.32;ly=1.1+(M.y||0)*.80;f=46;r=-.05*s}
    else{px=B.x;pz=B.z;a=a0+Math.PI-s*(.95+.12*t);d=(h*.5+6.9-1.0*e)*wd;cy=3.0;ly=h*.42+1.0;f=44}
    stepJolt(dt);const J=JO,rn=()=>(Math.random()*2-1)*J.n*.016,sy=(J.y+rn())*3.4,sx=(J.x+rn())*3.4;cam.position.set(px+Math.cos(a)*d+Math.sin(a)*sx,AR.y+cy+sy,pz-Math.sin(a)*d+Math.cos(a)*sx);_a3.set(px,AR.y+ly+sy,pz);cam.lookAt(_a3);if(r+J.r)cam.rotateZ(r+J.r);if(Math.abs(cam.fov-f)>.01){cam.fov=f;cam.updateProjectionMatrix()}cam.updateMatrixWorld();
    /* 相手の体が目の前をふさぐ時は、いったん消す */if(!b.gone)b.pu.g.visible=Math.hypot(cam.position.x-B.x,cam.position.z-B.z)>b.r+(sh==='a'?2.5:1.0);
    U.uY.value=AR.y;CM.y=AR.y;G.cs=AR.bs-4;theme(184,cam);INK.u.fz.value=d;const k=AR.k;AR.k=1;AR.yaw();AR.k=k;return true}};
{const c0=SP.cast,s0=SP.step,p0=SP.pose,h0=AR.head,e0=AR.exit,P=Boss.prototype,n0=P.nihon;
 SP.cast=function(){if(!KIM.fit())return c0.call(this);return KIM.busy()?false:KIM.go()};
 SP.step=function(H,a,dt){if(KIM.on){a.t+=dt;H.yr=0;return}s0.call(this,H,a,dt)};
 SP.pose=function(a){const M=KIM.on;return M?[M.ps,M.pk]:p0.call(this,a)};
 AR.head=dt=>{if(KIM.on){AR.th=KIM.on.th;return}h0(dt)};
 AR.exit=()=>{KIM.clear();return e0()};
 if(n0)P.nihon=function*(){this.nhn=1;yield*n0.call(this);this.nhn=0}}
/* ===== 「打」を上へはじくと、スローの入り切り ===== */
G.flick=()=>{const H=G.hero;if(G.mode!=='play'||G.talk||G.cine>0||G.lockUp||H.dead)return;const on=IN.latch||G.slowOn,a=H.atk;
  /* 触れた瞬間に出かけた一太刀は、なかったことにする */
  IN.b.a=0;IN.atk=0;H.aht=0;if(a&&(a.k==='schg'||a.k[0]==='s'&&a.k!=='sp'&&a.t<.13&&!(a.hit&&a.hit.size)))H.atk=null;
  const e=$('ba');e.classList.remove('fk');void e.offsetWidth;e.classList.add('fk');try{navigator.vibrate&&navigator.vibrate(12)}catch(_){}
  if(!on&&(H.out>0||H.ki<=.03)){SFX.tink();return}IN.latch=!on;if(!SAVE.d.swp){SAVE.d.swp=1;SAVE.put()}};
