// 九州7県の想定。過去の災害の特徴だけを借りた架空の地域で、実在の地形や被災者は再現しない
import {lerp,sst,noise,fbm,hash} from './engine.js';
const {sin,cos,abs,min,max,hypot,atan2,exp,PI}=Math;
const R=z=>22*sin(z/85);
/* 谷の地形。rw=川の半幅、bank=岸の高さ、fw=平地の半幅、hh=山の高さ */
const valley=({rw=10,bed=-2.4,bank=1.2,rise=2.2,fw=58,hh=120,wob=26,r=R})=>(x,z)=>{const d=abs(x-r(z));let h=d<rw?bed+.5*noise(x/3,z/3):lerp(bed+.4,bank,sst(rw,rw+6.5,d))+sst(rw+6,fw+2,d)*rise;const e=d+(fbm(x/40+7,z/40)-.5)*wob;h+=sst(fw,fw+242,e)*(hh+fbm(x/70,z/70)*70)+sst(fw+2,fw+32,e)*(fbm(x/26,z/26)-.4)*16;return h};
const woodV=(fw,r=R,wob=26)=>(x,z)=>abs(x-r(z))+(fbm(x/40+7,z/40)-.5)*wob-fw;
const rough=(x,z)=>2.6*fbm(x/6,z/6)+.8+fbm(x/1.7,z/1.7)*.5;
const heliTx=['有人ヘリが接近中。高度30メートル以下へ退避してください','20秒以内に高度を下げます。着陸しても構いません'];

/* ── 大分 ── */
const oSlide=(x,z)=>{const w=lerp(36,15,sst(30,95,x)),d=abs(z+45+9*sin(x/22)+3*sin(x/5));return(1-sst(w-7,w,d))*sst(18,30,x)*(1-sst(160,185,x))};
/* ── 福岡：谷全体を泥と流木が流れ下る ── */
const fG=[[-62,1,13],[-128,1,17],[-96,-1,15],[-185,-1,18],[-205,1,14]];
const fSlide=(x,z)=>{const u=x-R(z),d=abs(u);let s=(1-sst(30,39,d+(fbm(x/14,z/14)-.5)*16))*(1-sst(-34,-4,z));for(const[c,k,w]of fG){if(u*k<20)continue;const q=abs(z-c+7*sin(x/19)+3*sin(x/6)),ww=w*(1-.35*sst(60,150,d));s=max(s,(1-sst(ww-5,ww,q))*(1-sst(150,185,d)))}return s};
/* ── 熊本：川の流れる市街地 ── */
const kR=z=>9*sin(z/120);
const kSlide=(x,z)=>{const w=lerp(30,58,sst(40,130,x)),d=abs(z+75+10*sin(x/27)+4*sin(x/6));return(1-sst(w-9,w,d))*sst(8,20,x-R(z))*(1-sst(205,235,x))};
/* ── 宮崎：深い渓谷 ── */
const mSl=[[-22,1,15],[-150,-1,18],[-165,1,15]];
const mSlide=(x,z)=>{const u=x-R(z),d=abs(u);let s=0;for(const[c,k,w]of mSl){if(u*k<24)continue;const q=abs(z-c+6*sin(x/17)+3*sin(x/5));s=max(s,(1-sst(w-5,w,q))*(1-sst(150,180,d)))}return s};
/* ── 鹿児島：海と崖にはさまれた細い土地 ── */
const cst=z=>10+6*sin(z/60)+sst(85,165,z)*95,strip=z=>46+34*sst(15,60,z);
const gSl=[[-112,17],[-46,20],[8,13]];
const gSlide=(x,z)=>{const e=cst(z)-x;if(e<-14)return 0;let s=0;for(const[c,w]of gSl){const q=abs(z-c+6*sin(x/15)+3*sin(x/5)),ww=w*(1+.35*(1-sst(20,60,e)));s=max(s,(1-sst(ww-5,ww,q))*(1-sst(150,175,e))*sst(-14,-4,e))}return s};
/* ── 長崎：火山 ── */
const VC=[34,-322],nR=z=>22*sin(z/85),nSlide=(x,z)=>{const d=abs(x-nR(z)-lerp(0,12,sst(-180,-300,z))),w=lerp(40,24,sst(-60,-230,z))+(fbm(x/16,z/16)-.5)*12;return(1-sst(w-8,w,d))*(1-sst(-52,-22,z+9*sin(x/14)))*sst(-318,-300,z)};
const nVal=valley({rw:7,bed:-1.5,bank:1.4,rise:2.6,fw:66,hh:46});

export const ORDER=['oita','fukuoka','saga','nagasaki','kumamoto','miyazaki','kagoshima'];
export const KY={
oita:{tag:'土砂崩れ',n:'大分県',ev:'豪雨の土砂崩れ',from:'令和2年7月豪雨',day:'2020年7月',sky:'day',clock:[14,32],
 small:'裏山が崩れ、土砂が集落に流れ込んだ',
 facts:['7月6日から8日にかけて記録的な大雨となり、県内で6名の方が犠牲になりました。','日田市や由布市で、川の氾濫や土砂災害が起きました。'],look:'裏山と川の両方から被害が来る谷あいで、孤立した家を順番に確認します。',
 src:[['大分地方気象台','https://www.data.jma.go.jp/oita/saigai/index.html']],
 riv:R,rw:10,gnd0:valley({}),slide:oSlide,add:(x,z,s)=>s*(x>80?-7+3*fbm(x/8,z/8):rough(x,z)),dir:[1,0],F:[190,8],span:[-74,-16],wood:woodV(63),
 wy:[-.9,-.9],hot:[60,-45],cap:['大雨で裏山が崩れた','土砂が集落に流れ込み、住民と連絡が取れません'],hq:'土砂災害 発生',
 shot:(t,u)=>({p:[lerp(-26,-17,u),lerp(25,21,u),lerp(14,4,u)],t:[lerp(98,46,sst(2,7.6,t)),lerp(36,7,sst(2,7.6,t)),-44],f:[70,8,-45]}),cam3:[[16,66,2],[24,58,-10],[42,3,-46],[50,3,-46]]},

fukuoka:{tag:'流木',n:'福岡県',ev:'豪雨と流木',from:'平成29年7月九州北部豪雨',day:'2017年7月5日',sky:'rain',clock:[15,40],
 small:'山が何か所も崩れ、流木と泥が谷を埋めた',
 facts:['福岡・大分の両県で、37名が亡くなり、4名が行方不明になりました（2017年11月時点）。','朝倉市、東峰村、日田市では道路や鉄道橋が失われ、多くの集落が孤立しました。','大量の流木が橋をふさぎ、氾濫が広がりました。'],look:'流木で道がふさがるため、上流の家ほど発見が遅れます。上流まで川沿いに確認します。',
 src:[['内閣府 広報ぼうさい','https://www.bousai.go.jp/kohou/kouhoubousai/h29/88/disaster.html'],['消防白書','https://www.fdma.go.jp/publication/hakusho/h29/topics1/61.html'],['土木学会 調査報告','https://committees.jsce.or.jp/report/system/files/H29%E4%B9%9D%E5%B7%9E%E5%8C%97%E9%83%A8%E8%B1%AA%E9%9B%A8%E7%81%BD%E5%AE%B3%E8%AA%BF%E6%9F%BB%E5%9B%A3_%E5%A0%B1%E5%91%8A%E6%9B%B8.pdf']],
 riv:R,rw:10,gnd0:valley({hh:105}),slide:fSlide,add:(x,z,s)=>{const d=abs(x-R(z));return s*(d>62?-4+2*fbm(x/8,z/8):sst(13,18,d)*(.7+1.1*fbm(x/6,z/6)+fbm(x/1.7,z/1.7)*.4))},dir:[0,-1],F:[255,4],span:[-46,46],wood:woodV(63),logs:560,jam:true,
 wy:[-1.1,-.3],hot:[0,-80],cap:['山が崩れ、流木と泥が谷を埋めた','橋がふさがり、上流の集落が孤立しています'],hq:'流木・土砂災害 発生',
 shot:(t,u)=>({p:[lerp(-30,-22,u),lerp(30,24,u),lerp(44,34,u)],t:[lerp(6,2,u),lerp(16,3,sst(1,7,t)),lerp(-150,-28,sst(1,7.6,t))],f:[0,4,-60]}),cam3:[[-6,64,-20],[2,60,-52],[0,2,-92],[2,2,-112]]},

saga:{tag:'浸水',n:'佐賀県',ev:'広い平野の浸水',from:'令和元年佐賀豪雨',day:'2019年8月28日',sky:'rain',clock:[6,10],
 small:'町も田んぼも水につかり、病院が孤立した',
 facts:['六角川の流域で約6,900ヘクタールが浸水し、2,936戸の家屋が水につかりました。','県内で3名が亡くなりました。','浸水で道が使えず病院が孤立し、鉄工所から油も流れ出ました。'],look:'目印の少ない広い水面では、自分の位置を見失いやすくなります。区域を決めて端から順に見ます。',
 src:[['国土交通省 武雄河川事務所','https://www.qsr.mlit.go.jp/takeo/rokkaku_project/r0108_gouu.html'],['消防庁 検討会資料','https://www.fdma.go.jp/singi_kento/kento/items/post-44/02/shiryou2-1-3.pdf'],['内閣府 被害状況','https://www.bousai.go.jp/updates/r18gatuoame/pdf/r1_8gatuoame_12.pdf']],
 riv:R,rw:12,gnd0:(x,z)=>{const d=abs(x-R(z));let h=d<12?-2.6+.4*noise(x/3,z/3):lerp(-2.2,2.95,sst(12,18,d));h=lerp(h,.55+.35*noise(x/26,z/26),sst(23,33,d));return h+sst(235,420,abs(x)+(fbm(x/50,z/50)-.5)*60)*(95+fbm(x/60,z/60)*60)},slide:()=>0,add:()=>0,dir:[1,0],F:[-900,-900],span:[0,0],wood:(x,z)=>abs(x)+(fbm(x/50,z/50)-.5)*60-262,flat:true,
 wy:[-1,2.05],wcol:{deep:[.105,.085,.05],shal:[.16,.13,.08],clear:1.1,rough:.09,flow:[.012,.016],scale:.07,foam:.06,op:.93},hot:[70,-50],baseY:3.3,cap:['川があふれ、町が水につかった','道路が使えず、病院と家屋が孤立しています'],hq:'広い範囲で浸水',
 shot:(t,u)=>({p:[lerp(-64,-40,u),lerp(34,30,u),lerp(66,48,u)],t:[lerp(30,60,u),1,lerp(-40,-52,u)],f:[40,2,-20]}),cam3:[[20,66,20],[42,60,-6],[70,3,-46],[84,3,-40]]},

nagasaki:{tag:'火砕流',n:'長崎県',ev:'火山の火砕流と土石流',from:'雲仙普賢岳噴火',day:'1991年6月3日',sky:'ash',clock:[16,8],pts:true,event:'flow',
 small:'立入禁止区域の外から、火山のようすを観測する',
 facts:['6月3日の大きな火砕流で、43名が亡くなるか行方不明になりました。','人の住む地域で初めて、災害対策基本法に基づく警戒区域が設けられました。','土石流も繰り返し起き、立入禁止区域では無人の機械で土砂を取り除きました。'],look:'人が入れない区域を機体で観測します。火砕流の通り道の上にとどまらないことを最優先にします。',
 src:[['内閣府 災害教訓の継承','https://www.bousai.go.jp/kyoiku/kyokun/kyoukunnokeishou/rep/1990_unzen_funka/index.html'],['国土交通省 九州地方整備局','https://www.qsr.mlit.go.jp/bousai/index_c11.html']],
 riv:nR,rw:7,gnd0:(x,z)=>{const r=hypot(x-VC[0],z-VC[1]),c=178*exp(-((r/128)**1.45))+(r<30?14*(1-sst(12,30,r))+fbm(x/5,z/5)*7:0);return max(nVal(x,z)*(1-sst(210,90,r)*.7),0-3)+c+(r<190?(fbm(x/15,z/15)-.5)*13*sst(200,120,r)-9*abs(sin(atan2(z-VC[1],x-VC[0])*7+fbm(x/30,z/30)*3))*sst(170,90,r)*sst(12,40,r):0)},slide:nSlide,add:(x,z,s)=>s*(z<-190?-5+2.5*fbm(x/8,z/8):.9+1.6*fbm(x/7,z/7)+.4*fbm(x/1.7,z/1.7)),dir:[0,-1],F:[300,20],span:[-40,60],wood:woodV(70,nR),
 wy:[-9,-9],map:3.4,hot:[10,-130],ash:true,vc:VC,roadZ:[-150,430],cap:['溶岩ドームが崩れ、火砕流が発生','住民は避難済み。警戒区域には誰も入れません'],hq:'火砕流 発生',
 shot:(t,u)=>({p:[lerp(-64,-52,u),lerp(44,40,u),lerp(66,48,u)],t:[lerp(24,12,u),lerp(96,24,sst(2,8,t)),lerp(-250,-130,sst(2,8,t))],f:[0,20,-120]}),cam3:[[-34,104,-60],[-26,100,-92],[14,20,-190],[18,40,-230]]},

kumamoto:{tag:'地震',n:'熊本県',ev:'大地震',from:'平成28年熊本地震',day:'2016年4月16日',sky:'night',clock:[1,25],event:'after',
 small:'深夜の本震で、市街地のビルや家が倒れた',
 facts:['4月14日と16日に、同じ地域で震度7を2回観測しました。','関連死も含めて228名が亡くなり、約20万戸の住宅が被害を受けました（防災白書 平成29年版）。','南阿蘇村では大規模な斜面崩壊が起き、阿蘇大橋が失われました。'],look:'夜間は赤外線が頼りになります。余震で建物がさらに崩れるため、低く近づきすぎないようにします。',
 src:[['内閣府 防災白書','https://www.bousai.go.jp/kaigirep/hakusho/h29/honbun/0b_1s_01_01.html'],['京都大学防災研究所','https://landslide.dpri.kyoto-u.ac.jp/cms/wp-content/uploads/2024/06/takano.pdf']],
 riv:kR,rw:10,city:true,sx:[-156,-100,-44,30,88,146],sz:[-206,-170,-120,-70,-26,18,62,110,180,212],road:()=>-44,gnd0:(x,z)=>{const d=abs(x-kR(z));let h=d<10?-2.4+.5*noise(x/3,z/3):lerp(-2,2.2,sst(10,16,d));return h+sst(245,430,max(abs(x),abs(z)*.8)+(fbm(x/50,z/50)-.5)*50)*(95+fbm(x/60,z/60)*60)},slide:()=>0,add:()=>0,dir:[1,0],F:[240,-225],span:[-120,40],wood:(x,z)=>max(abs(x),abs(z)*.8)+(fbm(x/50,z/50)-.5)*50-262,quake:.46,
 wy:[-.9,-.9],hot:[-60,-50],cap:['深夜、震度7の揺れが再び襲った','建物が倒れて道がふさがり、住民と連絡が取れません'],hq:'地震被害 多数',
 shot:(t,u)=>({p:[lerp(-19,-23,u),lerp(17,13,u),lerp(34,10,u)],t:[lerp(-60,-58,u),lerp(6,5,u),lerp(-34,-44,u)],f:[-50,6,-20]}),cam3:[[10,80,10],[-14,72,-14],[-70,4,-46],[-78,4,-52]]},

miyazaki:{tag:'増水',n:'宮崎県',ev:'台風による渓谷の増水',from:'平成17年 台風14号',day:'2005年9月6日',sky:'rain',clock:[10,20],
 small:'川が激流になり鉄道橋が流され、山の集落が孤立した',
 facts:['県内の山間部では、雨量が1,300ミリを超えた所がありました。','県内で13名が亡くなり、うち11名は土砂災害によるものでした。','高千穂鉄道の橋が流され、全線が不通になりました。'],look:'深い谷では、電波と位置の測定が不安定になりがちです。高度を保ち、谷の壁との距離に気をつけます。',
 src:[['国土交通省 水害の記録','https://www.mlit.go.jp/river/pamphlet_jirei/bousai/saigai/2006/06.pdf'],['国土交通省 水害レポート2005','https://www.mlit.go.jp/river/pamphlet_jirei/bousai/saigai/kiroku/suigai2005/kyusyu.html']],
 riv:R,rw:15,bw:26,gnd0:valley({rw:15,bed:-7,bank:7.2,rise:2.4,fw:56,hh:165,wob:20}),slide:mSlide,add:(x,z,s)=>s*(abs(x-R(z))>62?-5+3*fbm(x/8,z/8):rough(x,z)),dir:[1,0],F:[190,-70],span:[-48,4],wood:woodV(58,R,20),
 wy:[-4.6,1.7],by:8,rail:-84,wcol:{deep:[.12,.082,.045],shal:[.2,.14,.08],clear:2,rough:.2,flow:[.03,.2],scale:.12,foam:.85,op:.95},hot:[0,-84],hy:10.2,cap:['台風で川があふれ、鉄道橋が流された','道路も崩れ、谷の奥の集落が孤立しています'],hq:'河川氾濫・土砂災害',
 shot:(t,u)=>({p:[lerp(-16,-10,u),lerp(27,23,u),lerp(-12,-26,u)],t:[lerp(-14,-18,u),6,-88],f:[-10,4,-84]}),cam3:[[-20,70,-30],[-16,64,-46],[-18,2,-86],[-10,2,-92]]},

kagoshima:{tag:'崖崩れ',n:'鹿児島県',ev:'崖崩れによる孤立',from:'平成5年8月豪雨（8・6水害）',day:'1993年8月6日',sky:'rain',clock:[18,5],
 small:'崖が次々に崩れ、国道と列車が海ぎわに取り残された',
 facts:['県内で48名が亡くなり、1名が行方不明になりました。','国道10号沿いの崖が、4キロの区間で22か所崩れました。','車約1,200台や列車の乗客など、およそ3,000名が孤立し、海から救助されました。'],look:'前後の道がふさがると、助けは海からしか来られません。救助艇が近づける場所も一緒に探します。',
 src:[['内閣府 災害対応資料集','https://www.bousai.go.jp/kaigirep/houkokusho/hukkousesaku/saigaitaiou/output_html_1/case199302.html'],['鹿児島地方気象台','https://www.data.jma.go.jp/kagoshima/dis/199308/index.html']],
 riv:z=>cst(z)+30,rw:30,coast:cst,strip,gnd0:(x,z)=>{const e=cst(z)-x,w=strip(z);if(e<0)return max(-14,-1.6+e*.28+noise(x/4,z/4)*.6);let h=lerp(-1.2,2.3,sst(0,4,e))+sst(4,w,e)*1.6;const c=e-w+(fbm(x/22,z/22)-.5)*14;return h+sst(0,52,c)*92+sst(40,300,c)*(70+fbm(x/70,z/70)*50)+sst(4,30,c)*(fbm(x/13,z/13)-.5)*17},slide:gSlide,add:(x,z,s)=>{const e=cst(z)-x;return s*(e>strip(z)+6?-7+3*fbm(x/7,z/7):e<4?2.4*sst(-14,4,e):rough(x,z))},dir:[-1,0],F:[165,-22],span:[-134,26],wood:(x,z)=>cst(z)-x-strip(z)-3+(fbm(x/22,z/22)-.5)*14,road:z=>cst(z)-11,train:z=>cst(z)-23,
 wy:[-.55,-.55],wcol:{deep:[.03,.055,.055],shal:[.13,.14,.11],clear:.5,rough:.13,flow:[.02,.014],scale:.05,foam:.9,op:.75},sea:true,hot:[-14,-46],cap:['崖が次々に崩れ、道と線路が断たれた','国道と列車に、多くの人が取り残されています'],hq:'土砂災害 同時多発',
 shot:(t,u)=>({p:[lerp(78,70,u),lerp(32,26,u),lerp(30,14,u)],t:[lerp(-50,-8,sst(2,8,t)),lerp(40,6,sst(2,8,t)),-44],f:[-20,8,-44]}),cam3:[[44,62,-10],[36,58,-24],[-10,3,-44],[-8,3,-50]]}
};
export {heliTx};
