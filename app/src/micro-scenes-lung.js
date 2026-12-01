// Akciğerin "Mikro" (histoloji) görünümünün şematik 3B sahneleri (micro-mode.js -> micro-view.js; #m=micro:lung).
// Altı basamak, büyükten küçüğe (data/work/micro/SPEC-LUNG.md "Dosya 1"; tools/micro-keys.mjs; public/data/micro-lung.json):
//  1. overview (Lappen, Segmente, Bronchialbaum; ca. 25 cm): trachea, main, lobar, segment, lobule, pleura, publica, privata
//  2. airway (Wandbau von Trachea und Bronchus; ca. 2 mm): respepi, goblet, basal, cilia, lamina, glands, cartilage, smooth
//  3. bronchiole (Bronchiolus und Azinus; ca. 1 mm): terminal, club, muscle, resp, duct, sac, artery, septum, zones
//  4. alveolus (Alveole; ca. 250 µm): type1, type2, surfactant, macrophage, capillary, interstitium, kohn
//  5. barrier (Blut-Luft-Schranke; ca. 1 µm): film, epi, bm, endo, ery, thin, diffusion
//  6. disease (Lungenerkrankungen im Vergleich; ca. 1 mm): emphysema, asthma, bronchitis, fibrosis, pneumonia, edema, irds
// Kısa etiket adları için aşağıdaki LAB, çizim notu için DRAWN.
// Önizleme (geliştirme sunucusu, http://localhost:5173/): #m=micro:lung (ilk basamak), #m=micro:lung:airway | :bronchiole |
// :alveolus | :barrier | :disease | :overview; açık biçim #m=micro:lung:micro:<basamak> da geçerlidir. Akciğerin ek sekmesi
// "Solunum" (lung-breath.js) #m=micro:lung:resp'tir: `resp` bir basamak anahtarı değildir (çakışma yok; Bronchiolus
// respiratorius'un öğe anahtarı `resp` ayrı bir alandır).
//
// Sahne sözleşmesi (heart-micro-scenes.js, micro-scenes-prostate.js ve micro-scenes-kidney.js ile aynı). Her kurucu
// { group, items, dir?, tick? } döner:
//  - group: sahnenin kökü (THREE.Group); yerel birim cm, sahne yaklaşık ±5 cm'lik bir kutuya sığar ve +z'den bakılacak
//    biçimde kurulur (micro-view.js sahneyi organın yerine koyar, ilk basamakta geniş ekranda organın yanına; akciğer büyük
//    bir organ olduğu için 2 kat büyüterek (micro-mode.js ORGANS.lung.beside.scale; böbrek ve prostatta 1,35); kadrajı
//    sahnenin kutusundan ve etiket sütunlarından hesaplar)
//  - items: { <öğe anahtarı>: { at: Vector3 (parçanın üstündeki nokta), lp?: Vector3 (etiketin yeri; verilirse at'e ince
//    çizgi çekilir), align?: 'start' | 'end' (etiketin sol / sağ kenarı lp'de: sütun) } }. Anahtarlar verideki öğe
//    anahtarlarıyla AYNIDIR (yukarıdaki liste) ve her öğenin bir kaydı olmalıdır: kaydı olmayan öğenin etiketi çıkmaz,
//    sınama (swtest/microcheck.mjs) bunu hata sayar
//  - dir: ilk bakış yönü (sahneden kameraya; varsayılan (0.25, 0.22, 1)); tick(t): saniye cinsinden zamanla canlandırma
//    (verilirse görünüm her karede yeniden çizilir)
// Parçalar tag(obj, anahtar) ile tıklanabilir olur (obj bir Mesh ya da Group; çocukları da sayılır); thru(obj) ile
// işaretlenen saydam kabuklar tıklamada atlanır. Anahtarsız parça tıklamayı durdurmaz (arkasındaki anahtarlı parça
// seçilir); arkasını örtmesi gereken bağlam parçaları block(obj) ile öğe olmayan bir anahtar alır (seçim yapmaz). Her
// öğenin parçası, etiketlerin örtmediği bir iç noktasından gerçek fare tıklamasıyla seçilebilmelidir (1400x900 ve
// 375x812; microcheck.mjs her öğe için dener: `node tools/_qawork/swtest/microcheck.mjs http://localhost:5173/ [375 812]
// lung`). Parıltı (seçili öğe) tag'li nesnenin Mesh'lerini çizer; InstancedMesh parlamaz (micro-kit.js meshesOf),
// userData.noGlow taşıyan Mesh de.
// Çizimler şematiktir; renkler HE boyamasını andırır (sitoplazma pembe, çekirdek mor, bağ dokusu soluk pembe, hiyalin
// kıkırdak soluk mavi-mor, eritrosit kırmızı); 1. ve 3. basamaktaki damarlar anatomi atlası renk koduyla çizilir (mavi:
// O₂'den fakir kan, A. pulmonalis; kırmızı: O₂'den zengin kan, Vv. pulmonales; turuncu: Vasa privata). Ölçek gerçek
// değildir. Sahneler dar ekrana göre dik biçimlidir (yaklaşık 6 x 8 cm), etiketler sağda tek sütundadır: telefonda etiket
// sütununa yer kalır; 27 karakterden uzun etiket adı dar ekranda sahnenin üstüne taşar (LAB kısaltır). İlk basamak
// (overview) geniş ekranda (>= 760 px) saydam SOL akciğerin (iki lob; ana bronş, lob ve segment bronşları yakın, trakea
// uzak komşu) yanında durur: büyüteç halkası akciğerin yan (lateral, +x) yüzündedir, halkadan sahnenin sol kenarının alt
// ve üst köşesine iki çizgi gider (micro-mode.js ORGANS.lung: side, lens, lensR, beside). Sahne iki akciğeri önden
// bakılmış gibi çizer: hastanın sağ akciğeri ekranda solda, sol akciğeri sağda.
// Bir sahne dosyası düzenlenirken sınama çalıştırma: geliştirme sunucusu sayfayı yeniler ve sınama yarıda düşer.
import * as THREE from 'three';
import { std, basic, V, box, sphere, rod, tag, thru } from './micro-kit.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// ---------------------------------------------------------------------------------------------------------------
// ortak yardımcılar (böbrek, prostat ve beyin sahnelerindekilerin kopyası; dosyalar birbirinden bağımsız kalsın)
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
    for (const k of Object.keys(geo.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') geo.deleteAttribute(k);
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
// kapalı çokgenin bir kenar noktasından ötekine giden çizgiyle (line) ayrılan parçası: inPt'yi içeren yan
function cut(poly, line, inPt) {
  const i0 = nearest(poly, line[0]), i1 = nearest(poly, line[line.length - 1]);
  const a = [...line, ...arc(poly, i1, i0).slice(1, -1)], b = [...[...line].reverse(), ...arc(poly, i0, i1).slice(1, -1)];
  return inside(a, inPt[0], inPt[1]) ? a : b;
}
// ince lif / damar: noktalardan (Vector3 ya da [x, y] + z) geçen az köşeli tüp
function wire(pts, r, mat, seg = 24, radial = 6, z = 0) {
  const p3 = pts.map(p => (p.isVector3 ? p : V(p[0], p[1], p[2] ?? z)));
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p3, false, 'centripetal'), seg, r, radial, false), mat);
}
// uçtan uca incelen tüp (r0 → r1)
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
// iki nokta arasında düz şerit (kesit yüzünde lif / septum parçası), yarı genişlik w
const seg2 = (a, b, w, z, mat) => face(band([a, b], w), z, mat);

// ---------------------------------------------------------------------------------------------------------------
// 1. basamak: Lappen, Segmente, Bronchialbaum. İki akciğer önden (hastanın sağı ekranda solda): sağda üç, solda iki lob
// (Fissura obliqua, sağda Fissura horizontalis; solda Incisura cardiaca ve Lingula), her akciğerin çevresinde Pleura
// visceralis, genişletilmiş Pleuraspalt ve Pleura parietalis. Önde Bronchialbaum: kıkırdak halkalı Trachea, Carina, sağ
// (daha dik ve geniş) ve sol Hauptbronchus, Bronchus intermedius, beş Lappenbronchus, Segmentbronchien ve küçük dalları.
// Vasa publica: Truncus pulmonalis ve bronşlara eşlik eden Aa. pulmonales (mavi), dört V. pulmonalis ve sol atriyum
// (kırmızı); Vasa privata: bronşların üstünde ince turuncu Rr. bronchiales. Alt kısımda büyütülmüş bir subplevral Lobulus
// (sol alt lobdaki küçük altıgenden): üstte Pleura katları, interlobuläre Septen (içlerinde Vv. pulmonales ve lenf damarı),
// ortada Bronchiolus ve ona eşlik eden A. pulmonalis dalı, uçlarında Azinus salkımları.
// ---------------------------------------------------------------------------------------------------------------
function overview() {
  const g = new THREE.Group(), items = {}, rnd = rng(7);
  const zT = 0.32, zA = 0.16, zV = 0.1;
  const M = { up: std(0xe9a7b0, { emissive: 0.16 }), mid: flatMat(0xf7d3d6, 0.2), low: flatMat(0xc46f7c, 0.16), fis: std(0x7d3c4d, { emissive: 0.15 }),
    air: std(0xe8edf4, { emissive: 0.2 }), ring: std(0xbccbe2, { emissive: 0.2 }), art: std(0x4a6be0, { emissive: 0.32 }), vein: std(0xd2323c, { emissive: 0.3 }), atr: std(0xa82a36, { emissive: 0.25 }),
    priv: std(0xff8f2e, { emissive: 0.45 }), visc: flatMat(0xf7dde2, 0.2), space: flatMat(0x9fc3e0, 0.25), par: flatMat(0xf1dcc0, 0.22), lymph: std(0xd9e27a, { emissive: 0.3 }),
    paren: flatMat(0xeaa9b3, 0.16), alv: std(0xf7d6dc, { emissive: 0.2 }), sept: flatMat(0xf8edda, 0.22), acin: std(0xf2b9c3, { emissive: 0.2 }), gold: basic(0xffd479) };
  // akciğer dış çizgileri (önden): sağ akciğer ekranda solda, sol akciğer (Incisura cardiaca, Lingula) sağda
  const R = loop([[-1.15, 3.35], [-0.7, 3.05], [-0.48, 2.4], [-0.42, 1.6], [-0.5, 0.95], [-0.42, 0.2], [-0.38, -0.5], [-0.85, -0.62], [-1.6, -0.52], [-2.3, -0.72], [-2.95, -1.05], [-3.0, -0.2], [-2.9, 0.9], [-2.65, 1.9], [-2.25, 2.75], [-1.7, 3.25]], 140);
  const L = loop([[1.15, 3.35], [0.7, 3.05], [0.48, 2.4], [0.44, 1.6], [0.55, 0.95], [1.05, 0.55], [1.02, 0.05], [0.72, -0.32], [1.2, -0.6], [1.9, -0.62], [2.5, -0.8], [2.95, -1.05], [3.0, -0.2], [2.9, 0.9], [2.65, 1.9], [2.25, 2.75], [1.7, 3.25]], 140);
  const snap = (poly, p) => poly[nearest(poly, p)];
  // loblar: akciğer gövdesi üst lob renginde, alt ve orta lob yüzleri üstünde; fissürler koyu çizgi
  { const oR = path([snap(R, [-2.95, 1.5]), [-2.1, 0.62], snap(R, [-1.15, -0.56])], 30), oL = path([snap(L, [2.95, 1.75]), [2.1, 0.72], snap(L, [1.3, -0.6])], 30);
    const h1 = along(oR, 0.22 * lengthOf(oR)), hR = path([snap(R, [-0.45, 1.12]), [-1.4, 1.14], [h1[0], h1[1]]], 20);
    const lowR = cut(R, oR, [-2.7, -0.6]), lowL = cut(L, oL, [2.7, -0.6]);
    const sideR = cut(R, oR, [-0.6, 0.0]), midR = cut(sideR, [...hR], [-0.8, 0.4]);
    const body = [plate(R, -0.45, 0, M.up), plate(L, -0.45, 0, M.up)];
    const fis = [oR, oL, hR].map(c => wire(c, 0.028, M.fis, 40, 5, 0.014));
    part(g, 'lobar', ...body, fuse([face(lowR, 0.006, M.low), face(lowL, 0.006, M.low)], M.low), face(midR, 0.008, M.mid), fuse(fis, M.fis));
    g.userData.lobes = { lowR, lowL, midR }; }
  // Pleura: visceralis akciğerin kenarında, genişletilmiş Pleuraspalt, parietalis (Recessus costodiaphragmaticus aşağı uzar)
  const pl = { visc: [], space: [], par: [] };
  for (const P of [R, L]) {
    const deep = P.map(([x, y]) => [x, y < -0.3 && Math.abs(x) > 1.6 ? y - 0.16 * (Math.abs(x) - 1.6) : y]);
    pl.visc.push(strip(grow(P, 0.05), P, 0.012, M.visc, true)); pl.space.push(strip(grow(deep, 0.15), grow(P, 0.05), 0.01, M.space, true)); pl.par.push(strip(grow(deep, 0.22), grow(deep, 0.15), 0.012, M.par, true));
  }
  // bronş ağacı
  const C = [0, 2.5], T3 = (p, dz = 0) => V(p[0], p[1], zT + dz), tw = (list, r, dz = 0) => list.map(c => wire(c.map(p => T3(p, dz)), r, M.air, 10, 8));
  { const rings = [];
    for (let y = 2.78; y < 3.9; y += 0.19) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.262, 0.032, 6, 24), M.ring); t.position.set(0, y, zT); t.rotation.x = Math.PI / 2; rings.push(t); }
    part(g, 'trachea', rod(T3([0, 3.95]), T3(C), 0.25, M.air, 20), sphere(0.24, M.air, C[0], C[1], zT, 1, 0.8, 1), fuse(rings, M.ring)); }
  const R1 = [-0.42, 1.7], R2 = [-0.62, 1.05], L1 = [0.98, 1.55];
  part(g, 'main', wire([T3(C), T3(R1)], 0.19, M.air, 6, 14), wire([T3(R1), T3(R2)], 0.15, M.air, 6, 12), wire([T3(C), T3(L1)], 0.15, M.air, 8, 12),
    sphere(0.17, M.air, R1[0], R1[1], zT), sphere(0.14, M.air, R2[0], R2[1], zT), sphere(0.14, M.air, L1[0], L1[1], zT));
  const RU = [-1.1, 2.1], RM = [-1.25, 0.7], RL = [-0.95, -0.05], LU = [1.32, 2.05], LG = [1.35, 1.25], LL = [1.42, 0.25];
  part(g, 'lobar', fuse([...tw([[R1, [-0.75, 1.95], RU], [R2, [-0.95, 0.85], RM]], 0.11), ...tw([[R2, [-0.78, 0.4], RL], [L1, [1.2, 0.95], LL]], 0.11, -0.1), ...tw([[L1, [1.2, 1.85], LU], [[1.22, 1.88], [1.32, 1.55], LG]], 0.11)], M.air));
  { const segs = [[RU, [-1.2, 2.95]], [RU, [-1.85, 2.45]], [RU, [-1.75, 1.7]], [RM, [-1.9, 0.72]], [RM, [-1.4, 0.2]], [LU, [1.25, 2.95]], [LU, [1.95, 1.78]], [LG, [1.85, 0.95]], [LG, [1.15, 0.32]]];
    const back = [[[-0.82, 0.32], [-1.5, 0.38], [-2.2, 0.3]], [RL, [-0.62, -0.5]], [RL, [-1.15, -0.45]], [RL, [-1.75, -0.38]], [RL, [-2.45, -0.55]], [[1.3, 0.62], [1.85, 0.8], [2.35, 0.9]], [LL, [1.45, -0.45]], [LL, [2.0, -0.42]], [LL, [2.55, -0.6]]];
    const twig = (c, dz) => { const e = c[c.length - 1], s = c[c.length - 2], a = Math.atan2(e[1] - s[1], e[0] - s[0]); return [-0.45, 0.45].map(d => [e, [e[0] + 0.24 * Math.cos(a + d), e[1] + 0.24 * Math.sin(a + d)]]).map(t => wire(t.map(p => T3(p, dz)), 0.042, M.air, 2, 6)); };
    part(g, 'segment', fuse([...tw(segs, 0.068), ...tw(back, 0.068, -0.12), ...segs.flatMap(c => twig(c, 0)), ...back.flatMap(c => twig(c, -0.12))], M.air)); }
  // Vasa publica: Truncus pulmonalis, Aa. pulmonales (mavi, bronşlara eşlik eder), Vv. pulmonales (kırmızı) ve sol atriyum
  { const A3 = list => list.map(p => V(p[0], p[1], zA)), BIF = [0.25, 1.35];
    const arts = [taper(A3([[0.28, -0.15], [0.3, 0.6], BIF]), 0.14, 0.12, M.art, 12),
      taper(A3([BIF, [0.55, 2.02], [1.0, 2.16], [1.6, 1.62], [1.78, 0.9], [1.86, 0.0], [1.9, -0.35]]), 0.09, 0.045, M.art, 40),
      taper(A3([[1.0, 2.16], [1.3, 2.45], [1.55, 2.7]]), 0.06, 0.035, M.art, 10), taper(A3([[1.72, 1.2], [2.2, 1.45], [2.45, 1.5]]), 0.05, 0.03, M.art, 8),
      taper(A3([BIF, [-0.35, 1.4], [-0.9, 1.3], [-1.2, 0.8], [-1.35, 0.0], [-1.45, -0.35]]), 0.09, 0.045, M.art, 40),
      taper(A3([[-0.9, 1.3], [-1.25, 1.65], [-1.5, 1.95]]), 0.06, 0.035, M.art, 10), taper(A3([[-1.16, 0.9], [-1.7, 0.95], [-2.15, 0.9]]), 0.05, 0.03, M.art, 8),
      sphere(0.12, M.art, BIF[0], BIF[1], zA)];
    const V3 = list => list.map(p => V(p[0], p[1], zV));
    const veins = [[[-1.6, 1.45], [-1.0, 0.95], [-0.3, 0.62]], [[-1.95, 0.0], [-1.0, 0.18], [-0.3, 0.45]], [[1.85, 1.25], [1.1, 0.98], [0.4, 0.66]], [[2.1, -0.08], [1.15, 0.22], [0.4, 0.45]]].map(c => taper(V3(c), 0.05, 0.08, M.vein, 16));
    part(g, 'publica', fuse(arts, M.art), fuse(veins, M.vein), sphere(0.3, M.atr, 0.05, 0.52, 0.0, 1, 0.75, 0.5));
    g.add(textPlate('Truncus pulm.', 0.22, 0.3, -0.42, 0.5, '#c9d6ff')); }
  // Vasa privata: Rr. bronchiales (ince, turuncu) bronşların ön yüzünde, Carina altından iki yana
  { const P3 = (list, dz) => list.map(p => V(p[0], p[1], zT + dz));
    part(g, 'privata', fuse([wire(P3([[0.1, 1.55], [0.06, 2.0], [0.0, 2.3]], 0.3), 0.06, M.priv, 10, 6),
      wire(P3([[0.0, 2.3], [-0.24, 1.98], [-0.48, 1.48], [-0.64, 1.0], [-0.72, 0.55], [-0.86, 0.15]], 0.21), 0.062, M.priv, 30, 6),
      wire(P3([[0.0, 2.3], [0.45, 2.02], [0.86, 1.62], [1.12, 1.15], [1.28, 0.65], [1.36, 0.3]], 0.2), 0.062, M.priv, 30, 6),
      wire(P3([[-0.66, 1.75], [-0.92, 1.97], [-1.08, 2.04]], 0.15), 0.05, M.priv, 8, 6), wire(P3([[1.14, 1.72], [1.24, 1.92], [1.3, 2.0]], 0.14), 0.05, M.priv, 8, 6)], M.priv)); }
  // büyütülmüş Lobulus: sol alt lobda işaret altıgeni, altta pencere
  const X0 = -2.95, X1 = 2.95, YT = -1.55, YB = -3.9, YP = -1.86, MK = [2.35, -0.3];
  { const sept = [path([[-1.3, YP], [-1.58, -2.8], [-1.28, YB + 0.05]], 16), path([[1.3, YP], [1.62, -2.75], [1.36, YB + 0.05]], 16), [[-1.58, -2.8], [X0 + 0.05, -2.98]], [[1.62, -2.75], [X1 - 0.05, -2.58]]];
    const alv = scatter(rnd, 150, [[X0 + 0.05, YB + 0.05], [X1 - 0.05, YB + 0.05], [X1 - 0.05, YP - 0.04], [X0 + 0.05, YP - 0.04]], sept.map(c => band(c, 0.1)), 0.04, 0.16).map(([x, y]) => [x, y, 0.07, 0.065, 1, 1, 0.3]);
    const br = [[0, YB + 0.05], [0, -3.0]], ends = [[-0.72, -2.3], [0, -2.18], [0.72, -2.32]], brs = ends.map(e => [[0, -3.0], [e[0] * 0.5, -2.65], e]);
    const acini = []; for (const [x, y] of ends) for (let k = 0; k < 7; k++) { const a = k * TAU / 7; acini.push([x + 0.17 * Math.cos(a), y + 0.13 * Math.sin(a) + 0.03, 0.16, 0.1, 1, 1, 0.7]); }
    const lym = sept.slice(0, 2).map(c => wire(offsetPath(c, -0.05).map(p => [p[0], p[1]]), 0.026, M.lymph, 16, 5, 0.11));
    const marker = wire([...ellipse(MK[0], MK[1], 0.25, 0.22, 6, 0.3), ellipse(MK[0], MK[1], 0.25, 0.22, 6, 0.3)[0]], 0.035, M.gold, 12, 4, 0.05);
    part(g, 'lobule', plate([[X0, YB], [X1, YB], [X1, YP], [X0, YP]], -0.2, 0.05, M.paren), blobs(alv, M.alv), fuse(sept.map(c => face(band(c, 0.07), 0.08, M.sept)), M.sept),
      fuse([wire(br.map(p => V(p[0], p[1], 0.14)), 0.1, M.air, 4, 8), ...brs.map(c => wire(c.map(p => V(p[0], p[1], 0.14)), 0.06, M.air, 10, 6))], M.air), blobs(acini, M.acin, 10, 8), fuse(lym, M.lymph), marker);
    pl.visc.push(face([[X0, YP], [X1, YP], [X1, YP + 0.08], [X0, YP + 0.08]], 0.06, M.visc)); pl.space.push(face([[X0, YP + 0.08], [X1, YP + 0.08], [X1, YT - 0.07], [X0, YT - 0.07]], 0.06, M.space)); pl.par.push(face([[X0, YT - 0.07], [X1, YT - 0.07], [X1, YT], [X0, YT]], 0.06, M.par));
    const vv = sept.slice(0, 2).map(c => wire(offsetPath(c, 0.04).map(p => [p[0], p[1]]), 0.045, M.vein, 16, 6, 0.12));
    const aa = [wire([V(0.17, YB + 0.05, 0.2), V(0.17, -3.0, 0.2)], 0.055, M.art, 4, 6), ...ends.map(e => wire([V(0.17, -3.0, 0.2), V(e[0] * 0.5 + 0.14, -2.68, 0.2), V(e[0] + 0.12, e[1] - 0.12, 0.2)], 0.035, M.art, 10, 5))];
    part(g, 'publica', fuse(vv, M.vein), fuse(aa, M.art));
    const fr = [[X0, YT], [X1, YT], [X1, YB], [X0, YB], [X0, YT]];
    g.add(thru(fuse([...fr.slice(1).map((p, i) => rod(V(fr[i][0], fr[i][1], 0.07), V(p[0], p[1], 0.07), 0.025, M.gold, 4)), rod(V(MK[0] - 0.2, MK[1] - 0.15, 0.05), V(1.2, YT, 0.07), 0.012, M.gold, 4), rod(V(MK[0] + 0.15, MK[1] - 0.18, 0.05), V(X1, YT, 0.07), 0.012, M.gold, 4)], M.gold)));
    items.lobule = { at: V(0.62, -3.35, 0.08) }; }
  part(g, 'pleura', fuse(pl.visc, M.visc), fuse(pl.space, M.space), fuse(pl.par, M.par));
  g.add(textPlate('rechts', 0.32, -2.2, 3.62, 0.1), textPlate('links', 0.32, 2.2, 3.62, 0.1));
  items.trachea = { at: V(0, 3.3, zT + 0.26) };
  items.main = { at: V(0.49, 2.05, zT + 0.15) };
  items.lobar = { at: V(1.3, 0.62, zT + 0.02) };
  items.segment = { at: V(1.98, -0.16, zT - 0.05) };
  items.pleura = { at: V(2.55, -1.7, 0.07) };
  items.publica = { at: V(1.7, 1.3, zA + 0.09) };
  items.privata = { at: V(1.12, 1.15, zT + 0.27) };
  column(items, Object.keys(items), 3.65, -3.9, 3.9, 0.4);
  reserve(g, -3.25, 6.1, -3.95, 3.95);
  return { group: g, items, dir: V(0.2, 0.16, 1) };
}

// ---------------------------------------------------------------------------------------------------------------
// 2. basamak: Wandbau von Trachea und Bronchus. Bronş duvarından bir blok (ön yüz kesit yüzü; üstte lümen): Gel- ve
// Solschicht (Sol yarı saydam; içinde dalga hâlinde vuran Kinozilien, Gel'deki toz tanecikleri yutağa doğru akar),
// mehrreihiges Flimmerepithel (çekirdekler farklı yükseklikte), Becherzellen (soluk müsin teka, bazale sıkışmış çekirdek),
// Basalzellen (yüzeye ulaşmaz), kalın Basalmembran; Lamina propria (elastik lifler, kılcallar, BALT nodülü); sarmal düz kas
// tabakası; Submukoza'da seromuköse Drüsen (soluk muköz, koyu seröz asinuslar) ve yüzeye açılan kanalları; iki hyaline
// Knorpelplatte ve Perichondrium; Adventitia (yağ hücreleri, Vasa privata). Sol üstte yönlendirme: Trachea'nın enine
// kesiti (arkada açık at nalı kıkırdak, M. trachealis), işaretli dilim bloğun yeri.
// ---------------------------------------------------------------------------------------------------------------
function airway() {
  const g = new THREE.Group(), items = {}, rnd = rng(23);
  const X0 = -3.0, X1 = 2.9, W = X1 - X0, CX = (X0 + X1) / 2, D = 1.0, zf = D / 2, zc = zf + 0.004;
  const YG1 = 3.35, YG0 = 3.05, YA = 2.6, YBM = 1.62, YB2 = 1.55, YL0 = 0.5, YM0 = -0.1, YC1 = -1.5, YC0 = -3.1, Y0 = -3.9;
  const M = { gel: std(0xa3b0e2, { emissive: 0.25 }), sol: std(0xd8e8f8, { emissive: 0.3, opacity: 0.32 }), cil: std(0xc0709e, { emissive: 0.25 }), dust: std(0x3a3036, { emissive: 0.1 }),
    cc: std(0xe8a3b9, { emissive: 0.18 }), bb: std(0xa63c6e, { emissive: 0.2 }), nuc: std(0x4b2a7a, { emissive: 0.22 }), gob: std(0xd6a5c6, { emissive: 0.18 }), theca: flatMat(0xe8ebf8, 0.25), gran: std(0xc3c9ea, { emissive: 0.25 }),
    bas: std(0xc0709a, { emissive: 0.18 }), bm: std(0xd7698b, { emissive: 0.2 }), lp: std(0xf4d6de, { emissive: 0.2 }), el: std(0x4f2f70, { emissive: 0.15 }), balt: flatMat(0xcdb6e0, 0.2), baltC: flatMat(0xe3d7ef, 0.22), lym: std(0x3b2470, { emissive: 0.2 }),
    endo: flatMat(0xd98aa0), blood: flatMat(0xfde4e0, 0.22), rbc: std(0xcf3a30, { emissive: 0.25 }), musBg: std(0xe6b0bf, { emissive: 0.18 }), mus: flatMat(0xd2566f, 0.18),
    sub: std(0xf3dce3, { emissive: 0.2 }), muc: flatMat(0xe9e3f3, 0.24), ser: flatMat(0xbd5a92, 0.18), duct: flatMat(0xd48bb0, 0.2), lum: flatMat(0xfbf2f5, 0.25),
    peri: std(0xe0a4b6, { emissive: 0.18 }), car: std(0xa7a3d8, { emissive: 0.2 }), terr: flatMat(0x8a83c6, 0.18), lac: flatMat(0xeeeaf9, 0.25), adv: std(0xf2e2e7, { emissive: 0.2 }), fat: flatMat(0xfdfbfb, 0.3), artW: flatMat(0xd25a74, 0.2),
    inset: basic(0x23272f), gold: basic(0xffd479), wedge: basic(0xffffff) };
  const DUCTS = [-1.15, 1.45];
  // Epithel: sütun hücre dizisi (kanal ağızlarında boşluk); tipler: c (kirpikli), g (Becherzelle)
  const cells = [];
  { let x = X0, i = 0;
    while (x < X1 - 0.2) {
      const d = DUCTS.find(xd => x + 0.44 > xd - 0.13 && x < xd + 0.13);
      if (d !== undefined) { x = d + 0.13; continue; }
      const w = Math.min(0.44, X1 - x); cells.push({ a0: x + 0.012, a1: x + w - 0.012, t: i % 4 === 2 ? 'g' : 'c', i }); x += w; i++;
    } }
  const K = 0.13, H = YA - YBM;
  { const cc = [], gob = [], theca = [], gran = [], nucC = [], nucG = [], bb = [], bas = [], nucB = [];
    cells.forEach((c, j) => {
      const m = (c.a0 + c.a1) / 2;
      if (c.t === 'c') {
        cc.push(slab([[c.a0, YA], [c.a0 + K, YBM], [c.a1 - K, YBM], [c.a1, YA]], -zf, zf, M.cc, 0.025));
        nucC.push([m, YBM + 0.4 + ((c.i * 7) % 3) * 0.13, zf + 0.01, 0.07, 1, 1.65, 0.5]);
        bb.push(box(c.a1 - c.a0 - 0.04, 0.035, 0.02, M.bb, m, YA - 0.03, zf + 0.005));
      } else {
        gob.push(slab([[c.a0, YA], [c.a0 - 0.03, YA - 0.32], [m - 0.12, YA - 0.6], [m - 0.06, YA - 0.7], [m - 0.07, YBM], [m + 0.07, YBM], [m + 0.06, YA - 0.7], [m + 0.12, YA - 0.6], [c.a1 + 0.03, YA - 0.32], [c.a1, YA]], -zf, zf, M.gob, 0.025));
        theca.push(face([[c.a0 + 0.03, YA - 0.03], [c.a0 + 0.0, YA - 0.32], [m - 0.1, YA - 0.56], [m + 0.1, YA - 0.56], [c.a1 - 0.0, YA - 0.32], [c.a1 - 0.03, YA - 0.03]], zf + 0.006, M.theca));
        for (let k = 0; k < 9; k++) gran.push([m + (rnd() - 0.5) * 0.28, YA - 0.08 - rnd() * 0.4, zf + 0.012, 0.03, 1, 1, 0.4]);
        nucG.push([m, YA - 0.78, zf + 0.01, 0.06, 1.3, 0.6, 0.5]);
      }
      const n = cells[j + 1];
      if (n && n.a0 - c.a1 < 0.05) { const xb = (c.a1 + n.a0) / 2; bas.push(slab([[xb - 0.11, YBM], [xb + 0.11, YBM], [xb + 0.04, YBM + 0.36], [xb - 0.04, YBM + 0.36]], -zf, zf, M.bas, 0.02)); nucB.push([xb, YBM + 0.13, zf + 0.01, 0.055, 1.1, 0.9, 0.5]); }
    });
    part(g, 'respepi', fuse(cc, M.cc), fuse(bb, M.bb), blobs(nucC, M.nuc), box(W, YBM - YB2, D, M.bm, CX, (YBM + YB2) / 2, 0));
    part(g, 'goblet', fuse(gob, M.gob), fuse(theca, M.theca), blobs(gran, M.gran, 6, 4), blobs(nucG, M.nuc));
    part(g, 'basal', fuse(bas, M.bas), blobs(nucB, M.nuc));
    const cr = cells.find(c => c.t === 'c' && c.a0 > 0.2), cg = cells.filter(c => c.t === 'g').pop(), cb = cells[cells.length - 3];
    items.respepi = { at: V((cr.a0 + cr.a1) / 2 + 0.05, YBM + 0.78, zf) };
    items.goblet = { at: V((cg.a0 + cg.a1) / 2, YA - 0.25, zf + 0.01) };
    items.basal = { at: V(cb.a1 + 0.006, YBM + 0.1, zf) }; }
  // Sol (yarı saydam; kirpikler içinde) ve Gel katmanı; kirpikler ve toz tanecikleri canlı (tıklanmaz)
  part(g, 'cilia', box(W, YG0 - YA, D, M.sol, CX, (YA + YG0) / 2, 0), box(W, YG1 - YG0, D, M.gel, CX, (YG0 + YG1) / 2, 0));
  items.cilia = { at: V(2.3, (YA + YG0) / 2 + 0.05, zf) };
  g.add(textPlate('Gel', 0.2, -2.75, (YG0 + YG1) / 2, zf + 0.02), textPlate('Sol', 0.2, -2.75, (YA + YG0) / 2, zf + 0.02), textPlate('Schleimtransport →', 0.22, 0.7, YG1 + 0.2, zf));
  const CIL = [];
  for (const c of cells) if (c.t === 'c') for (let x = c.a0 + 0.03; x < c.a1 - 0.02; x += 0.045) for (const z of [zf - 0.05, zf - 0.32, -0.1]) CIL.push([x, z]);
  const LC = YG0 + 0.04 - YA, cg = new THREE.CylinderGeometry(0.011, 0.013, LC, 4); cg.translate(0, LC / 2, 0);
  const cil = new THREE.InstancedMesh(cg, M.cil, CIL.length), NDu = 14, dust = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 6, 4), M.dust, NDu);
  const DU = Array.from({ length: NDu }, () => [rnd() * W, YG0 + 0.06 + rnd() * (YG1 - YG0 - 0.12), 0.5 + rnd() * 0.8]);
  for (const m of [cil, dust]) { m.frustumCulled = false; g.add(thru(m)); }
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(1, 1, 1), _p = new THREE.Vector3(), _e = new THREE.Euler();
  // Epithel altı: Lamina propria (elastik lifler, kılcallar, BALT)
  { const fib = [], caps = [], lum = [], rbc = [], lym = [];
    for (const y of [1.38, 1.15, 0.92, 0.7]) { const pts = []; for (let i = 0; i <= 26; i++) { const x = -1.45 + i * (X1 - 0.05 + 1.45) / 26; pts.push(V(x, y + Math.sin(i * 1.3 + y * 7) * 0.035, zc + 0.006)); } fib.push(wire(pts, 0.016, M.el, 60, 4)); }
    for (const [x, y] of [[-0.45, 1.25], [0.55, 0.85], [2.2, 1.3], [-1.75, 0.68]]) { caps.push(ring(x, y, 0.1, 0.14, zc + 0.01, M.endo, 20)); lum.push(face(ellipse(x, y, 0.1, 0.1, 16), zc + 0.008, M.blood)); rbc.push([x, y, zc + 0.02, 0.06, 1, 1, 0.35]); }
    const BC = [-2.25, 1.05];
    for (let k = 0; k < 120; k++) { const a = rnd() * TAU, r = Math.sqrt(rnd()); const rr = 0.22 + r * 0.36; if (rnd() < 0.25 && r < 0.6) continue; lym.push([BC[0] + rr * 0.95 * Math.cos(a), BC[1] + rr * 0.68 * Math.sin(a), zc + 0.02, 0.03]); }
    for (let k = 0; k < 14; k++) lym.push([-1.2 + rnd() * 3.9, 0.6 + rnd() * 0.85, zc + 0.02, 0.028]);
    part(g, 'lamina', box(W, YB2 - YL0, D, M.lp, CX, (YB2 + YL0) / 2, 0), fuse(fib, M.el), fuse(caps, M.endo), fuse(lum, M.blood), blobs(rbc, M.rbc, 8, 5),
      face(ellipse(BC[0], BC[1], 0.62, 0.44, 40), zc + 0.004, M.balt), face(ellipse(BC[0] + 0.04, BC[1] + 0.03, 0.26, 0.18, 28), zc + 0.008, M.baltC), blobs(lym, M.lym, 6, 4));
    g.add(textPlate('BALT', 0.18, BC[0], BC[1] + 0.56, zc + 0.03));
    items.lamina = { at: V(2.35, 1.03, zc + 0.01) }; }
  // glatte Muskulatur: iğsi hücre demetleri (kanalların geçtiği yerde aralık)
  { const cellsM = [], nuc = [];
    for (const [y, off] of [[0.33, 0], [0.07, 0.22]]) for (let x = X0 + 0.25 + off; x < X1 - 0.2; x += 0.5) {
      if (DUCTS.some(d => Math.abs(x - d) < 0.42)) continue;
      cellsM.push(face(ellipse(x, y, 0.27, 0.085, 18, 0.06), zc + 0.004, M.mus)); nuc.push([x, y, zc + 0.01, 0.024, 3.6, 1, 0.6, 0.06]);
    }
    part(g, 'smooth', box(W, YL0 - YM0, D, M.musBg, CX, (YL0 + YM0) / 2, 0), fuse(cellsM, M.mus), blobs(nuc, M.nuc));
    items.smooth = { at: V(2.15, 0.2, zc + 0.01) }; }
  // Submukoza (bağlam) ve seromuköse Drüsen: muköz (soluk) ve seröz (koyu) asinuslar, kanal yüzeye açılır
  g.add(block(box(W, YM0 - YC1, D, M.sub, CX, (YM0 + YC1) / 2, 0)));
  { const muc = [], ser = [], nuc = [], lum = [], ductW = [], ductL = [];
    for (const xd of DUCTS) {
      const pts = scatter(rnd, 18, ellipse(xd, -0.8, 0.98, 0.6, 24), [], 0.12, 0.3);
      pts.forEach(([x, y], k) => {
        const r = 0.14 + rnd() * 0.02, serous = k % 3 === 0;
        (serous ? ser : muc).push(face(ellipse(x, y, r, r * 0.9, 16), zc + 0.004, serous ? M.ser : M.muc));
        lum.push(face(ellipse(x, y, 0.03, 0.03, 8), zc + 0.008, M.lum));
        for (let q = 0; q < 4; q++) { const a = q * TAU / 4 + 0.4, rr = r - 0.04; nuc.push([x + rr * Math.cos(a), y + rr * Math.sin(a), zc + 0.012, serous ? 0.035 : 0.03, serous ? 1 : 1.5, serous ? 1 : 0.6, 0.5, a + Math.PI / 2]); }
        if (!serous && k % 3 === 1) ser.push(face(sector(x, y, r - 0.01, r + 0.06, 0.3, 1.6, 8), zc + 0.006, M.ser));
      });
      const c = path([[xd, -0.75], [xd + 0.03, 0.2], [xd, YBM], [xd, YA + 0.02]], 20);
      ductW.push(face(band(c, 0.1), zc + 0.03, M.duct)); ductL.push(face(band(c, 0.04), zc + 0.034, M.lum));
    }
    part(g, 'glands', fuse(muc, M.muc), fuse(ser, M.ser), blobs(nuc, M.nuc), fuse(lum, M.lum), fuse(ductW, M.duct), fuse(ductL, M.lum));
    items.glands = { at: V(DUCTS[1] + 0.45, -0.85, zc + 0.01) }; }
  // hyaliner Knorpel: iki Knorpelplatte (arada bağ dokusu), Perichondrium, izogen gruplar ve territoryal matriks
  { const end = (x, a0, dy = 0) => Array.from({ length: 9 }, (_, k) => { const a = a0 + k * Math.PI / 8; return [x + 0.32 * Math.cos(a), (YC1 + YC0) / 2 + dy + 0.7 * Math.sin(a)]; });
    const A = [[X0, YC0 + 0.1], ...end(1.65, -Math.PI / 2), [X0, YC1 - 0.1]], B = [...end(2.38, Math.PI / 2, -0.06), [X1, YC0 + 0.1], [X1, YC1 - 0.1]];
    const terr = [], lac = [], nuc = [];
    for (const [poly] of [[A], [B]]) for (const [x, y] of scatter(rnd, 14, poly, [], 0.28, 0.6)) {
      terr.push(face(ellipse(x, y, 0.23, 0.19, 20), zf + 0.004, M.terr));
      const n = 2 + Math.floor(rnd() * 3);
      for (let k = 0; k < n; k++) { const a = k * TAU / n + rnd(), px = x + 0.08 * Math.cos(a), py = y + 0.07 * Math.sin(a); lac.push(face(ellipse(px, py, 0.065, 0.055, 12), zf + 0.008, M.lac)); nuc.push([px, py, zf + 0.014, 0.03]); }
    }
    for (const y of [YC1 - 0.18, YC0 + 0.2]) for (let x = X0 + 0.2; x < 1.4; x += 0.42) { lac.push(face(ellipse(x, y, 0.1, 0.035, 10), zf + 0.008, M.lac)); nuc.push([x, y, zf + 0.014, 0.025, 2.4, 0.8]); }
    part(g, 'cartilage', plate(A, -zf, zf, M.car), plate(B, -zf, zf, M.car), box(W, 0.1, D, M.peri, CX, YC1 - 0.04, 0), box(W, 0.1, D, M.peri, CX, YC0 + 0.04, 0),
      fuse(terr, M.terr), fuse(lac, M.lac), blobs(nuc, M.nuc));
    g.add(block(box(0.9, YC1 - YC0, D * 0.98, M.sub, 2.0, (YC1 + YC0) / 2, 0)));
    items.cartilage = { at: V(0.6, -2.35, zf + 0.01) }; }
  // Adventitia (bağlam): yağ hücreleri, küçük arter (Vasa privata) ve ven
  { const fat = [], art = [], lum = [], rbc = [];
    for (const [x, y, r] of [[-2.35, -3.5, 0.3], [-1.75, -3.48, 0.26], [1.95, -3.52, 0.28], [2.5, -3.45, 0.24]]) fat.push(ring(x, y, r - 0.03, r, zf + 0.004, M.artW, 20, 0.85), face(ellipse(x, y, r - 0.03, (r - 0.03) * 0.85, 16), zf + 0.004, M.fat));
    art.push(ring(-0.3, -3.5, 0.13, 0.24, zf + 0.004, M.artW, 24)); lum.push(face(ellipse(-0.3, -3.5, 0.13, 0.13, 16), zf + 0.006, M.blood)); rbc.push([-0.3, -3.5, zf + 0.02, 0.06, 1, 1, 0.3]);
    art.push(ring(0.55, -3.52, 0.2, 0.25, zf + 0.004, M.artW, 24, 0.7)); lum.push(face(ellipse(0.55, -3.52, 0.2, 0.14, 16), zf + 0.006, M.blood)); rbc.push([0.5, -3.52, zf + 0.02, 0.06, 1, 1, 0.3], [0.65, -3.5, zf + 0.02, 0.06, 1, 1, 0.3]);
    g.add(block(new THREE.Group().add(box(W, YC0 - Y0, D, M.adv, CX, (YC0 + Y0) / 2, 0), fuse(fat.filter((_, i) => i % 2 === 0), M.artW), fuse(fat.filter((_, i) => i % 2 === 1), M.fat), fuse(art, M.artW), fuse(lum, M.blood), blobs(rbc, M.rbc, 8, 5))));
    g.add(textPlate('Adventitia', 0.2, 1.2, -3.78, zf + 0.03)); }
  // yönlendirme: Trachea'nın enine kesiti (önü yukarıda), arkada açık at nalı kıkırdak ve M. trachealis; beyaz dilim: blok
  { const O = [-2.2, 3.98], zi = zf + 0.08, r0 = 0.56;
    g.add(block(new THREE.Group().add(rod(V(O[0], O[1], zf - 0.05), V(O[0], O[1], zi), r0, M.inset, 32), ring(O[0], O[1], 0.25, 0.34, zi + 0.004, M.cc, 32))));
    { const t = new THREE.Mesh(new THREE.TorusGeometry(r0, 0.025, 6, 40), M.gold); t.position.set(O[0], O[1], zi); g.add(thru(t)); }
    part(g, 'cartilage', face(sector(O[0], O[1], 0.35, 0.49, -55 * RAD, 235 * RAD, 30), zi + 0.008, M.car));
    part(g, 'smooth', face(sector(O[0], O[1], 0.36, 0.46, 235 * RAD, 305 * RAD, 8), zi + 0.008, M.mus));
    const wd = sector(O[0], O[1], 0.24, 0.52, 80 * RAD, 100 * RAD, 4);
    g.add(thru(fuse(wd.map((p, i) => { const q = wd[(i + 1) % wd.length]; return rod(V(p[0], p[1], zi + 0.02), V(q[0], q[1], zi + 0.02), 0.014, M.wedge, 4); }), M.wedge)));
    g.add(textPlate('Trachea', 0.2, O[0] + 0.98, O[1] + 0.12, zi), textPlate('quer', 0.18, O[0] + 0.98, O[1] - 0.14, zi)); }
  const tick = t => {
    let i = 0;
    for (const [x, z] of CIL) { const ph = 2.6 * t - x * 2.2 + (z < 0 ? 0.6 : 0), s = Math.sin(ph), a = -(0.12 + 0.32 * (s > 0 ? s : s * 0.55)); _e.set(0, 0, a); _q.setFromEuler(_e); _p.set(x, YA, z); _m.compose(_p, _q, _s); cil.setMatrixAt(i++, _m); }
    cil.instanceMatrix.needsUpdate = true;
    DU.forEach(([u, y, z], k) => { const x = X0 + 0.05 + ((u + t * 0.22) % (W - 0.1)); _m.makeTranslation(x, y, zf * z + 0.02); dust.setMatrixAt(k, _m); });
    dust.instanceMatrix.needsUpdate = true;
  };
  tick(0);
  column(items, Object.keys(items), 3.4, -3.9, 3.9, zf);
  reserve(g, X0, 5.8, Y0, 4.6);
  return { group: g, items, dir: V(0.18, 0.26, 1), tick };
}

// ---------------------------------------------------------------------------------------------------------------
// 3. basamak: Bronchiolus und Azinus, boyuna kesit (ön yüz kesit yüzü). Altta Bronchiolus terminalis: kıkırdak ve bez yok;
// alçak kirpikli epitel arasında lümene kubbe gibi çıkan Club-Zellen, görece kalın düz kas, ince Adventitia. Yukarıda
// Bronchiolus respiratorius: kübik epitelli duvar yer yer Alveolen ağızlarıyla kesilir; çatallanıp iki Ductus alveolaris
// olur (duvarı alveol ağızları, ağızların kenarında düz kas topuzları), uçlarında Sacculi alveolares (ortak boşluğa açılan
// alveol rozetleri). Solda bronşiyole eşlik eden A. pulmonalis dalı (mavi), sağda interlobuläres Septum (bağ dokusu, V.
// pulmonalis (kırmızı), kapakçıklı lenf damarı). En solda bölge çubuğu: konduktive Zone (mavi-gri) / respiratorische Zone
// (turuncu); kesikli çizgi Bronchiolus terminalis'in bittiği yer.
// ---------------------------------------------------------------------------------------------------------------
function bronchiole() {
  const g = new THREE.Group(), items = {}, rnd = rng(31);
  const zf = 0.3, zc = zf + 0.004, YT = -1.2, Y0 = -3.9, Y1 = 3.9, AX = -0.55;
  const M = { cc: flatMat(0xe7a0b6, 0.18), club: flatMat(0xf3c6d4, 0.22), gr: std(0xb04a7c, { emissive: 0.2 }), cil: std(0xb6588c, { emissive: 0.2 }), nuc: std(0x4b2a7a, { emissive: 0.22 }),
    wall: std(0xeec3cf, { emissive: 0.18 }), lp: flatMat(0xf6dde4, 0.2), mus: flatMat(0xd2566f, 0.18), adv: flatMat(0xf3e2e7, 0.2), cub: flatMat(0xeab0c2, 0.18),
    alv: std(0xe9a3b5, { emissive: 0.18 }), floor: flatMat(0xf6d9e0, 0.22), knob: std(0xc9435f, { emissive: 0.22 }), art: std(0x4a6be0, { emissive: 0.3 }), vein: std(0xd2323c, { emissive: 0.3 }), lym: std(0xf2e9a8, { emissive: 0.3, opacity: 0.85 }), valve: std(0xd8c860, { emissive: 0.3 }),
    sep: std(0xf4e4e9, { emissive: 0.2 }), col: std(0xdf9ab0, { emissive: 0.18 }), cond: std(0x7f9cc4, { emissive: 0.3 }), respZ: std(0xe8a25a, { emissive: 0.3 }), dash: basic(0xe8eef6) };
  const slabZ = (pts, mat) => plate(pts, -zf, zf, mat);
  // --- Bronchiolus terminalis: iki duvar (sol ve sağ), lümene doğru: Adventitia, düz kas, Lamina propria, epitel ---
  const CY = [];
  { const cc = [], club = [], cil = [], nuc = [], gr = [], mus = [], musN = [];
    for (const s of [-1, 1]) {
      const x = d => AX + s * d, rect = (d0, d1, y0, y1) => [[x(d0), y0], [x(d1), y0], [x(d1), y1], [x(d0), y1]];
      const lay = [slabZ(rect(0.8, 0.9, Y0, YT), M.adv), slabZ(rect(0.58, 0.64, Y0, YT), M.lp)];
      g.add(tag(new THREE.Group().add(...lay), 'terminal'));
      mus.push(slabZ(rect(0.64, 0.8, Y0, YT), M.mus));
      for (let y = Y0 + 0.2; y < YT - 0.1; y += 0.3) musN.push([x(0.72), y + s * 0.05, zc + 0.01, 0.022, 1.2, 4, 0.6, s * 0.25]);
      let k = s > 0 ? 1 : 0;
      for (let y = Y0 + 0.02; y < YT - 0.12; y += 0.22, k++) {
        const y0 = y + 0.01, y1 = y + 0.21, ym = (y0 + y1) / 2;
        if (k % 3 === 2) {
          club.push(slabZ([[x(0.58), y0], [x(0.42), y0 + 0.01], [x(0.33), y0 + 0.04], [x(0.27), ym], [x(0.33), y1 - 0.04], [x(0.42), y1 - 0.01], [x(0.58), y1]], M.club));
          nuc.push([x(0.5), ym, zc + 0.01, 0.055, 1, 1, 0.5]); for (let q = 0; q < 4; q++) gr.push([x(0.31 + rnd() * 0.06), y0 + 0.05 + rnd() * 0.11, zc + 0.012, 0.018]);
          CY.push([s, ym]);
        } else {
          cc.push(slabZ([[x(0.58), y0], [x(0.4), y0], [x(0.4), y1], [x(0.58), y1]], M.cc));
          nuc.push([x(0.5), ym, zc + 0.01, 0.05, 1.3, 0.9, 0.5]);
          for (let q = 0; q < 3; q++) { const yy = y0 + 0.05 + q * 0.055; cil.push(rod(V(x(0.4), yy, zc), V(x(0.33), yy + 0.01, zc), 0.008, M.cil, 3)); }
        }
      }
    }
    part(g, 'terminal', fuse(cc, M.cc), fuse(cil, M.cil));
    part(g, 'club', fuse(club, M.club), blobs(gr, M.gr, 6, 4));
    part(g, 'muscle', fuse(mus, M.mus), blobs(musN, M.nuc));
    g.add(blobs(nuc, M.nuc));
    const cy = CY.filter(([s, y]) => s > 0 && y > -2.9 && y < -2.0)[0] || CY.find(([s]) => s > 0);
    items.terminal = { at: V(AX - 0.49, -3.0, zc) };
    items.club = { at: V(AX + 0.33, cy[1], zc) };
    items.muscle = { at: V(AX + 0.72, -2.45, zc) }; }
  // alveol: ağzı ax, ay yönüne bakan halka dilimi (3B), r yarıçap
  const alveolus = (cx, cy, r, toward, gap = 52) => [plate(sector(cx, cy, r - 0.055, r, toward + gap * RAD, toward + (360 - gap) * RAD, 18), -0.16, 0.16, M.alv), face(ellipse(cx, cy, r - 0.03, r - 0.03, 20), -0.15, M.floor)];
  const cups = (list, key, ...more) => part(g, key, fuse(list.map(a => a[0]), M.alv), fuse(list.map(a => a[1]), M.floor), ...more);
  // --- Bronchiolus respiratorius: kübik epitelli duvar parçaları, duvarda alveol ağızları ---
  const RB = [[-0.55, YT], [-0.45, 0.55]], RW = 0.36;
  { const AL = [[-1, -0.72], [1, -0.22], [-1, 0.2]], walls = [], alv = [], nuc = [];
    for (const s of [-1, 1]) {
      const opens = AL.filter(a => a[0] === s).map(a => a[1]), ys = [YT, ...opens.flatMap(y => [y - 0.24, y + 0.24]), 0.55 - 0.1];
      for (let i = 0; i < ys.length; i += 2) {
        const y0 = ys[i], y1 = ys[i + 1], xa = u => -0.55 + 0.1 * (u - YT) / (0.55 - YT);
        walls.push(slabZ([[xa(y0) + s * RW, y0], [xa(y0) + s * (RW + 0.24), y0], [xa(y1) + s * (RW + 0.24), y1], [xa(y1) + s * RW, y1]], M.cub));
        for (let y = y0 + 0.1; y < y1 - 0.05; y += 0.18) nuc.push([xa(y) + s * (RW + 0.08), y, zc + 0.01, 0.045, 1, 1, 0.5]);
      }
      for (const y of opens) { const xa = -0.55 + 0.1 * (y - YT) / (0.55 - YT); alv.push(alveolus(xa + s * (RW + 0.28), y, 0.3, s > 0 ? Math.PI : 0)); }
    }
    cups(alv, 'resp', fuse(walls, M.cub), blobs(nuc, M.nuc));
    items.resp = { at: V(-0.45 + RW + 0.28 + 0.27, -0.22, 0.16) }; }
  // --- zwei Ductus alveolares: alveol ağızlarından duvar, ağız kenarlarında düz kas topuzları ---
  const DL = path([[-0.45, 0.55], [-0.9, 1.4], [-1.15, 2.42]], 30), DR = path([[-0.45, 0.55], [0.25, 1.3], [0.72, 2.08]], 30), DW = 0.3;
  { const alv = [], knob = [];
    for (const [c, inner] of [[DL, -1], [DR, 1]]) {
      const L = lengthOf(c);
      for (const s of [-1, 1]) for (let d = 0.35; d < L - 0.15; d += 0.56) {
        if (s === inner && d < 0.9) continue;
        const [x, y, a] = along(c, d), nx = -Math.sin(a) * s, ny = Math.cos(a) * s;
        alv.push(alveolus(x + nx * (DW + 0.27), y + ny * (DW + 0.27), 0.28, Math.atan2(-ny, -nx)));
        if (d + 0.56 < L - 0.15) { const [kx, ky] = along(c, d + 0.28); knob.push([kx + nx * (DW + 0.04), ky + ny * (DW + 0.04), 0.1, 0.065, 1, 1, 1.8]); }
      }
    }
    cups(alv, 'duct', blobs(knob, M.knob, 10, 6));
    const [x, y, a] = along(DR, 0.95); items.duct = { at: V(x + Math.sin(a) * (DW + 0.52), y - Math.cos(a) * (DW + 0.52), 0.16) }; }
  // --- Sacculi alveolares: ortak boşluğa (Atrium) açılan alveol rozetleri ---
  { const alv = [];
    for (const [cx, cy, inA] of [[-1.3, 3.18, -98 * RAD], [1.02, 2.92, -122 * RAD]]) for (let k = 1; k <= 5; k++) { const a = inA + k * 60 * RAD; alv.push(alveolus(cx + 0.55 * Math.cos(a), cy + 0.55 * Math.sin(a), 0.3, a + Math.PI)); }
    cups(alv, 'sac');
    const a = -122 * RAD + 2 * 60 * RAD; items.sac = { at: V(1.02 + 0.82 * Math.cos(a), 2.92 + 0.82 * Math.sin(a), 0.16) }; }
  // --- A. pulmonalis dalı: bronşiyolün solunda, dalları duktuslara ---
  { const A3 = (pts, z) => pts.map(p => V(p[0], p[1], z));
    part(g, 'artery', taper(A3([[-1.88, Y0], [-1.82, -1.6], [-1.75, -0.5]], 0.1), 0.26, 0.2, M.art, 24, 12), taper(A3([[-1.75, -0.5], [-2.2, 0.8], [-2.32, 2.0], [-2.1, 2.9]], 0.1), 0.16, 0.07, M.art, 24),
      taper(A3([[-1.75, -0.5], [-1.0, -0.15], [0.3, 0.4], [1.1, 1.1], [1.55, 2.05]], -0.45), 0.15, 0.07, M.art, 30));
    items.artery = { at: V(-1.85, -2.6, 0.36) }; }
  // --- interlobuläres Septum: bağ dokusu şeridi, V. pulmonalis ve lenf damarı (kapakçıklı) ---
  { const SX0 = 1.95, SX1 = 2.85, fib = [], nuc = [], valves = [];
    for (const x of [2.05, 2.45, 2.78]) { const pts = []; for (let i = 0; i <= 30; i++) { const y = Y0 + i * (Y1 - Y0) / 30; pts.push(V(x + Math.sin(i * 1.1 + x * 5) * 0.03, y, 0.25)); } fib.push(wire(pts, 0.014, M.col, 60, 4)); }
    for (let y = Y0 + 0.3; y < Y1; y += 0.55) nuc.push([2.46 + (rnd() - 0.5) * 0.06, y, 0.26, 0.022, 0.8, 3, 0.6]);
    for (let y = Y0 + 0.6; y < Y1; y += 1.05) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.02, 5, 14), M.valve); t.position.set(2.66, y, 0.18); t.rotation.x = Math.PI / 2; valves.push(t); }
    part(g, 'septum', box(SX1 - SX0, Y1 - Y0, 0.4, M.sep, (SX0 + SX1) / 2, 0, 0), fuse(fib, M.col), blobs(nuc, M.nuc),
      wire([V(2.22, Y0, 0.18), V(2.22, 0, 0.18), V(2.22, Y1, 0.18)], 0.16, M.vein, 20, 12), wire([V(1.55, 3.55, 0.1), V(1.9, 3.25, 0.15), V(2.15, 2.9, 0.18)], 0.08, M.vein, 10, 8),
      wire([V(2.66, Y0, 0.18), V(2.66, Y1, 0.18)], 0.11, M.lym, 20, 10), fuse(valves, M.valve));
    items.septum = { at: V(2.47, -2.05, 0.21) }; }
  // --- Zonen: bölge çubuğu ve geçiş çizgisi ---
  { const ZX = -2.8, dash = [];
    for (let x = -2.6; x < 1.85; x += 0.22) dash.push(box(0.12, 0.03, 0.02, M.dash, x, YT, zf + 0.06));
    part(g, 'zones', box(0.3, YT - Y0, 0.3, M.cond, ZX, (Y0 + YT) / 2, 0), box(0.3, Y1 - YT, 0.3, M.respZ, ZX, (YT + Y1) / 2, 0));
    g.add(thru(fuse(dash, M.dash)), textPlate('konduktiv (0-16)', 0.2, ZX, (Y0 + YT) / 2, 0.2, '#ffffff', Math.PI / 2), textPlate('respiratorisch (17-23)', 0.2, ZX, 1.4, 0.2, '#ffffff', Math.PI / 2));
    items.zones = { at: V(ZX, -0.3, 0.16) }; }
  column(items, Object.keys(items), 3.35, -3.9, 3.9, zf);
  reserve(g, -3.0, 5.8, Y0, Y1);
  return { group: g, items, dir: V(0.2, 0.16, 1) };
}

// ---------------------------------------------------------------------------------------------------------------
// 4. basamak: Alveole. Dört alveol önden açılmış çanaklar gibi (kesit yüzü önde): kesit yüzünde Alveolarseptum'un
// Interstitium'u (elastik lifler, Fibroblast çekirdekleri) ve enine kesilmiş kılcallar (eritrositli), çanak ağzının
// kenarında yassı epitel. Çanakların iç yüzünü yassı Typ-I-Pneumozyten örter (yassı çekirdekler, ince hücre sınırları);
// yüzeyin altından kabaran Kapillarnetz; köşelerde kübik Typ-II-Pneumozyten (yüzeyde Lamellenkörperchen); sol alttaki
// alveolün alt yarısında yarı saydam Surfactant filmi (kenarı çizgili); sağ alttaki alveolün lümeninde, toz yutmuş bir
// Alveolarmakrophage; üstteki iki alveolün ortak duvarında karşılıklı Kohn-Poren.
// ---------------------------------------------------------------------------------------------------------------
function alveolus() {
  const g = new THREE.Group(), items = {}, rnd = rng(41);
  const X0 = -2.95, X1 = 2.9, Y0 = -3.78, Y1 = 3.78, PZ = 0.3, DZ = 1.05;
  const M = { int: std(0xf0c8d3, { emissive: 0.18 }), el: std(0x4f2f70, { emissive: 0.15 }), nuc: std(0x4b2a7a, { emissive: 0.22 }), lin: flatMat(0xfbe6ec, 0.25),
    t1: std(0xf2ccd6, { emissive: 0.2, side: THREE.DoubleSide }), t1b: std(0xd99aae, { emissive: 0.18 }), t1n: std(0x6a3f8e, { emissive: 0.2 }),
    cap: std(0xc8414a, { emissive: 0.22 }), endo: flatMat(0xd98aa0), blood: flatMat(0xfde4e0, 0.22), rbc: std(0xcf3a30, { emissive: 0.25 }),
    t2: std(0xd98fb5, { emissive: 0.2 }), lam: std(0xfbf4ff, { emissive: 0.35 }), sf: std(0xf5dc6a, { emissive: 0.35, opacity: 0.62, side: THREE.DoubleSide }), sfE: std(0xf2c53a, { emissive: 0.4 }),
    mac: std(0xb98ac0, { emissive: 0.22 }), macN: std(0x3e2170, { emissive: 0.2 }), dust: std(0x5a3c22, { emissive: 0.12 }), pore: basic(0x23161c), poreR: std(0xf6dce4, { emissive: 0.25 }) };
  const CUPS = { A: [-1.47, 1.95, 1.18, 1.6], B: [1.42, 2.1, 1.2, 1.5], C: [-1.47, -1.85, 1.18, 1.65], D: [1.42, -1.75, 1.2, 1.7] };
  // çanak yüzeyinde nokta ve içe bakan normal: a çevre açısı, t ağızdan (0) dibe (1)
  const S = (k, a, t, lift = 0) => {
    const [cx, cy, rx, ry] = CUPS[k], b = t * Math.PI / 2, p = V(cx + rx * Math.cos(a) * Math.cos(b), cy + ry * Math.sin(a) * Math.cos(b), -DZ * Math.sin(b));
    const n = V(-(p.x - cx) / (rx * rx), -(p.y - cy) / (ry * ry), -p.z / (DZ * DZ)).normalize();
    return { p: p.addScaledVector(n, lift), n };
  };
  const curve = (k, pts, lift, r, mat, seg = 30) => wire(pts.map(([a, t]) => S(k, a, t, lift).p), r, mat, seg, 5);
  const flat = (k, a, t, r, s, mat, lift = 0.02) => { const { p, n } = S(k, a, t, lift), m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), mat); m.position.copy(p); m.scale.set(s[0], s[1], s[2]); m.quaternion.setFromUnitVectors(V(0, 1, 0), n); return m; };
  const holes = Object.values(CUPS).map(([cx, cy, rx, ry]) => ellipse(cx, cy, rx, ry, 56));
  // Typ-I-Pneumozyten: çanakların iç yüzü, yassı çekirdekler, ince hücre sınırları; ağız kenarındaki yassı epitel
  { const cups = [], nucs = [], borders = [];
    for (const k of Object.keys(CUPS)) {
      const [cx, cy, rx, ry] = CUPS[k], geo = new THREE.SphereGeometry(1, 40, 14, 0, TAU, Math.PI / 2, Math.PI / 2);
      geo.rotateX(Math.PI / 2); geo.scale(rx, ry, DZ); geo.translate(cx, cy, 0); cups.push(new THREE.Mesh(geo, M.t1));
      for (const [a, t] of [[0.5, 0.35], [2.3, 0.55], [3.6, 0.3], [5.0, 0.62], [1.4, 0.82]]) nucs.push(flat(k, a + rnd() * 0.3, t, 0.13, [1.25, 0.3, 0.8], M.t1n));
      for (const a0 of [0.95, 2.95, 4.4]) borders.push(curve(k, Array.from({ length: 9 }, (_, i) => [a0 + 0.35 * Math.sin(i * 0.9 + a0), 0.05 + i * 0.11]), 0.008, 0.012, M.t1b, 20));
    }
    part(g, 'type1', fuse(cups, M.t1), fuse(nucs, M.t1n), fuse(borders, M.t1b), fuse(holes.map(h => strip(h, grow(h, 0.06), 0.006, M.lin, true)), M.lin));
    const q = S('B', 2.6, 0.5, 0.01).p; items.type1 = { at: q }; }
  // Kapillarnetz: çanak yüzeyinin altından kabaran kılcal ağ (meridyenler ve enlemler)
  { const caps = [];
    for (const k of Object.keys(CUPS)) {
      for (let a0 = 0.2; a0 < TAU; a0 += TAU / 6) caps.push(curve(k, Array.from({ length: 10 }, (_, i) => [a0 + 0.22 * Math.sin(i * 1.3 + a0 * 2), 0.04 + i * 0.1]), 0.018, 0.034, M.cap, 24));
      for (const t of [0.3, 0.6]) caps.push(curve(k, Array.from({ length: 29 }, (_, i) => [i * TAU / 28, t + 0.05 * Math.sin(i * 1.7 + t * 9)]), 0.018, 0.036, M.cap, 60));
    }
    part(g, 'capillary', fuse(caps, M.cap));
  }
  // kesit yüzü: Septuminterstitium (elastik lifler, Fibroblast çekirdekleri) ve enine kesilmiş kılcallar
  { const rect = [[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]], fib = [], nuc = [], rings = [], lum = [], rbc = [];
    const capPts = scatter(rnd, 26, rect, holes.map(h => grow(h, 0.16)), 0.12, 0.38);
    for (const [x, y] of capPts) { rings.push(ring(x, y, 0.1, 0.14, PZ * 0 + 0.008, M.endo, 18)); lum.push(face(ellipse(x, y, 0.1, 0.1, 14), 0.006, M.blood)); rbc.push([x, y, 0.02, 0.075, 1, 1, 0.35]); }
    for (const [x, y] of scatter(rnd, 30, rect, [...holes.map(h => grow(h, 0.1)), ...capPts.map(([x, y]) => ellipse(x, y, 0.18, 0.18, 10))], 0.06, 0.3)) {
      const a = rnd() * TAU; fib.push(wire([[x - 0.14 * Math.cos(a), y - 0.14 * Math.sin(a)], [x + 0.02, y + 0.03], [x + 0.14 * Math.cos(a), y + 0.14 * Math.sin(a)]], 0.014, M.el, 6, 4, 0.012));
      if (rnd() < 0.5) nuc.push([x + 0.05, y - 0.05, 0.014, 0.03, 2.6, 0.7, 0.5, a]);
    }
    part(g, 'interstitium', plate(rect, -PZ, 0, M.int, holes), fuse(fib, M.el), blobs(nuc, M.nuc));
    part(g, 'capillary', fuse(rings, M.endo), fuse(lum, M.blood), blobs(rbc, M.rbc, 8, 5));
    const cp = capPts.reduce((b, p) => (p[0] > b[0] ? p : b)); items.capillary = { at: V(cp[0] + 0.12, cp[1], 0.012) };
    items.interstitium = { at: V(-0.02, 0.25, 0.01) }; }
  // Typ-II-Pneumozyten: köşelerde kübik hücre, yüzeyinde Lamellenkörperchen
  { const cells = [], lam = [], nuc = [];
    for (const [k, a, t] of [['A', -0.7, 0.22], ['B', 3.75, 0.25], ['C', 0.75, 0.2], ['D', 2.35, 0.24]]) {
      const { p, n } = S(k, a, t, 0.12), c = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), M.t2); c.position.copy(p); c.scale.set(1, 0.82, 1); cells.push(c);
      const u = V(0, 0, 1).cross(n).normalize(), w = n.clone().cross(u);
      for (let i = 0; i < 6; i++) { const q = p.clone().addScaledVector(n, 0.2).addScaledVector(u, Math.cos(i * 1.05) * 0.15).addScaledVector(w, Math.sin(i * 1.05) * 0.12); lam.push([q.x, q.y, q.z, 0.065]); }
      const q = p.clone().addScaledVector(n, 0.12).addScaledVector(V(0, 0, 1), 0.06); nuc.push([q.x, q.y, q.z + 0.03, 0.07]);
    }
    part(g, 'type2', fuse(cells, M.t2), blobs(lam, M.lam, 10, 6), blobs(nuc, M.nuc));
    const p = S('C', 0.75, 0.2, 0.3).p; items.type2 = { at: p }; }
  // Surfactant: sol alttaki alveolün alt yarısında yarı saydam film, kenarı çizgili
  { const [cx, cy, rx, ry] = CUPS.C, geo = new THREE.SphereGeometry(1, 30, 12, 0, Math.PI, Math.PI / 2, Math.PI / 2), s = 0.965;
    geo.rotateX(Math.PI / 2); geo.scale(rx * s, ry * s, DZ * s); geo.translate(cx, cy, 0);
    const edge = curve('C', Array.from({ length: 21 }, (_, i) => { const t = i / 10; return t <= 1 ? [Math.PI, t * 0.98] : [0, (2 - t) * 0.98]; }), 0.045, 0.02, M.sfE, 40);
    part(g, 'surfactant', new THREE.Mesh(geo, M.sf), edge);
    items.surfactant = { at: S('C', 4.4, 0.55, 0.06).p }; }
  // Alveolarmakrophage: sağ alttaki alveolün lümeninde, yalancı ayaklı, toz yutmuş
  { const { p, n } = S('D', 3.7, 0.72, 0.32), parts = [sphere(0.34, M.mac, p.x, p.y, p.z, 1.2, 0.95, 0.8)], dust = [];
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3; parts.push(sphere(0.11, M.mac, p.x + 0.42 * Math.cos(a), p.y + 0.34 * Math.sin(a), p.z - 0.05, 1.4, 0.8, 0.7)); }
    for (let i = 0; i < 9; i++) dust.push([p.x + (rnd() - 0.5) * 0.45, p.y + (rnd() - 0.5) * 0.35, p.z + 0.25, 0.035]);
    part(g, 'macrophage', fuse(parts, M.mac), blobs([[p.x - 0.08, p.y + 0.04, p.z + 0.2, 0.12, 1.2, 0.8, 0.6, 0.4]], M.macN), blobs(dust, M.dust, 6, 4));
    items.macrophage = { at: V(p.x + 0.18, p.y - 0.12, p.z + 0.27) }; }
  // Kohn-Poren: üst iki alveolün ortak duvarında karşılıklı delik (koyu) ve kenarı
  { const ps = [];
    for (const [k, a] of [['A', 0.12], ['B', Math.PI - 0.12]]) {
      const { p, n } = S(k, a, 0.52, 0.012), d = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20), M.pore), r = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.045, 6, 20), M.poreR);
      for (const m of [d, r]) { m.position.copy(p); m.quaternion.setFromUnitVectors(V(0, 0, 1), n); m.scale.set(0.8, 1, 1); }
      ps.push(d, r);
    }
    part(g, 'kohn', ...ps);
    items.kohn = { at: S('B', Math.PI - 0.12, 0.52, 0.02).p }; }
  column(items, Object.keys(items), 3.4, -3.9, 3.9, 0.1);
  reserve(g, X0, 5.8, -3.9, 3.9);
  return { group: g, items, dir: V(0.24, 0.2, 1) };
}

// ---------------------------------------------------------------------------------------------------------------
// 5. basamak: Blut-Luft-Schranke, Alveolarseptum'un enine kesiti (yukarıda ve aşağıda birer alveol; ortada kılcal).
// Üstte ince yan (dünne Seite): Surfactant tek katı ve sulu Hypophase, Typ-I-Pneumozyt'in çekirdeksiz sitoplazması
// (pinositoz kesecikleri, Tight Junction), kaynaşmış ortak Basalmembran (ortada Lamina densa), kesintisiz (pencerisiz)
// Kapillarendothel. Kılcal lümeninde duvara yakın bir eritrosit. Altta kalın yan (dicke Seite): endotel (çekirdekli), kendi
// Basalmembran'ı, Interstitium (kollajen ve elastik lifler, Fibroblast), epitelin Basalmembran'ı, Typ-I-Pneumozyt
// (çekirdekli), Hypophase ve Surfactant. Solda iki yanın kalınlık köşeli ayraçları; sağda O₂ (aşağı) ve CO₂ (yukarı)
// okları; noktalar canlıdır (tıklanmaz): O₂ alveolden eritrosite, CO₂ kandan alveole geçer.
// ---------------------------------------------------------------------------------------------------------------
function barrier() {
  const g = new THREE.Group(), items = {}, rnd = rng(53);
  const X0 = -3.0, X1 = 2.9, W = X1 - X0, CX = (X0 + X1) / 2, D = 1.2, zf = D / 2;
  const M = { sf: std(0xf2c93a, { emissive: 0.35 }), hypo: std(0xd5e7f7, { emissive: 0.28 }), epi: std(0xe9a6bb, { emissive: 0.18 }), ves: std(0xfbeaf1, { emissive: 0.3 }), tj: std(0x6b2a55, { emissive: 0.2 }),
    bm: std(0xb08ccc, { emissive: 0.2 }), densa: std(0x7a58a0, { emissive: 0.2 }), endo: std(0xd48ab0, { emissive: 0.2 }), nuc: std(0x4b2a7a, { emissive: 0.22 }),
    plasma: std(0xfbe3e5, { emissive: 0.25 }), rbc: std(0xd0352e, { emissive: 0.12, rough: 0.45 }), int: std(0xf4dbe3, { emissive: 0.2 }), col: std(0xe08aa6, { emissive: 0.18 }), el: std(0x4f2f70, { emissive: 0.15 }), fb: std(0xe6b3c6, { emissive: 0.18 }),
    o2: std(0xff6a4d, { emissive: 0.45 }), co2: std(0x4f9dff, { emissive: 0.45 }), o2B: std(0xc8402e, { emissive: 0.35 }), co2B: std(0x2f6fc8, { emissive: 0.35 }), brk: basic(0xe8eef6), o2d: basic(0xffb08a), co2d: basic(0x9cc8ff) };
  // katman sınırları: ince yan (yukarıda), lümen, kalın yan (aşağıda)
  const T = { s1: 2.66, s0: 2.58, h0: 2.42, e0: 2.12, b0: 1.92, n0: 1.64, L0: -0.6, n1: -0.88, b1: -0.98, i1: -2.36, b2: -2.46, e2: -2.72, h2: -2.86, s2: -2.94 };
  const layer = (y0, y1, mat, d = D) => box(W, y1 - y0, d, mat, CX, (y0 + y1) / 2, 0);
  const ves = (y0, y1, n) => Array.from({ length: n }, () => [X0 + 0.2 + rnd() * (W - 0.4), y0 + 0.07 + rnd() * (y1 - y0 - 0.14), zf + 0.005, 0.045, 1, 1, 0.3]);
  // Flüssigkeitsfilm: Surfactant tek katı (sarı) ve Hypophase (soluk mavi), iki yanda
  part(g, 'film', layer(T.s0, T.s1, M.sf), layer(T.h0, T.s0, M.hypo), layer(T.h2, T.e2, M.hypo), layer(T.s2, T.h2, M.sf));
  items.film = { at: V(-0.9, (T.h0 + T.s1) / 2, zf) };
  // Typ-I-Pneumozyt: ince yanda çekirdeksiz sitoplazma, kalın yanda çekirdek kabartısı; Tight Junction'lar
  part(g, 'epi', layer(T.e0, T.h0, M.epi), layer(T.e2, T.b2, M.epi), blobs([...ves(T.e0, T.h0, 10), ...ves(T.e2, T.b2, 7)], M.ves, 8, 5),
    box(0.035, T.h0 - T.e0, D + 0.01, M.tj, 0.7, (T.e0 + T.h0) / 2, 0), sphere(0.5, M.epi, 1.35, T.e2, 0, 1.5, 0.42, 1.2), blobs([[1.35, T.e2 - 0.12, zf + 0.03, 0.15, 2.2, 0.6, 0.6]], M.nuc));
  items.epi = { at: V(-0.6, (T.e0 + T.h0) / 2, zf) };
  // Basalmembran: ince yanda kaynaşmış tek katman (Lamina densa ortada), kalın yanda iki ayrı katman
  part(g, 'bm', layer(T.b0, T.e0, M.bm), box(W, 0.06, D + 0.01, M.densa, CX, (T.b0 + T.e0) / 2, 0), layer(T.b1, T.n1, M.bm), layer(T.b2, T.i1, M.bm));
  items.bm = { at: V(-0.3, (T.b0 + T.e0) / 2 + 0.05, zf) };
  // Kapillarendothel: kesintisiz, pinositoz kesecikleri, hücreler arası bağlantı; kalın yanda çekirdek
  part(g, 'endo', layer(T.n0, T.b0, M.endo), layer(T.n1, T.L0, M.endo), blobs([...ves(T.n0, T.b0, 9), ...ves(T.n1, T.L0, 6)], M.ves, 8, 5),
    box(0.035, T.b0 - T.n0, D + 0.01, M.tj, -1.45, (T.n0 + T.b0) / 2, 0), sphere(0.5, M.endo, -1.7, T.L0, 0, 1.5, 0.4, 1.2), blobs([[-1.7, T.L0 + 0.1, zf + 0.03, 0.15, 2.2, 0.6, 0.6]], M.nuc));
  items.endo = { at: V(-0.6, (T.n0 + T.b0) / 2, zf) };
  // kılcal lümeni (bağlam: plazma, arkada) ve eritrosit (iki yüzü çukur disk; ince yana yakın)
  g.add(block(box(W, T.n0 - T.L0, 0.16, M.plasma, CX, (T.n0 + T.L0) / 2, -zf + 0.08)));
  { const prof = []; for (let i = 0; i <= 16; i++) { const r = i / 16, h = Math.sqrt(Math.max(0, 1 - r * r)) * (0.21 + 2.0 * r * r - 1.12 * r ** 4) * 0.5; prof.push(new THREE.Vector2(Math.max(0.001, r), h)); }
    for (let i = 15; i >= 0; i--) prof.push(new THREE.Vector2(Math.max(0.001, prof[i].x), -prof[i].y));
    const e = new THREE.Mesh(new THREE.LatheGeometry(prof.reverse(), 40), M.rbc); e.scale.setScalar(1.05); e.position.set(0.05, 0.6, 0.3); e.rotation.set(Math.PI / 2 - 0.75, 0.2, 0);
    part(g, 'ery', e);
    items.ery = { at: V(0.05 + 0.7, 0.62, 0.45) }; }
  // dicke Seite: Interstitium (kollajen ve elastik lifler, Fibroblast) ve iki yanın kalınlık ayraçları
  { const fib = [], el = [];
    for (let k = 0; k < 6; k++) { const y = T.i1 + 0.18 + k * 0.21, pts = []; for (let i = 0; i <= 30; i++) pts.push(V(X0 + 0.05 + i * (W - 0.1) / 30, y + Math.sin(i * 0.9 + k * 1.7) * 0.05, zf + 0.012)); (k % 3 === 1 ? el : fib).push(wire(pts, k % 3 === 1 ? 0.016 : 0.028, k % 3 === 1 ? M.el : M.col, 60, 4)); }
    const brk = [];
    for (const [y0, y1] of [[T.n0, T.s1], [T.s2, T.L0]]) { const x = X0 - 0.22; brk.push(rod(V(x, y0, zf), V(x, y1, zf), 0.035, M.brk, 6), rod(V(x, y0, zf), V(x + 0.16, y0, zf), 0.03, M.brk, 6), rod(V(x, y1, zf), V(x + 0.16, y1, zf), 0.03, M.brk, 6)); }
    part(g, 'thin', layer(T.i1, T.b1, M.int), fuse(fib, M.col), fuse(el, M.el), sphere(0.42, M.fb, 0.55, -1.68, zf - 0.15, 2.2, 0.38, 0.6), blobs([[0.55, -1.68, zf + 0.02, 0.13, 2.6, 0.5, 0.4]], M.nuc), fuse(brk, M.brk));
    g.add(textPlate('dünn', 0.22, X0 - 0.48, (T.n0 + T.s1) / 2, zf, '#ffffff', Math.PI / 2), textPlate('dick', 0.22, X0 - 0.48, (T.s2 + T.L0) / 2, zf, '#ffffff', Math.PI / 2));
    items.thin = { at: V(-1.0, -1.45, zf + 0.01) }; }
  // Diffusion: O₂ aşağı (alveol → eritrosit), CO₂ yukarı; sabit oklar ve rozetler tıklanır
  { const zA = zf + 0.14, arrow = (x, y0, y1, mat) => { const a = y1 < y0 ? -Math.PI / 2 : Math.PI / 2; return [rod(V(x, y0, zA), V(x, y1 - Math.sign(y1 - y0) * 0.2, zA), 0.075, mat, 10), head(x, y1, a, zA, mat, 0.2, 0.42)]; };
    const badge = (x, y, mat) => rod(V(x, y, zA - 0.03), V(x, y, zA + 0.03), 0.3, mat, 28);
    part(g, 'diffusion', fuse([...arrow(2.3, 3.2, 0.75, M.o2)], M.o2), fuse([...arrow(1.5, 0.95, 3.45, M.co2)], M.co2), badge(2.3, 3.45, M.o2B), badge(1.5, 0.7, M.co2B));
    g.add(textPlate('O₂', 0.26, 2.3, 3.45, zA + 0.05), textPlate('CO₂', 0.24, 1.5, 0.7, zA + 0.05));
    items.diffusion = { at: V(2.3, 3.5, zA + 0.04) }; }
  g.add(textPlate('Alveolarluft', 0.24, -1.6, 3.55, zf), textPlate('PAO₂ ≈ 100, PACO₂ ≈ 40 mmHg', 0.18, -1.0, 3.12, zf), textPlate('Kapillarlumen', 0.22, -1.9, 1.15, zf - 0.3),
    textPlate('PvO₂ ≈ 40, PvCO₂ ≈ 46 mmHg', 0.18, -1.0, -0.25, zf - 0.3), textPlate('Alveolarluft', 0.24, -1.6, -3.45, zf), textPlate('Fick: J = K · F · ΔP / d', 0.22, -0.6, 3.78, zf));
  // canlandırma: O₂ (turuncu) alveolden eritrosite, CO₂ (mavi) plazmadan alveole (hazır InstancedMesh, tıklanmaz)
  const NO = 10, NC = 8, dO = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 8, 6), M.o2d, NO), dC = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 8, 6), M.co2d, NC), _m = new THREE.Matrix4();
  for (const m of [dO, dC]) { m.frustumCulled = false; g.add(thru(m)); }
  const RO = Array.from({ length: NO }, () => { const x = -2.4 + rnd() * 3.2; return [x, x * 0.4 + 0.1 + (rnd() - 0.5) * 0.4]; }), RC = Array.from({ length: NC }, () => { const x = -2.5 + rnd() * 3.4; return [x + (rnd() - 0.5) * 0.5, x]; });
  const tick = t => {
    RO.forEach(([x0, x1], i) => { const u = (t * 0.16 + i / NO) % 1; _m.makeTranslation(x0 + (x1 - x0) * u, 3.4 + (0.75 - 3.4) * u, zf + 0.08); dO.setMatrixAt(i, _m); });
    RC.forEach(([x0, x1], i) => { const u = (t * 0.2 + i / NC) % 1; _m.makeTranslation(x0 + (x1 - x0) * u, 0.2 + (3.45 - 0.2) * u, zf + 0.08); dC.setMatrixAt(i, _m); });
    dO.instanceMatrix.needsUpdate = dC.instanceMatrix.needsUpdate = true;
  };
  tick(0);
  column(items, Object.keys(items), 3.4, -3.9, 3.9, zf);
  reserve(g, X0 - 0.6, 5.8, -3.9, 3.95);
  return { group: g, items, dir: V(0.22, 0.14, 1), tick };
}

// ---------------------------------------------------------------------------------------------------------------
// 6. basamak: Lungenerkrankungen im Vergleich, preparat atlası gibi aynı büyütmede sekiz küçük HE alanı (2 sütun, 4 sıra).
// Normal akciğer (karşılaştırma için; tıklanmaz) ve yanında Emphysem (septumlar kopmuş, serbest uçlar, büyük birleşik
// boşluklar); Fibrose (kalın kollajenli septumlar, kübik epitelle döşeli müsinli bal peteği kistleri, Fibroblastenfokus);
// Ödem (solda interstisyel evre: genişlemiş soluk septumlar; sağda alveoler evre: alveoller pembe sıvıyla dolu, arada hava
// kabarcıkları); Lobärpneumonie (alveoller nötrofil ve fibrinle dolu; solda eritrositli kırmızı, sağda gri hepatizasyon);
// IRDS (çökmüş küçük alveoller, genişlemiş Ductus'larda parlak pembe hyaline Membranen); Asthma bronchiale (bronş kesiti:
// kıvrımlı mukoza, çok sayıda Becherzelle, kalın Basalmembran, kalın düz kas, eozinofiller, lümende Curschmann sarmallı
// Schleimpfropf); chronische Bronchitis (Submukoza'da çoğalmış bezler, Becherzellen, Plattenepithelmetaplasie, lenfositler).
// ---------------------------------------------------------------------------------------------------------------
// üçgen ızgaranın (hafif titrek) ikili hücreleri: alveol ağı. Dönen: { cells: [{ c, poly }], edges: [[a, b]] }
function alvNet(rnd, x0, x1, y0, y1, c, j = 0.16) {
  const dy = c * 0.866, rows = Math.ceil((y1 - y0) / dy) + 3, cols = Math.ceil((x1 - x0) / c) + 3, P = [];
  for (let r = -1; r <= rows; r++) for (let i = -1; i <= cols; i++) P.push([x0 + (i + (r % 2 ? 0.5 : 0)) * c + (rnd() - 0.5) * j * c * 2, y0 + r * dy + (rnd() - 0.5) * j * c * 2]);
  const at = (r, i) => P[(r + 1) * (cols + 2) + (i + 1)], cl = ([x, y]) => [Math.min(x1, Math.max(x0, x)), Math.min(y1, Math.max(y0, y))];
  const cells = [], E = new Map();
  for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) {
    const p = at(r, i), o = r % 2 ? 1 : 0;
    const nb = [at(r, i + 1), at(r + 1, i + o), at(r + 1, i - 1 + o), at(r, i - 1), at(r - 1, i - 1 + o), at(r - 1, i + o)];
    if (p[0] < x0 - c * 0.3 || p[0] > x1 + c * 0.3 || p[1] < y0 - c * 0.3 || p[1] > y1 + c * 0.3) continue;
    const poly = nb.map((n, k) => { const m = nb[(k + 1) % 6]; return cl([(p[0] + n[0] + m[0]) / 3, (p[1] + n[1] + m[1]) / 3]); });
    cells.push({ c: cl(p), poly });
    poly.forEach((a, k) => { const b = poly[(k + 1) % 6], key = [a, b].map(q => q.map(v => v.toFixed(3)).join(',')).sort().join('|'); if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-3) E.set(key, [a, b]); });
  }
  return { cells, edges: [...E.values()] };
}
function disease() {
  const g = new THREE.Group(), items = {}, rnd = rng(67);
  const M = { bg: flatMat(0xfbf1f3, 0.25), sep: flatMat(0xe58fa8, 0.18), sepE: flatMat(0xf2c4d2, 0.2), fibr: flatMat(0xd46f90, 0.18), nuc: std(0x4b2a7a, { emissive: 0.22 }), rbc: std(0xcf3a30, { emissive: 0.25 }),
    fluid: flatMat(0xf1b6c7, 0.22), exu: flatMat(0xeec7d8, 0.22), fibrin: std(0xd9558a, { emissive: 0.2 }), hyal: flatMat(0xf0588f, 0.28), mucus: flatMat(0xb7bfe6, 0.25), epi: flatMat(0xe79ab3, 0.18),
    gob: flatMat(0xeef0fb, 0.28), bmT: flatMat(0xf774a2, 0.25), mus: flatMat(0xcf5470, 0.18), car: flatMat(0xa7a3d8, 0.2), eos: std(0xff6a3c, { emissive: 0.35 }), gland: flatMat(0xe6dff2, 0.25), ser: flatMat(0xbd5a92, 0.18),
    squam: flatMat(0xf4cbd6, 0.22), myx: flatMat(0xcbd7ef, 0.22), sub: flatMat(0xf4dbe3, 0.2), spiral: std(0x3d3f9a, { emissive: 0.2 }), frame: basic(0x9aa3b2) };
  const PW = 2.8, PH = 1.85, COLS = [-1.55, 1.5], ROWS = [2.95, 0.98, -0.98, -2.95], z = i => 0.004 + 0.004 * i;
  const panel = (col, row) => { const cx = COLS[col], cy = ROWS[row]; return { cx, cy, x0: cx - PW / 2, x1: cx + PW / 2, y0: cy - PH / 2, y1: cy + PH / 2 }; };
  // bir panelin parçaları malzemeye göre toplanır, sonunda tek grupta birleşir
  const build = (key, P, caption, fill) => {
    const F = {}, Bl = {}, put = (k, m) => (F[k] ||= []).push(m), dot = (k, d) => (Bl[k] ||= []).push(d);
    put('bg', plate([[P.x0, P.y0], [P.x1, P.y0], [P.x1, P.y1], [P.x0, P.y1]], -0.12, 0, M.bg));
    fill(put, dot);
    const ms = [...Object.entries(F).map(([k, l]) => fuse(l, M[k])), ...Object.entries(Bl).map(([k, l]) => blobs(l, M[k], 8, 5))];
    const grp = new THREE.Group().add(...ms); g.add(key ? tag(grp, key) : block(grp));
    const fr = [[P.x0, P.y0], [P.x1, P.y0], [P.x1, P.y1], [P.x0, P.y1], [P.x0, P.y0]];
    g.add(thru(fuse(fr.slice(1).map((p, i) => rod(V(fr[i][0], fr[i][1], 0.03), V(p[0], p[1], 0.03), 0.018, M.frame, 4)), M.frame)));
    const t = textPlate(caption, 0.24, 0, P.y1 - 0.18, 0.06); t.position.x = P.x0 + 0.08 + t.geometry.parameters.width / 2; g.add(t);
  };
  const seg = (a, b, w, zz, mat) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, e = w * 0.8; return seg2([a[0] - ux * e, a[1] - uy * e], [b[0] + ux * e, b[1] + uy * e], w, zz, mat); };
  const septa = (P, put, dot, net, w, matKey = 'sep', keep = () => 1, opts = {}) => {
    for (const [a, b] of net.edges) {
      const k = keep(a, b); if (!k) continue;
      const bb = k === 1 ? b : [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
      put(matKey, seg(a, bb, w, z(1), M[matKey]));
      const mx = (a[0] + bb[0]) / 2, my = (a[1] + bb[1]) / 2; if (!inR(P, mx, my, 0.05)) continue;
      if (k === 1 && rnd() < (opts.rbc ?? 0.35)) dot('rbc', [mx, my, z(3), Math.min(w * 1.15, 0.036), 1.2, 1, 0.3]);
      if (rnd() < (opts.nuc ?? 0.25)) { const u = 0.3 + rnd() * 0.4; dot('nuc', [a[0] + (bb[0] - a[0]) * u, a[1] + (bb[1] - a[1]) * u, z(3), Math.min(w * 0.9, 0.026), 1.5, 0.8, 0.4, Math.atan2(b[1] - a[1], b[0] - a[0])]); }
    }
  };
  const inR = (P, x, y, m = 0) => x > P.x0 + m && x < P.x1 - m && y > P.y0 + m && y < P.y1 - m;
  // bronş kesiti (Asthma, Bronchitis): katmanlar dıştan içe; o: { mus: [r0, r1], bm, gob, glands, eos, metap, mucus }
  const bronchus = (put, dot, P, o) => {
    const { cx, cy } = P, wave = (r, a, k = 0) => r + k * Math.sin(9 * a);
    const circ = (r, k = 0, n = 72) => Array.from({ length: n }, (_, i) => { const a = i * TAU / n; return [cx + wave(r, a, k) * Math.cos(a), cy + wave(r, a, k) * Math.sin(a)]; });
    put('sub', face(circ(0.86), z(1), M.sub));
    for (const [a0, a1] of [[0.3, 1.6], [2.3, 3.6], [4.3, 5.6]]) put('car', face(sector(cx, cy, 0.74, 0.85, a0, a1, 12), z(2), M.car));
    put('mus', strip(circ(o.mus[1]), circ(o.mus[0]), z(2), M.mus, true));
    for (let a = 0.1; a < TAU; a += 0.32) dot('nuc', [cx + (o.mus[0] + o.mus[1]) / 2 * Math.cos(a), cy + (o.mus[0] + o.mus[1]) / 2 * Math.sin(a), z(4), 0.018, 3, 1, 0.5, a + Math.PI / 2]);
    const rb = 0.42, ri = 0.3, k = o.fold || 0;
    put('bmT', strip(circ(rb + o.bm, k), circ(rb, k), z(3), M.bmT, true));
    put('epi', strip(circ(rb, k), circ(ri, k), z(3), M.epi, true));
    for (let i = 0; i < 40; i++) { const a = i * TAU / 40, r = wave((rb + ri) / 2, a, k); if (i % 2 === 0) dot('nuc', [cx + (r + 0.03) * Math.cos(a), cy + (r + 0.03) * Math.sin(a), z(5), 0.022, 1, 1.6, 0.5, a + Math.PI / 2]); }
    for (let i = 0; i < o.gob; i++) { const a = i * TAU / o.gob + 0.1, r = wave(ri + 0.04, a, k); put('gob', face(ellipse(cx + r * Math.cos(a), cy + r * Math.sin(a), 0.045, 0.028, 10, a), z(4), M.gob)); }
    if (o.metap) put('squam', face(sector(cx, cy, ri - 0.01, rb + 0.01, o.metap[0], o.metap[1], 12), z(4), M.squam));
    if (o.mucus) put('mucus', face(o.mucus === 'plug' ? circ(ri - 0.01, k) : sector(cx, cy, 0.05, ri - 0.02, 3.7, 5.7, 10), z(2), M.mucus));
    for (let i = 0; i < (o.glands || 0); i++) { const a = rnd() * TAU, r = o.mus[1] + 0.06 + rnd() * (0.72 - o.mus[1] - 0.08); put(i % 4 ? 'gland' : 'ser', face(ellipse(cx + r * Math.cos(a), cy + r * Math.sin(a), 0.055, 0.05, 10), z(3), i % 4 ? M.gland : M.ser)); }
    for (let i = 0; i < (o.eos || 0); i++) { const a = rnd() * TAU, r = rb + 0.02 + rnd() * (o.mus[1] - rb + 0.06); dot('eos', [cx + r * Math.cos(a), cy + r * Math.sin(a), z(6), 0.03]); }
    for (let i = 0; i < (o.lym || 0); i++) { const a = rnd() * TAU, r = rb + o.bm + 0.02 + rnd() * 0.07; dot('nuc', [cx + r * Math.cos(a), cy + r * Math.sin(a), z(6), 0.022]); }
  };
  // 1. Normal (karşılaştırma, tıklanmaz)
  { const P = panel(0, 0), N = alvNet(rnd, P.x0, P.x1, P.y0, P.y1, 0.42);
    build(null, P, 'Normal', (put, dot) => septa(P, put, dot, N, 0.028)); }
  // 2. Emphysem: septumların çoğu kopmuş; serbest uçlu güdükler, büyük birleşik boşluklar
  { const P = panel(1, 0), N = alvNet(rnd, P.x0, P.x1, P.y0, P.y1, 0.42);
    build('emphysema', P, 'Emphysem', (put, dot) => septa(P, put, dot, N, 0.024, 'sep', (a, b) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (!inR(P, m[0], m[1], 0.06)) return 1; const r = rnd(); return r < 0.3 ? 1 : r < 0.55 ? 0.35 + rnd() * 0.2 : 0; }, { rbc: 0.12, nuc: 0.12 }));
    items.emphysema = { at: V(P.cx + 0.6, P.cy - 0.2, z(2)) }; }
  // 3. Fibrose (UIP): kalın kollajenli septumlar, bal peteği kistleri (kübik epitel, müsin), Fibroblastenfokus
  { const P = panel(0, 1), N = alvNet(rnd, P.x0, P.x1, P.y0, P.y1, 0.48), CY = [[P.cx - 0.75, P.cy - 0.25, 0.32], [P.cx + 0.05, P.cy + 0.3, 0.27], [P.cx + 0.85, P.cy - 0.3, 0.3]];
    build('fibrosis', P, 'Fibrose (UIP)', (put, dot) => {
      septa(P, put, dot, N, 0.085, 'fibr', (a, b) => (CY.some(([x, y, r]) => Math.hypot((a[0] + b[0]) / 2 - x, (a[1] + b[1]) / 2 - y) < r + 0.1) ? 0 : 1), { rbc: 0.1, nuc: 0.7 });
      for (const [x, y, r] of CY) { put('fibr', ring(x, y, r, r + 0.11, z(2), M.fibr, 32)); put('epi', ring(x, y, r - 0.05, r, z(3), M.epi, 32)); put('mucus', face(ellipse(x, y, r - 0.05, r - 0.05, 28), z(2), M.mucus)); for (let a = 0; a < TAU; a += 0.5) dot('nuc', [x + (r - 0.025) * Math.cos(a), y + (r - 0.025) * Math.sin(a), z(5), 0.018]); }
      put('myx', face(ellipse(P.cx + 0.55, P.cy + 0.45, 0.28, 0.15, 20, 0.3), z(4), M.myx)); for (let i = 0; i < 5; i++) dot('nuc', [P.cx + 0.4 + i * 0.07, P.cy + 0.38 + i * 0.04, z(5), 0.016, 3, 0.8, 0.5, 0.5]);
    });
    items.fibrosis = { at: V(P.cx + 0.85, P.cy - 0.3 + 0.36, z(3)) }; }
  // 4. Ödem: solda interstisyel (geniş soluk septumlar), sağda alveoler (alveoller sıvıyla dolu, hava kabarcıkları)
  { const P = panel(1, 1), N = alvNet(rnd, P.x0, P.x1, P.y0, P.y1, 0.45), XS = P.x0 + 0.95;
    build('edema', P, 'Ödem', (put, dot) => {
      septa(P, put, dot, N, 0.06, 'sepE', (a, b) => ((a[0] + b[0]) / 2 < XS ? 1 : 0), { rbc: 0.6, nuc: 0.2 });
      septa(P, put, dot, N, 0.032, 'sep', (a, b) => ((a[0] + b[0]) / 2 >= XS ? 1 : 0), { rbc: 0.6, nuc: 0.2 });
      for (const c of N.cells) if (c.c[0] > XS + 0.05 && inR(P, c.c[0], c.c[1], -0.05)) { put('fluid', face(grow(c.poly, -0.03), z(0), M.fluid)); if (rnd() < 0.3 && inR(P, c.c[0], c.c[1], 0.12)) put('bg', face(ellipse(c.c[0] + 0.04, c.c[1], 0.06, 0.06, 12), z(1) + 0.002, M.bg)); }
    });
    items.edema = { at: V(P.cx + 0.6, P.cy - 0.15, z(2)) }; }
  // 5. Lobärpneumonie: alveoller eksüdayla dolu (nötrofiller, fibrin); solda eritrositli (kırmızı hepatizasyon)
  { const P = panel(0, 2), N = alvNet(rnd, P.x0, P.x1, P.y0, P.y1, 0.45);
    build('pneumonia', P, 'Lobärpneumonie', (put, dot) => {
      septa(P, put, dot, N, 0.032, 'sep', () => 1, { rbc: 0.7, nuc: 0.25 });
      for (const c of N.cells) {
        if (!inR(P, c.c[0], c.c[1], 0.02)) continue;
        put('exu', face(grow(c.poly, -0.035), z(0), M.exu));
        const red = c.c[0] < P.x0 + 1.0;
        for (let k = 0; k < 7; k++) { const x = c.c[0] + (rnd() - 0.5) * 0.26, y = c.c[1] + (rnd() - 0.5) * 0.22; if (!inR(P, x, y, 0.04)) continue; if (red && k % 2) dot('rbc', [x, y, z(3), 0.032, 1, 1, 0.3]); else for (let q = 0; q < 3; q++) dot('nuc', [x + 0.022 * Math.cos(q * 2.1), y + 0.022 * Math.sin(q * 2.1), z(3), 0.016]); }
        if (rnd() < 0.6) put('fibrin', wire([[c.c[0] - 0.12, c.c[1] - 0.05], [c.c[0], c.c[1] + 0.04], [c.c[0] + 0.12, c.c[1] - 0.02]], 0.01, M.fibrin, 6, 4, z(4)));
      }
    });
    items.pneumonia = { at: V(P.cx + 0.6, P.cy + 0.1, z(2)) }; }
  // 6. IRDS: çökmüş küçük alveoller (kalın, sık septumlar), genişlemiş Ductus'larda hyaline Membranen
  { const P = panel(1, 2), N = alvNet(rnd, P.x0, P.x1, P.y0, P.y1, 0.27), DU = [[P.cx - 0.55, P.cy + 0.05, 0.36, 0.22, 0.3], [P.cx + 0.6, P.cy - 0.2, 0.34, 0.2, -0.4]];
    build('irds', P, 'IRDS', (put, dot) => {
      septa(P, put, dot, N, 0.055, 'sep', (a, b) => (DU.some(([x, y, rx, ry]) => (((a[0] + b[0]) / 2 - x) / (rx + 0.06)) ** 2 + (((a[1] + b[1]) / 2 - y) / (ry + 0.06)) ** 2 < 1) ? 0 : 1), { rbc: 0.3, nuc: 0.45 });
      for (const [x, y, rx, ry, rot] of DU) { const o = ellipse(x, y, rx, ry, 36, rot), i = ellipse(x, y, rx - 0.06, ry - 0.06, 36, rot); put('sep', strip(ellipse(x, y, rx + 0.05, ry + 0.05, 36, rot), o, z(1), M.sep, true)); put('hyal', strip(o, i, z(2), M.hyal, true)); }
    });
    items.irds = { at: V(P.cx + 0.6 + 0.3, P.cy - 0.2 + 0.05, z(3)) }; }
  // 7. Asthma bronchiale: bronş kesiti, çevrede normal alveoller
  { const P = panel(0, 3), N = alvNet(rnd, P.x0, P.x1, P.y0, P.y1, 0.42);
    build('asthma', P, 'Asthma', (put, dot) => {
      septa(P, put, dot, N, 0.028, 'sep', (a, b) => (Math.hypot((a[0] + b[0]) / 2 - P.cx, (a[1] + b[1]) / 2 - P.cy) < 0.92 ? 0 : 1));
      bronchus(put, dot, P, { mus: [0.5, 0.68], bm: 0.06, gob: 16, eos: 16, mucus: 'plug', fold: 0.035 });
      for (let i = 0; i < 4; i++) dot('eos', [P.cx + (rnd() - 0.5) * 0.3, P.cy + (rnd() - 0.5) * 0.3, z(6), 0.03]);
      put('spiral', wire(Array.from({ length: 12 }, (_, i) => [P.cx - 0.17 + i * 0.03, P.cy + 0.06 * Math.sin(i * 1.6)]), 0.012, M.spiral, 30, 4, z(5)));
    });
    items.asthma = { at: V(P.cx + 0.59, P.cy + 0.05, z(3)) }; }
  // 8. chronische Bronchitis: çoğalmış Submukoza bezleri, Becherzellen, Plattenepithelmetaplasie, lenfositler
  { const P = panel(1, 3), N = alvNet(rnd, P.x0, P.x1, P.y0, P.y1, 0.42);
    build('bronchitis', P, 'Chron. Bronchitis', (put, dot) => {
      septa(P, put, dot, N, 0.028, 'sep', (a, b) => (Math.hypot((a[0] + b[0]) / 2 - P.cx, (a[1] + b[1]) / 2 - P.cy) < 0.92 ? 0 : 1));
      bronchus(put, dot, P, { mus: [0.45, 0.5], bm: 0.015, gob: 12, glands: 34, metap: [3.4, 4.3], mucus: 'layer', lym: 18 });
    });
    items.bronchitis = { at: V(P.cx + 0.62, P.cy - 0.1, z(3)) }; }
  column(items, Object.keys(items), 3.4, -3.9, 3.9, 0.06);
  reserve(g, -2.95, 5.8, -3.9, 3.9);
  return { group: g, items, dir: V(0.12, 0.1, 1) };
}

// basamak anahtarı -> kurucu (sıra verideki sırayla aynı)
export const SCENES = {
  // 1. Lappen, Segmente, Bronchialbaum (ca. 25 cm)
  overview,
  // 2. Wandbau von Trachea und Bronchus (ca. 2 mm)
  airway,
  // 3. Bronchiolus und Azinus (ca. 1 mm)
  bronchiole,
  // 4. Alveole (ca. 250 µm)
  alveolus,
  // 5. Blut-Luft-Schranke (ca. 1 µm)
  barrier,
  // 6. Lungenerkrankungen im Vergleich (ca. 1 mm)
  disease,
};

// sahne etiketlerinin kısa adları (öğe anahtarı -> ad); olmayanlarda verideki ad (la, yoksa de) kullanılır; 30 karakteri
// aşan ad ilk ' (' yerinden kesilir. Dar ekranda (375 px) etiket sütunu sahneyi örtmesin diye adlar kısa tutulur (en çok
// ~27 karakter); tam ad paneldeki listede görünür.
export const LAB = {
  trachea: 'Trachea, Carina', main: 'Hauptbronchien', lobar: 'Lappen, Lappenbronchien', segment: 'Segmentbronchien', lobule: 'Lobulus', pleura: 'Pleura visc. / pariet.', publica: 'Vasa publica', privata: 'Vasa privata',
  respepi: 'Respiratorisches Epithel', goblet: 'Becherzellen', basal: 'Basalzellen', cilia: 'Kinozilien, Clearance', lamina: 'Lamina propria, BALT', glands: 'Seromuköse Drüsen', cartilage: 'Hyaliner Knorpel', smooth: 'Glatte Muskulatur',
  terminal: 'Bronchiolus terminalis', club: 'Club-Zellen', muscle: 'Glatte Muskulatur', resp: 'Bronchiolus respiratorius', duct: 'Ductus alveolaris', sac: 'Sacculus alveolaris', artery: 'Ast der A. pulmonalis', septum: 'Interlobuläres Septum', zones: 'Konduktive / resp. Zone',
  type1: 'Typ-I-Pneumozyt', type2: 'Typ-II-Pneumozyt', surfactant: 'Surfactant', macrophage: 'Alveolarmakrophage', capillary: 'Kapillarnetz', interstitium: 'Septuminterstitium', kohn: 'Kohn-Poren',
  film: 'Flüssigkeitsfilm', epi: 'Typ-I-Pneumozyt', bm: 'Basalmembran', endo: 'Kapillarendothel', ery: 'Erythrozyt', thin: 'Dünne / dicke Seite', diffusion: 'Diffusion (Fick)',
  emphysema: 'Lungenemphysem', asthma: 'Asthma bronchiale', bronchitis: 'Chron. Bronchitis / COPD', fibrosis: 'Lungenfibrose', pneumonia: 'Lobärpneumonie', edema: 'Lungenödem', irds: 'Atemnotsyndrom (IRDS)',
};
// sahnenin neyi çizdiğine dair kısa not (basamak anahtarı -> Türkçe metin): çizim verideki anlatımdan dar olduğunda
export const DRAWN = {
  overview: `Çizim iki akciğeri önden gösterir (hastanın sağ akciğeri ekranda solda). Bronş ağacı ve damarlar akciğerin önüne, akciğer saydammış gibi çizildi; gerçekte alt lob bronşları ve damarları daha arkadadır ve önden bakışta alt lob yalnız yan-alt köşede görünür. Segmentbronchien sağda 10, solda 8 dal olarak simgelendi (solda B1+2 ve B7+8 ortak). Damarlar atlas renk koduyla çizildi: A. pulmonalis mavi (O₂'den fakir kan), Vv. pulmonales ve sol atriyum kırmızı, Rr. bronchiales (Vasa privata) turuncu; Rr. bronchiales'in aortadan çıkışı çizilmedi. Pleuraspalt gerçekte kılcal bir aralıktır, görünsün diye genişletildi. Alttaki pencere, sol alt lobdaki küçük altıgenle işaretlenen subplevral Lobulus'un büyütülmüş kesitidir (Septen'de V. pulmonalis kırmızı, lenf damarı sarı).`,
  airway: `Blok bir bronş duvarıdır: düz kas Lamina propria ile bezler ve kıkırdak arasında kesintisiz bir tabakadır, kıkırdak plaklar hâlindedir. Trachea'da kıkırdak arkada açık at nalı biçimindedir ve düz kas yalnız arkada, kıkırdağın açık uçları arasındadır (M. trachealis); bunu sol üstteki enine kesit gösterir (beyaz dilim: bloğun alındığı ön duvar). Epitel, kirpikler ve mukus katmanları büyütülmüştür; bir kirpikli hücre gerçekte yaklaşık 200 kirpik taşır. Kirpikler dalga hâlinde vurur, Gel katmanındaki toz tanecikleri yutağa doğru (sağa) taşınır.`,
  bronchiole: `Hava yolu tek düzlemde boyuna kesit olarak çizildi; gerçekte dallar üç boyutludur ve bir Azinus'ta çok daha fazla Ductus ve Sacculus vardır. Alveoller küçük çanaklar olarak simgelendi; aralarını dolduran komşu alveoller çizilmedi. Damarlar atlas renk koduyla: A. pulmonalis dalı mavi, V. pulmonalis kırmızı, lenf damarı sarı (halkalar kapakçıklardır). Bölge çubuğu Weibel modelindeki kuşakları gösterir: 0-16 konduktive, 17-23 respiratorische Zone; kesikli çizgi Bronchiolus terminalis'in bittiği yerdir.`,
  alveolus: `Alveoller önden açılmış elips çanaklar olarak çizildi; gerçekte çok köşelidir ve komşularıyla septum paylaşır. Kılcal ağ belirgin olsun diye yüzeyde çizildi; gerçekte Typ-I-Pneumozyten'in ince sitoplazmasının altındadır. Surfactant filmi bütün alveolleri örter; burada yalnız sol alttaki alveolün alt yarısında gösterildi. Typ-II-Pneumozyten sayıca Typ-I'den fazladır ama yüzeyin yalnız küçük bir bölümünü örter; çizimde dört tanedir.`,
  barrier: `Katman kalınlıkları ölçeksizdir (ince yanda engelin tamamı yaklaşık 0,2-0,5 µm, eritrosit yaklaşık 7,5 µm). Surfactant hava-sıvı sınırında tek moleküllü bir tabakadır; çizimde sarı şerittir. Noktalar O₂ (turuncu) ve CO₂ (mavi) moleküllerini simgeler; CO₂ yaklaşık 20 kat daha iyi difüze olsa da çizimde iki gaz benzer hızla akar. Kısmi basınçlar ders kitabı değerleridir (alveolde PAO₂ ≈ 100, PACO₂ ≈ 40 mmHg; karışık venöz kanda PvO₂ ≈ 40, PvCO₂ ≈ 46 mmHg).`,
  disease: `Sekiz alan aynı büyütmede yan yana konmuştur; sol üstteki "Normal" alan karşılaştırma içindir (tıklanmaz). Her alan tipik bulguyu sadeleştirir: Ödem alanının sol kısmı interstisyel, sağ kısmı alveoler evredir; Pneumonie alanının sol kısmı kırmızı (eritrositli), sağ kısmı gri hepatizasyondur (gerçekte bir lob çoğunlukla aynı evrededir). Emphysem'de kopmuş septumların serbest uçları, Fibrose'da müsinli ve kübik epitelli bal peteği kistleri ile açık mavi Fibroblastenfokus, IRDS'te parlak pembe hyaline Membranen görülür. Asthma ve Bronchitis alanları bir bronşun enine kesitidir: astımda kalın Basalmembran (parlak pembe), kalın düz kas, eozinofiller (turuncu) ve içinde Curschmann sarmalı olan Schleimpfropf; bronşitte Submukoza'da çoğalmış bezler, Becherzellen, Plattenepithelmetaplasie (soluk dilim) ve lenfositler.`,
};
