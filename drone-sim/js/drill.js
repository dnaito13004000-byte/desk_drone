// 災害モードの「本番に近い」訓練。点検と判断 → 捜索と報告 → 電池・電波・風への対応 → 帰還 → 講評
import {heliTx} from './kyushu.js';
const {PI,sin,cos,abs,min,max,hypot,atan2,round}=Math,clamp=(v,a,b)=>min(b,max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,D=PI/180,R=n=>Math.floor(Math.random()*n),mix=a=>a.map(v=>[Math.random(),v]).sort((p,q)=>p[0]-q[0]).map(v=>v[1]),$=i=>document.getElementById(i);

/* 点検：[項目, 正常な表示, 異常な表示, 対処] */
const CHECK0=[['プロペラ','4枚とも傷なし','1枚の先に小さな欠け','新しいプロペラに交換しました'],['機体の電池','98%、膨らみなし','61%、膨らみなし','充電済みの電池に交換しました'],['送信機の電池','84%','17%','充電済みの送信機に替えました'],['GPSとホームポイント','衛星19基、記録済み','衛星7基、未記録','衛星が増えるのを待ち、記録しました'],['記録カード','空き118GB','空き0.4GB','空のカードに入れ替えました'],['自動帰還の高度','周囲の一番高い所より上','電線と木より低い','周囲より高い高度に直しました'],['赤外線カメラ','映像あり','映像なし','つなぎ直して、映像を確認しました'],['市からの依頼','内容と範囲を確認済み','連絡がまだ届いていない','本部に連絡して、依頼を確認しました']];
/* 判断：[状況, 選択肢（先頭が正解）, 解説] */
const JUDGE0=[['地上の風は6m/s、上空の予報は14m/s。この機体の上限は12m/sです。',['風が弱まるまで待つ','そのまま飛ばす','低い高度だけで飛ばす'],'上限を超える予報なら待ちます。15分後、上空の風は5m/sまで下がりました。'],['防災ヘリが同じ地域で活動しています。本部から飛行の了解はまだ出ていません。',['本部の了解を待つ','低く飛ばして始める','ヘリが見えなければ飛ばす'],'有人機が優先です。5分後、本部から飛行の了解が出ました。'],['風は4m/s、見通しは良好。有人機はなく、本部の了解も出ています。',['飛ばす','念のため30分待つ','中止する'],'条件はそろっています。捜索は早さも大切です。'],['雨が急に強くなりました。この機体が耐えられる雨の強さを超えています。',['雨が弱まるまで待つ','短い時間だけ飛ばす','高く飛ばして見渡す'],'機体を失うと捜索そのものが止まります。10分後、雨が弱まりました。']];
const FUEL0=['現場までの片道で、電池を25%使う見込みです。残り何%で戻り始めますか。',['50%','35%','25%'],'帰りの25%に、向かい風や予定外への余裕を足して考えます。'];
const sqrtZ=z=>z**.5; // ズームするほど遠くから確かめられる
const SEE={'溶岩ドーム':'岩のかたまりが赤く光っている','火砕流の先端':'灰色の土砂が谷を埋めている','埋まった家':'家が土砂に埋まっている','土砂で埋まった谷':'岩が散らばり、流れの跡が残る','警戒区域の境界':'道に立入禁止の柵がある','下流の橋':'橋が残っている'};
const STATE={wave:'立って手を振っている',sit:'座りこんでいる',lie:'倒れて動かない'},DIR=['北','北東','東','南東','南','南西','西','北西'];

/** 出発前の点検と判断。終わったらdone({got,max})を呼ぶ */
export function preflight(done,pf){
  const CHECK=pf?.check||CHECK0,JUDGE=pf?.judge||JUDGE0,FUEL=pf?.fuel||FUEL0;
  const bad=mix(CHECK.map((_,i)=>i)).slice(0,1+R(2)),rows=mix([...bad,...mix(CHECK.map((_,i)=>i).filter(i=>!bad.includes(i))).slice(0,6-bad.length)]),ans={};let got=0;
  const box=$('pf-b'),head=(n,t,s)=>{$('pf-n').textContent=n;$('pf-t').textContent=t;$('pf-s').textContent=s},go=(t,f,on=true)=>{const b=$('pf-go');b.textContent=t;b.disabled=!on;b.onclick=f};
  const fin=(g,m)=>{$('pf').hidden=true;document.activeElement?.blur();done({got:g,max:m})};$('pf-skip').onclick=()=>fin(0,0);$('pf-skip').hidden=false;
  const draw=()=>{box.innerHTML=rows.map(i=>{const c=CHECK[i],x=bad.includes(i);return`<div class="ck" data-i="${i}"><span>${c[0]}<b>${c[x?2:1]}</b></span><button class="btn" data-v="1" aria-pressed="false">良し</button><button class="btn" data-v="0" aria-pressed="false">対処する</button></div>`}).join('')};
  head('出発前 1/2','機体と準備の点検','表示を見て、問題がなければ「良し」、あれば「対処する」を選びます。');draw();go('点検を終える',judge1,false);
  box.onclick=e=>{const b=e.target.closest('button');if(!b)return;const r=b.closest('.ck');ans[r.dataset.i]=+b.dataset.v;for(const q of r.querySelectorAll('button'))q.setAttribute('aria-pressed',q===b);$('pf-go').disabled=Object.keys(ans).length<rows.length};
  function judge1(){$('pf-skip').hidden=true;box.onclick=null;let n=0;for(const i of rows){const x=bad.includes(i),ok=ans[i]===(x?0:1);n+=ok;const r=box.querySelector(`[data-i="${i}"]`);r.classList.add(ok?'ok':'ng');r.querySelectorAll('button').forEach(q=>q.remove());const s=document.createElement('em');s.textContent=ok?x?CHECK[i][3]:'問題なし':x?'見落とし。'+CHECK[i][3]:'正常でした';r.append(s)}got+=round(n/rows.length*8);$('pf-s').textContent=`6項目のうち、正しく判断できたのは${n}項目です。`;go('飛行の判断へ',()=>ask([JUDGE[R(JUDGE.length)],FUEL],0))}
  function ask(q,k){const[t,o,w]=q[k];head('出発前 2/2',k?'戻り始める電池残量':'飛ばすかどうかの判断',t);const L=k?o.slice().reverse():mix(o);box.innerHTML=L.map(v=>`<button class="btn op">${v}</button>`).join('');go(k?'飛行を始める':'次へ',()=>k?fin(got,14):ask(q,k+1),false);
    box.onclick=e=>{const b=e.target.closest('button');if(!b)return;box.onclick=null;const ok=b.textContent===o[0];if(ok)got+=3;for(const c of box.children){c.disabled=true;if(c.textContent===o[0])c.classList.add('ok');else if(c===b)c.classList.add('ng')}const p=document.createElement('p');p.textContent=(ok?'':`適切なのは「${o[0]}」です。`)+w;box.append(p);$('pf-go').disabled=false}}
  $('pf').hidden=false}

/** 飛行中の訓練。Xはmain.jsの部品 */
export function drillRun(X){
  const{S,d,say,label,V3}=X,V=S.V,pt=!!V.pts,U1=pt||V.site?'か所':'組',G=S.goal,base=S.start,L=18*60,r={t:0,log:[],n:0,bad:0,marks:[],drill:true,bat:100,lnk:100,vid:1,air:0,av:null},P={find:0,rep:0,repM:0,pre:0,preM:0,ev:0,evM:0,ret:0};
  let need=5,warned=0,low=0,lost=0,swap=0,linkT=0,vEnd=0,ev=0,evT=0,rth=null,gust=0,q=null,left=false,flew=0;const box=S.col.filter(c=>c.w),tmp=new V3();
  const agl=()=>d.p.y-S.ground(d.p.x,d.p.z),home=()=>hypot(d.p.x-base[0],d.p.z-base[2]),spd=()=>d.v.length(),add=(t,v)=>r.log.push([r.t,t,v]);
  r.pre=o=>{P.pre=o.got;P.preM=o.max;X.later(()=>X.live(r)&&say(V.site&&!pt?'6か所を調べ、本部へ報告してください':pt?'6か所を観測し、本部へ報告してください':'要救助者6組を探し、本部へ報告してください',V.site&&!pt?'取り残された人が4組、道や川の被害が2か所です。被害の場所は地図の白い丸です':'電池に余裕を残し、指揮所へ戻るまでが任務です'),300)};
  const end=(t,why)=>{if(r.done)return;r.done=true;hideRep();r.av=null;
    const C=[['発見',P.find,42,'赤外線で大まかに探し、通常カメラで確かめると見落としが減ります。'],['報告の正確さ',P.rep,18,'報告の前に地図の向きを確かめ、少し近づいて人数と様子を見ます。'],['点検と判断',P.pre,P.preM,'出発前は、表示の数字を一つずつ読んで確かめます。'],['急な変化への対応',P.ev,P.evM,'まず止まる。次に高さと退避先を決めると、慌てずに済みます。'],['帰還と電池',P.ret,14,'帰りに必要な電池に、20%の余裕を足して戻り始めます。']].filter(c=>c[2]),m=C.reduce((a,c)=>a+c[2],0),s=clamp(round(C.reduce((a,c)=>a+c[1],0)/m*100)-r.bad*3,0,100),w=C.slice().sort((a,b)=>a[1]/a[2]-b[1]/b[2])[0];
    r.score=s;r.parts=C;const top=C.map(c=>[null,c[0],`${round(c[1])}/${c[2]}`]);if(r.bad)top.push([null,`誤報 ${r.bad}件`,`−${r.bad*3}`]);
    X.later(()=>X.result(t,s+'点',(why?why+'。':'')+(w[1]/w[2]>.95?'大きな課題はありません。':`次の課題は「${w[0]}」です。${w[3]}`),[...top,...r.log,...G.filter(p=>!p.f).map(p=>[r.t,(pt||p.see?'未確認：':'未発見：')+p.at,''])]),1200)};
  r.crash=w=>{P.ret=0;add(w,'墜落');end('機体を失いました',w)};

  /* 報告：場所、人数、様子を一つずつ答える */
  const where=p=>{const x=p.x-base[0],z=p.z-base[2];return[((round(atan2(x,-z)/(PI/4))%8)+8)%8,max(10,round(hypot(x,z)/10)*10)]},hideRep=()=>{q=null;r.rep=false;$('rep').hidden=true};
  const ask=()=>{const c=q.Q[q.i];$('rep-t').textContent=c[0];const o=c[2]||mix(c[1]);$('rep-o').replaceChildren(...o.map((t,i)=>{const b=document.createElement('button');b.className='btn';b.textContent=t;b.onclick=()=>r.answer(i);return b}));q.o=o;$('rep').hidden=false;r.rep=true};
  r.answer=i=>{if(!q||!q.o[i])return;const c=q.Q[q.i],ok=q.o[i]===c[1][0];q.ok+=ok;if(!ok)q.ng.push(`${c[3]}は「${c[1][0]}」`);if(++q.i<q.Q.length)return ask();const p=q.p,n=q.Q.length;P.rep+=q.ok/n*3;add(`${p.at}を報告`,`${q.ok}/${n}`);{const b=p;const s=label('✓','#1c7a4c');s.position.copy(b.p).y+=3.4;s.scale.setScalar(pt||b.far?clamp(b.l*.05,2,9):1.6);if(pt||b.far)s.position.y+=b.far*.08;S.scene.add(s);S.tmpObj.push(s);}const g=q.ng;hideRep();document.activeElement?.blur();
    say(g.length?'本部から確認がありました':'本部が位置と状況を確認しました',(g.length?'正しい'+g.join('、')+'。':'')+(r.n<6?`残り${6-r.n}${U1}`:'全員の報告が終わりました。指揮所へ戻ってください'),g.length>0)};
  const report=p=>{const[k,m]=where(p.p),D8=(a,n)=>`指揮所の${DIR[(a+8)%8]} 約${n}m`,w1=2+R(2),w2=-2-R(2),Q=[['指揮所から見て、どの方角ですか（地図のHが指揮所、上が北）',[D8(k,m),D8(k+w1,m),D8(k+w2,max(10,m+(m>90?-50:50)))],null,'場所']];
    if(p.see)Q.push(['何が見えますか',p.see,null,'様子']);else if(pt)Q.push(['何が見えますか',[SEE[p.at],...mix(Object.values(SEE).filter(v=>v!==SEE[p.at])).slice(0,2)],null,'様子']);else Q.push(['何人いますか',[p.cnt+'人'],['1人','2人','3人'],'人数'],['一番心配な人の様子は',[STATE[p.state]],Object.values(STATE),'様子']);q={p,Q,i:0,ok:0,ng:[]};ask()};
  r.mark=()=>{if(r.done)return;if(r.atBase)return end('捜索を終えました',r.n<6?`${6-r.n}${U1}を残して終了`:'');if(q)return say('先に、今の報告を終えてください');if(r.vid<.3&&X.view==='fpv')return say('映像がないため、確認できません');
    const f=X.camDir(new V3());const zr=min(3,sqrtZ(X.zoom||1)),za=X.zoom>1?max(.16,1.6/X.zoom):1;let b=null,ba=(pt?14:9)*za,kind='';for(const[k,a]of[['p',G],['d',S.deer],['c',S.crew||[]]])for(const o of a){tmp.copy(o.p).y+=1;tmp.sub(d.p);const l=tmp.length(),an=tmp.angleTo(f)/D;if(an<max(.8,(pt||o.see?12:max(4,9-l*.08))*za)&&an<ba&&l<(o.far?o.far*1.7:130)*zr){ba=an;b=o;b.l=l;kind=k}}
    if(b&&b.l>(b.far||50)*zr)return say('遠すぎて確認できません',`${round((b.far||50)*zr)}メートル以内まで近づく${V.site?'か、ズームを使って':'必要があります。近づいて'}ください`);
    if(!b||kind!=='p'){r.bad++;add(kind==='d'?'野生のシカを報告':kind==='c'?'活動中の消防隊員を報告':'何もない場所を報告','誤報');return say(kind==='d'?'シカでした':kind==='c'?'活動中の消防隊員でした':'対象は確認できません',kind?'赤外線だけで判断せず、通常カメラでも確かめます':'誤報として記録しました',true)}
    if(b.f)return say('ここは報告済みです');b.f=true;r.n++;P.find+=7;r.marks.push([b.p.x,b.p.z]);
    say(pt||b.see?`${b.at}を確認しました`:`${b.at}で要救助者を発見`,'その場で止まり、本部の質問に答えてください');report(b)};

  /* 自動帰還 */
  const top=()=>{let h=S.ground(base[0],base[2])+40;const n=40;for(let i=0;i<=n;i++){const x=lerp(d.p.x,base[0],i/n),z=lerp(d.p.z,base[2],i/n);h=max(h,S.ground(x,z)+28);for(const c of box)if(abs(x-c.x)<c.w+4&&abs(z-c.z)<c.d+4)h=max(h,c.b+10)}return h};
  r.rth=(why)=>{if(r.done||d.land||d.crash)return;if(rth&&!why){if(low||r.lnk<10)return say('今は自動帰還を止められません');rth=null;r.av=null;return say('自動帰還を止めました','手動で操縦できます')}X.setFm('gps');rth={h:top()};if(!why)say('指揮所へ自動で戻ります',`高度${round(rth.h-S.ground(base[0],base[2]))}メートルまで上がってから戻ります。もう一度押すと止まります`)};
  const auto=dt=>{if(!rth||d.land||d.crash){r.av=null;return}const x=base[0]-d.p.x,z=base[2]-d.p.z,l=hypot(x,z);let vx=0,vz=0,vy;if(rth.down){vy=agl()>9?-3:agl()>2.5?-1.4:-.6}else if(l>2){vy=clamp((rth.h-d.p.y)*.8,-2,5);if(d.p.y>rth.h-3){const v=min(11,l*.45+.4);vx=x/l*v;vz=z/l*v;let a=atan2(-x,-z)-d.yaw;a=atan2(sin(a),cos(a));d.yaw+=clamp(a,-1.2*dt,1.2*dt)}}else{vx=x*.9;vz=z*.9;vy=agl()>9?-3.2:agl()>2.5?-1.4:-.6}r.av=[vx,vy,vz]};

  /* 電波：距離と、間にある山や建物で弱くなる */
  const link=()=>{const p=S.pilot,py=S.ground(p[0],p[2])+2.2,n=26;let t=0,b=0;for(let i=1;i<n;i++){const u=i/n,x=lerp(p[0],d.p.x,u),y=lerp(py,d.p.y,u),z=lerp(p[2],d.p.z,u);if(y<S.ground(x,z))t++;else for(const c of box)if(y>c.a&&y<c.b&&abs(x-c.x)<c.w&&abs(z-c.z)<c.d){b++;break}}return clamp(104-home()*(V.lk||1)*(.15+.34*clamp(1-agl()/13,0,1))-min(75,t*9)-min(45,b*9),0,100)};

  const grade=(ok,w,a,c)=>{P.evM+=4;if(ok)P.ev+=4;add(w,ok?'良好':'要改善');say(a,c,!ok)};
  const EV=[ // 飛んでいる時間に合わせて順に起きる
    {at:38,go(){vEnd=9;this.bad=0;say('映像が途切れました','落ち着いて対応してください',true)},tick(u,dt){if(u>3&&spd()>2.2)this.bad+=dt;if(u<9)return;vEnd=0;grade(this.bad<1,'映像が途切れたときの対応',this.bad<1?'映像が戻りました。止まって待てました':'映像が戻りました',this.bad<1?'見えないあいだは動かさないのが基本です':'映像がないまま動かすと、障害物に気づけません。まず止まります');return true}},
    {at:75,go(){const e=V.event;this.m=0;if(e==='flow')say('火砕流が発生。川筋から離れてください','20秒以内に、谷の中心から70メートル以上離れるか、高度120メートル以上へ上がります',true);else if(e==='after')say(V.city?'強い余震です。建物から離れてください':'強い余震です','20秒以内に、地面から15メートル以上の高さへ上がります',true);else{S.heli.visible=true;say(...heliTx,true)}},
      tick(u,dt){const e=V.event;if(e==='flow'){const f=lerp(V.F[0],V.F[1],clamp(u/22,0,1));if(u<34)S.intro.puff(u<22?f:null,dt);if(u>6&&u<26&&(V.inFlow?V.inFlow(d.p.x,d.p.z,f):abs(d.p.x-V.riv(d.p.z))<70&&d.p.z<0&&abs(-d.p.z-f)<90)&&agl()<120)this.m=1;if(u<36)return;S.intro.puffOff();grade(!this.m,'火砕流からの退避',this.m?'退避が遅れました':'火砕流が収まりました。観測を再開してください',this.m?'熱と灰で機体を失うおそれがあります':'');return true}
        if(e==='after'){X.shake(u<9?(1-u/9)*(.6+.4*sin(u*9)):0);if(u>20&&agl()<13&&!d.land)this.m=1;if(u<24)return;grade(!this.m,'余震への対応',this.m?'余震のあいだ低く飛んでいました':'揺れが収まりました。捜索を再開してください',this.m?'建物が崩れると巻き込まれます':'');return true}
        V.heli?S.heli.position.set(...V.heli(u/45)):S.heli.position.set(lerp(-60,40,u/45),75+max(0,S.ground(0,0)),lerp(320,-320,u/45));if(u>20&&u<34&&agl()>30)this.m=1;if(u>36&&!this.d){this.d=1;grade(!this.m,'有人ヘリへの対応',this.m?'退避が遅れました':'ヘリが通過しました。捜索を再開してください',this.m?'有人機の優先は絶対です':'')}if(u>50){S.heli.visible=false;return true}}},
    {at:140,go(){this.ok=0;gust=1;say('上空の風が急に強まりました','12m/sの突風です。高いほど風は強くなります',true)},tick(u){if(u>12&&(agl()<30||d.land||rth))this.ok++;this.n=(this.n||0)+(u>12);if(u<26)return;gust=0;const k=this.ok>this.n*.6;grade(k,'突風への対応',k?'風が収まりました。良い判断でした':'風が収まりました',k?'高度を下げるか戻ることで、流される危険を減らせます':'高いところに残ると、流されて戻れなくなることがあります');return true}}];
  r.w0=()=>{const a=.55+.45*min(1,agl()/45),w=+X.opt.wind;r.gk=(r.gk||0)+((gust?1:0)-(r.gk||0))*.004;return lerp(w,max(w,12*a),r.gk)};

  r.tick=dt=>{if(r.done)return;r.t+=dt;if(r.t>L){P.ret=r.atBase?P.ret:0;return end('時間切れです')};auto(dt);
    if((linkT-=dt)<0){linkT=.25;r.lnk+=(link()-r.lnk)*.6;const dy=max(0,top()-d.p.y);need=home()/9*.17+dy*.05+3}
    r.vid=vEnd?0:clamp((r.lnk-14)/22,0,1);
    if(d.land){
      if(home()<7&&flew>8){if(!left){left=true;r.atBase=true;const b=r.bat;P.ret=6+(b>=20?8:b>=10?4:0);if(r.n===6){add(`指揮所に帰還、電池の残り${round(b)}%`,b>=20?'良好':'余裕不足');return end('任務完了')}
          add(`途中で帰還、電池の残り${round(b)}%`,b>=20?'良好':'余裕不足');swap=6;say('指揮所に戻りました','電池を交換しています。続けるなら、そのまま待ってください')}
        if(swap>0&&(swap-=dt)<=0){r.bat=100;warned=low=0;flew=0;left=false;say('電池を交換しました','離陸して捜索を続けてください')}}if(low&&!r.atBase)return end('指揮所に戻れませんでした','電池を残して戻る判断が遅れました');rth=null;r.av=null;return}
    flew+=dt;if(flew>3){left=false;r.atBase=false}swap=0;r.air+=dt;const w=X.wind.length();r.bat=max(0,r.bat-dt*(X.bt||1)*(.105+.0006*(d.v.x**2+d.v.z**2)+.02*max(0,d.v.y)+.0004*w*w));
    if(!warned&&r.bat<need+20){warned=1;say('戻り始める電池残量です',`残り${round(r.bat)}%。帰りに約${round(need)}%かかり、余裕を20%見ています`,true)}
    if(!low&&r.bat<8){low=1;rth={down:1};say('電池がわずかです。その場に自動で降ります','戻り始めるのが遅れました',true);add('電池不足で自動着陸','要改善')}
    if(r.bat<=0)return X.crash('電池が切れて落下しました');
    if(r.lnk<10){lost+=dt;if(lost>2&&!rth){r.rth('link');add('電波が途切れ、自動帰還が作動','要改善');say('電波が途切れ、自動帰還が始まりました','山や建物の陰に入ると、電波が届きません。高度を上げると戻ります',true)}}else lost=0;
    if(r.lnk<32&&!vEnd&&!(r.lw>r.t)){r.lw=r.t+25;say('電波が弱くなっています','高度を上げるか、指揮所のほうへ戻ってください',true)}
    {const e=EV.find(e=>e.on);if(e){evT+=dt;if(e.tick(evT,dt)){e.on=0;ev++}}else if(r.n<6&&EV[ev]&&r.air>EV[ev].at&&!q&&!rth){EV[ev].on=1;evT=0;EV[ev].go()}}};
  r.hud=()=>{const b=$('g-bat'),k=$('g-lnk');b.textContent=round(r.bat)+'%';b.classList.toggle('lo',r.bat<need+20);k.textContent=['×','弱','中','強'][r.lnk<10?0:r.lnk<36?1:r.lnk<65?2:3];k.classList.toggle('lo',r.lnk<36);$('b-rh').setAttribute('aria-pressed',!!rth);
    const v=X.view==='fpv'&&!X.replay?1-r.vid:0;$('vl').style.opacity=v;$('vl').hidden=v<.02;const t=r.atBase?'捜索を終える':pt?'観測を報告':'発見を報告';if(r.mt!==t){r.mt=t;$('b-mk').firstChild.textContent=t}};
  r.lab='報告';r.val=()=>r.n+'/6'+U1;r.time=()=>L-r.t;r.dbg={P,get need(){return need},get rth(){return rth},get q(){return q}};return r}
