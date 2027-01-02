'use strict';
/* ===== 雑魚12種：絵の人形＋それぞれの攻め方 ===== */
const WOOD=0xc99b62,WOOD2=0xa87848,INDIGO=0x3b5677,MASK=0xf8efd9,RED=0xc23c38,BRASS=0xd9a745,DARK=0x2e262b;
const PARTS=(()=>{const mk=f=>{const b=new Bake();f((g,m,c,o)=>b.add(g,m,c,{jit:.02,...o}));return b.geo()};
  return{
  star:mk(A=>{for(let i=0;i<4;i++)A(new THREE.ConeGeometry(.1,.3,4),T(Math.cos(i*Math.PI/2)*.17,Math.sin(i*Math.PI/2)*.17,0,0,0,i*Math.PI/2-Math.PI/2,1,1,.35),0x75675f,{flat:true,id:i/5});A(new THREE.CylinderGeometry(.09,.09,.09,10),T(0,0,0,Math.PI/2),0x94836f)}),
  bomb:mk(A=>{A(SPH,T(0,0,0,0,0,0,.2,.2,.2),0x2e2a2e);A(CYL,T(0,.2,0,0,0,0,.07,.08,.07),0x5a4a40);A(CYL6,T(.04,.30,0,0,0,-.4,.018,.18,.018),0xc9a86a);A(SPH,T(.09,.40,0,0,0,0,.06,.06,.06),0xffd070)}),
  coin:mk(A=>{A(CYL,T(0,0,0,Math.PI/2,0,0,.13,.04,.19),0xe8b843);A(CYL,T(0,0,0,Math.PI/2,0,0,.09,.05,.14),0xc98f28)}),
  kunai:mk(A=>{A(CONE,T(.2,0,0,0,0,-Math.PI/2,.06,.34,.03),0x8a8f98);A(CYL6,T(-.08,0,0,0,0,Math.PI/2,.022,.26,.022),0x4a2a2e);A(new THREE.TorusGeometry(.05,.016,5,10),T(-.25,0,0),0x8a8f98)}),
  feather:mk(A=>{A(CONE,T(.1,0,0,0,0,-Math.PI/2,.07,.55,.02),0x2a262e);A(CYL6,T(-.1,0,0,0,0,Math.PI/2,.012,.4,.012),0xb8a890)}),
  ball:mk(A=>{A(SPH,T(0,0,0,0,0,0,.27,.27,.27),0x4c464a);for(let i=0;i<8;i++){const a=i/8*TAU;A(CONE,T(Math.cos(a)*.28,Math.sin(a)*.28,0,0,0,a-Math.PI/2,.05,.12,.05),0x6d6466)}}),
  link:mk(A=>A(new THREE.TorusGeometry(.055,.018,5,10),T(0,0,0,0,0,0,1.3,1,1),0x6a6062)),
  }})();
const SHARED={};
let debris=[];
/* 墨に還って消える */
function vanish(pu,dir,pow=1){const g=pu.g;pu.dieV=[dir*R(3,6)*pow,R(3,6)*pow];pu.dieT=0;debris.push(pu)}
function stepDebris(dt){for(let i=debris.length;i--;){const u=debris[i];u.dieT+=dt;const k=u.dieT/(u.dieD||.55);u.u.dis.value=clamp(k);const a=PATH.ang(G.hero.s),p=u.g.position;if(!u.stay){p.x+=Math.cos(a)*u.dieV[0]*dt;p.z-=Math.sin(a)*u.dieV[0]*dt;u.dieV[1]-=14*dt;p.y+=u.dieV[1]*dt;u.mesh.rotation.z+=-u.dieV[0]*.4*dt}if(k>=1){u.free();debris.splice(i,1)}}}

/* 順番待ち：ふだんは一人ずつ。任務では、間をずらして二人まで同時に来る */
const TKL=(t,f)=>t&&t!==f&&!t.dead,TKB=f=>!MS.on||MS.on.def.solo?TKL(G.token,f):TKL(G.token,f)&&(TKL(G.tk2,f)||G.rt-(G.tkT||0)<.6),CF=()=>MS.on?MS.on.def.cf||.58:1,TKT=f=>{if(TKL(G.token,f))G.tk2=f;else G.token=f;G.tkT=G.rt};
class Foe{
  constructor(s,o={}){this.s=s;this.d=o.d??0;this.y=o.y??groundY(s);this.vy=0;this.vs=0;this.face=-1;this.t=0;this.st='in';this.dead=false;this.fl=0;this.hc=.95;this.h=1.8;this.r=.5;this.dz=null;this.o=o}
  body(n,o={}){this.pu=mkPu(n,o);G.scene.add(this.pu.g);this.n=n;this.ps=this.s;
    const sh=this.shd=new THREE.Mesh(SHARED.sg||(SHARED.sg=new THREE.CircleGeometry(1,20)),SHARED.sm||(SHARED.sm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uNz:U.uNz},vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'precision highp float;varying vec2 v;uniform sampler2D uNz;void main(){float n=texture2D(uNz,v*.3+.2).g;float r=length(v);if(r>.62+n*.6)discard;gl_FragColor=vec4(.22,.15,.13,.55*(1.-smoothstep(.3,1.1,r)));}',blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor})));sh.rotation.order='YXZ';G.scene.add(sh);this.sw=this.pu.D.w*this.pu.U*.36}
  place(dt=G.wdt||0){const p=this.pu,ds=this.s-this.ps;this.ps=this.s;p.tick(dt,this.face,Math.abs(ds)<1?ds:0);PATH.pos(this.s,this.d,this.y,p.g.position);const a=PATH.ang(this.s);p.g.rotation.y=a;this.fl=Math.max(0,this.fl-G.rdt*7);p.u.fl.value=this.fl*.8;
    const f=floorAt(this.s,this.y+.3).y,h=clamp(1-(this.y-f)/6);this.shd.visible=f>-20&&p.g.visible&&Math.abs(this.d)<2;PATH.pos(this.s,this.d,f+.025,this.shd.position);this.shd.rotation.set(-Math.PI/2,a,0);this.shd.scale.set(this.sw*(.4+.6*h),.42*h+.05,1)}
  off(){this.mark(null);if(this.kz)unCut(this,true);if(this.pth){this.pth.removeFromParent();this.pth.material.dispose();this.pth=null}this.dizzyStars(false);if(this.shd)this.shd.removeFromParent();if(this.dz)this.dz.removeFromParent();if(this.mk)this.mk.removeFromParent()}
  kill(anim){this.dead=true;this.off();if(this.pu&&!anim)this.pu.free()}
  free(){if(G.token===this)G.token=null;if(G.tk2===this)G.tk2=null}
  get cy(){return this.y+this.hc}
  mult(){return 1}
  block(){return false}
  dizzyStars(on,y){if(on&&!this.dz){this.dz=new THREE.Group();for(let i=0;i<4;i++){const m=new THREE.Mesh(SHARED.dz||(SHARED.dz=new THREE.OctahedronGeometry(.11,0)),FX.flat(FX.COL.gold));this.dz.add(m)}G.scene.add(this.dz)}if(this.dz){this.dz.visible=on;if(on){PATH.pos(this.s,this.d,this.y+y,this.dz.position);this.dz.children.forEach((m,i)=>{const a=G.time*5+i*TAU/4;m.position.set(Math.cos(a)*.42,Math.sin(a*2)*.05,Math.sin(a)*.42)})}}}
  /* 攻撃の予告：上段は赤、下段は藍 */
  mark(type,k,dx=.95){if(type&&!this.mk){this.mk=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({uniforms:{t:{value:G.tx[type]}},side:THREE.DoubleSide,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'precision highp float;varying vec2 v;uniform sampler2D t;void main(){vec4 c=texture2D(t,v);if(c.a<.5)discard;gl_FragColor=vec4(c.rgb,1.);}'}));G.scene.add(this.mk)}
    if(this.mk){this.mk.visible=!!type;if(type){this.mk.material.uniforms.t.value=G.tx[type];PATH.pos(this.s+this.face*dx,.7,this.y+(type==='hi'?1.75:.5),this.mk.position);this.mk.rotation.y=PATH.ang(this.s);this.mk.scale.setScalar((.86+.10*Math.sin(G.rt*18))*Math.min(1,k*6))}}}
}
/* 姿勢：A=溜め B=打ち込み（角度は度、x,yは絵の画素。xは−が前） */
const HURT={to:-20,x:18,hd:-10,aF:-22,aB:16,y:-4},DIZZY={to:14,x:-4,y:-16,hd:24,aF:22,eF:14,aB:-12};
const EN={
  kitsune:{nm:'狐面衆',hp:26,v:2.3,h:1.75,r:.5,want:1.6,atk:[
    {k:'hi',A:{to:-12,x:16,aF:-104,eF:-34,aB:14,hd:4},B:{to:15,x:-40,aF:-30,eF:4,aB:-34,fFx:-26},rc:2.25,c:'ink'},
    {k:'lo',A:{to:12,x:14,y:-20,aF:34,eF:42,aB:-26},B:{to:24,x:-38,y:-34,aF:6,eF:-4,aB:-50,fFx:-24},rc:2.25,c:'ink'}]},
  yari:{nm:'竹槍兵',hp:30,v:1.6,h:2,r:.5,want:2.7,atk:[
    {k:'hi',A:{to:-8,x:26,w:26,wx:46,wy:-24},B:{to:12,x:-46,w:30,wx:-74,wy:6,fFx:-34},rc:3.7,tel:.85,c:'ink',thr:1},
    {k:'lo',A:{to:2,x:24,y:-14,w:40,wx:36,wy:-10},B:{to:14,x:-42,y:-26,w:40,wx:-64,wy:-26,fFx:-34},rc:3.7,tel:.85,c:'ink',thr:1}]},
  rikishi:{nm:'荒力士',hp:74,v:1.2,h:2.1,r:.85,hc:1.05,want:1.9,heavy:1,atk:[
    {k:'hi',A:{to:-10,x:22,aF:16,eF:-46,aB:-10},B:{to:12,x:-40,aF:-8,eF:10,aB:-10,fFx:-34},rc:2.6,tel:.9,ln:6,c:'red'},
    {k:'lo',m:'stomp',A:{to:-15,x:22,y:14,fFx:-26,fFy:96,gF:-8,aF:-24,aB:10},B:{to:10,x:-6,y:-24,aF:10},rc:2.2,tel:1,c:'red'}]},
  bakudan:{nm:'爆破屋',hp:22,v:2,h:1.85,r:.5,want:5.2,far:1,atk:[
    {k:'bomb',A:{to:-16,x:14,aF:-46,eF:-44,aB:10,hd:4},B:{to:18,x:-24,aF:-10,eF:10,aB:-26,fFx:-20},tel:.6}]},
  karasu:{nm:'鴉天狗',hp:30,v:2.1,h:2,r:.55,want:4.4,far:1,atk:[
    {k:'dive',A:{to:-10,wF:-34,wB:30,y:14,aF:-20},B:{to:38,wF:10,wB:-30,aF:-30,eF:-20,fFx:60,fBx:70,fFy:50,fBy:60},tel:.75},
    {k:'feather',A:{to:-12,wF:-40,wB:34},B:{to:14,wF:26,wB:-22},tel:.6}]},
  kasa:{nm:'傘張りの女',hp:38,v:1.5,h:2.1,r:.55,want:2.1,guard:1,atk:[
    {k:'hi',A:{to:-10,x:18,w:-16,aB:-10},B:{to:10,x:-40,w:-10,wx:-40,wy:20,aB:14},rc:2.7,tel:.8,c:'red'},
    {k:'lo',A:{to:-4,x:14,y:-6,w:-24,wx:14,wy:14,aB:-16},B:{to:16,x:-34,y:-18,w:20,wx:-34,wy:-26,aB:20,t2:-10},rc:2.7,tel:.8,c:'red'}]},
  chochin:{nm:'提灯お化け',hp:26,v:1.5,h:1.9,r:.6,want:4,far:1,atk:[
    {k:'fire',A:{to:-16,hd:-10,x:16,aF:-30,aB:20},B:{to:14,hd:12,x:-18,aF:14,aB:-20},tel:.75},
    {k:'hi',near:1,A:{to:-12,x:14,aF:-60,eF:-30},B:{to:18,x:-40,aF:-6,eF:10,fFx:-26},rc:2.2,c:'red'}]},
  kusari:{nm:'鎖分銅の忍',hp:34,v:1.9,h:1.9,r:.5,want:4,far:1,atk:[
    {k:'hi',m:'chain',A:{to:-10,x:16,aB:58,eB:30,aF:14},B:{to:16,x:-26,aB:120,eB:40,aF:20,fFx:-22},rc:5.4,tel:.8},
    {k:'lo',m:'chain',A:{to:4,x:14,y:-20,aB:-20,eB:-16,aF:-10},B:{to:18,x:-26,y:-30,aB:-60,eB:-30,aF:14,fFx:-22},rc:5.4,tel:.8}]},
  kunoichi:{nm:'くノ一',hp:30,v:2.6,h:1.9,r:.45,want:3.4,far:1,atk:[
    {k:'hi',m:'behind',A:{to:-8,x:10,aF:-14,aB:-10},B:{to:16,x:-46,aF:-74,eF:-60,aB:-40,fFx:-26},rc:2.1,tel:.62,c:'ink'},
    {k:'lo',m:'behind',A:{to:6,y:-20,x:8},B:{to:-16,x:-10,y:-34,fFx:-96,fFy:12,aF:-10},rc:2.3,tel:.62,c:'ink'},
    {k:'kunai',A:{to:-12,x:12,aF:-40,eF:-24},B:{to:14,x:-16,aF:-20,eF:40},tel:.5}]},
  onimusha:{nm:'鬼武者',hp:92,v:1.15,h:2.4,r:.9,hc:1.2,want:2.4,heavy:1,atk:[
    {k:'lo',m:'stomp',A:{to:-18,x:28,y:14,w:-20,wx:18,wy:34,fFx:-16,fFy:74},B:{to:20,x:-28,y:-30,w:9,wx:-12,wy:-16,fFx:-20},rc:3,tel:1.05,c:'red'},
    {k:'hi',A:{to:-15,x:30,w:-10,wx:36,wy:26},B:{to:13,x:-48,w:-7,wx:-44,wy:34,fFx:-26},rc:3.2,tel:.95,ln:3,c:'red'}]},
  tanuki:{nm:'盗っ人狸',hp:24,v:3.1,h:1.8,r:.55,want:5.5,far:1,thief:1,atk:[
    {k:'coin',A:{to:-12,x:12,aF:-46,eF:-40},B:{to:14,x:-18,aF:-6,eF:16},tel:.5}]},
  deku:{nm:'木偶の鋸',hp:36,v:1.8,h:2.1,r:.5,want:3,atk:[
    {k:'lo',m:'dash',A:{to:-4,x:30,y:-20,aF:26,eF:18,aB:-20},B:{to:18,x:-44,y:-30,aF:22,eF:4,aB:-50},rc:1.9,tel:.8,c:'ink'},
    {k:'hi',A:{to:-12,x:20,aF:-84,eF:-30},B:{to:16,x:-46,aF:-28,eF:8,fFx:-30},rc:2.6,tel:.8,c:'ink'}]},
};
/* 巻が進むほど、修羅の段が上がるほど、敵の体力が増える */
const HPS=(c=G.ch,l=G.loop||0)=>(1+c*.11)*(1+l*.75);
class Ene extends Foe{
  constructor(n,s,o={}){super(s,o);const E=this.E=EN[n];this.kd=n;this.hp=this.max=Math.round((o.hp||E.hp)*HPS()*(o.el?2.3:1));this.h=E.h*(o.el?1.13:1);this.ps0=34*HPS();this.r=E.r;this.hc=E.hc||.95;this.heavy=E.heavy;this.body(n,o.el?{k:1.14}:{});this.from=o.from||'back';this.cool=R(.3,.9)*CF();this.next=o.first||null;this.po={};this.ai=0;
    if(this.from==='back'){this.d=-13;this.y0=this.y;this.jt=0}else if(this.from==='drop')this.y+=9;else this.st='walk';this.pu.g.visible=true}
  pose(q,k){this.po=q;this.pk=k}
  pickAtk(ad){const L=this.E.atk;if(this.next){const a=L.find(x=>x.k===this.next);this.next=null;if(a)return a}const ok=L.filter(a=>a.near?ad<2.6:true);return ok[Math.random()*ok.length|0]}
  update(dt){const H=G.hero,E=this.E,dx=H.s-this.s,ad=Math.abs(dx);this.t+=dt;const fl=floorAt(this.s,this.y,.5);this.floor=fl.y;let bob=0,air=false;
    if(this.frz>0){if(this.st==='fly'||this.st==='x')this.frz=0;else{this.frz-=dt;this.t-=dt;this.mark(null);this.pu.u.gl.value.set(.45,.80,1.,1.5);if(this.frz<=0){this.pu.u.gl.value.w=0;FX.splash(this.s,this.y+1,10,'ice',5,0,.24)}if(this.y>fl.y+.05){this.vy-=26*dt;this.y=Math.max(fl.y,this.y+this.vy*dt)}this.place(0);return}}
    if(this.o.el&&!this.brn)this.pu.u.gl.value.set(.95,.16,.20,.34+.16*Math.sin(G.time*5));this.pk=12;this.po={};
    switch(this.st){
      case'in':if(this.from==='back'){this.jt+=dt/.85;const k=clamp(this.jt);this.d=lerp(-13,0,k);this.y=lerp(this.y0+1.2,this.y0,k)+Math.sin(k*Math.PI)*4.2;this.pose({to:18,fFy:50,fBy:70,fFx:30,fBx:-20,aF:-40,aB:30,wF:-20,wB:20},12);if(k>=1){this.y=this.y0;this.land()}}
        else{this.vy-=26*dt;this.y+=this.vy*dt;this.pose({to:10,fFy:30,fBy:46,aF:-60,aB:40,wF:-30,wB:26},12);if(this.y<=fl.y){this.y=fl.y;this.vy=0;this.land()}}air=true;break;
      case'walk':{if(ad>.2)this.face=Math.sign(dx);this.cool-=dt;const ok=Math.abs(H.y-this.y)<2.4,busy=TKB(this);let want=E.want;if(busy)want=Math.max(want,3.3);
        let v=0;if(ad>want+.2)v=E.v*this.face*(1+.07*Math.min(6,G.loop||0));else if(ad<want-(E.far?1.6:.5)&&(E.far||busy))v=-E.v*(E.far?.9:.6)*this.face;
        if(v&&floorAt(this.s+v*dt*8,this.y,.6).y>this.y-.8){this.s+=v*dt}
        for(const f of G.foes)if(f!==this&&f instanceof Ene&&Math.abs(f.s-this.s)<.95&&f.st==='walk')this.s+=Math.sign(this.s-f.s||1)*1.0*dt;
        this.pose(E.guard?{w:4,wx:-14}:{},10);
        if(this.cool<=0&&ok&&!H.dead&&ad<(E.far?9:6)){const lim=G.foes.filter(f=>f.far_&&!f.dead).length;if(E.far?(!busy||lim<1):!busy){if(!busy)TKT(this);const a=this.at||(this.at=this.pickAtk(ad)),rc=a.rc?a.rc-.15:8.5;if((a.m==='behind'||ad<rc)&&H.inv<=.2){this.begin(a)}}}break}
      case'tel':{const a=this.at,D=(a.tel||.72)*(G.loop?Math.max(.68,1-.08*G.loop):1)*(ST.x.suzu?1.14:1)*(MS.on?MS.on.def.tl||.86:1);this.pose(a.A,16);bob=Math.sin(G.time*60)*.012;const hl=a.k==='hi'||a.k==='lo';this.telD=this.ctr?D*.8:D;if(hl||a.k==='dive'){if(hl){this.tp={k:a.k,rc:a.rc,u:this.t/this.telD};this.mark(a.k,this.t,.95+(this.r>.7?.4:0));G.lesson(this)}if(!this.gln&&this.telD-this.t<KOKU.WIN){this.gln=1;G.glint(this.s+this.face*.35,this.y+this.h*.82,hl&&ad<a.rc+.6?this:null)}}else if(a.k!=='fire'||1)this.fl=Math.max(this.fl,.16*clamp(this.t/D));
        if(a.k==='dive'){this.y=damp(this.y,fl.y+2.9,5,dt);air=true}
        if(this.t>this.telD){this.ctr=0;this.st='atk';this.t=0;this.hit=false;this.shot=0;this.mark(null);SFX.whoosh();this.start(a)}break}
      case'atk':this.strike_(dt,dx,ad,H);air=this.at?.k==='dive';break;
      case'dizzy':this.pose(DIZZY,8);bob=Math.sin(this.t*7)*.03;if(this.t>2.6){this.st='walk';this.t=0;this.cool=.8}break;
      case'hurt':this.pose(HURT,30);this.s+=this.vs*dt;this.vs*=Math.exp(-7*dt);if(this.t>.34){this.st=this.wasD>0?'dizzy':'walk';if(this.wasD>0)this.t=2.6-this.wasD;this.cool=Math.max(this.cool,MS.on?.22:.45)}break;
      case'fly':{this.vy-=17*dt;this.y+=this.vy*dt;this.s+=this.vs*dt;this.d+=(this.vd||0)*dt;this.pu.mesh.rotation.z-=this.vs*.9*dt*this.pu.g.scale.x;this.pose({...HURT,fFy:30,fBy:50,aF:-60,aB:60},30);air=true;
        for(const f of G.foes)if(f!==this&&!f.dead&&f.st!=='fly'&&f.st!=='in'&&Math.abs(f.s-this.s)<f.r+.7&&Math.abs(clamp(this.y+.8,f.y,f.y+f.h)-this.y-.8)<.9){G.strike(f,16,Math.sign(this.vs),{big:true,chain:true});this.t=9}
        if(this.t>.62||(this.vy<0&&this.y<=fl.y)){this.st='x';G.breakFoe(this,Math.sign(this.vs))}break}
    }
    if(this.dead)return;if(this.st!=='tel')this.mark(null);
    if(!air&&this.st!=='in'){if(this.y>fl.y+.05){this.vy-=26*dt;this.y=Math.max(fl.y,this.y+this.vy*dt)}else{this.y=Math.max(fl.y,-50);this.vy=0}}
    if(this.n==='karasu'&&(air||this.st==='tel'))this.po={...this.po,wF:(this.po.wF||0)+22*Math.sin(G.time*16),wB:(this.po.wB||0)-18*Math.sin(G.time*16)};
    this.dizzyStars(this.st==='dizzy',this.h+.25);this.pu.to(this.po,this.pk,dt);this.y+=bob;this.place(dt);this.y-=bob;if(this.ch)this.chain(dt)}
  begin(a){this.at=a;this.st='tel';this.t=0;this.gln=0;this.kind=a.k;const H=G.hero;
    if(a.m==='behind'){FX.splash(this.s,this.y+1,16,'ink',5,0,.5);const s=H.s-H.face*1.5,L=G.lock||[-99,999];this.s=clamp(s,L[0]+.8,L[1]-.8);if(floorAt(this.s,H.y+.6,.6).y<H.y-1.5)this.s=H.s+H.face*1.5;this.ps=this.s;this.y=Math.max(floorAt(this.s,H.y+.6,.6).y,groundY(this.s));this.face=Math.sign(H.s-this.s)||1;this.pu.turn=this.face;FX.splash(this.s,this.y+1,16,'ink',5,0,.5);SFX.puff()}
    if(a.k==='hi'||a.k==='lo')SFX.tel(a.k);else SFX.puff()}
  start(a){const f=this.face,H=G.hero;
    if(a.c){const thr=a.thr;if(thr)for(let i=0;i<3;i++)FX.streak(this.s+f*(1.4+i*.5),this.y+(a.k==='hi'?1.45:.55)+i*.06-.06,.3,2.2);else FX.arc(this.s+f*.4,this.y+(a.k==='hi'?1.35:.55),f,{a0:a.k==='hi'?110:-60,a1:a.k==='hi'?-30:40,r:Math.max(1.5,a.rc*.72),ey:.5,c:a.c,dur:.24})}
    if(a.k==='bomb'){const d=clamp(Math.abs(H.s-this.s),2,8.5),T=.95;G.shot({k:'bomb',s:this.s+f*.7,y:this.y+1.7,vs:f*(d-.7+H.vs*f*.35)/T,vy:.5*13*T-1.6/T,g:13,own:this,refl:1});SFX.swish()}
    if(a.k==='kunai'){for(let i=0;i<2;i++)G.later(i*.16,()=>{if(!this.dead)G.shot({k:'kunai',s:this.s+f*.7,y:this.y+(i?.55:1.5),vs:f*10.5,vy:0,own:this,refl:1})});SFX.star()}
    if(a.k==='coin'){for(let i=0;i<3;i++)G.later(i*.12,()=>{if(!this.dead)G.shot({k:'coin',s:this.s+f*.7,y:this.y+1.3,vs:f*(6+i*1.3),vy:3.4-i*.9,g:9,own:this,refl:1})});SFX.star()}
    if(a.k==='feather'){const an=Math.atan2(H.y+1-this.y-1.4,H.s-this.s);for(let i=-1;i<2;i++){const q=an+i*.2;G.shot({k:'feather',s:this.s+f*.6,y:this.y+1.5,vs:Math.cos(q)*8.5,vy:Math.sin(q)*8.5,own:this,refl:1})}SFX.star()}
    if(a.k==='dive'){this.dv=[this.s,this.y,H.s+f*3.2];}
    if(a.m==='chain')this.ch=this.mkChain()}
  strike_(dt,dx,ad,H){const a=this.at,f=this.face,t=this.t;this.pose(a.B,a.m==='stomp'?60:48);let end=.62;
    const test=(rc,t0,t1)=>{if(t>t0&&t<t1&&!this.hit&&ad<rc&&(Math.sign(dx||f)===f||ad<.6)&&Math.abs(H.y-this.y)<2.3){const safe=a.k==='hi'?H.crouch:H.y>this.y+.32;if(safe){this.hit=true;this.dodged();}else if(t>t0+.04){this.hit=true;H.damage(f,this)}}};
    if(a.m==='stomp'){end=1.05;if(t<.12){this.s+=f*2.4*dt}if(!this.bm&&t>.09){this.bm=1;SFX.boom();G.shake(.42);FX.dust(this.s+f*1.2,this.y,9,f);FX.ring(this.s+f*1.2,this.y+.1,3.2);for(const q of[1,-1])G.shot({k:'wave',s:this.s+f*1.2+q*.5,y:this.y,vs:q*7.5,vy:0,own:this,life:.75})}test(a.rc,.05,.2)}
    else if(a.m==='dash'){end=.95;if(t<.5){this.s+=f*8.6*dt;if(Math.random()<.5)FX.p(this.s+f*1,this.y+.4,.1,{vs:-f*4,vy:3,c:'gold',sz:.14,life:.25});test(a.rc,.02,.5)}}
    else if(a.m==='chain'){end=.95}
    else if(a.k==='dive'){end=1.25;const[s0,y0,s1]=this.dv,k=clamp(t/.62),g=Math.max(floorAt(s1,this.y+3,9).y,groundY(this.s));this.s=lerp(s0,s1,k);const L=G.lock;if(L)this.s=clamp(this.s,L[0]+.7,L[1]-.7);const lo=(groundY(this.s)>-20?groundY(this.s):y0-2.9)+.75;this.y=lerp(y0,lo,Math.sin(Math.min(1,k*1.0)*Math.PI));if(!this.hit&&Math.abs(H.s-this.s)<.95&&t<.62){const safe=H.crouch||H.y>this.y+1.5;if(safe){if(Math.abs(H.s-this.s)<.5){this.hit=true;this.dodged();return}}else if(Math.abs(H.y-this.y)<1.7){this.hit=true;H.damage(f,this)}}if(t>.62){this.pose({wF:-20,wB:20},8);this.y=damp(this.y,groundY(this.s)>-20?groundY(this.s):this.y,5,dt)}}
    else if(a.k==='fire'){end=1.15;if(t>this.shot*.17&&this.shot<4){const lo=this.lowf??(this.lowf=Math.random()<.5);G.shot({k:'fire',s:this.s+f*.9,y:this.y+(lo?.5:1.45),vs:f*(6.4),vy:0,own:this,refl:1,big:1.1});this.shot++;SFX.fire()}if(t>1.1)this.lowf=undefined}
    else if(a.rc){if(t<.16)this.s+=f*(a.ln||3.4)*dt;test(a.rc,.03,.16)}
    if(this.st==='atk'&&t>end){this.st='walk';this.t=0;this.cool=R(.75,1.5)*(this.E.far?1.35:1)*CF();this.at=null;this.bm=0;this.free();if(this.y>this.floor+.3)this.vy=0}}
  dodged(){this.opened(G.slowOn?0:1.1);G.dodge(this)}
  /* 崩れる：t0が小さいほど長い */
  opened(t0=0){this.st='dizzy';this.t=t0;this.at=null;this.bm=0;this.hit=true;this.spn=0;this.mark(null);this.free();if(this.ch)this.ch.hit=true}
  /* 同じ相手に普通の連打を続けると弾かれる */
  spam(){if(this.heavy||this.frz>0||this.st==='in')return false;this.spn=G.rt-(this.spT||-9)<1.25?(this.spn||0)+1:1;this.spT=G.rt;return this.spn>(this.o.el?2:3)}
  parry(dir){const H=G.hero;this.spn=0;this.hp=Math.max(1,this.hp);SFX.parry();FX.hit(this.s-dir*.6,this.y+1.2,1.1,'gold');G.pop('弾き',this.s-dir*.4,this.y+this.h+.5,'g');G.stop(.07);G.jolt(.42,-dir,.4);H.atk=null;H.vs=-dir*7.5;const a=this.E.atk.find(q=>q.rc&&(!q.m||q.m!=='behind'))||this.E.atk[0];this.st='walk';this.face=Math.sign(H.s-this.s)||this.face;if(G.token&&G.token!==this)G.token=null;G.token=this;this.ctr=1;this.begin(this.E.atk.filter(q=>q.rc&&q.m!=='behind')[Math.random()*2|0]||a);if(!G.lessons.par&&SAVE.d.tu){G.lessons.par=1;G.hint(`連打は弾かれる。光ったら ${HK.s}`,4.5)}}
  /* 鎖分銅：手元から伸びて戻る */
  mkChain(){const g=new THREE.Group(),b=new THREE.Mesh(PARTS.ball,G.partM);g.add(b);const L=[];for(let i=0;i<14;i++){const m=new THREE.Mesh(PARTS.link,G.partM);g.add(m);L.push(m)}G.scene.add(g);return{g,b,L,t:0,a:this.at,hit:false,s:0}}
  chain(dt){const c=this.ch,H=G.hero;c.t+=dt;const u=c.t/.62,f=this.face,R0=c.a.rc,e=u<.45?1-Math.pow(1-u/.45,2):1-Math.pow((u-.45)/.55,2),hi=c.a.k==='hi',h=this.pu.boneAt('eB'),bs=this.s+f*(.3+R0*e),by=this.y+(hi?1.5:.42)+(hi?.15:.05)*Math.sin(u*9),s0=this.s+h.x,y0=this.y+h.y;
    PATH.pos(bs,.25,by,c.b.position);c.b.rotation.z=c.t*14;c.L.forEach((m,i)=>{const k=(i+.5)/14;PATH.pos(lerp(s0,bs,k),.22,lerp(y0,by,k)-Math.sin(k*Math.PI)*.35*(1-e)-.06*Math.sin(k*9+c.t*20),m.position);m.rotation.set(i%2?1.2:0,PATH.ang(this.s),Math.atan2(by-y0,(bs-s0)))});
    if(u<.7&&!c.hit&&Math.abs(H.s-bs)<.75&&Math.abs(H.y-this.y)<2.4&&Math.sign(H.s-this.s)===f){const safe=hi?H.crouch:H.y>this.y+.45;if(safe){c.hit=true;if(this.st==='atk')this.dodged()}else{c.hit=true;H.damage(f,this)}}
    if(u>=1||this.st==='hurt'||this.st==='fly'||this.dead){c.g.removeFromParent();this.ch=null}}
  off(){super.off();if(this.ch){this.ch.g.removeFromParent();this.ch=null}}
  land(){this.st='walk';this.t=0;this.d=0;FX.dust(this.s,this.y,7);SFX.land()}
  mult(){return this.st==='dizzy'||this.wasD>0&&this.st==='hurt'?2:1}
  /* 傘の女は、正面からの攻撃を傘で受け流す */
  block(dir,o){return this.E.guard&&this.st==='walk'&&dir===-this.face&&!G.slowOn&&!o.sp&&!o.chain&&!o.refl}
  hurt(dmg,dir,o){const was=this.st;if(this.st==='fly'||this.st==='x')return;this.hp-=dmg;this.fl=1;
    /* 大きな敵は、ふらつくまでひるまない */
    if(this.heavy&&!o.iss&&this.hp>0&&was!=='dizzy'&&!(was==='hurt'&&this.wasD>0)){this.vs=0;this.s+=dir*.08;this.poise=(this.poise||0)+dmg;if(this.poise<this.ps0||was==='atk')return;this.poise=0;this.wasD=.0}
    this.free();this.mark(null);this.at=null;this.bm=0;if(was==='dizzy')this.wasD=2.6-this.t;else if(was!=='hurt')this.wasD=0;else if(this.wasD>0)this.wasD-=.3;this.t=0;this.vs=dir*(o.big?6:3)*(this.heavy?.4:1);this.d=0;
    if(this.hp<=0){this.st='fly';this.vs=dir*R(8,11)*(this.heavy?.7:1);this.vy=R(4,7);this.vd=Math.random()<.3?6:R(-2,0);this.y+=.1;if(this.E.thief)for(let i=0;i<2;i++)G.item(this.s+i*.5,this.y+1,'ki')}else this.st='hurt'}
}
