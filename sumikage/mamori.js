'use strict';
window.VER=57;
/* ===== 守り：落ちにくくする・落ちても続きから =====
   1) 絵は、描く側へ渡し終えたら手元の分を捨てる
   2) 使い終えた形や材を、場面の変わり目でまとめて捨てる
   3) いま何をしているかを残しておき、止まった時は、その場所から始められるようにする
   4) くり返し止まる端末では、自動で軽い画質にする */
function clampLv(v){return Math.max(0,Math.min(2,v|0))}
/* lv 1＝絵と曲だけ軽く（スマホは見た目が変わらないので、はじめからこれ）、2＝画面の細かさも下げる */
const LT0=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1?1:0;
const LITE={k:'sumikage.lite',lv:(()=>{try{return Math.max(LT0,clampLv(localStorage.getItem('sumikage.lite')))}catch(e){return LT0}})(),get on(){return this.lv>0},
  set(v,auto){this.lv=Math.max(LT0,clampLv(v));try{localStorage.setItem(this.k,String(this.lv));if(!auto)localStorage.setItem('sumikage.lite.m','1')}catch(e){}this.ui();if(!auto&&window.G_RDY)resize()},
  man(){try{return localStorage.getItem('sumikage.lite.m')==='1'}catch(e){return false}},
  ui(){for(const b of document.querySelectorAll('[data-lt]'))b.setAttribute('aria-pressed',String((b.dataset.lt==='1')===(this.lv>1)))},
  /* 軽い画質では、絵を半分の大きさにして渡す */
  img(im,min=700){if(!this.on||!im.width||Math.max(im.width,im.height)<min)return im;const c=document.createElement('canvas');c.width=im.width>>1;c.height=im.height>>1;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,0,0,c.width,c.height);return c}};
/* 絵を渡す。渡し終えたら、手元のふくらんだ絵を手放す */
function GIVE(t,im){const s=LITE.img(im);t.image=s;t.needsUpdate=true;t.onUpdate=()=>{t.onUpdate=null;const q=t.source.data;if(!q||!q.width)return;t.source.data={width:q.width,height:q.height,data:null};for(const i of[q,im]){if(i.tagName==='CANVAS')i.width=i.height=1;else if(i.tagName==='IMG'){i.onload=i.onerror=null;i.removeAttribute('src')}}};return t}
/* --- 場面の変わり目の大そうじ --- */
const SOJI={R:new Set(),
  init(){const R=this.R;for(const C of[THREE.BufferGeometry,THREE.Material]){const P=C.prototype,a=THREE.EventDispatcher.prototype.addEventListener,d=THREE.EventDispatcher.prototype.dispatchEvent;P.addEventListener=function(t,f){if(t==='dispose')R.add(this);return a.call(this,t,f)};P.dispatchEvent=function(e){if(e.type==='dispose')R.delete(this);return d.call(this,e)}}},
  /* 見えている物につながっていない形と材を捨てる。同じ仕掛けの最後の一つは、作り直しに時間がかかるので残す */
  go(){MAMO.n++;MAMO.beat();PU3.drop([G.md,G.tr&&G.tr.L&&G.tr.L.who,MS.on&&MS.on.def.boss]);const U_=new Set(),add=r=>r&&r.traverse(o=>{if(o.geometry)U_.add(o.geometry);for(const m of[o.material,o.customDepthMaterial,o.customDistanceMaterial])if(m)for(const q of Array.isArray(m)?m:[m])U_.add(q)});
    add(G.scene);add(INK.sc);if(MIND.W)for(const k in MIND.W){const v=MIND.W[k];if(v&&v.isObject3D)add(v)}for(const k in B3.D)U_.add(B3.D[k].g);for(const k in GCACHE)U_.add(GCACHE[k]);for(const k in SHARED)U_.add(SHARED[k]);
    let n=0;for(const o of[...this.R]){if(U_.has(o))continue;if(o.isMaterial){const p=renderer.properties.get(o).currentProgram;if(!p||p.usedTimes<2)continue}o.dispose();n++}return n}};
SOJI.init();
/* --- いま何をしているか --- */
const MAMO={k:'sumikage.run',h:'sumikage.log',t0:Date.now(),n:0,f:60,last:null,st:'on',mo:'',er:'',bad:0,
  rd(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},wr(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},
  where(){const m=G.mode,b=G.boss;if(m==='title')return'題の画面';if(m==='hub'||m==='prep'&&PREP.from!=='pause')return'荒れ寺';const s=MS.on?'任務「'+MS.on.def.nm+'」':G.tr?'修行':CH[G.ch]?CH[G.ch].no+(G.hf?'・下':'・上'):'';return s+(G.loading?' 読み込み中':b&&!b.dead?' '+(NAME[b.kd]||'ボス')+'戦':m==='result'?' 結果':m==='win'?' 勝った所':'')},
  /* 前回の終わり方を見る */
  boot(){const p=this.rd(this.k),L=this.rd(this.h)||[];if(p&&p.st&&p.st!=='off'){const e={at:p.t,k:p.st,w:p.w,up:p.up,n:p.n,f:p.f,q:p.q,pl:p.pl,L:p.L|0,mo:p.mo||'',er:p.er||''};if(Date.now()-p.t<864e5*3){L.push(e);while(L.length>12)L.shift();this.wr(this.h,L);this.last=e}}
    this.log=L;const D=L.filter(e=>Date.now()-e.at<864e5*2&&(e.k==='gl'||e.pl));if(!LITE.man()&&D.length>LITE.lv&&LITE.lv<2){LITE.set(Math.min(2,D.length),1);this.auto=1}this.beat()},
  beat(st){if(this.st==='gl')return;if(st)this.st=st;if(!window.G_RDY&&st!=='gl')return this.wr(this.k,{t:Date.now(),st:document.hidden?'off':'on',w:'読み込み中',up:0,n:0,pl:0,L:LITE.lv});let w='';try{w=this.where()}catch(e){}this.wr(this.k,{t:Date.now(),st:this.st,w,up:Math.round((Date.now()-this.t0)/6e4),n:this.n,f:Math.round(this.f),q:+qual.toFixed(2),pl:G.mode==='play'||G.mode==='load'||G.mode==='win'?1:0,L:LITE.lv,mo:this.mo,er:this.er})},
  /* 大きな演出が始まる瞬間に、しるしを残す。落ちた時に、何の最中だったかが分かる */
  tick(){const m=KIT.on?'鍛冶の演出':KIM.on?'必殺技の演出':MIND.on?'明鏡止水':$('cut').className==='on'?'変身の演出':$('vs').className.includes('on')?'名乗り':G.talk?'会話':G.enS>0||G.slowOn?'スロー中':'';if(m!==this.mo){this.mo=m;this.beat()}},
  /* 端末が、知らせずに描画だけを止めることがある。時どき1点だけ読んで、真っ黒のままなら開きなおす */
  look(){const g=renderer.getContext();let d=g.isContextLost();if(!d){const p=new Uint8Array(4);g.readPixels(2,2,1,1,g.RGBA,g.UNSIGNED_BYTE,p);d=p[3]===0}this.bad=d?this.bad+1:0;if(this.bad>1){this.bad=0;canvas.dispatchEvent(new Event('webglcontextlost',{cancelable:true}))}},
  ua(){const u=navigator.userAgent,v=/Version\/([\d.]+)/.exec(u)||/OS ([\d_]+) like/.exec(u)||/Chrome\/(\d+)/.exec(u);return(v?v[1]:'?')+'・'+screen.width+'x'+screen.height+'@'+(devicePixelRatio||1)},
  why(e){return(e.k==='gl'?'描画が停止':'急に終了')+(e.mo?'・'+e.mo:'')},
  txt(){const L=this.log||[],e=L[L.length-1];if(!e)return'';const d=new Date(e.at),z=n=>String(n).padStart(2,'0');return`止まった記録 ${L.length}回。最後は ${d.getMonth()+1}/${d.getDate()} ${d.getHours()}:${z(d.getMinutes())}、${e.w}（${this.why(e)}、開いて${e.up}分、場面${e.n}、毎秒${e.f}こま、質${e.q}${e.L>1?'、軽い画質':''}${e.er?'、'+e.er:''}、${this.ua()}、版${window.VER}）`}};
/* --- 途中から --- */
const RSM={k:'sumikage.res',d:null,t:0,
  put(force){if(G.mode!=='play'&&G.mode!=='pause'&&G.mode!=='over'&&G.mode!=='overS'&&!force||G.tr||G.loading||!SAVE.d.rp)return;const H=G.hero;const o={at:Date.now(),c:G.ch,hf:G.hf?1:0,cp:G.cp,sc:G.score,rt:Math.round(G.runT),fl:G.falls,mc:G.maxCombo,dg:G.dodges,dn:G.dan,hp:Math.max(3,H.hp|0),sn:G.seen?1:0,rd:G.raid||null,ms:MS.on?MS.on.id:null,w:MAMO.where(),b:AR.fight()&&G.boss&&!G.boss.dead&&G.boss.st!=='dead'&&!G.md&&!G.bi?[G.boss.kd,G.boss.r2|0,+(Math.max(0,G.boss.hp)/G.boss.max).toFixed(2)]:null,tr:this.d&&G.rt-this.t0<45?this.d.tr|0:0};this.d=o;MAMO.wr(this.k,o)},
  /* 落ちた時に戦っていた大ボスは、残りの体力から。赤鬼は、二本目だったなら二本目から */
  boss(b){const q=this.bk;this.bk=null;if(!q||q[0]!==b.kd||G.tr||!AR.on)return;if(q[1]&&b.two){b.r2=1;b.rgd=1;b.r2t=0;WAZA.mark2(b)}b.hp=b.max*clamp(q[2]+.05,.15,1)},
  clr(){this.d=null;this.bk=null;try{localStorage.removeItem(this.k)}catch(e){}},
  get(){const o=this.d||MAMO.rd(this.k);if(!o||Date.now()-o.at>864e5||(o.tr|0)>1||!CH[o.c])return null;const s=SAVE.d;if(!o.ms&&!o.rd&&!s.done&&(o.c>s.ch||o.c===s.ch&&o.hf>(s.hf?1:0)))return null;if(o.ms&&!MSN[o.ms])return null;return o},
  async go(){const o=this.get();if(!o)return openHub();o.tr=(o.tr|0)+1;this.d=o;this.t0=G.rt;MAMO.wr(this.k,o);if(o.ms)return MS.go(o.ms);
    await openChapter(o.c,{half:o.hf,nointro:1,raid:o.rd||undefined});if(G.mode!=='play')return;Object.assign(G,{cp:o.cp,score:o.sc,runT:o.rt,falls:o.fl,maxCombo:o.mc,dodges:o.dg,dan:o.dn||1,seen:o.sn});for(const a of AREAS)if(!a.boss&&a.s<o.cp-1)a.done=1;if(ROAD[o.c])for(const r of ROAD[o.c])r.d=r[0]<o.cp-3?1:r.d;G.hero.reset(o.cp>164?168:o.cp);G.hero.hp=Math.min(ST.mhp,Math.max(o.hp,Math.ceil(ST.mhp*.6)));G.cs=null;this.t=0;this.bk=Array.isArray(o.b)?o.b:null;G.hint(this.bk?'相手の残りの体力から、つづける':'止まった所の、少し前から',4)}};

addEventListener('error',e=>{if(e.message)MAMO.er=(String(e.message)+' '+String(e.filename||'').split('/').pop().split('?')[0]+':'+(e.lineno||0)).slice(0,110)});
