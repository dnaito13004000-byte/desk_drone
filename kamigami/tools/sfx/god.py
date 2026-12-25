# 召喚・破壊・進化の候補（A 石と太鼓／B 雷と炎／C 映画の大迫力）。すべてCC0のフリー音源を切って重ねる
import subprocess,json,os,sys,numpy as np
from make import SR,N,Mix,hp,lp,reverb
B=os.environ.get('SFXLIB','/tmp/lib/');O=os.environ.get('SFXOGA','/tmp/ken/opengameart-sound-effect/150-combat-sound-effects/150gameeffectsounds/');USED={}
def L(p,a=0,b=None,pre=None):
    f=p if p[0]=='/' else B+p
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'f4').astype(float)
    x=x[N(a):N(b) if b else None].copy();n=min(N(.004),len(x));x[:n]*=np.linspace(0,1,n);n=min(N(.12),len(x)//3);x[-n:]*=np.linspace(1,0,n);USED[os.path.relpath(f,B) if f.startswith(B) else os.path.basename(f)]=1
    return hp(x,45)/np.abs(x).max()
def pk(x):h=N(.01);e=np.add.reduceat(x**2,np.arange(0,len(x),h));return e.argmax()*h/SR      # いちばん強い瞬間
def rate(x,r):return np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x)
def fade(x,d):x=x.copy();n=min(N(d),len(x));x[-n:]*=np.linspace(1,0,n)**1.5;return x
def rise(x,end):return x[:min(len(x),N(end))]
class M(Mix):
    def hit(s,x,t,g=1,pan=0):   # 強い瞬間を時刻tに合わせる
        o=t-pk(x)
        if o<0:x=x[N(-o):];o=0
        return s.add(x,o,g,pan)
RB='z10/75-cc0-breaking-falling-hit-sfx/sfx_breaking_and_falling/bfh1_';SK='fs/sounds/soundkit/sfx/';KF='fs/sounds/stargate-sample-pack/karoryfer/percussion/';MR=[l.strip() for l in open(B+'pick.txt') if 'Monster RPG 2' in l]
mr=lambda n:[f for f in MR if f.endswith('/'+n+'.ogg')][0]
ICE='z11/ice-breakingshattering/IceShatters_0/IceShatters/LedasLuzta'
STONE=lambda:L('z6/various-sound-effects-0/break_stone.wav',0,2.2)
DR=lambda:L(KF+'medieval_drum_24.wav',0,2.6);LG='z10/misc-sfx-pack/SFX/SFX/LightningStrike.ogg'
SLAM=lambda:L('fs/sounds/cc0-motion/cc_slam.wav')
QS='z11/impact/qubodupImpact/qubodupImpact/qubodupImpactStone.flac'
P=[l.strip() for l in open(B+'pick.txt')];F=lambda k:[f for f in P if k in f][0]
def koA():
    m=M(1.6);m.add(L(F('rock_break_0')),0,.9);m.add(L(F('qubodupImpactStone.flac')),0,.8);m.add(L(RB+'rock_breaking_01.ogg'),.01,.8);m.add(L(RB+'rock_falling_01.ogg'),.16,.45,-.4);m.add(L(RB+'rock_falling_03.ogg'),.30,.35,.5);return m.b
def koB():
    m=M(1.7);m.hit(L(F('explosions-4/explosion3')),.03,.85);m.hit(L(F('impactcrunch04')),.05,.6);m.hit(L(F('fireball-01'),.3,1.9),.12,.5);m.add(SLAM(),0,.6);return m.b
def koC():
    m=M(1.8);m.hit(L(ICE+'33.ogg'),.03,.7);m.add(L(F('glass_breaking.wav')),0,.45,.2);m.add(SLAM(),0,.95);m.hit(L(ICE+'5.ogg'),.30,.35,-.4);m.add(lp(L(F('fout-02')),3500),.02,.28);return m.b
def shA():
    m=M(2.6);m.add(STONE(),0,1);m.add(L(F('qubodupImpactStone.flac')),0,.7);m.add(DR(),0,.55);m.add(L(RB+'rock_falling_01.ogg'),.30,.5,-.5);m.add(L(RB+'rock_falling_03.ogg'),.55,.45,.5);m.add(L('z10/80-cc0-rpg-sfx/80-CC0-RPG-SFX_0/stones_02.ogg'),.85,.35);m.add(L(RB+'rock_falling_09.ogg'),1.25,.22,.3);return m.b
def shB():
    m=M(3.0);m.add(fade(L(LG,0,2.6),1.2),0,1);m.add(STONE(),.06,.75);m.add(L(RB+'rock_falling_01.ogg'),.40,.4,.5);m.add(L(RB+'rock_falling_03.ogg'),.70,.35,-.5);return m.b
def shC():
    m=M(3.0);m.add(fade(L('z11/chunky-explosion/Chunky Explosion.mp3',.02,2.8),1.4),0,1);m.add(L('z8/mechanical-explosion/mechanical_explosion.wav'),0,.55);m.add(L(RB+'rock_breaking_01.ogg'),.05,.5);m.add(L(RB+'rock_falling_03.ogg'),.6,.35,.5);return m.b
S0=2.0   # 召喚：札が立ってから卓に着くまで
def smA():
    m=M(4.6);d=DR();m.add(rate(d,1.25),.05,.30);m.add(rate(d,1.15),.70,.38);m.add(rate(d,1.08),1.25,.48);m.add(lp(rise(L(SK+'reverse-cymbal-crash.wav',1.1),1.95),6000),.05,.30)
    m.hit(d,S0,1);m.add(L(F('qubodupImpactStone.flac')),S0,.7);m.add(L(RB+'rock_falling_01.ogg'),S0+.12,.30,.4);m.add(fade(L(F('gongHit_f.wav'),0,2.4),1.8),S0,.30);return m.b
def smB(part=''):   # 採用（2026-12-25）。ゲームでは「浮いている間」と「着地」に分け、着地の瞬間に合わせて鳴らす
    m=M(4.4)
    if part!='hit':m.hit(L(mr('ignite')),.45,.4);m.hit(L(F('fireball-01')),1.45,.6)
    if part=='up':return m.b
    m.add(fade(L(LG,0,2.2),1.2),S0,.95);m.add(SLAM(),S0,.8);m.add(L(F('impactcrunch04'),.2),S0,.35);return m.b
def smC():
    m=M(4.6);r=L(SK+'cinematic-dramatic-film-riser.wav');m.hit(r,S0-.03,.6);m.hit(L(SK+'sliding-trailer-whoosh.wav'),S0-.12,.4)
    m.add(L('fs/sounds/barty-motion-graphics/impact/fs524817.ogg'),S0,1);m.add(fade(L('z11/chunky-explosion/Chunky Explosion.mp3',.02,2.4),1.4),S0,.6);m.add(fade(L(SK+'warm-crash-cymbal.wav',0,2.2),1.4),S0,.25);return m.b
E0=1.4   # 進化：力をためて、はじけるまで
def evA():
    m=M(5.0);d=DR();
    for i,t in enumerate((0,.36,.66,.90,1.08,1.22)):m.add(rate(d,1.45-.05*i)[:N(.5)],t,.22+.07*i,(-1)**i*.25)
    m.hit(L(SK+'low-reversed-crash.wav'),E0-.02,.35);m.hit(d,E0,.95);m.add(fade(L(F('gongHit_fff'),0,3.4),2.6),E0,.75);m.add(rate(d,.8),E0+.02,.5);return m.b
def evB():
    m=M(4.8);m.hit(L(F('fs-685256')),E0-.02,.45);m.hit(L(mr('ignite')),.55,.35)
    m.add(fade(L(LG,0,2.9),1.4),E0,1);m.add(fade(L(mr('Bolt3'),0,2.6),1.6),E0+.03,.40);m.add(DR(),E0,.6);r=L(F('monster_roar.wav'),.3,3.2);m.hit(fade(r,1.8),E0+.45,.30);return m.b
def evC():
    m=M(5.0);m.hit(L(SK+'reverse-cymbal-crash.wav'),E0-.02,.45);m.hit(L(SK+'cinematic-dramatic-film-riser.wav'),E0-.02,.5)
    m.hit(L(SK+'cinematic-braam.wav'),E0+.13,.75);m.hit(L(SK+'aggressive-braam.wav'),E0+.1,.45);m.add(L('fs/sounds/barty-motion-graphics/impact/fs524817.ogg'),E0,1.1);m.add(fade(L(SK+'warm-crash-cymbal.wav',0,2.8),1.8),E0,.40);return m.b
S={'ko_A':koA,'ko_B':koB,'ko_C':koC,'shrine_A':shA,'shrine_B':shB,'shrine_C':shC,'summon_A':smA,'summon_B':smB,'summon_C':smC,'evolve_A':evA,'evolve_B':evB,'evolve_C':evC}
def finish(b,ref=None):
    # スマホの小さなスピーカーでも聞こえるよう、低音だけの部分に倍音を足し、少し響かせて音量をそろえる
    b=np.stack([b[:,c]+.35*hp(np.tanh(lp(b[:,c],170)*3.2),170) for c in(0,1)],1);b=reverb(b,1.1,.10)
    e=np.abs(b).max(1);end=np.nonzero(e>e.max()*.004)[0][-1];b=b[:end+1];z=min(len(b),N(.25));b[-z:]*=np.linspace(1,0,z)[:,None]
    h=N(.05);w=ref or np.sqrt(np.convolve((np.stack([hp(b[:,c],180) for c in(0,1)],1)**2).mean(1),np.ones(h)/h,'same').max());b=b/w*.30
    finish.w=w;return np.tanh(b*1.05)*.93
if __name__=='__main__':
    out=sys.argv[1];R={}
    for k,f in S.items():
        USED.clear();b=finish(f());raw=(b*32767).astype('<i2').tobytes();subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(SR),'-ac','2','-i','-','-b:a','128k',f'{out}/{k}.mp3'],input=raw,check=True)
        n=60;q=np.array_split(np.abs(b).max(1),n);R[k]={'d':round(len(b)/SR,2),'w':[round(float(v.max()),2) for v in q],'src':list(USED)};F0=np.abs(np.fft.rfft(b.mean(1)))**2;fr=np.fft.rfftfreq(len(b),1/SR);print(k,R[k]['d'],'山',round(np.abs(b).max(),2),'低/中/高',*[round(F0[(fr>=a)&(fr<z)].sum()/F0.sum(),2) for a,z in((0,180),(180,2000),(2000,2e4))],'強い瞬間',round(pk(b.mean(1)),2))
    json.dump(R,open(out+'/wave.json','w'))
