# ゲームに入れる効果音を1本のmp3（se.mp3）にまとめる。並び（開始秒・長さ）は se.json。先頭に位置合わせ用の印（インパルス）
import json,subprocess,numpy as np,real as C
from make import SR,N,Mix,hp,lp,phone
from real import L,CA,RP,IM,IN,SK,OG,slide
C.CUR='game';rng=np.random.default_rng(5)
from scipy.signal import resample
def rate(x,r):return resample(x,max(8,int(len(x)/r)))
def env(x,a,b):
    x=x.copy();n=min(N(a),len(x));x[:n]*=np.linspace(0,1,n);n=min(N(b),len(x));x[-n:]*=np.linspace(1,0,n);return x
# 録音から、カード1枚が弾ける瞬間だけを切り出す
G=[]
for f,a,b in((CA+'cardSlide1.ogg',.1,.3),(CA+'cardSlide2.ogg',0,.2),(CA+'cardSlide3.ogg',.03,.2),(CA+'cardSlide6.ogg',.1,.3),(CA+'cardPlace1.ogg',.1,.3),(CA+'cardFan2.ogg',.9,1.2),(CA+'cardSlide5.ogg',.02,.3)):
    x=hp(L(f,a,b),500);i=int(np.abs(x).argmax());g=x[max(0,i-N(.002)):i+N(.032)].copy();g*=np.exp(-np.arange(len(g))/SR*70);g=env(g,.0008,.008);G.append(g/np.abs(g).max())
def snaps(m,ts,gain,pitch,pan):
    for i,t in enumerate(ts):m.add(rate(G[rng.integers(len(G))],pitch(i)*rng.uniform(.93,1.07)),max(0,t-.002),gain(i)*rng.uniform(.8,1.1),pan(i))
n=36
def shLift():
    m=Mix(.62);m.add(L(SK+'whooshes/whoosh-medium-soft.wav'),0,.42);m.add(slide(7),.03,.45);return m.b
def shSplit():
    m=Mix(.42);m.add(slide(8),0,.8,-.65);m.add(slide(4),.03,.8,.65);return m.b
def shBend():
    m=Mix(.30);x=env(rate(L(RP+'bookFlip2.ogg',.02,.36),1.25),.10,.03);m.add(x,0,.5);m.add(env(rate(L(CA+'cardTakeOutPackage2.ogg',.1,.45),1.3),.15,.02),0,.28);return m.b
def shRiffle():      # venue3d.js の r=seg(u,1+.58i/36,1.1+.58i/36)：カードiが着くのは開始から .58i/36+.045
    m=Mix(.80);snaps(m,[.58*i/n+.045 for i in range(n)],lambda i:.50+.42*i/n,lambda i:.86+.42*i/n,lambda i:(-1 if i%2==0 else 1)*.6*(1-.6*i/n))
    m.add(env(L(CA+'cardTakeOutPackage1.ogg',0,.5),.05,.1),.03,.16);m.add(env(L(CA+'cardTakeOutPackage2.ogg',.05,.5),.05,.1),.28,.16);return m.b
def shPush():        # 1.66→1.86 で押し込み、.20で「トン」
    m=Mix(.42);m.add(slide(5),0,.55,-.4);m.add(slide(6),.02,.55,.4);m.add(L(RP+'bookPlace2.ogg',.05),.185,.85);m.add(L(IM+'impactSoft_medium_000.ogg'),.185,.35);return m.b
def shFall():        # 1.84から反り、2.02+.2i/36 で上の札から落ちる → .47で「トン」
    m=Mix(.75);m.add(env(rate(L(RP+'bookFlip2.ogg',.02,.3),1.4),.08,.03),0,.3)
    snaps(m,[.18+.2*i/n+.05 for i in range(n)],lambda i:.34+.30*np.sin(np.pi*(i+1)/n),lambda i:1.35-.45*i/n,lambda i:rng.uniform(-.35,.35))
    m.add(env(L(RP+'bookFlip1.ogg',.42,.68),.06,.08),.19,.42);m.add(L(RP+'bookPlace3.ogg',.02),.47,.7);return m.b
def shTwist():       # ひねって揃える
    m=Mix(.46);m.add(env(rate(L(CA+'cardFan1.ogg',.05,.62),1.5),.03,.06),0,.8);return m.b
def one(x,pan=0,d=None):
    m=Mix(d or len(x)/SR+.02);m.add(x,0,1,pan);return m.b
def layer(d,*a):
    m=Mix(d)
    for q in a:m.add(*q)
    return m.b
OGm=OG+'04_magic_spells/';OGx=OG+'03_explosions_destruction/'
S={'shLift':(shLift(),.55),'shSplit':(shSplit(),.72),'shBend':(shBend(),.42),'shRiffle':(shRiffle(),.95),'shPush':(shPush(),.85),'shFall':(shFall(),.88),'shTwist':(shTwist(),.62),
**{f'flip{i+1}':(one(slide(k)),.62) for i,k in enumerate((4,5,6,7,8))},
'draw1':(C.draw(),.70),'place1':(C.place(),.72),'place2':(layer(.5,(L(CA+'cardPlace3.ogg',.42,.75),0,.8),(L(IM+'impactWood_medium_002.ogg'),.03,.3)),.72),
'land1':(layer(2.0,(L(IM+'impactMining_000.ogg'),0,.75),(L(SK+'cinematic-hits/cinematic-drum-big.wav'),0,.9),(L(CA+'cardPlace1.ogg',.14,.4),0,.5)),.92),
'rise1':(one(L(SK+'whooshes/whoosh-medium-hard.wav')),.45),
'gather1':(one(L(SK+'risers-and-fallers/riser-1s-soft.wav')),.40),
'cast1':(layer(1.6,(L(OGm+'Healing Spell Impact 2_s08.wav',.40),0,.85),(L(OGm+'Ice Spell Impact 1_s06.wav',.42),0,.55)),.72),
'bless1':(layer(1.1,(lp(rate(L(OGm+'Healing Spell Impact 2_s08.wav',.40),.8),3200),0,.8),(L(SK+'whooshes/whoosh-medium-soft.wav'),0,.4)),.62),   # 風鈴に聞こえる音は使わない
'dash1':(C.dash(),.62),'hit1':(C.hit(),.92),
'hit2':(layer(.9,(L(IM+'impactPunch_heavy_002.ogg'),0,1),(L(IM+'impactPlate_medium_002.ogg'),0,.28),(L(SK+'impacts/impact-heavy-hard.wav'),0,.5)),.92),
'guard1':(layer(.6,(lp(L(IM+'impactMining_002.ogg'),1600),0,.6),(L(IM+'impactSoft_medium_000.ogg'),0,.8)),.62),
'break1':(layer(1.7,*[(L(OGx+f'BreakGlass_0{i+1}_s01.wav'),t,g,q) for i,(t,g,q) in enumerate(((0,.8,-.4),(.11,.45,.5),(.25,.3,-.1)))],(L(OGx+'explosion_crunch_001_48kHz_16bit_1.36s_5803a7f0_s04.wav'),0,.4)),.85),
'shrine1':(C.shrine(),.95),
'charge1':(one(L(SK+'risers-and-fallers/riser-1s-strong.wav',.05)),.60),
'evolve1':(layer(1.9,(L(SK+'cinematic-hits/cinematic-drum-big.wav'),0,.7),(L(OGm+'Healing Spell Impact 1_s08.wav',.5),0,.6)),.80),
'awaken1':(layer(3.0,(L(SK+'cinematic-hits/cinematic-drum-massive.wav'),0,.95),(L(SK+'cinematic-hits/cinematic-thunder-big.wav'),0,.55),(L(OGm+'Healing Spell Impact 1_s08.wav',.5),0,.4)),.95),
'press1':(C.press(),.34),'pick1':(one(rate(L(CA+'cardSlide2.ogg',.03,.2),1.15)),.38),
'awakenP1':(layer(3.0,(L(SK+'cinematic-hits/cinematic-drum-massive.wav'),0,.95),(L(SK+'cinematic-hits/cinematic-thunder-big.wav'),0,.55),(L(OGm+'Healing Spell Impact 1_s08.wav',.5),0,.4),(L(SK+'shimmers/shimmer-long-sparkle.wav'),.03,.2)),.95)}
out=[np.zeros((N(.05),2))];out[0][N(.02)]=.95;out.append(np.zeros((N(.25),2)));T0=N(.02);pos=N(.30);J={}
def chosen():   # 効果音えらびで選ばれた音（god.py）：召喚B＝summonUp（浮いている間・終わりが着地）＋summonHit（着地）
    import god as G
    G.finish(G.smB());w=G.finish.w;up=G.finish(G.smB('up'),w)[:N(G.S0+.06)];z=N(.08);up[-z:]*=np.linspace(1,0,z)[:,None]
    import battle as BT   # 攻撃と撃破（battle.py）：dash＝突っ込む、hit＝当たる（3種）、hitS＝反撃、ko＝当たって砕ける
    import fin as FN   # 決着（fin.py の B 雷と爆発）：finUp＝ひびが走る1.45秒、finEnd＝砕け散る
    b=BT.bank('B');atk={**BT.bank('C'),'ko1':b['ko1'],'dashK1':b['dash1'],**FN.bank('B')}   # 選ばれた音：攻撃＝C、撃破＝B（dashK は撃破するときの突っ込む音）
    return {'summonUp1':up,'summonHit1':G.finish(G.smB('hit'),w)[N(G.S0):],**atk}
if __name__=='__main__':
    S.pop('break1');CH=chosen();[S.pop(k,None) for k in CH];S.update({k:(b,0) for k,b in CH.items()})
    F={}
    for k,(b,pk) in S.items():
        if k in CH:F[k]=b;J[k]=[round((pos-T0)/SR,4),round(len(b)/SR,3)];out+=[b,np.zeros((N(.06),2))];pos+=len(b)+N(.06);continue
        b=phone(b) if k[0:2]!='sh' or k=='shrine1' else b
        e=np.abs(b).max(1);end=np.nonzero(e>e.max()*.004)[0][-1]+N(.02);b=b[:end].copy();z=min(len(b),N(.06));b[-z:]*=np.linspace(1,0,z)[:,None];b=np.tanh(b/np.abs(b).max()*1.15)/np.tanh(1.15)*pk
        F[k]=b;J[k]=[round((pos-T0)/SR,4),round(len(b)/SR,3)];out+=[b,np.zeros((N(.06),2))];pos+=len(b)+N(.06)
    w=(np.clip(np.concatenate(out),-1,1)*32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','128k','-map_metadata','-1','se.mp3'],input=w,check=True)
    json.dump(J,open('se.json','w'));np.savez('se.npz',**F);print(pos/SR,'s',json.dumps(J));print(sorted(set(C.USED['game'])))
