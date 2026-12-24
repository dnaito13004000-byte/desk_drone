# C：CC0のフリー音源を切って重ねる。使った素材は sources.json に書き出す
import glob,json,subprocess,os,numpy as np,make as K
from make import SR,N,Mix,finish,write,hp
R='/tmp/ken/';A=glob.glob(R+'kenney-audio-assets/Audio*')[0]
CA=glob.glob(glob.escape(A)+'/Casino*')[0]+'/';RP=glob.glob(glob.escape(A)+'/RPG*')[0]+'/';IM=R+'imp/Audio/';IN=R+'int/Audio/';SK=R+'cc0-game-sfx/sounds/';OG=R+'opengameart-sound-effect/150-combat-sound-effects/150gameeffectsounds/'
USED={}
def L(p,a=0,b=None,norm=1,key=None):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'f4').astype(float)
    x=x[N(a):N(b) if b else None].copy();n=min(N(.004),len(x));x[:n]*=np.linspace(0,1,n);n=min(N(.05),len(x)//3);x[-n:]*=np.linspace(1,0,n)
    USED.setdefault(key or CUR,[]).append(os.path.basename(p));return hp(x,60)/np.abs(x).max()*norm
def slide(i,g=1):return L(CA+f'cardSlide{i}.ogg',{1:.11,2:.03,3:.04,4:0,5:.02,6:.1,7:.02,8:.02}[i],{1:.32,2:.24,3:.26,4:.3,5:.32,6:.36,7:.5,8:.42}[i],g)
def shuffle():
    m=Mix(3.6);m.add(L(SK+'whooshes/whoosh-medium-soft.wav'),0,.22);m.add(L(CA+'cardShuffle.ogg',.06,3.0),.22,1);m.add(L(RP+'bookPlace2.ogg',.02),3.02,.42);return m.b
def deal():
    m=Mix(1.1)
    for i,k in enumerate((4,6,5,1,8)):m.add(slide(k),i*.085,.8,-.5+i*.25)
    return m.b
def draw():
    m=Mix(.9);m.add(slide(7),0,.9);m.add(L(CA+'cardPlace2.ogg',.15,.4),.34,.35);return m.b
def place():
    m=Mix(.6);m.add(L(CA+'cardPlace1.ogg',.10,.45),0,.9);m.add(L(IM+'impactWood_medium_000.ogg'),.045,.32);return m.b
def summon():
    m=Mix(2.4);m.add(L(SK+'whooshes/whoosh-medium-hard.wav'),0,.55);m.add(L(IM+'impactMining_000.ogg'),.33,.75);m.add(L(SK+'cinematic-hits/cinematic-drum-big.wav'),.33,.9);m.add(L(CA+'cardPlace1.ogg',.14,.4),.33,.5);m.add(L(SK+'shimmers/shimmer-medium-sparkle.wav'),.38,.18);return m.b
def spell():
    m=Mix(2.6);m.add(L(OG+'04_magic_spells/Healing Spell Impact 2_s08.wav'),0,.85);m.add(L(OG+'04_magic_spells/Ice Spell Impact 1_s06.wav'),0,.55);return m.b
def dash():
    m=Mix(.7);m.add(L(SK+'whooshes/whoosh-medium-hard.wav'),0,.8);m.add(slide(4),.05,.35);return m.b
def hit():
    m=Mix(.9);m.add(L(IM+'impactPunch_heavy_000.ogg'),0,1);m.add(L(IM+'impactPlate_medium_000.ogg'),0,.28);m.add(L(SK+'impacts/impact-heavy-hard.wav'),0,.5);return m.b
def ko():
    m=Mix(1.9);m.b[:len(hit())]+=hit()*.75
    for i,(t,g) in enumerate(((.02,.8),(.13,.45),(.27,.3))):m.add(L(OG+f'03_explosions_destruction/BreakGlass_0{i+1}_s01.wav'),t,g,(-.4,.5,-.1)[i])
    m.add(L(IN+'glass_004.ogg'),.05,.22);m.add(L(OG+'03_explosions_destruction/explosion_crunch_001_48kHz_16bit_1.36s_5803a7f0_s04.wav'),0,.38);return m.b
def shrine():
    m=Mix(3);m.add(L(OG+'04_magic_spells/Earth Spell Impact 3_s07.wav',.3),0,.9);m.add(L(OG+'03_explosions_destruction/explosion_crunch_003_48kHz_16bit_1.55s_4b973e9c_s04.wav'),0,.6);m.add(L(IM+'impactMining_002.ogg'),.42,.4,-.4);m.add(L(IM+'impactMining_003.ogg'),.8,.25,.4);return m.b
def awaken():
    m=Mix(4.2);m.add(L(SK+'risers-and-fallers/riser-1s-strong.wav'),0,.75);m.add(L(SK+'cinematic-hits/cinematic-drum-massive.wav'),1.05,.95);m.add(L(SK+'cinematic-hits/cinematic-thunder-big.wav'),1.05,.55);m.add(L(OG+'04_magic_spells/Healing Spell Impact 1_s08.wav',.5),1.05,.4);m.add(L(SK+'shimmers/shimmer-long-sparkle.wav'),1.08,.2);return m.b
def press():return Mix(.25).add(L(IN+'click_002.ogg'),0,.9).b
if __name__=='__main__':
    PK=json.load(open('peaks.json'));F={};pk=lambda x,n:[round(float(np.abs(q).max()),3) for q in np.array_split(x.mean(1),n)]
    for k,(_,lv) in K.S.items():
        CUR=k;b=finish(globals()[k](),lv);F[k]=b;write(k+'_C',b);PK[k]['C']=pk(b,64);h=hp(b.mean(1),350,4);print(k,'%.2fs スマホ帯%.3f'%(len(b)/SR,np.sqrt(np.convolve(h**2,np.ones(2205)/2205).max())))
    m=Mix(13.5)
    for t,k in((0,'shuffle'),(3.5,'deal'),(5.0,'draw'),(6.1,'summon'),(8.3,'dash'),(8.55,'hit'),(9.8,'dash'),(10.05,'ko')):
        b=F[k];i=N(t);n=min(len(b),len(m.b)-i);m.b[i:i+n]+=b[:n]
    f=finish(m.b,.95);write('tour_C',f);PK['tour']['C']=pk(f,150);json.dump(PK,open('peaks.json','w'))
    json.dump({k:sorted(set(v)) for k,v in USED.items()},open('sources.json','w'),ensure_ascii=False,indent=1)
