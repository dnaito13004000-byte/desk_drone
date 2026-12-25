# お試し版 trial.html を、いまの index.html から作り直す：python3 tools/trial/build.py
import os,re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'));V='20261225b'
s=open('index.html',encoding='utf-8').read()
s=s.replace('<title>神々の一手</title>','<title>神々の一手 お試し版：使い手の技</title><meta name="robots" content="noindex"><script src="trial-head.js?v=%s"></script>'%V,1)
s=s.replace('<link rel="manifest" href="manifest.webmanifest">','',1)
i=s.rindex('<script>addEventListener(');s=s[:i]+'<link rel="stylesheet" href="trial.css?v=%s"><script src="trial.js?v=%s"></script>'%(V,V)+s[i:]
open('trial.html','w',encoding='utf-8').write(s);print(len(s))
