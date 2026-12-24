// ==== 2026-12-22 先読み：遊んでいる途中で「準備」が入ってカクつかないよう、最初にまとめて済ませる ====
// ・アプリを開いた直後：よく使う絵と3Dの部品を読む（最大3秒。終わらなければ続きは裏で）
// ・対戦の開始直前：その対戦で使うカード・演出の絵を展開し、3Dを試し描きする（最大3秒）
(function(){
const FX=['slash.webp?v=2','impact.webp?v=2','atk_fire.webp?v=1','atk_water.webp?v=1','atk_nature.webp?v=1','atk_dark.webp?v=1','bolt.webp?v=1','guard.webp?v=1','heal.webp?v=1','rock.webp?v=1','fox.webp?v=1','evolve.webp?v=1'].map(x=>'art/fx_'+x).concat('art/bolt.webp','art/shrine.webp');
// 読むだけ（通信の先回り）。絵を持ち続けるとメモリが膨らむので、参照は残さない
const load=src=>new Promise(r=>{let i=new Image();i.decoding='async';i.onload=i.onerror=()=>r(i);i.src=src});
// すぐ使う絵だけ、展開まで済ませる
const img=src=>load(src).then(i=>i.decode?i.decode().catch(()=>{}):0);
// jobs がすべて終わるか、cap ミリ秒たったら進む。bar に進み具合を出す
function run(jobs,cap,bar){let n=0,all=jobs.length||1;const up=()=>{n++;if(bar)bar.style.transform='scaleX('+Math.min(1,n/all)+')'};
 return Promise.race([Promise.all(jobs.map(j=>Promise.resolve(j).then(up,up))),new Promise(r=>setTimeout(r,cap))])}
// 3Dの部品は、起動時は通信だけ済ませる（組み立ては対戦や3D画面に入るとき）
const three=()=>{try{return window.G3&&G3.can()?fetch('vendor/three.module.min.js').then(r=>r.blob()).catch(()=>0):0}catch(e){return 0}};
const cardSrcs=ks=>{let h='';for(const k of ks)try{h+=ucard(k,{})}catch(e){}return [...h.matchAll(/src="([^"]+)"/g)].map(m=>m[1])};

window.bootGame=async function(){
 let box=document.querySelector('.boot');
 if(box&&!box.querySelector('.ld'))box.insertAdjacentHTML('beforeend','<span class="ld"><i></i></span>');
 try{
  // まず最初に見える画面の絵。初めての人は10柱のカード、2回目からはホームの絵
  let first=save.starterDeckDone?['art/home-hero-sq.webp']:(SET_ALL.heroes||[]).flatMap(id=>[...gcard(id,0).matchAll(/src="([^"]+)"/g)].map(m=>m[1]));
  let rest=['art/battle-bg.jpg','art/battle-bg-3d.webp?v=1','cards/card_back.webp',...FX];try{rest.push(...cardSrcs((save.deck&&save.deck.cards)||[]))}catch(e){}
  let bar=box&&box.querySelector('.ld i');
  if(save.starterDeckDone)await run([...new Set(first)].map(img).concat([...new Set(rest)].map(load),three()),3000,bar);
  else{await run([...new Set(first)].map(img),3000,bar);[...new Set(rest)].forEach(load);three()}
 }catch(e){console.error(e)}
 if(!box||document.body.contains(box))home();setTimeout(()=>{try{window.V3&&V3.fetch()}catch(e){}},1500)};

// 対戦の開始直前（intro.js から呼ばれる）
window.battlePrep=async function(){
 let o=document.createElement('div');o.className='prep';o.setAttribute('role','status');o.innerHTML='<b>対戦の準備中</b><span class="ld"><i></i></span>';document.body.appendChild(o);
 try{let S=new Set(FX);try{S.add('cards/card_back.webp');if(window.V3&&V3.tilt())S.add('art/battle-bg-3d.webp?v=1');
   cardSrcs([...p.deck,...p.hand,...c.deck,...c.hand,...p.shrines,...c.shrines]).forEach(s=>S.add(s));
   let h='';for(const f of [p,c])for(const st of [0,1,2])h+=gcard(f.id,st);[...h.matchAll(/src="([^"]+)"/g)].forEach(m=>S.add(m[1]))}catch(e){}
  let g=0;try{g=window.G3&&G3.prep?G3.prep(true):0;if(window.V3)g=Promise.resolve(g).then(()=>V3.prep())}catch(e){}
  await run([...S].map(load).concat(g),3000,o.querySelector('.ld i'))}catch(e){console.error(e)}
 o.classList.add('out');setTimeout(()=>o.remove(),260)};
// ホームに戻ったら、対戦で読んだカード絵を手放す（対戦を重ねるほど重くなるのを防ぐ）
{const h=home;home=function(){try{_preImgs.clear()}catch(e){}return h.apply(this,arguments)}}
})();
