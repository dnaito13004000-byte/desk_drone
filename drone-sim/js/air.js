// 空気の流れの計算。機体のまわりをます目に区切り、非圧縮の流れ（ナビエ・ストークス方程式）を1コマずつ解く
// プロペラは空気を下へ押す力として入れ、壁・水面・天井は通り抜けられない境界として扱う
const {min,max,sqrt,floor,abs}=Math;
export const RHO=1.2;
export class Air{
  /** nx,ny,nz=ます目の数、h=1ますの大きさ(m) */
  constructor(nx,ny,nz,h){Object.assign(this,{nx,ny,nz,h});const X=this.X=nx+3,Y=this.Y=ny+3,Z=this.Z=nz+3,N=this.N=X*Y*Z;this.sy=X;this.sz=X*Y;for(const k of['u','v','w','a','b','c','q','d','e','lo','hi'])this[k]=new Float32Array(N);this.t=new Uint8Array(N).fill(2);this.m=new Uint8Array(N);this.o=[0,0,0];this.L=[null,null];this.it=14;this.seed=1;this.cf=1;this.vc=16;this.tu=.22;this.ns=new Float32Array(12);this.rim=new Uint8Array(N);this.open=[false,false,false]}
  /** 正規分布の乱数 */
  rnd(){let s=0;for(let i=0;i<4;i++){this.seed=(this.seed*48271)%2147483647;s+=this.seed/2147483647}return(s-2)*1.732}
  clear(){for(const k of['u','v','w','q'])this[k].fill(0)}
  /** free(x,y,z)>0なら空気。その場所の座標で受け取る */
  fill(free,i0=1,i1=this.nx,j0=1,j1=this.ny,k0=1,k1=this.nz){const{t,sy,sz,h,o}=this;for(let k=k0;k<=k1;k++)for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)t[i+j*sy+k*sz]=free(o[0]+(i-.5)*h,o[1]+(j-.5)*h,o[2]+(k-.5)*h)>0?0:1;this.dirty=true}
  /** 境界のまとめ直し：空気のますを市松の2組に分け、まわりの様子を覚える */
  build(){const{t,m,nx,ny,nz,sy,sz}=this,A=[],B=[];for(let k=1;k<=nz;k++)for(let j=1;j<=ny;j++)for(let i=1;i<=nx;i++){const c=i+j*sy+k*sz;if(t[c])continue;let b=0;if(t[c-1]!==1)b|=1;if(t[c+1]!==1)b|=2;if(t[c-sy]!==1)b|=4;if(t[c+sy]!==1)b|=8;if(t[c-sz]!==1)b|=16;if(t[c+sz]!==1)b|=32;m[c]=b;if(b)((i+j+k)&1?A:B).push(c)}this.L=[Int32Array.from(A),Int32Array.from(B)];
    // 窓の外につながるふちでは、渦の補強を切り、流れを少しずつ弱める。止まって浮き続けても計算が暴れない
    const R=this.rim,O=this.open;R.fill(0);if(O[0]||O[1]||O[2])for(let k=1;k<=nz;k++)for(let j=1;j<=ny;j++)for(let i=1;i<=nx;i++){let e=9;if(O[0])e=min(e,i-1,nx-i);if(O[1])e=min(e,j-1,ny-j);if(O[2])e=min(e,k-1,nz-k);if(e<3)R[i+j*sy+k*sz]=3-e}
    this.dirty=false}
  calm(dt){const{u,v,w,L,rim}=this,g=[1,Math.exp(-1.5*dt),Math.exp(-5*dt),Math.exp(-12*dt)],m=24;for(const l of L)for(let i=0;i<l.length;i++){const n=l[i],e=g[rim[n]],a=u[n]*e,b=v[n]*e,c=w[n]*e;u[n]=a<-m?-m:a>m?m:a;v[n]=b<-m?-m:b>m?m:b;w[n]=c<-m?-m:c>m?m:c}}
  /** 窓を整数ますだけ動かす */
  shift(di,dj,dk,free){if(!di&&!dj&&!dk)return;const{nx,ny,nz,sy,sz,h,o}=this;if(abs(di)>=nx||abs(dj)>=ny||abs(dk)>=nz){o[0]+=di*h;o[1]+=dj*h;o[2]+=dk*h;this.clear();this.fill(free);return}
    for(const[n,z]of[['u',0],['v',0],['w',0],['q',0],['t',2]]){const s=this[n],r=s.slice();s.fill(z);for(let k=0;k<=nz+1;k++){const K=k+dk;if(K<0||K>nz+1)continue;for(let j=0;j<=ny+1;j++){const J=j+dj;if(J<0||J>ny+1)continue;const a=max(0,-di),b=min(nx+1,nx+1-di);if(a<=b){const S=J*sy+K*sz;s.set(r.subarray(S+a+di,S+b+di+1),j*sy+k*sz+a)}}}}
    o[0]+=di*h;o[1]+=dj*h;o[2]+=dk*h;const{t}=this;for(let k=0;k<=nz+1;k++)for(let j=0;j<=ny+1;j++)for(let i=0;i<=nx+1;i++){const c=i+j*sy+k*sz;if(i<1||j<1||k<1||i>nx||j>ny||k>nz){t[c]=2;continue}const x=i+di,y=j+dj,z=k+dk;if(x<1||y<1||z<1||x>nx||y>ny||z>nz)t[c]=free(o[0]+(i-.5)*h,o[1]+(j-.5)*h,o[2]+(k-.5)*h)>0?0:1}this.dirty=true}
  // gx,gy,gzはます目の座標（ますiはiからi+1まで）
  tri(f,x,y,z){const{nx,ny,nz,sy,sz}=this;x=min(nx+.999,max(0,x));y=min(ny+.999,max(0,y));z=min(nz+.999,max(0,z));const i=x|0,j=y|0,k=z|0,a=x-i,b=y-j,c=z-k,n=i+j*sy+k*sz,p=1-a,e=1-b;return(1-c)*(e*(p*f[n]+a*f[n+1])+b*(p*f[n+sy]+a*f[n+sy+1]))+c*(e*(p*f[n+sz]+a*f[n+sz+1])+b*(p*f[n+sy+sz]+a*f[n+sy+sz+1]))}
  g(p){const{o,h}=this;return[(p[0]-o[0])/h+1,(p[1]-o[1])/h+1,(p[2]-o[2])/h+1]}
  /** 実際の座標での風速 */
  vel(p,r=[0,0,0]){const{o,h}=this,x=(p[0]-o[0])/h+1,y=(p[1]-o[1])/h+1,z=(p[2]-o[2])/h+1;r[0]=this.tri(this.u,x,y-.5,z-.5);r[1]=this.tri(this.v,x-.5,y,z-.5);r[2]=this.tri(this.w,x-.5,y-.5,z);return r}
  // 3ます幅のなめらかな重みで、力を配る／風速を平均する
  ker(f,x,y,z,add){const{nx,ny,nz,sy,sz}=this,i=floor(x+.5),j=floor(y+.5),k=floor(z+.5);if(i<1||j<1||k<1||i>nx||j>ny||k>nz)return 0;const E=this.kw||=new Float64Array(9);for(let r=0;r<3;r++){const d=r===0?x-i:r===1?y-j:z-k;E[r*3]=.5*(.5-d)*(.5-d);E[r*3+1]=.75-d*d;E[r*3+2]=.5*(.5+d)*(.5+d)}let s=0;for(let c=0;c<3;c++)for(let b=0;b<3;b++)for(let a=0;a<3;a++){const w=E[a]*E[3+b]*E[6+c],n=i+a-1+(j+b-1)*sy+(k+c-1)*sz;if(add===undefined)s+=f[n]*w;else f[n]+=add*w}return s}
  /** 円盤の上の代表点。ます目が粗いときは中心だけ */
  disc(f){const R=f.R||0,r=sqrt(max(0,R*R*.5-this.h*this.h*.3));if(r<R*.2)return[f.p];const l0=1/sqrt(f.n[0]**2+f.n[1]**2+f.n[2]**2),n=f.n.map(v=>v*l0),a=abs(n[0])<.7?[1,0,0]:[0,0,1],d=a[0]*n[0]+a[1]*n[1]+a[2]*n[2],e=[a[0]-d*n[0],a[1]-d*n[1],a[2]-d*n[2]],l=1/sqrt(e[0]**2+e[1]**2+e[2]**2);for(let i=0;i<3;i++)e[i]*=l;const g=[n[1]*e[2]-n[2]*e[1],n[2]*e[0]-n[0]*e[2],n[0]*e[1]-n[1]*e[0]],P=[];for(let k=0;k<6;k++){const c=Math.cos(k*1.0472)*r,s=Math.sin(k*1.0472)*r;P.push([f.p[0]+e[0]*c+g[0]*s,f.p[1]+e[1]*c+g[1]*s,f.p[2]+e[2]*c+g[2]*s])}return P}
  avg(p,r=[0,0,0]){const[x,y,z]=this.g(p);r[0]=this.ker(this.u,x,y-.5,z-.5);r[1]=this.ker(this.v,x-.5,y,z-.5);r[2]=this.ker(this.w,x-.5,y-.5,z);return r}
  /** 1コマ進める。F=[{p:位置, n:推力の向き, T:推力(N), v:円盤を抜ける速さ}] */
  step(dt,F){this.dt=dt;if(this.dirty)this.build();const{u,v,w,a,b,c,q,t,nx,ny,nz,sy,sz,h,m}=this,K=dt/h;
    // 力：この1コマに円盤を通り抜ける空気の柱へ配る
    // 吹き下ろしの乱れ：向きと強さが0.08秒ほどで移り変わる
    const ro=Math.exp(-dt/.08),si=this.tu*sqrt(1-ro*ro);for(let i=0;i<12;i++)this.ns[i]=this.ns[i]*ro+si*this.rnd();let fi=0;
    for(const f0 of F){const e=this.ns,q=fi++*3,f={...f0,n:[f0.n[0]+e[q],f0.n[1]*(1+e[q+1]),f0.n[2]+e[q+2]]},l=max(h*.6,f.v*dt),n=max(1,Math.ceil(l/h)),P=this.disc(f),I=f.T*dt/(RHO*h*h*h)/n/P.length;for(const e of P)for(let s=0;s<n;s++){const d=l*((s+.5)/n-.35),x=(e[0]-f.n[0]*d-this.o[0])/h+1,y=(e[1]-f.n[1]*d-this.o[1])/h+1,z=(e[2]-f.n[2]*d-this.o[2])/h+1;this.ker(u,x,y-.5,z-.5,-f.n[0]*I);this.ker(v,x-.5,y,z-.5,-f.n[1]*I);this.ker(w,x-.5,y-.5,z,-f.n[2]*I)}}
    this.walls();this.project(this.it);if(this.plug)this.still();
    // 流れに乗せて運ぶ（1コマ前にいた場所の風速を持ってくる）
    a.set(u);b.set(v);c.set(w);const mx=nx+.999,my=ny+.999,mz=nz+.999;
    for(let k=1;k<=nz;k++)for(let j=1;j<=ny;j++){let n=1+j*sy+k*sz;for(let i=1;i<=nx;i++,n++){if(t[n]===1)continue;
      if(t[n-1]!==1){let X=i-a[n]*K,Y=j-.25*(b[n]+b[n-1]+b[n+sy]+b[n+sy-1])*K,Z=k-.25*(c[n]+c[n-1]+c[n+sz]+c[n+sz-1])*K;X=X<0?0:X>mx?mx:X;Y=Y<0?0:Y>my?my:Y;Z=Z<0?0:Z>mz?mz:Z;const I=X|0,J=Y|0,Q=Z|0,A=X-I,B=Y-J,C=Z-Q,e=I+J*sy+Q*sz,g=e+sz,f0=a[e],f1=a[e+sy],f2=a[g],f3=a[g+sy],g0=a[e+1],g1=a[e+sy+1],g2=a[g+1],g3=a[g+sy+1],r0=f0+A*(g0-f0),r1=f1+A*(g1-f1),r2=f2+A*(g2-f2),r3=f3+A*(g3-f3),l=r0+B*(r1-r0);u[n]=l+C*(r2+B*(r3-r2)-l);}
      if(t[n-sy]!==1){let X=i-.25*(a[n]+a[n-sy]+a[n+1]+a[n+1-sy])*K,Y=j-b[n]*K,Z=k-.25*(c[n]+c[n-sy]+c[n+sz]+c[n+sz-sy])*K;X=X<0?0:X>mx?mx:X;Y=Y<0?0:Y>my?my:Y;Z=Z<0?0:Z>mz?mz:Z;const I=X|0,J=Y|0,Q=Z|0,A=X-I,B=Y-J,C=Z-Q,e=I+J*sy+Q*sz,g=e+sz,f0=b[e],f1=b[e+sy],f2=b[g],f3=b[g+sy],g0=b[e+1],g1=b[e+sy+1],g2=b[g+1],g3=b[g+sy+1],r0=f0+A*(g0-f0),r1=f1+A*(g1-f1),r2=f2+A*(g2-f2),r3=f3+A*(g3-f3),l=r0+B*(r1-r0);v[n]=l+C*(r2+B*(r3-r2)-l);}
      if(t[n-sz]!==1){let X=i-.25*(a[n]+a[n-sz]+a[n+1]+a[n+1-sz])*K,Y=j-.25*(b[n]+b[n-sz]+b[n+sy]+b[n+sy-sz])*K,Z=k-c[n]*K;X=X<0?0:X>mx?mx:X;Y=Y<0?0:Y>my?my:Y;Z=Z<0?0:Z>mz?mz:Z;const I=X|0,J=Y|0,Q=Z|0,A=X-I,B=Y-J,C=Z-Q,e=I+J*sy+Q*sz,g=e+sz,f0=c[e],f1=c[e+sy],f2=c[g],f3=c[g+sy],g0=c[e+1],g1=c[e+sy+1],g2=c[g+1],g3=c[g+sy+1],r0=f0+A*(g0-f0),r1=f1+A*(g1-f1),r2=f2+A*(g2-f2),r3=f3+A*(g3-f3),l=r0+B*(r1-r0);w[n]=l+C*(r2+B*(r3-r2)-l);}
    }}
    if(this.vc)this.curl(dt);
    this.calm(dt);this.walls();this.edges()}
  /** 渦の補強：粗います目で失われる回転を戻す（ボルティシティ・コンファインメント） */
  curl(dt){const{u,v,w,e:X,lo:Y,hi:Z,d:M,L,sy,sz,t}=this,g=this.vc*dt;for(const l of L)for(let q=0;q<l.length;q++){const n=l[q],x=(w[n+sy]+w[n+sy+sz]-w[n-sy]-w[n-sy+sz]-v[n+sz]-v[n+sz+sy]+v[n-sz]+v[n-sz+sy])*.25,y=(u[n+sz]+u[n+sz+1]-u[n-sz]-u[n-sz+1]-w[n+1]-w[n+1+sz]+w[n-1]+w[n-1+sz])*.25,z=(v[n+1]+v[n+1+sy]-v[n-1]-v[n-1+sy]-u[n+sy]-u[n+sy+1]+u[n-sy]+u[n-sy+1])*.25;X[n]=x;Y[n]=y;Z[n]=z;M[n]=Math.sqrt(x*x+y*y+z*z)}
    for(const l of L)for(let q=0;q<l.length;q++){const n=l[q];if(this.m[n]!==63||this.rim[n])continue;let a=M[n+1]-M[n-1],b=M[n+sy]-M[n-sy],c=M[n+sz]-M[n-sz];const r=g/(Math.sqrt(a*a+b*b+c*c)+.05);a*=r;b*=r;c*=r;const x=X[n],y=Y[n],z=Z[n],fx=(b*z-c*y)*.5,fy=(c*x-a*z)*.5,fz=(a*y-b*x)*.5;u[n]+=fx;u[n+1]+=fx;v[n]+=fy;v[n+sy]+=fy;w[n]+=fz;w[n+sz]+=fz}}
  walls(){const{u,v,w,t,nx,ny,nz,sy,sz}=this,g=Math.exp(-this.cf*this.dt);for(let k=1;k<=nz+1;k++)for(let j=1;j<=ny+1;j++){let n=1+j*sy+k*sz;for(let i=1;i<=nx+1;i++,n++){const s=t[n]===1;if(s||t[n-1]===1)u[n]=0;if(s||t[n-sy]===1)v[n]=0;if(s||t[n-sz]===1)w[n]=0}}
    if(this.cf)for(const L of this.L)for(let i=0;i<L.length;i++){const n=L[i],e=this.m[n];if(e===63)continue;if(~e&3){v[n]*=g;w[n]*=g}if(~e&12){u[n]*=g;w[n]*=g}if(~e&48){u[n]*=g;v[n]*=g}}}
  // 窓の外は、止まった空気。外から入ってくる空気は速さを持たない
  edges(){const{u,v,w,nx,ny,nz,sy,sz}=this;for(let k=0;k<=nz+2;k++)for(let j=0;j<=ny+2;j++){const r=j*sy+k*sz;u[r]=v[r]=w[r]=0;v[r+nx+1]=w[r+nx+1]=u[r+nx+2]=0}for(let k=0;k<=nz+2;k++)for(let i=0;i<=nx+2;i++){const r=i+k*sz,t=r+(ny+1)*sy;u[r]=v[r]=w[r]=0;u[t]=w[t]=v[t+sy]=0}for(let j=0;j<=ny+2;j++)for(let i=0;i<=nx+2;i++){const r=i+j*sy,t=r+(nz+1)*sz;u[r]=v[r]=w[r]=0;u[t]=v[t]=w[t+sz]=0}}
  /** 長い管の中では、前後の空気の柱が重くてすぐには動かない。管を通り抜ける流れを打ち消す */
  still(){const{w,t,nx,ny,nz,sy,sz}=this,K=(nz>>1)+1;let a=0,c=0;for(let j=1;j<=ny;j++)for(let i=1;i<=nx;i++){const n=i+j*sy+K*sz;if(t[n]===1||t[n-sz]===1)continue;a+=w[n];c++}if(!c)return;a/=c;for(let k=1;k<=nz+1;k++)for(let j=1;j<=ny;j++)for(let i=1;i<=nx;i++){const n=i+j*sy+k*sz;if(t[n]!==1&&t[n-sz]!==1)w[n]-=a}}
  /** 空気が湧いたり消えたりしないように、圧力を解いて風速を直す */
  project(it){const{u,v,w,q,d,m,t,sy,sz,L}=this;for(const l of L)for(let i=0;i<l.length;i++){const n=l[i];d[n]=u[n+1]-u[n]+v[n+sy]-v[n]+w[n+sz]-w[n]}
    for(let s=0;s<it;s++){const om=s<2?1.3:1.72;for(const l of L)for(let i=0;i<l.length;i++){const n=l[i],e=m[n];if(e===63)q[n]+=om*((q[n-1]+q[n+1]+q[n-sy]+q[n+sy]+q[n-sz]+q[n+sz]-d[n])*.16666667-q[n]);else{let S=-d[n],k=0;if(e&1){S+=q[n-1];k++}if(e&2){S+=q[n+1];k++}if(e&4){S+=q[n-sy];k++}if(e&8){S+=q[n+sy];k++}if(e&16){S+=q[n-sz];k++}if(e&32){S+=q[n+sz];k++}q[n]+=om*(S/k-q[n])}}}
    for(const l of L)for(let i=0;i<l.length;i++){const n=l[i],Q=q[n];if(t[n-1]!==1)u[n]-=Q-q[n-1];if(t[n-sy]!==1)v[n]-=Q-q[n-sy];if(t[n-sz]!==1)w[n]-=Q-q[n-sz];if(t[n+1]===2)u[n+1]-=q[n+1]-Q;if(t[n+sy]===2)v[n+sy]-=q[n+sy]-Q;if(t[n+sz]===2)w[n+sz]-=q[n+sz]-Q}}
}
