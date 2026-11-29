// Böbreğin "Mikro" (histoloji) görünümünün şematik 3B sahneleri (micro-mode.js -> micro-view.js; #m=micro:kidney).
// Altı basamak, büyükten küçüğe: overview (Rinde und Mark), nephron (Nephron und Sammelrohr), corpuscle
// (Nierenkörperchen), filter (Blut-Harn-Schranke), tubule (Tubulus-Querschnitte im Vergleich), jga (juxtaglomerulärer
// Apparat). Kısa etiket adları için aşağıdaki LAB, çizim notu için DRAWN.
// Önizleme (geliştirme sunucusu): #m=micro:kidney (ilk basamak), #m=micro:kidney:corpuscle | :filter | :tubule | :jga |
// :overview; `nephron` basamağı için #m=micro:kidney:micro:nephron (yalın #m=micro:kidney:nephron "Nefron" FİZYOLOJİ
// sekmesini açar: basamak anahtarı sekme anahtarıyla çakışıyor; micro-mode.js her basamak için ':micro:<basamak>' biçimini
// de kabul eder).
//
// Sahne sözleşmesi (heart-micro-scenes.js ile aynı). Her kurucu { group, items, dir?, tick? } döner:
//  - group: sahnenin kökü (THREE.Group); yerel birim cm, sahne yaklaşık ±5 cm'lik bir kutuya sığar ve +z'den bakılacak
//    biçimde kurulur (micro-view.js sahneyi organın yerine koyar, ilk basamakta geniş ekranda organın yanına 1,35 kat
//    büyüterek; kadrajı sahnenin kutusundan ve etiket sütunlarından hesaplar)
//  - items: { <öğe anahtarı>: { at: Vector3 (parçanın üstündeki nokta), lp?: Vector3 (etiketin yeri; verilirse at'e ince
//    çizgi çekilir), align?: 'start' | 'end' (etiketin sol / sağ kenarı lp'de: sütun) } }. Anahtarlar verideki öğe
//    anahtarlarıyla AYNIDIR (data/work/micro/SPEC-KIDNEY.md "Dosya 1"; tools/micro-keys.mjs; public/data/micro-kidney.json)
//    ve her öğenin bir kaydı olmalıdır: kaydı olmayan öğenin etiketi çıkmaz, sınama (swtest/microcheck.mjs) bunu hata sayar
//  - dir: ilk bakış yönü (sahneden kameraya; varsayılan (0.25, 0.22, 1)); tick(t): saniye cinsinden zamanla canlandırma
//    (verilirse görünüm her karede yeniden çizilir)
// Parçalar tag(obj, anahtar) ile tıklanabilir olur (obj bir Mesh ya da Group; çocukları da sayılır); thru(obj) ile
// işaretlenen saydam kabuklar tıklamada atlanır. Anahtarsız parça tıklamayı durdurmaz (arkasındaki anahtarlı parça
// seçilir); arkasını örtmesi gereken bağlam parçaları block(obj) ile öğe olmayan bir anahtar alır (seçim yapmaz). Her
// öğenin parçası, etiketlerin örtmediği bir iç noktasından gerçek fare tıklamasıyla seçilebilmelidir (1400x900 ve
// 375x812; microcheck.mjs her öğe için dener: `node tools/_qawork/swtest/microcheck.mjs http://localhost:5173/ [375 812]
// kidney`). Parıltı (seçili öğe) tag'li nesnenin Mesh'lerini çizer; InstancedMesh parlamaz (micro-kit.js meshesOf),
// userData.noGlow taşıyan Mesh de.
// Çizimler şematiktir; renkler HE boyamasını andırır (sitoplazma pembe, çekirdek mor, bağ dokusu soluk pembe; proksimal
// tübül koyu eozinofil, distal tübül ve toplayıcı kanal açık). Ölçek gerçek değildir. Sahneler dar ekrana göre dik
// biçimlidir (yaklaşık 6 x 8 cm), etiketler sağda tek sütundadır: telefonda etiket sütununa yer kalır; 27 karakterden uzun
// etiket adı dar ekranda sahnenin üstüne taşar (LAB kısaltır). İlk basamak (overview) geniş ekranda (>= 760 px) saydam
// SOL böbreğin yanında durur: büyüteç halkası böbreğin yan (lateral) yüzündedir, halkadan sahnenin sol kenarının alt ve
// üst köşesine iki çizgi gider (micro-mode.js ORGANS.kidney: side, lens). Kesit, önden bakılan sol böbrek gibi durur:
// Hilum solda (medial), konveks kenar sağda.
// Bir sahne dosyası düzenlenirken sınama çalıştırma: geliştirme sunucusu sayfayı yeniler ve sınama yarıda düşer.
import * as THREE from 'three';
import { std, basic, V, box, sphere, rod, capsule, tag, thru } from './micro-kit.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// ---------------------------------------------------------------------------------------------------------------
// ortak yardımcılar (prostat ve beyin sahnelerindekilerin kopyası; dosyalar birbirinden bağımsız kalsın)
// ---------------------------------------------------------------------------------------------------------------
const TAU = Math.PI * 2, RAD = Math.PI / 180;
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
  if (!list.length) return new THREE.Group();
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
// çokgenin yalnız ön yüzü, z hizasında (kesit yüzündeki bölgeler)
function face(pts, z, mat, holes = []) {
  const m = new THREE.Mesh(new THREE.ShapeGeometry(shapeOf(pts, holes), 1), mat);
  m.position.z = z;
  return m;
}
// iki eşlenik çizgi (aynı sayıda [x, y] noktası) arasında düz şerit, z hizasında; closed: son nokta ilkine bağlanır
function strip(a, b, z, mat, closed = false) {
  const n = a.length, m = closed ? n : n - 1, pos = [];
  for (let i = 0; i < m; i++) {
    const j = (i + 1) % n, A = a[i], B = a[j], Q = b[j], E = b[i];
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
// halka (iki eşmerkezli elips arası), z hizasında
const ring = (cx, cy, r0, r1, z, mat, n = 40, e = 1, rot = 0) => strip(ellipse(cx, cy, r1, r1 * e, n, rot), ellipse(cx, cy, r0, r0 * e, n, rot), z, mat, true);
// halka dilimi çokgeni (merkez cx, cy; yarıçap r0 .. r1; açı a0 .. a1)
const sector = (cx, cy, r0, r1, a0, a1, n = 6) => { const o = [], i = []; for (let k = 0; k <= n; k++) { const a = a0 + (a1 - a0) * k / n; o.push([cx + r1 * Math.cos(a), cy + r1 * Math.sin(a)]); i.push([cx + r0 * Math.cos(a), cy + r0 * Math.sin(a)]); } return [...o, ...i.reverse()]; };
// kapalı çokgeni w kadar dışa (w < 0: içe) öteler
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
// açık yoldan şerit çokgeni (yarı genişlik w)
const band = (c, w) => [...offsetPath(c, w), ...offsetPath(c, -w).reverse()];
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
// ince lif / damar: noktalardan (Vector3 ya da [x, y] + z) geçen az köşeli tüp
function wire(pts, r, mat, seg = 24, radial = 6, z = 0) {
  const p3 = pts.map(p => (p.isVector3 ? p : V(p[0], p[1], p[2] ?? z)));
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p3, false, 'centripetal'), seg, r, radial, false), mat);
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
// sahne içi küçük yazı: saydam zeminli düzlem, tıklamada atlanır; h yazının yüksekliği (cm)
function textPlate(text, h, x, y, z = 0, color = '#eef2f7', rot = 0) {
  const c = document.createElement('canvas'), fs = 64, font = `600 ${fs}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  let q = c.getContext('2d'); q.font = font;
  c.width = Math.ceil(q.measureText(text).width) + 24; c.height = fs + 28;
  q = c.getContext('2d'); q.font = font; q.textAlign = 'center'; q.textBaseline = 'middle';
  q.lineWidth = 8; q.strokeStyle = 'rgba(14, 16, 22, 0.85)'; q.strokeText(text, c.width / 2, c.height / 2 + 2);
  q.fillStyle = color; q.fillText(text, c.width / 2, c.height / 2 + 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(h * c.width / c.height, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  m.position.set(x, y, z); m.rotation.z = rot;
  return thru(m);
}
// etiket sütunu: anahtarlar parçadaki noktanın yüksekliğine göre sıralanır (çizgiler kesişmesin) ve x hizasında, y0 (alt) ile
// y1 (üst) arasına eşit aralıkla dizilir
function column(items, keys, x, y0, y1, z = 0, align = 'start') {
  const ks = [...keys].sort((a, b) => items[a].at.y - items[b].at.y);
  ks.forEach((k, i) => { items[k].lp = V(x, y0 + (i + 0.5) * (y1 - y0) / ks.length, z); items[k].align = align; });
}
// görünmez köşe parçaları: çerçeveleme kutusu etiketlerin yerini de içine alsın
function reserve(g, x0, x1, y0, y1, z = 0) {
  for (const [x, y] of [[x0, y0], [x1, y1]]) { const m = box(0.01, 0.01, 0.01, basic(0xffffff), x, y, z); m.visible = false; g.add(thru(m)); }
}
// kesit yüzündeki düz katmanların malzemesi (iki yüzlü)
const flatMat = (c, e = 0.16, opacity = 1) => std(c, { emissive: e, side: THREE.DoubleSide, opacity });
// anahtarlı parça grubu
const part = (parent, key, ...ms) => { const p = new THREE.Group(); p.add(...ms); parent.add(tag(p, key)); return p; };
// öğe olmayan bağlam parçası: tıklamayı durdurur, seçim yapmaz
const block = o => tag(o, '_');
// yol üzerindeki s uzaklığındaki nokta ve doğrultu: [x, y, açı]
function along(c, s) {
  let i = 0;
  for (; i < c.length - 2; i++) { const d = Math.hypot(c[i + 1][0] - c[i][0], c[i + 1][1] - c[i][1]); if (s <= d) break; s -= d; }
  const a = c[i], b = c[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = Math.min(Math.max(s / l, 0), 1);
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[1] - a[1], b[0] - a[0])];
}
const lengthOf = c => c.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - c[i][0], p[1] - c[i][1]), 0);
// yolun f0 .. f1 (boy oranı) arasındaki n + 1 noktası
const sub = (c, f0, f1, n = 8) => { const L = lengthOf(c); return Array.from({ length: n + 1 }, (_, i) => along(c, (f0 + (f1 - f0) * i / n) * L).slice(0, 2)); };
// ok ucu (koni), xy düzleminde açı ang yönüne bakar
function head(x, y, ang, z, mat, r = 0.09, h = 0.22) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 12), mat); m.position.set(x, y, z); m.rotation.z = ang - Math.PI / 2; return m;
}
// ışın (o noktasından a açısıyla) ile kapalı çokgenin kesişme uzaklıkları (küçükten büyüğe)
function hits(poly, o, a) {
  const dx = Math.cos(a), dy = Math.sin(a), out = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length], ex = q[0] - p[0], ey = q[1] - p[1], den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-12) continue;
    const t = ((p[0] - o[0]) * ey - (p[1] - o[1]) * ex) / den, s = ((p[0] - o[0]) * dy - (p[1] - o[1]) * dx) / den;
    if (t > 0 && s >= 0 && s < 1) out.push(t);
  }
  return out.sort((a, b) => a - b);
}

// ---------------------------------------------------------------------------------------------------------------
// 1. basamak: Rinde und Mark. Önden bakılan sol böbreğin frontal kesiti (Hilum solda): dışta Capsula fibrosa (arkada
// böbreğin dış yüzü kubbe olarak), altında taneli Rinde (koyu benekler: Nierenkörperchen), Rinde'ye ışınsal uzanan ve
// kapsüle varmayan açık Markstrahlen, üç Markpyramide (Außenstreifen, Innenstreifen, Innenzone ton farkıyla; çizgili) ve
// aralarında Sinus'a inen Columnae renales. Papillen Sinus'a çıkıntı yapar ve küçük Kelch'lerin içine açılır (uçta Area
// cribrosa delikleri); Kelch'ler Nierenbecken'de birleşir, Ureter aşağı iner. Arterler: A. renalis → Sinus'ta dallar →
// Columnae içinde Aa. interlobares → piramit tabanında Aa. arcuatae → kapsüle doğru Aa. corticales radiatae.
// ---------------------------------------------------------------------------------------------------------------
function overview() {
  const g = new THREE.Group(), items = {}, rnd = rng(11);
  const DS = 0.5, S = [-0.75, 0], CT = 0.95;
  const C = { cortex: 0xc9677c, os: 0xeaa9b6, is: 0xd5899b, iz: 0xf4d0d7, pap: 0xfae2e6, ray: 0xeaa9b6, fat: 0xf4e3a8, wall: 0xa77bb8, urine: 0xfcf3d2 };
  const M = {};
  for (const k of Object.keys(C)) M[k] = flatMat(C[k]);
  M.base = std(C.cortex, { emissive: 0.16 }); M.cap = std(0xe6dbd3, { emissive: 0.22 }); M.surf = std(0xbf776d, { side: THREE.DoubleSide, emissive: 0.18 });
  M.glom = std(0x8e2a4f, { emissive: 0.2 }); M.stri = std(0xb9677f, { emissive: 0.18 }); M.dot = std(0x7a3a5c, { emissive: 0.2 }); M.art = std(0xd0262e, { emissive: 0.3 });
  const dir = a => [Math.cos(a), Math.sin(a)], at = (r, a) => [S[0] + r * Math.cos(a), S[1] + r * Math.sin(a)];
  const add = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k];
  // Parenchym: dış kenar ve Hilum'dan içeri giren Sinus duvarı (saat yönünün tersine)
  const P = loop([[0.3, 3.95], [-0.75, 3.75], [-1.6, 3.1], [-2.05, 2.15], [-2.1, 1.5], [-1.8, 1.22], [-1.1, 1.5], [-0.45, 1.45], [0.05, 0.95], [0.22, 0], [0.05, -0.95], [-0.45, -1.45], [-1.1, -1.5], [-1.8, -1.22], [-2.1, -1.5], [-2.05, -2.15], [-1.6, -3.1], [-0.75, -3.75], [0.3, -3.95], [1.4, -3.6], [2.25, -2.7], [2.65, -1.4], [2.75, 0], [2.65, 1.4], [2.25, 2.7], [1.4, 3.6]], 180);
  const OF = loop([[0.3, 3.95], [-0.75, 3.75], [-1.6, 3.1], [-2.05, 2.15], [-2.1, 1.5], [-1.75, 0.95], [-1.62, 0], [-1.75, -0.95], [-2.1, -1.5], [-2.05, -2.15], [-1.6, -3.1], [-0.75, -3.75], [0.3, -3.95], [1.4, -3.6], [2.25, -2.7], [2.65, -1.4], [2.75, 0], [2.65, 1.4], [2.25, 2.7], [1.4, 3.6]], 120);
  const rIn = a => hits(P, S, a)[0], rOut = a => { const h = hits(P, S, a); return h[h.length - 1]; }, rB = a => rOut(a) - CT;
  // Markpyramiden: [eksen açısı, yarı açı]
  const PY = [[72 * RAD, 23 * RAD], [0, 25 * RAD], [-72 * RAD, 23 * RAD]].map(([th, ph]) => {
    const u = dir(th), n = dir(th + Math.PI / 2), ra = rIn(th) - 0.4, rc = 0.3, c = at(ra + 0.28, th), N = 16;
    const base = Array.from({ length: N + 1 }, (_, k) => { const a = th - ph + 2 * ph * k / N; return at(rB(a), a); });
    const side = sg => { const cr = base[sg > 0 ? N : 0], ce = add(c, n, sg * rc), m = [cr[0] + (ce[0] - cr[0]) * 0.55, cr[1] + (ce[1] - cr[1]) * 0.55]; return path([cr, add(m, n, -sg * 0.07), ce], 16); };
    const sp = side(1), sm = side(-1);
    const cap = Array.from({ length: 13 }, (_, k) => { const b = (90 + 15 * k) * RAD; return add(add(c, u, rc * Math.cos(b)), n, rc * Math.sin(b)); });
    const poly = [...base, ...sp.slice(1, -1), ...cap, ...[...sm].reverse().slice(1, -1)];
    const zone = f => [...base, ...sub(sp, 0, f).slice(1), ...sub(sm, 0, f).reverse().slice(0, -1)];
    const pap = [...sub(sp, 0.78, 1).slice(0, -1), ...cap, ...sub(sm, 0.78, 1).reverse().slice(1)];
    return { th, ph, u, n, ra, rc, c, base, sp, sm, poly, zone, pap };
  });
  // Sinus yağı (Hilum'dan biraz taşar; Rinde'nin arkasında kalan kısmı görünmez)
  const fatP = grow(loop([[-1.8, 1.22], [-1.1, 1.5], [-0.45, 1.45], [0.05, 0.95], [0.22, 0], [0.05, -0.95], [-0.45, -1.45], [-1.1, -1.5], [-1.8, -1.22], [-2.25, -1.1], [-2.4, 0], [-2.25, 1.1]], 64), 0.08);
  g.add(block(face(fatP, -0.02, M.fat)));
  // Columnae renales: iki komşu piramidin arasında, piramit tabanı hizasından Sinus'a kadar
  const COL = [[0, 1], [1, 2]].map(([i, j]) => {
    const A = PY[i], B = PY[j], a0 = A.th - A.ph, a1 = B.th + B.ph, am = (a0 + a1) / 2;
    const cm = Array.from({ length: 9 }, (_, k) => { const a = a0 + (a1 - a0) * k / 8; return at(rB(a) + 0.02, a); });
    return [...cm, ...B.sp.slice(1), at(rIn(am) - 0.02, am), ...[...A.sm].reverse()];
  });
  // Markstrahlen: piramit tabanından kapsüle doğru, kapsüle varmadan biten açık ışınlar
  const RAYS = [];
  for (const p of PY) for (const k of [-0.75, -0.25, 0.25, 0.75]) {
    const a = p.th + k * p.ph, d = dir(a), nn = [-d[1], d[0]], r0 = rB(a) - 0.1, r1 = rOut(a) - 0.3, p0 = at(r0, a), p1 = at(r1, a);
    RAYS.push([add(p0, nn, -0.075), add(p1, nn, -0.03), add(p1, nn, 0.03), add(p0, nn, 0.075)]);
  }
  // Nierenkörperchen benekleri (Rinde ve Columnae)
  const dots = scatter(rnd, 170, P, [fatP, ...PY.map(p => grow(p.poly, 0.06)), ...RAYS.map(r => grow(r, 0.05))], 0.12, 0.2);
  const dotOf = list => list.map(([x, y]) => [x, y, 0.012, 0.045, 1.1, 1, 0.4]);
  const inCol = ([x, y]) => COL.some(c => inside(c, x, y));
  // Rinde: taban gövde (parlamaz) ve dış kenar boyunca görünen kuşak
  { const base = plate(P, -DS, 0, M.base); base.userData.noGlow = true;
    const i0 = nearest(P, [-2.08, -1.8]), i1 = nearest(P, [-2.08, 1.8]), outer = arc(P, i0, i1), inner = offsetPath(outer, CT);
    part(g, 'cortex', base, strip(outer, inner, 0.004, M.cortex), blobs(dotOf(dots.filter(d => !inCol(d))), M.glom));
    items.cortex = { at: V(...at(rB(0) + 0.45, 0), 0.02) }; }
  part(g, 'column', fuse(COL.map(c => face(c, 0.006, M.cortex)), M.cortex), blobs(dotOf(dots.filter(inCol)), M.glom));
  items.column = { at: V(...at((rIn(-37 * RAD) + rB(-37 * RAD)) / 2, -37 * RAD), 0.02) };
  part(g, 'ray', fuse(RAYS.map(r => face(r, 0.008, M.ray)), M.ray));
  items.ray = { at: V(...at(rB(6.25 * RAD) + 0.4, 6.25 * RAD), 0.02) };
  // Markpyramiden: Innenzone (soluk) üstünde Außenzone'nin iki şeridi; papillaya doğru birleşen çizgiler
  { const lines = [];
    for (const p of PY) for (let k = 1; k < 10; k++) {
      const b = p.base[Math.round(k / 10 * (p.base.length - 1))], e0 = along(p.sm, 0.78 * lengthOf(p.sm)), e1 = along(p.sp, 0.78 * lengthOf(p.sp));
      lines.push(wire([[b[0], b[1]], [e0[0] + (e1[0] - e0[0]) * k / 10, e0[1] + (e1[1] - e0[1]) * k / 10]], 0.012, M.stri, 2, 4, 0.02));
    }
    part(g, 'pyramid', fuse(PY.map(p => face(p.poly, 0.014, M.iz)), M.iz), fuse(PY.map(p => face(p.zone(0.55), 0.016, M.is)), M.is), fuse(PY.map(p => face(p.zone(0.25), 0.018, M.os)), M.os), fuse(lines, M.stri));
    items.pyramid = { at: V(...at(rB(-0.1) - 0.75, -0.1), 0.03) }; }
  // Kelch, Nierenbecken, Ureter: önce duvar (Urothel, mor), üstünde idrar dolu lümen
  { const lum = [], Pc = [-1.45, 0];
    for (const p of PY) {
      const w = p.rc + 0.12, bot = add(p.c, p.u, -w);
      lum.push([add(add(p.c, p.u, 0.22), p.n, p.rc + 0.03), add(add(p.c, p.u, 0.06), p.n, w), ...Array.from({ length: 13 }, (_, k) => { const b = (90 + 15 * k) * RAD; return add(add(p.c, p.u, w * Math.cos(b)), p.n, w * Math.sin(b)); }), add(add(p.c, p.u, 0.06), p.n, -w), add(add(p.c, p.u, 0.22), p.n, -p.rc - 0.03)]);
      lum.push(band(path([add(bot, p.u, 0.08), [(bot[0] + Pc[0]) / 2, (bot[1] + Pc[1]) / 2], Pc], 12), 0.13));
    }
    lum.push(loop([[-0.95, 0.42], [-1.45, 0.62], [-2.0, 0.52], [-2.45, 0.3], [-2.62, -0.05], [-2.5, -0.4], [-2.0, -0.55], [-1.45, -0.6], [-0.95, -0.4], [-0.82, 0]], 40));
    lum.push(band(path([[-2.4, -0.2], [-2.72, -0.9], [-2.84, -1.8], [-2.8, -3.2]], 20), 0.11));
    part(g, 'calyx', fuse(lum.map(l => face(grow(l, 0.07), 0.033, M.wall)), M.wall), fuse(lum.map(l => face(l, 0.036, M.urine)), M.urine));
    const L = PY[2]; items.calyx = { at: V(...add(add(L.c, L.n, L.rc + 0.06), L.u, 0.1), 0.04) }; }
  // Papillen: piramidin ucu; Area cribrosa: Ductus papillares'in delikleri
  { const holes = [];
    for (const p of PY) for (const [da, dl] of [[-0.18, 0], [-0.1, 0.13], [-0.1, -0.13], [0.02, 0.06], [0.02, -0.07], [0.12, 0.15], [0.12, -0.15]]) holes.push([...add(add(p.c, p.u, da), p.n, dl), 0.045, 0.028, 1, 1, 0.3]);
    part(g, 'papilla', fuse(PY.map(p => face(p.pap, 0.04, M.pap)), M.pap), blobs(holes, M.dot));
    items.papilla = { at: V(...add(PY[1].c, PY[1].u, 0.05), 0.05) }; }
  // Arterler: A. renalis → Sinus'ta dallar → Aa. interlobares (Columnae'da) → Aa. arcuatae (piramit tabanında, birbirine
  // bağlanmaz) → Aa. corticales radiatae (kapsüle doğru) ve onlardan Vasa afferentia'ya giden kısa dallar
  { const ws = [], H = [-1.75, 0.78], zA = 0.08;
    ws.push(wire([[-3.05, 0.95], [-2.3, 0.85], H], 0.1, M.art, 12, 8, zA));
    const radiate = a => {
      const r0 = rB(a), r1 = rOut(a) - 0.22, d = dir(a), nn = [-d[1], d[0]];
      ws.push(wire([at(r0, a), at(r1, a)], 0.03, M.art, 4, 6, zA));
      for (const [f, sg] of [[0.35, 1], [0.6, -1], [0.82, 1]]) { const q = at(r0 + (r1 - r0) * f, a); ws.push(wire([q, add(add(q, d, 0.14), nn, sg * 0.14)], 0.022, M.art, 2, 5, zA)); }
    };
    const arcuate = (a0, a1) => ws.push(wire(Array.from({ length: 9 }, (_, k) => at(rB(a0 + (a1 - a0) * k / 8) + 0.03, a0 + (a1 - a0) * k / 8)), 0.046, M.art, 24, 6, zA));
    for (const [a, arcs] of [[36 * RAD, [68, 4]], [-36 * RAD, [-4, -68]], [110 * RAD, [76]], [-110 * RAD, [-76]]]) {
      const q0 = at(rIn(a) + 0.1, a), q1 = at(rB(a), a);
      ws.push(wire([H, at(rIn(a) * 0.6, a), q0], 0.07, M.art, 16, 7, zA), wire([q0, q1], 0.055, M.art, 6, 7, zA));
      for (const e of arcs) arcuate(a, e * RAD);
      radiate(a);
    }
    for (const p of PY) for (const k of [-0.5, 0.5]) radiate(p.th + k * p.ph);
    part(g, 'arteries', fuse(ws, M.art));
    items.arteries = { at: V(...at(rB(-16 * RAD) + 0.03, -16 * RAD), zA + 0.06) }; }
  // Capsula fibrosa: kesit kenarında halka ve arkada böbreğin dış yüzü
  { const OR = grow(P, 0.1), i = nearest(P, [2.75, 1.25]);
    part(g, 'capsule', plate(OR, -DS, 0.03, M.cap, [P]), dome(grow(OF, 0.1), -DS, 1.3, M.surf));
    items.capsule = { at: V((P[i][0] + OR[i][0]) / 2, (P[i][1] + OR[i][1]) / 2, 0.04) }; }
  g.add(textPlate('Ureter', 0.3, -2.2, -3.55, 0.05));
  column(items, Object.keys(items), 3.5, -3.9, 3.9, 0.05);
  reserve(g, -3.1, 5.9, -4.1, 4.1);
  return { group: g, items, dir: V(0.25, 0.18, 1) };
}

// ---------------------------------------------------------------------------------------------------------------
// 2. basamak: Nephron und Sammelrohr. Arkada Rinde, Außenstreifen, Innenstreifen ve Innenzone bantları (solda adları).
// Sağda renk kodlu juxtamedulläres Nephron (uzun kıvrım): Nierenkörperchen Mark sınırına yakın; proksimal Konvolut,
// Pars recta (Markstrahl'den Außenstreifen sonuna), ince inen ve çıkan kol (Innenzone'de döner), kalın çıkan kol (kendi
// cisimciğinin Gefäßpol'üne döner: Macula densa), distal Konvolut, Verbindungstubulus → Sammelrohr. Solda daha soluk ve
// ince çizilen kortikales Nephron (cisimcik kapsüle yakın, kısa kıvrım Innenstreifen'de döner). Ortada iki Nephron'u alan
// Sammelrohr Papille'ye iner. Damarlar: Rinde'de peritubuläre Kapillaren, juxtamedullär Vas efferens'ten Vasa recta.
// ---------------------------------------------------------------------------------------------------------------
function taper(pts, r0, r1, mat, seg = 24, radial = 10) {
  const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), geo = new THREE.TubeGeometry(c, seg, 1, radial, false);
  const pos = geo.attributes.position, p = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) {
    c.getPointAt(i / seg, p); const r = r0 + (r1 - r0) * i / seg;
    for (let j = 0; j <= radial; j++) { const k = i * (radial + 1) + j; pos.setXYZ(k, p.x + (pos.getX(k) - p.x) * r, p.y + (pos.getY(k) - p.y) * r, p.z + (pos.getZ(k) - p.z) * r); }
  }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}
const lighten = (c, f) => new THREE.Color(c).lerp(new THREE.Color(0xffffff), f).getHex();
function nephron() {
  const g = new THREE.Group(), items = {}, rnd = rng(5);
  const X0 = -3.0, X1 = 2.9, Y0 = -3.9, Y1 = 3.9, YC = 1.2, YO = -0.2, YI = -1.5, D = 0.4, zt = 0.26;
  const COL = { corp: 0xb03c62, bow: 0xf4dce5, pct: 0xd9506e, pst: 0xe37590, thin: 0xfdf9fa, tal: 0xc274a8, dct: 0xeaa0c2, cnt: 0xa98fd6, cd: 0xcfdcee, md: 0x5a2a72 };
  const mat = (c, f = 0) => std(lighten(c, f), { emissive: 0.2 });
  // arka plan: dört bant (bağlam; tıklamayı durdurur) ve sınır çizgileri, solda bantların adları (dikey)
  { const bands = [[YC, Y1, 0xe9c3cb], [YO, YC, 0xeed2d8], [YI, YO, 0xe6c2cb], [Y0, YI, 0xf2dde1]].map(([a, b, c]) => box(X1 - X0, b - a, D, std(c, { emissive: 0.2 }), (X0 + X1) / 2, (a + b) / 2, -D / 2));
    const lm = basic(0xfff7fa), ls = [YC, YO, YI].map(y => box(X1 - X0, 0.025, 0.01, lm, (X0 + X1) / 2, y, 0.004));
    g.add(block(new THREE.Group().add(...bands, fuse(ls, lm))));
    for (const [t, y] of [['Rinde', (YC + Y1) / 2], ['Außenstreifen', (YO + YC) / 2], ['Innenstreifen', (YI + YO) / 2], ['Innenzone', (Y0 + YI) / 2]]) g.add(textPlate(t, 0.24, X0 - 0.22, y, 0.02, '#eef2f7', Math.PI / 2)); }
  const T = (pts, z = zt) => pts.map(p => V(p[0], p[1], p[2] ?? z));
  const tubeOf = (pts, r, m, seg = 60, z = zt) => wire(T(pts, z), r, m, seg, 10);
  // --- juxtamedulläres Nephron (sağda; bölüm bölüm etiketli) ---
  const JC = [0.55, 1.95], JR = 0.36;
  { const bow = std(COL.bow, { emissive: 0.25, opacity: 0.55 }), tuft = mat(COL.corp), af = std(0xd0262e, { emissive: 0.3 });
    part(g, 'corpuscle', sphere(JR, bow, JC[0], JC[1], zt, 1, 1, 0.85), sphere(JR * 0.74, tuft, JC[0] + 0.03, JC[1], zt, 1, 1, 0.85), tubeOf([[-0.62, 2.08], [-0.2, 2.02], [JC[0] - JR + 0.04, JC[1] + 0.04]], 0.055, af, 12, 0.14));
    items.corpuscle = { at: V(JC[0] + 0.18, JC[1] + 0.12, zt + 0.3) }; }
  const pctP = [[0.91, 1.95], [1.25, 1.75], [1.55, 1.95], [1.3, 2.3], [1.0, 2.55], [1.25, 2.9], [1.7, 2.95], [1.95, 2.6], [1.7, 2.3], [2.0, 2.05], [2.35, 2.3], [2.45, 1.95], [2.45, 1.7]];
  part(g, 'pct', tubeOf(pctP, 0.13, mat(COL.pct), 120));
  items.pct = { at: V(1.7, 2.95, zt + 0.13) };
  part(g, 'pst', tubeOf([[2.45, 1.72], [2.45, 0.8], [2.45, YO]], 0.12, mat(COL.pst), 20));
  items.pst = { at: V(2.45, 0.55, zt + 0.12) };
  part(g, 'thin', tubeOf([[2.45, YO + 0.02], [2.45, -3.05], [2.4, -3.35], [2.2, -3.5], [2.0, -3.35], [1.95, -3.05], [1.95, YI]], 0.06, mat(COL.thin), 60));
  items.thin = { at: V(2.45, -2.3, zt + 0.06) };
  { const talP = [[1.95, YI - 0.02], [1.95, 1.1], [1.75, 1.38], [1.0, 1.42], [0.35, 1.48], [0.1, 1.7], [0.12, 1.95]];
    part(g, 'tal', tubeOf(talP, 0.09, mat(COL.tal), 70, zt + 0.02), blobs([[0.15, 1.82, zt + 0.1, 0.035], [0.11, 1.9, zt + 0.11, 0.035], [0.14, 1.98, zt + 0.1, 0.035], [0.2, 1.75, zt + 0.1, 0.035]], mat(COL.md)));
    items.tal = { at: V(1.95, -0.55, zt + 0.1) }; }
  part(g, 'dct', tubeOf([[0.12, 1.97], [0.0, 2.25], [0.3, 2.5], [0.65, 2.6], [0.55, 2.95], [0.1, 2.85], [-0.15, 3.1]], 0.1, mat(COL.dct), 50));
  items.dct = { at: V(0.65, 2.62, zt + 0.1) };
  part(g, 'cnt', tubeOf([[-0.15, 3.1], [-0.4, 3.38], [-0.76, 3.45]], 0.085, mat(COL.cnt), 14), tubeOf([[-1.08, 3.0], [-1.4, 3.3], [-1.75, 3.55]], 0.07, mat(COL.cnt, 0.3), 14));
  items.cnt = { at: V(-0.42, 3.38, zt + 0.08) };
  // Sammelrohr: Markstrahl'de başlar, Papille'ye doğru genişler
  part(g, 'cd', taper(T([[-0.9, 3.78], [-0.9, 1.0], [-0.9, -2.0], [-0.9, Y0 + 0.02]]), 0.15, 0.24, mat(COL.cd), 40));
  items.cd = { at: V(-0.9, -2.6, zt + 0.22) };
  // --- kortikales Nephron (solda, soluk ve ince): cisimcik kapsüle yakın, kısa kıvrım ---
  { const f = 0.35, s = 0.8;
    part(g, 'juxta', sphere(0.3, std(COL.bow, { emissive: 0.25, opacity: 0.55 }), -2.2, 3.25, zt, 1, 1, 0.85), sphere(0.22, mat(COL.corp, f), -2.18, 3.25, zt, 1, 1, 0.85),
      tubeOf([[-1.95, 3.12], [-1.7, 2.9], [-1.95, 2.65], [-2.4, 2.75], [-2.7, 2.5], [-2.45, 2.2], [-2.0, 2.3], [-1.7, 2.1], [-1.55, 1.85], [-1.55, 1.6]], 0.13 * s, mat(COL.pct, f), 90),
      tubeOf([[-1.55, 1.62], [-1.55, YO]], 0.12 * s, mat(COL.pst, f), 10), tubeOf([[-1.55, YO + 0.02], [-1.55, -0.85]], 0.05, mat(COL.thin), 6),
      tubeOf([[-1.55, -0.83], [-1.6, -1.05], [-1.75, -1.13], [-1.9, -1.05], [-1.95, -0.85], [-1.95, 2.55], [-2.1, 2.92]], 0.09 * s, mat(COL.tal, f), 50, zt + 0.03),
      tubeOf([[-2.12, 2.95], [-2.55, 3.05], [-2.75, 3.42], [-2.45, 3.65], [-2.1, 3.62], [-1.75, 3.55]], 0.1 * s, mat(COL.dct, f), 40));
    items.juxta = { at: V(-1.55, 0.5, zt + 0.1) }; }
  // --- damarlar: Rinde'de peritubuläre Kapillaren (ağ), Mark'ta Vasa recta (juxtamedullär Vas efferens'ten; inen kollar
  // kırmızı, çıkan kollar mavi-mor) ---
  { const am = std(0xd0353f, { emissive: 0.28 }), vm = std(0x5c62c9, { emissive: 0.28 }), cm = std(0xc4566e, { emissive: 0.25 }), A = [], Vn = [], cap = [];
    A.push(wire(T([[JC[0] - JR + 0.05, JC[1] - 0.1], [-0.05, 1.6], [0.05, 1.15]], 0.12), 0.05, am, 12, 6));
    const XS = [0.12, 0.52, 0.92, 1.32], BOT = [-0.9, -1.9, -2.7, -3.3];
    XS.forEach((x, i) => {
      const b = BOT[i], xa = x + 0.2;
      A.push(wire(T([[0.05, 1.15], [x, 0.85], [x, b + 0.15], [x + 0.03, b]], 0.12), 0.055, am, 30, 6));
      Vn.push(wire(T([[x + 0.03, b], [x + 0.1, b - 0.08], [xa - 0.02, b], [xa, b + 0.2], [xa, 1.0], [xa + 0.05, YC + 0.12]], 0.12), 0.055, vm, 36, 6));
    });
    for (const y of [1.45, 1.95, 2.45, 2.95, 3.45]) { const pts = []; for (let i = 0; i <= 18; i++) { const x = X0 + 0.1 + i * (X1 - X0 - 0.2) / 18; pts.push([x, y + Math.sin(i * 1.7 + y * 3) * 0.1]); } cap.push(wire(T(pts, 0.08), 0.028, cm, 60, 5)); }
    for (let i = 0; i < 14; i++) { const x = X0 + 0.25 + i * 0.42 + rnd() * 0.1, y = 1.45 + Math.floor(rnd() * 4) * 0.5; cap.push(wire(T([[x, y], [x + 0.08, y + 0.25], [x - 0.02, y + 0.5]], 0.08), 0.028, cm, 8, 5)); }
    part(g, 'vasa', fuse(A, am), fuse(Vn, vm), fuse(cap, cm));
    items.vasa = { at: V(1.52, -1.2, 0.18) }; }
  column(items, Object.keys(items), 3.35, -3.9, 3.9, zt);
  reserve(g, X0 - 0.4, 5.8, Y0, Y1);
  return { group: g, items, dir: V(0.18, 0.14, 1) };
}

// ---------------------------------------------------------------------------------------------------------------
// 3. basamak: Nierenkörperchen, önden açılmış. Bowman-Kapsel'in parietal yaprağı kesit kenarında halka (yassı çekirdekler)
// ve arkada çanak; içte soluk Kapselraum. Üstte Gefäßpol: geniş Vas afferens soldan girer, dar Vas efferens sağa çıkar;
// aralarında extraglomeruläres Mesangium yastığı ve aynı Nephron'un distal tübülü (kesit; alt duvarında Macula densa).
// Glomerulus: lobüller halinde kıvrılan kılcal kıvrımlar, lobüllerin ortasında Gefäßpol'den dallanan Mesangium (matriks ve
// koyu çekirdekler), kıvrımların üstünde uzantılarıyla onları saran Podozyten. Altta Harnpol: Kapselraum proksimal tübüle
// açılır.
// ---------------------------------------------------------------------------------------------------------------
function corpuscle() {
  const g = new THREE.Group(), items = {};
  const O = [0, -0.1], R = 2.35, TC = [0, -0.15];
  const M = { par: std(0xeec9d2, { emissive: 0.2 }), parOut: std(0xe2b5c0, { emissive: 0.18, side: THREE.DoubleSide }), flat: std(0x4b2a7a, { emissive: 0.22 }), space: flatMat(0xfbf0cc, 0.3),
    cap: std(0xd65a6e, { emissive: 0.22 }), mes: std(0xc9a6d8, { emissive: 0.22 }), mesN: std(0x3f2470, { emissive: 0.2 }), pod: std(0xa77fd0, { emissive: 0.24 }), podN: std(0x3a2068, { emissive: 0.2 }),
    aff: std(0xd23a48, { emissive: 0.26 }), eff: std(0xa8385e, { emissive: 0.26 }), dt: std(0xe8a3c0, { emissive: 0.2 }), dtL: flatMat(0xfdf2f5, 0.3), md: std(0x4a2470, { emissive: 0.2 }),
    lacis: std(0xd9c2e6, { emissive: 0.22 }), pct: std(0xd9506e, { emissive: 0.2 }), brush: std(0xa0306a, { emissive: 0.2 }) };
  const pt = (r, a, c = O) => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  // parietales Blatt: iki yay (kutuplarda açık), kenarda yassı çekirdekler; arkada çanak (böbrek cisimciğinin arka yarısı)
  { const arcP = (a0, a1, n = 40) => { const o = [], i = []; for (let k = 0; k <= n; k++) { const a = a0 + (a1 - a0) * k / n; o.push(pt(R + 0.06, a)); i.push(pt(R - 0.12, a)); } return [...o, ...i.reverse()]; };
    const nuc = [];
    for (const [a0, a1] of [[-74 * RAD, 76 * RAD], [104 * RAD, 254 * RAD]]) for (let a = a0 + 0.12; a < a1 - 0.08; a += 0.26) { const p = pt(R - 0.03, a); nuc.push([p[0], p[1], 0.07, 0.06, 2.4, 0.6, 0.5, a + Math.PI / 2]); }
    part(g, 'parietal', plate(arcP(-74 * RAD, 76 * RAD), -0.3, 0.06, M.par), plate(arcP(104 * RAD, 254 * RAD), -0.3, 0.06, M.par), blobs(nuc, M.flat), dome(ellipse(O[0], O[1], R + 0.06, R + 0.06, 64), -0.3, 1.5, M.parOut));
    const p = pt(R - 0.03, -22 * RAD); items.parietal = { at: V(p[0], p[1], 0.07) }; }
  // Kapselraum (Primärharn): kesit düzleminin biraz arkasında soluk disk
  part(g, 'space', face(ellipse(O[0], O[1], R - 0.1, R - 0.1, 64), -0.55, M.space));
  { const p = pt(2.0, 28 * RAD); items.space = { at: V(p[0], p[1], -0.54) }; }
  // Glomerulus: altı çevre lobülü ve bir orta lobül; her lobülde iki tur kılcal kıvrım (önde geniş, arkada dar)
  const LOB = [120, 180, 240, 300, 0, 60].map(d => ({ c: pt(0.95, d * RAD, TC), a: d * RAD, r: 0.5 })).concat([{ c: [0, -0.2], a: -Math.PI / 2, r: 0.4 }]);
  const POLE = [0, 2.2];
  { const loops = [];
    LOB.forEach((L, i) => {
      const pts = [V(POLE[0] - 0.16, POLE[1] - 0.05, 0)], t0 = L.a + Math.PI;
      for (let k = 0; k <= 10; k++) { const t = t0 + k / 10 * TAU * 0.9; pts.push(V(L.c[0] + L.r * Math.cos(t), L.c[1] + L.r * Math.sin(t), 0.2 - k * 0.025)); }
      for (let k = 0; k <= 8; k++) { const t = t0 + TAU * 0.9 - k / 8 * TAU * 0.85; pts.push(V(L.c[0] + L.r * 0.72 * Math.cos(t), L.c[1] + L.r * 0.72 * Math.sin(t), -0.3 - (k % 2) * 0.1)); }
      pts.push(V(POLE[0] + 0.16, POLE[1] - 0.05, -0.05));
      loops.push(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), 140, 0.16, 8, false), M.cap));
      L.i = i;
    });
    part(g, 'capillary', fuse(loops, M.cap));
    const L = LOB[4]; items.capillary = { at: V(L.c[0] + L.r, L.c[1] - 0.05, 0.36) }; }
  // Mesangium: Gefäßpol'den lobüllerin ortasına dallanan sap; lobül ortalarında matriks ve Mesangiumzellen çekirdekleri
  { const st = [wire([V(0, 2.25, 0.05), V(0, 1.4, 0.2), V(0, 0.4, 0.25), V(0, -0.2, 0.26)], 0.13, M.mes, 20, 8)], mat = [], nuc = [];
    for (const L of LOB) {
      if (L.c[1] > 0.3) st.push(wire([V(0, 1.2, 0.22), V(L.c[0] * 0.6, (L.c[1] + 1.2) / 2, 0.25), V(L.c[0], L.c[1], 0.26)], 0.095, M.mes, 10, 7));
      else if (L !== LOB[6]) st.push(wire([V(0, -0.2, 0.26), V(L.c[0] * 0.55, (L.c[1] - 0.2) / 2 - 0.05, 0.26), V(L.c[0], L.c[1], 0.26)], 0.095, M.mes, 10, 7));
      mat.push(sphere(0.2, M.mes, L.c[0], L.c[1], 0.24, 1, 1, 0.5));
      nuc.push([L.c[0] - 0.05, L.c[1] + 0.03, 0.33, 0.075, 1.2, 0.9, 0.5], [L.c[0] + 0.07, L.c[1] - 0.06, 0.32, 0.065, 1, 1.2, 0.5]);
    }
    part(g, 'mesangium', fuse([...st, ...mat], M.mes), blobs(nuc, M.mesN));
    items.mesangium = { at: V(0, -0.2, 0.36) }; }
  // Podozyten: kıvrımların ön yüzünde, gövde Kapselraum'a kabarır; uzantılar kılcalı sarar
  { const bodies = [], nuc = [], proc = [];
    const POD = [[0, -0.45], [0, 0.55], [1, -0.4], [1, 0.5], [2, 0.0], [3, -0.5], [3, 0.45], [4, -0.35], [4, 0.6], [5, 0.0], [6, 0.9]];
    for (const [i, dt] of POD) {
      const L = LOB[i], t = L.a + dt, x = L.c[0] + L.r * Math.cos(t), y = L.c[1] + L.r * Math.sin(t), zb = 0.48;
      bodies.push(sphere(0.15, M.pod, x, y, zb, 1.15, 1, 0.75)); nuc.push([x + 0.03, y + 0.02, zb + 0.08, 0.085, 1.1, 1, 0.6]);
      for (const s of [-1, 1]) { const q = []; for (let k = 0; k <= 4; k++) { const tt = t + s * k * 0.17; q.push(V(L.c[0] + L.r * Math.cos(tt), L.c[1] + L.r * Math.sin(tt), zb - k * 0.04 - 0.02)); } proc.push(wire(q, 0.035, M.pod, 10, 5)); }
      proc.push(wire([V(x, y, zb - 0.02), V(x + 0.16 * Math.cos(t), y + 0.16 * Math.sin(t), 0.3), V(x + 0.2 * Math.cos(t), y + 0.2 * Math.sin(t), 0.16)], 0.03, M.pod, 6, 5));
    }
    part(g, 'podocyte', fuse([...bodies, ...proc], M.pod), blobs(nuc, M.podN));
    const L = LOB[2], t = L.a; items.podocyte = { at: V(L.c[0] + L.r * Math.cos(t), L.c[1] + L.r * Math.sin(t), 0.6) }; }
  // Vas afferens (geniş) ve Vas efferens (dar): Gefäßpol'de kıvrımlara açılır / kıvrımlardan doğar
  part(g, 'afferent', wire([V(-2.95, 4.05, -0.05), V(-2.1, 3.7, 0), V(-1.2, 3.05, 0), V(-0.55, 2.45, 0), V(-0.18, 2.17, 0)], 0.34, M.aff, 40, 14));
  items.afferent = { at: V(-1.2, 3.05, 0.34) };
  part(g, 'efferent', wire([V(0.18, 2.17, -0.05), V(0.6, 2.55, -0.05), V(1.3, 3.15, -0.05), V(2.1, 3.7, -0.05), V(2.85, 3.95, -0.05)], 0.22, M.eff, 40, 12));
  items.efferent = { at: V(1.3, 3.15, 0.17) };
  // Gefäßpol: parietal yaprağın visseral yaprağa döndüğü yaka, arterioller arasında extraglomeruläres Mesangium, üstte
  // distal tübülün kesiti (alt duvarında sık çekirdekli Macula densa)
  { const DT = [0, 3.5], col = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.08, 8, 28), M.par), md = [];
    col.position.set(0, 2.22, 0); col.rotation.x = Math.PI / 2;
    for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.2; md.push([DT[0] + 0.33 * Math.cos(a), DT[1] + 0.33 * Math.sin(a), 0.42, 0.05, 0.7, 1.5, 0.5, a]); }
    part(g, 'vascular', col, sphere(0.3, M.lacis, 0, 2.78, 0, 1.15, 0.9, 0.8), rod(V(DT[0], DT[1], -0.6), V(DT[0], DT[1], 0.4), 0.45, M.dt, 24), face(ellipse(DT[0], DT[1], 0.2, 0.2, 20), 0.405, M.dtL), blobs(md, M.md));
    items.vascular = { at: V(0.32, 3.62, 0.42) }; }
  // Harnpol: Kapselraum proksimal tübülün lümenine açılır (yassı epitel → Bürstensaum'lu kübik epitel)
  { const c = [V(0, -2.2, -0.1), V(0, -2.75, -0.1), V(0.3, -3.35, -0.1), V(1.0, -3.8, -0.1), V(1.85, -3.95, -0.1)];
    const fun = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.62, 0.35, 24, 1, true), M.pct); fun.position.set(0, -2.3, -0.1);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.06, 8, 24), M.brush); lip.position.set(0, -2.14, -0.1); lip.rotation.x = Math.PI / 2;
    part(g, 'urinary', wire(c, 0.5, M.pct, 40, 16), fun, lip);
    items.urinary = { at: V(0.62, -3.55, 0.35) }; }
  column(items, Object.keys(items), 3.4, -3.9, 3.9, 0.3);
  reserve(g, -3.0, 5.8, -4.1, 4.2);
  return { group: g, items, dir: V(0.22, 0.2, 1) };
}

// ---------------------------------------------------------------------------------------------------------------
// 4. basamak: Blut-Harn-Schranke, enine kesit (üstte kılcal lümeni, altta Kapselraum). Üç kat: delikli (fenestriert)
// Endothel ve yüzündeki Glykokalyx; üç tabakalı GBM (Lamina rara interna, densa, externa); iki ayrı Podozyt'in
// dönüşümlü dizilen Fußfortsätze'leri (iki renk; alttaki ana uzantılar hangi ayağın hangi hücreden geldiğini gösterir) ve
// aralarındaki Schlitzmembran (sağ altta büyüteç: Nephrin fermuarı). Lümende bir eritrosit pencerelerden geçemez; büyük
// bir Globulin GBM'de takılır, negatif yüklü Albumin (−) itilir; küçük moleküller (sarı) üç katı geçip Primärharn'a
// karışır (tick).
// ---------------------------------------------------------------------------------------------------------------
function filter() {
  const g = new THREE.Group(), items = {}, rnd = rng(13);
  const X0 = -3.0, X1 = 2.9, D = 1.2, zf = D / 2, YE0 = 1.05, YE1 = 1.5, YG0 = -0.15, YG1 = 0.95, YF = -1.25, YT = 3.9, YB = -3.9;
  const M = { plasma: std(0xfbe3e5, { emissive: 0.25 }), endo: std(0xd98aa8, { emissive: 0.2 }), endoN: std(0x5a2f80, { emissive: 0.2 }), gly: std(0xb98bd8, { emissive: 0.3 }),
    rara: std(0xeadcf0, { emissive: 0.22 }), densa: std(0x8f6aa9, { emissive: 0.2 }), fib: std(0x6b4a8a, { emissive: 0.18 }), A: std(0x9466c6, { emissive: 0.22 }), B: std(0xc8a2e4, { emissive: 0.22 }),
    slit: std(0x3f1f66, { emissive: 0.2 }), urine: std(0xfcf2cf, { emissive: 0.28 }), rbc: std(0xcf3a30, { emissive: 0.25 }), small: basic(0xffd84a), smallS: std(0xf2c230, { emissive: 0.4 }),
    alb: std(0x2fae8e, { emissive: 0.35 }), glob: std(0xf08a2c, { emissive: 0.35 }), rim: std(0xffd479, { emissive: 0.35 }) };
  const W = X1 - X0, CX = (X0 + X1) / 2;
  // bağlam: kılcal lümeni (plazma) ve bir eritrosit (pencerelerden geçemez)
  g.add(block(new THREE.Group().add(box(W, YT - YE0, 0.15, M.plasma, CX, (YT + YE0) / 2, -zf + 0.075), sphere(0.95, M.rbc, -1.95, 3.25, -0.1, 1.3, 0.42, 0.5))));
  g.add(textPlate('Kapillarlumen', 0.26, 0.9, 3.55, zf + 0.05), textPlate('Kapselraum (Primärharn)', 0.26, -1.15, -3.62, zf + 0.05));
  // fenestriertes Endothel: pencereli ince sitoplazma şeridi, bir çekirdek kabartısı ve lümene bakan Glykokalyx
  const FEN = [-2.45, -1.55, -0.6, 0.35, 1.25, 2.2];
  { const segs = [], hair = [], edges = [X0, ...FEN.flatMap(x => [x - 0.17, x + 0.17]), X1];
    for (let i = 0; i < edges.length; i += 2) segs.push(slab([[edges[i], YE0], [edges[i + 1], YE0], [edges[i + 1], YE1], [edges[i], YE1]], -zf, zf, M.endo, 0.05));
    for (let i = 0; i < edges.length; i += 2) for (let x = edges[i] + 0.06; x < edges[i + 1] - 0.04; x += 0.11) hair.push(rod(V(x, YE1, zf - 0.02), V(x + (rnd() - 0.5) * 0.06, YE1 + 0.16 + rnd() * 0.06, zf - 0.02), 0.014, M.gly, 4));
    part(g, 'endothel', fuse(segs, M.endo), sphere(0.42, M.endo, -0.15 + 0.92, YE1, 0, 0.9, 0.42, 1.3), sphere(0.2, M.endoN, 0.77, YE1 + 0.05, zf - 0.05, 1.5, 0.5, 0.5), fuse(hair, M.gly));
    items.endothel = { at: V(2.0, (YE0 + YE1) / 2, zf) }; }
  // glomeruläre Basalmembran: Lamina rara interna, Lamina densa (Kollagen-IV ağı), Lamina rara externa
  { const yd0 = 0.22, yd1 = 0.68, fib = [];
    for (let k = 0; k < 4; k++) { const pts = []; for (let i = 0; i <= 30; i++) pts.push(V(X0 + 0.05 + i * (W - 0.1) / 30, yd0 + 0.08 + k * 0.1 + Math.sin(i * 1.3 + k * 2) * 0.035, zf + 0.012)); fib.push(wire(pts, 0.012, M.fib, 60, 4)); }
    part(g, 'gbm', box(W, YG1 - yd1, D, M.rara, CX, (YG1 + yd1) / 2, 0), box(W, yd1 - yd0, D, M.densa, CX, (yd0 + yd1) / 2, 0), box(W, yd0 - YG0, D, M.rara, CX, (yd0 + YG0) / 2, 0), fuse(fib, M.fib));
    items.gbm = { at: V(2.6, 0.45, zf) }; }
  // Podozytenfußfortsätze: iki hücrenin ayakları dönüşümlü; ana uzantılar ayakların altında (A arkada, B önde)
  const FEET = Array.from({ length: 8 }, (_, k) => X0 + 0.38 + 0.7 * k), SL = FEET.slice(0, -1).map(x => x + 0.35);
  { const A = [], B = [], fw = 0.24;
    FEET.forEach((x, k) => {
      const prof = [[x - fw, YG0], [x + fw, YG0], [x + fw * 0.95, YG0 - 0.45], [x + fw * 0.7, YG0 - 0.85], [x + fw * 0.3, YF + 0.02], [x - fw * 0.3, YF + 0.02], [x - fw * 0.7, YG0 - 0.85], [x - fw * 0.95, YG0 - 0.45]];
      (k % 2 ? B : A).push(slab(prof, -zf + 0.02, zf - 0.02, k % 2 ? M.B : M.A, 0.06));
    });
    A.push(capsule(V(FEET[0], YF - 0.08, -0.32), V(FEET[6], YF - 0.08, -0.32), 0.14, M.A)); B.push(capsule(V(FEET[1], YF - 0.08, 0.3), V(FEET[7], YF - 0.08, 0.3), 0.14, M.B));
    for (let k = 0; k < 8; k++) (k % 2 ? B : A).push(rod(V(FEET[k], YF + 0.04, k % 2 ? 0.3 : -0.32), V(FEET[k], YF - 0.08, k % 2 ? 0.3 : -0.32), 0.1, k % 2 ? M.B : M.A, 8));
    part(g, 'pedicel', fuse(A, M.A), fuse(B, M.B));
    items.pedicel = { at: V(FEET[7], YG0 - 0.6, zf) }; }
  // Kapselraum: arkada soluk zemin (Primärharn)
  part(g, 'filtrate', box(W, YF - YB + 0.1, 0.3, M.urine, CX, (YF + YB) / 2 - 0.05, -zf + 0.15));
  items.filtrate = { at: V(-1.3, -2.9, -zf + 0.3) };
  // Schlitzmembran: ayaklar arasında, GBM'ye yakın ince köprü; sağ altta büyüteç (Nephrin molekülleri ortada fermuar gibi
  // kenetlenir, aralarda küçük gözenekler kalır)
  const IC = [1.55, -2.55], IR = 0.95;
  { const sm = SL.map(x => box(0.24, 0.1, D - 0.06, M.slit, x, YG0 - 0.22, 0)), zi = zf + 0.1, inset = [], neph = [];
    inset.push(rod(V(IC[0], IC[1], zf - 0.1), V(IC[0], IC[1], zi), IR, std(0xf7eefa, { emissive: 0.25 }), 48));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(IR, 0.05, 8, 56), M.rim); ring.position.set(IC[0], IC[1], zi); inset.push(ring);
    const fa = slab([[IC[0] - 0.78, IC[1] - 0.55], [IC[0] - 0.2, IC[1] - 0.6], [IC[0] - 0.2, IC[1] + 0.6], [IC[0] - 0.78, IC[1] + 0.55]], zi, zi + 0.12, M.A, 0.03);
    const fb = slab([[IC[0] + 0.2, IC[1] - 0.6], [IC[0] + 0.78, IC[1] - 0.55], [IC[0] + 0.78, IC[1] + 0.55], [IC[0] + 0.2, IC[1] + 0.6]], zi, zi + 0.12, M.B, 0.03);
    for (let k = 0; k < 7; k++) {
      const y = IC[1] - 0.5 + k * 0.165, s = k % 2 ? 1 : -1;
      neph.push(rod(V(IC[0] - 0.2, y, zi + 0.06), V(IC[0] + 0.03 * s, y + 0.045, zi + 0.06), 0.022, M.slit, 5), rod(V(IC[0] + 0.2, y + 0.08, zi + 0.06), V(IC[0] - 0.03 * s, y + 0.035, zi + 0.06), 0.022, M.slit, 5));
    }
    const guide = [rod(V(SL[6], YG0 - 0.3, zf), V(IC[0] + 0.15, IC[1] + IR, zf + 0.05), 0.012, M.rim, 4)];
    part(g, 'slit', fuse(sm, M.slit), fuse(inset.slice(0, 1), inset[0].material), ring, fa, fb, fuse(neph, M.slit), thru(fuse(guide, M.rim)));
    g.add(textPlate('Nephrin', 0.2, IC[0], IC[1] - IR - 0.2, zi + 0.02));
    items.slit = { at: V(IC[0] + 0.45, IC[1] - 0.15, zi + 0.12) }; }
  // Größenselektivität: büyük Globulin GBM'de takılır, küçük moleküller (sarı) her katı geçer (donmuş iz: tıklanabilir)
  const SMP = path([[-0.35, 3.0], [0.2, 2.2], [0.35, YE0 + 0.2], [0.42, 0.45], [SL[4], YG0 - 0.1], [SL[4], YF - 0.3], [-0.2, -2.4]], 40);
  { const st = [0.06, 0.24, 0.42, 0.56, 0.72, 0.9].map(f => { const [x, y] = along(SMP, f * lengthOf(SMP)); return [x, y, zf + 0.1, 0.075]; });
    part(g, 'size', sphere(0.3, M.glob, -0.6, YG1 + 0.33, zf - 0.15, 1, 1, 0.8), blobs(st, M.smallS, 10, 8), textPlate('IgG', 0.22, -0.6, YG1 + 0.33, zf + 0.12, '#ffe0c0'));
    items.size = { at: V(-0.38, YG1 + 0.5, zf + 0.1) }; }
  // Ladungsselektivität: negatif yüklü Albumin, aynı yüklü Glykokalyx ve GBM tarafından itilir
  { const minus = [];
    for (const x of [-2.75, -1.95, -1.05, -0.15, 1.7, 2.6]) minus.push(textPlate('−', 0.3, x, YE1 + 0.33, zf + 0.06, '#9fd3ff'));
    for (const x of [-2.4, -1.0, 0.9, 2.3]) minus.push(textPlate('−', 0.3, x, 0.45, zf + 0.06, '#d7ecff'));
    part(g, 'charge', sphere(0.22, M.alb, 1.75, 2.15, zf - 0.05, 1, 1, 0.8), sphere(0.22, M.alb, 2.4, 2.55, zf - 0.05, 1, 1, 0.8), textPlate('−', 0.3, 1.75, 2.15, zf + 0.15, '#ffffff'), textPlate('−', 0.3, 2.4, 2.55, zf + 0.15, '#ffffff'));
    g.add(...minus, textPlate('Albumin', 0.22, 2.05, 2.95, zf + 0.05, '#bff2e0'));
    items.charge = { at: V(2.4, 2.55, zf + 0.15) }; }
  // canlandırma: küçük moleküller süzülür (hazır InstancedMesh), iki Albumin glikokaliksten geri seker (tıklanmaz)
  const NS = 14, dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 8, 6), M.small, NS), _m = new THREE.Matrix4();
  dots.frustumCulled = false; g.add(thru(dots));
  const routes = Array.from({ length: NS }, (_, i) => {
    const f = FEN[i % FEN.length], s = SL[(i * 3) % SL.length], x0 = f + (rnd() - 0.5) * 1.2;
    return path([[x0, 3.7], [f + (rnd() - 0.5) * 0.3, 2.0], [f, YE0 + 0.1], [(f + s) / 2, 0.45], [s, YG0 - 0.15], [s, YF - 0.2], [s + (rnd() - 0.5) * 1.4, -3.5]], 30);
  });
  const bounce = [sphere(0.18, M.alb, -1.4, 2.6, zf + 0.12, 1, 1, 0.8), sphere(0.18, M.alb, 0.95, 2.9, zf + 0.12, 1, 1, 0.8)];
  bounce.forEach(b => g.add(thru(b)));
  const tick = t => {
    routes.forEach((c, i) => { const u = (t * 0.09 + i / NS) % 1, [x, y] = along(c, u * lengthOf(c)); _m.makeTranslation(x, y, zf + 0.16); dots.setMatrixAt(i, _m); });
    dots.instanceMatrix.needsUpdate = true;
    bounce.forEach((b, i) => { const u = ((t * 0.25 + i * 0.5) % 1), h = Math.abs(Math.sin(u * Math.PI)); b.position.y = YE1 + 0.42 + (1 - h) * 0 + h * 1.0; });
  };
  tick(0);
  column(items, Object.keys(items), 3.4, -3.9, 3.9, zf);
  reserve(g, X0, 5.8, YB, YT);
  return { group: g, items, dir: V(0.24, -0.1, 1), tick };
}

// ---------------------------------------------------------------------------------------------------------------
// 5. basamak: Tubulus-Querschnitte, HE preparatı gibi yan yana (ön yüz kesit yüzüdür). Sol üstte proximaler Tubulus:
// büyük, koyu eozinofil hücreler, hücre sınırı seçilmez, yuvarlak çekirdekler; lümene bakan Bürstensaum ve dar, düzensiz
// lümen; bazalde mitokondri sıralı basales Labyrinth (çizgilenme). Sağ üstte distaler Tubulus: daha açık, Bürstensaum'suz,
// çok çekirdekli, geniş temiz lümen. Sol altta dünner Schenkel (yassı epitel, kabaran çekirdekler) ve hemen yanında ayırıcı
// tanı için bir kılcal (eritrositli). Sağ altta Sammelrohr: keskin sınırlı açık Hauptzellen, aralarında koyu, lümene
// kabaran Schaltzellen. Aradaki dar Interstitium: peritubuläre Kapillaren ve iğsi Fibroblast çekirdekleri.
// ---------------------------------------------------------------------------------------------------------------
function tubule() {
  const g = new THREE.Group(), items = {}, rnd = rng(29);
  const X0 = -3.1, X1 = 2.9, Y0 = -3.9, Y1 = 3.9, D = 0.6, zf = D / 2, z = i => zf + 0.006 * i;
  const M = { inter: std(0xf5d6dc, { emissive: 0.22 }), fib: std(0xe5a3b5, { emissive: 0.2 }), nuc: std(0x4b2a7a, { emissive: 0.25 }), bm: flatMat(0xc76a8c), lumen: flatMat(0xfdf2f4, 0.25),
    pt: flatMat(0xdc5878), ptLab: flatMat(0xd24e70), mito: std(0x9c2a52, { emissive: 0.2 }), brush: flatMat(0xee93b4, 0.2), hair: std(0xb2407a, { emissive: 0.2 }), debris: std(0xe8a7bd, { emissive: 0.2 }),
    dt: flatMat(0xefb0c4), dtLine: std(0xd98aa6, { emissive: 0.2 }), cd: flatMat(0xf8e2e8, 0.22), border: flatMat(0xb5708e), ic: flatMat(0xe2829f), tl: flatMat(0xf3d0da),
    endo: flatMat(0xd98aa0), blood: flatMat(0xfde4e0, 0.22), rbc: std(0xcf3a30, { emissive: 0.25 }) };
  const circ = (cx, cy, r, n = 48, e = 1) => ellipse(cx, cy, r, r * e, n);
  const P = [-1.35, 1.9], PR = 1.45, DT = [1.5, 2.35], DR = 1.0, CD = [1.35, -1.55], CR = 1.12, TL = [-2.05, -1.5], TR = 0.48, CP = [-1.05, -1.62];
  const capi = [[-0.02, 0.15, 0.3], [0.2, 3.45, 0.26], [-2.75, -0.15, 0.24], [0.05, -3.35, 0.3], [2.6, 0.55, 0.26], [-2.1, -3.25, 0.28], [-0.25, -1.05, 0.2], [2.55, -3.45, 0.22]];
  // Interstitium: dar bağ dokusu, peritubuläre Kapillaren (eritrositli), iğsi Fibroblast çekirdekleri, ince kollajen lifleri
  { const rings = [], lum = [], rbc = [], nuc = [], fib = [];
    for (const [x, y, r] of [...capi, [CP[0], CP[1], 0.42]]) {
      rings.push(ring(x, y, r - 0.045, r, z(2), M.endo, 28)); lum.push(face(circ(x, y, r - 0.045, 24), z(1), M.blood));
      const nr = Math.max(1, Math.round(r * 6)); for (let k = 0; k < nr; k++) { const a = rnd() * TAU, d = (r - 0.12) * Math.sqrt(rnd()); rbc.push([x + d * Math.cos(a), y + d * Math.sin(a), z(3), 0.075, 1, 1, 0.35]); }
      const a = rnd() * TAU; nuc.push([x + (r - 0.03) * Math.cos(a), y + (r - 0.03) * Math.sin(a), z(3), 0.03, 2.4, 0.7, 0.5, a + Math.PI / 2]);
    }
    const excl = [circ(P[0], P[1], PR + 0.12), circ(DT[0], DT[1], DR + 0.12), circ(CD[0], CD[1], CR + 0.12), circ(TL[0], TL[1], TR + 0.1), ...[...capi, [CP[0], CP[1], 0.42]].map(([x, y, r]) => circ(x, y, r + 0.08, 16))];
    scatter(rnd, 30, [[X0 + 0.15, Y0 + 0.15], [X1 - 0.15, Y0 + 0.15], [X1 - 0.15, Y1 - 0.15], [X0 + 0.15, Y1 - 0.15]], excl, 0.1, 0.42).forEach(([x, y], i) => {
      const a = rnd() * TAU, L = 0.16, pts = [];
      for (let k = -2; k <= 2; k++) pts.push(V(x + Math.cos(a) * k * L / 2, y + Math.sin(a) * k * L / 2 + Math.sin(k * 1.7 + i) * 0.02, z(1)));
      fib.push(wire(pts, 0.012, M.fib, 10, 4));
      if (i % 2 === 0) nuc.push([x + Math.sin(a) * 0.06, y - Math.cos(a) * 0.06, z(2), 0.032, 2.6, 0.55, 0.5, a]);
    });
    part(g, 'interstitium', box(X1 - X0, Y1 - Y0, D, M.inter, (X0 + X1) / 2, (Y0 + Y1) / 2, 0), fuse(rings, M.endo), fuse(lum, M.blood), blobs(rbc, M.rbc, 10, 6), blobs(nuc, M.nuc), fuse(fib, M.fib));
    items.interstitium = { at: V(2.55, -3.45, z(3)) }; }
  // proximaler Tubulus: Basalmembran, bazal Labyrinth (radyal mitokondriler), sitoplazma ve çekirdekler, Bürstensaum, lümen
  { const n = 64, lp = Array.from({ length: n }, (_, i) => { const a = i * TAU / n, r = 0.4 + 0.07 * Math.sin(5 * a + 0.7) + 0.04 * Math.sin(9 * a); return [P[0] + r * Math.cos(a), P[1] + r * Math.sin(a)]; });
    const bp = circ(P[0], P[1], 0.62, n), mito = [], nuc = [], hair = [], deb = [];
    for (let i = 0; i < 84; i++) { const a = i * TAU / 84 + rnd() * 0.03, r = 1.12 + rnd() * 0.26; mito.push([P[0] + r * Math.cos(a), P[1] + r * Math.sin(a), z(3), 0.03, 3.4, 0.7, 0.5, a]); }
    for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + 0.2 + rnd() * 0.15, r = 0.9 + rnd() * 0.06; nuc.push([P[0] + r * Math.cos(a), P[1] + r * Math.sin(a), z(4), 0.13, 1, 1, 0.5]); }
    for (let i = 0; i < n; i += 1) { const a = i * TAU / n; hair.push(rod(V(lp[i][0], lp[i][1], z(4)), V(P[0] + 0.6 * Math.cos(a), P[1] + 0.6 * Math.sin(a), z(4)), 0.01, M.hair, 3)); }
    for (let i = 0; i < 6; i++) deb.push([P[0] + (rnd() - 0.5) * 0.4, P[1] + (rnd() - 0.5) * 0.4, z(5), 0.04, 1.4, 1, 0.4]);
    part(g, 'labyrinth', ring(P[0], P[1], 1.08, PR, z(2), M.ptLab, 64), blobs(mito, M.mito));
    part(g, 'proximal', ring(P[0], P[1], PR, PR + 0.045, z(2), M.bm, 64), ring(P[0], P[1], 0.62, 1.08, z(2), M.pt, 64), blobs(nuc, M.nuc, 12, 8), face(lp, z(3), M.lumen), blobs(deb, M.debris));
    part(g, 'brush', strip(lp, bp, z(3), M.brush, true), fuse(hair, M.hair));
    items.proximal = { at: V(P[0] + 0.86 * Math.cos(-0.5), P[1] + 0.86 * Math.sin(-0.5), z(4)) };
    items.brush = { at: V(P[0] + 0.53 * Math.cos(0.35), P[1] + 0.53 * Math.sin(0.35), z(4)) };
    items.labyrinth = { at: V(P[0] + 1.3, P[1] + 0.1, z(4)) }; }
  // distaler Tubulus: alçak, açık renkli epitel, çekirdekler sık ve lümene yakın, geniş temiz lümen; hafif bazal çizgilenme
  { const nuc = [], ln = [];
    for (let i = 0; i < 13; i++) { const a = i * TAU / 13 + 0.1; nuc.push([DT[0] + 0.69 * Math.cos(a), DT[1] + 0.69 * Math.sin(a), z(4), 0.085, 1, 1.15, 0.5, a]); }
    for (let i = 0; i < 40; i++) { const a = i * TAU / 40; ln.push(rod(V(DT[0] + 0.82 * Math.cos(a), DT[1] + 0.82 * Math.sin(a), z(3)), V(DT[0] + 0.97 * Math.cos(a), DT[1] + 0.97 * Math.sin(a), z(3)), 0.01, M.dtLine, 3)); }
    part(g, 'distal', ring(DT[0], DT[1], DR, DR + 0.04, z(2), M.bm, 56), ring(DT[0], DT[1], 0.55, DR, z(2), M.dt, 56), fuse(ln, M.dtLine), face(circ(DT[0], DT[1], 0.55, 48), z(2), M.lumen), blobs(nuc, M.nuc, 10, 8));
    items.distal = { at: V(DT[0] + 0.86, DT[1] - 0.25, z(4)) }; }
  // dünner Schenkel: yassı epitel, çekirdekler lümene kabarır; lümende kan hücresi yok (yanındaki kılcalla karşılaştır)
  { const nuc = [0.4, 1.9, 3.5, 5.0].map(a => [TL[0] + 0.4 * Math.cos(a), TL[1] + 0.4 * Math.sin(a), z(4), 0.07, 0.9, 1.7, 0.6, a]);
    part(g, 'thinlimb', ring(TL[0], TL[1], TR, TR + 0.035, z(2), M.bm, 36), ring(TL[0], TL[1], 0.4, TR, z(2), M.tl, 36), face(circ(TL[0], TL[1], 0.4, 32), z(2), M.lumen), blobs(nuc, M.nuc, 10, 8));
    items.thinlimb = { at: V(TL[0] - 0.05, TL[1] + 0.25, z(3)) }; }
  // Sammelrohr: hücreler arası keskin sınırlar (koyu zemin aralıklardan görünür); açık Hauptzellen, koyu ve lümene kabaran
  // Schaltzellen; lümen geniş
  { const N = 10, ICS = [1, 4, 7], pc = [], ic = [], pn = [], icn = [];
    for (let k = 0; k < N; k++) {
      const a0 = k * TAU / N + 0.03, a1 = (k + 1) * TAU / N - 0.03, am = (a0 + a1) / 2, isI = ICS.includes(k);
      (isI ? ic : pc).push(face(sector(CD[0], CD[1], isI ? 0.47 : 0.56, CR - 0.02, a0, a1, 6), z(3), isI ? M.ic : M.cd));
      (isI ? icn : pn).push([CD[0] + 0.83 * Math.cos(am), CD[1] + 0.83 * Math.sin(am), z(4), isI ? 0.1 : 0.09, 1, 1, 0.5]);
    }
    part(g, 'collecting', ring(CD[0], CD[1], CR, CR + 0.04, z(2), M.bm, 60), ring(CD[0], CD[1], 0.555, CR, z(2), M.border, 60), face(circ(CD[0], CD[1], 0.56, 48), z(2), M.lumen));
    part(g, 'principal', fuse(pc, M.cd), blobs(pn, M.nuc, 10, 8));
    part(g, 'intercalated', fuse(ic, M.ic), blobs(icn, M.nuc, 10, 8));
    const am = 1.5 * TAU / N, a2 = 9.5 * TAU / N;
    items.collecting = { at: V(CD[0] + 0.25, CD[1] + 0.12, z(3)) };
    items.intercalated = { at: V(CD[0] + 0.72 * Math.cos(am), CD[1] + 0.72 * Math.sin(am), z(4)) };
    items.principal = { at: V(CD[0] + 0.72 * Math.cos(a2), CD[1] + 0.72 * Math.sin(a2), z(4)) }; }
  g.add(textPlate('Kapillare', 0.2, CP[0], CP[1] - 0.6, z(6)));
  column(items, Object.keys(items), 3.4, -3.9, 3.9, zf);
  reserve(g, X0, 5.8, Y0, Y1);
  return { group: g, items, dir: V(0.2, 0.16, 1) };
}

// ---------------------------------------------------------------------------------------------------------------
// 6. basamak: juxtaglomerulärer Apparat, Gefäßpol'den geçen HE kesiti. Altta Nierenkörperchen'in üst kısmı (bağlam:
// parietal yaprak, Kapselraum, kılcal kıvrımlar). Soldan inen Vas afferens (boyuna kesit: lümende eritrositler, duvarda
// düz kas; Glomerulus'a girmeden önceki son bölümde Renin granüllü granulierte Zellen) ve sağa çıkan daha dar Vas efferens.
// İki arteriolün arasındaki üçgende extraglomeruläres Mesangium (Lacis-Zellen), üstünde aynı Nephron'un distal tübülü
// (enine kesit): cisimciğe bakan duvarında sık çekirdekli Macula densa. Vas afferens boyunca sempatik lifler (sarı,
// boğumlu uçlar). Oklar: TGF (turkuaz) lümendeki NaCl'den Macula densa ve Mesangium üzerinden Vas afferens'e; RAAS
// (turuncu) granulierte Zellen'den Renin → Angiotensin I → (ACE) → Angiotensin II → Vas efferens ve Aldosteron (tick).
// ---------------------------------------------------------------------------------------------------------------
function jga() {
  const g = new THREE.Group(), items = {}, rnd = rng(61);
  const X0 = -3.05, X1 = 2.95, Y0 = -3.9, Y1 = 3.9, D = 0.6, zf = D / 2, z = i => zf + 0.006 * i;
  const M = { inter: std(0xf6dade, { emissive: 0.22 }), nuc: std(0x4b2a7a, { emissive: 0.25 }), bm: flatMat(0xc76a8c), par: flatMat(0xe7aebe), space: flatMat(0xfbf0d6, 0.25), tuft: flatMat(0xefb7c5),
    endo: flatMat(0xd98aa0), blood: flatMat(0xfde4e0, 0.22), rbc: std(0xcf3a30, { emissive: 0.25 }), smc: flatMat(0xd9667f), smcE: flatMat(0xc95a76), gran: flatMat(0xeba3bb), granD: std(0x9e1f3c, { emissive: 0.25 }),
    mes: flatMat(0xdcc6e8), dt: flatMat(0xefb0c4), md: flatMat(0xe48aa8), lumen: flatMat(0xfdf2f4, 0.25), nerve: std(0xe2b13c, { emissive: 0.35 }),
    tgf: std(0x19b3c4, { emissive: 0.45 }), raas: std(0xf08a1e, { emissive: 0.45 }), tgfB: std(0x0f7f8f, { emissive: 0.35 }), raasB: std(0xc0610c, { emissive: 0.35 }) };
  const clamp = pts => pts.map(([x, y]) => [x, Math.max(y, Y0 + 0.03)]);
  g.add(block(box(X1 - X0, Y1 - Y0, D, M.inter, (X0 + X1) / 2, (Y0 + Y1) / 2, 0)));
  // Nierenkörperchen (bağlam): parietal yaprak (Gefäßpol'de açık), Kapselraum, kılcal kıvrımlar, Podozyt çekirdekleri
  const GC = [0, -3.15];
  { const arcPts = r => Array.from({ length: 49 }, (_, k) => { const a = (104 + 332 * k / 48) * RAD; return [GC[0] + r * Math.cos(a), GC[1] + r * Math.sin(a)]; });
    const caps = [], lum = [], rbc = [], nuc = [];
    for (const [x, y, r] of [[-1.05, -2.75, 0.3], [-0.35, -2.35, 0.28], [0.45, -2.45, 0.3], [1.15, -2.9, 0.28], [-0.7, -3.45, 0.28], [0.25, -3.25, 0.3], [-1.45, -3.55, 0.22], [1.3, -3.6, 0.24], [0.0, -1.85, 0.22]]) {
      caps.push(ring(x, y, r - 0.05, r, z(3), M.endo, 24)); lum.push(face(clamp(ellipse(x, y, r - 0.05, r - 0.05, 20)), z(2), M.blood));
      rbc.push([x + 0.05, y, z(4), 0.08, 1, 1, 0.35]); const a = Math.atan2(y - GC[1], x - GC[0]); nuc.push([x + (r + 0.05) * Math.cos(a), y + (r + 0.05) * Math.sin(a), z(4), 0.06, 1.4, 0.9, 0.5, a + Math.PI / 2]);
    }
    const pn = []; for (let a = 110; a < 432; a += 24) { const t = a * RAD, p = [GC[0] + 2.09 * Math.cos(t), GC[1] + 2.09 * Math.sin(t)]; if (p[1] > Y0 + 0.1) pn.push([p[0], p[1], z(3), 0.05, 2.2, 0.6, 0.5, t + Math.PI / 2]); }
    g.add(block(new THREE.Group().add(strip(clamp(arcPts(2.15)), clamp(arcPts(2.03)), z(1), M.par), face(clamp(ellipse(GC[0], GC[1], 2.03, 2.03, 64)), z(0) + 0.002, M.space), face(clamp(ellipse(GC[0], GC[1] - 0.05, 1.72, 1.72, 64)), z(1), M.tuft),
      face([[-0.5, -1.15], [0.5, -1.15], [0.3, -1.75], [-0.3, -1.75]], z(1) + 0.002, M.mes), fuse(caps, M.endo), fuse(lum, M.blood), blobs(rbc, M.rbc, 10, 6), blobs([...nuc, ...pn], M.nuc))));
    g.add(textPlate('Glomerulus', 0.22, 0, -3.62, z(6))); }
  // arteriolün boyuna kesiti: lümen (eritrositli), Endothel, duvar; f0 .. f1 aralığındaki duvar ayrı parça olabilir
  const AF = path([[-2.6, 2.65], [-2.2, 1.85], [-1.5, 0.55], [-1.0, -0.4], [-0.55, -0.95], [-0.3, -1.12]], 50);
  const EF = path([[0.3, -1.12], [0.55, -0.85], [1.05, -0.2], [1.7, 0.7], [2.3, 1.5], [2.68, 1.92]], 50);
  const vessel = (c, wl, wm, f0, f1) => {
    const s = sub(c, f0, f1, 24), out = { lumen: strip(offsetPath(s, wl), offsetPath(s, -wl), z(2), M.blood), endo: fuse([strip(offsetPath(s, wl), offsetPath(s, wl + 0.04), z(2), M.endo), strip(offsetPath(s, -wl), offsetPath(s, -wl - 0.04), z(2), M.endo)], M.endo), rbc: [] };
    const L = lengthOf(s); for (let d = 0.18; d < L - 0.1; d += 0.26) { const [x, y] = along(s, d); out.rbc.push([x, y + (rnd() - 0.5) * 0.05, z(3), 0.09, 1, 1, 0.35]); }
    return out;
  };
  const wall = (c, w0, w1, f0, f1, mat) => { const s = sub(c, f0, f1, 24); return fuse([strip(offsetPath(s, w0), offsetPath(s, w1), z(2), mat), strip(offsetPath(s, -w0), offsetPath(s, -w1), z(2), mat)], mat); };
  const cellNuc = (c, w, f0, f1, step, r, list, perp = true) => { const s = sub(c, f0, f1, 24), L = lengthOf(s); for (let d = step / 2; d < L; d += step) for (const sg of [1, -1]) { const [x, y, a] = along(s, d), n = [-Math.sin(a), Math.cos(a)]; list.push([x + n[0] * w * sg, y + n[1] * w * sg, z(4), r, perp ? 0.7 : 1, perp ? 1.6 : 1, 0.5, a]); } };
  const AL = 0.22, AM = 0.27, FG = 0.6;   // Vas afferens: lümen yarı genişliği, duvar kalınlığı, granulierte Zellen'in başladığı boy oranı
  { const v = vessel(AF, AL, AM, 0, 1), nuc = [];
    cellNuc(AF, AL + 0.04 + AM * 0.5, 0, FG, 0.2, 0.05, nuc);
    cellNuc(AF, AL + 0.02, 0, 1, 0.5, 0.035, nuc, false);
    part(g, 'jafferent', v.lumen, v.endo, blobs(v.rbc, M.rbc, 10, 6), wall(AF, AL + 0.04, AL + 0.04 + AM, 0, FG, M.smc), blobs(nuc, M.nuc));
    const [x, y] = along(AF, 0.28 * lengthOf(AF)); items.jafferent = { at: V(x, y, z(3)) }; }
  // granulierte (juxtaglomeruläre) Zellen: Vas afferens'in son bölümünde düz kasın yerini alan iri, Renin granüllü hücreler
  { const s = sub(AF, FG, 0.97, 24), L = lengthOf(s), cells = [], grains = [], nuc = [], w0 = AL + 0.04, w1 = AL + 0.04 + AM + 0.04;
    for (let d = 0; d < L - 0.05; d += 0.24) for (const sg of [1, -1]) {
      const q = sub(s, d / L, Math.min(L, d + 0.22) / L, 4), a = offsetPath(q, sg * (w0 + 0.01)), b = offsetPath(q, sg * w1);
      cells.push(face([...a, ...b.reverse()], z(2), M.gran));
      const [x, y, ang] = along(s, d + 0.11), n = [-Math.sin(ang), Math.cos(ang)], wc = (w0 + w1) / 2;
      nuc.push([x + n[0] * wc * sg, y + n[1] * wc * sg, z(4), 0.06, 1, 1, 0.5]);
      for (let k = 0; k < 5; k++) { const u = (rnd() - 0.5) * 0.16, t = w0 + 0.04 + rnd() * (w1 - w0 - 0.08); grains.push([x + Math.cos(ang) * u + n[0] * t * sg, y + Math.sin(ang) * u + n[1] * t * sg, z(4), 0.022]); }
    }
    part(g, 'granular', fuse(cells, M.gran), blobs(grains, M.granD, 6, 4), blobs(nuc, M.nuc));
    const [x, y, a] = along(AF, 0.8 * lengthOf(AF)), n = [-Math.sin(a), Math.cos(a)]; items.granular = { at: V(x - n[0] * 0.38, y - n[1] * 0.38, z(4)) }; }
  // Vas efferens: daha dar lümen, ince düz kas duvarı
  { const v = vessel(EF, 0.15, 0.15, 0, 1), nuc = [];
    cellNuc(EF, 0.15 + 0.03 + 0.08, 0.04, 1, 0.22, 0.042, nuc);
    part(g, 'jefferent', v.lumen, v.endo, blobs(v.rbc.filter((_, i) => i % 2 === 0).map(r => [r[0], r[1], r[2], 0.075, 1, 1, 0.35]), M.rbc, 10, 6), wall(EF, 0.19, 0.36, 0.04, 1, M.smcE), blobs(nuc, M.nuc));
    const [x, y] = along(EF, 0.62 * lengthOf(EF)); items.jefferent = { at: V(x, y, z(3)) }; }
  // extraglomeruläres Mesangium: arterioller ve Macula densa arasındaki üçgen; yassı Lacis-Zellen, açık matriks
  { const tri = [[-0.6, -0.95], [0.55, -0.95], [0.85, -0.2], [0.35, 0.42], [-0.35, 0.42], [-0.9, -0.2]], nuc = [];
    for (const [x, y, a] of [[-0.25, -0.55, 0.3], [0.2, -0.6, -0.2], [0.0, -0.25, 0.1], [-0.4, -0.1, 0.5], [0.4, -0.1, -0.4], [-0.1, 0.15, 0.2], [0.25, 0.2, -0.1], [-0.05, -0.8, 0]]) nuc.push([x, y, z(4), 0.05, 2.4, 0.65, 0.5, a]);
    part(g, 'lacis', face(tri, z(1), M.mes), blobs(nuc, M.nuc));
    items.lacis = { at: V(0.45, -0.35, z(4)) }; }
  // distaler Tubulus (enine kesit) ve Macula densa: cisimciğe bakan duvarda dar, yüksek, sık çekirdekli hücreler
  const DT = [0, 1.38], DR = 0.95, DL = 0.42;
  { const nuc = [], mdN = [];
    for (let i = 0; i < 11; i++) { const a = (-25 + i * 21) * RAD; nuc.push([DT[0] + 0.66 * Math.cos(a), DT[1] + 0.66 * Math.sin(a), z(4), 0.085, 1, 1.1, 0.5, a]); }
    for (let i = 0; i < 9; i++) { const a = (212 + i * 14.5) * RAD; mdN.push([DT[0] + 0.58 * Math.cos(a), DT[1] + 0.58 * Math.sin(a), z(4), 0.06, 0.75, 1.6, 0.5, a + Math.PI / 2]); }
    const mdSec = sector(DT[0], DT[1], DL - 0.06, DR, 205 * RAD, 335 * RAD, 16);
    g.add(block(new THREE.Group().add(ring(DT[0], DT[1], DR, DR + 0.04, z(2), M.bm, 56), ring(DT[0], DT[1], DL, DR, z(2), M.dt, 56), face(ellipse(DT[0], DT[1], DL, DL, 40), z(2), M.lumen), blobs(nuc, M.nuc, 10, 8))));
    part(g, 'macula', face(mdSec, z(3), M.md), blobs(mdN, M.nuc, 10, 8));
    items.macula = { at: V(DT[0] + 0.35, DT[1] - 0.68, z(4)) }; }
  // sempatik sinir lifleri: Vas afferens'in iki yanında, boğumlu (varikoz) uçlar granulierte Zellen'e yakın
  { const fib = [], beads = [];
    for (const [w, f0, f1] of [[-(AL + AM + 0.16), 0.1, 0.95], [AL + AM + 0.16, 0.14, 0.7]]) {
      const s = offsetPath(sub(AF, f0, f1, 24), w), L = lengthOf(s);
      fib.push(wire(s.map(p => [p[0], p[1]]), 0.035, M.nerve, 40, 6, z(5)));
      for (let d = 0.2; d < L; d += 0.32) { const [x, y] = along(s, d); beads.push([x, y, z(5), 0.075, 1.3, 1, 0.7]); }
    }
    part(g, 'sympathetic', fuse(fib, M.nerve), blobs(beads, M.nerve, 10, 8));
    const s = offsetPath(sub(AF, 0.1, 0.95, 24), -(AL + AM + 0.16)), [x, y] = along(s, 0.32 * lengthOf(s)); items.sympathetic = { at: V(x, y, z(6)) }; }
  // oklar: TGF ve RAAS (sabit ok yolu ve rozet tıklanır; üstünde akan noktalar tıklanmaz)
  const zA = z(8), badge = (x, y, r, mat) => rod(V(x, y, zA - 0.02), V(x, y, zA + 0.03), r, mat, 28);
  const arrow = (c, mat, out) => { out.push(wire(c.map(p => [p[0], p[1]]), 0.04, mat, 40, 6, zA)); const n = c.length, a = Math.atan2(c[n - 1][1] - c[n - 2][1], c[n - 1][0] - c[n - 2][0]); out.push(head(c[n - 1][0], c[n - 1][1], a, zA, mat, 0.1, 0.24)); };
  const TG = path([[0.05, 1.12], [0.02, 0.55], [-0.05, 0.0], [-0.3, -0.42], [-0.62, -0.62]], 24);
  { const parts = [badge(DT[0], DT[1], 0.3, M.tgfB)]; arrow(TG, M.tgf, parts);
    part(g, 'tgf', fuse(parts.slice(1), M.tgf), parts[0], textPlate('TGF', 0.2, DT[0], DT[1], zA + 0.05));
    items.tgf = { at: V(DT[0] + 0.22, DT[1] + 0.1, zA + 0.04) }; }
  const RB = [['Renin', -1.95], ['Ang I', -0.55], ['Ang II', 0.85], ['Aldo', 2.25]], YR = 3.3;
  const RA = [path([[-1.0, 0.28], [-1.15, 1.2], [-1.6, 2.35], [-1.92, 2.98]], 24), ...[0, 1, 2].map(i => [[RB[i][1] + 0.34, YR], [RB[i + 1][1] - 0.38, YR]]), path([[0.95, 3.02], [1.5, 2.3], [2.05, 1.55]], 16)];
  { const parts = []; for (const c of RA) arrow(c, M.raas, parts);
    const bs = RB.map(([, x]) => badge(x, YR, 0.34, M.raasB));
    part(g, 'raas', fuse(parts, M.raas), fuse(bs, M.raasB), ...RB.map(([t, x]) => textPlate(t, 0.21, x, YR, zA + 0.05)), textPlate('ACE', 0.2, 0.15, YR + 0.3, zA + 0.03, '#ffd9a8'));
    items.raas = { at: V(RB[2][1] + 0.2, YR - 0.12, zA + 0.04) }; }
  // canlandırma: NaCl (turkuaz) Macula densa'dan Vas afferens'e, Renin / Angiotensin (turuncu) zincir boyunca akar
  const NT = 6, NR = 10, dotT = new THREE.InstancedMesh(new THREE.SphereGeometry(0.065, 8, 6), basic(0x7ff3ff), NT), dotR = new THREE.InstancedMesh(new THREE.SphereGeometry(0.065, 8, 6), basic(0xffd27a), NR), _m = new THREE.Matrix4();
  for (const m of [dotT, dotR]) { m.frustumCulled = false; g.add(thru(m)); }
  const chain = [...RA[0], ...RA[1], ...RA[2], ...RA[3], ...RA[4]].map(p => [p[0], p[1]]), CL = lengthOf(chain), TL = lengthOf(TG);
  const tick = t => {
    for (let i = 0; i < NT; i++) { const [x, y] = along(TG, ((t * 0.18 + i / NT) % 1) * TL); _m.makeTranslation(x, y, zA + 0.07); dotT.setMatrixAt(i, _m); }
    for (let i = 0; i < NR; i++) { const [x, y] = along(chain, ((t * 0.07 + i / NR) % 1) * CL); _m.makeTranslation(x, y, zA + 0.07); dotR.setMatrixAt(i, _m); }
    dotT.instanceMatrix.needsUpdate = dotR.instanceMatrix.needsUpdate = true;
  };
  tick(0);
  column(items, Object.keys(items), 3.45, -3.9, 3.9, zf);
  reserve(g, X0, 5.85, Y0, Y1);
  return { group: g, items, dir: V(0.2, 0.16, 1), tick };
}

// basamak anahtarı -> kurucu (sıra verideki sırayla aynı)
export const SCENES = {
  // 1. Rinde und Mark (ca. 5 cm)
  overview,
  // 2. Nephron und Sammelrohr (ca. 3-4 cm Länge)
  nephron,
  // 3. Nierenkörperchen (ca. 200 µm)
  corpuscle,
  // 4. Blut-Harn-Schranke (ca. 300 nm)
  filter,
  // 5. Tubulus-Querschnitte im Vergleich (ca. 50 µm)
  tubule,
  // 6. Juxtaglomerulärer Apparat (ca. 100 µm)
  jga,
};

// sahne etiketlerinin kısa adları (öğe anahtarı -> ad); olmayanlarda verideki ad (la, yoksa de) kullanılır; 30 karakteri
// aşan ad ilk ' (' yerinden kesilir. Dar ekranda (375 px) etiket sütunu sahneyi örtmesin diye adlar kısa tutulur (en çok
// ~27 karakter); tam ad paneldeki listede görünür.
export const LAB = {
  capsule: 'Capsula fibrosa', cortex: 'Cortex renalis', ray: 'Markstrahl', column: 'Columna renalis', pyramid: 'Markpyramide', papilla: 'Papilla renalis', calyx: 'Kelch, Nierenbecken', arteries: 'Arterien',
  corpuscle: 'Nierenkörperchen', pct: 'Prox. Tubulus, Pars conv.', pst: 'Prox. Tubulus, Pars recta', thin: 'Intermediärtubulus', tal: 'Dist. Tubulus, Pars recta', dct: 'Dist. Tubulus, Pars conv.',
  cnt: 'Verbindungstubulus', cd: 'Sammelrohr', juxta: 'Kortikal / juxtamedullär', vasa: 'Kapillaren, Vasa recta',
  afferent: 'Vas afferens', efferent: 'Vas efferens', capillary: 'Glomeruluskapillaren', mesangium: 'Mesangium', podocyte: 'Podozyten', parietal: 'Parietales Blatt', space: 'Kapselraum', urinary: 'Harnpol', vascular: 'Gefäßpol',
  endothel: 'Fenestriertes Endothel', gbm: 'Basalmembran (GBM)', pedicel: 'Fußfortsätze', slit: 'Schlitzmembran', size: 'Größenselektivität', charge: 'Ladungsselektivität', filtrate: 'Primärharn',
  proximal: 'Proximaler Tubulus', brush: 'Bürstensaum', labyrinth: 'Basales Labyrinth', thinlimb: 'Dünner Schenkel', distal: 'Distaler Tubulus', collecting: 'Sammelrohr', principal: 'Hauptzellen', intercalated: 'Schaltzellen', interstitium: 'Interstitium, Kapillaren',
  macula: 'Macula densa', granular: 'Granulierte Zellen (Renin)', lacis: 'Extraglom. Mesangium', jafferent: 'Vas afferens', jefferent: 'Vas efferens', sympathetic: 'Sympathikus (β1)', tgf: 'Tubuloglom. Feedback', raas: 'RAAS',
};
// sahnenin neyi çizdiğine dair kısa not (basamak anahtarı -> Türkçe metin): çizim verideki anlatımdan dar olduğunda
export const DRAWN = {
  overview: `Çizim, önden bakılan sol böbreğin frontal kesitidir (Hilum solda, konveks kenar sağda). Gerçekte 7-12 piramit vardır; kesitte üçü çizildi. Rinde ve Columnae renales aynı dokudur, bu yüzden aynı renktedir. Piramitte Außenstreifen, Innenstreifen ve Innenzone yalnız ton farkıyla ayrıldı. Damarlardan yalnız arterler çizildi (venler, lenf damarları ve Sinus'taki sinirler yok); Aa. arcuatae birbirine bağlanmaz (Endarterien).`,
  nephron: `Renk kodlu, bölüm bölüm etiketli nefron juxtamedulläres Nephron'dur (uzun kıvrım, Innenzone'de döner). Soldaki soluk ve ince nefron kortikales Nephron'dur ("Kortikal / juxtamedullär" etiketi onu gösterir): cisimciği kapsüle yakındır, kısa kıvrımı Innenstreifen'de döner. Kıvrımlı bölümlerin yolu yaklaşıktır; bir Sammelrohr gerçekte çok sayıda Nephron'u toplar. Kırmızı: kılcallar ve inen Vasa recta, mavi-mor: çıkan Vasa recta.`,
  corpuscle: `Bowman-Kapsel önden açılmış gibi çizildi. Glomerulus, yaklaşık 30 kılcal kıvrım yerine yedi lobül olarak simgelendi; lobüllerin ortasındaki açık mor dallar Mesangium'dur. Podozyten'in yalnız gövdeleri ve kaba uzantıları görülür (Fußfortsätze bir sonraki basamakta). Gefäßpol'deki distal tübül kesiti ve Mesangium yastığı juxtaglomerulärer Apparat'ın yeridir (6. basamak).`,
  filter: `Kat kalınlıkları ve molekül boyları ölçeksizdir (gerçekte GBM yaklaşık 300 nm, Filtrationsschlitz yaklaşık 20-40 nm, Albumin yaklaşık 7 nm). Sarı noktalar küçük molekülleri (su, iyonlar, glukoz), turuncu küre büyük bir proteini (IgG), yeşil küreler Albumin'i, "−" işaretleri negatif yükü simgeler. Sağ alttaki büyüteç Schlitzmembran'ı Kapselraum'dan bakar gibi gösterir: iki Fußfortsatz arasında fermuar gibi kenetlenen Nephrin molekülleri.`,
  tubule: `Dört kesit aynı büyütmede yan yana konmuştur; gerçek preparatta proksimal tübül kesitleri Rinde'de çok daha sıktır, ince kollar ve Sammelrohre ise daha çok Mark'ta görülür. Renkler HE boyamasını andırır (sitoplazma pembe, çekirdek mor); Bürstensaum PAS boyamasındaki gibi belirgin çizildi. Schaltzellen'in Typ A / Typ B ayrımı HE'de görülmez, çizimde de ayrılmadı.`,
  jga: `HE kesiti şemasıdır: Vas afferens ile Vas efferens gerçekte Gefäßpol'de birbirine daha yakındır ve bir kesitte nadiren boydan boya görülür. Oklar işlev şemasıdır: TGF (turkuaz) lümendeki NaCl'den Macula densa ve extraglomeruläres Mesangium üzerinden Vas afferens'in daralmasına (Adenosin) gider; RAAS (turuncu) Renin'den Angiotensin I ve II'ye (ACE), oradan Vas efferens'e ve Aldosteron'a gider. Angiotensinogen'in karaciğerden, ACE'nin akciğer endotelinden geldiği ayrıca çizilmedi.`,
};
