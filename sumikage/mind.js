'use strict';
/* ===== 明鏡止水：追いこまれると入る、自分だけの世界 =====
   ボス戦で二度くらうと、音が消え、静かな水の上に立つ。師匠が、いまくらった技の返し方を教え、
   影を相手に一度だけ試せる。戦いにもどると、同じ技が来た時に、返す瞬間が光って見える */
NAME.sensei='師匠';
const KG=()=>TOUCH?'<kbd class="p">守</kbd>':K('F','p');
/* 技ごとの助言：[何をされたか, どう返すか, 稽古の時の短い言葉] */
const MADV={
  cut:['刃の速さに、目を奪われるな。','刃が光って、ひと呼吸。当たる寸前に、「守」だ。',()=>`当たる<b>寸前</b>に ${KG()}　弾けば、相手の体勢が崩れる`],
  heavy:['連撃の終わりに、重い一太刀が来る。','あれは受けるな。光った瞬間に、「遅」だ。',()=>`刃が<b>光った瞬間</b>に ${HK.s}　すり抜けて、斬り返せる`],
  dcut:['踏みこみの速さに、身がすくんだな。','逃げるから、追いつかれる。寸前で「守」。弾いてみせろ。',()=>`飛びこんでくる<b>寸前</b>に ${KG()}`],
  blue:['足もとを、なぎに来ておる。','床が青く光ったら、「跳」。越えれば、相手が崩れる。',()=>`<i class="lo">青い床</i>が満ちる寸前に ${HK.j}`],
  ring:['地を走るものは、受けられぬ。','引きつけて、「跳」で越えろ。早く跳べば、落ちたところをやられる。',()=>`足もとに来る<b>寸前</b>に ${HK.j}`],
  red:['赤い床は、どんな刀でも受けられぬ。','床が満ちる前に、横へ抜けろ。うしろへは、逃げるな。',()=>`<i class="hi">赤い床</i>が満ちる前に、<b>横へ</b>走る`],
  zone:['おまえの足もとを、狙っておる。','止まるな。横へ、横へと、走りつづけろ。',()=>`<i class="hi">赤い円</i>の外へ、<b>止まらずに</b>走る`],
  dash:['まっすぐな技だ。まっすぐにしか、来ぬ。','引きつけて、横へ半歩。それで、届かぬ。',()=>`<i class="hi">赤い帯</i>から、<b>横へ</b>出る`],
  side:['地割れは、三方へ走る。','割れ目と割れ目の、あいだに立て。',()=>`赤い筋の<b>あいだ</b>へ、横に動く`],
  floor:['床が、すべて染まったな。だが、かならず抜け道はある。','染まらぬ場所を見ろ。そこへ、走れ。',()=>`染まっていない<b>丸い場所</b>へ走る`],
  shot:['飛んでくるものに、背を向けるな。','寸前で「守」。弾けば、持ち主のところへ帰っていく。',()=>`飛んでくる玉が当たる<b>寸前</b>に ${KG()}`],
  bomb:['落ちたあとに、はじける。','落ちる場所の円を見ろ。その外へ出ろ。',()=>`落ちてくる円の<b>外へ</b>出る`],
  lock:['力で押しあえば、力の強い方が勝つ。','「打」を、ためらわずに連打しろ。迷った手は、軽い。'],
  iai:['光る前に動けば、斬られる。遅れても、斬られる。','光だけを待て。光ったら、ほかの何も考えずに「打」。'],
  foe:['あせるな。敵は、かならず光ってから動く。','光った瞬間に「遅」。迷ったら、「守」だ。']};
/* 相手と技に合わせた助言 */
const MSPC={
  guren:{gNami:['火の輪は、三つ来る。','一つ跳んで、気をゆるめるな。降りたら、また跳べ。',()=>`走ってくる輪を ${HK.j} で、<b>三度</b>越える`],heavy:['金棒が、青く光ったな。あれが、重い大振りだ。','青く光った瞬間に、「遅」。金棒は地に刺さり、抜けなくなる。',()=>`金棒が<b>青く光った瞬間</b>に ${HK.s}　金棒が地面に刺さる`],
    cut:['鬼の連撃は、わざと拍子をずらしてある。','腕を見るな。光だけを見ろ。光って、ひと呼吸で「守」だ。',null],
    charge3:['「鬼車」か。あの男は、まっすぐにしか走れぬ。','岩を背にして立て。来たら、ぶつかる寸前に横へ抜けろ。',()=>`岩を背にしたまま待ち、<i class="hi">赤い帯</i>から<b>横へ</b>抜ける`],
    leap3:['空の鬼を見るから、遅れる。見るのは、床だ。','赤い円から出ろ。着地のあとに走る輪は、「跳」で越える。',()=>`<i class="hi">赤い円</i>の外へ。走ってくる輪は ${HK.j}`],
    gslam:['「地獄落とし」は、受ければ腕が折れる。','振りあげたら、もう横へ走れ。遅れたら「遅」。金棒が刺さる。',null],
    fire3:['鬼の火も、火は火だ。弾けば、帰る。','寸前で「守」。鬼に、自分の火を味わわせてやれ。',null]},
  kasa:{cut:['傘に斬りこむから、跳ね返される。','先に打たせろ。寸前で「守」。弾けば、傘が閉じる。',null]},
  kogane:{cut:['狐火に守られておるうちは、刃が浅い。','寸前で「守」。弾くたびに、狐火がひとつ消える。',null]},
  gensai:{gRing:['五色の輪は、まわりから先に噴く。','輪の中で、待て。まわりが噴いたら、すぐ外へ出ろ。',()=>`まわりが噴くまで<b>動かない</b>。噴いたら、真ん中から出る`],cut:['……わしの太刀筋は、おまえがいちばん、知っておるはずだ。','竹林を思い出せ。光って、ひと呼吸。そこで、「守」。',null]},
  kage:{kSink:['影は、おまえの足もとから出てくる。','足もとに赤い円が出たら、迷わず走れ。止まるな。',null],cut:['あれは、おまえだ。おまえの癖で、斬ってくる。','自分なら、いつ打つか。……そこで、「守」だ。',null]}};
const MOVN={sweep_:'地なぎ',gCut:'影歩き',sCut:'影斬り',wClaw:'骸の爪',uCut:'無の爪',kSky:'黒羽の雨'};
const madv=(kd,k,mv)=>{const g=MADV[k]||MADV.red,s=MSPC[kd]||{},q=s[mv]&&!['cut','heavy'].includes(k)?s[mv]:s[k];return q?[q[0],q[1],q[2]||g[2]]:g};
const MIND={n:0,c:0,on:null,last:null,cu:null,S:null,MAX:1,
  /* 師匠が現れるのは、1回の戦いで1度だけ。続けて次のボスが出てきた時も、同じ戦いとして数える */
  reset(same){this.n=0;if(!same)this.c=0;this.pn=0;this.cu=null;this.last=null;this.cueOff()},
  /* 師匠の3Dを、戦いの裏で読んでおく */
  async pre(){if(G.tr||G.loading||!AR.can())return;try{await Promise.all([loadSpr('gensai'),B3.load('gensai')])}catch(e){}},
  /* くらった。何に当たったかを覚える */
  hit(H,src){const b=AR.B;let k,mv=null;if(!AR.fight()){this.last={k:'foe'};return}
    if(src&&src.k&&!src.boss)k='shot';else if(src&&src.gk)k=b.bgO?'dcut':src.hv>1?'heavy':'cut';else k=AR.why||'red';AR.why=null;if(k!=='cut'&&k!=='heavy'&&k!=='lock'&&k!=='iai')mv=b.bgN;
    this.last={k,mv,kd:b.kd};if(G.tr||G.ogi||MS.on&&MS.on.def.hud||H.hp<=0||this.on)return;this.n++;if(this.n>=2&&this.c<this.MAX&&!this.pn){this.pn=1;G.later(.55,()=>this.enter(0,b))}},
  /* 稽古の中では、けがをしない */
  miss(H){const M=this.on;AR.why=null;if(M.ph!=='try'||M.end)return;H.inv=1;H.hurtT=.25;H.vs=-4;H.atk=null;H.gd=false;AR.why=null;SFX.hurt();G.jolt(.5,-1,.8);FX.hit(H.s,H.y+1.1,.9,'ink');if(M&&M.ph==='try'&&!M.end){M.bad=1;M.end=.55}},
  /* 負けた画面の、師匠のひとこと */
  over(){const L=this.last||{k:'foe'},a=madv(L.kd,L.k,L.mv);$('ovm').innerHTML='';const b=document.createElement('b');b.textContent='師匠';$('ovm').append(b,`「${a[1].replace(/。(?=.)/g,'。\n')}」`);this.cueOff()},
  /* ---- 入る ---- */
  enter(q,b){const H=G.hero;if(G.boss!==b||!AR.fight()||H.dead||G.tr||this.on||G.mode!=='play'&&G.mode!=='pause'){this.pn=0;return}
    if(G.mode==='pause'||G.ogi||b.gone||G.lockUp||G.talk||G.cine>0||KOKU.iss||G.henT>0||H.hen>0||G.koT>0||AR.side||b.st==='dizzy'||H.atk&&H.atk.k==='sp'){if(q<60)G.later(.2,()=>this.enter(q+1,b));else this.pn=0;return}
    const L=this.last;this.pn=0;this.n=0;this.c++;this.cu=null;this.cueOff();this.calm(b);hintT=.01;CINE.q.length=0;
    this.on={ph:'in',t:0,k:L.k,mv:L.mv,tr:0,b,hw:{...AR.hw},bw:{...AR.bw},ki:H.ki,po:b.poise,win:0,cm:0};H.vs=H.vd=0;H.atk=null;H.gd=false;H.inv=2;
    SFX.slowOn();G.stop(.12);stage.classList.add('mind');const e=$('mind');e.className='';void e.offsetWidth;e.className='in';this.pre()},
  /* 飛び道具や予告を、すべて消す */
  calm(b){if(G.slowOn){G.clearCuts();G.slowOn=false;SFX.slowOff()}IN.latch=false;KOKU.cd=.2;b.pu.cg&&(b.pu.cg.value.w=0);const po=b.poise;b.stun(.01);b.fin=0;b.stk=0;b.poise=po;Object.assign(b,{fly:0,gone:false,sky:0,mist:0,cm:0,bgO:0,op:0,glt:0,lean3:0,lk:0,pass:0,rcT:0,ck:'',st:'act',rm:null});b.pu.g.visible=true;b.pu.u.dis.value=0;b.pu.u.gl.value.w=0;b.dizzyStars(false);
    if(b.cs){for(const c of b.cs)c.end=1;b.stepClones(0)}AR.cut();AR.clear2();for(const w of AR.wl){w.m.removeFromParent();w.m.material.dispose()}AR.wl=[];for(const s of AR.sl)s.m.removeFromParent();AR.sl=[];for(const s of G.shots){rmMesh(s.m);if(s.ring)rmMesh(s.ring)}G.shots=[];clearHaz();this.idle(b)},
  idle(b){b.co=(function*(){while(1){this.gp('K',10);yield 0}}).call(b);b.w=0},
  /* ---- 水の上の世界 ---- */
  make(){if(this.W)return this.W;const W=this.W={};W.rt=new THREE.WebGLRenderTarget(512,288,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});W.vc=new THREE.PerspectiveCamera();W.tm=new THREE.Matrix4();
    const vs='varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}';
    W.u={uNz:U.uNz,uT:{value:0},o:{value:new THREE.Vector3()},m:{value:new THREE.Vector3(1,0,0)},R:{value:W.rt.texture},tm:{value:W.tm},p1:{value:new THREE.Vector3()},p2:{value:new THREE.Vector3()}};
    const sky=`vec3 skyc(vec3 d){float y=d.y;float n=texture2D(uNz,vec2(atan(d.z,d.x)*.32+uT*.004,y*1.3-uT*.006)).r*.6+texture2D(uNz,vec2(atan(d.z,d.x)*.95-uT*.006,y*2.9)).g*.4;vec3 c=mix(vec3(.30,.36,.47),vec3(.035,.045,.085),smoothstep(-.02,.42,y+(n-.5)*.16));c=mix(c,vec3(.014,.018,.040),smoothstep(.30,.95,y));float q=acos(clamp(dot(normalize(d),normalize(m)),-1.,1.));float mn=texture2D(uNz,d.zy*1.9+.3).r*.6+texture2D(uNz,d.zy*5.1).g*.4;c=mix(c,vec3(.80,.85,.95)*(.62+.42*mn),smoothstep(.205,.196,q));c+=vec3(.36,.45,.62)*exp(-max(q-.19,0.)*6.)*.42*smoothstep(.19,.21,q);return c;}`;
    W.dome=new THREE.Mesh(new THREE.SphereGeometry(46,40,24),new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:W.u,vertexShader:vs,fragmentShader:`precision highp float;varying vec3 w;uniform sampler2D uNz;uniform float uT;uniform vec3 o,m;${sky}void main(){gl_FragColor=vec4(skyc(normalize(w-o)),.3);}`}));
    W.wat=new THREE.Mesh(new THREE.CircleGeometry(46,64).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:W.u,vertexShader:vs,fragmentShader:`precision highp float;varying vec3 w;uniform sampler2D uNz,R;uniform float uT;uniform vec3 o,m,p1,p2;uniform mat4 tm;${sky}
      vec2 rp(vec3 p,float a){vec2 d=w.xz-p.xz;float l=length(d)+.001;return d/l*sin(l*8.5-uT*4.2)*exp(-l*a)*smoothstep(.1,.5,l);}
      void main(){vec2 n=(texture2D(uNz,w.xz*.16+uT*.010).rg-.5)*.030+(texture2D(uNz,w.zx*.45-uT*.014).rg-.5)*.022;vec2 r=rp(p1,.85)+rp(p2,.95)*.8;n+=r*.030;vec4 q=tm*vec4(w,1.);vec2 uv=q.xy/q.w+n*vec2(1.,1.6);vec3 c=texture2D(R,clamp(uv,.002,.998)).rgb;vec3 V=normalize(cameraPosition-w);float f=pow(1.-max(V.y,0.),2.2);c=mix(vec3(.020,.030,.055),c*.86,mix(.34,.92,f));c+=vec3(.55,.66,.82)*max(r.x+r.y,0.)*.10;c=mix(c,skyc(normalize(vec3(w.x-o.x,.02*46.,w.z-o.z))),smoothstep(26.,45.,length(w-o)));gl_FragColor=vec4(c,.3);}`}));
    for(const m of[W.dome,W.wat]){m.frustumCulled=false;m.visible=false;G.scene.add(m)}return W},
  /* 水鏡：カメラを水面の下へ裏返して、人だけを写しとる */
  mirror(){const M=this.on,W=this.W;if(!M||!M.sw||!W)return;U.uFr.value=20;/* 水平線に墨の線を出さない */const y=AR.y,v=W.vc,d=_v.set(0,0,-1).applyQuaternion(cam.quaternion);v.position.set(cam.position.x,2*y-cam.position.y,cam.position.z);v.up.set(0,1,0).applyQuaternion(cam.quaternion);v.up.y*=-1;v.up.negate();v.lookAt(cam.position.x+d.x,2*y-cam.position.y-d.y,cam.position.z+d.z);v.near=cam.near;v.far=cam.far;v.updateMatrixWorld();v.projectionMatrix.copy(cam.projectionMatrix);v.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    W.tm.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);W.wat.visible=false;const t=renderer.getRenderTarget();renderer.setRenderTarget(W.rt);renderer.clear();renderer.render(G.scene,v);renderer.setRenderTarget(t);W.wat.visible=true},
  /* 世界の入れ替え */
  swap(v){const M=this.on,b=M.b,H=G.hero;M.sw=v;const W=this.make();W.dome.visible=W.wat.visible=v;if(AR.g)AR.g.visible=!v;
    if(v){M.hid=(b.gmk||[]).filter(m=>m.visible&&m.parent);for(const m of M.hid)m.visible=false;M.pil=AR.pil;AR.pil=[];AR.hw={x:AR.CX-2.4,z:AR.CZ};AR.bw={x:AR.CX+3.0,z:AR.CZ};b.pu.g.visible=false;M.boss=0;M.tk=0;if(this.can())this.body()}
    else{for(const m of M.hid)m.visible=true;for(const p of AR.pil)p.m.removeFromParent();AR.pil=M.pil;b.pu.g.visible=true;b.pu.u.gh.value.set(0,0,0,0);b.pu.u.dis.value=0;
      /* もとの場所へ。近すぎたら、間合いを取りなおす */const B=M.bw,h=M.hw,dx=h.x-B.x,dz=h.z-B.z,l=Math.hypot(dx,dz)||1,D=Math.max(l,4.6);AR.bw={...B};AR.hw={x:B.x+dx/l*D,z:B.z+dz/l*D};if(AR.keep(AR.hw,AR.R)){const e=AR.hw,x=B.x-e.x,z=B.z-e.z,n=Math.hypot(x,z)||1,g=Math.max(n,4.2);AR.bw={x:e.x+x/n*g,z:e.z+z/n*g};AR.keep(AR.bw,AR.R-.4)}if(AR.D()<4){const e=AR.hw,x=AR.CX-e.x,z=AR.CZ-e.z,n=Math.hypot(x,z)||1;AR.bw={x:e.x+x/n*4.4,z:e.z+z/n*4.4}}this.gone()}
    AR.frameH();AR.ba=AR.ca=AR.ha;b.ps=b.s;H.vs=H.vd=0;H.vy=0;H.y=AR.y;H.gnd=true;H.hist.length=0;G.cs=null;AC.set=0;H.rib.forEach(r=>r.reset(H.sc||0,H.y+1.7,1))},
  /* ---- 師匠の姿 ---- */
  can(){return!!(SPRR.gensai&&B3.D.gensai)},
  body(){if(this.S)return;const pu=new Puppet('gensai');pu.u.wl.value=.35;pu.u.dis.value=1;G.scene.add(pu.g);this.S={pu,d:1,x:0,z:0,p:null}},
  gone(){if(this.S){this.S.pu.free();this.S=null}},
  POSE:{stand:{to:-1,d:{to:0,hd:2,aR:-6,aL:-4,eR:-10,eL:-16}},say:{to:-2,d:{to:3,to_y:10,hd:-2,aR:-40,eR:-46,aR_y:-6,aL:-4,eL:-16}},point:{to:-2,d:{to:2,to_y:24,hd:2,aR:-88,eR:-4,aR_y:10,aL:-4,eL:-16}}},
  show(dt){const S=this.S,M=this.on;if(!S||!M)return;const H=AR.hw,a=AR.ha,ux=Math.cos(a),uz=-Math.sin(a),nx=Math.sin(a),nz=Math.cos(a),t=M.ph==='try'||M.ph==='won';const f=t?2.9:2.15,n=t?-2.7:0;S.x=H.x+ux*f+nx*n;S.z=H.z+uz*f+nz*n;S.d=clamp(S.d-dt*1.6);S.pu.u.dis.value=S.d;
    S.pu.to(this.POSE[t?'point':G.talk&&TALK.i%2?'say':'stand'],7,dt);S.pu.tick(dt,-1,0);S.pu.g.position.set(S.x,AR.y,S.z);S.pu.g.rotation.y=AR.cy;const yw=Math.atan2(-(S.z-H.z),S.x-H.x);B3.tick(S.pu,'gensai',yw-B3.F.gensai*D2R,dt,9,{})},
  /* ---- カメラ ---- */
  cam(dt){const M=this.on;if(!M||!M.sw||M.ph==='try'||M.ph==='won'||M.ph==='out'&&M.tt)return false;const H=AR.hw,a=AR.ha,ux=Math.cos(a),uz=-Math.sin(a),nx=Math.sin(a),nz=Math.cos(a),wd=clamp(1.7/cam.aspect,1,1.5),i=G.talk?Math.max(0,TALK.i):0,w=TALK.q&&TALK.q[i]?TALK.q[i][0]:'';M.ct=(M.li===i?M.ct:0)+dt;M.li=i;const e=1-Math.exp(-M.ct*.5);let px,py,pz,tx,ty,tz,f=34;
    if(w==='sensei'&&M.sy>0&&this.S){/* 師匠の顔 */px=H.x+ux*.30-nx*.85;pz=H.z+uz*.30-nz*.85;py=1.62;tx=H.x+ux*2.1+nx*.10;tz=H.z+uz*2.1+nz*.10;ty=1.64;f=36-3*e}
    else{const d=(4.5-.5*e)*wd;px=H.x+ux*(this.S?.95:.2)+nx*d-ux*.9;pz=H.z+uz*(this.S?.95:.2)+nz*d-uz*.9;py=.62;tx=H.x+ux*(this.S?1.05:.1);tz=H.z+uz*(this.S?1.05:.1);ty=.92}
    stepJolt(dt);cam.position.set(px,AR.y+py,pz);_a3.set(tx,AR.y+ty,tz);cam.lookAt(_a3);if(Math.abs(cam.fov-f)>.01){cam.fov=f;cam.updateProjectionMatrix()}cam.updateMatrixWorld();U.uY.value=AR.y;CM.y=AR.y;theme(184,cam);INK.u.fz.value=Math.hypot(px-tx,pz-tz);const k=AR.k;AR.k=1;AR.yaw();AR.k=k;return true},
  /* 世界の速さ [相手, 自分] */
  sp(){const p=this.on.ph;return p==='try'||p==='won'?[.66,.92]:[0,p==='in'&&!this.on.sw?.15:.8]},
  /* ---- 流れ ---- */
  step(dt){const M=this.on;if(G.mode!=='play')return;if(!M){this.cue();return}const H=G.hero,b=M.b,W=this.W;M.t+=dt;H.ki=1;if(M.sw&&M.ph!=='try')H.inv=0;IN.art=0;IN.hen=0;if(H.out>0)H.out=0;
    if(M.sw&&W){W.u.uT.value=G.rt;W.dome.position.set(AR.hw.x,AR.y,AR.hw.z);W.wat.position.set(AR.hw.x,AR.y+.008,AR.hw.z);W.u.o.value.copy(W.dome.position);W.u.m.value.set(Math.cos(AR.ha),.20,-Math.sin(AR.ha));W.u.p1.value.set(AR.hw.x,AR.y,AR.hw.z);const s=this.S;W.u.p2.value.set(s?s.x:AR.hw.x,AR.y,s?s.z:AR.hw.z);if(!this.S&&this.can()&&M.ph!=='out')this.body();this.show(dt)}
    if(M.ph==='in'){if(!M.sw&&M.t>.42){this.swap(true);$('mind').className='in op'}
      /* 師匠が来るまで、少しだけ待つ */if(M.sw&&M.t>1.75&&(this.S&&this.S.d<.3||M.t>5)){M.ph='say';this.talk()}return}
    if(M.ph==='try'){for(const p of AR.pil)p.m.visible=!!p.on&&Math.hypot(p.x-cam.position.x,p.z-cam.position.z)>2.3;b.pu.u.dis.value=Math.max(0,b.pu.u.dis.value-dt*2.2);M.tt=(M.tt||0)+dt;if(b.st==='dizzy'&&!M.end){if(M.goal!=='dfl'||M.k==='dcut'||M.win){M.win=1;M.end=.5}}if(M.fin&&!M.end){if(M.goal==='safe'||M.k==='shot')M.win=1;M.end=.35}if(M.tt>11&&!M.end)M.end=.1,M.win=M.goal==='safe'?1:0;this.cueAt('',M.tt>.3);if(M.end&&(M.end-=dt)<=0)this.judge();return}
    if(M.ph==='won'){if(M.t>M.w)this.leave();return}
    if(M.ph==='out'){if(M.sw&&M.t>.38){this.swap(false);this.back()}}},
  talk(){const M=this.on,a=madv(M.b.kd,M.k,M.mv),nm=M.mv&&(M.b.B.mv&&M.b.B.mv[M.mv]||BIGN[M.mv]||MOVN[M.mv]),o={nb:1},L=[];
    if(!SAVE.d.mn){SAVE.d.mn=1;SAVE.put();L.push(['','……音が、消えた。',o],['hero','ここは……。師匠？',o],['sensei','おまえの、心の中だ。息を整えろ。',o])}
    L.push(['sensei',(nm&&!a[0].includes('「')?`今のは「${nm}」。`:'')+a[0],o],['sensei',a[1],o]);M.sy=L.length-1;$('msk').hidden=false;say(L,()=>{if(this.on!==M)return;CINE.sh=null;M.k==='lock'||M.k==='iai'?this.leave():this.start()})},
  /* 影の稽古：いまくらった技を、ゆっくりもう一度 */
  start(){const M=this.on,b=M.b,H=G.hero,a=madv(b.kd,M.k,M.mv);M.ph='try';stage.classList.add('mtry');M.t=0;M.tt=0;M.fin=0;M.end=0;M.bad=0;M.win=0;M.grd=0;M.goal=/cut|shot/.test(M.k)?'dfl':M.k==='heavy'?'just':'safe';AC.set=0;H.inv=0;H.hurtT=0;
    AR.hw={x:AR.CX-2.4,z:AR.CZ};AR.bw={x:AR.CX+(M.k==='shot'||M.mv==='charge3'||M.mv==='leap3'?4.6:2.2),z:AR.CZ};AR.frameH();AR.ba=AR.ca=AR.ha;b.ps=b.s;
    if(M.mv==='charge3'&&b.kd==='guren'&&!AR.pil.length){const m=new THREE.Mesh(pilG(),SHARED.shm||(SHARED.shm=inkMat({}))),p={x:AR.hw.x-2.6,z:AR.hw.z,m,on:1,k:1};m.position.set(p.x,AR.y,p.z);G.scene.add(m);AR.pil=[p]}
    b.pu.g.visible=true;b.pu.u.gh.value.set(.46,.13,.16,.93);b.pu.u.dis.value=M.tr?0:1;b.co=this.move(b);b.w=0;if(a[2])G.hint(a[2](),30);CINE.sub('sensei',M.tr?'もう一度だ。':'影が、同じ技を打つ。見ていろ。',1.6);SFX.hen?.()},
  *move(b){const M=this.on;b.st='act';b.lb=1;b.gp('K',10);yield .75;if(M.k==='cut'||M.k==='heavy'){const L=CB[b.kd].flat(),h=M.k==='heavy',q=L.filter(m=>h?m[3]>1:m[3]<2),m=pickR(q.length?q:L);yield*b.close3(2.9);yield*b.cut3([m[0],clamp(m[1]*1.15,.5,.72),m[2],h?2:Math.min(1,m[3])],1);b.cm=0;b.P({to:6,x:-6,d:{to:12,y:-20,x:-14}},8)}
    else if(M.mv==='sweep_')yield*b.sweep3(.9);else if(M.mv&&b[M.mv]){b.bgO=1;b.bgN=M.mv;b.lrc=M.mv==='charge3'&&AR.pil.length?1:0;yield*b[M.mv]();b.bgO=0}yield .35;M.fin=1;while(1){b.gp('K',10);yield 0}},
  /* 稽古の中のできごと */
  ev(k){const M=this.on;if(!M||M.ph!=='try'||M.end)return;if(k==='dfl'&&M.goal!=='safe'||k==='just'){M.win=1;M.end=k==='just'?1.1:.5}else if(k==='grd'&&M.goal==='dfl'&&M.k!=='shot'){M.grd=1;M.end=.5}},
  judge(){const M=this.on,b=M.b,H=G.hero;if(!M.win&&M.tr<1&&M.tt<6){M.tr++;this.calm(b);$('hint').classList.remove('on');CINE.q.length=0;CINE.ct=.01;CINE.sub('sensei',M.grd&&!M.bad?'受けたな。だが、早い。もっと引きつけろ。':'こわがるな。ここでは、けがはせぬ。',1.5);this.idle(b);M.ph='won';M.t=0;M.w=1.5;M.again=1;return}
    this.calm(b);M.ph='won';M.t=0;M.w=M.win?1.15:1.5;M.again=0;hintT=.01;this.cueOff();CINE.q.length=0;CINE.ct=.01;if(M.win){SFX.get();G.flash=.35;G.pop('見えた！',H.s,H.y+2.7,'r',1);b.co=(function*(){let q=0;while(q<.9){q+=this.dt;this.pu.u.dis.value=clamp(q/.5);yield 0}}).call(b);CINE.sub('sensei','それだ。',1)}else CINE.sub('sensei','……体は、もう覚えた。あとは、信じろ。',1.5)},
  leave(f){const M=this.on;if(!M||M.ph==='out')return;if(M.again&&!f){M.again=0;this.start();return}if(G.talk){TALK.cb=null;endTalk()}M.ph='out';M.t=0;stage.classList.remove('mtry');$('msk').hidden=true;hintT=.01;this.cueOff();SFX.slowOff();const e=$('mind');e.className='';void e.offsetWidth;e.className='out';setTimeout(()=>{if(e.className==='out')e.className=''},950)},
  back(){const M=this.on,b=M.b,H=G.hero;this.calm(b);b.poise=M.po;this.on=null;stage.classList.remove('mind');H.inv=1.3;H.hurtT=0;H.ki=M.win?1:Math.max(.7,M.ki);this.cu={k:M.k,n:3,mv:M.mv};CINE.sh=null;CINE.q.length=0;G.flash=.5;SFX.heavy();G.jolt(.5,0,1);b.ps=b.s;b.P({},9);b.co=(function*(){this.st='act';this.gp('K',10);yield .9}).call(b);b.w=0;CINE.sub('sensei',M.win?'行け、墨影。':'光を見ろ。行け。',1.5)},
  clear(){if(this.on){const M=this.on;this.on=null;if(M.sw){for(const m of M.hid||[])m.visible=true;for(const p of AR.pil)p.m.removeFromParent();AR.pil=M.pil||[];if(this.W)this.W.dome.visible=this.W.wat.visible=false}$('mind').className='';$('msk').hidden=true;stage.classList.remove('mind','mtry')}this.gone();this.cueOff();this.pn=0},
  /* ---- 返す瞬間の合図 ---- */
  any(){for(const k of['heavy','cut','dcut','shot','blue','floor','red']){const c=this.now(k);if(c)return c}return''},
  now(k){const b=AR.B,H=G.hero;if(!b||H.dead||b.st==='dizzy')return'';const r=b.rm,v=Math.max(.2,G.ts),inn=r&&(!r.inn||r.inn()),D=AR.D();
    if(k==='cut')return b.ck==='cut'&&inn&&r.t<.30*v?'g':'';if(k==='dcut'){if(!b.bgO||b.ck)return'';const w=AR.dl.find(q=>q.wh),ds=w&&w.ty===2&&w.L>5.5;if(b.pass&&b.ds)return D>1&&(D-1.3)/24<.30*v?'g':'';b.ds=ds;return w&&inn&&r.t+(ds?Math.max(0,D-1.3)/24:0)<.30*v?'g':''}
    if(k==='floor'){for(const q of AR.dl)if(q.h1){const RR=AR.R+.9,s=h=>AR.hd({x:AR.CX-h.x*RR,z:AR.CZ+h.y*RR})<2.3,u=q.m.material.uniforms;if(!s(u.h1.value)&&!s(u.h2.value))return'd'}return''}if(k==='heavy')return b.ck==='heavy'&&inn&&r.t<KOKU.WIN+(r.w||0)&&!G.slowOn?'s':'';
    if(k==='shot'){for(const q of G.shots)if(!q.ref&&!(q.hold>0)&&!q.dead&&q.k!=='bomb'){const t=(AR.hin(q)-q.s)/(q.vs||.01);if(t>0&&t<.30*v)return'g'}return''}
    if(k==='blue'||k==='ring'||k==='red'&&AR.wl.length){if(H.gnd){for(const q of AR.dl)if(q.blue&&q.T-q.t<.40*v&&(q.r>9||D<q.r+.5))return'j';for(const w of AR.wl){const d=AR.hd(w)-w.r;if(d>0&&d<w.v*.36*v)return'j'}for(const q of AR.bl)if(q.on&&!q.hit){const a=wrapA(Math.atan2(-(AR.hw.z-q.z),AR.hw.x-q.x)-q.a)/((q.a1-q.a0)/q.D);if(a>0&&a<.34*v)return'j'}}if(k!=='red')return''}
    for(const q of AR.dl)if(!q.blue&&!q.wh&&(q.ty===1?AR.hd(q.fix?q:AR.pt(q.off||0))<q.r+.2&&!q.h1:q.ty===2&&q.w>1.2?(()=>{const h=AR.to(AR.mk(AR.bw.x,AR.bw.z,AR.ba,0));return-h[0]>-1&&Math.abs(h[1])<q.w/2+.3})():0))return'd';return''},
  cueAt(k,on){const c=on?k?this.now(k):this.any():'',e=$('mcue');if(c&&c!==this.cc){this.cc=c;this.ch=.34;const q=this.cu;if(q&&!this.on&&!(q.w>G.rt)){q.w=G.rt+.8;if(--q.n<=0)q.end=1}e.firstChild.textContent={g:'守',s:'遅',j:'跳',d:'横'}[c];e.className='on';stage.dataset.mk=c;if(c!=='d')SFX.tink()}else if(c)this.ch=.2;else if(this.cc&&(this.ch-=G.rdt||.016)<=0)this.cueOff()},
  cueOff(){if(this.cc){this.cc='';$('mcue').className='';delete stage.dataset.mk}},
  cue(){const q=this.cu;if(!q)return;if(!AR.fight()){this.cueOff();return}if(q.end&&!this.cc){this.cu=null;return}this.cueAt(q.k,!q.end||this.cc)}
};
$('msk').addEventListener('pointerdown',e=>{e.stopPropagation();SFX.ok();MIND.leave(1)});
{const P=Boss.prototype,o={turn3:P.turn3,block:P.block,hurt:P.hurt,deflected:P.deflected,crush:P.crush,gim:P.gim,stun:P.stun};
Object.assign(P,{
  gim(){return MIND.on?{}:o.gim.call(this)},
  *turn3(){if(!MIND.on){yield*o.turn3.call(this);return}this.st='act';this.gp('K',10);yield .15},
  /* 影は、斬っても手ごたえがない */
  block(d,q){if(!MIND.on)return o.block.call(this,d,q);if(this.st!=='dizzy'&&!this.gone){SFX.swish();FX.splash(this.s-this.r*.6,this.y+this.hc,8,'ink',5,0,.3)}return 2},
  hurt(d,dir,q){if(!MIND.on)o.hurt.call(this,d,dir,q)},
  deflected(H,hv){if(!MIND.on)return o.deflected.call(this,H,hv);this.fl=.45;this.rcT=.16;this.gp('R')},
  crush(q={}){if(!MIND.on)return o.crush.call(this,q);G.pop(q.t||'崩した！',this.s,this.y+this.h+.4,'r',1);SFX.brk();this.stun(1.4)},
  stun(t){this.stk=0;this.cgT=0;o.stun.call(this,t)},
  /* 大振りを「遅」で見切ると、金棒が地面に刺さって抜けなくなる */
  stuck(){if(this.kd!=='guren'||!(this.ck==='heavy'&&this.cm||this.bgO&&this.bgN==='gslam'))return false;this.ck='';this.stun(2.9);this.stk=1;this.co=this.stuckCo(2.9);this.w=0;return true},
  *stuckCo(T){this.st='dizzy';this.sdm=0;this.fly=0;this.gone=false;this.pu.g.visible=true;this.glt=0;this.pu.u.gl.value.w=0;if(!this.K('slamB'))this.P({to:26,x:-46,y:-38,aF:36,eF:54,fFx:-26},60),this.cl=170;yield .06;this.boom3(AR.pt(1.9),.85);FX.splash(this.s-1.9,this.y+.3,14,'dust',6,0,.4);G.pop('刺さった！',this.s-.4,this.y+this.h*.62,'r',1);
    let q=0,n=0;while(q<T){q+=this.dt;const u=(q%.62)/.62;if(u<.5){if(!this.K('stkA'))this.cl=170}else{if(!this.K('stkB'))this.cl=170;if(n!==(q/.62|0)){n=q/.62|0;FX.dust(this.s-1.7,this.y,3,1);SFX.tink()}}yield 0}
    this.stk=0;SFX.brk();FX.splash(this.s-1.8,this.y+.2,12,'dust',7,0,.4);yield*this.wake()}});
 Object.assign(B3.K.guren,{stkA:{k:9,c:205,p:{to:36,to_y:12,x:-52,y:-88,aF:-10,eF:70,aB:-34,aB_y:-22,eB:-20,hd:-20,fFx:-52}},stkB:{k:14,c:202,p:{to:22,to_y:4,x:-34,y:-66,aF:-22,eF:66,aB:-44,aB_y:-22,eB:-30,hd:-34,fFx:-52,fBx:20}}});
 const tk=DUEL.take;DUEL.take=function(H,dir,src,hv){const r=tk.call(this,H,dir,src,hv);if(r&&MIND.on)MIND.ev(H.dfT>0?'dfl':'grd');return r};
 const ju=G.just;G.just=L=>{ju(L);if(MIND.on)MIND.ev('just')};
 /* 仕掛けの置き物を覚えておき、心の間では隠す */
 for(const k in GIM){const i=GIM[k].init;if(i)GIM[k].init=function(b){const s=new Set(G.scene.children),r=i.call(this,b);b.gmk=G.scene.children.filter(c=>!s.has(c));return r}}}
