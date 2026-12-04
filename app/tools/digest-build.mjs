// Sindirim kanalının "Sindirim" (fizyoloji) sekmesinin verisi (Mikro modu, #m=micro:gut:digest; src/gut-digest.js okur):
// mide asidi (Belegzelle, düzenlenmesi, dört faz), sindirim salgıları ve enzimler (bir öğünün sekiz adımlık yolu), emilim,
// etkiler (asit etkileri laboratuvar tablosuyla; sindirim / emilim bozuklukları bilanço ve dışkı türüyle), sorular.
// Girdi: data/work/micro/gut/digest.json (yazan ve denetleyen ajanlar; kurallar data/work/micro/SPEC-GUT.md "Dosya 2";
//        kaynaklar dosyanın `sources` alanında kalır, uygulamaya gitmez).
// Çıktı: public/data/gut-digest.json.
// İKİ DİLLİ: her `tr` alanının yanında `en`, `title_tr` yanında `title_en`, `tip` yanında `tip_en` (her `…_tr` yanında
// `…_en`) ve her soruda `en: { q, options, explain }` zorunludur (tools/bilingual.mjs).
// Denetler (HATA: yazılmaz; her ileti grubu, anahtarı ve alanı adıyla söyler):
//  - sabit anahtarlar ve sıraları (tools/digest-keys.mjs): acid 11, phases 4, enz 10, meal 8, abs 12, acidmod 6, malabs 8;
//    anahtar alanlarının çakışmaması
//  - `target`: yalnız acid, enz ya da abs anahtarları (yinelenmeden)
//  - zorunlu metinler: başlıklar (title_de, title_tr, title_en); values (de, value, tr, en); acid / enz / abs (name_de,
//    value, tr, en, facts_de); phases (de, tr, en, share: metin, boş olabilir); meal (de, tr, en, where, carb / protein /
//    fat: metin, boş olabilir); acidmod (de, tr, en, target, lab, effect_de); malabs (de, tr, en, target, stool, loss,
//    effect_de; gain isteğe bağlı). İsteğe bağlı: tip + tip_en
//  - izinli değerler: acidmod[].lab (üç alan: acid n | up | up2 | down | down2; gastrin n | up | up2 | down; b12 n | down),
//    malabs[].stool (normal | osmotic | secretory | fatty), malabs[].loss / gain (carb, protein, fat, fatvit, b12, iron,
//    bile, water; yinelenmeden)
//  - sorular: dört ayrı şık, açıklama, `cat: "dig"`, Almanca ve İngilizce karşılık (`de`, `en`: q, dört şık, explain),
//    `show`: bir acid, enz, abs, acidmod ya da malabs anahtarı ya da "phases" / "meal" (çıktıda `ref` olur: study.js
//    `show`u model parçası adı sayar)
// Uyarır (UYARI: yazılır): madde sayıları (facts_de 3-6, effect_de 3-5, values 8-10, 34-38 soru), hedef sayısı (1-3),
// asit etkisinin hedefi acid dışındaysa ya da bozukluğun hedefleri iki ayrı sahnedense (o etkinin sahnesinde
// işaretlenmez), kayıp ve kazancın ikisi de boşsa, İngilizce alan Türkçesiyle aynıysa ya da Türkçe harf taşıyorsa, şık
// uzunluğu oranları (doğru şık tek başına en uzun / en kısa olan soruların payı TR, DE ve EN için ayrı ayrı %20-30).
// Konu dağılımını yazar (SPEC: mide asidi ca. 10, salgılar ve enzimler ca. 9, emilim ca. 10, etkiler ca. 8).
// Çalıştırma (app/ içinde):
//   node tools/digest-build.mjs [girdi.json]                derle ve yaz (girdi verilmezse data/work/micro/gut/digest.json)
//   node tools/digest-build.mjs [girdi.json] --check        yalnız denetle, yazma
//   node tools/digest-build.mjs --placeholder               YER TUTUCU veri yaz (içerik hazır değilken: anahtarlar gerçek,
//                                                           metinler "geçici metin" / "Temporary text"; uygulama "Geçici
//                                                           içerik" çipi gösterir, deneme sınavı bu dosyanın sorularını almaz)
// İçerik dosyası yoksa: çıktı da yoksa (ya da kendisi yer tutucuysa) yer tutucu yazılır; gerçek bir çıktı varsa dokunulmaz.
import fs from 'node:fs';
import { PARTS, STEPS, EFFECTS, VALUES, TITLE, LAB, STOOL, LOSS, keysOf, targetKeys, refKeys } from './digest-keys.mjs';
import { bilingual, questionEn } from './bilingual.mjs';

const args = process.argv.slice(2), flags = args.filter(a => a.startsWith('--')), files = args.filter(a => !a.startsWith('--'));
const CHECK = flags.includes('--check'), PLACEHOLDER = flags.includes('--placeholder');
if (flags.some(f => !['--check', '--placeholder'].includes(f)) || files.length > 1 || (CHECK && PLACEHOLDER)) {
  console.error('Kullanım: node tools/digest-build.mjs [girdi.json] [--check | --placeholder]'); process.exit(1);
}
const IN = files[0] || '../data/work/micro/gut/digest.json', OUT = 'public/data/gut-digest.json';
const today = new Date().toISOString().slice(0, 10);
const write = d => { fs.writeFileSync(OUT, JSON.stringify(d)); console.log(`yazıldı: ${OUT} (${(JSON.stringify(d).length / 1024).toFixed(0)} KB)`); };
const GROUPS = [...Object.keys(PARTS), ...Object.keys(STEPS), ...Object.keys(EFFECTS)];   // veri alanı adları

// --- anahtar tablolarının kendi tutarlılığı (digest-keys.mjs yanlış düzenlenirse burada durur) ---
{
  const all = [...Object.values(PARTS), ...Object.values(STEPS), ...Object.values(EFFECTS)].flatMap(keysOf);
  const dup = all.filter((k, i) => all.indexOf(k) !== i);
  const badTarget = Object.values(EFFECTS).flat().flatMap(e => e[2]).filter(k => !targetKeys().has(k));
  const badLab = EFFECTS.acidmod.filter(a => Object.keys(LAB).some(f => !LAB[f].includes(a[3]?.[f]))).map(a => a[0]);
  const badBal = EFFECTS.malabs.filter(m => !STOOL.includes(m[3]) || [...m[4], ...(m[5] || [])].some(s => !LOSS.includes(s))).map(m => m[0]);
  const reserved = all.filter(k => GROUPS.includes(k) || ['acid', 'enz', 'abs', 'mod'].includes(k));   // görünüm ve alan adları anahtar olamaz
  if (dup.length || badTarget.length || badLab.length || badBal.length || reserved.length) {
    console.error(`digest-keys.mjs tutarsız: yinelenen ${dup}, geçersiz hedef ${badTarget}, lab ${badLab}, dışkı / bilanço ${badBal}, ayrılmış ad ${reserved}`); process.exit(1);
  }
}

// --- yer tutucu veri: SPEC anahtarlarıyla, geçici metinlerle (son biçimde, iki dilli) ---
function placeholderData() {
  const tr = de => `Geçici metin: "${de}" için açıklama içerik hazır olunca gelecek.`;
  const en = de => `Temporary text: the description of "${de}" will follow once the content is ready.`;
  const facts = ['Platzhalter: Die Prüfungsfakten folgen.', 'Platzhalter: zweiter Punkt.', 'Platzhalter: dritter Punkt.'];
  const effect = ['Platzhalter: Mechanismus.', 'Platzhalter: Folge.', 'Platzhalter: Klinik, Labor und Therapie.'];
  const part = ([key, name_de, value]) => ({ key, name_de, value, tr: tr(name_de), en: en(name_de), facts_de: facts });
  return {
    v: 1, date: today, source: 'YER TUTUCU (tools/digest-build.mjs --placeholder): içerik data/work/micro/gut/digest.json hazır olunca yeniden derlenecek', placeholder: true,
    title_de: TITLE.de, title_tr: TITLE.tr, title_en: TITLE.en,
    values: VALUES.map(de => ({ de, value: 'Platzhalter', tr: 'Geçici metin.', en: 'Temporary text.' })),
    acid: PARTS.acid.map(part),
    phases: STEPS.phases.map(([key, de, share]) => ({ key, de, tr: tr(de), en: en(de), share })),
    enz: PARTS.enz.map(part),
    meal: STEPS.meal.map(([key, de, where, carb, protein, fat]) => ({ key, de, tr: tr(de), en: en(de), where, carb, protein, fat })),
    abs: PARTS.abs.map(part),
    acidmod: EFFECTS.acidmod.map(([key, de, target, lab]) => ({ key, de, target, tr: tr(de), en: en(de), lab, effect_de: effect })),
    malabs: EFFECTS.malabs.map(([key, de, target, stool, loss, gain]) => ({ key, de, target, tr: tr(de), en: en(de), stool, loss, ...(gain ? { gain } : {}), effect_de: effect })),
    quiz: ['hkatpase', 'meal', 'sglt1', 'ppi'].map((ref, i) => ({
      q: `Geçici soru ${i + 1} (Sindirim): bu yer tutucu soruda işaretlenmesi gereken şık hangisidir?`,
      options: ['Doğru şık (geçici)', 'Yanlış şık A', 'Yanlış şık B', 'Yanlış şık C'],
      explain: 'Geçici açıklama: gerçek sorular içerik hazır olunca gelecek.', cat: 'dig', ref,
      de: { q: `Platzhalterfrage ${i + 1} (Verdauung): Welche Option ist in dieser Platzhalterfrage anzukreuzen?`,
        options: ['Richtige Option (Platzhalter)', 'Falsche Option A', 'Falsche Option B', 'Falsche Option C'], explain: 'Platzhalter: Die echten Fragen folgen.' },
      en: { q: `Placeholder question ${i + 1} (digestion): which option is to be marked in this placeholder question?`,
        options: ['Correct option (placeholder)', 'Wrong option A', 'Wrong option B', 'Wrong option C'], explain: 'Placeholder: the real questions will follow.' },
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
if (!N || typeof N !== 'object' || Array.isArray(N)) { console.error(`HATA: ${IN}: en üstte bir nesne bekleniyor`); process.exit(1); }
const errs = [], warn = [];
const need = (ok, msg) => { if (!ok) errs.push(msg); };
const hint = (ok, msg) => { if (!ok) warn.push(msg); };
const str = s => typeof s === 'string' && s.trim().length > 0;
const strs = a => Array.isArray(a) && a.every(str);
const list = k => (Array.isArray(N[k]) ? N[k].filter(x => x && typeof x === 'object') : []);
const sameKeys = (got, want, what) => {
  const g = got.join(','), w = want.join(',');
  if (g === w) return;
  const miss = want.filter(k => !got.includes(k)), extra = got.filter(k => !want.includes(k));
  need(false, `${what}: anahtarlar ya da sıra farklı${miss.length ? `\n   eksik:    ${miss.join(', ')}` : ''}${extra.length ? `\n   fazla / bilinmeyen: ${extra.join(', ')}` : ''}${!miss.length && !extra.length ? '\n   (anahtarlar tam, SIRA farklı)' : ''}\n   var:      ${g}\n   beklenen: ${w}`);
};
// zorunlu dolu metin alanları: eksik olanları adıyla söyler
const req = (x, fields, id) => { const miss = fields.filter(f => !str(x[f])); need(!miss.length, `${id}: ${miss.join(', ')} eksik ya da boş`); };
// metin olması gereken ama boş olabilen alanlar
const text = (x, fields, id) => { const bad = fields.filter(f => typeof x[f] !== 'string'); need(!bad.length, `${id}: ${bad.join(', ')} metin değil (yoksa "" yaz)`); };
// metin dizisi: en az bir madde; önerilen madde sayısı lo-hi
const facts = (x, f, id, lo, hi) => {
  need(strs(x[f]) && x[f].length > 0, `${id}: ${f} yok, dizi değil, boş ya da boş madde var`);
  if (strs(x[f]) && x[f].length) hint(x[f].length >= lo && x[f].length <= hi, `${id}: ${f} ${x[f].length} madde (beklenen ${lo}-${hi})`);
};
const optStr = (x, f, id) => need(x[f] === undefined || str(x[f]), `${id}: ${f} boş ya da metin değil`);

req(N, ['title_de', 'title_tr', 'title_en'], 'başlık');
for (const k of ['values', ...GROUPS, 'quiz']) need(Array.isArray(N[k]), `${k} dizisi yok`);
{ const known = new Set(['title_de', 'title_tr', 'title_en', 'values', ...GROUPS, 'quiz', 'sources']);
  const extra = Object.keys(N).filter(k => !known.has(k)); hint(!extra.length, `bilinmeyen üst düzey alan (uygulamaya taşınmaz): ${extra.join(', ')}`); }

// değer tablosu
for (const [i, r] of list('values').entries()) req(r, ['de', 'value', 'tr', 'en'], `values ${i + 1}${str(r.de) ? ` (${r.de})` : ''}`);
hint(list('values').length >= 8 && list('values').length <= 10, `values: ${list('values').length} satır (SPEC: 8-10)`);

// tıklanabilir öğeler: mide asidi, salgılar ve enzimler, emilim
for (const [group, keys] of Object.entries(PARTS)) {
  sameKeys(list(group).map(x => x.key), keysOf(keys), group);
  for (const x of list(group)) {
    const id = `${group} ${x.key}`;
    req(x, ['name_de', 'value', 'tr', 'en'], id);
    facts(x, 'facts_de', id, 3, 6); optStr(x, 'tip', id); optStr(x, 'tip_en', id);
  }
}
// mide salgısının fazları (sırayla): pay (bilinmiyorsa "")
sameKeys(list('phases').map(x => x.key), keysOf(STEPS.phases), 'phases');
for (const x of list('phases')) { const id = `phases ${x.key}`; req(x, ['de', 'tr', 'en'], id); text(x, ['share'], id); optStr(x, 'tip', id); optStr(x, 'tip_en', id); }
// bir öğünün yolu (sırayla): yer ve üç besin (o adımda bir şey olmuyorsa "")
sameKeys(list('meal').map(x => x.key), keysOf(STEPS.meal), 'meal');
for (const x of list('meal')) {
  const id = `meal ${x.key}`;
  req(x, ['de', 'tr', 'en', 'where'], id); text(x, ['carb', 'protein', 'fat'], id); optStr(x, 'tip', id); optStr(x, 'tip_en', id);
  for (const f of ['carb', 'protein', 'fat']) if (typeof x[f] === 'string') hint([...x[f]].length <= 60, `${id}: ${f} ${[...x[f]].length} karakter (çok kısa olmalı: sahnede besinin yanına yazılır)`);
}
// etkiler: asit etkileri (laboratuvar tablosu) ve sindirim / emilim bozuklukları (dışkı türü, bilanço)
const TARGETS = targetKeys();
const groupOf = k => Object.keys(PARTS).find(g => keysOf(PARTS[g]).includes(k));
for (const [group, keys] of Object.entries(EFFECTS)) {
  sameKeys(list(group).map(x => x.key), keysOf(keys), group);
  for (const x of list(group)) {
    const id = `${group} ${x.key}`;
    req(x, ['de', 'tr', 'en'], id);
    need(Array.isArray(x.target), `${id}: target dizisi yok`);
    if (Array.isArray(x.target)) {
      const bad = x.target.filter(k => !TARGETS.has(k));
      need(!bad.length, `${id}: target içinde bilinmeyen anahtar: ${bad.join(', ')} (yalnız acid, enz ya da abs anahtarı)`);
      need(new Set(x.target).size === x.target.length, `${id}: target içinde yinelenen anahtar`);
      hint(x.target.length >= 1 && x.target.length <= 3, `${id}: target ${x.target.length} anahtar (SPEC: 1-3; boşsa sahnede hiçbir şey işaretlenmez)`);
      const good = x.target.filter(k => TARGETS.has(k));
      if (group === 'acidmod') {
        const other = good.filter(k => groupOf(k) !== 'acid');
        hint(!other.length, `${id}: target ${other.join(', ')} mide asidi (acid) öğesi değil (asit etkisi Magensäure sahnesinde gösterilir: orada işaretlenmez, yalnız kartta çip)`);
      } else {
        const gs = [...new Set(good.map(groupOf))];
        hint(!gs.includes('acid'), `${id}: target ${good.filter(k => groupOf(k) === 'acid').join(', ')} mide asidi (acid) öğesi (bozukluk Verdauung ya da Resorption sahnesinde gösterilir)`);
        hint(gs.filter(g => g !== 'acid').length <= 1, `${id}: target iki ayrı sahneden (${good.map(k => `${k}: ${groupOf(k)}`).join(', ')}): sahne ilk hedefe göre seçilir, öbür sahnenin öğesi yalnız kartta çip olur`);
      }
    }
    if (group === 'acidmod') {
      const lab = x.lab && typeof x.lab === 'object' && !Array.isArray(x.lab) ? x.lab : null;
      need(!!lab, `${id}: lab nesnesi yok ({ acid, gastrin, b12 })`);
      if (lab) {
        for (const [f, ok] of Object.entries(LAB)) need(ok.includes(lab[f]), `${id}: lab.${f} ${lab[f] === undefined ? 'yok' : `"${lab[f]}" izinli değil`} (${ok.join(' | ')})`);
        const extra = Object.keys(lab).filter(f => !LAB[f]); need(!extra.length, `${id}: lab içinde bilinmeyen alan: ${extra.join(', ')} (yalnız ${Object.keys(LAB).join(', ')})`);
      }
    } else {
      need(STOOL.includes(x.stool), `${id}: stool ${x.stool === undefined ? 'yok' : `"${x.stool}" izinli değil`} (${STOOL.join(' | ')})`);
      for (const f of ['loss', 'gain']) {
        if (f === 'gain' && x[f] === undefined) continue;
        need(Array.isArray(x[f]), `${id}: ${f} dizisi yok${f === 'loss' ? ' (kayıp yoksa [])' : ''}`);
        if (!Array.isArray(x[f])) continue;
        const bad = x[f].filter(s => !LOSS.includes(s));
        need(!bad.length, `${id}: ${f} içinde izinsiz simge: ${bad.join(', ')} (yalnız ${LOSS.join(', ')})`);
        need(new Set(x[f]).size === x[f].length, `${id}: ${f} içinde yinelenen simge`);
      }
      hint((Array.isArray(x.loss) && x.loss.length) || (Array.isArray(x.gain) && x.gain.length), `${id}: loss ve gain boş (bilanço tablosunda hiçbir satır işaretlenmez)`);
    }
    facts(x, 'effect_de', id, 3, 5); optStr(x, 'tip', id); optStr(x, 'tip_en', id);
  }
}

// sorular
const REFS = refKeys();
const quizIn = list('quiz');
const cp = s => [...s].length;
const uniq = (o, pick) => { const L = o.map(cp), m = pick(...L); return L[0] === m && L.filter(x => x === m).length === 1; };
const count = { long: 0, longDe: 0, longEn: 0, short: 0, shortDe: 0, shortEn: 0 };
const quiz = quizIn.map((q, i) => {
  const id = `soru ${i + 1}`;
  const ok = str(q.q) && Array.isArray(q.options) && q.options.length === 4 && q.options.every(str);
  need(ok, `${id}: soru (q) ya da dört dolu şık (options) eksik`);
  if (ok) need(new Set(q.options).size === 4, `${id}: yinelenen şık`);
  need(str(q.explain), `${id}: açıklama (explain) yok`);
  need(q.cat === 'dig', `${id}: cat "${q.cat}" (beklenen "dig")`);
  const okDe = q.de && str(q.de.q) && Array.isArray(q.de.options) && q.de.options.length === 4 && q.de.options.every(str);
  need(okDe, `${id}: Almanca karşılık (de.q, de.options: dört şık) eksik`);
  if (okDe) { need(new Set(q.de.options).size === 4, `${id}: yinelenen Almanca şık`); need(str(q.de.explain), `${id}: Almanca açıklama (de.explain) yok`); }
  const eEn = questionEn(q, id); errs.push(...eEn);
  need(q.show !== undefined && REFS.has(q.show), `${id}: show "${q.show}" bir acid, enz, abs, acidmod ya da malabs anahtarı (ya da "phases" / "meal") değil`);
  if (ok) { if (uniq(q.options, Math.max)) count.long++; if (uniq(q.options, Math.min)) count.short++; }
  if (okDe) { if (uniq(q.de.options, Math.max)) count.longDe++; if (uniq(q.de.options, Math.min)) count.shortDe++; }
  if (!eEn.length) { if (uniq(q.en.options, Math.max)) count.longEn++; if (uniq(q.en.options, Math.min)) count.shortEn++; }
  const { show, ...rest } = q;
  return show !== undefined ? { ...rest, ref: show } : rest;
});
need(new Set(quizIn.map(q => q.q)).size === quizIn.length, 'yinelenen soru metni');
const n = quizIn.length, lo = n * 0.2, hi = n * 0.3;
hint(n >= 34 && n <= 38, `${n} soru (SPEC: 34-38)`);

// her Türkçe alanın İngilizce karşılığı (kaynak listesi ve soruların de / en nesneleri dışında)
{
  const { quiz: _q, sources: _s, ...body } = N;
  const b = bilingual(body);
  errs.push(...b.errs.map(e => 'İngilizce karşılık: ' + e)); warn.push(...b.warn.map(e => 'İngilizce karşılık: ' + e));
  console.log(`sindirim: ${GROUPS.map(k => `${list(k).length} ${k}`).join(', ')}, ${list('values').length} değer, ${n} soru`);
  console.log(`  iki dilli alan çifti (tr + en, …_tr + …_en, tip + tip_en): ${b.pairs}; eksik ya da bozuk: ${b.errs.length}`);
}
console.log(`  doğru şık tek başına en uzun: TR ${count.long}, DE ${count.longDe}, EN ${count.longEn}; tek başına en kısa: TR ${count.short}, DE ${count.shortDe}, EN ${count.shortEn} (hedef her biri ${Math.ceil(lo)}-${Math.floor(hi)}: toplamın %20-30'u)`);
for (const [k, v] of Object.entries(count)) hint(v >= lo && v <= hi, `şık uzunluğu: ${k} = ${v} (hedef ${Math.ceil(lo)}-${Math.floor(hi)})`);
const perRef = {}; for (const q of quizIn) perRef[q.show] = (perRef[q.show] || 0) + 1;
console.log('  gösterilen anahtar başına soru: ' + Object.entries(perRef).map(([k, v]) => `${k} ${v}`).join(', '));
const has = (g, s) => keysOf({ ...PARTS, ...EFFECTS }[g]).includes(s);
const topic = s => (s === 'phases' || has('acid', s) ? 'mide asidi' : s === 'meal' || has('enz', s) ? 'salgılar ve enzimler' : has('abs', s) ? 'emilim' : has('acidmod', s) || has('malabs', s) ? 'etkiler' : '?');
const perTopic = {}; for (const q of quizIn) perTopic[topic(q.show)] = (perTopic[topic(q.show)] || 0) + 1;
console.log('  konu dağılımı: ' + Object.entries(perTopic).map(([k, v]) => `${k} ${v}`).join(', ') + ' (SPEC: mide asidi ca. 10, salgılar ve enzimler ca. 9, emilim ca. 10, etkiler ca. 8)');

if (warn.length) console.warn(`UYARI (${warn.length}):\n - ` + warn.join('\n - '));
if (errs.length) { console.error(`HATA (${errs.length}):\n - ` + errs.join('\n - ')); process.exit(1); }
if (CHECK) { console.log('denetim tamam (yazılmadı)'); process.exit(0); }
write({ v: 1, date: today, source: 'data/work/micro/gut/digest.json (yazan ve denetleyen ajanlar; kaynak listesi o dosyada)',
  title_de: N.title_de, title_tr: N.title_tr, title_en: N.title_en, values: N.values,
  ...Object.fromEntries(GROUPS.map(k => [k, N[k]])), quiz });
