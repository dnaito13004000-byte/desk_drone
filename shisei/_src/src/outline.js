// AIのマスクから、人の輪郭線をなめらかに取り出す
export function boxMean(src,W,H,r){
 const tmp=new Float32Array(W*H),out=new Float32Array(W*H);
 for(let y=0;y<H;y++){let acc=0;const o=y*W;for(let x=-r;x<=r;x++)acc+=src[o+Math.min(W-1,Math.max(0,x))];
  for(let x=0;x<W;x++){tmp[o+x]=acc;acc+=src[o+Math.min(W-1,x+r+1)]-src[o+Math.max(0,x-r)]}}
 const n=(2*r+1)*(2*r+1);
 for(let x=0;x<W;x++){let acc=0;for(let y=-r;y<=r;y++)acc+=tmp[Math.min(H-1,Math.max(0,y))*W+x];
  for(let y=0;y<H;y++){out[y*W+x]=acc/n;acc+=tmp[Math.min(H-1,y+r+1)*W+x]-tmp[Math.max(0,y-r)*W+x]}}
 return out;
}
export function guided(I,p,W,H,r,eps){
 const N=W*H,II=new Float32Array(N),Ip=new Float32Array(N);
 for(let i=0;i<N;i++){II[i]=I[i]*I[i];Ip[i]=I[i]*p[i]}
 const mI=boxMean(I,W,H,r),mp=boxMean(p,W,H,r),mII=boxMean(II,W,H,r),mIp=boxMean(Ip,W,H,r),a=new Float32Array(N),b=new Float32Array(N);
 for(let i=0;i<N;i++){const v=mII[i]-mI[i]*mI[i],c=mIp[i]-mI[i]*mp[i];a[i]=c/(v+eps);b[i]=mp[i]-a[i]*mI[i]}
 const ma=boxMean(a,W,H,r),mb=boxMean(b,W,H,r),q=new Float32Array(N);
 for(let i=0;i<N;i++)q[i]=ma[i]*I[i]+mb[i];
 return q;
}
// 値の格子から輪郭のループを作る（補間つきマーチングスクエア＋なめらか化）
export function contourLoops(f,W,H,t){
 const G=(x,y)=>x<0||y<0||x>=W||y>=H?0:f[y*W+x],key=(x,y,v)=>((y+1)*(W+2)+(x+1))*2+v,pt=new Map(),adj=new Map();
 const link=(a,b)=>{(adj.get(a)||adj.set(a,[]).get(a)).push(b);(adj.get(b)||adj.set(b,[]).get(b)).push(a)};
 for(let y=-1;y<H;y++)for(let x=-1;x<W;x++){
  const tl=G(x,y),tr=G(x+1,y),br=G(x+1,y+1),bl=G(x,y+1),k=(tl>t)*8+(tr>t)*4+(br>t)*2+(bl>t);
  if(!k||k===15)continue;
  const T=key(x,y,0),B=key(x,y+1,0),L=key(x,y,1),R=key(x+1,y,1);
  if(!pt.has(T))pt.set(T,[x+(t-tl)/(tr-tl||1e-6),y]);if(!pt.has(B))pt.set(B,[x+(t-bl)/(br-bl||1e-6),y+1]);
  if(!pt.has(L))pt.set(L,[x,y+(t-tl)/(bl-tl||1e-6)]);if(!pt.has(R))pt.set(R,[x+1,y+(t-tr)/(br-tr||1e-6)]);
  const tb={1:[[L,B]],2:[[B,R]],3:[[L,R]],4:[[T,R]],5:[[T,R],[L,B]],6:[[T,B]],7:[[T,L]],8:[[T,L]],9:[[T,B]],10:[[T,L],[B,R]],11:[[T,R]],12:[[L,R]],13:[[B,R]],14:[[L,B]]};
  for(const [a,b] of tb[k])link(a,b);
 }
 const seen=new Set(),loops=[];
 for(const start of adj.keys()){
  if(seen.has(start))continue;const loop=[];let prev=null,cur=start;
  while(cur!=null&&!seen.has(cur)){seen.add(cur);loop.push(pt.get(cur));const nb=adj.get(cur);const nx=nb.find(n=>n!==prev&&!seen.has(n));prev=cur;cur=nx}
  if(loop.length>8)loops.push(loop);
 }
 return loops;
}
export function chaikin(l,it){for(let k=0;k<it;k++){const o=[];for(let i=0;i<l.length;i++){const a=l[i],b=l[(i+1)%l.length];o.push([.75*a[0]+.25*b[0],.75*a[1]+.25*b[1]],[.25*a[0]+.75*b[0],.25*a[1]+.75*b[1]])}l=o}return l}

// 撮影ガイドの人型（600×900の座標）
export const GUIDE_PTS={front:[[299,111],[273,126],[264,155],[268,186],[272,215],[247,232],[220,246],[197,268],[185,296],[178,326],[173,357],[168,388],[165,420],[164,452],[162,485],[161,517],[170,546],[183,521],[177,494],[183,463],[192,434],[199,404],[203,373],[210,342],[226,323],[235,352],[243,382],[244,414],[238,444],[233,475],[228,506],[224,537],[222,569],[224,601],[228,632],[231,664],[226,695],[225,727],[228,759],[232,791],[236,822],[238,854],[235,885],[263,881],[261,850],[261,818],[267,787],[272,756],[273,724],[272,691],[276,660],[282,629],[288,598],[286,566],[281,535],[301,515],[318,537],[313,568],[313,600],[318,631],[324,662],[328,693],[327,725],[328,758],[333,789],[339,819],[339,851],[338,883],[366,884],[363,853],[364,820],[368,789],[373,758],[376,726],[374,694],[370,662],[372,630],[376,599],[378,567],[376,535],[371,504],[367,473],[362,442],[356,411],[358,380],[365,350],[374,321],[390,341],[396,372],[401,403],[408,433],[417,462],[423,493],[417,521],[431,545],[439,516],[438,483],[436,450],[435,418],[432,386],[427,355],[422,324],[415,294],[402,266],[379,245],[351,231],[327,214],[332,184],[334,154],[326,124]],side:[[328,111],[308,116],[292,129],[286,147],[289,167],[299,185],[301,205],[296,224],[287,242],[278,260],[273,279],[271,300],[273,321],[276,341],[279,361],[282,382],[284,402],[283,423],[280,443],[279,464],[282,484],[288,503],[291,523],[289,544],[285,564],[283,585],[284,606],[286,627],[285,648],[281,668],[274,687],[270,707],[269,728],[270,748],[273,769],[276,789],[279,809],[282,829],[283,850],[279,870],[286,887],[307,887],[328,888],[349,888],[351,874],[334,864],[319,850],[313,831],[313,809],[314,788],[316,767],[317,747],[319,726],[321,705],[324,685],[331,666],[338,647],[342,628],[348,609],[351,589],[352,568],[352,547],[352,525],[350,505],[351,486],[357,467],[361,447],[360,425],[360,404],[360,383],[362,362],[362,341],[361,320],[356,300],[351,281],[345,262],[342,241],[348,222],[361,206],[372,189],[374,169],[369,149],[359,132],[347,116]]};
