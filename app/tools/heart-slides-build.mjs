// Kalp modunun Mikro sekmesindeki gerçek preparat fotoğraflarının verisi.
// Girdi: data/work/heart-micro/slides.json (başlıklar, açıklamalar, işaret yerleri: elle kondu), data/histo/meta.json
//        (Wikimedia Commons'tan indirilen dosyaların yazarı, lisansı, kaynak sayfası: histo-download.mjs) ve
//        public/models/histo/<anahtar>.jpg (histo-process.ps1 ile kırpılmış / küçültülmüş kopyalar).
// Çıktı: public/data/heart-slides.json (src/heart-slides.js okur; tools/licenses.mjs lisans metnine ekler).
// Denetler: her fotoğrafın dosyası var mı, boyutu, işaretler resmin içinde mi, lisans ve kaynak bilgisi tam mı.
// Çalıştırma (app/ içinde): node tools/heart-slides-build.mjs
import fs from 'node:fs';
const S = JSON.parse(fs.readFileSync('../data/work/heart-micro/slides.json', 'utf8'));
const META = JSON.parse(fs.readFileSync('../data/histo/meta.json', 'utf8'));
const LEVELS = new Set(['wall', 'tissue', 'disc', 'cell', 'conduct', 'valve']);
// Commons'taki yazar alanı uzun olabilir (yazar notları, uzun yazar listesi): gösterilecek kısa ad
const CREDIT = {
  'Berkshire Community College': 'Berkshire Community College Bioscience Image Library',
  'Mikael Häggström': 'Mikael Häggström, M.D.',
  'Katarzyna Michaud': 'Katarzyna Michaud, Cristina Basso, Giulia d’Amati ve ark.',
};
const LICENSE_URL = { 'Public domain': '' };
const errs = [];
const need = (ok, msg) => { if (!ok) errs.push(msg); };
// JPEG boyutu: SOF işaretinden (0xFFC0-0xFFCF; C4, C8, CC hariç)
function jpegSize(buf) {
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xff) { i++; continue; }
    const m = buf[i + 1];
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    i += 2 + buf.readUInt16BE(i + 2);
  }
  return null;
}
const out = [];
let bytes = 0;
for (const s of S.slides) {
  const id = `preparat ${s.key}`, m = META[s.src];
  need(!!m, `${id}: data/histo/meta.json içinde "${s.src}" yok`);
  const file = `models/histo/${s.key}.jpg`, path = 'public/' + file;
  need(fs.existsSync(path), `${id}: ${path} yok (histo-process.ps1 çalıştırıldı mı?)`);
  if (!m || !fs.existsSync(path)) continue;
  const buf = fs.readFileSync(path), size = jpegSize(buf); bytes += buf.length;
  need(!!size, `${id}: JPEG boyutu okunamadı`);
  need(Array.isArray(s.level) && s.level.length && s.level.every(l => LEVELS.has(l)), `${id}: basamak (level) geçersiz`);
  for (const k of ['tab_de', 'title_de', 'tr']) need(typeof s[k] === 'string' && s[k].trim(), `${id}: ${k} eksik`);
  need(Array.isArray(s.marks) && s.marks.length >= 3, `${id}: en az üç işaret olmalı`);
  for (const [i, mk] of (s.marks || []).entries()) need(mk.x > 0.02 && mk.x < 0.98 && mk.y > 0.02 && mk.y < 0.98 && mk.de && mk.tr, `${id}: işaret ${i + 1} resmin dışında ya da metni eksik`);
  need(m.license && m.page, `${id}: lisans ya da kaynak sayfası eksik`);
  const credit = Object.entries(CREDIT).find(([k]) => m.author.startsWith(k))?.[1] || m.author;
  out.push({ key: s.key, level: s.level, file, w: size.w, h: size.h, tab_de: s.tab_de, title_de: s.title_de, stain_de: s.stain_de || '', mag: s.mag || '', tr: s.tr,
    marks: s.marks.map(({ x, y, de, tr }) => ({ x, y, de, tr })), diag_de: s.diag_de || [],
    credit, license: m.license, license_url: m.license in LICENSE_URL ? LICENSE_URL[m.license] : (m.license_url || '').replace(/^http:/, 'https:'), source: m.page, changed: s.changed || '' });
}
need(new Set(out.map(s => s.key)).size === out.length, 'yinelenen anahtar');
if (errs.length) { console.error('HATA:\n - ' + errs.join('\n - ')); process.exit(1); }
fs.writeFileSync('public/data/heart-slides.json', JSON.stringify({ v: 1, date: new Date().toISOString().slice(0, 10), source: 'data/work/heart-micro/slides.json; fotoğraflar Wikimedia Commons (data/histo/meta.json)', slides: out }));
console.log(`${out.length} preparat, ${out.reduce((a, s) => a + s.marks.length, 0)} işaret, fotoğraflar toplam ${(bytes / 1048576).toFixed(1)} MB`);
for (const s of out) console.log(`  ${s.key.padEnd(15)} ${String(s.w).padStart(4)}x${String(s.h).padEnd(4)} ${s.level.join('+').padEnd(13)} ${s.license.padEnd(13)} ${s.credit.slice(0, 44)}`);
