// ==== ストーリーバトルの整理：案内を小さく・短く・重ねない ====
(function(){
const style=document.createElement('style');
style.textContent=`
.ep-hint{top:auto!important;bottom:calc(150px + env(safe-area-inset-bottom))!important;
 width:min(88vw,340px)!important;grid-template-columns:38px 1fr!important;
 padding:6px 10px 6px 5px!important;border-radius:12px!important;opacity:.96}
.ep-hint img{width:38px!important;height:38px!important}
.ep-hint p{font-size:12px!important;line-height:1.45!important}
.ep-modal .em-in{width:min(84vw,320px)!important;padding:14px 14px 12px!important}
.ep-modal img{width:52px!important;height:52px!important}
.ep-modal p{font-size:13px!important}
`;
document.head.appendChild(style);

// ゼウスのひとこと：4秒で消える。モーダル表示中は出さない
{const eh=epHint;epHint=function(html,key){
 if(document.querySelector('.ep-modal,.cm-splash'))return;
 let r=eh.apply(this,arguments);
 let o=document.querySelector('.ep-hint');
 if(o)setTimeout(()=>{o.classList.add('out');setTimeout(()=>o.remove(),350)},4000);
 return r}}

// 同じ説明モーダルは二度目から出さない（話をまたいでも記録）
{const em=epModal;epModal=function(html,ok){
 let key='m'+[...String(html)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
 save.epModalSeen=save.epModalSeen||{};
 if(save.epModalSeen[key]){if(ok)ok();return}
 save.epModalSeen[key]=1;persist();
 return em.apply(this,arguments)}}
})();

// 案内中も通常バトルと同じく、カードを選ぶと拡大表示が出る。光らせる場所は拡大表示のボタンに合わせる
(function(){
 const tvBtn=sel=>{
  if(!document.querySelector('.tapview')||!sel)return sel;
  let a=[...document.querySelectorAll(sel)].find(x=>x.getClientRects().length);
  if(!a)return sel;
  let txt=a.textContent.trim();
  let b=[...document.querySelectorAll('.tapview .tv-btns button')].find(x=>x.textContent.trim()===txt);
  if(b){b.dataset.tut='1';return '.tapview .tv-btns button[data-tut="1"]'}
  return sel;
 };
 const pt=playTarget;playTarget=function(){return tvBtn(pt.apply(this,arguments))};
 const at=attackTargetFor;attackTargetFor=function(){return tvBtn(at.apply(this,arguments))};
 if(typeof epAtk==='function'){const ea=epAtk;epAtk=function(){return tvBtn(ea.apply(this,arguments))}}
})();
