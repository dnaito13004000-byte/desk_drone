// お渡し用のレポート（A4・画像）。画像保存・共有・印刷
import {$,$$,esc,ic,fmtD,sheet,toast,cfg} from './util.js';
import {I,ORDER,lev,concerns,minor,tilt,num,say,val,moItems,diff} from './measure.js';
import {AGE,LV,typeName,typeText,advice,EX,exercises,menus,gait} from './texts.js';
import {drawShot,COL} from './draw.js';
import {pname,nextDate,changes} from './result.js';
import {person,recsOf} from './db.js';
const W=1240,H=1754,M=72,FJ='"Zen Kaku Gothic New","Hiragino Sans",sans-serif',FN='"Barlow Semi Condensed","Zen Kaku Gothic New",sans-serif',LC=['#1E9E68','#E89200','#E0483F'];
function kit(c){const x=c.getContext('2d');return {x,
 F(w,s,n){x.font=`${w} ${s}px ${n?FN:FJ}`},
 t(s,X,Y,c='#16243D',a='left'){x.fillStyle=c;x.textAlign=a;x.fillText(s,X,Y);x.textAlign='left'},
 // 文字の折り返し（、。などが行の頭に来ないようにする）
 wrap(s,X,Y,w,lh,max=9,c='#3A4A63'){const L=[];let l='';for(const ch of String(s)){if(ch==='\n'){L.push(l);l='';continue}if(x.measureText(l+ch).width>w&&!'、。）」ー'.includes(ch)){L.push(l);l=ch}else l+=ch}if(l)L.push(l);if(L.length>max){L.length=max;L[max-1]=L[max-1].slice(0,-1)+'…'}L.forEach((q,i)=>this.t(q,X,Y+i*lh,c));return Y+L.length*lh},
 box(X,Y,w,h,c,r=0){x.fillStyle=c;x.beginPath();x.roundRect?x.roundRect(X,Y,w,h,r):x.rect(X,Y,w,h);x.fill()},
 lv(l,X,Y){const q=l==='m'?'軽いずれ':l==='e'?'推定':LV[l];this.F(700,20);const w=x.measureText(q).width+22;this.box(X,Y-22,w,30,l==='m'||l==='e'?'#5A6B84':LC[l],4);this.t(q,X+11,Y,'#fff');return w}
}}
const shop=()=>cfg.get('shop','')||'';
async function fonts(){try{await Promise.all([document.fonts.load(`700 30px ${FJ}`,'姿勢'),document.fonts.load(`500 30px ${FJ}`,'姿勢'),document.fonts.load(`600 60px ${FN}`,'0123')])}catch(e){}}
function head(k,r,title){k.box(0,0,W,H,'#fff');k.box(0,0,W,150,'#16243D');k.F(700,40);k.t(title,M,72,'#fff');k.F(500,22);k.t([shop(),fmtD(r.date)].filter(Boolean).join('　'),M,112,'#B9CBE0');k.F(700,38);const p=person(r.pid);k.t(pname(r)+(r.demo?'':' 様'),W-M,72,'#fff','right');k.F(500,22);k.t([AGE[r.age],r.height&&r.height+'cm',p&&p.sport].filter(Boolean).join('　'),W-M,112,'#B9CBE0','right')}
function foot(k){k.F(500,17);k.t('この結果は姿勢の傾向を見るためのもので、病気やけがの診断ではありません。痛みやしびれがあるときは、医療機関に相談してください。',M,H-34,'#6A7A92')}
/* 1回分 */
export async function drawReport(r,im,{sil}){
 await fonts();const c=document.createElement('canvas');c.width=W;c.height=H;const k=kit(c),x=k.x;head(k,r,'姿勢レポート');
 const sh=640,sw=400;for(const [i,v] of ['front','side'].entries()){x.save();x.translate(M+i*(sw+12),182);drawShot(x,sw,sh,v,r[v],im[v],{m:r.m,sil,u:2});x.restore();k.F(700,20);k.box(M+i*(sw+12),182+sh-38,v==='front'?68:46,38,'#16243D');k.t(v==='front'?'正面':'横',M+i*(sw+12)+13,182+sh-12,'#fff')}
 const X=M+2*(sw+12)+22,rw=W-M-X;k.F(600,150,1);k.t(String(r.score),X-6,306);const nw=x.measureText(String(r.score)).width;k.F(700,30);k.t('点',X+nw+2,306);
 const p=recsOf(r.pid).find(q=>q.t<r.t&&q.av===r.av);if(p&&!r.demo){k.F(700,22);const d=r.score-p.score;k.t(Math.abs(d)<=1?'前回とほぼ同じ':d>0?`前回より＋${d}`:`前回より−${-d}`,X,346,d>1?LC[0]:'#5A6B84')}
 k.F(700,30);let y=k.wrap(typeName(r.type,r.age),X,398,rw,42,3,'#16243D');k.F(500,21);y=k.wrap(typeText(r.type),X,y+6,rw,34,5);
 k.F(700,21);k.t('次の測定の目安',X,Math.max(y+34,720),'#5A6B84');k.F(700,34);k.t(nextDate(r)+' ごろ',X,Math.max(y+34,720)+44);
 y=880;k.F(700,30);k.t('気になるところ',M,y);k.box(M,y+16,W-2*M,2,'#16243D');y+=62;const c0=concerns(r.m),cs=[...c0,...tilt(r.m),...minor(r.m,Math.min(2,3-c0.length))].slice(0,3);
 if(!cs.length){k.F(500,24);k.t('大きなずれは見られません。今のバランスを保っていきましょう。',M,y,'#3A4A63')}
 cs.forEach(o=>{k.box(M,y-26,8,104,o.l==='m'||o.l==='e'?'#A9B8CA':LC[o.l]);k.F(700,28);k.t(say(o.k,o.v),M+30,y);const a=x.measureText(say(o.k,o.v)).width,b=k.lv(o.l,M+30+a+18,y);k.F(600,30,1);if(o.l!=='e')k.t(num(o.k,o.v),M+30+a+18+b+14,y+1,'#16243D');k.F(500,21);k.wrap(advice(o.k,o.v,r.age),M+30,y+40,W-2*M-30,34,2);y+=134});
 const gd=ORDER.filter(q=>I[q].c&&r.m[q]!=null&&!lev(q,r.m[q])&&!cs.some(z=>z.k===q)).map(q=>I[q].n);if(cs.length<3&&gd.length){k.box(M,y-26,8,104,LC[0]);k.F(700,28);k.t('ずれが小さく、良好なところ',M+30,y);k.F(500,21);k.wrap(gd.join('、'),M+30,y+40,W-2*M-30,34,2)}
 y=1352;const cw=(W-2*M-44)/2,mo=moItems(r.mo||{}),ex=exercises(r.m,mo),mn=menus(r.m,cfg.get('menu',{}));
 k.F(700,30);k.t('おうちでできる運動',M,y);k.t(mn.length?'当店のおすすめ':'歩くときの傾向',M+cw+44,y);k.box(M,y+16,cw,2,'#16243D');k.box(M+cw+44,y+16,cw,2,'#16243D');
 k.F(500,24);ex.forEach((e,i)=>k.t('・'+EX[e][0],M,y+60+i*40,'#16243D'));k.F(500,19);k.wrap('やり方はスポーツ庁の動画で見られます（YouTubeで「スポーツ庁 改善エクササイズ」を検索）',M,y+62+ex.length*42+2,cw,28,2,'#5A6B84');
 if(mn.length){k.F(500,24);let q=y+62;mn.slice(0,3).forEach(z=>{q=k.wrap('・'+z.t,M+cw+44,q,cw,36,2,'#16243D')+6})}else{const [a,b]=gait(r.m);k.F(700,24);k.t(a,M+cw+44,y+62);k.F(500,21);k.wrap(b,M+cw+44,y+100,cw,33,4)}
 if(mo.length){y=1612;k.F(700,24);k.t('体の動き',M,y);k.F(500,21);k.wrap(mo.map(o=>`${o.n}：${o.t}`).join('　'),M+130,y,W-2*M-130,32,2)}
 if(r.memo){y=mo.length?1680:1612;k.F(700,24);k.t('メモ',M,y);k.F(500,21);k.wrap(r.memo.replace(/\n/g,'　'),M+130,y,W-2*M-130,32,mo.length?1:2)}
 foot(k);return c;
}
/* 前後の比較 */
export async function drawCompare(a,ia,b,ib,{sil}){
 await fonts();const c=document.createElement('canvas');c.width=W;c.height=H;const k=kit(c),x=k.x;head(k,b,'姿勢の変化');
 const sw=262,sh=600,g=12;let X=M;for(const v of ['front','side']){for(const [r,im,t] of [[a,ia,'前'],[b,ib,'今回']]){x.save();x.translate(X,236);drawShot(x,sw,sh,v,r[v],im[v],{m:r.m,sil,u:1.5,labels:false});x.restore();k.F(700,20);k.t(`${t}　${fmtD(r.date)}`,X,224,'#16243D');X+=sw+g}X+=W-2*M-4*sw-3*g-g+g}
 k.F(600,96,1);k.t(String(a.score),M,960,'#8A99AE');const w1=x.measureText(String(a.score)).width;k.F(700,28);k.t('点　から',M+w1+8,960,'#5A6B84');k.F(600,130,1);k.t(String(b.score),M+w1+150,966);const w2=x.measureText(String(b.score)).width;k.F(700,30);k.t('点',M+w1+156+w2,960);
 const ch=changes(a,b);let y=1050;k.F(700,30);k.t('項目ごとの変化',M,y);k.box(M,y+16,W-2*M,2,'#16243D');y+=62;ch.forEach(o=>{k.F(700,24);k.t(I[o.k].n,M,y);k.F(500,24);k.t(val(o.k,a.m[o.k]),M+400,y,'#5A6B84');k.t('→',M+610,y,'#8A99AE');k.F(700,24);k.t(val(o.k,b.m[o.k]),M+660,y);k.t(o.d===1?'よくなった':o.d===-1?'ずれが大きくなった':'変化なし',W-M,y,o.d===1?LC[0]:o.d===-1?LC[2]:'#5A6B84','right');k.box(M,y+18,W-2*M,1,'#D9E1EA');y+=52});
 k.F(500,19);k.wrap('測定のぶれ（約1.5°・1cm）より小さい差は「変化なし」にしています。立ち位置や服装が違うと、数値が変わることがあります。',M,y+8,W-2*M,30,2,'#5A6B84');foot(k);return c;
}
async function show(title,draw,file){
 let sil=cfg.get('sil',false),url='',blob=null;
 await sheet(`<div class="rp"><h2>${title}</h2><div class="rp-i"><img alt="${title}" hidden><p class="ld">作っています</p></div><div class="seg"><button data-s="0">写真</button><button data-s="1">シルエット</button></div><div class="btns row"><button class="btn pri" data-a="share">${ic('share-2')}送る・保存</button><button class="btn" data-a="print">${ic('printer')}印刷</button></div><button class="btn txt" data-v="">閉じる</button></div>`,{wide:true,onOpen:w=>{
  const mk=async()=>{$$('[data-s]',w).forEach(b=>b.setAttribute('aria-pressed',String(!!+b.dataset.s===sil)));const c=await draw({sil});blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(blob);const i=$('.rp-i img',w);i.src=url;i.hidden=false;$('.ld',w)?.remove()};mk();
  w.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.s!=null){sil=!!+b.dataset.s;mk()}
   if(b.dataset.a==='share'&&blob){const f=new File([blob],file,{type:'image/jpeg'});if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title});return}catch(x){if(x.name==='AbortError')return}}const a=document.createElement('a');a.href=url;a.download=file;a.click();toast('画像を保存しました')}
   if(b.dataset.a==='print'&&blob){const p=$('#print');p.innerHTML=`<img src="${url}" alt="">`;await $('img',p).decode().catch(()=>{});window.print()}})}});
}
const fn=(r,s)=>`${s}_${pname(r).replace(/[\\/:*?"<>|\s]/g,'')}_${r.date}.jpg`;
export const reportSheet=(r,im)=>show('姿勢レポート',o=>drawReport(r,im,o),fn(r,'姿勢レポート'));
export const compareSheet=(a,ia,b,ib)=>show('前後の比較レポート',o=>drawCompare(a,ia,b,ib,o),fn(b,'姿勢の変化'));
