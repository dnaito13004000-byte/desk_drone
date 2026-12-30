// 写真に重ねる、頭と骨盤の簡単な線画。位置は輪郭とAIの点から決める目安
const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],D=Math.PI/180;
/* 高さyで、cxから左右に見て最初にぶつかる輪郭 */
function row(o,y,cx){let l=null,r=null;for(const p of o||[])for(let i=0,n=p.length;i<n;i++){const a=p[i],b=p[(i+1)%n];if((a[1]>y)===(b[1]>y))continue;const x=a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]);if(x<=cx&&(l==null||x>l))l=x;if(x>cx&&(r==null||x<r))r=x}return l!=null&&r!=null?[l,r]:null}
const topOf=(o,cx,w,y0)=>{let t=null;for(const p of o||[])for(const q of p)if(Math.abs(q[0]-cx)<w&&q[1]<y0&&(t==null||q[1]<t))t=q[1];return t};
/* 線からはみ出さないよう、輪郭の少し内側に収める */
const keep=(o,q,cx,inset)=>{const r=row(o,q[1],cx);return r&&r[1]-r[0]>inset*2.5?[Math.max(r[0]+inset,Math.min(r[1]-inset,q[0])),q[1]]:q};
/* 頭：正面は6点、横は5点（頭のてっぺん・後頭部・首との境目・あご・ひたい） */
export function skull(view,s,c){
 const p=s.pts,o=s.outline;
 if(view==='front'){
  if(!p.eyeR||!p.eyeL)return null;const e=mid(p.eyeR,p.eyeL),sx=Math.sign(p.eyeL[0]-p.eyeR[0])||1,a=Math.atan2(p.eyeL[1]-p.eyeR[1],Math.abs(p.eyeL[0]-p.eyeR[0]))*sx,r=row(o,e[1],e[0]),W=Math.max(14*c,Math.min(21*c,r?r[1]-r[0]:17*c)),t=topOf(o,e[0],W*.3,e[1]),up=Math.min(.78*W,Math.max(.5*W,t!=null?e[1]-t:.62*W))*.95,ca=Math.cos(a),sa=Math.sin(a),P=(x,y)=>[e[0]+x*ca-y*sa,e[1]+x*sa+y*ca];
  return [P(0,-up),P(.4*W,-up*.42),P(.33*W,.3*W),P(0,.6*W),P(-.33*W,.3*W),P(-.4*W,-up*.42)];
 }
 if(!p.ear)return null;const F=s.F||1,e=p.ear;let r=row(o,e[1]-3.5*c,e[0]);const W=Math.max(16*c,Math.min(25*c,r?r[1]-r[0]:19*c)),t=topOf(o,e[0],W*.35,e[1]),up=Math.min(.8*W,Math.max(.5*W,t!=null?e[1]-t:.66*W))*.95,a=-Math.max(-22,Math.min(22,s.hp||0))*D,ca=Math.cos(a),sa=Math.sin(a);
 // f：前、v：下（耳の穴が原点）。aは顔が上を向くほど、前が上がる回転
 const P=(f,v)=>[e[0]+F*(f*ca-v*sa),e[1]+f*sa+v*ca],K=q=>keep(o,q,e[0],W*.035);
 return [P(.02*W,-up),K(P(-.44*W,-.2*W)),P(-.2*W,.15*W),K(P(.43*W,.36*W)),K(P(.45*W,-.2*W))];
}
/* 骨盤：正面は左右の三角、横は4点（骨盤の前・仙骨の上・骨盤の後ろ・股関節）。tilt：推定した前後の傾き（度、＋＝前傾）。推定できないときは null */
export function pelvis(view,s,c,tilt){
 const p=s.pts,o=s.outline;
 if(view==='front'){
  if(!p.hipR||!p.hipL)return null;const h=mid(p.hipR,p.hipL),L=Math.hypot(p.hipL[0]-p.hipR[0],p.hipL[1]-p.hipR[1])||1,u=[(p.hipL[0]-p.hipR[0])/L,(p.hipL[1]-p.hipR[1])/L],n=[u[1],-u[0]],q=n[1]>0?[-n[0],-n[1]]:n,w=Math.max(10.5*c,Math.min(13*c,L*.62)),P=(x,y)=>[h[0]+u[0]*x+q[0]*y,h[1]+u[1]*x+q[1]*y],K=z=>keep(o,z,h[0],1.2*c),b=P(0,-5*c);
  return [[K(P(-w,3.5*c)),b,K(P(-w*.98,-7*c))],[K(P(w,3.5*c)),b,K(P(w*.98,-7*c))]];
 }
 if(!p.hip)return null;const F=s.F||1,h=p.hip,a=((tilt||0)+9)*D,ca=Math.cos(a),sa=Math.sin(a),P=(f,v)=>[h[0]+F*(f*ca+v*sa)*c,h[1]-(v*ca-f*sa)*c],K=z=>keep(o,z,h[0],1.6*c);
 return [K(P(10.5,-.5)),K(P(-4,9)),K(P(-9.8,.5)),[h[0]-F*.4*c,h[1]+8.6*c]];
}
