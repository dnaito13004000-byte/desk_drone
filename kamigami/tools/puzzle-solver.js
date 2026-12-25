// 詰め神の「出題・全探索・ルール点検」。ゲームには読み込まない道具。
// 使い方：対戦を1回始めた画面の開発者コンソールに貼り付け → PS.init() → PZ_LIST.concat(PZ_DAILY).map(PS.audit) がすべて空ならルール違反なし。
// PS.run(()=>PS.solve(問題)) で解の有無と手順、PS.batch(8000) で新しい問題を作る。
(()=>{
const X=window.PS={};
const LAB=k=>cardLabel(k), NM=u=>cardName(u.id);
X.run=function(fn){const PZ0=window.__puzzle; // 演出なしで本体の処理だけを動かす
 const g={render,sfx,pop,grantReward};render=sfx=pop=function(){};grantReward=w=>({won:w,story:true});window.__NOR=true;window.__fsBusy=true;window.__puzzle='x';window.__S=null;
 try{return fn()}finally{render=g.render;sfx=g.sfx;pop=g.pop;grantReward=g.grantReward;window.__NOR=false;window.__fsBusy=false;window.__puzzle=PZ0}};
const okA=(u,v)=>{if(!v)return c.shrines.length>0&&firstHit(u);if(v.hp<=0)return false;if(v.hero&&(heroLocked(p,u,c)||!firstHit(u)))return false;return !(v.dodge&&!u.hero)};
const acts=()=>{let A=[],seen=new Set();
 p.hand.forEach((k,i)=>{if(seen.has(k))return;seen.add(k);
  if(!p.charged)A.push({t:'m',i,k,lab:'「'+LAB(k)+'」を神力に置く'});
  if(legal(p,k)){if(isSum(k))A.push({t:'p',i,k,lab:'「'+LAB(k)+'」を召喚する'});else{let s=SP[k];if(!s.tgt)A.push({t:'p',i,k,lab:'「'+LAB(k)+'」を使う'});else for(const u of spTargets(p,k))A.push({t:'p',i,k,tu:u.uid,lab:'「'+LAB(k)+'」を'+(u.hero?(c.units.includes(u)?'相手':'自分')+'の主神':'「'+NM(u)+'」')+'に使う'})}}});
 for(const u of p.units){if(u.used||u.hp<=0||sickOf(p,u))continue;for(const v of [...c.units,null])if(okA(u,v))A.push({t:'a',u:u.uid,tu:v?v.uid:0,k:u.id,lab:(u.hero?'主神':'「'+NM(u)+'」')+'で'+(v?(v.hero?'相手の主神':'「'+NM(v)+'」')+'を攻撃する':'神殿を割る')})}
 return A};
const all=()=>[...p.units,...c.units];
const doA=a=>{if(a.t==='m')charge(p,a.i);else if(a.t==='p')play(p,a.i,a.tu?all().find(x=>x.uid===a.tu):undefined);else{let u=p.units.find(x=>x.uid===a.u);resolveStrike(p,u,c,a.tu?c.units.find(x=>x.uid===a.tu):null)}
 p.broken=null;c.broken=null;pendingAsk=null};
const snap=()=>structuredClone({p,c,e:ending}),back=s=>{let k=structuredClone(s);p=k.p;c=k.c;turn=p;ending=k.e};
const SK=new Set(['uid','hitInfo','thunderHit','spearHit','__enterUnit','overflowHit']);
const hash=()=>JSON.stringify([p,c],(k,v)=>SK.has(k)?undefined:v);
X.acts=()=>X.run(acts);
X.solve=function(q,cap=5000){pzBuildQ(q);let memo=new Map(),n=0,over=false;
 const go=()=>{ // 勝ちまでの最短手数（勝てなければ 99）
  if(ending)return ending==='勝利'?0:99;if(!c.units.some(u=>u.hero)||!heroOf(c)||heroOf(c).hp<=0)return ending==='勝利'?0:99;
  let h=hash(),m=memo.get(h);if(m!=null)return m;if(++n>cap){over=true;return 99}memo.set(h,99);
  let s=snap(),b=99;for(const a of acts()){doA(a);let r=go();back(s);if(r+1<b&&r<99)b=r+1;if(over)return 99}
  memo.set(h,b);return b};
 let s0=snap(),L=acts().map(a=>{doA(a);let r=go();back(s0);return {a,r}});if(over)return {over};
 let W=L.filter(x=>x.r<99);if(!W.length)return {win:false,A:L.length};
 // 最短の手順を1本取り出す
 let path=[],D=99;W.forEach(x=>D=Math.min(D,x.r));let guard=0;
 while(!ending&&guard++<20){let s=snap(),best=null;for(const a of acts()){doA(a);let r=go();back(s);if(!best||r<best.r)best={a,r}}path.push(best.a);doA(best.a)}
 let won=ending==='勝利';back(s0);
 // でたらめに動かしたときに勝てる割合
 let w=0,N=80;for(let i=0;i<N;i++){back(s0);for(let j=0;j<16&&!ending;j++){let A=acts();if(!A.length)break;doA(A[Math.floor(Math.random()*A.length)])}if(ending==='勝利')w++}back(s0);
 return {win:won,A:L.length,W:W.length,first:W.map(x=>x.a.lab),D:path.length,path:path.map(a=>a.lab),keys:path.map(a=>a.t+':'+a.k),rnd:w/N,n}};
function pzBuildQ(q){pzBuild(q);p.broken=c.broken=null}
// ---- ルールの点検（このゲームのデッキと場の決まり） ----
const kid=x=>typeof x==='number'?'g'+x:x;
X.audit=function(q){let e=[];for(const [d,mine] of [[q.me,1],[q.foe,0]]){let s=mine?'自:':'敵:',ks=[...(d.u||[]).map(x=>kid(x[0])),...(d.h||[]),...(d.d||[]),...(d.g||[])],n={};
 if((d.u||[]).length>2)e.push(s+'しもべ3体以上');ks.forEach(k=>{n[k]=(n[k]||0)+1;let id=isSum(k)?sumId(k):k;if(!monoOK(d.id,id))e.push(s+'色違い '+LAB(k));if(!battleReady(id)&&!SP[k])e.push(s+'使えない札 '+k)});
 if(Object.values(n).some(x=>x>2))e.push(s+'同じ札3枚以上');if(ks.length>20)e.push(s+'21枚以上');
 if(mine&&(d.mp>d.mx))e.push('神力超過');let hm=stageOf(d.id,d.st||0).hp;if(d.hp>hm)e.push(s+'主神の体力超過');
 for(const x of d.u||[]){if(x[1]&&x[1]>gods[x[0]][1])e.push(s+'体力超過');if(x[2]&&GOD_CARDS[d.id].type!=='天象')e.push(s+'シールドを付けられない色')}
 if((d.sh||0)>3||(d.st===2&&!mine&&d.sh>2))e.push(s+'神殿')}
 return e};
// ---- 出題 ----
const R=a=>a[Math.floor(Math.random()*a.length)],ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const BAN=new Set(['zs-1','ps-2','ps-4','mystic-1','mystic-2','mystic-3','mystic-4','mystic-6','mystic-7','mystic-8','g9','g4','an-4','an-s1','an-s3','od-s2','mirror','scroll','ps-s3','sky-1','sky-8','bolt','zs-4','lk-2','g7','fire-2']);
const POOL={},FO={};X.init=()=>{let P=[...SET_ALL.allies,...SET_ALL.spells].filter(battleReady);for(const h of SET_ALL.heroes){POOL[h]=P.map(kid).filter(k=>!BAN.has(k)&&monoOK(h,isSum(k)?sumId(k):k));FO[h]=SET_ALL.allies.filter(battleReady).filter(k=>monoOK(h,k)&&colorOf(k))}};
X.pool=()=>Object.fromEntries(Object.entries(POOL).map(([k,v])=>[k,v.length]));
const uid=k=>{let i=sumId(k);return i};
X.gen=function(){let h=R(SET_ALL.heroes),f=R(SET_ALL.heroes),cnt={},pick=t=>{for(let i=0;i<60;i++){let k=R(POOL[h]);if((t==='s'&&!isSum(k))||(t==='c'&&isSum(k)))continue;if((cnt[k]||0)>=2)continue;cnt[k]=(cnt[k]||0)+1;return k}return null};
 let mp=ri(2,5),me={id:h,st:R([0,0,1,1,2]),mp,mx:mp,u:[],h:[],d:[],g:[]};for(let i=ri(1,2);i--;)me.u.push([uid(pick('s'))]);for(let i=ri(2,4);i--;)me.h.push(pick(Math.random()<.68?'c':'s'));for(let i=0;i<3;i++)me.d.push(pick());
 if(GOD_CARDS[h].type==='神秘'){for(let i=ri(1,3);i--;)me.g.push(pick());if(h===22)me.so=ri(0,2)}
 let st=R([0,0,1,2]),foe={id:f,st,sh:ri(0,2),u:[]};foe.hp=ri(3,Math.min(9,stageOf(f,st).hp));let fc={};for(let i=ri(st===0&&!foe.sh?1:0,2);i--;){let k=R(FO[f]);if(fc[k])continue;fc[k]=1;let x=[k];if(GOD_CARDS[f].type==='天象'&&Math.random()<.4)x.push(0,1);foe.u.push(x)}
 let q={key:'',lv:1,title:'',hint:'',first:'',me,foe};if([...me.u.map(x=>x[0]),...me.h,...me.d,...me.g].some(k=>k==null))return null;return q};
X.level=r=>{if(!r.win||r.D<3||r.A<5)return 0;let q=r.W/r.A;if(r.D>=5&&r.rnd<=.02&&q<=.25)return 3;if(r.D>=4&&r.rnd<=.075&&q<=.3)return 2;if(r.rnd<=.2&&q<=.4)return 1;return 0};
X.batch=function(ms){let t=performance.now(),out=[],n=0,er=0;while(performance.now()-t<ms){let q=X.gen();if(!q||X.audit(q).length)continue;n++;let r;try{r=X.run(()=>X.solve(q,2500))}catch(e){er++;X.last=String(e.stack).slice(0,300);continue}if(r.over)continue;let l=X.level(r);if(l){q.lv=l;out.push({q,r})}}return {out,n,er,last:X.last}};
// 既存の問題を、題名・ヒント・最初の一手を保ったまま直す
X.sig=t=>{let m=/「([^」]+)」/.exec(t);let act=/置く/.test(t)?'m':/召喚/.test(t)?'s':/攻撃|割る/.test(t)?'a':'c';return act+':'+(m?m[1]:'主神')};
X.fix=function(q0,ms,th){let t=performance.now(),want=X.sig(q0.first),best=null,n=0;const T=k=>{let c=colorOf(k);return c};
 while(performance.now()-t<ms){let q=structuredClone(q0);
  // 相手：色をそろえる。元のしもべの色に主神を合わせるか、しもべを入れ替える
  let cols=[...new Set(q.foe.u.map(x=>T(x[0])))],keepC=cols.length?R(cols):null,H=SET_ALL.heroes.filter(h=>!keepC||GOD_CARDS[h].type===keepC);if(H.length&&Math.random()<.7)q.foe.id=R(H);
  let fc={};q.foe.u=q.foe.u.map(x=>{let k=x[0];if(!monoOK(q.foe.id,k)||fc[k]||Math.random()<.2)k=R(FO[q.foe.id].filter(z=>!fc[z]));fc[k]=1;return GOD_CARDS[q.foe.id].type==='天象'&&x[2]?[k,0,x[2]]:[k]});
  if(Math.random()<.5)q.foe.hp=Math.max(1,(q.foe.hp||5)+ri(-2,3));if(Math.random()<.3)q.foe.sh=ri(0,2);if(Math.random()<.3)q.foe.st=R([0,1,2]);q.foe.hp=Math.min(q.foe.hp,stageOf(q.foe.id,q.foe.st).hp);
  // 自分：3体目を外す／3枚目の札を替える
  while(q.me.u.length>2)q.me.u.splice(ri(0,q.me.u.length-1),1);
  let ks=()=>[...q.me.u.map(x=>kid(x[0])),...q.me.h,...q.me.d,...q.me.g],cntOf=k=>ks().filter(z=>z===k).length;
  for(const z of ['d','g','h'])q.me[z]=q.me[z].map((k,i)=>{if(cntOf(k)>2||(z==='d'&&Math.random()<.15)){let nk=R(POOL[q.me.id].filter(y=>cntOf(y)<2));q.me[z][i]=nk;return nk}return k});
  if(Math.random()<.25){let v=q.me.mp+R([-1,1]);if(v>0)q.me.mp=q.me.mx=v}
  if(X.audit(q).length)continue;n++;let r;try{r=X.run(()=>X.solve(q,2500))}catch(e){continue}if(r.over||!r.win)continue;
  let f=r.first.filter(l=>X.sig(l)===want);if(th){if(!th.every((k,i)=>r.keys.filter(z=>z===k).length>=th.filter(z=>z===k).length))continue}else if(!f.length||f.length<r.W*.5)continue;let l=X.level(r);if(!l)continue;
  let sc=(l===q0.lv?3:0)-r.rnd*10-r.W/r.A*3+(f.length===r.W?2:0);if(!best||sc>best.sc){best={sc,q,r,l,f}}}
 return best?{...best,n}:{n}};
})()
