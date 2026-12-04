// Präparat-Testat soru havuzu (src/testat.js): preparat fotoğraflarının veri dosyalarından (public/data/<organ>-slides.json)
// iki soru türü üretir. Saf işlevler; DOM'a ve depolamaya dokunmaz (Node testi: tools/_qawork/testat-test.mjs).
//  - 's' (Struktur): fotoğrafta bir işaret halkayla gösterilir, "Welche Struktur ist markiert?". Doğru şık işaretin adı,
//    yanlış şıklar AYNI fotoğrafın öteki işaretleri (hepsi o karede gerçekten görünen, birbirinden farklı yapılar: soru
//    tanımanın yanında yeri de sorar). Bir fotoğrafta üçten az öteki işaret kalırsa FILL tablosundaki, elle seçilmiş ve o
//    noktayla karışmayan bir ad eklenir (başka organlardan rastgele ad alınmaz: eşanlamlı ya da kapsayan adlar çıkabilir).
//  - 'p' (Präparat): fotoğraf işaretsiz, "Welches Präparat ist das?". Doğru şık fotoğrafın başlığı (title_de), yanlış
//    şıklar BAŞKA organların fotoğraflarının başlıkları (aynı organın fotoğrafları birbirine çok benzeyebilir: alveoller
//    ile asinus gibi); önce aynı türden olanlar (elektron mikroskobu, patoloji, ışık mikroskobu normal doku). Tek istisna
//    kas dokuları: kalp kası, iskelet kası ve düz kas birbirinin yanlış şıkkı olur (Testat'ın klasik ayrımı).
//  - Kaynağın yazılarını taşıyan üç fotoğraf (LABELLED) sorulmaz.
//  - Preparatı adlandıran bulguları karede görünmeyen fotoğraflar (STRUCT_ONLY) yalnız yapı sorusunda çıkar.
//  - Doku olmayan işaretler (okülerdeki gösterge, büyütmenin yeri, artefakt) sorulmaz ve şık olmaz (SKIP).
//  - Şıklarda kaynak notları ve çekinceler kısaltılır (clean): "(am ehesten …)", "(laut Quelle …)", "(Quelle: 2)",
//    panel harfi "A: " gibi; yoksa doğru şık bu eklerden tanınırdı. Tam ad cevaptan sonra gösterilir.
//  - Kimlikler (progress.js): 'p:<fotoğraf>:<adın özeti>' (yapı), 'p:<fotoğraf>' (preparat). İşaretin adı değişirse
//    kaydı da yenilenir (eski kayıt sayılmaz).

export const SKIP = /kein Gewebe|Lage des Ausschnitts|Artefakt/i;
// Kaynağın kendi yazılarını taşıyan fotoğraflar: işaretli yapıların adı ya da numarası fotoğrafın üstünde yazılı (korteks
// tabaka numaraları, plexus choroideus'ta İngilizce etiketler, podosit TEM'inde FP's / SD / GBM kısaltmaları); bu
// fotoğraflardan soru sorulmaz (cevap fotoğrafta okunurdu), başlıkları yanlış şık da olmaz. Mikro modlarında kalırlar.
export const LABELLED = new Set(['br-cortex', 'br-choroid', 'kid-tem']);
// Başlığı karedeki görüntüden çıkarılamayan fotoğraflar (bağımsız denetim 2026-12-04): kolonda kript sıraları yok, çölyakta
// tanı bu kareden konamaz, kolitte Colitis ulcerosa'yı ayıran kript bulguları görünmez; eroziv gastritte (yedek
// fotoğraf, bağımsız denetim) kaynağın "ülser"i karede yok, "erozyon" okuması fotoğraftan çıkarılan yöne dayanıyor ve örnek
// otopsiden olabilir (otoliz ayrılamaz). Yapı soruları kalır; preparat sorusu sorulmaz ve başlıkları yanlış şık olmaz.
export const STRUCT_ONLY = new Set(['gut-colon', 'gut-celiac', 'gut-colitis', 'gut-ulcer']);
const HEDGE = '(?:am ehesten|laut Quelle|in der Quelle|Quelle:|Art unsicher|zum Vergleich)';
const RE_INNER = new RegExp(`;\\s*${HEDGE}[^)]*(?=\\))`, 'g');   // "(Lumen; Quelle: 2)" -> "(Lumen)"
const RE_PAREN = new RegExp(`\\s*\\(${HEDGE}[^)]*\\)`, 'g');      // "(am ehesten Oligodendrozyt)" -> ''

export function clean(s) {
  const t = String(s || '').replace(RE_INNER, '').replace(RE_PAREN, '').replace(/^[A-Z]:\s+/, '').replace(/\s+/g, ' ').trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
export const norm = s => clean(s).toLowerCase().replace(/[^a-z0-9äöüß]+/g, ' ').trim();

// Az işaretli fotoğraflara eklenen yanlış şıklar (temizlenmiş adlar; o fotoğrafta işaretli hiçbir noktayla karışmaz)
export const FILL = {
  'mi-scar': ['Granulationsgewebe (zellreich)'],
  'kid-sem': ['Mesangium'],
  'kid-efface': ['Parietales Blatt der Bowman-Kapsel'],
  'lung-pneumonia': ['Dichte Kollagenfibrose'],
  'kid-cortex': ['Markpyramide'],
  'liv-hcc': ['Ductus interlobularis'],
};
// Kas dokusu türleri: c kalp kası, s iskelet kası, g düz kas (preparat sorusunda aynı organdan yanlış şık olabilenler)
export const MUSCLE = { 'myo-he': 'c', 'myo-eh': 'c', glanzstreifen: 'c', skeletal: 's', smooth: 'g' };
const PATHO = new Set(['mi-necrosis', 'mi-neutrophils', 'mi-granulation', 'mi-scar', 'kid-crescent', 'kid-efface']);
export function kind(s) {
  if (/\b(TEM|REM)\b|Elektronenmikroskop/.test(`${s.stain_de || ''} ${s.title_de || ''}`)) return 'em';
  if (PATHO.has(s.key) || (s.level || []).includes('disease')) return 'patho';
  return 'lm';
}

// FNV-1a (progress.js factId ile aynı özet)
function hash(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(36);
}

// organs: [{ key, slides: [...] }] -> sorular. Her soru: { id, type, organ, slide, mark (indis | -1), answer, full }
export function buildPool(organs) {
  const qs = [];
  for (const o of organs) for (const s of o.slides || []) {
    if (!s || !s.key || !s.file || !Array.isArray(s.marks) || LABELLED.has(s.key)) continue;
    s.marks.forEach((m, i) => {
      if (!m || SKIP.test(m.de || '') || !Number.isFinite(m.x) || !Number.isFinite(m.y)) return;
      qs.push({ id: `p:${s.key}:${hash(m.de)}`, type: 's', organ: o.key, slide: s, mark: i, answer: clean(m.de), full: m.de });
    });
    if (s.title_de && !STRUCT_ONLY.has(s.key)) qs.push({ id: `p:${s.key}`, type: 'p', organ: o.key, slide: s, mark: -1, answer: clean(s.title_de), full: s.title_de });
  }
  return qs;
}

// Yanlış şıklar (en çok 3). all: buildPool'un bütün soruları (preparat başlıkları için); shuffle: dizi karıştırıcı
export function distractors(q, all, shuffle) {
  const taken = new Set([norm(q.answer)]);
  const out = [];
  const add = name => { const k = norm(name); if (!k || taken.has(k) || out.length >= 3) return; taken.add(k); out.push(clean(name)); };
  if (q.type === 's') {
    const others = q.slide.marks.filter((m, i) => i !== q.mark && m && !SKIP.test(m.de || '')).map(m => m.de);
    for (const n of shuffle([...others])) add(n);
    for (const n of FILL[q.slide.key] || []) add(n);
    return out;
  }
  const mine = q.slide, k = kind(mine);
  const ok = p => p.slide !== mine && (p.organ !== q.organ || (MUSCLE[mine.key] && MUSCLE[p.slide.key] && MUSCLE[mine.key] !== MUSCLE[p.slide.key]));
  const cands = all.filter(p => p.type === 'p' && ok(p));
  // kas türleri önce, her türden bir başlık (iskelet kası sorusunda üç kalp kası başlığı çıkmasın)
  const seenType = new Set();
  const muscle = shuffle(cands.filter(p => p.organ === q.organ)).filter(p => !seenType.has(MUSCLE[p.slide.key]) && seenType.add(MUSCLE[p.slide.key]));
  const same = cands.filter(p => p.organ !== q.organ && kind(p.slide) === k);
  const rest = cands.filter(p => p.organ !== q.organ && kind(p.slide) !== k);
  for (const p of [...muscle, ...shuffle(same), ...shuffle(rest)]) add(p.full);
  return out;
}
