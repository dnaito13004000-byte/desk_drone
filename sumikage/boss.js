'use strict';
/* ===== ボス：動きは台本（ジェネレータ）で書く ===== */
const BOSS={
  guren:{nm:'紅蓮丸',sub:'赤き珠の鬼',c:'red',hp:640,h:3.2,r:1.25,hc:1.5,want:3.2},
  kogane:{nm:'金葉',sub:'黄の珠の九尾',c:'gold',hp:720,h:2.8,r:1.0,hc:1.35,want:4.6},
  mikoshi:{nm:'大御輿',sub:'緑の珠のからくり',c:'green',hp:900,h:4.4,r:1.6,hc:1.9,want:4},
  warai:{nm:'嗤い翁',sub:'弟子たちの亡霊',c:'paper',hp:780,h:3.1,r:.95,hc:1.6,want:4.4,fl:.45},
  shion:{nm:'紫苑',sub:'紫の珠の兄弟子',c:'purple',hp:780,h:1.95,r:.55,hc:1,want:4},
  byakuya:{nm:'白夜',sub:'青の珠の剣士',c:'blue',hp:860,h:2.1,r:.6,hc:1.05,want:4.4},
  gensai:{nm:'玄斎',sub:'わが師',c:'red',hp:520,h:2.1,r:.55,hc:1.05,want:4},
  rokuhi:{nm:'五行の玄斎',sub:'六臂',c:'gold',hp:840,h:3.6,r:1.1,hc:1.7,want:4.6},
  mu:{nm:'無',sub:'色を喰らうもの',c:'paper',hp:800,h:3.2,r:.8,hc:1.7,want:5,fl:.55}};
class Boss extends Foe{
  constructor(n,s,o={}){super(s,o);const B=this.B=BOSS[n];this.boss=true;this.kd=n;this.hp=this.max=Math.round(B.hp*([1.28,1.24][G.ch]||1.72+G.ch*.25)*1.04*(1+(G.loop||0)*.8));this.h=B.h;this.r=B.r;this.hc=B.hc;this.body(n,{k:B.k});this.fly=0;this.lift=B.fl||0;this.pz={};this.pk=9;this.w=0;this.n_=0;this.poise=0;this.st='enter';this.idle=0;this.cl=0;this.tg_=null;this.co=this.enter();this.bag=[];const w=({mu:.92,rokuhi:.35,gensai:.35,byakuya:.25,warai:.25})[n];if(w)this.pu.u.wl.value=w;if(n==='guren')this.club();if(n==='mu')this.sun=engMesh('SUN',1,1,'gold')}
  get rage(){return this.hp<this.max*(AR.on?.4:.5)}
  A(){return AR.on?[-1e5,1e5]:G.lock||[171,197]}
  club(){const D=SPRR.gclub;if(!D)return;const g=new THREE.PlaneGeometry(D.w,D.h);g.translate(D.w/2-D.px,D.h/2-(D.h-D.py),0);this.cb=new THREE.Mesh(g,this.pu.mesh.material.clone());const u=this.cb.material.uniforms;for(const k of['uReal','uFog','uSc','uKb','uS','uNz','fl','dis'])u[k]=this.pu.u[k];u.t={value:D.t};u.nm={value:D.nm};this.cb.frustumCulled=false;this.pu.mesh.add(this.cb)}
  /* --- 台本の部品 --- */
  faceH(){if(AR.on){this.face=-1;return}this.face=Math.sign(G.hero.s-this.s)||this.face}
  P(p,k=14){this.pz=p;this.pk=k}/* p.d は3Dの体だけの姿勢（絵では使わない） */
  *go(s,v,t=2,p){const A=this.A();s=clamp(s,A[0]+1.2,A[1]-1.2);let q=0;while(Math.abs(s-this.s)>.15&&q<t){const st=Math.sign(s-this.s)*Math.min(v*this.dt,Math.abs(s-this.s));this.s+=st;q+=this.dt;if(p)p();yield 0}}
  *walkTo(d,t){let q=0;const v=(this.B.fl?3:2.1)*(this.rage?1.35:1);while(q<t){this.faceH();const dx=G.hero.s-this.s,ad=Math.abs(dx);if(Math.abs(ad-d)>.4){const A=this.A();this.s=clamp(this.s+Math.sign(ad-d)*this.face*v*this.dt,A[0]+1,A[1]-1)}q+=this.dt;yield 0}}
  *hop(s,h,T){const A=this.A(),s0=this.s;s=clamp(s,A[0]+1.4,A[1]-1.4);let q=0;while(q<T){q+=this.dt;this.rem(T-q,1.6);const k=clamp(q/T);this.s=lerp(s0,s,k);this.fly=Math.sin(k*Math.PI)*h;yield 0}this.fly=0}
  *blink(s,snd=1){const A=this.A();FX.splash(this.s,this.y+this.hc,22,'ink',7,0,.55);if(snd)SFX.puff();this.gone=true;this.pu.g.visible=false;yield .22;this.s=clamp(s,A[0]+1.1,A[1]-1.1);this.ps=this.s;this.faceH();this.pu.turn=this.face;this.gone=false;this.pu.g.visible=true;FX.splash(this.s,this.y+this.hc,22,'ink',7,0,.55)}
  /* 上段・下段の打ち込み。見切られると隙ができる */
  /* 打ち込みまでの残り時間を知らせる。直前に光る */
  rem(t,rc,k,T,s,f){this.rm={t,rc};if(k)this.tp={k,rc,u:1-t/T,s,f};if(t<KOKU.WIN&&!this.gln){this.gln=1;G.glint((s??this.s)+(f??this.face)*this.r*.6,this.y+(s!=null?1.6:this.h*.72))}else if(t>=KOKU.WIN)this.gln=0}
  *wind(t,rc){let q=0;while(q<t){q+=this.dt;this.rem(t-q,rc);yield 0}}
  *hit(k,o){this.faceH();this.kind=k;SFX.tel(k);const tel=(o.tel||.7)*(this.rage?.86:1)*(G.loop?Math.max(.72,1-.07*G.loop):1);let q=0;this.P(o.A,16);this.cl=o.cA??0;this.st='tel';while(q<tel){q+=this.dt;this.t=q;this.mark(k,q,this.r+.55);this.rem(tel-q,o.rc+(o.ln||3)*.12,k,tel);G.lesson(this);yield 0}this.mark(null);this.st='act';this.rm={t:0,rc:o.rc+.4};this.P(o.B,50);this.cl=o.cB??this.cl;SFX.whoosh();const f=this.face;if(o.c!==null)FX.arc(this.s+f*.6,this.y+(k==='hi'?1.45:.6),f,{a0:k==='hi'?115:-60,a1:k==='hi'?-35:42,r:Math.max(1.7,o.rc*.72),ey:.5,c:o.c||'red',dur:.26});o.fx?.();
    q=0;let done=false;while(q<(o.act||.17)){q+=this.dt;this.s+=f*(o.ln||3)*this.dt;const H=G.hero,A=this.A();this.s=clamp(this.s,A[0]+1,A[1]-1);const dx=H.s-this.s,ad=Math.abs(dx);if(!done&&q>.03&&ad<o.rc&&(Math.sign(dx)===f||ad<this.r)&&H.y<this.y+3){const safe=k==='hi'?H.crouch:H.y>this.y+.35;if(safe||H.pas>0){done=true;this.rm=null;if(H.pas>0){yield .3;return}G.dodge(this);if(o.open!==0){this.stun(o.open||1.5);yield 99}}else if(q>.06){done=true;H.damage(f,this)}}yield 0}this.rm=null;if(o.rec!==0)yield o.rec||.3}
  *slam(o={}){this.fly=0;this.rm=null;SFX.boom();G.shake(.55);const x=this.s+this.face*(o.dx||0);FX.ring(x,this.y+.12,5);FX.dust(x-1,this.y,8,-1);FX.dust(x+1,this.y,8,1);if(Math.abs(G.hero.s-x)<(o.r||1.6)&&G.hero.y<this.y+(o.h||1.6))G.hero.damage(Math.sign(G.hero.s-x)||1,this);for(const d of[1,-1])G.shot({k:'wave',c:o.c||this.B.c,s:x+d*.9,y:this.y,vs:d*(this.rage?9.5:8),vy:0,own:this,life:1.5})}
  orb(o){return G.shot({k:'orb',c:this.B.c,own:this,refl:1,...o})}
  stun(t=1.6){if(AR.on){AR.cut();this.lk=0;this.pass=0}this.mark(null);this.rm=null;this.gln=0;this.co=this.stunCo(t);this.w=0}
  *stunCo(t){this.st='dizzy';this.sdm=0;this.fly=0;this.cl=0;this.gone=false;this.pu.g.visible=true;if(!this.K('dizzy'))this.P({to:12,hd:20,y:this.B.fl?-30:-14,aF:24,eF:12,aB:-10},8);yield t;yield*this.wake()}
  /* 立ち直りざまに間合いを突き放す */
  *wake(){this.st='act';this.sdm=0;if(!this.K('rec'))this.P({to:-6,y:6},30);const H=G.hero,d=H.s-this.s;if((AR.on?AR.D():Math.abs(d))<this.r+2.2&&Math.abs(H.y-this.y)<3&&!H.dead){H.vs=(AR.on?-1:Math.sign(d)||1)*11;H.vy=3.4;H.gnd=false;H.atk=null;H.inv=Math.max(H.inv,.35);FX.ring(this.s,this.y+1,2.6,'paper',false);SFX.whoosh()}yield .3;this.P({},8)}
  *enter(){const A=this.A();this.gone=true;this.d=0;this.pu.g.visible=false;yield .35;this.pu.g.visible=true;yield*this['in_'+this.kd]?this['in_'+this.kd]():this.inDrop();this.st='intro';this.P({},8);this.faceH();yield .4;while(G.talk||G.cine>0)yield 0;this.gone=false;this.st='act'}
  *inDrop(){this.fly=12;let v=0;this.P({to:-6,fFy:30,fBy:40},20);while(this.fly>0){v+=40*this.dt;this.fly=Math.max(0,this.fly-v*this.dt);yield 0}SFX.boom();G.shake(.8);FX.ring(this.s,this.y+.12,6);FX.dust(this.s-1,this.y,12,-1);FX.dust(this.s+1,this.y,12,1);this.P({y:-26,to:8},40);yield .3}
  *inFade(){FX.splash(this.s,this.y+this.hc,40,'ink',8,0,.6);SFX.puff();let q=0;while(q<.8){q+=this.dt;this.pu.u.dis.value=1-q/.8;yield 0}this.pu.u.dis.value=0}
  *in_shion(){yield*this.inFade()}*in_byakuya(){yield*this.inFade()}*in_warai(){yield*this.inFade()}*in_kogane(){yield*this.inFade()}*in_gensai(){yield*this.inFade()}*in_mu(){yield*this.inFade()}
  *in_rokuhi(){this.P({y:-20,to:10},20);let q=0;while(q<1){q+=this.dt;this.pu.u.gl.value.set(1,.7,.3,1.4*(1-q));yield 0}SFX.boom();G.shake(.8);G.burst(1,this.s,this.y+2);this.P({y:10,to:-6,u1:-10,v1:10},20);yield .5}
  next(){const L=this['mv_'+this.kd](),en=L.filter(m=>!m.rage||this.rage);if(!this.bag.length)this.bag=en.map((m,i)=>[Math.random(),i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]).filter((x,i,a)=>!(i===0&&x===this.last&&a.length>1));const i=this.bag.shift();this.last=i;return(en[i%en.length]).f.call(this)}
  *turnCo(){if(AR.on){yield*this.turn3();return}this.st='act';this.cl=0;this.P({},7);if(G.hero.dead){yield .5;return}yield*this.walkTo(this.B.want,this.rage?.25:.48);yield*this.next()}
  /* --- 紅蓮丸 --- */
  mv_guren(){return[
    {f:function*(){yield*this.walkTo(2.6,.8);yield*this.hit('lo',{A:{to:-10,x:26,y:6,aF:-14,eF:-10,aB:14},cA:30,B:{to:22,x:-40,y:-30,aF:44,eF:40,fFx:-30,aB:-30},cB:196,rc:4,tel:.85,ln:5})}},
    {f:function*(){this.faceH();this.P({to:-15,x:24,y:14,aF:-46,eF:-34},12);this.cl=-26;SFX.puff();yield*this.wind(.75,4.2);this.P({to:26,x:-46,y:-38,aF:36,eF:54,fFx:-26},60);this.cl=170;yield .08;yield*this.slam({dx:2.4,r:2,h:3});yield .85}},
    {f:function*(){this.P({y:-40,to:10},14);SFX.tel('lo');yield .55;this.P({to:-8,fFy:40,fBy:50,aF:-20},20);SFX.jump(.5);yield*this.hop(G.hero.s+G.hero.vs*.25,5,.85);this.P({y:-40,to:14},50);yield*this.slam({r:1.8,h:2.2});yield .7}},
    {rage:1,f:function*(){this.faceH();this.P({to:-18,hd:-14,x:16},12);SFX.puff();yield .7;this.P({to:14,hd:12,x:-22},30);for(let i=0;i<6;i++){const hi=i%2===0;this.orb({k:'fire',s:this.s+this.face*1.4,y:this.y+(hi?1.5:.5),vs:this.face*8,vy:0,big:1.25});SFX.fire();yield .34}yield .4}}]}
  /* --- 金葉 --- */
  mv_kogane(){return[
    {f:function*(){this.P({to:-8,x:14,aF:-40,eF:-20,s1:-14,s2:-18,s3:-16},10);SFX.puff();yield .45;const n=this.rage?6:4;for(let i=0;i<n;i++){G.zone({s:G.hero.s+G.hero.vs*.3,c:'gold',t:.72,own:this});if(this.rage)G.zone({s:G.hero.s+(i%2?2.6:-2.6),c:'gold',t:.95,own:this});this.P({to:8,x:-10,aF:14,s1:i%2?30:-20,s2:i%2?24:-24,s3:i%2?26:-26},16);yield .42}yield .8}},
    {f:function*(){for(let i=0;i<(this.rage?5:3);i++){this.faceH();const hi=i%2===0;this.P({to:-8,x:12,aB:-26,eB:-20},16);SFX.tel(hi?'hi':'lo');let q=0;while(q<.42){q+=this.dt;this.mark(hi?'hi':'lo',q,1.5);yield 0}this.mark(null);this.P({to:10,x:-20,aB:26,eB:30,aF:-20},34);G.shot({k:'slash',c:'gold',hi,s:this.s+this.face*1.2,y:this.y+(hi?1.5:.42),vs:this.face*10.5,vy:0,own:this,refl:1});SFX.whoosh();yield .2}yield .45}},
    {f:function*(){this.P({to:-6,y:12,aF:-50,eF:-30,aB:-14},10);SFX.fire();const n=this.rage?7:5,L=[];for(let i=0;i<n;i++){const a0=i/n*TAU;L.push(this.orb({c:'fire',s:this.s,y:this.y+2,vs:0,vy:0,hold:1.0+i*.30,big:1.15,orb:(q)=>{const a=a0+G.time*2.4;q.s=this.s+Math.cos(a)*2.1;q.y=this.y+1.75+Math.sin(a)*1.25},go:q=>{const H=G.hero,l=Math.hypot(H.s-q.s,H.y+.9-q.y)||1;q.vs=(H.s-q.s)/l*9.5;q.vy=(H.y+.9-q.y)/l*9.5;SFX.fire()}}))}yield 1.1+n*.30}},
    {f:function*(){yield*this.blink(G.hero.s-G.hero.face*2.6);yield*this.hit('hi',{A:{to:10,x:16,s1:-24,s2:-30,s3:-34},B:{to:-16,x:-30,s1:52,s2:66,s3:40,s4:30},rc:3.6,tel:.68,c:'gold'})}}]}
  /* --- 大御輿 --- */
  mv_mikoshi(){const hi={A:{to:-5,x:26,eFx:60,aF:-6},B:{to:7,x:-46,eFx:-190,eFy:30,aF:-4,fFx:-24},rc:4.9,tel:.85,ln:4},lo={A:{to:4,x:16,eBx:50,eBy:20},B:{to:14,x:-50,y:-34,eBx:-250,eBy:-70,aB:10},rc:4.6,tel:.85,ln:4};return[
    {f:function*(){yield*this.walkTo(3.6,.7);yield*this.hit('hi',{...hi,rec:.12});if(this.rage)yield*this.hit('lo',{...lo,tel:.6})}},
    {f:function*(){yield*this.walkTo(3.4,.7);yield*this.hit('lo',lo)}},
    {f:function*(){for(let i=0;i<(this.rage?3:2);i++){this.faceH();this.P({to:-6,x:20,fFy:110,fFx:-10},14);yield*this.wind(.55,3.4);this.P({to:4,x:-10,y:-26},50);yield .06;yield*this.slam({dx:1.4,r:1.7});yield .55}yield .5}},
    {f:function*(){this.P({to:-10,x:14,y:10},12);SFX.puff();yield .5;for(let i=0;i<(this.rage?5:3);i++){this.P({to:i%2?6:-6,x:i%2?-12:8},30);const d=clamp(Math.abs(G.hero.s-this.s)+(i%3-1)*1.7,1.5,10),T=1.05;G.shot({k:'bomb',s:this.s+this.face*.6,y:this.y+3.6,vs:this.face*d/T,vy:.5*13*T-3.4/T,g:13,own:this,refl:1,big:1.2});SFX.swish();yield .36}yield .9}}]}
  /* --- 嗤い翁 --- */
  mv_warai(){return[
    {f:function*(){this.P({to:12,x:-10,aF:26,aB:18},9);SFX.puff();yield .4;const n=this.rage?8:5;for(let i=0;i<n;i++){G.zone({s:G.hero.s+G.hero.vs*.36,c:'paper',t:.66,w:.72,h:2.8,own:this});this.P({to:12,x:-10,aF:i%2?34:4,aB:i%2?-10:28},18);yield .36}yield .8}},
    {f:function*(){this.P({to:-10,y:20,aF:-40,aB:-30},9);yield .55;for(let r=0;r<(this.rage?2:1);r++){const n=9;for(let i=0;i<n;i++){const a=(i/n)*TAU+r*.35;this.orb({c:'gold',s:this.s+Math.cos(a)*.6,y:this.y+1.8+Math.sin(a)*.6,vs:Math.cos(a)*5.2,vy:Math.sin(a)*5.2})}SFX.star();G.shake(.15);this.P({to:6,aF:10,aB:10},30);yield .55}yield .6}},
    {f:function*(){for(let i=0;i<(this.rage?3:2);i++){let q=0;while(q<.35){q+=this.dt;this.pu.u.dis.value=q/.35;yield 0}this.gone=true;this.pu.g.visible=false;yield .3+Math.random()*.35;const A=this.A();this.s=clamp(G.hero.s+(Math.random()<.5?1:-1)*2.4,A[0]+1,A[1]-1);this.ps=this.s;this.faceH();this.pu.turn=this.face;this.pu.g.visible=true;this.gone=false;SFX.puff();q=0;while(q<.22){q+=this.dt;this.pu.u.dis.value=1-q/.22;yield 0}this.pu.u.dis.value=0;yield*this.hit(Math.random()<.5?'hi':'lo',{A:{to:-12,x:18,aF:-54,eF:-20,aB:-20},B:{to:24,x:-46,aF:16,aB:24,eB:30},rc:3.1,tel:.62,c:'ink'})}}}]}
  /* --- 紫苑 --- */
  stepClones(dt){if(!this.cs)return;for(const c of this.cs){c.p.to(c.P,c.k,dt);c.p.tick(dt,c.face,c.s-c.ps);c.ps=c.s;AR.on?c.p.g.position.set(c.x,this.y+(c.y||0),c.z):PATH.pos(c.s,-.1,this.y+(c.y||0),c.p.g.position);c.p.g.rotation.y=PATH.ang(c.s);if(AR.on&&c.hx!=null)B3.tick(c.p,this.kd,Math.atan2(-c.hz,c.hx)+Math.PI-B3.F[this.kd]*D2R,dt,11,{k:c.k})}for(let i=this.cs.length;i--;)if(this.cs[i].end){const c=this.cs[i];AR.on?AR.fxAt(c.x,c.z,()=>FX.splash(0,this.y+1,12,'ink',5,0,.45)):FX.splash(c.s,this.y+1,12,'ink',5,0,.45);c.p.free();this.cs.splice(i,1)}}
  mv_shion(){const A1={to:-10,x:14,aF:-30,eF:-20,aB:-10},HI={to:18,x:-46,aF:-50,eF:-60,aB:-30,fFx:-30},LO={to:-14,x:-6,y:-36,fFx:-100,fFy:10,aF:-14},DS={to:26,x:-30,y:-30,aF:20,aB:-60,fFx:-40,fBx:40};return[
    {f:function*(){for(let i=0;i<(this.rage?5:3);i++){this.faceH();this.P({to:-10,x:12,aF:-36,eF:-20},18);yield .26;this.P({to:12,x:-16,aF:-14,eF:44},40);G.shot({k:'star',s:this.s+this.face*.7,y:this.y+(i%2?.5:1.5),vs:this.face*11.5,vy:0,own:this,refl:1,big:1});SFX.star();yield .24}yield .5}},
    {f:function*(){yield*this.blink(G.hero.s-G.hero.face*1.9);yield*this.hit(Math.random()<.5?'hi':'lo',{A:A1,B:HI,rc:2.4,tel:.58,c:'ink',...(this.kind==='lo'?{B:LO}:{})})}},
    {f:function*(){this.faceH();const f=this.face;this.P({to:12,y:-34,x:14,aB:-10},14);SFX.tel('lo');let q=0;while(q<.62){q+=this.dt;this.mark('lo',q,1);this.rem(.62-q,7,'lo',.62);yield 0}this.mark(null);this.rm=null;this.P(DS,40);SFX.whoosh();q=0;let done=0;const s1=clamp(G.hero.s+f*4.5,this.A()[0]+1.2,this.A()[1]-1.2);while((s1-this.s)*f>0&&q<.7){q+=this.dt;this.s+=f*19*this.dt;if(Math.random()<.7)FX.streak(this.s,this.y+R(.2,1.2),R(-.4,.2),1.8);if(!done&&Math.abs(G.hero.s-this.s)<1){if(G.hero.y>this.y+.4){done=1;G.dodge(this);this.s=s1;this.stun(1.5);yield 99}else{done=1;G.hero.damage(f,this)}}yield 0}yield .35}},
    {f:function*(){/* 影分身：左右から順に斬りかかる */const n=this.rage?4:3,A=this.A(),H=G.hero;this.P({to:-6,y:6,aF:-10},14);SFX.hen?.();yield .5;yield*this.blink(H.s+H.face*3.4,0);for(let i=0;i<n;i++){const side=i%2?1:-1,c=this.clone(clamp(H.s+side*3.6,A[0]+.8,A[1]-.8));c.face=-side;c.p.turn=-side;FX.splash(c.s,this.y+1,12,'ink',5,0,.45);const k=Math.random()<.5?'hi':'lo';SFX.tel(k);c.P=A1;let q=0;const mk=this.mk;while(q<.62){q+=this.dt;const os=this.s,of=this.face;this.s=c.s;this.face=c.face;this.mark(k,q,.95);this.s=os;this.face=of;this.rem(.62-q,99,k,.62,c.s,c.face);this.tp.rc=3.6;c.s+=c.face*.6*this.dt;yield 0}this.mark(null);this.rm=null;c.P=k==='hi'?HI:LO;c.k=50;SFX.whoosh();FX.arc(c.s+c.face*.4,this.y+(k==='hi'?1.35:.5),c.face,{a0:110,a1:-30,r:1.6,ey:.5,c:'ink',dur:.24});q=0;let d=0;while(q<.24){q+=this.dt;c.s+=c.face*11*this.dt;if(!d&&Math.abs(H.s-c.s)<1.5){const safe=k==='hi'?H.crouch:H.y>this.y+.35;if(safe){d=1;G.dodges++;G.add(300,.08);G.jolt(.16,0,1.6);SFX.dodge()}else if(q>.06){d=1;H.damage(c.face,this)}}yield 0}c.end=1}yield .5}}]}
  /* --- 白夜 --- */
  mv_byakuya(){return[
    {f:function*(){this.faceH();yield*this.hit('hi',{A:{to:10,x:22,y:-10,w:26,wx:90,wy:-30,hd:6},B:{to:-6,x:-60,w:-34,wx:-60,wy:70,fFx:-40},rc:6.4,tel:1.05,ln:16,c:'blue',open:1.9,fx:()=>{G.flash=.5;for(let i=0;i<6;i++)FX.streak(this.s+this.face*(1+i*.9),this.y+1.2+i*.05,.3,2.6)}})}},
    {f:function*(){const L=this.rage?['hi','lo','hi','lo','hi']:['hi','lo','hi'];for(const k of L){this.faceH();this.P({to:-8,x:14,w:k==='hi'?-50:24,wx:40,wy:k==='hi'?70:0},18);SFX.tel(k);let q=0;while(q<(this.rage?.36:.46)){q+=this.dt;this.mark(k,q,1.1);yield 0}this.mark(null);this.P({to:12,x:-30,w:k==='hi'?-6:12,wx:-40,wy:k==='hi'?50:-20},44);G.shot({k:'slash',c:'blue',hi:k==='hi',s:this.s+this.face*1.1,y:this.y+(k==='hi'?1.5:.42),vs:this.face*12,vy:0,own:this,refl:1});SFX.whoosh();yield .16}yield .55}},
    {f:function*(){yield*this.walkTo(2.4,.7);const L=[['hi',{to:14,x:-40,w:-20,wx:-40,wy:60}],['lo',{to:22,x:-40,y:-24,w:18,wx:-40,wy:-20}],['hi',{to:8,x:-50,w:-40,wx:-50,wy:90}]];for(const[k,B]of L)yield*this.hit(k,{A:{to:-10,x:16,w:k==='hi'?-54:34,wx:50,wy:k==='hi'?80:10},B,rc:3.1,tel:.55,c:'blue',rec:.08,open:1.7});yield .4}},
    {f:function*(){this.P({y:-30,to:10},14);SFX.tel('lo');yield .4;this.gone=true;let q=0;while(q<.4){q+=this.dt;this.fly=q*26;yield 0}const n=this.rage?3:1;for(let i=0;i<n;i++){const s=G.hero.s;this.s=clamp(s,this.A()[0]+1.4,this.A()[1]-1.4);this.ps=this.s;G.zone({s:this.s,c:'blue',t:.7,w:.95,h:3.4,own:this});yield .58;this.fly=6;this.P({to:20,w:60,wx:-10},40);while(this.fly>0){this.fly=Math.max(0,this.fly-60*this.dt);yield 0}yield*this.slam({r:.1,c:'blue'});if(i<n-1){yield .25;q=0;while(q<.3){q+=this.dt;this.fly=q*30;yield 0}}}this.gone=false;this.P({y:-24,to:12,w:30},20);yield .9}}]}
  /* --- 玄斎 --- */
  mv_gensai(){return[
    {f:function*(){this.faceH();this.P({to:-6,x:8,aF:-16,eF:-10},12);SFX.puff();yield .4;const C=['red','blue','gold','green','purple'],n=this.rage?5:3;for(let i=0;i<n;i++){const k=i%2?'lo':'hi';this.P({to:6,x:-10,aF:20,eF:-46},30);this.orb({c:C[i],s:this.s+this.face*.8,y:this.y+(k==='hi'?1.5:.5),vs:this.face*(8+i*.5),vy:0,big:1.1});SFX.fire();yield .36}yield .5}},
    {f:function*(){const n=this.rage?2:1;for(let i=0;i<n;i++){yield*this.blink(G.hero.s-G.hero.face*1.8);const k=Math.random()<.5?'hi':'lo';yield*this.hit(k,{A:{to:-8,x:14,aF:-20},B:k==='hi'?{to:14,x:-44,aF:-26,eF:-70,fFx:-34}:{to:-10,x:-16,y:-40,fFx:-120,fFy:14,aF:20},rc:2.4,tel:.58,c:'ink'})}}},
    {f:function*(){this.P({to:-4,y:8,aF:-20},10);SFX.puff();yield .4;const C=['red','gold','green','blue','purple'],A=this.A(),s0=G.hero.s,d=Math.random()<.5?1:-1;for(let i=0;i<5;i++){G.zone({s:clamp(s0+(i-1)*1.9*d,A[0]+.6,A[1]-.6),c:C[i],t:.75,own:this});yield .2}yield 1.1}}]}
  /* --- 五行の玄斎 --- */
  glow(c){const v=HC[c];this.pu.u.gl.value.set(v[0],v[1],v[2],1);this.glt=1}
  mv_rokuhi(){const W={to:-4,y:10,u1:-16,u2:-10,v1:16,v2:10,m1:-14,n1:14,aF:-14,aB:14},D={to:6,x:-16,y:-10,u1:34,u2:30,v1:-34,v2:-30,m1:26,n1:-26,aF:20,aB:-20};return[
    {f:function*(){this.glow('red');this.P(W,10);SFX.puff();yield .6;this.P(D,30);const A=this.A();for(let i=0;i<(this.rage?9:6);i++){G.zone({s:i%2?clamp(G.hero.s+R(-.4,.4),A[0]+.6,A[1]-.6):R(A[0]+1,A[1]-1),c:'red',t:.8,own:this});yield .24}yield .9}},
    {f:function*(){this.glow('blue');this.P(W,10);SFX.puff();yield .6;for(let i=0;i<(this.rage?3:2);i++){this.P(D,40);yield .06;yield*this.slam({r:1.7,c:'blue'});yield .35;this.P(W,14);yield .38}yield .5}},
    {f:function*(){this.glow('green');yield*this.walkTo(3,.6);const n=this.rage?5:4;for(let i=0;i<n;i++){const k=Math.random()<.5?'hi':'lo';yield*this.hit(k,{A:i%2?{to:-8,x:16,m1:-40,u1:-20}:{to:-8,x:16,aF:-40,u1:-24},B:k==='hi'?{to:12,x:-36,m1:10,m2:14,u1:50,u2:50}:{to:18,x:-36,y:-30,aF:30,eF:14,m1:40},rc:3.4,tel:i?.5:.75,c:i%2?'gold':'red',rec:.05,open:1.8})}yield .5}},
    {f:function*(){this.glow('purple');this.P(W,10);yield .55;for(let i=0;i<(this.rage?3:2);i++){const k=i%2?'lo':'hi';G.beam({k,s:this.s,y:this.y,c:'purple',t:this.rage?.68:.82,own:this,dr:this.face});yield this.rage?.92:1.15}this.P(D,30);yield .5}},
    {f:function*(){this.glow('gold');this.P(W,10);SFX.fire();const C=['red','purple','gold','blue','green'];for(let i=0;i<5;i++){const a0=(-.9+i*.45);this.orb({c:C[i],s:this.s,y:this.y+3,vs:0,vy:0,hold:.8+i*.32,big:1.25,orb:q=>{q.s=this.s+Math.sin(a0)*1.5;q.y=this.y+2.6+Math.cos(a0)*1.3},go:q=>{const H=G.hero,l=Math.hypot(H.s-q.s,H.y+.9-q.y)||1;q.vs=(H.s-q.s)/l*10;q.vy=(H.y+.9-q.y)/l*10;SFX.fire()}})}yield 2.7}}]}
  /* --- 無 --- */
  mv_mu(){const UP={to:-6,y:16,aF:-40,eF:-10,aB:34,eB:10},DN={to:10,x:-10,y:-10,aF:20,aB:-14};return[
    {f:function*(){this.P(UP,8);SFX.puff();yield .5;const L=this.rage?['hi','lo','lo','hi']:['hi','lo'];for(const k of L){G.beam({k,s:this.s,y:this.y,c:'paper',t:this.rage?.62:.8,own:this,dr:this.face});yield this.rage?.86:1.1}this.P(DN,14);yield .6}},
    {f:function*(){/* 一か所だけ空いた無の柱 */for(let r=0;r<(this.rage?3:2);r++){this.P(UP,10);const A=this.A(),n=12,w=(A[1]-A[0])/n,c=clamp(Math.floor((G.hero.s-A[0])/w)+(Math.random()<.5?-1:1)*(1+(Math.random()*2|0)),0,n-1);SFX.tel('hi');for(let i=0;i<n;i++)if(i!==c&&i!==c+(c<n-1?1:-1))G.zone({s:A[0]+(i+.5)*w,c:'ink',t:1.25,w:w*.55,h:4.2,own:this});yield 1.25;this.P(DN,24);yield .7}yield .4}},
    {f:function*(){this.P(UP,8);yield .4;const n=this.rage?14:10;for(let i=0;i<n;i++){const a=i*2.4;this.orb({c:'paper',s:this.s+Math.cos(a)*.8,y:this.y+1.9+Math.sin(a)*.8,vs:Math.cos(a)*4.8,vy:Math.sin(a)*4.8});SFX.star();yield .12}yield .7}},
    {f:function*(){for(let i=0;i<(this.rage?3:2);i++){yield*this.blink(G.hero.s+(Math.random()<.5?1:-1)*2.5);const k=Math.random()<.5?'hi':'lo';yield*this.hit(k,{A:{to:-10,x:16,aF:-46,aB:-20},B:{to:22,x:-44,aF:14,aB:40,t2:-20},rc:3,tel:.58,c:'ink',open:1.7})}yield .3}}]}
  /* --- 毎コマ --- */
  update(dt){this.dt=dt;const F=groundY(this.s);this.y=F>-20?F:this.y;this.floor=this.y;
    if(this.st==='dead'){this.dead_(dt);return}
    this.w-=dt;let g=0;if(dt>0)while(this.w<=0&&g++<60){const c=this.co,r=c.next();/* 途中で崩された時は、崩れた方の台本へ移る */if(this.co!==c)continue;if(r.done){this.co=this.turnCo();continue}if(!r.value){this.w=1e-9;break}this.w+=r.value}
    if(this.glt>0&&this.st!=='enter'){this.glt-=dt*.45;this.pu.u.gl.value.w=Math.max(0,this.glt)}
    if(this.kd==='rokuhi'){const s=Math.sin(G.time*2);this.pz={...this.pz,u1:(this.pz.u1||0)+4*s,v1:(this.pz.v1||0)-4*s,m1:(this.pz.m1||0)-4*s,n1:(this.pz.n1||0)+4*s}}
    this.pu.to(this.pz,this.pk,dt);this.show(dt);if(AR.on)this.runClones(dt);this.stepClones(dt)}
  show(dt){const y=this.y;this.y+=this.fly+this.lift;this.place(dt);this.dizzyStars(this.st==='dizzy'&&!this.stk,this.h+.3);this.y=y;
    if(this.cb){const pu=this.pu,D=pu.D,i=D.ix.eF,p=mAp(pu.M[i],90-D.gx,D.gy-130);this.ca=damp(this.ca??0,this.cl,this.pk*.8,dt);this.cb.position.set(p[0],p[1],this.ca>70?30:-16);this.cb.rotation.z=(12+this.ca)*D2R;}
    if(AR.on)B3.tick(this.pu,this.kd,AR.back()||CINE.was||CINE.kn?AR.ba-B3.F[this.kd]*D2R:this.pu.g.rotation.y,dt,AR.k<1?3.6:11,{b:this,club:this.cb?CLUB3:null});
    if(this.sun){const b=this.pu.boneAt('to',1),a=PATH.ang(this.s),k=3.0+.12*Math.sin(G.time*1.7);PATH.pos(this.s+b.x*.4,-.35,this.y+this.lift+this.fly+b.y+.75,this.sun.position);this.sun.rotation.y=a;this.sun.scale.setScalar(k);this.sun.visible=this.pu.g.visible&&!(this.pu.m3&&this.pu.m3.visible)}}
  dead_(dt){this.t+=dt;this.P(HURT,10);this.pu.to({...HURT,x:Math.sin(this.t*40)*4},10,dt);this.show(dt);this.fl=Math.max(this.fl,.45+.45*Math.sin(this.t*24));if(Math.random()<dt*14){FX.hit(this.s+R(-1,1),this.y+R(.4,this.h),R(.8,1.5),Math.random()<.5?'red':'gold');SFX.hit(1)}if(this.t>1.7&&!this.dead)G.bossDown(this)}
  /* 大きなボスの足音：小さな土ぼこりだけ */
  stomp(){if(this.gone||this.st==='dead')return;FX.dust(this.s,this.y,1,1)}
  off(){super.off();if(this.cs){for(const c of this.cs)c.p.free();this.cs=null}if(this.sun){rmMesh(this.sun);this.sun=null}}
  /* 構えている間に普通の連打を続けると、突き放される */
  spam(){if(this.st==='dizzy')return false;this.spn=G.rt-(this.spT||-9)<1.1?(this.spn||0)+1:1;this.spT=G.rt;return this.spn>6}
  parry(dir){const H=G.hero;this.spn=0;SFX.parry();FX.hit(this.s-dir*this.r,this.y+1.3,1.4,'gold');G.pop('弾き',this.s-dir*this.r,this.y+this.h*.7,'g');G.stop(.07);G.jolt(.5,-dir,.4);H.atk=null;H.vs=-dir*13;H.vy=2.6;H.gnd=false;if(!G.lessons.bp){G.lessons.bp=1;G.hint(`構えは普通の斬りでは崩れない。光ったら ${HK.s}`,5)}}
  mult(){return this.st==='dizzy'?1.35:1}
  hurt(dmg,dir,o){if(this.gone||['enter','intro','dead'].includes(this.st))return;this.hp-=dmg;this.fl=1;if(this.pu.r3&&B3.is(this))this.pu.r3.hit(clamp(.35+dmg/60,.4,1.1)*(this.st==='dizzy'?1:.6),this.hs=-(this.hs||1));if(this.st==='dizzy'){this.sdm=(this.sdm||0)+dmg;if(this.sdm>this.max*.24&&this.hp>0){this.sdm=0;this.poise=0;this.co=this.wake();this.w=0;this.st='act'}}else this.poise+=dmg*(o.refl?3:o.iss?1:.35);
    if(this.hp<=0){this.hp=0;this.fly=0;this.mark(null);this.st='dead';this.t=0;this.gone=true;this.pu.g.visible=true;this.pu.u.dis.value=0;G.bossKO();return}
    if(this.st!=='dizzy'&&this.poise>this.max*(this.pk0||(this.pk0=.24)))this.crush(o.refl?{t:'はね返し！'}:{})}
}
