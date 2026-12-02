// "Mikro" (histoloji) görünümünün verisi: kendi modu olmayan organlar (prostat, böbrek, akciğer, karaciğer;
// src/micro-mode.js) ve beyin modunun Mikro sekmesi (src/brain.js). Kalbinki ayrı derlenir (heart-micro-build.mjs: kanallar
// ve kalbe özgü tablolar da orada); fizyoloji sekmelerinin verisi de ayrı: böbreğin "Nefron"u nephron-build.mjs, akciğerin
// "Solunum"u breath-build.mjs.
// Girdi: data/work/micro/<organ>/micro.json (yazan ve denetleyen ajanlar; kurallar data/work/micro/SPEC.md, böbrek için
//        SPEC-KIDNEY.md, akciğer için SPEC-LUNG.md, karaciğer için SPEC-LIVER.md; kaynaklar dosyanın `sources` alanında
//        kalır, uygulamaya gitmez).
// Çıktı: public/data/micro-<organ>.json (src/micro-view.js okur).
// Denetler: sabit anahtarlar (tools/micro-keys.mjs; sahne kodu onlara göre çizer: src/micro-scenes-<organ>.js), basamak
// ve öğe metinleri, ek tablolar (extras), soru biçimi (dört şık, Almanca karşılığı aynı sayıda şık), şık uzunluğu (doğru
// şık tek başına en uzun / en kısa olan soruların payı, iki dilde). Soruların `show` alanı (basamak anahtarı) `ref` olur:
// study.js `show`u model parçası adı sayar.
// Çalıştırma (app/ içinde):
//   node tools/micro-build.mjs <organ>                derle ve yaz (organ: prostate | brain | kidney | lung | liver)
//   node tools/micro-build.mjs <organ> --check        yalnız denetle, yazma
//   node tools/micro-build.mjs <organ> --placeholder  YER TUTUCU veri yaz (içerik hazır değilken geliştirme için: anahtarlar
//                                                     gerçek, metinler "geçici metin"; uygulama "Geçici içerik" çipi gösterir,
//                                                     deneme sınavı bu dosyanın sorularını almaz)
// İçerik dosyası yoksa: çıktı da yoksa (ya da kendisi yer tutucuysa) yer tutucu yazılır; gerçek bir çıktı varsa dokunulmaz.
import fs from 'node:fs';
import { ORGANS, levelKeys, itemKeys } from './micro-keys.mjs';

const [organ, ...flags] = process.argv.slice(2);
const CHECK = flags.includes('--check'), PLACEHOLDER = flags.includes('--placeholder');
if (!ORGANS[organ]) { console.error(`Kullanım: node tools/micro-build.mjs <${Object.keys(ORGANS).join(' | ')}> [--check | --placeholder]`); process.exit(1); }
const IN = `../data/work/micro/${organ}/micro.json`, OUT = `public/data/micro-${organ}.json`;
const today = new Date().toISOString().slice(0, 10);
const write = d => { fs.writeFileSync(OUT, JSON.stringify(d)); console.log(`yazıldı: ${OUT} (${(JSON.stringify(d).length / 1024).toFixed(0)} KB)`); };

// --- yer tutucu veri: SPEC anahtarlarıyla, geçici metinlerle ---
function placeholderData() {
  const O = ORGANS[organ];
  const table = (level, cols) => ({ level, title_de: `Platzhalter-Tabelle (${cols} Spalten)`, head_de: ['', ...Array.from({ length: cols - 1 }, (_, i) => `Spalte ${i + 1}`)],
    rows_de: Array.from({ length: 3 }, (_, r) => [`Zeile ${r + 1}`, ...Array.from({ length: cols - 1 }, () => 'Platzhalter')]) });
  const lv = levelKeys(organ);
  return {
    v: 1, date: today, source: 'YER TUTUCU (tools/micro-build.mjs --placeholder): içerik data/work/micro/' + organ + '/micro.json hazır olunca yeniden derlenecek', placeholder: true,
    organ, title_de: O.title_de, title_tr: O.title_tr,
    levels: O.levels.map(([key, title_de, title_tr, scale, items]) => ({
      key, title_de, title_tr, scale, intro_tr: 'Geçici metin: bu basamağın giriş yazısı içerik hazır olunca gelecek.',
      items: items.map(([k, de]) => ({ key: k, de, tr: `Geçici metin: "${de}" için açıklama içerik hazır olunca gelecek.`, facts_de: ['Platzhalter: Die Prüfungsfakten folgen.', 'Platzhalter: zweiter Punkt.', 'Platzhalter: dritter Punkt.'] })),
      clinic: [{ de: 'Platzhalter (Klinik)', tr: 'Geçici metin: klinik not içerik hazır olunca gelecek.' }],
    })),
    extras: [table((O.extras || lv)[0], 4), table((O.extras || lv)[1] || lv[lv.length - 1], 6)],
    quiz: lv.slice(0, 4).map((ref, i) => ({
      q: `Geçici soru ${i + 1} (${O.title_tr}): bu yer tutucu soruda işaretlenmesi gereken şık hangisidir?`,
      options: ['Doğru şık (geçici)', 'Yanlış şık A', 'Yanlış şık B', 'Yanlış şık C'],
      explain: 'Geçici açıklama: gerçek sorular içerik hazır olunca gelecek.', cat: 'micro', ref,
      de: { q: `Platzhalterfrage ${i + 1} (${O.title_de}): Welche Option ist in dieser Platzhalterfrage anzukreuzen?`,
        options: ['Richtige Option (Platzhalter)', 'Falsche Option A', 'Falsche Option B', 'Falsche Option C'], explain: 'Platzhalter: Die echten Fragen folgen.' },
    })),
  };
}
const outIsReal = () => { try { return !JSON.parse(fs.readFileSync(OUT, 'utf8')).placeholder; } catch { return false; } };
if (PLACEHOLDER || !fs.existsSync(IN)) {
  if (!PLACEHOLDER && CHECK) { console.error(`içerik dosyası yok: ${IN}`); process.exit(1); }
  if (!PLACEHOLDER && outIsReal()) { console.error(`içerik dosyası yok: ${IN}\n${OUT} gerçek veri taşıyor: dokunulmadı (yer tutucuyla değiştirmek için --placeholder)`); process.exit(1); }
  if (!PLACEHOLDER) console.warn(`UYARI: içerik dosyası yok (${IN}): YER TUTUCU veri yazılıyor`);
  write(placeholderData());
  process.exit(0);
}

// --- gerçek içerik ---
const M = JSON.parse(fs.readFileSync(IN, 'utf8'));
const errs = [], warn = [];
const need = (ok, msg) => { if (!ok) errs.push(msg); };
const hint = (ok, msg) => { if (!ok) warn.push(msg); };
const str = s => typeof s === 'string' && s.trim().length > 0;
const sameKeys = (got, want, what) => { const g = got.join(','), w = want.join(','); need(g === w, `${what}: anahtarlar farklı\n   var:      ${g}\n   beklenen: ${w}`); };

need(M.organ === organ, `organ alanı "${M.organ}" (beklenen "${organ}")`);
need(str(M.title_de) && str(M.title_tr), 'title_de / title_tr eksik');
need(Array.isArray(M.levels), 'levels yok');
const LV = levelKeys(organ);
sameKeys((M.levels || []).map(l => l.key), LV, 'basamaklar');
for (const L of M.levels || []) {
  if (!LV.includes(L.key)) continue;
  sameKeys((L.items || []).map(i => i.key), itemKeys(organ, L.key), `basamak ${L.key}`);
  need(str(L.title_de) && str(L.title_tr) && str(L.intro_tr), `basamak ${L.key}: başlık ya da giriş (title_de, title_tr, intro_tr) eksik`);
  hint(str(L.scale), `basamak ${L.key}: scale yok`);
  for (const it of L.items || []) {
    need((str(it.la) || str(it.de)) && str(it.tr), `${L.key}.${it.key}: ad (la / de) ya da tr eksik`);
    need(it.facts_de === undefined || (Array.isArray(it.facts_de) && it.facts_de.every(str)), `${L.key}.${it.key}: facts_de dizi değil ya da boş madde var`);
    hint(Array.isArray(it.facts_de) && it.facts_de.length >= 3 && it.facts_de.length <= 6, `${L.key}.${it.key}: facts_de ${it.facts_de?.length ?? 0} madde (beklenen 3-6)`);
    need(it.tip === undefined || str(it.tip), `${L.key}.${it.key}: tip boş`);
  }
  need(L.clinic === undefined || (Array.isArray(L.clinic) && L.clinic.every(c => str(c.de) && str(c.tr))), `basamak ${L.key}: clinic satırlarında de / tr eksik`);
}
// ek tablolar
const extras = M.extras || [];
need(Array.isArray(extras), 'extras dizi değil');
// tablo sayısı: organın SPEC'inden (karaciğer: toplam 3, basamak başına 2; ötekiler toplam 2)
const xMax = ORGANS[organ].extrasMax || 2;
hint(extras.length <= xMax, `extras: ${extras.length} tablo (SPEC: en çok ${xMax})`);
if (xMax > 2 && Array.isArray(extras)) for (const k of LV) { const nx = extras.filter(x => x?.level === k).length; hint(nx <= 2, `extras: basamak ${k} için ${nx} tablo (SPEC: basamak başına en çok 2)`); }
for (const [i, x] of (Array.isArray(extras) ? extras : []).entries()) {
  const id = `extras ${i + 1}`;
  need(LV.includes(x.level), `${id}: level "${x.level}" bilinmiyor`);
  need(str(x.title_de), `${id}: title_de eksik`);
  need(Array.isArray(x.head_de) && x.head_de.length >= 2 && x.head_de.every(h => typeof h === 'string'), `${id}: head_de eksik`);
  need(Array.isArray(x.rows_de) && x.rows_de.length > 0 && x.rows_de.every(r => Array.isArray(r) && r.length === x.head_de?.length && r.every(c => typeof c === 'string')), `${id}: rows_de satırları head_de ile aynı uzunlukta metin dizileri olmalı`);
}
// sorular
const quizIn = M.quiz || [];
const cp = s => [...s].length;
const uniq = (o, pick) => { const L = o.map(cp), m = pick(...L); return L[0] === m && L.filter(x => x === m).length === 1; };
const count = { long: 0, longDe: 0, short: 0, shortDe: 0 };
const quiz = quizIn.map((q, i) => {
  const id = `soru ${i + 1}`;
  const ok = str(q.q) && Array.isArray(q.options) && q.options.length === 4 && q.options.every(str);
  need(ok, `${id}: soru ya da dört şık eksik`);
  if (ok) need(new Set(q.options).size === 4, `${id}: yinelenen şık`);
  need(str(q.explain), `${id}: açıklama yok`);
  need(q.cat === 'micro', `${id}: cat "${q.cat}" (beklenen "micro")`);
  const okDe = q.de && str(q.de.q) && Array.isArray(q.de.options) && q.de.options.length === 4 && q.de.options.every(str);
  need(okDe, `${id}: Almanca karşılık (de.q, de.options: dört şık) eksik`);
  if (okDe) { need(new Set(q.de.options).size === 4, `${id}: yinelenen Almanca şık`); need(str(q.de.explain), `${id}: Almanca açıklama yok`); }
  need(q.show !== undefined && LV.includes(q.show), `${id}: show "${q.show}" bir basamak anahtarı değil`);
  if (ok) { if (uniq(q.options, Math.max)) count.long++; if (uniq(q.options, Math.min)) count.short++; }
  if (okDe) { if (uniq(q.de.options, Math.max)) count.longDe++; if (uniq(q.de.options, Math.min)) count.shortDe++; }
  const { show, ...rest } = q;
  return show !== undefined ? { ...rest, ref: show } : rest;
});
need(new Set(quizIn.map(q => q.q)).size === quizIn.length, 'yinelenen soru metni');
const n = quizIn.length, lo = n * 0.2, hi = n * 0.3;
const [qMin, qMax] = ORGANS[organ].quiz || [24, 28];   // soru sayısı aralığı organın SPEC'inden (böbrek, akciğer, karaciğer 26-30)
hint(n >= qMin && n <= qMax, `${n} soru (SPEC: ${qMin}-${qMax})`);
console.log(`${organ}: ${(M.levels || []).length} basamak, ${(M.levels || []).reduce((a, l) => a + (l.items || []).length, 0)} öğe, ${extras.length} ek tablo, ${n} soru`);
console.log(`  doğru şık tek başına en uzun: TR ${count.long}, DE ${count.longDe}; tek başına en kısa: TR ${count.short}, DE ${count.shortDe} (hedef her biri ${Math.ceil(lo)}-${Math.floor(hi)}: toplamın %20-30'u)`);
for (const [k, v] of Object.entries(count)) hint(v >= lo && v <= hi, `şık uzunluğu: ${k} = ${v} (hedef ${Math.ceil(lo)}-${Math.floor(hi)})`);
const perLevel = Object.fromEntries(LV.map(k => [k, quizIn.filter(q => q.show === k).length]));
console.log('  basamak başına soru: ' + Object.entries(perLevel).map(([k, v]) => `${k} ${v}`).join(', '));
const minLv = ORGANS[organ].minPerLevel || 0;   // karaciğer: her basamaktan en az 3 soru
if (minLv) for (const [k, v] of Object.entries(perLevel)) hint(v >= minLv, `basamak ${k}: ${v} soru (SPEC: en az ${minLv})`);

if (warn.length) console.warn('UYARI:\n - ' + warn.join('\n - '));
if (errs.length) { console.error('HATA:\n - ' + errs.join('\n - ')); process.exit(1); }
if (CHECK) { console.log('denetim tamam (yazılmadı)'); process.exit(0); }
write({ v: 1, date: today, source: `data/work/micro/${organ}/micro.json (yazan ve denetleyen ajanlar; kaynak listesi o dosyada)`,
  organ, title_de: M.title_de, title_tr: M.title_tr, levels: M.levels, extras, quiz });
