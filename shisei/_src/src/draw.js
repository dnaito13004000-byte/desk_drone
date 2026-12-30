// 写真・シルエット・下げ振り線の描画と、グラフ
import {I,lev,dev,cell,side,num,say,PTS,scale,back} from './measure.js';
import {GUIDE_PTS} from './outline.js';
import {skull,pelvis} from './bones.js';
import {esc,md,fmtD} from './util.js';
export const COL={ink:'#16243D',ink2:'#1F3150',line:'#19C3CF',good:'#35C482',warn:'#FFB020',care:'#FF6157',white:'#FFFFFF'};
const LC=[COL.good,COL.warn,COL.care],FT='"Zen Kaku Gothic New","Hiragino Sans",sans-serif',FN='"Barlow Semi Condensed","Zen Kaku Gothic New",sans-serif',mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
const rr=(x,a,b,w,h,r)=>{x.beginPath();x.roundRect?x.roundRect(a,b,w,h,r):x.rect(a,b,w,h)};
export function outlinePath(o,f){const p=new Path2D();for(const l of o||[]){l.forEach((q,i)=>{const [a,b]=f(q);i?p.lineTo(a,b):p.moveTo(a,b)});p.closePath()}return p}
/* 体の中心の折れ線（上から） */
export function axis(view,p,h){
 const a=axis0(view,p);return h?a.filter(q=>q[1][1]<=h&&q[1][1]>=0):a;
}
function axis0(view,p){
 if(view==='side')return [['ear',p.ear],['sh',p.sh],['hip',p.hip],['knee',p.knee],['ank',p.ank]].filter(q=>q[1]);
 return [['eye',p.eyeR&&p.eyeL&&mid(p.eyeR,p.eyeL)],['sh',p.shR&&p.shL&&mid(p.shR,p.shL)],['hip',p.hipR&&p.hipL&&mid(p.hipR,p.hipL)],['knee',p.kneeR&&p.kneeL&&mid(p.kneeR,p.kneeL)],['ank',p.ankR&&p.ankL&&mid(p.ankR,p.ankL)]].filter(q=>q[1]);
}
/* 理想の線のx座標。横向きは、くるぶしの少し前（身長の約2.5%）を通る線 */
export function plumbX(view,s){
 const a=axis(view,s.pts,s.h),e=a[a.length-1];if(!e||e[0]!=='ank'){const h=s.pts.hip||a.find(q=>q[0]==='hip')?.[1];return h?h[0]:s.w/2}
 return view==='front'?e[1][0]:e[1][0]+(s.F||1)*(e[1][1]-a[0][1][1])*.028;
}
/* 人が入る範囲 */
function bounds(s,view){
 const xs=[],ys=[];(s.outline||[]).forEach(l=>l.forEach(q=>{xs.push(q[0]);ys.push(q[1])}));Object.values(s.pts||{}).forEach(q=>{if(q&&q[1]<=s.h&&q[1]>=0){xs.push(q[0]);ys.push(q[1])}});
 if(!xs.length)return [0,0,s.w,s.h];let y0=Math.min(...ys),y1=Math.max(...ys);if(!s.outline){const h=y1-y0;y0-=h*.1;y1+=h*.05}return [Math.min(...xs),Math.max(0,y0),Math.max(...xs),Math.min(s.h,y1)];
}
/* 描く範囲を決める。focusがあれば、その部位に寄る */
export function frame(view,s,W,H,{focus,pad=.07,foot=.05}={}){
 const [x0,y0,x1,y1]=bounds(s,view),px=s.pts&&Object.keys(s.pts).length?plumbX(view,s):(x0+x1)/2;
 if(focus){const a=axis(view,s.pts),f=a.find(q=>q[0]===(focus==='ear'?'ear':focus))||a[0],L=(y1-y0),k=H/(L*(focus==='ank'?1.15:focus==='eye'||focus==='ear'?.36:.46));if(focus!=='ank'){const cy=f[1][1]+(focus==='eye'||focus==='ear'?L*.05:0);return {k,ox:W/2-(f[1][0]*.6+px*.4)*k,oy:H*.5-cy*k}}}
 const k=Math.min(H*(1-pad-foot)/(y1-y0||1),W*.96/(x1-x0||1)),hh=(y1-y0)*k;
 let cx=(x0+x1)/2*.5+px*.5;const half=W/2/k;if(x1-cx>half)cx=x1-half;if(cx-x0>half)cx=x0+half;
 return {k,ox:W/2-cx*k,oy:H*pad+(H*(1-pad-foot)-hh)/2-y0*k};
}
export function grid(x,W,H,step,c='rgba(160,190,225,.1)'){x.save();x.strokeStyle=c;x.lineWidth=1;x.beginPath();for(let a=(W/2)%step;a<W;a+=step){x.moveTo(Math.round(a)+.5,0);x.lineTo(Math.round(a)+.5,H)}for(let b=H%step;b<H;b+=step){x.moveTo(0,Math.round(b)+.5);x.lineTo(W,Math.round(b)+.5)}x.stroke();x.restore()}
/* 下げ振り：上の留め具、糸、おもり */
export function plumb(x,X,y0,y1,u){
 x.save();x.shadowColor='rgba(0,20,40,.55)';x.shadowBlur=3*u;x.strokeStyle=COL.line;x.fillStyle=COL.line;x.lineWidth=1.7*u;x.beginPath();x.moveTo(X,y0);x.lineTo(X,y1-9*u);x.stroke();
 x.beginPath();x.moveTo(X-4.2*u,y1-10*u);x.lineTo(X+4.2*u,y1-10*u);x.lineTo(X+3.2*u,y1-4*u);x.lineTo(X,y1+3*u);x.lineTo(X-3.2*u,y1-4*u);x.closePath();x.fill();x.restore();
}
const fmtTag=(k,v)=>{const d=dev(k,v);return I[k].v==='front'?`${side(k,v)==='O脚'||side(k,v)==='X脚'?side(k,v):d<0?'右':'左'} ${num(k,v)}`:`${side(k,v)} ${num(k,v)}`};
/* 写真1枚：s={w,h,pts,F,outline} img=画像（無ければシルエット） m=測定値 */
export function drawShot(x,W,H,view,s,img,{m={},sil,labels=true,focus,only,u=Math.min(W,H*.5)/200,bg=COL.ink,light,frame:fr,pad,ideal=true,bones=ideal}={}){
 const f=fr||frame(view,s,W,H,{focus,pad}),{k,ox,oy}=f,T=q=>[ox+q[0]*k,oy+q[1]*k];
 x.save();x.beginPath();x.rect(0,0,W,H);x.clip();
 x.fillStyle=light?'#EEF3F7':bg;x.fillRect(0,0,W,H);
 const op=s.outline&&s.outline.length?outlinePath(s.outline,T):null;
 if(img&&!sil){x.imageSmoothingQuality='high';x.drawImage(img,ox,oy,s.w*k,s.h*k);if(op&&!light){const o=new Path2D();o.rect(0,0,W,H);o.addPath(op);x.fillStyle='rgba(16,28,50,.46)';x.fill(o,'evenodd')}}
 else{grid(x,W,H,Math.max(14,20*u),light?'rgba(22,36,61,.09)':undefined);if(op){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,light?'#B9C7D8':'#5C779C');g.addColorStop(1,light?'#A3B4C9':'#3C5478');x.fillStyle=g;x.fill(op,'evenodd')}}
 if(op){x.save();x.lineJoin='round';x.strokeStyle=light?'rgba(22,36,61,.55)':'rgba(255,255,255,.78)';x.lineWidth=1.25*u;x.stroke(op);x.restore()}
 const p=Object.fromEntries(Object.entries(s.pts||{}).filter(([,q])=>q&&q[1]>=0&&q[1]<=s.h)),A=axis(view,p),has=A.length>1;
 if(has&&ideal){
  const X=ox+plumbX(view,s)*k,Q=A.map(a=>[a[0],T(a[1])]),top=Q[0][1][1],bot=Math.min(H-6*u,Q[Q.length-1][1][1]);
  // ずれの面
  if(!only||!I[only]||['lr','fwd','trunk','hipfb','fb','head'].includes(I[only].g)){
   x.save();const c=ptLev(view,m);for(let i=0;i<Q.length-1;i++){const [a,P1]=Q[i],[b,P2]=Q[i+1];x.fillStyle=LC[Math.max(c[a]||0,c[b]||0)];x.globalAlpha=.34;x.beginPath();if((P1[0]-X)*(P2[0]-X)<0){const t=(X-P1[0])/(P2[0]-P1[0]),y=P1[1]+(P2[1]-P1[1])*t;x.moveTo(X,P1[1]);x.lineTo(...P1);x.lineTo(X,y);x.lineTo(...P2);x.lineTo(X,P2[1])}else{x.moveTo(X,P1[1]);x.lineTo(...P1);x.lineTo(...P2);x.lineTo(X,P2[1])}x.closePath();x.fill()}x.restore()}
  plumb(x,X,Math.max(6*u,focus?0:top-34*u),focus?H+20*u:Math.min(H-7*u,bot+15*u),u);
  x.save();x.strokeStyle='#fff';x.lineWidth=2*u;x.lineJoin='round';x.shadowColor='rgba(0,20,40,.6)';x.shadowBlur=3*u;x.beginPath();Q.forEach((q,i)=>i?x.lineTo(...q[1]):x.moveTo(...q[1]));x.stroke();x.restore();
 }
 if(bones)drawBones(x,view,{...s,pts:p},m,T,u,only);
 // 左右の高さの線
 if(view==='front')for(const [k2,a,b,e] of [['head','eyeR','eyeL',1.1],['shoulder','shR','shL',.18],['pelvis','hipR','hipL',.55]]){if(!p[a]||!p[b])continue;const P1=T(p[a]),P2=T(p[b]),dx=(P2[0]-P1[0])*e,dy=(P2[1]-P1[1])*e,l=m[k2]!=null?lev(k2,m[k2]):0,dim=only&&only!==k2;x.save();x.globalAlpha=dim?.3:1;x.shadowColor='rgba(0,20,40,.6)';x.shadowBlur=3*u;x.strokeStyle=LC[l];x.lineWidth=2.4*u;x.lineCap='round';x.beginPath();x.moveTo(P1[0]-dx,P1[1]-dy);x.lineTo(P2[0]+dx,P2[1]+dy);x.stroke();if(only===k2){x.setLineDash([4*u,4*u]);x.strokeStyle='#fff';x.lineWidth=1.4*u;const M=mid(P1,P2),r=Math.abs(P2[0]-P1[0])*(.5+e);x.beginPath();x.moveTo(M[0]-r,M[1]);x.lineTo(M[0]+r,M[1]);x.stroke()}x.restore()}
 if(view==='front'&&p.kneeR&&p.kneeL){x.save();x.globalAlpha=only&&only!=='knee'?.3:.95;x.strokeStyle=LC[m.knee!=null?lev('knee',m.knee):0];x.lineWidth=1.7*u;x.shadowColor='rgba(0,20,40,.6)';x.shadowBlur=3*u;for(const q of ['R','L'])if(p['hip'+q]&&p['ank'+q]){x.beginPath();x.moveTo(...T(p['hip'+q]));x.lineTo(...T(p['knee'+q]));x.lineTo(...T(p['ank'+q]));x.stroke()}x.restore()}
 if(p.c7&&p.ear){x.save();x.strokeStyle=COL.line;x.lineWidth=1.6*u;x.setLineDash([4*u,3*u]);x.beginPath();x.moveTo(...T(p.c7));x.lineTo(...T(p.ear));x.stroke();x.restore();dot(x,T(p.c7),u,COL.line)}
 // 骨盤の推定：手がかりにした、腰からお尻の輪郭
 if(view==='side'&&['tiltS','lord','kyph'].includes(only)){const b=back(s,scale('side',s.pts,{})||s.h/190);if(b)for(const [q,c,w] of [[b.line,'#fff',2],[b.seg,'#FFB020',5]]){if(only!=='tiltS'&&w===5)continue;x.save();x.strokeStyle=c;x.lineWidth=w*u;x.lineCap='round';x.lineJoin='round';x.shadowColor='rgba(0,20,40,.7)';x.shadowBlur=4*u;x.beginPath();q.forEach((z,i)=>x[i?'lineTo':'moveTo'](...T(z)));x.stroke();x.restore()}}
 const pl=ptLev(view,m);
 for(const [k2] of PTS[view])if(p[k2])dot(x,T(p[k2]),u,LC[pl[view==='side'?k2:k2.replace(/[RL]$/,'')]||0]);
 if(labels)tags(x,W,H,view,s,m,T,u,only);
 x.restore();return f;
}
/* 頭と骨盤の簡単な線画。拡大した写真では、その話に関わるほうだけ出す */
function drawBones(x,view,s,m,T,u,only){
 const c=scale(view,s.pts,{height:s.cmh})||(s.pts.sh&&s.pts.hip?Math.abs(s.pts.hip[1]-s.pts.sh[1])/49:s.pts.shR&&s.pts.hipR?Math.abs(s.pts.hipR[1]-s.pts.shR[1])/49:null);if(!c)return;
 const g=only&&I[only]&&I[only].g,hd=!only||['head','fwd'].includes(g),pv=!only||['pelvis','hipfb','tilt','lumbar','rot'].includes(g),est=m.tiltS!=null,Y='#FFE27A';
 const poly=(P,dash)=>{const q=P.map(T);x.save();x.lineJoin='round';x.shadowColor='rgba(0,20,40,.65)';x.shadowBlur=3*u;x.beginPath();q.forEach((z,i)=>x[i?'lineTo':'moveTo'](...z));x.closePath();x.fillStyle='rgba(255,226,122,.13)';x.fill();if(dash)x.setLineDash([4*u,3.2*u]);x.strokeStyle=Y;x.lineWidth=1.8*u;x.stroke();x.setLineDash([]);for(const z of q){x.beginPath();x.arc(z[0],z[1],2.5*u,0,7);x.fillStyle=Y;x.fill()}x.restore()};
 if(hd){const k=skull(view,s,c);k&&poly(k)}
 if(pv){const k=pelvis(view,s,c,est?Math.max(-9,Math.min(9,(m.tiltS+.25)*7)):null);if(k)view==='front'?k.forEach(t=>poly(t)):poly(k,!est)}
}
function dot(x,q,u,c){x.save();x.shadowColor='rgba(0,20,40,.6)';x.shadowBlur=3*u;x.beginPath();x.arc(q[0],q[1],4.3*u,0,7);x.fillStyle='#fff';x.fill();x.shadowBlur=0;x.beginPath();x.arc(q[0],q[1],2.9*u,0,7);x.fillStyle=c;x.fill();x.restore()}
/* 各点の色 */
function ptLev(view,m){
 const l=k=>m[k]!=null?lev(k,m[k]):0;
 return view==='front'?{eye:Math.max(l('head'),l('neckX')),sh:Math.max(l('shoulder'),l('chestX')),hip:Math.max(l('pelvis'),l('waistX')),knee:l('knee'),ank:0}:{ear:Math.max(l('headFwd'),l('cva')),sh:l('trunk'),hip:l('pelvisS'),knee:l('kneeS'),ank:0};
}
/* 写真の上の短い札：ずれのある所だけ */
function tags(x,W,H,view,s,m,T,u,only){
 const ks=only?[only]:view==='front'?['head','shoulder','pelvis','knee','center']:[m.cva!=null?'cva':'headFwd','trunk','pelvisS','kneeS'],used=[];
 x.save();x.font=`700 ${Math.max(11.5*u,10)}px ${FT}`;x.textBaseline='middle';
 for(const k of ks){if(m[k]==null||(!only&&!lev(k,m[k])))continue;const a=axis(view,s.pts),q=a.find(z=>z[0]===(I[k].at==='eye'||I[k].at==='ear'?(view==='front'?'eye':'ear'):I[k].at));if(!q)continue;
  const t=fmtTag(k,m[k]),l=lev(k,m[k]),w=x.measureText(t).width+12*u,h=19*u,P=T(q[1]);let X=P[0]+(view==='front'?34:16)*u;const F=s.F||1;if(view==='side')X=F>0?P[0]-w-14*u:P[0]+14*u;if(view==='front'&&k==='shoulder')X=P[0]+52*u;X=Math.max(4*u,Math.min(W-w-4*u,X));let Y=P[1]-h/2;for(const y of used)if(Math.abs(y-Y)<h+2*u)Y=y+h+3*u;used.push(Y);
  x.fillStyle=LC[l];rr(x,X,Y,w,h,4*u);x.fill();x.fillStyle=l===2?'#fff':'#16243D';x.fillText(t,X+6*u,Y+h/2+.5*u)}
 x.restore();
}
/* 動きのテストの写真 */
export function drawMotion(x,W,H,k,r,img,{sil}={}){
 const s={w:r.w,h:r.h,pts:{},outline:r.outline},b=bounds({...s,pts:r.pts&&r.pts.floor?{a:r.pts.floor,b:r.pts.sh}:{}}),q=Math.min(H*.86/(b[3]-b[1]),W*.94/(b[2]-b[0])),ox=W/2-(b[0]+b[2])/2*q,oy=H*.93-b[3]*q,T=p=>[ox+p[0]*q,oy+p[1]*q],u=Math.min(W,H*.6)/200;
 x.save();x.beginPath();x.rect(0,0,W,H);x.clip();x.fillStyle=COL.ink;x.fillRect(0,0,W,H);const op=r.outline&&outlinePath(r.outline,T);
 if(img&&!sil){x.drawImage(img,ox,oy,r.w*q,r.h*q);if(op){const o=new Path2D();o.rect(0,0,W,H);o.addPath(op);x.fillStyle='rgba(16,28,50,.46)';x.fill(o,'evenodd')}}else{grid(x,W,H,20*u);if(op){x.fillStyle='#4A6489';x.fill(op,'evenodd')}}
 if(op){x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=1.2*u;x.stroke(op)}
 const line=(a,b,c,d)=>{x.save();x.strokeStyle=c;x.lineWidth=(d?1.6:2.6)*u;if(d)x.setLineDash([5*u,4*u]);x.lineCap='round';x.shadowColor='rgba(0,20,40,.6)';x.shadowBlur=3*u;x.beginPath();x.moveTo(...a);x.lineTo(...b);x.stroke();x.restore()},P=r.pts;
 if(k==='arms'){for(const S of ['R','L']){const a=T(P['sh'+S]),e=T(P['el'+S]),w=T(P['wr'+S]);line(a,e,'#fff');line(e,w,'#fff');line(a,[a[0]-P.ax[0]*q*.8,a[1]-P.ax[1]*q*.8],COL.line,1);dot(x,a,u,COL.line);dot(x,e,u,COL.line)}}
 else if(k==='fwd'){line(T(P.hip),T(P.sh),'#fff');line(T(P.ank),T(P.hip),'#fff');line(T(P.tip),T(P.floor),COL.warn);line([0,T(P.floor)[1]],[W,T(P.floor)[1]],COL.line,1);[P.hip,P.sh,P.tip].forEach(p=>dot(x,T(p),u,COL.line))}
 else{const h=T(P.hip),n=T(P.nk),a=T(P.ank),L=Math.hypot(n[0]-h[0],n[1]-h[1])*1.15,d=Math.hypot(h[0]-a[0],h[1]-a[1])||1;line(h,[h[0]+(h[0]-a[0])/d*L,h[1]+(h[1]-a[1])/d*L],COL.line,1);line(h,[h[0]+(n[0]-h[0])*1.15,h[1]+(n[1]-h[1])*1.15],'#fff');dot(x,h,u,COL.line);dot(x,n,u,COL.line)}
 x.restore();
}
/* 撮影ガイドの人型 */
export function guidePath(view,s,ox,oy){
 const P=GUIDE_PTS[view],n=P.length,path=new Path2D(),X=i=>ox+P[(i+n)%n][0]*s,Y=i=>oy+P[(i+n)%n][1]*s;path.moveTo(X(0),Y(0));
 for(let i=0;i<n;i++)path.bezierCurveTo(X(i)+(X(i+1)-X(i-1))/6,Y(i)+(Y(i+1)-Y(i-1))/6,X(i+1)-(X(i+2)-X(i))/6,Y(i+1)-(Y(i+2)-Y(i))/6,X(i+1),Y(i+1));path.closePath();return path;
}
/* キャンバスを表示の大きさに合わせる */
export function fit(cv){const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2.5),W=Math.round(r.width*d),H=Math.round(r.height*d);if(!W||!H)return null;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}const x=cv.getContext('2d');x.clearRect(0,0,W,H);return {x,W,H,d}}

/* 測定値の目盛り：中央が基準、印が今回、輪が前回 */
export function ruler(k,v,pv){
 const o=I[k],one=o.one||o.cva||(o.ref&&!o.two),mx=(o.b)*1.75,P=y=>{const d=one?Math.max(0,dev(k,y)):dev(k,y);return one?Math.min(1,d/mx)*96+2:50+Math.max(-1,Math.min(1,d/mx))*48},A=o.cva?0:o.a/mx,B=o.b/mx,z=one?`<i class="g" style="left:0;width:${o.cva?0:A*96+2}%"></i><i class="w" style="left:${o.cva?0:A*96+2}%;width:${(B-A)*96+(o.cva?2:0)}%"></i><i class="c" style="left:${B*96+2}%;right:0"></i>`:`<i class="c" style="left:0;width:${50-B*48}%"></i><i class="w" style="left:${50-B*48}%;width:${(B-A)*48}%"></i><i class="g" style="left:${50-A*48}%;width:${A*96}%"></i><i class="w" style="left:${50+A*48}%;width:${(B-A)*48}%"></i><i class="c" style="left:${50+B*48}%;right:0"></i>`,w=o.w||(o.v==='front'?['右','','左']:['後ろ','','前']);
 return `<span class="ru${o.ref?' ref':''}"><span class="ru-t">${z}${one?'':'<u></u>'}${pv!=null?`<b class="pv" style="left:${P(pv)}%"></b>`:''}<b class="nw l${o.ref?'r':lev(k,v)}" style="left:${P(v)}%"></b></span><span class="ru-l"><em>${one?'':esc(w[0].replace('が低い',''))}</em><em>${esc(o.cva?'前':w[2].replace('が低い',''))}</em></span></span>`;
}
/* 変化のグラフ */
export function trend(rs,get,unit,lo,hi,{w=340,h=150,href}={}){
 const L=30,R=14,T=22,B=24,n=rs.length,X=i=>n===1?(L+w-R)/2:L+(w-L-R)*i/(n-1),Y=v=>T+(h-T-B)*(1-(v-lo)/(hi-lo||1)),pts=rs.map((r,i)=>[X(i),Y(get(r)),r]);let g='';
 for(const t of [lo,(lo+hi)/2,hi])g+=`<line x1="${L}" x2="${w-R}" y1="${Y(t)}" y2="${Y(t)}"/><text x="${L-6}" y="${Y(t)+3.5}" text-anchor="end">${Math.round(t)}</text>`;
 const st=Math.max(1,Math.ceil(n/5));let lb='';pts.forEach((p,i)=>{if(i===n-1||(i%st===0&&n-1-i>=st*.6))lb+=`<text x="${p[0]}" y="${h-6}" text-anchor="${i===0&&n>1?'start':i===n-1&&n>1?'end':'middle'}">${md(p[2].date)}</text>`});
 return `<svg class="tr" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(rs.map(r=>`${fmtD(r.date)} ${get(r)}${unit}`).join('、'))}"><g class="gr">${g}</g><g class="lb">${lb}</g><polyline points="${pts.map(p=>p[0]+','+p[1]).join(' ')}"/>${pts.map((p,i)=>`<g class="pt${i===n-1?' on':''}"${href?` data-go="${href(p[2])}"`:''}><circle class="ht" cx="${p[0]}" cy="${p[1]}" r="16"/><circle cx="${p[0]}" cy="${p[1]}" r="${i===n-1?5:3.5}"/>${i===n-1||n<=4||i===0?`<text x="${Math.min(w-R-4,Math.max(L+6,p[0]))}" y="${p[1]-10}" text-anchor="middle">${get(p[2])}</text>`:''}</g>`).join('')}</svg>`;
}
export const spark=(v,w=64,h=24)=>{if(v.length<2)return '';const lo=Math.min(...v)-3,hi=Math.max(...v)+3,p=v.map((a,i)=>[3+(w-6)*i/(v.length-1),3+(h-6)*(1-(a-lo)/(hi-lo))]);return `<svg class="sp" viewBox="0 0 ${w} ${h}" aria-hidden="true"><polyline points="${p.map(q=>q.join(',')).join(' ')}"/><circle cx="${p[p.length-1][0]}" cy="${p[p.length-1][1]}" r="2.6"/></svg>`};
