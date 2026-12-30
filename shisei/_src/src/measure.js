// 点から数値を出し、判定・点数・タイプを決める
const D=180/Math.PI,mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
export const AV=2,CV=2; // CV：計算の版。上げると、保存ずみの記録を同じ点から計算し直す。AV：測り方の版。1は以前の版（耳の位置の補正なし）
export const PTS={front:[['eyeR','右目'],['eyeL','左目'],['shR','右肩'],['shL','左肩'],['hipR','右腰'],['hipL','左腰'],['kneeR','右膝'],['kneeL','左膝'],['ankR','右足首'],['ankL','左足首']],side:[['ear','耳の穴'],['sh','肩'],['hip','腰'],['knee','膝'],['ank','くるぶし']]};
/* 項目：a以上で「注意」、b以上で「要ケア」。＋は お客様の左／前。c＝点数に使う項目。mid＝まっすぐ立ったときの基準 */
export const I={
 head:{v:'front',n:'頭の傾き',u:'°',a:2.5,b:5,c:1,g:'head',at:'eye',s:l=>`頭が${l}に傾いています`},
 neckX:{v:'front',n:'頭の左右の位置',u:'cm',a:1.5,b:3,g:'head',at:'eye',s:l=>`頭が肩の中心より${l}に寄っています`},
 shoulder:{v:'front',n:'肩の高さ',u:'°',a:2,b:4,c:1,g:'sh',at:'sh',w:['右が低い','そろっている','左が低い'],s:l=>`${l}の肩が下がっています`},
 chestX:{v:'front',n:'胸の左右の位置',u:'cm',a:1.5,b:3,g:'lr',at:'sh',s:l=>`胸が腰より${l}に寄っています`},
 pelvis:{v:'front',n:'骨盤の傾き',u:'°',a:2.5,b:4.5,c:1,g:'pelvis',at:'hip',w:['右が低い','そろっている','左が低い'],s:l=>`骨盤の${l}側が下がっています`},
 pelR:{v:'front',n:'骨盤の向き',u:'°',a:8,b:16,ref:1,two:1,rot:1,g:'rot',at:'hip',w:['右が前','正面','左が前'],s:l=>`骨盤の${l.replace('が前','')}側が前に出ています`},
 twist:{v:'front',n:'骨盤に対する胸の向き',u:'°',a:8,b:16,ref:1,two:1,rot:1,g:'rot',at:'sh',w:['左向き','そろっている','右向き'],s:l=>`胸が骨盤より${l.replace('向き','')}を向いています`},
 waistX:{v:'front',n:'腰の左右の位置',u:'cm',a:1.5,b:3,g:'lr',at:'hip',s:l=>`腰が足元より${l}に寄っています`},
 knee:{v:'front',n:'O脚・X脚',u:'%',a:3,b:6,c:1,g:'knee',at:'knee',w:['X脚','まっすぐ','O脚'],s:l=>`${l}の傾向があります`},
 center:{v:'front',n:'全身の左右の傾き',u:'°',a:1,b:2,c:1,g:'lr',at:'ank',s:l=>`体全体が${l}に傾いています`},
 headFwd:{v:'side',n:'頭の前後の位置',u:'cm',a:2.5,b:5,c:1,g:'fwd',at:'ear',one:1,s:l=>`頭が肩より${l}に出ています`},
 cva:{v:'side',n:'首の角度（CVA）',u:'°',a:0,b:6,g:'fwd',at:'ear',cva:1,s:()=>'頭が首の付け根より前に出ています'},
 trunk:{v:'side',n:'上半身の前後の傾き',u:'°',a:4,b:8,c:1,g:'trunk',at:'sh',s:l=>`上半身が${l}に傾いています`},
 pelvisS:{v:'side',n:'腰の前後の位置',u:'°',a:3.5,b:6.5,mid:3.5,c:1,g:'hipfb',at:'hip',s:l=>`腰が${l==='前'?'前に出ています':'後ろに引けています'}`},
 tiltS:{v:'side',n:'骨盤の前後の傾き',u:'',a:.9,b:1.8,mid:-.25,ref:1,two:1,est:1,g:'tilt',at:'hip',w:['後傾ぎみ','ふつう','前傾ぎみ'],s:l=>`骨盤が${l}です`},
 kneeS:{v:'side',n:'膝の曲がり・反り',u:'°',a:5,b:9,c:1,g:'kneeS',at:'knee',w:['反り','まっすぐ','曲がり'],s:l=>l==='曲がり'?'膝が曲がっています':'膝が後ろに反っています'},
 bodyS:{v:'side',n:'全身の前後の傾き',u:'°',a:2.5,b:4.5,mid:2,g:'fb',at:'ank',s:l=>`体全体が${l}に傾いています`},
 kyph:{v:'side',n:'背中の丸み',u:'cm',a:4,b:7,ref:1,g:'back',at:'sh',w:['','まっすぐ','丸み'],s:()=>'背中の丸みが大きめです'},
 lord:{v:'side',n:'腰の反り',u:'cm',a:3.2,b:4.5,ref:1,g:'lumbar',at:'hip',w:['','ふつう','反り'],s:()=>'腰の反りが大きめです'}
};
export const ORDER=Object.keys(I);
export const CORE=ORDER.filter(k=>I[k].c);
const LR=['右','まっすぐ','左'],FB=['後ろ','まっすぐ','前'];
const words=k=>I[k].w||(I[k].v==='front'?LR:FB);
export const dev=(k,v)=>k==='cva'?50-v:v-(I[k].mid||0);
export function lev(k,v){const o=I[k],d=dev(k,v);if(o.ref)return 0;if(o.cva)return d<=0?0:d<=o.b?1:2;if(o.one&&d<0)return 0;const x=Math.abs(d);return x<o.a?0:x<o.b?1:2}
const near=(k,v)=>{const u=I[k].u,x=Math.abs(dev(k,v));return x<(u==='°'?.5:u==='%'?1:.4)};
/* 帯のどこに印を置くか（−3〜＋3） */
export function cell(k,v){const o=I[k],d=dev(k,v),l=lev(k,v),x=Math.abs(d);if(o.ref){const c=x<o.a?0:x<o.b?1:2;return o.two&&d<0?-c:c}if(o.cva)return l?l+1:0;const c=l?l+1:near(k,v)||x<o.a*.3?0:1;return d<0?-c:c}
export const side=(k,v)=>words(k)[k==='cva'?(dev(k,v)>0?2:1):cell(k,v)===0?1:dev(k,v)<0?0:2];
export const num=(k,v)=>{if(I[k].est)return '推定';const x=Math.abs(k==='cva'?v:dev(k,v));return (x<9.95?x.toFixed(1):String(Math.round(x)))+I[k].u};
export const say=(k,v)=>{const o=I[k];return cell(k,v)===0?`${o.n}：${words(k)[1]}`:o.s(words(k)[dev(k,v)<0?0:2].replace('が低い',''))};
export const val=(k,v)=>I[k].est?side(k,v):k==='cva'?num(k,v):cell(k,v)===0?words(k)[1]:`${side(k,v)} ${num(k,v)}`;
const HGT={kid:135,teen:160,adult:166,senior:158};
export const valH=(k,v)=>I[k].est?`<i>${side(k,v)}</i>`:k==='cva'?num(k,v):cell(k,v)===0?`<i>${words(k)[1]}</i>`:`<i>${side(k,v)}</i>${num(k,v)}`;
/* 1cmが何ピクセルか。目（耳）から足首までの長さと身長から求める */
export function scale(view,p,w){const h=w.height||HGT[w.age]||165,r=w.age==='kid'?.875:.89;const top=view==='front'?p.eyeR&&p.eyeL&&mid(p.eyeR,p.eyeL):p.ear,bot=view==='front'?p.ankR&&p.ankL&&mid(p.ankR,p.ankL):p.ank;return top&&bot?Math.abs(bot[1]-top[1])/(h*r):null}
const out=(p,w,h)=>!p||p[0]<0||p[1]<0||p[0]>w||p[1]>h;
/* 写真に写っていない点 */
export const cut=(view,s)=>PTS[view].map(q=>q[0]).filter(k=>out(s.pts[k],s.w,s.h));
/* s:{pts,w,h,F} w:{age,height} → {項目:値} */
export function measure(view,s,w){
 const r={},p=s.pts,no=new Set(cut(view,s)),ok=(...k)=>k.every(x=>p[x]&&!no.has(x)),cm=ok(...(view==='front'?['ankR','ankL']:['ank']))?scale(view,p,w):null;
 if(view==='front'){
  const sx=Math.sign(p.shL&&p.shR?p.shL[0]-p.shR[0]:1)||1,th=(L,R)=>Math.atan2(L[1]-R[1],Math.abs(L[0]-R[0])||1)*D,tv=(t,b)=>Math.atan2((t[0]-b[0])*sx,(b[1]-t[1])||1)*D;
  const sm=ok('shL','shR')&&mid(p.shL,p.shR),hm=ok('hipL','hipR')&&mid(p.hipL,p.hipR),am=ok('ankL','ankR')&&mid(p.ankL,p.ankR),em=ok('eyeL','eyeR')&&mid(p.eyeL,p.eyeR);
  const c=cm||(sm&&hm?Math.abs(hm[1]-sm[1])/((w.height||HGT[w.age]||165)*.29):null);
  if(em)r.head=th(p.eyeL,p.eyeR);if(sm)r.shoulder=th(p.shL,p.shR);if(hm)r.pelvis=th(p.hipL,p.hipR);
  if(em&&sm&&c)r.neckX=(em[0]-sm[0])*sx/c;if(sm&&hm&&c)r.chestX=(sm[0]-hm[0])*sx/c;
  if(am&&hm&&cm)r.waistX=(hm[0]-am[0])*sx/cm;if(am&&sm)r.center=tv(sm,am);
  if(s.rot){r.pelR=s.rot.pel;r.twist=s.rot.sh-s.rot.pel}
  if(ok('kneeL','kneeR','ankL','ankR')&&em){const H=Math.abs(am[1]-em[1])||1,q=(Math.abs(p.kneeL[0]-p.kneeR[0])-Math.abs(p.ankL[0]-p.ankR[0]))/H*100;r.knee=Math.abs(q)<.5?0:q}
 }else{
  const F=s.F||1,tv=(t,b)=>Math.atan2((t[0]-b[0])*F,(b[1]-t[1])||1)*D,c=cm||(ok('sh','hip')?Math.abs(p.hip[1]-p.sh[1])/((w.height||HGT[w.age]||165)*.29):null);
  if(ok('ear','sh')&&c)r.headFwd=(p.ear[0]-p.sh[0])*F/c;
  if(p.c7&&ok('ear'))r.cva=Math.atan2(p.c7[1]-p.ear[1],(p.ear[0]-p.c7[0])*F)*D;
  if(ok('sh','hip'))r.trunk=tv(p.sh,p.hip);
  if(ok('hip','ank'))r.pelvisS=tv(p.hip,p.ank);if(ok('ear','ank'))r.bodyS=tv(p.ear,p.ank);
  if(ok('hip','knee','ank')){const v1=[p.hip[0]-p.knee[0],p.hip[1]-p.knee[1]],v2=[p.ank[0]-p.knee[0],p.ank[1]-p.knee[1]],k=180-Math.acos(Math.max(-1,Math.min(1,(v1[0]*v2[0]+v1[1]*v2[1])/(Math.hypot(...v1)*Math.hypot(...v2)||1))))*D,lx=p.hip[0]+(p.ank[0]-p.hip[0])*((p.knee[1]-p.hip[1])/((p.ank[1]-p.hip[1])||1));r.kneeS=(p.knee[0]-lx)*F>=0?k:-k}
  const b=s.outline&&back(s,c);if(b){r.lord=b.lo;if(b.ky!=null)r.kyph=b.ky;r.tiltS=tiltOf(b,r.pelvisS!=null?dev('pelvisS',r.pelvisS):0)}
 }
 for(const k in r)if(!isFinite(r[k]))delete r[k];
 return r;
}
/* 横向きの背中の輪郭：首・背中のいちばん丸い所・腰のくびれ・お尻のいちばん出た所を探す。上着やバッグで腰の形が見えないときは null
   傾き＝くびれからお尻にかけての面の角度。3Dの人体で骨盤を1°前に傾けると、約0.9°増える。立った姿勢の人体では約10° */
export function back(s,c){
 const p=s.pts,o=s.outline,F=s.F||1;if(!o||!o.length||!p.sh||!p.hip||!c)return null;const L=p.hip[1]-p.sh[1];if(L<40)return null;
 const y0=Math.round(p.sh[1]-.3*L),y1=Math.min(s.h-2,Math.round(p.hip[1]+.55*L)),st=Math.max(1,L/160),R=[],kn=p.knee||[p.hip[0],p.hip[1]+L];
 for(let y=y0+.37;y<y1;y+=st){const t=(y-p.sh[1])/L,cx=t<=0?p.sh[0]:t>=1?p.hip[0]+(kn[0]-p.hip[0])*Math.min(1,(y-p.hip[1])/((kn[1]-p.hip[1])||1)):p.sh[0]+(p.hip[0]-p.sh[0])*t;let b=null;
  for(const l of o)for(let k=0,n=l.length;k<n;k++){const u=l[k],v=l[(k+1)%n];if((u[1]>y)===(v[1]>y))continue;const X=(u[0]+(v[0]-u[0])*(y-u[1])/(v[1]-u[1])-cx)*F;if(X<0&&(b==null||X>b))b=X}
  if(b!=null)R.push([t,-(cx*F+b)/c,y/c])}
 if(R.length<60)return null;const w=Math.max(1,Math.round(1.5*c/st)),E=R.map((q,i)=>{let a=0,n=0;for(let j=Math.max(0,i-w);j<=Math.min(R.length-1,i+w);j++){a+=R[j][1];n++}return [q[0],a/n,q[2]]});
 const pk=(a,b,f)=>{let k=-1;E.forEach((q,i)=>{if(q[0]>=a&&q[0]<=b&&(k<0||f(q[1],E[k][1])))k=i});return k},up=(a,b)=>a>b,dn=(a,b)=>a<b,A=pk(0,.5,up),n1=Math.round(4*c/st),n2=Math.round(15*c/st);if(A<0)return null;
 // お尻：上半身の傾きを差し引いた輪郭で、くびれから出っ張り、その下でまたへこむ所
 const g=(p.sh[0]-p.hip[0])*F/L*-1,Q=E.map(q=>q[1]-Math.max(-.14,Math.min(.14,g))*q[2]);let B=-1,V=-1,best=0;
 for(let j=n1;j<E.length-n1;j++){if(E[j][0]<.8||E[j][0]>1.38)continue;let ok=true;for(let i=j-n1;i<=j+n1&&ok;i++)if(Q[i]>Q[j])ok=false;if(!ok)continue;let v=-1,lw=99;for(let i=0;i<j;i++)if(E[i][0]>=.42&&(v<0||Q[i]<Q[v]))v=i;for(let i=j;i<Math.min(E.length,j+n2);i++)lw=Math.min(lw,Q[i]);if(v<0)continue;const rise=Q[j]-Q[v];if(rise>=.1&&rise<=7&&Q[j]-lw>=(rise<.5?2:1)&&rise>best){best=rise;B=j;V=v}}
 if(B<0||E[V][0]<.45)return null;
 // バッグなどが重なっている：背中からお尻の間に、体ではありえない急な段がある
 for(let i=A,m=Math.max(2,Math.round(5*c/st));i+m<=B;i++)if(Math.abs(Math.atan2(E[i+m][1]-E[i][1],E[i+m][2]-E[i][2])*D)>35)return null;
 const k=Math.max(2,Math.round(5*c/st));let sl=0;for(let j=V;j+k<=B;j++)sl=Math.max(sl,Math.atan2(E[j+k][1]-E[j][1],E[j+k][2]-E[j][2])*D);
 const ch=(a,b,q)=>a[1]+(b[1]-a[1])*(q[2]-a[2])/((b[2]-a[2])||1);let lo=0;for(let j=A;j<=B;j++)lo=Math.max(lo,ch(E[A],E[B],E[j])-E[j][1]);
 const N=pk(-.3,-.1,dn),ky=N>=0?Math.max(0,E[A][1]-ch(E[N],E[V],E[A])):null,pt=q=>[-q[1]*c*F,q[2]*c];
 return {sl,lo,ky,line:E.slice(A,Math.min(E.length,B+Math.round(4*c/st))).map(pt),seg:E.slice(V,B+1).map(pt)};
}
/* 骨盤の前後の傾きの推定（−＝後傾、＋＝前傾。目安の単位で、角度ではない） */
const tiltOf=(b,hip)=>.7*(b.sl-9.5)/5+.3*(b.lo-1.9)/.9-.15*Math.max(-1.5,Math.min(1.5,(hip||0)/3.5));
/* 点数：ずれの大きさに合わせてなめらかに引く（境目をまたいだだけで大きく変わらないように） */
function pen(k,v){const o=I[k];let x=dev(k,v);if(o.one&&x<0)return 0;x=Math.abs(x);const P=[[0,0],[o.a*.6,0],[o.a,3],[o.b,9],[o.b*1.6,16]];for(let i=1;i<P.length;i++)if(x<=P[i][0])return P[i-1][1]+(P[i][1]-P[i-1][1])*(x-P[i-1][0])/(P[i][0]-P[i-1][0]||1);return 16}
export function score(m){const k=CORE.filter(x=>m[x]!=null);if(!k.length)return null;return Math.max(20,Math.round(100-k.reduce((t,x)=>t+pen(x,m[x]),0)*CORE.length/k.length))}
export const nCore=m=>CORE.filter(x=>m[x]!=null).length;
/* 姿勢のタイプ */
export function typeOf(m){
 const l=k=>m[k]!=null?lev(k,m[k])*Math.sign(dev(k,m[k])||1):0,h=l('cva')>0||l('headFwd')>0,t=l('trunk'),p=l('pelvisS');
 if(p>0&&t<=0)return 'sway';if(h&&t>0)return 'round+';if(t>0)return 'round';if(t<0)return h?'back+':'back';if(h)return 'fwd';if(p<0)return 'arch';
 return ['head','shoulder','pelvis','center'].some(k=>l(k))?'lr':ORDER.some(k=>l(k))?'other':minor(m).length?'near':'good';
}
/* 気になるところ：大事な順。同じ種類の話は1つにまとめる */
export function concerns(m,n=3){
 const seen=new Set();return ORDER.filter(k=>m[k]!=null&&lev(k,m[k])&&!(k==='headFwd'&&m.cva!=null)).map(k=>({k,v:m[k],l:lev(k,m[k]),r:Math.abs(dev(k,m[k]))/I[k].b,c:I[k].c?1:0})).sort((a,b)=>b.l-a.l||b.c-a.c||b.r-a.r).filter(o=>{const g=I[o.k].v+I[o.k].g;if(seen.has(g))return false;seen.add(g);return true}).slice(0,n);
}
/* 判定にはかからない、軽いずれ */
export const minor=(m,n=2)=>CORE.filter(k=>m[k]!=null&&!lev(k,m[k])&&!(I[k].one&&dev(k,m[k])<0)).map(k=>({k,v:m[k],l:'m',r:Math.abs(dev(k,m[k]))/I[k].a})).filter(o=>o.r>=.65).sort((a,b)=>b.r-a.r).slice(0,n);
/* 骨盤の前後の傾き（推定）：かたよりがあるときだけ */
export const tilt=m=>m.tiltS!=null&&cell('tiltS',m.tiltS)?[{k:'tiltS',v:m.tiltS,l:'e',r:0}]:[];
/* 前回との差。測定のぶれより小さければ0 */
export const NOISE={'°':1.5,cm:1,'%':1.5};
export function diff(k,a,b){if(I[k].est)return 0;const x=y=>Math.max(0,I[k].one||k==='cva'?dev(k,y):Math.abs(dev(k,y))),d=x(b)-x(a);return Math.abs(d)<(k==='cva'?5:NOISE[I[k].u])?0:d<0?1:-1}

/* ---- 動きのテスト ---- */
export const MO={bendL:{n:'左に倒す',cam:'front'},bendR:{n:'右に倒す',cam:'front'},arms:{n:'バンザイ',cam:'front'},fwd:{n:'前屈',cam:'side'}};
const P=(L,i)=>[L[i][0],L[i][1]],M=(L,i,j)=>mid(P(L,i),P(L,j));
const ang=(a,b,c)=>{const u=[a[0]-b[0],a[1]-b[1]],v=[c[0]-b[0],c[1]-b[1]];return Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1])/(Math.hypot(...u)*Math.hypot(...v)||1))))*D};
/* 輪郭の中を、点から真下にたどって端を探す */
function down(o,q){let best=null;for(const l of o||[])for(let i=0,n=l.length;i<n;i++){const a=l[i],b=l[(i+1)%n];if((a[0]-q[0])*(b[0]-q[0])>0||a[0]===b[0])continue;const y=a[1]+(b[1]-a[1])*(q[0]-a[0])/(b[0]-a[0]);if(y>q[1]&&(best==null||y<best))best=y}return best}
const inside=(o,q)=>{let c=false;for(const l of o||[])for(let i=0,n=l.length,j=n-1;i<n;j=i++){const a=l[i],b=l[j];if((a[1]>q[1])!==(b[1]>q[1])&&q[0]<(b[0]-a[0])*(q[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
/* L：33点、w：年代と身長、leg：立った写真から分かる脚の長さ(cm)、o：輪郭 */
export function motion(k,L,w,leg,o){
 const hip=M(L,23,24),ank=M(L,27,28),sh=M(L,11,12),ext=[2*hip[0]-ank[0],2*hip[1]-ank[1]];
 if(k==='bendL'||k==='bendR'){const nose=P(L,0),nk=[sh[0]+(nose[0]-sh[0])*.3,sh[1]+(nose[1]-sh[1])*.3];return {deg:ang(nk,hip,ext),pts:{hip,nk,ank}}}
 if(k==='arms'){const ax=[hip[0]-sh[0],hip[1]-sh[1]],a=(s,e)=>{const S=P(L,s),E=P(L,e);return ang(E,S,[S[0]+ax[0],S[1]+ax[1]])};return {R:a(12,14),L:a(11,13),pts:{shR:P(L,12),shL:P(L,11),elR:P(L,14),elL:P(L,13),wrR:P(L,16),wrL:P(L,15),ax}}}
 // 前屈：指先は、手首から輪郭の端まで下にたどる。床は、手前の足の裏と奥の足の裏の間
 let tip=[17,18,19,20].map(i=>P(L,i)).sort((a,b)=>b[1]-a[1])[0];const h=w.height||HGT[w.age]||165,lg=Math.hypot(hip[0]-ank[0],hip[1]-ank[1]),wr=L[15][1]>L[16][1]?P(L,15):P(L,16),y=[];for(let q=-8;q<=8;q++){const c=[wr[0]+q*lg*.012,wr[1]+lg*.05],d=inside(o,c)&&down(o,c);if(d&&d-wr[1]<lg*.3)y.push([c[0],d])}y.sort((a,b)=>b[1]-a[1]);
 // 指先は手首から手の長さ（身長の約11%）ほど下。輪郭がすねや足とつながって端が見えないときは、この長さで置く
 tip=y[0]||[tip[0],Math.max(tip[1],wr[1]+lg*.2)];
 const fy=[Math.max(L[29][1],L[31][1]),Math.max(L[30][1],L[32][1])],fl=(o?Math.max(...o.flat().filter(q=>Math.abs(q[0]-ank[0])<lg*.4).map(q=>q[1])):Math.max(...fy)+lg*.05)-Math.abs(fy[0]-fy[1])/2;
 // 1cmの大きさは、腰から床までの長さで決める（前屈ではAIの足首の点が上にずれやすい）
 const c2=Math.hypot(hip[0]-ank[0],fl-hip[1])/((leg||h*.475)+h*.045);return {deg:ang(sh,hip,ext),ffd:Math.max(0,(fl-tip[1])/c2),pts:{hip,sh,ank,tip,floor:[tip[0],fl]}};
}
export const legCm=(s,w)=>{const c=scale('side',s.pts,w);return c?Math.hypot(s.pts.hip[0]-s.pts.ank[0],s.pts.hip[1]-s.pts.ank[1])/c:null};
/* 動きの判定 */
export function moItems(mo){
 const o=[];
 if(mo.bendL&&mo.bendR){const l=mo.bendL.deg,r=mo.bendR.deg,d=Math.abs(l-r);o.push({k:'bend',n:'体の横倒し',L:l,R:r,l:d<5?0:d<9?1:2,t:d<5?'左右ともほぼ同じだけ倒せています':`${l<r?'左':'右'}に倒しにくくなっています`,q:`左右の差 ${Math.round(d)}°`})}
 if(mo.arms){const {L,R}=mo.arms,mn=Math.min(L,R),d=Math.abs(L-R);o.push({k:'arms',n:'バンザイ',L,R,l:mn<140||d>=12?2:mn<155||d>=7?1:0,t:mn>=155&&d<7?'両腕ともよく上がっています':d>=7?`${L<R?'左':'右'}腕が上がりにくくなっています`:'両腕とも、もう少し上げられそうです',q:`左右の差 ${Math.round(d)}°`})}
 if(mo.fwd){const f=mo.fwd.ffd;o.push({k:'fwd',n:'前屈',F:f,l:f<5?0:f<20?1:2,t:f<5?'指先が床の近くまで届いています':`指先が床まであと約${Math.round(f)}cmです`,q:`指先と床の間 約${Math.round(f)}cm`})}
 return o;
}

/* どの撮り方の写真か、骨格から見分ける */
export function classify(L,yaw){
 const hip=M(L,23,24),sh=M(L,11,12),ank=M(L,27,28),ext=[2*hip[0]-ank[0],2*hip[1]-ank[1]],flex=ang(sh,hip,ext),len=Math.hypot(sh[0]-hip[0],sh[1]-hip[1]);
 if(flex>42)return 'fwd';if(yaw<.5)return 'side';
 if(L[15][1]<L[0][1]&&L[16][1]<L[0][1])return 'arms';
 if(flex>12){const s=Math.sign(L[11][0]-L[12][0])||1;return (sh[0]-hip[0])*s>0?'bendL':'bendR'}
 return 'front';
}
