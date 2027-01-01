'use strict';
/* ===== 育成と装備：墨で鍛え、刀・手裏剣・お守りを集め、珠の色の忍術を覚える ===== */
const RAR=[{n:'並',c:'#756d68',b:'paper'},{n:'良',c:'#2f6db4',b:'blue'},{n:'業物',c:'#b97a14',b:'gold'},{n:'妖',c:'#b3182c',b:'red'}];
const SLOT={k:'刀',s:'手裏剣',o:'お守り'},RANK=['下忍','中忍','上忍','影'],RUP=[3,8,15],RGET=['鉢金と籠手','肩の袖と臑当て','三日月の前立てと面頬'];
/* 特別な効果：n=説明 v=強さ4段階 h=名前に入る字 */
const FXT={
  ex3:{t:'k',h:'爆',v:[45,60,80,110],n:v=>`三撃目が爆ぜる（威力${v}%）`},
  sl:{t:'k',h:'刻',v:[18,28,40,60],n:v=>`刻んだ斬りの威力 +${v}%`},
  burn:{t:'k',h:'焔',v:[4,6,9,13],n:v=>`斬った相手が燃える（毎秒${v}）`},
  ice:{t:'k',h:'氷',v:[7,10,14,20],n:v=>`斬ると${v}%で凍る`},
  vamp:{t:'k',h:'血',v:[30,24,18,12],lo:1,n:v=>`${v}連撃ごとに体力が1もどる`},
  wave:{t:'k',h:'嵐',v:[50,70,95,130],n:v=>`三撃目で斬撃が飛ぶ（威力${v}%）`},
  crit:{t:'k',h:'鋭',v:[6,10,15,22],n:v=>`会心 +${v}%（威力2倍）`},
  dz:{t:'k',h:'断',v:[15,25,38,55],n:v=>`ふらついた相手に +${v}%`},
  air:{t:'k',h:'燕',v:[20,32,48,70],n:v=>`空中攻撃 +${v}%`},
  num:{t:'s',h:'群',v:[1,1,2,3],n:v=>`一度に投げる数 +${v}`},
  prc:{t:'s',h:'貫',v:[1,2,3,9],n:v=>v>5?'すべての敵を貫く':`敵を${v}体まで貫く`},
  exp:{t:'s',h:'雷',v:[60,80,110,150],n:v=>`当たると爆ぜる（威力${v}%）`},
  frz:{t:'s',h:'霜',v:[12,18,26,38],n:v=>`当たると${v}%で凍る`},
  cap:{t:'s',h:'連',v:[1,2,3,5],n:v=>`持てる数 +${v}`},
  ret:{t:'s',h:'輪',v:[20,30,45,65],n:v=>`${v}%で手元にもどる`},
  hp:{t:'o',h:'命',v:[1,1,2,3],n:v=>`体力の上限 +${v}`},
  ki:{t:'o',h:'気',v:[15,25,40,60],n:v=>`気の回復 +${v}%`},
  ke:{t:'o',h:'変',v:[12,20,32,50],n:v=>`変身がたまりやすい +${v}%`},
  sumi:{t:'o',h:'富',v:[10,18,28,45],n:v=>`手に入る墨 +${v}%`},
  luck:{t:'o',h:'福',v:[10,18,30,50],n:v=>`良い装備が落ちやすい +${v}%`},
  dw:{t:'o',h:'響',v:[80,110,150,220],n:v=>`見切ると衝撃波（威力${v}%）`},
  da:{t:'o',h:'返',v:[1.5,1.8,2.2,3],n:v=>`見切った次の一撃が${v}倍`},
  rage:{t:'o',h:'怒',v:[25,40,60,90],n:v=>`体力2以下で攻撃 +${v}%`},
  art:{t:'o',h:'術',v:[12,20,30,45],n:v=>`忍術がたまりやすい +${v}%`},
  rev:{t:'o',h:'蘇',v:[1,1,1,1],mr:2,n:()=>'一度だけ、倒れても立ち上がる'},
};
const UPG={hp:{h:'体',n:'体力の上限 +1'},atk:{h:'力',n:'攻撃 +8%'},slow:{h:'遅',n:'スローが長くなる'},ke:{h:'化',n:'変身が長く、たまりやすい'},luk:{h:'運',n:'墨と良い装備が増える'}},UCOST=[80,160,280,440,650];
const ART={
  red:{h:'炎',nm:'火遁・紅蓮波',n:'炎の柱が前へ走る。当たると燃える',ch:0,c:'#c2362a'},
  gold:{h:'金',nm:'金遁・千両嵐',n:'金の刃が十二枚、敵を追う',ch:1,c:'#b97a14'},
  green:{h:'竹',nm:'木遁・竹林囲い',n:'まわりに竹が突き出る。体力も1もどる',ch:2,c:'#3f7a45'},
  purple:{h:'影',nm:'影分身',n:'八秒のあいだ、影が攻撃をまねる',ch:4,c:'#74469a'},
  blue:{h:'氷',nm:'氷遁・白夜',n:'敵を凍らせる。凍った敵への攻撃 +30%',ch:5,c:'#2c62a6'}};
const LOOPN=['本編','修羅 一','修羅 二','修羅 三','修羅 四','修羅 五','修羅 六','修羅 七','修羅 八','修羅 九'];
const ST={atk:1,mhp:6,fx:{},grd:0,sd:0,ammo:0,tier:0,slow:1,kir:1,keT:22,keG:1,artG:1};
const RPG={vis:[],shown:0,tq:null,
  get d(){return SAVE.d.rp},
  /* 保存の用意。前の試作から続ける人には、進んだ巻の分だけ墨を渡す */
  init(){let d=SAVE.d.rp;if(!d||typeof d!=='object'){d=SAVE.d.rp={sumi:SAVE.d.ch*240,up:{},eq:{},bag:[],els:[],art:null,id:1,loop:0,lmax:SAVE.d.done?1:0,sn:{}};const M={見習い:'未熟',下忍:'及第',中忍:'見事',上忍:'天晴',天晴:'神業'};for(const i in SAVE.d.best){const b=SAVE.d.best[i];b.r=M[b.r]||b.r}}for(const k in UPG)d.up[k]=clamp(d.up[k]|0,0,5);d.bag=(d.bag||[]).filter(q=>q&&SLOT[q.t]);d.eq=d.eq||{};d.sn=d.sn||{};d.els=(Array.isArray(d.els)?d.els:[]).filter(k=>EL[k]);for(const q of d.bag)if(q.t==='k'&&!(q.el&&EL[q.el])){const F=q.fx.map(f=>f[0]);q.el=F.includes('burn')?'fire':F.includes('ice')?'ice':null}if(!this.arts().includes(d.art))d.art=this.arts().slice(-1)[0]||null;d.loop=clamp(d.loop|0,0,d.lmax|0);this.calc()},
  put(){SAVE.put()},
  lv(){return G.ch+1+this.d.loop*7},
  arts(){const A=Object.keys(ART).filter(k=>SAVE.d.ch>ART[k].ch||SAVE.d.done);return this.d.bag.some(q=>q.el)?[...A,'kat']:A},
  /* いま術の印で出るもの。刀にタイプがなければ、覚えた忍術になる */
  cur(){const d=this.d,e=SP.el();if(d.art==='kat'){if(e)return{k:'kat',h:EL[e].h,c:EL[e].c,l:'必殺 '+DAN[G.dan||1]};const a=this.arts().filter(k=>k!=='kat').slice(-1)[0];return a?{k:a,h:ART[a].h,c:ART[a].c,l:'忍術'}:null}return d.art?{k:d.art,h:ART[d.art].h,c:ART[d.art].c,l:'忍術'}:null},
  item(id){return this.d.bag.find(q=>q.id===id)},
  on(t){return this.item(this.d.eq[t])},
  ups(){let n=0;for(const k in UPG)n+=this.d.up[k];return n},
  calc(){const u=this.d.up,F={};for(const t in SLOT){const q=this.on(t);if(q)for(const[k,v]of q.fx)F[k]=k==='vamp'?Math.min(F[k]||99,v):(F[k]||0)+v}const k=this.on('k'),s=this.on('s'),o=this.on('o'),n=this.ups();
    Object.assign(ST,{fx:F,k,s,o,atk:(1+u.atk*.08)*(1+(k?this.bv(k):0)/100),mhp:Math.max(3,6+u.hp+(F.hp||0)-(k&&k.r===3?1:0)),slow:1-u.slow*.10,kir:1+(F.ki||0)/100,keT:22+u.ke*3,keG:(1+u.ke*.10)*(1+(F.ke||0)/100),artG:1+(F.art||0)/100,grd:o?this.bv(o):0,sd:s?this.bv(s):0,ammo:s?3+(F.cap||0):0,luk:u.luk*8+(F.luck||0),sum:(1+u.luk*.06)*(1+(F.sumi||0)/100),tier:RUP.filter(x=>n>=x).length});
    const H=G.hero;if(H){H.hp=Math.min(H.hp,ST.mhp);H.look()}lifeN()},
  /* --- 品を作る --- */
  make(t,r,lv){const M=[1,1.25,1.55,2][r],b=t==='k'?Math.round((4+lv*1.7)*M):t==='s'?Math.round((5+lv*.55)*M):Math.round((3+lv*.45)*M),n=[1,1,2,3][r],E=this.d.els||[],el=t==='k'&&E.length&&Math.random()<.85?E[Math.random()*E.length|0]:null,P=Object.keys(FXT).filter(k=>FXT[k].t===t&&r>=(FXT[k].mr||0)&&(k!=='burn'||el==='fire')&&(k!=='ice'||el==='ice')),fx=[];
    while(fx.length<n&&P.length){const k=P.splice(Math.random()*P.length|0,1)[0],g=clamp(r+(Math.random()<.22?-1:Math.random()<.16?1:0),0,3);fx.push([k,FXT[k].v[g],g])}
    const h=FXT[fx[0][0]].h,nm={k:[`${h}の刀`,`${h}丸`,`業物・${h}月`,`妖刀・${h}喰`],s:[`${h}の手裏剣`,`${h}星`,`業物・${h}車`,`妖星・${h}`],o:[`${h}のお守り`,`${h}守`,`${h}の勾玉`,`妖玉・${h}`]}[t][r];return{id:this.d.id++,t,r,lv,b,nm,fx,...(el?{el}:{})}},
  /* 鍛えた分を足した強さ。守りは5割まで */
  bv(q){const v=Math.round(q.b*(1+(q.p||0)*.10)+(q.p||0)*(q.t==='o'?.5:1));return q.t==='o'?Math.min(50,v):v},
  nm(q){return q.nm+(q.p?' +'+q.p:'')},
  base(q){const v=this.bv(q);return q.t==='k'?`攻撃 +${v}%`:q.t==='s'?`威力 ${v}`:`守り ${v}%`},
  fcost(q){return Math.round((26+q.lv*4)*[1,1.4,2.2,3.4][q.r]*(1+(q.p||0)*.55))},
  forge(id){const q=this.item(id),c=q&&this.fcost(q);if(!q||(q.p||0)>8||this.d.sumi<c)return;this.d.sumi-=c;q.p=(q.p||0)+1;this.calc();this.put();SFX.tink();SFX.up();const H=G.hero;FX.splash(H.s,H.y+1.2,14,'gold',6,0,.22)},
  lines(q){const L=q.fx.map(([k,v])=>FXT[k].n(v));if(q.el)L.unshift(EL[q.el].fx);if(q.t==='k'&&q.r===3)L.push('代償：体力の上限 -1');return L},
  pw(q){return q?this.bv(q)*(q.t==='o'?1.6:2)+q.fx.reduce((a,f)=>a+9+f[2]*7,0)+(q.el?16:0)-(q.t==='k'&&q.r===3?4:0):-1},
  price(q){return Math.round((6+q.lv*1.5)*[1,2,4.5,10][q.r]*(1+(q.p||0)*.5))},
  rare(up=0){const L=ST.luk/100,l=this.lv(),w=[66,24+l*1.1,(4+l*1.0)*(1+L),(.5+l*.34)*(1+L)];if(up>0)w[0]*=up>1?0:.25;if(up>2)w[1]*=.45;let x=Math.random()*w.reduce((a,b)=>a+b);for(let i=0;i<4;i++){x-=w[i];if(x<=0)return i}return 0},
  /* --- 落とす・拾う --- */
  gain(n,s,y){n=Math.round(n*ST.sum);this.d.sumi+=n;G.gotS=(G.gotS||0)+n;},
  drop(f){const e=f.o&&f.o.el,H=G.hero;this.gain((f.E?f.E.hp:30)*(MS.on?.2:.34)*(1+G.ch*.08+(G.loop||0)*.45)*(e?3:1)*(1+Math.min(G.combo,30)*.015),f.s,f.y+1.6);const has=t=>this.d.bag.some(q=>q.t===t)||G.items.some(q=>q.it&&q.it.t===t);let t=null,up=0;
    if(!has('k')&&f.s>0)t='k';else if(!has('s')&&Math.random()<.75)t='s';else if(!has('o')&&Math.random()<.6)t='o';else if(e||Math.random()<.13*(1+ST.luk/160)){t='kso'[Math.random()*3|0];up=e?1:0}
    if(t){const g=Math.max(floorAt(f.s,f.y+1).y,groundY(f.s));this.toss(this.make(t,this.rare(up),this.lv()),f.s,g)}},
  bossDrop(s,y){const l=G.loop>0;for(let i=0;i<2;i++)G.later(.35+i*.3,()=>this.toss(this.make('kso'[(G.ch+i*2+(Math.random()*2|0))%3],this.rare(i?1:l||G.ch>2?3:2),this.lv()),s+(i?-1.3:1.3),y,1))},
  toss(it,s,y,auto){if(y<-5){y=groundY(G.hero.s);s=G.hero.s}const m=new THREE.Mesh(gg('it'+it.r,()=>itemGeo(it.r)),GEARM);G.scene.add(m);const q={s,y:y+.55,k:'eq',it,m,t:0,auto};q.b=lootBeam(it.r);G.items.push(q);SFX.drop(it.r);FX.splash(s,y+.6,8+it.r*7,['ink','blue','gold','crim'][it.r],5,0,.26);if(it.r>1){G.shake(.15);0}},
  pick(it){const d=this.d;d.bag.push(it);G.gotI=(G.gotI||0)+1;SFX.get();const cur=this.on(it.t);let st='';if(!cur){d.eq[it.t]=it.id;this.calc();st='e';if(!d.sn[it.t]){d.sn[it.t]=1;const h={k:'刀を手に入れた。攻撃が斬撃に変わる',t:'鍔を手に入れた。弾いた時の力が変わる',g:'装束を手に入れた。体が強くなる',o:'お守りは、持っているだけで効く'}[it.t];G.later(.4,()=>G.hint(h,5))}}else st=this.pw(it)>this.pw(cur)?'u':'d';
    if(d.bag.length>60){const L=d.bag.filter(q=>d.eq[q.t]!==q.id&&q!==it&&!q.sg).sort((a,b)=>this.pw(a)-this.pw(b));if(L[0])this.melt(L[0].id,true)}this.toast(it,st);this.put()},
  equip(id){const q=this.item(id);if(!q)return;this.d.eq[q.t]=id;this.calc();this.put();SFX.sheath();if(q.el&&G.mode!=='title')TR.warm(q.el);const H=G.hero;if(G.mode==='play')FX.splash(H.s,H.y+1.2,10,['ink','blue','gold','crim'][q.r],4,0,.24)},
  melt(id,q0){const i=this.d.bag.findIndex(q=>q.id===id);if(i<0||this.d.bag[i].sg||this.d.eq[this.d.bag[i].t]===id)return;const q=this.d.bag.splice(i,1)[0];this.d.sumi+=this.price(q);if(!q0){SFX.puff();this.put()}},
  /* 拾った品の知らせ。強ければその場で装備できる */
  toast(q,st){const e=$('loot');if(this.tq&&e.classList.contains('on')){const w=this.tq;if(st!=='u'||q.r<w.r&&q.t!==w.t||q.t===w.t&&this.pw(q)<this.pw(w))return}clearTimeout(this.tt);this.tq=st==='u'?q:null;e.className='r'+q.r+' on '+st;e.innerHTML=`<i>${RAR[q.r].n}</i>${elB(q.el)}<b>${q.nm}</b><span>${this.base(q)}　${FXT[q.fx[0][0]].n(q.fx[0][1])}</span><em>${st==='e'?'装備した':st==='u'?(TOUCH?'▲ 装備する':'▲ E で装備'):'しまった'}</em>`;e.disabled=st!=='u';this.tt=setTimeout(()=>{e.classList.remove('on');this.tq=null},st==='u'?6500:3200)},
  quick(){const q=this.tq;if(!q)return;this.tq=null;this.equip(q.id);const e=$('loot');e.classList.remove('u');e.classList.add('e');e.disabled=true;e.querySelector('em').textContent='装備した';clearTimeout(this.tt);this.tt=setTimeout(()=>e.classList.remove('on'),1100)},
  /* --- 攻撃の強さ --- */
  pre(f,o){if(o.raw||o.chain)return{m:1};const F=ST.fx,H=G.hero;let m=o.star?1+(ST.atk-1)*.5:o.refl?1+(ST.atk-1)*.7:ST.atk,cr=false;if(F.sl&&G.slowOn)m*=1+F.sl/100;if(F.dz&&f.st==='dizzy')m*=1+F.dz/100;if(F.air&&o.air)m*=1+F.air/100;if(F.rage&&H.hp<=2)m*=1+F.rage/100;if(f.frz>0)m*=1.3;if(H.da>1&&!o.star){m*=H.da;H.da=0}if(Math.random()<.03+(F.crit||0)/100){cr=true;m*=2}return{m,cr}},
  post(f,dmg,dir,o){if(o.raw||o.chain)return;const F=ST.fx,H=G.hero;SP.on(f,dmg,dir,o);SP.gain((o.star?.008:.016));if(F.vamp&&G.combo%F.vamp===0&&H.hp<ST.mhp){H.hp++;SFX.get();G.pop('吸命',H.s,H.y+2.5,'r')}
    if(!o.star&&!o.refl){if(F.burn)this.burn(f,F.burn*(1+(ST.atk-1)*.6));if(F.ice&&Math.random()*100<F.ice)this.freeze(f,1.5);if(o.k3&&F.ex3)this.blast(f.s,f.y+.9,2.5,dmg*F.ex3/100,f)}
    if(o.star){if(F.exp)this.blast(f.s,f.y+.9,1.9,dmg*F.exp/100,f,1);if(F.frz&&Math.random()*100<F.frz)this.freeze(f,1.4)}},
  each(s,r,fn){for(const f of[...G.foes])if(!f.dead&&!f.gone&&f.st!=='in'&&f.st!=='fly'&&f.st!=='x'&&Math.abs(f.s-s)<r+f.r)fn(f)},
  blast(s,y,r,dmg,src,sm){sm?SFX.tink():SFX.boom();FX.hit(s,y,sm?1.2:1.9,'fire');FX.splash(s,y,sm?8:20,'fire',sm?5:9,0,sm?.3:.5);if(!sm){FX.ring(s,y-.7,r);G.jolt(.5,0,.6)}this.each(s,r,f=>{if(Math.abs(f.y+f.h*.5-y)<f.h*.5+1.4)G.strike(f,dmg,Math.sign(f.s-s)||G.hero.face,{raw:1,big:!sm})})},
  burn(f,d){f.brn={t:3,d,k:0}},
  freeze(f,t){if(f.dead||f.st==='fly')return;if(f.boss){f.poise+=f.max*.02;FX.splash(f.s,f.y+f.hc,8,'ice',5,0,.26);return}f.frz=Math.max(f.frz||0,t);f.mark(null);if(f.st==='tel'||f.st==='atk'||f.st==='hurt'){f.st='walk';f.t=0;f.cool=.7;f.at=null;f.bm=0;f.free()}FX.splash(f.s,f.y+1,12,'ice',5,0,.26);SFX.ice()},
  /* --- 忍術 --- */
  cast(){const H=G.hero,C=this.cur(),k=C&&C.k;if(!k||(G.art||0)<1||G.mode!=='play'||H.dead||H.hurtT>0||H.hen>0||G.cine||G.talk||H.atk&&(H.atk.k==='cast'||H.atk.k==='sp')||EV.trial)return false;if(k==='kat')return SP.cast();G.art=0;H.atk={k:'cast',t:0,d:.52,f:.14,hang:.4,air:false};H.crouch=false;H.cT=0;H.vs*=.2;if(!H.gnd)H.vy=Math.max(H.vy,2);H.inv=Math.max(H.inv,.7);SFX.art();G.pop(ART[k].h,H.s-H.face*.2,H.y+3.3,'ak '+k,1);G.focus=Math.max(G.focus||0,.22);G.later(.16,()=>this['a_'+k](H,24*ST.atk*(1+G.ch*.05+G.loop*.3)));return true},
  put3(m,t,o){this.vis.push({m,t:0,d:t,fr:AR.on?AR.fr:null,...o});return m},
  a_red(H,p){const f=H.face,s0=H.s,y0=H.y;for(let i=0;i<8;i++)G.later(i*.055,()=>{const s=s0+f*(1.3+i*1.15),g=groundY(s);if(g<-10)return;const y=Math.abs(g-y0)<3?g:y0;for(let j=0;j<2;j++)this.put3(engMesh('FLAME',1,1,j?'red':'fire'),R(.62,.85),{k:'p',s:s+R(-.25,.25),y:y-.15,w:R(2.5,3.3),h:R(2.2,3.1)+i*.18,z:j*-.18});SFX.fire();G.shake(.2);FX.splash(s,y+.4,7,'fire',6,f*.4,.36);this.each(s,.75,q=>{if(q.lf===G.rt)return;if((q.afr||0)>G.rt)return;q.afr=G.rt+.4;G.strike(q,p*1.25,f,{raw:1,big:true});this.burn(q,p*.22)})})},
  a_gold(H,p){for(let i=0;i<12;i++)G.later(i*.045,()=>{const a=(i/11-.5)*1.5,L=G.foes.filter(f=>!f.dead&&!f.gone&&f.st!=='fly'&&f.st!=='in'&&Math.abs(f.s-H.s)<13),tg=L.length?L[i%L.length]:null,m=new THREE.Mesh(PARTS.star,gg('gm',()=>FX.flat(FX.COL.gold)));m.scale.setScalar(1.25);G.scene.add(m);G.stars.push({s:H.s,y:H.y+1.4,vs:Math.cos(a)*13*(tg?Math.sign(tg.s-H.s)||1:H.face),vy:Math.sin(a)*13+3,t:0,m,hit:new Set(),dm:p*.36,pr:0,tg,raw:1});SFX.star()})},
  a_green(H,p){const s0=H.s;if(H.hp<ST.mhp){H.hp++;SFX.get()}for(let i=0;i<14;i++){const d=(i%2?1:-1)*(.9+(i>>1)*.62);G.later((i>>1)*.04,()=>{const s=s0+d,g=groundY(s);if(g<-10||Math.abs(g-H.y)>3.4)return;const m=new THREE.Mesh(gg('bam',bamGeo),GEARM);G.scene.add(m);this.put3(m,.95,{k:'b',s,y:g,dp:R(-.5,.5),rz:-Math.sign(d)*R(.12,.4),h:R(.85,1.2)});FX.dust(s,g,2);FX.splash(s,g+.3,3,'leaf',5,0,.24);if(i<2)SFX.pil();G.shake(.18);this.each(s,.4,q=>{if((q.afr||0)>G.rt)return;q.afr=G.rt+.6;G.strike(q,p*1.5,Math.sign(d),{raw:1,big:true})})})}},
  a_purple(H){H.echo=8;FX.splash(H.s,H.y+1,26,'vio',7,0,.45);SFX.puff();G.hint('影が攻撃をまねる',2)},
  a_blue(H,p){G.flash=.4;FX.ring(H.s,H.y+.15,9,'ice');for(let i=0;i<34;i++)FX.p(H.s+R(-7,7),H.y+R(.2,3.4),R(-1,1),{vs:R(-1,1),vy:R(-.5,1.5),g:1,c:'ice',sz:R(.10,.26),life:R(.5,1.2)});this.each(H.s,11,q=>{if(q.boss){q.poise+=q.max*.10;G.strike(q,p*1.1,Math.sign(q.s-H.s)||1,{raw:1,big:true})}else{G.strike(q,p*.4,Math.sign(q.s-H.s)||1,{raw:1});this.freeze(q,3.2)}})},
  /* --- 毎コマ --- */
  step(w,dt){const H=G.hero;if(G.mode==='play'&&!G.talk){SP.gain(w/24);if(H.am<ST.ammo){H.amT=(H.amT||0)+w;if(H.amT>1.5){H.amT=0;H.am++}}if(H.echo>0)H.echo-=w}
    for(const f of G.foes){const b=f.brn;if(b&&!f.dead){b.t-=w;b.k+=w;if(Math.random()<w*16)FX.p(f.s+R(-.4,.4),f.y+(f.fly>0?f.fly:0)+R(.3,f.h*.8),R(.1,.3),{vy:R(1.4,2.8),g:-1,c:'fire',sz:R(.14,.3),life:.4});if(!f.boss)f.pu.u.gl.value.set(1,.42,.10,.5+.3*Math.sin(G.time*22));if(b.k>.5){b.k-=.5;const d=b.d*.5;if(f.hp-d<=0&&f.st!=='fly'&&f.st!=='x'&&!f.gone)f.hurt(d,H.face,{});else if(!f.gone&&f.hp>d)f.hp-=d}if(b.t<=0){f.brn=null;if(!f.boss)f.pu.u.gl.value.w=0}}}
    for(let i=this.vis.length;i--;){const q=this.vis[i];if(AR.on)AR.fr=q.fr||AR.fr;q.t+=w;const k=q.t/q.d,a=PATH.ang(q.s);if(q.k==='p'){PATH.pos(q.s,.14+(q.z||0),q.y+q.h/2,q.m.position);q.m.rotation.y=a;q.m.scale.set(q.w,q.h,1);q.m.material.uniforms.k.value=k}else{const e=k<.16?sstep(0,.16,k):1-sstep(.62,1,k);PATH.pos(q.s,q.dp,q.y-2.7*q.h*(1-e),q.m.position);q.m.rotation.set(0,a,q.rz);q.m.scale.setScalar(q.h)}if(k>=1){q.k==='p'?rmMesh(q.m):q.m.removeFromParent();this.vis.splice(i,1)}}if(AR.on)AR.frameH()},
  clear(){for(const q of this.vis)q.k==='p'?rmMesh(q.m):q.m.removeFromParent();this.vis=[];$('loot').classList.remove('on');this.tq=null},
  /* 墨の数字を数え上げながら見せる */
  hud(){const d=this.d,n=d.sumi;if(this.shown!==n){const k=Math.max(1,Math.ceil(Math.abs(n-this.shown)*.18));this.shown=n>this.shown?Math.min(n,this.shown+k):Math.max(n,this.shown-k);$('wsu').textContent=this.shown.toLocaleString()}const p=Math.round((G.art||0)*60),C=this.cur(),q=(C?C.k+C.h+C.l:'')+p;if(q!==this.kq){this.kq=q;const b=$('bt');b.hidden=!C;b.style.setProperty('--p',p/60);b.classList.toggle('rdy',p>=60);b.classList.toggle('kat',!!C&&C.k==='kat');if(C){b.firstChild.textContent=C.h;b.style.setProperty('--ac',C.c);b.querySelector('small').textContent=C.l;[...b.querySelectorAll('s')].forEach((e,i)=>e.classList.toggle('f',i<(G.dan||1)))}}},
};
/* 落ちた品：漆の印籠 */
function itemGeo(r){const b=new Bake(),o={jit:.02},c=[0x5b5048,0x2a5a9a,0xb9882e,0x8a1420][r];for(let i=0;i<3;i++)b.add(BOX,T(0,(i-1)*.125,0,0,0,0,.27,.115,.13),c,{...o,id:r>1?.6:.3});b.add(BOX,T(0,.02,.068,0,0,0,.10,.16,.012),r===3?0xff3a3a:0xf0dcae,{...o,id:r===3?1:.6});b.add(CYL6,T(0,.26,0,0,0,0,.012,.17,.012),0xa82c2e,o);b.add(SPH,T(0,.35,0,0,0,0,.045,.045,.045),0xe6d6ae,o);return b.geo()}
function bamGeo(){const b=new Bake(),o={jit:.05};for(let i=0;i<5;i++){b.add(CYL,T(0,.27+i*.54,0,0,0,0,.075-.004*i,.53,.075-.004*i),0x6f9a48,{...o,id:.3});b.add(CYL,T(0,.54+i*.54,0,0,0,0,.084-.004*i,.03,.084-.004*i),0x4d7434,{...o,id:.3})}b.add(CONE,T(0,2.86,0,0,0,0,.06,.36,.06),0xe4dcae,{...o,id:.3});for(let i=0;i<4;i++)b.add(CONE,T(.12*(i%2?1:-1),1.2+i*.42,0,0,0,(i%2?-1:1)*1.1,.03,.34,.012),0x5d8a3e,o);return b.geo()}
/* 体力の印の数を合わせる */
function lifeN(){const l=$('life'),n=ST.mhp;if(l.childElementCount===n)return;const s=l.firstElementChild.outerHTML;l.innerHTML=s.repeat(n);l.classList.toggle('sm',n>7);G.hudx=1}

const elB=el=>el?`<u class="eb" style="--ec:${EL[el].c}">${EL[el].h}</u>`:'';
/* 指でなぞって送る。縦持ちで舞台を回している時も、見た目どおりの向きに動く */
const DS={L:null,
  /* 触った所から親をたどって、送れる入れ物を探す */
  find(e){for(;e&&e!==stage;e=e.parentElement){const y=e.scrollHeight>e.clientHeight+2,x=e.scrollWidth>e.clientWidth+2;if(!x&&!y)continue;const c=getComputedStyle(e);if(y&&/auto|scroll/.test(c.overflowY))return[e,1];if(x&&/auto|scroll/.test(c.overflowX))return[e,0]}return null},
  set(d){this.L[this.ax?'scrollTop':'scrollLeft']=d},get(){return this.L[this.ax?'scrollTop':'scrollLeft']}};
stage.addEventListener('pointerdown',e=>{DS.L=null;DS.mv=false;cancelAnimationFrame(DS.r);if(!e.target.closest('.scr')||e.target.closest('textarea')||TUT.on)return;const f=DS.find(e.target);if(!f)return;[DS.L,DS.ax]=f;DS.id=e.pointerId;DS.x=DS.x0=local(e)[DS.ax];DS.s=DS.get();DS.v=0;DS.t=performance.now()});
addEventListener('pointermove',e=>{if(!DS.L||e.pointerId!==DS.id)return;const x=local(e)[DS.ax],d=x-DS.x0;if(!DS.mv&&Math.abs(d)>8){DS.mv=true;DS.x0+=Math.sign(d)*8}if(!DS.mv)return;const t=performance.now(),dt=Math.max(1,t-DS.t);DS.v=DS.v*.6+(x-DS.x)/dt*.4;DS.x=x;DS.t=t;DS.set(DS.s-(x-DS.x0))});
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(!DS.L||e.pointerId!==DS.id)return;if(!DS.mv){DS.L=null;return}setTimeout(()=>{DS.mv=false},60);let v=performance.now()-DS.t<70?DS.v:0,l=performance.now(),p=DS.get();const go=n=>{const d=Math.min(40,n-l);l=n;p-=v*d;DS.set(p);v*=Math.pow(.996,d);if(Math.abs(v)>.03&&DS.L&&DS.L.isConnected)DS.r=requestAnimationFrame(go)};if(Math.abs(v)>.05)DS.r=requestAnimationFrame(go)});
stage.addEventListener('click',e=>{if(DS.mv){DS.mv=false;e.stopPropagation();e.preventDefault()}},true);
