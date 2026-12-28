// 狭い場所の飛び方。4つのプロペラの推力と、計算した空気の流れから、機体にかかる力と回転を求める
// 位置と高さの補助はない。アングル＝スティックで傾きを決め、離すと水平に戻る。アクロ＝スティックで回る速さを決める
import {THREE,V3,D,Q,U,clamp,lerp,R as RD} from './engine.js';
import {Air,RHO} from './air.js';
const {PI,sin,cos,abs,min,max,hypot,exp,sqrt,floor,round}=Math,G=9.81;
/* 機体：約23cm角、300g、プロペラ直径9.2cm。同じ級の屋内点検機をもとにした目安 */
export const CR={m:.30,R:.046,a:.0585,J:[.0013,.0022,.0013],tw:2.6,kh:.9,lip:.026,beta:.54};
const W=CR.m*G,AR=PI*CR.R**2,VI=sqrt(W/4/(2*RHO*AR)),RP=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z])=>new V3(x*CR.a,.008,z*CR.a));
// 保護枠の外まわり。ここが壁に当たる
const CP=[];for(const x of[-1,1])for(const z of[-1,1]){CP.push([x*.112,z*CR.a],[x*CR.a,z*.112],[x*.097,z*.097])}
const PT=CP.map(([x,z])=>new V3(x,.004,z));PT.push(new V3(0,.034,0));for(const x of[-1,1])for(const z of[-1,1])PT.push(new V3(x*CR.a,.017,z*CR.a));

export function makeAero(S){
  const F=S.flow,ph=Q.level==='phone',air=new Air(F.n[0],F.n[1],F.n[2],F.h);air.vc=16;air.open=[0,1,2].map(i=>F.fix[i]==null);let w0=2,r0=0,sl=0,sa=0,ready=false,tA=0,wl0=1e9,bt=0,ms=0;
  const A={air,w0:()=>w0,om:new V3(),T:[W/4,W/4,W/4,W/4],I:new V3(),g:[1,1,1,1],push:new V3(),ns:new Float32Array(12),v:RP.map(()=>new V3()),ax:[0,0,0,0],rc:[0,0,0,0],yaw:0,tt:0,tp:1,k:1,inn:false,cost:()=>ms,show:false,thin:true,uC:new V3(),uF:new V3(0,0,-1)};
  const n=new V3(),q=new THREE.Quaternion(),qi=new THREE.Quaternion(),e=new THREE.Euler(),t=new V3(),r=new V3(),f=new V3(),tq=new V3(),vv=new V3(),P=new V3(),N=new V3(),rate=new V3(),L=[0,0,0],s0=[0,0,0],s1=[0,0,0];
  let sd=7;const rnd=()=>{let s=0;for(let i=0;i<4;i++){sd=(sd*48271)%2147483647;s+=sd/2147483647}return(s-2)*1.732};
  /* 何もない場所で浮いたときの流れを先に計算し、差を取る基準にする */
  const cal=()=>{const nx=F.n[0],c=new Air(nx,F.n[1],F.n[2],F.h);c.vc=air.vc;c.o=[-nx*F.h/2,-F.n[1]*F.h*.62,-F.n[2]*F.h/2];c.fill(()=>1);const R=RP.map(p=>[p.x,0,p.z]);let a=0,b=0,k=0;const V=[];for(let i=0;i<78;i++){c.step(1/60,R.map(p=>({p,n:[0,1,0],T:W/4,v:VI,R:CR.R})));if(i>=30)for(const p of R){const y=-c.avg([p[0],F.h*.6,p[2]],s0)[1];c.avg(p,s1);a+=y;b-=(s1[0]*Math.sign(p[0])+s1[2]*Math.sign(p[2]))*.7071;V.push([y,s1[0],s1[2],p]);k++}}w0=max(.4,a/k);r0=b/k;
    // 何もない場所でも出る計算のゆらぎは、差し引く
    for(const[y,x,z,p]of V){sa+=(y-w0)**2;sl+=(x+r0*.7071*Math.sign(p[0]))**2+(z+r0*.7071*Math.sign(p[2]))**2}sa=sqrt(sa/k);sl=sqrt(sl/k)};
  const cut=(v,m)=>abs(v)<=m?0:v-Math.sign(v)*m;A.base=()=>[w0,r0,sa,sl];
  A.init=()=>{cal();ready=false};
  const free=(x,y,z)=>F.free(x,y,z);
  const place=c=>{const h=F.h,o=air.o;for(let i=0;i<3;i++)o[i]=F.fix[i]!=null?F.fix[i]:(round(c[i]/h)-floor(F.n[i]/2)+(F.up&&i===1?-1:0))*h;air.clear();air.fill(free);wl0=S.wl??0;ready=true};
  A.reset=d=>{A.om.set(0,0,0);A.I.set(0,0,0);A.T.fill(W*.03);A.g.fill(1);A.push.set(0,0,0);A.ns.fill(0);A.ax.fill(0);for(const v of A.v)v.set(0,0,0);A.yaw=d.yaw;A.stk=0;A.gap=9;A.lid=0;A.tt=0;A.tp=Math.random()*6.28;ready=false;A.flip=0;A.inn=false};
  /** 流れを進める。fは座標の向き（管は管に沿った向き） */
  A.fluid=(dt,d)=>{tA=min(tA+dt,2/60+1e-3);if(tA<1/60-1e-4)return;const two=tA>=2/60-1e-4&&ms<6;tick(d);if(two)tick(d);tA=two?max(0,tA-2/60):max(0,min(tA-1/60,1/60-2e-4))};
  const tick=d=>{const t0=performance.now(),fr=F.frame(d.p),h=F.h,o=air.o;const c=[fr.l,d.p.y,fr.s];if(!ready)place(c);
    {const di=F.fix[0]!=null?0:round((c[0]-o[0])/h-F.n[0]/2),dj=F.fix[1]!=null?0:round((c[1]-o[1])/h-F.n[1]*.5),dk=F.fix[2]!=null?0:round((c[2]-o[2])/h-F.n[2]/2);if(abs(di)>1||abs(dj)>1||abs(dk)>1)air.shift(abs(di)>1?di:0,abs(dj)>1?dj:0,abs(dk)>1?dk:0,free)}
    if(S.wl!=null&&abs(S.wl-wl0)>h*.35){wl0=S.wl;air.fill(free)}
    n.set(0,1,0).applyQuaternion(d.q);const nl=[n.x*fr.rx+n.z*fr.rz,n.y,n.x*fr.tx+n.z*fr.tz],R=[];
    for(let i=0;i<4;i++){r.copy(RP[i]).applyQuaternion(d.q);const p=[c[0]+r.x*fr.rx+r.z*fr.rz,c[1]+r.y,c[2]+r.x*fr.tx+r.z*fr.tz];R.push({p,n:nl,T:max(.02,A.T[i]*A.g[i]),v:VI*sqrt(max(.05,A.T[i]/(W/4))),R:CR.R})}
    air.plug=F.plug?.(c[2]);air.step(1/60,R);let inn=0;for(let i=0;i<4;i++){const p=R[i].p;A.rc[i]=F.rc?F.rc(p[0],p[1],p[2]):0;const x=(p[0]-o[0])/h,y=(p[1]-o[1])/h,z=(p[2]-o[2])/h;if(x<1.5||y<1.2||z<1.5||x>F.n[0]-1.5||y>F.n[1]-1.7||z>F.n[2]-1.5){A.v[i].multiplyScalar(.8);A.ax[i]*=.8;continue}inn++;air.avg([p[0]+nl[0]*h*.6,p[1]+nl[1]*h*.6,p[2]+nl[2]*h*.6],s0);air.avg(p,s1);
      const ax=-(s0[0]*nl[0]+s0[1]*nl[1]+s0[2]*nl[2])-w0*sqrt(max(0,A.T[i]/(W/4))),d1=s1[0]*nl[0]+s1[1]*nl[1]+s1[2]*nl[2],ri=r0*.7071*sqrt(max(0,A.T[i]/(W/4)))/(CR.a*1.0),ux=R[i].p[0]-c[0],uz=R[i].p[2]-c[2],a=s1[0]-d1*nl[0]+ux*ri,b=s1[1]-d1*nl[1],g=s1[2]-d1*nl[2]+uz*ri;A.ax[i]+=(cut(ax,sa)-A.ax[i])*.6;t.set(a*fr.rx+g*fr.tx,b,a*fr.rz+g*fr.tz);{const e=t.length();if(e>1e-6)t.multiplyScalar(max(0,e-sl)/e)}A.v[i].lerp(t,.6)}A.inn=inn>0;if(A.show){A.uC.copy(d.p);A.uF.set(-sin(d.yaw),0,-cos(d.yaw));trace(1/60,fr,c)}ms+=(performance.now()-t0-ms)*.05};

  /** 機体を1コマ進める。s=スティック、fm=angle/acro、o={sens,K} */
  A.step=(dt,d,s,fm,o,H)=>{const ex=(v,k)=>v*(1-k)+v*v*v*k;
    const c=s.thr>=0?1+(CR.tw-1)*(.4*s.thr+.6*s.thr**3):1+(.4*s.thr+.6*s.thr**3);let C=W*c*(d.sag||1);if(d.land)C=min(C,W*.98);
    n.set(0,1,0).applyQuaternion(d.q);qi.copy(d.q).invert();vv.copy(d.v).applyQuaternion(qi);
    // 姿勢の制御（フライトコントローラー）：目標の回る速さを決めて、4つのプロペラの差で追いかける
    if(fm==='angle'){A.yaw-=ex(s.yaw,.4)*150*min(1.3,o.sens)*D*dt;{const e0=Math.atan2(sin(A.yaw-d.yaw),cos(A.yaw-d.yaw));if(abs(e0)>.3)A.yaw=d.yaw+Math.sign(e0)*.3}const m=26*D*min(1.3,o.sens);A.tt+=dt;const wx=(.3*sin(A.tt*.21+A.tp)+.22*sin(A.tt*.093+A.tp*2.3))*D,wz=(.3*sin(A.tt*.17+A.tp*3.1)+.22*sin(A.tt*.071+A.tp*1.7))*D; // 傾きのセンサーのわずかな誤差。手を離しても、ゆっくり流れていく
      q.setFromEuler(e.set(wx-ex(s.pit,.45)*m,A.yaw,wz-ex(s.rol,.45)*m,'YXZ'));q.premultiply(qi);if(q.w<0)q.set(-q.x,-q.y,-q.z,-q.w);rate.set(q.x,q.y,q.z).multiplyScalar(2*8).clampLength(0,7);rate.y-=ex(s.yaw,.4)*150*D*.6}
    else{const m=360*D*o.sens;rate.set(-ex(s.pit,.55)*m,-ex(s.yaw,.5)*m*.6,-ex(s.rol,.55)*m);f.set(0,0,-1).applyQuaternion(d.q);if(hypot(f.x,f.z)>.2)A.yaw=Math.atan2(-f.x,-f.z)}
    const J=CR.J,al=['x','y','z'];for(let i=0;i<3;i++){const k=al[i],er=rate[k]-A.om[k];A.I[k]=d.land?0:clamp(A.I[k]+er*dt*60,-26,26);tq[k]=J[i]*(er*(i===1?12:24)+A.I[k])}
    const lo=W*.012,hi=W*CR.tw/4;let sum=0;for(let i=0;i<4;i++){const x=RP[i].x,z=RP[i].z,u=clamp(C/4-tq.x*Math.sign(z)/(4*CR.a)+tq.z*Math.sign(x)/(4*CR.a),lo,hi);A.T[i]+=(u-A.T[i])*(1-exp(-dt/.035));sum+=A.T[i]}
    // 空気の力
    f.set(0,0,0);tq.set(0,clamp(tq.y,-.03,.03),0);A.push.set(0,0,0);const gy=S.ground(d.p.x,d.p.z),wet=S.water(d.p.x,d.p.z),fl=wet?S.wyAt(d.p.x,d.p.z):gy,ro=exp(-dt/.07),si=sqrt(1-ro*ro);
    // 壁・天井・床から離れるほど、吹き返しは届かなくなる
    const near=S.near(d.p.x,d.p.y,d.p.z),far=near>=(S.far||9)?9:near,bd=min(far,max(0,d.p.y-fl)),u0=clamp((bd-.5)/.62,0,1);A.k+=((1-u0*u0*(3-2*u0))-A.k)*min(1,dt*6);const K=A.k*o.aero;if(near<.34){const E=.03;N.set(S.near(d.p.x+E,d.p.y,d.p.z)-S.near(d.p.x-E,d.p.y,d.p.z),S.near(d.p.x,d.p.y+E,d.p.z)-S.near(d.p.x,d.p.y-E,d.p.z),S.near(d.p.x,d.p.y,d.p.z+E)-S.near(d.p.x,d.p.y,d.p.z-E));if(N.lengthSq()>1e-9)N.normalize();else N.set(0,0,0)}else N.set(0,0,0);const lid=near<.2?max(0,-N.y)**2:0,rcK=K/(1+(hypot(d.v.x,d.v.z)/.7)**2);A.nr=near;A.lid=-N.y;
    for(let i=0;i<4;i++){const p=RP[i];r.copy(A.om).cross(p).add(vv);t.copy(A.v[i]).applyQuaternion(qi); // 機体から見た、回転による速さと空気の速さ
      const ur=hypot(t.x,t.z)+abs(A.ax[i]);for(let k=0;k<3;k++)A.ns[i*3+k]=A.ns[i*3+k]*ro+si*rnd();const tb=.32*ur*K; // 細かい乱れ：まわりの流れが速いほど大きい
      const va=r.y+(A.ax[i]+tb*A.ns[i*3])*K;P.copy(p).applyQuaternion(d.q);const z=max(.035,d.p.y+P.y-fl),ge=n.y>.5&&z<.5?1/(1-min(.24,(CR.R*2/(4*z))**2))-1:0; // 地面・水面の上でふえる揚力（チーズマン・ベネットの式）
      let ce=0;if(lid>.05){const h=max(.15,S.near(d.p.x+P.x,d.p.y+P.y,d.p.z+P.z)/CR.R);ce=max(0,min(.5,.5*sqrt(1+1/(8*h*h))-.5)-.10)*lid} // 天井との間がごく狭いとき：吸いこむ空気が足りず、揚力が急に増える（シャオらの式）
      const g=clamp((1-CR.beta*va/VI)*(1+(ge+ce)*o.aero)+A.rc[i]*rcK,.35,1.7);A.g[i]=g;const T=A.T[i]*g,kd=CR.m/4*CR.kh*sqrt(clamp(sum/W,.05,2.6)),ux=(t.x*K+tb*A.ns[i*3+1])-r.x,uz=(t.z*K+tb*A.ns[i*3+2])-r.z,qd=1+.25*hypot(ux,uz)/2;const fx=kd*ux*qd,fz=kd*uz*qd;
      f.x+=fx;f.y+=T;f.z+=fz;tq.x+=-p.z*T+CR.lip*fz;tq.z+=p.x*T-CR.lip*fx;A.push.x+=kd*(t.x*K);A.push.z+=kd*(t.z*K);A.push.y+=A.T[i]*(g-1)}
    f.y-=CR.m*.12*vv.y*(1+abs(vv.y));
    // 壁のすぐそば：すき間の流れが速くなり、壁へ引かれる
    A.gap=9;if(near<.34){if(N.lengthSq()>1e-9){t.copy(N).applyQuaternion(qi);const sup=hypot(t.x,t.z)*.115+abs(t.y)*.03;A.gap=near-sup;const w=.045*W*exp(-max(0,near-sup)/.05)*o.aero*(sum/W);f.addScaledVector(t,-w);A.push.addScaledVector(t,-w)}}
    A.stk=A.gap<.035&&o.aero&&!d.land?A.stk+dt:max(0,A.stk-dt*2.5);
    f.applyQuaternion(d.q);d.v.addScaledVector(f,dt/CR.m);d.v.y-=G*dt;A.om.x+=tq.x/J[0]*dt;A.om.y+=tq.y/J[1]*dt;A.om.z+=tq.z/J[2]*dt;
    d.load=sum/W;const a=A.om,w=a.length();if(w>25)a.multiplyScalar(25/w);if(w>1e-6){q.setFromAxisAngle(t.copy(a).normalize(),min(w,25)*dt);d.q.multiply(q).normalize()}d.p.addScaledVector(d.v,dt);
    f.set(0,0,-1).applyQuaternion(d.q);if(hypot(f.x,f.z)>.15)d.yaw=Math.atan2(-f.x,-f.z);
    // 保護枠の接触：当たった点で押し返し、こすれて回る
    let hit=0;if(near<.2){const im=1/CR.m;for(const p of PT){P.copy(p).applyQuaternion(d.q);const x=d.p.x+P.x,y=d.p.y+P.y,z=d.p.z+P.z,g=S.near(x,y,z)-.006;if(g>=0)continue;const E=.012;N.set(S.near(x+E,y,z)-S.near(x-E,y,z),S.near(x,y+E,z)-S.near(x,y-E,z),S.near(x,y,z+E)-S.near(x,y,z-E));if(N.lengthSq()<1e-10)continue;N.normalize();d.p.addScaledVector(N,min(.05,-g)*.9);
        r.copy(A.om).applyQuaternion(d.q).cross(P).add(d.v);const vn=r.dot(N);if(vn>=0)continue;hit=max(hit,-vn);qi.copy(d.q).invert();const nb=t.copy(N).applyQuaternion(qi),pb=p,cx=pb.y*nb.z-pb.z*nb.y,cy=pb.z*nb.x-pb.x*nb.z,cz=pb.x*nb.y-pb.y*nb.x,ie=im+cx*cx/J[0]+cy*cy/J[1]+cz*cz/J[2],j=-(1+(vn<-.25?.32:0))*vn/ie;
        d.v.addScaledVector(N,j*im);{const b=j*.5;A.om.x+=cx*b/J[0];A.om.y+=cy*b/J[1];A.om.z+=cz*b/J[2]} // 保護枠がしなるぶん、回されにくい
        f.copy(r).addScaledVector(N,-vn);const vt=f.length();if(vt>.01){const jt=-min(.22*j,vt/ie*.5);d.v.addScaledVector(f,jt/vt*im);f.applyQuaternion(qi);const bx=pb.y*f.z-pb.z*f.y,by=pb.z*f.x-pb.x*f.z,bz=pb.x*f.y-pb.y*f.x;{const b=jt/vt*.5;A.om.x+=bx*b/J[0];A.om.y+=by*b/J[1];A.om.z+=bz*b/J[2]}}}}
    if(hit>.18)H.touch(hit);if(hit>3.2)return H.crash('強く当たって、機体が壊れました');
    // 床と水
    n.set(0,1,0).applyQuaternion(d.q);const g2=S.ground(d.p.x,d.p.z)+S.leg;if(S.water(d.p.x,d.p.z)){const lw=.05+.09*(1-abs(n.y));if(d.p.y<S.wyAt(d.p.x,d.p.z)+lw)return H.crash('着水しました')}
    else if(d.p.y<=g2+(1-abs(n.y))*.05){const vy=-d.v.y;if(vy>3)return H.crash('床に強く当たりました');if(n.y<.35){A.flip+=dt;if(A.flip>.8)return H.crash('ひっくり返りました')}d.p.y=max(d.p.y,g2);if(d.v.y<0)d.v.y*=vy>.5?-.2:0;d.v.x*=1-min(1,dt*6);d.v.z*=1-min(1,dt*6);if(n.y>.8&&sum<W*.9){d.land=true;d.imp=vy}}
    if(n.y<.2&&fm==='angle'){A.flip+=dt;if(A.flip>1.4&&near<.3)return H.crash('ひっくり返りました')}else if(n.y>.5)A.flip=0;
    d.lock=null;d.ly=null};

  /* 流れの筋：空気に浮かべた粒が、通った跡を残す。色は速さ */
  const NP=ph?520:Q.level==='low'?800:1500,H=5,pos=new Float32Array(NP*3),life=new Float32Array(NP),hist=new Float32Array(NP*H*3),spd=new Float32Array(NP*H);let mesh=null,hc=0;
  const born=(i,c)=>{const o=air.o,h=F.h,k=Math.random();let x,y,z;for(let q=0;q<6;q++){if(k<.55){const a=Math.random()*6.283,b=.03+Math.random()*.3;x=c[0]+cos(a)*b;z=c[2]+sin(a)*b;y=c[1]+(Math.random()-.35)*.3}else{x=o[0]+Math.random()*F.n[0]*h;y=o[1]+Math.random()*F.n[1]*h;z=c[2]+(Math.random()-.5)*min(1.5,F.n[2]*h)}if(F.free(x,y,z)>.01)break}pos[i*3]=x;pos[i*3+1]=y;pos[i*3+2]=z;life[i]=.35+Math.random()*1.1;for(let q=0;q<H;q++){hist.set([x,y,z],(i*H+q)*3);spd[i*H+q]=0}};
  function trace(dt,fr,c){if(!mesh)build();const v=[0,0,0],o=air.o,h=F.h;hc=(hc+1)%2;for(let i=0;i<NP;i++){life[i]-=dt;const j=i*3;const x=pos[j],y=pos[j+1],z=pos[j+2];if(life[i]<=0||x<o[0]||y<o[1]||z<o[2]||x>o[0]+F.n[0]*h||y>o[1]+F.n[1]*h||z>o[2]+F.n[2]*h){born(i,c);continue}air.vel([x,y,z],v);const m=air.vel([x+v[0]*dt*.5,y+v[1]*dt*.5,z+v[2]*dt*.5],v),a=x+m[0]*dt,b=y+m[1]*dt,g=z+m[2]*dt;if(F.free(a,b,g)<=0){life[i]=min(life[i],.05)}else{pos[j]=a;pos[j+1]=b;pos[j+2]=g}if(!hc){const s=i*H;hist.copyWithin((s+1)*3,s*3,(s+H-1)*3);spd.copyWithin(s+1,s,s+H-1)}hist[i*H*3]=pos[j];hist[i*H*3+1]=pos[j+1];hist[i*H*3+2]=pos[j+2];spd[i*H]=hypot(m[0],m[1],m[2])}
    const A0=mesh.geometry.attributes.a,B0=mesh.geometry.attributes.b,Aa=A0.array,Ba=B0.array;let k=0;for(let i=0;i<NP;i++){let P0=F.world(hist[i*H*3],hist[i*H*3+1],hist[i*H*3+2]);for(let q=0;q<H-1;q++,k++){const s=(i*H+q+1)*3,P1=F.world(hist[s],hist[s+1],hist[s+2]);Aa[k*4]=P0[0];Aa[k*4+1]=P0[1];Aa[k*4+2]=P0[2];Aa[k*4+3]=spd[i*H+q];Ba[k*4]=P1[0];Ba[k*4+1]=P1[1];Ba[k*4+2]=P1[2];Ba[k*4+3]=(1-q/(H-1))*min(1,life[i]*5);P0=P1}}A0.needsUpdate=B0.needsUpdate=true}
  function build(){const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,0,0,1,0,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);const M=NP*(H-1);for(const k of['a','b']){const t=new THREE.InstancedBufferAttribute(new Float32Array(M*4),4);t.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,t)}g.instanceCount=M;
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uE:A.uE={value:1},uC:{value:A.uC},uF:{value:A.uF},uA:{value:new V3(1,1,1)},uTh:S.uTh,px:{value:.001}},vertexShader:`attribute vec4 a,b;uniform float px;uniform vec3 uC,uF,uA;varying vec3 c;varying float al;varying float x;void main(){vec4 A=viewMatrix*vec4(a.xyz,1.),B=viewMatrix*vec4(b.xyz,1.);vec2 d=A.xy/-min(A.z,-.02)-B.xy/-min(B.z,-.02);float L=length(d);d=L>1e-6?d/L:vec2(1.,0.);vec4 P=mix(A,B,position.y);float z=max(.02,-P.z),w=max(.0011*uA.y,z*px*(.35+.8*uA.y));P.xy+=vec2(-d.y,d.x)*position.x*w;float s=clamp(a.w/8.,0.,1.);
      c=s<.25?mix(vec3(.05,.16,.62),vec3(.03,.55,.95),s*4.):s<.55?mix(vec3(.03,.55,.95),vec3(.75,.95,.75),(s-.25)/.3):s<.8?mix(vec3(.75,.95,.75),vec3(1.,.62,.08),(s-.55)/.25):mix(vec3(1.,.62,.08),vec3(1.,.10,.03),(s-.8)/.2);al=b.w*smoothstep(.10,.8,a.w)*smoothstep(.07,.42,z)*.85*uA.x*mix(1.,uA.z,smoothstep(.06,.42,dot(a.xyz-uC,uF)))*mix(1.,mix(1.,.42,step(uA.z,.99)),smoothstep(.03,.17,a.y-uC.y));x=position.x;gl_Position=projectionMatrix*P;}`,fragmentShader:'uniform float uE,uTh;varying vec3 c;varying float al,x;void main(){gl_FragColor=vec4(c*uE,al*(1.-uTh)*smoothstep(1.,.3,abs(x)));}'});
    mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=6;mesh.onBeforeRender=(re,sc,cm)=>{const t=re.getRenderTarget();m.uniforms.px.value=2*Math.tan(cm.fov*D/2)/(t?t.height:RD.domElement.height);m.uniforms.uE.value=1.15/S.exp;const u=m.uniforms.uA.value;A.thin?S.chase?u.set(.48,.42,.22):u.set(.6,.6,1):u.set(1,1,1);m.uniformsNeedUpdate=true};for(let i=0;i<NP;i++)life[i]=0;S.scene.add(mesh)}
  A.setShow=(v,thin)=>{A.show=v;A.thin=!!thin;if(mesh)mesh.visible=v};
  return A}
