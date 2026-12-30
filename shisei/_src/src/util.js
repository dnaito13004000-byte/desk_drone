import {ICONS} from './icons.js';
export const $=(s,r=document)=>r.querySelector(s);
export const $$=(s,r=document)=>[...r.querySelectorAll(s)];
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const ic=(n,c='')=>`<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]||''}</svg>`;
export const p2=n=>String(n).padStart(2,'0');
export const today=()=>{const d=new Date();return `${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`};
export const fmtD=d=>String(d||'').replace(/-/g,'/');
export const md=d=>{const [,m,x]=String(d||'').split('-');return m?`${+m}/${+x}`:''};
export const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
export const sg=n=>n>0?'+'+n:n<0?'−'+Math.abs(n):'±0';
export const loadImg=src=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('image'));i.src=src});
export const wait=ms=>new Promise(r=>setTimeout(r,ms));
/* 設定（端末に保存） */
export const cfg={get(k,d){try{return JSON.parse(localStorage.getItem('miel-'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('miel-'+k,JSON.stringify(v));return true}catch(e){return false}}};
/* お知らせ */
let tt;
export function toast(msg,kind){const el=$('#toast');el.innerHTML=ic(kind==='ng'?'triangle-alert':'circle-check')+`<span>${esc(msg)}</span>`;el.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>el.classList.remove('on'),2600)}
/* 下から出る画面。中身のHTMLを渡し、[data-v]のボタンが押されたらその値を返す */
export function sheet(html,{wide,onOpen,keep}={}){
 return new Promise(res=>{
  const w=document.createElement('div');w.className='sheet-w';w.innerHTML=`<div class="sheet${wide?' wide':''}" role="dialog" aria-modal="true">${html}</div>`;
  document.body.appendChild(w);document.documentElement.classList.add('lock');
  const done=v=>{w.classList.add('out');document.documentElement.classList.remove('lock');removeEventListener('hashchange',hc);setTimeout(()=>w.remove(),180);res(v)},hc=()=>done(null);
  addEventListener('hashchange',hc);
  w.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b){done(b.dataset.v);return}if(e.target===w&&!keep)done(null)});
  w.done=done;onOpen&&onOpen(w,done);
 });
}
export const ask=(title,msg,btns)=>sheet(`<h2>${esc(title)}</h2>${msg?`<p class="sub pre">${esc(msg)}</p>`:''}<div class="btns">${btns.map(([v,l,c])=>`<button class="btn ${c||''}" data-v="${v}">${esc(l)}</button>`).join('')}</div>`);
