// Kalp modunun Mikro sekmesindeki gerçek preparat fotoğraflarının verisi (eski ad; işi micro-slides-build.mjs yapar:
// `node tools/heart-slides-build.mjs` ile `node tools/micro-slides-build.mjs heart` aynıdır).
// Girdi: data/work/heart-micro/slides.json (başlıklar, açıklamalar, işaret yerleri: elle kondu), data/histo/meta.json
//        (Wikimedia Commons'tan indirilen dosyaların yazarı, lisansı, kaynak sayfası: histo-download.mjs) ve
//        public/models/histo/<anahtar>.jpg (histo-process.ps1 ile kırpılmış / küçültülmüş kopyalar).
// Çıktı: public/data/heart-slides.json (src/micro-slides.js okur; tools/licenses.mjs lisans metnine ekler).
// Çalıştırma (app/ içinde): node tools/heart-slides-build.mjs
import fs from 'node:fs';
import { buildSlides } from './micro-slides-build.mjs';

const { data, errs, bytes } = buildSlides('heart');
if (errs.length) { console.error('HATA:\n - ' + errs.join('\n - ')); process.exit(1); }
const out = data.slides;
fs.writeFileSync('public/data/heart-slides.json', JSON.stringify(data));
console.log(`${out.length} preparat, ${out.reduce((a, s) => a + s.marks.length, 0)} işaret, fotoğraflar toplam ${(bytes / 1048576).toFixed(1)} MB`);
for (const s of out) console.log(`  ${s.key.padEnd(15)} ${String(s.w).padStart(4)}x${String(s.h).padEnd(4)} ${s.level.join('+').padEnd(13)} ${s.license.padEnd(13)} ${s.credit.slice(0, 44)}`);
