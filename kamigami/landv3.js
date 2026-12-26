// ==== 2026-12-21 横画面のバトル画面（lv3）====
// 横向きのときだけ .lv3 を付け、左右のパネルを足す。見た目だけで、ルール・数値・セーブは変えない。
// 画面の大きさは変わったときだけ測り直す（描き直しのたびに測ると重い）
const VP={w:innerWidth,h:innerHeight};{const f=()=>{VP.w=innerWidth;VP.h=innerHeight;VP.n=(VP.n||0)+1};addEventListener('resize',f,true);addEventListener('orientationchange',f,true);if(window.visualViewport)visualViewport.addEventListener('resize',f)}
// 2026-12-22 横画面のバトル画面は廃止（スマホを横にしたら「縦にしてください」を出す）
function lvOn(){return false}
{let r=document.createElement('div');r.className='turnup';r.setAttribute('role','alert');r.innerHTML='<i></i><b>スマホを縦にしてください</b><small>このゲームは縦画面で遊べます</small>';document.body.appendChild(r)}
let lvFocus=null,lvPeeking=false,lvCanOpen=false; // {k:'u',uid} か {k:'h',i}
function lvFit(ar){let vv=window.visualViewport,W=vv?vv.width:innerWidth,H=vv?vv.height:innerHeight;
 let pr=document.getElementById('lv-sa');if(!pr){pr=document.createElement('div');pr.id='lv-sa';pr.style.cssText='position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right)';document.body.appendChild(pr)}
 let cs=getComputedStyle(pr),sl=parseFloat(cs.paddingLeft)||0,sr=parseFloat(cs.paddingRight)||0;
 let aw=W-sl-sr,k=Math.min(aw/844,H/390);window.__lvK=k;window.__lvX=sl+(aw-844*k)/2;window.__lvY=(H-390*k)/2;ar.style.setProperty('--lvk',k.toFixed(4));
 ar.style.setProperty('--lvx',((sl+(aw-844*k)/2)/k).toFixed(1)+'px');ar.style.setProperty('--lvy',(((H-390*k)/2)/k).toFixed(1)+'px')}
function lvEsc(s){return String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]))}
function lvPanel(f,foe){let h=heroOf(f),st=(()=>{try{return routeStage(f)}catch(e){return f.stage||0}})();
 let name=h?stageOf(h.id,st).name:'',img=h?document.querySelector('#u'+h.uid+' img'):null,src=img?img.getAttribute('src'):'';
 let hp=h?h.hp:0,mx=h?h.max:1,sh=(f.shrines||[]).length,mp=f.mp||0,mmax=f.max||mp;
 let dots=(n,m)=>Array.from({length:Math.max(m,n)},(_,i)=>'<i class="'+(i<n?'on':'')+'"></i>').join('');
 return '<div class="who" title="'+lvEsc(name)+'"><div class="av" style="background-image:url(\''+lvEsc(src)+'\')"></div><div class="life"><small>'+(foe?'相手':'あなた')+'</small>'+hp+'<i>/'+mx+'</i></div></div>'+
  '<div class="bar"><i style="width:'+Math.max(0,Math.min(100,hp/mx*100))+'%"></i></div>'+
  '<div class="row"><span>神殿</span><span class="dots sh">'+dots(sh,3)+'</span></div>'+
  '<div class="row mana"><span>神力 <b>'+mp+'</b>/'+mmax+'</span></div><div class="row"><span class="dots">'+dots(mp,mmax)+'</span></div>'}
function lvDetail(){let f=null,u=null,html='',name='',kind='',live='',txt='',atk=null,hp=null,mx=null,where='';
 if(lvFocus&&lvFocus.k==='h'){let k=p.hand[lvFocus.i];if(k==null)lvFocus=null;else{html=ucard(/^g\d+$/.test(k)?+k.slice(1):k);name=cardLabel(k);kind=isSum(k)?'しもべ':'呪文';where='手札';
  try{txt=isSum(k)?cardText(sumId(k)).replace(/^攻撃力\d+ \/ 体力\d+。/,''):cardFull(k)}catch(e){txt=''};kind+='・神力'+costOf(k)}}
 if(!html){if(lvFocus&&lvFocus.k==='u')for(const s of [p,c]){let x=s&&s.units.find(v=>v.uid===lvFocus.uid);if(x){f=s;u=x}}
  if(!u){f=p;u=heroOf(p);lvFocus=null}if(!u)return '';
  let st=(()=>{try{return routeStage(f)}catch(e){return f.stage||0}})();
  if(u.hero){html=gcard(u.id,st);name=stageOf(u.id,st).name;kind='主神';try{txt=stageText(u.id,st)}catch(e){}}
  else{html=ucard(u.id);name=(titles[u.id]?titles[u.id]+' ':'')+names[u.id];kind='しもべ';try{txt=cardText(u.id).replace(/^攻撃力\d+ \/ 体力\d+。/,'')}catch(e){}}
  where=(f===p?'自分':'相手')+'の場';atk=atkOf(u);hp=u.hp;mx=u.max;try{live=unitStatus(f,u).filter(x=>!/^命/.test(x)).join('\n')}catch(e){}}
 return '<div class="hd"><span>'+where+'</span><b>'+kind.split('・')[0]+'</b></div><div class="top"><div class="img">'+html+'</div><div><h3>'+lvEsc(name)+'</h3><div class="kd">'+lvEsc(kind)+'</div>'+
  (atk!=null?'<div class="ss"><i><small>攻撃</small>'+atk+'</i><i class="h"><small>体力</small>'+hp+'/'+mx+'</i></div>':'')+'</div></div>'+
  '<div class="tx">'+txt+(live?'<div class="lv">'+lvEsc(live)+'</div>':'')+'</div>'}
function lvCan(){let mine=turn===p,L=[];
 let hand=p.hand.map((k,i)=>({k,ok:costOf(k)<=p.mp}));
 let sumOk=hand.some(x=>x.ok&&isSum(x.k))&&p.units.length<3,spOk=hand.some(x=>x.ok&&!isSum(x.k));
 L.push(['しもべを呼ぶ',sumOk?['y','できる']:p.units.length>=3?['n','場がいっぱい']:['n','神力が足りない']]);
 L.push(['呪文を使う',spOk?['y','できる']:['n','神力が足りない']]);
 if(p.stage===0)L.push(['主神の進化',canEvolve(p)?['y','進化できる']:p.gauge<ASCEND.evolve.gauge?['w','ゲージ '+p.gauge+'/'+ASCEND.evolve.gauge]:['n','神力 '+ASCEND.evolve.cost+' 必要']]);
 else if(p.stage===1)L.push(['主神の覚醒',canAwaken(p)?['y','覚醒できる']:!p.shrineBroken?['w','神殿が割れたら']:['n','神力 '+ASCEND.awaken.cost+' 必要']]);
 else L.push(['主神','最終形態'].length?['主神',['w','最終形態']]:null);
 let ready=document.querySelectorAll('.arena.duel .zone.mine .unit.ready').length;
 L.push(['攻撃',ready?['y',ready+'体 できる']:['n','いまはなし']]);
 let k=null;try{k=skillOf(p)}catch(e){}
 if(k)L.push(['主神の技',p.skillUsed?['n','使用済み']:canSkill(p)?['y','神力'+k.cost+'で使える']:['n','神力 '+k.cost+' 必要']]);
 if(!mine)return '<h4>相手の番<span>神力 '+p.mp+'/'+(p.max||p.mp)+'</span></h4><ul><li><span>相手が考えています</span><b class="n">…</b></li></ul>';
 return '<h4>このターンできること<span>神力 '+p.mp+'/'+(p.max||p.mp)+'</span></h4><ul>'+L.filter(Boolean).map(([a,[c,t]])=>'<li><span>'+a+'</span><b class="'+c+'">'+t+'</b></li>').join('')+'</ul>'}
function lvApply(){let ar=document.querySelector('.arena.duel.v2');let on=!!ar&&lvOn()&&typeof p!=='undefined'&&p&&c;
 document.body.classList.toggle('lv3on',!!on);
 if(!ar)return;ar.classList.toggle('lv3',!!on);if(!on)return;document.body.classList.toggle('lv-peeking',lvPeeking);document.body.classList.toggle('lv-canopen',lvCanOpen);lvFit(ar);
 const put=(cls,html)=>{let e=ar.querySelector(':scope>.'+cls.replace(/ /g,'.'));if(!e){e=document.createElement('div');e.className=cls;ar.appendChild(e)}if(e.__h!==html){e.innerHTML=html;e.__h=html}};
 put('lv-pan foe',lvPanel(c,true));put('lv-pan me',lvPanel(p,false));
 put('lv-turn','<small>'+(typeof round!=='undefined'?round:1)+'ターン目</small><b>'+(turn===p?'あなたの番':'相手の番')+'</b>');
 if(!ar.querySelector(':scope>.lv-canbtn')){let bt=document.createElement('button');bt.type='button';bt.className='lv-canbtn';bt.textContent='できること';bt.setAttribute('aria-expanded','false');
  bt.onclick=e=>{e.stopPropagation();lvCanOpen=!lvCanOpen;document.body.classList.toggle('lv-canopen',lvCanOpen);bt.setAttribute('aria-expanded',lvCanOpen)};ar.appendChild(bt)}
 put('lv-det',lvDetail());put('lv-can',lvCan());
}
{const rd=render;render=function(){let r=rd.apply(this,arguments);try{lvApply()}catch(e){console.error(e)}return r}}
addEventListener('resize',()=>{try{lvApply();if(document.body.classList.contains('lv3on'))fanHand()}catch(e){}});
if(window.visualViewport)visualViewport.addEventListener('resize',()=>{try{lvApply()}catch(e){}});
// タップしたカードを右の詳細に出す（タップ全画面表示などの今の動きはそのまま）
document.addEventListener('click',e=>{try{if(!document.body.classList.contains('lv3on'))return;
 let u=e.target.closest('.arena.duel .unit'),s=e.target.closest('.arena.duel .handrail>.spell');
 if(u&&/^u\d+$/.test(u.id))lvFocus={k:'u',uid:+u.id.slice(1)};
 else if(s)lvFocus={k:'h',i:[...s.parentElement.querySelectorAll(':scope>.spell')].indexOf(s)};else return;
 let ar=document.querySelector('.arena.duel.v2.lv3');if(ar){let d=ar.querySelector(':scope>.lv-det');if(d){let h=lvDetail();d.innerHTML=h;d.__h=h}}}catch(err){}},true);

// 手札を触ると、そのカード自身がまっすぐ起きて大きく持ち上がる。指をすべらせると、前のカードは戻り、次のカードが持ち上がる。
// 指を離すだけなら手札に戻る（何も起きない）。カードを上へ引き出して離すと、「使う／神力に置く」の選択に入る（縦画面・横画面とも）。
// マウスは乗せるだけで持ち上がり、つかんで上へ引き出すと選択。
{let st=null;
 const LOCK=26,ARM=()=>L()?56:78;   // 上へ LOCK px 動かすと、そのカードをつかむ。ARM px 引き出すと選択できる
 const L=()=>document.body.classList.contains('lv3on');
 const ar=()=>document.querySelector('.arena.duel.v2');
 const cards=()=>{let a=ar();return a?[...a.querySelectorAll('.handrail>.spell')]:[]};
 const toX=x=>L()?(x-(window.__lvX||0))/(window.__lvK||1):x;
 // カードの上に出す小さな札：種類・名前・いまできること
 function tip(i){let a=ar(),k=p.hand[i];if(!a||k==null)return;let t=a.querySelector(':scope>.near .hl-tip'),rail=a.querySelector('.handrail');if(!rail)return;
  if(!t){t=document.createElement('div');t.className='hl-tip';t.setAttribute('aria-hidden','true');rail.appendChild(t)}
  t.classList.toggle('eff',!!st.eff);if(st.eff){effect(t,k,rail);return}
  let why='',ok=false;try{if(turn!==p)why='相手の番';else{why=whyNot(p,k);ok=!why}}catch(e){}
  t.innerHTML='<small>'+(isSum(k)?'しもべ':'呪文')+'・コスト'+costOf(k)+'</small><b>'+cardLabel(k)+'</b><span class="'+(ok?'y':'n')+'">'+(ok?(isSum(k)?'召喚できる':'使える'):why)+'</span><em>↑ 上へ引き出して選ぶ</em>';t.classList.toggle('armed',!!st.armed);if(st.armed)t.querySelector('em').textContent='指を離すと選択へ';
  t.style.left=st.at+'px';t.style.bottom=tb()+'px';t.classList.remove('on');void t.offsetWidth;t.classList.add('on')}
 // 長押し：札が、効果の全文と用語の意味に切り替わる。押したまま横へすべらせると、次のカードの効果になる。離すと手札に戻る
 const HOLD=480;
 function effText(k){let g=isSum(k),key=g?sumId(k):k;return g&&typeof key==='number'&&GOD_CARDS[key]?stageText(key,routeStage(p)):cardFull(key)}
 function effect(t,k,rail){let f=effText(k),esc=f;t.innerHTML='<small>'+(isSum(k)?'しもべ':'呪文')+'・コスト'+costOf(k)+'</small><b>'+cardLabel(k)+'</b><p>'+(window.kwFace?kwFace(esc):esc)+'</p>'+(window.kwList?kwList(f):'')+'<em>↑ 上へ引き出して選ぶ</em>';
  let w=t.offsetWidth,r=rail.getBoundingClientRect(),x=Math.max(w/2+10-r.left,Math.min(innerWidth-w/2-10-r.left,st.at));
  t.style.left=x+'px';t.style.bottom=Math.min(st.tb,r.bottom-t.offsetHeight-10)+'px';t.classList.remove('on','armed');void t.offsetWidth;t.classList.add('on')}
 function hold(){clearTimeout(holdT);if(!st||st.hover||st.eff||L())return;holdT=setTimeout(()=>{try{if(st&&!st.lock&&!st.hover&&st.i>=0){st.eff=true;tip(st.i)}}catch(e){}},HOLD)}
 let holdT=0;
 // つかんでいる間は、カードと札が指についてくる
 function drag(dx,dy){let b=cards()[st.i];if(!b)return;let k=L()?(window.__lvK||1):1;st.dx=dx/k;st.dy=Math.min(0,dy/k);
  b.classList.add('hl-drag');b.style.setProperty('--gx',st.dx+'px');b.style.setProperty('--gy',st.dy+'px');
  let arm=-dy>=ARM(),t=ar().querySelector('.hl-tip');if(arm!==st.armed){st.armed=arm;b.classList.toggle('hl-arm',arm);if(t){t.classList.toggle('armed',arm);let e=t.querySelector('em');if(e)e.textContent=arm?'指を離すと選択へ':'↑ 上へ引き出して選ぶ'}}
  if(t){t.style.left=(st.at+st.dx)+'px';t.style.bottom=tb()+'px'}}
 const tb=()=>{let v=st.tb-(st.dy||0);let r=ar().querySelector('.handrail').getBoundingClientRect();return Math.min(v,L()?352:r.bottom-104)};
 function drop(){cards().forEach(b=>{b.classList.remove('hl-drag','hl-arm');b.style.setProperty('--gx','0px');b.style.setProperty('--gy','0px')});if(st){st.lock=false;st.armed=false;st.dx=st.dy=0}}
 function paint(){let cs=cards(),rail=ar()&&ar().querySelector('.handrail');if(!rail||!st)return;rail.classList.add('hl');
  cs.forEach((b,j)=>{let on=j===st.i,d=j-st.i;b.classList.toggle('hl-on',on);
   if(!on){b.style.setProperty('--px',(st.i<0?0:Math.sign(d)*Math.max(0,16-4*Math.abs(d)))+'px');return}
   let w=b.offsetWidth,h=b.offsetHeight,W=L()?150:Math.min(188,innerWidth*.47),k=W/w,x=(parseFloat(b.style.left)||0)+w/2,
    lo=L()?W/2-60:W/2+8-st.rl,hi=L()?299:innerWidth-W/2-8-st.rl,cx=Math.max(lo,Math.min(hi,x)),up=L()?Math.max(h*.2,rail.offsetTop+rail.offsetHeight-(parseFloat(getComputedStyle(b).bottom)||0)-(b.closest('.arena').clientHeight-6)):h*.42;
   b.style.setProperty('--px','0px');b.style.setProperty('--hx',(cx-x)+'px');b.style.setProperty('--hy',(-up)+'px');b.style.setProperty('--hk',k);
   st.at=cx;st.tb=(parseFloat(getComputedStyle(b).bottom)||0)+up+h*k+8})}
 function show(i){if(!st||st.i===i||p.hand[i]==null)return;st.i=i;paint();tip(i);hold();
  if(L()){lvPeeking=true;document.body.classList.add('lv-peeking');lvFocus={k:'h',i};let d=ar().querySelector(':scope>.lv-det');if(d){let h=lvDetail();d.innerHTML=h;d.__h=h}}}
 function nearest(x){let best=-1,bd=1e9;st.cx.forEach((c,j)=>{let d=Math.abs(c-x);if(d<bd){bd=d;best=j}});return best}
 function end(){clearTimeout(holdT);if(!st)return;let s={...st};drop();st=null;cards().forEach(b=>{b.classList.remove('hl-on');b.style.setProperty('--px','0px')});lvPeeking=false;document.body.classList.remove('lv-peeking');
  document.querySelectorAll('.hl-tip').forEach(t=>t.classList.remove('on'));let r=ar()&&ar().querySelector('.handrail');if(r)r.classList.remove('hl');return s}
 function begin2(ev,rail,hover){let cs=cards();if(!cs.length)return;let rt=rail.getBoundingClientRect(),off=L()?263:rt.left;
  st={hover,x0:ev.clientX,y0:ev.clientY,lock:false,armed:false,i:-1,n:cs.length,rl:rt.left,cx:cs.map(b=>off+(parseFloat(b.style.left)||0)+b.offsetWidth/2)};show(nearest(toX(ev.clientX)))}
 const railOf=ev=>{let r=ev.target.closest&&ev.target.closest('.arena.duel.v2 .handrail');return r&&!document.querySelector('.tapview,.handzoom')?r:null};
 document.addEventListener('pointerdown',ev=>{try{let rail=railOf(ev);if(!rail)return;if(st)end();begin2(ev,rail,false)}catch(e){}},true);
 document.addEventListener('pointermove',ev=>{try{
  if(ev.pointerType==='mouse'&&!ev.buttons){let rail=railOf(ev);if(!rail){if(st&&st.hover)end();return}if(!st)begin2(ev,rail,true)}
  if(!st)return;if(st.hover){show(nearest(toX(ev.clientX)));return}
  let dy=ev.clientY-st.y0;
  if(!st.lock&&-dy>LOCK&&st.i>=0){st.lock=true;st.lx=ev.clientX;clearTimeout(holdT);if(st.eff){st.eff=false;tip(st.i)}}
  else if(st.lock&&-dy<LOCK*.5){drop();paint();tip(st.i);hold()}
  if(st.lock)drag(ev.clientX-st.lx,dy);else{if(dy>0)st.y0=ev.clientY;show(nearest(toX(ev.clientX)))}}catch(e){}},true);
 document.addEventListener('pointerup',ev=>{try{let s=end();if(!s||s.i<0||s.hover)return;let b=cards()[s.i];if(!b)return;
  const stop=e=>{if(e.__lvOwn||!s.armed&&!(e.target.closest&&e.target.closest('.handrail')))return;e.stopPropagation();e.preventDefault()};document.addEventListener('click',stop,true);setTimeout(()=>document.removeEventListener('click',stop,true),450);
  if(!s.armed)return;   // 引き出していなければ、手札に戻るだけ
  let e=new MouseEvent('click',{bubbles:true,cancelable:true});e.__lvOwn=true;b.dispatchEvent(e)}catch(e){}},true);
 document.addEventListener('pointercancel',()=>{try{end()}catch(e){}},true);
 // Androidなどで長押しのメニューが出ると指の動きが途切れるので止める
 document.addEventListener('contextmenu',ev=>{if(ev.target.closest&&ev.target.closest('.arena.duel.v2 .handrail'))ev.preventDefault()},true);
 // カードの標準ドラッグが始まると指の動きが途切れるので止める
 document.addEventListener('dragstart',ev=>{if(ev.target.closest&&ev.target.closest('.arena.duel.v2 .handrail'))ev.preventDefault()},true);
 // 触っている間に盤面が描き直されても、持ち上げたままにする
 {const rd=render;render=function(){let r=rd.apply(this,arguments);try{if(st){if(cards().length!==st.n)end();else if(st.i>=0){paint();tip(st.i);if(st.lock){let a=st.armed;st.armed=null;let k=L()?(window.__lvK||1):1;drag(st.dx*k,st.dy*k)}}}}catch(e){}return r}}
}
// 調査用：URLに ?dbg を付けると、タッチした場所と、その下にある部品の名前を画面に出す
if(/[?&]dbg/.test(location.search)&&devOK()){let box=document.createElement('div');box.style.cssText='position:fixed;left:4px;bottom:4px;z-index:9999;max-width:70vw;padding:4px 8px;background:#000c;color:#0f0;font:11px/1.3 monospace;pointer-events:none;white-space:pre-wrap';
 addEventListener('load',()=>document.body.appendChild(box));
 for(const t of ['touchstart','pointerdown','click'])document.addEventListener(t,e=>{let x=e.touches?e.touches[0].clientX:e.clientX,y=e.touches?e.touches[0].clientY:e.clientY,el=document.elementFromPoint(x,y);
  box.textContent=t+' '+Math.round(x)+','+Math.round(y)+'\n target: '+(e.target&&e.target.className||e.target.tagName)+'\n under: '+(el?(el.tagName+'.'+el.className):'none')+'\n lv3:'+document.body.classList.contains('lv3on')+' k='+(window.__lvK||0).toFixed(2)+' busy='+(typeof busy!=='undefined'?busy:'?')+'\n'+box.textContent.split('\n').slice(0,8).join('\n')},true)}

// ストーリーの話一覧：まだ開いていない話（ボタンが無効）の上から指をすべらせると、iPhoneでスクロールが始まらないことがある。
// 無効のボタンを「押せない見た目のふつうのボタン」に置き換えて、どこから触ってもスクロールできるようにする
{const sm=storyMenu;storyMenu=function(){let r=sm.apply(this,arguments);try{document.querySelectorAll('.storymenu .ep-row[disabled]').forEach(b=>{b.removeAttribute('disabled');b.setAttribute('aria-disabled','true');b.onclick=e=>{e.preventDefault()}})}catch(e){}return r}}
