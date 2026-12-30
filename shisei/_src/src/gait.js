// 歩き方の計算：1周期（右左の2歩）の足・骨盤・背骨・腕の動き。
// 骨盤の回旋5°・側方の下がり4〜5°・股関節の屈曲25°〜伸展10°・膝の最大屈曲60°など、一般的な歩行の数値に合わせている
const D=Math.PI/180,TAU=Math.PI*2,fr=x=>x-Math.floor(x),cos=x=>Math.cos(TAU*x),sm=(x,a,b)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
/* なめらかな曲線（周期のある折れ線を3次でつなぐ） */
const curve=(K,cyc=1)=>x=>{x=fr(x);const n=K.length;let i=n-1;for(let j=0;j<n;j++)if(K[j][0]<=x)i=j;const at=j=>{const q=((j%n)+n)%n;return [K[q][0]+Math.floor(j/n)*cyc,K[q][1]]},p0=at(i-1),p1=at(i),p2=at(i+1),p3=at(i+2),X=x<p1[0]?x+1:x,h=p2[0]-p1[0],t=(X-p1[0])/h,sl=(a,b)=>(b[1]-a[1])/(b[0]-a[0]),lim=(a,b)=>a*b<=0?0:2*a*b/(a+b),m1=lim(sl(p0,p1),sl(p1,p2)),m2=lim(sl(p1,p2),sl(p2,p3)),t2=t*t,t3=t2*t;return (2*t3-3*t2+1)*p1[1]+(t3-2*t2+t)*h*m1+(-2*t3+3*t2)*p2[1]+(t3-t2)*h*m2};
/* 足の裏の向き（つま先が上＝＋） */
const PR={S:1.3636,z0:.25,yo:.034,ya:.0113,yp:.0682,fb:-.016,fp:.0495};
const FOOT=curve([[0,22],[.03,11.5],[.075,0],[.30,0],[.40,-2],[.50,-12],[.58,-41],[.63,-67],[.70,-56],[.78,-20],[.86,4],[.94,20]]);
/* 空中での膝の曲がりと太ももの向き（鉛直から前＝＋） */
const KNEE=curve([[0,5],[.13,18],[.30,9],[.42,6],[.50,12],[.60,39],[.72,62],[.82,43],[.92,11],[.97,4]]),THIGH=curve([[0,25],[.10,21],[.30,3],[.50,-15],[.55,-16],[.62,-8],[.72,12],[.82,25],[.90,28],[.96,26]]);
export const TO=.62; // つま先が離れる時点
export const NORMAL={step:1,rot:5,drop:4.5,arm:1,T:2,H:0,tilt:0,pz:0,ky:0,lo:0,sz:0,hz:0,lz:0,crouch:0,head:0,wide:.047};
/* 測った姿勢から、歩き方の傾向を作る（姿勢の種類ごとの歩行の研究で言われている変化の向きに合わせる） */
export function styleOf(p,l){
 const s={...NORMAL,T:p.T,H:p.H,ky:p.ky,lo:p.lo,sz:p.sz,hz:p.hz,lz:p.lz,pz:p.pz};
 if(l.trunk>0){s.step=.84;s.arm=.7;s.head=4;s.crouch=.008}
 if(l.trunk<0||l.pelvisS>0){s.drop=7;s.crouch=.016;s.step=.92;s.fwd=.02}
 if(l.pelvisS<0){s.rot=8;s.tilt=7;s.lo=Math.max(s.lo,8)}
 if(p.ti!=null){s.tilt=p.ti;if(p.ti>4){s.rot=Math.max(s.rot,7.5);s.lo=Math.max(s.lo,6)}}
 return s;
}
/* φ：左足が着く瞬間を0とした1周期の進み。J：骨の位置 */
export function gaitAt(ph,st,G){
 const S=G.leg*PR.S*st.step,Z0=S*PR.z0+G.fz,out={S,legs:{}};
 // 骨盤：前に出る足の側が前へ回る／浮いている足の側が少し下がる／支えている足の側へ寄る
 out.rot=-st.rot*cos(ph-.01);out.obl=st.drop*cos(ph-.14)*.96+st.pz;out.tilt=st.tilt+1.6*cos(2*(ph-.08));
 out.x=.019*cos(ph-.28);out.y=G.hipY-G.leg*PR.yo-st.crouch-PR.ya*st.step*cos(2*(ph-PR.yp));out.z=(st.fwd||0)+PR.fb*Math.sin(TAU*2*(ph-PR.fp));
 for(const [s,sg,q0] of [['L',1,0],['R',-1,.5]]){
  const q=fr(ph-q0),pitch=FOOT(q)*(q<.1||q>.8?Math.min(1,st.step+.05):1);
  // 地面に対する足の置き場所：着いている間は一定の速さで後ろへ
  const place=(u,pt)=>{const z=Z0-S*u,a=pt*D;if(pt>0){const c=Math.cos(a),n=Math.sin(a),hy=G.ay,hz=-G.heel;return [z+G.heel+hz*c-hy*n,hy*c+hz*n]}const c=Math.cos(a),n=Math.sin(a),by=G.ay,bz=-G.ball;return [z+G.ball+bz*c-by*n,by*c+bz*n]};
  // つま先の指は、かかとが上がる間、床に着いたまま反る
  const toe=pitch<0?Math.min(52,-pitch)*(q<TO?1:1-sm(q,TO,TO+.12)):0;
  let az,ay;
  if(q<=TO){[az,ay]=place(q,pitch)}
  else{
   // 空中：標準の股関節・膝の角度から足首の位置を出し、離れる点と着く点になめらかにつなぐ
   const fk=u=>{const h=THIGH(u)*(.5+.5*st.step),k=KNEE(u);return [(st.fwd||0)+G.lt*Math.sin(h*D)+G.ls*Math.sin((h-k)*D),G.hipY-G.leg*PR.yo-st.crouch-G.lt*Math.cos(h*D)-G.ls*Math.cos((h-k)*D)]},A=place(TO,FOOT(TO)),B=place(0,FOOT(0)*Math.min(1,st.step+.05)),fa=fk(TO),fb=fk(.9999),w=(q-TO)/(1-TO),e=sm(w,0,1),v=fk(q);
   az=v[0]+(A[0]-fa[0])*(1-e)+(B[0]-fb[0])*e;ay=v[1]+(A[1]-fa[1])*(1-e)+(B[1]-fb[1])*e;
   // つま先が床をこすらない高さを保つ
   const a=pitch*D,by=ay-G.ay*Math.cos(a)+G.ball*Math.sin(a),ty=by+(G.toe-G.ball)*Math.sin((pitch+toe)*D),hy=ay-G.ay*Math.cos(a)+G.heel*Math.sin(a),need=.012*Math.sin(Math.PI*w),lo=Math.min(by,ty,hy);if(lo<need)ay+=need-lo;
  }
  out.legs[s]={q,x:sg*st.wide*(q<TO?1:1+.25*Math.sin(Math.PI*(q-TO)/(1-TO))),y:ay,z:az,pitch,toe,down:q<=TO,base:Z0-S*q};
 }
 out.chestYaw=4.5*st.arm*cos(ph);out.arms={L:-(5+16*cos(ph-.02))*st.arm,R:-(5+16*cos(ph-.52))*st.arm};out.elb={L:18-8*cos(ph-.06),R:18-8*cos(ph-.56)};
 return out;
}
/* いま何をしているところか（手前に見える左足で説明する） */
export const PHASE=[['かかとから着く',0,.07,'つま先を上げて、かかとから静かに着きます。'],['足の裏で支える',.12,.36,'骨盤をほぼ水平に保ったまま、体が足の真上を通ります。'],['つま先で押し出す',.40,.62,'股関節が後ろに伸び、親指の付け根で床を押します。'],['足を前へ運ぶ',.64,.97,'膝を約60°曲げ、骨盤ごと足を前へ振り出します。']];
export const phaseOf=ph=>{const q=fr(ph);return q<.09||q>=.98?0:q<.38?1:q<TO+.01?2:3};
