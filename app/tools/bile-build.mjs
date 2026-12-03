// Karaciğerin "Safra" (fizyoloji) sekmesinin verisi (Mikro modu, #m=micro:liver:bili; src/liver-bile.js okur): bilirubin
// metabolizması (öğeler ve 8 adımlık yol), safra asitleri ve enterohepatik dolaşım (öğeler ve 6 adımlık halka), ikter
// türleri (laboratuvar tablosuyla) ve safra asidi bozuklukları, sorular.
// Girdi: data/work/micro/liver/bile.json (yazan ve denetleyen ajanlar; kurallar data/work/micro/SPEC-LIVER-BILE.md; kaynaklar
//        dosyanın `sources` alanında kalır, uygulamaya gitmez).
// Çıktı: public/data/liver-bile.json.
// Denetler (HATA: yazılmaz):
//  - sabit anahtarlar ve sıraları (tools/bile-keys.mjs): bilirubin 11, path 8, acids 11, cycle 6, jaundice 10, bileacid 5;
//    anahtar alanlarının çakışmaması (bilirubin, acids, jaundice, bileacid birbirinden; path ve cycle kendi alanında)
//  - `target`: yalnız bilirubin ya da acids anahtarları (yinelenmeden)
//  - zorunlu metinler: başlıklar; values (de, value, tr); bilirubin / acids (name_de, value, tr, facts_de); path (de, tr,
//    where, form); cycle (de, tr, where, amount: metin, boş olabilir); jaundice (de, tr, target, type, lab, lab_de,
//    clinic_de); bileacid (de, tr, target, effect_de). İsteğe bağlı: tip (Türkçe; verilmişse metin olmalı)
//  - izinli değerler: path[].form (heme | biliverdin | ucb | cb | ubg | stercobilin), jaundice[].type (pre | intra | post),
//    jaundice[].lab (beş alan: ucb / cb n | up | up2; urine_bili neg | pos; urine_ubg n | up | down | none | var;
//    stool normal | dark | pale)
//  - sorular: dört ayrı şık, açıklama, `cat: "bili"`, Almanca karşılık (`de`: q, dört şık, explain), `show`: bir bilirubin,
//    acids, jaundice ya da bileacid anahtarı ya da "path" / "cycle" (çıktıda `ref` olur: study.js `show`u model parçası adı
//    sayar)
// Uyarır (UYARI: yazılır): madde sayıları (facts_de 3-6, lab_de / clinic_de 2-4, effect_de 3-5, values 8-10, 28-32 soru),
// hedef sayısı (1-3), ikterin hedefi safra asidi öğesiyse ya da safra asidi bozukluğunun hedefi bilirubin öğesiyse (o etkinin
// sahnesinde işaretlenmez), şık uzunluğu oranları (doğru şık tek başına en uzun / en kısa olan soruların payı iki dilde
// %20-30; micro-build.mjs ve breath-build.mjs'teki sayımın aynısı). Konu dağılımını yazar (SPEC: bilirubin ca. 9, safra
// asitleri ca. 8, ikter ca. 9, bozukluklar ca. 4).
// Çalıştırma (app/ içinde):
//   node tools/bile-build.mjs [girdi.json]                derle ve yaz (girdi verilmezse data/work/micro/liver/bile.json)
//   node tools/bile-build.mjs [girdi.json] --check        yalnız denetle, yazma
//   node tools/bile-build.mjs --placeholder               YER TUTUCU veri yaz (içerik hazır değilken: anahtarlar gerçek,
//                                                         metinler "geçici metin"; uygulama "Geçici içerik" çipi gösterir,
//                                                         deneme sınavı bu dosyanın sorularını almaz)
// İçerik dosyası yoksa: çıktı da yoksa (ya da kendisi yer tutucuysa) yer tutucu yazılır; gerçek bir çıktı varsa dokunulmaz.
import fs from 'node:fs';
import { PATH, CYCLE, PARTS, EFFECTS, VALUES, TITLE, FORMS, TYPES, LAB, keysOf, targetKeys, refKeys } from './bile-keys.mjs';

const args = process.argv.slice(2), flags = args.filter(a => a.startsWith('--')), files = args.filter(a => !a.startsWith('--'));
const CHECK = flags.includes('--check'), PLACEHOLDER = flags.includes('--placeholder');
if (flags.some(f => !['--check', '--placeholder'].includes(f)) || files.length > 1 || (CHECK && PLACEHOLDER)) {
  console.error('Kullanım: node tools/bile-build.mjs [girdi.json] [--check | --placeholder]'); process.exit(1);
}
const IN = files[0] || '../data/work/micro/liver/bile.json', OUT = 'public/data/liver-bile.json';
const today = new Date().toISOString().slice(0, 10);
const write = d => { fs.writeFileSync(OUT, JSON.stringify(d)); console.log(`yazıldı: ${OUT} (${(JSON.stringify(d).length / 1024).toFixed(0)} KB)`); };

// --- anahtar tablolarının kendi tutarlılığı (bile-keys.mjs yanlış düzenlenirse burada durur) ---
{
  const all = [...Object.values(PARTS), ...Object.values(EFFECTS)].flatMap(keysOf), P = keysOf(PATH), C = keysOf(CYCLE);
  const dupOf = a => a.filter((k, i) => a.indexOf(k) !== i);
  const badTarget = Object.values(EFFECTS).flat().flatMap(e => e[2]).filter(k => !targetKeys().has(k));
  const badForm = PATH.filter(p => !FORMS.includes(p[3])).map(p => p[0]);
  const badLab = EFFECTS.jaundice.filter(j => !TYPES.includes(j[3]) || Object.keys(LAB).some(f => !LAB[f].includes(j[4]?.[f]))).map(j => j[0]);
  if (dupOf(all).length || dupOf(P).length || dupOf(C).length || badTarget.length || badForm.length || badLab.length || ['path', 'cycle'].some(k => all.includes(k))) {
    console.error(`bile-keys.mjs tutarsız: yinelenen ${dupOf(all)} / ${dupOf(P)} (path) / ${dupOf(C)} (cycle), geçersiz hedef ${badTarget}, biçim ${badForm}, tür / lab ${badLab}`); process.exit(1);
  }
}

// --- yer tutucu veri: SPEC anahtarlarıyla, geçici metinlerle (son biçimde) ---
function placeholderData() {
  const tr = de => `Geçici metin: "${de}" için açıklama içerik hazır olunca gelecek.`;
  const facts = ['Platzhalter: Die Prüfungsfakten folgen.', 'Platzhalter: zweiter Punkt.', 'Platzhalter: dritter Punkt.'];
  const part = ([key, name_de, value]) => ({ key, name_de, value, tr: tr(name_de), facts_de: facts });
  return {
    v: 1, date: today, source: 'YER TUTUCU (tools/bile-build.mjs --placeholder): içerik data/work/micro/liver/bile.json hazır olunca yeniden derlenecek', placeholder: true,
    title_de: TITLE.de, title_tr: TITLE.tr,
    values: VALUES.map(de => ({ de, value: 'Platzhalter', tr: 'Geçici metin.' })),
    bilirubin: PARTS.bilirubin.map(part),
    path: PATH.map(([key, de, where, form]) => ({ key, de, tr: tr(de), where, form })),
    acids: PARTS.acids.map(part),
    cycle: CYCLE.map(([key, de, where, amount]) => ({ key, de, tr: tr(de), where, amount })),
    jaundice: EFFECTS.jaundice.map(([key, de, target, type, lab]) => ({ key, de, target, tr: tr(de), type, lab,
      lab_de: ['Platzhalter: Laborbefund.', 'Platzhalter: zweiter Befund.'], clinic_de: ['Platzhalter: Klinik.', 'Platzhalter: Therapie.'] })),
    bileacid: EFFECTS.bileacid.map(([key, de, target]) => ({ key, de, target, tr: tr(de),
      effect_de: ['Platzhalter: Mechanismus.', 'Platzhalter: Folge.', 'Platzhalter: Labor und Klinik.'] })),
    quiz: ['ucb', 'cycle', 'gilbert', 'resection'].map((ref, i) => ({
      q: `Geçici soru ${i + 1} (Safra): bu yer tutucu soruda işaretlenmesi gereken şık hangisidir?`,
      options: ['Doğru şık (geçici)', 'Yanlış şık A', 'Yanlış şık B', 'Yanlış şık C'],
      explain: 'Geçici açıklama: gerçek sorular içerik hazır olunca gelecek.', cat: 'bili', ref,
      de: { q: `Platzhalterfrage ${i + 1} (Galle): Welche Option ist in dieser Platzhalterfrage anzukreuzen?`,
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
// metin dizisi: en az bir madde; önerilen madde sayısı lo-hi
const facts = (x, f, id, lo, hi) => {
  need(strs(x[f]) && x[f].length > 0, `${id}: ${f} yok, dizi değil, boş ya da boş madde var`);
  if (strs(x[f]) && x[f].length) hint(x[f].length >= lo && x[f].length <= hi, `${id}: ${f} ${x[f].length} madde (beklenen ${lo}-${hi})`);
};
const optStr = (x, f, id) => need(x[f] === undefined || str(x[f]), `${id}: ${f} boş ya da metin değil`);

need(str(N.title_de) && str(N.title_tr), 'title_de / title_tr eksik');
for (const k of ['values', 'bilirubin', 'path', 'acids', 'cycle', ...Object.keys(EFFECTS), 'quiz']) need(Array.isArray(N[k]), `${k} dizisi yok`);

// değer tablosu
for (const [i, r] of list('values').entries()) need(str(r.de) && str(r.value) && str(r.tr), `values ${i + 1}: de / value / tr eksik`);
hint(list('values').length >= 8 && list('values').length <= 10, `values: ${list('values').length} satır (SPEC: 8-10)`);

// bilirubin ve safra asidi öğeleri: sahnede tıklanabilir
for (const [group, keys] of Object.entries(PARTS)) {
  sameKeys(list(group).map(x => x.key), keysOf(keys), group);
  for (const x of list(group)) {
    const id = `${group} ${x.key}`;
    need(str(x.name_de) && str(x.value) && str(x.tr), `${id}: name_de / value / tr eksik`);
    facts(x, 'facts_de', id, 3, 6); optStr(x, 'tip', id);
  }
}
// bilirubinin yolu (sırayla): yer ve biçim
sameKeys(list('path').map(x => x.key), keysOf(PATH), 'path');
for (const x of list('path')) {
  const id = `path ${x.key}`;
  need(str(x.de) && str(x.tr), `${id}: de ya da tr eksik`);
  need(str(x.where), `${id}: where eksik (kısa yer adı, Almanca)`);
  need(FORMS.includes(x.form), `${id}: form "${x.form}" izinli değil (${FORMS.join(' | ')})`);
  optStr(x, 'tip', id);
}
// safra asitlerinin dolaşımı (sırayla): yer ve miktar (miktar bilinmiyorsa "")
sameKeys(list('cycle').map(x => x.key), keysOf(CYCLE), 'cycle');
for (const x of list('cycle')) {
  const id = `cycle ${x.key}`;
  need(str(x.de) && str(x.tr), `${id}: de ya da tr eksik`);
  need(str(x.where), `${id}: where eksik (kısa yer adı, Almanca)`);
  need(typeof x.amount === 'string', `${id}: amount metin değil (bilinmiyorsa "")`);
  optStr(x, 'tip', id);
}
// etkiler: ikter (tür, laboratuvar tablosu) ve safra asidi bozuklukları
const TARGETS = targetKeys(), BIL = new Set(keysOf(PARTS.bilirubin)), ACI = new Set(keysOf(PARTS.acids));
for (const [group, keys] of Object.entries(EFFECTS)) {
  sameKeys(list(group).map(x => x.key), keysOf(keys), group);
  for (const x of list(group)) {
    const id = `${group} ${x.key}`;
    need(str(x.de) && str(x.tr), `${id}: de ya da tr eksik`);
    need(Array.isArray(x.target), `${id}: target dizisi yok`);
    if (Array.isArray(x.target)) {
      const bad = x.target.filter(k => !TARGETS.has(k));
      need(!bad.length, `${id}: target içinde bilinmeyen anahtar: ${bad.join(', ')} (yalnız bilirubin ya da acids anahtarı)`);
      need(new Set(x.target).size === x.target.length, `${id}: target içinde yinelenen anahtar`);
      hint(x.target.length >= 1 && x.target.length <= 3, `${id}: target ${x.target.length} anahtar (SPEC: 1-3; boşsa sahnede hiçbir şey işaretlenmez)`);
      const other = x.target.filter(k => (group === 'jaundice' ? ACI : BIL).has(k));
      hint(!other.length, `${id}: target ${other.join(', ')} öbür sahnenin öğesi (${group === 'jaundice' ? 'ikter Bilirubin' : 'safra asidi bozukluğu Gallensäuren'} sahnesinde gösterilir: işaretlenmez, yalnız kartta çip)`);
    }
    if (group === 'jaundice') {
      need(TYPES.includes(x.type), `${id}: type "${x.type}" izinli değil (${TYPES.join(' | ')})`);
      const lab = x.lab && typeof x.lab === 'object' ? x.lab : null;
      need(!!lab, `${id}: lab nesnesi yok`);
      if (lab) {
        for (const [f, ok] of Object.entries(LAB)) need(ok.includes(lab[f]), `${id}: lab.${f} "${lab[f]}" izinli değil (${ok.join(' | ')})`);
        const extra = Object.keys(lab).filter(f => !LAB[f]); need(!extra.length, `${id}: lab içinde bilinmeyen alan: ${extra.join(', ')}`);
      }
      facts(x, 'lab_de', id, 2, 4); facts(x, 'clinic_de', id, 2, 4);
    } else facts(x, 'effect_de', id, 3, 5);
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
  need(q.cat === 'bili', `${id}: cat "${q.cat}" (beklenen "bili")`);
  const okDe = q.de && str(q.de.q) && Array.isArray(q.de.options) && q.de.options.length === 4 && q.de.options.every(str);
  need(okDe, `${id}: Almanca karşılık (de.q, de.options: dört şık) eksik`);
  if (okDe) { need(new Set(q.de.options).size === 4, `${id}: yinelenen Almanca şık`); need(str(q.de.explain), `${id}: Almanca açıklama yok`); }
  need(q.show !== undefined && REFS.has(q.show), `${id}: show "${q.show}" bir bilirubin, acids, jaundice ya da bileacid anahtarı (ya da "path" / "cycle") değil`);
  if (ok) { if (uniq(q.options, Math.max)) count.long++; if (uniq(q.options, Math.min)) count.short++; }
  if (okDe) { if (uniq(q.de.options, Math.max)) count.longDe++; if (uniq(q.de.options, Math.min)) count.shortDe++; }
  const { show, ...rest } = q;
  return show !== undefined ? { ...rest, ref: show } : rest;
});
need(new Set(quizIn.map(q => q.q)).size === quizIn.length, 'yinelenen soru metni');
const n = quizIn.length, lo = n * 0.2, hi = n * 0.3;
hint(n >= 28 && n <= 32, `${n} soru (SPEC: 28-32)`);
console.log(`safra: ${Object.keys(PARTS).map(k => `${list(k).length} ${k}`).join(', ')}, ${list('path').length} path, ${list('cycle').length} cycle, ${Object.keys(EFFECTS).map(k => `${list(k).length} ${k}`).join(', ')}, ${list('values').length} değer, ${n} soru`);
console.log(`  doğru şık tek başına en uzun: TR ${count.long}, DE ${count.longDe}; tek başına en kısa: TR ${count.short}, DE ${count.shortDe} (hedef her biri ${Math.ceil(lo)}-${Math.floor(hi)}: toplamın %20-30'u)`);
for (const [k, v] of Object.entries(count)) hint(v >= lo && v <= hi, `şık uzunluğu: ${k} = ${v} (hedef ${Math.ceil(lo)}-${Math.floor(hi)})`);
const perRef = {}; for (const q of quizIn) perRef[q.show] = (perRef[q.show] || 0) + 1;
console.log('  gösterilen anahtar başına soru: ' + Object.entries(perRef).map(([k, v]) => `${k} ${v}`).join(', '));
const topic = s => (s === 'path' || BIL.has(s) ? 'bilirubin' : s === 'cycle' || ACI.has(s) ? 'safra asitleri' : keysOf(EFFECTS.jaundice).includes(s) ? 'ikter' : keysOf(EFFECTS.bileacid).includes(s) ? 'bozukluklar' : '?');
const perTopic = {}; for (const q of quizIn) perTopic[topic(q.show)] = (perTopic[topic(q.show)] || 0) + 1;
console.log('  konu dağılımı: ' + Object.entries(perTopic).map(([k, v]) => `${k} ${v}`).join(', ') + ' (SPEC: bilirubin ca. 9, safra asitleri ca. 8, ikter ca. 9, bozukluklar ca. 4)');

if (warn.length) console.warn('UYARI:\n - ' + warn.join('\n - '));
if (errs.length) { console.error('HATA:\n - ' + errs.join('\n - ')); process.exit(1); }
if (CHECK) { console.log('denetim tamam (yazılmadı)'); process.exit(0); }
write({ v: 1, date: today, source: 'data/work/micro/liver/bile.json (yazan ve denetleyen ajanlar; kaynak listesi o dosyada)',
  title_de: N.title_de, title_tr: N.title_tr, values: N.values,
  bilirubin: N.bilirubin, path: N.path, acids: N.acids, cycle: N.cycle,
  ...Object.fromEntries(Object.keys(EFFECTS).map(k => [k, N[k]])), quiz });
