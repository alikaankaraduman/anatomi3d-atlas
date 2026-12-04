// "Mikro" (histoloji) görünümlerindeki gerçek preparat fotoğraflarının verisi: organ başına bir dosya (kalp, beyin, prostat, böbrek,
// akciğer, karaciğer, sindirim kanalı).
// Girdi: data/work/micro/<organ>/slides.json (kalpte data/work/heart-micro/slides.json: başlıklar, açıklamalar, işaret
//        yerleri: elle konur), data/histo/meta.json (Wikimedia Commons'tan indirilen dosyaların yazarı, lisansı, kaynak
//        sayfası: histo-download.mjs) ve public/models/histo/<anahtar>.jpg (histo-process.ps1 ile kırpılmış / küçültülmüş
//        kopyalar).
// Çıktı: public/data/<organ>-slides.json (src/micro-slides.js okur; tools/licenses.mjs lisans metnine ekler).
// Girdi biçimi: { slides: [{ key (dosya adı: <key>.jpg; organlar arasında tekil), src (meta.json anahtarı), level: [basamak
//   anahtarları], tab_de, title_de, stain_de?, mag?, tr, en?, marks: [{ x, y (0..1, sol üstten), de, tr, en? }], diag_de?: [...],
//   changed? }] } (`en`: Türkçe açıklamanın İngilizcesi; iki dilli organlarda (micro-keys.mjs `bilingual: true`: gut) zorunlu,
//   ötekilerde isteğe bağlı; varsa çıktıya taşınır, görünüm İngilizce arayüzde onu gösterir)
// Denetler: her fotoğrafın dosyası var mı, boyutu, basamak anahtarları (tools/micro-keys.mjs), işaretler resmin içinde mi,
// lisans ve kaynak bilgisi tam mı, anahtar başka bir organın dosyasında da geçiyor mu.
// Çalıştırma (app/ içinde):
//   node tools/micro-slides-build.mjs <organ>           derle ve yaz (organ: heart | prostate | brain | kidney | lung | liver | gut)
//   node tools/micro-slides-build.mjs <organ> --check   yalnız denetle, yazma
//   node tools/micro-slides-build.mjs <organ> --empty   boş liste yaz (fotoğraf henüz yokken: uygulamada düğme çıkmaz)
// Fotoğrafı olmayan organda girdi dosyası yoksa ve çıktı da yoksa boş liste yazılır (yayında 404 olmasın).
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { ORGANS, levelKeys, HEART_LEVELS } from './micro-keys.mjs';

const INPUT = organ => (organ === 'heart' ? '../data/work/heart-micro/slides.json' : `../data/work/micro/${organ}/slides.json`);
export const organs = () => ['heart', ...Object.keys(ORGANS)];
const outFile = organ => `public/data/${organ}-slides.json`;
// Commons'taki yazar alanı uzun olabilir (yazar notları, uzun yazar listesi): gösterilecek kısa ad
const CREDIT = {
  'Berkshire Community College': 'Berkshire Community College Bioscience Image Library',
  'Mikael Häggström': 'Mikael Häggström, M.D.',
  'Katarzyna Michaud': 'Katarzyna Michaud, Cristina Basso, Giulia d’Amati ve ark.',
  'Otis Brawley': 'Otis Brawley (National Cancer Institute)',
  'Ed Uthman': 'Ed Uthman',
  'myself (Alex_brollo)': 'Alex Brollo',
  'Jpogi': 'Jpogi',
  'Yale Rosen': 'Yale Rosen',
  'User:Polarlys': 'Polarlys',
  'CDC/ Dr. Edwin P. Ewing': 'CDC / Dr. Edwin P. Ewing, Jr.',
};
const LICENSE_URL = { 'Public domain': '' };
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

// Bir organın preparat verisini kurar (yazmaz). Dönen: { data, errs, bytes }
export function buildSlides(organ) {
  const S = JSON.parse(fs.readFileSync(INPUT(organ), 'utf8'));
  const META = JSON.parse(fs.readFileSync('../data/histo/meta.json', 'utf8'));
  const LEVELS = new Set(organ === 'heart' ? HEART_LEVELS : levelKeys(organ));
  const errs = [];
  const need = (ok, msg) => { if (!ok) errs.push(msg); };
  const str = v => typeof v === 'string' && v.trim().length > 0;
  const BI = !!ORGANS[organ]?.bilingual;   // iki dilli organ (gut): fotoğraf ve işaret açıklamalarında `en` zorunlu
  // öteki organların yayındaki dosyalarında aynı anahtar (aynı fotoğraf dosyası) olmasın
  const taken = new Map();
  for (const o of organs()) if (o !== organ) { try { for (const s of JSON.parse(fs.readFileSync(outFile(o), 'utf8')).slides || []) taken.set(s.key, o); } catch { /* dosya yok */ } }
  const out = [];
  let bytes = 0;
  need(Array.isArray(S.slides), 'slides dizisi yok');
  for (const s of S.slides || []) {
    const id = `preparat ${s.key}`, m = META[s.src];
    need(typeof s.key === 'string' && /^[a-z0-9][a-z0-9-]*$/.test(s.key), `${id}: anahtar küçük harf, rakam ve tire olmalı`);
    need(!taken.has(s.key), `${id}: anahtar ${taken.get(s.key)} organında da var`);
    need(!!m, `${id}: data/histo/meta.json içinde "${s.src}" yok`);
    const file = `models/histo/${s.key}.jpg`, path = 'public/' + file;
    need(fs.existsSync(path), `${id}: ${path} yok (histo-process.ps1 çalıştırıldı mı?)`);
    if (!m || !fs.existsSync(path)) continue;
    const buf = fs.readFileSync(path), size = jpegSize(buf); bytes += buf.length;
    need(!!size, `${id}: JPEG boyutu okunamadı`);
    need(Array.isArray(s.level) && s.level.length && s.level.every(l => LEVELS.has(l)), `${id}: basamak (level) geçersiz`);
    for (const k of ['tab_de', 'title_de', 'tr', ...(BI ? ['en'] : [])]) need(typeof s[k] === 'string' && s[k].trim(), `${id}: ${k} eksik`);
    need(Array.isArray(s.marks) && s.marks.length >= 3, `${id}: en az üç işaret olmalı`);
    for (const [i, mk] of (s.marks || []).entries()) need(mk.x > 0.02 && mk.x < 0.98 && mk.y > 0.02 && mk.y < 0.98 && mk.de && mk.tr, `${id}: işaret ${i + 1} resmin dışında ya da metni eksik`);
    if (BI) for (const [i, mk] of (s.marks || []).entries()) need(typeof mk.en === 'string' && mk.en.trim(), `${id}: işaret ${i + 1}: en eksik (iki dilli organ)`);
    need(m.license && m.page, `${id}: lisans ya da kaynak sayfası eksik`);
    if (!size) continue;
    const credit = Object.entries(CREDIT).find(([k]) => m.author.startsWith(k))?.[1] || m.author;
    out.push({ key: s.key, level: s.level, file, w: size.w, h: size.h, tab_de: s.tab_de, title_de: s.title_de, stain_de: s.stain_de || '', mag: s.mag || '', tr: s.tr, ...(str(s.en) ? { en: s.en } : {}),
      marks: (s.marks || []).map(({ x, y, de, tr, en }) => ({ x, y, de, tr, ...(str(en) ? { en } : {}) })), diag_de: s.diag_de || [],
      credit, license: m.license, license_url: m.license in LICENSE_URL ? LICENSE_URL[m.license] : (m.license_url || '').replace(/^http:/, 'https:'), source: m.page, changed: s.changed || '' });
  }
  need(new Set(out.map(s => s.key)).size === out.length, 'yinelenen anahtar');
  const source = (organ === 'heart' ? 'data/work/heart-micro/slides.json' : `data/work/micro/${organ}/slides.json`) + '; fotoğraflar Wikimedia Commons (data/histo/meta.json)';
  return { data: { v: 1, date: new Date().toISOString().slice(0, 10), source, slides: out }, errs, bytes };
}

// komut satırı (başka bir betik içe aktarırsa çalışmaz)
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const [organ, ...flags] = process.argv.slice(2);
  if (!organs().includes(organ)) { console.error(`Kullanım: node tools/micro-slides-build.mjs <${organs().join(' | ')}> [--check | --empty]`); process.exit(1); }
  const OUT = outFile(organ), empty = { v: 1, date: new Date().toISOString().slice(0, 10), source: 'henüz preparat fotoğrafı yok', slides: [] };
  if (flags.includes('--empty')) { fs.writeFileSync(OUT, JSON.stringify(empty)); console.log(`yazıldı: ${OUT} (boş liste)`); process.exit(0); }
  if (!fs.existsSync(INPUT(organ))) {
    let have = 0; try { have = (JSON.parse(fs.readFileSync(OUT, 'utf8')).slides || []).length; } catch { /* çıktı yok */ }
    if (flags.includes('--check') || have) { console.error(`girdi dosyası yok: ${INPUT(organ)}${have ? `\n${OUT} ${have} preparat taşıyor: dokunulmadı (boşaltmak için --empty)` : ''}`); process.exit(1); }
    fs.writeFileSync(OUT, JSON.stringify(empty)); console.warn(`UYARI: girdi dosyası yok (${INPUT(organ)}): boş liste yazıldı: ${OUT}`); process.exit(0);
  }
  const { data, errs, bytes } = buildSlides(organ);
  if (errs.length) { console.error('HATA:\n - ' + errs.join('\n - ')); process.exit(1); }
  const out = data.slides;
  console.log(`${organ}: ${out.length} preparat, ${out.reduce((a, s) => a + s.marks.length, 0)} işaret, fotoğraflar toplam ${(bytes / 1048576).toFixed(1)} MB`);
  for (const s of out) console.log(`  ${s.key.padEnd(15)} ${String(s.w).padStart(4)}x${String(s.h).padEnd(4)} ${s.level.join('+').padEnd(13)} ${s.license.padEnd(13)} ${s.credit.slice(0, 44)}`);
  if (flags.includes('--check')) { console.log('denetim tamam (yazılmadı)'); process.exit(0); }
  fs.writeFileSync(OUT, JSON.stringify(data));
  console.log(`yazıldı: ${OUT}`);
}
