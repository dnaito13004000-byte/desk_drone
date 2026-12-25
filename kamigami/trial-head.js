// お試し版（使い手の技）：本編の記録には触らない。読むのは音と3Dの設定だけで、書き込みはこのページの中だけに残す
(function(){
const S=Storage.prototype,g=S.getItem,mem={};let snd=null;
try{snd=(JSON.parse(g.call(localStorage,'kamigami-v1')||'null')||{}).sound}catch(e){}
mem['kamigami-v1']=JSON.stringify(Object.assign({packs:0,cards:[],pending:[],starterDeckDone:true,tutorialDone:true,epModalSeen:true,tickets:0},snd?{sound:snd}:{}));
mem['kamigami-admin']=null;mem['kamigami-v1-split']='1';
S.getItem=function(k){return this===window.sessionStorage?g.call(this,k):k in mem?mem[k]:/^kamigami-(3d|amb|fxamt|atkcam|lite)/.test(k)||/lite/.test(k)?g.call(this,k):null};
const s=S.setItem;S.setItem=function(k,v){if(this===window.sessionStorage)return s.call(this,k,v);mem[k]=String(v)};
const r=S.removeItem;S.removeItem=function(k){if(this===window.sessionStorage)return r.call(this,k);mem[k]=null};
window.__trial=true;
})();
