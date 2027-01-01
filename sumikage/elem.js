'use strict';
/* ===== 刀のタイプ：水・火・雷・風・氷・影 =====
   斬ると、刃のあとを追って、そのタイプの残像が流れる。必殺技は使うたびに一段ずつ上がる（五段まで） */
const EL={
  water:{h:'水',nm:'水月',c:'#1f78b4',el:[.10,.55,1.15],hc:'water',p:'water',ps:'使い手の動きに合わせて流れる刀',fx:'斬るほど、気が多く溜まる',mv:['流れ斬り','逆さ波','渦巻き','早瀬','大瀑布']},
  fire:{h:'火',nm:'火照',c:'#c9401c',el:[1.35,.40,.06],hc:'fire',p:'fire',ps:'消えない火を宿した刀',fx:'斬った相手が燃える',mv:['火走り','送り火','火車','野焼き','大噴火']},
  thunder:{h:'雷',nm:'鳴神',c:'#c79a12',el:[1.15,.95,.30],hc:'bolt',p:'bolt',ps:'空の怒りを閉じこめた刀',fx:'ときどき、雷が走って追い打ちする',mv:['稲光','二つ雷','雷の輪','電光抜け','万雷']},
  wind:{h:'風',nm:'風切',c:'#3f8f6a',el:[.35,1.05,.65],hc:'wind',p:'wind',ps:'重さのない刀',fx:'三撃目で、風の刃が飛ぶ',mv:['旋風','鎌いたち','つむじ','風抜け','大竜巻']},
  ice:{h:'氷',nm:'垂氷',c:'#4a9cc4',el:[.45,.85,1.20],hc:'ice',p:'ice',ps:'触れたものを眠らせる刀',fx:'ときどき、相手が凍る',mv:['霜走り','つらら返し','氷の輪','薄氷渡り','氷の華']},
  shadow:{h:'影',nm:'宵闇',c:'#6a3fa0',el:[.62,.20,1.10],hc:'shade',p:'shade',ps:'斬った跡に、もう一つの斬撃が残る刀',fx:'影が遅れて、もう一度斬る',mv:['影走り','影返し','影の輪','影抜け','百鬼影']}};
const DAN=['','一段','二段','三段','四段','五段'];
/* 苦手なタイプ：1.2倍効く */
const WEAK={guren:'water',kogane:'fire',mikoshi:'thunder',warai:'wind',shion:'ice',byakuya:'shadow'};
Object.assign(HC,{water:[.20,.66,.95],bolt:[1.,.86,.34],wind:[.60,.95,.76],ice:[.66,.90,1.],shade:[.60,.30,.95]});
/* --- 残像の描き方。x=流れに沿った向き y=幅の向き(1が刃先) k=消えぐあい --- */
const EL_FS={
water:`float p=x*ln-tm*2.3;float w1=tx(vec2(p*.055+sd,(y+Yo)*.22+sd)),w2=tx(vec2(p*.13-tm*.05,(y+Yo)*.5+sd*2.));float yy=y+(w1-.5)*.42+(w2-.5)*.20;
  float th=(.46-.30*x*tl)*(1.-k*.95);float e=abs(yy-.56)/max(th,.02);float yn=(kd>2.5?y+(yy-y)*.28:yy)+Yo;float st=tx(vec2(p*.045+sd,yn*1.9+sd*3.)),s2=tx(vec2(p*.09+sd*2.,yn*4.3));float cov=1.-e+(st-.5)*1.1-tl*1.15*(.4+st);if(cov<.02)discard;
  float hx=tx(vec2((p+.10)*.045+sd,yn*1.9+sd*3.)),hy=tx(vec2(p*.045+sd,(yn+.03)*1.9+sd*3.));vec3 N=normalize(vec3((st-hx)*5.,(st-hy)*4.+(yy-.56)*1.9,.8));
  float fr=pow(1.-N.z,1.4),s1=pow(max(dot(N,normalize(vec3(.2,.75,.62))),0.),26.),s3=pow(max(dot(N,normalize(vec3(-.45,-.35,.8))),0.),16.);
  vec3 q3=mix(vec3(.004,.085,.21),vec3(.03,.40,.66),smoothstep(.32,.70,st*.6+s2*.4));q3=mix(q3,vec3(.50,.86,.96),clamp(fr*1.1,0.,.8));q3+=vec3(.9,1.,1.)*(s1*1.1+s3*.28);
  float gr=fg(vec2(p*.42,(y+Yo)*1.25));float fo=smoothstep(.34,.02,cov)*(.55+.9*gr)+smoothstep(.60,.66,s2)*.42+smoothstep(.80,1.02,y+(gr-.5)*.5)*.8;fo=smoothstep(.35,.75,fo);
  q3=mix(q3,vec3(.88,.97,1.),fo*.92);a=smoothstep(.02,.07,cov)*mix(.86,.98,fo);c=q3*lt;`,
fire:`vec2 q=kd>2.5?vec2((y+Yo)*1.5+sd,x*ln*.62-tm*3.):vec2(x*ln*.62-tm*1.1,y*.95-tm*1.9);float n=fg(q*vec2(.20,.17)+sd)*.45+tx(q*vec2(.30,.24)-sd)*.65;float b=smoothstep(.0,.30,y)*(1.-smoothstep(.40,1.04,y+(.52-n)*1.7));float f=b*(.12+1.45*n)-k*1.0-tl*.6;if(kd>2.5)f-=.10+.22*abs(cos(v.y*6.283))*0.+.16*x;if(f<.07)discard;
  c=mix(vec3(.13,.018,.008),vec3(.80,.12,.015),smoothstep(.07,.28,f));c=mix(c,vec3(1.,.40,.04),smoothstep(.28,.54,f));c=mix(c,vec3(1.,.74,.24),smoothstep(.54,.82,f));c=mix(c,vec3(1.,.95,.74),smoothstep(.84,1.12,f));a=smoothstep(.07,.15,f)*.96;em=c*.18*smoothstep(.2,.5,f);`,
thunder:`float g=floor(tm*22.),I=0.,co=0.,en=sin(clamp(x*1.04,0.,1.)*3.1416);en=sqrt(max(en,0.));for(int i=0;i<4;i++){float fi=float(i),X=x*ln;
    float z1=zz(X*.95+fi*3.7+g*5.3+sd*9.,fi+g),z2=zz(X*2.9+fi*1.3+g*2.1+sd*5.,fi+g+4.);float ce=.55+(z1*(.30+.13*fi)+z2*.13)*en;float d=abs(y-ce),w=i==0?.062:.030;float on=i==0?1.:step(.36,hh(vec2(fi+g*.37,sd)).x);I+=on*w/(d+.035);co+=on*smoothstep(w,w*.35,d);}
  float ed=smoothstep(0.,.08,y)*smoothstep(1.,.92,y),fl=(1.-smoothstep(.45,1.,k))*(1.-tl)*(.75+.25*step(.3,hh(vec2(g,sd)).y));I*=fl*ed;co=min(co,1.)*step(.25,fl)*ed;if(I<.12&&co<.1)discard;
  float gl=min(I*.40,1.);c=mix(vec3(.96,.46,.02),vec3(1.,.80,.22),smoothstep(.40,.72,gl));c=mix(c,vec3(1.,.99,.90),co);a=max(co,smoothstep(.24,.46,gl)*.92);em=vec3(.9,.42,.05)*gl*.45*(1.-a);`,
wind:`float p=x*ln-tm*2.6;float yy=y+(tx(vec2(p*.05+sd,sd))-.5)*.35;float yn=yy+Yo,n=tx(vec2(p*.030+sd,yn*1.5+sd)),n2=tx(vec2(p*.022+.3,yn*3.1+sd*2.)),n3=tx(vec2(p*.04,yn*5.6-sd));float bd=1.-pow(abs(y-.5)*2.,2.2);
  float s=(smoothstep(.53,.63,n)*.55+smoothstep(.56,.64,n2)*.80+smoothstep(.60,.66,n3)*.55)*bd;s=(s-tl*.9)*(1.-smoothstep(.10,1.,k));if(s<.06)discard;c=mix(vec3(.24,.62,.48),vec3(.94,1.,.97),clamp(s*1.25,0.,1.))*mix(1.,lt,.4);a=smoothstep(.06,.55,s)*.90;`,
ice:`vec2 q=vec2(x*ln*1.25,(y+Yo)*2.7)+sd*7.;vec2 id=floor(q),f=fract(q);float d1=9.,d2=9.,hs=0.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j)),r=g+hh(id+g)-f;float d=dot(r,r);if(d<d1){d2=d1;d1=d;hs=hh(id+g+3.7).x;}else if(d<d2)d2=d;}
  float ed=sqrt(d2)-sqrt(d1),sp=.62+.44*hh(vec2(floor(x*ln*2.1+sd*9.),2.)).x-.50*abs(fract(x*ln*2.1+sd*9.)-.5);if(y>sp||y<.10+.18*hs||hs<k*1.25-.12||tl>.6+.4*hs)discard;
  float tw=.5+.5*sin(hs*40.+tm*7.);c=mix(vec3(.16,.46,.74),vec3(.80,.94,1.),hs*.80+.2*y)*lt;c+=vec3(.8,.95,1.)*(smoothstep(.09,.0,ed)*.55+pow(tw,14.)*.9);a=.84+.14*smoothstep(.12,.0,ed);`,
shadow:`float p=x*ln-tm*1.2;float w1=tx(vec2(p*.06+sd,(y+Yo)*.3-tm*.10+sd));float yy=y+(w1-.5)*.5;float n=tx(vec2(p*.07+sd,(yy+Yo)*.9-tm*.22)),n2=tx(vec2(p*.15-sd,(yy+Yo)*1.9-tm*.4));float b=1.-abs(yy-.54)*2.1;float m=b+(n-.5)*1.7+(n2-.5)*.8-k*1.25-tl*.9;if(m<.04)discard;
  float r=smoothstep(.40,.06,m);c=mix(vec3(.010,.004,.024),vec3(.17,.045,.36),r);c+=vec3(.26,.08,.55)*smoothstep(.60,.68,n2)*.5;a=smoothstep(.04,.13,m)*.95;em=vec3(.50,.20,1.)*smoothstep(.16,.07,m)*.8*a;`};
/* ボス戦は主人公の背中ごしに見るので、「前」は画面の右ではなく奥になる。
   横から見た用の弧（右へ開く三日月）を、相手の正面をまたぐ左右対称の三日月に置きかえる。
   振り下ろしは左上→右下、返す刀は左下→右上、大きな一撃は横一文字、跳び斬りは縦（実際の刃の通り道に合わせた） */
const BKV=()=>AR.on&&!AR.side&&AR.k>.5;
const inw=(a0,a1,rz=0,ey=.8,y=0,R=1.6)=>{const h=clamp(Math.abs(a1-a0)*.52,78,108),up=a1>a0,air=ey>.895&&ey<.95,big=!air&&(Math.abs(a1-a0)>=200||ey>1);let e=Math.min(ey*.58,.48);if(air)e=.24;return{a0:90+h,a1:90-h,fx:1,ey:e,rz:(up?34:air?-72:big?-9:-36)+rz*.6,y:y-R*e*.45}};
/* 斬撃の中心：横からなら体のすぐ前、後ろからなら相手との間 */
const SLC=(H,f)=>BKV()?clamp(AR.D()*.55,.8,1.6):f*.2;
const TR={L:[],G:null,free:{},
  geo(){if(this.G)return this.G;const g=new THREE.PlaneGeometry(1,1,56,5);return this.G=g},
  mat(el){return new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor,
    uniforms:{uNz:U.uNz,uReal:U.uReal,uFog:U.uFog,uKb:U.uKb,sd:{value:0},tm:{value:0},hd:{value:1},tl:{value:0},k:{value:0},kd:{value:0},a0:{value:0},a1:{value:1},R:{value:1},W:{value:.6},ey:{value:1},fx:{value:1},dr:{value:0},gw:{value:0},ln:{value:4},rs:{value:0},op:{value:1}},
    vertexShader:`uniform float a0,a1,R,W,tm,kd,dr,ey,fx,sd,gw,rs;varying vec2 v;void main(){v=uv;float u=uv.x,w=uv.y;vec3 p;float wb=sin(u*8.-tm*6.+sd*20.)*.6+sin(u*15.+tm*4.+sd*40.)*.4,en=pow(max(sin(min(u*1.02,1.)*3.1416),0.),.55),a=mix(a0,a1,u);
      if(kd<.5){float r=R+gw*tm+R*.035*wb*min(tm*4.,1.)-W*en*(1.-w);p=vec3(cos(a)*r*fx,sin(a)*r*ey,sin(w*3.1416)*.07+.05*wb*w);p.y-=dr*tm*tm*(.35+w*.8);}
      else if(kd<1.5){float r=(R+gw*tm)*(1.+.07*sin(a*3.-tm*9.)+.10*(w-.5));p=vec3(cos(a)*r,(w-.5)*W*(.05+.95*en)+rs*(u-.5)+.05*wb,sin(a)*r);p.y-=dr*tm*tm;}
      else if(kd<2.5){p=vec3((u-.5)*R,(w-.5)*W*(.04+.96*en)+.05*wb*min(tm*5.,1.),.04*wb);p.y-=dr*tm*tm;}
      else{float r=R*mix(1.,ey,u)*(1.+.10*sin(u*7.-tm*8.+w*12.))+gw*tm;p=vec3(cos(w*6.2832)*r,(fx>0.?u:1.-u)*W,sin(w*6.2832)*r);}
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:`precision highp float;varying vec2 v;uniform sampler2D uNz;uniform vec3 uFog;uniform float sd,tm,hd,tl,k,kd,ln,uReal,uKb,op;
      float tx(vec2 p){return clamp((texture2D(uNz,p).g-.5)*1.45+.5,0.,1.);}float fg(vec2 p){return texture2D(uNz,p).r;}vec2 hh(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}float zz(float u,float s){float i=floor(u),f=u-i;return mix(hh(vec2(i,s)).x,hh(vec2(i+1.,s)).x,f)*2.-1.;}
      void main(){float x=v.x,y=v.y,Yo=0.;if(kd>2.5){y=.46+.12*sin(v.y*12.566);Yo=v.y*5.-y;}float ns=fg(vec2(y*.7+sd,x*.4));if(x>hd+.10*(ns-.5)*step(hd,.98))discard;float tl_=smoothstep(tl*1.15-.0,tl*1.15-.28,x)*step(.001,tl);vec3 c=vec3(0.),em=vec3(0.);float a=1.,lt=clamp(.55+.55*dot(uFog,vec3(.33))*uKb,.62,1.08);
      {float tl=tl_;${EL_FS[el]}}
      if(uReal<.5){c=floor(c*4.+.5)/4.;if(a<.42)discard;a=.97;em*=0.;}gl_FragColor=vec4((c*a+em)*op,a*op);}`})},
  add(el,o){if(!o.kd&&!o.raw&&o.a0!=null&&BKV())o={...o,...inw(o.a0,o.a1,o.rz,o.ey,o.y,o.R),W:(o.W||.7)*1.35};const F=this.free[el]||(this.free[el]=[]),m=F.pop()||new THREE.Mesh(this.geo(),this.mat(el)),u=m.material.uniforms;m.frustumCulled=false;m.renderOrder=6;G.scene.add(m);const q={el,m,t:-(o.lag||0),hs:.12,dur:.5,kd:0,s:0,y:0,d:.1,fr:AR.on?AR.fr:null,...o};
    u.sd.value=Math.random();u.kd.value=q.kd;u.a0.value=(q.a0||0)*D2R;u.a1.value=(q.a1??360)*D2R;u.R.value=q.R||1.6;u.W.value=q.W||.7;u.ey.value=q.ey??1;u.fx.value=q.fx??1;u.dr.value=q.dr||0;u.gw.value=q.gw||0;u.rs.value=q.rs||0;u.op.value=q.op??1;u.ln.value=q.ln||(q.kd===2||q.kd===3?(q.kd===3?q.W:q.R)/.7:Math.abs((q.a1??360)-(q.a0||0))*D2R*(q.R||1.6)/(q.W||.7));m.visible=false;this.L.push(q);this.set(q);return q},
  set(q){const m=q.m,u=m.material.uniforms,t=Math.max(0,q.t);m.visible=q.t>=0;u.tm.value=q.lp?G.rt%60:t;if(q.lp){u.hd.value=1.2;u.tl.value=0;u.k.value=q.k0||.2}else{const h=clamp(t/q.hs);u.hd.value=h<1?h*(2-h):1.2;const e=clamp((t-q.hs*.55)/q.dur);u.k.value=e*e*(q.kp||1);u.tl.value=clamp((t-q.hs*.8)/(q.dur*.95))*(q.kd===1||q.kd===3?.0:1)}
    if(AR.on&&q.fr)AR.fr=q.fr;PATH.pos(q.s,q.d,q.y,m.position);const wr=q.wr&&AR.on&&!AR.side;m.rotation.order='YXZ';m.rotation.set(wr?-1.2:(q.tx||0)*D2R,(wr?q.fr.a:PATH.ang(q.s))+(q.ry||0),(q.rz||0)*D2R);m.scale.setScalar(q.sc||1)},
  /* dt は「世界の時間」と「実時間」の間。スロー中は長く残る */
  step(dt){for(let i=this.L.length;i--;){const q=this.L[i];q.t+=dt;if(q.f){if(AR.on)AR.frameH();q.f(q,dt)}if(q.vs)q.s+=q.vs*dt;if(q.w)q.ry=(q.ry||0)+q.w*dt;if(!q.lp&&q.t>q.hs+q.dur||q.end){q.m.removeFromParent();(this.free[q.el]).push(q.m);this.L.splice(i,1)}else this.set(q)}if(AR.on)AR.frameH()},
  clear(){for(const q of this.L){q.m.removeFromParent();this.free[q.el].push(q.m)}this.L=[]},
  warm(el){if(!el||this['w'+el])return;this['w'+el]=1;const q=this.add(el,{s:G.hero&&!AR.on?G.hero.s:52,y:-50,dur:.05});q.m.visible=true;try{renderer.compile(G.scene,cam)}catch(e){}}};
/* 弧の上から粒を飛ばす：しずく・火の粉・火花・木の葉・氷のかけら・影 */
const ELP={water:{n:16,sz:[.05,.13],g:11,v:5.2,life:[.35,.75]},fire:{n:12,sz:[.035,.10],g:-2.2,v:2.4,life:[.35,.8]},thunder:{n:9,sz:[.025,.06],g:4,v:8,life:[.12,.3]},wind:{n:6,sz:[.05,.10],g:.8,v:5,life:[.5,1.0]},ice:{n:12,sz:[.04,.12],g:9,v:4.2,life:[.35,.7]},shadow:{n:9,sz:[.07,.17],g:-.8,v:1.6,life:[.4,.8]}};
const elDots=(el,s,y,f,a0,a1,R0,ey,rz,hs,k=1)=>{const bv=BKV()&&Math.abs(a1-a0)>100?AR.wpos({s,fr:AR.fr},{}):null;if(bv){const q=inw(a0,a1,rz,ey,y,R0);a0=q.a0;a1=q.a1;ey=q.ey;rz=q.rz;y=q.y;f=1;s=0}const P=ELP[el],n=Math.round(P.n*k),z=rz*D2R*f;for(let i=0;i<n;i++){const u=(i+Math.random())/n;G.later(hs*u+.02,()=>{const a=(a0+(a1-a0)*u)*D2R,sg=a1>a0?1:-1,r=R0*R(.72,1.03);let x=Math.cos(a)*r*f,yy=Math.sin(a)*r*ey,vx=-Math.sin(a)*sg*f,vy=Math.cos(a)*sg*ey;const c=Math.cos(z),q=Math.sin(z);[x,yy]=[x*c-yy*q,x*q+yy*c];[vx,vy]=[vx*c-vy*q,vx*q+vy*c];const v=P.v*R(.4,1.1),go=()=>FX.p(s+x,y+yy,R(-.1,.25),{vs:vx*v+x*.8,vy:vy*v+(P.g<0?R(.3,1.4):R(.2,1.8)),vd:R(-.8,.8),g:P.g,dr:1.1,c:el==='wind'?(Math.random()<.6?'leaf':'wind'):EL[el].p,sz:R(...P.sz),life:R(...P.life)});bv?AR.fxAt(bv.x,bv.z,go):go()})}};
/* --- 斬ったあとの残像 ---  D=[始まりの角度,終わり,つぶれ,傾き] */
function elSlash(H,n,D,r,b=1){const el=SP.el();if(!el)return false;const kt_=KIT.tk();const q=DUEL.vol([8,8,15,10][n]),wk=.42+.58*q;const f=H.face,s=H.s+SLC(H,f),y=H.y+1.15,bk=BKV(),tx=bk?[-16,-14,-22,0][n]:[-14,-12,0,0][n],hs=n===2?.13:.10,o={s,y,fx:f,a0:D[0],a1:D[1],ey:D[2],rz:D[3]*f,tx};
  const V={water:{W:.92,dur:.62,dr:1.5,gw:.35},fire:{W:1.05,dur:.52,dr:-.8,gw:.55},thunder:{W:1.25,dur:.42,gw:.2},wind:{W:1.15,dur:.60,gw:1.6},ice:{W:.80,dur:.66,dr:.5},shadow:{W:.90,dur:.72,dr:-.25,gw:.25}}[el];
  TR.add(el,{...o,...V,dur:kt_*V.dur*(.6+.4*Math.min(1.5,q)),R:r*(1.02+.08*q)*b,W:V.W*b*wk,hs,lag:.01});
  /* あとから追いかけて、大きく流れる二つ目 */
  if(q>.55)TR.add(el,{...o,...V,R:r*(el==='wind'?1.30:1.17)*(1+.05*q)*b,W:V.W*.62*b*wk,hs:hs*1.7,lag:.10,dur:kt_*V.dur*1.25,op:.80,d:-.06,a0:D[0]+(D[0]>D[1]?-10:10),rz:(D[3]+5)*f});
  elDots(el,s,y,f,D[0],D[1],r*1.05*b,D[2],D[3],hs*1.6,(n===2?1.5:1)*(.25+.75*q));if(q>1.3)TR.add(el,{...o,...V,R:r*1.42*b,W:V.W*.5*b*wk,hs:hs*2,lag:.17,dur:kt_*V.dur*1.4,op:.7,d:-.12});SFX.elm(el,n===2);return true}
/* ===== 必殺技：使うたびに一段上がる（一段〜五段）。巻のはじめに一段へもどる ===== */
const SPD=[.8,.66,.80,1.02,.92,1.62],SPM=[0,1.05,1.45,1.9,2.35,3.4],SPN=[0,.26,.26,.24,.30,.50];
const SP={
  el(){const k=ST.k;return k&&k.el&&EL[k.el]?k.el:null},
  wk(f){return f.boss&&WEAK[f.kd]&&WEAK[f.kd]===this.el()?1.2:1},
  ready(){return RPG.d.art==='kat'&&!!this.el()},
  /* 必殺技のゲージ。刀の必殺技は、忍術より早くたまる */
  gain(k){G.art=clamp((G.art||0)+k*ST.artG*(this.ready()?1.7:1))},
  /* --- 使う --- */
  cast(){const H=G.hero,el=this.el(),n=G.dan=clamp(G.dan||1,1,5);G.art=0;H.atk={k:'sp',n,el,t:0,d:SPD[n],air:!H.gnd,hang:n>2?SPD[n]*.7:.4};H.crouch=false;H.cT=0;H.vs*=.2;if(!H.gnd)H.vy=Math.max(H.vy,2.5);
    if(KOKU.n&&!KOKU.iss)KOKU.flush();IN.latch=false;SFX.art();G.focus=Math.max(G.focus||0,SPN[n]);this.name(el,n);const L=this.foe(9);if(L&&!AR.on)H.face=Math.sign(L.s-H.s)||H.face;
    const p=24*ST.atk*(1+G.ch*.05+G.loop*.3);this['m'+n](H,el,p,H.face,L);G.dan=Math.min(5,n+1);G.spn=(G.spn||0)+1;return true},
  /* 画面の横に、技の名を出す */
  name(el,n){const e=$('spn'),E=EL[el];e.className='';void e.offsetWidth;e.style.setProperty('--ac',E.c);e.innerHTML=`<i>${E.h}</i><b>${E.mv[n-1]}</b><small>${DAN[n]}</small>`;e.className='on'+(n===5?' mx':'')},
  foe(r){const H=G.hero;let b=null,bd=r;for(const f of G.foes){if(f.dead||f.gone||['fly','in','x'].includes(f.st))continue;const d=Math.abs(f.s-H.s)+((f.s-H.s)*H.face<-.5?2.5:0);if(d<bd){b=f;bd=d}}return b},
  /* 当てる。タイプごとのおまけも付く */
  hit(s,r,d,dir,el,o={}){let n=0;RPG.each(s,r,f=>{if(o.set){if(o.set.has(f))return;o.set.add(f)}if(Math.abs(f.y+f.h*.5-(o.y??G.hero.y+1))>f.h*.5+(o.yr||2.2))return;n++;G.strike(f,d,dir||Math.sign(f.s-s)||1,{raw:1,big:!o.sm,sp:1});if(f.dead)return;if(el==='fire')RPG.burn(f,d*.16);else if(el==='ice'&&!o.sm)RPG.freeze(f,1.8)});return n},
  arc(H,el,a0,a1,R_,o={}){const f=H.face;if(AR.on&&!AR.side)R_*=.74;return TR.add(el,{s:H.s+SLC(H,f),y:H.y+1.15,fx:f,a0,a1,R:R_,W:R_*.46,ey:.84,rz:0,hs:.13,dur:.62,dr:el==='water'?1.2:0,gw:.3,...o,...(o.rz?{rz:o.rz*f}:{})})},
  /* 一段：大きく薙いで、流れが前へ走る */
  m1(H,el,p,f){G.later(.17,()=>{this.arc(H,el,150,-52,2.9,{rz:-4});elDots(el,H.s,H.y+1.15,f,150,-52,2.8,.84,-4,.2,1.4);SFX.slash(1);SFX.elm(el,1);this.hit(H.s+f*1.5,2.3,p*SPM[1]*.55,f,el);G.jolt(.5,f,1);this.go(H,el,f,p*SPM[1]*.45,8.5)})},
  /* 前へ走る波 */
  go(H,el,f,d,L,y=1.05){const set=new Set(),v=15,q=TR.add(el,{s:H.s+f*1.3,y:H.y+y,fx:f,a0:78,a1:-78,R:1.55,W:1.05,ey:1.02,vs:v*f,hs:.05,dur:L/v*1.15,op:1,f:q=>{if(q.t>0&&q.t<L/v)this.hit(q.s,.9,d,f,el,{set,y:q.y})}});return q},
  /* 二段：返す刀で、ふた筋 */
  m2(H,el,p,f){G.later(.15,()=>{this.arc(H,el,-112,96,3.0,{rz:6});elDots(el,H.s,H.y+1.15,f,-112,96,2.9,.84,6,.2,1.2);SFX.slash(1);SFX.elm(el,1);this.hit(H.s+f*1.6,2.6,p*SPM[2]*.42,f,el,{sm:1});G.jolt(.42,f,.8)});
    G.later(.36,()=>{this.arc(H,el,158,-58,3.35,{rz:-4,dur:.72});elDots(el,H.s,H.y+1.15,f,158,-58,3.2,.84,-4,.2,1.6);SFX.slash(1);SFX.elm(el,1);this.hit(H.s+f*1.6,2.9,p*SPM[2]*.58,f,el);G.jolt(.62,-f,1.1)})},
  /* 三段：身をひねって、まわりに渦を巻く。敵を引き寄せる */
  m3(H,el,p,f){const s0=H.s,y0=H.y;G.later(.14,()=>{const L=[[3.4,1.0,.50,.7],[2.5,.58,1.30,.7],[1.7,.42,2.15,.7]];L.forEach(([R_,W,y,op],i)=>TR.add(el,{kd:1,s:s0,y:y0+y,d:0,R:R_,W,a0:i*120,a1:i*120+352*f,hs:.22,dur:.72,w:-5.2*f,gw:.5,rs:.35,op:Math.min(1,op+.3),lag:i*.05}));SFX.elm(el,1);SFX.whoosh()});
    for(let i=0;i<4;i++)G.later(.22+i*.15,()=>{RPG.each(s0,4.4,q=>{if(!q.boss&&Math.abs(q.s-s0)>1.1)q.s+=(s0-q.s)*.22});this.hit(s0,3.7,p*SPM[3]*(i===3?.43:.19),0,el,{sm:i<3});SFX.slash(0);G.jolt(i===3?.8:.22,i%2?1:-1,i===3?1.3:.4);elDots(el,s0,y0+1.1,i%2?1:-1,-30,30,3.0,.3,0,.1,.8)})},
  /* 四段：ひと息に駆け抜けて、あとから斬撃が追いつく */
  m4(H,el,p,f,L){G.later(.20,()=>{const s0=H.s;let len=7.2;if(AR.on)len=Math.max(0,AR.bs-H.s-(AR.B?AR.B.r+.7:1));else{const g=GROUND.find(g=>H.s>=g[0]&&H.s<=g[1]);if(g)len=f>0?Math.min(len,g[1]-.7-H.s):Math.min(len,H.s-g[0]-.7);if(G.lock)len=f>0?Math.min(len,G.lock[1]-.7-H.s):Math.min(len,H.s-G.lock[0]-.7);len=Math.max(0,len)}
      if(H.atk)H.atk.rush={v:len/.13*f,t:.13};H.pas=Math.max(H.pas||0,.24);const fr=AR.on?AR.fr:null,w=Math.max(len+2.2,3.4),y=H.y+1.0;SFX.elm(el,1);SFX.slash(1);
      TR.add(el,{kd:2,s:s0+f*len/2,y,R:w,W:1.5,hs:.12,dur:.75,ry:f<0?Math.PI:0,fr,wr:1});TR.add(el,{kd:2,s:s0+f*len/2,y:y+.35,R:w*.9,W:.8,hs:.17,lag:.05,dur:.85,op:.85,ry:f<0?Math.PI:0,fr,wr:1,d:.35});for(let i=0;i<4;i++)elDots(el,s0+f*len*(i+.5)/4,y,f,60,-60,.9,1,0,.12,.4);
      const set=new Set(),a=Math.min(s0,s0+f*len)-.8,b=Math.max(s0,s0+f*len)+1.4,go=(d,sm)=>{const c=AR.on?AR.bs:(a+b)/2,r=AR.on?1.5:(b-a)/2;return this.hit(c,r,d,f,el,{sm})};
      G.later(.10,()=>{go(p*SPM[4]*.35,1);G.jolt(.4,f,.8)});G.later(.42,()=>{const n=go(p*SPM[4]*.65);SFX.elm(el,1);if(n)SFX.heavy();G.jolt(1,f,1.4);const L=[];RPG.each(AR.on?AR.bs:(a+b)/2,AR.on?1.5:(b-a)/2,q=>L.push(q));for(const q of L.slice(0,4))TR.add(el,{s:q.s,y:q.y+(q.fly>0?q.fly:0)+q.h*.5,fx:f,a0:150,a1:-60,R:Math.min(2.2,q.h*.8+.3),W:.9,hs:.09,dur:.5,rz:R(-30,30),ey:.8})})})},
  /* 五段：タイプの力をまるごと呼ぶ */
  m5(H,el,p,f,L){const at=()=>{const q=this.foe(8);return q?q.s:H.s+f*3},y0=H.y,t0=.46,big=(s,y)=>{
      if(el==='thunder'){for(let i=0;i<7;i++)G.later(i*.09,()=>{const x=s+(i?R(-3.2,3.2):0);TR.add(el,{kd:2,s:x,y:y+3.3,rz:90,R:7.2,W:i?1.5:2.6,hs:.03,dur:.30,d:R(-.6,.5)});FX.splash(x,y+.3,6,'bolt',6,0,.2);SFX.elm(el,1);G.jolt(.35,i%2?1:-1,.4)})}
      else if(el==='shadow'){for(let i=0;i<9;i++)G.later(i*.07,()=>{TR.add(el,{s:s+R(-.8,.8),y:y+R(.8,2.2),fx:i%2?1:-1,a0:150,a1:-60,R:R(1.8,2.9),W:1.1,hs:.08,dur:.5,rz:R(-80,80),ey:.7,d:R(-.3,.5)});SFX.slash(i%2)});TR.add(el,{kd:1,s,y:y+.35,R:3.6,W:1.0,a0:0,a1:352,hs:.25,dur:1.0,w:2.4,gw:.4})}
      else{const V={water:{R:1.75,ey:1.25,W:7,fx:-1},fire:{R:1.55,ey:1.5,W:6.4,fx:1},wind:{R:1.05,ey:3.1,W:6.2,fx:1},ice:{R:2.3,ey:.12,W:4.8,fx:1}}[el];TR.add(el,{kd:3,s,y:y-.05,...V,hs:.20,dur:1.0,w:el==='wind'?7:1.2,gw:.25});if(el!=='ice')TR.add(el,{kd:3,s,y:y-.05,...V,R:V.R*.62,hs:.26,lag:.06,dur:.95,w:el==='wind'?-9:-1.6,gw:.2});
        TR.add(el,{kd:1,s,y:y+.45,R:2.9,W:1.1,a0:0,a1:352*f,hs:.24,lag:.16,dur:.8,w:-3*f,gw:2.4});if(el==='ice')for(let i=0;i<6;i++){const x=s+(i%2?1:-1)*(1.1+(i>>1)*.75);TR.add(el,{kd:3,s:x,y:y-.05,R:.75,ey:.08,W:3.1-(i>>1)*.7,fx:1,hs:.14,lag:.08+i*.03,dur:.9,d:R(-.5,.4)})}
        for(let i=0;i<4;i++)G.later(i*.12,()=>elDots(el,s,y+.6+i*.9,i%2?1:-1,-60,240,1.7,.8,0,.12,1.6))}};
    G.later(t0,()=>{const s=at();this.arc(H,el,160,-62,3.3,{hs:.10,dur:.36});SFX.slash(1);SFX.elm(el,1);SFX.pil();G.flash=Math.max(G.flash||0,.5);G.burst(.8,s,y0+1.4);big(s,groundY(s)>-10&&Math.abs(groundY(s)-y0)<3?groundY(s):y0);G.jolt(.9,f,1.4);
      for(let i=0;i<5;i++)G.later(.06+i*.14,()=>{const e=i===4;this.hit(s,4.3,p*SPM[5]*(e?.44:.14),0,el,{sm:!e,yr:5});if(e){SFX.boom();SFX.heavy();G.stop(.12)}G.jolt(e?1.7:.4,i%2?1:-1,e?1.6:.5)})})},
  /* --- 動き：毎コマ --- */
  step(H,a,dt){a.t+=dt;a.hang-=dt;if(a.stop){a.stop=0;H.vs=0}if(a.rush){const q=a.rush,h=Math.min(dt,q.t);q.t-=dt;if(AR.on)H.vs=q.v*h/Math.max(dt,1e-4);else{H.s+=q.v*h;H.vs=0}if(!(q.t>0)){a.rush=null;a.stop=1}}H.yr=a.n===3&&a.t>.12&&a.t<.80?(a.t-.12)/.68*TAU*2*-H.face:0;if(a.t>=a.d){H.atk=null;H.yr=0}},
  pose(a){const t=a.t,n=a.n;if(n===0)return t<.95?['s3a',18]:['s3b',44];if(n===1)return[t<.17?'s1a':'s1b',46];if(n===2)return t<.15?['s2a',46]:t<.29?['s2b',50]:t<.36?['s3a',46]:['s3b',46];if(n===3)return t<.14?['s2a',46]:t<.80?['s2b',40]:['s1b',40];if(n===4)return t<.20?['iai',60]:t<.42?['s1b',50]:['nto',16];return t<.46?['s3a',22]:t<1.25?['s3b',46]:['nto',16]},
  /* 斬った時のおまけ */
  on(f,d,dir,o){const el=this.el();if(!el||o.star||o.refl||o.raw)return;const H=G.hero;if(el==='water')H.ki=clamp(H.ki+(G.slowOn?.007:.018)*ST.kir);else if(el==='fire'){if(!f.brn||f.brn.t<1.5)RPG.burn(f,2.6*ST.atk)}
    else if(el==='ice'){if(Math.random()<.07&&!(f.frz>0))RPG.freeze(f,1.4)}
    else if(el==='thunder'){if(!G.slowOn&&Math.random()<.16){const s=f.s;G.later(.12,()=>{if(f.dead)return;TR.add(el,{kd:2,s:f.s,y:f.y+2.6,rz:90,R:5.4,W:1.3,hs:.02,dur:.26});SFX.elm(el);G.strike(f,d*.7,dir,{raw:1})})}}
    else if(el==='shadow'){if(!G.slowOn&&!o.ec)G.later(.20,()=>{if(f.dead)return;const y=f.y+(f.fly>0?f.fly:0)+Math.min(f.h*.5,1.4);TR.add(el,{s:f.s,y,fx:-dir,a0:140,a1:-50,R:1.25,W:.55,hs:.07,dur:.36,rz:R(-40,40),ey:.75,op:.95});G.strike(f,d*.28,dir,{raw:1})})}},
  /* 銘刀は、持ち主と一緒に強くなる */
  grow(){const d=RPG.d;for(const k of d.els)if(!d.bag.some(q=>q.sg&&q.el===k))d.bag.push(this.make(k));const lv=Math.max(RPG.lv(),Math.min(6,SAVE.d.ch)+1+Math.max(0,(d.lmax|0)-1)*7),top=d.bag.reduce((a,q)=>q.t==='k'&&!q.sg?Math.max(a,q.b):a,0);for(const q of d.bag)if(q.sg){q.lv=Math.max(q.lv,lv);q.b=Math.max(q.b,Math.round((4+q.lv*1.7)*1.62),Math.round(top*.92))}},
  make(el){const F={water:[['sl',40,2]],fire:[['ex3',80,2]],thunder:[['crit',15,2]],wind:[['air',48,2]],ice:[['dz',38,2]],shadow:[['vamp',18,2]]}[el];return{id:RPG.d.id++,t:'k',r:2,lv:1,b:9,nm:EL[el].nm,fx:F,el,sg:1}},
  get(el){const d=RPG.d;if(!d.els.includes(el))d.els.push(el);this.grow();const q=d.bag.find(q=>q.sg&&q.el===el);d.eq.k=q.id;d.art='kat';TR.warm(el);RPG.calc();RPG.put();return q},
  clear(){if(G.hero)G.hero.yr=0;$('spn').className='';EV.clear()}};
/* ===== 刀を手に入れる：祠の刀と、短い試し ===== */
NAME.kat='刀の声';
const SHR=[
 {el:'water',s:80,L:[74.5,85.6],af:0,
  a:[['','道ばたの祠に、ぬれた刀が一本。刃から、水が流れつづけている。'],['kat','……赤い帯。また、来たのか。'],['hero','刀が、しゃべった……？'],['kat','水は速い。目で追うな。時を遅くして、斬れ。']],
  b:[['kat','いい手だ。わたしは水月（すいげつ）。連れていけ。'],['hero','前の持ち主は、どうした。'],['kat','……峠を越えて、帰らなかった。']]},
 {el:'fire',s:83,L:[77.5,88.6],af:0,
  a:[['','竹の間に、消えない焚き火。そのまん中に、刀が刺さっている。'],['kat','おう、赤いの。熱いのは平気か。'],['hero','竹林で火なんて、あぶないよ。'],['kat','主が最後に焚いた火だ。おれが守ってる。……ほら、斬ってみろ！']],
  b:[['kat','よし。火照（ほでり）だ。派手にいこうぜ。'],['hero','この火は、いいのか。'],['kat','おまえが持っていけば、消えねえよ。']]},
 {el:'thunder',s:78.5,L:[72.6,83.3],af:0,
  a:[['','からくりの櫓に、刀が縛られている。刃が、ぱちぱちと鳴る。'],['kat','わしの雷で人形を踊らせおって。けしからん！'],['hero','縄を、ほどけばいい？'],['kat','その前に、この雷が斬れるか見せい。']],
  b:[['kat','鳴神（なるかみ）じゃ。前の主より、筋がいい。'],['hero','前の主も、赤い帯だったか。'],['kat','三人とも、な。']]},
 {el:'wind',s:83.5,L:[78,87.8],af:0,
  a:[['','墓石の上に、刀が浮いている。その下だけ、風がやまない。'],['kat','この墓、あたしの主のなんだ。名前、消えちゃったけど。'],['hero','どんな人だったの？'],['kat','赤い帯の、足の速い人。……ほら、つかまえてごらん。']],
  b:[['kat','風切（かざきり）だよ。ここは、もういいの。'],['hero','名は、覚えているか。'],['kat','ハヤテ。……ありがと。呼んだの、ひさしぶり。']]},
 {el:'ice',s:108,L:[102.2,115.2],af:1,
  a:[['','屋根の上の小さな祠に、つららのような刀。触れると、指の色が消えかけた。'],['kat','……さわらないで。シオンさまを、待っているの。'],['hero','兄さんの、刀？'],['kat','刀を置いて、忍をやめると言った人。なのに、あなたを止めに行った。']],
  b:[['kat','垂氷（たるひ）。……あの人を、死なせないで。'],['hero','ああ。約束する。']]},
 {el:'shadow',s:66.2,L:[56.8,69.7],af:0,
  a:[['','まっ白な城に、ひとつだけ黒い影。その中に、刀がある。'],['kat','色のない城でも、影だけは残る。'],['hero','おまえの主も、師匠に斬られたのか。'],['kat','斬られる前に、影に隠れた。……遅い時の中でなら、見える。']],
  b:()=>[['kat','宵闇（よいやみ）。'+(RPG.d.els.length>4?'六振り、そろったな。':'共に行こう。')],['hero',RPG.d.els.length>4?'みんなで、行こう。師匠のところへ。':'ああ。師匠のところへ。']]}];
const shrG=()=>gg('shr',()=>{const b=new Bake(),o={jit:.05,id:0},st=0x857a70,s2=0x6c625b;b.add(CYL,T(0,.10,0,0,.2,0,.86,.20,.62),s2,{...o,flat:true});b.add(BOX,T(0,.30,0,0,.05,0,1.05,.22,.72),st,o);b.add(CYL,T(0,.50,0,0,.4,0,.36,.20,.32),s2,{...o,flat:true});
  for(const e of[-1,1]){b.add(CYL,T(e*1.02,1.14,-.12,0,0,e*-.03,.060,2.28,.060),0xa3392f,o);b.add(BOX,T(e*1.02,.10,-.12,0,0,0,.20,.20,.20),s2,o)}b.add(BOX,T(0,2.30,-.12,0,0,0,2.7,.13,.15),0x8c2c26,o);b.add(BOX,T(0,2.02,-.12,0,0,0,2.2,.08,.09),0xa3392f,o);
  b.add(CYL,T(0,1.90,-.08,0,0,Math.PI/2,.035,1.98,.035),0xd9c48f,o);for(let i=0;i<5;i++)b.add(BOX,T(-.72+i*.36,1.74,-.05,0,0,.12*(i%2?1:-1),.10,.24,.012),0xf4ecd8,o);return b.geo()});
const EV={q:null,L:[],
  clear(){for(const t of this.L)rmMesh(t.m);this.L=[];const q=this.q;if(q){q.g?.removeFromParent();q.sw?.removeFromParent();if(q.st!==0&&q.st!==9)G.lock=null;q.st=9}this.q=null},
  /* 巻のはじめ・やり直しの時に、まだ手に入れていない刀を祠に置く */
  make(){this.clear();const S=SHR[G.ch];if(!S||G.hf||G.tr||RPG.d.els.includes(S.el))return;const y=groundY(S.s),a=PATH.ang(S.s),g=new THREE.Mesh(shrG(),SHARED.shm||(SHARED.shm=inkMat({}))),sw=new THREE.Group(),bm=bladeMat(2),b=new THREE.Mesh(gg('b2',()=>bladeGeo(KAT[2].len,KAT[2].w)),bm),h=new THREE.Mesh(gg('h2',()=>hiltGeo(2)),GEARM);bm.uniforms.el.value.set(...EL[S.el].el,.9);b.frustumCulled=h.frustumCulled=false;sw.add(b,h);PATH.pos(S.s,-1.15,y,g.position);g.rotation.y=a;G.scene.add(g);PATH.pos(S.s,-1.05,y+1.98,sw.position);sw.rotation.order='YXZ';sw.rotation.set(0,a+.5,.05);sw.scale.setScalar(1.36);G.scene.add(sw);
    this.q={S,y,g,sw,st:0,t:0,n:6,au:[TR.add(S.el,{kd:1,lp:1,k0:.12,s:S.s,y:y+1.12,d:-1.05,R:.46,W:.44,a0:0,a1:352,w:3.2,rs:.34,ln:7}),TR.add(S.el,{kd:1,lp:1,k0:.12,s:S.s,y:y+.66,d:-1.05,R:.74,W:.42,a0:0,a1:352,w:-2.4,rs:.12,ln:10})]}},
  get trial(){return!!this.q&&this.q.st===2},
  /* 的：タイプごとに動きがちがう */
  put(){const q=this.q,H=G.hero,el=q.S.el,m=engMesh('ORB',1,1,EL[el].hc),t={m,t:0,s:0,y:0,hp:el==='ice'?3:1,ph:R(0,TAU),i:q.i=(q.i||0)+1,a:0};m.scale.setScalar(el==='shadow'?1.15:.98);m.renderOrder=7;this.L.push(t);this.spot(t,1);return t},
  spot(t,first){const q=this.q,H=G.hero,L=q.S.L,el=q.S.el,x=()=>{let s=H.s+(Math.random()<.5?-1:1)*R(.9,2.7);if(s<L[0]+.7||s>L[1]-.7)s=2*H.s-s;return clamp(s,L[0]+.7,L[1]-.7)};t.t=0;t.s=x();if(el==='water'){t.y=q.y+R(5,7);t.v=-R(6.2,7.6)}else if(el==='fire'){t.y=q.y+.1;t.v=R(7.6,9);t.vs=R(-1.6,1.6)}else if(el==='ice')t.y=q.y+R(.9,2.1);else t.y=q.y+R(.8,2.2);if(!first&&el==='thunder')FX.splash(t.s,t.y,4,'bolt',5,0,.16)},
  step(w,dt){const q=this.q;if(!q)return;const H=G.hero,S=q.S,el=S.el;q.t+=dt;
    if(q.st<3){if(Math.random()<dt*7&&Math.abs(H.s-S.s)<14)elDots(el,S.s,q.y+1.2,1,0,360,.5,1,0,.05,.12);q.sw.position.y=q.y+1.98+Math.sin(G.rt*1.8)*.05}
    if(q.st===0){const A=AREAS[S.af];if(G.mode==='play'&&!G.talk&&A&&A.done&&!G.area&&!G.lock&&!G.slowOn&&!KOKU.iss&&H.gnd&&H.s>S.s-4.4&&H.s<S.L[1]-.6&&!H.dead){q.st=1;G.lock=S.L;H.vs=0;H.face=Math.sign(S.s-H.s)||1;SFX.elm(el,1);say(S.a,()=>{if(this.q!==q)return;q.st=2;q.t=0;banner('刀の試し',EL[el].nm);H.ki=1;H.out=0;this.tip();for(let i=0;i<3;i++)G.later(.7+i*.25,()=>{if(this.q===q&&q.st===2)this.put()})})}return}
    if(G.mode!=='play'||G.talk)return;
    if(q.st===2){if(H.ki<.45)H.ki=.45;H.out=0;const ez=1/(1+Math.max(0,q.t-14)*.05);
      for(const t of this.L){t.t+=w*ez;t.a+=w;const d=w*ez;if(el==='water'){t.y+=t.v*d;if(t.y<q.y+.2){FX.splash(t.s,q.y+.2,7,'water',5,0,.16);this.spot(t)}}
        else if(el==='fire'){t.v-=12*d;t.y+=t.v*d;t.s+=t.vs*d;if(t.y<q.y)this.spot(t)}
        else if(el==='thunder'){if(t.t>.62)this.spot(t)}
        else if(el==='wind'){const c=t.i*2.1+t.a*ez*5.2;q.cs=damp(q.cs??H.s,H.s,3,w/this.L.length);q.cy=damp(q.cy??H.y,H.y,3,w/this.L.length);t.s=q.cs+Math.cos(c)*2.8;t.y=q.cy+1.4+Math.sin(c*1.35)*1.15}
        else if(el==='ice'){t.y+=Math.sin(G.time*2+t.ph)*d*.3}
        else{t.s+=Math.sin(t.a*.8+t.ph)*d*1.1;t.y+=Math.cos(t.a*1.1+t.ph)*d*.6;if(!G.slowOn&&t.t>3)this.spot(t)}
        PATH.pos(t.s,.12,t.y,t.m.position);t.m.quaternion.copy(cam.quaternion);t.m.visible=el!=='shadow'||G.slowOn}}
    else if(q.st===3){const k=sstep(.35,.95,q.t),a=PATH.ang(H.s);const p=q.p0||(q.p0=q.sw.position.clone());PATH.pos(H.s+H.face*.10,.30,H.y+2.75,_v);q.sw.position.lerpVectors(p,_v,k);q.sw.position.y+=Math.sin(k*Math.PI)*.7+(q.t<.35?q.t*1.2:.42*(1-k));q.sw.rotation.z=.05+k*(Math.PI*2+Math.PI*.96);q.sw.rotation.y=PATH.ang(S.s)+.5*(1-k);
      if(q.t>1.0){q.st=4;q.t=0;q.sw.visible=false;SP.get(el);H.look();H.atk={k:'sp',n:0,el,t:0,d:1.45,air:false,hang:0};SFX.hen();SFX.elm(el,1);G.flash=.8;G.jolt(.7,0,1.2);TR.add(el,{kd:1,s:H.s,y:H.y+.30,R:1.5,W:.62,a0:0,a1:352,hs:.2,dur:.9,w:6,gw:2.0});TR.add(el,{kd:1,s:H.s,y:H.y+2.45,R:.8,W:.42,a0:90,a1:442,hs:.25,dur:.9,w:-6,gw:1.3,lag:.08});elDots(el,H.s,H.y+1.6,1,0,360,1.4,1,0,.2,3);
        G.later(.95,()=>{if(this.q!==q)return;SP.arc(H,el,150,-52,2.9,{rz:-4,dur:.8});elDots(el,H.s,H.y+1.15,H.face,150,-52,2.8,.84,-4,.2,1.6);SFX.slash(1);SFX.elm(el,1);G.jolt(.5,H.face,1)});banner('刀を手に入れた',EL[el].nm)}}
    else if(q.st===4&&q.t>2.1){q.st=9;say(typeof S.b==='function'?S.b():S.b,()=>{if(this.q!==q)return;G.lock=null;q.sw.removeFromParent();G.art=1;G.dan=1;const e=$('go');e.classList.add('on');clearTimeout(G.goT);G.goT=setTimeout(()=>e.classList.remove('on'),2600);G.hint(`${TOUCH?`<kbd style="background:${EL[el].c}">${EL[el].h}</kbd>`:HK.t} 必殺技。<b>使うたびに一段上がる</b>（五段まで）`,8)})}},
  tip(){const q=this.q,e={water:'落ちてくる水',fire:'噴き上がる火',thunder:'飛びまわる雷',wind:'まわる風',ice:'氷（遅い時なら一太刀）',shadow:'遅い時だけ見える影'}[q.S.el];G.hint(`${HK.s} で遅くして ${HK.a}　<b>${e}</b>を斬る　あと ${q.n}`,60)},
  near(){const H=G.hero;let b=null,bd=5;for(const t of this.L){if(!t.m.visible)continue;const d=Math.abs(t.s-H.s)+Math.abs(t.y-H.y-1.1)*.5;if(d<bd){b=t;bd=d}}return b},
  /* 刀が当たったか */
  swing(h,a){const q=this.q;if(!q||q.st!==2)return;const el=q.S.el;for(let i=this.L.length;i--;){const t=this.L[i];if(a.hit.has(t)||!t.m.visible)continue;const d=(t.s-h.s)*h.face;if(d<-.7||d>a.r+.25||Math.abs(t.y-h.y-1.1)>1.55)continue;a.hit.add(t);t.hp-=G.slowOn?3:1;G.stop(.05);if(t.hp>0){SFX.tink();FX.splash(t.s,t.y,5,EL[el].p,5,h.face,.16);G.jolt(.16,h.face,.3);continue}
      rmMesh(t.m);this.L.splice(i,1);q.n--;SFX.elm(el,1);SFX.koku(6-q.n);G.jolt(.42,h.face,.8);elDots(el,t.s,t.y,h.face,0,360,.45,1,0,.04,1.3);G.pop(q.n>0?String(q.n):'見事',t.s,t.y+.5,'n is',1);if(q.n>0){this.tip();if(this.L.length<Math.min(3,q.n))G.later(.45,()=>{if(this.q===q&&q.st===2)this.put()})}
      else{for(const x of this.L)rmMesh(x.m);this.L=[];IN.latch=false;hintT=.05;q.st=-1;G.later(.55,()=>{if(this.q!==q)return;q.st=3;q.t=0;q.p0=null;G.cine=3.4;for(const u of q.au)u.end=1;H_face(q);SFX.get()});return}}}};
const H_face=q=>{const H=G.hero;H.vs=0;H.face=Math.sign(q.S.s-H.s)||1};

