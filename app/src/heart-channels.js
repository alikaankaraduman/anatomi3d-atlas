// Kalp modunun "Kanallar" sekmesi: kalp kası hücresinin elektrofizyolojisi. Üç görünüm:
//  - Potenzial: aksiyon potansiyeli (çalışma miyokardı ya da sinüs düğümü) zamanla ilerler; eğrinin altında hangi akımın
//    ne zaman aktığı, 3B sahnede o anda açık kanallar ve içlerinden geçen iyonlar.
//  - Kopplung: uyarılma-kasılma eşleşmesi (L-tipi Ca²⁺ kanalı → RyR2 → troponin → kasılma → SERCA / NCX); eğride potansiyel,
//    hücre içi Ca²⁺ ve kuvvet; sahnede T-tübül, SR ve kısalan sarkomer.
//  - Einflüsse: sempatik / parasempatik etki, antiaritmikler (Vaughan-Williams), elektrolit bozuklukları ve kanalopatiler:
//    seçilen etkinin hedef kanalı işaretlenir, eğri normal eğriyle (kesik çizgi) karşılaştırılır.
// Sahne ŞEMATİKTİR (koddan çizilir, ölçek gerçek değildir); eğriler ders kitabı biçimindedir, ölçüm değildir. Metinler
// data/heart-channels.json'dan gelir (tools/heart-micro-build.mjs); anahtarlar buradaki tablolarla aynıdır.
import * as THREE from 'three';
import { esc } from './text.js';
import { tx } from './uilang.js';
import { hex, centerOf } from './study.js';
import { hiddenMat, std, basic, V, box, sphere, rod, tube, tag, thru, createPicker, meshesOf } from './micro-kit.js';

const URL_DATA = 'data/heart-channels.json';
const ION = { Na: 0xf2b83a, K: 0xa57be8, Ca: 0x43c878, mix: 0x39c2c9, pump: 0x8aa0b8 };
const clamp01 = x => Math.max(0, Math.min(1, x));
const smooth = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
const bump = (t, c, w) => Math.exp(-(((t - c) / w) ** 2));
const inWin = (t, a, b, ramp = 6) => clamp01((t - a) / ramp) * clamp01((b - t) / ramp);

// --- potansiyel eğrileri (ders kitabı biçimi; ms ve mV) ---
const WIN = { myo: 600, sa: 2000 };
const MYO0 = { rest: -90, peak: 30, up: 4, notch: 10, p1: 14, plat: 190, sag: 16, rep: 90, t0: 60, dad: 0, ead: 0, late: 0 };
const SA0 = { mdp: -60, thr: -40, peak: 10, dd: 520, up: 70, rep: 170 };
function myoModel(P) {
  const a = P.t0, b = a + P.up, c1 = b + P.p1, d = c1 + P.plat, e = d + P.rep, yEnd = P.notch - P.sag;
  const v = t => {
    let y;
    if (t < a) y = P.rest;
    else if (t < b) y = P.rest + (P.peak - P.rest) * smooth((t - a) / P.up);
    else if (t < c1) y = P.peak + (P.notch - P.peak) * smooth((t - b) / P.p1);
    else if (t < d) { const u = (t - c1) / P.plat; y = P.notch + 5 * Math.sin(Math.min(1, u / 0.25) * Math.PI / 2) * (1 - u) - P.sag * u ** 1.5; }
    else if (t < e) y = yEnd + (P.rest - yEnd) * smooth((t - d) / P.rep);
    else y = P.rest;
    if (P.ead) y += 13 * bump(t, d + P.rep * 0.3, 22);
    if (P.dad) y += 13 * bump(t, e + 110, 30);
    return y;
  };
  const phases = [{ n: 4, a: 0, b: a }, { n: 0, a, b }, { n: 1, a: b, b: c1 }, { n: 2, a: c1, b: d }, { n: 3, a: d, b: e }, { n: 4, a: e, b: WIN.myo }];
  return { v, phases, P, a, b, c1, d, e, win: WIN.myo };
}
function saModel(P) {
  const cyc = P.dd + P.up + P.rep, x = t => ((t % cyc) + cyc) % cyc;
  const v = t => {
    const u = x(t);
    if (u < P.dd) { const k = u / P.dd; return P.mdp + (P.thr - P.mdp) * (0.82 * k + 0.18 * k ** 3); }
    if (u < P.dd + P.up) return P.thr + (P.peak - P.thr) * smooth((u - P.dd) / P.up);
    return P.peak + (P.mdp - P.peak) * smooth((u - P.dd - P.up) / P.rep);
  };
  const phases = [];
  for (let s = 0; s < WIN.sa; s += cyc) {
    for (const [n, a, b] of [[4, s, s + P.dd], [0, s + P.dd, s + P.dd + P.up], [3, s + P.dd + P.up, s + cyc]]) if (a < WIN.sa) phases.push({ n, a, b: Math.min(b, WIN.sa) });
  }
  return { v, phases, P, cyc, x, win: WIN.sa, rate: Math.round(60000 / cyc) };
}
// hücre içi Ca²⁺ ve kuvvet (0..1), çalışma miyokardı
const caAt = (t, M) => { const s = t - M.a - 8; return s < 0 ? 0 : s < 55 ? smooth(s / 55) : Math.exp(-(s - 55) / 115); };
const forceAt = (t, M) => { const s = (t - M.a - 35) / 440; return s <= 0 || s >= 1 ? 0 : Math.sin(Math.PI * s ** 0.75) ** 2; };

// --- etkiler: eğriyi nasıl değiştirir (cell: gösterilecek hücre), hangi kanal / taşıyıcı hedef (−1 engellenir ya da azalır,
// +1 artar). Yalnız görsel; açıklamalar veride.
const MODS = {
  symp: { cell: 'sa', sa: { dd: 300, up: 55 }, myo: { notch: 16, plat: 165 }, targets: { hcn4: 1, cav12: 1, kvlqt1: 1, serca: 1, beta1: 1 } },
  para: { cell: 'sa', sa: { dd: 860, mdp: -66 }, targets: { girk: 1, hcn4: -1, cav12: -1, m2: 1 } },
  Ia: { cell: 'myo', myo: { up: 9, plat: 235 }, targets: { nav15: -1, herg: -1 } },
  Ib: { cell: 'myo', myo: { up: 5.5, plat: 165 }, targets: { nav15: -1 } },
  Ic: { cell: 'myo', myo: { up: 14 }, targets: { nav15: -1 } },
  II: { cell: 'sa', sa: { dd: 760 }, myo: { notch: 7 }, targets: { beta1: -1, hcn4: -1, cav12: -1 } },
  III: { cell: 'myo', myo: { plat: 280 }, targets: { herg: -1 } },
  IV: { cell: 'sa', sa: { up: 120, dd: 640, peak: 2 }, myo: { notch: 3, plat: 170 }, targets: { cav12: -1 } },
  digitalis: { cell: 'myo', myo: { plat: 160, rest: -86 }, targets: { nak: -1 } },
  ivabradin: { cell: 'sa', sa: { dd: 800 }, targets: { hcn4: -1 } },
  adenosin: { cell: 'sa', sa: { dd: 1300, mdp: -70 }, targets: { girk: 1, cav12: -1 } },
  hyperK: { cell: 'myo', myo: { rest: -76, up: 9, plat: 150, rep: 60 }, targets: { kir2: 1, herg: 1, nav15: -1 } },
  hypoK: { cell: 'myo', myo: { rest: -96, plat: 215, rep: 150 }, targets: { kir2: -1, herg: -1, nak: -1 } },
  hyperCa: { cell: 'myo', myo: { plat: 140 }, targets: {} },   // plato kısalır (QT kısa); kanal işareti yok: akım artmaz, daha çabuk inaktive olur
  lqt1: { cell: 'myo', myo: { plat: 280 }, targets: { kvlqt1: -1 } },
  lqt2: { cell: 'myo', myo: { plat: 280 }, targets: { herg: -1 } },
  lqt3: { cell: 'myo', myo: { plat: 280, late: 1 }, targets: { nav15: 1 } },
  brugada: { cell: 'myo', myo: { up: 8, notch: -8, plat: 160 }, targets: { nav15: -1 } },
  cpvt: { cell: 'myo', myo: { dad: 1 }, targets: { ryr2: 1 } },
  hERGdrugs: { cell: 'myo', myo: { plat: 275, ead: 1 }, targets: { herg: -1 } },
};
const MOD_GROUPS = [['modulation', 'Vegetativum'], ['pharma', 'Antiarrhythmika und Pharmaka'], ['clinic', 'Klinik']];
// uyarılma-kasılma eşleşmesinin adımları: çalışma miyokardının yükseliş anına (M.a) göre ms aralığı ve ilgili parçalar
const ECC = {
  ap: [0, 12, ['nav15']], ltype: [4, 70, ['cav12']], cicr: [10, 85, ['ryr2']], troponin: [40, 150, ['sarco']],
  crossbridge: [85, 330, ['sarco']], serca: [150, 420, ['serca']], ncx: [150, 450, ['ncx', 'pmca']], relax: [330, 520, ['sarco']],
};
// akım çubukları (eğrinin altında): [kanal anahtarı ya da anahtarlar, etiket]
const BARS = {
  myo: [[['nav15'], 'I_Na'], [['kv4'], 'I_to'], [['cav12'], 'I_Ca,L'], [['herg', 'kvlqt1'], 'I_Kr / I_Ks'], [['kir2'], 'I_K1']],
  sa: [[['hcn4'], 'I_f'], [['cav31'], 'I_Ca,T'], [['cav12'], 'I_Ca,L'], [['herg', 'kvlqt1'], 'I_K']],
};
const PH_COL = ['#f2b83a', '#c9a7f5', '#43c878', '#a57be8', '#6f7f93'];
const sub = s => esc(s).replace(/I_([A-Za-z0-9,/]+)/g, 'I<sub>$1</sub>');
// SVG metninde <sub> olmaz (HTML öğesi SVG'yi keser): tspan
const subS = s => esc(s).replace(/I_([A-Za-z0-9,/]+)/g, 'I<tspan dy="2.4" font-size="7.5">$1</tspan><tspan dy="-2.4"> </tspan>');
const LOOP = { myo: 8000, sa: 9000 };          // bir pencerenin ekranda sürdüğü süre (ms)

export function createChannels({ stage, model, state, root, labels, ui, refresh, isOn, reapply, sets, facts }) {
  let D = null, loading = null, ctrl = null, failed = false;
  const c = { view: 'ap', cell: 'myo', t: 0, playing: true, sel: null, mod: null, step: null, last: 0, dirty: true, phase: null, sig: '', want: null };
  let group = null, hide = null, origin = null;
  const PR = {};                                  // parça kaydı: anahtar -> { obj, cell, at, flows, gate, body, mark }
  const flows = [];
  let sarco = null, vmStrip = null, gMyo = null, gSa = null;
  const pick = createPicker(stage);

  function load() {
    if (D) return Promise.resolve(D);
    if (loading) return loading;
    failed = false; ctrl = new AbortController();
    loading = fetch(URL_DATA, { signal: ctrl.signal })
      .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(d => { D = d; facts.push(...(d.quiz || [])); setPart(c.want); c.want = null; return d; })
      .catch(e => {
        loading = null;
        if (e?.name !== 'AbortError') { failed = true; console.warn('kanal verisi yüklenemedi:', e); ui?.notify?.(tx('Kanallar sekmesinin verisi yüklenemedi', 'Could not load the Channels tab data')); }
        throw e;
      });
    return loading;
  }
  function cancel() { if (loading && !D) { ctrl?.abort(); loading = null; } }
  function setPart(k) { if (!k) return; if (!D) { c.want = k; return; } if (['ap', 'ecc', 'mod'].includes(k)) setView(k); }

  // --- veri erişimi ---
  const chanOf = k => D.channels.find(x => x.key === k) || D.transporters.find(x => x.key === k) || null;
  const modOf = k => (k ? D.modulation.find(x => x.key === k) || D.pharma.find(x => x.key === k) || D.clinic.find(x => x.key === k) || null : null);
  const cellNow = () => (c.view === 'ecc' ? 'myo' : c.cell);
  const modNow = () => (c.view === 'mod' && c.mod ? MODS[c.mod] || null : null);
  const params = (cell, mod) => ({ ...(cell === 'myo' ? MYO0 : SA0), ...(mod?.[cell] || {}) });
  let cache = { key: '', M: null, N: null };
  // o anki eğri (M) ve karşılaştırma için normal eğri (N)
  function models() {
    const cell = cellNow(), key = cell + '|' + (c.view === 'mod' ? c.mod || '' : '');
    if (cache.key !== key) {
      const mk = P => (cell === 'myo' ? myoModel(P) : saModel(P));
      cache = { key, M: mk(params(cell, modNow())), N: mk(params(cell, null)) };
    }
    return cache;
  }
  const phaseAt = (M, t) => M.phases.find(p => t >= p.a && t < p.b) || M.phases.at(-1);
  // bir kanalın o andaki açıklığı (0..1); hedeflenen kanal engellenmişse azalır
  function openness(key, t) {
    const { M } = models(), cell = cellNow(), tg = modNow()?.targets?.[key] || 0;
    let o = 0;
    if (cell === 'myo') {
      const P = M.P;
      if (key === 'nav15') o = inWin(t, M.a, M.b + 3, 2) + (P.late ? 0.35 * inWin(t, M.c1, M.d, 10) : 0);
      else if (key === 'kv4') o = inWin(t, M.b, M.c1 + 10, 4);
      else if (key === 'cav12') o = inWin(t, M.a + P.up * 0.5, M.d - 0.12 * P.plat, 14);
      else if (key === 'ryr2') o = inWin(t, M.b + 2, M.b + 75, 8) + (P.dad ? 0.6 * bump(t, M.e + 95, 30) : 0);
      else if (key === 'herg') o = inWin(t, M.c1 + 0.3 * P.plat, M.e - 8, 40);
      else if (key === 'kvlqt1') o = inWin(t, M.c1 + 0.45 * P.plat, M.e - 4, 50);
      else if (key === 'kir2') o = t < M.a ? 1 : clamp01((t - (M.d + 0.5 * P.rep)) / (0.4 * P.rep));
      else if (key === 'ncx') o = 0.25 + 0.75 * inWin(t, M.c1 + 20, M.e + 70, 30);
      else if (key === 'serca') o = 0.15 + 0.85 * inWin(t, M.c1 + 30, M.e + 50, 30);
      else if (key === 'nak') o = 0.6;
      else if (key === 'pmca') o = 0.35;
    } else {
      const P = M.P, u = M.x(t), e0 = P.dd + P.up;
      if (key === 'hcn4') o = inWin(u, 0.04 * P.dd, 0.92 * P.dd, 0.08 * P.dd);
      else if (key === 'cav31') o = inWin(u, 0.62 * P.dd, P.dd + 0.3 * P.up, 0.08 * P.dd);
      else if (key === 'cav12') o = inWin(u, 0.97 * P.dd, e0 + 0.15 * P.rep, 14);
      else if (key === 'herg' || key === 'kvlqt1') o = Math.max(inWin(u, P.dd + 0.6 * P.up, e0 + P.rep, 25), 1 - clamp01(u / (0.14 * P.dd)));
      else if (key === 'girk') o = tg > 0 ? 0.9 : 0;
      else if (key === 'ncx') o = 0.4; else if (key === 'nak') o = 0.6; else if (key === 'pmca') o = 0.35;
    }
    if (tg < 0) o *= 0.22;
    else if (tg > 0 && key !== 'girk' && key !== 'nav15' && key !== 'ryr2') o = Math.min(1, o * 1.25);
    return clamp01(o);
  }

  // --- sahne (ilk kullanımda bir kez) ---
  const MY = 2.2, MT = 0.7;                       // zarın ortası ve kalınlığı
  function build() {
    if (group) return;
    group = new THREE.Group(); group.name = 'channels';
    gMyo = new THREE.Group(); gSa = new THREE.Group(); group.add(gMyo, gSa);
    const memM = std(0x8ea4bb, { opacity: 0.4, emissive: 0.12, side: THREE.DoubleSide });
    group.add(thru(box(13.6, MT, 3.2, memM, 0, MY, 0)));
    // çift katlı zar: ön kenarda iki sıra lipit başı
    { const n = 62, im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.095, 8, 6), std(0xdfe7f0, { emissive: 0.2 }), n * 2), mt = new THREE.Matrix4();
      for (let i = 0; i < n; i++) for (let s = 0; s < 2; s++) { mt.makeTranslation(-6.7 + i * 13.4 / (n - 1), MY + (s ? 0.3 : -0.3), 1.6); im.setMatrixAt(i * 2 + s, mt); }
      im.userData.thru = true; group.add(im); }
    // zarın iç yüzünde potansiyel şeridi: dinlenmede mavi (içerisi negatif), depolarizasyonda kırmızı
    vmStrip = thru(box(13.6, 0.07, 3.2, basic(0x3f7fe0, 0.75), 0, MY - MT / 2 - 0.05, 0)); group.add(vmStrip);

    const dotGeo = new THREE.SphereGeometry(0.085, 10, 8), dotMat = {};
    const dm = col => (dotMat[col] ||= basic(new THREE.Color(col).lerp(new THREE.Color(0xffffff), 0.25).getHex()));
    const addFlow = (key, from, to, col, n = 3, speed = 0.9, parent = group) => {
      const f = { key, from, to, n, speed, dots: [] };
      for (let i = 0; i < n; i++) { const d = new THREE.Mesh(dotGeo, dm(col)); d.userData.thru = true; d.visible = false; parent.add(d); f.dots.push(d); }
      flows.push(f); return f;
    };
    const reg = (key, cell, obj, at, extra = {}) => {
      tag(obj, key);
      const mark = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.055, 8, 28), basic(0xff5a4d)); mark.rotation.x = Math.PI / 2;
      mark.position.copy(extra.markAt || V(obj.position.x, MY + MT / 2 + 0.16, obj.position.z)); mark.visible = false; mark.userData.thru = true;
      if (extra.markRot) mark.rotation.copy(extra.markRot);
      (cell === 'myo' ? gMyo : cell === 'sa' ? gSa : group).add(obj, mark);
      (PR[key] ||= []).push({ obj, cell, at, mark, ...extra });
    };
    // zarı delen kanal: gövde, üstte ağız halkası, kapı (kapalıyken görünür)
    const channel = (col, x, z = 0, r = 0.34) => {
      const g = new THREE.Group(); g.position.set(x, MY, z);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.86, MT + 0.5, 18), std(col, { emissive: 0.15 }));
      const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.72, 0.075, 8, 22), std(0x20252d, { emissive: 0 })); rim.rotation.x = Math.PI / 2; rim.position.y = (MT + 0.5) / 2;
      const gate = sphere(r * 0.6, std(0x20252d, { emissive: 0 }), 0, (MT + 0.5) / 2 + 0.02, 0, 1, 0.5, 1);
      g.add(body, rim, gate); g.userData.body = body; g.userData.gate = gate;
      return g;
    };
    // pompa / değiştirici: iki loblu gövde; ATP harcayanlarda sitozol yanında turuncu ATP küresi
    const pump = (col, x, z = 0, atp = false) => {
      const g = new THREE.Group(); g.position.set(x, MY, z);
      const m = std(col, { emissive: 0.15 });
      const body = sphere(0.42, m, -0.17, 0, 0, 1, 1.5, 1), b2 = sphere(0.42, m, 0.17, 0, 0, 1, 1.5, 1);
      g.add(body, b2); g.userData.body = body; g.userData.body2 = b2;
      if (atp) g.add(sphere(0.16, std(0xff9a3d, { emissive: 0.5 }), 0.42, -0.72, 0.1));
      return g;
    };
    const up = (x, z = 0) => [V(x, MY + 1.5, z), V(x, MY - 1.25, z)];       // dışarıdan içeri
    const down = (x, z = 0) => [V(x, MY - 1.25, z), V(x, MY + 1.5, z)];     // içeriden dışarı
    const surf = (key, cell, col, x, dirIn, ion, n = 3) => {
      const g = channel(col, x); reg(key, cell, g, V(x, MY + MT / 2 + 0.35, 0));
      const [a, b] = dirIn ? up(x) : down(x); addFlow(key, a, b, ION[ion], n, 0.9, cell === 'myo' ? gMyo : cell === 'sa' ? gSa : group);
    };
    // yüzey zarı, soldan sağa: çalışma miyokardı
    surf('nav15', 'myo', ION.Na, -5.9, true, 'Na', 4);
    surf('kv4', 'myo', ION.K, -4.8, false, 'K');
    surf('kir2', 'myo', ION.K, -1.5, false, 'K');
    // sinüs düğümü
    surf('hcn4', 'sa', ION.mix, -5.9, true, 'Na');
    surf('cav31', 'sa', ION.Ca, -4.8, true, 'Ca');
    surf('girk', 'sa', ION.K, -1.5, false, 'K');
    { const g = channel(ION.Ca, 3.6); reg('cav12', 'sa', g, V(3.6, MY + MT / 2 + 0.35, 0)); const [a, b] = up(3.6); addFlow('cav12', a, b, ION.Ca, 4, 0.9, gSa); }
    // ikisinde de
    surf('herg', 'both', ION.K, -3.7, false, 'K');
    surf('kvlqt1', 'both', ION.K, -2.6, false, 'K');
    { const g = pump(ION.pump, -0.3, 0, true); reg('nak', 'both', g, V(-0.3, MY + 0.98, 0));
      const [a, b] = down(-0.5); addFlow('nak', a, b, ION.Na, 3, 0.45); const [a2, b2] = up(-0.1); addFlow('nak', a2, b2, ION.K, 2, 0.45); }
    { const g = pump(0x5fb7c2, 0.9); reg('ncx', 'both', g, V(0.9, MY + 0.98, 0));
      const [a, b] = up(0.7); addFlow('ncx', a, b, ION.Na, 3, 0.6); const [a2, b2] = down(1.1); addFlow('ncx', a2, b2, ION.Ca, 1, 0.6); }
    { const g = pump(ION.pump, 2.1, 0, true); reg('pmca', 'both', g, V(2.1, MY + 0.98, 0)); const [a, b] = down(2.1); addFlow('pmca', a, b, ION.Ca, 1, 0.4); }
    // reseptörler: β1 (Gs) ve M2 (Gi); gövde zarı deler, altında G proteini
    for (const [key, x, col, gcol] of [['beta1', 5.3, 0xe8704a, 0xf2c14e], ['m2', 6.2, 0x4a90e8, 0x9bb7e8]]) {
      const g = new THREE.Group(); g.position.set(x, MY, 0);
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 1.05, 6, 12), std(col, { emissive: 0.2 }));
      g.add(body, sphere(0.2, std(col, { emissive: 0.2 }), 0, 0.85, 0, 1.5, 0.6, 1.5), sphere(0.22, std(gcol, { emissive: 0.3 }), 0.1, -0.95, 0.1));
      g.userData.body = body;
      reg(key, 'both', g, V(x, MY + 1.15, 0), { markAt: V(x, MY + 1.3, 0) });
    }
    // --- yalnız çalışma miyokardı: T-tübül, diyat, SR, sarkomer ---
    const TX = 3.6, tubM = std(0x8ea4bb, { opacity: 0.4, emissive: 0.12, side: THREE.DoubleSide });
    { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 3.3, 22, 1, true), tubM); t.position.set(TX, MY - MT / 2 - 1.65, 0);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.62, 22, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), tubM); cap.position.set(TX, MY - MT / 2 - 3.3, 0);
      const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.07, 8, 26), std(0x56667a, { emissive: 0.05 })); mouth.rotation.x = Math.PI / 2; mouth.position.set(TX, MY + MT / 2, 0);
      gMyo.add(thru(t), thru(cap), thru(mouth)); }
    // L-tipi Ca²⁺ kanalı T-tübül duvarında, SR'ye bakar (diyat)
    { const g = new THREE.Group(); g.position.set(TX + 0.62, 0.15, 0); g.rotation.z = -Math.PI / 2;
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.27, 0.75, 16), std(ION.Ca, { emissive: 0.15 }));
      const gate = sphere(0.19, std(0x20252d, { emissive: 0 }), 0, 0.4, 0, 1, 0.5, 1);
      g.add(body, gate); g.userData.body = body; g.userData.gate = gate;
      reg('cav12', 'myo', g, V(TX + 0.62, 0.55, 0.2), { markAt: V(TX + 1.05, 0.15, 0), markRot: new THREE.Euler(0, Math.PI / 2, 0) });
      addFlow('cav12', V(TX, 0.15, 0), V(TX + 1.45, 0.15, 0), ION.Ca, 3, 1.0, gMyo); }
    // SR: junctional sisterna ve boyuna tübül
    const srM = std(0x3d9a62, { opacity: 0.38, emissive: 0.22, side: THREE.DoubleSide });
    { const sac = thru(sphere(0.85, srM, TX + 2.35, 0.1, 0, 0.82, 1.5, 1.15)); gMyo.add(sac);
      gMyo.add(thru(tube([V(TX + 2.3, -1.0, 0), V(TX + 1.4, -1.75, 0), V(0.5, -1.85, 0), V(-2.2, -1.85, 0), V(-5.2, -1.85, 0)], 0.3, srM, 60))); }
    { const g = new THREE.Group(); g.position.set(TX + 1.62, 0.15, 0);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.3, 0.5, 4), std(0x1f8a4c, { emissive: 0.2 })); body.rotation.z = Math.PI / 2;
      g.add(body); g.userData.body = body;
      reg('ryr2', 'myo', g, V(TX + 1.62, 0.7, 0.2), { markAt: V(TX + 1.62, 0.15, 0), markRot: new THREE.Euler(0, Math.PI / 2, 0) });
      addFlow('ryr2', V(TX + 1.75, 0.1, 0), V(TX - 1.6, -3.0, 0.3), ION.Ca, 7, 0.8, gMyo); addFlow('ryr2', V(TX + 1.75, 0.2, 0), V(TX - 3.4, -3.0, -0.3), ION.Ca, 6, 0.7, gMyo); }
    { const g = pump(ION.pump, -1.4, 0, true); g.position.y = -1.85; g.scale.setScalar(0.8);
      g.add(sphere(0.15, std(0xe85d9a, { emissive: 0.4 }), -0.62, 0, 0.1));       // Phospholamban
      reg('serca', 'myo', g, V(-1.4, -1.2, 0.2), { markAt: V(-1.4, -1.85, 0), markRot: new THREE.Euler(0, 0, 0) });
      addFlow('serca', V(-1.4, -3.0, 0), V(-1.4, -1.9, 0), ION.Ca, 3, 0.7, gMyo); addFlow('serca', V(0.4, -3.0, 0), V(-0.9, -1.9, 0), ION.Ca, 2, 0.6, gMyo); }
    // sarkomer: iki Z diski, ince filamentler (Z'ye bağlı), kalın filamentler (ortada)
    { const sg = new THREE.Group(); sg.position.y = -3.75; tag(sg, 'sarco');
      const zM = std(0x394150, { emissive: 0.1 }), thinM = std(0x8fb0e8, { emissive: 0.2 }), thickM = std(0xc8453d, { emissive: 0.2 });
      const left = new THREE.Group(), right = new THREE.Group();
      left.add(box(0.14, 1.5, 1.4, zM)); right.add(box(0.14, 1.5, 1.4, zM));
      const tn = [];
      for (let r = 0; r < 6; r++) { const y = -0.6 + r * 0.24;
        left.add(rod(V(0, y, 0), V(2.9, y, 0), 0.035, thinM, 6)); right.add(rod(V(0, y, 0), V(-2.9, y, 0), 0.035, thinM, 6));
        if (r < 5) sg.add(rod(V(-2.3, y + 0.12, 0), V(2.3, y + 0.12, 0), 0.07, thickM, 8)); }
      // troponin noktaları (Ca²⁺ bağlanınca yeşil parlar)
      const tnM = std(0x2a5a3a, { emissive: 0.1 });
      for (const sgn of [-1, 1]) for (let i = 0; i < 4; i++) { const d = sphere(0.075, tnM, sgn * (0.6 + i * 0.6) * -1, 0.62, 0.05); (sgn < 0 ? right : left).add(d); tn.push(d); }
      sg.add(left, right, box(0.06, 1.3, 0.5, std(0x7a2f2a, { emissive: 0.1 })));
      gMyo.add(sg); sarco = { g: sg, left, right, tnM, body: left.children[0] };
      (PR.sarco ||= []).push({ obj: sg, cell: 'myo', at: V(0, -2.75, 0.3), mark: null, noLabel: false });
    }
  }
  const visibleFor = (p, cell) => p.cell === 'both' || p.cell === cell;
  const partOf = (key, cell = cellNow()) => PR[key]?.find(p => visibleFor(p, cell)) || null;

  function apply() {
    const ov = model.overrides, set = sets();
    hide ||= hiddenMat();
    for (const id of set.all) ov.set(id, hide);
    state.isolate = new Set(set.all);
    if (!D) { labels.set([]); if (group) group.visible = false; if (!failed) load().then(() => { if (isOn()) { reapply(); frame(); } }, () => { if (isOn()) refresh(); }); return; }
    build();
    if (!group.parent) root.add(group);
    origin ||= centerOf(set.core);
    group.position.copy(origin); group.visible = true;
    syncCell(); c.sig = ''; c.dirty = true;
  }
  function syncCell() { const cell = cellNow(); gMyo.visible = cell === 'myo'; gSa.visible = cell === 'sa'; cache.key = ''; }
  function detach() { if (group) group.visible = false; }
  function leave() { detach(); cancel(); }
  function frame() {
    if (!group) return;
    group.updateMatrixWorld(true);
    const myo = cellNow() === 'myo', o = group.position;
    const b = new THREE.Box3(new THREE.Vector3(o.x - 7, o.y + (myo ? -4.8 : -0.6), o.z - 1.7), new THREE.Vector3(o.x + 7, o.y + 5.1, o.z + 1.7));
    stage.frameBox(b, new THREE.Vector3(0.12, myo ? 0.16 : 0.3, 1));
  }

  // --- zaman ---
  const win = () => WIN[cellNow()];
  function setT(t) { const w = win(); c.t = ((t % w) + w) % w; c.dirty = true; }
  const eccStepAt = t => {
    const { M } = models(); let best = null;
    for (const s of D.ecc) { const w = ECC[s.key]; if (!w) continue; const a = M.a + w[0], b = M.a + w[1]; if (t >= a && t < b && (!best || w[0] >= ECC[best.key][0])) best = s; }
    return best;
  };
  // o anda vurgulanacak parçalar: açık kanallar (Potenzial / Einflüsse) ya da adımın parçaları (Kopplung)
  function activeKeys() {
    const cell = cellNow(), out = new Set();
    if (c.view === 'ecc') { const s = c.step ? D.ecc.find(x => x.key === c.step) : eccStepAt(c.t); for (const k of (s && ECC[s.key]?.[2]) || []) out.add(k); return out; }
    for (const k of Object.keys(PR)) if (k !== 'sarco' && partOf(k, cell) && openness(k, c.t) > 0.5 && !['nak', 'pmca', 'ncx', 'serca'].includes(k)) out.add(k);
    return out;
  }
  const _blue = new THREE.Color(0x3f7fe0), _red = new THREE.Color(0xe0473f), _c = new THREE.Color();
  function updateScene(now) {
    const { M } = models(), cell = cellNow(), tg = modNow()?.targets || {};
    for (const [key, list] of Object.entries(PR)) for (const p of list) {
      if (!visibleFor(p, cell) || key === 'sarco') continue;
      const o = key === 'beta1' || key === 'm2' ? (tg[key] > 0 ? 1 : 0.2) : openness(key, c.t);
      const u = p.obj.userData;
      if (u.gate) u.gate.visible = o < 0.45;
      if (u.body) u.body.material.emissiveIntensity = 0.1 + 0.6 * o;
      if (u.body2) u.body2.material.emissiveIntensity = 0.1 + 0.6 * o;
      if (p.mark) { const k = tg[key] || 0; p.mark.visible = k !== 0; if (k) p.mark.material.color.setHex(k < 0 ? 0xff5a4d : 0x7dff8a); }
    }
    for (const f of flows) {
      const o = openness(f.key, c.t), on = o > 0.06 && !!partOf(f.key, cell);
      for (let i = 0; i < f.n; i++) {
        const d = f.dots[i]; d.visible = on && (i + 0.5) / f.n <= Math.max(o, 1 / f.n) + 0.001;
        if (!d.visible) continue;
        const k = (now / 1000 * f.speed + i / f.n) % 1;
        d.position.lerpVectors(f.from, f.to, k);
      }
    }
    // zarın iç yüzü: potansiyele göre renk
    const v = M.v(c.t); vmStrip.material.color.copy(_c.copy(_blue).lerp(_red, clamp01((v + 90) / 120)));
    // sarkomer: kuvvetle kısalır; troponin Ca²⁺ ile parlar
    if (cell === 'myo' && sarco) {
      const fc = c.view === 'ecc' || c.view === 'ap' ? forceAt(c.t, M) : forceAt(c.t, M), ca = caAt(c.t, M);
      const z = 3.55 - 0.85 * fc; sarco.left.position.x = -z; sarco.right.position.x = z;
      sarco.tnM.emissive.setHex(0x43c878); sarco.tnM.emissiveIntensity = 0.1 + 1.1 * ca; sarco.tnM.color.setHex(ca > 0.3 ? 0x43c878 : 0x2a5a3a);
    }
  }
  function setLabels() {
    const cell = cellNow(), act = activeKeys(), tg = modNow()?.targets || {}, list = [];
    const W = p => group.localToWorld(p.clone());
    let i = 0;
    for (const [key, parts] of Object.entries(PR)) {
      const p = parts.find(x => visibleFor(x, cell)); if (!p) continue;
      const x = chanOf(key), on = c.sel === key, k = tg[key] || 0;
      const name = key === 'sarco' ? 'Sarkomer' : key === 'beta1' ? 'β<sub>1</sub>' : key === 'm2' ? 'M<sub>2</sub>' : x ? sub(x.current || x.short || x.name_de) : key;
      const mk = k < 0 ? ' <b class="ch-x">✕</b>' : k > 0 ? ' <b class="ch-up">▲</b>' : '';
      const surface = p.at.y > MY;
      list.push({ text: `<span data-mk="${esc(key)}">${name}${mk}</span>`, p: W(surface ? V(p.at.x, p.at.y + 0.75 + (i++ % 2) * 0.62, p.at.z) : p.at), at: surface ? W(p.at) : null,
        cls: 'mk ch xpick' + (on ? ' on' : act.has(key) ? ' act' : '') });
    }
    list.push({ text: 'Extrazellulärraum', p: W(V(-6.2, MY + 2.9, 0)), cls: 'dimlbl', align: 'start' }, { text: cell === 'myo' ? 'Zytosol' : 'Zytosol (Sinusknotenzelle)', p: W(V(-6.2, MY - 1.0, 0)), cls: 'dimlbl', align: 'start' });
    if (cell === 'myo') list.push({ text: 'T-Tubulus', p: W(V(3.6, -1.6, 0.7)), cls: 'dimlbl' }, { text: 'SR', p: W(V(6.2, -0.9, 0.5)), cls: 'dimlbl' });
    labels.set(list);
  }

  function tick(now) {
    if (!D || !group?.visible) return false;
    if (c.playing) { const dt = Math.min(250, now - (c.last || now)); setT(c.t + dt * win() / LOOP[cellNow()]); }
    c.last = now;
    updateScene(now);
    if (c.dirty) { c.dirty = false; updateLive(); }
    return true;                                  // iyon noktaları sürekli akar
  }

  // --- eğri (SVG) ---
  const PW = 300, X0 = 50, XW = 244, Y0 = 10, YH = 96, ROW = 14;
  const px = t => X0 + XW * t / win();
  const py = v => Y0 + YH * (40 - v) / 140;
  const poly = fn => { const w = win(), pts = []; for (let t = 0; t <= w; t += w / 300) pts.push(`${px(t).toFixed(1)},${fn(t).toFixed(1)}`); return pts.join(' '); };
  function barSpans(keys) {
    // akımın aktığı aralıklar: açıklığın 0,35'i aştığı yerler (örneklenir)
    const w = win(), spans = []; let a = null;
    for (let t = 0; t <= w; t += w / 240) {
      const on = keys.some(k => openness(k, t) > 0.35);
      if (on && a === null) a = t; else if (!on && a !== null) { spans.push([a, t]); a = null; }
    }
    if (a !== null) spans.push([a, w]);
    return spans;
  }
  function plotSVG() {
    const { M, N } = models(), cell = cellNow(), ecc = c.view === 'ecc', cmp = c.view === 'mod' && !!c.mod;
    const by = Y0 + YH + 5, rows = ecc ? [] : BARS[cell], PH = by + 18 + rows.length * ROW + 3;
    const grid = (cell === 'myo' ? [[0, '0'], [-90, '−90']] : [[0, '0'], [-40, '−40'], [-60, '−60']]).map(([v, s]) =>
      `<line class="ch-grid" x1="${X0}" x2="${X0 + XW}" y1="${py(v).toFixed(1)}" y2="${py(v).toFixed(1)}"></line><text class="ch-ax" x="${X0 - 4}" y="${(py(v) + 3).toFixed(1)}" text-anchor="end">${s}</text>`).join('');
    const bands = ecc
      ? D.ecc.map((s, i) => { const w = ECC[s.key]; if (!w) return ''; const a = px(M.a + w[0]), b = px(Math.min(M.win, M.a + w[1])); return `<rect class="ch-step${i % 2 ? ' alt' : ''}" data-k="${s.key}" x="${a.toFixed(1)}" y="${(by + (i % 2) * 7).toFixed(1)}" width="${Math.max(2, b - a).toFixed(1)}" height="6"></rect>`; }).join('')
      : M.phases.map(p => `<rect class="ch-ph" fill="${PH_COL[p.n]}" x="${px(p.a).toFixed(1)}" y="${by}" width="${Math.max(0.5, px(p.b) - px(p.a)).toFixed(1)}" height="11"></rect>${px(p.b) - px(p.a) > 9 ? `<text class="ch-pht" x="${((px(p.a) + px(p.b)) / 2).toFixed(1)}" y="${by + 8.6}" text-anchor="middle">${p.n}</text>` : ''}`).join('');
    const bars = rows.map(([keys, lab], i) => {
      const y = by + 18 + i * ROW, tg = modNow()?.targets || {}, k = keys.map(x => tg[x] || 0).find(Boolean) || 0, x0 = chanOf(keys[0]), col = hex(ION[x0?.ion] || ION.pump);
      return `<text class="ch-bl${keys.includes(c.sel) ? ' on' : ''}" x="${X0 - 4}" y="${y + 8}" text-anchor="end">${subS(lab)}</text>` +
        barSpans(keys).map(([a, b]) => `<rect class="ch-bar${k < 0 ? ' blk' : ''}" fill="${col}" x="${px(a).toFixed(1)}" y="${y}" width="${Math.max(1.5, px(b) - px(a)).toFixed(1)}" height="9" rx="2"></rect>`).join('');
    }).join('');
    const x = px(c.t).toFixed(1);
    const extra = ecc ? `<polyline class="ch-ca" points="${poly(t => Y0 + YH - 6 - (YH - 22) * caAt(t, M))}"></polyline><polyline class="ch-force" points="${poly(t => Y0 + YH - 6 - (YH - 30) * forceAt(t, M))}"></polyline>
      <text class="ch-lg" x="${X0 + XW - 2}" y="${Y0 + 9}" text-anchor="end"><tspan class="t-ap">Potenzial</tspan> · <tspan class="t-ca">[Ca²⁺]ᵢ</tspan> · <tspan class="t-f">Kraft</tspan></text>` : '';
    return `<svg id="ch-plot" viewBox="0 0 ${PW} ${PH}" role="slider" aria-label="${tx('Aksiyon potansiyeli: animasyonun zamanı', 'Action potential: animation time')}" aria-valuemin="0" aria-valuemax="${win()}" aria-valuenow="${Math.round(c.t)}">
      ${grid}<text class="ch-ax" x="4" y="${Y0 + 4}">mV</text>
      ${cmp ? `<polyline class="ch-norm" points="${poly(t => py(N.v(t)))}"></polyline>` : ''}
      <polyline class="ch-trace" points="${poly(t => py(M.v(t)))}"></polyline>${extra}
      ${bands}${bars}
      <line id="ch-cur" x1="${x}" x2="${x}" y1="${Y0 - 4}" y2="${PH - 2}"></line><circle id="ch-dot" r="3" cx="${x}" cy="${py(M.v(c.t)).toFixed(1)}"></circle></svg>`;
  }
  // panelin canlı kısımları (panel yeniden çizilmeden): imleç, zaman, faz / adım kartı; etiketler açık kanallar değişince
  function updateLive() {
    const { M } = models(), q = id => document.getElementById(id);
    const cur = q('ch-cur'); if (cur) { const x = px(c.t).toFixed(1); cur.setAttribute('x1', x); cur.setAttribute('x2', x); }
    const dot = q('ch-dot'); if (dot) { dot.setAttribute('cx', px(c.t).toFixed(1)); dot.setAttribute('cy', py(M.v(c.t)).toFixed(1)); }
    const tm = q('ch-time'); if (tm) tm.textContent = `${Math.round(c.t)} ms · ${Math.round(M.v(c.t))} mV`;
    const act = [...activeKeys()].sort().join(',');
    const pk = c.view === 'ecc' ? 'e:' + ((c.step ? c.step : eccStepAt(c.t)?.key) || '') : 'p:' + phaseAt(M, c.t).n;
    const sig = [c.view, cellNow(), c.mod, c.sel, act].join('|');
    if (sig !== c.sig) { c.sig = sig; setLabels(); }
    if (pk !== c.phase) {
      c.phase = pk;
      const boxEl = q('ch-live'); if (boxEl) boxEl.innerHTML = liveHTML();
      document.querySelectorAll('.ch-steps li').forEach(li => li.classList.toggle('on', 'e:' + li.dataset.chs === pk));
    }
  }

  // --- panel ---
  const facts_ = (a, cls = '') => (a?.length ? `<ul class="mk-facts ${cls}" lang="de">${a.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : '');
  const chip = k => { const x = chanOf(k); return x ? `<button class="ch-chip" data-chk="${esc(k)}"><span class="sw" style="background:${hex(ION[x.ion] || ION.pump)}"></span>${sub(x.current || x.short || x.name_de)}</button>` : ''; };
  function liveHTML() {
    const { M } = models(), cell = cellNow();
    if (c.view === 'ecc') {
      const s = c.step ? D.ecc.find(x => x.key === c.step) : eccStepAt(c.t);
      if (!s) return `<p class="htext dim">${tx('Diyastol: Ca²⁺ SR\'ye geri alınmış, sarkomer gevşek. Bir adıma tıkla ya da eğri üzerinde sürükle.', 'Diastole: Ca²⁺ is back in the SR, the sarcomere is relaxed. Click a step or drag along the curve.')}</p>`;
      return `<div class="ch-card"><b lang="de">${esc(s.de)}</b><p data-content>${esc(s.tr)}</p></div>`;
    }
    const n = phaseAt(M, c.t).n, ph = D.ap[cell]?.phases.find(p => p.n === n);
    if (!ph) return '';
    return `<div class="ch-card"><span class="ch-phn" style="background:${PH_COL[n]}">${n}</span><b lang="de">${esc(ph.de)}</b>
      <p data-content>${esc(ph.tr)}</p><div class="ch-chips">${(ph.currents || []).map(chip).join('')}${ph.ecg_de ? `<span class="hc-badge" lang="de">EKG: ${esc(ph.ecg_de)}</span>` : ''}</div></div>`;
  }
  function itemHTML(x) {
    const on = c.sel === x.key, col = hex(ION[x.ion] || ION.pump);
    return `<div class="mk-item${on ? ' on' : ''}" data-chk="${esc(x.key)}">
      <div class="mk-h"><span class="sw" style="background:${col}"></span><b>${sub(x.current || x.short || x.name_de)}</b><small lang="de">${esc(x.name_de)}${x.protein ? ` · ${esc(x.protein)}` : ''}${x.gene ? ` · <i>${esc(x.gene)}</i>` : ''}</small></div>
      ${on ? `<p data-content>${esc(x.tr || '')}</p>${x.stoich_de ? `<p class="ch-sto" lang="de">${esc(x.stoich_de)}</p>` : ''}${facts_(x.facts_de)}
        ${x.drugs_de?.length ? `<div class="ch-sub">Pharmaka</div>${facts_(x.drugs_de, 'drug')}` : ''}${x.clinic_de?.length ? `<div class="ch-sub">Klinik</div>${facts_(x.clinic_de, 'clin')}` : ''}
        ${x.tip ? `<div class="tip" data-content>${esc(x.tip)}</div>` : ''}` : ''}</div>`;
  }
  const ctlHTML = cellSwitch => `<div class="hc-ctl">
      <button data-chp="1" id="ch-play" class="${c.playing ? 'active' : ''}" title="${tx('Oynat / durdur', 'Play / pause')}">${c.playing ? tx('❚❚ Durdur', '❚❚ Pause') : tx('▶ Oynat', '▶ Play')}</button>
      ${cellSwitch ? `<div class="seg tiny"><button data-chc="myo" class="${c.cell === 'myo' ? 'active' : ''}" lang="de">Arbeitsmyokard</button><button data-chc="sa" class="${c.cell === 'sa' ? 'active' : ''}" lang="de">Sinusknoten</button></div>` : ''}
      <span id="ch-time" class="hc-time"></span></div>`;
  const concHTML = () => (D.concentrations?.length ? `<details class="mk-more"><summary lang="de">Ionenkonzentrationen und Gleichgewichtspotenziale</summary>
      <table class="mk-cmp" lang="de"><tr><th>Ion</th><th>außen (mM)</th><th>innen (mM)</th><th>E (mV)</th></tr>${D.concentrations.map(r => `<tr><td>${esc(r.ion)}</td><td>${esc(r.out_mM)}</td><td>${esc(r.in_mM)}</td><td>${esc(r.eq_mV)}</td></tr>`).join('')}</table>
      ${D.concentrations.filter(r => r.note).map(r => `<p class="ch-note" lang="de"><b>${esc(r.ion)}:</b> ${esc(r.note)}</p>`).join('')}</details>` : '');
  const refrHTML = () => (D.refractory ? `<details class="mk-more"><summary lang="de">Refraktärzeit</summary><p class="htext" data-content>${esc(D.refractory.tr || '')}</p>${facts_(D.refractory.facts_de)}</details>` : '');
  function html() {
    if (!D) return `<p class="htext dim">${failed ? tx('Bu sekmenin verisi yüklenemedi. <button class="btnlink" data-cha="retry">Yeniden dene</button>', 'Could not load this tab’s data. <button class="btnlink" data-cha="retry">Try again</button>') : tx('Yükleniyor…', 'Loading…')}</p>`;
    c.phase = null; c.sig = ''; c.dirty = true;       // yeni panel: canlı kısımlar ve etiketler sonraki karede
    const cell = cellNow(), { M } = models();
    const views = `<div class="seg small ch-views">${[['ap', 'Potenzial'], ['ecc', 'Kopplung'], ['mod', 'Einflüsse']].map(([k, t]) => `<button data-chv="${k}" class="${c.view === k ? 'active' : ''}" lang="de">${t}</button>`).join('')}</div>`;
    const chans = D.channels.filter(x => x.where === 'both' || x.where === cell || (cell === 'sa' && ['cav12', 'herg', 'kvlqt1'].includes(x.key)));
    const trans = D.transporters.filter(x => cell === 'myo' || !['serca', 'ryr2'].includes(x.key));
    let body;
    if (c.view === 'ap') {
      const ap = D.ap[cell];
      body = `${ctlHTML(true)}
        <div class="ch-plotbox">${plotSVG()}</div>
        <div class="ch-title" lang="de">${esc(ap?.title_de || '')}${cell === 'sa' ? ` <small>≈ ${M.rate}/min</small>` : ''}</div>
        <div id="ch-live">${liveHTML()}</div>
        ${ap?.note ? `<p class="ch-note" lang="de">${esc(ap.note)}</p>` : ''}
        <div class="ch-sub" lang="de">Ionenkanäle</div><div class="mk-list">${chans.map(itemHTML).join('')}</div>
        <div class="ch-sub" lang="de">Pumpen und Austauscher</div><div class="mk-list">${trans.map(itemHTML).join('')}</div>
        ${concHTML()}${refrHTML()}`;
    } else if (c.view === 'ecc') {
      const cur = c.step || eccStepAt(c.t)?.key;
      body = `${ctlHTML(false)}
        <div class="ch-plotbox">${plotSVG()}</div>
        <div class="ch-title" lang="de">Elektromechanische Kopplung</div>
        <ol class="flowlist ch-steps">${D.ecc.map(s => `<li data-chs="${esc(s.key)}" class="${cur === s.key ? 'on' : ''}" lang="de">${esc(s.de)}</li>`).join('')}</ol>
        <div id="ch-live">${liveHTML()}</div>
        <div class="ch-sub" lang="de">Beteiligte Kanäle und Transporter</div><div class="mk-list">${[...D.channels.filter(x => x.key === 'cav12'), ...D.transporters].map(itemHTML).join('')}</div>`;
    } else {
      const m = modOf(c.mod), M0 = c.mod ? MODS[c.mod] : null;
      const group_ = (list, title) => `<div class="ch-sub" lang="de">${title}</div><div class="ch-mods">${list.map(x => `<button data-chm="${esc(x.key)}" class="${c.mod === x.key ? 'on' : ''}" lang="de">${esc(x.short_de || x.class_de || x.de)}</button>`).join('')}</div>`;
      body = `${MOD_GROUPS.map(([k, t]) => group_(D[k] || [], t)).join('')}
        ${m ? `${ctlHTML(true)}<div class="ch-plotbox">${plotSVG()}</div>
          <div class="ch-legend"><span class="l-n"></span><span lang="de">normal</span><span class="l-m"></span><span lang="de">${esc(m.short_de || m.class_de || m.de)}</span>${cell === 'sa' ? `<small>≈ ${M.rate}/min</small>` : ''}</div>
          <div class="ch-card"><b lang="de">${esc(m.class_de || m.de)}</b>${m.examples_de ? `<div class="ch-ex" lang="de">${esc(m.examples_de)}</div>` : ''}
            <p data-content>${esc(m.tr || '')}</p>${facts_(m.effects_de)}${m.ecg_de ? `<span class="hc-badge" lang="de">EKG: ${esc(m.ecg_de)}</span>` : ''}
            <div class="ch-chips">${Object.entries(M0?.targets || {}).filter(([k]) => chanOf(k)).map(([k, v]) => chip(k).replace('</button>', ` <b class="${v < 0 ? 'ch-x' : 'ch-up'}">${v < 0 ? '✕' : '▲'}</b></button>`)).join('')}</div></div>
          ${c.sel && chanOf(c.sel) ? `<div class="mk-list">${itemHTML(chanOf(c.sel))}</div>` : ''}`
        : `<p class="htext dim">${tx('Bir etki seç: eğri normal eğriyle (kesik çizgi) karşılaştırılır, sahnede hedef kanal işaretlenir (✕ engellenir ya da azalır, ▲ artar).', 'Pick an effect: the curve is compared with the normal curve (dashed), and the target channel is marked in the scene (✕ blocked or reduced, ▲ increased).')}</p>`}`;
    }
    return `${views}<div class="chips"><span class="chip">${tx('Şematik çizim ve eğri: ölçüm değil', 'Schematic drawing and curve, not a measurement')}</span></div>${body}`;
  }
  function setView(v) {
    if (v === c.view) return;
    const was = cellNow(); c.view = v; c.step = null; c.sel = null;
    if (v === 'mod' && c.mod) c.cell = MODS[c.mod]?.cell || c.cell;
    if (cellNow() !== was) { c.t = 0; if (group) syncCell(); }
    cache.key = ''; c.playing = true; c.last = performance.now();
  }
  function select(k, scroll = false) {
    if (k === 'beta1' || k === 'm2') { setView('mod'); pickMod(k === 'beta1' ? 'symp' : 'para'); return; }
    if (k === 'sarco') { if (c.view !== 'ecc') { setView('ecc'); frame(); } refresh(); return; }
    if (!chanOf(k)) return;
    c.sel = c.sel === k ? null : k; c.sig = '';
    refresh();
    if (scroll && c.sel) document.getElementById('info')?.querySelector('.mk-item.on')?.scrollIntoView({ block: 'nearest' });
  }
  function pickMod(k) {
    const was = cellNow();
    c.mod = c.mod === k ? null : k; c.sel = null;
    if (c.mod && MODS[c.mod]) c.cell = MODS[c.mod].cell;
    cache.key = '';
    if (cellNow() !== was) { c.t = 0; syncCell(); frame(); }
    c.playing = true; c.last = performance.now();
    refresh();
  }
  function click(e) {
    const t = e.target.closest('[data-cha],[data-chv],[data-chc],[data-chp],[data-chk],[data-chs],[data-chm]'); if (!t) return false;
    if (t.dataset.cha === 'retry') { failed = false; reapply(); refresh(); return true; }
    if (!D) return true;
    const d = t.dataset;
    if (d.chv) { const was = cellNow(); setView(d.chv); if (was !== cellNow()) frame(); refresh(); }
    else if (d.chc) { if (d.chc !== c.cell) { c.cell = d.chc; c.t = 0; c.sel = null; syncCell(); frame(); refresh(); } }
    else if (d.chp) { c.playing = !c.playing; c.step = null; c.last = performance.now(); refresh(); }
    else if (d.chk) select(d.chk);
    else if (d.chs) { const w = ECC[d.chs], { M } = models(); if (w) { c.playing = false; c.step = d.chs; setT(M.a + w[0] + 0.45 * (w[1] - w[0])); refresh(); } }
    else if (d.chm) pickMod(d.chm);
    return true;
  }
  // eğri üzerinde tıklama ve sürükleme: animasyonu o ana getirir (durdurur)
  document.addEventListener('pointerdown', e => {
    const svg = e.target.closest?.('#ch-plot'); if (!svg || !isOn() || !D) return;
    e.preventDefault();
    const toT = ev => { const r = svg.getBoundingClientRect(); const x = (ev.clientX - r.left) / r.width * PW; return clamp01((x - X0) / XW) * (win() - 0.5); };
    const wasPlaying = c.playing;
    c.playing = false; c.step = null; setT(toT(e));
    const pb = document.getElementById('ch-play'); if (pb) { pb.textContent = tx('▶ Oynat', '▶ Play'); pb.classList.remove('active'); }
    try { svg.setPointerCapture(e.pointerId); } catch { /* eski tarayıcı */ }
    const move = ev => { setT(toT(ev)); };
    const up = () => { svg.removeEventListener('pointermove', move); svg.removeEventListener('pointerup', up); svg.removeEventListener('pointercancel', up); if (wasPlaying) refresh(); };
    svg.addEventListener('pointermove', move); svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  });
  document.querySelector('#labels')?.addEventListener('click', e => {
    if (!isOn() || !D) return;
    const k = e.target.closest('.lbl')?.querySelector('[data-mk]')?.dataset.mk;
    if (k) select(k, true);
  });
  function pickAt(x, y) {
    if (!D || !group) return false;
    const h = pick(group, x, y); if (!h) return false;
    select(h.key, true);
    return true;
  }
  function highlight() {
    if (!D || !group || !c.sel) return [];
    const p = partOf(c.sel); return p ? meshesOf(p.obj.parent, c.sel).filter(m => { for (let o = m; o; o = o.parent) if (o === p.obj) return true; return false; }) : [];
  }

  return {
    load, apply, detach, leave, frame, tick, pickAt, highlight, html, click, setPart, spec: () => (c.view === 'ap' ? '' : c.view),
    // test ve hata ayıklama için (window.__anatomi.heart.channels)
    get data() { return D; }, get state() { return c; }, get group() { return group; }, models, openness,
    seek(t) { c.playing = false; c.step = null; setT(t); },
    probe(x, y) { return group ? pick(group, x, y)?.key || null : null; },   // ekran noktasındaki parça anahtarı (seçmeden)
  };
}
