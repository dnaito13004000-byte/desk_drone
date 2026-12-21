// ==== 2026-12-21 横画面のバトル画面（lv3）====
// 横向きのときだけ .lv3 を付け、左右のパネルを足す。見た目だけで、ルール・数値・セーブは変えない。
function lvOn(){return innerWidth>innerHeight&&innerHeight<=600}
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

// 手札を触ると大きく表示。指をすべらせると、指の下のカードに切り替わる（縦画面・横画面とも）。すべらせたあと離したときはカードを使う画面は開かない
{let st=null;
 const L=()=>document.body.classList.contains('lv3on');
 const ar=()=>document.querySelector('.arena.duel.v2');
 const cards=()=>{let a=ar();return a?[...a.querySelectorAll('.handrail>.spell')]:[]};
 const peekEl=()=>{if(L()){let a=ar();if(!a)return null;let e=a.querySelector(':scope>.lv-peek');if(!e){e=document.createElement('div');e.className='lv-peek';a.appendChild(e)}return e}
  let e=document.querySelector('body>.pv-peek');if(!e){e=document.createElement('div');e.className='pv-peek';e.setAttribute('aria-hidden','true');document.body.appendChild(e)}return e};
 const toX=x=>L()?(x-(window.__lvX||0))/(window.__lvK||1):x;
 function show(i){if(!st||st.i===i)return;st.i=i;let cs=cards();cs.forEach((b,j)=>b.classList.toggle('lv-on',j===i));
  let k=p.hand[i],e=peekEl();if(k==null||!e){if(e)e.classList.remove('on');return}
  e.innerHTML=ucard(/^g\d+$/.test(k)?+k.slice(1):k);
  if(L()){lvPeeking=true;document.body.classList.add('lv-peeking');e.style.left=Math.max(200,Math.min(560,st.cx[i]))+'px';e.style.top='330px';
   lvFocus={k:'h',i};let d=ar().querySelector(':scope>.lv-det');if(d){let h=lvDetail();d.innerHTML=h;d.__h=h}}
  else{let w=Math.min(230,innerWidth*.52);e.style.width=w+'px';e.style.left=Math.max(w/2+8,Math.min(innerWidth-w/2-8,st.cx[i]))+'px';e.style.top=(st.top-10)+'px'}
  e.classList.add('on')}
 function nearest(x){let best=-1,bd=1e9;st.cx.forEach((c,j)=>{let d=Math.abs(c-x);if(d<bd){bd=d;best=j}});return best}
 function end(){if(!st)return;cards().forEach(b=>b.classList.remove('lv-on'));lvPeeking=false;document.body.classList.remove('lv-peeking');
  document.querySelectorAll('.lv-peek,.pv-peek').forEach(e=>e.classList.remove('on'));let s=st;st=null;return s}
 document.addEventListener('pointerdown',ev=>{try{let rail=ev.target.closest('.arena.duel.v2 .handrail');if(!rail||document.querySelector('.tapview'))return;
  let cs=cards();if(!cs.length)return;let rt=rail.getBoundingClientRect();
  st={x0:ev.clientX,y0:ev.clientY,slid:false,i:-1,top:rt.top,cx:cs.map(b=>{if(L()){let w=parseFloat(getComputedStyle(b).width)||53;return 263+(parseFloat(b.style.left)||0)+w/2}let r=b.getBoundingClientRect();return r.left+r.width/2})};
  show(nearest(toX(ev.clientX)))}catch(e){}},true);
 document.addEventListener('pointermove',ev=>{try{if(!st)return;if(Math.abs(ev.clientX-st.x0)+Math.abs(ev.clientY-st.y0)>10)st.slid=true;show(nearest(toX(ev.clientX)))}catch(e){}},true);
 // 指を離したら、そのとき大きく出ていたカードを選ぶ（タップでも、すべらせてからでも1回で決まる）
 document.addEventListener('pointerup',ev=>{try{let s=end();if(!s||s.i<0)return;let b=cards()[s.i];if(!b)return;
  const stop=e=>{if(e.__lvOwn)return;e.stopPropagation();e.preventDefault()};document.addEventListener('click',stop,true);setTimeout(()=>document.removeEventListener('click',stop,true),450);
  let e=new MouseEvent('click',{bubbles:true,cancelable:true});e.__lvOwn=true;b.dispatchEvent(e)}catch(e){}},true);
 document.addEventListener('pointercancel',()=>{try{end()}catch(e){}},true);
}
// 調査用：URLに ?dbg を付けると、タッチした場所と、その下にある部品の名前を画面に出す
if(/[?&]dbg/.test(location.search)){let box=document.createElement('div');box.style.cssText='position:fixed;left:4px;bottom:4px;z-index:9999;max-width:70vw;padding:4px 8px;background:#000c;color:#0f0;font:11px/1.3 monospace;pointer-events:none;white-space:pre-wrap';
 addEventListener('load',()=>document.body.appendChild(box));
 for(const t of ['touchstart','pointerdown','click'])document.addEventListener(t,e=>{let x=e.touches?e.touches[0].clientX:e.clientX,y=e.touches?e.touches[0].clientY:e.clientY,el=document.elementFromPoint(x,y);
  box.textContent=t+' '+Math.round(x)+','+Math.round(y)+'\n target: '+(e.target&&e.target.className||e.target.tagName)+'\n under: '+(el?(el.tagName+'.'+el.className):'none')+'\n lv3:'+document.body.classList.contains('lv3on')+' k='+(window.__lvK||0).toFixed(2)+' busy='+(typeof busy!=='undefined'?busy:'?')+'\n'+box.textContent.split('\n').slice(0,8).join('\n')},true)}

// ストーリーの話一覧：まだ開いていない話（ボタンが無効）の上から指をすべらせると、iPhoneでスクロールが始まらないことがある。
// 無効のボタンを「押せない見た目のふつうのボタン」に置き換えて、どこから触ってもスクロールできるようにする
{const sm=storyMenu;storyMenu=function(){let r=sm.apply(this,arguments);try{document.querySelectorAll('.storymenu .ep-row[disabled]').forEach(b=>{b.removeAttribute('disabled');b.setAttribute('aria-disabled','true');b.onclick=e=>{e.preventDefault()}})}catch(e){}return r}}
