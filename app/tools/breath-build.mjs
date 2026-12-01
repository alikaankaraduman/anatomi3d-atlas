// Akciğerin "Solunum" (fizyoloji) sekmesinin verisi (Mikro modu, #m=micro:lung:resp; src/lung-breath.js okur): akciğer
// hacimleri ve solunum mekaniği, gaz değişimi ve gaz taşınması (O₂ ve CO₂'nin yolu), klinik tablolar / O₂ bağlanma
// eğrisinin kaymaları / durumlar, sorular.
// Girdi: data/work/micro/lung/breath.json (yazan ve denetleyen ajanlar; kurallar data/work/micro/SPEC-LUNG.md "Dosya 2";
//        kaynaklar dosyanın `sources` alanında kalır, uygulamaya gitmez).
// Çıktı: public/data/lung-breath.json.
// Denetler (HATA: yazılmaz):
//  - sabit anahtarlar ve sıraları (tools/breath-keys.mjs): volumes 8, mechanics 8, gas 9, path 8, clinic 8, shifts 6,
//    conditions 5
//  - `target`: yalnız volumes, mechanics ya da gas anahtarları (yinelenmeden)
//  - zorunlu metinler: başlıklar; values (de, value, tr); volumes / mechanics / gas (name_de, value, tr, facts_de);
//    path (de, tr, po2, pco2); etkiler (de, tr, target, lung_de, blood_de; lung_de O₂ bağlanma eğrisinin kaymalarında
//    (shifts) boş dizi olabilir, öbür gruplarda en az bir madde). İsteğe bağlı: tip (Türkçe; verilmişse metin olmalı)
//  - sorular: dört ayrı şık, açıklama, `cat: "resp"`, Almanca karşılık (`de`: q, dört şık, explain), `show`: bir hacim,
//    mekanik, gaz ya da etki anahtarı ya da "path" (çıktıda `ref` olur: study.js `show`u model parçası adı sayar)
// Uyarır (UYARI: yazılır): madde sayıları (facts_de 3-6, lung_de / blood_de 2-4, values 8-10, 30-34 soru), boş `target`,
// şık uzunluğu oranları (doğru şık tek başına en uzun / en kısa olan soruların payı iki dilde %20-30; micro-build.mjs ve
// nephron-build.mjs'teki sayımın aynısı).
// Çalıştırma (app/ içinde):
//   node tools/breath-build.mjs [girdi.json]                derle ve yaz (girdi verilmezse data/work/micro/lung/breath.json)
//   node tools/breath-build.mjs [girdi.json] --check        yalnız denetle, yazma
//   node tools/breath-build.mjs --placeholder               YER TUTUCU veri yaz (içerik hazır değilken: anahtarlar gerçek,
//                                                           metinler "geçici metin"; uygulama "Geçici içerik" çipi
//                                                           gösterir, deneme sınavı bu dosyanın sorularını almaz)
// İçerik dosyası yoksa: çıktı da yoksa (ya da kendisi yer tutucuysa) yer tutucu yazılır; gerçek bir çıktı varsa dokunulmaz.
import fs from 'node:fs';
import { PATH, PARTS, EFFECTS, VALUES, TITLE, keysOf, targetKeys, refKeys } from './breath-keys.mjs';

const args = process.argv.slice(2), flags = args.filter(a => a.startsWith('--')), files = args.filter(a => !a.startsWith('--'));
const CHECK = flags.includes('--check'), PLACEHOLDER = flags.includes('--placeholder');
if (flags.some(f => !['--check', '--placeholder'].includes(f)) || files.length > 1 || (CHECK && PLACEHOLDER)) {
  console.error('Kullanım: node tools/breath-build.mjs [girdi.json] [--check | --placeholder]'); process.exit(1);
}
const IN = files[0] || '../data/work/micro/lung/breath.json', OUT = 'public/data/lung-breath.json';
const today = new Date().toISOString().slice(0, 10);
const write = d => { fs.writeFileSync(OUT, JSON.stringify(d)); console.log(`yazıldı: ${OUT} (${(JSON.stringify(d).length / 1024).toFixed(0)} KB)`); };

// --- anahtar tablolarının kendi tutarlılığı (breath-keys.mjs yanlış düzenlenirse burada durur) ---
{
  const all = [...Object.values(PARTS), ...Object.values(EFFECTS)].flatMap(keysOf), P = keysOf(PATH);
  const dup = all.filter((k, i) => all.indexOf(k) !== i), dupP = P.filter((k, i) => P.indexOf(k) !== i);
  const badTarget = Object.values(EFFECTS).flat().flatMap(e => e[2]).filter(k => !targetKeys().has(k));
  if (dup.length || dupP.length || badTarget.length || all.includes('path')) {
    console.error(`breath-keys.mjs tutarsız: yinelenen ${dup} / ${dupP} (path), geçersiz hedef ${badTarget}`); process.exit(1);
  }
}

// --- yer tutucu veri: SPEC anahtarlarıyla, geçici metinlerle (son biçimde) ---
function placeholderData() {
  const tr = de => `Geçici metin: "${de}" için açıklama içerik hazır olunca gelecek.`;
  const facts = ['Platzhalter: Die Prüfungsfakten folgen.', 'Platzhalter: zweiter Punkt.', 'Platzhalter: dritter Punkt.'];
  const part = ([key, name_de, value]) => ({ key, name_de, value, tr: tr(name_de), facts_de: facts });
  const effect = group => ([key, de, target]) => ({ key, de, target, tr: tr(de),
    lung_de: group === 'shifts' ? [] : ['Platzhalter: Befund der Lungenfunktion.', 'Platzhalter: zweiter Befund.'],
    blood_de: ['Platzhalter: Befund im Blut.', 'Platzhalter: zweiter Befund.'] });
  return {
    v: 1, date: today, source: 'YER TUTUCU (tools/breath-build.mjs --placeholder): içerik data/work/micro/lung/breath.json hazır olunca yeniden derlenecek', placeholder: true,
    title_de: TITLE.de, title_tr: TITLE.tr,
    values: VALUES.map(de => ({ de, value: 'Platzhalter', tr: 'Geçici metin.' })),
    ...Object.fromEntries(Object.entries(PARTS).map(([k, list]) => [k, list.map(part)])),
    path: PATH.map(([key, de, po2, pco2]) => ({ key, de, tr: tr(de), po2, pco2 })),
    ...Object.fromEntries(Object.entries(EFFECTS).map(([k, list]) => [k, list.map(effect(k))])),
    quiz: ['fev1', 'odc', 'path', 'asthma'].map((ref, i) => ({
      q: `Geçici soru ${i + 1} (Solunum): bu yer tutucu soruda işaretlenmesi gereken şık hangisidir?`,
      options: ['Doğru şık (geçici)', 'Yanlış şık A', 'Yanlış şık B', 'Yanlış şık C'],
      explain: 'Geçici açıklama: gerçek sorular içerik hazır olunca gelecek.', cat: 'resp', ref,
      de: { q: `Platzhalterfrage ${i + 1} (Atmung): Welche Option ist in dieser Platzhalterfrage anzukreuzen?`,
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
let N;
try { N = JSON.parse(fs.readFileSync(IN, 'utf8')); } catch (e) { console.error(`HATA: ${IN} okunamadı (geçerli JSON değil): ${e.message}`); process.exit(1); }
const errs = [], warn = [];
const need = (ok, msg) => { if (!ok) errs.push(msg); };
const hint = (ok, msg) => { if (!ok) warn.push(msg); };
const str = s => typeof s === 'string' && s.trim().length > 0;
const strs = a => Array.isArray(a) && a.every(str);
const list = k => (Array.isArray(N[k]) ? N[k].filter(x => x && typeof x === 'object') : []);
const sameKeys = (got, want, what) => { const g = got.join(','), w = want.join(','); need(g === w, `${what}: anahtarlar farklı\n   var:      ${g}\n   beklenen: ${w}`); };
// metin dizisi: zorunluysa en az bir madde (lo > 0) ya da boş olabilir (lo = 0); önerilen madde sayısı lo-hi
const facts = (x, f, id, lo, hi, empty = false) => {
  need(strs(x[f]) && (empty || x[f].length > 0), `${id}: ${f} yok, dizi değil${empty ? '' : ', boş'} ya da boş madde var`);
  if (strs(x[f]) && x[f].length) hint(x[f].length >= lo && x[f].length <= hi, `${id}: ${f} ${x[f].length} madde (beklenen ${lo}-${hi})`);
};
const optStr = (x, f, id) => need(x[f] === undefined || str(x[f]), `${id}: ${f} boş ya da metin değil`);

need(str(N.title_de) && str(N.title_tr), 'title_de / title_tr eksik');
for (const k of ['values', ...Object.keys(PARTS), 'path', ...Object.keys(EFFECTS), 'quiz']) need(Array.isArray(N[k]), `${k} dizisi yok`);

// değer tablosu
for (const [i, r] of list('values').entries()) need(str(r.de) && str(r.value) && str(r.tr), `values ${i + 1}: de / value / tr eksik`);
hint(list('values').length >= 8 && list('values').length <= 10, `values: ${list('values').length} satır (SPEC: 8-10)`);

// hacimler, mekanik, gaz: sahnede tıklanabilir öğeler
for (const [group, keys] of Object.entries(PARTS)) {
  sameKeys(list(group).map(x => x.key), keysOf(keys), group);
  for (const x of list(group)) {
    const id = `${group} ${x.key}`;
    need(str(x.name_de) && str(x.value) && str(x.tr), `${id}: name_de / value / tr eksik`);
    facts(x, 'facts_de', id, 3, 6); optStr(x, 'tip', id);
  }
}
// O₂ ve CO₂'nin yolu (sırayla)
sameKeys(list('path').map(x => x.key), keysOf(PATH), 'path');
for (const x of list('path')) {
  const id = `path ${x.key}`;
  need(str(x.de) && str(x.tr), `${id}: de ya da tr eksik`);
  need(str(x.po2) && str(x.pco2), `${id}: po2 / pco2 eksik (o adımdaki tipik kısmi basınçlar)`);
  optStr(x, 'tip', id);
}
// etkiler: klinik, O₂ bağlanma eğrisinin kaymaları, durumlar
const TARGETS = targetKeys();
for (const [group, keys] of Object.entries(EFFECTS)) {
  sameKeys(list(group).map(x => x.key), keysOf(keys), group);
  for (const x of list(group)) {
    const id = `${group} ${x.key}`;
    need(str(x.de) && str(x.tr), `${id}: de ya da tr eksik`);
    need(Array.isArray(x.target), `${id}: target dizisi yok`);
    if (Array.isArray(x.target)) {
      const bad = x.target.filter(k => !TARGETS.has(k));
      need(!bad.length, `${id}: target içinde bilinmeyen anahtar: ${bad.join(', ')} (yalnız volumes, mechanics ya da gas anahtarı)`);
      need(new Set(x.target).size === x.target.length, `${id}: target içinde yinelenen anahtar`);
      hint(x.target.length > 0, `${id}: target boş (sahnede hiçbir şey işaretlenmez)`);
    }
    facts(x, 'lung_de', id, 2, 4, group === 'shifts'); facts(x, 'blood_de', id, 2, 4);
    optStr(x, 'tip', id);
  }
}

// sorular
const REFS = refKeys();
const quizIn = list('quiz');
const cp = s => [...s].length;
const uniq = (o, pick) => { const L = o.map(cp), m = pick(...L); return L[0] === m && L.filter(x => x === m).length === 1; };
const count = { long: 0, longDe: 0, short: 0, shortDe: 0 };
const quiz = quizIn.map((q, i) => {
  const id = `soru ${i + 1}`;
  const ok = str(q.q) && Array.isArray(q.options) && q.options.length === 4 && q.options.every(str);
  need(ok, `${id}: soru ya da dört şık eksik`);
  if (ok) need(new Set(q.options).size === 4, `${id}: yinelenen şık`);
  need(str(q.explain), `${id}: açıklama yok`);
  need(q.cat === 'resp', `${id}: cat "${q.cat}" (beklenen "resp")`);
  const okDe = q.de && str(q.de.q) && Array.isArray(q.de.options) && q.de.options.length === 4 && q.de.options.every(str);
  need(okDe, `${id}: Almanca karşılık (de.q, de.options: dört şık) eksik`);
  if (okDe) { need(new Set(q.de.options).size === 4, `${id}: yinelenen Almanca şık`); need(str(q.de.explain), `${id}: Almanca açıklama yok`); }
  need(q.show !== undefined && REFS.has(q.show), `${id}: show "${q.show}" bir hacim, mekanik, gaz ya da etki anahtarı (ya da "path") değil`);
  if (ok) { if (uniq(q.options, Math.max)) count.long++; if (uniq(q.options, Math.min)) count.short++; }
  if (okDe) { if (uniq(q.de.options, Math.max)) count.longDe++; if (uniq(q.de.options, Math.min)) count.shortDe++; }
  const { show, ...rest } = q;
  return show !== undefined ? { ...rest, ref: show } : rest;
});
need(new Set(quizIn.map(q => q.q)).size === quizIn.length, 'yinelenen soru metni');
const n = quizIn.length, lo = n * 0.2, hi = n * 0.3;
hint(n >= 30 && n <= 34, `${n} soru (SPEC: 30-34)`);
console.log(`solunum: ${Object.keys(PARTS).map(k => `${list(k).length} ${k}`).join(', ')}, ${list('path').length} path, ${Object.keys(EFFECTS).map(k => `${list(k).length} ${k}`).join(', ')}, ${list('values').length} değer, ${n} soru`);
console.log(`  doğru şık tek başına en uzun: TR ${count.long}, DE ${count.longDe}; tek başına en kısa: TR ${count.short}, DE ${count.shortDe} (hedef her biri ${Math.ceil(lo)}-${Math.floor(hi)}: toplamın %20-30'u)`);
for (const [k, v] of Object.entries(count)) hint(v >= lo && v <= hi, `şık uzunluğu: ${k} = ${v} (hedef ${Math.ceil(lo)}-${Math.floor(hi)})`);
const perRef = {}; for (const q of quizIn) perRef[q.show] = (perRef[q.show] || 0) + 1;
console.log('  gösterilen anahtar başına soru: ' + Object.entries(perRef).map(([k, v]) => `${k} ${v}`).join(', '));

if (warn.length) console.warn('UYARI:\n - ' + warn.join('\n - '));
if (errs.length) { console.error('HATA:\n - ' + errs.join('\n - ')); process.exit(1); }
if (CHECK) { console.log('denetim tamam (yazılmadı)'); process.exit(0); }
write({ v: 1, date: today, source: 'data/work/micro/lung/breath.json (yazan ve denetleyen ajanlar; kaynak listesi o dosyada)',
  title_de: N.title_de, title_tr: N.title_tr, values: N.values,
  ...Object.fromEntries(Object.keys(PARTS).map(k => [k, N[k]])), path: N.path,
  ...Object.fromEntries(Object.keys(EFFECTS).map(k => [k, N[k]])), quiz });
