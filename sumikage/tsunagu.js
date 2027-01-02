'use strict';
/* ===== 2台で同じ記録を続ける =====
   Claudeの中で開いた時だけ働く。遊ぶ人だけが読める置き場所（ほかの人からも作者からも見えない）に記録を写し、
   同じアカウントの別の端末とそろえる。置き場所が使えない時は何もせず、端末の中の記録だけで動く。
   vv＝どの端末（開くたびに別の名前）が何回書いたかの表。「向こうの方が先」と「両方が別々に進んだ」を見分ける */
const TUN={K:'sumikage.sy',can:typeof window.claude==='object'&&!!window.claude&&typeof window.claude.use==='function',st:'',ok:false,id:'',me:'s'+Math.random().toString(36).slice(2,8),vv:{},dt:0,doc:null,seen:false,rs:null,bad:null,r:null,pv:null,ph:'',busy:false,t:0,lw:0,er:0,was:0,
  dom(a,b){return Object.keys(b).every(k=>(a[k]|0)>=(b[k]|0))},
  mix(a,b){const o={...a};for(const k in b)o[k]=Math.max(o[k]|0,b[k]|0);return o},
  /* 並び順にかかわらず、中身で比べる */
  cz(v){return v&&typeof v==='object'?Array.isArray(v)?'['+v.map(x=>this.cz(x)).join()+']':'{'+Object.keys(v).sort().filter(k=>v[k]!=null).map(k=>k+':'+this.cz(v[k])).join()+'}':JSON.stringify(v)??'null'},
  same(a,b){const f=d=>{const{at,...o}=d;return this.cz(o)};return f(a)===f(b)},
  hs(d){const{at,...o}=d;return KEEP.chk(new TextEncoder().encode(this.cz(o)))},
  keep(){if(this.id)KEEP.sets(this.K,JSON.stringify({id:this.id,vv:this.vv,dt:this.dt,pv:this.pv,ph:this.ph}))},
  async boot(){setTimeout(this.go1,6000);
    let s=null;try{s=JSON.parse(KEEP.gets(this.K)||await KEEP.get(this.K)||'null')}catch(e){}
    try{const[db,us]=await this.pr,id=us&&await us.id();if(!db||!id)return this.off();
      if(s&&s.id===id){this.vv=s.vv&&typeof s.vv==='object'?s.vv:{};this.dt=this.was||s.dt?1:0;this.pv=s.pv||null;this.ph=s.ph||''}else this.dt=begun()?1:0;this.id=id;
      this.doc=db.doc(`data/users/${id}/save`);this.log(db,id);this.doc.onSnapshot(q=>this.got(q),()=>this.off())}catch(e){this.off()}},
  /* 前回、途中で落ちていたら、そのようすを自分の置き場所に残す。直す時の手がかりになる */
  log(db,id){if(!MAMO.last)return;try{db.doc(`data/users/${id}/log`).set({at:Date.now(),ver:window.VER,t:MAMO.txt(),l:JSON.stringify(MAMO.log.slice(-6))}).catch(()=>{})}catch(e){}},
  off(){this.doc=null;this.ok=false;this.st='off';this.r=null;this.go1()},
  got(q){if(!this.doc||q.metadata.fromCache||q.metadata.hasPendingWrites)return;const d=q.exists?q.data():null;this.rs=d&&d.vv&&typeof d.d==='string'?d:null;this.seen=true;this.settle();this.go1()},
  settle(){if(!this.seen||this.busy||!window.G_RDY)return;const R=this.rs;if(!R){if(begun()){this.dt=1;this.q()}return}this.ok=true;
    /* 書いた返事を受け取る前に閉じた時も、届いていれば、届いたことにする */
    if(this.pv&&this.dom(R.vv,this.pv)){this.vv=this.mix(this.vv,this.pv);if(this.hs(SAVE.d)===this.ph)this.dt=0;this.pv=null;this.keep()}
    if(this.dom(this.vv,R.vv)){this.r=null;if(this.dt)this.q();return}
    if(this.bad===R)return;let j=null;try{j=KEEP.dec(R.d)}catch(e){}if(!j){this.bad=R;return}
    if(begun()&&this.same(j,SAVE.d)){this.vv=this.mix(this.vv,R.vv);this.dt=0;this.r=null;this.keep();return}
    this.r={j,vv:R.vv};this.turn()},
  /* 遊んでいる最中には割りこまない。題の画面か、荒れ寺に戻った時に入れかえる */
  calm(){return window.G_RDY&&!G.loading&&!G.talk&&(G.mode==='title'||G.mode==='hub'&&$('hub').classList.contains('on'))&&!$('hznr').classList.contains('on')&&!$('frq').classList.contains('on')&&$('crd').hidden&&!$('stage').querySelector('#tut.on')},
  turn(){if(!this.r||!this.calm())return;if(!begun()||!this.dt&&this.dom(this.r.vv,this.vv))this.adopt();else this.ask()},
  adopt(ch){const{j,vv}=this.r,a=SAVE.d,b=begun(),h=G.mode==='hub',pr=d=>(d.done?20:0)+d.ch*2+(d.hf?1:0);/* 選ばなかった方と、先に戻ってしまう時だけ、前の記録をしまう */if(b&&(ch||pr(j)<pr(a)))KEEP.sets(KEEP.K+'.b',JSON.stringify(a));KEEP.use(j);KEEP.sets(KEEP.K,JSON.stringify(SAVE.d));this.vv=this.mix(this.vv,vv);this.dt=0;this.r=null;this.keep();if(h)openHub();else toTitle();this.say(b?'もう1台の続きにしました':'つづきの記録が見つかりました')},
  say(t){const e=$('svd');clearTimeout(this.tt);e.textContent=t;e.className='';void e.offsetWidth;e.className='on lg';this.tt=setTimeout(()=>{e.textContent='記録しました';e.className=''},3600)},
  ask(){const a=SAVE.d,b=this.r.j,w=(e,n,d)=>{e.innerHTML='<b></b><span></span><small></small>';e.children[0].textContent=n;e.children[1].textContent=KEEP.sum(d)+(d.rp&&d.rp.bag?`　品 ${d.rp.bag.length}`:'');e.children[2].textContent=d.at?'最後の記録 '+KEEP.when(d.at):'';};
    KEEP.more();w($('t2a'),'この端末',a);w($('t2b'),'もう1台',b);$('t2a').classList.toggle('nw',(a.at||0)>=(b.at||0));$('t2b').classList.toggle('nw',(b.at||0)>(a.at||0));$('hznr').classList.add('c2');$('hznh3').textContent='どちらの続きで遊びますか'},
  pick(k){if(!this.r)return;SFX.ok();$('hznr').className='';if(k==='b'){this.adopt(1);return}const{j,vv}=this.r;KEEP.sets(KEEP.K+'.b',JSON.stringify(j));this.vv=this.mix(this.vv,vv);this.dt=1;this.r=null;this.keep();this.push()},
  /* 中身が進んだ時だけ、間をあけて書く */
  mark(){this.was=1;if(!this.can)return;this.dt=1;this.keep();this.q()},
  q(){if(this.t||!this.doc||!this.seen)return;this.t=setTimeout(()=>{this.t=0;this.push()},Math.max(1200,(this.er?20000:6000)-(Date.now()-this.lw)))},
  async push(){if(!this.doc||!this.seen||this.busy||this.r||!this.dt||!begun())return;clearTimeout(this.t);this.t=0;this.busy=true;this.lw=Date.now();const vv={...this.vv,[this.me]:(this.vv[this.me]|0)+1},k=Object.keys(vv);if(k.length>200)for(const x of k.slice(0,k.length-200))if(x!==this.me)delete vv[x];const c=KEEP.core(SAVE.d),o={v:1,at:SAVE.d.at||Date.now(),vv,d:KEEP.link().cd};this.pv=vv;this.ph=this.hs(SAVE.d);this.keep();
    try{await this.doc.set(o);this.vv=vv;this.pv=null;if(!this.rs||this.dom(vv,this.rs.vv))this.rs=o;this.ok=true;this.er=0;this.dt=KEEP.core(SAVE.d)===c?0:1;this.ls=Date.now();this.keep()}catch(e){this.er++;if(!/unavailable|resource_exhausted/.test(e&&e.code)||this.er>40){this.busy=false;this.off();return}}
    this.busy=false;this.settle();if(this.dt)this.q()}};
{const s0=KEEP.save;KEEP.save=function(d){const n=this.up&&this.core(d)!==this.js;s0.call(this,d);if(n)TUN.mark()};const t0=KEEP.take;KEEP.take=function(){const c=this.nx&&this.core(SAVE.d);t0.call(this);if(c&&this.core(SAVE.d)!==c)TUN.mark()};
  const r0=KEEP.risk;KEEP.risk=function(){return TUN.ok?'cl':r0.call(this)};
  const m0=KEEP.more;KEEP.more=function(){$('hznr').classList.remove('c2');m0.call(this)};
  /* 記録を見つける前に「はじめる」を押した時は、少しだけ待つ */
  const e=$('start'),o0=e.onclick;e.onclick=async v=>{if(TUN.st!=='wait'||begun())return o0.call(e,v);if(TUN.hold)return;TUN.hold=1;audioStart();SFX.ok();e.textContent='記録を確認中';await TUN.p;TUN.hold=0;if(G.mode!=='title')return;if(begun()){toTitle();return}e.textContent='はじめる';o0.call(e,v)}}
$('t2a').onclick=()=>TUN.pick('a');$('t2b').onclick=()=>TUN.pick('b');
if(TUN.can){TUN.st='wait';TUN.p=new Promise(k=>{TUN.go1=()=>{if(TUN.st==='wait')TUN.st='';k()}});TUN.pr=Promise.all([window.claude.use('db'),window.claude.use('user')]);TUN.pr.catch(()=>{});const t=setInterval(()=>{if(window.G_RDY){clearInterval(t);TUN.boot()}},60)}
setInterval(()=>{if(TUN.doc&&!document.hidden){if(TUN.r)TUN.turn();else if(!TUN.busy)TUN.settle()}},2000);
addEventListener('pagehide',()=>TUN.push());document.addEventListener('visibilitychange',()=>{if(document.hidden)TUN.push()});
