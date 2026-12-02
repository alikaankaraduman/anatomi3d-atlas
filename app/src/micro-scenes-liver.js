// Karaciğerin "Mikro" (histoloji) görünümünün şematik 3B sahneleri (micro-mode.js -> micro-view.js; #m=micro:liver).
// Altı basamak, büyükten küçüğe (data/work/micro/SPEC-LIVER.md; tools/micro-keys.mjs; public/data/micro-liver.json):
//  1. overview (Leber: Aufbau, Gefäße und Gallenwege; ca. 15 cm): capsule, segments, portal, artery, hepvein, duct,
//     gallbladder, lobule
//  2. lobule (Leberläppchen; ca. 1,5 mm): central, portalfield, vint, aint, dint, plates, classic, portallob, acinus
//  3. sinusoid (Sinusoid und Disse-Raum; ca. 30 µm): endo, kupffer, ito, pit, disse, microvilli, hepatocyte, blood
//  4. hepatocyte (Hepatozyt; ca. 25 µm): nucleus, canaliculus, tight, sinusoidal, rer, ser, glycogen, mito
//  5. bile (Gallenwege und Gallenblase; ca. 2 mm): hering, cholangio, hepduct, gbmucosa, gbmuscle, rokitansky, cck, oddi
//  6. disease (Lebererkrankungen im Vergleich; ca. 1 mm): steatosis, steatohep, hepatitis, cirrhosis, cholestasis,
//     congestion, hcc
// Öğe anahtarları verideki sırayla aynıdır ve bütün basamaklarda tektir. `lobule` (1. basamağın öğesi) ve `hepatocyte`
// (3. basamağın öğesi) basamak anahtarlarıyla aynı yazılır: ayrı alanlardır, sahnede yalnız öğe olarak geçer. Kısa etiket
// adları için aşağıdaki LAB, çizim notları için DRAWN.
// Önizleme (geliştirme sunucusu, http://localhost:5173/): #m=micro:liver (ilk basamak), #m=micro:liver:lobule |
// :sinusoid | :hepatocyte | :bile | :disease | :overview; açık biçim #m=micro:liver:micro:<basamak> da geçerlidir (yalın
// adrese döner). Karaciğerin şimdilik ek sekmesi yok (Mikro | Test); ileride gelecek fizyoloji sekmesinin anahtarı `bili`
// olacak, hiçbir basamak ya da öğe anahtarıyla çakışmaz.
//
// Sahne sözleşmesi (heart-micro-scenes.js, micro-scenes-prostate.js, micro-scenes-kidney.js ve micro-scenes-lung.js ile
// aynı). SCENES = { <basamak anahtarı>: kurucu }, sıra verideki sırayla aynı; kurucu bağımsız çağrılır (her basamak ilk
// açılışta bir kez kurulur ve saklanır) ve { group, items, dir?, tick? } döner:
//  - group: sahnenin kökü (THREE.Group); yerel birim cm, sahne yaklaşık ±5 cm'lik bir kutuya sığar ve +z'den bakılacak
//    biçimde kurulur. micro-view.js sahneyi organın yerine koyar (öbür basamaklarda ve dar ekranda organ gizlidir, sahne
//    tek başına ortadadır), ilk basamakta geniş ekranda (>= 760 px) organın +x yanına; karaciğer büyük bir organ olduğu için
//    orada 2 kat büyütür (micro-mode.js ORGANS.liver.beside.scale; böbrek ve prostatta 1,35). Kadrajı sahnenin kutusundan
//    ve etiket sütunlarından hesaplar.
//  - items: { <öğe anahtarı>: { at: Vector3 (parçanın üstündeki nokta), lp?: Vector3 (etiketin yeri; verilirse at'e ince
//    çizgi çekilir), align?: 'start' | 'end' (etiketin sol / sağ kenarı lp'de: sütun) } }. Anahtarlar verideki öğe
//    anahtarlarıyla AYNIDIR (yukarıdaki liste) ve her öğenin bir kaydı olmalıdır: kaydı olmayan öğenin etiketi çıkmaz,
//    sınama (swtest/microcheck.mjs) bunu hata sayar. Noktalar grubun YEREL koordinatlarındadır.
//  - dir: ilk bakış yönü (sahneden kameraya; varsayılan (0.25, 0.22, 1)); tick(t): saniye cinsinden zamanla canlandırma
//    (verilirse görünüm her karede yeniden çizilir). Canlandırmalar: 2. basamakta kan (kırmızı) Periportalfeld'lerden
//    Zentralvene'ye, safra (yeşil) ters yönde; 3. basamakta portal (mor) ve arteriyel (kırmızı) eritrositler karışarak
//    Zentralvene'ye; 4. basamakta Golgi'den sinüzoidal zara plazma proteini kesecikleri (pembe) ve sinüzoidal zardan
//    Gallenkanälchen'e safra asitleri (yeşil); 5. basamakta safra akışı ve CCK. Hepsi hazır InstancedMesh'tir (tıklanmaz).
// Tıklama: parçalar tag(obj, anahtar) ile tıklanabilir olur (obj bir Mesh ya da Group; çocukları da sayılır); thru(obj)
// ile işaretlenen saydam kabuklar tıklamada atlanır. Anahtarsız parça tıklamayı durdurmaz (arkasındaki anahtarlı parça
// seçilir); arkasını örtmesi gereken bağlam parçaları block(obj) (= tag(obj, '_')) ile öğe olmayan bir anahtar alır (seçim
// yapmaz; 6. basamağın "Normal" karşılaştırma alanı böyledir). Her öğenin parçası, etiketlerin örtmediği bir iç
// noktasından gerçek fare tıklamasıyla seçilebilmelidir (1400x900 ve 375x812; microcheck.mjs her öğe için ekranı 8 / 4 px
// ızgarayla tarar ve dört komşusu da aynı parçaya düşen bir noktaya tıklar): çok ince parçalara (zar, Mikrovilli,
// çerçeve çizgisi) tıklanabilir bir şerit ya da zemin verildi. Kavram öğeleri (classic, portallob, acinus, cck, blood) de
// tıklanabilir bir parça taşır: altıgen / üçgen çerçeve şeridi, zon dolguları, ok ve rozet.
// Parıltı (seçili öğe): tag'li nesnenin Mesh'lerini çizer (micro-kit.js meshesOf); InstancedMesh parlamaz. Aynı malzemeli
// çok sayıda küçük parça tek Mesh'te birleştirilir (fuse / fans / discs); tıklama ve parıltı o zaman tek parça gibi çalışır.
// Çizimler şematiktir; renkler HE boyamasını andırır (sitoplazma pembe-eozinofil, çekirdek mor, bağ dokusu soluk pembe,
// eritrosit kırmızı, safra yeşil-sarı); 1. basamaktaki damarlar anatomi atlası renk koduyla (V. portae mor, A. hepatica
// kırmızı, Vv. hepaticae mavi, safra yolları yeşil). Ölçek gerçek değildir. Sahneler dar ekrana göre dik biçimlidir
// (yaklaşık 6 x 8 cm), etiketler sağda tek sütundadır: telefonda etiket sütununa yer kalır; 27 karakterden uzun etiket adı
// dar ekranda sahnenin üstüne taşar (LAB kısaltır). İlk basamak (overview) geniş ekranda saydam karaciğerin yanında durur
// (micro-mode.js ORGANS.liver: lens, lensR, beside); büyüteç halkası karaciğerin ön-alt yüzündedir (sol lobun ön yüzü, III.
// segment), sahnede aynı yerde altın renkli küçük altıgen vardır. Önden bakışta hastanın sağı ekranda soldadır: sağ lob
// ekranda solda, safra kesesi sağ lobun altında solda.
// Test API'si: window.__anatomi.micro.view (data, state, probe(x, y), spec(), slides). Sınama: node
// tools/_qawork/swtest/microcheck.mjs http://localhost:5173/ [375 812] liver (problems boş olmalı) ve microoverflow.mjs.
// Bir sahne dosyası düzenlenirken sınama çalıştırma: geliştirme sunucusu sayfayı yeniler ve sınama yarıda düşer.
import * as THREE from 'three';
import { std, basic, V, box, sphere, rod, capsule, tag, thru } from './micro-kit.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// ---------------------------------------------------------------------------------------------------------------
// ortak yardımcılar (akciğer, böbrek, prostat sahnelerindekilerin kopyası ve birkaç yenisi; dosyalar bağımsız kalsın)
// ---------------------------------------------------------------------------------------------------------------
const TAU = Math.PI * 2, RAD = Math.PI / 180;
// tohumlu rastgele sayı: sahne her açılışta aynı çizilir
function rng(seed) { let s = seed >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
// aynı malzemeli çok sayıda küçük parçayı tek Mesh'te birleştirir (çizim çağrısı azalır; tıklama ve parıltı tek parça gibi çalışır)
function fuse(meshes, mat) {
  meshes = meshes.filter(m => m && m.geometry);
  if (!meshes.length) return new THREE.Group();
  const gs = meshes.map(m => {
    m.updateMatrix();
    const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    geo.applyMatrix4(m.matrix); m.geometry.dispose();
    for (const k of Object.keys(geo.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') geo.deleteAttribute(k);
    if (!geo.attributes.uv) geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
    if (!geo.attributes.normal) geo.computeVertexNormals();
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
// düz yüzlerden (+z'ye bakan) tek Mesh: konum dizisinden
function flatGeo(pos, mat) {
  const k = pos.length / 3, nor = new Float32Array(k * 3);
  for (let i = 0; i < k; i++) nor[i * 3 + 2] = 1;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(k * 2), 2));
  return new THREE.Mesh(geo, mat);
}
// çok sayıda yıldız biçimli (ağırlık merkezinden görülen) çokgen, tek Mesh: [[noktalar, z], ...]
function fans(polys, mat) {
  const pos = [];
  for (const [pts, z] of polys) {
    const n = pts.length; if (n < 3) continue;
    let cx = 0, cy = 0, ar = 0;
    for (const p of pts) { cx += p[0]; cy += p[1]; }
    cx /= n; cy /= n;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; }
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      if (ar >= 0) pos.push(cx, cy, z, a[0], a[1], z, b[0], b[1], z); else pos.push(cx, cy, z, b[0], b[1], z, a[0], a[1], z);
    }
  }
  return pos.length ? flatGeo(pos, mat) : new THREE.Group();
}
// düz elipsler (HE alanlarındaki çekirdek, eritrosit, damla): [x, y, z, rx, ry = rx, dönüş]
const discs = (list, mat, n = 10) => fans(list.map(([x, y, z, rx, ry = rx, rot = 0]) => [ellipse(x, y, rx, ry, n, rot), z]), mat);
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
// çokgenin yalnız ön yüzü, z hizasında (iç bükey çokgenler ve delikler için)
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
  return flatGeo(pos, mat);
}
// halka (iki eşmerkezli elips arası), z hizasında
const ring = (cx, cy, r0, r1, z, mat, n = 40, e = 1, rot = 0) => strip(ellipse(cx, cy, r1, r1 * e, n, rot), ellipse(cx, cy, r0, r0 * e, n, rot), z, mat, true);
// halka dilimi çokgeni (merkez cx, cy; yarıçap r0 .. r1; açı a0 .. a1)
const sector = (cx, cy, r0, r1, a0, a1, n = 6) => { const o = [], i = []; for (let k = 0; k <= n; k++) { const a = a0 + (a1 - a0) * k / n; o.push([cx + r1 * Math.cos(a), cy + r1 * Math.sin(a)]); i.push([cx + r0 * Math.cos(a), cy + r0 * Math.sin(a)]); } return [...o, ...i.reverse()]; };
const norm2 = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
const areaOf = pts => { let a = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
// kapalı çokgeni w kadar dışa (w < 0: içe) öteler (sık noktalı, yumuşak çizgiler için)
function grow(pts, w) {
  const n = pts.length, s = areaOf(pts) > 0 ? 1 : -1;
  return pts.map((p, i) => {
    const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return [p[0] + s * dy / l * w, p[1] - s * dx / l * w];
  });
}
// köşeli çokgeni w kadar dışa öteler (köşelerde gönye: altıgen, üçgen, eşkenar dörtgen çerçeveleri)
function miter(pts, w) {
  const n = pts.length, s = areaOf(pts) > 0 ? 1 : -1;
  return pts.map((p, i) => {
    const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], e1 = norm2(p[0] - a[0], p[1] - a[1]), e2 = norm2(b[0] - p[0], b[1] - p[1]);
    const n1 = [e1[1] * s, -e1[0] * s], n2 = [e2[1] * s, -e2[0] * s], m = norm2(n1[0] + n2[0], n1[1] + n2[1]);
    const k = w / Math.max(0.25, m[0] * n1[0] + m[1] * n1[1]);
    return [p[0] + m[0] * k, p[1] + m[1] * k];
  });
}
// çokgenin w genişliğinde kapalı çerçeve şeridi (çizgi çokgenin ortasından geçer)
const frameStrip = (pts, w, z, mat) => strip(miter(pts, w / 2), miter(pts, -w / 2), z, mat, true);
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
// kapalı çokgenin p noktasına en yakın köşesinin sırası; i0'dan i1'e (dahil) ileri doğru köşeler
const nearest = (poly, p) => poly.reduce((best, q, i) => (Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(poly[best][0] - p[0], poly[best][1] - p[1]) ? i : best), 0);
function arc(poly, i0, i1) { const out = []; for (let i = i0; ; i = (i + 1) % poly.length) { out.push(poly[i]); if (i === i1) break; } return out; }
// çokgeni yarım düzleme kırpar: a·x + b·y + c >= 0 kalır (Sutherland-Hodgman)
function clipLin(poly, a, b, c) {
  const out = [], n = poly.length;
  for (let i = 0; i < n; i++) {
    const p = poly[i], q = poly[(i + 1) % n], fp = a * p[0] + b * p[1] + c, fq = a * q[0] + b * q[1] + c;
    if (fp >= 0) out.push(p);
    if ((fp >= 0) !== (fq >= 0)) { const t = fp / (fp - fq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
  }
  return out;
}
const clipRect = (poly, x0, x1, y0, y1) => clipLin(clipLin(clipLin(clipLin(poly, 1, 0, -x0), -1, 0, x1), 0, 1, -y0), 0, -1, y1);
// T'den E'ye giden doğrunun bir yanı: pos = true → (E - T) × (P - T) >= 0 yanı (aşağı inen doğruda ekranda sağ)
function clipSide(poly, T, E, pos) { const dx = E[0] - T[0], dy = E[1] - T[1], s = pos ? 1 : -1; return clipLin(poly, -dy * s, dx * s, (dy * T[0] - dx * T[1]) * s); }
// çokgenin alan ağırlık merkezi
function centroid(p) { let a = 0, cx = 0, cy = 0; for (let i = 0; i < p.length; i++) { const [x0, y0] = p[i], [x1, y1] = p[(i + 1) % p.length], f = x0 * y1 - x1 * y0; a += f; cx += (x0 + x1) * f; cy += (y0 + y1) * f; } return a ? [cx / (3 * a), cy / (3 * a)] : p[0]; }
// sivri tepeli (köşeleri 30°, 90°, ...) ve düz tepeli (köşeleri 0°, 60°, ...) altıgen
const hexP = (c, r) => Array.from({ length: 6 }, (_, k) => { const a = (30 + 60 * k) * RAD; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; });
const hexF = (c, r) => Array.from({ length: 6 }, (_, k) => { const a = 60 * k * RAD; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; });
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
// çokgenin arkasında, kenarından başlayıp geriye doğru kapanan kubbe (organın arka yüzü): z0'dan z0 - depth'e
function dome(pts, z0, depth, mat, rings = 7) {
  const n = pts.length, [cx, cy] = centroid(pts), pos = [], idx = [];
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
// parametrik yüzey (fn(u, v) → Vector3; u, v 0..1): kalkık kapsül parçası
function sheet(fn, nu, nv, mat) {
  const pos = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = fn(i / nu, j / nv); pos.push(p.x, p.y, p.z); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, b, d, a, d, c); }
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
// sol kenarı x'te duran yazı
function textLeft(text, h, x, y, z = 0, color = '#eef2f7') { const t = textPlate(text, h, 0, y, z, color); t.position.x = x + t.geometry.parameters.width / 2; return t; }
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
const part = (parent, key, ...ms) => { const p = new THREE.Group(); p.add(...ms.filter(Boolean)); parent.add(tag(p, key)); return p; };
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
// iki nokta arasında düz şerit, yarı genişlik w
const seg2 = (a, b, w, z, mat) => face(band([a, b], w), z, mat);
// akış noktaları: tıklanmayan, parlamayan hazır InstancedMesh (renkler setColorAt ile verilebilir)
function flow(g, n, r, color, flat = 1) {
  const geo = new THREE.SphereGeometry(r, 10, 6); if (flat !== 1) geo.scale(1, 1, flat);
  const m = new THREE.InstancedMesh(geo, basic(color), n);
  m.frustumCulled = false; g.add(thru(m));
  return m;
}
const _o = new THREE.Object3D();
// InstancedMesh'in i. örneğini konuma koy (s = 0: gizle)
function setAt(m, i, x, y, z, s = 1, rz = 0) { _o.position.set(x, y, z); _o.rotation.set(0, 0, rz); _o.scale.setScalar(s || 1e-4); _o.updateMatrix(); m.setMatrixAt(i, _o.matrix); }
// yol üzerinde u (0..1) oranındaki nokta
const at01 = (c, u, L = lengthOf(c)) => along(c, Math.min(Math.max(u, 0), 1) * L);

// ---------------------------------------------------------------------------------------------------------------
// 1. basamak: Leber: Aufbau, Gefäße und Gallenwege. Karaciğer önden (hastanın sağı ekranda solda): ön yüzü Couinaud'nun
// segmentlerine bölünmüş (sağ, orta ve sol V. hepatica düzlemleri V. cava inferior'a doğru açılan yelpaze; yatay portal
// düzlem üst ve alt segmentleri ayırır; I. segment arkada, V. cava'nın önünde küçük alan olarak), kenarında Glisson-Kapsel
// (sol lobun sağ üst köşesinde kaldırılmış bir kapsül parçası ve altında lobül deseni). Karaciğer saydammış gibi önde:
// Porta hepatis'e giren V. portae (mor), A. hepatica propria (kırmızı) ve çıkan Ductus hepaticus communis (yeşil) ile
// segment dalları; segment sınırlarında üç V. hepatica (mavi) V. cava inferior'a; sağ lobun altında Gallenblase, Ductus
// cysticus ve Ductus choledochus. Altta büyütülmüş pencere: Leberläppchen'ler (solda insan: lobül sınırı yalnız
// Periportalfeld'lerden tahmin edilir; sağda domuz: belirgin interlobuläre Septen). Pencere, III. segmentteki altın
// altıgenden büyütülmüştür.
// ---------------------------------------------------------------------------------------------------------------
function overview() {
  const g = new THREE.Group(), items = {}, rnd = rng(5);
  const zP = 0.2, zA = 0.36, zD = 0.28, zH = 0.12;
  const M = {
    body: std(0x8e463b, { emissive: 0.14, side: THREE.DoubleSide }), cap: flatMat(0xf3e6dd, 0.24), flap: std(0xf6ece5, { emissive: 0.26, side: THREE.DoubleSide }),
    raw: flatMat(0xb85e50, 0.16), rawL: flatMat(0xe9b0a6, 0.22),
    pv: std(0x8a5ad6, { emissive: 0.32 }), art: std(0xe2343e, { emissive: 0.32 }), hv: std(0x3b7be8, { emissive: 0.32 }), ivc: std(0x2c5fc0, { emissive: 0.28 }), duct: std(0x34b854, { emissive: 0.34 }),
    gb: std(0x86b052, { emissive: 0.26 }), dash: basic(0xf8e9dc), gold: basic(0xffd479),
    tis: std(0xd98a90, { emissive: 0.18 }), sin: flatMat(0xf4c9cd, 0.2), cvL: flatMat(0xfbf1f4, 0.26), cvW: flatMat(0x7f8fd6, 0.24), pf: flatMat(0xf6e6ec, 0.24), sep: flatMat(0xfdf6f7, 0.32),
    pvD: flatMat(0x8a5ad6, 0.3), artD: flatMat(0xe2343e, 0.3), ductD: flatMat(0x34b854, 0.3),
  };
  const SEGC = { II: 0xc9826a, III: 0xa9604e, IVa: 0xb36c56, IVb: 0xd38e72, V: 0xae6650, VI: 0xcc836a, VII: 0xa45c4b, VIII: 0xd49377, I: 0xe3b493 };
  // karaciğerin ön görünüşü: sağ lob ekranda solda, sol lob sağda incelir; alt kenarda Incisura lig. teretis
  const LIV = loop([[-2.95, 1.0], [-2.88, 2.1], [-2.5, 2.9], [-1.8, 3.38], [-0.95, 3.58], [0.0, 3.56], [0.9, 3.44], [1.7, 3.18], [2.4, 2.78], [2.88, 2.3], [2.93, 2.04],
    [2.55, 1.88], [1.9, 1.62], [1.2, 1.32], [0.62, 1.04], [0.46, 0.78], [0.3, 0.86], [-0.25, 0.62], [-0.75, 0.33], [-1.25, 0.1], [-1.75, -0.1], [-2.25, -0.26], [-2.65, -0.28], [-2.9, 0.1]], 180);
  const snap = p => LIV[nearest(LIV, p)];
  const T = snap([-0.35, 3.6]), ER = snap([-2.95, 0.42]), EM = snap([-1.05, 0.12]), EF = snap([0.46, 0.78]);
  // Couinaud: üç V. hepatica düzlemi (T'den yelpaze) ve iki portal düzlem
  const up1 = p => clipLin(p, -0.12, 1, -1.45), lo1 = p => clipLin(p, 0.12, -1, 1.45), up2 = p => clipLin(p, 0.2075, 1, -2.66225), lo2 = p => clipLin(p, -0.2075, -1, 2.66225);
  const post = clipSide(LIV, T, ER, false), ant = clipSide(clipSide(LIV, T, ER, true), T, EM, false), IV = clipSide(clipSide(LIV, T, EM, true), T, EF, false), lat = clipSide(LIV, T, EF, true);
  const SEG = { II: up2(lat), III: lo2(lat), IVa: up1(IV), IVb: lo1(IV), V: lo1(ant), VI: lo1(post), VII: up1(post), VIII: up1(ant) };
  { const fs = [], dash = [];
    for (const [k, poly] of Object.entries(SEG)) if (poly.length > 2) fs.push(face(poly, 0.006, flatMat(SEGC[k], 0.16)));
    fs.push(face(ellipse(-0.31, 2.42, 0.2, 0.3, 28), 0.01, flatMat(SEGC.I, 0.18)));
    const dashLine = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(L / 0.15); for (let i = 0; i < n; i++) { const u0 = i / n, u1 = u0 + 0.55 / n, p = [a[0] + (b[0] - a[0]) * u0, a[1] + (b[1] - a[1]) * u0], q = [a[0] + (b[0] - a[0]) * u1, a[1] + (b[1] - a[1]) * u1]; if (inside(LIV, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2)) dash.push(rod(V(p[0], p[1], 0.03), V(q[0], q[1], 0.03), 0.016, M.dash, 4)); } };
    dashLine(T, ER); dashLine(T, EM); dashLine(T, EF); dashLine([-3.0, 1.45 - 0.36], [0.22, 1.45 + 0.0264]); dashLine([-0.05, 2.6723], [3.0, 2.0398]);
    part(g, 'segments', ...fs, fuse(dash, M.dash));
    const OFF = { II: [0.35, 0.05], III: [0.15, -0.12], IVa: [0.0, -0.25], IVb: [-0.12, 0.0], V: [0.2, -0.15], VI: [0.12, 0.08], VII: [0.05, 0.2], VIII: [0.1, 0.1] };
    for (const [k, poly] of Object.entries(SEG)) { const c = centroid(poly), o = OFF[k] || [0, 0]; g.add(textPlate(k, 0.24, c[0] + o[0], c[1] + o[1], 0.46, '#fff4ea')); }
    g.add(textPlate('I', 0.2, -0.31, 2.36, 0.46, '#fff4ea')); }
  // Glisson-Kapsel: kenar şeridi, organın yan yüzleri ve sol lobun köşesinde kaldırılmış kapsül parçası
  { const A1 = [1.55, 2.76], A2 = [2.38, 2.28], i1 = nearest(LIV, [1.5, 3.24]), i2 = nearest(LIV, [2.82, 2.42]);
    const rim = arc(LIV, i1, i2), expo = [A1, A2, ...[...rim].reverse()];
    const hx = [];
    for (let y = 2.3; y < 3.4; y += 0.15) for (let x = 1.45 + ((Math.round((y - 2.3) / 0.15) % 2) ? 0.085 : 0); x < 3.0; x += 0.17) if (inside(expo, x, y) && inside(expo, x + 0.08, y) && inside(expo, x - 0.08, y) && inside(expo, x, y + 0.08) && inside(expo, x, y - 0.08)) hx.push(frameStrip(hexF([x, y], 0.075), 0.014, 0.016, M.rawL));
    const NR = rim.length - 1, a = 3.3;
    const hinge = u => { const f = u * NR, i = Math.min(NR - 1, Math.floor(f)), k = f - i; return [rim[i][0] + (rim[i + 1][0] - rim[i][0]) * k, rim[i][1] + (rim[i + 1][1] - rim[i][1]) * k]; };
    const fp = (u, s) => { const H = hinge(u), F = [A1[0] + (A2[0] - A1[0]) * u, A1[1] + (A2[1] - A1[1]) * u], dx = F[0] - H[0], dy = F[1] - H[1], l = Math.hypot(dx, dy);
      const w = Math.sin(a * s) / a, h = (1 - Math.cos(a * s)) / a; return V(H[0] + dx * w, H[1] + dy * w, 0.016 + l * h); };
    part(g, 'capsule', dome(LIV, 0, 0.9, M.body), strip(grow(LIV, 0.07), LIV, 0.012, M.cap, true), sheet(fp, 14, 10, M.flap));
    g.add(face(expo, 0.012, M.raw), fuse(hx, M.rawL));
    items.capsule = { at: fp(0.5, 0.62) }; }
  // damarlar ve safra yolları (karaciğer saydammış gibi önde)
  const P3 = (pts, z, d = [0, 0]) => pts.map(p => V(p[0] + d[0], p[1] + d[1], z));
  const PB = [0.02, 1.12];
  // [yol, başta yarıçap, sonda yarıçap]; V. portae dalları, A. hepatica ve safra yolları bunlara eşlik eder
  const BR = [
    [[PB, [-0.5, 1.2], [-1.05, 1.28]], 0.12, 0.1],
    [[[-1.05, 1.28], [-1.15, 1.75], [-1.0, 2.35]], 0.075, 0.04],
    [[[-1.15, 1.22], [-1.5, 0.85], [-1.75, 0.5]], 0.065, 0.035],
    [[[-1.05, 1.28], [-1.7, 1.3], [-2.4, 1.38]], 0.085, 0.065],
    [[[-2.4, 1.38], [-2.55, 1.9], [-2.45, 2.35]], 0.06, 0.035],
    [[[-2.4, 1.38], [-2.62, 1.0], [-2.72, 0.66]], 0.055, 0.032],
    [[PB, [0.25, 1.35], [0.4, 1.8], [0.42, 2.15]], 0.1, 0.08],
    [[[0.42, 2.15], [1.0, 2.5], [1.55, 2.68]], 0.065, 0.035],
    [[[0.4, 1.8], [0.85, 1.78], [1.3, 1.65]], 0.055, 0.032],
    [[[0.38, 2.0], [0.0, 2.25], [-0.25, 2.45]], 0.055, 0.03],
    [[[0.2, 1.3], [-0.25, 1.05], [-0.45, 0.85]], 0.05, 0.03],
  ];
  part(g, 'portal', fuse([taper(P3([[0.2, -1.08], [0.14, 0.0], PB], zP), 0.15, 0.13, M.pv, 20, 12), sphere(0.13, M.pv, PB[0], PB[1], zP), ...BR.map(([p, r0, r1]) => taper(P3(p, zP), r0, r1, M.pv, 20, 10))], M.pv));
  part(g, 'artery', fuse([taper(P3([[0.55, -1.08], [0.42, 0.0], [0.08, 1.19]], zA), 0.06, 0.05, M.art, 20, 8), ...BR.map(([p, r0, r1]) => taper(P3(p, zA, [0.06, 0.07]), r0 * 0.42, r1 * 0.45, M.art, 20, 6))], M.art));
  // safra yolları: kanallar dallara eşlik eder; Ductus hepaticus communis, cysticus, choledochus
  const J = [-0.2, 0.38], GBN = [-0.74, 0.62];
  part(g, 'duct', fuse([...BR.map(([p, r0, r1]) => taper(P3(p, zD, [-0.07, -0.07]), r0 * 0.5, r1 * 0.5, M.duct, 20, 6)),
    taper(P3([[-0.05, 1.05], [-0.15, 0.7], J], zD), 0.07, 0.075, M.duct, 12, 8), taper(P3([J, [-0.15, -0.3], [-0.1, -1.08]], zD), 0.075, 0.08, M.duct, 16, 8),
    taper(P3([GBN, [-0.55, 0.47], [-0.42, 0.55], [-0.3, 0.43], J], zD), 0.05, 0.05, M.duct, 20, 6), sphere(0.075, M.duct, J[0], J[1], zD)], M.duct));
  part(g, 'gallbladder', taper([V(-1.2, -0.4, 0.32), V(-1.08, 0.05, 0.32), V(-0.9, 0.42, 0.3), V(GBN[0], GBN[1], 0.28)], 0.34, 0.11, M.gb, 24, 18), sphere(0.34, M.gb, -1.2, -0.4, 0.32), sphere(0.11, M.gb, GBN[0], GBN[1], 0.28));
  // Vv. hepaticae: segment sınırlarında, V. cava inferior'a
  { const lp = (E, u) => [T[0] + (E[0] - T[0]) * u, T[1] + (E[1] - T[1]) * u], CF = [-0.35, 3.25], hv = [];
    for (const [E, u0] of [[ER, 0.84], [EM, 0.82], [EF, 0.8]]) {
      hv.push(taper(P3([lp(E, u0), lp(E, 0.55), lp(E, 0.24), CF], zH), 0.045, 0.11, M.hv, 24, 10));
      for (const [u, s] of [[0.62, 1], [0.42, -1]]) { const p = lp(E, u), d = norm2(E[0] - T[0], E[1] - T[1]); hv.push(taper(P3([[p[0] + s * d[1] * 0.42 + d[0] * 0.2, p[1] - s * d[0] * 0.42 + d[1] * 0.2], p], zH), 0.02, 0.04, M.hv, 6, 6)); }
    }
    part(g, 'hepvein', fuse([...hv, rod(V(CF[0], 2.95, zH - 0.04), V(CF[0], 3.96, zH - 0.04), 0.19, M.ivc, 16)], M.hv));
    g.add(textPlate('V. cava inf.', 0.17, 0.55, 3.82, 0.46, '#cfe0ff'));
    const h = lp(EF, 0.6); items.hepvein = { at: V(h[0], h[1], zH + 0.07) }; }
  // büyütülmüş pencere: Leberläppchen (solda insan, sağda domuz)
  const X0 = -2.95, X1 = 2.95, YT = -1.45, YB = -3.9, RL = 0.5, RIL = RL * Math.sqrt(3) / 2, MK = [1.85, 1.93];
  { const cs = [];
    for (let i = -7; i <= 7; i++) for (let j = -4; j <= 4; j++) { const c = [i * 1.5 * RL, -2.68 + j * Math.sqrt(3) * RL + (Math.abs(i) % 2 ? RIL : 0)]; if (c[0] > X0 - RL && c[0] < X1 + RL && c[1] > YB - RL && c[1] < YT + RL) cs.push(c); }
    const inW = (x, y, m = 0) => x > X0 + m && x < X1 - m && y > YB + m && y < YT - m;
    const sin = [], cvW = [], cvL = [], sep = [], pfB = [], pv = [], ar = [], du = [], corners = new Map();
    const bdF = th => { let t = ((th - 30 * RAD) % (60 * RAD) + 60 * RAD) % (60 * RAD); if (t > 30 * RAD) t -= 60 * RAD; return RIL / Math.cos(t); };
    for (const c of cs) {
      for (let k = 0; k < 14; k++) { const th = k * TAU / 14 + 0.2, u = [Math.cos(th), Math.sin(th)], d = bdF(th) * 0.9; const q = clipRect(band([[c[0] + u[0] * 0.1, c[1] + u[1] * 0.1], [c[0] + u[0] * d, c[1] + u[1] * d]], 0.013), X0, X1, YB, YT); if (q.length > 2) sin.push([q, 0.006]); }
      if (inW(c[0], c[1], 0.1)) { cvW.push([ellipse(c[0], c[1], 0.085, 0.085, 16), 0.01]); cvL.push([ellipse(c[0], c[1], 0.062, 0.062, 16), 0.013]); }
      const H = hexF(c, RL);
      if (c[0] > 0.1) H.forEach((p, k) => { const q = clipRect(band([p, H[(k + 1) % 6]], 0.022), X0, X1, YB, YT); if (q.length > 2) sep.push([q, 0.016]); });
      H.forEach((p, k) => { const key = p.map(v => v.toFixed(2)).join(','); if (!corners.has(key)) corners.set(key, { p, al: k * 60 * RAD }); });
    }
    for (const { p, al } of corners.values()) if (inW(p[0], p[1], 0.06)) {
      const dir = a => [Math.cos(a), Math.sin(a)], v = [al, al + TAU / 3, al - TAU / 3].map(dir), m = [al + TAU / 6, al + Math.PI, al - TAU / 6].map(dir), r = 0.14;
      pfB.push([loop([v[0], m[0], v[1], m[1], v[2], m[2]].map((d, i) => [p[0] + d[0] * r * (i % 2 ? 0.42 : 1), p[1] + d[1] * r * (i % 2 ? 0.42 : 1)]), 18), 0.02]);
      pv.push([p[0], p[1], 0.024, 0.03]); ar.push([p[0] + v[1][0] * 0.06, p[1] + v[1][1] * 0.06, 0.024, 0.017]); du.push([p[0] + v[2][0] * 0.06, p[1] + v[2][1] * 0.06, 0.024, 0.02]);
    }
    const W = [[X0, YB], [X1, YB], [X1, YT], [X0, YT]];
    part(g, 'lobule', plate(W, -0.2, 0, M.tis), fans(sin, M.sin), fans(sep, M.sep), fans(pfB, M.pf), discs(pv, M.pvD), discs(ar, M.artD), discs(du, M.ductD), fans(cvW, M.cvW), fans(cvL, M.cvL),
      frameStrip(hexF(MK, 0.2), 0.045, 0.05, M.gold));
    const fr = [...W, W[0]];
    g.add(thru(fuse([...fr.slice(1).map((p, i) => rod(V(fr[i][0], fr[i][1], 0.05), V(p[0], p[1], 0.05), 0.025, M.gold, 4)), rod(V(MK[0] - 0.12, MK[1] - 0.18, 0.05), V(0.9, YT, 0.05), 0.012, M.gold, 4), rod(V(MK[0] + 0.12, MK[1] - 0.18, 0.05), V(X1, YT, 0.05), 0.012, M.gold, 4)], M.gold)));
    g.add(textPlate('Mensch', 0.2, -2.35, YT - 0.2, 0.06), textPlate('Schwein', 0.2, 2.3, YT - 0.2, 0.06));
    items.lobule = { at: V(1.45, -2.95, 0.02) }; }
  g.add(textPlate('rechts', 0.26, -2.35, 3.72, 0.1), textPlate('links', 0.26, 2.35, 3.55, 0.1));
  items.segments = { at: V(1.2, 2.08, 0.01) };
  items.portal = { at: V(0.15, -0.6, zP + 0.14) };
  items.artery = { at: V(0.48, -0.75, zA + 0.06) };
  items.duct = { at: V(-0.13, -0.45, zD + 0.08) };
  items.gallbladder = { at: V(-1.2, -0.4, 0.66) };
  column(items, Object.keys(items), 3.65, -3.9, 3.9, 0.4);
  reserve(g, -3.25, 6.1, -3.95, 3.98);
  return { group: g, items, dir: V(0.2, 0.16, 1) };
}

// ---------------------------------------------------------------------------------------------------------------
// 2. basamak: Leberläppchen, Portalläppchen und Azinus. Karaciğer parankiminin enine kesiti (HE gibi): ortada bütün bir
// klasik lobül, çevresinde komşuları. Her lobülde ortada V. centralis, ona doğru ışınsal Leberzellbalken (hücreler, mor
// çekirdekler) ve aralarında sinüzoidler (eritrositler); köşelerde üç kollu Periportalfeld'ler (bağ dokusu; mor V.
// interlobularis, kırmızı A. interlobularis, yeşil lümenli Ductus interlobularis). Alttaki Periportalfeld büyütülmüştür
// (lenf damarı ve fibroblastlarla). Üstte üç model: altın altıgen = klasik lobül, yeşil üçgen = Portalläppchen (köşeleri
// üç Zentralvene, ortada büyük Periportalfeld), sağ üstte Rappaport'un Azinus'u (iki Periportalfeld arasındaki terminal
// dallar ekseninde Zone 1 kırmızı, Zone 2 turuncu, iki Zentralvene ucunda Zone 3 mavi). Canlandırma: ortadaki lobülde kan
// (kırmızı noktalar) kenardan Zentralvene'ye, safra (yeşil noktalar) merkezden Periportalfeld'lere akar.
// ---------------------------------------------------------------------------------------------------------------
function lobule() {
  const g = new THREE.Group(), items = {}, rnd = rng(17);
  const X0 = -3.0, X1 = 2.95, Y0 = -3.9, Y1 = 3.9, R = 2.1, RI = R * Math.sqrt(3) / 2, C0 = [-0.3, 0.5], zO = 0.07;
  const M = {
    bg: std(0xf5d6da, { emissive: 0.2 }), cell: flatMat(0xe48fa8, 0.18), nuc: flatMat(0x55307f, 0.2), rbc: flatMat(0xd23c34, 0.24),
    cvW: flatMat(0xb57ea6, 0.22), cvL: flatMat(0xfcf1f3, 0.26), pf: flatMat(0xf7e5ec, 0.24), fibN: flatMat(0x6a3f8e, 0.2), fib: flatMat(0xebc3d2, 0.2),
    vW: flatMat(0x8a5ad6, 0.3), vL: flatMat(0xfbe9ef, 0.26), aW: flatMat(0xd7424e, 0.26), aL: flatMat(0xfbe9ef, 0.26), dE: flatMat(0xb59ad9, 0.22), dL: flatMat(0xdbe67e, 0.32), dN: flatMat(0x3e2470, 0.2),
    lym: flatMat(0xf8f6dc, 0.3), lymW: flatMat(0xd9c7da, 0.24),
    hex: basic(0xffd479), tri: basic(0x5ee07e), dia: basic(0xff8a50),
    z1: std(0xff4d3d, { emissive: 0.5, opacity: 0.5, side: THREE.DoubleSide }), z2: std(0xffb13d, { emissive: 0.5, opacity: 0.48, side: THREE.DoubleSide }), z3: std(0x5a6cff, { emissive: 0.5, opacity: 0.5, side: THREE.DoubleSide }),
    term: std(0x8a5ad6, { emissive: 0.35 }), termA: std(0xe2343e, { emissive: 0.35 }),
  };
  const A1 = [Math.sqrt(3) * R, 0], A2 = [Math.sqrt(3) / 2 * R, 1.5 * R];
  const lobs = [];
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const c = [C0[0] + i * A1[0] + j * A2[0], C0[1] + j * A2[1]]; if (c[0] > X0 - R && c[0] < X1 + R && c[1] > Y0 - R && c[1] < Y1 + R) lobs.push(c); }
  // lobül merkezinden θ yönünde altıgenin kenarına uzaklık (sivri tepeli altıgen: kenar normalleri 0°, 60°, ...)
  const bd = th => { let t = ((th % (TAU / 6)) + TAU / 6) % (TAU / 6); if (t > TAU / 12) t -= TAU / 6; return RI / Math.cos(t); };
  const inRect = (x, y, m = 0) => x > X0 + m && x < X1 - m && y > Y0 + m && y < Y1 - m;
  // Periportalfeld'ler: lobül köşeleri (her biri üç lobülün ortak köşesi); al: kenar doğrultularından biri
  const corners = new Map();
  for (const c of lobs) hexP(c, R).forEach((p, k) => { const key = p.map(v => v.toFixed(2)).join(','); if (!corners.has(key)) corners.set(key, { p, al: (30 + 60 * k) * RAD }); });
  const BIG = [C0[0], C0[1] - R], isBig = p => Math.hypot(p[0] - BIG[0], p[1] - BIG[1]) < 0.01;
  const pfs = [...corners.values()].filter(({ p }) => inRect(p[0], p[1], -0.35));
  const nearPF = (x, y) => pfs.some(({ p }) => Math.hypot(x - p[0], y - p[1]) < (isBig(p) ? 0.66 : 0.24));
  // Leberzellbalken: lobül başına üç kuşak ışın (içte 24, ortada +24, dışta +48), ışın boyunca hücreler
  const cells = [], nucs = [], rbcs = [];
  for (const c of lobs) {
    const rays = [];
    for (let k = 0; k < 24; k++) rays.push([k * 15 * RAD, 0.3], [(k * 15 + 7.5) * RAD, 0.86]);
    for (let k = 0; k < 48; k++) rays.push([(k * 7.5 + 3.75) * RAD, 1.45]);
    for (const [th0, r0] of rays) {
      const rEnd = bd(th0) - 0.05;
      for (let r = r0; r < rEnd - 0.07; r += 0.205) {
        const L = Math.min(0.18, rEnd - r), th = th0 + (rnd() - 0.5) * 0.035, hw = (r < 0.6 ? 0.02 + 0.014 * (r - 0.3) / 0.3 : 0.034) * (0.88 + rnd() * 0.24);
        const ux = Math.cos(th), uy = Math.sin(th), nx = -uy, ny = ux, a = r, b = r + L, cx = c[0] + ux * (a + b) / 2, cy = c[1] + uy * (a + b) / 2;
        if (nearPF(cx, cy) || !inRect(cx, cy, -0.12)) continue;
        const q = clipRect([[c[0] + ux * a + nx * hw, c[1] + uy * a + ny * hw], [c[0] + ux * b + nx * hw, c[1] + uy * b + ny * hw], [c[0] + ux * b - nx * hw, c[1] + uy * b - ny * hw], [c[0] + ux * a - nx * hw, c[1] + uy * a - ny * hw]], X0, X1, Y0, Y1);
        if (q.length < 3) continue;
        cells.push([q, 0.008]);
        if (inRect(cx, cy, 0.03)) nucs.push([cx, cy, 0.012, 0.026]);
      }
    }
    for (let k = 0; k < 34; k++) {
      const r = 0.4 + rnd() * (RI - 0.5), sp = r < 0.86 ? 15 : r < 1.45 ? 7.5 : 3.75, th = (Math.floor(rnd() * 360 / sp) * sp + sp / 2 + (r >= 1.45 ? 3.75 : 0)) * RAD;
      const x = c[0] + r * Math.cos(th), y = c[1] + r * Math.sin(th);
      if (inRect(x, y, 0.04) && !nearPF(x, y) && r < bd(th) - 0.1) rbcs.push([x, y, 0.004, 0.026, 0.026]);
    }
  }
  g.add(block(plate([[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]], -0.25, 0, M.bg)), block(discs(rbcs, M.rbc, 8)));
  part(g, 'plates', fans(cells, M.cell), discs(nucs, M.nuc, 8));
  // V. centralis: ince duvarlı, sinüzoidler doğrudan açılır
  { const w = [], l = [], r = [];
    for (const c of lobs) if (inRect(c[0], c[1], 0.15)) {
      w.push([ellipse(c[0], c[1], 0.27, 0.27, 30), 0.02]); l.push([ellipse(c[0], c[1], 0.225, 0.225, 30), 0.024]);
      for (let k = 0; k < 4; k++) r.push([c[0] + (rnd() - 0.5) * 0.24, c[1] + (rnd() - 0.5) * 0.24, 0.028, 0.035, 0.035]);
    }
    part(g, 'central', fans(w, M.cvW), fans(l, M.cvL), discs(r, M.rbc, 10)); }
  // Periportalfeld'ler: üç kollu bağ dokusu adacığı ve Glisson-Trias
  { const pf = [], vW = [], vL = [], aW = [], aL = [], dE = [], dL = [], dN = [], rb = [], fN = [];
    const dir = a => [Math.cos(a), Math.sin(a)];
    for (const { p, al } of pfs) {
      const big = isBig(p), r = big ? 1.02 : 0.36, mid = big ? 0.6 : 0.42, ed = [al, al + TAU / 3, al - TAU / 3].map(dir), md = [al + TAU / 6, al + Math.PI, al - TAU / 6].map(dir);
      pf.push([loop([ed[0], md[0], ed[1], md[1], ed[2], md[2]].map((d, i) => [p[0] + d[0] * r * (i % 2 ? mid : 1), p[1] + d[1] * r * (i % 2 ? mid : 1)]), 36), 0.03]);
      if (big) continue;
      const vp = [p[0] + ed[0][0] * 0.05, p[1] + ed[0][1] * 0.05], ap = [p[0] + ed[1][0] * 0.13, p[1] + ed[1][1] * 0.13], dp = [p[0] + ed[2][0] * 0.14, p[1] + ed[2][1] * 0.14];
      vW.push([ellipse(vp[0], vp[1], 0.105, 0.07, 18, al), 0.034]); vL.push([ellipse(vp[0], vp[1], 0.088, 0.055, 18, al), 0.038]); rb.push([vp[0], vp[1], 0.042, 0.022]);
      aW.push([ellipse(ap[0], ap[1], 0.04, 0.04, 14), 0.034]); aL.push([ellipse(ap[0], ap[1], 0.016, 0.016, 10), 0.038]);
      dE.push([ellipse(dp[0], dp[1], 0.05, 0.05, 14), 0.034]); dL.push([ellipse(dp[0], dp[1], 0.02, 0.02, 10), 0.038]);
    }
    // büyük Periportalfeld (Portalläppchen'in ortası)
    const VP = [-0.3, -1.38], AP = [-0.02, -1.98], DP = [-0.6, -1.98];
    vW.push([ellipse(VP[0], VP[1], 0.31, 0.18, 36), 0.034]); vL.push([ellipse(VP[0], VP[1], 0.28, 0.152, 36), 0.038]);
    for (let k = 0; k < 6; k++) rb.push([VP[0] - 0.18 + k * 0.07, VP[1] + (k % 2 ? 0.05 : -0.04), 0.042, 0.036]);
    aW.push([ellipse(AP[0], AP[1], 0.115, 0.115, 28), 0.034]); aL.push([ellipse(AP[0], AP[1], 0.05, 0.05, 18), 0.038]); rb.push([AP[0], AP[1], 0.042, 0.025]);
    const aN = []; for (let k = 0; k < 9; k++) { const t = k * TAU / 9; aN.push([AP[0] + 0.083 * Math.cos(t), AP[1] + 0.083 * Math.sin(t), 0.04, 0.009, 0.026, t]); }
    dE.push([ellipse(DP[0], DP[1], 0.155, 0.155, 30), 0.034]); dL.push([ellipse(DP[0], DP[1], 0.065, 0.065, 18), 0.038]);
    for (let k = 0; k < 9; k++) { const t = k * TAU / 9 + 0.2; dN.push([DP[0] + 0.11 * Math.cos(t), DP[1] + 0.11 * Math.sin(t), 0.042, 0.027]); }
    for (let k = 0; k < 14; k++) { const x = -0.3 + (rnd() - 0.5) * 0.5, y = -2.15 - rnd() * 0.4; if (Math.hypot(x - DP[0], y - DP[1]) > 0.2 && Math.hypot(x - AP[0], y - AP[1]) > 0.16) fN.push([x, y, 0.036, 0.008, 0.028, rnd() * 3]); }
    for (const [x, y] of [[-0.75, -1.35], [0.15, -1.35], [-0.3, -1.72]]) fN.push([x, y, 0.036, 0.008, 0.028, rnd() * 3]);
    part(g, 'portalfield', fans(pf, M.pf), discs(fN, M.fibN, 8), ring(-0.3, -2.28, 0.075, 0.095, 0.034, M.lymW, 20), face(ellipse(-0.3, -2.28, 0.075, 0.075, 20), 0.036, M.lym));
    part(g, 'vint', fans(vW, M.vW), fans(vL, M.vL), discs(rb.filter(d => d[1] > -1.6 || d[3] < 0.03), M.rbc, 10));
    part(g, 'aint', fans(aW, M.aW), fans(aL, M.aL), discs(aN, M.dN, 8));
    part(g, 'dint', fans(dE, M.dE), fans(dL, M.dL), discs(dN, M.dN, 10));
    items.portalfield = { at: V(-0.3, -2.5, 0.03) };
    items.vint = { at: V(VP[0] + 0.12, VP[1] - 0.04, 0.038) };
    items.aint = { at: V(AP[0] + 0.08, AP[1], 0.036) };
    items.dint = { at: V(DP[0] - 0.11, DP[1], 0.036) }; }
  // Läppchenmodelle: klasik altıgen, Portalläppchen üçgeni, Azinus (zonlarla)
  const NB = [C0[0] + A2[0], C0[1] + A2[1]], N4 = [C0[0] - A2[0], C0[1] - A2[1]], N5 = [C0[0] + A1[0] - A2[0], C0[1] - A2[1]];
  part(g, 'classic', frameStrip(hexP(C0, R), 0.1, zO, M.hex));
  part(g, 'portallob', frameStrip([C0, N4, N5], 0.1, zO + 0.004, M.tri));
  { const A = hexP(C0, R)[1], B = hexP(C0, R)[0], Mc = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], q = (C, f) => [Mc[0] + (C[0] - Mc[0]) * f, Mc[1] + (C[1] - Mc[1]) * f];
    const z1 = [A, q(NB, 1 / 3), B, q(C0, 1 / 3)], z2 = [[A, q(NB, 2 / 3), B, q(NB, 1 / 3)], [A, q(C0, 1 / 3), B, q(C0, 2 / 3)]], z3 = [[A, NB, B, q(NB, 2 / 3)], [A, q(C0, 2 / 3), B, C0]];
    const zf = (pts, z, mat) => face(pts, z, mat);
    part(g, 'acinus', zf(z1, zO - 0.006, M.z1), ...z2.map(p => zf(p, zO - 0.006, M.z2)), ...z3.map(p => zf(p, zO - 0.006, M.z3)), frameStrip([C0, B, NB, A], 0.07, zO + 0.008, M.dia),
      rod(V(A[0], A[1], zO + 0.02), V(B[0], B[1], zO + 0.02), 0.042, M.term, 8), rod(V(A[0] + 0.05, A[1] + 0.03, zO + 0.05), V(B[0] + 0.05, B[1] + 0.03, zO + 0.05), 0.022, M.termA, 6));
    g.add(textPlate('Zone 1', 0.2, Mc[0], Mc[1] + 0.12, zO + 0.08), textPlate('2', 0.22, ...q(NB, 0.5), zO + 0.08), textPlate('2', 0.22, ...q(C0, 0.5), zO + 0.08), textPlate('3', 0.22, ...q(NB, 0.84), zO + 0.08), textPlate('3', 0.22, ...q(C0, 0.84), zO + 0.08));
    items.acinus = { at: V(Mc[0] - 0.25, Mc[1] - 0.15, zO) }; }
  // canlandırma: kan kenardan Zentralvene'ye (kırmızı), safra merkezden köşelerdeki Periportalfeld'lere (yeşil)
  const NBL = 54, NG = 24, blood = flow(g, NBL, 0.036, 0xd8203a), bileF = flow(g, NG, 0.034, 0x6dff4a);
  const BL = Array.from({ length: NBL }, () => [rnd() * TAU, rnd(), 0.1 + rnd() * 0.05]);
  const BG = Array.from({ length: NG }, (_, i) => { const k = i % 6, a = (30 + 60 * k) * RAD + (rnd() - 0.5) * 0.5, s = [C0[0] + 0.42 * Math.cos(a), C0[1] + 0.42 * Math.sin(a)], e = hexP(C0, R)[k]; return [s, [e[0] - 0.22 * Math.cos((30 + 60 * k) * RAD), e[1] - 0.22 * Math.sin((30 + 60 * k) * RAD)], rnd(), 0.07 + rnd() * 0.03]; });
  const tick = t => {
    BL.forEach(([th, ph, v], i) => { const u = (t * v + ph) % 1, r = (bd(th) - 0.05) * (1 - u) + 0.25 * u; setAt(blood, i, C0[0] + r * Math.cos(th), C0[1] + r * Math.sin(th), 0.05, u > 0.96 ? 0 : 1); });
    BG.forEach(([s, e, ph, v], i) => { const u = (t * v + ph) % 1; setAt(bileF, i, s[0] + (e[0] - s[0]) * u, s[1] + (e[1] - s[1]) * u, 0.055, u > 0.96 ? 0 : 1); });
    blood.instanceMatrix.needsUpdate = bileF.instanceMatrix.needsUpdate = true;
  };
  tick(0);
  // etiket noktaları
  items.central = { at: V(C0[0] - 0.1, C0[1] - 0.06, 0.026) };
  { const near = cells.map(([q]) => centroid(q)).reduce((b, c) => (Math.hypot(c[0] + 1.45, c[1] - 0.95) < Math.hypot(b[0] + 1.45, b[1] - 0.95) ? c : b), [9, 9]); items.plates = { at: V(near[0], near[1], 0.01) }; }
  items.classic = { at: V(C0[0] - RI, C0[1] + 0.35, zO) };
  items.portallob = { at: V(0.75, N5[1], zO + 0.004) };
  column(items, Object.keys(items), 3.4, -3.9, 3.9, zO);
  reserve(g, X0, 5.8, Y0, Y1);
  return { group: g, items, dir: V(0.12, 0.1, 1), tick };
}

// ---------------------------------------------------------------------------------------------------------------
// 3. basamak: Sinusoid und Disse-Raum, boyuna kesit blok (ön yüz kesit yüzü; kan aşağıdan yukarıya, Zentralvene'ye akar).
// Ortada sinüzoid lümeni: arka duvarı yüzden görülen fenestriert endotel (Siebplatten'de toplanan delikler; arkasında
// Disse-Raum), yan duvarlar kesitte aralıklı endotel çizgisi (Basalmembran yok), endotel çekirdekleri. Lümende endotele
// tutunmuş yıldız biçimli Kupffer-Zelle (uzantısı endotel aralığından Disse-Raum'a uzanır; içinde fagosite edilmiş
// eritrosit parçası ve hemosiderin), sağ duvarda granüllü Pit-Zelle. İki yanda Disse-Raum (Retikulinfasern), içine uzanan
// hepatozit Mikrovilli'si; sağda Disse-Raum'da yağ damlacıklı Ito-Zelle ve endotele sarılan uzantıları. En dışta hepatozit
// sütunları (çekirdekler, biri iki çekirdekli; hücre sınırlarında küçük Gallenkanälchen). Altta V. portae (mor) ve A.
// hepatica (kırmızı) akımı birleşir, Mischblut oku Zentralvene'ye gider; eritrositler yol boyunca renk karıştırır.
// ---------------------------------------------------------------------------------------------------------------
function sinusoid() {
  const g = new THREE.Group(), items = {}, rnd = rng(29);
  const Y0 = -3.3, Y1 = 3.3, H = Y1 - Y0, D = 1.2, zf = D / 2, zb = -0.25, zA = 0.46;
  const M = {
    hep: std(0xe79db0, { emissive: 0.18 }), hepB: std(0xb0607e, { emissive: 0.15 }), nuc: std(0x6a44a0, { emissive: 0.22 }), nl: std(0x2a1440, { emissive: 0.1 }), gran: flatMat(0xc8708e, 0.16),
    can: flatMat(0x9ccf45, 0.32), tj: flatMat(0x4a1d3e, 0.15),
    dis: std(0xf8ecd6, { emissive: 0.25 }), disB: flatMat(0xf3e2c4, 0.25), ret: std(0x7a6040, { emissive: 0.1 }),
    mv: std(0xd77fa0, { emissive: 0.22 }), mvB: flatMat(0xf0bccd, 0.22),
    endo: std(0xc77aa0, { emissive: 0.22, side: THREE.DoubleSide }), endoN: std(0x5e3a8a, { emissive: 0.2 }),
    kup: std(0xb27fc6, { emissive: 0.24 }), kupN: std(0x3e2170, { emissive: 0.2 }), hemo: std(0x8a5a22, { emissive: 0.15 }), phago: std(0xcf3a30, { emissive: 0.2 }),
    ito: std(0xf1dcc8, { emissive: 0.24 }), itoN: std(0x5a3a7a, { emissive: 0.2 }), lip: std(0xf7d64a, { emissive: 0.38 }),
    pit: std(0xaebde6, { emissive: 0.24 }), pitN: std(0x3b2a78, { emissive: 0.2 }), pitG: std(0x241640, { emissive: 0.1 }),
    arrow: std(0xd2323e, { emissive: 0.4, opacity: 0.62 }), inP: std(0x8a5ad6, { emissive: 0.4 }), inA: std(0xe2343e, { emissive: 0.4 }),
  };
  // hepatozitler: iki sütun, hücre sınırlarında Gallenkanälchen; sağda Ito-Zelle için girinti
  const LB = [Y0, -2.0, -0.7, 0.6, 1.95, Y1], RB = [Y0, -2.55, -1.2, 0.15, 1.65, Y1], NOTCH = [[1.5, 0.3], [1.82, 0.42], [1.9, 0.9], [1.82, 1.38], [1.5, 1.5]];
  { const sl = [], nu = [], nl = [], gr = [], can = [], tj = [];
    const cell = (x0, x1, y0, y1, s, i) => {
      const a = y0 + 0.025, b = y1 - 0.025, notch = s > 0 && i === 3;
      const pts = s < 0 ? [[x0, a], [x1, a], [x1, b], [x0, b]] : notch ? [[x0, a], [x1, a], [x1, b], [x0, b], ...[...NOTCH].reverse()] : [[x0, a], [x1, a], [x1, b], [x0, b]];
      sl.push(slab(pts, -zf, zf - 0.005, M.hep, 0.03));
      const cx = s < 0 ? -2.25 : notch ? 2.42 : 2.25, cy = (a + b) / 2;
      const two = s < 0 && i === 2, ns = two ? [[cx, cy - 0.3, 0.21], [cx, cy + 0.3, 0.21]] : [[cx, cy, 0.26]];
      for (const [x, y, r] of ns) { nu.push([x, y, zf - 0.03, r, 1, 1, 0.45]); nl.push([x + 0.06, y + 0.05, zf + r * 0.45 - 0.05, 0.05, 1, 1, 0.6]); }
      for (let k = 0; k < 26; k++) { const x = Math.min(x0, x1) + 0.08 + rnd() * (Math.abs(x1 - x0) - 0.16), y = a + 0.06 + rnd() * (b - a - 0.12); if (ns.every(([nx, ny, r]) => Math.hypot(x - nx, y - ny) > r + 0.04) && !(notch && x < 1.95)) gr.push([x, y, zf + 0.004, 0.018 + rnd() * 0.012]); }
    };
    for (let i = 0; i < 5; i++) { cell(-2.95, -1.5, LB[i], LB[i + 1], -1, i); cell(1.5, 2.95, RB[i], RB[i + 1], 1, i); }
    for (const [x, ys] of [[-2.45, LB.slice(1, -1)], [2.45, RB.slice(1, -1)]]) for (const y of ys) { can.push([x, y, zf + 0.006, 0.075, 0.06]); tj.push([x - 0.1, y, zf + 0.007, 0.024, 0.02], [x + 0.1, y, zf + 0.007, 0.024, 0.02]); }
    part(g, 'hepatocyte', fuse(sl, M.hep), box(1.45, H, D - 0.04, M.hepB, -2.225, 0, -0.03), box(1.45, H, D - 0.04, M.hepB, 2.225, 0, -0.03), blobs(nu, M.nuc, 18, 12), blobs(nl, M.nl), discs(gr, M.gran, 7), discs(can, M.can, 14), discs(tj, M.tj, 8)); }
  // Disse-Raum: iki yanda ve fenestrae'nin arkasında; Retikulinfasern
  { const ret = [];
    for (const [x, y0, y1] of [[-1.13, Y0 + 0.05, Y1 - 0.05], [1.13, Y0 + 0.05, 0.25], [1.13, 1.55, Y1 - 0.05]]) { const pts = []; for (let y = y0; y <= y1; y += 0.1) pts.push(V(x + Math.sin(y * 7 + x) * 0.045, y, zf + 0.008)); ret.push(wire(pts, 0.011, M.ret, Math.max(8, pts.length * 2), 4)); }
    part(g, 'disse', slab([[-1.5, Y0], [-1.0, Y0], [-1.0, Y1], [-1.5, Y1]], -zf, zf, M.dis, 0.02), slab([[1.0, Y0], [1.5, Y0], ...NOTCH, [1.5, Y1], [1.0, Y1]], -zf, zf, M.dis, 0.02),
      box(1.9, H, 0.1, M.dis, 0, 0, zb - 0.08), fuse(ret, M.ret)); }
  // Mikrovilli: hepatozit yüzeyinden Disse-Raum'a (zemin şeridi tıklamayı kolaylaştırır)
  { const mv = [], bands = [];
    for (const s of [-1, 1]) for (let y = Y0 + 0.06; y < Y1 - 0.04; y += 0.085) { if (s > 0 && y > 0.22 && y < 1.6) continue; mv.push(rod(V(s * 1.5, y, zf), V(s * 1.25, y + (rnd() - 0.5) * 0.03, zf), 0.026, M.mv, 5)); }
    for (const [x0, x1, y0, y1] of [[-1.5, -1.27, Y0, Y1], [1.27, 1.5, Y0, 0.22], [1.27, 1.5, 1.6, Y1]]) bands.push(face([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], zf + 0.003, M.mvB));
    part(g, 'microvilli', fuse(mv, M.mv), fuse(bands, M.mvB)); }
  // fenestriert endotel: yan duvarlar (aralıklı) ve arka duvar (Siebplatten'de delikler)
  { const walls = [], holes = [];
    for (const x of [-0.95, 0.95]) { let y = Y0; while (y < Y1 - 0.02) { const y1 = Math.min(Y1, y + 0.3 + rnd() * 0.35); walls.push(box(0.1, y1 - y, zf - zb, M.endo, x, (y + y1) / 2, (zf + zb) / 2)); y = y1 + 0.06; } }
    const CL = [[-0.45, 2.75], [0.4, 2.35], [-0.5, 0.05], [0.25, -0.15], [0.5, -0.95], [-0.45, -1.15], [0.05, -2.45], [-0.5, -2.85], [0.55, 3.0], [0.55, 1.25], [-0.55, 2.1], [0.45, -2.95]];
    for (const [cx, cy] of CL) for (let k = 0; k < 14; k++) { const x = cx + (rnd() - 0.5) * 0.46, y = cy + (rnd() - 0.5) * 0.36, r = 0.032 + rnd() * 0.022; if (Math.abs(x) < 0.84 - r && y > Y0 + 0.1 && y < Y1 - 0.1 && holes.every(h => Math.hypot(h[0] - x, h[1] - y) > h[2] + r + 0.025)) holes.push([x, y, r]); }
    for (const [x, y, r] of [[0.0, 0.9, 0.07], [-0.15, -1.9, 0.08]]) if (holes.every(h => Math.hypot(h[0] - x, h[1] - y) > h[2] + r + 0.03)) holes.push([x, y, r]);
    part(g, 'endo', fuse(walls, M.endo), face([[-0.9, Y0], [0.9, Y0], [0.9, Y1], [-0.9, Y1]], zb, M.endo, holes.map(([x, y, r]) => ellipse(x, y, r, r, 10))),
      blobs([[-0.88, 2.5, 0.16, 1, 0.09, 0.4, 0.28], [0.88, -0.45, 0.16, 1, 0.09, 0.4, 0.28], [-0.42, -2.55, zb + 0.01, 1, 0.3, 0.14, 0.06]], M.endoN, 14, 10));
    items.endo = { at: V(0.42, 0.55, zb) }; }
  // Kupffer-Zelle: yıldız biçimli, endotele tutunmuş, uzantısı Disse-Raum'a
  { const K = V(-0.32, 1.3, zb + 0.22), pr = [];
    for (const pts of [[V(-0.72, 1.6, zb + 0.18), V(-0.96, 1.82, 0.0), V(-1.18, 1.92, 0.08)], [V(0.1, 1.62, zb + 0.2), V(0.45, 1.9, zb + 0.15)], [V(0.15, 1.05, zb + 0.18), V(0.5, 0.72, zb + 0.12)],
      [V(-0.62, 0.95, zb + 0.15), V(-0.78, 0.6, zb + 0.1)], [V(-0.2, 1.8, zb + 0.18), V(-0.1, 2.25, zb + 0.1)]]) pr.push(taper([K, ...pts], 0.1, 0.025, M.kup, 16, 8));
    part(g, 'kupffer', sphere(1, M.kup, K.x, K.y, K.z, 0.5, 0.34, 0.2), fuse(pr, M.kup), sphere(0.13, M.kupN, K.x - 0.15, K.y + 0.03, K.z + 0.12, 1.4, 0.8, 0.6),
      sphere(0.095, M.phago, K.x + 0.2, K.y - 0.04, K.z + 0.14, 1, 1, 0.5), blobs([[K.x + 0.08, K.y + 0.12, K.z + 0.17, 0.03], [K.x + 0.18, K.y + 0.14, K.z + 0.15, 0.025], [K.x + 0.3, K.y + 0.06, K.z + 0.12, 0.028], [K.x + 0.02, K.y - 0.13, K.z + 0.15, 0.026]], M.hemo));
    items.kupffer = { at: V(K.x - 0.05, K.y - 0.12, K.z + 0.18) }; }
  // Pit-Zelle: sağ duvara tutunmuş büyük granüllü lenfosit
  { const P = V(0.58, -1.75, -0.06), gr = [];
    for (let k = 0; k < 11; k++) { const a = k * 2.4, e = 0.35 + 0.5 * ((k * 0.37) % 1); gr.push([P.x + 0.29 * Math.cos(a) * Math.sqrt(1 - e * e), P.y + 0.29 * Math.sin(a) * Math.sqrt(1 - e * e), P.z + 0.24 * e, 0.03]); }
    part(g, 'pit', sphere(0.3, M.pit, P.x, P.y, P.z, 1, 1, 0.8), sphere(0.15, M.pitN, P.x - 0.08, P.y + 0.04, P.z + 0.13, 1.15, 0.9, 0.6), blobs(gr, M.pitG));
    items.pit = { at: V(P.x + 0.1, P.y - 0.12, P.z + 0.22) }; }
  // Ito-Zelle: Disse-Raum'da, yağ damlacıkları, endotele sarılan uzantılar
  { const IC = [1.42, 0.9];
    part(g, 'ito', slab(ellipse(IC[0], IC[1], 0.3, 0.58, 28), -0.25, zf + 0.012, M.ito, 0.03),
      blobs([[1.5, 1.18, zf + 0.012, 0.11, 1, 1, 0.5], [1.57, 0.9, zf + 0.012, 0.1, 1, 1, 0.5], [1.47, 0.62, zf + 0.012, 0.12, 1, 1, 0.5], [1.33, 1.38, zf + 0.012, 0.075, 1, 1, 0.5], [1.6, 0.48, zf + 0.012, 0.06, 1, 1, 0.5]], M.lip, 12, 8),
      blobs([[1.24, 0.88, zf + 0.014, 0.065, 1, 3.2, 0.5]], M.itoN, 10, 8),
      fuse([wire([[1.18, 1.42], [1.1, 2.0], [1.12, 2.75]], 0.026, M.ito, 12, 5, zf + 0.01), wire([[1.18, 0.38], [1.1, -0.3], [1.12, -0.95]], 0.026, M.ito, 12, 5, zf + 0.01)], M.ito));
    items.ito = { at: V(1.36, 0.95, zf + 0.06) }; }
  // Mischblut: portal (mor) ve arteriyel (kırmızı) akım birleşir, ok Zentralvene'ye
  part(g, 'blood', rod(V(0, -2.75, zA), V(0, 2.3, zA), 0.075, M.arrow, 10), head(0, 2.55, Math.PI / 2, zA, M.arrow, 0.2, 0.5),
    wire([V(-0.62, Y0 - 0.2, zA), V(-0.32, -3.0, zA), V(0, -2.75, zA)], 0.06, M.inP, 10, 8), wire([V(0.62, Y0 - 0.2, zA), V(0.32, -3.0, zA), V(0, -2.75, zA)], 0.05, M.inA, 10, 8));
  g.add(textPlate('V. portae', 0.17, -0.95, -3.62, zA, '#cdb8ff'), textPlate('A. hepatica', 0.17, 0.98, -3.62, zA, '#ff9d9d'), textPlate('→ V. centralis', 0.19, 0, 3.6, zA, '#cfe0ff'));
  // canlandırma: eritrositler aşağıdan yukarı; portal (koyu mor-kırmızı) ve arteriyel (parlak kırmızı) karışır
  const NR = 16, rgeo = new THREE.SphereGeometry(0.16, 14, 8); rgeo.scale(1, 1, 0.38);
  const rbc = new THREE.InstancedMesh(rgeo, std(0xffffff, { emissive: 0 }), NR); rbc.frustumCulled = false; g.add(thru(rbc));
  const RBs = Array.from({ length: NR }, (_, i) => ({ s: i % 2, ph: i / NR + rnd() * 0.03, x1: (rnd() - 0.5) * 1.05, w: rnd() * 6 }));
  const cP = new THREE.Color(0x7a2f86), cA = new THREE.Color(0xf0282a), cM = new THREE.Color(0xb0263a), col = new THREE.Color();
  const tick = t => {
    RBs.forEach((b, i) => {
      const u = (t * 0.075 + b.ph) % 1, y = Y0 - 0.1 + u * (H + 0.2), x0 = b.s ? 0.48 : -0.48, k = Math.min(1, u / 0.28), e = k * k * (3 - 2 * k);
      setAt(rbc, i, x0 + (b.x1 - x0) * e + 0.05 * Math.sin(u * 9 + b.w), y, 0.27, y < Y0 + 0.12 || y > Y1 - 0.12 ? 0 : 1, u * 3 + b.w);
      rbc.setColorAt(i, col.copy(b.s ? cA : cP).lerp(cM, e));
    });
    rbc.instanceMatrix.needsUpdate = true; if (rbc.instanceColor) rbc.instanceColor.needsUpdate = true;
  };
  tick(0);
  items.disse = { at: V(-1.13, -1.62, zf + 0.004) };
  items.microvilli = { at: V(1.38, -2.05, zf + 0.01) };
  items.hepatocyte = { at: V(2.2, -1.85, zf) };
  items.blood = { at: V(0, -1.2, zA + 0.07) };
  column(items, Object.keys(items), 3.4, -3.9, 3.9, zf);
  reserve(g, -2.95, 5.8, -3.9, 3.9);
  return { group: g, items, dir: V(0.22, 0.14, 1), tick };
}

// ---------------------------------------------------------------------------------------------------------------
// 4. basamak: Hepatozyt (EM şeması gibi, blok; ön yüz kesit yüzü). Ortada büyük, iki çekirdekli bir hepatozit, üstünde ve
// altında komşuları (plakanın içinde). Üst komşuyla arasındaki zarda, iki hücrenin oluklarından oluşan büyütülmüş
// Gallenkanälchen (lümene Mikrovilli uzanır; z ekseni boyunca tüp), iki yanında koyu Tight Junctions; altta ikinci, küçük
// bir kanalcık. Hücrenin iki yanı sinusoidale Membran: Mikrovilli Disse-Raum'a uzanır, dışta fenestriert endotel ve
// sinüzoid lümeni. Sitoplazmada: sol altta raues ER (ribozomlu sisterna yığını) ve çekirdeğin solunda küçük bir yığın,
// sağda glattes ER ağı ve onun altında PAS-pembe Glykogen rozetleri (birkaç glattes-ER tüpü glikojen alanına uzanır),
// her yerde Mitochondrien (kristalı), Golgi kanalcığın altında; Peroxisomen (gri), bir yağ damlası, lizozom (bağlam).
// Canlandırma: Golgi'den sinüzoidal zara plazma proteini kesecikleri (pembe), sinüzoidal zardan Gallenkanälchen'e safra
// asitleri (yeşil): hücrenin kutuplanması (Blutpol / Gallepol).
// ---------------------------------------------------------------------------------------------------------------
function hepatocyte() {
  const g = new THREE.Group(), items = {}, rnd = rng(37);
  const D = 1.0, zf = D / 2, zc = zf + 0.004, Y0 = -3.9, Y1 = 3.9, XC = 2.0, YAB = 2.25, YBC = -2.68, CR = 0.3, CR2 = 0.15, C2X = 0.6;
  const M = {
    cyt: std(0xf3cdd6, { emissive: 0.2 }), mem: std(0xc4688a, { emissive: 0.18 }),
    nuc: std(0x9174c6, { emissive: 0.22 }), env: flatMat(0x5a3a8e, 0.2), chr: std(0x4b2a7a, { emissive: 0.15 }), nl: std(0x341655, { emissive: 0.15 }),
    rerC: flatMat(0x5f86d8, 0.26), rib: flatMat(0x23285e, 0.15), rerB: flatMat(0xdde5fb, 0.26),
    ser: std(0x4fb87a, { emissive: 0.3 }), serB: flatMat(0xdcf3e3, 0.26),
    gly: flatMat(0xbe2f8a, 0.25), glyB: flatMat(0xf8dcec, 0.26),
    mito: std(0xe8863f, { emissive: 0.26 }), cris: std(0x8a3e12, { emissive: 0.12 }),
    golgi: flatMat(0xe8b640, 0.3), ves: flatMat(0xf3d27a, 0.3), perox: flatMat(0x9aa3b2, 0.22), peroxC: flatMat(0x4a5060, 0.15), lip: flatMat(0xfbeeb0, 0.3), lyso: flatMat(0x6a4a6a, 0.15),
    can: std(0xc9dc52, { emissive: 0.32 }), mv: std(0xd77fa0, { emissive: 0.22 }), mvB: flatMat(0xefbfd0, 0.22), memS: flatMat(0xb8486e, 0.22), tj: std(0x4a1a44, { emissive: 0.15 }), desmo: std(0x6a3a5a, { emissive: 0.15 }),
    dis: std(0xf8edd8, { emissive: 0.25 }), endo: std(0xc9789c, { emissive: 0.22 }), endoN: std(0x6a3f8e, { emissive: 0.2 }), lum: std(0xfbe5e9, { emissive: 0.22 }), rbc: std(0xd0352e, { emissive: 0.15 }),
  };
  const arcPts = (cx, cy, r, a0, a1, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
  // hücreler: A (üst komşu), B (ana hücre), C (alt komşu); kanalcıklar için oluklar
  const cellA = [[-XC, YAB + 0.02], ...arcPts(0, YAB, CR, Math.PI, 0), [XC, YAB + 0.02], [XC, Y1], [-XC, Y1]];
  const cellB = [[-XC, YBC + 0.02], ...arcPts(C2X, YBC, CR2, Math.PI, 0, 10), [XC, YBC + 0.02], [XC, YAB - 0.02], ...arcPts(0, YAB, CR, 0, -Math.PI), [-XC, YAB - 0.02]];
  const cellC = [[-XC, Y0], [XC, Y0], [XC, YBC - 0.02], ...arcPts(C2X, YBC, CR2, 0, -Math.PI, 10), [-XC, YBC - 0.02]];
  g.add(block(new THREE.Group().add(fuse([cellA, cellB, cellC].map(p => slab(p, -zf, zf, M.cyt, 0.025)), M.cyt), box(2 * XC, Y1 - Y0, D - 0.06, M.mem, 0, 0, -0.03))));
  // sinüzoid tarafı (bağlam): Disse-Raum, fenestriert endotel, lümen ve eritrositler
  { const ctx = [], en = [], rb = [];
    for (const s of [-1, 1]) {
      ctx.push(box(0.38, Y1 - Y0, D, M.dis, s * 2.19, 0, 0), box(0.5, Y1 - Y0, D - 0.1, M.lum, s * 2.7, 0, -0.05));
      let y = Y0; while (y < Y1 - 0.02) { const y1 = Math.min(Y1, y + 0.35 + rnd() * 0.4); en.push(box(0.08, y1 - y, D, M.endo, s * 2.42, (y + y1) / 2, 0)); y = y1 + 0.07; }
      rb.push([s * 2.72, -1.1 + s * 0.4, 0.1, 0.24, 0.3, 1, 1], [s * 2.74, 1.6 - s * 0.3, 0.05, 0.24, 0.3, 1, 1]);
    }
    g.add(block(new THREE.Group().add(fuse(ctx.filter((_, i) => i % 2 === 0), M.dis), fuse(ctx.filter((_, i) => i % 2 === 1), M.lum), fuse(en, M.endo), blobs([[-2.38, 0.4, 0.2, 1, 0.07, 0.36, 0.3], [2.38, -1.8, 0.2, 1, 0.07, 0.36, 0.3]], M.endoN, 12, 8), blobs(rb, M.rbc, 16, 10))));
    g.add(textPlate('Sinusoid', 0.2, -2.7, 0, zf + 0.02, '#ffffff', Math.PI / 2), textPlate('Sinusoid', 0.2, 2.7, 0, zf + 0.02, '#ffffff', Math.PI / 2)); }
  // sinusoidale Membran: zar şeridi, Mikrovilli ve zemin şeridi (Disse-Raum'a bakan yüz)
  { const mv = [], bd = [];
    for (const s of [-1, 1]) {
      for (let y = Y0 + 0.05; y < Y1 - 0.03; y += 0.09) if (Math.abs(y - YAB) > 0.05 && Math.abs(y - YBC) > 0.05) mv.push(rod(V(s * XC, y, zf), V(s * (XC + 0.27), y + (rnd() - 0.5) * 0.04, zf), 0.027, M.mv, 5));
      bd.push(face([[s * XC, Y0], [s * (XC + 0.25), Y0], [s * (XC + 0.25), Y1], [s * XC, Y1]], zf + 0.003, M.mvB), face([[s * (XC - 0.035), Y0], [s * (XC + 0.03), Y0], [s * (XC + 0.03), Y1], [s * (XC - 0.035), Y1]], zf + 0.006, M.memS));
    }
    part(g, 'sinusoidal', fuse(mv, M.mv), fuse(bd.filter((_, i) => i % 2 === 0), M.mvB), fuse(bd.filter((_, i) => i % 2 === 1), M.memS)); }
  // Gallenkanälchen: iki hücrenin oluğu, Mikrovilli; ikinci küçük kanalcık
  { const mv = [];
    for (const [cx, cy, r, n] of [[0, YAB, CR, 12], [C2X, YBC, CR2, 7]]) for (let k = 0; k < n; k++) { const a = k * TAU / n + 0.2; mv.push(rod(V(cx + r * Math.cos(a), cy + r * Math.sin(a), zf - 0.02), V(cx + r * 0.6 * Math.cos(a), cy + r * 0.6 * Math.sin(a), zf - 0.02), r * 0.075, M.mv, 5)); }
    part(g, 'canaliculus', rod(V(0, YAB, -zf), V(0, YAB, zf - 0.03), CR, M.can, 28), rod(V(C2X, YBC, -zf), V(C2X, YBC, zf - 0.03), CR2, M.can, 20), fuse(mv, M.mv));
    part(g, 'tight', box(0.36, 0.14, D + 0.02, M.tj, -(CR + 0.17), YAB, 0), box(0.36, 0.14, D + 0.02, M.tj, CR + 0.17, YAB, 0), box(0.2, 0.1, D + 0.02, M.tj, C2X - CR2 - 0.09, YBC, 0), box(0.2, 0.1, D + 0.02, M.tj, C2X + CR2 + 0.09, YBC, 0));
    g.add(fuse([[-1.25, YAB], [1.3, YAB], [-0.8, YBC], [1.45, YBC]].map(([x, y]) => box(0.12, 0.09, D + 0.015, M.desmo, x, y, 0)), M.desmo)); }
  // çekirdekler: B iki çekirdekli; A ve C'de birer çekirdek
  { const nu = [], env = [], nl = [], chr = [];
    for (const [x, y, r] of [[-0.62, 0.5, 0.56], [0.68, 0.85, 0.48], [0.95, 3.2, 0.42], [-1.1, -3.35, 0.4]]) {
      nu.push(sphere(r, M.nuc, x, y, zf, 1, 1, 0.42)); env.push(ring(x, y, r - 0.01, r + 0.045, zc, M.env, 40));
      nl.push([x + 0.1, y + 0.08, zf + r * 0.42 - 0.03, r * 0.2, 1, 1, 0.6]);
      for (let k = 0; k < 9; k++) { const a = rnd() * TAU, d = r * (0.3 + rnd() * 0.55), h = Math.sqrt(Math.max(0, 1 - (d / r) ** 2)) * r * 0.42; chr.push([x + d * Math.cos(a), y + d * Math.sin(a), zf + h - 0.005, 0.035 + rnd() * 0.02, 1, 1, 0.5]); }
    }
    part(g, 'nucleus', fuse(nu, M.nuc), fuse(env, M.env), blobs(nl, M.nl, 12, 8), blobs(chr, M.chr)); }
  // raues ER: ribozomlu sisterna yığınları
  { const cis = [], rib = [], bk = [];
    const stack = (base, n, gap) => {
      for (let k = 0; k < n; k++) { const c = offsetPath(base, (k - (n - 1) / 2) * gap); cis.push(face(band(c, 0.028), zc + 0.003, M.rerC)); for (const s of [-1, 1]) { const o = offsetPath(c, s * 0.052), L = lengthOf(o); for (let d = 0.03; d < L; d += 0.062) { const [x, y] = along(o, d); rib.push([x, y, zc + 0.006, 0.017]); } } }
      bk.push(face(band(base, (n - 1) / 2 * gap + 0.08), zc, M.rerB));
    };
    stack(path([[-1.85, -1.0], [-1.1, -1.35], [-0.35, -1.25]], 20), 6, 0.19);
    stack(path([[-1.78, 0.15], [-1.62, 0.8], [-1.72, 1.45]], 16), 3, 0.17);
    stack(path([[-1.75, 2.95], [-1.1, 2.8], [-0.45, 2.92]], 16), 3, 0.17);
    stack(path([[-0.1, -3.3], [0.6, -3.15], [1.5, -3.28]], 16), 3, 0.17);
    part(g, 'rer', fuse(bk, M.rerB), fuse(cis, M.rerC), discs(rib, M.rib, 6)); }
  // glattes ER: anastomozlu tüp ağı (sağ orta), birkaç tüp glikojen alanına uzanır
  { const pts = [], tubes = [], region = loop([[0.38, -0.95], [1.9, -1.0], [1.92, 0.18], [1.2, 0.3], [0.4, 0.15]], 30);
    for (let t = 0; t < 400 && pts.length < 16; t++) { const x = 0.45 + rnd() * 1.4, y = -0.9 + rnd() * 1.0; if (pts.every(p => Math.hypot(p[0] - x, p[1] - y) > 0.26)) pts.push([x, y]); }
    const E = new Set();
    pts.forEach((p, i) => { pts.map((q, j) => [j, Math.hypot(q[0] - p[0], q[1] - p[1])]).filter(([j]) => j !== i).sort((a, b) => a[1] - b[1]).slice(0, 3).forEach(([j, d]) => { if (d < 0.55) E.add(i < j ? i + ',' + j : j + ',' + i); }); });
    for (const e of E) { const [i, j] = e.split(',').map(Number), a = pts[i], b = pts[j], m = [(a[0] + b[0]) / 2 + (rnd() - 0.5) * 0.08, (a[1] + b[1]) / 2 + (rnd() - 0.5) * 0.08]; tubes.push(wire([a, m, b], 0.032, M.ser, 8, 6, zf)); }
    for (const [a, b] of [[[0.6, -1.0], [0.7, -1.5]], [[1.3, -1.0], [1.2, -1.65]], [[1.75, -1.0], [1.8, -1.9]], [[0.95, -1.45], [0.6, -2.0]]]) tubes.push(wire([a, [(a[0] + b[0]) / 2 + 0.06, (a[1] + b[1]) / 2], b], 0.03, M.ser, 8, 6, zf));
    part(g, 'ser', face(region, zc, M.serB), fuse(tubes, M.ser), blobs(pts.map(([x, y]) => [x, y, zf, 0.04]), M.ser)); }
  // Glykogen: rozetler (PAS) alanı
  { const ros = [], region = loop([[0.3, -2.45], [1.92, -2.45], [1.92, -1.12], [1.1, -1.1], [0.32, -1.2]], 30), cs = [];
    for (let t = 0; t < 600 && cs.length < 22; t++) { const x = 0.42 + rnd() * 1.4, y = -2.35 + rnd() * 1.1; if (inside(region, x, y) && cs.every(p => Math.hypot(p[0] - x, p[1] - y) > 0.2)) cs.push([x, y]); }
    for (const [x, y] of cs) { ros.push([x, y, zc + 0.006, 0.026]); for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + x * 7; ros.push([x + 0.055 * Math.cos(a), y + 0.055 * Math.sin(a), zc + 0.006, 0.024]); } }
    part(g, 'glycogen', face(region, zc + 0.001, M.glyB), discs(ros, M.gly, 8)); }
  // Mitochondrien (kristalı)
  { const mi = [], cr = [];
    for (const [x, y, a, s = 1] of [[-1.55, 1.85, 0.3], [-0.95, 1.62, -0.2], [-1.1, -0.22, 0.15], [-0.2, -0.28, 1.4], [0.02, -1.0, 1.1], [0.05, -1.95, 0.6], [-0.9, -2.3, 0.0], [1.55, 1.62, 0.6, 1.1], [1.6, 0.62, -0.5, 1.15],
      [0.95, 1.68, -0.1], [-1.65, -2.4, 0.8], [-1.5, 3.55, 0.4], [0.0, 3.3, 1.2], [1.75, 2.7, 0.2], [0.2, -3.62, 0.1], [1.6, -3.55, 0.7], [-0.25, -2.95, 0.0]]) {
      const L = 0.21 * s, ux = Math.cos(a), uy = Math.sin(a);
      mi.push(capsule(V(x - ux * L, y - uy * L, zf), V(x + ux * L, y + uy * L, zf), 0.105 * s, M.mito));
      for (const t of [-0.55, 0, 0.55]) { const cx = x + ux * L * t, cy = y + uy * L * t; cr.push(rod(V(cx - uy * 0.075 * s, cy + ux * 0.075 * s, zf + 0.095 * s), V(cx + uy * 0.075 * s, cy - ux * 0.075 * s, zf + 0.095 * s), 0.013, M.cris, 4)); }
    }
    part(g, 'mito', fuse(mi, M.mito), fuse(cr, M.cris)); }
  // bağlam: Golgi (kanalcığın altında), Peroxisomen, yağ damlası, lizozom
  { const go = [], ve = [];
    for (let k = 0; k < 4; k++) go.push(face(band(path([[-0.4, 1.46 + k * 0.1], [0, 1.38 + k * 0.1], [0.4, 1.46 + k * 0.1]], 10), 0.024), zc + 0.003, M.golgi));
    for (const [x, y] of [[-0.5, 1.6], [0.5, 1.58], [-0.45, 1.42], [0.48, 1.4], [0.0, 1.84], [-0.25, 1.86], [0.27, 1.86]]) ve.push([x, y, zc + 0.004, 0.035]);
    g.add(block(new THREE.Group().add(fuse(go, M.golgi), discs(ve, M.ves, 10), discs([[0.22, 0.3, zc + 0.004, 0.06], [0.25, -0.7, zc + 0.004, 0.06], [1.75, -2.55, zc + 0.004, 0.05], [-1.85, -0.25, zc + 0.004, 0.055]], M.perox, 14),
      discs([[0.22, 0.3, zc + 0.008, 0.022], [0.25, -0.7, zc + 0.008, 0.022], [1.75, -2.55, zc + 0.008, 0.018], [-1.85, -0.25, zc + 0.008, 0.02]], M.peroxC, 8), discs([[-0.38, -2.38, zc + 0.004, 0.12]], M.lip, 20), discs([[0.25, 1.12, zc + 0.004, 0.055]], M.lyso, 12)))); }
  // canlandırma: Albumin kesecikleri Golgi'den sinüzoidal zara; safra asitleri sinüzoidal zardan kanalcığa
  const NA = 8, NBa = 8, alb = flow(g, NA, 0.05, 0xff7ad0), bac = flow(g, NBa, 0.045, 0x8dff4a);
  const AL = Array.from({ length: NA }, (_, i) => [i % 2 ? 1 : -1, -1.6 + rnd() * 3.2, i / NA]), BA = Array.from({ length: NBa }, (_, i) => [i % 2 ? -1 : 1, -1.8 + rnd() * 3.4, i / NBa]);
  const tick = t => {
    AL.forEach(([s, y, ph], i) => { const u = (t * 0.16 + ph) % 1; setAt(alb, i, s * (XC - 0.06) * u, 1.6 + (y - 1.6) * u, zf + 0.3, u > 0.97 ? 0 : 1); });
    BA.forEach(([s, y, ph], i) => { const u = (t * 0.14 + ph) % 1; setAt(bac, i, s * (XC - 0.06) * (1 - u), y + (YAB - 0.32 - y) * u, zf + 0.32, u > 0.97 ? 0 : 1); });
    alb.instanceMatrix.needsUpdate = bac.instanceMatrix.needsUpdate = true;
  };
  tick(0);
  items.nucleus = { at: V(-0.62, 0.5, zf + 0.235) };
  items.canaliculus = { at: V(0, YAB, zf - 0.02) };
  items.tight = { at: V(CR + 0.17, YAB, zf + 0.01) };
  items.sinusoidal = { at: V(XC + 0.13, -0.9, zf + 0.01) };
  items.rer = { at: V(-1.1, -1.35, zc + 0.003) };
  items.ser = { at: V(1.12, -0.42, zc) };
  items.glycogen = { at: V(1.1, -1.8, zc) };
  items.mito = { at: V(1.6, 0.62, zf + 0.12) };
  column(items, Object.keys(items), 3.4, -3.9, 3.9, zf);
  reserve(g, -2.95, 5.8, Y0, Y1);
  return { group: g, items, dir: V(0.2, 0.14, 1), tick };
}

// ---------------------------------------------------------------------------------------------------------------
// 5. basamak: Gallenwege und Gallenblase, safranın yolu yukarıdan aşağıya üç bantta (HE kesiti gibi). Üstte karaciğer:
// iki sıra hepatozit arasında Gallenkanälchen (yeşil), lobül kenarında Hering-Kanälchen (bir yanı hepatozit, öbür yanı
// küçük kübik Cholangiozyten), Periportalfeld'de Ductus interlobularis (kübik Cholangiozyten halkası; yanında V. ve A.
// interlobularis); sağda büyük bir safra kanalı (yüksek prizmatik epitel, kalın bağ dokusu, peribiliäre Drüsen). Ortada
// Gallenblasenwand: lümende safra, yüksek dallanan mukoza kıvrımları ve köprüleri (yüksek prizmatik epitel, Lamina
// propria), doğrudan altında gevşek düz kas demetleri (Muscularis mucosae ve Submukosa yok), Subserosa (yağ hücreleri,
// damar) ve Serosa; kas tabakasını aşıp Subserosa'ya uzanan Rokitansky-Aschoff-Sinus (içinde küçük taş). Altta Papilla
// duodeni major: Ductus choledochus ve Ductus pancreaticus Duodenum duvarından geçip Ampulla'da birleşir; çevrelerinde
// Sphincter Oddi halkaları. Duodenum mukozasındaki I-Zelle'den CCK (turuncu) iki oka: Gallenblase kasına (Kontraktion) ve
// sfinktere (Erschlaffung). Canlandırma: safra akışı (yeşil), pankreas salgısı (sarı), CCK (turuncu).
// ---------------------------------------------------------------------------------------------------------------
function bile() {
  const g = new THREE.Group(), items = {}, rnd = rng(43), Z = i => 0.004 + 0.004 * i;
  const M = {
    hep: flatMat(0xe7a0b2, 0.18), nuc: flatMat(0x4b2a7a, 0.2), sin: std(0xf8dde2, { emissive: 0.22 }), rbc: flatMat(0xd0352e, 0.24),
    can: flatMat(0x7cc23a, 0.34), bileL: flatMat(0xd2e27a, 0.32), chol: flatMat(0xa894dc, 0.24), cholN: flatMat(0x3c2470, 0.2),
    ct: std(0xf6e4ea, { emissive: 0.24 }), fib: flatMat(0xe2b2c6, 0.2), vW: flatMat(0x8a5ad6, 0.3), vL: flatMat(0xfbe9ef, 0.26), aW: flatMat(0xd7424e, 0.26),
    col: flatMat(0xe59ab8, 0.2), colN: flatMat(0x4b2a7a, 0.2), gland: flatMat(0xe8e0f4, 0.26), glandN: flatMat(0x5a3a8a, 0.2),
    lumGB: std(0xd6e07c, { emissive: 0.28 }), epi: flatMat(0xe597b0, 0.18), lp: flatMat(0xf8dfe6, 0.24), mus: flatMat(0xcf4f6a, 0.2), musN: flatMat(0x5a2a5a, 0.18), musCT: std(0xf3dce3, { emissive: 0.22 }),
    sub: std(0xf8ece2, { emissive: 0.22 }), fat: flatMat(0xfffdfb, 0.32), fatR: flatMat(0xe2c2b2, 0.2), ser: flatMat(0xe8a8ba, 0.2), stone: flatMat(0x4f5a18, 0.2),
    duoM: std(0xd65f78, { emissive: 0.2 }), sm: std(0xf6e6ea, { emissive: 0.22 }), muc: std(0xeab0c2, { emissive: 0.2 }), lumD: std(0xfbf3e8, { emissive: 0.26 }), brun: flatMat(0xe6dff2, 0.26),
    cbd: std(0x34b854, { emissive: 0.32 }), pd: std(0xf0c25a, { emissive: 0.32 }), amp: std(0x8cc24a, { emissive: 0.32 }), oddi: std(0xe0384e, { emissive: 0.3 }), oddiF: flatMat(0xe0384e, 0.3),
    icell: flatMat(0xf6efd4, 0.26), icG: flatMat(0xff9a2e, 0.4), cck: std(0xff9a2e, { emissive: 0.45 }), frame: basic(0x9aa3b2),
  };
  // --- Band A: karaciğer (y 1.72 .. 3.92) ---
  const YA0 = 1.72, YA1 = 3.92, DC = [0.02, 2.97], LC = [1.72, 2.8];
  { const hep = [], nu = [], sinR = [];
    for (const [y0, y1] of [[3.02, 3.6], [2.36, 2.92]]) for (const [x0, x1] of [[-2.95, -2.37], [-2.33, -1.75], [-1.71, -1.15]]) { hep.push([ellipse((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2, 24).map(([x, y]) => [Math.max(x0, Math.min(x1, x)), Math.max(y0, Math.min(y1, y))]), Z(1)]); nu.push([(x0 + x1) / 2 + 0.05, (y0 + y1) / 2 + (y0 > 3 ? 0.06 : -0.06), Z(2), 0.1]); }
    for (let k = 0; k < 9; k++) sinR.push([-2.85 + k * 0.3, k % 2 ? 3.78 : 2.18, Z(1), 0.045, 0.035]);
    g.add(block(new THREE.Group().add(plate([[-2.95, YA0], [-0.42, YA0], [-0.42, YA1], [-2.95, YA1]], -0.1, 0, M.sin), fans(hep, M.hep), discs(nu, M.nuc, 12), discs(sinR, M.rbc, 10),
      face([[-2.95, 2.935], [-1.15, 2.935], [-1.15, 3.005], [-2.95, 3.005]], Z(2), M.can)))); }
  // Hering-Kanälchen: üstte hepatozit, altta küçük kübik Cholangiozyten
  { const ch = [], cn = [];
    for (const [x0, x1] of [[-1.12, -0.87], [-0.85, -0.6], [-0.58, -0.36]]) { ch.push([[[x0, 2.6], [x1, 2.6], [x1, 2.88], [x0, 2.88]], Z(1)]); cn.push([(x0 + x1) / 2, 2.73, Z(2), 0.065]); }
    part(g, 'hering', fans([[ellipse(-0.82, 3.32, 0.3, 0.28, 24), Z(1)]], M.hep), discs([[-0.8, 3.36, Z(2), 0.1]], M.nuc, 12), fans(ch, M.chol), discs(cn, M.cholN, 12),
      face([[-1.15, 2.9], [-0.1, 2.9], [-0.1, 3.04], [-1.15, 3.04]], Z(3), M.bileL));
    items.hering = { at: V(-0.72, 2.75, Z(2)) }; }
  // Periportalfeld (bağlam) ve Ductus interlobularis (Cholangiozyten halkası)
  { const cells = [], cn = [];
    for (let k = 0; k < 10; k++) { const a0 = k * TAU / 10 + 0.02 + Math.PI / 10, a1 = (k + 1) * TAU / 10 - 0.02 + Math.PI / 10; if (Math.abs(((a0 + a1) / 2) - Math.PI) < 0.4) continue; cells.push([sector(DC[0], DC[1], 0.16, 0.37, a0, a1, 4), Z(2)]); const am = (a0 + a1) / 2; cn.push([DC[0] + 0.27 * Math.cos(am), DC[1] + 0.27 * Math.sin(am), Z(3), 0.05]); }
    g.add(block(new THREE.Group().add(plate([[-0.42, YA0], [0.47, YA0], [0.47, YA1], [-0.42, YA1]], -0.1, 0, M.ct), ring(0.0, 2.2, 0.27, 0.31, Z(1), M.vW, 30, 0.6), face(ellipse(0.0, 2.2, 0.27, 0.162, 30), Z(1), M.vL),
      discs([[-0.1, 2.2, Z(2), 0.05, 0.04], [0.05, 2.17, Z(2), 0.05, 0.04], [0.14, 2.24, Z(2), 0.05, 0.04]], M.rbc), ring(0.12, 3.62, 0.05, 0.11, Z(1), M.aW, 24),
      fuse([wire([[-0.38, 2.55], [-0.2, 2.6], [0.1, 2.52], [0.42, 2.58]], 0.008, M.fib, 12, 4, Z(1)), wire([[-0.38, 3.45], [-0.1, 3.38], [0.2, 3.42], [0.42, 3.36]], 0.008, M.fib, 12, 4, Z(1))], M.fib))));
    part(g, 'cholangio', fans(cells, M.chol), discs(cn, M.cholN, 12), face(ellipse(DC[0], DC[1], 0.16, 0.16, 24), Z(1), M.bileL));
    items.cholangio = { at: V(DC[0] + 0.27, DC[1] - 0.1, Z(3)) }; }
  // büyük safra kanalı: yüksek prizmatik epitel, bağ dokusu, peribiliäre Drüsen
  { const cells = [], cn = [], gl = [], gn = [], fb = [];
    for (let k = 0; k < 22; k++) { const a0 = k * TAU / 22 + 0.012, a1 = (k + 1) * TAU / 22 - 0.012, am = (a0 + a1) / 2; cells.push([sector(LC[0], LC[1], 0.56, 0.9, a0, a1, 3), Z(2)]); cn.push([LC[0] + 0.81 * Math.cos(am), LC[1] + 0.81 * Math.sin(am), Z(3), 0.024, 0.05, am]); }
    for (const [x, y] of [[0.75, 3.62], [2.68, 3.62], [2.7, 1.95], [0.78, 1.92]]) { gl.push([ellipse(x, y, 0.15, 0.13, 18), Z(2)]); for (let k = 0; k < 6; k++) { const a = k * TAU / 6; gn.push([x + 0.1 * Math.cos(a), y + 0.085 * Math.sin(a), Z(3), 0.022]); } }
    for (let k = 0; k < 5; k++) { const r = 0.96 + k * 0.035; fb.push(wire(ellipse(LC[0], LC[1], r, r * 0.97, 40).filter(([x, y]) => y < YA1 - 0.02 && y > YA0 + 0.02 && x < 2.93 && x > 0.55), 0.007, M.fib, 40, 3, Z(1))); }
    part(g, 'hepduct', plate([[0.55, YA0], [2.95, YA0], [2.95, YA1], [0.55, YA1]], -0.1, 0, M.ct), fans(cells, M.col), discs(cn, M.colN, 8), face(ellipse(LC[0], LC[1], 0.56, 0.56, 40), Z(1), M.bileL), fans(gl, M.gland), discs(gn, M.glandN, 8), fuse(fb, M.fib));
    g.add(textPlate('HCO₃⁻, H₂O', 0.15, LC[0], LC[1] + 0.05, Z(4), '#ffffff'));
    items.hepduct = { at: V(LC[0] + 0.69, LC[1] + 0.3, Z(3)) }; }
  g.add(thru(fuse([[[-2.95, YA0], [0.47, YA0], [0.47, YA1], [-2.95, YA1]], [[0.55, YA0], [2.95, YA0], [2.95, YA1], [0.55, YA1]]].flatMap(r => [...r, r[0]].slice(1).map((p, i) => rod(V(r[i][0], r[i][1], 0.03), V(p[0], p[1], 0.03), 0.012, M.frame, 4))), M.frame)));
  // --- Band B: Gallenblasenwand (y -1.92 .. 1.5) ---
  const YL = 1.5, YF = -0.05, YLP = -0.38, YM = -1.15, YS = -1.8, YB0 = -1.92;
  g.add(block(plate([[-2.95, YF], [2.95, YF], [2.95, YL], [-2.95, YL]], -0.1, 0, M.lumGB)));
  { const folds = [
      [[-2.45, YLP], [-2.5, 0.45], [-2.32, 0.95]], [[-1.6, YLP], [-1.55, 0.35]], [[-1.55, 0.35], [-1.85, 0.9]], [[-1.55, 0.35], [-1.2, 0.92]],
      [[-0.55, YLP], [-0.6, 0.5], [-0.45, 0.98]], [[0.35, YLP], [0.3, 0.4]], [[0.3, 0.4], [0.05, 0.92]], [[0.3, 0.4], [0.7, 0.88]],
      [[1.3, YLP], [1.25, 0.55], [1.42, 0.86]], [[2.35, YLP], [2.4, 0.5], [2.25, 0.86]], [[1.42, 0.86], [1.85, 0.92], [2.25, 0.86]]].map(p => path(p, 14));
    const epi = [], core = [], nu = [];
    for (const c of folds) { epi.push(face(band(c, 0.22), Z(1), M.epi)); core.push(face(band(c, 0.09), Z(2), M.lp)); for (const s of [-1, 1]) { const o = offsetPath(c, s * 0.125), L = lengthOf(o); for (let d = 0.05; d < L - 0.03; d += 0.065) { const [x, y, a] = along(o, d); if (y > YF + 0.12) nu.push([x, y, Z(3), 0.018, 0.04, a]); } } }
    for (let x = -2.9; x < 2.92; x += 0.065) nu.push([x, YF - 0.12, Z(3), 0.018, 0.04, Math.PI / 2]);
    part(g, 'gbmucosa', fuse(epi, M.epi), fuse(core, M.lp), plate([[-2.95, YLP], [2.95, YLP], [2.95, YF], [-2.95, YF]], -0.1, 0.0, M.lp), face([[-2.95, YF - 0.2], [2.95, YF - 0.2], [2.95, YF], [-2.95, YF]], Z(1), M.epi), discs(nu, M.colN, 7));
    items.gbmucosa = { at: V(-0.6, 0.5, Z(2)) }; }
  // Tunica muscularis: gevşek, çapraz düz kas demetleri, arada bağ dokusu
  { const bu = [], mn = [];
    for (let t = 0, n = 0; t < 400 && n < 22; t++) {
      const x = -2.8 + rnd() * 5.6, y = YM + 0.12 + rnd() * (YLP - YM - 0.24), lon = rnd() < 0.6, a = rnd() * Math.PI, rx = lon ? 0.3 : 0.12, ry = lon ? 0.07 : 0.1;
      if (Math.abs(x - 1.88) < 0.32) continue;
      if (bu.some(b => Math.hypot(b[0] - x, b[1] - y) < 0.34)) continue;
      bu.push([x, y, Z(1), rx, ry, lon ? a * 0.5 - 0.25 : 0]); n++;
      if (lon) for (let k = -2; k <= 2; k++) mn.push([x + Math.cos(a * 0.5 - 0.25) * k * 0.1, y + Math.sin(a * 0.5 - 0.25) * k * 0.1, Z(2), 0.008, 0.032, a * 0.5 - 0.25 + Math.PI / 2]);
      else for (let k = 0; k < 4; k++) mn.push([x + (rnd() - 0.5) * 0.12, y + (rnd() - 0.5) * 0.1, Z(2), 0.014]);
    }
    part(g, 'gbmuscle', plate([[-2.95, YM], [2.95, YM], [2.95, YLP], [-2.95, YLP]], -0.1, 0, M.musCT), discs(bu, M.mus, 16), discs(mn, M.musN, 6));
    items.gbmuscle = { at: V(bu[3][0], bu[3][1], Z(1)) }; }
  // Subserosa ve Serosa (bağlam)
  { const fat = [], fr = [];
    for (const [x, y, r] of [[-2.45, -1.5, 0.22], [-1.95, -1.42, 0.2], [-2.2, -1.65, 0.13], [0.9, -1.5, 0.2], [1.35, -1.55, 0.18], [2.5, -1.48, 0.22]]) { fr.push(ring(x, y, r - 0.02, r, Z(2), M.fatR, 22)); fat.push([ellipse(x, y, r - 0.02, r - 0.02, 22), Z(1)]); }
    g.add(block(new THREE.Group().add(plate([[-2.95, YS], [2.95, YS], [2.95, YM], [-2.95, YM]], -0.1, 0, M.sub), plate([[-2.95, YB0], [2.95, YB0], [2.95, YS], [-2.95, YS]], -0.1, 0, M.ser), fans(fat, M.fat), fuse(fr, M.fatR),
      ring(-0.6, -1.5, 0.08, 0.16, Z(1), M.aW, 24), face(ellipse(-0.6, -1.5, 0.08, 0.08, 16), Z(2), M.vL), ring(-0.05, -1.48, 0.18, 0.21, Z(1), M.vW, 24, 0.6), face(ellipse(-0.05, -1.48, 0.18, 0.108, 24), Z(2), M.vL),
      discs(Array.from({ length: 30 }, (_, i) => [-2.9 + i * 0.2, YS - 0.06, Z(1), 0.06, 0.014]), M.musN, 8))));
    g.add(textLeft('Subserosa', 0.15, -1.68, -1.66, Z(4)), textLeft('Serosa', 0.14, 2.2, -1.86, Z(4))); }
  // Rokitansky-Aschoff-Sinus: mukozanın kas tabakasını aşan cebi
  { const c = path([[1.88, YF + 0.02], [1.82, -0.55], [1.96, -0.98], [1.9, -1.28]], 20), B = [1.9, -1.42];
    part(g, 'rokitansky', face(band(c, 0.15), Z(5), M.epi), face(ellipse(B[0], B[1], 0.25, 0.2, 24), Z(5), M.epi), face(band(c, 0.065), Z(6), M.lumGB.clone()), face(ellipse(B[0], B[1], 0.15, 0.11, 20), Z(6), M.bileL),
      discs([[B[0] + 0.03, B[1] - 0.01, Z(7), 0.055, 0.045]], M.stone, 12), discs(offsetPath(c, 0.105).filter((_, i) => i % 2 === 0).concat(offsetPath(c, -0.105).filter((_, i) => i % 2 === 0)).map(([x, y]) => [x, y, Z(7), 0.018, 0.036, 0]), M.colN, 6));
    items.rokitansky = { at: V(B[0] - 0.12, B[1] - 0.06, Z(6)) }; }
  g.add(textLeft('Lumen (Galle)', 0.16, -2.9, 1.33, Z(4), '#4a5a10'));
  // --- Band C: Papilla duodeni major (y -3.9 .. -2.3) ---
  const YC1 = -2.3, YMU = -2.62, YSM = -2.94, YMC = -3.26, YV = -3.48, YC0 = -3.9;
  const papilla = loop([[-0.35, YMC + 0.02], [0.05, -3.55], [0.35, -3.76], [0.6, -3.84], [0.85, -3.76], [1.2, -3.55], [1.55, YMC + 0.02], [0.6, -3.1]], 40);
  { const vil = [], br = [];
    for (let x = -2.85; x < 2.9; x += 0.22) if (x < -0.45 || x > 1.62) vil.push([[[x - 0.07, YMC + 0.01], [x + 0.07, YMC + 0.01], [x + 0.05, YV + 0.03], [x, YV], [x - 0.05, YV + 0.03]], Z(1)]);
    for (let x = -2.7; x < 2.85; x += 0.38) if (x < -0.15 || x > 1.75) br.push([ellipse(x + (rnd() - 0.5) * 0.1, (YSM + YMU) / 2 + (rnd() - 0.5) * 0.08, 0.12, 0.09, 14), Z(1)]);
    g.add(block(new THREE.Group().add(plate([[-2.95, YC0], [2.95, YC0], [2.95, YV], [-2.95, YV]], -0.1, 0, M.lumD), plate([[-2.95, YMU], [2.95, YMU], [2.95, YC1], [-2.95, YC1]], -0.1, 0, M.duoM), plate([[-2.95, YSM], [2.95, YSM], [2.95, YMU], [-2.95, YMU]], -0.1, 0, M.sm),
      plate([[-2.95, YMC], [2.95, YMC], [2.95, YSM], [-2.95, YSM]], -0.1, 0, M.muc), fans(vil, M.muc), face(papilla, Z(1), M.muc), fans(br, M.brun))));
    g.add(textLeft('Duodenum', 0.17, -2.9, -3.72, Z(4)), textLeft('D. choledochus', 0.15, -1.1, -2.16, Z(4)), textLeft('D. pancreaticus', 0.15, 1.6, -2.16, Z(4))); }
  // Ductus choledochus, Ductus pancreaticus, Ampulla; çevrelerinde Sphincter Oddi
  const CBD = path([[0.05, YC1 + 0.12], [0.22, -2.62], [0.44, -3.1], [0.58, -3.45]], 20), PD = path([[1.55, YC1 + 0.12], [1.2, -2.66], [0.86, -3.1], [0.64, -3.45]], 20), AMP = [[0.6, -3.45], [0.6, -3.8]];
  { const zt = 0.06;
    g.add(block(new THREE.Group().add(wire(CBD.map(p => V(p[0], p[1], zt)), 0.1, M.cbd, 24, 10), wire(PD.map(p => V(p[0], p[1], zt)), 0.08, M.pd, 24, 10), wire(AMP.map(p => V(p[0], p[1], zt)), 0.12, M.amp, 6, 12), sphere(0.12, M.amp, 0.6, -3.45, zt))));
    const rings = [], flank = [];
    const ringAt = (c, u, r) => { const [x, y, a] = at01(c, u); const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 6, 20), M.oddi); t.position.set(x, y, zt); t.quaternion.setFromUnitVectors(V(0, 0, 1), V(Math.cos(a), Math.sin(a), 0)); return t; };
    for (const u of [0.42, 0.55, 0.68, 0.81, 0.94]) rings.push(ringAt(CBD, u, 0.14));
    for (const u of [0.55, 0.7, 0.85]) rings.push(ringAt(PD, u, 0.12));
    for (const u of [0.15, 0.45, 0.75]) rings.push(ringAt(AMP, u, 0.16));
    for (const [c, r, f0] of [[CBD, 0.1, 0.38], [PD, 0.08, 0.5]]) for (const s of [-1, 1]) flank.push(face(band(offsetPath(sub(c, f0, 1, 10), s * (r + 0.06)), 0.035), Z(4), M.oddiF));
    for (const s of [-1, 1]) flank.push(face(band(offsetPath([[0.6, -3.45], [0.6, -3.62], [0.6, -3.78]], s * 0.18), 0.04), Z(4), M.oddiF));
    part(g, 'oddi', fuse(rings, M.oddi), fuse(flank, M.oddiF));
    const [ox, oy, oa] = at01(CBD, 0.75); items.oddi = { at: V(ox - Math.sin(oa) * 0.16, oy + Math.cos(oa) * 0.16, Z(4)) }; }
  // I-Zelle ve CCK: Gallenblase kasına (Kontraktion) ve Sphincter Oddi'ye (Erschlaffung)
  const IC = [-2.1, -3.08], AR1 = path([[-2.08, -2.92], [-2.55, -2.5], [-2.74, -1.6], [-2.66, -1.0], [-2.42, -0.8]], 30), AR2 = path([[-1.96, -3.0], [-1.0, -2.82], [-0.08, -2.88]], 20);
  { const zc = 0.22, hd = c => { const a = c[c.length - 2], b = c[c.length - 1]; return head(b[0], b[1], Math.atan2(b[1] - a[1], b[0] - a[0]), zc, M.cck, 0.09, 0.22); };
    part(g, 'cck', face(ellipse(IC[0], IC[1], 0.1, 0.16, 20), Z(4), M.icell), discs([[IC[0] - 0.03, IC[1] - 0.1, Z(5), 0.022], [IC[0] + 0.03, IC[1] - 0.08, Z(5), 0.022], [IC[0], IC[1] - 0.04, Z(5), 0.02], [IC[0] + 0.01, IC[1] + 0.06, Z(5), 0.035, 0.03]], M.icG, 8),
      wire(AR1.map(p => V(p[0], p[1], zc)), 0.035, M.cck, 30, 6), hd(AR1), wire(AR2.map(p => V(p[0], p[1], zc)), 0.03, M.cck, 20, 6), hd(AR2), rod(V(-2.45, -2.06, zc - 0.03), V(-2.45, -2.06, zc + 0.03), 0.23, M.cck, 28));
    g.add(textPlate('CCK', 0.17, -2.45, -2.06, zc + 0.05, '#2a1a08'), textLeft('Kontraktion', 0.15, -2.25, -0.62, zc + 0.05, '#ffc27a'), textLeft('Erschlaffung', 0.15, -1.6, -2.62, zc + 0.05, '#ffc27a'));
    items.cck = { at: V(-2.45, -2.06, zc + 0.04) }; }
  // canlandırma: safra (Hering → Ductus; Choledochus → Ampulla → Duodenum), pankreas salgısı, CCK
  const nB = 12, nP = 4, nC = 9, bileD = flow(g, nB, 0.04, 0x5fff4a), panc = flow(g, nP, 0.04, 0xffe25a), cckD = flow(g, nC, 0.045, 0xffa33a);
  const PA = [[-2.9, 2.97], [-1.15, 2.97], [-0.15, 2.97], [DC[0], DC[1]]], PC = [...CBD, ...AMP.slice(1), [0.6, -3.88]], PP = [...PD, ...AMP.slice(1), [0.6, -3.88]];
  const tick = t => {
    for (let i = 0; i < nB; i++) { const top = i < 6, u = (t * (top ? 0.1 : 0.12) + (i % 6) / 6) % 1, [x, y] = at01(top ? PA : PC, u); setAt(bileD, i, x, y, top ? Z(5) : 0.2, u > 0.97 ? 0 : 1); }
    for (let i = 0; i < nP; i++) { const u = (t * 0.12 + i / nP + 0.08) % 1, [x, y] = at01(PP, u); setAt(panc, i, x, y, 0.2, u > 0.97 ? 0 : 1); }
    for (let i = 0; i < nC; i++) { const a = i < 6, u = (t * (a ? 0.14 : 0.18) + (a ? i / 6 : (i - 6) / 3)) % 1, [x, y] = at01(a ? AR1 : AR2, u); setAt(cckD, i, x, y, 0.3, u > 0.95 ? 0 : 1); }
    bileD.instanceMatrix.needsUpdate = panc.instanceMatrix.needsUpdate = cckD.instanceMatrix.needsUpdate = true;
  };
  tick(0);
  column(items, Object.keys(items), 3.4, -3.9, 3.9, Z(4));
  reserve(g, -2.95, 5.8, -3.9, 3.95);
  return { group: g, items, dir: V(0.16, 0.12, 1), tick };
}

// ---------------------------------------------------------------------------------------------------------------
// 6. basamak: Lebererkrankungen im Vergleich, preparat atlası gibi aynı büyütmede sekiz küçük HE alanı (2 sütun, 4 sıra).
// Normal (karşılaştırma; tıklanmaz): Zentralvene'ye ışınsal Leberzellbalken, köşede Periportalfeld. Steatose: hepatozitlerde
// büyük boş (yağ) vakuoller, çekirdek kenara itilmiş. Steatohepatitis: yağ, ballonierte Hepatozyten, içlerinde
// Mallory-Denk-Körper, çevrelerinde Granulozyten, Zone 3'te perizelluläre Fibrose (mavi). Virushepatitis: lobül içi
// lenfositler, Councilman-Körper, Periportalfeld'de yoğun infiltrat ve Grenzlamelle'yi aşan Interface-Hepatitis. Zirrhose:
// bağ dokusu septaları (lenfositler, Neoduktuli) arasında Zentralvene'siz Regeneratknoten. Cholestase: Zone 3'te
// Gallethromben, hepatozitlerde safra pigmenti, pigment yutmuş Kupffer-Zellen. Stauungsleber: genişlemiş, kanla dolu
// Zentralvene ve sinüzoidler, Zone 3'te atrofik / nekrotik hepatozitler, Zone 2'de yağlanma. HCC: kalın trabeküller,
// atipik çekirdekler, eşlik edensiz arterler, Pseudoglandula (safra tıkacıyla), Periportalfeld yok.
// ---------------------------------------------------------------------------------------------------------------
function disease() {
  const g = new THREE.Group(), items = {}, rnd = rng(71);
  const M = {
    bg: std(0xf7e1e6, { emissive: 0.24 }), sinB: flatMat(0xf7e1e6, 0.24), hep: flatMat(0xe596ad, 0.18), hepL: flatMat(0xf2c2d0, 0.22), nuc: flatMat(0x4b2a7a, 0.2), rbc: flatMat(0xd2362f, 0.24),
    cvW: flatMat(0xc58aa8, 0.22), cvL: flatMat(0xfcf2f4, 0.26), pf: flatMat(0xf4dce6, 0.24), vW: flatMat(0x9f7ccf, 0.26), aW: flatMat(0xd8505c, 0.24), dE: flatMat(0xb9a0d8, 0.22), lum: flatMat(0xfcf2f4, 0.26),
    fat: flatMat(0xffffff, 0.36), ball: flatMat(0xfbeef2, 0.3), ballG: flatMat(0xeec0cf, 0.22), mdb: flatMat(0xc81e5a, 0.3), neut: flatMat(0x3a1c66, 0.2), fibB: flatMat(0x5f86d6, 0.3),
    lym: flatMat(0x2c1a5c, 0.18), cb: flatMat(0xe8306e, 0.32), halo: flatMat(0xfdf3f6, 0.32),
    sept: flatMat(0xe2b4c8, 0.22), fibL: flatMat(0xc98aa8, 0.2), node: flatMat(0xf7e1e6, 0.24),
    plug: flatMat(0x5f6a12, 0.25), pig: flatMat(0x9a7224, 0.22), kup: flatMat(0xb98328, 0.3),
    cong: flatMat(0xbf3440, 0.22), nec: flatMat(0xeec3cf, 0.22), pyk: flatMat(0x2a1040, 0.15),
    tum: flatMat(0xd88cb0, 0.18), tumN: flatMat(0x34155e, 0.2), nlR: flatMat(0xc0306a, 0.3), sinT: flatMat(0xf8e3e8, 0.26), endN: flatMat(0x5a3a8a, 0.2), art: flatMat(0xcf4050, 0.24), bileP: flatMat(0x6f8a18, 0.3),
    frame: basic(0x9aa3b2),
  };
  const PW = 2.8, PH = 1.85, COLS = [-1.55, 1.5], ROWS = [2.95, 0.98, -0.98, -2.95], Z = i => 0.004 + 0.004 * i;
  const panel = (col, row) => { const cx = COLS[col], cy = ROWS[row]; return { cx, cy, x0: cx - PW / 2, x1: cx + PW / 2, y0: cy - PH / 2, y1: cy + PH / 2 }; };
  const inP = (P, x, y, m = 0) => x > P.x0 + m && x < P.x1 - m && y > P.y0 + m && y < P.y1 - m;
  // bir panelin parçaları malzemeye göre toplanır, sonunda tek grupta birleşir
  const build = (key, P, caption, fill) => {
    const Pk = {}, Dk = {}, Fk = {};
    const poly = (k, pts, i) => { const q = clipRect(pts, P.x0, P.x1, P.y0, P.y1); if (q.length > 2) (Pk[k] ||= []).push([q, Z(i)]); };
    const dot = (k, x, y, i, rx, ry = rx, rot = 0) => { if (inP(P, x, y, Math.max(rx, ry))) (Dk[k] ||= []).push([x, y, Z(i), rx, ry, rot]); };
    const put = (k, m) => (Fk[k] ||= []).push(m);
    put('bg', plate([[P.x0, P.y0], [P.x1, P.y0], [P.x1, P.y1], [P.x0, P.y1]], -0.12, 0, M.bg));
    fill({ poly, dot, put });
    const ms = [...Object.entries(Fk).map(([k, l]) => fuse(l, M[k])), ...Object.entries(Pk).map(([k, l]) => fans(l, M[k])), ...Object.entries(Dk).map(([k, l]) => discs(l, M[k], 9))];
    const grp = new THREE.Group().add(...ms); g.add(key ? tag(grp, key) : block(grp));
    const fr = [[P.x0, P.y0], [P.x1, P.y0], [P.x1, P.y1], [P.x0, P.y1], [P.x0, P.y0]];
    g.add(thru(fuse(fr.slice(1).map((p, i) => rod(V(fr[i][0], fr[i][1], 0.03), V(p[0], p[1], 0.03), 0.018, M.frame, 4)), M.frame)));
    g.add(textLeft(caption, 0.24, P.x0 + 0.08, P.y1 - 0.18, 0.06));
    // etiket noktası: aynı sıradaki sol alan aşağıda, sağ alan yukarıda (sütundaki çizgiler kesişmesin)
    if (key) items[key] = { at: P.cx < 0 ? V(P.cx + 0.85, P.cy - 0.45, Z(2)) : V(P.cx + 0.62, P.cy + 0.3, Z(2)) };
  };
  // Zentralvene'ye ışınsal hepatozit hücreleri: [{ q, c, r, th, hw, len }]
  const cords = (P, cv, { hw = 0.055, len = 0.17, gap = 0.026, r0 = 0.17, n = 18, avoid = () => false } = {}) => {
    const out = [], st = TAU / n, tiers = [[n, r0, 0], [n, r0 + 0.42, 0.5], [2 * n, r0 + 0.9, 0.5], [4 * n, r0 + 1.5, 0.5]];
    const spacing = r => (r < r0 + 0.42 ? r * st : r < r0 + 0.9 ? r * st / 2 : r < r0 + 1.5 ? r * st / 4 : r * st / 8);
    for (const [m, ra, off] of tiers) for (let k = 0; k < m; k++) {
      const th0 = (k + off) * TAU / m;
      // ışın başına rastgele başlangıç ve hücre boyu: hücre sınırları halka çizmesin
      for (let r = ra + rnd() * len * 0.7, L = len; r < 2.6; r += L) {
        L = len * (0.8 + rnd() * 0.4);
        const th = th0 + (rnd() - 0.5) * 0.06, ux = Math.cos(th), uy = Math.sin(th), nx = -uy, ny = ux, a = r, b = r + L - gap, rm = (a + b) / 2;
        const h = Math.min(hw, 0.32 * spacing(rm)) * (0.85 + rnd() * 0.3), cx = cv[0] + ux * rm, cy = cv[1] + uy * rm;
        if (!inP(P, cx, cy, -0.06) || avoid(cx, cy)) continue;
        out.push({ q: [[cv[0] + ux * a + nx * h, cv[1] + uy * a + ny * h], [cv[0] + ux * b + nx * h, cv[1] + uy * b + ny * h], [cv[0] + ux * b - nx * h, cv[1] + uy * b - ny * h], [cv[0] + ux * a - nx * h, cv[1] + uy * a - ny * h]], c: [cx, cy], r: rm, th, hw: h, len: b - a });
      }
    }
    return out;
  };
  const cv = (dot, poly, c, r = 0.14, full = false) => { poly('cvW', ellipse(c[0], c[1], r, r, 28), 2); poly('cvL', ellipse(c[0], c[1], r * 0.8, r * 0.8, 28), 3); const n = full ? 18 : 3; for (let k = 0; k < n; k++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * r * 0.65; dot('rbc', c[0] + d * Math.cos(a), c[1] + d * Math.sin(a), 4, 0.03, 0.03); } };
  const pfAt = (dot, poly, p, rr, infl = 0) => {
    poly('pf', loop(ellipse(p[0], p[1], rr, rr * 0.9, 9).map(([x, y]) => [p[0] + (x - p[0]) * (0.85 + rnd() * 0.3), p[1] + (y - p[1]) * (0.85 + rnd() * 0.3)]), 36), 2);
    poly('vW', ellipse(p[0] - rr * 0.2, p[1] + rr * 0.15, rr * 0.38, rr * 0.25, 22), 3); poly('lum', ellipse(p[0] - rr * 0.2, p[1] + rr * 0.15, rr * 0.33, rr * 0.2, 22), 4); dot('rbc', p[0] - rr * 0.2, p[1] + rr * 0.15, 5, 0.025);
    poly('aW', ellipse(p[0] + rr * 0.35, p[1] - rr * 0.25, rr * 0.15, rr * 0.15, 14), 3); poly('lum', ellipse(p[0] + rr * 0.35, p[1] - rr * 0.25, rr * 0.06, rr * 0.06, 10), 4);
    poly('dE', ellipse(p[0] - rr * 0.15, p[1] - rr * 0.42, rr * 0.18, rr * 0.18, 14), 3); poly('lum', ellipse(p[0] - rr * 0.15, p[1] - rr * 0.42, rr * 0.07, rr * 0.07, 10), 4);
    for (let k = 0; k < infl; k++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * rr * 0.95; dot('lym', p[0] + d * Math.cos(a), p[1] + d * Math.sin(a), 6, 0.024); }
  };
  const sinusRBC = (dot, cells, n, i = 1) => { for (let k = 0; k < n && cells.length; k++) { const c = cells[Math.floor(rnd() * cells.length)], s = (rnd() < 0.5 ? -1 : 1) * (c.hw + 0.035); dot('rbc', c.c[0] - Math.sin(c.th) * s, c.c[1] + Math.cos(c.th) * s, i, 0.026, 0.026); } };
  const drawCells = (poly, dot, cells, { mat = 'hep', nuc = true, i = 1 } = {}) => { for (const c of cells) { poly(mat, c.q, i); if (nuc) dot('nuc', c.c[0], c.c[1], i + 1, 0.032); } };
  // 1. Normal (karşılaştırma, tıklanmaz)
  { const P = panel(0, 0), C = [P.cx - 0.45, P.cy + 0.08], PF = [P.x1 - 0.4, P.y0 + 0.38];
    build(null, P, 'Normal', ({ poly, dot }) => { const cs = cords(P, C, { avoid: (x, y) => Math.hypot(x - PF[0], y - PF[1]) < 0.4 }); drawCells(poly, dot, cs); sinusRBC(dot, cs, 40); cv(dot, poly, C); pfAt(dot, poly, PF, 0.36); }); }
  // 2. Steatose: makrovesiküler, çekirdek kenarda
  { const P = panel(1, 0), C = [P.cx - 0.35, P.cy + 0.05];
    build('steatosis', P, 'Steatose', ({ poly, dot }) => {
      const cs = cords(P, C, { hw: 0.078, len: 0.215, n: 14 });
      for (const c of cs) {
        poly('hep', c.q, 1);
        if (rnd() < 0.64 && c.r > 0.3) { const fr = Math.min(c.hw * 1.18, c.len * 0.56); dot('fat', c.c[0], c.c[1], 3, fr); const s = rnd() < 0.5 ? -1 : 1; dot('nuc', c.c[0] - Math.sin(c.th) * s * fr * 0.93, c.c[1] + Math.cos(c.th) * s * fr * 0.93, 4, 0.045, 0.014, c.th); }
        else dot('nuc', c.c[0], c.c[1], 2, 0.034);
      }
      sinusRBC(dot, cs, 25); cv(dot, poly, C);
    }); }
  // 3. Steatohepatitis: Ballonierung, Mallory-Denk-Körper, Granulozyten, perizelluläre Fibrose
  { const P = panel(0, 1), C = [P.cx + 0.1, P.cy];
    build('steatohep', P, 'Steatohepatitis', ({ poly, dot, put }) => {
      const cs = cords(P, C), balloons = [];
      for (const c of cs) {
        if (c.r > 0.3 && c.r < 1.0 && balloons.length < 5 && rnd() < 0.09 && balloons.every(b => Math.hypot(b.c[0] - c.c[0], b.c[1] - c.c[1]) > 0.45)) { balloons.push(c); continue; }
        poly('hep', c.q, 1);
        if (rnd() < 0.25) { const fr = Math.min(c.hw * 1.05, c.len * 0.5); dot('fat', c.c[0], c.c[1], 3, fr); dot('nuc', c.c[0] - Math.sin(c.th) * fr * 0.9, c.c[1] + Math.cos(c.th) * fr * 0.9, 4, 0.03, 0.012, c.th); }
        else dot('nuc', c.c[0], c.c[1], 2, 0.03);
        if (c.r < 0.7 && rnd() < 0.4) { const s = rnd() < 0.5 ? -1 : 1, o = [-Math.sin(c.th) * s * (c.hw + 0.012), Math.cos(c.th) * s * (c.hw + 0.012)], u = [Math.cos(c.th) * c.len * 0.45, Math.sin(c.th) * c.len * 0.45]; put('fibB', seg2([c.c[0] + o[0] - u[0], c.c[1] + o[1] - u[1]], [c.c[0] + o[0] + u[0], c.c[1] + o[1] + u[1]], 0.0065, Z(4), M.fibB)); }
      }
      balloons.forEach((b, i) => {
        dot('ball', b.c[0], b.c[1], 3, 0.15, 0.14); for (let k = 0; k < 10; k++) { const a = rnd() * TAU, d = rnd() * 0.12; dot('ballG', b.c[0] + d * Math.cos(a), b.c[1] + d * Math.sin(a), 4, 0.012); }
        dot('nuc', b.c[0] + 0.06, b.c[1] + 0.05, 5, 0.035);
        if (i < 3) { put('mdb', wire(Array.from({ length: 7 }, (_, k) => [b.c[0] - 0.08 + k * 0.025, b.c[1] - 0.04 + 0.035 * Math.sin(k * 1.7 + i)]), 0.013, M.mdb, 20, 4, Z(6)));
          for (let k = 0; k < 5; k++) { const a = k * TAU / 5 + rnd(), x = b.c[0] + 0.2 * Math.cos(a), y = b.c[1] + 0.19 * Math.sin(a); for (let q = 0; q < 3; q++) dot('neut', x + 0.016 * Math.cos(q * 2.1), y + 0.016 * Math.sin(q * 2.1), 6, 0.012); } }
      });
      sinusRBC(dot, cs, 25); cv(dot, poly, C);
    }); }
  // 4. Virushepatitis: lobül içi lenfositler, Councilman-Körper, Interface-Hepatitis
  { const P = panel(1, 1), C = [P.cx - 0.45, P.cy - 0.1], PF = [P.x1 - 0.45, P.y1 - 0.45];
    build('hepatitis', P, 'Virushepatitis', ({ poly, dot }) => {
      const cs = cords(P, C, { avoid: (x, y) => Math.hypot(x - PF[0], y - PF[1]) < 0.42 }), cb = [];
      for (const c of cs) { if (c.r > 0.4 && cb.length < 4 && rnd() < 0.05) { cb.push(c); continue; } poly('hep', c.q, 1); dot('nuc', c.c[0], c.c[1], 2, 0.032); }
      for (const c of cb) { dot('halo', c.c[0], c.c[1], 3, 0.075); dot('cb', c.c[0], c.c[1], 4, 0.05); }
      for (let f = 0; f < 3; f++) { const c = cs[Math.floor(rnd() * cs.length)]; for (let k = 0; k < 7; k++) dot('lym', c.c[0] + (rnd() - 0.5) * 0.2, c.c[1] + (rnd() - 0.5) * 0.2, 5, 0.024); }
      for (let k = 0; k < 18; k++) { const c = cs[Math.floor(rnd() * cs.length)]; dot('lym', c.c[0] + Math.sin(c.th) * (c.hw + 0.035), c.c[1] - Math.cos(c.th) * (c.hw + 0.035), 5, 0.024); }
      pfAt(dot, poly, PF, 0.4, 34);
      for (let k = 0; k < 18; k++) { const a = Math.PI + (rnd() - 0.2) * 1.9, d = 0.42 + rnd() * 0.22; dot('lym', PF[0] + d * Math.cos(a), PF[1] + d * Math.sin(a), 6, 0.024); }
      sinusRBC(dot, cs, 22); cv(dot, poly, C);
    }); }
  // 5. Zirrhose: Regeneratknoten (Zentralvene'siz), bağ dokusu septaları, lenfositler, Neoduktuli
  { const P = panel(0, 2);
    build('cirrhosis', P, 'Zirrhose', ({ poly, dot, put }) => {
      poly('sept', [[P.x0, P.y0], [P.x1, P.y0], [P.x1, P.y1], [P.x0, P.y1]], 0);
      const NODES = [[P.cx - 0.85, P.cy + 0.22, 0.5, 0.45], [P.cx + 0.12, P.cy - 0.32, 0.55, 0.44], [P.cx + 0.98, P.cy + 0.36, 0.45, 0.42], [P.cx - 0.05, P.cy + 0.62, 0.32, 0.22], [P.cx - 1.05, P.cy - 0.62, 0.3, 0.22], [P.cx + 1.05, P.cy - 0.62, 0.3, 0.2]];
      const polys = NODES.map(([x, y, rx, ry]) => loop(ellipse(x, y, rx, ry, 9).map(([px, py]) => [x + (px - x) * (0.85 + rnd() * 0.3), y + (py - y) * (0.85 + rnd() * 0.3)]), 40));
      // düğüm içi: kıvrımlı, iki hücre kalınlığında plakalar (sıralar arasında sinüzoid), Zentralvene yok
      polys.forEach((pl, i) => {
        poly('node', pl, 1);
        const [x, y] = NODES[i], a = rnd() * Math.PI;
        for (let v = -0.62, row = 0; v <= 0.62; v += (row % 2 ? 0.115 : 0.085), row++) for (let u = -0.75 + rnd() * 0.05; u <= 0.75; u += 0.1 + rnd() * 0.02) {
          const b = a + 0.35 * Math.sin(u * 3 + i + v * 2), ca = Math.cos(b), sa = Math.sin(b);
          const px = x + u * Math.cos(a) - v * Math.sin(a) + 0.05 * Math.sin(u * 4 + i), py = y + u * Math.sin(a) + v * Math.cos(a) + 0.04 * Math.sin(u * 5 + i);
          const w = 0.046, h = 0.036;
          if (![[w, h], [-w, h], [w, -h], [-w, -h]].every(([dx, dy]) => inside(pl, px + dx * ca - dy * sa, py + dx * sa + dy * ca))) continue;
          poly('hep', [[-w, -h], [w, -h], [w, h], [-w, h]].map(([dx, dy]) => [px + dx * ca - dy * sa, py + dx * sa + dy * ca]), 2); dot('nuc', px + (rnd() - 0.5) * 0.02, py, 3, 0.022 + rnd() * 0.008);
        }
      });
      const inNode = (x, y) => polys.some(pl => inside(pl, x, y));
      for (let k = 0; k < 40; k++) { const pts = []; let x = P.x0 + rnd() * PW, y = P.y0 + rnd() * PH, a = rnd() * TAU; for (let q = 0; q < 8; q++) { pts.push([x, y]); a += (rnd() - 0.5) * 0.8; x += Math.cos(a) * 0.08; y += Math.sin(a) * 0.08; } if (pts.every(([px, py]) => inP(P, px, py, 0.02) && !inNode(px, py))) put('fibL', wire(pts, 0.009, M.fibL, 14, 4, Z(1))); }
      for (let t = 0, n = 0; t < 600 && n < 50; t++) { const x = P.x0 + rnd() * PW, y = P.y0 + rnd() * PH; if (!inNode(x, y) && !inNode(x + 0.03, y) && !inNode(x - 0.03, y)) { dot('lym', x, y, 2, 0.022); n++; } }
      for (let t = 0, n = 0; t < 400 && n < 7; t++) { const x = P.x0 + rnd() * PW, y = P.y0 + rnd() * PH; if ([[0, 0], [0.07, 0], [-0.07, 0], [0, 0.07], [0, -0.07]].every(([dx, dy]) => !inNode(x + dx, y + dy) && inP(P, x + dx, y + dy, 0.02))) { poly('dE', ellipse(x, y, 0.05, 0.04, 12), 2); poly('lum', ellipse(x, y, 0.018, 0.015, 8), 3); n++; } }
    }); }
  // 6. Cholestase: Gallethromben (Zone 3), safra pigmenti, pigmentli Kupffer-Zellen
  { const P = panel(1, 2), C = [P.cx + 0.3, P.cy - 0.05], PF = [P.x0 + 0.42, P.y1 - 0.42];
    build('cholestasis', P, 'Cholestase', ({ poly, dot }) => {
      const cs = cords(P, C, { avoid: (x, y) => Math.hypot(x - PF[0], y - PF[1]) < 0.4 });
      for (const c of cs) {
        const z3 = c.r < 0.85, pale = z3 && rnd() < 0.12;
        poly(pale ? 'hepL' : 'hep', c.q, 1); dot('nuc', c.c[0], c.c[1], 2, 0.03);
        if (z3 && rnd() < 0.5) for (let k = 0; k < 3; k++) dot('pig', c.c[0] + (rnd() - 0.5) * c.len * 0.7, c.c[1] + (rnd() - 0.5) * c.len * 0.7, 3, 0.011);
        if (z3 && rnd() < 0.42) { const r = c.r - c.len / 2 - 0.013; dot('plug', C[0] + Math.cos(c.th) * r, C[1] + Math.sin(c.th) * r, 4, 0.024, 0.036, c.th); }
      }
      for (let k = 0; k < 7; k++) { const c = cs[Math.floor(rnd() * cs.length)]; if (c.r < 1.1) dot('kup', c.c[0] + Math.sin(c.th) * (c.hw + 0.035), c.c[1] - Math.cos(c.th) * (c.hw + 0.035), 5, 0.032, 0.045, c.th); }
      sinusRBC(dot, cs, 20); cv(dot, poly, C); pfAt(dot, poly, PF, 0.36);
    }); }
  // 7. Stauungsleber: kanla dolu Zentralvene ve sinüzoidler, Zone 3 nekrozu, Zone 2'de yağlanma
  { const P = panel(0, 3), C = [P.cx - 0.3, P.cy], PF = [P.x1 - 0.38, P.y0 + 0.38], R3 = 0.78;
    build('congestion', P, 'Stauungsleber', ({ poly, dot }) => {
      poly('cong', loop(ellipse(C[0], C[1], R3, R3 * 0.92, 10).map(([x, y]) => [C[0] + (x - C[0]) * (0.88 + rnd() * 0.24), C[1] + (y - C[1]) * (0.88 + rnd() * 0.24)]), 40), 0);
      const cs = cords(P, C, { r0: 0.26, avoid: (x, y) => Math.hypot(x - PF[0], y - PF[1]) < 0.4 });
      for (const c of cs) {
        if (c.r < R3) { const s = 0.5, q = c.q.map(([x, y]) => [c.c[0] + (x - c.c[0]) * s, c.c[1] + (y - c.c[1]) * s]); poly('nec', q, 1); if (rnd() < 0.35) dot('pyk', c.c[0], c.c[1], 2, 0.016); }
        else { poly('hep', c.q, 1); if (c.r < R3 + 0.35 && rnd() < 0.4) { const fr = Math.min(c.hw * 0.7, 0.04); dot('fat', c.c[0] + 0.02, c.c[1], 3, fr); } dot('nuc', c.c[0], c.c[1], 2, 0.03); }
      }
      for (let k = 0; k < 90; k++) { const a = rnd() * TAU, d = 0.22 + Math.sqrt(rnd()) * (R3 - 0.25); dot('rbc', C[0] + d * Math.cos(a), C[1] + d * Math.sin(a), 3, 0.028); }
      sinusRBC(dot, cs.filter(c => c.r >= R3), 14); cv(dot, poly, C, 0.24, true); pfAt(dot, poly, PF, 0.36);
    }); }
  // 8. HCC: kalın trabeküller, atipik çekirdekler, eşlik edensiz arterler, Pseudoglandula
  { const P = panel(1, 3);
    build('hcc', P, 'HCC', ({ poly, dot, put }) => {
      for (let y = P.y0 + 0.02; y < P.y1; y += 0.15) for (let x = P.x0 + ((Math.round((y - P.y0) / 0.15) % 2) ? 0.08 : 0); x < P.x1; x += 0.17) {
        const jx = x + (rnd() - 0.5) * 0.04, jy = y + (rnd() - 0.5) * 0.04, w = 0.068 + rnd() * 0.02, h = 0.058 + rnd() * 0.016, t = (rnd() - 0.5) * 0.5, ct = Math.cos(t), st = Math.sin(t);
        poly('tum', [[-w, -h], [w, -h], [w, h], [-w, h]].map(([dx, dy]) => [jx + dx * ct - dy * st, jy + dx * st + dy * ct]), 1);
        const r = 0.03 + rnd() * 0.03; dot('tumN', jx + (rnd() - 0.5) * 0.04, jy, 2, r, r * (0.8 + rnd() * 0.4), rnd() * 3); if (rnd() < 0.6) dot('nlR', jx, jy + 0.005, 3, 0.011);
      }
      // sinüzoid benzeri kanallar: düzensiz, yer yer birbirine bağlanan; aralarında 3-5 hücre kalınlığında trabeküller
      const ch = [], cl = c => c.map(([x, y]) => [Math.min(P.x1, Math.max(P.x0, x)), Math.min(P.y1, Math.max(P.y0, y))]);
      for (let k = 0; k < 5; k++) {
        const y = P.y0 + 0.18 + k * 0.38 + (rnd() - 0.5) * 0.1, sl = (rnd() - 0.5) * 0.35, f = 1.6 + rnd() * 1.8, ph = rnd() * 6, pts = [];
        for (let x = P.x0 - 0.05; x <= P.x1 + 0.06; x += 0.14) pts.push([x, y + 0.11 * Math.sin(x * f + ph) + 0.05 * Math.sin(x * 5.3 + ph) + (x - P.cx) * sl]);
        ch.push(cl(path(pts, 30)));
      }
      for (let k = 0; k < 4; k++) { const a = ch[k][6 + k * 5], b = ch[k + 1][8 + k * 5]; ch.push(cl(path([a, [(a[0] + b[0]) / 2 + 0.08, (a[1] + b[1]) / 2], b], 8))); }
      for (const c of ch) { put('sinT', face(band(c, 0.042), Z(4), M.sinT)); const L = lengthOf(c); for (let d = 0.1; d < L; d += 0.3) { const [x, y, a] = along(c, d); dot('endN', x, y, 5, 0.04, 0.012, a); } }
      for (const [x, y] of [[P.cx - 0.7, ch[2][9][1] + 0.01], [P.cx + 0.85, ch[1][24][1]]]) { poly('art', ellipse(x, y, 0.09, 0.08, 18), 6); poly('lum', ellipse(x, y, 0.04, 0.035, 12), 7); dot('rbc', x, y, 8, 0.02); }
      { const x = P.cx + 0.2, y = (ch[3][15][1] + ch[2][15][1]) / 2; poly('lum', ellipse(x, y, 0.07, 0.06, 16), 6); dot('bileP', x, y, 7, 0.04, 0.035); for (let k = 0; k < 7; k++) { const a = k * TAU / 7; dot('tumN', x + 0.12 * Math.cos(a), y + 0.1 * Math.sin(a), 7, 0.035, 0.05, a); } }
    }); }
  column(items, Object.keys(items), 3.4, -3.9, 3.9, 0.06);
  reserve(g, -2.95, 5.8, -3.9, 3.9);
  return { group: g, items, dir: V(0.12, 0.1, 1) };
}

// basamak anahtarı -> kurucu (sıra verideki sırayla aynı)
export const SCENES = {
  // 1. Leber: Aufbau, Gefäße und Gallenwege (ca. 15 cm)
  overview,
  // 2. Leberläppchen (ca. 1,5 mm)
  lobule,
  // 3. Sinusoid und Disse-Raum (ca. 30 µm)
  sinusoid,
  // 4. Hepatozyt (ca. 25 µm)
  hepatocyte,
  // 5. Gallenwege und Gallenblase (ca. 2 mm)
  bile,
  // 6. Lebererkrankungen im Vergleich (ca. 1 mm)
  disease,
};

// sahne etiketlerinin kısa adları (öğe anahtarı -> ad); olmayanlarda verideki ad (la, yoksa de) kullanılır; 30 karakteri
// aşan ad ilk ' (' yerinden kesilir. Dar ekranda (375 px) etiket sütunu sahneyi örtmesin diye adlar kısa tutulur (en çok
// ~27 karakter); tam ad paneldeki listede görünür.
export const LAB = {
  capsule: 'Glisson-Kapsel', segments: 'Lappen, Segmente', portal: 'V. portae', artery: 'A. hepatica propria', hepvein: 'Vv. hepaticae', duct: 'Extrahepat. Gallenwege', gallbladder: 'Gallenblase', lobule: 'Leberläppchen',
  central: 'V. centralis', portalfield: 'Periportalfeld', vint: 'V. interlobularis', aint: 'A. interlobularis', dint: 'Ductus interlobularis', plates: 'Leberzellbalken', classic: 'Klassisches Läppchen', portallob: 'Portalläppchen', acinus: 'Azinus (Rappaport)',
  endo: 'Fenestriertes Endothel', kupffer: 'Kupffer-Zelle', ito: 'Ito-Zelle', pit: 'Pit-Zelle', disse: 'Disse-Raum', microvilli: 'Mikrovilli', hepatocyte: 'Hepatozyt', blood: 'Mischblut',
  nucleus: 'Zellkern', canaliculus: 'Gallenkanälchen', tight: 'Tight Junctions', sinusoidal: 'Sinusoidale Membran', rer: 'Raues ER', ser: 'Glattes ER', glycogen: 'Glykogen', mito: 'Mitochondrien',
  hering: 'Hering-Kanälchen', cholangio: 'Cholangiozyten', hepduct: 'Größere Gallengänge', gbmucosa: 'Gallenblasenschleimhaut', gbmuscle: 'Tunica muscularis', rokitansky: 'Rokitansky-Aschoff-Sinus', cck: 'Cholezystokinin', oddi: 'Sphincter Oddi',
  steatosis: 'Steatosis hepatis', steatohep: 'Steatohepatitis', hepatitis: 'Virushepatitis', cirrhosis: 'Leberzirrhose', cholestasis: 'Cholestase', congestion: 'Stauungsleber', hcc: 'HCC',
};

// sahnenin neyi çizdiğine dair kısa not (basamak anahtarı -> Türkçe metin): çizim verideki anlatımdan dar olduğunda;
// panelde basamağın giriş yazısının altında görünür
export const DRAWN = {
  overview: `Karaciğer önden çizildi (hastanın sağ lobu ekranda solda). Damarlar ve safra yolları karaciğer saydammış gibi önde gösterildi; gerçekte V. portae, A. hepatica ve safra yolları alt (visseral) yüzdeki Porta hepatis'ten girer, Vv. hepaticae ve V. cava inferior arka yüzdedir. Segment sınırları şematiktir: üç V. hepatica düzlemi V. cava'ya doğru açılan bir yelpaze, portal düzlem yatay bir çizgi olarak çizildi; VI. ve VII. segment büyük ölçüde arka yüzdedir, I. segment (Lobus caudatus) arkada V. cava'nın önündedir ve V. cava'nın altında küçük bir alanla simgelendi. Glisson-Kapsel organın kenarında şerit ve sol lobun köşesinde kaldırılmış bir parça olarak gösterildi; Peritoneum ve Area nuda çizilmedi. Damarlar atlas renk koduyla: V. portae mor, A. hepatica kırmızı, Vv. hepaticae mavi, safra yolları yeşil. Alttaki pencere, III. segmentteki altın altıgenle işaretlenen yerin büyütülmüş kesitidir: solda insan karaciğeri (lobül sınırları yalnız Periportalfeld'lerden tahmin edilir), sağda karşılaştırma için domuz karaciğeri (belirgin interlobuläre Septen).`,
  lobule: `Lobüller düzgün altıgen olarak çizildi; gerçekte biçimleri düzensizdir ve köşelerin hepsinde Periportalfeld yoktur. Hücre plakaları az sayıda ve büyük hücreyle simgelendi; alttaki Periportalfeld görünsün diye büyütüldü. Üç model aynı dokunun üzerine çizildi: altın altıgen klasik lobül, yeşil üçgen Portalläppchen (köşeleri üç Zentralvene), turuncu çerçeveli eşkenar dörtgen Rappaport'un Azinus'u: iki Periportalfeld arasındaki terminal dallar (mor V., kırmızı A.) ekseninde Zone 1 (kırmızı, O₂ ve besinden en zengin), Zone 2 (turuncu), Zentralvene uçlarında Zone 3 (mavi). Noktalar akış yönünü gösterir: kırmızılar kan (kenardan Zentralvene'ye), yeşiller safra (merkezden Periportalfeld'e); safra gerçekte plakaların içindeki Gallenkanälchen'de akar.`,
  sinusoid: `Blok bir sinüzoidin boyuna kesitidir; kan aşağıdan (Periportalfeld) yukarıya (Zentralvene) akar. Arka duvar endotelin iç yüzünü gösterir: delikler Siebplatten'de toplanmış Fenestrae'dir (gerçekte yaklaşık 100-200 nm, çizimde çok büyütüldü), arkalarında Disse-Raum görünür. Disse-Raum gerçekte yalnız birkaç mikrometre genişliğindedir, Mikrovilli ve hücreler görünsün diye genişletildi. Kupffer-Zelle'nin içinde fagosite edilmiş bir eritrosit parçası (kırmızı) ve hemosiderin (kahverengi) gösterildi; Ito-Zelle'nin sarı damlaları A vitamini depolayan yağ damlacıklarıdır. Disse-Raum'daki koyu dalgalı çizgiler Retikulinfasern'dir. Eritrositler portal (mor) ve arteriyel (kırmızı) kandan gelir ve yol boyunca renkleri karışır (Mischblut). Hücre boyutları ölçeksizdir.`,
  hepatocyte: `Hepatozit elektron mikroskobu şeması gibi çizildi (HE'de bu organeller görülmez). Gallenkanälchen görünsün diye büyütüldü (gerçekte yaklaşık 1 µm) ve kalın bir tüp olarak gösterildi; iki yanındaki koyu çubuklar Tight Junctions'tır, biraz ötedeki küçük koyu çubuklar Desmosomen'dir. Hücrenin iki yanı sinüzoidlere bakan sinüzoidal (basolateral) zardır: Mikrovilli Disse-Raum'a uzanır, dışta fenestriert endotel ve sinüzoid lümeni vardır. Raues ER mavi ribozomlu sisternalar, glattes ER yeşil tüp ağı, Glykogen PAS boyamasını andıran pembe rozetler, Mitochondrien turuncu kristalı gövdeler olarak çizildi; sarı yığın Golgi, gri benekler Peroxisomen'dir. Pembe noktalar Golgi'den kana verilen plazma proteini (ör. Albumin) keseciklerini, yeşil noktalar sinüzoidal zardan alınıp Gallenkanälchen'e verilen safra asitlerini simgeler (Blutpol ve Gallepol).`,
  bile: `Üç bant safranın yolunu yukarıdan aşağıya izler ve farklı büyütmededir. Üstte karaciğer: Gallenkanälchen (yeşil şerit) iki hepatozit sırası arasındadır; Hering-Kanälchen'in bir yanı hepatozit, öbür yanı küçük kübik Cholangiozyten'dir; Periportalfeld'de Ductus interlobularis (kübik Cholangiozyten), sağda büyük bir safra kanalı (yüksek prizmatik epitel, çevresinde bağ dokusu ve peribiliäre Drüsen). HCO₃⁻ ve su salgısı (Sekretin, CFTR) büyük kanalların Cholangiozyten'inde en belirgindir. Ortada Gallenblasenwand: mukoza kıvrımlarının hemen altında gevşek kas tabakası gelir, Muscularis mucosae ve Submukosa yoktur; Rokitansky-Aschoff-Sinus kas tabakasını aşan bir mukoza cebidir (içinde küçük bir taş). Altta Papilla duodeni major: kırmızı halkalar ve şeritler Sphincter Oddi'dir. CCK Duodenum'daki I-Zelle'den kana verilir; oklar etkilerini gösterir (Gallenblase'nin kasılması, sfinkterin gevşemesi), gerçek bir yol değildir. Noktalar safra (yeşil), pankreas salgısı (sarı) ve CCK'dır (turuncu).`,
  disease: `Sekiz alan aynı büyütmede yan yana konmuştur; sol üstteki "Normal" alan karşılaştırma içindir (tıklanmaz). Her alan tipik bulguyu sadeleştirir: Steatose'de boş beyaz vakuoller (doku işlenirken çözülen yağ) ve kenara itilmiş çekirdekler; Steatohepatitis'te açık renkli balonlaşmış hücreler, içlerinde koyu pembe Mallory-Denk-Körper, çevrelerinde Granulozyten, Zentralvene çevresinde mavi çizgilerle perizelluläre Fibrose (gerçekte HE'de zor görülür, Trichrom boyamasındaki gibi mavi çizildi). Virushepatitis'te koyu noktalar lenfositlerdir, parlak pembe yuvarlaklar Councilman-Körper; sağ üstteki Periportalfeld'den taşan lenfositler Interface-Hepatitis'i gösterir. Zirrhose'de soluk mor bağ dokusu septaları Zentralvene'siz Regeneratknoten'leri ayırır. Cholestase'de yeşil-kahverengi Gallethromben, sarı-kahverengi pigment ve pigmentli Kupffer-Zellen Zone 3'tedir. Stauungsleber'de kırmızı alan, kanla dolu Zone 3'tür (Muskatnussleber); hepatozitler orada küçük ve solgundur. HCC'de kalın trabeküller, atipik çekirdekler ve damar duvarı kalın, eşlik edensiz arterler vardır; Periportalfeld yoktur.`,
};
