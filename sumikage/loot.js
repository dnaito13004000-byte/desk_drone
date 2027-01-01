'use strict';
/* ===== ハクスラ：流派・銘品・錬成 =====
   品は「刀・鍔・装束・お守り」の四つ。どれにも流派の印があり、二つ・四つとそろえると戦い方が変わる。
   一つひとつの数字より、「どの動きを強くするか」で選ぶ作りにする */
delete SLOT.s;delete SLOT.o;Object.assign(SLOT,{t:'鍔',g:'装束',o:'お守り'});
const SCH={
  yanagi:{h:'柳',nm:'柳流',c:'#3f8a5a',d:'弾く剣',b:['弾きの受付が長くなり、受けても崩れにくい','弾くと、斬撃がひとりでに返る']},
  toki:{h:'刻',nm:'刻流',c:'#2f62b0',d:'遅の剣',b:['スロー中の気の減りが少ない','一閃のあと、刻みがもう一度はじける']},
  oni:{h:'鬼',nm:'鬼流',c:'#b3241c',d:'崩す剣',b:['三撃目の威力 +45%。受けられても相手が崩れやすい','崩し斬りの威力が1.7倍。まわりも吹き飛ばす']},
  waza:{h:'業',nm:'業流',c:'#8a4fb0',d:'必殺の剣',b:['必殺技がたまりやすい +45%','必殺技のあと8秒、攻撃 +40%。刀の力もふくれあがる']},
  tsuki:{h:'月',nm:'月流',c:'#b08a2c',d:'生き抜く剣',b:['崩し斬りの回復が +1','体力2以下で攻撃 +60%。一度だけ、倒れても立ち上がる']}};
for(const k of['num','prc','exp','frz','cap','ret'])delete FXT[k];
Object.assign(FXT,{
  dw:{t:'t',h:'響',v:[70,100,140,200],n:v=>`弾くと衝撃波（威力${v}%）`},
  da:{t:'t',h:'返',v:[1.4,1.6,1.9,2.4],n:v=>`弾いた次の一撃が${v}倍`},
  pw:{t:'t',h:'見',v:[20,30,42,60],n:v=>`弾きの受付 +${(v/1000).toFixed(2)}秒`},
  kz:{t:'t',h:'崩',v:[15,24,36,55],n:v=>`弾いた時、相手の崩れ +${v}%`},
  dk:{t:'t',h:'息',v:[4,6,9,14],n:v=>`弾くと気がもどる +${v}%`},
  hp:{t:'g',h:'命',v:[1,1,2,3],n:v=>`体力の上限 +${v}`},
  st:{t:'g',h:'岩',v:[8,13,19,28],n:v=>`受けた時の崩れ -${v}%`},
  ki:{t:'g',h:'気',v:[15,25,40,60],n:v=>`気の回復 +${v}%`},
  ke:{t:'g',h:'変',v:[12,20,32,50],n:v=>`変身がたまりやすい +${v}%`},
  sd:{t:'g',h:'疾',v:[4,6,9,13],n:v=>`足の速さ +${v}%`},
  sumi:{t:'o',h:'富',v:[10,18,28,45],n:v=>`手に入る墨 +${v}%`},
  rage:{t:'o',h:'怒',v:[25,40,60,90],n:v=>`体力2以下で攻撃 +${v}%`},
});
/* 銘品：ボスが持つ、一つだけの力 */
const UNQ={
  guren:{k:'quake',t:'k',s:'oni',nm:'鬼砕き',el:'fire',d:'三撃目で、足もとから火柱が噴き上がる',fx:[['ex3',80,2],['dz',38,2]]},
  kogane:{k:'fox',t:'o',s:'waza',nm:'九尾の簪',d:'必殺技を使うと、狐火が三つ、敵を追う',fx:[['art',30,2],['luck',30,2]]},
  mikoshi:{k:'gear',t:'t',s:'toki',nm:'歯車鍔',d:'弾くと、一瞬まわりの時が止まる',fx:[['dk',9,2],['pw',42,2]]},
  warai:{k:'mask',t:'o',s:'tsuki',nm:'嗤いの面',d:'失った体力ひとつにつき、攻撃 +12%',fx:[['rage',60,2],['sumi',28,2]]},
  shion:{k:'nui',t:'t',s:'yanagi',nm:'影縫い',d:'弾くと、影が代わりに一太刀あびせる',fx:[['kz',36,2],['da',1.9,2]]},
  byakuya:{k:'white',t:'g',s:'toki',nm:'白装束',d:'一閃の威力が1.6倍になる',fx:[['ki',40,2],['sd',9,2]]},
  mu:{k:'kuro',t:'k',s:'waza',nm:'黒日',el:'shadow',d:'必殺技が、いつも一段上の型で出る',fx:[['crit',15,2],['sl',40,2]]}};
Object.assign(UPG,{grd:{h:'守',n:'受けても崩れにくくなる'}});
Object.assign(ST,{set:{},u:{},t:null,g:null});
/* ひとつの品の材料としての重さ */
const STL=[1,3,7,16];
const baseR={init:RPG.init,cast:RPG.cast,pre:RPG.pre,post:RPG.post};
Object.assign(RPG,{
  init(){{const o=SAVE.d.rp;if(o&&Array.isArray(o.bag)){for(const q of o.bag)if(q&&q.t==='s'){q.t='t';q.nm=String(q.nm||'').replace('の手裏剣','の鍔').replace(/[星車]$/,'鍔')}if(o.eq&&o.eq.s!=null){o.eq.t=o.eq.t??o.eq.s;delete o.eq.s}}}baseR.init.call(this);const d=this.d;d.st=d.st|0;d.so=d.so|0;d.uq=d.uq||{};d.lk=d.lk||{h:0,c:0,s:0};d.kl=d.kl||{};
    /* 手裏剣をやめたので、鍔に打ち替えて返す */
    for(const q of d.bag){if(q.t==='s'){q.t='t';q.nm=q.nm.replace('の手裏剣','の鍔').replace('星','鍔').replace('車','鍔')}q.fx=q.fx.filter(f=>FXT[f[0]]&&FXT[f[0]].t===q.t);const P=Object.keys(FXT).filter(k=>FXT[k].t===q.t&&!FXT[k].mr&&k!=='burn'&&k!=='ice');while(P.length&&!q.sg&&!q.u&&!q.rc&&q.fx.length<[1,2,3,3][q.r]){const k=P[Math.random()*P.length|0];if(q.fx.some(f=>f[0]===k))continue;const g=clamp(q.r,0,3);q.fx.push([k,FXT[k].v[g],g])}if(!q.s)q.s=q.sg?SGS[q.el]:Object.keys(SCH)[Math.random()*5|0]}
    if(d.eq.s!=null){d.eq.t=d.eq.t??d.eq.s;delete d.eq.s}for(const t in d.eq)if(!d.bag.some(q=>q.id===d.eq[t]&&q.t===t))delete d.eq[t];
    if(!d.bag.some(q=>q.t==='k')){const q={id:d.id++,t:'k',r:0,lv:1,b:5,nm:'無銘の刀',fx:[['crit',6,0]],s:'oni',el:null};d.bag.push(q);d.eq.k=q.id}else if(!d.eq.k)d.eq.k=d.bag.find(q=>q.t==='k').id;this.calc()},
  lv(){return G.ch+1+this.d.loop*7+(G.raid?G.raid.n*1.5|0:0)},
  calc(){const u=this.d.up,F={},S={},Q={};for(const t in SLOT){const q=this.on(t);Q[t]=q||null;if(!q)continue;for(const[k,v]of q.fx)if(FXT[k])F[k]=k==='vamp'?Math.min(F[k]||99,v):k==='da'?Math.max(F[k]||0,v):(F[k]||0)+v;if(q.s)S[q.s]=(S[q.s]||0)+1}const U={};for(const t in Q)if(Q[t]&&Q[t].u)U[Q[t].u]=1;const n=this.ups(),b=t=>Q[t]?this.bv(Q[t]):0;
    Object.assign(ST,{fx:F,set:S,u:U,k:Q.k,s:null,t:Q.t,g:Q.g,o:Q.o,atk:(1+u.atk*.08)*(1+b('k')/100),mhp:Math.max(3,6+u.hp+(F.hp||0)+(Q.g?[0,1,1,2][Q.g.r]:0)-(Q.k&&Q.k.r===3&&!Q.k.u?1:0)),slow:(1-u.slow*.10)*(S.toki>1?.75:1),kir:1+((F.ki||0)+b('o'))/100,keT:22+u.ke*3,keG:(1+u.ke*.10)*(1+(F.ke||0)/100),artG:(1+(F.art||0)/100)*(S.waza>1?1.45:1),grd:b('t')+b('g')+(F.st||0)+(S.yanagi>1?24:0)+u.grd*5,sd:0,ammo:0,spd:1+(F.sd||0)/100,luk:u.luk*8+(F.luck||0),sum:(1+u.luk*.06)*(1+(F.sumi||0)/100),tier:Q.g?[1,1,2,3][Q.g.r]:0});if(S.tsuki>3)F.rev=1;
    const H=G.hero;if(H){H.hp=Math.min(H.hp,ST.mhp);H.look()}lifeN()},
  make(t,r,lv,o={}){const M=[1,1.25,1.55,2][r],b=t==='k'?Math.round((4+lv*1.7)*M):t==='t'?Math.round((4+lv*.55)*M):t==='g'?Math.round((3+lv*.5)*M):Math.round((6+lv*.9)*M),n=[1,2,3,3][r],E=this.d.els||[],el=t==='k'?o.el||(E.length&&Math.random()<.9?E[Math.random()*E.length|0]:null):null,P=Object.keys(FXT).filter(k=>FXT[k].t===t&&r>=(FXT[k].mr||0)&&(k!=='burn'||el==='fire')&&(k!=='ice'||el==='ice')),fx=[];
    while(fx.length<n&&P.length){const k=P.splice(Math.random()*P.length|0,1)[0],g=clamp(r+(Math.random()<.22?-1:Math.random()<.16?1:0),0,3);fx.push([k,FXT[k].v[g],g])}
    const s=o.s||Object.keys(SCH)[Math.random()*5|0],h=FXT[fx[0][0]].h,nm={k:[`${h}の刀`,`${h}丸`,`業物・${h}月`,`妖刀・${h}喰`],t:[`${h}の鍔`,`${h}透かし`,`業物・${h}鍔`,`妖鍔・${h}`],g:[`${h}の装束`,`${h}編み`,`業物・${h}衣`,`妖装・${h}`],o:[`${h}のお守り`,`${h}守`,`${h}の勾玉`,`妖玉・${h}`]}[t][r];return{id:this.d.id++,t,r,lv,b,nm,fx,s,...(el?{el}:{})}},
  uniq(n,lv){const U=UNQ[n];if(!U)return null;const b=this.make(U.t,3,lv,{el:U.el,s:U.s});return{...b,nm:U.nm,fx:U.fx.map(f=>[...f]),u:U.k,un:n}},
  bv(q){const v=Math.round(q.b*(1+(q.p||0)*.10)+(q.p||0)*(q.t==='k'?1:.5));return q.t==='t'||q.t==='g'?Math.min(40,v):v},
  base(q){const v=this.bv(q);return q.t==='k'?`攻撃 +${v}%`:q.t==='t'?`受けの重さ -${v}%`:q.t==='g'?`${[0,1,1,2][q.r]?`体力 +${[0,1,1,2][q.r]}　`:''}受けの重さ -${v}%`:`気の回復 +${v}%`},
  lines(q){const L=q.fx.map(([k,v])=>FXT[k]?FXT[k].n(v):'');if(q.el)L.unshift(EL[q.el].fx);if(q.u)L.unshift('★ '+UNQ[q.un].d);if(q.t==='k'&&q.r===3&&!q.u)L.push('代償：体力の上限 -1');return L},
  pw(q){if(!q)return-1;const S={};for(const t in SLOT){const x=this.on(t);if(x&&t!==q.t&&x.s)S[x.s]=(S[x.s]||0)+1}const n=(S[q.s]||0)+1;return this.bv(q)*(q.t==='k'?2:1.4)+q.fx.reduce((a,f)=>a+9+f[2]*7,0)+(q.el?16:0)+(q.u?45:0)+(n===2?22:n>3?60:0)-(q.t==='k'&&q.r===3&&!q.u?4:0)},
  steel(q){return STL[q.r]+(q.p||0)*2},
  rare(up=0){const L=ST.luk/100,l=this.lv(),w=[62,26+l*1.1,(5+l*1.0)*(1+L),(.6+l*.34)*(1+L)];if(up>0)w[0]*=up>1?0:.25;if(up>2)w[1]*=.45;if(up>3){w[1]=0;w[3]*=1.6}let x=Math.random()*w.reduce((a,b)=>a+b);for(let i=0;i<4;i++){x-=w[i];if(x<=0)return i}return 0},
  drop(f){const e=f.o&&f.o.el,H=G.hero;this.gain((f.E?f.E.hp:30)*.34*(1+G.ch*.08+(G.loop||0)*.45)*(e?3:1)*(1+Math.min(G.combo,30)*.015),f.s,f.y+1.6);if(Math.random()<(e?1:.22))this.d.st+=e?3:1;const has=t=>this.d.bag.some(q=>q.t===t)||G.items.some(q=>q.it&&q.it.t===t);let t=null,up=0;
    if(!has('t')&&Math.random()<.7)t='t';else if(!has('g')&&Math.random()<.6)t='g';else if(!has('o')&&Math.random()<.5)t='o';else if(!has('a')&&Math.random()<.5)t='a';else if(!has('h')&&Math.random()<.5)t='h';else if(e||Math.random()<.14*(1+ST.luk/160)){t=GSL[Math.random()*GSL.length|0];up=e?1:0}
    if(t){const g=Math.max(floorAt(f.s,f.y+1).y,groundY(f.s));this.toss(this.make(t,this.rare(up),this.lv()),f.s,g)}},
  /* ボスの褒美：業物以上が二つと魂。初めて倒した時は必ず銘品 */
  bossDrop(s,y,n){const l=G.loop>0,d=this.d,m=G.raid?G.raid.n:0,k=2+(m>1?1:0);n=n||(G.ch===6?'mu':CH[G.ch].boss[0]);d.kl[n]=(d.kl[n]||0)+1;d.so+=1+(m>2?1:0);d.st+=6+G.ch+m*4;const T=GSL;for(let i=0;i<k;i++)G.later(.3+i*.28,()=>this.toss(this.make(T[(Math.random()*T.length)|0],this.rare(l||G.ch>2||m?i?3:4:i?2:3),this.lv()),s+(i-.5)*1.5,y,1));
    const U=UNQ[n],p=d.uq[n]?.10+m*.09+(l?.06:0)+ST.luk/500:1;if(U&&Math.random()<p){d.uq[n]=(d.uq[n]||0)+1;G.later(.3+k*.28+.35,()=>{const q=this.uniq(n,this.lv());this.toss(q,s,y,1);SFX.drop(3);G.pop('銘品！',s,y+2.6,'r',1)})}},
  melt(id,q0){const i=this.d.bag.findIndex(q=>q.id===id);if(i<0||this.d.bag[i].sg||this.d.eq[this.d.bag[i].t]===id)return;const q=this.d.bag.splice(i,1)[0];this.d.sumi+=Math.round(this.price(q)*.6);this.d.st+=this.steel(q);if(q.r===3)this.d.so+=q.u?1:0;if(!q0){SFX.puff();this.put()}},
  pre(f,o){const r=baseR.pre.call(this,f,o);if(o.raw||o.chain)return r;const S=ST.set,H=G.hero;if(S.oni>1&&o.k3)r.m*=1.45;if(S.tsuki>3&&H.hp<=2)r.m*=1.6;if(ST.u.mask)r.m*=1+.12*Math.max(0,ST.mhp-H.hp);if(G.wzT>0)r.m*=1.4;return r},
  post(f,d,dir,o){baseR.post.call(this,f,d,dir,o);if(o.raw||o.chain)return;if(ST.u.quake&&o.k3&&!G.slowOn){const s=f.s;G.later(.12,()=>{TR.add('fire',{kd:3,s,y:Math.max(groundY(s),-5),R:.8,ey:1.3,W:3.6,fx:1,hs:.10,dur:.5});SFX.pil();G.jolt(.4,0,.6);this.each(s,1.7,q=>G.strike(q,d*.8,dir,{raw:1,big:1,sp:1}))})}},
  /* --- 錬成 --- */
  fst(q){return Math.round((2+q.r*2)*(1+(q.p||0)*.45))},
  forge(id){const q=this.item(id),c=q&&this.fcost(q),s=q&&this.fst(q);if(!q||(q.p||0)>8||this.d.sumi<c||this.d.st<s)return false;this.d.sumi-=c;this.d.st-=s;q.p=(q.p||0)+1;this.calc();this.put();return true},
  /* 打ち直し：一つの力を選び、三つの候補から選ぶ */
  rrC(q){return{s:3+q.r*3+(q.rn||0),m:40+q.lv*8}},
  reroll(q,i){const c=this.rrC(q);if(this.d.st<c.s||this.d.sumi<c.m)return null;this.d.st-=c.s;this.d.sumi-=c.m;q.rn=Math.min(12,(q.rn||0)+1);const P=Object.keys(FXT).filter(k=>FXT[k].t===q.t&&(k===q.fx[i][0]||!q.fx.some(f=>f[0]===k))&&q.r>=(FXT[k].mr||0)&&(k!=='burn'||q.el==='fire')&&(k!=='ice'||q.el==='ice')),o=[];while(o.length<3&&P.length){const k=P.splice(Math.random()*P.length|0,1)[0],g=clamp(q.r+(Math.random()<.18?-1:Math.random()<.24?1:0),0,3);o.push([k,FXT[k].v[g],g])}this.put();return o},
});
const SGS={water:'toki',fire:'oni',thunder:'waza',wind:'yanagi',ice:'yanagi',shadow:'tsuki'};
SP.gain=function(k){G.art=clamp((G.art||0)+k*ST.artG*(this.ready()?1.7:1))};
{const m0=SP.make;SP.make=function(el){return{...m0.call(this,el),s:SGS[el]}}}
/* 必殺技のあとに続く力 */
{const c0=SP.cast;SP.cast=function(){if(ST.u.kuro&&G.dan<5){G.dan++;const r=c0.call(this);G.dan=Math.max(1,G.dan-1);this.aft();return r}const r=c0.call(this);this.aft();return r};
SP.aft=function(){if(ST.set.waza>3)G.wzT=8;if(ST.u.fox)for(let i=0;i<3;i++)G.later(.5+i*.14,()=>{const H=G.hero,m=orbM('fire',.5);G.stars.push({fr:AR.on?AR.fr:null,s:H.s,y:H.y+2,vs:(AR.on?1:H.face)*6,vy:5-i*2,t:0,m,hit:new Set(),dm:16*ST.atk,pr:0,tg:this.foe(12),raw:1,wv:0,fox:1});SFX.fire()})}}
{const v0=DUEL.vol;DUEL.vol=function(d){return Math.min(2.6,v0.call(this,d)*(G.wzT>0?1.5:1))}}
{const t0=DUEL.take;DUEL.take=function(H,dir,src,hv){const r=t0.call(this,H,dir,src,hv);if(r&&H.dfT>.2){if(ST.fx.dk)H.ki=clamp(H.ki+ST.fx.dk/100);if(ST.u.gear)G.focus=Math.max(G.focus||0,.55);if(ST.u.nui&&src&&!src.k){G.later(.16,()=>{if(src.dead)return;TR.add('shadow',{s:src.s-.4,y:src.y+Math.min(src.h*.55,1.6),fx:1,a0:150,a1:-60,R:1.7,W:.9,hs:.07,dur:.45,rz:R(-30,30)});SFX.slash(1);G.strike(src,13*ST.atk,dir*-1,{raw:1,sp:1})})}}return r}}
{const h0=Boss.prototype.hurt;Boss.prototype.hurt=function(d,dir,o){const f=this.fin&&this.st==='dizzy'&&!o.raw&&!o.iss;if(f){if(ST.set.oni>3){d*=1.7;G.later(.05,()=>{TR.add(SP.el()||'fire',{kd:1,s:this.s,y:this.y+.6,R:1,W:1.2,a0:0,a1:352,hs:.1,dur:.6,gw:7});SFX.boom()})}if(ST.set.tsuki>1&&G.hero.hp<ST.mhp-1)G.hero.hp++}h0.call(this,d,dir,o)}}
/* 刻流：一閃のあと、もう一度はじける */
const issHit0=issHit;issHit=function(f,I){const z=f.kz,d=z?z.d:0;if(z&&ST.u.white)z.d*=1.6;issHit0(f,I);if(d&&ST.set.toki>3)G.later(.38,()=>{if(f.dead||f.st==='dead')return;const m=engMesh('CUT',1,1,KC());m.scale.set(2.6,.24,1);m.material.uniforms.k.value=0;KOKU.vis.push({m,s:f.s,y:f.y,ox:0,oy:Math.min(f.h*.5,1.7),a:R(-.6,.6),t:0});SFX.koku(9,1);G.jolt(.6,1,.8);G.strike(f,d*.55,1,{raw:1,sp:1,big:1})})};
