// ==== 2026-12-24 効果音：sfx/se.mp3 の1本に全部の音が入っていて、[開始秒, 長さ] で切り出して鳴らす ====
// 音源はすべてCC0（作り方と素材は tools/sfx/game.py、一覧は sfx/README.md）。音を足すときは game.py を回し、下の表と se.mp3 を差し替える
(function(){
const SPR={shLift:[0.28,0.53],shSplit:[0.8702,0.394],shBend:[1.3242,0.286],shRiffle:[1.6702,0.717],shPush:[2.4472,0.399],shFall:[2.906,0.693],shTwist:[3.6591,0.387],flip1:[4.1058,0.298],flip2:[4.4638,0.271],flip3:[4.7952,0.231],flip4:[5.0859,0.485],flip5:[5.6305,0.394],draw1:[6.0845,0.485],place1:[6.629,0.263],place2:[6.9522,0.265],land1:[7.2772,1.881],rise1:[9.2179,0.549],gather1:[9.8268,1.182],cast1:[11.0692,1.494],bless1:[12.6227,1.1],guard1:[13.7827,0.485],shrine1:[14.3273,1.517],charge1:[15.9043,1.154],evolve1:[17.1185,1.88],awaken1:[19.0587,3],press1:[22.1187,0.038],pick1:[22.2167,0.137],awakenP1:[22.4137,3],summonUp1:[25.4737,2.06],summonHit1:[27.5937,1.605],dash1:[29.2585,1.009],hit1:[30.327,0.823],hit2:[31.2103,0.809],hit3:[32.0795,0.811],hitS1:[32.9507,0.655],ko1:[33.6655,1.666],dashK1:[35.3913,0.913],finUp1:[36.3647,1.5],finEnd1:[37.9247,3]};
const V={};for(const k in SPR){let b=k.replace(/\d+$/,'');(V[b]=V[b]||[]).push(k)}
// 昔の呼び名 → いまの音
const AL={summon:'land',attack:'dash',break:'ko'};
let raw=null,buf=null,off=0,loading=null,last={},live=new Set(),bus=null,seq={};
const fetchRaw=()=>raw||(raw=fetch('sfx/se.mp3?v=6').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(()=>{raw=null;return null}));
// BGMは効果音が埋もれないよう少しだけ下げて混ぜる。シャッフル中はさらに下げる
const BG=.42;
// 音ごとの大きさ。よく鳴る小さい音はBGMに負けないよう持ち上げ、大きい音は控える
const GAIN={flip:1.7,pick:1.6,press:1.4,shSplit:1.3,place:1.3,draw:1.2,shBend:1.2,cast:.75,hitS:.7,shrine:.75,finEnd:1.1,evolve:.85};
{const b0=bgmCtx;bgmCtx=function(){let ctx=b0.apply(this,arguments);if(ctx&&bgm.gain&&!bgm.gain.__duck){try{let d=ctx.createGain();d.gain.value=BG;bgm.gain.disconnect();bgm.gain.connect(d);d.connect(ctx.destination);bgm.gain.__duck=d}catch(e){}}return ctx}}
function load(){if(buf||loading)return loading;let ctx=bgmCtx();if(!ctx)return null;
 return loading=fetchRaw().then(ab=>ab&&new Promise((y,n)=>ctx.decodeAudioData(ab.slice(0),y,n))).then(b=>{if(!b){loading=null;return}
  // 端末によってmp3の頭に入る無音の長さが違うので、先頭の印を探して合わせる
  let d=b.getChannelData(0),m=Math.min(d.length,b.sampleRate*.25|0),q=0,i=0;for(let j=0;j<m;j++){let a=Math.abs(d[j]);if(a>q){q=a;i=j}}off=i/b.sampleRate;buf=b}).catch(()=>{loading=null})}
function out(ctx){if(bus&&bus.ctx===ctx)return bus.g;let g=ctx.createGain(),k=ctx.createDynamicsCompressor();k.threshold.value=-8;k.ratio.value=8;k.attack.value=.002;k.release.value=.12;g.connect(k);k.connect(ctx.destination);bus={ctx,g};return g}
const SE=window.SE={
 // o:{v:音量, pan:左右, rate:高さ, late:予定より遅れた秒数（その分だけ途中から鳴らして、動きに合わせる）}
 play(key,o={}){if(!SFX_ON||typeof isLite==='function'&&isLite()||document.hidden)return;let s=soundCfg();key=AL[key]||key;if(key==='awaken'&&!document.querySelector('.arena.duel'))key='awakenP';/* きらめき（風鈴のような音）は対戦の外だけ */let L=V[key];if(!L)return;
  if(SE.log)SE.log.push([key,o]);if(s.muted||!(s.volume>0))return;let n=performance.now();if(n-(last[key]||-99)<22&&!o.late&&o.pan==null)return;last[key]=n;
  if(!buf){load();return}let ctx=bgmCtx();if(!ctx)return;
  try{seq[key]=((seq[key]??Math.floor(Math.random()*L.length))+1)%L.length;let [a,d]=SPR[L[seq[key]]],r=(o.rate||1)*(L.length>1||key==='place'?1+(Math.random()-.5)*.08:1),lt=Math.max(0,o.late||0);if(lt>=d)return;
   let g0=out(ctx);g0.gain.value=s.volume*1.25;let b=ctx.createBufferSource(),g=ctx.createGain();b.buffer=buf;b.playbackRate.value=r;g.gain.value=(o.v==null?1:o.v)*(GAIN[key]||1);b.connect(g);let e=g;if(o.pan&&ctx.createStereoPanner){e=ctx.createStereoPanner();e.pan.value=Math.max(-1,Math.min(1,o.pan));g.connect(e)}e.connect(g0);
   b.start(ctx.currentTime,off+a+lt,d-lt);let q={b,g,key};live.add(q);b.onended=()=>{live.delete(q);try{e.disconnect()}catch(x){}}}catch(e){}},
 // 鳴っている音を1種類だけすっと消す
 fade(key,sec){let ctx=bgm.ctx;live.forEach(q=>{if(q.key===key)try{let t=ctx.currentTime;q.g.gain.setTargetAtTime(0,t,(sec||.1)/3);q.b.stop(t+(sec||.1)*2)}catch(e){}})},
 stop(){let ctx=bgm.ctx;live.forEach(q=>{try{let t=ctx.currentTime;q.g.gain.setTargetAtTime(0,t,.03);q.b.stop(t+.15)}catch(e){}});live.clear();SE.duck(1,.2)},
 duck(k,sec){try{let d=bgm.gain.__duck,t=bgm.ctx.currentTime;d.gain.cancelScheduledValues(t);d.gain.setTargetAtTime(BG*k,t,(sec||.3)/3)}catch(e){}},
 load,ready:()=>!!buf};
sfx=function(key,v){SE.play(key,v==null?{}:{v})};sfxLoad=()=>({dead:true});
// 通信は起動後、展開は最初に触ったとき（iPhoneは触るまで音を出せない）
addEventListener('load',()=>setTimeout(fetchRaw,1200));
for(const t of ['pointerdown','touchend'])document.addEventListener(t,()=>{if(!buf)load()},{capture:true,passive:true});
// ボタンとカードを押した音
document.addEventListener('click',e=>{let b=e.target.closest&&e.target.closest('button,[role=button],.spell,.unit');if(!b||b.disabled||!e.isTrusted)return;SE.play(b.matches('.spell,.unit')?'pick':'press')},{capture:true,passive:true});
{const h=home;home=function(){SE.stop();return h.apply(this,arguments)}}
// ---- 召喚ムービーの音：動画は無音のまま、取り出した音（sfx/summon/名前.mp3）を音楽と同じ仕組みで重ねる。音楽は止めない ----
const MV={},mvUrl=v=>{let m=/video\/(\w+)_summon\.mp4(\?[^#]*)?/.exec(v&&(v.getAttribute('src')||v.src)||'');return m?'sfx/summon/'+m[1]+'.mp3'+(m[2]||''):null};
function mvLoad(u){let ctx=bgmCtx();if(!ctx||!u)return Promise.resolve(null);return MV[u]||(MV[u]=fetch(u).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(ab=>new Promise((y,n)=>ctx.decodeAudioData(ab,y,n))).catch(()=>{delete MV[u];return null}))}
window.movieSound=function(v){let u=mvUrl(v),s=soundCfg(),on=u&&!s.muted&&s.volume>0,q=null,over=false;
 // 流している間、音楽が止められていたら鳴らし直す
 let keep=setInterval(()=>{if(over||!v.isConnected){stop();return}if(document.hidden)return;try{if(bgm.ctx&&bgm.ctx.state!=='running')bgm.ctx.resume().catch(()=>{});if(bgm.mode==='battle'&&bgm.el&&bgm.el.paused&&!soundCfg().muted)bgmPlayBattle()}catch(e){}},250);
 const stop=()=>{if(over)return;over=true;clearInterval(keep);if(q)try{let t=q.ctx.currentTime;q.g.gain.setTargetAtTime(0,t,.08);q.b.stop(t+.4)}catch(e){}};
 const go=b=>{if(!b||over||q||v.paused||v.ended)return;let ctx=bgmCtx();if(!ctx)return;try{let at=v.currentTime||0;if(at>=b.duration)return;let g=ctx.createGain(),n=ctx.createBufferSource();g.gain.value=s.volume*.9;n.buffer=b;n.connect(g);g.connect(ctx.destination);n.start(ctx.currentTime,at);q={ctx,g,b:n};n.onended=()=>{try{g.disconnect()}catch(e){}}}catch(e){}};
 if(on){let L=mvLoad(u),f=()=>L.then(go);if(!v.paused&&v.currentTime>0)f();else v.addEventListener('playing',f,{once:true})}
 v.addEventListener('pause',stop,{once:true});return on?{stop}:null};
// 動画の先読みに合わせて、音も先に読んでおく
for(const n of ['srVideoEl','asuraVideoEl']){const f0=window[n];if(f0)window[n]=function(){let v=f0.apply(this,arguments);try{if(v&&!v.__mv&&bgm.ctx){v.__mv=1;mvLoad(mvUrl(v))}}catch(e){}return v}}
// ---- 対戦の音楽の見張り：覚醒ムービーのあとなどに端末が音楽を止めても、気づいて鳴らし直す ----
// 「止まっている」だけでなく「鳴っているはずなのに音が出ていない」も、実際に出ている音の大きさで見分ける
let an=null,anD=null,quiet=0,tries=0,lastPos=-1,still=0;
setInterval(()=>{try{
 let s=soundCfg(),lv=bgmLevel();if(!bgm.ctx||!bgm.gain||!bgm.gain.__duck||!bgmWanted()||s.muted||!(lv>0)){quiet=still=0;window.__bgmQuiet=false;return}
 let ctx=bgm.ctx;if(ctx.state!=='running'){ctx.resume().catch(()=>{});window.__bgmQuiet=true;return}
 let a=bgm.el;if(bgm.mode==='battle'&&a&&a.paused){bgmPlayBattle();return}
 if(!an||an.context!==ctx){an=ctx.createAnalyser();an.fftSize=1024;anD=new Float32Array(1024)}
 if(an.__src!==bgm.gain.__duck){bgm.gain.__duck.connect(an);an.__src=bgm.gain.__duck}
 an.getFloatTimeDomainData(anD);let m=0;for(const x of anD)m=Math.max(m,Math.abs(x));m=m>2e-5?1:0;
 if(bgm.mode==='battle'&&a){let t=a.currentTime;still=t===lastPos?still+1:0;lastPos=t}else still=0;
 quiet=m<1?quiet+1:0;if(m>=1){tries=0;window.__bgmQuiet=false}
 if((quiet>=5||still>=3)&&tries<4){quiet=still=0;tries++;window.__bgmQuiet=true;bgm.gain.gain.cancelScheduledValues(ctx.currentTime);bgmApply();SE.duck(1,.1);bgmRestart()}}catch(e){}},500);
})();
