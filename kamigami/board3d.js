// ==== 2026-12-20 立体盤面（board3d）====
// バトル画面をフィギュア＋石の盤の見た目にする。見た目だけで、ルール・数値・セーブ内容は変えない。
// 設定「立体の盤面」で切り替え（localStorage 'kamigami-board' が 'classic' のときは今までのカード表示）。
function isBoard3d(){try{return localStorage.getItem('kamigami-board')!=='classic'}catch(e){return true}}
function setBoard3d(v){try{v?localStorage.removeItem('kamigami-board'):localStorage.setItem('kamigami-board','classic')}catch(e){}}
function b3dApply(){
 let ar=document.querySelector('.arena.duel.v2');if(!ar)return;
 let on=isBoard3d();ar.classList.toggle('b3d',on);if(!on)return;
 // 盤の上下：相手のフィギュア列の上 〜 自分のフィギュア列の下
 let ag=ar.getBoundingClientRect(),fg=ar.querySelector('.zone.foe>.gods'),mg=ar.querySelector('.zone.mine>.gods');
 if(fg&&mg){let t=fg.getBoundingClientRect().top-ag.top-14,bt=mg.getBoundingClientRect().bottom-ag.top+10;ar.style.setProperty('--b3t',Math.round(t)+'px');ar.style.setProperty('--b3h',Math.max(80,Math.round(bt-t))+'px')}
 let hr=ar.querySelector('.handrail');if(hr)hr.style.setProperty('--hn',Math.max(4,hr.children.length));
 for(const u of ar.querySelectorAll('.unit')){if(!u.querySelector(':scope>.b3base')){let b=document.createElement('i');b.className='b3base';b.setAttribute('aria-hidden','true');u.insertBefore(b,u.firstChild)}}
}
{const rd=render;render=function(){let r=rd.apply(this,arguments);try{b3dApply()}catch(e){console.error(e)}return r}}
// 設定画面に「立体の盤面」を追加（設定を開き直したり切り替えたりしても残るように見張る）
{const so=settingsOpen;settingsOpen=function(){let r=so.apply(this,arguments);try{
 let o=document.querySelector('.settings-modal');if(!o)return r;
 const add=()=>{let inn=o.querySelector('.st-in');if(!inn||inn.querySelector('.st-board'))return;let on=isBoard3d();
  let row=document.createElement('div');row.className='st-row';
  row.innerHTML='<div class="st-txt"><b>立体の盤面</b><small>バトルの場を、傾けた盤の上にフィギュアが立つ見た目にします。オフにすると今までのカード表示に戻ります。遊び方やセーブ内容は変わりません。</small></div><button class="st-toggle st-board'+(on?' on':'')+'" role="switch" aria-checked="'+on+'" aria-label="立体の盤面"><i></i></button>';
  let first=inn.querySelector('.st-row');inn.insertBefore(row,first?first.nextSibling:inn.querySelector('.st-close'));
  row.querySelector('.st-board').onclick=()=>{setBoard3d(!isBoard3d());let b=row.querySelector('.st-board'),v=isBoard3d();b.classList.toggle('on',v);b.setAttribute('aria-checked',v);try{if(document.querySelector('.arena.duel'))render()}catch(e){}}};
 add();new MutationObserver(add).observe(o,{childList:true,subtree:true});
}catch(e){console.error(e)}return r}}
