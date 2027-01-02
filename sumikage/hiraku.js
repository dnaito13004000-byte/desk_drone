'use strict';
/* ===== 開く：荒れ寺の場所は、物語と一緒に一つずつ増える =====
   op=もう開いた場所、tt=もう教わった場所 */
const HRK=['e','f','u','a','l','b'];
const HR={q:null,
  bit(k){return 1<<HRK.indexOf(k==='c'?'f':k)},
  /* 前の版から続ける人は、ぜんぶ開いたままにする */
  get op(){const s=SAVE.d;if(s.op===undefined)s.op=s.ch>0||s.done||Object.keys(s.ms||{}).length||s.hf>0&&s.hq>0&&!s.nw?63:0;return s.op},
  open(k){return k==='go'||k==='t'||k==='m'||!!(this.op&this.bit(k))},
  /* 開く条件 */
  met(k){const s=SAVE.d,c=s.ch,ms=Object.values(s.ms||{}).some(m=>m.n>0),all=s.done||0;return all||({e:c>0||s.hf>0,f:c>0||ms,u:c>0||MS.tg(0)>1,a:c>0,l:c>1||c===1&&s.hf>0,b:c>1})[k]},
  due(){return HRK.find(k=>!this.open(k)&&this.met(k))},
  /* 拠点にもどるたび、新しく開く場所がないか見る */
  chk(){if(this.q||TUT.on||G.talk||!HUB.g)return;const k=this.due();if(k){G.later(.55,()=>{if(G.mode==='hub'&&!G.talk&&$('hub').classList.contains('on')&&!this.q&&this.due()===k)this.show(k)});return}
    G.later(.5,()=>{if(G.mode!=='hub'||G.talk||TUT.on||this.q||HUB.zm||!$('hub').classList.contains('on'))return;const n=HRK.find(k=>this.open(k)&&this.gd&this.bit(k)&&!this.done(k));if(n){const q=HRT[n];TUT.run('g'+n,[{who:q.who,t:q.go,on:()=>$('hsp').querySelector(`[data-h="${n}"]`),tap:1}])}else if(MS.use()&&!this.done('m')&&this.gd)TUT.run('gm',[{who:'gensai',t:'支度はできた。鳥居をくぐって、行き先を選べ。',on:()=>$('hsp').querySelector('[data-h=go]'),tap:1}])})},
  gd:0,
  done(k){return!!((SAVE.d.tt|0)&(k==='m'?64:this.bit(k)))},mark(k){SAVE.d.tt=(SAVE.d.tt|0)|(k==='m'?64:this.bit(k));SAVE.put()},
  /* 寄って、煙の中から現れて、ひとこと */
  show(k){const q=TERA.find(x=>x.k===k),o=HUB.sp[k],H=HRT[k];this.q={k,t:0,o,q};HUB.cz={q};$('hub').classList.add('zm');SFX.swish();CINE.want([H.who])},
  step(dt){const Q=this.q;if(!Q)return;Q.t+=dt;const{o,q}=Q;if(!Q.a&&Q.t>.75){Q.a=1;const s=s7+q.x,y=q.y+q.b[1]*.45;o.visible=true;SFX.puff();SFX.boom();G.jolt(.35,0,.7);for(let i=0;i<3;i++)FX.splash(s+R(-.5,.5),y+R(-.3,.4),14,'dust',4,0,.5);FX.splash(s,y,22,'gold',6,0,.14);SAVE.d.op=this.op|this.bit(Q.k);this.gd|=this.bit(Q.k);SAVE.put();HUB.draw();$('hub').classList.add('zm')}
    if(Q.a){const u=clamp((Q.t-.75)/.45),b=1+1.7*Math.pow(u-1,3)+.7*Math.pow(u-1,2)*1.0;o.scale.setScalar(Math.max(.02,u>=1?1:b))}
    if(Q.a&&!Q.b&&Q.t>1.25){Q.b=1;SFX.up();banner('新しい場所',q.nm)}
    if(Q.b&&!Q.c&&Q.t>2.5){Q.c=1;say(HRT[Q.k].say,()=>{this.q=null;HUB.cz=null;$('hub').classList.remove('zm');HUB.draw();this.chk()})}},
  /* はじめて入ったページなら、触りながら教わる */
  first(t){const k=t==='c'?'f':t;if(window.NOTUT||TUT.on||!HRT[k]||this.done(k)||!this.open(k))return;const S=HRT[k].steps();if(!S){this.mark(k);return}TUT.run(k,S,()=>{this.mark(k);SFX.hen();if(k!=='m')banner('会得',HRT[k].nm)})}};
/* ---- 足りない分は、教える人がくれる ---- */
const GV={m(c){for(const k in c)RPG.d.mt[k]=Math.max(RPG.mt(k),c[k])},su(n){RPG.d.sumi=Math.max(RPG.d.sumi,n)},st(n){RPG.d.st=Math.max(RPG.d.st,n)}};
const pq=s=>()=>$('prep').querySelector(s);
const HRT={
 e:{who:'gensai',nm:'装備',go:'武具掛けに、触ってみろ。',say:[['gensai','拾った品を、置きっぱなしにするな。寺のすみに、武具掛けがあった。'],['hero','わ、ほんとだ。……ほこりだらけだ。'],['gensai','身につけた物は、ここに並ぶ。毎日、見ておけ。']],
  steps(){const d=RPG.d;let q=d.bag.find(x=>x.tu);if(!q){q=RPG.make('h',1,2);q.nm='初陣の鉢金';q.tu=1;d.bag.push(q);RPG.calc();RPG.put()}if(d.eq.h===q.id){d.eq.h=null;RPG.calc()}PREP.sl='k';PREP.it=null;drawPrep();
   return[{who:'gensai',t:'鉢金を、ひとつやろう。赤い点が「今より強い品がある」印だ。「頭」に触れ。',on:pq('[data-sl=h]'),tap:1},
    {who:'gensai',t:'持っている品が、絵で並ぶ。触ると、強さが見える。',on:pq(`[data-it="${q.id}"]`),tap:1},
    {who:'gensai',t:'棒が長いほど強い。▲の数字は、いまより上がる分だ。',on:pq('.dt .sb')},
    {who:'gensai',t:'よければ、身につけろ。',on:pq(`[data-eq="${q.id}"]`),tap:1},
    {who:'gensai',t:'下の四つが、いまの強さだ。切れ味、攻撃、守り、体力。姿も、ちゃんと変わったな。',on:()=>$('pnr')}]}},
 f:{who:'rikishi',nm:'鍛冶',go:'炉に、触ってみな。',say:[['rikishi','おう、ちいさいの！　寺の裏に、古い炉が埋まっとったぞ。'],['rikishi','掘り出して、火を入れてやった。素材を持ってくれば、わしが打ち方を教えたる。'],['hero','岩鉄さん、鍛冶もできるの！？'],['rikishi','力仕事は、だいたいできる。']],
  steps(){const d=RPG.d,c=RCP.find(c=>c.id==='kbi'&&!d.bag.some(q=>q.rc===c.id))||RCP.find(c=>c.t==='k'&&c.r<2&&!d.bag.some(q=>q.rc===c.id))||RCP.find(c=>c.r<2&&!d.bag.some(q=>q.rc===c.id));if(!c)return null;GV.m(c.m);GV.su(c.su+70);GV.st(c.st+8);PREP.tab='c';PREP.cf='';PREP.cr=null;drawPrep();
   return[{who:'rikishi',t:'ここが「作る」だ。赤い「作」の札が付いた物は、いま作れる。素材は、わしが足しといた。',on:pq(`[data-cr="${c.id}"]`),tap:1},
    {who:'rikishi',t:'要る素材は、ここに並ぶ。緑の枠なら足りとる。赤い枠なら、まだ足りん。',on:pq('.nds2')},
    {who:'rikishi',t:'よし。打ってみろ！',on:pq(`[data-mk="${c.id}"]`),tap:1},
    {who:'rikishi',t:'ええ音じゃ！　次は「錬成」。持っとる品を、鍛えて強くする所だ。',on:()=>$('ptab').querySelector('[data-t=f]'),tap:1},
    {who:'rikishi',t:'いま打った品に、触ってみな。',on:()=>{const q=d.bag.find(q=>q.rc===c.id);return q&&$('prep').querySelector(`[data-fi="${q.id}"]`)},tap:1},
    {who:'rikishi',t:'鍛えるほど、切れ味が上がる。紅蓮丸の旦那の肌を斬るには、<b>25</b> は要るぞ。',on:pq('.fo[data-fg]'),tap:1,pre(){const q=d.bag.find(q=>q.rc===c.id);if(q){GV.m(RPG.fmt(q));GV.su(RPG.fcost(q));GV.st(RPG.fst(q));PREP.f=q.id;drawPrep()}}},
    {who:'rikishi',t:'できた品は「装備」で身につけろよ。作っただけじゃ、斬れんからな。',on:()=>$('ptab').querySelector('[data-t=e]')}]}},
 u:{who:'gensai',nm:'修行',go:'木人の前に立て。',say:[['gensai','手形が二枚か。……体のほうが、追いついておらぬな。'],['gensai','木人を立てておいた。倒した敵の数だけ、墨がたまる。それを、力に変えろ。']],
  steps(){const d=RPG.d,k=['hp','atk','slow','grd'].find(k=>d.up[k]<5);if(!k)return null;GV.su(UCOST[d.up[k]]);drawPrep();
   return[{who:'gensai',t:'戦うと、墨がたまる。ここで使う墨だ。',on:()=>$('psu').parentNode},
    {who:'gensai',t:'金の枠は、いま上げられる印だ。まずは、ひとつ。',on:pq(`[data-up="${k}"]`),tap:1},
    {who:'gensai',t:'目盛りがひとつ点いた。五つまで上がるが、先へ行くほど、墨が多く要る。',on:pq(`[data-up="${k}"] i`)},
    {who:'gensai',t:'下には、教えた稽古が並ぶ。忘れたら、いつでもやり直せ。',on:pq('.lc')}]}},
 a:{who:'guren',nm:'必殺',go:'祭壇の珠に、触れてみろ。',say:[['guren','よう、小僧。約束どおり、珠は返した。……で、置く場所がねえだろ。'],['guren','縁側に、祭壇を組んでやったぞ。五つそろえば、ぜんぶ灯る。'],['hero','（鬼って、器用なんだ……）'],['guren','聞こえてるぞ。']],
  steps(){const A=RPG.arts(),k=Object.keys(ART).find(k=>A.includes(k));if(!k)return null;drawPrep();
   return[{who:'guren',t:'取り戻した珠は、色が付く。触れば、その忍術を使えるようになる。',on:pq(`[data-ar="${k}"]`),tap:1},
    {who:'guren',t:'どんな技かは、ここに出る。',on:()=>$('pnr')},
    {who:'guren',t:'戦いの最中、右下の<b>忍術の印</b>が赤く満ちたら、押せ。……おれの炎だ。弱いわけがねえ。',on:pq(`[data-ar="${k}"]`)}]}},
 l:{who:'kogane',nm:'身なり',go:'羽織に、触ってみて？',say:[['kogane','あら。その羽織、ずいぶん汚れてるのね。'],['kogane','縁側に、着替えを掛けておいたわ。似合う色を、選びなさいな。'],['hero','え、でも、忍びは目立たないほうが……。'],['kogane','だれも、見えない忍びのことなんて、ほめないわよ？']],
  steps(){const p=PRG(),i=LKC.findLastIndex(c=>c[2]<=p);drawPrep();return[{who:'kogane',t:'鍵の付いていない色なら、どれでも着られるわ。これなんて、どう？',on:pq(`[data-lk="c${i}"]`),tap:1},
    {who:'kogane',t:'うん、いいじゃない。帯も選べるのよ。巻を進めると、色が増えていくわ。',on:pq('[data-lk=h0]')}]}},
 b:{who:'warabe',nm:'絵巻',go:'まきもの、さわって！',say:[['warabe','ねえねえ！　これ、ぼくがかいたの！'],['hero','わあ……。会った人が、みんな、いる。'],['warabe','まだ会ってない人は、まっくろにしといた！']],
  steps(){PREP.bk=0;drawPrep();return[{who:'warabe',t:'会った人の絵に、さわってみて！',on:pq('[data-bk="0"]'),tap:1},
    {who:'warabe',t:'弱点も書いてあるよ！　こまったら、ここを見てね。',on:pq('.bd p:nth-of-type(2)')},
    {who:'warabe',t:'おはなしも、もういちど見られるの！',on:pq('[data-st]')}]}},
 m:{who:'gensai',nm:'地図',steps(){const n=MS.list(0).find(k=>MS.open_(k)&&MSN[k].tg&&!MS.n(k))||'yoru';return[{who:'gensai',t:'峠の地図だ。赤い点が、まだ終えていない場所。ひとつ、触ってみろ。',on:()=>$('mapn').querySelector(`[data-n="${n}"]`),tap:1},
    {who:'gensai',t:'遊び方と、手に入る素材が、ここに出る。作りたい物に合わせて、行き先を選べ。',on:()=>$('mapi')},
    {who:'gensai',t:'手形を<b>三枚</b>集めると、鬼の門が開く。……あせるな。支度のない者から、倒れていく。',on:()=>$('mtg')}]}}};
/* ===== 触って教わる：まわりを暗くして、押す所だけ開ける ===== */
const TF={gensai:[.485,.37,255],rikishi:[.435,.30,265],guren:[.43,.27,245],kogane:[.545,.31,300],warabe:[.43,.34,165]};
const TUT={on:null,
  run(id,S,cb){if(window.NOTUT||!S||!S.length)return;this.on={id,S,i:-1,cb,t:0};$('tut').classList.add('on');this.next()},
  stop(){if(!this.on)return;this.on=null;$('tut').classList.remove('on')},
  next(){const T=this.on;if(!T)return;T.i++;T.t=0;T.hit=0;if(T.i>=T.S.length){const cb=T.cb;this.stop();cb&&cb();return}const s=T.S[T.i];s.pre&&s.pre();const e=s.on&&s.on();if(e)this.see(e);$('tutx').innerHTML=s.t;$('tutn').textContent=NAME[s.who]||'';$('tutg').hidden=!!s.tap;const im=$('tutf');if(im.dataset.w!==s.who){im.dataset.w=s.who;im.src='';const f=TF[s.who]||BF[s.who];im.style.setProperty('--fx',f[0]*100+'%');im.style.setProperty('--fy',f[1]*100+'%');im.style.height=(TF[s.who]?f[2]:(f[3]||3)*72)+'%';CINE.img(s.who).then(u=>{if(im.dataset.w===s.who&&u)im.src=u})}$('tutb').classList.remove('in');void $('tutb').offsetWidth;$('tutb').classList.add('in');this.key='';if(T.i)SFX.page();this.place()},
  /* 画面を回していても、舞台の中の座標になおす */
  rect(e){const r=e.getBoundingClientRect(),s=stage.getBoundingClientRect();return ROT?[r.top-s.top,s.right-r.right,r.height,r.width]:[r.left-s.left,r.top-s.top,r.width,r.height]},
  /* 送れる入れ物の中にあるなら、全部見える所まで送る */
  see(e){const f=DS.find(e.parentElement);if(!f)return;const[L,ax]=f,a=this.rect(e),b=this.rect(L),p=8,lo=a[ax]-b[ax]-p,hi=a[ax]+a[ax+2]-b[ax]-b[ax+2]+p,k=ax?'scrollTop':'scrollLeft';if(lo<0||a[ax+2]>b[ax+2])L[k]+=lo;else if(hi>0)L[k]+=hi},
  step(dt){const T=this.on;if(!T)return;T.t+=dt;this.place()},
  place(){const T=this.on,s=T.S[T.i],e=s.on&&s.on(),q=$('tut');let r=e&&e.offsetParent!==null?this.rect(e):null;if(r&&e.classList.contains('hs')){const v=this.rect(e.firstElementChild),b=Math.max(r[1]+r[3],v[1]+v[3]),t=Math.min(r[1],v[1]);r=[r[0],t,r[2],b-t]}if(r&&(r[2]<4||r[3]<4))r=null;const k=r?r.map(v=>Math.round(v)).join():'-';if(k===this.key)return;this.key=k;q.classList.toggle('no',!r);if(!r){$('tutb').style.cssText='left:50%;top:50%;translate:-50% -50%';return}
    const p=7,W=VW,H=VH,x=Math.max(2,r[0]-p),y=Math.max(2,r[1]-p),w=Math.min(W-x-2,r[2]+p*2),h=Math.min(H-y-2,r[3]+p*2),B=q.children,S=(i,a,b,c,d)=>{const z=B[i].style;z.left=a+'px';z.top=b+'px';z.width=Math.max(0,c)+'px';z.height=Math.max(0,d)+'px'};S(0,0,0,W,y);S(1,0,y+h,W,H-y-h);S(2,0,y,x,h);S(3,x+w,y,W-x-w,h);S(4,x,y,w,h);q.classList.toggle('tap',!!s.tap);
    const b=$('tutb').style,up=y+h/2>H*.52,bw=Math.min(W*.50,430),L0=Math.max(10,SAFE[0]-6),R0=Math.max(10,SAFE[1]-6),cx=clamp(x+w/2-bw/2,L0,W-bw-R0);b.translate='none';b.width=bw+'px';const bh=$('tutb').offsetHeight||90,room=up?y-14:H-y-h-14;if(room>=bh+4){b.left=cx+'px';b.top=(up?Math.max(6,y-bh-14):y+h+14)+'px'}else{/* 上下に空きがない時は、横へ */const R_=W-x-w;b.left=(R_>bw+16?x+w+14:x>bw+16?x-bw-14:cx)+'px';b.top=clamp(y+h/2-bh/2,6,H-bh-6)+'px';if(!(R_>bw+16||x>bw+16))b.top=up?'6px':(H-bh-6)+'px'}
    {const z=$('tuts'),B=$('tutb');z.classList.remove('tp');const hit=(l,t,r,d)=>l<z.offsetLeft+z.offsetWidth+4&&r>z.offsetLeft-4&&t<z.offsetTop+z.offsetHeight+4&&d>z.offsetTop-4;if(hit(B.offsetLeft,B.offsetTop,B.offsetLeft+bw,B.offsetTop+bh)||hit(x,y,x+w,y+h))z.classList.add('tp')}
    const a=$('tuta').style;a.left=(x+w/2)+'px';a.top=(up?y-4:y+h+4)+'px';$('tuta').className=up?'':'dn';$('tuta').hidden=!s.tap}};
{const q=document.createElement('div');q.id='tut';q.innerHTML='<i></i><i></i><i></i><i></i><u id="tutr"></u><div id="tutb"><span class="fc"><img id="tutf" alt=""></span><div><b id="tutn"></b><p id="tutx"></p><em id="tutg">触ってつぎへ <i class="tri"></i></em></div></div><s id="tuta"></s><button id="tuts">とばす</button>';stage.append(q);
 /* 押す場面では、明るい所だけが押せる。読む場面では、どこを触っても進む */
 q.addEventListener('click',e=>{const T=TUT.on;if(!T)return;e.stopPropagation();if(e.target.id==='tuts'){SFX.ok();const cb=T.cb;TUT.stop();cb&&cb();return}if(!T.S[T.i].tap||q.classList.contains('no')&&T.t>1.2){if(T.t>.25)TUT.next();return}const b=$('tutb');b.classList.remove('sk');void b.offsetWidth;b.classList.add('sk')});
 stage.addEventListener('click',e=>{const T=TUT.on;if(!T||q.contains(e.target))return;const s=T.S[T.i],o=s.tap&&s.on();T.hit=o&&o.contains(e.target)?1:0;if(!T.hit){e.stopPropagation();e.preventDefault()}},true);
 document.addEventListener('click',()=>{const T=TUT.on;if(T&&T.hit){T.hit=0;TUT.next()}})}
/* ===== 新しい記録で始める：いまの記録は、別にしまっておく ===== */
const KB='sumikage.save.b',bkp=()=>KEEP.gets(KB);
const fresh0=()=>{RSM.clr();SAVE.d={ch:0,hf:0,les:0,hq:0,best:{},done:0,rp:null,op:0,tt:0,nw:1,hv:1};RPG.init();RPG.calc();applyLook();HUB.b0=null;G.lessons={};for(const k in HR)if(k==='gd')HR.gd=0;PREP.f=PREP.it=PREP.cr=null;MS.sel='yoru';MS.rg=0};
$('frq').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;SFX.ok();$('frq').classList.remove('on');const a=b.dataset.a;if(a==='n'){SAVE.put();KEEP.sets(KB,JSON.stringify(SAVE.d));fresh0();SAVE.put();newGame()}else if(a==='b'){const o=bkp();if(!o)return;KEEP.sets(KB,JSON.stringify(SAVE.d));KEEP.sets('sumikage.save',o);SAVE.d={ch:0,hf:0,les:0,hq:0,best:{},done:0,rp:null};SAVE.load();RPG.init();RPG.calc();applyLook();HUB.b0=null;HR.gd=0;SAVE.put();openHub()}});
const frbU=()=>{const o=bkp();$('frb').hidden=!o;let s='';try{const j=JSON.parse(o);s=j&&j.ch!=null?(j.done?'物語クリア':CH[Math.min(6,j.ch)].no+(j.hf?'・下':'・上')):''}catch(e){}$('frbs').textContent=s};
