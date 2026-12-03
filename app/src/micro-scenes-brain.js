// Beyin modunun "Mikro" (histoloji) sekmesinin şematik 3B sahneleri (brain.js -> micro-view.js; #m=brain:micro).
// Her basamak koddan çizilen bir sahnedir: cortex (Isocortex'in altı katmanı), neuron (multipolar nöron), glia (glia
// hücreleri ve kan-beyin bariyeri), synapse (kimyasal sinaps), cerebellum (Kleinhirnrinde), meninges (beyin zarları).
// Kısa etiket adları için aşağıdaki LAB, çizim notu için DRAWN.
//
// Sahne sözleşmesi (heart-micro-scenes.js ile aynı). Her kurucu { group, items, dir?, tick? } döner:
//  - group: sahnenin kökü (THREE.Group); yerel birim cm, sahne yaklaşık ±5 cm'lik bir kutuya sığar ve +z'den bakılacak
//    biçimde kurulur (micro-view.js sahneyi beynin yerine koyar, ilk basamakta geniş ekranda beynin yanına 1,35 kat
//    büyüterek; kadrajı sahnenin kutusundan ve etiket sütunlarından hesaplar)
//  - items: { <öğe anahtarı>: { at: Vector3 (parçanın üstündeki nokta), lp?: Vector3 (etiketin yeri; verilirse at'e ince
//    çizgi çekilir), align?: 'start' | 'end' (etiketin sol / sağ kenarı lp'de: sütun) } }. Anahtarlar verideki öğe
//    anahtarlarıyla AYNIDIR (data/work/micro/SPEC.md; tools/micro-keys.mjs; public/data/micro-brain.json) ve her öğenin
//    bir kaydı olmalıdır: kaydı olmayan öğenin etiketi çıkmaz, sınama (swtest/microcheck.mjs) bunu hata sayar
//  - dir: ilk bakış yönü (sahneden kameraya; varsayılan (0.25, 0.22, 1)); tick(t): saniye cinsinden zamanla canlandırma
//    (verilirse görünüm her karede yeniden çizilir)
// Parçalar tag(obj, anahtar) ile tıklanabilir olur (obj bir Mesh ya da Group; çocukları da sayılır); thru(obj) ile
// işaretlenen saydam kabuklar tıklamada atlanır. Anahtarsız parça tıklamayı durdurmaz (arkasındaki anahtarlı parça
// seçilir); arkasını örtmesi gereken bağlam parçaları block(obj) ile öğe olmayan bir anahtar alır (seçim yapmaz). Her
// öğenin parçası, etiketlerin örtmediği bir iç noktasından gerçek fare tıklamasıyla seçilebilmelidir (1400x900 ve
// 375x812; microcheck.mjs her öğe için dener). Parıltı (seçili öğe) tag'li nesnenin Mesh'lerini çizer; InstancedMesh
// parlamaz (micro-kit.js meshesOf), userData.noGlow taşıyan Mesh de: her öğenin en az bir olağan Mesh'i vardır.
// Çizimler şematiktir: renkler alışılmış boyamaları andırır (Nissl / HE: perikaryon mor-mavi, nöropil soluk pembe-lila;
// nöron sarı-kahve, miyelin açık sarı; glia sahnesinde her hücre tipi ayrı renkte), ölçek gerçek değildir. Bir sahne
// dosyası düzenlenirken sınama çalıştırma: geliştirme sunucusu sayfayı yeniler ve sınama yarıda düşer.
import * as THREE from 'three';
import { std, basic, V, box, sphere, rod, capsule, tag, thru, bandTexture } from './micro-kit.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { tx } from './uilang.js';

// ---------------------------------------------------------------------------------------------------------------
// ortak yerel yardımcılar
// ---------------------------------------------------------------------------------------------------------------
const TAU = Math.PI * 2, RAD = Math.PI / 180;
const YELLOW = 0xd9a441;   // nöron gövdesi, dendrit ve akson (sarı-kahve); bütün sahnelerde aynı
// tohumlu rastgele sayı: sahne her açılışta aynı çizilir
function rng(seed) { let s = seed >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
// aynı malzemeli çok sayıda küçük parçayı tek Mesh'te birleştirir (çizim çağrısı azalır; tıklama ve parıltı tek parça gibi çalışır)
function fuse(meshes, mat) {
  const gs = meshes.map(m => {
    m.updateMatrix();
    const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    geo.applyMatrix4(m.matrix); m.geometry.dispose();
    return geo;
  });
  const out = new THREE.Mesh(mergeGeometries(gs, false), mat || meshes[0].material);
  for (const geo of gs) geo.dispose();
  return out;
}
// az köşeli küre (küçük hücre gövdeleri, çekirdekler)
function orb(r, mat, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, ws = 10, hs = 8) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, ws, hs), mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); return m;
}
// ince lif: noktalardan geçen az köşeli tüp
function wire(pts, r, mat, seg = 24, radial = 5) {
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), seg, r, radial, false), mat);
}
// incelen tüp (dendrit, hücre uzantısı): yarıçap başta r0, uçta r1
function taper(pts, r0, r1, mat, seg = 12, radial = 6) {
  const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), geo = new THREE.TubeGeometry(c, seg, 1, radial, false);
  const pos = geo.attributes.position, p = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) {
    c.getPointAt(i / seg, p); const r = r0 + (r1 - r0) * i / seg;
    for (let j = 0; j <= radial; j++) { const k = i * (radial + 1) + j; pos.setXYZ(k, p.x + (pos.getX(k) - p.x) * r, p.y + (pos.getY(k) - p.y) * r, p.z + (pos.getZ(k) - p.z) * r); }
  }
  return new THREE.Mesh(geo, mat);
}
// xy düzleminde çokgen (köşeler [x, y]) → z yönünde d kalınlığında (z = -d/2 .. d/2) gövde
function slab(pts, d, mat, bevel = 0) {
  const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
  const geo = new THREE.ExtrudeGeometry(sh, { depth: d - 2 * bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 4 });
  geo.translate(0, 0, -d / 2 + bevel);
  return new THREE.Mesh(geo, mat);
}
// iki eşlenik sınır çizgisi (aynı sayıda [x, y] noktası) arasındaki şerit, z yönünde d kalınlığında: ince ve eğri katmanlar
// (her dörtgen doğrudan kurulur; ExtrudeGeometry'nin üçgenlemesi ince, uzun ve kıvrık çokgenlerde yanlış üçgen üretebiliyor)
function ribbon(a, b, d, mat) {
  const n = a.length, z = d / 2, pos = [];
  let area = 0;
  for (let i = 0; i + 1 < n; i++) area += (a[i + 1][0] - a[i][0]) * (b[i][1] - a[i][1]) - (a[i + 1][1] - a[i][1]) * (b[i][0] - a[i][0]);
  const [p, q] = area >= 0 ? [a, b] : [b, a];   // q, p'nin yürüyüş yönünün solunda
  const quad = (A, B, C, E) => pos.push(...A, ...B, ...C, ...A, ...C, ...E), P3 = (v, zz) => [v[0], v[1], zz];
  for (let i = 0; i + 1 < n; i++) {
    const p0 = p[i], p1 = p[i + 1], q0 = q[i], q1 = q[i + 1];
    quad(P3(p0, z), P3(p1, z), P3(q1, z), P3(q0, z));        // ön yüz
    quad(P3(p1, -z), P3(p0, -z), P3(q0, -z), P3(q1, -z));    // arka yüz
    quad(P3(p0, -z), P3(p1, -z), P3(p1, z), P3(p0, z));      // p kenarı
    quad(P3(q1, -z), P3(q0, -z), P3(q0, z), P3(q1, z));      // q kenarı
  }
  quad(P3(q[0], -z), P3(p[0], -z), P3(p[0], z), P3(q[0], z));
  quad(P3(p[n - 1], -z), P3(q[n - 1], -z), P3(q[n - 1], z), P3(p[n - 1], z));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));   // fuse ile birleştirilebilsin
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}
// halka dilimi (merkez cx, cy; yarıçap r0 .. r1; açı a0 .. a1), z0 .. z1 arasında
function arcSlab(cx, cy, r0, r1, a0, a1, z0, z1, mat, n = 16) {
  const A = [], B = [];
  for (let i = 0; i <= n; i++) { const t = a0 + (a1 - a0) * i / n, c = Math.cos(t), s = Math.sin(t); A.push([cx + r0 * c, cy + r0 * s]); B.push([cx + r1 * c, cy + r1 * s]); }
  const m = ribbon(A, B, z1 - z0, mat); m.geometry.translate(0, 0, (z0 + z1) / 2); return m;
}
// noktalardan geçen yumuşak 2B eğri: n + 1 nokta ([x, y])
const smooth = (pts, n) => new THREE.CatmullRomCurve3(pts.map(p => V(p[0], p[1], 0)), false, 'centripetal').getPoints(n).map(p => [p.x, p.y]);
// açık bir yolun (köşeler [x, y]) yürüyüş yönünün soluna w kadar ötelenmişi
function offsetPath(pts, w) {
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return [p[0] - dy / l * w, p[1] + dx / l * w];
  });
}
// çok tekrarlanan küçük parça (Körnerzellen, veziküller, dikenler): tek InstancedMesh; list = [[x, y, z, sx = 1, sy = sx, sz = sx], ...]
const _M = new THREE.Matrix4();
function inst(geo, mat, list) {
  const m = new THREE.InstancedMesh(geo, mat, list.length);
  list.forEach((p, i) => { const s = p[3] ?? 1; m.setMatrixAt(i, _M.makeScale(s, p[4] ?? s, p[5] ?? s).setPosition(p[0], p[1], p[2])); });
  m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere();
  return m;
}
// bantlı (çizgili) malzeme: bandTexture bir tekrar birimi; u ekseni boyunca tekrarlar (mitokondri kristaları)
function banded(bands, repeat = 1, emissive = 0.16) {
  const t = bandTexture(bands, repeat);
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.62, metalness: 0, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: emissive });
}
// öğe olmayan bağlam parçası: tıklamayı durdurur, seçim yapmaz (micro-view.js pickAt yalnız verideki anahtarları seçer)
const block = o => tag(o, '_');
// etiket sütunu: anahtarlar parçadaki noktanın yüksekliğine göre sıralanır (çizgiler kesişmesin) ve x hizasında, y0 (alt) ile
// y1 (üst) arasına eşit aralıkla dizilir; align 'start' = sağ sütun, 'end' = sol sütun
function column(items, keys, x, y0, y1, z = 0, align = 'start', sort = true) {
  const ks = sort ? [...keys].sort((a, b) => items[a].at.y - items[b].at.y) : keys;
  ks.forEach((k, i) => { items[k].lp = V(x, y0 + (i + 0.5) * (y1 - y0) / ks.length, z); items[k].align = align; });
}
// görünmez köşe parçaları: çerçeveleme kutusu (micro-view.js place: Box3.setFromObject) etiketlerin yerini de içine alsın
function reserve(g, x0, x1, y0, y1, z = 0) {
  for (const [x, y] of [[x0, y0], [x1, y1]]) { const m = box(0.01, 0.01, 0.01, basic(0xffffff), x, y, z); m.visible = false; g.add(thru(m)); }
}
// dikdörtgen içinde birbirine en az dmin uzak n nokta ([x, y]); avoid = [[x, y, yarıçap], ...] çevresi boş kalır
function scatter(rnd, n, x0, x1, y0, y1, dmin, avoid = []) {
  const out = [];
  for (let guard = 0; out.length < n && guard < n * 80; guard++) {
    const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0);
    if (out.every(p => Math.hypot(p[0] - x, p[1] - y) > dmin) && avoid.every(p => Math.hypot(p[0] - x, p[1] - y) > p[2])) out.push([x, y]);
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// 1. basamak: Isocortex, altı katman (Nissl boyaması gibi dikey bir sütun). Üstte Pia mater ve Glia limitans, altta beyaz
// cevher. Ön yüz (z = +) kesit yüzüdür: hücre gövdeleri mor-mavi, zemin soluk lila; katman zeminleri hafif ton farkıyla
// ayrılır. Pyramidenzellen'in apikal dendriti yüzeye, aksonu beyaz cevhere gider; Lamina IV'e Thalamus lifi gelir.
// ---------------------------------------------------------------------------------------------------------------
function cortex() {
  const g = new THREE.Group(), items = {}, P = {}, Y = {};
  const W = 4.8, D = 1.5, zf = D / 2, zs = zf + 0.012, X0 = -W / 2, X1 = W / 2, rnd = rng(21);
  const layers = [['pia', 0.36, 0xeeb2b4], ['l1', 0.95, 0xf6f0f5], ['l2', 0.8, 0xe3d3ea], ['l3', 1.75, 0xf0e7f3], ['l4', 0.9, 0xdac8e6], ['l5', 1.7, 0xf0e6f2], ['l6', 1.25, 0xe2d2e8], ['white', 1.35, 0xf7f1df]];
  const H = layers.reduce((a, l) => a + l[1], 0);
  let y = H / 2;
  for (const [key, h, col] of layers) {
    const p = new THREE.Group(); p.add(box(W, h, D, std(col, { emissive: 0.22 }), 0, y - h / 2, 0));
    Y[key] = [y - h, y]; P[key] = p; g.add(tag(p, key));
    items[key] = { at: V(X1, y - h / 2, zf) };
    y -= h;
  }
  const nm = std(0x5a3e9c, { emissive: 0.22 }), dm = std(0x8d78c2, { emissive: 0.2 }), am = std(0x3f2f7a, { emissive: 0.2 });
  const body = { l2: [], l3: [], l5: [], l6: [] }, dend = { l2: [], l3: [], l5: [], l6: [] }, axon = { l3: [], l5: [], l6: [] };
  // Pyramidenzelle: üçgen gövde (tepesi yüzeye bakar), yüzeye uzanan apikal dendrit (ucunda çatal), iki bazal dendrit, aşağı inen akson
  const pyr = (key, x, yc, s, top, ax) => {
    const c = new THREE.Mesh(new THREE.ConeGeometry(s * 0.45, s, 10), nm); c.position.set(x, yc, zf); c.scale.z = 0.5; body[key].push(c);
    const tx = x + (rnd() - 0.5) * 0.1, ra = Math.max(0.014, s * 0.05);
    dend[key].push(rod(V(x, yc + s * 0.4, zs), V(tx, top, zs), ra, dm, 5));
    for (const sd of [-1, 1]) {
      dend[key].push(rod(V(tx, top, zs), V(tx + sd * (0.1 + s * 0.22), top + 0.08 + s * 0.16, zs), ra * 0.8, dm, 4));
      dend[key].push(rod(V(x + sd * s * 0.32, yc - s * 0.44, zs), V(x + sd * s * 0.95, yc - s * 0.8, zs), ra * 0.9, dm, 4));
    }
    if (s > 0.4) for (const [f, sd] of [[0.25, 1], [0.45, -1], [0.62, 1]]) {   // büyük hücrelerde apikal dendritin yan dalları
      const px = x + (tx - x) * f, py = yc + s * 0.4 + (top - yc - s * 0.4) * f;
      dend[key].push(rod(V(px, py, zs), V(px + sd * 0.34, py + 0.22, zs), ra * 0.6, dm, 4));
    }
    if (ax) axon[key].push(wire(ax.map(p => V(p[0], p[1], zs)), 0.016, am, 16, 4));
  };
  const yPial = Y.l1[1];
  // Lamina I: hücreden fakir; yüzeye koşut lifler ve birkaç küçük hücre
  { const [y0, y1] = Y.l1, fm = std(0xc2b1dc, { emissive: 0.2 }), fs = [], cs = [];
    for (let r = 0; r < 5; r++) {
      const yy = y0 + 0.13 + r * (y1 - y0 - 0.26) / 4, pts = [];
      for (let i = 0; i <= 12; i++) pts.push(V(X0 + 0.06 + i * (W - 0.12) / 12, yy + Math.sin(i * 1.4 + r * 2.1) * 0.035, zs));
      fs.push(wire(pts, 0.016, fm, 36, 4));
    }
    for (const [x, yy] of scatter(rnd, 5, X0 + 0.3, X1 - 0.3, y0 + 0.2, y1 - 0.2, 0.6)) cs.push(orb(0.062, nm, x, yy, zf, 1.3, 0.9, 0.5));
    P.l1.add(fuse(fs, fm), fuse(cs, nm)); }
  // Lamina II ve IV: sık, küçük Körnerzellen (tek InstancedMesh)
  const grains = (key, n, r, avoid) => { const [y0, y1] = Y[key];
    return inst(new THREE.SphereGeometry(r, 8, 6), nm, scatter(rnd, n, X0 + 0.1, X1 - 0.1, y0 + 0.09, y1 - 0.09, r * 2.15, avoid).map(p => [p[0], p[1], zf, 1, 0.88 + rnd() * 0.24, 0.5])); };
  P.l2.add(grains('l2', 120, 0.06, []));
  for (const [x, yy] of scatter(rnd, 6, X0 + 0.3, X1 - 0.3, Y.l2[0] + 0.15, Y.l2[0] + 0.4, 0.5)) pyr('l2', x, yy, 0.2, Y.l1[0] + 0.25 + rnd() * 0.4);
  // Lamina III: küçük ve orta boy Pyramidenzellen (derine doğru büyür); aksonları yine kortekse gider
  { const [y0, y1] = Y.l3;
    for (const [x, yy] of scatter(rnd, 19, X0 + 0.3, X1 - 0.3, y0 + 0.22, y1 - 0.2, 0.46)) {
      const s = 0.22 + (y1 - yy) / (y1 - y0) * 0.2;
      pyr('l3', x, yy, s, Y.l1[0] + 0.2 + rnd() * 0.5, rnd() < 0.4 ? [[x, yy - s * 0.5], [x + 0.03, yy - s * 0.5 - 0.35], [x - 0.04, yy - s * 0.5 - 0.7]] : null);
    } }
  // Lamina IV: iç Körnerschicht; Thalamus'tan gelen lif beyaz cevherden çıkar ve burada dallanarak sonlanır
  { const [y0, y1] = Y.l4, ym = (y0 + y1) / 2, tm = std(0x129aa6, { emissive: 0.32 }), ts = [], xa = -1.45;
    P.l4.add(grains('l4', 104, 0.064, []));
    ts.push(wire([V(xa - 0.25, Y.white[0], zs + 0.02), V(xa - 0.12, Y.white[1] - 0.3, zs + 0.02), V(xa, Y.l6[1], zs + 0.02), V(xa, y0 - 0.1, zs + 0.02)], 0.04, tm, 30, 6));
    for (const [dx, dy] of [[-0.75, 0.2], [-0.35, 0.34], [0.3, 0.36], [0.85, 0.22], [1.45, 0.3], [0.6, -0.02], [-0.5, -0.05]]) {
      ts.push(wire([V(xa, y0 - 0.1, zs + 0.02), V(xa + dx * 0.45, ym - 0.2 + dy * 0.4, zs + 0.02), V(xa + dx, ym + dy, zs + 0.02)], 0.028, tm, 12, 5));
      ts.push(orb(0.06, tm, xa + dx, ym + dy, zs + 0.02, 1, 1, 0.6));
    }
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.26, 10), tm); head.position.set(xa, Y.l6[1] - 0.25, zs + 0.03); head.scale.z = 0.5; ts.push(head);   // yön: yukarı (giriş)
    P.l4.add(fuse(ts, tm)); }
  // Lamina V: büyük Pyramidenzellen; biri Betz-Riesenpyramidenzelle (açık renk çekirdek, koyu Nukleolus). Aksonlar beyaz cevhere iner
  { const [y0, y1] = Y.l5, yw = Y.white[1], yb = Y.white[0];
    const down = (x, yy, s, k) => [[x, yy - s * 0.5], [x + 0.02, y0 - 0.3], [x + 0.05, yw - 0.1], [x + 0.2 * k, yw - 0.55], [x + 0.55 * k, yb + 0.25], [x + 0.9 * k, yb]];
    for (const [x, yy, s, k] of [[-1.95, y1 - 0.62, 0.5, -0.3], [-0.85, y1 - 0.95, 0.56, 0.4], [1.75, y1 - 0.7, 0.52, 0.3], [1.2, y1 - 1.2, 0.46, -0.3], [-0.25, y1 - 0.5, 0.42, 0.2]])
      pyr('l5', x, yy, s, yPial - 0.3 - rnd() * 0.3, down(x, yy, s, k));
    const bx = 0.42, by = y0 + 0.62, bs = 1.0;
    pyr('l5', bx, by, bs, yPial - 0.22, down(bx, by, bs, 0.5));
    P.l5.add(orb(0.15, std(0xf4eef8, { emissive: 0.3 }), bx, by - 0.14, zf + 0.1, 1, 1, 0.5, 14, 10), orb(0.055, std(0x2c1a5e, { emissive: 0.2 }), bx, by - 0.14, zf + 0.17, 1, 1, 0.5));
    items.l5.at = V(X1, by, zf); }
  // Lamina VI: çok biçimli hücreler (iğ biçimli, küçük Pyramidenzellen, yuvarlak); aksonları Thalamus'a gider
  { const [y0, y1] = Y.l6;
    scatter(rnd, 24, X0 + 0.25, X1 - 0.25, y0 + 0.16, y1 - 0.16, 0.36).forEach(([x, yy], i) => {
      if (i % 3 === 0) pyr('l6', x, yy, 0.24, yy + 0.5 + rnd() * 0.3, [[x, yy - 0.12], [x + 0.03, y0 - 0.2], [x - 0.1, y0 - 0.55]]);
      else if (i % 3 === 1) {
        const a = (rnd() - 0.5) * 0.9, c = orb(0.085, nm, x, yy, zf, 0.62, 1.7, 0.5); c.rotation.z = a; body.l6.push(c);
        const ux = -Math.sin(a), uy = Math.cos(a);
        dend.l6.push(rod(V(x + ux * 0.13, yy + uy * 0.13, zs), V(x + ux * 0.42, yy + uy * 0.42, zs), 0.014, dm, 4), rod(V(x - ux * 0.13, yy - uy * 0.13, zs), V(x - ux * 0.4, yy - uy * 0.4, zs), 0.014, dm, 4));
      } else body.l6.push(orb(0.085, nm, x, yy, zf, 1.1, 0.95, 0.5));
    }); }
  for (const k of Object.keys(body)) { if (body[k].length) P[k].add(fuse(body[k], nm)); if (dend[k].length) P[k].add(fuse(dend[k], dm)); if (axon[k]?.length) P[k].add(fuse(axon[k], am)); }
  // beyaz cevher: miyelinli lif demetleri (yatay, hafif dalgalı) ve sıra sıra glia çekirdekleri (Oligodendrozyten)
  { const [y0, y1] = Y.white, fm = std(0xd3bd7c, { emissive: 0.2 }), gm = std(0x4a3a8a, { emissive: 0.2 }), fs = [], ns = [];
    for (let r = 0; r < 7; r++) {
      const yy = y0 + 0.12 + r * (y1 - y0 - 0.26) / 6, pts = [];
      for (let i = 0; i <= 12; i++) pts.push(V(X0 + 0.05 + i * (W - 0.1) / 12, yy + Math.sin(i * 1.1 + r * 1.9) * 0.04, zs));
      fs.push(wire(pts, 0.036, fm, 36, 5));
      for (let i = 0; i < 4; i++) ns.push(orb(0.045, gm, X0 + 0.5 + ((r * 5 + i * 11) % 19) * 0.21, yy + 0.095, zf, 1.2, 0.9, 0.5, 8, 6));
    }
    P.white.add(fuse(fs, fm), fuse(ns, gm)); }
  // Pia mater: damarlı ince bağ dokusu; altında Astrozytenfortsätze'nin oluşturduğu Glia limitans (koyu çizgi). Yüzeyde bir arter
  // ve bir ven; arterin dalı kortekse dik girer
  { const [y0, y1] = Y.pia, gl = std(0x8a76c4, { emissive: 0.22 }), rm = std(0xd43d35, { emissive: 0.25 }), vm = std(0x3f6fd0, { emissive: 0.25 }), fm = std(0xf9d9d6, { emissive: 0.25 }), fs = [], ft = [];
    P.pia.add(box(W + 0.012, 0.1, D + 0.012, gl, 0, y0 + 0.05, 0));
    for (let i = 0; i < 12; i++) ft.push(orb(0.09, gl, X0 + 0.2 + i * (W - 0.4) / 11, y0 + 0.02, zf, 1.9, 0.6, 0.5, 8, 6));   // Endfüße
    const pts = []; for (let i = 0; i <= 12; i++) pts.push(V(X0 + 0.05 + i * (W - 0.1) / 12, y0 + 0.23 + Math.sin(i * 1.5) * 0.03, zs));
    fs.push(wire(pts, 0.02, fm, 36, 4));
    P.pia.add(fuse(ft, gl), fuse(fs, fm));
    P.pia.add(rod(V(-1.25, y1 + 0.09, -zf), V(-1.25, y1 + 0.09, zf + 0.03), 0.15, rm, 14), rod(V(-1.25, y1 + 0.09, zf + 0.031), V(-1.25, y1 + 0.09, zf + 0.04), 0.08, std(0x7a1410, { emissive: 0.1 }), 12));
    P.pia.add(rod(V(0.8, y1 + 0.07, -zf), V(0.8, y1 + 0.07, zf + 0.03), 0.18, vm, 14), rod(V(0.8, y1 + 0.07, zf + 0.031), V(0.8, y1 + 0.07, zf + 0.04), 0.13, std(0x1d2f66, { emissive: 0.1 }), 12));
    P.pia.add(taper([V(-1.25, y1 + 0.02, zf + 0.02), V(-1.22, Y.l2[0], zf + 0.02), V(-1.3, Y.l3[0] + 0.7, zf + 0.02)], 0.045, 0.02, rm, 14, 6)); }
  column(items, layers.map(l => l[0]), X1 + 1.0, -H / 2 - 0.2, H / 2 + 0.2, zf);
  reserve(g, X0, X1 + 3.4, -H / 2 - 0.2, H / 2 + 0.3);
  return { group: g, items, dir: V(0.3, 0.2, 1) };
}

// ---------------------------------------------------------------------------------------------------------------
// 2. basamak: tek bir multipolar nöron. Üstte Perikaryon (ön yarısı saydam: içinde açık renk çekirdek, koyu Nukleolus ve
// Nissl-Schollen), çevresinde dallanan dikenli dendritler; altta Nissl'siz Axonhügel, ondan çıkan akson, akson üstünde
// aralıklı Markscheide segmentleri ve aralarında Ranvier-Schnürringe; uçta bir hedef hücreye yaslanan Endknöpfchen.
// tick: uyarı Initialsegment'te doğar ve boğumdan boğuma atlar (saltatorische Erregungsleitung).
// ---------------------------------------------------------------------------------------------------------------
function neuron() {
  const g = new THREE.Group(), items = {}, rnd = rng(8);
  const S = V(-0.6, 2.3, 0), RX = 0.98, RY = 0.86, RZ = 0.72, YEL = YELLOW;
  // Perikaryon: arka yarısı opak çanak, ön yarısı saydam kabuk (içi görünsün)
  { const P = new THREE.Group();
    P.add(sphere(1, std(0xe9c16c, { side: THREE.BackSide, emissive: 0.24 }), S.x, S.y, S.z, RX, RY, RZ));
    P.add(thru(sphere(1, std(YEL, { opacity: 0.2, emissive: 0.2 }), S.x, S.y, S.z, RX, RY, RZ)));
    g.add(tag(P, 'soma')); items.soma = { at: V(S.x + RX * 0.74, S.y - RY * 0.56, -0.1) }; }
  // çekirdek: büyük, yuvarlak, soluk (ökromatin); içinde koyu, belirgin Nukleolus
  { const P = new THREE.Group();
    P.add(orb(0.4, std(0xf8f1e4, { emissive: 0.32 }), S.x - 0.04, S.y + 0.05, 0.05, 1, 1, 0.9, 20, 14), orb(0.125, std(0x4b2a7a, { emissive: 0.25 }), S.x - 0.02, S.y + 0.03, 0.4, 1, 1, 0.7, 12, 8));
    g.add(tag(P, 'nucleus')); items.nucleus = { at: V(S.x + 0.26, S.y + 0.24, 0.3) }; }
  // dendritler: geniş tabanla başlar, dallandıkça incelir; ikinci ve üçüncü dallarda dikenler (Dornen)
  const dm = std(YEL, { emissive: 0.2 }), dend = [], spines = [], bases = [];
  const grow = (p0, ang, len, r0, depth) => {
    const a1 = ang + (rnd() - 0.5) * 0.5;
    const p1 = V(p0.x + Math.cos(ang) * len * 0.5, p0.y + Math.sin(ang) * len * 0.5, p0.z + (rnd() - 0.5) * 0.16);
    const p2 = V(p1.x + Math.cos(a1) * len * 0.5, p1.y + Math.sin(a1) * len * 0.5, p1.z + (rnd() - 0.5) * 0.16);
    const r1 = r0 * (depth === 2 ? 0.45 : 0.62);
    dend.push(taper([p0, p1, p2], r0, r1, dm, 8, 6));
    if (depth === 0) bases.push([p0, p1, ang, r0]);
    else {
      const n = Math.floor(len / 0.13);
      for (let i = 1; i <= n; i++) {
        const f = i / (n + 0.5), sd = i % 2 ? 1 : -1, q = f < 0.5 ? p0.clone().lerp(p1, f * 2) : p1.clone().lerp(p2, f * 2 - 1);
        const aa = (f < 0.5 ? ang : a1) + sd * Math.PI / 2, rr = r0 + (r1 - r0) * f + 0.035;
        spines.push([q.x + Math.cos(aa) * rr, q.y + Math.sin(aa) * rr, q.z + (rnd() - 0.5) * 0.06]);
      }
    }
    dend.push(orb(r1 * 1.04, dm, p2.x, p2.y, p2.z, 1, 1, 1, 8, 6));   // çatal / uç: tüpün açık ağzını kapatır
    if (depth < 2) for (const sd of [-1, 1]) grow(p2, a1 + sd * (0.32 + rnd() * 0.3), len * 0.74, r1, depth + 1);
    return p2;
  };
  let dAt = null;
  for (const [deg, len] of [[92, 0.72], [136, 0.95], [180, 1.15], [224, 1.05], [46, 0.92], [4, 0.85]]) {
    const a = deg * RAD, end = grow(V(S.x + Math.cos(a) * RX * 0.86, S.y + Math.sin(a) * RY * 0.86, 0), a, len, 0.25, 0);
    if (deg === 46) dAt = end;
  }
  { const P = new THREE.Group();
    P.add(fuse(dend, dm), inst(new THREE.SphereGeometry(0.048, 6, 5), dm, spines));
    g.add(tag(P, 'dendrite')); items.dendrite = { at: V(dAt.x, dAt.y, dAt.z + 0.12) }; }
  // Nissl-Schollen (raues ER): sitoplazmada ve dendritlerin çıkış bölgesinde koyu kümeler; Axonhügel yönünde yok
  { const nm = std(0x5a3e9c, { emissive: 0.25 }), ls = [], used = [], hill = -Math.PI / 2;
    const lump = (x, y, z, r) => { const m = orb(r, nm, x, y, z, 0.8 + rnd() * 0.7, 0.7 + rnd() * 0.5, 0.6 + rnd() * 0.4, 7, 5); m.rotation.z = rnd() * TAU; ls.push(m); used.push([x, y, z]); };
    lump(S.x + 0.66, S.y - 0.08, 0.22, 0.15);
    for (let guard = 0; ls.length < 30 && guard < 900; guard++) {
      const a = rnd() * TAU, q = 0.52 + rnd() * 0.34, x = S.x + Math.cos(a) * q * RX, y = S.y + Math.sin(a) * q * RY, z = (rnd() - 0.4) * 0.5;
      let da = Math.abs(a - (hill + TAU)); da = Math.min(da, TAU - da);
      if (da < 0.66 || used.some(p => Math.hypot(p[0] - x, p[1] - y, p[2] - z) < 0.29)) continue;
      lump(x, y, z, 0.09 + rnd() * 0.06);
    }
    for (const [p0, p1, ang, r0] of bases) for (const f of [0.25, 0.7]) {
      const q = p0.clone().lerp(p1, f), m = orb(0.07, nm, q.x, q.y, q.z + r0 * 0.78, 1.7, 0.75, 0.5, 7, 5); m.rotation.z = ang; ls.push(m);
    }
    g.add(tag(fuse(ls, nm), 'nissl')); items.nissl = { at: V(S.x + 0.66, S.y - 0.08, 0.36) }; }
  // akson ekseni (Axonhügel'in ucundan Telodendron'a); s: yay uzunluğu
  const AX = new THREE.CatmullRomCurve3([V(-0.5, 1.22, 0), V(-0.45, 0.6, 0), V(-0.37, 0, 0), V(-0.2, -1, 0), V(0.02, -2, 0), V(0.2, -3.05, 0)], false, 'centripetal');
  const LEN = AX.getLength(), at = s => AX.getPointAt(Math.min(1, Math.max(0, s / LEN)));
  const sub = (s0, s1, r, mat, radial = 10) => {
    const n = Math.max(3, Math.round((s1 - s0) / 0.12)), pts = []; for (let i = 0; i <= n; i++) pts.push(at(s0 + (s1 - s0) * i / n));
    return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), n * 2, r, radial, false), mat);
  };
  const SEG = [[0.6, 1.28], [1.5, 2.18], [2.4, 3.08], [3.3, 3.98]], NODE = [[1.28, 1.5], [2.18, 2.4], [3.08, 3.3]];
  // Axonhügel ve Initialsegment: Nissl içermez (soluk); aksiyon potansiyeli burada doğar
  { const hm = std(0xf8e3a6, { emissive: 0.3 });
    const parts = [orb(0.5, hm, S.x + 0.03, S.y - RY * 0.8, 0, 1, 0.42, 0.88, 14, 8), taper([V(S.x + 0.03, S.y - RY * 0.8, 0), V(-0.53, 1.42, 0), V(-0.5, 1.2, 0)], 0.5, 0.125, hm, 10, 12), sub(0, 0.62, 0.118, hm)];
    g.add(tag(fuse(parts, hm), 'hillock')); items.hillock = { at: V(-0.36, 1.34, 0.12) }; }
  // akson: tek, ince; boğumlarda ve uçta çıplak görünür; bir yan dal (Kollaterale) verir, uçta dallanır (Telodendron)
  const tips = [V(-0.62, -3.74, 0.1), V(0.3, -3.86, -0.05), V(1.15, -3.78, 0.1)];
  { const am = std(0xc98a2b, { emissive: 0.22 }), end = at(LEN), c = at(2.3), parts = [sub(0.55, LEN, 0.1, am)];
    for (const tp of tips) parts.push(taper([end, V((end.x + tp.x) / 2, -3.4, tp.z / 2), tp], 0.1, 0.08, am, 8, 8));
    parts.push(taper([c, V(c.x - 0.55, c.y - 0.2, 0.1), V(c.x - 1.25, c.y - 0.3, 0.05), V(c.x - 1.9, c.y - 0.8, 0)], 0.09, 0.06, am, 14, 8));
    parts.push(orb(0.1, am, end.x, end.y, end.z, 1, 1, 1, 10, 8));
    g.add(tag(fuse(parts, am), 'axon')); items.axon = { at: V(end.x + 0.1, end.y + 0.12, 0.05) }; }
  // Markscheide: aralıklı segmentler (Internodien), uçları yuvarlak
  { const mm = std(0xf7e8ac, { emissive: 0.26 }), RM = 0.27, parts = [];
    const cap = s => { const p = at(s), tg = AX.getTangentAt(Math.min(1, s / LEN)), m = orb(RM, mm, p.x, p.y, p.z, 1, 0.32, 1, 14, 8); m.rotation.z = Math.atan2(tg.y, tg.x) - Math.PI / 2; return m; };
    for (const [s0, s1] of SEG) parts.push(sub(s0, s1, RM, mm, 14), cap(s0), cap(s1));
    g.add(tag(fuse(parts, mm), 'myelin')); const p = at((SEG[1][0] + SEG[1][1]) / 2); items.myelin = { at: V(p.x + RM, p.y, 0.05) }; }
  // Ranvier-Schnürringe: iki segment arasında çıplak akson; spannungsgesteuerte Na⁺-Kanäle burada yoğun (kırmızı noktalar)
  { const P = new THREE.Group(), rm = std(0xee8a2c, { emissive: 0.3 }), km = std(0xc2281c, { emissive: 0.3 }), tubes = [], beads = [];
    for (const [s0, s1] of NODE) {
      tubes.push(sub(s0 - 0.04, s1 + 0.04, 0.13, rm));
      const p = at((s0 + s1) / 2);
      for (let k = 0; k < 6; k++) beads.push(orb(0.042, km, p.x + Math.cos(k * TAU / 6) * 0.14, p.y + (k % 2 ? 0.04 : -0.04), p.z + Math.sin(k * TAU / 6) * 0.14, 1, 1, 1, 6, 5));
    }
    P.add(fuse(tubes, rm), fuse(beads, km)); g.add(tag(P, 'ranvier'));
    const p = at((NODE[1][0] + NODE[1][1]) / 2); items.ranvier = { at: V(p.x + 0.13, p.y, 0.05) }; }
  // Endknöpfchen: Telodendron dallarının düğme biçimli uçları; hedef hücrenin (gri-mor) yüzeyine yaslanır
  const bm = std(0xe9722e, { emissive: 0.22 });
  { const bs = tips.map(tp => orb(0.24, bm, tp.x, tp.y - 0.05, tp.z, 1.15, 0.75, 1, 14, 10));
    g.add(tag(fuse(bs, bm), 'bouton')); items.bouton = { at: V(tips[2].x + 0.26, tips[2].y - 0.05, 0.12) };
    const target = new THREE.Group();   // hedef hücre (bağlam): gövdesinin üst yüzü ve çekirdeği
    target.add(sphere(1, std(0xa9a1cc, { emissive: 0.18 }), 0.3, -4.7, 0, 2.4, 0.74, 0.85), orb(0.34, std(0x7d72b4, { emissive: 0.2 }), 0.2, -4.78, 0.72, 1.2, 0.8, 0.5, 14, 10));
    g.add(block(target)); }
  column(items, Object.keys(items), 3.3, -4.7, 4.8, 0.3);
  reserve(g, -4.0, 5.7, -5.4, 4.9);
  // canlandırma: uyarı Initialsegment'te doğar, boğumdan boğuma atlar (miyelinli bölümü hızla geçer), uçta Endknöpfchen parlar
  const spark = new THREE.Group();
  { const core = orb(0.15, new THREE.MeshBasicMaterial({ color: 0xfff27a, transparent: true, opacity: 0.95, depthTest: false }), 0, 0, 0, 1, 1, 1, 12, 8);
    const halo = orb(0.34, new THREE.MeshBasicMaterial({ color: 0xffd84a, transparent: true, opacity: 0.3, depthTest: false, depthWrite: false }), 0, 0, 0, 1, 1, 1, 12, 8);
    core.renderOrder = halo.renderOrder = 7; core.userData.noGlow = halo.userData.noGlow = true;
    spark.add(halo, core); g.add(thru(spark)); }
  const stops = [at(0.3), ...NODE.map(n => at((n[0] + n[1]) / 2)), at(LEN - 0.12)], DW = 0.34, JP = 0.12, STEP = DW + JP, FLASH = 0.6, T = stops.length * STEP + FLASH + 1.4;
  const tick = t => {
    const u = t % T, k = Math.floor(u / STEP);
    if (k < stops.length) {
      const f = u - k * STEP;
      if (f < DW || k === stops.length - 1) { spark.position.copy(stops[k]); spark.scale.setScalar(0.75 + 0.55 * Math.sin(Math.min(1, f / DW) * Math.PI)); }
      else { spark.position.lerpVectors(stops[k], stops[k + 1], (f - DW) / JP); spark.scale.setScalar(0.5); }
      spark.visible = true; bm.emissiveIntensity = 0.22;
    } else {
      const f = (u - stops.length * STEP) / FLASH;
      spark.visible = false; bm.emissiveIntensity = f < 1 ? 0.22 + 0.9 * Math.sin(f * Math.PI) : 0.22;
    }
  };
  tick(0);
  return { group: g, items, dir: V(0.2, 0.12, 1), tick };
}

// ---------------------------------------------------------------------------------------------------------------
// 3. basamak: glia hücreleri ve kan-beyin bariyeri. Sağda bir kılcal damarın enine kesiti (ekseni z; katmanlar öne doğru
// kademeli kesik: Endothel ve Tight Junctions, Basalmembran ve Perizyt, en dışta Astrozytenendfüße). Sol üstte yıldız
// biçimli Astrozyt (uzantıları damara ayak verir), sol altta üç aksona birer Internodium saran Oligodendrozyt, sağ altta
// ince dallı Mikroglia, en altta ventrikül yüzünü döşeyen kirpikli Ependymzellen. Her hücre tipi ayrı renkte.
// ---------------------------------------------------------------------------------------------------------------
function glia() {
  const g = new THREE.Group(), items = {}, rnd = rng(13);
  const CX = 1.75, CY = 0.95, ZB = -1.5, A = d => d * RAD;
  const on = (deg, r, z = 0) => V(CX + r * Math.cos(A(deg)), CY + r * Math.sin(A(deg)), z);
  const nucM = std(0x4b2a7a, { emissive: 0.25 });
  // damar boşluğu (bağlam): kan ve bir eritrosit
  { const L = new THREE.Group();
    L.add(rod(V(CX, CY, ZB), V(CX, CY, 0.7), 0.75, std(0x8a1c1a, { emissive: 0.2 }), 28));
    L.add(orb(0.4, std(0xdc3a30, { emissive: 0.28 }), CX - 0.12, CY - 0.1, 0.7, 1, 1, 0.38, 18, 12));
    g.add(block(L)); }
  // Endothel: kesintisiz (penceresiz); iki hücrenin birleştiği yerlerde Tight Junctions (koyu)
  { const P = new THREE.Group(), em = std(0xe57f76, { emissive: 0.22 }), tj = std(0x231d5c, { emissive: 0.3 });
    P.add(fuse([arcSlab(CX, CY, 0.75, 1.0, A(105), A(275), ZB, 0.9, em, 26), arcSlab(CX, CY, 0.75, 1.0, A(285), A(455), ZB, 0.9, em, 26)], em));
    P.add(fuse([arcSlab(CX, CY, 0.7, 1.03, A(95), A(105), ZB, 0.94, tj, 3), arcSlab(CX, CY, 0.7, 1.03, A(275), A(285), ZB, 0.94, tj, 3)], tj));
    const n = orb(0.3, nucM, CX + 0.72 * Math.cos(A(205)), CY + 0.72 * Math.sin(A(205)), 0.72, 0.5, 1.25, 0.6, 12, 8); n.rotation.z = A(205); P.add(n);
    g.add(tag(P, 'endothel')); items.endothel = { at: on(42, 0.88, 0.9) }; }
  // Basalmembran (Endothel'i tümüyle sarar, Perizyt'i içine alır) ve Perizyt
  { const P = new THREE.Group(), bm = std(0xc2569b, { emissive: 0.24 }), pm = std(0x2fa39a, { emissive: 0.24 });
    P.add(fuse([arcSlab(CX, CY, 1.0, 1.1, 0, TAU, ZB, 0.55, bm, 48), arcSlab(CX, CY, 1.36, 1.44, A(287), A(377), ZB, 0.55, bm, 16)], bm));
    P.add(arcSlab(CX, CY, 1.1, 1.36, A(291), A(373), ZB + 0.1, 0.62, pm, 16));
    const n = orb(0.2, std(0x135c58, { emissive: 0.25 }), CX + 1.23 * Math.cos(A(322)), CY + 1.23 * Math.sin(A(322)), 0.62, 0.55, 1.5, 0.5, 12, 8); n.rotation.z = A(322); P.add(n);
    g.add(tag(P, 'pericyte')); items.pericyte = { at: on(346, 1.23, 0.62) }; }
  // Astrozytenendfüße: uzantıların genişlemiş uçları damarı neredeyse tümüyle sarar (Membrana limitans gliae perivascularis)
  const PADS = [[18, 78, 1.14], [82, 142, 1.14], [146, 206, 1.14], [210, 286, 1.14], [290, 374, 1.47]];
  { const fm = std(0xa5e39a, { emissive: 0.24 });
    g.add(tag(fuse(PADS.map(([a0, a1, r0]) => arcSlab(CX, CY, r0, r0 + 0.4, A(a0), A(a1), ZB + 0.15, 0.2, fm, 12)), fm), 'endfeet'));
    items.endfeet = { at: on(52, 1.54, 0.2) }; }
  // Astrozyt: yıldız biçimli gövde; üç uzantısı damara ayak verir, ötekiler dallanarak dokuya dağılır
  { const P = new THREE.Group(), am = std(0x4caf6a, { emissive: 0.22 }), parts = [], AS = V(-1.7, 2.55, 0);
    const proc = (pts, r0, r1, seg = 14) => parts.push(taper(pts, r0, r1, am, seg, 6));
    parts.push(orb(0.5, am, AS.x, AS.y, 0, 1.1, 0.95, 0.85, 16, 12));
    proc([V(AS.x + 0.3, AS.y + 0.12, 0), V(-0.6, 3.02, -0.1), V(0.55, 3.08, -0.2), on(114, 1.5, -0.3)], 0.17, 0.13, 18);
    proc([V(AS.x + 0.35, AS.y - 0.12, 0), V(-0.7, 2.0, -0.1), on(176, 1.5, -0.3)], 0.17, 0.13);
    proc([V(AS.x + 0.15, AS.y - 0.35, 0), V(-1.15, 1.5, -0.1), V(-0.6, 0.5, -0.2), V(0.35, -0.3, -0.3), on(238, 1.5, -0.3)], 0.16, 0.12, 22);
    proc([on(48, 1.5, -0.3), V(3.45, 2.65, -0.2), V(4.05, 3.2, -0.1)], 0.13, 0.17);   // komşu astrositlerin ayak veren uzantıları (kesik)
    proc([on(332, 1.83, -0.3), V(3.8, -0.15, -0.2), V(4.15, -0.5, -0.1)], 0.13, 0.17);
    for (const [deg, len] of [[72, 1.15], [112, 1.3], [152, 1.8], [192, 2.3], [232, 1.7], [268, 1.2]]) {
      const a = A(deg), b = a + (rnd() - 0.5) * 0.5, p0 = V(AS.x + Math.cos(a) * 0.4, AS.y + Math.sin(a) * 0.4, 0);
      const p1 = V(AS.x + Math.cos(a) * (0.4 + len * 0.5), AS.y + Math.sin(a) * (0.4 + len * 0.5), (rnd() - 0.5) * 0.4);
      const p2 = V(p1.x + Math.cos(b) * len * 0.5, p1.y + Math.sin(b) * len * 0.5, (rnd() - 0.5) * 0.5);
      proc([p0, p1, p2], 0.13, 0.03);
      for (const [f, sd] of [[0.45, 1], [0.7, -1], [0.9, 1]]) {
        const q = f < 0.5 ? p0.clone().lerp(p1, f * 2) : p1.clone().lerp(p2, f * 2 - 1), c = a + sd * (0.6 + rnd() * 0.4), l = len * (0.3 + rnd() * 0.15);
        proc([q, V(q.x + Math.cos(c) * l * 0.5, q.y + Math.sin(c) * l * 0.5, q.z), V(q.x + Math.cos(c + sd * 0.3) * l, q.y + Math.sin(c + sd * 0.3) * l, q.z + 0.1)], 0.055, 0.018, 8);
      }
    }
    P.add(fuse(parts, am), orb(0.27, std(0x2b6e45, { emissive: 0.25 }), AS.x, AS.y, 0.3, 1.1, 0.9, 0.6, 14, 10));
    g.add(tag(P, 'astrocyte')); items.astrocyte = { at: V(AS.x + 0.38, AS.y + 0.3, 0.3) }; }
  // Oligodendrozyt: küçük gövde, az sayıda uzantı; her uzantı ayrı bir aksonun bir Internodium'unu sarar (üç akson)
  { const P = new THREE.Group(), om = std(0x5b7fe0, { emissive: 0.24 }), mm = std(0xd6dffb, { emissive: 0.26 }), xm = std(YELLOW, { emissive: 0.2 });
    const O = V(-2.55, -1.45, 0.3), parts = [], sheaths = [], axons = [], RM = 0.24;
    // aksonlar: [y, z, kendi segmenti [x0, x1], uzantının tutunduğu x, komşu segmentler]
    const AXN = [[-0.6, 0, [-3.9, -1.7], -2.8, [[-1.48, -0.2]], 0.05], [-2.3, -0.3, [-3.3, -1.0], -2.1, [[-4.4, -3.52], [-0.78, 0.5]], 0.62], [-2.9, 0.35, [-4.2, -2.0], -3.2, [[-1.78, 0.42]], 0.62]];
    for (const [y, z, own, xa, others, xe] of AXN) {
      axons.push(rod(V(-4.45, y, z), V(xe, y, z), 0.09, xm, 10));
      for (const [x0, x1] of [own, ...others]) sheaths.push(capsule(V(x0, y, z), V(x1, y, z), RM, mm));
      const up = y > O.y ? -1 : 1, ya = y + up * RM;   // uzantı kılıfa gövdeye bakan yandan tutunur
      parts.push(taper([V(O.x, O.y, O.z), V((O.x + xa) / 2 + (z > 0.2 ? -0.35 : 0), (O.y + ya) / 2, z > 0.2 ? 0.6 : (O.z + z) / 2), V(xa, ya, z + (z > 0.2 ? 0.12 : 0))], 0.1, 0.06, om, 12, 6));
      const tg = orb(0.14, om, xa, ya, z + (z > 0.2 ? 0.1 : 0), 2.6, 0.5, 1, 10, 8); parts.push(tg);
    }
    parts.push(taper([V(O.x, O.y, O.z), V(-3.6, -1.32, 0.2), V(-4.45, -1.1, 0.1)], 0.1, 0.07, om, 10, 6));
    parts.push(orb(0.4, om, O.x, O.y, O.z, 1.05, 0.95, 0.9, 16, 12));
    P.add(fuse(parts, om), fuse(sheaths, mm), orb(0.22, nucM, O.x, O.y, O.z + 0.3, 1, 1, 0.6, 14, 10));
    g.add(tag(P, 'oligo'), fuse(axons, xm)); items.oligo = { at: V(O.x + 0.36, O.y + 0.1, O.z + 0.25) }; }
  // Mikroglia: küçük, uzun gövde; ince, kısa yan dallı uzantılar (dinlenirken ramifiziert)
  { const P = new THREE.Group(), mm = std(0xe2622f, { emissive: 0.26 }), parts = [], MG = V(2.85, -2.4, 0.1);
    const b = orb(0.3, mm, MG.x, MG.y, MG.z, 1.55, 0.85, 0.8, 14, 10); b.rotation.z = 0.5; parts.push(b);
    for (const [deg, len] of [[25, 1.05], [98, 0.95], [165, 1.15], [232, 1.0], [305, 0.95]]) {
      const a = A(deg), pts = [V(MG.x + Math.cos(a) * 0.25, MG.y + Math.sin(a) * 0.2, MG.z)];
      for (let i = 1; i <= 3; i++) { const c = a + (rnd() - 0.5) * 0.7; pts.push(V(pts[i - 1].x + Math.cos(c) * len / 3, pts[i - 1].y + Math.sin(c) * len / 3, MG.z + (rnd() - 0.5) * 0.2)); }
      parts.push(taper(pts, 0.08, 0.024, mm, 12, 5));
      for (const [i, sd] of [[1, 1], [2, -1], [2, 1]]) {
        const q = pts[i], c = a + sd * (0.8 + rnd() * 0.5), l = 0.26 + rnd() * 0.18;
        parts.push(taper([q, V(q.x + Math.cos(c) * l, q.y + Math.sin(c) * l, q.z)], 0.042, 0.016, mm, 4, 4));
      }
    }
    const n = orb(0.16, nucM, MG.x, MG.y, MG.z + 0.17, 1.5, 0.85, 0.6, 10, 8); n.rotation.z = 0.5;
    P.add(fuse(parts, mm), n); g.add(tag(P, 'microglia')); items.microglia = { at: V(MG.x + 0.36, MG.y + 0.14, MG.z + 0.18) }; }
  // Ependymzellen: ventrikülü döşeyen tek katlı kübik hücreler; ventriküle bakan (alt) yüzde Kinozilien
  { const P = new THREE.Group(), em = std(0xf3aabe, { emissive: 0.24 }), cm = std(0xfde6ee, { emissive: 0.3 }), cells = [], nucs = [], cil = [];
    const N = 11, x0 = -4.4, EW = 8.6, w = EW / N, yt = -3.55, yb = -4.3, zf = 0.55;
    P.add(box(EW, yt - yb - 0.04, 1.02, std(0xc9708e, { emissive: 0.2 }), x0 + EW / 2, (yt + yb) / 2, 0));
    for (let i = 0; i < N; i++) {
      const xc = x0 + (i + 0.5) * w;
      cells.push(box(w - 0.05, yt - yb, 1.1, em, xc, (yt + yb) / 2, 0));
      nucs.push(orb(0.19, nucM, xc, yt - 0.3, zf, 1, 1, 0.5, 12, 8));
      for (let k = 0; k < 5; k++) for (const z of [0.42, 0.05]) {
        const x = xc - w / 2 + 0.1 + k * (w - 0.2) / 4, tl = Math.sin(x * 1.7 + z * 3) * 0.12;
        cil.push(rod(V(x, yb, z), V(x + tl, yb - 0.36, z), 0.017, cm, 4));
      }
    }
    P.add(fuse(cells, em), fuse(nucs, nucM), fuse(cil, cm)); g.add(tag(P, 'ependym'));
    g.add(thru(box(EW, 0.72, 1.1, std(0x9fd8ff, { opacity: 0.2, emissive: 0.3 }), x0 + EW / 2, yb - 0.36, 0)));   // Liquor (ventrikül)
    items.ependym = { at: V(x0 + EW, -3.9, zf) }; }
  column(items, Object.keys(items), 4.75, -4.9, 3.9, 0.3);
  reserve(g, -4.5, 7.2, -5.0, 4.0);
  return { group: g, items, dir: V(0.2, 0.16, 1) };
}

// ---------------------------------------------------------------------------------------------------------------
// 4. basamak: kimyasal sinaps (kesit; ön yüz z = + kesit yüzüdür). Üstte präsynaptische Endigung (Vesikel, mitokondri),
// zarında aktive Zone ve yanında Ca²⁺-Kanäle; ortada synaptischer Spalt; altta dendrit dikeninin zarında Rezeptoren ve
// hemen altında postsynaptische Dichte; sağda sinapsı saran Astrozytenfortsatz ve geri alım taşıyıcıları.
// tick: aksiyon potansiyeli → Ca²⁺ girişi → Vesikel kaynaşması → aktarıcı aralığı geçer ve reseptöre bağlanır (Na⁺
// girişi) → aktarıcı presinaptik uca ve astrosite geri alınır → yeni Vesikel yanaşır.
// ---------------------------------------------------------------------------------------------------------------
function synapse() {
  const g = new THREE.Group(), items = {}, rnd = rng(31);
  const D = 1.4, zf = D / 2, zc = zf - 0.03, MW = 0.1, YM = 0.42, YP = -0.14, YD = YM + 0.4;   // YM / YP: pre- ve postsinaptik zarın aralığa bakan yüzü; YD: yanaşmış Vesikel
  const mirror = pts => pts.map(p => [-p[0], p[1]]).reverse();
  const yellowM = std(YELLOW, { emissive: 0.22 });
  // präsynaptische Endigung: akson (üstte, kesik) uca doğru genişler; zar koyu, sitoplazma açık
  const R = smooth([[0.8, 4.2], [0.82, 3.5], [1.15, 3.0], [1.95, 2.7], [2.6, 2.15], [2.78, 1.4], [2.68, 0.85], [2.45, 0.52], [2.1, YM]], 28);
  const OUT = [...R, ...mirror(R)], IN = offsetPath(OUT, -MW);
  const hw = y => {   // uç zarının y yüksekliğindeki yarı genişliği
    for (let i = 0; i + 1 < R.length; i++) if (y <= R[i][1] && y >= R[i + 1][1]) return R[i][0] + (R[i + 1][0] - R[i][0]) * (R[i][1] - y) / ((R[i][1] - R[i + 1][1]) || 1);
    return y > R[0][1] ? R[0][0] : R[R.length - 1][0];
  };
  const MITO = [[-1.25, 2.2, 0.42, 1.2], [1.3, 2.3, -0.35, 1.1]];   // [x, y, açı, boy]
  { const P = new THREE.Group(), mitoM = banded([[1, '#e79074'], [0.45, '#a8452f']], 7, 0.2), fm = std(0xdcb96e, { emissive: 0.2 }), fs = [];
    P.add(slab(IN, D - 0.06, std(0xfaedc6, { emissive: 0.24 })), ribbon(OUT, IN, D, yellowM));
    for (const [x, y, a, l] of MITO) {
      const dx = Math.cos(a) * l / 2, dy = Math.sin(a) * l / 2, m = capsule(V(x - dx, y - dy, zc), V(x + dx, y + dy, zc), 0.25, mitoM), uv = m.geometry.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), uv.getX(i));
      P.add(m);
    }
    for (const x of [-0.42, -0.14, 0.14, 0.42]) fs.push(wire([V(x, 4.18, zc + 0.01), V(x * 1.1, 3.6, zc + 0.01), V(x * 1.6, 3.15, zc + 0.01)], 0.02, fm, 10, 4));   // Mikrotubuli / Neurofilamente
    P.add(fuse(fs, fm)); g.add(tag(P, 'terminal')); items.terminal = { at: V(hw(2.45), 2.45, zf) }; }
  // synaptische Vesikel: yedek havuz (InstancedMesh) ve aktif zona yanaşmış beş Vesikel (ortadaki üçü canlandırmada kaynaşır)
  const DX = [-1.2, -0.6, 0, 0.6, 1.2], docked = [];
  { const P = new THREE.Group(), vm = std(0x8fb6ee, { emissive: 0.28 }), pool = [[1.85, 1.3]];
    for (let guard = 0; pool.length < 36 && guard < 4000; guard++) {
      const y = 1.22 + rnd() * 1.7, x = (rnd() * 2 - 1) * (hw(y) - 0.32);
      if (pool.some(p => Math.hypot(p[0] - x, p[1] - y) < 0.37)) continue;
      if (MITO.some(([mx, my, a, l]) => { const c = Math.cos(a), s = Math.sin(a), u = (x - mx) * c + (y - my) * s, v = -(x - mx) * s + (y - my) * c; return Math.abs(u) < l / 2 + 0.2 && Math.abs(v) < 0.45; })) continue;
      pool.push([x, y]);
    }
    P.add(inst(new THREE.SphereGeometry(0.16, 12, 8), vm, pool.map(p => [p[0], p[1], zc])));
    for (const x of DX) { const m = orb(0.16, vm, x, YD, zc + 0.02, 1, 1, 1, 14, 10); docked.push(m); P.add(m); }
    g.add(tag(P, 'vesicle')); items.vesicle = { at: V(1.85, 1.3, zc + 0.16) }; }
  // aktive Zone: zarın yoğun bölgesi; yoğun çıkıntılar arasında Vesikel yanaşır, SNARE-Komplex (pembe) Vesikel'i zara bağlar
  { const P = new THREE.Group(), zm = std(0x5a2848, { emissive: 0.22 }), sm = std(0xe0509a, { emissive: 0.32 }), parts = [box(3.1, 0.23, D + 0.05, zm, 0, YM + 0.105, 0)], sn = [];
    for (const x of [-1.5, -0.9, -0.3, 0.3, 0.9, 1.5]) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.27, 10), zm); c.position.set(x, YM + 0.35, zf - 0.02); c.scale.z = 0.6; parts.push(c); }
    for (const x of DX) for (const sd of [-1, 1]) sn.push(rod(V(x + sd * 0.05, YD - 0.13, zf + 0.03), V(x + sd * 0.15, YM + 0.22, zf + 0.03), 0.024, sm, 5));
    P.add(fuse(parts, zm), fuse(sn, sm)); g.add(tag(P, 'zone')); items.zone = { at: V(1.52, YM + 0.12, zf + 0.03) }; }
  // spannungsgesteuerte Ca²⁺-Kanäle: aktif zonun iki yanında, zarı boydan boya geçen iki parçalı kanal
  { const cm = std(0x4a5bdc, { emissive: 0.3 }), lobes = [];
    for (const x of [-1.92, 1.92]) for (const sd of [-1, 1]) lobes.push(capsule(V(x + sd * 0.095, YM - 0.1, zf), V(x + sd * 0.095, YM + 0.34, zf), 0.09, cm));
    g.add(tag(fuse(lobes, cm), 'calcium')); items.calcium = { at: V(2.02, YM + 0.3, zf + 0.07) }; }
  // synaptischer Spalt: iki zar arasındaki hücre dışı aralık (açık mavi)
  { g.add(tag(box(4.7, YM - YP, D - 0.1, std(0x9bdcff, { opacity: 0.6, emissive: 0.34 }), 0, (YM + YP) / 2, 0), 'cleft')); items.cleft = { at: V(2.3, (YM + YP) / 2, zf - 0.05) }; }
  // postsinaptik hücre (bağlam): dendrit gövdesi ve dikeni (Dorn); zarı mor, sitoplazması soluk
  { const cyt = std(0xe9e3f5, { emissive: 0.24 }), mem = std(0x9a8ccb, { emissive: 0.22 }), P = new THREE.Group();
    const Lp = smooth([[-1.3, -3.42], [-0.9, -3.22], [-0.8, -2.78], [-1.0, -2.35], [-1.9, -1.9], [-2.5, -1.2], [-2.56, -0.62], [-2.36, -0.27], [-2.0, YP]], 28);
    const PO = [...Lp, ...mirror(Lp)], PI = offsetPath(PO, -MW);
    P.add(slab([...PI, [PI[PI.length - 1][0], -3.7], [PI[0][0], -3.7]], D - 0.06, cyt), ribbon(PO, PI, D, mem));
    P.add(box(6.6, 0.72, D - 0.06, cyt, 0, -3.86, 0), box(6.6, MW, D, mem, 0, -4.27, 0), box(2.0, MW, D, mem, -2.3, -3.45, 0), box(2.0, MW, D, mem, 2.3, -3.45, 0));
    g.add(block(P)); }
  // postsynaptische Dichte: zarın hemen altındaki koyu protein yoğunlaşması (reseptörleri yerinde tutar)
  { const pm = std(0x4a305f, { emissive: 0.22 }), parts = [box(3.9, 0.34, D, pm, 0, YP - MW - 0.17, 0)];
    for (let i = 0; i < 12; i++) parts.push(orb(0.11, pm, -1.8 + i * 3.6 / 11, YP - MW - 0.34 - (i % 2) * 0.04, zf - 0.04, 1.3, 1, 0.6, 8, 6));
    g.add(tag(fuse(parts, pm), 'psd')); items.psd = { at: V(1.95, YP - MW - 0.2, zf) }; }
  // Rezeptoren: dört iyonotrop (iki parçalı kanal, pembe) ve bir metabotrop (zarı geçen sarmallar, mor; altında G-Protein)
  const RX = [-1.5, -0.75, 0, 0.75];
  { const P = new THREE.Group(), im = std(0xe0559a, { emissive: 0.3 }), mm = std(0x8a56d6, { emissive: 0.3 }), gm = std(0xf0a030, { emissive: 0.3 }), io = [], me = [], gp = [];
    for (const x of RX) for (const sd of [-1, 1]) io.push(capsule(V(x + sd * 0.095, YP - MW - 0.14, zf), V(x + sd * 0.095, YP + 0.22, zf), 0.09, im));
    for (const [dx, dy] of [[-0.12, 0], [0, 0.05], [0.12, 0]]) me.push(capsule(V(1.5 + dx, YP - MW - 0.1, zf), V(1.5 + dx, YP + 0.14 + dy, zf), 0.065, mm));
    for (const [dx, dy] of [[-0.1, -0.2], [0.07, -0.25], [0.21, -0.17]]) gp.push(orb(0.08, gm, 1.5 + dx, YP - MW + dy, zf + 0.05, 1, 1, 0.8, 10, 8));
    P.add(fuse(io, im), fuse(me, mm), fuse(gp, gm)); g.add(tag(P, 'receptor')); items.receptor = { at: V(1.64, YP + 0.1, zf + 0.06) }; }
  // Astrozytenfortsatz (sağda, sinapsı sarar) ve geri alım taşıyıcıları (turuncu): presinaptik zarda ve astrosit zarında
  const EXIT = [];
  { const P = new THREE.Group(), tm = std(0xf2a22e, { emissive: 0.3 }), ts = [];
    const AP = smooth([[4.0, 2.75], [3.6, 2.5], [3.25, 1.9], [3.08, 1.1], [2.98, 0.45], [2.93, 0.1], [3.0, -0.35], [3.15, -1.0], [3.4, -1.55], [4.0, -1.9]], 32), AI = offsetPath(AP, MW);
    P.add(slab(AI, D - 0.06, std(0xd3efdc, { emissive: 0.24 })), ribbon(AP, AI, D, std(0x4caf6a, { emissive: 0.22 })));
    // taşıyıcı: zarı geçen iki parça ve hücrenin içine bakan ok; p zarın ortası, n dışa bakan birim vektör
    const porter = (o, i) => {
      const p = [(o[0] + i[0]) / 2, (o[1] + i[1]) / 2], l = Math.hypot(o[0] - i[0], o[1] - i[1]), n = [(o[0] - i[0]) / l, (o[1] - i[1]) / l], t = [-n[1], n[0]];
      for (const sd of [-1, 1]) ts.push(capsule(V(p[0] + t[0] * 0.095 * sd - n[0] * 0.21, p[1] + t[1] * 0.095 * sd - n[1] * 0.21, zf), V(p[0] + t[0] * 0.095 * sd + n[0] * 0.21, p[1] + t[1] * 0.095 * sd + n[1] * 0.21, zf), 0.09, tm));
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.2, 10), tm); c.position.set(p[0] - n[0] * 0.44, p[1] - n[1] * 0.44, zf); c.rotation.z = Math.atan2(-n[1], -n[0]) - Math.PI / 2; c.scale.z = 0.6; ts.push(c);
      EXIT.push([p[0] - n[0] * 0.3, p[1] - n[1] * 0.3]);
    };
    const near = (path, y) => path.reduce((b, p, k) => (Math.abs(p[1] - y) < Math.abs(path[b][1] - y) ? k : b), 0);
    const i1 = near(R, 1.05), i2 = near(AP, 0.5);
    porter(OUT[i1], IN[i1]); porter(AP[i2], AI[i2]);
    P.add(fuse(ts, tm)); g.add(tag(P, 'reuptake')); items.reuptake = { at: V(3.5, 1.0, zf) }; }
  column(items, Object.keys(items), 4.6, -3.9, 3.9, zf);
  reserve(g, -3.4, 7.0, -4.4, 4.3);
  // --- canlandırma (yeni nesne yaratılmaz: hazır InstancedMesh'lerin ve beş Vesikel'in konumu değişir) ---
  const ss = x => x * x * (3 - 2 * x), ph = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  const dotGeo = new THREE.SphereGeometry(1, 8, 6);
  const cloud = (n, color, r) => { const m = new THREE.InstancedMesh(dotGeo, basic(color), n); m.frustumCulled = false; m.userData.r = r; g.add(thru(m)); return m; };
  const put = (m, i, x, y, z, s) => { const r = m.userData.r * Math.max(0.001, s); m.setMatrixAt(i, _M.makeScale(r, r, r).setPosition(x, y, z)); };
  const ca = cloud(12, 0xffe45a, 0.06), nt = cloud(18, 0xff7a2f, 0.06), na = cloud(10, 0xbff2ff, 0.05);
  const waveM = new THREE.MeshBasicMaterial({ color: 0xffe45a, transparent: true, opacity: 0.5, depthWrite: false }), wave = box(1, 0.22, D + 0.12, waveM);
  wave.userData.noGlow = true; g.add(thru(wave));
  const FUSE = [1, 2, 3], CYC = 8, zd = zf + 0.12;
  const tick = t => {
    const u = t % CYC;
    // 1) aksiyon potansiyeli: sarı bant aksondan uca iner
    const a = ph(u, 0, 0.9);
    if (a > 0 && a < 1) { const y = 4.1 - 3.3 * a; wave.visible = true; wave.position.y = y; wave.scale.x = 2 * hw(y) + 0.16; waveM.opacity = 0.6 * Math.sin(a * Math.PI); } else wave.visible = false;
    // 2) Ca²⁺ kanallardan içeri girer, yanaşmış Vesikel'e ulaşır
    for (let i = 0; i < 12; i++) {
      const sd = i % 2 ? 1 : -1, f = ph(u, 0.8 + i * 0.08, 1.6 + i * 0.08), x0 = sd * 1.92;
      if (f <= 0 || f >= 1) { put(ca, i, x0, YM, zf, 0); continue; }
      const tx = sd * (i % 4 < 2 ? 1.2 : 0.6), wob = Math.sin(i * 2.3) * 0.14, h = f * 2;
      if (h < 1) put(ca, i, x0 + wob * (1 - h), YM - 0.42 + 0.56 * h, zd, Math.min(1, f * 6));
      else put(ca, i, x0 + (tx - x0) * (h - 1), YM + 0.14 + (YD - YM - 0.08) * (h - 1), zd, Math.min(1, (1 - f) * 6));
    }
    // 3) Vesikel zarla kaynaşır (yassılaşıp açılır); sonra havuzdan yenisi yanaşır
    for (let k = 0; k < FUSE.length; k++) {
      const d = docked[FUSE[k]], f = ph(u, 1.7 + k * 0.12, 2.35 + k * 0.12), r = ph(u, 5.6 + k * 0.2, 6.9 + k * 0.2);
      if (r > 0) { d.position.y = YD + 0.9 * (1 - ss(r)); d.scale.setScalar(Math.min(1, r * 5)); }
      else if (f >= 1) d.scale.setScalar(0.001);
      else { d.position.y = YD - 0.17 * f; d.scale.set(1 + 0.5 * f, 1 - 0.7 * f, 1); }
    }
    // 4) aktarıcı aralığı geçer, reseptöre bağlanır; sonra aralığın kenarından taşıyıcılara gider (geri alım)
    for (let i = 0; i < 18; i++) {
      const k = i % 3, j = Math.floor(i / 3), xv = DX[FUSE[k]], t0 = 2.15 + k * 0.12 + j * 0.05, bind = j < 4;
      const bx = RX[(k + j) % 4] + (j % 2 ? 0.1 : -0.1), by = YP + 0.27, tb = bind ? 4.5 + j * 0.08 : 3.3 + k * 0.2, ex = EXIT[(k + j) % 2];
      let x = xv, y = YM, s = 0;
      if (u >= t0 && u < t0 + 0.8) { const f = ss(ph(u, t0, t0 + 0.8)); x = xv + (j - 2.5) * 0.05 * (1 - f) + (bx - xv) * f; y = YM - 0.04 + (by - YM + 0.04) * f; s = Math.min(1, (u - t0) * 8); }
      else if (u >= t0 + 0.8 && u < tb) { x = bx + (bind ? 0 : Math.sin(u * 3 + i) * 0.08); y = by + (bind ? 0 : 0.07 + Math.sin(u * 4 + i) * 0.04); s = 1; }
      else if (u >= tb) {
        const f = ph(u, tb, tb + 1.3), e = ss(f), mx = 2.3, my = (YM + YP) / 2;
        if (e < 0.6) { x = bx + (mx - bx) * e / 0.6; y = by + (my - by) * e / 0.6; } else { x = mx + (ex[0] - mx) * (e - 0.6) / 0.4; y = my + (ex[1] - my) * (e - 0.6) / 0.4; }
        s = f >= 1 ? 0 : Math.min(1, (1 - f) * 5);
      }
      put(nt, i, x, y, zd, s);
    }
    // 5) iyonotrop reseptör açık: Na⁺ dikene girer (EPSP)
    const w = ph(u, 3.0, 4.7);
    for (let i = 0; i < 10; i++) {
      if (w <= 0 || w >= 1) { put(na, i, RX[i % 4], YP, zf, 0); continue; }
      const f = (u * 1.3 + i * 0.37) % 1;
      put(na, i, RX[i % 4] + Math.sin(f * 5 + i) * 0.07 * f, YP + 0.3 - 1.25 * f, zd, Math.min(1, f * 6, (1 - f) * 4));
    }
    ca.instanceMatrix.needsUpdate = nt.instanceMatrix.needsUpdate = na.instanceMatrix.needsUpdate = true;
  };
  tick(3.6);
  return { group: g, items, dir: V(0.16, 0.14, 1), tick };
}

// ---------------------------------------------------------------------------------------------------------------
// 5. basamak: Kleinhirnrinde, üç katman (bir Folium'dan kesilmiş blok). Ön yüz (z = +) sagittal kesittir: Purkinje dendrit
// ağaçları bu düzlemde yelpaze gibi açılır, Parallelfasern ise bu yüze dik gider ve nokta olarak kesilir. Sağ yan yüz
// (x = +) Folium eksenine koşut kesittir: Körnerzelle aksonu yukarı çıkar, T biçiminde ikiye ayrılır ve Parallelfaser
// olarak yan yana duran Purkinje ağaçlarını (burada kenardan, dar görünür) dik keser. Aşağıdan Kletterfaser (turuncu)
// bir Purkinje hücresinin dendritine sarılır, Moosfaser (yeşil) Stratum granulosum'da Glomeruli yapar; Purkinje
// aksonları Mark'taki Kleinhirnkern'e iner.
// ---------------------------------------------------------------------------------------------------------------
function cerebellum() {
  const g = new THREE.Group(), items = {}, P = {}, rnd = rng(47);
  const W = 6.4, D = 3.6, X0 = -W / 2, X1 = W / 2, zf = D / 2, zs = zf + 0.012, xs = X1 + 0.012;
  const YT = 4.0, Y1 = 1.0, Y2 = 0.3, Y3 = -2.2, YB = -4.0;   // moleculare Y1..YT, purkinjense Y2..Y1, granulosum Y3..Y2, Mark YB..Y3
  for (const [key, y0, y1, col] of [['molecular', Y1, YT, 0xf7dde5], ['purkinje', Y2, Y1, 0xf1d0e1], ['granular', Y3, Y2, 0xdccae9], ['medulla', YB, Y3, 0xf7f1de]]) {
    const p = new THREE.Group(); p.add(box(W, y1 - y0, D, std(col, { emissive: 0.22 }), 0, (y0 + y1) / 2, 0)); P[key] = p; g.add(tag(p, key));
  }
  g.add(block(box(W + 0.02, 0.1, D + 0.02, std(0xeeb2b4, { emissive: 0.2 }), 0, YT + 0.05, 0)));   // Pia mater (bağlam)
  const nucM = std(0xf4eaf6, { emissive: 0.3 }), NUC = [0.15, -3.3];   // Kleinhirnkern'in yeri (Mark'ın içinde)
  // Purkinje-Zellen: tek sıra büyük, armut biçimli gövde; dendrit ağacı tek düzlemde (ön yüz) yelpaze gibi; akson Mark'a iner
  const PX = [-2.1, 0, 2.1], PY = 0.68, trees = [];
  { const pm = std(0x6d3a8e, { emissive: 0.24 }), sm = std(0x9c5eb6, { emissive: 0.24 }), somas = [], dends = [], axons = [], nucs = [];
    PX.forEach((x0, ci) => {
      const r = rng(100 + ci * 7), main = [[x0, PY + 0.3, x0, PY + 0.62]];
      somas.push(orb(0.34, sm, x0, PY, zf, 1, 1.22, 0.5, 16, 12)); nucs.push(orb(0.13, nucM, x0, PY + 0.02, zf + 0.13, 1, 1, 0.5, 10, 8));
      const grow = (x, y, ang, len, rad, depth) => {
        ang = Math.max(0.4, Math.min(Math.PI - 0.4, ang));
        const x2 = Math.max(x0 - 1.02, Math.min(x0 + 1.02, x + Math.cos(ang) * len)), y2 = Math.min(YT - 0.12, y + Math.sin(ang) * len);
        dends.push(rod(V(x, y, zs + 0.01), V(x2, y2, zs + 0.01), rad, pm, 5));
        if (depth <= 2) main.push([x, y, x2, y2]);
        if (depth >= 6 || y2 >= YT - 0.13) return;
        const n = depth < 3 || r() < 0.8 ? 2 : 1, sp = 0.36 + r() * 0.2;
        for (let k = 0; k < n; k++) grow(x2, y2, ang + (n === 1 ? (r() - 0.5) * 0.5 : (k ? 1 : -1) * sp * (0.7 + r() * 0.6)), len * (0.74 + r() * 0.1), Math.max(0.014, rad * 0.72), depth + 1);
      };
      dends.push(rod(V(x0, PY + 0.3, zs + 0.01), V(x0, PY + 0.62, zs + 0.01), 0.085, pm, 6));
      grow(x0, PY + 0.62, Math.PI / 2 + 0.55, 0.72, 0.07, 1); grow(x0, PY + 0.62, Math.PI / 2 - 0.55, 0.72, 0.07, 1);
      trees.push(main);
      const ex = NUC[0] + (ci - 1) * 0.5, ey = NUC[1] + 0.22;
      axons.push(wire([V(x0, PY - 0.4, zs + 0.02), V(x0 + 0.05, Y2 - 0.8, zs + 0.02), V(x0 - 0.04, Y3 + 0.15, zs + 0.02), V(x0 * 0.45 + 0.15, Y3 - 0.55, zs + 0.02), V(ex, ey, zs + 0.02)], 0.028, pm, 30, 5), orb(0.06, pm, ex, ey, zs + 0.02, 1, 1, 0.6, 8, 6));
    });
    // yan yüz: aynı sıranın hücreleri kenardan (ağaç dar bir çizgi olarak görünür)
    for (const z of [-1.1, 0, 1.1]) {
      somas.push(orb(0.3, sm, X1, PY, z, 0.5, 1.22, 0.9, 14, 10)); nucs.push(orb(0.12, nucM, X1 + 0.12, PY + 0.02, z, 0.5, 1, 1, 10, 8));
      dends.push(rod(V(xs, PY + 0.3, z), V(xs, YT - 0.2, z), 0.04, pm, 5));
      for (let k = 0; k < 9; k++) { const y = PY + 0.7 + k * 0.3, w = 0.09 + (k % 3) * 0.03; dends.push(rod(V(xs, y, z - w), V(xs, y + 0.1, z + w), 0.018, pm, 4)); }
      axons.push(rod(V(xs, PY - 0.36, z), V(xs, YB + 0.05, z * 0.8), 0.024, pm, 5));
    }
    P.purkinje.add(fuse(somas, sm), fuse(dends, pm), fuse(axons, pm), fuse(nucs, nucM));
    items.purkinje = { at: V(xs + 0.12, PY, -1.1) }; }
  // Stratum moleculare: hücreden fakir; yüzeye yakın Sternzellen, derinde Korbzellen (aksonu Purkinje gövdelerini sepet gibi sarar)
  { const cm = std(0x3f5fa8, { emissive: 0.26 }), cells = [], lines = [], z = zs + 0.03;
    for (const [x, y] of [[-2.75, 3.3], [-1.0, 3.55], [0.95, 3.25], [2.75, 3.55]]) {
      cells.push(orb(0.1, cm, x, y, zf, 1, 1, 0.5));
      for (let k = 0; k < 5; k++) { const a = k * TAU / 5 + x; lines.push(rod(V(x, y, z), V(x + Math.cos(a) * 0.3, y + Math.sin(a) * 0.3, z), 0.015, cm, 4)); }
    }
    for (const [x, y, xa, xb, ya] of [[-1.05, 1.66, -2.4, 0.22, 1.3], [1.05, 1.74, -0.22, 2.4, 1.36]]) {
      cells.push(orb(0.13, cm, x, y, zf, 1.15, 0.95, 0.5));
      for (const dx of [-0.25, 0.05, 0.3]) lines.push(rod(V(x, y, z), V(x + dx, y + 0.5, z), 0.015, cm, 4));
      lines.push(rod(V(x, y, z), V(x, ya, z), 0.018, cm, 4), rod(V(xa, ya, z), V(xb, ya, z), 0.018, cm, 4));
      for (const px of PX) if (px > xa - 0.3 && px < xb + 0.3) for (const sd of [-1, 1])
        lines.push(wire([V(px + sd * 0.1, ya, z), V(px + sd * 0.44, PY + 0.24, z), V(px + sd * 0.42, PY - 0.2, z), V(px + sd * 0.12, PY - 0.5, z)], 0.018, cm, 14, 4));
    }
    P.molecular.add(fuse(cells, cm), fuse(lines, cm));
    items.molecular = { at: V(xs, 3.72, -1.45) }; }
  // Stratum granulosum: sık, küçük Körnerzellen (InstancedMesh; Glomeruli'nin çevresi boş); birkaç büyük Golgi-Zelle
  const GL = [[0.55, -1.35], [1.3, -0.75], [0.85, -0.2], [-2.45, -1.5], [-1.75, -0.6]], GOLGI = [[-0.85, -0.3], [2.55, -1.25]];
  const TJ = [[-1.05, -0.9, 1.75], [0.2, -1.55, 2.7], [1.2, -0.5, 3.45]];   // yan yüzde aksonu çizilen Körnerzellen: [z, gövde y, T yüksekliği]
  const gm = std(0x4a3890, { emissive: 0.24 });
  { const om = std(0x8a6cc8, { emissive: 0.24 }), cells = [], lines = [], big = [];
    const front = scatter(rnd, 240, X0 + 0.1, X1 - 0.1, Y3 + 0.1, Y2 - 0.09, 0.165, [...GL.map(p => [p[0], p[1], 0.36]), ...GOLGI.map(p => [p[0], p[1], 0.33])]);
    const side = scatter(rnd, 120, -zf + 0.1, zf - 0.1, Y3 + 0.1, Y2 - 0.09, 0.165, TJ.map(p => [p[0], p[1], 0.22]));
    P.granular.add(inst(new THREE.SphereGeometry(0.078, 8, 6), gm, [...front.map(p => [p[0], p[1], zf, 1, 1, 0.5]), ...side.map(p => [X1, p[1], p[0], 0.5, 1, 1])]));
    for (const [x, y] of GOLGI) {
      cells.push(orb(0.2, om, x, y, zf, 1.1, 0.95, 0.5, 14, 10));
      for (const dx of [-0.35, 0.3]) lines.push(rod(V(x, y, zs + 0.02), V(x + dx, Y1 + 0.5, zs + 0.02), 0.016, om, 4));
      for (const a of [3.6, 4.4, 5.4]) lines.push(rod(V(x, y, zs + 0.02), V(x + Math.cos(a) * 0.55, y + Math.sin(a) * 0.55, zs + 0.02), 0.016, om, 4));
    }
    for (const [z, y] of TJ) big.push(orb(0.1, gm, X1, y, z, 0.5, 1, 1, 10, 8));
    P.granular.add(fuse(cells, om), fuse(lines, om), fuse(big, gm));
    items.granular = { at: V(xs, -1.75, -1.45) }; }
  // Parallelfasern = Körnerzelle aksonları: yan yüzde yukarı çıkar ve T biçiminde ikiye ayrılır; ön yüzde kesitleri (noktalar)
  { const P_ = new THREE.Group(), fm = std(0x3f6fe0, { emissive: 0.32 }), lines = [];
    for (const [z, yc, yt] of TJ) lines.push(rod(V(xs, yc + 0.08, z), V(xs, yt, z), 0.03, fm, 5), rod(V(xs, yt, -zf + 0.03), V(xs, yt, zf - 0.03), 0.034, fm, 5), orb(0.06, fm, xs, yt, z, 0.6, 1, 1, 8, 6));
    for (const y of [1.35, 2.1, 2.4, 3.05, 3.75]) lines.push(rod(V(xs, y, -zf + 0.03), V(xs, y, zf - 0.03), 0.026, fm, 5));
    for (const [x, yc, yt] of [[-2.95, -0.7, 2.2], [-1.3, -1.2, 3.0], [0.38, -0.6, 1.95], [1.62, -1.6, 2.6], [3.0, -0.3, 3.3]]) lines.push(rod(V(x, yc, zs), V(x, yt, zs), 0.022, fm, 5), orb(0.065, fm, x, yt, zf, 1, 1, 0.5, 8, 6));
    P_.add(fuse(lines, fm), inst(new THREE.SphereGeometry(0.036, 6, 5), fm, scatter(rnd, 170, X0 + 0.1, X1 - 0.1, Y1 + 0.14, YT - 0.1, 0.2).map(p => [p[0], p[1], zf, 1, 1, 0.5])));
    g.add(tag(P_, 'parallel')); items.parallel = { at: V(xs + 0.03, TJ[1][2], -0.9) }; }
  // Moosfasern (yeşil): Mark'tan gelir, Stratum granulosum'da dallanır ve rozet biçiminde sonlanır (Glomerulus cerebellaris:
  // ortada Moosfaser ucu, çevresinde Körnerzelle dendritleri)
  { const P_ = new THREE.Group(), mm = std(0x2e9e55, { emissive: 0.3 }), im = std(0xf5e9f5, { emissive: 0.28 }), parts = [], isl = [], claws = [], z = zs + 0.03;
    const stem = (pts, r) => parts.push(wire(pts.map(p => V(p[0], p[1], z)), r, mm, 20, 6));
    stem([[1.0, YB], [0.95, -3.0], [0.85, Y3 - 0.1], [0.8, -1.85]], 0.05); stem([[-2.2, YB], [-2.15, -3.0], [-2.2, Y3 - 0.1], [-2.15, -1.95]], 0.05);
    GL.forEach(([x, y], i) => {
      const from = i < 3 ? [0.8, -1.85] : [-2.15, -1.95];
      stem([from, [(from[0] + x) / 2 + (i === 2 ? -0.25 : 0), (from[1] + y) / 2], [x, y - 0.12]], 0.036);
      isl.push(orb(0.29, im, x, y, zf - 0.04, 1, 1, 0.3, 14, 8));
      for (const [dx, dy, s] of [[0, 0, 0.12], [0.11, 0.07, 0.085], [-0.1, 0.08, 0.085], [0.03, -0.12, 0.08], [-0.08, -0.07, 0.07]]) parts.push(orb(s, mm, x + dx, y + dy, zf + 0.02, 1, 1, 0.6, 8, 6));
      for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + 0.7 + i; claws.push(rod(V(x + Math.cos(a) * 0.4, y + Math.sin(a) * 0.4, zs + 0.01), V(x + Math.cos(a) * 0.2, y + Math.sin(a) * 0.2, zs + 0.01), 0.016, gm, 4)); }
    });
    P_.add(fuse(isl, im), fuse(parts, mm), fuse(claws, gm)); g.add(tag(P_, 'mossy')); items.mossy = { at: V(GL[1][0] + 0.2, GL[1][1], zf + 0.06) }; }
  // Kletterfaser (turuncu): Mark'tan gelir, bir Purkinje hücresinin gövdesinin yanından geçip dendrit ağacının ana dallarına sarılır
  { const cm = std(0xe8551f, { emissive: 0.32 }), parts = [], x0 = PX[2], z = zs + 0.05;
    parts.push(wire([[2.66, YB], [2.68, -3.0], [2.64, Y3], [2.58, -1.0], [2.55, 0], [2.52, PY - 0.1], [2.4, PY + 0.34], [x0 + 0.1, PY + 0.42]].map(p => V(p[0], p[1], z)), 0.042, cm, 44, 6));
    for (const [xa, ya, xb, yb] of trees[2]) {
      const L = Math.hypot(xb - xa, yb - ya), n = Math.max(5, Math.round(L / 0.045)), nx = -(yb - ya) / L, ny = (xb - xa) / L, pts = [];
      for (let i = 0; i <= n; i++) { const f = i / n, w = Math.sin(f * L * 21) * 0.075; pts.push(V(xa + (xb - xa) * f + nx * w, ya + (yb - ya) * f + ny * w, z + Math.cos(f * L * 21) * 0.02)); }
      parts.push(wire(pts, 0.027, cm, n * 2, 5), orb(0.05, cm, xb, yb, z, 1, 1, 0.6, 8, 6));
    }
    g.add(tag(fuse(parts, cm), 'climbing')); items.climbing = { at: V(2.55, 0.1, z + 0.04) }; }
  // Mark: miyelinli lifler (açık sarı) ve derinde Kleinhirnkern (Purkinje aksonlarının hedefi)
  { const fm = std(0xd6c184, { emissive: 0.2 }), km = std(0x7a5cbc, { emissive: 0.24 }), lines = [], cells = [], nucs = [];
    for (let i = 0; i < 9; i++) {
      const xb = X0 + 0.35 + i * (W - 0.7) / 8, xt = xb + Math.sin(i * 1.7) * 0.3, pts = [];
      for (let k = 0; k <= 6; k++) pts.push(V(xb + (xt - xb) * k / 6 + Math.sin(k * 1.3 + i) * 0.04, YB + 0.04 + k * (Y3 - YB - 0.08) / 6, zs));
      lines.push(wire(pts, 0.03, fm, 16, 5));
    }
    for (let i = 0; i < 6; i++) lines.push(rod(V(xs, YB + 0.05, -1.5 + i * 0.6), V(xs, Y3 - 0.04, -1.42 + i * 0.6), 0.03, fm, 5));
    P.medulla.add(orb(1, std(0xeadfc8, { emissive: 0.22 }), NUC[0], NUC[1], zf - 0.03, 1.25, 0.56, 0.06, 20, 10));
    for (const [dx, dy] of [[-0.62, 0.02], [-0.05, -0.16], [0.55, 0.05], [0.1, 0.2], [-0.4, -0.25], [0.5, -0.28]]) { cells.push(orb(0.16, km, NUC[0] + dx, NUC[1] + dy, zf, 1.15, 0.95, 0.5, 12, 8)); nucs.push(orb(0.06, nucM, NUC[0] + dx, NUC[1] + dy, zf + 0.07, 1, 1, 0.5, 8, 6)); }
    P.medulla.add(fuse(lines, fm), fuse(cells, km), fuse(nucs, nucM));
    items.medulla = { at: V(xs, -3.2, -1.45) }; }
  column(items, Object.keys(items), X1 + 0.9, YB - 0.3, YT + 0.3, -zf);
  reserve(g, X0, X1 + 3.6, YB - 0.3, YT + 0.4, -zf);
  return { group: g, items, dir: V(0.62, 0.34, 1) };
}

// ---------------------------------------------------------------------------------------------------------------
// 6. basamak: beyin zarları ve Liquor aralıkları (kafatasından kortekse dikey kesit, orta hattın yanında). Üstte
// Schädelknochen (dış ve iç tabula, arada Diploe); altında Dura mater'in iki yaprağı (orta hatta ayrılır: Sinus
// sagittalis superior; iç yaprak aşağı uzanır: Falx cerebri); Arachnoidea ve trabekülleri; Liquor dolu Subarachnoidalraum
// (içinde arter ve ven); beyin yüzeyine yapışık, sulkusa giren Pia mater; altta korteks. Granulationes arachnoideae
// sinüsün içine uzanır; Brückenvene yüzeyel venden sinüse gider; A. meningea media kemik ile Dura arasındadır.
// ---------------------------------------------------------------------------------------------------------------
function meninges() {
  const g = new THREE.Group(), items = {};
  const D = 1.6, zf = D / 2, zs = zf + 0.012, XL = -4, XR = 4, SX = 1.9;   // SX: sinüsün ve Falx'ın ekseni
  const redM = std(0xd43d35, { emissive: 0.26 }), blueM = std(0x3f6fd0, { emissive: 0.26 }), redIn = std(0x7a1410, { emissive: 0.12 }), blueIn = std(0x1d2f66, { emissive: 0.12 });
  // z boyunca giden damar (kesitte halka): duvar + koyu boşluk
  const vessel = (x, y, r, wall, lumen) => [rod(V(x, y, -zf), V(x, y, zf + 0.03), r, wall, 18), rod(V(x, y, zf + 0.031), V(x, y, zf + 0.04), r * 0.62, lumen, 16)];
  // Schädelknochen: Lamina externa, Diploe (süngerimsi; kırmızı ilik boşlukları, Diploevene), Lamina interna
  { const P = new THREE.Group(), cm = std(0xf0e7d0, { emissive: 0.2 }), mm = std(0xab463c, { emissive: 0.22 }), lm = std(0xd8cdb0, { emissive: 0.2 }), holes = [], lines = [], rnd = rng(3);
    P.add(box(8, 0.5, D, cm, 0, 4.05, 0), box(8, 0.7, D, std(0xe3cda8, { emissive: 0.2 }), 0, 3.45, 0), box(8, 0.4, D, cm, 0, 2.9, 0));
    for (const [x, y] of scatter(rnd, 22, XL + 0.2, XR - 0.2, 3.26, 3.64, 0.3)) holes.push(orb(0.11 + rnd() * 0.05, mm, x, y, zf, 1.2 + rnd() * 0.6, 0.85, 0.25, 10, 6));
    for (const z of [-0.45, 0.1, 0.5]) holes.push(orb(0.13, mm, XR, 3.45 + z * 0.2, z, 0.25, 0.85, 1.4, 10, 6));
    for (const y of [4.16, 3.94, 3.0, 2.84]) { const pts = []; for (let i = 0; i <= 10; i++) pts.push(V(XL + 0.05 + i * 0.79, y + Math.sin(i * 1.4 + y * 3) * 0.02, zs)); lines.push(wire(pts, 0.016, lm, 30, 4)); }
    P.add(fuse(holes, mm), fuse(lines, lm), orb(0.17, blueM, -2.3, 3.45, zf, 1.7, 0.9, 0.3, 12, 8));
    g.add(tag(P, 'skull')); items.skull = { at: V(XR, 3.6, zf) }; }
  // Dura mater: Stratum periostale (kemiğe yapışık) ve Stratum meningeale; orta hatta ayrılır (Sinus sagittalis superior,
  // venöz kan), iç yaprak Falx cerebri olarak iki yarım kürenin arasına iner
  { const P = new THREE.Group(), pm = std(0x9db3a6, { emissive: 0.2 }), mm = std(0x83a091, { emissive: 0.2 }), lm = std(0xd4e4da, { emissive: 0.24 }), lines = [];
    P.add(box(8, 0.28, D, pm, 0, 2.56, 0));
    const pieces = [
      [[XL, 2.42], [0.8, 2.42], [0.5, 2.14], [XL, 2.14]], [[0.8, 2.42], [SX, 1.1], [1.68, 0.8], [0.5, 2.14]],
      [[3.0, 2.42], [XR, 2.42], [XR, 2.14], [3.3, 2.14]], [[3.0, 2.42], [3.3, 2.14], [2.12, 0.8], [SX, 1.1]],
      [[1.68, 0.8], [SX, 1.1], [2.12, 0.8], [2.12, -4], [1.68, -4]],
    ];
    P.add(fuse(pieces.map(p => slab(p, D, mm)), mm));
    P.add(slab([[0.8, 2.42], [3.0, 2.42], [SX, 1.1]], D - 0.08, std(0x2c48a6, { emissive: 0.24 })));
    const wavy = (x0, x1, y, k) => { const pts = []; for (let i = 0; i <= 10; i++) pts.push(V(x0 + (x1 - x0) * i / 10, y + Math.sin(i * 1.5 + k) * 0.025, zs)); lines.push(wire(pts, 0.016, lm, 30, 4)); };
    wavy(XL + 0.05, XR - 0.05, 2.62, 0); wavy(XL + 0.05, XR - 0.05, 2.5, 2); wavy(XL + 0.05, 0.45, 2.28, 1); wavy(3.4, XR - 0.05, 2.28, 3);
    for (const x of [1.82, 1.98]) lines.push(wire([V(x, 0.7, zs), V(x + 0.02, -1.5, zs), V(x - 0.02, -3.95, zs)], 0.016, lm, 20, 4));
    P.add(fuse(lines, lm)); g.add(tag(P, 'dura')); items.dura = { at: V(XR, 2.42, zf) }; }
  // beyin yüzeyi (Pia'nın dış çizgisi): geniş sol yarım küre (bir sulkusla) ve Falx'ın öbür yanında dar sağ yarım küre
  const Sm = smooth([[XL, 0.95], [-3.3, 1.0], [-2.6, 0.9], [-2.18, 0.45], [-2.08, -0.3], [-1.9, -0.85], [-1.72, -0.3], [-1.62, 0.45], [-1.2, 0.9], [-0.5, 1.0], [0.3, 0.9], [0.8, 0.45], [0.95, -0.3], [0.95, -1.5], [0.95, -4]], 100);
  const Sr = smooth([[2.85, -4], [2.85, -1.5], [2.86, 0.2], [3.0, 0.75], [3.4, 0.98], [XR, 0.95]], 44);
  const SmIn = offsetPath(Sm, -0.22), SrIn = offsetPath(Sr, -0.22);
  // Arachnoidea'nın iç yüzünde beyin yüzeyindeki noktanın eşleniği (Subarachnoidalraum şeridi bu iki çizginin arasıdır)
  const lerp2 = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  const AmOf = (() => {   // sol yarım küre: üstte düz (y = 1,9), köşede Falx'a doğru eğik, sonra Falx boyunca dik (x = 1,44)
    const i0 = Sm.findIndex(p => p[0] > 0.25), i1 = Sm.findIndex((p, i) => i > i0 && p[1] <= 0.1);
    return (p, i) => (i <= i0 ? [p[0], 1.9] : i >= i1 ? [1.44, p[1]] : (f => (f < 0.8 ? lerp2([0.25, 1.9], [1.44, 0.62], f / 0.8) : lerp2([1.44, 0.62], [1.44, 0.1], (f - 0.8) / 0.2)))((i - i0) / (i1 - i0)));
  })();
  const ArOf = (() => {   // sağ yarım küre: Falx boyunca dik (x = 2,36), köşede eğik, üstte düz
    const i0 = Sr.findIndex(p => p[1] > 0.1) - 1, i1 = Sr.findIndex(p => p[0] >= 3.55);
    return (p, i) => (i <= i0 ? [2.36, p[1]] : i >= i1 ? [p[0], 1.9] : (f => (f < 0.2 ? lerp2([2.36, 0.1], [2.36, 0.62], f / 0.2) : lerp2([2.36, 0.62], [3.55, 1.9], (f - 0.2) / 0.8)))((i - i0) / (i1 - i0)));
  })();
  // korteks ve beyaz cevher (bağlam)
  { const P = new THREE.Group(), cm = std(0xe6c5cf, { emissive: 0.2 }), wm = std(0xf5eddb, { emissive: 0.22 });
    P.add(slab([...SmIn, [XL, -4]], D, cm), slab([...SrIn, [XR, -4]], D, cm));
    P.add(slab([...smooth([[XL - 0.01, -0.2], [-3.55, -0.2], [-3.22, -0.55], [-3.1, -1.2], [-2.85, -1.8], [-1.9, -2.05], [-0.95, -1.8], [-0.72, -1.2], [-0.62, -0.55], [-0.38, -0.2], [-0.12, -0.3], [0, -0.9], [0.02, -2.4], [0.02, -4.01]], 60), [XL - 0.01, -4.01]], D + 0.02, wm));
    P.add(slab([...smooth([[3.72, -4.01], [3.72, -2.2], [3.74, -0.8], [3.84, -0.3], [XR + 0.01, -0.15]], 20), [XR + 0.01, -4.01]], D + 0.02, wm));
    g.add(block(P)); }
  // Pia mater: ince, damarlı; beyin yüzeyine yapışıktır ve sulkusun içine girer
  { const P = new THREE.Group(), pm = std(0xe2707c, { emissive: 0.24 });
    P.add(fuse([ribbon(Sm, SmIn, D + 0.01, pm), ribbon(Sr, SrIn, D + 0.01, pm)], pm));
    P.add(taper([V(-3.0, 1.3, zs + 0.03), V(-3.02, 0.6, zs + 0.03), V(-2.95, -0.1, zs + 0.03)], 0.045, 0.02, redM, 10, 6));   // kortekse giren dal (Pia eşlik eder)
    g.add(tag(P, 'piam')); items.piam = { at: V(XR, 0.84, zf) }; }
  // Arachnoidea mater: Dura'ya içten yaslanır, sulkusun üstünden köprü gibi geçer; trabekülleri Pia'ya uzanır
  { const P = new THREE.Group(), am = std(0xd0a2dc, { emissive: 0.24 }), trab = [];
    const pieces = [
      [[XL, 2.14], [0.5, 2.14], [0.25, 1.9], [XL, 1.9]], [[0.5, 2.14], [1.68, 0.8], [1.44, 0.62], [0.25, 1.9]], [[1.68, 0.8], [1.68, -4], [1.44, -4], [1.44, 0.62]],
      [[3.3, 2.14], [XR, 2.14], [XR, 1.9], [3.55, 1.9]], [[3.3, 2.14], [3.55, 1.9], [2.36, 0.62], [2.12, 0.8]], [[2.12, 0.8], [2.36, 0.62], [2.36, -4], [2.12, -4]],
    ];
    P.add(fuse(pieces.map(p => slab(p, D, am)), am));
    const strand = (a, b, k) => trab.push(wire([V(a[0], a[1], zs + 0.02), V(a[0] + (b[0] - a[0]) * 0.35 + Math.sin(k) * 0.07, a[1] + (b[1] - a[1]) * 0.35 + Math.cos(k) * 0.05, zs + 0.02), V(a[0] + (b[0] - a[0]) * 0.7 - Math.sin(k) * 0.05, a[1] + (b[1] - a[1]) * 0.7, zs + 0.02), V(b[0], b[1], zs + 0.02)], 0.028, am, 14, 5));
    for (const [x, ys] of [[-3.65, 0.99], [-2.45, 0.86], [-1.35, 0.82], [-0.45, 1.0], [0.15, 0.95]]) strand([x, 1.92], [x + 0.08, ys], x * 3);
    for (const y of [-0.9, -2.1, -3.3]) { strand([1.46, y], [0.95, y - 0.12], y); strand([2.34, y + 0.4], [2.85, y + 0.3], y + 1); }
    strand([3.3, 1.64], [3.33, 0.97], 2);
    P.add(fuse(trab, am)); g.add(tag(P, 'arachnoid')); items.arachnoid = { at: V(XR, 2.02, zf) }; }
  // Subarachnoidalraum: Liquor (açık mavi) ve beynin büyük damarları (arter, ven; sulkusun ağzında bir arter)
  { const P = new THREE.Group(), lm = std(0x8fd6ff, { opacity: 0.78, emissive: 0.34 });
    P.add(ribbon(Sm, Sm.map(AmOf), D - 0.04, lm), ribbon(Sr, Sr.map(ArOf), D - 0.04, lm));
    const as = [vessel(-3.0, 1.5, 0.26, redM, redIn), vessel(-1.9, 0.52, 0.19, redM, redIn)], vs = [vessel(-1.0, 1.25, 0.2, blueM, blueIn), vessel(3.74, 1.42, 0.16, blueM, blueIn)];
    P.add(fuse(as.map(v => v[0]), redM), fuse(as.map(v => v[1]), redIn), fuse(vs.map(v => v[0]), blueM), fuse(vs.map(v => v[1]), blueIn));
    g.add(tag(P, 'sas')); items.sas = { at: V(XR, 1.45, zf - 0.02) }; }
  // Granulationes arachnoideae: Arachnoidea'nın Dura'yı geçip sinüsün içine uzanan çıkıntıları (Liquor buradan venöz kana geçer)
  { const vm = std(0xc9c2f2, { emissive: 0.28 }), fm = std(0x58cdf0, { emissive: 0.35 }), parts = [], arrows = [];
    for (const [base, mid, head, r] of [[[0.91, 1.12], [1.33, 1.48], [1.67, 1.77], 0.23], [[3.17, 1.45], [2.75, 1.81], [2.41, 2.1], 0.2]]) {
      parts.push(taper([V(base[0], base[1], zf), V(mid[0], mid[1], zf), V(head[0], head[1], zf)], 0.1, 0.13, vm, 10, 8));
      const dx = head[0] - mid[0], dy = head[1] - mid[1], l = Math.hypot(dx, dy);
      for (const [f, s, k] of [[0, 1, 0], [0.55, 0.72, 0.16], [0.4, 0.66, -0.17]]) parts.push(orb(r * s, vm, head[0] + dx / l * r * f - dy / l * k, head[1] + dy / l * r * f + dx / l * k, zf, 1, 1, 0.55, 12, 8));
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.17, 8), fm); c.position.set(mid[0] - dy / l * 0.2, mid[1] + dx / l * 0.2, zf + 0.06); c.rotation.z = Math.atan2(dy, dx) - Math.PI / 2; c.scale.z = 0.6; arrows.push(c);
    }
    const P = new THREE.Group(); P.add(fuse(parts, vm), fuse(arrows, fm));
    g.add(tag(P, 'villi')); items.villi = { at: V(1.72, 1.82, zf + 0.12) }; }
  // Brückenvene: yüzeyel beyin veninden çıkar, Arachnoidea'yı ve Dura'nın iç yaprağını geçip sinüse açılır
  { const bv = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-1.0, 1.25, zf + 0.02), V(-0.4, 1.5, zf + 0.06), V(0.25, 1.82, zf + 0.06), V(0.72, 2.08, zf + 0.05), V(1.14, 2.25, zf + 0.02)], false, 'centripetal'), 30, 0.13, 10, false), blueM);
    g.add(tag(bv, 'bridging')); items.bridging = { at: V(-0.1, 1.66, zf + 0.19) }; }
  // A. meningea media: kemik ile Dura arasında (kemikte oluğu vardır); küçük bir dalı solda
  { const P = new THREE.Group(), vs = [vessel(3.45, 2.72, 0.27, redM, redIn), vessel(-3.0, 2.72, 0.19, redM, redIn)];
    P.add(fuse(vs.map(v => v[0]), redM), fuse(vs.map(v => v[1]), redIn)); g.add(tag(P, 'meningea')); items.meningea = { at: V(3.72, 2.74, zf + 0.03) }; }
  column(items, ['bridging', 'villi', 'piam', 'sas', 'arachnoid', 'dura', 'meningea', 'skull'], 4.65, -3.9, 4.3, zf, 'start', false);
  reserve(g, XL, 7.2, -4.0, 4.35);
  return { group: g, items, dir: V(0.2, 0.14, 1) };
}

// basamak anahtarı -> kurucu (sıra verideki basamak sırasıdır; anahtarlar SPEC.md'deki gibi sabit)
export const SCENES = {
  // 1. Isocortex, sechs Schichten (ca. 3 mm)
  cortex,
  // 2. Nervenzelle (ca. 50 µm)
  neuron,
  // 3. Gliazellen und Blut-Hirn-Schranke (ca. 30 µm)
  glia,
  // 4. chemische Synapse (ca. 1 µm)
  synapse,
  // 5. Kleinhirnrinde, drei Schichten (ca. 1 mm)
  cerebellum,
  // 6. Hirnhäute und Liquorräume (ca. 5 mm)
  meninges,
};

// sahne etiketlerinin kısa adları (öğe anahtarı -> ad); olmayanlarda verideki ad (la, yoksa de) kullanılır; 30 karakteri
// aşan ad ilk ' (' yerinden kesilir. Dar ekranda (375 px) etiket sütunu sahneyi örtmesin diye adlar kısa tutulur (en çok
// ~27 karakter); tam ad paneldeki listede görünür.
export const LAB = {
  l1: 'I Lamina molecularis', l2: 'II Lamina granularis ext.', l3: 'III Lamina pyramidalis ext.', l4: 'IV Lamina granularis int.', l5: 'V Lamina pyramidalis int.', l6: 'VI Lamina multiformis',
  white: 'Weiße Substanz', pia: 'Pia mater, Glia limitans',
  nucleus: 'Zellkern, Nukleolus', dendrite: 'Dendrit mit Dornen', hillock: 'Axonhügel', myelin: 'Markscheide', ranvier: 'Ranvier-Schnürring', bouton: 'Endknöpfchen',
  astrocyte: 'Astrozyt', endfeet: 'Astrozytenendfüße', oligo: 'Oligodendrozyt', microglia: 'Mikroglia', ependym: 'Ependymzellen', endothel: 'Kapillarendothel', pericyte: 'Perizyt',
  zone: 'Aktive Zone', calcium: 'Ca²⁺-Kanäle', receptor: 'Rezeptoren', psd: 'Postsynaptische Dichte', reuptake: 'Wiederaufnahme',
  mossy: 'Moosfasern', medulla: 'Mark, Kleinhirnkerne',
  dura: 'Dura mater', sas: 'Subarachnoidalraum', villi: 'Granulat. arachnoideae', meningea: 'A. meningea media',
};
// sahnenin neyi çizdiğine dair kısa not (basamak anahtarı -> Türkçe metin): çizim verideki anlatımdan dar olduğunda
export const DRAWN = {
  cortex: tx("Tek sütunda iki korteks tipinin özellikleri birleştirildi: Lamina IV duyusal (granüler) korteksteki gibi belirgin, Lamina V'te motor korteksteki gibi bir Betz hücresi var.", 'One column combines features of two cortex types: Lamina IV is prominent as in sensory (granular) cortex, and Lamina V holds a Betz cell as in motor cortex.'),
  neuron: tx("Perikaryon'un ön yarısı saydam çizildi (çekirdek ve Nissl-Schollen görünsün). Sarı ışık uyarıdır: Initialsegment'te doğar ve boğumdan boğuma atlar.", 'The front half of the Perikaryon is drawn transparent so the nucleus and Nissl-Schollen show. The yellow light is the impulse: it starts at the Initialsegment and jumps from node to node.'),
  glia: tx('Kılcal damar enine kesilmiş, katmanları öne doğru kademeli açılmış olarak çizildi (içten dışa: Endothel, Basalmembran ve Perizyt, Astrozytenendfüße). Oligodendrozyt yalnız üç aksonla gösterildi.', 'The capillary is cut across, its layers stepped open toward the front (inside to outside: Endothel, Basalmembran and Perizyt, Astrozytenendfüße). The Oligodendrozyt is shown with only three axons.'),
  synapse: tx('Uyarıcı (glutamaterg) bir sinaps çizildi. Hareketli noktalar: sarı Ca²⁺, turuncu aktarıcı, açık mavi Na⁺; sarı bant gelen aksiyon potansiyelidir.', 'An excitatory (glutamatergic) synapse is drawn. Moving dots: yellow Ca²⁺, orange transmitter, light blue Na⁺; the yellow band is the arriving action potential.'),
  cerebellum: tx('Blok iki yüzüyle çizildi. Ön yüz sagittal kesittir: Purkinje dendrit ağaçları yelpaze gibi açılır, Parallelfasern nokta olarak kesilir. Sağ yan yüz Folium eksenine koşut kesittir: Parallelfasern boyuna gider (T biçiminde ayrılma), Purkinje ağaçları kenardan dar görünür.', 'The block is drawn with two faces. The front face is a sagittal cut: Purkinje dendritic trees fan out and Parallelfasern are cut as dots. The right side face is cut parallel to the Folium axis: Parallelfasern run lengthwise (T-shaped branching) and the Purkinje trees look narrow, seen edge-on.'),
  meninges: tx('Kesit orta hattan geçer: Sinus sagittalis superior ve Falx cerebri sağda, geniş yarım küre solda. Epidural ve subdural aralık çizilmedi (normalde yoktur; yalnız kanamayla açılır).', 'The cut runs through the midline: Sinus sagittalis superior and Falx cerebri on the right, the wide hemisphere on the left. Epidural and subdural spaces are not drawn (normally absent; they open only with bleeding).'),
};
