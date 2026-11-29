// Onaylanan preparat fotoğraflarını Wikimedia Commons'tan data/histo/ altına indirir (sahibin onayı:
// 2026-11-29, "indir ama d ye indir"). Büyük dosyalarda Commons'ın 1920 px küçültülmüş sürümü alınır. Her dosyanın
// yazarı, lisansı ve kaynak sayfası meta.json'a yazılır. İstekler aralıklıdır (Wikimedia hız sınırı).
// Çalıştırma (app/ içinde): node tools/histo-download.mjs   (var olan dosyalar yeniden indirilmez)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../data/histo');
const UA = { 'User-Agent': 'Anatomi3D-atlas/1.0 (educational anatomy atlas; image download with attribution)' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const strip = s => String(s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const FILES = [
  ['myo-long', 'Muscle Tissue Intercalated Discs in Cardiac Muscle (41931906821).jpg'],
  ['myo-cross', 'Muscle Tissue Cardiac Muscle (28184529378).jpg'],
  ['skeletal', 'Muscle Tissue Skeletal Muscle Fibers (28089114338).jpg'],
  ['smooth', 'Muscle Tissue Smooth (41894249481).jpg'],
  ['glanzstreifen', 'Glanzstreifen.jpg'],
  ['purkinje', 'Purkinje fibers 2.jpg'],
  ['sa-node', 'Sinoatrial node high mag.jpg'],
  ['lipofuscin', 'Myocardial lipofuscin (original).jpg'],
  ['sarcomere-tem', 'Human skeletal muscle tissue 1 - TEM.jpg'],
  ['mi-necrosis', 'Histopathology of coagulative necrosis of cardiomyocytes.jpg'],
  ['mi-neutrophils', 'Histopathology of neutrophil infiltration in myocardial infarction.jpg'],
  ['mi-granulation', 'Histopathology of granulation tissue with formation of microvessels in myocardial infarction.jpg'],
  ['mi-scar', 'Histopathology of dense fibrous scar replacing myocyte loss in myocardial infarction.jpg'],
];
fs.mkdirSync(OUT, { recursive: true });
const metaFile = path.join(OUT, 'meta.json');
const meta = fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile, 'utf8')) : {};
async function get(url, tries = 5) {
  for (let t = 0; t < tries; t++) {
    const r = await fetch(url, { headers: UA }).catch(() => null);
    if (r?.ok) return r;
    console.log(`  ${r ? 'HTTP ' + r.status : 'ağ hatası'}; ${20 * (t + 1)} sn bekleniyor`);
    await sleep(20000 * (t + 1));
  }
  return null;
}
for (const [key, title] of FILES) {
  const dest = path.join(OUT, key + '.jpg');
  if (fs.existsSync(dest) && meta[key]) { console.log(key, ': zaten var'); continue; }
  const api = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|size|mime|sha1|extmetadata&iiurlwidth=1920&titles=' + encodeURIComponent('File:' + title);
  const r = await get(api); if (!r) { console.log(key, ': meta veri alınamadı'); continue; }
  const page = Object.values((await r.json()).query.pages)[0], i = page.imageinfo?.[0];
  if (!i) { console.log(key, ': dosya bulunamadı'); continue; }
  const m = i.extmetadata || {};
  // genişliği 1920'den büyükse küçültülmüş sürüm, değilse özgün dosya
  const url = i.width > 1920 && i.thumburl ? i.thumburl : i.url;
  await sleep(4000);
  const f = await get(url); if (!f) { console.log(key, ': indirilemedi', url); continue; }
  const buf = Buffer.from(await f.arrayBuffer());
  fs.writeFileSync(dest, buf);
  meta[key] = { title: 'File:' + title, page: i.descriptionurl, original: { w: i.width, h: i.height, bytes: i.size, sha1: i.sha1 }, downloaded: { url, bytes: buf.length, thumb: url !== i.url },
    author: strip(m.Artist?.value), credit: strip(m.Credit?.value), license: strip(m.LicenseShortName?.value), license_url: strip(m.LicenseUrl?.value), description: strip(m.ImageDescription?.value).slice(0, 600), date: new Date().toISOString().slice(0, 10) };
  fs.writeFileSync(metaFile, JSON.stringify(meta, null, 1));
  console.log(key, ':', (buf.length / 1024).toFixed(0), 'KB', url !== i.url ? '(1920 px sürümü)' : '(özgün)', '|', meta[key].license, '|', meta[key].author.slice(0, 50));
  await sleep(6000);
}
const total = Object.values(meta).reduce((a, x) => a + x.downloaded.bytes, 0);
console.log(`toplam ${Object.keys(meta).length} dosya, ${(total / 1048576).toFixed(1)} MB`);
