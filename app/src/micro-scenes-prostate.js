// Prostatın "Mikro" (histoloji) görünümünün şematik 3B sahneleri (micro-mode.js -> micro-view.js; #m=micro:prostate).
// Dört basamak, büyükten küçüğe: zones (McNeal zonları), gland (bezler ve Stroma), epithel (bez epiteli), disease (BPH ve
// karsinom). Kısa etiket adları için aşağıdaki LAB, çizim notu için DRAWN.
//
// Sahne sözleşmesi (heart-micro-scenes.js ile aynı). Her kurucu { group, items, dir?, tick? } döner:
//  - group: sahnenin kökü (THREE.Group); yerel birim cm, sahne yaklaşık ±5 cm'lik bir kutuya sığar ve +z'den bakılacak
//    biçimde kurulur (micro-view.js sahneyi organın yerine koyar, ilk basamakta geniş ekranda organın yanına 1,35 kat
//    büyüterek; kadrajı sahnenin kutusundan ve etiket sütunlarından hesaplar)
//  - items: { <öğe anahtarı>: { at: Vector3 (parçanın üstündeki nokta), lp?: Vector3 (etiketin yeri; verilirse at'e ince
//    çizgi çekilir), align?: 'start' | 'end' (etiketin sol / sağ kenarı lp'de: sütun) } }. Anahtarlar verideki öğe
//    anahtarlarıyla AYNIDIR (data/work/micro/SPEC.md; tools/micro-keys.mjs; public/data/micro-prostate.json) ve her öğenin
//    bir kaydı olmalıdır: kaydı olmayan öğenin etiketi çıkmaz, sınama (swtest/microcheck.mjs) bunu hata sayar
//  - dir: ilk bakış yönü (sahneden kameraya; varsayılan (0.25, 0.22, 1)); tick(t): saniye cinsinden zamanla canlandırma
//    (verilirse görünüm her karede yeniden çizilir)
// Parçalar tag(obj, anahtar) ile tıklanabilir olur (obj bir Mesh ya da Group; çocukları da sayılır); thru(obj) ile
// işaretlenen saydam kabuklar tıklamada atlanır. Her öğenin parçası, etiketlerin örtmediği bir iç noktasından gerçek fare
// tıklamasıyla seçilebilmelidir (1400x900 ve 375x812; microcheck.mjs her öğe için dener). Parıltı (seçili öğe) tag'li
// nesnenin Mesh'lerini çizer; InstancedMesh parlamaz (micro-kit.js meshesOf), userData.noGlow taşıyan Mesh de.
// Çizimler şematiktir: renkler HE boyamasını andırır (sitoplazma pembe, çekirdek mor, bağ dokusu soluk pembe, düz kas
// kırmızımsı, salgı / lümen açık); zon sahnesi ders kitabı şemalarının renklerini kullanır. Ölçek gerçek değildir.
// Sahneler dar ekrana göre dik biçimlidir (yaklaşık 6 x 8 cm) ve etiketleri sağda tek sütundadır: telefonda etiket
// sütununa yer kalır. Bir sahne dosyası düzenlenirken sınama çalıştırma: geliştirme sunucusu sayfayı yeniler ve sınama
// yarıda düşer.
import * as THREE from 'three';
import { std, basic, V, box, sphere, rod, tag, thru } from './micro-kit.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// ---------------------------------------------------------------------------------------------------------------
// ortak yardımcılar
// ---------------------------------------------------------------------------------------------------------------
const TAU = Math.PI * 2;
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
// çok sayıda küçük elips gövde (çekirdek, tanecik, benek) tek Mesh'te: [x, y, z, r, sx, sy, sz, z ekseninde dönüş]
function blobs(list, mat, ws = 8, hs = 6) {
  return fuse(list.map(([x, y, z, r, sx = 1, sy = 1, sz = 1, rot = 0]) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, ws, hs), mat);
    m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.z = rot;
    return m;
  }), mat);
}
// denetim noktalarından ([x, y]) geçen yumuşak kapalı çizginin n noktası / açık çizginin n + 1 noktası
const loop = (pts, n = 64) => new THREE.CatmullRomCurve3(pts.map(p => V(p[0], p[1], 0)), true, 'centripetal').getSpacedPoints(n).slice(0, n).map(p => [p.x, p.y]);
const path = (pts, n = 24) => new THREE.CatmullRomCurve3(pts.map(p => V(p[0], p[1], 0)), false, 'centripetal').getSpacedPoints(n).map(p => [p.x, p.y]);
const ellipse = (cx, cy, rx, ry, n = 32, rot = 0) => Array.from({ length: n }, (_, i) => { const a = i * TAU / n, x = rx * Math.cos(a), y = ry * Math.sin(a); return [cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]; });
const shapeOf = (pts, holes = []) => { const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))); for (const h of holes) sh.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(p[0], p[1])))); return sh; };
// xy düzleminde çokgen (köşeler [x, y]; holes: iç boşluklar) → z0 .. z1 arasında gövde
function plate(pts, z0, z1, mat, holes = []) {
  const geo = new THREE.ExtrudeGeometry(shapeOf(pts, holes), { depth: z1 - z0, bevelEnabled: false, curveSegments: 1 });
  geo.translate(0, 0, z0);
  return new THREE.Mesh(geo, mat);
}
// çokgen gövde, kenarları hafif yuvarlatılmış (hücre gövdeleri): z0 .. z1
function slab(pts, z0, z1, mat, bevel = 0.04) {
  const geo = new THREE.ExtrudeGeometry(shapeOf(pts), { depth: z1 - z0 - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 1 });
  geo.translate(0, 0, z0 + bevel);
  return new THREE.Mesh(geo, mat);
}
// çokgenin yalnız ön yüzü, z hizasında (kesit yüzündeki bölgeler: taban gövdenin üstüne ince katman olarak biner)
function face(pts, z, mat, holes = []) {
  const m = new THREE.Mesh(new THREE.ShapeGeometry(shapeOf(pts, holes), 1), mat);
  m.position.z = z;
  return m;
}
// iki eşlenik çizgi (aynı sayıda [x, y] noktası) arasında düz şerit, z hizasında; closed: son nokta ilkine bağlanır.
// Her dörtgen doğrudan kurulur: kıvrımlı ince halkalarda (katlantılı epitel) çokgen üçgenlemesine gerek kalmaz.
function strip(a, b, z, mat, closed = false) {
  const n = a.length, m = closed ? n : n - 1, pos = [];
  for (let i = 0; i < m; i++) {
    const j = (i + 1) % n, A = a[i], B = a[j], Q = b[j], E = b[i];
    // dörtgenin sarım yönü ön yüz +z'ye bakacak biçimde seçilir (yoksa iki yüzlü malzemede arka yüz karanlık kalır)
    const area = A[0] * B[1] - B[0] * A[1] + B[0] * Q[1] - Q[0] * B[1] + Q[0] * E[1] - E[0] * Q[1] + E[0] * A[1] - A[0] * E[1];
    if (area >= 0) pos.push(A[0], A[1], z, B[0], B[1], z, Q[0], Q[1], z, A[0], A[1], z, Q[0], Q[1], z, E[0], E[1], z);
    else pos.push(A[0], A[1], z, Q[0], Q[1], z, B[0], B[1], z, A[0], A[1], z, E[0], E[1], z, Q[0], Q[1], z);
  }
  const k = pos.length / 3, nor = new Float32Array(k * 3);
  for (let i = 0; i < k; i++) nor[i * 3 + 2] = 1;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(k * 2), 2));
  return new THREE.Mesh(geo, mat);
}
// kapalı çokgeni w kadar dışa (w < 0: içe) öteler (köşe normali: iki komşunun doğrultusundan)
function grow(pts, w) {
  const n = pts.length; let area = 0;
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
  const s = area > 0 ? 1 : -1;
  return pts.map((p, i) => {
    const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return [p[0] + s * dy / l * w, p[1] - s * dx / l * w];
  });
}
// açık bir yolun yürüyüş yönünün soluna w kadar ötelenmişi (w sayı ya da nokta başına dizi)
function offsetPath(pts, w) {
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, d = Array.isArray(w) ? w[i] : w;
    return [p[0] - dy / l * d, p[1] + dx / l * d];
  });
}
// nokta çokgenin içinde mi
function inside(poly, x, y) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
  }
  return c;
}
// çokgenin içinde, `not` çokgenlerinin dışında, birbirine en az gap uzak n rastgele nokta (kenarlardan pad kadar içeride)
function scatter(rnd, n, poly, not = [], pad = 0.1, gap = 0.22) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const p of poly) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  const out = [];
  for (let t = 0; t < n * 80 && out.length < n; t++) {
    const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0);
    const ok = [[0, 0], [pad, 0], [-pad, 0], [0, pad], [0, -pad]].every(([dx, dy]) => inside(poly, x + dx, y + dy) && !not.some(q => inside(q, x + dx, y + dy)));
    if (ok && out.every(p => Math.hypot(p[0] - x, p[1] - y) > gap)) out.push([x, y]);
  }
  return out;
}
// kapalı çokgenin p noktasına en yakın köşesinin sırası; i0'dan i1'e (dahil) ileri doğru köşeler
const nearest = (poly, p) => poly.reduce((best, q, i) => (Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(poly[best][0] - p[0], poly[best][1] - p[1]) ? i : best), 0);
function arc(poly, i0, i1) { const out = []; for (let i = i0; ; i = (i + 1) % poly.length) { out.push(poly[i]); if (i === i1) break; } return out; }
// ince lif: noktalardan (Vector3) geçen az köşeli tüp
function wire(pts, r, mat, seg = 24, radial = 5) {
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), seg, r, radial, false), mat);
}
// çokgenin arkasında, kenarından başlayıp geriye doğru kapanan kubbe (yarım organın dış yüzü): z0'dan z0 - depth'e
function dome(pts, z0, depth, mat, rings = 7) {
  const n = pts.length, cx = pts.reduce((a, p) => a + p[0], 0) / n, cy = pts.reduce((a, p) => a + p[1], 0) / n, pos = [], idx = [];
  for (let j = 0; j <= rings; j++) {
    const a = j / rings * Math.PI / 2, s = Math.cos(a), z = z0 - depth * Math.sin(a);
    for (const p of pts) pos.push(cx + (p[0] - cx) * s, cy + (p[1] - cy) * s, z);
  }
  for (let j = 0; j < rings; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; idx.push(a, b, a + n, b, b + n, a + n); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
  geo.setIndex(idx); geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}
// sahne içi küçük yazı (yön, harf): saydam zeminli düzlem, tıklamada atlanır; h yazının yüksekliği (cm)
function textPlate(text, h, x, y, z = 0, color = '#eef2f7') {
  const c = document.createElement('canvas'), fs = 64, font = `600 ${fs}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  let q = c.getContext('2d'); q.font = font;
  c.width = Math.ceil(q.measureText(text).width) + 24; c.height = fs + 28;
  q = c.getContext('2d'); q.font = font; q.textAlign = 'center'; q.textBaseline = 'middle';
  q.lineWidth = 8; q.strokeStyle = 'rgba(14, 16, 22, 0.85)'; q.strokeText(text, c.width / 2, c.height / 2 + 2);
  q.fillStyle = color; q.fillText(text, c.width / 2, c.height / 2 + 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(h * c.width / c.height, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  m.position.set(x, y, z);
  return thru(m);
}
// etiket sütunu: anahtarlar parçadaki noktanın yüksekliğine göre sıralanır (çizgiler kesişmesin) ve x hizasında, y0 (alt) ile
// y1 (üst) arasına eşit aralıkla dizilir; align 'start' = sağ sütun, 'end' = sol sütun
function column(items, keys, x, y0, y1, z = 0, align = 'start') {
  const ks = [...keys].sort((a, b) => items[a].at.y - items[b].at.y);
  ks.forEach((k, i) => { items[k].lp = V(x, y0 + (i + 0.5) * (y1 - y0) / ks.length, z); items[k].align = align; });
}
// görünmez köşe parçaları: çerçeveleme kutusu (micro-view.js place: Box3.setFromObject) etiketlerin yerini de içine alsın
function reserve(g, x0, x1, y0, y1, z = 0) {
  for (const [x, y] of [[x0, y0], [x1, y1]]) { const m = box(0.01, 0.01, 0.01, basic(0xffffff), x, y, z); m.visible = false; g.add(thru(m)); }
}
// kesit yüzündeki düz katmanların malzemesi (şeritlerin sarım yönü belirsiz: iki yüzlü)
const flatMat = (c, e = 0.16, opacity = 1) => std(c, { emissive: e, side: THREE.DoubleSide, opacity });
// anahtarlı parça grubu
const part = (parent, key, ...ms) => { const p = new THREE.Group(); p.add(...ms); parent.add(tag(p, key)); return p; };

// ---------------------------------------------------------------------------------------------------------------
// 1. basamak: McNeal zonları. Üstte prostatın orta çizgiden (sagital) kesilmiş yarısı: kesit yüzü öne (+z) bakar, ön
// (ventral) solda, arka (dorsal, rektum yanı) sağda, taban (mesane) üstte, apeks altta. Altta Colliculus seminalis
// hizasından geçen enine (aksiyel) dilim: ventral üstte. İki görünüm aynı renkleri kullanır; bir zona tıklamak ikisinde de
// parlatır. Sagital kesit üretranın açısını, zentrale Zone'nin konisini ve Ductus ejaculatorius'un yolunu; enine dilim
// Transitionalzone'nin iki lobunu, periphere Zone'nin at nalı biçimini ve iki Ductus ejaculatorius'u gösterir.
// ---------------------------------------------------------------------------------------------------------------
function zones() {
  const g = new THREE.Group(), items = {}, rnd = rng(7);
  const C = { cap: 0xba9272, pz: 0xc8d466, pzDot: 0xedf3ae, cz: 0x5c9ade, czDot: 0xb4d5f7, tz: 0xee7d46, tzDot: 0xfcc29c, afms: 0x9a8cb8, afmsLine: 0x7a6c9e,
    lumen: 0xfff1c4, wall: 0xd9982f, col: 0xe2558f, utr: 0x8e2a5c, duct: 0xfcfcf2, ductIn: 0x3c4f78, vas: 0xe9d3a6, bladder: 0xf0c8bc, guide: 0xe6edf5 };
  const M = {};
  for (const k of ['pz', 'pzDot', 'cz', 'czDot', 'tz', 'tzDot', 'afms', 'lumen', 'wall']) M[k] = flatMat(C[k]);
  M.cap = std(C.cap); M.capIn = std(C.cap, { side: THREE.DoubleSide }); M.afmsLine = std(C.afmsLine, { emissive: 0.2 });
  M.col = std(C.col, { emissive: 0.22 }); M.utr = std(C.utr, { emissive: 0.2 }); M.duct = std(C.duct, { emissive: 0.3 }); M.ductIn = std(C.ductIn);
  M.vas = std(C.vas, { emissive: 0.2 });
  // bez dokusunu simgeleyen açık benekler (zonun içinde, öbür bölgelerin dışında)
  const dotsIn = (n, poly, not, z, mat, gap = 0.26) => blobs(scatter(rnd, n, poly, not, 0.1, gap).map(([x, y]) => [x, y, z, 0.05, 1 + rnd() * 0.5, 1 + rnd() * 0.5, 0.2, rnd() * 3]), mat, 7, 5);
  // bezsiz fibromuskuler doku: dalgalı lif çizgileri (çokgenin içinde kalan parçalar)
  const fibres = (lines, poly, z, not = []) => {
    const out = [];
    for (const [a, b, ph] of lines) {
      let run = [];
      for (let i = 0; i <= 28; i++) {
        const u = i / 28, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u + Math.sin(i * 0.9 + ph) * 0.035;
        if (inside(poly, x, y) && inside(poly, x, y + 0.08) && inside(poly, x, y - 0.08) && !not.some(q => inside(q, x + 0.06, y) || inside(q, x - 0.06, y))) run.push(V(x, y, z));
        else { if (run.length > 3) out.push(wire(run, 0.018, M.afmsLine, run.length * 2)); run = []; }
      }
      if (run.length > 3) out.push(wire(run, 0.018, M.afmsLine, run.length * 2));
    }
    return out.length ? fuse(out, M.afmsLine) : new THREE.Group();
  };

  // --- sagital yarı (yerel koordinat: ventral -x, dorsal +x, taban +y) ---
  const k = 0.88, oy = 1.67, ox = -0.15, DS = 0.5, S = new THREE.Group(); S.position.set(ox, oy, 0); S.scale.setScalar(k); g.add(S);
  const sp = (x, y, z = 0.08) => V(x * k + ox, y * k + oy, z * k);
  {
    const O = loop([[-1.5, 2.15], [-0.5, 2.3], [0.9, 2.3], [1.95, 2.05], [2.4, 1.2], [2.35, 0.2], [1.85, -0.9], [0.9, -1.8], [-0.1, -2.28], [-0.95, -2.3], [-1.5, -1.6], [-1.85, -0.55], [-2.0, 0.65], [-1.9, 1.6]], 72);
    const OR = grow(O, 0.18), OG = grow(O, 0.08);
    // Kapsel: kesit yüzünde halka, arkada yarım organın dış yüzü
    part(S, 'capsule', plate(OR, -DS, 0.02, M.cap, [O]), dome(OR, -DS, 1.25, M.capIn));
    // üretranın orta çizgisi: mesane boynundan Colliculus'a (proksimal parça), oradan apekse (distal parça); iki parça arasında
    // yaklaşık 35° açı vardır ve Colliculus bu dirsekte, arka duvardadır. Üretra organın ön üçte birinden geçer
    const UC = path([[-1.15, 3.0], [-1.08, 2.3], [-0.7, 1.3], [-0.3, 0.3], [-0.52, -0.9], [-0.85, -2.3], [-0.88, -2.6]], 60);
    const uw = UC.map(p => 0.15 + 0.06 * Math.exp(-((p[1] - 0.35) ** 2) / 0.25) + 1.8 * Math.max(0, p[1] - 2.5) ** 2);
    const uL = offsetPath(UC, uw), uR = offsetPath(UC, uw.map(w => -w)), uL2 = offsetPath(UC, uw.map(w => w + 0.055)), uR2 = offsetPath(UC, uw.map(w => -w - 0.055));
    const band = [...uL2, ...[...uR2].reverse()];
    // zon sınırları üretranın altına kadar uzanır (üretra üstte çizilir): arada boşluk kalmaz
    const czP = loop([[-0.1, 0.1], [-0.42, 0.85], [-0.75, 1.6], [-1.02, 2.38], [0.5, 2.42], [1.3, 2.33], [1.75, 2.12], [1.45, 1.45], [0.85, 0.72], [0.25, 0.2]], 48);
    const tzP = loop([[-0.5, 0.45], [-0.65, 1.1], [-0.9, 1.8], [-1.15, 1.95], [-1.4, 1.6], [-1.4, 1.0], [-1.2, 0.55], [-0.85, 0.35]], 40);
    const inner = path([[-1.12, 2.45], [-1.2, 1.9], [-1.1, 1.2], [-0.95, 0.6], [-0.62, 0.42], [-0.44, 0.2], [-0.42, -0.3], [-0.55, -1.2], [-0.86, -2.42]], 40);
    const afP = [...inner, ...arc(OG, nearest(OG, [-0.86, -2.4]), nearest(OG, [-1.12, 2.4]))];
    // periphere Zone: taban gövde bütün kesiti doldurur (öbür zonlar üstüne biner); parıltı yalnız görünen bölgeyi çizsin diye
    // taban parlamaz, görünen bölge (arka kenar, apeks, üretranın arka duvarı ve zentrale Zone'nin arka sınırı arası) ayrı yüzdür
    const base = plate(O, -DS, 0.004, M.pz); base.userData.noGlow = true;
    const iy = UC.map((_, i) => i).filter(i => UC[i][1] < 0.12 && UC[i][1] > -2.28).reverse();
    const pzP = [...arc(O, nearest(O, [1.8, 2.1]), nearest(O, [-0.62, -2.3])), ...iy.map(i => uL2[i]), ...arc(czP, nearest(czP, [1.75, 2.12]), nearest(czP, [0.2, 0.16])).reverse()];
    part(S, 'peripheral', base, face(pzP, 0.006, M.pz), dotsIn(48, O, [czP, tzP, afP, band], 0.007, M.pzDot));
    part(S, 'afms', face(afP, 0.008, M.afms), fibres([2.05, 1.6, 1.15, 0.7, 0.25, -0.2, -0.65, -1.1, -1.55, -2.0].map((y, i) => [[-2.2, y - 0.12], [-0.3, y + 0.12], i * 1.7]), afP, 0.02, [band, tzP]));
    part(S, 'central', face(czP, 0.012, M.cz), dotsIn(18, czP, [band], 0.016, M.czDot, 0.3));
    part(S, 'transition', face(tzP, 0.014, M.tz), dotsIn(6, tzP, [band], 0.018, M.tzDot, 0.28));
    // Pars prostatica urethrae: açık lümen ve iki yanında Urothel çizgisi; üstte mesane boynuna doğru genişler
    part(S, 'urethra', strip(uL, uR, 0.026, M.lumen), fuse([strip(uL, uL2, 0.03, M.wall), strip(uR, uR2, 0.03, M.wall)], M.wall));
    // Colliculus seminalis: arka duvardan lümene kabarır; Utriculus prostaticus arkaya-yukarı uzanan kör cep
    part(S, 'colliculus', sphere(0.17, M.col, -0.14, 0.3, 0.035, 0.75, 1.35, 0.5), rod(V(-0.07, 0.36, 0.045), V(0.2, 0.6, 0.045), 0.04, M.utr, 8), sphere(0.04, M.utr, 0.2, 0.6, 0.045));
    // Ductus ejaculatorius: tabanın arkasında Ductus deferens ile Bläschendrüse kanalının birleşmesinden doğar, zentrale Zone'nin
    // içinden öne-aşağı iner ve Colliculus'ta açılır
    const p3 = (pts, z = 0.055) => pts.map(p => V(p[0], p[1], z));
    part(S, 'ejaculatory',
      fuse([wire(p3([[1.1, 2.62], [0.85, 1.8], [0.4, 0.95], [-0.02, 0.44]]), 0.065, M.duct, 32, 8), sphere(0.065, M.duct, -0.02, 0.44, 0.055)], M.duct),
      fuse([wire(p3([[1.1, 2.62], [1.05, 2.85], [0.93, 3.12]]), 0.08, M.vas, 12, 8), wire(p3([[1.1, 2.62], [1.3, 2.8], [1.47, 2.88]]), 0.065, M.vas, 12, 8),
        sphere(0.2, M.vas, 1.65, 2.94, 0.04, 1.1, 0.9, 0.6), sphere(0.15, M.vas, 1.87, 2.76, 0.04, 1, 1, 0.6), sphere(0.08, M.vas, 1.1, 2.62, 0.055)], M.vas));
    // bağlam: mesane boynunun duvarı (soluk, tıklanmaz)
    const bm = std(C.bladder, { opacity: 0.8, emissive: 0.25 });
    for (const c of [path([[-1.6, 2.56], [-2.05, 2.74], [-2.5, 3.02]], 8), path([[-0.6, 2.68], [0.0, 2.72], [0.45, 3.02]], 8)])
      S.add(thru(plate([...offsetPath(c, 0.15), ...offsetPath(c, -0.15).reverse()], -0.34, -0.03, bm)));
    S.add(textPlate('ventral', 0.42, -2.2, -1.75, 0.02), textPlate('dorsal', 0.42, 2.25, -1.5, 0.02), textPlate('Harnblase', 0.36, -1.12, 3.3, 0.02));
    items.ejaculatory = { at: sp(1.1, 2.66, 0.14) };
    items.central = { at: sp(1.0, 1.7) };
    items.capsule = { at: sp(2.5, 0.75, 0.03) };
    items.colliculus = { at: sp(-0.14, 0.3, 0.13) };
    items.urethra = { at: sp(-0.66, -1.4) };
  }

  // --- enine dilim (Colliculus hizası; ventral +y, dorsal -y) ---
  const ay = -2.73, DA = 0.42, A = new THREE.Group(); A.position.set(0, ay, 0); g.add(A);
  const ap = (x, y, z = 0.08) => V(x, y + ay, z);
  {
    const O = loop([[0, 1.5], [1.1, 1.38], [1.95, 0.75], [2.25, -0.15], [1.85, -1.05], [0.95, -1.5], [0, -1.36], [-0.95, -1.5], [-1.85, -1.05], [-2.25, -0.15], [-1.95, 0.75], [-1.1, 1.38]], 72), OR = grow(O, 0.16);
    const afP = loop([[-1.6, 1.02], [-0.8, 0.74], [0, 0.62], [0.8, 0.74], [1.6, 1.02], [1.2, 1.44], [0, 1.6], [-1.2, 1.44]], 40);
    const tzR = loop([[0.2, 0.5], [0.8, 0.66], [1.3, 0.3], [1.15, -0.25], [0.5, -0.3], [0.17, 0.0]], 32), tzL = tzR.map(p => [-p[0], p[1]]);
    const czP = loop([[0, -0.1], [0.5, -0.35], [0.85, -0.78], [0.5, -1.05], [0, -1.1], [-0.5, -1.05], [-0.85, -0.78], [-0.5, -0.35]], 40);
    const ur = ellipse(0, 0.2, 0.37, 0.31, 28);
    part(A, 'capsule', plate(OR, -DA, 0.02, M.cap, [O]));
    // periphere Zone: at nalı (taban gövde parlamaz; görünen bölge ayrı yüz)
    const base = plate(O, -DA, 0.004, M.pz); base.userData.noGlow = true;
    const pzIn = path([[-1.6, 1.02], [-1.08, 0.82], [-1.32, 0.3], [-1.15, -0.28], [-0.85, -0.8], [-0.5, -1.07], [0, -1.12], [0.5, -1.07], [0.85, -0.8], [1.15, -0.28], [1.32, 0.3], [1.08, 0.82], [1.6, 1.02]], 48);
    part(A, 'peripheral', base, face([...arc(O, nearest(O, [1.64, 1.03]), nearest(O, [-1.64, 1.03])), ...pzIn], 0.006, M.pz), dotsIn(34, O, [afP, tzR, tzL, czP, ur], 0.007, M.pzDot));
    part(A, 'afms', face(afP, 0.008, M.afms), fibres([[[-1.5, 1.2], [1.5, 1.2], 0], [[-1.3, 0.98], [1.3, 0.98], 2], [[-0.8, 0.8], [0.8, 0.8], 4], [[-1.0, 1.4], [1.0, 1.4], 5]], afP, 0.02));
    part(A, 'central', face(czP, 0.012, M.cz), dotsIn(7, czP, [ellipse(0.2, -0.52, 0.16, 0.16, 12), ellipse(-0.2, -0.52, 0.16, 0.16, 12)], 0.016, M.czDot, 0.3));
    part(A, 'transition', face(tzR, 0.014, M.tz), face(tzL, 0.014, M.tz), dotsIn(5, tzR, [ur], 0.018, M.tzDot, 0.3), dotsIn(5, tzL, [ur], 0.018, M.tzDot, 0.3));
    part(A, 'urethra', face(ur, 0.026, M.wall), face(ellipse(0, 0.2, 0.3, 0.24, 28), 0.03, M.lumen));
    part(A, 'colliculus', sphere(0.13, M.col, 0, 0.09, 0.035, 1.05, 1, 0.5));
    part(A, 'ejaculatory', fuse([-0.2, 0.2].map(x => rod(V(x, -0.52, -0.1), V(x, -0.52, 0.05), 0.095, M.duct, 16)), M.duct), fuse([-0.2, 0.2].map(x => rod(V(x, -0.52, 0), V(x, -0.52, 0.056), 0.045, M.ductIn, 12)), M.ductIn));
    A.add(textPlate('ventral', 0.36, -2.0, 1.5, 0.02), textPlate('dorsal', 0.36, -2.0, -1.55, 0.02));
    items.afms = { at: ap(0.9, 1.15) };
    items.transition = { at: ap(0.8, 0.2) };
    items.peripheral = { at: ap(1.7, -0.65) };
  }

  // dilimin hizası: sagital kesitin iki yanında kesit işareti, soldan enine dilime inen kesikli çizgi ve ok
  { const gm = basic(C.guide), ys = 0.3 * k + oy, xl = -2.66, segs = [rod(V(xl, ys, 0.05), V(xl + 0.34, ys, 0.05), 0.022, gm, 6), rod(V(2.25, ys, 0.05), V(2.6, ys, 0.05), 0.022, gm, 6)];
    for (let y = ys - 0.12; y > ay + 0.2; y -= 0.26) segs.push(rod(V(xl, y, 0.05), V(xl, Math.max(y - 0.15, ay), 0.05), 0.016, gm, 5));
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.17, 10), gm); head.rotation.z = -Math.PI / 2; head.position.set(xl + 0.1, ay, 0.05); segs.push(head);
    g.add(thru(fuse(segs, gm))); }

  column(items, Object.keys(items), 3.05, -4.4, 4.4, 0.1);
  reserve(g, -2.8, 5.2, -4.45, 4.75);
  return { group: g, items, dir: V(0.3, 0.2, 1) };
}

// ---------------------------------------------------------------------------------------------------------------
// 2.-4. basamağın ortak parçaları (HE görünümü)
// ---------------------------------------------------------------------------------------------------------------
const HE = { stroma: 0xf4cbd2, fibre: 0xe59db0, cyto: 0xe488a6, apical: 0xf4b9c8, lumen: 0xfdf1f2, secret: 0xf9d9df, nuc: 0x4b2a7a, basal: 0x33205c, muscle: 0xd9667f, band: 0xecaab8,
  rbc: 0xcf3a30, amyA: 0xdc6c8a, amyB: 0xf7b3bc, vessel: 0xd4607a, endo: 0xb5486c, blood: 0xfde4e0 };
// katlantılı bez kesitinin bazal sınırı (kapalı çokgen): elips üzerinde hafif dalgalı çizgi; folds: [açı, derinlik (yarıçapın
// oranı), yarı genişlik (rad)] lümene doğru giren Stroma parmakları (papiller katlantılar)
function acinusPts(cx, cy, rx, ry, folds, ph = 0, n = 180) {
  return Array.from({ length: n }, (_, i) => {
    const a = i * TAU / n; let r = 1 + 0.05 * Math.sin(3 * a + ph) + 0.035 * Math.sin(5 * a + ph * 2);
    for (const [fa, d, w] of folds) { const u = Math.atan2(Math.sin(a - fa), Math.cos(a - fa)) / w; r -= d * Math.exp(-u * u); }
    return [cx + rx * r * Math.cos(a), cy + ry * r * Math.sin(a)];
  });
}
// Bez epiteli (kesit yüzünde, z hizasında): bazal sınır çokgeni `base`, epitel kalınlığı t. Dönen listeler çağıran tarafından
// birleştirilir: lumen (dolgu yüzü), cyto / apical (iki tonlu epitel şeridi: bazalde koyu, apikalde açık pembe), nuc (bazale
// yakın, hücre eksenine koşut oval çekirdekler; shape: çekirdeğin boy / en oranları), bas (Basalmembran'a yaslı yassı Basalzellen
// çekirdekleri; basal: false ise yok: karsinom)
function epithelium(base, t, z, M, { step = 0.15, basalStep = 0.4, nr = 0.045, basal = true, split = 0.55, shape = [1.6, 0.85] } = {}) {
  const inn = grow(base, -1).map((q, i) => [q[0] - base[i][0], q[1] - base[i][1]]);
  const at = (i, d) => [base[i][0] + inn[i][0] * d, base[i][1] + inn[i][1] * d];
  const mid = base.map((_, i) => at(i, t * split)), top = base.map((_, i) => at(i, t));
  const out = { lumen: [face(base, z, M.lumen)], cyto: [strip(base, mid, z + 0.006, M.cyto, true)], apical: [strip(mid, top, z + 0.006, M.apical, true)], nuc: [], bas: [] };
  let run = step / 2, runB = 0;
  for (let i = 0; i < base.length; i++) {
    const j = (i + 1) % base.length, a = Math.atan2(inn[i][1], inn[i][0]);
    const d = Math.hypot(base[j][0] - base[i][0], base[j][1] - base[i][1]);
    run += d; runB += d;
    if (run >= step) { run = 0; const p = at(i, t * 0.42); out.nuc.push([p[0], p[1], z + 0.012, nr, shape[0], shape[1], 0.5, a]); }
    if (basal && runB >= basalStep) { runB = 0; const p = at(i, t * 0.09); out.bas.push([p[0], p[1], z + 0.014, nr * 0.8, 0.6, 1.5, 0.5, a]); }
  }
  return out;
}
// Corpus amylaceum: eşmerkezli katmanlı cisimcik (iç içe, öne doğru hafif yükselen diskler; iki renk sırayla)
function corpus(x, y, r, z, A, B, mA, mB) {
  for (let i = 0; i < 5; i++) (i % 2 ? B : A).push(rod(V(x, y, z - 0.01), V(x, y, z + 0.012 + i * 0.012), r * (1 - i * 0.19), i % 2 ? mB : mA, 20));
}
// yol üzerindeki s uzaklığındaki nokta ve doğrultu: [x, y, açı]
function along(c, s) {
  let i = 0;
  for (; i < c.length - 2; i++) { const d = Math.hypot(c[i + 1][0] - c[i][0], c[i + 1][1] - c[i][1]); if (s <= d) break; s -= d; }
  const a = c[i], b = c[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = s / l;
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[1] - a[1], b[0] - a[0])];
}
const lengthOf = c => c.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - c[i][0], p[1] - c[i][1]), 0);

// ---------------------------------------------------------------------------------------------------------------
// 2. basamak: bezler ve Stroma (HE görünümünde doku bloğu; ön yüz kesit yüzüdür). Pembe fibromuskuler Stroma'nın içinde
// katlantılı lümenli dört bez uç parçası (bazale yakın mor çekirdek sırası, altında yassı Basalzellen), sol alttaki bezden
// alt kenara inen bir Ausführungsgang, lümenlerde eşmerkezli katmanlı Corpora amylacea, bezlerin arasında düz kas demetleri
// (iğ biçimli hücreler, puro biçimli çekirdekler), altta bir sinir demeti, bir arteriyol ve bir venül.
// ---------------------------------------------------------------------------------------------------------------
function gland() {
  const g = new THREE.Group(), items = {}, rnd = rng(23);
  const W = 6.4, H = 7.6, D = 0.8, zf = D / 2, z = i => zf + 0.006 * i;
  const M = { stroma: std(HE.stroma, { emissive: 0.2 }), fibre: std(HE.fibre, { emissive: 0.2 }), cyto: flatMat(HE.cyto), apical: flatMat(HE.apical), lumen: flatMat(HE.lumen, 0.22), secret: flatMat(HE.secret, 0.22),
    nuc: std(HE.nuc, { emissive: 0.25 }), basal: std(HE.basal, { emissive: 0.2 }), muscle: std(HE.muscle, { emissive: 0.16 }), band: flatMat(HE.band), rbc: std(HE.rbc, { emissive: 0.25 }),
    amyA: std(HE.amyA, { emissive: 0.2 }), amyB: std(HE.amyB, { emissive: 0.22 }), vessel: flatMat(HE.vessel), endo: flatMat(HE.endo), blood: flatMat(HE.blood, 0.22) };
  // bez uç parçaları: sol üst (büyük), sağ orta (büyük), sol alt (kanala açılır), sağ üst (küçük)
  const G = [
    acinusPts(-1.35, 2.2, 1.5, 1.2, [[0.5, 0.38, 0.17], [1.9, 0.42, 0.15], [3.3, 0.38, 0.18], [4.4, 0.4, 0.16], [5.5, 0.34, 0.15]], 0.3),
    acinusPts(1.45, 0.0, 1.45, 1.4, [[0.2, 0.4, 0.16], [1.3, 0.48, 0.14], [2.5, 0.44, 0.17], [3.6, 0.38, 0.15], [4.6, 0.46, 0.15], [5.6, 0.4, 0.16]], 1.1),
    acinusPts(-1.85, -1.45, 1.05, 1.0, [[0.9, 0.4, 0.2], [2.6, 0.42, 0.18], [4.1, 0.34, 0.2]], 2.0),
    acinusPts(2.1, 2.95, 0.85, 0.65, [[1.0, 0.35, 0.2], [3.4, 0.4, 0.2], [5.2, 0.3, 0.2]], 0.7, 120),
  ];
  // Ausführungsgang: sol alttaki bezin lümeninden alt kenara (üretra yönü); düz lümenli, iki sıralı epitelli boru
  const dc = path([[-1.7, -2.15], [-1.5, -2.75], [-1.1, -3.3], [-1.0, -3.6], [-1.0, -3.76]], 20);
  const off = w => [offsetPath(dc, w), offsetPath(dc, -w)], dl = off(0.13), dm = off(0.22), dw = off(0.31);
  const ductIn = [...offsetPath(dc, 0.2), ...offsetPath(dc, -0.2).reverse()], ductOut = [...dw[0], ...[...dw[1]].reverse()];
  { const E = { lumen: [], cyto: [], apical: [], nuc: [], bas: [] };
    G.forEach((b, i) => {
      const e = epithelium(b, 0.24, z(1), M);
      if (i === 2) for (const k of ['nuc', 'bas']) e[k] = e[k].filter(n => !inside(ductIn, n[0], n[1]));   // kanalın ağzında epitel açılır
      for (const k in E) E[k].push(...e[k]);
    });
    // lümende soluk salgı
    const sec = [[-0.75, 2.75, 0.3, 0.2, 0.4], [-2.0, 1.75, 0.26, 0.18, -0.3], [0.95, -0.7, 0.3, 0.2, 0.5], [2.05, -0.55, 0.24, 0.16, -0.4], [2.15, 2.95, 0.2, 0.13, 0]].map(([x, y, rx, ry, rot]) => face(ellipse(x, y, rx, ry, 16, rot), z(1) + 0.003, M.secret));
    part(g, 'acinus', fuse(E.lumen, M.lumen), fuse(sec, M.secret), fuse(E.cyto, M.cyto), fuse(E.apical, M.apical), blobs(E.nuc, M.nuc), blobs(E.bas, M.basal));
    const c = grow(G[1], -0.12); items.acinus = { at: V(c[169][0], c[169][1], z(4)) }; }
  { const nuc = [], bas = [];
    for (const s of [0, 1]) for (let i = 3; i < dc.length; i++) {
      const a = dl[s][i], b = dw[s][i], ang = Math.atan2(a[1] - b[1], a[0] - b[0]);
      if (i % 2) nuc.push([a[0] + (b[0] - a[0]) * 0.55, a[1] + (b[1] - a[1]) * 0.55, z(4) + 0.008, 0.042, 1.5, 0.85, 0.5, ang]);
      if (i % 4 === 0) bas.push([a[0] + (b[0] - a[0]) * 0.9, a[1] + (b[1] - a[1]) * 0.9, z(4) + 0.01, 0.034, 0.6, 1.5, 0.5, ang]);
    }
    part(g, 'duct', strip(dl[0], dl[1], z(3), M.lumen), fuse([0, 1].map(s => strip(dl[s].slice(3), dm[s].slice(3), z(4), M.apical)), M.apical),
      fuse([0, 1].map(s => strip(dm[s].slice(3), dw[s].slice(3), z(4), M.cyto)), M.cyto), blobs(nuc, M.nuc), blobs(bas, M.basal));
    items.duct = { at: V(-1.0, -3.6, z(5)) }; }
  // Corpora amylacea: lümende, eşmerkezli katmanlı
  { const A = [], B = [];
    for (const [x, y, r] of [[-1.42, 2.22, 0.28], [1.5, -0.12, 0.33], [1.98, 0.6, 0.16], [-1.9, -1.38, 0.2]]) corpus(x, y, r, z(3), A, B, M.amyA, M.amyB);
    part(g, 'amylacea', fuse(A, M.amyA), fuse(B, M.amyB));
    items.amylacea = { at: V(1.72, -0.12, z(3) + 0.05) }; }
  // düz kas demetleri: bezlerin arasında, bezleri sarar; iğ biçimli hücreler yarım boy kaydırılmış sıralarda
  const bandPolys = [];
  { const cells = [], nuc = [], bands = [];
    for (const [c, rows] of [[path([[-3.15, 0.25], [-1.9, 0.3], [-0.8, 0.5], [0.05, 1.2], [0.6, 2.2], [0.7, 3.2], [0.72, 3.78]], 60), 3], [path([[-0.6, -1.0], [-0.15, -1.75], [1.0, -1.95], [2.2, -1.85], [3.15, -1.6]], 40), 3], [path([[-3.15, -2.95], [-2.5, -3.2], [-1.95, -3.6]], 14), 2]]) {
      const hw = rows * 0.085 + 0.03, L = offsetPath(c, hw), R = offsetPath(c, -hw), len = lengthOf(c);
      bands.push(strip(L, R, z(1), M.band)); bandPolys.push([...L, ...[...R].reverse()]);
      for (let r = 0; r < rows; r++) for (let s = 0.36 + (r % 2) * 0.31; s < len - 0.3; s += 0.62) {
        const [x, y, a] = along(c, s), o = (r - (rows - 1) / 2) * 0.17, px = x - Math.sin(a) * o, py = y + Math.cos(a) * o;
        cells.push([px, py, z(2), 0.1, 3.2, 0.7, 0.25, a]); nuc.push([px, py, z(3) + 0.01, 0.034, 3.1, 0.8, 0.6, a]);
      }
    }
    part(g, 'smooth', fuse(bands, M.band), blobs(cells, M.muscle), blobs(nuc, M.nuc));
    items.smooth = { at: V(2.6, -1.74, z(5)) }; }
  // kan damarları: arteriyol (kalın kas duvarı, yuvarlak lümen) ve venül (ince duvar, geniş yassı lümen); içlerinde eritrositler
  const AV = [1.75, -3.05], VV = [2.65, -2.95];
  { const ringS = (cx, cy, r0, r1, e, rot, zz, mat) => strip(ellipse(cx, cy, r0, r0 * e, 28, rot), ellipse(cx, cy, r1, r1 * e, 28, rot), zz, mat, true);
    const wall = [ringS(AV[0], AV[1], 0.3, 0.165, 1, 0, z(2), M.vessel), ringS(VV[0], VV[1], 0.44, 0.385, 0.62, 0.2, z(2), M.vessel)], endo = [ringS(AV[0], AV[1], 0.165, 0.135, 1, 0, z(2), M.endo)];
    const lum = [face(ellipse(AV[0], AV[1], 0.135, 0.135, 20), z(2), M.blood), face(ellipse(VV[0], VV[1], 0.385, 0.385 * 0.62, 28, 0.2), z(2), M.blood)], nuc = [], rbc = [];
    for (let i = 0; i < 7; i++) { const a = i * TAU / 7; nuc.push([AV[0] + 0.235 * Math.cos(a), AV[1] + 0.235 * Math.sin(a), z(3), 0.03, 2.4, 0.7, 0.5, a + Math.PI / 2]); }
    for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.5; nuc.push([AV[0] + 0.14 * Math.cos(a), AV[1] + 0.14 * Math.sin(a), z(3), 0.024, 1.8, 0.7, 0.5, a + Math.PI / 2]); }
    for (const [x, y] of ellipse(VV[0], VV[1], 0.375, 0.375 * 0.62, 5, 0.2)) nuc.push([x, y, z(3), 0.026, 1.9, 0.7, 0.5, Math.atan2(y - VV[1], x - VV[0]) + Math.PI / 2]);
    for (const [dx, dy] of [[-0.05, 0.04], [0.05, 0.03], [0, -0.06]]) rbc.push([AV[0] + dx, AV[1] + dy, z(3), 0.042, 1, 1, 0.4]);
    for (const [dx, dy] of [[-0.24, -0.06], [-0.12, 0.06], [0, -0.04], [0.1, 0.1], [0.2, 0.02], [0.08, -0.1], [-0.1, -0.12], [0.27, 0.12]]) rbc.push([VV[0] + dx, VV[1] + dy, z(3), 0.042, 1, 1, 0.4]);
    part(g, 'vessel', fuse(wall, M.vessel), fuse(endo, M.endo), fuse(lum, M.blood), blobs(nuc, M.nuc), blobs(rbc, M.rbc));
    items.vessel = { at: V(VV[0] + 0.2, VV[1] + 0.02, z(4)) }; }
  // sinir demeti: Perineurium halkasının içinde dalgalı sinir lifleri ve Schwann hücresi çekirdekleri
  const NV = [0.55, -2.72], nrot = -0.15;
  { const pm = flatMat(0xc98496), im = flatMat(0xf7e6c6, 0.22), am = std(0xd4ae78, { emissive: 0.2 });
    const tr = (u, v) => [NV[0] + u * Math.cos(nrot) - v * Math.sin(nrot), NV[1] + u * Math.sin(nrot) + v * Math.cos(nrot)], ax = [], nuc = [];
    for (let j = -2; j <= 2; j++) {
      const v0 = j * 0.11, hl = 0.52 * Math.sqrt(1 - (v0 / 0.36) ** 2), pts = [];
      for (let i = 0; i <= 10; i++) { const p = tr(-hl + i * hl / 5, v0 + Math.sin(i * 1.5 + j) * 0.028); pts.push(V(p[0], p[1], z(3))); }
      ax.push(wire(pts, 0.016, am, 20));
    }
    for (const [u, v] of [[-0.28, 0.06], [0.08, -0.1], [0.3, 0.12], [-0.05, 0.2], [0.2, -0.2], [-0.32, -0.14]]) { const p = tr(u, v); nuc.push([p[0], p[1], z(3) + 0.008, 0.03, 2.2, 0.65, 0.5, nrot]); }
    part(g, 'nerve', face(ellipse(NV[0], NV[1], 0.62, 0.4, 32, nrot), z(2), im), strip(ellipse(NV[0], NV[1], 0.62, 0.4, 32, nrot), ellipse(NV[0], NV[1], 0.56, 0.34, 32, nrot), z(3), pm, true), fuse(ax, am), blobs(nuc, M.nuc));
    items.nerve = { at: V(NV[0] + 0.5, NV[1] - 0.08, z(5)) }; }
  // fibromuskuler Stroma: blok, dalgalı kollajen lifleri ve fibroblast çekirdekleri (bezlerin, demetlerin, damarların dışında)
  { const edge = 0.12, blockP = [[-W / 2 + edge, -H / 2 + edge], [W / 2 - edge, -H / 2 + edge], [W / 2 - edge, H / 2 - edge], [-W / 2 + edge, H / 2 - edge]];
    const excl = [...G.map(b => grow(b, 0.1)), ductOut, ...bandPolys, ellipse(NV[0], NV[1], 0.7, 0.48, 16, nrot), ellipse(AV[0], AV[1], 0.36, 0.36, 12), ellipse(VV[0], VV[1], 0.5, 0.34, 12, 0.2)];
    const fib = [], nuc = [];
    scatter(rnd, 70, blockP, excl, 0.2, 0.4).forEach(([x, y], i) => {
      const a = (rnd() - 0.5) * 1.4 + (i % 3 ? 0 : 1.3), L = 0.2 + rnd() * 0.1, pts = [];
      for (let k = -3; k <= 3; k++) { const u = k / 3 * L, w = Math.sin(k * 1.6 + i) * 0.025; pts.push(V(x + Math.cos(a) * u - Math.sin(a) * w, y + Math.sin(a) * u + Math.cos(a) * w, z(1))); }
      fib.push(wire(pts, 0.015, M.fibre, 12));
      if (i % 3 === 0) nuc.push([x - Math.sin(a) * 0.07, y + Math.cos(a) * 0.07, z(2), 0.03, 2.3, 0.55, 0.5, a]);
    });
    part(g, 'stroma', box(W, H, D, M.stroma), fuse(fib, M.fibre), blobs(nuc, M.nuc));
    items.stroma = { at: V(2.92, 1.95, zf + 0.02) }; }
  for (const [k, y] of [['stroma', 2.5], ['amylacea', 1.35], ['acinus', 0.25], ['smooth', -0.9], ['nerve', -1.95], ['vessel', -2.72], ['duct', -3.5]]) { items[k].lp = V(3.8, y, zf); items[k].align = 'start'; }
  reserve(g, -W / 2, 5.9, -H / 2, H / 2);
  return { group: g, items, dir: V(0.2, 0.18, 1) };
}

// ---------------------------------------------------------------------------------------------------------------
// 3. basamak: bez epiteli, yakın plan. Ortada koyu Basalmembran; üstünde yassı-kübik Basalzellen sırası ve onların arasından
// Basalmembran'a ince ayakla inen yüksek prizmatik sekretorische Zellen (çekirdek bazalde, apikal sitoplazma açık renkli ve
// granüllü; tepede kabaran ve kopan apokrin kesecikler). Sağda, iki hücrenin arasında şişe biçimli tek bir neuroendokrine
// Zelle (sarı; granülleri bazalde, Stroma'ya bakar). Üstte lümen ve salgı (kopmuş kesecikler, bir Corpus amylaceum).
// Altta Stroma: kılcaldan çıkan Testosteron (T, sarı) bir Stroma hücresinde 5α-Reduktase (yeşil) ile DHT'ye (turuncu)
// çevrilir; DHT hem bu hücrenin hem bir epitel hücresinin çekirdeğindeki Androgenrezeptor'a (AR, mavi) bağlanır (tick).
// ---------------------------------------------------------------------------------------------------------------
function epithel() {
  const g = new THREE.Group(), items = {}, rnd = rng(41);
  const D = 1, zf = D / 2, XL = -3.2, XR = 3.2, yB = -1.9, yT = 2.0, yLo = -3.8, yHi = 3.8;
  const xb = [XL, -2.1, -1.02, 0.05, 1.1, 2.15, XR], hs = [0.05, -0.1, 0.1, 0, -0.08, 0.06], NE = 5, AR = 1;   // hücre sınırları, tepe yükseklikleri, NE hücresinin sınırı, AR gösterilen hücre
  const M = { cyto: std(0xe78fa9, { emissive: 0.15 }), nuc: std(HE.nuc, { emissive: 0.25 }), nucleolus: std(0x2a1650, { emissive: 0.1 }),
    basal: std(0xc27aa9, { emissive: 0.15 }), basNuc: std(HE.basal, { emissive: 0.2 }), ne: std(0xeab958, { emissive: 0.2 }), neGran: std(0x6a3a14, { emissive: 0.2 }), bm: std(0xa8487c, { emissive: 0.2 }),
    gran: std(0xc23b63, { emissive: 0.25 }), bleb: std(0xf4b6c6, { emissive: 0.2 }), lumen: std(0xfdeef1, { emissive: 0.25 }), secret: std(0xf6c6d1, { emissive: 0.25, opacity: 0.7 }),
    stroma: std(0xf6dade, { emissive: 0.2 }), fibre: std(HE.fibre, { emissive: 0.2 }), amyA: std(HE.amyA, { emissive: 0.2 }), amyB: std(HE.amyB, { emissive: 0.22 }) };
  const cell = [];   // [çekirdek x, çekirdek y, tepe yüksekliği, orta x]
  // sekretorische Zellen
  { const bodies = [], nuc = [], nol = [];
    // apikal sitoplazma tepeye doğru açılır (salgı granülleri ve Golgi bölgesi): dört kademeli açık pembe katman
    const AP = [[2.0, 0xea99b1], [1.55, 0xeea5ba], [1.1, 0xf2b3c4], [0.65, 0xf6c1cf]].map(([d, c]) => ({ d, mat: flatMat(c, 0.18), faces: [] }));
    for (let i = 0; i < 6; i++) {
      const x0 = xb[i] + 0.025, x1 = xb[i + 1] - 0.025, xc = (x0 + x1) / 2, h = yT + hs[i];
      const top = d => [[x1 - d, h - 0.3 - d * 0.3], [x1 - 0.12 - d * 0.6, h - 0.1 - d * 0.7], [xc + 0.2, h + 0.04 - d], [xc - 0.2, h + 0.04 - d], [x0 + 0.12 + d * 0.6, h - 0.1 - d * 0.7], [x0 + d, h - 0.3 - d * 0.3]];
      bodies.push(slab([[x0, yB], [x1, yB], ...top(0)], -zf, zf, M.cyto, 0.05));
      AP.forEach((a, k) => a.faces.push(face([[x0 + 0.08, h - a.d], [x1 - 0.08, h - a.d], ...top(0.08)], zf + 0.003 * (k + 1), a.mat)));
      const nx = xc + (i === NE - 1 ? -0.1 : i === NE ? 0.1 : 0), ny = yB + 1.28 + (i % 2) * 0.14;
      nuc.push([nx, ny, zf, 0.3, 0.88, 1.3, 0.45]); nol.push([nx + 0.06, ny + 0.1, zf + 0.12, 0.065]);
      cell.push([nx, ny, h, xc]);
    }
    part(g, 'secretory', fuse(bodies, M.cyto), ...AP.map(a => fuse(a.faces, a.mat)), blobs(nuc, M.nuc, 16, 12), blobs(nol, M.nucleolus));
    items.secretory = { at: V(2.95, 0.35, zf + 0.02) }; }
  // Basalzellen: hücre sınırlarının altında, Basalmembran'ın üstünde kubbe biçimli küçük hücreler (kenarlarda yarım)
  { const bodies = [], nuc = [];
    for (let j = 0; j <= 6; j++) {
      if (j === NE) continue;
      const x = xb[j], L = j === 0 ? 0 : 0.45, R = j === 6 ? 0 : 0.45, pts = [];
      pts.push([x - L, yB]);
      if (R) pts.push([x + R, yB], [x + R * 0.92, yB + 0.3], [x + R * 0.5, yB + 0.56]); else pts.push([x, yB]);
      pts.push([x, yB + 0.64]);
      if (L) pts.push([x - L * 0.5, yB + 0.56], [x - L * 0.92, yB + 0.3]);
      bodies.push(slab(pts, -zf, zf + 0.03, M.basal, 0.04));
      nuc.push([x + (R - L) * 0.42, yB + 0.27, zf + 0.03, 0.2, L && R ? 1.25 : 0.8, 0.6, 0.45]);
    }
    part(g, 'basal', fuse(bodies, M.basal), blobs(nuc, M.basNuc, 14, 10));
    items.basal = { at: V(XR - 0.12, yB + 0.4, zf + 0.06) }; }
  // neuroendokrine Zelle: Basalmembran'a geniş oturur, ince boynu yukarı uzanır; koyu granüller çekirdeğin altında (bazalde)
  { const x = xb[NE], gr = [];
    const body = slab([[x - 0.5, yB], [x + 0.5, yB], [x + 0.52, yB + 0.45], [x + 0.36, yB + 1.1], [x + 0.18, yB + 1.9], [x + 0.14, yB + 2.6], [x + 0.07, yB + 2.72], [x - 0.07, yB + 2.72], [x - 0.14, yB + 2.6], [x - 0.18, yB + 1.9], [x - 0.36, yB + 1.1], [x - 0.52, yB + 0.45]], -zf, zf + 0.04, M.ne, 0.03);
    for (let k = 0; k < 20; k++) gr.push([x + (rnd() - 0.5) * 0.76, yB + 0.1 + rnd() * 0.5, zf + 0.06, 0.05, 1, 1, 0.6]);
    part(g, 'neuroendocrine', body, sphere(0.24, M.nuc, x, yB + 0.98, zf + 0.04, 1, 1, 0.45), blobs(gr, M.neGran));
    items.neuroendocrine = { at: V(x + 0.28, yB + 1.2, zf + 0.06) }; }
  // Basalmembran: epiteli Stroma'dan ayıran çizgi (şemada kalın ve koyu)
  part(g, 'membrane', box(XR - XL + 0.24, 0.18, D + 0.12, M.bm, 0, yB - 0.09, 0));
  items.membrane = { at: V(XR + 0.1, yB - 0.09, zf + 0.06) };
  // Sekretgranula (apikal sitoplazmada) ve apokrin salgı: tepede kabaran, boğumlanan ve kopan zarlı kesecikler
  { const gr = [], bl = [];
    cell.forEach(([, , h, xc]) => { for (let k = 0; k < 12; k++) gr.push([xc + (rnd() - 0.5) * 0.72, h - 0.22 - rnd() * rnd() * 1.3, zf + 0.03, 0.055, 1, 1, 0.6]); });
    for (const [i, dx, dy, r] of [[0, 0.12, 0.1, 0.24], [2, -0.1, 0.34, 0.22], [4, 0.14, 0.16, 0.2], [5, -0.22, 0.08, 0.17]]) {
      const h = cell[i][2], x = cell[i][3] + dx;
      bl.push(sphere(r, M.bleb, x, h + dy, 0.18));
      for (const [ex, ey] of [[-0.07, 0.03], [0.06, -0.04], [0.01, 0.09]]) gr.push([x + ex, h + dy + ey, 0.18 + r * 0.95, 0.045, 1, 1, 0.6]);
    }
    bl.push(rod(V(cell[2][3] - 0.1, cell[2][2] - 0.05, 0.18), V(cell[2][3] - 0.1, cell[2][2] + 0.2, 0.18), 0.1, M.bleb, 12));   // boğum
    for (const [x, y, r] of [[-2.25, 2.95, 0.17], [-0.75, 3.3, 0.14], [0.45, 2.9, 0.18], [1.7, 3.3, 0.13], [-1.45, 2.62, 0.1], [2.55, 2.75, 0.12]]) {
      bl.push(sphere(r, M.bleb, x, y, 0.36));
      gr.push([x + r * 0.2, y - r * 0.1, 0.36 + r * 0.95, 0.04, 1, 1, 0.6]);
    }
    part(g, 'granule', blobs(gr, M.gran), fuse(bl, M.bleb));
    items.granule = { at: V(cell[5][3] + 0.1, cell[5][2] - 0.45, zf + 0.08) }; }
  // Lumen: soluk zemin, salgı bulutları ve köşede bir Corpus amylaceum
  { const A = [], B = [], sec = [];
    for (const [x, y, sx, sy] of [[-1.5, 3.2, 1.7, 0.5], [1.0, 3.45, 1.5, 0.4], [2.3, 3.0, 1.0, 0.45], [-0.3, 2.6, 1.2, 0.3]]) sec.push(sphere(0.5, M.secret, x, y, 0.31, sx, sy, 0.04));
    corpus(-2.62, 3.22, 0.44, 0.33, A, B, M.amyA, M.amyB);
    part(g, 'lumen', box(XR - XL, yHi - 1.5, 0.8, M.lumen, 0, (yHi + 1.5) / 2, -0.1), fuse(sec, M.secret), fuse(A, M.amyA), fuse(B, M.amyB));
    items.lumen = { at: V(2.75, 3.4, 0.32) }; }
  // Stroma (bağlam): soluk zemin ve dalgalı kollajen lifleri
  { const yS = yB - 0.18, fib = [];
    g.add(box(XR - XL, yS - yLo, D, M.stroma, 0, (yS + yLo) / 2, 0));
    for (const [y0, x0, x1, ph] of [[-2.28, -3.1, -0.4, 0], [-2.3, 0.2, 3.1, 2], [-3.62, 1.2, 3.1, 1], [-3.7, -3.1, -1.6, 3]]) {
      const pts = []; for (let i = 0; i <= 16; i++) pts.push(V(x0 + (x1 - x0) * i / 16, y0 + Math.sin(i * 1.1 + ph) * 0.04, zf + 0.012));
      fib.push(wire(pts, 0.018, M.fibre, 40));
    }
    g.add(fuse(fib, M.fibre)); }
  // Androgen etkisi: kılcal → Testosteron → Stroma hücresi (5α-Reduktase) → DHT → Androgenrezeptor (çekirdekte)
  const zc = zf + 0.04, EZ = [-0.35, -2.95], SN = [1.5, -2.95], EN = [cell[AR][0], cell[AR][1] - 0.12], CAP = [-2.62, -2.98];
  const tM = std(0xf6d43a, { emissive: 0.45 }), dM = std(0xf2861e, { emissive: 0.45 });
  const pT = [[CAP[0] + 0.5, CAP[1] + 0.03], [EZ[0] - 0.24, EZ[1]]], pD = [[EZ[0] + 0.3, EZ[1]], [SN[0] - 0.06, SN[1]]];
  const pU = path([[EZ[0] - 0.05, EZ[1] + 0.25], [-0.95, -2.4], [-1.45, -2.05], [cell[AR][3], yB - 0.02], [cell[AR][3], yB + 0.6], EN], 30);
  const molA = sphere(0.09, tM, pT[0][0], pT[0][1], zc + 0.1), molB = sphere(0.09, dM, EZ[0], EZ[1] + 0.25, zc + 0.1);
  { const P = new THREE.Group(), cellM = std(0xdcaed6, { emissive: 0.16 }), eM = std(0x46a862, { emissive: 0.25 }), arM = std(0x2f6fd6, { emissive: 0.35 }), dots = [[], []];
    // Stroma hücresi ve çekirdeği
    P.add(slab(loop([[-1.75, -2.95], [-1.0, -2.72], [0.0, -2.56], [1.0, -2.53], [1.9, -2.66], [2.6, -2.95], [1.9, -3.24], [1.0, -3.37], [0.0, -3.34], [-1.0, -3.18]], 40), 0.1, zc, cellM, 0.03));
    P.add(sphere(0.3, M.nuc, SN[0] + 0.1, SN[1], zc, 1.5, 0.85, 0.35));
    // 5α-Reduktase: ağzı gelen Testosteron'a (sola) bakan C biçimli enzim
    const enz = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.075, 8, 18, Math.PI * 1.4), eM); enz.rotation.z = -2.2; enz.position.set(EZ[0], EZ[1], zc + 0.06); P.add(enz);
    // Androgenrezeptor: çekirdekteki mavi yuva (Stroma hücresinde ve bir epitel hücresinde); DHT içine oturur
    const cup = (x, y, zz, rot) => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.04, 8, 16, Math.PI * 1.35), arM); m.rotation.z = rot; m.position.set(x, y, zz); return m; };
    P.add(fuse([cup(SN[0], SN[1], zc + 0.12, -2.12), cup(EN[0], EN[1], zf + 0.15, 2.6)], arM));
    // kılcal (Testosteron kanla gelir)
    P.add(strip(ellipse(CAP[0], CAP[1], 0.44, 0.38, 24), ellipse(CAP[0], CAP[1], 0.35, 0.29, 24), zc, flatMat(HE.vessel), true), face(ellipse(CAP[0], CAP[1], 0.35, 0.29, 24), zc, flatMat(HE.blood, 0.22)));
    P.add(blobs([[CAP[0] - 0.1, CAP[1] + 0.08, zc + 0.02, 0.1, 1, 1, 0.35], [CAP[0] + 0.08, CAP[1] - 0.1, zc + 0.02, 0.1, 1, 1, 0.35]], std(HE.rbc, { emissive: 0.25 })), blobs([[CAP[0] + 0.2, CAP[1] + 0.3, zc + 0.02, 0.05, 1.9, 0.7, 0.5, -0.9]], M.nuc));
    // yol izleri (noktalı): Testosteron sarı, DHT turuncu
    const trail = (c, out, step = 0.15) => { for (let s = step / 2, L = lengthOf(c); s < L; s += step) { const [x, y] = along(c, s); out.push([x, y, zc + 0.05, 0.024]); } };
    trail(pT, dots[0]); trail(pD, dots[1]); trail(pU, dots[1]);
    dots[0].push([CAP[0] + 0.02, CAP[1] + 0.02, zc + 0.06, 0.075], [CAP[0] + 0.3, CAP[1] + 0.12, zc + 0.08, 0.075]);
    P.add(blobs(dots[0], tM), blobs(dots[1], dM), molA, molB);
    P.add(textPlate('T', 0.34, CAP[0] + 0.72, CAP[1] + 0.42, zc + 0.1, '#ffe66e'), textPlate('5α-Reduktase', 0.27, EZ[0], -3.6, zf + 0.06, '#a9ecba'), textPlate('DHT', 0.3, 0.55, -2.72, zc + 0.1, '#ffc27a'), textPlate('AR', 0.3, SN[0] + 0.15, -2.36, zf + 0.06, '#a8c8ff'));
    g.add(tag(P, 'androgen'));
    items.androgen = { at: V(2.2, -3.0, zc + 0.02) }; }
  // canlandırma: Testosteron kılcaldan enzime gider, DHT olur ve Stroma hücresinin çekirdeğine; ikinci bir DHT epitel hücresine çıkar
  const lerp = (c, u) => { const [x, y] = along(c, Math.min(Math.max(u, 0), 1) * lengthOf(c)); return [x, y]; };
  const put = (m, p, mat) => { m.position.x = p[0]; m.position.y = p[1]; if (mat) m.material = mat; };
  const tick = t => {
    const u = (t % 9) / 9;
    if (u < 0.3) put(molA, lerp(pT, u / 0.3), tM);
    else if (u < 0.38) put(molA, [EZ[0] - 0.24 + (u - 0.3) / 0.08 * 0.54, EZ[1]], u < 0.34 ? tM : dM);   // enzimin içinden geçerken renk değiştirir
    else put(molA, lerp(pD, (u - 0.38) / 0.26), dM);
    put(molB, u < 0.42 ? [EZ[0] - 0.05, EZ[1] + 0.25] : lerp(pU, (u - 0.42) / 0.4));
    molB.visible = u >= 0.36;
  };
  tick(7.2);
  for (const [k, y] of [['lumen', 3.3], ['granule', 2.0], ['secretory', 0.7], ['neuroendocrine', -0.55], ['basal', -1.45], ['membrane', -2.35], ['androgen', -3.3]]) { items[k].lp = V(3.85, y, zf); items[k].align = 'start'; }
  reserve(g, XL, 5.9, yLo, yHi);
  return { group: g, items, dir: V(0.2, 0.16, 1), tick };
}

// ---------------------------------------------------------------------------------------------------------------
// 4. basamak: BPH ve karsinom yan yana. Üstte iki doku karosu (HE): solda BPH düğümü (genişlemiş, katlantılı bezler; iki
// hücre katı korunmuş; bol Stroma; Corpora amylacea), sağda Adenokarzinom (küçük, yuvarlak, sırt sırta bezler; tek hücre
// katı; sağ kenardaki kapsüle ve bir sinirin çevresine sızar; sol üstte karşılaştırma için bir iyi huylu bez). İkisinin
// arasındaki büyüteç epiteli yan yana gösterir: solda Basalzellen'li iki kat, sağda Basalzellen'siz tek kat ve belirgin
// Nukleolen. Altta solda Gleason örüntüleri (3: ayrı bezler, 4: kaynaşmış / kribriform, 5: bez yok) ve PSA'nın bozulmuş
// bezlerden damara sızması (tick); sağda yerleşim krokisi (enine kesit): büyümüş Transitionalzone üretrayı yarık gibi
// daraltır, karsinom periphere Zone'de arka-yanda, rektuma komşudur.
// ---------------------------------------------------------------------------------------------------------------
function disease() {
  const g = new THREE.Group(), items = {}, rnd = rng(77);
  const zf = 0.3, z = i => zf + 0.006 * i;   // karoların ön yüzü ve üstündeki katmanlar
  const M = { stroma: std(0xf2c4cd, { emissive: 0.2 }), dense: flatMat(0xe09fb0), nodule: flatMat(0xefb6c3), cyto: flatMat(HE.cyto), apical: flatMat(HE.apical), lumen: flatMat(HE.lumen, 0.22),
    nuc: std(HE.nuc, { emissive: 0.25 }), basal: std(HE.basal, { emissive: 0.2 }), cytoCa: flatMat(0xd4749f), apicalCa: flatMat(0xe79dbc), nucCa: std(0x7557b4, { emissive: 0.25 }), nol: std(0x4a0c26, { emissive: 0.15 }),
    fibre: std(HE.fibre, { emissive: 0.2 }), amyA: std(HE.amyA, { emissive: 0.2 }), amyB: std(HE.amyB, { emissive: 0.22 }), vessel: flatMat(HE.vessel), blood: flatMat(HE.blood, 0.22), rbc: std(HE.rbc, { emissive: 0.25 }),
    bm: flatMat(0xa8487c), basCyto: flatMat(0xc27aa9), light: basic(0xe6edf5) };
  const Mb = { lumen: M.lumen, cyto: M.cyto, apical: M.apical }, Mc = { lumen: M.lumen, cyto: M.cytoCa, apical: M.apicalCa };
  const tile = (x0, x1, y0, y1, d = 0.6) => box(x1 - x0, y1 - y0, d, M.stroma, (x0 + x1) / 2, (y0 + y1) / 2, zf - d / 2);
  const acc = () => ({ lumen: [], cyto: [], apical: [], nuc: [], bas: [] });
  const addTo = (E, e) => { for (const k in E) E[k].push(...e[k]); };
  const benignOpt = { step: 0.11, basalStep: 0.19, nr: 0.034 };
  const benignMeshes = E => [fuse(E.lumen, M.lumen), fuse(E.cyto, M.cyto), fuse(E.apical, M.apical), blobs(E.nuc, M.nuc), blobs(E.bas, M.basal)];
  // karsinom bezi: küçük, yuvarlak; tek katlı epitel, iri yuvarlak çekirdek ve belirgin nükleol; Basalzellen yok
  const caGland = (E, x, y, r, e = 1, rot = 0, t = 0.09) => addTo(E, epithelium(ellipse(x, y, r, r * e, 20, rot), t, z(2), Mc, { step: 0.105, basal: false, nr: 0.036, shape: [1.1, 1], split: 0.6 }));
  const caMeshes = E => [fuse(E.lumen, M.lumen), fuse(E.cyto, M.cytoCa), fuse(E.apical, M.apicalCa), blobs(E.nuc, M.nucCa), blobs(E.nuc.map(n => [n[0] + 0.006, n[1] + 0.006, n[2] + 0.02, 0.012]), M.nol, 6, 4)];

  // --- BPH: düğüm ---
  { const x0 = -3.8, x1 = -0.15, y0 = 0.75, y1 = 4.1, E = acc(), A = [], B = [];
    const nod = ellipse(-2.12, 2.5, 1.56, 1.46, 48);
    const G = [acinusPts(-2.75, 3.0, 0.53, 0.55, [[0.6, 0.36, 0.22], [2.5, 0.4, 0.2], [4.4, 0.36, 0.22]], 0.4, 120),
      acinusPts(-1.45, 2.95, 0.55, 0.6, [[1.2, 0.38, 0.2], [3.3, 0.36, 0.22], [5.2, 0.4, 0.2]], 1.3, 120),
      acinusPts(-2.15, 1.72, 1.02, 0.52, [[0.5, 0.34, 0.16], [1.7, 0.42, 0.14], [3.0, 0.34, 0.18], [4.5, 0.44, 0.14], [5.6, 0.3, 0.16]], 2.2, 150)];
    for (const b of G) addTo(E, epithelium(b, 0.15, z(2), Mb, benignOpt));
    corpus(-2.2, 1.74, 0.19, z(4), A, B, M.amyA, M.amyB); corpus(-2.78, 3.02, 0.12, z(4), A, B, M.amyA, M.amyB);
    // artmış Stroma: bezlerin arasında iğsi hücre çekirdekleri; düğümün çevresinde itilmiş, sıkışmış doku şeridi
    const sn = scatter(rnd, 30, nod, G.map(b => grow(b, 0.07)), 0.09, 0.22).map(([x, y]) => [x, y, z(2), 0.028, 2.5, 0.6, 0.5, rnd() * 3.1]);
    part(g, 'bph', tile(x0, x1, y0, y1), face(nod, z(1) - 0.003, M.nodule), strip(nod, grow(nod, 0.07), z(1), M.dense, true), ...benignMeshes(E), blobs(sn, M.nuc), fuse(A, M.amyA), fuse(B, M.amyB));
    items.bph = { at: V((x0 + x1) / 2, y1, zf), lp: V((x0 + x1) / 2, 4.55, zf) }; }

  // --- Adenokarzinom ---
  { const x0 = 0.15, x1 = 3.8, y0 = 0.75, y1 = 4.1, capX = 3.36, E = acc(), Eb = acc(), NP = [1.64, 1.46], fib = [];
    const benign = acinusPts(0.95, 3.4, 0.58, 0.48, [[0.8, 0.36, 0.22], [2.9, 0.4, 0.2], [4.8, 0.36, 0.22]], 0.9, 110);
    addTo(Eb, epithelium(benign, 0.15, z(2), Mb, benignOpt));
    // perinöral yayılım: küçük bir siniri çepeçevre saran bezler
    for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + 0.3; caGland(E, NP[0] + 0.5 * Math.cos(a), NP[1] + 0.43 * Math.sin(a), 0.17, 0.85, a); }
    // sırt sırta, küçük bezler: Stroma'nın içinde, iyi huylu bezin çevresinde ve kapsülün içinde
    const region = [[x0 + 0.24, y0 + 0.24], [x1 - 0.22, y0 + 0.24], [x1 - 0.22, y1 - 0.24], [x0 + 0.24, y1 - 0.24]];
    const excl = [grow(benign, 0.24), ellipse(0, 1.05, 1.14, 1.14, 20), ellipse(NP[0], NP[1], 0.92, 0.85, 20)];
    for (const [x, y] of scatter(rnd, 44, region, excl, 0, 0.47)) caGland(E, x, y, 0.18 + rnd() * 0.045, 0.82 + rnd() * 0.18, rnd() * 3);
    // Kapsel: sağ kenarda sıkı bağ dokusu şeridi (dalgalı lifler)
    for (const x of [capX + 0.1, capX + 0.22, capX + 0.34]) { const pts = []; for (let i = 0; i <= 20; i++) pts.push(V(x + Math.sin(i * 1.2 + x * 9) * 0.03, y0 + 0.08 + i * (y1 - y0 - 0.16) / 20, z(1) + 0.004)); fib.push(wire(pts, 0.014, M.fibre, 40)); }
    const nerve = [face(ellipse(NP[0], NP[1], 0.25, 0.17, 20, 0.3), z(2), flatMat(0xf7e6c6, 0.22)), strip(ellipse(NP[0], NP[1], 0.25, 0.17, 20, 0.3), ellipse(NP[0], NP[1], 0.21, 0.13, 20, 0.3), z(3), flatMat(0xc98496), true)];
    part(g, 'carcinoma', tile(x0, x1, y0, y1), face([[capX, y0 + 0.02], [x1 - 0.02, y0 + 0.02], [x1 - 0.02, y1 - 0.02], [capX, y1 - 0.02]], z(1), M.dense), fuse(fib, M.fibre),
      ...caMeshes(E), ...benignMeshes(Eb), ...nerve, blobs([[NP[0] - 0.07, NP[1] - 0.02, z(3), 0.024, 2, 0.6, 0.5, 0.3], [NP[0] + 0.08, NP[1] + 0.04, z(3), 0.024, 2, 0.6, 0.5, 0.3]], M.nuc));
    items.carcinoma = { at: V((x0 + x1) / 2, y1, zf), lp: V((x0 + x1) / 2, 4.55, zf) }; }

  // --- büyüteç: epitel yan yana (sol: iyi huylu, Basalzellen'li iki kat; sağ: karsinom, tek kat, belirgin nükleol) ---
  { const cx = 0, cy = 1.05, R = 0.85, zl = zf + 0.1, yb = -0.28, q = pts => pts.map(p => [cx + p[0], cy + p[1]]);
    const a0 = Math.asin(-yb / (R - 0.04)), seg = [], F = { stroma: [], bm: [], bas: [], cyto: [], ca: [], line: [] }, nb = [], nc = [], nca = [], nol = [];
    for (let i = 0; i <= 20; i++) { const a = Math.PI + a0 + (Math.PI - 2 * a0) * i / 20; seg.push([(R - 0.04) * Math.cos(a), (R - 0.04) * Math.sin(a)]); }
    F.stroma.push(face(q(seg), zl + 0.004, M.nodule));
    F.bm.push(face(q([[-0.76, yb], [0.76, yb], [0.76, yb + 0.04], [-0.76, yb + 0.04]]), zl + 0.008, M.bm));
    for (let i = 0; i < 3; i++) {
      const xl = -0.74 + i * 0.24, xr = 0.02 + i * 0.24;
      F.bas.push(face(q([[xl + 0.012, yb + 0.045], [xl + 0.228, yb + 0.045], [xl + 0.228, yb + 0.12], [xl + 0.18, yb + 0.17], [xl + 0.06, yb + 0.17], [xl + 0.012, yb + 0.12]]), zl + 0.008, M.basCyto));
      F.cyto.push(face(q([[xl + 0.012, yb + 0.185], [xl + 0.228, yb + 0.185], [xl + 0.228, 0.26], [xl + 0.17, 0.33], [xl + 0.07, 0.33], [xl + 0.012, 0.26]]), zl + 0.008, M.cyto));
      F.ca.push(face(q([[xr + 0.012, yb + 0.045], [xr + 0.228, yb + 0.045], [xr + 0.228, 0.24], [xr + 0.17, 0.31], [xr + 0.07, 0.31], [xr + 0.012, 0.24]]), zl + 0.008, M.cytoCa));
      nb.push([cx + xl + 0.12, cy + yb + 0.105, zl + 0.012, 0.05, 1.5, 0.6, 0.5]);
      nc.push([cx + xl + 0.12, cy + yb + 0.34, zl + 0.012, 0.055, 0.95, 1.3, 0.5]);
      nca.push([cx + xr + 0.12, cy + yb + 0.27, zl + 0.012, 0.09, 1, 1, 0.5]);
      nol.push([cx + xr + 0.135, cy + yb + 0.29, zl + 0.06, 0.03]);
    }
    F.line.push(face(q([[-0.008, -0.8], [0.008, -0.8], [0.008, 0.8], [-0.008, 0.8]]), zl + 0.012, flatMat(0xfff6e6, 0.4)));
    const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.05, 8, 56), std(0xffd479, { emissive: 0.35 })); rim.position.set(cx, cy, zl);
    part(g, 'nobasal', rod(V(cx, cy, zf - 0.3), V(cx, cy, zl), R, std(HE.lumen, { emissive: 0.22 }), 48), rim, F.stroma[0], F.bm[0], fuse(F.bas, M.basCyto), fuse(F.cyto, M.cyto), fuse(F.ca, M.cytoCa), F.line[0],
      blobs(nb, M.basal), blobs(nc, M.nuc), blobs(nca, M.nucCa, 12, 8), blobs(nol, M.nol));
    items.nobasal = { at: V(cx + 0.4, cy + yb + 0.02, zl + 0.03) }; }

  // --- Gleason: bez mimarisi düzenliden düzensize (Muster 3 → 4 → 5) ---
  { const ty = -0.78, sz = 1.05, xs = [-3.2, -2.0, -0.8], E = acc(), mass = [], holes = [], nuc = [], arrows = [];
    // 3: ayrı ayrı, iyi biçimlenmiş bezler
    for (const [dx, dy] of [[-0.3, 0.3], [0.08, 0.33], [0.34, 0.06], [-0.04, -0.02], [-0.33, -0.14], [0.16, -0.33]]) caGland(E, xs[0] + dx, ty + dy, 0.145, 0.9, dx * 5, 0.06);
    // 4: kaynaşmış, kribriform bezler: tek bir epitel kitlesinin içinde delik delik lümenler
    const m4 = loop([[-0.42, 0.22], [-0.12, 0.43], [0.3, 0.36], [0.45, 0.04], [0.3, -0.32], [-0.06, -0.43], [-0.4, -0.26], [-0.46, 0.0]].map(p => [xs[1] + p[0], ty + p[1]]), 36);
    const h4 = [[-0.22, 0.2, 0.085], [0.08, 0.24, 0.09], [0.28, 0.03, 0.075], [0.02, -0.03, 0.08], [-0.25, -0.08, 0.07], [0.13, -0.27, 0.08], [-0.1, -0.29, 0.06]].map(([dx, dy, r]) => ellipse(xs[1] + dx, ty + dy, r, r * 0.85, 14, dx * 7));
    mass.push(face(m4, z(2), M.cytoCa));
    for (const h of h4) holes.push(face(h, z(3), M.lumen));
    for (const [x, y] of scatter(rnd, 34, m4, h4.map(h => grow(h, 0.02)), 0.035, 0.085)) nuc.push([x, y, z(3), 0.03, 1.1, 1, 0.5]);
    // 5: bez oluşumu yok: solid tabaka, kordon ve tek tek hücreler
    const m5 = loop([[-0.44, 0.42], [0.0, 0.45], [0.22, 0.26], [0.06, 0.04], [-0.3, 0.02], [-0.46, 0.2]].map(p => [xs[2] + p[0], ty + p[1]]), 28);
    mass.push(face(m5, z(2), M.cytoCa));
    for (const [x, y] of scatter(rnd, 24, m5, [], 0.035, 0.085)) nuc.push([x, y, z(3), 0.03, 1.1, 1, 0.5]);
    for (const [dx, dy] of [[0.12, -0.12], [0.2, -0.02], [0.29, 0.07], [0.37, 0.17], [0.44, 0.28], [-0.36, -0.14], [-0.18, -0.2], [0.02, -0.3], [-0.3, -0.36], [0.3, -0.3], [0.42, -0.12], [-0.08, -0.43], [0.2, -0.43], [-0.44, -0.3]]) {
      mass.push(face(ellipse(xs[2] + dx, ty + dy, 0.058, 0.05, 10), z(2), M.cytoCa)); nuc.push([xs[2] + dx, ty + dy, z(3), 0.03, 1, 1, 0.5]);
    }
    for (const i of [0, 1]) {
      arrows.push(rod(V(xs[i] + 0.3, -1.6, zf), V(xs[i + 1] - 0.42, -1.6, zf), 0.022, M.light, 6));
      const h = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.17, 10), M.light); h.rotation.z = -Math.PI / 2; h.position.set(xs[i + 1] - 0.36, -1.6, zf); arrows.push(h);
    }
    const P = part(g, 'gleason', fuse(xs.map(x => box(sz, sz, 0.3, M.stroma, x, ty, zf - 0.15)), M.stroma), ...caMeshes(E), fuse(mass, M.cytoCa), fuse(holes, M.lumen), blobs(nuc, M.nucCa), thru(fuse(arrows, M.light)));
    xs.forEach((x, i) => P.add(textPlate(String(3 + i), 0.38, x, -1.6, zf)));
    items.gleason = { at: V(xs[1], ty + sz / 2, zf), lp: V(xs[1], 0.25, zf) }; }

  // --- PSA: bozulmuş karsinom bezlerinden Stroma'ya ve damara sızar ---
  const mol = [];   // hareketli moleküller: [Mesh, yol, yolun boyu, evre]
  { const x0 = -3.8, x1 = -0.1, y0 = -4.25, y1 = -2.45, vy = -3.9, E = acc(), psaM = std(0x1fa87c, { emissive: 0.45 }), st = [], nuc = [], rbc = [];
    const GL = [[-3.2, -2.98, 0.28], [-2.3, -3.02, 0.25], [-1.42, -2.95, 0.27]];
    for (const [x, y, r] of GL) caGland(E, x, y, r, 0.9, x, 0.085);
    // damar (boyuna kesit): ince Endothel duvarı, lümende eritrositler
    const rect = (ya, yb) => [[x0 + 0.02, ya], [x1 - 0.02, ya], [x1 - 0.02, yb], [x0 + 0.02, yb]];
    for (const x of [-3.4, -2.5, -1.7, -0.8]) nuc.push([x, vy + 0.24, z(3), 0.03, 2.2, 0.6, 0.5], [x + 0.45, vy - 0.24, z(3), 0.03, 2.2, 0.6, 0.5]);
    for (const [x, dy] of [[-3.55, 0.05], [-3.0, -0.08], [-2.6, 0.09], [-2.05, -0.04], [-1.5, 0.08], [-1.1, -0.09], [-0.55, 0.03]]) rbc.push([x, vy + dy, z(3), 0.085, 1, 1, 0.3]);
    for (const [x, y, r] of GL) for (const [dx, dy] of [[-0.24, 0.16], [0.2, 0.24], [0.0, -0.24]]) st.push([x + dx * r, y + dy * r, z(4), 0.04]);
    const P = part(g, 'psa', box(x1 - x0, y1 - y0, 0.3, M.stroma, (x0 + x1) / 2, (y0 + y1) / 2, zf - 0.15), ...caMeshes(E), fuse([face(rect(vy + 0.21, vy + 0.27), z(2), M.vessel), face(rect(vy - 0.27, vy - 0.21), z(2), M.vessel)], M.vessel),
      face(rect(vy - 0.21, vy + 0.21), z(2), M.blood), blobs(nuc, M.nuc), blobs(rbc, M.rbc), blobs(st, psaM));
    GL.forEach(([x, y, r], k) => {
      const c = path([[x, y - r * 0.5], [x + 0.14, y - r - 0.22], [x + 0.36, vy + 0.1], [x + 1.0, vy - 0.02], [x1 - 0.1, vy + 0.02]], 30), L = lengthOf(c);
      for (let i = 0; i < 6; i++) { const m = sphere(0.045, psaM, x, y, z(4) + 0.03); P.add(m); mol.push([m, c, L, (i + k * 0.37) / 6]); }
    });
    items.psa = { at: V(x1 - 0.06, vy, z(3)) }; }

  // --- yerleşim krokisi (enine kesit; ventral üstte, rektum altta) ---
  { const s = 0.74, cx = 2.05, cy = -1.7, T = pts => pts.map(p => [cx + p[0] * s, cy + p[1] * s]), mir = pts => pts.map(p => [-p[0], p[1]]);
    const O = T(loop([[0, 1.5], [1.1, 1.38], [1.95, 0.75], [2.25, -0.15], [1.85, -1.05], [0.95, -1.5], [0, -1.36], [-0.95, -1.5], [-1.85, -1.05], [-2.25, -0.15], [-1.95, 0.75], [-1.1, 1.38]], 60)), OR = grow(O, 0.11);
    // bağlam: Kapsel, periphere Zone (taban), öne itilmiş anteriores fibromuskuläres Stroma, zentrale Zone
    g.add(plate(OR, zf - 0.3, z(3), std(0xba9272), [O]), plate(O, zf - 0.3, zf, flatMat(0xdde4ae)),
      face(T(loop([[-1.6, 1.02], [-0.8, 0.94], [0, 0.9], [0.8, 0.94], [1.6, 1.02], [1.2, 1.44], [0, 1.6], [-1.2, 1.44]], 36)), z(1), flatMat(0xc2b9d5)),
      face(T(loop([[0, -0.78], [0.5, -0.92], [0.42, -1.16], [0, -1.22], [-0.42, -1.16], [-0.5, -0.92]], 24)), z(1), flatMat(0xb5cfee)));
    // BPH: Transitionalzone iki yanda düğümlü büyümüş; üretra yarık gibi daralmış
    const lobe = loop([[0.02, 0.8], [0.75, 0.98], [1.38, 0.62], [1.55, -0.02], [1.15, -0.6], [0.45, -0.72], [0.02, -0.35]], 36), tzM = flatMat(0xee7d46), nodM = flatMat(0xf8aa7a), nods = [];
    for (const [x, y, r] of [[0.55, 0.52, 0.27], [1.05, 0.1, 0.33], [0.55, -0.32, 0.25]]) for (const sg of [1, -1]) nods.push(face(T(ellipse(sg * x, y, r, r * 0.9, 18)), z(3), nodM));
    part(g, 'bphzone', fuse([face(T(lobe), z(2), tzM), face(T(mir(lobe)), z(2), tzM)], tzM), fuse(nods, nodM), face(T(ellipse(0, 0.18, 0.08, 0.5, 16)), z(4), flatMat(0xd9982f)), face(T(ellipse(0, 0.18, 0.035, 0.44, 16)), z(5), flatMat(0xfff1c4)));
    items.bphzone = { at: V(cx + 1.05 * s, cy + 0.1 * s, z(6)) };
    // Karzinom: periphere Zone'de arka-yanda, kapsüle dayanan düzensiz odak; karşı yanda küçük ikinci odak (çok odaklı)
    const caM = flatMat(0x8e1f4d, 0.25);
    part(g, 'cazone', fuse([face(T(loop([[1.0, -0.86], [1.5, -0.68], [1.95, -0.82], [1.8, -1.12], [1.3, -1.4], [0.92, -1.22]], 28)), z(2), caM), face(T(ellipse(-1.6, -0.72, 0.2, 0.15, 14, 0.5)), z(2), caM)], caM));
    items.cazone = { at: V(cx + 1.45 * s, cy - 1.02 * s, z(4)) };
    // rektum duvarı (bağlam): periphere Zone buradan parmakla ele gelir
    const rc = T(path([[-2.3, -1.72], [-1.2, -1.98], [0, -1.94], [1.2, -1.98], [2.3, -1.72]], 24));
    g.add(thru(strip(offsetPath(rc, 0.07), offsetPath(rc, -0.07), zf, flatMat(0xe2b0a4))), textPlate('Rektum', 0.3, cx, cy - 2.32 * s, zf)); }

  const tick = t => { for (const [m, c, L, ph] of mol) { const [x, y] = along(c, ((t * 0.07 + ph) % 1) * L); m.position.x = x; m.position.y = y; } };
  tick(0);
  for (const [k, y] of [['nobasal', 0.3], ['bphzone', -1.15], ['cazone', -2.55], ['psa', -3.95]]) { items[k].lp = V(4.25, y, zf); items[k].align = 'start'; }
  reserve(g, -3.8, 6.3, -4.3, 4.6);
  return { group: g, items, dir: V(0.15, 0.14, 1), tick };
}

// basamak anahtarı -> kurucu (sıra verideki basamak sırasıdır; anahtarlar SPEC.md'deki gibi sabit)
export const SCENES = {
  // 1. Zonengliederung nach McNeal (ca. 4 cm)
  zones,
  // 2. Drüsen und Stroma (ca. 500 µm)
  gland,
  // 3. Drüsenepithel (ca. 20 µm)
  epithel,
  // 4. BPH und Karzinom im Vergleich (ca. 1 mm)
  disease,
};

// sahne etiketlerinin kısa adları (öğe anahtarı -> ad); olmayanlarda verideki ad (la, yoksa de) kullanılır; 30 karakteri
// aşan ad ilk ' (' yerinden kesilir. Dar ekranda (375 px) etiket sütunu sahneyi örtmesin diye adlar kısa tutulur (en çok
// ~27 karakter); tam ad paneldeki listede görünür.
export const LAB = {
  peripheral: 'Periphere Zone', central: 'Zentrale Zone', afms: 'Ant. fibromuskuläres Stroma', colliculus: 'Colliculus seminalis',
  acinus: 'Drüsenendstücke', smooth: 'Glatte Muskelzellen', vessel: 'Blutgefäße',
  androgen: 'Androgenrezeptor',
  bph: 'BPH', bphzone: 'BPH: Transitionalzone', carcinoma: 'Adenokarzinom', nobasal: 'Verlust der Basalzellen', cazone: 'Karzinom: periphere Zone', gleason: 'Gleason-Score', psa: 'PSA',
};
// sahnenin neyi çizdiğine dair kısa not (basamak anahtarı -> Türkçe metin): çizim verideki anlatımdan dar olduğunda
export const DRAWN = {
  zones: 'Çizim iki kesittir: üstte orta çizgiden kesilmiş yarım prostat (sagital; ön solda, mesane üstte), altta Colliculus seminalis hizasından geçen enine dilim (ön üstte). Aynı zon iki kesitte aynı renktedir. Transitionalzone gerçekte üretranın iki yanındadır; sagital kesitte yerini göstermek için öne izdüşürüldü. Periurethrale Mantelzone ayrıca çizilmedi.',
  gland: 'Çizim HE boyalı bir kesiti andırır: çekirdekler mor, sitoplazma ve Stroma pembe. Damar olarak bir arteriyol ve bir venül, sinir olarak Stroma içindeki küçük bir demet görülür; adlı damarlar, lenf yolları ve Gefäß-Nerven-Bündel bu büyütmede çizilmedi.',
  epithel: 'Androgen etkisi tek bir Stroma hücresi üzerinden simgelendi: T = Testosteron (sarı), DHT = Dihydrotestosteron (turuncu), AR = Androgenrezeptor (mavi). 5α-Reduktase epitelde de bulunabilir; çizimde yalnız Stroma hücresinde gösterildi.',
  disease: 'Üstteki iki kare HE görünümünde dokudur; aralarındaki büyüteç epitelin yakın planıdır (sol yarı iyi huylu, sağ yarı karsinom). Kroki enine kesittir (ön üstte, rektum altta). Gleason karelerinde bugün verilen Muster 3, 4 ve 5 çizildi; PSA yeşil noktalarla simgelendi.',
};
