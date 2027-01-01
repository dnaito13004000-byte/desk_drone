'use strict';
/* ===== 刻（スロー）：かわすのも、叩き込むのも、ここから =====
   瞬刻＝敵が光った瞬間に「遅」。すり抜けて相手が崩れる
   刻み＝スロー中の斬りは相手に溜まり、解いた瞬間にまとめてはじける（一閃） */
const KOKU={n:0,d:0,iss:null,jb:0,cd:0,vis:[],tut:0,tt:0,DR:.26,HIT:.020,REG:.08,WIN:.32};
/* 刻んだ数で威力が伸びる。気が切れて解けた時は伸びない */
const issMul=(n,ok)=>ok?1.25+.12*Math.min(n,14):1;
ENG_FS.CUT=`if(v.x>k*1.3)discard;float w=pow(max(sin(v.x*3.1416),0.),.65);float n=texture2D(uNz,vec2(v.x*.55+sd,sd*3.)).r;float e=abs(v.y-.5)*2./max(w*(.55+.6*n),.01);if(e>1.)discard;vec3 q=mix(vec3(1.,.98,.94),c,smoothstep(.22,.60,e));q=mix(q,vec3(.06,.03,.05),smoothstep(.66,.90,e));`;
ENG_FS.GLINT=`vec2 p=abs(v*2.-1.);float g=sin(min(k,1.)*3.1416);float r=pow(p.x,.42)+pow(p.y,.42);if(r>g*1.10)discard;vec3 q=mix(vec3(1.),c,smoothstep(.45,1.,r/max(g*1.1,.01)));`;
const KC=()=>SP.el()?EL[SP.el()].hc:ST.k?['paper','blue','gold','red'][ST.k.r]:'paper';
/* --- 刻む --- */
G.cutOn=(f,d,dir,o,q)=>{if(f.boss)d*=.68;const H=G.hero,z=f.kz||(f.kz={n:0,d:0,L:[]});z.n++;z.d+=d;f.fl=Math.max(f.fl,.45);
  const m=engMesh('CUT',1,1,q.cr?'red':KC()),h=f.h,oy=h*R(.28,.78),l=Math.min(3.4,h*R(.75,1.05)+f.r*.4);m.scale.set(l,q.cr?.22:.15,1);m.renderOrder=7;m.material.uniforms.k.value=0;z.L.push({m,ox:R(-.18,.18)*f.r,oy,a:(z.n%2?1:-1)*R(.25,.95),t:0});
  SFX.koku(KOKU.n,q.cr);if(!o.star)G.stop(.05);G.jolt((o.star?.10:.20)+.035*Math.min(9,z.n)+(q.cr?.12:0),z.n%2?dir:-dir,.7);
  H.ki=Math.max(0,H.ki-(KOKU.tut?0:KOKU.HIT*ST.slow*(o.star?.5:1)));G.combo++;G.comboT=3;G.maxCombo=Math.max(G.maxCombo,G.combo);G.hits++;G.add(Math.round(d*8),.008);RPG.post(f,d,dir,o);count()};
function count(){let n=0,d=0;for(const f of G.foes)if(f.kz&&!f.dead){n+=f.kz.n;d+=f.kz.d*issMul(f.kz.n,true)*(KOKU.jb?1.3:1)}KOKU.n=n;KOKU.d=d}
function unCut(f,fade){const z=f.kz;if(!z)return;f.kz=null;for(const q of z.L){if(fade){q.f=1;q.t=0;q.s=f.s;q.y=f.y+(f.fly>0?f.fly:0)+(f.lift||0);KOKU.vis.push(q)}else rmMesh(q.m)}}
/* 当たると、溜めた刻みは散る */
G.clearCuts=say=>{let n=0;for(const f of G.foes)if(f.kz){n+=f.kz.n;unCut(f)}KOKU.n=0;KOKU.d=0;KOKU.jb=0;if(say&&n>1)G.pop('刻みが散った',G.hero.s,G.hero.y+3,'n su')};
/* --- 一閃：解いた瞬間 --- */
G.release=ok=>{const H=G.hero,L=G.foes.filter(f=>f.kz&&!f.dead&&f.st!=='x'&&f.st!=='fly');if(!L.length){G.clearCuts();return}
  L.sort((a,b)=>Math.abs(a.s-H.s)-Math.abs(b.s-H.s));const far=L.reduce((a,f)=>Math.max(a,Math.abs(f.s-H.s)),0);if(!H.atk||!H.atk.air){H.atk={k:'noto',t:0,d:.62,f:.2,air:!H.gnd,hang:.4};H.crouch=false;H.cT=0}H.vs=0;H.face=Math.sign(L[0].s-H.s)||H.face;H.pas=Math.max(H.pas||0,.95);
  if(KOKU.tut)hintT=.01;KOKU.iss={t:0,i:0,L,ok,jb:KOKU.jb,kills:0,T:L.reduce((a,f)=>a+f.kz.n,0)>2?.30:.14};SFX.iss();G.focus=0;
  const l0=Math.min(...L.map(f=>f.s),H.s)-2.6,l1=Math.max(...L.map(f=>f.s),H.s)+2.6,m=engMesh('CUT',1,1,KC());m.scale.set(l1-l0,.11,1);m.renderOrder=8;m.material.uniforms.k.value=0;KOKU.vis.push({m,s:(l0+l1)/2,y:H.y,ox:0,oy:1.15,a:.035*H.face,t:0,line:1})};
let issHit=function(f,I){const H=G.hero,z=f.kz;if(!z||f.dead)return;const M=issMul(z.n,I.ok)*(I.jb?1.3:1),d=z.d*M,n=z.n,dir=Math.sign(f.s-H.s)||H.face,y=f.y+(f.fly>0?f.fly:0)+(f.lift||0)+f.h*.5,s=f.s;unCut(f);
  f.fl=1.6;FX.splash(s,y,14+n,'ink',10,dir*.5,.46);f.hurt(d,dir,{big:true,iss:1});G.pop(Math.max(1,Math.round(d)).toLocaleString(),s+R(-.2,.2),y+.9,'n is',1);SFX.issHit(n);{const last=I.i>=I.L.length,k=(.62+.075*Math.min(10,n))*(I.ok?1:.5);G.jolt(last?k:k*.6,dir,last?1.3:.5);G.stop(last?.10+.010*Math.min(10,n):.05)}G.add(Math.round(d*14),.03+n*.006);G.combo++;G.comboT=2.6;G.maxCombo=Math.max(G.maxCombo,G.combo);if(f.hp<=0){I.kills++;H.ki=clamp(H.ki+.10)}};
/* 変身などで急に解ける時は、その場ではじける */
KOKU.flush=()=>{const L=G.foes.filter(f=>f.kz),I={ok:true,jb:KOKU.jb,kills:0,L,i:0};for(const f of L){I.i++;issHit(f,I)}KOKU.n=0;KOKU.d=0;KOKU.jb=0};
/* --- 瞬刻：いま当たる寸前のものを探す --- */
function threats(){const H=G.hero,L=[],W=KOKU.WIN;for(const f of G.foes){if(f.dead||f.gone)continue;const ad=Math.abs(f.s-H.s);if(f.boss){const q=f.rm;if(q&&q.t<W+.03+(q.w||0)&&ad<q.rc+1.3&&(!q.inn||q.inn())&&Math.abs(H.y-f.y)<3.6)L.push({f})}
    else if(f.at&&Math.abs(H.y-f.y)<4){const a=f.at,rc=a.k==='dive'?6:a.rc?a.rc+(a.m==='dash'?4:1):0;if(!rc||ad>rc)continue;if(f.st==='tel'?f.telD-f.t<W+.03:f.st==='atk'&&!f.hit&&f.t<(a.m==='dash'?.5:a.k==='dive'?.6:a.m==='chain'?.45:.13))L.push({f})}}
  for(const q of G.shots){if(q.ref||q.hold>0||q.dead)continue;if(q.k==='bomb'){if((q.fu>0||q.vy<0&&q.y<groundY(q.s)+1.3)&&Math.abs(q.s-H.s)<1.9)L.push({p:q})}else{const t=((AR.on?AR.hin(q):H.s)-q.s)/(q.vs||.01);if(t>-.05&&t<W+.02&&Math.abs(q.y-H.y-1)<2.1)L.push({p:q})}}
  if(AR.on)AR.near(L,W);for(const q of G.haz)if(q.t>q.tt-W&&q.t<q.tt+q.d*.6&&(q.b||Math.abs(H.s-q.s)<q.w+.15))L.push({z:q});return L}
G.reflect=(p,h)=>{if(AR.on)return AR.refl(p);p.ref=true;p.hold=0;p.g=0;const o=p.own,al=o&&!o.dead&&!o.gone,dx=al?o.s-p.s:h.face*6,dy=al?o.y+Math.min(o.h*.5,1.6)-p.y:0,l=Math.hypot(dx,dy)||1;p.vs=dx/l*15;p.vy=dy/l*15;p.t=0};
G.just=L=>{const H=G.hero,F=ST.fx;G.dodges++;G.justs=(G.justs||0)+1;H.pas=1.2;{const q=L.find(q=>q.f);if(q&&!IN.x&&Math.abs(q.f.s-H.s)>.2)H.face=Math.sign(q.f.s-H.s)}H.swy=H.gnd&&!H.atk?.55:0;H.crouch=false;H.ki=clamp(H.ki+.5);KOKU.jb=1;SFX.just();G.stop(.13);G.jolt(.34,-H.face,2.4);G.add(600,.16);SP.gain(.16);if(F.da)H.da=F.da;if(F.dw)G.later(.05,()=>RPG.blast(H.s,H.y+1,3.2,14*ST.atk*F.dw/100));
  
  for(const q of L){if(q.f){const f=q.f;if(f.boss){f.rm=null;f.tp=null;if(!f.stuck?.())f.stun(1.0)}else f.opened(0)}else if(q.p&&q.p.refl)G.reflect(q.p,H);else if(q.p&&q.p.k!=='bomb')q.p.gz=true}
  if(KOKU.tut===1){KOKU.tut=2;KOKU.tt=0;hintT=.01;G.later(.85,()=>{if(KOKU.tut===2)G.hint(`崩れた！ 遅いあいだに ${HK.a} で斬って<b>刻む</b>`,12)})}else if(!SAVE.d.tu2){SAVE.d.tu2=1}};
/* 打ち込む直前の光。ここで「遅」 */
G.glint=(s,y,f,c='gold',z=1)=>{const m=engMesh('GLINT',1,1,c);m.scale.set(2.1*z,2.1*z,1);m.renderOrder=9;m.material.uniforms.k.value=0;KOKU.vis.push({m,s,y,ox:0,oy:0,a:.2,t:0,gl:1});SFX.glint();if(!SAVE.d.tu&&!G.tr&&!KOKU.tut&&f&&!G.less&&G.mode==='play'&&Math.abs(f.s-G.hero.s)<6&&!G.slowOn){const H=G.hero;H.ki=1;H.out=0;IN.latch=false;KOKU.cd=0;KOKU.tut=1;KOKU.tt=0;G.less={k:'js',f,t:0};G.hint(`いま！ ${HK.s}　光った瞬間なら、すり抜けて相手が崩れる`,30)}};
/* スロー中は、相手の技がどこを通るか見える */
const PTHM=()=>new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{u:{value:0},hi:{value:1},uR:{value:0},uNz:U.uNz},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'precision highp float;varying vec2 v;uniform float u,hi,uR;uniform sampler2D uNz;void main(){float n=texture2D(uNz,v*vec2(.8,.25)).r;float e=abs(v.y-.5)*2.;if(e>.93+.14*(n-.5)||v.x>.985-.12*n*e)discard;float f=step(v.x,u),ln=step(.80,e);float st=fract(v.x*9.-uR*1.3+v.y*1.1);if(ln<.5&&st>mix(.26,.62,f))discard;vec3 c=hi>.5?vec3(.86,.17,.14):vec3(.16,.38,.86);c=mix(c,vec3(1.,.86,.62),f*.30*(1.-ln));gl_FragColor=vec4(c,.97);}'});
function stepPath(){for(const f of G.foes){const p=f.tp,on=p&&(G.slowOn||KOKU.tut===1)&&!f.dead;if(on){if(!f.pth){f.pth=new THREE.Mesh(SHARED.lb||(SHARED.lb=new THREE.PlaneGeometry(1,1)),PTHM());f.pth.renderOrder=3;f.pth.frustumCulled=false;G.scene.add(f.pth)}const hi=p.k==='hi',h=hi?.95:.60,y=f.y+(hi?1.50:.34),u=f.pth.material.uniforms;u.u.value=clamp(p.u);u.hi.value=hi?1:0;u.uR.value=G.rt;PATH.pos((p.s??f.s)+(p.f??f.face)*p.rc/2,-.32,y,f.pth.position);f.pth.rotation.y=PATH.ang(f.s);f.pth.scale.set(p.rc*(p.f??f.face),h,1)}if(f.pth)f.pth.visible=!!on;f.tp=null}}
/* --- 毎コマ（dtは実時間） --- */
KOKU.step=dt=>{const H=G.hero;KOKU.cd-=dt;if(H.pas>0)H.pas-=dt;if(H.swy>0)H.swy-=dt;
  for(const f of G.foes)if(f.kz)for(let i=f.kz.L.length;i--;){const q=f.kz.L[i];q.t+=dt;if(q.t>.17){rmMesh(q.m);f.kz.L.splice(i,1);continue}put(q,f.s,f.y+(f.fly>0?f.fly:0)+(f.lift||0));q.m.material.uniforms.k.value=Math.min(1,q.t/.05)}
  for(let i=KOKU.vis.length;i--;){const q=KOKU.vis[i];q.t+=dt;put(q,q.s,q.y);const u=q.m.material.uniforms;if(q.gl){u.k.value=q.t/.30;if(q.t>.30){rmMesh(q.m);KOKU.vis.splice(i,1)}}else if(q.line){u.k.value=Math.min(1,q.t/.12);if(q.t>.24)q.m.scale.y=.16*Math.max(0,1-(q.t-.24)/.16);if(q.t>.4){rmMesh(q.m);KOKU.vis.splice(i,1)}}else{const k=q.t/.20;q.m.scale.y=.34*Math.max(0,1-k);q.m.scale.x*=1+dt*4;if(k>=1){rmMesh(q.m);KOKU.vis.splice(i,1)}}}
  const I=KOKU.iss;if(I){I.t+=dt;if(!I.go&&I.t>I.T){I.go=1;SFX.chin();if(!I.ok)G.pop('息切れ',H.s-H.face*.2,H.y+2.8,'n su')}while(I.i<I.L.length&&I.t>I.T+.05+I.i*.10)issHit(I.L[I.i++],I);
    if(I.i>=I.L.length&&I.t>I.T+.05+I.L.length*.10+.12){if(I.kills>1){RPG.gain(14*I.kills*(1+G.ch*.08),H.s,H.y+2);G.add(1500*I.kills,.05)}KOKU.iss=null;KOKU.n=0;KOKU.d=0;KOKU.jb=0;if(KOKU.tut>1)tutEnd()}}
  /* 手ほどき */
  if(KOKU.tut>1){KOKU.tt+=dt;if(KOKU.tut===2&&(KOKU.n>=4||KOKU.tt>14)){if(KOKU.n){KOKU.tut=3;KOKU.tt=0;tip3()}else tutEnd()}else if(KOKU.tut===3){if(G.slowOn&&IN.latch!==KOKU.l3)tip3();if(!G.slowOn&&!KOKU.iss)tutEnd()}}
  stage.classList.toggle('needs',KOKU.tut===1||KOKU.tut===3&&!KOKU.iss);stepPath()};
const put=(q,s,y)=>{PATH.pos(s+q.ox,.32,y+q.oy,q.m.position);q.m.rotation.set(0,PATH.ang(s),q.a)};
const tip3=()=>{KOKU.l3=IN.latch;G.hint(`${HK.s} を${IN.latch?'もう一度押す':'離す'}と、刻んだ斬りが<b>一気にはじける</b>`,30)};
function tutEnd(){KOKU.tut=0;SAVE.d.tu=1;SAVE.put();$('hint').classList.remove('on');G.later(1.3,()=>G.hint('気は、斬ると少し、かわすと大きく溜まる',5))}
/* スローの入り切り。毎コマ、入力と気を見て決める */
KOKU.gate=dt=>{const H=G.hero;if(H.out>0)H.out-=dt;const want=G.mode==='play'&&IN.slow&&!H.dead&&!G.cine&&!G.talk&&!KOKU.iss&&!G.lockUp,ws=want&&H.ki>0&&!(H.out>0)&&(G.slowOn||KOKU.cd<=0);
  if(ws!==G.slowOn){if(ws){const L=threats();if(G.less){if(G.less.k==='js'&&!L.length)L.push({f:G.less.f});G.less=null;if(KOKU.tut!==1)hintT=.2}G.slowOn=true;KOKU.jb=0;SFX.slowOn();komaGo();if(L.length)G.just(L)}else{G.slowOn=false;KOKU.cd=.30;SFX.slowOff();if(G.mode==='play'&&!H.dead&&!G.talk){if(G.cine>0)KOKU.flush();else G.release(H.ki>0||KOKU.tut>0)}else G.clearCuts()}}
  if(ws){if(!KOKU.tut)H.ki-=dt*KOKU.DR*(H.form===10?.65:1)*ST.slow;if(H.ki<=0){H.ki=0;H.out=1.0;IN.latch=false}}else if(!KOKU.iss)H.ki=clamp(H.ki+dt*KOKU.REG*ST.kir);return ws};
/* 刻まれた敵は、溜まった分だけ震える */
KOKU.tremble=()=>{for(const f of G.foes)if(f.kz&&!f.dead){const a=Math.min(.085,.014+.008*f.kz.n)*(KOKU.iss&&!KOKU.iss.go?1.5:1);f.pu.g.position.x+=R(-a,a);f.pu.g.position.y+=R(-a,a)*.5}};
KOKU.clear=()=>{KOKU.iss=null;KOKU.n=0;KOKU.d=0;KOKU.jb=0;KOKU.tut=0;for(const q of KOKU.vis)rmMesh(q.m);KOKU.vis=[];if(G.hero){G.hero.pas=0;G.hero.swy=0}};
KOKU.hud=()=>{const p=Math.round(G.hero.ki*60);if(p!==KOKU.kp){KOKU.kp=p;$('bs').style.setProperty('--p',p/60);$('bs').classList.toggle('lowk',p<16)}};
/* 刀の型：身をそらす・振り抜く・納める */
Object.assign(KP,{
  sway:{lean:18,torso:13,head:-12,uaN:50,faN:133,uaF:30,faF:108,thN:8,shN:-34,ftN:-8,toN:8,thF:46,shF:-6,ftF:0,yaw:26,aN:17,aF:10,lN:8,lF:8,ty:-20,sw:150,tl:40,th:1,bN:2,eo:103},
  /* 居合：柄に手をかけて待つ */
  iar:{lean:-24,torso:-10,head:24,uaN:32,faN:70,uaF:-15,faF:38,thN:-40,shN:-60,ftN:-34,toN:34,thF:62,shF:-14,ftF:0,yaw:30,aN:-25,aF:19,bN:-53,lN:11,lF:10,ty:18,bF:23},
  iai:{lean:-30,torso:-12,head:24,uaN:86,faN:94,uaF:-66,faF:-22,thN:-58,shN:-66,ftN:-60,toN:60,thF:80,shF:-8,ftF:0,yaw:2,aN:-6,aF:22,lN:9,lF:9,ty:36,sw:97},
  nto:{lean:-7,torso:-2,head:10,uaN:12,faN:84,uaF:17,faF:76,thN:-24,shN:-44,ftN:-18,toN:18,thF:38,shF:-14,ftF:0,yaw:28,aN:15,aF:7,bN:-20,bF:-21,lN:9,lF:9,ty:-14}});
for(const k of['sway','iar','iai','nto']){P3[k]=KP[k];const{yaw,aN,aF,lN,lF,bN,bF,ty,tl,th,eo,...q}=KP[k];POSES[k]={...POSE0,...q,sash:k==='iai'?-55:5,tw:.7}}
