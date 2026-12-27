// アンケート：質問の初期値、回答の暗号化と復号、集計
const enc = new TextEncoder(), dec = new TextDecoder();
const un = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const to = b => btoa(String.fromCharCode(...new Uint8Array(b)));

export const TYPES = { one: '1つ選ぶ', multi: 'いくつでも選ぶ', text: '自由に書く' };
export const defaults = () => [
  { id: 'd1', type: 'one', text: '今日の研修はいかがでしたか？', choices: ['とても良かった', '良かった', 'ふつう', 'あまり良くなかった', '良くなかった'] },
  { id: 'd2', type: 'one', text: 'パワハラにあたるかどうかの判断基準は、理解できましたか？', choices: ['よく理解できた', 'だいたい理解できた', 'あまり理解できなかった', '理解できなかった'] },
  { id: 'd3', type: 'one', text: '今日の内容を、職場で活かせそうですか？', choices: ['すぐに活かせそう', '少しずつ活かせそう', 'あまり活かせそうにない', '活かせそうにない'] },
  { id: 'd4', type: 'text', text: '印象に残ったことや、明日から変えたいことはありますか？' },
  { id: 'd5', type: 'text', text: 'もっと知りたいこと、講師に聞きたいことはありますか？' }
];
// 空の質問と空の選択肢を除いて、参加者に出せる形にする
export const usable = qs => (qs || []).map(q => {
  const o = { id: q.id, type: q.type, text: (q.text || '').trim() };
  if (q.type !== 'text') o.choices = [...new Set((q.choices || []).map(c => c.trim()).filter(Boolean))];
  return o;
}).filter(q => q.text && (q.type === 'text' || q.choices.length > 1));

export async function seal(pub, obj) {
  const rsa = await crypto.subtle.importKey('spki', un(pub), { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['encrypt']);
  const raw = crypto.getRandomValues(new Uint8Array(32)), iv = crypto.getRandomValues(new Uint8Array(12));
  const k = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt']);
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, enc.encode(JSON.stringify(obj)));
  return { k: to(await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, rsa, raw)), iv: to(iv), ct: to(ct) };
}
export async function openKeys(pass) {
  const j = await (await fetch('data/survey.json', { cache: 'no-store' })).json();
  const km = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
  const k = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: un(j.salt), iterations: j.iter, hash: 'SHA-256' }, km, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const pk = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un(j.iv) }, k, un(j.ct));
  return { pub: j.pub, priv: await crypto.subtle.importKey('pkcs8', pk, { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['decrypt']) };
}
export async function unseal(priv, r) {
  const raw = await crypto.subtle.decrypt({ name: 'RSA-OAEP' }, priv, un(r.k));
  const k = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
  return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un(r.iv) }, k, un(r.ct))));
}

const list = v => v == null ? [] : Array.isArray(v) ? v : [v];
export function tallySurvey(qs, answers) {
  return qs.map(q => {
    const vals = answers.map(a => a[q.id]).filter(v => list(v).some(x => String(x).trim()));
    if (q.type === 'text') return { q, n: vals.length, texts: vals.map(String) };
    return { q, n: vals.length, counts: q.choices.map(c => vals.filter(v => list(v).includes(c)).length) };
  });
}
export function toCsv(qs, answers) {
  const cell = v => { let s = list(v).join('、'); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
  return '\uFEFF' + [['番号', ...qs.map(q => q.text)], ...answers.map((a, i) => [String(i + 1), ...qs.map(q => a[q.id])])].map(r => r.map(cell).join(',')).join('\r\n');
}
export function toText(qs, answers) {
  return `研修アンケートの結果（回答 ${answers.length}人）\n\n` + tallySurvey(qs, answers).map((r, i) => `Q${i + 1}. ${r.q.text}\n` + (r.texts
    ? (r.texts.length ? r.texts.map(t => '・' + t.replace(/\s*\n\s*/g, ' ')).join('\n') : '（記入なし）')
    : r.q.choices.map((c, j) => `・${c}：${r.counts[j]}人`).join('\n'))).join('\n\n');
}
