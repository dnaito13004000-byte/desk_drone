// 『神々の一手』カード枠の焼き出し（C++）
// 枠・名前の板・台座・器を「高さのある彫刻」として組み立て、1画素ずつ光・映り込み・影を計算する。
// 使い方： frame in.raw out.raw  （入出力は build.py が作る生データ）
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <vector>
#include <algorithm>
#include <functional>
#include <cstring>
using namespace std;
typedef float F; typedef vector<F> Img;
struct V{F x,y,z;V(F a=0,F b=0,F c=0):x(a),y(b),z(c){}};
static V operator+(V a,V b){return V(a.x+b.x,a.y+b.y,a.z+b.z);} static V operator*(V a,F k){return V(a.x*k,a.y*k,a.z*k);} static V operator*(V a,V b){return V(a.x*b.x,a.y*b.y,a.z*b.z);}
static F dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static V norm(V a){F l=sqrtf(dot(a,a))+1e-9f;return a*(1/l);}
static F cl(F x,F a=0,F b=1){return x<a?a:x>b?b:x;} static F ss(F a,F b,F x){x=cl((x-a)/(b-a));return x*x*(3-2*x);} static V mix(V a,V b,F t){return a*(1-t)+b*t;} static F mixf(F a,F b,F t){return a+(b-a)*t;}
const F CW=591,CH=887; int W,H; F S;
enum{ART,METAL,METAL2,ENAMEL,SLAB,WELL,STEEL,RUBY,GEM,TEXT,SAPH};
Img h; vector<unsigned char> mat; Img tone; // tone: 材質ごとの補助値
static unsigned hs(int x,int y){unsigned n=x*374761393u+y*668265263u;n=(n^(n>>13))*1274126177u;return n^(n>>16);} static F rnd(int x,int y){return (hs(x,y)&0xffff)/65535.f;}
static F noise(F x,F y){int i=floorf(x),j=floorf(y);F u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mixf(mixf(rnd(i,j),rnd(i+1,j),u),mixf(rnd(i,j+1),rnd(i+1,j+1),u),v);}
static F fbm(F x,F y){F s=0,a=.5;for(int i=0;i<5;i++){s+=a*noise(x,y);x=x*2.03f+17;y=y*2.03f+9;a*=.5f;}return s;}
static F box(F x,F y,F cx,F cy,F hx,F hy,F r){F a=fabsf(x-cx)-hx+r,b=fabsf(y-cy)-hy+r;return min(max(a,b),0.f)+hypotf(max(a,0.f),max(b,0.f))-r;}
// 角を内側に丸くえぐった板
static F notch(F x,F y,F cx,F cy,F hx,F hy,F r){F b=box(x,y,cx,cy,hx,hy,0),q=r-hypotf(fabsf(x-cx)-hx,fabsf(y-cy)-hy);return max(b,q);}
static F hexa(F x,F y,F cx,F cy,F hx,F hy){F a=fabsf(x-cx),b=fabsf(y-cy);return max(b-hy,(a+b*.75f-hx)*.8f);}
static F heart(F x,F y){ // 中心0・およそ半径1のハート
 x=fabsf(x);y=.62f-y*.93f;x*=.93f;y+=.0f; // iq
 if(y+x>1.f)return sqrtf((x-.25f)*(x-.25f)+(y-.75f)*(y-.75f))-sqrtf(2.f)/4;
 F a=x*x+(y-1)*(y-1),m=max(x+y,0.f)*.5f,b=(x-m)*(x-m)+(y-m)*(y-m);return sqrtf(min(a,b))*(x-y>0?1:-1);}
template<class T> static void each(F x0,F y0,F x1,F y1,T f){int a=max(0,(int)(x0*S)),b=max(0,(int)(y0*S)),c=min(W-1,(int)(x1*S)+1),d=min(H-1,(int)(y1*S)+1);for(int j=b;j<=d;j++)for(int i=a;i<=c;i++)f(j*W+i,(i+.5f)/S,(j+.5f)/S);}
static void put(int i,F z,int m,F t=0){if(z>=h[i]){h[i]=z;mat[i]=m;tone[i]=t;}}
static void setp(int i,F z,int m,F t=0){h[i]=z;mat[i]=m;tone[i]=t;}
// 線彫り：点列に沿った丸い盛り上がり（太さは先細り）
struct P{F x,y,r;};
static void tube(const vector<P>&p,F base,int m,F k=1){F x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(auto&q:p){x0=min(x0,q.x-q.r);y0=min(y0,q.y-q.r);x1=max(x1,q.x+q.r);y1=max(y1,q.y+q.r);}
 each(x0-1,y0-1,x1+1,y1+1,[&](int i,F x,F y){F best=-1;for(size_t n=0;n+1<p.size();n++){F dx=p[n+1].x-p[n].x,dy=p[n+1].y-p[n].y,l=dx*dx+dy*dy+1e-6f,t=cl(((x-p[n].x)*dx+(y-p[n].y)*dy)/l),r=mixf(p[n].r,p[n+1].r,t),d2=(x-p[n].x-t*dx)*(x-p[n].x-t*dx)+(y-p[n].y-t*dy)*(y-p[n].y-t*dy);if(d2<r*r)best=max(best,sqrtf(r*r-d2));}
  if(best>=0)put(i,base+best*k,m);});}
static void ball(F cx,F cy,F r,F base,int m,F k=1,F t=0){each(cx-r,cy-r,cx+r,cy+r,[&](int i,F x,F y){F d2=(x-cx)*(x-cx)+(y-cy)*(y-cy);if(d2<r*r)put(i,base+sqrtf(r*r-d2)*k,m,t);});}
// 渦（瑞雲）。(cx,cy)中心、R外径、a0始まりの角、dir向き、続けて尾を引く
static vector<P> swirl(F cx,F cy,F R,F a0,F dir,F turns,F w,vector<P> tail){vector<P> v=tail;int N=46;for(int i=0;i<=N;i++){F t=i/(F)N,a=a0+dir*t*turns*6.2832f,r=R*powf(.2f,t);v.push_back({cx+r*cosf(a),cy+r*sinf(a),w*(1-.5f*t)});}return v;}
static void blur(Img&a,F rad){int r=max(1,(int)(rad*S));Img b(a.size());for(int pass=0;pass<2;pass++){
 for(int y=0;y<H;y++){F s=0;for(int x=-r;x<=r;x++)s+=a[y*W+min(W-1,max(0,x))];for(int x=0;x<W;x++){b[y*W+x]=s/(2*r+1);s+=a[y*W+min(W-1,x+r+1)]-a[y*W+max(0,x-r)];}}
 for(int x=0;x<W;x++){F s=0;for(int y=-r;y<=r;y++)s+=b[min(H-1,max(0,y))*W+x];for(int y=0;y<H;y++){a[y*W+x]=s/(2*r+1);s+=b[min(H-1,y+r+1)*W+x]-b[max(0,y-r)*W+x];}}}}
static void edt1(vector<F>&f,int n){static vector<int> v;static vector<F> z,d;v.resize(n+1);z.resize(n+2);d.resize(n);int k=0;v[0]=0;z[0]=-1e20;z[1]=1e20;for(int q=1;q<n;q++){F s;for(;;){s=((f[q]+(F)q*q)-(f[v[k]]+(F)v[k]*v[k]))/(2.f*q-2*v[k]);if(s<=z[k]&&k>0)k--;else break;}if(s<=z[k]){v[k]=q;z[k+1]=1e20;}else{k++;v[k]=q;z[k]=s;z[k+1]=1e20;}}k=0;for(int q=0;q<n;q++){while(z[k+1]<q)k++;d[q]=(F)(q-v[k])*(q-v[k])+f[v[k]];}for(int q=0;q<n;q++)f[q]=d[q];}
static Img dist(const Img&m){Img d(m.size());for(size_t i=0;i<m.size();i++)d[i]=m[i]>.5f?1e10:0;vector<F> t;for(int x=0;x<W;x++){t.resize(H);for(int y=0;y<H;y++)t[y]=d[y*W+x];edt1(t,H);for(int y=0;y<H;y++)d[y*W+x]=t[y];}for(int y=0;y<H;y++){t.resize(W);for(int x=0;x<W;x++)t[x]=d[y*W+x];edt1(t,W);for(int x=0;x<W;x++)d[y*W+x]=t[x];}for(auto&x:d)x=sqrtf(x);return d;}
// 映り込む部屋：左上に大きな窓、右下に暖かい照り返し、中央に暗い帯（金属らしさはこの明暗差で出る）
static V env(V d,F rough){F u=d.x,v=d.y;F k=.06f+rough*.55f;
 F win=ss(-k,k,.34f-hypotf((u+.42f)*1.0f,(v+.55f)*1.25f)),strip=ss(-k,k,.10f-fabsf(u*.6f+v*.8f-.12f))*.55f,warm=ss(-k,k,.3f-hypotf(u-.6f,v-.62f))*.6f,sky=ss(.9f,-.9f,v)*.5f+.1f;
 return V(1,.98f,.95f)*(win*2.5f+strip)+V(1,.72f,.42f)*warm+V(.62f,.7f,.86f)*sky;}
static V hsv(F t){return V(.5f+.5f*cosf(6.2832f*t),.5f+.5f*cosf(6.2832f*(t-.33f)),.5f+.5f*cosf(6.2832f*(t-.67f)));}
struct Head{int magic,W,H,kind,rank,color;};// kind 0主神 1しもべ 2呪文 / rank 0N 1U 2R 3SR / color 0烈火1奔流2天象3神秘4大地5なし
int main(int c,char**a){FILE*f=fopen(a[1],"rb");Head q;if(!f||fread(&q,sizeof q,1,f)!=1)return 1;W=q.W;H=q.H;S=W/CW;int N=W*H;vector<unsigned char> art(N*3),txt(N),rk(N);if(fread(art.data(),1,N*3,f)!=(size_t)N*3||fread(txt.data(),1,N,f)!=(size_t)N||fread(rk.data(),1,N,f)!=(size_t)N)return 2;fclose(f);
 h.assign(N,0);mat.assign(N,ART);tone.assign(N,0);bool hero=q.kind==0,spell=q.kind==2;int R=q.rank;
 const F AX0=hero?15:13,AY0=AX0,AX1=CW-AX0,AY1=604,acx=(AX0+AX1)/2,acy=(AY0+AY1)/2,ahx=(AX1-AX0)/2,ahy=(AY1-AY0)/2;
 // 1) 外枠と下の台座
 each(0,0,CW,CH,[&](int i,F x,F y){F o=-box(x,y,CW/2,CH/2,CW/2-1,CH/2-1,20);if(o<0){setp(i,-6,SLAB,-1);return;}
  F in=box(x,y,acx,acy,ahx,ahy,hero?10:7); // 絵の窓までの距離（外が＋）
  F lo=box(x,y,CW/2,(AY1+CH-AX0)/2,ahx,(CH-AX0-AY1)/2,8);
  F e=min(in,lo); // 枠の内側の縁からの距離
  if(e>0){F z;int m=METAL;
   if(o<3.2f)z=5+sqrtf(max(0.f,1-(1-o/3.2f)*(1-o/3.2f)))*5;            // 外の丸み
   else if(e<3.4f){z=7+sqrtf(max(0.f,1-powf((e-1.7f)/1.7f,2)))*3.6f;      // 内側の玉縁
     if(R>=2||hero){F t=(fabsf(in-e)<.01f&&(y>AY0+6&&y<AY1-6)&&(x<AX0||x>AX1))?y:x;F b=fmodf(t+1000,5.2f)-2.6f;z=7+sqrtf(max(0.f,1-powf((e-1.7f)/1.7f,2)))*(1.2f+2.6f*sqrtf(max(0.f,1-b*b/6.8f)));}}
   else{z=7.4f;m=METAL2;F t=(x<AX0||x>AX1)?y:x;F g=fabsf(fmodf(t+1000,R>=2?9.f:14.f)-(R>=2?4.5f:7.f));z-=(R>=1?.9f:.45f)*ss(1.3f,.2f,g);}
   setp(i,z,m);}
  else if(in>0){setp(i,3.6f+.5f*(fbm(x*.09f,y*.09f)-.5f)+.22f*(noise(x*1.3f,y*1.3f)-.5f),SLAB,0);}
  else setp(i,0,ART);});
 // 2) 名前の板
 {F cx=CW/2,cy=648,hx=CW/2-(hero?9:12),hy=42;each(0,cy-hy-8,CW,cy+hy+8,[&](int i,F x,F y){F d=hero?notch(x,y,cx,cy,hx,hy,15):notch(x,y,cx,cy,hx,hy,9);if(d>0)return;d=-d;
   if(d<6.4f){F u=(d-3.2f)/3.2f;setp(i,9+sqrtf(max(0.f,1-u*u))*5.4f,METAL);}
   else if(d<8.6f)setp(i,9.2f,METAL2);
   else{F dome=ss(0,26,d-8.6f)*2.2f;setp(i,8.2f+dome,ENAMEL,d);}});}
 // 3) 細い帯・効果の枠（彫り込み）
 auto recess=[&](function<F(F,F)> sd,F x0,F y0,F x1,F y1,F rim){each(x0-8,y0-8,x1+8,y1+8,[&](int i,F x,F y){F d=sd(x,y);if(d>rim)return;if(d>0){F u=(d-rim/2)/(rim/2);setp(i,4.4f+sqrtf(max(0.f,1-u*u))*3.0f,METAL);}else setp(i,1.0f-ss(0,4,-d)*.8f+.12f*(fbm(x*.2f,y*.2f)-.5f),WELL,-d);});};
 recess([](F x,F y){return hexa(x,y,295.5f,718.5f,234,13.5f);},58,703,533,734,3);
 if(spell)recess([](F x,F y){return notch(x,y,295.5f,800,196,57,12);},96,742,496,858,4);else recess([](F x,F y){return notch(x,y,295.5f,800,176,56,11);},118,744,473,856,4);
 // 4) 器
 if(!spell){F ay=810;
  each(8,ay-56,124,ay+56,[&](int i,F x,F y){F d=hypotf(x-65,y-ay);if(d>49)return;if(d>41){F u=(d-45)/4;put(i,8+sqrtf(max(0.f,1-u*u))*6.0f,METAL);}
   else if(d>38)setp(i,5.4f,METAL2);else{F z=5.6f+ss(38,0,d)*5.4f;setp(i,z,STEEL,d);}});
  // 交差した剣を盾に浮き彫り
  for(int s=-1;s<=1;s+=2){auto T=[&](F u,F v){F ca=.7071f,sa=.7071f*s;return P{65+u*ca-v*sa,ay+u*sa*1.f+v*ca,0};};
   auto seg=[&](F u0,F v0,F r0,F u1,F v1,F r1,F b,int m,F k){P A=T(u0,v0),B=T(u1,v1);A.r=r0;B.r=r1;tube({A,B},b,m,k);};
   // 刃（上が切っ先）・鍔・柄・柄頭
   F D=1;(void)D;auto sg=[&](F u0,F v0,F r0,F u1,F v1,F r1,F b,int m,F k){seg(s*0+u0,v0,r0,u1,v1,r1,b,m,k);};
   sg(-34,0,.6f,-27,0,3.6f,8.6f,METAL,1.0f);sg(-27,0,3.6f,13,0,3.9f,8.6f,METAL,1.0f);sg(14,-8,2.0f,14,8,2.0f,9.2f,METAL2,1.2f);sg(15,0,2.4f,27,0,2.4f,8.6f,METAL2,1.1f);P e=T(30,0);ball(e.x,e.y,3.6f,9,METAL2);}
  // 体力：紅玉のハート
  each(466,ay-60,590,ay+58,[&](int i,F x,F y){F k=55;F d=heart((x-526)/k,(y-ay+3)/k)*k;if(d>5)return;if(d>-1.2f){F u=(d-1.9f)/3.1f;put(i,8+sqrtf(max(0.f,1-u*u))*5.4f,METAL);}
   else{F t=cl((-d-1.2f)/17);setp(i,7+sqrtf(max(0.f,1-(1-t)*(1-t)))*12,RUBY,-d);}});
 }else for(int s=-1;s<=1;s+=2){F x=295.5f+s*237.f,y=800; // 呪文：両脇に色石と渦
   ball(x,y,11,6,GEM,1.0f);each(x-20,y-20,x+20,y+20,[&](int i,F X,F Y){F d=hypotf(X-x,Y-y);if(d>11&&d<16.5f){F u=(d-13.75f)/2.75f;put(i,6+sqrtf(max(0.f,1-u*u))*4,METAL);}});
   for(int v=-1;v<=1;v+=2){auto w=swirl(x,y+v*38,11,s*v>0?3.14f:0,s*v>0?1:-1,1.25f,3,{});for(auto&p:w)p.x=x+(p.x-x);tube(w,4.4f,METAL,1.2f);ball(x,y+v*20.5f,2.6f,5,METAL);}}
 // 5) 四隅の瑞雲（絵の上に少し乗り出す）
 auto corner=[&](F ox,F oy,F sx,F sy,F k){auto X=[&](F u,F v){return P{ox+sx*u*k,oy+sy*v*k,0};};for(int m=0;m<2;m++){auto G=[&](F u,F v,F r){P p=m?X(v,u):X(u,v);p.r=r*k;return p;};
   vector<P> v={G(92,1.5f,.8f),G(74,2,2.0f),G(54,2.5f,3.2f)};F cx=36,cy=17,R0=14.5f;int NN=46;for(int i=0;i<=NN;i++){F t=i/(F)NN,an=-1.5708f-t*1.35f*6.2832f,r=R0*powf(.17f,t);v.push_back(G(cx+r*cosf(an),cy+r*sinf(an),3.7f*(1-.5f*t)));}tube(v,7.5f,METAL,1.25f);
   if(R>=1||hero){vector<P> w={G(66,4,1.2f),G(62,12,2.2f)};for(int i=0;i<=30;i++){F t=i/30.f,an=-1.9f-t*1.1f*6.2832f+3.14f*0,r=7.5f*powf(.2f,t);w.push_back(G(60+r*cosf(an+1.2f),17+r*sinf(an+1.2f),2.3f*(1-.5f*t)));}tube(w,6.6f,METAL,1.2f);}}
  P b=X(12,12);ball(b.x,b.y,(R>=2||hero?8.2f:6.2f)*k,8,(R>=2||hero)?GEM:METAL,1.05f);if(R>=2||hero)each(b.x-14*k,b.y-14*k,b.x+14*k,b.y+14*k,[&](int i,F x,F y){F d=hypotf(x-b.x,y-b.y)/k;if(d>8.0f&&d<12){F u=(d-10)/2;put(i,8+sqrtf(max(0.f,1-u*u))*3.4f,METAL);}});};
 bool sr=R==3;F ck=sr?1.42f:hero?1.0f:(R>=2?.86f:.7f);corner(AX1+4,AY0-4,-1,1,sr?1.75f:R>=2?1.35f:1.15f);if(hero)corner(AX0-4,AY0-4,1,1,sr?1.5f:R>=2?1.15f:1.f);corner(AX0-4,AY1+2,1,-1,sr?1.25f:ck*.92f);corner(AX1+4,AY1+2,-1,-1,sr?1.25f:ck*.92f);corner(AX0-4,CH-AX0+4,1,-1,.42f);corner(AX1+4,CH-AX0+4,-1,-1,.42f);
 // 5b) SRだけの盛り：頂の宝冠、左右の飾り、名前の板の翼、縁の色石
 if(sr){auto jewel=[&](F x,F y,F r,F t){ball(x,y,r,9,GEM,1.05f,t);each(x-r-5,y-r-5,x+r+5,y+r+5,[&](int i,F X,F Y){F d=hypotf(X-x,Y-y)-r;if(d>-.4f&&d<4){F u=(d-1.8f)/2.2f;put(i,9+sqrtf(max(0.f,1-u*u))*3.6f,METAL);}});};
  auto cut=[&](F x,F y,F rx,F ry,F t){each(x-rx-6,y-ry-6,x+rx+6,y+ry+6,[&](int i,F X,F Y){F u=fabsf(X-x)/rx,v=fabsf(Y-y)/ry,d=(u+v-1)*min(rx,ry)*.8f;if(d<0)put(i,10+min(5.f,-d*.75f)+(u<v*.5f?.5f:0),GEM,t);else if(d<4.2f){F q=(d-2.1f)/2.1f;put(i,9+sqrtf(max(0.f,1-q*q))*3.8f,METAL);}});};
  // 羽根：根元から弧を描いて先細り
  auto wing=[&](F x,F y,F dx,F dy,F len,int nf,F spread){for(int n=0;n<nf;n++){F q=n/(F)max(1,nf-1),L=len*(1-.17f*n),an=atan2f(dy,dx)+spread*(q);vector<P> v;for(int i=0;i<=18;i++){F t=i/18.f,b=an-spread*.55f*t*(1-.3f*q);v.push_back({x+cosf(b)*L*t,y+sinf(b)*L*t,(4.6f-1.0f*q)*sinf(3.1416f*(.16f+.84f*t))+.5f});}tube(v,8.2f+.5f*n,n&1?METAL2:METAL,1.2f);}};
  F cx=CW/2;
  wing(cx+12,24,1,-.06f,118,4,.62f);wing(cx-12,24,-1,-.06f,118,4,-.62f);cut(cx,34,17,27,.93f);jewel(cx-31,30,6.5f,.55f);jewel(cx+31,30,6.5f,.55f);
  for(int k=-1;k<=1;k+=2){F x=k<0?13:CW-13;for(int v=-1;v<=1;v+=2){auto w=swirl(x-k*17,300+v*52,13,k<0?3.14f:0,(F)(v*k),1.2f,3.6f,{{x,300+v*14.f,2.4f},{x-k*2,300+v*30.f,3.6f}});tube(w,8.4f,METAL,1.25f);wing(x-k*2,300+v*10,-k*.5f,v,66,2,k*v*.5f);}cut(x-k*4,300,11,21,k<0?.60f:.60f);
   F px=k<0?22:CW-22;cut(px,648,13,24,k<0?.93f:.93f);wing(px,620,-k*.35f,-1,58,3,-k*.6f);
   for(F y:{140.f,205.f,395.f,470.f,700.f,742.f})if(y!=700.f||1)ball(k<0?9.f:CW-9.f,y,4.6f,8,GEM,1.f,fmodf(.05f+y*.0017f,1.f)+.001f);}
  wing(cx+10,872,1,.0f,92,3,-.42f);wing(cx-10,872,-1,.0f,92,3,.42f);cut(cx,870,20,11,.60f);
 }
 // 6) 左上：コストの宝石（主神はコストがないので付けない）
 if(hero){F x0=50,y0=50,r0=sr?48:43;if(R>=2)each(0,0,150,150,[&](int i,F x,F y){F d=hypotf(x-x0,y-y0),an=atan2f(y-y0,x-x0),n=sr?16:12,w=fabsf(fmodf(an/6.2832f*n+n*2,1.f)-.5f)*2;bool big=((int)floorf(an/6.2832f*n+n*2))&1;F lim=r0+(sr?(big?20:12):8)*(1-w);if(d<lim&&d>r0-3)put(i,8.5f+(1-w)*3.4f,big?METAL:METAL2);});
  each(0,0,120,120,[&](int i,F x,F y){F d=r0-hypotf(x-x0,y-y0);if(d<0)return;if(d<5.6f){F u=(d-2.8f)/2.8f;setp(i,12+sqrtf(max(0.f,1-u*u))*5.4f,METAL);}else if(d<7.4f)setp(i,11.4f,METAL2);else setp(i,11.0f+ss(0,20,d-7.4f)*2.4f,ENAMEL,d);});}
 if(!hero){F x0=50,y0=50;each(0,0,130,130,[&](int i,F x,F y){F d=(fabsf(x-x0)+fabsf(y-y0)-52)*.7071f;if(d>0)return;d=-d;if(d<5.6f){F u=(d-2.8f)/2.8f;setp(i,11+sqrtf(max(0.f,1-u*u))*5.4f,METAL);}
   else if(d<7.0f)setp(i,10.4f,METAL2);else{F t=cl((d-7)/15);setp(i,10.f+sqrtf(max(0.f,1-(1-t)*(1-t)))*7,SAPH,d-7);}});}
 // 6b) 右上：レア度の章（全カード同じ場所・同じ形。レア度が上がるほど大きく豪華に）
 {F x0=CW-50,y0=50,r0=R==3?47:R==2?41:38;if(R>=2)each(x0-90,y0-90,CW,y0+90,[&](int i,F x,F y){F d=hypotf(x-x0,y-y0),an=atan2f(y-y0,x-x0),n=R==3?16:12,w=fabsf(fmodf(an/6.2832f*n+n*2,1.f)-.5f)*2;bool big=((int)floorf(an/6.2832f*n+n*2))&1;F lim=r0+(R==3?(big?22:13):8)*(1-w);if(d<lim&&d>r0-3)put(i,8.5f+(1-w)*3.4f,big?METAL:METAL2);});
  each(x0-70,y0-70,CW,y0+70,[&](int i,F x,F y){F d=r0-hypotf(x-x0,y-y0);if(d<0)return;if(d<5.6f){F u=(d-2.8f)/2.8f;setp(i,12+sqrtf(max(0.f,1-u*u))*5.4f,METAL);if(R>=1){F an=atan2f(y-y0,x-x0)*24/3.14159f;h[i]+=1.1f*fabsf(sinf(an*1.5708f));}}
    else if(d<7.4f)setp(i,11.4f,METAL2);else setp(i,11.0f+ss(0,20,d-7.4f)*2.4f,ENAMEL,d);});}
 // 7) 文字：板から盛り上げて角を落とす
 {Img m(N);for(int i=0;i<N;i++)m[i]=max(txt[i],rk[i])/255.f;Img d=dist(m);for(int i=0;i<N;i++)if(m[i]>.5f){F t=cl(d[i]/S/3.2f);h[i]=(rk[i]>127?13.2f:10.0f)+3.6f*(1-(1-t)*(1-t));mat[i]=TEXT;}
  // なめらかな縁のため、境目だけ高さをならす
 }
 Img hb=h;blur(hb,.32f);for(int i=0;i<N;i++)h[i]=hb[i];
 Img ao1=h,ao2=h;blur(ao1,2.2f);blur(ao2,8);
 // ---- 光を当てる ----
 V L=norm(V(-.48f,-.66f,.62f)),Vw(0,0,1),Hf=norm(L+Vw);
 V Mc[4]={V(.62f,.56f,.52f),V(1.08f,1.13f,1.2f),V(1.62f,1.13f,.42f),V(1.78f,1.14f,.36f)},M2[4]={V(.30f,.27f,.26f),V(.70f,.76f,.86f),V(1.28f,.80f,.25f),V(1.05f,.80f,.95f)};
 V EN[6]={V(.50f,.045f,.03f),V(.02f,.17f,.42f),V(.21f,.10f,.44f),V(.30f,.05f,.33f),V(.035f,.27f,.12f),V(.12f,.13f,.17f)},GM[6]={V(1,.16f,.05f),V(.08f,.6f,1),V(.62f,.35f,1),V(.9f,.2f,.85f),V(.15f,.9f,.4f),V(.85f,.88f,.95f)};
 V mc=Mc[R],m2=M2[R],en=EN[q.color],gm=GM[q.color];vector<unsigned char> out(N*3);F rough=R==0?.55f:R==1?.22f:.26f;
 #pragma omp parallel for
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){int i=y*W+x;F X=(x+.5f)/S,Y=(y+.5f)/S;int xa=max(0,x-1),xb=min(W-1,x+1),ya=max(0,y-1),yb=min(H-1,y+1);
  F gx=(h[y*W+xb]-h[y*W+xa])*S/(xb-xa),gy=(h[yb*W+x]-h[ya*W+x])*S/(yb-ya);int m=mat[i];
  if(m==METAL||m==METAL2){gx+=(noise(X*2.6f,Y*2.6f)-.5f)*(R==0?.32f:.10f);gy+=(noise(X*2.6f+50,Y*2.6f)-.5f)*(R==0?.32f:.10f);}
  V n=norm(V(-gx,-gy,1.15f));V r=n*(2*n.z)+V(0,0,-1);F ndl=cl(dot(n,L)),sp=cl(dot(n,Hf));
  // 影：光の方へたどって、もっと高いものがあれば暗くする
  F sh=1;if(m!=TEXT||1){F lx=L.x/L.z,ly=L.y/L.z;for(int k=1;k<=22;k++){F t=k*.95f;int sx=x+(int)(lx*t*S*1.0f),sy=y+(int)(ly*t*S*1.0f);if(sx<0||sy<0||sx>=W||sy>=H)break;F o=h[sy*W+sx]-(h[i]+t*1.0f);if(o>0)sh=min(sh,1-cl(o*.55f)*(1-.5f*t/21));}}
  F occ=cl(1-(ao1[i]-h[i])*.16f,.35f,1.12f)*cl(1-(ao2[i]-h[i])*.055f,.5f,1.08f);
  V col;
  switch(m){
  case ART:{V c(art[i*3]/255.f,art[i*3+1]/255.f,art[i*3+2]/255.f);F k=mixf(.34f,1,sh)*cl(1-(ao2[i]-h[i])*.045f,.62f,1);col=c*k;
    if(R==3){F d=-box(X,Y,acx,acy,ahx,ahy,10),g=expf(-max(d,0.f)/20)*.55f;F ph=.5f+.5f*cosf(X*.016f+Y*.012f),p2=.5f+.5f*cosf(X*.011f-Y*.017f+2);V rb=mix(V(1,.70f,.22f),mix(V(1,.28f,.72f),V(.30f,.55f,1),p2),ph);col=col+V(1-col.x,1-col.y,1-col.z)*(rb*1.05f)*g;
     F cs=34;int ix=floorf(X/cs),iy=floorf(Y/cs);for(int jj=-1;jj<=1;jj++)for(int ii=-1;ii<=1;ii++){int a1=ix+ii,b1=iy+jj;F px=(a1+.2f+.6f*rnd(a1,b1))*cs,py=(b1+.2f+.6f*rnd(a1+77,b1))*cs,dd=-box(px,py,acx,acy,ahx,ahy,10);if(dd<2||rnd(a1,b1+99)<ss(6,74,dd)*1.0f+.12f)continue;F sz=5+11*powf(rnd(a1+5,b1+31),2),u=fabsf(X-px)/sz,v=fabsf(Y-py)/sz;if(u>1||v>1)continue;F st=powf(cl(1-u),2)*expf(-v*v*160)+powf(cl(1-v),2)*expf(-u*u*160)+.9f*expf(-(u*u+v*v)*70);col=col+(V(1,.96f,.85f)*.7f+hsv(rnd(a1+9,b1))*.35f)*cl(st);}}
    int q3=i*3;out[q3]=cl(col.x)*255+.5f;out[q3+1]=cl(col.y)*255+.5f;out[q3+2]=cl(col.z)*255+.5f;continue;}
  case METAL:case METAL2:case TEXT:{V b=m==METAL?mc:m==METAL2?m2:V(1.0f,.80f,.42f);F rg=m==METAL2?rough+.25f:rough;if(m==TEXT){rg=.2f;b=R==1?V(.95f,.95f,.93f):R==0?V(.93f,.80f,.58f):V(1,.82f,.42f);}
    if(R==3&&m!=TEXT){F t=X*.0031f+Y*.0023f+n.x*.42f+n.y*.36f+.1f*noise(X*.02f,Y*.02f);V ir=hsv(t*1.25f);ir=V(ir.x*ir.x,ir.y*ir.y*.85f,ir.z*ir.z)*1.45f+V(.16f,.12f,.20f);b=mix(b,m==METAL?b*ir*1.35f:ir*1.25f,m==METAL?.13f:.92f);}
    if(R==0&&m!=TEXT){F p=fbm(X*.06f,Y*.06f);b=mix(b,V(.46f,.30f,.17f),ss(.45f,.75f,p)*.55f);}
    V e=env(V(r.x+(X-295)*.0011f,r.y+(Y-440)*.00075f,r.z),rg);F band=.72f+.56f*powf(.5f+.5f*cosf((X*.8f+Y*.62f)*.0165f-1.1f),2.f);e=e*band;F fr=powf(1-cl(n.z),4)*.35f;col=b*(e*.86f+V(.10f,.10f,.11f)+V(1,.97f,.9f)*(ndl*.42f*sh))+V(1,.96f,.88f)*(powf(sp,R==0?26:70)*(R==0?.35f:1.15f)*sh*(m==METAL2?.3f:1))+V(1,1,1)*fr*.2f;
    if(m==TEXT)col=col*.82f+b*.34f;col=col*mixf(.55f,1,sh)*occ;break;}
  case ENAMEL:{ // 漆・七宝：下に青海波、上につやのある層
    F cs=13;F v=Y/(cs*.5f);int row=floorf(v);F best=9;for(int k=0;k<3;k++){int rr=row+k;F cx=(rr&1)?cs*.5f:0,cyy=rr*cs*.5f+cs*.5f;F dx=X-cx-roundf((X-cx)/cs)*cs,d=hypotf(dx,Y-cyy-cs*.1f);if(d<cs*.62f){best=d;break;}}
    F wv=.5f+.5f*cosf(best*1.55f);F dep=ss(0,24,tone[i]);V b=en*(.75f+.55f*wv)*(1.25f-.45f*dep);if(R>=2)b=b+V(1,.72f,.3f)*(.05f*ss(.8f,1,wv));if(R==3&&X>CW-100&&Y<100){F t=atan2f(Y-50,X-(CW-50))/6.2832f+.12f*wv;V p=hsv(t+.1f);b=V(p.x*p.x,p.y*p.y*.8f,p.z*p.z)*.75f+V(.10f,.03f,.14f);}else if(R==3){b=mix(b,hsv(X*.004f+Y*.006f+wv*.1f)*.30f+b*.5f,.45f);}
    V n2=norm(V(-gx*1.0f,-gy*1.0f,1.3f));V rr=n2*(2*n2.z)+V(0,0,-1);F gl=ss(-3,3,628+(X-295)*.05f-Y)*.10f;col=b*(.42f+ndl*.9f*mixf(.5f,1,sh))+env(rr,.12f)*.045f+V(1,1,1)*(gl*.55f*ss(6,14,tone[i]))+V(1,1,1)*(powf(sp,90)*.5f*sh);col=col*mixf(.45f,1,sh)*occ;break;}
  case SLAB:{if(tone[i]<0){col=V(0,0,0);break;}F t=fbm(X*.035f,Y*.035f),g=fabsf(fbm(X*.02f+9,Y*.03f)-.5f);V b=mix(V(.055f,.055f,.075f),en*.32f+V(.03f,.03f,.04f),.35f+.5f*t);b=b+V(.6f,.5f,.35f)*(.10f*ss(.02f,.0f,g));gx+=(noise(X*.9f,Y*.9f)-.5f)*.5f;gy+=(noise(X*.9f+31,Y*.9f)-.5f)*.5f;V n2=norm(V(-gx,-gy,1.2f));F nd=cl(dot(n2,L)),s2=cl(dot(n2,Hf));col=b*(.45f+1.35f*nd*mixf(.35f,1,sh))+V(.8f,.85f,1)*(powf(s2,30)*.10f*sh);col=col*mixf(.55f,1,sh)*occ;break;}
  case WELL:{V b=mix(V(.035f,.038f,.055f),en*.10f,.5f);F in=1-ss(0,9,tone[i])*.0f;col=b*(.75f+.55f*ss(740,860,Y))*in;col=col*mixf(.35f,1,sh)*cl(occ,.3f,1);break;}
  case STEEL:{V b(.30f,.34f,.42f);F an=atan2f(Y-810,X-65);F br=.5f+.5f*cosf(an*4+.9f);V e=env(r,.38f);col=b*(e*.6f+V(1,1,1)*(.10f+.35f*ndl*sh)+V(1,1,1)*(br*.16f))+V(1,1,1)*(powf(sp,50)*.5f*sh);col=col*mixf(.5f,1,sh)*occ;break;}
  case RUBY:{F t=cl(tone[i]/20);V deep(.42f,.0f,.03f),hot(1,.10f,.13f);F tr=cl(.5f+.5f*dot(n,norm(V(.5f,.7f,.5f))));col=mix(deep,hot,tr*.55f+.25f*t)*(.65f+.45f*ndl)+V(1,.35f,.3f)*(powf(tr,6)*.35f);col=col+env(r,.10f)*.16f+V(1,1,1)*(powf(sp,140)*1.0f);col=col*mixf(.7f,1,sh)*cl(occ,.6f,1);break;}
  case SAPH:{F t=cl(tone[i]/22);V deep(.01f,.05f,.26f),hot(.10f,.42f,1.f);F tr=cl(.5f+.5f*dot(n,norm(V(.5f,.7f,.5f))));col=mix(deep,hot,tr*.50f+.10f*t)*(.6f+.4f*ndl)+V(.25f,.6f,1)*(powf(tr,6)*.30f);col=col+env(r,.10f)*.12f+V(1,1,1)*(powf(sp,140)*.9f);col=col*mixf(.7f,1,sh)*cl(occ,.6f,1);break;}
  case GEM:{V gm2=tone[i]>0&&tone[i]<1?hsv(tone[i])*.95f+V(.05f,.05f,.05f):gm;F tr=cl(.5f+.5f*dot(n,norm(V(.5f,.7f,.4f))));col=gm2*(.16f+1.05f*powf(tr,2.0f))+env(r,.08f)*.22f+V(1,1,1)*(powf(sp,120)*1.3f);col=col*cl(occ,.6f,1);break;}
  }
  // 明るい所をなだらかに抑える
  auto tm=[](F v){v=max(v,0.f);v=v*(1+v*.10f)/(1+v*.42f);return powf(cl(v*1.12f),1/1.18f);};out[i*3]=tm(col.x)*255+.5f;out[i*3+1]=tm(col.y)*255+.5f;out[i*3+2]=tm(col.z)*255+.5f;}
 // 角の外は透明用に別出し（1面）
 vector<unsigned char> al(N);for(int y=0;y<H;y++)for(int x=0;x<W;x++){F d=-box((x+.5f)/S,(y+.5f)/S,CW/2,CH/2,CW/2-1,CH/2-1,20);al[y*W+x]=cl(d*S*.5f+.5f)*255;}
 f=fopen(a[2],"wb");fwrite(out.data(),1,N*3,f);fwrite(al.data(),1,N,f);fclose(f);return 0;}
