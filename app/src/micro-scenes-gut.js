// Sindirim kanalı ve pankreasın "Mikro" (histoloji) görünümünün şematik 3B sahneleri (micro-mode.js -> micro-view.js;
// #m=micro:gut). Altı basamak, büyükten küçüğe (data/work/micro/SPEC-GUT.md "Dosya 1"; tools/micro-keys.mjs;
// public/data/micro-gut.json), 50 öğe:
//  1. wall (Allgemeiner Wandbau des Rumpfdarms und Ösophagus; ca. 5 mm): mucosa, submucosa, meissner, muscularis, auerbach,
//     serosa, esophagus, galt
//  2. stomach (Magenschleimhaut; ca. 1 mm): foveola, neck, parietal, chief, ecl, gcell, dcell, regions, barrier
//  3. small (Dünndarm; ca. 1 mm): plica, villus, crypt, enterocyte, goblet, paneth, eec, brunner, peyer, segments
//  4. colon (Dickdarm und Analkanal; ca. 1 mm): crypts, gobletc, colonocyte, taenia, appendix, rectum, anal
//  5. pancreas (Pankreas; ca. 0,5 mm): acinus, centro, duct, islet, beta, alpha, septa, compare
//  6. disease (Erkrankungen im Vergleich; ca. 1 mm): barrett, gastritis, ulcer, celiac, crohn, colitis, adenoma, pancreatitis
// Öğe anahtarları verideki sırayla aynıdır ve bütün basamaklarda TEKTİR (`crypt` ince bağırsağın, `crypts` kolonun;
// `goblet` ince bağırsağın, `gobletc` kolonun). Hiçbir öğe anahtarı bir basamak anahtarıyla ya da ek sekmenin anahtarıyla
// (`digest`) aynı değildir. Kısa etiket adları için aşağıdaki LAB, çizim notları (iki dilde) için DRAWN.
// Sahneler (ayrıntı her kurucunun başında):
//  - wall: ince bağırsak tipi bir borunun enine kesiti (ön yüz kesit yüzü, boru arkaya uzanır): lümene uzanan Zotten,
//    Krypten, Muscularis mucosae, Submukoza'da Plexus submucosus gangliyonları ve damarlar, Ring- ve Längsmuskulatur
//    arasında Plexus myentericus, dışta Serosa (Mesothel); sağ altta Mukoza ve Submukoza'ya yayılan Lymphfollikel (GALT,
//    üstünde zotsuz kubbe). Altta karşılaştırma: Ösophagus'un enine kesiti (yıldız biçimli lümen, Glandulae oesophageae)
//    ve büyütülmüş mehrschichtig unverhorntes Plattenepithel.
//  - stomach: Korpus mukozasından blok (üç Hauptdrüse: Foveola, Isthmus / Hals, Belegzellen, Hauptzellen, ECL- ve D-
//    Zellen; üstte Schleim-Bicarbonat-Schicht), sağda Antrum şeridi (derin Foveola, kısa kıvrık müköz bez, G- ve D-Zellen);
//    altta üç bölgenin küçük karşılaştırması (Kardia, Fundus / Korpus, Antrum / Pylorus: Foveola ve bez derinliği).
//  - small: üstte büyütülmüş Zotte ve Krypten (Enterozyten ve Bürstensaum, Becherzellen, Paneth-Zellen, enteroendokrine
//    Zelle; Zotte içinde kılcal ağ, Chylusgefäß, düz kas); altta Duodenum | Jejunum | Ileum şeridi (Brunner-Drüsen,
//    Kerckring-Falte, Peyer-Plaque) ve bölüm çubuğu.
//  - colon: sol üstte kolon mukozası bloğu (üst yüzde kript ağızları, ön yüzde kesilmiş düz Krypten, Becherzellen,
//    Kolonozyten), sağda haustralı kolon parçası (Tänie, Haustren, Plicae semilunares, Appendices epiploicae), ortada
//    Appendix'in enine kesiti, altta Rektum → Analkanal şeridi (Linea dentata, Plattenepithel, Corpus cavernosum recti,
//    iki Sphinkter).
//  - pancreas: üstte HE gibi bir lobül alanı (seröse Azini, Schaltstücke, intralobulärer Gang, interlobuläres Septum ve
//    Gang, açık renkli Langerhans-Insel), altta üç pencere: büyütülmüş Azinus (zentroazinäre Zellen, Schaltstück),
//    immünhistokimya renkli Insel (B-Zellen ortada, A-, D-, PP-Zellen kenarda), Parotis (Streifenstücke, Fettzellen).
//  - disease: aynı büyütmede sekiz küçük HE alanı (2 sütun, 4 sıra); her alanın solunda aynı yerin normal dokusu
//    ("normal" şeridi, tıklanmaz: block), kesikli çizginin sağında hastalık.
// Önizleme (geliştirme sunucusu): #m=micro:gut (ilk basamak), #m=micro:gut:stomach | :small | :colon | :pancreas |
// :disease | :wall; açık biçim #m=micro:gut:micro:<basamak> da geçerlidir (yalın adrese döner). Ek sekme:
// #m=micro:gut:digest (gut-digest.js), Test: #m=micro:gut:quiz.
//
// Sahne sözleşmesi (heart-micro-scenes.js, micro-scenes-prostate.js, -kidney.js, -lung.js ve -liver.js ile aynı).
// SCENES = { <basamak anahtarı>: kurucu }, sıra verideki sırayla aynı; kurucu bağımsız çağrılır (her basamak ilk açılışta
// bir kez kurulur ve saklanır) ve { group, items, dir?, tick? } döner:
//  - group: sahnenin kökü (THREE.Group); yerel birim cm, sahne yaklaşık x -3 .. 2,9, y -3,9 .. 3,9 kutusundadır ve +z'den
//    bakılacak biçimde kurulur; etiket sütunu x = 3,4'te (reserve ile kadraja girer). micro-view.js sahneyi organların
//    yerine koyar, ilk basamakta (wall) geniş ekranda (>= 760 px) organların +x yanına ve 4,5 kat büyütür
//    (micro-mode.js ORGANS.gut.beside.scale).
//  - items: { <öğe anahtarı>: { at: Vector3, lp?: Vector3, align?: 'start' | 'end' } } (yerel koordinat); her öğenin kaydı
//    vardır (column() etiketleri sağda tek sütuna, parçadaki noktanın yüksekliğine göre dizer).
//  - dir: ilk bakış yönü; tick(t): canlandırma (2. basamakta Belegzellen'den lümene H⁺ ve Schleim tabakasındaki HCO₃⁻,
//    3. basamakta Zotte'nin kılcallarında kan ve Chylusgefäß'te şilomikronlar). Akan noktalar hazır InstancedMesh'tir
//    (tıklanmaz, parlamaz).
// Tıklama: parçalar tag(obj, anahtar) ile tıklanabilir olur (part()); thru(obj) ile işaretlenen yazılar ve saydam parçalar
// tıklamada atlanır; arkasını örtmesi gereken bağlam parçaları block(obj) (= tag(obj, '_')) ile öğe olmayan bir anahtar alır
// (6. basamağın "normal" şeritleri, Lamina propria gibi zeminler). İnce parçalara (Muscularis mucosae, Serosa, pleksus,
// Bürstensaum) tıklanabilir şerit ya da görünmez vuruş kutusu (hit()) verildi; her öğenin parçası, etiketlerin örtmediği bir
// iç noktasından gerçek fare tıklamasıyla seçilebilir (1400x900 ve 375x812; swtest/microcheck.mjs). Kavram öğeleri
// (regions, barrier, segments, compare) küçük pano, şerit ya da pencere olarak tıklanır.
// Parıltı (seçili öğe): tag'li nesnenin Mesh'leri (micro-kit.js meshesOf); InstancedMesh ve userData.noGlow parlamaz.
// Aynı malzemeli çok sayıda küçük parça tek Mesh'te birleştirilir (fuse / fans / discs; acc()). Sahne başına en çok ~32 bin
// üçgen.
// Renkler HE boyamasını andırır (sitoplazma pembe-eozinofil, çekirdek mor, mukus açık / soluk mavimsi, Belegzellen parlak
// eozinofil, Hauptzellen bazofil mavi-mor, Paneth granülleri parlak kırmızı, bağ dokusu soluk pembe, kas koyu pembe, lenf
// follikülü koyu mor). HE'de ayırt edilemeyen endokrin hücreler ayrı renkle çizildi (ECL turuncu, G yeşil, D camgöbeği,
// enteroendokrine Zelle sarı-turuncu; Insel'de B mavi, A kırmızı, D yeşil, PP sarı: immünhistokimya gibi). Ölçek gerçek
// değildir; ince katmanlar kalınlaştırıldı.
// Test API'si: window.__anatomi.micro.view (data, state { lv, sel }, probe(x, y), spec(), slides). Sınama: UI_LANG=tr|en
// CDP_PORT=<port> node tools/_qawork/swtest/microcheck.mjs <adres> [375 812] gut (problems boş olmalı), microoverflow.mjs,
// microlang.mjs; ekran görüntüsü: swtest/shot.mjs "<adres>#m=micro:gut:stomach" <çıktı.png> 6 [g y].
// Bir sahne dosyası düzenlenirken sınama çalıştırma: geliştirme sunucusu sayfayı yeniler ve sınama yarıda düşer.
import * as THREE from 'three';
import { std, basic, V, box, sphere, rod, tag, thru, bandTexture } from './micro-kit.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { tx } from './uilang.js';

// ---------------------------------------------------------------------------------------------------------------
// ortak yardımcılar (karaciğer ve akciğer sahnelerindekilerin kopyası ve birkaç yenisi; dosyalar bağımsız kalsın)
// ---------------------------------------------------------------------------------------------------------------
const TAU = Math.PI * 2, RAD = Math.PI / 180;
// tohumlu rastgele sayı: sahne her açılışta aynı çizilir
function rng(seed) { let s = seed >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
// aynı malzemeli çok sayıda küçük parçayı tek Mesh'te birleştirir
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
// çok sayıda küçük elips gövde tek Mesh'te: [x, y, z, r, sx, sy, sz, z ekseninde dönüş]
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
// düz elipsler (çekirdek, tanecik, eritrosit): [x, y, z, rx, ry = rx, dönüş]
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
  const geo = new THREE.ExtrudeGeometry(shapeOf(pts), { depth: Math.max(0.002, z1 - z0 - 2 * bevel), bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 1 });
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
const areaOf = pts => { let a = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
// kapalı çokgeni w kadar dışa (w < 0: içe) öteler (sık noktalı, yumuşak çizgiler için)
function grow(pts, w) {
  const n = pts.length, s = areaOf(pts) > 0 ? 1 : -1;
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
// ince lif / damar: noktalardan (Vector3 ya da [x, y] + z) geçen az köşeli tüp
function wire(pts, r, mat, seg = 24, radial = 6, z = 0) {
  const p3 = pts.map(p => (p.isVector3 ? p : V(p[0], p[1], p[2] ?? z)));
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p3, false, 'centripetal'), seg, r, radial, false), mat);
}
// parametrik yüzey (fn(u, v) → Vector3; u, v 0..1)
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
// görünmez vuruş kutusu (ince parçaların tıklanabilir alanı; parlamaz): xy çokgeni, z0 .. z1
const HIT = (() => { const m = new THREE.MeshBasicMaterial({ color: 0xffffff }); m.visible = false; return m; })();
function hit(pts, z0, z1) { const m = plate(pts, z0, z1, HIT); m.userData.noGlow = true; return m; }
// yol üzerindeki s uzaklığındaki nokta ve doğrultu: [x, y, açı]
function along(c, s) {
  let i = 0;
  for (; i < c.length - 2; i++) { const d = Math.hypot(c[i + 1][0] - c[i][0], c[i + 1][1] - c[i][1]); if (s <= d) break; s -= d; }
  const a = c[i], b = c[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = Math.min(Math.max(s / l, 0), 1);
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[1] - a[1], b[0] - a[0])];
}
const lengthOf = c => c.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - c[i][0], p[1] - c[i][1]), 0);
// ok ucu (koni), xy düzleminde açı ang yönüne bakar
function head(x, y, ang, z, mat, r = 0.09, h = 0.22) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 12), mat); m.position.set(x, y, z); m.rotation.z = ang - Math.PI / 2; return m;
}
// iki nokta arasında düz şerit, yarı genişlik w
const seg2 = (a, b, w, z, mat) => face(band([a, b], w), z, mat);
// akış noktaları: tıklanmayan, parlamayan hazır InstancedMesh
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
// çizim toplayıcı: bir öğenin düz parçaları malzeme anahtarına göre toplanır, sonunda birkaç Mesh'te birleşir
// poly(k, noktalar, z): yıldız biçimli çokgen; shape(k, noktalar, z, delikler): her çokgen; dot(k, x, y, z, rx, ry, dönüş);
// put(k, mesh): hazır Mesh. meshes(): birleşmiş Mesh'ler
function acc(M) {
  const P = {}, D = {}, F = {};
  return {
    poly(k, pts, z) { if (pts.length > 2) (P[k] ||= []).push([pts, z]); },
    shape(k, pts, z, holes = []) { if (pts.length > 2) (F[k] ||= []).push(face(pts, z, M[k], holes)); },
    dot(k, x, y, z, rx, ry = rx, rot = 0) { (D[k] ||= []).push([x, y, z, rx, ry, rot]); },
    put(k, m) { (F[k] ||= []).push(m); },
    meshes() { return [...Object.entries(F).map(([k, l]) => fuse(l, M[k])), ...Object.entries(P).map(([k, l]) => fans(l, M[k])), ...Object.entries(D).map(([k, l]) => discs(l, M[k], 9))]; },
  };
}
// U biçimli tüp kesiti (kript, bez): ağız (x, yTop), dip yBot, genişlik w; noktalar soldan saat yönünün tersine
function uShape(x, yTop, yBot, w, n = 8) {
  const r = w / 2, out = [[x - r, yTop]];
  for (let i = 0; i <= n; i++) { const a = Math.PI + i * Math.PI / n; out.push([x + r * Math.cos(a), yBot + r + r * Math.sin(a)]); }
  out.push([x + r, yTop]);
  return out;
}
// parmak biçimi (zotte): taban y0 (x0 .. x1), tepe yT; yuvarlak uçlu
function finger(xc, y0, yT, w, n = 8, lean = 0) {
  const r = w / 2, out = [[xc - r, y0]];
  for (let i = 0; i <= n; i++) { const a = Math.PI - i * Math.PI / n; out.push([xc + lean + r * Math.cos(a), yT - r + r * Math.sin(a)]); }
  out.push([xc + r, y0]);
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// 1. basamak: Allgemeiner Wandbau. İnce bağırsak tipi bir borunun enine kesiti; ön yüz kesit yüzüdür, katmanlar arkaya
// doğru boru olarak uzanır. İçten dışa: lümene uzanan Zotten (epitel, Becherzellen) ve aralarındaki Krypten (Lamina
// propria içinde), Lamina muscularis mucosae; Tela submucosa (damarlar, Plexus submucosus gangliyonları ve lifleri);
// Stratum circulare (lifler kesitte uzunlamasına), Plexus myentericus (kas katmanları arasında gangliyonlar), Stratum
// longitudinale (lifler enine kesik); Serosa (Mesothel). Sağ altta GALT: Mukoza ve Submukoza'ya yayılan Lymphfollikel
// (açık Keimzentrum), lümen yüzünde zotsuz kubbe. Altta karşılaştırma: Ösophagus'un enine kesiti (yıldız biçimli lümen,
// kalın Plattenepithel, Submukoza'da Glandulae oesophageae, Adventitia) ve altın çerçeveyle büyütülmüş mehrschichtig
// unverhorntes Plattenepithel (Stratum basale, spinosum, superficiale; papiller).
// ---------------------------------------------------------------------------------------------------------------
function wall() {
  const g = new THREE.Group(), items = {}, rnd = rng(11);
  const C = [-0.1, 0.85], ZB = -0.9, R = { vt: 0.55, vb: 1.12, mm0: 1.48, mm1: 1.58, sm1: 2.02, ci1: 2.38, pl1: 2.5, lo1: 2.7, se1: 2.97 };
  const M = {
    epi: std(0xe48aa6, { emissive: 0.18 }), lpF: flatMat(0xf4d0dc, 0.2), lp: std(0xf2c9d6, { emissive: 0.2 }),
    nuc: flatMat(0x4b2a7a, 0.2), gob: flatMat(0xe9ecfa, 0.3), crW: flatMat(0xd77d9c, 0.18), crL: flatMat(0xfbeef3, 0.26),
    mm: std(0xc94f6e, { emissive: 0.18 }), sub: std(0xf5dde5, { emissive: 0.22 }), art: flatMat(0xd04a5e, 0.22), ven: flatMat(0xb85a8a, 0.2), blood: flatMat(0xfbe3e3, 0.24), rbc: flatMat(0xcf3a30, 0.24),
    gan: flatMat(0xb497dc, 0.26), neu: flatMat(0x4e2f86, 0.2), neuH: flatMat(0xeadff6, 0.28), fib: std(0x8f6fc8, { emissive: 0.3 }),
    circ: std(0xd2607e, { emissive: 0.17 }), lon: std(0xbb4b6e, { emissive: 0.17 }), musN: flatMat(0x5a2a6e, 0.18), lonC: flatMat(0xd77a95, 0.18),
    pl: std(0xe2cdee, { emissive: 0.26 }), ser: std(0xf4ece2, { emissive: 0.26 }), meso: flatMat(0x6d4f8c, 0.2),
    fol: flatMat(0x5a3a8e, 0.2), folC: flatMat(0xb9a8de, 0.24), lym: flatMat(0x34205e, 0.18), dome: std(0xe9a1bb, { emissive: 0.2 }),
    adv: std(0xf2e4e2, { emissive: 0.22 }), cmF: flatMat(0xd2607e, 0.17), subF: flatMat(0xf5dde5, 0.22), sqB: flatMat(0xb0619a, 0.2), sqF: flatMat(0xee9fb7, 0.2), sqT: flatMat(0xf8d6e2, 0.28), sqBg: std(0xf3c2d2, { emissive: 0.2 }), gl: flatMat(0xe4e7f7, 0.28), lum: flatMat(0x2a2d36, 0.05),
    gold: basic(0xffd479),
  };
  const pol = (r, a) => [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)];
  const circ = (r, n = 120) => ellipse(C[0], C[1], r, r, n);
  const ann = (r0, r1, mat) => plate(circ(r1), ZB, 0, mat, [circ(r0)]);
  const TG = -62 * RAD, nearG = (a, w) => Math.abs(Math.atan2(Math.sin(a - TG), Math.cos(a - TG))) < w;
  // radiale Rahmen: Basis bei Radius r0, Richtung zur Mitte; lokale [x (tangential), y (nach innen)] -> Szene
  const toR = (a, r0) => ([x, y]) => { const b = pol(r0, a), t = [-Math.sin(a), Math.cos(a)], d = [-Math.cos(a), -Math.sin(a)]; return [b[0] + x * t[0] + y * d[0], b[1] + x * t[1] + y * d[1]]; };
  // Tunica mucosa: Zotten (3B, arkaya uzanır), Krypten in der Lamina propria, Muscularis mucosae
  { const A = acc(M), vil = [], NV = 18;
    for (let k = 0; k < NV; k++) {
      const a = (k + 0.3) * TAU / NV; if (nearG(a, 15 * RAD)) continue;
      const L = R.vb - R.vt - 0.04 * rnd(), f = toR(a, R.vb), pts = finger(0, -0.02, L, 0.17, 6).map(f);
      vil.push(slab(pts, ZB, 0, M.epi, 0.02));
      A.poly('lpF', finger(0, -0.02, L - 0.05, 0.08, 6).map(f), 0.004);
      for (let s = 0.08; s < L - 0.1; s += 0.085) for (const sx of [-1, 1]) {
        if (rnd() < 0.16) A.dot('gob', ...f([sx * 0.06, s]), 0.008, 0.026, 0.04, a + Math.PI / 2);
        else A.dot('nuc', ...f([sx * 0.055, s]), 0.008, 0.012, 0.024, a + Math.PI / 2);
      }
    }
    for (let k = 0; k < NV * 2; k++) {
      const a = (k + 0.15) * TAU / (NV * 2) + Math.PI / NV * 0.5; if (nearG(a, 17 * RAD)) continue;
      const f = toR(a, R.vb), cr = uShape(0, 0.02, -(R.mm0 - R.vb - 0.04), 0.13, 6).map(f);
      A.shape('crW', cr, 0.008); A.poly('crL', [[0, -0.02], [-0.018, -0.3], [0.018, -0.3]].map(f), 0.012);
      for (let s = 0.06; s < 0.32; s += 0.07) for (const sx of [-1, 1]) A.dot('nuc', ...f([sx * 0.045, -s]), 0.014, 0.012, 0.02, a + Math.PI / 2);
    }
    A.put('lpF', face(circ(R.mm0), 0.002, M.lpF, [circ(R.vb)]));
    part(g, 'mucosa', fuse(vil, M.epi), ann(R.vb, R.mm0, M.lp), ann(R.mm0, R.mm1, M.mm), ...A.meshes());
    items.mucosa = { at: V(...pol(1.3, 30 * RAD), 0.012) }; }
  // Tela submucosa: lockeres Bindegewebe, Gefäße
  const MEI = [8, 80, 150, 212, 252].map(d => d * RAD), AUE = [-18, 52, 122, 192, 250].map(d => d * RAD);
  { const A = acc(M);
    for (const d of [40, 115, 180, 232, 335]) { const a = d * RAD, [x, y] = pol(1.82, a);
      A.poly('art', ellipse(x, y, 0.09, 0.09, 16), 0.006); A.poly('blood', ellipse(x, y, 0.045, 0.045, 12), 0.008); A.dot('rbc', x, y, 0.01, 0.022);
      const [vx, vy] = pol(1.78, a + 0.11); A.poly('ven', ellipse(vx, vy, 0.12, 0.07, 16, a + Math.PI / 2), 0.006); A.poly('blood', ellipse(vx, vy, 0.1, 0.05, 16, a + Math.PI / 2), 0.008); A.dot('rbc', vx, vy, 0.01, 0.022); }
    for (let k = 0; k < 70; k++) { const a = rnd() * TAU, r = R.mm1 + 0.05 + rnd() * (R.sm1 - R.mm1 - 0.1); A.dot('musN', ...pol(r, a), 0.005, 0.016, 0.007, rnd() * 3); }
    part(g, 'submucosa', ann(R.mm1, R.sm1, M.sub), ...A.meshes());
    items.submucosa = { at: V(...pol(1.8, 30 * RAD), 0.01) }; }
  // Plexus submucosus (Meissner): Ganglien und Faserzüge in der Submukosa
  const ganglion = (A, a, r, ht, hr, n, z) => {
    const [x, y] = pol(r, a);
    A.poly('gan', ellipse(x, y, ht, hr, 22, a + Math.PI / 2), z);
    for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * ht * 0.62, [px, py] = [x - Math.sin(a) * u, y + Math.cos(a) * u]; A.dot('neuH', px, py, z + 0.003, hr * 0.55, hr * 0.55); A.dot('neu', px, py, z + 0.006, hr * 0.26, hr * 0.26); }
  };
  { const A = acc(M);
    for (const a of MEI) ganglion(A, a, 1.8, 0.21, 0.13, 2, 0.014);
    const fibers = [];
    for (let i = 0; i < MEI.length; i++) { const a0 = MEI[i], a1 = MEI[(i + 1) % MEI.length] + (i === MEI.length - 1 ? TAU : 0), pts = [];
      for (let k = 0; k <= 10; k++) { const a = a0 + (a1 - a0) * k / 10; pts.push([...pol(1.8 + 0.05 * Math.sin(k * 1.7 + i), a), 0.012]); }
      if (!pts.some(p => nearG(Math.atan2(p[1] - C[1], p[0] - C[0]), 16 * RAD))) fibers.push(wire(pts, 0.013, M.fib, 30, 4)); }
    part(g, 'meissner', ...A.meshes(), fuse(fibers, M.fib));
    items.meissner = { at: V(...pol(1.8, MEI[0]), 0.02) }; }
  // Tunica muscularis: Stratum circulare (Kerne längs), Stratum longitudinale (Fasern quer getroffen)
  { const A = acc(M);
    for (let k = 0; k < 230; k++) { const a = rnd() * TAU, r = R.sm1 + 0.04 + rnd() * (R.ci1 - R.sm1 - 0.08); A.dot('musN', ...pol(r, a), 0.004, 0.05, 0.011, a + Math.PI / 2); }
    for (let k = 0; k < 260; k++) { const a = rnd() * TAU, r = R.pl1 + 0.04 + rnd() * (R.lo1 - R.pl1 - 0.08), [x, y] = pol(r, a); A.dot('lonC', x, y, 0.004, 0.03); A.dot('musN', x, y, 0.007, 0.011); }
    part(g, 'muscularis', ann(R.sm1, R.ci1, M.circ), ann(R.pl1, R.lo1, M.lon), ...A.meshes());
    items.muscularis = { at: V(...pol(2.2, 18 * RAD), 0.008) }; }
  // Plexus myentericus (Auerbach) zwischen Ring- und Längsmuskulatur
  { const A = acc(M);
    for (const a of AUE) ganglion(A, a, 2.44, 0.27, 0.13, 3, 0.012);
    part(g, 'auerbach', ann(R.ci1, R.pl1, M.pl), ...A.meshes());
    items.auerbach = { at: V(...pol(2.44, AUE[0]), 0.02) }; }
  // Serosa: Tela subserosa und Mesothel
  { const A = acc(M);
    for (let a = 0; a < TAU; a += 0.085) A.dot('meso', ...pol(R.se1 - 0.025, a), 0.004, 0.055, 0.014, a + Math.PI / 2);
    part(g, 'serosa', ann(R.lo1, R.se1, M.ser), ...A.meshes());
    items.serosa = { at: V(...pol(2.85, -38 * RAD), 0.008) }; }
  // GALT: Lymphfollikel in Mukosa und Submukosa, Dom ohne Zotten
  { const A = acc(M), c = pol(1.48, TG), rot = TG, f = toR(TG, R.vb);
    A.poly('fol', ellipse(c[0], c[1], 0.46, 0.36, 40, rot), 0.018);
    A.poly('folC', ellipse(c[0] - 0.05 * Math.cos(TG), c[1] - 0.05 * Math.sin(TG), 0.2, 0.16, 28, rot), 0.022);
    for (let k = 0; k < 90; k++) { const a = rnd() * TAU, s = Math.sqrt(rnd()), x = 0.44 * s * Math.cos(a), y = 0.34 * s * Math.sin(a); if (Math.hypot(x / 0.22, y / 0.18) < 1) continue; A.dot('lym', c[0] + x * Math.cos(rot) - y * Math.sin(rot), c[1] + x * Math.sin(rot) + y * Math.cos(rot), 0.024, 0.016); }
    const domeP = Array.from({ length: 15 }, (_, i) => { const u = -1 + i / 7; return [u * 0.42, 0.04 + 0.26 * Math.cos(u * Math.PI / 2)]; }).map(f);
    part(g, 'galt', slab([...domeP, ...[[0.42, -0.02], [-0.42, -0.02]].map(f)], ZB, 0, M.dome, 0.02), ...A.meshes());
    items.galt = { at: V(c[0], c[1], 0.024) }; }
  g.add(textPlate('Lumen', 0.24, C[0], C[1], 0.06), textPlate('Dünndarm, quer', 0.28, -2.3, 3.76, 0.05));
  // Vergleich: Ösophagus quer (yıldız lümen, Plattenepithel) ve büyütülmüş Plattenepithel
  { const A = acc(M), E = [-2.05, -3.02], star = (r, e, n = 64) => Array.from({ length: n }, (_, i) => { const a = i * TAU / n; const rr = r + e * Math.cos(4 * a + 0.4); return [E[0] + rr * Math.cos(a), E[1] + rr * Math.sin(a)]; });
    const disc = (r, k, z) => A.poly(k, ellipse(E[0], E[1], r, r, 48), z);
    const parts = [plate(ellipse(E[0], E[1], 0.86, 0.86, 48), -0.5, 0, M.adv)];
    disc(0.79, 'lonC', 0.004); disc(0.66, 'cmF', 0.006); disc(0.53, 'subF', 0.008);
    for (const [a, r] of [[0.3, 0.47], [2.2, 0.47], [4.1, 0.47], [5.3, 0.47]]) { const x = E[0] + r * Math.cos(a), y = E[1] + r * Math.sin(a); for (let q = 0; q < 5; q++) { const b = q * TAU / 5; A.dot('gl', x + 0.035 * Math.cos(b), y + 0.035 * Math.sin(b), 0.012, 0.027); } }
    disc(0.41, 'crW', 0.014); disc(0.38, 'lpF', 0.016);
    A.poly('sqB', star(0.33, 0.03), 0.018); A.poly('sqF', star(0.31, 0.03), 0.02); A.poly('sqT', star(0.135, 0.06), 0.022); A.poly('lum', star(0.1, 0.06), 0.024);
    for (let k = 0; k < 34; k++) { const a = k * TAU / 34; A.dot('nuc', E[0] + 0.3 * Math.cos(a), E[1] + 0.3 * Math.sin(a), 0.026, 0.012); }
    for (let k = 0; k < 60; k++) { const a = rnd() * TAU, r = 0.55 + rnd() * 0.22; A.dot('musN', E[0] + r * Math.cos(a), E[1] + r * Math.sin(a), 0.01, 0.01); }
    // Plattenepithel, büyütülmüş: X0..X1, Oberfläche YT, Basis wellig (Papillen)
    const X0 = -0.85, X1 = 2.9, YT = -2.5, YL = -3.9, base = x => -3.32 + 0.3 * Math.max(0, Math.cos((x - X0) * 3.4)) ** 2;
    parts.push(plate([[X0, YL], [X1, YL], [X1, YT], [X0, YT]], -0.3, 0, M.sqBg));
    for (let y = YT - 0.03, row = 0; y > -3.36; y -= (row < 2 ? 0.07 : 0.12), row++) for (let x = X0 + 0.02 + (row % 2) * 0.07; x < X1 - 0.02; x += row < 2 ? 0.2 : 0.14) {
      const b = base(x); if (y < b + 0.02) continue;
      const top = row < 2, deep = y < b + 0.17, w = top ? 0.095 : deep ? 0.045 : 0.065, h = top ? 0.026 : deep ? 0.06 : 0.055;
      A.poly(top ? 'sqT' : deep ? 'sqB' : 'sqF', [[x - w, y - h], [x + w, y - h], [x + w, y + h], [x - w, y + h]], 0.004);
      A.dot('nuc', x, y, 0.008, top ? 0.04 : 0.024, top ? 0.009 : deep ? 0.03 : 0.022);
    }
    const bl = Array.from({ length: 60 }, (_, i) => { const x = X0 + (X1 - X0) * i / 59; return [x, base(x)]; });
    A.shape('lpF', [...bl, [X1, -3.6], [X0, -3.6]].reverse(), 0.003);
    A.put('mm', face([[X0, -3.6], [X1, -3.6], [X1, -3.72], [X0, -3.72]], 0.004, M.mm)); A.poly('subF', [[X0, -3.72], [X1, -3.72], [X1, YL], [X0, YL]], 0.004);
    for (let q = 0; q < 6; q++) A.dot('gl', 1.6 + 0.07 * q, -3.81 + 0.03 * (q % 2), 0.008, 0.04, 0.035);
    for (let k = 0; k < 14; k++) { const x = X0 + 0.15 + rnd() * (X1 - X0 - 0.3); A.dot('rbc', x, base(x) - 0.08 - rnd() * 0.1, 0.006, 0.018); }
    for (let k = 0; k < 30; k++) { const x = X0 + rnd() * (X1 - X0); A.dot('musN', x, base(x) - 0.06 - rnd() * (base(x) + 3.56), 0.006, 0.014, 0.008, rnd() * 3); }
    part(g, 'esophagus', ...parts, ...A.meshes());
    const gl = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.018, 6, 24), M.gold); gl.position.set(E[0] + 0.24, E[1] + 0.2, 0.05);
    g.add(thru(fuse([gl, rod(V(E[0] + 0.36, E[1] + 0.28, 0.05), V(X0, YT, 0.05), 0.01, M.gold, 4), rod(V(E[0] + 0.37, E[1] + 0.14, 0.05), V(X0, YL, 0.05), 0.01, M.gold, 4)], M.gold)));
    g.add(textPlate('Ösophagus', 0.26, E[0], -1.98, 0.05), textPlate('Plattenepithel, unverhornt', 0.24, 1.1, -2.32, 0.05));
    items.esophagus = { at: V(2.15, -2.85, 0.01) }; }
  column(items, Object.keys(items), 3.4, -3.9, 3.9, 0);
  reserve(g, -3.0, 5.8, -3.9, 3.9);
  return { group: g, items, dir: V(0.18, 0.2, 1) };
}

// ---------------------------------------------------------------------------------------------------------------
// 2. basamak: Magenschleimhaut. Solda Korpus mukozasından bir blok (üç Hauptdrüse; ön yüz kesit, hücreler kabartma): yüzey
// epiteli ve Foveolae (yüksek prizmatik, apikal soluk müsin, bazal çekirdek), Isthmus / Hals'ta küçük soluk Nebenzellen,
// ortada büyük eozinofil Belegzellen (bezin dışına taşar), dipte bazofil Hauptzellen (apikal Zymogengranula), aralarında
// lümene ulaşmayan ECL-Zellen (turuncu, bazal granüller) ve uzantılı D-Zelle (camgöbeği). Sağda Antrum şeridi: derin
// Foveola, altında müköz bez hücreleri, lümene ulaşan G-Zellen (yeşil) ve uzantısı G-Zelle'ye uzanan D-Zelle. Üstte
// Schleim-Bicarbonat-Schicht (yarı saydam); canlandırma: Belegzellen'in bezinden lümene H⁺ (kırmızı), Schleim'da HCO₃⁻
// (mavi). Altta üç bölgenin küçük karşılaştırması: Kardia (derin Foveolae, dallı müköz bezler), Korpus (sığ Foveolae, uzun
// düz bezler), Antrum (derin Foveolae, kısa kıvrık müköz bezler, G-Zellen); beyaz çizgi Foveola derinliği.
// ---------------------------------------------------------------------------------------------------------------
function stomach() {
  const g = new THREE.Group(), items = {}, rnd = rng(23);
  const YS = 3.2, YB = -0.95, YM = -1.1, Y2 = -1.28, Y3 = -1.45, YF = 2.25, YFA = 1.1, ZC0 = -0.45, ZC = 0.06, ZN = 0.066;
  const GX = [-2.35, -0.83, 0.69], AX = 2.14, X0 = -3.0, X1 = 2.9, XC1 = 1.2, XA0 = 1.36, HW = 0.4;
  const M = {
    lp: std(0xf3d3dc, { emissive: 0.2 }), cap: flatMat(0xd8404c, 0.22), lpN: flatMat(0x6a3f8e, 0.18),
    fov: std(0xeab8cb, { emissive: 0.18 }), cup: flatMat(0xf7f4fc, 0.32), neck: std(0xc3cdee, { emissive: 0.2 }), par: std(0xf2678a, { emissive: 0.2 }),
    chief: std(0x7468c4, { emissive: 0.2 }), zym: flatMat(0xf39ab4, 0.26), ecl: std(0xf2a838, { emissive: 0.24 }), gc: std(0x45b86e, { emissive: 0.24 }), dc: std(0x2fb0d6, { emissive: 0.24 }),
    gran: flatMat(0x7a3c08, 0.15), granG: flatMat(0x1c5a30, 0.15), dproc: std(0x2fb0d6, { emissive: 0.3 }), muc: std(0xe1e5f6, { emissive: 0.22 }), mucF: flatMat(0xe1e5f6, 0.24),
    nuc: flatMat(0x40246e, 0.2), mm: std(0xc94f6e, { emissive: 0.18 }), sub: std(0xf5dde5, { emissive: 0.22 }),
    gel: std(0xe6eeff, { emissive: 0.5, opacity: 0.72 }), gelF: flatMat(0xeef3ff, 0.3, 0.5),
    pbg: std(0xf3d3dc, { emissive: 0.2 }), pepi: flatMat(0xeab8cb, 0.2), pmuc: flatMat(0xe4e8f8, 0.26), ppar: flatMat(0xf2678a, 0.22), pchief: flatMat(0x7468c4, 0.22), pg: flatMat(0x45b86e, 0.24), pmm: flatMat(0xc94f6e, 0.2), plum: flatMat(0xfdf7fa, 0.3),
    frame: basic(0x9aa3b2), white: basic(0xffffff),
  };
  const cells = [], A = {};
  for (const k of ['foveola', 'neck', 'parietal', 'chief', 'ecl', 'gcell', 'dcell', '_']) A[k] = acc(M);
  const box4 = (xa, xb, y0, y1) => [[xa, y0], [xb, y0], [xb, y1], [xa, y1]];
  const add = (key, mk, pts, gi, s) => { A[key].put(mk, plate(pts, ZC0, ZC, M[mk])); const [cx, cy] = [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length]; cells.push({ key, c: [cx, cy], gi, s }); return [cx, cy]; };
  const dproc = [];
  // bir bez: gx ortası, gi sırası (3: Antrum)
  const gland = (gx, gi) => {
    const antrum = gi === 3, yf = antrum ? YFA : YF;
    for (const s of [-1, 1]) {
      const X = d => gx + s * d;
      let y = YB + 0.22, c = 0;
      while (y < YS - 0.05) {
        const fov = y >= yf - 0.01;
        let h, key, mk;
        if (fov) { h = 0.22; key = 'foveola'; mk = 'fov'; }
        else if (antrum) { h = 0.24; key = '_'; mk = 'muc'; if ((s > 0 && (c === 1 || c === 3)) || (s < 0 && c === 2)) { key = 'gcell'; mk = 'gc'; } else if (s > 0 && c === 2) { key = 'dcell'; mk = 'dc'; } }
        else if (y > 1.35) { key = c % 4 === 2 ? 'parietal' : 'neck'; mk = key === 'parietal' ? 'par' : 'neck'; h = key === 'parietal' ? 0.3 : 0.17; }
        else if (y > -0.02) { key = c % 5 === 3 ? 'chief' : 'parietal'; mk = key === 'chief' ? 'chief' : 'par'; h = key === 'parietal' ? 0.3 : 0.2; }
        else { key = 'chief'; mk = 'chief'; h = 0.21; if ((s > 0 && c === 1) || (s < 0 && c === 2)) { key = 'ecl'; mk = 'ecl'; } if (gi === 1 && s < 0 && c === 0) { key = 'dcell'; mk = 'dc'; } }
        const y0 = y + 0.008, y1 = Math.min(y + h, YS) - 0.008, li = fov ? 0.1 : 0.045, ym = (y0 + y1) / 2;
        if (key === 'parietal') {
          const p = add('parietal', 'par', ellipse(X(0.27), ym, 0.2, (y1 - y0) / 2, 14), gi, s);
          A.parietal.dot('nuc', p[0], p[1], ZN, 0.055);
        } else if (key === 'ecl' || (key === 'dcell' && !antrum)) {
          const xm = 0.2; add('chief', 'chief', box4(X(li), X(xm - 0.02), y0, y1), gi, s);
          const p = add(key, mk, [[X(xm), y0 + 0.03], [X(HW + 0.02), y0 - 0.02], [X(HW + 0.02), y1 + 0.02], [X(xm), y1 - 0.03]], gi, s);
          for (let q = 0; q < 4; q++) A[key].dot('gran', X(HW - 0.03), y0 + 0.04 + q * (y1 - y0 - 0.08) / 3, ZN, 0.018);
          A[key].dot('nuc', X(0.29), ym, ZN, 0.04, 0.05);
          if (key === 'dcell') dproc.push(wire([[X(HW + 0.02), ym, ZC], [X(HW + 0.06), ym + 0.25, ZC], [X(HW + 0.03), ym + 0.62, ZC]], 0.018, M.dproc, 12, 5), sphere(0.04, M.dproc, X(HW + 0.03), ym + 0.62, ZC));
        } else if (key === 'gcell') {
          const p = add('gcell', 'gc', [[X(li), y0 + 0.05], [X(HW + 0.03), y0 - 0.04], [X(HW + 0.03), y1 + 0.04], [X(li), y1 - 0.05]], gi, s);
          for (let q = 0; q < 5; q++) A.gcell.dot('granG', X(HW - 0.03), y0 + 0.03 + q * (y1 - y0 - 0.06) / 4, ZN, 0.017);
          A.gcell.dot('nuc', X(0.22), p[1], ZN, 0.045, 0.05);
        } else if (key === 'dcell') {
          const p = add('dcell', 'dc', [[X(0.17), y0 + 0.03], [X(HW + 0.02), y0 - 0.02], [X(HW + 0.02), y1 + 0.02], [X(0.17), y1 - 0.03]], gi, s);
          add('_', 'muc', box4(X(li), X(0.15), y0, y1), gi, s);
          A.dcell.dot('nuc', X(0.29), p[1], ZN, 0.04, 0.05);
          dproc.push(wire([[X(HW + 0.02), ym, ZC], [X(HW + 0.08), ym + 0.16, ZC], [X(HW + 0.04), ym + 0.3, ZC]], 0.018, M.dproc, 12, 5), sphere(0.04, M.dproc, X(HW + 0.04), ym + 0.3, ZC));
        } else {
          add(key, mk, box4(X(li), X(HW), y0, y1), gi, s);
          if (key === 'foveola') { A.foveola.poly('cup', box4(X(li + 0.01), X(li + 0.15), y0 + 0.01, y1 - 0.01), ZN); A.foveola.dot('nuc', X(HW - 0.09), ym, ZN, 0.06, 0.028); }
          else if (key === 'chief') { A.chief.dot('nuc', X(HW - 0.09), ym, ZN, 0.05); for (let q = 0; q < 4; q++) A.chief.dot('zym', X(li + 0.05 + (q % 2) * 0.06), y0 + 0.05 + Math.floor(q / 2) * 0.09, ZN, 0.022); }
          else A[key].dot('nuc', X(HW - 0.06), ym, ZN, mk === 'muc' ? 0.022 : 0.03, mk === 'muc' ? 0.05 : 0.04);
        }
        y += h; c++;
      }
    }
    // Drüsengrund
    const cap = ellipse(gx, YB + 0.22, HW, 0.24, 16).filter(p => p[1] <= YB + 0.221);
    add(antrum ? '_' : 'chief', antrum ? 'muc' : 'chief', [[gx + HW, YB + 0.215], ...cap.sort((a, b) => b[0] - a[0]), [gx - HW, YB + 0.215]], gi, 1);
    (antrum ? A._ : A.chief).dot('nuc', gx, YB + 0.08, ZN, 0.05, 0.035);
  };
  GX.forEach((x, i) => gland(x, i)); gland(AX, 3);
  // Oberflächenepithel zwischen den Foveolae
  const surf = (xa, xb) => { const n = Math.max(1, Math.round((xb - xa) / 0.13)), w = (xb - xa) / n; for (let i = 0; i < n; i++) { const a = xa + i * w + 0.006, b = xa + (i + 1) * w - 0.006, xm = (a + b) / 2; add('foveola', 'fov', box4(a, b, YS - 0.4, YS), -1, 0); A.foveola.poly('cup', box4(a + 0.008, b - 0.008, YS - 0.15, YS - 0.01), ZN); A.foveola.dot('nuc', xm, YS - 0.31, ZN, 0.026, 0.06); } };
  surf(X0, GX[0] - HW); surf(GX[0] + HW, GX[1] - HW); surf(GX[1] + HW, GX[2] - HW); surf(GX[2] + HW, XC1); surf(XA0, AX - HW); surf(AX + HW, X1);
  // Lamina propria (bağlam), Muscularis mucosae, Submukoza; kılcallar ve bağ dokusu hücreleri
  { const B = acc(M);
    for (const [xa, xb] of [[X0, XC1], [XA0, X1]]) { B.put('lp', plate(box4(xa, xb, YM, YS - 0.2), -0.5, 0, M.lp)); B.put('mm', plate(box4(xa, xb, Y2, YM), -0.5, 0, M.mm)); B.put('sub', plate(box4(xa, xb, Y3, Y2), -0.5, 0, M.sub)); }
    const gaps = [[X0 + 0.06, GX[0] - 0.47], [GX[0] + 0.47, GX[1] - 0.47], [GX[1] + 0.47, GX[2] - 0.47], [GX[2] + 0.47, XC1 - 0.06], [XA0 + 0.05, AX - 0.45], [AX + 0.45, X1 - 0.05]];
    for (const [xa, xb] of gaps) { if (xb - xa < 0.12) continue; const xm = (xa + xb) / 2, pts = []; for (let y = YM + 0.1; y < YS - 0.5; y += 0.3) pts.push([xm + (rnd() - 0.5) * (xb - xa) * 0.5, y]); B.put('cap', wire(pts.map(p => [...p, 0.01]), 0.022, M.cap, 30, 4)); for (let k = 0; k < 8; k++) B.dot('lpN', xa + rnd() * (xb - xa), YM + 0.1 + rnd() * (YS - YM - 0.7), 0.012, 0.022, 0.03, rnd() * 3); }
    g.add(block(new THREE.Group().add(...B.meshes()))); }
  for (const k of Object.keys(A)) part(g, k, ...A[k].meshes(), ...(k === 'dcell' ? [fuse(dproc, M.dproc)] : []));
  // Schleim-Bicarbonat-Schicht (Schleimhautbarriere)
  part(g, 'barrier', box(XC1 - X0, 0.42, 0.6, M.gel, (X0 + XC1) / 2, YS + 0.21, -0.2), box(X1 - XA0, 0.42, 0.6, M.gel, (XA0 + X1) / 2, YS + 0.21, -0.2));
  g.add(textPlate('Schleim, HCO₃⁻', 0.3, -1.4, YS + 0.21, 0.14), textPlate('Korpus', 0.34, -0.9, 3.86, 0.05), textPlate('Antrum', 0.34, AX, 3.86, 0.05));
  // H⁺ (kırmızı) bez lümeninden yukarı, HCO₃⁻ (mavi) Schleim'da
  const NH = 27, NB = 22, hp = flow(g, NH, 0.035, 0xff3048), hb = flow(g, NB, 0.032, 0x3a7dff);
  const HP = Array.from({ length: NH }, (_, i) => [GX[i % 3], rnd(), 0.12 + rnd() * 0.05]), HB = Array.from({ length: NB }, () => [X0 + rnd() * (X1 - X0), rnd(), YS + 0.05 + rnd() * 0.12]);
  const tick = t => {
    HP.forEach(([x, ph, v], i) => { const u = (t * v + ph) % 1, y = 0.2 + u * (YS + 0.55 - 0.2); setAt(hp, i, x + 0.02 * Math.sin(u * 20 + i), y, ZC + 0.03, u > 0.97 ? 0 : 1); });
    HB.forEach(([x, ph, y], i) => { const u = (t * 0.08 + ph) % 1; setAt(hb, i, x, y + 0.08 * Math.sin(u * TAU), ZC + 0.03, x > XC1 && x < XA0 ? 0 : 1); });
    hp.instanceMatrix.needsUpdate = hb.instanceMatrix.needsUpdate = true;
  };
  tick(0);
  // Regionen: Kardia, Korpus, Antrum (küçük şemalar)
  { const R = acc(M), PY1 = -2.15, PY0 = -3.85, H = 1.5, PW = 1.85;
    [['Kardia', 0.5, 'card'], ['Korpus', 0.25, 'corp'], ['Pylorus', 0.5, 'antr']].forEach(([name, depth, kind], i) => {
      const x0 = X0 + i * (PW + 0.175), x1 = x0 + PW, yp = PY1 - 0.08 - depth * H;
      R.put('pbg', plate(box4(x0, x1, PY0, PY1), -0.15, 0, M.pbg));
      R.poly('pmm', box4(x0, x1, PY0, PY0 + 0.1), 0.004); R.poly('pepi', box4(x0, x1, PY1 - 0.08, PY1), 0.004);
      for (const f of [0.2, 0.5, 0.8]) {
        const x = x0 + PW * f;
        R.shape('pepi', uShape(x, PY1 - 0.04, yp, 0.15, 6), 0.006); R.poly('plum', box4(x - 0.022, x + 0.022, yp + 0.06, PY1 - 0.01), 0.01);
        if (kind === 'corp') { R.poly('ppar', box4(x - 0.07, x + 0.07, yp - 0.55, yp + 0.02), 0.008); R.poly('pchief', box4(x - 0.07, x + 0.07, PY0 + 0.14, yp - 0.55), 0.008); for (let y = yp - 0.05; y > PY0 + 0.2; y -= 0.12) R.dot('plum', x, y, 0.012, 0.012); }
        else for (const b of (kind === 'card' ? [-1, 1] : [0])) {
          const pts = path(Array.from({ length: 6 }, (_, k) => [x + b * 0.12 * Math.min(1, k / 2) + 0.06 * Math.sin(k * 2.2 + f * 5), yp + 0.02 - k * (yp - PY0 - 0.2) / 5]), 20);
          R.shape('pmuc', band(pts, 0.07), 0.008);
          if (kind === 'antr') for (let k = 3; k < 20; k += 6) R.dot('pg', pts[k][0] + 0.05, pts[k][1], 0.012, 0.03);
        }
      }
      const fr = [[x0, PY0], [x1, PY0], [x1, PY1], [x0, PY1], [x0, PY0]];
      R.put('frame', fuse(fr.slice(1).map((p, k) => rod(V(fr[k][0], fr[k][1], 0.03), V(p[0], p[1], 0.03), 0.016, M.frame, 4)), M.frame));
      R.put('white', rod(V(x0 + 0.07, PY1 - 0.02, 0.03), V(x0 + 0.07, yp, 0.03), 0.02, M.white, 4));
      g.add(textPlate(name, 0.32, (x0 + x1) / 2, PY1 + 0.22, 0.05));
    });
    part(g, 'regions', ...R.meshes()); }
  // etiket noktaları: Korpus'un sağ bezi (gi = 2, s = +1) ve Antrum
  const pick = (key, gi, s, y) => { const l = cells.filter(c => c.key === key && (gi == null || c.gi === gi) && (s == null || c.s === s)); const c = l.reduce((b, q) => (Math.abs(q.c[1] - y) < Math.abs(b.c[1] - y) ? q : b), l[0]); return V(c.c[0], c.c[1], ZC); };
  items.foveola = { at: pick('foveola', 2, 1, 2.7) }; items.neck = { at: pick('neck', 2, 1, 1.75) }; items.parietal = { at: pick('parietal', 2, 1, 0.7) };
  items.chief = { at: pick('chief', 2, 1, -0.4) }; items.ecl = { at: pick('ecl', 2, 1, -0.6) }; items.gcell = { at: pick('gcell', 3, 1, 0.2) }; items.dcell = { at: pick('dcell', 3, 1, 0) };
  items.regions = { at: V(X0 + 1.5 * 1.85 + 0.175 + 0.4, -3.2, 0.012) }; items.barrier = { at: V(2.5, YS + 0.21, 0.1) };
  column(items, Object.keys(items), 3.4, -3.9, 3.9, ZC);
  reserve(g, X0, 5.8, -3.9, 3.98);
  return { group: g, items, dir: V(0.14, 0.16, 1), tick };
}

// yuvarlak uçlu tüp duvarı (zotte: yEnd > y0, uç yukarıda; kript: yEnd < y0, dip aşağıda): dış çizgi O (yarıçap r) ve th
// kadar içerideki çizgi I aynı parametreyle (hücreler [O[k], O[k + 1], I[k + 1], I[k]] dörtgenleri)
function capPair(x, y0, yEnd, r, th, step) {
  const up = yEnd > y0 ? 1 : -1, Ls = Math.abs(yEnd - y0) - r, La = Math.PI * r, L = 2 * Ls + La, n = Math.max(4, Math.round(L / step)), yc = yEnd - up * r, O = [], I = [];
  for (let i = 0; i <= n; i++) {
    const s = i * L / n;
    if (s <= Ls) { const y = y0 + up * s; O.push([x - r, y]); I.push([x - r + th, y]); }
    else if (s <= Ls + La) { const a = Math.PI - up * (s - Ls) / r; O.push([x + r * Math.cos(a), yc + r * Math.sin(a)]); I.push([x + (r - th) * Math.cos(a), yc + (r - th) * Math.sin(a)]); }
    else { const y = yc - up * (s - Ls - La); O.push([x + r, y]); I.push([x + r - th, y]); }
  }
  return { O, I, n };
}
const quadK = (P, k, sh = 0.006) => { const q = [P.O[k], P.O[k + 1], P.I[k + 1], P.I[k]], cx = q.reduce((a, p) => a + p[0], 0) / 4, cy = q.reduce((a, p) => a + p[1], 0) / 4; return q.map(([x, y]) => [x + (cx - x) * sh * 8, y + (cy - y) * sh * 8]); };
const mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];

// ---------------------------------------------------------------------------------------------------------------
// 3. basamak: Dünndarm. Üstte büyütülmüş iki Zotte ve iki Lieberkühn-Krypte (ön yüz kesit, epitel kabartma): Zotte'de
// yüksek prizmatik Enterozyten ve parlak Bürstensaum (mikrovilluslar), aralarında soluk Becherzellen; Zotte'nin içinde
// Lamina propria, kılcal ağ (canlı: kan), ortada Chylusgefäß (canlı: şilomikronlar) ve iki düz kas teli. Kript duvarında
// kök ve çoğalan hücreler (koyu çekirdekler, bir mitoz), dipte kök hücreleri arasında parlak kırmızı granüllü
// Paneth-Zellen, bir enteroendokrine Zelle (sarı-turuncu, bazal granüller). Altta bağırsak duvarı şeridi, üç bölüm yan yana:
// Duodenum (geniş yaprak biçimli Zotten, Submukoza'da Brunner-Drüsen, kanalları Muscularis mucosae'yi geçer), Jejunum
// (yüksek Kerckring-Falte: Mukoza ve Submukoza'dan, üstü Zotten'le kaplı; uzun Zotten), Ileum (kısa Zotten, Peyer-Plaque:
// Lymphfollikel'ler ve zotsuz kubbe); en altta bölüm çubuğu. Altın çerçeve: üstteki büyütmenin yeri.
// ---------------------------------------------------------------------------------------------------------------
function small() {
  const g = new THREE.Group(), items = {}, rnd = rng(37), Z0 = -0.35, ZE = 0.05, ZN = 0.056;
  const M = {
    lp: std(0xf4d3dc, { emissive: 0.2 }), lpF: flatMat(0xf4d3dc, 0.2), ent: std(0xe78aa8, { emissive: 0.18 }), bb: std(0xc42c7e, { emissive: 0.35 }), nuc: flatMat(0x45246e, 0.2),
    gob: std(0xe6eafa, { emissive: 0.3 }), gobT: flatMat(0xd2d8f3, 0.3), cr: std(0xc86f9c, { emissive: 0.18 }), crN: flatMat(0x2f1858, 0.18), pan: std(0xeaa0b4, { emissive: 0.2 }), panG: flatMat(0xe8203a, 0.35),
    eec: std(0xf2b23e, { emissive: 0.26 }), eecG: flatMat(0x8a4a08, 0.15), cap: std(0xd8333f, { emissive: 0.3 }), lac: std(0xfff1c2, { emissive: 0.35 }), lacW: flatMat(0xd9c38a, 0.25), smc: std(0xb2405f, { emissive: 0.22 }), lym: flatMat(0x3b2266, 0.18),
    mm: std(0xc94f6e, { emissive: 0.18 }), sub: std(0xf5dde5, { emissive: 0.22 }), circ: std(0xd2607e, { emissive: 0.17 }), lon: std(0xbb4b6e, { emissive: 0.17 }), ser: std(0xf4ece2, { emissive: 0.26 }), musN: flatMat(0x5a2a6e, 0.18),
    vil: std(0xe48aa6, { emissive: 0.18 }), vilC: flatMat(0xf6dbe3, 0.22), fold: std(0xf2d0dc, { emissive: 0.2 }), bru: flatMat(0xe2e6f7, 0.28), bruN: flatMat(0x4b2a7a, 0.2), duct: flatMat(0xd88aa8, 0.2),
    fol: flatMat(0x5a3a8e, 0.2), folC: flatMat(0xb9a8de, 0.24), dome: std(0xe9a1bb, { emissive: 0.2 }),
    sD: std(0x9c6a12, { emissive: 0.25 }), sJ: std(0x2f7a3e, { emissive: 0.25 }), sI: std(0x2d5e9e, { emissive: 0.25 }), gold: basic(0xffd479),
  };
  const A = {}; for (const k of ['villus', 'crypt', 'enterocyte', 'goblet', 'paneth', 'eec', '_']) A[k] = acc(M);
  const cellAt = {}, mark = (k, p) => { (cellAt[k] ||= []).push(p); };
  const cen = q => [q.reduce((a, p) => a + p[0], 0) / q.length, q.reduce((a, p) => a + p[1], 0) / q.length];
  const YB = 1.3, flows = [];
  // Zotte: Epithelband entlang der Kontur, Lamina propria, Kapillaren, Chylusgefäß, glatte Muskelzellen
  const villus = (x, w, yT, seed) => {
    const r = w / 2, P = capPair(x, YB, yT, r, 0.3, 0.15), BO = offsetPath(P.O, 0.045);
    A.villus.put('lp', plate([...P.I, [x + r - 0.3, YB - 0.05], [x - r + 0.3, YB - 0.05]], Z0, 0, M.lp));
    for (let k = 0; k < P.n; k++) {
      const gob = (k + seed) % 6 === 2 && k + 1 < P.n && P.O[k][1] > YB + 0.25 && P.O[k + 1][1] > YB + 0.25;
      if (gob) {
        const q = [P.O[k], P.O[k + 2] || P.O[k + 1], P.I[k + 2] || P.I[k + 1], P.I[k]], c = cen(q), o = mix(P.O[k], P.O[k + 2] || P.O[k + 1], 0.5), ii = mix(P.I[k], P.I[k + 2] || P.I[k + 1], 0.5);
        A.goblet.put('gob', plate(q.map(p => mix(p, c, 0.05)), Z0, ZE, M.gob));
        A.goblet.poly('gobT', ellipse(...mix(o, ii, 0.36), 0.11, 0.1, 14), ZN); A.goblet.dot('nuc', ...mix(o, ii, 0.84), ZN, 0.05, 0.022, Math.atan2(ii[1] - o[1], ii[0] - o[0]) + Math.PI / 2);
        mark('goblet', c); k++; continue;
      }
      const q = quadK(P, k); A.enterocyte.put('ent', plate(q, Z0, ZE, M.ent));
      const o = mix(P.O[k], P.O[k + 1], 0.5), ii = mix(P.I[k], P.I[k + 1], 0.5); A.enterocyte.dot('nuc', ...mix(o, ii, 0.7), ZN, 0.025, 0.06, Math.atan2(ii[1] - o[1], ii[0] - o[0]) + Math.PI / 2);
      A.enterocyte.put('bb', plate([BO[k], BO[k + 1], P.O[k + 1], P.O[k]], Z0, ZE + 0.01, M.bb)); mark('enterocyte', cen(q));
    }
    // Kapillarnetz unter dem Epithel, Chylusgefäß in der Mitte, glatte Muskelzellen
    const C = capPair(x, YB, yT - 0.1, r - 0.42, 0.01, 0.1), cp = C.O.map(p => [...p, 0.012]);
    A.villus.put('cap', wire(cp, 0.03, M.cap, 60, 5));
    const lt = yT - 0.75;
    A.villus.put('lac', plate([[x - 0.09, YB - 0.05], [x + 0.09, YB - 0.05], ...ellipse(x, lt, 0.09, 0.09, 12).filter(p => p[1] >= lt).sort((a, b) => b[0] - a[0])], -0.1, 0.02, M.lac));
    for (const s of [-1, 1]) A.villus.put('smc', wire([[x + s * 0.2, YB + 0.05, 0.016], [x + s * 0.17, (YB + lt) / 2, 0.016], [x + s * 0.12, lt + 0.1, 0.016]], 0.016, M.smc, 10, 4));
    for (let k = 0; k < 7; k++) A.villus.dot('lym', x + (rnd() - 0.5) * (w - 0.8), YB + 0.2 + rnd() * (yT - YB - 0.8), 0.014, 0.03);
    flows.push({ cap: C.O, lac: [[x, lt], [x, YB - 0.05]] });
    return P;
  };
  // Krypte: Stamm- und Transitzellen, Paneth-Zellen am Grund, enteroendokrine Zelle, Becherzellen
  const crypt = (x, yBot, eecK, side) => {
    const r = 0.47, P = capPair(x, YB, yBot, r, 0.32, 0.19), mid = P.n / 2;
    for (let k = 0; k < P.n; k++) {
      const q = quadK(P, k), c = cen(q), o = mix(P.O[k], P.O[k + 1], 0.5), ii = mix(P.I[k], P.I[k + 1], 0.5), ang = Math.atan2(ii[1] - o[1], ii[0] - o[0]) + Math.PI / 2;
      const d = Math.abs(k + 0.5 - mid);
      if (d < 2.6 && Math.round(d) % 2 === 0) { A.paneth.put('pan', plate(q, Z0, ZE, M.pan)); for (let j = 0; j < 4; j++) A.paneth.dot('panG', ...mix(mix(o, ii, 0.58 + (j >> 1) * 0.2), mix(P.I[k], P.I[k + 1], j % 2 ? 0.75 : 0.25), 0.35), ZN, 0.032); A.paneth.dot('nuc', ...mix(o, ii, 0.2), ZN, 0.04, 0.032, ang); mark('paneth', c); }
      else if (k === eecK) { A.eec.put('eec', plate(q, Z0, ZE, M.eec)); for (let j = 0; j < 5; j++) A.eec.dot('eecG', ...mix(mix(P.O[k], P.O[k + 1], 0.1 + j * 0.2), ii, 0.1), ZN, 0.02); A.eec.dot('nuc', ...mix(o, ii, 0.55), ZN, 0.045, 0.04, ang); mark('eec', c); }
      else if (P.O[k][1] > YB - 0.3 && (k === 1 || k === P.n - 2)) { A.goblet.put('gob', plate(q, Z0, ZE, M.gob)); A.goblet.poly('gobT', ellipse(...mix(o, ii, 0.6), 0.07, 0.06, 10), ZN); A.goblet.dot('nuc', ...mix(o, ii, 0.15), ZN, 0.045, 0.02, ang); mark('goblet', c); }
      else { A.crypt.put('cr', plate(q, Z0, ZE, M.cr)); A.crypt.dot('crN', ...mix(o, ii, 0.4), ZN, 0.035, 0.05, ang); mark('crypt', c); if (k === (side > 0 ? 2 : P.n - 3)) for (let j = 0; j < 4; j++) A.crypt.dot('crN', ...mix(mix(o, ii, 0.4), mix(o, ii, 0.75), 0.5), ZN + 0.002, 0.012, 0.05, ang + (j - 1.5) * 0.4); }
    }
    A.crypt.put('lpF', face([...P.I, [x + r - 0.32, YB + 0.02], [x - r + 0.32, YB + 0.02]], 0.002, M.lpF));
  };
  villus(-0.9, 1.5, 3.85, 0); villus(1.95, 1.2, 3.35, 3);
  crypt(-2.3, -0.02, -1, 1); crypt(0.55, -0.02, 3, -1);
  // Lamina propria zwischen den Krypten und Muscularis mucosae (bağlam); yan kenarlarda yarım zotte
  A._.put('lp', plate([[-3.0, -0.08], [2.9, -0.08], [2.9, YB], [-3.0, YB]], -0.5, 0, M.lp));
  A._.put('mm', plate([[-3.0, -0.25], [2.9, -0.25], [2.9, -0.08], [-3.0, -0.08]], -0.5, 0, M.mm));
  for (let k = 0; k < 26; k++) { const x = -3.0 + rnd() * 5.9, y = 0.05 + rnd() * 1.15; if (Math.abs(x + 2.3) > 0.55 && Math.abs(x - 0.55) > 0.55) A._.dot('lym', x, y, 0.004, 0.026); }
  // Darmwand-Streifen: Duodenum | Jejunum | Ileum
  const SX = [-3.0, -1.03, 0.93, 2.9], YV = -2.2, YC = -2.5, YSM = -3.05, YMU = -3.42, YSE = -3.5;
  { const W = acc(M), F = acc(M), BR = acc(M), PY = acc(M);
    W.put('sub', plate([[SX[0], YSM], [SX[3], YSM], [SX[3], YC], [SX[0], YC]], -0.6, 0, M.sub));
    W.put('mm', plate([[SX[0], YC], [SX[3], YC], [SX[3], YC + 0.06], [SX[0], YC + 0.06]], -0.6, 0.004, M.mm));
    W.put('lp', plate([[SX[0], YC + 0.06], [SX[3], YC + 0.06], [SX[3], YV], [SX[0], YV]], -0.6, 0, M.lp));
    W.put('circ', plate([[SX[0], -3.25], [SX[3], -3.25], [SX[3], YSM], [SX[0], YSM]], -0.6, 0, M.circ));
    W.put('lon', plate([[SX[0], YMU], [SX[3], YMU], [SX[3], -3.25], [SX[0], -3.25]], -0.6, 0, M.lon));
    W.put('ser', plate([[SX[0], YSE], [SX[3], YSE], [SX[3], YMU], [SX[0], YMU]], -0.6, 0, M.ser));
    for (let k = 0; k < 90; k++) W.dot('musN', SX[0] + rnd() * 5.9, YMU + 0.03 + rnd() * (YSM - YMU - 0.06), 0.004, 0.04, 0.01, 0);
    const vil = (x, w, h, yb = YV) => { const P = finger(x, yb - 0.02, yb + h, w, 5); W.put('vil', slab(P, -0.6, 0, M.vil, 0.015)); W.poly('vilC', finger(x, yb - 0.02, yb + h - 0.05, w * 0.45, 5), 0.004); };
    const FX = (SX[1] + SX[2]) / 2, FW = 0.42, FT = -0.95, fold = [...finger(FX, YC + 0.06, FT, FW * 2, 8)];
    for (let x = SX[0] + 0.12; x < SX[3] - 0.08; x += 0.2) {
      const seg = x < SX[1] ? 0 : x < SX[2] ? 1 : 2;
      if (seg === 1 && Math.abs(x - FX) < FW + 0.1) continue;
      if (seg === 2 && Math.abs(x - 1.95) < 0.62) continue;
      if (seg === 0) { if (Math.round((x - SX[0]) / 0.2) % 2) continue; vil(x + 0.1, 0.3, 0.42); }
      else vil(x, 0.13, seg === 1 ? 0.62 : 0.36);
    }
    // Kerckring-Falte: Submukosa-Kern + Mukosa, Zotten ringsum
    F.put('fold', plate(fold, -0.6, 0.003, M.fold)); F.put('sub', plate(finger(FX, YC - 0.02, FT - 0.22, FW * 1.1, 8), -0.6, 0.004, M.sub));
    { const P = capPair(FX, YC + 0.06, FT, FW, 0.01, 0.15), Q = offsetPath(P.O, 1); for (let k = 1; k < P.n; k++) { const [x, y] = P.O[k], nx = Q[k][0] - x, ny = Q[k][1] - y; if (y < YV + 0.05) continue; const m = slab(finger(0, -0.03, 0.36, 0.12, 5), -0.6, 0, M.vil, 0.015); m.position.set(x, y, 0); m.rotation.z = Math.atan2(ny, nx) - Math.PI / 2; F.put('vil', m); } }
    // Brunner-Drüsen (Duodenum): Submukoza'da müköz uç parçalar, kanallar Muscularis mucosae'yi geçer
    for (let x = SX[0] + 0.25; x < SX[1] - 0.2; x += 0.42) { for (let q = 0; q < 6; q++) { const a = q * TAU / 6 + x; BR.dot('bru', x + 0.12 * Math.cos(a), -2.78 + 0.12 * Math.sin(a), 0.006, 0.085); BR.dot('bruN', x + 0.17 * Math.cos(a), -2.78 + 0.17 * Math.sin(a), 0.01, 0.022); } BR.dot('bru', x, -2.78, 0.006, 0.08); BR.put('duct', seg2([x, -2.7], [x + 0.05, YV + 0.1], 0.03, 0.008, M.duct)); }
    // Peyer-Plaque (Ileum): Lymphfollikel in Lamina propria und Submukosa, Dom ohne Zotten
    for (const [x, y] of [[1.55, -2.55], [1.95, -2.48], [2.35, -2.55]]) { PY.poly('fol', ellipse(x, y, 0.2, 0.3, 24), 0.012); PY.poly('folC', ellipse(x, y + 0.04, 0.09, 0.13, 18), 0.016); }
    PY.put('dome', slab(finger(1.95, YV - 0.02, YV + 0.28, 1.2, 10).map(([x, y]) => [x, YV + (y - YV) * 0.6]), -0.6, 0, M.dome, 0.015));
    g.add(block(new THREE.Group().add(...W.meshes())));
    part(g, 'plica', ...F.meshes()); part(g, 'brunner', ...BR.meshes()); part(g, 'peyer', ...PY.meshes());
    // Abschnitte: Leiste
    const S = acc(M);
    ['sD', 'sJ', 'sI'].forEach((k, i) => S.put(k, plate([[SX[i] + 0.03, -3.9], [SX[i + 1] - 0.03, -3.9], [SX[i + 1] - 0.03, -3.58], [SX[i] + 0.03, -3.58]], -0.2, 0, M[k])));
    part(g, 'segments', ...S.meshes());
    ['Duodenum', 'Jejunum', 'Ileum'].forEach((n, i) => g.add(textPlate(n, 0.3, (SX[i] + SX[i + 1]) / 2, -3.74, 0.05)));
    // Lupe: der vergrößerte Ausschnitt oben
    const gx0 = FX - 0.34, gy0 = FT - 0.15, gx1 = FX + 0.34, gy1 = FT + 0.62, fr = [[gx0, gy0], [gx1, gy0], [gx1, gy1], [gx0, gy1], [gx0, gy0]];
    g.add(thru(fuse([...fr.slice(1).map((p, i) => rod(V(fr[i][0], fr[i][1], 0.06), V(p[0], p[1], 0.06), 0.018, M.gold, 4)), rod(V(gx0, gy1, 0.06), V(-2.95, -0.28, 0.06), 0.01, M.gold, 4), rod(V(gx1, gy1, 0.06), V(2.85, -0.28, 0.06), 0.01, M.gold, 4)], M.gold)));
    items.plica = { at: V(FX, (YC + FT) / 2 - 0.1, 0.01) }; items.brunner = { at: V(SX[0] + 0.25 + 0.42 * 2, -2.78, 0.012) }; items.peyer = { at: V(1.95, -2.5, 0.018) }; items.segments = { at: V(-0.05, -3.66, 0.01) }; }
  for (const k of Object.keys(A)) part(g, k, ...A[k].meshes());
  // canlandırma: kılcallarda kan, Chylusgefäß'te şilomikronlar
  const NR = 40, NL = 14, red = flow(g, NR, 0.036, 0xc8102e), chy = flow(g, NL, 0.032, 0xfffbe8);
  const RB = Array.from({ length: NR }, (_, i) => [i % 2, rnd(), 0.08 + rnd() * 0.03]), CL = Array.from({ length: NL }, (_, i) => [i % 2, rnd(), 0.1 + rnd() * 0.04]);
  const tick = t => {
    RB.forEach(([v, ph, sp], i) => { const [x, y] = at01(flows[v].cap, (t * sp + ph) % 1); setAt(red, i, x, y, 0.05); });
    CL.forEach(([v, ph, sp], i) => { const [x, y] = at01(flows[v].lac, (t * sp + ph) % 1); setAt(chy, i, x + 0.03 * Math.sin(i * 2.1), y, 0.06); });
    red.instanceMatrix.needsUpdate = chy.instanceMatrix.needsUpdate = true;
  };
  tick(0);
  const near = (k, p) => { const l = cellAt[k] || [[0, 0]]; const c = l.reduce((b, q) => (Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(b[0] - p[0], b[1] - p[1]) ? q : b), l[0]); return V(c[0], c[1], ZE); };
  items.villus = { at: V(-0.9 + 0.35, 2.3, 0.004) }; items.enterocyte = near('enterocyte', [-0.05, 2.0]); items.goblet = near('goblet', [-0.1, 3.0]);
  items.crypt = near('crypt', [0.2, 1.0]); items.paneth = near('paneth', [0.55, 0.0]); items.eec = near('eec', [0.1, 0.6]);
  for (const k of ['enterocyte', 'goblet', 'crypt', 'paneth', 'eec']) items[k] = { at: items[k] };
  g.add(textPlate('Zotte', 0.32, -2.3, 3.7, 0.05));
  column(items, Object.keys(items), 3.4, -3.9, 3.9, ZE);
  reserve(g, -3.0, 5.8, -3.9, 3.9);
  return { group: g, items, dir: V(0.14, 0.16, 1), tick };
}

// ---------------------------------------------------------------------------------------------------------------
// 4. basamak: Dickdarm und Analkanal. Sol üstte kolon mukozasından blok: üst yüzde düzenli dizilmiş kript ağızları
// (Zotte yok), ön yüzde boyuna kesilmiş düz, derin Krypten (Muscularis mucosae'ye kadar): duvarlarında çok sayıda soluk
// Becherzelle, dipte kök hücreleri; yüzeyde ve kript ağızlarında ince fırçamsı kenarlı Kolonozyten. Sağda haustralı kolon
// parçası (ön-sol yüzünden pencere açılmış): önde Taenia libera (açık şerit), Haustren arasında içte Plicae semilunares,
// yanda sarı Appendices epiploicae. Solda ortada Appendix vermiformis'in enine kesiti: düzensiz lümen, az ve düzensiz
// Krypten, Mukoza ve Submukoza'da halka gibi Lymphfollikel'ler, kesintisiz Längsmuskelschicht. Altta Rektum → Analkanal
// şeridi (solda oral): Rektum'da uzun Krypten ve kesintisiz kas katmanları; Analkanal'da Zona columnaris, Linea dentata
// (beyaz zikzak), mehrschichtiges Plattenepithel (Anoderm), Zona cutanea (keratin, kıl kökü), Submukoza'da Corpus
// cavernosum recti, kalınlaşmış düz M. sphincter ani internus ve çizgili M. sphincter ani externus.
// ---------------------------------------------------------------------------------------------------------------
function colon() {
  const g = new THREE.Group(), items = {}, rnd = rng(53), Z0 = -0.5, ZE = 0.05, ZN = 0.056;
  const M = {
    lp: std(0xf4d3dc, { emissive: 0.2 }), lpF: flatMat(0xf6dde5, 0.22), ent: std(0xe78aa8, { emissive: 0.18 }), bb: std(0xc42c7e, { emissive: 0.32 }), nuc: flatMat(0x45246e, 0.2),
    gob: std(0xe6eafa, { emissive: 0.3 }), gobT: flatMat(0xd2d8f3, 0.3), cr: std(0xc86f9c, { emissive: 0.18 }), crN: flatMat(0x2f1858, 0.18), top: flatMat(0xeaa6bc, 0.2), mouth: flatMat(0x5a2c4a, 0.12), topG: flatMat(0xf2f3fc, 0.3),
    mm: std(0xc94f6e, { emissive: 0.18 }), sub: std(0xf5dde5, { emissive: 0.22 }), circ: std(0xd2607e, { emissive: 0.17 }), lon: std(0xbb4b6e, { emissive: 0.17 }), ser: std(0xf4ece2, { emissive: 0.26 }), musN: flatMat(0x5a2a6e, 0.18),
    tube: std(0xd99a8c, { emissive: 0.16, side: THREE.DoubleSide }), tubeI: std(0xe9a2b4, { emissive: 0.2, side: THREE.DoubleSide }), plica: std(0xdc8aa2, { emissive: 0.2 }), taen: std(0xf4e6d2, { emissive: 0.3, side: THREE.DoubleSide }), epi: std(0xf2cf58, { emissive: 0.3 }),
    fol: flatMat(0x5a3a8e, 0.2), folC: flatMat(0xb9a8de, 0.24), lum: flatMat(0x2a2d36, 0.05), apE: flatMat(0xe78aa8, 0.18), apS: flatMat(0xf5dde5, 0.22), apC: flatMat(0xd2607e, 0.17), apL: flatMat(0xbb4b6e, 0.17), apSe: flatMat(0xf4ece2, 0.26), apG: flatMat(0xe6eafa, 0.3), apLp: flatMat(0xf4d3dc, 0.2),
    sq: flatMat(0xee9fb7, 0.2), sqB: flatMat(0xb0619a, 0.2), ker: flatMat(0xf6d9b8, 0.3), hair: flatMat(0x3a2418, 0.1), hairS: flatMat(0xd9a77c, 0.2), cav: flatMat(0xc2283a, 0.26), cavW: flatMat(0xe9b6c4, 0.22), cmI: flatMat(0xc8506e, 0.17),
    rF: flatMat(0xf4d3dc, 0.2), lonF: flatMat(0xbb4b6e, 0.17), advF: flatMat(0xf4ece2, 0.26), rC: flatMat(0xe6eafa, 0.3), rW: flatMat(0xe78aa8, 0.18), white: basic(0xffffff),
  };
  const ext = new THREE.MeshStandardMaterial({ map: bandTexture([[0.62, '#c9384e'], [0.38, '#6e1426']], 34), roughness: 0.6, emissive: 0x501018, emissiveIntensity: 0.3 });
  const A = {}; for (const k of ['crypts', 'gobletc', 'colonocyte', '_']) A[k] = acc(M);
  const cellAt = {}, mark = (k, p) => { (cellAt[k] ||= []).push(p); };
  const cen = q => [q.reduce((a, p) => a + p[0], 0) / q.length, q.reduce((a, p) => a + p[1], 0) / q.length];
  // Schleimhautblock: Krypten (vorn längs getroffen), Oberfläche mit Kryptenmündungen
  const BX0 = -3.0, BX1 = 0.25, YT = 3.5, YK = 1.0, YMM = 0.78, YSB = 0.55, D = 1.0, CX = [-2.55, -1.75, -0.95, -0.15];
  A._.put('lp', plate([[BX0, YMM], [BX1, YMM], [BX1, YT - 0.02], [BX0, YT - 0.02]], -D, 0, M.lp));
  A._.put('mm', plate([[BX0, YSB + 0.15], [BX1, YSB + 0.15], [BX1, YMM], [BX0, YMM]], -D, 0, M.mm));
  A._.put('sub', plate([[BX0, YSB], [BX1, YSB], [BX1, YSB + 0.15], [BX0, YSB + 0.15]], -D, 0, M.sub));
  for (const [i, x] of CX.entries()) {
    const P = capPair(x, YT, YK, 0.31, 0.24, 0.16), mid = P.n / 2;
    for (let k = 0; k < P.n; k++) {
      const q = quadK(P, k), c = cen(q), o = mix(P.O[k], P.O[k + 1], 0.5), ii = mix(P.I[k], P.I[k + 1], 0.5), ang = Math.atan2(ii[1] - o[1], ii[0] - o[0]) + Math.PI / 2, d = Math.abs(k + 0.5 - mid);
      if (d < 1.6) { A.crypts.put('cr', plate(q, Z0, ZE, M.cr)); A.crypts.dot('crN', ...mix(o, ii, 0.45), ZN, 0.04, 0.05, ang); mark('crypts', c); }
      else if (P.O[k][1] > YT - 0.45 || (k + i) % 3 === 0) { A.colonocyte.put('ent', plate(q, Z0, ZE, M.ent)); A.colonocyte.dot('nuc', ...mix(o, ii, 0.35), ZN, 0.025, 0.055, ang); A.colonocyte.put('bb', plate([mix(P.I[k], o, -0.04), mix(P.I[k + 1], o, -0.04), mix(P.I[k + 1], o, 0.1), mix(P.I[k], o, 0.1)], Z0, ZE + 0.008, M.bb)); mark('colonocyte', c); }
      else { A.gobletc.put('gob', plate(q, Z0, ZE, M.gob)); A.gobletc.poly('gobT', ellipse(...mix(o, ii, 0.62), 0.075, 0.065, 10), ZN); A.gobletc.dot('nuc', ...mix(o, ii, 0.15), ZN, 0.05, 0.02, ang); mark('gobletc', c); }
    }
    A.crypts.put('lpF', face([...P.I, [x + 0.31 - 0.24, YT], [x - 0.31 + 0.24, YT]], 0.002, M.lpF));
    for (let k = 0; k < 4; k++) A._.dot('musN', x + 0.4, YK + 0.2 + k * 0.55, 0.004, 0.025, 0.035);
  }
  // Oberflächenepithel zwischen den Kryptenmündungen (Kolonozyten)
  for (let j = 0; j < CX.length + 1; j++) {
    const xa = j === 0 ? BX0 : CX[j - 1] + 0.31, xb = j === CX.length ? BX1 : CX[j] - 0.31, n = Math.max(1, Math.round((xb - xa) / 0.2)), w = (xb - xa) / n;
    for (let i = 0; i < n; i++) { const a = xa + i * w + 0.006, b = xa + (i + 1) * w - 0.006; A.colonocyte.put('ent', plate([[a, YT - 0.34], [b, YT - 0.34], [b, YT], [a, YT]], Z0, ZE, M.ent)); A.colonocyte.put('bb', plate([[a, YT], [b, YT], [b, YT + 0.035], [a, YT + 0.035]], Z0, ZE + 0.008, M.bb)); A.colonocyte.dot('nuc', (a + b) / 2, YT - 0.24, ZN, 0.025, 0.055); mark('colonocyte', [(a + b) / 2, YT - 0.17]); }
  }
  // Oberfläche (Aufsicht): Kryptenmündungen in regelmäßigen Reihen
  { const sh = [[BX0, 0], [BX1, 0], [BX1, D - 0.02], [BX0, D - 0.02]], top = face(sh, 0, M.top), mouths = [], gd = [];
    for (let r = 0; r < 3; r++) for (let i = 0; i < CX.length; i++) { const x = CX[i] + (r % 2) * 0.4, z = 0.2 + r * 0.3; if (x < BX1 - 0.15) { mouths.push([x, z, 0.002, 0.11, 0.07]); for (let q = 0; q < 6; q++) { const a = q * TAU / 6; gd.push([x + 0.17 * Math.cos(a), z + 0.11 * Math.sin(a), 0.003, 0.03, 0.02]); } } }
    const grp = new THREE.Group().add(top, discs(mouths, M.mouth, 14), discs(gd, M.topG, 8)); grp.rotation.x = -Math.PI / 2; grp.position.y = YT + 0.04;
    part(g, 'crypts', grp); }
  // haustriertes Kolon: Tänie, Haustren, Plicae semilunares, Appendices epiploicae (Fenster vorn links)
  { const cx = 1.7, zc = -0.55, Y0 = -1.95, Y1 = 3.6, HL = 1.11, rr = y => 0.72 + 0.17 * Math.pow(Math.sin(Math.PI * (((y - Y0) / HL) % 1)), 0.7);
    const a0 = (172 - 360) * RAD, a1 = 98 * RAD, T = [];
    const S = (r0, ang0 = a0, ang1 = a1) => (u, v) => { const a = ang0 + (ang1 - ang0) * u, y = Y0 + (Y1 - Y0) * v, r = rr(y) + r0; return V(cx + r * Math.cos(a), y, zc + r * Math.sin(a)); };
    T.push(sheet(S(0), 44, 70, M.tube), sheet(S(-0.06), 44, 70, M.tubeI));
    const tl = 62 * RAD; T.push(sheet(S(0.025, tl - 0.17, tl + 0.17), 6, 70, M.taen));
    for (let k = 1; k * HL + Y0 < Y1 - 0.05; k++) { const y = Y0 + k * HL, r = rr(y) - 0.05, t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.07, 6, 30, a1 - a0), M.plica); t.rotation.x = Math.PI / 2; t.rotation.z = a0; t.position.set(cx, y, zc); T.push(t); }
    const ap = []; for (let k = 0; k < 5; k++) { const y = Y0 + (k + 0.5) * HL, a = 5 * RAD, r = rr(y) + 0.12; ap.push(sphere(0.13, M.epi, cx + r * Math.cos(a), y + 0.1, zc + r * Math.sin(a), 1, 1.5, 1)); }
    T.push(fuse(ap, M.epi));
    part(g, 'taenia', ...T);
    g.add(textPlate('Kolon', 0.32, cx, 3.84, 0.05));
    const yt = Y0 + 2.5 * HL, rt = rr(yt) + 0.03; items.taenia = { at: V(cx + rt * Math.cos(tl), yt, zc + rt * Math.sin(tl)) }; }
  // Appendix vermiformis quer: Lymphfollikel ringsum, wenige Krypten, geschlossene Längsmuskelschicht
  { const P = acc(M), C = [-1.5, -0.8], R = 1.08, disc = (r, k, z) => P.poly(k, ellipse(C[0], C[1], r, r, 56), z);
    P.put('apSe', plate(ellipse(C[0], C[1], R, R, 56), -0.5, 0, M.ser)); disc(R - 0.05, 'apL', 0.004); disc(R - 0.2, 'apC', 0.006); disc(R - 0.42, 'apS', 0.008);
    for (let k = 0; k < 9; k++) { const a = k * TAU / 9 + 0.2, x = C[0] + 0.5 * Math.cos(a), y = C[1] + 0.5 * Math.sin(a); P.poly('fol', ellipse(x, y, 0.16, 0.13, 20, a), 0.012); P.poly('folC', ellipse(x, y, 0.07, 0.06, 14, a), 0.016); }
    disc(0.33, 'apLp', 0.014);
    for (let k = 0; k < 7; k++) { const a = k * TAU / 7 + 0.5, x = C[0] + 0.25 * Math.cos(a), y = C[1] + 0.25 * Math.sin(a); P.shape('apE', ellipse(x, y, 0.09, 0.05, 12, a), 0.018); P.poly('apG', ellipse(x, y, 0.045, 0.022, 10, a), 0.022); }
    P.poly('lum', loop([[-0.14, 0.02], [0.0, 0.16], [0.15, 0.05], [0.07, -0.13], [-0.1, -0.12]].map(([x, y]) => [C[0] + x, C[1] + y]), 24), 0.024);
    for (let k = 0; k < 70; k++) { const a = rnd() * TAU, r = R - 0.4 + rnd() * 0.32; P.dot('musN', C[0] + r * Math.cos(a), C[1] + r * Math.sin(a), 0.01, 0.012); }
    part(g, 'appendix', ...P.meshes());
    g.add(textPlate('Appendix', 0.3, C[0] - 0.75, C[1] + 1.14, 0.05));
    items.appendix = { at: V(C[0] + 0.5 * Math.cos(0.2), C[1] + 0.5 * Math.sin(0.2), 0.016) }; }
  // Rektum → Analkanal (oral links)
  { const R = acc(M), N = acc(M), X0 = -3.0, X1 = 2.9, XA = -0.15, XD = 0.95, XC = 2.15, YL = -2.42;
    const lay = (acc_, xa, xb, y0, y1, k, z = 0.004) => acc_.poly(k, [[xa, y0], [xb, y0], [xb, y1], [xa, y1]], z);
    R.put('lp', plate([[X0, -3.9], [XA, -3.9], [XA, YL], [X0, YL]], -0.5, 0, M.lp));
    lay(R, X0, XA, -3.05, -3.0, 'cmI'); lay(R, X0, XA, -3.3, -3.05, 'rF'); lay(R, X0, XA, -3.58, -3.3, 'cmI'); lay(R, X0, XA, -3.8, -3.58, 'lonF'); lay(R, X0, XA, -3.9, -3.8, 'advF');
    for (let x = X0 + 0.2; x < XA - 0.1; x += 0.34) { R.shape('rW', uShape(x, YL, -2.95, 0.22, 6), 0.006); R.poly('rC', [[x - 0.03, YL], [x + 0.03, YL], [x + 0.03, -2.85], [x - 0.03, -2.85]], 0.008); for (let y = -2.55; y > -2.9; y -= 0.11) R.dot('rC', x + 0.075 * (Math.round(y * 10) % 2 ? 1 : -1), y, 0.01, 0.035, 0.045); }
    for (let k = 0; k < 60; k++) R.dot('musN', X0 + rnd() * (XA - X0), -3.32 - rnd() * 0.46, 0.008, 0.04, 0.01);
    part(g, 'rectum', ...R.meshes());
    // Analkanal
    N.put('lp', plate([[XA, -3.9], [X1, -3.9], [X1, YL], [XA, YL]], -0.5, 0, M.sub));
    const col = x => YL - 0.06 + 0.1 * Math.max(0, Math.sin((x - XA) * 6.2));
    const top = Array.from({ length: 40 }, (_, i) => { const x = XA + (XD - XA) * i / 39; return [x, col(x)]; });
    N.shape('lpF', [...top, [XD, -2.95], [XA, -2.95]], 0.004);
    for (let x = XA + 0.18; x < XD - 0.1; x += 0.3) { N.shape('rW', uShape(x, col(x), -2.78, 0.18, 6), 0.006); N.poly('rC', [[x - 0.025, col(x)], [x + 0.025, col(x)], [x + 0.025, -2.7], [x - 0.025, -2.7]], 0.008); }
    const zig = Array.from({ length: 9 }, (_, i) => [XD + (i % 2 ? 0.07 : -0.07), YL - 0.04 - i * 0.07]);
    N.put('white', fuse(zig.slice(1).map((p, i) => rod(V(zig[i][0], zig[i][1], 0.02), V(p[0], p[1], 0.02), 0.018, M.white, 4)), M.white));
    const pap = x => -2.82 + 0.1 * Math.max(0, Math.cos((x - XD) * 7)) ** 2;
    const bl = Array.from({ length: 40 }, (_, i) => { const x = XD + (X1 - XD) * i / 39; return [x, pap(x)]; });
    N.shape('sq', [[XD, YL], [X1, YL], ...[...bl].reverse()], 0.006); N.put('sqB', fuse(bl.slice(1).map((p, i) => rod(V(bl[i][0], bl[i][1], 0.012), V(p[0], p[1], 0.012), 0.025, M.sqB, 4)), M.sqB));
    for (let x = XD + 0.06; x < X1 - 0.04; x += 0.11) for (let y = YL - 0.06; y > pap(x) + 0.05; y -= 0.1) N.dot('nuc', x + (rnd() - 0.5) * 0.03, y, 0.012, y > YL - 0.12 ? 0.04 : 0.022, y > YL - 0.12 ? 0.01 : 0.02);
    N.poly('ker', [[XC, YL - 0.05], [X1, YL - 0.05], [X1, YL + 0.03], [XC, YL + 0.03]], 0.014);
    N.shape('hairS', band([[2.55, YL - 0.02], [2.5, -2.9], [2.45, -3.15]], 0.07), 0.016); N.put('hair', seg2([2.57, YL + 0.15], [2.48, -3.08], 0.018, 0.02, M.hair));
    for (const [x, y, rx, ry] of [[-0.02, -3.12, 0.16, 0.08], [0.32, -3.1, 0.14, 0.09], [0.62, -3.14, 0.15, 0.07], [0.15, -3.25, 0.1, 0.05], [0.5, -3.27, 0.09, 0.05]]) { N.poly('cavW', ellipse(x, y, rx + 0.025, ry + 0.025, 18), 0.008); N.poly('cav', ellipse(x, y, rx, ry, 18), 0.01); }
    lay(N, 0.85, X1, -3.62, -3.0, 'cmI', 0.006); lay(N, XA, 0.85, -3.62, -3.4, 'cmI', 0.006);
    for (let k = 0; k < 70; k++) N.dot('musN', 0.9 + rnd() * (X1 - 0.95), -3.05 - rnd() * 0.54, 0.01, 0.045, 0.01);
    const ex = box(X1 - 1.05, 0.26, 0.2, ext, (X1 + 1.05) / 2, -3.76, -0.05); N.put('_ext', ex);
    lay(N, XA, 1.05, -3.9, -3.62, 'lonF', 0.006);
    M._ext = ext; part(g, 'anal', ...N.meshes());
    g.add(textPlate('Rektum', 0.3, (X0 + XA) / 2, YL + 0.2, 0.05), textPlate('Analkanal', 0.3, (XA + X1) / 2 + 0.2, YL + 0.2, 0.05));
    items.rectum = { at: V(-1.42, -2.62, 0.008) }; items.anal = { at: V(2.0, -3.76, 0.05) }; }
  for (const k of Object.keys(A)) part(g, k, ...A[k].meshes());
  const near = (k, p) => { const l = cellAt[k] || [[0, 0]]; const c = l.reduce((b, q) => (Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(b[0] - p[0], b[1] - p[1]) ? q : b), l[0]); return { at: V(c[0], c[1], ZE) }; };
  items.crypts = near('crypts', [-0.15, 1.1]); items.gobletc = near('gobletc', [0.06, 2.2]); items.colonocyte = near('colonocyte', [-0.55, 3.3]);
  column(items, Object.keys(items), 3.4, -3.9, 3.9, ZE);
  reserve(g, -3.0, 5.8, -3.9, 3.98);
  return { group: g, items, dir: V(0.12, 0.3, 1) };
}

// noktanın açık çizgiye (noktalar [x, y]) uzaklığı
function distPath(c, x, y) {
  let d = Infinity;
  for (let i = 0; i < c.length - 1; i++) { const [ax, ay] = c[i], [bx, by] = c[i + 1], dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); d = Math.min(d, Math.hypot(x - ax - dx * t, y - ay - dy * t)); }
  return d;
}

// ---------------------------------------------------------------------------------------------------------------
// 5. basamak: Pankreas. Üstte HE gibi bir alan: iki lobülü ayıran interlobuläres Septum (bağ dokusu, arter ve ven,
// ortasında interlobulärer Gang: prizmatik epitel, kalın bağ dokusu kılıfı), lobüllerde sık seröse Azini (bazal bazofil mor,
// apikal eozinofil Zymogengranula; bazılarının ortasında soluk zentroazinäre Zelle), açık renkli kılcalı bol Langerhans-
// Insel, intralobulärer Gang ve ona açılan ince Schaltstücke. Altta üç pencere: büyütülmüş Azinus (piramit hücreler, ortada
// zentroazinäre Zellen, Schaltstück'ün başı), immünhistokimya renkli Insel (B-Zellen mavi ortada; A kırmızı, D yeşil, PP sarı
// daha çok kenarda; kılcallar), Parotis (seröse Azini, eozinofil Streifenstück bazal çizgilenmeyle, yağ hücreleri; ada ve
// zentroazinäre Zelle yok).
// ---------------------------------------------------------------------------------------------------------------
function pancreas() {
  const g = new THREE.Group(), items = {}, rnd = rng(61), Z0 = -0.4, ZE = 0.05;
  const M = {
    bg: std(0xe9cddb, { emissive: 0.2 }), bas: flatMat(0x7a5cc0, 0.2), api: flatMat(0xf08aa8, 0.22), zg: flatMat(0xe8406e, 0.3), nuc: flatMat(0x3c2068, 0.2), lum: flatMat(0xfbf3f6, 0.3), cen: flatMat(0xeef0f6, 0.32), cenN: flatMat(0xa69cc8, 0.24),
    sep: flatMat(0xf6e2ea, 0.26), fibN: flatMat(0x6a3f8e, 0.18), art: flatMat(0xd04a5e, 0.22), ven: flatMat(0xb85a8a, 0.2), blood: flatMat(0xfbe3e3, 0.24), rbc: flatMat(0xcf3a30, 0.24),
    dSh: flatMat(0xf0c8d6, 0.22), dEp: flatMat(0xb79ad6, 0.22), dL: flatMat(0xfbf6fa, 0.3), sec: flatMat(0xf4b2c8, 0.26), icd: flatMat(0xd9cde8, 0.26),
    isl: flatMat(0xf5e4ec, 0.28), islN: flatMat(0x9c86c2, 0.22), islCap: std(0xd8333f, { emissive: 0.3 }), islR: flatMat(0xd9b9cc, 0.22),
    acC: std(0x8a6cc8, { emissive: 0.2 }), acA: flatMat(0xf08aa8, 0.22), cC: std(0xeef0f6, { emissive: 0.32 }), duc: std(0xd9cde8, { emissive: 0.26 }),
    B: std(0x3f9ae0, { emissive: 0.3 }), Ac: std(0xe0464f, { emissive: 0.3 }), Dc: std(0x3cba6a, { emissive: 0.3 }), PP: std(0xe8c040, { emissive: 0.3 }), Bn: flatMat(0x1d3a6a, 0.15), An: flatMat(0x5e1418, 0.15), exo: flatMat(0xb8abd0, 0.18),
    fat: flatMat(0xffffff, 0.4), fatR: flatMat(0xd9b2c4, 0.22), str: flatMat(0xe86a8a, 0.24), strL: flatMat(0x9a2a50, 0.2), pbg: std(0xe9cddb, { emissive: 0.2 }), frame: basic(0x9aa3b2),
  };
  // Feld: zwei Läppchen, interlobuläres Septum, Insel, Gänge, Azini
  const FX0 = -3.0, FX1 = 2.9, FY0 = -1.35, FY1 = 3.9;
  const SEP = path([[FX0, 2.15], [-1.4, 2.45], [0.1, 2.25], [1.5, 2.05], [FX1, 2.4]], 40), SW = 0.3, IC = [-1.35, 0.35], IR = 0.72, DUCT = at01(SEP, 0.56), ILD = [0.95, 0.55];
  const AC = acc(M), SE = acc(M), DU = acc(M), IS = acc(M), BG = acc(M), CE = acc(M);
  BG.put('bg', plate([[FX0, FY0], [FX1, FY0], [FX1, FY1], [FX0, FY1]], -0.4, 0, M.bg));
  const acini = [];
  for (let j = 0; j < 14; j++) for (let i = 0; i < 13; i++) {
    const x = FX0 + 0.22 + i * 0.47 + (j % 2) * 0.235 + (rnd() - 0.5) * 0.08, y = FY0 + 0.22 + j * 0.41 + (rnd() - 0.5) * 0.08, r = 0.19 + rnd() * 0.04;
    if (x > FX1 - r || y > FY1 - r || x < FX0 + r || y < FY0 + r) continue;
    if (distPath(SEP, x, y) < SW + r + 0.02 || Math.hypot(x - IC[0], y - IC[1]) < IR + r + 0.04 || Math.hypot(x - ILD[0], y - ILD[1]) < 0.17 + r) continue;
    acini.push([x, y, r]);
  }
  acini.forEach(([x, y, r], n) => {
    AC.poly('bas', ellipse(x, y, r, r * 0.92, 16, rnd()), 0.004); AC.poly('api', ellipse(x, y, r * 0.55, r * 0.5, 12), 0.008);
    for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + rnd(); AC.dot('zg', x + r * 0.32 * Math.cos(a), y + r * 0.3 * Math.sin(a), 0.012, 0.022); AC.dot('nuc', x + r * 0.72 * Math.cos(a + 0.5), y + r * 0.68 * Math.sin(a + 0.5), 0.012, 0.03); }
    if (n % 3 === 0) { CE.dot('cen', x, y, 0.016, 0.06, 0.04, rnd() * 3); CE.dot('cenN', x, y, 0.02, 0.03, 0.02); } else AC.dot('lum', x, y, 0.014, 0.025);
  });
  // Septum mit Gefäßen, Fibroblasten, interlobulärem Gang
  SE.shape('sep', band(SEP, SW), 0.006);
  for (let k = 0; k < 40; k++) { const [x, y, a] = at01(SEP, rnd()), o = (rnd() - 0.5) * SW * 1.6; SE.dot('fibN', x - Math.sin(a) * o, y + Math.cos(a) * o, 0.01, 0.05, 0.012, a); }
  for (const [u, k] of [[0.22, 'art'], [0.3, 'ven'], [0.82, 'art'], [0.88, 'ven']]) { const [x, y] = at01(SEP, u), big = k === 'ven'; SE.poly(k, ellipse(x, y, big ? 0.16 : 0.11, big ? 0.1 : 0.11, 18), 0.012); SE.poly('blood', ellipse(x, y, big ? 0.13 : 0.06, big ? 0.07 : 0.06, 14), 0.014); SE.dot('rbc', x, y, 0.016, 0.03); }
  DU.poly('dSh', ellipse(DUCT[0], DUCT[1], 0.3, 0.24, 28), 0.012); DU.poly('dEp', ellipse(DUCT[0], DUCT[1], 0.21, 0.155, 28), 0.014); DU.poly('dL', ellipse(DUCT[0], DUCT[1], 0.13, 0.08, 24), 0.016); DU.poly('sec', ellipse(DUCT[0], DUCT[1], 0.08, 0.04, 16), 0.018);
  for (let k = 0; k < 16; k++) { const a = k * TAU / 16; DU.dot('nuc', DUCT[0] + 0.17 * Math.cos(a), DUCT[1] + 0.12 * Math.sin(a), 0.02, 0.022, 0.03, a + Math.PI / 2); }
  // intralobulärer Gang und Schaltstücke
  DU.poly('dEp', ellipse(ILD[0], ILD[1], 0.16, 0.13, 20), 0.012); DU.poly('dL', ellipse(ILD[0], ILD[1], 0.07, 0.05, 14), 0.014);
  for (let k = 0; k < 8; k++) { const a = k * TAU / 8; DU.dot('nuc', ILD[0] + 0.12 * Math.cos(a), ILD[1] + 0.095 * Math.sin(a), 0.016, 0.02); }
  const nearA = acini.map(a => [a, Math.hypot(a[0] - ILD[0], a[1] - ILD[1])]).sort((p, q) => p[1] - q[1]).slice(0, 5).map(p => p[0]);
  for (const [x, y, r] of nearA) { const d = Math.hypot(x - ILD[0], y - ILD[1]), ux = (ILD[0] - x) / d, uy = (ILD[1] - y) / d; DU.put('icd', seg2([x + ux * r * 0.4, y + uy * r * 0.4], [ILD[0] - ux * 0.15, ILD[1] - uy * 0.12], 0.035, 0.018, M.icd)); }
  // Langerhans-Insel (HE): hell, kapillarreich
  IS.poly('islR', ellipse(IC[0], IC[1], IR + 0.04, IR * 0.92 + 0.04, 40), 0.006); IS.poly('isl', ellipse(IC[0], IC[1], IR, IR * 0.92, 40), 0.008);
  for (let k = 0; k < 70; k++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * (IR - 0.06); IS.dot('islN', IC[0] + d * Math.cos(a), IC[1] + d * Math.sin(a) * 0.92, 0.012, 0.028); }
  // kılcallar: hücre kordonları arasında kıvrılan ince damarlar (kenardan girip kenardan çıkar)
  for (let k = 0; k < 5; k++) { const a = k * TAU / 5 + rnd() * 0.6, b = a + Math.PI * (0.55 + rnd() * 0.4), r = IR - 0.06, pt = (u, w) => { const c = Math.cos(a + (b - a) * u), sn = Math.sin(a + (b - a) * u), q = r * (1 - Math.sin(u * Math.PI) * w); return [IC[0] + q * c, IC[1] + q * sn * 0.92]; }, w = 0.45 + rnd() * 0.3;
    const cp = path([0, 0.25, 0.5, 0.75, 1].map((u, j) => { const [x, y] = pt(u, w); return [x + (j % 2 ? (rnd() - 0.5) * 0.12 : 0), y + (j % 2 ? (rnd() - 0.5) * 0.12 : 0)]; }), 30);
    IS.put('islCap', wire(cp.map(([x, y]) => [x, y, 0.016]), 0.013, M.islCap, 30, 4)); }
  g.add(block(new THREE.Group().add(...BG.meshes())));
  part(g, 'acinus', ...AC.meshes()); part(g, 'septa', ...SE.meshes()); part(g, 'duct', ...DU.meshes()); part(g, 'islet', ...IS.meshes()); part(g, 'centro', ...CE.meshes());
  { const best = acini.filter(([x, y]) => x > 1.4 && y < 1.6 && y > 0.4).sort((p, q) => q[0] - p[0])[0] || acini[0]; items.acinus = { at: V(best[0] + best[2] * 0.6, best[1], 0.008) }; }
  items.septa = { at: V(...at01(SEP, 0.92).slice(0, 2), 0.008) }; items.duct = { at: V(DUCT[0] + 0.2, DUCT[1] - 0.1, 0.016) }; items.islet = { at: V(IC[0] + 0.3, IC[1] - 0.2, 0.01) };
  // Fenster: Azinus (vergrößert), Insel (Immunhistochemie), Parotis
  const WY0 = -3.9, WY1 = -1.95, WW = 1.85, WX = [-3.0, -0.975, 1.05], wc = i => [WX[i] + WW / 2, (WY0 + WY1) / 2];
  const frame = i => { const x0 = WX[i], x1 = x0 + WW, fr = [[x0, WY0], [x1, WY0], [x1, WY1], [x0, WY1], [x0, WY0]]; g.add(block(plate([[x0, WY0], [x1, WY0], [x1, WY1], [x0, WY1]], -0.2, 0, M.pbg))); g.add(thru(fuse(fr.slice(1).map((p, k) => rod(V(fr[k][0], fr[k][1], 0.07), V(p[0], p[1], 0.07), 0.016, M.frame, 4)), M.frame))); };
  { // vergrößerter Azinus: Pyramidenzellen, zentroazinäre Zellen, Schaltstück
    const W1 = acc(M), W2 = acc(M), W3 = acc(M), [cx, cy] = wc(0), R = 0.74, n = 9;
    frame(0);
    for (let k = 0; k < n; k++) {
      const a0 = k * TAU / n + 0.02 + 0.3, a1 = (k + 1) * TAU / n - 0.02 + 0.3, am = (a0 + a1) / 2;
      if (Math.abs(Math.atan2(Math.sin(am + 0.75), Math.cos(am + 0.75))) < 0.25) continue;
      const out = [0, 1, 2, 3, 4].map(q => { const a = a0 + (a1 - a0) * q / 4; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; });
      const cell = [...out, [cx + 0.2 * Math.cos(a1 - 0.08), cy + 0.2 * Math.sin(a1 - 0.08)], [cx + 0.2 * Math.cos(a0 + 0.08), cy + 0.2 * Math.sin(a0 + 0.08)]];
      W1.put('acC', slab(cell, -0.15, ZE, M.acC, 0.02));
      W1.poly('acA', sector(cx, cy, 0.22, 0.42, a0 + 0.06, a1 - 0.06, 4), ZE + 0.004);
      for (let q = 0; q < 5; q++) W1.dot('zg', cx + (0.26 + (q % 2) * 0.09) * Math.cos(a0 + 0.1 + q * (a1 - a0 - 0.2) / 4), cy + (0.26 + (q % 2) * 0.09) * Math.sin(a0 + 0.1 + q * (a1 - a0 - 0.2) / 4), ZE + 0.008, 0.032);
      W1.dot('nuc', cx + 0.56 * Math.cos(am), cy + 0.56 * Math.sin(am), ZE + 0.008, 0.08, 0.07);
    }
    // zentroazinäre Zellen in der Azinusmitte, Schaltstück nach rechts unten
    for (const [dx, dy, rot] of [[-0.09, 0.06, 0.4], [0.1, -0.05, 0.4], [0.02, 0.15, -0.6]]) { W2.put('cC', slab(ellipse(cx + dx, cy + dy, 0.15, 0.09, 14, rot), -0.15, ZE + 0.01, M.cC, 0.02)); W2.dot('cenN', cx + dx, cy + dy, ZE + 0.016, 0.07, 0.035, rot); }
    const dpath = [[cx + 0.22, cy - 0.2], [cx + 0.5, cy - 0.5], [cx + 0.78, cy - 0.86]];
    W3.put('duc', slab(band(path(dpath, 8), 0.14), -0.15, ZE, M.duc, 0.02)); W3.put('dL', face(band(path(dpath, 8), 0.035), ZE + 0.006, M.dL));
    for (let q = 0; q < 4; q++) { const [x, y] = at01(path(dpath, 8), 0.15 + q * 0.25); for (const s of [-1, 1]) W3.dot('nuc', x + s * 0.07, y + s * 0.07, ZE + 0.01, 0.035, 0.025); }
    part(g, 'acinus', ...W1.meshes()); part(g, 'centro', ...W2.meshes()); part(g, 'duct', ...W3.meshes());
    g.add(textPlate('Azinus', 0.3, cx, WY1 + 0.24, 0.05));
    items.centro = { at: V(cx + 0.1, cy - 0.05, ZE + 0.01) }; }
  { // Insel, immunhistochemisch: B-Zellen (Insulin) innen, A-, D-, PP-Zellen eher außen
    const W1 = acc(M), W2 = acc(M), W3 = acc(M), EX = acc(M), [cx, cy] = wc(1), R = 0.8;
    frame(1);
    for (let k = 0; k < 60; k++) { const a = rnd() * TAU, d = R + 0.08 + rnd() * 0.25, x = cx + d * Math.cos(a), y = cy + d * Math.sin(a) * 0.92; if (Math.abs(x - cx) < WW / 2 - 0.08 && Math.abs(y - cy) < (WY1 - WY0) / 2 - 0.08) EX.dot('exo', x, y, 0.006, 0.06); }
    g.add(block(new THREE.Group().add(...EX.meshes())));
    for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) {
      const x = cx + i * 0.15 + (j % 2 ? 0.075 : 0), y = cy + j * 0.13, d = Math.hypot((x - cx) / R, (y - cy) / (R * 0.92));
      if (d > 0.96) continue;
      const h = rnd(), outer = d > 0.62, t = outer ? (h < 0.5 ? 'Ac' : h < 0.68 ? 'Dc' : h < 0.78 ? 'PP' : 'B') : (h < 0.86 ? 'B' : h < 0.95 ? 'Ac' : 'Dc');
      const tgt = t === 'B' ? W1 : W2, pts = ellipse(x, y, 0.072, 0.064, 6, 0.5);
      tgt.put(t, plate(pts, -0.12, ZE, M[t])); tgt.dot(t === 'B' ? 'Bn' : 'An', x, y, ZE + 0.006, 0.026);
    }
    for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + 0.4; W3.put('islCap', wire([[cx + 0.75 * Math.cos(a), cy + 0.7 * Math.sin(a), ZE + 0.02], [cx + 0.35 * Math.cos(a + 0.5), cy + 0.32 * Math.sin(a + 0.5), ZE + 0.02], [cx + 0.1 * Math.cos(a + 1.2), cy + 0.1 * Math.sin(a + 1.2), ZE + 0.02]], 0.02, M.islCap, 14, 4)); }
    part(g, 'beta', ...W1.meshes()); part(g, 'alpha', ...W2.meshes()); part(g, 'islet', ...W3.meshes());
    g.add(textPlate('Insel (IHC)', 0.3, cx, WY1 + 0.24, 0.05));
    items.beta = { at: V(cx - 0.12, cy - 0.06, ZE) }; items.alpha = { at: V(cx + 0.58, cy + 0.32, ZE) }; }
  { // Parotis: seröse Azini, Streifenstück, Fettzellen
    const W = acc(M), [cx, cy] = wc(2), x0 = WX[2], x1 = x0 + WW;
    frame(2);
    W.put('pbg', plate([[x0 + 0.02, WY0 + 0.02], [x1 - 0.02, WY0 + 0.02], [x1 - 0.02, WY1 - 0.02], [x0 + 0.02, WY1 - 0.02]], -0.19, 0.002, M.pbg));
    const fats = [[x0 + 0.38, cy + 0.55, 0.26], [x1 - 0.35, cy - 0.6, 0.24], [x0 + 0.42, cy - 0.62, 0.2]], SD = [cx + 0.1, cy + 0.05];
    for (let y = WY0 + 0.2; y < WY1 - 0.15; y += 0.33) for (let x = x0 + 0.18 + (Math.round((y - WY0) / 0.33) % 2) * 0.16; x < x1 - 0.15; x += 0.32) {
      if (fats.some(([fx, fy, fr]) => Math.hypot(x - fx, y - fy) < fr + 0.17) || Math.hypot((x - SD[0]) / 0.5, (y - SD[1]) / 0.32) < 1.15) continue;
      W.poly('bas', ellipse(x, y, 0.15, 0.14, 12), 0.004); W.poly('api', ellipse(x, y, 0.07, 0.07, 10), 0.008); for (let k = 0; k < 5; k++) { const a = k * TAU / 5; W.dot('nuc', x + 0.11 * Math.cos(a), y + 0.1 * Math.sin(a), 0.012, 0.024); }
    }
    for (const [fx, fy, fr] of fats) { W.poly('fatR', ellipse(fx, fy, fr, fr, 24), 0.004); W.poly('fat', ellipse(fx, fy, fr - 0.02, fr - 0.02, 24), 0.006); W.dot('nuc', fx + fr - 0.04, fy, 0.01, 0.018, 0.045); }
    W.poly('str', ellipse(SD[0], SD[1], 0.44, 0.27, 30), 0.008); W.poly('dL', ellipse(SD[0], SD[1], 0.17, 0.07, 20), 0.012);
    for (let k = 0; k < 22; k++) { const a = k * TAU / 22, c = Math.cos(a), s = Math.sin(a); W.put('strL', seg2([SD[0] + 0.3 * c, SD[1] + 0.18 * s], [SD[0] + 0.42 * c, SD[1] + 0.255 * s], 0.008, 0.012, M.strL)); W.dot('nuc', SD[0] + 0.24 * c, SD[1] + 0.145 * s, 0.014, 0.03); }
    part(g, 'compare', ...W.meshes());
    g.add(textPlate('Parotis', 0.3, cx, WY1 + 0.24, 0.05));
    items.compare = { at: V(SD[0] - 0.3, SD[1] + 0.05, 0.01) }; }
  column(items, Object.keys(items), 3.4, -3.9, 3.9, ZE);
  reserve(g, -3.0, 5.8, -3.9, 3.9);
  return { group: g, items, dir: V(0.12, 0.12, 1) };
}

// ---------------------------------------------------------------------------------------------------------------
// 6. basamak: Erkrankungen im Vergleich. Preparat atlası gibi aynı büyütmede sekiz küçük HE alanı (2 sütun, 4 sıra). Her
// alanın solunda aynı yerin normal dokusu ("normal", tıklanmaz), kesikli çizginin sağında hastalık. Barrett: normalde
// çok katlı yassı epitel, sağda Becherzellen'li silindirik epitel ve bezler (intestinal Metaplasie). Gastritis: normalde
// Korpus bezleri; sağda kısalmış, azalmış bezler (Atrophie), Lamina propria'da yoğun lenfosit ve plazma hücreleri, bir
// Lymphfollikel, foveolalarda Granulozyten, yüzeyde Helicobacter (koyu kıvrık çubuklar). Ulkus: normalde duvar katmanları;
// sağda Mukoza ve Muscularis mucosae'yi aşan krater (Fibrin, Nekrose, Granulationsgewebe, Narbe) ve yanında yalnız Mukoza'da
// sığ bir Erosion. Zöliakie: normalde uzun Zotten ve kısa Krypten; sağda düz mukoza (Zottenatrophie), uzamış Krypten,
// epitelde çok sayıda intraepithelialer Lymphozyt; kesikli beyaz çizgi normal Zotte yüksekliği. Morbus Crohn: normalde
// ince duvar; sağda kalınlaşmış duvar, kas katmanına uzanan Fissur, bütün katmanlarda lenfosit kümeleri, Submukoza'da
// epitheloidzelliges Granulom (Riesenzelle ile). Colitis ulcerosa: normalde düzenli Krypten; sağda bozuk dallı Krypten,
// Becherzellverlust, Kryptenabszess (lümende Granulozyten), Mukoza'da yoğun iltihap, Submukoza'nın altı korunmuş. Adenom:
// normalde Krypten; sağda kalabalık, uzun koyu çekirdekli (Dysplasie) tübüler bezler, üstte villöz uzantı. Pankreatitis:
// normalde Azini; sağın solunda akut (Fettgewebsnekrose ve Kalkseifen, Granulozyten, kanama), sağında kronik (Fibrose,
// atrofik Azini, genişlemiş kanal ve taş).
// ---------------------------------------------------------------------------------------------------------------
function disease() {
  const g = new THREE.Group(), items = {}, rnd = rng(71);
  const M = {
    bg: std(0xf4d3dc, { emissive: 0.2 }), lum: flatMat(0x353a47, 0.08), lp: flatMat(0xf4d3dc, 0.2), sub: flatMat(0xf6e2ea, 0.24), mm: flatMat(0xc94f6e, 0.18), mus: flatMat(0xd2607e, 0.17), musL: flatMat(0xbb4b6e, 0.17), ser: flatMat(0xf4ece2, 0.26),
    epi: flatMat(0xe48aa6, 0.18), nuc: flatMat(0x45246e, 0.2), gob: flatMat(0xe6eafa, 0.3), clum: flatMat(0xfbf2f6, 0.3), sq: flatMat(0xee9fb7, 0.2), sqT: flatMat(0xf8d6e2, 0.28), sqB: flatMat(0xb0619a, 0.2),
    par: flatMat(0xf2678a, 0.22), chief: flatMat(0x7468c4, 0.22), pit: flatMat(0xf2d6e2, 0.26), lym: flatMat(0x2c1a5c, 0.18), fol: flatMat(0x5a3a8e, 0.2), folC: flatMat(0xb9a8de, 0.24), neut: flatMat(0x3a1c66, 0.2), hp: flatMat(0x2a1e14, 0.1), muc: flatMat(0xdfe6f6, 0.3),
    fibrin: flatMat(0xf3c98a, 0.3), necr: flatMat(0xd88aa0, 0.2), gran: flatMat(0xf2c6d2, 0.24), cap: flatMat(0xd23c34, 0.26), scar: flatMat(0xc9d0ea, 0.26), iel: flatMat(0x1e0f3c, 0.15),
    granu: flatMat(0xe7a6c0, 0.24), giant: flatMat(0xfbe3ec, 0.3), dys: flatMat(0xc65f98, 0.18), dysN: flatMat(0x2a0f4e, 0.15), abs: flatMat(0xf0e4ee, 0.3),
    bas: flatMat(0x7a5cc0, 0.2), api: flatMat(0xf08aa8, 0.22), zg: flatMat(0xe8406e, 0.3), fatR: flatMat(0xd9b2c4, 0.22), fat: flatMat(0xffffff, 0.4), soap: flatMat(0x7f8fd0, 0.26), ghost: flatMat(0xf3e6ee, 0.3), rbc: flatMat(0xcf3a30, 0.24),
    fib: flatMat(0xe9c4d4, 0.24), fibL: flatMat(0xc98aa8, 0.2), stone: flatMat(0x4b3a6a, 0.15), dEp: flatMat(0xb79ad6, 0.22),
    frame: basic(0x9aa3b2), dash: basic(0xffffff),
  };
  const PW = 2.85, PH = 1.8, NW = 0.92, COLS = [-1.575, 1.455], ROWS = [2.95, 0.98, -0.99, -2.96], Z = i => 0.004 + 0.004 * i;
  const panel = (c, r) => { const cx = COLS[c], cy = ROWS[r]; return { c, cx, cy, x0: cx - PW / 2, x1: cx + PW / 2, y0: cy - PH / 2, y1: cy + PH / 2, xd: cx - PW / 2 + NW }; };
  // çizim yardımcıları (A: acc, [xa, xb] bölge)
  const rect = (A, k, xa, xb, ya, yb, i) => A.poly(k, [[xa, ya], [xb, ya], [xb, yb], [xa, yb]], Z(i));
  const cryptRow = (A, xa, xb, yTop, yBot, { w = 0.17, gap = 0.07, gob = 0.6, epi = 'epi', nucK = 'nuc', distort = 0, abscess = -1, i = 2 } = {}) => {
    let n = 0;
    for (let x = xa + gap / 2 + w / 2; x < xb - w / 2; x += w + gap, n++) {
      const bot = yBot + (distort ? (rnd() - 0.5) * distort : 0), lean = distort ? (rnd() - 0.5) * distort * 0.6 : 0;
      const U = uShape(x, yTop, bot, w, 6).map(([px, py]) => [px + lean * (yTop - py) / (yTop - bot), py]);
      A.shape(epi, U, Z(i)); A.poly(n === abscess ? 'abs' : 'clum', [[x - 0.022, yTop], [x + 0.022, yTop], [x + 0.022 + lean, bot + 0.07], [x - 0.022 + lean, bot + 0.07]], Z(i + 1));
      if (n === abscess) for (let k = 0; k < 7; k++) A.dot('neut', x + lean * 0.5 + (rnd() - 0.5) * 0.04, bot + 0.1 + rnd() * (yTop - bot) * 0.45, Z(i + 2), 0.016);
      for (let y = yTop - 0.06; y > bot + 0.06; y -= 0.075) for (const s of [-1, 1]) {
        const lx = x + s * w * 0.32 + lean * (yTop - y) / (yTop - bot);
        if (rnd() < gob) A.dot('gob', lx, y, Z(i + 2), 0.032, 0.03); else A.dot(nucK, x + s * w * 0.4 + lean * (yTop - y) / (yTop - bot), y, Z(i + 2), nucK === 'dysN' ? 0.016 : 0.014, nucK === 'dysN' ? 0.04 : 0.022);
      }
      if (distort && rnd() < 0.4 && x + w * 1.1 < xb) { const yb = (yTop + bot) / 2; A.shape(epi, uShape(x + w * 0.7, yb + 0.1, yb - 0.18, w * 0.7, 5), Z(i)); }
    }
  };
  const villiRow = (A, xa, xb, yb, h, { w = 0.16, step = 0.24, iel = 0, i = 2 } = {}) => {
    for (let x = xa + step / 2; x < xb - w / 2; x += step) {
      A.shape('epi', finger(x, yb - 0.02, yb + h, w, 5), Z(i)); A.shape('lp', finger(x, yb - 0.02, yb + h - 0.05, w * 0.45, 5), Z(i + 1));
      for (let y = yb + 0.05; y < yb + h - 0.08; y += 0.07) for (const s of [-1, 1]) { if (rnd() < 0.15) A.dot('gob', x + s * w * 0.32, y, Z(i + 2), 0.026); else A.dot('nuc', x + s * w * 0.34, y, Z(i + 2), 0.012, 0.022); if (rnd() < iel) A.dot('iel', x + s * w * 0.18, y + 0.03, Z(i + 3), 0.016); }
    }
  };
  const squam = (A, xa, xb, yTop, base, i = 2) => {
    const bl = Array.from({ length: 24 }, (_, k) => { const x = xa + (xb - xa) * k / 23; return [x, base(x)]; });
    A.shape('sq', [[xa, yTop], [xb, yTop], ...[...bl].reverse()], Z(i));
    rect(A, 'sqT', xa, xb, yTop - 0.06, yTop, i + 1);
    for (let k = 0; k < bl.length - 1; k++) A.put('sqB', seg2(bl[k], bl[k + 1], 0.018, Z(i + 1), M.sqB));
    for (let x = xa + 0.05; x < xb - 0.03; x += 0.09) for (let y = yTop - 0.03; y > base(x) + 0.03; y -= 0.075) A.dot('nuc', x + (rnd() - 0.5) * 0.02, y, Z(i + 2), y > yTop - 0.08 ? 0.035 : 0.018, y > yTop - 0.08 ? 0.009 : 0.016);
  };
  const glandsG = (A, xa, xb, yTop, yBot, { step = 0.22, keep = 1, short = 0, i = 2 } = {}) => {
    for (let x = xa + step / 2; x < xb - 0.05; x += step) {
      if (rnd() > keep) continue;
      const yb = yBot + short * (0.5 + rnd() * 0.5) * (yTop - yBot), yp = yTop - (yTop - yBot) * 0.25;
      A.shape('pit', uShape(x, yTop, yp, 0.1, 4), Z(i)); A.poly('par', [[x - 0.05, yp + 0.02], [x + 0.05, yp + 0.02], [x + 0.05, Math.max(yb + 0.15, (yp + yb) / 2)], [x - 0.05, Math.max(yb + 0.15, (yp + yb) / 2)]], Z(i));
      A.poly('chief', [[x - 0.05, Math.max(yb + 0.15, (yp + yb) / 2)], [x + 0.05, Math.max(yb + 0.15, (yp + yb) / 2)], [x + 0.05, yb], [x - 0.05, yb]], Z(i));
      for (let y = yp - 0.05; y > yb + 0.04; y -= 0.09) A.dot('nuc', x, y, Z(i + 1), 0.014);
    }
  };
  const acin = (A, xa, xb, ya, yb, { r = 0.11, skip = () => false, i = 2 } = {}) => {
    for (let y = ya + r + 0.01, row = 0; y < yb - r; y += r * 1.85, row++) for (let x = xa + r + 0.01 + (row % 2) * r; x < xb - r; x += r * 2.05) {
      if (skip(x, y)) continue;
      A.poly('bas', ellipse(x, y, r, r * 0.92, 12, rnd()), Z(i)); A.poly('api', ellipse(x, y, r * 0.5, r * 0.45, 10), Z(i + 1));
      for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + rnd(); A.dot('zg', x + r * 0.28 * Math.cos(a), y + r * 0.26 * Math.sin(a), Z(i + 2), 0.014); A.dot('nuc', x + r * 0.74 * Math.cos(a + 0.6), y + r * 0.7 * Math.sin(a + 0.6), Z(i + 2), 0.018); }
    }
  };
  // bir alan: normal (solda, block) ve hastalık (sağda, anahtarlı)
  const build = (key, P, caption, drawN, drawD, at = [P.xd + (P.c ? 1.0 : 0.75), P.cy + (P.c ? -0.35 : 0.35)]) => {
    const N = acc(M), D = acc(M);
    N.put('bg', plate([[P.x0, P.y0], [P.xd, P.y0], [P.xd, P.y1], [P.x0, P.y1]], -0.12, 0, M.bg));
    D.put('bg', plate([[P.xd, P.y0], [P.x1, P.y0], [P.x1, P.y1], [P.xd, P.y1]], -0.12, 0, M.bg));
    drawN(N, P.x0, P.xd); drawD(D, P.xd, P.x1);
    g.add(block(new THREE.Group().add(...N.meshes()))); part(g, key, ...D.meshes());
    const fr = [[P.x0, P.y0], [P.x1, P.y0], [P.x1, P.y1], [P.x0, P.y1], [P.x0, P.y0]], dash = [];
    for (let y = P.y0 + 0.04; y < P.y1 - 0.04; y += 0.12) dash.push(rod(V(P.xd, y, 0.05), V(P.xd, Math.min(y + 0.06, P.y1), 0.05), 0.014, M.dash, 4));
    g.add(thru(fuse([...fr.slice(1).map((p, k) => rod(V(fr[k][0], fr[k][1], 0.05), V(p[0], p[1], 0.05), 0.018, M.frame, 4)), ...dash], M.frame)));
    g.add(textLeft(caption, 0.3, P.xd + 0.07, P.y1 - 0.18, 0.07), textLeft('normal', 0.24, P.x0 + 0.06, P.y1 - 0.17, 0.07, '#d7dde8'));
    items[key] = { at: V(at[0], at[1], Z(3)) };
  };
  const yLum = P => P.y1 - 0.36;
  // 1. Barrett-Ösophagus
  { const P = panel(0, 0), yl = yLum(P), mm = P.y0 + 0.28;
    build('barrett', P, 'Barrett', (A, xa, xb) => { rect(A, 'lum', xa, xb, yl, P.y1, 0); squam(A, xa, xb, yl, x => yl - 0.62 + 0.18 * Math.max(0, Math.cos((x - xa) * 9)) ** 2); rect(A, 'mm', xa, xb, mm - 0.07, mm, 1); rect(A, 'sub', xa, xb, P.y0, mm - 0.07, 1); },
      (A, xa, xb) => { rect(A, 'lum', xa, xb, yl, P.y1, 0); rect(A, 'epi', xa, xb, yl - 0.1, yl, 2); for (let x = xa + 0.06; x < xb; x += 0.11) { if (rnd() < 0.35) A.dot('gob', x, yl - 0.05, Z(3), 0.04, 0.045); else A.dot('nuc', x, yl - 0.07, Z(3), 0.012, 0.025); }
        cryptRow(A, xa + 0.05, xb, yl - 0.08, mm + 0.08, { w: 0.2, gap: 0.12, gob: 0.45, distort: 0.12 }); rect(A, 'mm', xa, xb, mm - 0.07, mm, 1); rect(A, 'sub', xa, xb, P.y0, mm - 0.07, 1); for (let k = 0; k < 18; k++) A.dot('lym', xa + rnd() * (xb - xa), mm + 0.05 + rnd() * (yl - mm - 0.2), Z(5), 0.016); }); }
  // 2. Gastritis (B: Helicobacter; atrophische Korpusschleimhaut)
  { const P = panel(1, 0), yl = yLum(P) - 0.12, mm = P.y0 + 0.22;
    build('gastritis', P, 'Gastritis', (A, xa, xb) => { rect(A, 'lum', xa, xb, yl, P.y1, 0); rect(A, 'pit', xa, xb, yl - 0.08, yl, 1); glandsG(A, xa, xb, yl - 0.04, mm + 0.04); rect(A, 'mm', xa, xb, mm - 0.07, mm, 1); rect(A, 'sub', xa, xb, P.y0, mm - 0.07, 1); },
      (A, xa, xb) => { rect(A, 'lum', xa, xb, yl, P.y1, 0); rect(A, 'pit', xa, xb, yl - 0.08, yl, 1); glandsG(A, xa, xb, yl - 0.04, mm + 0.04, { step: 0.26, keep: 0.75, short: 0.45 });
        for (let k = 0; k < 150; k++) { const x = xa + rnd() * (xb - xa), y = mm + 0.05 + rnd() * (yl - mm - 0.15); A.dot('lym', x, y, Z(5), 0.017); }
        A.poly('fol', ellipse(xa + 1.1, mm + 0.3, 0.3, 0.22, 24), Z(6)); A.poly('folC', ellipse(xa + 1.1, mm + 0.32, 0.13, 0.1, 18), Z(7));
        for (let k = 0; k < 10; k++) A.dot('neut', xa + 0.1 + rnd() * (xb - xa - 0.2), yl - 0.05 - rnd() * 0.2, Z(6), 0.018);
        rect(A, 'muc', xa, xb, yl, yl + 0.1, 6); for (let k = 0; k < 16; k++) { const x = xa + 0.06 + rnd() * (xb - xa - 0.16), y = yl + 0.035 + rnd() * 0.03; A.put('hp', wire([[x, y, Z(7)], [x + 0.03, y + 0.025, Z(7)], [x + 0.06, y, Z(7)], [x + 0.09, y + 0.025, Z(7)]], 0.011, M.hp, 8, 4)); }
        rect(A, 'mm', xa, xb, mm - 0.07, mm, 1); rect(A, 'sub', xa, xb, P.y0, mm - 0.07, 1); }); }
  // 3. Ulkus und Erosion
  { const P = panel(0, 1), yl = yLum(P), mm = yl - 0.5, sm = mm - 0.42;
    const layers = (A, xa, xb) => { rect(A, 'lum', xa, xb, yl, P.y1, 0); cryptRow(A, xa, xb, yl, mm + 0.04, { w: 0.13, gap: 0.06, gob: 0.3 }); rect(A, 'mm', xa, xb, mm - 0.07, mm, 1); rect(A, 'sub', xa, xb, sm, mm - 0.07, 1); rect(A, 'mus', xa, xb, P.y0, sm, 1); for (let k = 0; k < 30; k++) A.dot('nuc', xa + rnd() * (xb - xa), P.y0 + 0.03 + rnd() * (sm - P.y0 - 0.06), Z(2), 0.03, 0.008); };
    build('ulcer', P, 'Ulkus, Erosion', layers, (A, xa, xb) => {
      layers(A, xa, xb);
      const uc = xa + 0.72, crater = loop([[uc - 0.6, yl + 0.02], [uc - 0.42, mm - 0.1], [uc - 0.22, sm - 0.16], [uc + 0.2, sm - 0.18], [uc + 0.42, mm - 0.15], [uc + 0.58, yl + 0.02]], 40);
      // dıştan içe: Narbe, Granulationsgewebe, Nekrose, Fibrin; ortada krater (lümen)
      const cl = (w, top = yl) => grow(crater, w).map(([x, y]) => [x, Math.min(y, top)]);
      A.shape('scar', cl(0.2), Z(9)); A.shape('gran', cl(0.13), Z(10)); A.shape('necr', cl(0.07), Z(11)); A.shape('fibrin', cl(0.03), Z(12)); A.shape('lum', cl(-0.02, yl + 0.02), Z(13));
      for (let k = 0; k < 16; k++) { const a = Math.PI + rnd() * Math.PI, p = [uc + 0.5 * Math.cos(a) * 1.1, (mm + sm) / 2 - 0.05 + 0.4 * Math.sin(a)]; A.dot('cap', p[0], p[1], Z(14), 0.022, 0.012, a); }
      for (let k = 0; k < 14; k++) A.dot('neut', uc + (rnd() - 0.5) * 0.7, sm - 0.08 + rnd() * 0.35, Z(14), 0.015);
      const ex = xa + 1.62; A.shape('lum', [[ex - 0.2, yl + 0.01], [ex - 0.14, yl - 0.18], [ex + 0.14, yl - 0.2], [ex + 0.2, yl + 0.01]], Z(8)); A.shape('fibrin', [[ex - 0.14, yl - 0.18], [ex + 0.14, yl - 0.2], [ex + 0.12, yl - 0.24], [ex - 0.12, yl - 0.22]], Z(8)); }); }
  // 4. Zöliakie: Zottenatrophie, Kryptenhyperplasie, IEL
  { const P = panel(1, 1), yb = P.y0 + 0.75, mm = P.y0 + 0.22;
    build('celiac', P, 'Zöliakie', (A, xa, xb) => { rect(A, 'lum', xa, xb, yb, P.y1, 0); villiRow(A, xa, xb, yb, 0.72); cryptRow(A, xa, xb, yb + 0.02, yb - 0.3, { w: 0.12, gap: 0.12, gob: 0.25 }); rect(A, 'mm', xa, xb, mm - 0.07, mm, 1); rect(A, 'sub', xa, xb, P.y0, mm - 0.07, 1); },
      (A, xa, xb) => { const yf = yb - 0.02; rect(A, 'lum', xa, xb, yf, P.y1, 0); rect(A, 'epi', xa, xb, yf - 0.1, yf, 3); for (let x = xa + 0.04; x < xb; x += 0.06) { A.dot('nuc', x, yf - 0.07, Z(4), 0.01, 0.022); if (rnd() < 0.45) A.dot('iel', x + 0.03, yf - 0.03, Z(5), 0.017); }
        cryptRow(A, xa, xb, yf - 0.08, mm + 0.04, { w: 0.13, gap: 0.08, gob: 0.15 }); for (let k = 0; k < 60; k++) A.dot('lym', xa + rnd() * (xb - xa), mm + 0.05 + rnd() * (yf - mm - 0.2), Z(6), 0.015);
        rect(A, 'mm', xa, xb, mm - 0.07, mm, 1); rect(A, 'sub', xa, xb, P.y0, mm - 0.07, 1);
        for (let x = xa + 0.1; x < xb - 0.1; x += 0.3) { const ol = path([[x, yf], [x, yf + 0.6], [x + 0.08, yf + 0.7], [x + 0.16, yf + 0.6], [x + 0.16, yf]], 40); for (let k = 0; k < ol.length - 2; k += 4) A.put('dash', seg2(ol[k], ol[k + 2], 0.009, Z(7), M.dash)); } }); }
  // 5. Morbus Crohn: transmural, Fissur, Granulom
  { const P = panel(0, 2), yl = yLum(P);
    build('crohn', P, 'M. Crohn', (A, xa, xb) => { rect(A, 'lum', xa, xb, yl, P.y1, 0); villiRow(A, xa, xb, yl - 0.25, 0.25, { w: 0.13, step: 0.2 }); rect(A, 'lp', xa, xb, yl - 0.45, yl - 0.25, 1); rect(A, 'mm', xa, xb, yl - 0.5, yl - 0.45, 1); rect(A, 'sub', xa, xb, yl - 0.8, yl - 0.5, 1); rect(A, 'mus', xa, xb, yl - 1.05, yl - 0.8, 1); rect(A, 'musL', xa, xb, yl - 1.2, yl - 1.05, 1); rect(A, 'ser', xa, xb, P.y0, yl - 1.2, 1); },
      (A, xa, xb) => { rect(A, 'lum', xa, xb, yl, P.y1, 0); villiRow(A, xa, xb, yl - 0.22, 0.2, { w: 0.13, step: 0.2 }); rect(A, 'lp', xa, xb, yl - 0.42, yl - 0.22, 1); rect(A, 'mm', xa, xb, yl - 0.47, yl - 0.42, 1); rect(A, 'sub', xa, xb, yl - 0.95, yl - 0.47, 1); rect(A, 'mus', xa, xb, yl - 1.25, yl - 0.95, 1); rect(A, 'musL', xa, xb, P.y0, yl - 1.25, 1);
        const fx = xa + 0.55; A.shape('lum', [[fx - 0.07, yl + 0.02], [fx + 0.07, yl + 0.02], [fx + 0.02, yl - 1.05], [fx - 0.01, yl - 1.08]], Z(6)); A.shape('fibrin', [[fx - 0.09, yl], [fx - 0.07, yl], [fx - 0.01, yl - 1.08], [fx - 0.04, yl - 1.04]], Z(5));
        for (const [cx, cy, r] of [[xa + 1.3, yl - 0.75, 0.1], [xa + 0.3, yl - 1.12, 0.09], [xa + 1.6, yl - 1.18, 0.11], [xa + 0.95, yl - 1.38, 0.08], [xa + 1.75, yl - 0.32, 0.08]]) for (let k = 0; k < 26; k++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * r; A.dot('lym', cx + d * Math.cos(a), cy + d * Math.sin(a), Z(6), 0.016); }
        const G = [xa + 1.08, yl - 0.7]; A.poly('granu', ellipse(G[0], G[1], 0.27, 0.2, 24), Z(6)); A.poly('giant', ellipse(G[0] + 0.02, G[1] + 0.01, 0.1, 0.075, 16), Z(7)); for (let k = 0; k < 9; k++) { const a = Math.PI * (0.15 + k * 0.7 / 8) * 2 - Math.PI * 0.3; A.dot('nuc', G[0] + 0.02 + 0.075 * Math.cos(a), G[1] + 0.01 + 0.055 * Math.sin(a), Z(8), 0.014); }
        for (let k = 0; k < 16; k++) { const a = k * TAU / 16 + rnd() * 0.2; A.dot('nuc', G[0] + 0.18 * Math.cos(a), G[1] + 0.135 * Math.sin(a), Z(7), 0.03, 0.01, a + Math.PI / 2); } for (let k = 0; k < 40; k++) { const a = rnd() * TAU, d = 1.05 + rnd() * 0.25; A.dot('lym', G[0] + 0.27 * d * Math.cos(a), G[1] + 0.2 * d * Math.sin(a), Z(7), 0.016); } }); }
  // 6. Colitis ulcerosa: gestörte Krypten, Becherzellverlust, Kryptenabszess
  { const P = panel(1, 2), yl = yLum(P), mm = P.y0 + 0.4;
    build('colitis', P, 'Colitis ulcerosa', (A, xa, xb) => { rect(A, 'lum', xa, xb, yl, P.y1, 0); cryptRow(A, xa, xb, yl, mm + 0.04, { w: 0.15, gap: 0.05, gob: 0.75 }); rect(A, 'mm', xa, xb, mm - 0.07, mm, 1); rect(A, 'sub', xa, xb, P.y0, mm - 0.07, 1); },
      (A, xa, xb) => { rect(A, 'lum', xa, xb, yl, P.y1, 0); cryptRow(A, xa, xb, yl - 0.05, mm + 0.25, { w: 0.15, gap: 0.16, gob: 0.08, distort: 0.3, abscess: 2 }); for (let k = 0; k < 170; k++) A.dot('lym', xa + rnd() * (xb - xa), mm + 0.04 + rnd() * (yl - mm - 0.1), Z(5), 0.016);
        rect(A, 'mm', xa, xb, mm - 0.07, mm, 1); rect(A, 'sub', xa, xb, P.y0, mm - 0.07, 1); for (let k = 0; k < 12; k++) A.dot('lym', xa + rnd() * (xb - xa), mm - 0.12 - rnd() * 0.08, Z(5), 0.015); }); }
  // 7. Adenom: dysplastische tubuläre Drüsen, villöser Anteil
  { const P = panel(0, 3), yl = yLum(P), mm = P.y0 + 0.25;
    build('adenoma', P, 'Adenom', (A, xa, xb) => { rect(A, 'lum', xa, xb, yl, P.y1, 0); cryptRow(A, xa, xb, yl, mm + 0.04, { w: 0.15, gap: 0.06, gob: 0.7 }); rect(A, 'mm', xa, xb, mm - 0.07, mm, 1); rect(A, 'sub', xa, xb, P.y0, mm - 0.07, 1); },
      (A, xa, xb) => { rect(A, 'lum', xa, xb, yl, P.y1, 0); cryptRow(A, xa, xb - 0.7, yl, mm + 0.04, { w: 0.2, gap: 0.04, gob: 0.08, epi: 'dys', nucK: 'dysN', distort: 0.08 });
        rect(A, 'lum', xb - 0.66, xb, mm + 0.25, yl, 1); for (let x = xb - 0.58; x < xb - 0.06; x += 0.19) { A.shape('dys', finger(x, mm + 0.04, yl - 0.03, 0.14, 5), Z(2)); A.shape('lp', finger(x, mm + 0.04, yl - 0.07, 0.05, 4), Z(3)); for (let y = mm + 0.1; y < yl - 0.08; y += 0.06) for (const s of [-1, 1]) A.dot('dysN', x + s * 0.048, y, Z(4), 0.012, 0.035); }
        rect(A, 'mm', xa, xb, mm - 0.07, mm, 1); rect(A, 'sub', xa, xb, P.y0, mm - 0.07, 1); }); }
  // 8. Pankreatitis: akut (Fettgewebsnekrose, Granulozyten) und chronisch (Fibrose, Gangerweiterung, Konkrement)
  { const P = panel(1, 3);
    build('pancreatitis', P, 'Pankreatitis', (A, xa, xb) => { rect(A, 'lum', xa, xb, P.y1 - 0.36, P.y1, 0); acin(A, xa, xb, P.y0, P.y1 - 0.38); },
      (A, xa, xb) => {
        const xm = xa + 0.95; rect(A, 'lum', xa, xb, P.y1 - 0.36, P.y1, 0);
        for (const [x, y, r] of [[xa + 0.25, P.y0 + 0.35, 0.2], [xa + 0.62, P.y0 + 0.3, 0.18], [xa + 0.42, P.y0 + 0.72, 0.19], [xa + 0.78, P.y0 + 0.7, 0.15]]) { A.poly('fatR', ellipse(x, y, r, r, 20), Z(2)); A.poly('ghost', ellipse(x, y, r - 0.02, r - 0.02, 20), Z(3)); for (let k = 0; k < 9; k++) A.dot('soap', x + (rnd() - 0.5) * r, y + (rnd() - 0.5) * r, Z(4), 0.022); }
        acin(A, xa, xm, P.y0 + 0.92, P.y1 - 0.38, { r: 0.1 });
        for (let k = 0; k < 40; k++) A.dot('neut', xa + rnd() * (xm - xa), P.y0 + 0.05 + rnd() * 1.35, Z(6), 0.015);
        for (let k = 0; k < 24; k++) A.dot('rbc', xa + 0.1 + rnd() * 0.5, P.y0 + 0.95 + rnd() * 0.35, Z(6), 0.02);
        rect(A, 'fib', xm, xb, P.y0, P.y1 - 0.38, 2);
        for (let k = 0; k < 14; k++) { const x = xm + 0.05 + rnd() * (xb - xm - 0.32), y = P.y0 + 0.1 + rnd() * 1.2; A.put('fibL', wire([[x, y, Z(3)], [x + 0.1, y + 0.04, Z(3)], [x + 0.2, y - 0.02, Z(3)]], 0.008, M.fibL, 6, 3)); }
        acin(A, xm + 0.05, xb, P.y0 + 0.05, P.y0 + 0.45, { r: 0.08, skip: () => rnd() < 0.5, i: 4 });
        const D = [xm + 0.45, P.y0 + 0.95]; A.poly('dEp', ellipse(D[0], D[1], 0.28, 0.2, 24), Z(5)); A.poly('clum', ellipse(D[0], D[1], 0.23, 0.15, 24), Z(6)); A.poly('stone', ellipse(D[0] + 0.03, D[1] - 0.01, 0.1, 0.07, 14, 0.4), Z(7));
        for (let k = 0; k < 30; k++) A.dot('lym', xm + rnd() * (xb - xm), P.y0 + 0.1 + rnd() * 1.25, Z(6), 0.014);
      }); }
  column(items, Object.keys(items), 3.4, -3.9, 3.9, 0.06);
  reserve(g, -3.0, 5.8, -3.9, 3.9);
  return { group: g, items, dir: V(0.1, 0.1, 1) };
}

// @@SCENES@@

// basamak anahtarı -> kurucu (sıra verideki sırayla aynı)
export const SCENES = { wall, stomach, small, colon, pancreas, disease };

// sahne etiketlerinin kısa adları (öğe anahtarı -> Almanca ad; en çok 27 karakter: dar ekranda etiket sütunu sahneyi
// örtmesin); tam ad paneldeki listede görünür
export const LAB = {
  mucosa: 'Tunica mucosa', submucosa: 'Tela submucosa', meissner: 'Plexus submucosus', muscularis: 'Tunica muscularis', auerbach: 'Plexus myentericus', serosa: 'Serosa / Adventitia', esophagus: 'Ösophagus', galt: 'GALT, Lymphfollikel',
  foveola: 'Foveolae gastricae', neck: 'Nebenzellen', parietal: 'Belegzellen', chief: 'Hauptzellen', ecl: 'ECL-Zellen', gcell: 'G-Zellen', dcell: 'D-Zellen', regions: 'Kardia, Korpus, Pylorus', barrier: 'Schleimhautbarriere',
  plica: 'Kerckring-Falte', villus: 'Zotte', crypt: 'Lieberkühn-Krypte', enterocyte: 'Enterozyten, Bürstensaum', goblet: 'Becherzellen', paneth: 'Paneth-Zellen', eec: 'Enteroendokrine Zellen', brunner: 'Brunner-Drüsen', peyer: 'Peyer-Plaque', segments: 'Duodenum, Jejunum, Ileum',
  crypts: 'Krypten (ohne Zotten)', gobletc: 'Becherzellen (Kolon)', colonocyte: 'Kolonozyten', taenia: 'Tänie, Haustren', appendix: 'Appendix vermiformis', rectum: 'Rektum', anal: 'Analkanal',
  acinus: 'Seröser Azinus', centro: 'Zentroazinäre Zellen', duct: 'Schaltstück, Gang', islet: 'Langerhans-Insel', beta: 'B-Zellen', alpha: 'A-, D-, PP-Zellen', septa: 'Läppchen, Septen', compare: 'Vergleich: Parotis',
  barrett: 'Barrett-Ösophagus', gastritis: 'Gastritis Typ A, B, C', ulcer: 'Ulkus, Erosion', celiac: 'Zöliakie', crohn: 'Morbus Crohn', colitis: 'Colitis ulcerosa', adenoma: 'Adenom → Karzinom', pancreatitis: 'Pankreatitis',
};

// çizim notları (basamak anahtarı -> tx('Türkçe', 'English')): çizimin sadeleştirmeleri, büyütülen parçalar, renk kodu;
// panelde basamağın giriş yazısının altında
export const DRAWN = {
  wall: tx(`Genel duvar yapısı ince bağırsak tipi bir borunun enine kesitiyle gösterildi; ön yüz kesit yüzüdür, katmanlar arkaya doğru boru olarak uzanır. Katman kalınlıkları ölçekli değildir: Muscularis mucosae, Serosa ve pleksuslar görünsün diye kalınlaştırıldı, Zotten ve Krypten az sayıda ve büyük çizildi. Gangliyonlar (Meissner: Submukoza'da, Auerbach: iki kas katmanı arasında) birkaç yerde kabartma düğümler, aralarındaki lifler ince tellerdir. Stratum circulare'nin lifleri kesitte uzunlamasına, Stratum longitudinale'ninkiler enine kesik (noktalar) görünür. Sağ alttaki Lymphfollikel (GALT) Mukoza'dan Submukoza'ya taşar; üstündeki zotsuz kubbe Peyer-Plaque'taki gibi çizildi. Altta karşılaştırma için Ösophagus'un enine kesiti (yıldız biçimli lümen, Adventitia) ve altın çerçeveyle büyütülmüş mehrschichtig unverhorntes Plattenepithel vardır; Ösophagus'un üst üçte birindeki çizgili kas ayrıca gösterilmedi.`,
    `The general wall plan is shown as a cross-section of a small-intestine-type tube; the front face is the cut surface and the layers continue backwards as a tube. Layer thicknesses are not to scale: the muscularis mucosae, serosa and plexuses were thickened so they stay visible, and villi and crypts are few and large. Ganglia (Meissner in the submucosa, Auerbach between the two muscle layers) are raised nodes at a few places; the fibres between them are thin wires. Fibres of the circular layer appear lengthwise in the section, those of the longitudinal layer cut across (dots). The lymphoid follicle at lower right (GALT) spreads from the mucosa into the submucosa; the villus-free dome above it is drawn as in a Peyer patch. Below, for comparison, a cross-section of the oesophagus (star-shaped lumen, adventitia) and, in a gold frame, an enlarged non-keratinised stratified squamous epithelium; the striated muscle of the upper third of the oesophagus is not shown separately.`),
  stomach: tx(`Korpus mukozası üç bez ve sağda bir Antrum şeridiyle gösterildi; Fundus histolojik olarak Korpus'la aynıdır. Bezler düz ve dalsız çizildi (gerçekte dipte dallanır ve kıvrılır), hücreler az sayıda ve büyüktür. Ön yüz kesittir, hücreler kabartmadır; Belegzellen bezin dışına doğru taşar. HE'de ayırt edilemeyen endokrin hücreler immünhistokimyadaki gibi ayrı renkle çizildi: ECL-Zellen turuncu, G-Zellen yeşil, D-Zellen camgöbeği (uzantılarıyla komşu hücrelere uzanır). G-Zellen lümene ulaşır (açık tip), ECL-Zellen ulaşmaz (kapalı tip). Yarı saydam üst katman Schleim-Bicarbonat-Schicht'tir, gerçekte çok daha incedir. Kırmızı noktalar Belegzellen'in salgıladığı H⁺, mavi noktalar Schleim'daki HCO₃⁻'dur; akış simgeseldir. Alttaki üç küçük şema bölgeleri karşılaştırır (Kardia, Korpus, Pylorus / Antrum); beyaz çizgi Foveola derinliğidir: Korpus'ta mukozanın yaklaşık dörtte biri, Kardia ve Pylorus'ta yaklaşık yarısı.`,
    `The corpus mucosa is shown with three glands and, on the right, a strip of antrum; the fundus is histologically the same as the corpus. The glands are drawn straight and unbranched (in reality they branch and coil at the base), and the cells are few and large. The front face is the cut surface and the cells are raised; parietal cells bulge outwards from the gland. Endocrine cells, which cannot be told apart in HE, are coloured separately as in immunohistochemistry: ECL cells orange, G cells green, D cells cyan (their processes reach neighbouring cells). G cells reach the lumen (open type), ECL cells do not (closed type). The translucent top layer is the mucus-bicarbonate layer, much thinner in reality. Red dots are H⁺ secreted by the parietal cells, blue dots HCO₃⁻ in the mucus; the flow is symbolic. The three small diagrams below compare the regions (cardia, corpus, pylorus / antrum); the white bar is the foveolar depth: about a quarter of the mucosa in the corpus, about half in the cardia and pylorus.`),
  small: tx(`Üstteki iki Zotte ve iki Krypte, alttaki duvar şeridinde altın çerçeveyle işaretlenen yerin büyütmesidir. Hücreler az sayıda ve büyük, Bürstensaum parlak bir şerit olarak çizildi (mikrovilluslar tek tek görünmez). Zotte'deki kırmızı noktalar kılcal ağdaki kanı, beyaz noktalar ortadaki Chylusgefäß'te taşınan şilomikronları gösterir. Kript dibinde Paneth-Zellen parlak kırmızı granüllü, enteroendokrine Zelle HE'de görülmediği için sarı-turuncu çizildi. Alttaki şeritte üç bölüm yan yana kondu, aralarındaki geçiş gerçekte yavaştır: Duodenum'da Submukoza'da Brunner-Drüsen, Jejunum'da yüksek bir Kerckring-Falte (Mukoza ve Submukoza'dan oluşur, Muscularis katılmaz), Ileum'da Peyer-Plaque. Zotten'in boyu ve sıklığı ölçeksizdir; kas katmanları inceltildi.`,
    `The two villi and two crypts at the top enlarge the place marked by the gold frame in the wall strip below. Cells are few and large; the brush border is drawn as a bright band (single microvilli are not visible). Red dots in the villus are blood in the capillary network, white dots are chylomicrons carried in the central lacteal. At the crypt base, Paneth cells have bright red granules; the enteroendocrine cell is drawn yellow-orange because it cannot be seen in HE. The strip below puts the three segments side by side, although the transition is gradual in reality: Brunner glands in the submucosa of the duodenum, a high Kerckring fold in the jejunum (made of mucosa and submucosa, without the muscularis), a Peyer patch in the ileum. Villus height and density are not to scale; the muscle layers were made thinner.`),
  colon: tx(`Sol üstteki blok kolon mukozasıdır: üst yüzde kript ağızları düzenli bir ızgara gibi, ön yüzde Krypten boyuna kesilmiş olarak görünür; Krypten az sayıda ve geniş çizildi. Sağdaki kolon parçasının ön-sol yüzü açıldı ki içteki Plicae semilunares görünsün; üç Taenia'dan yalnız öndeki (Taenia libera) çizildi. Appendix'te lenf follikülleri halka gibi dizilir; Krypten az ve düzensizdir. Alttaki şerit Rektum'dan Analkanal'a geçişi soldan sağa gösterir ve uzunluğu çok kısaltılmıştır: Zona columnaris, Linea dentata (beyaz zikzak), keratinsiz Plattenepithel (Anoderm) ve keratinli deri (kıl kökü). Corpus cavernosum recti birkaç damar kesitiyle simgelendi. M. sphincter ani internus düz kas (iç dairesel katmanın kalınlaşması), externus çizgili kastır (bantlı doku).`,
    `The block at upper left is colon mucosa: on the top face the crypt openings form a regular grid, on the front face the crypts are cut lengthwise; they are drawn few and wide. The front-left side of the colon segment on the right was opened to show the plicae semilunares inside; of the three taeniae only the front one (taenia libera) is drawn. In the appendix the lymphoid follicles form a ring; the crypts are few and irregular. The strip below shows the transition from rectum to anal canal from left to right and is much shortened: columnar zone, dentate line (white zigzag), non-keratinised squamous epithelium (anoderm) and keratinised skin (hair follicle). The corpus cavernosum recti is represented by a few vessel sections. The internal anal sphincter is smooth muscle (a thickening of the inner circular layer), the external one is striated muscle (banded texture).`),
  pancreas: tx(`Üstteki alan HE gibi boyandı: seröse Azini koyu bazal ve pembe apikal (Zymogengranula) kısımlarıyla, Langerhans-Insel açık renkli ve kılcallarla; Azini ve Insel büyütüldü, sayıları azaltıldı. Zentroazinäre Zellen yalnız birkaç Azinus'un ortasında soluk noktalardır. Kanallar (Schaltstück, intralobulärer ve interlobulärer Gang) aynı kesit düzleminde gösterildi; gerçekte üç boyutlu bir ağaçtır. Alttaki üç pencere: büyütülmüş Azinus (piramit hücreler, ortada zentroazinäre Zellen, Schaltstück'ün başı), immünhistokimya renkleriyle Insel (B-Zellen mavi, A-Zellen kırmızı, D-Zellen yeşil, PP-Zellen sarı; insanda hücreler kemirgendeki kadar düzenli dizilmez, burada B ortada, ötekiler kenarda sadeleştirildi) ve karşılaştırma için Parotis (seröse Azini, Streifenstück, yağ hücreleri; zentroazinäre Zelle ve Insel yok).`,
    `The upper field is stained as in HE: serous acini with their dark basal and pink apical (zymogen granule) parts, the islet of Langerhans pale with capillaries; acini and islet were enlarged and reduced in number. Centroacinar cells are only pale dots in the middle of a few acini. The ducts (intercalated duct, intralobular and interlobular duct) are shown in the plane of the section; in reality they form a three-dimensional tree. The three windows below: an enlarged acinus (pyramidal cells, centroacinar cells in the middle, start of the intercalated duct), an islet in immunohistochemistry colours (B cells blue, A cells red, D cells green, PP cells yellow; in humans the cells are less ordered than in rodents, simplified here to B in the centre and the others at the edge) and, for comparison, the parotid gland (serous acini, striated duct, fat cells; no centroacinar cells and no islets).`),
  disease: tx(`Sekiz alan aynı büyütmede iki sütun halinde yan yana kondu. Her alanın solundaki dar şerit aynı yerin normal dokusudur (tıklanmaz), kesikli çizginin sağı hastalıktır. Bulgular sadeleştirildi: Barrett'te Becherzellen'li silindirik epitel; Gastritis'te koyu noktalar lenfosit ve plazma hücreleri, kısalmış bezler atrofi, yüzeydeki koyu kıvrık çubuklar Helicobacter (gerçekte çok daha küçük); Ulkus'ta kraterin çeperi içten dışa Fibrin, Nekrose, Granulationsgewebe ve Narbe, yanındaki sığ çukur Muscularis mucosae'yi aşmayan Erosion. Zöliakie'de beyaz kesikli çizgiler normal Zotte yüksekliğini, epiteldeki koyu noktalar intraepithelialer Lymphozyten'i gösterir. Morbus Crohn'da lenfosit kümeleri bütün katmanlardadır, Granulom'un ortasındaki açık hücre çok çekirdekli bir Riesenzelle'dir; Colitis ulcerosa'da iltihap Mukoza'da kalır, bir Krypte'nin lümeninde Granulozyten (Kryptenabszess) vardır. Adenom'da koyu, uzun, sıkışık çekirdekler Dysplasie'dir. Pankreatitis'te sol yarı akut (beyaz hücre gölgeleri ve mavi Kalkseifen'li Fettgewebsnekrose, Granulozyten, kanama), sağ yarı kronik evredir (Fibrose, atrofik Azini, genişlemiş kanal ve taş).`,
    `Eight fields at the same magnification sit side by side in two columns. The narrow strip on the left of each field is normal tissue of the same site (not clickable); right of the dashed line is the disease. The findings are simplified: in Barrett, columnar epithelium with goblet cells; in gastritis, dark dots are lymphocytes and plasma cells, the shortened glands are atrophy and the dark curved rods on the surface are Helicobacter (much smaller in reality); in the ulcer, the crater wall is lined from inside out by fibrin, necrosis, granulation tissue and scar, and the shallow pit beside it is an erosion that does not pass the muscularis mucosae. In coeliac disease the white dashed lines show the normal villus height and dark dots in the epithelium are intraepithelial lymphocytes. In Crohn disease lymphocyte clusters lie in all layers, and the pale cell in the middle of the granuloma is a multinucleated giant cell; in ulcerative colitis the inflammation stays in the mucosa, and one crypt lumen holds granulocytes (crypt abscess). In the adenoma, dark, elongated, crowded nuclei are dysplasia. In pancreatitis the left half is the acute stage (fat necrosis with white cell ghosts and blue calcium soaps, granulocytes, haemorrhage) and the right half the chronic stage (fibrosis, atrophic acini, a dilated duct with a stone).`),
};
