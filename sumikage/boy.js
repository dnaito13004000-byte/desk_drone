'use strict';
/* ===== 主人公の顔と身なり：章ごとの表情、まばたき、似顔絵、立ち絵の色替え ===== */
const BOY={hl:0,bk:2,l:-1,k:'',TP:{},
  /* 0〜3＝不安・こらえる・決意・自信　4〜6＝戦う顔　7＝痛い　8〜11＝目を閉じた顔 */
  ex(H,dt){const l=CINE.lvl();this.bk-=dt;if(this.bk<-.11)this.bk=1.6+Math.random()*3.4;
    if(H.hurtT>0||H.dead)return 7;const hot=G.talk?this.hl:H.form===10||H.hen>0||H.atk||H.gd||H.swT>0||AR.on&&G.mode==='play'&&!!G.boss||!!G.lockUp;
    if(hot)return 4+clamp(l-1,0,2);return this.bk<0?8+l:l},
  /* 立ち絵から、丸い似顔絵を切り出す */
  hud(){const l=CINE.lvl(),k=l+'|'+this.key();if(k===this.k)return;this.k=k;for(const[id,n]of[['f1','h'+l],['f10',CINE.fierce()]])CINE.img(n).then(u=>{if(!u||this.k!==k)return;const im=new Image();im.onload=()=>{const c=$(id),s=im.width*.56;c.width=c.height=192;c.getContext('2d').drawImage(im,im.width*.478-s/2,im.height*.315-s/2,s,s,0,0,192,192)};im.src=u})},
  cut(){CINE.img(CINE.fierce()).then(u=>{if(!u)return;const im=new Image();im.onload=()=>{const c=$('cutA');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0)};im.src=u})},
  key(){const l=RPG.d.lk||{};return(l.h|0)+','+(l.c|0)},
  /* 身なりの色を、立ち絵にもうつす */
  tint(u){return new Promise(ok=>{const im=new Image();im.onerror=()=>ok(u);im.onload=()=>{try{const c=document.createElement('canvas'),w=c.width=im.width,h=c.height=im.height,x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const d=x.getImageData(0,0,w,h),p=d.data,T=U.uCc.value,S=U.uHc.value,L=new Float32Array(256);for(let i=0;i<256;i++)L[i]=Math.pow(i/255,2.2);const ss=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)},g=v=>Math.pow(clamp(v),1/2.2)*255,sr=[L[S.x*255|0],L[S.y*255|0],L[S.z*255|0]],ch=T.x!==1||T.y!==1||T.z!==1,sh=Math.abs(S.y-.24)>.01||Math.abs(S.x-.70)>.01;
      for(let y=Math.floor(h*.55);y<h;y++)for(let q=y*w*4,e=q+w*4;q<e;q+=4){if(!p[q+3])continue;const r=L[p[q]],a=L[p[q+1]],b=L[p[q+2]],mx=Math.max(a,b);const kc=ch?ss(.30,.42,b/Math.max(r,.01))*ss(.05,.14,r):0,kr=sh?ss(.02,.06,r-mx)*(1-ss(.20,.32,a/Math.max(r,.004)))*ss(h*.80,h*.84,y):0;if(kc>0){p[q]=g(r*(1+(T.x-1)*kc));p[q+1]=g(a*(1+(T.y-1)*kc));p[q+2]=g(b*(1+(T.z-1)*kc))}else if(kr>0){const m=r/.36;p[q]=g(r+(sr[0]*m-r)*kr);p[q+1]=g(a+(sr[1]*m-a)*kr);p[q+2]=g(b+(sr[2]*m-b)*kr)}}
      x.putImageData(d,0,0);ok(c.toDataURL('image/webp',.9))}catch(e){ok(u)}};im.src=u})}};
{const i0=CINE.img;CINE.img=function(n){const p=i0.call(this,n);if(!/^hx?\d$/.test(n))return p;const k=BOY.key();if(k==='0,0')return p;return BOY.TP[n+k]||(BOY.TP[n+k]=p.then(u=>u?BOY.tint(u):u))};
 const h0=CINE.hero;CINE.hero=function(o){const n=h0.call(this,o);BOY.hl=n[1]==='x'?1:0;return n};
 const a0=applyLook;applyLook=function(){const k=BOY.lk;a0();BOY.lk=BOY.key();if(k!=null&&k!==BOY.lk){for(const e of document.querySelectorAll('[data-n]'))delete e.dataset.n;BOY.k=''}};
}
