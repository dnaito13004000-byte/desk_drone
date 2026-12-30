// ホーム・お客様・測る・チーム・設定の画面
import {$,$$,esc,ic,fmtD,md,today,toast,sheet,ask,cfg} from './util.js';
import {S,recsOf,person,team,rec,savePerson,saveTeam,delPerson,delTeam,exportAll,readBackup,restore,load} from './db.js';
import {AGE,typeName,MENU} from './texts.js';
import {AV,I,CORE,lev,concerns} from './measure.js';
import {trend,spark,plumbX} from './draw.js';
import {GUIDE_PTS} from './outline.js';
import {newSes,add,fileCanvas,KINDS,commit,photos,upgrade} from './flow.js';
import {camera,KIND} from './camera.js';
import {setAcc,getPose} from './ai.js';
export const JOBS=[]; // 読み取り中の測定
let BATCH=null;
const smooth=(P,X=p=>p[0],Y=p=>p[1])=>{const n=P.length,q=i=>P[(i+n)%n];let d=`M${X(q(0))} ${Y(q(0))}`;for(let i=0;i<n;i++)d+=`C${(X(q(i))+(X(q(i+1))-X(q(i-1)))/6).toFixed(1)} ${(Y(q(i))+(Y(q(i+1))-Y(q(i-1)))/6).toFixed(1)} ${(X(q(i+1))-(X(q(i+2))-X(q(i)))/6).toFixed(1)} ${(Y(q(i+1))-(Y(q(i+2))-Y(q(i)))/6).toFixed(1)} ${X(q(i+1))} ${Y(q(i+1))}`;return d+'Z'};
export const figure=v=>`<path d="${smooth(GUIDE_PTS[v])}"/>`;
/* 記録の小さなシルエット */
export function mini(r){
 if(r&&r.av===AV&&r.side&&r.side.outline&&r.side.outline.length){const s=r.side,l=s.outline.reduce((a,b)=>a.length>b.length?a:b),xs=l.map(q=>q[0]),ys=l.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),h=y1-y0,w=h*.5,cx=(x0+x1)/2,X=plumbX('side',s),st=Math.max(1,Math.floor(l.length/70)),lv=concerns(r.m)[0];return `<svg class="mini" viewBox="${cx-w/2} ${y0-h*.05} ${w} ${h*1.1}" aria-hidden="true"><path d="M${l.filter((_,i)=>i%st===0).map(q=>q.join(' ')).join('L')}Z"/><line x1="${X}" x2="${X}" y1="${y0-h*.05}" y2="${y1+h*.05}" stroke-width="${h*.02}"/></svg>`}
 if(r&&(r.ts||r.tf))return `<img class="mini" src="${esc(r.ts||r.tf)}" alt="">`;
 return `<svg class="mini no" viewBox="120 80 360 820" aria-hidden="true">${figure('side')}</svg>`;
}
const meta=p=>[p.grade||AGE[p.age],p.height&&p.height+'cm',p.sport,p.pos,p.team&&(team(p.team)||{}).name].filter(Boolean).join('　');
const lastRec=p=>recsOf(p.id)[0];
const pRow=p=>{const l=recsOf(p.id),r=l[0],v=l.filter(x=>x.av===AV).slice(0,6).reverse().map(x=>x.score);return `<a class="row" href="#p/${p.id}">${mini(r)}<span class="row-t"><b>${esc(p.name)}</b><small>${esc(meta(p))}</small></span>${spark(v)}<span class="row-s">${r?`<b>${r.score??'–'}</b><small>${esc(md(r.date))}</small>`:'<small>まだ測定なし</small>'}</span></a>`};
const act=()=>[...S.people].sort((a,b)=>((lastRec(b)||{}).t||b.t||0)-((lastRec(a)||{}).t||a.t||0));
/* ---- ホーム ---- */
export function home(el,{go}){
 const rec5=act().slice(0,6),td=S.recs.filter(r=>r.date===today()).length;
 el.innerHTML=`<header class="hero"><div class="hero-i"><p class="brand">姿勢ミエル</p>${cfg.get('shop','')?`<p class="shop">${esc(cfg.get('shop',''))}</p>`:''}<h1>だれを<br>測りますか？</h1><button class="find" data-find>${ic('search')}<span>名前で探す</span></button><button class="btn pri" data-new>${ic('plus')}新しいお客様を測る</button></div>
 <svg class="hero-f" viewBox="60 0 480 900" aria-hidden="true"><g class="fig">${figure('side')}</g><g class="bob"><line x1="318" x2="318" y1="-40" y2="842"/><path d="M302 842h32l-4 26-12 24-12-24z"/></g></svg></header>
 <div class="wrap">${JOBS.length?jobs():''}
 ${rec5.length?`<section class="sec"><div class="sh"><h2>${td?`今日は${td}人を測りました`:'最近のお客様'}</h2><a href="#people">すべて見る</a></div><div class="rows">${rec5.map(pRow).join('')}</div></section>`:`<section class="sec"><h2>はじめての方へ</h2><ol class="how"><li><b>お客様を登録する</b><span>名前と年代だけで始められます</span></li><li><b>正面と横を撮る</b><span>カメラが全身を確かめて、自動でシャッターを切ります</span></li><li><b>結果を見せながら説明する</b><span>写真・3D・測定値がそのまま説明の資料になります</span></li></ol></section>`}
 ${S.teams.length?`<section class="sec"><div class="sh"><h2>チーム</h2><a href="#teams">すべて見る</a></div><div class="rows">${S.teams.slice(0,4).map(tRow).join('')}</div></section>`:''}
 <section class="sec demo"><div><h2>まずは結果を見てみる</h2><p>サンプルの写真をAIが読み取り、結果の画面まで表示します。保存はされません。</p></div><button class="btn" data-demo>${ic('scan-line')}サンプルで試す</button></section></div>`;
 el.onclick=async e=>{const b=e.target.closest('button');if(!b)return;if('new' in b.dataset){const p=await personForm();if(p)go('m/'+p.id)}if('find' in b.dataset){const id=await finder();if(id==='+'){const p=await personForm();if(p)go('m/'+p.id)}else if(id)go('p/'+id)}if('demo' in b.dataset)go('demo')};
}
const jobs=()=>`<section class="sec job"><p>${ic('scan-line')}<span><b>${JOBS.length}人の写真を読み取っています</b>終わると自動で保存されます。この画面を閉じないでください。</span></p></section>`;
export function finder(){return sheet(`<div class="fd"><label class="inp">${ic('search')}<input id="q" type="search" placeholder="名前で探す" autocomplete="off" enterkeyhint="search"></label><div class="plist" id="ql"></div><button class="btn" data-v="+">${ic('plus')}新しいお客様</button></div>`,{wide:true,onOpen:w=>{const q=$('#q',w),d=()=>{const t=q.value.trim();$('#ql',w).innerHTML=act().filter(p=>!t||(p.name+(p.kana||'')).includes(t)).slice(0,40).map(p=>`<button data-v="${p.id}"><b>${esc(p.name)}</b><small>${esc(meta(p))}</small></button>`).join('')||'<p class="nt">見つかりませんでした</p>'};q.addEventListener('input',d);d();setTimeout(()=>q.focus(),60)}})}
/* ---- お客様の登録・編集 ---- */
const seg=(n,o,v)=>`<div class="seg" role="radiogroup">${o.map(([k,l])=>`<label><input type="radio" name="${n}" value="${k}"${k===v?' checked':''}><span>${l}</span></label>`).join('')}</div>`;
export async function personForm(p,tid){
 const q=p||{age:cfg.get('age','adult'),team:tid||''};let out=null;
 await sheet(`<form class="pf"><h2>${p?'お客様の情報':'新しいお客様'}</h2><label>お名前<input name="name" value="${esc(q.name||'')}" autocomplete="off" required></label><fieldset><legend>年代</legend>${seg('age',Object.entries(AGE),q.age)}</fieldset><label>身長（cm）<small>入れると、cmの測定値が正確になります</small><input name="height" type="number" inputmode="decimal" step="0.1" min="70" max="230" value="${q.height||''}"></label>
 <details${q.sport||q.grade||q.team||q.hand?' open':''}><summary>くわしい情報（任意）</summary><div class="g2"><label>ふりがな<input name="kana" value="${esc(q.kana||'')}"></label><label>学年<input name="grade" value="${esc(q.grade||'')}" placeholder="小5"></label><label>体重（kg）<input name="weight" type="number" inputmode="decimal" step="0.1" value="${q.weight||''}"></label><label>チーム<select name="team"><option value="">なし</option>${S.teams.map(t=>`<option value="${t.id}"${t.id===q.team?' selected':''}>${esc(t.name)}</option>`).join('')}</select></label><label>競技<input name="sport" value="${esc(q.sport||'')}"></label><label>ポジション<input name="pos" value="${esc(q.pos||'')}"></label></div><div class="g2"><fieldset><legend>利き手</legend>${seg('hand',[['R','右'],['L','左']],q.hand)}</fieldset><fieldset><legend>利き足</legend>${seg('foot',[['R','右'],['L','左']],q.foot)}</fieldset></div><label>メモ<textarea name="memo" rows="2">${esc(q.memo||'')}</textarea></label></details>
 <label class="ck"><input type="checkbox" name="consent"${q.consent?' checked':''}><span>撮影と記録の同意をもらった<small>18歳未満の方は、保護者の同意</small></span></label><div class="btns"><button class="btn pri" type="submit">${p?'保存する':'登録して進む'}</button><button class="btn txt" type="button" data-v="">やめる</button></div></form>`,{wide:true,keep:true,onOpen:(w,done)=>{
  const f=$('form',w);if(!p)setTimeout(()=>f.elements.name.focus(),80);
  f.addEventListener('submit',async e=>{e.preventDefault();const d=new FormData(f),g=k=>String(d.get(k)||'').trim(),n=g('name');if(!n){f.elements.name.focus();return}
   if(!p){const same=S.people.find(x=>x.name===n);if(same&&!f.dataset.ok){f.dataset.ok=1;toast('同じ名前のお客様がいます。別の方なら、もう一度押してください','ng');return}}
   const o={...q,name:n,age:g('age')||'adult',height:parseFloat(g('height'))||null,kana:g('kana'),grade:g('grade'),weight:parseFloat(g('weight'))||null,team:g('team'),sport:g('sport'),pos:g('pos'),hand:g('hand'),foot:g('foot'),memo:g('memo'),consent:!!d.get('consent')};cfg.set('age',o.age);out=await savePerson(o);done(1)})}});
 return out;
}
/* ---- お客様の一覧 ---- */
export function people(el,{go}){
 el.innerHTML=`<header class="top"><h1>お客様</h1><button class="btn pri sm" data-new>${ic('plus')}登録</button></header><div class="wrap"><label class="inp">${ic('search')}<input id="q" type="search" placeholder="名前で探す" autocomplete="off"></label><section class="sec"><div class="rows" id="pl"></div></section></div>`;
 const d=()=>{const t=$('#q',el).value.trim(),l=act().filter(p=>!t||(p.name+(p.kana||'')).includes(t));$('#pl',el).innerHTML=l.map(pRow).join('')||`<p class="empty">${t?'見つかりませんでした':'まだお客様がいません。「登録」から始めてください'}</p>`};$('#q',el).addEventListener('input',d);d();
 el.onclick=async e=>{if(e.target.closest('[data-new]')){const p=await personForm();if(p)go('p/'+p.id)}};
}
/* ---- 1人のページ ---- */
export function personPage(el,p,{go}){
 const l=recsOf(p.id),n=l.filter(r=>r.av===AV),c=[...n].reverse(),hs=[...l].reverse().filter(r=>r.height),h0=hs[0],h1=hs[hs.length-1];
 el.innerHTML=`<header class="stg ph"><div class="stg-t"><button class="ib" data-back aria-label="戻る">${ic('chevron-left')}</button><p></p><button class="ib" data-ed aria-label="お客様の情報を直す">${ic('pencil')}</button></div><div class="ph-b"><div><h1>${esc(p.name)}</h1><p>${esc(meta(p))}</p>${p.hand||p.foot?`<p>${[p.hand&&`利き手 ${p.hand==='R'?'右':'左'}`,p.foot&&`利き足 ${p.foot==='R'?'右':'左'}`].filter(Boolean).join('　')}</p>`:''}</div>${mini(l[0])}</div><button class="btn pri" data-m>${ic('camera')}測る</button></header>
 <div class="wrap">${c.length>1?`<section class="sec"><h2>点数の変化</h2>${trend(c,r=>r.score,'点',Math.max(0,Math.floor((Math.min(...c.map(r=>r.score))-5)/20)*20),100,{href:r=>'r/'+r.id})}${h0&&h1&&h1.height-h0.height>=.5?`<p class="grow">${ic('ruler')}<span>${esc(md(h0.date))} から身長が <b>${(h1.height-h0.height).toFixed(1)}cm</b> 伸びました</span></p>`:''}<button class="btn" data-cmp>${ic('split')}前と後を比べる</button></section>`:''}
 <section class="sec"><h2>記録${l.length?`（${l.length}回）`:''}</h2><div class="rows">${l.map((r,i)=>{const q=l.slice(i+1).find(x=>x.av===r.av),d=q?r.score-q.score:null;return `<a class="row" href="#r/${r.id}">${mini(r)}<span class="row-t"><b>${esc(fmtD(r.date))}</b><small>${esc(r.av===AV?typeName(r.type,r.age):(r.type||'')+'（以前の測り方）')}</small></span><span class="row-s"><b>${r.score??'–'}</b>${d!=null&&r.av===AV&&Math.abs(d)>1?`<small class="${d>0?'up':'dn'}">${d>0?'＋':'−'}${Math.abs(d)}</small>`:'<small>点</small>'}</span></a>`}).join('')||'<p class="empty">まだ記録がありません。「測る」から始めてください</p>'}</div></section>${p.memo?`<section class="sec"><h2>メモ</h2><p>${esc(p.memo)}</p></section>`:''}<button class="btn txt dng" data-del>${ic('trash-2')}このお客様を削除</button></div>`;
 el.onclick=async e=>{const g=e.target.closest('[data-go]');if(g){go(g.dataset.go);return}const b=e.target.closest('button');if(!b)return;const D=b.dataset;
  if('back' in D)go(p.team?'t/'+p.team:'people');if('m' in D)go('m/'+p.id);if('cmp' in D)go(`c/${n[n.length-1].id}/${n[0].id}`);
  if('ed' in D){if(await personForm(p))personPage(el,person(p.id),{go})}
  if('del' in D&&await ask(`${p.name} さんを削除しますか？`,`${l.length}回分の記録と写真も消えます。元に戻せません。`,[['y','削除する','dng'],['','やめる','txt']])==='y'){await delPerson(p.id);toast('削除しました');go('people')}};
}
/* ---- 測る ---- */
const pick=(multi=true)=>new Promise(r=>{const i=document.createElement('input');i.type='file';i.accept='image/*';i.multiple=multi;i.style.display='none';document.body.appendChild(i);i.onchange=()=>{r([...i.files]);i.remove()};i.oncancel=()=>{r([]);i.remove()};i.click()});
export async function measurePage(el,pid,rid,{go}){
 const p=person(pid);if(!p){go('people');return}
 const B=BATCH&&BATCH.ids[BATCH.i]===pid?BATCH:null;if(!B)BATCH=null;
 const old=rid&&rec(rid);let S1=newSes(pid),auto=true,cam=false;
 if(old){const ph=await photos(old);S1.id=old.id;S1.rec=old;S1.date=old.date;S1.t=old.t;for(const v of ['front','side'])S1.shots[v]={...old[v],kind:v,st:'ok',meta:{tilt:old[v].tilt,fix:old[v].fix},jpg:ph[v],src:ph[v]};for(const k in old.mo||{})S1.shots[k]={...old.mo[k],kind:k,st:'ok',meta:{},jpg:ph[k],src:ph[k]}}
 let mo=old?true:cfg.get('mo',false);getPose().catch(()=>{});
 const url=new WeakMap(),th=q=>q.src||(url.has(q.cv)?url.get(q.cv):(url.set(q.cv,(()=>{const c=document.createElement('canvas'),k=300/q.cv.height;c.width=q.cv.width*k;c.height=300;c.getContext('2d').drawImage(q.cv,0,0,c.width,300);return c.toDataURL('image/jpeg',.7)})()),url.get(q.cv)));
 const slot=k=>{const q=S1.shots[k];return `<button class="slot ${q?q.st:''}" data-slot="${k}">${q?`<img src="${th(q)}" alt="">`:`<svg viewBox="${k==='front'||k==='side'?'110 80 380 820':'0 0 24 24'}" aria-hidden="true">${k==='front'||k==='side'?figure(k):''}</svg>`}<span class="sl-n">${KIND[k][0]}</span>${q&&q.st==='busy'?`<span class="sl-b"><i style="width:${8+q.step*11.5}%"></i></span>`:''}${q&&q.st==='ok'?`<span class="sl-k">${ic('check')}</span>`:''}${q&&q.st==='ng'?`<span class="sl-e">${esc(q.err)}</span>`:''}</button>`};
 const kinds=()=>[...(old?[]:['front','side']),...(mo?KINDS.slice(2):[])];
 const ui=()=>{
  if(!el.isConnected||cur!==S1)return;const un=Object.entries(S1.shots).filter(([k])=>k[0]==='?'),busy=Object.values(S1.shots).filter(q=>q.st==='busy').length,F=S1.shots.front,D=S1.shots.side,ok=F&&D&&F.st==='ok'&&D.st==='ok';
  const H=(q,h)=>{const n=$(q,el);if(n&&n._h!==h){n._h=h;n.innerHTML=h}};
  H('#m-a',slot('front')+slot('side'));H('#m-u',un.map(([,q])=>`<span class="slot ${q.st}"><img src="${th(q)}" alt="">${q.st==='busy'?`<span class="sl-b"><i style="width:${8+q.step*11.5}%"></i></span>`:`<span class="sl-e">${esc(q.err||'')}</span>`}</span>`).join(''));H('#m-m',mo?KINDS.slice(2).map(slot).join(''):'');
  H('#m-s',busy?`AIが読み取っています（残り${busy}枚）`:S1.err?'端末に保存できませんでした。空き容量を確かめてください':ok?'読み取りが終わりました':F&&F.st==='ok'&&!D?'次は横の写真です':D&&D.st==='ok'&&!F?'次は正面の写真です':'');
  H('#mb',B?(F&&D||un.length>1?`<button class="btn pri" data-skip>次の人へ${ic('chevron-right')}</button><button class="btn txt" data-cam>${ic('camera')}撮り直す</button>`:`<button class="btn pri" data-cam>${ic('camera')}撮る</button><button class="btn" data-lib>${ic('image')}写真から選ぶ</button><button class="btn txt" data-skip>この人をとばす</button>`):ok&&!busy?`<button class="btn pri" data-see>${ic('activity')}結果を見る</button><button class="btn" data-cam>${ic('camera')}撮り直す</button>`:`<button class="btn pri" data-cam>${ic('camera')}${Object.keys(S1.shots).length&&!old?'続きを撮る':'カメラで撮る'}</button><button class="btn" data-lib>${ic('image')}写真から選ぶ</button>`);
  if(!B&&ok&&!busy&&!S1.pend&&!S1.err&&auto&&!cam&&S1.rec&&S1.shot){auto=false;toast('保存しました');setTimeout(()=>{if(el.isConnected&&cur===S1)go('r/'+S1.rec.id,true)},350)}
 };
 cur=S1;S1.on=ui;
 el.innerHTML=`<header class="top"><button class="ib" data-back aria-label="やめる">${ic('x')}</button><h1>${esc(p.name)}</h1><button class="btn txt sm" data-inf>${esc(AGE[p.age])}${p.height?' '+p.height+'cm':' 身長なし'}${ic('pencil')}</button></header>${B?`<div class="bt"><p>${esc((team(B.tid)||{}).name||'')}　<b>${B.i+1}</b> / ${B.ids.length}人</p><i style="width:${B.i/B.ids.length*100}%"></i></div>`:''}<div class="wrap ms"><div class="slots" id="m-a"></div><div class="slots sm" id="m-u"></div><label class="sw"><input type="checkbox" id="mo"${mo?' checked':''}><span><b>動きのテストも撮る</b><small>体の横倒し・バンザイ・前屈（約1分）</small></span></label><div class="slots sm" id="m-m"></div><p class="st" id="m-s" aria-live="polite"></p></div><div class="tipx"><details><summary>${ic('info')}きれいに測るコツ</summary><ul><li>スマホは腰の高さで、まっすぐ立てる</li><li>3mほど離れて、頭から足先まで入れる</li><li>靴を脱ぎ、体の線が分かる服で撮る</li><li>髪が長い方は、耳が見えるようにまとめる</li><li>足は腰の幅に開き、遠くを見て自然に立つ</li></ul></details></div><div class="act v" id="mb"></div>`;ui();
 const put=(cv,k,m)=>{S1.shot=1;S1.err=null;return add(S1,cv,k,m)};
 const lib=async only=>{const fs=await pick(!only);const cs=await Promise.all(fs.slice(0,6).map(f=>fileCanvas(f).catch(()=>null)));if(cs.includes(null))toast('読み込めない画像がありました','ng');cs.forEach(c=>c&&put(c,only||null))};
 const next=()=>{const s=S1;if(Object.keys(s.shots).length){JOBS.push(s);s.on=()=>{if(!s.pend&&!Object.values(s.shots).some(q=>q.st==='busy')){const i=JOBS.indexOf(s);if(i>=0){JOBS.splice(i,1);dispatchEvent(new CustomEvent('jobs'))}}};s.on()}B.i++;if(B.i>=B.ids.length){const t=B.tid;BATCH=null;toast('全員の撮影が終わりました');go('t/'+t,true)}else go('m/'+B.ids[B.i],true)};
 const shoot=async(ks)=>{
  if((p.age==='kid'||p.age==='teen')&&!p.consent){const a=await ask('保護者の同意はもらいましたか？','18歳未満の方の写真を撮って記録するため、確認しています。',[['y','もらいました','pri'],['','まだもらっていない','']]);if(a!=='y')return;p.consent=true;await savePerson(p)}
  cam=true;const r=await camera({kinds:ks,name:B?`${p.name}さん（${B.i+1}/${B.ids.length}）`:p.name,onShot:(k,c,m)=>{if(m&&S1.shots[k])delete S1.shots[k];put(c,k,m)},onFile:()=>lib(ks.length===1?ks[0]:null)});cam=false;
  if(r==='nocam'){const f=await ask('カメラを使えませんでした','ブラウザの設定でカメラを許可するか、写真から選んでください。',[['y','写真から選ぶ','pri'],['','閉じる','txt']]);if(f==='y')lib(ks.length===1?ks[0]:null);return}
  if(B&&r.includes('front')&&r.includes('side')){next();return}ui();
 };
 el.onchange=e=>{if(e.target.id==='mo'){mo=e.target.checked;cfg.set('mo',mo);ui()}};
 el.onclick=async e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;
  if('back' in D){if(B){if(await ask('チームの測定をやめますか？','ここまでの分は保存されています。',[['y','やめる','pri'],['','続ける','txt']])!=='y')return;const t=B.tid;BATCH=null;go('t/'+t);return}go(old?'r/'+old.id:'p/'+pid)}
  else if('cam' in D){const l=kinds().filter(k=>!S1.shots[k]||S1.shots[k].st==='ng');shoot(l.length?l:kinds())}
  else if('lib' in D)lib();
  else if('skip' in D)next();
  else if('see' in D){const r=S1.rec||await commit(S1);r&&go('r/'+r.id,true)}
  else if('inf' in D){if(await personForm(p)){const h=$('[data-inf]',el),q=person(pid);h.innerHTML=`${esc(AGE[q.age])}${q.height?' '+q.height+'cm':' 身長なし'}${ic('pencil')}`;$('h1',el).textContent=q.name;await commit(S1)}}
  else if(D.slot){const v=await sheet(`<h2>${KIND[D.slot][0]}の写真</h2><div class="btns"><button class="btn pri" data-v="cam">${ic('camera')}カメラで撮る</button><button class="btn" data-v="lib">${ic('image')}写真から選ぶ</button><button class="btn txt" data-v="">閉じる</button></div>`);if(v==='cam')shoot([D.slot]);if(v==='lib')lib(D.slot)}
 };
}
let cur=null;export const leaveMeasure=()=>{cur=null};
/* ---- チーム ---- */
const mem=t=>S.people.filter(p=>p.team===t.id).sort((a,b)=>(a.kana||a.name).localeCompare(b.kana||b.name,'ja'));
const tRow=t=>{const m=mem(t),d=m.filter(p=>(lastRec(p)||{}).date===today()).length;return `<a class="row" href="#t/${t.id}"><span class="tm">${ic('users-round')}</span><span class="row-t"><b>${esc(t.name)}</b><small>${m.length}人${d?`　今日 ${d}人を測定`:''}</small></span>${ic('chevron-right')}</a>`};
export function teams(el,{go}){
 el.innerHTML=`<header class="top"><h1>チーム</h1><button class="btn pri sm" data-new>${ic('plus')}つくる</button></header><div class="wrap">${S.teams.length?`<section class="sec"><div class="rows">${S.teams.map(tRow).join('')}</div></section>`:`<section class="sec"><h2>チームでまとめて測る</h2><p>名簿を読み込んでおくと、1人ずつ名前を呼びながら続けて撮れます。撮った写真は、次の人を撮っている間にAIが読み取ります。</p><button class="btn pri" data-new>${ic('plus')}チームをつくる</button></section>`}</div>`;
 el.onclick=async e=>{if(!e.target.closest('[data-new]'))return;const n=await textForm('チームをつくる','チームの名前','');if(n){const t=await saveTeam({name:n,t:Date.now()});go('t/'+t.id)}};
}
export function textForm(title,label,v){let out=null;return sheet(`<form class="pf"><h2>${title}</h2><label>${label}<input name="v" value="${esc(v)}" autocomplete="off" required></label><div class="btns"><button class="btn pri">決定</button><button type="button" class="btn txt" data-v="">やめる</button></div></form>`,{onOpen:(w,done)=>{setTimeout(()=>$('input',w).focus(),60);$('form',w).onsubmit=e=>{e.preventDefault();out=$('input',w).value.trim();done(1)}}}).then(()=>out)}
export function teamPage(el,t,{go}){
 const m=mem(t),L=m.map(p=>recsOf(p.id).find(r=>r.av===AV)).filter(Boolean),cnt=CORE.map(k=>({k,n:L.filter(r=>r.m[k]!=null&&lev(k,r.m[k])).length,a:L.filter(r=>r.m[k]!=null).length})).filter(o=>o.n).sort((a,b)=>b.n/b.a-a.n/a.a).slice(0,5),avg=L.length?Math.round(L.reduce((s,r)=>s+r.score,0)/L.length):null,left=m.filter(p=>(lastRec(p)||{}).date!==today()&&!JOBS.some(j=>j.pid===p.id));
 el.innerHTML=`<header class="stg ph"><div class="stg-t"><button class="ib" data-back aria-label="戻る">${ic('chevron-left')}</button><p></p><button class="ib" data-more aria-label="その他">${ic('ellipsis')}</button></div><div class="ph-b"><div><h1>${esc(t.name)}</h1><p>${m.length}人${m.length?`　今日 ${m.length-left.length}人を測定`:''}</p></div></div>${m.length?`<button class="btn pri" data-go1>${ic('camera')}${left.length&&left.length<m.length?`残り${left.length}人を続けて測る`:'続けて測る'}</button>`:''}</header>
 <div class="wrap">${JOBS.length?jobs():''}${L.length>1?`<section class="sec"><h2>チームの傾向</h2><p>測定した${L.length}人の平均は <b>${avg}点</b> です。${cnt.length?'多かったずれは次のとおりです。':''}</p>${cnt.map(o=>`<div class="tb"><span>${I[o.k].n}</span><span class="bar"><i style="width:${o.n/o.a*100}%"></i></span><b>${o.n}<small>／${o.a}人</small></b></div>`).join('')}<p class="nt">一人ひとりの順位は出していません。</p></section>`:''}
 <section class="sec"><div class="sh"><h2>メンバー</h2></div><div class="rows">${m.map(p=>{const r=lastRec(p),j=JOBS.some(x=>x.pid===p.id);return `<a class="row" href="#p/${p.id}">${mini(r)}<span class="row-t"><b>${esc(p.name)}</b><small>${esc([p.grade||AGE[p.age],p.pos,p.consent||(p.age!=='kid'&&p.age!=='teen')?'':'同意の確認がまだ'].filter(Boolean).join('　'))}</small></span><span class="row-s">${j?'<small>読み取り中</small>':r?`<b>${r.score??'–'}</b><small>${r.date===today()?'今日':esc(md(r.date))}</small>`:'<small>まだ</small>'}</span></a>`}).join('')||'<p class="empty">メンバーがいません。名簿を読み込むか、1人ずつ追加してください</p>'}</div><div class="btns row"><button class="btn" data-csv>${ic('upload')}名簿から追加</button><button class="btn" data-add>${ic('plus')}1人追加</button></div></section></div>`;
 el.onclick=async e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;
  if('back' in D)go('teams');if('add' in D){if(await personForm(null,t.id))teamPage(el,t,{go})}
  if('go1' in D){const l=left.length?left:m,nc=l.filter(p=>(p.age==='kid'||p.age==='teen')&&!p.consent);if(nc.length){const a=await ask('保護者の同意はもらいましたか？',`${nc.length}人の同意がまだ記録されていません。\n${nc.slice(0,8).map(p=>p.name).join('、')}${nc.length>8?' ほか':''}`,[['y','全員もらいました','pri'],['s','もらった人だけ測る',''],['','やめる','txt']]);if(!a)return;if(a==='y')for(const p of nc){p.consent=true;await savePerson(p)}else{const k=l.filter(p=>!nc.includes(p));if(!k.length){toast('測れる人がいません','ng');return}BATCH={tid:t.id,ids:k.map(p=>p.id),i:0};go('m/'+k[0].id);return}}BATCH={tid:t.id,ids:l.map(p=>p.id),i:0};go('m/'+l[0].id)}
  if('csv' in D){const n=await roster(t);if(n){toast(`${n}人を追加しました`);teamPage(el,t,{go})}}
  if('more' in D){const v=await sheet(`<h2>${esc(t.name)}</h2><div class="btns"><button class="btn" data-v="nm">${ic('pencil')}名前を変える</button><button class="btn dng" data-v="del">${ic('trash-2')}チームを削除</button><button class="btn txt" data-v="">閉じる</button></div>`);if(v==='nm'){const n=await textForm('名前を変える','チームの名前',t.name);if(n){t.name=n;await saveTeam(t);teamPage(el,t,{go})}}if(v==='del'&&await ask('このチームを削除しますか？','メンバーと記録は、お客様の一覧に残ります。',[['y','削除する','dng'],['','やめる','txt']])==='y'){await delTeam(t.id);go('teams')}}};
}
/* 名簿：CSV（Excelの文字コードにも対応）か、貼り付け */
const COLS=[['name',/^(名前|氏名|お名前|選手名|name)$/i],['kana',/ふりがな|フリガナ|かな|カナ/],['grade',/学年/],['old',/年齢|歳/],['height',/身長/],['weight',/体重/],['hand',/利き手|投/],['foot',/利き足/],['sport',/競技|種目/],['pos',/ポジション|守備/]];
export function parseRoster(txt){
 const rows=txt.replace(/^\ufeff/,'').split(/\r\n|\r|\n/).map(l=>{const o=[];let c='',q=false;for(let i=0;i<l.length;i++){const h=l[i];if(h==='"'){if(q&&l[i+1]==='"'){c+='"';i++}else q=!q}else if((h===','||h==='\t')&&!q){o.push(c.trim());c=''}else c+=h}o.push(c.trim());return o}).filter(r=>r.some(Boolean));if(!rows.length)return [];
 const h=rows[0].map(c=>(COLS.find(([,x])=>x.test(c))||[])[0]),hd=h.includes('name'),map=hd?h:['name','grade','height','pos'];
 return (hd?rows.slice(1):rows).map(r=>{const o={};map.forEach((k,i)=>{if(k&&r[i])o[k]=r[i]});if(!o.name)return null;const n=s=>parseFloat(String(s||'').replace(/[０-９．]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0)))||null,g=o.grade||'',y=n(o.old),lr=s=>/左|L/i.test(s||'')?'L':/右|R/i.test(s||'')?'R':'';
  return {name:o.name,kana:o.kana||'',grade:g,age:/小|年長|年中|園/.test(g)?'kid':/中|高/.test(g)?'teen':y?(y<=12?'kid':y<=18?'teen':y>=60?'senior':'adult'):/^[1-6１-６]年?$/.test(g)?'kid':'',height:n(o.height),weight:n(o.weight),hand:lr(o.hand),foot:lr(o.foot),sport:o.sport||'',pos:o.pos||''}}).filter(Boolean);
}
async function roster(t){
 let list=[],n=0;
 await sheet(`<div class="pf"><h2>名簿を読み込む</h2><p class="nt">CSVファイルを選ぶか、下の枠に貼り付けてください。1行に1人です。「名前・学年・身長・ポジション」などの見出しがあれば、自動で読み分けます。</p><button class="btn" data-f>${ic('file-text')}CSVファイルを選ぶ</button><textarea rows="5" placeholder="大分 太郎,小5,142,ピッチャー"></textarea><fieldset><legend>学年や年齢がない人の年代</legend>${seg('age',Object.entries(AGE),'kid')}</fieldset><p class="rc"></p><div class="btns"><button class="btn pri" data-ok disabled>追加する</button><button class="btn txt" data-v="">やめる</button></div></div>`,{wide:true,keep:true,onOpen:(w,done)=>{
  const ta=$('textarea',w),up=()=>{list=parseRoster(ta.value);const have=new Set(mem(t).map(p=>p.name)),nw=list.filter(p=>!have.has(p.name));$('.rc',w).textContent=list.length?`${nw.length}人を追加します${list.length-nw.length?`（登録ずみの${list.length-nw.length}人は除きます）`:''}：${nw.slice(0,6).map(p=>p.name).join('、')}${nw.length>6?' ほか':''}`:'';list=nw;$('[data-ok]',w).disabled=!nw.length};ta.addEventListener('input',up);
  $('[data-f]',w).onclick=async()=>{const i=document.createElement('input');i.type='file';i.accept='.csv,.tsv,.txt,text/csv,text/plain';i.onchange=async()=>{const b=await i.files[0].arrayBuffer();let s;try{s=new TextDecoder('utf-8',{fatal:true}).decode(b)}catch(e){s=new TextDecoder('shift_jis').decode(b)}ta.value=s;up()};i.click()};
  $('[data-ok]',w).onclick=async()=>{const a=$('input[name=age]:checked',w).value;for(const p of list){await savePerson({...p,age:p.age||a,team:t.id,consent:false});n++}done(1)}}});
 return n;
}
/* ---- 設定 ---- */
export function settings(el,{go,ver}){
 const M=cfg.get('menu',{});
 el.innerHTML=`<header class="top"><h1>設定</h1></header><div class="wrap set"><section class="sec"><h2>お店</h2><label>お店の名前<small>レポートに入ります</small><input id="shop" value="${esc(cfg.get('shop','')||'')}"></label><label>次の測定の目安<select id="next">${[[0,'年代に合わせる（大人4週・子ども12週）'],[2,'2週間後'],[4,'4週間後'],[8,'8週間後'],[12,'12週間後']].map(([v,t])=>`<option value="${v}"${+cfg.get('next',0)===v?' selected':''}>${t}</option>`).join('')}</select></label></section>
 <section class="sec"><h2>おすすめのメニュー</h2><p class="nt">ずれに合わせて、結果とレポートに出ます。お店のメニュー名に書き換えてください。</p>${Object.entries(MENU).map(([k,[n,d]])=>`<label>${n}<input data-mn="${k}" value="${esc(M[k]||'')}" placeholder="${esc(d)}"></label>`).join('')}</section>
 <section class="sec"><h2>測定</h2><fieldset><legend>AIの読み取り</legend>${seg('acc',[['std','標準'],['high','ていねい']],cfg.get('acc','std')==='high'?'high':'std')}<p class="nt">「ていねい」は時間がかかりますが、細かく読み取ります。どちらも1枚につき8回読み、平均しています。</p></fieldset><label class="sw"><input type="checkbox" id="snd"${cfg.get('sound',true)?' checked':''}><span><b>撮影中の声の案内</b><small>「横を向いてください」などを読み上げます</small></span></label></section>
 <section class="sec"><h2>データ</h2><p>お客様${S.people.length}人・記録${S.recs.length}件を、この端末の中だけに保存しています。写真を外部に送ることはありません。機種変更や故障に備えて、ときどきバックアップしてください。</p><p class="nt">${cfg.get('bk')?`前回のバックアップ：${esc(fmtD(cfg.get('bk')))}`:'まだバックアップしていません'}</p><div class="btns row"><button class="btn" data-ex>${ic('download')}書き出す</button><button class="btn" data-im>${ic('upload')}読み込む</button></div></section>
 <section class="sec"><h2>このアプリについて</h2><a class="ln" href="#about">数値の決め方と正確さ${ic('chevron-right')}</a><p class="nt">版 ${esc(ver)}</p></section></div>`;
 el.onchange=e=>{const t=e.target;if(t.id==='shop')cfg.set('shop',t.value.trim());else if(t.id==='next')cfg.set('next',+t.value);else if(t.id==='snd')cfg.set('sound',t.checked);else if(t.name==='acc'){cfg.set('acc',t.value);setAcc()}else if(t.dataset.mn){const m=cfg.get('menu',{});m[t.dataset.mn]=t.value.trim();cfg.set('menu',m)}else return;toast('保存しました')};
 el.onclick=async e=>{const b=e.target.closest('button');if(!b)return;
  if('ex' in b.dataset){const v=await ask('バックアップを書き出す','お客様の名前と写真が入ります。保管する場所に気をつけてください。',[['p','写真も入れる','pri'],['n','写真を入れない（軽い）',''],['','やめる','txt']]);if(!v)return;toast('書き出しています');const bl=await exportAll(v==='p'),f=new File([bl],`姿勢ミエル_${today()}.json`,{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);cfg.set('bk',today());settings(el,{go,ver})}
  if('im' in b.dataset){const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=async()=>{let k;try{k=readBackup(await i.files[0].text())}catch(x){toast(x.message==='new'?'新しい版のバックアップです。アプリを更新してください':'姿勢ミエルのバックアップではありません','ng');return}const v=await ask('バックアップを読み込む',`お客様${k.people.length}人・記録${k.recs.length}件が入っています。`,[['add','今のデータに足す','pri'],['over','今のデータと入れ替える','dng'],['','やめる','txt']]);if(!v)return;try{await restore(k,v);await load();await upgrade();toast('読み込みました');settings(el,{go,ver})}catch(x){await load();toast('読み込めませんでした。元のデータは残っています','ng')}};i.click()}};
}
export function about(el,{go}){
 el.innerHTML=`<header class="top"><button class="ib" data-back aria-label="戻る">${ic('chevron-left')}</button><h1>数値の決め方と正確さ</h1></header><div class="wrap prose"><section class="sec"><h2>どうやって測っているか</h2><p>AI（MediaPipe Pose）が写真から骨格の点を読み取り、点と点の角度や距離を計算しています。1枚の写真を、大きさ・切り取り・角度を変えた4通りで読み、それぞれ左右を反転した写真も合わせて、8回分を平均しています。AIには左右の癖があり、反転した写真と組にすることで打ち消しています。</p><p>横向きの写真では、AIの「耳」の点が実際の耳より前に出る癖があります。鼻との距離と頭の輪郭から、本来の耳の位置へ直しています。</p></section><section class="sec"><h2>どのくらい正確か</h2><p>同じ写真の大きさや切り取りを変えて試したところ、値の違いは0.5°・0.5cm以内でした。撮り直すと立ち方も少し変わるため、前回との差が1.5°・1cmより小さいときは「変化なし」と表示します。</p><p>8回の読み取りがそろわなかった項目は、判定せずにお知らせします。</p><p>服の下の骨の位置は、写真だけでは正確に分かりません。体の線が分かる服で撮り、気になるときは「点を直す」で骨の位置に合わせてください。</p></section><section class="sec"><h2>判定の境目</h2><p>「注意」「要ケア」の境目は暫定の目安で、医学的に決まった基準ではありません。健康な人でも、小さな左右差は普通に見られます。</p><p>「首の付け根」の点を足すと、研究でよく使われる首の角度（CVA）も出ます。50°未満を、頭が前に出ている目安としています。</p><p>骨盤の前後の傾きは、背中からお尻にかけての輪郭などからの推定です。骨の位置を直接測ったものではないので、「前傾ぎみ・ふつう・後傾ぎみ」だけを出し、点数には入れていません。</p></section><section class="sec"><h2>できないこと</h2><p>病気やけがの診断はできません。痛みやしびれがあるときは、医療機関に相談してください。</p><p class="nt">3Dの体の形は、MakeHuman（CC0）の人体データをもとに作っています。</p></section></div>`;
 el.onclick=e=>{if(e.target.closest('[data-back]'))go('settings')};
}
