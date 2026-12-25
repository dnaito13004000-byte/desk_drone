# 攻撃と撃破の音の候補（A 斬撃／B 重い打撃／C 衝撃波）。すべてCC0のフリー音源を切って重ねる
# スマホの小さなスピーカーで聞こえるのは200Hzより上なので、低音だけに頼らず、当たった瞬間の硬い音（1〜8kHz）を必ず入れる
import numpy as np,sys,json,subprocess
import god as G,real as C
from god import L,F,M,fade,rate,lp,hp,RB,SLAM,ICE
from make import SR,N
IM,SK,RP=C.IM,C.SK,C.RP
pu=lambda i:L(IM+f'impactPunch_heavy_00{i}.ogg');pm=lambda i:L(IM+f'impactPunch_medium_00{i}.ogg')
bh=lambda s:L(RB+s+'.ogg');cr=lambda i,a=0,b=None:L(F(f'impactcrunch0{i}'),a,b);wh=lambda s:L(SK+f'whooshes/whoosh-{s}.wav')
HT=.05     # 当たる瞬間（切り出したあと、ここより前は捨てる）
def swing(k):   # 強い瞬間は .24。突っ込み始めから当たりまでは .30秒
    m=M(.60)
    if k=='A':m.hit(wh('fast-hard'),.22,.9);m.hit(L(RP+'drawKnife1.ogg'),.17,.30)
    if k=='B':m.hit(wh('medium-hard'),.22,.9);m.hit(rate(wh('fast-hard'),.8),.25,.45)
    if k=='C':m.hit(wh('medium-hard'),.23,.7);m.hit(L(F('fireball-01'),.55,1.25),.22,.55)
    return m.b
def hit(k,i):
    m=M(.95);t=HT
    if k=='A':
        m.hit(L(RP+('knifeSlice.ogg','knifeSlice2.ogg','knifeSlice.ogg')[i]),t+.015,(.55,.55,.45)[i]);m.hit(L(RP+'chop.ogg'),t,.6);m.hit(pu(i),t,.8);m.hit(bh(('hit_03','hit_01','hit_03')[i]),t,.5);m.hit(cr(4),t+.02,.25)
    if k=='B':
        m.hit(pu((0,2,3)[i]),t,.9);m.hit(L(F(('qubodupImpactMeat02.flac','qubodupImpactMeat01.flac','qubodupImpactMeat02.flac')[i])),t,.6);m.hit(bh(('hit_01','hit_06','hit_03')[i]),t,(.5,.7,.5)[i]);m.hit(cr((4,3,4)[i]),t+.015,(.55,.35,.45)[i]);m.add(SLAM(),t,.35)
    if k=='C':
        m.hit(L('z10/100-cc0-sfx/100-CC0-SFX_0/slam_01.ogg'),t,.85);m.add(L('fs/sounds/cc0-motion/cc_impact2.wav')[:N(.8)],t,.6);m.hit(bh(('hit_06','hit_01','hit_06')[i]),t,.4);m.hit(L(G.mr('ignite')),t+.06,.28);m.hit(pu(i),t,.5)
    return m.b
def small(k):   # 反撃を受けたときの軽い音
    m=M(.5);t=HT;m.hit(pm(0),t,.8);m.hit(L(RP+'chop.ogg'),t,.4)
    if k!='A':m.hit(bh('hit_03'),t,.3)
    return m.b
def ko(k):      # 当たる→砕ける（.10〜.62はゆっくり散る）→かけらが落ちる（.62〜1.0）に合わせる
    m=M(2.0);t=HT
    if k=='A':
        m.hit(L(RP+'knifeSlice2.ogg'),t+.01,.7);m.hit(pu(0),t,.8);m.hit(bh('rock_breaking_01'),t+.04,.75);m.hit(L(ICE+'33.ogg'),t+.07,.45);m.hit(cr(4),t+.05,.5);m.add(SLAM(),t,.5)
        m.add(bh('rock_falling_01'),t+.42,.40,-.45);m.add(bh('rock_falling_03'),t+.66,.32,.5)
    if k=='B':
        m.hit(pu(0),t,.8);m.hit(L(F('qubodupImpactMeat02.flac')),t,.5);m.hit(L(F('explosions-4/explosion3')),t+.05,.8);m.hit(cr(4),t+.04,.6);m.hit(bh('rock_breaking_01'),t+.05,.75);m.hit(cr(3),t+.10,.35);m.add(SLAM(),t,.6)
        m.add(bh('rock_falling_01'),t+.40,.45,-.45);m.add(bh('rock_falling_03'),t+.64,.38,.5)
    if k=='C':
        m.hit(L('z10/100-cc0-sfx/100-CC0-SFX_0/slam_01.ogg'),t,.7);m.add(fade(L('z11/chunky-explosion/Chunky Explosion.mp3',.02,1.7),1.1),t,.9);m.hit(L(F('fireball-01'),.3,1.9),t+.12,.45);m.hit(bh('rock_breaking_01'),t+.05,.55);m.hit(L(ICE+'5.ogg'),t+.32,.25,-.4)
        m.add(bh('rock_falling_03'),t+.62,.35,.4)
    return m.b
def cut(b,lead=HT-.012):
    b=b[N(lead):].copy();n=N(.003);b[:n]*=np.linspace(0,1,n)[:,None];return b
def bank(k):
    def fin(b,g=1):     # 小さなスピーカーで鳴らない低音に音量を取られないよう、低音を控えてから大きさをそろえる
        b=np.stack([hp(b[:,c],70)-.5*lp(b[:,c],150) for c in(0,1)],1);b=G.finish(b);return np.tanh(b*g*1.15)*.95
    r={'dash1':fin(swing(k),.55)};
    for i in range(3):r[f'hit{i+1}']=cut(fin(hit(k,i)))
    r['hitS1']=cut(fin(small(k),.7));r['ko1']=cut(fin(ko(k),1.35))
    return r
def info(n,b):
    x=b.mean(1);P=np.abs(np.fft.rfft(x))**2;f=np.fft.rfftfreq(len(x),1/SR);h=N(.02);w=np.array([np.sqrt((hp(x,300)[i:i+h]**2).mean()) for i in range(0,len(x),h)])
    print(n.ljust(9),round(len(b)/SR,2),'頭の遅れ',round(int(np.abs(b).max(1).argmax())/SR,3),'低中高',[round(float(P[(f>=p)&(f<q)].sum()/P.sum()),2) for p,q in((0,200),(200,1000),(1000,2e4))],'300Hz上の最大',round(float(w.max()),3))
if __name__=='__main__':
    out=sys.argv[1]
    import os
    O=np.load(sys.argv[2])
    for n in('dash1','hit1','hit2','break1'):info('今 '+n,O[n])
    for k in 'ABC':
        r=bank(k)
        for n,b in r.items():info(k+' '+n,b)
        np.savez(f'{out}/bank_{k}.npz',**r)
    print(sorted(G.USED),C.USED)
