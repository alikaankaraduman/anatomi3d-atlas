// Şematik mikro sahnelerin ortak parçaları (Mikro görünümü: micro-view.js, kalp, beyin ve prostat sahneleri; kalp modunun
// "Kanallar" sekmesi): model parçalarını gizleyen malzeme, basit gövdeler, bantlı doku, sahne içi tıklama, yer tutucu sahne.
// Sahneler modelden değil koddan çizilir (şematik; ölçek gerçek değildir), birimleri cm'dir ve organın yerine konur. Bir
// sahnenin tıklanabilir parçası userData.mk = <öğe anahtarı> taşır (tag); userData.thru taşıyan saydam kabuklar tıklamada
// atlanır.
import * as THREE from 'three';

// model parçasını görünmez ve tıklanmaz yapan malzeme (mod izole görünümle yaşadığı için parçalar izolasyonda kalır)
export function hiddenMat() {
  const m = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
  m.visible = false; m.userData.noPick = true; m.userData.ghost = true;
  return m;
}
// opak ya da yarı saydam standart malzeme; saydam olan derinliğe yazmaz (iç parçalar görünür kalır)
export function std(color, { opacity = 1, emissive = 0.14, rough = 0.62, side = THREE.FrontSide, flat = false } = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, emissive: color, emissiveIntensity: emissive,
    transparent: opacity < 1, opacity, depthWrite: opacity >= 1, side, flatShading: flat });
}
export const basic = (color, opacity = 1) => new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 });

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export function box(w, h, d, mat, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); return m; }
export function sphere(r, mat, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); return m; }
// iki nokta arasında silindir (uçları kapalı)
export function rod(a, b, r, mat, seg = 14) {
  const d = b.clone().sub(a), len = d.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg, 1, false), mat);
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  return m;
}
// iki nokta arasında kapsül (yuvarlak uçlu hücre gövdesi); r yarıçap
export function capsule(a, b, r, mat) {
  const d = b.clone().sub(a), len = Math.max(0.001, d.length() - 2 * r);
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 14), mat);
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  return m;
}
// noktalardan geçen tüp
export function tube(pts, r, mat, seg = 40, closed = false) {
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed, 'centripetal'), seg, r, 8, closed), mat);
}
// öğe anahtarı: nesnenin (ve çocuklarının) tıklanınca vereceği anahtar
export function tag(obj, key) { obj.userData.mk = key; return obj; }
export function thru(obj) { obj.traverse(o => { o.userData.thru = true; }); return obj; }

// Bantlı doku (ör. miyofibrilin çizgilenmesi): bands = [[genişlik oranı, renk], ...] bir tekrar birimi; U ekseninde tekrarlar.
export function bandTexture(bands, repeat = 1) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 8;
  const g = c.getContext('2d'); const total = bands.reduce((a, b) => a + b[0], 0); let x = 0;
  for (const [w, col] of bands) { const px = w / total * c.width; g.fillStyle = col; g.fillRect(x, 0, px + 1, 8); x += px; }
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, 1);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

// Sahne içi tıklama: ekran noktasındaki ilk anahtarlı parça (thru olanlar ve görünmeyenler atlanır). Dönen: { key, object, point } | null
export function createPicker(stage) {
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const shown = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  return (group, x, y) => {
    if (!group?.visible) return null;
    const rect = stage.canvas.getBoundingClientRect();
    ndc.set(((x - rect.left) / rect.width) * 2 - 1, -((y - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(ndc, stage.camera);
    for (const h of ray.intersectObject(group, true)) {
      if (h.object.userData.thru || !shown(h.object)) continue;
      for (let o = h.object; o && o !== group.parent; o = o.parent) if (o.userData.mk) return { key: o.userData.mk, object: o, point: h.point };
    }
    return null;
  };
}
// bir anahtarın parıltı için Mesh'leri (InstancedMesh hariç: parıltı geçişi tek tek örnekleri çizemez)
export function meshesOf(group, key) {
  const out = [];
  group?.traverse(o => { if (o.userData.mk === key) o.traverse(m => { if (m.isMesh && !m.isInstancedMesh && !m.userData.thru && !m.userData.noGlow) out.push(m); }); });
  return [...new Set(out)];
}
// sahneyi boşalt (geometri ve malzemeleri bırak)
export function disposeGroup(g) {
  g.traverse(o => { o.geometry?.dispose?.(); const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []; for (const m of ms) { m.map?.dispose?.(); m.dispose?.(); } });
  g.removeFromParent();
}

// YER TUTUCU sahne (gerçek sahne yazılana kadar; micro-scenes-*.js): her öğe için üst üste dizili, renkli, tıklanabilir bir
// gövde (sırayla kutu ve elips) ve sağda bir etiket sütunu. Sahne sözleşmesine uyar ({ group, items, dir }), böylece panel,
// etiketler, tıklama, parıltı ve sınamalar gerçek sahneler gelmeden çalışır. keys: basamağın öğe anahtarları (veri sırasıyla).
const PLACEHOLDER_COLORS = [0xd9736b, 0x8e6bbf, 0xe9c95c, 0x5fa8d8, 0x7ccf9a, 0xe59a5a, 0xc98bb5, 0x9aa7b8, 0xb8d05a];
export function placeholder(keys, { colors = PLACEHOLDER_COLORS } = {}) {
  const g = new THREE.Group(), items = {};
  const n = keys.length, W = 4.2, D = 2.4, H = Math.min(8.6, Math.max(3, n * 1.1)), h = H / n;
  keys.forEach((key, i) => {
    const y = H / 2 - (i + 0.5) * h, mat = std(colors[i % colors.length]), round = i % 2 === 1;
    const part = round ? sphere(0.5, mat, 0, y, 0, W * 0.92, h * 0.84, D * 0.8) : box(W, h * 0.84, D, mat, 0, y, 0);
    g.add(tag(part, key));
    items[key] = { at: V(W / 2 * (round ? 0.9 : 1), y, D * 0.2), lp: V(W / 2 + 1.1, y, D * 0.2), align: 'start' };
  });
  return { group: g, items, dir: V(0.25, 0.22, 1) };
}
