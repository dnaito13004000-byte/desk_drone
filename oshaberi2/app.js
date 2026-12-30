/* おしゃべり録 v2 ／ ルックアップドローン */
'use strict';
(() => {
const BUILD = '2026-12-31-c5d120';
/* ===== 小さな道具 ===== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const LS = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* 保存できない環境では、この画面の間だけ覚えておく */ } }
};
const clock = ms => { const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600); return (h ? h + ':' + pad(Math.floor(s / 60) % 60) : Math.floor(s / 60)) + ':' + pad(s % 60); };
const jpDur = ms => { const s = Math.round(ms / 1000), m = Math.floor(s / 60); return m ? m + '分' + (s % 60 ? s % 60 + '秒' : '') : s + '秒'; };
const hm = t => { const d = new Date(t); return d.getHours() + ':' + pad(d.getMinutes()); };
const dayKey = t => { const d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const dayName = t => {
  const d = new Date(t), k = dayKey(t);
  const s = (d.getFullYear() !== new Date().getFullYear() ? d.getFullYear() + '年' : '') + (d.getMonth() + 1) + '月' + d.getDate() + '日（' + '日月火水木金土'[d.getDay()] + '）';
  return k === dayKey(Date.now()) ? 'きょう　' + s : k === dayKey(Date.now() - 864e5) ? 'きのう　' + s : s;
};
const yen = n => Math.abs(Math.round(n || 0)).toLocaleString('ja-JP') + '円';
const unnamed = n => /^話者|^不明/.test(n);
const COLORS = ['#1d6b8f', '#b4492b', '#557a1f', '#74489a', '#8a6210', '#20795a', '#9a3560', '#45608a'];
/* 出てきた順に色を割り当てて覚えておく。同じ人はいつも同じ色、8人までは重ならない */
const hues = LS.get('o2_hues', []);
const colorOf = n => { if (unnamed(n)) return '#6b776d'; let i = hues.indexOf(n); if (i < 0) { i = hues.push(n) - 1; LS.set('o2_hues', hues); } return COLORS[i % COLORS.length]; };
const isApple = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Safari/.test(navigator.userAgent) && !/Chrom|Android|Edg/.test(navigator.userAgent));

function toast(m, ms = 3600) { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, ms); }

/* 下から出る紙。中のボタンの data-v が返り値になる */
function sheet(html, mount) {
  const d = $('#dlg'); if (d.open) d.close('');
  d.innerHTML = '<div class="dlg" tabindex="-1" autofocus>' + html + '</div>'; d.returnValue = '';
  return new Promise(res => {
    const click = e => { if (e.target === d) return d.close(''); const b = e.target.closest('[data-v]'); if (b) d.close(b.dataset.v); };
    d.addEventListener('click', click);
    d.addEventListener('close', () => { d.removeEventListener('click', click); res(d.returnValue); }, { once: true });
    d.showModal(); mount && mount(d);
  });
}
const confirmDel = (title, text, label = '消す') => sheet(`<h2>${esc(title)}</h2><p class="p">${esc(text)}</p><div class="row"><button class="btn" type="button" data-v="">やめる</button><button class="btn del" type="button" data-v="ok">${esc(label)}</button></div>`).then(v => v === 'ok');

/* ===== 設定 ===== */
const TOPICS = ['雑談', '利用者さんのこと', '仕事の工夫', 'ヒヤリハット', 'ご家族', 'その他'];
/* 「|」は、画面で行を分けてよいところ */
const ODAI = ['最近、|利用者さんが|うれしそうだった|瞬間', '今週|「これは|うまくいった」|という工夫', 'ヒヤッとしたこと、|次はこうしたいこと', '新人さんに|伝えたいコツを|ひとつ', '利用者さんの|昔の話で|印象に残ったこと', 'ご家族との|やりとりで|気づいたこと', '移動や記録で|「もっと楽に|できそう」なこと', '最近ちょっと|気になっている|利用者さんの変化', 'この仕事をしていて|うれしかったこと', '事務所のみんなに|知っておいて|ほしいこと'];
const READ = 'おはようございます。今日は朝から少し肌寒いですね。最近、訪問先で利用者さんと昔の話をすることが増えました。好きだった歌や、若いころのお仕事の話を聞くと、こちらまで元気になります。今日も一日、よろしくお願いします。';
const oldServer = LS.get('osh_server', {});
const cfg = Object.assign({ url: oldServer.url || '', pass: oldServer.pass || '', topic: '雑談', auto: false, keep: 7, lock: null, me: LS.get('osh_me', ''), odai: null, features: [] }, LS.get('o2_cfg', {}));
const saveCfg = () => LS.set('o2_cfg', cfg);
const isDemo = () => !cfg.url;
const has = f => !isDemo() && cfg.features.includes(f);
let voices = LS.get('o2_voices', null) || LS.get(isDemo() ? 'osh_demo_voices' : 'osh_voices', []);
let conn = isDemo() ? 'demo' : 'unknown';

/* ===== 端末の中の保存 =====
   recs … 記録の文字（軽い）／ parts … 音声の細切れ（重い）。一覧を開くときに音声を読まないので速い */
let dbp = null;
const db = () => dbp ||= new Promise((ok, ng) => {
  const q = indexedDB.open('oshaberi2', 1);
  q.onupgradeneeded = () => { q.result.createObjectStore('recs', { keyPath: 'id' }); q.result.createObjectStore('parts', { keyPath: ['id', 'n'] }); };
  q.onsuccess = () => { q.result.onclose = () => dbp = null; ok(q.result); }; q.onerror = () => { dbp = null; ng(q.error); };
});
async function tx(store, mode, fn) {
  const d = await db();
  return new Promise((ok, ng) => { const t = d.transaction(store, mode), r = fn(t.objectStore(store)); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => ng(t.error); });
}
const mem = {}; // 端末に書けなかった音声の逃がし先
const range = id => IDBKeyRange.bound([id, 0], [id, 1e9]);
const putRec = r => { delete r._s; return tx('recs', 'readwrite', s => s.put(r)).catch(() => toast('この端末の空きが足りず、保存できませんでした')); };
const putPart = p => tx('parts', 'readwrite', s => s.put(p)).catch(() => { (mem[p.id] ||= []).push(p); });
const getParts = async id => [...await tx('parts', 'readonly', s => s.getAll(range(id))).catch(() => []), ...(mem[id] || [])].sort((a, b) => a.n - b.n);
const delParts = id => { delete mem[id]; return tx('parts', 'readwrite', s => s.delete(range(id))).catch(() => {}); };
async function getAudio(id) { const ps = await getParts(id); return ps.length ? new Blob(ps.map(p => p.buf), { type: (ps[0].type || 'audio/mp4').split(';')[0] }) : null; }
const extOf = t => /mp4|m4a|aac/.test(t) ? 'm4a' : /webm/.test(t) ? 'webm' : /ogg/.test(t) ? 'ogg' : 'wav';

let recs = [];
const byId = id => recs.find(r => r.id === id);
const plain = r => (r.lines || []).map(l => l.speaker + '：' + l.text).join('\n');
const findText = r => r._s ||= [r.title, titleOf(r), r.memo, r.summary, r.topic, plain(r)].join('\n').toLowerCase();

/* 「■見出し／・項目」の形のまとめを、見出しごとに分ける */
function parseSum(s) {
  const out = []; let cur = null;
  String(s || '').split('\n').forEach(l => {
    l = l.replace(/\*\*/g, '').trim(); if (!l) return;
    const h = /^(?:■|#+)\s*(.+)$/.exec(l);
    if (h) { cur = { h: h[1].replace(/[（(].*?[)）]$/, '').replace(/[:：]$/, ''), li: [] }; out.push(cur); return; }
    if (!cur) { cur = { h: '', li: [] }; out.push(cur); }
    cur.li.push(l.replace(/^[・\-*•]\s*|^\d+[.．、]\s*/, ''));
  });
  return out.filter(x => x.li.length);
}
function titleOf(r) {
  if (r.title) return r.title;
  if (r.status === 'done' && !r.demo) { const s = parseSum(r.summary)[0]?.li[0]; if (s && !/^（/.test(s)) return s.length > 34 ? s.slice(0, 33) + '…' : s; }
  if (r.demo && r.lines?.[0] && !/^（/.test(r.lines[0].text)) return r.lines[0].text.slice(0, 30);
  return (r.topic || '雑談') + (r.part ? '（' + r.part + '本目）' : '');
}

/* ===== サーバーとのやりとり ===== */
class ApiError extends Error {}
async function api(action, body = {}, timeout = 90e3) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), timeout);
  let j;
  try {
    const r = await fetch(cfg.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, pass: cfg.pass, ...body }), signal: ac.signal });
    j = await r.json();
  } catch { setConn('off'); throw new Error('つながりませんでした'); } finally { clearTimeout(t); }
  if (!j.ok) { if (j.retry) throw new Error(j.error); if (/合言葉/.test(j.error || '')) setConn('pass'); throw new ApiError(j.error || 'うまくいきませんでした'); }
  setConn('on'); return j;
}
function setConn(s) { if (conn === s) return; conn = s; paintHint(); if (page === 'set') paintState(); }
const b64 = blob => new Promise((ok, ng) => { const f = new FileReader(); f.onload = () => ok(String(f.result).split(',')[1]); f.onerror = ng; f.readAsDataURL(blob); });
async function hello() {
  if (isDemo()) { setConn('demo'); return; }
  try { const j = await api('ping', {}, 30e3); cfg.features = j.features || []; cfg.problems = j.problems || []; if (has('shop')) cfg.shopFrom ||= Date.now(); saveCfg(); } catch { return; }
  api('voices').then(v => { voices = v.voices || []; LS.set('o2_voices', voices); if (page === 'set') paintVoices(); }).catch(() => {});
}

/* ===== 送信の列 =====
   録音は必ず端末に入ってから列に並ぶ。電波がなければ、戻ったときに自動で送る */
let busy = false, flushT = 0;
const WAIT = [5e3, 20e3, 60e3, 3e5];
function kick(ms = 0) { clearTimeout(flushT); flushT = setTimeout(flush, ms); }
async function flush() {
  if (busy) return; busy = true;
  try {
    for (;;) {
      const now = Date.now();
      recs.filter(r => r.status === 'hold' && r.sendAt <= now).forEach(r => { r.status = 'queue'; });
      const q = recs.filter(r => r.status === 'queue').sort((a, b) => a.created - b.created);
      if (!q.length) break;
      if (isDemo()) { for (const r of q) await demoFinish(r); continue; }
      if (!navigator.onLine) { paintAll(); return; }
      const r = q.find(x => (x.next || 0) <= now);
      if (!r) { kick(Math.min(...q.map(x => x.next)) - now + 50); paintAll(); return; }
      await send(r);
    }
  } finally { busy = false; }
  const h = recs.filter(r => r.status === 'hold'); if (h.length) kick(Math.max(0, Math.min(...h.map(r => r.sendAt)) - Date.now()) + 50);
}
async function send(r) {
  r.status = 'sending'; paintAll();
  try {
    // 送り直しのときは、もう届いていないかを先に確かめる（二重に文字起こししない）
    if (r.tries) { const s = await api('status', { id: r.id }).catch(e => { if (e instanceof ApiError) return { state: 'unknown' }; throw e; }); if (s.state !== 'unknown' && s.state !== 'error') { await arrived(r, s); return; } }
    r.tries = (r.tries || 0) + 1; await putRec(r);
    const a = await getAudio(r.id);
    if (!a) { r.status = 'error'; r.error = 'この端末に音声が残っていません'; await putRec(r); paintAll(); return; }
    await api('upload', { id: r.id, audio: await b64(a), mime: a.type, ext: extOf(a.type), meta: { title: r.title || '', topic: r.topic, odai: r.odai || '', memo: r.memo || '', created: r.created, durMs: r.dur } }, 300e3);
    await arrived(r, { state: 'running' });
  } catch (e) {
    const stop = e instanceof ApiError && (/合言葉/.test(e.message) || r.tries >= 4);
    r.status = stop ? 'error' : 'queue'; r.error = e.message; r.next = Date.now() + WAIT[Math.max(0, Math.min(r.tries || 0, WAIT.length) - 1)];
    await putRec(r); if (stop) toast('送れませんでした。録音はこの端末に残っています');
  }
  paintAll();
}
async function arrived(r, s) {
  r.error = ''; r.sentAt = Date.now(); r.look = Date.now() + 12e3; r.miss = 0; r.status = 'running';
  if (s.state === 'done') await finish(r, s); else await putRec(r);
  paintAll(); lookLater();
}
/* 文字起こしができたか見に行く。はじめは短く、だんだん間をあける */
let lookT = 0, looking = false;
function lookLater() {
  clearTimeout(lookT); const xs = recs.filter(r => r.status === 'running' && !r.demo); if (!xs.length || document.hidden) return;
  lookT = setTimeout(look, Math.max(500, Math.min(...xs.map(r => r.look || 0)) - Date.now()));
}
async function look() {
  if (looking || isDemo()) return; looking = true;
  try {
    for (const r of recs.filter(x => x.status === 'running' && !x.demo && (x.look || 0) <= Date.now())) {
      const age = Date.now() - (r.sentAt || r.created); r.look = Date.now() + (age < 12e4 ? 10e3 : age < 6e5 ? 25e3 : 12e4);
      let s; try { s = await api('status', { id: r.id }, 180e3); } catch { continue; }
      if (s.state === 'done') { await finish(r, s); paintAll(); toast('「' + titleOf(r) + '」ができました'); }
      else if (s.state === 'error') { r.status = 'error'; r.error = s.error || '文字起こしに失敗しました'; await putRec(r); paintAll(); }
      else if (s.state === 'unknown' && ++r.miss >= 3) { r.status = 'error'; r.error = 'サーバーに届いていませんでした'; r.tries = 0; await putRec(r); paintAll(); }
    }
  } finally { looking = false; lookLater(); }
}
async function finish(r, s) {
  r.lines = s.lines || []; r.talk = s.talk || {}; r.summary = s.summary || ''; r.status = 'done'; r.doneAt = Date.now(); r.error = s.error || '';
  if (!r.title && s.meta?.title) r.title = s.meta.title; if (s.cleaned) r.cleaned = s.cleaned; if (s.path) r.path = s.path;
  await putRec(r);
  if (r.dirty) syncEdit(r, true);
}
async function syncEdit(r, quiet) {
  await putRec(r); paintAll();
  if (r.demo) return;
  if (r.status !== 'done') { r.dirty = true; putRec(r); return; }
  try { await api('saveEdit', { id: r.id, lines: r.lines, summary: r.summary, meta: { title: r.title || '', memo: r.memo || '', topic: r.topic } }); r.dirty = false; putRec(r); if (!quiet) toast('直しました。Dropboxにも反映しています'); }
  catch { r.dirty = true; putRec(r); if (!quiet) toast('この端末では直しました。Dropboxへは、つながったときに反映します'); }
}
/* Dropboxに保存できた録音は、決めた日数で端末の音声だけを片付ける（前の版から引きついだ記録には触らない） */
async function tidy() {
  for (const r of recs) {
    if (r.status === 'done' && !r.demo && !r.old && !r.gone && cfg.keep >= 0 && r.doneAt && Date.now() - r.doneAt > cfg.keep * 864e5) { await delParts(r.id); r.gone = true; await putRec(r); }
    if (r.dirty && r.status === 'done' && conn === 'on') await syncEdit(r, true);
  }
}

/* ===== 録音 ===== */
const SLICE = 2000, SPLIT = 45 * 60e3, HARD = 3 * 3600e3, QUIET_STOP = 10 * 60e3;
let R = null;
async function openMic() {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) throw new Error('このブラウザでは録音できません。iPhoneはSafariで開いてください');
  try {
    // 机に置いて数人で話すので、遠い声を削る「雑音消し」は切る。小さな声は持ち上げる
    return await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: true } });
  } catch (e) { throw new Error(e.name === 'NotAllowedError' ? 'マイクが許可されていません。ブラウザの設定でマイクを「許可」にしてください' : 'マイクを使えませんでした。ほかのアプリの録音や通話を終えてから、もう一度押してください'); }
}
function makeMR(stream) {
  const order = isApple ? ['audio/mp4', 'audio/webm;codecs=opus'] : ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'];
  const mime = order.find(m => MediaRecorder.isTypeSupported?.(m)), o = { audioBitsPerSecond: 48000 }; if (mime) o.mimeType = mime;
  try { return new MediaRecorder(stream, o); } catch { return new MediaRecorder(stream); }
}
/* 音の大きさを見るだけの部品。録音そのものとは切り離してあるので、動かなくても録音は続く */
function levelMeter(stream) {
  let ac, an, buf;
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); an = ac.createAnalyser(); an.fftSize = 1024; ac.createMediaStreamSource(stream).connect(an); buf = new Uint8Array(an.fftSize); ac.resume?.().catch(() => {}); } catch { ac = null; }
  return {
    get live() { return ac?.state === 'running'; },
    read() { if (!ac) return 0; an.getByteTimeDomainData(buf); let s = 0; for (const v of buf) s += (v - 128) ** 2; return Math.min(1, Math.sqrt(s / buf.length) / 26); },
    wake() { ac?.resume?.().catch(() => {}); }, close() { try { ac?.close(); } catch { /* もう閉じている */ } }
  };
}
const activeMs = () => R ? R.acc + (R.from ? Date.now() - R.from : 0) : 0;

function startSeg(part) {
  const mr = makeMR(R.stream), now = Date.now(), id = 'r' + now, seg = { id, mr, n: 0, base: activeMs(), writes: [] };
  const rec = seg.rec = { id, v: 2, created: now, dur: 0, topic: cfg.topic, odai: R.odai, status: 'rec', type: mr.mimeType || '', demo: isDemo() || undefined, part: part > 1 ? part : undefined };
  recs.unshift(rec); putRec(rec);
  mr.ondataavailable = e => { if (!e.data?.size) return; const n = seg.n++, t = (R?.seg === seg ? activeMs() : seg.end) - seg.base; seg.writes.push(e.data.arrayBuffer().then(buf => putPart({ id, n, t, buf, type: e.data.type || mr.mimeType, at: Date.now() })).then(() => { seg.kept = Math.max(seg.kept || 0, t); })); };
  mr.onerror = () => { if (R?.seg === seg) stopRec('マイクが止まったので、そこまでを保存しました'); };
  mr.start(SLICE);
  return seg;
}
async function endSeg(seg) {
  seg.end = activeMs();
  await new Promise(ok => { const t = setTimeout(ok, 4000); seg.mr.onstop = () => { clearTimeout(t); ok(); }; try { seg.mr.state === 'inactive' ? (clearTimeout(t), ok()) : seg.mr.stop(); } catch { ok(); } });
  await Promise.all(seg.writes);
  seg.rec.dur = seg.end - seg.base; seg.rec.type = seg.mr.mimeType || seg.rec.type;
  return seg.rec;
}
let opening = false;
async function startRec() {
  if (R || opening) return; opening = true; $('#recbtn').disabled = true;
  await sendHeldNow();
  try {
    const stream = await openMic();
    R = { stream, meter: levelMeter(stream), acc: 0, from: Date.now(), odai: odaiPlain(), bars: [], loudAt: Date.now(), part: 1 };
    R.seg = startSeg(1);
    const tr = stream.getAudioTracks()[0];
    tr.onmute = () => { if (R) R.muted = Date.now(); }; tr.onunmute = () => { if (R) R.muted = 0; };
    tr.onended = () => { if (R) stopRec('マイクが止まったので、そこまでを保存しました'); };
    keepAwake(); if (isDemo()) hearStart();
    showLive(true); R.tick = setInterval(liveTick, 100);
    navigator.vibrate?.(40);
  } catch (e) { R = null; toast(e.message, 6000); } finally { opening = false; $('#recbtn').disabled = false; }
}
async function keepAwake() { try { if (R && !document.hidden) R.wake = await navigator.wakeLock?.request('screen'); } catch { /* 画面を点けたままにできない端末 */ } }
function pauseRec() {
  if (!R) return;
  if (R.from) { R.acc = activeMs(); R.from = 0; try { R.seg.mr.pause(); } catch { /* 一時停止のない端末 */ } }
  else { R.from = R.loudAt = Date.now(); try { R.seg.mr.resume(); } catch { /* 同上 */ } }
  $('#live').classList.toggle('paused', !R.from); $('#liveState').textContent = R.from ? '録音中' : '一時停止中'; $('#pauseBtn').textContent = R.from ? '一時停止' : 'つづける';
}
async function stopRec(msg) {
  if (!R || R.stopping) return; R.stopping = true;
  const me = R; clearInterval(me.tick); const heard = hearStop();
  const rec = await endSeg(me.seg);
  me.stream.getTracks().forEach(t => { t.onended = null; t.stop(); }); me.meter.close(); me.wake?.release?.().catch(() => {});
  R = null; showLive(false);
  if (rec.dur < 1000 || !me.seg.n) { recs = recs.filter(r => r !== rec); await delParts(rec.id); await tx('recs', 'readwrite', s => s.delete(rec.id)).catch(() => {}); toast(rec.dur < 1000 ? '短すぎたので、保存していません' : '音が入っていなかったので、保存していません'); paintAll(); return; }
  if (rec.demo) rec.srText = heard;
  rec.status = 'hold'; rec.sendAt = Date.now() + 8000; await putRec(rec);
  showAfter(rec); paintAll(); kick(8050);
  if (msg) toast(msg, 5000);
}
/* 45分ごとに区切って先に送る。大きすぎて送れない、を防ぐ */
async function splitRec() { const old = R.seg; R.seg = startSeg(++R.part); old.end = activeMs(); const rec = await endSeg(old); rec.part = R ? R.part - 1 : 1; rec.status = 'queue'; await putRec(rec); kick(); }

let cx = null;
function liveTick() {
  if (!R || R.stopping) return;
  const ms = activeMs(), lv = R.from ? R.meter.read() : 0, now = Date.now();
  const c = clock(ms); if (R.shown !== c) { R.shown = c; $('#clock').textContent = c; }
  if (lv > .035 || !R.meter.live) R.loudAt = now;
  if (R.from) { R.bars.push(lv); if (R.bars.length > 140) R.bars.shift(); if (!document.hidden) drawWave(); }
  const kept = clock(Math.min(ms, R.seg.base + (R.seg.kept || 0))); if (R.keptShown !== kept) { R.keptShown = kept; $('#kept').textContent = kept === '0:00' ? 'この端末に保存しながら録音しています' : kept + 'まで、この端末に保存しました'; }
  let w = '';
  if (R.muted && now - R.muted > 1500) w = 'ほかのアプリがマイクを使っています。終わると録音にもどります';
  else if (R.from && now - R.loudAt > 12e3) w = '音が入っていないようです。マイクをふさいでいませんか';
  if (R.warn !== w) { R.warn = w; $('#liveWarn').textContent = w; $('#liveWarn').hidden = !w; }
  if (R.from && now - R.loudAt > QUIET_STOP) return void stopRec('10分間しずかだったので、録音を止めて保存しました');
  if (ms > HARD) return void stopRec('3時間たったので、録音を止めて保存しました');
  if (R.from && ms - R.seg.base > SPLIT) splitRec();
}
function drawWave() {
  const cv = $('#wave'), w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
  if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cx = cv.getContext('2d'); }
  cx ||= cv.getContext('2d'); cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, w, h); cx.fillStyle = '#fff';
  const step = 7, n = Math.floor(w / step), b = R.bars.slice(-n);
  for (let i = 0; i < n; i++) { const v = b[b.length - 1 - i] ?? 0, bh = Math.max(4, Math.sqrt(v) * h); cx.fillRect(w - (i + 1) * step, (h - bh) / 2, 4, bh); }
}
function showLive(on) {
  $('#live').hidden = !on; 
  if (!on) return;
  $('#live').classList.remove('paused'); $('#liveState').textContent = '録音中'; $('#pauseBtn').textContent = '一時停止'; $('#clock').textContent = '0:00'; $('#liveWarn').hidden = true;
  $('#liveOdai').innerHTML = odaiHtml(); $('#liveNote').textContent = isDemo() ? 'お試し' : ''; $('.live-btns .stop').focus({ preventScroll: true });
}
/* 前回、録音中にアプリが落ちていたら、残っている分を救い出す */
async function rescue() {
  let n = 0;
  for (const r of recs.filter(x => x.status === 'rec' && x.id !== R?.seg.id)) {
    const ps = await getParts(r.id), last = ps[ps.length - 1];
    if (last && Date.now() - last.at < 9000) continue; // 別の画面で録音中かもしれない
    if (!last && Date.now() - r.created < 9000) continue;
    if (!last || last.t < 1000) { recs = recs.filter(x => x !== r); await delParts(r.id); await tx('recs', 'readwrite', s => s.delete(r.id)).catch(() => {}); continue; }
    r.dur = last.t; r.status = 'queue'; r.rescued = true; await putRec(r); n++;
  }
  if (n) { toast('前回とちゅうで切れた録音を、保存しておきました', 6000); paintAll(); kick(); }
}

/* ===== お試しモード（サーバーなし） ===== */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let sr = null, srText = '';
function hearStart() {
  srText = ''; if (!SR) return;
  try {
    sr = new SR(); sr.lang = 'ja-JP'; sr.continuous = true; sr.interimResults = true;
    sr.onresult = e => { let it = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const x = e.results[i]; if (x.isFinal) srText += x[0].transcript.replace(/。?$/, '。'); else it += x[0].transcript; } const h = $('#heard'); h.hidden = false; h.textContent = (srText + it).slice(-90); };
    sr.onerror = e => { if (/not-allowed/.test(e.error)) sr = null; }; sr.onend = () => { if (sr && R) try { sr.start(); } catch { /* 次の区切りで再開 */ } };
    sr.start();
  } catch { sr = null; }
}
function hearStop() { const s = sr; sr = null; try { s?.stop(); } catch { /* 止まっている */ } $('#heard').hidden = true; return srText; }
const DEMO_SUM = '■要点\n・（見本）本番では、ここにAIが会話の要点を3つまでまとめます\n■会社として残しておきたい情報\n・利用者さんの様子、仕事の工夫、ヒヤリハットを拾います\n■次に共有・確認したほうがよいこと\n・申し送りが必要なことを書き出します\n■話した人ごとのよかったところ\n・一人ずつ、前向きなひとことが入ります';
async function demoFinish(r) {
  r.status = 'running'; r.demo = true; paintAll(); await sleep(1500);
  const me = voices[0]?.name || 'あなた', ps = (r.srText || '').split(/(?<=[。？！?!])/).map(x => x.trim()).filter(Boolean);
  if (!ps.length) ps.push('（この端末では声を文字にできませんでした。本番では録音から文字にします）');
  const all = ps.join('').length, sec = r.dur / 1000; let t = 0;
  r.lines = ps.map(x => { const d = sec * x.length / all, l = { speaker: me, start: +t.toFixed(1), end: +(t + d).toFixed(1), text: x }; t += d; return l; });
  r.talk = { [me]: +sec.toFixed(1) }; r.summary = DEMO_SUM; r.status = 'done'; r.doneAt = Date.now(); await putRec(r); paintAll();
}

/* ===== 前の版からの引きつぎ（コピーするだけ。前の版の中身は消さない） ===== */
async function importOld() {
  if (LS.get('o2_imported', 0)) return;
  const old = await new Promise(ok => { let made = false; let q; try { q = indexedDB.open('oshaberi'); } catch { return ok(null); } q.onupgradeneeded = () => { made = true; q.transaction.abort(); }; q.onsuccess = () => ok(made ? null : q.result); q.onerror = e => { e.preventDefault?.(); ok(null); }; });
  let n = 0;
  if (old) {
    try {
      const xs = old.objectStoreNames.contains('recs') ? await new Promise((ok, ng) => { const q = old.transaction('recs').objectStore('recs').getAll(); q.onsuccess = () => ok(q.result); q.onerror = () => ng(q.error); }) : [];
      for (const o of xs) {
        if (byId(o.id)) continue;
        const { audio, ...r } = o; r.old = true; if (/^\d+\/\d+ \d+:\d+ /.test(r.title || '')) r.title = '';
        if (audio) await putPart({ id: r.id, n: 0, t: r.dur, buf: await audio.arrayBuffer(), type: r.type || audio.type, at: r.created }); else r.gone = true;
        if (/local|sending/.test(r.status)) { r.status = 'error'; r.error = 'まだ送っていません'; }
        await putRec(r); recs.push(r); n++;
      }
    } catch { old.close(); return; }
    old.close();
  }
  LS.set('o2_imported', Date.now()); recs.sort((a, b) => b.created - a.created);
  if (n) toast('前の版の記録 ' + n + '件を引きつぎました', 5000);
}

/* ===== 画面の行き来 ===== */
let page = 'rec', openId = null, q = '', fTopic = '', shown = 40;
const PROTECT = ['list', 'shop', 'detail', 'set'];
function show(p, id) {
  if (page === 'detail' && p !== 'detail') stopPlay();
  page = p; openId = id || null;
  for (const k of ['rec', 'list', 'shop', 'perk', 'detail', 'set']) $('#p-' + k).hidden = k !== p;
  $('#tabs').hidden = p === 'detail' || p === 'set';
  $$('#tabs [data-tab]').forEach(b => b.dataset.tab === p ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  if (p !== 'rec') hideAfter();
  paint(); scrollTo(0, p === 'list' ? show.listY || 0 : 0); cover();
}
function go(p, id) { if (p === page && id === openId) return; if (page === 'list') show.listY = scrollY; const sub = p === 'detail' || p === 'set'; history[sub ? 'pushState' : 'replaceState']({ p, id }, ''); show(p, id); }
addEventListener('popstate', e => { const d = $('#dlg'); if (d.open) d.close(''); const s = e.state || { p: 'rec' }; show(s.p === 'detail' && !byId(s.id) ? 'list' : s.p, s.id); });
const back = () => history.back();
const PAINT = { rec: paintRec, list: paintList, shop: paintShop, perk: paintPerk, detail: paintDetail, set: paintSet };
const paint = () => PAINT[page]();
function paintAll() { if (page === 'rec') paintRec(); else if (page === 'list') paintRows(); else if (page === 'detail' && !$('#dlg').open) paintDetail(); }

/* ===== 録音の画面 ===== */
const odaiList = () => cfg.odai?.length ? cfg.odai : ODAI;
let oi = Math.floor(Date.now() / 864e5) % odaiList().length;
const odaiPlain = () => odaiList()[oi % odaiList().length].replace(/\|/g, '');
const odaiHtml = () => odaiList()[oi % odaiList().length].split('|').map(x => `<span class="nb">${esc(x)}</span>`).join('');
const ST = r => ({ rec: '録音中', hold: 'まもなく送ります', queue: isDemo() ? 'まもなく' : navigator.onLine ? '送る順番を待っています' : '電波がもどったら送ります', sending: '送っています', running: '文字にしています', error: r.error || '送れませんでした' }[r.status] || '');
function paintRec() {
  $('#odai').innerHTML = odaiHtml();
  const r = recs.find(x => x.status !== 'rec'), s = $('#strip'), on = r && $('#after').hidden && (r.status !== 'done' || Date.now() - r.doneAt < 864e5);
  s.hidden = !on;
  if (on) s.innerHTML = `<b>${r.status === 'done' ? '完成' : '直前の録音'}</b><span>${esc(r.status === 'done' ? (locked() ? '押すと開きます' : titleOf(r)) : ST(r))}</span>`;
  paintHint();
}
function paintHint() {
  const n = recs.filter(r => r.status === 'queue' || r.status === 'error').length, wait = n ? `未送信が${n}件あります。` : '';
  const [dot, head, text] = isDemo() ? ['var(--mut)', 'お試し中', '録音はこの端末の中だけに保存します'] : conn === 'pass' ? ['var(--ng)', '合言葉が違うため送れません', '設定から入れ直してください'] : !navigator.onLine ? ['var(--ng)', '圏外です', '録音はできます。電波がもどったら自動で送ります'] : conn === 'off' ? ['var(--ng)', 'サーバーにつながりません', '録音はできます。' + (wait || '') + '自動で送り直します'] : conn === 'on' ? ['var(--ok)', '保存先：Dropbox', wait || '接続ずみ'] : ['var(--mut)', '保存先：Dropbox', '接続を確かめています'];
  const h = $('#recHint'); h.style.setProperty('--dot', dot); h.innerHTML = `<span><b>${head}</b>　${text}</span>`;
}
let afterRec = null;
function showAfter(r) {
  afterRec = r; const a = $('#after'); document.body.classList.add('has-after');
  a.innerHTML = `<i class="left"></i><h2>${jpDur(r.dur)}の録音を保存しました</h2><p class="cap">話の種類（選ばなくても、このまま送ります）</p><div class="chips">${TOPICS.map(t => `<button class="chip" type="button" data-act="topic" data-t="${t}" aria-pressed="${t === r.topic}">${t}</button>`).join('')}</div><div class="row"><button class="btn del" type="button" data-act="dropAfter">消す</button><button class="btn main" type="button" data-act="sendAfter">${isDemo() ? '文字にする' : 'いま送る'}</button></div>`;
  a.hidden = false; $('#recbtn span').textContent = 'つづけて録音する'; clearTimeout(showAfter.t); showAfter.t = setTimeout(hideAfter, 8000);
}
function hideAfter() { clearTimeout(showAfter.t); if ($('#after').hidden) return; $('#after').hidden = true; afterRec = null; document.body.classList.remove('has-after'); $('#recbtn span').textContent = '録音する'; if (page === 'rec') paintRec(); }
async function sendHeldNow() { const xs = recs.filter(r => r.status === 'hold'); for (const r of xs) { r.sendAt = 0; await putRec(r); } hideAfter(); if (xs.length) kick(); }

/* ===== 記録の一覧 ===== */
function paintList() {
  const tps = [...new Set(recs.map(r => r.topic).filter(Boolean))];
  $('#p-list').innerHTML = `<header class="head"><h1>記録</h1><span class="num" id="cnt"></span></header><div id="month"></div>
    <input class="in" id="q" type="search" placeholder="ことばで探す（例：お風呂）" aria-label="記録をことばで探す" value="${esc(q)}" style="margin-top:0">
    ${tps.length > 1 ? `<div class="chips scroll" style="margin-top:10px">${['', ...tps].map(t => `<button class="chip" type="button" data-act="ft" data-t="${esc(t)}" aria-pressed="${t === fTopic}">${esc(t || 'すべて')}</button>`).join('')}</div>` : ''}<div id="rows"></div>`;
  $('#q').oninput = e => { q = e.target.value; shown = 40; paintRows(); };
  paintRows();
}
const mark = (s, w) => { if (!w) return esc(s); const i = s.toLowerCase().indexOf(w); return i < 0 ? esc(s) : esc(s.slice(0, i)) + '<mark>' + esc(s.slice(i, i + w.length)) + '</mark>' + esc(s.slice(i + w.length)); };
function snip(r, w) {
  if (r.status !== 'done') return '';
  const all = (w ? [r.memo, r.summary, plain(r)].join('　') : parseSum(r.summary).flatMap((x, i) => i ? x.li : x.li.slice(1)).join('　') || plain(r)).replace(/[\n■]/g, ' ');
  const i = w ? all.toLowerCase().indexOf(w) : 0; return mark(all.slice(Math.max(0, i - 10), i + 70), w);
}
function talkBar(t) {
  const xs = Object.entries(t || {}).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]); if (!xs.length) return '';
  return `<div class="stack" aria-hidden="true">${xs.map(([n, v]) => `<i style="--c:${colorOf(n)};flex:${v}"></i>`).join('')}</div><div class="legend">${xs.map(([n, v]) => `<span style="--c:${colorOf(n)}">${esc(n)} ${jpDur(v * 1000)}</span>`).join('')}</div>`;
}
function paintRows() {
  const box = $('#rows'); if (!box) return;
  const w = q.trim().toLowerCase(), xs = recs.filter(r => r.status !== 'rec' && (!fTopic || r.topic === fTopic) && (!w || findText(r).includes(w)));
  const un = recs.filter(r => r.status !== 'done' && r.status !== 'rec').length; $('#cnt').textContent = !recs.length ? '' : w || fTopic ? xs.length + '件' : isDemo() ? recs.length + '件' : un ? recs.length + '件（処理中・未送信 ' + un + '件）' : recs.length + '件　すべてDropboxに保存ずみ';
  const now = new Date(), t = {}; recs.forEach(r => { const d = new Date(r.created); if (d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()) for (const [k, v] of Object.entries(r.talk || {})) if (!unnamed(k)) t[k] = (t[k] || 0) + v; });
  $('#month').innerHTML = Object.keys(t).length && !w ? `<section class="month"><h2>今月、話した時間</h2>${talkBar(t)}</section>` : '';
  if (!xs.length) { box.innerHTML = recs.length ? '<p class="empty"><b>見つかりませんでした</b>ことばを短くするか、「すべて」を選んでみてください。</p>' : '<p class="empty"><b>まだ記録はありません</b>「録音」を開いて、お題を見ながら1分だけ話してみてください。止めると、ここに文字とまとめが並びます。</p>'; return; }
  let day = '', h = '';
  for (const r of xs.slice(0, shown)) {
    const d = dayName(r.created); if (d !== day) { h += `<h2 class="day">${d}</h2>`; day = d; }
    const s = ST(r), sn = snip(r, w);
    h += `<button class="item" type="button" data-act="open" data-id="${esc(r.id)}"><span class="when">${hm(r.created)}<small>${clock(r.dur)}</small></span><span><h3>${mark(titleOf(r), w)}</h3>${s ? `<span class="st${r.status === 'error' ? ' bad' : ''}">${esc(s)}</span>` : ''}${sn ? `<p>${sn}</p>` : ''}</span></button>`;
  }
  box.innerHTML = h + (xs.length > shown ? '<div class="row"><button class="btn" type="button" data-act="more">もっと前の記録を見る</button></div>' : '');
}

/* ===== 記録のなかみ ===== */
const ICON = { play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.500v15l12.500-7.500z"/></svg>', pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4.500v14H6zM13.500 5H18v14h-4.500z"/></svg>' };
function paintDetail() {
  const r = byId(openId); if (!r) return;
  const el = $('#p-detail'), y = scrollY, s = ST(r), sum = parseSum(r.summary);
  el.innerHTML = `<div class="subbar"><button class="back" type="button" data-act="back">もどる</button><span><button type="button" data-act="share">送る</button><button type="button" data-act="edit">直す</button></span></div>
    <h1 class="ttl">${esc(titleOf(r))}</h1><p class="facts"><span>${dayName(r.created).replace(/^.+　/, '')} ${hm(r.created)}</span><span>${jpDur(r.dur)}</span><span>${esc(r.topic || '')}</span>${r.demo ? '<span>お試し</span>' : ''}</p>
    ${r.odai ? `<p class="facts">お題：${esc(r.odai)}</p>` : ''}${r.memo ? `<p style="margin-top:10px">${esc(r.memo)}</p>` : ''}
    ${s ? `<p class="st${r.status === 'error' ? ' bad' : ''}" style="margin-top:20px;font-size:16px">${esc(s)}</p>${r.status === 'running' ? '<p class="p">長さの半分くらいの時間でできます。アプリを閉じても進みます。</p>' : ''}${r.status === 'error' && !isDemo() ? '<div class="row"><button class="btn main" type="button" data-act="resend">もう一度送る</button></div>' : ''}` : ''}
    ${sum.length ? `<div class="sum">${sum.map(x => `<section>${x.h ? `<h2>${esc(x.h)}</h2>` : ''}<ul>${x.li.map(l => `<li>${esc(l)}</li>`).join('')}</ul></section>`).join('')}</div>` : ''}
    ${r.lines?.length ? `<section class="talk"><h2>話したこと</h2>${Object.keys(r.talk || {}).length > 1 ? `<div style="margin:12px 0 8px">${talkBar(r.talk)}</div>` : ''}${r.lines.some(l => unnamed(l.speaker)) ? '<p class="p" style="margin:8px 0">名前を押すと、だれの声かを直せます。</p>' : ''}${r.lines.map((l, i) => `<div class="say" data-i="${i}" style="--c:${colorOf(l.speaker)}"><button class="who" type="button" data-act="who" data-i="${i}" aria-label="${esc(l.speaker)}の名前を直す">${esc(l.speaker)}</button><button class="txt" type="button" data-act="seek" data-i="${i}">${esc(l.text)}</button></div>`).join('')}</section>` : ''}
    <h2 class="h2">保存と削除の記録</h2><ul class="trail">${trail(r)}</ul>
    <div class="row" style="margin-top:20px"><button class="btn del" type="button" data-act="delRec">この端末から消す</button></div>
    ${r.gone ? '' : `<div class="player"><div><button class="play" type="button" data-act="play" aria-label="再生">${ICON.play}</button><input type="range" id="seek" min="0" max="${Math.max(1, r.dur / 1000)}" step="0.1" value="0" aria-label="再生する位置"><time id="ptime">0:00</time></div></div>`}`;
  const sk = $('#seek'); if (sk) sk.oninput = () => playAt(+sk.value);
  if (P && P.id === r.id) paintPlay(); scrollTo(0, y);
}
/* その録音が、いまどこにあり、どこから消えたか。確かめられたことだけを書く */
function trail(r) {
  const at = t => { const d = new Date(t); return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + hm(t); }, li = (c, t, s) => `<li class="${c}"><span>${esc(t)}${s ? `<small>${esc(s)}</small>` : ''}</span></li>`, dir = '場所：' + (r.path || dayKey(r.created).slice(0, 7) + ' フォルダ');
  const out = [li('ok', '録音をこの端末に保存', at(r.created) + (r.rescued ? '　途中で切れた録音を復元' : ''))];
  if (r.demo) return out.join('') + li('', 'お試しのため、この端末の外には送っていません');
  const sent = r.status === 'running' || r.status === 'done';
  out.push(sent ? li('ok', '音声をDropboxに保存', (r.sentAt ? at(r.sentAt) + '　' : '') + dir) : li(r.status === 'error' ? 'bad' : '', 'Dropboxにはまだ入っていません', ST(r)));
  if (sent) out.push(r.status === 'done' ? li('ok', '文字とまとめをDropboxに保存', r.doneAt ? at(r.doneAt) : '') : li('', '文字とまとめを作っています'));
  if (r.status === 'done') out.push(r.cleaned ? li('ok', '文字起こしサービスに送った音声と文字を削除', at(r.cleaned)) : li('', '文字起こしサービスに送った音声と文字', '完成後に削除を依頼ずみ。残った場合も7日で自動削除されます'));
  if (r.status === 'done') out.push(r.gone ? li('ok', 'この端末の音声を削除', '音声はDropboxに残っています') : li('', 'この端末の音声', r.old || cfg.keep < 0 || !r.doneAt ? '残しています' : at(r.doneAt + cfg.keep * 864e5).replace(/ .*$/, '') + 'に自動で削除します'));
  return out.join('');
}
let P = null; // 再生中の音
async function loadPlay() {
  const id = openId; if (P?.id === id) return P; stopPlay();
  const b = await getAudio(id); if (!b) { toast('この端末に音声が残っていません'); return null; }
  const a = new Audio(), url = URL.createObjectURL(b); P = { id, a, url }; a.preload = 'auto'; a.src = url;
  a.ontimeupdate = a.onplay = a.onpause = a.onended = paintPlay;
  await new Promise(ok => { a.onloadedmetadata = ok; a.onerror = ok; setTimeout(ok, 4000); a.load(); });
  if (a.error) { toast('この音声は再生できませんでした'); return null; }
  if (!isFinite(a.duration)) { await new Promise(ok => { a.ondurationchange = () => isFinite(a.duration) && ok(); a.currentTime = 1e7; setTimeout(ok, 1500); }); a.currentTime = 0; }
  return P;
}
async function playAt(t) { const p = await loadPlay(); if (!p) return; p.a.currentTime = t; p.a.play().catch(() => {}); }
function stopPlay() { if (!P) return; P.a.pause(); URL.revokeObjectURL(P.url); P = null; }
function paintPlay() {
  if (!P || page !== 'detail' || P.id !== openId) return; const t = P.a.currentTime, b = $('.play'), r = byId(openId); if (!b || !r) return;
  const st = P.a.paused ? 'play' : 'pause'; if (b.dataset.s !== st) { b.dataset.s = st; b.innerHTML = ICON[st]; b.setAttribute('aria-label', st === 'play' ? '再生' : '止める'); }
  if (document.activeElement !== $('#seek') || !P.a.paused) $('#seek').value = t; $('#ptime').textContent = clock(t * 1000);
  const i = P.a.paused && !t ? -1 : (r.lines || []).findIndex(l => t >= l.start - .05 && t < l.end + .3); if (P.i !== i) { P.i = i; $$('.say').forEach((e, k) => e.classList.toggle('now', k === i)); }
}
const names = r => [...new Set([...voices.map(v => v.name), ...Object.keys(r.talk || {}), ...recs.slice(0, 60).flatMap(x => Object.keys(x.talk || {}))])].filter(n => !unnamed(n));
async function editLine(i) {
  const r = byId(openId), l = r.lines[i], many = r.lines.filter(x => x.speaker === l.speaker).length;
  const v = await sheet(`<h2>この発言を直す</h2><label class="field">話した人<input class="in" id="eN" maxlength="20" autocomplete="off" value="${unnamed(l.speaker) ? '' : esc(l.speaker)}" placeholder="${unnamed(l.speaker) ? esc(l.speaker) + 'は、だれですか' : ''}"></label><div class="chips">${names(r).map(n => `<button class="chip" type="button" data-n="${esc(n)}">${esc(n)}</button>`).join('')}</div>
    ${many > 1 ? `<label class="sw"><span><b>「${esc(l.speaker)}」をまとめて直す</b><small>この記録の${many}か所ぜんぶの名前を変えます</small></span><input type="checkbox" id="eA" checked></label>` : ''}
    <label class="field">ことば<textarea class="in" id="eT">${esc(l.text)}</textarea></label><div class="row"><button class="btn" type="button" data-v="">やめる</button><button class="btn main" type="button" data-v="ok">直す</button></div>`,
    d => $$('[data-n]', d).forEach(b => b.onclick = () => { $('#eN').value = b.dataset.n; }));
  if (v !== 'ok') return;
  const n = $('#eN').value.trim() || l.speaker, old = l.speaker; l.text = $('#eT').value.trim() || l.text;
  if ($('#eA')?.checked) r.lines.forEach(x => { if (x.speaker === old) x.speaker = n; }); else l.speaker = n;
  r.talk = {}; r.lines.forEach(x => { r.talk[x.speaker] = +((r.talk[x.speaker] || 0) + x.end - x.start).toFixed(1); });
  syncEdit(r);
}
async function editRec() {
  const r = byId(openId);
  const v = await sheet(`<h2>記録を直す</h2><label class="field">題名<input class="in" id="eN" maxlength="60" value="${esc(r.title || '')}" placeholder="${esc(titleOf(r))}"></label><p class="field">話題</p><div class="chips">${TOPICS.map(t => `<button class="chip" type="button" data-n="${t}" aria-pressed="${t === r.topic}">${t}</button>`).join('')}</div><label class="field">メモ<textarea class="in" id="eT" placeholder="例：Kさんの好きな歌の話が出た">${esc(r.memo || '')}</textarea></label><div class="row"><button class="btn" type="button" data-v="">やめる</button><button class="btn main" type="button" data-v="ok">直す</button></div>`,
    d => $$('[data-n]', d).forEach(b => b.onclick = () => $$('[data-n]', d).forEach(x => x.setAttribute('aria-pressed', x === b))));
  if (v !== 'ok') return;
  r.title = $('#eN').value.trim(); r.memo = $('#eT').value.trim(); r.topic = $('#dlg [data-n][aria-pressed=true]')?.dataset.n || r.topic; syncEdit(r);
}
const recText = r => `${titleOf(r)}\n${dayName(r.created).replace(/^.+　/, '')} ${hm(r.created)}（${jpDur(r.dur)}）\n${r.odai ? 'お題：' + r.odai + '\n' : ''}${r.memo ? 'メモ：' + r.memo + '\n' : ''}${r.summary ? '\n' + r.summary.replace(/\*\*/g, '') + '\n' : ''}${r.lines?.length ? '\n■話したこと\n' + plain(r) + '\n' : ''}`;
async function shareText(t) {
  try { if (navigator.share) { await navigator.share({ text: t }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(t); toast('コピーしました。LINEなどに貼り付けてください'); } catch { toast('この端末では送れませんでした'); }
}
async function shareRec() {
  const r = byId(openId), v = await sheet(`<h2>この記録を送る</h2><p class="p">相手はこのあとの画面で選びます。利用者さんのお名前が入っていないか、確かめてから送ってください。</p><div class="row"><button class="btn main" type="button" data-v="t">文章だけ</button>${r.gone ? '' : '<button class="btn" type="button" data-v="a">音声も入れる</button>'}</div><div class="row"><button class="btn" type="button" data-v="">やめる</button></div>`);
  if (v === 't') return shareText(recText(r)); if (v !== 'a') return;
  const b = await getAudio(r.id); if (!b) return toast('この端末に音声が残っていません');
  const nm = 'おしゃべり録_' + dayKey(r.created) + '_' + hm(r.created).replace(':', ''), fs = [new File([b], nm + '.' + extOf(b.type), { type: b.type }), new File([recText(r)], nm + '.txt', { type: 'text/plain' })];
  try { if (navigator.canShare?.({ files: fs })) { await navigator.share({ files: fs }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  for (const f of fs) { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2e4); }
}

/* ===== 買い物 ===== */
const newList = c => ({ id: 'L' + Date.now().toString(36), client: c || '', items: [], dep: '', spent: '', memo: '' });
let shop = LS.get('o2_shop', null);
if (!shop) { const o = LS.get('osh_shop', null); shop = { lists: [Object.assign(newList(), o?.cur || {})], hist: (o?.hist || []).map((h, i) => ({ id: 'H' + h.at + i, ...h })) }; shop.sel = shop.lists[0].id; }
const saveShop = () => LS.set('o2_shop', shop);
const curList = () => shop.lists.find(l => l.id === shop.sel) || shop.lists[0];
const usual = c => { const n = {}, hv = new Set(curList().items.map(i => i.n)); shop.hist.filter(h => !c || h.client === c).forEach(h => h.items.forEach(i => { if (!hv.has(i.n)) n[i.n] = (n[i.n] || 0) + 1; })); return Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 10).map(x => x[0]); };
function splitItems(t) {
  const out = [];
  String(t).split(/[、,，。\n]+|\s+/).map(x => x.trim()).filter(Boolean).forEach(p => { const a = p.split('と').filter(Boolean); out.push(...(a.length > 1 && a.every(x => x.length > 1) ? a : [p])); });
  // 「牛乳 2本」のように数だけ離れたものは、前の品にくっつける
  return out.reduce((a, x) => { if (a.length && /^[0-9０-９一二三四五六七八九十]+(本|個|袋|パック|箱|枚|つ|kg|g|缶|束|丁|玉|玉分|切れ)?$/.test(x)) a[a.length - 1] += ' ' + x; else a.push(x); return a; }, []);
}
function addItems(xs) { const l = curList(), n = xs.filter(x => !l.items.some(i => i.n === x)); n.forEach(x => l.items.push({ n: x, done: false })); saveShop(); paintItems(); return n.length; }
function paintShop() {
  const l = curList();
  $('#p-shop').innerHTML = `<header class="head"><h1>買い物</h1></header>
    <div class="chips scroll" style="margin-top:0">${shop.lists.length > 1 ? shop.lists.map(x => `<button class="chip" type="button" data-act="pickList" data-id="${x.id}" aria-pressed="${x === l}">${esc(x.client || '名前なし')} ${x.items.length || ''}</button>`).join('') : ''}<button class="chip" type="button" data-act="newList">別の人の分を作る</button></div>
    <label class="field">利用者さん（イニシャルで）<input class="in" id="shC" maxlength="20" autocomplete="off" placeholder="例：Kさん" value="${esc(l.client)}"></label>
    <div class="addbar"><input class="in" id="shI" autocomplete="off" enterkeyhint="done" placeholder="品物（例：牛乳 1本）" aria-label="品物"><button class="btn main" type="button" data-act="addItem">追加</button>${SR ? '<button class="btn mic" type="button" data-act="mic" id="shMic">声で</button>' : ''}</div>
    <div id="shItems"></div>
    <div class="pay"><label class="field">預かったお金<input class="in" id="shD" inputmode="numeric" autocomplete="off" placeholder="0" value="${esc(l.dep)}"></label><label class="field">レシートの合計<input class="in" id="shS" inputmode="numeric" autocomplete="off" placeholder="0" value="${esc(l.spent)}"></label></div>
    <p class="back-money" id="shB"></p>
    <label class="field">メモ<input class="in" id="shM" maxlength="120" placeholder="例：パンは品切れで別のものに" value="${esc(l.memo || '')}"></label>
    <div class="row"><button class="btn" type="button" data-act="shareShop">このメモを送る</button><button class="btn main" type="button" data-act="doneShop">買い物を終える</button></div>
    <p class="p" style="margin-top:12px">${has('shop') ? '終えた買い物は、Dropboxの「買い物」にも残ります。' : 'この買い物メモは、この端末の中だけに残ります。'}</p>
    <h2 class="h2">これまでの買い物</h2><div id="shH"></div>`;
  const num = v => v.replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/\D/g, '').slice(0, 7);
  $('#shC').onchange = e => { l.client = e.target.value.trim(); saveShop(); paintItems(); };
  $('#shC').oninput = e => { l.client = e.target.value.trim(); saveShop(); };
  $('#shD').oninput = e => { l.dep = e.target.value = num(e.target.value); saveShop(); paintMoney(); };
  $('#shS').oninput = e => { l.spent = e.target.value = num(e.target.value); saveShop(); paintMoney(); };
  $('#shM').oninput = e => { l.memo = e.target.value; saveShop(); };
  $('#shI').onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); ACT.addItem(); } };
  $('#shItems').onchange = e => { const k = e.target.dataset.k; if (k == null) return; l.items[k].done = e.target.checked; saveShop(); e.target.closest('li').classList.toggle('done', e.target.checked); };
  paintItems(); paintMoney(); paintPast();
}
function paintItems() {
  const box = $('#shItems'); if (!box) return; const l = curList(), u = usual(l.client);
  box.innerHTML = (u.length ? `<p class="field">いつもの品</p><div class="chips">${u.map(n => `<button class="chip" type="button" data-act="usual" data-n="${esc(n)}">${esc(n)}</button>`).join('')}</div>` : '') +
    (l.items.length ? `<ul class="buy">${l.items.map((i, k) => `<li class="${i.done ? 'done' : ''}"><label><input type="checkbox" data-k="${k}"${i.done ? ' checked' : ''}><span>${esc(i.n)}</span></label><button class="x" type="button" data-act="delItem" data-k="${k}" aria-label="${esc(i.n)}を消す">×</button></li>`).join('')}</ul>` : `<p class="empty" style="padding:22px 0 6px">品物を入れてください。${SR ? '「声で」を押すと、「牛乳と食パンとバナナ」のように続けて言えます。' : 'スペースで区切ると、まとめて入れられます。'}</p>`);
}
function paintMoney() { const l = curList(), d = (+l.dep || 0) - (+l.spent || 0), b = $('#shB'); b.className = 'back-money' + (d < 0 ? ' short' : ''); b.innerHTML = `<span>${d < 0 ? '足りない分（立て替え）' : 'お返しするおつり'}</span><b>${yen(d)}</b>`; }
const money = h => { const d = (+h.dep || 0) - (+h.spent || 0); return `預かり ${yen(+h.dep)}、レシート ${yen(+h.spent)}、${d < 0 ? '立て替え' : 'おつり'} ${yen(d)}`; };
const shopText = h => `買い物メモ　${h.client || ''}\n${h.items.map(i => (i.done ? '✓ ' : '□ ') + i.n).join('\n')}\n${money(h)}${h.memo ? '\nメモ：' + h.memo : ''}`;
function paintPast() {
  $('#shH').innerHTML = shop.hist.length ? shop.hist.slice(0, 40).map(h => `<div class="past"><h3>${esc(h.client || '名前なし')}<small>${dayName(h.at)}</small></h3><p>${h.items.map(i => esc(i.n) + (i.done ? '' : '（買えず）')).join('、')}</p><p class="p">${money(h)}${h.memo ? '<br>' + esc(h.memo) : ''}</p><div class="links"><button class="link" type="button" data-act="again" data-id="${esc(h.id)}">同じ内容で作る</button><button class="link" type="button" data-act="sharePast" data-id="${esc(h.id)}">送る</button><button class="link del" type="button" data-act="delPast" data-id="${esc(h.id)}">消す</button></div></div>`).join('') : '<p class="p" style="padding:14px 0">買い物を終えると、ここに残ります。次からは「いつもの品」もすぐ選べます。</p>';
}
async function pushShop() { if (!has('shop')) return; for (const h of shop.hist.filter(x => !x.sent && x.at > (cfg.shopFrom || 0)).reverse()) { try { await api('shopSave', { entry: h, by: cfg.me }); h.sent = 1; saveShop(); } catch { return; } } }
let ear = null;
function mic() {
  if (ear) { try { ear.stop(); } catch { /* 止まっている */ } return; }
  try {
    ear = new SR(); ear.lang = 'ja-JP';
    ear.onresult = e => { let t = ''; for (const r of e.results) if (r.isFinal) t += r[0].transcript + ' '; const n = addItems(splitItems(t)); toast(n ? n + '品を追加しました' : 'もう入っているか、聞き取れませんでした'); };
    ear.onend = () => { ear = null; const b = $('#shMic'); if (b) { b.classList.remove('on'); b.textContent = '声で'; } };
    ear.onerror = e => { if (e.error === 'not-allowed') toast('マイクの許可が必要です'); };
    ear.start(); $('#shMic').classList.add('on'); $('#shMic').textContent = '聞いています';
  } catch { ear = null; toast('この端末では声で入れられませんでした'); }
}

/* ===== 特典（人脈福利厚生） ===== */
const CATS = ['食事', '美容・健康', '車・住まい', '暮らし・子育て', '学び・趣味', 'その他'];
const SAMPLE = [{ id: 's1', name: '〇〇食堂', cat: '食事', gift: 'ランチのドリンク1杯サービス', from: '社長の同級生のお店', where: '大分市内', how: '注文のときに見せる。1日1回まで', sample: true, uses: [] }, { id: 's2', name: '△△整骨院', cat: '美容・健康', gift: 'はじめての施術が半額', from: '交流会でつながった院長', where: '電話で予約', how: '予約のときに「社員です」と伝える', sample: true, uses: [] }];
let perks = LS.get('o2_perks', null) || (LS.get('osh_perks', null) || []).filter(p => !p.sample), fCat = '', passId = null, passT = 0;
const savePerks = () => LS.set('o2_perks', perks);
const perkList = () => perks.length || LS.get('o2_perks', null) ? perks : SAMPLE;
const useN = p => p.useCount ?? (p.uses || []).length;
async function pullPerks() { if (!has('perks')) return; try { const j = await api('perks'); perks = j.perks || []; savePerks(); if (page === 'perk') paintPerk(true); } catch { /* 手元の一覧をそのまま見せる */ } }
function paintPerk(quiet) {
  if (!quiet) pullPerks();
  const all = perkList(), cats = CATS.filter(c => all.some(p => p.cat === c)), xs = all.filter(p => !fCat || p.cat === fCat);
  $('#p-perk').innerHTML = `<header class="head"><h1>特典</h1><button class="link" type="button" data-act="addPerk">お店を追加</button></header><p class="p">社長のつながりのお店で、社員さんが受けられるサービスです。</p>
    ${cats.length > 1 ? `<div class="chips scroll" style="margin-top:12px">${['', ...cats].map(c => `<button class="chip" type="button" data-act="fc" data-t="${c}" aria-pressed="${c === fCat}">${c || 'すべて'}</button>`).join('')}</div>` : ''}
    ${xs.map(p => `<article class="shopcard"><h3>${esc(p.name)}${p.sample ? '<span class="tag">見本</span>' : ''}</h3><p class="gift">${esc(p.gift)}</p>${[p.how, p.where, p.from ? 'つながり：' + p.from : ''].filter(Boolean).map(x => `<p class="p">${esc(x)}</p>`).join('')}<div class="row"><button class="btn main" type="button" data-act="usePerk" data-id="${esc(p.id)}">お店で見せる</button>${p.sample ? '' : `<button class="btn" type="button" data-act="editPerk" data-id="${esc(p.id)}">直す</button>`}</div>${useN(p) ? `<p class="p" style="margin-top:8px">これまで${useN(p)}回使われました</p>` : ''}</article>`).join('') || '<p class="empty"><b>まだ特典はありません</b>「お店を追加」から、お店の名前と特典を入れてください。</p>'}
    <p class="p" style="margin-top:16px">${has('perks') ? 'この一覧は、同じ合言葉の社員さん全員に見えます。' : 'この一覧は、いまはこの端末だけのものです。'}</p>`;
}
async function editPerk(id) {
  const p = perks.find(x => x.id === id) || { cat: CATS[0] };
  const v = await sheet(`<h2>${id ? 'お店を直す' : 'お店を追加'}</h2><label class="field">お店の名前<input class="in" id="kN" maxlength="40" value="${esc(p.name)}"></label><label class="field">特典<input class="in" id="kG" maxlength="60" placeholder="例：お会計10％引き" value="${esc(p.gift)}"></label><label class="field">種類<select class="in" id="kC">${CATS.map(c => `<option${c === p.cat ? ' selected' : ''}>${c}</option>`).join('')}</select></label><label class="field">使い方・注意<input class="in" id="kH" maxlength="120" placeholder="例：予約のときに「社員です」と伝える" value="${esc(p.how)}"></label><label class="field">場所・連絡先<input class="in" id="kW" maxlength="80" value="${esc(p.where)}"></label><label class="field">だれのつながりか<input class="in" id="kF" maxlength="40" placeholder="例：社長の同級生のお店" value="${esc(p.from)}"></label><p class="p" id="kE" style="color:var(--ng);font-weight:600"></p><div class="row">${id ? '<button class="btn del" type="button" data-v="del">消す</button>' : '<button class="btn" type="button" data-v="">やめる</button>'}<button class="btn main" type="button" id="kOk">保存</button></div>`,
    d => { $('#kOk').onclick = () => { if (!$('#kN').value.trim() || !$('#kG').value.trim()) $('#kE').textContent = 'お店の名前と特典を入れてください'; else d.close('ok'); }; });
  if (v === 'ok') {
    const n = { id: id || 'p' + Date.now().toString(36), name: $('#kN').value.trim(), gift: $('#kG').value.trim(), cat: $('#kC').value, how: $('#kH').value.trim(), where: $('#kW').value.trim(), from: $('#kF').value.trim() };
    if (has('perks')) { try { perks = (await api('perkSave', { perk: n })).perks; } catch (e) { return toast('保存できませんでした。' + e.message); } }
    else if (id) Object.assign(p, n); else perks.unshift({ ...n, uses: [] });
    savePerks(); paintPerk(true); toast('保存しました');
  } else if (v === 'del' && await confirmDel('「' + p.name + '」を消しますか', has('perks') ? '社員さん全員の一覧から消えます。' : '一覧から消えます。')) {
    if (has('perks')) { try { perks = (await api('perkDelete', { id })).perks; } catch (e) { return toast('消せませんでした。' + e.message); } } else perks = perks.filter(x => x.id !== id);
    savePerks(); paintPerk(true);
  }
}
async function askMe() {
  const v = await sheet(`<h2>あなたの名前</h2><p class="p">お店で見せる画面に出ます。</p><label class="field">名前<input class="in" id="mN" maxlength="20" autocomplete="name" value="${esc(cfg.me)}"></label><div class="row"><button class="btn" type="button" data-v="">やめる</button><button class="btn main" type="button" data-v="ok">決める</button></div>`);
  if (v === 'ok') { cfg.me = $('#mN').value.trim(); saveCfg(); } return !!cfg.me;
}
async function openPass(id) {
  if (!cfg.me && !await askMe()) return; const p = perkList().find(x => x.id === id); if (!p) return; passId = id;
  $('#pass').innerHTML = `<p class="cap">社員さん向けの特典${p.sample ? '（見本）' : ''}</p><h2>${esc(p.name)}</h2><p class="gift">${esc(p.gift)}</p>${p.how ? `<p>${esc(p.how)}</p>` : ''}<p class="me" style="margin-top:14px">${esc(cfg.me)} さん</p><p class="tick" id="pT"></p><div class="run" aria-hidden="true"></div><div class="row"><button class="btn" type="button" data-act="closePass">閉じる</button><button class="btn main" type="button" data-act="usedPerk">使いました</button></div>`;
  const t = () => { const d = new Date(); $('#pT').textContent = `${d.getMonth() + 1}月${d.getDate()}日 ${d.getHours()}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };
  $('#pass').hidden = false; t(); clearInterval(passT); passT = setInterval(t, 1000);
}
const closePass = () => { clearInterval(passT); $('#pass').hidden = true; };

/* ===== のぞき見防止（Face ID・指紋） ===== */
let opened = false, hidAt = 0;
const locked = () => !!cfg.lock && !opened;
const rnd = n => crypto.getRandomValues(new Uint8Array(n));
const toB = b => btoa(String.fromCharCode(...new Uint8Array(b))), fromB = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
function cover() {
  const on = locked() && PROTECT.includes(page); $('#cover').hidden = !on; if (!on) return;
  $('#cover').innerHTML = `<h2>記録はロックしています</h2><button class="btn main" type="button" data-act="unlock">Face IDや指紋で開く</button><button class="link" type="button" data-act="unlockPass" style="color:inherit">合言葉で開く</button><button class="link" type="button" data-act="toRec" style="color:inherit">録音にもどる</button>`;
}
async function unlock() { try { await navigator.credentials.get({ publicKey: { challenge: rnd(32), allowCredentials: [{ type: 'public-key', id: fromB(cfg.lock), transports: ['internal'] }], userVerification: 'required', timeout: 60e3 } }); opened = true; cover(); paint(); } catch { toast('確かめられませんでした。もう一度押すか、合言葉で開いてください'); } }
async function unlockPass() {
  const v = await sheet('<h2>合言葉で開く</h2><label class="field">合言葉<input class="in" id="uP" type="password" autocomplete="off" autocapitalize="off"></label><div class="row"><button class="btn" type="button" data-v="">やめる</button><button class="btn main" type="button" data-v="ok">開く</button></div>');
  if (v === 'ok') { if (cfg.pass && $('#uP').value.trim() === cfg.pass) { opened = true; cover(); paint(); } else toast('合言葉が違います'); }
}
async function setLock(on) {
  if (!on) { cfg.lock = null; saveCfg(); return true; }
  if (!cfg.pass) { toast('先に「つなぎ先」を設定してください。開けなくなったときに合言葉を使います', 5000); return false; }
  try {
    if (!await window.PublicKeyCredential?.isUserVerifyingPlatformAuthenticatorAvailable?.()) throw 0;
    const c = await navigator.credentials.create({ publicKey: { challenge: rnd(32), rp: { name: 'おしゃべり録' }, user: { id: rnd(16), name: 'おしゃべり録', displayName: 'おしゃべり録' }, pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' }, timeout: 60e3 } });
    cfg.lock = toB(c.rawId); opened = true; saveCfg(); toast('ロックをかけました。録音だけは、いつでもすぐできます', 5000); return true;
  } catch { toast('この端末では、Face IDや指紋のロックを使えませんでした', 5000); return false; }
}

/* ===== 設定 ===== */
const urlRe = /^https:\/\/script\.google\.com\/(?:a\/[^/]+\/)?macros\/(?:u\/\d+\/)?s\/([\w-]{20,})\/exec$/;
function paintSet() {
  $('#p-set').innerHTML = `<div class="subbar"><button class="back" type="button" data-act="back">もどる</button></div><h1 class="ttl">設定</h1>
    <section class="set" style="margin-top:18px"><h2>つなぎ先</h2><p class="state" id="stt"></p><p class="p" id="stp"></p><div class="row"><button class="btn${isDemo() ? ' main' : ''}" type="button" data-act="connect">${isDemo() ? 'つなぐ' : 'つなぎ先を変える'}</button>${isDemo() ? '' : '<button class="btn" type="button" data-act="invite">社員さんを招待</button>'}</div></section>
    <section class="set"><h2>録音</h2><label class="sw"><span><b>開いたらすぐ録音する</b><small>アプリを立ち上げると、そのまま録音が始まります</small></span><input type="checkbox" id="oA"${cfg.auto ? ' checked' : ''}></label><button class="link" type="button" data-act="editOdai" style="margin-top:8px">お題を入れかえる</button></section>
    <section class="set"><h2>声の登録</h2><p class="p">登録しておくと、話した人の名前が自動でつきます。本人の同意をもらってから登録してください。</p><div id="vs"></div><div class="row"><button class="btn main" type="button" data-act="enroll">声を登録する</button></div></section>
    <section class="set"><h2>安全</h2><label class="sw"><span><b>記録をロックする</b><small>記録・買い物・設定を、Face IDや指紋で開くようにします。録音はそのまま使えます</small></span><input type="checkbox" id="oL"${cfg.lock ? ' checked' : ''}></label>
      <label class="field">Dropboxに保存できたあと、この端末の音声は<select class="in" id="oK">${[[0, 'すぐ削除する'], [7, '7日後に削除する'], [30, '30日後に削除する'], [-1, '残しておく']].map(([v, t]) => `<option value="${v}"${cfg.keep === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label><p class="p">文字とまとめは残ります。前の版から引きついだ記録の音声は削除しません。</p><button class="link" type="button" data-act="about" style="margin-top:6px">データの扱いを見る</button></section>
    <section class="set"><h2>使い方</h2><details><summary>ホーム画面に置く</summary><p>Safariでこのページを開き、共有ボタンから「ホーム画面に追加」を選びます。はじめの1回だけ、つなぎ先の設定がもう一度いることがあります。</p></details><details><summary>録音中に電話やLINEが来たら</summary><p>録音は2秒ごとに端末へ書きこんでいるので、そこまでの分は消えません。もどってきたら画面の時計が動いているか見てください。</p></details><details><summary>名前がまちがっていたら</summary><p>記録を開いて、名前を押すと直せます。同じ人の分はまとめて直せて、Dropboxの中身も直ります。</p></details><details><summary>録音するときのお願い</summary><p>録音していることを、その場の全員に伝えてください。録音中は画面ぜんぶが紺色になり、赤い「録音中」の札が出ます。利用者さんのお名前はイニシャルで話すと安心です。</p></details></section>
    <p class="p" style="margin-top:28px">おしゃべり録　ルックアップドローン<br>版 ${BUILD}</p>`;
  $('#oA').onchange = e => { cfg.auto = e.target.checked; saveCfg(); };
  $('#oK').onchange = e => { cfg.keep = +e.target.value; saveCfg(); tidy(); };
  $('#oL').onchange = async e => { const el = e.target, want = el.checked; el.disabled = true; const ok = await setLock(want); el.checked = ok ? want : !want; el.disabled = false; };
  paintState(); paintVoices();
}
function paintState() {
  const m = { demo: ['お試し中', 'つなぐと、録音がDropboxに入り、名前つきの文字とまとめができます。', 'var(--mut)'], on: ['つながっています', cfg.problems?.length ? 'サーバー側の設定が残っています：' + cfg.problems.join('、') : '録音はDropboxに自動で入ります。', 'var(--ok)'], off: ['つながりません', '録音はこの端末にたまり、つながったときに自動で送ります。', 'var(--ng)'], pass: ['合言葉が違います', '「つなぎ先を変える」から入れ直してください。', 'var(--ng)'], unknown: ['確かめています', '', 'var(--mut)'] }[conn];
  $('#stt').textContent = m[0]; $('#stt').style.setProperty('--dot', m[2]); $('#stp').textContent = m[1];
}
function paintVoices() { const b = $('#vs'); if (b) b.innerHTML = voices.map(v => `<div class="voice"><div>${esc(v.name)}<small>${v.samples > 1 ? '2回登録ずみ' : 'もう1回録ると、さらに正確になります'}</small></div>${v.samples > 1 ? '' : `<button class="link" type="button" data-act="enroll" data-n="${esc(v.name)}">もう1回</button>`}<button class="link del" type="button" data-act="delVoice" data-n="${esc(v.name)}">外す</button></div>`).join(''); }
async function connect(pre) {
  const v = await sheet(`<h2>${pre ? '会社のおしゃべり録につなぐ' : 'つなぎ先'}</h2>${pre ? '<p class="p">社長から聞いた合言葉を入れてください。</p>' : ''}<label class="field"${pre ? ' hidden' : ''}>ウェブアプリのURL<textarea class="in" id="cU" inputmode="url" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="https://script.google.com/…/exec">${esc(pre || cfg.url)}</textarea></label><label class="field">合言葉<input class="in" id="cP" type="password" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"></label><p id="cM" class="p" role="status" style="font-weight:600;color:var(--ink);min-height:1.7em"></p><div class="row"><button class="btn" type="button" data-v="">やめる</button><button class="btn main" type="button" id="cOk">つなぐ</button></div>${!pre && !isDemo() ? '<div class="row"><button class="btn del" type="button" data-v="demo">つなぎ先を外して、お試しにもどす</button></div>' : ''}`, d => {
    if (cfg.pass && !pre) $('#cP').value = cfg.pass;
    $('#cOk').onclick = async () => {
      const say = t => { $('#cM').textContent = t; }, url = $('#cU').value.replace(/\s+/g, '').replace(/^https?:\/\//i, 'https://').replace(/\?setup$/i, ''), pass = $('#cP').value.trim();
      if (!urlRe.test(url)) return say('「https://script.google.com/」で始まり「/exec」で終わるURLを入れてください'); if (!pass) return say('合言葉を入れてください');
      const old = [cfg.url, cfg.pass, cfg.features]; cfg.url = url; cfg.pass = pass; say('確かめています'); $('#cOk').disabled = true;
      try { const j = await api('ping', {}, 40e3); cfg.features = j.features || []; cfg.problems = j.problems || []; saveCfg(); d.close('ok'); }
      catch (e) { [cfg.url, cfg.pass, cfg.features] = old; setConn(cfg.url ? 'unknown' : 'demo'); say(e.message + '。URLと合言葉を確かめてください'); $('#cOk').disabled = false; }
    };
  });
  if (v === 'ok') { conn = 'on'; hello(); recs.filter(r => r.status === 'error' && /合言葉/.test(r.error || '')).forEach(r => { r.status = 'queue'; r.tries = 0; r.next = 0; }); kick(); paint(); toast('つながりました'); return true; }
  if (v === 'demo' && await confirmDel('お試しにもどしますか', 'つなぎ先と合言葉を、この端末から消します。記録は残ります。', 'もどす')) { cfg.url = cfg.pass = ''; cfg.features = []; cfg.lock = null; conn = 'demo'; voices = []; saveCfg(); paint(); }
}
async function invite() {
  const id = urlRe.exec(cfg.url)?.[1]; if (!id) return; const link = location.origin + location.pathname + '#s=' + id;
  if (!window.qrcode) await new Promise(ok => { const s = document.createElement('script'); s.src = 'qr.js'; s.onload = s.onerror = ok; document.head.append(s); });
  let svg = ''; if (window.qrcode) { const c = window.qrcode(0, 'M'); c.addData(link); c.make(); const n = c.getModuleCount(); let p = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (c.isDark(y, x)) p += `M${x} ${y}h1v1h-1z`; svg = `<svg class="qr" viewBox="0 0 ${n} ${n}" role="img" aria-label="招待のQRコード" shape-rendering="crispEdges"><path d="${p}" fill="#000"/></svg>`; }
  const v = await sheet(`<h2>社員さんを招待</h2><p class="p">スマホのカメラで読みとると、このアプリが開きます。合言葉はここには入っていないので、口で伝えてください。</p>${svg}<div class="row"><button class="btn" type="button" data-v="">閉じる</button><button class="btn main" type="button" data-v="s">リンクを送る</button></div>`);
  if (v === 's') shareText(link);
}
const about = () => sheet(`<h2>データの扱い</h2><p class="p">録音と文字が最後まで残るのは、この端末とDropboxの2か所だけです。通信はすべて暗号化しています。</p><dl class="flow">
  <div><dt>この端末</dt><dd>録音・文字・まとめを保存します。音声は、Dropboxに保存できたあと、設定した日数で自動で削除します。</dd></div>
  <div><dt>受け取りサーバー（Google）</dt><dd>各サービスへ受け渡すだけで、音声と文字は保存しません。登録した声の特徴（数値）だけを残します。</dd></div>
  <div><dt>文字起こし（Speechmatics）</dt><dd>完成したら、送った音声と文字の削除を依頼します。残った場合も7日で自動削除されます。</dd></div>
  <div><dt>まとめ（Claude）</dt><dd>文字だけを送ります。規約により、AIの学習には使われません。</dd></div>
  <div><dt>Dropbox</dt><dd>おしゃべり録専用のフォルダにだけ保存します。ほかのフォルダを見ることも、書きかえることもできません。</dd></div></dl>
  <div class="row"><button class="btn main" type="button" data-v="">閉じる</button></div>`);
async function editOdai() {
  const v = await sheet(`<h2>お題を入れかえる</h2><p class="p">1行に1つずつ書きます。空にすると、はじめのお題にもどります。</p><textarea class="in" id="oT" style="min-height:44vh;margin-top:14px">${esc(odaiList().map(x => x.replace(/\|/g, '')).join('\n'))}</textarea><div class="row"><button class="btn" type="button" data-v="">やめる</button><button class="btn main" type="button" data-v="ok">入れかえる</button></div>`);
  if (v !== 'ok') return; const xs = $('#oT').value.split('\n').map(x => x.trim().slice(0, 60)).filter(Boolean), std = ODAI.map(x => x.replace(/\|/g, ''));
  cfg.odai = !xs.length || xs.join() === std.join() ? null : xs.map(x => ODAI[std.indexOf(x)] || x); oi = 0; saveCfg(); toast('お題を入れかえました');
}
/* 声の登録 */
async function enroll(name = '') {
  if (R) return; let E = null, raf = 0;
  const stop = async () => { if (!E) return null; const e = E; E = null; clearInterval(raf); await new Promise(ok => { e.mr.onstop = ok; try { e.mr.stop(); } catch { ok(); } setTimeout(ok, 3000); }); e.st.getTracks().forEach(t => t.stop()); e.meter.close(); return { ms: Date.now() - e.t0, blob: new Blob(e.ch, { type: (e.mr.mimeType || 'audio/mp4').split(';')[0] }) }; };
  await sheet(`<h2>声を登録する</h2><label class="field">名前<input class="in" id="vN" maxlength="20" autocomplete="off" placeholder="例：佐藤" value="${esc(name)}"></label><label class="sw"><span><b>本人の同意をもらいました</b><small>「だれが話したかを自動で分けるために使う」と説明してください</small></span><input type="checkbox" id="vC"></label><p class="p" style="margin-top:14px">静かな場所で、下の文を読んでください。20秒ほどで自動で止まります。</p><p class="read">${READ}</p><div class="meter"><i id="vL"></i></div><p id="vM" role="status" style="margin-top:12px;font-weight:600;min-height:1.7em"></p><div class="row"><button class="btn" type="button" data-v="">閉じる</button><button class="btn recd" type="button" id="vR">読みはじめる</button></div>`, d => {
    const say = t => { const m = $('#vM'); if (m) m.textContent = t; }, b = $('#vR');
    b.onclick = async () => {
      if (E) { if (Date.now() - E.t0 < 12e3) return say('もう少しだけ続けてください'); return done(); }
      const n = $('#vN').value.trim(); if (!n) { say('先に名前を入れてください'); $('#vN').focus(); return; }
      if (!$('#vC').checked) return say('本人の同意を確かめて、印を入れてください');
      b.disabled = true; try { const st = await openMic(), mr = makeMR(st), ch = []; mr.ondataavailable = e => e.data.size && ch.push(e.data); mr.start(1000); E = { st, mr, ch, n, t0: Date.now(), meter: levelMeter(st) }; } catch (e) { say(e.message); b.disabled = false; return; }
      b.disabled = false; b.textContent = '読み終わった';
      raf = setInterval(() => { if (!E) return; const s = Date.now() - E.t0; $('#vL').style.width = Math.min(100, s / 220) + '%'; say(E.meter.live && E.meter.read() < .02 && s > 2500 ? 'もう少し大きな声で' : '録っています　' + clock(s)); if (s > 22e3) done(); }, 250);
    };
    const done = async () => {
      const n = E.n, r = await stop(); b.disabled = true; b.textContent = '読みはじめる'; if (!r) return; const id = 'e' + Date.now();
      try {
        if (isDemo()) { await sleep(900); const v = voices.find(x => x.name === n); if (v) v.samples = 2; else voices.push({ name: n, samples: 1 }); }
        else {
          say('声の特徴を読みとっています。1〜2分かかります'); await api('enroll', { id, name: n, audio: await b64(r.blob), mime: r.blob.type, ext: extOf(r.blob.type) });
          for (let i = 0; ; i++) { await sleep(i < 4 ? 5000 : 9000); const s = await api('enrollStatus', { id }).catch(() => ({ state: 'running' })); if (s.state === 'done') break; if (s.state === 'error') throw new Error(s.error); if (i > 30) throw new Error('時間がかかっています。少しあとで一覧を見てください'); }
          voices = (await api('voices')).voices || [];
        }
        LS.set('o2_voices', voices); paintVoices(); say('「' + n + '」さんの声を登録しました');
      } catch (e) { say('登録できませんでした。' + e.message); }
      if ($('#vR')) { $('#vR').disabled = false; $('#vL').style.width = 0; }
    };
  });
  await stop();
}

/* ===== ボタンの行き先 ===== */
const ACT = {
  rec: startRec, pause: pauseRec, stop: () => stopRec(),
  nextOdai() { oi = (oi + 1) % odaiList().length; $('#odai').innerHTML = odaiHtml(); },
  openLast() { const r = recs.find(x => x.status !== 'rec'); if (r) go('detail', r.id); },
  topic(b) { if (!afterRec) return; afterRec.topic = cfg.topic = b.dataset.t; saveCfg(); putRec(afterRec); if (!/hold|queue/.test(afterRec.status)) afterRec.dirty = true; $$('#after [data-t]').forEach(x => x.setAttribute('aria-pressed', x === b)); },
  sendAfter: sendHeldNow,
  async dropAfter() { const r = afterRec; if (!r || r.status !== 'hold') return toast('もう送りはじめています'); recs = recs.filter(x => x !== r); hideAfter(); await delParts(r.id); await tx('recs', 'readwrite', s => s.delete(r.id)).catch(() => {}); paintAll(); toast('消しました。どこにも送っていません'); },
  open: b => go('detail', b.dataset.id), back, more() { shown += 60; paintRows(); }, ft(b) { fTopic = b.dataset.t; shown = 40; paintList(); },
  async play() { const p = await loadPlay(); if (!p) return; p.a.paused ? p.a.play().catch(() => {}) : p.a.pause(); },
  seek(b) { if (!byId(openId).gone) playAt(byId(openId).lines[b.dataset.i].start); }, who: b => editLine(+b.dataset.i), edit: editRec, share: shareRec,
  async resend() { const r = byId(openId); r.status = 'queue'; r.next = 0; r.error = ''; if (r.tries >= 4) r.tries = 1; await putRec(r); paintDetail(); kick(); },
  async delRec() { const r = byId(openId), d = r.status === 'done' && !r.demo; if (!await confirmDel('この記録を消しますか', d ? 'この端末から消えます。Dropboxに入った分は残ります。' : 'まだDropboxに入っていません。消すと元にもどせません。')) return; stopPlay(); recs = recs.filter(x => x !== r); await delParts(r.id); await tx('recs', 'readwrite', s => s.delete(r.id)).catch(() => {}); back(); toast('消しました'); },
  pickList(b) { shop.sel = b.dataset.id; saveShop(); paintShop(); },
  newList() { const l = newList(); shop.lists.push(l); shop.sel = l.id; saveShop(); paintShop(); $('#shC').focus(); },
  addItem() { const i = $('#shI'), xs = splitItems(i.value); if (!xs.length) return i.focus(); addItems(xs); i.value = ''; i.focus(); },
  usual: b => addItems([b.dataset.n]), delItem(b) { curList().items.splice(+b.dataset.k, 1); saveShop(); paintItems(); }, mic,
  shareShop() { const l = curList(); l.items.length ? shareText(shopText(l)) : toast('品物がまだありません'); },
  async doneShop() {
    const l = curList(); if (!l.items.length) return toast('品物がまだありません'); const n = l.items.filter(i => !i.done).length;
    if (n && await sheet(`<h2>${n}品がまだです</h2><p class="p">${l.items.filter(i => !i.done).map(i => esc(i.n)).join('、')}</p><div class="row"><button class="btn" type="button" data-v="">買い物にもどる</button><button class="btn main" type="button" data-v="ok">買えなかったことにする</button></div>`) !== 'ok') return;
    shop.hist.unshift({ id: 'H' + Date.now(), client: l.client, items: l.items, dep: +l.dep || 0, spent: +l.spent || 0, memo: l.memo, at: Date.now() }); shop.hist.length = Math.min(300, shop.hist.length);
    shop.lists = shop.lists.filter(x => x !== l); if (!shop.lists.length) shop.lists.push(newList(l.client)); shop.sel = shop.lists[0].id; saveShop(); paintShop(); scrollTo(0, 0); toast('買い物を記録しました'); pushShop();
  },
  again(b) { const h = shop.hist.find(x => x.id === b.dataset.id); let l = curList(); if (l.items.length) { l = newList(); shop.lists.push(l); shop.sel = l.id; } l.client = h.client; l.items = h.items.map(i => ({ n: i.n, done: false })); saveShop(); paintShop(); scrollTo(0, 0); },
  sharePast: b => shareText(shopText(shop.hist.find(x => x.id === b.dataset.id))),
  async delPast(b) { const h = shop.hist.find(x => x.id === b.dataset.id); if (await confirmDel('この買い物を消しますか', 'この端末の記録から消えます。')) { shop.hist = shop.hist.filter(x => x !== h); saveShop(); paintPast(); } },
  fc(b) { fCat = b.dataset.t; paintPerk(true); }, addPerk: () => editPerk(), editPerk: b => editPerk(b.dataset.id), usePerk: b => openPass(b.dataset.id), closePass,
  async usedPerk() { const p = perks.find(x => x.id === passId); closePass(); if (!p) return toast('見本なので、記録はしません'); if (has('perks')) { try { perks = (await api('perkUse', { id: p.id, by: cfg.me })).perks; } catch { return toast('つながらず、回数は記録できませんでした'); } } else (p.uses ||= []).push({ at: Date.now(), by: cfg.me }); savePerks(); paintPerk(true); toast('使った記録を残しました'); },
  unlock, unlockPass, toRec: () => { history.replaceState({ p: 'rec' }, ''); show('rec'); },
  connect: () => connect(), about, invite, editOdai, enroll: b => enroll(b.dataset.n || ''),
  async delVoice(b) { const n = b.dataset.n; if (!await confirmDel('「' + n + '」さんの声を外しますか', 'これからの録音に、名前がつかなくなります。', '外す')) return; if (isDemo()) voices = voices.filter(v => v.name !== n); else try { voices = (await api('deleteVoice', { name: n })).voices; } catch (e) { return toast('外せませんでした。' + e.message); } LS.set('o2_voices', voices); paintVoices(); }
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act],[data-tab],[data-go]'); if (!b || b.disabled) return;
  if (b.dataset.tab) return go(b.dataset.tab); if (b.dataset.go) return go(b.dataset.go);
  ACT[b.dataset.act]?.(b);
});

/* ===== 画面を離れた・もどった ===== */
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hidAt = Date.now(); try { R?.seg.mr.state === 'recording' && R.seg.mr.requestData(); } catch { /* 次の区切りで書き込まれる */ } if (cfg.lock && opened && PROTECT.includes(page)) { opened = false; cover(); opened = true; } return; }
  if (hidAt && Date.now() - hidAt > 60e3) opened = false; cover();
  if (R) { keepAwake(); R.meter.wake(); if (R.seg.mr.state === 'inactive' || R.stream.getAudioTracks()[0].readyState === 'ended') stopRec('ほかのアプリに切り替えたときに録音が止まりました。そこまでを保存しています'); }
  recs.forEach(r => { if (r.status === 'running') r.look = Math.min(r.look || 0, Date.now() + 500); if (r.status === 'queue') r.next = 0; }); kick(); lookLater();
});
addEventListener('online', () => { recs.forEach(r => { if (r.status === 'queue') r.next = 0; }); kick(); hello().then(pushShop); paintAll(); });
addEventListener('offline', () => paintAll());
document.addEventListener('pointerdown', () => R?.meter.wake(), { passive: true });

/* ===== はじまり ===== */
async function boot() {
  const auto = new URLSearchParams(location.search).has('rec') || cfg.auto, inv = /^#s=([\w-]{20,})$/.exec(location.hash);
  history.replaceState({ p: 'rec' }, '', location.pathname); show('rec');
  if (auto && !inv) startRec(); // 保存や通信の準備を待たずに、まず録音を始める
  try { const xs = await tx('recs', 'readonly', s => s.getAll()); const now = new Set(recs.map(r => r.id)); recs.push(...xs.filter(r => !now.has(r.id))); } catch { toast('この端末に保存できない設定です。プライベートブラウズを切って開いてください', 7000); }
  recs.sort((a, b) => b.created - a.created);
  recs.forEach(r => { if (r.status === 'sending') { r.status = 'queue'; r.next = 0; } if (r.demo && r.status === 'running') r.status = 'queue'; });
  await importOld(); paintAll(); rescue(); setTimeout(rescue, 15e3); kick(); lookLater();
  hello().then(() => { pushShop(); tidy(); if (has('perks')) pullPerks(); });
  navigator.storage?.persist?.().catch(() => {});
  if (inv) { const url = 'https://script.google.com/macros/s/' + inv[1] + '/exec'; if (cfg.url === url) toast('もうつながっています'); else if (isDemo() || await confirmDel('つなぎ先を変えますか', 'いまのつなぎ先とは別の、招待リンクが開かれました。', '変える')) connect(url); }
  if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === 'localhost') {
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').catch(() => {});
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !R) toast('アプリが新しくなりました。次に開いたときから切り替わります', 5000); });
  }
}
boot();
})();
