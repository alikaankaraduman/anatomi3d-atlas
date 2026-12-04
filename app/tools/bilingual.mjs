// İki dilli içerik denetimi (data/work/micro/SPEC-GUT.md "YENİ: iki dilli açıklamalar"): sindirim kanalından itibaren her
// Türkçe açıklama alanının yanında aynı içerikte İngilizcesi durur. Kural (her derinlikte, her nesnede):
//   tr        -> en
//   tip       -> tip_en
//   <ad>_tr   -> <ad>_en     (title_tr, intro_tr, head_tr, rows_tr …)
// Karşılık aynı biçimde olmalı: metin -> boş olmayan metin; dizi -> aynı uzunlukta dizi (iç içe diziler de). Almanca
// alanlar (name_de, facts_de, effect_de, value, de …) tek dilde kalır; soruların `de` / `en` nesneleri ayrıca denetlenir
// (questionEn). micro-build.mjs (`bilingual: true` organlar) ve digest-build.mjs kullanır.
// Dönen iletiler alanın YOLUNU taşır: dizilerde öğenin `key` alanı (yoksa sıra numarası), ör.
//   levels › stomach › items › parietal: "tr" var, "en" yok

const isStr = s => typeof s === 'string' && s.trim().length > 0;
const partnerOf = k => (k === 'tr' ? 'en' : k === 'tip' ? 'tip_en' : /_tr$/.test(k) ? k.slice(0, -3) + '_en' : null);
// Türkçeye özgü harfler (Almanca, Latince ve İngilizcede yok): İngilizce alanda görülürse çevrilmemiş olabilir
const TR_ONLY = /[ğĞşŞıİ]/;

// İki değerin biçimi aynı mı? Dönen: null (uyuyor) ya da kısa bir neden
function shape(a, b) {
  if (typeof a === 'string') return isStr(b) ? null : (typeof b === 'string' ? 'boş metin' : 'metin değil');
  if (Array.isArray(a)) {
    if (!Array.isArray(b)) return 'dizi değil';
    if (a.length !== b.length) return `uzunluk farklı (${a.length} / ${b.length})`;
    for (let i = 0; i < a.length; i++) { const r = shape(a[i], b[i]); if (r) return `${i + 1}. öğe: ${r}`; }
    return null;
  }
  return null;   // başka türler (sayı, nesne) bu kuralın dışında
}
const flat = v => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(flat) : []);

// Bir içerik ağacını dolaşır. Dönen: { errs: [...], warn: [...], pairs } (pairs: karşılığı bulunan alan sayısı)
// skip: dolaşılmayacak üst düzey alan adları (ör. ['sources'])
export function bilingual(root, { skip = [] } = {}) {
  const errs = [], warn = [];
  let pairs = 0;
  const walk = (node, path) => {
    if (Array.isArray(node)) { node.forEach((x, i) => walk(x, [...path, x && typeof x === 'object' && isStr(x.key) ? x.key : String(i + 1)])); return; }
    if (!node || typeof node !== 'object') return;
    const at = path.join(' › ') || '(kök)';
    for (const [k, v] of Object.entries(node)) {
      const p = partnerOf(k);
      if (p && (typeof v === 'string' || Array.isArray(v))) {
        // boş Türkçe alan başka bir denetimin işidir; karşılığı yine de aranır (boş olmayan bir metnin karşılığı boş olamaz)
        if (!(p in node)) errs.push(`${at}: "${k}" var, "${p}" yok`);
        else if (typeof v === 'string' && !isStr(v)) { if (isStr(node[p])) warn.push(`${at}: "${k}" boş ama "${p}" dolu`); }
        else {
          const r = shape(v, node[p]);
          if (r) errs.push(`${at}: "${p}" "${k}" ile aynı biçimde değil: ${r}`);
          else {
            pairs++;
            const A = flat(v), B = flat(node[p]);
            const same = A.filter((s, i) => s.trim().length > 12 && s.trim() === (B[i] || '').trim()).length;
            if (same) warn.push(`${at}: "${p}" "${k}" ile aynı metin (çevrilmemiş olabilir${A.length > 1 ? `; ${same} hücre` : ''})`);
            const tr = B.filter(s => TR_ONLY.test(s)).length;
            if (tr) warn.push(`${at}: "${p}" içinde Türkçe harf (ğ / ş / ı / İ) var: çevrilmemiş sözcük olabilir`);
          }
        }
      }
      // `en` / `tip_en` / `…_en` var ama Türkçesi yok: yazım hatası olabilir (ör. "titel_en")
      if (/(^en$|_en$)/.test(k) && typeof v === 'string') {
        const back = k === 'en' ? 'tr' : k === 'tip_en' ? 'tip' : k.slice(0, -3) + '_tr';
        if (!(back in node) && !('q' in node) && !path.includes('quiz')) warn.push(`${at}: "${k}" var ama "${back}" yok`);
      }
      if (skip.includes(k) && !path.length) continue;
      if (v && typeof v === 'object') walk(v, k === 'de' || k === 'en' ? path : [...path, k]);
    }
  };
  walk(root, []);
  return { errs, warn, pairs };
}

// Bir sorunun İngilizce karşılığı: en: { q, options (dört ayrı şık, Türkçe ile aynı sıra: ilk şık doğru), explain }.
// Dönen: hata iletileri (boşsa tamam)
export function questionEn(q, id) {
  const e = q?.en, out = [];
  if (!e || typeof e !== 'object') return [`${id}: İngilizce karşılık (en: { q, options, explain }) yok`];
  if (!isStr(e.q)) out.push(`${id}: en.q yok ya da boş`);
  if (!Array.isArray(e.options) || e.options.length !== 4 || !e.options.every(isStr)) out.push(`${id}: en.options dört dolu şık olmalı (var: ${Array.isArray(e.options) ? e.options.length : 'dizi değil'})`);
  else if (new Set(e.options).size !== 4) out.push(`${id}: en.options içinde yinelenen şık`);
  if (!isStr(e.explain)) out.push(`${id}: en.explain yok ya da boş`);
  return out;
}
