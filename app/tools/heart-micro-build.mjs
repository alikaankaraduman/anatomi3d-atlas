// Kalp modunun "Mikro" (histoloji) ve "Kanallar" (elektrofizyoloji) sekmelerinin verisi.
// Girdi: data/work/heart-micro/micro.json ve channels.json (yazan ve denetleyen ajanlar; kurallar SPEC.md, kaynaklar
//        dosyaların `sources` alanında kalır, uygulamaya gitmez).
// Çıktı: public/data/heart-micro.json, public/data/heart-channels.json.
// Denetler: sabit anahtarlar (sahne kodu onlara göre çizer: src/heart-micro-scenes.js, src/heart-channels.js), soru biçimi
// (dört şık, Almanca karşılığı aynı sayıda şık), şık uzunluğu (doğru şık tek başına en uzun olan soruların payı).
// Soruların `show` alanı (basamak / kanal anahtarı) `ref` olur: study.js `show`u model parçası adı sayar.
// Çalıştırma (app/ içinde): node tools/heart-micro-build.mjs
import fs from 'node:fs';
const DIR = '../data/work/heart-micro/';
const read = f => JSON.parse(fs.readFileSync(DIR + f, 'utf8'));
const errs = [], warn = [];
const need = (ok, msg) => { if (!ok) errs.push(msg); };
const str = s => typeof s === 'string' && s.trim().length > 0;
const sameKeys = (got, want, what) => { const g = got.join(','), w = want.join(','); need(g === w, `${what}: anahtarlar farklı\n   var:      ${g}\n   beklenen: ${w}`); };

const LEVELS = {
  wall: ['endothel', 'subendo', 'myokard', 'subepi', 'epikard', 'cavum', 'parietal', 'fibrosum'],
  tissue: ['myocyte', 'nucleus', 'disc', 'branch', 'capillary', 'endomysium'],
  disc: ['fascia', 'desmo', 'nexus', 'trans', 'long'],
  cell: ['sarcomere', 'ttub', 'sr', 'dyad', 'mito', 'glyco', 'lipofuscin', 'anp'],
  conduct: ['sa', 'purkinje', 'worker', 'his'],
  valve: ['cover', 'fibrosa', 'spongiosa', 'ventricularis', 'avascular', 'anulus', 'trigonum', 'isolation'],
};
const CHANNELS = ['nav15', 'cav12', 'cav31', 'kv4', 'herg', 'kvlqt1', 'kir2', 'hcn4', 'girk'];
const TRANSPORTERS = ['nak', 'ncx', 'serca', 'ryr2', 'pmca'];
const ECC = ['ap', 'ltype', 'cicr', 'troponin', 'crossbridge', 'serca', 'ncx', 'relax'];
const SHORT = { nak: 'Na⁺/K⁺-ATPase', ncx: 'NCX', serca: 'SERCA', ryr2: 'RyR2', pmca: 'PMCA' };
const MOD_SHORT = {
  symp: 'Sympathikus', para: 'Parasympathikus',
  Ia: 'Klasse Ia', Ib: 'Klasse Ib', Ic: 'Klasse Ic', II: 'Klasse II', III: 'Klasse III', IV: 'Klasse IV', digitalis: 'Digitalis', ivabradin: 'Ivabradin', adenosin: 'Adenosin',
  hyperK: 'Hyperkaliämie', hypoK: 'Hypokaliämie', hyperCa: 'Hyperkalzämie', lqt1: 'LQT1', lqt2: 'LQT2', lqt3: 'LQT3', brugada: 'Brugada', cpvt: 'CPVT', hERGdrugs: 'QT-Medikamente',
};

function quiz(list, cat, refs, what) {
  let longest = 0, longestDe = 0;
  const out = list.map((q, i) => {
    const id = `${what} soru ${i + 1}`;
    need(str(q.q) && Array.isArray(q.options) && q.options.length === 4 && q.options.every(str), `${id}: soru ya da dört şık eksik`);
    need(new Set(q.options).size === 4, `${id}: yinelenen şık`);
    need(str(q.explain), `${id}: açıklama yok`);
    need(q.cat === cat, `${id}: cat ${q.cat}`);
    need(q.de && str(q.de.q) && Array.isArray(q.de.options) && q.de.options.length === 4 && q.de.options.every(str), `${id}: Almanca karşılık eksik`);
    if (q.show !== undefined) need(refs.has(q.show), `${id}: show "${q.show}" bilinmiyor`);
    const uniq = o => { const L = o.map(s => [...s].length), m = Math.max(...L); return L[0] === m && L.filter(x => x === m).length === 1; };
    if (uniq(q.options)) longest++;
    if (q.de?.options && uniq(q.de.options)) longestDe++;
    const { show, ...rest } = q;
    return show !== undefined ? { ...rest, ref: show } : rest;
  });
  const n = list.length;
  console.log(`${what}: ${n} soru; doğru şık tek başına en uzun: TR ${longest}, DE ${longestDe} (şans beklentisi ${(n / 4).toFixed(1)})`);
  if (longest > n * 0.3 || longestDe > n * 0.3) warn.push(`${what}: doğru şık çok sık en uzun`);
  return out;
}

// --- histoloji ---
const M = read('micro.json');
sameKeys(M.levels.map(l => l.key), Object.keys(LEVELS), 'basamaklar');
for (const L of M.levels) {
  if (!LEVELS[L.key]) continue;
  sameKeys(L.items.map(i => i.key), LEVELS[L.key], `basamak ${L.key}`);
  need(str(L.title_de) && str(L.title_tr) && str(L.intro_tr), `basamak ${L.key}: başlık ya da giriş eksik`);
  for (const it of L.items) need(str(it.de) && str(it.tr), `${L.key}.${it.key}: de / tr eksik`);
}
need((M.compare?.rows || []).length >= 6, 'karşılaştırma tablosu kısa');
need((M.infarct || []).length >= 5, 'enfarktüs zaman çizelgesi kısa');
const micro = { v: 1, date: new Date().toISOString().slice(0, 10), source: 'data/work/heart-micro/micro.json (yazan ve denetleyen ajanlar; kaynak listesi o dosyada)',
  levels: M.levels, compare: M.compare, infarct: M.infarct, quiz: quiz(M.quiz || [], 'micro', new Set(Object.keys(LEVELS)), 'histoloji') };

// --- elektrofizyoloji ---
const C = read('channels.json');
sameKeys(C.channels.map(x => x.key), CHANNELS, 'kanallar');
sameKeys(C.transporters.map(x => x.key), TRANSPORTERS, 'taşıyıcılar');
sameKeys(C.ecc.map(x => x.key), ECC, 'eşleşme adımları');
sameKeys(C.modulation.map(x => x.key), ['symp', 'para'], 'otonom etki');
sameKeys(C.pharma.map(x => x.key), ['Ia', 'Ib', 'Ic', 'II', 'III', 'IV', 'digitalis', 'ivabradin', 'adenosin'], 'ilaçlar');
sameKeys(C.clinic.map(x => x.key), ['hyperK', 'hypoK', 'hyperCa', 'lqt1', 'lqt2', 'lqt3', 'brugada', 'cpvt', 'hERGdrugs'], 'klinik');
sameKeys(C.ap.myo.phases.map(p => p.n), [0, 1, 2, 3, 4], 'çalışma miyokardı fazları');
sameKeys(C.ap.sa.phases.map(p => p.n), [4, 0, 3], 'sinüs düğümü fazları');
const parts = new Set([...CHANNELS, ...TRANSPORTERS]);
for (const cell of ['myo', 'sa']) for (const p of C.ap[cell].phases) {
  need(str(p.de) && str(p.tr), `${cell} faz ${p.n}: metin eksik`);
  for (const k of p.currents || []) need(parts.has(k), `${cell} faz ${p.n}: akım "${k}" bilinmiyor`);
}
for (const x of C.channels) need(str(x.name_de) && str(x.current) && str(x.tr) && ['Na', 'K', 'Ca', 'mix'].includes(x.ion) && ['myo', 'sa', 'both'].includes(x.where), `kanal ${x.key}: alan eksik ya da geçersiz`);
for (const x of C.transporters) { need(str(x.name_de) && str(x.tr), `taşıyıcı ${x.key}: alan eksik`); x.short = SHORT[x.key]; }
for (const k of ['modulation', 'pharma', 'clinic']) for (const x of C[k]) { need(str(x.tr) && (str(x.de) || str(x.class_de)), `${k} ${x.key}: metin eksik`); x.short_de = MOD_SHORT[x.key]; need(str(x.short_de), `${k} ${x.key}: kısa ad yok`); }
const refs = new Set([...parts, 'ap', 'ecc']);
const { sources: _s, quiz: cq, ...restC } = C;
const chan = { v: 1, date: micro.date, source: 'data/work/heart-micro/channels.json (yazan ve denetleyen ajanlar; kaynak listesi o dosyada)', ...restC, quiz: quiz(cq || [], 'chan', refs, 'kanallar') };

if (warn.length) console.warn('UYARI:\n - ' + warn.join('\n - '));
if (errs.length) { console.error('HATA:\n - ' + errs.join('\n - ')); process.exit(1); }
fs.writeFileSync('public/data/heart-micro.json', JSON.stringify(micro));
fs.writeFileSync('public/data/heart-channels.json', JSON.stringify(chan));
console.log(`yazıldı: public/data/heart-micro.json (${(JSON.stringify(micro).length / 1024).toFixed(0)} KB), public/data/heart-channels.json (${(JSON.stringify(chan).length / 1024).toFixed(0)} KB)`);
