// 共通：Firebaseでのリアルタイム同期、暗号の解除、表示部品
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAClq8ybPFAaPhxmgXsq6GE10UZ1moCV7M",
  authDomain: "qseet-17422.firebaseapp.com",
  databaseURL: "https://qseet-17422-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "qseet-17422",
  storageBucket: "qseet-17422.firebasestorage.app",
  messagingSenderId: "815393580486",
  appId: "1:815393580486:web:41ec0effa0faf2e68afec7"
};
const FB_VER = '10.12.2';

export const room = () => (new URLSearchParams(location.search).get('r') || 'seminar').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || 'seminar';
export const pageUrl = (file, params = {}) => {
  const u = new URL(file, location.href); u.search = '';
  Object.entries(Object.assign({ r: room() }, params)).forEach(([k, v]) => u.searchParams.set(k, v));
  return u.toString();
};

let fbp = null;
export function fire() {
  if (fbp) return fbp;
  fbp = (async () => {
    const base = `https://www.gstatic.com/firebasejs/${FB_VER}/`;
    // 3つの部品を同時に読み込む（順番に読むより速い）
    const [A, Au, D] = await Promise.all(['app', 'auth', 'database'].map(n => import(base + 'firebase-' + n + '.js')));
    const app = A.initializeApp(FIREBASE_CONFIG, 'pawahara');
    const auth = Au.getAuth(app);
    await Au.signInAnonymously(auth);
    const db = D.getDatabase(app);
    const root = 'rooms/pw_' + room() + '/';
    return { D, db, uid: auth.currentUser.uid, ref: p => D.ref(db, root + p) };
  })();
  return fbp;
}

// 接続状態
export async function watchConnection(cb) {
  try { const f = await fire(); f.D.onValue(f.D.ref(f.db, '.info/connected'), s => cb(s.val() ? 'online' : 'offline')); }
  catch (e) { cb('error'); console.error(e); }
}

/* ---------- 暗号（正解・解説・発表前の画像） ---------- */
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
export async function decryptSecrets(pass) {
  const j = await (await fetch('data/secrets.json', { cache: 'no-store' })).json();
  const km = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  const k = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(j.salt), iterations: j.iter, hash: 'SHA-256' }, km, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(j.iv) }, k, b64(j.ct));
  return JSON.parse(new TextDecoder().decode(pt));
}
const urls = new Map();
// slide.key があるときは暗号化された画像を取り出して表示する
// small=true のときはスマホ用の軽い画像を使う
export async function imgUrl(slide, small) {
  if (!slide || !slide.src) return '';
  const src = small && slide.srcS ? slide.srcS : slide.src, key = small && slide.srcS ? slide.keyS : slide.key;
  if (!key) return src;
  if (urls.has(src)) return urls.get(src);
  const p = (async () => {
    const buf = new Uint8Array(await (await fetch(src)).arrayBuffer());
    const k = await crypto.subtle.importKey('raw', b64(key), 'AES-GCM', false, ['decrypt']);
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, k, buf.slice(12));
    return URL.createObjectURL(new Blob([pt], { type: 'image/webp' }));
  })();
  urls.set(src, p);
  try { return await p; } catch (e) { urls.delete(src); throw e; }
}
export function preload(slide, small) { if (slide && slide.src) imgUrl(slide, small).then(u => { const i = new Image(); i.src = u; }).catch(() => {}); }

/* ---------- 登場人物 ---------- */
// 名前 → 立ち絵。h は身長の比率
export const CAST = {
  '田中部長': ['kuroda', 1], '佐藤課長': ['akai', .98], '山田さん': ['aoki', 1], '鈴木さん': ['mori', .94],
  '山本師長': ['shiraishi', .96], '高橋さん': ['takahashi', 1], '小林さん': ['koharu', .9], '渡辺さん': ['ono', .96]
};
export const figure = (name, tag) => { const c = CAST[name]; return c ? `<figure class="ch" style="--h:${c[1]}"><img src="images/chars/${c[0]}.webp" alt="${tag ? '' : esc(name)}">${tag ? `<figcaption>${esc(name)}</figcaption>` : ''}</figure>` : ''; };
export const lineup = names => names.map(n => figure(n, false)).join('');

/* ---------- 表示部品 ---------- */
// 途中で票が増えても、最後は必ず最新の数字で止まる
export function countUp(el, to, ms = 1200) {
  el._to = to;
  if (reduced()) { el.textContent = to; return; }
  if (el._run) return; el._run = true;
  const t0 = performance.now();
  const step = t => { const p = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(el._to * e); if (p < 1) requestAnimationFrame(step); else el._run = false; };
  requestAnimationFrame(step);
}
export function renderResults(box, q, results, answer, key) {
  const r = results || {}, total = Object.values(r).reduce((a, b) => a + b, 0);
  const pct = n => total ? Math.round(n / total * 100) : 0;
  const fresh = box.dataset.key !== key;
  if (fresh) {
    box.dataset.key = key;
    box.innerHTML = q.choices.map(c => `
      <div class="res-row" data-c="${esc(c.id)}">
        <div class="res-head"><span class="res-label kz">${esc(c.label)}</span><span class="res-num"><span class="p">0</span>%<small><span class="n">0</span>人</small></span></div>
        <div class="res-track"><div class="res-fill ${esc(c.tone || 'yellow')}"></div></div>
      </div>`).join('') + `<p class="res-total"></p>`;
  }
  q.choices.forEach(c => {
    const row = box.querySelector(`[data-c="${CSS.escape(c.id)}"]`); if (!row) return;
    const n = r[c.id] || 0, p = pct(n);
    row.classList.toggle('correct', answer != null && answer === c.id);
    const fill = row.querySelector('.res-fill');
    if (fresh) { fill.style.width = '0'; fill.dataset.w = p; requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.width = fill.dataset.w + '%'; })); countUp(row.querySelector('.p'), p); countUp(row.querySelector('.n'), n); }
    else { fill.dataset.w = p; fill.style.width = p + '%'; [['.p', p], ['.n', n]].forEach(([k, v]) => { const x = row.querySelector(k); if (x._run) x._to = v; else x.textContent = v; }); }
  });
  box.querySelector('.res-total').textContent = total ? `回答 ${total}人` : 'まだ回答がありません';
}

export async function qrSvg(text) {
  const { default: qrcode } = await import('./qrcode.mjs');
  const q = qrcode(0, 'M'); q.addData(text); q.make();
  return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }).replace(/fill="black"/g, 'fill="#14264B"').replace(/fill="white"/g, 'fill="#FFFFFF"');
}

// 2択（3択も可）を1本の帯で見せる。振り返り用
export function splitBar(q, results, answer) {
  const r = results || {}, total = Object.values(r).reduce((a, b) => a + b, 0);
  if (!total) return '<div class="sbar none">回答なし</div>';
  return `<div class="sbar">${q.choices.map(c => { const n = r[c.id] || 0, p = Math.round(n / total * 100); return n ? `<span class="${esc(c.tone || 'yellow')}" style="flex-grow:${n}" title="${esc(c.label)} ${n}人"><b>${p}%</b>${answer === c.id ? '<i>正解</i>' : ''}</span>` : ''; }).join('')}</div>`;
}
