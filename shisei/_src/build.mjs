// 束ねて shisei/ に書き出す
import {build} from 'esbuild';import fs from 'fs';import path from 'path';
process.chdir(path.dirname(new URL(import.meta.url).pathname));const OUT=fs.existsSync('../version.json')?'..':'dist',d=new Date(Date.now()+9*3600e3),VER=d.toISOString().replace(/\D/g,'').slice(0,12);
const A=OUT+'/a',KEEP='keep.json';fs.mkdirSync(A,{recursive:true});const prev=process.argv[2]==='release'&&fs.existsSync(KEEP)?JSON.parse(fs.readFileSync(KEEP)):[];
const r=await build({entryPoints:{app:'src/app.js',style:'src/style.css'},bundle:true,format:'esm',splitting:true,minify:true,target:['safari15'],outdir:A,entryNames:'[name]-[hash]',chunkNames:'[name]-[hash]',define:{APP_VER:JSON.stringify(VER),BODY_URL:JSON.stringify('a/body-'+VER+'.bin'),PELVIS_URL:JSON.stringify('a/pelvis-'+VER+'.bin')},metafile:true,logLevel:'warning',legalComments:'none'});
for(const n of ['body','pelvis'])fs.copyFileSync(n+'.bin',`${A}/${n}-${VER}.bin`);
// 前回公開した分だけ残す（古い画面を開いたままの人のため）
const now=[...Object.keys(r.metafile.outputs).map(f=>path.basename(f)),`body-${VER}.bin`,`pelvis-${VER}.bin`];for(const f of fs.readdirSync(A))if(!now.includes(f)&&!prev.includes(f))fs.rmSync(A+'/'+f);if(process.argv[2]==='release')fs.writeFileSync(KEEP,JSON.stringify(now));
const o=Object.keys(r.metafile.outputs).map(f=>path.basename(f)),js=o.find(f=>/^app-.*js$/.test(f)),css=o.find(f=>/^style-.*css$/.test(f));
fs.writeFileSync(OUT+'/index.html',fs.readFileSync('src/index.html','utf8').replace('%%JS%%','a/'+js).replace('%%CSS%%','a/'+css));
fs.writeFileSync(OUT+'/version.json',JSON.stringify({v:VER}));
const list=['./','index.html','manifest.webmanifest','icon.svg','sample-front.jpg','sample-side.jpg',...now.map(f=>'a/'+f)];
fs.writeFileSync(OUT+'/sw.js',fs.readFileSync('src/sw.js','utf8').replace('%%V%%',VER).replace('%%L%%',JSON.stringify(list)));
for(const f of ['manifest.webmanifest','icon.svg'])fs.copyFileSync('src/'+f,OUT+'/'+f);
fs.rmSync(OUT+'/body3d.js',{force:true});
console.log(VER,fs.readdirSync(A).map(f=>f+' '+Math.round(fs.statSync(A+'/'+f).size/1024)+'KB').join('  '));
