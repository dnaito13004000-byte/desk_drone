// 姿勢ミエル：3D姿勢マップ（マネキン＋負担ヒートマップ）
// 型ごとの基本姿勢に、実際に測った角度を上乗せして表示する。
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const D = Math.PI / 180;
const COL = { base: 0x9b8de0, tight: 0xee4d6c, weak: 0xf5b83d, idealWalk: 0xf2b84b, lv: [0x22b573, 0xf5a623, 0xef6060], ghost: 0x00a6b4 };

/* ---------- 型ごとの基本姿勢（測っていない部分を補う） ---------- */
// 単位：角度は度、移動はm
const PRESETS = {
  'バランス良好型': {},
  // 写真で測っていない部分（肩の巻き込み・背中の丸み・骨盤の前後の傾き）だけを補う
  '猫背・ストレートネック型': { round: 1, kyph: 6 },
  'ストレートネック型': { round: .5 },
  '猫背型': { round: 1, kyph: 8 },
  '反り腰型': { pAnt: 8, lumb: -8 },
  'スウェイバック型': { pAnt: -4, lumb: 3 },
  '後傾型': {},
};

/* ---------- 測定値から姿勢パラメータへ ---------- */
function poseFrom(ms, type, k) {
  const g = id => ms.find(m => m.id === id);
  const sgn = (m, pos, neg) => !m ? 0 : m.dir.includes(pos) ? 1 : m.dir.includes(neg) ? -1 : 0;
  const pr = PRESETS[type] || {};
  const p = { thor: 0, round: 0, hn: 0, legT: 0, pAnt: 0, lumb: 0, kyph: 0, ...pr };
  // 正面（左＝お客様の左＝画面の+x側）
  const head = g('head'), sh = g('shoulder'), pel = g('pelvis'), cen = g('center'), kn = g('knee');
  const hf = g('cva'), hfw = g('headFwd'), tr = g('trunk'), ps = g('pelvisS'), ks = g('kneeS');
  p.headTilt = head ? -sgn(head, '左', '右') * head.val : 0;
  p.shTilt = sh ? -sgn(sh, '左肩', '右肩') * sh.val : 0;
  p.pelTilt = pel ? -sgn(pel, '左側', '右側') * pel.val : 0;
  p.lean = cen ? -sgn(cen, '左', '右') * Math.min(cen.val * 2.2, 10) : 0;
  p.knee = kn && kn.lv ? (kn.dir.includes('O脚') ? 1 : kn.dir.includes('X脚') ? -1 : 0) * Math.min(kn.val * 1.4, 10) : 0;
  // 側面（前＝+z）
  // それぞれ「床に対する角度」として測った値（関節ごとに逆向きでも再現できる）
  p.thor += tr ? sgn(tr, '前', '後ろ') * tr.val : 0;          // 胴：腰→肩の線の傾き
  p.hn += hf ? (90 - hf.val) - 40 : hfw ? hfw.val : 0;          // 首：肩（首の付け根）→耳の線の傾き
  p.legT += ps ? sgn(ps, '前に出', '後ろ') * ps.val : 0;        // 脚：くるぶし→腰の線の傾き
  p.kneeHyper = ks ? (ks.dir.includes('反') ? 1 : ks.dir.includes('曲が') ? -1 : 0) * ks.val : 0;
  for (const key in p) p[key] *= k;
  // 見た目が破綻しないように上限をかける
  const lim = { hn: 40, legT: 15, thor: 28, pAnt: 18, lumb: 18, kyph: 15, headTilt: 15, shTilt: 12, pelTilt: 10, lean: 12, knee: 12, kneeHyper: 12, round: 1.5 };
  for (const key in lim) if (p[key] != null) p[key] = Math.max(-lim[key], Math.min(lim[key], p[key]));
  return p;
}

/* ---------- 部位と測定項目の対応（ヒートマップ） ---------- */
const REGIONS = {
  neck:   { name: '首',   ids: ['head', 'cva', 'headFwd'], text: '頭の位置が首まわりの負担に関係しやすい部位です。' },
  shoulder:{ name: '肩',  ids: ['shoulder', 'trunk:前'], text: '肩の高さの差や背中の丸まりで負担が偏りやすい部位です。' },
  back:   { name: '背中', ids: ['trunk'], text: '上半身の傾きで負担がかかりやすい部位です。' },
  lowback:{ name: '腰',   ids: ['pelvisS', 'trunk:後ろ'], text: '骨盤の前後の位置で負担が集まりやすい部位です。' },
  pelvis: { name: '骨盤', ids: ['pelvis', 'center'], text: '骨盤の左右差や重心のズレが表れやすい部位です。' },
  knee:   { name: '膝',   ids: ['knee', 'kneeS'], text: '脚のラインや膝の反りで負担が偏りやすい部位です。' },
};
function regionLevels(ms) {
  const out = {};
  for (const [r, def] of Object.entries(REGIONS)) {
    let lv = 0; const hits = [];
    def.ids.forEach(s => {
      const [id, cond] = s.split(':'); const m = ms.find(x => x.id === id);
      if (!m || (cond && !m.dir.includes(cond))) return;
      if (m.lv > lv) lv = m.lv; if (m.lv) hits.push(m);
    });
    out[r] = { lv, hits };
  }
  return out;
}

/* ---------- マネキン（人の体の形に近づけたもの） ---------- */
// 断面の半径の並び [半径, 高さ] を回転させて、なめらかな胴や手足を作る
function lathe(pts, sx = 1, sz = 1, seg = 28) {
  const sorted = [...pts].sort((a, b) => a[1] - b[1]);
  const curve = new THREE.SplineCurve(sorted.map(([r, y]) => new THREE.Vector2(r, y)));
  const prof = curve.getPoints(Math.max(16, sorted.length * 6));
  const lo = prof[0], hi = prof[prof.length - 1];
  prof.unshift(new THREE.Vector2(0.0001, lo.y - lo.x * .35));
  prof.push(new THREE.Vector2(0.0001, hi.y + hi.x * .35));
  const g = new THREE.LatheGeometry(prof, seg);
  g.scale(sx, 1, sz); g.computeVertexNormals(); return g;
}
function makeBody(ghost, color) {
  const mats = [];
  const mat = region => {
    const m = ghost
      ? new THREE.MeshBasicMaterial({ color: COL.ghost, transparent: true, opacity: .14, depthWrite: false })
      : new THREE.MeshStandardMaterial({ color: color ?? COL.base, roughness: .72, metalness: 0, emissive: 0x000000 });
    m.userData.region = region; mats.push(m); return m;
  };
  const meshes = [];
  const add = (parent, geo, region, pos, scale, rot) => {
    const me = new THREE.Mesh(geo, mat(region));
    if (pos) me.position.set(...pos); if (scale) me.scale.set(...scale); if (rot) me.rotation.set(...rot);
    me.userData.region = region; parent.add(me); meshes.push(me); return me;
  };
  const sph = (r, w = 24, h = 18) => new THREE.SphereGeometry(r, w, h);
  const G = (parent, pos) => { const g = new THREE.Group(); if (pos) g.position.set(...pos); parent.add(g); return g; };

  const root = new THREE.Group();
  // 骨盤・お尻
  const pelvis = G(root, [0, .95, 0]);
  add(pelvis, lathe([[.135, -.11], [.165, -.06], [.172, 0], [.158, .05], [.14, .09]], 1, .7), 'pelvis');
  for (const s of [1, -1]) add(pelvis, sph(.085), 'pelvis', [s * .068, -.045, -.05], [1, 1, .85]);
  // お腹・腰
  const lspine = G(pelvis, [0, .05, 0]);
  add(lspine, lathe([[.142, 0], [.132, .07], [.128, .13], [.142, .21]], 1, .66), 'lowback');
  // 胸・背中
  const chest = G(lspine, [0, .2, 0]);
  add(chest, lathe([[.142, 0], [.158, .07], [.172, .14], [.178, .2], [.165, .25], [.11, .29], [.06, .31]], 1, .62), 'back');
  // 肩の山（僧帽筋のあたり）
  add(chest, new THREE.CapsuleGeometry(.05, .2, 6, 16), 'shoulder', [0, .262, -.01], [1, .55, .8], [0, 0, Math.PI / 2]);
  // 首
  const neck = G(chest, [0, .29, 0]);
  add(neck, lathe([[.052, -.03], [.047, .03], [.046, .07], [.05, .1]], 1, .95), 'neck');
  // 頭（頭・あご・鼻・耳）
  const head = G(neck, [0, .1, 0]);
  add(head, sph(.098, 32, 24), 'neck', [0, .105, -.008], [.88, 1.04, 1]);
  add(head, sph(.066, 28, 20), 'neck', [0, .055, .022], [.9, .85, .9]);
  add(head, sph(.018, 12, 10), 'neck', [0, .09, .088], [.7, 1, .9]);
  for (const s of [1, -1]) add(head, sph(.022, 12, 10), 'neck', [s * .085, .095, -.005], [.45, 1, .8]);
  const arms = {}, legs = {};
  for (const s of [1, -1]) {
    // 腕
    const shG = G(chest, [s * .19, .225, 0]);
    add(shG, sph(.05), 'shoulder', [s * -.004, -.005, 0], [.95, 1.1, 1]);
    const ua = G(shG, [0, 0, 0]);
    add(ua, lathe([[.038, -.29], [.038, -.2], [.045, -.1], [.047, -.02]], 1, .95), 'arm');
    const el = G(ua, [0, -.3, 0]);
    add(el, lathe([[.026, -.25], [.03, -.17], [.04, -.07], [.037, 0]], 1, .9), 'arm');
    add(el, sph(.05), 'arm', [0, -.3, .005], [.52, 1.15, .95]);
    add(el, new THREE.CapsuleGeometry(.012, .035, 4, 8), 'arm', [s * -.012, -.275, .03], null, [.4, 0, s * .4]);
    arms[s] = { shG, ua, el };
    // 脚（太もも・膝・すね・ふくらはぎ・足）
    const hip = G(pelvis, [s * .09, -.05, 0]);
    const th = G(hip);
    add(th, lathe([[.05, -.44], [.058, -.34], [.072, -.2], [.084, -.07], [.083, 0]], 1, 1), 'leg');
    const kn = G(th, [0, -.45, 0]);
    add(kn, sph(.052), 'knee', [0, 0, .008], [1, 1.1, 1]);
    add(kn, lathe([[.032, -.42], [.036, -.33], [.052, -.17], [.056, -.1], [.049, -.02]], 1, 1), 'leg', [0, 0, -.006]);
    const an = G(kn, [0, -.44, 0]);
    add(an, sph(.05, 24, 14), 'leg', [0, -.035, .055], [.85, .52, 2.3]);
    add(an, sph(.036), 'leg', [0, -.03, -.03], [1, .9, 1.1]);
    legs[s] = { th, kn, an };
  }
  return { root, pelvis, lspine, chest, neck, head, arms, legs, meshes, mats };
}

function applyPose(b, p) {
  // 測った角度は「床（垂直線）に対する傾き」。各関節では、下の部位の傾きを差し引いて回す
  const v = k => p[k] || 0;
  const pX = v('pAnt'), T = v('thor'), lumb = v('lumb'), K = v('kyph'), Hn = v('hn'), Lg = v('legT');
  const pZ = v('pelTilt'), tZ = v('lean') - pZ, cZ = v('shTilt') - v('lean');
  b.pelvis.position.set(0, .95, 0);
  b.pelvis.rotation.set(pX * D, 0, pZ * D);
  b.lspine.rotation.set((T + lumb - pX) * D, 0, tZ * D);       // 胴の傾き＝T
  b.chest.rotation.set((K - lumb) * D, 0, cZ * D);             // 背中の丸み
  b.neck.rotation.set((Hn - T - K) * D, 0, 0);                 // 首の傾き＝Hn（胴が後ろでも首は前に出せる）
  b.head.rotation.set(-Hn * D, 0, (v('headTilt') - v('shTilt')) * D); // 目線は水平
  for (const s of [1, -1]) {
    const a = b.arms[s], r = v('round');
    a.shG.position.set(s * (.19 - r * .02), .225, r * .045);
    a.ua.rotation.set((r * 8 - (T + K)) * D, 0, (s * (6 + r * 4) - v('shTilt')) * D); // 腕は真下に垂れる
    a.el.rotation.set(-12 * D, 0, 0);
    const L = b.legs[s], kq = v('knee') * D, kh = v('kneeHyper') * D;
    L.th.rotation.set(kh + (Lg - pX) * D, 0, s * kq - pZ * D);   // 脚の傾き＝Lg（腰が前に出るとき）
    L.kn.rotation.set(-2 * kh, 0, -s * 2 * kq);
  }
  // くるぶしが床の同じ位置にくるよう、体全体の位置を合わせる
  b.root.updateMatrixWorld(true);
  const a1 = b.legs[1].an.getWorldPosition(new THREE.Vector3()), a2 = b.legs[-1].an.getWorldPosition(new THREE.Vector3());
  const m = b.root.worldToLocal(a1.add(a2).multiplyScalar(.5));
  b.pelvis.position.set(-m.x, .95 - (m.y - .01), -m.z);
  b.root.updateMatrixWorld(true);
}

/* ---------- 部位の色パッチ（こりやすい部位／ゆるみやすい部位） ---------- */
// 一般的に知られる姿勢パターン（上位・下位交差症候群の考え方）を元にした目安
const PATCH = {
  neckBack:  { name: '首の後ろ・肩の上', at: b => [[b.chest, [0, .262, -.035], [.15, .05, .055]]] },
  chest:     { name: '胸', at: b => [[b.chest, [.07, .165, .075], [.07, .06, .04]], [b.chest, [-.07, .165, .075], [.07, .06, .04]]] },
  deepNeck:  { name: '首の前', at: b => [[b.neck, [0, .045, .03], [.036, .045, .025]]] },
  upperBack: { name: '背中の上部', at: b => [[b.chest, [0, .14, -.07], [.125, .085, .04]]] },
  abdomen:   { name: 'お腹', at: b => [[b.lspine, [0, .1, .068], [.095, .1, .04]]] },
  lowBack:   { name: '腰', at: b => [[b.lspine, [0, .1, -.068], [.09, .095, .04]]] },
  glutes:    { name: 'お尻', at: b => [[b.pelvis, [.068, -.045, -.1], [.075, .075, .04]], [b.pelvis, [-.068, -.045, -.1], [.075, .075, .04]]] },
  hipFlexor: { name: '足の付け根の前', at: b => [1, -1].map(s => [b.legs[s].th, [0, -.08, .06], [.055, .085, .035]]) },
  hamstring: { name: '太ももの裏', at: b => [1, -1].map(s => [b.legs[s].th, [0, -.24, -.055], [.055, .12, .035]]) },
};
const PATCH_TEXT = {
  tight: '縮こまりやすく、こりや張りを感じやすいと言われる部位です。ストレッチやほぐしで緩めるのがおすすめです。',
  weak: 'ゆるみやすく、支える力が弱くなりやすいと言われる部位です。トレーニングで鍛えるのがおすすめです。',
};
export function patchPlan(ms, type) {
  const g = id => ms.find(m => m.id === id), cva = g('cva'), tr = g('trunk'), ps = g('pelvisS');
  const hfw = g('headFwd'), upper = (cva && cva.lv) || (hfw && hfw.lv) || (tr && tr.lv && tr.dir.includes('前')) || /猫背|ストレートネック/.test(type);
  const lower = (ps && ps.lv && ps.dir.includes('後ろ')) || /反り腰/.test(type);
  const sway = (ps && ps.lv && ps.dir.includes('前に出')) || /スウェイ|後傾/.test(type);
  const tight = new Set(), weak = new Set();
  if (upper) { tight.add('neckBack'); tight.add('chest'); weak.add('deepNeck'); weak.add('upperBack'); }
  if (lower) { tight.add('lowBack'); tight.add('hipFlexor'); weak.add('abdomen'); weak.add('glutes'); }
  if (sway) { tight.add('hamstring'); weak.add('hipFlexor'); weak.add('upperBack'); weak.add('glutes'); }
  tight.forEach(k => weak.delete(k));
  return { tight: [...tight], weak: [...weak] };
}
function makePatches(b) {
  const out = {};
  for (const [k, def] of Object.entries(PATCH)) {
    out[k] = def.at(b).map(([parent, pos, sc]) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), new THREE.MeshStandardMaterial({ color: COL.tight, roughness: .6, transparent: true, opacity: .95, polygonOffset: true, polygonOffsetFactor: -2 }));
      m.position.set(...pos); m.scale.set(...sc); m.visible = false; m.userData.patch = k; parent.add(m); return m;
    });
  }
  return out;
}

/* ---------- 理想の姿勢と重ねる位置（かかと・骨盤・肩） ---------- */
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
function anchorPos(b, key, out) {
  b.root.updateMatrixWorld(true);
  if (key === 'pelvis') return b.pelvis.getWorldPosition(out);
  const [g1, g2] = key === 'shoulder' ? [b.arms[1].shG, b.arms[-1].shG] : [b.legs[1].an, b.legs[-1].an];
  g1.getWorldPosition(_a); g2.getWorldPosition(_b);
  return out.copy(_a).add(_b).multiplyScalar(.5);
}
// 比べる点：頭・首の付け根・肩・骨盤・膝
function keyPoints(b) {
  b.root.updateMatrixWorld(true);
  const p = g => g.getWorldPosition(new THREE.Vector3());
  const mid = (g1, g2) => p(g1).add(p(g2)).multiplyScalar(.5);
  const head = p(b.head); head.y += .1;
  return [head, p(b.neck), mid(b.arms[1].shG, b.arms[-1].shG), p(b.pelvis), mid(b.legs[1].kn, b.legs[-1].kn)];
}

/* ---------- ヒートの光（部位ごとのにじみ） ---------- */
function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ---------- 表示部品 ---------- */
export function create(el, opts = {}) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  el.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, .1, 20);
  cam.position.set(1.95, 1.3, 3.2);
  const ctl = new OrbitControls(cam, renderer.domElement);
  ctl.target.set(0, .92, 0); ctl.enablePan = false; ctl.enableDamping = !reduce; ctl.dampingFactor = .08;
  ctl.minDistance = 2.4; ctl.maxDistance = 6.5; ctl.minPolarAngle = .35; ctl.maxPolarAngle = 1.75;
  scene.add(new THREE.HemisphereLight(0xffffff, 0xc9d3de, 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(2, 3, 2.5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xbfefff, .8); rim.position.set(-2, 2, -2.5); scene.add(rim);
  // 床と重心線
  const floor = new THREE.Mesh(new THREE.CircleGeometry(.75, 48), new THREE.MeshBasicMaterial({ color: 0x16243d, transparent: true, opacity: .06 }));
  floor.rotation.x = -Math.PI / 2; scene.add(floor);
  const plumb = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 1.9, 0)]),
    new THREE.LineDashedMaterial({ color: 0x00a6b4, dashSize: .04, gapSize: .03, transparent: true, opacity: .7 }));
  plumb.computeLineDistances(); scene.add(plumb);

  const body = makeBody(false), ghost = makeBody(true);
  scene.add(body.root); scene.add(ghost.root); applyPose(ghost, {});
  ghost.root.visible = opts.ghost !== false;

  const patches = makePatches(body), patchMeshes = Object.values(patches).flat();
  let plan = { tight: [], weak: [] };

  let state = { ms: [], type: '', k: 1, lv: {}, sel: null, anchor: 'heel' };
  // 理想と実際の対応する点を結ぶ「ずれ線」
  const diffGeo = new THREE.BufferGeometry(); diffGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(5 * 2 * 3), 3));
  const diff = new THREE.LineSegments(diffGeo, new THREE.LineBasicMaterial({ color: 0x007c87, transparent: true, opacity: .9, depthTest: false }));
  diff.renderOrder = 6; scene.add(diff);
  const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(.014, 12, 8), new THREE.MeshBasicMaterial({ color: 0x007c87, depthTest: false }), 10);
  dots.renderOrder = 7; scene.add(dots);
  const mtx = new THREE.Matrix4();
  function align() {
    ghost.root.position.set(0, 0, 0);
    const a = anchorPos(body, state.anchor, new THREE.Vector3()), g = anchorPos(ghost, state.anchor, new THREE.Vector3());
    ghost.root.position.copy(a.sub(g));
    const A = keyPoints(body), B = keyPoints(ghost), arr = diffGeo.attributes.position.array;
    A.forEach((pa, i) => { arr.set([B[i].x, B[i].y, B[i].z, pa.x, pa.y, pa.z], i * 6);
      dots.setMatrixAt(i * 2, mtx.makeTranslation(pa.x, pa.y, pa.z)); dots.setMatrixAt(i * 2 + 1, mtx.makeTranslation(B[i].x, B[i].y, B[i].z)); });
    diffGeo.attributes.position.needsUpdate = true; diffGeo.computeBoundingSphere(); dots.instanceMatrix.needsUpdate = true;
    diff.visible = dots.visible = ghost.root.visible;
  }
  const v = new THREE.Vector3();
  function paint() {
    for (const me of body.meshes) {
      const m = me.material; m.color.setHex(COL.base);
      m.emissive.setHex(state.sel === me.userData.region ? 0xffffff : 0); m.emissiveIntensity = .14;
    }
    for (const [k, list] of Object.entries(patches)) {
      const kind = plan.tight.includes(k) ? 'tight' : plan.weak.includes(k) ? 'weak' : null;
      list.forEach(m => { m.visible = !!kind; if (kind) { m.material.color.setHex(COL[kind]); m.material.emissive.setHex(state.sel === 'p:' + k ? 0xffffff : 0); m.material.emissiveIntensity = .18; } });
    }
  }
  function set(ms, type, k) {
    state.ms = ms; state.type = type; state.k = k ?? state.k;
    state.lv = regionLevels(ms); plan = patchPlan(ms, type);
    applyPose(body, poseFrom(ms, type, state.k));
    paint(); align();
  }
  // タップで部位を選ぶ
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let down = null;
  renderer.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const rc = renderer.domElement.getBoundingClientRect();
    ptr.set((e.clientX - rc.left) / rc.width * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1);
    ray.setFromCamera(ptr, cam);
    const hit = ray.intersectObjects([...patchMeshes.filter(m => m.visible), ...body.meshes])[0];
    const pk = hit && hit.object.userData.patch;
    if (pk) {
      const kind = plan.tight.includes(pk) ? 'tight' : 'weak'; state.sel = 'p:' + pk; paint();
      opts.onSelect && opts.onSelect({ key: 'p:' + pk, name: PATCH[pk].name, kind, text: PATCH_TEXT[kind], lv: null, hits: [] }); return;
    }
    const r = hit && REGIONS[hit.object.userData.region] ? hit.object.userData.region : null;
    state.sel = r; paint();
    opts.onSelect && opts.onSelect(r ? { key: r, ...REGIONS[r], ...state.lv[r] } : null);
  });
  function resize() {
    const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize); ro.observe(el); resize();
  let raf, alive = true, seen = true;
  const io = new IntersectionObserver(es => { seen = es[0].isIntersecting; }); io.observe(el);
  (function loop(t) { if (!alive) return; if (seen && el.offsetParent !== null) { ctl.update(); renderer.render(scene, cam); } raf = requestAnimationFrame(loop); })();
  const views = { front: [0, 1.2, 3.9], side: [-3.9, 1.2, 0], back: [0, 1.2, -3.9], angle: [1.95, 1.3, 3.2] };
  return {
    set,
    view(name) { const p = views[name] || views.angle; cam.position.set(...p); ctl.target.set(0, .92, 0); ctl.update(); },
    ghost(on) { ghost.root.visible = on; diff.visible = dots.visible = on; },
    align(key) { state.anchor = key; align(); },
    select(r) { state.sel = r; paint(); },
    snapshot() { renderer.render(scene, cam); return renderer.domElement.toDataURL('image/png'); },
    // 傾きが強まった場合のイメージ（横から）を画像にする
    futureShot(k = 2) {
      const keep = { k: state.k, g: ghost.root.visible, p: cam.position.clone(), t: ctl.target.clone() };
      applyPose(body, poseFrom(state.ms, state.type, k)); ghost.root.visible = diff.visible = dots.visible = false;
      cam.position.set(-4.6, 1.05, 1.1); ctl.target.set(0, .88, 0); cam.lookAt(ctl.target); renderer.render(scene, cam);
      const url = renderer.domElement.toDataURL('image/png');
      applyPose(body, poseFrom(state.ms, state.type, keep.k)); ghost.root.visible = keep.g; align();
      cam.position.copy(keep.p); ctl.target.copy(keep.t); ctl.update(); return url;
    },
    plan: () => ({ tight: plan.tight.map(k => ({ key: k, name: PATCH[k].name })), weak: plan.weak.map(k => ({ key: k, name: PATCH[k].name })) }),
    selectPatch(k) { state.sel = 'p:' + k; paint(); },
    regions: () => Object.entries(state.lv).map(([k, x]) => ({ key: k, name: REGIONS[k].name, text: REGIONS[k].text, ...x })),
    dispose() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); renderer.dispose(); },
  };
}

/* ---------- 歩き方（今の姿勢のまま／理想の姿勢）のアニメーション ---------- */
function walkPose(b, ph) {
  for (const s of [1, -1]) {
    const q = ph + (s === 1 ? 0 : Math.PI), L = b.legs[s], A = b.arms[s];
    L.th.rotation.x += -.42 * Math.sin(q);
    L.kn.rotation.x += .8 * Math.pow(Math.max(0, Math.cos(q - .5)), 1.6);
    A.ua.rotation.x += .38 * Math.sin(q);
  }
  b.pelvis.position.y += .012 * Math.cos(2 * ph);
  b.chest.rotation.y += .07 * Math.sin(ph);
  b.pelvis.rotation.y -= .05 * Math.sin(ph);
  b.root.updateMatrixWorld(true);
}
export function createWalk(el) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.outputColorSpace = THREE.SRGBColorSpace;
  el.appendChild(renderer.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 20);
  cam.position.set(-4.2, 1.2, 0); cam.lookAt(0, .9, 0);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xc9d3de, 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(3, 3, 1.5); scene.add(key);
  const cur = makeBody(false), ideal = makeBody(false, COL.idealWalk);
  cur.root.position.z = -.6; ideal.root.position.z = .6; scene.add(cur.root, ideal.root);
  for (const z of [.6, -.6]) { const f = new THREE.Mesh(new THREE.CircleGeometry(.42, 40), new THREE.MeshBasicMaterial({ color: 0x16243d, transparent: true, opacity: .06 })); f.rotation.x = -Math.PI / 2; f.position.z = z; scene.add(f); }
  let pose = {}, playing = !reduce, ph = 0, last = 0, seen = true, alive = true, raf;
  const io = new IntersectionObserver(es => { seen = es[0].isIntersecting; }); io.observe(el);
  function resize() { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  const ro = new ResizeObserver(resize); ro.observe(el); resize();
  function frame() { applyPose(cur, pose); applyPose(ideal, {}); walkPose(cur, ph); walkPose(ideal, ph); renderer.render(scene, cam); }
  (function loop(t) { if (!alive) return; const dt = Math.min(.05, ((t || 0) - last) / 1000); last = t || 0;
    if (seen && el.offsetParent !== null) { if (playing) ph += dt * 2 * Math.PI * .85; frame(); } raf = requestAnimationFrame(loop); })();
  return {
    set(ms, type) { pose = poseFrom(ms, type, 1); frame(); },
    play(on) { playing = on; },
    get playing() { return playing; },
    dispose() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); renderer.dispose(); },
  };
}
