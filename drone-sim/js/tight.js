// 狭い場所の共通部品：暗い場所の光、壁との距離、任務の進行。場面はすべて架空
import {THREE,V3,D,cam,Q,U,clamp,lerp,sst} from './engine.js';
const {PI,sin,cos,abs,min,max,hypot,exp,round,floor,sqrt}=Math,$=i=>document.getElementById(i);
const R_=n=>floor(Math.random()*n),mix=a=>a.map(v=>[Math.random(),v]).sort((p,q)=>p[0]-q[0]).map(v=>v[1]);

/* ── 暗い場所の光 ──
   空の明るさは、入口や天井の穴に近いほど届く（S.visG：GLSLの関数 float vis(vec3 p)）。奥は機体のライトだけで見る */
export function darkKit(S,visG,vu={}){
  const env=S.scene.environment;S.scene.environment=null;S.uTh={value:0};S.vu=vu;S.visG=visG;S.uL={value:new V3()};S.uLi={value:0};S.uDx={value:new V3(0,0,-1)};let id=0;
  const VS='varying vec3 vW;\n',FS='varying vec3 vW;uniform float uTh;\n'+visG+'\n';
  S.dark=(m,{env:e=1,v='',vm='',head='',map='',rough='',norm='',emi='',u={}}={})=>{m.envMap=env;m.envMapIntensity=e;const key='tight'+(++id);
    m.onBeforeCompile=s=>{Object.assign(s.uniforms,vu,u,{uTh:S.uTh});
      s.vertexShader=VS+v+'\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
{vec4 q=vec4(transformed,1.);
#ifdef USE_INSTANCING
q=instanceMatrix*q;
#endif
vW=(modelMatrix*q).xyz;${vm}}`);
      let f=FS+head+'\n'+s.fragmentShader;const add=(k,c)=>{if(c)f=f.replace(`#include <${k}>`,`#include <${k}>\n${c}`)};
      add('map_fragment',map);add('roughnessmap_fragment',rough);add('normal_fragment_maps',norm);add('emissivemap_fragment',emi);
      add('lights_fragment_maps','{float k=mix(vis(vW),.75,uTh);iblIrradiance*=k;radiance*=k;}');s.fragmentShader=f};
    m.customProgramCacheKey=()=>key;return m};
  // 機体のライトと、壁で跳ね返った弱い光
  const sp=new THREE.SpotLight(0xfff3e2,0,0,1.12,.95,2),fl=new THREE.PointLight(0xffe9cf,0,0,1.7);S.scene.add(sp,sp.target,fl);S.lampK=1;
  const f=new V3(),r=new V3(),u=new V3(),q=new V3();
  S.ray=(o,d,m=14)=>{let t=.05;for(let i=0;i<26&&t<m;i++){q.copy(o).addScaledVector(d,t);const s=S.near(q.x,q.y,q.z);if(s<.03)break;t+=max(.05,s)}return min(t,m)};
  /** o=カメラの位置、dr=機体の位置、dir=向き */
  S.lamp=(dt,o,dr,dir,on,snap)=>{S.uTh.value+=((S.thm?1:0)-S.uTh.value)*(snap?1:min(1,dt*12));const I=on&&!S.thm?(S.lampI||26)*(1-.92*sst(.45,.8,S.day(dr.x,dr.y,dr.z))):0;f.copy(dir).normalize();r.crossVectors(f,abs(f.y)>.95?q.set(1,0,0):q.set(0,1,0)).normalize();u.crossVectors(r,f);
    sp.position.copy(dr).addScaledVector(f,.06).addScaledVector(u,.03);sp.target.position.copy(sp.position).addScaledVector(f,5);sp.target.updateMatrixWorld();sp.intensity=I;if(S.chase)fl.position.copy(dr).addScaledVector(f,-.32).setY(dr.y+.3);else fl.position.copy(dr).addScaledVector(f,.1);fl.intensity=I*(S.chase?.016:.05);S.uL.value.copy(sp.position);S.uDx.value.copy(f);S.uLi.value=I;
    // 明るさの自動調整：正面と、少し外側の5方向の距離から決める
    let e=0;const g=new V3();for(const[a,b,w]of[[0,0,.34],[.36,0,.12],[-.36,0,.12],[.85,0,.09],[-.85,0,.09],[0,.3,.12],[0,-.3,.12]]){g.copy(f).addScaledVector(r,a).addScaledVector(u,b).normalize();const l=S.ray(o,g);q.copy(o).addScaledVector(g,l*.92);e+=w*(I*.085/(l*l+.12)+S.day(q.x,q.y,q.z)*(S.dayK||.75))}
    const X=clamp(S.thm?1:.17/(e+.02),.06,2.6);S.exp=snap||!isFinite(S.exp)?X:S.exp*exp(clamp(Math.log(X/S.exp),-1,1)*min(1,dt*(X<S.exp?5:2.2)));for(const k of S.lit||[])k.material.color.setScalar(.75/S.exp)};
  return S}

/* 空中のほこり、水滴、砂。ライトの当たった所だけ光る */
const LIT=`uniform vec3 uL,uDx;uniform float uLi,uTh;float lamp(vec3 p){vec3 d=p-uL;float l=length(d);return uLi*.055/(l*l+.05)*smoothstep(.42,.75,dot(d/max(l,1e-3),uDx));}`;
export function motes(S,{n=700,box=[7,4,7],size=.004,c=[.9,.82,.7],k=1,v=[0,-.02,0],amb='vis(p)*.35'}={}){
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);const a=new Float32Array(n*4);for(let i=0;i<n*4;i++)a[i]=Math.random();g.setAttribute('sd',new THREE.InstancedBufferAttribute(a,4));g.instanceCount=n;
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{...S.vu,uL:S.uL,uDx:S.uDx,uLi:S.uLi,uTh:S.uTh,time:U.time,col:{value:new THREE.Color(...c)},bx:{value:new V3(...box)},vel:{value:new V3(...v)},k:{value:k}},
    vertexShader:`attribute vec4 sd;uniform vec3 bx,vel;uniform float time;varying vec2 q;varying float b;${LIT}${S.visG}
    void main(){vec3 w=sd.xyz*bx+vel*time*(.5+sd.w)+vec3(sin(time*.31+sd.w*50.),sin(time*.23+sd.x*40.),cos(time*.27+sd.y*60.))*.12;vec3 r=mod(w-cameraPosition+bx*.5,bx)-bx*.5;vec3 p=cameraPosition+r;vec4 A=viewMatrix*vec4(p,1.);float d=-A.z;float s=${size.toFixed(4)}*(.5+sd.w*sd.w*1.6);float s2=max(s,d*.0011);b=(lamp(p)+${amb})*s*s/(s2*s2)*smoothstep(.45,1.1,d)*smoothstep(bx.x*.5,bx.x*.3,length(r))*(1.-uTh);A.xy+=position.xy*s2;q=position.xy;gl_Position=projectionMatrix*A;}`,
    fragmentShader:'uniform vec3 col;uniform float k;varying vec2 q;varying float b;void main(){float a=smoothstep(1.,.1,length(q));gl_FragColor=vec4(col*b*a*k,1.);}'});
  const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=5;S.scene.add(o);return o}
/** 落ちたり噴き出したりする粒。P=[x,y,z,vx,vy,vz,寿命]の配列 */
export function spray(S,P,{n=90,size=.006,c=[.7,.75,.78],len=.03,g:G=9.8,sp=.3,k=1,rate=1,add=true,jit=.03}={}){
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,0,0,1,0,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);const N=n*P.length,o=new Float32Array(N*4),v=new Float32Array(N*4);let i=0;for(const p of P)for(let j=0;j<n;j++,i++){o.set([p[0]+(Math.random()-.5)*jit,p[1]+(Math.random()-.5)*jit,p[2]+(Math.random()-.5)*jit,Math.random()],i*4);v.set([p[3]+(Math.random()-.5)*sp,p[4]+(Math.random()-.5)*sp,p[5]+(Math.random()-.5)*sp,p[6]*(.85+Math.random()*.3)],i*4)}
  g.setAttribute('o',new THREE.InstancedBufferAttribute(o,4));g.setAttribute('v',new THREE.InstancedBufferAttribute(v,4));g.instanceCount=N;const kk={value:k};
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{...S.vu,uL:S.uL,uDx:S.uDx,uLi:S.uLi,uTh:S.uTh,time:U.time,col:{value:new THREE.Color(...c)},k:kk},
    vertexShader:`attribute vec4 o,v;uniform float time;varying vec2 q;varying float b;${LIT}${S.visG}
    void main(){float t=fract(time*${rate.toFixed(2)}/v.w+o.w)*v.w;vec3 ve=v.xyz-vec3(0.,${G.toFixed(2)}*t,0.);vec3 p=o.xyz+v.xyz*t-vec3(0.,${(G/2).toFixed(2)}*t*t,0.);vec4 A=viewMatrix*vec4(p,1.),E=viewMatrix*vec4(p+ve*${len.toFixed(4)},1.);vec2 s=normalize(E.xy/-min(E.z,-.05)-A.xy/-min(A.z,-.05)+vec2(1e-5));float d=-A.z,w=max(${size.toFixed(4)},d*.0009);b=(lamp(p)+vis(p)*.4)*${size.toFixed(4)}/w*(1.-uTh)*smoothstep(.2,1.1,d);vec4 C=mix(A,E,position.y);C.xy+=vec2(-s.y,s.x)*position.x*w;q=position.xy;gl_Position=projectionMatrix*C;}`,
    fragmentShader:`uniform vec3 col;uniform float k;varying vec2 q;varying float b;void main(){float a=max(0.,1.-q.x*q.x)*smoothstep(0.,.3,q.y)*smoothstep(1.,.6,q.y)*k;gl_FragColor=${add?'vec4(col*b*a,1.)':'vec4(col*b,a)'};}`});
  const M=new THREE.Mesh(g,m);M.frustumCulled=false;M.renderOrder=4;M.k=kk;S.scene.add(M);return M}

/* ── 出発前の点検と判断 ── */
const CK={guard:['プロペラを囲む保護枠','4か所とも割れなし','右前にひび割れ','予備の枠に交換しました'],bat:['機体の電池','98%、膨らみなし','58%、膨らみなし','充電済みの電池に交換しました'],tx:['送信機の電池','84%','17%','充電済みの送信機に替えました'],led:['機体のライト','左右とも点灯','左が点滅','予備機と入れ替えました'],lens:['水平の基準（傾きのセンサー）','ずれ 0.1度','ずれ 3.8度','平らな所で合わせ直しました'],card:['記録カード','空き118GB','空き0.4GB','空のカードに入れ替えました'],
  gas:['可燃性ガス','検知なし','検知あり','ガスの元を止めて換気し、検知なしを確認しました'],air:['酸素と硫化水素','20.9%、0ppm','17.4%、14ppm','換気して、基準に戻るまで待ちました'],ok:['管理者の許可','区間と時間を確認済み','書類がまだ届いていない','管理者に連絡して、確認しました'],
  ok2:['消防の指揮本部の了解','範囲と時間を確認済み','連絡がまだ届いていない','本部に連絡して、了解を確認しました'],plan:['店内の図面','柱の番号まで確認済み','2階の図面が開いている','1階の図面に替えました'],net:['中継アンテナ','受信できる','受信できない','つなぎ直して、受信を確認しました']};
export const PF={
 pipe:{check:['guard','bat','tx','led','lens','card','gas','air','ok','net'].map(k=>CK[k]),judge:[['上流で強い雨が降りました。管の水位は、ふだんより40cm高いままです。',['水位が下がるまで待つ','水面から離して飛ばす','短い時間だけ飛ばす'],'管の水は急に増えます。50分後、水位はふだんの高さに戻りました。'],['立坑の下で、可燃性ガスの検知器が鳴っています。',['換気して、検知なしを確かめるまで待つ','ガスより高い所を飛ばす','すばやく通り抜ける'],'モーターや電池が火元になるおそれがあります。換気して、検知なしになりました。'],['空気の測定は基準内。水位はふだんどおりで、管理者の許可も出ています。',['飛ばす','念のため1日待つ','人が先に入って確かめる'],'条件はそろっています。人が入る前に機体で確かめるのが、この点検の目的です。']],
  fuel:['いちばん奥までの片道で、電池を25%使う見込みです。残り何%で戻り始めますか。',['50%','35%','25%'],'帰りの25%に、予定外への余裕を足して考えます。管の中では、途中で降りられません。']},
 store:{check:['guard','bat','tx','led','lens','card','gas','ok2','plan','net'].map(k=>CK[k]),judge:[['爆発のあとも、店の中でガスのにおいがするという通報が、消防に入っています。',['ガスを止めて、検知なしを確かめるまで待つ','ライトを消して飛ばす','においのしない入口から飛ばす'],'モーターや電池が火元になるおそれがあります。元栓を閉めて換気し、検知なしになりました。'],['3分前に震度4の余震がありました。建物の点検は、まだ終わっていません。',['機体だけを入れて確かめる','人が先に入って確かめる','今日は中止する'],'崩れるおそれがある場所へは、人より先に機体を入れます。操縦者は建物の外にいます。'],['消防の指揮本部から、店の1階を調べる了解が出ました。ガスの検知はありません。',['飛ばす','念のため1時間待つ','自分の判断で2階から始める'],'条件はそろっています。決められた範囲を、確実に調べます。']],
  fuel:['店の奥までの片道で、電池を25%使う見込みです。残り何%で戻り始めますか。',['50%','35%','25%'],'帰りの25%に、遠回りや予定外への余裕を足して考えます。来た道がふさがることもあります。']}};

/* ── 任務の進行。Xはmain.jsの部品 ── */
export function tightRun(X){
  const{S,d,say,label}=X,pipe=S.tight==='pipe',free=X.free,G=S.goal,base=S.start,L=15*60,U1='か所',r={t:0,log:[],n:0,bad:0,marks:[],drill:true,free,bat:100,lnk:100,vid:1,air:0,av:null,hit:0,gas:0,pf:PF[S.tight]},P={find:0,rep:0,repM:0,pre:0,preM:0,ev:0,evM:0,ret:0};
  let need=5,warned=0,low=0,tk=0,vEnd=0,ev=0,evT=0,q=null,left=false,flew=0,swap=0,lastHit=-9,gasT=0,gasN=0,hint=0,hintN=0,hintT=0,gate=0;const tmp=new V3(),dir=new V3();
  const home=()=>hypot(d.p.x-base[0],d.p.z-base[2]),spd=()=>d.v.length(),add=(t,v)=>r.log.push([r.t,t,v]),dist=()=>S.dist(d.p.x,d.p.y,d.p.z),gap=()=>S.near(d.p.x,d.p.y,d.p.z);
  const hello=()=>say(free?'自由に飛んでください':pipe?'管の傷みを6か所探してください':'店の中を6か所調べてください',free?'高さも位置も、自分の操作で保ちます。吹き返した風が機体に返ってきます':pipe?'高さも位置も、自分の操作で保ちます。水には触れないでください':'取り残された人が4組、建物の被害が2か所です。場所は柱の番号で伝えます');
  r.pre=o=>{P.pre=o.got;P.preM=o.max;X.later(()=>X.live(r)&&hello(),300)};if(free)X.later(()=>X.live(r)&&hello(),500);
  const end=(t,why)=>{if(r.done)return;r.done=true;hide();if(free)return;const soft=max(0,12-r.hit*(pipe&&S.dia<1?.5:.8));
    const C=[['発見',P.find,36,pipe?'正面だけでなく、天井と左右の壁を順に照らします。':'赤外線で大まかに探し、ライトの映像で確かめます。'],['報告の正確さ',P.rep,18,pipe?'奥を向いて真上を12時とし、時計の位置で伝えます。':'近くの柱の番号を先に読んでから、近づきます。'],['点検と判断',P.pre,P.preM,'出発前は、表示の数字を一つずつ読んで確かめます。'],['急な変化への対応',P.ev,P.evM,'まず止まる。次に、まわりの物から離れます。'],['壁に当たらない飛び方',soft,12,'壁と天井のそばは引き寄せられます。まん中より少し下を、ゆっくり進み続けます。'],['帰還と電池',P.ret,14,'帰りに必要な電池に、20%の余裕を足して戻り始めます。']].filter(c=>c[2]),m=C.reduce((a,c)=>a+c[2],0),s=clamp(round(C.reduce((a,c)=>a+c[1],0)/m*100)-r.bad*3,0,100),w=C.slice().sort((a,b)=>a[1]/a[2]-b[1]/b[2])[0];
    r.score=s;r.parts=C;const top=C.map(c=>[null,c[0],`${round(c[1])}/${c[2]}`]);if(r.bad)top.push([null,`誤報 ${r.bad}件`,`−${r.bad*3}`]);if(r.hit)top.push([null,'壁や物に当たった回数',r.hit+'回']);
    X.later(()=>X.result(t,s+'点',(why?why+'。':'')+(w[1]/w[2]>.95?'大きな課題はありません。':`次の課題は「${w[0]}」です。${w[3]}`),[...top,...r.log,...G.filter(p=>!p.f).map(p=>[r.t,'未確認：'+p.at,''])]),1200)};
  r.crash=w=>{P.ret=0;add(w,'墜落');end('機体を失いました',w)};
  // 壁との接触
  r.touch=v=>{if(r.t-lastHit<.8)return;lastHit=r.t;r.hit++;if(!free&&(r.hit===1||r.hit%6===0))say('機体が触れました','保護枠があるので飛べますが、強く当たると落ちます。壁ぎわは吹き返しで引き寄せられます',true)};

  /* 報告 */
  const hide=()=>{q=null;r.rep=false;$('rep').hidden=true},ask=()=>{const c=q.Q[q.i];$('rep-t').textContent=c[0];const o=c[2]||mix(c[1]);$('rep-o').replaceChildren(...o.map((t,i)=>{const b=document.createElement('button');b.className='btn';b.textContent=t;b.onclick=()=>r.answer(i);return b}));q.o=o;$('rep').hidden=false;r.rep=true};
  const mark=p=>{const s=label('✓','#1c7a4c');s.position.copy(p.mk||p.p);s.scale.setScalar(p.ms||.26);s.material.depthTest=false;S.scene.add(s);S.tmpObj.push(s);(S.lit||=[]).push(s)};
  r.answer=i=>{if(!q||!q.o[i])return;const c=q.Q[q.i],ok=q.o[i]===c[1][0];q.ok+=ok;if(!ok)q.ng.push(`${c[3]}は「${c[1][0]}」`);if(++q.i<q.Q.length)return ask();const p=q.p,n=q.Q.length,g=q.ng;P.rep+=q.ok/n*3;add(`${p.at}を報告`,`${q.ok}/${n}`);mark(p);hide();document.activeElement?.blur();
    say(g.length?'本部から確認がありました':'本部が位置と状況を確認しました',(g.length?'正しい'+g.join('、')+'。':p.tip||'')+(r.n<6?`残り${6-r.n}${U1}`:'すべて終わりました。出発した場所へ戻ってください'),g.length>0)};
  r.mark=()=>{if(r.done)return;if(r.atBase&&!free)return end('調査を終えました',r.n<6?`${6-r.n}${U1}を残して終了`:'');if(q)return say('先に、今の報告を終えてください');if(r.vid<.3&&X.view==='fpv')return say('映像がないため、確認できません');
    X.camDir(dir);let b=null,ba=1e9;for(const p of G){tmp.copy(p.p).sub(d.p);const l=tmp.length(),a=tmp.angleTo(dir)/D,w=clamp(Math.atan((p.rad||.5)/l)/D+7,9,34);if(a<w&&a/w<ba&&l<(p.far||4)*2.2&&S.ray(d.p,tmp.normalize(),l)>l-(p.clr||.8)){ba=a/w;b=p;b.l=l}}
    for(const p of S.decoy||[]){tmp.copy(p.p).sub(d.p);const l=tmp.length(),a=tmp.angleTo(dir)/D;if(!b&&a<12&&l<7&&S.ray(d.p,tmp.normalize(),l)>l-.8){r.bad++;add(p.at+'を報告','誤報');return say(p.say,p.tip,true)}}
    if(!b){if(free)return say('対象は見えません');r.bad++;add('何もない場所を報告','誤報');return say('対象は確認できません','画面の中央に入れて、明るく見えるまで近づきます',true)}
    if(b.l>(b.far||4))return say('遠すぎて確認できません',`あと${(b.l-(b.far||4)).toFixed(1)}メートル近づいてください`);if(b.f)return say('ここは報告済みです');
    b.f=true;r.n++;P.find+=6;r.marks.push([b.p.x,b.p.z]);if(free){mark(b);return say(b.at,b.tip||'')}say(b.say||`${b.at}を確認しました`,'その場で止まり、本部の質問に答えてください');q={p:b,Q:b.Q(),i:0,ok:0,ng:[]};ask()};

  const grade=(ok,w,a,c)=>{P.evM+=4;if(ok)P.ev+=4;add(w,ok?'良好':'要改善');say(a,c,!ok)};
  const EV=[{when:()=>dist()>(pipe?12:21)&&r.air>14||r.air>(pipe?50:75),go(){vEnd=9;this.bad=0;this.h=r.hit;say('映像が乱れています','進むのをやめ、機体を水平に保ってください',true)},tick(u,dt){if(u>1.5&&spd()>1.1)this.bad+=dt;if(u<5)return;vEnd=0;const ok=this.bad<1&&r.hit-this.h<2;grade(ok,'映像が乱れたときの対応',ok?'映像が戻りました。落ち着いて保てました':'映像が戻りました',ok?'見えにくいあいだは、進まないのが基本です':'見えないまま進むと、壁に当たります。まず進むのをやめます');return true}},
    pipe?{when:()=>dist()>60,go(){this.a=this.n=0;say('水かさが増えています',`上流で雨が降っています。水面から${S.mg}センチ以上離れてください`,true)},tick(u,dt){S.rise=u<16?u/16:1;if(u>8){this.n+=dt;if(d.p.y-S.wl<S.mg/100)this.a+=dt}if(u<30)return;grade(this.a<2,'増水への対応',this.a<2?'水面から離れて飛べています':'水面に近づきすぎていました',this.a<2?'水位はまだ高いままです。長居をせずに進めます':'水しぶきや流木で、機体を失うことがあります');return true}}
    :{when:()=>r.air>85,go(){this.a=this.n=0;say('余震です。その場で止まってください','まわりの物から50センチ以上離れて、揺れが収まるのを待ちます',true);this.h=r.hit},tick(u,dt){const k=u<11?(1-u/11)*(.6+.4*sin(u*9)):0;X.shake(k);S.quake=k;if(u>4&&u<11){this.n+=dt;if(spd()>1.2||gap()<.3)this.a+=dt}if(u<14)return;const ok=this.a<2.4;grade(ok,'余震への対応',ok?'揺れが収まりました。調査を続けてください':'揺れが収まりました',ok?'ぶら下がった物が増えています。来た道も、もう一度見て進みます':'揺れているあいだは、進まずに広い所で待ちます');return true}}];
  r.w0=()=>pipe?.35:.12;
  r.tick=dt=>{if(r.done)return;r.t+=dt;if(!free&&r.t>L)return end('時間切れです');
    if((tk-=dt)<0){tk=.25;r.lnk+=(S.link(d.p.x,d.p.y,d.p.z)-r.lnk)*.5;need=dist()/.9*.17+3;r.gas=S.gas?S.gas(d.p.x,d.p.y,d.p.z):0}
    if(!pipe&&!gate&&d.p.z<22.4&&!d.land){gate=1;S.nar?say('入り口はせまい所で幅80センチほどです','つぶれた扉の枠のまん中をくぐります。入る前に、機体をまっすぐ奥へ向けてください'):say('入り口の上に注意してください','垂れた庇と看板の下では止まらず、右寄りの広い所を通り抜けます')}
    // 壁や天井への張りつき
    {const A=S.aero;if(A&&A.stk>1&&!hint&&hintN<4&&!q&&!EV.some(e=>e.on)&&r.t>hintT){hint=1;hintN++;const k=A.lid;k>.75?say('天井に張りついています','スロットルを少しずつ下げて離します。離れると浮く力が急に減るので、すぐ支えてください',true):k>.35?say('斜め上に張りついています','スロットルを少し下げ、壁と反対へ少し傾けて離れてください',true):say('壁に張りついています','壁と反対へ少し傾け、前へ進みながら離れてください',true)}else if(hint&&A.stk===0&&A.gap>.09){hint=0;hintT=r.t+15;say('離れました',pipe?'流れがいちばん弱いのは、まん中より少し下です':'壁や天井から50センチほど離れると、落ち着きます')}}
    if(free){r.lnk=max(r.lnk,40);if(!d.land)r.air+=dt;return}
    r.vid=vEnd?.22+.34*Math.sin(r.t*7)*Math.sin(r.t*3.1+1)+.1*Math.random():clamp((r.lnk-8)/14,0,1);
    if(r.gas>4){gasT+=dt;if(gasT>.4&&!gasN){gasN=1;say('ガスの検知器が反応しました','機体が火元になるおそれがあります。来たほうへ戻ってください',true)}if(r.gas>12&&gasN<2){gasN=2;P.evM+=4;add('ガスのある場所へ進んだ','要改善');say('危険です。すぐに離れてください','ガスを見つけたら進まず、場所だけを本部へ伝えます',true)}}else{if(gasN===1&&gasT>0&&r.gas<1.5){gasN=3;P.evM+=4;P.ev+=4;add('ガスを検知して離れた','良好');say('良い判断です','ガスのある場所を、本部が消防へ伝えました')}gasT=r.gas>1.5?gasT:0}
    if(d.land){if(home()<2.4&&flew>8){if(!left){left=true;r.atBase=true;const b=r.bat;P.ret=6+(b>=20?8:b>=10?4:0);if(r.n===6){add(`出発した場所に帰還、電池の残り${round(b)}%`,b>=20?'良好':'余裕不足');return end('任務完了')}add(`途中で帰還、電池の残り${round(b)}%`,b>=20?'良好':'余裕不足');swap=5;say('出発した場所に戻りました','電池を交換しています。続けるなら、そのまま待ってください')}
        if(swap>0&&(swap-=dt)<=0){r.bat=100;warned=low=0;flew=0;left=false;say('電池を交換しました','離陸して調査を続けてください')}}if(low&&!r.atBase)return end('戻れませんでした','電池を残して戻る判断が遅れました');r.av=null;return}
    flew+=dt;if(flew>3){left=false;r.atBase=false}swap=0;r.air+=dt;r.bat=max(0,r.bat-dt*(.15+.012*spd()**2+.03*max(0,d.v.y)));
    if(!warned&&r.bat<need+20){warned=1;say('戻り始める電池残量です',`残り${round(r.bat)}%。帰りに約${round(need)}%かかり、余裕を20%見ています`,true)}
    if(!low&&r.bat<5){low=1;say('電池がわずかです。機体が降りていきます','戻り始めるのが遅れました',true);add('電池不足で降下','要改善')}r.sag=low?.93:1;
    if(r.bat<=0)return X.crash('電池が切れて落下しました');
    if(r.lnk<34&&!vEnd&&!(r.lw>r.t)){r.lw=r.t+30;say('電波が弱くなっています',pipe?'曲がりと距離で弱くなります。映像が乱れたら、手前へ戻ってください':'壁や棚の陰で弱くなります。映像が乱れたら、来た道を戻ってください',true)}
    {const e=EV.find(e=>e.on);if(e){evT+=dt;if(e.tick(evT,dt)){e.on=0;ev++}}else if(r.n<6&&EV[ev]&&!q&&EV[ev].when()){EV[ev].on=1;evT=0;EV[ev].go()}}};
  r.hud=()=>{const b=$('g-bat'),k=$('g-lnk');b.textContent=free?'—':round(r.bat)+'%';b.classList.toggle('lo',!free&&r.bat<need+20);k.textContent=['×','弱','中','強'][r.lnk<10?0:r.lnk<36?1:r.lnk<65?2:3];k.classList.toggle('lo',r.lnk<36);const g=gap(),e=$('g-wind'),a=pipe?(g>2?'—':String(max(0,round((g-.115)*100)))):round(r.gas)+'%';if(e.textContent!==a)e.textContent=a;e.classList.toggle('lo',pipe?g<.2:r.gas>4);
    const v=X.view==='fpv'&&!X.replay?1-r.vid:0;$('vl').style.opacity=v;$('vl').hidden=v<.02;const t=r.atBase&&!free?'調査を終える':'発見を報告';if(r.mt!==t){r.mt=t;$('b-mk').firstChild.textContent=t}};
  r.lab=free?'飛行時間':'報告';r.val=()=>free?'':r.n+'/6'+U1;r.time=()=>free?r.t:L-r.t;r.dbg={P,get need(){return need},get q(){return q},get ev(){return ev}};return r}
