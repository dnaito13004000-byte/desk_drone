# 効果音をその場で合成する（素材は使わない）。A=紙のカードの手ざわり、B=低音と響きを足した重厚版
import numpy as np, subprocess, os, sys
from scipy.signal import butter, sosfilt, fftconvolve
SR=44100; rng=np.random.default_rng(7)
N=lambda s:int(s*SR)
def noise(s):return rng.standard_normal(N(s))
def bp(x,a,b,o=2):return sosfilt(butter(o,[max(20,a),min(b,SR*.48)],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2):return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2):return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def T(s):return np.arange(N(s))/SR
class Mix:
    def __init__(s,d):s.b=np.zeros((N(d),2))
    def add(s,x,t=0,g=1,pan=0):
        i=N(max(0,t));n=min(len(x),len(s.b)-i)
        if n<=0:return s
        l,r=np.cos((pan+1)*np.pi/4)*1.414,np.sin((pan+1)*np.pi/4)*1.414
        s.b[i:i+n,0]+=x[:n]*g*l;s.b[i:i+n,1]+=x[:n]*g*r;return s
def reverb(b,sec=1.6,wet=.25,dark=4200):
    n=N(sec);t=np.arange(n)/SR;out=np.zeros((len(b)+n,2))
    for c in(0,1):
        ir=lp(rng.standard_normal(n)*np.exp(-t*6.9/sec),dark);ir[:N(.008)]*=.2;ir/=np.sqrt((ir**2).sum())
        w=fftconvolve(b[:,c],ir);out[:len(b),c]+=b[:,c];out[:len(w),c]+=w*wet
    return out
# --- 部品
def snap(f=3200,k=1,body=420):   # カード1枚が弾ける音
    d=.045;t=T(d);x=bp(noise(d),f*.55,f*1.9)*np.exp(-t*260)*1.6+hp(noise(d),7000)*np.exp(-t*520)*.35
    x+=np.sin(2*np.pi*body*t*(1-t*4))*np.exp(-t*150)*.55;x[:N(.0006)]*=np.linspace(0,1,N(.0006));return x*k
def slide(d,f0,f1,k=1,w=.8):   # 紙がこすれる
    x=np.zeros(N(d));t=np.linspace(0,1,N(d));m=7
    for i in range(m):
        c=f0*(f1/f0)**(i/(m-1));x+=bp(noise(d),c*(1-w*.45),c*(1+w*.6))*np.exp(-((t-i/(m-1))/.17)**2)
    x*=1+.35*lp(noise(d),60)/.05*.05;return x*np.sin(np.pi*np.clip(t,0,1))**.7*k
def whoosh(d,lo,hi,peak=.6,k=1):
    x=np.zeros(N(d));t=np.linspace(0,1,N(d));m=9
    for i in range(m):
        u=i/(m-1);c=lo*(hi/lo)**(np.exp(-((u-peak)/.3)**2));x+=bp(noise(d),c*.72,c*1.45)*np.exp(-((t-u)/.12)**2)
    e=np.where(t<peak,(t/peak)**2.2,((1-t)/(1-peak))**1.6);return x*e*k
def boom(f0,f1,d,k=1,drive=1):
    t=T(d);f=f1+(f0-f1)*np.exp(-t*28);x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*4.6/d);x[:40]*=np.linspace(0,1,40);return np.tanh(x*drive)*k
def ping(f,d,k=1):
    t=T(d);return (np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*9/d))*np.exp(-t*6.9/d)*np.minimum(1,t/.0015)*k
def tap(k=1,f=210):   # 束を卓に当てて揃える／置く
    d=.12;t=T(d);return (np.sin(2*np.pi*f*t*(1-t*1.2))*np.exp(-t*55)+lp(noise(d),1500)*np.exp(-t*90)*.9+bp(noise(d),2000,5200)*np.exp(-t*230)*.5)*k
def bell(m,t0,notes,step,d,k,sp=.5):
    for i,f in enumerate(notes):m.add(ping(f,d),t0+i*step,k*(1-.35*i/len(notes)),((i%2)*2-1)*sp)
P=[523.25,622.25,698.46,783.99,932.33,1046.5,1244.5,1396.9,1568,1864.7]   # 和の響き（短い5音）
# --- 音
def shuffle(B):
    m=Mix(3.0)
    m.add(whoosh(.5,260,1500,.55),0,.55 if B else .32);m.add(slide(.32,1500,3600),.44,.40)              # 手前に来る→分ける
    t=1.0;n=36
    for i in range(n):                                                                                 # パラパラ（だんだん速く・高く）
        u=i/n;m.add(snap(2300+1700*u+rng.uniform(-250,250),1,380+rng.uniform(-50,60)),t,.42+.26*u,(-1 if i%2 else 1)*.5*(1-u*.5));t+=.0205*(1-.32*u)+rng.uniform(-.002,.0025)
    m.add(tap(.7),1.72,.7);m.add(slide(.2,1200,2400),1.68,.32)
    t=2.02
    for i in range(34):u=i/34;m.add(snap(3300-1500*u,.8,420),t,.26+.3*np.sin(np.pi*u),rng.uniform(-.3,.3));t+=.0092                 # アーチが落ちる（連なった音）
    m.add(slide(.32,2600,1400),2.26,.42);m.add(tap(1,190),2.60,1.0);m.add(tap(.6,240),2.70,.6)
    if B:
        m.add(boom(110,52,.5),2.60,.8);bell(m,2.62,[P[3],P[5],P[8]],.05,1.0,.09);return reverb(m.b,1.5,.20)
    return reverb(m.b,.5,.07)
def draw(B):
    m=Mix(.8);m.add(slide(.26,1300,4200),0,.6,.5);m.add(snap(3600,1),.27,.75,.1);m.add(slide(.18,3200,1700),.36,.3,-.1)
    if B:m.add(ping(P[7],.8),.27,.13);m.add(ping(P[9],.9),.33,.10,.3);return reverb(m.b,1.1,.22)
    return reverb(m.b,.4,.06)
def deal(B):
    m=Mix(1.0)
    for i in range(5):
        t=i*.085;m.add(slide(.13,1600,3900),t,.5,-.6+i*.3);m.add(snap(3000+i*180),t+.10,.62,-.6+i*.3)
        if B:m.add(ping(P[3+i],.7),t+.10,.10,-.6+i*.3)
    return reverb(m.b,1.1 if B else .4,.2 if B else .06)
def place(B):
    m=Mix(.6);m.add(slide(.14,2600,1500),0,.35);m.add(tap(1,180),.13,1.0)
    if B:m.add(boom(130,60,.32),.13,.75);return reverb(m.b,.8,.16)
    return reverb(m.b,.35,.07)
def summon(B):
    m=Mix(1.8);m.add(whoosh(.34,220,1700,.82),0,.75);m.add(tap(1.3,150),.33,1.1);m.add(boom(170,46,.7,1,1.8),.33,1.1);m.add(bp(noise(.5),200,2400)*np.exp(-T(.5)*13),.33,.55)
    for i in range(14):m.add(ping(rng.uniform(2600,7600),rng.uniform(.10,.35)),.35+rng.uniform(0,.35),.05,rng.uniform(-.8,.8))
    if B:m.add(boom(90,33,1.3,1,2.2),.33,.95);bell(m,.36,[P[0]/2,P[3]/2,P[0],P[3]],.03,1.5,.13);return reverb(m.b,2.0,.30)
    return reverb(m.b,.9,.15)
def spell(B):
    m=Mix(1.7);d=.62;t=T(d);m.add(whoosh(d,500,5200,.88),0,.5);bell(m,.02,[P[0],P[2],P[4],P[5],P[7]],.095,.7,.13)
    m.add(bp(noise(.5),900,6500)*np.exp(-T(.5)*11),.62,.5);m.add(boom(260,90,.4),.62,.6);bell(m,.62,[P[5],P[8]],.03,.9,.2)
    if B:m.add(boom(100,40,1.0,1,1.8),.62,.9);m.add(ping(P[0]/2,1.6),.62,.25);return reverb(m.b,2.2,.34)
    return reverb(m.b,1.1,.18)
def dash(B):
    m=Mix(.7);m.add(whoosh(.36,240,2600,.72),0,1.0);m.add(whoosh(.30,1500,6500,.75),.04,.3)
    if B:m.add(whoosh(.42,90,420,.7),0,1.5);return reverb(m.b,.9,.16)
    return reverb(m.b,.4,.06)
def hit(B):
    m=Mix(.9);d=.35;t=T(d);m.add(hp(noise(.03),1800)*np.exp(-T(.03)*190),0,1.1);m.add(np.tanh(bp(noise(d),160,3200)*np.exp(-t*24)*2.4),0,.75);m.add(boom(210,54,.34,1,2.4),0,1.15)
    if B:m.add(boom(120,34,.8,1,2.6),0,1.1);m.add(ping(415,.6)*1,0,.16);m.add(ping(1130,.35),0,.10);return reverb(m.b,1.3,.24)
    return reverb(m.b,.45,.09)
def ko(B):
    m=Mix(1.9);m.b+=0;h=hit(B);m.b[:min(len(h),len(m.b))]+=h[:len(m.b)]*.75;m.add(hp(noise(.12),2600)*np.exp(-T(.12)*45),.02,.9)
    for i in range(70):
        u=rng.random()**1.8;m.add(ping(rng.uniform(1900,8800),rng.uniform(.04,.24)),.03+u*.95,.15*(1-.75*u),rng.uniform(-.9,.9))
    for i in range(16):m.add(snap(rng.uniform(2200,5200)),.12+rng.random()*.75,.30,rng.uniform(-.8,.8))
    return reverb(m.b,1.6 if B else .8,.26 if B else .12)
def shrine(B):
    m=Mix(2.3);m.add(np.tanh(bp(noise(.5),90,1500)*np.exp(-T(.5)*9)*2.6),0,.9);m.add(boom(120,38,.9,1,2.2),0,1.1);m.add(hp(noise(.05),1500)*np.exp(-T(.05)*110),0,.9)
    for i in range(46):
        u=rng.random()**1.4;f=rng.uniform(170,950);d=rng.uniform(.03,.13);m.add((bp(noise(d),f*.7,f*1.7)*3+np.sin(2*np.pi*f*T(d))*.5)*np.exp(-T(d)*7/d),.12+u*1.35,.62*(1-.7*u),rng.uniform(-.8,.8))
    m.add(lp(noise(1.7),170)*np.exp(-T(1.7)*2.4)*4,.03,.55)
    return reverb(m.b,2.2 if B else 1.1,.30 if B else .15)
def awaken(B):
    m=Mix(3.0);t=T(1.25);f=110*2**(t*1.6);r=sum(np.sin(2*np.pi*np.cumsum(f*k)/SR)/k for k in(1,2,3,4.02,6));m.add(r*(t/1.25)**2.2,0,.26);m.add(whoosh(1.25,300,7000,.94),0,.75)
    bell(m,.10,P,.112,.8,.13);m.add(hp(noise(.09),2500)*np.exp(-T(.09)*50),1.25,.9);m.add(boom(200,40,1.3,1,2.2),1.25,1.2)
    for q in([P[0]/2,P[3]/2,P[0],622.25,P[3],P[5]]):m.add(ping(q,1.7),1.26,.17,rng.uniform(-.6,.6))
    for i in range(30):m.add(ping(rng.uniform(3000,8500),rng.uniform(.1,.4)),1.3+rng.random()*.9,.055,rng.uniform(-.9,.9))
    if B:m.add(boom(70,28,1.7,1,2.4),1.25,1.0)
    return reverb(m.b,2.6 if B else 1.4,.34 if B else .2)
def press(B):
    m=Mix(.3);m.add(snap(2600,1,620),0,.55)
    if B:m.add(ping(P[5],.3),0,.16);return reverb(m.b,.6,.15)
    return reverb(m.b,.25,.05)
S=dict(shuffle=(shuffle,.90),deal=(deal,.80),draw=(draw,.74),place=(place,.80),summon=(summon,.95),spell=(spell,.86),dash=(dash,.66),hit=(hit,.95),ko=(ko,.95),shrine=(shrine,.95),awaken=(awaken,.95),press=(press,.45))
def phone(b):   # スマホのスピーカーは低音が出ない：低音から倍音（200〜900Hz）を作って足し、低音そのものは控える
    o=b.copy()
    for c in(0,1):
        lo=lp(b[:,c],160);m=np.abs(lo).max()+1e-9
        if m>.12:h=bp(np.tanh(lo/m*5)+.6*np.abs(lo/m),200,900)*m;o[:,c]=hp(b[:,c]-lo*.45,45)+h*.75
    return o
def finish(b,pk):
    b=phone(b);b=b-b.mean(0);e=np.abs(b).max(1);k=np.nonzero(e>e.max()*.0022)[0][-1];b=b[:min(len(b),k+N(.03))].copy();n=min(len(b),N(.12));b[-n:]*=np.linspace(1,0,n)[:,None]
    b=np.tanh(b/np.abs(b).max()*1.15)/np.tanh(1.15)*pk;return b
def write(name,b):
    w=(np.clip(b,-1,1)*32767).astype('<i2').tobytes();subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','112k',f'out/{name}.mp3'],input=w,check=True)
if __name__=='__main__':
    R={};PK={}
    for k,(fn,pk) in S.items():
        for v in'AB':
            rng=np.random.default_rng(11);globals()['rng']=rng;b=finish(fn(v=='B'),pk);R[k+v]=b;write(k+'_'+v,b);h=hp(b.mean(1),350,4);PH=np.sqrt(np.convolve(h**2,np.ones(2205)/2205).max());PK.setdefault(k,{})[v]=[round(float(np.abs(q).max()),3) for q in np.array_split(b.mean(1),64)]
            c=np.abs(np.fft.rfft(b.mean(1)))**2;f=np.fft.rfftfreq(len(b),1/SR);cen=(c*f).sum()/c.sum();print(k,v,'%.2fs 重心%dHz 低音%.0f%% RMS%.3f ピーク%.2f スマホ帯%.3f'%(len(b)/SR,cen,100*c[f<150].sum()/c.sum(),np.sqrt((b**2).mean()),np.abs(b).max(),PH),os.path.getsize(f'out/{k}_{v}.mp3')//1024,'KB')
    # 通し：開幕シャッフル→配る→引く→登場→突進→当たり→突進→撃破
    for v in'AB':
        m=Mix(13);
        for t,k in((0,'shuffle'),(2.95,'deal'),(4.5,'draw'),(5.7,'summon'),(7.7,'dash'),(7.98,'hit'),(9.3,'dash'),(9.58,'ko')):
            b=R[k+v];i=N(t);n=min(len(b),len(m.b)-i);m.b[i:i+n]+=b[:n]
        f=finish(m.b,.95);write('tour_'+v,f);PK.setdefault('tour',{})[v]=[round(float(np.abs(q).max()),3) for q in np.array_split(f.mean(1),150)];print('tour',v,len(f)/SR)

    import json;json.dump(PK,open('peaks.json','w'))
