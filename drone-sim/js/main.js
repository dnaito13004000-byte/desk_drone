// 操縦・課題・画面
import {THREE,V3,D,R,cam,Q,U,clamp,lerp,sst,setQuality,resize,getScale,draw,disposeScene,shadowFocus,pause,inset} from './engine.js';
import {SC,PT,N,label} from './world.js';
import {makeDrone,makePro,makeTiny} from './props.js';
import {Sound} from './sound.js';
import {asset} from './assets.js';
import {STAGES,LEN} from './intro.js';
import {KY,ORDER,heliTx} from './kyushu.js';
import {sarScene,skyOf} from './sar.js';
import {drillRun,preflight} from './drill.js';
import './real.js';
import {siteScene,siteId,siteSky} from './site.js';
import {SITES,SITE_ORDER} from './sites.js';
import {pipeScene} from './pipe.js';
import {storeScene} from './store.js';
import {tightRun} from './tight.js';
import {makeAero} from './aero.js';
SC.sar=sarScene;{const old=SC.real;SC.real=(ms,...a)=>siteId(ms)?siteScene(ms,...a):old(ms,...a)}SC.tight=(ms,E,opt,prog)=>ms==='store'?storeScene(opt,prog):pipeScene(+ms.slice(1)/100,opt,prog);const isTight=()=>opt.mode==='tight',isReal=()=>opt.mode==='real',isSite=()=>isReal()&&!!siteId(ms),site=()=>SITES[siteId(ms)],lazy=()=>isSar()||isReal()||isTight();
const $=i=>document.getElementById(i),{PI,sin,cos,abs,min,max,hypot,atan2,exp,sqrt}=Math;
/* 画面：スマホは常に横向きで使う。縦に持っているときは画面ごと90度回す */
const coarse=matchMedia('(pointer:coarse)').matches,phone=/[?&]phone/.test(location.search)||(coarse&&min(window.screen.width,window.screen.height)<600),touchUI=phone||coarse;
let rot=false;const vw=()=>document.body.clientWidth||innerWidth,vh=()=>document.body.clientHeight||innerHeight;
const orient=()=>{rot=phone&&innerHeight>innerWidth;const c=document.documentElement.classList;c.toggle('rot',rot);c.toggle('phone',phone);c.toggle('touch',touchUI)};orient();
const loc=(x,y)=>rot?[y,-x]:[x,y]; // 指の移動量を、回した画面の向きに直す
const wrap=a=>atan2(sin(a),cos(a));
const LS={get(k,d){try{return JSON.parse(localStorage.getItem('dsim-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('dsim-'+k,JSON.stringify(v))}catch{}}};

/* ───────── 入力：送信機・ゲームパッド・キーボード ───────── */
const FN=['thr','yaw','pit','rol'],FNJ={thr:'スロットル',yaw:'ラダー（旋回）',pit:'エレベーター（前後）',rol:'エルロン（左右）'};
const opt=Object.assign({stick:'2',fm:'gps',wind:'2',sens:'1',sky:'auto',free:'0',voice:'1',snd:'0.7',q:'auto',vw:'auto',intro:'1',tfm:'angle',gate:'n',air:'0',aero:'1',city:'1',sh:'72',hitm:'real',tp:'3',ts:'0.75',pip:'1',sw:'0',lv:'1',mode:'exam',mi:{}},LS.get('opt',{}));
if(!['s','m','l'].includes(opt.ac))opt.ac='m';if(!['exam','real','tight'].includes(opt.mode))opt.mode='real'; // ドローンショー・空撮・架空地域の災害は、いまは表に出していない
const maps=LS.get('maps',{});
const keys={},touch={l:null,r:null};
let dji=null,gpErr='';
const defMap=p=>{
  const m={},m2=opt.stick==='2';
  const A=(i,s=1)=>({i,s,c:0,lo:-1,hi:1});
  if(p.mapping==='standard'){m.yaw=A(0);m.rol=A(2);m[m2?'thr':'pit']=A(1,-1);m[m2?'pit':'thr']=A(3,-1);m.bCam={b:3};m.bMark={b:0};m.bTilt={b:2};m.bTh={b:1}}
  else if(p.phys){m.rol=A(0);m.yaw=A(3);m[m2?'pit':'thr']=A(1);m[m2?'thr':'pit']=A(2);m.gim=A(4)}
  else{m.rol=A(0);m.pit=A(1);m.thr=A(2);m.yaw=A(3)}
  return m};
const pads=()=>{try{return[...(navigator.getGamepads?.()||[])].filter(p=>p&&p.connected&&p.axes.length>=2)}catch(e){gpErr=e.message;return[]}};
let lastPad=null;
function pad(){ // 使う送信機を1つ選ぶ。直結が最優先、次にスティックが動いたもの
  if(dji)return dji;
  const L=pads();if(!L.length)return null;
  for(const p of L)if(lastPad!==p.id&&p.axes.some((a,i)=>i<4&&abs(a)>.6&&abs(a)<.98))lastPad=p.id;
  return L.find(p=>p.id===lastPad)||L.slice().sort((a,b)=>b.axes.length-a.axes.length)[0]}
const mapOf=p=>maps[p.id]||defMap(p);
/* スティック以外のボタン・スイッチ・ダイヤル。機能を割り当てられる。割り当てのないものに触ると、目視と機体カメラが切り替わる */
const FX=[['bSw','目視と機体カメラの切り替え'],['bTh','赤外線の入り切り'],['bPl','赤外線の配色'],['bZm','ズーム'],['bMark','発見を報告'],['bTilt','チルト'],['bRh','自動帰還'],['bCam','視点（3つを順番に）'],['bFm','飛行モード']];
const fns=LS.get('fns',{}),trig=t=>typeof t==='number'?{b:t}:t;
const fnOf=(p,k)=>{const o=fns[p.id];return trig(o&&k in o?o[k]:mapOf(p)[k])};
const sameT=(t,e)=>!!t&&(e.b!=null?t.b===e.b:t.a===e.a&&(t.s==null||t.s===e.s));
const evN=t=>!t?'なし':t.b!=null?'ボタン'+(t.b+1):'軸'+(t.a+1)+(t.s==null?'':t.s>0?'を＋側':'を−側');
let trS=null;
function polls(p,dt){ // 触られた操作子を返す。スティックに使っている軸は除く
  if(!p){trS=null;return[]}
  const A=[...p.axes],B=p.buttons.map(b=>!!b?.pressed),m=mapOf(p);
  if(!trS||trS.id!==p.id||trS.r.length!==A.length||trS.B.length!==B.length){trS={id:p.id,live:false,r:A,B,l:A.map(()=>0),v:A};return[]}
  const q=trS,ev=[];
  if(!q.live){if(A.some((a,i)=>a!==q.v[i]||a!==0)||B.some((b,i)=>b!==q.B[i]))q.live=true;q.r=A;q.v=A;const n=B.map((b,i)=>b&&!q.B[i]?i:-1).filter(i=>i>=0);q.B=B;return A.some(a=>a!==0)?[]:n.map(b=>({b}))}
  B.forEach((b,i)=>{if(b&&!q.B[i]&&!(p.mapping==='standard'&&(i===10||i===11)))ev.push({b:i})});q.B=B;
  const st=FN.map(f=>m[f]?.i),ax=[];
  A.forEach((a,i)=>{if(st.includes(i))return;const hat=abs(q.r[i])>1.05;
    if(q.l[i]){ // 動かし終わるまで待つ
      if(abs(a-q.v[i])>.012)q.l[i]=.25;else if((q.l[i]-=dt)<=0){q.l[i]=0;if(!q.sp?.[i]||abs(a-q.c[i])<.12)q.r[i]=a;else q.l[i]=.05}
    }else if(abs(a-q.r[i])>.35){ax.push({a:i,s:Math.sign(a-q.r[i])});q.l[i]=.25;(q.sp||={})[i]=!!p.phys||hat;(q.c||={})[i]=q.r[i]}});
  q.v=A;if(ax.length<3)ev.push(...ax);
  for(const e of ev)if(e.a!=null&&!p.phys)delete e.s;
  return ev}
const readAx=(p,m)=>{if(!m)return 0;const a=p.axes[m.i]??0,r=a>=m.c?(a-m.c)/max(.2,m.hi-m.c):(a-m.c)/max(.2,m.c-m.lo),v=clamp(r*m.s,-1,1);return abs(v)<.04?0:(abs(v)-.04)/.96*Math.sign(v)};
const kst={lx:0,ly:0,rx:0,ry:0};
function sticks(dt){
  const o={thr:0,yaw:0,pit:0,rol:0,gim:0},p=pad();
  if(p){const m=mapOf(p);for(const f of FN)o[f]=readAx(p,m[f]);o.gim=readAx(p,m.gim)}
  const kq=isTight()?.36:1,k=c=>keys[c]?kq:0,tg={lx:k('KeyD')-k('KeyA'),ly:k('KeyW')-k('KeyS'),rx:k('ArrowRight')-k('ArrowLeft'),ry:k('ArrowUp')-k('ArrowDown')};
  if(touch.l)[tg.lx,tg.ly]=touch.l;if(touch.r)[tg.rx,tg.ry]=touch.r;
  let any=0;for(const a in kst){kst[a]+=clamp(tg[a]-kst[a],-5*dt,5*dt);if(abs(kst[a])<.01)kst[a]=0;any+=abs(kst[a])}
  if(any){const m2=opt.stick==='2';o.yaw=kst.lx||o.yaw;o.rol=kst.rx||o.rol;o[m2?'thr':'pit']=kst.ly||o[m2?'thr':'pit'];o[m2?'pit':'thr']=kst.ry||o[m2?'pit':'thr']}
  o.gim+=(k('KeyE')-k('KeyQ'))/kq;return globalThis.__sim?.pilot?{...o,...__sim.pilot(dt)}:o}

/* DJI送信機の直結（DUML）。スティック値の問い合わせだけを送る。公開解析プロジェクト（MIT）の仕様に基づく */
const tab=(poly)=>Array.from({length:256},(_,i)=>{let c=i;for(let n=0;n<8;n++)c=c&1?(c>>1)^poly:c>>1;return c});
const T8=tab(0x8c),T16=tab(0x8408);
const crc8=b=>b.reduce((c,x)=>T8[(x^c)&255],0x77),crc16=b=>b.reduce((c,x)=>(c>>8)^T16[(x^c)&255],0x3692);
const duml=(set,id,pl=[])=>{const n=13+pl.length,h=[0x55,n&255,(n>>8)|4];h.push(crc8(h),0x0a,0x06,0xeb,0x34,0x40,set,id,...pl);const c=crc16(h);return new Uint8Array([...h,c&255,c>>8])};
const REQ=duml(6,1);
function parser(on){let b=[];return d=>{b.push(...d);for(;;){
  const s=b.indexOf(0x55);if(s<0){b=[];return}if(s)b.splice(0,s);if(b.length<4)return;
  const n=(b[1]|b[2]<<8)&0x3ff;if(crc8(b.slice(0,3))!==b[3]||n<13){b.shift();continue}
  if(b.length<n)return;const p=b.slice(0,n),c=crc16(p.slice(0,-2));
  if((c&255)!==p[n-2]||(c>>8)!==p[n-1]){b.shift();continue}
  b.splice(0,n);if(p[9]===6&&p[10]===1&&n>=30)on(p)}}}
function djiPad(name){const d={id:'DJI直結 '+name,phys:true,axes:[0,0,0,0,0,0],buttons:[],t:performance.now()};
  d.feed=parser(p=>{const o=p.length>=38?13:12;for(let i=0;i<6;i++){const q=o+i*3;if(q+1<p.length-2){const v=p[q]|p[q+1]<<8;if(v>=300&&v<=1750)d.axes[i]=clamp((v-1024)/660,-1,1)}}d.t=performance.now();d.ok=true});return d}
const msg=t=>{$('c-msg').textContent=t};
const embedded=(()=>{try{return self.top!==self}catch{return true}})();
const noDirect='この画面の中では、ブラウザの制限で直結できません。ファイル版（drone-simulator.html）をChromeかEdgeで開いてください。';
async function linkUSB(){
  if(!navigator.usb||embedded&&!document.featurePolicy?.allowsFeature?.('usb'))return msg(noDirect);
  try{const dev=await navigator.usb.requestDevice({filters:[{vendorId:0x2ca3}]});await dev.open();
    if(!dev.configuration)await dev.selectConfiguration(1);
    let hit;for(const f of dev.configuration.interfaces)for(const a of f.alternates){const i=a.endpoints.find(e=>e.type==='bulk'&&e.direction==='in'),o=a.endpoints.find(e=>e.type==='bulk'&&e.direction==='out');if(a.interfaceClass===255&&a.interfaceSubclass!==0x42&&i&&o&&!hit)hit={f,i,o}}
    if(!hit)throw Error('スティックを読む口が見つかりません');
    await dev.claimInterface(hit.f.interfaceNumber);const p=djiPad(dev.productName||'RC 2');dji=p;msg('つながりました。スティックを動かしてください。');
    (async()=>{try{while(dji===p){const r=await dev.transferIn(hit.i.endpointNumber,16384);p.feed(new Uint8Array(r.data.buffer))}}catch{if(dji===p){dji=null;msg('RC 2との接続が切れました。')}}})();
    (async()=>{try{while(dji===p){await dev.transferOut(hit.o.endpointNumber,REQ);await new Promise(r=>setTimeout(r,12))}}catch{if(dji===p)dji=null}})();
  }catch(e){msg(e.name==='NotFoundError'?'送信機が選ばれませんでした。':'つなげませんでした：'+e.message+'　WindowsではWinUSBドライバーが必要です。')}}
async function linkSerial(){
  if(!navigator.serial||embedded&&!document.featurePolicy?.allowsFeature?.('serial'))return msg(noDirect);
  try{const port=await navigator.serial.requestPort();await port.open({baudRate:115200});const p=djiPad('RC-N1');dji=p;msg('つながりました。スティックを動かしてください。');
    const w=port.writable.getWriter(),r=port.readable.getReader();await w.write(duml(6,0x24,[1]));
    (async()=>{try{for(;;){const{value,done}=await r.read();if(done)break;p.feed(value)}}catch{}if(dji===p){dji=null;msg('RC-N1との接続が切れました。')}})();
    (async()=>{try{while(dji===p){await w.write(REQ);await new Promise(r=>setTimeout(r,20))}}catch{if(dji===p)dji=null}})();
  }catch(e){msg(e.name==='NotFoundError'?'ポートが選ばれませんでした。':'つなげませんでした：'+e.message)}}

/* 割り当てウィザード */
let wz=null;
const WS=[['rest','スティックから手を離してください','バネのないスロットルは中央に合わせて、「次へ」を押します。'],
 ['thr','上昇の操作をしてください','スロットルを上いっぱいに倒して、戻します。'],['yaw','右旋回の操作をしてください','ラダーを右いっぱいに倒して、戻します。'],
 ['pit','前進の操作をしてください','エレベーターを前いっぱいに倒して、戻します。'],['rol','右移動の操作をしてください','エルロンを右いっぱいに倒して、戻します。'],
 ['range','両方のスティックを端までぐるぐる回してください','十分に回したら「次へ」を押します。'],
 ['gim','カメラの上下に使うダイヤルを回してください','なければ飛ばせます。']];
function wizShow(){const s=WS[wz.n];$('w1').textContent=s[1];$('w2').textContent=s[2];$('w-next').hidden=!(s[0]==='rest'||s[0]==='range');$('w-skip').hidden=wz.n<6}
function wizNext(){wz.n++;wz.hold=0;wz.wait=true;if(wz.n>=WS.length){maps[wz.id]=wz.m;LS.set('maps',maps);wz=null;$('wiz').hidden=true;msg('割り当てを保存しました。次からも同じ設定で使えます。')}else wizShow()}
function wizTick(p,dt){
  if(!p||p.id!==wz.id)return;const s=WS[wz.n][0],m=wz.m,ax=p.axes;
  if(s==='rest')return;
  if(s==='range'){for(const f of FN){const a=ax[m[f].i];m[f].lo=min(m[f].lo,a);m[f].hi=max(m[f].hi,a)}return}
  const used=[...FN,'gim'].map(f=>m[f]?.i);
  if(wz.wait){if(ax.every((a,i)=>abs(a-wz.rest[i])<.3||s==='gim'||wz.last!==i))wz.wait=false;return}
  let b=-1,v=.5;ax.forEach((a,i)=>{const d=abs(a-wz.rest[i]);if(!used.includes(i)&&d>v){v=d;b=i}});
  if(b<0||b!==wz.b){wz.b=b;wz.hold=0;return}
  if((wz.hold+=dt)>.3){m[s]={i:b,s:Math.sign(ax[b]-wz.rest[b]),c:wz.rest[b],lo:wz.rest[b]-.4,hi:wz.rest[b]+.4};wz.last=b;wizNext()}}

const go=(p,hd='dir',alt)=>({k:'go',p,hd,alt});
const EX={
 s2:{cls:2,fm:'gps',alt:3.5,limit:480,zone:'sq',pilot:8.5,steps:[{k:'up'},{k:'hov'},go('A',null),go('B'),go('C'),go('D'),go('E'),go('A'),go('H',null),{k:'land'}]},
 e2:{cls:2,fm:'gps',alt:1.5,limit:480,zone:'f8',pilot:6.5,steps:[{k:'up'},{k:'hov'},{k:'f8',laps:2},{k:'land'}]},
 i2:{cls:2,fm:'atti',alt:3.5,limit:360,zone:'ln',pilot:8.5,steps:[{k:'up'},{k:'hov'},go('A','fwd'),go('B','fwd'),go('E','fwd'),go('B','fwd'),go('E','fwd'),{k:'land',em:1}],em:1},
 s1:{cls:1,fm:'atti',alt:1.5,limit:360,zone:'sq',pilot:8.5,steps:[{k:'up'},{k:'hov'},go('A',null),go('B'),go('C','dir',3.5),go('D','dir',3.5),go('E','dir',1.5),go('A'),go('H',null),{k:'land'}]},
 p1:{cls:1,fm:'atti',alt:3.5,limit:180,zone:'pr',pilot:6.5,steps:[{k:'up'},{k:'hov'},{k:'pir'},{k:'land'}]},
 e1:{cls:1,fm:'atti',alt:1.5,limit:300,zone:'f8',pilot:6.5,steps:[{k:'up'},{k:'hov'},{k:'f8',laps:9,em:1},{k:'stop'},go('H','free'),{k:'land'}]}};
/* ───────── 機体 ───────── */
const d={p:new V3(),v:new V3(),q:new THREE.Quaternion(),yaw:0,land:true,crash:false,gim:-10,fa:25,gt:null,lock:null,ly:null};
const wind=new V3();let fm='gps',S=null,run=null,ms='s2',view='pilot',thermal=false,T0=0,simT=0,rec=[],recT=0,replay=null,flying=false;
const eul=new THREE.Euler(),tq=new THREE.Quaternion(),up=new V3(),tmp=new V3(),fw=new V3();
let sayT=0;
const yomi=t=>t.replace(/要救助者(?=\d)/g,'ヨウキュウジョシャ、').replace(/要救助者/g,'ヨウキュウジョシャ');
const say=(a,b='',warn=false,v=true)=>{$('say1').textContent=a;$('say2').textContent=b;$('say').className=warn?'warn':'';$('say').hidden=!a;clearTimeout(sayT);if(a&&phone&&(opt.mode==='sar'||opt.mode==='real'||opt.mode==='show'||ms==='free'))sayT=setTimeout(()=>{$('say').hidden=true},6000);if(v&&a&&opt.voice==='1'&&flying)try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(yomi(a));u.lang='ja-JP';u.rate=1.1;speechSynthesis.speak(u)}catch{}};
const LG=()=>S.leg??.12;
function resetDrone(){const[x,,z]=S.start;d.p.set(x,S.ground(x,z)+LG(),z);d.v.set(0,0,0);d.yaw=S.yaw;d.q.setFromEuler(eul.set(0,d.yaw,0,'YXZ'));d.land=true;d.crash=false;d.lock=null;d.ly=null;d.crT=0;d.gim=S.near?0:-10;d.gt=null;d.imp=0;if(S.near){if(!d.tf){d.f0=d.fa;d.tf=1}d.fa=0}else if(d.tf){d.fa=d.f0;d.tf=0}S.aero?.reset(d)}
function crash(why){if(d.crash)return;d.crash=true;d.why=why;run?.crash?.(why)}
const ex0=(v,e=.45)=>v*(1-e)+v*v*v*e;
/* 指で操作するときの控えめな倍率。撮影では特にゆっくり動かす */
const TS=[['0.28','とてもおだやか'],['0.45','おだやか'],['0.75','ふつう'],['1.1','きびきび']];let LENS=1;
const film=()=>opt.mode==='air'||opt.mode==='show';
const tk=()=>!touchUI||pad()||S.ex?1:film()?+opt.ts*(ms==='dive'?1.25:1):min(1,+opt.ts*1.6);
const sm={thr:0,yaw:0,pit:0,rol:0,gim:0};
function soften(s,dt){if(!film()||fm==='acro')return s;const k=1-exp(-dt/(touchUI&&!pad()?.3:.14));for(const a in sm){sm[a]+=((s[a]||0)-sm[a])*k;if(abs(sm[a])<.004)sm[a]=0}return{...s,...sm}}
// ゆれの設定。0は画面のゆれを抑える（風で流される力は残す）
const calm=()=>opt.sw!=='1';const pp=new V3(),pq=new THREE.Quaternion();
// 姿勢が機体に固定されたカメラで飛ぶモード（アクロと、狭い場所のアングル）
const man=()=>fm==='acro'||fm==='angle';
/* 狭い場所：4つのプロペラと空気の流れで動く（aero.js） */
const HK={touch:v=>{run?.touch?.(v);if(v>.35)Sound.tap?.(min(1,v/2))},crash:w=>crash(w)};
// 墜落したあと：壁の内側で転がり、床か水面で止まる
function tightFall(dt){d.crT=(d.crT||0)+dt;const w=S.water(d.p.x,d.p.z),fl=w?S.wyAt(d.p.x,d.p.z)+.012:S.ground(d.p.x,d.p.z)+.05;d.v.y-=9.8*dt;d.v.multiplyScalar(exp(-dt*(d.p.y<fl+.02?6:.6)));d.p.addScaledVector(d.v,dt);const N=S.near(d.p.x,d.p.y,d.p.z);if(N<.1){const E=.02;tmp.set(S.near(d.p.x+E,d.p.y,d.p.z)-S.near(d.p.x-E,d.p.y,d.p.z),S.near(d.p.x,d.p.y+E,d.p.z)-S.near(d.p.x,d.p.y-E,d.p.z),S.near(d.p.x,d.p.y,d.p.z+E)-S.near(d.p.x,d.p.y,d.p.z-E));if(tmp.lengthSq()>1e-9){tmp.normalize();d.p.addScaledVector(tmp,(.1-N)*.5);const v=d.v.dot(tmp);if(v<0)d.v.addScaledVector(tmp,-1.3*v)}}
  const o=S.aero.om;if(d.p.y<fl){d.p.y=fl;d.v.y=abs(d.v.y)>.6?-.25*d.v.y:0;o.multiplyScalar(exp(-dt*9))}else o.multiplyScalar(exp(-dt*.8));const a=min(o.length(),9);if(a>.01)d.q.multiply(tq.setFromAxisAngle(tmp.copy(o).normalize(),a*dt)).normalize()}
function tight(dt,s){simT+=0;if(d.land){d.v.set(0,0,0);S.aero.om.set(0,0,0);d.p.y=S.ground(d.p.x,d.p.z)+LG();d.q.slerp(tq.setFromEuler(eul.set(0,d.yaw,0,'YXZ')),min(1,dt*8));S.aero.yaw=d.yaw;if(s.thr>.06)d.land=false;else{for(let i=0;i<4;i++)S.aero.T[i]=.5;return}}
  d.sag=run?.sag||1;S.aero.step(dt,d,s,fm==='acro'?'acro':'angle',{sens:+opt.sens,aero:+opt.aero},HK);const lim=S.lim||330;d.p.x=clamp(d.p.x,-lim,lim);d.p.z=clamp(d.p.z,-lim,lim);if(d.p.y>S.ceil){d.p.y=S.ceil;d.v.y=min(0,d.v.y)}}
function step(dt,s){pp.copy(d.p);pq.copy(d.q);if(S.aero)return d.crash?tightFall(dt):tight(dt,s);const K=tk(),ex=v=>ex0(v,K<1?.68:.45);
  const w0=run?.w0?run.w0():S.near?0:+opt.wind,g=calm()?1+.3*sin(simT*.35):1+.35*sin(simT*.7)+.25*sin(simT*1.9+1),a=.6+.35*sin(simT*.11);wind.set(cos(a)*w0*g,0,sin(a)*w0*g);if(w0&&S.ex)wind.multiplyScalar(.45);
  const gy=S.ground(d.p.x,d.p.z),wet=S.water(d.p.x,d.p.z),sens=+opt.sens;
  if(d.crash){d.v.y-=9.8*dt;d.v.multiplyScalar(1-dt);d.p.addScaledVector(d.v,dt);if(d.p.y<gy+.08){d.p.y=gy+.08;d.v.multiplyScalar(0)}else d.q.multiply(tq.setFromEuler(eul.set(4*dt,2*dt,5*dt)));return}
  if(d.land){d.p.y=gy+LG();d.q.slerp(tq.setFromEuler(eul.set(0,d.yaw,0,'YXZ')),min(1,dt*8));d.v.set(0,0,0);if(s.thr>.15){d.land=false;d.v.y=.4;d.ly=null}else return}
  if(fm==='acro'){
    const r=sens*400*D*dt*(K<1?max(.4,K):1);d.q.multiply(tq.setFromEuler(eul.set(-ex(s.pit)*r,-ex(s.yaw)*r*.8,-ex(s.rol)*r,'YXZ'))).normalize();
    up.set(0,1,0).applyQuaternion(d.q);const th=9.81*(s.thr<0?s.thr+1:1+s.thr*2.1);
    d.load=th/9.81;d.v.addScaledVector(up,th*dt);d.v.y-=9.81*dt;tmp.copy(d.v).sub(wind);d.v.addScaledVector(tmp,-min(.9,(.18+.012*tmp.length())*dt));
    fw.set(0,0,-1).applyQuaternion(d.q);if(hypot(fw.x,fw.z)>.2)d.yaw=atan2(-fw.x,-fw.z)
  }else{
    d.yaw-=ex(s.yaw)*(S.ex?70:film()?80:acf().yaw)*min(1.3,sens)*(K<1?K*.85:1)*LENS*D*dt;
    const f=[-sin(d.yaw),-cos(d.yaw)],r=[cos(d.yaw),-sin(d.yaw)],P=ex(s.pit),Q=ex(s.rol);let pa,ra;
    if(fm==='gps'){const A=acf(),V=(A.v&&S.site?A.v:S.maxV)*sens*K;let tx=(f[0]*P+r[0]*Q)*V,tz=(f[1]*P+r[1]*Q)*V;
      if(!P&&!Q&&hypot(d.v.x,d.v.z)<.6){d.lock??=[d.p.x,d.p.z];tx+=clamp(d.lock[0]-d.p.x,-1,1)*1.2;tz+=clamp(d.lock[1]-d.p.z,-1,1)*1.2}else d.lock=null;
      if(run?.av){tx=run.av[0];tz=run.av[2];d.lock=null}
      const ax=(tx-d.v.x)*A.acc+A.dg*(d.v.x-wind.x),az=(tz-d.v.z)*A.acc+A.dg*(d.v.z-wind.z),m=.62;
      pa=clamp(Math.atan((ax*f[0]+az*f[1])/9.81),-m,m);ra=clamp(Math.atan((ax*r[0]+az*r[1])/9.81),-m,m)}
    else{const m=(S.ex?11:27)*D*min(1.3,sens)*(K<1?max(.35,K):1);pa=P*m;ra=Q*m;d.lock=null}
    const gu=calm()?0:(S.ex?.25:acf().gu)*min(1,w0/6);pa+=gu*.035*(sin(simT*3.1)+sin(simT*7.3+1)*.6);ra+=gu*.035*(sin(simT*2.7+2)+sin(simT*6.1)*.6);d.q.slerp(tq.setFromEuler(eul.set(-pa,d.yaw,-ra,'YXZ')),1-exp(-(S.ex?9:acf().lag)*dt));up.set(0,1,0).applyQuaternion(d.q);
    let vy=(K<1?max(.4,K):1)*ex0(s.thr,.3)*(s.thr>0?(S.ex?2.2:acf().up):(S.ex?1.6:acf().dn))*sens;if(!s.thr&&abs(d.v.y)<.4){d.ly??=d.p.y;vy=clamp((d.ly-d.p.y)*1.5,-1,1)}else d.ly=null;
    if(run?.av){vy=run.av[1];d.ly=null}if(d.p.y-gy<1.2&&vy<-.55&&!wet)vy=-.55;
    const ay=clamp((vy-d.v.y)*4,-7,8)+(d.p.y-gy<.7&&!wet&&!calm()?sin(simT*9)*.25*(1-(d.p.y-gy)/.7):0);d.load=1+ay/14+hypot(pa,ra)*.7;d.v.y+=ay*dt;const k=9.81/max(.4,up.y);
    const dg=acf().dg;d.v.x+=(up.x*k-dg*(d.v.x-wind.x))*dt;d.v.z+=(up.z*k-dg*(d.v.z-wind.z))*dt}
  d.p.addScaledVector(d.v,dt);
  const lim=S.lim||330;if(abs(d.p.x)>lim||abs(d.p.z)>lim){d.p.x=clamp(d.p.x,-lim,lim);d.p.z=clamp(d.p.z,-lim,lim)}{const cl=S.ceil||200;if(d.p.y>gy+cl)d.p.y=gy+cl}
  const g2=S.ground(d.p.x,d.p.z),sea=wet?(S.wyAt?S.wyAt(d.p.x,d.p.z):S.wy??-.6):-1e9;
  if(d.p.y<=max(g2+LG(),sea)){up.set(0,1,0).applyQuaternion(d.q);d.imp=-d.v.y;
    if(wet)crash('着水しました');else if(d.v.y<-2.6||up.y<.7||hypot(d.v.x,d.v.z)>4)crash('地面に衝突しました');else{d.land=true;d.p.y=g2+LG();if(s.thr>.1)d.land=false}}
  for(const c of S.col){if(d.p.y<c.a||d.p.y>c.b+.15)continue;const x=d.p.x-c.x,z=d.p.z-c.z;const hit=c.r?hypot(x,z)<c.r+.2:abs(x)<c.w+.1&&abs(z)<c.d+.1;if(!hit)continue;
    if(d.v.length()>2.2){crash('障害物に衝突しました');break}
    if(d.v.y<=.05&&d.p.y>c.b-.25){d.p.y=c.b+.16;d.v.y=max(0,d.v.y);d.ly=null;break}
    const l=hypot(x,z)||1;d.p.x+=x/l*.05;d.p.z+=z/l*.05;d.v.multiplyScalar(-.2);d.lock=null}}

let rid=0;const later=(f,t)=>{const r=rid;setTimeout(()=>rid===r&&f(),t)};
/* ───────── 課題の進行 ───────── */
const hAng=()=>[-sin(d.yaw),-cos(d.yaw)];
const camDir=o=>{if(man())return o.set(0,sin(d.fa*D),-cos(d.fa*D)).applyQuaternion(d.q);const g=d.gim*D;return o.set(-sin(d.yaw)*cos(g),sin(g),-cos(d.yaw)*cos(g))};
function examRun(){
  const E=S.ex,r={t:0,score:100,log:[],i:-1,st:0,go:false};
  const ded=(n,w)=>{r.score-=n;r.log.push([r.t,w,-n]);say(w,`${n}点減点`,true)};
  const fail=w=>{if(!r.done){r.log.push([r.t,w,'不合格']);r.fail=w;end()}};
  const end=()=>{r.done=true;const ps=E.cls===1?80:70,ok=!r.fail&&r.score>=ps;later(()=>result(missionName(),r.fail?'不合格':r.score+'点',r.fail?r.fail+'のため、ここで終了です。':ok?`合格ラインの${ps}点以上です。`:`合格ラインは${ps}点です。もう一度やってみましょう。`,r.log),900)};
  const once=(k,n,w,cd=5)=>{r[k]??=-99;if(r.t-r[k]>cd){r[k]=r.t;ded(n,w)}};
  let alt=E.alt,cur,dirR=Math.random()<.5?1:-1,emAt=0;
  const next=()=>{r.i++;r.st=r.t;cur=E.steps[r.i];r.hold=0;r.hb=0;r.hd=false;r.sp=d.p.clone();S.tg.position.y=-9;S.tl.position.y=-9;if(!cur)return end();
    const c=cur;if(c.alt){r.climb=c.alt!==alt;alt=c.alt}else r.climb=false;
    if(c.k==='up')say(`離陸して、高度${alt}メートルまで上昇してください`,'機首は前に向けたまま上がります');
    if(c.k==='hov')say('5秒間ホバリングしてください','離着陸地点の円の中を保ちます');
    if(c.k==='go'){const h=c.p==='H';say(c.hd==='dir'?`機首を${c.p}に向けて、${c.p}へ移動してください`:`${h?'離着陸地点の上空':c.p}へ移動してください`,(c.hd==='fwd'?'機首は前に向けたまま横へ動きます':c.hd===null?'この区間の機首の向きは採点しません':'')+(r.climb?`　高度を${alt}メートルに変えながら進みます`:''));if(E.em&&r.i===5)emAt=r.t+2.5+Math.random()*5}
    if(c.k==='f8'){say(c.em?'8の字飛行を始めてください':`8の字飛行を${c.laps}周してください`,'右の円を時計回りから始め、機首は進行方向に向けます');r.c=1;r.sw=0;r.half=0;r.ph=null;if(c.em)emAt=1e9}
    if(c.k==='stop')say('緊急事態発生。その場でホバリングしてください','指示があるまで動かないでください',true);
    if(c.k==='pir'){say(`${dirR>0?'右':'左'}回りに、約20秒で一回転してください`,'16秒未満と26秒以上は減点です');r.ay=0;r.py=d.yaw;r.t1=null}
    if(c.k==='land')say(c.em?'緊急着陸してください':'着陸してください',c.em?'最短の経路でHの着陸地点に降ります':'円の中に静かに降ろします',!!c.em)};
  const mark=(x,z,y)=>{S.tg.position.set(x,y,z);S.tl.position.set(x,y/2,z);S.tl.scale.y=y;S.tl.visible=hypot(d.p.x-x,d.p.z-z)>.8};
  const zone=()=>{const x=d.p.x,z=d.p.z,X=abs(x),Z=abs(z);let bad,out;
    if(E.zone==='sq'){out=X>9||Z>5;bad=X>8||Z>4||X<5&&Z<1}
    if(E.zone==='ln'){const q=abs(z-2.5);out=X>9||q>2.5;bad=X>8||q>1.5}
    if(E.zone==='f8'){out=X>7.5||Z>5;bad=X>6.5||Z>4||hypot(X-2.5,z)<1}
    if(E.zone==='pr'){const q=hypot(x,z);out=q>2.5;bad=q>1.5}return[bad,out]};
  r.crash=w=>fail(w);
  r.tick=dt=>{
    if(r.done)return;if(r.i<0){if(!r.go){r.go=true;later(next,600);r.i=-1}if(r.i<0)return}
    r.t+=dt;const h=d.p.y-.12,sp=hypot(d.v.x,d.v.z),R0=hypot(d.p.x,d.p.z),c=cur;if(!c)return;
    if(r.t>E.limit)return fail('制限時間の超過');if(sp>=5)return fail('秒速5メートル以上の危険な速度');
    r.za=(c.k==='go'&&c.hd!==null&&!(c.hd==='free')&&!(E.zone==='ln'&&c.p==='A'))||c.k==='f8'||c.k==='pir';
    const[bad,out]=zone();const fz=r.za||c.k==='go'&&c.hd==='free';if(fz&&out)return fail('不合格区画への進入');
    if(r.za&&bad){if(!r.in){r.in=r.t;if(!r.first){r.first=1;say('減点区画です。戻ってください','2秒以内に戻れば、最初の1回は減点されません',true)}else{r.in=1e9;ded(5,'飛行経路からの逸脱')}}else if(r.in<1e8&&r.t-r.in>2){r.in=1e9;ded(5,'飛行経路からの逸脱')}}else r.in=0;
    if(d.land&&c.k!=='up'&&c.k!=='land')once('ld',5,'指示のない着陸',8);
    if(c.k!=='up'&&c.k!=='land'&&!r.climb){if(abs(h-alt)>1){r.ab=(r.ab||0)+dt;if(r.ab>2){r.ab=-6;ded(5,`指示と違う高度（指示は${alt}メートル）`)}}else r.ab=0}
    const ac=r.pv?hypot(d.v.x-r.pv[0],d.v.z-r.pv[1])/dt:0;r.pv=[d.v.x,d.v.z];r.ja=(r.ja||0)*.9+ac*.1;if(r.ja>3.2)once('jk',1,'急な加減速',6);
    const F=hAng();
    if(c.k==='up'){mark(0,0,alt);if(!d.land&&abs(h-alt)<.4&&abs(d.v.y)<.4){r.hold+=dt;if(r.hold>.4)next()}else r.hold=0}
    else if(c.k==='hov'){mark(0,0,alt);r.hold+=dt;if(R0>1)once('hv',5,'ホバリング位置のずれ',4);if(r.hold>=5)next();else $('say2').textContent=`離着陸地点の円の中を保ちます　残り${Math.ceil(5-r.hold)}秒`}
    else if(c.k==='go'){const[tx,tz]=PT[c.p],dx=tx-d.p.x,dz=tz-d.p.z,l=hypot(dx,dz);mark(tx,tz,alt);
      if(c.hd==='dir'||c.hd==='fwd'){const s0=PT[E.steps[r.i-1].p||'H'],m=c.hd==='fwd'?[0,-1]:[tx-s0[0],tz-s0[1]],ml=hypot(...m)||1,dot=(F[0]*m[0]+F[1]*m[1])/ml;if(hypot(d.p.x-r.sp.x,d.p.z-r.sp.z)>1&&dot<.88){r.hb+=dt;if(r.hb>1.2&&!r.hd){r.hd=true;ded(1,'機首の向きの不良')}}else r.hb=0}
      if(l<.7&&sp<.6&&abs(h-alt)<.6){r.hold+=dt;if(r.hold>.7)next()}else r.hold=0;
      if(emAt&&r.t>emAt&&E.em){r.i=E.steps.length-2;emAt=0;next()}}
    else if(c.k==='f8'){const cx=2.5*r.c,ph=atan2(d.p.z,d.p.x-cx);if(r.ph!=null)r.sw+=wrap(ph-r.ph);r.ph=ph;const a=(r.c>0?PI:0)+(r.sw+r.c*.6);mark(cx+cos(a)*2.5,sin(a)*2.5,alt);
      if(r.sw*r.c<-1.1){r.sw=0;ded(5,'指示と違う方向への飛行')}
      if(sp>.5){const dt0=(F[0]*d.v.x+F[1]*d.v.z)/sp;if(dt0<.72){r.hb+=dt;if(r.hb>1.5){r.hb=0;once('h8',1,'機首の向きの不良',6)}}else r.hb=0}
      if(r.sw*r.c>5.1&&R0<1.3){r.c*=-1;r.sw=0;r.ph=null;r.half++;if(!(r.half%2)&&!c.em)$('say2').textContent=`${r.half/2}周できました`;if(c.em&&r.half===2)emAt=r.t+2+Math.random()*7;if(r.half>=c.laps*2)next()}
      if(c.em&&r.t>emAt)next()}
    else if(c.k==='stop'){r.hold+=dt;r.q??=d.p.clone();if(r.hold>1.5&&hypot(d.p.x-r.q.x,d.p.z-r.q.z)>2)once('st',5,'指示前の移動',9);if(r.hold>4){next();say('緊急着陸。最短の経路で着陸地点へ移動してください','高度を保ったまま移動します',true)}}
    else if(c.k==='pir'){mark(0,0,alt);r.ay+=wrap(d.yaw-r.py);r.py=d.yaw;const g=-r.ay*dirR;if(g>.08&&r.t1==null)r.t1=r.t;if(g<-.6){r.ay=0;ded(5,'指示と違う方向への回転')}
      if(r.t1!=null)$('say2').textContent=`${Math.round(clamp(g,0,7)/D)}度　${(r.t-r.t1).toFixed(0)}秒`;
      if(g>=2*PI-.06){const q=r.t-r.t1;if(q<16||q>=26)ded(5,`一回転に${q.toFixed(0)}秒（目安は20秒）`);else r.log.push([r.t,`一回転 ${q.toFixed(1)}秒`,'良好']);next()}}
    else if(c.k==='land'){mark(0,0,.05);if(d.land){if(R0>1)ded(5,'着陸位置のずれ');if(d.imp>1.1)ded(5,'着陸が強すぎ');next()}}};
  r.lab='残り点数';r.val=()=>r.score;r.sub=()=>r.i<0?'':`手順 ${min(r.i+1,E.steps.length)}/${E.steps.length}`;r.time=()=>E.limit-r.t;return r}

let shake=0,lampS=null;
function sarRun(free){const r={t:0,log:[],n:0,bad:0,marks:[]},L=720;let hs=0,ht=0;const V=S.V,pt=!!V.pts,U1=pt?'か所':'人',G=S.goal,agl=()=>d.p.y-S.ground(d.p.x,d.p.z);
  later(()=>run===r&&say(free?'自由に飛んでください':pt?'機体で6か所を観測してください':'要救助者6人を探してください',pt&&!free?'場所は右上の地図の白い丸です。画面の中央に入れて報告します。操縦者は警戒区域に入りません':touchUI?'見つけたら画面の中央に入れて「発見を報告」を押します。画面を上下になぞるとカメラが動きます':'見つけたら画面の中央に入れて、スペースキーか割り当てたボタンで報告します。Tで赤外線カメラ'),500);
  const end=t=>{if(r.done)return;r.done=true;const s=clamp(Math.round(r.n/6*80+(r.n===6?20*(1-r.t/L):0)-r.bad*5-(r.hel?10:0)),0,100);later(()=>result(t,free?r.n+U1:s+'点',`6${U1}中${r.n}${U1}を${pt?'観測':'発見'}、誤報は${r.bad}件です。`,[...r.log,...(free?[]:G.filter(p=>!p.f).map(p=>[r.t,(pt?'未観測：':'未発見：')+p.at,'']))]),1200)};
  r.crash=w=>end(w);
  r.mark=()=>{if(r.done)return;const o=cam.position,f=camDir(new V3());let best=null,ba=pt?14:9,kind='';for(const[k,a]of[['p',G],['d',S.deer]])for(const q of a){tmp.copy(q.p).y+=1;tmp.sub(d.p);const l=tmp.length(),an=tmp.angleTo(f)/D;if(an<(pt?12:max(4,9-l*.08))&&an<ba&&l<(q.far?q.far*1.7:130)){ba=an;best=q;best.l=l;kind=k}}
    if(best&&best.l>(best.far||50))return say('遠すぎて確認できません',`${best.far||50}メートル以内まで近づいてください`);
    if(!best){r.bad++;r.log.push([r.t,'何もない場所を報告','誤報']);return say(pt?'観測地点ではありません':'要救助者は確認できません','誤報として記録しました',true)}
    if(kind==='d'){r.bad++;r.log.push([r.t,'野生のシカを報告','誤報']);return say('シカでした','赤外線だけで判断せず、通常カメラでも確認します',true)}
    if(best.f)return say(pt?'ここは報告済みです':'この人は報告済みです');best.f=true;r.n++;r.marks.push([best.p.x,best.p.z]);r.log.push([r.t,best.at+(pt?'を観測':'で発見'),pt?'観測':'発見']);const s=label('✓','#1c7a4c');s.position.copy(best.p).y+=3.4;s.scale.setScalar(pt?clamp(best.l*.05,2,9):1.6);if(pt)s.position.y+=best.far*.08;S.scene.add(s);S.tmpObj.push(s);
    say(pt?`${best.at}を観測しました`:`${best.at}で要救助者を発見`,`本部へ位置を伝えました。残り${6-r.n}${U1}`);if(r.n===6)end(pt?'すべて観測しました':'全員を発見しました')};
  r.tick=dt=>{if(r.done)return;r.t+=dt;if(!free&&r.t>L)end('時間切れです');
    if(free)return;const ev=V.event;if(!hs&&r.t>75){hs=1;ht=r.t;if(ev==='flow'){say('火砕流が発生。川筋から離れてください','20秒以内に、谷の中心から70メートル以上離れるか、高度120メートル以上へ上がります',true)}else if(ev==='after'){say(V.city?'強い余震です。建物から離れてください':'強い余震です。建物と斜面から離れてください','20秒以内に、地面から15メートル以上の高さへ上がります',true);shake=1}else{S.heli.visible=true;say(...heliTx,true)}}
    if(!hs)return;const u=r.t-ht,miss=(w,a,c)=>{hs=2;r.hel=1;r.log.push([r.t,w,'−10']);say(a,c,true)},ok=(w,a)=>{if(hs===1)r.log.push([r.t,w,'良好']);hs=3;say(a)};
    if(ev==='flow'){const f=lerp(V.F[0],V.F[1],clamp(u/22,0,1));if(u<34)S.intro.puff(u<22?f:null,dt);else if(hs<4&&u>36){S.intro.puffOff();hs=max(hs,3)}if(u>6&&u<26&&hs<2&&abs(d.p.x-V.riv(d.p.z))<70&&d.p.z<0&&agl()<120&&abs(-d.p.z-f)<90)miss('火砕流の通り道に残っていた','危険です。すぐ谷から離れてください','熱と灰で機体を失うおそれがあります');if(u>30&&hs<3)ok('火砕流の通り道から離れた','火砕流が収まりました。観測を再開してください')}
    else if(ev==='after'){shake=u<9?(1-u/9)*(.6+.4*sin(u*9)):0;if(u>20&&hs<2&&agl()<13&&!d.land)miss('余震のあいだ低く飛んでいた','高度を上げてください','建物が崩れると巻き込まれます');if(u>24&&hs<3)ok('余震に合わせて高度を取った','揺れが収まりました。捜索を再開してください')}
    else{S.heli.position.set(lerp(-60,40,u/45),75+max(0,S.ground(0,0)),lerp(320,-320,u/45));if(u>20&&u<34&&agl()>30&&hs<2)miss('有人ヘリの退避が遅れた','退避が遅れています。すぐ高度を下げてください','有人機の優先は絶対です');if(u>36&&hs<3)ok('有人ヘリに進路を譲った','ヘリが通過しました。捜索を再開してください');if(u>50)S.heli.visible=false}};
  r.lab=pt?'観測':'発見';r.val=()=>r.n+'/6'+U1;r.time=()=>free?r.t:L-r.t;return r}

/* 夜景との重なり：カメラから見て、各機の後ろに何があるかを数える */
const sk0=new Float32Array(720);
function overlap(c,cat){sk0.fill(-9);for(const[x,z,w,dp,h]of S.bl){const dx=x-c.x,dz=z-c.z,l=hypot(dx,dz),a=atan2(dx,-dz),e=atan2(h*S.cy-c.y,max(1,l-dp/2)),hf=Math.atan(w*.55/l),n0=Math.floor((a-hf)/(2*PI)*720),n1=Math.ceil((a+hf)/(2*PI)*720);for(let n=n0;n<n1;n++){const i=((n%720)+720)%720;if(e>sk0[i])sk0[i]=e}}
  const o=[0,0,0];let t=0;for(let i=0;i<N;i++){if(S.st[i].dead)continue;const x=S.pos[i*3]-c.x,y=S.pos[i*3+1]-c.y,z=S.pos[i*3+2]-c.z,l=hypot(x,z),a=atan2(x,-z),e=atan2(y,l),b=((Math.floor(a/(2*PI)*720)%720)+720)%720,sh=atan2(-c.y,490/max(.2,cos(a))),k=cos(a)<.2?0:e>max(sk0[b],sh)?0:e>sh?1:2;o[k]++;t++;if(cat)cat[i]=k}return o.map(v=>v/max(1,t))}
const HS=[10,30,50,70,90,110,130];let ovT=0,ovOn=true;const cat=new Uint8Array(N),SPOT=[['低く見上げる',()=>[0,12,58]],['正面',()=>[0,S.H,50]],['見下ろす',()=>[0,S.H+62,42]],['横から',()=>[128,S.H,-52]]];let spotI=1;
function goSpot(i){spotI=i;const p=SPOT[i][1]();d.p.set(...p);d.v.set(0,0,0);d.land=false;d.lock=d.ly=null;const x=0-p[0],z=-70-p[2];d.yaw=atan2(-x,-z);d.gim=clamp(atan2(S.H-p[1],hypot(x,z))/D,-90,20);d.q.setFromEuler(eul.set(0,d.yaw,0,'YXZ'));snap=true;ovT=0;for(const a in sm)sm[a]=0}
function ovHud(dt){cam.updateMatrixWorld();if((ovT-=dt)<=0){ovT=.25;const o=overlap(cam.position,cat),c=new V3(),L=HS.map(h=>[h,overlap(c.set(cam.position.x,h,cam.position.z))[1]]),lo=min(...L.map(q=>q[1])),b=L.filter(q=>q[1]<lo+.01).sort((p,q)=>abs(p[0]-cam.position.y)-abs(q[0]-cam.position.y))[0],P=v=>Math.round(v*100);
  $('ov-n').innerHTML=['夜空','街明かり','水面'].map((n,i)=>`<span class="k${i}">${n}<b>${P(o[i])}%</b></span>`).join('');$('ov-b').innerHTML=o.map((v,i)=>`<i class="k${i}" style="width:${v*100}%"></i>`).join('');
  $('ov-h').innerHTML=L.map(([h,v])=>`<div class="${h===b[0]?'best':''}"><span>${h}m</span><u><i style="width:${v*100}%"></i></u><span>${P(v)}%</span></div>`).join('');txt('ov-t',o[1]<.02?'今の高さなら、街明かりとほぼ重なりません':b[1]<.02?`高さ${b[0]}mあたりなら、街明かりとほぼ重なりません`:`この場所で重なりが少ないのは高さ${b[0]}mあたり`)}
  const cv=$('ovc'),W=vw(),H=vh(),x=cv.getContext('2d'),c=tmp;if(cv.width!==W)cv.width=W;if(cv.height!==H)cv.height=H;x.clearRect(0,0,W,H);if(!ovOn||replay)return;x.lineWidth=1.2;x.strokeStyle='#ff6a3cd0';x.beginPath();for(let i=0;i<N;i++){if(cat[i]!==1||S.st[i].dead)continue;c.set(S.pos[i*3],S.pos[i*3+1],S.pos[i*3+2]).project(cam);if(c.z>1||abs(c.x)>1||abs(c.y)>1)continue;const X=(c.x+1)/2*W,Y=(1-c.y)/2*H;x.moveTo(X+5.5,Y);x.arc(X,Y,5.5,0,7)}x.stroke()}
// 国家試験の会場でのフリーフライト。採点も指示もしない
/* 実際の地形での調査飛行：6か所を確かめ、見えたものを答える。地面から150メートル以上には上がらない */
function realRun(free){const r={t:0,log:[],marks:[],n:0},L=900,mix=a=>a.map(v=>[Math.random(),v]).sort((p,q)=>p[0]-q[0]).map(v=>v[1]);let ok=0,bad=0,hi=0,over=0,q=null,left=false;const agl=()=>d.p.y-S.ground(d.p.x,d.p.z),hide=()=>{q=null;r.rep=false;$('rep').hidden=true};
  later(()=>run===r&&say(free?'実際の谷を自由に飛んでください':'崩れた斜面のまわりの6か所を確かめてください',free?'地図の白い丸は、調査の対象になる場所です':'地図の白い丸へ向かい、画面の中央に入れて報告します。地面から150メートル未満で飛びます'),500);
  const end=t=>{if(r.done)return;r.done=true;hide();const s=clamp(Math.round(r.n/6*60+ok*5+(r.n===6&&r.t<600?10:r.n===6?5:0)-bad*3-over*5),0,100);later(()=>result(t,s+'点',`6か所中${r.n}か所を確認、見えたものの正解は${ok}問です。${over?'高度の超過が'+over+'回ありました。':''}`,[...r.log,...S.pts.filter(p=>!p.f).map(p=>[r.t,'未確認：'+p.at,''])]),1500)};r.crash=w=>end(w);
  r.answer=i=>{if(!q||!q.o[i])return;const p=q.p,g=q.o[i]===p.see[0];hide();document.activeElement?.blur();if(g)ok++;r.log.push([r.t,p.at,g?'正しく報告':'見えたものが違う']);say(g?'本部が確認しました':`正しくは「${p.see[0]}」です`,p.tip+(r.n<6?`　残り${6-r.n}か所`:''),!g);if(r.n===6)later(()=>run===r&&end('6か所の調査が終わりました'),4200)};
  r.mark=()=>{if(r.done||q)return;const f=camDir(new V3());let b=null,ba=11;for(const p of S.pts){tmp.copy(p.p).sub(d.p);const l=tmp.length(),a=tmp.angleTo(f)/D;if(a<ba&&l<p.far*2.4){ba=a;b=p;b.l=l}}
    if(!b){if(!free){bad++;r.log.push([r.t,'対象のない場所を報告','−3'])}return say('調査の対象ではありません','地図の白い丸の場所を、画面の中央に入れてください',!free)}if(b.f)return say('ここは報告済みです');if(b.l>b.far)return say('遠すぎて確認できません',`あと${Math.ceil(b.l-b.far)}メートル近づいてください`);
    b.f=true;r.n++;r.marks.push([b.p.x,b.p.z]);const s=label('✓','#1c7a4c');s.position.copy(b.p).y+=9;s.scale.setScalar(clamp(b.l*.05,3,8));S.scene.add(s);S.tmpObj.push(s);if(free)return say(b.at,b.tip||b.see[0]);
    q={p:b,o:mix(b.see)};$('rep-t').textContent=`${b.at}。何が見えますか`;$('rep-o').replaceChildren(...q.o.map((t,i)=>{const e=document.createElement('button');e.className='btn';e.textContent=t;e.onclick=()=>r.answer(i);return e}));$('rep').hidden=false;r.rep=true};
  r.tick=dt=>{if(r.done)return;r.t+=dt;const h=agl();if(h>150){hi+=dt;if(!left){left=true;say('地面から150メートルを超えています','谷へ出ると、地面が急に遠くなります。高度を下げてください',true)}if(hi>4&&hi-dt<=4&&!free){over++;r.log.push([r.t,'地面から150メートル以上を飛行','−5'])}}else if(h<140){hi=0;left=false}if(!free&&r.t>L)end('時間切れです')};
  r.lab=free?'飛行時間':'確認';r.val=()=>free?'':r.n+'/6か所';r.time=()=>free?r.t:L-r.t;r.dbg={get q(){return q}};return r}
function freeRun(){const r={t:0,log:[]};S.tg.position.y=S.tl.position.y=-9;later(()=>run===r&&say('自由に飛んでください','採点も指示もありません。「飛行モード」でGPSを切る練習もできます',false),500);r.tick=dt=>{r.t+=dt};r.lab='飛行時間';r.val=()=>'';r.time=()=>r.t;return r}
function showRun(){const r={t:0,log:[],hit:0,near:0,mem:new Uint8Array(N),min:99,slow:0},dive=ms==='dive';
  later(()=>run===r&&(ms==='seat'?say('ドローンショーが始まりました',touchUI?'画面をなぞると見回せます':'マウスのドラッグで見回せます',false,false):dive?say('正面の編隊へ飛び込んでください',opt.hitm==='real'?'接触すると、実機と同じように墜落します':'接触しても飛び続けます',false,false):ms==='free'?say('ショーのまわりを自由に飛んでください','接触しても飛び続けます',false,false):say('夜景と重なる機体を赤い丸で囲みます','高さと場所を変えて、数字の変わり方を見てください',false,false)),500);
  const end=(t,sc,m)=>{if(r.done)return;r.done=true;later(()=>result(t,sc,m,r.log),900)};
  r.crash=w=>{if(!r.imp)end(w,r.near+'機',`すれ違ったのは${r.near}機、接触は${r.hit}回です。`)};
  const down=(i,v)=>{const q=S.st[i];q.dead=true;q.v.copy(v)};
  r.tick=dt=>{r.t+=dt;if(ms==='seat')return;const P=S.pos,cx=d.p.x,cy=d.p.y-S.H,cz=d.p.z+70,R0=hypot(cx,cy,cz);
    if(!d.crash)for(let i=0;i<N;i++){const q=S.st[i];if(q.dead)continue;const x=P[i*3]-d.p.x,y=P[i*3+1]-d.p.y,z=P[i*3+2]-d.p.z,l=x*x+y*y+z*z;if(l>16)continue;const e=sqrt(l);if(!r.mem[i]){r.mem[i]=1;r.near++;r.t0??=r.t}r.min=min(r.min,e);
      if(l<.13){const sp=d.v.length();r.hit++;tmp.copy(d.v).multiplyScalar(.45);tmp.y-=.5;down(i,tmp);Sound.hit();
        if(dive&&opt.hitm==='real'){r.imp={t:r.t,sp,h:d.p.y,f:S.form,n:r.near,x:d.p.x,z:d.p.z};r.slow=1.5;d.v.multiplyScalar(.4);say('接触しました',`${S.form}の編隊、時速${Math.round(sp*3.6)}キロ`,true,false);crash('ショー機と接触しました');view='chase';snap=true;break}
        d.v.multiplyScalar(.6);r.log.length<30&&r.log.push([r.t,'ショー機に接触','1機落下']);say('接触しました',`これまでに${r.hit}機`,true,false)}
      else if(l<3.2&&d.v.length()>1){q.off??=new V3();const k=dt*2.6*(1.8-e);q.off.x+=x/e*k;q.off.y+=(y/e-.5)*k;q.off.z+=z/e*k;r.push??=new Set();r.push.add(i)}}
    // 落ちる機体が下の機体を巻き込む
    if(r.hit)for(let i=0;i<N;i++){const a=S.st[i];if(!a.dead||a.v.y>-1||P[i*3+1]<2)continue;for(let j=0;j<N;j++){if(S.st[j].dead)continue;const x=P[j*3]-P[i*3],y=P[j*3+1]-P[i*3+1],z=P[j*3+2]-P[i*3+2];if(x*x+y*y+z*z<.16){down(j,tmp.copy(a.v).multiplyScalar(.5));r.chain=(r.chain||0)+1}}}
    if(r.imp&&!r.done&&(d.p.y<1.2||r.t-r.imp.t>7)){const m=r.imp,fall=sqrt(2*m.h/9.81);r.log.push([m.t,'最初の1機とすれ違ってから接触まで',(m.t-(r.t0??m.t)).toFixed(1)+'秒'],[m.t,'接触したときの速さ',Math.round(m.sp*3.6)+'km/h'],[m.t,`編隊の間隔（${m.f}）`,'平均'+S.gap.toFixed(1)+'m'],[m.t,'一緒に落ちたショー機',1+(r.chain||0)+'機'],[r.t,`高さ${Math.round(m.h)}mから落ちる時間（空気抵抗なし）`,'約'+fall.toFixed(1)+'秒'],[r.t,'その間に進む距離（接触時の速さのまま）','最大'+Math.round(m.sp*fall)+'m']);end('編隊に接触して墜落',m.n+'機目',`近づいた${m.n}機目で接触しました。このシミュレーターの計算による目安です。`)}
    if(dive&&!r.imp&&!d.crash&&!r.done){if(R0<34)r.inn=true;if(r.inn&&R0>62){r.log.push([r.t,'いちばん近づいた距離',r.min.toFixed(1)+'m'],[r.t,'風圧で揺れたショー機',(r.push?.size||0)+'機'],[r.t,'接触',r.hit+'回']);end('編隊を通り抜けました',r.near+'機',`${r.near}機の横を抜けました。いちばん近い機体とは${r.min.toFixed(1)}メートルです。`)}}};
  r.lab=ms==='seat'?'編隊':dive?'すれ違い':ms==='free'?'飛行時間':'';r.val=()=>ms==='seat'?S.form||'':dive?r.near+'機':'';r.time=()=>r.t;r.sub=()=>dive?`間隔 平均${(S.gap||0).toFixed(1)}m`:'';return r}

function airRun(){const r={t:0,log:[],e:[],R:[],v:[],sw:0,on:false};const c=ms==='circle';
  later(()=>run===r&&say(ms==='free'?'岬を自由に撮影してください':c?'灯台から15〜40メートル離れ、灯台を中央に入れてください':'灯台の15メートル以内で、灯台を中央に入れてください',ms==='free'?touchUI?'画面を上下になぞるとカメラが動きます。「リプレイ」で直前の飛行を見直せます':'QとEでカメラを上下できます。Vで直前の飛行をリプレイします':c?'横移動と旋回を合わせて、中心に捉えたまま一周します':'そのまま後退しながら上昇します',false,false),500);
  const end=(t,why)=>{if(r.done)return;r.done=true;if(!r.e.length)return later(()=>result(t,'記録なし','採点が始まる前に終わりました。',[]),900);
    const av=a=>a.reduce((x,y)=>x+y,0)/a.length,sd=a=>{const m=av(a);return sqrt(av(a.map(x=>(x-m)**2)))},e=av(r.e),k=av(r.R),rs=sd(r.R)/k,vs=sd(r.v)/(av(r.v)+.3);
    const p1=clamp(50-e*4,0,50),p2=c?clamp(30-rs*150,0,30):clamp(30*(d.p.y-S.tgt.y)/18,0,30),p3=clamp(20-vs*30,0,20),s=why?0:Math.round(p1+p2+p3);
    later(()=>result(t,why?'中断':s+'点',s>=80?'仕事で使えるレベルの安定感です。':'リプレイで、灯台が中心からずれた場面を確認してみましょう。',[[r.t,`被写体の中心からのずれ　平均${e.toFixed(1)}度`,Math.round(p1)+'/50'],c?[r.t,`円の半径のばらつき　平均${k.toFixed(0)}mに対し${(rs*100).toFixed(0)}%`,Math.round(p2)+'/30']:[r.t,`上昇量　${(d.p.y-S.tgt.y).toFixed(0)}m（満点は18m以上）`,Math.round(p2)+'/30'],[r.t,'速度の一定さ',Math.round(p3)+'/20']]),900)};
  r.crash=w=>end(w,1);
  r.tick=dt=>{r.t+=dt;if(ms==='free'||r.done||d.land)return;const x=d.p.x-S.tgt.x,z=d.p.z-S.tgt.z,l=hypot(x,z);tmp.copy(S.tgt).sub(d.p);const e=tmp.angleTo(camDir(fw))/D;r.err=e;
    if(!r.on){const ok=c?l>15&&l<40&&d.p.y>S.tgt.y-6:l<15;r.w=ok&&e<8?(r.w||0)+dt:0;if(r.w>1){r.on=true;r.ph=atan2(z,x);say(c?'採点を始めます。そのまま一周してください':'採点を始めます。後退しながら上昇してください','灯台を丸印の中に保ちます')}return}
    const ph=atan2(z,x);r.sw+=wrap(ph-r.ph);r.ph=ph;r.e.push(e);r.R.push(l);r.v.push(d.v.length());
    if(c){$('say2').textContent=`${Math.min(360,Math.round(abs(r.sw)/D))}度まで回りました`;if(abs(r.sw)>=2*PI)end('ノーズインサークル')}else{$('say2').textContent=`灯台から${l.toFixed(0)}メートル（60メートルで完了）`;if(l>60)end('引きの空撮')}};
  r.lab=ms==='free'?'撮影時間':'中心からのずれ';r.val=()=>ms==='free'?'':(r.err==null?'—':r.err.toFixed(0)+'度');r.time=()=>r.t;return r}


const isSar=()=>opt.mode==='sar',isFree=()=>opt.free==='1',find=()=>isSar()&&opt.free==='0',drill=()=>find()&&opt.lv==='1',missionName=()=>isFree()?(isSar()?KY[ms].n+'　':isSite()?KY[siteId(ms)].n+'　':'')+'フリーフライト':MODES[opt.mode].ms.find(m=>m[0]===ms)[1];
const MODES={
 exam:{n:'国家資格',ph:'exam',lead:'一等・二等の実技コース',note:'寸法・高度・制限時間は、国土交通省の実地試験実施細則（2025年12月改正版）の図面に合わせています。採点は練習用の目安で、実際の試験員の判断とは異なります。',ms:[
  ['s2','二等 スクエア飛行','GPSあり、高度3.5m。機首を進行方向に向けて四角く回る'],['e2','二等 8の字飛行','GPSあり、高度1.5m。直径5mの円で2周'],['i2','二等 異常事態の飛行','GPSなし、高度3.5m。横移動のあと緊急着陸'],
  ['s1','一等 高度変化を伴うスクエア飛行','GPSなし、高度1.5mと3.5mを行き来する'],['p1','一等 ピルエットホバリング','GPSなし、高度3.5m。約20秒で一回転'],['e1','一等 緊急着陸を伴う8の字飛行','GPSなし、高度1.5m。途中で緊急着陸の指示']]},
 sar:{n:'災害',ph:'sar',lead:'九州7県の災害を想定',note:'',ms:ORDER.map(k=>[k,KY[k].n+'　'+KY[k].ev,KY[k].small])},
 show:{n:'ドローンショー',ph:'show',lead:'600機の夜空へ',note:'600機の架空のショーです。実際のショー空域への進入は、重大な事故と違反につながります。',ms:[['dive','FPVで突っ込む','編隊に飛び込むとどうなるか。接触したときの落ち方まで確かめる'],['orbit','外側から空撮する','背景の夜景とどれだけ重なるかを、高さや場所ごとに確かめる'],['seat','観客席から見る','飛ばさずに会場からショーを眺める']]},
 real:{n:'災害対策',ph:'real',lead:'九州7県の地形で、災害のあとを調べる',note:'',ms:[...SITE_ORDER.map(k=>['now-'+k,KY[k].n+'　'+SITES[k].area,SITES[k].lead])]},
 tight:{n:'狭い場所',ph:'tight',lead:'下水道管や建物の中を、手動の超小型機で',note:'場所、建物、被害はすべて架空です。実際の事故や、被災された方を示すものではありません。実際に飛ばすときは、管理者や消防の許可と、ガスの確認が必要です。',ms:[['p250','下水道管 250cm','直径250センチ、奥まで約110メートル。管の中では一番広く、ここから始めるのがおすすめ'],['p160','下水道管 160cm','直径160センチ、奥まで約80メートル。吹き返しがはっきり返ってくる'],['p80','下水道管 80cm','直径80センチ、奥まで約50メートル。左右のすき間は30センチほどしかない'],['store','爆発のあとの大型店','地震のあとの爆発で吹き飛んだ正面入り口から入り、取り残された人と建物の被害を本部へ伝える']]},
 air:{n:'空撮',ph:'air',lead:'夕暮れの岬と灯台',note:'架空の岬と灯台です。',ms:[['circle','ノーズインサークル','灯台を画面の中心に置いたまま一周する。採点あり'],['pull','引きの空撮','灯台を中心に捉えたまま、後ろへ下がりながら上昇する。採点あり']]}};

/* ───────── 画面の流れ：ホーム → 課題選び → 飛行 ───────── */
// 機体。大きさ、重さ、速さ、飛べる時間は、同じ級の実機の公表値をもとにした目安
const AC={x:{},t:{n:'超小型機',v:0,up:1.5,dn:1.1,yaw:95,lag:12,dg:.5,acc:3.2,gu:0,bt:1,cam:[.075,.012],ch:.62,pit:2.2,z:[24]},s:{n:'小型機',like:'マビック3と同じくらい',sp:['対角 約38cm、約0.9kg','最高 約17m/s','カメラ 24・48mm'],v:0,up:5.5,dn:4,yaw:110,lag:9,dg:.35,acc:2.2,gu:1,bt:1,cam:[.26,-.02],ch:1.9,pit:1.06,z:[24,48]},
 m:{n:'中型機',like:'マトリス4TDと同じくらい',sp:['対角 約50cm、約1.9kg','最高 21m/s','カメラ 24・70・168mm'],v:21,up:7,dn:6,yaw:100,lag:8,dg:.25,acc:2.1,gu:.8,bt:.85,cam:[.26,-.03],ch:1.6,pit:.86,z:[24,70,168]},
 l:{n:'大型機',like:'マトリス400と同じくらい',sp:['対角 約107cm、約10kg','最高 25m/s','カメラ 24・70・240mm'],v:25,up:7.5,dn:6,yaw:80,lag:4.6,dg:.2,acc:1.45,gu:.4,bt:.78,cam:[.42,.12],ch:2.6,pit:.5,z:[24,70,240]}};
const drone=new THREE.Group(),acK=()=>isTight()?'t':isSite()?opt.ac:'x',acf=()=>AC[acK()].n?AC[acK()]:AC.s,ACM={};let acN='';
// 目視のときの灯火。遠くても見えるように、画面の上での大きさを下回らない（前が赤、後ろが緑）
const nav=new THREE.Group();{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),q=x.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.22,'#fff');q.addColorStop(.36,'#ffffff70');q.addColorStop(1,'#fff0');x.fillStyle=q;x.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c);for(const[sx,sz]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const o=new THREE.Sprite(new THREE.SpriteMaterial({map:t,color:sz<0?new THREE.Color(2,.015,.01):new THREE.Color(.01,1.5,.1),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));o.userData={sx,sz};nav.add(o)}nav.visible=false}
function navTick(l,fov){const h=2*l*Math.tan(fov*D/2),[ax,az,ay]=nav.a,s=max(.12,h*.032*clamp(1.4-ax/h*28,.4,1)),k=max(1,h*.021/ax);tmp.copy(cam.position).sub(drone.position);const lz=(tmp.x*sin(d.yaw)+tmp.z*cos(d.yaw))/(hypot(tmp.x,tmp.z)+.01);for(const o of nav.children){const{sx,sz}=o.userData;o.position.set(sx*ax*k,ay,sz*az*k);const w=clamp(.55+sz*lz*.8,.06,1);o.material.opacity=w;o.scale.setScalar(s*(.6+.4*w)*(sz>0?.86+.14*sin(T0*6):1))}}
function setAC(){const k=acK();if(k===acN)return;acN=k;const g=ACM[k]||=(k==='t'?makeTiny():k==='x'||k==='s'?makeDrone():makePro(k));if(k==='s')g.scale.setScalar(.95);drone.clear();drone.add(g,nav);{const a=k==='l'?[.375,.39,.34]:k==='m'?[.187,.165,.06]:k==='t'?[.07,.07,0]:[.19,.16,0];nav.a=a}drone.rot=g.rot;drone.disc=g.disc;drone.gim=g.gim}
let screen='home',skey='',loading=0,seat={y:0,p:.4},snap=true,spin=0,autoS=1;
const show=(id,v)=>{$(id).hidden=!v};
function go2(s){screen=s;if(s!=='fly'){if(ms==='free')ms=opt.mi[opt.mode]||MODES[opt.mode].ms[0][0];if(!MODES[opt.mode].ms.some(m=>m[0]===ms))ms=MODES[opt.mode].ms[0][0]}for(const i of['home','pick','hud'])show(i,i===s||(i==='hud'&&s==='fly'));if(s!=='fly'){endIntro();flying=false;run=null;show('pf',false);show('rep',false);replay=null;rid++;thermal=false;try{speechSynthesis.cancel()}catch{}show('result',false);show('rp',false)}document.body.dataset.s=s}
const applyQ=()=>{const c=R.getContext(),e=c.getExtension('WEBGL_debug_renderer_info'),g=(e?c.getParameter(e.UNMASKED_RENDERER_WEBGL):'').toLowerCase(),weak=/swiftshader|llvmpipe|intel(?!.*arc)|mali|adreno [1-6]/.test(g);setQuality(phone&&(opt.q==='auto'||opt.q==='low')?'phone':opt.q==='auto'?(weak||coarse?'mid':'high'):opt.q)};
const keyOf=()=>[opt.mode,isSar()?ms+skyOf(ms,opt):isSite()?ms+siteSky(ms,opt):isReal()?'survey':isTight()?ms+(ms==='store'?opt.gate:''):'',opt.q].join(),phOf=()=>isTight()?'t_'+ms:isSar()?'k_'+ms:isSite()?'s_'+siteId(ms):opt.mode;
async function load(){
  const key=keyOf();if(key===skey&&S){if(S.course&&S.ex!==EX[ms])S.course(EX[ms]);return true}
  const me=++loading;show('load',true);$('ld-ph').style.backgroundImage=`url("${asset('ph_'+phOf()+'.webp')}")`;$('ld-n').textContent=isSar()?KY[ms].n+'　'+KY[ms].ev:isSite()?KY[siteId(ms)].n+'　'+site().area:isTight()?MODES.tight.ms.find(m=>m[0]===ms)[1]:MODES[opt.mode].n;
  const pr=(v,t)=>{if(me===loading){$('ld-b').style.width=v*100+'%';$('ld-t').textContent=t}};pr(.02,'準備しています');
  if(S){S.scene.remove(drone);disposeScene(S);S=null}skey='';applyQ();resize(vw(),vh(),phone&&isSite()&&site().lots?.8:1);await pause();
  try{const n=await SC[opt.mode](ms,EX[opt.mode==='exam'?ms:'s2'],opt,(v,t)=>pr(v,t));if(me!==loading){disposeScene(n);return false}
    S=n;S.tmpObj=[];if(S.flow){S.aero=makeAero(S);S.aero.init();await pause()}cam.near=S.near0||.1;cam.far=S.near0?400:5000;cam.updateProjectionMatrix();setAC();drone.traverse(o=>{if(o.isMesh)o.castShadow=!S.still&&!drone.disc.includes(o)});S.scene.add(drone);skey=key;T0=20;if(S.setCity){S.H=+opt.sh;S.setCity(+opt.city)}resetDrone();pr(1,'まもなく始まります');await pause();snap=true;advance(.016,0);show('load',false);return true}
  catch(e){console.error(e);$('ld-t').textContent='読み込みに失敗しました：'+e.message;return false}}
function openMode(m){opt.mode=m;ms=opt.mi[m]||MODES[m].ms[0][0];if(!MODES[m].ms.some(x=>x[0]===ms))ms=MODES[m].ms[0][0];drawPick();go2('pick');if(lazy()){show('load',false);return Promise.resolve(true)}return load()}
// 国家資格のコース図（真上から見た形）
const CRS=(()=>{const g=t=>`<svg viewBox="0 0 58 40" aria-hidden="true">${t}</svg>`,sq='<path d="M29 32h21V9H8v23h21"/>',f8='<circle cx="17" cy="20" r="11.5"/><circle cx="41" cy="20" r="11.5"/>',h='<circle class="f" cx="29" cy="20" r="3.2"/>';
  return{s2:g(sq+'<path class="t" d="m38 28 5 4-5 4"/>'+h),e2:g(f8+'<circle class="f" cx="29" cy="20" r="3.2"/><path class="t" d="m37 4.500 5 4-5 4"/>'),i2:g('<path d="M6 13h46"/><path class="t" d="m11 8-5 5 5 5M47 8l5 5-5 5"/><path class="d" d="M42 14 31 27"/><circle class="f" cx="29" cy="30" r="3.200"/>'),
    s1:g('<path d="M29 34h21V17"/><path class="d" d="M50 15V7H8v8"/><path d="M8 17v17h21"/><path class="t" d="m46 14 4-5 4 5"/><circle class="f" cx="29" cy="34" r="3.200"/>'),p1:g('<path d="M40.500 12.500A14 14 0 1 0 43 20"/><path class="t" d="m35 13 6 0 0-6"/>'+h),e1:g(f8+'<path class="t" d="m25 16 8 8M33 16l-8 8"/>')}})();
function drawPick(){const M=MODES[opt.mode],V=isSar()?KY[ms]:isSite()?site():null;show('pk-ph',lazy());show('b-rec',!!V);show('pk-ev',lazy());if(!lazy()){const m=M.ms.find(m=>m[0]===ms);$('pk-ev').innerHTML=`<b>${m[1]}</b>${m[2]}`}if(lazy())$('pk-ph').style.backgroundImage=`url("${asset('ph_'+phOf()+'.webp')}")`;
  if(isSar())$('pk-ev').innerHTML=`<b>${V.n}　${V.ev}</b>${V.small}。${V.from}（${V.day}）を想定した架空の地域です。`;else if(isSite())$('pk-ev').innerHTML=`<b>${KY[siteId(ms)].n}　${V.area}</b>${V.lead}。${phone?'過去の災害をもとにした想定です。':'過去の災害の記録をもとに、実際の地形の上に作った架空の想定です。'}`;else if(isReal())$('pk-ev').innerHTML='<b>大分県　復旧工事中の谷</b>豪雨のあと、工事が始まったころの谷です。6か所を空から確かめます。';else if(isTight()){const m=M.ms.find(m=>m[0]===ms);$('pk-ev').innerHTML=`<b>${m[1]}</b>${m[2]}`}
  $('p-n').textContent=M.n;$('p-note').textContent=isTight()&&phone?'場所、建物、被害はすべて架空です。実際に飛ばすときは、管理者や消防の許可と、ガスの確認が必要です。':isReal()&&phone?'被害の広がり、家、人の位置は、記録をもとにした想定です。':isReal()?'地形は実際の標高、地面の色は空中写真がもとです。被害の広がり、壊れた家、人の位置は想定で、実際の地区や被災された方を示すものではありません。':M.note;if(isReal()){const l=document.createElement('a');l.href='https://maps.gsi.go.jp/development/ichiran.html';l.target='_blank';l.rel='noopener';l.textContent='出典：国土地理院（地理院タイルを加工して作成）';l.style.cssText='display:block;color:inherit;margin-top:'+(phone?0:6)+'px';$('p-note').append(l)}
  document.body.dataset.m=opt.mode;$('p-ms').innerHTML=isReal()?[...SITE_ORDER.map(k=>['now-'+k,KY[k].n.replace('県',''),KY[k].tag])].map(([k,n,t])=>`<button data-k="${k}" aria-pressed="${k===ms}" style="background-image:url('${asset('ph_s_'+k.slice(4)+'.webp')}')"><span><b>${n}</b><small>${t}</small></span></button>`).join(''):isSar()?ORDER.map(k=>`<button data-k="${k}" aria-pressed="${k===ms}"><b>${KY[k].n.replace('県','')}</b><small>${KY[k].tag}</small></button>`).join(''):isTight()?M.ms.map(m=>`<button data-k="${m[0]}" aria-pressed="${m[0]===ms}" style="background-image:url('${asset('ph_t_'+m[0]+'.webp')}')"><span><b>${m[1]}</b></span></button>`).join(''):M.ms.map(m=>`<button data-k="${m[0]}" aria-pressed="${m[0]===ms}">${CRS[m[0]]||''}<span><b>${m[1]}</b><small>${m[2]}</small></span></button>`).join('');
  const e=opt.mode==='exam';show('l-sky',opt.mode==='sar'||isSite());show('l-fm',!e&&ms!=='seat');show('l-wind',ms!=='seat'&&!isTight());show('l-fm',!$('l-fm').hidden&&!isTight());show('l-tfm',isTight());show('l-gate',isTight()&&ms==='store');show('l-lv',isSar());show('l-intro',isSar()||isSite());for(const k of['l-city','l-sh'])show(k,opt.mode==='show');show('l-hitm',ms==='dive');drawAC();syncOpt()}
function drawAC(){const s=isSite();show('b-ac',s);txt('b-ac',(phone?'機体：':'')+AC[opt.ac].n);show('l-ac',s);show('l-rec',s);$('ac-l').innerHTML=['s','m','l'].map(k=>`<button data-k="${k}" aria-pressed="${k===opt.ac}"><img src="${asset('ac_'+k+'.webp')}" alt=""><b>${AC[k].n}</b><i>${AC[k].like}</i>${AC[k].sp.map(t=>`<small>${t}</small>`).join('')}</button>`).join('')}
const FMN=()=>isTight()?{angle:'アングル',acro:'アクロ'}:{gps:'GPS',atti:'ATTI',acro:'マニュアル'};
const SEL=['tfm','gate','air','aero','lv','pip','sw','intro','city','sh','hitm','ts','vw','stick','fm','wind','sens','sky','voice','snd','q'];
function syncOpt(){for(const k of SEL)$('o-'+k).value=opt[k];LS.set('opt',opt)}
if(!opt.v7){opt.v7=1;opt.sky='auto'}if(!opt.v8){opt.v8=1;opt.ts='0.75';opt.sens='1'}
let intro=null;const CAP=[null,['市が災害対策本部を設置','被害の範囲が分からないため、まず空から確認します',8],['庁舎屋上のドローンポートが発進','自動飛行で現場へ向かい、映像を本部へ送ります',12],['災害協定の協定先へ出動を要請','市の依頼による捜索・救助は、航空法の特例の対象になり得ます',26],['協定先のドローンチームが現場に到着','有人ヘリとの調整と空域の確認を終え、捜索を始めます',68]];
function endIntro(){if(!intro)return;intro=null;(S?.film||S?.intro)?.end();show('cine',false);cam.up.set(0,1,0);try{speechSynthesis.cancel()}catch{}}
function start(skip){skip=skip===true;if(lazy()&&$('load').hidden&&skey!==keyOf()){Sound.start();if(phone)try{const u=new SpeechSynthesisUtterance('');u.volume=0;speechSynthesis.speak(u)}catch{}load().then(ok=>ok&&start(skip));return}endIntro();if(!S||!$('load').hidden)return;document.activeElement?.blur();Sound.start();if(phone)try{const u=new SpeechSynthesisUtterance('');u.volume=0;speechSynthesis.speak(u)}catch{}rid++;show('result',false);show('rp',false);go2('fly');
  if(S.course&&S.ex!==EX[ms])S.course(EX[ms]);for(const o of S.tmpObj)S.scene.remove(o);S.tmpObj.length=0;S.drill=drill()||isSite()&&!isFree();S.reset?.();setAC();resetDrone();replay=null;rec=[];recT=0;simT=0;thermal=false;flying=true;spin=0;acc=0;snap=true;
  fm=isTight()?opt.tfm:opt.mode==='exam'&&!isFree()?EX[ms].fm:opt.fm;view=opt.mode==='exam'?'pilot':ms==='seat'?'seat':fm==='acro'||opt.mode==='air'||opt.mode==='show'||isReal()||isTight()||find()?'fpv':'chase';if(opt.mode==='air')d.gim=-5;if(isReal())d.gim=-15;if(isTight())d.gim=0;seat={y:0,p:.4};if(opt.mode==='show')T0=0;
  if(opt.mode==='show'){S.H=+opt.sh;S.setCity(+opt.city);LENS=1;lens=0;if(ms!=='seat'){goSpot(1);if(ms==='dive')d.gim=0}}else{LENS=1;lens=0}
  $('log').innerHTML='';say('');show('hud',true);if(!skip&&(find()||isSite()&&!isFree())&&opt.intro==='1'&&(S.film||S.intro)){intro={t:0,s:-1};(S.film||S.intro).begin();show('hud',false);show('cine',true);$('call').className='';return}begin()}
function begin(){shake=0;pilotLook();tilt=false;tView=null;tUI();show('b-tl',ms!=='seat');const TX={S,d,say,label,opt,wind,camDir,setFm,later,result,crash,free:isFree(),live:r=>run===r,shake:v=>shake=v,get view(){return view},get replay(){return replay}};run=isTight()?tightRun(TX):opt.mode==='exam'?isFree()?freeRun():examRun():opt.mode==='sar'||isSite()?drill()||isSite()&&!isFree()?drillRun({S,d,say,label,V3,opt,wind,camDir,setFm,later,result,crash,live:r=>run===r,shake:v=>shake=v,bt:acf().bt,get zoom(){return isSite()&&view==='fpv'&&fm!=='acro'?1/zf():1},get view(){return view},get replay(){return replay}}):isSite()?realRun(true):sarRun(opt.free==='1'):opt.mode==='show'?showRun():isReal()?realRun(isFree()):airRun();
  $('h-name').textContent=missionName();show('map',lazy());show('b-th',canTh());show('b-mk',lazy());show('b-sw',lazy());txt('g-windl',isTight()?S.gas?'ガス':'すき間 cm':'風 m/s');show('b-af',isTight());airUI();{const k=document.querySelector('#b-fm kbd');if(k)k.textContent=isTight()?'1–2':'1–3'}$('g-wind').classList.remove('lo');show('b-fm',(opt.mode!=='exam'||isFree())&&ms!=='seat');show('b-cam',ms!=='seat');for(const i of['gauge','sl','sr'])$(i).style.display=ms==='seat'?'none':'';const ob=ms==='orbit';show('ov',ob);show('ovc',ob);show('b-sp',ob);show('b-ov',ob);show('b-ln',film()&&ms!=='seat'&&ms!=='dive'||isSite());show('b-ts',touchUI&&!phone&&!S.ex&&ms!=='seat');if(phone&&ob)show('b-fm',false);lblB();const dr=!!run.drill;for(const i of['b-rh','g-batw','g-lnkw'])show(i,dr&&(i!=='b-rh'||!isTight()));show('b-rp',!dr);show('rep',false);show('vl',false);$('b-mk').firstChild.textContent=isReal()&&!isSite()||S.V?.pts?'観測を報告':'発見を報告';if(dr&&!run.free){const r=run;preflight(o=>{if(run===r)r.pre(o)},r.pf)}}
// チルトモード：前後のスティックをカメラの上下に回す。マニュアルでは機体の操作を残し、目盛りだけで動かす
let tilt=false,tView=null;const canTh=()=>isSar()||isSite()||!!S?.thOk;
const tR=()=>S?.near?[-60,90]:fm==='acro'?[0,60]:[-90,20],tA=()=>man()?d.fa:d.gim,setA=v=>{const[a,b]=tR();v=clamp(v,a,b);if(man())d.fa=v;else d.gim=v};
function setTilt(v=!tilt){if(ms==='seat'||!flying||replay)v=false;if(v===tilt)return;tilt=v;d.gt=null;if(v){tView=view;view='fpv'}else if(tView){view=tView;tView=null}snap=true;tUI();if(v)say('チルトモード',man()?'目盛りでFPVカメラの角度を変えます。スティックはそのまま操縦に使います':`${opt.stick==='2'?'右':'左'}スティックの上下でカメラが動きます。機体は前後に進みません`,false,false)}
function tUI(){show('tlt',tilt);if(phone)tilt?$('act').append($('b-tl')):$('b-cam').after($('b-tl'));$('b-tl').setAttribute('aria-pressed',tilt);const[a,b]=tR(),L=S?.near?[[90,'真上'],[45,'斜め上'],[0,'正面'],[-45,'斜め下']]:fm==='acro'?[[60,'60°'],[25,'25°'],[0,'正面']]:[[0,'正面'],[-45,'斜め下'],[-90,'真下']];$('tl-p').innerHTML=L.map(([v,n])=>`<button data-v="${v}" style="top:${(b-v)/(b-a)*100}%">${n}</button>`).join('')}
function tTick(s,dt){s={...s};if(tilt&&!man()){s.gim=clamp((s.gim||0)+s.pit,-1,1);s.pit=0}if(s.gim)d.gt=null;if(d.gt!=null){const e=d.gt-tA(),m=70*dt;setA(tA()+clamp(e,-m,m));if(abs(e)<=m)d.gt=null}else if(s.gim)setA(tA()+s.gim*(film()?28:45)*LENS*dt);
  if(tilt){const[a,b]=tR();$('tl-k').style.top=(b-tA())/(b-a)*100+'%';txt('tl-k',Math.round(tA())+'°')}return s}
let lens=0;const zf=()=>{const z=acf().z;return z[0]/z[lens%z.length]},setLens=n=>{if(isSite()){lens=n%acf().z.length;LENS=max(.09,zf())}else{lens=n%3;LENS=max(.3,LN[lens][1])}snap=true;lblB()};const LN=[['24mm',1],['48mm',.5],['70mm',.343]],lblB=()=>{txt('b-ln',isSite()?'ズーム '+acf().z[lens%acf().z.length]+'mm':'レンズ '+LN[lens][0]);txt('b-ts','感度 '+(TS.find(t=>t[0]===opt.ts)||TS[2])[1]);txt('b-sp','位置 '+SPOT[spotI][0]);txt('b-ov',ovOn?'丸を消す':'丸を出す')}
const back=()=>{if(replay)return endReplay();if(!$('cfg').hidden)return closeCfg();if(!$('set').hidden)return show('set',false);if(!$('rec').hidden)return show('rec',false);if(!$('acp').hidden)return show('acp',false);if(screen==='fly'){go2('pick');resetDrone();snap=true}else if(screen==='pick'){loading++;show('load',false);go2('home')}};
const clock=t=>{if(t==null)return'';t=max(0,Math.floor(t));return`${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`};
function result(t,score,m,log){if(!flying)return;$('r-title').textContent=t;$('r-score').textContent=score;$('r-msg').textContent=m;const u=$('r-list');u.innerHTML='';for(const[a,b,c]of log){const l=document.createElement('li');for(const[g,x]of[['span',clock(a)],['span',b],['b',c]]){const e=document.createElement(g);e.textContent=typeof x==='number'&&x<0?`−${-x}点`:x;l.append(e)}u.append(l)}$('r-replay').disabled=rec.length<20;show('result',true);$('r-again').focus({preventScroll:true});$('result').scrollTop=0;$('result').firstElementChild.scrollTop=0}
function startReplay(){if(rec.length<20)return;show('result',false);show('hud',false);show('rp',true);replay={t:0,on:true,cam:'fpv'};$('rp-play').textContent='停止'}
function endReplay(){replay=null;show('rp',false);show('hud',true);snap=true;if(run?.done)show('result',true)}
const VJ={pilot:'パイロット目線',chase:'背後から',fpv:'機体カメラ',seat:'観客席'};
// 試験の小窓：左上のななめ上から機体のまわりを見せる。真下の印は小窓にだけ描く
const pc=new THREE.PerspectiveCamera(33,1.5,.1,900);let pW=false,pN=0,pG=null;
const pipOn=()=>flying&&opt.mode==='exam'&&opt.pip==='1'&&!replay&&!intro&&!$('hud').hidden;
function pipMark(){pG=new THREE.Group();const m=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.95,depthTest:false}),o=new THREE.Color(6,.9,.15),w=new THREE.Color(5,5,5),a=new THREE.Mesh(new THREE.RingGeometry(.3,.37,40).rotateX(-PI/2),m(o)),l=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,1,6).translate(0,.5,0),m(o)),s=new THREE.Shape([[-.17,.42],[.17,.42],[0,.8]].map(p=>new THREE.Vector2(...p))),h=new THREE.Mesh(new THREE.ShapeGeometry(s).rotateX(-PI/2),m(w));pG.add(a,l,h);pG.l=l;pG.traverse(q=>{q.userData.keep=true;q.renderOrder=9})}
function pip(){const on=pipOn(),e=$('pip');if(e.hidden===on)show('pip',on);if(!on)return;if(!pG)pipMark();const p=drone.position,g=S.ground(p.x,p.z)+.03,b=$('pip-v'),fresh=Q.level!=='phone'||!(pN++%2);
  if(pW){pc.position.set(-11,12,13);pc.lookAt(0,0,-.6)}else{pc.position.set(p.x-4.6,p.y*.55+5.4,p.z+4.4);pc.lookAt(p.x,p.y*.55,p.z)}
  pG.position.set(p.x,g,p.z);pG.rotation.y=d.yaw;pG.l.scale.y=max(.01,p.y-g);const v=drone.visible,nv=nav.visible;drone.visible=true;nav.visible=false;S.scene.add(pG);
  inset(S,pc,(e.offsetLeft+b.offsetLeft)/vw(),1-(e.offsetTop+b.offsetTop+b.offsetHeight)/vh(),b.offsetWidth/vw(),b.offsetHeight/vh(),fresh);S.scene.remove(pG);drone.visible=v;nav.visible=nv}
// 機体にかかる空気の力：真上から見た機体と、4つのプロペラの揚力の増減、横へ押される向き
const afS={g:[1,1,1,1],p:new V3()};
function airPanel(){for(let i=0;i<4;i++)afS.g[i]+=(S.aero.g[i]-afS.g[i])*.14;afS.p.lerp(S.aero.push,.14);const c=$('afc'),x=c.getContext('2d'),A=S.aero,w=c.width,h=c.height,X=w*.5,Y=h*.47,a=h*.235;x.clearRect(0,0,w,h);x.lineWidth=2;x.textAlign='center';x.textBaseline='middle';
  for(const[i,sx,sz]of[[0,-1,-1],[1,1,-1],[2,-1,1],[3,1,1]]){const g=(afS.g[i]-1)*100,k=clamp(abs(g)/14,0,1),px=X+sx*a,py=Y+sz*a;x.fillStyle=g>=0?`rgba(70,170,255,${.12+k*.6})`:`rgba(255,96,40,${.12+k*.6})`;x.strokeStyle='#ffffffb0';x.beginPath();x.arc(px,py,a*.84,0,7);x.fill();x.stroke();x.fillStyle='#fff';x.font=`800 ${Math.round(h*.105)}px sans-serif`;x.fillText(abs(g)<.5?'0':(g>=0?'+':'−')+Math.abs(g).toFixed(0),px,py)}
  x.fillStyle='#fff';x.beginPath();x.moveTo(X,Y-a*2.02);x.lineTo(X+8,Y-a*1.72);x.lineTo(X-8,Y-a*1.72);x.fill();const pu=afS.p,m=hypot(pu.x,pu.z),L=min(a*2.1,m/.3*a*2.1);if(L>7){const ux=pu.x/m,uz=pu.z/m,ex=X+ux*L,ey=Y+uz*L;x.strokeStyle='#ffd23c';x.lineWidth=7;x.lineCap='round';x.beginPath();x.moveTo(X,Y);x.lineTo(ex-ux*12,ey-uz*12);x.stroke();x.fillStyle='#ffd23c';x.beginPath();x.moveTo(ex,ey);x.lineTo(ex-ux*18-uz*11,ey-uz*18+ux*11);x.lineTo(ex-ux*18+uz*11,ey-uz*18-ux*11);x.fill()}
  txt('af-l',A.stk>.4?A.lid>.75?'天井に張りつき':A.lid>.35?'斜め上に張りつき':'壁に張りつき':(pu.y>=0?'上へ ':'下へ ')+Math.abs(pu.y/.3/9.81*100).toFixed(0)+'%　横へ '+(m/.3/9.81*100).toFixed(0)+'%')}
// パイロット目線：画面をなぞると自由に見回せる。機体が動き出すか「機体を見る」を押すと、また機体を追う
const pl={on:false,y:0,p:0,f:0,said:0,drag:false,t:0,k:0,q:new THREE.Quaternion()},pilotLook=()=>{if(pl.on){pl.q.copy(cam.quaternion);pl.k=1}pl.on=false;show('b-lk',false)};
// プロポのボタンやスイッチに触ったとき
const thOn=()=>thermal&&!replay&&view==='fpv';
const FXF={bSw:()=>swapView(),bTh:()=>setTh(),bPl:()=>nextTp(),bZm:()=>{if(!isSite()&&!film())return;if(view!=='fpv')swapView();setLens(lens+1)},bMark:()=>run?.mark?.(),bTilt:()=>setTilt(),bRh:()=>run?.rth?.(),bCam:()=>nextView(),bFm:()=>cycleFm()};
function touchCtl(p,e){if(!flying||replay||!$('set').hidden||!$('pf').hidden||ms==='seat')return;
  for(const[k]of FX)if(sameT(fnOf(p,k),e))return FXF[k]();
  if(e.a!=null&&mapOf(p).gim?.i===e.a)return;
  if(S.ex&&view!=='pilot'){pilotLook();if(tilt){tView=null;setTilt(false)}view='pilot';snap=true}else if(!S.ex)view==='chase'&&!S.near?(view='fpv',swapView()):swapView()}
const swapView=()=>{if(!flying||replay||ms==='seat')return;pilotLook();if(tilt){tView=null;setTilt(false)}view=view==='fpv'?S.near?'chase':'pilot':'fpv';snap=true};
const nextView=()=>{if(ms==='seat')return;pilotLook();if(tilt){tView=null;setTilt(false)}const o=S.near?['fpv','chase']:['fpv','chase','pilot'];view=o[(o.indexOf(view)+1)%o.length];snap=true;if(view==='pilot'&&!S.ex&&!pl.said){pl.said=1;say('パイロット目線',touchUI?'画面をなぞると見回せます':'マウスのドラッグで見回せます',false,false)}};
const cp=new V3(),look=new V3(),hv=new V3(),cq=new THREE.Quaternion();
// 狭い場所の背後からの視点：カメラが壁や水の中に入らないように、機体のほうへ寄せる
function hug(p){hv.copy(cp).sub(p);const L=hv.length();hv.divideScalar(L);let t=.1;for(let i=0;i<14&&t<L;i++){tmp.copy(p).addScaledVector(hv,t);const s=S.near(tmp.x,tmp.y,tmp.z)-.09;if(s<.01)break;t+=max(.02,s)}cp.copy(p).addScaledVector(hv,min(t,L));if(S.water(cp.x,cp.z))cp.y=max(cp.y,S.wyAt(cp.x,cp.z)+.1)}
function setCam(dt,now){
  let fov=70;const p=drone.position,mode=replay?replay.cam:view;
  if(!flying){const L=S.look,a=now*.12;cam.position.set(L.p[0]+sin(a)*L.a[0],L.p[1]+sin(a*.7+1)*L.a[1],L.p[2]+cos(a*.9)*L.a[2]);cam.lookAt(...L.t);const w=vw()>640?min(560,vw()*.42):0;cam.setViewOffset(vw(),vh(),-w/2,0,vw(),vh());cam.fov=48;cam.updateProjectionMatrix();return}
  if(cam.view){cam.clearViewOffset();cam.updateProjectionMatrix()}
  if(mode==='fpv'){const f=replay?replay.f:null,q=drone.quaternion,ac=f?f[8]:man(),g=(f?f[7]:d.gim)*D;fw.set(0,0,-1).applyQuaternion(q);if(ac||!calm())tmp.set(0,acf().cam[1],-acf().cam[0]).applyQuaternion(q);else{tmp.set(fw.x,0,fw.z).normalize().multiplyScalar(acf().cam[0]);tmp.y=acf().cam[1]}cam.position.copy(p).add(tmp);if(ac){if(S.near&&calm()&&!f){snap?cq.copy(q):cq.slerp(q,1-exp(-dt*15))}else cq.copy(q);cam.quaternion.copy(cq).multiply(tq.setFromEuler(eul.set((f?f[7]:d.fa)*D,0,0)));fov=S.near?S.fpvFov:94}else{const j=calm()?0:.0009*(1+wind.length()*.12)*(isSite()?zf():1);cam.quaternion.setFromEuler(eul.set(g+sin(now*17)*j,atan2(-fw.x,-fw.z)+sin(now*13+2)*j,sin(now*3.1)*j*2,'YXZ'));fov=S.fpvFov||55}}
  else if(mode==='seat'){cam.position.set(3.2,1.68,75);cam.quaternion.setFromEuler(eul.set(seat.p+(calm()?0:sin(now*.7)*.002),seat.y+(calm()?0:sin(now*.5)*.003),0,'YXZ'));fov=50}
  else if(mode==='pilot'){cam.position.set(...S.pilot);if(!calm())cam.position.y+=sin(now*1.1)*.006;const l=p.distanceTo(cam.position);look.lerp(p,snap?1:1-exp(-6*dt));if(S.ex)tmp.set(look.x*.6,look.y*.5+.35,look.z*.4);else tmp.copy(look);const F=S.ex?64:clamp(2*atan2(max(4,l*.085),l)/D,7,52);if(pl.on&&!replay){pl.t=pl.drag?0:pl.t+dt;if(pl.t>.7&&!d.land&&d.v.length()>.7)pilotLook()}if(snap)pl.k=0;if(pl.on&&!replay)cam.quaternion.setFromEuler(eul.set(pl.p,pl.y,0,'YXZ'));else{cam.lookAt(tmp);if(pl.k>0){pl.k=max(0,pl.k-dt/.6);const u=1-pl.k;tq.copy(cam.quaternion);cam.quaternion.copy(pl.q).slerp(tq,u*u*(3-2*u))}}const G=pl.on&&!replay?64:F;if(snap||!pl.f)pl.f=G;fov=pl.f+=(G-pl.f)*(1-exp(-7*dt));if(abs(G-fov)<.05)fov=pl.f=G}
  else{fw.set(0,0,-1).applyQuaternion(drone.quaternion);fw.y=0;fw.normalize();const k=S.ex?1.5:acf().ch;cp.copy(p).addScaledVector(fw,-k).add(tmp.set(0,k*.36,0));cp.y=max(cp.y,S.ground(cp.x,cp.z)+(S.near?.08:.3));if(S.near)hug(p);snap?cam.position.copy(cp):cam.position.lerp(cp,1-exp(-8*dt));cam.lookAt(tmp.copy(p).addScaledVector(fw,2.2));fov=62}
  const k=opt.vw==='auto'?(phone&&mode!=='pilot'&&mode!=='seat'&&!S.near?1.25:1):+opt.vw;if(mode==='fpv'&&film()&&lens&&!(replay?replay.f?.[8]:fm==='acro'))fov=2*Math.atan(Math.tan(26.5*D)*LN[lens][1])/D;else{const z=mode==='fpv'&&isSite()&&!replay&&fm!=='acro'?zf():1;if(k*z!==1)fov=2*Math.atan(Math.tan(fov*D/2)*k*z)/D}if(shake>0&&mode!=='fpv'&&!calm()){cam.position.x+=(Math.random()-.5)*shake*.12;cam.position.y+=(Math.random()-.5)*shake*.12}{const v=mode==='pilot';nav.visible=v;if(v)navTick(p.distanceTo(cam.position),fov);if(v||S.hid){S.hums||=(()=>{const a=[];S.scene.traverse(o=>o.userData.hum&&a.push(o));return a})();const r=S.ex?4:7;S.hid=v;for(const g of S.hums){const n=v&&g.position.distanceTo(cam.position)<r;if(!!g.userData.near!==n){g.userData.near=n;for(const c of g.children)c.visible=!n}}}}snap=false;if(abs(cam.fov-fov)>.05){cam.fov=fov;cam.updateProjectionMatrix()}}
function render(now){if(globalThis.__sim?.noDraw)return;
  const c=flying?drone.position:tmp.set(S.look.t[0],S.look.t[1],S.look.t[2]).lerp(cam.position,.35),agl=max(0,c.y-S.ground(c.x,c.z)),inside=flying&&(replay?replay.cam:view)==='fpv';
  if(S.still)shadowFocus(S,S.shC,S.shE);else shadowFocus(S,cp.copy(c).setY(c.y-agl*.5),S.ex?(flying?26:44):flying?clamp(48+agl*1.5,48,170):110);drone.visible=!inside&&!(flying&&ms==='seat');
  draw(S,{thermal:thOn()&&+opt.tp,dist:!inside?0:S.near?.09:(replay?replay.f?.[8]:fm==='acro')?.32:.03,rain:S.lens&&inside?1:0,t:now});pip()}
function drawStick(c,x,y){const g=c.getContext('2d'),w=c.width;g.clearRect(0,0,w,w);g.lineWidth=3;g.strokeStyle='#ffffffb0';g.fillStyle='#0a0d0e80';g.beginPath();g.arc(w/2,w/2,w/2-5,0,7);g.fill();g.stroke();g.lineWidth=2;g.strokeStyle='#ffffff45';g.beginPath();g.moveTo(w/2,16);g.lineTo(w/2,w-16);g.moveTo(16,w/2);g.lineTo(w-16,w/2);g.stroke();const a=w/2+x*w*.33,b=w/2-y*w*.33;g.strokeStyle='#ff5a2c';g.lineWidth=7;g.beginPath();g.moveTo(w/2,w/2);g.lineTo(a,b);g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(a,b,17,0,7);g.fill()}
const showSt=(s,a,b)=>{const m=opt.stick==='2';drawStick(a,s.yaw,m?s.thr:s.pit);drawStick(b,s.rol,m?s.pit:s.thr)};
const txt=(i,v)=>{const e=$(i);if(e.textContent!==v)e.textContent=v};
function hud(s){
  const g=S.ground(d.p.x,d.p.z),w=S.water(d.p.x,d.p.z);
  txt('g-alt',max(0,d.p.y-LG()-(w?(S.wyAt?S.wyAt(d.p.x,d.p.z):S.wy??-.7):g)).toFixed(1));txt('g-spd',d.v.length().toFixed(1));txt('g-dst',(S.dist?S.dist(d.p.x,d.p.y,d.p.z):hypot(d.p.x-S.pilot[0],d.p.z-S.pilot[2])).toFixed(0));txt('g-gim',Math.round(man()?d.fa:d.gim)+'°');
  const wa=wrap(atan2(wind.x,-wind.z)+(view==='pilot'?0:d.yaw)),ar='↑↗→↘↓↙←↖'[(Math.round(wa/(PI/4))+8)%8];if(!S.near)txt('g-wind',wind.length()>.3?ar+wind.length().toFixed(0):'0');
  txt('h-mode',ms==='seat'?'観客席':FMN()[fm]+'　'+VJ[view]+(isSite()&&view==='fpv'&&lens&&fm!=='acro'?' '+acf().z[lens%acf().z.length]+'mm':'')+(thOn()?'　赤外線':''));{const t='視点 '+({fpv:'機体',chase:'背後',pilot:'パイロット'})[view],n=$('b-cam').firstChild;if(ms!=='seat'&&n.nodeValue!==t)n.nodeValue=t;const w=view==='fpv'?S.near?'背後から見る':'目視にする':'カメラにする',x=$('b-sw').firstChild;if(x.nodeValue!==w)x.nodeValue=w;const th=thOn();if($('b-pl').hidden===th)show('b-pl',th);if(th){const y=$('b-pl').firstChild,n='配色 '+tpN();if(y.nodeValue!==n)y.nodeValue=n}}run.hud?.();txt('h-lab',run.lab);txt('h-score',String(run.val()));txt('h-time',(run.sub?.()?run.sub()+'　':'')+clock(run.time()));
  show('cross',view==='fpv');if(d.crash&&!run.done&&!run.crashed){run.crashed=1;say(d.why,touchUI?'「リセット」でやり直せます':'「リセット」かRキーでやり直せます',true)}if(d.crash&&!run.snd){run.snd=1;Sound.hit()}
  showSt(s,$('sl'),$('sr'));
  if(S.map){const k=S.mk,x=$('map').getContext('2d');x.drawImage(S.map,0,0);x.font='700 15px sans-serif';x.textAlign='center';x.fillStyle='#000a';x.fillText('北',101,18);x.fillStyle='#fff';x.fillText('北',100,17);{const X=clamp(100+S.start[0]/k,10,190),Y=clamp(100+S.start[2]/k,10,190);x.fillStyle='#14181a';x.strokeStyle='#fff';x.lineWidth=2;x.beginPath();x.arc(X,Y,9,0,7);x.fill();x.stroke();x.fillStyle='#fff';x.font='900 12px sans-serif';x.fillText('H',X,Y+4.500)}x.fillStyle='#1fa35e';x.strokeStyle='#fff';x.lineWidth=2;if(S.pts)for(const q of S.pts)if(!q.f){x.beginPath();x.arc(100+q.p.x/k,100+q.p.z/k,6,0,7);x.stroke()}for(const[a,b]of run.marks){x.beginPath();x.arc(100+a/k,100+b/k,6,0,7);x.fill();x.stroke()}x.save();x.translate(clamp(100+d.p.x/k,6,194),clamp(100+d.p.z/k,6,194));x.rotate(-d.yaw);x.fillStyle='#ffffff50';x.beginPath();x.moveTo(0,0);x.lineTo(20,-38);x.lineTo(-20,-38);x.fill();x.fillStyle='#ff4a1c';x.beginPath();x.moveTo(0,-11);x.lineTo(7,8);x.lineTo(-7,8);x.closePath();x.fill();x.stroke();x.restore()}
  if(run.log.length!==run.ln&&S.ex){run.ln=run.log.length;$('log').innerHTML=run.log.slice(-5).map(l=>`<div>${l[1]}　${typeof l[2]==='number'?'−'+-l[2]:l[2]}</div>`).join('')}}
/* 割り当て表 */
let fnW=null,fnH='';
function fnTick(p,dt){const ev=polls(p,dt);show('fx',!!p);if(!p){fnW=null;return}
  if(!wz&&ev.length){const e=ev.at(-1);
    if(fnW){const o=fns[p.id]||(fns[p.id]={});for(const[k]of FX)if(sameT(fnOf(p,k),e))o[k]=null;if(e.a!=null&&mapOf(p).gim?.i===e.a)maps[p.id]={...mapOf(p),gim:null},LS.set('maps',maps);o[fnW]=e;LS.set('fns',fns);msg(`「${FX.find(f=>f[0]===fnW)[1]}」を${evN(e)}に割り当てました。`);fnW=null}
    else{const f=FX.find(f=>sameT(fnOf(p,f[0]),e));txt('fx-now',evN(e)+'：'+(f?f[1]:e.a!=null&&mapOf(p).gim?.i===e.a?'カメラの上下':'割り当てなし（目視に切り替え）'))}}
  const h=FX.map(([k,n])=>`<div><span>${n}</span><b>${fnW===k?'使うボタンやダイヤルを動かしてください':evN(fnOf(p,k))}</b><button class="btn" data-f="${k}">${fnW===k?'やめる':'割り当てる'}</button><button class="btn" data-x="${k}" aria-label="${n}の割り当てを外す"${fnOf(p,k)?'':' disabled'}>外す</button></div>`).join('');if(h!==fnH){const a=document.activeElement?.dataset;fnH=h;$('fx-l').innerHTML=h;if(a?.f||a?.x)$('fx-l').querySelector(a.f?`[data-f=${a.f}]`:`[data-x=${a.x}]`)?.focus({preventScroll:true})}}
function cfgTick(dt){const p=pad();if(wz)wizTick(p,dt);fnTick(p,dt);txt('c-name',p?`認識中：${p.id}`:gpErr?'この画面では送信機を読み取れません。ファイル版をお使いください。':'送信機が見つかりません。USBでつないで、スティックを動かしてください。');
  $('w-start').disabled=!p||!!wz;$('w-reset').disabled=!p;const A=$('axes');if(!p){A.innerHTML='';$('btns').innerHTML=''}else{if(A.childElementCount!==min(12,p.axes.length))A.innerHTML=[...p.axes].slice(0,12).map((_,i)=>`<div class="ax">軸${i+1} <span></span><i></i></div>`).join('');[...A.children].forEach((e,i)=>{e.children[0].textContent=p.axes[i].toFixed(2);e.children[1].style.setProperty('--v',(p.axes[i]+1)*50+'%')});
    const Bt=$('btns');if(Bt.childElementCount!==p.buttons.length)Bt.innerHTML=[...p.buttons].map((_,i)=>`<i>${i+1}</i>`).join('');[...Bt.children].forEach((e,i)=>e.className=p.buttons[i]?.pressed?'on':'')}
  const s=sticks(dt);showSt(s,$('ol'),$('or'));$('outtxt').innerHTML=FN.map(f=>`${FNJ[f]} ${Math.round(s[f]*100)}`).join('<br>')}

let last=performance.now(),acc=0,pb={},txT=0,fA=16,fN=0;
function frame(now){requestAnimationFrame(frame);const raw=now-last;last=now;const busy=!$('load').hidden||screen==='home'||!S;
  if((txT-=raw/1000)<0){txT=.5;const p=pad();txt('txname',p?(p.id.replace(/\(.*/,'').trim()||p.id):'送信機は未接続');$('txbtn').classList.toggle('ok',!!p)}
  if(!$('cfg').hidden)cfgTick(min(.1,raw/1000));if(busy){Sound.update({flying:false});return}
  if(raw<250){fA+=(raw-fA)*.05;if(++fN>70&&opt.q==='auto'){const s=getScale();if(fA>25&&s>.55){resize(vw(),vh(),s*.88);fN=0}else if(fA<11&&s<1){resize(vw(),vh(),min(1,s*1.08));fN=0}}}
  advance(min(.1,raw/1000),now/1000)}
const pad2=v=>String(v).padStart(2,'0'),FS=['前ぶれ','発生','広がる','その後','空から調査'];
// 実際の地形のムービー
function cineSite(dt,now){S.calm=calm();if($('cfg').hidden&&$('set').hidden)intro.t+=dt;const X=S.film;if(intro.t>=X.LEN){endIntro();show('hud',true);resetDrone();snap=true;begin();return}
  if(cam.view)cam.clearViewOffset();const V=S.V,f=X.update(intro.t,$('cfg').hidden&&$('set').hidden?dt:0,cam),n=X.F.length;const sk=f.stage+'/'+(f.cp?.[0]??-1);if(sk!==intro.s){intro.s=sk;const q={...f.f,...(f.cp?{cap:f.cp[1],sub:f.cp[2]}:{})},k=f.stage===0?(f.cp?.[0]>7?1:0):f.stage===n-1?4:clamp(1+Math.floor((f.stage-1)*3/(n-2)),1,3);$('c-t').textContent=q.cap;$('c-s').textContent=q.sub;$('c-n').textContent=f.stage===0?'過去の災害の記録をもとにした架空の想定。動きや大きさには演出を加えています':'';const m=V.clock[1]+q.m,h=(V.clock[0]+Math.floor(m/60))%24;$('c-k').textContent=`${h}:${pad2(m%60)}ごろ`;$('c-st').innerHTML=FS.map((n,i)=>`<li class="${i<k?'did':i===k?'now':''}">${n}</li>`).join('');if(opt.voice==='1')try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(yomi(q.cap));u.lang='ja-JP';speechSynthesis.speak(u)}catch{}}
  $('call').className='';show('pcam',false);{const b=$('c-b');b.style.background=f.ash>f.black?'#8d867d':'#000';b.style.opacity=Math.max(f.black,f.ash,f.cut?1:0);const cc=$('cc');cc.hidden=!f.f.cc;$('cine').classList.toggle('fixc',!!f.f.cc);if(f.f.cc){const s0=f.f.cc[1]+f.st,h=f.f.cc[2];$('cc-n').textContent=f.f.cc[0];$('cc-t').textContent=h+':'+pad2(Math.floor(f.f.cc[3]+s0/60))+':'+pad2(Math.floor(s0%60))}}if(!wind.x)wind.set(+opt.wind*.8,0,+opt.wind*.5);const wk=V.sky==='rain'?2.6:1,qw=U.qa.value*14*Math.sin(intro.t*9);U.wind.value.set(wind.x*.16*wk+qw,wind.z*.16*wk+qw);const fv=phone?f.fov*1.08:f.fov;if(cam.fov!==fv){cam.fov=fv;cam.updateProjectionMatrix()}drone.visible=false;S.tick(dt,T0,wk>1?wind.clone().multiplyScalar(2.4):wind);
  Sound.update({flying:$('set').hidden,spin:0,load:1,dist:99,speed:0,windV:wind.length(),inside:false,kind:S.amb,heli:0,t:T0,rumble:f.rumble});if(globalThis.__sim?.noDraw)return;shadowFocus(S,f.focus,f.ext);draw(S,{t:now,rain:0})}
function cine(dt,now){if(S.film)return cineSite(dt,now);S.calm=calm();if($('cfg').hidden&&$('set').hidden)intro.t+=dt;if(intro.t>=LEN){endIntro();show('hud',true);resetDrone();snap=true;begin();return}
  if(cam.view)cam.clearViewOffset();const f=S.intro.update(intro.t,dt,cam),V=S.V,C=f.stage===0?[...V.cap,0]:f.stage===4?[ms==='oita'?'ルックアップドローンが現場に到着':CAP[4][0],V.pts?'立入禁止区域の外から、機体だけで観測します':CAP[4][1],68]:f.stage===1&&V.pts?[CAP[1][0],'危険で人が近づけないため、空から確認します',8]:f.stage===3&&V.pts?[CAP[3][0],'火砕流の通り道には、人も機体もとどまらせません',26]:CAP[f.stage];
  if(f.stage!==intro.s){intro.s=f.stage;$('c-t').textContent=C[0];$('c-s').textContent=C[1];const m=V.clock[1]+C[2],h=(V.clock[0]+Math.floor(m/60))%24;$('c-n').textContent=f.stage===0?`${V.from}を想定。もし今、同じ災害が起きたら`:'';$('c-k').textContent=`${h}:${pad2(m%60)}`;$('c-st').innerHTML=STAGES.map((n,i)=>`<li class="${i<f.stage?'did':i===f.stage?'now':''}">${n}</li>`).join('');if(f.stage===3)Sound.ring();if(opt.voice==='1')try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(yomi(C[0]));u.lang='ja-JP';speechSynthesis.speak(u)}catch{}}
  $('call').className=f.call?'on'+(f.call>1?' ok':''):'';if(f.call)txt('call-s',f.call>1?'出動を受諾しました':'呼び出し中');show('pcam',f.cam);$('c-b').style.opacity=f.black;
  $('call-w').textContent=V.pts?'内容：火砕流と土石流の観測':'内容：孤立した住民の捜索';$('call-p').textContent='場所：'+V.n+'の想定地域';if(!wind.x)wind.set(+opt.wind*.8,0,+opt.wind*.5);U.wind.value.set(wind.x*.16,wind.z*.16);if(cam.fov!==f.fov){cam.fov=f.fov;cam.updateProjectionMatrix()}
  drone.visible=!!f.ours;drone.position.copy(d.p);drone.position.y-=.02;drone.quaternion.copy(d.q);drone.rot.forEach(b=>b.visible=true);drone.disc.forEach(b=>b.visible=false);S.tick(dt,T0,wind);if(S.spot)S.spot.visible=false;
  Sound.update({flying:$('set').hidden,spin:f.spin,load:1,dist:f.stage===2?6:99,speed:0,windV:f.inRoom?0:wind.length(),inside:false,kind:f.inRoom?'':S.amb,heli:0,t:T0,rumble:f.rumble});
  if(globalThis.__sim?.noDraw)return;if(f.inRoom)draw(S.intro.room,{t:now});else{shadowFocus(S,f.focus,f.ext);draw(S,{dist:f.cam?.05:0,rain:S.lens&&f.cam?1:0,t:now})}}
function advance(dt,now){
  T0+=dt;U.time.value+=dt;if(intro)return cine(dt,now);
  if($('cfg').hidden){const p=pad();for(const e of polls(p,dt))touchCtl(p,e)}
  if(replay){const n=rec.length/30;if(replay.on)replay.t+=dt;if(replay.t>=n)replay.t=0;if(replay.on)$('rp-pos').value=replay.t/n*1000;const f=replay.f=rec[min(rec.length-1,Math.floor(replay.t*30))],g=rec[min(rec.length-1,Math.floor(replay.t*30)+1)],u=replay.t*30%1;drone.position.fromArray(f,0).lerp(tmp.fromArray(g,0),u);drone.quaternion.fromArray(f,3).slerp(tq.fromArray(g,3),u)}
  else if(intro){}
  else if(flying&&$('cfg').hidden&&$('set').hidden&&$('pf').hidden){
    if(run.slow>0){run.slow-=dt;dt*=.22}
    const s0=sticks(dt),s=tTick(soften(s0,dt),dt);
    if(ms!=='seat'){acc+=dt;while(acc>1/120){acc-=1/120;simT+=1/120;step(1/120,s)}}
    if(S.aero&&!d.crash)S.aero.fluid(dt,d);if(S.aero&&opt.air!=='0')airPanel();
    run.tick(dt);{const u=ms==='seat'||pp.distanceToSquared(d.p)>1?1:clamp(acc*120,0,1);drone.position.copy(pp).lerp(d.p,u);drone.position.y-=.02;drone.quaternion.copy(pq).slerp(d.q,u)}
    if(!d.land||rec.length)if((recT+=dt)>=1/30){recT%=1/30;if(!run.done||rec.length<60){rec.push([...d.p.toArray(),...d.q.toArray(),man()?d.fa:d.gim,man()]);if(rec.length>5400)rec.shift()}}
    hud(s0)}
  else if(!flying){drone.position.copy(d.p);drone.position.y-=.02;drone.quaternion.copy(d.q)}
  const sp=flying&&!d.crash?(d.land?.55:1):0;spin+=clamp(sp-spin,-dt*1.6,dt*1.2);drone.rot.forEach((b,i)=>{b.rotation.y+=(i%3?1:-1)*dt*spin*95;b.visible=spin<.35||i<0;drone.disc[i].visible=spin>.2;drone.disc[i].rotation.z+=dt*21*(i%3?1:-1);drone.disc[i].material.opacity=clamp(spin*1.3,0,1)});
  eul.setFromQuaternion(drone.quaternion,'YXZ');{const f=replay?.f,ac=f?f[8]:man();drone.gim.rotation.x=(f?.[7]??(ac?d.fa:d.gim))*D-(ac?0:eul.x)}
  if(!wind.x&&+opt.wind)wind.set(+opt.wind*.8,0,+opt.wind*.5);U.wind.value.set(wind.x*.16,wind.z*.16);
  S.tick(dt,opt.mode==='show'&&flying&&ms!=='seat'?T0+5:T0,wind);setCam(dt,now);if(flying&&ms==='orbit'&&!replay)ovHud(dt);
  if(S.spot){S.spot.visible=flying;S.spot.intensity=(thOn()?0:1050)*clamp((d.p.y-S.ground(d.p.x,d.p.z)+2)/26,.1,1);S.spot.position.copy(drone.position);camDir(fw);S.spot.target.position.copy(drone.position).addScaledVector(fw,20);S.spot.target.updateMatrixWorld()}
  if(S.lamp){S.thm=thOn();S.chase=flying&&(replay?replay.cam:view)==='chase';camDir(fw);if(replay)fw.set(0,0,-1).applyQuaternion(drone.quaternion);if(flying)S.lamp(dt,drone.position,drone.position,fw,!!replay||!d.crash||d.crT<1.6,lampS!==S);else{fw.set(0,0,-1).applyQuaternion(cam.quaternion);S.lamp(dt,cam.position,cam.position,fw,true,true)}lampS=flying?S:null}
  const v=replay?replay.cam:view;Sound.update({pitch:isSite()||isTight()?acf().pit:1,flying:flying&&$('set').hidden&&$('cfg').hidden,spin:ms==='seat'?0:spin,load:d.load||1,dist:cam.position.distanceTo(drone.position),speed:replay?6:d.v.length(),windV:wind.length(),inside:v==='fpv',kind:S.amb,rumble:shake*.8,heli:S.heli?.visible?S.heli.position.distanceTo(cam.position):0,t:T0});
  render(now)}
const setFm=m=>{if(S?.ex&&!isFree())return;if(isTight()){m=m==='acro'?'acro':'angle';if(S.aero)S.aero.yaw=d.yaw}fm=m;d.lock=d.ly=d.gt=null;if(tilt)tUI()},cycleFm=()=>setFm({angle:'acro',gps:'atti',atti:'acro',acro:isTight()?'angle':'gps'}[fm]);
// 空気の流れの表示
const setAir=(v=opt.air==='0')=>{if(!isTight())return;if(opt.air!=='0')opt.airk=opt.air;opt.air=v?opt.airk||'1':'0';LS.set('opt',opt);$('o-air').value=opt.air;airUI()},airUI=()=>{const v=isTight()&&opt.air!=='0';S?.aero?.setShow(v,opt.air==='1');show('afp',v&&flying);$('b-af').setAttribute('aria-pressed',v)};
const setTh=()=>{if(!canTh())return;if(view!=='fpv'&&!replay&&flying){if(view==='pilot')swapView();else{view='fpv';snap=true}thermal=true}else thermal=!thermal};
// 赤外線の配色
const TP=[['3','レインボー'],['2','アイアン'],['1','白黒']],tpN=()=>(TP.find(t=>t[0]===opt.tp)||TP[0])[1],nextTp=()=>{if(!thOn())return;opt.tp=TP[(TP.findIndex(t=>t[0]===opt.tp)+1)%TP.length][0];LS.set('opt',opt)};
addEventListener('resize',()=>{orient();resize(vw(),vh())});

/* ───────── 操作 ───────── */
const closeCfg=()=>{wz=null;fnW=null;show('wiz',false);show('cfg',false)};
addEventListener('keydown',e=>{if(e.target.matches?.('select,input')||e.ctrlKey||e.metaKey)return;
  if(e.code==='Escape'){back();return}if(!$('pf').hidden)return;if(!$('cfg').hidden){keys[e.code]=1;return}
  if(intro){if(e.code==='Space'||e.code==='Enter'){e.preventDefault();intro.t=1e3}return}if(!flying||!$('result').hidden||!$('set').hidden)return;if(/^(Arrow|Space)/.test(e.code)&&!replay)e.preventDefault();if(e.repeat)return;keys[e.code]=1;if(replay)return;
  if(run?.rep&&/^Digit[123]$/.test(e.code))return run.answer(+e.code[5]-1);if(e.code==='KeyH')return run?.rth?.();
  ({KeyC:nextView,KeyX:swapView,KeyP:nextTp,KeyF:pilotLook,KeyZ:()=>{if(isSite()||film())setLens(lens+1)},KeyG:()=>setTilt(),KeyR:()=>start(true),Digit1:()=>setFm('gps'),Digit2:()=>setFm(isTight()?'acro':'atti'),KeyB:()=>setAir(),Digit3:()=>setFm('acro'),KeyV:startReplay,KeyT:setTh,Space:()=>run.mark?.()})[e.code]?.()});
addEventListener('keyup',e=>{keys[e.code]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
$('tiles').innerHTML=['exam','real','tight'].map(k=>[k,MODES[k]]).map(([k,v])=>`<button data-k="${k}" style="background-image:url('${asset(k==='real'?'ph_s_oita.webp':k==='tight'?'ph_t_p160.webp':'ph_'+k+'.webp')}')"><span><b>${v.n}</b>${v.lead}</span></button>`).join('');
$('tiles').onclick=e=>{const b=e.target.closest('button');if(b)openMode(b.dataset.k)};
$('p-ms').onclick=e=>{const b=e.target.closest('button');if(!b)return;ms=opt.mi[opt.mode]=b.dataset.k;drawPick();if(S?.course&&$('load').hidden)load()};
for(const k of SEL)$('o-'+k).onchange=e=>{opt[k]=e.target.value;LS.set('opt',opt);if(S&&opt.mode==='show'&&(k==='city'||k==='sh')){S.H=+opt.sh;S.setCity(+opt.city)}if(k==='snd')Sound.volume(+opt.snd);if(lazy()&&!flying)return;if(k==='air')airUI();if((k==='sky'||k==='q')&&screen!=='home')load().then(()=>{if(flying)start(true)})};
$('start').onclick=()=>{opt.free='0';start()};$('free').onclick=()=>{if(!$('load').hidden)return;opt.free='1';if(opt.mode==='show'||opt.mode==='air'||isReal()&&!isSite())ms='free';start()};$('r-again').onclick=()=>start(true);$('c-skip').onclick=()=>{if(intro)intro.t=1e3};$('r-menu').onclick=()=>{go2('pick');resetDrone()};$('r-replay').onclick=startReplay;
document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{b.blur();back()});
const hb=(i,f)=>$(i).onclick=e=>{e.currentTarget.blur();f()};if(phone){const g=$('mn-g');for(const i of['b-af','b-cam','b-ln','b-tl','b-fm','b-th','b-rh','b-sp','b-ov','b-rp'])g.append($(i));g.append($('b-rs'),document.querySelector('#bar [data-set]'))}
if(phone)$('hud').append($('b-mn'));
if(!phone)for(const[i,b,t]of[['l-ac','b-ac','機体'],['l-rec','b-rec','参考にした災害']]){const e=document.createElement('div');e.className='lab';e.id=i;e.textContent=t;if(b==='b-rec')$(b).textContent='読む';e.append($(b));$('p-op').append(e)}else for(const i of['l-ac','l-rec']){const e=document.createElement('i');e.id=i;e.hidden=true;$('p-op').append(e)}
const menu=v=>{show('mn',v);$('b-mn').setAttribute('aria-expanded',v)};$('b-mn').onclick=e=>{e.currentTarget.blur();menu($('mn').hidden)};show('b-mn',phone);menu(false);
addEventListener('click',e=>{if(!$('mn').hidden&&!e.target.closest('#b-mn')&&!e.target.closest('#b-ts,#b-ln,#b-sp,#b-fm,#b-ov'))menu(false)});addEventListener('pointerdown',e=>{if(!$('mn').hidden&&!e.target.closest('#mn,#b-mn'))menu(false)},true);
$('b-ac').onclick=()=>{show('acp',true);$('ac-l').querySelector('[aria-pressed=true]').focus({preventScroll:true})};$('ac-l').onclick=e=>{const b=e.target.closest('button');if(!b)return;opt.ac=b.dataset.k;LS.set('opt',opt);drawAC();show('acp',false)};$('ac-c').onclick=()=>show('acp',false);
hb('b-af',()=>setAir());hb('b-rs',()=>start(true));hb('b-ln',()=>setLens(lens+1));hb('b-ts',()=>{opt.ts=TS[(TS.findIndex(t=>t[0]===opt.ts)+1)%TS.length][0];LS.set('opt',opt);$('o-ts').value=opt.ts;lblB()});hb('b-sp',()=>{goSpot((spotI+1)%SPOT.length);lblB()});hb('b-ov',()=>{ovOn=!ovOn;ovT=0;lblB()});hb('b-rp',startReplay);hb('b-cam',nextView);hb('b-sw',swapView);hb('b-pl',nextTp);hb('b-lk',pilotLook);hb('b-rh',()=>run?.rth?.());hb('pip',()=>{pW=!pW;pN=0;txt('pip-t',pW?'コース全体':'機体のまわり')});hb('b-tl',()=>setTilt());$('tl-p').onclick=e=>{const b=e.target.closest('button');if(b){d.gt=+b.dataset.v;b.blur()}};{let y0=null;const c=$('tl-t');c.onpointerdown=e=>{e.preventDefault();c.setPointerCapture(e.pointerId);y0=[e.clientX,e.clientY,tA()]};c.onpointermove=e=>{if(!y0)return;const[a,b]=tR(),[,y]=loc(e.clientX-y0[0],e.clientY-y0[1]);d.gt=null;setA(y0[2]-y/c.offsetHeight*(b-a))};c.onpointerup=c.onpointercancel=()=>y0=null}hb('b-fm',cycleFm);hb('b-th',setTh);hb('b-mk',()=>run?.mark?.());
const openRec=()=>{const K=isSite()?KY[siteId(ms)]:KY[ms],V=isSite()?{...K,...site(),n:K.n}:K;$('rec-t').textContent=V.from;$('rec-d').textContent=`参考にした災害　${V.day}`;$('rec-l').replaceChildren(...V.facts.map(t=>Object.assign(document.createElement('li'),{textContent:t})));$('rec-k').textContent=V.look;$('rec-n').textContent=isSite()?'訓練の場面は、この記録を参考にした架空の想定です。地形は実際の標高データ、地面の色は空中写真がもとですが、被害の広がり、壊れた家、人の位置は、実際の地区、建物、被災された方を示すものではありません。':'訓練の場面は、災害の特徴だけを取り入れた架空の地域です。実際の地形、建物、被災された方を再現したものではありません。出動の流れは、今の体制で同じ災害が起きた場合の想定です。';$('rec-s').replaceChildren(...V.src.map(([t,u])=>Object.assign(document.createElement('a'),{textContent:t,href:u,target:'_blank',rel:'noopener'})));show('rec',true)};$('b-rec').onclick=openRec;$('rec-c').onclick=()=>show('rec',false);
document.querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>{b.blur();syncOpt();show('set',true)});$('s-close').onclick=()=>show('set',false);
$('txbtn').onclick=$('s-tx').onclick=()=>{show('set',false);show('cfg',true);msg('')};$('c-close').onclick=closeCfg;
$('w-start').onclick=()=>{const p=pad();if(!p)return;fnW=null;const o=mapOf(p);wz={n:0,id:p.id,m:Object.fromEntries(FX.filter(([k])=>o[k]!=null).map(([k])=>[k,o[k]])),rest:[],hold:0};show('wiz',true);msg('');wizShow()};
$('w-next').onclick=()=>{const p=pad();if(!wz||!p)return;if(WS[wz.n][0]==='rest')wz.rest=[...p.axes];else for(const f of FN){const m=wz.m[f];if(m.hi-m.c<.6)m.hi=1;if(m.c-m.lo<.6)m.lo=-1}wizNext()};$('w-skip').onclick=()=>wz&&wizNext();$('w-stop').onclick=()=>{wz=null;show('wiz',false)};
$('fx-l').onclick=e=>{const p=pad(),b=e.target.closest('button');if(!p||!b||wz)return;if(b.dataset.f)fnW=fnW===b.dataset.f?null:b.dataset.f;else{(fns[p.id]||={})[b.dataset.x]=null;LS.set('fns',fns)}};
$('w-reset').onclick=()=>{const p=pad();if(p){delete fns[p.id];LS.set('fns',fns);delete maps[p.id];LS.set('maps',maps);msg('初期設定に戻しました。')}};$('usb').onclick=linkUSB;$('ser').onclick=linkSerial;
$('rp-play').onclick=()=>{replay.on=!replay.on;$('rp-play').textContent=replay.on?'停止':'再生'};$('rp-pos').oninput=e=>{replay.on=false;$('rp-play').textContent='再生';replay.t=e.target.value/1000*rec.length/30*.999};$('rp-cam').onclick=()=>{const o=S.near?['fpv','chase']:['fpv','chase','pilot'];replay.cam=o[(o.indexOf(replay.cam)+1)%o.length];snap=true};$('rp-end').onclick=endReplay;
for(const[i,k]of[['sl','l'],['sr','r']]){const c=$(i);let o=null;const mv=e=>{const b=c.getBoundingClientRect(),r=b.width*(touchUI?.46:.33),[x,y]=loc(e.clientX-o[0],e.clientY-o[1]),dz=v=>abs(v)<.07?0:(v-Math.sign(v)*.07)/.93;touch[k]=[clamp(dz(x/r),-1,1),clamp(dz(-y/r),-1,1)]};
  // 指では触れた所を中心にするので、置いた瞬間に機体が動かない
  c.onpointerdown=e=>{e.preventDefault();c.setPointerCapture(e.pointerId);const b=c.getBoundingClientRect();o=touchUI?[e.clientX,e.clientY]:[b.left+b.width/2,b.top+b.height/2];mv(e)};c.onpointermove=e=>{if(touch[k])mv(e)};c.onpointerup=c.onpointercancel=c.onlostpointercapture=()=>touch[k]=null}
{let q=null;const c=$('cv');c.onpointerdown=e=>{if(!flying)return;q=[e.clientX,e.clientY];pl.drag=true;pl.t=0;c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(!q||!flying)return;const[x,y]=loc(e.clientX-q[0],e.clientY-q[1]);q=[e.clientX,e.clientY];if(view==='pilot'&&!replay&&!tilt){if(!pl.on){eul.setFromQuaternion(cam.quaternion,'YXZ');pl.on=true;pl.k=0;pl.y=eul.y;pl.p=eul.x;show('b-lk',true)}const k=cam.fov*D/vh();pl.y+=x*k;pl.p=clamp(pl.p+y*k,-1.4,1.5)}else if(view==='seat'){seat.y+=x*.003;seat.p=clamp(seat.p+y*.003,-.3,1.4)}else{d.gt=null;setA(tA()-y*(film()?.1:.16)*LENS)}};c.onpointerup=c.onpointercancel=()=>{q=null;pl.drag=false}}
for(const t of['gesturestart','contextmenu','dblclick'])document.addEventListener(t,e=>{if(touchUI)e.preventDefault()});
// 全画面。使えない端末ではボタンを出さない
{const el=document.documentElement,rq=el.requestFullscreen||el.webkitRequestFullscreen,ok=rq&&(document.fullscreenEnabled||document.webkitFullscreenEnabled);document.querySelectorAll('[data-full]').forEach(b=>{b.hidden=!ok;b.onclick=async()=>{b.blur();try{if(document.fullscreenElement||document.webkitFullscreenElement)await(document.exitFullscreen||document.webkitExitFullscreen).call(document);else{await rq.call(el);await window.screen.orientation?.lock?.('landscape').catch(()=>{})}}catch{}}})}
$('cv').addEventListener('webglcontextlost',e=>{e.preventDefault();flying=false;show('load',true);$('ld-t').textContent='端末の描画メモリが足りなくなりました。ページを開き直して、設定の画質を「軽さ優先」にしてください。'});
if(touchUI)for(const e of document.querySelectorAll('[data-t]'))e.textContent=e.dataset.t;
Sound.volume(+opt.snd);syncOpt();applyQ();resize(vw(),vh(),1);go2('home');
globalThis.__sim={setAir,set fm(v){setFm(v)},get fm(){return fm},cfgTick,cam,d,advance,start,openMode,opt,back,startReplay,get run(){return run},get S(){return S},get drone(){return drone},get intro(){return intro},set introT(v){intro.t=v},goSpot,overlap,tk,set ms(v){ms=opt.mi[opt.mode]=v},set view(v){view=v;snap=true},set thermal(v){thermal=v},duml,djiPad,cam,R,Q,setTilt,setFm,yomi,get tilt(){return tilt}};
if(!/[?&]still/.test(location.search))requestAnimationFrame(frame);
