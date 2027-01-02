'use strict';
/* ===== 映画のような場面：上下の黒帯・大きな立ち絵・カメラの切り替え・名乗り・決着 ===== */
const CINE={sh:null,t:0,was:0,q:[],op:0,b:null,
  bars(v){stage.classList.toggle('cinb',!!v)},
  /* 立ち絵。使う時に読む */
  P:{},img(n){return this.P[n]||(this.P[n]=new Promise(ok=>{const go=()=>{const im=new Image();im.onload=()=>ok(im.src);im.onerror=()=>ok('');im.src=BST[n]};if(window.BST&&BST[n])return go();const s=document.createElement('script');s.addEventListener('load',()=>s.remove());s.src='b_'+n+'.js';s.onload=go;s.onerror=()=>{delete CINE.P[n];ok('')};document.head.append(s)}))},
  want(L){for(const n of L)if(n in BF)this.img(n)},
  put(el,n){if(el.dataset.n===n)return;el.dataset.n=n;el.classList.remove('in');this.img(n).then(u=>{if(el.dataset.n!==n||!u)return;el.src=u;const f=BF[n]||[.5,.3,1];el.style.setProperty('--fx',f[0]*100+'%');el.style.setProperty('--fy',f[1]*100+'%');el.style.setProperty('--k',f[2]||1);void el.offsetWidth;el.classList.add('in')})},
  /* 主人公の顔つき：0 不安 → 1 こらえる → 2 決意 → 3 自信。ボスを越えるたびに、少しずつ変わる */
  lvl(){const p=G.mode==='hub'||G.mode==='prep'?PRG():Math.max(G.ch+(this.kn?1:0),SAVE.d.done?7:0);return p<1?0:p<4?1:p<6?2:3},
  hero(o){const n=o&&o.i;if(n==='hero2')return this.fierce();if(n==='hero10')return'h3';return n||'h'+this.lvl()},
  fierce(){return'hx'+Math.max(1,this.lvl())},
  /* 一言ごとのカメラ */
  line(w,i,o){if(w==='hero')BOY.hl=o&&(o.i==='hero2'||o.x)?1:0;if(!AR.on)return;this.t=0;if(i===0)this.hi=0;if(o&&o.s){this.sh=o.s;return}const k=this.kn;this.sh=!w?'two':w==='hero'?['h1','h3','h2'][this.hi++%3]:k?(i%2?'k2':'k1'):i===0?'b1':i%2?'b2':'b3'},
  SH:{b1:['b',26,1.35,1.9,.20,.70,.16],b2:['b',-32,1.05,1.8,.52,.74,.08],b3:['b',14,.95,1.6,.42,.78,.10],k1:['b',34,.75,2.2,.30,.46,.10],k2:['b',-28,.60,2.0,.38,.50,.10],h1:['h',-52,0,1.5,1.50,1.50,.14],h2:['h',-88,0,1.8,1.42,1.42,.12],h3:['h',163,0,2.2,1.72,1.46,.10],r1:['b',18,.85,1.5,.30,.74,.34],two:['m',90,0,1,.9,1.3,.05],end:['b',20,.75,2.7,.42,.52,.10]},
  cam(dt){const on=AR.on&&this.sh&&(G.talk&&!$('talk').classList.contains('dark')||this.hold>0);if(this.hold>0)this.hold-=dt;if(!on){if(this.was){this.was=0;this.sh=null;AC.set=0;G.cs=null;if(AR.side){cam.fov=34;cam.updateProjectionMatrix()}}return false}
    const H=G.hero,B=G.boss||this.b||AR.B;if(!B)return false;this.was=1;this.t+=dt;const S=this.SH[this.sh]||this.SH.b1,h=(B.h||2)*.98,bx=AR.bw.x,bz=AR.bw.z,hx=AR.hw.x,hz=AR.hw.z,th=Math.atan2(-(hz-bz),hx-bx),wd=clamp(1.7/cam.aspect,1,1.6),e=1-Math.exp(-this.t*.55);let px,pz,a,d,cy,ly;
    if(S[0]==='b'){px=bx;pz=bz;a=th+S[1]*D2R;d=(S[2]*h+S[3])*(1-S[6]*e)*wd;cy=S[4]*h+.15;ly=S[5]*h+(B.fly||0)+(B.B.fl?.35:0)}
    else if(S[0]==='h'){px=hx;pz=hz;a=th+Math.PI+S[1]*D2R;d=S[3]*(1-S[6]*e)*wd;cy=S[4];ly=S[5]}
    else{px=(hx+bx)/2;pz=(hz+bz)/2;a=th+(90-8*e)*D2R;d=(Math.hypot(hx-bx,hz-bz)*.72+3)*wd;cy=1.0;ly=1.3+h*.1}
    stepJolt(dt);const J=JO,sy=(J.y+(Math.random()*2-1)*J.n*.016)*3,sx=(J.x+(Math.random()*2-1)*J.n*.016)*3;cam.position.set(px+Math.cos(a)*d+Math.sin(a)*sx,AR.y+cy+sy,pz-Math.sin(a)*d+Math.cos(a)*sx);_a3.set(px,AR.y+ly+sy,pz);cam.lookAt(_a3);if(Math.abs(cam.fov-36)>.01){cam.fov=36;cam.updateProjectionMatrix()}cam.updateMatrixWorld();
    U.uY.value=AR.y;CM.y=AR.y;theme(184,cam);INK.u.fz.value=d;const k=AR.k;AR.k=1;AR.yaw();AR.k=k;return true},
  /* 名乗り：二人の目が、斜めの帯で切り結ぶ */
  vs(n,cb,quick){const e=$('vs');if(!e||window.NOVS){cb();return}let dn=0;const go=()=>{if(dn)return;dn=1;clearTimeout(this.vt);e.className='';e.onclick=null;G.cine=0;cb()};G.cine=9;Promise.all([this.img(this.fierce()),this.img(n)]).then(([a,b])=>{if(dn||G.mode!=='play'){dn=1;return}const S=[stage.clientWidth,stage.clientHeight];[['vsA',a,this.fierce(),.30],['vsB',b,n,.70]].forEach(([id,u,k,x])=>{const w=$(id),im=w.firstElementChild,f=BF[k],bh=S[1]*.31,hh=bh*(f[3]||3);im.src=u;im.style.height=hh+'px';const wd=hh*(im.naturalWidth/im.naturalHeight||1.3);im.style.left=S[0]*x-wd*f[0]+'px';im.style.top=bh*.5-hh*f[1]+'px'});$('vsn').textContent=NAME[n];void e.offsetWidth;e.className='on'+(quick?' qk':'');if(G.boss)G.boss.bg=1;SFX.draw();SFX.heavy();G.jolt(.5,1,.8);const T=quick?1.0:1.9;G.cine=T+.2;e.onclick=go;G.later(T*.42,()=>{if(!dn){SFX.slash?.(1);SFX.tink()}});G.later(T,go)})},
  clear(){this.hold=0;this.sh=null;this.kn=0;this.b=null;this.was=0;this.q.length=0;clearTimeout(this.ft);for(const i of['rq','vs','fin','subt'])$(i).className='';this.bars(0)},
  /* 決着の一枚 */
  fin(b){const e=$('fin');$('finn').textContent=b.B.nm;$('fino').textContent=chap().no;e.lastElementChild.textContent=G.md?'勝':'討';e.className='';void e.offsetWidth;e.className='on';SFX.heavy();clearTimeout(this.ft);this.ft=setTimeout(()=>e.className='',2600)},
  /* 走りながら、戦いながらの一言。手は止まらない */
  sub(w,s,t){this.q.push([w,s,t||1.5+s.length*.085]);if(this.q.length>3)this.q.shift()},
  step(dt){const e=$('subt');if(G.mode==='title'||G.mode==='hub'||G.mode==='load'){this.q.length=0;this.ct=0}if(this.ct>0){this.ct-=dt;if(this.ct<=0||G.talk){this.ct=0;e.className=''}return}if(!this.q.length||G.talk||G.mode!=='play'||G.cine>0||G.lockUp)return;const[w,s,t]=this.q.shift();e.innerHTML='';const b=document.createElement('b');b.textContent=NAME[w]||'';e.append(b,s);e.dataset.w=w==='hero'?'h':'e';e.className='on';this.ct=t;SFX.page()},
  road(){const L=ROAD[G.ch],H=G.hero;if(!L||G.loop||AR.on||G.lock||EV.trial||MS.on)return;for(const r of L)if(!r.d&&H.s>r[0]&&H.s<r[0]+12){r.d=1;this.sub(r[1],r[2])}},
  /* 本気を出す */
  rage(b){const n=b.kd,q=RQ[n];b.rgd=1;G.cine=1.75;this.sh='r1';this.t=0;this.hold=1.75;this.bars(1);SFX.slowOn();SFX.roar(n);const e=$('rq'),im=$('rqi');this.img(n).then(u=>{im.src=u;const f=BF[n];im.style.setProperty('--fx',f[0]*100+'%');im.style.setProperty('--fy',f[1]*100+'%')});$('rqt').textContent=q;e.style.setProperty('--ac',EL[BEL[n]].c);e.className='';void e.offsetWidth;e.className='on';G.later(1.75,()=>{e.className='';this.bars(0)})}
};
/* 立ち絵の中の、顔の位置（横・縦）、大きさの補正、帯での拡大 */
const HF=[.478,.305,1.10,3.7],BF={h0:HF,h1:HF,h2:HF,h3:HF,hx1:HF,hx2:HF,hx3:HF,guren:[.47,.26,1,3.4],kogane:[.44,.235,1,4.0],mikoshi:[.41,.33,1,4.2],warabe:[.44,.30,.74,2.0],warai:[.355,.155,1,4.4],shion:[.215,.205,1,3.6],byakuya:[.205,.165,1,4.0],gensai:[.40,.26,1,3.2],rokuhi:[.46,.31,1,3.6],mu:[.30,.60,1,3.6]};
NAME.warabe='面の童';
/* 本気の一言 */
const RQ={guren:'まだまだァ！　ここからが地獄よ！',kogane:'ふふ。本気の尾、見せてあげる。',mikoshi:'終わらせない！　お祭りは、続くんだ！',warai:'ヒヒヒ……。おまえも、墓に入れ。',shion:'ここからが、俺の本当の速さだ。',byakuya:'恨め、と言ったはずだ。',gensai:'なぜ抗う。忘れれば、楽になれるものを。',rokuhi:'色など……。色など、あるから……！',mu:'喰ラウ……。喰ラウ……。喰ラウ……。'};
/* 戦いの最中の一言：残りの体力の割合で出る */
const TNT={guren:[[.85,'いい目だ、小僧！　もっと打ってこい！'],[.55,'その刀で、何を守る！'],[.18,'ガハハ……！　楽しいなァ！']],kogane:[[.85,'あら、ちゃんと見えてるのね。'],[.55,'あの人に習った足さばき。懐かしいわ。'],[.18,'もう……強情な子。']],mikoshi:[[.85,'わっしょい！　わっしょい！'],[.55,'とめないで！　灯が消えちゃう！'],[.18,'やだ……。まだ、やだよ……！']],warai:[[.85,'ヒヒ、足もとを見ろ。兄弟子が、手を振っておる。'],[.55,'その型、七度見た。七度とも、埋めた。'],[.18,'ヒヒ……ヒ……。八つ目は、骨があるわ……。']],shion:[[.85,'腰が高い。昔から、そこだけは直らんな。'],[.55,'迷うなら、斬るな。斬るなら、迷うな。'],[.18,'……ああ。いい太刀筋だ。']],byakuya:[[.85,'雪は、音もなく積もる。'],[.55,'珠の声が聞こえるか。私にはもう、聞こえぬ。'],[.18,'見えた。……おまえの、赤が。']],gensai:[[.70,'その受け。わしが教えた。'],[.25,'覚えているか、墨影。初めて刀を持った日を。']],rokuhi:[[.80,'火も水も、わしの娘を返さなんだ！'],[.25,'わしの……色……。']],mu:[[.80,'……アカ……。アカイノ……ヲ……。'],[.25,'……タスケ……テ……。']]};
/* 道中のつぶやき */
const ROAD=[
 [[80,'hero','狐の面……。中身が、ない……？'],[111,'hero','茶屋に湯気がない。人だけが、いないんだ。'],[148,'guren','赤い匂いがする。来たな。']],
 [[80,'kogane','こっちよ。こっち。'],[119,'hero','竹が、根もとから灰色に……。'],[148,'kogane','あの人も昔、この道を歩いたわ。小さな女の子の手を引いて。']],
 [[78,'hero','笛も太鼓も鳴ってるのに。だれも、いない。'],[121,'hero','足もとの墨……。これ、人だったの？'],[163,'warabe','帰って！　お祭りは、まだ終わってないんだ！']],
 [[82,'warai','ヒヒ……。八つ目の穴は、もう掘ってある。'],[124,'hero','墓の名が、どれも墨で塗りつぶされている。'],[151,'hero','この刀傷。……師匠の型だ。']],
 [[81,'shion','引き返せ。今なら、まだ間に合う。'],[113,'hero','足跡は一つ。迷いがない。兄さんの歩き方だ。'],[157,'hero','背中を追うのは、昔から得意だ。']],
 [[76,'hero','城に色がない。最初に喰われたのは、ここか。'],[112,'byakuya','聞こえるか、墨影。珠が、泣いている。'],[142,'hero','泣いているなら、なおさら急ぐ。']],
 [[82,'guren','小僧。怖いか。'],[111,'hero','ああ。でも、足は止まらない。'],[132,'gensai','よい足だ。教えたとおりの、よい足だ。'],[162,'hero','師匠。今、行く。']]];
/* 本編の台詞を、撮り直す。三つ目は撮り方：i＝立ち絵　x＝大写し　s＝カメラ */
{const H2={i:'hero2'},X={i:'hero2',x:1},B={s:'b1',nb:1},K={s:'k1',nb:1};
 CH[0].in=[['','夕日の峠。赤の珠は、ここに棲む鬼が持つという。'],['hero','師匠の頼みだから……。ぼくが、行かなきゃ。']];
 CH[0].pre=[['guren','……足音が軽いな。忍か。',B],['guren','その赤い帯。おまえ、玄斎の弟子だな！'],['hero','あ、赤の珠を……返してください。'],['guren','返す？　ガハハ！　盗んだのがどちらかも知らずに来たか！'],['hero','こわい。……でも、下がらない！',X]];
 CH[0].post=[['guren','ハ……ハハ。強いな、小僧。',K],['guren','だが、珠は……。あの男にだけは、渡すな……。'],['hero','渡すなって……どういうこと？'],['','鬼は笑ったまま、墨に還った。赤の珠だけが、熱を持って残った。']];
 CH[1].pre=[['kogane','あら。かわいい忍が、一人で。',B],['kogane','師匠にそっくりな目をしてる。昔の、あの人に。'],['hero','師匠を、知ってるんですか。'],['kogane','ええ。あの人の目から、色が消えた夜のこともね。'],['hero','……珠を、もらいに来ました。',H2],['kogane','いいわ。わたしの火が消せたら、教えてあげる。']];
 CH[1].post=[['kogane','ふふ……。負けちゃった。珠は、あげる。',K],['kogane','でも、覚えておいて。色を集めているのは、あなたじゃないわ。'],['hero','……どういう意味？'],['kogane','集めさせられているのよ。あなたも。前の子たちも。']];
 CH[2].pre=[['mikoshi','わっしょい！　わっしょい！',B],['mikoshi','この珠がないと、お祭りが終わっちゃうんだ！　ぜったい渡さない！'],['hero','町の人は、どこ？'],['mikoshi','みんな墨になっちゃった。空の、黒いお日さまのせいで！'],['mikoshi','だから、ぼくが踊らせてるんだ。止めたら……ほんとに、いなくなっちゃうから。'],['hero','……ぼくが、終わらせる。',X]];
 CH[2].post=[['mikoshi','……ぼくの、負け。',K],['mikoshi','ねえ、お兄ちゃん。約束して。みんなの色、取りもどして。'],['hero','うん。約束する。'],['mikoshi','ゆびきり、だよ。']];
 CH[3].pre=[['warai','ヒヒ……。また来た、また来た。玄斎の弟子が、また来たぞ。',B],['hero','また、って……。'],['warai','ここの墓はみな、おまえの兄弟子よ。珠を集め、師に渡し、墨にされた七人よ。'],['hero','うそだ……！'],['warai','なら、掘ってみるか。……八つ目の穴に、入ってからなァ！']];
 CH[3].post=[['warai','ヒ……。わしらの恨みを、斬るか。それも、よかろう。',K],['warai','疑え、墨影。その赤い帯は……誰の赤だ……。'],['hero','…………師匠。ほんとうのことが、知りたい。',X]];
 CH[4].pre=[['shion','久しいな、墨影。……ここで止まれ。',B],['hero','兄さんは死んだって、師匠が……。'],['shion','珠を渡すなと言ったら、斬られた。おまえも、同じ道を行く気か。'],['hero','確かめる。師匠に会って、この目で。もう、逃げない。'],['shion','聞かん奴だ。昔から、変わらん。'],['shion','ならば俺を越えていけ。越えられぬなら、ここで終わらせてやる。それが、兄の役目だ。'],['hero','俺は、行く！',X]];
 CH[4].post=[['shion','……強くなったな。',K],['hero','兄さん。'],['shion','紫の珠だ。持っていけ。最後は、城の白夜。あの男だけが、師の本当の顔を知っている。'],['shion','行け。……今度は俺が、背中を見る番だ。']];
 CH[5].pre=[['byakuya','珠が五つそろえば、黒い日輪は完成する。',B],['byakuya','だから私は、ここで待っていた。守るためではない。断つために。'],['hero','俺ごと、斬るつもりか。'],['byakuya','そうだ。……恨め。'],['hero','恨まない。でも、斬られもしない！',X]];
 CH[5].post=[['byakuya','……見事だ。',K],['byakuya','ならば頼む。あの人を、止めてくれ。友として、できなかったことだ。'],['byakuya','玄斎は昔、色を一つ失った。……娘の、頬の赤だ。'],['hero','…………。']];
 CH[6].pre=[['gensai','よくぞ集めた、墨影。さあ、珠をこちらへ。',B],['hero','みんな、渡すなと言った。どうして、国の色を消すんだ。'],['gensai','色があるから、失うのだ。赤い頬も、いつか白くなる。'],['gensai','すべて墨に返せば、もう誰も泣かぬ。……おまえもだ。'],['hero','兄弟子たちも、泣かずに済んだか。',H2],['gensai','……珠を、よこせ。'],['hero','断る。俺は、俺の足で立つ。',X]];
 CH[6].mid1=[['gensai','腕を上げたな。だが、珠はもう、おまえの手にはない。',{s:'k1'}],['','五つの珠が、師の背で輪になった。'],['gensai','五行よ。わが腕となれ！',{x:1}]];
 CH[6].mid2=[['rokuhi','まだだ……。まだ、色が残っておる……。わしの、中に……。',{s:'k1'}],['','黒い日輪が、師を呑みこんだ。'],['mu','……色……ヲ……喰ラウ……。'],['hero','師匠。今、助ける。',X]];
 CH[6].post=[['','日輪の奥で、面が割れた。'],['gensai','……墨影か。いい、赤だ。'],['gensai','娘の頬も……そんな色だった。'],['hero','色は消えない。俺が、覚えている。',{i:'hero10'}],['gensai','おまえに、あの帯を締めたのは……。止めて、ほしかったのかも……しれんな。'],['','黒い日輪が砕け、五つの色が空へ帰っていった。'],['','山に赤。竹に緑。空に青。'],['','絵巻の国に、また朝が来た。']]}
/* --- 会話の画面 --- */
const TALK={q:null,i:0,n:0,t:0,cb:null};
/* 台詞を順に見せて、終わったら cb を呼ぶ */
function say(lines,cb,dark=false){if(G.loop>0&&!dark&&!MIND.on){cb&&cb();return}TALK.q=lines;TALK.i=-1;TALK.cb=cb;G.talk=true;CINE.want([...new Set(lines.map(l=>l[0]==='hero'?CINE.hero(l[2]):l[0]))]);const e=$('talk');e.classList.toggle('dark',dark);for(const i of['tbL','tbR']){$(i).classList.remove('in','sp');$(i).dataset.n=''}e.classList.add('on');stage.classList.add('talking');CINE.bars(1);nextLine()}
function nextLine(){const T=TALK;if(!T.q)return;if(T.i>=0&&T.n<T.s.length){T.n=T.s.length;talkTx(T.n);return}T.i++;if(T.i>=T.q.length)return endTalk();const[w,s,o]=T.q[T.i];T.s=s;const e=$('talk'),L=$('tbL'),R_=$('tbR'),nb=!w||AR.on&&(o&&o.nb||w==='hero'&&!(o&&o.x));T.n=0;T.t=0;e.dataset.w=!w?'n':w==='hero'?'h':'e';e.classList.toggle('nb',!!nb);e.classList.toggle('xc',!!(o&&o.x));
  if(w==='hero')CINE.put(L,CINE.hero(o));else if(w&&w in BF&&!nb)CINE.put(R_,o&&o.i||w);const me=w==='hero'?L:R_,ot=w==='hero'?R_:L;me.classList.add('sp');ot.classList.remove('sp');if(w&&!(w in BF))R_.classList.remove('in'),R_.dataset.n='';
  $('tn').textContent=w?NAME[w]:'';$('tn').hidden=!w;{const q=$('tx'),f=parseFloat(getComputedStyle(q).fontSize)||18,g=parseFloat(getComputedStyle(q).letterSpacing)||0;T.s=KUG.two(s,Math.floor(q.clientWidth/(f+g)))}talkTx(0);e.classList.remove('sw');void e.offsetWidth;e.classList.add('sw');CINE.line(w,T.i,o);if(o&&o.x){SFX.whoosh();SFX.heavy();G.jolt(.5,1,.8)}else SFX.page()}
/* まだ出ていない字も、見えないまま置いておく。途中で行がずれない */
function talkTx(n){const s=TALK.s,e=$('tx');if(!e.firstElementChild){e.dataset.kg=1;e.innerHTML='<span></span><span style="opacity:0"></span>'}e.firstChild.textContent=s.slice(0,n);e.lastChild.textContent=s.slice(n)}
function endTalk(){const cb=TALK.cb;TALK.q=null;TALK.cb=null;G.talk=false;const e=$('talk');e.classList.remove('on','xc','nb');stage.classList.remove('talking');CINE.bars(0);cb&&cb()}
function stepTalk(dt){const T=TALK;if(!T.q||T.i<0||T.i>=T.q.length)return;const s=T.s;if(T.n<s.length){T.t+=dt;const n=Math.min(s.length,Math.floor(T.t*36));if(n!==T.n){T.n=n;talkTx(n)}}$('talk').classList.toggle('rdy',T.n>=s.length)}
/* ===== 倒れたボス：膝をつき、語り、珠を残して墨に還る ===== */
const KNEEL={to:30,hd:20,x:-8,y:-66,aF:16,eF:-6,aB:12,d:{to:32,hd:24,hy:0,x:-10,y:-72,aR:16,eR:16,aL:22,eL:26}};
const dead0=Boss.prototype.dead_;
Object.assign(Boss.prototype,{dead_(dt){if(!this.kn)return dead0.call(this,dt);this.t+=dt;this.fly=0;this.lift=0;const p={...KNEEL,...(this.kd==='guren'?{cl:60,cl_y:40}:{})};if(this.B.fl||this.kd==='mikoshi')Object.assign(p,{y:-24,d:{to:26,hd:26,x:-8,y:-26,aR:24,aL:26}});this.P(p,7);this.pu.to(this.pz,7,dt);this.show(dt);this.fl=0}});
G.bossDown=b=>{if(b.dead||b.kn)return;const c=scn(),H=G.hero,md=!!G.md,last=md||G.bi>=c.boss.length-1,cin=AR.on;
  for(let i=0;i<3;i++)FX.splash(b.s,b.y+b.hc,22,['ink','red','gold'][i],11,0,.55);SFX.boom();SFX.brk();G.shake(1);G.score+=8000;$('boss').classList.remove('on');H.atk=null;H.gd=false;H.inv=99;b.gim?.().end?.(b);AR.cut?.();AR.clear2?.();
  const gone=()=>{/* 生きて去る相手は、静かに消える */const sf=md&&['rikishi','kasa','kunoichi'].includes(b.kd);if(!sf)for(let i=0;i<4;i++)FX.splash(b.s,b.y+b.hc,26,['ink','red','gold','paper'][i],12,0,.6);CINE.kn=0;b.kill(true);b.pu.stay=1;b.pu.dieD=1.9;vanish(b.pu,1);G.foes=G.foes.filter(f=>f!==b);G.boss=null;G.bs=b.s;if(sf)SFX.puff();else{SFX.brk();G.shake(.6)}H.inv=1.2;
    if(!last){G.bi++;H.hp=Math.min(ST.mhp,H.hp+3);H.ki=1;G.flash=1;SFX.hen();G.later(.9,()=>{startBoss()})}
    else{RPG.gain(b.B.hp*.24*(1+G.ch*.08+(G.loop||0)*.45),b.s,b.y+2.4);md?MIDX.drop(b):RPG.bossDrop(b.s,groundY(b.s));const o=c.orb;if(o&&cin)CINE.orb(b,o);G.later(cin&&!md?3.6:2.4,()=>{H.inv=9;G.mode='win';G.wT=0;G.area=null;SFX.win()})}};
  if(!cin){b.kill(true);b.pu.stay=1;b.pu.dieD=1.5;vanish(b.pu,1);G.foes=G.foes.filter(f=>f!==b);G.boss=null;G.bs=b.s;G.later(1.4,()=>say(last?c.post:c['mid'+(G.bi+1)],()=>{b.kn=1;H.inv=9;if(!last){G.bi++;H.hp=Math.min(ST.mhp,H.hp+3);H.ki=1;H.inv=1.2;startBoss()}else{RPG.gain(b.B.hp*.24*(1+G.ch*.08+(G.loop||0)*.45),b.s,b.y+2.4);RPG.bossDrop(b.s,groundY(b.s));G.later(1.6,()=>{G.mode='win';G.wT=0;G.area=null;SFX.win()})}}));return}
  b.kn=1;b.t=0;CINE.b=b;CINE.kn=1;CINE.bars(1);CINE.sh='end';CINE.t=0;CINE.hold=G.loop?1.6:2.5;if(last)CINE.fin(b);G.later(G.loop?1.5:2.3,()=>{CINE.sh='k1';say(last?c.post:c['mid'+(G.bi+1)],gone)})};
/* 珠が、忍者の手もとへ流れてくる */
CINE.orb=(b,c)=>{const m=orbM(HC[c]?c:'gold',1.0);G.scene.add(m);const a={x:AR.bw.x,z:AR.bw.z},y0=AR.y+1.3;let t=0;const f=()=>{t+=G.rdt;const H=G.hero,k=clamp((t-.5)/1.5),e=k*k*(3-2*k);m.position.set(lerp(a.x,AR.hw.x,e),y0+.5*Math.sin(t*2.2)+Math.sin(e*Math.PI)*.9,lerp(a.z,AR.hw.z,e));m.scale.setScalar(.9+.12*Math.sin(t*7));if(G.mode!=='play'||!AR.on||k>=1){rmMesh(m);if(k>=1&&G.mode==='play'){SFX.get();SFX.orb?.();G.flash=.6;H.hp=ST.mhp;FX.splash(H.s,H.y+1.3,26,({red:'red',gold:'gold',green:'leaf',blue:'moon',purple:'vio'})[c],8,0,.35);orbs()}return}G.later(.001,f)};f()};
