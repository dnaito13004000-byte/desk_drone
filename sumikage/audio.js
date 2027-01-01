'use strict';
/* ===== 音：本物の楽器と、本物の録音 =====
   曲は生楽器の音を一音ずつ並べて演奏したもの、効果音は刀・金物・木・石・水・火の録音を重ねたもの。
   使った録音と利用条件は credits.txt にまとめてある */
const AUD={};
const AU={on:false,mute:false,buf:{},ld:{},fx:{},fxOn:0,n:0,last:{},t0:{},log:null,
  /* 符号化した音 → 波形。画面に触れる前でも進められるように、仮の器で開く */
  dec(b64,mu){const s=atob(b64),n=s.length,u=new Uint8Array(n);for(let i=0;i<n;i++)u[i]=s.charCodeAt(i);const O=window.OfflineAudioContext||window.webkitOfflineAudioContext,c=mu?this.bc||(this.bc=(()=>{try{return new O(1,1,LITE.on?24000:32000)}catch(e){return new O(1,1,44100)}})()):this.dc||(this.dc=new O(1,1,44100));return new Promise((ok,ng)=>{const p=c.decodeAudioData(u.buffer,ok,ng);p&&p.catch&&p.catch(ng)})},
  /* 曲は、少し粗い目（32kHz）でほどく。耳ではほとんど変わらず、使う量が3割減る */
  bc:null,
  js(f){return new Promise((ok,ng)=>{const s=document.createElement('script');s.src=f;s.onload=()=>{s.remove();ok()};s.onerror=()=>{s.remove();ng(f)};document.head.append(s)})},
  /* 曲を読む（使う直前に読み、使い終えたら手放す） */
  load(n,re=1){if(this.buf[n])return Promise.resolve(this.buf[n]);return this.ld[n]||(this.ld[n]=this.js('bgm_'+n+'.js').then(()=>{const b=AUD[n];delete AUD[n];return this.dec(b,1)}).then(b=>{this.buf[n]=b;delete this.ld[n];return b}).catch(()=>{delete this.ld[n];if(re)return new Promise(r=>setTimeout(r,1500)).then(()=>this.load(n,0));return null}))},
  /* 効果音をまとめて読む。頭の無音は飛ばして、押した瞬間に鳴らす */
  async loadFx(re=1){if(this.fxOn)return;this.fxOn=1;try{await this.js('fx_all.js');const A=AUD.fx;delete AUD.fx;const first=['ok','page','slash','swish','hit','step'],K=[...first,...Object.keys(A).filter(k=>!first.includes(k))];
      for(const k of K){if(!A[k])continue;this.fx[k]=await Promise.all(A[k].map(async b=>{const w=await this.dec(b),d=w.getChannelData(0);let m=0;for(let i=0;i<d.length;i+=3){const v=Math.abs(d[i]);if(v>m)m=v}let o=0;while(o<d.length&&Math.abs(d[o])<m*.03)o++;return{b:w,o:Math.max(0,o/w.sampleRate-.002)}}))}}
    catch(e){this.fxOn=0;if(re)setTimeout(()=>this.loadFx(0),1500)}},
};
function audioStart(){if(AU.on){if(AU.x.state!=='running')AU.x.resume();return}const X=window.AudioContext||window.webkitAudioContext;if(!X)return;try{const x=AU.x=new X({latencyHint:'interactive'});AU.on=true;
  /* 出口：大きな音が重なっても割れないように抑える */
  const cp=AU.cmp=x.createDynamicsCompressor();cp.threshold.value=-9;cp.knee.value=6;cp.ratio.value=12;cp.attack.value=.002;cp.release.value=.14;AU.out=x.createGain();AU.out.gain.value=AU.mute?0:AU.V;AU.out.connect(cp).connect(x.destination);
  /* 曲：こもり → 打撃のときに一瞬引く → 出口 */
  AU.mus=x.createGain();AU.mus.gain.value=0;AU.lp=x.createBiquadFilter();AU.lp.type='lowpass';AU.lp.frequency.value=18000;AU.lp.Q.value=.5;AU.dk=x.createGain();AU.mb=x.createGain();AU.mb.gain.value=AU.nb?0:1;AU.mb.connect(AU.out);AU.sb=x.createGain();AU.sb.gain.value=AU.ns?0:1;AU.sb.connect(AU.out);AU.mus.connect(AU.lp).connect(AU.dk).connect(AU.mb);
  AU.ov=x.createGain();AU.ov.gain.value=AU.MV;AU.ov.connect(AU.mb);
  AU.sfx=x.createGain();AU.sfx.gain.value=.78;AU.slp=x.createBiquadFilter();AU.slp.type='lowpass';AU.slp.frequency.value=18000;AU.slp.Q.value=.4;AU.sfx.connect(AU.slp).connect(AU.sb);
  x.resume();AU.loadFx();BGM.T={}}catch(e){AU.on=false}}
AU.V=.88;AU.MV=.74;
/* 音の設定は、端末に残す。曲と効果音は別々に消せる */
const SND={k:'sumikage.snd',put(){try{localStorage.setItem(this.k,[AU.mute?1:0,AU.nb?1:0,AU.ns?1:0].join(''))}catch(e){}},get(){try{const s=localStorage.getItem(this.k)||'000';AU.mute=s[0]==='1';AU.nb=s[1]==='1';AU.ns=s[2]==='1'}catch(e){}this.ui()},
  set(k,v){AU[k]=!v;if(AU.on)(k==='nb'?AU.mb:AU.sb).gain.setTargetAtTime(v?1:0,AU.x.currentTime,.04);this.put();this.ui()},
  ui(){const b=$('snd');b.setAttribute('aria-pressed',String(!!AU.mute));b.textContent=AU.mute?'音なし':'音あり';for(const q of document.querySelectorAll('[data-sv]')){const[k,v]=q.dataset.sv.split(':');q.setAttribute('aria-pressed',String((v==='1')===!AU[k]))}}};
function setMute(m){AU.mute=m;SND.put();SND.ui();if(AU.on)AU.out.gain.setTargetAtTime(m?0:AU.V,AU.x.currentTime,.03)}
/* 効果音を一つ鳴らす。同じ音が続かないように、録音を替え、高さもわずかに散らす */
function fx(k,o={}){const A=AU.fx[k];if(AU.log)AU.log.push([G.rt,k,o.g??1,o.r??1]);if(!AU.on||AU.mute||!A||AU.x.state!=='running')return;const x=AU.x,t=x.currentTime;if(t-(AU.t0[k]??-9)<(o.gap??.032)||AU.n>26)return;AU.t0[k]=t;
  let i=A.length>1?Math.random()*A.length|0:0;if(A.length>1&&i===AU.last[k])i=(i+1)%A.length;AU.last[k]=i;const w=A[i],s=x.createBufferSource(),v=x.createGain();s.buffer=w.b;s.playbackRate.value=(o.r??1)*(o.j===0?1:1+(Math.random()*2-1)*(o.j??.035))*(!o.keep&&G.slowOn?.74:1);v.gain.value=o.g??1;s.connect(v).connect(o.dst||AU.sfx);AU.n++;s.onended=()=>{AU.n--;v.disconnect()};s.start(t+(o.t||0),w.o);if(o.dk)duck(o.dk[0],o.dk[1])}
/* 大きな一撃のあいだ、曲を引っこめて衝撃を前に出す */
function duck(k,d){if(!AU.on)return;const g=AU.dk.gain,t=AU.x.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(k,t,.006);g.setTargetAtTime(1,t+d,.09)}
/* ===== 曲の流れ ===== */
/* くり返しの始まりと終わり（秒）。録音の終わりは、始まりの直前の音へ溶けこませてある */
const BGL={boss:[6.0,66.0],boss2:[6.0,66.0],mid:[4.57896,55.10528],last:[5.85714,74.42857],road:[4.73914,60.39132],road2:[5.06896,54.72413],hub:[6.24324,58.13512],mind:[6.0,38.0]};
const BGM={cur:'',S:null,jt:0,T:{},ov:null,want:'',
  /* いま流すべき曲。null は「そのまま」、'' は「無音」 */
  pick(){const m=G.mode,B=G.boss;if(m==='title'||m==='hub'||m==='prep'&&PREP.from!=='pause'||m==='end')return'hub';if(m==='load'){this.af=0;return null}if(m==='prep')return null;if(m==='result')return AU.x.currentTime<this.jt?'':'hub';if(m==='over'||m==='win')return'';
    if(CINE.kn||B&&B.kn){this.af=1;return G.talk?'hub':''}
    if(B){if(!B.bg){if(!G.tr&&(G.talk||G.cine>0||!AR.fight()))return null;B.bg=1}this.af=0;if(G.tr)return'road';if(this.md(B))return'mid';return['gensai','rokuhi','mu'].includes(B.kd)?'last':'boss'}
    if(this.af)return null;return G.tr||G.ch<3?'road':'road2'},
  md:B=>!!G.md||!BEL[B.kd],
  play(n,o={}){const x=AU.x,b=AU.buf[n],L=BGL[n],t=x.currentTime+.04,S={n,src:[],g:x.createGain()};S.g.gain.value=o.in?0:1;if(o.in)S.g.gain.setTargetAtTime(1,t,o.in);S.g.connect(o.dst||AU.mus);
    const add=(b,v)=>{const s=x.createBufferSource(),g=x.createGain();s.buffer=b;if(L&&L[1]){s.loop=true;s.loopStart=L[0];s.loopEnd=L[1]}g.gain.value=v;s.connect(g).connect(S.g);s.playbackRate.value=o.r||1;s.start(t,o.at||0);S.src.push(s);return g};add(b,1);if(n==='boss'&&AU.buf.boss2)S.g2=add(AU.buf.boss2,0);S.r=o.r||1;return S},
  stop(S,f=.35){if(!S)return;const t=AU.x.currentTime;S.g.gain.cancelScheduledValues(t);S.g.gain.setTargetAtTime(0,t,f);for(const s of S.src)try{s.stop(t+f*6)}catch(e){}setTimeout(()=>S.g.disconnect(),f*6000+300)},
  set(n){if(n===this.want&&(n===this.cur||AU.ld[n]))return;this.want=n;if(n===this.cur)return;if(!n){this.stop(this.S,.28);this.S=null;this.cur='';return}
    const go=()=>{if(this.want!==n||this.cur===n||!AU.buf[n]||!AU.on)return;const q=this.cur;this.stop(this.S,q?.30:.1);if(this.jS&&n!=='hub'){this.stop(this.jS,.25);this.jS=null}this.S=this.play(n,{r:this.rate(n),in:n==='hub'?.9:n==='road'||n==='road2'?.25:0});this.cur=n;this.T={};this.keep()};
    if(AU.buf[n])go();else{if(performance.now()<(this.bad||0)){this.want='-';return}if(this.cur&&n!=='hub'){this.stop(this.S,.3);this.S=null;this.cur=''}AU.load(n).then(b=>b?go():(this.bad=performance.now()+20000,this.want===n&&(this.want='-')))}},
  /* 巻ごとに、速さと高さをほんの少し変える */
  rate:n=>n==='road'||n==='road2'||n==='mid'||n==='boss'?[1,.965,1.035,.95,1,.965,1.02][G.ch]||1:1,
  /* 近いうちに要る曲を先に読み、要らない曲は手放す */
  need(){const m=G.mode;if(m==='title'||m==='hub'||m==='end'||m==='result')return['hub'];if(m==='load')return[this.cur];const r=G.tr||G.ch<3?'road':'road2';if(G.tr)return[r,'hub'];const b=G.md?'mid':G.ch>5?'last':'boss',L=[this.cur];if(G.boss||G.hero.s>95||AR.on)L.push(...(b==='boss'?['boss2']:[]),b,'mind');L.push('win','lose');if(!G.boss&&!this.af)L.push(r);if(CINE.kn||G.mode==='win')L.push('hub');return L},
  keep(){const N=this.need();for(const k in AU.buf)if(!N.includes(k)&&k!==this.cur&&k!==this.want)delete AU.buf[k];for(const k of N)if(k&&!AU.buf[k]&&!AU.ld[k]){AU.load(k);break}},
  /* 勝ち名乗り・敗れたとき：一度だけ鳴らす */
  jing(n,d){if(!AU.on)return;this.stop(this.jS,.1);this.jS=null;this.jt=AU.x.currentTime+d;this.set('');AU.load(n).then(b=>{if(b&&AU.x.currentTime<this.jt-d+1.2)this.jS=this.play(n,{dst:AU.ov})})},
  to(p,v,c,k){if(this.T[k]===v)return;this.T[k]=v;const t=AU.x.currentTime;for(const q of Array.isArray(p)?p:[p]){q.cancelScheduledValues(t);q.setTargetAtTime(v,t,c)}},
  /* 毎こま：場面に合わせて、曲・こもり・速さ・音量を動かす */
  tick(){if(!AU.on)return;const B=G.boss,MI=!!MIND.on,n=this.pick();if(n!==null)this.set(n);if((this.kt=(this.kt||0)+1)%45===0)this.keep();
    const iss=KOKU.iss&&!KOKU.iss.go,sl=G.slowOn||iss||G.enS>0||!!G.less,ps=G.mode==='pause'||G.mode==='prep'&&PREP.from==='pause',tk=G.talk||G.cine>0&&!(B&&B.bg);
    let f=18000,r=1,v=1;if(ps){f=900;v=.5}else if(MI){f=420;v=.0}else if(sl){f=640;r=.62;v=.95}else if(tk&&this.cur!=='hub'){f=2400;v=.42}else if(CINE.hold>0&&B&&B.rgd&&!CINE.kn){f=900;r=.8;v=.8}
    this.to(AU.mus.gain,v*AU.MV,MI?.16:sl?.05:.12,'v');this.to(AU.lp.frequency,f,sl||MI?.05:.10,'f');this.to(AU.slp.frequency,ps?2500:G.slowOn?6500:18000,.05,'s');
    const S=this.S;if(S){if(B&&B.rgd&&!S.g2&&!B.kn&&S.n!=='hub')r*=1.045;this.to(S.src.map(s=>s.playbackRate),S.r*r,sl?.07:.10,'r');if(S.g2)this.to(S.g2.gain,B&&B.rgd&&!B.kn?1:0,.5,'l')}
    /* 自分だけの世界：水と鐘の曲に入れ替わる */
    if(MI&&!this.ov&&AU.buf.mind)this.ov=this.play('mind',{dst:AU.ov,in:.5});else if(!MI&&this.ov){this.stop(this.ov,.25);this.ov=null}if(this.ov)this.to(this.ov.g.gain,ps?.4:1,.4,'o')}};
/* ===== 効果音：ゲームの各所から名前で呼ぶ ===== */
const SFX={
  /* 刀 */
  swish(){fx('swish')},whoosh(){fx('whoosh')},slash(h){fx(h?'slashH':'slash')},crit(){fx('crit',{g:.9})},draw(){fx('draw',{keep:1})},sheath(){fx('sheath')},iss(){fx('iss',{keep:1,j:.01})},chin(){fx('chin',{keep:1,j:0})},glint(){fx('glint',{keep:1,j:.01})},
  koku(n,cr){fx(cr?'kokuC':'koku',{keep:1,j:.012,r:Math.pow(1.0595,Math.min(n,16)*.45),g:.92+.012*Math.min(n,14),gap:.02,dk:[.7,.05]})},issHit(n){fx('issHit',{keep:1,g:.86+.02*Math.min(n||0,8),dk:[.28,.42]})},
  /* 当たる・受ける・弾く */
  hit(k=1){fx('hit',{g:.72+.28*k})},heavy(){fx('heavy',{dk:[.5,.16]})},hurt(){fx('hurt',{dk:[.45,.25]})},guard(k=1){fx(k>=2?'guardH':'guard',{dk:k>=2?[.55,.14]:null})},parry(){fx('parry',{keep:1,dk:[.38,.24]})},tink(){fx('tink')},star(){fx('star')},
  brk(){fx('brk')},boom(){fx('boom',{dk:[.45,.30]})},pil(){fx('pil')},puff(){fx('puff')},fire(){fx('fire')},beam(){fx('beam',{dk:[.6,.2]})},ice(){fx('ice')},
  /* 流派：刀のあとに残る音。強い一太刀ほど大きい */
  elm(el,b){if(el==='water'&&b){fx('waterB',{gap:.16,dk:[.72,.18]});return}fx({water:'water',fire:'elfire',thunder:'thunder',wind:'wind',ice:'elice'}[el]||'earth',{g:b?1.12:.82})},
  /* 体 */
  jump(p=1){fx('jump',{r:p<1?.66:1,g:p<1?1.5:1})},jump2(){fx('jump2')},land(){fx('land')},skid(){fx('skid')},step(){fx(G.ch===4&&!G.tr?'stepS':'step',{j:.06})},dodge(){fx('dodge')},
  /* 遅れる世界 */
  slowOn(){fx('slowOn',{keep:1,j:0})},slowOff(){fx('slowOff',{keep:1,j:0})},just(){fx('just',{keep:1,j:0,dk:[.4,.5]})},
  /* 合図：高い鉦は受けられる、低い太鼓はよける */
  tel(k){fx(k==='hi'?'telH':'telL',{keep:1,j:.008})},big(){fx('big',{keep:1,dk:[.6,.35]})},
  /* 声：人でない相手だけ、体の大きさで低くなる */
  roar(k){const r={guren:1,rikishi:1.1,karakuri:.72,warai:1.16,mikoshi:1.28,rokuhi:.86,mu:.62}[k];if(r)fx('roar',{keep:1,r,j:.02,g:1.05,dk:[.4,.6]})},
  /* 拠点・手に入れる */
  ok(){fx('ok',{keep:1,j:0})},page(){fx('page')},get(){fx('get',{keep:1,j:0})},up(){fx('up',{keep:1,j:0})},forge(){fx('forge',{keep:1});fx('forge',{keep:1,t:.20,gap:0,r:1.03,g:.85})},hen(){fx('hen',{keep:1,j:0,dk:[.5,.9]})},art(){fx('art',{keep:1,j:0,dk:[.55,.4]})},
  drop(r){fx('drop'+clamp(r|0,0,3),{keep:1,j:0})},
  win(){BGM.jing('win',6.2)},lose(){BGM.jing('lose',7)},
};
/* 最初に触れたとき、音の入り口を開ける（画面に触れるまで音を出せない決まりのため） */
for(const e of['pointerup','touchend','keydown','click'])addEventListener(e,()=>{if(!document.hidden)audioStart()},{passive:true,capture:true});
addEventListener('load',()=>setTimeout(()=>{AU.loadFx();AU.load('hub')},1200));
