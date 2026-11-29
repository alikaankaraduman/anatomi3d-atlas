// Kalp modunun "Mikro" sekmesinin şematik 3B sahneleri (heart-micro.js). Her kurucu { group, items, dir?, tick? } döner:
//  - group: sahnenin kökü; yerel birim cm, sahne yaklaşık ±5 cm'lik bir kutuya sığar ve +z'den bakılacak biçimde kurulur
//  - items: { <öğe anahtarı>: { at: Vector3 (parçanın üstündeki nokta), lp?: Vector3 (etiketin yeri; verilirse at'e çizgi),
//    align?: 'start' | 'end' (etiketin sol / sağ kenarı lp'de: sütun) } } — anahtarlar data/heart-micro.json'daki öğe anahtarlarıyla aynıdır
//  - dir: ilk bakış yönü (kameradan sahneye değil, sahneden kameraya); tick(t): saniye cinsinden zamanla canlandırma
// Parçalar tag(obj, anahtar) ile tıklanabilir olur. Çizimler şematiktir: renkler HE boyamasını andırır (sitoplazma
// pembe-kırmızı, çekirdek mor), ölçek gerçek değildir.
import * as THREE from 'three';
import { std, basic, V, box, sphere, rod, capsule, tube, tag, thru, bandTexture } from './micro-kit.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const COL = {
  myo: 0xb8433c, myoLight: 0xd9736b, nucleus: 0x4b2a7a, endo: 0xf0c4c0, loose: 0xead6bd, fat: 0xe9c95c, fatLight: 0xf4de8c,
  artery: 0xd43d35, vein: 0x3f6fd0, nerve: 0xf2e05a, serosa: 0xf7dcdc, fluid: 0x9fd8ff, fibrous: 0xcdd2d6, purkinje: 0xf6e7c8,
};
// kutunun ön yüzünde (z = +d/2) bir sıra yassı hücre çekirdeği: tek katlı yassı epitel (Endothel, Mesothel)
function nucleiRow(g, w, y, z, n, mat) {
  for (let i = 0; i < n; i++) g.add(sphere(0.07, mat, -w / 2 + (i + 0.5) * w / n, y, z, 1.9, 0.55, 1));
}

// 1. basamak: duvar katmanları, içten (altta, kalp boşluğu) dışa (üstte, Pericardium fibrosum)
function wall() {
  const g = new THREE.Group(), items = {};
  const W = 7, D = 3.4, zf = D / 2, nuc = std(COL.nucleus, { emissive: 0.2 });
  const layers = [
    ['endothel', 0.2, COL.endo], ['subendo', 0.75, COL.loose], ['myokard', 3.5, COL.myo], ['subepi', 1.05, COL.fat],
    ['epikard', 0.16, COL.serosa], ['cavum', 0.36, COL.fluid], ['parietal', 0.16, COL.serosa], ['fibrosum', 0.62, COL.fibrous],
  ];
  const H = layers.reduce((a, l) => a + l[1], 0);
  let y = -H / 2; const yOf = {};
  for (const [key, h, col] of layers) {
    const part = new THREE.Group();
    const m = key === 'cavum' ? std(col, { opacity: 0.28, emissive: 0.3 }) : std(col);
    part.add(box(W, h, D, m, 0, y + h / 2, 0));
    yOf[key] = [y, h];
    tag(part, key); g.add(part);
    items[key] = { at: V(W / 2, y + h / 2, zf * 0.4) };
    y += h;
  }
  // etiketler sağda eşit aralıklı bir sütunda (ince katmanların etiketleri üst üste binmesin), katmana çizgiyle bağlı
  layers.forEach(([key], i) => { items[key].lp = V(W / 2 + 1.1, -H / 2 - 0.9 + (i + 0.5) * (H + 1.8) / layers.length, zf * 0.4); items[key].align = 'start'; });
  const part = k => g.children.find(c => c.userData.mk === k);
  // tek katlı yassı epiteller: Endothel (boşluğa bakar), Mesothel (Epikard ve Lamina parietalis)
  nucleiRow(part('endothel'), W, yOf.endothel[0] + 0.1, zf + 0.01, 12, nuc);
  nucleiRow(part('epikard'), W, yOf.epikard[0] + 0.08, zf + 0.01, 12, nuc);
  nucleiRow(part('parietal'), W, yOf.parietal[0] + 0.08, zf + 0.01, 12, nuc);
  // Tela subendocardialis: Purkinje lifleri (büyük, soluk; kesitte yuvarlak)
  { const [y0, h] = yOf.subendo, pm = std(COL.purkinje, { emissive: 0.25 });
    for (const x of [-2.4, -1.5, 0.6, 1.5, 2.6]) part('subendo').add(rod(V(x, y0 + h / 2, -zf), V(x, y0 + h / 2, zf + 0.02), 0.24, pm)); }
  // Myokard: iç ve dış katmanda lifler kesite dik (ön yüzde nokta), orta katmanda kesite koşut (ön yüzde çizgi)
  { const [y0, h] = yOf.myokard, fm = std(COL.myoLight, { emissive: 0.1 }), P = part('myokard');
    for (let r = 0; r < 4; r++) for (let i = 0; i < 16; i++) {
      const x = -W / 2 + 0.25 + i * (W - 0.5) / 15 + (r % 2 ? 0.2 : 0);
      P.add(rod(V(x, y0 + 0.2 + r * 0.24, zf - 0.3), V(x, y0 + 0.2 + r * 0.24, zf + 0.015), 0.07, fm, 8));
      P.add(rod(V(x, y0 + h - 0.2 - r * 0.24, zf - 0.3), V(x, y0 + h - 0.2 - r * 0.24, zf + 0.015), 0.07, fm, 8));
    }
    for (let r = 0; r < 6; r++) P.add(rod(V(-W / 2 + 0.1, y0 + 1.25 + r * 0.2, zf + 0.01), V(W / 2 - 0.1, y0 + 1.25 + r * 0.2, zf + 0.01), 0.05, fm, 6));
    // ince bağ dokusu aralığında kılcal damarlar
    for (const x of [-2.9, -0.9, 1.1, 3.0]) P.add(sphere(0.07, std(COL.artery, { emissive: 0.3 }), x, y0 + 1.15, zf + 0.01));
  }
  // Tela subepicardialis: yağ dokusu, koroner arter ve ven, sinir
  { const [y0, h] = yOf.subepi, P = part('subepi'), lob = std(COL.fatLight, { emissive: 0.2 });
    for (let i = 0; i < 13; i++) P.add(sphere(0.2, lob, -W / 2 + 0.4 + i * 0.52, y0 + 0.3 + (i % 3) * 0.2, zf - 0.08, 1, 1, 0.5));
    const a = new THREE.Group();
    a.add(rod(V(-1.5, y0 + h / 2, -zf), V(-1.5, y0 + h / 2, zf + 0.03), 0.34, std(COL.artery, { emissive: 0.25 })));
    a.add(rod(V(-1.5, y0 + h / 2, zf + 0.031), V(-1.5, y0 + h / 2, zf + 0.04), 0.2, std(0x7a1410, { emissive: 0.1 })));
    a.add(rod(V(0.2, y0 + h / 2, -zf), V(0.2, y0 + h / 2, zf + 0.03), 0.38, std(COL.vein, { emissive: 0.25 })));
    a.add(rod(V(0.2, y0 + h / 2, zf + 0.031), V(0.2, y0 + h / 2, zf + 0.04), 0.29, std(0x1d2f66, { emissive: 0.1 })));
    a.add(rod(V(1.7, y0 + h / 2 - 0.1, -zf), V(1.7, y0 + h / 2 - 0.1, zf + 0.03), 0.11, std(COL.nerve, { emissive: 0.3 })));
    P.add(a);
  }
  // Pericardium fibrosum: sıkı kollajen lif demetleri (dalgalı çizgiler)
  { const [y0, h] = yOf.fibrosum, P = part('fibrosum'), fm = std(0xf3f5f7, { emissive: 0.2 });
    for (let r = 0; r < 3; r++) {
      const pts = []; for (let i = 0; i <= 14; i++) pts.push(V(-W / 2 + 0.1 + i * (W - 0.2) / 14, y0 + 0.14 + r * 0.17 + Math.sin(i * 1.3 + r) * 0.035, zf + 0.012));
      P.add(tube(pts, 0.028, fm, 60));
    }
  }
  // kalp boşluğu (altta): yön için birkaç eritrosit
  { const rm = std(0xc8372f, { emissive: 0.2 }), lum = new THREE.Group();
    for (const [x, yy, z] of [[-2.2, -0.5, 0.6], [-0.4, -0.75, -0.4], [1.4, -0.45, 0.9], [2.6, -0.8, 0.1]]) lum.add(sphere(0.2, rm, x, -H / 2 + yy, z, 1, 0.35, 1));
    g.add(lum); }
  return { group: g, items, dir: V(0.32, 0.18, 1) };
}

// ---------------------------------------------------------------------------------------------------------------
// 2.-6. basamağın ortak yerel yardımcıları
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
// xy düzleminde çokgen (köşeler [x, y]) → z yönünde d kalınlığında (z = -d/2 .. d/2), kenarları hafif yuvarlatılmış gövde
function slab(pts, d, mat, bevel = 0.04) {
  const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
  const geo = new THREE.ExtrudeGeometry(sh, { depth: d - 2 * bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 4 });
  geo.translate(0, 0, -d / 2 + bevel);
  return new THREE.Mesh(geo, mat);
}
// iki eşlenik sınır çizgisi (aynı sayıda [x, y] noktası) arasındaki şerit, z yönünde d kalınlığında: ince ve eğri katmanlar.
// Her dörtgen doğrudan kurulur (ExtrudeGeometry'nin üçgenlemesi ince, uzun ve kıvrık çokgenlerde yanlış üçgen üretebiliyor).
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
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}
// bantlı (çizgili) malzeme: bandTexture bir tekrar birimi; u ekseni boyunca tekrarlar
function banded(bands, repeat = 1, emissive = 0.16) {
  const t = bandTexture(bands, repeat);
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.62, metalness: 0, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: emissive });
}
// sarkomer: Z çizgisi (yarım) | I bandı (yarım) | A bandı (ortasında H bölgesi ve M çizgisi) | I bandı (yarım) | Z çizgisi (yarım)
const SARC = [[0.02, '#43192b'], [0.14, '#f8d6cd'], [0.24, '#b03834'], [0.08, '#dc8a82'], [0.04, '#7a2428'], [0.08, '#dc8a82'], [0.24, '#b03834'], [0.14, '#f8d6cd'], [0.02, '#43192b']];
// aynı bantlar, daha yumuşak renklerle (miyofibrilin yalnız bağlam olduğu sahneler)
const SOFT = [[0.02, '#7a2f42'], [0.14, '#f6d2c9'], [0.24, '#d27870'], [0.08, '#e6a59c'], [0.04, '#b55650'], [0.08, '#e6a59c'], [0.24, '#d27870'], [0.14, '#f6d2c9'], [0.02, '#7a2f42']];
// a'dan b'ye silindir; doku u'su eksen boyunca u0'dan u0 + n'ye gider (n sarkomer); uç kapakları o uçtaki bandın rengini alır
function fibril(a, b, r, mat, n = 1, u0 = 0, seg = 16) {
  const m = rod(a, b, r, mat, seg), uv = m.geometry.attributes.uv, nr = m.geometry.attributes.normal;
  for (let i = 0; i < uv.count; i++) {
    const ny = nr.getY(i);
    uv.setXY(i, ny > 0.9 ? u0 + n : ny < -0.9 ? u0 : u0 + n * uv.getY(i), uv.getX(i));
  }
  return m;
}
// noktalardan geçen bantlı tüp (eğri miyofibril): u yay uzunluğu boyunca u0'dan u0 + n'ye gider
function fibrilTube(pts, r, mat, n = 1, u0 = 0, seg = 64) {
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), seg, r, 14, false), mat), uv = m.geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setX(i, u0 + n * uv.getX(i));
  return m;
}
// kapsül; doku u'su eksen boyunca (ör. mitokondrinin kristaları)
function pill(a, b, r, mat) {
  const m = capsule(a, b, r, mat), uv = m.geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), uv.getX(i));
  return m;
}
// ince lif: noktalardan geçen az köşeli tüp
function wire(pts, r, mat, seg = 24, radial = 5) {
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), seg, r, radial, false), mat);
}
// açık bir yolun (köşeler [x, y]) yürüyüş yönünün soluna w kadar ötelenmişi
function offsetPath(pts, w) {
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return [p[0] - dy / l * w, p[1] + dx / l * w];
  });
}
// etiket sütunu: anahtarlar parçadaki noktanın yüksekliğine göre sıralanır (çizgiler kesişmesin) ve x hizasında, y0 (alt) ile
// y1 (üst) arasına eşit aralıkla dizilir; align 'start' = sağ sütun, 'end' = sol sütun
function column(items, keys, x, y0, y1, z = 0, align = 'start') {
  const ks = [...keys].sort((a, b) => items[a].at.y - items[b].at.y);
  ks.forEach((k, i) => { items[k].lp = V(x, y0 + (i + 0.5) * (y1 - y0) / ks.length, z); items[k].align = align; });
}
// görünmez köşe parçaları: çerçeveleme kutusu (heart-micro.js place: Box3.setFromObject) etiketlerin yerini de içine alsın
function reserve(g, x0, x1, y0, y1, z = 0) {
  for (const [x, y] of [[x0, y0], [x1, y1]]) { const m = box(0.01, 0.01, 0.01, basic(0xffffff), x, y, z); m.visible = false; g.add(thru(m)); }
}

// 2. basamak: kalp kası dokusu, boyuna kesit. Hücre sıraları x ekseni boyunca; ön yüz (z = +) kesit yüzüdür. Ortadaki sıra
// sağda ikiye ayrılır (Y biçimli hücre: dallanma); sıraların arasında Endomysium (açık zemin, lifler, fibroblast) ve kılcallar.
function tissue() {
  const g = new THREE.Group(), items = {};
  const D = 1, zf = D / 2, h = 0.9, st = 0.2, X0 = -4.6, X1 = 4.6;
  const yA = 2.4, yU = 0.95, yL = -0.95, yC = -2.4;
  // basamaklı hücre ucu (Glanzstreifen): xe hizasında üç basamak, yukarıdan aşağıya
  const stair = (xe, yc) => [[xe - st, yc + h / 2], [xe - st, yc + h / 6], [xe, yc + h / 6], [xe, yc - h / 6], [xe + st, yc - h / 6], [xe + st, yc - h / 2]];
  const flat = (x, yc) => [[x, yc + h / 2], [x, yc - h / 2]];
  const rev = a => [...a].reverse();
  const cellMat = banded([[1, '#c8504a'], [1, '#b03d3a']], 5, 0.14);   // enine çizgilenme (x boyunca)
  // hücre gövdesi; lif yönüne dik uç yüzleri çizgisiz kalır (orada doku u'su y'den gelir ve yatay çizgi verirdi)
  const body = pts => {
    const m = slab(pts, D, cellMat), uv = m.geometry.attributes.uv, nr = m.geometry.attributes.normal;
    for (let i = 0; i < uv.count; i++) if (Math.abs(nr.getX(i)) > 0.7) uv.setX(i, 0.05);
    return m;
  };
  // sıradaki hücreler: sol uç (yukarıdan aşağı) + sağ uç (aşağıdan yukarı)
  const rows = [[yA, [-2.0, 1.2]], [yC, [-0.7, 2.4]]], joints = [[-1.5, 0], [2.3, yU], [3.0, yL]], cells = [];
  for (const [yc, js] of rows) {
    const ends = [flat(X0, yc), ...js.map(x => stair(x, yc)), flat(X1, yc)];
    for (let i = 0; i + 1 < ends.length; i++) cells.push(body([...ends[i], ...rev(ends[i + 1])]));
    for (const x of js) joints.push([x, yc]);
  }
  cells.push(body([...flat(X0, 0), ...rev(stair(-1.5, 0))]), body([...stair(2.3, yU), ...rev(flat(X1, yU))]), body([...stair(3.0, yL), ...rev(flat(X1, yL))]));
  g.add(tag(fuse(cells, cellMat), 'myocyte'));
  // Y biçimli hücre: gövde solda, iki kol sağda (üst kol yU sırasına, alt kol yL sırasına bağlanır)
  const yCell = body([
    ...stair(-1.5, 0), [-0.2, -h / 2], [0.25, -0.5], [1.45, yL - h / 2],
    ...rev(stair(3.0, yL)), [1.8, yL + h / 2], [1.3, -0.22], [1.12, 0], [1.3, 0.22], [1.8, yU - h / 2],
    ...rev(stair(2.3, yU)), [1.45, yU + h / 2], [0.25, 0.5], [-0.2, h / 2],
  ]);
  g.add(tag(yCell, 'branch'));
  // Glanzstreifen: basamaklı koyu çizgi (enine parçalar + onları bağlayan boyuna parçalar)
  { const dm = std(0x561430, { emissive: 0.2 }), wd = 0.085, parts = [];
    for (const [xe, yc] of joints) {
      for (let i = 0; i < 3; i++) parts.push(box(wd, h / 3, D + 0.03, dm, xe + (i - 1) * st, yc + h / 2 - (i + 0.5) * h / 3, 0));
      parts.push(box(st + wd, wd, D + 0.03, dm, xe - st / 2, yc + h / 6, 0), box(st + wd, wd, D + 0.03, dm, xe + st / 2, yc - h / 6, 0));
    }
    g.add(tag(fuse(parts, dm), 'disc')); }
  // çekirdekler: hücrenin ortasında, iğ biçimli açık perinükleer alanın içinde (bir hücre iki çekirdekli)
  { const nm = std(COL.nucleus, { emissive: 0.25 }), hm = std(0xf2b5ab, { emissive: 0.2 }), ns = [], hs = [];
    const nuc = (x, y, two) => {
      hs.push(sphere(0.2, hm, x, y, zf - 0.035, two ? 5 : 3.3, 1.2, 0.3));
      for (const dx of two ? [-0.36, 0.36] : [0]) ns.push(sphere(0.2, nm, x + dx, y, zf, 1.5, 0.8, 0.55));
    };
    nuc(-3.3, yA); nuc(-0.4, yA, true); nuc(2.9, yA); nuc(-3.1, 0); nuc(-0.65, 0); nuc(3.55, yU); nuc(3.9, yL); nuc(-2.7, yC); nuc(0.85, yC); nuc(3.5, yC);
    const P = new THREE.Group(); P.add(fuse(hs, hm), fuse(ns, nm)); g.add(tag(P, 'nucleus')); }
  // Endomysium: hücrelerin arasını dolduran gevşek bağ dokusu (açık zemin), ince kollajen lifler ve fibroblast çekirdekleri
  { const P = new THREE.Group(), fm = std(0xdf9a9a, { emissive: 0.2 }), nm = std(0x3d2466, { emissive: 0.25 }), zs = 0.12, fs = [], ns = [];
    P.add(box(X1 - X0, 6.2, 0.62, std(0xf9e6e1, { emissive: 0.22 }), 0, 0, zs - 0.31));
    const fib = (pts, ph = 0) => {
      const c = new THREE.CatmullRomCurve3(pts.map(p => V(p[0], p[1], zs + 0.02)), false, 'centripetal'), out = [];
      for (let i = 0; i <= 40; i++) { const p = c.getPointAt(i / 40); p.y += Math.sin(i * 0.9 + ph) * 0.028; out.push(p); }
      fs.push(wire(out, 0.02, fm, 60));
    };
    fib([[X0, 0.66], [-2.5, 0.6], [-0.6, 0.64], [0.3, 0.9], [1.0, 1.42]], 0); fib([[X0, 1.76], [-1.5, 1.8], [0.6, 1.83], [X1, 1.88]], 1);
    fib([[X0, -0.64], [-2.4, -0.6], [-0.6, -0.66], [0.3, -0.92], [1.0, -1.44]], 2); fib([[X0, -1.78], [-1.2, -1.82], [0.8, -1.84], [X1, -1.88]], 3);
    fib([[1.5, 0.12], [2.5, 0.22], [3.6, 0.3], [X1, 0.36]], 4); fib([[1.4, 0], [2.6, -0.04], [X1, 0.02]], 5); fib([[1.5, -0.12], [2.6, -0.24], [3.8, -0.3], [X1, -0.36]], 6);
    fib([[X0, 2.98], [0, 3], [X1, 2.96]], 7); fib([[X0, -2.98], [0, -2.96], [X1, -3]], 8);
    for (const [x, y, a] of [[3.4, 0.27, 0.07], [2.2, -0.2, -0.1], [-3.0, 0.62, -0.03], [-1.0, 1.81, 0], [-2.1, -0.62, 0.03], [-3.5, -1.8, 0], [1.2, 3, 0], [-1.6, -2.97, 0]]) {
      const n = sphere(0.055, nm, x, y, zs + 0.03, 3.4, 0.75, 0.6); n.rotation.z = a; ns.push(n);
    }
    P.add(fuse(fs, fm), fuse(ns, nm)); g.add(tag(P, 'endomysium'));
    items.endomysium = { at: V(3.4, 0.27, zs + 0.06) }; }
  // kılcal damarlar: hücre sıralarının arasında, liflere koşut; yarı saydam duvarın içinde tek sıra eritrosit
  { const P = new THREE.Group(), wm = std(0xe58fa4, { opacity: 0.5, emissive: 0.2 }), rm = std(0xc4271f, { emissive: 0.25 }), nm = std(0x3d2466, { emissive: 0.25 });
    const zc = 0.38, walls = [], rbc = [], ns = [];
    for (const pts of [[[X0, 1.15], [-2.5, 1.24], [-0.5, 1.2], [0.8, 1.47], [1.7, 1.675], [3, 1.67], [X1, 1.68]], [[X0, -1.24], [-2.6, -1.14], [-0.6, -1.22], [0.8, -1.47], [1.7, -1.675], [3, -1.68], [X1, -1.67]]]) {
      const c = new THREE.CatmullRomCurve3(pts.map(p => V(p[0], p[1], zc)), false, 'centripetal'), len = c.getLength(), n = Math.floor(len / 0.5);
      walls.push(new THREE.Mesh(new THREE.TubeGeometry(c, 60, 0.15, 10, false), wm));
      for (let i = 0; i < n; i++) {
        const p = c.getPointAt((i + 0.5) / n), r = sphere(0.105, rm, p.x, p.y, p.z, 1, 1, 0.42);
        r.rotation.y = (i % 3 - 1) * 0.5; rbc.push(r);
      }
      for (const u of [0.22, 0.58, 0.9]) { const p = c.getPointAt(u); ns.push(sphere(0.05, nm, p.x, p.y + 0.14, p.z + 0.05, 2.4, 0.7, 0.9)); }
    }
    P.add(fuse(rbc, rm), fuse(ns, nm), fuse(walls, wm)); g.add(tag(P, 'capillary'));
    items.capillary = { at: V(3.5, -1.68, zc + 0.15) }; }
  items.myocyte = { at: V(4.05, yA + 0.2, zf) };
  items.disc = { at: V(2.3, yU, zf + 0.02) };
  items.branch = { at: V(0.8, 0, zf) };
  items.nucleus = { at: V(3.9, yL, zf + 0.1) };
  column(items, Object.keys(items), 5.25, -3.3, 3.3, zf);
  reserve(g, X0, 7.5, -3.3, 3.3);
  return { group: g, items, dir: V(0.2, 0.2, 1) };
}

// 3. basamak: Glanzstreifen yakın planı. İki hücrenin merdiven biçimli birleşme yüzü: enine parçalar (Pars transversalis) lif
// yönüne dik, boyuna parçalar (Pars lateralis) lif yönüne koşut. Sitoplazma yarı saydamdır (thru); zarlar, plaklar, lifler
// ve konneksonlar içinde durur. Enine parçada Fascia adhaerens (şerit) ve Desmosom (düğme), boyuna parçada Nexus.
function disc() {
  const g = new THREE.Group(), items = {};
  const Dz = 1.7, zf = Dz / 2, XE = 4, YE = 3, gT = 0.3, gL = 0.1, mw = 0.05, Ls = 1.3;   // derinlik, ön yüz, yarı en / boy, enine ve boyuna aralık, zar kalınlığı, sarkomer boyu
  const X = [-1.3, 0, 1.3], Y = [YE, 1.15, -1.15, -YE];   // enine parça i: x = X[i], y = Y[i] .. Y[i + 1]; boyuna parça i: y = Y[i + 1], x = X[i] .. X[i + 1]
  // hücre gövdeleri: sol hücre merdivenin solunda / altında, sağ hücre sağında / üstünde
  const left = [[-XE, -YE], [X[2] - gT / 2, -YE], [X[2] - gT / 2, Y[2] - gL / 2], [X[1] - gT / 2, Y[2] - gL / 2], [X[1] - gT / 2, Y[1] - gL / 2], [X[0] - gT / 2, Y[1] - gL / 2], [X[0] - gT / 2, YE], [-XE, YE]];
  const right = [[XE, YE], [X[0] + gT / 2, YE], [X[0] + gT / 2, Y[1] + gL / 2], [X[1] + gT / 2, Y[1] + gL / 2], [X[1] + gT / 2, Y[2] + gL / 2], [X[2] + gT / 2, Y[2] + gL / 2], [X[2] + gT / 2, -YE], [XE, -YE]];
  g.add(thru(slab(left, Dz, std(0xf08f88, { opacity: 0.16, emissive: 0.3 }), 0)), thru(slab(right, Dz, std(0xf6ad8e, { opacity: 0.16, emissive: 0.3 }), 0)));
  // arka duvar (opak, açık pembe): içteki parçalar koyu zemine değil sitoplazma rengine karşı görünür
  for (const [pts, col] of [[left, 0xf3c3bd], [right, 0xf7d2c0]]) { const w = slab(pts, 0.08, std(col, { emissive: 0.3 }), 0); w.position.z = -zf - 0.04; g.add(thru(w)); }
  // hücre zarları (sd: -1 sol hücrenin, +1 sağ hücrenin zarı)
  { const tm = std(0xd67f98, { emissive: 0.2 }), lm = std(0xa98fdb, { emissive: 0.2 }), T = [], L = [];
    for (let i = 0; i < 3; i++) for (const sd of [-1, 1]) {
      const ya = i === 0 ? YE : Y[i] + sd * gL / 2, yb = i === 2 ? -YE : Y[i + 1] + sd * gL / 2;
      T.push(box(mw, ya - yb, Dz, tm, X[i] + sd * gT / 2, (ya + yb) / 2, 0));
    }
    for (let i = 0; i < 2; i++) for (const sd of [-1, 1]) {
      const xa = X[i] + sd * gT / 2, xb = X[i + 1] + sd * gT / 2;
      L.push(box(xb - xa + mw, mw, Dz, lm, (xa + xb) / 2, Y[i + 1] + sd * gL / 2, 0));
    }
    g.add(tag(fuse(T, tm), 'trans'), tag(fuse(L, lm), 'long')); }
  // Fascia adhaerens: zarın sitoplazma yüzünde yoğun plak şeridi; son sarkomerin aktin filamentleri Z çizgisi yerine buraya tutunur
  { const P = new THREE.Group(), pm = std(0x5a1026, { emissive: 0.22 }), am = std(0xe8635c, { emissive: 0.25 }), cm = std(0xdcb4be, { emissive: 0.2 });
    const fm = banded(SOFT), La = 0.75, rf = 0.34, plaques = [], actin = [], links = [], fibs = [];
    for (const [i, yc, hs] of [[0, 2.475, 0.75], [1, 0, 0.8], [2, -2.475, 0.75]]) {
      for (const sd of [-1, 1]) {
        const xm = X[i] + sd * (gT / 2 + mw / 2), xp = xm + sd * 0.11, xf = xp + sd * La;
        plaques.push(box(0.11, hs, Dz - 0.06, pm, xm + sd * 0.055, yc, 0));
        for (const z of [-0.42, 0.42]) {
          for (let k = 0; k < 8; k++) {
            const r = k ? 0.23 : 0, a = k * TAU / 7;
            actin.push(rod(V(xp, yc + r * Math.sin(a), z + r * Math.cos(a)), V(xf + sd * 0.05, yc + r * Math.sin(a), z + r * Math.cos(a)), 0.018, am, 5));
          }
          fibs.push(fibril(V(xf, yc, z), V(sd * XE, yc, z), rf, fm, (XE - Math.abs(xf)) / Ls, 0.16));
        }
      }
      for (let a = 0; a < 4; a++) for (let b = 0; b < 6; b++) links.push(rod(V(X[i] - gT / 2, yc - hs * 0.36 + a * hs * 0.24, -0.7 + b * 0.28), V(X[i] + gT / 2, yc - hs * 0.36 + a * hs * 0.24, -0.7 + b * 0.28), 0.014, cm, 4));
    }
    P.add(fuse(plaques, pm), fuse(actin, am), fuse(links, cm)); g.add(tag(P, 'fascia'));
    g.add(fuse(fibs, fm));   // miyofibriller: bağlam, tıklanmaz
    items.fascia = { at: V(X[1] + gT / 2 + mw / 2 + 0.055, 0, zf - 0.03) }; }
  // Desmosom: düğme biçimli plak çifti, aralıkta yoğun orta çizgi; plağa ara filamentler (Desmin) firkete gibi tutunur
  { const P = new THREE.Group(), dm = std(0x2b2670, { emissive: 0.25 }), mm = std(0xa99ee6, { emissive: 0.2 }), im = std(0x7aa63e, { emissive: 0.25 });
    const pl = [], mid = [], ifs = [];
    for (const [i, y] of [[0, 1.6], [1, 0.75], [1, -0.75], [2, -1.6]]) for (const z of [-0.42, 0.42]) {
      mid.push(rod(V(X[i] - gT / 2, y, z), V(X[i] + gT / 2, y, z), 0.14, mm, 14));
      for (const sd of [-1, 1]) {
        const xm = X[i] + sd * (gT / 2 + mw / 2), xo = xm + sd * 0.1;
        pl.push(rod(V(xm, y, z), V(xo, y, z), 0.2, dm, 18));
        for (const [dy, dz] of [[0.2, 0.05], [-0.04, 0.2]]) ifs.push(wire([
          V(xo + sd * 1.4, y + dy, z + dz), V(xo + sd * 0.6, y + dy * 0.55, z + dz * 0.55), V(xo + sd * 0.03, y, z),
          V(xo + sd * 0.6, y - dy * 0.55, z - dz * 0.55), V(xo + sd * 1.4, y - dy, z - dz)], 0.022, im, 22));
      }
    }
    P.add(fuse(pl, dm), fuse(mid, mm), fuse(ifs, im)); g.add(tag(P, 'desmo'));
    items.desmo = { at: V(X[1] + gT / 2 + mw / 2 + 0.05, 0.75, 0.62) }; }
  // Nexus (gap junction): boyuna parçada iki zar birbirine yaklaşır; altıgen dizilmiş konneksonlar iki zarı köprüler
  const ions = [], M = new THREE.Matrix4(); let ionMesh = null;   // iyonlar: [x, y, z, faz, hız, salınım] ve çizildikleri InstancedMesh
  { const P = new THREE.Group(), cm = std(0x1ea69c, { emissive: 0.3 }), pm = std(0x9be0d6, { emissive: 0.25 }), sm = std(0x117068, { emissive: 0.25 });
    const plates = [], slabs = [], spots = [];
    for (let i = 0; i < 2; i++) {
      const xc = (X[i] + X[i + 1]) / 2, y = Y[i + 1];
      for (const sd of [-1, 1]) plates.push(box(0.98, 0.024, Dz - 0.12, pm, xc, y + sd * (gL / 2 + mw / 2 + 0.012), 0));
      slabs.push(box(0.98, gL - mw, Dz + 0.01, sm, xc, y, 0));
      for (let r = 0; r < 8; r++) for (let c = 0; c < 5; c++) spots.push([xc - 0.36 + c * 0.18 + (r % 2 ? 0.045 : -0.045), y, 0.63 - r * 0.18, i]);
    }
    const conn = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.066, 0.066, gL + 2 * mw + 0.1, 6), cm, spots.length);
    spots.forEach((s, k) => conn.setMatrixAt(k, M.makeTranslation(s[0], s[1], s[2])));
    P.add(fuse(plates, pm), fuse(slabs, sm), conn);
    // iyonlar: sol hücreden (altta) sağ hücreye (üstte) konneksonların içinden geçer
    const rnd = rng(7), dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 10, 8), basic(0xffe45a), 22);
    for (let k = 0; k < dots.count; k++) { const s = spots.filter(q => q[3] === k % 2 && q[2] > -0.2)[Math.floor(rnd() * 25)]; ions.push([s[0], s[1], s[2], rnd(), 0.22 + rnd() * 0.1, rnd() * TAU]); }
    dots.frustumCulled = false; P.add(dots); ionMesh = dots;
    g.add(tag(P, 'nexus'));
    items.nexus = { at: V((X[1] + X[2]) / 2 + 0.2, Y[2], zf + 0.005) }; }
  items.trans = { at: V(X[2] + gT / 2, -1.95, zf) };
  items.long = { at: V(X[1] - 0.25, Y[1] + gL / 2, zf) };
  column(items, Object.keys(items), 4.85, -3, 3, zf);
  reserve(g, -XE, 6.9, -YE, YE);
  // canlandırma: her iyon kendi konneksonunun içinden aşağıdan yukarı geçer, uçlarda küçülerek kaybolur (yeni nesne yaratılmaz)
  const tick = t => {
    for (let k = 0; k < ions.length; k++) {
      const q = ions[k], u = (t * q[4] + q[3]) % 1, s = Math.min(1, u * 7, (1 - u) * 7);
      M.makeScale(s, s, s).setPosition(q[0] + Math.sin(u * 9 + q[5]) * 0.05 * Math.abs(u - 0.5), q[1] + (u - 0.5) * 1.5, q[2]);
      ionMesh.setMatrixAt(k, M);
    }
    ionMesh.instanceMatrix.needsUpdate = true;
  };
  tick(0);
  return { group: g, items, dir: V(0.42, 0.34, 1), tick };
}

// 4. basamak: kardiyomiyositin içi. Hücre ekseni x; sarkolemma önde yarı saydam kabuk (thru), üstte ve altta ince plak.
// Dört miyofibril (ortadaki ikisi çekirdeğin çevresinden dolanır), aralarında mitokondri sıraları. Sağ yarıda Z çizgisi
// hizasında T-tübülleri, miyofibrili saran SR ağı ve T-tübülüne tek yandan yaslanan sisterna (Diade); çekirdeğin bir
// kutbunda Lipofuszin, öbür kutbunda ANP granülleri (yalnız atriyum miyositi); sarkoplazmada glikojen ve yağ damlacıkları.
function cell() {
  const g = new THREE.Group(), items = {};
  const XE = 4.5, YE = 2.7, ZE = 0.95, Ls = 1.5, rf = 0.36, yo = 2.05, yi = 0.7, zt = rf + 0.13;
  const TT = [0, Ls, 2 * Ls], STUB = [-2 * Ls, -Ls], rnd = rng(11);
  // sarkolemma ve sarkoplazma zemini (bağlam)
  { const mm = std(0xe5b04a, { emissive: 0.2 });
    g.add(thru(box(2 * XE + 0.2, 2 * YE, 2 * ZE, std(0xf0c040, { opacity: 0.1, emissive: 0.3 }))));
    g.add(thru(box(2 * XE + 0.2, 2 * YE, 0.06, std(0xf8ddd6, { emissive: 0.3 }), 0, 0, -ZE - 0.03)));
    g.add(thru(fuse([box(2 * XE + 0.2, 0.07, 2 * ZE + 0.06, mm, 0, YE + 0.035, -0.03), box(2 * XE + 0.2, 0.07, 2 * ZE + 0.06, mm, 0, -YE - 0.035, -0.03)], mm))); }
  // miyofibriller: Z çizgisi, I bandı, A bandı, H bölgesi, M çizgisi (6 sarkomer; Z çizgileri x = -4,5 + 1,5 k)
  { const P = new THREE.Group(), fm = banded(SARC), zm = std(0x43192b), fibs = [], caps = [];
    for (const sy of [1, -1]) {
      fibs.push(fibril(V(-XE, sy * yo, 0), V(XE, sy * yo, 0), rf, fm, 6, 0));
      fibs.push(fibrilTube([[-XE, 1.0], [-3.6, 1.16], [-2.6, 1.2], [-1.6, 1.12], [-0.7, 0.86], [0, yi], [Ls, yi], [2 * Ls, yi], [XE, yi]].map(p => V(p[0], sy * p[1], 0)), rf, fm, 6, 0, 96));
      caps.push(rod(V(-XE - 0.005, sy, 0), V(-XE + 0.01, sy, 0), rf, zm, 16), rod(V(XE - 0.01, sy * yi, 0), V(XE + 0.005, sy * yi, 0), rf, zm, 16));
    }
    // bir sarkomerin sınırları: Z çizgisinden Z çizgisine
    const bm = std(0xfff6e6, { emissive: 0.4 }), yb = -yo - rf - 0.12, br = [rod(V(-2 * Ls, yb, 0.2), V(-Ls, yb, 0.2), 0.022, bm, 6)];
    for (const x of [-2 * Ls, -Ls]) br.push(rod(V(x, yb - 0.07, 0.2), V(x, yb + 0.1, 0.2), 0.022, bm, 6));
    P.add(fuse(fibs, fm), fuse(caps, zm), fuse(br, bm)); g.add(tag(P, 'sarcomere'));
    items.sarcomere = { at: V(-1.5 * Ls, -yo, rf) }; }
  // çekirdek (bağlam): hücrenin ortasında, miyofibriller çevresinden dolanır
  g.add(sphere(0.5, std(0x5a3b96, { emissive: 0.2 }), -2.6, 0, 0, 2.3, 1.24, 1.1));
  // mitokondriler: miyofibrillerin arasında sıra sıra, her sarkomerin yanında bir tane (kristalar enine çizgiler)
  { const mm = banded([[1, '#86b853'], [0.45, '#4d7d2b']], 8, 0.2), ms = [];
    for (const [y, xs] of [[1.375, [0.5, 1.5, 2.5]], [0, [0.5, 1.5]], [-1.375, [0.5, 1.5, 2.5]]]) for (const k of xs) ms.push(pill(V(k * Ls - 0.52, y, 0), V(k * Ls + 0.52, y, 0), 0.25, mm));
    g.add(tag(fuse(ms, mm), 'mito'));
    items.mito = { at: V(2.5 * Ls, -1.375, 0.25) }; }
  // T-tübülleri: sarkolemmanın Z çizgisi hizasında içeri giren geniş boruları (sol yarıda yalnız ağızları ve kesik başlangıçları)
  { const P = new THREE.Group(), tm = std(0xf0bf3f, { emissive: 0.25 }), hm = std(0x6b4a12), ts = [], hs = [];
    const mouth = (x, sy) => {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.045, 8, 20), tm); r.rotation.x = Math.PI / 2; r.position.set(x, sy * (YE + 0.07), zt); ts.push(r);
      hs.push(rod(V(x, sy * (YE + 0.06), zt), V(x, sy * (YE + 0.075), zt), 0.11, hm, 14));
    };
    for (const x of TT) { ts.push(rod(V(x, YE, zt), V(x, -YE, zt), 0.11, tm, 12)); mouth(x, 1); mouth(x, -1); }
    for (const x of STUB) for (const sy of [1, -1]) { ts.push(rod(V(x, sy * YE, zt), V(x, sy * (yo + rf + 0.06), zt), 0.11, tm, 12)); mouth(x, sy); }
    P.add(fuse(ts, tm), fuse(hs, hm)); g.add(tag(P, 'ttub'));
    items.ttub = { at: V(2 * Ls, yo + rf + 0.14, zt + 0.11) }; }
  // sarkoplazmik retikulum: miyofibrili saran ince tüp ağı; T-tübülüne yaslanan uç sisternası tek yandadır (Diade)
  { const sm = std(0x66bfe8, { emissive: 0.25 }), dm = std(0x1f5aa8, { emissive: 0.3 }), R = rf + 0.045, sr = [], dy = [];
    const TH = [-66, -33, 0, 33, 66].map(a => a * Math.PI / 180), on = (x, yc, th, r = R) => V(x, yc + r * Math.sin(th), r * Math.cos(th));
    for (const yc of [yo, yi, -yi]) for (const xa of TT) {
      const x0 = xa + 0.3, x1 = xa + Ls - 0.2, L = x1 - x0;
      for (const th of TH) sr.push(rod(on(x0 - 0.06, yc, th), on(x1, yc, th), 0.032, sm, 5));
      for (let m = 0; m < 4; m++) for (let j = m % 2; j < 4; j += 2) sr.push(rod(on(x0 + L * (0.2 + m * 0.2), yc, TH[j]), on(x0 + L * (0.2 + m * 0.2), yc, TH[j + 1]), 0.032, sm, 5));
      const arc = (x, r, a) => Array.from({ length: 9 }, (_, i) => on(x, yc, -a + i * a / 4, r));
      sr.push(wire(arc(x1, R, 1.25), 0.032, sm, 12));
      const c = arc(xa + 0.215, R + 0.02, 1.12);
      dy.push(wire(c, 0.085, dm, 12, 8), sphere(0.085, dm, c[0].x, c[0].y, c[0].z), sphere(0.085, dm, c[8].x, c[8].y, c[8].z));
    }
    g.add(tag(fuse(sr, sm), 'sr'), tag(fuse(dy, dm), 'dyad'));
    items.sr = { at: on(2 * Ls + 0.9, yi, 0, R + 0.03) };
    items.dyad = { at: V(2 * Ls + 0.215, -yi, R + 0.1) }; }
  // glikojen tanecikleri (çok sayıda küçük nokta) ve yağ damlacıkları
  { const P = new THREE.Group(), gm = std(0x9c2a78, { emissive: 0.3 }), lm = std(0xfff0a8, { emissive: 0.35 }), pts = [], big = [], drops = [];
    const fill = (n, x0, x1, y0, y1, z0, z1) => { for (let i = 0; i < n; i++) pts.push([x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0), z0 + rnd() * (z1 - z0)]); };
    fill(30, -4.4, 4.4, 2.47, 2.62, -0.5, 0.6); fill(30, -4.4, 4.4, -2.62, -2.47, -0.5, 0.6);
    fill(14, -1.45, -0.2, -0.35, 0.35, -0.3, 0.1); fill(8, -4.4, -3.85, -0.55, 0.55, -0.3, 0);
    for (const y of [1.1, -1.65]) for (const x of [0, Ls, 2 * Ls, 4.3]) fill(5, x - 0.2, x + 0.2, y, y + 0.55, -0.2, 0.25);
    fill(16, 3.2, 4.4, -0.3, 0.3, -0.2, 0.2); fill(6, -1.0, -0.15, 1.3, 1.6, -0.2, 0.2); fill(6, -1.0, -0.15, -1.6, -1.3, -0.2, 0.2);
    const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 8, 6), gm, pts.length), M = new THREE.Matrix4();
    pts.forEach((p, i) => dots.setMatrixAt(i, M.makeTranslation(p[0], p[1], p[2])));
    big.push(sphere(0.06, gm, 3.75, -0.01, 0.24));
    for (let i = 0; i < 9; i++) big.push(sphere(0.05, gm, 3.62 + (i % 3) * 0.13 + rnd() * 0.05, -0.13 + Math.floor(i / 3) * 0.12 + rnd() * 0.04, 0.24));
    for (const [x, y, r] of [[3.32, 0.1, 0.13], [4.2, -0.08, 0.12], [-0.5, 1.45, 0.12], [-0.5, -1.45, 0.12]]) drops.push(sphere(r, lm, x, y, 0.12));
    P.add(dots, fuse(big, gm), fuse(drops, lm)); g.add(tag(P, 'glyco'));
    items.glyco = { at: V(3.75, -0.01, 0.3) }; }
  // Lipofuszin: çekirdek kutbunda sarı-kahverengi, düzensiz tanecikler (yaş pigmenti)
  { const lm = std(0xa5701c, { emissive: 0.32 }), ls = [];
    for (const [x, y, z, r] of [[-1.3, 0.14, 0.1, 0.13], [-1.28, -0.16, 0.05, 0.11], [-1.05, 0.02, 0.18, 0.14], [-0.95, -0.22, 0, 0.09], [-0.85, 0.2, 0.05, 0.1], [-0.7, -0.04, 0.12, 0.12], [-0.52, 0.08, 0.05, 0.08], [-0.4, -0.08, 0.1, 0.06]])
      ls.push(sphere(r, lm, x, y, z, 0.8 + rnd() * 0.5, 0.8 + rnd() * 0.5, 0.8 + rnd() * 0.4));
    g.add(tag(fuse(ls, lm), 'lipofuscin'));
    items.lipofuscin = { at: V(-1.05, 0.02, 0.33) }; }
  // ANP granülleri: çekirdeğin öbür kutbunda küçük, koyu, zarla çevrili tanecikler (yalnız atriyum miyositinde)
  { const am = std(0x243a6b, { emissive: 0.35 }), as = [];
    for (let i = 0; i < 13; i++) as.push(sphere(0.075, am, -4.35 + rnd() * 0.5, -0.5 + rnd() * 1.0, 0.05 + rnd() * 0.25));
    as.push(sphere(0.075, am, -4.1, 0.2, 0.3));
    g.add(tag(fuse(as, am), 'anp'));
    items.anp = { at: V(-4.1, 0.2, 0.375) }; }
  column(items, ['ttub', 'sr', 'mito', 'dyad', 'glyco'], 5.25, -3.1, 3.1, ZE);
  for (const [k, y] of [['anp', 1.1], ['lipofuscin', -1.4], ['sarcomere', -2.65]]) { items[k].lp = V(-5.25, y, ZE); items[k].align = 'end'; }
  reserve(g, -7.1, 7.3, -3.1, 3.1);
  return { group: g, items, dir: V(0.18, 0.2, 1) };
}

// 5. basamak: uyarıyı oluşturan ve ileten doku, çalışma miyokardıyla karşılaştırma. Dört örnek 2 x 2 dizilir (lifler x
// ekseni boyunca): üst sol çalışma miyositi, üst sağ Purkinje lifi, alt sol sinüs düğümü hücreleri, alt sağ His demeti.
function conduct() {
  const g = new THREE.Group(), items = {};
  const xL = -2.45, xR = 2.45, yT = 1.55, yB = -1.7, HL = 2.1, Ls = 0.7;   // sütun ve satır ortaları, örneğin yarı boyu, sarkomer boyu
  const nm = std(COL.nucleus, { emissive: 0.25 }), fm = banded(SARC);
  // çalışma miyositi: kırmızı, miyofibril dolu, ortada tek çekirdek; komşu hücreye Glanzstreifen ile bağlı
  { const P = new THREE.Group(), r = 0.6, xa = xL - HL, xd = xL + 0.8, xb = xL + HL, fibs = [], dm = std(0x561430, { emissive: 0.2 });
    const run = (x0, x1, y, z) => fibs.push(fibril(V(x0, y, z), V(x1, y, z), 0.15, fm, (x1 - x0) / Ls, 0));
    for (let k = 0; k < 6; k++) {   // öndeki iki miyofibril çekirdeğin önünde kesilir (pencere): çekirdek ortada görünür
      const a = (k + 0.5) * TAU / 6, y = yT + 0.38 * Math.sin(a), z = 0.38 * Math.cos(a);
      if (z > 0.2) { run(xa + 0.03, xL - 1.25, y, z); run(xL - 0.05, xd - 0.14, y, z); } else run(xa + 0.03, xd - 0.14, y, z);
      run(xd + 0.14, xb - 0.03, y, z);
    }
    run(xa + 0.03, xL - 1.25, yT, 0); run(xL - 0.05, xd - 0.14, yT, 0); run(xd + 0.14, xb - 0.03, yT, 0);
    P.add(fuse(fibs, fm), sphere(0.2, nm, xL - 0.65, yT, 0, 2.3, 0.9, 0.9));
    // Glanzstreifen: basamaklı (üst yarısı solda, alt yarısı sağda)
    const half = (x, up) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.012, r + 0.012, 0.07, 20, 1, false, up ? Math.PI : 0, Math.PI), dm); m.rotation.z = -Math.PI / 2; m.position.set(x, yT, 0); return m; };
    P.add(fuse([half(xd - 0.1, true), half(xd + 0.1, false), box(0.27, 0.06, 2 * r, dm, xd, yT, 0)], dm));
    P.add(rod(V(xa, yT, 0), V(xb, yT, 0), r - 0.01, std(0xe08a80, { side: THREE.BackSide, emissive: 0.2 }), 28), rod(V(xa, yT, 0), V(xb, yT, 0), r, std(0xc9524b, { opacity: 0.3, emissive: 0.2 }), 28));
    g.add(tag(P, 'worker'));
    items.worker = { at: V(xL, yT + r * 0.8, r * 0.6), lp: V(xL, 3.1, r * 0.6) }; }
  // Purkinje lifi: çok daha kalın, soluk; ortası glikojenle dolu, bir iki çekirdek ortada, az sayıda miyofibril kenarda
  { const P = new THREE.Group(), r = 1.05, xa = xR - HL, xb = xR + HL, rnd = rng(5), fibs = [], pts = [];
    for (const deg of [50, 95, 140, 215, 265, 315]) { const a = deg * Math.PI / 180, y = yT + 0.9 * Math.sin(a), z = 0.9 * Math.cos(a); fibs.push(fibril(V(xa + 0.03, y, z), V(xb - 0.03, y, z), 0.085, fm, (2 * HL - 0.06) / Ls, 0)); }
    P.add(fuse(fibs, fm), fuse([sphere(0.25, nm, xR - 0.38, yT, 0.1), sphere(0.25, nm, xR + 0.38, yT, 0.1)], nm));
    while (pts.length < 130) { const x = xa + 0.2 + rnd() * (2 * HL - 0.4), a = rnd() * TAU, q = Math.sqrt(rnd()) * 0.66, y = q * Math.sin(a), z = q * Math.cos(a); if (Math.hypot(Math.abs(x - xR) - 0.38, y, z - 0.1) > 0.33) pts.push([x, yT + y, z]); }
    const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 8, 6), std(0xc55aa6, { emissive: 0.3 }), pts.length), M = new THREE.Matrix4();
    pts.forEach((p, i) => dots.setMatrixAt(i, M.makeTranslation(p[0], p[1], p[2])));
    P.add(dots, rod(V(xa, yT, 0), V(xb, yT, 0), r - 0.01, std(0xfbf1dc, { side: THREE.BackSide, emissive: 0.25 }), 32), rod(V(xa, yT, 0), V(xb, yT, 0), r, std(0xf3dcb8, { opacity: 0.3, emissive: 0.25 }), 32));
    g.add(tag(P, 'purkinje'));
    items.purkinje = { at: V(xR, yT + r * 0.8, r * 0.6), lp: V(xR, 3.1, r * 0.6) }; }
  // sinüs düğümü hücreleri: küçük, iğ biçimli, soluk (miyofibril az); bol bağ dokusunun içinde ağ gibi örülü
  { const P = new THREE.Group(), W = 2 * HL, Hh = 2.3, zs = 0, cm = std(0xf0aaa6, { emissive: 0.22 }), km = std(0xfbf3f0, { emissive: 0.3 }), cells = [], nucs = [], fibs = [];
    P.add(box(W, Hh, 0.7, std(0xe9d3d2, { emissive: 0.22 }), xL, yB, zs - 0.35));
    for (const [x, y, a] of [[-1.55, 0.72, 0.25], [-0.5, 0.8, -0.2], [0.75, 0.66, 0.35], [1.5, 0.2, -0.5], [-1.2, -0.05, -0.35], [-0.05, 0.12, 0.15], [0.5, -0.5, -0.25], [-0.85, -0.75, 0.3], [1.45, -0.78, 0.2], [-1.75, -0.62, -0.1]]) {
      const c = sphere(0.17, cm, xL + x, yB + y, zs + 0.04, 3.2, 0.9, 0.75); c.rotation.z = a; cells.push(c);
      const n = sphere(0.1, nm, xL + x, yB + y, zs + 0.12, 1.5, 0.95, 0.8); n.rotation.z = a; nucs.push(n);
    }
    for (let i = 0; i < 9; i++) {
      const y0 = yB - Hh / 2 + 0.14 + i * (Hh - 0.28) / 8, pts = [];
      for (let k = 0; k <= 12; k++) pts.push(V(xL - HL + 0.05 + k * (W - 0.1) / 12, y0 + Math.sin(k * 1.1 + i * 1.7) * 0.08, zs + 0.015));
      fibs.push(wire(pts, 0.022, km, 36));
    }
    P.add(fuse(fibs, km), fuse(cells, cm), fuse(nucs, nm));
    g.add(tag(P, 'sa'));
    items.sa = { at: V(xL - 0.05, yB + 0.12 + 0.14, zs + 0.2), lp: V(xL, -0.12, 0.2) }; }
  // His demeti: soluk hücrelerden oluşan demet, gri kollajen kılıfın içinde fibröz dokudan (Trigonum fibrosum) geçer ve iki dala ayrılır
  { const P = new THREE.Group(), xa = xR - HL, xs = xR + 0.95, xb = xR + HL, hm = std(0xf7e2bd, { emissive: 0.25 }), sm = std(0xa9b2bc, { opacity: 0.3, emissive: 0.2 }), bm = std(0xbcc4cc, { side: THREE.BackSide, emissive: 0.2 }), cells = [], nucs = [], sheath = [];
    const br = sy => [V(xs - 0.25, yB + sy * 0.12, 0), V(xs + 0.3, yB + sy * 0.36, 0), V(xb, yB + sy * 0.66, 0)];
    for (let k = 0; k < 6; k++) {
      const a = (k + 0.5) * TAU / 6, sy = Math.sin(a) > 0 ? 1 : -1, y = 0.36 * Math.sin(a), z = 0.36 * Math.cos(a), b = br(sy), a2 = (k % 3) * TAU / 3 + 0.5;
      const oy = 0.19 * Math.sin(a2), oz = 0.19 * Math.cos(a2);
      cells.push(wire([V(xa, yB + y, z), V(xR, yB + y, z), V(xs - 0.3, yB + y, z), V(b[1].x, b[1].y + oy, oz), V(b[2].x, b[2].y + oy, oz)], 0.16, hm, 30, 8));
      nucs.push(sphere(0.07, nm, xa + 0.5 + k * 0.52, yB + y, z + (z > 0 ? 0.13 : -0.13), 1.6, 0.9, 0.8));
    }
    cells.push(rod(V(xa, yB, 0), V(xs - 0.2, yB, 0), 0.16, hm, 10));
    P.add(fuse(cells, hm), fuse(nucs, nm));
    // fibröz doku: gri-mavi blok, içinden demet geçer
    const fb = std(COL.fibrous, { opacity: 0.5, emissive: 0.2 }), lm = std(0xf4f6f8, { emissive: 0.3 }), lines = [];
    for (let i = 0; i < 7; i++) {
      const x0 = xR - 0.72 + i * 0.24, pts = [];
      for (let k = 0; k <= 10; k++) pts.push(V(x0 + Math.sin(k * 1.2 + i) * 0.05, yB - 1.1 + k * 0.22, 0.762));
      lines.push(wire(pts, 0.02, lm, 24));
    }
    P.add(fuse(lines, lm));
    sheath.push(rod(V(xa, yB, 0), V(xs - 0.1, yB, 0), 0.62, sm, 24));
    for (const sy of [1, -1]) sheath.push(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(br(sy), false, 'centripetal'), 16, 0.42, 14, false), sm));
    const inner = [rod(V(xa, yB, 0), V(xs - 0.1, yB, 0), 0.61, bm, 24)];   // kılıfın arka yarısı opak: demet açık renk hücreleriyle gri bir borunun içinde görünür
    for (const sy of [1, -1]) inner.push(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(br(sy), false, 'centripetal'), 16, 0.41, 14, false), bm));
    P.add(fuse(inner, bm), box(1.68, 2.28, 1.48, std(0xdde1e5, { side: THREE.BackSide, emissive: 0.2 }), xR - 0.05, yB, 0), fuse(sheath, sm), box(1.7, 2.3, 1.5, fb, xR - 0.05, yB, 0));
    g.add(tag(P, 'his'));
    items.his = { at: V(xR - 0.05, yB + 1.15, 0.3), lp: V(xR, -0.12, 0.2) }; }
  reserve(g, -4.6, 4.6, -2.9, 3.45);
  return { group: g, items, dir: V(0.24, 0.24, 1) };
}

// 6. basamak: kalp kapağı ve kalp iskeleti (bir yelken kapağın kökünden geçen kesit). Solda duvar: üstte kulakçık, altta
// karıncık miyokardı, aralarında fibröz plak (Trigonum fibrosum, içinden His demeti geçer; Anulus fibrosus, kapak buna
// tutunur). Sağda boşluğa uzanan yaprak: kulakçık (akım) yüzünde elastik tabaka, ortada Lamina spongiosa, karıncık yüzünde
// Lamina fibrosa (Anulus'un ve Chordae tendineae'nin devamı); hepsini Endokard örter. Damarlar yalnız kökte bulunur.
function valve() {
  const g = new THREE.Group(), items = {};
  const D = 1.4, zf = D / 2, zs = zf + 0.014, XW = -4.6, YE = 3.2;
  const nm = std(COL.nucleus, { emissive: 0.25 });
  const line = (pts, r, mat, amp = 0, k = 1.3, seg = 40) => wire(pts.map((p, i) => V(p[0], p[1] + (amp ? Math.sin(i * k) * amp : 0), zs)), r, mat, seg);
  // yaprağın orta çizgisi (kökten serbest kenara), her noktada kulakçık yönündeki normal ve kalınlık
  const mid = new THREE.CatmullRomCurve3([[-1.6, 0], [-0.5, 0], [0.7, -0.15], [1.9, -0.5], [3.0, -1.05], [3.8, -1.7]].map(p => V(p[0], p[1], 0)), false, 'centripetal');
  const N = 28, C = [], Nr = [], Th = [];
  for (let i = 0; i <= N; i++) { const u = i / N, t = mid.getTangentAt(u); C.push(mid.getPointAt(u)); Nr.push([-t.y, t.x]); Th.push(0.62 + 0.9 * Math.pow(1 - u, 1.2)); }
  const off = (i, f) => [C[i].x + Nr[i][0] * Th[i] * f, C[i].y + Nr[i][1] * Th[i] * f];   // f: -0,5 karıncık yüzü .. +0,5 kulakçık yüzü
  const along = f => C.map((_, i) => off(i, f));
  const at = (u, f, z = zs) => { const p = off(Math.round(u * N), f); return V(p[0], p[1], z); };
  // miyokard: üstte kulakçık, altta karıncık; fibröz plak ikisini birbirinden ayırır (elektriksel yalıtım)
  { const P = new THREE.Group(), mm = std(COL.myo), fm = std(COL.myoLight, { emissive: 0.1 }), ym = std(0xffd84a, { emissive: 0.5 }), tex = [], sig = [];
    P.add(slab([[XW, YE], [XW, 1], [-3, 1], [-3, 0.8], [-2.5, 0.8], [-2.5, YE]], D, mm), slab([[XW, -YE], [-1.7, -YE], [-1.7, -0.8], [-3, -0.8], [-3, -1], [XW, -1]], D, mm));
    for (let r = 0; r < 7; r++) tex.push(line(Array.from({ length: 9 }, (_, i) => [XW + 0.15 + i * 0.22, 1.32 + r * 0.27]), 0.035, fm, 0.03, 1.1 + r, 16));
    for (let r = 0; r < 7; r++) for (let i = 0; i < 10; i++) { const x = XW + 0.25 + i * 0.27 + (r % 2 ? 0.13 : 0), y = -1.3 - r * 0.27; if (Math.hypot(x + 4, y + 1.4) > 0.45) tex.push(rod(V(x, y, zf - 0.2), V(x, y, zs), 0.07, fm, 8)); }
    // uyarı fibröz plakta durur (T işareti); yalnız His demetinden geçer (ok)
    sig.push(rod(V(-2.75, 2.15, zs + 0.03), V(-2.75, 0.98, zs + 0.03), 0.035, ym, 8), rod(V(-2.97, 0.95, zs + 0.03), V(-2.53, 0.95, zs + 0.03), 0.05, ym, 8));
    sig.push(rod(V(-3.68, 1.2, zs + 0.03), V(-3.68, -1.2, zs + 0.03), 0.035, ym, 8));
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 12), ym); head.rotation.z = Math.PI; head.position.set(-3.68, -1.3, zs + 0.03); sig.push(head);
    P.add(fuse(tex, fm), fuse(sig, ym)); g.add(tag(P, 'isolation'));
    items.isolation = { at: V(-2.9, 0.95, zs + 0.08) }; }
  // Trigonum fibrosum: fibröz plağın kalın parçası; içinden His demeti kulakçıktan (AV düğümü) karıncığa geçer
  { const P = new THREE.Group(), tm = std(0xb7c1d0), lm = std(0xe9eef4, { emissive: 0.25 }), hm = std(COL.purkinje, { emissive: 0.3 }), cm = std(0xf2f5fa, { emissive: 0.3 }), ls = [], cs = [], ns = [];
    P.add(slab([[XW, -1], [-3, -1], [-3, 1], [XW, 1]], D, tm));
    for (let r = 0; r < 4; r++) ls.push(line(Array.from({ length: 8 }, (_, i) => [XW + 0.08 + i * 0.2, -0.72 + r * 0.48]), 0.022, lm, 0.05, 1.2 + r, 16));
    for (const [x, y] of [[-4.42, 0.5], [-4.3, -0.02], [-4.45, -0.5], [-3.3, 0.62], [-3.22, 0.05], [-3.3, -0.55]]) { cs.push(sphere(0.085, cm, x, y, zs, 1, 1, 0.3)); ns.push(sphere(0.04, nm, x, y, zs + 0.02, 1, 1, 0.5)); }
    const his = [sphere(0.24, hm, -4, 1.5, zf, 1.25, 1, 0.55), rod(V(-4, 1.4, zf), V(-4, -1.3, zf), 0.13, hm, 12)];
    for (const dx of [-0.26, 0.26]) his.push(rod(V(-4, -1.26, zf), V(-4 + dx, -1.62, zf), 0.1, hm, 10));
    P.add(fuse(ls, lm), fuse(cs, cm), fuse(ns, nm), fuse(his, hm)); g.add(tag(P, 'trigonum'));
    items.trigonum = { at: V(-4.42, 0.22, zs) }; }
  // Anulus fibrosus: sıkı kollajen halka; yaprağın Lamina fibrosa'sı buradan çıkar
  { const P = new THREE.Group(), lm = std(0xf3e1e8, { emissive: 0.25 }), ls = [];
    P.add(slab([[-3, -0.8], [-1.7, -0.8], off(0, -0.5), off(0, 0.5), [-2.05, 0.79], [-2.5, 0.8], [-3, 0.8]], D, std(0xcfa6b6)));
    for (const pts of [[[-1.62, -0.2], [-2.1, -0.05], [-2.6, 0.25], [-2.95, 0.55]], [[-1.62, -0.4], [-2.2, -0.35], [-2.95, -0.15]], [[-1.62, -0.6], [-2.2, -0.62], [-2.95, -0.6]], [[-1.7, 0.5], [-2.2, 0.56], [-2.92, 0.36]], [[-1.62, 0.1], [-2.1, 0.22], [-2.5, 0.52]]])
      ls.push(wire(new THREE.CatmullRomCurve3(pts.map(p => V(p[0], p[1], zs))).getPoints(14).map((p, i) => p.setY(p.y + Math.sin(i * 1.6) * 0.025)), 0.024, lm, 20));
    P.add(fuse(ls, lm)); g.add(tag(P, 'anulus'));
    items.anulus = { at: V(-2.45, -0.45, zs) }; }
  // Lamina fibrosa (karıncık yüzü): sıkı, koşut kollajen demetleri; Chordae tendineae'ye devam eder
  { const P = new THREE.Group(), fm = std(0xe29a94), lm = std(0xf9ddd6, { emissive: 0.25 }), ls = [], ch = [];
    P.add(ribbon(along(-0.5), along(-0.08), D, fm));
    for (const f of [-0.42, -0.34, -0.26, -0.18]) ls.push(line(along(f), 0.02, lm, 0, 1, 50));
    for (const [u, x, z] of [[0.72, 2.3, 0.3], [0.86, 2.9, -0.3], [0.97, 3.5, 0.1]]) { const p = at(u, -0.45, z); ch.push(rod(p, V(x, -YE, z), 0.05, fm, 8)); }
    P.add(fuse(ls, lm), fuse(ch, fm)); g.add(tag(P, 'fibrosa'));
    items.fibrosa = { at: at(0.62, -0.3) }; }
  // Lamina spongiosa (orta): gevşek bağ dokusu, az lif, bol temel madde; yastık görevi görür
  { const P = new THREE.Group(), lm = std(0x8e9fc9, { emissive: 0.2 }), ls = [], ns = [], rnd = rng(3);
    P.add(ribbon(along(-0.08), along(0.28), D, std(0xcbd8f0)));
    for (let i = 2; i < N - 1; i += 2) {
      const f = 0.0 + rnd() * 0.2, p = off(i, f), q = off(i + 1, f + (rnd() - 0.5) * 0.14);
      ls.push(rod(V(p[0], p[1], zs), V(q[0], q[1], zs), 0.016, lm, 5));
      if (i % 4 === 0) { const c = off(i, 0.02 + rnd() * 0.18); ns.push(sphere(0.045, nm, c[0], c[1], zs, 1.4, 0.8, 0.5)); }
    }
    P.add(fuse(ls, lm), fuse(ns, nm)); g.add(tag(P, 'spongiosa'));
    items.spongiosa = { at: at(0.57, 0.1) }; }
  // elastik tabaka (kulakçık yüzü; cep kapaklarda karıncık yüzü: Lamina ventricularis): dalgalı elastik lifler
  { const P = new THREE.Group(), em = std(0x55305c, { emissive: 0.25 }), ls = [];
    P.add(ribbon(along(0.28), along(0.5), D, std(0xecd591)));
    for (const f of [0.33, 0.39, 0.45]) ls.push(wire(C.map((_, i) => { const p = off(i, f + Math.sin(i * 2.1 + f * 40) * 0.022); return V(p[0], p[1], zs); }), 0.02, em, 70));
    P.add(fuse(ls, em)); g.add(tag(P, 'ventricularis'));
    items.ventricularis = { at: at(0.44, 0.39) }; }
  // Endokard örtüsü: duvarın boşluğa bakan yüzünden yaprağın iki yüzüne kesintisiz geçer (tek katlı yassı Endothel)
  { const P = new THREE.Group(), w = 0.1, top = along(0.5), bot = along(-0.5).reverse(), T = mid.getTangentAt(1), tip = [], end = [], ns = [];
    for (let k = 1; k < 6; k++) {   // serbest kenar: yuvarlak uç (tip) ve katmanların düz bittiği çizgideki eşlenik noktalar (end)
      const a = k * Math.PI / 6, r = Th[N] / 2, e0 = top[N], e1 = bot[0];
      tip.push([C[N].x + r * (Nr[N][0] * Math.cos(a) + T.x * Math.sin(a)), C[N].y + r * (Nr[N][1] * Math.cos(a) + T.y * Math.sin(a))]);
      end.push([e0[0] + (e1[0] - e0[0]) * k / 6, e0[1] + (e1[1] - e0[1]) * k / 6]);
    }
    const head = [[-2.5, YE], [-2.5, 0.8], [-2.05, 0.79]], tail = [[-1.7, -0.8], [-1.7, -YE]];
    const outer = offsetPath([...head, ...top, ...tip, ...bot, ...tail], w);
    P.add(ribbon([...head, ...top, ...end, ...bot, ...tail], outer, D, std(0xf6d6d4, { emissive: 0.2 })));
    for (let i = 1; i < outer.length - 1; i += 3) { const a = outer[i - 1], b = outer[i + 1], n = sphere(0.05, nm, outer[i][0], outer[i][1], zs, 1.9, 0.5, 0.5); n.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]); ns.push(n); }
    P.add(fuse(ns, nm)); g.add(tag(P, 'cover'));
    const c = off(10, 0.5); items.cover = { at: V(c[0] + Nr[10][0] * w * 0.6, c[1] + Nr[10][1] * w * 0.6, zs) }; }
  // damarlar yalnız kökte: kılcal ilmekler Anulus'tan yaprağın başına kadar girer, sonrası damarsızdır (beslenme difüzyonla)
  { const P = new THREE.Group(), am = std(COL.artery, { emissive: 0.3 }), vm = std(COL.vein, { emissive: 0.3 }), dm = std(0xffffff, { emissive: 0.4 }), as = [], vs = [], ds = [];
    const path = (pts, mat, out) => out.push(wire(pts.map(p => V(p[0], p[1], zs + 0.03)), 0.038, mat, 30, 6));
    path([[-2.5, -1.75], [-2.38, -1.05], [-2.05, -0.5], [-1.5, -0.25], [-1.05, 0], [-0.85, 0.2]], am, as);
    path([[-0.85, 0.2], [-1.05, 0.38], [-1.5, 0.32], [-2.05, 0.26], [-2.6, -0.3], [-2.82, -1.05], [-2.9, -1.75]], vm, vs);
    path([[-2.2, -1.75], [-2.1, -1.1], [-1.9, -0.72], [-1.72, -0.6]], am, as); path([[-1.72, -0.6], [-1.6, -0.74], [-1.85, -1.1], [-1.95, -1.75]], vm, vs);
    for (let k = 0; k < 6; k++) { const i = 6, p = off(i, 0.46 - k * 0.185), q = off(i, 0.46 - k * 0.185 - 0.09); ds.push(rod(V(p[0], p[1], zs + 0.03), V(q[0], q[1], zs + 0.03), 0.022, dm, 6)); }
    P.add(fuse(as, am), fuse(vs, vm), fuse(ds, dm)); g.add(tag(P, 'avascular'));
    items.avascular = { at: V(-0.85, 0.2, zs + 0.07) }; }
  // etiketler: kulakçık yüzündekiler sağ üstten, karıncık yüzündeki (fibrosa) yaprağın ucunun altından dolanarak; duvardakiler soldan
  for (const [k, y] of [['avascular', 3.3], ['cover', 2.1], ['ventricularis', 0.9], ['spongiosa', -0.3], ['fibrosa', -3.3]]) { items[k].lp = V(5.2, y, zf); items[k].align = 'start'; }
  for (const [k, y] of [['isolation', 2.5], ['trigonum', 0.22], ['anulus', -2.9]]) { items[k].lp = V(-5.3, y, zf); items[k].align = 'end'; }
  reserve(g, -6.9, 7.6, -3.4, 3.4);
  return { group: g, items, dir: V(0.18, 0.16, 1) };
}

export const SCENES = { wall, tissue, disc, cell, conduct, valve };
