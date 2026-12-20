// ==== 2026-12-20 操作ボタンを神殿の横へ／「進化可能」カットイン ====
// 見た目と演出だけ。ルール・数値・セーブ内容は変えない。
function dockSide(){
 let ar=document.querySelector('.arena.duel.v2');if(!ar)return;
 let fs=ar.querySelector('.zone.foe>.shrinerow'),ms=ar.querySelector('.zone.mine>.shrinerow');if(!fs||!ms)return;
 let a=ar.getBoundingClientRect(),t=fs.getBoundingClientRect().top-a.top,b=ms.getBoundingClientRect().bottom-a.top;
 ar.style.setProperty('--sbT',Math.round(t)+'px');ar.style.setProperty('--sbH',Math.max(92,Math.round(b-t))+'px');
 // 神力：自分の情報列（墓地｜効果｜デッキ）の高さに合わせて置く（dock からの相対位置）
 let vi=ar.querySelector('.zone.mine>.v2info'),mz=ar.querySelector('.near>.dock>.manazone');
 if(vi&&mz){let vr=vi.getBoundingClientRect();ar.style.setProperty('--mzT',Math.round(vr.top-a.top-t+(vr.height-mz.offsetHeight)/2)+'px');ar.style.setProperty('--mzW',(mz.offsetWidth+8)+'px')}
}
function dsToast(el,txt){document.querySelectorAll('.ds-toast').forEach(x=>x.remove());let r=el.getBoundingClientRect(),t=document.createElement('div');t.className='ds-toast';t.textContent=txt;
 t.style.left=Math.min(innerWidth-70,Math.max(70,r.left+r.width/2))+'px';t.style.top=Math.max(40,r.top-6)+'px';document.body.appendChild(t);setTimeout(()=>t.remove(),1500)}
document.addEventListener('click',e=>{try{if(!document.querySelector('.arena.duel'))return;
 let d=e.target.closest('.arena.duel .pile-deck');if(d){let f=d.classList.contains('mine')?p:c;dsToast(d,(f===p?'自分':'相手')+'の山札 残り'+f.deck.length+'枚');return}
 let h=e.target.closest('.arena.duel>.opp .ohand');if(h&&c)dsToast(h,'相手の手札 '+c.hand.length+'枚')}catch(err){}},true);
function evoCut(label,sub){
 if(window.__NOR||window.__autoBattle)return;
 document.querySelectorAll('.evo-cut').forEach(x=>x.remove());
 let o=document.createElement('div');o.className='evo-cut';o.setAttribute('aria-hidden','true');
 o.innerHTML='<i class="ec-rays"></i><i class="ec-band"></i><i class="ec-shine"></i><div class="ec-txt"><b>'+label+'</b><small>'+sub+'</small></div>';
 document.body.appendChild(o);setTimeout(()=>o.remove(),1800);
}
{let prev=false,lastP=null;const rd=render;render=function(){let r=rd.apply(this,arguments);try{
 dockSide();
 if(typeof p!=='undefined'&&p&&!ending){if(p!==lastP){lastP=p;prev=false}
  let now=turn===p&&!busy&&p.stage===0&&canEvolve(p);
  if(now&&!prev)evoCut('進化可能','主神が次の姿へ');prev=now}
}catch(e){console.error(e)}return r}}
addEventListener('resize',()=>{try{dockSide()}catch(e){}});
