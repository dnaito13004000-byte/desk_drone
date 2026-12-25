# 曲をくり返し用に整える：区切り E で切り、冒頭の一撃 S へ重ねて戻す。くり返しの継ぎ目が減るよう2周ぶん入れる
# 最後に「1」を付けると、1周だけ・指定した秒ちょうどで切る（終わりの和音が自然に消える曲用）
# 使い方: python3 loop.py 元.mp3 出力.mp3 S秒 E秒（おおよそ。拍の頭は自動で合わせる）
import sys,subprocess,numpy as np
F,O,S,E=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4]);sr=44100
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',F,'-ac','2','-ar',str(sr),'-f','f32le','-'],capture_output=True,check=True).stdout,'f4').reshape(-1,2).astype(float)
def snap(t,r=.12):   # t の近くで、いちばん音が立ち上がる瞬間
    h=64;a,b=int((t-r)*sr),int((t+r)*sr);m=np.abs(np.diff(x.mean(1)));e=np.array([m[i:i+512].mean()-m[max(0,i-512):i].mean() for i in range(max(512,a),b,h)]);return (max(512,a)+int(e.argmax())*h)/sr
ONE=len(sys.argv)>5;s,e=(S,E) if ONE else (snap(S),snap(E));print('始まり',round(s,3),'区切り',round(e,3),'1周',round(e-s,2),'秒')
pre=int(.006*sr);i,j=int(s*sr)-pre,int(e*sr)-pre;body=x[i:j].copy();f=int(.22*sr)
tail=x[j:j+f]*np.cos(np.linspace(0,np.pi/2,f))[:,None]**2      # 前の周の余韻を、冒頭の下にうすく残す
join=body.copy();join[:f]+=tail*.7
y=body.copy() if ONE else np.concatenate([body,join]);z=int(.003*sr);y[:z]*=np.linspace(0,1,z)[:,None];y[-z:]*=np.linspace(1,0,z)[:,None]
def lufs(a):
    r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-af','ebur128','-f','null','-'],input=a.astype('<f4').tobytes(),capture_output=True).stderr.decode();return float(r.split('Summary')[1].split('I:')[1].split('LUFS')[0])
g=10**((-13.4-lufs(y))/20);y=y*g;p=np.abs(y).max();y=np.where(np.abs(y)>.85,np.sign(y)*(.85+.11*np.tanh((np.abs(y)-.85)/.11)),y);print('音量',round(20*np.log10(g),1),'dB 山',round(p,2))
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-b:a','160k','-map_metadata','-1',O],input=y.astype('<f4').tobytes(),check=True)
k=len(body);w=int(.05*sr)
if not ONE:print('継ぎ目の前後の大きさ',[round(float(np.sqrt((y[k+q*w:k+(q+1)*w]**2).mean())),2) for q in range(-8,8)])
print('冒頭',[round(float(np.sqrt((y[q*w:(q+1)*w]**2).mean())),2) for q in range(8)])
