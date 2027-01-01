'use strict';
/* ===== 保存：遊ぶ人の端末に、自動で残す =====
   ブラウザーの二か所（localStorage と IndexedDB）に同じ記録を書き、片方が消えても戻せるようにする。
   別の端末へは「引き継ぎコード」で移せる */
const KEEP={K:'sumikage.save',db:null,ls:true,mem:{},up:0,js:'',ct:0,wt:0,
  /* ほかのページに埋め込まれて開かれているか（iPhoneでは、その形だと記録が残らない） */
  framed:(()=>{try{return window.top!==window.self}catch(e){return true}})(),
  ios:/iP(hone|ad|od)/.test(navigator.userAgent)||/Mac/.test(navigator.platform||'')&&navigator.maxTouchPoints>1,
  inapp:/ Line\/|Instagram|FBAN|FBAV|Twitter|MicroMessenger/i.test(navigator.userAgent),
  home:matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches||navigator.standalone===true,
  URL:'https://dnaito13004000-byte.github.io/desk_drone/sumikage/',
  gets(k){try{const v=localStorage.getItem(k);if(v!=null)return v}catch(e){this.ls=false}return this.mem[k]??null},
  sets(k,v){this.mem[k]=v;try{localStorage.setItem(k,v)}catch(e){this.ls=false}this.put(k,v)},
  open(){return new Promise(ok=>{let t=setTimeout(()=>ok(null),1800);const f=v=>{clearTimeout(t);ok(v)};try{const q=indexedDB.open('sumikage',1);q.onupgradeneeded=()=>q.result.createObjectStore('s');q.onsuccess=()=>f(q.result);q.onerror=q.onblocked=()=>f(null)}catch(e){f(null)}})},
  get(k){return new Promise(ok=>{if(!this.db)return ok(null);try{const q=this.db.transaction('s').objectStore('s').get(k);q.onsuccess=()=>ok(typeof q.result==='string'?q.result:null);q.onerror=()=>ok(null)}catch(e){ok(null)}})},
  put(k,v){if(!this.db)return;try{const t=this.db.transaction('s','readwrite');t.objectStore('s').put(v,k);t.onerror=e=>{e.preventDefault?.()}}catch(e){this.db=null}},
  parse(s){try{const j=JSON.parse(s||'null');return j&&typeof j==='object'&&typeof j.ch==='number'?j:null}catch(e){return null}},
  /* はじめに：二か所を見くらべて、新しい方を使う */
  async boot(){try{const t='sumikage.t';localStorage.setItem(t,'1');localStorage.removeItem(t)}catch(e){this.ls=false}this.db=await this.open();for(const k of[this.K,this.K+'.b']){const a=this.gets(k),b=await this.get(k),A=this.parse(a),B=this.parse(b);let v=null;if(A&&B)v=(B.at||0)>(A.at||0)?b:a;else v=A?a:B?b:null;if(v){this.mem[k]=v;if(v!==a)try{localStorage.setItem(k,v)}catch(e){this.ls=false}if(v!==b)this.put(k,v)}}this.up=1},
  /* 中身が変わった時だけ書く（古い画面が、新しい記録を上書きしないように） */
  core(d){const{at,...o}=d;return JSON.stringify(o)},
  save(d){if(!this.up)return;const c=this.core(d);d.at=Date.now();this.js=c;this.sets(this.K,JSON.stringify(d));if(!this.ps){this.ps=1;try{navigator.storage?.persist?.().catch?.(()=>{})}catch(e){}}this.chip()},
  hide(){if(this.up&&SAVE.d.rp&&begun()&&this.core(SAVE.d)!==this.js)SAVE.put()},
  /* 別の画面で進めた記録があれば、題の画面で読み直す */
  fresh(){if(!this.up||G.mode!=='title'||$('hznr').classList.contains('on'))return;let j=null;try{j=this.parse(localStorage.getItem(this.K))}catch(e){}if(j&&(j.at||0)>(SAVE.d.at||0)){this.mem[this.K]=JSON.stringify(j);this.use(j);toTitle()}},
  use(j){RSM.clr();SAVE.d={ch:0,hf:0,les:0,hq:0,best:{},done:0,rp:null,...j};RPG.init();RPG.calc();applyLook();HUB.b0=null;HR.gd=0;G.lessons={};PREP.f=PREP.it=PREP.cr=null;this.js=this.core(SAVE.d)},
  chip(){if(!/hub|result|end/.test(G.mode)||G.rt-this.ct<14&&this.ct)return;this.ct=G.rt||.01;const e=$('svd');e.className='';void e.offsetWidth;e.className='on'},
  /* いまの見かたで、記録がどうなるか */
  risk(){if(!this.ls&&!this.db)return'none';if(this.framed)return this.ios||/^((?!chrom|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent)?'gone':'frame';if(this.inapp)return'app';return''},
  /* ひとことで表した進みぐあい */
  sum(j){if(!j)return'';return j.done?'物語を終えた':j.ch>0||j.hf||j.les?`${CH[clamp(j.ch|0,0,6)].no}・${j.hf?'下':'上'}`:'はじまり'},
  when(t){if(!t)return'';const d=new Date(t),p=n=>String(n).padStart(2,'0');return`${d.getMonth()+1}月${d.getDate()}日 ${d.getHours()}:${p(d.getMinutes())}`},
  /* ---- 引き継ぎコード：縮めて、写しまちがいを見つける印を付ける ---- */
  enc(s){const B=new TextEncoder().encode(s),D=new Map(),O=[];let w='',n=256,i=0,acc=0,bits=0;for(let k=0;k<256;k++)D.set(String.fromCharCode(k),k);const out=c=>{const W=32-Math.clz32(256+i++);acc=acc*Math.pow(2,W)+c;bits+=W;while(bits>=8){const q=Math.pow(2,bits-8);O.push(Math.floor(acc/q));acc%=q;bits-=8}};
    for(const b of B){const c=String.fromCharCode(b),x=w+c;if(D.has(x))w=x;else{out(D.get(w));D.set(x,n++);w=c}}if(w)out(D.get(w));if(bits)O.push(Math.floor(acc*Math.pow(2,8-bits)));let t='';for(const v of O)t+=String.fromCharCode(v);return'SMK1-'+this.chk(B)+'-'+btoa(t).replace(/\+/g,'.').replace(/\//g,'_').replace(/=+$/,'')+'-'+B.length.toString(36)},
  dec(t){const m=/SMK1-([0-9a-z]{6})-([\w.]+)-([0-9a-z]+)/.exec(String(t).replace(/[\s\u200b\u2060]+/g,''));if(!m)throw new Error(/SMK1-/.test(t)?'コードが途中で切れています':'コードが見つかりません');const r=atob(m[2].replace(/\./g,'+').replace(/_/g,'/')),L=parseInt(m[3],36);if(!(L>0&&L<4e5))throw new Error('コードが途中で切れています');const D=[];for(let k=0;k<256;k++)D.push(String.fromCharCode(k));let p=0,acc=0,bits=0,i=0,o='',w=null;const rd=()=>{const W=32-Math.clz32(256+i++);while(bits<W){if(p>=r.length)return-1;acc=acc*256+r.charCodeAt(p++);bits+=8}const q=Math.pow(2,bits-W),c=Math.floor(acc/q);acc%=q;bits-=W;return c};
    while(o.length<L){const c=rd();if(c<0)break;let x;if(w===null)x=D[c];else{x=c<D.length?D[c]:c===D.length?w+w[0]:undefined;if(x!==undefined)D.push(w+x[0])}if(x===undefined)break;o+=x;w=x}const B=Uint8Array.from(o,c=>c.charCodeAt(0));if(B.length!==L||this.chk(B)!==m[1])throw new Error('コードが途中で切れているか、変わっています');const j=this.parse(JSON.stringify(this.cln(JSON.parse(new TextDecoder().decode(B)))));if(!j)throw new Error('記録の形がちがいます');j.ch=clamp(j.ch|0,0,6);return j},
  chk(B){let h=2166136261;for(const b of B){h^=b;h=Math.imul(h,16777619)}return(h>>>0).toString(36).padStart(7,'0').slice(-6)},
  /* よその人のコードに、あやしい文字が混ざっていても動かないようにする */
  cln(v,d=0){if(d>9)return null;if(typeof v==='string')return v.replace(/[<>&"'`\\]/g,'').slice(0,90);if(typeof v==='number')return Number.isFinite(v)?v:0;if(typeof v==='boolean'||v===null)return v;if(Array.isArray(v))return v.slice(0,800).map(q=>this.cln(q,d+1));if(typeof v==='object'){const o={};let n=0;for(const k of Object.keys(v)){if(++n>500)break;if(!/^[\w\-:.]{1,40}$/.test(k)||/^(__proto__|constructor|prototype)$/.test(k))continue;o[k]=this.cln(v[k],d+1)}return o}return null},
  /* ---- 画面 ---- */
  draw(){const r=this.risk(),d=SAVE.d,b=begun(),T={none:['bad','この見かたでは、記録を残せません。','プライベートブラウズを切るか、別のブラウザーで開いてください。'],gone:['bad','この見かたでは、閉じると記録が消えることがあります。','公開版で開くと残ります。ここまでの記録は、コードで持っていけます。'],frame:['mid','自動で残ります（このブラウザーの中だけ）。','公開版で開くと、より消えにくくなります。'],app:['mid','いま、ほかのアプリの中で開いています。','SafariやChromeで開くと、記録が残りやすくなります。'],'':['ok','自動で残ります。','この端末の、このブラウザーに入っています。']}[r];
    $('hzns').className=T[0];$('hzns').innerHTML='<b></b><span></span>';$('hzns').firstChild.textContent=T[1];$('hzns').lastChild.textContent=T[2];$('hznn').textContent=b?`${this.sum(d)}　${RANK[ST.tier]||''}${d.at?'　最後の記録 '+this.when(d.at):''}`:'まだ記録はありません';for(const i of['hznc','hznf'])$(i).disabled=!b;$('hzno').hidden=!(r==='gone'||r==='frame'||r==='app'||r==='none'&&this.framed);$('hzno').href=this.URL+'?openExternalBrowser=1';$('hznh').hidden=!(this.ios&&!this.home&&!this.framed&&!this.inapp);$('hznp').hidden=true;$('hznq').hidden=true;$('hznt').value='';$('hznm').textContent='';$('hznr').classList.remove('tk');{const t=MAMO.txt();$('hznl').hidden=!t;$('hznl').textContent=t}this.nx=null},
  show(){this.draw();$('hznr').classList.add('on')},
  say(t,bad){const e=$('hznm');e.textContent=t;e.className=bad?'bad':''},
  code(){return this.enc(JSON.stringify(SAVE.d))},
  async copy(){const c=this.code();let ok=false;try{await navigator.clipboard.writeText(c);ok=true}catch(e){}$('hznp').hidden=false;const t=$('hznt');t.value=c;if(!ok){t.focus();t.select();try{ok=document.execCommand('copy')}catch(e){}}this.say(ok?'コピーしました。メモなどに貼って、とっておけます。':'上のコードを長押しして、ぜんぶコピーしてください。')},
  async send(){const c=this.code(),n='墨影の記録.txt';if(navigator.share)try{await navigator.share({title:'墨影の記録',text:c});this.say('送りました。');return}catch(e){if(e.name==='AbortError')return}try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([c],{type:'text/plain'}));a.download=n;document.body.append(a);a.click();a.remove();this.say('ファイルに残しました。')}catch(e){this.copy()}},
  async paste(){$('hznp').hidden=false;const t=$('hznt');let s='';try{s=await navigator.clipboard.readText()}catch(e){}if(/SMK1-/.test(s)){t.value=s;this.check()}else{t.value='';t.focus();this.say('下の欄に、引き継ぎコードを貼ってください。')}},
  check(){try{const j=this.nx=this.dec($('hznt').value);this.say('');$('hznq').hidden=false;$('hznqt').textContent=`「${this.sum(j)}」${j.at?'（'+this.when(j.at)+'）':''}の記録に入れかえます。${begun()?'いまの記録は、しまっておきます。':''}`;$('hznp').hidden=true;$('hznr').classList.add('tk');$('hznt').blur();$('hznq').scrollIntoView({block:'nearest'})}catch(e){this.nx=null;$('hznq').hidden=true;if($('hznt').value.trim())this.say(e.message&&!/JSON|atob|encoded/.test(e.message)?e.message+'。':'コードを読めませんでした。',1)}},
  take(){const j=this.nx;if(!j)return;if(begun())this.sets(this.K+'.b',JSON.stringify(SAVE.d));this.use(j);SAVE.put();SFX.get();$('hznr').classList.remove('on');toTitle();$('svd').className='';void $('svd').offsetWidth;$('svd').className='on'}};
SAVE.put=function(){KEEP.save(this.d)};
$('hznb').onclick=()=>{audioStart();SFX.ok();KEEP.show()};$('hznc').onclick=()=>KEEP.copy();$('hznf').onclick=()=>KEEP.send();$('hzni').onclick=()=>KEEP.paste();$('hznt').addEventListener('input',()=>KEEP.check());$('hzny').onclick=()=>KEEP.take();$('hznx').onclick=()=>{SFX.ok();$('hznr').classList.remove('on')};
addEventListener('pagehide',()=>KEEP.hide());document.addEventListener('visibilitychange',()=>document.hidden?KEEP.hide():KEEP.fresh());addEventListener('storage',e=>{if(e.key===KEEP.K)KEEP.fresh()});
