// ==== 紋章：主神を選ぶ前に、5色の紋章から選ぶ（対戦・デッキ編成・スタートデッキで共通）====
// 主神が増えても、最初の画面はいつも5つのまま。色を足すときは EM に1行足す
(function(){
const EM=window.EMBLEMS=[
 {t:'天象',a:'raiga',c:'#8fb8ff',d:'守りと落雷'},
 {t:'烈火',a:'kagura',c:'#ff8a4a',d:'何度も攻める'},
 {t:'神秘',a:'oboro',c:'#c08bff',d:'倒れたものを力に'},
 {t:'大地',a:'kodama',c:'#7fd67a',d:'神力を育てる'},
 {t:'奔流',a:'hayate',c:'#5fd4ee',d:'止めて押し流す'}];
const src=e=>'art/emblem_'+e.a+'.webp?v=1';
window.emOf=t=>EM.find(e=>e.t===t);
window.emGods=t=>HERO_IDS.filter(i=>GOD_CARDS[i].type===t);
// 輪に並べた5つの紋章。fn＝押したときに呼ぶ関数の名前、have(主神id)＝持っているか
window.emRing=(fn,have)=>'<div class="em-ring" role="group" aria-label="紋章を選ぶ"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="33"/><path d="M50 17 69.4 76.7 18.6 39.8H81.4L30.6 76.7Z"/></svg>'
 +EM.map((e,i)=>{let G=emGods(e.t),n=G.filter(have).length;return '<button class="em-b p'+i+(n?'':' none')+'" style="--ec:'+e.c+'" onclick="'+fn+'(\''+e.t+'\')" aria-label="'+e.t+'　主神'+n+'柱"><img src="'+src(e)+'" alt="" width="240" height="240"><b>'+e.t+'</b><small>'+(n?e.d:'パックで出会える')+'</small></button>'}).join('')+'</div>';
// 選んだあとに上へ置く、横一列の紋章（ここから別の色へ移れる）
window.emBar=(fn,cur)=>'<div class="em-bar" role="tablist" aria-label="紋章">'+EM.map(e=>'<button role="tab" aria-selected="'+(e.t===cur)+'" aria-label="'+e.t+'" style="--ec:'+e.c+'" onclick="'+fn+'(\''+e.t+'\')"><img src="'+src(e)+'" alt=""><b>'+e.t+'</b></button>').join('')+'</div>';
})();
