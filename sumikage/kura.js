'use strict';
/* ===== 蔵：武器・防具・飾りと、敵ごとの素材、鍛冶 =====
   武器は四つの型で、振りの速さ・届く長さ・連撃の数が変わる。
   切れ味は「硬い肌に刃が通るか」、守りは「重い一撃に耐えられるか」を決める */
const WTY={
 u:{h:'打',n:'打刀',len:1,wd:1,hl:1,cut:10,po:1,air:[.34,10,2.3],d:'攻めと守りの釣り合いがいい。三連撃',
   mv:[{k:'s1',d:.27,f:.07,dmg:8,r:2.35,c:0},{k:'s2',d:.27,f:.07,dmg:8,r:2.4,c:1},{k:'s3',d:.44,f:.12,dmg:15,r:2.7,c:2,big:true}]},
 o:{h:'大',n:'大太刀',len:1.40,wd:1.42,hl:1.32,cut:13,po:1.8,air:[.46,16,2.95],d:'遅いが重い。遠くまで届き、受けた相手の体勢ごと崩す',
   mv:[{k:'s1',d:.42,f:.15,dmg:13,r:3.0,c:0,big:true},{k:'s2',d:.44,f:.15,dmg:14,r:3.05,c:1,big:true},{k:'s3',d:.66,f:.22,dmg:28,r:3.45,c:2,big:true}]},
 n:{h:'双',n:'双刀',len:.74,wd:.92,hl:.86,cut:8,po:.8,dual:1,air:[.24,6,2.0],d:'短い二刀。五連撃で気が早くたまる。踏みこみが要る',
   mv:[{k:'s1',d:.17,f:.05,dmg:5,r:2.1,c:0},{k:'s2',d:.17,f:.05,dmg:5,r:2.1,c:1},{k:'s1',d:.17,f:.05,dmg:5,r:2.1,c:0},{k:'s2',d:.17,f:.05,dmg:5,r:2.1,c:1},{k:'s3',d:.32,f:.09,dmg:12,r:2.35,c:2,big:true}]},
 m:{h:'長',n:'長巻',len:1.10,wd:1.08,hl:2.1,cut:10,po:1.15,air:[.38,10,2.85],d:'柄の長い刀。前もうしろも、まとめてなぎ払う',
   mv:[{k:'s2',d:.34,f:.11,dmg:9,r:2.95,c:1,all:1},{k:'s1',d:.34,f:.11,dmg:9,r:2.95,c:0,all:1},{k:'s3',d:.54,f:.17,dmg:17,r:3.15,c:2,big:true,all:1}]}};
/* 素材：倒した相手で、手に入る物がちがう */
const MATS={men:['面','狐の面片','#b5533c','狐面衆が落とす'],yaku:['薬','黒火薬','#565a66','爆破屋・提灯お化けが落とす'],tsuna:['綱','力士の綱','#a5803f','荒力士・槍の兵が落とす'],zeni:['銭','古銭','#8f7a2c','盗っ人狸・鎖の忍が落とす'],yo:['露','夜露石','#3f62a8','夜の道と、夜の者が落とす'],tetu:['鉄','赤鉄','#8a3b2a','赤鉄の谷で掘る。大きな敵も落とす'],hi:['緋','緋色の毛','#c0262e','手練れが落とす'],tuno:['角','鬼の角','#6b2a4a','紅蓮丸が落とす']};
const MATK={kitsune:'men',bakudan:'yaku',chochin:'yaku',rikishi:'tsuna',yari:'tsuna',onimusha:'tetu',deku:'tetu',tanuki:'zeni',kusari:'zeni',karasu:'yo',kunoichi:'yo',kasa:'yo'};
/* 部位：武器（刀・鍔）　防具（頭・胴・籠手）　飾り（お守り・根付） */
for(const k in SLOT)delete SLOT[k];
Object.assign(SLOT,{k:'刀',t:'鍔',h:'頭',g:'胴',a:'籠手',o:'お守り',n:'根付'});
const SGR={k:'武器',t:'武器',h:'防具',g:'防具',a:'防具',o:'飾り',n:'飾り'},GSL='ktghao';
Object.assign(FXT,{
  eye:{t:'h',h:'瞳',v:[30,50,75,110],n:v=>`瞬刻の受付 +${(v/1000).toFixed(2)}秒`},
  foc:{t:'h',h:'静',v:[8,12,18,26],n:v=>`スロー中の気の減り -${v}%`},
  mtl:{t:'h',h:'拾',v:[15,25,40,60],n:v=>`素材が落ちやすい +${v}%`},
  hpk:{t:'h',h:'息',v:[4,6,9,14],n:v=>`敵を倒すと${v}%で体力が1もどる`},
  chg:{t:'a',h:'兜',v:[15,25,38,55],n:v=>`兜割りの威力 +${v}%`},
  brk:{t:'a',h:'割',v:[15,25,38,55],n:v=>`硬い肌を割る力 +${v}%`},
  asp:{t:'a',h:'迅',v:[4,6,9,13],n:v=>`刀を振る速さ +${v}%`},
  gki:{t:'a',h:'受',v:[3,5,8,12],n:v=>`受けるたびに気がもどる +${v}%`}});
/* 一つだけの芸 */
const XFX={hyo:'巻物の回復が二倍になる',hiuchi:'三撃目で、相手に火がつく',suzu:'敵の打ち込みが、少しだけ遅く見える',daru:'一度だけ、倒れても立ち上がる',koma:'「遅」に入った瞬間、まわりの敵を弾き飛ばす',onim:'体力が満ちているあいだ、攻撃 +25%',hike:'火と爆発を受けない（五秒に一度）',komen:'弾くと、狐火がひとつ敵を追う',yoi:'瞬刻のあと六秒、攻撃 +30%',iwa:'硬い肌を割る力が 1.6倍',kbi:'三撃目で、狐火が飛ぶ',tub:'空中で斬るたびに気がもどる'};
/* ===== 品の数字 ===== */
const DEFB={h:4,g:6,a:4,t:2},DEFP={h:1.2,g:1.6,a:1.2,t:.6};
Object.assign(ST,{wt:WTY.u,wk:'u',cut:10,def:0,asp:1,x:{},h:null,a:null,n:null});
Object.assign(RPG,{
  wt(q){return WTY[q&&q.w]||WTY.u},
  cut(q){return q?this.wt(q).cut+q.r*3+Math.floor(Math.max(0,(q.lv||1)-1)*.5)+(q.p||0)*5+(q.cx||0):6},
  df(q){return q&&DEFB[q.t]?Math.round(DEFB[q.t]*[1,1.3,1.7,2.2][q.r]*(1+Math.min(12,q.lv||1)*.07)+(q.p||0)*DEFP[q.t]+(q.dx||0)):0},
  /* 素材 */
  mt(k){return(this.d.mt||(this.d.mt={}))[k]|0},
  mat(k,n,s,y){if(!MATS[k]||!(n>0))return;this.mt(k);this.d.mt[k]=(this.d.mt[k]|0)+n;const g=G.gotM||(G.gotM={});g[k]=(g[k]||0)+n;if(s!=null)G.pop(`${MATS[k][1]} +${n}`,s,y,'n su')},
  canM(c){for(const k in c)if(this.mt(k)<c[k])return false;return true},
  payM(c){for(const k in c)this.d.mt[k]-=c[k]},
  /* 鍛えるのに要る素材：段が上がるほど、強い相手の物が要る */
  fmt(q){const p=q.p||0,hv=[{},{},{},{tetu:3,yo:2},{tetu:4,hi:1},{tetu:5,hi:2},{tetu:5,tuno:1},{hi:3,tuno:1},{hi:4,tuno:2}][p]||{};if(p>2)return hv;
    return{k:[{men:2},{men:3,yaku:1},{tetu:3}],t:[{zeni:2},{zeni:2,men:2},{tetu:2,yo:1}],h:[{men:2},{men:2,tsuna:1},{tetu:2}],g:[{tsuna:2},{tsuna:2,zeni:2},{tetu:2,tsuna:2}],a:[{tsuna:1,zeni:1},{yaku:2,tsuna:1},{tetu:2}],o:[{zeni:2},{yo:2},{yo:2,zeni:3}]}[q.t]?.[p]||{}},
});
{const c0=RPG.calc;RPG.calc=function(){c0.call(this);const d=this.d,F=ST.fx,X={};for(const t in SLOT){const q=this.on(t);if(q&&q.x)X[q.x]=1}const k=this.on('k');
  ST.h=this.on('h');ST.a=this.on('a');ST.n=this.on('n');ST.x=X;ST.wk=k&&WTY[k.w]?k.w:'u';ST.wt=WTY[ST.wk];ST.cut=this.cut(k);ST.def=['t','h','g','a'].reduce((a,t)=>a+this.df(this.on(t)),0);ST.asp=1+(F.asp||0)/100;ST.slow*=1-(F.foc||0)/100;if(X.daru)F.rev=1;KOKU.WIN=.32+(F.eye||0)/1000;const H=G.hero;if(H)H.look()};
 const b0=RPG.bv;RPG.bv=function(q){return q.t==='h'||q.t==='a'?this.df(q):q.t==='n'?0:b0.call(this,q)};
 const s0=RPG.base;RPG.base=function(q){return q.t==='k'?`切れ味 ${this.cut(q)}　攻撃 +${this.bv(q)}%`:q.t==='n'?'身につけるだけで効く':q.t==='o'?s0.call(this,q):`守り ${this.df(q)}${q.t==='h'||q.t==='a'?'':'　'+s0.call(this,q)}`};
 const p0=RPG.pw;RPG.pw=function(q){if(!q)return-1;const v=p0.call(this,q);return v+(q.x?30:0)+(q.t==='k'?this.cut(q)*1.1:DEFB[q.t]?this.df(q)*1.6:0)};
 const t0=RPG.steel;RPG.steel=function(q){return t0.call(this,q)};
 /* 作る：頭・籠手の名と、刀の型 */
 const m0=RPG.make;RPG.make=function(t,r,lv,o={}){let q;
   if(t==='h'||t==='a'){const P=Object.keys(FXT).filter(k=>FXT[k].t===t),fx=[];let n=[1,2,3,3][r];while(fx.length<n&&P.length){const k=P.splice(Math.random()*P.length|0,1)[0],g=clamp(r+(Math.random()<.22?-1:Math.random()<.16?1:0),0,3);fx.push([k,FXT[k].v[g],g])}const h=FXT[fx[0][0]].h;q={id:this.d.id++,t,r,lv,b:0,nm:(t==='h'?[`${h}の鉢金`,`${h}頭巾`,`業物・${h}兜`,`妖兜・${h}`]:[`${h}の籠手`,`${h}手甲`,`業物・${h}籠手`,`妖手・${h}`])[r],fx,s:o.s||Object.keys(SCH)[Math.random()*5|0]}}
   else q=m0.call(this,t,r,lv,o);
   if(t==='k'&&!q.w){const x=Math.random();q.w=o.w||(x<.46?'u':x<.66?'o':x<.83?'n':'m');if(q.w!=='u'&&!o.el0)q.nm=q.nm.replace('の刀',{o:'の大太刀',n:'の双刀',m:'の長巻'}[q.w])}return q};
 const f0=RPG.forge;RPG.forge=function(id){const q=this.item(id);if(!q||q.t==='n')return false;const c=this.fmt(q);if(!this.canM(c))return false;const r=f0.call(this,id);if(r){this.payM(c);this.calc();this.put()}return r};
 const d0=RPG.drop;RPG.drop=function(f){d0.call(this,f);const e=f.o&&f.o.el,k=MATK[f.kd],m=1+(ST.fx.mtl||0)/100,y=f.y+Math.min(2,f.h);if(k&&Math.random()<(e?1:(MS.on?.36:.52)*m))this.mat(k,e?2:1,f.s,y);if(f.heavy&&Math.random()<.4*m)this.mat('tetu',1,f.s+.5,y+.5);if(e)this.mat('hi',1,f.s-.5,y+.6);if(MS_night()&&Math.random()<.17*m)this.mat('yo',1,f.s+.4,y+.9);const H=G.hero;if(ST.fx.hpk&&Math.random()*100<ST.fx.hpk&&H.hp<ST.mhp){H.hp++;SFX.get();G.pop('ひと息',H.s,H.y+2.5,'r')}};
 const r0=RPG.pre;RPG.pre=function(f,o){const r=r0.call(this,f,o);if(o.raw||o.chain)return r;const H=G.hero;if(ST.x.onim&&H.hp>=ST.mhp)r.m*=1.25;if(ST.x.yoi&&G.yoT>G.rt)r.m*=1.3;if(o.kb)r.m*=1+(ST.fx.chg||0)/100;return r};
 const q0=RPG.post;RPG.post=function(f,d,dir,o){q0.call(this,f,d,dir,o);if(o.raw||o.chain)return;if(o.k3&&ST.x.hiuchi)this.burn(f,5*(1+(ST.atk-1)*.6));if(o.k3&&ST.x.kbi&&!G.slowOn)foxOrb(9);if(o.air&&ST.x.tub)H_ki(.05)};
 const i0=RPG.init;RPG.init=function(){i0.call(this);const d=this.d;d.mt=d.mt||{};d.mk=d.mk||{};for(const q of d.bag)if(q.t==='k'&&!q.w)q.w='u';this.calc()};
}
const MS_night=()=>typeof MS!=='undefined'&&MS.on&&MS.on.def.night;
const foxOrb=dm=>{const H=G.hero,m=orbM('fire',.5);G.stars.push({fr:AR.on?AR.fr:null,s:H.s,y:H.y+1.9,vs:(AR.on?1:H.face)*7,vy:4,t:0,m,hit:new Set(),dm:dm*ST.atk,pr:0,tg:SP.foe?SP.foe(12):null,raw:1,wv:0,fox:1});SFX.fire()};
/* 一振りのデータ：型と、籠手の速さ */
const atkOf=(n)=>{const a=ST.wt.mv[n%ST.wt.mv.length],s=ST.asp;return{...a,d:a.d/s,f:a.f/s}};
/* ===== 弾き・瞬刻・スローの芸 ===== */
{const t0=DUEL.take;DUEL.take=function(H,dir,src,hv){const b=H.dfT;const r=t0.call(this,H,dir,src,hv);if(r){if(H.dfT>.2&&ST.x.komen)foxOrb(13);else if(!(H.dfT>.2)&&ST.fx.gki)H.ki=clamp(H.ki+ST.fx.gki/100)}return r};
 const j0=G.just;G.just=L=>{j0(L);G.yoT=G.rt+6}}
const komaGo=()=>{if(!ST.x.koma||G.komT>G.rt)return;G.komT=G.rt+5;const H=G.hero;RPG.blast(H.s,H.y+1,3.4,14*ST.atk,null,1);FX.ring(H.s,H.y+1,3.6,'paper',false);SFX.whoosh();for(const f of G.foes)if(!f.boss&&!f.dead&&Math.abs(f.s-H.s)<3.4&&f.st!=='in'&&f.st!=='fly')f.vs=Math.sign(f.s-H.s)*9};
/* ===== 作れる品 ===== */
const RCP=[
 {id:'kbi',t:'k',w:'u',r:1,s:'toki',nm:'狐火丸',fx:[['sl',2],['crit',1]],x:'kbi',cx:1,m:{men:6,yaku:2},st:5,su:70,d:'狐面の欠片を鋼に混ぜて打った刀。刃が、ときどき青く燃える'},
 {id:'iwa',t:'k',w:'o',r:1,s:'oni',nm:'岩割り',fx:[['dz',2],['ex3',1]],x:'iwa',cx:3,m:{tetu:5,tsuna:3},st:8,su:110,d:'峠の赤鉄で鍛えた大太刀。名のとおり、岩も割る'},
 {id:'tub',t:'k',w:'n',r:1,s:'waza',nm:'双燕',fx:[['air',2],['crit',1]],x:'tub',cx:3,m:{men:4,zeni:4,tetu:2},st:7,su:100,d:'二羽の燕のように、交互に舞う双刀'},
 {id:'yon',t:'k',w:'m',r:1,s:'yanagi',nm:'夜薙ぎ',fx:[['wave',1],['dz',1]],cx:2,m:{yo:4,tetu:4},st:8,su:110,d:'夜露石を柄に埋めた長巻。暗がりごと、なぎ払う'},
 {id:'oni',t:'k',w:'o',r:2,s:'oni',nm:'鬼喰い',fx:[['ex3',2],['dz',2],['crit',2]],x:'iwa',cx:4,m:{tuno:2,tetu:8,hi:3},st:16,su:320,d:'鬼の角を芯にした大太刀。重さだけで、相手がひるむ'},
 {id:'sky',t:'t',r:1,s:'yanagi',nm:'狐透かし',fx:[['pw',2],['da',1]],m:{men:4,yo:2},st:4,su:60,d:'狐の横顔を透かした鍔。弾く間合いが、つかみやすくなる'},
 {id:'kmen',t:'h',r:1,s:'toki',nm:'横かぶりの狐面',fx:[['eye',2],['foc',1]],x:'komen',sk:'mask',m:{men:8,hi:1},st:3,su:80,d:'割れた面をつないだもの。頭の横にかぶる'},
 {id:'hachi',t:'h',r:1,s:'oni',nm:'赤鉄の鉢金',fx:[['hpk',1],['mtl',1]],dx:3,m:{tetu:4,tsuna:2},st:6,su:80,d:'厚い鉄を額に当てる。見ばえより、守り'},
 {id:'hara',t:'g',r:1,s:'oni',nm:'関守の腹掛け',fx:[['hp',1],['st',2]],dx:3,m:{tsuna:5,men:3},st:6,su:90,d:'岩鉄のお下がり。よろけなくなる'},
 {id:'yoi',t:'g',r:1,s:'waza',nm:'宵闇の装束',fx:[['sd',1],['ki',2]],x:'yoi',m:{yo:5,zeni:3},st:5,su:100,d:'夜露で染めた忍び装束。時を読むほど、体が軽くなる'},
 {id:'hike',t:'a',r:1,s:'tsuki',nm:'火消しの籠手',fx:[['chg',1],['gki',1]],x:'hike',dx:1,m:{yaku:5,tsuna:2},st:5,su:80,d:'火薬に何度も焼かれて、火に強くなった籠手'},
 {id:'kusa',t:'a',r:1,s:'yanagi',nm:'鎖籠手',fx:[['asp',2],['brk',1]],m:{zeni:5,tetu:3},st:6,su:90,d:'古銭を鎖に編んだ籠手。手が速くなる'},
 {id:'hyo',t:'n',r:1,s:'tsuki',nm:'瓢箪の根付',x:'hyo',m:{zeni:3,yo:1},st:2,su:40,d:'中身は薬酒。子どもは飲めないので、ぬる'},
 {id:'hiu',t:'n',r:1,s:'oni',nm:'火打石の根付',x:'hiuchi',m:{yaku:4,zeni:2},st:2,su:50,d:'帯に下げた石が、刀とすれて火花を出す'},
 {id:'suz',t:'n',r:1,s:'yanagi',nm:'鈴の根付',x:'suzu',m:{yo:4,zeni:2},st:2,su:60,d:'敵が動くより先に、ちりんと鳴る'},
 {id:'kom',t:'n',r:1,s:'toki',nm:'独楽の根付',x:'koma',m:{tetu:3,hi:1},st:3,su:70,d:'時が遅れると、独楽だけが回り出す'},
 {id:'dar',t:'n',r:2,s:'tsuki',nm:'達磨の根付',x:'daru',m:{tsuna:4,hi:2},st:4,su:110,d:'七たび転んで、八たび起きる'},
 {id:'onm',t:'n',r:2,s:'oni',nm:'鬼面の根付',x:'onim',m:{tuno:1,hi:3},st:6,su:180,d:'無傷の者だけに、鬼が力を貸す'}];
Object.assign(RPG,{
  fromR(c){const lv=Math.max(2,this.lv()),M=[1,1.25,1.55,2][c.r],b=c.t==='k'?Math.round((4+lv*1.7)*M):c.t==='t'?Math.round((4+lv*.55)*M):c.t==='g'?Math.round((3+lv*.5)*M):0;return{id:this.d.id++,t:c.t,r:c.r,lv,b,nm:c.nm,fx:(c.fx||[]).map(([k,g])=>[k,FXT[k].v[g],g]),s:c.s,rc:c.id,...(c.w?{w:c.w}:{}),...(c.x?{x:c.x}:{}),...(c.cx?{cx:c.cx}:{}),...(c.dx?{dx:c.dx}:{}),...(c.sk?{sk:c.sk}:{})}},
  canR(c){return this.canM(c.m)&&this.d.st>=c.st&&this.d.sumi>=c.su&&!this.d.bag.some(q=>q.rc===c.id)},
  craft(id){const c=RCP.find(c=>c.id===id);if(!c||!this.canR(c))return null;this.payM(c.m);this.d.st-=c.st;this.d.sumi-=c.su;const q=this.fromR(c);this.d.bag.push(q);this.d.mk[id]=1;if(!this.on(c.t))this.d.eq[c.t]=q.id;this.calc();this.put();return q}});
/* ===== 画面：素材の札・作るページ ===== */
const wtB=q=>q&&q.t==='k'?`<u class="eb wt">${RPG.wt(q).h}</u>`:'';
const matB=(k,n,need)=>need!=null?`<button class="mt${n<need?' no':''}" data-mi="${k}" aria-label="${MATS[k][1]} ${n}/${need}">${IC('m|'+k)}<span><b>${n}</b>/${need}</span></button>`:`<span class="mt">${IC('m|'+k)}${n}</span>`;
const matL=c=>Object.keys(c).map(k=>matB(k,RPG.mt(k),c[k])).join('');
const SKD={k:'刀',t:'鍔',h:'頭',g:'胴',a:'籠手',n:'根付'};
const CFI={'':'p|c','武器':'k|u|1||','防具':'g|1|toki|','飾り':'n|suz'};
function craftP(){const d=RPG.d,L=RCP.filter(c=>c8(c)&&(!PREP.cf||SGR[c.t]===PREP.cf));let c=RCP.find(x=>x.id===PREP.cr);if(!c||!L.includes(c))c=L.find(x=>RPG.canR(x))||L[0];PREP.cr=c.id;const q={...RPG.fromR(c)};d.id--;const own=d.bag.find(x=>x.rc===c.id),cur=RPG.on(c.t)||0,ok=RPG.canR(c);
  return`<div class="gr g3" id="pls"><div class="cft">${['','武器','防具','飾り'].map(f=>`<button data-cf="${f}" aria-pressed="${(PREP.cf||'')===f}" aria-label="${f||'すべて'}">${f?IC(CFI[f]):'全'}</button>`).join('')}</div><div class="tls">${L.map(x=>{const o=d.bag.some(y=>y.rc===x.id),k=RPG.canR(x);return tile({t:x.t,w:x.w,r:x.r,s:x.s,rc:x.id,nm:x.nm,fx:[]},`data-cr="${x.id}"`,{on:x===c,c:o?'own':k?'can':'yet',k:o?'<u class="ck">済</u>':k?'<u class="up">作</u>':''})}).join('')}</div></div>
  <div class="fd"><div class="fdb"><div class="fh r${c.r}"><div class="pic">${ICq(q)}</div><div class="fhr"><h4>${c.nm}${wtB(q)}${scB(c.s)}</h4>${stats(q,own?null:cur)}</div></div><div class="nds2">${matL(c.m)}${cst('su',c.su,d.sumi)}${cst('st',c.st,d.st)}</div><div class="fxs">${fxL(q).join('')}</div></div>
  <button class="fo" data-mk="${c.id}" ${own||!ok?'disabled':''}>${IC('p|c')}<b>${own?'持っている':'作る'}</b></button></div>`}
/* 先の巻の品と素材は、そこへ行くまで出さない */
const c8=c=>!c.c||SAVE.d.done||SAVE.d.ch>=c.c,MT8=['kin','ke','siz','o9'];
const matBar=()=>`<div class="mts bar">${Object.keys(MATS).filter(k=>!MT8.includes(k)||RPG.mt(k)>0||c8({c:1})).map(k=>matB(k,RPG.mt(k))).join('')}</div>`;
/* ===== 頭に着ける物：横かぶりの狐面 ===== */
ARMG.mask=()=>{const b=new Bake(),o={jit:.015},W_=0xf6efe2,R_=0xb8262a,K_=0x2a2226,q=(g,m,c,i=.3)=>b.add(g,m,c,{...o,id:i});
  q(new THREE.SphereGeometry(1,14,10,0,TAU,0,Math.PI*.5),T(0,0,0,Math.PI/2,0,0,.088,.040,.104),W_);q(CONE,T(0,-.045,.040,2.05,0,0,.034,.072,.030),W_);q(SPH,T(0,-.064,.072,0,0,0,.010,.008,.008),K_,.6);
  for(const s of[-1,1]){q(CONE,T(s*.056,.108,.004,0,0,s*-.20,.030,.082,.018),W_);q(CONE,T(s*.056,.104,.012,0,0,s*-.20,.017,.056,.014),R_,0);q(BOX,T(s*.036,.018,.044,0,0,s*.38,.036,.011,.010),K_,.6);q(BOX,T(s*.040,.036,.043,0,0,s*.30,.040,.007,.008),R_,0);q(BOX,T(s*.056,-.022,.036,0,0,s*-.30,.030,.006,.008),R_,0);q(BOX,T(s*.054,-.036,.032,0,0,s*-.12,.026,.006,.008),R_,0)}
  q(SPH,T(0,.062,.040,0,0,0,.011,.018,.007),R_,0);return b.geo()};
