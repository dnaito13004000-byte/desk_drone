'use strict';
/* ===== 一ノ巻の地図：峠のあちこちに任務がある。門の手形が三枚そろうと、鬼の門が開く ===== */
const TGN=3;
const MSN={
 yoru:{h:'夜',nm:'狐の夜道',sub:'夜襲',x:33,y:37,tg:1,night:1,s0:54,foes:['kitsune','chochin','kunoichi'],gear:'h',rw:{yo:5,men:3},su:130,st:5,
  txt:'灯りの消えた峠道。石灯籠を五つともして、朝を呼べ。',how:'灯籠を斬るとともる。ともすたびに、闇の中から囲まれる。',
  va:{fog:0x77839f,sky:0x1d2440,sun:[-.12,.27,24],sc:0xf3efe0,fr:66,sl:[.60,.72,1],kb:1.25,mt:[0x3d4562,0x4a5473,0x59648a],gr:[[30,84,0,0],[84,94,0,1.4],[94,120,1.4,1.4],[123.4,150,1.4,1.4],[150,160,1.4,.4],[160,204,.4,.4]],ki:[[73,2.6,2.8,0],[108,4.1,2.6,.3],[121.7,3.6,2.4,.3],[143,4.2,2.8,.4]],grass:{r:[31,203],c:[.20,.24,.24,.09,.10,.10]}},
  in:[['','日が落ちると、峠の灯籠は、ひとりでに消えるという。'],['hero','（まっ暗だ……。音だけが、する）'],['','闇の中で、狐の目が、いくつも光った。']],
  out:[['','五つ目の灯がともると、東の空が白んだ。'],['hero','灯籠の中に……手形だ。隠してあったんだ。']]},
 goei:{h:'荷',nm:'荷車の護衛',sub:'護衛',x:45,y:76,tg:1,s0:54,foes:['kitsune','bakudan','yari','rikishi'],gear:'g',rw:{tsuna:5,yaku:3},su:130,st:5,bgm:'mid',
  txt:'ふもとへ米を運ぶ荷車を、峠の向こうまで守り抜け。',how:'敵は、おまえではなく荷車をねらう。近くにいれば、車は進む。',
  va:{fog:0xdfe3d6,sky:0x9fbccf,sun:[.10,.30,24],sc:0xfff4d8,fr:88,sl:[1,.94,.82],kb:1.05,gr:[[30,100,0,0],[100,112,0,2.4],[112,204,2.4,2.4]],ki:[[72,2.5,2.9,0],[88,3.0,2.6,.3],[133,5,2.8,.6]]},
  in:[['rikishi','ちいさいの、いいところに来た。この米を、ふもとの村まで運びたい。'],['rikishi','わしが引く。おまえは、寄ってくるやつを追い払え。'],['hero','はい。一粒も、落とさせません。']],
  out:[['rikishi','着いたぞ！　米も、わしも、無傷じゃ。'],['rikishi','礼だ。門の手形を、一枚やろう。……なに、旦那には、わしから言うておく。']]},
 oni:{h:'狸',nm:'逃げ狸',sub:'追跡',x:55,y:42,tg:1,need:1,s0:54,foes:['tanuki','kitsune','kusari'],gear:'o',rw:{zeni:6,men:2},su:130,st:4,bgm:'mid',
  txt:'手形をくわえて逃げる狸を、つかまえろ。五太刀で音を上げる。',how:'足では追いつけない。「遅」なら、おまえのほうが速い。',
  va:{fog:0xe6e0c4,sky:0xb9cfc2,sun:[-.05,.28,26],sc:0xfff1cf,fr:84,sl:[1,.88,.66],kb:1.05,gr:[[30,78,0,0],[81.4,104,0,0],[104,112,0,1.6],[115.4,140,1.6,1.6],[143.4,168,1.6,1.6],[168,176,1.6,.6],[176,204,.6,.6]],ki:[[66,2.6,2.8,0],[79.7,2.6,2.4,.2],[96,3.0,2.8,.3],[113.7,4.0,2.4,.3],[130,4.4,2.8,.3],[141.7,4.2,2.4,.3],[158,4.6,2.8,.3]]},
  in:[['','道ばたで、狸が手形をかじっている。目が合った。'],['hero','あっ……！　待て！']],
  out:[['','狸は、しょんぼりと手形を置いた。腹が、ぐうと鳴った。'],['hero','……おにぎり、半分あげる。もう、盗っちゃだめだよ。']]},
 gun:{h:'群',nm:'峠の大群',sub:'大群',x:66,y:72,tg:1,need:1,s0:112,foes:['kitsune','bakudan','yari','rikishi','onimusha'],gear:'a',rw:{tsuna:4,yaku:3,tetu:3},su:160,st:6,bgm:'mid',
  txt:'関の土俵へ、面の者が押し寄せる。五十の敵を、一人でしのげ。',how:'囲まれる前に、まとめて刻む。十人倒すごとに、巻物が落ちる。',
  va:{fog:0xe89a68,sky:0x8a3b34,sun:[-.04,.13,44],sc:0xd23a28,fr:80,sl:[1,.46,.20],kb:1.15},
  in:[['','地鳴りがする。坂の下から、面、面、面。'],['rikishi','ちいさいの！　わしは反対側を止める。こっちは、まかせた！'],['hero','（数えるな。一人ずつ、一人ずつ……）']],
  out:[['','最後の面が割れて、峠に風の音がもどった。'],['rikishi','……五十人。ほんとうに、一人でやったのか。手形、持っていけ。おまえのもんだ。']]},
 iwa:{h:'力',nm:'岩鉄、本気の一番',sub:'一騎打ち',x:74,y:32,tg:1,need:2,s0:100,foes:['kitsune','rikishi'],boss:'rikishi',ms_:{rikishi:{v:20,pw:22,hx:2.3,two:1}},gear:'k',rw:{tsuna:3,tetu:5,hi:1},su:180,st:8,
  txt:'関守が、まわしを締め直して待っている。今度は、手加減なし。',how:'体が硬い。切れ味 20 で刃が通る。弾きと兜割りでも割れる。',
  va:{fog:0xcfd6cf,sky:0x8ea7b4,sun:[.08,.26,26],sc:0xfff2d6,fr:80,sl:[1,.90,.76],kb:1.05},
  talk:{pre:[['rikishi','来たか、ちいさいの。……この前は、片手で相手をした。',{s:'b1',nb:1}],['hero','えっ。'],['rikishi','旦那に会うなら、わしの本気を越えていけ。越えられんなら、越えんでいい。それが、命のためじゃ。'],['hero','……お願いします！',{i:'hero2',x:1}]],post:[['rikishi','参った！　今度は、ほんとうに参った！',{s:'k1',nb:1}],['rikishi','その目なら、旦那もよろこぶ。……おい、泣いとるのか。'],['hero','泣いてません。汗です。'],['rikishi','はっは！　わしもじゃ！']]}},
 kou:{h:'鉱',nm:'赤鉄の谷',sub:'採掘',x:29,y:13,s0:54,foes:['rikishi','deku','kitsune'],rw:{},su:60,st:3,T:100,
  txt:'赤い鉄が眠る谷。岩を斬って、赤鉄を掘り出せ。何度でも来られる。',how:'九つの岩、百秒。大きな一撃ほど早く割れる。',
  va:{fog:0xd0ab86,sky:0x8f6a55,sun:[.12,.22,26],sc:0xf0d3a0,fr:64,sl:[1,.72,.44],kb:1.1,mt:[0x7a5a48,0x8c6a54,0xa07c62],grass:{r:[31,203],c:[.46,.34,.20,.20,.13,.07]}}}};
/* 地図に出るほかの場所 */
const MPL={tera:{h:'寺',nm:'荒れ寺',x:8,y:84,ty:'t'},seki:{h:'関',nm:'峠の関',sub:'終えた道',x:23,y:66,ty:'s',sm:'峠のふもと',tx:'岩鉄の関所。狐面衆と爆破屋が、まだうろついている。',mt:['men','yaku']},chiku:{h:'竹',nm:'竹林',sub:'修行',x:11,y:40,ty:'c'},mon:{h:'門',nm:'鬼の門',sub:'大ボス',x:92,y:17,ty:'b'},saki:{h:'道',nm:'二ノ巻へ',x:91,y:60,ty:'r',to:1,tx:'峠を越えた先に、黄金の竹林がひろがっている。'}};
/* 巻ごとの地図。札が三枚そろうと、大ボスの門が開く */
const RGN=[{no:'一ノ巻',pl:MPL,tk:'手形',tn:'門の手形',go:'鬼の門が開いた！',cl:'門をくぐる',bs:'guren',tx:'赤鬼・紅蓮丸。肌は岩より硬く、一度倒しても立ち上がる。',f:'yoru',k:[1.7,.32],nd:[8,6]}];
const MS={on:null,sel:'yoru',rg:0,
  d(){return SAVE.d.ms||(SAVE.d.ms={})},n(id){return(this.d()[id]||{}).n|0},list(r){return Object.keys(MSN).filter(k=>(MSN[k].rg|0)===r)},tg(r=this.on?this.on.def.rg|0:this.rg){return this.list(r).filter(k=>MSN[k].tg&&this.n(k)).length},
  open_(id){const D=MSN[id];return!D.need||this.tg(D.rg|0)>=D.need},
  /* 手形が増えるほど、敵も強くなる */
  k(){const q=RGN[this.on.def.rg|0].k;return(q[0]+q[1]*Math.min(5,this.tg()))*(this.on.def.hm||1)},
  /* 任務で要る守り。足りないと、一撃が重い */
  nd(){const q=RGN[this.on.def.rg|0].nd;return q[0]+q[1]*Math.min(4,this.tg())},
  /* ---- 出かける ---- */
  async go(id,sv){const D=MSN[id],rg=this.rg=D.rg|0;if(G.loading)return;G.loading=true;G.mode='load';hide();stage.classList.remove('play');const cu=$('cur');$('cun').textContent=RGN[rg].no+'・'+D.sub;$('cut2').textContent=D.nm;cu.classList.add('on');cu.classList.remove('pro');
    try{const need=[...D.foes,...(id==='goei'?['rikishi']:[]),...(D.boss&&!PU3[D.boss]?[D.boss]:[])];await wait(480);clearWorld();SHU.clear();G.raid=null;G.hf=0;G.md=D.boss||null;dropSpr(need);B3.drop(D.boss?[D.boss]:[]);await Promise.all([...new Set(need)].map(loadSpr));await wait(30);G.ch=rg;G.bi=0;G.seen=0;HUB.b0=0;buildStage(G.scene,rg,D.va);SOJI.go();this.begin(id,sv||{});Object.assign(G,{score:0,combo:0,maxCombo:0,dodges:0,hits:0,runT:0,falls:0,cp:D.s0,gotS:0,gotI:0,gotM:{},justs:0,art:.5,loop:RPG.d.loop,dan:1,spn:0});placeItems();SP.grow();RPG.calc();EV.clear();G.hero.reset(D.s0);TR.warm(SP.el());G.cs=null;orbs();resize();if(D.boss)await Promise.race([B3.want().catch(()=>0),wait(7000)]);G.step(.016);G.draw();await wait(1100);cu.classList.remove('on');G.mode='play';stage.classList.add('play');$('hint').classList.remove('on');G.introT=1;G.loading=false;if(D.boss)B3.want().then(()=>MIND.pre());CINE.want(['h'+CINE.lvl(),CINE.fierce(),...(D.boss?[D.boss]:[])]);CINE.op=0;G.cs=null;if(D.in)say(D.in,()=>{banner(D.sub,D.nm);G.later(2.2,()=>G.hint(D.how,6.5))});else{banner(D.sub,D.nm);G.later(2.2,()=>G.hint(D.how,6.5))}}
    catch(e){console.error(e);this.clear();G.loading=false;$('cut2').textContent='読み込みに失敗しました';await wait(1500);cu.classList.remove('on');openHub()}},
  begin(id,sv){const D=MSN[id];G.ms_=D.ms_||null;const ms=MID[D.rg|0].s;AREAS=D.boss?[{s:ms,boss:true,mid:1,lock:[ms-6,ms+6]}]:[];this.on={id,def:D,t:0,sv,o:[],w:0};this['i_'+id]?.(this.on);this.hud()},
  retry(){const S=this.on,id=S.id,sv=S.sv;clearWorld();this.begin(id,sv);EV.clear();G.hero.reset(S.def.boss?MID[S.def.rg|0].s-.9:sv.s??S.def.s0);placeItems();G.cs=null;G.mode='play';hide();stage.classList.add('play');$('hint').classList.remove('on')},
  clear(){const S=this.on;this.on=null;G.ms_=null;$('msn').className='';dkOff();if(!S)return;for(const o of S.o){if(o.free)o.free();else if(o.parent){o.removeFromParent();if(o.own)o.geometry.dispose()}}},
  add(m){G.scene.add(m);this.on.o.push(m);return m},
  /* ---- 毎こま ---- */
  step(dt){const S=this.on;if(!S||G.mode!=='play')return;const q=this['s_'+S.id];if(!G.talk&&!S.end){S.t+=dt;q&&q.call(this,S,dt)}this.hud()},
  swing(h,a){const S=this.on;if(!S||S.end||AR.on)return;const q=this['h_'+S.id];q&&q.call(this,S,h,a)},
  killed(f){const S=this.on;if(!S||S.end)return;const q=this['k_'+S.id];q&&q.call(this,S,f)},
  /* まわりの暗さ。明るい所は、いつも忍者のまわり */
  dark(k){const e=$('dark'),H=G.hero;e.classList.toggle('on',k>.02);e.style.opacity=clamp(k).toFixed(2);PATH.pos(H.s,0,H.y+1.1,_v);_v.project(cam);e.style.setProperty('--x',((_v.x+1)*50).toFixed(1)+'%');e.style.setProperty('--y',((1-_v.y)*50).toFixed(1)+'%')},
  /* 道の上の、あいている場所 */
  at(s){s=clamp(s,40,198);if(groundY(s)>-20&&groundY(s-.6)>-20&&groundY(s+.6)>-20)return s;for(let i=.5;i<6;i+=.5)for(const q of[s-i,s+i])if(groundY(q)>-20&&groundY(q-.8)>-20&&groundY(q+.8)>-20)return q;return s},
  /* 囲まれて戦う場所は、穴をまたがない。足りない幅は、反対側へ広げる */
  ring(s,w){const R=[];for(const g of GROUND){const q=R.at(-1);if(q&&g[0]-q[1]<.06)q[1]=g[1];else R.push([g[0],g[1]])}const q=R.find(q=>s>=q[0]-.5&&s<=q[1]+.5)||R.reduce((a,b)=>Math.abs((a[0]+a[1])/2-s)<Math.abs((b[0]+b[1])/2-s)?a:b),lo=Math.max(40,q[0]+.6),hi=Math.min(198,q[1]-.6);let L=s-w,r=s+w;if(L<lo){r+=lo-L;L=lo}if(r>hi){L-=r-hi;r=hi}return[Math.max(lo,L),r]},
  spawn(L){for(const x of L)G.spawn([x[0],this.at(x[1]),x[2]])},
  /* ---- 終わり ---- */
  win(){const S=this.on,D=S.def;if(S.end)return;S.end=1;G.lock=null;for(const f of[...G.foes])if(!f.boss)G.breakFoe(f,1);G.hero.inv=9;const go=()=>{G.hero.inv=9;G.mode='win';G.wT=0;G.area=null;SFX.win()};G.later(.9,()=>D.out?say(D.out,go):go())},
  fail(t){const S=this.on;if(S.end||G.mode!=='play')return;S.end=1;S.fl=t;G.hero.dead=true;G.gameOver();const e=$('ovm');e.innerHTML='';const b=document.createElement('b');b.textContent=S.def.nm;e.append(b,t)},
  /* 結果：手形と素材 */
  result(){const S=this.on,D=S.def,r=this.d(),q=r[S.id]||(r[S.id]={n:0}),first=!q.n;G.mode='result';const t=G.runT;q.n++;q.b=Math.min(q.b||1e9,Math.round(t));const d=RPG.d;RPG.gain(D.su*(first?1:.6),G.hero.s,G.hero.y+2);d.st+=first?D.st:Math.ceil(D.st*.6);for(const k in D.rw)RPG.mat(k,first?D.rw[k]:Math.ceil(D.rw[k]*.6));let ge=null;if(D.gear&&(first||Math.random()<.35)){ge=RPG.make(D.gear,first?1:RPG.rare(1),Math.max(2,RPG.lv()+this.tg()*.5|0));d.bag.push(ge);if(!RPG.on(ge.t)){d.eq[ge.t]=ge.id;RPG.calc()}}
    const R_=['未熟','及第','見事','天晴','神業'],pt=(G.maxCombo>=12)+(G.maxCombo>=25)+(G.falls===0)+(G.dodges>=4||(G.justs||0)>=2)+(G.hits>0&&t<(D.T?999:240)),rk=D.rk?clamp(D.rk(S),0,4):clamp(pt-1,0,4);q.r=Math.max(q.r|0,rk);const RG=RGN[D.rg|0];$('rch').textContent=RG.no+'　'+D.nm;$('rk').textContent=R_[rk];
    $('rs').innerHTML=[['時間',`${t/60|0}分${String(t%60|0).padStart(2,'0')}秒`],['最大連撃',G.maxCombo],...(G.falls?[['やり直し',G.falls]]:[]),['墨',`+${(G.gotS||0).toLocaleString()}`]].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')+`<div class="wd"><dt>素材</dt><dd class="mts">${Object.keys(G.gotM||{}).map(k=>matB(k,'+'+G.gotM[k])).join('')||'なし'}</dd></div>`+(ge?`<div class="wd"><dt>品</dt><dd class="r${ge.r} ge">${RPG.nm(ge)}<small>${RPG.base(ge)}</small></dd></div>`:'');
    const n=this.tg();$('newa').innerHTML=D.tg&&first?`<b>${RG.tk}「${D.h}」</b> を手に入れた（${Math.min(n,TGN)}／${TGN}）${n===TGN?`　<b>${RG.go}</b>`:''}`:'';$('best').textContent=q.n>1?`最速 ${q.b/60|0}分${String(q.b%60).padStart(2,'0')}秒`:'';$('again').textContent='寺へもどる';$('amap').hidden=false;SAVE.put();$('res').classList.add('on');stage.classList.remove('play')},
  hud(){const S=this.on,e=$('msn');if(!S||S.def.boss&&!S.def.hud){if(e.className)e.className='';return}const q=this['t_'+S.id].call(this,S),k=q.join('|');if(k!==this.hk||!e.className){this.hk=k;e.className=S.end?'':'on';e.innerHTML=`<b>${q[0]}</b>${q[1]!=null?`<i><s style="transform:scaleX(${clamp(q[1])})"></s></i>`:''}${q[2]?`<small>${q[2]}</small>`:''}`}},

  /* ===== 夜道：灯籠を五つ ===== */
  i_yoru(S){const P=[66,88,109,133,160];S.sv.lit=S.sv.lit||0;S.tg=P.map((s,i)=>{const b=new Bake();toroG(b);const m=this.add(new THREE.Mesh(b.geo(),SHARED.shm||(SHARED.shm=inkMat({}))));m.own=1;const d=-.55,y=groundY(s);PATH.pos(s,d,y,m.position);m.rotation.y=PATH.ang(s);m.scale.setScalar(1.12);const f=orbM('fire',.8);PATH.pos(s,d+.05,y+1.44,f.position);this.add(f);const on=i<S.sv.lit;f.visible=on;return{s,y,m,f,on}});S.dk=.95},
  s_yoru(S,dt){const H=G.hero;for(const t of S.tg){t.f.quaternion.copy(cam.quaternion);if(t.on&&Math.random()<dt*5)FX.p(t.s+R(-.2,.2),t.y+1.6,-.4,{vy:R(.5,1.2),g:-.4,c:'fire',sz:R(.02,.05),life:R(.4,.9)})}
    const n=S.tg.filter(t=>t.on).length,near=S.tg.some(t=>t.on&&Math.abs(t.s-H.s)<8),want=S.end?0:(.97-.07*n)-(near?.22:0)-(G.slowOn?.10:0);S.dk=damp(S.dk,want,3,G.rdt);this.dark(S.dk);
    for(const f of G.foes)if(!f.boss&&!f.dead)f.pu.u.gl.value.set(.50,.66,1.,.30+.10*Math.sin(G.rt*3+f.s));
    /* ともすと囲まれる。波が切れるまで、先へは行けない */
    if(S.wv&&!G.foes.some(f=>!f.dead)){S.wi++;if(S.wi<S.wv.length)this.spawn(S.wv[S.wi]);else{S.wv=null;G.lock=null;S.sv.s=H.s;S.sv.lit=n;if(n>=5)this.win();else{$('go').classList.add('on');G.later(2.4,()=>$('go').classList.remove('on'))}}}
    /* 道中の影 */
    if(!S.wv&&!S.end){S.am=(S.am||0)-dt;if(S.am<0&&H.sv>2&&G.foes.length<2){S.am=R(3.5,6);this.spawn([['kitsune',this.at(H.s+H.face*R(5,8)),{from:'drop'}]])}}},
  h_yoru(S,h,a){if(S.wv)return;for(const t of S.tg)if(!t.on&&Math.abs(t.s-h.s-h.face*.6)<a.r+.3){t.on=true;t.f.visible=true;SFX.fire();SFX.elm('fire',1);G.jolt(.3,h.face,.6);FX.splash(t.s,t.y+1.4,22,'fire',6,0,.35);const n=S.tg.filter(q=>q.on).length,s=t.s,L=s-9,r=s+9,k=n-1;G.pop(`灯 ${KN[n]}／五`,t.s,t.y+2.9,'g',1);G.lock=this.ring(s,9);S.wi=0;const W=[[['kitsune',s-5],['kitsune',s+5]],[['chochin',s+6],['kitsune',s-6,{from:'drop'}]],[['kunoichi',s-5],['kitsune',s+5],['chochin',s+7]],[['kitsune',s-3,{from:'drop'}],['kitsune',s+4,{from:'drop'}],['kunoichi',s+7]],[['chochin',s-7],['chochin',s+7],['kunoichi',s+3,{from:'drop'}]],[['kunoichi',s-6],['kunoichi',s+6],['kitsune',s,{from:'drop',el:1}]]];S.wv=[[W[0],W[1]],[W[1],W[2],W[0]],[W[2],W[3],W[1]],[W[3],W[4],W[2]],[W[4],W[2],W[5],W[3]]][k];G.later(.35,()=>{if(this.on===S&&S.wv)this.spawn(S.wv[0])});return}},
  t_yoru(S){const n=S.tg.filter(t=>t.on).length;return[`灯 ${KN[n]}／五`,n/5,S.wv?'囲まれた！':'灯籠を斬ってともす']},

  /* ===== 護衛：荷車 ===== */
  i_goei(S){const b=new Bake(),o={jit:.04},W_=0x8a6038,D_=0x5a3d26,K_=0xcaa868;b.add(BOX,T(0,.72,0,0,0,0,2.3,.10,1.05),W_,o);for(const z of[-.5,.5])b.add(BOX,T(0,.86,z,0,0,0,2.3,.20,.06),D_,o);b.add(BOX,T(1.75,.66,.30,0,0,-.10,1.5,.07,.07),D_,o);b.add(BOX,T(1.75,.66,-.30,0,0,-.10,1.5,.07,.07),D_,o);b.add(BOX,T(2.46,.60,0,0,0,0,.07,.07,.72),D_,o);
    for(const[x,y,z,r]of[[-.68,1.0,-.2,0],[.0,1.0,-.2,.1],[.66,1.0,-.2,0],[-.62,1.0,.28,.06],[.06,1.0,.28,0],[.70,1.0,.28,-.05],[-.34,1.38,.02,0],[.36,1.38,.02,.08]]){b.add(CYL,T(x,y+.02,z,0,r,Math.PI/2,.21,.58,.21),K_,o);for(const e of[-.18,.18])b.add(CYL,T(x+e,y+.02,z,0,r,Math.PI/2,.22,.05,.22),0x9a7a44,o)}
    b.add(CYL6,T(-1.05,1.5,-.42,0,0,0,.025,1.7,.025),D_,o);b.add(BOX,T(-.80,2.05,-.42,0,0,0,.48,.56,.02),0xb2322f,o);
    const m=this.add(new THREE.Mesh(b.geo(),SHARED.shm||(SHARED.shm=inkMat({}))));m.own=1;const wb=new Bake();wb.add(new THREE.TorusGeometry(.52,.055,6,20),T(0,0,0),D_,o);for(let i=0;i<4;i++)wb.add(BOX,T(0,0,0,0,0,i*Math.PI/4,1.0,.05,.05),W_,o);wb.add(CYL,T(0,0,0,Math.PI/2,0,0,.10,.16,.10),D_,o);const wg=wb.geo();S.wh=[-.62,.62].map(z=>{const w=new THREE.Mesh(wg,SHARED.shm);w.position.set(-.25,.55,z);m.add(w);return w});
    const p=mkPu('rikishi',{});G.scene.add(p.g);p.g.visible=true;S.pu=p;S.o.push({free(){p.free()}});S.cart={m,s:S.sv.cs||60,hp:S.sv.hp||12,mx:12,v:0};S.w=S.sv.w||0;S.W=[62,76,90,104,120,136,150]},
  s_goei(S,dt){const H=G.hero,c=S.cart,y=groundY(c.s),sl=(groundY(c.s+.8)-groundY(c.s-.8))/1.6,foe=G.foes.some(f=>!f.dead&&f.st!=='in'&&Math.abs(f.s-c.s)<3.6),near=Math.abs(H.s-c.s)<11;const go=near&&!foe&&!H.dead;c.v=damp(c.v,go?1.7:0,4,dt);const ds=c.v*dt;c.s+=ds;PATH.pos(c.s,-.75,y,c.m.position);c.m.rotation.set(0,PATH.ang(c.s),Math.atan(sl));for(const w of S.wh)w.rotation.z-=ds/.52;if(c.hit>0)c.hit-=dt;c.m.position.y+=c.hit>0?Math.sin(G.rt*50)*.03:0;
    const px=c.s+2.75,p=S.pu;p.to(go?{to:16,x:-8,aF:-10,aB:-10}:foe?{to:-6,x:8,aF:-60,eF:-40,aB:40}:{},8,dt);p.tick(dt,1,ds);PATH.pos(px,-.75,groundY(px),p.g.position);p.g.rotation.y=PATH.ang(px);
    if(S.w<S.W.length&&c.s>S.W[S.w]){const s=c.s,k=S.w++,r={rd:1};S.sv.w=k;S.sv.cs=Math.max(60,c.s-2);S.sv.hp=Math.max(7,c.hp);S.sv.s=Math.max(54,c.s-4);this.spawn([[['kitsune',s+8,r],['kitsune',s-7,r]],[['kitsune',s+8,r],['bakudan',s+10],['kitsune',s-7,r]],[['yari',s+9,r],['yari',s-8,r],['kitsune',s+5,{from:'drop'}]],[['kitsune',s+8,r],['kitsune',s+10,r],['kitsune',s-7,r],['bakudan',s-9]],[['rikishi',s+9,r],['kitsune',s-7,r]],[['yari',s+8,r],['yari',s-8,r],['bakudan',s+11],['kitsune',s+4,{from:'drop'}]],[['rikishi',s+9,r],['rikishi',s-9,r],['kitsune',s+6,{from:'drop',...r}],['kitsune',s-5,{from:'drop',...r}]]][k]);SFX.tel('lo')}
    if(c.s>166&&!G.foes.some(f=>!f.dead))this.win()},
  cartHit(n,f){const S=this.on,c=S&&S.cart;if(!c||S.end)return;c.hp-=n;c.hit=.3;SFX.brk();FX.splash(c.s,groundY(c.s)+1.1,8,'dust',5,0,.2);G.pop('荷車 -'+n,c.s,groundY(c.s)+2.4,'r');G.jolt(.18,0,.3);if(c.hp<=0)this.fail('荷車が壊された。敵は、おまえを見ていない。先に回りこめ。')},
  /* 荷車をねらう者の足どり */
  raid(f,dt){const c=this.on.cart,H=G.hero,dx=c.s-f.s,ad=Math.abs(dx),hn=Math.abs(H.s-f.s);if(f.ang>0){f.ang-=dt;return false}if(hn<1.5&&Math.random()<dt*.6){f.ang=2.6;return false}f.face=Math.sign(dx)||1;if(ad>1.5){f.s+=Math.max(2.6,f.E.v*1.3)*f.face*dt;f.pose({to:10},10);f.ct=0}else{f.ct=(f.ct||0)+dt;const a=f.E.atk[0];if(f.ct<.75)f.pose(a.A,14);else if(f.ct<1.05){f.pose(a.B,44);if(!f.ch_){f.ch_=1;SFX.whoosh();this.cartHit(f.heavy?2:1,f)}}else if(f.ct>1.5){f.ct=0;f.ch_=0}}return true},
  t_goei(S){const c=S.cart;return[`荷車 ${Math.max(0,c.hp)}／${c.mx}`,c.hp/c.mx,`ふもとまで ${Math.max(0,Math.round(166-c.s))}間`]},

  /* ===== 追跡：逃げ狸 ===== */
  i_oni(S){S.sv.th=S.sv.th??5;S.wq=[];S.dir=1;const f=S.T=new Ene('tanuki',S.t0=Math.min(188,(S.sv.s||55)+11),{tf:1,from:'x'});f.hp=f.max=9999;f.st='walk';f.y=groundY(S.t0);f.vy=0;G.foes.push(f);S.am=0},
  s_oni(S,dt){const f=S.T;if(S.lk&&!G.foes.some(q=>q!==f&&!q.dead)){if(S.wq.length){this.spawn(S.wq.shift());return}S.lk=0;G.lock=null;S.sv.s=G.hero.s;S.boost=.6}},
  thief(f,dt){const S=this.on,H=G.hero;f.t+=dt;if(f.hv>0)f.hv-=dt;const dx=(f.s-H.s)*S.dir,fl=floorAt(f.s,f.y,.5);S.boost=Math.max(0,(S.boost||0)-dt);
    if(G.talk||S.end){f.vs=0;f.pose({},10)}
    else if(S.lk?dx>8.5:dx>(S.wt?6.5:10.5)){/* 安全な所から、からかう。離れすぎたら待っている */S.wt=!S.lk;f.face=-S.dir;f.pose({to:-10+8*Math.sin(G.rt*9),aF:-110,eF:-30,aB:-90,y:4*Math.abs(Math.sin(G.rt*9))},18);f.vs=0}
    else{S.wt=0;f.face=S.dir;let v=clamp(8.5+(5-dx)*.5,4.6,9.7)+(S.boost>0?4.5:0);if(dx<-1)v=9.4;f.vs=v*S.dir;f.pose({to:20,x:-10,aF:30*Math.sin(G.time*16),aB:-30*Math.sin(G.time*16),y:3*Math.sin(G.time*22)},20);f.s+=f.vs*dt;
      if(f.y<=fl.y+.02&&(floorAt(f.s+S.dir*1.3,f.y,.6).y<f.y-3||floorAt(f.s+S.dir*1.0,f.y+1,1.2).y>f.y+.5)){f.vy=10.2;SFX.jump2()}
      if(S.dir>0&&f.s>193||S.dir<0&&f.s<50){S.dir*=-1;f.vy=8.5;SFX.jump2();CINE.sub('tanuki',['へへん！','こっちだよーだ！','つかまらないもーん！'][Math.random()*3|0])}
      S.am-=dt;if(S.am<0&&dx>1.5&&dx<11&&!S.lk){S.am=R(1.9,3.0);if(Math.random()<.45)for(let i=0;i<2;i++)G.shot({k:'coin',s:f.s,y:f.y+1.2,vs:-S.dir*(3+i*2),vy:4-i,g:9,own:f,refl:1});else G.shot({k:'bomb',s:f.s,y:f.y+1.5,vs:-S.dir*2.2,vy:5.5,g:13,own:f,refl:1});SFX.swish()}}
    f.vy-=26*dt;f.y+=f.vy*dt;const g=Math.max(floorAt(f.s,f.y+.4,.6).y,groundY(f.s));if(f.y<=g&&g>-15){f.y=g;f.vy=Math.max(0,f.vy)}if(f.y<-7){f.s+=S.dir*3;f.y=groundY(f.s)+.1;f.vy=6}
    f.pu.to(f.po,f.pk,dt);f.place(dt)},
  thiefHit(f,dir){const S=this.on;if(f.hv>0||S.end||S.lk||S.lw>G.rt)return;S.lw=G.rt+.6;f.hv=1.1;S.sv.th--;f.fl=1;RPG.mat('zeni',1,f.s,f.y+2);SFX.hit(1);FX.splash(f.s,f.y+1,12,'gold',7,dir,.25);f.vy=8;S.boost=1.3;for(let i=0;i<3;i++)FX.splash(f.s,f.y+.8,9,'ink',5,0,.4);SFX.puff();if(S.sv.th<=0){f.hv=9;G.stop(.15);G.jolt(.6,dir,1);SFX.heavy();G.pop('つかまえた！',f.s,f.y+2.6,'r',1);f.pose(DIZZY,20);this.win();return}
    G.pop(`あと ${KN[S.sv.th]}太刀`,f.s,f.y+2.4,'g');const H=G.hero,k=5-S.sv.th,s=H.s;G.later(.45,()=>{if(this.on!==S||S.end)return;S.lk=1;const[L,r]=G.lock=this.ring(s,7.5);const c=(n,q,o)=>[n,clamp(q,L+1,r-1),o||{}],D={from:'drop'},P=[[[c('kitsune',s-5),c('kitsune',s+5)],[c('kusari',s+6)]],[[c('kusari',s+6),c('kitsune',s-5)],[c('kitsune',s-4,D),c('kitsune',s+4,D)]],[[c('kitsune',s-5),c('kitsune',s+5,D),c('kusari',s-7)],[c('kusari',s+6),c('kitsune',s-3,D)]],[[c('kusari',s-6),c('kusari',s+6)],[c('kitsune',s,{from:'drop',el:1}),c('kitsune',s+5)],[c('kusari',s-6,{el:1}),c('kitsune',s+4,D)]]][k-1];S.wq=P.slice(1);this.spawn(P[0])})},
  t_oni(S){return[`狸　あと ${KN[S.sv.th]}太刀`,S.sv.th/5,S.lk?'手下を片づけろ':`距離 ${Math.max(0,Math.round(Math.abs(S.T.s-G.hero.s)))}間`]},

  /* ===== 大群 ===== */
  i_gun(S){S.sv.k=S.sv.k||0;S.N=50;G.lock=[115,147];S.sv.s=126;S.nx=1.2;S.out=S.sv.k},
  s_gun(S,dt){G.lock=S.end?null:[115,147];const H=G.hero,al=G.foes.filter(f=>!f.dead).length,mx=5+Math.min(2,S.sv.k/15|0);S.nx-=dt;if(S.out<S.N&&al<mx&&S.nx<0){S.nx=al<2?.25:R(.5,1.1);const k=S.out++,P=k<8?['kitsune']:k<16?['kitsune','kitsune','bakudan']:k<26?['kitsune','yari','bakudan','kitsune']:['kitsune','yari','yari','rikishi','bakudan'],n=k===49||k===36?'onimusha':k===24||k===43?'rikishi':P[Math.random()*P.length|0],s=clamp(H.s+(Math.random()<.5?-1:1)*R(4,10),117,145);this.spawn([[n,s,{from:Math.random()<.35?'drop':'back',...(k===49||k===14||k===22||k===31||k===40?{el:1}:{})}]])}},
  k_gun(S,f){S.sv.k++;if(S.sv.k%10===0&&S.sv.k<S.N){G.item(f.s,groundY(f.s)+.9,'hp');G.pop(`${S.sv.k}人！`,G.hero.s,G.hero.y+3,'r',1);SFX.up()}if(S.sv.k>=S.N)this.win()},
  t_gun(S){return[`のこり ${Math.max(0,S.N-S.sv.k)}`,1-S.sv.k/S.N,G.combo>7?`${G.combo}連`:'囲まれる前に刻め']},

  /* ===== 採掘 ===== */
  i_kou(S){S.T=S.def.T;S.R=[63,73,85,97,119,130,143,160,174].map((s,i)=>{const b=new Bake(),o={flat:true,jit:.07},y=groundY(s),d=-.35;for(const[x,h,z,q]of[[0,.55,0,.85],[.55,.34,.1,.5],[-.55,.38,-.1,.55],[.15,1.05,-.1,.55]])b.add(ICO,T(x,h,z,x*3+i,i,q,q*.9,q,q*.85),0x6a5548,o);for(let j=0;j<9;j++){const a=j*2.4+i;b.add(ICO,T(Math.cos(a)*.62,.35+(j%4)*.27,Math.sin(a)*.3+.45,a,a,0,.13,.16,.10),0xc2452a,{flat:true,jit:.05})}const m=this.add(new THREE.Mesh(b.geo(),SHARED.shm||(SHARED.shm=inkMat({}))));m.own=1;PATH.pos(s,d,y,m.position);m.rotation.y=PATH.ang(s);return{s,y,m,hp:11,k:0}});S.nx=5},
  s_kou(S,dt){const H=G.hero;S.T-=dt;for(const r of S.R){r.k=Math.max(0,r.k-dt*6);if(r.m.visible)r.m.scale.setScalar(1-.05*r.k)}S.nx-=dt;if(S.nx<0&&G.foes.filter(f=>!f.dead).length<3){S.nx=R(4.5,7);const P=['kitsune','deku','kitsune','rikishi'],n=P[Math.random()*P.length|0];this.spawn([[n,this.at(H.s+(Math.random()<.5?-1:1)*R(4,7)),{from:Math.random()<.5?'drop':'back'}]])}if(S.T<=0||S.R.every(r=>r.hp<=0))this.win()},
  h_kou(S,h,a){for(const r of S.R){if(r.hp<=0||a.hit.has(r)||Math.abs(r.s-h.s-h.face*.5)>a.r+.35||h.y>r.y+2.4)continue;a.hit.add(r);const n=a.kb?5:a.big?3:1;r.hp-=n;r.k=1;h.ki=clamp(h.ki+.02);SFX.guard(n>2?2:1);SFX.hit(1);FX.hit(r.s-h.face*.3,r.y+1,n>2?1.2:.7,'gold');FX.splash(r.s,r.y+.9,n>2?14:7,'dust',6,0,.2);G.stop(n>2?.07:.03);G.jolt(n>2?.34:.12,h.face,.5);if(r.hp<=0){r.m.visible=false;SFX.brk();SFX.boom();FX.splash(r.s,r.y+.8,26,'dust',8,0,.45);FX.splash(r.s,r.y+.8,12,'red',7,0,.25);RPG.mat('tetu',Math.random()<.25?2:1,r.s,r.y+2.2);if(Math.random()<.10)RPG.mat('hi',1,r.s+.5,r.y+2.8)}else if(r.hp<=3&&!r.hf){r.hf=1}}},
  t_kou(S){const n=S.R.filter(r=>r.hp<=0).length;return[`のこり ${Math.max(0,Math.ceil(S.T))}秒`,S.T/S.def.T,`岩 ${KN[n]}／九`]},
  t_iwa(){return['',null,'']}};
/* 手形が増えるほど強く。狸と荷車ねらいは、ふつうの頭では動かさない */
{const u0=Ene.prototype.update;Ene.prototype.update=function(dt){const S=MS.on;if(S&&this.o.tf){MS.thief(this,dt);return}if(S&&S.cart&&this.o.rd&&this.st==='walk'&&!(this.frz>0)&&!S.end&&dt>0&&MS.raid(this,dt)){this.t+=dt;const fl=floorAt(this.s,this.y,.5);if(this.y>fl.y+.05){this.vy-=26*dt;this.y=Math.max(fl.y,this.y+this.vy*dt)}else{this.y=Math.max(fl.y,-50);this.vy=0}this.mark(null);this.dizzyStars(false);this.pu.to(this.po,this.pk,dt);this.place(dt);return}if(S&&dt>0&&this.st==='walk'&&!(this.E.far)&&this.y>groundY(this.s)+1.2&&G.hero.y<this.y-1.3){this.pfT=(this.pfT||0)+dt;if(this.pfT>.7){this.pfT=0;this.y-=.8;this.vy=-2}}u0.call(this,dt)};
 const h0=Ene.prototype.hurt;Ene.prototype.hurt=function(d,dir,o){if(this.o.tf&&MS.on){MS.thiefHit(this,dir);return}
  /* 任務の敵は、振りかぶったら軽い太刀では止まらない。守るか、遅らせるか、大きな一撃で止める */
  if(MS.on&&!this.heavy&&(this.st==='tel'&&this.t>this.telD*(o.big?.5:.06)||this.st==='atk'&&!this.hit)&&this.hp-d>0&&!o.kb&&!o.sp&&!o.iss&&!o.chain&&!G.slowOn&&!(this.frz>0)){this.hp-=d;this.fl=1;this.s+=dir*.05;if(!(this.arT>G.rt)){this.arT=G.rt+.3;SFX.tink()}return}h0.call(this,d,dir,o)};
 const sp=Ene.prototype.spam;Ene.prototype.spam=function(){return this.o.tf?false:sp.call(this)};
 const op=Ene.prototype.opened;Ene.prototype.opened=function(t){if(this.o.tf)return;op.call(this,t)};
 const e0=EV.swing;EV.swing=function(h,a){e0.call(this,h,a);MS.swing(h,a)};
 const bp=BGM.pick;BGM.pick=function(){const r=bp.call(this),D=MS.on&&MS.on.def;return D&&r==='road'&&!G.boss?D.bgm||(D.night?'road2':'road'):r};
 const gn=BGM.need;BGM.need=function(){const L=gn.call(this),D=MS.on&&MS.on.def;if(D&&!D.boss&&G.mode==='play')return[this.cur,D.bgm||(D.night?'road2':'road'),'win','lose'];return L};
 NAME.tanuki='狸';NAME.rikishi=NAME.rikishi||'岩鉄'}
/* ===== 地図の画面 ===== */
const MAPB=()=>{const tr=(x,y,k=1,c='#4a4030')=>`<path d="M${x} ${y}l${-9*k} 0 ${9*k} ${-17*k} ${9*k} ${17*k}z M${x} ${y-9*k}l${-7*k} 0 ${7*k} ${-15*k} ${7*k} ${15*k}z" fill="${c}"/>`,mt=(x,y,w,h,c)=>`<path d="M${x-w} ${y}Q${x-w*.45} ${y-h*.55} ${x-w*.1} ${y-h}Q${x+w*.04} ${y-h*1.05} ${x+w*.18} ${y-h*.9}Q${x+w*.55} ${y-h*.45} ${x+w} ${y}Z" fill="${c}"/>`;
  return`<svg viewBox="0 0 640 390" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="mg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#efdcb2"/><stop offset=".6" stop-color="#e6c48c"/><stop offset="1" stop-color="#d79a62"/></linearGradient><filter id="mr"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="7"/></filter></defs><rect width="640" height="390" fill="url(#mg)"/>
  <circle cx="560" cy="62" r="46" fill="#c2402c" opacity=".82"/><g filter="url(#mr)">${mt(600,150,150,118,'#b07a58')}${mt(470,140,130,86,'#bd8a64')}${mt(200,92,120,66,'#c29c74')}${mt(330,110,110,60,'#c7a27a')}${mt(60,200,110,70,'#a9a070')}${mt(430,250,170,66,'#b98e5c')}${mt(250,300,200,70,'#b59a62')}${mt(560,390,200,110,'#a8743f')}${mt(90,390,190,74,'#8f8a52')}
  <path d="M0 356C90 330 120 300 148 258C176 214 70 186 78 150C96 120 190 176 222 140C240 110 176 78 186 54M148 258C210 282 250 300 292 292C340 282 330 214 352 172C372 150 410 232 424 276C440 300 458 180 476 130C510 100 560 92 592 74" fill="none" stroke="#5a3a24" stroke-width="5" stroke-dasharray="13 9" stroke-linecap="round" opacity=".75"/></g>
  ${[[40,178],[58,188],[92,182],[104,196],[30,196],[74,202]].map(p=>tr(p[0],p[1],1.15,'#56663a')).join('')}${[[262,232],[382,118],[400,126],[500,300],[516,312],[330,330],[196,330],[212,338],[620,250]].map(p=>tr(p[0],p[1],.9)).join('')}
  <g stroke="#a22c22" stroke-width="5" fill="none"><path d="M574 96v-34M606 96v-34M566 62q24 -7 48 0M572 72h36"/></g><path d="M30 344h40l-5 -14h-30zM26 330q24 -20 48 0z" fill="#3f332c"/></svg>`};
Object.assign(MS,{
  /* 道の先で、次に学べる稽古 */
  les(){if(!SHU.has(1))return 1;if(!SHU.has(IKB))return IKB;if(SAVE.d.ogs&&!SHU.has(IMI))return IMI;return-1},
  open(r=this.rg){hide();G.mode='hub';this.rg=r;const R=RGN[r],o=r?'mpn2':'mpn';if(this['old'+r]()){SAVE.d[o]=1;SAVE.put()}if(!(R.pl[this.sel]||MSN[this.sel]&&(MSN[this.sel].rg|0)===r))this.sel=R.f;const e=$('mapb');if(e.dataset.r!==String(r)){e.dataset.r=r;e.innerHTML=(R.art||MAPB)()}this.draw();$('map').classList.add('on');if(!r)HR.first('m')},
  /* その地図に出す場所。となりの巻への道は、そこまで進んでから */
  nodes(){const r=this.rg,L={};for(const k in RGN[r].pl){const q=RGN[r].pl[k];if(q.ty!=='r'||this.seen(q.to))L[k]=q}for(const k of this.list(r))L[k]=MSN[k];return L},
  seen(r){const s=SAVE.d;return!!s.done||s.ch>r||s.ch===r&&s.hf>0},
  draw(){const r=this.rg,R=RGN[r],tg=this.tg(r),L=this.nodes(),les=this.les(),bd=SAVE.d.ch>r||SAVE.d.done;$('mapn').innerHTML=Object.keys(L).map(k=>{const q=L[k],M=MSN[k],b=q.ty==='b',lk=M?!this.open_(k):b&&tg<TGN&&!bd,dn=M?this.n(k)>0:b?bd:q.ty==='s',nw=q.ty==='c'?les>=0:q.ty==='r'?false:!lk&&!dn&&q.ty!=='t';return`<button data-n="${k}" style="left:${q.x}%;top:${q.y}%" class="${lk?'lk':''}${dn?' dn':''}${q.ty==='c'&&les<0?' dn':''}${nw?' new':''}${b?' bs':''}" aria-pressed="${k===this.sel}"><i>${lk&&!b?'？':q.h}</i><span>${lk&&!b?'？？？':q.nm}</span></button>`}).join('');
    $('mtg').innerHTML=`${R.tn} ${Array.from({length:TGN},(_,i)=>{const a=this.list(r).filter(k=>MSN[k].tg&&this.n(k));return`<u class="${i<a.length?'f':''}">${i<a.length?MSN[a[i]].h:''}</u>`}).join('')}`;this.info()},
  info(){const k=this.sel,r=this.rg,R=RGN[r],M=MSN[k],P=R.pl[k]||{},e=$('mapi'),tg=this.tg(r),bt=(t,a,dis)=>`<button class="main" data-go="${a}" ${dis?'disabled':''}>${t}</button>`,br=(n,v,w)=>`<div class="nd${v>=w?' ok':''}"><span>${n}</span><b>${v}</b><i>／${w}</i><em>${v>=w?'足りている':'足りない'}</em></div>`,ml=L=>`<div class="mts">${L.map(m=>matB(m,MATS[m][1])).join('')}</div>`;let h='';
    if(M){const ok=this.open_(k),n=this.n(k),q=this.d()[k]||{};h=`<small>${M.sub}</small><h3>${ok?M.nm:'？？？'}</h3>`+(ok?`<p>${M.txt}</p><p class="hw">${M.how}</p>${ml(M.mt||Object.keys(M.rw))}<p class="st">${M.tg?n?`${R.tk}「${M.h}」は手に入れた`:`${R.tk}「${M.h}」が手に入る`:R.tk+'はない。素材を集める場所'}${n?`　${n}回　${['未熟','及第','見事','天晴','神業'][q.r|0]}`:''}</p>`+bt(n?'もう一度':'向かう','m'):`<p>${R.tk}が ${M.need} 枚になると、道が分かる。</p>`)}
    else if(P.ty==='t')h=`<small>拠点</small><h3>荒れ寺</h3><p>武器や防具を作り、刀を鍛える。</p><p class="st">いまの切れ味 ${ST.cut}　守り ${ST.def}</p>`+bt('寺へもどる','t');
    else if(P.ty==='r')h=`<small>${RGN[P.to].no}</small><h3>${P.nm}</h3><p>${P.tx}</p>`+bt('地図をうつる','r');
    else if(P.ty==='s')h=`<small>${P.sm}</small><h3>${P.nm}</h3><p>${P.tx}</p>${ml(P.mt)}<p class="st">何度でも通れる</p>`+bt('もう一度','s');
    else if(P.ty==='c'){const n=this.les(),l=LES[n];h=`<small>修行</small><h3>竹林</h3>`+(l?`<p>師匠が待っている。</p><p class="hw"><b>${n===1?'初伝　弾く剣':l.t}</b></p><p>${n===1?'当たる直前に守ると、相手が崩れる。':n===IKB?'硬い肌を、受けごと断ち割る一太刀。「打」を押しつづけて放つ。':'鬼の奥義「三つ打ち」を、真正面から返す。'}</p>`+bt('稽古する','c'):`<p>${SAVE.d.ogs?'いま教わることは、もうない。':'「兜割り」まで習った。鬼の奥義を見たら、また来い。'}</p><p class="st">覚えた稽古は、寺の「修行」でやり直せる</p>`)}
    else{const bd=SAVE.d.ch>r||SAVE.d.done,op=tg>=TGN||bd,V=SKV[R.bs];h=`<small>${R.no}・下</small><h3>${P.nm}</h3><p>${R.tx}</p><div class="nds">${br('切れ味',ST.cut,V.v)}${br('守り',ST.def,V.pw)}</div><p class="st">${r?R.ad():(WAZA.kb()?'「兜割り」を習った':'「兜割り」をまだ習っていない')+(SAVE.d.ogs?WAZA.mi()?'<br>「三つ返し」を習った':'<br>「三つ返し」をまだ習っていない':'')}</p>`+bt(op?R.cl:`${R.tk} ${tg}／${TGN}`,'b',!op)}
    e.innerHTML=h},
  act(a){if(G.loading)return;SFX.ok();if(a==='m')this.go(this.sel);else if(a==='t'){hide();G.mode='hub';HUB.draw();$('hub').classList.add('on');HR.chk()}else if(a==='r')this.open(RGN[this.rg].pl[this.sel].to);else if(a==='s')openChapter(this.rg,{half:0,nointro:1});else if(a==='c'){const n=this.les();if(n>=0)SHU.open(n,{fst:1})}else if(a==='b')SHU.go(this.rg,1)},
  /* 一ノ巻・二ノ巻の途中なら、出陣はいつも地図から */
  use(){const s=SAVE.d;return!s.done&&s.hf>0&&s.ch<RGN.length||this.old()},
  /* いま開く地図 */
  cr(){const s=SAVE.d;return!s.done&&s.hf>0&&s.ch<RGN.length?s.ch:this.old0()?0:this.old1()?1:Math.min(s.ch,RGN.length-1)},
  /* 前の版で先へ進んでいた人には、いちど地図を見せる */
  old0(){return(SAVE.d.ch>0||SAVE.d.done>0)&&!SAVE.d.mpn&&!this.tg(0)},old1(){return(SAVE.d.ch>1||SAVE.d.done>0)&&!SAVE.d.mpn2&&!this.tg(1)},old(){return this.old0()||this.old1()}});
$('mapn').addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(!b)return;SFX.page();MS.sel=b.dataset.n;MS.draw()});
$('mapi').addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b&&!b.disabled)MS.act(b.dataset.go)});
$('mapx').onclick=()=>MS.act('t');
/* ===== 物語のつなぎ ===== */
MID[0].post.splice(-1,1,['rikishi','なら、旦那に会うて、自分の目で決めな。……ただし、鬼の門は、手形が三枚ないと開かん。'],['rikishi','それとな。旦那の肌は、岩より硬い。その刀じゃ、かすり傷もつかんぞ。鍛えて、習って、それから行け。']);
HUBH[0].push(['','握り飯の下に、峠の地図が敷いてあった。手形のありかに、朱で丸がつけてある。'],['hero','「出陣」から、地図を見て……。作れる物は「鍛冶」で。よし。']);
/* 鬼を倒すと、角が手に入る。ほかの頭も、珍しい素材を落とす */
{const b0=RPG.bossDrop;RPG.bossDrop=function(s,y,n){b0.call(this,s,y,n);const k=n||(G.boss?G.boss.kd:G.ch===0?'guren':'');if(k==='guren')this.mat('tuno',SAVE.d.tnN?1:2,s,y+3);else this.mat('tuno',1,s,y+3);this.mat('hi',2,s+.8,y+3.6);SAVE.d.tnN=1};
 const m0=MIDX.drop;MIDX.drop=function(b){m0.call(this,b);if(MS.on)return;RPG.mat('tetu',2,b.s,b.y+2.6);RPG.mat(b.kd==='rikishi'?'tsuna':'yo',2,b.s+.8,b.y+3.1)}}
