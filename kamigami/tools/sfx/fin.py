# 決着（主神を倒したとき）の音の候補（A 石像／B 雷と爆発／C 映画風）。すべてCC0のフリー音源
# up＝とどめが当たってから砕けるまで（1.45秒。ひびが走り、光が漏れる）、end＝砕け散る瞬間から余韻
import numpy as np,sys
import god as G,real as C
from god import L,F,M,fade,rate,lp,hp,rise,RB,SK,LG,SLAM,DR,STONE,mr
from make import SR,N,reverb
bh=lambda s:L(RB+s+'.ogg');cr=lambda i:L(F(f'impactcrunch0{i}'))
T=1.45
def cracks(m,g=1):      # ひび：間をつめながら、だんだん大きく
    P=[bh('rock_hit_01'),bh('rock_breaking_03'),cr(1),bh('rock_breaking_03'),cr(2),bh('rock_breaking_02'),cr(3),bh('rock_breaking_03'),cr(1)]
    for i,t in enumerate((.18,.42,.62,.80,.94,1.06,1.17,1.27,1.35)):m.hit(P[i][:N(.55)],t,g*(.28+.075*i),(-1)**i*.45)
def up(k):
    m=M(2.4)
    if k=='A':cracks(m,1);m.hit(rise(L(SK+'low-reversed-crash.wav'),9),T,.35)
    if k=='B':cracks(m,.85);m.hit(L(F('fireball-01')),T-.05,.55);m.hit(lp(L(SK+'low-reversed-crash.wav'),5000),T,.40)
    if k=='C':cracks(m,.55);m.hit(L(SK+'cinematic-dramatic-film-riser.wav'),T-.03,.75);m.hit(L(SK+'reverse-cymbal-crash.wav'),T-.02,.35)
    return m.b
def end(k):
    m=M(4.4)
    if k=='A':
        m.add(STONE(),0,1);m.hit(bh('rock_breaking_01'),.02,.9);m.add(L(F('qubodupImpactStone.flac')),0,.6);m.add(DR(),0,.6);m.add(SLAM(),0,.5)
        for s,t,g,p in(('rock_falling_01',.35,.5,-.5),('rock_falling_03',.72,.5,.5),('rock_falling_09',1.10,.35,-.3),('rock_falling_01',1.55,.22,.4)):m.add(bh(s),t,g,p)
    if k=='B':
        m.add(fade(L(LG,0,3.0),1.6),0,1);m.hit(L(F('explosions-4/explosion3')),.04,.8);m.add(fade(L('z11/chunky-explosion/Chunky Explosion.mp3',.02,2.6),1.6),.03,.55);m.hit(bh('rock_breaking_01'),.03,.75);m.add(DR(),0,.5)
        m.add(bh('rock_falling_01'),.55,.40,-.5);m.add(bh('rock_falling_03'),.95,.36,.5);m.add(fade(L(F('gongHit_f.wav'),0,3.4),2.6),.02,.30)
    if k=='C':
        m.add(L('fs/sounds/barty-motion-graphics/impact/fs524817.ogg'),0,1);m.hit(L(SK+'cinematic-braam.wav'),.16,.65);m.add(fade(L('z11/chunky-explosion/Chunky Explosion.mp3',.02,2.8),1.6),0,.7);m.hit(bh('rock_breaking_01'),.03,.6);m.add(fade(L(SK+'warm-crash-cymbal.wav',0,2.8),1.8),0,.30);m.add(bh('rock_falling_03'),.85,.35,.4)
    return m.b
def bank(k):
    def fin(b,g):
        b=np.stack([hp(b[:,c],60)-.4*lp(b[:,c],140) for c in(0,1)],1);b=G.finish(b);return np.tanh(b*g*1.15)*.95
    u=fin(up(k),.62)[:N(T+.05)];z=N(.06);u[-z:]*=np.linspace(1,0,z)[:,None];e=fin(end(k),2.0);n=N(3.0)
    if len(e)>n:e=e[:n];z=N(.9);e[-z:]*=np.linspace(1,0,z)[:,None]
    return {'finUp1':u,'finEnd1':e}
