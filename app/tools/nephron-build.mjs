// Böbreğin "Nefron" (fizyoloji) sekmesinin verisi (Mikro modu, #m=micro:kidney:nephron; src/kidney-nephron.js okur):
// tübül segmentleri ve taşıyıcılar, filtrasyon, idrarın yoğunlaştırılması, diüretikler / hormonlar / klinik, sorular.
// Girdi: data/work/micro/kidney/nephron.json (yazan ve denetleyen ajanlar; kurallar data/work/micro/SPEC-KIDNEY.md
//        "Dosya 2"; kaynaklar dosyanın `sources` alanında kalır, uygulamaya gitmez).
// Çıktı: public/data/kidney-nephron.json.
// Denetler (HATA: yazılmaz):
//  - sabit anahtarlar ve sıraları (tools/nephron-keys.mjs): segments 6, filtration 8, transporters 27, conc 8,
//    diuretics 10, hormones 5, clinic 10; `segments[].transporters` dağılımı SPEC'tekiyle aynı (sırasıyla)
//  - `target`: yalnız segment, filtrasyon ya da taşıyıcı anahtarları; `side`: apical | basolateral | paracellular | receptor
//  - zorunlu metinler: başlıklar; values (de, value, tr); segment (name_de, tr, facts_de; glom dışında na_de, water_de,
//    osm_de); filtrasyon (name_de, value, tr, facts_de); taşıyıcı (name_de, tr, facts_de; reseptör dışında moves_de);
//    conc (de, tr); etkiler (de, tr, target, urine_de, blood_de). İsteğe bağlı: tip, gene, protein, examples_de,
//    hormones_de, drugs_de, clinic_de (verilmişse metin / metin dizisi olmalı)
//  - sorular: dört ayrı şık, açıklama, `cat: "neph"`, Almanca karşılık (`de`: q, dört şık, explain), `show`: bir segment,
//    taşıyıcı, filtrasyon ya da etki anahtarı ya da "conc" (çıktıda `ref` olur: study.js `show`u model parçası adı sayar)
// Uyarır (UYARI: yazılır): madde sayıları (facts_de 3-6, urine_de / blood_de 2-4, values 8-10, 30-34 soru), boş `target`,
// şık uzunluğu oranları (doğru şık tek başına en uzun / en kısa olan soruların payı iki dilde %20-30; micro-build.mjs'teki
// sayımın aynısı).
// Çıktıda isteğe bağlı diziler (hormones_de, drugs_de, clinic_de) yoksa boş dizi olarak yazılır.
// Çalıştırma (app/ içinde):
//   node tools/nephron-build.mjs [girdi.json]                derle ve yaz (girdi verilmezse data/work/micro/kidney/nephron.json)
//   node tools/nephron-build.mjs [girdi.json] --check        yalnız denetle, yazma
//   node tools/nephron-build.mjs --placeholder               YER TUTUCU veri yaz (içerik hazır değilken: anahtarlar gerçek,
//                                                            metinler "geçici metin"; uygulama "Geçici içerik" çipi
//                                                            gösterir, deneme sınavı bu dosyanın sorularını almaz)
// İçerik dosyası yoksa: çıktı da yoksa (ya da kendisi yer tutucuysa) yer tutucu yazılır; gerçek bir çıktı varsa dokunulmaz.
import fs from 'node:fs';
import { SEGMENTS, FILTRATION, TRANSPORTERS, CONC, EFFECTS, VALUES, TITLE, SIDES, keysOf, targetKeys, refKeys } from './nephron-keys.mjs';

const args = process.argv.slice(2), flags = args.filter(a => a.startsWith('--')), files = args.filter(a => !a.startsWith('--'));
const CHECK = flags.includes('--check'), PLACEHOLDER = flags.includes('--placeholder');
if (flags.some(f => !['--check', '--placeholder'].includes(f)) || files.length > 1 || (CHECK && PLACEHOLDER)) {
  console.error('Kullanım: node tools/nephron-build.mjs [girdi.json] [--check | --placeholder]'); process.exit(1);
}
const IN = files[0] || '../data/work/micro/kidney/nephron.json', OUT = 'public/data/kidney-nephron.json';
const today = new Date().toISOString().slice(0, 10);
const write = d => { fs.writeFileSync(OUT, JSON.stringify(d)); console.log(`yazıldı: ${OUT} (${(JSON.stringify(d).length / 1024).toFixed(0)} KB)`); };

// --- anahtar tablolarının kendi tutarlılığı (nephron-keys.mjs yanlış düzenlenirse burada durur) ---
{
  const T = keysOf(TRANSPORTERS), used = new Set(SEGMENTS.flatMap(s => s[2]));
  const groups = [keysOf(SEGMENTS), keysOf(FILTRATION), T, ...Object.values(EFFECTS).map(keysOf)], all = groups.flat();
  const dup = all.filter((k, i) => all.indexOf(k) !== i), stray = [...used].filter(k => !T.includes(k)), unused = T.filter(k => !used.has(k));
  const badTarget = Object.values(EFFECTS).flat().flatMap(e => e[2]).filter(k => !targetKeys().has(k));
  if (dup.length || stray.length || unused.length || badTarget.length || all.includes('conc')) {
    console.error(`nephron-keys.mjs tutarsız: yinelenen ${dup}, taşıyıcı listesinde olmayan ${stray}, hiçbir segmentte geçmeyen ${unused}, geçersiz hedef ${badTarget}`); process.exit(1);
  }
}

// --- yer tutucu veri: SPEC anahtarlarıyla, geçici metinlerle (son biçimde) ---
function placeholderData() {
  const tr = de => `Geçici metin: "${de}" için açıklama içerik hazır olunca gelecek.`;
  const facts = ['Platzhalter: Die Prüfungsfakten folgen.', 'Platzhalter: zweiter Punkt.', 'Platzhalter: dritter Punkt.'];
  const effect = ([key, de, target, examples_de]) => ({ key, de, ...(examples_de ? { examples_de } : {}), target, tr: tr(de),
    urine_de: ['Platzhalter: Befund im Urin.', 'Platzhalter: zweiter Befund.'], blood_de: ['Platzhalter: Befund im Blut.', 'Platzhalter: zweiter Befund.'] });
  return {
    v: 1, date: today, source: 'YER TUTUCU (tools/nephron-build.mjs --placeholder): içerik data/work/micro/kidney/nephron.json hazır olunca yeniden derlenecek', placeholder: true,
    title_de: TITLE.de, title_tr: TITLE.tr,
    values: VALUES.map(de => ({ de, value: 'Platzhalter', tr: 'Geçici metin.' })),
    segments: SEGMENTS.map(([key, name_de, transporters]) => ({ key, name_de, tr: tr(name_de), facts_de: facts,
      na_de: 'Platzhalter (Na⁺-Anteil)', water_de: 'Platzhalter (Wasseranteil)', osm_de: 'Platzhalter (Osmolalität)',
      hormones_de: ['Platzhalter: Hormon.'], drugs_de: ['Platzhalter: Pharmakon.'], transporters })),
    filtration: FILTRATION.map(([key, name_de]) => ({ key, name_de, value: 'Platzhalter', tr: tr(name_de), facts_de: facts })),
    transporters: TRANSPORTERS.map(([key, name_de, protein, side]) => ({ key, name_de, ...(protein ? { protein } : {}), side,
      ...(side === 'receptor' ? {} : { moves_de: 'Platzhalter: was transportiert wird.' }), tr: tr(name_de), facts_de: facts,
      drugs_de: ['Platzhalter: Pharmakon.'], clinic_de: ['Platzhalter: Klinik.'] })),
    conc: CONC.map(([key, de]) => ({ key, de, tr: tr(de) })),
    ...Object.fromEntries(Object.entries(EFFECTS).map(([k, list]) => [k, list.map(effect)])),
    quiz: ['pt', 'nkcc2', 'conc', 'loop'].map((ref, i) => ({
      q: `Geçici soru ${i + 1} (Nefron): bu yer tutucu soruda işaretlenmesi gereken şık hangisidir?`,
      options: ['Doğru şık (geçici)', 'Yanlış şık A', 'Yanlış şık B', 'Yanlış şık C'],
      explain: 'Geçici açıklama: gerçek sorular içerik hazır olunca gelecek.', cat: 'neph', ref,
      de: { q: `Platzhalterfrage ${i + 1} (Nephron): Welche Option ist in dieser Platzhalterfrage anzukreuzen?`,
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
// zorunlu metin dizisi (en az bir madde) ve önerilen madde sayısı; isteğe bağlı metin / metin dizisi
const facts = (x, f, id, lo, hi) => { need(strs(x[f]) && x[f].length > 0, `${id}: ${f} yok, dizi değil ya da boş madde var`); if (strs(x[f]) && x[f].length) hint(x[f].length >= lo && x[f].length <= hi, `${id}: ${f} ${x[f].length} madde (beklenen ${lo}-${hi})`); };
const optStr = (x, f, id) => need(x[f] === undefined || str(x[f]), `${id}: ${f} boş ya da metin değil`);
const optList = (x, f, id) => need(x[f] === undefined || strs(x[f]), `${id}: ${f} dizi değil ya da boş madde var`);

need(str(N.title_de) && str(N.title_tr), 'title_de / title_tr eksik');
for (const k of ['values', 'segments', 'filtration', 'transporters', 'conc', ...Object.keys(EFFECTS), 'quiz']) need(Array.isArray(N[k]), `${k} dizisi yok`);

// değer tablosu
for (const [i, r] of list('values').entries()) need(str(r.de) && str(r.value) && str(r.tr), `values ${i + 1}: de / value / tr eksik`);
hint(list('values').length >= 8 && list('values').length <= 10, `values: ${list('values').length} satır (SPEC: 8-10)`);

// segmentler
sameKeys(list('segments').map(x => x.key), keysOf(SEGMENTS), 'segments');
for (const x of list('segments')) {
  const S = SEGMENTS.find(s => s[0] === x.key); if (!S) continue;
  const id = `segment ${x.key}`;
  need(str(x.name_de) && str(x.tr), `${id}: name_de ya da tr eksik`);
  facts(x, 'facts_de', id, 3, 6);
  for (const f of ['na_de', 'water_de', 'osm_de']) { if (x.key === 'glom') optStr(x, f, id); else need(str(x[f]), `${id}: ${f} eksik`); }
  optList(x, 'hormones_de', id); optList(x, 'drugs_de', id); optStr(x, 'tip', id);
  need(Array.isArray(x.transporters), `${id}: transporters dizisi yok`);
  if (Array.isArray(x.transporters)) sameKeys(x.transporters, S[2], `${id}: transporters (SPEC'teki dağılım)`);
}
// filtrasyon
sameKeys(list('filtration').map(x => x.key), keysOf(FILTRATION), 'filtration');
for (const x of list('filtration')) {
  const id = `filtrasyon ${x.key}`;
  need(str(x.name_de) && str(x.value) && str(x.tr), `${id}: name_de / value / tr eksik`);
  facts(x, 'facts_de', id, 3, 6); optStr(x, 'tip', id);
}
// taşıyıcılar
sameKeys(list('transporters').map(x => x.key), keysOf(TRANSPORTERS), 'transporters');
for (const x of list('transporters')) {
  const id = `taşıyıcı ${x.key}`;
  need(str(x.name_de) && str(x.tr), `${id}: name_de ya da tr eksik`);
  need(SIDES.includes(x.side), `${id}: side "${x.side}" (beklenen ${SIDES.join(' | ')})`);
  if (x.side === 'receptor') optStr(x, 'moves_de', id); else need(str(x.moves_de), `${id}: moves_de eksik`);
  facts(x, 'facts_de', id, 3, 6);
  optStr(x, 'protein', id); optStr(x, 'gene', id); optStr(x, 'tip', id); optList(x, 'drugs_de', id); optList(x, 'clinic_de', id);
}
// yoğunlaştırma adımları
sameKeys(list('conc').map(x => x.key), keysOf(CONC), 'conc');
for (const x of list('conc')) { need(str(x.de) && str(x.tr), `conc ${x.key}: de ya da tr eksik`); optStr(x, 'tip', `conc ${x.key}`); }
// etkiler: diüretikler, hormonlar, klinik
const TARGETS = targetKeys();
for (const [group, keys] of Object.entries(EFFECTS)) {
  sameKeys(list(group).map(x => x.key), keysOf(keys), group);
  for (const x of list(group)) {
    const id = `${group} ${x.key}`;
    need(str(x.de) && str(x.tr), `${id}: de ya da tr eksik`);
    need(Array.isArray(x.target), `${id}: target dizisi yok`);
    if (Array.isArray(x.target)) {
      const bad = x.target.filter(k => !TARGETS.has(k));
      need(!bad.length, `${id}: target içinde bilinmeyen anahtar: ${bad.join(', ')} (yalnız segment, filtrasyon ya da taşıyıcı anahtarı)`);
      need(new Set(x.target).size === x.target.length, `${id}: target içinde yinelenen anahtar`);
      hint(x.target.length > 0, `${id}: target boş (sahnede hiçbir şey işaretlenmez)`);
    }
    facts(x, 'urine_de', id, 2, 4); facts(x, 'blood_de', id, 2, 4);
    optStr(x, 'examples_de', id); optStr(x, 'tip', id);
    if (group === 'diuretics') hint(str(x.examples_de), `${id}: examples_de yok`);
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
  need(q.cat === 'neph', `${id}: cat "${q.cat}" (beklenen "neph")`);
  const okDe = q.de && str(q.de.q) && Array.isArray(q.de.options) && q.de.options.length === 4 && q.de.options.every(str);
  need(okDe, `${id}: Almanca karşılık (de.q, de.options: dört şık) eksik`);
  if (okDe) { need(new Set(q.de.options).size === 4, `${id}: yinelenen Almanca şık`); need(str(q.de.explain), `${id}: Almanca açıklama yok`); }
  need(q.show !== undefined && REFS.has(q.show), `${id}: show "${q.show}" bir segment, taşıyıcı, filtrasyon ya da etki anahtarı (ya da "conc") değil`);
  if (ok) { if (uniq(q.options, Math.max)) count.long++; if (uniq(q.options, Math.min)) count.short++; }
  if (okDe) { if (uniq(q.de.options, Math.max)) count.longDe++; if (uniq(q.de.options, Math.min)) count.shortDe++; }
  const { show, ...rest } = q;
  return show !== undefined ? { ...rest, ref: show } : rest;
});
need(new Set(quizIn.map(q => q.q)).size === quizIn.length, 'yinelenen soru metni');
const n = quizIn.length, lo = n * 0.2, hi = n * 0.3;
hint(n >= 30 && n <= 34, `${n} soru (SPEC: 30-34)`);
console.log(`nefron: ${list('segments').length} segment, ${list('filtration').length} filtrasyon öğesi, ${list('transporters').length} taşıyıcı, ${list('conc').length} yoğunlaştırma adımı, ${Object.keys(EFFECTS).map(k => `${list(k).length} ${k}`).join(', ')}, ${list('values').length} değer, ${n} soru`);
console.log(`  doğru şık tek başına en uzun: TR ${count.long}, DE ${count.longDe}; tek başına en kısa: TR ${count.short}, DE ${count.shortDe} (hedef her biri ${Math.ceil(lo)}-${Math.floor(hi)}: toplamın %20-30'u)`);
for (const [k, v] of Object.entries(count)) hint(v >= lo && v <= hi, `şık uzunluğu: ${k} = ${v} (hedef ${Math.ceil(lo)}-${Math.floor(hi)})`);

if (warn.length) console.warn('UYARI:\n - ' + warn.join('\n - '));
if (errs.length) { console.error('HATA:\n - ' + errs.join('\n - ')); process.exit(1); }
if (CHECK) { console.log('denetim tamam (yazılmadı)'); process.exit(0); }
// isteğe bağlı diziler boş dizi olarak yazılır (sekme kodu her kayıtta aynı alanları bulur)
const fill = (x, ...fs_) => { const o = { ...x }; for (const f of fs_) o[f] ||= []; return o; };
write({ v: 1, date: today, source: 'data/work/micro/kidney/nephron.json (yazan ve denetleyen ajanlar; kaynak listesi o dosyada)',
  title_de: N.title_de, title_tr: N.title_tr, values: N.values,
  segments: N.segments.map(x => fill(x, 'hormones_de', 'drugs_de')), filtration: N.filtration,
  transporters: N.transporters.map(x => fill(x, 'drugs_de', 'clinic_de')), conc: N.conc,
  ...Object.fromEntries(Object.keys(EFFECTS).map(k => [k, N[k]])), quiz });
