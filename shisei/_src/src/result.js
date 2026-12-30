// 結果の画面、説明モード、点の修正、前後の比較
import {$,$$,esc,ic,fmtD,md,loadImg,sheet,ask,toast,sg,cfg,wait} from './util.js';
import {I,ORDER,lev,dev,cell,side as sideW,num,say,val,valH,concerns,minor,tilt,diff,nCore,CORE,PTS,moItems,MO,cut,AV} from './measure.js';
import {PHASE,phaseOf} from './gait.js';
import {AGE,LV,typeName,typeText,advice,EX,exercises,menus,gait,signs,WALK,RG,muscles,RISK,SRC,OLD,nextWeeks} from './texts.js';
import {drawShot,drawMotion,fit,ruler,trend,frame,axis} from './draw.js';
import {S,recsOf,person,rec,saveRec,delRec} from './db.js';
import {photos,calc} from './flow.js';
export const lvb=l=>l==='e'?'<span class="lv lm">推定</span>':l==='m'?'<span class="lv lm">軽いずれ</span>':`<span class="lv l${l}">${LV[l]}</span>`;
const W2=r=>({age:r.age,height:r.height});
const cache=new Map();
/* 写真を読み込む（同じ記録は使い回す） */
export async function images(r){const k=r.id+(r.ed||'');if(cache.has(k))return cache.get(k);const p=await photos(r),o={ph:p};for(const v in p)if(p[v])o[v]=await loadImg(p[v]).catch(()=>null);if(cache.size>5)cache.delete(cache.keys().next().value);cache.set(k,o);return o}
export const prevOf=r=>recsOf(r.pid).find(x=>x.t<r.t&&x.av===r.av);
export const pname=r=>r.demo?'サンプル':(person(r.pid)||{}).name||'お名前なし';
const sil=()=>cfg.get('sil',false);
/* 判定に使えなかったこと、注意したいこと */
export function notes(r){
 const n=[];if(r.av!==AV)return n;const N={eye:'目',sh:'肩',hip:'腰',knee:'膝',ank:'足首',ear:'耳'};
 for(const [v,t] of [['front','正面'],['side','横']]){const s=r[v];if(!s)continue;const c=[...new Set(cut(v,s).map(k=>N[k.replace(/[RL]$/,'')]))];if(c.length)n.push(`${t}の写真に${c.join('・')}が写っていないため、測れない項目があります。全身が入るように撮り直すと、すべて測れます。`);if(s.tilt!=null&&s.tilt>=2)n.push(`${t}を撮ったとき、カメラが約${s.tilt.toFixed(1)}°傾いていました。傾きの数値に同じくらいの誤差が出ることがあります。`)}
 const q=r.front&&r.front.rot;if(q&&Math.abs(q.pel)>12&&Math.abs(q.sh)>12&&q.pel*q.sh>0)n.push('正面の写真で、体が少し斜めを向いています。足先をカメラに向けて撮り直すと、より正確に測れます。');
 if(r.un&&r.un.length)n.push(`${r.un.map(k=>I[k].n).join('・')}は、読み取りが安定しなかったため判定していません。体の線が分かる服で撮り直すか、「点を直す」で位置を合わせると判定できます。`);
 return n;
}
const box=(cls,t,h,id)=>`<section class="sec ${cls||''}"${id?` id="${id}"`:''}><h2>${t}</h2>${h}</section>`;
/* 以前の測り方の記録 */
function oldPage(r){
 return `<div class="rs-b"><section class="sec"><p class="old">${ic('info')}<span>この記録は、測り方を新しくする前のものです。耳の位置の読み取りなどを直したため、今の測定値とは比べられません。</span></p><div class="hd"><div><h1>${esc(r.type||'')}</h1><p class="sub">${esc(fmtD(r.date))}</p></div><p class="pt"><b>${esc(r.score??'–')}</b>点</p></div>
 <dl class="olds">${Object.entries(r.m||{}).filter(([k,v])=>OLD[k]&&v!=null).map(([k,v])=>`<div><dt>${OLD[k][0]}</dt><dd>${Math.abs(v).toFixed(1)}${OLD[k][1]}</dd></div>`).join('')}</dl></section>${memoHtml(r)}</div>`;
}
const memoHtml=r=>r.demo?'':`<section class="sec"><h2>メモ</h2><textarea id="memo" rows="3" placeholder="気づいたこと、次回までの約束など">${esc(r.memo||'')}</textarea></section>`;
export function shotsHtml(r){return `<div class="two"><button data-zoom="front" aria-label="正面の写真を拡大"><canvas data-v="front"></canvas><span>正面</span></button><button data-zoom="side" aria-label="横の写真を拡大"><canvas data-v="side"></canvas><span>横</span></button></div>`}
export function paintShots(root,r,im,o={}){for(const cv of $$('canvas[data-v]',root)){const v=cv.dataset.v,f=fit(cv);if(!f)continue;if(r.av===AV&&r[v])drawShot(f.x,f.W,f.H,v,r[v],im[v],{m:r.m,sil:sil(),labels:o.labels!==false});else if(im[v]){const g=im[v],k=Math.min(f.W/g.width,f.H/g.height);f.x.fillStyle='#16243D';f.x.fillRect(0,0,f.W,f.H);f.x.drawImage(g,(f.W-g.width*k)/2,(f.H-g.height*k)/2,g.width*k,g.height*k)}}}
const rowHtml=(k,r,p)=>{const v=r.m[k],l=lev(k,v),o=I[k],pv=p&&p.m[k];return `<details class="it"><summary><span class="it-h"><b>${o.n}</b>${o.est?'<small>推定</small>':o.ref?'<small>参考</small>':l?lvb(l):''}<span class="v">${valH(k,v)}</span></span>${ruler(k,v,pv)}</summary><div class="it-d"><p><b>${esc(say(k,v))}</b></p>${l||o.est?`<p>${esc(advice(k,v,r.age))}</p>`:''}${pv!=null?`<p class="d${diff(k,pv,v)}">前回 ${esc(val(k,pv))} → 今回 ${esc(val(k,v))}（${diff(k,pv,v)===1?'よくなっています':diff(k,pv,v)===-1?'ずれが大きくなっています':'変化なし'}）</p>`:''}<p class="nt">${r.sd&&r.sd[k]!=null?`写真の読み取りのぶれは、約±${Math.max(.1,r.sd[k]).toFixed(1)}${o.u}です。`:''}${SRC[k==='cva'?'cva':o.est?'est':o.rot?'rot':o.ref?'ref':'tmp']}</p></div></details>`};
export async function resultPage(el,r,{go}){
 const old=r.av!==AV,p=old?null:prevOf(r),im=await images(r),nm=pname(r);
 const head=`<header class="stg"><div class="stg-t"><button class="ib" data-back aria-label="戻る">${ic('chevron-left')}</button><p><b>${esc(nm)}</b><span>${esc(fmtD(r.date))}</span></p><button class="ib" data-more aria-label="その他">${ic('ellipsis')}</button></div>${shotsHtml(r)}${old?'':`<div class="seg dk" role="group" aria-label="写真の見せ方"><button data-sil="0">写真</button><button data-sil="1">シルエット</button></div><p class="stg-n"><i></i>頭と骨盤の位置の目安${r.m.tiltS!=null?'。横の骨盤は、推定した前後の傾きに合わせています':'。横の骨盤の点線は、前後の傾きを推定できなかった印です'}</p>`}</header>`;
 if(old){el.innerHTML=`<div class="rs">${head}${oldPage(r)}</div>`;bind(el,r,im,go);return}
 const c0=concerns(r.m),cs=[...c0,...minor(r.m,Math.min(2,3-c0.length)),...tilt(r.m)],nt=notes(r),mo=moItems(r.mo||{}),mk=muscles(r.m),[gn,gd]=gait(r.m),ex=exercises(r.m,mo),mn=menus(r.m,cfg.get('menu',{})),d=p?r.score-p.score:null,n=nCore(r.m),has=Object.keys(r.mo||{});
 const items=v=>ORDER.filter(k=>I[k].v===v&&r.m[k]!=null).map(k=>rowHtml(k,r,p)).join('');
 el.innerHTML=`<div class="rs">${head}<div class="rs-b">
 <nav class="jump" aria-label="結果の見出し"><a data-j="s1" class="on">まとめ</a><a data-j="s2">測定値</a><a data-j="s3">3D</a><a data-j="s4">動き</a><a data-j="s6">歩き方</a><a data-j="s5">ケア</a></nav>
 <section class="sec" id="s1"><div class="hd"><div><h1>${esc(typeName(r.type,r.age))}</h1><p>${esc(typeText(r.type))}</p></div><p class="pt"><b>${r.score}</b>点${d!=null?`<small class="${d>1?'up':d<-1?'dn':''}">${d>1?'前回より＋'+d:d<-1?'前回より−'+-d:'前回とほぼ同じ'}</small>`:''}</p></div>${n<CORE.length?`<p class="nt">写真で測れた${n}項目で採点しています（全${CORE.length}項目）。</p>`:''}${nt.length?`<div class="warn">${nt.map(t=>`<p>${ic('triangle-alert')}<span>${esc(t)}</span></p>`).join('')}</div>`:''}
 ${cs.length?`<ol class="cs">${cs.map(c=>`<li class="l${c.l}"><button data-slide="${c.k}" aria-label="${esc(say(c.k,c.v))}を大きく見る"><canvas data-f="${c.k}"></canvas></button><div><h3>${esc(say(c.k,c.v))}</h3><p class="cv">${lvb(c.l)}${c.l==='e'?'':`<b>${esc(num(c.k,c.v))}</b>`}</p><p>${esc(advice(c.k,c.v,r.age))}</p></div></li>`).join('')}</ol>`:`<p class="allok">${ic('circle-check')}<span><b>気になるずれはありません</b>今のバランスを保てるよう、定期的に確かめていきましょう。</span></p>`}</section>
 ${box('','測定値',`<h3 class="gh">正面</h3>${items('front')||'<p class="nt">測れた項目がありません。</p>'}<h3 class="gh">横</h3>${items('side')||'<p class="nt">測れた項目がありません。</p>'}${r.side&&r.m.lord==null?'<p class="nt nb"><b>骨盤の前後の傾き・腰の反り・背中の丸み</b>は、腰からお尻の形を読み取れなかったため出していません。上着やバッグをはずし、体の線が分かる服で横から撮ってください。</p>':''}<p class="nt">左右は、ご本人から見た左右です。cmは${r.height?'入力した身長':'年代の平均的な身長'}から計算した目安です。${p?'輪の印は前回の位置です。':''}</p>`,'s2')}
 <section class="sec d3" id="s3"><h2>3Dで見る</h2><div class="b3"><div class="b3-c" id="b3"><p class="ld">3Dを準備しています</p></div><div class="b3-b"><div class="seg dk" role="group" aria-label="見る向き"><button data-vw="angle" aria-pressed="true">斜め</button><button data-vw="front">正面</button><button data-vw="side">横</button><button data-vw="back">後ろ</button></div><div class="tg"><button data-gh aria-pressed="true">${ic('eye')}理想の姿勢を重ねる</button><button data-st aria-pressed="false">${ic('zoom-in')}ずれを2倍に強調</button><button data-pl aria-pressed="false">${ic('move-horizontal')}骨盤の向きを見る</button></div><dl class="pvr" hidden>${[['pelvis','左右の高さ'],['pelR','向き（参考）'],['tiltS','前後の傾き（推定）'],['pelvisS','前後の位置']].filter(q=>r.m[q[0]]!=null).map(([k,n])=>`<div><dt>${n}</dt><dd>${valH(k,r.m[k])}</dd></div>`).join('')}<p>矢印が骨盤の正面、黄色い棒が左右の高さです。${r.m.tiltS!=null?'前後の傾きは、輪郭からの推定です。3Dの傾きは分かりやすくした見本で、角度は測っていません。':'前後の傾きは、腰からお尻の形を読み取れなかったため、推定していません。'}</p></dl></div></div>
 ${mk.red.length||mk.yel.length?`<div class="mus">${mk.red.length?`<div><h3><i class="r"></i>かたくなりやすい所</h3><p>${mk.red.map(k=>`<button data-rg="${k}">${RG[k]}</button>`).join('')}</p></div>`:''}${mk.yel.length?`<div><h3><i class="y"></i>力が弱くなりやすい所</h3><p>${mk.yel.map(k=>`<button data-rg="${k}">${RG[k]}</button>`).join('')}</p></div>`:''}</div><p class="nt">姿勢の傾きから見た一般的な傾向です。実際のかたさや筋力を測ったものではありません。</p>`:'<p class="nt">水色の影が理想の姿勢です。大きなずれがないので、色のついた部位はありません。</p>'}</section>
 ${box('','動き',`${mo.length?`<div class="mos">${has.map(k=>`<figure><canvas data-mo="${k}"></canvas><figcaption>${MO[k].n}</figcaption></figure>`).join('')}</div>${mo.map(o=>`<div class="mo"><h3>${o.n}${lvb(o.l)}</h3><p>${esc(o.t)}</p>${o.F==null?`<div class="lrb">${[['左',o.L],['右',o.R]].map(([t,v])=>`<span>${t}</span><span class="bar"><i style="width:${Math.min(100,v/(o.k==='arms'?180:45)*100)}%"></i></span><b>${Math.round(v)}°</b>`).join('')}</div>`:''}<p class="nt">${esc(o.q)}</p></div>`).join('')}`:`<p>体の横倒し・バンザイ・前屈を撮ると、左右の動きの差や体のかたさが分かります。</p>`}${r.demo?'':`<button class="btn" data-addmo>${ic('camera')}${mo.length?'動きを撮り直す':'動きのテストを撮る'}</button>`}
`,'s4')}
 ${walkHtml(gn,gd)}
 ${box('','ケア',`<h3 class="gh">おうちでできる運動</h3><div class="exs">${ex.map(k=>`<a href="https://www.youtube.com/watch?v=${EX[k][1]}" target="_blank" rel="noopener"><span>${ic('play')}</span><b>${EX[k][0]}</b><small>スポーツ庁の動画</small></a>`).join('')}</div><p class="nt">息を止めずにゆっくり行い、痛みが出たらやめてください。${r.age==='kid'?'保護者や指導者と一緒に行いましょう。':r.age==='senior'?'ふらつくときは、壁や椅子につかまって行いましょう。':''}</p>${mn.length?`<h3 class="gh">当店のおすすめ</h3><ul class="mn">${mn.map(q=>`<li><b>${esc(q.t)}</b><small>${esc(q.n)}</small></li>`).join('')}</ul>`:''}<p class="nx">${ic('calendar')}<span>次の測定の目安は <b>${esc(nextDate(r))}</b> ごろです</span></p>`,'s5')}
 ${p?box('','前回との変化',`<div class="cmp-s"><span>${esc(md(p.date))}<b>${p.score}</b></span>${ic('chevron-right')}<span class="on">${esc(md(r.date))}<b>${r.score}</b></span></div><button class="btn" data-cmp="${p.id}">${ic('split')}写真を並べて比べる</button>`):''}
 ${memoHtml(r)}
 <p class="nt fin">この結果は姿勢の傾向を見るためのもので、病気やけがの診断ではありません。痛みやしびれがあるときは、医療機関に相談してください。</p>
 </div><div class="act"><button class="btn pri" data-present>${ic('presentation')}説明する</button><button class="btn" data-report>${ic('file-text')}レポート</button><button class="btn" data-edit>${ic('crosshair')}点を直す</button></div></div>`;
 bind(el,r,im,go);
}
/* 歩き方：理想を先に見せる */
const walkHtml=(gn,gd)=>`<section class="sec gw" id="s6"><h2>歩き方</h2><div class="b3"><div class="gw-m"><div class="seg dk" role="group" aria-label="だれの歩き方を見るか"><button data-gm="ideal" aria-pressed="true">理想</button><button data-gm="now" aria-pressed="false">今の姿勢</button><button data-gm="both" aria-pressed="false">並べる</button></div><div class="seg dk" role="group" aria-label="見る向き"><button data-gv="side" aria-pressed="true">横</button><button data-gv="front" aria-pressed="false">正面</button><button data-gv="back" aria-pressed="false">後ろ</button><button data-gv="top" aria-pressed="false">真上</button></div></div><div class="gw-v"><div class="b3-c gw-c" id="wk"><p class="ld">3Dを準備しています</p></div><div class="gw-b"><button data-wk>${ic('pause')}<span>止める</span></button><button data-sl aria-pressed="false">${ic('timer')}<span>ゆっくり</span></button><button data-pv aria-pressed="true">${ic('eye')}<span>骨盤</span></button><button data-nr aria-pressed="false">${ic('zoom-in')}<span>大きく</span></button></div></div>${readHtml}<div class="b3-b"><ol class="gw-p">${PHASE.map((p,i)=>`<li><button data-ph="${i}">${i+1}<span>${p[0]}</span></button></li>`).join('')}</ol><p class="gw-t" aria-live="off"></p></div></div>
 <h3 class="gh">理想の歩き方のポイント</h3><ul class="wkp">${WALK.map(t=>`<li>${ic('check')}<span>${t}</span></li>`).join('')}</ul><h3 class="gh">今の姿勢で歩くと</h3><p class="big">${esc(gn)}</p><p>${esc(gd)}</p><p class="nt">3Dの動きは、一般的な歩行の研究データをもとにした見本です。「今の姿勢」は立ち姿勢から考えた傾向で、実際の歩き方を測ったものではありません。</p></section>`;
const readHtml='<dl class="gw-r"><div><dt>骨盤の向き</dt><dd data-r="rot"></dd></div><div><dt>骨盤の左右の高さ</dt><dd data-r="obl"></dd></div></dl>';
/* 骨盤の数字と、右足の動きの説明を、3Dに合わせて書き換える */
function follow(root){let t=0,last=-1;const q=n=>$(`[data-r="${n}"]`,root),tx=(v,a,b)=>{const n=Math.round(Math.abs(v));return n?`${v>0?a:b} <b>${n}°</b>`:'<b>0°</b>'};
 return f=>{const now=performance.now();if(now-t>90){t=now;const a=q('rot'),b=q('obl');if(a){a.innerHTML=tx(f.rot,'左が前','右が前');b.innerHTML=tx(f.obl,'左が上','右が上')}}const p=phaseOf(f.ph);if(p!==last){last=p;$$('[data-ph]',root).forEach((e,i)=>e.setAttribute('aria-current',i===p));const c=$('.gw-t',root);if(c)c.textContent='右足：'+PHASE[p][3]}}}
export function nextDate(r){const d=new Date(r.date+'T00:00');d.setDate(d.getDate()+7*(+cfg.get('next',0)||nextWeeks(r.age)));return `${d.getMonth()+1}月${d.getDate()}日`}
const AT={eye:'eye',sh:'sh',hip:'hip',knee:'knee',ank:'ank',ear:'ear'};
export function paintFocus(cv,r,im,k){const f=fit(cv),v=I[k].v;if(f&&r[v])drawShot(f.x,f.W,f.H,v,r[v],im[v],{m:r.m,sil:sil(),only:k,labels:false,focus:AT[I[k].at],u:f.d*Math.max(.8,f.W/f.d/190)})}
function bind(el,r,im,go){
 const draw=()=>{if(!el.isConnected)return;paintShots(el,r,im);$$('canvas[data-f]',el).forEach(c=>paintFocus(c,r,im,c.dataset.f));$$('canvas[data-mo]',el).forEach(c=>{const f=fit(c);f&&drawMotion(f.x,f.W,f.H,c.dataset.mo,r.mo[c.dataset.mo],im[c.dataset.mo],{sil:sil()})})};
 const seg=()=>$$('[data-sil]',el).forEach(b=>b.setAttribute('aria-pressed',String(!!+b.dataset.sil===!!sil())));seg();draw();document.fonts&&document.fonts.ready.then(draw);const ro=new ResizeObserver(()=>{if(!el.isConnected||!$('.two',el))return ro.disconnect();draw()});ro.observe($('.two',el));
 let V3=null,WK=null;
 const lazy=(q,f)=>{const n=$(q,el);if(!n)return;const io=new IntersectionObserver(e=>{if(e[0].isIntersecting){io.disconnect();f(n)}},{rootMargin:'300px'});io.observe(n)};
 const pause=p=>{const b=$('[data-wk]',el);if(b)b.innerHTML=ic(p?'pause':'play')+`<span>${p?'止める':'動かす'}</span>`},press=(q,b)=>$$(q,el).forEach(x=>x.setAttribute('aria-pressed',x===b)),flip=b=>{const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);return on};
 const mk=r.av===AV?muscles(r.m):null;
 lazy('#b3',async n=>{try{const {viewer}=await import('./body3d.js');V3=await viewer(n,{m:r.m,face:(r.side&&r.side.F)||1,red:mk.red,yel:mk.yel});$('.ld',n)?.remove()}catch(e){const l=$('.ld',n);if(l)l.textContent='この端末では3Dを表示できませんでした'}});
 lazy('#wk',async n=>{try{const {walker}=await import('./body3d.js');const w=await walker(n,{m:r.m,lv:signs(r.m),onFrame:follow($('#s6',el))});$('.ld',n)?.remove();if(!w.playing)pause(false);WK=w}catch(e){const l=$('.ld',n);if(l)l.textContent='この端末では3Dを表示できませんでした'}});
 const jl=$$('.jump a',el);if(jl.length){const io=new IntersectionObserver(es=>{const v=es.filter(e=>e.isIntersecting);if(v.length)jl.forEach(a=>a.classList.toggle('on',a.dataset.j===v[0].target.id))},{rootMargin:'-20% 0px -70% 0px'});jl.forEach(a=>{const s=$('#'+a.dataset.j,el);s&&io.observe(s)})}
 const m=$('#memo',el);if(m)m.addEventListener('change',()=>{r.memo=m.value;saveRec(r).then(()=>toast('メモを保存しました'))});
 el.onclick=async e=>{
  const b=e.target.closest('button,a');if(!b)return;const D=b.dataset;
  if('back' in D){go(r.demo?'home':'p/'+r.pid)}
  else if(D.j){$('#'+D.j,el).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
  else if(D.sil!=null){cfg.set('sil',!!+D.sil);seg();draw()}
  else if(D.zoom)zoom(r,im,D.zoom);
  else if(D.slide)present(r,im,D.slide);
  else if('present' in D)present(r,im);
  else if('report' in D){const {reportSheet}=await import('./report.js');reportSheet(r,im)}
  else if('edit' in D){if(await editor(r,im)){cache.clear();resultPage(el,r,{go})}}
  else if('addmo' in D)go('m/'+r.pid+'/'+r.id);
  else if(D.cmp)go(`c/${D.cmp}/${r.id}`);
  else if(D.vw){V3&&V3.view(D.vw);$$('[data-vw]',el).forEach(x=>x.setAttribute('aria-pressed',x===b))}
  else if('gh' in D){const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);V3&&V3.ghost(on)}
  else if('st' in D){const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);V3&&V3.strong(on?2:1)}
  else if(D.rg){const on=b.getAttribute('aria-pressed')!=='true';$$('[data-rg]',el).forEach(x=>x.setAttribute('aria-pressed',x===b&&on));if(V3){V3.sel(on?D.rg:null);on&&V3.view(['neckBack','upperBack','lowBack','glutes','hamstring'].includes(D.rg)?'back':'front');$$('[data-vw]',el).forEach(x=>x.setAttribute('aria-pressed','false'));$('#b3',el).scrollIntoView({block:'center',behavior:'smooth'})}}
  else if('pl' in D){const on=flip(b);$('.pvr',el).hidden=!on;if(V3){V3.pelvis(on);V3.view(on?'front':'angle');press('[data-vw]',$(`[data-vw="${on?'front':'angle'}"]`,el))}}
  else if(D.gm){press('[data-gm]',b);WK&&WK.mode(D.gm)}
  else if(D.gv){press('[data-gv]',b);WK&&WK.view(D.gv)}
  else if(D.ph!=null){if(WK){WK.play(false);pause(false);const p=PHASE[+D.ph];WK.seek([.005,.22,.55,.75][+D.ph]??p[1])}}
  else if('wk' in D){if(WK)pause(WK.play())}
  else if('sl' in D){const on=flip(b);WK&&WK.speed(on?.35:1)}
  else if('pv' in D){const on=flip(b);$('.gw-r',el).hidden=!on;WK&&WK.pelvis(on)}
  else if('nr' in D){const on=flip(b);WK&&WK.near(on)}
  else if('more' in D){
   const v=await sheet(`<h2>${esc(pname(r))}</h2><div class="btns">${r.demo?'':`<button class="btn" data-v="who">${ic('user-round')}別のお客様の記録に移す</button><button class="btn" data-v="date">${ic('calendar')}測定日を変える</button>`}<button class="btn" data-v="again">${ic('camera')}もう一度測る</button>${r.demo?'':`<button class="btn dng" data-v="del">${ic('trash-2')}この記録を削除</button>`}<button class="btn txt" data-v="">閉じる</button></div>`);
   if(v==='again')go(r.demo?'home':'m/'+r.pid);
   if(v==='date'){const d=await sheet(`<h2>測定日を変える</h2><input type="date" id="nd" value="${esc(r.date)}"><div class="btns"><button class="btn pri" data-ok>変える</button><button class="btn txt" data-v="">やめる</button></div>`,{onOpen:(w,done)=>{$('[data-ok]',w).onclick=()=>done($('#nd',w).value)}});if(d){const o=new Date(r.t),q=new Date(d+'T00:00');q.setHours(o.getHours(),o.getMinutes(),o.getSeconds());r.date=d;r.t=+q;await saveRec(r);toast('測定日を変えました');resultPage(el,r,{go})}}
   if(v==='who'){const id=await sheet(`<h2>だれの記録にしますか？</h2><div class="plist">${S.people.map(p=>`<button data-v="${p.id}">${esc(p.name)}</button>`).join('')}</div>`);if(id&&id!==r.pid){r.pid=id;await saveRec(r);toast('記録を移しました');resultPage(el,r,{go})}}
   if(v==='del'&&await ask('この記録を削除しますか？','写真と測定値が消えます。元に戻せません。',[['y','削除する','dng'],['','やめる','txt']])==='y'){await delRec(r.id);toast('削除しました');go('p/'+r.pid)}
  }
 };
}
/* 写真を大きく見る（つまんで拡大・ダブルタップ） */
export function pinch(st,img,{max=7,onTap}={}){
 let k=1,x=0,y=0,p=new Map(),last=0,mv=false;const ap=()=>{img.style.transform=`translate(${x}px,${y}px) scale(${k})`},cl=()=>{const W=st.clientWidth,H=st.clientHeight;x=Math.min(0,Math.max(W-W*k,x));y=Math.min(0,Math.max(H-H*k,y))},z=(f,a,b)=>{const n=Math.max(1,Math.min(max,k*f));x=a-(a-x)*n/k;y=b-(b-y)*n/k;k=n;cl();ap()};
 const at=e=>{const r=st.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
 st.addEventListener('pointerdown',e=>{st.setPointerCapture(e.pointerId);p.set(e.pointerId,at(e));mv=false});
 st.addEventListener('pointermove',e=>{if(!p.has(e.pointerId))return;const a=p.get(e.pointerId),b=at(e);if(p.size===1){x+=b[0]-a[0];y+=b[1]-a[1];if(Math.hypot(b[0]-a[0],b[1]-a[1])>2)mv=true;cl();ap()}else{const o=[...p.entries()].find(q=>q[0]!==e.pointerId)[1],d0=Math.hypot(a[0]-o[0],a[1]-o[1]),d1=Math.hypot(b[0]-o[0],b[1]-o[1]);mv=true;z(d1/(d0||1),(b[0]+o[0])/2,(b[1]+o[1])/2)}p.set(e.pointerId,b)});
 const up=e=>{if(!p.has(e.pointerId))return;const b=at(e);p.delete(e.pointerId);if(!mv&&!p.size){const t=Date.now();if(t-last<320){k>1?(k=1,x=y=0,ap()):z(2.6,...b);last=0}else{last=t;onTap&&onTap()}}};st.addEventListener('pointerup',up);st.addEventListener('pointercancel',e=>p.delete(e.pointerId));
 st.addEventListener('wheel',e=>{e.preventDefault();z(e.deltaY<0?1.15:.87,...at(e))},{passive:false});
 return {zoom:f=>z(f,st.clientWidth/2,st.clientHeight/2),reset(){k=1;x=y=0;ap()}};
}
export function overlay(cls,html){const w=document.createElement('div');w.className='ov '+cls;w.innerHTML=html;document.body.appendChild(w);document.documentElement.classList.add('lock');const hc=()=>w.close();w.close=()=>{w.remove();document.documentElement.classList.remove('lock');removeEventListener('hashchange',hc);w.onclose&&w.onclose()};addEventListener('hashchange',hc);return w}
export function zoom(r,im,v){
 const w=overlay('zv',`<div class="zv-t"><button class="ib" data-x aria-label="閉じる">${ic('x')}</button><div class="seg dk"><button data-z="front">正面</button><button data-z="side">横</button></div><button class="ib" data-lb aria-pressed="true" aria-label="線と文字を出す・消す">${ic('eye')}</button></div><div class="zv-s"><canvas></canvas></div><div class="zv-b"><button class="ib" data-m aria-label="縮小">${ic('minus')}</button><span>つまんで拡大できます</span><button class="ib" data-p aria-label="拡大">${ic('plus')}</button></div>`);
 const st=$('.zv-s',w),cv=$('canvas',w),pz=pinch(st,cv);let lb=true;
 const dr=()=>{const W=st.clientWidth,H=st.clientHeight,d=Math.min(4096/Math.max(W,H),(devicePixelRatio||1)*2.4);cv.width=W*d;cv.height=H*d;const x=cv.getContext('2d');if(r.av===AV&&r[v])lb?drawShot(x,cv.width,cv.height,v,r[v],im[v],{m:r.m,sil:sil(),u:d*Math.min(W/200,H/420)*.8}):drawShot(x,cv.width,cv.height,v,{...r[v],outline:sil()?r[v].outline:null},im[v],{labels:false,ideal:false,frame:frame(v,r[v],cv.width,cv.height),m:{},sil:sil()});else if(im[v]){const g=im[v],k=Math.min(cv.width/g.width,cv.height/g.height);x.drawImage(g,(cv.width-g.width*k)/2,(cv.height-g.height*k)/2,g.width*k,g.height*k)}$$('[data-z]',w).forEach(b=>b.setAttribute('aria-pressed',b.dataset.z===v))};dr();
 w.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;if('x' in D)w.close();else if(D.z){v=D.z;pz.reset();dr()}else if('p' in D)pz.zoom(1.5);else if('m' in D)pz.zoom(.66);else if('lb' in D){lb=!lb;b.setAttribute('aria-pressed',lb);dr()}});
}
/* 説明モード：お客様に画面を見せながら、1枚ずつ話す */
export function present(r,im,at){
 const c0=concerns(r.m),cs=[...c0,...minor(r.m,Math.min(2,3-c0.length)),...tilt(r.m)],mo=moItems(r.mo||{}),p=prevOf(r),ex=exercises(r.m,mo),mn=menus(r.m,cfg.get('menu',{})),[gn,gd]=gait(r.m),mk=muscles(r.m),sl=[];
 sl.push({h:`<div class="sl-two">${shotsHtml(r)}</div><div class="sl-t"><h2>${esc(typeName(r.type,r.age))}</h2><p>${esc(typeText(r.type))}</p></div>`,f:n=>paintShots(n,r,im)});
 cs.forEach(c=>sl.push({k:c.k,h:`<div class="sl-p"><canvas></canvas></div><div class="sl-t"><p class="cv">${lvb(c.l)}${c.l==='e'?'':`<b>${esc(num(c.k,c.v))}</b>`}</p><h2>${esc(say(c.k,c.v))}</h2>${c.l==='m'||c.l==='e'?'':`<p>${esc(RISK[c.k]||'')}</p>`}<p>${esc(advice(c.k,c.v,r.age))}</p></div>`,f:n=>paintFocus($('canvas',n),r,im,c.k)}));
 sl.push({h:`<div class="sl-p sl-3"></div><div class="sl-t"><h2>理想の姿勢と重ねると</h2><p>水色の影が理想の姿勢です。指で回せます。</p>${mk.red.length?`<p class="lg"><i class="r"></i>かたくなりやすい所：${mk.red.map(k=>RG[k]).join('、')}</p>`:''}${mk.yel.length?`<p class="lg"><i class="y"></i>力が弱くなりやすい所：${mk.yel.map(k=>RG[k]).join('、')}</p>`:''}</div>`,f:async n=>{const c=$('.sl-3',n);if(c.dataset.on)return;c.dataset.on=1;try{const {viewer}=await import('./body3d.js');const v=await viewer(c,{m:r.m,face:(r.side&&r.side.F)||1,red:mk.red,yel:mk.yel});v.view('side')}catch(e){}}});
 if(mo.length)sl.push({h:`<div class="sl-p sl-m">${Object.keys(r.mo).map(k=>`<canvas data-mo="${k}"></canvas>`).join('')}</div><div class="sl-t"><h2>体の動き</h2>${mo.map(o=>`<p>${lvb(o.l)} <b>${o.n}</b>　${esc(o.t)}</p>`).join('')}</div>`,f:n=>$$('canvas',n).forEach(c=>{const f=fit(c);f&&drawMotion(f.x,f.W,f.H,c.dataset.mo,r.mo[c.dataset.mo],im[c.dataset.mo],{sil:sil()})})});
 const wk=(mode,h)=>sl.push({h:`<div class="sl-p sl-3"></div><div class="sl-t">${h}</div>`,f:async n=>{const c=$('.sl-3',n);if(c.dataset.on)return;c.dataset.on=1;try{const {walker}=await import('./body3d.js');await walker(c,{m:r.m,lv:signs(r.m),mode,onFrame:follow(n)})}catch(e){}}});
 wk('ideal',`<h2>理想の歩き方</h2>${readHtml}<p class="gw-t"></p>`);wk('both',`<h2>今の姿勢で歩くと「${esc(gn)}」</h2><p>${esc(gd)}</p><p class="lg"><i class="n"></i>左が今の姿勢　<i class="b"></i>右が理想の歩き方</p>`);
 if(p)sl.push({h:`<div class="sl-p sl-c"><canvas data-c="0"></canvas><canvas data-c="1"></canvas></div><div class="sl-t"><h2>前回からの変化</h2><p>${esc(md(p.date))} の${p.score}点から、今日は${r.score}点です。</p>${changes(p,r).slice(0,3).map(c=>`<p class="d${c.d}"><b>${I[c.k].n}</b>　${esc(val(c.k,p.m[c.k]))} → ${esc(val(c.k,r.m[c.k]))}</p>`).join('')}</div>`,f:async n=>{const pi=await images(p);[[p,pi],[r,im]].forEach(([q,g],i)=>{const f=fit($(`[data-c="${i}"]`,n));f&&drawShot(f.x,f.W,f.H,'side',q.side,g.side,{m:q.m,sil:sil(),labels:false})})}});
 sl.push({h:`<div class="sl-t full"><h2>おうちでできること</h2><ul class="big-l">${ex.map(k=>`<li>${EX[k][0]}</li>`).join('')}</ul>${mn.length?`<h2>当店でできること</h2><ul class="big-l">${mn.slice(0,3).map(q=>`<li>${esc(q.t)}</li>`).join('')}</ul>`:''}<p class="nx">${ic('calendar')}<span>次の測定は <b>${esc(nextDate(r))}</b> ごろ</span></p><p class="nt">姿勢の傾向を見るためのもので、病気やけがの診断ではありません。</p></div>`});
 const w=overlay('pr',`<div class="pr-t"><button class="ib" data-x aria-label="説明を終わる">${ic('x')}</button><div class="pr-d">${sl.map((_,i)=>`<i data-i="${i}"></i>`).join('')}</div><span></span></div><div class="pr-s">${sl.map(s=>`<div class="sl">${s.h}</div>`).join('')}</div><div class="pr-b"><button class="btn dkb" data-n="-1">${ic('chevron-left')}前へ</button><button class="btn pri" data-n="1">次へ${ic('chevron-right')}</button></div>`);
 let i=Math.max(0,sl.findIndex(s=>s.k&&s.k===at));const ns=$$('.sl',w),show=()=>{ns.forEach((n,j)=>n.classList.toggle('on',j===i));$$('.pr-d i',w).forEach((d,j)=>d.className=j===i?'on':j<i?'dn':'');$('[data-n="-1"]',w).disabled=i===0;$('[data-n="1"]',w).innerHTML=i===sl.length-1?'終わる':'次へ'+ic('chevron-right');sl[i].f&&sl[i].f(ns[i])},mv=d=>{if(i+d>=sl.length)return w.close();i=Math.max(0,i+d);show()};show();
 const rz=()=>sl[i].f&&sl[i].f(ns[i]);addEventListener('resize',rz);const ky=e=>{if(e.key==='ArrowRight')mv(1);if(e.key==='ArrowLeft')mv(-1);if(e.key==='Escape')w.close()};addEventListener('keydown',ky);w.onclose=()=>{removeEventListener('resize',rz);removeEventListener('keydown',ky)};
 let sx=null;w.addEventListener('pointerdown',e=>{sx=e.target.closest('.sl-3,button')?null:e.clientX});w.addEventListener('pointerup',e=>{if(sx!=null&&Math.abs(e.clientX-sx)>60)mv(e.clientX<sx?1:-1);sx=null});
 w.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if('x' in b.dataset)w.close();else if(b.dataset.n)mv(+b.dataset.n);else if(b.dataset.zoom)zoom(r,im,b.dataset.zoom)});
}
/* 前後の変化：大きく変わった順 */
export function changes(a,b){return ORDER.filter(k=>I[k].c&&a.m[k]!=null&&b.m[k]!=null).map(k=>({k,d:diff(k,a.m[k],b.m[k]),s:Math.abs(Math.abs(dev(k,b.m[k]))-Math.abs(dev(k,a.m[k])))/I[k].b})).sort((x,y)=>Math.abs(y.d)-Math.abs(x.d)||y.s-x.s)}
export async function comparePage(el,a,b,{go}){
 if(a.t>b.t)[a,b]=[b,a];const [ia,ib]=await Promise.all([images(a),images(b)]),l=recsOf(b.pid).filter(r=>r.av===AV),ch=changes(a,b),up=ch.filter(c=>c.d===1).length,dn=ch.filter(c=>c.d===-1).length;let v=cfg.get('cv','side');
 el.innerHTML=`<div class="rs cmpp"><header class="stg"><div class="stg-t"><button class="ib" data-back aria-label="戻る">${ic('chevron-left')}</button><p><b>${esc(pname(b))}</b><span>前後の比較</span></p><button class="ib" data-rep aria-label="レポートを作る">${ic('file-text')}</button></div><div class="two"><div><canvas data-c="0"></canvas></div><div><canvas data-c="1"></canvas></div></div><div class="cmp-p">${[a,b].map((r,i)=>`<label><select data-s="${i}" aria-label="${i?'あと':'まえ'}の記録">${l.map(q=>`<option value="${q.id}"${q.id===r.id?' selected':''}>${esc(fmtD(q.date))}　${q.score}点</option>`).join('')}</select></label>`).join('')}</div><div class="cmp-t"><div class="seg dk"><button data-vv="front">正面</button><button data-vv="side">横</button></div><div class="seg dk"><button data-sil="0">写真</button><button data-sil="1">シルエット</button></div></div></header>
 <div class="rs-b"><section class="sec"><div class="hd"><div><h1>${up||dn?`${up?`${up}項目がよくなり`:''}${up&&dn?'、':''}${dn?`${dn}項目でずれが大きくなり`:''}ました`:'大きな変化はありません'}</h1><p>測定のぶれより小さい差は「変化なし」にしています。</p></div><p class="pt"><b>${b.score}</b>点<small class="${b.score-a.score>1?'up':b.score-a.score<-1?'dn':''}">${a.score}点から</small></p></div>${ch.map(({k,d})=>`<div class="it"><span class="it-h"><b>${I[k].n}</b><span class="chg d${d}">${d===1?'よくなった':d===-1?'大きくなった':'変化なし'}</span></span>${ruler(k,b.m[k],a.m[k])}<p class="nt">${esc(val(k,a.m[k]))} → ${esc(val(k,b.m[k]))}</p></div>`).join('')}<p class="nt">輪の印が${esc(md(a.date))}、塗りの印が${esc(md(b.date))}です。</p></section></div></div>`;
 const dr=()=>{[[a,ia],[b,ib]].forEach(([r,g],i)=>{const f=fit($(`[data-c="${i}"]`,el));f&&r[v]&&drawShot(f.x,f.W,f.H,v,r[v],g[v],{m:r.m,sil:sil()})});$$('[data-vv]',el).forEach(x=>x.setAttribute('aria-pressed',x.dataset.vv===v));$$('[data-sil]',el).forEach(x=>x.setAttribute('aria-pressed',String(!!+x.dataset.sil===!!sil())))};dr();document.fonts&&document.fonts.ready.then(dr);
 el.onchange=()=>{const [x,y]=$$('[data-s]',el).map(s=>s.value);if(x!==y)go(`c/${x}/${y}`,true);else toast('別の日の記録を選んでください','ng')};
 el.onclick=async e=>{const q=e.target.closest('button');if(!q)return;const D=q.dataset;if('back' in D)go('r/'+b.id);else if(D.vv){v=D.vv;cfg.set('cv',v);dr()}else if(D.sil!=null){cfg.set('sil',!!+D.sil);dr()}else if('rep' in D){const {compareSheet}=await import('./report.js');compareSheet(a,ia,b,ib)}};
}
/* 点の修正 */
export function editor(r,im,start='front'){
 return new Promise(res=>{
  const d={front:JSON.parse(JSON.stringify(r.front.pts)),side:JSON.parse(JSON.stringify(r.side.pts))};let v=start,sel=null,dirty=false,f=null,k=1,ox=0,oy=0;
  const w=overlay('ed',`<div class="zv-t"><button class="ib" data-x aria-label="やめる">${ic('x')}</button><div class="seg dk"><button data-z="front">正面</button><button data-z="side">横</button></div><button class="btn pri sm" data-ok>保存</button></div><div class="ed-s"><canvas></canvas><div class="lp" hidden><canvas width="260" height="260"></canvas><b></b></div></div><div class="ed-b"><p>点を指で動かして、骨の位置に合わせてください</p><div><button class="btn dkb sm" data-c7></button><button class="btn dkb sm" data-ai>${ic('rotate-ccw')}AIの点に戻す</button></div></div>`),st=$('.ed-s',w),cv=$('canvas',st),lp=$('.lp',w),lc=$('canvas',lp);
  const cur=()=>({...r[v],pts:d[v]});
  const lay=()=>{f=fit(cv);if(!f)return;if(!k||k===1){const q=frame(v,{...r[v],pts:r[v].pts},f.W,f.H,{pad:.05});ox=q.ox;oy=q.oy;k=q.k}};
  const NM=Object.fromEntries([...PTS.front,...PTS.side,['c7','首の付け根']]);
  const dr=()=>{if(!f)return;const g=cv.getContext('2d');g.clearRect(0,0,f.W,f.H);const m=calc({...r,mo:{},[v]:cur()}).m;drawShot(g,f.W,f.H,v,cur(),im[v],{m,labels:false,bones:false,frame:{k,ox,oy},u:f.d*.95});for(const n in d[v]){const q=d[v][n];if(!q)continue;const X=ox+q[0]*k,Y=oy+q[1]*k;g.beginPath();g.arc(X,Y,(n===sel?15:12)*f.d,0,7);g.strokeStyle=n===sel?'#19C3CF':'rgba(255,255,255,.75)';g.lineWidth=(n===sel?2.6:1.4)*f.d;g.stroke()}$$('[data-z]',w).forEach(b=>b.setAttribute('aria-pressed',b.dataset.z===v));const c=$('[data-c7]',w);c.hidden=v!=='side';c.innerHTML=ic(d.side.c7?'x':'plus')+(d.side.c7?'首の付け根を外す':'首の付け根を足す')};
  const loupe=(q,px,py)=>{const x=lc.getContext('2d'),z=260/(r[v].h*.13);x.fillStyle='#16243D';x.fillRect(0,0,260,260);if(im[v])x.drawImage(im[v],130-q[0]*z,130-q[1]*z,r[v].w*z,r[v].h*z);x.strokeStyle='#19C3CF';x.lineWidth=3;x.beginPath();x.moveTo(130,70);x.lineTo(130,118);x.moveTo(130,142);x.lineTo(130,190);x.moveTo(70,130);x.lineTo(118,130);x.moveTo(142,130);x.lineTo(190,130);x.stroke();$('b',lp).textContent=NM[sel]||'';lp.hidden=false;const W=st.clientWidth;lp.style.left=(px>W/2?14:W-144)+'px';lp.style.top='14px'};
  lay();dr();const rz=()=>{k=1;lay();dr()};addEventListener('resize',rz);
  const P=new Map(),at=e=>{const b=cv.getBoundingClientRect();return [(e.clientX-b.left),(e.clientY-b.top)]};let off=null;
  st.addEventListener('pointerdown',e=>{st.setPointerCapture(e.pointerId);const a=at(e);P.set(e.pointerId,a);if(P.size>1){sel=null;lp.hidden=true;return}let bd=34*f.d;sel=null;for(const n in d[v]){const q=d[v][n];if(!q)continue;const D=Math.hypot(ox+q[0]*k-a[0]*f.d,oy+q[1]*k-a[1]*f.d);if(D<bd){bd=D;sel=n;off=[ox+q[0]*k-a[0]*f.d,oy+q[1]*k-a[1]*f.d]}}if(sel)loupe(d[v][sel],...a);dr()});
  st.addEventListener('pointermove',e=>{if(!P.has(e.pointerId))return;const o=P.get(e.pointerId),a=at(e);P.set(e.pointerId,a);if(P.size>1){const c=[...P.entries()].find(q=>q[0]!==e.pointerId)[1],z=Math.max(.6,Math.min(1.6,Math.hypot(a[0]-c[0],a[1]-c[1])/(Math.hypot(o[0]-c[0],o[1]-c[1])||1))),X=(a[0]+c[0])/2*f.d,Y=(a[1]+c[1])/2*f.d;ox=X-(X-ox)*z;oy=Y-(Y-oy)*z;k*=z;dr();return}if(sel){d[v][sel]=[(a[0]*f.d+off[0]-ox)/k,(a[1]*f.d+off[1]-oy)/k];dirty=true;loupe(d[v][sel],...a);dr()}else{ox+=(a[0]-o[0])*f.d;oy+=(a[1]-o[1])*f.d;dr()}});
  const up=e=>{P.delete(e.pointerId);lp.hidden=true};st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up);
  st.addEventListener('wheel',e=>{e.preventDefault();const a=at(e),z=e.deltaY<0?1.12:.89,X=a[0]*f.d,Y=a[1]*f.d;ox=X-(X-ox)*z;oy=Y-(Y-oy)*z;k*=z;dr()},{passive:false});
  const end=x=>{removeEventListener('resize',rz);w.onclose=null;w.close();res(x)};w.onclose=()=>{removeEventListener('resize',rz);res(false)};
  w.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;
   if('x' in D){if(dirty&&await ask('直した点を捨てますか？','',[['y','捨てる','dng'],['','編集に戻る','txt']])!=='y')return;end(false)}
   else if(D.z){v=D.z;sel=null;k=1;lay();dr()}
   else if('ai' in D){d[v]=JSON.parse(JSON.stringify(r[v].ai||r[v].pts));dirty=true;sel=null;dr()}
   else if('c7' in D){const s=d.side;if(s.c7)delete s.c7;else{const F=r.side.F||1,h=s.sh[1]-s.ear[1];s.c7=[s.sh[0]-F*h*.18,s.sh[1]-h*.42];toast('首を前に倒すと、いちばん出っ張る骨に合わせてください')}dirty=true;dr()}
   else if('ok' in D){if(!dirty)return end(false);for(const q of ['front','side'])for(const n in d[q])if(d[q][n])d[q][n]=d[q][n].map(z=>Math.round(z*10)/10);for(const q of ['front','side'])if(JSON.stringify(d[q])!==JSON.stringify(r[q].pts))for(const k in r.sd||{})if(I[k].v===q)delete r.sd[k];r.front={...r.front,pts:d.front};r.side={...r.side,pts:d.side};calc(r);r.edited=true;if(!r.demo)await saveRec(r);toast('点を直しました');end(true)}
  });
 });
}
