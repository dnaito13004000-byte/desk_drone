// 姿勢ミエル：3D姿勢マップ（マネキン＋負担ヒートマップ）
// 型ごとの基本姿勢に、実際に測った角度を上乗せして表示する。
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const D = Math.PI / 180;
const COL = { base: 0xe8e2dc, lv: [0x22b573, 0xf5a623, 0xef6060], ghost: 0x00a6b4 };

/* ---------- 型ごとの基本姿勢（測っていない部分を補う） ---------- */
// 単位：角度は度、移動はm
const PRESETS = {
  'バランス良好型': {},
  '猫背・ストレートネック型': { thor: 10, round: 1, neck: 6 },
  'ストレートネック型': { neck: 8, round: .5 },
  '猫背型': { thor: 10, round: 1 },
  '反り腰型': { pAnt: 12, lumb: -12 },
  'スウェイバック型': { pShift: .05, pAnt: -6, thor: 6, chestBack: -8 },
  '後傾型': { chestBack: -6 },
};

/* ---------- 測定値から姿勢パラメータへ ---------- */
function poseFrom(ms, type, k) {
  const g = id => ms.find(m => m.id === id);
  const sgn = (m, pos, neg) => !m ? 0 : m.dir.includes(pos) ? 1 : m.dir.includes(neg) ? -1 : 0;
  const pr = PRESETS[type] || {};
  const p = { thor: 0, round: 0, neck: 0, pAnt: 0, lumb: 0, pShift: 0, chestBack: 0, ...pr };
  // 正面（左＝お客様の左＝画面の+x側）
  const head = g('head'), sh = g('shoulder'), pel = g('pelvis'), cen = g('center'), kn = g('knee');
  const hf = g('cva'), tr = g('trunk'), ps = g('pelvisS'), ks = g('kneeS');
  p.headTilt = head ? -sgn(head, '左', '右') * head.val : 0;
  p.shTilt = sh ? -sgn(sh, '左肩', '右肩') * sh.val : 0;
  p.pelTilt = pel ? -sgn(pel, '左側', '右側') * pel.val : 0;
  p.lean = cen ? -sgn(cen, '左', '右') * Math.min(cen.val * 2.2, 10) : 0;
  p.knee = kn && kn.lv ? (kn.dir.includes('O脚') ? 1 : kn.dir.includes('X脚') ? -1 : 0) * Math.min(kn.val * 1.4, 10) : 0;
  // 側面（前＝+z）
  p.neck += hf ? Math.max(0, 54 - hf.val) * .9 : 0;
  p.thor += tr ? sgn(tr, '前', '後ろ') * tr.val : 0;
  if (ps) p.pShift += sgn(ps, '前に出', '後ろ') * Math.min(ps.val, 12) * .006;
  p.kneeHyper = ks ? (ks.dir.includes('反') ? 1 : ks.dir.includes('曲が') ? -1 : 0) * ks.val : 0;
  for (const key in p) p[key] *= k;
  return p;
}

/* ---------- 部位と測定項目の対応（ヒートマップ） ---------- */
const REGIONS = {
  neck:   { name: '首',   ids: ['head', 'cva'], text: '頭の位置が首まわりの負担に関係しやすい部位です。' },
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
function makeBody(ghost) {
  const mats = [];
  const mat = region => {
    const m = ghost
      ? new THREE.MeshBasicMaterial({ color: COL.ghost, transparent: true, opacity: .14, depthWrite: false })
      : new THREE.MeshStandardMaterial({ color: COL.base, roughness: .62, metalness: 0, emissive: 0x000000 });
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
  b.pelvis.position.set(0, .95, p.pShift || 0);
  b.pelvis.rotation.set((p.pAnt || 0) * D, 0, (p.pelTilt || 0) * D);
  b.lspine.rotation.set((p.lumb || 0) * D, 0, (p.lean || 0) * D - (p.pelTilt || 0) * D * .6);
  b.chest.rotation.set(((p.thor || 0) + (p.chestBack || 0) - (p.pAnt || 0) * .3) * D, 0, (p.shTilt || 0) * D - (p.lean || 0) * D * .5);
  b.neck.rotation.set((p.neck || 0) * 1.3 * D, 0, 0);
  b.head.rotation.set(-(p.neck || 0) * .9 * D, 0, (p.headTilt || 0) * D - (p.shTilt || 0) * D * .4);
  for (const s of [1, -1]) {
    const a = b.arms[s], r = p.round || 0;
    a.shG.position.set(s * (.19 - r * .02), .225, r * .045);
    a.ua.rotation.set(r * 8 * D, 0, s * (6 + r * 4) * D);
    a.el.rotation.set(-12 * D, 0, 0);
    const L = b.legs[s], kq = (p.knee || 0) * D, kh = (p.kneeHyper || 0) * D;
    L.th.rotation.set(kh - (p.pAnt || 0) * D, 0, s * kq - (p.pelTilt || 0) * D);
    L.kn.rotation.set(-2 * kh, 0, -s * 2 * kq);
  }
  b.root.updateMatrixWorld(true);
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

  const tex = glowTexture(), glows = {};
  const anchors = { neck: () => body.neck, shoulder: () => body.chest, back: () => body.chest, lowback: () => body.lspine, pelvis: () => body.pelvis, knee: () => body.legs[1].kn };
  const offs = { neck: [0, .06, 0], shoulder: [0, .24, .0], back: [0, .12, -.1], lowback: [0, .1, -.08], pelvis: [0, 0, 0], knee: [0, 0, 0] };
  for (const r of Object.keys(REGIONS)) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: 0xffffff, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, opacity: 0 }));
    s.renderOrder = 5; scene.add(s); glows[r] = s;
    if (r === 'knee') { const s2 = s.clone(); s2.material = s.material; scene.add(s2); glows.knee2 = s2; }
  }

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
  function placeGlows(t) {
    for (const r of Object.keys(REGIONS)) {
      const g = glows[r], L = state.lv[r] || { lv: 0 };
      anchors[r]().localToWorld(v.set(...offs[r])); g.position.copy(v);
      const base = [0, .55, .9][L.lv], puls = reduce ? 1 : 1 + Math.sin(t / 380 + r.length) * .12 * L.lv;
      const sz = (r === 'knee' ? .22 : r === 'neck' ? .26 : .36) * (L.lv ? 1.25 : 1) * puls;
      g.scale.set(sz, sz, 1); g.material.color.setHex(COL.lv[L.lv]); g.material.opacity = L.lv ? base : 0;
      if (r === 'knee') { body.legs[-1].kn.localToWorld(v.set(0, 0, 0)); glows.knee2.position.copy(v); glows.knee2.scale.copy(g.scale); }
    }
  }
  function paint() {
    for (const me of body.meshes) {
      const r = me.userData.region, L = state.lv[r];
      const m = me.material;
      if (L && L.lv) { m.color.setHex(COL.lv[L.lv]).lerp(new THREE.Color(COL.base), .35); m.emissive.setHex(COL.lv[L.lv]); m.emissiveIntensity = state.sel === r ? .55 : .22; }
      else if (L) { m.color.setHex(COL.lv[0]).lerp(new THREE.Color(COL.base), .65); m.emissive.setHex(0); }
      else { m.color.setHex(COL.base); m.emissive.setHex(0); }
    }
  }
  function set(ms, type, k) {
    state.ms = ms; state.type = type; state.k = k ?? state.k;
    state.lv = regionLevels(ms);
    applyPose(body, poseFrom(ms, type, 1.6 * state.k));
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
    const hit = ray.intersectObjects(body.meshes)[0];
    const r = hit && REGIONS[hit.object.userData.region] ? hit.object.userData.region : null;
    state.sel = r; paint();
    opts.onSelect && opts.onSelect(r ? { key: r, ...REGIONS[r], ...state.lv[r] } : null);
  });
  function resize() {
    const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize); ro.observe(el); resize();
  let raf, alive = true;
  (function loop(t) { if (!alive) return; if (el.offsetParent !== null) { ctl.update(); placeGlows(t || 0); renderer.render(scene, cam); } raf = requestAnimationFrame(loop); })();
  const views = { front: [0, 1.2, 3.9], side: [3.9, 1.2, 0], back: [0, 1.2, -3.9], angle: [1.95, 1.3, 3.2] };
  return {
    set,
    view(name) { const p = views[name] || views.angle; cam.position.set(...p); ctl.target.set(0, .92, 0); ctl.update(); },
    ghost(on) { ghost.root.visible = on; diff.visible = dots.visible = on; },
    align(key) { state.anchor = key; align(); },
    select(r) { state.sel = r; paint(); },
    snapshot() { renderer.render(scene, cam); return renderer.domElement.toDataURL('image/png'); },
    regions: () => Object.entries(state.lv).map(([k, x]) => ({ key: k, name: REGIONS[k].name, text: REGIONS[k].text, ...x })),
    dispose() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); },
  };
}
